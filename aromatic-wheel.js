/* LIFTED STATES · Aromatic Wheel
 * A radial input/output instrument for perceived aroma intensity.
 *
 * Reuses the 9-axis smell taxonomy and colors already used in the chip input.
 * Each axis gets an intensity: 0 (none), 1 (subtle), 2 (present), 3 (dominant).
 *
 * Usage:
 *   // Input mode (interactive):
 *   LSAromaticWheel.mount(container, {
 *     value: { SWEET: 2, EARTHY: 1, ... },  // optional initial state
 *     onChange: (newValue) => { ... },
 *     mode: 'input',
 *     size: 280                             // optional px
 *   });
 *
 *   // Display mode (read-only visual):
 *   LSAromaticWheel.mount(container, {
 *     value: { SWEET: 2, EARTHY: 1, ... },
 *     mode: 'display',
 *     size: 240
 *   });
 *
 *   // Serialize/deserialize:
 *   const obj = LSAromaticWheel.sanitize(raw);  // returns clean {AXIS: int, ...}
 *   const isBlank = LSAromaticWheel.isBlank(value);
 */
(function(global){
  'use strict';

  var AXES = [
    { key: 'CITRUS',  label: 'CITRUS',  rgb: '255,214,74'  },
    { key: 'SWEET',   label: 'SWEET',   rgb: '224,132,214' },
    { key: 'FUNKY',   label: 'FUNKY',   rgb: '196,108,255' },
    { key: 'GASSY',   label: 'GASSY',   rgb: '90,205,255'  },
    { key: 'SKUNKY',  label: 'SKUNKY',  rgb: '170,224,92'  },
    { key: 'PINEY',   label: 'PINEY',   rgb: '78,214,120'  },
    { key: 'EARTHY',  label: 'EARTHY',  rgb: '198,170,116' },
    { key: 'PEPPERY', label: 'PEPPERY', rgb: '255,148,64'  },
    { key: 'SPICY',   label: 'SPICY',   rgb: '255,84,72'   }
  ];
  var MAX = 3; // intensity 0..3
  var LEVEL_LABELS = ['none', 'subtle', 'present', 'dominant'];

  function sanitize(raw){
    var out = {};
    if (!raw || typeof raw !== 'object') return out;
    for (var i = 0; i < AXES.length; i++){
      var k = AXES[i].key;
      var v = Number(raw[k]);
      if (isNaN(v) || v < 0) v = 0;
      if (v > MAX) v = MAX;
      out[k] = Math.round(v);
    }
    return out;
  }

  function isBlank(val){
    if (!val) return true;
    for (var i = 0; i < AXES.length; i++){
      if (Number(val[AXES[i].key] || 0) > 0) return false;
    }
    return true;
  }

  // compute polygon points for a given value
  function polygon(value, cx, cy, radius){
    var pts = [];
    for (var i = 0; i < AXES.length; i++){
      var ang = angleFor(i);
      var v = Number(value[AXES[i].key] || 0) / MAX;
      var r = v * radius;
      pts.push((cx + Math.cos(ang) * r).toFixed(2) + ',' + (cy + Math.sin(ang) * r).toFixed(2));
    }
    return pts.join(' ');
  }
  function angleFor(i){
    // start at top (-90deg), go clockwise
    return (-Math.PI / 2) + (i / AXES.length) * (Math.PI * 2);
  }

  function render(opts){
    opts = opts || {};
    var mode = opts.mode || 'input';
    var value = sanitize(opts.value || {});
    var size = Math.max(180, opts.size || 280);
    var labelPad = mode === 'input' ? 30 : 22;
    var pad = labelPad + 8;
    var cx = size / 2;
    var cy = size / 2;
    var radius = (size / 2) - pad;

    // Build SVG
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + size + ' ' + size);
    svg.setAttribute('class', 'lsAromaWheel lsAromaWheel--' + mode);
    svg.setAttribute('xmlns', svgNS);
    svg.style.display = 'block';
    svg.style.width = '100%';
    svg.style.maxWidth = size + 'px';
    svg.style.height = 'auto';
    svg.setAttribute('aria-label', 'Aromatic fingerprint');

    // Background rings (4 concentric at 0, 1, 2, 3)
    for (var r = 1; r <= MAX; r++){
      var ring = document.createElementNS(svgNS, 'circle');
      ring.setAttribute('cx', cx);
      ring.setAttribute('cy', cy);
      ring.setAttribute('r', (r / MAX) * radius);
      ring.setAttribute('fill', 'none');
      ring.setAttribute('stroke', 'rgba(217,183,93,0.14)');
      ring.setAttribute('stroke-width', '0.5');
      svg.appendChild(ring);
    }

    // Axis spokes
    for (var i = 0; i < AXES.length; i++){
      var ang = angleFor(i);
      var tipX = cx + Math.cos(ang) * radius;
      var tipY = cy + Math.sin(ang) * radius;
      var spoke = document.createElementNS(svgNS, 'line');
      spoke.setAttribute('x1', cx);
      spoke.setAttribute('y1', cy);
      spoke.setAttribute('x2', tipX);
      spoke.setAttribute('y2', tipY);
      spoke.setAttribute('stroke', 'rgba(217,183,93,0.12)');
      spoke.setAttribute('stroke-width', '0.5');
      svg.appendChild(spoke);
    }

    // Filled polygon
    var poly = document.createElementNS(svgNS, 'polygon');
    poly.setAttribute('class', 'lsAromaWheel__fill');
    poly.setAttribute('points', polygon(value, cx, cy, radius));
    poly.setAttribute('fill', 'rgba(217,183,93,0.18)');
    poly.setAttribute('stroke', 'rgba(217,183,93,0.75)');
    poly.setAttribute('stroke-width', '1.2');
    poly.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(poly);

    // Intensity dots along each axis (for input mode)
    var dotGroups = [];
    for (var i = 0; i < AXES.length; i++){
      var axis = AXES[i];
      var ang = angleFor(i);
      var rowDots = [];
      for (var lvl = 0; lvl <= MAX; lvl++){
        var dotR = (lvl / MAX) * radius;
        var dx = cx + Math.cos(ang) * dotR;
        var dy = cy + Math.sin(ang) * dotR;
        var dot = document.createElementNS(svgNS, 'circle');
        dot.setAttribute('cx', dx);
        dot.setAttribute('cy', dy);
        dot.setAttribute('r', lvl === 0 ? 2 : (mode === 'input' ? 4 : 2.5));
        var isSelected = Number(value[axis.key] || 0) === lvl;
        dot.setAttribute('fill', isSelected ? ('rgb(' + axis.rgb + ')') : 'rgba(217,183,93,0.35)');
        dot.setAttribute('stroke', isSelected ? 'rgba(14,18,12,0.9)' : 'none');
        dot.setAttribute('stroke-width', '0.8');
        if (mode === 'input'){
          dot.setAttribute('data-axis', axis.key);
          dot.setAttribute('data-level', String(lvl));
          dot.style.cursor = 'pointer';
          dot.setAttribute('tabindex', '0');
          dot.setAttribute('role', 'button');
          dot.setAttribute('aria-label', axis.label + ' ' + LEVEL_LABELS[lvl]);
          // Make the tap target bigger with an invisible hit circle
          var hit = document.createElementNS(svgNS, 'circle');
          hit.setAttribute('cx', dx);
          hit.setAttribute('cy', dy);
          hit.setAttribute('r', 10);
          hit.setAttribute('fill', 'transparent');
          hit.setAttribute('data-axis', axis.key);
          hit.setAttribute('data-level', String(lvl));
          hit.style.cursor = 'pointer';
          rowDots.push(hit);
        }
        rowDots.push(dot);
      }
      dotGroups.push(rowDots);
    }
    dotGroups.forEach(function(grp){ grp.forEach(function(el){ svg.appendChild(el); }); });

    // Axis labels
    for (var i = 0; i < AXES.length; i++){
      var axis = AXES[i];
      var ang = angleFor(i);
      var labelR = radius + (mode === 'input' ? 18 : 14);
      var lx = cx + Math.cos(ang) * labelR;
      var ly = cy + Math.sin(ang) * labelR;
      var text = document.createElementNS(svgNS, 'text');
      text.setAttribute('x', lx);
      text.setAttribute('y', ly);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'middle');
      text.setAttribute('fill', 'rgb(' + axis.rgb + ')');
      text.setAttribute('font-family', 'Georgia, serif');
      text.setAttribute('font-size', mode === 'input' ? '10' : '9');
      text.setAttribute('letter-spacing', '0.12em');
      text.textContent = axis.label;
      svg.appendChild(text);
    }

    return svg;
  }

  function mount(container, opts){
    opts = opts || {};
    if (!container) return null;
    container.innerHTML = '';
    var current = sanitize(opts.value || {});
    var svg = render({ value: current, mode: opts.mode || 'input', size: opts.size });
    container.appendChild(svg);

    if (opts.mode === 'input' || !opts.mode){
      svg.addEventListener('click', function(ev){
        var target = ev.target;
        var axis = target.getAttribute && target.getAttribute('data-axis');
        var level = target.getAttribute && target.getAttribute('data-level');
        if (!axis || level === null || level === undefined) return;
        var lvl = Number(level);
        // Toggle: tap selected level to clear (set to 0)
        if (Number(current[axis] || 0) === lvl && lvl !== 0) lvl = 0;
        current[axis] = lvl;
        // Re-render
        container.innerHTML = '';
        var newSvg = render({ value: current, mode: opts.mode || 'input', size: opts.size });
        container.appendChild(newSvg);
        // Re-attach listener
        newSvg.addEventListener('click', arguments.callee.caller || function(){});
        if (typeof opts.onChange === 'function') opts.onChange(Object.assign({}, current));
      });
    }

    return {
      value: function(){ return Object.assign({}, current); },
      set: function(v){
        current = sanitize(v);
        container.innerHTML = '';
        container.appendChild(render({ value: current, mode: opts.mode || 'input', size: opts.size }));
      }
    };
  }

  // Alternative mount for input mode using event delegation (cleaner than above)
  function mountInput(container, opts){
    opts = opts || {};
    var current = sanitize(opts.value || {});
    function refresh(){
      container.innerHTML = '';
      container.appendChild(render({ value: current, mode: 'input', size: opts.size }));
    }
    refresh();
    container.addEventListener('click', function(ev){
      var target = ev.target;
      var axis = target.getAttribute && target.getAttribute('data-axis');
      var level = target.getAttribute && target.getAttribute('data-level');
      if (!axis || level === null) return;
      var lvl = Number(level);
      if (Number(current[axis] || 0) === lvl && lvl !== 0) lvl = 0;
      current[axis] = lvl;
      refresh();
      if (typeof opts.onChange === 'function') opts.onChange(Object.assign({}, current));
    });
    return {
      value: function(){ return Object.assign({}, current); },
      set: function(v){ current = sanitize(v); refresh(); }
    };
  }

  // Export result as PNG dataURL for sharing
  function exportPng(value, opts){
    opts = opts || {};
    var size = opts.size || 480;
    var svg = render({ value: sanitize(value), mode: 'display', size: size });
    // Serialize SVG
    var serializer = new XMLSerializer();
    var xml = serializer.serializeToString(svg);
    var svg64 = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    return new Promise(function(resolve, reject){
      var img = new Image();
      img.onload = function(){
        var canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        var ctx = canvas.getContext('2d');
        // Background
        ctx.fillStyle = '#0e120c';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = svg64;
    });
  }

  global.LSAromaticWheel = {
    AXES: AXES,
    MAX: MAX,
    LEVEL_LABELS: LEVEL_LABELS,
    sanitize: sanitize,
    isBlank: isBlank,
    render: render,
    mount: mountInput,  // alias to cleaner input-mode mount
    mountInput: mountInput,
    mountDisplay: function(container, value, opts){
      container.innerHTML = '';
      container.appendChild(render({ value: sanitize(value), mode: 'display', size: (opts && opts.size) || 240 }));
    },
    exportPng: exportPng
  };
})(typeof window !== 'undefined' ? window : this);
