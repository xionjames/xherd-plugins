/* 2D office: the room's layout. Pure functions, no DOM.
   layout(flows) -> {width, height, zones, bands}: one band per flow, one zone
   per stage, then a "Waiting for you" desk strip and a "Resting area" strip.
   slot(zone, index) -> {x, y}: where the index-th item of a zone stands.
   Zone keys: "<flow>|<stageId>", "desk", "rest". When two flows share a name
   the first one wins and the later one is not drawn. */
(function () {
  'use strict';

  var ROOM_W = 960;
  var PAD = 12;        // room margin
  var GAP = 8;         // between zones and bands
  var HEAD_H = 24;     // a band's flow label
  var ZONE_H = 130;
  var MAX_COLS = 6;
  var LABEL_H = 18;    // a zone's own label, at its top
  var SLOT_W = 56;
  var SLOT_H = 52;

  function layout(flows) {
    var zones = {};
    var bands = [];
    var seen = {};
    var y = PAD;
    var inner = ROOM_W - 2 * PAD;

    (flows || []).forEach(function (f) {
      if (!f || seen[f.flow]) return;
      seen[f.flow] = true;
      var stages = f.stages || [];
      var cols = Math.max(1, Math.min(stages.length, MAX_COLS));
      var rows = Math.ceil(stages.length / cols);
      var cellW = (inner - (cols - 1) * GAP) / cols;
      var bandH = HEAD_H + rows * (ZONE_H + GAP);
      bands.push({ flow: f.flow, label: f.flow, x: PAD, y: y, w: inner, h: bandH });
      stages.forEach(function (st, i) {
        zones[f.flow + '|' + st.id] = {
          x: PAD + (i % cols) * (cellW + GAP),
          y: y + HEAD_H + Math.floor(i / cols) * (ZONE_H + GAP),
          w: cellW,
          h: ZONE_H,
          label: st.name || st.role || st.id,
          flowLabel: f.flow
        };
      });
      y += bandH + GAP;
    });

    zones.desk = { x: PAD, y: y, w: inner, h: ZONE_H, label: 'Waiting for you', flowLabel: '' };
    y += ZONE_H + GAP;
    zones.rest = { x: PAD, y: y, w: inner, h: ZONE_H, label: 'Resting area', flowLabel: '' };
    y += ZONE_H + PAD;

    return { width: ROOM_W, height: y, zones: zones, bands: bands };
  }

  // The index-th place in a zone: a grid under the label; past the last
  // place, items stack on the grid with a small offset.
  function slot(zone, index) {
    var cols = Math.max(1, Math.floor((zone.w - 2 * GAP) / SLOT_W));
    var rows = Math.max(1, Math.floor((zone.h - LABEL_H - GAP) / SLOT_H));
    var cap = cols * rows;
    var i = index % cap;
    var lap = Math.floor(index / cap);
    return {
      x: zone.x + GAP + (i % cols) * SLOT_W + lap * 4,
      y: zone.y + LABEL_H + Math.floor(i / cols) * SLOT_H + lap * 4
    };
  }

  window.OfficeLayout = { ROOM_W: ROOM_W, layout: layout, slot: slot };
})();
