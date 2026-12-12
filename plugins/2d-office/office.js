// 2D office: the DOM side. Draws the room from layout.js, puts the items
// that model.js places, and moves them with a CSS transform. A snapshot that
// changes an item's zone makes the item walk; the first snapshot, a change of
// flows, and the first snapshot after a gap of 10 s (taken for a reconnect)
// place without walking.
//
// Known limit: the kit posts `ready` once and gives the view no reconnect
// signal, so the 10 s gap is only a stand-in. A reconnect shorter than 10 s
// makes the items walk to their places, and a quiet Herd page that sends
// nothing for 10 s is also taken for a reconnect. Replace the gap when the kit
// reports a reconnect.
//
// Names, labels and stages come from the Herd page: textContent only.
(function () {
  'use strict';

  var wrap = document.getElementById('wrap');
  var room = document.getElementById('room');
  var floor = document.getElementById('floor');
  var layer = document.getElementById('items');
  var panel = document.getElementById('panel');
  var S = window.OfficeShapes;
  var L = window.OfficeLayout;
  var M = window.OfficeModel;

  var RECONNECT_GAP_MS = 10000;  // no snapshot this long: the next one places without walking
  var geoKey = null;     // JSON of the layout the floor was drawn for
  var flowsKey = null;   // JSON of the flows the last snapshot carried
  var plan = null;       // that layout
  var nodes = {};        // item key -> its button
  var slots = {};        // item key -> {zone, index} of the last snapshot
  var scale = 1;
  var lastAt = 0;        // when the last snapshot arrived
  var panelKey = null;   // JSON of the jobs the panel was drawn for

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function box(parent, cls, x, y, w, h) {
    var d = el('div', cls);
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    d.style.width = w + 'px';
    d.style.height = h + 'px';
    parent.appendChild(d);
    return d;
  }

  // The floor: a band per flow, a zone per stage, the desk and the rest area.
  function drawFloor() {
    floor.replaceChildren();
    plan.bands.forEach(function (b) {
      var d = box(floor, 'office-band', b.x, b.y, b.w, b.h);
      d.appendChild(el('div', 'office-band-label', b.label));
    });
    Object.keys(plan.zones).forEach(function (k) {
      var z = plan.zones[k];
      var d = box(floor, 'office-zone', z.x, z.y, z.w, z.h);
      d.appendChild(S.zone(z.w, z.h));
      d.appendChild(el('div', 'office-zone-label', z.label));
      if (k === 'desk') {
        var dk = el('div', 'office-zone-desk');
        dk.appendChild(S.desk());
        d.appendChild(dk);
      }
    });
    room.style.width = plan.width + 'px';
    room.style.height = plan.height + 'px';
    fit();
  }

  // The room fills the view's width; below 960 units it keeps its width and #wrap scrolls.
  function fit() {
    if (!plan) return;
    scale = Math.max(1, wrap.clientWidth / plan.width);
    room.style.transform = 'scale(' + scale + ')';
    // The horizontal scrollbar takes its height from the wrapper, not the room: add it so a vertical one does not appear.
    wrap.style.height = Math.ceil(plan.height * scale) + (wrap.offsetHeight - wrap.clientHeight) + 'px';
  }

  // Move a node to x, y; with `still` it jumps instead of walking.
  function put(node, x, y, still) {
    var t = 'translate(' + x + 'px, ' + y + 'px)';
    if (node.dataset.at === t) return;
    node.dataset.at = t;
    if (still) {
      node.style.transition = 'none';
      node.style.transform = t;
      void node.offsetWidth;
      node.style.transition = '';
    } else {
      node.style.transform = t;
    }
  }

  function click(node) {
    var it = node._item;
    if (it.jobId) xherdView.open(it.jobId);
    else xherdView.openAgent(it.agentName);
  }

  function makeNode(it) {
    var n = el('button', 'office-item');
    n.type = 'button';
    n.addEventListener('click', function () { click(n); });
    var body = S.character();
    body.setAttribute('class', 'office-body');
    n.appendChild(body);
    n.appendChild(el('span', 'office-name'));
    return n;
  }

  // What can change between snapshots: text, colour, bubble, carried box.
  function update(n, it) {
    n._item = it;
    var text = it.label + ': ' + it.stage + ', ' + it.state;
    n.setAttribute('aria-label', text);
    n.title = text;
    n.querySelector('.office-name').textContent = it.label;
    if (it.hue) {
      n.style.setProperty('--agent-hue', it.hue);
    } else {
      n.style.removeProperty('--agent-hue');
    }
    // The box a character carries takes the job's hue, not the agent's.
    if (it.jobHue) {
      n.style.setProperty('--job-hue', it.jobHue);
    } else {
      n.style.removeProperty('--job-hue');
    }
    var carried = n.querySelector('.office-carried');
    var wantBox = !!it.jobId;
    if (wantBox && !carried) {
      carried = el('span', 'office-carried');
      carried.appendChild(S.box());
      n.appendChild(carried);
    } else if (!wantBox && carried) {
      carried.remove();
    }
    var bubble = n.querySelector('.office-bubble');
    if (it.bubble) {
      if (!bubble || bubble.dataset.kind !== it.bubble) {
        if (bubble) bubble.remove();
        bubble = el('span', 'office-bubble');
        bubble.dataset.kind = it.bubble;
        bubble.appendChild(it.bubble === 'alert' ? S.handRaised() : S.bubbleSpinner());
        n.appendChild(bubble);
      }
    } else if (bubble) {
      bubble.remove();
    }
  }

  // The legend under the room: each job's box colour and name. Rebuilt only
  // when the list changes, so focus stays put between snapshots.
  function drawPanel(jobs) {
    var json = JSON.stringify(jobs);
    if (json === panelKey) return;
    panelKey = json;
    panel.replaceChildren();
    jobs.forEach(function (j) {
      var b = el('button', 'office-job');
      b.type = 'button';
      if (j.hue) b.style.setProperty('--job-hue', j.hue);
      b.addEventListener('click', function () { xherdView.open(j.jobId); });
      b.appendChild(S.box());
      b.appendChild(el('span', '', j.label));
      panel.appendChild(b);
    });
  }

  function draw(data) {
    var flows = (data && data.flows) || [];
    var now = Date.now();
    var still = now - lastAt > RECONNECT_GAP_MS;   // after a reconnect: no walk
    lastAt = now;

    var placed = M.place(data);
    var kept = M.keepSlots(placed, slots);   // places stay put when a neighbour comes or goes
    slots = kept.slots;
    var counts = kept.counts;
    // A zone grows when it holds more places: the floor is redrawn only when
    // the layout's geometry or labels change. A geometry change alone does
    // not stop the characters walking; a new flow list does.
    var flowsJson = JSON.stringify(flows);
    if (flowsJson !== flowsKey) {
      flowsKey = flowsJson;
      still = true;   // the first snapshot, or a new flow list: no walk
    }
    var next = L.layout(flows, counts);
    var geo = JSON.stringify(next);
    if (geo !== geoKey) {
      geoKey = geo;
      plan = next;
      drawFloor();
    }

    var live = {};
    placed.items.forEach(function (it) {
      live[it.key] = true;
      var n = nodes[it.key];
      if (!n) {
        n = nodes[it.key] = makeNode(it);
        layer.appendChild(n);
      }
      update(n, it);
    });
    Object.keys(nodes).forEach(function (k) {
      if (live[k]) return;
      nodes[k].remove();
      delete nodes[k];
    });
    // Reorder before moving: reinserting a button cancels its walk. The flush
    // makes a reinserted button start the walk from its old place.
    keyOrder(placed.zones);
    void layer.offsetWidth;
    placed.items.forEach(function (it) {
      var n = nodes[it.key];
      var p = L.slot(plan.zones[it.zoneKey], it.index);
      put(n, p.x, p.y, still || !n.dataset.at);   // a new button has no place yet
    });
    drawPanel(placed.jobs);
  }

  // Keyboard order: the desk, the bands' zones in flow order, then the rest.
  // Only out-of-place buttons move, so most of them keep their place in the DOM.
  function keyOrder(zones) {
    var order = ['desk'];
    Object.keys(plan.zones).forEach(function (k) {
      if (k !== 'desk' && k !== 'rest') order.push(k);
    });
    order.push('rest');
    var focused = document.activeElement;   // reinserting a button blurs it
    var prev = null;
    order.forEach(function (k) {
      (zones[k] || []).forEach(function (key) {
        var n = nodes[key];
        var at = prev ? prev.nextElementSibling : layer.firstElementChild;
        if (at !== n) layer.insertBefore(n, at);
        prev = n;
      });
    });
    if (focused && focused !== document.activeElement && layer.contains(focused)) {
      focused.focus({preventScroll: true});
    }
  }

  if (typeof ResizeObserver === 'function') new ResizeObserver(fit).observe(wrap);
  else window.addEventListener('resize', fit);

  xherdView.onData(draw);
})();
