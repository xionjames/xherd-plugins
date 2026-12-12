/* 2D office: who stands where. Pure function, no DOM.
   place(data, phase) -> {containers, zones, items}, from a protocol v1 snapshot
   ({agents: jobs, savedAgents, flows}). phase is a counter the view increments;
   an agent with several live jobs takes the one at index phase % n of its live
   jobs, sorted by id, so it moves from job to job. When one of them needs you,
   it takes the one at phase % n of its needs-you jobs instead and stays on them.
   containers: one {zoneKey, jobId, label} per live job whose agent is not
     archived (a job with no agent too) and whose zone is not errors, sorted by label then id.
   items: one character per non-archived saved agent, each
     {key, zoneKey, index, label, stage, state, bubble, jobId, jobName, agentName, hue}
   and one {key, zoneKey, index, jobId, jobName, state, bubble, empty: true} per live job with no ghost on it (its container, or the errors zone).
   key is "a:<agent name>", or "j:<job id>" for an empty container; index is its place in the zone (place() numbers them in key order; keepSlots() keeps them between snapshots).
   bubble is "alert", "spinner", "paused", "error" or null; stage and state are text for the tooltip and aria-label.
   zones: zoneKey -> item keys in place order (stable: sorted by key).
   Zone keys: a job's id for its container, "errors" for a job that is error, blocked or paused, "rest" for an agent with no live job. */
(function () {
  'use strict';

  function live(job) {
    return job.status !== 'done' && job.status !== 'cancelled';
  }

  // A colour that stays the same for one agent name: the kit's agentHue() formula.
  function agentHue(name) {
    var h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return 'hsl(' + (70 + (h % 250)) + ' 62% 48%)';
  }

  function zoneOf(job) {
    return job.status === 'error' || job.status === 'blocked' || job.status === 'paused' ? 'errors' : job.id;
  }

  function bubbleOf(job) {
    if (job.needsYou) return 'alert';
    if (job.status === 'running') return 'spinner';
    if (job.status === 'paused') return 'paused';
    return job.status === 'error' || job.status === 'blocked' ? 'error' : null;
  }

  function stateOf(job) {
    return job.needsYou ? 'needs you' : (job.status || 'unknown');
  }

  function place(data, phase) {
    var jobs = (data && data.agents) || [];
    var saved = (data && data.savedAgents) || [];
    phase = phase || 0;

    var archived = {};
    saved.forEach(function (a) { if (a.archived) archived[a.name] = true; });

    var containers = [];
    var jobById = {};
    jobs.forEach(function (j) {
      if (!live(j) || (j.agent && archived[j.agent])) return;
      jobById[j.id] = j;
      if (zoneOf(j) !== 'errors') containers.push({ zoneKey: j.id, jobId: j.id, label: j.name || j.id });
    });
    containers.sort(function (a, b) {
      if (a.label !== b.label) return a.label < b.label ? -1 : 1;
      return a.jobId < b.jobId ? -1 : a.jobId > b.jobId ? 1 : 0;
    });

    var items = [];
    saved.forEach(function (a) {
      if (a.archived) return;
      var mine = jobs.filter(function (j) {
        return j.agent === a.name && live(j) && j.status !== 'watching';
      });
      mine.sort(function (x, y) { return x.id < y.id ? -1 : x.id > y.id ? 1 : 0; });
      var item = {
        key: 'a:' + a.name,
        label: a.label || a.name,
        agentName: a.name,
        hue: agentHue(a.name)
      };
      if (mine.length) {
        var needs = mine.filter(function (j) { return j.needsYou; });
        var pool = needs.length ? needs : mine;
        var job = pool[phase % pool.length];
        item.zoneKey = zoneOf(job);
        item.stage = job.stageName || job.stage || '';
        item.state = stateOf(job);
        item.bubble = bubbleOf(job);
        item.jobId = job.id;
        item.jobName = job.name || job.id;
      } else {
        item.zoneKey = 'rest';
        item.stage = 'Resting area';
        item.state = 'resting';
        item.bubble = null;
        item.jobName = 'none';
      }
      items.push(item);
    });

    // A job container with no ghost on it shows the job's state in its place.
    var ghosted = {};
    items.forEach(function (it) { if (it.jobId) ghosted[it.jobId] = true; });
    Object.keys(jobById).forEach(function (id) {
      if (ghosted[id]) return;
      var job = jobById[id];
      items.push({
        key: 'j:' + id,
        zoneKey: zoneOf(job),
        jobId: id,
        jobName: job.name || id,
        state: stateOf(job),
        bubble: job.needsYou ? 'alert' : null,
        empty: true
      });
    });

    items.sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : 0; });

    var zones = {};
    items.forEach(function (it) {
      var list = zones[it.zoneKey] || (zones[it.zoneKey] = []);
      it.index = list.length;
      list.push(it.key);
    });

    return { containers: containers, zones: zones, items: items };
  }

  // Keep each item's place in its zone from one snapshot to the next, so a
  // neighbour that comes or goes does not shift the others.
  // prev: item key -> {zone, index} from the last call ({} the first time).
  // Sets index on placed.items; returns {slots, counts}: the map for the next
  // call, and zone key -> the places the zone needs (highest index + 1).
  function keepSlots(placed, prev) {
    var used = {};
    var kept = {};
    placed.items.forEach(function (it) {
      var s = prev[it.key];
      if (!s || s.zone !== it.zoneKey) return;
      it.index = s.index;
      kept[it.key] = true;
      (used[it.zoneKey] || (used[it.zoneKey] = {}))[s.index] = true;
    });
    placed.items.forEach(function (it) {
      if (kept[it.key]) return;
      var u = used[it.zoneKey] || (used[it.zoneKey] = {});
      var i = 0;
      while (u[i]) i++;
      u[i] = true;
      it.index = i;
    });
    var slots = {};
    var counts = {};
    placed.items.forEach(function (it) {
      slots[it.key] = { zone: it.zoneKey, index: it.index };
      counts[it.zoneKey] = Math.max(counts[it.zoneKey] || 0, it.index + 1);
    });
    return { slots: slots, counts: counts };
  }

  window.OfficeModel = { place: place, keepSlots: keepSlots };
})();
