// Savanna (docs/library.md, pack 2 "Dry, hot and high"): golden grass, long light. The theme's generators: its prop
// families (each `draft(seed, { season, time })` a whole library prop, pure and seeded, never Math.random), its
// background sets and its effects; drawn with the pack's kit (../desert/kit.js, ../desert/scenery.js). The wild and
// the safari side by side: umbrella acacias and baobabs, granite kopjes and a watering hole, a canvas safari tent,
// an open jeep, a tethered hot-air balloon and a sundowner table.
import { family, wobble, strata, shadeSide, rect, rrect, arc, sym, tube, smoothLine, sagLine, turn, flame, glowAt, LIT, rock, pot, barrel, crate, sack, post, hangLantern, awning, tuft, cushion, starPts, arrowPts, wheel, lumpPts, unionPts, leafPts, DEG } from '../desert/kit.js';
import { VIEW, layerBench, lineOf, bodyUnder, cloudBand, mountainLayer, hillLayer, alongTop, bgSet, bgFamily, fxOf } from '../desert/scenery.js';
import { flower, seeded } from '../../../render/roompieces/nature.js';

export const THEME = 'savanna';
export const PALETTE = {
  savanna_grass: ['#f5f1e0', '#e8daa0', '#e2bc5a', '#bd7b29', '#633b22'],
  savanna_tawny: ['#e3dac4', '#d2b589', '#c4884a', '#874e31', '#3b211c'],
  savanna_leaf: ['#c4d0b9', '#99b686', '#6a9a56', '#3e6139', '#213121'],
  savanna_bark: ['#d4d2cb', '#b4ac9f', '#948572', '#63554c', '#302521'],
  savanna_earth: ['#dbc2b6', '#ca8d7b', '#b85040', '#752d2f', '#371b21'],
  savanna_sky: ['#e4f2f6', '#b0daed', '#6ab3e7', '#2a6fd0', '#263973'],
  savanna_cloth: ['#f0d1d3', '#e58f9d', '#e04870', '#ad245f', '#541c3e'],
  savanna_bead: ['#b2dbdb', '#76c3cb', '#3ca0b8', '#2a5973', '#1a2837'],
  savanna_deep: ['#b9a9c6', '#8e76ac', '#614d89', '#3b2f50', '#272131'],
};
const GRASS = 'savanna_grass';
const TAWNY = 'savanna_tawny';
const LEAF = 'savanna_leaf';
const BARK = 'savanna_bark';
const EARTH = 'savanna_earth';
const SKY = 'savanna_sky';
const CLOTH = 'savanna_cloth';
const BEAD = 'savanna_bead';
const DEEP = 'savanna_deep';
const F = (id, name, cat, tags, draw, base = {}) => family(THEME, id, name, cat, tags, draw, { main: base.main ?? GRASS, accent: base.accent ?? TAWNY, ...base });

function earthMound(add, r, x, w, h = 3.5, name = 'Red earth') {
  const pts = [[x - w / 2, 0.6]];
  for (let i = 1; i < 6; i++) pts.push([x - w / 2 + (i / 6) * w, -h * Math.sin((i / 6) * Math.PI) * r.range(0.8, 1.15)]);
  pts.push([x + w / 2, 0.6]);
  return add({ name, type: 'path', pts, sharp: [0, pts.length - 1], ramp: EARTH, tone: 1.5, shade: 0.45, rim: 0.5 });
}
const grassTuft = (add, r, x, y = 0, h = 12, ramp = GRASS, tone = 1.6) => tuft(add, r, { x, y, h, n: 6, ramp, tone, spread: 36, w: 1.4 });
// A flat, layered crown (an acacia's): soft lobes in a wide band, its underside in shade, its top lit.
function flatCrown(add, r, cx, cy, w, h, { ramp = LEAF, tone = 1.3, name = 'Crown' } = {}) {
  const lobes = [];
  const n = Math.max(5, Math.round(w / 12));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const mid = 1 - Math.abs(t - 0.5) * 1.4;
    lobes.push({ x: cx - w / 2 + t * w, y: cy - h * 0.25 * mid + r.range(-1.5, 1.5), r: h * r.range(0.5, 0.68) * (0.75 + mid * 0.4) });
  }
  const pts = unionPts(lobes, 48, cy + h * 0.42);
  const c = add({ name, type: 'path', pts, ramp, tone, shade: 0.6, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.35 });
  add({ name: 'Crown underside', type: 'path', soft: false, pts: [[cx - w, cy + h * 0.05], [cx + w, cy + h * 0.05], [cx + w, cy + h], [cx - w, cy + h]], ramp, tone: tone + 1.1, flat: true, outline: false, clip: c.id, alpha: 0.55 });
  add({ name: 'Lit top', type: 'path', pts: unionPts(lobes.map((l) => ({ ...l, x: l.x - 1.5, y: l.y - l.r * 0.45, r: l.r * 0.55 })), 36), ramp, tone: tone - 0.6, flat: true, outline: false, clip: c.id, alpha: 0.5, blur: 0.8 });
  return { c, pts };
}

// ---------- trees and plants ----------
const acacia = F('acacia', 'Umbrella acacia', 'Plants and trees', ['plant', 'tree', 'tall'], ({ r, add, season }) => {
  const H = r.range(66, 84);
  const W = r.range(84, 110);
  const lean = r.range(-10, 10);
  const trunk = smoothLine([[0, 0], [lean * 0.3 + r.range(-3, 3), -H * 0.35], [lean * 0.7, -H * 0.62], [lean, -H * 0.8]], 3);
  const T = tube(trunk, 3.6, 2.2, { round0: false });
  const tr = add({ name: 'Trunk', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: BARK, tone: 1.4, shade: 0.6, rim: 0.4 });
  add({ name: 'Bark line', type: 'line', pts: trunk.map(([x, y]) => [x + 0.8, y]), ramp: BARK, tone: 2.6, w: 0.8, clip: tr.id });
  const fork = trunk[6] ?? trunk[trunk.length - 3];
  const branches = [];
  for (const k of [-1, -0.4, 0.4, 1]) {
    const bx = lean + k * W * 0.32;
    const by = -H + r.range(2, 8);
    branches.push([bx, by]);
    add({ name: 'Branch', type: 'path', pts: tube(smoothLine([fork, [(fork[0] + bx) / 2, (fork[1] + by) / 2 - 3], [bx, by]], 3), 1.7, 1), ramp: BARK, tone: 1.6, shade: 0.5, rim: 0.4 });
  }
  const ramp = season === 'autumn' ? GRASS : LEAF;
  const tone = season === 'autumn' ? 1.7 : season === 'summer' ? 1.1 : 1.35;
  const cr = flatCrown(add, r, lean, -H, W, r.range(14, 18), { ramp, tone, name: 'Flat crown' });
  if (r.chance(0.6)) flatCrown(add, r, lean + r.pick([-1, 1]) * W * 0.28, -H + 12, W * 0.4, 10, { ramp, tone: tone + 0.2, name: 'Lower crown' });
  earthMound(add, r, 0, 44, 4);
  grassTuft(add, r, -16, 0, 14);
  grassTuft(add, r, 18, 0, 11);
  return { contact: { w: 46, a: 0.3 }, moves: { kind: 'sway', parts: [cr.c.id], pivot: [lean, -H], amp: 1.6, period: 3.8 }, hint: 'a flat-topped umbrella acacia; greener in the wet summer, yellowing in autumn', tags: season !== 'all' ? [season] : [] };
}, { seasons: ['summer', 'autumn'], main: LEAF, accent: BARK });

const baobab = F('baobab', 'Baobab', 'Plants and trees', ['plant', 'tree', 'big'], ({ r, rv, add, season }) => {
  const H = r.range(58, 74);
  const W = r.range(34, 44);
  const { pts, sharp } = sym([[0, -H], [-W * 0.32, -H], [-W * 0.38, -H * 0.82], [-W * 0.5, -H * 0.45], [-W * 0.54, -H * 0.15], [-W * 0.64, 0], [0, 0]], 0, [1, 5]);
  const tr = add({ name: 'Trunk', type: 'path', pts, sharp, ramp: BARK, tone: 1.25, shade: 0.65, rim: 0.5 });
  for (const k of [0.3, 0.55, 0.78]) add({ name: 'Wrinkle', type: 'line', pts: [[-W * 0.4, -H * k], [-W * 0.1, -H * k + 1.4], [W * 0.2, -H * k - 0.6], [W * 0.45, -H * k + 1]], ramp: BARK, tone: 2.2, w: 0.8, taper: true, clip: tr.id, alpha: 0.7 });
  shadeSide(add, tr.id, { cx: W * 0.42, cy: -H * 0.45, rx: W * 0.32, ry: H * 0.6, ramp: BARK, tone: 2.8, alpha: 0.4 });
  for (const k of [-0.25, 0.05, 0.3]) add({ name: 'Bark fold', type: 'line', pts: [[k * W, -4], [k * W * 0.92 + r.range(-2, 2), -H * 0.5], [k * W * 0.7, -H + 4]], ramp: BARK, tone: 2.5, w: 1, taper: true, clip: tr.id });
  const tips = [];
  for (let i = 0; i < 5; i++) {
    const k = -1 + (2 * i) / 4;
    const x0 = k * W * 0.26;
    const tip = [x0 + k * r.range(10, 16), -H - r.range(10, 18)];
    add({ name: 'Branch', type: 'path', pts: tube(smoothLine([[x0, -H + 3], [x0 + k * 5, -H - 6], tip], 3), 3, 1.6), ramp: BARK, tone: 1.4, shade: 0.5, rim: 0.4 });
    tips.push(tip);
  }
  for (const [x, y] of tips) {
    const c = add({ name: 'Leaf clump', type: 'path', pts: unionPts([{ x: x - 3, y, r: 5 }, { x: x + 3, y: y - 1.6, r: 5.4 }, { x, y: y - 4, r: 4.4 }], 22), ramp: LEAF, tone: 1.4, shade: 0.55, rim: 0.45, texture: 'leaves', seed: r.int(1, 99) });
    void c;
    if (season === 'spring') flower(add, x + rv.range(-2, 2), y + 3, 2.8, 5, 'cream', rv, 'butter');
  }
  earthMound(add, r, 0, W * 1.5, 4);
  grassTuft(add, r, W * 0.72, 0, 11);
  return { contact: { w: W * 1.4, a: 0.32 }, hint: 'a fat-trunked baobab with stubby branches; white flowers in spring', tags: season === 'spring' ? ['flowers'] : [] };
}, { seasons: ['spring'], main: BARK, accent: LEAF });

const tallGrass = F('tall_grass', 'Tall grass', 'Plants and trees', ['plant', 'grass'], ({ r, add, season }) => {
  const clumps = r.pick([2, 3]);
  const ids = [];
  const green = season === 'spring' || season === 'summer';
  for (let c = 0; c < clumps; c++) {
    const x = (c - (clumps - 1) / 2) * r.range(12, 16);
    const h = r.range(22, 32) * (c === Math.floor(clumps / 2) ? 1.12 : 0.92);
    ids.push(...tuft(add, r, { x, h, n: r.int(7, 9), ramp: green ? LEAF : GRASS, tone: green ? 1.2 : 1.55, spread: 30, w: 1.6 }));
    for (let k = 0; k < 3; k++) {
      const sx = x + r.range(-4, 4);
      const top = -h * r.range(1.05, 1.25);
      const st = add({ name: 'Seed stalk', type: 'line', pts: [[sx, -2], [sx + r.range(-3, 3), top * 0.5], [sx + r.range(-5, 5), top]], ramp: green ? LEAF : TAWNY, tone: 1.6, w: 1 });
      const hd = add({ name: 'Seed head', type: 'path', pts: leafPts(st.pts[2][0], top + 1, 7, 1.8, -90 + r.range(-25, 25), 0.4), ramp: green ? LEAF : TAWNY, tone: green ? 0.9 : 1.2, shade: 0.4, rim: 0.45 });
      ids.push(st.id, hd.id);
    }
  }
  return { contact: { w: clumps * 16, a: 0.2 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.35 }, hint: 'tall savanna grass, golden; green in the wet spring and summer', tags: green ? ['green'] : [] };
}, { seasons: ['spring'], main: GRASS, accent: TAWNY });

const aloe = F('aloe', 'Aloe', 'Plants and trees', ['plant', 'succulent', 'flowers'], ({ r, rv, add, season }) => {
  const n = r.int(9, 12);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const up = 1 - Math.abs(u - 0.5) * 2;
    const a = -170 + u * 160;
    const L = r.range(14, 20) * (0.55 + 0.45 * up);
    add({ name: 'Fleshy leaf', type: 'path', pts: leafPts(r.range(-1, 1), -1, L, 3.2, a, ((a + 90) / 90) * 0.9), ramp: LEAF, tone: 1.6 - (1 - up) * 0.5, shade: 0.55, rim: 0.5, cast: 0.35 });
  }
  const few = r.pick([1, 2]);
  const spikes = season === 'spring' ? 3 : few;
  const ids = [];
  for (let k = 0; k < spikes; k++) {
    const x = (k - (spikes - 1) / 2) * 7;
    const H = r.range(34, 44) - Math.abs(k - (spikes - 1) / 2) * 5;
    const st = add({ name: 'Flower stalk', type: 'line', pts: [[x * 0.3, -8], [x * 0.7, -H * 0.6], [x, -H]], ramp: LEAF, tone: 1.8, w: 1.4 });
    const sp = add({ name: 'Flower spike', type: 'path', pts: tube([[x, -H + 10], [x, -H - 2]], 3, 2), ramp: 'coral', tone: 1, shade: 0.5, rim: 0.5, gloss: 0.2 });
    add({ name: 'Spike tips', type: 'path', pts: tube([[x, -H - 1], [x, -H - 5]], 2, 1.4), ramp: 'butter', tone: 0.9, shade: 0.4, rim: 0.4 });
    ids.push(st.id, sp.id);
  }
  earthMound(add, r, 0, 36, 3.4);
  return { contact: { w: 34, a: 0.28 }, moves: { kind: 'sway', parts: ids, pivot: [0, -8], amp: 2, period: 3 }, hint: 'a spiky aloe with coral flower spikes; more of them in spring', tags: spikes === 3 ? ['flowers'] : [] };
}, { seasons: ['spring'], main: LEAF, accent: 'coral' });

const shrub = F('shrub', 'Flowering shrub', 'Plants and trees', ['plant', 'bush', 'flowers'], ({ r, rv, add, season }) => {
  const W = r.range(34, 44);
  const H = r.range(18, 24);
  for (let k = 0; k < 4; k++) add({ name: 'Twig', type: 'line', pts: [[(k - 1.5) * 3, 0], [(k - 1.5) * 6, -H * 0.6]], ramp: BARK, tone: 2, w: 1.2 });
  const lobes = Array.from({ length: 5 }, (_, k) => ({ x: (k - 2) * W * 0.2, y: -H * (0.7 + (k % 2) * 0.2), r: W * r.range(0.2, 0.26) }));
  const b = add({ name: 'Shrub', type: 'path', pts: unionPts(lobes, 36, -H * 0.3), ramp: LEAF, tone: 1.3, shade: 0.6, rim: 0.5, texture: 'leaves', seed: r.int(1, 99) });
  void b;
  const blooms = season === 'spring' ? 7 : season === 'winter' ? 0 : 3;
  for (let i = 0; i < blooms; i++) {
    const l = lobes[i % lobes.length];
    add({ name: 'Bloom cluster', type: 'path', pts: unionPts([{ x: l.x + rv.range(-3, 3), y: l.y - l.r * 0.5, r: 2.4 }, { x: l.x + rv.range(-3, 3) + 2, y: l.y - l.r * 0.4, r: 2 }], 16), ramp: r.pick(['coral', 'butter', CLOTH]), tone: 1, shade: 0.4, rim: 0.45, cast: 0.25 });
  }
  earthMound(add, r, 0, W + 8, 3);
  grassTuft(add, r, W * 0.55, 0, 10);
  rock(add, r, { x: -W * 0.55, w: 9, h: 6, ramp: BARK, tone: 1.4, cracks: 0, top: false, name: 'Stone' });
  return { contact: { w: W + 6, a: 0.28 }, moves: { kind: 'bend', parts: [b.id], root: [0, 0], stiff: 0.7 }, hint: 'a round savanna shrub; covered in blooms in spring', tags: season !== 'all' ? [season] : [] };
}, { seasons: ['spring'], main: LEAF, accent: 'coral' });

// ---------- rocks and ground ----------
const kopje = F('kopje', 'Kopje rocks', 'Rocks and formations', ['rock', 'granite', 'big'], ({ r, add }) => {
  const kind = r.pick(['pile', 'balanced']);
  if (kind === 'pile') {
    const spots = [[-22, 0, 34, 26], [10, 0, 40, 32], [-4, -24, 28, 22], [30, 0, 22, 16]];
    spots.forEach(([x, y, w, h], i) => rock(add, r, { x, y, w: w * r.range(0.92, 1.08), h: h * r.range(0.92, 1.08), ramp: BARK, tone: 1.15 + (i % 2) * 0.15, bands: 0, cracks: 1, wob: 0.1, name: 'Granite boulder', cast: y ? 0.5 : 0 }));
  } else {
    rock(add, r, { x: 0, w: 56, h: 22, ramp: BARK, tone: 1.2, bands: 0, cracks: 2, wob: 0.08, name: 'Base rock' });
    rock(add, r, { x: r.pick([-1, 1]) * 9, y: -19, w: 40, h: 17, ramp: BARK, tone: 1.05, bands: 0, cracks: 1, wob: 0.1, name: 'Balanced rock', cast: 0.55 });
    rock(add, r, { x: -24, w: 18, h: 12, ramp: BARK, tone: 1.3, bands: 0, cracks: 0, wob: 0.1, name: 'Small rock' });
  }
  grassTuft(add, r, -34, 0, 14);
  grassTuft(add, r, 36, 0, 12);
  earthMound(add, r, 0, 80, 4);
  return { contact: { w: 80, a: 0.32 }, name: kind === 'pile' ? 'Kopje rocks' : 'Balanced granite', hint: 'smooth granite boulders piled into a little hill' };
}, { main: BARK, accent: GRASS });

const clayMound = F('clay_mound', 'Clay spire', 'Rocks and formations', ['ground', 'mound', 'earth'], ({ r, add }) => {
  const H = r.range(40, 58);
  const W = r.range(20, 26);
  const spires = r.pick([1, 2]);
  const main = add({ name: 'Clay spire', type: 'path', pts: wobble(r, [[-W, 0], [-W * 0.7, -H * 0.25], [-W * 0.45, -H * 0.55], [-W * 0.24, -H * 0.82], [-W * 0.1, -H * 0.97], [W * 0.06, -H], [W * 0.2, -H * 0.86], [W * 0.38, -H * 0.6], [W * 0.62, -H * 0.3], [W, 0]], 0.8), sharp: [0, 8], ramp: EARTH, tone: 1.35, shade: 0.65, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  if (spires === 2) add({ name: 'Second spire', type: 'path', pts: wobble(r, [[W * 0.25, -H * 0.35], [W * 0.32, -H * 0.62], [W * 0.45, -H * 0.72], [W * 0.62, -H * 0.5], [W * 0.75, -H * 0.2]], 0.6), ramp: EARTH, tone: 1.2, shade: 0.6, rim: 0.5, outline: false, clip: main.id });
  shadeSide(add, main.id, { cx: W * 0.6, cy: -H * 0.4, rx: W * 0.5, ry: H * 0.6, ramp: EARTH, tone: 2.8, alpha: 0.4 });
  for (let i = 0; i < 4; i++) add({ name: 'Ridge', type: 'line', pts: [[(i - 1.5) * W * 0.3, -2], [(i - 1.5) * W * 0.18, -H * 0.5], [(i - 1.5) * W * 0.05, -H * 0.9]], ramp: EARTH, tone: 2.5, w: 1, taper: true, clip: main.id });
  add({ name: 'Lit side', type: 'line', pts: [[-W * 0.7, -H * 0.2], [-W * 0.4, -H * 0.58], [-W * 0.12, -H * 0.9]], color: 'rgba(255,236,220,0.4)', w: 2, taper: true, clip: main.id });
  grassTuft(add, r, W + 4, 0, 12);
  grassTuft(add, r, -W - 2, 0, 10);
  return { contact: { w: W * 2.4, a: 0.3 }, hint: 'a tall spire of baked red clay with grooved sides' };
}, { main: EARTH, accent: GRASS });

const waterhole = F('waterhole', 'Watering hole', 'Water and pools', ['water', 'pool', 'mud'], ({ r, add }) => {
  const W = r.range(90, 116);
  const H = r.range(14, 18);
  add({ name: 'Muddy bank', type: 'path', pts: lumpPts(r, 0, -H * 0.3, W / 2 + 10, H * 0.62, 0.04, 22, 0.6), ramp: EARTH, tone: 1.5, shade: 0.5, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  const w = add({ name: 'Water', type: 'path', pts: lumpPts(r, 0, -H * 0.36, W / 2, H * 0.46, 0.03, 22), ramp: BEAD, tone: 1.1, shade: 0.45, rim: 0.5, gloss: 0.35 });
  add({ name: 'Sky shine', type: 'path', pts: lumpPts(r, -W * 0.16, -H * 0.55, W * 0.2, H * 0.1, 0.05, 10), color: 'rgba(255,255,255,0.55)', flat: true, outline: false, clip: w.id, blur: 0.6 });
  const ids = [w.id];
  for (let i = 0; i < 3; i++) ids.push(add({ name: 'Ripple', type: 'line', pts: arc(r.range(-W * 0.3, W * 0.3), -H * r.range(0.25, 0.5), r.range(5, 9), 1.4, 200, 340, 8), ramp: BEAD, tone: 0.3, w: 0.9, clip: w.id }).id);
  for (const sx of [-1, 1]) {
    const x = sx * (W / 2 + 2);
    for (let k = 0; k < 4; k++) add({ name: 'Reed', type: 'path', pts: leafPts(x + k * 2.6 * sx, -2, r.range(14, 22), 1.4, -90 + sx * (k * 8 - 8), sx * 0.3), ramp: LEAF, tone: 1.3 + k * 0.1, shade: 0.4, rim: 0.4 });
  }
  rock(add, r, { x: W * 0.32, y: 1, w: 14, h: 8, ramp: BARK, tone: 1.3, cracks: 0, top: false });
  return { contact: { w: W + 10, a: 0.15 }, moves: { kind: 'water', parts: ids }, hint: 'a muddy watering hole with reeds at both ends' };
}, { main: BEAD, accent: EARTH });

const logBridge = F('log_bridge', 'Log bridge', 'Bridges', ['bridge', 'wood', 'platform'], ({ r, add }) => {
  const W = r.range(80, 96);
  for (const sx of [-1, 1]) add({ name: 'Bank', type: 'path', pts: [[sx * W * 0.32, 0.6], [sx * W * 0.36, -10], [sx * W * 0.58, -12], [sx * W * 0.62, 0.6]], ramp: EARTH, tone: 1.5, shade: 0.5, rim: 0.5, texture: 'speckle' });
  add({ name: 'Dry river bed', type: 'path', pts: lumpPts(r, 0, -1.5, W * 0.34, 2.4, 0.05, 12, 0.6), ramp: GRASS, tone: 1.9, shade: 0.4, outline: false });
  for (const [dy, t] of [[0, 1.3], [-6.5, 1.1]]) {
    const lg = add({ name: 'Log', type: 'path', pts: tube([[-W * 0.52, -13 + dy], [W * 0.52, -13.5 + dy]], 3.6, 3.4), ramp: BARK, tone: t, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: dy ? 0.4 : 0 });
    void lg;
    add({ name: 'Log end', type: 'ellipse', e: { cx: W * 0.53 + 2.4, cy: -13.5 + dy, rx: 2.4, ry: 3.6 }, ramp: TAWNY, tone: 1, shade: 0.4, rim: 0.4 });
  }
  for (const x of [-W * 0.2, W * 0.18]) add({ name: 'Rope lashing', type: 'path', soft: false, pts: rect(x - 2, -22, x + 2, -9.5), ramp: GRASS, tone: 2, shade: 0.4, rim: 0.4, texture: 'weave' });
  grassTuft(add, r, -W * 0.6, -1, 12);
  grassTuft(add, r, W * 0.6, -1, 12);
  return { contact: { w: W + 20, a: 0.25 }, hint: 'two lashed logs across a dry riverbed' };
}, { main: BARK, accent: EARTH });

// ---------- camp and the safari ----------
const safariTent = F('safari_tent', 'Safari tent', 'Tents and huts', ['tent', 'camp', 'safari', 'big'], ({ r, add, night }) => {
  const W = r.range(78, 92);
  const H = r.range(46, 54);
  add({ name: 'Deck', type: 'path', soft: false, pts: rect(-W / 2 - 8, -7, W / 2 + 8, 0), ramp: TAWNY, tone: 1.3, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
  for (let x = -W / 2 - 4; x < W / 2 + 8; x += 9) add({ name: 'Plank seam', type: 'line', pts: [[x, -7], [x, 0]], ramp: TAWNY, tone: 2.6, w: 0.7 });
  const wall = add({ name: 'Canvas walls', type: 'path', soft: false, pts: rect(-W / 2 + 4, -H * 0.58, W / 2 - 4, -7), ramp: 'paper', tone: 1.6, shade: 0.55, rim: 0.4, texture: 'folds', seed: r.int(1, 99) });
  void wall;
  add({ name: 'Doorway', type: 'path', soft: false, pts: rect(-11, -H * 0.56, 11, -7), ...(night ? { color: '#ffd08a', flat: true } : { ramp: DEEP, tone: 2.3 }), shade: 0.3, outline: false });
  for (const sx of [-1, 1]) add({ name: 'Tied flap', type: 'path', pts: [[sx * 11, -H * 0.56], [sx * 16, -H * 0.56], [sx * 14, -H * 0.3], [sx * 17, -8], [sx * 11, -8]], ramp: 'paper', tone: 1.3, shade: 0.5, rim: 0.45, texture: 'folds', cast: 0.45 });
  for (const sx of [-1, 1]) {
    const win = add({ name: 'Mesh window', type: 'path', soft: false, pts: rrect(sx * W * 0.3 - 7, -H * 0.48, sx * W * 0.3 + 7, -H * 0.32, 2), ...(night ? { color: LIT, flat: true } : { ramp: DEEP, tone: 1.8 }), shade: 0.3, edge: 0.4 });
    add({ name: 'Mesh', type: 'path', soft: false, pts: rrect(sx * W * 0.3 - 7, -H * 0.48, sx * W * 0.3 + 7, -H * 0.32, 2), ramp: 'paper', tone: 1, outline: false, clip: win.id, texture: 'weave', alpha: 0.35 });
  }
  const roof = add({ name: 'Fly sheet', type: 'path', soft: false, pts: [[-W / 2 - 10, -H * 0.5], [0, -H], [W / 2 + 10, -H * 0.5], [W / 2 + 7, -H * 0.46], [0, -H + 4], [-W / 2 - 7, -H * 0.46]], ramp: LEAF, tone: 1.3, shade: 0.55, rim: 0.45, texture: 'folds', seed: r.int(1, 99), cast: 0.5 });
  void roof;
  for (const sx of [-1, 1]) add({ name: 'Guy rope', type: 'line', pts: [[sx * (W / 2 + 9), -H * 0.49], [sx * (W / 2 + 18), 0]], ramp: GRASS, tone: 2, w: 0.9 });
  add({ name: 'Ridge pole tip', type: 'ellipse', e: { cx: 0, cy: -H - 1, rx: 2, ry: 2 }, ramp: 'brass', tone: 1, gloss: 0.4 });
  const L = hangLantern(add, r, { x: W * 0.36, y: -H * 0.56, h: 10, w: 7, metal: 'iron', glass: 'butter', night, chain: 2, dome: false });
  return { glow: night ? [L.glow, glowAt(0, -H * 0.3, 70, '#ffc880', 0.34)] : undefined, moves: { kind: 'cloth', parts: [roof.id], pin: 'ridge', amount: 0.2 }, contact: { w: W + 30, a: 0.32 }, hint: 'a canvas safari tent on a wooden deck under a green fly; glowing inside at night' };
}, { times: ['night'], main: 'paper', accent: LEAF });

const hut = F('round_hut', 'Round hut', 'Tents and huts', ['building', 'home', 'thatch'], ({ r, add, night }) => {
  const W = r.range(54, 64);
  const H = r.range(26, 32);
  const wall = add({ name: 'Round wall', type: 'path', soft: false, pts: rrect(-W / 2, -H, W / 2, 0, 3), ramp: EARTH, tone: 1.6, shade: 0.6, rim: 0.45, texture: 'speckle', seed: r.int(1, 99) });
  add({ name: 'Painted band', type: 'path', soft: false, pts: rect(-W, -H * 0.4, W, -H * 0.28), ramp: 'cream', tone: 0.8, outline: false, clip: wall.id });
  add({ name: 'Painted band', type: 'path', soft: false, pts: rect(-W, -H * 0.24, W, -H * 0.18), ramp: BEAD, tone: 1.3, outline: false, clip: wall.id });
  add({ name: 'Doorway', type: 'path', pts: [[-7, 0], [-7, -H * 0.62], [0, -H * 0.82], [7, -H * 0.62], [7, 0]], sharp: [0, 4], ...(night ? { color: '#ffd08a', flat: true } : { ramp: DEEP, tone: 2.4 }), shade: 0.3, outline: false, clip: wall.id });
  const roofH = r.range(26, 32);
  const roof = add({ name: 'Thatch roof', type: 'path', pts: [[0, -H - roofH], [-W * 0.18, -H - roofH * 0.6], [-W / 2 - 8, -H + 3], [-W / 2 - 4, -H + 6], [W / 2 + 4, -H + 6], [W / 2 + 8, -H + 3], [W * 0.18, -H - roofH * 0.6]], sharp: [2, 5], ramp: GRASS, tone: 1.6, shade: 0.6, rim: 0.5, texture: 'stripes', seed: r.int(1, 99), cast: 0.5 });
  for (let i = 0; i < 9; i++) add({ name: 'Thatch line', type: 'line', pts: [[0, -H - roofH + 2], [-W / 2 - 4 + (i / 8) * (W + 8), -H + 5]], ramp: GRASS, tone: 2.5, w: 0.7, clip: roof.id });
  add({ name: 'Thatch fringe', type: 'path', pts: [[-W / 2 - 8, -H + 3], [W / 2 + 8, -H + 3], [W / 2 + 6, -H + 7], [W * 0.25, -H + 5.4], [0, -H + 7.5], [-W * 0.25, -H + 5.4], [-W / 2 - 6, -H + 7]], ramp: GRASS, tone: 1.9, shade: 0.4, rim: 0.4, cast: 0.4 });
  add({ name: 'Top knot', type: 'path', pts: tube([[0, -H - roofH + 1], [0, -H - roofH - 6]], 2.4, 1.6), ramp: GRASS, tone: 1.4, shade: 0.4, rim: 0.4 });
  pot(add, r, { x: W / 2 + 8, h: 14, w: 0.95, kind: 'round', ramp: TAWNY, tone: 1.4, band: { at: 0.45, h: 2.6, ramp: CLOTH }, pattern: 'zigzag', name: 'Water pot' });
  return { glow: night ? [glowAt(0, -H * 0.4, 56, '#ffc880', 0.36, 0.1)] : undefined, contact: { w: W + 20, a: 0.32 }, hint: 'a round mud hut under a thick thatch roof; lit warm at night' };
}, { times: ['night'], main: EARTH, accent: GRASS });

const jeep = F('jeep', 'Safari jeep', 'Special', ['vehicle', 'safari', 'modern'], ({ r, add, night }) => {
  const col = r.pick([LEAF, TAWNY, 'cream']);
  for (const x of [-26, 26]) {
    add({ name: 'Tyre', type: 'ellipse', e: { cx: x, cy: -9, rx: 9, ry: 9 }, ramp: 'iron', tone: 2.1, shade: 0.5, rim: 0.5, gloss: 0.2 });
    add({ name: 'Rim', type: 'ellipse', e: { cx: x, cy: -9, rx: 4.6, ry: 4.6 }, ramp: 'cream', tone: 1, shade: 0.4, gloss: 0.4, rim: 0.4 });
  }
  const body = add({ name: 'Body', type: 'path', pts: [[-40, -12], [-40, -24], [-30, -26], [10, -26], [16, -34], [26, -34], [28, -26], [40, -24], [41, -12], [34, -11], [18, -11], [-18, -11], [-34, -11]], sharp: [0, 1, 4, 5, 8], ramp: col, tone: 1.2, shade: 0.6, rim: 0.5, gloss: 0.3 });
  add({ name: 'Fender line', type: 'line', pts: [[-40, -18], [41, -18]], ramp: col, tone: 2.2, w: 0.9, clip: body.id });
  add({ name: 'Windscreen', type: 'path', soft: false, pts: [[12, -34], [16, -46], [19, -46], [15, -34]], ramp: SKY, tone: 0.8, shade: 0.3, gloss: 0.6, rim: 0.4, alpha: 0.9 });
  add({ name: 'Roll bar', type: 'line', pts: [[-22, -26], [-20, -46], [6, -46], [8, -26]], ramp: 'iron', tone: 1.4, w: 2 });
  add({ name: 'Roof rack', type: 'path', soft: false, pts: rect(-22, -49, 8, -46), ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.4 });
  crate(add, r, { x: -12, y: -49, w: 14, h: 9, ramp: TAWNY, planks: 2, battens: false, tone: 1.2 });
  add({ name: 'Seat', type: 'path', pts: [[-8, -26], [-10, -36], [-4, -37], [-2, -27]], ramp: TAWNY, tone: 1.6, shade: 0.4, rim: 0.4 });
  add({ name: 'Spare tyre', type: 'ellipse', e: { cx: -43, cy: -22, rx: 3.8, ry: 7.5 }, ramp: 'iron', tone: 2, shade: 0.5, rim: 0.4 });
  add({ name: 'Headlight', type: 'ellipse', e: { cx: 39, cy: -21, rx: 2.4, ry: 2.4 }, ...(night ? { color: '#fff6d0', flat: true } : { ramp: 'cream', tone: 0.4 }), gloss: 0.6, rim: 0.4 });
  add({ name: 'Grille', type: 'path', soft: false, pts: rrect(36, -20, 41, -13, 1), ramp: 'iron', tone: 1.4, shade: 0.4 });
  const ant = add({ name: 'Aerial', type: 'line', pts: [[30, -26], [36, -50]], ramp: 'iron', tone: 1.6, w: 0.9 });
  return { glow: night ? [glowAt(48, -21, 70, '#fff2c8', 0.4)] : undefined, moves: { kind: 'sway', parts: [ant.id], pivot: [30, -26], amp: 6, period: 0.8 }, contact: { w: 88, a: 0.32 }, hint: 'an open safari jeep with a roof rack and a spare tyre; headlight on at night' };
}, { times: ['night'], main: LEAF, accent: 'iron' });

const watchtower = F('watchtower', 'Watchtower', 'Special', ['tower', 'wood', 'lookout', 'tall'], ({ r, add }) => {
  const H = r.range(70, 84);
  const W = r.range(30, 36);
  const deck = -H * 0.62;
  for (const [x0, x1, t, a] of [[-W * 0.42, -W * 0.3, 2.2, 0.8], [W * 0.42, W * 0.3, 2.2, 0.8], [-W * 0.58, -W * 0.42, 1.35, 1], [W * 0.58, W * 0.42, 1.35, 1]]) add({ name: 'Leg', type: 'path', soft: false, pts: [[x0 - 2, 0], [x1 - 1.6, deck], [x1 + 1.6, deck], [x0 + 2, 0]], ramp: BARK, tone: t, shade: 0.5, rim: 0.4, texture: 'grain', alpha: a });
  for (const k of [0.3, 0.68]) {
    const y = deck * k;
    add({ name: 'Brace', type: 'line', pts: [[-W * 0.55, y], [W * 0.46, y + deck * 0.3]], ramp: BARK, tone: 1.8, w: 1.4 });
    add({ name: 'Brace', type: 'line', pts: [[W * 0.55, y], [-W * 0.46, y + deck * 0.3]], ramp: BARK, tone: 1.8, w: 1.4 });
  }
  add({ name: 'Ladder', type: 'line', pts: [[W * 0.62, 0], [W * 0.5, deck]], ramp: TAWNY, tone: 1.6, w: 1.2 });
  for (let i = 1; i < 6; i++) add({ name: 'Rung', type: 'line', pts: [[W * 0.62 - (i / 6) * W * 0.12, (deck * i) / 6], [W * 0.62 - (i / 6) * W * 0.12 + 5, (deck * i) / 6]], ramp: TAWNY, tone: 1.6, w: 1 });
  add({ name: 'Deck', type: 'path', soft: false, pts: rect(-W * 0.62, deck - 3, W * 0.62, deck + 1), ramp: TAWNY, tone: 1.1, shade: 0.45, rim: 0.45, texture: 'grain', cast: 0.4 });
  const rail = add({ name: 'Railing', type: 'path', soft: false, pts: rect(-W * 0.6, deck - 14, W * 0.6, deck - 3), ramp: TAWNY, tone: 1.3, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  for (let x = -W * 0.5; x <= W * 0.5; x += W * 0.2) add({ name: 'Baluster', type: 'line', pts: [[x, deck - 13], [x, deck - 3]], ramp: TAWNY, tone: 2.4, w: 0.9, clip: rail.id });
  for (const sx of [-1, 1]) add({ name: 'Roof post', type: 'path', soft: false, pts: rect(sx * W * 0.55 - 1.4, -H + 6, sx * W * 0.55 + 1.4, deck - 13), ramp: BARK, tone: 1.4, shade: 0.4 });
  const roof = add({ name: 'Thatch roof', type: 'path', pts: [[0, -H - 10], [-W * 0.78, -H + 8], [W * 0.78, -H + 8]], sharp: [1, 2], ramp: GRASS, tone: 1.6, shade: 0.6, rim: 0.5, texture: 'stripes', seed: r.int(1, 99), cast: 0.5 });
  for (let i = 0; i < 7; i++) add({ name: 'Thatch line', type: 'line', pts: [[0, -H - 8], [-W * 0.74 + (i / 6) * W * 1.48, -H + 7]], ramp: GRASS, tone: 2.5, w: 0.7, clip: roof.id });
  return { contact: { w: W * 1.5, a: 0.3 }, hint: 'a wooden watchtower with a thatched roof, a ladder up to its deck' };
}, { main: BARK, accent: GRASS });

const balloon = F('balloon', 'Safari balloon', 'Special', ['balloon', 'goofy', 'big', 'sky'], ({ r, add, night }) => {
  const cols = r.pick([[CLOTH, 'butter'], [BEAD, 'cream'], ['coral', GRASS]]);
  const H = r.range(100, 116);
  const by = -H + 6;
  const R = r.range(30, 36);
  const { pts, sharp } = sym([[0, by - R * 1.15], [-R * 0.62, by - R], [-R, by - R * 0.35], [-R * 0.9, by + R * 0.35], [-R * 0.4, by + R * 0.95], [-R * 0.22, by + R * 1.2], [0, by + R * 1.22]], 0, [5]);
  const env = add({ name: 'Balloon', type: 'path', pts, sharp, ramp: cols[0], tone: 1.1, shade: 0.6, rim: 0.55, gloss: 0.35 });
  for (const k of [-0.62, 0, 0.62]) add({ name: 'Panel stripe', type: 'path', pts: [[k * R * 0.9 - 5, by - R * 1.3], [k * R * 0.9 + 5, by - R * 1.3], [k * R * 0.4 + 2.4, by + R * 1.3], [k * R * 0.4 - 2.4, by + R * 1.3]], ramp: cols[1], tone: 0.9, shade: 0.4, outline: false, clip: env.id });
  add({ name: 'Band', type: 'path', soft: false, pts: rect(-R * 1.2, by + R * 0.18, R * 1.2, by + R * 0.32), ramp: 'brass', tone: 1, outline: false, clip: env.id });
  const bt = -24;
  for (const sx of [-1, 1]) add({ name: 'Rope', type: 'line', pts: [[sx * R * 0.22, by + R * 1.2], [sx * 9, bt]], ramp: TAWNY, tone: 2, w: 0.9 });
  flame(add, 0, bt - 4, 10, 7);
  add({ name: 'Burner', type: 'path', soft: false, pts: rrect(-4, bt - 4, 4, bt, 1), ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.5, gloss: 0.3 });
  const bk = add({ name: 'Basket', type: 'path', soft: false, pts: [[-11, bt], [11, bt], [9.5, -7], [-9.5, -7]], ramp: TAWNY, tone: 1.4, shade: 0.55, rim: 0.45, texture: 'weave', seed: r.int(1, 99) });
  add({ name: 'Basket rim', type: 'path', soft: false, pts: rrect(-12, bt - 2, 12, bt + 1, 1), ramp: TAWNY, tone: 1, shade: 0.4, rim: 0.5 });
  void bk;
  add({ name: 'Tether', type: 'line', pts: [[9.5, -9], [20, -4], [28, 0]], ramp: GRASS, tone: 2.2, w: 1 });
  add({ name: 'Stake', type: 'path', soft: false, pts: rect(27, -4, 30, 0.6), ramp: BARK, tone: 1.6, shade: 0.4 });
  add({ name: 'Basket stand', type: 'path', soft: false, pts: rect(-9, -7, 9, 0), ramp: BARK, tone: 1.6, shade: 0.4, rim: 0.4 });
  return { glow: [glowAt(0, bt - 8, night ? 80 : 40, '#ffb060', night ? 0.45 : 0.25, 0.2)], moves: { kind: 'bob', amp: 2, period: 3.2, tethered: true }, contact: { w: 40, a: 0.28 }, hint: 'a striped hot-air balloon tethered over the grass, its burner glowing' };
}, { times: ['night'], main: CLOTH, accent: TAWNY });

const camera = F('camera_tripod', 'Wildlife camera', 'Special', ['modern', 'safari', 'camera'], ({ r, add }) => {
  for (const [x, t] of [[-14, 1.5], [14, 1.5], [3, 2.3]]) add({ name: 'Tripod leg', type: 'path', soft: false, pts: [[-1, -32], [1, -32], [x + 1.2, 0], [x - 1.2, 0]], ramp: 'iron', tone: t, shade: 0.4, rim: 0.4 });
  add({ name: 'Tripod head', type: 'path', soft: false, pts: rrect(-5, -36, 5, -31, 1), ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.4 });
  add({ name: 'Camera body', type: 'path', soft: false, pts: rrect(-12, -50, 4, -36, 2.5), ramp: 'iron', tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.35 });
  add({ name: 'Grip', type: 'path', soft: false, pts: rrect(-14, -49, -9, -37, 2), ramp: 'iron', tone: 1.6, shade: 0.4 });
  add({ name: 'Shutter button', type: 'ellipse', e: { cx: -9, cy: -51, rx: 1.8, ry: 1.2 }, ramp: CLOTH, tone: 1, gloss: 0.4 });
  const lens = add({ name: 'Long lens', type: 'path', soft: false, pts: rrect(2, -49, 34, -37, 3), ramp: 'cream', tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.4 });
  add({ name: 'Lens band', type: 'path', soft: false, pts: rect(14, -50, 17, -36), ramp: CLOTH, tone: 1.1, outline: false, clip: lens.id });
  add({ name: 'Lens hood', type: 'path', soft: false, pts: [[33, -50], [40, -52], [40, -34], [33, -36]], ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.4 });
  add({ name: 'Glass', type: 'ellipse', e: { cx: 40, cy: -43, rx: 2, ry: 7 }, ramp: SKY, tone: 0.6, gloss: 0.7, rim: 0.4 });
  add({ name: 'Camo strap', type: 'line', pts: [[-12, -44], [-16, -30], [-10, -20]], ramp: LEAF, tone: 1.4, w: 1.6 });
  sack(add, r, { x: -24, h: 12, w: 12, ramp: LEAF, tie: TAWNY, tone: 1.4, name: 'Camera bag' });
  grassTuft(add, r, 18, 0, 10);
  return { contact: { w: 50, a: 0.28 }, moves: { kind: 'turn', parts: [], pivot: [0, -34], range: [-30, 30] }, hint: 'a long-lens wildlife camera on a tripod, a camera bag beside it' };
}, { main: 'iron', accent: 'cream' });

const sundowner = F('sundowner', 'Sundowner table', 'Special', ['modern', 'safari', 'table', 'food'], ({ r, add, night }) => {
  for (const sx of [-1, 1]) add({ name: 'Table leg', type: 'line', pts: [[sx * 12, 0], [-sx * 8, -16]], ramp: BARK, tone: 1.6, w: 1.6 });
  add({ name: 'Table top', type: 'path', soft: false, pts: rrect(-17, -19, 17, -15.5, 1.4), ramp: TAWNY, tone: 1.1, shade: 0.45, rim: 0.5, texture: 'grain', cast: 0.4 });
  add({ name: 'Cloth', type: 'path', pts: [[-18, -19], [18, -19], [16, -12], [9, -14], [0, -11.5], [-9, -14], [-16, -12]], ramp: CLOTH, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'folds' });
  for (const [x, ramp] of [[-9, 'coral'], [-2, 'butter']]) {
    const g = add({ name: 'Glass', type: 'path', soft: false, pts: [[x - 2.4, -28], [x + 2.4, -28], [x + 1.8, -20], [x - 1.8, -20]], ramp: SKY, tone: 0.4, shade: 0.3, gloss: 0.6, alpha: 0.9 });
    add({ name: 'Drink', type: 'path', soft: false, pts: rect(x - 3, -25, x + 3, -20), ramp, tone: 0.9, outline: false, clip: g.id });
  }
  pot(add, r, { x: 8, y: -19, h: 9, w: 1.1, kind: 'round', ramp: 'cream', tone: 0.8, name: 'Snack bowl' });
  add({ name: 'Snacks', type: 'path', pts: unionPts([{ x: 6, y: -29, r: 2.2 }, { x: 9, y: -29.6, r: 2.4 }, { x: 11, y: -28.6, r: 1.8 }], 16), ramp: GRASS, tone: 1.4, shade: 0.4, gloss: 0.3 });
  const L = hangLantern(add, r, { x: 14, y: -34, h: 10, w: 7, metal: 'iron', glass: 'butter', night, chain: 0, dome: false });
  add({ name: 'Handle', type: 'line', pts: arc(14, -34, 2.4, 2.6, 180, 360, 6), ramp: 'iron', tone: 1.6, w: 0.9 });
  for (const sx of [-1, 1]) {
    const cx = sx * 30;
    add({ name: 'Chair leg', type: 'line', pts: [[cx - 5, 0], [cx + 5, -12]], ramp: BARK, tone: 1.6, w: 1.3 });
    add({ name: 'Chair leg', type: 'line', pts: [[cx + 5, 0], [cx - 5, -12]], ramp: BARK, tone: 1.6, w: 1.3 });
    add({ name: 'Chair seat', type: 'path', pts: [[cx - 7, -12], [cx + 7, -12], [cx + 6, -9], [cx - 6, -9]], ramp: 'paper', tone: 1.5, shade: 0.4, rim: 0.4, texture: 'weave' });
    add({ name: 'Chair back', type: 'path', soft: false, pts: [[cx - sx * 4, -12], [cx - sx * 2, -28], [cx + sx * 6, -28], [cx + sx * 6, -12]], ramp: 'paper', tone: 1.4, shade: 0.4, rim: 0.4, texture: 'weave' });
  }
  return { glow: night ? [L.glow] : undefined, contact: { w: 80, a: 0.25 }, hint: 'a little table set for sundowner drinks between two canvas chairs' };
}, { times: ['night'], main: TAWNY, accent: CLOTH });

// ---------- signs, fences, water, pots, lamps ----------
const parkSign = F('park_sign', 'Park sign', 'Signs', ['sign', 'safari', 'direction'], ({ r, add }) => {
  for (const x of [-16, 16]) post(add, r, { x, h: 40, w: 4.4, ramp: BARK, tone: 1.4, cap: false });
  const board = add({ name: 'Board', type: 'path', soft: false, pts: rrect(-24, -44, 24, -24, 3), ramp: TAWNY, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  add({ name: 'Border', type: 'line', soft: false, pts: [...rrect(-21.5, -41.5, 21.5, -26.5, 2), rrect(-21.5, -41.5, 21.5, -26.5, 2)[0]], ramp: GRASS, tone: 0.8, w: 1, clip: board.id });
  // pictograms: an acacia, the sun, a water drop
  add({ name: 'Painted acacia', type: 'path', pts: unionPts([{ x: -14, y: -37, r: 3 }, { x: -10, y: -37.6, r: 3.2 }, { x: -6, y: -37, r: 2.8 }], 18, -35.5), ramp: LEAF, tone: 1.4, outline: false, clip: board.id });
  add({ name: 'Painted trunk', type: 'line', pts: [[-10, -35.6], [-10, -29]], ramp: BARK, tone: 2, w: 1.4, clip: board.id });
  add({ name: 'Painted sun', type: 'ellipse', e: { cx: 3, cy: -35, rx: 3.6, ry: 3.6 }, ramp: 'coral', tone: 1, outline: false, clip: board.id });
  add({ name: 'Painted drop', type: 'path', pts: [[14, -39], [11, -33.5], [14, -30.5], [17, -33.5]], ramp: BEAD, tone: 1.2, outline: false, clip: board.id });
  const ar = add({ name: 'Arrow board', type: 'path', soft: false, pts: arrowPts([-14, -16], [18, -16], 7, 7, 12), ramp: TAWNY, tone: 1.2, shade: 0.5, rim: 0.45, texture: 'grain', cast: 0.4 });
  add({ name: 'Painted tent', type: 'path', soft: false, pts: [[-6, -13.5], [-2, -19], [2, -13.5]], ramp: CLOTH, tone: 1.2, outline: false, clip: ar.id });
  grassTuft(add, r, 0, 0, 12);
  return { contact: { w: 40, a: 0.3 }, hint: 'a park sign with an acacia, the sun and water painted on, an arrow to camp' };
}, { main: TAWNY, accent: LEAF });

const thornFence = F('thorn_fence', 'Stick fence', 'Fences', ['fence', 'wood', 'sticks'], ({ r, add }) => {
  const W = r.range(70, 86);
  const n = Math.round(W / 6);
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + (i + 0.5) * (W / n);
    const h = r.range(24, 32);
    const lean = r.range(-3, 3);
    add({ name: 'Stake', type: 'path', pts: tube([[x, 0], [x + lean, -h]], 1.6, 1.1, { round0: false }), ramp: BARK, tone: 1.2 + (i % 3) * 0.2, shade: 0.5, rim: 0.4 });
  }
  for (const y of [-10, -20]) add({ name: 'Woven rail', type: 'path', pts: [...sagLine([-W / 2, y - 1.6], [W / 2, y - 1.6], 1.4, 10), ...sagLine([-W / 2, y + 1.6], [W / 2, y + 1.6], 1.4, 10).reverse()], ramp: TAWNY, tone: 1.4, shade: 0.45, rim: 0.4, texture: 'weave', cast: 0.4 });
  grassTuft(add, r, -W * 0.3, 0, 12);
  grassTuft(add, r, W * 0.35, 0, 10);
  return { contact: { w: W, a: 0.22 }, hint: 'a fence of stakes with woven rails' };
}, { main: BARK, accent: TAWNY });

const rainTank = F('rain_tank', 'Rain tank', 'Water and pools', ['water', 'tank', 'modern'], ({ r, add }) => {
  const H = r.range(30, 36);
  const W = r.range(30, 36);
  add({ name: 'Stand', type: 'path', soft: false, pts: rect(-W / 2, -10, W / 2, -7), ramp: BARK, tone: 1.3, shade: 0.4, rim: 0.45 });
  for (const x of [-W / 2 + 3, W / 2 - 3]) add({ name: 'Stand leg', type: 'path', soft: false, pts: rect(x - 1.6, -8, x + 1.6, 0), ramp: BARK, tone: 1.6, shade: 0.4 });
  const tank = add({ name: 'Tank', type: 'path', soft: false, pts: rrect(-W / 2, -H - 10, W / 2, -10, 3), ramp: 'slate', tone: 0.9, shade: 0.55, rim: 0.55, gloss: 0.4 });
  for (let y = -H - 7; y < -11; y += 4) add({ name: 'Corrugation', type: 'line', pts: [[-W / 2, y], [W / 2, y]], ramp: 'slate', tone: 2, w: 0.7, clip: tank.id });
  add({ name: 'Lid', type: 'ellipse', e: { cx: 0, cy: -H - 10, rx: W / 2, ry: 3 }, ramp: 'slate', tone: 0.7, shade: 0.4, rim: 0.5, cast: 0.3 });
  add({ name: 'Tap', type: 'path', soft: false, pts: rect(W / 2 - 1, -17, W / 2 + 5, -14), ramp: 'brass', tone: 1, shade: 0.4, gloss: 0.4 });
  add({ name: 'Drip', type: 'path', pts: [[W / 2 + 4, -11], [W / 2 + 2.6, -8.6], [W / 2 + 4, -7.4], [W / 2 + 5.4, -8.6]], ramp: BEAD, tone: 0.9, gloss: 0.6, outline: false });
  const bk = barrel(add, r, { x: W / 2 + 4, h: 9, w: 1, ramp: 'iron', hoop: 'iron', staves: 3, tone: 1.4, name: 'Bucket' });
  add({ name: 'Bucket handle', type: 'line', pts: arc(W / 2 + 4, bk.top, 4.6, 3, 180, 360, 8), ramp: 'iron', tone: 1.6, w: 0.9 });
  grassTuft(add, r, -W / 2 - 6, 0, 11);
  return { contact: { w: W + 16, a: 0.3 }, hint: 'a corrugated rain tank on a stand, a bucket under its tap' };
}, { main: 'slate', accent: BARK });

const gourds = F('gourds', 'Gourds and baskets', 'Pots and jars', ['pot', 'basket', 'gourd', 'breakable'], ({ r, add }) => {
  const kind = r.pick(['gourds', 'baskets']);
  if (kind === 'gourds') {
    for (const [x, h, w] of [[-12, 24, 0.85], [6, 18, 1], [20, 11, 1.2]]) {
      const g = pot(add, r, { x, h: h * r.range(0.92, 1.08), w, kind: 'jug', ramp: TAWNY, tone: 1.25, band: { at: 0.4, h: 2.8, ramp: r.pick([CLOTH, BEAD, EARTH]) }, pattern: r.pick(['zigzag', 'dots', 'waves']), name: 'Calabash' });
      void g;
    }
    add({ name: 'Ladle', type: 'line', pts: [[-24, -2], [-30, -14]], ramp: BARK, tone: 1.5, w: 1.6 });
    add({ name: 'Ladle cup', type: 'ellipse', e: { cx: -23, cy: -2, rx: 4, ry: 2.4 }, ramp: TAWNY, tone: 1.3, shade: 0.4, rim: 0.45 });
  } else {
    const b1 = add({ name: 'Woven basket', type: 'path', soft: false, pts: rrect(-24, -20, 4, 0, 5), ramp: GRASS, tone: 1.5, shade: 0.55, rim: 0.45, texture: 'weave', seed: r.int(1, 99) });
    for (const [y, ramp] of [[-14, CLOTH], [-8, BEAD]]) add({ name: 'Woven band', type: 'path', soft: false, pts: rect(-26, y - 1.6, 6, y + 1.6), ramp, tone: 1.2, outline: false, clip: b1.id });
    add({ name: 'Basket rim', type: 'ellipse', e: { cx: -10, cy: -20, rx: 14.5, ry: 2.6 }, ramp: GRASS, tone: 1.2, shade: 0.4, rim: 0.5 });
    for (const [x, ramp] of [[-17, 'coral'], [-10, 'butter'], [-3, 'coral']]) add({ name: 'Fruit', type: 'ellipse', e: { cx: x, cy: -23, rx: 3.6, ry: 3.2 }, ramp, tone: 1, shade: 0.5, gloss: 0.4, rim: 0.4 });
    const b2 = add({ name: 'Lidded basket', type: 'path', pts: [[8, 0], [6, -10], [9, -18], [21, -18], [24, -10], [22, 0]], sharp: [0, 5], ramp: TAWNY, tone: 1.4, shade: 0.55, rim: 0.45, texture: 'weave', seed: r.int(1, 99) });
    add({ name: 'Zigzag weave', type: 'line', soft: false, pts: [[7, -9], [10, -12], [13, -9], [16, -12], [19, -9], [22, -12], [25, -9]], ramp: DEEP, tone: 1.6, w: 1.2, clip: b2.id });
    add({ name: 'Lid', type: 'path', pts: [[8, -18], [11, -23], [19, -23], [22, -18]], sharp: [0, 3], ramp: TAWNY, tone: 1.1, shade: 0.4, rim: 0.5, cast: 0.4 });
    add({ name: 'Lid knob', type: 'ellipse', e: { cx: 15, cy: -24, rx: 2, ry: 1.6 }, ramp: CLOTH, tone: 1, gloss: 0.3 });
  }
  return { contact: { w: 50, a: 0.3 }, moves: { kind: 'breakable', pieces: 4 }, name: kind === 'gourds' ? 'Painted calabashes' : 'Woven baskets', hint: 'painted calabash gourds and woven baskets' };
}, { main: TAWNY, accent: CLOTH });

const drum = F('drum', 'Wooden drum', 'Special', ['music', 'drum', 'wood'], ({ r, add }) => {
  const n = r.pick([1, 2]);
  const xs = n === 1 ? [0] : [-10, 14];
  add({ name: 'Woven mat', type: 'ellipse', e: { cx: 2, cy: -0.5, rx: 26, ry: 3.2 }, ramp: GRASS, tone: 1.6, shade: 0.4, rim: 0.4, texture: 'weave' });
  xs.forEach((x, i) => {
    const H = (i ? 20 : 30) * r.range(0.92, 1.08);
    const W = (i ? 16 : 22) * r.range(0.95, 1.05);
    const { pts, sharp } = sym([[0, -H], [-W / 2, -H], [-W * 0.42, -H * 0.45], [-W * 0.26, -H * 0.2], [-W * 0.36, 0], [0, 0]], x, [1, 4]);
    const body = add({ name: 'Drum body', type: 'path', pts, sharp, ramp: BARK, tone: 1.3, shade: 0.6, rim: 0.45 });
    add({ name: 'Carved band', type: 'path', soft: false, pts: rect(x - W, -H * 0.7, x + W, -H * 0.6), ramp: EARTH, tone: 1.4, outline: false, clip: body.id });
    for (let k = 0; k < 4; k++) add({ name: 'Tuning cord', type: 'line', pts: [[x - W * 0.45 + k * W * 0.3, -H + 2], [x - W * 0.3 + k * W * 0.2, -H * 0.5]], ramp: GRASS, tone: 1.8, w: 0.8, clip: body.id });
    add({ name: 'Drum skin', type: 'ellipse', e: { cx: x, cy: -H, rx: W / 2 + 0.5, ry: Math.max(2.4, W * 0.14) }, ramp: 'paper', tone: 0.8, shade: 0.4, rim: 0.5, cast: 0.3 });
  });
  add({ name: 'Drumstick', type: 'line', pts: [[18, -4], [30, -14]], ramp: TAWNY, tone: 1.4, w: 1.6 });
  add({ name: 'Drumstick tip', type: 'ellipse', e: { cx: 30.5, cy: -14.5, rx: 2, ry: 2 }, ramp: CLOTH, tone: 1, gloss: 0.3 });
  return { contact: { w: 46, a: 0.3 }, moves: { kind: 'bob', amp: 0.8, period: 0.5, at: 'hit' }, hint: 'carved wooden drums with skin tops; they boom when hit' };
}, { main: BARK, accent: 'paper' });

const lanterns = F('hurricane_lantern', 'Hurricane lantern', 'Lamps and braziers', ['lamp', 'light', 'camp'], ({ r, add, night }) => {
  const kind = r.pick(['hook', 'string']);
  if (kind === 'hook') {
    post(add, r, { h: 46, w: 4.4, ramp: BARK, tone: 1.45 });
    add({ name: 'Hook', type: 'line', pts: [[0, -42], [8, -44], [12, -40]], ramp: 'iron', tone: 1.5, w: 1.6 });
    const L = hangLantern(add, r, { x: 12, y: -40, h: 15, w: 10, metal: 'iron', glass: 'butter', night, chain: 2, dome: true });
    grassTuft(add, r, -6, 0, 10);
    return { glow: night ? [L.glow] : undefined, moves: { kind: 'pendulum', parts: L.ids, pivot: [12, -40], len: 18, period: 1.5 }, contact: { w: 26, a: 0.3 }, name: 'Lantern on a post', hint: 'a hurricane lantern on a post; lit at night' };
  }
  const W = r.range(70, 84);
  for (const sx of [-1, 1]) post(add, r, { x: sx * W / 2, h: 44, w: 3.4, ramp: BARK, tone: 1.4, cap: false });
  const line = sagLine([-W / 2, -42], [W / 2, -42], 9, 10);
  add({ name: 'String', type: 'line', pts: line, ramp: GRASS, tone: 2, w: 0.9 });
  const glows = [];
  const ids = [];
  for (let i = 0; i < 3; i++) {
    const t = (i + 0.5) / 3;
    const L = hangLantern(add, r, { x: -W / 2 + t * W, y: -42 + Math.sin(Math.PI * t) * 9, h: 10, w: 7, metal: 'iron', glass: 'butter', night, chain: 2, dome: false });
    ids.push(...L.ids);
    glows.push(L.glow);
  }
  return { glow: night ? glows : undefined, moves: { kind: 'rope', parts: ids, sag: 9 }, contact: { w: W + 6, a: 0.25 }, name: 'Lantern string', hint: 'hurricane lanterns strung between two posts; lit at night' };
}, { times: ['night'], main: 'iron', accent: 'butter' });

const campfire = F('campfire', 'Boma campfire', 'Lamps and braziers', ['fire', 'camp', 'warm'], ({ r, add, night }) => {
  for (const a of [-30, 30, 90]) add({ name: 'Firewood', type: 'path', pts: turn(tube([[-11, -3], [11, -3]], 2.4, 2.2), a === 90 ? 0 : a, 0, -3), ramp: BARK, tone: 1.6, shade: 0.5, rim: 0.4 });
  flame(add, 0, -5, 24, 15, { lean: -0.05 });
  flame(add, 6, -4, 14, 10, { lean: 0.25 });
  for (let i = 0; i < 7; i++) {
    const a = 180 + (i / 6) * 180;
    rock(add, r, { x: Math.cos(a * DEG) * 14, y: 1, w: 7.5, h: 5, ramp: i % 2 ? BARK : EARTH, tone: 1.4, cracks: 0, top: false, cel: false, name: 'Ring stone' });
  }
  for (const sx of [-1, 1]) {
    const x = sx * 32;
    add({ name: 'Stool seat', type: 'ellipse', e: { cx: x, cy: -10, rx: 7, ry: 2.4 }, ramp: TAWNY, tone: 1.1, shade: 0.4, rim: 0.5, cast: 0.3 });
    add({ name: 'Stool', type: 'path', pts: [[x - 6, -10], [x - 3, -5], [x - 5, 0], [x + 5, 0], [x + 3, -5], [x + 6, -10]], ramp: TAWNY, tone: 1.4, shade: 0.55, rim: 0.4, texture: 'grain' });
  }
  pot(add, r, { x: 18, h: 9, w: 1, kind: 'round', ramp: 'iron', tone: 1.6, handles: 'ears', name: 'Kettle pot' });
  return { glow: [glowAt(0, -14, night ? 110 : 60, '#ffa850', night ? 0.5 : 0.3, 0.25)], moves: { kind: 'flicker', amount: 0.25, emits: { kind: 'embers', at: [0, -26] } }, contact: { w: 80, a: 0.25 }, hint: 'a campfire ringed with stones, two carved stools and a pot' };
}, { times: ['night'], main: BARK, accent: TAWNY });

export const FAMILIES = [acacia, baobab, tallGrass, aloe, shrub, kopje, clayMound, waterhole, logBridge, safariTent, hut, jeep, watchtower, balloon, camera, sundowner, parkSign, thornFence, rainTank, gourds, drum, lanterns, campfire];

// ---------- backgrounds ----------
export const SKY_HOURS = {
  dawn: [[0, '#6c78c0'], [0.5, '#e29eb2'], [0.82, '#ffc89e'], [1, '#ffe2b4']],
  day: [[0, '#4a9ee4'], [0.55, '#8ccaf0'], [0.85, '#cfe8ee'], [1, '#f8f0d4']],
  golden: [[0, '#5a84cc'], [0.45, '#eab680'], [0.8, '#ffa858'], [1, '#ffcc78']],
  dusk: [[0, '#30307a'], [0.45, '#a05c96'], [0.78, '#ff7c58'], [1, '#ffa064']],
  night: [[0, '#12163a'], [0.6, '#262a62'], [1, '#463c7c']],
};
const LIGHTS = {
  dawn: { tint: '#ff9a9a', a: 0.12, sun: { x: 0.18, y: 0.6, r: 16, c: '#ffdcb0' } },
  day: { sun: { x: 0.72, y: 0.15, r: 12, c: '#fffbe6' } },
  golden: { tint: '#ff9a3c', a: 0.2, sun: { x: 0.8, y: 0.5, r: 26, c: '#ffd890' } },
  dusk: { tint: '#7a4880', a: 0.28, sun: { x: 0.84, y: 0.64, r: 28, c: '#ffa070' } },
  night: { tint: '#1c2258', a: 0.52, moon: { x: 0.26, y: 0.16, r: 10, c: '#f4f0ff' } },
};
function acaciaSil(add, x, y, h, { ramp = DEEP, tone = 2.2, w = null } = {}) {
  const W = w ?? h * 1.3;
  add({ name: 'Acacia trunk', type: 'path', pts: [[x - 2, y + 2], [x - 1, y - h * 0.5], [x + 2, y - h * 0.78], [x + 4, y - h * 0.78], [x + 2, y - h * 0.5], [x + 2.4, y + 2]], ramp, tone, flat: true, outline: false });
  add({ name: 'Acacia crown', type: 'path', pts: [[x - W * 0.5, y - h * 0.8], [x - W * 0.38, y - h * 0.94], [x - W * 0.12, y - h], [x + W * 0.16, y - h * 1.02], [x + W * 0.42, y - h * 0.94], [x + W * 0.54, y - h * 0.82], [x + W * 0.2, y - h * 0.76], [x - W * 0.2, y - h * 0.75]], ramp, tone, flat: true, outline: false });
}
function grassBlades(add, w, y, seed, { ramp = GRASS, tone = 1.6, n = 40, h = 10 } = {}) {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = (i + r.range(0, 1)) * (w / n);
    const hh = h * r.range(0.6, 1.2);
    add({ name: 'Grass', type: 'path', pts: [[x - 1.6, y + 2], [x + r.range(-2, 2), y - hh], [x + 1.6, y + 2]], ramp, tone: tone + r.range(-0.15, 0.2), flat: true, outline: false });
  }
}
function greenUp(layerShapes) {
  return layerShapes.filter((s) => s.name === 'Grass' || s.name === 'Grassland').map((s, i) => ({ ...s, id: `g${i + 1}`, ramp: LEAF, tone: (s.tone ?? 1.5) - 0.2 }));
}

const plainsBg = bgFamily(THEME, 'plains', 'Golden plains', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 4, h: 30, ramp: DEEP, tone: 0.75, dark: 1.1, round: 0.7, edge: 1.4 });
  const mid = hillLayer(s + 2, W, { amp: 4, ramp: GRASS, tone: 1.4, dark: 1.9, waves: [2, 3], shadeBand: false });
  alongTop(mid, s + 3, W, { n: 4, gap: 100, draw: (add, x, y, r) => acaciaSil(add, x, y + 2, r.range(44, 60), { ramp: DEEP, tone: 1.9 }) });
  alongTop(mid, s + 9, W, { n: 4, gap: 70, draw: (add, x, y, r) => acaciaSil(add, x, y + 1, r.range(18, 26), { ramp: DEEP, tone: 1.5 }) });
  const near = hillLayer(s + 4, W, { amp: 4, ramp: GRASS, tone: 1.55, dark: 2.1, waves: [3, 5] });
  grassBlades(near.add, W, 2, s + 5, { n: 48, h: 12 });
  const fg = layerBench();
  grassBlades(fg.add, 120, 2, s + 6, { ramp: DEEP, tone: 2.6, n: 22, h: 44 });
  for (const sh of fg.shapes.slice(-22)) sh.pts = sh.pts.map(([x, y]) => [x - 20, y]);
  grassBlades(fg.add, 100, 2, s + 7, { ramp: DEEP, tone: 2.6, n: 16, h: 30 });
  for (const sh of fg.shapes.slice(-16)) sh.pts = sh.pts.map(([x, y]) => [x + 400, y]);
  return bgSet({
    theme: THEME, id: 'plains', name: 'Golden plains', seed, tags: ['grassland', 'open', 'acacias'], hint: 'golden grassland to blue hills, acacias against a long low sun',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 150, w: W, shapes: cloudBand(s + 8, W, { n: 3, y: -100, scale: 1, flat: 0.4 }) },
      { id: 'far', name: 'Far hills', depth: 0.15, scroll: 0.2, y: 188, w: W, haze: 0.55, shapes: far.shapes },
      { id: 'mid', name: 'Acacias', depth: 0.45, scroll: 0.45, y: 210, w: W, haze: 0.2, shapes: mid.shapes },
      { id: 'near', name: 'Tall grass', depth: 0.85, scroll: 0.85, y: 250, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'mid'], colour: '#fff0d0', alpha: 0.45, y: 194, h: 14, kind: 'shimmer' }],
    foreground: [{ id: 'grass', name: 'Grass in front', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { summer: { layers: { near: greenUp(near.shapes) } } },
  });
});

const baobabBg = bgFamily(THEME, 'baobabs', 'Baobab grove', (s, seed) => {
  const W = VIEW.w;
  const far = layerBench();
  const fTop = (x) => -2 * Math.sin((2 * Math.PI * x) / W);
  bodyUnder(far.add, lineOf(fTop, W, 12), W, 160, { name: 'Far plain', ramp: TAWNY, tone: 1.2 });
  const mx = 150;
  far.add({ name: 'Lone mountain', type: 'path', pts: [[mx - 110, 2], [mx - 40, -50], [mx - 16, -64], [mx + 18, -66], [mx + 44, -52], [mx + 120, 2]], ramp: DEEP, tone: 0.9, flat: true, outline: false });
  far.add({ name: 'Snowcap', type: 'path', pts: [[mx - 30, -56], [mx - 16, -64], [mx + 18, -66], [mx + 34, -58], [mx + 20, -56], [mx + 8, -60], [mx - 6, -55], [mx - 18, -58]], ramp: 'cream', tone: 0.3, flat: true, outline: false });
  const mid = hillLayer(s + 2, W, { amp: 4, ramp: GRASS, tone: 1.45, dark: 1.9, waves: [2, 3], shadeBand: false });
  alongTop(mid, s + 3, W, {
    n: 4, gap: 100, draw: (add, x, y, r) => {
      const h = r.range(40, 56);
      const w = h * 0.5;
      add({ name: 'Baobab', type: 'path', pts: [[x - w * 0.6, y + 2], [x - w * 0.5, y - h * 0.5], [x - w * 0.3, y - h], [x + w * 0.3, y - h], [x + w * 0.5, y - h * 0.5], [x + w * 0.6, y + 2]], ramp: DEEP, tone: 1.8, flat: true, outline: false });
      for (const k of [-1, -0.3, 0.4, 1]) add({ name: 'Baobab branch', type: 'path', pts: tube([[x + k * w * 0.2, y - h + 2], [x + k * w * 0.6, y - h - 12]], 2.4, 1.4), ramp: DEEP, tone: 1.8, flat: true, outline: false });
    },
  });
  const near = hillLayer(s + 4, W, { amp: 5, ramp: GRASS, tone: 1.6, dark: 2.1, waves: [2, 5] });
  grassBlades(near.add, W, 2, s + 5, { n: 44, h: 11 });
  alongTop(near, s + 6, W, { n: 3, gap: 140, draw: (add, x, y, r) => rock(add, r, { x, y: y + 5, w: r.range(16, 22), h: r.range(10, 13), ramp: BARK, tone: 1.4, cracks: 0 }) });
  const fg = layerBench();
  grassBlades(fg.add, 110, 2, s + 7, { ramp: DEEP, tone: 2.6, n: 20, h: 40 });
  for (const sh of fg.shapes) sh.pts = sh.pts.map(([x, y]) => [x - 14, y]);
  return bgSet({
    theme: THEME, id: 'baobabs', name: 'Baobab grove', seed, tags: ['baobabs', 'mountain', 'grassland'], hint: 'chubby baobabs on the grassland, a lone snowcapped mountain far away',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 150, w: W, shapes: cloudBand(s + 8, W, { n: 3, y: -96, scale: 1, flat: 0.45 }) },
      { id: 'far', name: 'Lone mountain', depth: 0.12, scroll: 0.18, y: 196, w: W, haze: 0.5, shapes: far.shapes },
      { id: 'mid', name: 'Baobabs', depth: 0.45, scroll: 0.45, y: 218, w: W, haze: 0.18, shapes: mid.shapes },
      { id: 'near', name: 'Grass and rocks', depth: 0.85, scroll: 0.85, y: 252, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'mid'], colour: '#fff0d0', alpha: 0.4, y: 200, h: 14, kind: 'shimmer' }],
    foreground: [{ id: 'grass', name: 'Grass in front', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { summer: { layers: { near: greenUp(near.shapes) } } },
  });
});

const waterholeBg = bgFamily(THEME, 'waterhole', 'The watering hole', (s, seed) => {
  const W = VIEW.w;
  const far = hillLayer(s + 1, W, { amp: 6, ramp: TAWNY, tone: 1.1, dark: 1.5, waves: [1, 2], shadeBand: false });
  alongTop(far, s + 2, W, { n: 5, gap: 80, draw: (add, x, y, r) => acaciaSil(add, x, y + 1, r.range(30, 44), { ramp: DEEP, tone: 1.5 }) });
  const pool = layerBench();
  bodyUnder(pool.add, lineOf(() => 0, W, 40), W, 160, { name: 'Bank', ramp: EARTH, tone: 1.6 });
  pool.add({ name: 'Water', type: 'path', soft: false, pts: [...lineOf((x) => 4 + 2 * Math.sin((2 * Math.PI * 2 * x) / W), W, 12), ...lineOf((x) => 30 + 3 * Math.sin((2 * Math.PI * 3 * x) / W), W, 12).reverse()], ramp: BEAD, tone: 1.2, flat: true, outline: false });
  for (let i = 0; i < 9; i++) pool.add({ name: 'Shine', type: 'line', pts: [[i * 54 + 8, 14], [i * 54 + 28, 14]], color: 'rgba(255,255,255,0.55)', w: 1 });
  const rr = seeded(s + 3);
  for (let i = 0; i < 6; i++) {
    const x = (i + rr.range(0.1, 0.9)) * (W / 6);
    for (let k = 0; k < 4; k++) pool.add({ name: 'Reed', type: 'path', pts: [[x + k * 3 - 1.2, 6], [x + k * 3 + rr.range(-2, 2), -12 - rr.range(0, 10)], [x + k * 3 + 1.2, 6]], ramp: LEAF, tone: 1.8, flat: true, outline: false });
  }
  const near = hillLayer(s + 4, W, { amp: 3, ramp: EARTH, tone: 1.55, dark: 2.1, waves: [3, 4] });
  grassBlades(near.add, W, 2, s + 5, { n: 30, h: 10 });
  const fg = layerBench();
  fg.add({ name: 'Branch', type: 'path', pts: tube(smoothLine([[-30, -250], [60, -236], [150, -246], [230, -232]], 4), 8, 3), ramp: DEEP, tone: 2.7, flat: true, outline: false });
  for (const [x, y, w] of [[40, -240, 60], [130, -250, 70], [210, -236, 50]]) fg.add({ name: 'Leaves', type: 'path', pts: [[x - w / 2, y], [x - w * 0.3, y - 12], [x + w * 0.2, y - 14], [x + w / 2, y - 4], [x + w * 0.2, y + 4], [x - w * 0.3, y + 3]], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'waterhole', name: 'The watering hole', seed, tags: ['water', 'reeds', 'acacias'], hint: 'a wide watering hole with reeds, acacias far off and a branch hanging over',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 150, w: W, shapes: cloudBand(s + 6, W, { n: 3, y: -96, scale: 1, flat: 0.45 }) },
      { id: 'far', name: 'Far acacias', depth: 0.2, scroll: 0.22, y: 196, w: W, haze: 0.45, shapes: far.shapes },
      { id: 'pool', name: 'Watering hole', depth: 0.55, scroll: 0.55, y: 206, w: W, haze: 0.08, shapes: pool.shapes },
      { id: 'near', name: 'Muddy bank', depth: 0.85, scroll: 0.85, y: 254, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'pool'], colour: '#fff0d0', alpha: 0.35, y: 200, h: 12, kind: 'shimmer' }],
    foreground: [{ id: 'branch', name: 'Acacia branch', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { summer: { layers: { near: greenUp(near.shapes) } } },
  });
});
export const BACKGROUNDS = [plainsBg, baobabBg, waterholeBg];

// ---------- effects ----------
const FX = (id, name, o) => fxOf(THEME, id, name, o);
export const EFFECTS = [
  FX('grass_seeds', 'Drifting grass seeds', {
    cat: 'ambient', element: 'nature', size: 'big', loop: true, dur: 3, tags: ['weather', 'grass', 'wind'],
    layers: [
      { name: 'Seeds', kind: 'petals', t0: 0, t1: 3, y: -40, n: 7, s0: 3, s1: 2.6, a0: 1, a1: 0.7, spread0: 6, spread1: 70, squash: 0.35, sway: 14, swayHz: 0.6, fall: 30, spin: 1, seed: 3, color: '#e8daa0', core: '#f5f1e0' },
      { name: 'Golden motes', kind: 'motes', t0: 0.5, t1: 3, y: -20, n: 8, s0: 3, s1: 2.4, a0: 0.8, a1: 0, spread0: 6, spread1: 60, squash: 0.4, sway: 10, rise: 8, seed: 9, color: '#ffd890', core: '#fffbe8', ease: 'linear' },
    ],
  }),
  FX('long_light', 'Long golden light', {
    cat: 'ambient', element: 'holy', size: 'big', loop: true, dur: 3.6, tags: ['light', 'sunset', 'calm'],
    layers: [
      { name: 'Warm glow', kind: 'glow', t0: 0, t1: 3.6, y: -30, s0: 60, s1: 70, a0: 0.3, a1: 0, squash: 0.5, color: '#ffc878', core: '#fff2d0', add: true, ease: 'smooth' },
      { name: 'Light motes', kind: 'motes', t0: 0, t1: 3.6, y: -30, n: 10, s0: 3.4, s1: 2.6, a0: 0.9, a1: 0, spread0: 10, spread1: 60, sway: 8, swayHz: 0.4, rise: 10, seed: 13, color: '#ffe0a0', core: '#fffbe8', ease: 'linear' },
    ],
  }),
  FX('dust_cloud', 'Hoof dust cloud', {
    cat: 'impact', element: 'earth', size: 'big', dur: 1, tags: ['dust', 'stampede', 'hit'],
    layers: [
      { name: 'Ground ring', kind: 'ring', t0: 0, t1: 0.6, y: -2, s0: 6, s1: 48, a0: 0.8, a1: 0, squash: 0.3, thick: 7, color: '#d2b589', core: '#f5f1e0' },
      { name: 'Dust', kind: 'glow', t0: 0, t1: 1, y: -12, s0: 10, s1: 44, a0: 0.8, a1: 0, squash: 0.55, color: '#e3dac4', core: '#fffaf0' },
      { name: 'Grit', kind: 'motes', t0: 0.05, t1: 1, y: -14, n: 12, s0: 3.2, s1: 2.4, a0: 1, a1: 0, spread0: 4, spread1: 46, rise: 14, fall: 20, seed: 21, color: '#d2b589', core: '#fffaf0' },
      { name: 'Pebbles', kind: 'shards', t0: 0, t1: 0.5, y: -6, n: 6, s0: 4, s1: 30, a0: 1, a1: 0, thick: 3, seed: 5, color: '#c4884a' },
    ],
  }),
  FX('drum_beat', 'Drum beat', {
    cat: 'buff', element: 'earth', size: 'hit', dur: 0.9, tags: ['music', 'drum', 'rhythm'],
    layers: [
      { name: 'Beat', kind: 'ring', t0: 0, t1: 0.5, y: -14, s0: 6, s1: 30, a0: 0.9, a1: 0, thick: 5, color: '#e04870', core: '#fff0f2' },
      { name: 'Second beat', kind: 'ring', t0: 0.3, t1: 0.9, y: -14, s0: 6, s1: 30, a0: 0.8, a1: 0, thick: 4, color: '#3ca0b8', core: '#f0fbff' },
      { name: 'Sparkles', kind: 'sparkles', t0: 0, t1: 0.9, y: -14, n: 8, s0: 3, s1: 2, a0: 1, a1: 0.2, spread0: 4, spread1: 30, rise: 8, seed: 17, color: '#ffd890', core: '#ffffff' },
    ],
  }),
  FX('rain_shower', 'Warm rain shower', {
    cat: 'weather', element: 'water', size: 'big', loop: true, dur: 1.2, tags: ['weather', 'rain', 'wet season'],
    layers: [
      { name: 'Raindrops', kind: 'motes', t0: 0, t1: 1.2, y: -90, n: 16, s0: 2.2, s1: 1.8, a0: 0.9, a1: 0.4, spread0: 10, spread1: 80, squash: 0.3, fall: 90, seed: 25, color: '#b0daed', core: '#ffffff', ease: 'linear' },
      { name: 'Splashes', kind: 'ring', t0: 0.6, t1: 1.2, y: -2, s0: 2, s1: 10, a0: 0.7, a1: 0, squash: 0.35, thick: 2, color: '#b0daed', core: '#ffffff' },
      { name: 'Rain haze', kind: 'glow', t0: 0, t1: 1.2, y: -50, s0: 70, s1: 80, a0: 0.15, a1: 0.05, squash: 0.8, color: '#c8dce8', core: '#eef6fa', ease: 'smooth' },
    ],
  }),
  FX('heat_haze', 'Savanna heat haze', {
    cat: 'ambient', element: 'fire', size: 'big', loop: true, dur: 3, tags: ['weather', 'heat'],
    layers: [
      { name: 'Haze', kind: 'motes', t0: 0, t1: 3, y: -4, n: 10, s0: 12, s1: 16, a0: 0.32, a1: 0, spread0: 10, spread1: 90, squash: 0.18, sway: 6, swayHz: 2.2, rise: 14, seed: 7, color: '#fff0d0', core: '#ffffff', ease: 'linear' },
      { name: 'Warm air', kind: 'glow', t0: 0, t1: 3, y: -10, s0: 60, s1: 90, a0: 0.24, a1: 0, squash: 0.16, color: '#ffe2a8', core: '#fff8ec', ease: 'in' },
    ],
  }),
];

// ---------- what's saved ----------
export const PICKS = {
  props: [
    ['acacia', 1, ['summer', 'autumn']], ['acacia', 2, ['autumn']], ['acacia', 3], ['baobab', 1, ['spring']], ['baobab', 2],
    ['tall_grass', 1, ['spring']], ['tall_grass', 2], ['aloe', 1, ['spring']], ['shrub', 1, ['spring']], ['shrub', 2],
    ['kopje', 1], ['kopje', 3], ['clay_mound', 1], ['clay_mound', 2], ['waterhole', 1], ['log_bridge', 1],
    ['safari_tent', 1, ['night']], ['round_hut', 1, ['night']], ['round_hut', 2], ['jeep', 1, ['night']], ['watchtower', 1],
    ['balloon', 1, ['night']], ['balloon', 2], ['camera_tripod', 1], ['sundowner', 1, ['night']],
    ['park_sign', 1], ['thorn_fence', 1], ['rain_tank', 1], ['gourds', 1], ['gourds', 2], ['drum', 1], ['drum', 2],
    ['hurricane_lantern', 1, ['night']], ['hurricane_lantern', 6, ['night']], ['campfire', 1, ['night']],
  ],
  backgrounds: [['plains', 1], ['baobabs', 1], ['waterhole', 1]],
};
