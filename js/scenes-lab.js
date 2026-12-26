'use strict';

/* Pulso, Automate and the road that joins the projects. */
(() => {
  const PX = window.PX;
  const { R, plane, text, textWidth, hash, disc, line, sky, box, flow, glow, sign, still, kana, plating, skyline, traffic, poses, INK, LED, BONE } = PX;
  const { lamp, halo, setup, weatherIcon } = PX.parts;
  const TAU = Math.PI * 2;

  function room(c, s, wall, seam, floor, edge, trim) {
    R(c, s.L, 0, s.Rt - s.L, 126, wall);
    plating(c, s, 125, seam, trim, floor.length + wall.charCodeAt(6));
    for (let x = Math.floor(s.L / 57) * 57; x < s.Rt; x += 57) R(c, x, 0, 1, 126, trim);
    R(c, s.L, 125, s.Rt - s.L, 25, INK);
    R(c, s.L, 126, s.Rt - s.L, 24, floor);
    R(c, s.L, 126, s.Rt - s.L, 1, edge);
    R(c, s.L, 127, s.Rt - s.L, 2, trim);
  }

  /* ---------- Pulso ---------- */

  /* Places the computer talks to: angle, distance, kind (0 known, 1 on a list). */
  const PEERS = [[0.3, 30, 0], [1.1, 24, 0], [1.9, 33, 1], [2.7, 27, 0], [3.5, 31, 0], [4.4, 23, 0], [5.2, 32, 0], [5.9, 26, 1]];
  const RX = 205;
  const RY = 54;

  const pulso = {
    wet: 128,
    world: 340,
    height: 150,
    light: { color: '#8fb4ff', side: 1 },
    lamps: [[30, 84, 62, '#8fb4ff', 0.9], [101, 82, 52, '#a7cfa4', 0.7], [205, 54, 92, '#6f9ae8', 1.1], [306, 70, 62, '#8fb4ff', 0.8]],
    stations: [
      { x: 64, focus: 40, pose: poses.operate, flip: true },
      { x: 132, focus: 104, pose: poses.lever, flip: true },
      { x: 150, focus: 196, pose: (t) => poses.point(t, -9) },
      { x: 266, focus: 290, pose: poses.lever }
    ],
    setup: setup('everyday'),
    paint(c, s) {
      room(c, s, '#0d1118', '#161d29', '#0e1219', '#4a6aa8', '#1b2434');
      for (let x = Math.floor(s.L / 114) * 114 + 20; x < s.Rt; x += 114) {
        box(c, x, 30, 40, 94, '#10151e', '#1c2635');
        for (let i = 0; i < 12; i += 1) R(c, x + 4, 35 + i * 7, 32, 4, i % 3 ? '#151c28' : '#1a2331');
      }
      for (let n = 0; n < 4; n += 1) for (let x = Math.floor(s.L); x < s.Rt; x += 1) R(c, x, 5 + n * 4 + Math.sin(x * 0.03 + n * 1.4) * (2 + n), 1, 1, n % 2 ? '#24324a' : '#33507e');
    },
    draw(c, s, t) {
      halo(c, s, [[30, 84, 38], [100, 86, 36], [RX, RY, 58], [308, 80, 40]]);
      const on = (i) => s.at(i) >= 0;

      /* the two computers */
      box(c, 4, 106, 50, 5, '#232c3c', '#4a5f86');
      R(c, 8, 111, 4, 14, INK);
      R(c, 46, 111, 4, 14, INK);
      [[7, 'LINUX', '#8fb4ff'], [32, 'MAC', '#eac087']].forEach(([x, name, color], n) => {
        box(c, x, 84, 21, 15, '#0b0e14', '#4a5f86');
        for (let i = 0; i < 4; i += 1) R(c, x + 2, 87 + i * 3, 3 + Math.abs(Math.sin(t * (on(0) ? 5 : 1.4) + i * 1.7 + n)) * 14, 1, i % 2 ? '#5f7aa8' : color);
        R(c, x + 8, 100, 5, 5, INK);
      });
      sign(c, 'LINUX', 20, 68, '#8fb4ff');
      sign(c, 'MAC', 44, 54, '#eac087');
      flow(c, [[54, 118], [84, 118]], t, ['#8fb4ff', '#eac087', BONE], on(0) ? 44 : 13, 12, 3);
      lamp(c, 50, 103, on(0), t);

      /* lists: every reading passes under the scanner */
      box(c, 84, 66, 34, 58, '#1a2130', '#4a5f86', '#0f141d');
      for (let i = 0; i < 4; i += 1) {
        const open = on(1) && Math.floor(t * 2.4) % 4 === i ? 3 : 0;
        box(c, 87 - open, 71 + i * 9, 28, 6, '#263149', '#5f7aa8');
        R(c, 98 - open, 73 + i * 9, 6, 1, '#eac087');
      }
      R(c, 87, 109, 28, 12, INK);
      const beam = 88 + ((t * (on(1) ? 26 : 7)) % 25);
      R(c, beam, 110, 1, 10, '#a7cfa4');
      R(c, beam + 1, 110, 1, 10, '#4d7a58');
      sign(c, 'CVE', 101, 50, '#a7cfa4');
      lamp(c, 114, 63, on(1), t);
      flow(c, [[118, 114], [172, 114], [172, 98]], t, [BONE, '#8fb4ff', BONE, '#ff3b3b'], on(1) ? 40 : 13, 13, 3);

      /* radar with every connection */
      still(c, s, 'radar', [158, 7, 95, 120], (b) => {
        R(b, RX - 4, 98, 8, 27, INK);
        R(b, RX - 2, 98, 4, 27, '#2a3850');
        box(b, RX - 14, 121, 28, 4, '#2a3850', '#4a5f86');
        disc(b, RX, RY, 46, INK);
        disc(b, RX, RY, 44, '#33507e');
        disc(b, RX, RY, 42, '#0b1420');
        for (const r of [14, 28]) for (let a = 0; a < 64; a += 1) R(b, RX + Math.cos((a / 64) * TAU) * r, RY + Math.sin((a / 64) * TAU) * r, 1, 1, '#1f3a5c');
      });
      const sweep = t * (on(2) ? 1.8 : 0.6);
      for (let n = 0; n < 9; n += 1) line(c, RX, RY, RX + Math.cos(sweep - n * 0.05) * 41, RY + Math.sin(sweep - n * 0.05) * 41, ['#6fa0e8', '#3f6aa8', '#2c4d7c', '#213c62', '#1b3150', '#172a45', '#13233a', '#101d30', '#0d1826'][n]);
      PEERS.forEach(([angle, far, listed], i) => {
        const a = angle + Math.sin(t * 0.3 + i) * 0.06;
        const x = RX + Math.cos(a) * far;
        const y = RY + Math.sin(a) * far;
        const color = listed ? '#ff3b3b' : i % 2 ? '#8fb4ff' : '#a7cfa4';
        const cut = listed && s.step === 3 && s.at(3) > 0.8;
        if (!cut) {
          const k = (t * (on(2) ? 1.3 : 0.45) + i * 0.37) % 1;
          line(c, RX, RY, x, y, '#24466e');
          R(c, PX.mix(x, RX, k) - 1, PX.mix(y, RY, k) - 1, 2, 2, color);
        }
        disc(c, x, y, 3, INK);
        disc(c, x, y, 2, cut ? '#3a2a30' : color);
      });
      disc(c, RX, RY, 6, INK);
      disc(c, RX, RY, 5, '#8fb4ff');
      disc(c, RX, RY, 2, BONE);
      flow(c, [[RX + 45, 70], [276, 70], [276, 104], [284, 104]], t, ['#8fb4ff', '#ff3b3b'], on(3) ? 44 : 13, 14, 3);

      /* the gate */
      const shut = on(3) ? Math.min(1, s.at(3) * 1.6) : 0;
      box(c, 284, 60, 44, 64, '#1d2635', '#4a5f86', '#0f141d');
      R(c, 290, 72, 32, 52, INK);
      for (let i = 0; i < 5; i += 1) R(c, 292 + i * 6, 72, 3, 12 + shut * 38, i % 2 ? '#5f7aa8' : '#7f9ac8');
      R(c, 291, 82 + shut * 38, 30, 3, '#eac087');
      if (shut >= 1) for (let i = 0; i < 6; i += 1) R(c, 281 - ((t * 30 + i * 5) % 12), 100 + ((i * 7) % 11), 2, 1, i % 2 ? '#ff3b3b' : '#eac087');
      const blink = on(3) && t % 0.6 < 0.3;
      if (blink) glow(c, 306, 54, 26, '#ff3b3b', 0.1);
      box(c, 300, 52, 12, 7, blink ? '#ff3b3b' : '#6a2a2c', blink ? '#ffb0a0' : null);
      sign(c, 'FIREWALL', 306, 36, blink ? LED.face : '#8fb4ff');
      s.actor.draw(c, t, s.pointer);
    }
  };

  /* ---------- Automate ---------- */

  /* One little machine per source. Each draws its own subject on its screen. */
  const SOURCES = [
    (c, x, y) => { R(c, x, y, 9, 7, BONE); R(c, x + 1, y + 1, 7, 1, '#8a2925'); R(c, x + 1, y + 3, 3, 3, '#7d6a6a'); R(c, x + 5, y + 3, 3, 1, '#7d6a6a'); R(c, x + 5, y + 5, 3, 1, '#7d6a6a'); },
    (c, x, y) => { disc(c, x + 4, y + 3, 2, '#f3dca8'); for (const [a, b] of [[4, -1], [4, 7], [0, 3], [8, 3]]) R(c, x + a, y + b, 1, 1, '#f3dca8'); },
    (c, x, y) => { R(c, x + 3, y, 3, 1, '#c8955a'); R(c, x, y + 1, 9, 6, '#c8955a'); R(c, x, y + 3, 9, 1, '#6e4a2a'); },
    (c, x, y) => { R(c, x, y, 3, 3, '#a7cfa4'); R(c, x + 6, y + 4, 3, 3, '#a7cfa4'); line(c, x + 1, y + 6, x + 7, y, '#a7cfa4'); },
    (c, x, y) => { R(c, x + 4, y, 1, 7, '#eac087'); R(c, x + 1, y + 3, 7, 1, '#eac087'); R(c, x + 2, y + 1, 5, 5, '#eac087'); },
    (c, x, y) => { R(c, x, y, 9, 7, '#7fa6d8'); R(c, x + 4, y, 1, 7, '#2f4f86'); R(c, x, y + 2, 9, 1, '#2f4f86'); },
    (c, x, y, t) => { const b = Math.floor(t * 8) % 9; for (let i = 0; i < 9; i += 1) R(c, x + i, y + 3 - (i === b ? 3 : i === b + 1 ? -2 : 0), 1, 1, '#ff5a4a'); }
  ];

  const auto = {
    wet: 128,
    world: 340,
    height: 150,
    light: { color: '#f0b765', side: 1 },
    lamps: [[28, 88, 64, '#ff9a5a', 0.9], [118, 88, 60, '#f0b765', 0.8], [208, 86, 50, '#c79aef', 0.8], [296, 70, 72, '#f0b765', 0.9]],
    stations: [
      { x: 58, focus: 40, pose: (t) => poses.point(t, -7), flip: true },
      { x: 166, focus: 122, pose: poses.operate, flip: true },
      { x: 180, focus: 206, pose: poses.lever },
      { x: 246, focus: 290, pose: (t) => poses.point(t, -8) }
    ],
    setup: setup('everyday'),
    paint(c, s) {
      room(c, s, '#170f10', '#241719', '#17110f', '#9a6a3a', '#2f2019');
      /* first light behind the blinds */
      for (let x = Math.floor(s.L / 170) * 170 + 66; x < s.Rt; x += 170) {
        box(c, x, 12, 84, 34, '#33211f', '#5a3a30');
        c.save();
        c.beginPath();
        c.rect(x + 3, 15, 78, 28);
        c.clip();
        c.translate(x + 3, 15);
        PX.outdoors(() => {
          sky(c, 0, 78, 28, ['#2a1626', '#57232e', '#96402f', '#d9793f']);
          glow(c, 56, 24, 22, '#ffb060', 0.1);
          disc(c, 56, 26, 8, '#f6c878');
          skyline(c, 0, 78, 29, 21, { wall: '#5a2a2c', edge: '#7a3a30', hot: '#c25a3f', cold: '#8a4032' }, 25);
          skyline(c, 0, 78, 29, 15, { wall: '#1d1019', edge: '#6a3028', hot: '#ffd08a', cold: '#c25a3f' }, 5);
        });
        c.restore();
        for (let i = 0; i < 3; i += 1) R(c, x + 3, 16 + i * 3, 78, 1, '#33211f');
      }
    },
    draw(c, s, t) {
      halo(c, s, [[28, 90, 40], [118, 90, 46], [208, 92, 34], [296, 70, 48]]);
      const on = (i) => s.at(i) >= 0;

      /* the timer: a dial that fills up until it is time */
      R(c, 24, 112, 8, 13, INK);
      R(c, 25, 112, 6, 13, '#33211f');
      R(c, 25, 112, 0.5, 13, '#6b4a38');
      box(c, 14, 121, 28, 4, '#33211f', '#6b4a38');
      box(c, 2, 64, 52, 50, '#241719', '#6b4a38', '#120b0c');
      const filled = on(0) ? Math.min(60, s.at(0) * 40) : (t * 3) % 60;
      for (let i = 0; i < 60; i += 1) {
        const a = (i / 60) * TAU - TAU / 4;
        const lit = i < filled;
        for (const r of [18, 19, 20]) R(c, 28 + Math.cos(a) * r, 89 + Math.sin(a) * r, 0.5, 0.5, lit ? (i % 5 ? '#f0b765' : BONE) : '#4a3028');
      }
      text(c, '8:00', 17, 86, filled >= 60 && t % 1 > 0.6 ? '#6a2320' : LED.face);
      R(c, 18, 97, 20, 0.5, '#6b4a38');
      for (let i = 0; i < 7; i += 1) R(c, 18 + i * 3, 99, 1.5, 1.5, '#a7cfa4');
      lamp(c, 48, 69, on(0), t);
      flow(c, [[52, 118], [82, 118]], t, '#ff5a4a', on(0) ? 46 : 13, 12, 3);

      /* seven collectors on a rack */
      R(c, 80, 60, 4, 65, INK);
      R(c, 150, 60, 4, 65, INK);
      R(c, 78, 90, 78, 4, INK);
      R(c, 79, 91, 76, 1, '#7d5a3a');
      R(c, 78, 121, 78, 4, INK);
      R(c, 79, 122, 76, 1, '#7d5a3a');
      SOURCES.forEach((draw, i) => {
        const x = 86 + (i % 4) * 16 + (i > 3 ? 8 : 0);
        const y = i > 3 ? 103 : 72;
        const busy = on(1) && Math.floor(t * 3) % 7 === i;
        box(c, x, y, 13, 16, busy ? '#4a3426' : '#2c1f1c', busy ? '#f0b765' : '#6b4a38');
        R(c, x + 1, y + 2, 11, 9, INK);
        draw(c, x + 2, y + 3, t);
        R(c, x + 6, y - 5, 1, 5, INK);
        R(c, x + 5, y - 7, 3, 2, busy ? '#a7cfa4' : '#5a4038');
        R(c, x + 2, y + 13, busy ? 8 : 3, 1, '#a7cfa4');
      });
      flow(c, [[156, 118], [192, 118]], t, [BONE, '#f0b765', '#7fa6d8', '#a7cfa4'], on(1) ? 42 : 13, 10, 3);

      /* the press that sums it all up */
      box(c, 192, 78, 32, 46, '#3a2a48', '#7a5aa0', '#241a30');
      R(c, 196, 86, 24, 13, INK);
      for (let i = 0; i < 6; i += 1) {
        const v = Math.abs(Math.sin(t * (on(2) ? 8 : 1.5) + i * 0.9)) * 10 + 1;
        R(c, 198 + i * 4, 98 - v, 2, v, i % 2 ? '#a873e0' : '#e2bdd0');
      }
      sign(c, 'LLM', 208, 62, '#c79aef');
      R(c, 196, 104, 24, 3, INK);
      const out = on(2) ? (t * 9) % 17 : 6;
      R(c, 199, 106, 18, out + 1, INK);
      R(c, 200, 106, 16, out, BONE);
      for (let i = 0; i < Math.floor(out / 3); i += 1) R(c, 202, 107 + i * 3, 12 - (i % 3) * 3, 1, '#7d6a6a');
      lamp(c, 220, 75, on(2), t);
      flow(c, [[224, 112], [258, 112], [258, 90]], t, BONE, on(2) ? 40 : 13, 12, 3);

      /* four dashboards */
      const show = on(3);
      R(c, 294, 104, 5, 21, INK);
      const pane = (x, y, color) => box(c, x, y, 36, 26, '#100b0d', color);
      pane(258, 44, '#f0b765');
      weatherIcon(c, 276, 57, 'sun', show ? t * 3 : t);
      pane(298, 44, '#7fa6d8');
      for (let i = 0; i < 6; i += 1) R(c, 301, 48 + i * 3, 6 + hash(i + Math.floor(t * (show ? 1.5 : 0.3))) * 22, 1, i % 3 ? '#7f8fa8' : BONE);
      pane(258, 74, '#a7cfa4');
      for (let i = 0; i < 8; i += 1) {
        const v = 3 + hash(i + 40) * 12 + Math.sin(t * (show ? 4 : 1) + i) * 3;
        R(c, 262 + i * 4, 97 - v, 3, v, i % 3 ? '#a7cfa4' : '#eac087');
      }
      pane(298, 74, '#ff5a4a');
      for (let i = 0; i < 32; i += 1) {
        const p = ((i + t * (show ? 26 : 9)) % 32) / 32;
        const y = p > 0.4 && p < 0.5 ? -8 : p >= 0.5 && p < 0.58 ? 5 : 0;
        R(c, 300 + i, 88 + y, 1, 2, '#ff5a4a');
      }
      sign(c, 'TODAY', 296, 28, '#f0b765');
      s.actor.draw(c, t, s.pointer);
    }
  };

  /* ---------- the road between projects ---------- */

  PX.road = {
    height: 66,
    light: { color: '#ff7a52', side: -1 },
    paint(c, s) {
      const { from, to } = s.canvas.dataset;
      const [top, floor] = [PX.grounds[from], PX.grounds[to]];
      /* already themed colours: written past the theme on purpose */
      const sheet = document.createElement('canvas');
      sheet.width = s.vw * PX.D;
      sheet.height = s.vh * PX.D;
      const under = sheet.getContext('2d');
      under.scale(PX.D, PX.D);
      plane(under, 0, 0, s.vw, s.vh, (x, y, ix, iy) => (y < 6 || (y < 30 && PX.bayer(ix, iy) > (y - 6) / 24) ? top : floor));
      c.drawImage(sheet, s.L, 0, s.vw, s.vh);
      const seed = from.length * 7 + to.length;
      skyline(c, s.L, s.Rt, 58, 44, { wall: '#15121c', edge: '#262032', hot: '#5a4238', cold: '#2c4a50' }, seed + 30);
      skyline(c, s.L, s.Rt, 58, 30, { wall: '#1f1a28', edge: '#3d3250', hot: '#eac087', cold: '#5fb3b5' }, seed);
      for (let x = s.L + 30 + hash(seed) * 50, n = 0; x < s.Rt - 110; x += 170, n += 1) kana(c, x, 9, ['#e59ac0', '#5fb3b5', '#ab9cf5'][(n + seed) % 3]);
      R(c, s.L, 57, s.vw, 2, INK);
      R(c, s.L, 58, s.vw, 1, '#8a5a4c');
      for (let x = s.L; x < s.Rt; x += 14) R(c, x, 62, 7, 1, '#6b4a44');
    },
    draw(c, s, t) {
      const name = s.canvas.dataset.name;
      traffic(c, s.L, s.Rt, 6, t, 8, ['#ff5a4a', '#5fb3b5', '#eac087']);
      const x = s.vw - textWidth(name) / 2 - 16;
      R(c, x - 1, 26, 3, 32, INK);
      sign(c, name, x, 16, t % 5 > 0.16 ? LED.face : '#6a2320');
      text(c, '>', x + textWidth(name) / 2 + 7, 18, LED.face);

      /* He is wherever the scroll has taken him. */
      const box_ = s.canvas.getBoundingClientRect();
      const k = Math.max(0, Math.min(1, 1.18 - (box_.top + box_.height / 2) / window.innerHeight * 1.2));
      const goal = -20 + k * (s.vw + 10 - textWidth(name));
      if (s.runX === undefined || PX.reduced.matches || PX.paused) s.runX = goal;
      const step = (goal - s.runX) * 0.2;
      s.runX += step;
      s.stride = ((s.stride || 0) + Math.abs(step) / 34) % 1;
      if (Math.abs(step) > 0.25) s.facing = step < 0;
      const fast = Math.abs(step) > 1.1;
      PX.drawFigure(c, s.runX, 60, Math.abs(step) < 0.25 ? poses.stand(t) : fast ? poses.run(s.stride) : poses.walk(s.stride), 'everyday', s.facing);
    }
  };

  Object.assign(PX.work, { pulso, auto });
})();
