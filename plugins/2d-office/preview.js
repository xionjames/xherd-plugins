/* Draws every shape of OfficeShapes at three sizes into each .gallery of
   shapes-preview.html. Add a name to SHAPES when shapes.js gets a new shape. */
(function () {
  'use strict';

  var SHAPES = ['character', 'box', 'desk', 'zone', 'bubbleAlert', 'bubbleSpinner'];
  var SIZES = [0.75, 1, 2];
  var HUES = { character: '--agent-hue', box: '--job-hue' };

  function cell(name, scale) {
    var c = document.createElement('div');
    c.className = 'cell';
    var s = window.OfficeShapes[name]();
    s.style.width = s.getAttribute('width') * scale + 'px';
    s.style.height = s.getAttribute('height') * scale + 'px';
    if (HUES[name]) s.style.setProperty(HUES[name], 'hsl(' + (name === 'box' ? 30 : 210) + ', 60%, 55%)');
    c.appendChild(s);
    var l = document.createElement('small');
    l.textContent = name + ' x' + scale;
    c.appendChild(l);
    return c;
  }

  var galleries = document.querySelectorAll('.gallery');
  for (var g = 0; g < galleries.length; g++) {
    SHAPES.forEach(function (name) {
      var row = document.createElement('div');
      row.className = 'row';
      SIZES.forEach(function (scale) { row.appendChild(cell(name, scale)); });
      galleries[g].appendChild(row);
    });
  }
})();
