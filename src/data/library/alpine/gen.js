// Alpine mountains (docs/library.md, pack 2 "Dry, hot and high"): crisp, high, pine scent. The theme's generators:
// its prop families (each `draft(seed, { season, time })` a whole library prop, pure and seeded, never
// Math.random), its background sets and its effects; drawn with the pack's kit (../desert/kit.js, scenery.js).
// Snow on everything outdoors in winter; chalets lit at night; the ski resort's lifts and snow cannon beside an
// alphorn, a cuckoo-clock post and a pot of cheese fondue.
import { family, wobble, strata, shadeSide, rect, rrect, arc, sym, tube, smoothLine, sagLine, turn, flame, glowAt, LIT, rock, pot, barrel, crate, sack, post, hangLantern, tuft, cushion, snowCap, starPts, arrowPts, wheel, lumpPts, unionPts, leafPts, DEG } from '../desert/kit.js';
import { VIEW, layerBench, lineOf, bodyUnder, cloudBand, mountainLayer, hillLayer, alongTop, coneSil, bgSet, bgFamily, fxOf } from '../desert/scenery.js';
import { flower, seeded } from '../../../render/roompieces/nature.js';

export const THEME = 'alpine';
export const PALETTE = {
  alpine_sky: ['#e5f1f5', '#b0d3e8', '#6ea8de', '#3466c2', '#2a366b'],
  alpine_snow: ['#f5f8fa', '#dce7ef', '#b5cce3', '#738bc4', '#3f4779'],
  alpine_pine: ['#a7c8b1', '#72b18b', '#488e6b', '#2d5346', '#1f322f'],
  alpine_wood: ['#d4c4a7', '#c49a6b', '#a86a3a', '#653726', '#371e1b'],
  alpine_rock: ['#e3e5e8', '#b6bdc8', '#8991a9', '#5e617e', '#343248'],
  alpine_red: ['#ebd1c8', '#de9589', '#d64a44', '#9b2837', '#471b28'],
  alpine_flower: ['#e9e5f5', '#bcb4e9', '#7772de', '#5335c5', '#442b6e'],
  alpine_meadow: ['#e0e7d2', '#b9d29b', '#8cc060', '#548d3d', '#284424'],
  alpine_deep: ['#a5b5ca', '#6e85b5', '#445592', '#2a2d55', '#211e33'],
};
const SKY = 'alpine_sky';
const SNOW = 'alpine_snow';
const PINE = 'alpine_pine';
const WOOD = 'alpine_wood';
const ROCK = 'alpine_rock';
const RED = 'alpine_red';
const FLOWER = 'alpine_flower';
const MEADOW = 'alpine_meadow';
const DEEP = 'alpine_deep';
const F = (id, name, cat, tags, draw, base = {}) => family(THEME, id, name, cat, tags, draw, { main: base.main ?? PINE, accent: base.accent ?? WOOD, ...base });
const snowy = (season) => season === 'winter';

// The ground a thing stands on: a tuft of meadow, or a drift of snow in winter.
function ground(add, r, x, w, season, h = 3.5) {
  const pts = [[x - w / 2, 0.6]];
  for (let i = 1; i < 6; i++) pts.push([x - w / 2 + (i / 6) * w, -h * Math.sin((i / 6) * Math.PI) * r.range(0.8, 1.15)]);
  pts.push([x + w / 2, 0.6]);
  return add({ name: snowy(season) ? 'Snow drift' : 'Meadow', type: 'path', pts, sharp: [0, pts.length - 1], ramp: snowy(season) ? SNOW : MEADOW, tone: snowy(season) ? 0.6 : 1.3, shade: 0.45, rim: 0.5, texture: snowy(season) ? undefined : 'leaves', seed: 7 });
}
// A fir's tiers: soft-edged triangles stacked, darker inside, each with snow on its top in winter. Returns ids.
function firTiers(add, r, rv, { x = 0, base = 0, h = 70, w = 40, tiers = 4, season, ramp = PINE }) {
  const ids = [];
  for (let k = 0; k < tiers; k++) {
    const t = k / tiers;
    const yb = base - h * 0.12 - h * 0.82 * t;
    const hw = (w / 2) * (1 - t * 0.72) * r.range(0.94, 1.06);
    const ht = h * 0.34;
    const pts = [[x, yb - ht], [x - hw * 0.45, yb - ht * 0.5], [x - hw, yb - 1], [x - hw * 0.72, yb + 1.6], [x - hw * 0.35, yb + 0.4], [x, yb + 2], [x + hw * 0.35, yb + 0.4], [x + hw * 0.72, yb + 1.6], [x + hw, yb - 1], [x + hw * 0.45, yb - ht * 0.5]];
    const s = add({ name: 'Fir tier', type: 'path', pts, ramp, tone: 1.35 + (tiers - k) * 0.06, shade: 0.6, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: k ? 0.4 : 0 });
    add({ name: 'Tier shade', type: 'path', pts: [[x + hw * 0.1, yb - ht * 0.8], [x + hw, yb - 1], [x + hw * 0.4, yb + 1], [x + hw * 0.05, yb - ht * 0.2]], ramp, tone: 2.5, flat: true, outline: false, clip: s.id, alpha: 0.45 });
    ids.push(s.id);
    if (snowy(season)) snowCap(add, rv, pts, { thick: 2.6, ramp: SNOW, drips: 2, inset: 0.08 });
  }
  return ids;
}

// ---------- trees and plants ----------
const fir = F('fir', 'Fir tree', 'Plants and trees', ['plant', 'tree', 'pine', 'tall'], ({ r, rv, add, season }) => {
  const n = r.pick([1, 1, 2]);
  const ids = [];
  ground(add, r, 0, n === 2 ? 56 : 40, season, 4);
  const trees = n === 1 ? [[0, r.range(64, 84), r.range(36, 44)]] : [[-12, r.range(66, 80), 34], [14, r.range(44, 54), 26]];
  for (const [x, h, w] of trees) {
    add({ name: 'Trunk', type: 'path', soft: false, pts: rect(x - 2.4, -h * 0.2, x + 2.4, 0.5), ramp: WOOD, tone: 1.8, shade: 0.5, rim: 0.4 });
    ids.push(...firTiers(add, r, rv, { x, h, w, tiers: r.int(4, 5), season }));
  }
  if (!snowy(season)) for (let k = 0; k < 2; k++) add({ name: 'Pine cone', type: 'ellipse', e: { cx: r.range(-16, 16), cy: -1.6, rx: 2, ry: 1.6 }, ramp: WOOD, tone: 1.4, shade: 0.4, rim: 0.4, texture: 'scales' });
  return { contact: { w: n === 2 ? 50 : 36, a: 0.3 }, moves: { kind: 'sway', parts: ids, pivot: [0, 0], amp: 1.4, period: 3.6 }, name: n === 2 ? 'Fir trees' : 'Fir tree', hint: 'a tiered fir, snow on every tier in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: PINE, accent: WOOD });

const larch = F('larch', 'Larch', 'Plants and trees', ['plant', 'tree', 'larch'], ({ r, rv, add, season }) => {
  const H = r.range(60, 76);
  const lean = r.range(-4, 4);
  ground(add, r, 0, 38, season);
  const T = tube([[0, 0], [lean, -H]], 2.8, 1.2, { round0: false });
  add({ name: 'Trunk', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: WOOD, tone: 1.6, shade: 0.5, rim: 0.4 });
  const ids = [];
  const col = season === 'autumn' ? ['butter', 1.25] : season === 'spring' ? [MEADOW, 0.95] : [MEADOW, 1.35];
  if (season !== 'winter') {
    // (a soft, lumpy cone of needles round the trunk, its branches showing through)
    const circles = [];
    for (let k = 0; k < 9; k++) {
      const t = k / 8;
      const y = -H * (0.22 + t * 0.74);
      const R = (1 - t) * 13 + 4;
      for (const sx of [-1, 1]) circles.push({ x: lean * (-y / H) + sx * R * 0.55, y: y + r.range(-1.5, 1.5), r: R * r.range(0.62, 0.76) });
    }
    circles.push({ x: lean, y: -H * 0.98, r: 4 });
    const crown = add({ name: 'Needle crown', type: 'path', pts: unionPts(circles, 56), ramp: col[0], tone: col[1], shade: 0.6, rim: 0.5, texture: 'leaves', seed: r.int(1, 99) });
    ids.push(crown.id);
    for (let k = 0; k < 5; k++) {
      const t = (k + 0.5) / 5;
      const y = -H * (0.26 + t * 0.6);
      const reach = (1 - t) * 13 + 4;
      for (const sx of [-1, 1]) add({ name: 'Branch', type: 'line', pts: [[lean * (-y / H), y], [lean * (-y / H) + sx * reach, y + reach * 0.32]], ramp: WOOD, tone: 2.1, w: 0.9, clip: crown.id, alpha: 0.7 });
    }
    add({ name: 'Shade side', type: 'path', pts: unionPts(circles.filter((c) => c.x > lean * 0.5).map((c) => ({ ...c, x: c.x + 2 })), 40), ramp: col[0], tone: col[1] + 1, flat: true, outline: false, clip: crown.id, alpha: 0.35 });
  } else {
    for (let k = 0; k < 6; k++) {
      const t = (k + 0.5) / 6;
      const y = -H * (0.25 + t * 0.72);
      const reach = (1 - t) * 18 + 5;
      for (const sx of [-1, 1]) {
        const end = [lean * (y / -H) + sx * reach, y + reach * 0.3];
        add({ name: 'Bare branch', type: 'line', pts: [[lean * (y / -H), y], end], ramp: WOOD, tone: 1.9, w: 1.1 });
        snowCap(add, rv, tube([[lean * (y / -H), y], end], 1.6, 1.4), { thick: 1.6, ramp: SNOW, drips: 0 });
      }
    }
  }
  return { contact: { w: 36, a: 0.3 }, moves: { kind: 'sway', parts: ids, pivot: [lean, -H * 0.4], amp: 1.8, period: 3.2 }, hint: 'a soft-needled larch: green in summer, gold in autumn, bare with snow in winter', tags: season !== 'all' ? [season] : [] };
}, { seasons: ['spring', 'autumn', 'winter'], main: MEADOW, accent: WOOD });

const alpineFlowers = F('alpine_flowers', 'Alpine flowers', 'Plants and trees', ['plant', 'flowers', 'meadow'], ({ r, rv, add, season }) => {
  const kind = r.pick(['edelweiss', 'gentian', 'mix']);
  const full = season === 'spring' || season === 'summer';
  ground(add, r, 0, 44, season, 4);
  const n = r.int(5, 7);
  const ids = [];
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * r.range(6, 7.5);
    const h = r.range(8, 16);
    const st = add({ name: 'Stem', type: 'line', pts: [[x, -2], [x + r.range(-2, 2), -h]], ramp: MEADOW, tone: 1.8, w: 1.1 });
    ids.push(st.id);
    const [tx, ty] = st.pts[1];
    const k = kind === 'mix' ? (i % 2 ? 'edelweiss' : 'gentian') : kind;
    if (k === 'edelweiss') {
      add({ name: 'Edelweiss', type: 'path', soft: false, pts: starPts(tx, ty, full ? 4.2 : 2.8, 0.42, 6), ramp: 'cream', tone: 0.6, shade: 0.4, rim: 0.4 });
      add({ name: 'Edelweiss heart', type: 'ellipse', e: { cx: tx, cy: ty, rx: 1.4, ry: 1.3 }, ramp: 'butter', tone: 1, shade: 0.3, outline: false });
    } else {
      add({ name: 'Gentian bell', type: 'path', pts: [[tx - 3, ty - 4.6], [tx - 2.6, ty + 1], [tx, ty + 2.4], [tx + 2.6, ty + 1], [tx + 3, ty - 4.6], [tx + 1.4, ty - 3.2], [tx, ty - 4.8], [tx - 1.4, ty - 3.2]], ramp: FLOWER, tone: full ? 1.3 : 1.7, shade: 0.5, rim: 0.5 });
    }
    add({ name: 'Leaf', type: 'path', pts: leafPts(x, -2, r.range(5, 7), 1.8, -90 + (i % 2 ? 50 : -50), 0.3), ramp: MEADOW, tone: 1.3, shade: 0.4, rim: 0.4 });
  }
  if (snowy(season)) add({ name: 'Snow over them', type: 'path', pts: lumpPts(r, 0, -2, 22, 4, 0.08, 14, 0.6), ramp: SNOW, tone: 0.5, shade: 0.4, rim: 0.5 });
  return { contact: { w: 44, a: 0.2 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.4 }, name: { edelweiss: 'Edelweiss', gentian: 'Gentians', mix: 'Edelweiss and gentians' }[kind], hint: 'little alpine flowers; fullest in spring and summer, under snow in winter', tags: full ? ['flowers'] : [] };
}, { seasons: ['summer', 'winter'], main: MEADOW, accent: FLOWER });

// ---------- rocks and ground ----------
const granite = F('granite', 'Granite boulder', 'Rocks and formations', ['rock', 'granite'], ({ r, rv, add, season }) => {
  const n = r.pick([1, 2]);
  const xs = n === 1 ? [0] : [-10, 16];
  const tops = [];
  xs.forEach((x, i) => {
    const w = (i ? 24 : 40) * r.range(0.9, 1.1);
    const h = w * r.range(0.6, 0.78);
    const s = rock(add, r, { x, w, h, ramp: ROCK, tone: 1.25, bands: 0, cracks: 2, wob: 0.12, name: 'Granite' });
    if (!snowy(season)) add({ name: 'Lichen', type: 'path', pts: lumpPts(r, x - w * 0.18, -h * 0.72, w * 0.14, h * 0.08, 0.2, 9), ramp: 'butter', tone: 1.2, shade: 0.3, outline: false, clip: s.id, alpha: 0.8 });
    tops.push(s.pts);
  });
  if (snowy(season)) for (const pts of tops) snowCap(add, rv, pts, { thick: 3, ramp: SNOW, drips: 2 });
  ground(add, r, 4, n * 26 + 16, season, 3);
  if (!snowy(season)) tuft(add, r, { x: -n * 14 - 8, h: 9, n: 5, ramp: MEADOW, tone: 1.4, spread: 40, w: 1.3 });
  return { contact: { w: n * 26 + 16, a: 0.3 }, name: n === 1 ? 'Granite boulder' : 'Granite boulders', hint: 'grey granite with yellow lichen; snow-topped in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: ROCK, accent: SNOW });

const ledge = F('mountain_ledge', 'Mountain ledge', 'Ground', ['ground', 'rock', 'platform', 'ledge'], ({ r, rv, add, season }) => {
  const W = r.range(84, 104);
  const H = r.range(22, 28);
  const pts = wobble(r, [[-W / 2, 0], [-W / 2 - 3, -H * 0.4], [-W / 2 + 2, -H * 0.8], [-W / 2 + 8, -H], [W / 2 - 6, -H - 1], [W / 2 + 3, -H * 0.8], [W / 2, -H * 0.3], [W / 2 - 4, 0]], 0.9);
  const s = add({ name: 'Ledge', type: 'path', pts, sharp: [0, 7, 3, 4], ramp: ROCK, tone: 1.4, shade: 0.65, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  strata(add, r, s.id, { x0: -W / 2, x1: W / 2, y0: -H, y1: -2, n: 2, ramp: ROCK, tone: 1.7 });
  add({ name: 'Grassy top', type: 'path', pts: [[-W / 2 + 6, -H - 0.6], [W / 2 - 6, -H - 1.6], [W / 2 - 4, -H + 3], [W * 0.2, -H + 4.6], [-W * 0.2, -H + 3.6], [-W / 2 + 4, -H + 4]], ramp: snowy(season) ? SNOW : MEADOW, tone: snowy(season) ? 0.5 : 1.2, shade: 0.4, rim: 0.5, cast: 0.35, texture: snowy(season) ? undefined : 'leaves', seed: r.int(1, 99) });
  shadeSide(add, s.id, { cx: W / 2, cy: -H / 2, rx: W * 0.14, ry: H * 0.8, ramp: ROCK, tone: 2.8, alpha: 0.45 });
  for (let i = 0; i < 2; i++) {
    const x = r.range(-W * 0.35, W * 0.35);
    add({ name: 'Crack', type: 'line', pts: [[x, -H + 6], [x + r.range(-2, 2), -H * 0.5], [x + r.range(-3, 3), -H * 0.1]], ramp: ROCK, tone: 3, w: 0.9, taper: true, clip: s.id });
  }
  if (!snowy(season)) for (const x of [-W * 0.25, W * 0.3]) flower(add, x, -H - 2.6, 2.4, 6, 'cream', rv, 'butter');
  else add({ name: 'Icicle', type: 'path', pts: [[W * 0.2, -H + 3], [W * 0.2 + 1.6, -H + 3], [W * 0.2 + 0.8, -H + 10]], ramp: SKY, tone: 0.4, shade: 0.2, gloss: 0.6, rim: 0.4 });
  return { contact: { w: W, a: 0.3 }, hint: 'a rock ledge with a grassy top to stand on; snowy in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: ROCK, accent: MEADOW });

// ---------- buildings ----------
const chalet = F('chalet', 'Chalet', 'Tents and huts', ['building', 'home', 'cabin', 'big'], ({ r, rv, add, season, night }) => {
  const W = r.range(74, 88);
  const H = r.range(34, 40);
  const two = r.chance(0.5);
  add({ name: 'Stone base', type: 'path', soft: false, pts: rect(-W / 2 - 2, -9, W / 2 + 2, 0), ramp: ROCK, tone: 1.3, shade: 0.5, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
  const wall = add({ name: 'Log walls', type: 'path', soft: false, pts: rect(-W / 2, -H, W / 2, -9), ramp: WOOD, tone: 1.25, shade: 0.55, rim: 0.4, texture: 'stripes', seed: r.int(1, 99) });
  shadeSide(add, wall.id, { cx: W / 2, cy: -H / 2, rx: W * 0.16, ry: H, ramp: WOOD, tone: 2.6, alpha: 0.4 });
  const winY = -H * 0.72;
  const wins = two ? [-W * 0.28, W * 0.28] : [-W * 0.26];
  for (const wx of wins) {
    add({ name: 'Window', type: 'path', soft: false, pts: rrect(wx - 6, winY - 8, wx + 6, winY + 5, 1.5), ...(night ? { color: LIT, flat: true } : { ramp: SKY, tone: 1.4 }), shade: 0.4, gloss: 0.4, edge: 0.4 });
    add({ name: 'Window cross', type: 'line', pts: [[wx, winY - 8], [wx, winY + 5]], ramp: WOOD, tone: 2.2, w: 1 });
    for (const sx of [-1, 1]) add({ name: 'Red shutter', type: 'path', soft: false, pts: rect(wx + sx * 6, winY - 8, wx + sx * 11, winY + 5), ramp: RED, tone: 1.2, shade: 0.4, rim: 0.4, texture: 'stripes', cast: 0.3 });
    const box = add({ name: 'Flower box', type: 'path', soft: false, pts: rect(wx - 8, winY + 5, wx + 8, winY + 9), ramp: WOOD, tone: 1, shade: 0.4, rim: 0.45, cast: 0.3 });
    void box;
    if (!snowy(season)) for (let k = 0; k < 3; k++) add({ name: 'Geranium', type: 'path', pts: unionPts([{ x: wx - 5 + k * 5, y: winY + 4, r: 2.2 }, { x: wx - 3.6 + k * 5, y: winY + 3, r: 1.8 }], 16), ramp: RED, tone: 0.9, shade: 0.4, rim: 0.45 });
  }
  const dx = two ? 0 : W * 0.18;
  add({ name: 'Door', type: 'path', soft: false, pts: rrect(dx - 7, -27, dx + 7, -9, 2), ramp: WOOD, tone: 1.8, shade: 0.5, rim: 0.4, texture: 'grain', edge: 0.3 });
  add({ name: 'Door heart', type: 'path', pts: [[dx, -19], [dx - 2.4, -22], [dx - 1.2, -23.6], [dx, -22.6], [dx + 1.2, -23.6], [dx + 2.4, -22]], ramp: RED, tone: 1.2, outline: false });
  add({ name: 'Balcony', type: 'path', soft: false, pts: rect(-W / 2 - 4, -H - 2, W / 2 + 4, -H + 2), ramp: WOOD, tone: 1, shade: 0.4, rim: 0.45, cast: 0.4 });
  const roofTop = -H - r.range(26, 32);
  const roofPts = [[-W / 2 - 14, -H + 4], [0, roofTop], [W / 2 + 14, -H + 4], [W / 2 + 10, -H + 7], [0, roofTop + 5], [-W / 2 - 10, -H + 7]];
  add({ name: 'Gable', type: 'path', soft: false, pts: [[-W / 2 + 4, -H], [0, roofTop + 6], [W / 2 - 4, -H]], ramp: WOOD, tone: 1.5, shade: 0.5, rim: 0.4, texture: 'stripes' });
  add({ name: 'Gable window', type: 'path', soft: false, pts: rrect(-4, -H - 16, 4, -H - 6, 1.4), ...(night ? { color: LIT, flat: true } : { ramp: SKY, tone: 1.4 }), shade: 0.4, edge: 0.4 });
  const roof = add({ name: 'Roof', type: 'path', soft: false, pts: roofPts, ramp: RED, tone: 1.6, shade: 0.55, rim: 0.5, texture: 'tiles', seed: r.int(1, 99), cast: 0.5 });
  void roof;
  add({ name: 'Chimney', type: 'path', soft: false, pts: rect(W * 0.22, roofTop + 12, W * 0.3, roofTop + 2), ramp: ROCK, tone: 1.3, shade: 0.4, rim: 0.4, texture: 'bricks' });
  const smoke = [];
  for (let i = 0; i < 2; i++) smoke.push(add({ name: 'Smoke', type: 'ellipse', e: { cx: W * 0.26 + i * 3, cy: roofTop - 2 - i * 8, rx: 3 + i * 1.6, ry: 2.6 + i * 1.2 }, ramp: SNOW, tone: 0.3, shade: 0.3, alpha: 0.8 - i * 0.2, outline: false }).id);
  if (snowy(season)) {
    snowCap(add, rv, [[-W / 2 - 14, -H + 4], [0, roofTop], [W / 2 + 14, -H + 4], [0, roofTop + 5]], { thick: 4, ramp: SNOW, drips: 4, inset: 0.02 });
    for (let k = 0; k < 4; k++) add({ name: 'Icicle', type: 'path', pts: [[-W / 2 - 8 + k * 9, -H + 6], [-W / 2 - 6.4 + k * 9, -H + 6], [-W / 2 - 7.2 + k * 9, -H + 11 + (k % 2) * 3]], ramp: SKY, tone: 0.4, shade: 0.2, gloss: 0.6, rim: 0.4 });
  }
  ground(add, r, 0, W + 20, season, 3);
  return { glow: night ? wins.map((wx) => glowAt(wx, winY, 46, '#ffd08a', 0.4, 0.06)) : undefined, moves: { kind: 'glow', parts: smoke, emits: { kind: 'smoke', at: [W * 0.26, roofTop] } }, contact: { w: W + 24, a: 0.32 }, name: two ? 'Big chalet' : 'Chalet', hint: 'a log chalet with red shutters and flower boxes, smoke from its chimney; snowy roof in winter, lit windows at night', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], times: ['night'], main: WOOD, accent: RED });

const hayHut = F('hay_hut', 'Hay hut', 'Tents and huts', ['building', 'barn', 'hay'], ({ r, rv, add, season }) => {
  const W = r.range(48, 58);
  const H = r.range(26, 32);
  for (const sx of [-1, 1]) add({ name: 'Stone pier', type: 'path', soft: false, pts: rect(sx * (W / 2 - 4) - 3, -6, sx * (W / 2 - 4) + 3, 0), ramp: ROCK, tone: 1.4, shade: 0.4, rim: 0.4 });
  const wall = add({ name: 'Plank walls', type: 'path', soft: false, pts: rect(-W / 2, -H, W / 2, -6), ramp: WOOD, tone: 1.6, shade: 0.55, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  for (let x = -W / 2 + 5; x < W / 2; x += 5) add({ name: 'Plank seam', type: 'line', pts: [[x, -H], [x, -6]], ramp: WOOD, tone: 2.6, w: 0.7, clip: wall.id });
  add({ name: 'Hay door', type: 'path', soft: false, pts: rect(-8, -H + 4, 8, -H + 16), ramp: 'butter', tone: 1.3, shade: 0.4, outline: false, texture: 'stripes' });
  add({ name: 'Door frame', type: 'line', soft: false, pts: [[-8, -H + 16], [-8, -H + 4], [8, -H + 4], [8, -H + 16]], ramp: WOOD, tone: 2, w: 1.4 });
  const roofTop = -H - r.range(16, 20);
  add({ name: 'Roof', type: 'path', soft: false, pts: [[-W / 2 - 8, -H + 3], [0, roofTop], [W / 2 + 8, -H + 3], [W / 2 + 6, -H + 6], [0, roofTop + 4], [-W / 2 - 6, -H + 6]], ramp: ROCK, tone: 1.5, shade: 0.5, rim: 0.5, texture: 'tiles', cast: 0.45 });
  if (snowy(season)) snowCap(add, rv, [[-W / 2 - 8, -H + 3], [0, roofTop], [W / 2 + 8, -H + 3], [0, roofTop + 4]], { thick: 3.6, ramp: SNOW, drips: 3, inset: 0.02 });
  else for (const x of [-W / 2 - 6, W / 2 + 6]) add({ name: 'Hay pile', type: 'path', pts: lumpPts(r, x, -4, 7, 4.4, 0.15, 10, 0.6), ramp: 'butter', tone: 1.3, shade: 0.45, rim: 0.5, texture: 'stripes' });
  add({ name: 'Pitchfork', type: 'line', pts: [[W / 2 + 2, 0], [W / 2 + 8, -24]], ramp: WOOD, tone: 1.6, w: 1.2 });
  ground(add, r, 0, W + 22, season, 3);
  return { contact: { w: W + 20, a: 0.3 }, hint: 'a little plank hay hut on stone piers; snow-roofed in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: WOOD, accent: 'butter' });

// ---------- the ski resort ----------
const skiRack = F('ski_rack', 'Ski rack', 'Special', ['ski', 'modern', 'winter sports'], ({ r, rv, add, season }) => {
  for (const x of [-26, 26]) add({ name: 'Rack post', type: 'path', soft: false, pts: rect(x - 2, -26, x + 2, 0), ramp: WOOD, tone: 1.4, shade: 0.45, rim: 0.4 });
  add({ name: 'Rack bar', type: 'path', soft: false, pts: rect(-28, -24, 28, -21), ramp: WOOD, tone: 1.1, shade: 0.4, rim: 0.45, cast: 0.3 });
  const cols = [RED, SKY, 'butter', FLOWER, MEADOW];
  const n = r.int(3, 4);
  const ids = [];
  for (let i = 0; i < n; i++) {
    const x = -18 + i * (36 / (n - 1));
    const tilt = r.range(-8, 8);
    const ski = add({ name: 'Ski', type: 'path', soft: false, pts: turn([[x - 1.8, 0], [x - 1.8, -40], [x, -44], [x + 1.8, -40], [x + 1.8, 0]], tilt, x, 0), ramp: cols[(i + r.int(0, 4)) % 5], tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.4 });
    ids.push(ski.id);
    add({ name: 'Binding', type: 'path', soft: false, pts: turn(rrect(x - 2.4, -18, x + 2.4, -12, 1), tilt, x, 0), ramp: 'iron', tone: 1.4, shade: 0.4 });
  }
  for (const [x, ramp] of [[24, RED], [30, SKY]]) {
    add({ name: 'Ski pole', type: 'line', pts: [[x, 0], [x + 3, -36]], ramp: 'iron', tone: 1.3, w: 1.2 });
    add({ name: 'Pole grip', type: 'path', pts: tube([[x + 2.6, -32], [x + 3.2, -38]], 1.4, 1.4), ramp, tone: 1, shade: 0.4, rim: 0.4 });
    add({ name: 'Pole basket', type: 'ellipse', e: { cx: x + 0.4, cy: -4, rx: 2.4, ry: 0.9 }, ramp, tone: 1.2, outline: false });
  }
  if (snowy(season)) snowCap(add, rv, rect(-28, -25, 28, -21), { thick: 2.2, ramp: SNOW, drips: 2 });
  ground(add, r, 0, 70, 'winter', 4);
  return { contact: { w: 66, a: 0.28 }, moves: { kind: 'bob', parts: ids, amp: 0.5 }, hint: 'a wooden rack of bright skis and poles in the snow' };
}, { seasons: ['winter'], main: WOOD, accent: RED });

const chairlift = F('chairlift', 'Chairlift', 'Special', ['ski', 'modern', 'lift', 'tall'], ({ r, rv, add, season }) => {
  const H = r.range(84, 96);
  const col = r.pick([RED, SKY, 'butter']);
  add({ name: 'Footing', type: 'path', soft: false, pts: rrect(-10, -6, 10, 0, 1.5), ramp: ROCK, tone: 1.3, shade: 0.5, rim: 0.4 });
  add({ name: 'Pylon', type: 'path', soft: false, pts: [[-5, -6], [-3, -H], [3, -H], [5, -6]], ramp: 'iron', tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.3 });
  add({ name: 'Crossarm', type: 'path', soft: false, pts: rect(-30, -H - 4, 30, -H), ramp: 'iron', tone: 1, shade: 0.4, rim: 0.5 });
  for (const sx of [-1, 1]) add({ name: 'Sheave', type: 'ellipse', e: { cx: sx * 26, cy: -H + 1, rx: 4, ry: 4 }, ramp: 'iron', tone: 1.4, shade: 0.4, rim: 0.5, gloss: 0.3 });
  add({ name: 'Cable', type: 'line', pts: [[-70, -H + 6], [-26, -H + 4], [26, -H + 4], [70, -H + 8]], ramp: DEEP, tone: 1.8, w: 1.1 });
  const cx = 42;
  const cy = -H + 6;
  const ids = [];
  ids.push(add({ name: 'Hanger', type: 'line', pts: [[cx, cy], [cx, cy + 24]], ramp: 'iron', tone: 1.4, w: 1.6 }).id);
  ids.push(add({ name: 'Seat', type: 'path', soft: false, pts: rrect(cx - 12, cy + 24, cx + 10, cy + 29, 2), ramp: col, tone: 1.1, shade: 0.45, rim: 0.5, gloss: 0.3 }).id);
  ids.push(add({ name: 'Back', type: 'path', soft: false, pts: rrect(cx - 13, cy + 12, cx - 9, cy + 28, 1.6), ramp: col, tone: 1.3, shade: 0.4, rim: 0.4 }).id);
  ids.push(add({ name: 'Safety bar', type: 'line', pts: [[cx - 8, cy + 16], [cx + 10, cy + 16], [cx + 10, cy + 24]], ramp: 'iron', tone: 1.4, w: 1.2 }).id);
  add({ name: 'Number plate', type: 'path', soft: false, pts: rrect(-4, -H * 0.6, 4, -H * 0.5, 1), ramp: 'cream', tone: 0.5, shade: 0.3, rim: 0.4 });
  add({ name: 'Number stroke', type: 'line', pts: [[-1.4, -H * 0.58], [0.6, -H * 0.59], [0, -H * 0.52]], ramp: DEEP, tone: 2, w: 0.9 });
  if (snowy(season)) snowCap(add, rv, rect(-30, -H - 4, 30, -H), { thick: 2, ramp: SNOW, drips: 2 });
  ground(add, r, 0, 40, 'winter', 5);
  return { contact: { w: 30, a: 0.3 }, moves: { kind: 'pendulum', parts: ids, pivot: [cx, cy], len: 26, period: 2 }, hint: 'a chairlift pylon with a swinging chair on the cable' };
}, { seasons: ['winter'], main: 'iron', accent: RED });

const sled = F('sled', 'Wooden sled', 'Special', ['winter sports', 'sled', 'toy'], ({ r, rv, add, season }) => {
  const kind = r.pick(['sled', 'snowballs']);
  if (kind === 'sled') {
    add({ name: 'Runner', type: 'line', pts: [[-24, -2], [16, -2], [22, -6], [22, -10]], ramp: RED, tone: 1.2, w: 2.2 });
    for (const x of [-16, 0, 12]) add({ name: 'Strut', type: 'path', soft: false, pts: rect(x - 1.4, -9, x + 1.4, -2), ramp: WOOD, tone: 1.6, shade: 0.4 });
    const deck = add({ name: 'Deck', type: 'path', soft: false, pts: rrect(-24, -13, 18, -8.6, 2), ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99) });
    for (const x of [-12, 0, 10]) add({ name: 'Slat gap', type: 'line', pts: [[x, -13], [x, -8.6]], ramp: WOOD, tone: 2.6, w: 0.7, clip: deck.id });
    add({ name: 'Pull rope', type: 'line', pts: [[22, -10], [30, -6], [34, -2], [40, -1]], ramp: 'paper', tone: 1.8, w: 1.1 });
    add({ name: 'Scarf', type: 'path', pts: [[-18, -13], [-6, -14], [-4, -11], [-16, -10.5], [-20, -6], [-23, -7]], ramp: r.pick([RED, FLOWER]), tone: 1, shade: 0.4, rim: 0.45, texture: 'stripes', cast: 0.4 });
  } else {
    const balls = [[-14, 6.4], [-2, 5.6], [-8, 5.2, -9], [10, 4.8], [4, 4.2, -8]];
    for (const [x, R, y = 0] of balls) add({ name: 'Snowball', type: 'ellipse', e: { cx: x, cy: y - R + 0.6, rx: R, ry: R * 0.94 }, ramp: SNOW, tone: 0.45, shade: 0.5, rim: 0.55, gloss: 0.2, cast: y ? 0.4 : 0 });
    add({ name: 'Mitten', type: 'path', pts: [[18, -1], [17, -7], [20, -9], [21, -6], [23, -8], [25, -5], [24, -1]], ramp: RED, tone: 1.1, shade: 0.45, rim: 0.45, texture: 'weave' });
    add({ name: 'Mitten cuff', type: 'path', soft: false, pts: rect(17.6, -2.4, 24.4, 0), ramp: 'cream', tone: 0.6, outline: false });
    add({ name: 'Bucket', type: 'path', pts: [[-28, 0], [-29, -9], [-20, -9], [-21, 0]], sharp: [0, 3], ramp: SKY, tone: 1.1, shade: 0.4, rim: 0.45, gloss: 0.3 });
    add({ name: 'Bucket handle', type: 'line', pts: arc(-24.5, -9, 4.4, 3, 180, 360, 8), ramp: 'iron', tone: 1.5, w: 0.9 });
    add({ name: 'Snow in the bucket', type: 'ellipse', e: { cx: -24.5, cy: -9.4, rx: 4.2, ry: 1.6 }, ramp: SNOW, tone: 0.4, shade: 0.3, rim: 0.4, outline: false });
  }
  ground(add, r, 0, 70, 'winter', 3.4);
  void season;
  return { contact: { w: 64, a: 0.25 }, name: kind === 'sled' ? 'Wooden sled' : 'Snowball pile', hint: kind === 'sled' ? 'a wooden sled with a scarf left on it' : 'a pile of snowballs ready for a snow fight' };
}, { main: WOOD, accent: RED });

const snowCannon = F('snow_cannon', 'Snow cannon', 'Special', ['ski', 'modern', 'machine', 'goofy'], ({ r, add }) => {
  const col = r.pick(['butter', RED, SKY]);
  for (const x of [-12, 12]) wheel(add, { x, y: -6, R: 6, ramp: 'iron', hub: 'iron', spokes: 4, w: 2.4, tone: 1.8 });
  add({ name: 'Frame', type: 'path', soft: false, pts: [[-18, -10], [18, -10], [4, -26], [-2, -26]], ramp: 'iron', tone: 1.3, shade: 0.5, rim: 0.45 });
  const drum = add({ name: 'Fan drum', type: 'path', soft: false, pts: turn(rrect(-16, -12, 18, 12, 6), -22, 0, 0).map(([x, y]) => [x, y - 36]), ramp: col, tone: 1.05, shade: 0.55, rim: 0.55, gloss: 0.4 });
  add({ name: 'Stripe', type: 'path', soft: false, pts: turn(rect(-6, -14, -2, 14), -22, 0, 0).map(([x, y]) => [x, y - 36]), ramp: 'cream', tone: 0.6, outline: false, clip: drum.id });
  const [mx, my] = turn([[18, 0]], -22, 0, 0)[0];
  add({ name: 'Nozzle ring', type: 'ellipse', e: { cx: mx, cy: my - 36, rx: 4, ry: 11, a: -22 }, ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.5 });
  const puffs = [];
  for (let i = 0; i < 4; i++) puffs.push(add({ name: 'Snow spray', type: 'ellipse', e: { cx: mx + 8 + i * 9, cy: my - 40 - i * 4, rx: 5 + i * 2, ry: 4 + i * 1.6 }, ramp: SNOW, tone: 0.25, shade: 0.3, rim: 0.5, alpha: 0.9 - i * 0.15 }).id);
  add({ name: 'Hose', type: 'line', pts: [[-16, -12], [-26, -6], [-34, -1]], ramp: DEEP, tone: 1.8, w: 2 });
  ground(add, r, 0, 60, 'winter', 5);
  return { contact: { w: 50, a: 0.28 }, moves: { kind: 'turn', parts: [], emits: { kind: 'snow', parts: puffs } }, hint: 'a chunky snow cannon blowing fresh snow for the ski slope (goofy)' };
}, { main: 'butter', accent: 'iron' });

// ---------- alpine life ----------
const alphorn = F('alphorn', 'Alphorn', 'Special', ['music', 'horn', 'wood'], ({ r, rv, add, season }) => {
  const L = r.range(80, 96);
  const bell = [-L / 2, -4];
  const mouth = [L / 2, -30];
  add({ name: 'Stand', type: 'path', soft: false, pts: [[L * 0.2, -26], [L * 0.24, -26], [L * 0.3, 0], [L * 0.26, 0]], ramp: WOOD, tone: 1.6, shade: 0.4 });
  const line = smoothLine([mouth, [L * 0.2, -20], [-L * 0.2, -10], [-L / 2 + 10, -6]], 4);
  add({ name: 'Horn', type: 'path', pts: tube(line, 1.8, 3.4), ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.3 });
  for (const t of [0.25, 0.5, 0.75]) {
    const [px, py] = line[Math.floor(t * (line.length - 1))];
    add({ name: 'Binding', type: 'path', soft: false, pts: rect(px - 1.4, py - 3.6, px + 1.4, py + 3.6), ramp: 'bark', tone: 1.6, shade: 0.4 });
  }
  const b = add({ name: 'Bell', type: 'path', pts: [[-L / 2 + 10, -9.4], [-L / 2 + 2, -14], [-L / 2 - 2, -12], [-L / 2 - 4, -4], [-L / 2 - 2, 0], [-L / 2 + 2, 1], [-L / 2 + 10, -2.6]], ramp: WOOD, tone: 1.2, shade: 0.5, rim: 0.5, gloss: 0.3 });
  add({ name: 'Painted flowers', type: 'path', soft: false, pts: starPts(-L / 2 + 2, -6, 2.6, 0.45, 5), ramp: RED, tone: 1, outline: false, clip: b.id });
  add({ name: 'Bell rim', type: 'ellipse', e: { cx: -L / 2 - 3, cy: -6, rx: 1.8, ry: 7 }, ramp: WOOD, tone: 2.2, shade: 0.4, rim: 0.4 });
  add({ name: 'Mouthpiece', type: 'path', pts: tube([mouth, [L / 2 + 3, -32]], 1.2, 1.4), ramp: 'bark', tone: 1.4, shade: 0.4 });
  ground(add, r, 0, L, season, 3);
  if (!snowy(season)) flower(add, L * 0.38, -3, 2.4, 6, 'cream', rv, 'butter');
  return { contact: { w: L, a: 0.25 }, moves: { kind: 'bob', amp: 0.4, period: 1.4, at: 'play' }, hint: 'a long wooden alphorn resting on its stand, flowers painted on its bell' };
}, { seasons: ['winter'], main: WOOD, accent: RED });

const cuckoo = F('cuckoo_post', 'Cuckoo clock post', 'Signs', ['clock', 'sign', 'wood', 'goofy'], ({ r, rv, add, season }) => {
  post(add, r, { h: 44, w: 4.4, ramp: WOOD, tone: 1.5, cap: false });
  const house = add({ name: 'Clock house', type: 'path', soft: false, pts: rect(-13, -66, 13, -42), ramp: WOOD, tone: 1.1, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
  void house;
  const roofPts = [[-19, -64], [0, -80], [19, -64], [16, -62], [0, -76], [-16, -62]];
  add({ name: 'Roof', type: 'path', soft: false, pts: roofPts, ramp: RED, tone: 1.5, shade: 0.5, rim: 0.5, texture: 'tiles', cast: 0.4 });
  add({ name: 'Roof leaves', type: 'path', pts: leafPts(-10, -66, 8, 2.4, -150, 0.4), ramp: PINE, tone: 1.2, shade: 0.4, rim: 0.4 });
  add({ name: 'Roof leaves', type: 'path', pts: leafPts(10, -66, 8, 2.4, -30, -0.4), ramp: PINE, tone: 1.2, shade: 0.4, rim: 0.4 });
  const face = add({ name: 'Clock face', type: 'ellipse', e: { cx: 0, cy: -52, rx: 8, ry: 8 }, ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.3 });
  for (let k = 0; k < 4; k++) add({ name: 'Hour mark', type: 'line', pts: [[Math.cos(k * 90 * DEG) * 6, -52 + Math.sin(k * 90 * DEG) * 6], [Math.cos(k * 90 * DEG) * 7.2, -52 + Math.sin(k * 90 * DEG) * 7.2]], ramp: WOOD, tone: 2.4, w: 0.9, clip: face.id });
  add({ name: 'Hand', type: 'line', pts: [[0, -52], [3.6, -55]], ramp: DEEP, tone: 2, w: 1 });
  add({ name: 'Hand', type: 'line', pts: [[0, -52], [-1, -57.5]], ramp: DEEP, tone: 2, w: 0.9 });
  add({ name: 'Little door', type: 'path', soft: false, pts: rrect(-3, -64.6, 3, -60.4, 1), ramp: WOOD, tone: 1.8, shade: 0.4, outline: false });
  const ids = [];
  ids.push(add({ name: 'Pendulum rod', type: 'line', pts: [[0, -42], [0, -30]], ramp: 'brass', tone: 1.2, w: 1 }).id);
  ids.push(add({ name: 'Pendulum disc', type: 'ellipse', e: { cx: 0, cy: -29, rx: 3, ry: 3 }, ramp: 'brass', tone: 0.8, shade: 0.4, gloss: 0.5, rim: 0.5 }).id);
  for (const x of [-5, 5]) {
    ids.push(add({ name: 'Weight chain', type: 'line', pts: [[x, -42], [x, -34 - (x > 0 ? 4 : 0)]], ramp: 'brass', tone: 1.4, w: 0.7 }).id);
    ids.push(add({ name: 'Pine-cone weight', type: 'ellipse', e: { cx: x, cy: -31 - (x > 0 ? 4 : 0), rx: 1.8, ry: 3.4 }, ramp: 'brass', tone: 1, shade: 0.4, rim: 0.4, texture: 'scales' }).id);
  }
  if (snowy(season)) snowCap(add, rv, roofPts, { thick: 2.6, ramp: SNOW, drips: 2 });
  ground(add, r, 0, 26, season, 3);
  return { contact: { w: 24, a: 0.3 }, moves: { kind: 'pendulum', parts: ids, pivot: [0, -42], len: 13, period: 1 }, hint: 'a cuckoo clock on a post, its little door ready to pop open on the hour' };
}, { seasons: ['winter'], main: WOOD, accent: RED });

const fondue = F('fondue', 'Fondue table', 'Special', ['food', 'cheese', 'table', 'goofy'], ({ r, add, night }) => {
  for (const x of [-16, 16]) add({ name: 'Table leg', type: 'path', soft: false, pts: rect(x - 1.6, -18, x + 1.6, 0), ramp: WOOD, tone: 1.6, shade: 0.4 });
  add({ name: 'Table top', type: 'path', soft: false, pts: rrect(-22, -21, 22, -17.5, 1.4), ramp: WOOD, tone: 1.1, shade: 0.45, rim: 0.5, texture: 'grain', cast: 0.4 });
  const cloth = add({ name: 'Checked cloth', type: 'path', pts: [[-23, -21], [23, -21], [21, -13], [12, -15], [0, -12.6], [-12, -15], [-21, -13]], ramp: RED, tone: 1, shade: 0.5, rim: 0.45 });
  for (const x of [-15, -5, 5, 15]) add({ name: 'Check', type: 'line', pts: [[x, -21], [x, -13]], ramp: 'cream', tone: 0.5, w: 2, clip: cloth.id, alpha: 0.7 });
  add({ name: 'Check', type: 'line', pts: [[-23, -17], [23, -17]], ramp: 'cream', tone: 0.5, w: 2, clip: cloth.id, alpha: 0.7 });
  flame(add, 0, -22, 6, 5);
  for (const sx of [-1, 1]) add({ name: 'Burner leg', type: 'line', pts: [[sx * 3, -26], [sx * 6, -21]], ramp: 'iron', tone: 1.4, w: 1.2 });
  const { pts, sharp } = sym([[0, -36], [-9, -36], [-9.5, -31], [-6, -27], [0, -26.5]], 0, [1]);
  add({ name: 'Fondue pot', type: 'path', pts, sharp, ramp: RED, tone: 1.2, shade: 0.55, rim: 0.55, gloss: 0.4, cast: 0.3 });
  add({ name: 'Melted cheese', type: 'ellipse', e: { cx: 0, cy: -36, rx: 8.4, ry: 1.8 }, ramp: 'butter', tone: 0.8, shade: 0.3, gloss: 0.4, outline: false });
  add({ name: 'Cheese drip', type: 'path', pts: [[6, -36.4], [7.6, -36.4], [7.4, -32], [6.6, -31], [6.2, -33]], ramp: 'butter', tone: 0.9, outline: false });
  for (const [x0, x1, y1] of [[-2, -14, -48], [3, 16, -46]]) {
    add({ name: 'Fondue fork', type: 'line', pts: [[x0, -36], [x1, y1]], ramp: 'iron', tone: 1.2, w: 0.9 });
    add({ name: 'Bread cube', type: 'path', soft: false, pts: rrect(x1 - 2.6, y1 - 2.6, x1 + 2.6, y1 + 2.6, 1), ramp: 'oak', tone: 0.9, shade: 0.4, rim: 0.4 });
  }
  pot(add, r, { x: 15, y: -21, h: 6, w: 1.4, kind: 'round', ramp: 'cream', tone: 0.7, name: 'Bread bowl' });
  return { glow: [glowAt(0, -24, night ? 50 : 24, '#ffc070', night ? 0.4 : 0.18, 0.2)], contact: { w: 50, a: 0.28 }, hint: 'a pot of melted cheese fondue on a checked cloth, bread on forks' };
}, { times: ['night'], main: RED, accent: 'butter' });

const viewBench = F('view_bench', 'Bench with a view', 'Special', ['seat', 'bench', 'wood'], ({ r, rv, add, season }) => {
  const W = r.range(50, 60);
  for (const x of [-W * 0.38, W * 0.38]) add({ name: 'Leg', type: 'path', soft: false, pts: rect(x - 2, -13, x + 2, 0), ramp: WOOD, tone: 1.7, shade: 0.4 });
  const seat = add({ name: 'Seat', type: 'path', soft: false, pts: rect(-W / 2, -16, W / 2, -12), ramp: WOOD, tone: 1.15, shade: 0.45, rim: 0.5, texture: 'grain', seed: r.int(1, 99) });
  void seat;
  for (const x of [-W * 0.4, W * 0.4]) add({ name: 'Back post', type: 'path', soft: false, pts: rect(x - 1.6, -32, x + 1.6, -16), ramp: WOOD, tone: 1.5, shade: 0.4 });
  const back = add({ name: 'Backrest', type: 'path', soft: false, pts: rrect(-W / 2, -32, W / 2, -24, 2), ramp: WOOD, tone: 1.2, shade: 0.45, rim: 0.5, texture: 'grain', cast: 0.3 });
  add({ name: 'Carved heart', type: 'path', pts: [[0, -25.4], [-2.6, -28.4], [-1.4, -30.2], [0, -29], [1.4, -30.2], [2.6, -28.4]], ramp: WOOD, tone: 2.4, outline: false, clip: back.id });
  if (snowy(season)) {
    snowCap(add, rv, rect(-W / 2, -16, W / 2, -12), { thick: 2.6, ramp: SNOW, drips: 2 });
    snowCap(add, rv, rrect(-W / 2, -32, W / 2, -24, 2), { thick: 2, ramp: SNOW, drips: 1 });
  } else {
    add({ name: 'Rucksack', type: 'path', pts: [[W * 0.1, -16], [W * 0.08, -26], [W * 0.18, -28], [W * 0.3, -26], [W * 0.28, -16]], ramp: RED, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'weave' });
    add({ name: 'Rucksack flap', type: 'path', pts: [[W * 0.08, -25], [W * 0.18, -28.5], [W * 0.3, -25], [W * 0.26, -21], [W * 0.1, -21]], ramp: RED, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
  }
  ground(add, r, 0, W + 14, season, 3);
  return { contact: { w: W + 10, a: 0.25 }, hint: 'a wooden bench with a carved heart, a rucksack left on it; snowy in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: WOOD, accent: RED });

const zigFence = F('zigzag_fence', 'Zigzag fence', 'Fences', ['fence', 'wood'], ({ r, rv, add, season }) => {
  const n = r.pick([4, 5]);
  const W = n * 18;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + i * 18;
    const dir = i % 2 ? 1 : -1;
    for (const y of [-8, -16, -24]) {
      const pts = [[x, y + dir * 2], [x + 20, y - dir * 2]];
      const rail = add({ name: 'Rail', type: 'path', pts: tube(pts, 1.5, 1.5), ramp: WOOD, tone: 1.2 + (y === -16 ? 0.2 : 0), shade: 0.45, rim: 0.4, cast: 0.3 });
      if (snowy(season) && y === -24) snowCap(add, rv, rail.pts, { thick: 1.6, ramp: SNOW, drips: 0 });
    }
    post(add, r, { x, h: 30, w: 3.2, ramp: WOOD, tone: 1.5, cap: true });
  }
  post(add, r, { x: W / 2, h: 30, w: 3.2, ramp: WOOD, tone: 1.5, cap: true });
  ground(add, r, 0, W + 10, season, 3);
  return { contact: { w: W + 8, a: 0.25 }, hint: 'a criss-cross alpine fence of split rails; snow on its top rails in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: WOOD, accent: SNOW });

const hikeSign = F('hiking_sign', 'Hiking sign', 'Signs', ['sign', 'trail', 'modern'], ({ r, rv, add, season }) => {
  add({ name: 'Pole', type: 'path', soft: false, pts: rect(-1.8, -52, 1.8, 0), ramp: 'iron', tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.3 });
  const signs = [];
  [[1, -48], [-1, -38], [1, -28]].forEach(([dir, y], i) => {
    const pts = [[0, y - 4.5], [dir * 28, y - 4.5], [dir * 33, y], [dir * 28, y + 4.5], [0, y + 4.5]];
    const b = add({ name: 'Yellow sign', type: 'path', soft: false, pts, ramp: 'butter', tone: 1.05, shade: 0.45, rim: 0.5, gloss: 0.2, cast: 0.4 });
    for (const k of [0, 1]) add({ name: 'Painted words', type: 'line', pts: [[dir * (5 + k * 11), y], [dir * (12 + k * 11), y]], ramp: DEEP, tone: 2, w: 1.4, clip: b.id });
    if (i === 0) add({ name: 'Peak mark', type: 'path', soft: false, pts: [[dir * 22, y + 2.6], [dir * 25, y - 2.6], [dir * 28, y + 2.6]], ramp: RED, tone: 1.2, outline: false, clip: b.id });
    signs.push(pts);
  });
  add({ name: 'Trail marker', type: 'path', soft: false, pts: rect(-3.4, -18, 3.4, -11), ramp: 'cream', tone: 0.5, shade: 0.3, rim: 0.4 });
  add({ name: 'Marker stripe', type: 'path', soft: false, pts: rect(-3.4, -16, 3.4, -13), ramp: RED, tone: 1.1, outline: false });
  if (snowy(season)) for (const pts of signs) snowCap(add, rv, pts, { thick: 1.6, ramp: SNOW, drips: 1 });
  ground(add, r, 0, 30, season, 3);
  rock(add, r, { x: 9, w: 10, h: 6, ramp: ROCK, tone: 1.3, cracks: 0, top: false });
  return { contact: { w: 30, a: 0.3 }, hint: 'yellow hiking signs pointing up to the peaks', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: 'butter', accent: 'iron' });

const woodpile = F('woodpile', 'Woodpile', 'Barrels and crates', ['wood', 'firewood', 'breakable'], ({ r, rv, add, season }) => {
  const W = r.range(46, 56);
  for (const x of [-W / 2, W / 2]) add({ name: 'Post', type: 'path', soft: false, pts: rect(x - 1.8, -36, x + 1.8, 0), ramp: WOOD, tone: 1.6, shade: 0.4 });
  const roof = [[-W / 2 - 6, -34], [W / 2 + 6, -40], [W / 2 + 6, -37], [-W / 2 - 6, -31]];
  add({ name: 'Lean-to roof', type: 'path', soft: false, pts: roof, ramp: WOOD, tone: 1.2, shade: 0.45, rim: 0.5, texture: 'grain', cast: 0.4 });
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 6; i++) {
      const x = -W / 2 + 4.6 + i * ((W - 9) / 5) + (row % 2) * 2;
      const y = -4 - row * 7.4;
      add({ name: 'Log end', type: 'ellipse', e: { cx: x, cy: y, rx: 3.8, ry: 3.6 }, ramp: WOOD, tone: 0.8 + ((i + row) % 3) * 0.15, shade: 0.45, rim: 0.4, cast: 0.25 });
    }
  }
  add({ name: 'Axe handle', type: 'line', pts: [[W / 2 + 6, 0], [W / 2 + 12, -16]], ramp: WOOD, tone: 1.4, w: 1.6 });
  add({ name: 'Axe head', type: 'path', pts: [[W / 2 + 9, -16], [W / 2 + 15, -19], [W / 2 + 16, -14], [W / 2 + 11, -13]], ramp: 'iron', tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.3 });
  if (snowy(season)) snowCap(add, rv, roof, { thick: 3, ramp: SNOW, drips: 3 });
  ground(add, r, 0, W + 16, season, 3);
  return { contact: { w: W + 14, a: 0.3 }, moves: { kind: 'breakable', pieces: 5 }, hint: 'a stack of firewood under a little lean-to roof, an axe beside; snow on the roof in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: WOOD, accent: 'iron' });

const churns = F('milk_churns', 'Milk churns', 'Pots and jars', ['dairy', 'metal', 'farm'], ({ r, add }) => {
  const xs = [-14, 2, 16];
  xs.forEach((x, i) => {
    const h = [26, 22, 18][i] * r.range(0.94, 1.06);
    const w = [16, 14, 12][i];
    const { pts, sharp } = sym([[0, -h], [-w * 0.28, -h], [-w * 0.3, -h * 0.82], [-w / 2, -h * 0.66], [-w / 2, -1], [-w * 0.44, 0], [0, 0]], x, [1, 3]);
    const b = add({ name: 'Churn', type: 'path', pts, sharp, ramp: 'iron', tone: 0.7, shade: 0.6, rim: 0.6, gloss: 0.5 });
    add({ name: 'Band', type: 'path', soft: false, pts: rect(x - w, -h * 0.35, x + w, -h * 0.29), ramp: 'iron', tone: 1.5, outline: false, clip: b.id });
    add({ name: 'Lid', type: 'ellipse', e: { cx: x, cy: -h, rx: w * 0.32, ry: 1.6 }, ramp: 'iron', tone: 0.9, shade: 0.4, gloss: 0.4, rim: 0.5 });
    for (const sx of [-1, 1]) add({ name: 'Handle', type: 'line', pts: [[x + sx * w * 0.5, -h * 0.66], [x + sx * (w * 0.5 + 2.4), -h * 0.6], [x + sx * w * 0.5, -h * 0.54]], ramp: 'iron', tone: 1.4, w: 1.1 });
  });
  add({ name: 'Crate', type: 'path', soft: false, pts: rrect(24, -9, 38, 0, 1.5), ramp: WOOD, tone: 1.3, shade: 0.5, rim: 0.4, texture: 'grain' });
  add({ name: 'Cheese wheel', type: 'path', pts: [[25, -9], [26, -14], [36, -14], [37, -9]], sharp: [0, 3], ramp: 'butter', tone: 0.9, shade: 0.4, rim: 0.5 });
  return { contact: { w: 46, a: 0.3 }, hint: 'shiny metal milk churns waiting by the road' };
}, { main: 'iron', accent: RED });

const lanterns = F('iron_lantern', 'Iron lantern', 'Lamps and braziers', ['lamp', 'light', 'iron'], ({ r, rv, add, season, night }) => {
  const kind = r.pick(['post', 'wall']);
  if (kind === 'post') {
    add({ name: 'Foot', type: 'path', soft: false, pts: rrect(-6, -4, 6, 0, 1.4), ramp: ROCK, tone: 1.3, shade: 0.45, rim: 0.4 });
    add({ name: 'Post', type: 'path', soft: false, pts: rect(-1.6, -50, 1.6, -4), ramp: 'iron', tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.3 });
    const curl = [[0, -48], [6, -52], [12, -50], [13, -46]];
    add({ name: 'Scroll arm', type: 'line', pts: curl, ramp: 'iron', tone: 1.3, w: 1.6 });
    const L = hangLantern(add, r, { x: 13, y: -46, h: 15, w: 10, metal: 'iron', glass: 'butter', night, chain: 2, dome: false });
    if (snowy(season)) snowCap(add, rv, [[6, -44.5], [20, -44.5], [20, -42], [6, -42]], { thick: 2, ramp: SNOW, drips: 1 });
    ground(add, r, 0, 26, season, 3);
    add({ name: 'Post band', type: 'path', soft: false, pts: rect(-2.4, -14, 2.4, -11), ramp: 'brass', tone: 1, shade: 0.4, rim: 0.4 });
    return { glow: night ? [L.glow] : undefined, moves: { kind: 'pendulum', parts: L.ids, pivot: [13, -46], len: 18, period: 1.5 }, contact: { w: 26, a: 0.3 }, name: 'Lantern post', hint: 'a wrought-iron lantern post; lit at night' };
  }
  const plank = add({ name: 'Wall board', type: 'path', soft: false, pts: rrect(-12, -54, 12, -16, 2), ramp: WOOD, tone: 1.3, shade: 0.5, rim: 0.4, texture: 'grain' });
  void plank;
  add({ name: 'Bracket', type: 'line', pts: [[-4, -46], [4, -50], [12, -48]], ramp: 'iron', tone: 1.3, w: 1.6 });
  const L = hangLantern(add, r, { x: 12, y: -48, h: 14, w: 9, metal: 'iron', glass: 'butter', night, chain: 2, dome: true });
  add({ name: 'Wreath', type: 'line', pts: arc(-4, -28, 5, 5, 0, 360, 16), ramp: PINE, tone: 1.4, w: 2.6 });
  add({ name: 'Wreath bow', type: 'path', pts: [[-4, -24], [-7, -22], [-4, -21.6], [-1, -22]], ramp: RED, tone: 1, shade: 0.3, rim: 0.4 });
  ground(add, r, 0, 30, season, 3);
  return { glow: night ? [L.glow] : undefined, moves: { kind: 'pendulum', parts: L.ids, pivot: [12, -48], len: 16, period: 1.4 }, contact: { w: 28, a: 0.3 }, name: 'Wall lantern', hint: 'an iron lantern on a board with a little wreath; lit at night' };
}, { seasons: ['winter'], times: ['night'], main: 'iron', accent: 'butter' });

const trough = F('log_trough', 'Log trough', 'Water and pools', ['water', 'fountain', 'wood'], ({ r, rv, add, season }) => {
  const W = r.range(54, 64);
  const tr = add({ name: 'Log trough', type: 'path', pts: tube([[-W / 2, -9], [W / 2, -9]], 9, 9), ramp: WOOD, tone: 1.3, shade: 0.55, rim: 0.5, texture: 'grain', seed: r.int(1, 99) });
  void tr;
  add({ name: 'Water', type: 'path', soft: false, pts: rrect(-W / 2 + 2, -18.4, W / 2 - 2, -15.6, 1.2), ...(snowy(season) ? { ramp: SKY, tone: 0.5 } : { ramp: SKY, tone: 1.1 }), shade: 0.3, gloss: 0.6, rim: 0.4 });
  add({ name: 'Spout post', type: 'path', soft: false, pts: rect(-W / 2 + 4, -40, -W / 2 + 10, -16), ramp: WOOD, tone: 1.5, shade: 0.45, rim: 0.4, texture: 'grain' });
  add({ name: 'Spout', type: 'path', pts: tube([[-W / 2 + 10, -34], [-W / 2 + 18, -32]], 1.4, 1.2), ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.4 });
  const flow = add({ name: 'Water stream', type: 'line', pts: [[-W / 2 + 18, -32], [-W / 2 + 20, -26], [-W / 2 + 20.6, -19]], ...(snowy(season) ? { ramp: SKY, tone: 0.3 } : { color: 'rgba(214,240,255,0.9)' }), w: 1.6, taper: true });
  add({ name: 'Leg', type: 'path', soft: false, pts: rect(-W / 2 + 6, -3, -W / 2 + 10, 0.5), ramp: WOOD, tone: 1.8, shade: 0.4 });
  add({ name: 'Leg', type: 'path', soft: false, pts: rect(W / 2 - 10, -3, W / 2 - 6, 0.5), ramp: WOOD, tone: 1.8, shade: 0.4 });
  if (snowy(season)) {
    snowCap(add, rv, tube([[-W / 2, -9], [W / 2, -9]], 9, 9), { thick: 2.4, ramp: SNOW, drips: 2 });
    add({ name: 'Icicle', type: 'path', pts: [[-W / 2 + 17, -31], [-W / 2 + 19, -31], [-W / 2 + 18, -24]], ramp: SKY, tone: 0.4, gloss: 0.6, rim: 0.4 });
  } else for (const x of [W / 2 + 6, -W / 2 - 4]) flower(add, x, -4, 2.4, 6, 'cream', rv, 'butter');
  ground(add, r, 0, W + 16, season, 3);
  return { contact: { w: W + 14, a: 0.28 }, moves: { kind: 'water', parts: [flow.id], flow: true }, hint: 'a hollowed log trough with a spout running cold mountain water; icicles in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: WOOD, accent: SKY });

export const FAMILIES = [fir, larch, alpineFlowers, granite, ledge, chalet, hayHut, skiRack, chairlift, sled, snowCannon, alphorn, cuckoo, fondue, viewBench, zigFence, hikeSign, woodpile, churns, lanterns, trough];

// ---------- backgrounds ----------
export const SKY_HOURS = {
  dawn: [[0, '#6c80c8'], [0.5, '#d8a8c8'], [0.82, '#ffd0c0'], [1, '#ffe8dc']],
  day: [[0, '#3e8ee0'], [0.55, '#86c0ee'], [0.85, '#cce6f6'], [1, '#eef6fc']],
  golden: [[0, '#5a84cc'], [0.5, '#dcb4a4'], [0.85, '#ffc490'], [1, '#ffe0b0']],
  dusk: [[0, '#2e3480'], [0.45, '#8a64a8'], [0.8, '#ff9a8c'], [1, '#ffc0a0']],
  night: [[0, '#0e1838'], [0.6, '#1e2e66'], [1, '#384c8a']],
};
const LIGHTS = {
  dawn: { tint: '#ffa8b8', a: 0.12, sun: { x: 0.2, y: 0.52, r: 13, c: '#ffe2cc' } },
  day: { sun: { x: 0.74, y: 0.14, r: 11, c: '#fffcf0' } },
  golden: { tint: '#ffb070', a: 0.15, sun: { x: 0.84, y: 0.44, r: 15, c: '#ffe4b0' } },
  dusk: { tint: '#6a4aa0', a: 0.27, sun: { x: 0.88, y: 0.6, r: 16, c: '#ffb090' } },
  night: { tint: '#162462', a: 0.5, moon: { x: 0.22, y: 0.15, r: 9, c: '#f4f8ff' } },
};
function snowOver(shapes, names) {
  return shapes.filter((s) => names.includes(s.name)).map((s, i) => ({ ...s, id: `n${i + 1}`, ramp: SNOW, tone: 0.5, texture: undefined }));
}
function bloomsAlong(layer, seed, w, n) {
  const out = [];
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.1, 0.9)) / n) * w;
    const y = layer.top(x) + r.range(3, 8);
    const ramp = r.pick(['cream', FLOWER, RED, 'butter']);
    for (let k = 0; k < 3; k++) out.push({ id: `b${out.length + 1}`, name: 'Bloom', type: 'ellipse', e: { cx: Math.round((x + (k - 1) * 4.4) * 10) / 10, cy: Math.round((y + (k % 2) * 1.4) * 10) / 10, rx: 2, ry: 1.8 }, ramp, tone: 0.9, flat: true, outline: false });
  }
  return out;
}

const peaksBg = bgFamily(THEME, 'peaks', 'Snowy peaks', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 4, h: 120, ramp: ROCK, tone: 1, dark: 1.6, snow: SNOW, snowLine: 0.45, round: 0.15, edge: 2 });
  const forest = hillLayer(s + 2, W, { amp: 12, ramp: PINE, tone: 1.6, dark: 2.2, waves: [2, 3], shadeBand: false });
  alongTop(forest, s + 3, W, { n: 14, gap: 26, draw: (add, x, y, r) => coneSil(add, x, y + 4, r.range(26, 42), { ramp: PINE, tone: r.range(1.9, 2.3), tiers: 3, w: r.range(14, 20), seed: r.int(1, 999) }) });
  const meadow = hillLayer(s + 4, W, { amp: 6, ramp: MEADOW, tone: 1.3, dark: 1.9, waves: [2, 5] });
  alongTop(meadow, s + 5, W, { n: 3, gap: 120, draw: (add, x, y, r) => rock(add, r, { x, y: y + 5, w: r.range(16, 22), h: r.range(10, 13), ramp: ROCK, tone: 1.4, cracks: 0 }) });
  const fg = layerBench();
  coneSil(fg.add, 10, 4, 180, { ramp: DEEP, tone: 2.7, tiers: 5, w: 90, seed: s + 6 });
  coneSil(fg.add, 470, 4, 130, { ramp: DEEP, tone: 2.7, tiers: 4, w: 70, seed: s + 7 });
  return bgSet({
    theme: THEME, id: 'peaks', name: 'Snowy peaks', seed, tags: ['mountains', 'forest', 'meadow'], hint: 'big snowy peaks over a pine forest and a flowery alpine meadow',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 130, w: W, shapes: cloudBand(s + 8, W, { n: 3, y: -80, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Snowy peaks', depth: 0.12, scroll: 0.18, y: 196, w: W, haze: 0.35, shapes: far.shapes },
      { id: 'forest', name: 'Pine forest', depth: 0.45, scroll: 0.45, y: 220, w: W, haze: 0.12, shapes: forest.shapes },
      { id: 'meadow', name: 'Alpine meadow', depth: 0.85, scroll: 0.85, y: 254, w: W, haze: 0, shapes: meadow.shapes },
    ],
    fog: [{ between: ['far', 'forest'], colour: '#f4f8fc', alpha: 0.5, y: 200, h: 16, kind: 'mist' }],
    foreground: [{ id: 'firs', name: 'Firs in front', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { spring: { layers: { meadow: bloomsAlong(meadow, s + 9, W, 8) } }, summer: { layers: { meadow: bloomsAlong(meadow, s + 10, W, 6) } }, winter: { layers: { forest: snowOver(forest.shapes, ['Hills']), meadow: snowOver(meadow.shapes, ['Hills', 'Hill shade']) } } },
  });
});

const villageBg = bgFamily(THEME, 'village', 'Alpine village', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 3, h: 110, ramp: ROCK, tone: 1, dark: 1.6, snow: SNOW, snowLine: 0.4, round: 0.2, edge: 2 });
  const village = hillLayer(s + 2, W, { amp: 8, ramp: MEADOW, tone: 1.4, dark: 1.9, waves: [1, 2], shadeBand: false });
  const r = seeded(s + 3);
  const lamps = [];
  for (let i = 0; i < 5; i++) {
    const x = (i + r.range(0.15, 0.85)) * (W / 5);
    const y = village.top(x) + 3;
    const w = r.range(26, 36);
    const h = r.range(16, 22);
    village.add({ name: 'Chalet', type: 'path', soft: false, pts: rect(x - w / 2, y - h, x + w / 2, y + 2), ramp: WOOD, tone: 1.6, flat: true, outline: false });
    village.add({ name: 'Chalet roof', type: 'path', soft: false, pts: [[x - w / 2 - 6, y - h + 2], [x, y - h - 14], [x + w / 2 + 6, y - h + 2]], ramp: RED, tone: 1.8, flat: true, outline: false });
    village.add({ name: 'Window', type: 'path', soft: false, pts: rect(x - 3, y - h * 0.62, x + 3, y - h * 0.32), ramp: DEEP, tone: 2, flat: true, outline: false });
    lamps.push({ layer: 'village', x, y: y - h * 0.47, r: 16, c: '#ffd890', k: 0.7 });
  }
  const tx = W * 0.55;
  const ty = village.top(tx) + 3;
  village.add({ name: 'Clock tower', type: 'path', soft: false, pts: rect(tx - 7, ty - 46, tx + 7, ty + 2), ramp: 'cream', tone: 1.1, flat: true, outline: false });
  village.add({ name: 'Spire', type: 'path', soft: false, pts: [[tx - 9, ty - 45], [tx, ty - 66], [tx + 9, ty - 45]], ramp: PINE, tone: 1.8, flat: true, outline: false });
  village.add({ name: 'Clock', type: 'ellipse', e: { cx: tx, cy: ty - 36, rx: 4, ry: 4 }, ramp: 'butter', tone: 0.8, flat: true, outline: false });
  const near = hillLayer(s + 4, W, { amp: 4, ramp: MEADOW, tone: 1.2, dark: 1.8, waves: [2, 4] });
  for (let i = 0; i < 6; i++) {
    const x = i * (W / 6) + 10;
    near.add({ name: 'Fence', type: 'path', soft: false, pts: rect(x, near.top(x) - 12, x + W / 6, near.top(x) - 10), ramp: WOOD, tone: 1.6, flat: true, outline: false });
    near.add({ name: 'Fence post', type: 'path', soft: false, pts: rect(x - 1.4, near.top(x) - 15, x + 1.4, near.top(x) + 2), ramp: WOOD, tone: 1.8, flat: true, outline: false });
  }
  const fg = layerBench();
  fg.add({ name: 'Chalet eave', type: 'path', soft: false, pts: [[-20, -270], [130, -270], [110, -236], [-20, -210]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  for (let k = 0; k < 4; k++) fg.add({ name: 'Flower box', type: 'ellipse', e: { cx: 20 + k * 22, cy: -226 + k * 6, rx: 9, ry: 6 }, ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'village', name: 'Alpine village', seed, tags: ['village', 'chalets', 'clock tower'], hint: 'chalets with red roofs and a clock tower under snowy peaks; windows lit at night',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 130, w: W, shapes: cloudBand(s + 5, W, { n: 3, y: -80, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Snowy peaks', depth: 0.12, scroll: 0.18, y: 196, w: W, haze: 0.35, shapes: far.shapes },
      { id: 'village', name: 'Village', depth: 0.5, scroll: 0.5, y: 226, w: W, haze: 0.08, shapes: village.shapes },
      { id: 'near', name: 'Fenced meadow', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'village'], colour: '#f4f8fc', alpha: 0.45, y: 204, h: 16, kind: 'mist' }],
    foreground: [{ id: 'eave', name: 'Chalet eave', scroll: 1.25, y: 270, w: W, shapes: fg.shapes }],
    lights: { ...LIGHTS, dusk: { ...LIGHTS.dusk, lamps }, night: { ...LIGHTS.night, lamps } },
    seasons: { winter: { layers: { village: snowOver(village.shapes, ['Hills', 'Chalet roof']), near: snowOver(near.shapes, ['Hills', 'Hill shade']) } }, summer: { layers: { near: bloomsAlong(near, s + 6, W, 7) } } },
  });
});

const slopeBg = bgFamily(THEME, 'ski_slope', 'Ski slope', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 4, h: 100, ramp: ROCK, tone: 0.9, dark: 1.4, snow: SNOW, snowLine: 0.3, round: 0.2, edge: 1.8 });
  const slope = layerBench();
  const top = (x) => -40 + (x / W) * 60 - 6 * Math.sin((2 * Math.PI * x) / W);
  bodyUnder(slope.add, lineOf((x) => -10 - 8 * Math.sin((2 * Math.PI * x) / W), W, 8), W, 160, { name: 'Snowy slope', ramp: SNOW, tone: 0.6 });
  void top;
  const r = seeded(s + 2);
  for (let i = 0; i < 4; i++) {
    const x = (i + 0.5) * (W / 4);
    const y = -10 - 8 * Math.sin((2 * Math.PI * x) / W);
    slope.add({ name: 'Lift pylon', type: 'path', soft: false, pts: [[x - 2, y + 2], [x - 1.2, y - 50], [x + 1.2, y - 50], [x + 2, y + 2]], ramp: DEEP, tone: 2, flat: true, outline: false });
    slope.add({ name: 'Crossarm', type: 'path', soft: false, pts: rect(x - 9, y - 52, x + 9, y - 50), ramp: DEEP, tone: 2, flat: true, outline: false });
  }
  const cable = [];
  for (let i = 0; i <= 24; i++) {
    const x = (i / 24) * W;
    cable.push([x, -10 - 8 * Math.sin((2 * Math.PI * x) / W) - 48 + 4 * Math.sin((2 * Math.PI * 4 * x) / W) ** 2]);
  }
  slope.add({ name: 'Cable', type: 'line', pts: cable, ramp: DEEP, tone: 2, w: 0.8 });
  for (let i = 0; i < 6; i++) {
    const [cx, cy] = cable[i * 4 + 2];
    slope.add({ name: 'Chair', type: 'path', soft: false, pts: [[cx - 0.6, cy], [cx + 0.6, cy], [cx + 0.6, cy + 10], [cx + 5, cy + 10], [cx + 5, cy + 13], [cx - 5, cy + 13], [cx - 5, cy + 7], [cx - 0.6, cy + 7]], ramp: i % 2 ? RED : SKY, tone: 1.6, flat: true, outline: false });
  }
  alongTop({ add: slope.add, top: (x) => -10 - 8 * Math.sin((2 * Math.PI * x) / W) }, s + 3, W, { n: 6, gap: 60, draw: (add, x, y, rr) => coneSil(add, x, y + 3, rr.range(22, 34), { ramp: PINE, tone: 2, tiers: 3, w: rr.range(12, 18), seed: rr.int(1, 999) }) });
  const near = hillLayer(s + 4, W, { amp: 5, ramp: SNOW, tone: 0.45, dark: 1.2, waves: [2, 3] });
  for (let i = 0; i < 5; i++) {
    const x = (i + r.range(0.2, 0.8)) * (W / 5);
    near.add({ name: 'Ski track', type: 'line', pts: [[x - 30, near.top(x) + 6], [x, near.top(x) + 10], [x + 30, near.top(x) + 7]], ramp: SNOW, tone: 1.4, w: 1, alpha: 0.7 });
  }
  const fg = layerBench();
  fg.add({ name: 'Snowbank', type: 'path', pts: [[-20, 2], [-20, -30], [40, -36], [90, -16], [120, 2]], ramp: DEEP, tone: 2.4, flat: true, outline: false });
  fg.add({ name: 'Skis in snow', type: 'path', soft: false, pts: [[440, 2], [444, -70], [447, -72], [450, -70], [446, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Skis in snow', type: 'path', soft: false, pts: [[452, 2], [458, -66], [461, -68], [463, -66], [457, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'ski_slope', name: 'Ski slope', seed, tags: ['ski', 'snow', 'lift', 'modern'], hint: 'a snowy ski slope with a chairlift, ski tracks below; green in summer',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 130, w: W, shapes: cloudBand(s + 5, W, { n: 3, y: -80, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Snowy peaks', depth: 0.12, scroll: 0.18, y: 190, w: W, haze: 0.35, shapes: far.shapes },
      { id: 'slope', name: 'Slope and lift', depth: 0.5, scroll: 0.5, y: 228, w: W, haze: 0.06, shapes: slope.shapes },
      { id: 'near', name: 'Ski tracks', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'slope'], colour: '#f4f8fc', alpha: 0.45, y: 196, h: 16, kind: 'mist' }],
    foreground: [{ id: 'bank', name: 'Snowbank and skis', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { summer: { layers: { slope: slope.shapes.filter((sh) => sh.name === 'Snowy slope').map((sh, i) => ({ ...sh, id: `g${i + 1}`, ramp: MEADOW, tone: 1.3 })), near: near.shapes.filter((sh) => sh.name === 'Hills' || sh.name === 'Hill shade').map((sh, i) => ({ ...sh, id: `g${i + 1}`, ramp: MEADOW, tone: sh.name === 'Hills' ? 1.2 : 1.8 })) } } },
  });
});
export const BACKGROUNDS = [peaksBg, villageBg, slopeBg];

// ---------- effects ----------
const FX = (id, name, o) => fxOf(THEME, id, name, o);
export const EFFECTS = [
  FX('snowfall', 'Snowfall', {
    cat: 'weather', element: 'ice', size: 'big', loop: true, dur: 3.6, tags: ['winter', 'snow'],
    layers: [
      { name: 'Snowflakes', kind: 'motes', t0: 0, t1: 3.6, y: -90, n: 18, s0: 3, s1: 2.6, a0: 1, a1: 0.5, spread0: 10, spread1: 90, squash: 0.3, sway: 12, swayHz: 0.4, fall: 90, seed: 3, color: '#f5f8fa', core: '#ffffff', ease: 'linear' },
      { name: 'Big flakes', kind: 'sparkles', t0: 0.8, t1: 3.6, y: -80, n: 6, s0: 3, s1: 2.2, a0: 1, a1: 0, spread0: 10, spread1: 70, squash: 0.4, seed: 7, color: '#dce7ef', core: '#ffffff' },
    ],
  }),
  FX('snow_puff', 'Snow puff', {
    cat: 'impact', element: 'ice', size: 'hit', dur: 0.6, tags: ['snow', 'hit', 'landing'],
    layers: [
      { name: 'Ring', kind: 'ring', t0: 0, t1: 0.45, y: -2, s0: 4, s1: 28, a0: 0.9, a1: 0, squash: 0.35, thick: 6, color: '#dce7ef', core: '#ffffff' },
      { name: 'Powder', kind: 'glow', t0: 0, t1: 0.6, y: -8, s0: 8, s1: 26, a0: 0.9, a1: 0, squash: 0.55, color: '#eef4fa', core: '#ffffff' },
      { name: 'Flakes', kind: 'motes', t0: 0.02, t1: 0.6, y: -8, n: 10, s0: 3, s1: 2.2, a0: 1, a1: 0, spread0: 4, spread1: 28, rise: 12, fall: 16, seed: 11, color: '#f5f8fa', core: '#ffffff' },
    ],
  }),
  FX('mountain_wind', 'Mountain wind', {
    cat: 'ambient', element: 'wind', size: 'big', loop: true, dur: 2.4, tags: ['wind', 'cold'],
    layers: [
      { name: 'Gust', kind: 'smear', t0: 0, t1: 1.2, x: -10, y: -20, s0: 60, s1: 70, a0: 0.45, a1: 0, from: -100, to: -62, thick: 2.2, color: '#e8f2fa', core: '#ffffff', ease: 'smooth' },
      { name: 'Blown snow', kind: 'motes', t0: 0, t1: 2.4, x: -30, y: -10, n: 14, s0: 2.6, s1: 2, a0: 1, a1: 0, spread0: 6, spread1: 80, squash: 0.2, sway: 12, rise: 6, seed: 17, color: '#f5f8fa', core: '#ffffff', ease: 'linear' },
      { name: 'Pine needles', kind: 'petals', t0: 0.5, t1: 2.4, y: -30, n: 5, s0: 2.6, s1: 2.4, a0: 1, a1: 0.7, spread0: 6, spread1: 60, squash: 0.3, sway: 12, fall: 30, spin: 1.6, seed: 13, color: '#488e6b', core: '#a7c8b1' },
    ],
  }),
  FX('avalanche_dust', 'Avalanche puff', {
    cat: 'impact', element: 'ice', size: 'big', dur: 1.2, tags: ['snow', 'big', 'avalanche'],
    layers: [
      { name: 'Flash', kind: 'flash', t0: 0, t1: 0.2, s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#ffffff' },
      { name: 'Snow wave', kind: 'ring', t0: 0, t1: 0.8, y: -4, s0: 8, s1: 60, a0: 0.9, a1: 0, squash: 0.35, thick: 8, color: '#dce7ef', core: '#ffffff' },
      { name: 'Powder cloud', kind: 'glow', t0: 0.05, t1: 1.2, y: -20, s0: 14, s1: 56, a0: 0.9, a1: 0, squash: 0.6, color: '#eef4fa', core: '#ffffff' },
      { name: 'Chunks', kind: 'shards', t0: 0, t1: 0.7, y: -12, n: 9, s0: 6, s1: 40, a0: 1, a1: 0, thick: 4, seed: 23, color: '#b5cce3' },
      { name: 'Flakes', kind: 'sparkles', t0: 0.2, t1: 1.2, y: -24, n: 10, s0: 3, s1: 2, a0: 1, a1: 0, spread0: 6, spread1: 50, rise: 10, seed: 29, color: '#f5f8fa', core: '#ffffff' },
    ],
  }),
  FX('frost_sparkle', 'Frost sparkle', {
    cat: 'ambient', element: 'ice', size: 'hit', loop: true, dur: 2, tags: ['frost', 'sparkle', 'cold'],
    layers: [
      { name: 'Frost glints', kind: 'sparkles', t0: 0, t1: 2, y: -10, n: 9, s0: 3, s1: 2, a0: 1, a1: 0, spread0: 6, spread1: 40, squash: 0.4, rise: 6, seed: 31, color: '#dce7ef', core: '#ffffff' },
      { name: 'Cold glow', kind: 'glow', t0: 0, t1: 2, y: -8, s0: 20, s1: 28, a0: 0.25, a1: 0, squash: 0.4, color: '#b0d3e8', core: '#ffffff', ease: 'smooth' },
    ],
  }),
  FX('cosy_warmth', 'Cosy warmth', {
    cat: 'buff', element: 'fire', size: 'hit', dur: 1.2, tags: ['warm', 'heal', 'cocoa'],
    layers: [
      { name: 'Warm glow', kind: 'glow', t0: 0, t1: 1.2, y: -20, s0: 10, s1: 32, a0: 0.75, a1: 0, color: '#ffc890', core: '#fff6e8', add: true, ease: 'smooth' },
      { name: 'Embers', kind: 'embers', t0: 0, t1: 1.2, y: -14, n: 7, s0: 2, s1: 1.4, a0: 1, a1: 0, spread0: 4, spread1: 22, rise: 30, seed: 5, color: '#ffb070', core: '#fff4c8' },
      { name: 'Hearts', kind: 'sparkles', t0: 0.2, t1: 1.2, y: -24, n: 6, s0: 3.4, s1: 2.2, a0: 1, a1: 0.2, spread0: 4, spread1: 24, rise: 20, seed: 9, color: '#ffd0c0', core: '#ffffff' },
    ],
  }),
];

// ---------- what's saved ----------
export const PICKS = {
  props: [
    ['fir', 1, ['winter']], ['fir', 2, ['winter']], ['fir', 3, ['winter']], ['larch', 1, ['spring', 'autumn', 'winter']], ['larch', 2, ['autumn']],
    ['alpine_flowers', 1, ['summer', 'winter']], ['alpine_flowers', 5, ['summer']], ['granite', 1, ['winter']], ['granite', 3, ['winter']],
    ['mountain_ledge', 1, ['winter']], ['chalet', 1, ['winter', 'night']], ['chalet', 2, ['winter', 'night']], ['hay_hut', 1, ['winter']],
    ['ski_rack', 1, ['winter']], ['chairlift', 1, ['winter']], ['sled', 1], ['sled', 2], ['snow_cannon', 1],
    ['alphorn', 1], ['cuckoo_post', 1, ['winter']], ['fondue', 1, ['night']], ['view_bench', 1, ['winter']],
    ['zigzag_fence', 1, ['winter']], ['hiking_sign', 1, ['winter']], ['woodpile', 1, ['winter']], ['milk_churns', 1],
    ['iron_lantern', 1, ['winter', 'night']], ['iron_lantern', 2, ['night']], ['log_trough', 1, ['winter']],
    ['fir', 4, ['winter']], ['larch', 3, ['autumn']], ['alpine_flowers', 3, ['summer']], ['granite', 4, ['winter']], ['mountain_ledge', 2, ['winter']],
    ['chalet', 3, ['winter', 'night']], ['hay_hut', 2, ['winter']], ['ski_rack', 2], ['chairlift', 2], ['snow_cannon', 2], ['alphorn', 2], ['fondue', 2],
  ],
  backgrounds: [['peaks', 1], ['village', 1], ['ski_slope', 1]],
};
