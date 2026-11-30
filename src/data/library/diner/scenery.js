// The food pack's scenery kit (docs/library.md, "A background set"): background sets for the twelve food themes,
// drafted from a seed: skies for every hour, and layers far to near, each a row of shapes in the piece format that
// tiles sideways every `w` (640 by default: the Library tool's window is 640 x 360, a layer's `y` its baseline down
// that view, shapes up from it). Interiors are walls with real gaps for windows (the street and the sky show through
// them, so a diner's windows turn to night with the sky) and their lamps lit at dusk and night; street outsides are
// rows of shop fronts with their signs and windows lit at dusk and night. Full-width strips are flat (the same at both
// ends: the tiles meet without a seam), their light and shade drawn as shapes of their own. Pure functions of a
// seed, never Math.random.
import { seeded, r1, unionPts, DEG } from '../../../render/roompieces/nature.js';
import { rrect, rect, arc, box, oval, line, hard, shape, words, mixHex, hashStr, layerBench, sag, archTop, scallops, awning, MAT } from './kit.js';

export const VIEW = { w: 640, h: 360 };
export const HOURS = ['dawn', 'day', 'golden', 'dusk', 'night'];

// ---------- skies ----------
// Skies by mood, top to horizon: candy (pink and lilac), city (clear blues), garden (fresh and soft), warm (honey).
const SKIES = {
  candy: {
    dawn: [['#b4a4e4', '#f4b8d4', '#ffd8c4'], '#ffd0a8'],
    day: [['#86c4f2', '#c0e4fb', '#fff2e6'], '#fff4c8'],
    golden: [['#94aee4', '#ffc4a0', '#ffe2a8'], '#ffd27a'],
    dusk: [['#4e4490', '#c46ca4', '#ffa684'], '#ff9a7a'],
    night: [['#1e2152', '#36387a', '#5a4a8e'], '#fff4d8'],
  },
  city: {
    dawn: [['#a8b4e4', '#e8bcd8', '#ffdcc0'], '#ffd4a8'],
    day: [['#6cb4ee', '#aed8f8', '#eaf6ff'], '#fff6d0'],
    golden: [['#7ea4dc', '#f4bc98', '#ffdca0'], '#ffd27a'],
    dusk: [['#3e3c84', '#a8609c', '#f8986e'], '#ff9a6a'],
    night: [['#181c48', '#2c3270', '#4a4486'], '#fff2d4'],
  },
  garden: {
    dawn: [['#b8b4e8', '#f6c4d4', '#fff0d0'], '#ffe0b0'],
    day: [['#8cccf4', '#c8ecfc', '#f6fbe8'], '#fff8d0'],
    golden: [['#9cbce4', '#ffd0a4', '#fff0b4'], '#ffd88a'],
    dusk: [['#56509a', '#cc78a8', '#ffb488'], '#ffa080'],
    night: [['#1c2450', '#2e3c78', '#4c5288'], '#fff6dc'],
  },
  warm: {
    dawn: [['#b0a0dc', '#f8b8c4', '#ffdcb4'], '#ffd09a'],
    day: [['#7cbcee', '#bce0f8', '#fff4dc'], '#fff2c0'],
    golden: [['#8ea8dc', '#ffbc88', '#ffdc94'], '#ffcc70'],
    dusk: [['#463e86', '#be6494', '#ff9c6e'], '#ff9262'],
    night: [['#1c1e4c', '#343476', '#58468a'], '#fff2d0'],
  },
};
// The sky of a set: each hour's colours (top, middle, horizon), its sun (or the moon at night) where the hour has it.
export function skySet(kind = 'candy', o = {}) {
  const S = SKIES[kind] ?? SKIES.candy;
  const at = { dawn: [0.2, 0.66, 24], day: [0.74, 0.16, 20], golden: [0.84, 0.5, 26], dusk: [0.46, 0.78, 24], night: [0.78, 0.18, 12] };
  const out = {};
  for (const h of HOURS) {
    const [cols, disc] = S[h];
    const tint = o.tint?.[h];
    const stops = cols.map((c, i) => [[0, 0.55, 1][i], tint ? mixHex(c, tint, 0.18) : c]);
    const [x, y, r] = at[h];
    out[h] = { stops, ...(h === 'night' ? { moon: { x, y, r, c: disc }, stars: o.stars ?? 34 } : { sun: { x, y, r, c: disc } }), ...(h === 'dusk' ? { stars: Math.round((o.stars ?? 34) / 4) } : {}) };
  }
  return out;
}

// ---------- sets, families, effects ----------
export function bgSet({ theme, id, name, tags, sky, layers, fog = [], foreground = [], lights = {}, seasons = null, seed, hint }) {
  const out = { id: `${theme}_${id}_${seed}`, name, theme, tags, season: 'all', seed, family: id, w: VIEW.w, h: VIEW.h, hint, sky, layers, fog, foreground, lights };
  if (seasons && Object.keys(seasons).length) out.seasons = seasons;
  return out;
}
// A background family: draft(seed) gives a whole set.
export function bgFamily(theme, id, name, draw) {
  return { id, name, kind: 'background', draft: (seed) => draw(seed * 31 + hashStr(`${theme}/${id}`), seed) };
}
// A library effect (the studio's effect format plus the library's fields).
export function fxOf(theme, id, name, { cat, element, size = 'hit', loop = false, dur, tags = [], layers }) {
  return { id: `${theme}_${id}`, name, theme, tags: [...new Set([cat, element, ...tags].filter(Boolean))], cat, element, size, loop, dur, layers: layers.map((l, i) => ({ id: `l${i + 1}`, ...l })) };
}
// A layer: its shapes and where it sits (depth 0 far .. 1 near, scroll, baseline y down the view, tile width w).
export const layerOf = (id, name, depth, scroll, y, shapes, o = {}) => ({ id, name, depth, scroll, y, w: o.w ?? VIEW.w, main: o.main ?? 'stone', accent: o.accent ?? 'cream', ...(o.haze != null ? { haze: o.haze } : {}), ...(o.ink != null ? { ink: o.ink } : {}), shapes });
// The lamps a list of glows becomes at dusk (softer) and at night.
export function lampsBy(layerId, glows, { dusk = 0.6 } = {}) {
  const night = glows.map((g) => ({ layer: layerId, x: r1(g.x), y: r1(g.y), r: r1(g.r ?? 18), c: g.c ?? '#ffd890', k: g.k ?? 0.42 }));
  return { dusk: night.filter((_, i) => i % 3 !== 2).map((g) => ({ ...g, k: r1(g.k * dusk * 100) / 100 })), night };
}
// Every layer's lamps joined, hour by hour; the hour's own light (tint, its strength a) where a set says.
export function lightsOf(groups, own = {}) {
  const out = {};
  for (const h of HOURS) {
    const lamps = groups.flatMap((g) => g[h] ?? []);
    if (own[h]) out[h] = { ...own[h], lamps };
    else if (lamps.length) out[h] = lamps;
  }
  return out;
}

// (the nearest copy of x0 to x on a ring w wide)
const wrapD = (x, x0, w) => {
  let d = x - x0;
  d -= Math.round(d / w) * w;
  return d;
};
// Places across a tile `w` wide, `gap` apart at least, `n` of them (spread evenly with a little jitter).
export function spots(r, w, n, jitter = 0.25) {
  return Array.from({ length: n }, (_, i) => ((i + 0.5 + r.range(-jitter, jitter)) / n) * w);
}

// ---------- sky things ----------
// Soft round clouds in a band (flat, their shaded undersides drawn on, no ink).
export function clouds(seed, w, { n = 4, y = 0, scale = 1, ramp = 'cream', under = 'lavender', alpha = 0.95 } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let i = 0; i < n; i++) {
    const cx = ((i + r.range(0.15, 0.85)) / n) * w;
    const cy = y + r.range(-26, 26) * scale;
    const W = r.range(46, 86) * scale;
    const bumps = r.int(3, 5);
    const circles = [];
    for (let k = 0; k < bumps; k++) {
      const t = bumps === 1 ? 0.5 : k / (bumps - 1);
      const mid = 1 - Math.abs(t - 0.5) * 1.3;
      const rad = (W / bumps) * r.range(0.85, 1.05) * (0.75 + mid * 0.75);
      circles.push({ x: cx - W / 2 + t * W, y: cy - rad * r.range(0.35, 0.65), r: rad });
    }
    const c = add({ name: 'Cloud', type: 'path', pts: unionPts(circles, 40, cy + 2), ramp, tone: 0.15, flat: true, outline: false, alpha });
    add({ name: 'Cloud underside', type: 'path', pts: unionPts(circles.map((q) => ({ ...q, y: q.y + q.r * 0.62, r: q.r * 0.8 })), 32, cy + 3), ramp: under, tone: 0.2, flat: true, outline: false, clip: c.id, alpha: 0.55 });
  }
  return shapes;
}

// ---------- land ----------
// A top line that tiles: a sum of whole waves across the tile (the same height at both ends).
export function waveTop(r, w, amp, waves = [1, 2, 3]) {
  const parts = waves.map((k) => ({ k, a: r.range(0.4, 1) / k, ph: r() * Math.PI * 2 }));
  const sum = parts.reduce((s, p) => s + p.a, 0);
  return (x) => -amp * (0.5 + 0.5 * parts.reduce((s, p) => s + p.a * Math.sin((2 * Math.PI * p.k * x) / w + p.ph), 0) / sum);
}
export function lineOf(f, w, step = 8) {
  const n = Math.max(8, Math.round(w / step));
  return Array.from({ length: n + 1 }, (_, i) => [(w * i) / n, f((w * i) / n)]);
}
// A round lollipop tree (far layers: flat; nearer: lit): a trunk and a puffy round crown; returns the crown.
export function roundTree(add, x, y, h, { ramp = 'leaf', trunk = 'bark', tone = 1, flat = false, r = seeded(3), lean = 0 } = {}) {
  const st = flat ? { flat: true, outline: false, shade: 0 } : { shade: 0.6, rim: 0.35 };
  hard(add, [[x - h * 0.05, y + 4], [x - h * 0.04 + lean * 0.5, y - h * 0.5], [x + h * 0.04 + lean * 0.5, y - h * 0.5], [x + h * 0.05, y + 4]], { name: 'Trunk', ramp: trunk, tone: tone + 0.6, ...st });
  const R = h * 0.36;
  const cx = x + lean;
  const cy = y - h + R;
  const circles = Array.from({ length: 5 }, (_, i) => {
    const a = (-90 + (i - 2) * 48) * DEG;
    return { x: cx + Math.cos(a) * R * 0.5, y: cy + Math.sin(a) * R * 0.38 + R * 0.12, r: R * r.range(0.55, 0.7) };
  });
  circles.push({ x: cx, y: cy + R * 0.2, r: R * 0.75 });
  const crown = add({ name: 'Crown', type: 'path', pts: unionPts(circles, 32), ramp, tone, ...st, ...(flat ? {} : { texture: 'leaves', seed: 5 }) });
  if (flat) add({ name: 'Crown shade', type: 'path', pts: unionPts(circles.map((c) => ({ ...c, x: c.x + R * 0.18, y: c.y + R * 0.22, r: c.r * 0.8 })), 28), ramp, tone: tone + 0.5, flat: true, outline: false, shade: 0, clip: crown.id, alpha: 0.55 });
  return crown;
}
// Rolling hills with round trees on their tops: { shapes, top, treeIds }.
export function hills(seed, w, { amp = 30, ramp = 'leaf', tone = 0.9, trees = 4, treeRamp = 'leaf', treeH = 40, bottom = 160, flat = true, waves = [1, 2, 3] } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const f = waveTop(r, w, amp, waves);
  const top = lineOf(f, w, 8);
  for (const x of spots(r, w, trees, 0.3)) roundTree(add, x, f(x) + 4, treeH * r.range(0.75, 1.15), { ramp: treeRamp, tone: tone + 0.2, flat, r });
  add({ name: 'Hills', type: 'path', soft: false, pts: [...top, [w, bottom], [0, bottom]], ramp, tone, flat: true, outline: false, shade: 0 });
  add({ name: 'Hill shade', type: 'path', soft: false, pts: [...top.map(([x, y]) => [x, y + 10]), [w, bottom], [0, bottom]], ramp, tone: tone + 0.45, flat: true, outline: false, shade: 0, alpha: 0.5 });
  add({ name: 'Hill rim', type: 'line', pts: top.map(([x, y]) => [x, y + 1.2]), ramp, tone: Math.max(0, tone - 0.6), w: 1.4, alpha: 0.7 });
  return { shapes, top: f };
}
// A far skyline: soft rounded blocks (towers with domes, water towers, a spire), rows of windows; lit windows at
// night as lamps. { shapes, glows }
export function skyline(seed, w, { ramp = 'slate', tone = 1, h = 120, n = 9, win = 'butter', bottom = 120 } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const glows = [];
  const xs = spots(r, w, n, 0.35);
  for (const [i, x] of xs.entries()) {
    const bw = r.range(34, 62);
    const bh = h * r.range(0.45, 1);
    const t = tone + r.range(-0.25, 0.35);
    const kind = r.pick(['flat', 'flat', 'round', 'dome', 'tank', 'step']);
    const x0 = x - bw / 2;
    const body = add({ name: 'Building', type: 'path', soft: false, pts: kind === 'round' ? archTop(x0, -bh, x0 + bw, bottom, bw * 0.3) : rrect(x0, -bh, x0 + bw, bottom, 2.5), ramp, tone: t, flat: true, outline: false, shade: 0 });
    if (kind === 'dome') add({ name: 'Dome', type: 'path', soft: false, pts: arc(x, -bh, bw * 0.3, bw * 0.26, 180, 360, 10), ramp, tone: t - 0.15, flat: true, outline: false, shade: 0 });
    if (kind === 'step') add({ name: 'Upper floors', type: 'path', soft: false, pts: rrect(x - bw * 0.3, -bh - bh * 0.25, x + bw * 0.3, -bh + 2, 2), ramp, tone: t + 0.1, flat: true, outline: false, shade: 0 });
    if (kind === 'tank') {
      for (const lx of [x - 5, x + 5]) add({ name: 'Tank leg', type: 'line', pts: [[lx, -bh], [lx * 1 + (lx < x ? -1 : 1), -bh - 10]], ramp, tone: t + 0.4, w: 1.4 });
      add({ name: 'Water tank', type: 'path', soft: false, pts: [...arc(x, -bh - 22, 9, 4, 180, 360, 6), [x + 9, -bh - 10], [x - 9, -bh - 10]], ramp, tone: t + 0.2, flat: true, outline: false, shade: 0 });
    }
    if (r() < 0.3) add({ name: 'Antenna', type: 'line', pts: [[x + bw * 0.2, -bh], [x + bw * 0.2, -bh - 14]], ramp, tone: t + 0.5, w: 1 });
    // its shade side (the right, away from the light)
    add({ name: 'Shade side', type: 'path', soft: false, pts: rect(x0 + bw * 0.72, -bh - 1, x0 + bw + 1, bottom), ramp, tone: t + 0.4, flat: true, outline: false, shade: 0, clip: body.id, alpha: 0.6 });
    // windows: a few rows, soft lighter panes
    const cols = Math.max(2, Math.floor(bw / 12));
    const rows = Math.max(2, Math.floor((bh - 10) / 16));
    for (let ry = 0; ry < rows; ry++) {
      for (let cx = 0; cx < cols; cx++) {
        if (r() < 0.3) continue;
        const wx = x0 + 6 + cx * ((bw - 12) / Math.max(1, cols - 1)) - 2.2;
        const wy = -bh + 8 + ry * 16;
        add({ name: 'Window', type: 'path', soft: false, pts: rrect(wx, wy, wx + 4.4, wy + 6, 1), ramp, tone: t - 0.55, flat: true, outline: false, shade: 0 });
        if (r() < 0.35) glows.push({ x: wx + 2.2, y: wy + 3, r: 9, c: '#ffd890', k: 0.38 });
      }
    }
    void i;
  }
  return { shapes, glows, win };
}

// ---------- street outsides ----------
// A row of shop fronts (the street's middle layer): each its own body, roof line, upper windows, shop window,
// door, striped awning and sign; the theme's own shop (`hero`: { w, draw(add, x0, x1) }) in the middle. Lit shop
// windows and signs at dusk and night. { shapes, glows, snow }
export function shopRow(seed, w, o = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const glows = [];
  const snow = [];
  const ramps = o.ramps ?? ['peach', 'sky', 'butter', 'rose', 'sage', 'lavender'];
  const awnings = o.awnings ?? ['coral', 'sky', 'leaf', 'rose'];
  const signs = o.signs ?? ['SHOP', 'BOOKS', 'TOYS', 'FLOWERS', 'CAFE', 'BAKERY'];
  const stoneR = o.stone ?? 'stone';
  const hero = o.hero ?? null;
  // the shops' widths filling the tile, the hero's place kept in the middle
  const slots = [];
  let x = 0;
  const heroAt = hero ? w / 2 - hero.w / 2 : Infinity;
  while (x < w - 40) {
    if (hero && x <= heroAt && x + 60 > heroAt) {
      slots.push({ x0: heroAt, x1: heroAt + hero.w, hero: true });
      x = heroAt + hero.w;
      continue;
    }
    const sw = Math.min(r.range(84, 118), (hero && x < heroAt ? heroAt : w) - x);
    if (sw < 40) {
      if (slots.length) slots[slots.length - 1].x1 += sw;
      x += sw;
      continue;
    }
    slots.push({ x0: x, x1: x + sw });
    x += sw;
  }
  if (slots.length && x < w) slots[slots.length - 1].x1 = w;
  let k = 0;
  for (const s of slots) {
    if (s.hero) {
      hero.draw(add, s.x0, s.x1, { glows, snow, r });
      continue;
    }
    const ramp = ramps[k % ramps.length];
    const aw = awnings[(k + 1) % awnings.length];
    const sign = signs[k % signs.length];
    k++;
    const x0 = s.x0 + 2;
    const x1 = s.x1 - 2;
    const sw = x1 - x0;
    const H = r.range(150, 205);
    const roof = r.pick(['flat', 'gable', 'arch', 'step']);
    const body = hard(add, roof === 'arch' ? archTop(x0, -H, x1, 60, 18) : rect(x0, -H, x1, 60), { name: 'Shop', ramp, tone: 0.75, shade: 0.35, rim: 0.25, texture: r() < 0.4 ? 'bricks' : undefined, seed: k + 1 });
    if (roof === 'flat') {
      box(add, x0 - 3, -H - 6, x1 + 3, -H + 1, { name: 'Parapet', ramp: stoneR, tone: 0.6, rad: 1.5, shade: 0.4, rim: 0.4 });
      snow.push({ name: 'Snow', type: 'path', pts: [...arc((x0 + x1) / 2, -H - 6, (x1 - x0) / 2 + 3, 4.5, 180, 360, 10), [x1 + 3, -H - 5], [x0 - 3, -H - 5]], ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4 });
    } else if (roof === 'gable') {
      const g = hard(add, [[x0 - 5, -H + 2], [(x0 + x1) / 2, -H - sw * 0.34], [x1 + 5, -H + 2]], { name: 'Roof', ramp: o.roof ?? 'coral', tone: 1.1, shade: 0.5, rim: 0.4, texture: 'tiles', seed: k });
      void g;
      snow.push({ name: 'Snow', type: 'path', soft: false, pts: [[x0 - 5, -H + 1], [(x0 + x1) / 2, -H - sw * 0.34 - 2.5], [x1 + 5, -H + 1], [x1 + 1, -H + 4], [(x0 + x1) / 2, -H - sw * 0.34 + 3], [x0 - 1, -H + 4]], ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4 });
    } else if (roof === 'step') {
      hard(add, [[x0, -H], [x0, -H - 8], [x0 + sw * 0.2, -H - 8], [x0 + sw * 0.2, -H - 16], [x1 - sw * 0.2, -H - 16], [x1 - sw * 0.2, -H - 8], [x1, -H - 8], [x1, -H]], { name: 'False front', ramp, tone: 0.65, shade: 0.35, rim: 0.3 });
      snow.push({ name: 'Snow', type: 'path', pts: [...arc((x0 + x1) / 2, -H - 16, sw * 0.32, 3.5, 180, 360, 8), [x1 - sw * 0.2, -H - 15], [x0 + sw * 0.2, -H - 15]], ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4 });
    }
    // the shade side and a cornice
    hard(add, rect(x1 - sw * 0.14, -H - 20, x1 + 1, 61), { name: 'Shade side', ramp, tone: 1.4, flat: true, outline: false, shade: 0, alpha: 0.35, clip: body.id });
    box(add, x0 - 1.5, -H * 0.5 - 4, x1 + 1.5, -H * 0.5, { name: 'Cornice', ramp: stoneR, tone: 0.7, rad: 1, shade: 0.4, rim: 0.4 });
    // upper windows
    const nw = sw > 100 ? 3 : 2;
    for (let i = 0; i < nw; i++) {
      const cx = x0 + (sw * (i + 0.5)) / nw;
      const wy0 = -H + 22;
      const wy1 = -H * 0.5 - 16;
      if (wy1 - wy0 < 14) continue;
      box(add, cx - 9, wy0, cx + 9, wy1, { name: 'Window frame', ramp: o.frame ?? 'cream', tone: 0.3, rad: 2, shade: 0.3, rim: 0.3 });
      const pane = box(add, cx - 7, wy0 + 2, cx + 7, wy1 - 2, { name: 'Window', ramp: 'sky', tone: 1.2, rad: 1.5, shade: 0.5, rim: 0.2, gloss: 0.4 });
      line(add, [[cx, wy0 + 2], [cx, wy1 - 2]], { name: 'Mullion', ramp: o.frame ?? 'cream', tone: 0.4, w: 1.2 });
      if (r() < 0.6) hard(add, [[cx - 7, wy0 + 2], [cx - 2, wy0 + 2], [cx - 5, wy1 - 2], [cx - 7, wy1 - 2]], { name: 'Curtain', ramp: r.pick(['rose', 'butter', 'cream', 'lavender']), tone: 0.6, shade: 0.4, rim: 0.2, texture: 'folds', clip: pane.id });
      if (r() < 0.5) glows.push({ x: cx, y: (wy0 + wy1) / 2, r: 14, c: '#ffd890', k: 0.36 });
      if (r() < 0.45) {
        box(add, cx - 10, wy1, cx + 10, wy1 + 4, { name: 'Flower box', ramp: 'oak', tone: 1.2, rad: 1, shade: 0.5, rim: 0.3 });
        for (let f = 0; f < 3; f++) oval(add, cx - 6 + f * 6, wy1 - 0.5, 2.4, 2.1, { name: 'Flowers', ramp: r.pick(['rose', 'coral', 'butter', 'lavender']), tone: 0.8, shade: 0.4, rim: 0.3 });
      }
    }
    // the shop floor: its window, door and awning, its sign
    const shopTop = -H * 0.5 + 18;
    const doorW = 16;
    const doorX = r() < 0.5 ? x0 + 10 : x1 - 10 - doorW;
    const win0 = doorX < (x0 + x1) / 2 ? doorX + doorW + 6 : x0 + 8;
    const win1 = doorX < (x0 + x1) / 2 ? x1 - 8 : doorX - 6;
    box(add, doorX - 1.5, shopTop + 6, doorX + doorW + 1.5, 1, { name: 'Door frame', ramp: o.frame ?? 'cream', tone: 0.4, rad: 2, shade: 0.3, rim: 0.3 });
    box(add, doorX, shopTop + 8, doorX + doorW, 0.5, { name: 'Door', ramp: aw, tone: 1.5, rad: 1.5, shade: 0.5, rim: 0.3, texture: 'grain', seed: k });
    box(add, doorX + 3, shopTop + 12, doorX + doorW - 3, shopTop + 24, { name: 'Door glass', ramp: 'sky', tone: 1.4, rad: 1.2, shade: 0.4, rim: 0.2, gloss: 0.4 });
    oval(add, doorX + doorW - 3.5, -18, 1.1, 1.1, { name: 'Knob', ramp: 'brass', tone: 0.8, shade: 0.3, rim: 0.3, gloss: 0.6 });
    if (win1 - win0 > 14) {
      box(add, win0 - 1.5, shopTop + 6, win1 + 1.5, -10, { name: 'Shop window frame', ramp: o.frame ?? 'cream', tone: 0.35, rad: 2, shade: 0.3, rim: 0.3 });
      box(add, win0, shopTop + 8, win1, -12, { name: 'Shop window', ramp: 'sky', tone: 1.1, rad: 1.5, shade: 0.45, rim: 0.2, gloss: 0.5 });
      box(add, win0 - 2, -12, win1 + 2, -7, { name: 'Sill', ramp: stoneR, tone: 0.6, rad: 1, shade: 0.4, rim: 0.4 });
      if (o.display) o.display(add, win0, win1, shopTop + 8, -12, r);
      glows.push({ x: (win0 + win1) / 2, y: (shopTop - 12) / 2 + 4, r: Math.max(22, (win1 - win0) * 0.6), c: '#ffd48a', k: 0.42 });
    }
    awning(add, x0 + 3, x1 - 3, shopTop - 8, 13, Math.max(4, Math.round(sw / 14)), aw, 'cream', { scallop: 3 });
    snow.push({ name: 'Snow', type: 'path', pts: [...arc((x0 + x1) / 2, shopTop - 8, (x1 - x0) / 2 - 2, 3.5, 180, 360, 10), [x1 - 5, shopTop - 7], [x0 + 5, shopTop - 7]], ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4 });
    const sy0 = shopTop - 28;
    const sgw = Math.min(sw - 16, 12 + sign.length * 7.5);
    box(add, (x0 + x1) / 2 - sgw / 2, sy0, (x0 + x1) / 2 + sgw / 2, sy0 + 14, { name: 'Sign', ramp: o.signRamp ?? 'cream', tone: 0.3, rad: 3, shade: 0.4, rim: 0.4 });
    words(add, sign, (x0 + x1) / 2, sy0 + 3.6, 6.4, { ramp: aw, tone: 2.2, w: 1.2 });
    glows.push({ x: (x0 + x1) / 2, y: sy0 + 7, r: 20, c: '#ffe6a8', k: 0.3 });
  }
  return { shapes, glows, snow };
}
// The sidewalk and road (the street's near layer): paving, a kerb, the road with its dashes; things along it from
// `items(add, x, r)` at `every` spots. { shapes, glows }
export function street(seed, w, o = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const glows = [];
  const pave = o.pave ?? 'stone';
  hard(add, rect(0, 0, w, 14), { name: 'Sidewalk', ramp: pave, tone: 0.55, flat: true, outline: false, shade: 0, texture: 'blocks', seed: 3 });
  hard(add, rect(0, 0, w, 1.6), { name: 'Sidewalk edge light', ramp: pave, tone: 0.1, flat: true, outline: false, shade: 0 });
  hard(add, rect(0, 14, w, 18), { name: 'Kerb', ramp: pave, tone: 1.2, flat: true, outline: false, shade: 0 });
  hard(add, rect(0, 18, w, 90), { name: 'Road', ramp: o.road ?? 'slate', tone: 1.6, flat: true, outline: false, shade: 0 });
  for (let x = 12; x < w; x += 64) hard(add, rrect(x, 30, x + 30, 33, 1.5), { name: 'Road dash', ramp: 'cream', tone: 0.3, flat: true, outline: false, shade: 0, alpha: 0.85 });
  for (const [i, x] of spots(r, w, o.every ?? 3, 0.2).entries()) {
    const g = (o.items ?? lampPost)(add, x, r, i);
    if (g) glows.push(...[].concat(g));
  }
  return { shapes, glows };
}
// A street lamp: a curved iron post with a round lamp; its glow at night.
export function lampPost(add, x, r, i = 0, o = {}) {
  const h = o.h ?? 92;
  const ramp = o.ramp ?? 'iron';
  oval(add, x, 1, 7, 2, { name: 'Lamp foot', ramp, tone: 1.6, shade: 0.4, rim: 0.3 });
  box(add, x - 4, -7, x + 4, 1, { name: 'Lamp base', ramp, tone: 1.4, rad: 2, shade: 0.5, rim: 0.4 });
  box(add, x - 1.6, -h, x + 1.6, -6, { name: 'Lamp post', ramp, tone: 1.3, rad: 1, shade: 0.5, rim: 0.5 });
  hard(add, [[x - 6, -h - 2], [x, -h - 10], [x + 6, -h - 2], [x + 4, -h + 1], [x - 4, -h + 1]], { name: 'Lamp hood', ramp, tone: 1.2, shade: 0.5, rim: 0.5 });
  oval(add, x, -h + 4, 4.2, 4.6, { name: 'Lamp glass', ramp: 'butter', tone: 0.3, shade: 0.3, rim: 0.3, gloss: 0.6 });
  void r;
  void i;
  return [{ x, y: -h + 4, r: 46, c: '#ffd890', k: 0.5 }];
}

// ---------- interiors ----------
// An interior back wall with real window gaps (the far layers and the sky show through): a header band, the
// wainscot under the windows, piers between them, window frames, a skirting; `paper` its wallpaper texture.
// { shapes, add, bays: [{ x0, x1, y0, y1 }], piers: [{ x0, x1 }] } (draw on the wall with `add` after).
export function windowWall(seed, w, o = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const { ramp = 'cream', lower = ramp, frame = 'iron', top = -420, winTop = -232, winBot = -112, n = 3, texture = 'stripes' } = o;
  const bays = [];
  const piers = [];
  const bayW = o.bayW ?? 120;
  const step = w / n;
  for (let i = 0; i < n; i++) {
    const cx = step * (i + 0.5) + (o.jitter ? r.range(-o.jitter, o.jitter) : 0);
    bays.push({ x0: cx - bayW / 2, x1: cx + bayW / 2, y0: winTop, y1: winBot });
  }
  // (the wall: header over the windows, wainscot under, piers between: each flat, so the tiles meet seamlessly)
  hard(add, rect(0, top, w, winTop), { name: 'Wall', ramp, tone: o.tone ?? 0.6, flat: true, outline: false, shade: 0, texture, seed: 2 });
  let px = 0;
  for (const b of bays) {
    if (b.x0 - px > 1) piers.push({ x0: px, x1: b.x0 });
    px = b.x1;
  }
  if (w - px > 1) piers.push({ x0: px, x1: w });
  // (a pier crossing the tile's ends: the first and the last are one pier round the seam)
  for (const p of piers) hard(add, rect(p.x0 - 0.5, winTop - 0.5, p.x1 + 0.5, winBot + 0.5), { name: 'Wall pier', ramp, tone: o.tone ?? 0.6, flat: true, outline: false, shade: 0, texture, seed: 2 });
  hard(add, rect(0, winBot, w, 80), { name: 'Wainscot', ramp: lower, tone: o.lowerTone ?? 1, flat: true, outline: false, shade: 0, texture: o.lowerTexture ?? 'grain', seed: 4 });
  hard(add, rect(0, winBot - 1, w, winBot + 4), { name: 'Chair rail', ramp: o.rail ?? frame, tone: 0.5, flat: true, outline: false, shade: 0 });
  hard(add, rect(0, winBot + 4, w, winBot + 6), { name: 'Chair rail shadow', ramp: lower, tone: 2.2, flat: true, outline: false, shade: 0, alpha: 0.4 });
  hard(add, rect(0, -10, w, 80), { name: 'Skirting', ramp: o.skirt ?? lower, tone: 2, flat: true, outline: false, shade: 0 });
  hard(add, rect(0, top, w, top + 18), { name: 'Cornice', ramp: o.cornice ?? ramp, tone: (o.tone ?? 0.6) + 0.5, flat: true, outline: false, shade: 0 });
  // the window frames and sills
  for (const b of bays) {
    add({ name: 'Window frame', type: 'line', soft: false, pts: [...rect(b.x0, b.y0, b.x1, b.y1), [b.x0, b.y0]], ramp: frame, tone: 0.6, w: 4 });
    if (o.mullions !== false) {
      const k = Math.max(1, Math.round((b.x1 - b.x0) / 60));
      for (let j = 1; j <= k; j++) line(add, [[b.x0 + ((b.x1 - b.x0) * j) / (k + 1), b.y0], [b.x0 + ((b.x1 - b.x0) * j) / (k + 1), b.y1]], { name: 'Mullion', ramp: frame, tone: 0.7, w: 2.4 });
    }
    box(add, b.x0 - 5, b.y1, b.x1 + 5, b.y1 + 5, { name: 'Sill', ramp: o.sill ?? frame, tone: 0.5, rad: 1.4, shade: 0.4, rim: 0.4 });
  }
  // (where things hang between the windows: each pier's middle and width; the two halves at the tile's ends are one
  // pier round the seam, its middle at 0)
  const inner = piers.filter((p) => p.x0 > 0 && p.x1 < w).map((p) => ({ cx: (p.x0 + p.x1) / 2, w: p.x1 - p.x0 }));
  const first = piers.find((p) => p.x0 === 0);
  const last = piers.find((p) => p.x1 === w);
  const seamW = (first ? first.x1 : 0) + (last ? w - last.x0 : 0);
  const centres = seamW > 0 ? [{ cx: first && last ? (first.x1 - (w - last.x0)) / 2 : first ? first.x1 / 2 : (last.x0 + w) / 2, w: seamW }, ...inner] : inner;
  return { shapes, add, bays, piers, centres };
}
// Hanging lamps from the top of the view (the foreground's or a ceiling's): a cord and a shade, lit at night.
export function pendant(add, x, y, len, o = {}) {
  const { ramp = 'iron', shade = 'coral', kind = 'dome', size = 1 } = o;
  line(add, [[x, y], [x, y + len]], { name: 'Cord', ramp, tone: 2.4, w: 1.2 * size });
  const s = 10 * size;
  if (kind === 'dome') hard(add, [...arc(x, y + len + s * 0.85, s, s * 0.85, 180, 360, 10), [x + s, y + len + s * 0.85], [x - s, y + len + s * 0.85]], { name: 'Lamp shade', ramp: shade, tone: 1, shade: 0.6, rim: 0.5, gloss: 0.4 });
  else if (kind === 'cone') hard(add, [[x - 2.5 * size, y + len], [x + 2.5 * size, y + len], [x + s, y + len + s * 1.1], [x - s, y + len + s * 1.1]], { name: 'Lamp shade', ramp: shade, tone: 1, shade: 0.6, rim: 0.5, gloss: 0.3 });
  else oval(add, x, y + len + s * 0.8, s * 0.8, s * 0.9, { name: 'Paper lamp', ramp: shade, tone: 0.5, shade: 0.4, rim: 0.3 });
  oval(add, x, y + len + s * (kind === 'cone' ? 1.12 : 0.9), s * 0.36, s * 0.22, { name: 'Bulb', ramp: 'butter', tone: 0.1, shade: 0.1, rim: 0, outline: false });
  return { x, y: y + len + s, r: 60 * size, c: '#ffd890', k: 0.45 };
}
// A soft floor shadow band where a layer meets the floor (furniture standing on it).
export const floorShade = (add, w, y = 0, h = 6, ramp = 'slate') => add({ name: 'Floor shade', type: 'path', soft: false, pts: rect(0, y - h * 0.3, w, y + h), ramp, tone: 2.4, flat: true, outline: false, shade: 0, alpha: 0.3, blur: 1.5 });

export { rrect, rect, arc, box, oval, line, hard, shape, words, mixHex, sag, scallops, MAT, wrapD };
