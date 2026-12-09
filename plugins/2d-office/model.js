/* 2D office: who stands where. Pure function, no DOM.
   place(data) -> {zones, items}, from a protocol v1 snapshot
   ({agents: jobs, savedAgents, flows}).
   items: one per non-archived saved agent (kind "character") and one per live
   job nobody carries and whose agent is not archived (kind "box"), each
     {key, kind, zoneKey, index, label, stage, state, bubble, jobId, agentName, hue}
   key is "a:<agent name>" or "j:<job id>"; index is its place in the zone;
   bubble is "alert", "spinner" or null; state and stage are text for aria-label.
   zones: zoneKey -> item keys in place order (stable: sorted by key).
   Zone keys match layout.js: the flow and the stage id joined by U+001F, "desk", "rest". */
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

  function place(data) {
    var jobs = (data && data.agents) || [];
    var saved = (data && data.savedAgents) || [];
    var flows = (data && data.flows) || [];

    var byId = {};
    jobs.forEach(function (j) { byId[j.id] = j; });

    // Stages a job can stand at: first flow of each name only, as layout.js.
    var stageKeys = {};
    var seen = {};
    flows.forEach(function (f) {
      if (!f || seen[f.flow]) return;
      seen[f.flow] = true;
      (f.stages || []).forEach(function (st) { stageKeys[f.flow + '\u001f' + st.id] = true; });
    });

    function zoneOf(job) {
      if (job.needsYou) return 'desk';
      var k = job.flow + '\u001f' + job.stage;
      return stageKeys[k] ? k : 'rest';
    }

    function stateOf(job) {
      if (job.needsYou) return 'needs you';
      return job.status || 'unknown';
    }

    function bubbleOf(job) {
      if (job.needsYou) return 'alert';
      return job.status === 'running' ? 'spinner' : null;
    }

    var items = [];
    var carried = {};
    var archived = {};
    saved.forEach(function (a) { if (a.archived) archived[a.name] = true; });

    saved.forEach(function (a) {
      if (a.archived) return;
      var lead = null;
      (a.jobs || []).forEach(function (id) {
        var j = byId[id];
        if (j && live(j) && (!lead || (j.lastActivity || 0) > (lead.lastActivity || 0))) lead = j;
      });
      var item = {
        key: 'a:' + a.name,
        kind: 'character',
        label: a.label || a.name,
        agentName: a.name,
        hue: agentHue(a.name)
      };
      if (lead) {
        carried[lead.id] = true;
        item.zoneKey = zoneOf(lead);
        // At rest, the label says where the character stands, not the job's stage.
        item.stage = item.zoneKey === 'rest' ? 'Resting area' : (lead.stageName || lead.stage || '');
        item.state = stateOf(lead);
        item.bubble = bubbleOf(lead);
        item.jobId = lead.id;
        item.jobHue = lead.hue;
      } else {
        item.zoneKey = 'rest';
        item.stage = 'Resting area';
        item.state = 'resting';
        item.bubble = null;
      }
      items.push(item);
    });

    jobs.forEach(function (j) {
      if (!live(j) || carried[j.id] || (j.agent && archived[j.agent])) return;
      items.push({
        key: 'j:' + j.id,
        kind: 'box',
        zoneKey: zoneOf(j),
        label: j.name || j.id,
        stage: j.stageName || j.stage || '',
        state: stateOf(j),
        bubble: j.needsYou ? null : bubbleOf(j),
        jobId: j.id,
        hue: j.hue
      });
    });

    items.sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : 0; });

    var zones = {};
    items.forEach(function (it) {
      var list = zones[it.zoneKey] || (zones[it.zoneKey] = []);
      it.index = list.length;
      list.push(it.key);
    });

    return { zones: zones, items: items };
  }

  window.OfficeModel = { place: place };
})();
