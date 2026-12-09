/* 2D office: the shapes. Each builder returns a new <svg> made with
   createElementNS (no innerHTML). Colours come from CSS custom properties on
   the host element, with fallbacks: --agent-hue (the agent's colour),
   --job-hue (a job box), --ink (strokes), --paper (light fills). */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs, style) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (style) n.setAttribute('style', style);
    return n;
  }

  function svg(w, h) {
    var s = el('svg', { viewBox: '0 0 ' + w + ' ' + h, width: w, height: h, focusable: 'false' });
    s.setAttribute('aria-hidden', 'true');
    return s;
  }

  var STROKE = 'stroke: var(--ink, #222); stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round;';

  // A person seen from the front: head, eyes, a body tinted by --agent-hue.
  function character() {
    var s = svg(32, 40);
    s.appendChild(el('ellipse', { cx: 16, cy: 37, rx: 10, ry: 2.5 }, 'fill: var(--ink, #222); opacity: 0.15;'));
    s.appendChild(el('path', { d: 'M6 35 V28 Q6 21 16 21 Q26 21 26 28 V35 Z' },
      'fill: var(--agent-hue, #7a8ca5);' + STROKE));
    s.appendChild(el('circle', { cx: 16, cy: 11, r: 8 }, 'fill: var(--paper, #f4e3cf);' + STROKE));
    s.appendChild(el('circle', { cx: 12.8, cy: 11, r: 1.2 }, 'fill: var(--ink, #222);'));
    s.appendChild(el('circle', { cx: 19.2, cy: 11, r: 1.2 }, 'fill: var(--ink, #222);'));
    return s;
  }

  // A job without an agent: a small box tinted by --job-hue, with a lid line.
  function box() {
    var s = svg(32, 28);
    s.appendChild(el('ellipse', { cx: 16, cy: 25, rx: 12, ry: 2.5 }, 'fill: var(--ink, #222); opacity: 0.15;'));
    s.appendChild(el('rect', { x: 4, y: 7, width: 24, height: 16, rx: 2 },
      'fill: var(--job-hue, #7a8ca5);' + STROKE));
    s.appendChild(el('path', { d: 'M4 12 H28 M13 7 V12 M19 7 V12' }, 'fill: none;' + STROKE));
    return s;
  }

  // A desk seen from the front: a top, a monitor and two legs. Uses --ink and --paper.
  function desk() {
    var s = svg(48, 36);
    s.appendChild(el('ellipse', { cx: 24, cy: 33, rx: 20, ry: 2.5 }, 'fill: var(--ink, #222); opacity: 0.15;'));
    s.appendChild(el('rect', { x: 15, y: 4, width: 18, height: 12, rx: 1.5 }, 'fill: var(--paper, #f4e3cf);' + STROKE));
    s.appendChild(el('path', { d: 'M24 16 V20' }, 'fill: none;' + STROKE));
    s.appendChild(el('rect', { x: 4, y: 20, width: 40, height: 5, rx: 1.5 }, 'fill: var(--paper, #f4e3cf);' + STROKE));
    s.appendChild(el('path', { d: 'M8 25 V31 M40 25 V31' }, 'fill: none;' + STROKE));
    return s;
  }

  // A floor patch for a stage, desk strip or resting area: a rounded, dashed
  // rectangle. w and h are in room units (default 120 x 72); the label is not
  // part of the shape, office.js adds it as text.
  function zone(w, h) {
    w = w || 120;
    h = h || 72;
    var s = svg(w, h);
    s.appendChild(el('rect', { x: 1, y: 1, width: w - 2, height: h - 2, rx: 8 },
      'fill: var(--ink, #222); fill-opacity: 0.05; stroke: var(--fence-strong, #8a8a8a); stroke-width: 1.5; stroke-dasharray: 5 4;'));
    return s;
  }

  window.OfficeShapes = {
    character: character,
    box: box,
    desk: desk,
    zone: zone
  };
})();
