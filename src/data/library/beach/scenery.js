// The water pack's background kit (docs/library.md "A background set"): skies for every hour, layers far to near
// that tile across their width (shapes coming round at both ends, ridge lines meeting), drawn in the studio's piece
// format and painted by the game's own painter through the Library tool (tools/studio/core/librarydraw.js
// bgPainter): far layers paler and simpler, the most detail in the middle and near, the foreground dark framing.
// Big strips are flat-filled (no body light), so tiles meet without a seam; their ink is a soft edge line of their
// own deep colour. Every set is a pure function of its seed (never Math.random). Shared by the pack's eleven themes.
import { seeded, r1, DEG, lumpPts, unionPts, leafPts } from '../../../render/roompieces/nature.js';
import { hashStr, spine, ribbonOf, frond, tuftPts, starPts, rrect, ovalPts, sagLine, wavePts } from './kit.js';

const { sin, cos, abs, min, max, PI, round, hypot } = Math;
const TAU = PI * 2;
export const VIEW = { w: 640, h: 360 };
export const HOURS = ['dawn', 'day', 'golden', 'dusk', 'night'];

// A layer's own shapes being built: ids l1, l2... (a layer is painted as one piece, so its clips stay inside it).
export function layerBench() {
  const shapes = [];
  const add = (s) => {
    const o = { id: `l${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = o.pts.map(([x, y]) => [r1(x), r1(y)]);
    if (o.e) o.e = { cx: r1(o.e.cx), cy: r1(o.e.cy), rx: r1(o.e.rx), ry: r1(o.e.ry), ...(o.e.a ? { a: round(o.e.a) } : {}) };
    shapes.push(o);
    return o;
  };
  return { shapes, add };
}
// (the nearest copy of x0 to x on a ring w wide)
export const wrapD = (x, x0, w) => {
  let d = x - x0;
  d -= Math.round(d / w) * w;
  return d;
};
// A height that tiles across w: soft waves of whole cycles (1, 2, 3...) at their own phases.
export function tileWave(r, w, { amp = 10, waves = [1, 2, 3], base = 0 } = {}) {
  const parts = waves.map((k, i) => ({ k, a: amp / (i + 1) ** 0.9 * r.range(0.6, 1), ph: r() * TAU }));
  return (x) => base + parts.reduce((s, p) => s + p.a * sin((TAU * p.k * x) / w + p.ph), 0);
}
// A top line across [0, w] from a height function (the same at both ends when f tiles).
export function lineOf(f, w, step = 8) {
  const n = max(8, round(w / step));
  return Array.from({ length: n + 1 }, (_, i) => [(w * i) / n, f((w * i) / n)]);
}
// A body under a top line, down to `bottom`: flat-filled, no ink (tiles meet without a seam).
export function bodyUnder(add, top, w, bottom, o) {
  return add({ type: 'path', soft: false, pts: [...top, [w, bottom], [0, bottom]], flat: true, outline: false, shade: 0, ...o });
}
// A band between two lines (top left to right, bottom left to right).
export function band(add, top, bottom, o) {
  return add({ type: 'path', soft: false, pts: [...top, ...[...bottom].reverse()], flat: true, outline: false, shade: 0, ...o });
}
// A soft edge line along a top (the layer's ink, in its own deep colour).
export function edgeLine(add, top, o) {
  return add({ name: 'Edge', type: 'line', pts: top, w: 1.1, alpha: 0.5, ...o });
}
// Places along a layer's top that keep apart: draw(add, x, y, r) at each.
export function alongTop(add, top, seed, w, { n = 4, gap = 50, margin = 0, filter = () => true, draw }) {
  const r = seeded(seed);
  const xs = [];
  for (let t = 0; t < n * 40 && xs.length < n; t++) {
    const x = r.range(margin, w - margin);
    if (!filter(x)) continue;
    if (xs.every((q) => abs(wrapD(q, x, w)) >= gap)) xs.push(x);
  }
  xs.sort((a, b) => a - b);
  for (const x of xs) draw(add, x, top(x), r);
  return xs;
}

// ---------- sky things ----------
// A soft cloud: a heap of round puffs, flat underneath, its underside a shade deeper.
export function cloud(add, r, x, y, s, { ramp = 'cream', under = 'sky', alpha = 0.95, tone = 0.15 } = {}) {
  const n = r.int(4, 6);
  const circles = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const rr = s * (0.42 + 0.5 * sin(PI * t)) * r.range(0.85, 1.1);
    circles.push({ x: x + (t - 0.5) * s * 2.6, y: y - rr * 0.55, r: rr });
  }
  const pts = unionPts(circles, 36, y + s * 0.12);
  const c = add({ name: 'Cloud', type: 'path', pts, ramp, tone, flat: true, outline: false, alpha });
  add({ name: 'Cloud shade', type: 'path', pts: [[x - s * 2, y - s * 0.2], [x + s * 2, y - s * 0.1], [x + s * 2, y + s], [x - s * 2, y + s]], ramp: under, tone: 0.6, flat: true, outline: false, alpha: 0.45, clip: c.id });
  return c;
}
// A band of clouds across a tile.
export function cloudLayer(seed, w, { n = 3, y = 0, s = 20, ramp = 'cream', under = 'sky', spread = 30, alpha = 0.95 } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5 + r.range(-0.2, 0.2)) / n) * w;
    cloud(add, r, x, y + r.range(-spread, spread * 0.4), s * r.range(0.7, 1.25), { ramp, under, alpha });
  }
  return shapes;
}
// Glints on water: short soft dashes of light (never specks), few and spread.
export function glints(add, r, w, { y0 = 4, y1 = 60, n = 12, ramp = 'cream', len = [5, 14], alpha = 0.6, tone = 0.1 } = {}) {
  for (let i = 0; i < n; i++) {
    const x = r.range(0, w);
    const y = lerpN(y0, y1, (i + r()) / n);
    const L = r.range(len[0], len[1]) * (0.6 + 0.4 * ((y - y0) / max(1, y1 - y0)));
    add({ name: 'Glint', type: 'line', pts: [[x - L / 2, y], [x + L / 2, y]], ramp, tone, w: 1 + ((y - y0) / max(1, y1 - y0)) * 0.6, taper: true, alpha });
  }
}
const lerpN = (a, b, t) => a + (b - a) * t;
// Foam along a line (a wave's crest, the water's edge): a soft white ribbon, thicker in places.
export function foam(add, r, f, w, { dy = 0, th = 2.2, ramp = 'cream', tone = 0.1, alpha = 0.9, step = 8, name = 'Foam' } = {}) {
  const top = lineOf((x) => f(x) + dy - th * (0.5 + 0.5 * sin((x / w) * TAU * 7 + 1.3)) * 0.8, w, step);
  const bot = lineOf((x) => f(x) + dy + th * 0.5, w, step);
  return band(add, top, bot, { name, ramp, tone, alpha });
}

// ---------- scenery pieces ----------
// A far island on the horizon: a low soft hump, a few little palms on it.
export function island(add, r, x, y, w, h, { ramp = 'leaf', tone = 1.6, trunk = 'bark', palms = 3, sand = null } = {}) {
  const pts = lumpPts(r, x, y - h * 0.45, w / 2, h * 0.75, 0.12, 16, y + 1);
  if (sand) add({ name: 'Island beach', type: 'path', pts: [[x - w * 0.56, y + 1], [x - w * 0.4, y - 2.4], [x + w * 0.4, y - 2.4], [x + w * 0.56, y + 1]], ramp: sand, tone: 0.8, flat: true, outline: false });
  const b = add({ name: 'Island', type: 'path', pts, ramp, tone, flat: true, outline: false });
  for (let i = 0; i < palms; i++) {
    const px = x + (i - (palms - 1) / 2) * w * 0.22 + r.range(-3, 3);
    const top = y - h * (0.85 - abs(i - (palms - 1) / 2) * 0.2);
    bgPalm(add, r, px, top + 2, h * r.range(0.55, 0.8), r.range(-12, 12), { ramp, tone: tone + 0.2, trunk, flat: true, scale: 0.45 });
  }
  return b;
}
// A palm for a background: a curved trunk and a crown of simple fronds (flat when far).
export function bgPalm(add, r, x, y, h, lean, { ramp = 'leaf', ramp2 = null, tone = 1.1, trunk = 'bark', flat = false, scale = 1, nuts = null } = {}) {
  const sp = spine(x, y + 1, h, -90 + lean, -lean * 0.8, 6);
  add({ name: 'Palm trunk', type: 'path', pts: ribbonOf(sp, 5.4 * scale + 1.6, 2.8 * scale + 1), ramp: trunk, tone: tone + 0.1, flat, outline: !flat, shade: flat ? 0 : 0.5, rim: flat ? 0 : 0.4, texture: flat ? undefined : 'scales', seed: 3 });
  const [cx, cy] = sp[sp.length - 1];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const a = lerpN(-168, -12, u) + r.range(-8, 8);
    const up = 1 - abs(u - 0.5) * 2;
    const len = (h * 0.32 + 8) * r.range(0.85, 1.1) * (0.9 + 0.2 * (1 - up));
    const back = i % 2 === 1;
    if (flat) add({ name: 'Frond', type: 'path', pts: leafPts(cx, cy, len, len * 0.2, a + (a < -90 ? -1 : 1) * 25 * (1 - up), 0.4).map(([px, py]) => [px, py + abs(px - cx) * 0.25 * (1 - up)]), sharp: [0, 4], ramp, tone: tone + (back ? 0.4 : 0), flat: true, outline: false });
    else frond(add, r, { x: cx, y: cy, len, ang: a, bend: (a < -90 ? -1 : 1) * r.range(50, 75) * (0.6 + 0.4 * (1 - up)), w: len * 0.32, teeth: 6, ramp: back && ramp2 ? ramp2 : ramp, tone: tone + (back ? 0.3 : 0), cast: 0, rib: false, shade: 0.4 });
  }
  if (nuts && !flat) for (let k = 0; k < 2; k++) add({ name: 'Coconut', type: 'ellipse', e: { cx: cx - 2 + k * 4, cy: cy + 3.5, rx: 2.6, ry: 2.5 }, ramp: nuts, tone: 1.9, shade: 0.4, rim: 0.3 });
  return [cx, cy];
}
// A grass tuft for a background or the foreground framing.
export function bgTuft(add, r, x, y, w, h, { ramp = 'leaf', tone = 1.2, n, lean = 0, flat = false } = {}) {
  const t = tuftPts(r, x, w, h, n ?? max(3, round(w / 3.4)), lean, y);
  return add({ name: 'Grass', type: 'path', pts: t.pts, sharp: t.sharp, ramp, tone, flat, outline: !flat, shade: flat ? 0 : 0.45, rim: flat ? 0 : 0.35 });
}
// A far boat with a sail: a little hull and one or two soft triangle sails.
export function bgSail(add, r, x, y, s, { hull = 'cream', sail = 'cream', sail2 = null, tone = 0.6 } = {}) {
  add({ name: 'Hull', type: 'path', pts: [[x - s, y - s * 0.3], [x + s, y - s * 0.3], [x + s * 0.7, y + s * 0.1], [x - s * 0.7, y + s * 0.1]], soft: false, ramp: hull, tone: tone + 0.8, flat: true, outline: false });
  add({ name: 'Sail', type: 'path', pts: [[x - s * 0.1, y - s * 0.35], [x - s * 0.1, y - s * 2.2], [x + s * 0.85, y - s * 0.4]], sharp: [0, 1, 2], ramp: sail, tone, flat: true, outline: false });
  if (sail2) add({ name: 'Jib', type: 'path', pts: [[x - s * 0.2, y - s * 0.35], [x - s * 0.2, y - s * 1.8], [x - s * 0.85, y - s * 0.4]], sharp: [0, 1, 2], ramp: sail2, tone, flat: true, outline: false });
}

// ---------- the foreground ----------
// Fronds hanging into the view from its top (a palm or a tropical tree just out of sight), dark framing.
export function hangingFronds(seed, w, { x = 60, n = 4, len = 90, ramp = 'leaf', tone = 2, side = -1 } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let i = 0; i < n; i++) {
    const a = side < 0 ? lerpN(20, 95, i / max(1, n - 1)) : lerpN(160, 85, i / max(1, n - 1));
    frond(add, r, { x: x + r.range(-10, 10), y: -12 + r.range(-6, 6), len: len * r.range(0.75, 1.1), ang: a + r.range(-6, 6), bend: side * -r.range(10, 30), w: len * 0.3, teeth: 8, ramp, tone, cast: 0, rib: false, shade: 0.3 });
  }
  return shapes;
}
// Grass and leaves along the bottom edge (y 0 = the view's bottom), dark framing.
export function bottomGrass(seed, w, { n = 3, ramp = 'leaf', tone = 2.2, h = 40, spots = null } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const xs = spots ?? Array.from({ length: n }, (_, i) => ((i + 0.3 + r.range(0, 0.4)) / n) * w);
  for (const x of xs) {
    for (let k = 0; k < 3; k++) bgTuft(add, r, x + (k - 1) * 16 + r.range(-4, 4), 4, r.range(26, 40), h * r.range(0.6, 1.1), { ramp, tone: tone + k * 0.15, lean: r.range(-0.6, 0.6) });
  }
  return shapes;
}

// ---------- underwater ----------
// The water from the surface down at every hour: the "sky" of an underwater set (bright near the top, deeper blue
// below), the sun a soft glow coming through the surface (its disc kept just above the view).
export function waterSkies({ glowAll = 0 } = {}) {
  const st = glowAll ? { stars: glowAll } : {};
  return {
    dawn: { stops: [[0, '#b8dcea'], [0.28, '#7ab4d8'], [0.7, '#3c66a6'], [1, '#283a78']], sun: { x: 0.28, y: -0.07, r: 20, c: '#ffd8c8' }, ...st },
    day: { stops: [[0, '#a6eef4'], [0.3, '#4cc6e2'], [0.72, '#2a88c4'], [1, '#1e5898']], sun: { x: 0.34, y: -0.07, r: 22, c: '#f4ffff' }, ...st },
    golden: { stops: [[0, '#dcecb4'], [0.3, '#7ccac0'], [0.72, '#3a7aa8'], [1, '#26487e']], sun: { x: 0.7, y: -0.07, r: 22, c: '#fff0b8' }, ...st },
    dusk: { stops: [[0, '#bc9edc'], [0.34, '#5a7ab8'], [0.76, '#2e4282'], [1, '#1e2858']], sun: { x: 0.5, y: -0.07, r: 18, c: '#f0b8d8' }, ...st },
    night: { stops: [[0, '#304c8c'], [0.42, '#1e3266'], [1, '#141e48']], moon: { x: 0.6, y: -0.07, r: 16, c: '#c8d8ff' }, stars: glowAll || 0 },
  };
}
// The surface seen from below: a bright rippling ceiling along the top of the view (y 0 = its lower edge).
export function surfaceFromBelow(seed, w, { ramp = 'cream', alpha = 0.4 } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const f = tileWave(r, w, { amp: 3, waves: [4, 7] });
  bodyUnder(add, lineOf(() => -60, w), w, 0, { name: 'Surface', ramp, tone: 0.1, alpha: alpha * 0.6, pts: [[0, -60], [w, -60], ...lineOf(f, w).reverse()] });
  for (let k = 0; k < 3; k++) {
    const g = tileWave(r, w, { amp: 2.2, waves: [5, 9], base: 6 + k * 9 });
    add({ name: 'Ripple light', type: 'line', pts: lineOf(g, w, 6), ramp, tone: 0.1, w: 1.6 - k * 0.4, alpha: alpha * (0.8 - k * 0.22) });
  }
  return shapes;
}
// Shafts of sunlight slanting down through the water: soft, see-through, narrow at the top, fading as they go.
export function lightShafts(seed, w, { n = 5, top = -330, bottom = -20, lean = 60, ramp = 'cream', alpha = 0.16 } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5 + r.range(-0.25, 0.25)) / n) * w;
    const w0 = r.range(6, 16);
    const w1 = w0 * r.range(2.4, 3.6);
    const L = lean * r.range(0.8, 1.2);
    for (const [k, a] of [[1, alpha], [0.5, alpha * 1.2]]) add({ name: 'Light shaft', type: 'path', soft: false, pts: [[x - w0 * k, top], [x + w0 * k, top], [x + L + w1 * k, bottom - (1 - k) * 60], [x + L - w1 * k, bottom - (1 - k) * 60]], ramp, tone: 0.1, flat: true, outline: false, alpha: a * r.range(0.7, 1.1), blur: 3 });
  }
  return shapes;
}
// A sandy sea floor under a top line: flat sand, soft ripples in it, a darker band low down.
export function seaFloor(add, r, f, w, { ramp = 'sand', tone = 1.5, bottom = 120, ripples = 8 } = {}) {
  bodyUnder(add, lineOf(f, w, 6), w, bottom, { name: 'Sea floor', ramp, tone, texture: 'speckle', seed: 5 });
  for (let i = 0; i < ripples; i++) {
    const x = r.range(0, w);
    const L = r.range(18, 40);
    const yy = f(x) + r.range(5, 30);
    add({ name: 'Sand ripple', type: 'line', pts: [[x - L / 2, yy], [x, yy - 1.4], [x + L / 2, yy]], ramp, tone: tone + 0.7, w: 0.9, taper: true, alpha: 0.7 });
  }
  band(add, lineOf((x) => f(x) + 22, w), lineOf(() => bottom, w), { name: 'Floor shade', ramp, tone: tone + 1, alpha: 0.3 });
  edgeLine(add, lineOf(f, w, 6), { ramp, tone: tone + 1.1, alpha: 0.45 });
}
// A far reef or rock line: soft rounded mounds and a few spires along a top, flat (far: no ink).
export function reefLine(add, r, w, { base = 0, amp = 26, spires = 3, ramp = 'stone', tone = 1.6, bottom = 160, name = 'Far reef' } = {}) {
  const f = tileWave(r, w, { amp: amp * 0.35, waves: [2, 3, 5], base });
  const bumps = Array.from({ length: spires }, () => ({ x: r.range(0, w), h: amp * r.range(0.7, 1.4), wd: r.range(14, 30) }));
  const g = (x) => f(x) - bumps.reduce((m, b) => { const d = abs(wrapD(x, b.x, w)); return d < b.wd ? max(m, b.h * Math.cos((d / b.wd) * PI / 2) ** 1.5) : m; }, 0);
  bodyUnder(add, lineOf(g, w, 5), w, bottom, { name, ramp, tone });
  return g;
}

// ---------- a background set ----------
// Assembles a set as the studio's Library tool reads it (tools/studio/core/library.js skyAt, bgIn, hourLight):
// its sky by hour ({ stops, sun or moon, stars }), its layers far to near, fog, the foreground, each hour's light
// ({ tint, a, lamps: [{ layer, x, y, r, c, k }] }), its seasons ({ swap, sky, layers: { id: { add } } }).
export function bgSet({ theme, id, seed, name, tags, sky, layers, fog = [], foreground = [], lights = {}, seasons = null, hint, glows = null }) {
  const out = { id: `${theme}_${id}_${seed}`, name, theme, family: id, seed, tags, season: 'all', w: VIEW.w, h: VIEW.h, hint: hint ?? `${name}: a background from the art library`, sky, layers, fog, foreground, lights };
  if (glows?.length) out.glows = glows;
  if (seasons && Object.keys(seasons).length) out.seasons = seasons;
  return out;
}
// A background family: draft(seed) gives a whole set (the Library tool shows it and keeps it).
export function bgFamily(theme, id, name, draw) {
  return { id, name, kind: 'background', draft: (seed) => draw(seeded(seed * 31 + hashStr(`${theme}/${id}`)), seed) };
}

// ---------- effects ----------
// A library effect: the studio's effect format plus the library's fields.
export function fxOf(theme, id, name, { cat, element = 'water', size = 'hit', loop = false, dur, tags = [], layers }) {
  return { id: `${theme}_${id}`, name, theme, tags: [...new Set([cat, element, ...tags].filter(Boolean))], cat, element, size, loop, dur, layers: layers.map((l, i) => ({ id: `l${i + 1}`, ...l })) };
}
export { DEG, lumpPts, unionPts, seeded, hashStr };
