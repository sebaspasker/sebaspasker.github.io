'use strict';

/* Desk, tool bench, jiu-jitsu mat, mountain and the desk at night. */
(() => {
  const PX = window.PX;
  const { R, plane, ramp, dither, blendHex, noise, rough, grain, hatch, text, hash, disc, line, box, flow, glow, sign, kana, plating, skyline, poses, blend, mix, Actor, INK, LED, BONE } = PX;
  const FLOOR = 126;

  /* Office chair seen from the side: mesh back, padded seat, five legs. */
  function chair(c, x, y, color, dark) {
    const lit = blendHex(color, BONE, 0.25);
    for (let i = 0; i < 21; i += 0.5) {
      const bow = Math.sin((i / 21) * 2.6) * 1.6;
      R(c, x - 13 - bow * 0.4, y - 31 + i, 4.5, 0.5, INK);
      R(c, x - 12.5 - bow * 0.4, y - 31 + i, 3.5, 0.5, i % 2 ? color : dark);
      R(c, x - 12.5 - bow * 0.4, y - 31 + i, 0.5, 0.5, lit);
    }
    R(c, x - 12, y - 12.5, 21, 5.5, INK);
    R(c, x - 11.5, y - 12, 20, 4.5, color);
    R(c, x - 11.5, y - 12, 20, 0.5, lit);
    hatch(c, x - 11.5, y - 10, 20, 2.5, 0.5);
    R(c, x - 6, y - 17, 9, 1.5, INK);
    R(c, x + 1, y - 17, 1, 5, INK);
    R(c, x - 4, y - 7, 2.5, 5, INK);
    R(c, x - 3.5, y - 7, 0.5, 5, lit);
    line(c, x - 3, y - 3, x - 11, y - 1.5, INK);
    line(c, x - 3, y - 3, x + 5, y - 1.5, INK);
    for (const wheel of [x - 11, x - 3, x + 5]) disc(c, wheel, y - 0.5, 1, INK);
  }

  /* The cape through the window, at dusk. */
  function capeView(c, w, h) {
    const far = Math.round(h * 0.72);
    const air = ramp(['#140a14', '#2c1020', '#561f29', '#8e362d', '#cc5c38'], 4);
    const vapour = ramp(['#2a1220', '#6b2a2b', '#d9693f'], 3);
    const rock = ramp(['#24161a', '#3a2625', '#5a3a30', '#80503d', '#c47a52'], 2);
    const plant = ['#1c1b16', '#2b2a1c', '#454127'];
    const water = ramp(['#4a2432', '#2a1a28', '#171320'], 4);
    const ridge = (x) => (x < 22 ? 0 : 2 + 25 * (1 - Math.exp(-(x - 22) / 16)) + noise(x * 0.3, 2) * 3);
    plane(c, 0, 0, w, far + 1, (x, y, ix, iy) => {
      const k = y / far;
      const mist = Math.max(0, rough(x * 0.03 + 5, y * 0.16) - 0.53) * 9;
      if (k > 0.15 && mist > PX.bayer(ix, iy)) return dither(vapour, k * 0.7 + 0.1 - mist * 0.2, ix, iy);
      return dither(air, k, ix, iy);
    });
    for (let i = 0; i < 26; i += 1) R(c, hash(i) * w, hash(i + 5) * far * 0.35, 0.5, 0.5, hash(i + 2) > 0.7 ? BONE : '#7d6a78');
    skyline(c, 0, 26, far + 1, 14, { wall: '#1d1019', edge: '#5b2530', hot: '#ffb46a', cold: '#ff7a5a' }, 3);
    plane(c, 0, far - 32, w, 33, (x, y, ix, iy) => {
      const d = far + 1 - y;
      const top = ridge(x);
      if (d > top) return null;
      if (top - d < 0.5) return '#d9774f';
      const bed = (d + x * 0.14 + noise(x * 0.09, 6) * 4) / 2.6;
      const f = bed - Math.floor(bed);
      if (d > 5 && noise(x * 0.22, d * 0.3) > 0.56) return dither(plant, noise(x * 0.8, d) + (f > 0.6 ? 0.3 : 0), ix, iy);
      return dither(rock, 0.3 + (f > 0.72 ? 0.3 : f < 0.22 ? -0.25 : 0) + (noise(x * 0.2, d * 0.1) - 0.5) * 0.6 - (x - 22) * 0.003, ix, iy);
    });
    plane(c, 0, far, w, h - far, (x, y, ix, iy) => {
      const k = (y - far) / (h - far);
      if (noise(x * (0.3 / (0.3 + k)), y * 1.6) > 0.78 - Math.exp(-(((x - 14) / 12) ** 2)) * 0.25) return PX.bayer(ix, iy) < 0.6 ? '#d2653f' : '#7a3a36';
      return dither(water, k, ix, iy);
    });
    const [lx, ly] = [57, far + 1 - ridge(58)];
    glow(c, lx + 1.5, ly - 13, 9, '#ffdca0', 0.12);
    R(c, lx - 2, ly - 2, 7, 2.5, '#8f7466');
    R(c, lx, ly - 11, 3, 11, '#e6d2c2');
    R(c, lx + 2, ly - 11, 1, 11, '#97796b');
    R(c, lx - 0.5, ly - 12, 4, 1, INK);
    R(c, lx + 0.5, ly - 14, 2, 2, '#fff0c4');
    R(c, lx, ly - 15, 3, 1, INK);
  }

  /* A tall plant in a clay pot. */
  function plantPot(c, x, y) {
    const leaf = ['#18241c', '#24382a', '#3a5a3f', '#5f8558'];
    for (let i = 0; i < 9; i += 1) {
      const a = -Math.PI / 2 + (i - 4) * 0.27 + (hash(i) - 0.5) * 0.2;
      const long = 17 + hash(i + 4) * 13;
      for (let n = 0; n < long; n += 0.5) {
        const k = n / long;
        const px = x + Math.cos(a) * n * (0.5 + k * 0.5);
        const py = y - 10 + Math.sin(a) * n + k * k * k * 7 * Math.abs(i - 4) * 0.35;
        const wide = k < 0.4 ? 0.5 : Math.sin(((k - 0.4) / 0.6) * Math.PI) * 2.6;
        R(c, px - wide / 2, py, Math.max(0.5, wide), 0.5, leaf[k < 0.4 ? 1 : (i + (n * 2) % 3 > 1 ? 1 : 0) % 2 ? 2 : 1]);
        if (k > 0.4) R(c, px + wide / 2 - 0.5, py, 0.5, 0.5, leaf[3]);
      }
    }
    plane(c, x - 6, y - 11, 12, 11, (px, py, ix, iy) => {
      const e = (px - x) / (5.2 - (py - y + 11) * 0.12);
      if (Math.abs(e) > 1) return null;
      return Math.abs(e) > 0.88 ? INK : py < y - 9 ? '#8a5440' : dither(['#2c1a17', '#4a2a22', '#6e4032', '#8f5843'], 0.45 + e * 0.35, ix, iy);
    });
  }

  function codeLines(c, x, y, w, h, t, colors, speed = 2) {
    const rows = Math.floor(h / 3);
    const first = Math.floor(t * speed);
    for (let i = 0; i < rows; i += 1) {
      const n = first + i;
      const indent = Math.floor(hash(n) * 3) * 2;
      R(c, x + indent, y + i * 3, Math.max(2, hash(n + 9) * (w - indent - 2)), 1, colors[n % colors.length]);
    }
  }

  /* ---------- About: the desk by the window ---------- */

  PX.about = {
    wet: 128,
    world: 320,
    height: 150,
    setup(s) {
      s.actor = new Actor(-20, FLOOR + 3);
      s.actor.go(176, poses.type, false);
    },
    enter(s) {
      if (s.actor.walking) return;
      s.actor.x = Math.min(60, s.actor.x);
      s.actor.go(176, poses.type, false);
    },
    click(s) {
      const a = s.actor;
      a.pose = (t, since) => (since < 2.4 ? poses.wave(t) : poses.type(t));
      a.since = 0;
    },
    light: { color: '#ff6a52', side: 1 },
    lamps: [[238, 84, 105, '#ff9a72', 1], [55, 52, 74, '#d9603f', 0.7], [312, 96, 46, '#a7cfa4', 0.4]],
    paint(c, s) {
      R(c, s.L, 0, s.Rt - s.L, 126, '#170f12');
      R(c, s.L, 104, s.Rt - s.L, 22, '#1f1518');
      R(c, s.L, 103, s.Rt - s.L, 1, '#33242a');
      for (let x = Math.floor(s.L / 40) * 40; x < s.Rt; x += 40) {
        R(c, x, 0, 1, 104, '#1d1418');
        for (const y of [6, 98]) R(c, x + 3, y, 1, 1, '#33242a');
      }
      PX.fade(c, s.L, s.Rt, 104, 20, '#281a1e', true);
      /* light strip where the wall meets the ceiling */
      R(c, s.L, 0, s.Rt - s.L, 3, INK);
      R(c, s.L, 2, s.Rt - s.L, 1, '#ff5a4a');
      for (let y = 3; y < 17; y += 1) {
        c.globalAlpha = 0.09 * (1 - y / 17);
        R(c, s.L, y, s.Rt - s.L, 1, '#ff5a4a');
      }
      c.globalAlpha = 1;
      /* sockets and the cable run to the desk */
      for (let x = 126; x < 330; x += 0.5) R(c, x, 116 + Math.sin(x * 0.07) * 1.5, 1, 1, x % 9 < 6 ? '#0f0a0c' : '#3a2a2e');
      box(c, 137, 108, 9, 8, '#2c1e22', '#4a383c');
      R(c, 139, 111, 1, 2, INK);
      R(c, 143, 111, 1, 2, INK);
      R(c, s.L, 125, s.Rt - s.L, 25, INK);
      R(c, s.L, 126, s.Rt - s.L, 24, '#130d0f');
      R(c, s.L, 126, s.Rt - s.L, 1, '#6b4038');
      R(c, s.L, 127, s.Rt - s.L, 2, '#2c1e20');

      /* window: the cape and its lighthouse at dusk */
      box(c, 14, 18, 82, 66, '#33262a', '#6b4f50', '#1d1518');
      c.save();
      c.beginPath();
      c.rect(18, 22, 74, 58);
      c.clip();
      c.translate(18, 22);
      PX.outdoors(() => capeView(c, 74, 58));
      c.restore();
      R(c, 17.5, 21.5, 75, 0.5, INK);
      for (const [x, y, w, h] of [[54, 22, 2, 58], [18, 50, 74, 2]]) {
        R(c, x - 0.5, y - (w > 9 ? 0.5 : 0), w > 9 ? w : w + 1, h > 9 ? h : h + 1, INK);
        R(c, x, y, w, h, '#33262a');
        R(c, x, y, w > 9 ? w : 0.5, h > 9 ? h : 0.5, '#6b4f50');
      }
      R(c, 10, 84, 90, 5, INK);
      R(c, 10.5, 84.5, 89, 3, '#4a383c');
      R(c, 10.5, 84.5, 89, 0.5, '#8a6460');
      hatch(c, 10.5, 86, 89, 1.5, 0.5);
      plantPot(c, 118, 125);

      /* home server */
      box(c, 296, 76, 32, 48, '#1a1518', '#4a3a40', '#0f0b0d');
    },
    draw(c, s, t) {
      glow(c, 234, 88, 58, '#ff6a52', 0.045);
      for (let i = 0; i < 6; i += 1) {
        R(c, 299, 80 + i * 7, 26, 4, '#2a2126');
        R(c, 301, 81 + i * 7, 2, 2, Math.sin(t * (3 + i) + i) > 0 ? '#a7cfa4' : '#3a4a3a');
        R(c, 305, 81 + i * 7, 2, 2, Math.sin(t * 5 + i * 2) > 0.4 ? '#eac087' : '#4a3d2c');
        R(c, 312, 82 + i * 7, 3 + ((t * 5 + i * 3) % 8), 1, '#ff5a4a');
      }
      chair(c, 176, FLOOR + 3, '#3a2d32', '#1d1619');
      const seated = !s.actor.walking;
      if (seated) s.actor.draw(c, t, s.pointer);

      /* desk with three screens */
      c.save();
      c.translate(6, 11);
      const y = 101;
      box(c, 214, 56, 38, 30, '#120d10', '#5a464c');
      codeLines(c, 217, 59, 32, 25, t, ['#ff5a4a', BONE, '#eac087', '#97ccca'], 1.4);
      box(c, 256, 68, 17, 32, '#120d10', '#5a464c');
      codeLines(c, 258, 71, 13, 27, t, ['#a7cfa4', '#7d6a6a', BONE], 3);
      R(c, 231, 87, 4, 13, INK);
      R(c, 224, 98, 18, 3, INK);
      box(c, 190, 83, 21, 15, '#120d10', '#5a464c');
      text(c, '>', 193, 87, LED.face);
      if (t % 1 < 0.55) R(c, 200, 87, 4, 7, BONE);
      box(c, 183, y, 97, 5, '#33262a', '#6b4e4c', '#1d1518');
      R(c, 188, y + 5, 4, 12, INK);
      R(c, 272, y + 5, 4, 12, INK);
      R(c, 186, y - 2, 16, 2, '#5a464c');
      box(c, 207, y - 7, 5, 6, '#8a2925');
      R(c, 212, y - 5, 2, 3, INK);
      for (let i = 0; i < 2; i += 1) R(c, 208 + i * 2 + Math.sin(t * 2 + i) * 1, y - 11 - ((t * 3 + i * 2) % 5), 1, 2, '#8f7f7c');
      c.restore();
      if (!seated) s.actor.draw(c, t, s.pointer);
    }
  };

  /* ---------- Toolkit: one bay per group of tools ---------- */

  const TAGS = ['PY', 'SH', 'SQL', 'PS1', 'C++', 'JAVA', 'NET'];
  const BOXES = ['#8a3a34', '#3f6468', '#7d6238', '#54416e'];

  PX.bench = {
    wet: 128,
    world: 344,
    height: 150,
    light: { color: '#97ccca', side: 1 },
    lamps: [[31, 66, 62, '#ff8a66', 0.8], [96, 76, 52, '#97ccca', 0.8], [159, 70, 58, '#a7cfa4', 0.8], [253, 58, 62, '#eac087', 0.9], [321, 66, 62, '#a873e0', 0.9], [-28, 56, 46, '#ff5a4a', 0.7]],
    stations: [
      { x: 62, focus: 40, pose: poses.operate, flip: true },
      { x: 127, focus: 104, pose: poses.operate, flip: true },
      { x: 184, focus: 164, pose: (t) => poses.point(t, -2), flip: true },
      { x: 218, focus: 240, pose: poses.lever },
      { x: 288, focus: 310, pose: (t) => poses.point(t, -8) }
    ],
    setup(s) {
      s.actor = new Actor(-20, FLOOR + 3);
    },
    paint(c, s) {
      R(c, s.L, 0, s.Rt - s.L, 126, '#0e1315');
      plating(c, s, 125, '#141c1f', '#22302f', 4);
      for (let x = Math.floor(s.L / 69) * 69 - 1; x < s.Rt; x += 69) {
        R(c, x, 0, 3, 126, '#172023');
        R(c, x, 0, 1, 126, '#243135');
      }
      for (let n = 0; n < 5; n += 1) for (let x = Math.floor(s.L); x < s.Rt; x += 1) R(c, x, 5 + n * 3 + Math.sin(x * 0.045 + n) * 1.5, 1, 1, n === 2 ? '#7a2a28' : '#26363a');
      R(c, s.L, 125, s.Rt - s.L, 25, INK);
      R(c, s.L, 126, s.Rt - s.L, 24, '#0d1214');
      R(c, s.L, 126, s.Rt - s.L, 1, '#4f7376');
      R(c, s.L, 127, s.Rt - s.L, 2, '#1c2629');
    },
    draw(c, s, t) {
      const on = (i) => s.at(i) >= 0;
      if (s.L < -24) kana(c, -34, 34, t % 7 > 0.2 ? '#ff5a4a' : '#5a2320');
      if (on(s.step)) glow(c, [34, 100, 160, 246, 314][s.step], 88, 40, '#97ccca', 0.055);

      /* languages */
      box(c, 10, 62, 42, 34, '#0c1012', '#3d5256');
      const tag = TAGS[Math.floor(t * (on(0) ? 1.6 : 0.4)) % TAGS.length];
      text(c, tag, 15, 67, LED.face);
      codeLines(c, 15, 78, 32, 16, t, [BONE, '#97ccca', '#5f7478', '#eac087'], on(0) ? 5 : 1);
      R(c, 29, 97, 4, 9, INK);
      box(c, 6, 106, 50, 5, '#26302f', '#4f6668');
      R(c, 9, 111, 4, 14, INK);
      R(c, 49, 111, 4, 14, INK);
      R(c, 36, 104, 15, 2, '#4f6668');
      sign(c, 'CODE', 31, 44, '#ff5a4a');

      /* backend and data */
      for (let i = 0; i < 3; i += 1) {
        const y = 118 - i * 15;
        disc(c, 96, y + 5, 15, INK, 0.3);
        R(c, 81, y - 6, 31, 11, INK);
        R(c, 82, y - 6, 29, 11, '#24383c');
        disc(c, 96, y + 5, 14, '#24383c', 0.3);
        disc(c, 96, y - 6, 14, on(1) && Math.floor(t * 4) % 3 === i ? '#5fb3b5' : '#3d5c61', 0.3);
        R(c, 86, y + 1, 3, 2, on(1) ? '#a7cfa4' : '#4f6668');
      }
      sign(c, 'DATA', 96, 58, '#97ccca');
      flow(c, [[56, 100], [81, 100]], t, ['#eac087', '#97ccca'], on(1) ? 34 : 9, 11, 3);

      /* linux and operations */
      box(c, 144, 60, 30, 64, '#151d1f', '#4f6668', '#0b0f10');
      for (let i = 0; i < 8; i += 1) {
        R(c, 147, 64 + i * 7, 24, 5, '#223033');
        R(c, 149, 65 + i * 7, 2, 2, on(2) || Math.sin(t * (2 + i)) > -0.3 ? '#a7cfa4' : '#33443a');
        R(c, 153, 66 + i * 7, 2 + Math.abs(Math.sin(t * (on(2) ? 5 : 1.2) + i * 1.7)) * 14, 1, i % 3 ? '#5fb3b5' : '#eac087');
      }
      sign(c, 'OPS', 159, 44, '#a7cfa4');
      flow(c, [[112, 96], [144, 96]], t, '#97ccca', on(2) ? 34 : 9, 11, 3);

      /* delivery: containers going out */
      R(c, 236, 52, 3, 73, INK);
      R(c, 237, 52, 1, 73, '#4f6668');
      R(c, 230, 50, 46, 4, INK);
      R(c, 231, 51, 44, 1, '#4f6668');
      const cycle = (t * (on(3) ? 0.55 : 0.12)) % 1;
      const hook = 62 + Math.abs(cycle - 0.5) * 60;
      const load = Math.floor(t * (on(3) ? 0.55 : 0.12));
      R(c, 260, 54, 1, hook - 54, '#7f9a9c');
      const crate = (x, y, n) => {
        box(c, x, y, 24, 11, BOXES[n % 4], '#b99a86');
        for (let i = 3; i < 24; i += 4) R(c, x + i, y + 2, 1, 7, 'rgba(0,0,0,0.35)');
      };
      crate(248, hook, load);
      crate(244, 113, load + 1);
      if (load % 2) crate(247, 101, load + 2);
      sign(c, 'DEPLOY', 253, 36, '#eac087');

      /* coding agents, one terminal each */
      [['CLAUDE', '#e58a5c'], ['CODEX', BONE], ['HERMES', '#eac087'], ['PI', '#a873e0']].forEach(([name, color], i) => {
        const y = 53 + i * 17;
        box(c, 300, y, 42, 14, '#0c1012', '#3d5256');
        text(c, name, 303, y + 2, color);
        const len = on(4) ? (t * 16 + i * 9) % 34 : 12 + i * 6;
        R(c, 303, y + 11, len, 1, i % 2 ? color : '#5f7478');
      });
      R(c, 319, 119, 4, 6, INK);
      sign(c, 'AGENTS', 321, 36, '#a873e0');
      s.actor.draw(c, t, s.pointer);
    }
  };

  /* ---------- Hobbies: the mat ---------- */

  const abs = (pose) => ({ handsAbs: true, bendN: 1, bendF: 1, ...pose });
  const STANCE = abs({ hip: [0, -17], lean: 20, legN: [-9, 0], legF: [7, 0], armN: [15, -31], armF: [16, -25] });
  const STAND = abs({ hip: [0, -20.5], lean: 0, legN: [-3, 0], legF: [3, 0], armN: [-1, -20], armF: [4, -20] });
  const SLAP = abs({ hip: [0, -20.5], lean: 5, legN: [-4, 0], legF: [4, 0], armN: [-1, -20], armF: [14, -29] });
  const DOWN = abs({ hip: [0, -5], lean: -90, legN: [12, 0], legF: [14, -1], armN: [-10, -14], armF: [-6, -15], toeN: -20, toeF: -20 });

  /* Triangle: his back flat, hips lifted, one leg across the neck and
     the other knee closed over the ankle. One arm stays trapped inside. */
  const GUARD = abs({ hip: [2, -5], lean: -90, legN: [17, -11], legF: [15, -17], armN: [6, -13], armF: [8, -16], toeN: -40, toeF: -40, legScale: 1.1 });
  const OPEN = abs({ hip: [2, -8], lean: -86, legN: [16, -27], legF: [12, -29], armN: [0, -22], armF: [2, -24], toeN: -30, toeF: -30, legScale: 1.35 });
  const LOCK = abs({ hip: [2, -9], lean: -84, legN: [23, -15], legF: [6, -19], armN: [-6, -21], armF: [-4, -23], toeN: 70, toeF: 0, legScale: 1.35, shin: [-2.5, -28, 12, -21.5], mouth: 'grit' });
  const POSTURED = abs({ hip: [0, -12], lean: 24, legN: [-11, 0], legF: [3, 0], armN: [15, -13], armF: [17, -10] });
  const PULLED = abs({ hip: [0, -11], lean: 50, legN: [-13, 0], legF: [2, 0], armN: [7, -4], armF: [24, -12] });
  const CAUGHT = abs({ hip: [0, -11], lean: 64, legN: [-14, 0], legF: [1, 0], armN: [8, -4], armF: [25, -10], headTurn: 90, blink: true, mouth: 'grit' });

  /* Each key: time, him [x, flip, pose], partner [x, flip, pose]. */
  const MOVES = [
    {
      keys: [
        [0, [-16, false, STANCE], [16, true, STANCE]],
        [0.9, [-18, false, STANCE], [16, true, STANCE]],
        [1.25, [-5, false, abs({ hip: [0, -10], lean: 58, legN: [-15, 0], legF: [7, 0], armN: [20, -10], armF: [21, -7], mouth: 'grit' })], [16, true, abs({ ...STANCE, lean: 26, hip: [-3, -17] })]],
        [1.7, [4, false, abs({ hip: [0, -15], lean: 48, legN: [-11, 0], legF: [7, 0], armN: [18, -18], armF: [19, -15], mouth: 'grit' })], [22, true, abs({ hip: [-2, -19], lean: -48, legN: [13, -13], legF: [14, -9], armN: [4, -30], armF: [6, -27], mouth: 'open' })]],
        [2.1, [11, false, abs({ hip: [0, -11], lean: 58, legN: [-15, 0], legF: [1, 0], armN: [24, -13], armF: [26, -10] })], [31, true, DOWN]],
        [4.4, [12, false, abs({ hip: [0, -11], lean: 60, legN: [-15, 0], legF: [1, 0], armN: [24, -13], armF: [26, -10] })], [31, true, DOWN]]
      ]
    },
    {
      keys: [
        [0, [-16, false, STANCE], [16, true, STANCE]],
        [0.7, [-14, false, abs({ ...STANCE, hip: [0, -11], lean: -10, legF: [13, -2] })], [16, true, STANCE]],
        [1.3, [-6, false, GUARD], [19, true, POSTURED]],
        [2, [-3, false, OPEN], [16, true, PULLED]],
        [2.7, [-2, false, LOCK], [15, true, CAUGHT]],
        [5.2, [-2, false, LOCK], [15, true, CAUGHT]]
      ],
      wrap: true
    },
    {
      keys: [
        [0, [-16, false, STANCE], [16, true, STANCE]],
        [0.8, [-7, false, abs({ ...STANCE, hip: [0, -12], lean: 40 })], [16, true, abs({ ...STANCE, armN: [11, -38], armF: [13, -36] })]],
        [1.4, [26, true, abs({ ...STANCE, hip: [0, -16], lean: 14, armN: [13, -25], armF: [14, -23] })], [9, true, abs({ ...STANCE, lean: 4 })]],
        [2.1, [20, true, abs({ hip: [0, -5], lean: -14, legN: [22, -2], legF: [21, 0], armN: [14, -23], armF: [15, -25], toeN: -30 })], [6, true, abs({ hip: [0, -5], lean: -14, legN: [18, 0], legF: [20, 0], armN: [2, -21], armF: [4, -22], toeN: -60, toeF: -60, mouth: 'grit' })]],
        [4.4, [20, true, abs({ hip: [0, -5], lean: -20, legN: [22, -2], legF: [21, 0], armN: [13, -24], armF: [14, -26], toeN: -30, mouth: 'grit' })], [6, true, abs({ hip: [0, -5], lean: -20, legN: [18, 0], legF: [20, 0], armN: [1, -22], armF: [3, -23], toeN: -60, toeF: -60, blink: true, mouth: 'grit' })]]
      ],
      near: true
    }
  ];
  const RESET = [
    [0.7, [-17, false, STAND], [17, true, STAND]],
    [1.1, [-13, false, SLAP], [13, true, SLAP]],
    [1.6, [-13, false, SLAP], [13, true, SLAP]],
    [2.1, [-15, false, STANCE], [15, true, STANCE]]
  ];

  function sample(keys, t) {
    let i = 0;
    while (i < keys.length - 2 && keys[i + 1][0] <= t) i += 1;
    const [ta, ...a] = keys[i];
    const [tb, ...b] = keys[i + 1];
    let k = Math.max(0, Math.min(1, (t - ta) / (tb - ta)));
    k = k * k * (3 - 2 * k);
    return a.map((from, n) => {
      const to = b[n];
      const pose = blend(from[2], to[2], k);
      return { x: mix(from[0], to[0], k), flip: k < 0.5 ? from[1] : to[1], pose };
    });
  }

  PX.mat = {
    world: 250,
    height: 142,
    scale: (wide) => (wide >= 2000 ? 5 : wide >= 1000 ? 4 : wide >= 720 ? 3 : 2),
    setup(s) {
      s.play = (index) => {
        s.move = index;
        s.clock = 0;
        if (s.onStep) s.onStep(index);
        if (PX.reduced.matches || PX.paused) {
          s.clock = 3.4;
          s.redrawIfStill();
        }
      };
      s.move = 0;
      s.clock = 0;
    },
    enter(s) {
      s.play(s.move);
    },
    still(s) {
      s.clock = 3.4;
    },
    click(s) {
      s.play((s.move + 1) % MOVES.length);
    },
    update(s, dt) {
      s.clock += dt;
      const keys = MOVES[s.move].keys;
      if (s.clock > keys[keys.length - 1][0] + 4) s.play((s.move + 1) % MOVES.length);
    },
    light: { color: '#ff7a5e', side: 1 },
    lamps: [[130, 74, 128, '#ffc9ae', 1.1], [62, 26, 46, '#ff5a4a', 0.6]],
    paint(c, s) {
      R(c, s.L, 0, s.Rt - s.L, 54, '#120d10');
      R(c, s.L, 54, s.Rt - s.L, 46, '#16202f');
      R(c, s.L, 53, s.Rt - s.L, 1, '#34455f');
      for (let x = Math.floor(s.L / 52) * 52; x < s.Rt; x += 52) R(c, x, 54, 1, 46, '#0e151f');
      R(c, s.L, 100, s.Rt - s.L, 42, '#101a2a');
      R(c, s.L, 99, s.Rt - s.L, 1, INK);
      R(c, s.L, 100, s.Rt - s.L, 26, '#1b2c47');
      const middle = 130;
      for (let i = -14; i <= 14; i += 1) line(c, middle + i * 38, 100, middle + i * 62, 126, '#15233a');
      R(c, s.L, 111, s.Rt - s.L, 1, '#15233a');
      R(c, s.L, 126, s.Rt - s.L, 16, '#0f1826');
      /* one lamp over the mat */
      for (let y = 0; y < 121; y += 1) {
        c.globalAlpha = 0.07;
        R(c, middle - 12 - y * 0.42, y, 24 + y * 0.84, 1, '#ffb59a');
      }
      c.globalAlpha = 0.1;
      disc(c, middle, 114, 64, '#ffb59a', 0.17);
      c.globalAlpha = 1;
      R(c, middle - 13, 0, 26, 4, INK);
      R(c, middle - 11, 3, 22, 1, '#ffd9c2');

      for (let x = Math.floor(s.L / 52) * 52; x < s.Rt; x += 52) {
        R(c, x + 4, 60, 44, 1, '#1f2c40');
        R(c, x + 4, 94, 44, 1, '#0e151f');
        for (const y of [57, 96]) R(c, x + 3, y, 1, 1, '#34455f');
      }
      PX.fade(c, s.L, s.Rt, 34, 19, '#1d1317', true);
      for (let i = 0; i < 90; i += 1) R(c, s.L + hash(i + 3) * (s.Rt - s.L), 102 + hash(i + 40) * 22, 2, 1, '#22365a');
      sign(c, 'JIU-JITSU', 62, 20, '#ff5a4a');
      /* belts, up to purple */
      ['#d8cfca', '#3f66a8', '#8a4fd0'].forEach((color, i) => {
        box(c, 18 + i * 32, 38, 26, 4, color);
        R(c, 37 + i * 32, 38, 4, 4, INK);
      });
      /* bench with his jacket */
      box(c, 206, 90, 44, 5, '#33262a', '#6b4e4c');
      R(c, 210, 96, 4, 11, INK);
      R(c, 242, 96, 4, 11, INK);
      box(c, 212, 81, 19, 8, '#3b4a5c', '#566a80', '#28323f');
      box(c, 196, 26, 40, 14, '#120d10', '#4a383b');
    },
    draw(c, s, t) {
      const move = MOVES[s.move];
      const end = move.keys[move.keys.length - 1][0];
      let state;
      if (s.clock <= end) state = sample(move.keys, s.clock);
      else {
        const last = move.keys[move.keys.length - 1];
        state = sample([[0, last[1], last[2]], ...RESET], s.clock - end);
      }
      const [him, other] = state;
      const idle = s.clock > end + 2.1 || s.clock < 0.8;
      if (idle) {
        const hop = Math.sin(t * 5) > 0 ? 1 : 0;
        him.pose.hip = [him.pose.hip[0], him.pose.hip[1] + hop];
        other.pose.hip = [other.pose.hip[0], other.pose.hip[1] + 1 - hop];
      }
      const tapping = s.clock > 3 && s.clock < end + 0.15;
      if (tapping) {
        const beat = Math.sin(t * 16) > 0 ? 4 : 0;
        if (s.move === 1) other.pose.armN = [8, -3 - beat];
        else other.pose.armF = [(other.pose.armF[0] || 0), other.pose.armF[1] - beat];
      }
      const clockText = `${Math.floor(((5 * 60 - t) % 300) / 60)}:${String(Math.floor((300 - (t % 300)) % 60)).padStart(2, '0')}`;
      text(c, clockText, 205, 30, LED.face);
      const base = 130;
      const floor = 121;
      const shadow = (x, w) => {
        c.fillStyle = 'rgba(0,0,0,0.4)';
        c.fillRect(Math.round(base + x - w / 2), floor - 1, w, 3);
      };
      shadow(him.x, 34);
      shadow(other.x, 34);
      const drawHim = () => PX.drawFigure(c, base + him.x, floor, him.pose, 'gi', him.flip);
      const drawOther = () => PX.drawFigure(c, base + other.x, floor, other.pose, 'partner', other.flip);
      const locked = s.clock > (move.wrap ? 1.7 : 1.4) && s.clock < end + 0.2;
      if (move.near && locked) {
        drawHim();
        drawOther();
        PX.drawFigure(c, base + him.x, floor, { ...him.pose, nearOnly: true }, 'gi', him.flip);
      } else if (move.wrap && locked) {
        /* far leg, then the partner, then the leg that closes in front */
        drawHim();
        drawOther();
        PX.drawFigure(c, base + him.x, floor, { ...him.pose, nearOnly: true }, 'gi', him.flip);
      } else {
        drawOther();
        drawHim();
      }
      if (tapping) {
        const x = base + other.x - 14;
        sign(c, 'TAP', x + 14, 54, LED.face);
      }
    }
  };

  /* ---------- Hobbies: the mountain ---------- */

  /* Each range is painted once on a strip that repeats, and slides at its own pace. */
  const SPAN = 512;
  const swell = (x, ...waves) => waves.reduce((sum, [n, high, from]) => sum + Math.sin((x / SPAN) * Math.PI * 2 * n + from) * high, 0);
  const loop = (x, y, cells, fy) => noise((x / SPAN) * cells, y * fy, cells);

  function strip(s, height, paint) {
    const sheet = document.createElement('canvas');
    sheet.width = SPAN * PX.D;
    sheet.height = height * PX.D;
    const c = PX.themed(sheet.getContext('2d'));
    c.setTransform(PX.D, 0, 0, PX.D, 0, 0);
    paint(c);
    return sheet;
  }

  function boulder(c, x, y, r, seed) {
    const stone = ramp(['#17161a', '#2c2a2f', '#46434a', '#6b6468', '#a98a7c'], 2);
    for (const shift of [0, -SPAN, SPAN]) {
      plane(c, x + shift - r - 1, y - r * 0.8 - 1, r * 2 + 2, r * 1.3 + 2, (px, py, ix, iy) => {
        const ex = (px - x - shift) / r;
        const ey = (py - y) / (r * 0.7);
        const d = Math.hypot(ex, ey) + (noise(px * 0.4 + seed, py * 0.4) - 0.5) * 0.28;
        if (d > 1 || py > y + r * 0.4) return null;
        if (d > 0.93) return INK;
        const lit = 0.45 + ex * 0.4 - ey * 0.5 + (rough(px * 0.3 + seed, py * 0.3) - 0.5) * 0.6;
        if (lit > 0.35 && noise(px * 0.5, py * 0.5 + seed) > 0.7) return PX.bayer(ix, iy) > 0.5 ? '#6f7440' : '#525a30';
        return dither(stone, lit, ix, iy);
      });
    }
  }

  function paintRanges(s) {
    const far = (x) => 60 + swell(x, [2, 13, 0.4], [5, 7, 2], [9, 4, 1]) + loop(x, 1, 64, 1) * 7 + loop(x, 2, 160, 1) * 2.5;
    const mid = (x) => 43 + swell(x, [3, 8, 2], [7, 4, 0.7]) + loop(x, 3, 48, 1) * 5;
    const wood = (x) => {
      const cell = Math.floor(x / 3.2) % 160;
      const f = Math.abs((x / 3.2) % 1 - 0.5) * 2;
      return loop(x, 9, 24, 1) > 0.42 ? (1 - f) * (3 + grain(cell, 5) * 5) : 0;
    };
    const near = (x) => 29 + swell(x, [4, 2.4, 1], [11, 1, 0]) + loop(x, 5, 90, 1) * 1.6;
    /* faces that look at the sun, on the right, burn; the rest is in shade */
    const measured = (height) => {
      const columns = Array.from({ length: (SPAN + 4) * PX.D }, (_, i) => height(i / PX.D - 2));
      return (x) => columns[Math.round((x + 2) * PX.D)];
    };
    const range = (shape, tones, haze, steep) => (c) => {
      const height = measured(shape);
      plane(c, 0, 0, SPAN, 142, (x, y, ix, iy) => {
        const h = height(x);
        const deep = h - (142 - y);
        if (deep < 0) return null;
        if (Math.max(0, deep - 14) / 60 > PX.bayer(ix, iy)) return haze;
        const face = (height(x - 2) - height(x + 2)) * steep;
        const spur = loop(x + deep * 0.7, deep, 64, 0.05) - loop(x + deep * 0.7 + 3, deep, 64, 0.05);
        const lit = 0.3 + face + spur * 2.1 + (loop(x, deep, 256, 0.35) - 0.5) * 0.24 + (deep < 1.2 ? 0.25 : 0);
        return dither(tones, lit, ix, iy);
      });
    };
    const farTones = ramp(['#24192f', '#38243c', '#5a3246', '#8f4a4b', '#d97f58'], 2);
    const midTones = ramp(['#14131b', '#1e1c26', '#2e2a34', '#4a3d42', '#7a5650'], 2);
    const grass = ramp(['#10140d', '#1b2115', '#2c3520', '#48522d', '#7a7440'], 2);
    const path = ramp(['#2f2219', '#4d3a2b', '#6d543f', '#8f7055'], 2);
    const meadow = measured(near);
    const brink = measured((x) => 117.5 + (loop(x, 7, 90, 1) - 0.5) * 1.6);
    const verge = measured((x) => 123.5 + (loop(x, 8, 70, 1) - 0.5) * 2);
    s.ranges = [
      [0.12, strip(s, 142, range(far, farTones, '#5a2c40', 0.09))],
      [0.35, strip(s, 142, range((x) => mid(x) + wood(x), midTones, '#241d2a', 0.05))],
      [0.7, strip(s, 142, (c) => {
        plane(c, 0, 0, SPAN, 142, (x, y, ix, iy) => {
          const deep = meadow(x) - (142 - y) + grain(ix, 3) * 1.4;
          if (deep < 0) return null;
          return dither(grass, 0.44 + (loop(x, deep, 128, 0.4) - 0.5) * 0.7 + (grain(ix, iy >> 1) - 0.5) * 0.3 + (deep < 1 ? 0.3 : 0) - deep * 0.02, ix, iy);
        });
        for (let i = 0; i < 15; i += 1) boulder(c, hash(i + 3) * SPAN, 115 + hash(i + 60) * 2, 3 + hash(i + 8) * 6, i * 7);
      })],
      [1, strip(s, 142, (c) => {
        plane(c, 0, 112, SPAN, 30, (x, y, ix, iy) => {
          const edge = brink(x);
          const end = verge(x);
          if (y < edge) return grain(ix, 11) > 0.72 && edge - y < 1 + grain(ix, 12) * 4 ? (grain(ix, 13) > 0.6 ? '#7a7440' : '#38412a') : null;
          if (y > end) {
            const deep = (y - end) / 11 + (grain(ix, 21) - 0.5) * 0.35;
            return deep > PX.bayer(ix, iy) ? '#12160f' : dither(grass, 0.36 + (loop(x, y, 128, 0.5) - 0.5) * 0.6, ix, iy);
          }
          if (grain(ix >> 2, iy >> 1) > 0.94) return '#9a7f68';
          return dither(path, 0.55 - (y - edge) * 0.05 + (loop(x, y, 200, 0.8) - 0.5) * 0.7, ix, iy);
        });
      })],
      [1.35, strip(s, 142, (c) => {
        for (let i = 0; i < 7; i += 1) boulder(c, (i + hash(i + 21) * 0.6) * (SPAN / 7), 141, 7 + hash(i + 33) * 7, i * 13 + 5);
      })]
    ];
  }

  PX.trail = {
    height: 142,
    light: { color: '#ff9a6a', side: 1 },
    setup(s) {
      s.walk = 0;
      s.rest = 0;
      s.actor = new Actor(Math.round(s.vw * 0.42), 120, 'trail');
    },
    layout(s) {
      if (s.actor) s.actor.x = Math.round(s.vw * 0.42);
    },
    click(s) {
      s.rest = s.t + 2.2;
      s.redrawIfStill();
    },
    update(s, dt) {
      if (s.t > s.rest) s.walk += dt * 20;
      if (s.t % 16 > 13.4 && s.t > s.rest) s.rest = s.t + 2.4;
    },
    paint(c, s) {
      PX.outdoors(() => PX.trail.view(c, s));
    },
    view(c, s) {
      const [sx, sy] = [s.vw * 0.74, 58];
      const air = ramp(['#120c18', '#22122a', '#451c35', '#7c2e38', '#c25a3f', '#f08a52'], 4);
      const vapour = ramp(['#2a1430', '#6b2a3a', '#d9693f', '#ffb277'], 3);
      plane(c, s.L, 0, s.Rt - s.L, 112, (x, y, ix, iy) => {
        const d = Math.hypot((x - sx) * 0.5, y - sy);
        if (Math.hypot(x - sx, y - sy) < 11) return dither(['#ffb277', '#ffd19a', '#fff0cc'], 0.9 - (y - sy + 11) * 0.035, ix, iy);
        const mist = Math.max(0, rough(x * 0.012 + 8, y * 0.09) - 0.55) * 9 * Math.min(1, y / 30);
        const warm = Math.exp(-d / 26) * 0.42;
        if (mist > PX.bayer(ix, iy)) return dither(vapour, warm + y / 160 - mist * 0.15 + 0.1, ix, iy);
        return dither(air, (y / 112) * 0.8 + warm, ix, iy);
      });
      for (let i = 0; i < s.vw / 3; i += 1) R(c, hash(i) * s.vw, hash(i + 5) * 30, 0.5, 0.5, hash(i + 2) > 0.7 ? BONE : '#6d5a78');
      paintRanges(s);
    },
    draw(c, s, t) {
      const w = s.walk;
      const slide = ([pace, sheet]) => {
        c.imageSmoothingEnabled = false;
        for (let x = -PX.snap((w * pace) % SPAN); x < s.vw; x += SPAN) c.drawImage(sheet, x, 0, SPAN, 142);
      };
      s.ranges.slice(0, 4).forEach(slide);
      const resting = s.t < s.rest;
      const pose = resting ? poses.drink(t) : poses.hike((w / 26) % 1);
      hatch(c, s.actor.x - 9, 120, 20, 1.5, 0.375);
      PX.drawFigure(c, s.actor.x, 121, pose, 'trail', false);
      if (resting) {
        box(c, s.actor.x + 7.5, 67.5, 3, 7, '#3d8a94', '#97ccca');
        R(c, s.actor.x + 8, 66, 2, 1.5, INK);
      }
      slide(s.ranges[4]);
    }
  };

  /* ---------- Hobbies: the desk at night ---------- */

  /* Small server: four disks and a row of lights. */
  function nas(c, x, y, t) {
    box(c, x, y - 34, 24, 34, '#1b1826', '#4d4470', '#0d0b14');
    for (let i = 0; i < 4; i += 1) {
      box(c, x + 3, y - 31 + i * 6, 18, 4.5, '#272338', '#5d5388');
      R(c, x + 5, y - 29 + i * 6, 8, 0.5, '#5d5388');
      R(c, x + 18, y - 29.5 + i * 6, 1.5, 1.5, Math.sin(t * (3 + i * 1.7) + i) > 0 ? '#a7cfa4' : '#2c3a2c');
    }
    for (let i = 0; i < 6; i += 1) R(c, x + 4 + i * 3, y - 5, 1.5, 1, Math.sin(t * 5 + i * 2.3) > 0.2 ? '#e59ac0' : '#3a2c40');
  }

  PX.den = {
    wet: 119,
    light: { color: '#a7cfa4', side: 1 },
    lamps: [[104, 76, 74, '#a7cfa4', 0.9], [126, 92, 44, '#eac087', 0.8], [34, 36, 52, '#8f86d8', 0.6], [108, 32, 40, '#e59ac0', 0.5]],
    world: 200,
    height: 142,
    setup(s) {
      s.actor = new Actor(66, 121, 'tee');
      s.actor.pose = poses.type;
    },
    paint(c, s) {
      R(c, s.L, 0, s.Rt - s.L, 118, '#130f1c');
      for (let y = 88; y < 117; y += 0.5) R(c, s.L, y, s.Rt - s.L, 0.5, y < 88.5 ? '#33254a' : '#171223');
      for (let x = Math.floor(s.L / 16) * 16; x < s.Rt; x += 16) {
        R(c, x, 89, 0.5, 28, INK);
        R(c, x + 0.5, 89, 0.5, 28, '#241c36');
      }
      R(c, s.L, 117, s.Rt - s.L, 1, INK);
      R(c, s.L, 118, s.Rt - s.L, 24, '#100c17');
      R(c, s.L, 118, s.Rt - s.L, 4, '#33254a');
      /* window over the city at night */
      box(c, 10, 14, 54, 50, '#2a2340', '#4d4470', '#171224');
      const night = ramp(['#07070f', '#0f0e1e', '#1f1a38', '#3a2c5a'], 4);
      PX.outdoors(() => plane(c, 13, 17, 48, 44, (x, y, ix, iy) => {
        const d = Math.hypot(x - 50, y - 26);
        if (d < 4.6) return dither(['#9c8fb0', '#d8c8cc', '#fbeee2'], 0.75 - (x - 50) * 0.06 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.7, ix, iy);
        const mist = Math.max(0, rough(x * 0.05, y * 0.16 + 4) - 0.56) * 8;
        return dither(night, (y - 17) / 46 + Math.exp(-d / 7) * 0.4 + (mist > PX.bayer(ix, iy) ? 0.16 : 0), ix, iy);
      }));
      for (let i = 0; i < 20; i += 1) R(c, 13 + hash(i) * 33, 17 + hash(i + 8) * 18, 0.5, 0.5, '#d8cbc4');
      skyline(c, 13, 61, 61, 27, { wall: '#1f1a36', edge: '#4d3f80', hot: '#8f7ce0', cold: '#5a4c90' }, 19);
      skyline(c, 13, 61, 61, 17, { wall: '#110e1f', edge: '#3a3060', hot: '#e59ac0', cold: '#7fd3ff' }, 9);
      R(c, 36, 17, 2, 44, INK);
      R(c, 36.5, 17, 0.5, 44, '#4d4470');
      R(c, 7, 64, 60, 3.5, INK);
      R(c, 7.5, 64.5, 59, 2.5, '#33294d');
      R(c, 7.5, 64.5, 59, 0.5, '#6a5c96');
      R(c, s.L, 1, s.Rt - s.L, 1, '#7a5ad0');
      for (let y = 2; y < 12; y += 1) {
        c.globalAlpha = 0.1 * (1 - y / 12);
        R(c, s.L, y, s.Rt - s.L, 1, '#7a5ad0');
      }
      c.globalAlpha = 1;
      /* shelf with the manuals */
      box(c, 138, 34, 48, 2.5, '#3a2a2c', '#7a5a50', '#1d1518');
      for (const x of [142, 180]) R(c, x, 36.5, 1.5, 4, INK);
      for (let i = 0, x = 141; x < 172; i += 1) {
        const w = 2.5 + hash(i) * 2.5;
        const h = 11 + hash(i + 7) * 7;
        const color = ['#7a4456', '#3f6468', '#b08a58', '#6f9470', '#7a4430', '#4a4270', '#8f8590'][i % 7];
        R(c, x - 0.5, 34 - h - 0.5, w + 1, h + 0.5, INK);
        R(c, x, 34 - h, w, h, color);
        R(c, x, 34 - h, 0.5, h, blendHex(color, BONE, 0.35));
        hatch(c, x + w - 1, 34 - h, 1, h, 0.5);
        R(c, x + 0.5, 34 - h + 2.5, w - 1, 0.5, '#e8d8c0');
        R(c, x + 0.5, 34 - h + 4, w - 1, 0.5, '#e8d8c0');
        x += w + 1;
      }
      box(c, 175, 26, 7, 8, '#33402f', '#6f9470');
      for (let i = 0; i < 5; i += 1) line(c, 178.5, 26, 175 + i * 1.8, 20 - (i % 2) * 3, i % 2 ? '#3a5a3f' : '#5f8558', 1);
    },
    draw(c, s, t) {
      kana(c, 102, 12, t % 6 > 0.15 ? '#e59ac0' : '#5a3a4c');
      chair(c, 66, 121, '#3a2d32', '#1d1619');
      s.actor.draw(c, t, s.pointer);
      c.save();
      c.translate(4, 10);
      /* lamp */
      R(c, 136, 66, 2, 26, INK);
      R(c, 124, 66, 13, 2, INK);
      R(c, 117, 65, 12, 6, INK);
      R(c, 118, 66, 10, 4, '#eac087');
      c.fillStyle = 'rgba(234,192,135,0.09)';
      for (let i = 0; i < 21; i += 0.5) {
        c.fillRect(PX.snap(117 - i * 0.6), 71 + i, PX.snap(12 + i * 1.2), 0.5);
        c.fillRect(PX.snap(119 - i * 0.4), 71 + i, PX.snap(8 + i * 0.8), 0.5);
      }
      /* wide screen */
      box(c, 84, 56, 28, 30, '#0f0c14', '#4d4470');
      R(c, 86, 58, 24, 26, '#0f0c14');
      codeLines(c, 88, 60, 20, 24, t, ['#a7cfa4', '#f7e6e0', '#eac087', '#4a7478'], 4);
      R(c, 96, 87, 4, 5, INK);
      box(c, 75, 93, 81, 5, '#33262a', '#6b4e4c', '#1d1518');
      R(c, 80, 98, 4, 13, INK);
      R(c, 148, 98, 4, 13, INK);
      R(c, 78, 91, 14, 2, INK);
      box(c, 142, 86, 5, 6, '#d8cbc4');
      c.restore();
      nas(c, 164, 119, t);
    }
  };
})();
