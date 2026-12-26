'use strict';

/* Drawing kit and stage runtime shared by every scene. */
(() => {
  const PX = window.PX;

  const GLYPHS = {
    A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F',
    F: '1F10101E101010', G: '0E11101711110E', H: '1111111F111111', I: '0E04040404040E', J: '0702020202120C',
    K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11111915131111', O: '0E11111111110E',
    P: '1E11111E101010', Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404',
    U: '1111111111110E', V: '11111111110A04', W: '1111111515150A', X: '11110A040A1111', Y: '11110A04040404',
    Z: '1F01020408101F', Á: '02040E111F1111', 0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010204081F', 3: '1F02040201110E',
    4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E',
    9: '0E11110F01020C', '.': '00000000000C0C', "'": '04040800000000', '/': '00010204081000', '-': '0000001F000000',
    ':': '000C0C000C0C00', '>': '10080402040810', '+': '0004041F040400', _: '0000000000001F', '!': '04040404000004', ' ': '00000000000000'
  };

  /* Scenes think in units; the picture has D pixels per unit. */
  const D = PX.D;
  const snap = (v) => Math.round(v * D) / D;
  const PIXEL = 1 / D;

  function R(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(snap(x), snap(y), snap(w), snap(h));
  }

  /* ---------- painting pixel by pixel ---------- */

  const mixes = new Map();
  function blendHex(a, b, k) {
    const step = Math.round(k * 16);
    if (step <= 0) return a;
    if (step >= 16) return b;
    const key = a + b + step;
    let out = mixes.get(key);
    if (!out) {
      const part = (i) => Math.round(parseInt(a.substr(i, 2), 16) + ((parseInt(b.substr(i, 2), 16) - parseInt(a.substr(i, 2), 16)) * step) / 16);
      mixes.set(key, (out = '#' + [1, 3, 5].map((i) => part(i).toString(16).padStart(2, '0')).join('')));
    }
    return out;
  }

  /* Extra tones between the ones given. */
  function ramp(colors, between = 3) {
    const out = [];
    for (let i = 0; i < colors.length - 1; i += 1) for (let n = 0; n < between; n += 1) out.push(blendHex(colors[i], colors[i + 1], n / between));
    return out.concat(colors[colors.length - 1]);
  }

  /* Tone k (0 to 1) of a list; neighbours meet in an ordered pattern. */
  function dither(tones, k, ix, iy, soft = 0.7) {
    const v = Math.max(0, Math.min(1, k)) * (tones.length - 1);
    const i = Math.floor(v);
    const f = (v - i - 0.5) / soft + 0.5;
    return tones[Math.min(tones.length - 1, f > PX.bayer(ix, iy) ? i + 1 : i)];
  }

  /* Calls paint(x, y, column, row) for every pixel of the area; it returns a colour or nothing. */
  function plane(c, x, y, w, h, paint) {
    const x0 = Math.floor(x * D);
    const y0 = Math.floor(y * D);
    const cols = Math.ceil(w * D);
    const rows = Math.ceil(h * D);
    if (cols < 1 || rows < 1) return;
    const sheet = document.createElement('canvas');
    sheet.width = cols;
    sheet.height = rows;
    const brush = sheet.getContext('2d');
    const image = brush.createImageData(cols, rows);
    const data = new Uint32Array(image.data.buffer);
    const tone = Object.hasOwn(c, 'fillStyle') ? PX.tone : (color) => color;
    const packed = new Map();
    let last;
    let value;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const color = paint((x0 + col) / D, (y0 + row) / D, x0 + col, y0 + row);
        if (!color) continue;
        /* neighbours often share their colour */
        if (color !== last) {
          last = color;
          value = packed.get(color);
          if (value === undefined) packed.set(color, (value = PX.rgb(tone(color))));
        }
        data[row * cols + col] = value;
      }
    }
    brush.putImageData(image, 0, 0);
    c.imageSmoothingEnabled = false;
    c.drawImage(sheet, x0 / D, y0 / D, cols / D, rows / D);
  }

  const grain = (x, y) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  /* Smooth noise, seamless every wrap cells, and the same with finer and finer detail. */
  function noise(x, y, wrap = 0) {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const dx = x - x0;
    const dy = y - y0;
    const l = wrap ? ((x0 % wrap) + wrap) % wrap : x0;
    const r = wrap ? (((x0 + 1) % wrap) + wrap) % wrap : x0 + 1;
    const fx = dx * dx * (3 - 2 * dx);
    const la = grain(l, y0);
    const lb = grain(l, y0 + 1);
    const a = la + (grain(r, y0) - la) * fx;
    const b = lb + (grain(r, y0 + 1) - lb) * fx;
    return a + (b - a) * (dy * dy * (3 - 2 * dy));
  }
  const rough = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1 + 4) * 0.3 + noise(x * 4.3 + 2, y * 4.3 + 7) * 0.15;

  /* Shadow laid down as a dot pattern: level is the share of dark dots. */
  const screens = {};
  function hatch(c, x, y, w, h, level) {
    const key = PX.lightTheme ? -level : level;
    if (!screens[key]) {
      const cell = document.createElement('canvas');
      cell.width = cell.height = 4;
      const brush = cell.getContext('2d');
      brush.fillStyle = PX.lightTheme ? 'rgba(30,24,34,0.12)' : 'rgba(8,6,10,0.34)';
      for (let i = 0; i < 16; i += 1) if (PX.bayer(i & 3, i >> 2) < level) brush.fillRect(i & 3, i >> 2, 1, 1);
      screens[key] = brush.createPattern(cell, 'repeat');
      screens[key].setTransform(new DOMMatrix().scale(PIXEL));
    }
    c.fillStyle = screens[key];
    c.fillRect(snap(x), snap(y), snap(w), snap(h));
  }

  const BITS = Object.fromEntries(Object.entries(GLYPHS).map(([char, code]) => [char, code.match(/../g).map((row) => parseInt(row, 16))]));
  function eachBlock(str, plot) {
    for (let index = 0; index < str.length; index += 1) {
      const rows = BITS[str[index]] || BITS[' '];
      for (let row = 0; row < 7; row += 1) for (let col = 0; col < 5; col += 1) if (rows[row] & (16 >> col)) plot(index, col, row);
    }
  }

  /* Letters go down in horizontal strokes rather than block by block. */
  function text(c, str, x, y, color) {
    const left = snap(x);
    const top = snap(y);
    c.fillStyle = color;
    for (let index = 0; index < str.length; index += 1) {
      const rows = BITS[str[index]] || BITS[' '];
      for (let row = 0; row < 7; row += 1) {
        for (let col = 0; col < 5; col += 1) {
          if (!(rows[row] & (16 >> col))) continue;
          const from = col;
          while (rows[row] & (8 >> col)) col += 1;
          c.fillRect(left + index * 6 + from, top + row, col - from + 1, 1);
        }
      }
    }
  }

  const textWidth = (str, size = 1) => (str.length * 6 - 1) * size;

  const hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  /* Discs and lines go down in as few rectangles as their steps allow. */
  function disc(c, cx, cy, r, color, squash = 1) {
    c.fillStyle = color;
    const R2 = (r + 0.3) ** 2;
    const x = snap(cx);
    const y = snap(cy);
    let top = -Math.floor(r * squash * D) / D;
    let wide = null;
    let dy = top;
    for (; dy <= r * squash; dy += PIXEL) {
      const half = snap(Math.min(r, Math.sqrt(Math.max(0, R2 - (dy / squash) ** 2))));
      if (half === wide) continue;
      if (wide !== null) c.fillRect(x - wide, y + top, wide * 2 + PIXEL, dy - top);
      [top, wide] = [dy, half];
    }
    c.fillRect(x - wide, y + top, wide * 2 + PIXEL, dy - top);
  }

  function line(c, x0, y0, x1, y1, color, width = 1) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 0.5) * D);
    c.fillStyle = color;
    let [l, t] = [snap(x0), snap(y0)];
    let [r, b] = [l, t];
    for (let i = 1; i <= steps; i += 1) {
      const x = snap(x0 + ((x1 - x0) * i) / steps);
      const y = snap(y0 + ((y1 - y0) * i) / steps);
      if ((y === t && t === b) || (x === l && l === r)) {
        l = Math.min(l, x);
        r = Math.max(r, x);
        t = Math.min(t, y);
        b = Math.max(b, y);
        continue;
      }
      c.fillRect(l, t, r - l + width, b - t + width);
      l = r = x;
      t = b = y;
    }
    c.fillRect(l, t, r - l + width, b - t + width);
  }

  /* Props that never move are painted on a sheet of their own the first time and
     copied in one piece from then on. They must cover what they draw on: no glow. */
  function still(c, s, name, [x, y, w, h], paint) {
    let sheet = s.props[name];
    if (!sheet) {
      sheet = s.props[name] = document.createElement('canvas');
      sheet.width = w * D;
      sheet.height = h * D;
      const b = PX.themed(sheet.getContext('2d'));
      b.setTransform(D, 0, 0, D, -x * D, -y * D);
      paint(b);
    }
    c.imageSmoothingEnabled = false;
    c.drawImage(sheet, x, y, w, h);
  }

  /* The tones of the sky melt into each other in an ordered pattern. */
  function sky(c, L, Rr, h, colors) {
    const tones = ramp(colors, 3);
    plane(c, L, 0, Rr - L, h, (x, y, ix, iy) => dither(tones, y / h, ix, iy));
  }

  /* Glints that ride the swell: thin and close far away, long and slow up close. */
  function glints(c, L, Rr, y0, y1, color, t, amp = 1) {
    c.fillStyle = color;
    const span = Rr - L + 20;
    for (let i = 0; i < (span * (y1 - y0)) / 46; i += 1) {
      const depth = hash(i + 0.3) ** 1.5;
      const x = L + ((hash(i) * span + t * (1.5 + depth * 6)) % span) - 10;
      const y = y0 + depth * (y1 - y0 - 1) + Math.sin(t * 1.4 + i) * amp * depth;
      if (Math.sin(t * 1.7 + i * 2.1) > -0.3) c.fillRect(snap(x), snap(y), snap(1.5 + depth * 6), PIXEL);
    }
  }

  function gull(c, x, y, t, color) {
    const up = Math.sin(t * 7) > 0;
    for (let i = 0; i <= 6; i += 1) {
      const lift = up ? Math.sin((i / 6) * 2.4) * 1.6 : -Math.sin((i / 6) * 1.6) * 0.8;
      for (const side of [-1, 1]) R(c, x + (side * i) / 2, y - lift, 0.5, i < 3 ? 1 : 0.5, color);
    }
  }

  /* The building block of every machine: fine bevels, shade that gathers
     at the foot, bolts and a seam on the big casings. */
  function box(c, x, y, w, h, face, light, dark) {
    R(c, x - PIXEL, y - PIXEL, w + 1, h + 1, PX.INK);
    R(c, x, y, w, h, face);
    if (w > 7 && h > 5) {
      hatch(c, x, y + h * 0.45, w, h * 0.55, 0.25);
      hatch(c, x, y + h * 0.75, w, h * 0.25, 0.375);
      if (w > 15) hatch(c, x + w * 0.86, y, w * 0.14, h, 0.25);
    }
    if (light) {
      R(c, x, y, w, PIXEL, light);
      R(c, x, y, PIXEL, h, light);
    }
    if (dark) {
      R(c, x, y + h - PIXEL, w, PIXEL, dark);
      R(c, x + w - PIXEL, y, PIXEL, h, dark);
    }
    if (!light || w < 24 || h < 20) return;
    const alpha = c.globalAlpha;
    c.globalAlpha = alpha * 0.55;
    for (const bx of [x + 1.5, x + w - 2.5]) {
      for (const by of [y + 1.5, y + h - 2.5]) {
        R(c, bx, by, 1, 1, PX.INK);
        R(c, bx, by, PIXEL, PIXEL, light);
      }
    }
    c.globalAlpha = alpha * 0.35;
    R(c, x + 4, y + 1.5, w - 8, PIXEL, light);
    c.globalAlpha = alpha;
  }

  /* Small squares travelling along a polyline. */
  function flow(c, points, t, colors, speed = 38, gap = 16, size = 3) {
    const lengths = [];
    let total = 0;
    for (let i = 1; i < points.length; i += 1) {
      const d = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      lengths.push(d);
      total += d;
    }
    let n = 0;
    for (let d = (t * speed) % gap; d < total; d += gap, n += 1) {
      let rest = d;
      let i = 0;
      while (rest > lengths[i]) rest -= lengths[i++];
      const k = rest / lengths[i];
      const x = PX.mix(points[i][0], points[i + 1][0], k);
      const y = PX.mix(points[i][1], points[i + 1][1], k);
      const color = Array.isArray(colors) ? colors[(n + Math.floor((t * speed) / gap) * (colors.length - 1)) % colors.length] : colors;
      R(c, x - size / 2 - 0.5, y - size / 2 - 0.5, size + 1, size + 1, PX.INK);
      R(c, x - size / 2, y - size / 2, size, size, color);
      R(c, x - size / 2, y - size / 2, size, 0.5, blendHex(color, '#ffffff', 0.4));
    }
  }

  /* Pool of light around something that is switched on, thinning out in dots. */
  const pools = new Map();
  function glow(c, x, y, r, color, strength = 0.07) {
    const lit = Object.hasOwn(c, 'fillStyle') ? PX.tone(color) : color;
    const key = [lit, Math.round(r), strength].join();
    let pool = pools.get(key);
    if (!pool) {
      const size = Math.round(r * 2 * D);
      pool = document.createElement('canvas');
      pool.width = pool.height = size;
      const brush = pool.getContext('2d');
      const image = brush.createImageData(size, size);
      const data = new Uint32Array(image.data.buffer);
      const flat = PX.rgb(lit) & 0xffffff;
      for (let iy = 0; iy < size; iy += 1) {
        for (let ix = 0; ix < size; ix += 1) {
          const d = Math.hypot(ix + 0.5 - size / 2, iy + 0.5 - size / 2) / (size / 2);
          if (d >= 1) continue;
          const level = Math.floor((1 - d) ** 1.6 * 7 + PX.bayer(ix, iy)) / 7;
          data[iy * size + ix] = (flat | (Math.round(Math.min(1, strength * 3.4 * level) * 255) << 24)) >>> 0;
        }
      }
      brush.putImageData(image, 0, 0);
      pools.set(key, pool);
    }
    c.imageSmoothingEnabled = false;
    c.drawImage(pool, snap(x - r), snap(y - r), pool.width / D, pool.height / D);
  }

  /* Neon sign: dark plate, thin lit frame, letters with a hot core, and the light they throw. */
  function sign(c, str, x, y, color) {
    const w = textWidth(str) + 6;
    const left = snap(x - w / 2);
    glow(c, x, y + 5.5, w * 0.62 + 6, color, 0.06);
    R(c, left - 1.5, y - 1.5, w + 3, 14, PX.INK);
    R(c, left - 1, y - 1, w + 2, 13, '#3a2d31');
    R(c, left - 0.5, y - 0.5, w + 1, 12, color);
    R(c, left, y, w, 11, '#120d10');
    hatch(c, left, y + 6, w, 5, 0.375);
    text(c, str, left + 3, y + 2, color);
    const top = snap(y + 2);
    c.fillStyle = blendHex(color, '#ffffff', 0.5);
    eachBlock(str, (i, col, row) => c.fillRect(left + 3 + i * 6 + col, top + row, PIXEL, PIXEL));
  }

  /* The word Linux in katakana, for the signs of the city. */
  const KANA = ['222222020418', '08087f080810', '00005252020c', '101e22420418', '003e04081422'];
  function kana(c, x, y, color) {
    const h = KANA.length * 9 + 2;
    glow(c, x + 5.5, y + h / 2, h * 0.62, color, 0.06);
    R(c, x - 1, y - 1, 13, h + 2, PX.INK);
    R(c, x - 0.5, y - 0.5, 12, h + 1, color);
    R(c, x, y, 11, h, '#120d10');
    const core = blendHex(color, '#ffffff', 0.5);
    for (let n = 0; n < KANA.length; n += 1) {
      for (let row = 0; row < 6; row += 1) {
        const bits = parseInt(KANA[n].substr(row * 2, 2), 16);
        for (let col = 0; col < 7; col += 1) {
          if (!(bits & (64 >> col))) continue;
          R(c, x + 2 + col, y + 2 + n * 9 + row, 1, 1, color);
          R(c, x + 2 + col, y + 2 + n * 9 + row, PIXEL, PIXEL, core);
        }
      }
    }
  }

  /* Dots that turn one tone into another. */
  function fade(c, x0, x1, y, h, color, up) {
    plane(c, x0, y, x1 - x0, h, (x, py, ix, iy) => {
      const k = up ? (py - y) / h : 1 - (py - y) / h;
      return k * 0.8 > PX.bayer(ix, iy) ? color : null;
    });
  }

  /* Service wall: plates, bolts, vents, pipes and small readouts, one per bay. */
  function plating(c, s, floor, seam, lit, seed = 0) {
    const groove = PX.lightTheme ? seam : PX.INK;
    for (let x = Math.floor(s.L / 57) * 57, n = Math.floor(s.L / 57); x < s.Rt; x += 57, n += 1) {
      const k = hash(n * 3.7 + seed);
      const y = 34 + Math.floor(hash(n + seed) * 22);
      for (const sy of [y, 88]) {
        R(c, x, sy, 57, 0.5, groove);
        R(c, x, sy + 0.5, 57, 0.5, lit);
      }
      R(c, x + 0.5, 0, 0.5, floor, lit);
      for (const by of [y + 3, 84, 92]) {
        for (const bx of [x + 3, x + 53]) {
          R(c, bx, by, 1.5, 1.5, groove);
          R(c, bx, by, 1, 1, lit);
        }
      }
      if (k < 0.3) {
        R(c, x + 13, y + 6.5, 30, 25, seam);
        for (let i = 0; i < 8; i += 1) {
          R(c, x + 14, y + 8 + i * 2.8, 28, 1.5, groove);
          R(c, x + 14, y + 9.5 + i * 2.8, 28, 0.5, lit);
        }
      } else if (k < 0.62) {
        for (const px of [x + 12, x + 19]) {
          R(c, px - 0.5, 0, 5, floor, groove);
          R(c, px, 0, 4, floor, seam);
          R(c, px + 0.5, 0, 1, floor, lit);
          hatch(c, px + 2, 0, 2, floor, 0.5);
          for (let j = 24; j < floor; j += 37) {
            R(c, px - 1, j - 0.5, 6, 4, groove);
            R(c, px - 0.5, j, 5, 3, seam);
            R(c, px - 0.5, j, 5, 0.5, lit);
          }
        }
      } else if (k < 0.82) {
        R(c, x + 15.5, y + 8.5, 27, 18, groove);
        R(c, x + 16, y + 9, 26, 17, seam);
        for (let i = 0; i < 6; i += 1) R(c, x + 18, y + 11 + i * 2.2, 5 + hash(n + i) * 16, 0.5, lit);
        R(c, x + 38, y + 11, 1.5, 1.5, lit);
      } else {
        for (let i = 0; i < 18; i += 1) for (let j = 0; j < 10; j += 1) if ((i * 2 + j) % 8 < 4) R(c, x + 12 + i * 2, 94 + j * 0.5, 2, 0.5, lit);
        text(c, String(10 + (Math.abs(n) % 90)), x + 22, y + 12, seam);
      }
      for (let i = 0; i < 4; i += 1) {
        const sag = 5 + hash(n * 5 + i) * 10;
        for (let q = 0; q < 57; q += 0.5) {
          const cy = 13 + i * 2.6 + Math.sin((q / 57) * Math.PI) * sag;
          R(c, x + q, cy, 0.5, 1, i % 2 ? seam : groove);
          R(c, x + q, cy - 0.5, 0.5, 0.5, i % 2 ? lit : seam);
        }
      }
    }
    fade(c, s.L, s.Rt, floor - 12, 12, seam, true);
    for (let x = Math.floor(s.L / 114) * 114 + 40; x < s.Rt; x += 114) {
      R(c, x, 0, 36, 3, groove);
      R(c, x + 2, 2, 32, 0.5, lit);
    }
  }

  /* City at the horizon: walls that catch some light, windows by the storey,
     and a beacon on the tallest towers. */
  function skyline(c, x0, x1, base, tall, colors, seed) {
    for (let x = x0, i = 0; x < x1; i += 1) {
      const w = Math.min(x1 - x, 4 + Math.floor(hash(i + seed) * 11));
      const h = snap(tall * (0.25 + hash(i * 3 + seed) ** 2 * 0.75));
      const top = base - h;
      R(c, x, top, w, h, colors.wall);
      R(c, x, top, w, 0.5, colors.edge);
      c.globalAlpha = 0.45;
      R(c, x, top, 0.5, h, colors.edge);
      c.globalAlpha = 1;
      if (hash(i + seed + 21) > 0.6 && w > 6) {
        R(c, x + 1.5, top - 1.5, w - 4, 1.5, colors.wall);
        R(c, x + 1.5, top - 1.5, w - 4, 0.5, colors.edge);
      }
      if (h > tall * 0.7) {
        R(c, x + w / 2, top - 6, 0.5, 6, colors.edge);
        R(c, x + w / 2 - 0.5, top - 6.5, 1, 1, colors.hot);
      }
      const row = hash(i * 7 + seed) > 0.5 ? 2 : 1.5;
      for (let wy = top + 1.5; wy < base - 1; wy += row) {
        const awake = hash(wy * 5 + i + seed) * 0.5 + 0.25;
        for (let wx = x + 1; wx < x + w - 0.5; wx += 1) if (hash(wx * 3.3 + wy * 7.1 + seed) > awake) if (hash(wx + wy * 2.3) > 0.45) R(c, wx, wy, 0.5, row > 1.5 ? 1 : 0.5, hash(wx * 1.7 + wy) > 0.5 ? colors.hot : colors.cold);
      }
      x += w + (hash(i + seed + 4) > 0.7 ? 1 : 0);
    }
  }

  /* Air traffic: short trails of light, both ways. */
  function traffic(c, x0, x1, y, t, count, colors) {
    const span = x1 - x0 + 60;
    for (let i = 0; i < count; i += 1) {
      const way = i % 2 ? 1 : -1;
      const x = x0 - 30 + ((hash(i + 2) * span + way * t * (14 + hash(i) * 20)) % span + span) % span;
      const h = y + Math.round(hash(i + 7) * 16) + Math.sin(t + i) * 1.2;
      const color = colors[i % colors.length];
      for (let n = 0; n < 8; n += 1) {
        c.globalAlpha = 0.5 * (1 - n / 8);
        R(c, x - way * (n + 1) + (way > 0 ? 0 : 3), h, 1, 0.5, color);
      }
      c.globalAlpha = 1;
      R(c, x, h - 0.5, 4, 1, '#15121b');
      R(c, x + 1, h - 1, 2, 0.5, '#2a2633');
      R(c, x + (way > 0 ? 3.5 : 0), h, 0.5, 0.5, '#fff3cf');
      R(c, x + (way > 0 ? 0 : 3.5), h, 0.5, 0.5, color);
    }
  }

  /* A character that walks between marks and then holds a pose. */
  class Actor {
    constructor(x, y, outfit = 'everyday') {
      this.x = x;
      this.y = y;
      this.outfit = outfit;
      this.flip = false;
      this.target = null;
      this.pose = PX.poses.stand;
      this.gait = PX.poses.walk;
      this.speed = 46;
      this.phase = 0;
      this.since = 0;
      this.track = true;
    }

    go(x, pose, flip) {
      this.target = { x, pose: pose || PX.poses.stand, flip };
    }

    settle() {
      if (!this.target) return;
      this.x = this.target.x;
      this.arrive();
    }

    arrive() {
      this.pose = this.target.pose;
      if (this.target.flip !== undefined) this.flip = this.target.flip;
      this.target = null;
      this.since = 0;
    }

    get walking() {
      return Boolean(this.target);
    }

    update(dt) {
      this.since += dt;
      if (!this.target) return;
      const dx = this.target.x - this.x;
      const step = this.speed * dt;
      if (Math.abs(dx) <= step) {
        this.x = this.target.x;
        this.arrive();
        return;
      }
      this.flip = dx < 0;
      this.x += Math.sign(dx) * step;
      this.phase = (this.phase + dt * (this.speed / 36)) % 1;
    }

    draw(c, t, pointer) {
      const pose = this.walking ? this.gait(this.phase) : this.pose(t, this.since);
      if (pointer && this.track && !this.walking && !pose.look) {
        const dx = (pointer.x - this.x) * (this.flip ? -1 : 1);
        const dy = pointer.y - (this.y - 42);
        pose.look = [dx > 14 ? 1 : dx < -14 ? -1 : 0, dy > 26 ? 1 : dy < -22 ? -1 : 0];
        if (dx < -46) {
          pose.headFlip = true;
          pose.look[0] = 1;
        }
      }
      if (pose.hip[1] < -10) for (const [half, level] of [[9, 0.25], [6, 0.625]]) hatch(c, this.x - half + 1, this.y - 0.5, half * 2, 1.5, level);
      PX.drawFigure(c, this.x, this.y, pose, this.outfit, this.flip);
    }
  }

  const BOOT = 0.7;
  /* Night with holes in it: `dark` of every 16 pixels are covered. */
  const veils = [];
  function veil(dark) {
    if (!veils[dark]) {
      const cell = document.createElement('canvas');
      cell.width = cell.height = 4;
      const brush = cell.getContext('2d');
      brush.fillStyle = PX.INK;
      for (let i = 0; i < 16; i += 1) if (PX.bayer(i & 3, i >> 2) * 16 < dark) brush.fillRect(i & 3, i >> 2, 1, 1);
      veils[dark] = brush.createPattern(cell, 'repeat');
      veils[dark].setTransform(new DOMMatrix().scale(PIXEL));
    }
    return veils[dark];
  }
  const mirror = document.createElement('canvas');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stages = [];

  /* rough() for a whole picture, row by row: each cell of the noise is worked out once. */
  function roughRows(width, sx, sy) {
    const layers = [[1, 0, 0, 0.55], [2.1, 9, 4, 0.3], [4.3, 2, 7, 0.15]].map(([zoom, dx, dy, weight]) => {
      const cell = new Int32Array(width);
      const ease = new Float64Array(width);
      for (let ix = 0; ix < width; ix += 1) {
        const u = (ix / D) * sx * zoom + dx;
        cell[ix] = Math.floor(u);
        const k = u - cell[ix];
        ease[ix] = k * k * (3 - 2 * k);
      }
      const size = cell[width - 1] + 2;
      return { zoom, dy, weight, cell, ease, row: null, a: new Float64Array(size), b: new Float64Array(size) };
    });
    const out = new Float64Array(width);
    return (iy) => {
      out.fill(0);
      for (const layer of layers) {
        const { cell, ease, a, b, weight } = layer;
        const v = (iy / D) * sy * layer.zoom + layer.dy;
        const y0 = Math.floor(v);
        if (y0 !== layer.row) {
          layer.row = y0;
          for (let n = 0; n < a.length; n += 1) {
            a[n] = grain(n, y0);
            b[n] = grain(n, y0 + 1);
          }
        }
        const k = v - y0;
        const fy = k * k * (3 - 2 * k);
        for (let ix = 0; ix < width; ix += 1) {
          const n = cell[ix];
          const p = a[n] + (a[n + 1] - a[n]) * ease[ix];
          const q = b[n] + (b[n + 1] - b[n]) * ease[ix];
          out[ix] += (p + (q - p) * fy) * weight;
        }
      }
      return out;
    };
  }

  /* Light for a painted room: lamps lift the wall around them, the rest falls
     into shade, and plaster and concrete get their grain. */
  function relight(from, to, s) {
    const { width, height } = from.canvas;
    const image = from.getImageData(0, 0, width, height);
    const data = image.data;
    const day = PX.lightTheme;
    const lamps = s.scene.lamps.map(([x, y, r, color, power]) => {
      const n = PX.rgb(PX.tone(color));
      return { x: x - s.L, y, r, red: n & 255, green: (n >> 8) & 255, blue: (n >> 16) & 255, power };
    });
    const [base, depth, lit, tint] = day ? [0.97, 0.05, 0.03, 0.03] : [0.8, 0.34, 0.75, 0.085];
    const floor = s.vh - 12;
    const plaster = roughRows(width, 0.05, 0.07);
    for (let iy = 0; iy < height; iy += 1) {
      const y = iy / D;
      const keep = Math.max(0, Math.min(1, (y - floor) / 11));
      if (keep === 1) break;
      const wall = plaster(iy);
      const near = lamps.filter((lamp) => Math.abs(y - lamp.y) * 1.15 < lamp.r);
      for (let ix = 0; ix < width; ix += 1) {
        const spot = PX.bayer(ix, iy) - 0.5;
        let level = base + (wall[ix] - 0.5) * depth;
        let red = 0;
        let green = 0;
        let blue = 0;
        for (let n = 0; n < near.length; n += 1) {
          const lamp = near[n];
          const dx = ix / D - lamp.x;
          if (dx >= lamp.r || -dx >= lamp.r) continue;
          const d = Math.hypot(dx, (y - lamp.y) * 1.15) / lamp.r;
          if (d >= 1) continue;
          const lift = Math.max(0, Math.round((1 - d) ** 1.7 * 6 + spot * 0.9)) / 6 * lamp.power;
          level += lift * lit;
          red += lamp.red * lift * tint;
          green += lamp.green * lift * tint;
          blue += lamp.blue * lift * tint;
        }
        level = Math.round(level * 14 + spot * 0.8) / 14;
        const i = (iy * width + ix) * 4;
        data[i] += (data[i] * level + red - data[i]) * (1 - keep);
        data[i + 1] += (data[i + 1] * level + green - data[i + 1]) * (1 - keep);
        data[i + 2] += (data[i + 2] * level + blue - data[i + 2]) * (1 - keep);
      }
    }
    to.putImageData(image, 0, 0);
  }
  const easel = document.createElement('canvas');

  /* A scene is drawn into a buffer with D pixels per unit, then copied to the
     visible canvas enlarged, so pixels stay even at any screen density. When
     each one covers a whole number of screen pixels the browser enlarges the
     buffer itself and there is nothing to copy.
     Narrow screens pan the world to keep the character in frame. */
  class Stage {
    constructor(canvas, scene) {
      this.canvas = canvas;
      this.sheet = document.createElement('canvas');
      this.back = document.createElement('canvas');
      this.scene = scene;
      this.t = 0;
      this.visible = false;
      this.pointer = null;
      this.step = 0;
      this.autoAt = 0;
      this.camera = null;
      this.actor = null;
      this.resize();
      if (scene.setup) scene.setup(this);
      if (scene.stations) this.choose(0, false);
      canvas.addEventListener('pointermove', (event) => {
        this.pointer = this.toWorld(event);
        this.redrawIfStill();
      });
      canvas.addEventListener('pointerleave', () => {
        this.pointer = null;
      });
      canvas.addEventListener('click', (event) => this.click(this.toWorld(event)));
      stages.push(this);
    }

    toWorld(event) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * this.vw - this.ox,
        y: ((event.clientY - rect.top) / rect.height) * this.vh
      };
    }

    click(point) {
      if (this.scene.click) this.scene.click(this, point);
      else if (this.scene.stations) {
        const distances = this.scene.stations.map((station) => Math.abs(station.x - point.x));
        this.choose(distances.indexOf(Math.min(...distances)), true);
      }
    }

    resize() {
      const host = this.canvas.parentElement;
      const cssWidth = host.clientWidth;
      if (!cssWidth) return;
      const wide = window.innerWidth;
      this.scale = this.scene.scale ? this.scene.scale(wide, host) : wide >= 2000 ? 4 : wide >= 1000 ? 3 : 2;
      this.vw = Math.ceil(cssWidth / this.scale);
      this.vh = this.scene.fill ? Math.ceil(host.clientHeight / this.scale) : this.scene.height;
      this.world = this.scene.world || this.vw;
      const exact = (this.scale / D) * window.devicePixelRatio;
      const whole = Number.isInteger(exact);
      const zoom = whole ? 1 : Math.max(1, Math.min(4, Math.ceil(exact - 0.02)));
      const size = [this.vw, this.vh, this.scale, zoom, whole].join();
      if (this.size === size) return;
      this.size = size;
      this.canvas.width = this.vw * D * zoom;
      this.canvas.height = this.vh * D * zoom;
      this.canvas.style.imageRendering = whole ? 'pixelated' : '';
      this.sheet.width = whole ? 0 : this.vw * D;
      this.sheet.height = whole ? 0 : this.vh * D;
      this.buffer = whole ? this.canvas : this.sheet;
      this.c = this.buffer.getContext('2d');
      if (!this.scene.raw) PX.themed(this.c);
      this.canvas.style.width = `${this.vw * this.scale}px`;
      this.canvas.style.height = `${this.vh * this.scale}px`;
      const slack = Math.max(0, Math.ceil((this.vw - this.world) / 2));
      this.L = -slack;
      this.Rt = this.world + slack;
      this.ox = slack;
      this.camera = null;
      this.repaint();
      if (this.scene.layout) this.scene.layout(this);
    }

    /* Backdrops are costly: one that is off screen waits until it is needed.
       Only the opening is painted at once. */
    repaint() {
      if (this.scene.measure) this.scene.measure(this);
      this.stale = !this.visible && !this.scene.eager;
      if (!this.stale) this.paint();
    }

    paint() {
      this.stale = false;
      this.props = {};
      this.back.width = (this.Rt - this.L) * D;
      this.back.height = this.vh * D;
      /* Adding the light means reading the picture, which keeps a canvas away from
         the graphics card. That happens on the easel: the backdrop is used every frame. */
      const lit = Boolean(this.scene.lamps);
      const back = this.back.getContext('2d');
      const b = lit ? easel.getContext('2d', { willReadFrequently: true }) : back;
      if (lit) {
        easel.width = this.back.width;
        easel.height = this.back.height;
      }
      if (!this.scene.raw) PX.themed(b);
      b.setTransform(D, 0, 0, D, -this.L * D, 0);
      this.scene.paint(b, this);
      if (lit) relight(b, back, this);
    }

    choose(index, byUser) {
      const station = this.scene.stations[index];
      this.step = index;
      this.actor.go(station.x, station.pose, station.flip);
      /* He tours the stations on his own until somebody takes over. */
      if (byUser) this.held = true;
      this.autoAt = this.t + 9;
      if (reduced.matches || PX.paused || !this.visible) this.actor.settle();
      if (this.onStep) this.onStep(index, byUser);
      this.redrawIfStill();
    }

    /* The first time a scene comes into view he walks in, from the left
       unless the scene names another way in. */
    enter() {
      if (this.scene.enter) this.scene.enter(this);
      if (this.scene.stations && !this.entered) {
        const { entry, stations } = this.scene;
        this.actor.x = entry === undefined ? Math.max(this.L - 14, stations[0].x - 120) : entry;
        this.choose(this.step, false);
      }
      if (!this.entered) this.bootAt = this.t;
      this.entered = true;
    }

    /* Seconds the character has been working at this station, or -1. */
    at(index) {
      return this.step === index && this.actor && !this.actor.walking ? this.actor.since : -1;
    }

    redrawIfStill() {
      if (this.stale && !this.visible) return;
      if (reduced.matches || PX.paused) {
        if (this.actor && !this.actor.walking) this.actor.since = 4;
        if (this.scene.still) this.scene.still(this);
        this.draw();
      }
    }

    frame(dt) {
      this.t += dt;
      if (this.actor) this.actor.update(dt);
      if (this.scene.update) this.scene.update(this, dt);
      if (this.scene.stations && !this.held && window.innerWidth > 1000 && this.t > this.autoAt && !this.actor.walking) {
        this.choose((this.step + 1) % this.scene.stations.length, false);
      }
      this.draw();
    }

    draw() {
      if (this.stale) this.paint();
      const c = this.c;
      if (this.vw < this.world) {
        const station = this.scene.stations && this.scene.stations[this.step];
        const focus = station && station.focus ? station.focus : this.actor ? this.actor.x : this.world / 2;
        const goal = Math.max(0, Math.min(this.world - this.vw, focus - this.vw / 2));
        this.camera = this.camera === null || reduced.matches ? goal : this.camera + (goal - this.camera) * 0.12;
        this.ox = -snap(this.camera);
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.imageSmoothingEnabled = false;
      c.drawImage(this.back, (this.ox + this.L) * D, 0);
      c.setTransform(D, 0, 0, D, this.ox * D, 0);
      const { color, side } = this.scene.light || { color: '#d9604a', side: 1 };
      PX.light = { color: PX.tone(color), side };
      this.scene.draw(c, this, this.t);
      if (this.scene.wet) this.reflect(c, this.scene.wet);
      if (!reduced.matches && !PX.paused) {
        if (!this.entered) this.boot(c, 0);
        else if (this.t - this.bootAt < BOOT) this.boot(c, (this.t - this.bootAt) / BOOT);
      }
      if (this.buffer === this.canvas) return;
      const view = this.canvas.getContext('2d');
      view.imageSmoothingEnabled = false;
      view.drawImage(this.buffer, 0, 0, this.canvas.width, this.canvas.height);
    }

    /* Wet floor: the scene upside down, broken by ripples and gone before the text. */
    reflect(c, floor) {
      const depth = (this.vh - floor - 1) * D;
      const wide = this.buffer.width;
      if (mirror.width < wide) mirror.width = wide;
      if (mirror.height < depth * 2) mirror.height = depth * 2;
      const m = mirror.getContext('2d');
      m.clearRect(0, 0, wide, depth * 2);
      m.drawImage(this.buffer, 0, floor * D - depth * 2, wide, depth * 2, 0, 0, wide, depth * 2);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      for (let row = 1; row < depth; row += 1) {
        c.globalAlpha = 0.46 * (1 - row / depth) ** 1.3;
        const drift = Math.round(Math.sin(row * 0.7 + this.t * 2) * (0.5 + row * 0.07));
        c.drawImage(mirror, 0, (depth - row) * 2, wide, 1, drift, floor * D + row, wide, 1);
      }
      c.restore();
    }

    /* The first time, the picture comes out of the dark in fine dots, from the top. */
    boot(c, k) {
      const band = 4;
      for (let y = 0; y < this.vh; y += band) {
        const dark = Math.min(16, Math.round((1 + (y / this.vh) * 0.6 - k * 1.6) * 16));
        if (dark <= 0) continue;
        c.fillStyle = veil(dark);
        c.fillRect(-this.ox, y, this.vw, band);
      }
    }
  }

  const FRAME = 1000 / 30;
  let last = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (now - last < FRAME - 2) return;
    const dt = Math.min(0.06, (now - last) / 1000);
    last = now;
    if (reduced.matches || PX.paused || document.hidden) return;
    for (const stage of stages) if (stage.visible) stage.frame(dt);
  }

  /* Paints one waiting backdrop each time the browser has nothing better to do. */
  const whenIdle = window.requestIdleCallback || ((work) => setTimeout(work, 60));
  let preparing = false;
  function prepare() {
    if (preparing) return;
    const next = stages.find((stage) => stage.stale);
    if (!next) return;
    preparing = true;
    whenIdle(() => {
      preparing = false;
      if (next.stale) next.draw();
      prepare();
    });
  }

  function run() {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const stage = stages.find((item) => item.canvas === entry.target);
          const shown = entry.isIntersecting;
          const arriving = shown && !stage.visible;
          stage.visible = shown;
          if (arriving) stage.enter();
          if (shown) stage.redrawIfStill();
        }
      },
      { threshold: 0.12 }
    );
    for (const stage of stages) {
      if (!stage.stale) stage.draw();
      observer.observe(stage.canvas);
    }
    prepare();
    let pending = 0;
    const refit = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        for (const stage of stages) {
          stage.resize();
          if (!stage.stale) stage.draw();
        }
        prepare();
      });
    };
    window.addEventListener('resize', refit);
    /* Scenes that fill their box also follow it when the text beside them changes
       height: a typeface that arrives late, another language. */
    const boxes = new ResizeObserver(refit);
    for (const stage of stages) if (stage.scene.fill) boxes.observe(stage.canvas.parentElement);
    const settleAll = () => {
      if (!reduced.matches && !PX.paused) return;
      for (const stage of stages) {
        if (stage.actor) stage.actor.settle();
        stage.redrawIfStill();
      }
    };
    reduced.addEventListener('change', settleAll);
    PX.setPaused = (value) => {
      PX.paused = value;
      settleAll();
    };
    settleAll();
    requestAnimationFrame(loop);
  }

  Object.assign(PX, { plane, ramp, dither, blendHex, noise, rough, grain, hatch, glints, snap, R, text, textWidth, eachBlock, glow, sign, still, kana, fade, plating, skyline, traffic, hash, disc, line, sky, gull, box, flow, Actor, Stage, stages, run, prepare, reduced });
})();
