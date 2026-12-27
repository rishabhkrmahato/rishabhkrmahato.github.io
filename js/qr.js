// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | All Rights Reserved
// https://github.com/rishabhkrmahato/rishabhkrmahato.github.io
/* Self-hosted ISO/IEC 18004 QR encoder (Byte Mode, EC Level H, Versions 1-14)
   and modern clinical canvas renderer with centered RKM emblem. */
window.RKM = window.RKM || {};

window.RKM.QR = (function () {
  var EC_H_TABLE = {
    1:  [26,  17, 1,  9, 0,  0],
    2:  [44,  28, 1, 16, 0,  0],
    3:  [70,  22, 2, 13, 0,  0],
    4:  [100, 16, 4,  9, 0,  0],
    5:  [134, 22, 2, 11, 2, 12],
    6:  [172, 28, 4, 15, 0,  0],
    7:  [196, 26, 4, 13, 1, 14],
    8:  [242, 26, 4, 14, 2, 15],
    9:  [292, 24, 4, 12, 4, 13],
    10: [346, 28, 6, 15, 2, 16],
    11: [404, 24, 3, 12, 8, 13],
    12: [466, 28, 7, 14, 4, 15],
    13: [532, 22, 12, 11, 4, 12],
    14: [581, 24, 11, 12, 5, 13]
  };

  var ALIGN_POS = {
    1:  [],
    2:  [6, 18],
    3:  [6, 22],
    4:  [6, 26],
    5:  [6, 30],
    6:  [6, 34],
    7:  [6, 22, 38],
    8:  [6, 24, 42],
    9:  [6, 26, 46],
    10: [6, 28, 50],
    11: [6, 30, 54],
    12: [6, 32, 58],
    13: [6, 34, 62],
    14: [6, 26, 46, 66]
  };

  var GF_EXP = new Uint8Array(512);
  var GF_LOG = new Uint8Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) {
      GF_EXP[j] = GF_EXP[j - 255];
    }
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenerator(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    var gen = rsGenerator(ecLen);
    var rem = new Array(ecLen).fill(0);
    for (var i = 0; i < data.length; i++) {
      var factor = data[i] ^ rem[0];
      rem.shift();
      rem.push(0);
      if (factor !== 0) {
        for (var j = 0; j < ecLen; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  function bchFormat(ecBits, mask) {
    var data = (ecBits << 3) | mask;
    var rem = data;
    for (var i = 0; i < 10; i++) {
      rem = (rem << 1) ^ (((rem >> 9) & 1) * 0x537);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function bchVersion(version) {
    var rem = version;
    for (var i = 0; i < 12; i++) {
      rem = (rem << 1) ^ (((rem >> 11) & 1) * 0x1f25);
    }
    return (version << 12) | rem;
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function encode(text) {
    var raw = utf8Bytes(text);
    var version = 0;
    for (var v = 1; v <= 14; v++) {
      var info = EC_H_TABLE[v];
      var dataCw = info[2] * info[3] + info[4] * info[5];
      var ccBits = v <= 9 ? 8 : 16;
      if (4 + ccBits + raw.length * 8 <= dataCw * 8) {
        version = v;
        break;
      }
    }
    if (!version) throw new Error('Input exceeds QR EC-H v14 capacity');

    var rowSpec = EC_H_TABLE[version];
    var ecLen = rowSpec[1];
    var g1 = rowSpec[2];
    var d1 = rowSpec[3];
    var g2 = rowSpec[4];
    var d2 = rowSpec[5];
    var dataCwTotal = g1 * d1 + g2 * d2;
    var ccLen = version <= 9 ? 8 : 16;

    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }
    pushBits(4, 4);
    pushBits(raw.length, ccLen);
    for (var rIdx = 0; rIdx < raw.length; rIdx++) pushBits(raw[rIdx], 8);

    var capBits = dataCwTotal * 8;
    pushBits(0, Math.min(4, capBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    var dataBytes = [];
    for (var bIdx = 0; bIdx < bits.length; bIdx += 8) {
      var byteVal = 0;
      for (var k = 0; k < 8; k++) byteVal = (byteVal << 1) | bits[bIdx + k];
      dataBytes.push(byteVal);
    }
    var padToggle = 0;
    while (dataBytes.length < dataCwTotal) {
      dataBytes.push(padToggle ? 0x11 : 0xec);
      padToggle ^= 1;
    }

    var blocksData = [];
    var blocksEc = [];
    var pos = 0;
    for (var i1 = 0; i1 < g1; i1++) {
      var b1 = dataBytes.slice(pos, pos + d1);
      pos += d1;
      blocksData.push(b1);
      blocksEc.push(rsRemainder(b1, ecLen));
    }
    for (var i2 = 0; i2 < g2; i2++) {
      var b2 = dataBytes.slice(pos, pos + d2);
      pos += d2;
      blocksData.push(b2);
      blocksEc.push(rsRemainder(b2, ecLen));
    }

    var codewords = [];
    var maxD = Math.max(d1, d2);
    for (var cIdx = 0; cIdx < maxD; cIdx++) {
      for (var b = 0; b < blocksData.length; b++) {
        if (cIdx < blocksData[b].length) codewords.push(blocksData[b][cIdx]);
      }
    }
    for (var eIdx = 0; eIdx < ecLen; eIdx++) {
      for (var eb = 0; eb < blocksEc.length; eb++) {
        codewords.push(blocksEc[eb][eIdx]);
      }
    }

    var size = version * 4 + 17;
    var modules = [];
    var isFunc = [];
    for (var mR = 0; mR < size; mR++) {
      modules.push(new Uint8Array(size));
      isFunc.push(new Uint8Array(size));
    }

    function setFunc(r, c, val) {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        modules[r][c] = val ? 1 : 0;
        isFunc[r][c] = 1;
      }
    }

    var finders = [[0, 0], [0, size - 7], [size - 7, 0]];
    for (var f = 0; f < finders.length; f++) {
      var fr = finders[f][0];
      var fc = finders[f][1];
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          var onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          var inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFunc(fr + dr, fc + dc, inOuter && (onBorder || inCenter));
        }
      }
    }

    for (var t = 8; t < size - 8; t++) {
      setFunc(6, t, t % 2 === 0);
      setFunc(t, 6, t % 2 === 0);
    }

    var coords = ALIGN_POS[version];
    if (coords.length) {
      var first = coords[0];
      var last = coords[coords.length - 1];
      for (var ai = 0; ai < coords.length; ai++) {
        for (var aj = 0; aj < coords.length; aj++) {
          var ar = coords[ai];
          var ac = coords[aj];
          if (
            (ar === first && ac === first) ||
            (ar === first && ac === last) ||
            (ar === last && ac === first)
          ) {
            continue;
          }
          for (var adr = -2; adr <= 2; adr++) {
            for (var adc = -2; adc <= 2; adc++) {
              setFunc(ar + adr, ac + adc, Math.max(Math.abs(adr), Math.abs(adc)) !== 1);
            }
          }
        }
      }
    }

    for (var fi = 0; fi < 9; fi++) {
      if (fi !== 6) {
        setFunc(8, fi, 0);
        setFunc(fi, 8, 0);
      }
    }
    for (var fj = 0; fj < 8; fj++) {
      setFunc(8, size - 1 - fj, 0);
      setFunc(size - 1 - fj, 8, 0);
    }
    setFunc(size - 8, 8, 1);

    if (version >= 7) {
      var vbits = bchVersion(version);
      for (var vi = 0; vi < 18; vi++) {
        var vbit = (vbits >> vi) & 1;
        var va = size - 11 + (vi % 3);
        var vb = Math.floor(vi / 3);
        setFunc(va, vb, vbit);
        setFunc(vb, va, vbit);
      }
    }

    var stream = [];
    for (var ci = 0; ci < codewords.length; ci++) {
      for (var cb = 7; cb >= 0; cb--) stream.push((codewords[ci] >> cb) & 1);
    }

    var si = 0;
    var upward = true;
    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < size; step++) {
        var row = upward ? size - 1 - step : step;
        for (var dcol = 0; dcol >= -1; dcol--) {
          var cc = col + dcol;
          if (!isFunc[row][cc]) {
            modules[row][cc] = si < stream.length ? stream[si++] : 0;
          }
        }
      }
      upward = !upward;
    }

    function maskCond(m, r, c) {
      switch (m) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
        case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
        default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      }
    }

    function drawFormat(grid, mask) {
      var fbits = bchFormat(2, mask); /* EC Level H = 0b10 (2) */
      for (var i = 0; i < 6; i++) grid[8][i] = (fbits >> (14 - i)) & 1;
      grid[8][7] = (fbits >> 8) & 1;
      grid[8][8] = (fbits >> 7) & 1;
      grid[7][8] = (fbits >> 6) & 1;
      for (var j = 0; j < 6; j++) grid[5 - j][8] = (fbits >> (5 - j)) & 1;
      for (var k = 0; k < 7; k++) grid[size - 1 - k][8] = (fbits >> (14 - k)) & 1;
      for (var l = 0; l < 8; l++) grid[8][size - 8 + l] = (fbits >> (7 - l)) & 1;
    }

    function penalty(grid) {
      var score = 0;
      var r, c, run;
      for (r = 0; r < size; r++) {
        run = 1;
        for (c = 1; c < size; c++) {
          if (grid[r][c] === grid[r][c - 1]) {
            run++;
            if (run === 5) score += 3;
            else if (run > 5) score += 1;
          } else run = 1;
        }
      }
      for (c = 0; c < size; c++) {
        run = 1;
        for (r = 1; r < size; r++) {
          if (grid[r][c] === grid[r - 1][c]) {
            run++;
            if (run === 5) score += 3;
            else if (run > 5) score += 1;
          } else run = 1;
        }
      }
      for (r = 0; r < size - 1; r++) {
        for (c = 0; c < size - 1; c++) {
          var s = grid[r][c] + grid[r][c + 1] + grid[r + 1][c] + grid[r + 1][c + 1];
          if (s === 0 || s === 4) score += 3;
        }
      }
      var dark = 0;
      for (r = 0; r < size; r++) {
        for (c = 0; c < size; c++) dark += grid[r][c];
      }
      score += Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
      return score;
    }

    var bestScore = Infinity;
    var bestGrid = null;
    for (var m = 0; m < 8; m++) {
      var g = [];
      for (var gr = 0; gr < size; gr++) {
        var rowCopy = new Uint8Array(modules[gr]);
        for (var gc = 0; gc < size; gc++) {
          if (!isFunc[gr][gc] && maskCond(m, gr, gc)) rowCopy[gc] ^= 1;
        }
        g.push(rowCopy);
      }
      drawFormat(g, m);
      var sc = penalty(g);
      if (sc < bestScore) {
        bestScore = sc;
        bestGrid = g;
      }
    }

    return { version: version, size: size, modules: bestGrid };
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    var rad = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function renderToCanvas(canvas, text, opts) {
    var cfg = opts || {};
    var pxSize = cfg.size || 640;
    var navy = cfg.darkColor || '#122036';
    var emerald = cfg.accentColor || '#0B6B63';
    var bg = cfg.lightColor || '#FFFFFF';
    var badgeText = cfg.badge !== undefined ? cfg.badge : 'RKM';
    var quiet = 4;

    var qr = encode(text);
    var n = qr.size;
    var grid = qr.modules;

    canvas.width = pxSize;
    canvas.height = pxSize;
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, pxSize, pxSize);

    var cell = pxSize / (n + quiet * 2);

    function inFinder(r, c) {
      return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    }

    var cx = pxSize / 2;
    var cy = pxSize / 2;
    var bw = badgeText ? pxSize * 0.19 : 0;
    var bh = badgeText ? pxSize * 0.115 : 0;
    var bx0 = cx - bw / 2;
    var by0 = cy - bh / 2;
    var bx1 = cx + bw / 2;
    var by1 = cy + bh / 2;
    var halo = cell * 0.25;

    /* 1. Rounded deep-navy data & alignment modules */
    ctx.fillStyle = navy;
    var pad = cell * 0.05;
    var modRad = cell * 0.35;
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (!grid[r][c] || inFinder(r, c)) continue;
        var x0 = (c + quiet) * cell;
        var y0 = (r + quiet) * cell;
        var x1 = x0 + cell;
        var y1 = y0 + cell;
        if (bw > 0 && x1 > bx0 - halo && x0 < bx1 + halo && y1 > by0 - halo && y0 < by1 + halo) {
          continue;
        }
        roundedRectPath(ctx, x0 + pad, y0 + pad, cell - pad * 2, cell - pad * 2, modRad);
        ctx.fill();
      }
    }

    /* 2. Softly rounded navy + emerald finder eyes (scan-safe 1.05x radius) */
    var eyes = [[0, 0], [0, n - 7], [n - 7, 0]];
    for (var e = 0; e < eyes.length; e++) {
      var fx = (eyes[e][1] + quiet) * cell;
      var fy = (eyes[e][0] + quiet) * cell;

      ctx.fillStyle = navy;
      roundedRectPath(ctx, fx, fy, 7 * cell, 7 * cell, cell * 1.05);
      ctx.fill();

      ctx.fillStyle = bg;
      roundedRectPath(ctx, fx + cell, fy + cell, 5 * cell, 5 * cell, cell * 0.72);
      ctx.fill();

      ctx.fillStyle = emerald;
      roundedRectPath(ctx, fx + 2 * cell, fy + 2 * cell, 3 * cell, 3 * cell, cell * 0.5);
      ctx.fill();
    }

    /* 3. Centered RKM Serif Monogram Badge */
    if (badgeText) {
      ctx.fillStyle = bg;
      roundedRectPath(ctx, bx0, by0, bw, bh, bh * 0.36);
      ctx.fill();

      ctx.strokeStyle = emerald;
      ctx.lineWidth = Math.max(1.5, pxSize * 0.0042);
      ctx.stroke();

      ctx.fillStyle = navy;
      ctx.font = '700 ' + Math.round(bh * 0.54) + 'px "Newsreader", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, cx, cy + pxSize * 0.002);
    }

    return qr;
  }

  return {
    encode: encode,
    renderToCanvas: renderToCanvas,
    roundedRectPath: roundedRectPath
  };
})();
