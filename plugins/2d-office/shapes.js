/* 2D office: the shapes. Each builder returns a new <svg> made with
   createElementNS (never from strings). Colours come from CSS custom properties on
   the host element, with fallbacks: --agent-hue (the agent's colour),
   --job-hue (a job box), --ink (strokes), --paper (light fills). */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs, style) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (style) style.split(';').forEach(function (decl) {
      var i = decl.indexOf(':');
      if (i > 0) n.style.setProperty(decl.slice(0, i).trim(), decl.slice(i + 1).trim());
    });
    return n;
  }

  function svg(w, h) {
    var s = el('svg', { viewBox: '0 0 ' + w + ' ' + h, width: w, height: h, focusable: 'false' });
    s.setAttribute('aria-hidden', 'true');
    return s;
  }

  var STROKE = 'stroke: var(--ink, #222); stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round;';

  // An agent seen as a small ghost: a round top, a wavy hem and two dot eyes,
  // filled with --agent-hue and no outline.
  function character() {
    var s = svg(28, 32);
    s.appendChild(el('path', { d: 'M3 28 V13 A11 11 0 0 1 25 13 V28 Q21.33 32 17.67 28 Q14 32 10.33 28 Q6.67 32 3 28 Z' },
      'fill: var(--agent-hue, #7a8ca5);'));
    s.appendChild(el('circle', { cx: 10.5, cy: 13, r: 1.6 }, 'fill: var(--ink, #222);'));
    s.appendChild(el('circle', { cx: 17.5, cy: 13, r: 1.6 }, 'fill: var(--ink, #222);'));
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

  // A floor patch for a stage, desk strip or resting area: a rounded
  // rectangle. w and h are in room units (default 120 x 72); the label is not
  // part of the shape, office.js adds it as text.
  function zone(w, h) {
    w = w || 120;
    h = h || 72;
    var s = svg(w, h);
    s.appendChild(el('rect', { x: 1, y: 1, width: w - 2, height: h - 2, rx: 12 },
      'fill: var(--ink, #222); fill-opacity: 0.02; stroke: var(--fence-strong, #8a8a8a); stroke-opacity: 0.25; stroke-width: 1;'));
    return s;
  }

  // A raised hand, as the ✋ emoji: an open palm with four fingers up (the middle
  // ones tallest) and a thumb to the left. Filled with --gate.
  function handRaised() {
    var s = svg(24, 26);
    var fill = 'fill: var(--gate, #e0a030);' + STROKE;
    s.appendChild(el('rect', { x: 1, y: 14, width: 5, height: 6, rx: 2.5 }, fill));
    s.appendChild(el('rect', { x: 5, y: 10, width: 16, height: 14, rx: 5 }, fill));
    s.appendChild(el('rect', { x: 5.5, y: 5, width: 3.6, height: 7, rx: 1.8 }, fill));
    s.appendChild(el('rect', { x: 9.6, y: 2, width: 3.6, height: 10, rx: 1.8 }, fill));
    s.appendChild(el('rect', { x: 13.7, y: 3, width: 3.6, height: 9, rx: 1.8 }, fill));
    s.appendChild(el('rect', { x: 17.8, y: 6, width: 3.2, height: 6, rx: 1.6 }, fill));
    return s;
  }

  // A speech bubble with a turning arc: the agent is working. The arc has the class
  // office-spin, which office.css turns (and stops under reduced motion). Uses --live.
  function bubbleSpinner() {
    var s = svg(24, 26);
    s.appendChild(el('path', { d: 'M4 3 H20 Q22 3 22 5 V16 Q22 18 20 18 H15 L12 23 L9 18 H4 Q2 18 2 16 V5 Q2 3 4 3 Z' },
      'fill: var(--paper, #f4e3cf);' + STROKE));
    s.appendChild(el('path', { d: 'M12 6.5 A4.5 4.5 0 1 1 7.5 11', 'class': 'office-spin' },
      'fill: none; stroke: var(--live, #3a9a5a); stroke-width: 2; stroke-linecap: round;'));
    return s;
  }

  // The same speech bubble with an icon inside, in --gate: two bars when the job
  // is paused ('paused'), a warning triangle when it is stuck or failed ('error').
  function bubbleIcon(kind) {
    var s = svg(24, 26);
    s.appendChild(el('path', { d: 'M4 3 H20 Q22 3 22 5 V16 Q22 18 20 18 H15 L12 23 L9 18 H4 Q2 18 2 16 V5 Q2 3 4 3 Z' },
      'fill: var(--paper, #f4e3cf);' + STROKE));
    var line = 'fill: none; stroke: var(--gate, #e0a030); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;';
    var d = kind === 'paused' ? 'M9.5 7 V14 M14.5 7 V14' : 'M12 5.5 L18 15.5 H6 Z M12 9 V11.5 M12 13.5 V13.6';
    s.appendChild(el('path', { d: d }, line));
    return s;
  }

  window.OfficeShapes = {
    character: character,
    box: box,
    desk: desk,
    zone: zone,
    handRaised: handRaised,
    bubbleSpinner: bubbleSpinner,
    bubbleIcon: bubbleIcon
  };
})();
