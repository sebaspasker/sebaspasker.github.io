'use strict';

/* Six themes, named after the ones on his own desktop. Scenes are drawn in the
   colours of the first one, and tone() moves each colour to the active theme. */
(() => {
  const PX = window.PX;

  /* hue and tint colour the greys. warm is where reds and oranges go. */
  const THEMES = {
    dragon: {},
    noche: { hue: 258, tint: 0.022, warm: 252 },
    neon: { hue: 288, tint: 0.03, warm: 345, boost: 1.2 },
    papel: {
      light: true, hue: 70, tint: 0.012, warm: 32, led: ['#ff4b3a', '#ffb09a', '#5a1a17', '#c22529'],
      cove: {
        sky: ['#efe4d0', '#f0e2cb', '#f1dec3', '#f0d6b8', '#ebc6a5', '#e0a98a'],
        sea: ['#8fa39a', '#7d958f', '#6b8783', '#5d7a79'],
        cove: '#a9bfae', glint: '#f4ead8',
        rock: '#b08d6c', strata: '#c9a684', crack: '#7c5d48', scrub: '#5d6442', scrubLit: '#7f8758', rim: '#e8cfa9',
        shelf: '#c7a27e', shelfLit: '#e6cba4', shelfDark: '#a07c5f',
        tower: '#f7efe2', sand: '#e3c79c', wood: '#7a4f38', towerDark: '#b8a491', beam: '#fff3cf', bird: '#5a4339',
        cloud: '#d8bd9d', cloudLit: '#fff6e6', sun: '#c8372b'
      }
    },
    dia: {
      light: true, hue: 235, tint: 0.016, warm: 248, led: ['#35c8ff', '#b5ecff', '#0f3a52', '#1a8fc0'],
      cove: {
        sky: ['#5fb3e0', '#78c1e6', '#93cfec', '#afdcf0', '#c9e8f3', '#e0f2f5'],
        sea: ['#3f9ec0', '#2c87b2', '#1f71a1', '#195f8e'],
        cove: '#63d0c4', glint: '#e8fbff',
        rock: '#c99a63', strata: '#e0b77e', crack: '#8f6640', scrub: '#4d7040', scrubLit: '#74984f', rim: '#f3d9a4',
        shelf: '#dcb783', shelfLit: '#f4dcae', shelfDark: '#b58c5e',
        tower: '#ffffff', sand: '#f1dba9', wood: '#8a5a3a', towerDark: '#bcc9d0', beam: '#fff6cf', bird: '#ffffff',
        cloud: '#ffffff', cloudLit: '#d5ebf3', sun: '#fff3b0'
      }
    },
    arena: {
      light: true, hue: 78, tint: 0.024, warm: 48, led: ['#ffae2e', '#ffe0a0', '#53330a', '#c97a10'],
      cove: {
        sky: ['#f6c98a', '#f8cf8f', '#fad698', '#fbdda6', '#fbe4b8', '#fceccb'],
        sea: ['#6fa39b', '#5a918d', '#487f80', '#3c6f74'],
        cove: '#8cc4ae', glint: '#fff3d0',
        rock: '#b47a48', strata: '#d29a60', crack: '#7d4f2e', scrub: '#6a6534', scrubLit: '#938a48', rim: '#ffe0a0',
        shelf: '#d09a62', shelfLit: '#f3cf92', shelfDark: '#a3713f',
        tower: '#fff4df', sand: '#f0d29a', wood: '#7b4a2a', towerDark: '#c2a27d', beam: '#fff3c4', bird: '#7b4a2a',
        cloud: '#fff0cf', cloudLit: '#e9a866', sun: '#fff6d8'
      }
    }
  };

  /* Floor and accent of every section, as drawn in the first theme. */
  const GROUNDS = {
    gloria: ['#1b2a39', '#6cc4c6'],
    deepfish: ['#101817', '#ff8a5c'],
    pulso: ['#0e1219', '#8fb4ff'],
    rol: ['#0e1411', '#a7cfa4'],
    guide: ['#150d13', '#e59ac0'],
    auto: ['#17110f', '#f0b765'],
    dots: ['#0f0c17', '#ab9cf5'],
    about: ['#130d0f', '#ff5a4a'],
    bench: ['#0d1214', '#97ccca'],
    mat: ['#0f1826', '#b48af0'],
    trail: ['#12160f', '#ff9a6a'],
    den: ['#100c17', '#a7cfa4'],
    contact: ['#14111a', '#ff5a4a'],
    hero: ['#2c1c1b', '#ff5a4a']
  };

  /* ---------- colour maths: hex to OKLCH and back ---------- */

  const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const gamma = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  const channels = (hex) => [1, 3, 5].map((i) => linear(parseInt(hex.substr(i, 2), 16) / 255));

  function toLch(hex) {
    const [r, g, b] = channels(hex);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const z = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, z), ((Math.atan2(z, a) * 180) / Math.PI + 360) % 360];
  }

  function toHex(L, C, h) {
    const a = C * Math.cos((h * Math.PI) / 180);
    const b = C * Math.sin((h * Math.PI) / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ];
    if (C > 0.004 && rgb.some((v) => v < -0.0005 || v > 1.0005)) return toHex(L, C * 0.92, h);
    return `#${rgb.map((v) => Math.round(gamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('')}`;
  }

  const luminance = (hex) => {
    const [r, g, b] = channels(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [x, y] = [luminance(a), luminance(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };

  /* Push a colour away from its background until text in it can be read. */
  function readable(color, ground, ratio) {
    let [L, C, h] = toLch(color);
    const step = luminance(ground) > 0.18 ? -0.015 : 0.015;
    let out = color;
    while (contrast(out, ground) < ratio && L > 0.05 && L < 0.98) out = toHex((L += step), C, h);
    return out;
  }

  /* ---------- the active theme ---------- */

  let theme = THEMES.dragon;
  const cache = new Map();

  function shift(hex) {
    let [L, C, h] = toLch(hex);
    const warm = h < 72 || h > 340;
    if (C < 0.045) {
      h = theme.hue;
      C = Math.min(0.05, C * 0.5 + theme.tint * (L < 0.6 ? 1 : 0.5));
    } else if (warm) {
      h = theme.warm + ((h > 180 ? h - 360 : h) - 32) * 0.4;
      C *= theme.boost || 1;
    } else C *= theme.boost || 1;
    /* Light themes turn the room around: dark walls become pale ones. */
    if (theme.light) L = C < 0.05 || L < 0.45 ? 0.99 - L * 0.5 : L * 0.78;
    return toHex(L, C, (h + 360) % 360);
  }

  /* Landscapes cannot be turned around like a room: a sun must stay the
     brightest thing. In light themes they fade towards daylight instead. */
  const airy = new Map();
  const FLOORS = new Set(Object.values(GROUNDS).map(([floor]) => floor));
  let outside = false;
  function outdoors(paint) {
    outside = true;
    try {
      paint();
    } finally {
      outside = false;
    }
  }
  function daylight(hex) {
    const [L, C, h] = toLch(hex);
    /* greys turn into pale haze, colours keep more body */
    const body = 0.72 - Math.min(1, C / 0.09) * 0.2;
    return toHex(body + L * (1 - body), Math.max(C * 0.9, 0.022), h);
  }

  function tone(color) {
    if (!theme.hue || color[0] !== '#' || color === PX.INK) return color;
    const natural = outside && theme.light && !FLOORS.has(color);
    const known = natural ? airy : cache;
    let out = known.get(color);
    if (!out) known.set(color, (out = natural ? daylight(color) : shift(color)));
    return out;
  }

  /* Every fillStyle set on this context goes through the theme. */
  const native = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'fillStyle');
  function themed(context) {
    if (!Object.hasOwn(context, 'fillStyle')) {
      Object.defineProperty(context, 'fillStyle', {
        get: () => native.get.call(context),
        set: (value) => native.set.call(context, typeof value === 'string' ? tone(value) : value)
      });
    }
    return context;
  }

  /* The cove has its own daylight colours in light themes. */
  const cove = (palette) => {
    if (theme.cove) return theme.cove;
    return Object.fromEntries(Object.entries(palette).map(([key, value]) => [key, Array.isArray(value) ? value.map(tone) : tone(value)]));
  };

  function setTheme(name) {
    theme = THEMES[name];
    cache.clear();
    const root = document.documentElement;
    root.dataset.theme = name;
    PX.lightTheme = Boolean(theme.light);
    PX.led = theme.led;
    const page = getComputedStyle(root).getPropertyValue('--page').trim();
    const bright = getComputedStyle(root).getPropertyValue('--bright').trim();
    PX.grounds = {};
    for (const [key, [ground, accent]] of Object.entries(GROUNDS)) {
      const floor = theme.light && (key === 'hero' || key === 'contact') ? page : tone(ground);
      const lit = readable(tone(accent), floor, 4.6);
      PX.grounds[key] = floor;
      const node = key === 'hero' ? document.querySelector('.hero') : document.querySelector(`[data-ground="${key}"]`);
      if (!node) continue;
      node.style.setProperty('--ground', floor);
      node.style.setProperty('--accent', lit);
      node.style.setProperty('--accent-ink', contrast(lit, page) > contrast(lit, bright) ? page : bright);
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = page;
    for (const stage of PX.stages || []) {
      stage.repaint();
      if (!stage.stale) stage.draw();
    }
    if (PX.prepare) PX.prepare();
  }

  Object.assign(PX, { outdoors, tone, themed, cove, setTheme, grounds: {} });
})();
