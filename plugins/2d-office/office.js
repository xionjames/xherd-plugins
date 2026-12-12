// 2D office: the DOM side. Draws the room from layout.js, puts the items
// that model.js places, and moves them with a CSS transform. A snapshot that
// changes an item's zone makes the item walk; the first snapshot and a change
// of flows place without walking. Every 7 s an agent with several live jobs
// walks to the next one.
//
// Names, labels and stages come from the Herd page: textContent only.
(function () {
  'use strict';

  var wrap = document.getElementById('wrap');
  var room = document.getElementById('room');
  var floor = document.getElementById('floor');
  var layer = document.getElementById('items');
  var S = window.OfficeShapes;
  var L = window.OfficeLayout;
  var M = window.OfficeModel;

  var geoKey = null;     // JSON of the layout the floor was drawn for
  var flowsKey = null;   // JSON of the flows the last snapshot carried
  var plan = null;       // that layout
  var nodes = {};        // item key -> its button
  var slots = {};        // item key -> {zone, index} of the last snapshot
  var scale = 1;
  var lastAt = 0;        // when the last snapshot arrived
  var phase = 0;         // which of its jobs a multi-job agent is at
  var CYCLE_MS = 7000;   // how long it stays at one job
  var last;              // the last snapshot, redrawn at each new phase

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

  // The floor: a zone per job, then the errors place and the rest area.
  function drawFloor() {
    floor.replaceChildren();
    Object.keys(plan.zones).forEach(function (k) {
      var z = plan.zones[k];
      var d = box(floor, 'office-zone', z.x, z.y, z.w, z.h);
      d.appendChild(S.zone(z.w, z.h));
      d.appendChild(el('div', 'office-zone-label', z.label));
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
    if (it.empty) {   // a job container with no ghost: its state, no character
      n.classList.add('office-job');
      n.appendChild(el('span', 'office-state'));
      return n;
    }
    var body = S.character();
    body.setAttribute('class', 'office-body');
    n.appendChild(body);
    n.appendChild(el('span', 'office-name'));
    return n;
  }

  // What can change between snapshots: text, colour, bubble.
  function update(n, it) {
    n._item = it;
    if (it.empty) {
      n.setAttribute('aria-label', it.jobName + ': ' + it.state);
      n.title = 'job: ' + it.jobName + '\njob state: ' + it.state;
      n.querySelector('.office-state').textContent = it.state;
      setBubble(n, it.bubble);
      return;
    }
    var text = it.label + ': ' + it.stage + ', ' + it.state;
    n.setAttribute('aria-label', text);
    n.title = 'agent: ' + it.label + '\njob: ' + it.jobName +
      '\nstage: ' + it.stage + '\njob state: ' + it.state;
    n.querySelector('.office-name').textContent = it.label;
    if (it.hue) {
      n.style.setProperty('--agent-hue', it.hue);
    } else {
      n.style.removeProperty('--agent-hue');
    }
    setBubble(n, it.bubble);
  }

  // The bubble above a button: the raised hand, a spinner or an icon.
  function setBubble(n, kind) {
    var bubble = n.querySelector('.office-bubble');
    if (kind) {
      if (!bubble || bubble.dataset.kind !== kind) {
        if (bubble) bubble.remove();
        bubble = el('span', 'office-bubble');
        bubble.dataset.kind = kind;
        bubble.appendChild(kind === 'alert' ? S.handRaised()
          : kind === 'spinner' ? S.bubbleSpinner() : S.bubbleIcon(kind));
        n.appendChild(bubble);
      }
    } else if (bubble) {
      bubble.remove();
    }
  }

  // A new snapshot from the Herd page. It walks; render() places without
  // walking on the first snapshot and on a new flow list.
  function draw(data) {
    lastAt = Date.now();
    last = data;
    render(data, false);
  }

  // Move each multi-job agent on to its next job. Not a snapshot: lastAt stays.
  function cycle() {
    if (!lastAt) return;   // nothing to draw yet
    phase += 1;
    render(last, false);
  }

  function render(data, still) {
    var flows = (data && data.flows) || [];
    var placed = M.place(data, phase);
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
    var next = L.layout(placed.containers, counts);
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
    keyOrder(placed.zones, placed.containers);
    void layer.offsetWidth;
    placed.items.forEach(function (it) {
      var n = nodes[it.key];
      var p = L.slot(plan.zones[it.zoneKey], it.index);
      put(n, p.x, p.y, still || !n.dataset.at);   // a new button has no place yet
    });
  }

  // Keyboard order: the job containers as listed, then the errors place, then the rest.
  // Only out-of-place buttons move, so most of them keep their place in the DOM.
  function keyOrder(zones, containers) {
    var order = containers.map(function (c) { return c.zoneKey; }).concat('errors', 'rest');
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
  setInterval(cycle, CYCLE_MS);
})();
