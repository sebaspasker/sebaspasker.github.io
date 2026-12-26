'use strict';

/* One working diorama per project. Each machine is a real stage of the
   repository and only runs at full tilt while the character operates it. */
(() => {
  const PX = window.PX;
  const { R, plane, ramp, dither, noise, rough, hatch, glints, text, textWidth, hash, disc, line, sky, gull, box, flow, glow, sign, still, plating, skyline, traffic, poses, Actor, INK } = PX;
  const WORLD = 340;
  const HEIGHT = 150;
  const FLOOR = 126;

  const TAU = Math.PI * 2;

  function lamp(c, x, y, on, t) {
    disc(c, x, y, 3, INK);
    disc(c, x, y, 2, on ? (t % 0.5 < 0.25 ? '#a7cfa4' : '#6f9a6c') : '#343038');
  }

  function gear(c, x, y, r, a, color, hole) {
    for (let i = 0; i < 8; i += 1) {
      const k = a + (i / 8) * TAU;
      R(c, x + Math.cos(k) * r - 1, y + Math.sin(k) * r - 1, 3, 3, color);
    }
    disc(c, x, y, r - 0.5, color);
    disc(c, x, y, r / 3, hole);
  }

  function fish(c, x, y, color, dark, left) {
    const s = left ? -1 : 1;
    disc(c, x, y, 4, color, 0.5);
    for (let i = 0; i < 3; i += 1) R(c, x - s * (4 + i) - (left ? 0 : 0), y - i, 1, i * 2 + 1, dark);
    R(c, x + s * 2, y - 1, 1, 1, INK);
  }

  function tray(c, x, y, i) {
    box(c, x, y, 18, 6, '#60737e', '#eadbd3', '#545b63');
    const colors = [['#e58a5c', '#50362c'], ['#97ccca', '#394248'], ['#70313a', '#4f2f34']][i % 3];
    fish(c, x + 6, y, colors[0], colors[1]);
    fish(c, x + 13, y, colors[0], colors[1]);
  }

  /* Light spills from the machine that is running. */
  function halo(c, s, spots) {
    const [x, y, r] = spots[s.step];
    if (s.at(s.step) >= 0) glow(c, x, y, r, s.scene.light.color);
  }

  const setup = (outfit) => (s) => {
    s.actor = new Actor(-20, FLOOR + 3, outfit);
  };

  /* ---------- Gloria2 ---------- */

  /* Colour stops copied from the fill layer of the project's own map. */
  const RISK = [[0, 255, 255, 255], [0.5, 32, 167, 173], [1, 133, 187, 91], [1.5, 255, 168, 39], [2, 255, 132, 0], [2.5, 232, 81, 41], [3, 255, 0, 0]];
  function risk(height) {
    const h = Math.max(0, Math.min(3, height));
    let i = 1;
    while (i < RISK.length - 1 && RISK[i][0] < h) i += 1;
    const a = RISK[i - 1];
    const b = RISK[i];
    const k = (h - a[0]) / (b[0] - a[0]);
    return `rgb(${[1, 2, 3].map((n) => Math.round(PX.mix(a[n], b[n], k))).join(',')})`;
  }
  const FARMS = [[214, 0.75, 13], [259, 1, 15], [307, 1.2, 13]];

  const gloria = {
    world: WORLD,
    height: HEIGHT,
    wave: 1.2,
    stations: [
      { x: 58, pose: (t) => poses.point(t, -9), flip: true },
      { x: 86, pose: poses.lever },
      { x: 140, focus: 225, pose: poses.operate },
      { x: 180, focus: 258, pose: (t) => poses.point(t, -4) }
    ],
    setup: setup('everyday'),
    light: { color: '#5fb3b5', side: 1 },
    paint(c, s) {
      PX.outdoors(() => gloria.view(c, s));
    },
    view(c, s) {
      sky(c, s.L, s.Rt, 118, ['#0a0d12', '#0d1218', '#111a21', '#18262d']);
      const mist = ramp(['#121c23', '#1c2d35', '#2c464e'], 3);
      plane(c, s.L, 8, s.Rt - s.L, 100, (x, y, ix, iy) => {
        const body = Math.max(0, rough(x * 0.011 + 6, y * 0.075) - 0.54) * 8 * Math.min(1, y / 40);
        return body > PX.bayer(ix, iy) ? dither(mist, y / 130 - body * 0.15 + 0.15, ix, iy) : null;
      });
      for (let i = 0; i < 190; i += 1) R(c, s.L + hash(i) * (s.Rt - s.L), hash(i + 60) * 84, hash(i + 8) > 0.94 ? 1 : 0.5, 0.5, hash(i + 8) > 0.7 ? '#f7e6e0' : '#4d5f68');
      skyline(c, s.L, s.Rt, 107, 44, { wall: '#141f26', edge: '#1c2d34', hot: '#4a5a52', cold: '#2f5258' }, 44);
      skyline(c, s.L, s.Rt, 107, 32, { wall: '#0c1318', edge: '#233841', hot: '#eac087', cold: '#5fb3b5' }, 12);
      PX.fade(c, s.L, s.Rt, 96, 11, '#1b2d34', true);
    },
    draw(c, s, t) {
      halo(c, s, [[38, 78, 30], [114, 100, 34], [163, 104, 26], [271, 42, 62]]);
      const H = gloria.wave;
      const surface = (x) => 113 + Math.sin(x * 0.085 + t * 1.7) * H * 1.7 + Math.sin(x * 0.047 - t * 1.1) * H * 1.2;
      const at = s.step;
      traffic(c, s.L, s.Rt, 44, t, 7, ['#ff5a4a', '#5fb3b5', '#eac087']);

      /* satellite and its downlink */
      const sx = 78 + Math.sin(t * 0.3) * 6;
      const sy = 18 + Math.sin(t * 0.7) * 2;
      for (const px of [sx - 25, sx + 8]) {
        box(c, px, sy - 3.5, 18, 8, '#24345c', '#7f9ad0', '#141d36');
        for (let i = 3; i < 18; i += 3) R(c, px + i, sy - 3, 0.5, 7, '#4f6aa8');
        R(c, px, sy + 0.5, 18, 0.5, '#4f6aa8');
      }
      R(c, sx - 7, sy, 15, 1, '#9a9aa4');
      box(c, sx - 4, sy - 5, 9, 11, '#9a7a34', '#e0bd68', '#5a4520');
      R(c, sx - 3, sy - 2, 7, 0.5, '#5a4520');
      R(c, sx - 2.5, sy + 2, 2, 2, '#1a2338');
      R(c, sx + 0.5, sy - 9, 0.5, 4, '#9a9aa4');
      for (let i = 0; i < 4; i += 1) R(c, sx + 0.5 - 1 - i, sy + 7 + i * 0.5, 3 + i * 2, 0.5, i ? '#dfe7e8' : INK);
      if (s.at(0) >= 0) flow(c, [[sx - 4, sy + 14], [38, 66]], t, ['#5fb3b5', '#eadbd3', '#eac087'], 44, 13, 3);

      still(c, s, 'billboard', [218, 9, 107, 107], (b) => {
        box(b, 219, 10, 104, 60, '#191c24', '#2c313a');
        R(b, 230, 71, 3, 44, INK);
        R(b, 309, 71, 3, 44, INK);
        /* coast, relief on land and depth lines at sea */
        for (let i = 0; i < 58; i += 0.5) {
          const coast = 34 + Math.sin(i * 0.16) * 6 + Math.sin(i * 0.4) * 2 + Math.sin(i * 1.3) * 0.8 - i * 0.35;
          R(b, 220, 11 + i, coast, 0.5, '#2a2f36');
          R(b, 220 + coast, 11 + i, 1, 0.5, '#7f9498');
          for (let n = 1; n < 6; n += 1) {
            const at = coast + n * (8 + n * 1.5) + Math.sin(i * 0.2 + n) * 2;
            if (at < 102) R(b, 220 + at, 11 + i, 0.5, 0.5, n % 2 ? '#24434c' : '#1f343d');
          }
          for (let n = 1; n < 4; n += 1) if (coast - n * 9 > 2) R(b, 220 + coast - n * 9 + Math.sin(i * 0.3 + n) * 1.5, 11 + i, 0.5, 0.5, '#3b434c');
        }
        for (let i = 0; i < 5; i += 1) R(b, 220, 20 + i * 11, 102, 0.5, '#20262e');
      });
      sign(c, 'MAPBOX', 294, 13, '#97ccca');
      FARMS.forEach(([, k], i) => {
        const mx = 262 + i * 16;
        const my = 54 - i * 8;
        const pulse = at === 3 && s.at(3) > 0 ? Math.floor((t * 3 + i) % 3) : 0;
        disc(c, mx, my, 6 + pulse, INK);
        disc(c, mx, my, 5 + pulse, risk(H * k));
      });

      /* open water with the fish farms */
      PX.outdoors(() => gloria.sea(c, s, t, surface, H));
      gull(c, ((t * 14) % (s.Rt - s.L + 30)) + s.L - 15, 46 + Math.sin(t) * 3, t, '#eadbd3');
      gloria.machines(c, s, t, surface, H);
    },
    sea(c, s, t, surface, H) {
      /* columns at the same height go down as one piece */
      const level = (x) => PX.snap(surface(x));
      const shines = (x) => Math.sin(x * 0.4 + t) > 0.2;
      for (let x = Math.floor(s.L), next; x < s.Rt; x = next) {
        const y = level(x);
        for (next = x + 1; next < s.Rt && level(next) === y; ) next += 1;
        R(c, x, y, next - x, 150 - y, '#223945');
        R(c, x, y + 1, next - x, 0.5, '#33606a');
        for (let from = x, to; from < next; from = to) {
          const lit = shines(from);
          for (to = from + 1; to < next && shines(to) === lit; ) to += 1;
          R(c, from, y, to - from, 0.5, lit ? '#8fc4c0' : '#4a8b90');
        }
      }
      for (const [deep, level] of [[7, 0.125], [12, 0.25], [18, 0.375], [26, 0.5]]) hatch(c, s.L, 113 + deep, s.Rt - s.L, 37 - deep, level);
      glints(c, s.L, s.Rt, 117, 146, '#3f737b', t);
      R(c, s.L, 146, s.Rt - s.L, 4, '#1b2a39');
      FARMS.forEach(([x, k, r], i) => {
        const y = surface(x) + 1;
        const color = risk(H * k);
        c.fillStyle = 'rgba(205,240,248,0.35)';
        for (let n = -r + 2; n < r; n += 4) c.fillRect(Math.round(x + n), Math.round(y), 1, 24 - Math.abs(n) * 0.5);
        for (let n = 4; n < 22; n += 5) c.fillRect(Math.round(x - r + 2), Math.round(y + n), r * 2 - 3, 1);
        for (let f = 0; f < 3; f += 1) {
          const p = t * (0.7 + f * 0.2) + f * 2 + i;
          fish(c, x + Math.cos(p) * (r - 7), y + 9 + f * 5, '#576c77', '#475057', Math.sin(p) > 0);
        }
        disc(c, x, y, r + 1, INK, 0.28);
        disc(c, x, y, r, color, 0.26);
        disc(c, x, y, r - 4, '#233a47', 0.24);
        R(c, x + r - 3, y - 19, 1, 18, INK);
        R(c, x + r - 2, y - 19, 8, 5, INK);
        R(c, x + r - 2, y - 18, 7, 3, color);
      });
      for (let i = 0; i < 4; i += 1) fish(c, ((i * 97 + t * (7 + i * 3)) % (s.Rt - s.L + 40)) + s.L - 20, 140 + (i % 2) * 5, '#314350', '#293946');

      /* pier */
      for (let x = Math.floor(s.L / 30) * 30; x < 200; x += 30) {
        R(c, x - 1, 128, 8, 22, INK);
        R(c, x, 128, 6, 22, '#3c2d26');
        R(c, x + 1, 128, 1, 22, '#49382f');
      }
      R(c, s.L, 124, 200 - s.L, 8, INK);
      R(c, s.L, 125, 199 - s.L, 6, '#513f33');
      R(c, s.L, 125, 199 - s.L, 0.5, '#a07a58');
      R(c, s.L, 128, 199 - s.L, 0.5, INK);
      hatch(c, s.L, 128.5, 199 - s.L, 2.5, 0.5);
      for (let x = Math.floor(s.L / 12) * 12; x < 198; x += 12) {
        R(c, x, 125.5, 0.5, 5.5, INK);
        R(c, x + 0.5, 125.5, 0.5, 5.5, '#6e4f36');
        R(c, x + 2, 126.5, 0.5, 0.5, INK);
        R(c, x + 4 + hash(x) * 3, 127, 3, 0.5, '#3c2d26');
      }

    },
    machines(c, s, t, surface, H) {
      still(c, s, 'dish', [20, 64, 34, 62], (b) => {
        box(b, 26, 112, 20, 12, '#596776', '#eadbd3', '#494e56');
        R(b, 34, 84, 4, 28, INK);
        R(b, 35, 84, 2, 28, '#494e56');
        /* bowl seen from the side, tilted to the satellite: rim, inside and ribs */
        const [ux, uy] = [0.62, -0.78];
        for (const [grow, shade] of [[1, null], [0, true]]) {
          for (let a = -15 - grow; a <= 15 + grow; a += 0.5) {
            const deep = 6 * (1 - (a / 15) ** 2);
            for (let d = -grow; d <= deep + grow; d += 0.5) {
              const px = 38 - uy * a - ux * d;
              const py = 77 + ux * a - uy * d;
              const k = d / Math.max(1, deep);
              R(b, px, py, 1, 1, !shade ? INK : d < 0.6 ? '#dfe7e8' : Math.abs(a % 5) < 0.4 ? '#54606d' : k > 0.6 ? '#4a5a69' : a < -3 ? '#8fa6b4' : '#6a8296');
            }
          }
        }
        line(b, 31, 68, 44, 69, '#8fa6b4', 0.5);
        line(b, 45, 87, 44, 69, '#8fa6b4', 0.5);
        disc(b, 44, 69, 2, INK);
      });
      disc(c, 44, 69, 1.2, s.at(0) >= 0 && t % 0.6 < 0.3 ? '#ff5a4a' : '#8a4334');

      /* nightly job */
      const run = s.at(1) >= 0;
      box(c, 97, 84, 34, 40, '#66342d', '#883929', '#4b2b29');
      R(c, 93, 78, 42, 6, INK);
      R(c, 94, 79, 40, 4, '#3c2223');
      sign(c, 'CRON', 114, 88, '#ff5a4a');
      disc(c, 114, 109, 8, INK);
      disc(c, 114, 109, 7, '#eadbd3');
      const a = t * (run ? 7 : 0.6);
      line(c, 114, 109, 114 + Math.sin(a) * 5, 109 - Math.cos(a) * 5, INK);
      line(c, 114, 109, 114 + Math.sin(a / 12) * 3, 109 - Math.cos(a / 12) * 3, '#66342d');
      lamp(c, 126, 79, run, t);
      flow(c, [[46, 118], [97, 118]], t, ['#5fb3b5', '#eadbd3'], run ? 40 : 12, 14, 3);
      if (run) for (let i = 0; i < 3; i += 1) disc(c, 104 + Math.sin(t * 2 + i) * 2, 74 - ((t * 14 + i * 9) % 27), 2 + i, '#eadbd3');

      /* per farm wave height */
      const tag = s.at(2) >= 0;
      box(c, 153, 100, 20, 24, '#262b37', '#394355', '#1d212c');
      R(c, 156, 103, 14, 8, INK);
      for (let i = 0; i < 12; i += 1) R(c, 157 + i, 107 + Math.sin(i * 0.9 + t * 5) * H, 1, 1, '#a7cfa4');
      R(c, 157, 115, 4, 3, risk(H));
      R(c, 164, 115, 4, 3, '#eac087');
      lamp(c, 163, 97, tag, t);
      flow(c, [[131, 118], [153, 118]], t, '#eac087', tag ? 36 : 12, 12, 3);
      if (tag) {
        const f = FARMS[Math.floor(t * 0.8) % 3];
        flow(c, [[173, 104], [190, 88], [f[0], surface(f[0]) - 20]], t, risk(H * f[1]), 60, 15, 3);
      }
      s.actor.y = 126;
      s.actor.draw(c, t, s.pointer);
    }
  };

  /* ---------- Deepfish2 ---------- */

  const ROUTES = [
    { color: '#eac087', points: [[262, 88], [270, 72], [284, 62], [300, 66], [312, 52]] },
    { color: '#ff5a4a', points: [[262, 88], [280, 84], [296, 82], [318, 74]] },
    { color: '#a7cfa4', points: [[262, 88], [264, 60], [276, 44], [296, 40]] }
  ];

  const deepfish = {
    entry: 196,
    world: WORLD,
    height: HEIGHT,
    stations: [
      { x: 100, pose: (t) => poses.point(t, -3), flip: true },
      { x: 126, pose: poses.operate },
      { x: 194, pose: poses.lever },
      { x: 246, pose: (t) => poses.point(t, -7) }
    ],
    setup: setup('everyday'),
    light: { color: '#ff7a52', side: -1 },
    paint(c, s) {
      PX.outdoors(() => deepfish.view(c, s));
    },
    view(c, s) {
      sky(c, s.L, s.Rt, 104, ['#120b10', '#1f0f16', '#391820', '#5f2624', '#8c3b2c']);
      disc(c, 58, 96, 17, '#e8643f');
      R(c, s.L, 96, s.Rt - s.L, 54, '#0f2422');
      const air = ramp(['#120b10', '#1f0f16', '#391820', '#5f2624', '#8c3b2c', '#c8553a', '#ee8a55'], 4);
      const vapour = ramp(['#2a121b', '#6b2a28', '#c8553a', '#f0a070'], 3);
      plane(c, s.L, 0, s.Rt - s.L, 97, (x, y, ix, iy) => {
        const glare = Math.exp(-Math.hypot((x - 58) * 0.45, y - 92) / 24);
        const body = Math.max(0, rough(x * 0.01 + 2, y * 0.08) + noise(x * 0.1, y * 0.4) * 0.08 - 0.57) * 9 * Math.min(1, y / 24);
        if (body > PX.bayer(ix, iy)) return dither(vapour, glare * 0.8 + y / 190 - body * 0.12, ix, iy);
        return dither(air, (y / 104) * 0.74 + glare * 0.5, ix, iy);
      });
      skyline(c, s.L, s.Rt, 97, 34, { wall: '#4a1f22', edge: '#5f2624', hot: '#8c4a30', cold: '#6b3230' }, 52);
      plane(c, 40, 78, 36, 19, (x, y, ix, iy) => {
        if (Math.hypot(x - 58, y - 96) > 17) return null;
        return y > 85 && Math.sin((y - 85) * 2.1) > 0.75 ? '#b8482f' : dither(['#d4552f', '#f08a52', '#ffc58a'], 1 - (y - 79) / 20, ix, iy);
      });
      skyline(c, s.L, 36, 97, 24, { wall: '#1c0d15', edge: '#6a2a28', hot: '#ffb46a', cold: '#7fa6d8' }, 21);
      skyline(c, 80, s.Rt, 97, 26, { wall: '#1c0d15', edge: '#6a2a28', hot: '#ffb46a', cold: '#7fa6d8' }, 23);
      const harbour = ramp(['#5a2a2c', '#38202a', '#221820', '#141216', '#101817'], 3);
      plane(c, s.L, 97, s.Rt - s.L, 53, (x, y, ix, iy) => {
        const k = (y - 97) / 53;
        const swell = noise(x * (0.14 / (0.25 + k)), y * (1.6 - k * 0.9));
        const path = Math.exp(-(((x - 58) / (9 + k * 26)) ** 2));
        if (swell > 0.88 - path * 0.34) return PX.bayer(ix, iy) < 0.35 + path * 0.6 ? '#f08a52' : '#8c3b2c';
        return dither(harbour, k + (0.5 - swell) * 0.35, ix, iy);
      });
      /* quay */
      R(c, 86, FLOOR - 2, s.Rt - 86, 26, INK);
      R(c, 87, FLOOR - 1, s.Rt - 86, 25, '#101817');
      R(c, 87, FLOOR - 1, s.Rt - 86, 4, '#4d4642');
      R(c, 87, FLOOR - 1, s.Rt - 86, 1, '#8a6a5a');
      const quay = ramp(['#0f1716', '#1a2523', '#2c3836', '#3f4a46'], 2);
      plane(c, 87, FLOOR + 3, s.Rt - 87, 21, (x, y, ix, iy) => {
        const row = Math.floor((y - FLOOR - 3) / 6);
        const at = (x + (row % 2) * 9) % 18;
        const seam = at < 0.6 || (y - FLOOR - 3) % 6 < 0.6;
        if ((y - FLOOR - 9) / 13 > PX.bayer(ix, iy)) return '#101817';
        return dither(quay, (seam ? 0 : 0.42) + (rough(x * 0.12, y * 0.2) - 0.5) * 0.6 - (y - FLOOR) * 0.024 + (at > 0.6 && at < 1.2 ? 0.2 : 0), ix, iy);
      });
      for (let x = 98; x < s.Rt; x += 58) {
        R(c, x - 0.5, FLOOR - 6, 7, 5.5, INK);
        R(c, x, FLOOR - 5.5, 6, 1.5, '#5a4f4c');
        R(c, x + 1, FLOOR - 4, 4, 3, '#3a3230');
        R(c, x, FLOOR - 5.5, 6, 0.5, '#a3806c');
      }
      /* weighing shed */
      R(c, 110, 56, 80, 5, INK);
      R(c, 111, 57, 78, 3, '#46393a');
      R(c, 111, 57, 78, 1, '#a3563e');
      R(c, 114, 61, 3, 63, INK);
      R(c, 115, 61, 1, 63, '#4a3b3d');
      R(c, 183, 61, 3, 63, INK);
      R(c, 184, 61, 1, 63, '#4a3b3d');
      for (let x = 350; x < s.Rt; x += 46) {
        box(c, x, 104, 18, 20, '#33282a', '#5a4545');
        box(c, x + 6, 88, 15, 15, '#2b2224', '#5a4545');
      }
    },
    draw(c, s, t) {
      halo(c, s, [[30, 60, 34], [161, 92, 34], [221, 96, 36], [295, 62, 52]]);
      traffic(c, s.L, s.Rt, 22, t, 6, ['#ffb46a', '#7fa6d8']);
      PX.outdoors(() => glints(c, s.L, 86, 99, 147, '#d2593a', t));

      /* trawler with AIS transponder */
      const y = 108 + Math.sin(t * 1.3) * 1.6;
      const x = 38;
      const ping = s.at(0) >= 0;
      /* hull: sheer line, strakes, waterline and rust */
      PX.outdoors(() => {
        for (let i = 0; i < 15; i += 0.5) {
          const from = x - 32 + i * 0.75 + (i / 15) ** 3 * 5;
          const to = x + 35 - i * 0.72 - (i / 15) ** 2 * 4;
          const rise = (px) => -(((px - x) / 34) ** 2) * (px > x ? 5 : 2.4) * (1 - i / 15);
          /* planks of one colour and height go down as one piece */
          let [start, top, color] = [from, 0, ''];
          let px = from;
          for (; px < to; px += 0.5) {
            const edge = px - from < 1 || to - px < 1 || i < 0.5 || i > 14;
            const bow = (px - from) / (to - from);
            const paint = i < 2 ? '#eadbd3' : i < 9 ? (i % 2.5 < 0.5 ? '#4f73a8' : bow > 0.8 ? '#5f86bf' : bow < 0.22 ? '#a4c2ea' : '#7fa6d8') : i < 10 ? '#eadbd3' : bow < 0.3 ? '#8a4a3e' : '#532d2c';
            const wood = edge ? INK : i > 2 && i < 9 && hash(Math.floor(px) * 3) > 0.93 ? '#8a5f4a' : paint;
            const high = PX.snap(y - 8 + i + rise(px));
            if (wood === color && high === top) continue;
            if (color) R(c, start, top, px - start, 1, color);
            [start, top, color] = [px, high, wood];
          }
          R(c, start, top, px - start, 1, color);
        }
        for (let px = x - 26; px < x + 30; px += 6) {
          R(c, px, y - 13 - (((px - x) / 34) ** 2) * (px > x ? 5 : 2.4), 0.5, 5, '#c9bcb6');
          R(c, px, y - 13 - (((px - x) / 34) ** 2) * (px > x ? 5 : 2.4), 6, 0.5, '#8f8580');
        }
        for (let i = 0; i < 9; i += 1) R(c, x - 27 + hash(i) * 5, y - 12 - hash(i + 4) * 3, 2.5, 2, i % 2 ? '#c8553a' : '#eac087');
        box(c, x - 20, y - 27, 24, 19, '#d9cbc4', '#fbeee2', '#7f7a80');
        R(c, x - 20, y - 12, 24, 1, '#7fa6d8');
        R(c, x - 22, y - 30, 28, 3, INK);
        R(c, x - 21, y - 29, 26, 1, '#7fa6d8');
        for (let i = 0; i < 3; i += 1) {
          R(c, x - 17.5 + i * 7, y - 23.5, 6, 6, INK);
          R(c, x - 17 + i * 7, y - 23, 5, 5, '#325360');
          R(c, x - 17 + i * 7, y - 23, 5, 1.5, '#e58a5c');
          R(c, x - 16 + i * 7, y - 21, 0.5, 2, '#7fb0b8');
        }
        R(c, x - 9, y - 52, 2, 22, INK);
        R(c, x + 14, y - 40, 2, 32, INK);
        line(c, x + 15, y - 39, x + 30, y - 14, INK);
        line(c, x - 8, y - 50, x + 14, y - 39, INK);
      });
      if (ping) {
        for (let n = 0; n < 3; n += 1) {
          const r = ((t * 13 + n * 11) % 33) + 3;
          for (let a = 0; a < 26; a += 1) R(c, x - 8 + Math.cos((a / 26) * TAU) * r, y - 53 + Math.sin((a / 26) * TAU) * r, 2, 2, n % 2 ? '#eadbd3' : '#7fa6d8');
        }
      }
      sign(c, 'AIS', x + 14, 36, '#7fa6d8');
      disc(c, x - 8, y - 53, 2, t % 1 < 0.5 ? '#762a24' : '#3c1e1d');

      /* tray belt with camera and scale */
      const weigh = s.at(1) >= 0;
      box(c, 138, 102, 46, 6, '#323336', '#474a4f');
      for (let i = 0; i < 5; i += 1) disc(c, 142 + i * 9.5, 111, 2, INK);
      R(c, 142, 112, 3, 12, INK);
      R(c, 176, 112, 3, 12, INK);
      const shift = (t * (weigh ? 14 : 4)) % 26;
      c.save();
      c.beginPath();
      c.rect(137, 80, 48, 30);
      c.clip();
      for (let i = 0; i < 4; i += 1) tray(c, 118 + i * 26 + shift - 8, 95, i + 9 - Math.floor((t * (weigh ? 14 : 4)) / 26) % 3);
      c.restore();
      R(c, 160, 72, 2, 7, INK);
      box(c, 154, 78, 14, 8, '#222226', '#36373c');
      disc(c, 161, 87, 2, '#325360');
      if (weigh && t % 1.86 < 0.16) {
        c.fillStyle = 'rgba(255,255,255,0.75)';
        for (let i = 0; i < 14; i += 1) c.fillRect(161 - i, 88 + i, i * 2 + 1, 1);
      }
      sign(c, weigh ? `${(1.2 + hash(Math.floor(t / 1.86)) * 3).toFixed(1)}KG` : 'KG', 150, 113, '#a7cfa4');

      /* join */
      const join = s.at(2) >= 0;
      box(c, 206, 78, 30, 46, '#162921', '#283e34', '#12201a');
      sign(c, 'DJANGO', 221, 64, '#a7cfa4');
      gear(c, 215, 92, 6, t * (join ? 3 : 0.4), '#498a65', '#162921');
      gear(c, 226, 100, 6, -t * (join ? 3 : 0.4) + 0.3, '#eac087', '#162921');
      for (let i = 0; i < 3; i += 1) R(c, 210, 110 + i * 4, 22, 2, join && Math.floor(t * 6) % 3 === i ? '#a7cfa4' : '#283e34');
      lamp(c, 221, 61, join, t);
      flow(c, [[186, 104], [206, 104]], t, ['#e58a5c', '#97ccca'], join ? 34 : 9, 11, 3);
      flow(c, [[48, 32], [196, 32], [196, 88], [206, 88]], t, ['#7fa6d8', '#eadbd3'], ping || join ? 52 : 16, 22, 3);

      /* route map */
      box(c, 258, 26, 74, 72, '#1a242f', '#2f3c49');
      R(c, 270, 99, 3, 25, INK);
      R(c, 316, 99, 3, 25, INK);
      for (let i = 0; i < 70; i += 1) R(c, 259, 27 + i, 6 + Math.sin(i * 0.2) * 3 + Math.max(0, i - 46) * 0.7, 1, '#7a683c');
      const show = s.at(3);
      ROUTES.forEach((route, n) => {
        const k = show >= 0 ? Math.min(1, Math.max(0, show * 0.7 - n * 0.55)) : 1;
        const upto = k * (route.points.length - 1);
        for (let i = 0; i < Math.ceil(upto); i += 1) {
          const f = Math.min(1, upto - i);
          const [ax, ay] = route.points[i];
          const [bx, by] = route.points[i + 1];
          line(c, ax, ay, PX.mix(ax, bx, f), PX.mix(ay, by, f), route.color, 2);
        }
        if (k === 1) {
          const end = route.points[route.points.length - 1];
          disc(c, end[0], end[1], 5 + (show >= 0 && Math.sin(t * 5 + n) > 0 ? 1 : 0), INK);
          disc(c, end[0], end[1], 4, route.color);
        }
      });
      flow(c, [[236, 90], [258, 90]], t, '#a7cfa4', join || show >= 0 ? 34 : 9, 11, 3);
      s.actor.draw(c, t, s.pointer);
    }
  };

  /* ---------- BJJ Guide Fabric ---------- */

  function sheet(c, x, y, kind) {
    box(c, x, y, 11, 13, '#eadbd3', null, '#5c536b');
    if (kind === 0) for (let i = 0; i < 4; i += 1) R(c, x + 1 + (i % 2) * 2, y + 2 + i * 3, 7, 1, ['#5f3040', '#47424c', '#5f4a29', '#47424c'][i]);
    else if (kind === 1) for (let i = 0; i < 4; i += 1) R(c, x + 2, y + 2 + i * 3, i === 3 ? 4 : 7, 1, '#3b3740');
    else {
      R(c, x + 2, y + 2, 7, 2, '#a873e0');
      R(c, x + 2, y + 6, 3, 3, '#eac087');
      R(c, x + 6, y + 8, 3, 3, '#315044');
      R(c, x + 5, y + 7, 1, 2, INK);
    }
  }

  const guide = {
    wet: 128,
    world: WORLD,
    height: HEIGHT,
    stations: [
      { x: 68, pose: (t) => poses.point(t, -6), flip: true },
      { x: 128, pose: poses.operate },
      { x: 194, pose: poses.lever },
      { x: 268, pose: poses.reach }
    ],
    setup: setup('everyday'),
    light: { color: '#c98aa8', side: 1 },
    lamps: [[30, 72, 66, '#eac087', 0.9], [96, 84, 48, '#97ccca', 0.7], [160, 80, 54, '#a7cfa4', 0.7], [231, 72, 64, '#e2bdd0', 0.9], [309, 88, 56, '#ff8a66', 0.8]],
    paint(c, s) {
      R(c, s.L, 0, s.Rt - s.L, 126, '#160e14');
      R(c, s.L, 96, s.Rt - s.L, 30, '#1d1219');
      plating(c, s, 125, '#20141b', '#39252f', 7);
      for (let x = Math.floor(s.L / 57) * 57; x < s.Rt; x += 57) {
        R(c, x, 0, 1, 126, '#24171f');
        for (let n = 0; n < 6; n += 1) {
          const k = hash(x * 0.37 + n);
          R(c, x + 6 + k * 34, 8 + n * 17 + k * 6, 1, 1, k > 0.6 ? '#8a5a72' : '#4a3040');
        }
      }
      for (let n = 0; n < 4; n += 1) {
        for (let x = Math.floor(s.L); x < s.Rt; x += 1) R(c, x, 6 + n * 4 + Math.sin(x * 0.028 + n * 1.3) * (3 + n), 1, 1, n % 2 ? '#3a2230' : '#54303f');
      }
      R(c, s.L, 125, s.Rt - s.L, 25, INK);
      R(c, s.L, 126, s.Rt - s.L, 24, '#150d13');
      R(c, s.L, 126, s.Rt - s.L, 1, '#8a4a62');
      R(c, s.L, 127, s.Rt - s.L, 2, '#33222b');
    },
    draw(c, s, t) {
      halo(c, s, [[30, 76, 36], [160, 82, 34], [231, 78, 38], [309, 100, 34]]);
      const on = (i) => s.at(i) >= 0;
      const speed = s.actor.walking ? 9 : 16;

      /* belt */
      box(c, 58, 104, 222, 7, '#2e2a32', '#423e48');
      for (let x = 62; x < 280; x += 9) R(c, x + ((t * speed) % 9), 107, 3, 1, '#50495e');
      for (let x = 70; x < 280; x += 40) R(c, x, 112, 4, 13, INK);
      for (let i = 0; i < 9; i += 1) {
        const x = 60 + ((i * 25 + t * speed) % 222);
        sheet(c, x, 90, x < 146 ? 0 : x < 212 ? 1 : 2);
      }

      /* screen playing the instructional */
      box(c, 6, 58, 48, 38, '#211d26', '#36313d');
      box(c, 10, 62, 40, 27, '#32719c');
      R(c, 10, 81, 40, 8, '#313c52');
      const k = Math.sin(t * (on(0) ? 3 : 1)) * 2;
      disc(c, 24 + k, 70, 3, '#261f1d');
      R(c, 22 + k, 73, 6, 8, '#eadbd3');
      R(c, 27 + k, 74, 6, 2, '#eadbd3');
      disc(c, 37 + k, 71, 3, '#4a3628');
      R(c, 34 + k, 74, 6, 8, '#2b364d');
      R(c, 22 + k, 77, 6, 1, '#a873e0');
      R(c, 12, 85, 24 + Math.sin(t * 5) * 8, 2, '#eadbd3');
      sign(c, 'MP4', 30, 46, '#eac087');
      R(c, 16, 97, 4, 28, INK);
      R(c, 40, 97, 4, 28, INK);
      lamp(c, 49, 57, on(0), t);

      /* subtitle generator */
      box(c, 80, 68, 32, 34, '#2f4d5b', '#97ccca', '#243743');
      sign(c, 'SRT', 96, 72, '#97ccca');
      for (let i = 0; i < 5; i += 1) R(c, 84 + i * 5, 97 - Math.abs(Math.sin(t * (on(0) ? 9 : 2) + i * 1.3)) * 9, 3, Math.abs(Math.sin(t * (on(0) ? 9 : 2) + i * 1.3)) * 9 + 1, '#eadbd3');

      /* bash cleaner */
      box(c, 142, 64, 36, 38, '#1d2420', '#5f7a60', '#101512');
      sign(c, 'BASH', 160, 67, '#a7cfa4');
      disc(c, 160, 90, 10, INK);
      disc(c, 160, 90, 8, '#97ccca');
      for (let i = 0; i < 6; i += 1) {
        const a = t * (on(1) ? 6 : 1) + i;
        R(c, 159 + Math.cos(a) * 5, 89 + Math.sin(a) * 5, 2, 2, i % 2 ? '#eadbd3' : '#2f4d5b');
      }
      if (on(1)) for (let i = 0; i < 5; i += 1) disc(c, 148 + i * 6 + Math.sin(t * 3 + i) * 2, 60 - ((t * 12 + i * 7) % 24), 1 + (i % 3), '#eadbd3');
      lamp(c, 175, 61, on(1), t);

      /* loom */
      box(c, 208, 52, 46, 50, '#503a29', '#6b4c2e', '#3c2b1d');
      R(c, 213, 65, 36, 34, INK);
      R(c, 214, 66, 34, 32, '#211d26');
      sign(c, 'FABRIC', 231, 53, '#e2bdd0');
      const weave = Math.floor(t * (on(2) ? 12 : 2));
      for (let i = 0; i < 11; i += 1) R(c, 216 + i * 3, 66, 1, 32, ['#eac087', '#e2bdd0', '#a7cfa4', '#97ccca'][i % 4]);
      for (let j = 0; j < 9; j += 1) for (let i = 0; i < 11; i += 1) if ((i + j + weave) % 2) R(c, 215 + i * 3, 80 + j * 2, 3, 1, ['#eac087', '#e2bdd0', '#a7cfa4'][(j + weave) % 3]);
      const shuttle = 216 + Math.abs((((t * (on(2) ? 2 : 0.4)) % 2) - 1) * 26);
      box(c, shuttle, 74, 7, 3, '#eadbd3');
      lamp(c, 251, 51, on(2), t);

      /* outputs */
      [['MD', '#eac087', 0], ['HTML', '#e58a5c', 1], ['PDF', '#ff5a4a', 2]].forEach(([label, color, i]) => {
        const ready = on(3) && Math.floor(t * 2) % 3 === i;
        const y = 108 - i * 19 - (ready ? 3 : 0);
        box(c, 290, y, 38, 16, ready ? '#33222b' : '#1d1219', color);
        text(c, label, Math.round(309 - textWidth(label) / 2), y + 5, color);
      });
      flow(c, [[280, 100], [290, 100]], t, '#a873e0', 20, 11, 3);
      lamp(c, 309, 64, on(3), t);
      s.actor.draw(c, t, s.pointer);
    }
  };

  /* ---------- ROL Game ---------- */

  const CITIES = [['#725b28', 'sun'], ['#3c677f', 'snow'], ['#394352', 'rain'], ['#455739', 'wind']];

  function weatherIcon(c, x, y, kind, t) {
    if (kind === 'sun') {
      disc(c, x, y, 4, '#f3dca8');
      for (let i = 0; i < 8; i += 1) R(c, x + Math.cos((i / 8) * TAU + t * 0.5) * 7, y + Math.sin((i / 8) * TAU + t * 0.5) * 7, 1, 1, '#f3dca8');
    } else if (kind === 'wind') {
      for (let i = 0; i < 3; i += 1) R(c, x - 6 + ((t * 9 + i * 4) % 6), y - 4 + i * 4, 8, 1, '#eadbd3');
    } else {
      disc(c, x - 3, y - 2, 3, '#eadbd3');
      disc(c, x + 2, y - 3, 4, '#eadbd3');
      for (let i = 0; i < 4; i += 1) R(c, x - 5 + i * 3, y + 2 + ((t * (kind === 'rain' ? 16 : 6) + i * 3) % 7), 1, kind === 'rain' ? 2 : 1, kind === 'rain' ? '#3362a1' : '#eadbd3');
    }
  }

  /* On the real board an NPC is just the digit of its level. */
  function npc(c, x, y, level, color, t) {
    const hop = Math.sin(t * 5) > 0.3 ? 1 : 0;
    box(c, x - 6, y - 13 - hop, 12, 12, '#141c18', color);
    text(c, level, x - 2, y - 10 - hop, color);
  }

  const rol = {
    wet: 128,
    world: WORLD,
    height: HEIGHT,
    stations: [
      { x: 60, pose: (t) => poses.point(t, 0), flip: true },
      { x: 104, pose: poses.operate },
      { x: 212, pose: poses.lever },
      { x: 284, pose: (t) => poses.point(t, -9) }
    ],
    setup: setup('everyday'),
    light: { color: '#8fb58c', side: 1 },
    lamps: [[27, 70, 66, '#a7cfa4', 0.9], [163, 48, 78, '#9ac0a4', 0.9], [240, 90, 60, '#eac087', 0.8], [317, 56, 56, '#ff8a66', 0.7]],
    paint(c, s) {
      R(c, s.L, 0, s.Rt - s.L, 126, '#0f1512');
      for (let y = 0; y < 126; y += 14) {
        for (let x = Math.floor(s.L / 28) * 28 - 28; x < s.Rt; x += 28) {
          const ox = x + ((y / 14) % 2) * 14;
          const k = hash(ox * 3 + y);
          R(c, ox, y, 27, 13, k > 0.7 ? '#16201b' : k > 0.35 ? '#121a16' : '#101713');
          R(c, ox, y, 27, 1, '#1d2923');
        }
      }
      for (let n = 0; n < 4; n += 1) {
        for (let x = Math.floor(s.L); x < s.Rt; x += 1) R(c, x, 6 + n * 4 + Math.sin(x * 0.028 + n * 1.3) * (3 + n), 1, 1, n % 2 ? '#22382c' : '#2f4a3a');
      }
      R(c, s.L, 125, s.Rt - s.L, 25, INK);
      R(c, s.L, 126, s.Rt - s.L, 24, '#0e1411');
      R(c, s.L, 126, s.Rt - s.L, 1, '#5f8a66');
      R(c, s.L, 127, s.Rt - s.L, 2, '#26332b');
      /* moss, cracks and circuits grown into the stone */
      for (let i = 0; i < 130; i += 1) {
        const x = s.L + hash(i) * (s.Rt - s.L);
        const y = 10 + hash(i + 200) * 112;
        R(c, x, y, 1 + hash(i + 9) * 4, 1, hash(i + 5) > 0.5 ? '#24382c' : '#0b100d');
      }
      for (let i = 0; i < (s.Rt - s.L) / 34; i += 1) {
        let x = s.L + i * 34 + hash(i) * 12;
        let y = 124;
        for (let n = 0; n < 5; n += 1) {
          const up = 6 + hash(i * 7 + n) * 12;
          R(c, x, y - up, 1, up, '#2f5a42');
          y -= up;
          const over = (hash(i + n * 3) > 0.5 ? 1 : -1) * 6;
          R(c, Math.min(x, x + over), y, 7, 1, '#2f5a42');
          x += over;
        }
        R(c, x - 1, y - 1, 3, 3, '#6fcf97');
      }
      /* vault door */
      box(c, 9, 52, 37, 73, '#28302c', '#5c7565', '#161c19');
      box(c, 13, 57, 29, 64, '#1c2420', '#3a4b41');
      for (const y of [62, 88, 114]) R(c, 5, y, 6, 6, '#3a4b41');
      /* board frame */
      box(c, 127, 10, 72, 72, '#262f2a', '#5c7565', '#141a17');
      box(c, 131, 14, 64, 64, '#0b100d');
    },
    draw(c, s, t) {
      halo(c, s, [[27, 88, 36], [142, 104, 34], [240, 90, 40], [317, 54, 36]]);
      const on = (i) => s.at(i) >= 0;

      /* registry */
      sign(c, 'HTTPS', 27, 32, '#a7cfa4');
      disc(c, 27, 88, 10, INK);
      disc(c, 27, 88, 8, '#3a4b41');
      for (let i = 0; i < 6; i += 1) {
        const a = t * (on(0) ? 2.4 : 0) + (i / 6) * TAU;
        line(c, 27, 88, 27 + Math.cos(a) * 7, 88 + Math.sin(a) * 7, '#7f9a88');
      }
      disc(c, 27, 88, 3, on(0) ? '#a7cfa4' : '#8a2f2c');
      if (on(0)) {
        const k = (t * 1.4) % 1;
        box(c, 48 - k * 18, 74, 12, 9, '#a77d32');
        text(c, '1', 51 - k * 18, 75, '#412324');
      }
      lamp(c, 42, 58, on(0), t);

      /* the 20 x 20 map, one weather per quarter */
      CITIES.forEach(([color, kind], i) => {
        const x = 132 + (i % 2) * 31;
        const y = 15 + Math.floor(i / 2) * 31;
        R(c, x, y, 31, 31, color);
        c.fillStyle = 'rgba(25,23,40,0.14)';
        for (let n = 0; n < 31; n += 3) {
          c.fillRect(x + n, y, 1, 31);
          c.fillRect(x, y + n, 31, 1);
        }
        if (on(3)) weatherIcon(c, x + 15, y + 14, kind, t);
      });
      const tick = Math.floor(t * (on(1) || on(2) ? 5 : 1.6));
      for (let i = 0; i < 9; i += 1) {
        let gx = Math.floor(hash(i) * 20);
        let gy = Math.floor(hash(i + 30) * 20);
        gx = (gx + Math.floor(tick * (i % 2 ? 1 : -1) * (0.3 + hash(i + 8))) + 2000) % 20;
        gy = (gy + Math.floor(tick * hash(i + 60) * 0.7)) % 20;
        R(c, 132 + gx * 3.05, 15 + gy * 3.05, 4, 4, INK);
        R(c, 132 + gx * 3.05 + 0.5, 15 + gy * 3.05 + 0.5, 3, 3, i < 3 ? '#eadbd3' : i < 6 ? '#ff3b3b' : '#a873e0');
      }

      /* engine desk and store */
      box(c, 117, 100, 34, 24, '#50302e', '#783931', '#3c2223');
      sign(c, 'ENGINE', 142, 84, '#ff5a4a');
      for (let i = 0; i < 3; i += 1) R(c, 121 + i * 10, 105, 6, 4, on(1) && Math.floor(t * 5) % 3 === i ? '#a7cfa4' : '#321c1e');
      R(c, 121, 114, 26, 5, INK);
      R(c, 122, 115, ((t * (on(1) ? 20 : 4)) % 24) + 1, 3, '#eac087');
      disc(c, 172, 121, 13, INK, 0.3);
      R(c, 159, 104, 27, 17, INK);
      R(c, 160, 104, 25, 17, '#334a5b');
      disc(c, 172, 121, 12, '#334a5b', 0.3);
      disc(c, 172, 104, 12, '#396b87', 0.3);
      text(c, 'DB', 167, 110, '#eadbd3');
      lamp(c, 122, 97, on(1), t);

      /* kafka pipe */
      R(c, 198, 85, 11, 40, INK);
      R(c, 199, 86, 9, 39, '#634328');
      R(c, 201, 90, 2, 35, '#865b29');
      R(c, 207, 85, s.Rt - 207, 11, INK);
      R(c, 207, 86, s.Rt - 207, 9, '#634328');
      R(c, 207, 87, s.Rt - 207, 2, '#865b29');
      R(c, 207, 92, s.Rt - 207, 2, '#493120');
      for (const x of [209, 262, 318]) {
        box(c, x, 83, 6, 14, '#7d5326', '#996e2e', '#493120');
      }
      sign(c, 'KAFKA', 239, 85, '#eac087');
      flow(c, [[186, 116], [203, 116], [203, 90], [220, 90]], t, ['#eadbd3', '#ff3b3b', '#a873e0'], on(2) ? 46 : 14, 12, 3);
      flow(c, [[270, 90], [Math.min(s.Rt, 338), 90]], t, ['#ff3b3b', '#eadbd3', '#a873e0'], on(2) ? 46 : 14, 12, 3);
      R(c, 225, 97, 3, 10, INK);
      gear(c, 226, 108, 6, on(2) ? t * 2 : 0, '#ff3b3b', INK);
      lamp(c, 216, 80, on(2), t);

      /* npc pen */
      npc(c, 247 + Math.sin(t * 0.8) * 5, 125, '7', '#ff5a4a', t);
      npc(c, 268 + Math.sin(t * 0.6 + 2) * 4, 125, '3', '#a873e0', t + 0.6);

      /* weather tower */
      box(c, 300, 34, 34, 47, '#333a4a', '#3c516f', '#262b39');
      const city = CITIES[Math.floor(t * (on(3) ? 0.9 : 0.25)) % 4];
      box(c, 304, 38, 26, 24, on(3) ? city[0] : '#282e3b');
      weatherIcon(c, 317, 49, city[1], t);
      text(c, `${{ sun: 28, snow: 0, rain: 11, wind: 16 }[city[1]]}`, 306, 69, '#eadbd3');
      R(c, 322, 67, 3, 10, '#eadbd3');
      const temp = { sun: 9, snow: 1, rain: 4, wind: 6 }[city[1]];
      R(c, 322, 77 - temp, 3, temp, '#ff3b3b');
      R(c, 316, 20, 2, 13, INK);
      const spin = Math.cos(t * (on(3) ? 6 : 2)) * 8;
      R(c, 317 - Math.abs(spin), 19, Math.abs(spin) * 2 + 1, 3, INK);
      disc(c, 317 + spin, 20, 2, '#ff3b3b');
      disc(c, 317 - spin, 20, 2, '#eadbd3');
      lamp(c, 331, 31, on(3), t);
      s.actor.draw(c, t, s.pointer);
    }
  };

  /* ---------- dotfiles 2.0 ---------- */

  const THEMES = [
    { wall: ['#1d2a5e', '#2e4486', '#5a7fc4'], bar: '#10173a', a: '#8fb8ff', b: '#ffd76a', c: '#ff8f8f', ink: '#dfe8ff', pane: '#131b42' },
    { wall: ['#5a1840', '#96305a', '#e8637a'], bar: '#2c0c22', a: '#ff9ab0', b: '#ffd23f', c: '#9ce0c8', ink: '#ffe6ec', pane: '#33102a' },
    { wall: ['#0f4a45', '#1f7f6c', '#6cc79a'], bar: '#0a2a2a', a: '#8ff0c4', b: '#f6c445', c: '#ff9a6a', ink: '#e2fff2', pane: '#0c3230' },
    { wall: ['#6a3410', '#b8651f', '#f3ad4a'], bar: '#2c1608', a: '#ffd08a', b: '#8fd8f0', c: '#ff8a70', ink: '#fff0dc', pane: '#351b0b' }
  ];

  function desktop(c, x, y, w, h, theme, k, t) {
    theme.wall.forEach((color, i) => R(c, x, y + (h * i) / 3, w, h / 3 + 1, color));
    disc(c, x + w * 0.72, y + h * 0.36, 11, theme.b);
    for (let i = 0; i < w; i += 1) {
      const m = 14 + Math.abs(((i + 20) % 60) - 30) * 0.7;
      R(c, x + i, y + h - m, 1, m, theme.wall[0]);
    }
    const ease = (from) => {
      const p = Math.max(0, Math.min(1, (k - from) / 0.35));
      return 1 - (1 - p) ** 3;
    };
    const barIn = ease(0);
    R(c, x, y - 9 + 9 * barIn, w, 8, theme.bar);
    for (let i = 0; i < 4; i += 1) R(c, x + 4 + i * 7, y - 6 + 9 * barIn, 4, 3, i === 1 ? theme.b : theme.a);
    R(c, x + w - 30, y - 6 + 9 * barIn, 12, 3, theme.ink);
    R(c, x + w - 14, y - 6 + 9 * barIn, 9, 3, theme.c);
    const windows = [
      [x + 4, y + 12, w * 0.54 - 6, h - 16, 0.15, -1],
      [x + w * 0.54 + 2, y + 12, w * 0.46 - 6, h * 0.44 - 6, 0.4, 1],
      [x + w * 0.54 + 2, y + 11 + h * 0.44, w * 0.46 - 6, h * 0.56 - 15, 0.6, 1]
    ];
    windows.forEach(([wx, wy, ww, wh, from, side], n) => {
      const p = ease(from);
      if (p <= 0) return;
      const px = wx + side * (1 - p) * w * 0.7;
      R(c, px - 1, wy - 1, ww + 2, wh + 2, n === 0 ? theme.b : theme.a);
      R(c, px, wy, ww, wh, theme.pane);
      if (n === 0) {
        for (let i = 0; i < Math.floor((wh - 6) / 5); i += 1) {
          R(c, px + 4 + (i % 3) * 5, wy + 4 + i * 5, 12 + hash(i) * 30, 2, [theme.a, theme.ink, theme.c, theme.b][i % 4]);
          R(c, px + 24 + hash(i + 3) * 24, wy + 4 + i * 5, 14, 2, theme.ink);
        }
        if (t % 1 < 0.5) R(c, px + 5, wy + wh - 6, 3, 4, theme.ink);
      } else if (n === 1) {
        text(c, '> FISH', px + 5, wy + 5, theme.b);
        R(c, px + 5, wy + 16, 30, 2, theme.ink);
        R(c, px + 5, wy + 20, 20, 2, theme.a);
      } else {
        for (let i = 0; i < Math.floor((ww - 8) / 4); i += 1) {
          const v = (Math.sin(t * 2 + i * 0.7) + 1.4) * (wh - 8) * 0.38;
          R(c, px + 4 + i * 4, wy + wh - 3 - v, 3, v, i % 5 === 0 ? theme.c : theme.a);
        }
      }
    });
  }

  const dots = {
    wet: 128,
    world: WORLD,
    height: HEIGHT,
    stations: [
      { x: 52, pose: poses.lever, flip: true },
      { x: 110, focus: 150, pose: poses.operate, flip: true },
      { x: 166, focus: 222, pose: (t) => poses.point(t, -10) },
      { x: 296, pose: poses.operate }
    ],
    setup: setup('everyday'),
    light: { color: '#8f7ce0', side: 1 },
    lamps: [[221, 54, 130, '#8f86e8', 1], [25, 92, 58, '#a7cfa4', 0.8], [84, 92, 56, '#d8c8f0', 0.7]],
    paint(c, s) {
      R(c, s.L, 0, s.Rt - s.L, 126, '#120f1b');
      R(c, s.L, 100, s.Rt - s.L, 26, '#181424');
      plating(c, s, 125, '#1a1528', '#2e2745', 15);
      for (let x = Math.floor(s.L / 57) * 57; x < s.Rt; x += 57) {
        R(c, x, 0, 1, 126, '#1e192c');
        for (let n = 0; n < 6; n += 1) {
          const k = hash(x * 0.37 + n);
          R(c, x + 6 + k * 34, 8 + n * 17 + k * 6, 1, 1, k > 0.6 ? '#6a5aa8' : '#3a3258');
        }
      }
      R(c, s.L, 125, s.Rt - s.L, 25, INK);
      R(c, s.L, 126, s.Rt - s.L, 24, '#0f0c17');
      R(c, s.L, 126, s.Rt - s.L, 1, '#6a5aa8');
      R(c, s.L, 127, s.Rt - s.L, 2, '#29223d');
      R(c, 214, 98, 14, 26, INK);
      R(c, 216, 98, 10, 26, '#241f35');
      box(c, 196, 121, 50, 4, '#241f35', '#4d4470');
      box(c, 130, 8, 182, 90, '#1a1627', '#4d4470', '#0c0a13');
    },
    draw(c, s, t) {
      halo(c, s, [[24, 98, 32], [83, 98, 34], [221, 52, 96], [221, 52, 96]]);
      const on = (i) => s.at(i) >= 0;

      /* install.sh */
      box(c, 8, 80, 32, 44, '#241f35', '#6a5aa8', '#0f0c17');
      sign(c, 'INSTALL', 25, 64, '#a7cfa4');
      box(c, 12, 86, 24, 14, '#1a1e1b');
      const p = s.step > 0 ? 1 : Math.max(0, Math.min(1, s.at(0) / 3));
      for (let i = 0; i < 3; i += 1) R(c, 15, 88 + i * 4, p * 3 > i ? 14 - i * 3 : 0, 2, '#a7cfa4');
      R(c, 13, 106, 22, 5, INK);
      R(c, 14, 107, 20 * p, 3, '#eac087');
      lamp(c, 34, 118, on(0), t);

      /* config rack, one link per tool */
      box(c, 66, 74, 34, 50, '#282431', '#3c3847', '#201b2c');
      const colors = ['#2e4f8d', '#922c42', '#eac087', '#377d5d', '#844528'];
      colors.forEach((color, i) => {
        const linked = s.step > 1 || (s.step === 1 && s.at(1) > i * 0.55);
        box(c, 70, 78 + i * 9, 18, 6, color, '#eadbd3');
        disc(c, 95, 81 + i * 9, 2, linked ? '#a7cfa4' : '#3c3847');
        if (linked) flow(c, [[100, 81 + i * 9], [118 + i * 2, 81 + i * 9], [118 + i * 2, 50 + i * 7], [130, 50 + i * 7]], t, color, on(1) ? 40 : 14, 15, 2);
      });
      sign(c, 'CONFIG', 84, 58, '#eadbd3');

      /* screen */
      c.save();
      c.beginPath();
      c.rect(134, 12, 174, 82);
      c.clip();
      if (s.step < 2) {
        R(c, 134, 12, 174, 82, '#17141e');
        const lines = Math.min(11, Math.floor((s.step * 5 + Math.max(0, s.at(s.step))) * 1.6));
        for (let i = 0; i < lines; i += 1) {
          R(c, 140, 18 + i * 6, 4, 3, '#a7cfa4');
          R(c, 148, 18 + i * 6, 24 + hash(i) * 70, 3, i % 3 ? '#47415d' : '#eadbd3');
        }
        if (t % 0.8 < 0.4) R(c, 140, 18 + lines * 6, 4, 4, '#eadbd3');
      } else {
        const theme = THEMES[s.step === 3 && s.at(3) >= 0 ? Math.floor(s.at(3) / 1.3) % 4 : 0];
        desktop(c, 134, 12, 174, 82, theme, s.step === 2 ? Math.max(0, s.at(2)) / 1.4 : 9, t);
      }
      c.restore();

      /* paint pots */
      [['#2e4f8d', 314], ['#922c42', 325], ['#377d5d', 319]].forEach(([color, x], i) => {
        const y = i === 2 ? 104 : 114;
        const hop = on(3) && Math.floor(t * 4) % 3 === i ? -2 : 0;
        box(c, x, y + hop, 9, 10, '#58507d', '#eadbd3', '#4c4560');
        R(c, x, y + hop, 9, 3, color);
        R(c, x + 2, y + 3 + hop, 2, 3, color);
      });
      s.actor.draw(c, t, s.pointer);
    }
  };

  PX.work = { gloria, deepfish, guide, rol, dots };
  PX.parts = { lamp, gear, halo, setup, weatherIcon };
  PX.riskColor = risk;
})();
