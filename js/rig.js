'use strict';

/* Pixel character rig: a hand drawn head on a jointed body, posed with
   two-bone IK and rasterised pixel by pixel. Poses use scene units, origin at
   the ground between the feet, y grows downwards. Every unit is D pixels. */
(() => {
  const PX = (window.PX = window.PX || {});

  const D = 2;
  const W = 140;
  const H = 112;
  const OX = 70;
  const OY = 94;
  const FW = W * D;
  const FH = H * D;
  const LEG = [11.4, 11.2];
  const ARM = [9.2, 8.6];
  const SPINE = 16.6;

  const cache = new Map();
  function rgb(hex) {
    let value = cache.get(hex);
    if (value === undefined) {
      const n = parseInt(hex.slice(1), 16);
      value = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache.set(hex, value);
    }
    return value;
  }

  const INK = '#0c090d';
  /* Ordered dither: how early each pixel of a 4 x 4 cell gives way to the next tone. */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
  const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

  /* Three quarter view, drawn from his photos.
     k h g i hair from dark to lit, d S s l L skin from shadow to light,
     b brow, w e eye, m M mouth, j shaved beard. */
  const HEAD = [
    '.........hgggghh.....',
    '......hhgiiggihgghh..',
    '....hhgiggghiiggihgh.',
    '...hgiigghhgiigghhgih',
    '..hggigghkhgigghkhggh',
    '..hgighhkhggihhkhhghh',
    '..hgghhkhhgihhkkhhghk',
    '..khhhkkhggihkkhkhhkk',
    '..khhkkkhgihkSkkkhkk.',
    '..kkhkkSkhhkSssskkkk.',
    '..kkkkSsskkSsssslSkk.',
    '..kkkSssssssssssllSk.',
    '.ddkkSsbbbbbbssllbbb.',
    'dSSkkSsSSSSSbsSllSSs.',
    'dSdSkSsSweewSsSlLwe..',
    'dSSSkSssssssssSlLsss.',
    '.dSSSsslllssssSlLsls.',
    '..dSSsslllssssSlLlls.',
    '....SsssssssssSllLss.',
    '....SSssssssssSdSds..',
    '....SSssssssssssSss..',
    '.....SSsssssmssssmm..',
    '.....SSjsssssmmmmm...',
    '......SSjjssssMMMs...',
    '......dSSjjsssSSsl...',
    '.......dSSjjjsssll...',
    '........ddSSjjjss....'
  ];
  const HEAD_W = 21;
  const HEAD_H = HEAD.length;
  /* first column and width of the near and the far eye */
  const EYES = [[8, 4], [17, 2]];
  const EYE_ROW = 14;
  const MOUTH_ROW = 22;

  /* Cloth and skin come as four tones, from shadow to light, plus an outline.
     A fifth tone is the shine of leather. */
  const material = (line, ...tones) => ({
    line: rgb(line),
    tones,
    near: tones.map(rgb),
    far: [tones[0], tones[0], tones[1], tones[2]].map(rgb)
  });
  const skin = material('#2b1712', '#74432f', '#a66b4d', '#cd9570', '#e8b992');
  const leather = material('#120905', '#2b180f', '#4a2a1a', '#6c4027', '#8c5838', '#ab7850');
  const jeans = material('#0b0d16', '#181d31', '#262f4b', '#374468', '#566690');
  const brass = material('#1d140b', '#7d6238', '#a88850', '#d0b276', '#f0dca8');
  /* Old leather: paler where it has been rubbed. */
  const worn = (u, v) => (Math.sin(u * 2.3 + v * 1.1) + Math.sin(u * 0.9 - v * 2.7) > 1.25 ? 0.28 : 0);
  const base = {
    skin,
    hair: ['#1a1111', '#33221e', '#4c342b', '#6d4d3e'],
    beard: '#b57f60',
    shine: '#f7d6b6',
    shoe: material('#0f0a08', '#2a1b14', '#432c20', '#62422f', '#8d6447'),
    sole: '#17110f',
    bare: false,
    sleeve: 1
  };

  /* top(u, v): u runs 0 (hip) to SPINE (neck), v is negative at the back.
     Gives the material, or [material, how much lighter]. */
  const gi = (cloth, lapel, belt, tip, shirt) => (u, v) => {
    if (u > 1.6 && u < 3.8) return Math.abs(v - 2.2) < 0.9 ? tip : belt;
    if (u > 8 && Math.abs(v - (1 + (15 - u) * 0.1)) < (u - 8) * 0.17) return shirt;
    if (u > 3.8 && Math.abs(v - 1.9 + (15 - u) * 0.16) < 1.1) return lapel;
    return cloth;
  };
  const white = material('#3a353c', '#8f8990', '#bcb5b8', '#ddd7d5', '#f4efea');
  const whiteLapel = material('#3a353c', '#7f7981', '#a69fa4', '#c9c2c3', '#e2dcd9');
  const blue = material('#0d1526', '#1b2f55', '#28457a', '#3a5f9e', '#5f86c2');
  const blueLapel = material('#0d1526', '#22396a', '#34558f', '#4a72b0', '#74a0d6');
  const purple = material('#1c0f33', '#3d2270', '#5a34a0', '#7a4ac8', '#a378ea');
  const shirt = material('#0b090c', '#121014', '#19161b', '#231f26', '#322d36');
  const wind = material('#1b0c1a', '#3a1a35', '#54264c', '#733768', '#99538b');

  const outfits = {
    /* Brown leather trucker jacket, worn open over a black T-shirt, and jeans. */
    everyday: {
      ...base,
      glasses: true,
      arm: leather,
      leg: jeans,
      cuff: true,
      top(u, v) {
        const open = 1.3 - (u - 2) * 0.03;
        /* waistband, then the T-shirt between the two fronts */
        if (v > open && v < 4 && u < 14.8) return shirt;
        if (u < 1.6) return [leather, u > 1.1 ? -0.9 : -0.15];
        /* folded collar, with its shadow on the yoke */
        if (u > 14.8) return v > 0.2 && v < 3.2 ? shirt : [leather, -0.1];
        if (u > 12.6 && v > open - 2.6 - (u - 12.6) * 0.5) return [leather, 0.1];
        if (u > 12.1 && v > open - 2.9) return [leather, -0.9];
        /* button placket */
        if (v > open - 0.9) return Math.abs(((u + 0.6) % 2.8) - 1.4) < 0.28 && v < open - 0.3 ? brass : [leather, 0];
        if (v > open - 1.3) return [leather, -0.6];
        /* chest pocket under the yoke seam: pointed flap and a button */
        if (Math.abs(u - 11.6) < 0.28 && v < 0) return [leather, -0.9];
        const across = v + 2;
        if (Math.abs(across) < 1.5) {
          const flap = 9.4 + Math.abs(across) * 0.45;
          if (Math.abs(u - flap) < 0.28) return Math.abs(across) < 0.3 ? brass : [leather, -0.9];
          if (u > flap && u < 11.3) return [leather, 0.3];
        }
        /* the two seams that run down from the pocket */
        if (u < 9 && Math.abs(Math.abs(across) - 0.5 - u * 0.09) < 0.26) return [leather, -0.55];
        return [leather, worn(u, v)];
      }
    },
    tee: {
      ...base,
      glasses: true,
      arm: shirt,
      sleeve: 0.55,
      leg: jeans,
      top: () => shirt
    },
    gi: { ...base, bare: true, arm: white, leg: white, top: gi(white, whiteLapel, purple, shirt, shirt) },
    partner: {
      ...base,
      bare: true,
      skin: material('#26130c', '#6d3f2a', '#955d40', '#b97f5b', '#d6a27b'),
      hair: ['#2f1c10', '#4e3019', '#6b4524', '#8d6236'],
      beard: '#6b4524',
      shine: '#e3b48e',
      full: true,
      arm: blue,
      leg: blue,
      top: gi(blue, blueLapel, material('#0d1526', '#2a4a80', '#4470ae', '#6a9ad2', '#97c0ec'), shirt, white)
    },
    trail: {
      ...base,
      glasses: true,
      shoe: material('#120d0a', '#33261d', '#4c3a2d', '#6a5340', '#8a7058'),
      sole: '#221a14',
      arm: wind,
      leg: material('#140b13', '#241520', '#35202f', '#482d41', '#614058'),
      shorts: true,
      pack: true,
      top: (u, v) => (u > 14.6 ? [wind, 0.5] : Math.abs(v - 1.4) < 0.3 ? [wind, -0.8] : wind)
    }
  };

  const data = new Uint32Array(FW * FH);
  const outline = new Uint8Array(FW * FH);
  const image = new ImageData(new Uint8ClampedArray(data.buffer), FW, FH);
  /* Direction the light comes from, in sprite space. */
  let lightX = 0.75;
  const LIGHT_Y = -0.66;

  /* The part of the sprite in use; the rest is empty and can be skipped. */
  let area = [FW, FH, -1, -1];
  function claim(x0, y0, x1, y1) {
    const box = [Math.max(0, x0), Math.max(0, y0), Math.min(FW - 1, Math.floor(x1)), Math.min(FH - 1, Math.floor(y1))];
    area = [Math.min(area[0], box[0]), Math.min(area[1], box[1]), Math.max(area[2], box[2]), Math.max(area[3], box[3])];
    return box;
  }

  /* Tone for a surface that faces the light by v, from -1 to 1. */
  function tone(tones, v, x, y) {
    const k = v + (bayer(x, y) - 0.5) * (tones[4] ? 0.1 : 0.34);
    return tones[k > 0.84 && tones[4] ? 4 : k > 0.62 ? 3 : k > 0.02 ? 2 : k > -0.55 ? 1 : 0];
  }

  /* A tapered, round limb. paint(t, side) may swap the material or shift the light. */
  function limb(ax, ay, bx, by, ra, rb, cloth, far, paint) {
    ax *= D; ay *= D; bx *= D; by *= D; ra *= D; rb *= D;
    const dx = bx - ax;
    const dy = by - ay;
    const len = dx * dx + dy * dy || 1;
    const long = Math.sqrt(len);
    const pad = Math.max(ra, rb) + 2;
    const [x0, y0, x1, y1] = claim(Math.floor(Math.min(ax, bx) - pad), Math.floor(Math.min(ay, by) - pad), Math.max(ax, bx) + pad, Math.max(ay, by) + pad);
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len));
        const ex = x - ax - dx * t;
        const ey = y - ay - dy * t;
        const r = ra + (rb - ra) * t;
        const d = ex * ex + ey * ey;
        if (d > (r + 1) * (r + 1)) continue;
        /* the last pixel all around is outline */
        const edge = d > r * r;
        let used = cloth;
        let lift = 0;
        let flat = 0;
        if (paint) {
          const got = paint(t, (dx * ey - dy * ex) / long / r);
          if (Array.isArray(got)) {
            used = got[0];
            lift = got[1];
          } else if (typeof got === 'string') flat = rgb(got);
          else if (got) used = got;
        }
        const i = y * FW + x;
        outline[i] = edge ? 1 : 0;
        data[i] = edge ? used.line : flat || tone(far ? used.far : used.near, (ex * lightX + ey * LIGHT_Y) / r + 0.12 + lift, x, y);
      }
    }
  }

  function joint(ax, ay, tx, ty, [l1, l2], bend) {
    let dx = tx - ax;
    let dy = ty - ay;
    let d = Math.hypot(dx, dy) || 0.01;
    const reach = l1 + l2 - 0.1;
    if (d > reach) {
      dx *= reach / d;
      dy *= reach / d;
      d = reach;
    }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * bend;
    return [ax + (dx * a) / d + (dy * h) / d, ay + (dy * a) / d - (dx * h) / d, ax + dx, ay + dy];
  }

  /* Creases gather where the cloth bends. */
  const creased = (cloth, at) => (t, side) => [cloth, Math.abs(t - at) < 0.05 && side < 0.3 ? -0.7 : Math.abs(t - at + 0.14) < 0.035 && side > -0.2 ? -0.45 : 0];

  function foot(fx, fy, toe, outfit, far) {
    const a = (toe * Math.PI) / 180;
    const [cx, cy] = [Math.cos(a), Math.sin(a)];
    const at = (along, down) => [fx + cx * along - cy * down, fy + cy * along + cx * down];
    const [hx, hy] = at(-0.7, 0.45);
    const [tx, ty] = at(3.9, 0.95);
    if (outfit.bare) {
      limb(hx, hy, tx, ty, 1.5, 0.95, outfit.skin, far, (t, side) => [outfit.skin, t > 0.86 && side < 0 ? 0.3 : 0]);
      return;
    }
    limb(hx, hy, tx, ty, 1.55, 1.1, outfit.shoe, far, (t, side) => (side > 0.52 ? outfit.sole : [outfit.shoe, t > 0.3 && t < 0.62 && side < -0.45 ? -0.7 : 0]));
  }

  function leg(hx, hy, goal, bend, outfit, far, toe = 0, scale = 1) {
    const [kx, ky, fx, fy] = joint(hx, hy, goal[0] + OX, goal[1] + OY - 2, [LEG[0] * scale, LEG[1] * scale], bend);
    const shin = outfit.shorts ? outfit.skin : outfit.leg;
    foot(fx, fy, toe, outfit, far);
    limb(kx, ky, fx, fy, outfit.shorts ? 1.9 : 2.15, outfit.shorts ? 1.25 : outfit.bare ? 2 : 1.7, shin, far, (t) =>
      outfit.bare && t > 0.88 ? outfit.skin : outfit.shorts ? (t > 0.8 ? white : shin) : creased(shin, 0.86)(t, 0)
    );
    limb(hx, hy, kx, ky, 2.9, outfit.shorts ? 2.5 : 2.2, outfit.leg, far, creased(outfit.leg, 0.9));
  }

  /* Elbows fold down and back; bend -1 folds them the other way. */
  function arm(sx, sy, hand, bend, outfit, far) {
    const [ex, ey, hx, hy] = joint(sx, sy, hand[0], hand[1], ARM, -bend);
    const short = outfit.sleeve < 1;
    limb(hx, hy, hx + (hx - ex) * 0.17, hy + (hy - ey) * 0.17, 1.5, 1.15, outfit.skin, far);
    limb(ex, ey, hx, hy, short ? 1.65 : 1.75, short ? 1.15 : 1.4, short ? outfit.skin : outfit.arm, far, short ? null : (t) => [outfit.arm, outfit.cuff && t > 0.84 && t < 0.92 ? -0.8 : Math.abs(t - 0.14) < 0.05 ? -0.4 : 0]);
    limb(sx, sy, ex, ey, 2.15, 1.75, outfit.arm, far, short ? (t) => (t > 0.72 ? outfit.skin : t > 0.66 ? [outfit.arm, -0.8] : null) : creased(outfit.arm, 0.88));
  }

  /* Arms crossed on the chest: one forearm over the other, the far hand on the
     near arm and the near hand hidden under the far one. */
  function foldArms(sx, sy, lift, outfit) {
    const at = (x, y) => [sx + x, sy + y - lift];
    const part = (a, b, ra, rb, far, paint) => limb(...at(...a), ...at(...b), ra, rb, outfit.arm, far, paint);
    part([3, 0.8], [6, 7.6], 2, 1.7, false, () => [outfit.arm, -0.4]);
    part([-1.6, 8.8], [4.6, 8.2], 1.8, 1.6, false);
    part([-2.4, 0.2], [-2, 8.4], 2.2, 1.85, false, creased(outfit.arm, 0.86));
    limb(...at(0.2, 5.3), ...at(-1.7, 4.6), 1.25, 1, outfit.skin, false);
    part([6.1, 7.4], [1, 5.5], 1.75, 1.5, false, (t) => [outfit.arm, t > 0.86 ? -0.8 : 0]);
  }

  function torso(hx, hy, nx, ny, outfit) {
    const dx = (nx - hx) / SPINE;
    const dy = (ny - hy) / SPINE;
    /* hips, waist, chest and the slope of the shoulders */
    const width = (u) => (u > 13.6 ? 5 - (u - 13.6) * 0.95 : u > 5 ? 3.75 + Math.sin(((u - 5) / 8.6) * 1.57) * 1.25 : 3.95 - Math.sin((Math.max(0, u) / 5) * 3.14) * 0.22);
    const pad = 9 * D;
    const [x0, y0, x1, y1] = claim(Math.floor(Math.min(hx, nx) * D - pad), Math.floor(Math.min(hy, ny) * D - pad), Math.max(hx, nx) * D + pad, Math.max(hy, ny) * D + pad);
    const over = 1 / D;
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const px = x / D - hx;
        const py = y / D - hy;
        const u = px * dx + py * dy;
        if (u < -1.8 - over || u > SPINE + over) continue;
        const v = -px * dy + py * dx;
        const w = width(Math.min(SPINE, u));
        if (Math.abs(v) > w + over) continue;
        const got = outfit.top(u, v);
        const cloth = Array.isArray(got) ? got[0] : got;
        const i = y * FW + x;
        if (u < -1.8 || u > SPINE || Math.abs(v) > w) {
          data[i] = cloth.line;
          outline[i] = 1;
          continue;
        }
        /* round chest: the normal follows v, the shoulders face up */
        const lift = Array.isArray(got) ? got[1] : 0;
        const across = v / w;
        const nX = -dy * across + dx * Math.max(0, (u - 11) / 6);
        const nY = dx * across + dy * Math.max(0, (u - 11) / 6);
        const fold = u > 2 && u < 9 && Math.sin(u * 1.5 + v * 0.9) > 0.86 ? -0.4 : 0;
        data[i] = tone(cloth.near, nX * lightX + nY * LIGHT_Y + 0.08 + lift + fold, x, y);
        outline[i] = 0;
      }
    }
  }

  function head(cx, cy, pose, outfit) {
    const [S, s2, s, l] = outfit.skin.tones;
    const colors = {
      k: outfit.hair[0], h: outfit.hair[1], g: outfit.hair[2], i: outfit.hair[3],
      d: S, S: s2, s, l, L: outfit.shine, b: outfit.hair[0], w: '#d9cdc6', e: '#1f1310', m: '#74372f', M: '#bb6a5c', j: outfit.beard
    };
    const tipped = Math.abs(pose.lean || 0) > 66 ? Math.sign(pose.lean) * 90 : 0;
    const turn = (((pose.headTurn === undefined ? tipped : pose.headTurn) / 90) % 4 + 4) % 4;
    const mirror = pose.headFlip ? -1 : 1;
    const fx = Math.round(cx * D);
    const fy = Math.round(cy * D);
    claim(fx - HEAD_H, fy - HEAD_H, fx + HEAD_H, fy + HEAD_H);
    const plot = (x, y, color, edge = 0) => {
      let px = (x - (HEAD_W - 1) / 2) * mirror;
      let py = y - (HEAD_H - 1) / 2;
      for (let i = 0; i < turn; i += 1) [px, py] = [-py, px];
      px = Math.floor(fx + px);
      py = Math.floor(fy + py);
      if (px < 0 || py < 0 || px >= FW || py >= FH) return;
      data[py * FW + px] = typeof color === 'string' ? rgb(color) : color;
      outline[py * FW + px] = edge;
    };
    const each = (visit) => {
      for (let y = 0; y < HEAD_H; y += 1) for (let x = 0; x < HEAD_W; x += 1) if (HEAD[y][x] !== '.') visit(x, y, HEAD[y][x]);
    };
    each((x, y, key) => {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(x + ax, y + ay, 'khgi'.includes(key) ? '#0d0808' : outfit.skin.line, 1);
    });
    each((x, y, key) => plot(x, y, colors[key], 0));

    const [lookX, lookY] = pose.look || [0, 0];
    for (const [x, wide] of EYES) {
      const iris = wide > 2 ? 2 : 1;
      const at = lookX < 0 ? 0 : lookX > 0 ? wide - iris : Math.round((wide - iris) / 2);
      for (let i = 0; i < wide; i += 1) plot(x + i, EYE_ROW, pose.blink ? s2 : i >= at && i < at + iris ? colors.e : lookY > 0 ? s2 : colors.w);
    }
    if (outfit.glasses) {
      /* thin round metal frames with a gilded bridge, over open lenses */
      const [rim, lit] = ['#3b3d48', '#9aa1ab'];
      for (const [from, to] of [[7, 12], [17, 18]]) {
        for (let x = from; x <= to; x += 1) {
          plot(x, 13, rim);
          plot(x, 17, rim);
        }
        for (let y = 14; y < 17; y += 1) {
          plot(from - 1, y, rim);
          plot(to + 1, y, rim);
        }
        plot(from, 17, lit);
        plot(to, 13, lit);
      }
      plot(14, 14, '#c39a5c');
      plot(15, 14, '#c39a5c');
      for (let x = 3; x < 6; x += 1) plot(x, 14, x > 4 ? lit : rim);
    }
    if (outfit.full) {
      for (let y = 18; y < HEAD_H; y += 1) for (let x = 4; x < 18; x += 1) if (HEAD[y][x] !== '.' && !'mM'.includes(HEAD[y][x]) && (y > 23 || y === 20 || x < 8 || (y > 18 && x < 11))) plot(x, y, (x + y) % 3 ? outfit.hair[1] : outfit.hair[2]);
    }
    if (pose.mouth === 'open') {
      for (let x = 11; x < 15; x += 1) plot(x, MOUTH_ROW, '#efe6df');
      for (let x = 12; x < 14; x += 1) plot(x, MOUTH_ROW + 1, colors.m);
    } else if (pose.mouth === 'grit') for (let x = 10; x < 16; x += 1) plot(x, MOUTH_ROW, x > 11 && x < 15 ? '#a88d82' : colors.m);
  }

  const sprite = document.createElement('canvas');
  sprite.width = FW;
  sprite.height = FH;
  const spriteContext = sprite.getContext('2d');

  /* The sprite is only worked out again when the figure changes. */
  let drawn = '';
  function drawFigure(ctx, x, y, pose, outfitName, flip) {
    const key = JSON.stringify([pose, outfitName, Boolean(flip), PX.light]);
    if (key !== drawn) {
      drawn = key;
      const [l, t, r, b] = area;
      data.fill(0, t * FW, (b + 1) * FW);
      outline.fill(0, t * FW, (b + 1) * FW);
      area = [FW, FH, -1, -1];
      lightX = 0.75 * (PX.light.side || 1) * (flip ? -1 : 1);
      build(pose, outfits[outfitName]);
      lightEdge(flip);
      /* the old picture has to go too */
      if (r >= l) spriteContext.clearRect(l, t, r - l + 1, b - t + 1);
      spriteContext.putImageData(image, 0, 0, area[0], area[1], area[2] - area[0] + 1, area[3] - area[1] + 1);
    }
    const [l, t, r, b] = area;
    const w = r - l + 1;
    const h = b - t + 1;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x * D) / D, Math.round(y * D) / D);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(sprite, l, t, w, h, l / D - OX, t / D - OY, w / D, h / D);
    ctx.restore();
  }

  /* pose: hip [x,y], lean (deg, forward positive), legN/legF feet [x,y],
     armN/armF hands relative to the shoulder (or absolute with handsAbs). */
  function build(pose, outfit) {
    const hx = OX + pose.hip[0];
    const hy = OY + pose.hip[1];
    const lean = ((pose.lean || 0) * Math.PI) / 180;
    const nx = hx + Math.sin(lean) * SPINE;
    const ny = hy - Math.cos(lean) * SPINE;
    const sx = hx + Math.sin(lean) * (SPINE - 3);
    const sy = hy - Math.cos(lean) * (SPINE - 3);
    const sideX = Math.cos(lean);
    const sideY = Math.sin(lean);
    const hand = (value) =>
      pose.handsAbs ? [OX + value[0], OY + value[1]] : [sx + value[0], sy + value[1]];

    if (pose.nearOnly) {
      if (pose.shin) {
        /* shin laid across something in front of the far leg: knee, ankle */
        const [ax, ay, bx, by] = [OX + pose.shin[0], OY + pose.shin[1], OX + pose.shin[2], OY + pose.shin[3]];
        limb(bx, by, bx + 2.4, by + 0.4, 1.5, 1.1, outfit.skin, true);
        limb(ax, ay, bx, by, 2.4, 1.9, outfit.leg, true);
      }
      leg(hx - sideX * 1.2, hy - sideY * 1.2, pose.legN, pose.kneeN || 1, outfit, false, pose.toeN, pose.legScale);
      arm(sx - sideX * 2, sy - sideY * 2, hand(pose.armN), pose.bendN || 1, outfit, false);
      return;
    }
    if (pose.armF) arm(sx + sideX * 2.2, sy + sideY * 2.2, hand(pose.armF), pose.bendF || 1, outfit, true);
    if (outfit.pack) {
      const cloth = material('#1d140b', '#5b3d1c', '#83592a', '#ab7a3c', '#cf9d59');
      const px = hx + Math.sin(lean) * 9.4 - sideX * 6.2;
      const py = hy - Math.cos(lean) * 9.4 - sideY * 6.2;
      limb(px - 2, py - 7.6, px + 3, py - 7.8, 1.5, 1.5, material('#11160d', '#2c3824', '#3f5033', '#586c47', '#788d62'), false);
      limb(px, py - 4, px, py + 3.4, 3.9, 4.2, cloth, false, (t) => [cloth, Math.abs(t - 0.36) < 0.05 ? -0.9 : 0]);
      limb(px - 2.6, py + 0.6, px - 2.4, py + 2.8, 1.5, 1.6, material('#0c1f22', '#1f4b52', '#2f6b74', '#469099', '#6ab4bb'), false);
    }
    leg(hx + sideX * 1.3, hy + sideY * 1.3, pose.legF, pose.kneeF || 1, outfit, true, pose.toeF, pose.legScale);
    const near = () => leg(hx - sideX * 1.2, hy - sideY * 1.2, pose.legN, pose.kneeN || 1, outfit, false, pose.toeN, pose.legScale);
    if (!pose.legOver) near();
    const tilt = pose.headShift || [0, 0];
    const upX = Math.sin(lean);
    const upY = -Math.cos(lean);
    /* neck, in the shadow of the jaw */
    limb(nx - upX, ny - upY, nx + upX * 2.4 + 0.5 + tilt[0] * 0.5, ny + upY * 2.4, 2.45, 2.2, outfit.skin, false, () => [outfit.skin, -0.55]);
    torso(hx, hy, nx, ny, outfit);
    if (pose.legOver) near();
    head(nx + upX * 7.2 + 1.1 + tilt[0], ny + upY * 7.2 + tilt[1], pose, outfit);
    if (pose.folded) foldArms(sx, sy, pose.folded, outfit);
    if (pose.armFront) arm(sx + sideX * 2.2, sy + sideY * 2.2, hand(pose.armFront), pose.bendF || 1, outfit, true);
    if (pose.armN) arm(sx - sideX * 2.1, sy - sideY * 2.1, hand(pose.armN), pose.bendN || 1, outfit, false);
  }

  /* The outline facing the light turns into a lit edge. */
  function lightEdge(flip) {
    const side = (PX.light.side || 1) * (flip ? -1 : 1);
    const lit = rgb(PX.light.color);
    for (let y = Math.max(1, area[1]); y <= Math.min(FH - 2, area[3]); y += 1) {
      for (let x = Math.max(1, area[0]); x <= Math.min(FW - 2, area[2]); x += 1) {
        const i = y * FW + x;
        if (outline[i] && data[i + side] === 0 && (data[i - side] !== 0 || data[i + FW] !== 0)) data[i] = lit;
      }
    }
  }

  const TAU = Math.PI * 2;
  const blinkAt = (t) => t % 4.3 > 4.18;

  const poses = {
    stand(t) {
      const b = Math.sin(t * 1.7) > 0 ? 0 : 0.5;
      return { hip: [0, -24.3], legN: [-2.2, 0], legF: [2.6, 0], armN: [-0.6, 17 + b], armF: [2.6, 17 + b], headShift: [0, b], blink: blinkAt(t) };
    },
    /* A foot travels back while it carries weight and swings forward in the air. */
    walk(p) {
      const foot = (q) => [Math.cos(q * TAU) * 9, -Math.max(0, -Math.sin(q * TAU)) * 4.5];
      const toe = (q) => {
        const k = ((q % 1) + 1) % 1;
        return k > 0.5 && k < 0.72 ? 38 : k > 0.88 ? -16 : 0;
      };
      const s = Math.cos(p * TAU);
      return {
        hip: [0, -22.8 - Math.abs(Math.sin(p * TAU)) * 1],
        lean: 4,
        legN: foot(p),
        legF: foot(p + 0.5),
        toeN: toe(p),
        toeF: toe(p + 0.5),
        armN: [-s * 7, 15.5],
        armF: [s * 7, 15.5]
      };
    },
    run(p) {
      const foot = (q) => [Math.cos(q * TAU) * 13 - 1, -Math.max(0, -Math.sin(q * TAU)) * 10];
      const toe = (q) => ((((q % 1) + 1) % 1) > 0.5 ? 40 : 0);
      const s = Math.cos(p * TAU);
      const air = Math.abs(Math.sin(p * TAU)) * 2.2;
      return { hip: [0, -20.6 - air], lean: 13, legN: foot(p), legF: foot(p + 0.5), toeN: toe(p), toeF: toe(p + 0.5), armN: [2 - s * 10, 7], armF: [5 + s * 9, 7] };
    },
    /* Back against a wall on the left, arms folded, one sole on the wall. */
    lean(t) {
      const b = Math.sin(t * 1.6) > 0 ? 0 : 0.5;
      return {
        hip: [0, -22.8],
        lean: -8,
        legF: [5, 0],
        legN: [-5.6, -9],
        toeN: 78,
        folded: 0.25 - b,
        headShift: [0.8, b],
        blink: blinkAt(t)
      };
    },
    wave(t) {
      return { hip: [0, -24.2], legN: [-2.6, 0], legF: [2.8, 0], armN: [-0.6, 17], armFront: [9 + Math.sin(t * 7) * 2, -10], blink: blinkAt(t) };
    },
    point(t, dy = -2) {
      return { hip: [0, -24], lean: 3, legN: [-3.6, 0], legF: [3.8, 0], armN: [-0.6, 17], armFront: [16.6, dy + 4 + (Math.sin(t * 3) > 0 ? 0.5 : 0)], blink: blinkAt(t) };
    },
    /* Both hands busy at something in front, waist high. */
    operate(t) {
      const a = Math.sin(t * 7);
      return { hip: [0, -23.6], lean: 6, legN: [-4.4, 0], legF: [4, 0], armF: [12, 12 + a * 1.5], armN: [12, 13 - a * 1.5], look: [1, 1], blink: blinkAt(t) };
    },
    lever(t) {
      const a = (Math.sin(t * 3) + 1) / 2;
      return { hip: [-1 - a * 1.6, -22.8 + a * 0.6], lean: 11 - a * 18, legN: [-6.4, 0], legF: [4.8, 0], armF: [14 - a * 2, 2 + a * 8], armN: [13 - a * 2, 3 + a * 8], blink: blinkAt(t) };
    },
    reach(t) {
      const a = Math.sin(t * 4) > 0 ? 0.6 : 0;
      return { hip: [0, -24.1], lean: 4, legN: [-2.8, 0], legF: [3.8, 0], armF: [10, -8 - a], armN: [8, -8 - a] };
    },
    /* Seated: elbows close to the ribs, forearms level with the keys. */
    type(t) {
      const a = Math.sin(t * 14) > 0 ? 0.5 : 0;
      const b = Math.sin(t * 11 + 1) > 0 ? 0.5 : 0;
      return { hip: [0, -14], lean: 5, legN: [10, 0], legF: [12.4, 0], armF: [12.4, 10 - a], armN: [11.4, 11 - b], blink: blinkAt(t) };
    },
    sit(t) {
      const s = Math.sin(t * 1.2) * 0.6;
      return { hip: [0, -3], lean: -7, legN: [11 + s, 14.5], legF: [12.4 - s, 14.5], toeN: 14, toeF: 14, armN: [-6.6, 13.6], armF: [-4, 13.6], legOver: true, blink: blinkAt(t) };
    },
    sitWave(t) {
      return { ...poses.sit(t), armF: null, armFront: [9 + Math.sin(t * 7) * 2, -10] };
    },
    hike(p) {
      const pose = poses.walk(p);
      const s = Math.cos(p * TAU);
      return { ...pose, lean: 9, armF: [7 + s * 4, 12], armN: [3 - s * 4, 13.4] };
    },
    drink(t) {
      return { hip: [0, -24.1], lean: -4, legN: [-3.6, 0], legF: [3.8, 0], armN: [-0.6, 17], armFront: [8, -4 - (Math.sin(t * 2) > 0 ? 0.5 : 0)], blink: true };
    }
  };

  const mix = (a, b, t) => a + (b - a) * t;
  const pair = (a, b, t) => (a && b ? [mix(a[0], b[0], t), mix(a[1], b[1], t)] : b || a);

  /* Blend two poses; discrete fields switch half way. */
  function blend(a, b, t) {
    const out = { ...(t < 0.5 ? a : b) };
    out.hip = pair(a.hip, b.hip, t);
    out.lean = mix(a.lean || 0, b.lean || 0, t);
    out.legScale = mix(a.legScale || 1, b.legScale || 1, t);
    for (const key of ['legN', 'legF', 'headShift']) if (a[key] || b[key]) out[key] = pair(a[key] || (key === 'headShift' ? [0, 0] : null), b[key] || (key === 'headShift' ? [0, 0] : null), t);
    const near = pair(a.armN, b.armN, t);
    if (near) out.armN = near;
    const farA = a.armF || a.armFront;
    const farB = b.armF || b.armFront;
    const slot = out.armFront ? 'armFront' : 'armF';
    out[slot] = pair(farA, farB, t);
    return out;
  }

  PX.light = { color: '#d9604a', side: 1 };
  PX.INK = INK;
  PX.D = D;
  PX.rgb = rgb;
  PX.bayer = bayer;
  PX.outfits = outfits;
  PX.poses = poses;
  PX.blend = blend;
  PX.mix = mix;
  PX.drawFigure = drawFigure;
})();
