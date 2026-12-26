'use strict';

/* Cala Cantalar, Cabo de las Huertas: dusk for the opening, night for the close. */
(() => {
  const PX = window.PX;
  const { R, plane, ramp, dither, blendHex, noise, rough, grain, glints, glow, text, textWidth, eachBlock, hash, gull, skyline, traffic, poses, Actor, INK } = PX;

  const DUSK = {
    sky: ['#120a12', '#1d0d18', '#32121f', '#561c26', '#86302b', '#bd4c33'],
    sea: ['#4a2230', '#2e1b2b', '#1c1622', '#120f18'],
    cove: '#24474c', glint: '#e0704a',
    rock: '#4a3029', strata: '#74493a', crack: '#2c1c1b', scrub: '#26231b', scrubLit: '#4b4329', rim: '#d8734c',
    shelf: '#6b4738', shelfLit: '#b87552', shelfDark: '#3a2623',
    tower: '#d9c3b4', sand: '#a06d4c', wood: '#8a5a40', towerDark: '#7d6259', beam: '#ffdca0', bird: '#f1c0a0', cloud: '#2a1220', cloudLit: '#d2593a'
  };
  const NIGHT = {
    sky: ['#07070d', '#0a0a13', '#0e0e1b', '#141324', '#1c182c', '#2a1c30'],
    sea: ['#1a1a2c', '#131423', '#0e0f1a', '#0a0a12'],
    cove: '#17323a', glint: '#5f6c94',
    rock: '#211d28', strata: '#393342', crack: '#14111a', scrub: '#12131a', scrubLit: '#242832', rim: '#6d5f7a',
    shelf: '#322b36', shelfLit: '#6d6070', shelfDark: '#1c1822',
    tower: '#a39ba6', sand: '#57495a', wood: '#4c4150', towerDark: '#544c5c', beam: '#ffe2a6', bird: '#8d86a0', cloud: '#0d0c17', cloudLit: '#2f2a42'
  };
  const LED = { face: '#ff3b3b', top: '#ff8f78', side: '#571217', shade: '#c22529' };
  const BONE = '#f7e6e0';

  const GROUND = 26;

  /* The headland: a low back of limestone that comes down to a flat shelf. */
  function cape(s) {
    const { from, peak, light } = s.cape;
    const bare = (x) => {
      const d = x - from;
      if (d < -26) return 0;
      const shelf = 2.5 + Math.max(0, Math.min(1, (d + 26) / 30)) * 3 + noise(x * 0.3, 3) * 1.6;
      const back = Math.max(0, d - s.vw * 0.03);
      const steps = Math.floor(noise(x * 0.045, 8) * 4) * 1.7;
      return shelf + (peak + steps) * (1 - Math.exp(-back / (s.vw * 0.15))) + (back ? noise(x * 0.16, 1) * 3 + noise(x * 0.6, 2) : 0);
    };
    /* a level terrace under the lighthouse, with the slope easing into it */
    const terrace = Math.round(bare(light));
    return (x) => {
      const off = Math.max(0, Math.min(1, (Math.abs(x - light) - 14) / 16));
      return terrace + (bare(x) - terrace) * off * off * (3 - 2 * off);
    };
  }

  /* Bushes: one per cell of a loose grid. Returns how lit this pixel of the bush is, or -1. */
  function bush(x, d, w, h) {
    const cx = Math.floor(x / w);
    const cy = Math.floor(d / h);
    let best = -1;
    for (let i = -1; i <= 1; i += 1) {
      for (let j = -1; j <= 1; j += 1) {
        const id = [cx + i, cy + j];
        const size = grain(id[0] * 3 + 1, id[1] * 5);
        if (size < 0.34) continue;
        const ex = (x - (id[0] + 0.2 + grain(id[0], id[1]) * 0.6) * w) / (w * (0.35 + size * 0.42));
        const ey = (d - (id[1] + 0.2 + grain(id[1], id[0]) * 0.6) * h) / (h * (0.35 + size * 0.42));
        const r = ex * ex + ey * ey;
        if (r < 1) best = Math.max(best, 0.45 + ey * 0.42 - ex * 0.28 + (grain(Math.floor(x * 2), Math.floor(d * 2)) - 0.5) * 0.35);
      }
    }
    return best;
  }

  function headland(c, s, p) {
    const base = s.horizon + 7;
    const height = cape(s);
    const from = s.cape.from - 26;
    const tall = s.cape.peak + 20;
    const rock = ramp([p.crack, blendHex(p.crack, p.rock, 0.6), p.rock, p.strata, blendHex(p.strata, p.rim, 0.55)], 2);
    const plant = [blendHex(p.scrub, p.crack, 0.45), p.scrub, blendHex(p.scrub, p.scrubLit, 0.5), p.scrubLit, blendHex(p.scrubLit, p.rim, 0.35)];
    const shelf = ramp([p.shelfDark, p.shelf, p.shelfLit], 2);
    const sand = [blendHex(p.sand, p.shelfDark, 0.45), p.sand, blendHex(p.sand, p.shelfLit, 0.5)];
    const heights = new Map();
    const at = (x) => {
      const key = Math.round(x * 2);
      if (!heights.has(key)) heights.set(key, height(x));
      return heights.get(key);
    };
    plane(c, from, base - tall, s.Rt - from, tall + 1, (x, y, ix, iy) => {
      const d = base - y;
      const h = at(x);
      if (d > h) return null;
      const deep = h - d;
      const inland = x - s.cape.from;
      /* the strip of sand and pebbles, then the wet shelf */
      if (inland > s.vw * 0.1 && d < 3.4 + noise(x * 0.09, 4) * 2.4) return grain(ix, iy) > 0.93 ? p.shelfDark : dither(sand, 0.25 + d * 0.16 + noise(x * 0.5, d) * 0.3, ix, iy);
      if (d < 5.2 && inland < s.vw * 0.12) return dither(shelf, d < 0.8 ? 0 : 0.2 + noise(x * 0.35, d * 1.4) * 0.6 + (deep < 1 ? 0.4 : 0), ix, iy);
      if (deep < 0.5) return p.rim;
      /* tilted beds: a lit lip, the face, and the shadow under the next one */
      const bed = (d + x * 0.13 + rough(x * 0.028, d * 0.04) * 9) / 3.6;
      const f = bed - Math.floor(bed);
      const face = 0.3 + grain(Math.floor(bed), 7) * 0.26 + (f > 0.78 ? 0.24 : f < 0.2 ? -0.26 : 0);
      const gully = (rough(x * 0.085, d * 0.025 + 5) - 0.5) * 0.95;
      const slope = (at(x + 1) - at(x - 1)) * 0.1;
      const sun = Math.exp(-inland / (s.vw * 0.16)) * 0.2;
      const cover = noise(x * 0.03 + 2, d * 0.05) + d / (tall * 3) - (f > 0.7 ? 0.05 : 0);
      if (d > 7 && cover > 0.5) {
        const lit = bush(x, d, 5.2, 3.6);
        if (lit >= 0) return dither(plant, lit + sun + gully * 0.3, ix, iy);
      }
      return dither(rock, face + gully + slope + sun + (deep < 1.5 ? 0.24 : 0), ix, iy);
    });
    /* palms on the hilltop */
    for (const [spot, high] of [[0.955, 13], [0.972, 10], [0.992, 16]]) {
      const x = s.vw * spot;
      const y = base - height(x) + 1;
      const [shade, lit] = [blendHex(p.scrub, INK, 0.45), blendHex(p.scrubLit, p.rim, 0.25)];
      for (let i = 0; i < high; i += 0.5) R(c, x + (i / high) ** 2 * 2.4, y - i, i < high * 0.4 ? 1.5 : 1, 0.5, i % 1.5 ? shade : lit);
      const [tx, ty] = [x + 2.6, y - high];
      for (let i = 0; i < 11; i += 1) {
        const a = Math.PI * (0.92 + (i / 10) * 1.16);
        const long = 6 + hash(i + spot * 90) * 2.4;
        for (let n = 0; n < long; n += 0.5) {
          const droop = (n / long) ** 2 * (3.6 + Math.abs(Math.cos(a)) * 2);
          R(c, tx + Math.cos(a) * n, ty + Math.sin(a) * n * 0.7 + droop, 1, n > long * 0.35 ? 1.5 : 1, i % 3 ? shade : lit);
        }
      }
    }
    lightTower(c, s, p, s.cape.light, base - height(s.cape.light));
  }

  /* Lighthouse of the cape: keeper's house, tapered tower, gallery and lantern,
     every piece centred on cx and standing on y. */
  function lightTower(c, s, p, cx, y) {
    const wall = [p.towerDark, blendHex(p.towerDark, p.tower, 0.55), p.tower, blendHex(p.tower, '#ffffff', 0.3)];
    const stone = [p.crack, p.rock, p.strata, p.shelfLit];
    const block = (w, top, h, color) => R(c, cx - w / 2, top, w, h, color);
    s.lamp = [cx, y - 35];
    /* footing, sunk into the terrace */
    block(27, y - 2.5, 4.5, INK);
    plane(c, cx - 13, y - 2, 26, 4, (px, py, ix, iy) => dither(stone, 0.7 - (py - y + 2) * 0.16 - ((ix + (iy >> 1) * 3) % 9 === 0 ? 0.4 : 0), ix, iy));
    /* house */
    block(23, y - 9.5, 7.5, INK);
    plane(c, cx - 11, y - 8, 22, 6, (px, py, ix, iy) => dither(wall, 0.62 - (px - cx) * 0.02, ix, iy));
    block(23, y - 9, 1, p.rim);
    for (const side of [-1, 1]) R(c, cx + side * 7.5 - 1, y - 6, 2, 2.5, INK);
    /* tower */
    plane(c, cx - 5, y - 30.5, 10, 28.5, (px, py, ix, iy) => {
      const half = 2.75 + (py - (y - 30.5)) * 0.045;
      const e = (px + 0.25 - cx) / half;
      if (Math.abs(e) > 1.2) return null;
      return Math.abs(e) > 1 ? INK : dither(wall, 0.6 - e * 0.5 - (e < -0.7 ? 0.2 : 0), ix, iy);
    });
    for (const top of [y - 25, y - 16]) block(1, top, 2, INK);
    block(2, y - 4.5, 2.5, INK);
    /* gallery and lantern */
    block(9, y - 32, 1.5, INK);
    block(9, y - 32.5, 0.5, p.tower);
    for (let i = -4.5; i <= 4; i += 8.5 / 5) R(c, cx + i, y - 34, 0.5, 1.5, p.towerDark);
    block(9, y - 34, 0.5, p.towerDark);
    block(5, y - 37.5, 5, INK);
    for (let i = 0; i < 4; i += 1) block(6 - i * 1.5, y - 38 - i * 0.5, 0.5, i ? p.towerDark : INK);
    block(1, y - 41, 1.5, p.towerDark);
  }

  /* Pale stone platform in the foreground: worn level on top, then broken in
     beds, with pools of sea water that still hold some sky. */
  function platform(c, s, p, floor) {
    const stone = ramp([p.crack, p.shelfDark, p.shelf, p.shelfLit], 3);
    const pool = ramp([p.sea[p.sea.length - 1], p.sea[0], p.sky[p.sky.length - 1]], 3);
    const deep = s.vh - s.ground;
    const pools = [];
    for (let i = 0; i < s.vw / 60; i += 1) pools.push([s.L + hash(i + 31) * (s.Rt - s.L), s.ground + 13 + hash(i + 8) * 6, 9 + hash(i + 3) * 12]);
    plane(c, s.L, s.ground - 2, s.Rt - s.L, deep + 2, (x, y, ix, iy) => {
      const d = y - s.ground + noise(x * 0.12, 1) * 1.6;
      if (d < 0) return null;
      if (d < 0.6) return p.shelfLit;
      for (const [px, py, w] of pools) {
        const e = Math.hypot((x - px) / w, (y - py) / 1.9) + (noise(x * 0.4, y) - 0.5) * 0.3;
        if (e < 0.86) return dither(pool, 0.75 - (y - py + 2) * 0.16 + (noise(x * 0.2, y * 3) > 0.7 ? 0.2 : 0), ix, iy);
        if (e < 1) return y < py ? p.crack : p.shelfLit;
      }
      const bed = (d + rough(x * 0.018, d * 0.06) * 15 + x * 0.02) / (3.4 + d * 0.12);
      const f = bed - Math.floor(bed);
      const flat = d < 9 ? 0.6 - d * 0.012 : 0.42;
      const broken = noise(x * 0.06 + Math.floor(bed) * 7, 5);
      const edge = broken < 0.34 ? 0 : f < 0.12 ? -0.4 : f > 0.86 ? 0.28 : 0;
      const wear = (rough(x * 0.07, d * 0.3) - 0.5) * 0.7 + (noise(x * 0.35, d * 1.1) > 0.8 ? -0.22 : 0);
      const end = Math.max(0, (d - deep + 7) / 7);
      if (end > PX.bayer(ix, iy)) return floor;
      return dither(stone, flat + (d < 9 ? edge * 0.4 : edge) + wear + (grain(ix, iy) - 0.5) * 0.12, ix, iy);
    });
  }

  /* Wooden rail of the coastal path. */
  function rail(c, s, p) {
    const y = s.ground + 1;
    const from = Math.round(s.vw * 0.8);
    const dark = blendHex(p.wood, INK, 0.5);
    for (const dy of [14, 8]) {
      R(c, from, y - dy - 0.5, s.Rt - from, 3, INK);
      R(c, from, y - dy, s.Rt - from, 2, p.wood);
      R(c, from, y - dy, s.Rt - from, 0.5, p.shelfLit);
      R(c, from, y - dy + 1.5, s.Rt - from, 0.5, dark);
      for (let x = from; x < s.Rt; x += 5) R(c, x + hash(x + dy) * 4, y - dy + 1, 2 + hash(x) * 2, 0.5, dark);
    }
    for (let x = from; x < s.Rt; x += 24) {
      R(c, x - 0.5, y - 18.5, 4, 20, INK);
      R(c, x, y - 18, 3, 19, p.wood);
      R(c, x, y - 18, 0.5, 19, p.shelfLit);
      R(c, x + 2, y - 18, 1, 19, dark);
      R(c, x, y - 18, 3, 0.5, p.shelfLit);
      R(c, x + 1, y - 13, 0.5, 6, dark);
      for (const dy of [13, 7]) R(c, x + 1, y - dy, 0.5, 0.5, INK);
    }
  }

  /* Dry grass and sea lavender, moved by the wind. */
  function tufts(c, s, p, t) {
    for (let i = 0; i < s.vw / 40; i += 1) {
      const x = s.L + 8 + hash(i + 11) * (s.Rt - s.L - 16);
      const y = s.ground + 12 + hash(i + 5) * 11;
      const lean = Math.sin(t * 1.1 + i) * 1.3 + Math.sin(t * 2.7 + i * 2) * 0.4;
      for (let b = 0; b < 13; b += 1) {
        const side = (b - 6) / 6;
        const high = 5 + hash(i * 13 + b) * 6;
        const color = b % 3 ? (b % 2 ? p.scrubLit : p.scrub) : blendHex(p.scrubLit, p.rim, 0.4);
        /* each blade in as few upright strokes as its bend allows */
        let foot = 0;
        let at = null;
        let n = 0;
        for (; n < high; n += 0.5) {
          const k = n / high;
          const bend = PX.snap(x + side * 1.6 + (side * 3.4 + lean) * k * k);
          if (bend === at) continue;
          if (at !== null) R(c, at, y - n + 0.5, 0.5, n - foot, color);
          [at, foot] = [bend, n];
        }
        R(c, at, y - n + 0.5, 0.5, n - foot, color);
        if (b % 5 === 1) R(c, x + side * 5 + lean, y - high - 0.5, 1, 1, p.rim);
      }
    }
  }

  /* Where things stand and in which colours. Actors need it before anything is painted. */
  function survey(s, base) {
    const night = base === NIGHT;
    s.p = PX.cove(base);
    s.led = Object.fromEntries(Object.entries(LED).map(([key, value]) => [key, PX.tone(value)]));
    if (PX.lightTheme) [s.led.face, s.led.top, s.led.side, s.led.shade] = PX.led;
    s.ground = s.vh - GROUND;
    s.horizon = s.ground - Math.max(24, Math.round(s.ground * 0.17));
    const wide = s.vw > 260;
    s.cape = {
      from: s.vw * (wide ? 0.56 : 0.3),
      peak: Math.min(70, s.horizon * (wide ? 0.4 : 0.34)),
      light: Math.round(s.vw * (wide ? 0.9 : 0.8))
    };
    s.sun = night ? s.vw * 0.16 : s.vw * (PX.lightTheme ? 0.7 : wide ? 0.6 : 0.4);
  }

  function backdrop(c, s, night, floor) {
    const p = s.p;
    const H = s.horizon;
    const day = PX.lightTheme;
    const moon = night && !day;
    /* sky: tones, the glow of the sun that has just gone, and torn clouds lit from below */
    const air = ramp(p.sky, 4);
    const vapour = ramp([p.cloud, blendHex(p.cloud, p.cloudLit, 0.35), p.cloudLit, blendHex(p.cloudLit, p.glint, 0.5)], 2);
    const cloud = (x, y) => {
      const k = y / H;
      if (k < 0.08 || k > 0.96) return 0;
      const n = rough(x * 0.008 + 3, y * 0.07 + (night ? 40 : 0)) + noise(x * 0.09, y * 0.45) * 0.1 + noise(x * 0.3, y) * 0.03;
      return Math.max(0, n - (night ? 0.63 : 0.58 + Math.abs(k - 0.62) * 0.12)) * 9 * Math.min(1, (k - 0.08) * 6);
    };
    plane(c, s.L, 0, s.Rt - s.L, H + 1, (x, y, ix, iy) => {
      const k = y / H;
      const warm = Math.exp(-(((x - s.sun) / (s.vw * 0.3)) ** 2)) * k * k * (night ? 0.05 : 0.14);
      const sky = dither(air, k * 0.95 + warm, ix, iy);
      const body = cloud(x, y);
      if (body * 1.6 < PX.bayer(ix, iy)) return sky;
      /* light comes from under the horizon: bellies burn, tops stay dark */
      const belly = Math.max(0, body - cloud(x, y + 3.5)) * 0.9 + warm * 1.5 + (night ? 0 : k * 0.28 - 0.12);
      return dither(vapour, belly, ix, iy);
    });
    if (!day) {
      /* stars gather in a band across the sky */
      for (let i = 0; i < s.vw * (night ? 3.2 : 1.1); i += 1) {
        const x = s.L + hash(i) * (s.Rt - s.L);
        const y = hash(i + 77) * H * (night ? 0.86 : 0.4);
        const band = Math.abs(y - H * 0.5 + (x - s.vw * 0.5) * 0.2) / (H * 0.35);
        if (hash(i + 13) > 1.15 - band * 0.6 && night) continue;
        if (cloud(x, y)) continue;
        const bright = hash(i + 3);
        R(c, x, y, bright > 0.965 ? 1 : 0.5, bright > 0.965 ? 1 : 0.5, bright > 0.8 ? BONE : bright > 0.4 ? '#8d7c8c' : '#4d4557');
      }
    }
    if (moon) {
      const [mx, my] = [s.sun, H * 0.26];
      glow(c, mx, my, 46, '#e9d3c4', 0.05);
      plane(c, mx - 13, my - 13, 26, 26, (x, y, ix, iy) => {
        const [ex, ey] = [(x - mx) / 12, (y - my) / 12];
        const r = Math.hypot(ex, ey);
        if (r > 1) return null;
        const lit = -ex * 0.95 + ey * 0.25 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.35 - 0.16;
        return lit < 0.06 ? (lit > -0.05 && PX.bayer(ix, iy) < 0.4 ? '#4a4150' : '#15131f') : dither(['#85748a', '#bda7a6', '#e9d3c4', '#fbeee2'], lit * 1.5, ix, iy);
      });
    } else if (day) {
      glow(c, s.sun, H * (night ? 0.3 : 0.55), 44, p.sun, 0.09);
      PX.disc(c, s.sun, H * (night ? 0.3 : 0.55), night ? 13 : 16, p.sun);
    }
    /* Alicante across the bay, sunk in the haze of the horizon */
    const town = day
      ? { wall: p.towerDark, edge: p.tower, hot: p.tower, cold: p.sea[1] }
      : { wall: p.crack, edge: p.rim, hot: '#ffc27a', cold: s.led.face };
    const far = { ...town, wall: blendHex(p.sky[p.sky.length - 1], town.wall, 0.55), edge: blendHex(p.sky[p.sky.length - 1], town.wall, 0.4), hot: blendHex(town.hot, town.wall, 0.5), cold: blendHex(town.hot, town.wall, 0.7) };
    skyline(c, s.L, s.cape.from + s.vw * 0.08, H + 1, Math.min(58, H * 0.3), far, 31);
    skyline(c, s.L, s.cape.from + s.vw * 0.08, H + 1, Math.min(42, H * 0.22), town, 14);
    PX.fade(c, s.L, s.cape.from + s.vw * 0.08, H - 7, 8, blendHex(p.sky[p.sky.length - 1], p.sea[0], 0.4), true);
    /* water: swell drawn in perspective, a path of light under the sun, shallows by the cove */
    const water = ramp(p.sea, 3);
    const span = s.ground - H + 1;
    plane(c, s.L, H, s.Rt - s.L, span, (x, y, ix, iy) => {
      const k = (y - H) / span;
      const near = 0.25 + k;
      const swell = noise(x * (0.16 / near), y * (1.7 - k * 0.8) + 20);
      const path = Math.exp(-(((x - s.sun) / (12 + k * s.vw * 0.12)) ** 2));
      if (swell > 0.86 - path * (night ? 0.34 : 0.26)) return PX.bayer(ix, iy) < 0.35 + path * 0.7 ? (moon && path > 0.4 ? '#a9979c' : p.glint) : blendHex(p.glint, p.sea[0], 0.6);
      const inshore = Math.min(1, Math.max(0, (x - s.cape.from - 4 - (y - H - 7) * 4) / 26)) * Math.max(0, 1 - Math.abs(y - H - 12) / 9);
      if (inshore * 1.25 > PX.bayer(ix, iy)) return swell > 0.62 ? blendHex(p.cove, BONE, 0.18) : swell < 0.3 ? blendHex(p.cove, p.sea[2], 0.4) : p.cove;
      return dither(water, k * 0.85 + (0.5 - swell) * 0.5, ix, iy);
    });
    headland(c, s, p);
    platform(c, s, p, floor);
  }

  function water(c, s, p, t) {
    const top = s.horizon + 7;
    glints(c, s.L, s.Rt, top, s.ground - 1, p.glint, t);
    /* the lights of the city, stretched by the water */
    if (!PX.lightTheme) for (let i = 0; i < s.cape.from / 7; i += 1) {
      const x = s.L + i * 7 + hash(i) * 5;
      const long = 4 + hash(i + 40) * 9;
      for (let n = 0; n < long; n += 1) {
        if (Math.sin(t * 2 + i * 1.9 + n) < -0.1) continue;
        c.globalAlpha = 0.8 * (1 - n / long);
        R(c, x + Math.sin(t * 1.5 + n + i) * 1.2, top - 6 + n * 1.5, 1.5, 0.5, i % 4 ? '#ffc27a' : s.led.face);
      }
      c.globalAlpha = 1;
    }
    /* foam along the shelf, and spray where the swell meets the platform */
    for (let x = s.cape.from - 28; x < s.Rt; x += 2.5) {
      const lap = Math.sin(x * 0.35 + t * 1.1) + Math.sin(x * 0.13 - t * 0.7);
      if (lap > 0.2) R(c, x, top + 1 + lap * 0.5, 2.5, 0.5, BONE);
      if (lap > 1.1) R(c, x, top + 2.5, 1.5, 0.5, blendHex(p.cove, BONE, 0.5));
    }
    for (let x = s.L; x < s.Rt; x += 2) {
      const surge = Math.sin(x * 0.11 + t * 1.2) + Math.sin(x * 0.31 + t * 0.8) * 0.5;
      if (surge > 0.55) {
        R(c, x, s.ground - 1 - surge, 2, 0.5, blendHex(p.glint, BONE, 0.5));
        if (hash(x + Math.floor(t * 4)) > 0.8) R(c, x, s.ground - 2.5 - surge * 2, 0.5, 0.5, BONE);
      }
    }
  }

  function lighthouse(c, s, p, t) {
    const [x, y] = s.lamp;
    const reach = Math.cos(t * 0.5);
    const width = Math.abs(reach);
    c.fillStyle = p.beam;
    for (const side of [1, -1]) {
      const far = s.vw * 0.5 * reach * side;
      for (let i = 4; i < far; i += 1) {
        const h = 0.75 + i * 0.07;
        c.globalAlpha = 0.17 * (1 - i / far) * width;
        c.fillRect(PX.snap(x + side * i), PX.snap(y - h), 1, PX.snap(h * 2));
        c.globalAlpha *= 0.7;
        c.fillRect(PX.snap(x + side * i), PX.snap(y - h * 0.45), 1, PX.snap(h * 0.9));
      }
    }
    c.globalAlpha = 1;
    if (!PX.lightTheme) glow(c, x, y, 13, p.beam, 0.12);
    R(c, x - 2, y - 2, 4, 4, width < 0.3 ? '#ffffff' : p.beam);
    R(c, x - 0.5, y - 2, 1, 4, blendHex(p.beam, p.towerDark, 0.6));
  }

  /* ---------- the title: a display panel bolted to the rock ---------- */

  const NAME = ['SEBASTIAN', 'PASKER'];
  const ROLE = ['BACKEND ENGINEERING', 'AND LINUX SPECIALIST'];

  /* Every block of a letter is a little matrix of lamps. */
  function lampBlock(c, x, y, b, led, on) {
    const lamps = Math.max(1, Math.floor(b / 2));
    const step = b / lamps;
    R(c, x, y, b, b, on ? led.shade : blendHex(led.side, '#0d090c', 0.55));
    for (let n = 0; n < lamps; n += 1) {
      for (let m = 0; m < lamps; m += 1) {
        R(c, x + n * step, y + m * step, step - 0.5, step - 0.5, on ? led.face : led.side);
        if (on) R(c, x + n * step, y + m * step, step - 1, 0.5, led.top);
      }
    }
  }

  /* The greeting: free standing letters, a steel tray with lamps in front. */
  function paintGreeting(c, s) {
    const b = s.block;
    const word = PX.contact.word;
    const place = (i, col, row) => [s.wordX + (i * 6 + col) * b, s.top + row * b];
    const width = word.length * 6 * b - b;
    glow(c, s.wordX + width / 2, s.top + 4 * b, width * 0.62, s.led.face, 0.05);
    for (let d = 3; d > 0; d -= 0.5) eachBlock(word, (...at) => {
      const [x, y] = place(...at);
      R(c, x + d - 0.5, y - 0.5, b + 1, b + 1.5, d === 3 ? INK : blendHex(s.led.side, INK, 0.25 + d * 0.12));
    });
    eachBlock(word, (...at) => {
      const [x, y] = place(...at);
      R(c, x - 1, y - 1, b + 2, b + 2, INK);
    });
    eachBlock(word, (...at) => {
      const [x, y] = place(...at);
      R(c, x - 0.5, y - 0.5, b + 1, b + 1, blendHex(s.led.side, s.led.shade, 0.5));
    });
    eachBlock(word, (...at) => lampBlock(c, ...place(...at), b, s.led, true));
    R(c, s.wordX - 5, s.top + 7 * b + 0.5, width + 13, 2.5, INK);
    R(c, s.wordX - 4.5, s.top + 7 * b + 1, width + 12, 1.5, '#3f3035');
    R(c, s.wordX - 4.5, s.top + 7 * b + 1, width + 12, 0.5, '#6b5658');
  }

  /* The display never changes unless he leans on it, so it is painted once. */
  function paintPanel(c, s, lit) {
    const { x, y, w, h } = s.panel;
    const b = s.block;
    const floor = s.ground + 7;
    const steel = ['#1b1417', '#2a2024', '#3f3035', '#6b5658'];
    for (const leg of [x + 10, x + w - 18]) {
      plane(c, leg, y + h, 8, floor - y - h, (px, py, ix, iy) => (px - leg < 0.5 || px - leg > 7 ? INK : dither(steel, 0.75 - (px - leg) * 0.13, ix, iy)));
      R(c, leg - 4.5, floor - 1.5, 17, 3.5, INK);
      R(c, leg - 4, floor - 1, 16, 2, steel[2]);
      R(c, leg - 4, floor - 1, 16, 0.5, steel[3]);
      for (const bolt of [leg - 2.5, leg + 9.5]) R(c, bolt, floor - 1.5, 1, 1, steel[3]);
    }
    for (let i = 0; i < 34; i += 0.5) R(c, x + 22 - i * 1.1, y + h + (floor + 3 - y - h) * Math.min(1, (i / 15) ** 0.6), 1, 1, INK);
    /* casing: steel edge, screws, vents along the top */
    R(c, x - 3.5, y - 3.5, w + 7, h + 7, INK);
    plane(c, x - 3, y - 3, w + 6, h + 6, (px, py, ix, iy) => dither(steel, 0.62 - ((py - y) / h) * 0.4 + (noise(px * 0.2, py * 0.2) - 0.5) * 0.25, ix, iy));
    R(c, x - 3, y - 3, w + 6, 0.5, '#8d6f6c');
    R(c, x + w + 2.5, y - 3, 0.5, h + 6, '#d9704a');
    for (let i = 4; i < w - 4; i += 3) R(c, x + i, y - 2, 1.5, 1, INK);
    R(c, x - 0.5, y - 0.5, w + 1, h + 1, INK);
    R(c, x, y, w, h, '#0d090c');
    /* dark modules of the display */
    c.globalAlpha = 0.5;
    for (let i = b; i < w; i += b * 2) R(c, x + i, y, 0.5, h, '#1c1418');
    for (let i = b; i < h; i += b * 2) R(c, x, y + i, w, 0.5, '#1c1418');
    c.globalAlpha = 1;
    if (b > 2) for (const [bx, by] of [[x - 2.5, y - 2.5], [x + w + 1, y - 2.5], [x - 2.5, y + h + 1], [x + w + 1, y + h + 1]]) R(c, bx, by, 1.5, 1.5, steel[3]);

    NAME.forEach((word, row) => {
      const top = y + 6 + row * (8 * b + 1);
      const left = x + 6;
      const cell = (i, col, line_) => [left + (i * 6 + col) * b, top + line_ * b];
      for (const [grow, alpha] of [[2.5, 0.09], [1, 0.16]]) {
        c.globalAlpha = alpha;
        eachBlock(word, (i, col, line_) => {
          const [px, py] = cell(i, col, line_);
          if (lit(i, row)) R(c, px - grow, py - grow, b + grow * 2, b + grow * 2, s.led.face);
        });
      }
      c.globalAlpha = 1;
      eachBlock(word, (i, col, line_) => lampBlock(c, ...cell(i, col, line_), b, s.led, lit(i, row)));
    });
    const y0 = y + 6 + 2 * (8 * b + 1) + 2;
    R(c, x + 6, y0 - 2, w - 12, 0.5, '#4a383c');
    text(c, '>', x + 6, y0 + 3, s.led.face);
    ROLE.forEach((words, i) => text(c, words, x + 16, y0 + 3 + i * 10, BONE));
  }

  function panel(c, s, t, since) {
    const { x, y, w, h } = s.panel;
    const fading = since < 1.2;
    if (fading) {
      /* Power dips from the side he leans on. */
      paintPanel(c, s, (i, row) => {
        const local = since - (NAME[0].length - i) * 0.045 - row * 0.03;
        return !(local > 0 && local < 0.42 && Math.sin(local * 58) > -0.2);
      });
    } else c.drawImage(s.art, s.L, 0, s.art.width / PX.D, s.art.height / PX.D);
    const y0 = y + 6 + 2 * (8 * s.block + 1) + 2;
    if (s.block > 2) for (let i = 0; i < 4; i += 1) R(c, x + w - 5, y + h - 20 + i * 4, 1.5, 1.5, Math.sin(t * (2 + i) + i * 2) > 0 ? '#a7cfa4' : '#2c3a2c');
    if (t % 1 < 0.55) R(c, x + 16 + textWidth(ROLE[1]) + 3, y0 + 13, 4, 7, s.led.face);
  }

  PX.hero = {
    raw: true,
    eager: true,
    fill: true,
    light: { color: '#ff7a52', side: 1 },
    scale(wide, host) {
      const tall = host.clientHeight;
      if (wide >= 2200 && tall >= 960) return 6;
      if (wide >= 1800 && tall >= 760) return 5;
      if (wide >= 1100 && tall >= 560) return 4;
      return wide >= 720 ? 3 : 2;
    },
    measure(s) {
      s.block = s.vw >= 330 ? 4 : s.vw >= 205 ? 3 : 2;
      survey(s, DUSK);
    },
    paint(c, s) {
      const b = s.block;
      backdrop(c, s, false, PX.grounds.hero);
      const w = Math.max((NAME[0].length * 6 - 1) * b + 12, 16 + textWidth(ROLE[1]) + (s.vw < 180 ? 4 : 14));
      const h = 2 * (8 * b + 1) + 32;
      s.panel = { x: s.vw < 180 ? 1 : s.vw < 240 ? 4 : Math.round(s.vw * 0.055), y: s.ground - h, w, h };
      s.wall = s.panel.x + w + 4;
      s.art = document.createElement('canvas');
      s.art.width = c.canvas.width;
      s.art.height = c.canvas.height;
      const art = s.art.getContext('2d');
      art.setTransform(c.getTransform());
      paintPanel(art, s, () => true);
    },
    setup(s) {
      s.actor = new Actor(s.vw + 30, s.ground + 8);
      s.actor.speed = Math.max(46, s.vw / 5.2);
      s.shakeAt = -9;
      s.home = () => {
        s.actor.go(Math.min(s.vw - 14, s.wall + 9), poses.lean, false);
        s.leaning = true;
      };
      s.home();
    },
    layout(s) {
      if (!s.actor) return;
      s.actor.y = s.ground + 8;
      s.home();
      if (s.t > 3) s.actor.settle();
    },
    update(s) {
      const a = s.actor;
      if (s.leaning && !a.walking && s.wasWalking) {
        s.shakeAt = s.t;
        if (s.say) s.say(0);
      }
      s.wasWalking = a.walking;
      if (s.returnAt && s.t > s.returnAt && !a.walking) {
        s.returnAt = 0;
        s.home();
      }
    },
    click(s, point) {
      const a = s.actor;
      if (Math.abs(point.x - a.x) < 14 && point.y > a.y - 60) {
        a.pose = poses.wave;
        a.target = null;
        a.since = 0;
        a.flip = false;
        if (s.say) s.say(1);
      } else {
        a.go(Math.max(12, Math.min(s.vw - 12, point.x)), poses.stand);
        if (s.say) s.say(-1);
      }
      s.leaning = false;
      s.returnAt = s.t + 3.6;
      if (PX.paused || PX.reduced.matches) a.settle();
    },
    draw(c, s, t) {
      const p = s.p;
      lighthouse(c, s, p, t);
      water(c, s, p, t);
      for (let i = 0; i < 3; i += 1) gull(c, ((t * (8 + i * 2) + i * 70) % (s.vw + 30)) - 15, s.horizon * (0.3 + i * 0.07) + Math.sin(t + i) * 4, t + i, p.bird);
      traffic(c, s.L, s.Rt, s.horizon * 0.42, t, Math.round(s.vw / 45), [s.led.face, '#7fd3ff', '#ffc27a']);
      if (s.vw > 260) rail(c, s, p);
      tufts(c, s, p, t);
      panel(c, s, t, t - s.shakeAt);
      s.actor.draw(c, t, s.pointer);
    }
  };

  PX.contact = {
    raw: true,
    fill: true,
    light: { color: '#ff5a4a', side: 1 },
    scale: (wide) => (wide >= 1100 ? 4 : wide >= 720 ? 3 : 2),
    word: 'HI!',
    measure(s) {
      s.block = s.vw >= 180 ? 4 : 3;
      survey(s, NIGHT);
    },
    paint(c, s) {
      backdrop(c, s, true, PX.grounds.contact);
      s.art = null;
    },
    setup(s) {
      s.actor = new Actor(0, 0);
      s.actor.pose = (t) => (t % 9 > 7 || s.greet > t ? poses.sitWave(t) : poses.sit(t));
      PX.contact.layout(s);
    },
    layout(s) {
      if (!s.actor) return;
      const width = PX.contact.word.length * 6 * s.block - s.block;
      s.wordX = Math.round(Math.max(8, s.vw * 0.09));
      s.top = s.ground + 9 - 7 * s.block;
      s.actor.x = Math.min(s.vw - 20, s.wordX + width - s.block * 9);
      s.actor.y = s.top;
      s.art = null;
    },
    click(s) {
      s.greet = s.t + 2.2;
    },
    draw(c, s, t) {
      const p = s.p;
      if (!s.art) {
        s.art = document.createElement('canvas');
        s.art.width = s.back.width;
        s.art.height = s.back.height;
        const art = s.art.getContext('2d');
        art.setTransform(PX.D, 0, 0, PX.D, -s.L * PX.D, 0);
        paintGreeting(art, s);
      }
      lighthouse(c, s, p, t);
      water(c, s, p, t);
      traffic(c, s.L, s.Rt, s.horizon * 0.42, t, Math.round(s.vw / 45), [s.led.face, '#7fd3ff', '#ffc27a']);
      if (s.vw > 260) rail(c, s, p);
      tufts(c, s, p, t);
      c.drawImage(s.art, s.L, 0, s.art.width / PX.D, s.art.height / PX.D);
      s.actor.draw(c, t, s.pointer);
    }
  };

  PX.LED = LED;
  PX.BONE = BONE;
})();
