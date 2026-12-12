/* 2D office: the room's layout. Pure functions, no DOM.
   layout(containers, counts) -> {width, height, zones}: one zone per job
   container, in a grid in the given order, then an "errors" strip and a
   "Resting area" strip. counts: zone key -> how many places it holds; a zone
   grows to fit them, and one with none is still drawn.
   slot(zone, index) -> {x, y}: where the index-th item of a zone stands.
   Zone keys: a job's id, "errors", "rest". */
(function () {
  'use strict';

  var ROOM_W = 960;
  var PAD = 12;        // room margin
  var GAP = 8;         // between zones
  var ZONE_H = 130;    // the least a zone is: two rows of places (LABEL_H + GAP + 2 * SLOT_H + GAP)
  var MAX_COLS = 4;
  var LABEL_H = 18;    // a zone's own label, at its top
  var SLOT_W = 60;
  var SLOT_H = 48;

  function cols(w) {
    return Math.max(1, Math.floor((w - 2 * GAP) / SLOT_W));
  }

  // The height a zone of width w needs for its places, and at least ZONE_H.
  function need(counts, key, w) {
    var rows = Math.max(1, Math.ceil((counts[key] || 0) / cols(w)));
    return Math.max(ZONE_H, LABEL_H + GAP + rows * SLOT_H + GAP);
  }

  function layout(containers, counts) {
    var zones = {};
    var y = PAD;
    var inner = ROOM_W - 2 * PAD;
    var cellW = (inner - (MAX_COLS - 1) * GAP) / MAX_COLS;
    containers = containers || [];
    counts = counts || {};

    // A row of zones is as tall as its tallest zone.
    for (var i = 0; i < containers.length; i += MAX_COLS) {
      var row = containers.slice(i, i + MAX_COLS);
      var rowH = Math.max.apply(null, row.map(function (c) { return need(counts, c.zoneKey, cellW); }));
      row.forEach(function (c, col) {
        zones[c.zoneKey] = { x: PAD + col * (cellW + GAP), y: y, w: cellW, h: rowH, label: c.label };
      });
      y += rowH + GAP;
    }

    var errorsH = need(counts, 'errors', inner);
    zones.errors = { x: PAD, y: y, w: inner, h: errorsH, label: 'Errors, stuck or paused' };
    y += errorsH + GAP;
    var restH = need(counts, 'rest', inner);
    zones.rest = { x: PAD, y: y, w: inner, h: restH, label: 'Resting area' };
    y += restH + PAD;

    return { width: ROOM_W, height: y, zones: zones };
  }

  // The index-th place in a zone: a grid under the label, filled row by row.
  // layout() makes the zone tall enough for every place, so there is no overflow.
  function slot(zone, index) {
    var c = cols(zone.w);
    return {
      x: zone.x + GAP + (index % c) * SLOT_W,
      y: zone.y + LABEL_H + Math.floor(index / c) * SLOT_H
    };
  }

  window.OfficeLayout = { ROOM_W: ROOM_W, layout: layout, slot: slot };
})();
