// The Art tool's generators (docs/studio.md, "Generators"): pieces drafted from a seed, written as the Art tool
// writes them (data/pieces/<id>.js: shapes, each with its material and light), so every one opens in the editor
// to finish by hand and is painted by the game's own painter (render/roompieces/made.js). In the game's cute style:
// soft round shapes, soft own-colour ink, one light, sparkles not specks, nothing gross.
//   plants   vine (hangs), moss (hangs), flowers, mushrooms, sapling, fern
//   rocks    boulder, stack, ledge (an overhang's underside, hangs), pebbles
//   skies    cloud bank, puff, stars (sparkles); skyOf(mood) the sky's own three colours
//   props    pot, bottle, lantern, crate, books, jar: families with settings (FAMILIES), drafted, nudged and bred
//            (evolve: more like the ones you liked)
import { rngOf, spread } from './gen.js';
// (the plants and rocks are the game's own Nature pieces, render/roompieces/nature.js: drafted here the same way)
import { DEG, r1, bench, unionPts, plantPiece, rockPiece, PLANTS, ROCKS } from '../../../src/render/roompieces/nature.js';

export { plantPiece, rockPiece, PLANTS, ROCKS };

// ---------- skies ----------
export const SKIES = {
  cloudbank: { name: 'Cloud bank', main: 'cream', accent: 'sky' },
  puff: { name: 'Little cloud', main: 'cream', accent: 'sky' },
  stars: { name: 'Sparkle stars', main: 'butter', accent: 'cream' },
};
// The sky's own colours for a mood: [top, middle, horizon] (as a map's look.sky).
export const SKY_MOODS = {
  dawn: ['#7a86c8', '#e8a8c4', '#ffd8b0'],
  day: ['#8cc8f4', '#bfe4fa', '#fff4dc'],
  dusk: ['#5a4a9a', '#c87aa8', '#ffb88a'],
  night: ['#1c1a40', '#3a3470', '#7a62a8'],
  storm: ['#4a5270', '#7a849c', '#b8b8c4'],
  magic: ['#3a2a6a', '#8a5ab8', '#ffb8e8'],
};
export function skyOf(mood) {
  return SKY_MOODS[mood] ?? SKY_MOODS.day;
}
export function skyPiece(kind, seed, { main, accent, size = 1 } = {}) {
  const r = rngOf(seed);
  const def = SKIES[kind] ?? SKIES.cloudbank;
  const { data, add } = bench({ name: def.name, rests: 'free', layer: 'back', cat: 'Sky', main: main ?? def.main, accent: accent ?? def.accent, light: -100 });
  if (kind === 'stars') {
    const W = r.range(120, 200) * size;
    const H = W * r.range(0.4, 0.6);
    const spots = spread(r, { x0: -W / 2, x1: W / 2, y0: -H, y1: 0, gap: 14 * size, max: r.int(9, 18) });
    for (const [x, y] of spots) {
      const s = r() < 0.25 ? r.range(3.2, 5) : r.range(1.4, 2.6);
      const thin = s * 0.28;
      add({ name: 'Sparkle', type: 'path', soft: false, pts: [[x, y - s], [x + thin, y - thin], [x + s, y], [x + thin, y + thin], [x, y + s], [x - thin, y + thin], [x - s, y], [x - thin, y - thin]], ramp: r() < 0.75 ? 'main' : 'accent', tone: 0.2, shade: 0, flat: true, outline: false });
    }
    data.glow = [];
    return data;
  }
  const bumps = kind === 'puff' ? r.int(3, 4) : r.int(5, 9);
  const W = (kind === 'puff' ? r.range(36, 60) : r.range(110, 200)) * size;
  const base = 0;
  const circles = [];
  for (let i = 0; i < bumps; i++) {
    const t = bumps === 1 ? 0.5 : i / (bumps - 1);
    const mid = 1 - Math.abs(t - 0.5) * 1.4;
    const rad = (W / bumps) * r.range(0.75, 1.05) * (0.7 + mid * 0.6);
    circles.push({ x: -W / 2 + t * W, y: base - rad * r.range(0.45, 0.75), r: rad });
  }
  const body = add({ name: 'Cloud', type: 'path', pts: unionPts(circles, 48, base), ramp: 'main', tone: 0.3, shade: 0.45, rim: 0.55, outline: false });
  // (its shaded underside, soft, inside it)
  const lo = circles.map((c) => ({ ...c, y: c.y + c.r * 0.55, r: c.r * 0.8 }));
  add({ name: 'Underside', type: 'path', pts: unionPts(lo, 40, base + 2), ramp: 'accent', tone: 1.2, shade: 0.3, alpha: 0.55, outline: false, clip: body.id, blur: 1.2 });
  return data;
}

// ---------- prop families ----------
// Each family's settings: [min, max] numbers or a list of choices. A prop is drafted from random settings, and the
// settings are what evolve nudges and breeds.
export const FAMILIES = {
  pot: { name: 'Pot', rests: 'shelf', main: ['rose', 'peach', 'sand', 'slate', 'lavender', 'coral'], accent: ['cream', 'butter', 'paper'], h: [16, 34], w: [0.45, 0.75], belly: [0.3, 0.6], neck: [0.3, 0.7], foot: [0.45, 0.8], band: [true, false], handles: ['none', 'ears', 'loops'], lid: [false, true], texture: ['speckle', 'none', 'stripes'] },
  bottle: { name: 'Bottle', rests: 'shelf', main: ['sky', 'leaf', 'lavender', 'peach', 'butter'], accent: ['rose', 'plum', 'coral', 'butter'], h: [20, 36], w: [0.34, 0.5], belly: [0.25, 0.45], neck: [0.26, 0.38], shoulder: [0.5, 0.66], foot: [0.8, 1], liquid: [0, 0.7], cork: [true, false], label: [true, false] },
  lantern: { name: 'Lantern', rests: 'floor', main: ['brass', 'iron', 'oak'], accent: ['wax', 'butter'], h: [20, 34], w: [0.38, 0.55], roof: ['dome', 'peak', 'flat'], bars: [1, 3], handle: [true, false], foot: [0.7, 1] },
  crate: { name: 'Crate', rests: 'floor', main: ['oak', 'walnut', 'sand', 'bark'], accent: ['iron', 'brass', 'cream'], h: [16, 32], w: [0.9, 1.6], planks: [2, 4], battens: [true, false], straps: [false, true], lid: [false, true] },
  books: { name: 'Books', rests: 'shelf', main: ['plum', 'rose', 'indigo', 'leaf', 'sky', 'peach'], accent: ['cream', 'butter', 'brass'], h: [12, 22], w: [1, 1.8], n: [2, 5], lean: [false, true], bands: [true, false] },
  jar: { name: 'Jar', rests: 'shelf', main: ['sky', 'cream', 'leaf', 'lavender'], accent: ['rose', 'plum', 'butter', 'coral'], h: [14, 26], w: [0.55, 0.85], belly: [0.35, 0.55], neck: [0.7, 0.92], foot: [0.75, 0.92], fill: [0.3, 0.85], lid: ['cloth', 'cork', 'tin'], label: [true, false] },
};
const isNum = (spec) => Array.isArray(spec) && spec.length === 2 && typeof spec[0] === 'number' && typeof spec[1] === 'number';
// (a setting rounded to what its range needs: hundredths for a small one, tenths for a size)
const rp = (v, spec) => (spec[1] - spec[0] < 3 ? Math.round(v * 100) / 100 : r1(v));
// Random settings for a family.
export function propParams(kind, r) {
  const f = FAMILIES[kind];
  const out = { kind };
  for (const [k, spec] of Object.entries(f)) {
    if (k === 'name' || k === 'rests') continue;
    out[k] = isNum(spec) ? rp(r.range(spec[0], spec[1]), spec) : r.pick(spec);
  }
  return out;
}
// Settings nudged a little (numbers by up to `k` of their range, a choice changed now and then).
export function nudge(params, r, k = 0.18) {
  const f = FAMILIES[params.kind];
  const out = { ...params };
  for (const [key, spec] of Object.entries(f)) {
    if (key === 'name' || key === 'rests') continue;
    if (isNum(spec)) out[key] = rp(Math.max(spec[0], Math.min(spec[1], params[key] + (r() * 2 - 1) * k * (spec[1] - spec[0]))), spec);
    else if (r() < 0.15) out[key] = r.pick(spec);
  }
  return out;
}
// Two settings bred: each setting from one parent or the other (numbers sometimes between them), then nudged.
export function breed(a, b, r) {
  const f = FAMILIES[a.kind];
  const out = { kind: a.kind };
  for (const [key, spec] of Object.entries(f)) {
    if (key === 'name' || key === 'rests') continue;
    out[key] = isNum(spec) && r() < 0.4 ? rp((a[key] + b[key]) / 2, spec) : r() < 0.5 ? a[key] : b[key];
  }
  return nudge(out, r, 0.08);
}
// A prop drawn from its settings.
export function propPiece(params, seed = 1) {
  const r = rngOf(seed);
  const q = params;
  const f = FAMILIES[q.kind];
  const { data, add } = bench({ name: f.name, rests: f.rests, layer: 'mid', cat: 'Props', main: q.main, accent: q.accent, light: -115, contact: { w: 24, a: 0.3 } });
  const H = q.h;
  if (q.kind === 'pot' || q.kind === 'jar' || q.kind === 'bottle') {
    // the body's left half, from the foot round the belly to the mouth (mirrored into a whole)
    const W = H * q.w;
    const foot = (W / 2) * q.foot;
    const neckW = (W / 2) * (q.kind === 'bottle' ? q.neck : q.neck);
    const bellyY = -H * q.belly;
    const top = q.kind === 'bottle' ? -H * 0.9 : -H;
    // (a bottle: round to its shoulders, then a straight neck up to the lip)
    const sh = -H * (q.shoulder ?? 0.6);
    const half = q.kind === 'bottle'
      ? [[0, 0], [-foot, 0], [-foot - 1, -1.2], [-W / 2, bellyY], [-W / 2, sh + H * 0.08], [-W * 0.38, sh - H * 0.04], [-neckW - 0.6, sh - H * 0.1], [-neckW, top + 1.6], [-neckW - 1.1, top + 0.6], [-neckW - 1.1, top], [0, top]]
      : [[0, 0], [-foot, 0], [-foot - 1, -1.2], [-W * 0.46, bellyY * 0.55], [-W / 2, bellyY], [-W * 0.47, (bellyY + top) / 2 - 1], [-neckW - 1, top + 2.5], [-neckW, top], [0, top]];
    const body = add({ name: 'Body', type: 'path', pts: half, sharp: q.kind === 'bottle' ? [1, 8, 9] : [1, 7], mirror: true, ramp: 'main', tone: q.kind === 'bottle' ? 0.7 : 1, shade: 0.6, rim: 0.45, gloss: q.kind === 'pot' ? 0.3 : 0.5, texture: q.kind === 'pot' && q.texture !== 'none' ? q.texture : undefined, seed: r.int(1, 99) });
    data.contact = { w: W * 1.1, a: 0.3 };
    if (q.kind === 'bottle') {
      if (q.liquid > 0.05) add({ name: 'Drink', type: 'path', soft: false, pts: [[-W, 0], [-W, -H * 0.6 * q.liquid], [W, -H * 0.6 * q.liquid], [W, 0]], ramp: 'accent', tone: 1.1, shade: 0.4, alpha: 0.8, outline: false, clip: body.id });
      add({ name: 'Glass shine', type: 'line', pts: [[-W * 0.3, bellyY + 3], [-W * 0.34, (bellyY + sh) / 2], [-W * 0.26, sh + 1]], color: 'rgba(255,255,255,0.6)', w: 1.5, taper: true, clip: body.id });
      if (q.cork) add({ name: 'Cork', type: 'path', pts: [[-neckW * 0.8, top + 1.5], [-neckW * 0.9, top - 3.6], [neckW * 0.9, top - 3.6], [neckW * 0.8, top + 1.5]], ramp: 'oak', tone: 0.9, shade: 0.5, rim: 0.3, cast: 0.35 });
      if (q.label) add({ name: 'Label', type: 'path', pts: [[-W * 0.42, bellyY - 4], [W * 0.42, bellyY - 4], [W * 0.44, bellyY + 3.5], [-W * 0.44, bellyY + 3.5]], ramp: 'paper', tone: 0.45, shade: 0.3, clip: body.id, outline: false, cast: 0.25 });
    } else if (q.kind === 'pot') {
      if (q.band) add({ name: 'Band', type: 'path', pts: [[-W, bellyY - 2], [0, bellyY - 0.6], [W, bellyY - 2], [W, bellyY + 1.6], [0, bellyY + 3], [-W, bellyY + 1.6]], ramp: 'accent', tone: 1.1, shade: 0.5, outline: false, rim: 0.2, clip: body.id });
      add({ name: 'Lip', type: 'ellipse', e: { cx: 0, cy: top, rx: neckW + 1.4, ry: 2.2 }, ramp: 'main', tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.4 });
      if (!q.lid) add({ name: 'Mouth', type: 'ellipse', e: { cx: 0, cy: top - 0.1, rx: neckW - 0.4, ry: 1.3 }, ramp: 'main', tone: 3.6, shade: 0, outline: false, clip: 's' + data.shapes.length });
      else {
        add({ name: 'Lid', type: 'path', pts: [[0, top - 0.5], [-neckW - 0.8, top - 0.5], [-neckW * 0.7, top - 3.4], [0, top - 4.2]], mirror: true, ramp: 'main', tone: 0.8, shade: 0.5, rim: 0.4, cast: 0.4 });
        add({ name: 'Knob', type: 'ellipse', e: { cx: 0, cy: top - 5, rx: 1.8, ry: 1.5 }, ramp: 'accent', tone: 0.9, gloss: 0.4, cast: 0.3 });
      }
      if (q.handles === 'ears') add({ name: 'Ear', type: 'ellipse', e: { cx: -W / 2 - 0.5, cy: (bellyY + top) / 2, rx: 2, ry: 3.2 }, mirror: true, ramp: 'main', tone: 1.1, shade: 0.5, rim: 0.3 });
      else if (q.handles === 'loops') add({ name: 'Handle', type: 'line', pts: [[-W * 0.47, top + 3], [-W / 2 - 3.5, (bellyY + top) / 2], [-W * 0.49, bellyY]], mirror: true, ramp: 'main', tone: 1.6, w: 1.6 });
    } else {
      // jar: a fill inside, a lid on top, a label
      add({ name: 'Inside', type: 'path', soft: false, pts: [[-W, 0], [-W, -H * q.fill], [W, -H * q.fill], [W, 0]], ramp: 'accent', tone: 1, shade: 0.45, alpha: 0.85, outline: false, clip: body.id, texture: 'speckle', seed: r.int(1, 99) });
      add({ name: 'Glass shine', type: 'line', pts: [[-W * 0.3, -H * 0.25], [-W * 0.34, -H * 0.55], [-W * 0.28, -H * 0.8]], color: 'rgba(255,255,255,0.55)', w: 1.6, taper: true, clip: body.id });
      if (q.lid === 'cloth') {
        add({ name: 'Cloth', type: 'path', pts: [[0, top - 3], [-neckW - 1, top - 2.5], [-neckW - 3.5, top + 3], [-neckW - 1.5, top + 4.5], [-neckW, top + 1.5], [0, top + 1.5]], mirror: true, ramp: r.pick(['rose', 'cream', 'leaf', 'sky']), tone: 0.9, shade: 0.5, rim: 0.3, texture: 'folds', seed: r.int(1, 99), cast: 0.3 });
        add({ name: 'String', type: 'line', pts: [[-neckW - 0.6, top + 1.3], [neckW + 0.6, top + 1.3]], ramp: 'bark', tone: 2, w: 1 });
      } else if (q.lid === 'cork') add({ name: 'Cork', type: 'path', pts: [[0, top + 1], [-neckW * 0.85, top + 1], [-neckW * 0.95, top - 3.5], [0, top - 3.8]], mirror: true, ramp: 'oak', tone: 1, shade: 0.5, rim: 0.3, cast: 0.3 });
      else add({ name: 'Tin lid', type: 'path', soft: false, pts: [[0, top + 1], [-neckW - 0.8, top + 1], [-neckW - 0.8, top - 2.6], [0, top - 2.6]], mirror: true, ramp: 'iron', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.3 });
      if (q.label) add({ name: 'Label', type: 'ellipse', e: { cx: 0, cy: -H * 0.42, rx: W * 0.3, ry: H * 0.14 }, ramp: 'paper', tone: 0.4, shade: 0.3, clip: body.id, outline: false, cast: 0.2 });
    }
  } else if (q.kind === 'lantern') {
    const W = H * q.w;
    const bodyTop = -H * 0.78;
    const glassW = W * 0.4;
    add({ name: 'Foot', type: 'path', soft: false, pts: [[0, 0], [-W * 0.5 * q.foot, 0], [-W * 0.5 * q.foot, -2.2], [-glassW - 1, -3.4], [0, -3.4]], mirror: true, ramp: 'main', tone: 1.2, shade: 0.5, rim: 0.4 });
    const glass = add({ name: 'Glass', type: 'path', pts: [[0, -3], [-glassW, -3], [-glassW - 0.8, (bodyTop - 3) / 2], [-glassW, bodyTop], [0, bodyTop]], sharp: [1, 3], mirror: true, ramp: 'accent', tone: 0.15, shade: 0.25, gloss: 0.6, outline: true });
    add({ name: 'Flame', type: 'path', pts: [[0, (bodyTop - 3) * 0.32], [-2.2, (bodyTop - 3) * 0.45], [0, (bodyTop - 3) * 0.75]], mirror: true, color: '#fff4c8', flat: true, outline: false, clip: glass.id, blur: 0.4 });
    for (let i = 0; i < q.bars; i++) {
      const x = q.bars === 1 ? 0 : -glassW + (2 * glassW * (i + 0.5)) / q.bars;
      if (q.bars !== 1 || i === 0) add({ name: 'Bar', type: 'line', pts: [[x, -3], [x, bodyTop]], ramp: 'main', tone: 2.2, w: 1, clip: glass.id });
    }
    const roofY = bodyTop - 0.5;
    if (q.roof === 'dome') add({ name: 'Roof', type: 'path', pts: [[0, roofY - H * 0.2], [-glassW * 0.8, roofY - H * 0.16], [-glassW - 2.5, roofY], [0, roofY]], sharp: [2], mirror: true, ramp: 'main', tone: 1, shade: 0.6, rim: 0.45, gloss: 0.3, cast: 0.4 });
    else if (q.roof === 'peak') add({ name: 'Roof', type: 'path', soft: false, pts: [[0, roofY - H * 0.24], [-glassW - 3, roofY], [0, roofY]], mirror: true, ramp: 'main', tone: 1, shade: 0.6, rim: 0.45, cast: 0.4 });
    else add({ name: 'Roof', type: 'path', soft: false, pts: [[0, roofY - 3], [-glassW - 2.5, roofY - 3], [-glassW - 2.5, roofY], [0, roofY]], mirror: true, ramp: 'main', tone: 1, shade: 0.5, rim: 0.4, cast: 0.4 });
    if (q.handle) add({ name: 'Handle', type: 'line', pts: [[-3.2, -H + 1], [-2.6, -H - 3.5], [0, -H - 4.6]], mirror: true, ramp: 'main', tone: 1.8, w: 1.2 });
    data.glow = [{ x: 0, y: Math.round((bodyTop - 3) * 0.55), r: 54, c: '#ffc878', k: 0.32, flicker: 0.15 }];
    data.contact = { w: W * 1.1, a: 0.3 };
  } else if (q.kind === 'crate') {
    const W = H * q.w;
    const box = add({ name: 'Box', type: 'path', soft: false, pts: [[-W / 2, 0], [-W / 2, -H], [W / 2, -H], [W / 2, 0]], ramp: 'main', tone: 1.15, shade: 0.55, rim: 0.3, texture: 'grain', seed: r.int(1, 99) });
    for (let i = 1; i < q.planks; i++) add({ name: 'Seam', type: 'line', pts: [[-W / 2, -H * (i / Math.round(q.planks))], [W / 2, -H * (i / Math.round(q.planks))]], ramp: 'main', tone: 3.4, w: 0.9, clip: box.id });
    if (q.battens) add({ name: 'Batten', type: 'path', soft: false, pts: [[W / 2 - 5, 0], [W / 2 - 5, -H], [W / 2, -H], [W / 2, 0]], mirror: true, ramp: 'main', tone: 0.9, shade: 0.4, rim: 0.3, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
    if (q.straps) add({ name: 'Strap', type: 'path', soft: false, pts: [[-W / 2, -H * 0.62], [-W / 2, -H * 0.52], [W / 2, -H * 0.52], [W / 2, -H * 0.62]], ramp: 'accent', tone: 1.4, shade: 0.4, rim: 0.4, gloss: 0.25, cast: 0.4 });
    if (q.lid) add({ name: 'Lid', type: 'path', soft: false, pts: [[-W / 2 - 1.5, -H + 0.5], [-W / 2 - 1.5, -H - 3], [W / 2 + 1.5, -H - 3], [W / 2 + 1.5, -H + 0.5]], ramp: 'main', tone: 0.8, shade: 0.4, rim: 0.4, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
    data.contact = { w: W * 1.08, a: 0.34 };
    data.rests = 'floor';
  } else {
    // books: a few lying stacked, or standing with the last leaning
    const n = Math.round(q.n);
    const cols = [q.main, ...FAMILIES.books.main.filter((c) => c !== q.main).sort(() => r() - 0.5)];
    let y = 0;
    for (let i = 0; i < n; i++) {
      const th = r.range(3.2, 5.2);
      const L = H * q.w * r.range(0.85, 1.1);
      const x = r.range(-2.5, 2.5);
      const tilt = q.lean && i === n - 1 ? r.range(-8, 8) : r.range(-2, 2);
      const t = tilt * DEG;
      const corners = [[-L / 2, 0], [-L / 2, -th], [L / 2, -th], [L / 2, 0]].map(([cx2, cy2]) => [x + cx2 * Math.cos(t) - cy2 * Math.sin(t), y + cx2 * Math.sin(t) + cy2 * Math.cos(t)]);
      const book = add({ name: 'Book', type: 'path', soft: false, pts: corners, ramp: cols[i % cols.length], tone: 0.9 + r() * 0.4, shade: 0.5, rim: 0.35, cast: i ? 0.45 : 0 });
      add({ name: 'Pages', type: 'path', soft: false, pts: [[x + L / 2 - 2.2, y - 0.7], [x + L / 2 - 2.2, y - th + 0.7], [x + L / 2 + 0.2, y - th + 0.7], [x + L / 2 + 0.2, y - 0.7]], ramp: 'cream', tone: 0.6, shade: 0.2, outline: false, clip: book.id, texture: 'stripes' });
      if (q.bands) add({ name: 'Band', type: 'line', pts: [[x - L / 2 + 3, y - th], [x - L / 2 + 3, y]], ramp: 'accent', tone: 1, w: 1.1, clip: book.id });
      y -= th;
    }
    data.contact = { w: H * q.w * 1.1, a: 0.3 };
  }
  data.name = `${f.name} (${q.main})`;
  data.params = q;
  return data;
}

// ---------- backdrops ----------
// Distant silhouettes in layers, farther ones paler and nearer the sky (the art bible's air): a base to place in a
// room's back layer or to paint over (the Art tool saves a picture of it).
export const BACKDROPS = {
  mountains: { name: 'Mountains', main: 'slate', accent: 'cream' },
  treeline: { name: 'Tree line', main: 'leaf', accent: 'moss' },
  rooftops: { name: 'Rooftops', main: 'peach', accent: 'butter' },
  hills: { name: 'Rolling hills', main: 'leaf', accent: 'sage' },
};
export function backdropPiece(kind, seed, { main, accent, size = 1 } = {}) {
  const r = rngOf(seed);
  const def = BACKDROPS[kind] ?? BACKDROPS.mountains;
  const { data, add } = bench({ name: def.name, rests: 'free', layer: 'back', cat: 'Backdrop', main: main ?? def.main, accent: accent ?? def.accent, light: -100 });
  const W = r.range(420, 640) * size;
  // (a layer at a depth: 0 far, 1 near; farther is paler, flatter-lit and fainter)
  const look = (depth) => ({ tone: 0.15 + depth * 0.75, shade: 0.2 + depth * 0.35, rim: 0.15 + depth * 0.25, alpha: Math.round((0.55 + depth * 0.45) * 100) / 100 });
  if (kind === 'mountains') {
    for (const depth of [0, 0.5, 1]) {
      const peaks = r.int(3, 5);
      // (the far range the tallest, peeking over the nearer ones)
      const h0 = (110 - depth * 50) * size;
      const pts = [[-W / 2, 0]];
      for (let i = 0; i <= peaks * 2; i++) {
        const x = -W / 2 + (i / (peaks * 2)) * W + r.range(-14, 14);
        const up = i % 2 ? h0 * r.range(0.9, 1.6) : h0 * r.range(0.35, 0.6);
        pts.push([Math.max(-W / 2, Math.min(W / 2, x)), -up]);
      }
      pts.push([W / 2, 0]);
      const range = add({ name: `Range (${depth ? (depth === 1 ? 'near' : 'middle') : 'far'})`, type: 'path', pts, sharp: [0, pts.length - 1], ramp: 'main', ...look(depth) });
      // (snow on the tallest peaks)
      if (depth < 1) {
        const top = Math.min(...pts.map((p) => p[1]));
        add({ name: 'Snow', type: 'path', pts: [[-W / 2, top - 4], [W / 2, top - 4], [W / 2, top * 0.74], [W * 0.25, top * 0.8], [-W * 0.25, top * 0.7], [-W / 2, top * 0.76]], ramp: 'accent', tone: 0, shade: 0.15, outline: false, clip: range.id, alpha: Math.min(1, look(depth).alpha + 0.2) });
      }
    }
  } else if (kind === 'treeline') {
    for (const depth of [0, 0.5, 1]) {
      const rad = (16 + depth * 8) * size;
      const lift = (1 - depth) * 26 * size;
      const circles = [];
      const pines = [];
      for (let x = -W / 2 + rad * 0.5; x < W / 2; x += rad * r.range(0.9, 1.5)) {
        // (round crowns of different heights, a pointed pine now and then)
        if (r() < 0.22) pines.push({ x, y: -rad * r.range(2.4, 3.6) - lift, w: rad * r.range(0.8, 1.1) });
        else circles.push({ x, y: -rad * r.range(0.5, 2) - lift, r: rad * r.range(0.75, 1.3) });
      }
      // (the canopy's top: across, the highest any crown reaches there)
      const top = (x) => {
        let y = -lift * 0.6;
        for (const c of circles) {
          const d = x - c.x;
          if (Math.abs(d) < c.r) y = Math.min(y, c.y - Math.sqrt(c.r * c.r - d * d));
        }
        for (const q of pines) {
          const d = Math.abs(x - q.x);
          if (d < q.w) y = Math.min(y, q.y + (d / q.w) * Math.abs(q.y + lift) * 0.85);
        }
        return y;
      };
      const pts = [[-W / 2, 0]];
      for (let x = -W / 2; x <= W / 2 + 0.1; x += 6) pts.push([x, top(x)]);
      pts.push([W / 2, 0]);
      add({ name: `Trees (${depth ? (depth === 1 ? 'near' : 'middle') : 'far'})`, type: 'path', soft: false, pts, ramp: depth === 1 ? 'main' : 'accent', texture: depth === 1 ? 'leaves' : undefined, seed: r.int(1, 99), ...look(depth) });
    }
  } else if (kind === 'rooftops') {
    for (const depth of [0, 1]) {
      let x = -W / 2;
      while (x < W / 2 - 30) {
        const w = r.range(34, 64) * size;
        const hh = r.range(36, 70) * size * (0.75 + depth * 0.25);
        const roof = r.range(16, 28) * size;
        const x2 = Math.min(W / 2, x + w);
        const house = add({ name: 'House', type: 'path', soft: false, pts: [[x, 0], [x, -hh], [(x + x2) / 2, -hh - roof], [x2, -hh], [x2, 0]], ramp: 'main', ...look(depth * 0.8) });
        if (r() < 0.5) add({ name: 'Chimney', type: 'path', soft: false, pts: [[x + w * 0.66, -hh - roof * 0.3], [x + w * 0.66, -hh - roof * 0.85], [x + w * 0.78, -hh - roof * 0.85], [x + w * 0.78, -hh - roof * 0.1]], ramp: 'main', ...look(depth * 0.8) });
        if (depth === 1) {
          for (let k = 0, n = r.int(1, 3); k < n; k++) {
            const wx = x + w * r.range(0.2, 0.7);
            const wy = -hh * r.range(0.35, 0.75);
            add({ name: 'Lit window', type: 'path', soft: false, pts: [[wx, wy], [wx + 5, wy], [wx + 5, wy + 6], [wx, wy + 6]], ramp: 'accent', tone: 0.3, shade: 0, flat: true, outline: false, clip: house.id });
          }
        }
        x = x2 + r.range(-6, 10);
      }
    }
  } else {
    for (const depth of [0, 0.5, 1]) {
      // (the far hills higher up, the near ones low and round)
      const amp = (46 - depth * 16) * size;
      const base = (1 - depth) * 40 * size;
      const n = 6;
      const pts = [[-W / 2, 0]];
      const ph = r() * 6;
      const fr = r.range(0.8, 1.3);
      for (let i = 0; i <= n; i++) pts.push([-W / 2 + (i / n) * W, -base - amp * (0.5 + 0.5 * Math.sin(ph + i * fr))]);
      pts.push([W / 2, 0]);
      add({ name: `Hills (${depth ? (depth === 1 ? 'near' : 'middle') : 'far'})`, type: 'path', pts, sharp: [0, pts.length - 1], ramp: depth > 0.6 ? 'main' : 'accent', ...look(depth) });
    }
  }
  return data;
}
