/* 2D office: the room's layout. Pure functions, no DOM.
   layout(flows, counts) -> {width, height, zones, bands}: one band per flow,
   one zone per stage, then a "Waiting for you" desk strip and a "Resting area"
   strip. counts: zone key -> how many places it holds; a zone grows to fit them.
   slot(zone, index) -> {x, y}: where the index-th item of a zone stands.
   Zone keys: the flow and the stage id joined by U+001F, "desk", "rest". When two flows share a name
   the first one wins and the later one is not drawn. */
(function () {
  'use strict';

  var ROOM_W = 960;
  var PAD = 12;        // room margin
  var GAP = 8;         // between zones and bands
  var HEAD_H = 24;     // a band's flow label
  var ZONE_H = 154;    // the least a zone is: two rows of places (LABEL_H + GAP + 2 * SLOT_H + GAP)
  var MAX_COLS = 6;
  var LABEL_H = 18;    // a zone's own label, at its top
  var SLOT_W = 64;
  var SLOT_H = 60;
  var DESK_RESERVE = 64; // the desk image's 58 units at the strip's right, and a gap

  function cols(w, reserve) {
    return Math.max(1, Math.floor((w - (reserve || 0) - 2 * GAP) / SLOT_W));
  }

  // The height a zone of width w needs for its places, and at least ZONE_H.
  function need(counts, key, w, reserve) {
    var rows = Math.max(1, Math.ceil((counts[key] || 0) / cols(w, reserve)));
    return Math.max(ZONE_H, LABEL_H + GAP + rows * SLOT_H + GAP);
  }

  // True when some zone of the flow holds a place. A flow without one is not drawn.
  function hasPlaces(counts, flow) {
    return Object.keys(counts).some(function (k) {
      return counts[k] > 0 && k.indexOf(flow + '\u001f') === 0;
    });
  }

  function layout(flows, counts) {
    var zones = {};
    var bands = [];
    var seen = {};
    var y = PAD;
    var inner = ROOM_W - 2 * PAD;
    counts = counts || {};

    (flows || []).forEach(function (f) {
      if (!f || seen[f.flow]) return;
      seen[f.flow] = true;
      if (!hasPlaces(counts, f.flow)) return;
      var stages = f.stages || [];
      var nCols = Math.max(1, Math.min(stages.length, MAX_COLS));
      var cellW = (inner - (nCols - 1) * GAP) / nCols;
      // A row of zones is as tall as its tallest zone.
      var rowH = [];
      stages.forEach(function (st, i) {
        var r = Math.floor(i / nCols);
        rowH[r] = Math.max(rowH[r] || 0, need(counts, f.flow + '\u001f' + st.id, cellW));
      });
      var bandH = HEAD_H;
      rowH.forEach(function (h) { bandH += h + GAP; });
      bands.push({ flow: f.flow, label: f.flow, x: PAD, y: y, w: inner, h: bandH });
      stages.forEach(function (st, i) {
        var r = Math.floor(i / nCols);
        var zy = y + HEAD_H;
        for (var k = 0; k < r; k++) zy += rowH[k] + GAP;
        zones[f.flow + '\u001f' + st.id] = {
          x: PAD + (i % nCols) * (cellW + GAP),
          y: zy,
          w: cellW,
          h: rowH[r],
          label: st.name || st.role || st.id,
          flowLabel: f.flow
        };
      });
      y += bandH + GAP;
    });

    var deskH = need(counts, 'desk', inner, DESK_RESERVE);
    zones.desk = { x: PAD, y: y, w: inner, h: deskH, reserve: DESK_RESERVE, label: 'Waiting for you', flowLabel: '' };
    y += deskH + GAP;
    var restH = need(counts, 'rest', inner);
    zones.rest = { x: PAD, y: y, w: inner, h: restH, label: 'Resting area', flowLabel: '' };
    y += restH + PAD;

    return { width: ROOM_W, height: y, zones: zones, bands: bands };
  }

  // The index-th place in a zone: a grid under the label, filled row by row.
  // layout() makes the zone tall enough for every place, so there is no overflow.
  function slot(zone, index) {
    var c = cols(zone.w, zone.reserve);
    return {
      x: zone.x + GAP + (index % c) * SLOT_W,
      y: zone.y + LABEL_H + Math.floor(index / c) * SLOT_H
    };
  }

  window.OfficeLayout = { ROOM_W: ROOM_W, layout: layout, slot: slot };
})();
