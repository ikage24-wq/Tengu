// Rocky highlands (docs/library.md, pack 2 "Dry, hot and high"): windy, heathery, standing stones. The theme's
// generators: its prop families (each `draft(seed, { season, time })` a whole library prop, pure and seeded, never
// Math.random), its background sets and its effects; drawn with the pack's kit (../desert/kit.js, scenery.js).
// Heather purple in autumn, gorse gold in spring, rowan berries red; old stones and crofts beside a red phone box,
// a rural bus stop and a wind turbine.
import { family, wobble, strata, shadeSide, rect, rrect, arc, sym, tube, smoothLine, sagLine, turn, flame, glowAt, LIT, rock, pot, barrel, crate, sack, post, hangLantern, tuft, cushion, snowCap, starPts, arrowPts, wheel, lumpPts, unionPts, leafPts, DEG } from '../desert/kit.js';
import { VIEW, layerBench, lineOf, bodyUnder, cloudBand, mountainLayer, hillLayer, alongTop, coneSil, bgSet, bgFamily, fxOf } from '../desert/scenery.js';
import { flower, seeded } from '../../../render/roompieces/nature.js';

export const THEME = 'highlands';
export const PALETTE = {
  highlands_heather: ['#eae3ee', '#c5b1d4', '#9a7cbc', '#684f92', '#3c324f'],
  highlands_grass: ['#e7eadf', '#c4ceae', '#9cb57b', '#688951', '#364830'],
  highlands_stone: ['#d9d8d3', '#c9c6bf', '#b3aca2', '#85786f', '#453530'],
  highlands_peat: ['#c6bda9', '#ad9675', '#8a6a4c', '#513a2f', '#312321'],
  highlands_tartan: ['#e3cac2', '#d29187', '#c44c48', '#85303b', '#391b24'],
  highlands_loch: ['#c9dbe0', '#94b7c9', '#5c8eb4', '#3d567c', '#212638'],
  highlands_gorse: ['#f3edd6', '#e9d894', '#e5bf4b', '#b87922', '#5c371d'],
  highlands_moss: ['#bed3be', '#8bb990', '#599f67', '#3c654b', '#213129'],
  highlands_deep: ['#b2a9c6', '#8176ac', '#534d89', '#382f50', '#272131'],
};
const HEATHER = 'highlands_heather';
const GRASS = 'highlands_grass';
const STONE = 'highlands_stone';
const PEAT = 'highlands_peat';
const TARTAN = 'highlands_tartan';
const LOCH = 'highlands_loch';
const GORSE = 'highlands_gorse';
const MOSS = 'highlands_moss';
const DEEP = 'highlands_deep';
const SNOW = 'cream';
const F = (id, name, cat, tags, draw, base = {}) => family(THEME, id, name, cat, tags, draw, { main: base.main ?? GRASS, accent: base.accent ?? HEATHER, ...base });
const snowy = (season) => season === 'winter';

function turf(add, r, x, w, season, h = 3.5) {
  const pts = [[x - w / 2, 0.6]];
  for (let i = 1; i < 6; i++) pts.push([x - w / 2 + (i / 6) * w, -h * Math.sin((i / 6) * Math.PI) * r.range(0.8, 1.15)]);
  pts.push([x + w / 2, 0.6]);
  return add({ name: snowy(season) ? 'Snowy turf' : 'Turf', type: 'path', pts, sharp: [0, pts.length - 1], ramp: snowy(season) ? SNOW : GRASS, tone: snowy(season) ? 0.6 : 1.4, shade: 0.45, rim: 0.5, texture: snowy(season) ? undefined : 'leaves', seed: 11 });
}
const grassTuft = (add, r, x, y = 0, h = 10, ramp = GRASS) => tuft(add, r, { x, y, h, n: 5, ramp, tone: 1.4, spread: 40, w: 1.3 });
// A clump of heather: a low mound of tiny-leaved stems with upright flower spikes along its top, purple when in
// bloom (never a scatter of dots).
function heatherClump(add, r, rv, x, w, h, season) {
  const lobes = Array.from({ length: 4 }, (_, k) => ({ x: x - w / 2 + (k + 0.5) * (w / 4), y: -h * (0.38 + (k % 2) * 0.12), r: w * 0.2 }));
  const pts = unionPts(lobes, 32, 0.4);
  const base = snowy(season) ? [PEAT, 1.4] : [MOSS, 1.7];
  const b = add({ name: 'Heather', type: 'path', pts, ramp: base[0], tone: base[1], shade: 0.6, rim: 0.45, texture: 'leaves', seed: r.int(1, 99) });
  const n = Math.max(4, Math.round(w / 3.6));
  const purple = season === 'autumn' ? 1 : season === 'summer' ? 0.7 : snowy(season) ? 0 : 0.35;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const sx = x - w / 2 + u * w + rv.range(-1, 1);
    const top = -h * (0.55 + 0.45 * Math.sin(Math.PI * u)) + rv.range(-1.5, 1.5);
    const lean = (u - 0.5) * 5;
    const bloom = rv() < purple;
    add({ name: bloom ? 'Heather spike' : 'Heather stem', type: 'path', pts: tube([[sx, -h * 0.3], [sx + lean * 0.5, (top - h * 0.3) / 2], [sx + lean, top]], bloom ? 1.9 : 1.4, bloom ? 1.2 : 0.9), ramp: bloom ? HEATHER : snowy(season) ? PEAT : MOSS, tone: bloom ? 1 + (i % 3) * 0.22 : 1.9, shade: 0.45, rim: 0.45 });
  }
  if (snowy(season)) snowCap(add, rv, pts, { thick: 2.4, ramp: SNOW, drips: 1 });
  return b;
}

// ---------- plants ----------
const heather = F('heather', 'Heather', 'Plants and trees', ['plant', 'heather', 'moor'], ({ r, rv, add, season }) => {
  const n = r.pick([2, 3]);
  const ids = [];
  const xs = n === 2 ? [-10, 12] : [-16, 2, 18];
  xs.forEach((x, i) => ids.push(heatherClump(add, r, rv, x, [28, 22, 18][i] * r.range(0.9, 1.1), [22, 18, 14][i] * r.range(0.9, 1.1), season).id));
  turf(add, r, 0, n * 22 + 10, season, 3);
  if (!snowy(season)) grassTuft(add, r, -n * 12 - 4, 0, 9);
  return { contact: { w: n * 22 + 10, a: 0.25 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.75 }, hint: 'mounds of heather, purple in late summer and autumn, under snow in winter', tags: season !== 'all' ? [season] : [] };
}, { seasons: ['summer', 'autumn', 'winter'], main: MOSS, accent: HEATHER });

const gorse = F('gorse', 'Gorse bush', 'Plants and trees', ['plant', 'bush', 'flowers'], ({ r, rv, add, season }) => {
  const W = r.range(34, 46);
  const H = r.range(20, 28);
  for (let k = 0; k < 4; k++) add({ name: 'Woody stem', type: 'line', pts: [[(k - 1.5) * 3, 0], [(k - 1.5) * 6, -H * 0.5]], ramp: PEAT, tone: 2, w: 1.2 });
  const lobes = Array.from({ length: 6 }, (_, k) => ({ x: -W / 2 + (k + 0.5) * (W / 6), y: -H * (0.6 + (k % 2) * 0.2), r: W * 0.17 }));
  lobes.push({ x: 0, y: -H * 0.95, r: W * 0.2 });
  const pts = unionPts(lobes, 40, -H * 0.2);
  const b = add({ name: 'Gorse', type: 'path', pts, ramp: MOSS, tone: 1.8, shade: 0.6, rim: 0.45, texture: 'leaves', seed: r.int(1, 99) });
  const blooms = season === 'spring' ? 10 : season === 'summer' ? 6 : snowy(season) ? 0 : 3;
  for (let i = 0; i < blooms; i++) {
    const l = lobes[i % lobes.length];
    add({ name: 'Gorse flowers', type: 'path', pts: unionPts([{ x: l.x + rv.range(-3, 3), y: l.y - l.r * 0.4, r: 2 }, { x: l.x + rv.range(-3, 3) + 2.2, y: l.y - l.r * 0.3, r: 1.8 }], 14), ramp: GORSE, tone: 0.9, shade: 0.4, rim: 0.45, clip: b.id });
  }
  if (snowy(season)) snowCap(add, rv, pts, { thick: 2.6, ramp: SNOW, drips: 2 });
  turf(add, r, 0, W + 10, season, 3);
  rock(add, r, { x: W / 2 + 4, w: 9, h: 6, ramp: STONE, tone: 1.3, cracks: 0, top: false, cel: false, name: 'Stone' });
  if (!snowy(season)) grassTuft(add, r, -W / 2 - 3, 0, 9);
  return { contact: { w: W + 8, a: 0.28 }, moves: { kind: 'bend', parts: [b.id], root: [0, 0], stiff: 0.8 }, hint: 'a prickly gorse bush, covered in golden flowers in spring', tags: season !== 'all' ? [season] : [] };
}, { seasons: ['spring', 'winter'], main: MOSS, accent: GORSE });

const rowan = F('rowan', 'Rowan tree', 'Plants and trees', ['plant', 'tree', 'berries'], ({ r, rv, add, season }) => {
  const H = r.range(50, 64);
  const lean = r.range(-10, 10);
  const trunk = smoothLine([[0, 0], [lean * 0.35 + r.range(-3, 3), -H * 0.35], [lean * 0.7, -H * 0.6], [lean, -H * 0.7]], 3);
  const T = tube(trunk, 3, 1.8, { round0: false });
  add({ name: 'Trunk', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: STONE, tone: 1.8, shade: 0.55, rim: 0.4 });
  const fork = trunk[Math.floor(trunk.length * 0.6)];
  const tips = [];
  for (const k of [-1, -0.3, 0.4, 1]) {
    const tip = [lean + k * r.range(14, 20), -H * r.range(0.76, 0.9)];
    add({ name: 'Branch', type: 'path', pts: tube(smoothLine([fork, [(fork[0] + tip[0]) / 2, (fork[1] + tip[1]) / 2 - 2], tip], 3), 1.5, 0.8), ramp: STONE, tone: 1.9, shade: 0.5, rim: 0.4 });
    tips.push(tip);
  }
  const ids = [];
  if (!snowy(season)) {
    const ramp = season === 'autumn' ? [TARTAN, 1.4] : [MOSS, 1.3];
    for (const [x, y] of [[lean - 13, -H * 0.84], [lean + 2, -H * 0.96], [lean + 15, -H * 0.82], [lean - 3, -H * 0.72]]) {
      const c = add({ name: 'Leaf cloud', type: 'path', pts: unionPts([{ x: x - 6, y, r: 7.5 }, { x: x + 6, y: y - 2, r: 8 }, { x, y: y - 6, r: 6.6 }], 26), ramp: ramp[0], tone: ramp[1] + r.range(-0.1, 0.1), shade: 0.6, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.3 });
      ids.push(c.id);
    }
  }
  if (season === 'autumn' || season === 'all' || snowy(season)) {
    for (const [x, y] of tips.slice(0, 3)) add({ name: 'Berry bunch', type: 'path', pts: unionPts([{ x: x - 1.6, y: y + 3, r: 2 }, { x: x + 1.6, y: y + 3.4, r: 2 }, { x, y: y + 5.6, r: 2 }], 18), ramp: TARTAN, tone: 1, shade: 0.4, gloss: 0.4, rim: 0.4, cast: 0.3 });
  }
  if (snowy(season)) for (const tip of tips) snowCap(add, rv, tube([[tip[0] - 6, tip[1] + 4], tip], 1.6, 1.4), { thick: 1.6, ramp: SNOW, drips: 0 });
  turf(add, r, 0, 38, season, 3);
  grassTuft(add, r, 12, 0, 9);
  return { contact: { w: 36, a: 0.3 }, moves: { kind: 'sway', parts: ids, pivot: [lean, -H * 0.7], amp: 2.2, period: 3 }, hint: 'a rowan with red berry bunches; leaves red in autumn, bare and snowy in winter', tags: season !== 'all' ? [season] : [] };
}, { seasons: ['autumn', 'winter'], main: MOSS, accent: TARTAN });

const pine = F('scots_pine', 'Scots pine', 'Plants and trees', ['plant', 'tree', 'pine', 'tall'], ({ r, rv, add, season }) => {
  const H = r.range(66, 84);
  const lean = r.range(-14, 14);
  const trunk = smoothLine([[0, 0], [lean * 0.2, -H * 0.4], [lean * 0.65, -H * 0.7], [lean, -H * 0.86]], 3);
  const T = tube(trunk, 3.4, 1.8, { round0: false });
  const t = add({ name: 'Orange trunk', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: TARTAN, tone: 1.7, shade: 0.55, rim: 0.45, texture: 'scales', seed: r.int(1, 99) });
  add({ name: 'Grey lower bark', type: 'path', soft: false, pts: rect(-6, -H * 0.3, 6, 1), ramp: STONE, tone: 1.8, shade: 0.4, outline: false, clip: t.id });
  for (const [k, sx] of [[0.6, -1], [0.75, 1]]) add({ name: 'Bare branch', type: 'line', pts: [[lean * k, -H * k], [lean * k + sx * 12, -H * k - 5]], ramp: TARTAN, tone: 2, w: 1.2 });
  const pads = [[lean - 14, -H * 0.86, 13], [lean + 8, -H * 0.94, 14], [lean + 18, -H * 0.78, 10], [lean - 4, -H * 0.72, 9], [lean - 22, -H * 0.66, 8]];
  const ids = [];
  for (const [x, y, w] of pads) {
    const pts = unionPts([{ x: x - w * 0.4, y, r: w * 0.42 }, { x, y: y - 3, r: w * 0.48 }, { x: x + w * 0.42, y: y + 0.5, r: w * 0.4 }], 30, y + 4);
    const p = add({ name: 'Needle pad', type: 'path', pts, ramp: MOSS, tone: 1.8, shade: 0.55, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.35 });
    ids.push(p.id);
    if (snowy(season)) snowCap(add, rv, pts, { thick: 2.8, ramp: SNOW, drips: 1 });
  }
  turf(add, r, 0, 40, season, 3);
  rock(add, r, { x: 14, w: 14, h: 8, ramp: STONE, tone: 1.3, cracks: 0, top: false });
  return { contact: { w: 38, a: 0.3 }, moves: { kind: 'sway', parts: ids, pivot: [lean, -H * 0.85], amp: 1.6, period: 3.4 }, hint: 'a windswept Scots pine with an orange trunk; snow on its pads in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: MOSS, accent: TARTAN });

const bracken = F('bracken', 'Bracken', 'Plants and trees', ['plant', 'fern'], ({ r, rv, add, season }) => {
  const n = r.int(5, 7);
  const ids = [];
  const col = season === 'autumn' ? [GORSE, 2.1] : snowy(season) ? [PEAT, 1.6] : [MOSS, 1.3];
  for (let i = 0; i < n; i++) {
    const a = -160 + (i / (n - 1)) * 140 + r.range(-6, 6);
    const L = r.range(18, 26) * (1 - Math.abs(i - (n - 1) / 2) * 0.06);
    const f = add({ name: 'Frond', type: 'path', pts: leafPts(0, -1, L, 4.2, a, ((a + 90) / 90) * 1.1), ramp: col[0], tone: col[1] + (i % 2) * 0.2, shade: 0.5, rim: 0.45 });
    add({ name: 'Frond rib', type: 'line', pts: leafPts(0, -1, L * 0.9, 0.4, a, ((a + 90) / 90) * 1.1).slice(0, 5), ramp: col[0], tone: col[1] + 1, w: 0.8, clip: f.id });
    ids.push(f.id);
  }
  if (snowy(season)) add({ name: 'Snow drift', type: 'path', pts: lumpPts(r, 0, -2, 18, 4, 0.08, 14, 0.6), ramp: SNOW, tone: 0.5, shade: 0.4, rim: 0.5 });
  turf(add, r, 0, 40, season, 3);
  return { contact: { w: 40, a: 0.25 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.5 }, hint: 'a spray of bracken, green in summer, rusty gold in autumn', tags: season !== 'all' ? [season] : [] };
}, { seasons: ['autumn', 'winter'], main: MOSS, accent: GORSE });

const bogCotton = F('bog_pool', 'Bog pool', 'Water and pools', ['water', 'bog', 'peat'], ({ r, rv, add, season }) => {
  const W = r.range(62, 80);
  add({ name: 'Peat bank', type: 'path', pts: lumpPts(r, 0, -3, W / 2 + 8, 5, 0.05, 18, 0.6), ramp: PEAT, tone: 1.5, shade: 0.5, rim: 0.45, texture: 'speckle', seed: r.int(1, 99) });
  const w = add({ name: 'Dark water', type: 'path', pts: lumpPts(r, 0, -3.4, W / 2, 3.6, 0.04, 18), ...(snowy(season) ? { ramp: LOCH, tone: 0.5 } : { ramp: LOCH, tone: 1.8 }), shade: 0.4, rim: 0.5, gloss: 0.4 });
  add({ name: 'Sky shine', type: 'path', pts: lumpPts(r, -W * 0.15, -4.6, W * 0.16, 1, 0.05, 10), color: 'rgba(255,255,255,0.5)', flat: true, outline: false, clip: w.id });
  const ids = [];
  const n = r.int(5, 7);
  for (let i = 0; i < n; i++) {
    const x = -W / 2 - 4 + (i / (n - 1)) * (W + 8) + r.range(-2, 2);
    const h = r.range(12, 20);
    const st = add({ name: 'Stem', type: 'line', pts: [[x, -1], [x + r.range(-2, 2), -h]], ramp: GRASS, tone: 1.8, w: 1 });
    ids.push(st.id);
    if (!snowy(season)) ids.push(add({ name: 'Cotton tuft', type: 'path', pts: unionPts([{ x: st.pts[1][0] - 1.4, y: -h - 1, r: 2.4 }, { x: st.pts[1][0] + 1.4, y: -h - 1.6, r: 2.6 }, { x: st.pts[1][0], y: -h - 3.4, r: 2.2 }], 18), ramp: 'cream', tone: 0.3, shade: 0.35, rim: 0.5 }).id);
  }
  for (let k = 0; k < 3; k++) add({ name: 'Sphagnum moss', type: 'path', pts: lumpPts(r, -W * 0.3 + k * W * 0.3, -0.8, 6, 2, 0.15, 9), ramp: k % 2 ? TARTAN : MOSS, tone: 1.2, shade: 0.4, rim: 0.4 });
  return { contact: { w: W + 10, a: 0.15 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.3 }, hint: 'a dark bog pool in the peat, fluffy cotton grass nodding round it; frozen in winter', tags: snowy(season) ? ['frozen'] : [] };
}, { seasons: ['winter'], main: PEAT, accent: LOCH });

// ---------- stones ----------
const standingStone = F('standing_stone', 'Standing stone', 'Statues and totems', ['stone', 'ancient', 'tall'], ({ r, rv, add, season }) => {
  const kind = r.pick(['single', 'pair', 'trilithon']);
  const one = (x, h, w, tilt) => {
    const pts = turn(wobble(r, [[x - w / 2, 0], [x - w / 2 - 1, -h * 0.5], [x - w * 0.35, -h], [x + w * 0.2, -h - 2], [x + w / 2, -h * 0.6], [x + w / 2 + 1, 0]], 0.8), tilt, x, 0);
    const s = add({ name: 'Standing stone', type: 'path', pts, sharp: [0, 5], ramp: STONE, tone: 1.45, shade: 0.65, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
    shadeSide(add, s.id, { cx: x + w * 0.45, cy: -h / 2, rx: w * 0.3, ry: h * 0.6, ramp: STONE, tone: 2.8, alpha: 0.4 });
    if (!snowy(season)) {
      add({ name: 'Lichen', type: 'path', pts: lumpPts(r, x - w * 0.15, -h * 0.75, w * 0.18, 2.6, 0.2, 9), ramp: GORSE, tone: 1.2, shade: 0.3, outline: false, clip: s.id, alpha: 0.85 });
      add({ name: 'Moss foot', type: 'path', pts: lumpPts(r, x, -2, w * 0.5, 3, 0.15, 10), ramp: MOSS, tone: 1.3, shade: 0.3, outline: false, clip: s.id });
    }
    return { s, pts };
  };
  const tops = [];
  if (kind === 'single') {
    const { s, pts } = one(0, r.range(54, 66), r.range(20, 26), r.range(-4, 4));
    add({ name: 'Carved spiral', type: 'line', pts: Array.from({ length: 24 }, (_, i) => [-1 + Math.cos(i * 0.55) * i * 0.32, -34 + Math.sin(i * 0.55) * i * 0.32]), ramp: STONE, tone: 2.4, w: 1.1, clip: s.id });
    tops.push(pts);
  } else if (kind === 'pair') {
    tops.push(one(-12, r.range(50, 58), 18, -4).pts);
    tops.push(one(13, r.range(38, 46), 16, 5).pts);
  } else {
    for (const sx of [-1, 1]) tops.push(one(sx * 15, 44, 14, 0).pts);
    const lintel = add({ name: 'Lintel', type: 'path', pts: wobble(r, [[-26, -44], [-24, -54], [24, -55], [26, -44]], 0.6), sharp: [0, 3], ramp: STONE, tone: 1.3, shade: 0.55, rim: 0.5, texture: 'speckle', seed: r.int(1, 99), cast: 0.5 });
    tops.push(lintel.pts);
  }
  if (snowy(season)) for (const pts of tops) snowCap(add, rv, pts, { thick: 2.6, ramp: SNOW, drips: 1 });
  turf(add, r, 0, 60, season, 3.5);
  if (!snowy(season)) heatherClump(add, r, rv, 26, 14, 8, season);
  return { contact: { w: 56, a: 0.32 }, moves: { kind: 'glow', parts: [], at: 'solstice' }, name: { single: 'Standing stone', pair: 'Pair of standing stones', trilithon: 'Stone doorway' }[kind], hint: 'ancient standing stones, lichened, a spiral carved in one', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: STONE, accent: MOSS });

const cairn = F('cairn', 'Cairn', 'Statues and totems', ['stone', 'trail', 'marker'], ({ r, rv, add, season }) => {
  const W = r.range(36, 46);
  const rows = 4;
  const tops = [];
  for (let k = 0; k < rows; k++) {
    const t = k / rows;
    const rw = W * (1 - t * 0.7);
    const n = Math.max(1, 4 - k);
    for (let i = 0; i < n; i++) {
      const x = -rw / 2 + (i + 0.5) * (rw / n) + r.range(-1.5, 1.5);
      const y = -k * 8.5;
      const w = rw / n * r.range(0.95, 1.15);
      const s = rock(add, r, { x, y, w, h: 10, ramp: STONE, tone: 1.15 + ((i + k) % 3) * 0.15, bands: 0, cracks: 0, top: false, cel: false, name: 'Stone', cast: k ? 0.4 : 0 });
      if (k === rows - 1) tops.push(s.pts);
    }
  }
  rock(add, r, { x: 0, y: -rows * 8.5, w: 9, h: 9, ramp: STONE, tone: 1, bands: 0, cracks: 0, top: true, name: 'Top stone', cast: 0.4 });
  if (snowy(season)) for (const pts of tops) snowCap(add, rv, pts, { thick: 2, ramp: SNOW, drips: 0 });
  turf(add, r, 0, W + 10, season, 3);
  if (!snowy(season)) grassTuft(add, r, W / 2 + 4, 0, 9);
  return { contact: { w: W + 8, a: 0.3 }, hint: 'a cairn of piled stones marking the hill path', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: STONE, accent: GRASS });

const boulder = F('lichen_boulder', 'Lichen boulder', 'Rocks and formations', ['rock', 'boulder', 'lichen'], ({ r, rv, add, season }) => {
  const n = r.pick([1, 2]);
  const xs = n === 1 ? [0] : [-10, 15];
  const tops = [];
  xs.forEach((x, i) => {
    const w = (i ? 22 : 40) * r.range(0.9, 1.1);
    const h = w * r.range(0.58, 0.72);
    const s = rock(add, r, { x, w, h, ramp: STONE, tone: 1.3, bands: 0, cracks: 2, wob: 0.12, name: 'Boulder' });
    if (!snowy(season)) {
      add({ name: 'Lichen', type: 'path', pts: lumpPts(r, x - w * 0.2, -h * 0.7, w * 0.14, h * 0.1, 0.2, 9), ramp: GORSE, tone: 1.1, shade: 0.3, outline: false, clip: s.id, alpha: 0.85 });
      add({ name: 'Lichen', type: 'path', pts: lumpPts(r, x + w * 0.15, -h * 0.45, w * 0.1, h * 0.08, 0.2, 9), ramp: LOCH, tone: 1, shade: 0.3, outline: false, clip: s.id, alpha: 0.7 });
    }
    tops.push(s.pts);
  });
  if (snowy(season)) for (const pts of tops) snowCap(add, rv, pts, { thick: 3, ramp: SNOW, drips: 2 });
  turf(add, r, 3, n * 26 + 14, season, 3);
  if (!snowy(season)) heatherClump(add, r, rv, -n * 14 - 6, 14, 8, season);
  return { contact: { w: n * 26 + 14, a: 0.3 }, name: n === 1 ? 'Lichen boulder' : 'Lichen boulders', hint: 'a grey boulder freckled with gold and blue lichen', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: STONE, accent: GORSE });

const lochShore = F('loch_shore', 'Loch shore', 'Water and pools', ['water', 'loch', 'pebbles', 'ground'], ({ r, rv, add, season }) => {
  const W = r.range(84, 104);
  const w = add({ name: 'Loch water', type: 'path', soft: false, pts: [[-W / 2, -2], [-W / 2, -10], [W / 2, -10], [W / 2, -2]], ...(snowy(season) ? { ramp: LOCH, tone: 0.6 } : { ramp: LOCH, tone: 1.3 }), shade: 0.3, rim: 0.4, gloss: 0.3, outline: false });
  for (let i = 0; i < 4; i++) add({ name: 'Wavelet', type: 'line', pts: arc(-W * 0.35 + i * W * 0.22, -7, 6, 1.4, 200, 340, 8), ramp: LOCH, tone: 0.4, w: 0.9, clip: w.id });
  add({ name: 'Shingle', type: 'path', pts: [[-W / 2, 0.6], [-W / 2, -3], [-W * 0.2, -4.4], [W * 0.2, -3.4], [W / 2, -4], [W / 2, 0.6]], sharp: [0, 5], ramp: STONE, tone: 1.4, shade: 0.4, rim: 0.4, texture: 'speckle', seed: r.int(1, 99) });
  const n = r.int(6, 8);
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + ((i + 0.5) / n) * W + r.range(-2, 2);
    const s = r.range(5, 8);
    add({ name: 'Pebble', type: 'path', pts: lumpPts(r, x, -s * 0.3, s / 2, s * 0.3, 0.06, 9, 0.4), ramp: i % 3 ? STONE : LOCH, tone: 1 + (i % 2) * 0.3, shade: 0.4, rim: 0.5, gloss: 0.4 });
  }
  if (!snowy(season)) for (const x of [-W / 2 - 2, W / 2 + 4]) grassTuft(add, r, x, 0, 12, MOSS);
  else add({ name: 'Ice edge', type: 'path', soft: false, pts: rect(-W / 2, -11, W / 2, -9.5), ramp: SNOW, tone: 0.4, outline: false });
  return { contact: { w: W, a: 0.15 }, moves: { kind: 'water', parts: [w.id] }, hint: 'the pebbly shore of a loch, little waves lapping; icy in winter', tags: snowy(season) ? ['frozen'] : [] };
}, { seasons: ['winter'], main: LOCH, accent: STONE });

const peatStack = F('peat_stack', 'Peat stack', 'Barrels and crates', ['peat', 'fuel', 'stack'], ({ r, rv, add, season }) => {
  const rows = 4;
  for (let k = 0; k < rows; k++) {
    const n = rows - k + 1;
    for (let i = 0; i < n; i++) {
      const x = -n * 5.5 + (i + 0.5) * 11;
      add({ name: 'Peat brick', type: 'path', soft: false, pts: rrect(x - 5.2, -k * 6.4 - 6, x + 5.2, -k * 6.4, 1.6), ramp: PEAT, tone: 1.6 + ((i + k) % 3) * 0.15, shade: 0.5, rim: 0.4, texture: 'speckle', seed: i + k * 5, cast: k ? 0.35 : 0 });
    }
  }
  add({ name: 'Peat spade', type: 'line', pts: [[34, 0], [26, -30]], ramp: PEAT, tone: 1.4, w: 1.6 });
  add({ name: 'Spade blade', type: 'path', soft: false, pts: [[32, -2], [38, 0], [36, 4], [30, 2]], ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.5 });
  add({ name: 'Basket', type: 'path', soft: false, pts: rrect(-40, -12, -26, 0, 3), ramp: GORSE, tone: 2, shade: 0.5, rim: 0.4, texture: 'weave' });
  if (snowy(season)) snowCap(add, rv, [[-27, -6], [-14, -25], [14, -25], [27, -6]], { thick: 2.6, ramp: SNOW, drips: 2 });
  turf(add, r, 0, 80, season, 3);
  return { contact: { w: 70, a: 0.3 }, moves: { kind: 'breakable', pieces: 5 }, hint: 'a stack of drying peat bricks, a peat spade and a basket', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: PEAT, accent: GORSE });

// ---------- walls, bridges, signs ----------
const stoneWall = F('dry_stone_wall', 'Dry-stone wall', 'Fences', ['wall', 'stone', 'fence'], ({ r, rv, add, season }) => {
  const W = r.range(70, 90);
  const H = r.range(18, 24);
  const wall = add({ name: 'Wall', type: 'path', pts: wobble(r, [[-W / 2, 0], [-W / 2 - 1, -H * 0.7], [-W / 2 + 2, -H], [W / 2 - 2, -H - 1], [W / 2 + 1, -H * 0.6], [W / 2, 0]], 0.6), sharp: [0, 5], ramp: STONE, tone: 1.6, shade: 0.55, rim: 0.4 });
  const rr = r;
  for (let row = 0; row < 3; row++) {
    let x = -W / 2 + (row % 2) * 5;
    while (x < W / 2) {
      const sw = rr.range(8, 13);
      add({ name: 'Stone', type: 'path', pts: lumpPts(rr, x + sw / 2, -row * (H / 3) - H / 6, sw / 2, H / 7.4, 0.12, 9), ramp: STONE, tone: 1.15 + ((row + Math.round(x)) % 3) * 0.15, shade: 0.5, rim: 0.4, clip: wall.id });
      x += sw + 0.8;
    }
  }
  const capPts = [];
  for (let i = 0; i <= 9; i++) capPts.push([-W / 2 + 2 + (i / 9) * (W - 4), -H - 1 - (i % 2) * 2.6]);
  const cap = add({ name: 'Cope stones', type: 'path', pts: [...capPts, [W / 2 - 2, -H + 2], [-W / 2 + 2, -H + 2]], ramp: STONE, tone: 1.2, shade: 0.4, rim: 0.5, cast: 0.4 });
  if (!snowy(season)) for (let k = 0; k < 2; k++) add({ name: 'Moss', type: 'path', pts: lumpPts(r, -W * 0.25 + k * W * 0.4, -H * 0.4, 6, 2.4, 0.15, 9), ramp: MOSS, tone: 1.2, shade: 0.3, outline: false, clip: wall.id });
  if (snowy(season)) snowCap(add, rv, cap.pts, { thick: 3, ramp: SNOW, drips: 3 });
  turf(add, r, 0, W + 8, season, 3);
  return { contact: { w: W + 6, a: 0.3 }, hint: 'a dry-stone wall of fitted stones topped with upright copes; snow along it in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: STONE, accent: MOSS });

const stile = F('stile', 'Stile', 'Fences', ['fence', 'wood', 'steps'], ({ r, rv, add, season }) => {
  const W = r.range(50, 60);
  for (const x of [-W / 2, W / 2]) post(add, r, { x, h: 32, w: 3.6, ramp: PEAT, tone: 1.5 });
  for (const y of [-12, -24]) add({ name: 'Rail', type: 'path', soft: false, pts: rect(-W / 2, y - 1.6, W / 2, y + 1.6), ramp: PEAT, tone: 1.3, shade: 0.4, rim: 0.45, texture: 'grain' });
  const steps = [];
  for (const [x, y] of [[-12, -8], [12, -8], [0, -16]]) steps.push(add({ name: 'Step', type: 'path', soft: false, pts: rect(x - 8, y - 2.4, x + 8, y + 1), ramp: PEAT, tone: 1, shade: 0.4, rim: 0.5, cast: 0.4 }).pts);
  for (const x of [-12, 12]) add({ name: 'Step post', type: 'path', soft: false, pts: rect(x - 1.4, -8, x + 1.4, 0), ramp: PEAT, tone: 1.7, shade: 0.4 });
  add({ name: 'Arrow disc', type: 'ellipse', e: { cx: W / 2, cy: -28, rx: 3.6, ry: 3.6 }, ramp: GORSE, tone: 0.9, shade: 0.4, rim: 0.5 });
  add({ name: 'Arrow', type: 'path', soft: false, pts: arrowPts([W / 2 - 2.4, -28], [W / 2 + 2.6, -28], 1.2, 2, 3), ramp: DEEP, tone: 2, outline: false });
  if (snowy(season)) for (const pts of steps) snowCap(add, rv, pts, { thick: 1.8, ramp: SNOW, drips: 0 });
  turf(add, r, 0, W + 10, season, 3);
  return { contact: { w: W + 8, a: 0.25 }, hint: 'a wooden stile to climb over the fence, a little arrow disc on its post', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: PEAT, accent: GORSE });

const humpBridge = F('hump_bridge', 'Humpback bridge', 'Bridges', ['bridge', 'stone', 'water', 'platform'], ({ r, rv, add, season }) => {
  const W = r.range(84, 100);
  const H = r.range(22, 28);
  add({ name: 'Burn', type: 'path', pts: lumpPts(r, 0, -2, W * 0.32, 3, 0.05, 14, 0.6), ...(snowy(season) ? { ramp: LOCH, tone: 0.6 } : { ramp: LOCH, tone: 1.2 }), shade: 0.3, gloss: 0.4, outline: false });
  const outer = [[-W / 2, 0], [-W / 2, -H * 0.4], [-W * 0.25, -H * 0.85], [0, -H], [W * 0.25, -H * 0.85], [W / 2, -H * 0.4], [W / 2, 0], [W * 0.26, 0], [W * 0.2, -H * 0.38], [0, -H * 0.55], [-W * 0.2, -H * 0.38], [-W * 0.26, 0]];
  const b = add({ name: 'Bridge', type: 'path', pts: outer, sharp: [0, 6, 7, 11], ramp: STONE, tone: 1.45, shade: 0.6, rim: 0.5, texture: 'blocks', seed: r.int(1, 99) });
  add({ name: 'Arch ring', type: 'line', pts: [[-W * 0.26, 0], [-W * 0.2, -H * 0.38], [0, -H * 0.55], [W * 0.2, -H * 0.38], [W * 0.26, 0]], ramp: STONE, tone: 2.4, w: 2.4, clip: b.id });
  const parapet = add({ name: 'Parapet', type: 'path', pts: [[-W / 2 - 2, -H * 0.4], [-W * 0.25, -H * 0.85], [0, -H], [W * 0.25, -H * 0.85], [W / 2 + 2, -H * 0.4], [W / 2 + 2, -H * 0.4 - 6], [W * 0.25, -H * 0.85 - 6], [0, -H - 6], [-W * 0.25, -H * 0.85 - 6], [-W / 2 - 2, -H * 0.4 - 6]], ramp: STONE, tone: 1.2, shade: 0.45, rim: 0.5, cast: 0.4 });
  if (!snowy(season)) for (const x of [-W * 0.35, W * 0.3]) add({ name: 'Ivy', type: 'path', pts: lumpPts(r, x, -H * 0.5, 6, 4, 0.2, 10), ramp: MOSS, tone: 1.3, shade: 0.4, rim: 0.4, texture: 'leaves', clip: b.id });
  if (snowy(season)) snowCap(add, rv, parapet.pts, { thick: 3, ramp: SNOW, drips: 3 });
  for (const sx of [-1, 1]) {
    rock(add, r, { x: sx * (W / 2 + 8), w: 14, h: 9, ramp: STONE, tone: 1.3, cracks: 0, top: false, name: 'Bank stone' });
    if (!snowy(season)) grassTuft(add, r, sx * (W / 2 + 18), 0, 10, MOSS);
  }
  return { contact: { w: W, a: 0.25 }, hint: 'an old humpback stone bridge over a burn; snowy in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: STONE, accent: MOSS });

const fingerpost = F('fingerpost', 'Fingerpost', 'Signs', ['sign', 'wood', 'direction'], ({ r, rv, add, season }) => {
  post(add, r, { h: 52, w: 4.4, ramp: 'cream', tone: 0.8 });
  add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: -54, rx: 3.4, ry: 3.4 }, ramp: TARTAN, tone: 1, shade: 0.4, gloss: 0.4, rim: 0.5 });
  const arms = [];
  [[-1, -46], [1, -38], [-1, -30]].slice(0, r.pick([2, 3])).forEach(([dir, y]) => {
    const pts = turn([[0, y - 3.6], [dir * 26, y - 3.6], [dir * 31, y], [dir * 26, y + 3.6], [0, y + 3.6]], r.range(-3, 3), 0, y);
    const b = add({ name: 'Finger arm', type: 'path', soft: false, pts, ramp: 'cream', tone: 0.6, shade: 0.45, rim: 0.5, cast: 0.4 });
    for (const k of [0, 1]) add({ name: 'Painted words', type: 'line', pts: [[dir * (4 + k * 10), y], [dir * (11 + k * 10), y]], ramp: DEEP, tone: 2, w: 1.3, clip: b.id });
    arms.push(pts);
  });
  if (snowy(season)) for (const pts of arms) snowCap(add, rv, pts, { thick: 1.6, ramp: SNOW, drips: 1 });
  turf(add, r, 0, 30, season, 3);
  if (!snowy(season)) heatherClump(add, r, rv, 10, 12, 7, season);
  return { contact: { w: 28, a: 0.3 }, hint: 'a white fingerpost pointing down the glens', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: 'cream', accent: TARTAN });

// ---------- buildings ----------
const croft = F('croft', 'Croft cottage', 'Tents and huts', ['building', 'home', 'cottage', 'big'], ({ r, rv, add, season, night }) => {
  const W = r.range(70, 84);
  const H = r.range(26, 30);
  const wall = add({ name: 'White walls', type: 'path', pts: [[-W / 2, 0], [-W / 2 - 1, -H], [W / 2 + 1, -H], [W / 2, 0]], sharp: [0, 1, 2, 3], ramp: 'cream', tone: 1, shade: 0.55, rim: 0.4, texture: 'speckle', seed: r.int(1, 99) });
  shadeSide(add, wall.id, { cx: W / 2, cy: -H / 2, rx: W * 0.16, ry: H, ramp: 'cream', tone: 2.4, alpha: 0.4 });
  for (const sx of [-1, 1]) add({ name: 'Gable stone', type: 'path', soft: false, pts: rect(sx * W / 2 - (sx > 0 ? 4 : 0), -H - 18, sx * W / 2 + (sx > 0 ? 0 : 4), -H + 1), ramp: STONE, tone: 1.4, shade: 0.5, rim: 0.4, texture: 'blocks', seed: r.int(1, 99) });
  const roofTop = -H - 20;
  const roof = add({ name: 'Thatch roof', type: 'path', pts: [[-W / 2 - 4, -H + 3], [-W / 2 + 4, roofTop + 2], [W / 2 - 4, roofTop + 2], [W / 2 + 4, -H + 3], [W / 2 - 4, -H + 5], [-W / 2 + 4, -H + 5]], sharp: [0, 3], ramp: GORSE, tone: 1.8, shade: 0.55, rim: 0.5, texture: 'stripes', seed: r.int(1, 99), cast: 0.45 });
  void roof;
  for (let k = 0; k < 4; k++) add({ name: 'Thatch rope', type: 'line', pts: [[-W / 2 + 6 + k * (W - 12) / 3, roofTop + 3], [-W / 2 + 2 + k * (W - 4) / 3, -H + 4]], ramp: PEAT, tone: 1.8, w: 0.9 });
  for (const sx of [-1, 1]) add({ name: 'Rope stone', type: 'ellipse', e: { cx: sx * (W / 2 - 2), cy: -H + 7, rx: 2.6, ry: 2.2 }, ramp: STONE, tone: 1.4, shade: 0.4, rim: 0.4 });
  add({ name: 'Chimney', type: 'path', soft: false, pts: rect(W / 2 - 8, roofTop - 6, W / 2, roofTop + 4), ramp: STONE, tone: 1.3, shade: 0.4, rim: 0.45, texture: 'blocks' });
  const smoke = [];
  for (let i = 0; i < 2; i++) smoke.push(add({ name: 'Peat smoke', type: 'ellipse', e: { cx: W / 2 - 4 + i * 4, cy: roofTop - 10 - i * 8, rx: 3 + i * 2, ry: 2.6 + i * 1.4 }, ramp: STONE, tone: 0.5, shade: 0.3, alpha: 0.8 - i * 0.2, outline: false }).id);
  const dx = r.range(-W * 0.08, W * 0.08);
  add({ name: 'Door', type: 'path', soft: false, pts: rrect(dx - 6, -20, dx + 6, 0, 1.5), ramp: r.pick([TARTAN, LOCH, MOSS]), tone: 1.3, shade: 0.5, rim: 0.4, texture: 'grain', edge: 0.3 });
  const wins = [-W * 0.3, W * 0.3];
  for (const wx of wins) {
    add({ name: 'Window', type: 'path', soft: false, pts: rrect(wx - 5, -H * 0.72, wx + 5, -H * 0.3, 1), ...(night ? { color: LIT, flat: true } : { ramp: LOCH, tone: 1.6 }), shade: 0.4, gloss: 0.4, edge: 0.4 });
    add({ name: 'Window cross', type: 'line', pts: [[wx, -H * 0.72], [wx, -H * 0.3]], ramp: 'cream', tone: 1.2, w: 1 });
  }
  if (snowy(season)) snowCap(add, rv, [[-W / 2 - 4, -H + 3], [-W / 2 + 4, roofTop + 2], [W / 2 - 4, roofTop + 2], [W / 2 + 4, -H + 3]], { thick: 4, ramp: SNOW, drips: 4, inset: 0.02 });
  else for (const x of [-W / 2 - 6, W / 2 + 8]) heatherClump(add, r, rv, x, 14, 8, season);
  turf(add, r, 0, W + 24, season, 3);
  return { glow: night ? wins.map((wx) => glowAt(wx, -H * 0.5, 44, '#ffd08a', 0.4, 0.06)) : undefined, moves: { kind: 'glow', parts: smoke, emits: { kind: 'smoke', at: [W / 2 - 4, roofTop - 6] } }, contact: { w: W + 24, a: 0.32 }, hint: 'a white croft cottage under a roped thatch roof, peat smoke from the chimney; lit at night, snowy in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], times: ['night'], main: 'cream', accent: GORSE });

const bothy = F('bothy', 'Bothy', 'Tents and huts', ['building', 'shelter', 'stone'], ({ r, rv, add, season, night }) => {
  const W = r.range(44, 52);
  const H = r.range(22, 26);
  const wall = add({ name: 'Stone walls', type: 'path', soft: false, pts: rect(-W / 2, -H, W / 2, 0), ramp: STONE, tone: 1.4, shade: 0.55, rim: 0.4, texture: 'blocks', seed: r.int(1, 99) });
  shadeSide(add, wall.id, { cx: W / 2, cy: -H / 2, rx: W * 0.18, ry: H, ramp: STONE, tone: 2.7, alpha: 0.4 });
  const roofTop = -H - 14;
  const roofPts = [[-W / 2 - 5, -H + 3], [0, roofTop], [W / 2 + 5, -H + 3], [W / 2 + 3, -H + 5], [0, roofTop + 3], [-W / 2 - 3, -H + 5]];
  add({ name: 'Slate roof', type: 'path', soft: false, pts: roofPts, ramp: DEEP, tone: 1.5, shade: 0.5, rim: 0.5, texture: 'tiles', cast: 0.45 });
  add({ name: 'Door', type: 'path', soft: false, pts: rrect(-14, -17, -4, 0, 1.4), ramp: TARTAN, tone: 1.4, shade: 0.5, rim: 0.4, texture: 'grain', edge: 0.3 });
  add({ name: 'Window', type: 'path', soft: false, pts: rrect(6, -16, 14, -8, 1), ...(night ? { color: LIT, flat: true } : { ramp: LOCH, tone: 1.7 }), shade: 0.4, edge: 0.4 });
  add({ name: 'Bench', type: 'path', soft: false, pts: rect(W / 2 + 2, -8, W / 2 + 16, -6), ramp: PEAT, tone: 1.3, shade: 0.4, rim: 0.45 });
  for (const x of [W / 2 + 4, W / 2 + 14]) add({ name: 'Bench leg', type: 'path', soft: false, pts: rect(x - 1, -6, x + 1, 0), ramp: PEAT, tone: 1.7, shade: 0.4 });
  add({ name: 'Kettle', type: 'path', pts: [[W / 2 + 6, -8], [W / 2 + 5.4, -12], [W / 2 + 9, -13.4], [W / 2 + 12.6, -12], [W / 2 + 12, -8]], sharp: [0, 4], ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.5, gloss: 0.4 });
  if (snowy(season)) snowCap(add, rv, roofPts, { thick: 3.4, ramp: SNOW, drips: 3, inset: 0.02 });
  turf(add, r, 0, W + 30, season, 3);
  return { glow: night ? [glowAt(10, -12, 40, '#ffd08a', 0.42, 0.1)] : undefined, contact: { w: W + 30, a: 0.32 }, hint: 'a little stone bothy for walkers, a bench and a kettle outside; lit at night', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], times: ['night'], main: STONE, accent: DEEP });

const towerRuin = F('tower_ruin', 'Ruined tower', 'Special', ['ruin', 'castle', 'stone', 'big'], ({ r, rv, add, season }) => {
  const W = r.range(38, 46);
  const H = r.range(70, 86);
  const top = [];
  for (let i = 0; i <= 8; i++) top.push([W / 2 - (i / 8) * W, -H + (i % 2 ? 6 : 0) + Math.sin(i * 1.3) * 3 + (i > 5 ? i * 2.4 : 0)]);
  const t = add({ name: 'Tower', type: 'path', soft: false, pts: [[-W / 2 - 2, 0], [W / 2 + 2, 0], ...top], ramp: STONE, tone: 1.45, shade: 0.6, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
  shadeSide(add, t.id, { cx: W / 2, cy: -H / 2, rx: W * 0.25, ry: H * 0.7, ramp: STONE, tone: 2.8, alpha: 0.42 });
  for (const [y, w] of [[-H * 0.35, 7], [-H * 0.62, 6]]) add({ name: 'Arrow slit', type: 'path', soft: false, pts: rrect(-1.6, y - w, 1.6, y + w, 1.4), ramp: DEEP, tone: 2.6, shade: 0.3, outline: false, clip: t.id });
  add({ name: 'Arched doorway', type: 'path', pts: [[-7, 0], [-7, -14], [0, -21], [7, -14], [7, 0]], sharp: [0, 4], ramp: DEEP, tone: 2.6, shade: 0.3, outline: false, clip: t.id });
  if (!snowy(season)) {
    add({ name: 'Ivy', type: 'path', pts: lumpPts(r, -W * 0.3, -H * 0.5, 8, 18, 0.2, 14), ramp: MOSS, tone: 1.3, shade: 0.45, rim: 0.4, texture: 'leaves', clip: t.id });
    add({ name: 'Ivy', type: 'path', pts: lumpPts(r, W * 0.25, -H * 0.2, 7, 10, 0.2, 12), ramp: MOSS, tone: 1.5, shade: 0.45, rim: 0.4, texture: 'leaves', clip: t.id });
  }
  for (const [x, w] of [[-W / 2 - 10, 14], [W / 2 + 12, 18]]) rock(add, r, { x, w, h: w * 0.55, ramp: STONE, tone: 1.4, bands: 0, cracks: 0, texture: 'blocks', name: 'Fallen block' });
  if (snowy(season)) snowCap(add, rv, top.concat([[-W / 2 - 2, 0], [W / 2 + 2, 0]]), { thick: 3, ramp: SNOW, drips: 2 });
  turf(add, r, 0, W + 50, season, 4);
  if (!snowy(season)) heatherClump(add, r, rv, -W / 2 - 22, 16, 9, season);
  return { contact: { w: W + 40, a: 0.32 }, hint: 'the crumbling stump of an old castle tower, ivy up its side', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: STONE, accent: MOSS });

// ---------- the modern bits ----------
const phoneBox = F('phone_box', 'Red phone box', 'Special', ['modern', 'retro', 'booth', 'glow'], ({ r, rv, add, season, night }) => {
  const W = 22;
  const H = r.range(54, 60);
  add({ name: 'Plinth', type: 'path', soft: false, pts: rrect(-W / 2 - 3, -3, W / 2 + 3, 0.5, 1), ramp: STONE, tone: 1.3, shade: 0.4, rim: 0.4 });
  const box = add({ name: 'Phone box', type: 'path', soft: false, pts: rrect(-W / 2, -H, W / 2, -3, 2), ramp: TARTAN, tone: 1.2, shade: 0.55, rim: 0.5, gloss: 0.3 });
  shadeSide(add, box.id, { cx: W / 2, cy: -H / 2, rx: W * 0.2, ry: H, ramp: TARTAN, tone: 2.4, alpha: 0.4 });
  const glass = add({ name: 'Glass panes', type: 'path', soft: false, pts: rrect(-W / 2 + 3.5, -H + 12, W / 2 - 3.5, -10, 1), ...(night ? { color: '#fff2c8', flat: true } : { ramp: LOCH, tone: 0.9 }), shade: 0.3, gloss: 0.5 });
  for (let k = 1; k < 5; k++) add({ name: 'Glazing bar', type: 'line', pts: [[-W / 2 + 3.5, -H + 12 + k * ((H - 22) / 5)], [W / 2 - 3.5, -H + 12 + k * ((H - 22) / 5)]], ramp: TARTAN, tone: 1.2, w: 1.1, clip: glass.id });
  add({ name: 'Glazing bar', type: 'line', pts: [[0, -H + 12], [0, -10]], ramp: TARTAN, tone: 1.2, w: 1.1, clip: glass.id });
  add({ name: 'Sign panel', type: 'path', soft: false, pts: rrect(-W / 2 + 3, -H + 5, W / 2 - 3, -H + 10, 1), ...(night ? { color: '#ffffff', flat: true } : { ramp: 'cream', tone: 0.4 }), shade: 0.3 });
  add({ name: 'Sign stroke', type: 'line', pts: [[-5, -H + 7.5], [5, -H + 7.5]], ramp: DEEP, tone: 2, w: 1.1 });
  add({ name: 'Domed roof', type: 'path', pts: [[-W / 2 - 1.5, -H + 1], [-W / 2, -H - 4], [-W / 4, -H - 7], [W / 4, -H - 7], [W / 2, -H - 4], [W / 2 + 1.5, -H + 1]], sharp: [0, 5], ramp: TARTAN, tone: 1, shade: 0.45, rim: 0.55, gloss: 0.3, cast: 0.4 });
  add({ name: 'Crown', type: 'ellipse', e: { cx: 0, cy: -H - 8, rx: 3, ry: 1.8 }, ramp: TARTAN, tone: 0.9, gloss: 0.4 });
  add({ name: 'Door handle', type: 'path', soft: false, pts: rect(W / 2 - 3, -H * 0.5, W / 2 - 1.6, -H * 0.4), ramp: 'brass', tone: 1, gloss: 0.4, outline: false });
  if (snowy(season)) snowCap(add, rv, [[-W / 2 - 1.5, -H + 1], [-W / 2, -H - 4], [-W / 4, -H - 7], [W / 4, -H - 7], [W / 2, -H - 4], [W / 2 + 1.5, -H + 1]], { thick: 2.8, ramp: SNOW, drips: 2 });
  turf(add, r, 0, 36, season, 3);
  return { glow: night ? [glowAt(0, -H * 0.5, 60, '#fff0c0', 0.45)] : undefined, moves: { kind: 'hinge', parts: [], at: 'door' }, contact: { w: 30, a: 0.3 }, hint: 'a red phone box standing alone on the moor, glowing at night', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], times: ['night'], main: TARTAN, accent: 'cream' });

const busStop = F('bus_stop', 'Bus stop', 'Special', ['modern', 'road', 'shelter', 'seat'], ({ r, rv, add, season }) => {
  const W = r.range(54, 62);
  const H = r.range(40, 46);
  for (const x of [-W / 2 + 2, W / 2 - 2]) add({ name: 'Post', type: 'path', soft: false, pts: rect(x - 1.6, -H, x + 1.6, 0), ramp: 'iron', tone: 1.2, shade: 0.45, rim: 0.5 });
  add({ name: 'Back panel', type: 'path', soft: false, pts: rect(-W / 2 + 2, -H + 6, W / 2 - 2, -8), ramp: LOCH, tone: 0.6, shade: 0.3, gloss: 0.5, alpha: 0.55 });
  const roofPts = [[-W / 2 - 4, -H], [W / 2 + 4, -H - 4], [W / 2 + 4, -H + 1], [-W / 2 - 4, -H + 3]];
  add({ name: 'Roof', type: 'path', soft: false, pts: roofPts, ramp: MOSS, tone: 1.4, shade: 0.45, rim: 0.5, cast: 0.4 });
  add({ name: 'Bench', type: 'path', soft: false, pts: rrect(-W / 2 + 6, -14, W / 2 - 14, -11, 1), ramp: PEAT, tone: 1.2, shade: 0.4, rim: 0.45, texture: 'grain' });
  add({ name: 'Timetable', type: 'path', soft: false, pts: rrect(W / 2 - 13, -H + 10, W / 2 - 4, -H + 24, 1), ramp: 'cream', tone: 0.4, shade: 0.3, rim: 0.4 });
  for (let k = 0; k < 4; k++) add({ name: 'Times', type: 'line', pts: [[W / 2 - 11.5, -H + 13 + k * 2.8], [W / 2 - 5.5, -H + 13 + k * 2.8]], ramp: DEEP, tone: 2, w: 0.8 });
  add({ name: 'Stop pole', type: 'path', soft: false, pts: rect(W / 2 + 10, -H - 4, W / 2 + 12, 0), ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.45 });
  add({ name: 'Stop sign', type: 'ellipse', e: { cx: W / 2 + 11, cy: -H - 8, rx: 6, ry: 6 }, ramp: GORSE, tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.3 });
  add({ name: 'Bus mark', type: 'path', soft: false, pts: rrect(W / 2 + 7.6, -H - 10.4, W / 2 + 14.4, -H - 5.6, 1), ramp: DEEP, tone: 1.6, outline: false });
  sack(add, r, { x: -W / 2 + 12, y: -14, h: 9, w: 9, ramp: TARTAN, tie: PEAT, tone: 1.2, name: 'Shopping bag' });
  if (snowy(season)) snowCap(add, rv, roofPts, { thick: 2.6, ramp: SNOW, drips: 2 });
  turf(add, r, 0, W + 30, season, 3);
  return { contact: { w: W + 26, a: 0.28 }, hint: 'a little rural bus shelter with a bench and a timetable; someone forgot a tartan bag', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: MOSS, accent: GORSE });

const turbine = F('wind_turbine', 'Wind turbine', 'Special', ['modern', 'wind', 'tall', 'machine'], ({ r, add }) => {
  const H = r.range(104, 120);
  add({ name: 'Base', type: 'path', soft: false, pts: rrect(-10, -5, 10, 0, 1.5), ramp: STONE, tone: 1.2, shade: 0.4, rim: 0.4 });
  const tower = add({ name: 'Tower', type: 'path', soft: false, pts: [[-4.4, -4], [-2.2, -H], [2.2, -H], [4.4, -4]], ramp: 'cream', tone: 0.5, shade: 0.55, rim: 0.55, gloss: 0.3 });
  void tower;
  add({ name: 'Nacelle', type: 'path', soft: false, pts: rrect(-4, -H - 5, 12, -H + 2, 3), ramp: 'cream', tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
  const hub = [-5, -H - 1.5];
  const blades = [];
  const a0 = r.range(0, 120);
  for (let k = 0; k < 3; k++) {
    const a = a0 + k * 120;
    const L = H * 0.42;
    const c = Math.cos(a * DEG);
    const s = Math.sin(a * DEG);
    const pts = [[hub[0] - s * 2.4, hub[1] + c * 2.4], [hub[0] + c * L * 0.3 - s * 3.6, hub[1] + s * L * 0.3 + c * 3.6], [hub[0] + c * L, hub[1] + s * L], [hub[0] + c * L * 0.3 + s * 1.4, hub[1] + s * L * 0.3 - c * 1.4], [hub[0] + s * 2.4, hub[1] - c * 2.4]];
    blades.push(add({ name: 'Blade', type: 'path', pts, ramp: 'cream', tone: 0.45, shade: 0.45, rim: 0.5, gloss: 0.3 }).id);
  }
  blades.push(add({ name: 'Hub', type: 'ellipse', e: { cx: hub[0], cy: hub[1], rx: 3.4, ry: 3.4 }, ramp: 'cream', tone: 0.8, shade: 0.4, gloss: 0.4, rim: 0.5 }).id);
  add({ name: 'Red tip mark', type: 'path', soft: false, pts: rect(-2.3, -H + 6, 2.3, -H + 9), ramp: TARTAN, tone: 1.2, outline: false });
  add({ name: 'Door', type: 'path', soft: false, pts: rrect(-2.2, -14, 2.2, -5, 1), ramp: 'iron', tone: 1.4, shade: 0.4, outline: false });
  add({ name: 'Gravel', type: 'path', pts: lumpPts(r, 0, -1, 16, 2.6, 0.08, 12, 0.5), ramp: STONE, tone: 1.4, shade: 0.4, rim: 0.4, texture: 'speckle' });
  grassTuft(add, r, 14, 0, 9);
  return { contact: { w: 24, a: 0.25 }, moves: { kind: 'turn', parts: blades, pivot: hub, drive: 'wind', speed: 0.8 }, hint: 'a tall white wind turbine turning slowly on the hill' };
}, { main: 'cream', accent: TARTAN });

const games = F('highland_games', 'Games kit', 'Special', ['sport', 'goofy', 'games'], ({ r, rv, add, season }) => {
  const caber = add({ name: 'Caber', type: 'path', pts: tube([[-30, 0], [-14, -62]], 4.4, 3.4, { round0: false }), ramp: PEAT, tone: 1.3, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
  void caber;
  add({ name: 'Caber end', type: 'ellipse', e: { cx: -14, cy: -63, rx: 3.4, ry: 2.2, a: -14 }, ramp: GORSE, tone: 1.6, shade: 0.4, rim: 0.4 });
  add({ name: 'Hammer handle', type: 'line', pts: [[0, -1], [14, -26]], ramp: PEAT, tone: 1.3, w: 1.6 });
  add({ name: 'Hammer head', type: 'ellipse', e: { cx: 15, cy: -28, rx: 4.4, ry: 4.4 }, ramp: 'iron', tone: 1.1, shade: 0.45, rim: 0.5, gloss: 0.4 });
  rock(add, r, { x: 24, w: 12, h: 10, ramp: STONE, tone: 1.2, bands: 0, cracks: 0, name: 'Putting stone' });
  const flagPole = add({ name: 'Flag pole', type: 'line', pts: [[34, 0], [34, -40]], ramp: 'iron', tone: 1.4, w: 1.2 });
  void flagPole;
  const flag = add({ name: 'Tartan flag', type: 'path', soft: false, pts: [[34.6, -40], [50, -38], [50, -29], [34.6, -31]], ramp: TARTAN, tone: 1.1, shade: 0.4, rim: 0.45 });
  for (const y of [-36, -33]) add({ name: 'Tartan line', type: 'line', pts: [[34.6, y], [50, y + 1]], ramp: MOSS, tone: 1.4, w: 0.9, clip: flag.id });
  add({ name: 'Tartan line', type: 'line', pts: [[42, -39], [42, -30]], ramp: GORSE, tone: 1, w: 0.8, clip: flag.id });
  add({ name: 'Tartan blanket', type: 'path', soft: false, pts: [[-12, 0], [-8, -3], [10, -3], [14, 0]], ramp: TARTAN, tone: 1.3, shade: 0.4, rim: 0.4, texture: 'weave' });
  pot(add, r, { x: 6, y: -3, h: 9, w: 0.6, kind: 'tall', ramp: LOCH, tone: 1.2, name: 'Flask' });
  turf(add, r, 0, 90, season, 3);
  void rv;
  return { contact: { w: 84, a: 0.25 }, moves: { kind: 'cloth', parts: [flag.id], pin: 'left' }, hint: 'a caber, a hammer and a stone for the hill games, a tartan flag flapping' };
}, { main: PEAT, accent: TARTAN });

const lamp = F('street_lamp', 'Old street lamp', 'Lamps and braziers', ['lamp', 'light', 'iron'], ({ r, rv, add, season, night }) => {
  add({ name: 'Base', type: 'path', pts: [[-7, 0], [-5, -6], [5, -6], [7, 0]], sharp: [0, 3], ramp: DEEP, tone: 1.4, shade: 0.5, rim: 0.5 });
  add({ name: 'Post', type: 'path', soft: false, pts: rect(-1.6, -50, 1.6, -6), ramp: DEEP, tone: 1.2, shade: 0.5, rim: 0.5, gloss: 0.3 });
  add({ name: 'Ladder bar', type: 'path', soft: false, pts: rect(-6, -40, 6, -38.4), ramp: DEEP, tone: 1.4, shade: 0.4 });
  const L = hangLantern(add, r, { x: 0, y: -66, h: 16, w: 11, metal: DEEP, glass: 'butter', night, chain: 0, dome: false });
  add({ name: 'Collar', type: 'path', soft: false, pts: rrect(-3.4, -52, 3.4, -49, 1), ramp: DEEP, tone: 1, shade: 0.4, rim: 0.5 });
  if (snowy(season)) snowCap(add, rv, [[-8, -62], [8, -62], [8, -58], [-8, -58]], { thick: 2.4, ramp: SNOW, drips: 1 });
  turf(add, r, 0, 24, season, 3);
  if (!snowy(season)) grassTuft(add, r, 8, 0, 8);
  return { glow: night ? [glowAt(0, -58, 70, '#ffd890', 0.45, 0.08)] : undefined, moves: { kind: 'flicker', amount: 0.1, at: 'night' }, contact: { w: 22, a: 0.3 }, hint: 'an old cast-iron street lamp; lit at night', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], times: ['night'], main: DEEP, accent: 'butter' });

const picnic = F('tartan_picnic', 'Tartan picnic', 'Special', ['picnic', 'food', 'blanket'], ({ r, add }) => {
  const bl = add({ name: 'Tartan blanket', type: 'path', soft: false, pts: [[-36, 0], [-30, -6], [30, -6], [36, 0]], ramp: TARTAN, tone: 1.2, shade: 0.4, rim: 0.4 });
  for (const x of [-20, 0, 20]) add({ name: 'Tartan stripe', type: 'line', pts: [[x - 2, 0], [x + 1, -6]], ramp: MOSS, tone: 1.4, w: 1.6, clip: bl.id });
  add({ name: 'Tartan stripe', type: 'line', pts: [[-36, -3], [36, -3]], ramp: GORSE, tone: 1, w: 0.9, clip: bl.id });
  const bk = add({ name: 'Hamper', type: 'path', soft: false, pts: rrect(-22, -18, -4, -5, 2), ramp: GORSE, tone: 1.9, shade: 0.5, rim: 0.45, texture: 'weave' });
  void bk;
  add({ name: 'Hamper lid', type: 'path', soft: false, pts: rrect(-23, -21, -3, -17, 1.6), ramp: GORSE, tone: 1.6, shade: 0.4, rim: 0.5, cast: 0.3 });
  add({ name: 'Handle', type: 'line', pts: arc(-13, -21, 5, 4, 180, 360, 8), ramp: PEAT, tone: 1.5, w: 1.2 });
  pot(add, r, { x: 6, y: -5, h: 12, w: 0.55, kind: 'tall', ramp: LOCH, tone: 1.2, name: 'Thermos' });
  add({ name: 'Cup', type: 'path', pts: [[11, -5], [10.6, -9.6], [15.4, -9.6], [15, -5]], sharp: [0, 3], ramp: 'cream', tone: 0.6, shade: 0.4, rim: 0.4 });
  add({ name: 'Shortbread', type: 'path', soft: false, pts: rrect(18, -8, 26, -5.4, 0.8), ramp: GORSE, tone: 1.1, shade: 0.4, rim: 0.4 });
  add({ name: 'Shortbread', type: 'path', soft: false, pts: rrect(19, -10.6, 27, -8, 0.8), ramp: GORSE, tone: 1, shade: 0.4, rim: 0.4 });
  return { contact: { w: 72, a: 0.25 }, hint: 'a tartan picnic blanket, a hamper, a thermos of tea and shortbread' };
}, { main: TARTAN, accent: GORSE });

export const FAMILIES = [heather, gorse, rowan, pine, bracken, bogCotton, standingStone, cairn, boulder, lochShore, peatStack, stoneWall, stile, humpBridge, fingerpost, croft, bothy, towerRuin, phoneBox, busStop, turbine, games, lamp, picnic];

// ---------- backgrounds ----------
export const SKY_HOURS = {
  dawn: [[0, '#6a78b4'], [0.5, '#c8a4c0'], [0.82, '#f0c8b8'], [1, '#f8e0d0']],
  day: [[0, '#5a90cc'], [0.55, '#98bede'], [0.85, '#d0e0ea'], [1, '#eef0ec']],
  golden: [[0, '#5a7cbc'], [0.5, '#cca8a4'], [0.85, '#f4bc90'], [1, '#fcdcb0']],
  dusk: [[0, '#2c3074'], [0.45, '#7a5c98'], [0.8, '#e08c8c'], [1, '#f4b49c']],
  night: [[0, '#101a36'], [0.6, '#20285c'], [1, '#383e78']],
};
const LIGHTS = {
  dawn: { tint: '#ffa0b0', a: 0.12, sun: { x: 0.2, y: 0.56, r: 13, c: '#ffe0cc' } },
  day: { tint: '#c8d8f0', a: 0.05, sun: { x: 0.74, y: 0.15, r: 11, c: '#fff8ec' } },
  golden: { tint: '#ffa870', a: 0.14, sun: { x: 0.84, y: 0.46, r: 15, c: '#ffe0b0' } },
  dusk: { tint: '#5a4a90', a: 0.28, sun: { x: 0.88, y: 0.62, r: 16, c: '#ffb090' } },
  night: { tint: '#14205a', a: 0.5, moon: { x: 0.22, y: 0.16, r: 9, c: '#f0f4ff' } },
};
function heatherDots(layer, seed, w, n, ramp = HEATHER, tone = 1.4) {
  const out = [];
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = (i + r.range(0, 1)) * (w / n);
    const y = layer.top(x) + r.range(3, 10);
    out.push({ id: `h${out.length + 1}`, name: 'Heather patch', type: 'path', pts: unionPts([{ x: x - 5, y, r: 5 }, { x: x + 4, y: y - 1.6, r: 5.6 }, { x: x + 10, y: y + 1, r: 4 }], 24, y + 3).map(([a, b]) => [Math.round(a * 10) / 10, Math.round(b * 10) / 10]), ramp, tone, flat: true, outline: false });
  }
  return out;
}
function snowOver(shapes, names) {
  return shapes.filter((s) => names.includes(s.name)).map((s, i) => ({ ...s, id: `n${i + 1}`, ramp: SNOW, tone: 0.55, texture: undefined }));
}
function stoneSil(add, x, y, h, w, tone = 1.6) {
  add({ name: 'Standing stone', type: 'path', pts: [[x - w / 2, y + 2], [x - w / 2 - 1, y - h * 0.5], [x - w * 0.3, y - h], [x + w * 0.25, y - h - 2], [x + w / 2, y - h * 0.5], [x + w / 2 + 1, y + 2]], ramp: STONE, tone, flat: true, outline: false });
}

const glenBg = bgFamily(THEME, 'glen', 'Loch and glen', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 4, h: 90, ramp: DEEP, tone: 0.8, dark: 1.3, round: 0.5, edge: 1.6 });
  const loch = layerBench();
  bodyUnder(loch.add, lineOf(() => 0, W, 40), W, 160, { name: 'Far shore', ramp: GRASS, tone: 1.6 });
  loch.add({ name: 'Loch', type: 'path', soft: false, pts: rect(0, -14, W, 18), ramp: LOCH, tone: 1.2, flat: true, outline: false });
  loch.add({ name: 'Far water', type: 'path', soft: false, pts: rect(0, -14, W, -6), ramp: LOCH, tone: 0.8, flat: true, outline: false, alpha: 0.7 });
  for (let i = 0; i < 9; i++) loch.add({ name: 'Shine', type: 'line', pts: [[i * 54 + 10, 2 + (i % 3) * 4], [i * 54 + 30, 2 + (i % 3) * 4]], color: 'rgba(255,255,255,0.55)', w: 1 });
  const ix = 330;
  loch.add({ name: 'Island', type: 'path', pts: [[ix - 40, -8], [ix - 24, -16], [ix + 20, -18], [ix + 44, -8]], ramp: GRASS, tone: 2, flat: true, outline: false });
  loch.add({ name: 'Castle ruin', type: 'path', soft: false, pts: [[ix - 10, -14], [ix - 10, -44], [ix - 6, -44], [ix - 6, -40], [ix - 2, -40], [ix - 2, -46], [ix + 4, -46], [ix + 4, -38], [ix + 14, -36], [ix + 14, -14]], ramp: STONE, tone: 2, flat: true, outline: false });
  const slopes = hillLayer(s + 2, W, { amp: 8, ramp: GRASS, tone: 1.5, dark: 2, waves: [2, 3] });
  alongTop(slopes, s + 8, W, { n: 5, gap: 70, draw: (add, x, y, rr) => coneSil(add, x, y + 4, rr.range(28, 40), { ramp: MOSS, tone: 2.2, tiers: 3, w: rr.range(16, 22), seed: rr.int(1, 999) }) });
  const near = hillLayer(s + 3, W, { amp: 5, ramp: MOSS, tone: 1.6, dark: 2.1, waves: [3, 5] });
  for (const { id: _id, ...sh } of heatherDots(near, s + 9, W, 9, HEATHER, 1.8)) near.add(sh);
  const fg = layerBench();
  fg.add({ name: 'Heather bank', type: 'path', pts: unionPts([{ x: 0, y: -16, r: 26 }, { x: 34, y: -10, r: 20 }, { x: 64, y: -4, r: 14 }], 32, 2), ramp: DEEP, tone: 2.6, flat: true, outline: false });
  stoneSil(fg.add, 456, 2, 110, 30, 2.7);
  return bgSet({
    theme: THEME, id: 'glen', name: 'Loch and glen', seed, tags: ['loch', 'glen', 'castle'], hint: 'a long loch below misty mountains, a ruined castle on its island; heather purple in autumn',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 130, w: W, shapes: cloudBand(s + 4, W, { n: 4, y: -80, scale: 1, flat: 0.5, alpha: 0.9 }) },
      { id: 'far', name: 'Misty mountains', depth: 0.12, scroll: 0.18, y: 190, w: W, haze: 0.45, shapes: far.shapes },
      { id: 'loch', name: 'Loch and island', depth: 0.4, scroll: 0.4, y: 210, w: W, haze: 0.12, shapes: loch.shapes },
      { id: 'slopes', name: 'Grassy slopes', depth: 0.65, scroll: 0.65, y: 240, w: W, haze: 0.04, shapes: slopes.shapes },
      { id: 'near', name: 'Moor', depth: 0.88, scroll: 0.88, y: 262, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'loch'], colour: '#eef2f6', alpha: 0.55, y: 196, h: 18, kind: 'mist' }],
    foreground: [{ id: 'frame', name: 'Heather bank and stone', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { autumn: { layers: { slopes: heatherDots(slopes, s + 5, W, 14), near: heatherDots(near, s + 6, W, 12, HEATHER, 1.2) } }, winter: { layers: { far: snowOver(far.shapes, ['Mountains']), slopes: snowOver(slopes.shapes, ['Hills']) } } },
  });
});

const moorBg = bgFamily(THEME, 'moor', 'Stone circle moor', (s, seed) => {
  const W = VIEW.w;
  const far = hillLayer(s + 1, W, { amp: 14, ramp: DEEP, tone: 0.9, dark: 1.3, waves: [1, 2, 3], shadeBand: false });
  for (let i = 0; i < 3; i++) {
    const x = 60 + i * 140;
    const y = far.top(x) + 2;
    far.add({ name: 'Turbine', type: 'path', soft: false, pts: [[x - 1.2, y], [x - 0.8, y - 40], [x + 0.8, y - 40], [x + 1.2, y]], ramp: 'cream', tone: 0.8, flat: true, outline: false });
    for (let k = 0; k < 3; k++) {
      const a = (k * 120 + i * 30) * DEG;
      far.add({ name: 'Turbine blade', type: 'path', soft: false, pts: [[x, y - 41], [x + Math.cos(a) * 16 - Math.sin(a) * 1.4, y - 41 + Math.sin(a) * 16 + Math.cos(a) * 1.4], [x + Math.cos(a) * 16, y - 41 + Math.sin(a) * 16]], ramp: 'cream', tone: 0.8, flat: true, outline: false });
    }
  }
  const circle = hillLayer(s + 2, W, { amp: 5, ramp: GRASS, tone: 1.6, dark: 2, waves: [2, 3], shadeBand: false });
  const cx = 220;
  for (let i = 0; i < 7; i++) {
    const x = cx - 80 + i * 26;
    const h = 30 + ((i * 7) % 5) * 5;
    stoneSil(circle.add, x, circle.top(x) + 3, h, 14, 1.9);
  }
  const near = hillLayer(s + 3, W, { amp: 4, ramp: PEAT, tone: 1.6, dark: 2.1, waves: [2, 5] });
  const r = seeded(s + 4);
  for (let i = 0; i < 6; i++) {
    const x = (i + r.range(0.1, 0.9)) * (W / 6);
    const y = near.top(x) + 6;
    near.add({ name: 'Bog pool', type: 'ellipse', e: { cx: x, cy: y, rx: 14, ry: 3 }, ramp: LOCH, tone: 1.6, flat: true, outline: false });
    for (let k = 0; k < 3; k++) near.add({ name: 'Cotton tuft', type: 'ellipse', e: { cx: x - 8 + k * 8, cy: y - 10 - (k % 2) * 3, rx: 2.4, ry: 2.2 }, ramp: 'cream', tone: 0.3, flat: true, outline: false });
  }
  const fg = layerBench();
  const wallTop = [[-20, -40], [40, -42], [100, -36], [140, -24], [170, 2], [-20, 2]];
  fg.add({ name: 'Stone wall', type: 'path', pts: wallTop, sharp: [4, 5], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'moor', name: 'Stone circle moor', seed, tags: ['moor', 'stone circle', 'turbines'], hint: 'a windy moor with an old stone circle, bog pools and cotton grass, wind turbines on the far hills',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.12, y: 130, w: W, shapes: cloudBand(s + 5, W, { n: 4, y: -80, scale: 1.1, flat: 0.5 }) },
      { id: 'far', name: 'Far hills and turbines', depth: 0.15, scroll: 0.2, y: 196, w: W, haze: 0.45, shapes: far.shapes },
      { id: 'circle', name: 'Stone circle', depth: 0.45, scroll: 0.45, y: 222, w: W, haze: 0.12, shapes: circle.shapes },
      { id: 'near', name: 'Peat moor', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'circle'], colour: '#eef2f6', alpha: 0.5, y: 202, h: 16, kind: 'mist' }],
    foreground: [{ id: 'wall', name: 'Dry-stone wall', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { autumn: { layers: { circle: heatherDots(circle, s + 6, W, 12), near: heatherDots(near, s + 7, W, 10, HEATHER, 1.2) } }, winter: { layers: { far: snowOver(far.shapes, ['Hills']), circle: snowOver(circle.shapes, ['Hills']) } } },
  });
});

const croftBg = bgFamily(THEME, 'crofts', 'Crofting township', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 3, h: 80, ramp: DEEP, tone: 0.85, dark: 1.3, round: 0.55, edge: 1.6 });
  const crofts = hillLayer(s + 2, W, { amp: 4, ramp: GRASS, tone: 1.5, dark: 1.9, waves: [2], shadeBand: false });
  const r = seeded(s + 3);
  const lamps = [];
  for (let i = 0; i < 4; i++) {
    const x = (i + r.range(0.2, 0.8)) * (W / 4);
    const y = crofts.top(x) + 3;
    const w = r.range(34, 44);
    crofts.add({ name: 'Croft', type: 'path', soft: false, pts: rect(x - w / 2, y - 14, x + w / 2, y + 2), ramp: 'cream', tone: 1.1, flat: true, outline: false });
    crofts.add({ name: 'Croft roof', type: 'path', pts: [[x - w / 2 - 3, y - 12], [x - w / 2 + 4, y - 24], [x + w / 2 - 4, y - 24], [x + w / 2 + 3, y - 12]], sharp: [0, 3], ramp: GORSE, tone: 1.9, flat: true, outline: false });
    crofts.add({ name: 'Chimney smoke', type: 'ellipse', e: { cx: x + w / 2 - 6, cy: y - 32, rx: 4, ry: 3 }, ramp: STONE, tone: 0.6, flat: true, outline: false, alpha: 0.7 });
    for (const wx of [x - w * 0.28, x + w * 0.28]) {
      crofts.add({ name: 'Window', type: 'path', soft: false, pts: rect(wx - 2.4, y - 10, wx + 2.4, y - 5), ramp: LOCH, tone: 2, flat: true, outline: false });
      lamps.push({ layer: 'crofts', x: wx, y: y - 7.5, r: 14, c: '#ffd890', k: 0.65 });
    }
  }
  const fields = hillLayer(s + 4, W, { amp: 3, ramp: GRASS, tone: 1.3, dark: 1.8, waves: [2, 3] });
  for (let i = 0; i < 5; i++) {
    const x = i * (W / 5);
    fields.add({ name: 'Field wall', type: 'path', soft: false, pts: rect(x, fields.top(x) + 6, x + W / 5 - 10, fields.top(x) + 10), ramp: STONE, tone: 1.6, flat: true, outline: false });
    fields.add({ name: 'Strip field', type: 'path', soft: false, pts: rect(x + 4, fields.top(x) + 11, x + W / 5 - 14, fields.top(x) + 16), ramp: i % 2 ? GORSE : MOSS, tone: 1.4, flat: true, outline: false });
  }
  const fg = layerBench();
  fg.add({ name: 'Gate post', type: 'path', soft: false, pts: rect(400, -60, 408, 2), ramp: DEEP, tone: 2.7, flat: true, outline: false });
  for (let k = 0; k < 4; k++) fg.add({ name: 'Gate bar', type: 'path', soft: false, pts: rect(408, -54 + k * 13, 500, -50 + k * 13), ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Gate brace', type: 'path', soft: false, pts: [[408, -8], [412, -8], [500, -50], [496, -50]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Gorse', type: 'path', pts: unionPts([{ x: 10, y: -20, r: 24 }, { x: 40, y: -12, r: 18 }], 30, 2), ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'crofts', name: 'Crofting township', seed, tags: ['village', 'crofts', 'fields'], hint: 'white thatched crofts with peat smoke, strip fields behind stone walls; windows lit at night',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 130, w: W, shapes: cloudBand(s + 5, W, { n: 3, y: -80, scale: 1, flat: 0.5 }) },
      { id: 'far', name: 'Mountains', depth: 0.12, scroll: 0.18, y: 196, w: W, haze: 0.45, shapes: far.shapes },
      { id: 'crofts', name: 'Crofts', depth: 0.45, scroll: 0.45, y: 222, w: W, haze: 0.08, shapes: crofts.shapes },
      { id: 'fields', name: 'Strip fields', depth: 0.8, scroll: 0.8, y: 248, w: W, haze: 0, shapes: fields.shapes },
    ],
    fog: [{ between: ['far', 'crofts'], colour: '#eef2f6', alpha: 0.45, y: 202, h: 16, kind: 'mist' }],
    foreground: [{ id: 'gate', name: 'Field gate and gorse', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: { ...LIGHTS, dusk: { ...LIGHTS.dusk, lamps }, night: { ...LIGHTS.night, lamps } },
    seasons: { spring: { layers: { fields: heatherDots(fields, s + 6, W, 8, GORSE, 0.9) } }, winter: { layers: { far: snowOver(far.shapes, ['Mountains']), crofts: snowOver(crofts.shapes, ['Hills', 'Croft roof']), fields: snowOver(fields.shapes, ['Hills']) } } },
  });
});
export const BACKGROUNDS = [glenBg, moorBg, croftBg];

// ---------- effects ----------
const FX = (id, name, o) => fxOf(THEME, id, name, o);
export const EFFECTS = [
  FX('heather_wind', 'Heather on the wind', {
    cat: 'ambient', element: 'wind', size: 'big', loop: true, dur: 2.6, tags: ['wind', 'heather', 'moor'],
    layers: [
      { name: 'Gust', kind: 'smear', t0: 0, t1: 1.2, x: -10, y: -24, s0: 60, s1: 72, a0: 0.4, a1: 0, from: -100, to: -60, thick: 2.2, color: '#e8e4f0', core: '#ffffff', ease: 'smooth' },
      { name: 'Heather bits', kind: 'petals', t0: 0, t1: 2.6, x: -20, y: -20, n: 8, s0: 2.6, s1: 2.4, a0: 1, a1: 0.6, spread0: 6, spread1: 80, squash: 0.25, sway: 12, swayHz: 0.7, fall: 10, spin: 1.6, seed: 3, color: '#9a7cbc', core: '#eae3ee' },
      { name: 'Grass seeds', kind: 'motes', t0: 0.6, t1: 2.6, y: -14, n: 8, s0: 2.4, s1: 2, a0: 0.9, a1: 0, spread0: 6, spread1: 70, squash: 0.25, sway: 10, rise: 6, seed: 9, color: '#c4ceae', core: '#ffffff', ease: 'linear' },
    ],
  }),
  FX('mist', 'Rolling mist', {
    cat: 'weather', element: 'water', size: 'big', loop: true, dur: 4, tags: ['mist', 'fog', 'weather'],
    layers: [
      { name: 'Mist bank', kind: 'glow', t0: 0, t1: 4, x: -30, y: -10, s0: 50, s1: 70, a0: 0.4, a1: 0, squash: 0.3, color: '#eef2f6', core: '#ffffff', ease: 'smooth' },
      { name: 'Mist bank, drifting', kind: 'glow', t0: 1.2, t1: 4, x: 30, y: -18, s0: 46, s1: 66, a0: 0.35, a1: 0, squash: 0.3, color: '#e6ecf2', core: '#ffffff', ease: 'smooth' },
      { name: 'Wisps', kind: 'motes', t0: 0, t1: 4, y: -12, n: 8, s0: 12, s1: 18, a0: 0.3, a1: 0, spread0: 10, spread1: 80, squash: 0.25, sway: 8, swayHz: 0.3, rise: 4, seed: 13, color: '#f0f4f8', core: '#ffffff', ease: 'linear' },
    ],
  }),
  FX('drizzle', 'Soft drizzle', {
    cat: 'weather', element: 'water', size: 'big', loop: true, dur: 1.2, tags: ['rain', 'weather'],
    layers: [
      { name: 'Raindrops', kind: 'motes', t0: 0, t1: 1.2, y: -90, n: 14, s0: 1.8, s1: 1.5, a0: 0.8, a1: 0.3, spread0: 10, spread1: 80, squash: 0.3, fall: 90, seed: 17, color: '#94b7c9', core: '#ffffff', ease: 'linear' },
      { name: 'Splashes', kind: 'ring', t0: 0.7, t1: 1.2, y: -2, s0: 2, s1: 8, a0: 0.6, a1: 0, squash: 0.35, thick: 1.8, color: '#94b7c9', core: '#ffffff' },
    ],
  }),
  FX('stone_glow', 'Old stone glow', {
    cat: 'magic', element: 'stars', size: 'big', dur: 1.4, tags: ['ancient', 'stones', 'magic'],
    layers: [
      { name: 'Ring of light', kind: 'ring', t0: 0, t1: 1, y: -2, s0: 8, s1: 50, a0: 0.9, a1: 0, squash: 0.3, thick: 5, color: '#c5b1d4', core: '#ffffff' },
      { name: 'Rising light', kind: 'glow', t0: 0, t1: 1.4, y: -30, s0: 8, s1: 18, a0: 0.6, a1: 0, squash: 2.2, color: '#9a7cbc', core: '#f4eefa', add: true, ease: 'smooth' },
      { name: 'Spiral sparkles', kind: 'sparkles', t0: 0.1, t1: 1.4, y: -20, n: 10, s0: 3.4, s1: 2.2, a0: 1, a1: 0.2, spread0: 4, spread1: 36, rise: 30, seed: 21, color: '#eae3ee', core: '#ffffff' },
    ],
  }),
  FX('cotton_seeds', 'Cotton grass fluff', {
    cat: 'ambient', element: 'nature', size: 'big', loop: true, dur: 3.2, tags: ['seeds', 'bog', 'wind'],
    layers: [
      { name: 'Fluff', kind: 'motes', t0: 0, t1: 3.2, y: -20, n: 9, s0: 3.6, s1: 3.2, a0: 1, a1: 0, spread0: 6, spread1: 70, squash: 0.4, sway: 12, swayHz: 0.5, rise: 16, seed: 25, color: '#ffffff', core: '#ffffff', ease: 'linear' },
      { name: 'Fluff, further', kind: 'sparkles', t0: 1, t1: 3.2, y: -30, n: 5, s0: 2, s1: 1.6, a0: 0.9, a1: 0, spread0: 6, spread1: 60, squash: 0.4, rise: 10, seed: 27, color: '#f4f0f8', core: '#ffffff' },
    ],
  }),
  FX('gorse_burst', 'Gorse bloom burst', {
    cat: 'heal', element: 'nature', size: 'hit', dur: 0.9, tags: ['flowers', 'heal', 'spring'],
    layers: [
      { name: 'Bloom', kind: 'bloom', t0: 0, t1: 0.5, y: -20, n: 6, s0: 6, s1: 22, a0: 1, a1: 0, open: 0.6, color: '#e5bf4b', r0: 0, r1: 40 },
      { name: 'Glow', kind: 'glow', t0: 0, t1: 0.4, y: -20, s0: 5, s1: 22, a0: 1, a1: 0, color: '#e9d894', core: '#fffbe8', add: true },
      { name: 'Petals', kind: 'petals', t0: 0.04, t1: 0.9, y: -20, n: 8, s0: 3.6, s1: 3.2, a0: 1, a1: 0.8, spread0: 2, spread1: 30, fall: 20, sway: 6, spin: 1.6, seed: 31, color: '#e5bf4b', core: '#fff6d8' },
    ],
  }),
];

// ---------- what's saved ----------
export const PICKS = {
  props: [
    ['heather', 1, ['summer', 'autumn', 'winter']], ['heather', 2, ['autumn']], ['gorse', 1, ['spring', 'winter']], ['gorse', 2, ['spring']],
    ['rowan', 1, ['autumn', 'winter']], ['rowan', 2, ['autumn']], ['scots_pine', 1, ['winter']], ['scots_pine', 2, ['winter']],
    ['bracken', 1, ['autumn', 'winter']], ['bracken', 2], ['bog_pool', 1, ['winter']], ['bog_pool', 2],
    ['standing_stone', 1, ['winter']], ['standing_stone', 2], ['standing_stone', 4, ['winter']], ['cairn', 1, ['winter']], ['cairn', 2],
    ['lichen_boulder', 1, ['winter']], ['lichen_boulder', 2], ['loch_shore', 1, ['winter']], ['loch_shore', 2], ['peat_stack', 1, ['winter']],
    ['dry_stone_wall', 1, ['winter']], ['dry_stone_wall', 2], ['stile', 1, ['winter']], ['hump_bridge', 1, ['winter']], ['hump_bridge', 2],
    ['fingerpost', 1, ['winter']], ['fingerpost', 2], ['croft', 1, ['winter', 'night']], ['croft', 2, ['night']], ['bothy', 1, ['winter', 'night']],
    ['tower_ruin', 1, ['winter']], ['tower_ruin', 2], ['phone_box', 1, ['winter', 'night']], ['bus_stop', 1, ['winter']], ['wind_turbine', 1], ['wind_turbine', 2],
    ['highland_games', 1], ['street_lamp', 1, ['winter', 'night']], ['tartan_picnic', 1], ['tartan_picnic', 2],
  ],
  backgrounds: [['glen', 1], ['moor', 1], ['crofts', 1]],
};
