// Hot springs (docs/library.md, pack 2 "Dry, hot and high"): steamy, warm, relaxing. The theme's generators: its prop
// families (each `draft(seed, { season, time })` a whole library prop, pure and seeded, never Math.random), its
// background sets and its effects; drawn with the pack's kit (../desert/kit.js, ../desert/scenery.js). A cosy onsen
// of now and then: rock pools, wooden tubs and stacked buckets, a glowing drinks machine, a crate of after-bath milk,
// a ping-pong table and a retro massage chair; maples red in autumn, lanterns capped with snow in winter.
import { family, wobble, strata, shadeSide, rect, rrect, arc, sym, tube, smoothLine, sagLine, turn, flame, glowAt, LIT, rock, pot, barrel, crate, sack, post, hangLantern, tuft, cushion, snowCap, starPts, arrowPts, wheel, lumpPts, unionPts, leafPts, DEG } from '../desert/kit.js';
import { VIEW, layerBench, lineOf, bodyUnder, cloudBand, mountainLayer, hillLayer, alongTop, coneSil, bgSet, bgFamily, fxOf } from '../desert/scenery.js';
import { flower, seeded } from '../../../render/roompieces/nature.js';

export const THEME = 'hot_springs';
export const PALETTE = {
  hot_springs_water: ['#e6f5f4', '#b6e5e7', '#76ccda', '#3a96bf', '#2e4e6b'],
  hot_springs_stone: ['#e1dfd7', '#d3cdc1', '#c0b3a1', '#977a69', '#4c3935'],
  hot_springs_cedar: ['#e3d6c6', '#d0aa8d', '#c07650', '#854235', '#3b1e1e'],
  hot_springs_moss: ['#d1dbc8', '#a5c097', '#74a763', '#477143', '#213122'],
  hot_springs_cloth: ['#c0cbdb', '#8a9cc4', '#5266b0', '#383b73', '#211e33'],
  hot_springs_maple: ['#eed6c9', '#e49f86', '#e0583e', '#a62122', '#4d1922'],
  hot_springs_towel: ['#f7e4e4', '#eeafb8', '#e86887', '#d2286d', '#742552'],
  hot_springs_bamboo: ['#eaead7', '#d2d59f', '#b4c464', '#94943d', '#4a4427'],
  hot_springs_deep: ['#aab6c7', '#7788ad', '#4e5a8a', '#303151', '#232131'],
};
const WATER = 'hot_springs_water';
const STONE = 'hot_springs_stone';
const CEDAR = 'hot_springs_cedar';
const MOSS = 'hot_springs_moss';
const CLOTH = 'hot_springs_cloth';
const MAPLE = 'hot_springs_maple';
const TOWEL = 'hot_springs_towel';
const BAMBOO = 'hot_springs_bamboo';
const DEEP = 'hot_springs_deep';
const SNOW = 'cream';
const F = (id, name, cat, tags, draw, base = {}) => family(THEME, id, name, cat, tags, draw, { main: base.main ?? STONE, accent: base.accent ?? CEDAR, ...base });
const snowy = (season) => season === 'winter';

// Soft steam puffs rising from (x, y): their ids.
function steam(add, x, y, n = 3, k = 1) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const R = (5 + i * 2.6) * k;
    const cx = x + Math.sin(i * 1.7) * 4 * k;
    const cy = y - (6 + i * 11) * k;
    ids.push(add({ name: 'Steam', type: 'path', pts: unionPts([{ x: cx - R * 0.45, y: cy, r: R * 0.68 }, { x: cx + R * 0.45, y: cy - R * 0.18, r: R * 0.72 }, { x: cx, y: cy - R * 0.45, r: R * 0.6 }], 26), ramp: 'cream', tone: 0.15, shade: 0.25, rim: 0.4, alpha: 0.82 - i * 0.18, blur: 0.4 }).id);
  }
  return ids;
}
function waterSurface(add, r, { x = 0, y = 0, w = 60, h = 10, night = false, name = 'Hot water' } = {}) {
  const s = add({ name, type: 'path', pts: lumpPts(r, x, y - h * 0.3, w / 2, h / 2, 0.03, 20), ramp: WATER, tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.35 });
  add({ name: 'Milky deep', type: 'path', pts: lumpPts(r, x + w * 0.05, y - h * 0.1, w * 0.36, h * 0.3, 0.05, 14), ramp: WATER, tone: 1.9, flat: true, outline: false, clip: s.id, alpha: 0.45, blur: 1.4 });
  add({ name: 'Shine', type: 'path', pts: lumpPts(r, x - w * 0.18, y - h * 0.55, w * 0.2, h * 0.1, 0.05, 10), color: night ? 'rgba(220,230,255,0.45)' : 'rgba(255,255,255,0.6)', flat: true, outline: false, clip: s.id, blur: 0.6 });
  const ids = [s.id];
  for (let i = 0; i < 3; i++) ids.push(add({ name: 'Ripple', type: 'line', pts: arc(x + r.range(-w * 0.3, w * 0.3), y - h * r.range(0.2, 0.5), r.range(4, 8), 1.3, 200, 340, 8), ramp: WATER, tone: 0.3, w: 0.9, clip: s.id }).id);
  return { s, ids };
}
// The hot-spring sign: three wavy steam lines over a bowl.
function onsenMark(add, clip, x, y, s = 1, ramp = MAPLE) {
  add({ name: 'Bowl mark', type: 'path', pts: [[x - 6 * s, y], [x - 5 * s, y + 3 * s], [x, y + 4.6 * s], [x + 5 * s, y + 3 * s], [x + 6 * s, y]], ramp, tone: 1.2, outline: false, clip });
  for (const dx of [-3.2, 0, 3.2]) add({ name: 'Steam mark', type: 'line', pts: [[x + dx * s, y - 1 * s], [x + dx * s - 1.4 * s, y - 3.6 * s], [x + dx * s + 1.2 * s, y - 6 * s], [x + dx * s - 0.6 * s, y - 8.4 * s]], ramp, tone: 1.2, w: 1.3 * s, clip });
}

// ---------- baths and water ----------
const rockPool = F('rock_pool', 'Rock pool', 'Water and pools', ['water', 'bath', 'steam', 'big'], ({ r, rv, add, season, night }) => {
  const W = r.range(90, 116);
  const H = r.range(16, 20);
  add({ name: 'Back stones', type: 'path', pts: lumpPts(r, 0, -H * 0.55, W / 2 + 8, H * 0.6, 0.05, 22, 0.6), ramp: STONE, tone: 1.6, shade: 0.55, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  const w = waterSurface(add, r, { w: W, h: H, night });
  const st = steam(add, -W * 0.15, -H * 0.4, 3, 1);
  st.push(...steam(add, W * 0.2, -H * 0.5, 2, 0.8));
  const n = r.int(6, 8);
  const tops = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = -W / 2 + t * W + r.range(-3, 3);
    const s = r.range(10, 15);
    const rk = rock(add, r, { x, y: 1, w: s * 1.25, h: s * 0.66, ramp: STONE, tone: 1.2 + (i % 2) * 0.25, cracks: 0, top: false, name: 'Rim stone' });
    tops.push(rk.pts);
    if (i % 3 === 1 && !snowy(season)) add({ name: 'Moss', type: 'path', pts: lumpPts(r, x - 2, -s * 0.58, s * 0.3, 1.6, 0.15, 9), ramp: MOSS, tone: 1.2, shade: 0.4, outline: false, clip: rk.id });
  }
  if (snowy(season)) for (const pts of tops.slice(0, 5)) snowCap(add, rv, pts, { thick: 2.4, ramp: SNOW, drips: 1 });
  const big = rock(add, r, { x: W * 0.42, y: 1, w: 26, h: 22, ramp: STONE, tone: 1.4, cracks: 1, name: 'Big stone' });
  if (snowy(season)) snowCap(add, rv, big.pts, { thick: 3, ramp: SNOW, drips: 2 });
  add({ name: 'Towel on the stone', type: 'path', pts: [[W * 0.36, -21], [W * 0.48, -21.5], [W * 0.49, -17], [W * 0.35, -16.5]], ramp: TOWEL, tone: 0.9, shade: 0.4, rim: 0.4, texture: 'stripes' });
  return { glow: night ? [glowAt(0, -H * 0.4, 70, '#9ee8f0', 0.25)] : undefined, moves: { kind: 'water', parts: w.ids, emits: { kind: 'steam', parts: st } }, contact: { w: W + 12, a: 0.15 }, hint: 'a steaming rock-ringed hot spring, a towel folded on a stone; snow on the rocks in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], times: [], main: STONE, accent: WATER });

const woodTub = F('wood_tub', 'Wooden bath', 'Water and pools', ['bath', 'wood', 'steam'], ({ r, add, night }) => {
  const kind = r.pick(['round', 'square']);
  const W = r.range(40, 50);
  const H = r.range(18, 22);
  let top;
  if (kind === 'round') {
    const b = barrel(add, r, { h: H, w: W / H, ramp: CEDAR, hoop: 'brass', staves: 7, tone: 1.2, name: 'Round tub' });
    top = b.top;
  } else {
    const box = add({ name: 'Square tub', type: 'path', soft: false, pts: rect(-W / 2, -H, W / 2, 0), ramp: CEDAR, tone: 1.2, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
    for (let x = -W / 2 + 6; x < W / 2; x += 6) add({ name: 'Board seam', type: 'line', pts: [[x, -H], [x, 0]], ramp: CEDAR, tone: 2.4, w: 0.7, clip: box.id });
    add({ name: 'Rim', type: 'path', soft: false, pts: rect(-W / 2 - 2, -H - 2.4, W / 2 + 2, -H + 0.6), ramp: CEDAR, tone: 0.9, shade: 0.4, rim: 0.5, cast: 0.3 });
    top = -H;
  }
  const wt = add({ name: 'Water', type: 'ellipse', e: { cx: 0, cy: top + 0.4, rx: W * 0.42, ry: 2.6 }, ...(night ? { color: '#bff0f4', flat: true } : { ramp: WATER, tone: 0.8 }), shade: 0.3, gloss: 0.5, outline: false });
  const st = steam(add, -4, top - 1, 3, 0.85);
  const bk = barrel(add, r, { x: W / 2 + 10, h: 9, w: 1.05, ramp: CEDAR, hoop: 'brass', staves: 3, tone: 1, name: 'Bucket' });
  void bk;
  add({ name: 'Ladle', type: 'line', pts: [[-W / 2 - 2, top - 2], [-W / 2 - 10, top + 6]], ramp: BAMBOO, tone: 1.6, w: 1.4 });
  add({ name: 'Ladle cup', type: 'ellipse', e: { cx: -W / 2 - 11, cy: top + 7.5, rx: 3, ry: 2.2 }, ramp: BAMBOO, tone: 1.2, shade: 0.4, rim: 0.45 });
  return { moves: { kind: 'water', parts: [wt.id], emits: { kind: 'steam', parts: st } }, contact: { w: W + 24, a: 0.3 }, name: kind === 'round' ? 'Round wooden tub' : 'Square cedar bath', hint: 'a steaming wooden bath with a bucket and a ladle' };
}, { main: CEDAR, accent: WATER });

const spout = F('bamboo_spout', 'Bamboo spout', 'Water and pools', ['water', 'bamboo', 'stone'], ({ r, add }) => {
  const basin = add({ name: 'Stone basin', type: 'path', pts: lumpPts(r, 0, -9, 18, 9, 0.06, 14, 0), ramp: STONE, tone: 1.3, shade: 0.6, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  shadeSide(add, basin.id, { cx: 12, cy: -8, rx: 9, ry: 10, ramp: STONE, tone: 2.6, alpha: 0.4 });
  add({ name: 'Basin water', type: 'ellipse', e: { cx: 0, cy: -17, rx: 12, ry: 2.4 }, ramp: WATER, tone: 0.9, shade: 0.3, gloss: 0.5, outline: false });
  const pipe = [[28, -38], [8, -30]];
  add({ name: 'Bamboo pipe', type: 'path', pts: tube(pipe, 2.4, 2.4), ramp: BAMBOO, tone: 1.2, shade: 0.5, rim: 0.5, gloss: 0.3 });
  add({ name: 'Pipe node', type: 'line', pts: [[19, -36.5], [17.5, -31.5]], ramp: BAMBOO, tone: 2.4, w: 1 });
  for (const x of [30, 36]) add({ name: 'Bamboo post', type: 'path', soft: false, pts: rect(x - 2, -40, x + 2, 0), ramp: BAMBOO, tone: 1.3 + (x > 32 ? 0.3 : 0), shade: 0.5, rim: 0.45 });
  for (const y of [-12, -26]) add({ name: 'Post node', type: 'line', pts: [[28, y], [38, y]], ramp: BAMBOO, tone: 2.3, w: 1 });
  add({ name: 'Tie', type: 'path', soft: false, pts: rect(27.5, -38.5, 38.5, -35.5), ramp: CEDAR, tone: 1.6, shade: 0.4, rim: 0.4 });
  const flow = add({ name: 'Water stream', type: 'line', pts: [[8, -30], [5, -25], [3.6, -18]], color: 'rgba(214,248,255,0.85)', w: 1.8, taper: true });
  add({ name: 'Splash', type: 'path', soft: false, pts: starPts(3.6, -18, 2.4, 0.3, 4), color: '#ffffff', flat: true, outline: false, alpha: 0.9 });
  add({ name: 'Ladle', type: 'line', pts: [[-6, -18], [-16, -26]], ramp: BAMBOO, tone: 1.6, w: 1.4 });
  add({ name: 'Ladle cup', type: 'path', soft: false, pts: rrect(-20, -30, -14, -24, 1.5), ramp: BAMBOO, tone: 1.2, shade: 0.4, rim: 0.4 });
  for (let k = 0; k < 3; k++) add({ name: 'Moss', type: 'path', pts: lumpPts(r, -16 + k * 10, -1, 5, 2.2, 0.15, 9), ramp: MOSS, tone: 1.2 + k * 0.1, shade: 0.4, rim: 0.4 });
  return { moves: { kind: 'water', parts: [flow.id], flow: true }, contact: { w: 50, a: 0.3 }, hint: 'a bamboo pipe trickling into a stone basin, a ladle beside it' };
}, { main: STONE, accent: BAMBOO });

// ---------- bath things ----------
const buckets = F('buckets', 'Bath buckets', 'Barrels and crates', ['bucket', 'bath', 'wood'], ({ r, add }) => {
  const n = r.pick([3, 4]);
  let y = 0;
  const stool = add({ name: 'Bath stool', type: 'path', soft: false, pts: [[-18, -10], [4, -10], [2, 0], [-1, 0], [-1, -6], [-13, -6], [-13, 0], [-16, 0]], ramp: CEDAR, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'grain' });
  void stool;
  y = -10;
  for (let i = 0; i < n - 1; i++) {
    const b = barrel(add, r, { x: -7 + r.range(-1, 1), y, h: 8, w: 1.5, ramp: CEDAR, hoop: 'brass', staves: 4, tone: 1.1 + i * 0.1, name: 'Bucket' });
    y = b.top + 1;
  }
  barrel(add, r, { x: 14, h: 9, w: 1.4, ramp: CEDAR, hoop: 'brass', staves: 4, tone: 1.2, name: 'Bucket' });
  const sp = add({ name: 'Sponge', type: 'path', soft: false, pts: rrect(20, -5, 28, 0, 1.6), ramp: 'butter', tone: 0.8, shade: 0.4, rim: 0.4, texture: 'speckle' });
  void sp;
  add({ name: 'Soap', type: 'path', soft: false, pts: rrect(9, -12, 17, -9, 1.2), ramp: TOWEL, tone: 0.7, shade: 0.3, rim: 0.4, gloss: 0.4 });
  return { contact: { w: 50, a: 0.3 }, moves: { kind: 'breakable', pieces: 4 }, hint: 'wooden bath buckets stacked on a little stool, soap and a sponge beside' };
}, { main: CEDAR, accent: 'brass' });

const towelRack = F('towel_rack', 'Towel rack', 'Special', ['towel', 'cloth', 'bath'], ({ r, add }) => {
  const kind = r.pick(['rack', 'shelf']);
  if (kind === 'rack') {
    for (const x of [-22, 22]) post(add, r, { x, h: 40, w: 3.4, ramp: CEDAR, tone: 1.3, cap: true });
    add({ name: 'Rail', type: 'path', soft: false, pts: rect(-24, -37, 24, -34.5), ramp: CEDAR, tone: 1, shade: 0.4, rim: 0.5, cast: 0.3 });
    const ids = [];
    const cols = [TOWEL, 'cream', CLOTH, BAMBOO];
    for (let i = 0; i < 3; i++) {
      const x = -16 + i * 14;
      const len = r.range(16, 22);
      const t = add({ name: 'Hanging towel', type: 'path', pts: [[x - 6, -36], [x + 6, -36], [x + 6.5, -36 + len], [x + 2, -36 + len + 1.4], [x - 6.5, -36 + len]], sharp: [0, 1], ramp: cols[(i + r.int(0, 3)) % 4], tone: 0.9, shade: 0.5, rim: 0.4, texture: 'folds', seed: r.int(1, 99), cast: 0.4 });
      add({ name: 'Towel stripe', type: 'path', soft: false, pts: rect(x - 7, -36 + len - 5, x + 7, -36 + len - 3), ramp: 'cream', tone: 0.4, outline: false, clip: t.id });
      ids.push(t.id);
    }
    add({ name: 'Slippers', type: 'path', pts: [[-12, 0], [-12, -3], [-2, -3.6], [-2, 0]], ramp: CLOTH, tone: 1.2, shade: 0.4, rim: 0.4 });
    add({ name: 'Slipper', type: 'path', pts: [[2, 0], [2, -3], [12, -3.6], [12, 0]], ramp: CLOTH, tone: 1.3, shade: 0.4, rim: 0.4 });
    return { moves: { kind: 'cloth', parts: ids, pin: 'top' }, contact: { w: 52, a: 0.25 }, name: 'Towel rack', hint: 'a wooden rack of striped towels, slippers underneath' };
  }
  const sh = add({ name: 'Shelf', type: 'path', soft: false, pts: rect(-20, -40, 20, 0), ramp: CEDAR, tone: 1.4, shade: 0.55, rim: 0.4, texture: 'grain' });
  add({ name: 'Inside', type: 'path', soft: false, pts: rect(-17, -37, 17, -3), ramp: CEDAR, tone: 2.4, flat: true, outline: false, clip: sh.id });
  for (const y of [-26, -13]) add({ name: 'Shelf board', type: 'path', soft: false, pts: rect(-20, y - 1.5, 20, y + 1), ramp: CEDAR, tone: 1, shade: 0.4, rim: 0.4 });
  const cols = [TOWEL, 'cream', CLOTH];
  [[-36, -27], [-23, -14], [-10, -4]].forEach(([y1, y0], row) => {
    for (let k = 0; k < 2; k++) {
      const x = -12 + k * 13;
      for (let j = 0; j < 2; j++) add({ name: 'Folded towel', type: 'path', soft: false, pts: rrect(x - 6, y0 - 4.6 - j * 4.4, x + 6, y0 - j * 4.4, 1.6), ramp: cols[(row + k + j) % 3], tone: 0.8, shade: 0.4, rim: 0.45, texture: 'stripes' });
    }
    void y1;
  });
  return { contact: { w: 44, a: 0.3 }, name: 'Towel shelf', hint: 'a cubby shelf of neatly folded towels' };
}, { main: CEDAR, accent: TOWEL });

const basket = F('bath_basket', 'Bath basket', 'Pots and jars', ['basket', 'bath', 'soap'], ({ r, add }) => {
  const bk = add({ name: 'Basket', type: 'path', soft: false, pts: rrect(-20, -16, 20, 0, 4), ramp: BAMBOO, tone: 1.4, shade: 0.55, rim: 0.45, texture: 'weave', seed: r.int(1, 99) });
  add({ name: 'Basket band', type: 'path', soft: false, pts: rect(-22, -10, 22, -8), ramp: CEDAR, tone: 1.3, outline: false, clip: bk.id });
  add({ name: 'Folded yukata', type: 'path', soft: false, pts: rrect(-17, -22, 0, -15, 2), ramp: CLOTH, tone: 1.1, shade: 0.4, rim: 0.45, texture: 'folds' });
  add({ name: 'Yukata pattern', type: 'line', soft: false, pts: [[-15, -18.5], [-11, -20], [-7, -18.5], [-3, -20]], ramp: 'cream', tone: 0.5, w: 0.9 });
  const b1 = add({ name: 'Shampoo bottle', type: 'path', pts: [[3, -15], [3, -26], [5, -28], [8, -28], [10, -26], [10, -15]], sharp: [0, 5], ramp: TOWEL, tone: 1, shade: 0.4, rim: 0.5, gloss: 0.5 });
  add({ name: 'Pump', type: 'path', soft: false, pts: [[5.5, -28], [5.5, -31], [11, -31], [11, -29.6], [7.5, -29.6], [7.5, -28]], ramp: 'cream', tone: 0.6, shade: 0.3, rim: 0.4 });
  add({ name: 'Label', type: 'path', soft: false, pts: rect(3, -22, 10, -18), ramp: 'cream', tone: 0.4, outline: false, clip: b1.id });
  add({ name: 'Toy boat', type: 'path', pts: [[11, -16], [13, -20], [21, -20], [23, -16]], sharp: [0, 3], ramp: MAPLE, tone: 1, shade: 0.4, rim: 0.5, gloss: 0.4 });
  add({ name: 'Toy sail', type: 'path', soft: false, pts: [[16.5, -20], [16.5, -28], [21, -21]], ramp: 'cream', tone: 0.5, shade: 0.3, rim: 0.4 });
  add({ name: 'Soap bubble', type: 'ellipse', e: { cx: -8, cy: -30, rx: 3.4, ry: 3.4 }, ramp: WATER, tone: 0.4, shade: 0.2, gloss: 0.8, alpha: 0.6 });
  add({ name: 'Soap bubble', type: 'ellipse', e: { cx: -2, cy: -36, rx: 2.2, ry: 2.2 }, ramp: WATER, tone: 0.4, shade: 0.2, gloss: 0.8, alpha: 0.6 });
  return { contact: { w: 44, a: 0.3 }, moves: { kind: 'bob', parts: [], amp: 0.4 }, hint: 'a woven bath basket with a folded yukata, shampoo and a toy boat' };
}, { main: BAMBOO, accent: CLOTH });

// ---------- the modern bits ----------
const vending = F('vending_machine', 'Drinks machine', 'Special', ['modern', 'machine', 'drinks', 'glow'], ({ r, add, night }) => {
  const col = r.pick([MAPLE, CLOTH, 'cream']);
  const W = r.range(30, 34);
  const H = r.range(54, 60);
  const body = add({ name: 'Machine', type: 'path', soft: false, pts: rrect(-W / 2, -H, W / 2, 0, 3), ramp: col, tone: 1.1, shade: 0.55, rim: 0.5, gloss: 0.3 });
  shadeSide(add, body.id, { cx: W / 2, cy: -H / 2, rx: W * 0.18, ry: H * 0.7, ramp: col, tone: 2.6, alpha: 0.35 });
  const win = add({ name: 'Display', type: 'path', soft: false, pts: rrect(-W / 2 + 3, -H + 4, W / 2 - 3, -H * 0.42, 2), ...(night ? { color: '#f4fbff', flat: true } : { ramp: 'cream', tone: 0.3 }), shade: 0.3, edge: 0.3, gloss: 0.4 });
  const cans = [TOWEL, BAMBOO, WATER, 'butter', MAPLE, CLOTH];
  for (let row = 0; row < 2; row++) {
    const y = -H + 9 + row * 12;
    add({ name: 'Shelf', type: 'line', pts: [[-W / 2 + 3, y + 7.5], [W / 2 - 3, y + 7.5]], ramp: STONE, tone: 2, w: 0.8, clip: win.id });
    for (let k = 0; k < 3; k++) {
      const x = -W / 2 + 7.5 + k * ((W - 15) / 2);
      add({ name: 'Drink can', type: 'path', soft: false, pts: rrect(x - 3, y - 2, x + 3, y + 7, 1.4), ramp: cans[(row * 3 + k + r.int(0, 5)) % 6], tone: 1, shade: 0.4, rim: 0.4, gloss: 0.4, clip: win.id });
      add({ name: 'Button', type: 'path', soft: false, pts: rrect(x - 2, y + 8.5, x + 2, y + 10.2, 0.6), ramp: 'butter', tone: night ? 0.3 : 0.9, outline: false });
    }
  }
  add({ name: 'Coin slot', type: 'path', soft: false, pts: rrect(W / 2 - 9, -H * 0.36, W / 2 - 4, -H * 0.24, 1), ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.4 });
  add({ name: 'Drop tray', type: 'path', soft: false, pts: rrect(-W / 2 + 4, -11, W / 2 - 4, -4, 2), ramp: DEEP, tone: 2, shade: 0.3, rim: 0.3 });
  add({ name: 'Brand stripe', type: 'path', soft: false, pts: rect(-W / 2, -H * 0.4, W / 2, -H * 0.37), ramp: 'cream', tone: 0.5, outline: false, clip: body.id });
  return { glow: night ? [glowAt(0, -H * 0.7, 70, '#e8f8ff', 0.45)] : undefined, moves: { kind: 'glow', parts: [win.id], hum: true }, contact: { w: W + 6, a: 0.3 }, hint: 'a drinks vending machine glowing in the night, cans in rows' };
}, { times: ['night'], main: MAPLE, accent: 'cream' });

const milkCrate = F('milk_crate', 'After-bath milk', 'Barrels and crates', ['food', 'drinks', 'crate', 'bath'], ({ r, add }) => {
  const cr = add({ name: 'Crate', type: 'path', soft: false, pts: rrect(-20, -14, 20, 0, 2), ramp: CLOTH, tone: 1.1, shade: 0.55, rim: 0.5, gloss: 0.2 });
  for (const x of [-10, 0, 10]) add({ name: 'Crate slot', type: 'path', soft: false, pts: rrect(x - 3, -11, x + 3, -4, 1), ramp: CLOTH, tone: 2.2, flat: true, outline: false, clip: cr.id });
  const kinds = [['cream', 'white milk'], ['oak', 'coffee milk'], ['butter', 'fruit milk']];
  for (let i = 0; i < 4; i++) {
    const x = -15 + i * 10;
    const [ramp] = kinds[(i + r.int(0, 2)) % 3];
    const b = add({ name: 'Milk bottle', type: 'path', pts: [[x - 4, -14], [x - 4.4, -24], [x - 2.6, -28], [x - 2.6, -31], [x + 2.6, -31], [x + 2.6, -28], [x + 4.4, -24], [x + 4, -14]], sharp: [0, 7], ramp: 'sky', tone: 0.3, shade: 0.3, gloss: 0.6, alpha: 0.92 });
    add({ name: 'Milk', type: 'path', soft: false, pts: rect(x - 5, -26, x + 5, -14), ramp, tone: ramp === 'cream' ? 0.3 : 1, outline: false, clip: b.id });
    add({ name: 'Paper cap', type: 'ellipse', e: { cx: x, cy: -31.5, rx: 3, ry: 1.2 }, ramp: i % 2 ? MAPLE : CLOTH, tone: 1, shade: 0.3, rim: 0.4 });
  }
  return { contact: { w: 46, a: 0.3 }, moves: { kind: 'breakable', pieces: 4 }, hint: 'a crate of glass bottles of milk, coffee milk and fruit milk, for after the bath' };
}, { main: CLOTH, accent: 'cream' });

const pingpong = F('ping_pong', 'Ping-pong table', 'Special', ['game', 'goofy', 'table'], ({ r, add }) => {
  const W = r.range(84, 96);
  for (const x of [-W * 0.4, W * 0.4]) {
    add({ name: 'Leg', type: 'path', soft: false, pts: rect(x - 2, -20, x + 2, 0), ramp: 'iron', tone: 1.5, shade: 0.4, rim: 0.4 });
    add({ name: 'Foot', type: 'ellipse', e: { cx: x, cy: 0, rx: 4, ry: 1.2 }, ramp: 'iron', tone: 1.8, shade: 0.4, outline: false });
  }
  const top = add({ name: 'Table top', type: 'path', soft: false, pts: [[-W / 2, -20], [W / 2, -20], [W / 2 - 4, -26], [-W / 2 + 4, -26]], ramp: MOSS, tone: 1.4, shade: 0.5, rim: 0.5, gloss: 0.2 });
  add({ name: 'Edge', type: 'path', soft: false, pts: rect(-W / 2, -21, W / 2, -18.5), ramp: MOSS, tone: 2.2, shade: 0.3, rim: 0.3 });
  add({ name: 'White line', type: 'line', pts: [[-W / 2 + 4, -25.5], [W / 2 - 4, -25.5]], ramp: 'cream', tone: 0.3, w: 0.8, clip: top.id });
  add({ name: 'Centre line', type: 'line', pts: [[-W / 2 + 2, -23], [W / 2 - 2, -23]], ramp: 'cream', tone: 0.3, w: 0.6, clip: top.id });
  add({ name: 'Net', type: 'path', soft: false, pts: rect(-1.4, -33, 1.4, -21), ramp: 'cream', tone: 0.6, shade: 0.3, texture: 'weave' });
  add({ name: 'Net post', type: 'ellipse', e: { cx: 0, cy: -33.5, rx: 2, ry: 1.4 }, ramp: 'iron', tone: 1, gloss: 0.4 });
  for (const [x, a, ramp] of [[-W * 0.28, -20, MAPLE], [W * 0.3, 25, CLOTH]]) {
    add({ name: 'Paddle', type: 'path', pts: turn([[x - 5, -30], [x + 5, -30], [x + 5, -38], [x, -41], [x - 5, -38]], a, x, -30), ramp, tone: 1, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Handle', type: 'path', soft: false, pts: turn(rect(x - 1.4, -30, x + 1.4, -24), a, x, -30), ramp: CEDAR, tone: 1, shade: 0.4 });
  }
  add({ name: 'Ball', type: 'ellipse', e: { cx: W * 0.1, cy: -40, rx: 1.8, ry: 1.8 }, ramp: 'butter', tone: 0.6, gloss: 0.5, rim: 0.4 });
  add({ name: 'Ball arc', type: 'line', pts: [[-W * 0.2, -32], [-W * 0.05, -42], [W * 0.08, -40.5]], ramp: 'cream', tone: 0.4, w: 0.8, alpha: 0.7 });
  return { contact: { w: W, a: 0.25 }, moves: { kind: 'bob', amp: 6, period: 0.6, part: 'ball' }, hint: 'an onsen ping-pong table, paddles mid-game' };
}, { main: MOSS, accent: 'iron' });

const massageChair = F('massage_chair', 'Massage chair', 'Special', ['modern', 'retro', 'seat', 'relax'], ({ r, add, night }) => {
  const col = r.pick([MAPLE, CLOTH, TOWEL]);
  add({ name: 'Base', type: 'path', soft: false, pts: rrect(-22, -10, 18, 0, 3), ramp: 'iron', tone: 1.5, shade: 0.5, rim: 0.45 });
  const back = add({ name: 'Backrest', type: 'path', pts: [[-20, -12], [-24, -40], [-20, -50], [-8, -52], [-4, -42], [-6, -12]], sharp: [0, 5], ramp: col, tone: 1.1, shade: 0.6, rim: 0.5, gloss: 0.35 });
  for (const y of [-42, -32, -22]) add({ name: 'Padding seam', type: 'line', pts: [[-22, y], [-6, y + 1]], ramp: col, tone: 2.2, w: 0.9, clip: back.id });
  add({ name: 'Seat', type: 'path', pts: [[-20, -10], [-18, -18], [10, -18], [14, -12], [12, -10]], sharp: [0, 4], ramp: col, tone: 1, shade: 0.55, rim: 0.5, gloss: 0.3 });
  add({ name: 'Leg rest', type: 'path', soft: false, pts: rrect(10, -16, 24, -2, 3), ramp: col, tone: 1.3, shade: 0.5, rim: 0.45 });
  for (const sx of [0]) add({ name: 'Armrest', type: 'path', soft: false, pts: rrect(-16 + sx, -26, 6 + sx, -20, 2.4), ramp: 'cream', tone: 0.7, shade: 0.4, rim: 0.5, cast: 0.4 });
  add({ name: 'Remote', type: 'path', soft: false, pts: rrect(3, -30, 9, -25, 1.2), ramp: 'cream', tone: 0.5, shade: 0.3, rim: 0.4 });
  add({ name: 'Remote light', type: 'ellipse', e: { cx: 6, cy: -28.4, rx: 0.9, ry: 0.9 }, color: night ? '#c8ffd8' : '#78d890', flat: true, outline: false });
  add({ name: 'Coin box', type: 'path', soft: false, pts: rrect(-30, -18, -22, -8, 1.4), ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.4, gloss: 0.3 });
  add({ name: 'Coin slot', type: 'path', soft: false, pts: rect(-27.5, -15.5, -24.5, -14.5), ramp: 'brass', tone: 1, outline: false });
  add({ name: 'Head cushion', type: 'path', pts: lumpPts(r, -14, -46, 6, 3.4, 0.08, 10), ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.4, cast: 0.3 });
  return { contact: { w: 56, a: 0.3 }, moves: { kind: 'bob', amp: 0.6, period: 0.25, at: 'sit' }, hint: 'a retro coin-op massage chair that buzzes when you sit' };
}, { times: ['night'], main: MAPLE, accent: 'iron' });

// ---------- buildings and gates ----------
const gate = F('bath_gate', 'Bathhouse gate', 'Tents and huts', ['building', 'gate', 'cloth', 'big'], ({ r, add, night }) => {
  const W = r.range(76, 88);
  const H = r.range(58, 66);
  for (const sx of [-1, 1]) add({ name: 'Pillar', type: 'path', soft: false, pts: rect(sx * W / 2 - 3, -H + 8, sx * W / 2 + 3, 0), ramp: CEDAR, tone: 1.3, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
  add({ name: 'Inside', type: 'path', soft: false, pts: rect(-W / 2 + 3, -H + 12, W / 2 - 3, 0), ...(night ? { color: '#ffd8a0', flat: true } : { ramp: CEDAR, tone: 2.6 }), outline: false });
  add({ name: 'Beam', type: 'path', soft: false, pts: rect(-W / 2 - 6, -H + 6, W / 2 + 6, -H + 12), ramp: CEDAR, tone: 1, shade: 0.45, rim: 0.5, texture: 'grain', cast: 0.4 });
  const roof = add({ name: 'Roof', type: 'path', pts: [[-W / 2 - 14, -H + 8], [-W / 2 - 8, -H - 2], [-W * 0.2, -H - 10], [W * 0.2, -H - 10], [W / 2 + 8, -H - 2], [W / 2 + 14, -H + 8], [W / 2 + 10, -H + 5], [-W / 2 - 10, -H + 5]], sharp: [0, 5], ramp: DEEP, tone: 1.6, shade: 0.55, rim: 0.5, texture: 'tiles', seed: r.int(1, 99), cast: 0.45 });
  void roof;
  // the noren: split curtains with the hot-spring mark
  const n = 3;
  const ids = [];
  for (let i = 0; i < n; i++) {
    const x0 = -W / 2 + 6 + i * ((W - 12) / n);
    const x1 = x0 + (W - 12) / n - 1;
    const c = add({ name: 'Noren curtain', type: 'path', pts: [[x0, -H + 12], [x1, -H + 12], [x1, -H * 0.5], [x0, -H * 0.5 + 1]], sharp: [0, 1, 2, 3], ramp: i === 1 ? MAPLE : CLOTH, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'folds', seed: r.int(1, 99), cast: 0.4 });
    ids.push(c.id);
    if (i === 1) onsenMark(add, c.id, (x0 + x1) / 2, -H * 0.66, 1.1, 'cream');
  }
  add({ name: 'Step', type: 'path', soft: false, pts: rrect(-W / 2, -4, W / 2, 0.5, 1), ramp: STONE, tone: 1.2, shade: 0.4, rim: 0.4 });
  const L = hangLantern(add, r, { x: W / 2 + 10, y: -H + 8, h: 14, w: 10, metal: CEDAR, glass: 'cream', night, chain: 2, dome: true });
  for (const sx of [-1, 1]) pot(add, r, { x: sx * (W / 2 + 10), h: 10, w: 1, kind: 'round', ramp: STONE, tone: 1.4, name: 'Planter' });
  return { glow: night ? [L.glow, glowAt(0, -H * 0.3, 80, '#ffc880', 0.35)] : undefined, moves: { kind: 'cloth', parts: ids, pin: 'top', parted: true }, contact: { w: W + 30, a: 0.32 }, hint: 'a bathhouse entrance under a tiled roof, split curtains with the hot-spring mark; warm light inside at night' };
}, { times: ['night'], main: CEDAR, accent: CLOTH });

const deck = F('deck_bench', 'Cedar bench', 'Special', ['seat', 'bench', 'wood', 'platform'], ({ r, add }) => {
  const W = r.range(60, 74);
  for (const x of [-W * 0.4, 0, W * 0.4]) add({ name: 'Leg', type: 'path', soft: false, pts: rect(x - 2, -12, x + 2, 0), ramp: CEDAR, tone: 1.7, shade: 0.4 });
  const top = add({ name: 'Bench', type: 'path', soft: false, pts: rect(-W / 2, -16, W / 2, -11), ramp: CEDAR, tone: 1.1, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99) });
  for (let x = -W / 2 + 8; x < W / 2; x += 8) add({ name: 'Slat gap', type: 'line', pts: [[x, -16], [x, -11]], ramp: CEDAR, tone: 2.6, w: 0.7, clip: top.id });
  add({ name: 'Folded towel', type: 'path', soft: false, pts: rrect(-W * 0.36, -21, -W * 0.14, -16, 1.6), ramp: TOWEL, tone: 0.8, shade: 0.4, rim: 0.45, texture: 'stripes' });
  add({ name: 'Tea cup', type: 'path', pts: [[W * 0.12, -16], [W * 0.11, -21], [W * 0.21, -21], [W * 0.2, -16]], sharp: [0, 3], ramp: STONE, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.3 });
  add({ name: 'Tea', type: 'ellipse', e: { cx: W * 0.16, cy: -21, rx: 3.2, ry: 0.9 }, ramp: MOSS, tone: 1, outline: false });
  steam(add, W * 0.16, -22, 2, 0.45);
  add({ name: 'Fan', type: 'path', pts: [[W * 0.32, -16], [W * 0.26, -24], [W * 0.32, -27], [W * 0.38, -27], [W * 0.42, -22]], ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.4, texture: 'stripes' });
  return { contact: { w: W, a: 0.25 }, hint: 'a slatted cedar bench with a folded towel and a cup of steaming tea' };
}, { main: CEDAR, accent: TOWEL });

// ---------- garden ----------
const maple = F('maple', 'Maple tree', 'Plants and trees', ['plant', 'tree', 'maple'], ({ r, rv, add, season }) => {
  const H = r.range(54, 70);
  const lean = r.range(-10, 10);
  const trunk = smoothLine([[0, 0], [lean * 0.3 + r.range(-3, 3), -H * 0.35], [lean * 0.7, -H * 0.6], [lean, -H * 0.72]], 3);
  const T = tube(trunk, 3.4, 2, { round0: false });
  add({ name: 'Trunk', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: CEDAR, tone: 1.8, shade: 0.55, rim: 0.4 });
  const tips = [];
  for (const k of [-1, -0.3, 0.4, 1]) {
    const fork = trunk[Math.floor(trunk.length * 0.6)];
    const tip = [lean + k * r.range(16, 22), -H * r.range(0.78, 0.9)];
    add({ name: 'Branch', type: 'path', pts: tube(smoothLine([fork, [(fork[0] + tip[0]) / 2, (fork[1] + tip[1]) / 2 - 2], tip], 3), 1.6, 0.8), ramp: CEDAR, tone: 1.9, shade: 0.5, rim: 0.4 });
    tips.push(tip);
  }
  const foliage = season === 'winter' ? null : season === 'autumn' ? [MAPLE, 1.1] : season === 'spring' ? [MOSS, 0.9] : [MOSS, 1.2];
  const ids = [];
  if (foliage) {
    for (const [x, y] of [[lean - 14, -H * 0.86], [lean + 2, -H * 0.98], [lean + 16, -H * 0.84], [lean - 4, -H * 0.74]]) {
      const c = add({ name: 'Leaf cloud', type: 'path', pts: unionPts([{ x: x - 6, y, r: 8 }, { x: x + 6, y: y - 2, r: 8.6 }, { x, y: y - 6, r: 7 }], 28), ramp: foliage[0], tone: foliage[1] + r.range(-0.1, 0.15), shade: 0.6, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.3 });
      ids.push(c.id);
    }
    if (season === 'autumn') for (let k = 0; k < 4; k++) add({ name: 'Falling leaf', type: 'path', soft: false, pts: starPts(lean + rv.range(-24, 24), -rv.range(4, H * 0.5), 2.2, 0.5, 5), ramp: MAPLE, tone: 1 + k * 0.1, shade: 0.3, outline: false });
  } else {
    for (const tip of tips) snowCap(add, rv, tube([[tip[0] - 6, tip[1] + 4], tip], 1.6, 1.4), { thick: 1.8, ramp: SNOW, drips: 0 });
    snowCap(add, rv, T, { thick: 2, ramp: SNOW, drips: 1, inset: 0.2 });
  }
  rock(add, r, { x: -10, w: 14, h: 8, ramp: STONE, tone: 1.3, cracks: 0, top: false });
  for (let k = 0; k < 3; k++) add({ name: 'Moss tuft', type: 'path', pts: lumpPts(r, 8 + k * 6, -1.2, 4, 1.8, 0.15, 9), ramp: MOSS, tone: 1.3, shade: 0.4, rim: 0.4 });
  return { contact: { w: 40, a: 0.3 }, moves: { kind: 'sway', parts: ids, pivot: [lean, -H * 0.72], amp: 2, period: 3.2 }, hint: 'a garden maple: fresh green in spring, red in autumn, bare and snowy in winter', tags: season !== 'all' ? [season] : [] };
}, { seasons: ['spring', 'autumn', 'winter'], main: MOSS, accent: CEDAR });

const gardenPine = F('garden_pine', 'Garden pine', 'Plants and trees', ['plant', 'tree', 'pine'], ({ r, rv, add, season }) => {
  const H = r.range(44, 56);
  const lean = r.range(8, 16) * r.pick([-1, 1]);
  const trunk = smoothLine([[0, 0], [lean * 0.6, -H * 0.3], [lean * 0.2, -H * 0.6], [lean, -H * 0.85]], 3);
  const T = tube(trunk, 3.2, 2, { round0: false });
  add({ name: 'Twisty trunk', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: CEDAR, tone: 1.7, shade: 0.55, rim: 0.4, texture: 'scales', seed: r.int(1, 99) });
  const pads = [[trunk[3][0] - 12, trunk[3][1] - 2, 14], [trunk[6][0] + 12, trunk[6][1] - 2, 13], [trunk[5][0] - 10, trunk[5][1] - 4, 10], [lean, -H * 0.9, 12]];
  for (const [x, y, w] of pads) {
    const pts = unionPts([{ x: x - w * 0.4, y, r: w * 0.4 }, { x, y: y - 3, r: w * 0.46 }, { x: x + w * 0.42, y: y + 0.5, r: w * 0.38 }], 30, y + 4);
    add({ name: 'Needle pad', type: 'path', pts, ramp: MOSS, tone: 1.6, shade: 0.55, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.35 });
    if (snowy(season)) snowCap(add, rv, pts, { thick: 2.8, ramp: SNOW, drips: 1 });
  }
  rock(add, r, { x: 10, w: 18, h: 10, ramp: STONE, tone: 1.3, cracks: 0 });
  for (let k = 0; k < 3; k++) add({ name: 'Moss tuft', type: 'path', pts: lumpPts(r, -14 + k * 7, -1.2, 4, 1.8, 0.15, 9), ramp: MOSS, tone: 1.3, shade: 0.4, rim: 0.4 });
  return { contact: { w: 40, a: 0.3 }, hint: 'a shaped garden pine with cloud-like needle pads; snow on them in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: MOSS, accent: CEDAR });

const bamboo = F('bamboo', 'Bamboo clump', 'Plants and trees', ['plant', 'bamboo', 'tall'], ({ r, rv, add, season }) => {
  const n = r.int(4, 6);
  const ids = [];
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * r.range(5, 7);
    const h = r.range(60, 84) * (1 - Math.abs(i - (n - 1) / 2) * 0.06);
    const bend = r.range(-6, 6);
    const line = smoothLine([[x, 0], [x + bend * 0.3, -h * 0.5], [x + bend, -h]], 3);
    const cane = add({ name: 'Cane', type: 'path', pts: tube(line, 2, 1.5, { round0: false }), ramp: BAMBOO, tone: 1.1 + (i % 2) * 0.25, shade: 0.5, rim: 0.5, gloss: 0.2 });
    ids.push(cane.id);
    for (let k = 1; k < 5; k++) {
      const t = k / 5;
      const [px, py] = line[Math.floor(t * (line.length - 1))];
      add({ name: 'Node', type: 'line', pts: [[px - 2.4, py], [px + 2.4, py]], ramp: BAMBOO, tone: 2.3, w: 0.9, clip: cane.id });
    }
    for (let k = 0; k < 3; k++) {
      const [px, py] = line[line.length - 1 - k * 3] ?? line[0];
      const lf = add({ name: 'Leaf', type: 'path', pts: leafPts(px, py, r.range(9, 12), 1.8, (k % 2 ? -20 : -160) + r.range(-10, 10), 0.5), ramp: MOSS, tone: 1.1 + k * 0.1, shade: 0.4, rim: 0.4 });
      ids.push(lf.id);
    }
  }
  if (snowy(season)) for (const id of ids.slice(0, 3)) void id;
  for (let k = 0; k < 3; k++) add({ name: 'Moss tuft', type: 'path', pts: lumpPts(r, -12 + k * 12, -1.2, 5, 2, 0.15, 9), ramp: MOSS, tone: 1.3, shade: 0.4, rim: 0.4 });
  return { contact: { w: n * 7 + 8, a: 0.28 }, moves: { kind: 'sway', parts: ids, pivot: [0, 0], amp: 2.6, period: 3, wind: true }, hint: 'a clump of tall bamboo, swaying' };
}, { main: BAMBOO, accent: MOSS });

const mossStones = F('moss_stones', 'Mossy stones', 'Rocks and formations', ['rock', 'moss', 'garden'], ({ r, rv, add, season }) => {
  const kind = r.pick(['group', 'path']);
  if (kind === 'group') {
    const tops = [];
    for (const [x, w, h] of [[-12, 30, 20], [12, 22, 15], [26, 14, 9]]) {
      const s = rock(add, r, { x, w: w * r.range(0.92, 1.08), h: h * r.range(0.92, 1.08), ramp: STONE, tone: 1.3, bands: 0, cracks: 1, name: 'Garden stone' });
      if (!snowy(season)) add({ name: 'Moss', type: 'path', pts: lumpPts(r, x - w * 0.1, -h * 0.85, w * 0.34, h * 0.2, 0.15, 10), ramp: MOSS, tone: 1.2, shade: 0.4, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), cast: 0.3 });
      tops.push(s.pts);
    }
    if (snowy(season)) for (const pts of tops) snowCap(add, rv, pts, { thick: 2.6, ramp: SNOW, drips: 1 });
    for (let k = 0; k < 4; k++) add({ name: 'Moss carpet', type: 'path', pts: lumpPts(r, -24 + k * 14, -0.8, 7, 1.8, 0.15, 9), ramp: MOSS, tone: 1.4, shade: 0.4, outline: false });
  } else {
    const W = r.range(80, 96);
    add({ name: 'Raked gravel', type: 'path', pts: lumpPts(r, 0, -2, W / 2, 3, 0.03, 16, 0.6), ramp: 'cream', tone: 1.4, shade: 0.4, rim: 0.4, texture: 'stripes' });
    for (let i = 0; i < 4; i++) {
      const x = -W / 2 + ((i + 0.5) / 4) * W + r.range(-2, 2);
      const st = add({ name: 'Stepping stone', type: 'path', pts: lumpPts(r, x, -3, r.range(7, 9), 3, 0.06, 12), ramp: STONE, tone: 1.2 + (i % 2) * 0.2, shade: 0.5, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
      if (snowy(season)) add({ name: 'Snow', type: 'path', pts: lumpPts(r, x, -4.6, 6, 1.4, 0.1, 10), ramp: SNOW, tone: 0.3, shade: 0.3, outline: false, clip: st.id });
    }
    for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) add({ name: 'Edging stake', type: 'path', soft: false, pts: rrect(sx * (W / 2 + 3 + k * 4) - 1.4, -7 + k * 2, sx * (W / 2 + 3 + k * 4) + 1.4, 0.5, 0.8), ramp: BAMBOO, tone: 1.3, shade: 0.4, rim: 0.4 });
    for (let k = 0; k < 2; k++) add({ name: 'Moss tuft', type: 'path', pts: lumpPts(r, -W * 0.3 + k * W * 0.6, -1.4, 4, 1.8, 0.15, 9), ramp: MOSS, tone: 1.3, shade: 0.4, rim: 0.4 });
  }
  return { contact: { w: 70, a: 0.25 }, name: kind === 'group' ? 'Mossy stones' : 'Stepping stones', hint: 'mossy garden stones; snow on them in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: STONE, accent: MOSS });

const bridge = F('arched_bridge', 'Arched bridge', 'Bridges', ['bridge', 'wood', 'water', 'platform'], ({ r, add }) => {
  const W = r.range(76, 92);
  const rise = r.range(12, 16);
  waterSurface(add, r, { y: 1, w: W * 0.8, h: 8, name: 'Stream' });
  const deckTop = [];
  for (let i = 0; i <= 10; i++) deckTop.push([-W / 2 + (i / 10) * W, -5 - Math.sin((i / 10) * Math.PI) * rise]);
  const deck = add({ name: 'Deck', type: 'path', pts: [...deckTop, ...deckTop.slice().reverse().map(([x, y]) => [x, y + 4.5])], sharp: [0, 10, 11, 21], ramp: MAPLE, tone: 1.4, shade: 0.5, rim: 0.45 });
  for (let i = 1; i < 10; i++) add({ name: 'Plank seam', type: 'line', pts: [[deckTop[i][0], deckTop[i][1]], [deckTop[i][0], deckTop[i][1] + 4.5]], ramp: MAPLE, tone: 2.6, w: 0.6, clip: deck.id });
  for (let i = 0; i <= 10; i += 2) add({ name: 'Post', type: 'path', soft: false, pts: rect(deckTop[i][0] - 1.4, deckTop[i][1] - 12, deckTop[i][0] + 1.4, deckTop[i][1]), ramp: MAPLE, tone: 1.2, shade: 0.4, rim: 0.4 });
  const rail = deckTop.map(([x, y]) => [x, y - 12]);
  add({ name: 'Handrail', type: 'path', pts: [...rail.map(([x, y]) => [x, y - 1.4]), ...rail.slice().reverse().map(([x, y]) => [x, y + 1.6])], sharp: [0, 10, 11, 21], ramp: MAPLE, tone: 1.1, shade: 0.4, rim: 0.5, cast: 0.4 });
  for (const sx of [-1, 1]) add({ name: 'Post cap', type: 'path', pts: [[sx * W / 2 - 2.4, -18], [sx * W / 2, -23], [sx * W / 2 + 2.4, -18]], ramp: 'brass', tone: 1, gloss: 0.4, rim: 0.4 });
  return { contact: { w: W, a: 0.2 }, hint: 'a little red arched bridge over a warm stream' };
}, { main: MAPLE, accent: WATER });

// ---------- lanterns, signs, fences ----------
const stoneLantern = F('stone_lantern', 'Stone lantern', 'Lamps and braziers', ['lamp', 'stone', 'light'], ({ r, rv, add, season, night }) => {
  const kind = r.pick(['tall', 'snow']);
  const H = kind === 'tall' ? r.range(44, 52) : r.range(30, 36);
  add({ name: 'Base', type: 'path', soft: false, pts: rrect(-11, -5, 11, 0, 1.5), ramp: STONE, tone: 1.3, shade: 0.5, rim: 0.45, texture: 'speckle' });
  if (kind === 'tall') add({ name: 'Post', type: 'path', soft: false, pts: rect(-3.4, -H * 0.55, 3.4, -5), ramp: STONE, tone: 1.4, shade: 0.55, rim: 0.45, texture: 'speckle' });
  else for (const sx of [-1, 1]) add({ name: 'Leg', type: 'path', pts: tube([[sx * 3, -H * 0.4], [sx * 10, -2]], 1.8, 1.8, { round0: false }), ramp: STONE, tone: 1.5, shade: 0.5, rim: 0.4 });
  const by = kind === 'tall' ? -H * 0.55 : -H * 0.4;
  add({ name: 'Platform', type: 'path', soft: false, pts: rrect(-9, by - 3, 9, by + 1, 1.2), ramp: STONE, tone: 1.1, shade: 0.45, rim: 0.45 });
  const box = add({ name: 'Light box', type: 'path', soft: false, pts: rect(-6.5, by - 13, 6.5, by - 3), ramp: STONE, tone: 1.3, shade: 0.5, rim: 0.45 });
  add({ name: 'Window', type: 'path', soft: false, pts: rrect(-3.6, by - 11.5, 3.6, by - 4.5, 1), ...(night ? { color: LIT, flat: true } : { ramp: STONE, tone: 2.7 }), outline: false, clip: box.id });
  const capW = kind === 'snow' ? 17 : 13;
  const cap = add({ name: 'Roof', type: 'path', pts: [[-capW, by - 12], [-capW * 0.4, by - 18], [0, by - 20], [capW * 0.4, by - 18], [capW, by - 12], [capW - 2, by - 11], [-capW + 2, by - 11]], sharp: [0, 4], ramp: STONE, tone: 1.1, shade: 0.55, rim: 0.5, cast: 0.45 });
  add({ name: 'Finial', type: 'path', pts: [[0, by - 26], [-2.4, by - 21], [0, by - 19.5], [2.4, by - 21]], ramp: STONE, tone: 1, shade: 0.4, rim: 0.4 });
  if (snowy(season)) snowCap(add, rv, cap.pts, { thick: 3.4, ramp: SNOW, drips: 2 });
  if (!snowy(season)) add({ name: 'Moss', type: 'path', pts: lumpPts(r, -6, by - 14, 4, 1.5, 0.15, 9), ramp: MOSS, tone: 1.2, shade: 0.4, outline: false, clip: cap.id });
  for (const sx of [-1, 1]) add({ name: 'Moss tuft', type: 'path', pts: lumpPts(r, sx * 14, -1.2, 4, 1.8, 0.15, 9), ramp: MOSS, tone: 1.3, shade: 0.4, rim: 0.4 });
  rock(add, r, { x: 18, w: 8, h: 5, ramp: STONE, tone: 1.4, cracks: 0, top: false, cel: false, name: 'Pebble' });
  return { glow: night ? [glowAt(0, by - 8, 50, '#ffd890', 0.42, 0.08)] : undefined, moves: { kind: 'flicker', amount: 0.12, at: 'night' }, contact: { w: 26, a: 0.3 }, name: kind === 'tall' ? 'Stone lantern' : 'Snow-viewing lantern', hint: 'a stone garden lantern, lit at night, capped with snow in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], times: ['night'], main: STONE, accent: MOSS });

const paperLantern = F('paper_lantern', 'Paper lanterns', 'Lamps and braziers', ['lamp', 'paper', 'light'], ({ r, add, night }) => {
  const W = r.range(70, 84);
  for (const sx of [-1, 1]) post(add, r, { x: sx * W / 2, h: 48, w: 3.4, ramp: CEDAR, tone: 1.4, cap: true });
  const line = sagLine([-W / 2, -45], [W / 2, -45], 9, 12);
  add({ name: 'Cord', type: 'line', pts: line, ramp: CEDAR, tone: 2, w: 0.9 });
  const ids = [];
  const glows = [];
  for (let i = 0; i < 3; i++) {
    const t = (i + 0.5) / 3;
    const x = -W / 2 + t * W;
    const y = -45 + Math.sin(Math.PI * t) * 9;
    ids.push(add({ name: 'String', type: 'line', pts: [[x, y], [x, y + 3]], ramp: CEDAR, tone: 2, w: 0.8 }).id);
    const lp = add({ name: 'Paper lantern', type: 'path', pts: [[x, y + 3], [x - 6, y + 6], [x - 7, y + 12], [x - 6, y + 18], [x, y + 20], [x + 6, y + 18], [x + 7, y + 12], [x + 6, y + 6]], ...(night ? { color: i === 1 ? '#ffb4a0' : '#ffe0b0', flat: true } : { ramp: i === 1 ? MAPLE : 'cream', tone: i === 1 ? 1 : 0.6 }), shade: 0.45, rim: 0.4, gloss: 0.2 });
    for (const dy of [7.5, 12, 16.5]) add({ name: 'Rib', type: 'line', pts: [[x - 6.6, y + dy], [x + 6.6, y + dy]], ramp: i === 1 ? MAPLE : 'cream', tone: 2, w: 0.6, clip: lp.id, alpha: 0.7 });
    for (const [dy, h] of [[2.4, 1.6], [19.6, 1.6]]) ids.push(add({ name: 'Lantern band', type: 'path', soft: false, pts: rect(x - 4, y + dy, x + 4, y + dy + h), ramp: DEEP, tone: 1.8, shade: 0.3 }).id);
    ids.push(lp.id);
    glows.push(glowAt(x, y + 12, night ? 44 : 22, i === 1 ? '#ff9a80' : '#ffd890', night ? 0.42 : 0.15, 0.08));
  }
  return { glow: glows, moves: { kind: 'rope', parts: ids, sag: 9 }, contact: { w: W + 6, a: 0.25 }, hint: 'round paper lanterns on a cord between posts; glowing at night' };
}, { times: ['night'], main: 'cream', accent: MAPLE });

const signboard = F('onsen_sign', 'Onsen sign', 'Signs', ['sign', 'wood', 'bath'], ({ r, add }) => {
  const kind = r.pick(['standing', 'hanging']);
  if (kind === 'standing') {
    for (const x of [-12, 12]) post(add, r, { x, h: 40, w: 3.4, ramp: CEDAR, tone: 1.45, cap: false });
    const bd = add({ name: 'Signboard', type: 'path', soft: false, pts: rrect(-18, -46, 18, -22, 2.5), ramp: CEDAR, tone: 0.9, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
    onsenMark(add, bd.id, 0, -30, 1.2, MAPLE);
    add({ name: 'Roof', type: 'path', pts: [[-22, -45], [0, -53], [22, -45], [20, -43], [-20, -43]], sharp: [0, 2], ramp: DEEP, tone: 1.6, shade: 0.5, rim: 0.5, cast: 0.4 });
    const ar = add({ name: 'Arrow board', type: 'path', soft: false, pts: arrowPts([-14, -14], [16, -14], 6, 6, 10), ramp: CEDAR, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'grain', cast: 0.4 });
    void ar;
    for (let k = 0; k < 3; k++) add({ name: 'Moss tuft', type: 'path', pts: lumpPts(r, -12 + k * 12, -1.2, 4.6, 2, 0.15, 9), ramp: MOSS, tone: 1.3, shade: 0.4, rim: 0.4 });
  } else {
    post(add, r, { x: -14, h: 50, w: 4, ramp: CEDAR, tone: 1.45 });
    add({ name: 'Arm', type: 'path', soft: false, pts: rect(-14, -46, 18, -43), ramp: CEDAR, tone: 1.1, shade: 0.4, rim: 0.45 });
    const ids = [];
    for (const x of [-4, 14]) ids.push(add({ name: 'Chain', type: 'line', pts: [[x, -43], [x, -38]], ramp: 'iron', tone: 1.6, w: 0.9 }).id);
    const bd = add({ name: 'Hanging sign', type: 'path', soft: false, pts: rrect(-8, -38, 18, -18, 2), ramp: CLOTH, tone: 1.2, shade: 0.5, rim: 0.5, cast: 0.4 });
    ids.push(bd.id);
    onsenMark(add, bd.id, 5, -25, 1.1, 'cream');
    rock(add, r, { x: -8, w: 12, h: 7, ramp: STONE, tone: 1.3, cracks: 0, top: false });
    return { moves: { kind: 'pendulum', parts: ids, pivot: [5, -43], len: 20, period: 1.6 }, contact: { w: 36, a: 0.3 }, name: 'Hanging onsen sign', hint: 'a hanging sign with the hot-spring mark' };
  }
  return { contact: { w: 40, a: 0.3 }, name: 'Onsen signboard', hint: 'a roofed signboard with the hot-spring mark, an arrow below' };
}, { main: CEDAR, accent: MAPLE });

const bambooFence = F('bamboo_fence', 'Bamboo fence', 'Fences', ['fence', 'bamboo'], ({ r, rv, add, season }) => {
  const W = r.range(64, 80);
  const H = r.range(32, 40);
  for (const x of [-W / 2, W / 2]) add({ name: 'Post', type: 'path', soft: false, pts: rect(x - 2.6, -H - 4, x + 2.6, 0), ramp: CEDAR, tone: 1.4, shade: 0.5, rim: 0.45, texture: 'grain' });
  const canes = [];
  for (let x = -W / 2 + 4; x < W / 2 - 2; x += 4.4) {
    const c = add({ name: 'Cane', type: 'path', soft: false, pts: rrect(x - 2, -H, x + 2, 0, 1.4), ramp: BAMBOO, tone: 1.1 + ((x * 7) % 3) * 0.1, shade: 0.5, rim: 0.45 });
    add({ name: 'Node', type: 'line', pts: [[x - 2, -H * 0.55], [x + 2, -H * 0.55]], ramp: BAMBOO, tone: 2.3, w: 0.8, clip: c.id });
    canes.push(c.id);
  }
  for (const y of [-H * 0.3, -H * 0.78]) {
    add({ name: 'Cross rail', type: 'path', pts: tube([[-W / 2, y], [W / 2, y]], 1.8, 1.8), ramp: BAMBOO, tone: 0.9, shade: 0.4, rim: 0.5, cast: 0.4 });
    for (let x = -W / 2 + 10; x < W / 2; x += 22) add({ name: 'Rope tie', type: 'path', soft: false, pts: rect(x - 1.6, y - 2.4, x + 1.6, y + 2.4), ramp: 'paper', tone: 1.8, shade: 0.4, rim: 0.4, texture: 'weave' });
  }
  if (snowy(season)) snowCap(add, rv, rect(-W / 2 - 2, -H - 1, W / 2 + 2, -H + 3), { thick: 3, ramp: SNOW, drips: 3 });
  return { contact: { w: W + 6, a: 0.25 }, hint: 'a tall fence of bamboo canes tied with rope; snow along its top in winter', tags: snowy(season) ? ['snow'] : [] };
}, { seasons: ['winter'], main: BAMBOO, accent: CEDAR });

export const FAMILIES = [rockPool, woodTub, spout, buckets, towelRack, basket, vending, milkCrate, pingpong, massageChair, gate, deck, maple, gardenPine, bamboo, mossStones, bridge, stoneLantern, paperLantern, signboard, bambooFence];

// ---------- backgrounds ----------
export const SKY_HOURS = {
  dawn: [[0, '#7a84c4'], [0.5, '#e0a8c0'], [0.82, '#ffd0b4'], [1, '#ffe8d0']],
  day: [[0, '#5aa4e0'], [0.55, '#9ad0ee'], [0.85, '#d4ecf2'], [1, '#f2f4ec']],
  golden: [[0, '#6a8ccc'], [0.5, '#e4b894'], [0.85, '#ffb880'], [1, '#ffd6a0']],
  dusk: [[0, '#3a3a80'], [0.45, '#9a6aa4'], [0.8, '#ff9a80'], [1, '#ffbc94']],
  night: [[0, '#121c3c'], [0.6, '#24306a'], [1, '#3e4a84']],
};
const LIGHTS = {
  dawn: { tint: '#ffa0b0', a: 0.12, sun: { x: 0.2, y: 0.58, r: 13, c: '#ffe0c4' } },
  day: { sun: { x: 0.74, y: 0.14, r: 11, c: '#fffbe8' } },
  golden: { tint: '#ffa860', a: 0.15, sun: { x: 0.84, y: 0.46, r: 15, c: '#ffe0a8' } },
  dusk: { tint: '#6a4a90', a: 0.26, sun: { x: 0.86, y: 0.62, r: 16, c: '#ffb08a' } },
  night: { tint: '#1a2860', a: 0.5, moon: { x: 0.22, y: 0.16, r: 9, c: '#f0f4ff' } },
};
function steamSil(add, x, y, k = 1, a = 0.6) {
  for (let i = 0; i < 3; i++) add({ name: 'Steam', type: 'ellipse', e: { cx: x + Math.sin(i * 1.7) * 4 * k, cy: y - (8 + i * 12) * k, rx: (6 + i * 3) * k, ry: (5 + i * 2.4) * k }, ramp: 'cream', tone: 0.15, flat: true, outline: false, alpha: a - i * 0.15 });
}
function roofSil(add, x, y, w, h, { ramp = DEEP, tone = 2, wall = CEDAR } = {}) {
  add({ name: 'Wall', type: 'path', soft: false, pts: rect(x - w / 2, y - h, x + w / 2, y + 2), ramp: wall, tone: tone - 0.2, flat: true, outline: false });
  add({ name: 'Roof', type: 'path', pts: [[x - w / 2 - 8, y - h + 2], [x - w * 0.3, y - h - 10], [x + w * 0.3, y - h - 10], [x + w / 2 + 8, y - h + 2]], sharp: [0, 3], ramp, tone, flat: true, outline: false });
}
function snowTops(layer, w, above) {
  const out = [];
  let run = [];
  const flush = () => {
    if (run.length > 3) {
      const top = run.map(([x, y]) => [x, y - 0.6]);
      const bot = run.map(([x, y], i) => [x, y + 3 + 2.4 * Math.sin((i / (run.length - 1)) * Math.PI) + (i % 3 === 1 ? 1.6 : 0)]).reverse();
      out.push({ id: `w${out.length + 1}`, name: 'Snow', type: 'path', soft: false, pts: [...top, ...bot], ramp: SNOW, tone: 0.3, flat: true, outline: false });
    }
    run = [];
  };
  for (let x = 0; x <= w; x += 4) {
    const y = layer.top(x);
    if (y < above) run.push([x, y]);
    else flush();
  }
  flush();
  return out;
}
function mapleTint(shapes, ramp, tone) {
  return shapes.filter((s) => s.name === 'Treetops' || s.name === 'Maple').map((s, i) => ({ ...s, id: `m${i + 1}`, ramp, tone }));
}

const onsenBg = bgFamily(THEME, 'onsen', 'Mountain onsen', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 4, h: 80, ramp: DEEP, tone: 0.8, dark: 1.3, round: 0.35, edge: 1.6 });
  const mid = hillLayer(s + 2, W, { amp: 10, ramp: MOSS, tone: 1.6, dark: 2.2, waves: [2, 3], shadeBand: false });
  alongTop(mid, s + 3, W, { n: 7, gap: 46, draw: (add, x, y, r) => coneSil(add, x, y + 3, r.range(36, 54), { ramp: MOSS, tone: 2.1, tiers: 3, w: r.range(18, 24), seed: r.int(1, 999) }) });
  roofSil(mid.add, 300, mid.top(300) + 2, 64, 26);
  const pool = layerBench();
  bodyUnder(pool.add, lineOf(() => 0, W, 40), W, 160, { name: 'Stone bank', ramp: STONE, tone: 1.6 });
  pool.add({ name: 'Hot water', type: 'path', soft: false, pts: [...lineOf((x) => 4 + 1.5 * Math.sin((2 * Math.PI * 3 * x) / W), W, 12), ...lineOf((x) => 26 + 2 * Math.sin((2 * Math.PI * 2 * x) / W), W, 12).reverse()], ramp: WATER, tone: 1, flat: true, outline: false });
  const r = seeded(s + 4);
  for (let i = 0; i < 8; i++) pool.add({ name: 'Rock', type: 'path', pts: lumpPts(r, (i + 0.5) * (W / 8), r.range(2, 6), r.range(10, 16), r.range(4, 7), 0.1, 10), ramp: STONE, tone: 1.4, flat: true, outline: false });
  for (let i = 0; i < 4; i++) steamSil(pool.add, (i + 0.5) * (W / 4) + r.range(-20, 20), 10, 1.1, 0.55);
  const near = hillLayer(s + 5, W, { amp: 3, ramp: STONE, tone: 1.8, dark: 2.3, waves: [3, 4] });
  const fg = layerBench();
  for (let x = -20; x < 80; x += 5) fg.add({ name: 'Bamboo fence', type: 'path', soft: false, pts: rrect(x, -120 - ((x * 13) % 9), x + 4.4, 4, 1.6), ramp: DEEP, tone: 2.6, flat: true, outline: false });
  fg.add({ name: 'Fence rail', type: 'path', soft: false, pts: rect(-20, -90, 82, -86), ramp: DEEP, tone: 2.8, flat: true, outline: false });
  const branch = smoothLine([[500, -240], [430, -226], [360, -236], [300, -222]], 4);
  fg.add({ name: 'Maple branch', type: 'path', pts: tube(branch, 5, 2), ramp: DEEP, tone: 2.7, flat: true, outline: false });
  for (const [x, y] of [[440, -232], [380, -240], [320, -226], [470, -220]]) fg.add({ name: 'Maple', type: 'path', pts: unionPts([{ x: x - 9, y, r: 10 }, { x: x + 9, y: y - 3, r: 11 }, { x, y: y + 5, r: 9 }], 26), ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'onsen', name: 'Mountain onsen', seed, tags: ['onsen', 'steam', 'mountains'], hint: 'a steaming outdoor bath ringed with rocks, pines and a bathhouse roof beyond, far mountains',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 6, W, { n: 3, y: -90, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Far mountains', depth: 0.12, scroll: 0.18, y: 184, w: W, haze: 0.5, shapes: far.shapes },
      { id: 'mid', name: 'Pines and bathhouse', depth: 0.45, scroll: 0.45, y: 214, w: W, haze: 0.15, shapes: mid.shapes },
      { id: 'pool', name: 'Hot spring', depth: 0.7, scroll: 0.7, y: 226, w: W, haze: 0.04, shapes: pool.shapes },
      { id: 'near', name: 'Stone edge', depth: 0.88, scroll: 0.88, y: 262, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'mid'], colour: '#f4f8fc', alpha: 0.5, y: 190, h: 18, kind: 'mist' }, { between: ['pool', 'near'], colour: '#ffffff', alpha: 0.35, y: 226, h: 16, kind: 'steam' }],
    foreground: [{ id: 'frame', name: 'Bamboo fence and maple', scroll: 1.25, y: 270, w: W, shapes: fg.shapes }],
    lights: { ...LIGHTS, night: { ...LIGHTS.night, lamps: [{ layer: 'mid', x: 300, y: -12, r: 34, c: '#ffd890', k: 0.6 }] } },
    seasons: { winter: { layers: { far: snowTops(far, W, -40), mid: snowTops(mid, W, -18) } } },
  });
});

const streetBg = bgFamily(THEME, 'street', 'Onsen town', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 3, h: 70, ramp: MOSS, tone: 1.1, dark: 1.6, round: 0.5, edge: 1.8 });
  const town = layerBench();
  bodyUnder(town.add, lineOf(() => 0, W, 40), W, 160, { name: 'Street', ramp: STONE, tone: 1.5 });
  const r = seeded(s + 2);
  let x = 10;
  const lamps = [];
  while (x < W - 30) {
    const bw = r.range(44, 62);
    const bh = r.range(32, 44);
    const wall = r.pick([CEDAR, CEDAR, STONE]);
    roofSil(town.add, x + bw / 2, 0, bw, bh, { ramp: DEEP, tone: r.range(1.7, 2.1), wall });
    if (r() < 0.45) roofSil(town.add, x + bw / 2 + r.range(-4, 4), -bh - 8, bw * 0.62, r.range(14, 20), { ramp: DEEP, tone: r.range(1.6, 2), wall });
    for (let k = 0; k < 2; k++) {
      const nx = x + bw * (0.22 + k * 0.4);
      town.add({ name: 'Noren', type: 'path', soft: false, pts: rect(nx, -bh + 6, nx + bw * 0.3, -bh * 0.45), ramp: k ? MAPLE : CLOTH, tone: 1.4, flat: true, outline: false });
    }
    const lx = x + bw - 4;
    town.add({ name: 'Lantern', type: 'path', pts: [[lx, -bh + 4], [lx - 4, -bh + 8], [lx - 4, -bh + 16], [lx, -bh + 19], [lx + 4, -bh + 16], [lx + 4, -bh + 8]], ramp: 'cream', tone: 0.7, flat: true, outline: false });
    lamps.push({ layer: 'town', x: lx, y: -bh + 12, r: 22, c: '#ffd890', k: 0.7 });
    if (r() < 0.6) steamSil(town.add, x + bw * 0.5, -bh - 10, 0.7, 0.5);
    x += bw + r.range(6, 14);
  }
  const near = hillLayer(s + 3, W, { amp: 2, ramp: STONE, tone: 1.7, dark: 2.2, waves: [3] });
  for (let i = 0; i < 4; i++) {
    const px = i * (W / 4) + 40;
    near.add({ name: 'Stone lantern', type: 'path', soft: false, pts: [[px - 3, 3], [px - 3, -12], [px - 7, -12], [px - 7, -20], [px - 10, -20], [px, -27], [px + 10, -20], [px + 7, -20], [px + 7, -12], [px + 3, -12], [px + 3, 3]], ramp: STONE, tone: 1.4, flat: true, outline: false });
    near.add({ name: 'Lantern light', type: 'path', soft: false, pts: rect(px - 3.5, -18.5, px + 3.5, -13.5), ramp: STONE, tone: 2.4, flat: true, outline: false });
  }
  const fg = layerBench();
  const top = sagLine([-20, -256], [500, -256], 26, 26);
  fg.add({ name: 'Lantern string', type: 'line', pts: top, ramp: DEEP, tone: 2.6, w: 1.4 });
  for (let i = 2; i < 25; i += 4) {
    const [lx, ly] = top[i];
    fg.add({ name: 'Lantern', type: 'path', pts: [[lx, ly], [lx - 7, ly + 6], [lx - 8, ly + 14], [lx - 6, ly + 21], [lx, ly + 24], [lx + 6, ly + 21], [lx + 8, ly + 14], [lx + 7, ly + 6]], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  }
  return bgSet({
    theme: THEME, id: 'street', name: 'Onsen town', seed, tags: ['town', 'street', 'lanterns'], hint: 'an onsen town street of wooden inns with curtains and lanterns, steam rising; lit at night',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 4, W, { n: 3, y: -90, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Green mountains', depth: 0.15, scroll: 0.2, y: 190, w: W, haze: 0.45, shapes: far.shapes },
      { id: 'town', name: 'Inns', depth: 0.5, scroll: 0.5, y: 232, w: W, haze: 0.08, shapes: town.shapes },
      { id: 'near', name: 'Stone lanterns', depth: 0.85, scroll: 0.85, y: 260, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'town'], colour: '#f4f8fc', alpha: 0.45, y: 196, h: 16, kind: 'mist' }],
    foreground: [{ id: 'lanterns', name: 'Lantern string', scroll: 1.25, y: 270, w: W, shapes: fg.shapes }],
    lights: { ...LIGHTS, dusk: { ...LIGHTS.dusk, lamps }, night: { ...LIGHTS.night, lamps: [...lamps, ...[0, 1, 2, 3].map((i) => ({ layer: 'near', x: i * (W / 4) + 40, y: -16, r: 20, c: '#ffd890', k: 0.6 }))] } },
    seasons: { winter: { layers: { far: snowTops(far, W, -36) } } },
  });
});

const valleyBg = bgFamily(THEME, 'valley', 'Maple valley', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 5, h: 60, ramp: DEEP, tone: 0.9, dark: 1.4, round: 0.5, edge: 1.6 });
  const trees = hillLayer(s + 2, W, { amp: 8, ramp: MOSS, tone: 1.5, dark: 2, waves: [2, 3], shadeBand: false });
  const r = seeded(s + 3);
  for (let i = 0; i < 12; i++) {
    const x = (i + r.range(0, 1)) * (W / 12);
    const y = trees.top(x) + 4;
    trees.add({ name: 'Treetops', type: 'path', pts: unionPts([{ x: x - 9, y: y - 8, r: 11 }, { x: x + 8, y: y - 11, r: 12 }, { x, y: y - 18, r: 10 }], 26, y + 4), ramp: MOSS, tone: 1.3 + (i % 3) * 0.2, flat: true, outline: false });
  }
  const river = layerBench();
  bodyUnder(river.add, lineOf(() => 0, W, 40), W, 160, { name: 'Banks', ramp: MOSS, tone: 1.7 });
  river.add({ name: 'River', type: 'path', soft: false, pts: [...lineOf((x) => 6 + 2 * Math.sin((2 * Math.PI * 2 * x) / W), W, 12), ...lineOf((x) => 22 + 2 * Math.sin((2 * Math.PI * 3 * x) / W), W, 12).reverse()], ramp: WATER, tone: 1.1, flat: true, outline: false });
  const bx = 240;
  river.add({ name: 'Red bridge', type: 'path', pts: [[bx - 40, 8], [bx - 30, -2], [bx, -8], [bx + 30, -2], [bx + 40, 8], [bx + 36, 10], [bx, -3], [bx - 36, 10]], ramp: MAPLE, tone: 1.4, flat: true, outline: false });
  for (let i = 0; i < 3; i++) steamSil(river.add, 80 + i * 150, 12, 0.8, 0.45);
  const near = hillLayer(s + 4, W, { amp: 4, ramp: MOSS, tone: 1.9, dark: 2.4, waves: [2, 5] });
  alongTop(near, s + 5, W, { n: 4, gap: 100, draw: (add, x, y, rr) => rock(add, rr, { x, y: y + 5, w: rr.range(16, 22), h: rr.range(9, 12), ramp: STONE, tone: 1.5, cracks: 0 }) });
  const fg = layerBench();
  for (const [x, y, R] of [[-10, -230, 40], [40, -250, 34], [440, -240, 36], [490, -210, 40]]) fg.add({ name: 'Maple', type: 'path', pts: unionPts([{ x: x - R * 0.5, y, r: R * 0.6 }, { x: x + R * 0.5, y: y - 6, r: R * 0.65 }, { x, y: y + R * 0.3, r: R * 0.55 }], 28), ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'valley', name: 'Maple valley', seed, tags: ['valley', 'river', 'maples'], hint: 'a river valley of maples with a little red bridge and steam rising; red in autumn',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 6, W, { n: 3, y: -90, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Far mountains', depth: 0.12, scroll: 0.18, y: 184, w: W, haze: 0.5, shapes: far.shapes },
      { id: 'trees', name: 'Maple slopes', depth: 0.4, scroll: 0.4, y: 210, w: W, haze: 0.15, shapes: trees.shapes },
      { id: 'river', name: 'River and bridge', depth: 0.65, scroll: 0.65, y: 226, w: W, haze: 0.04, shapes: river.shapes },
      { id: 'near', name: 'Mossy bank', depth: 0.88, scroll: 0.88, y: 258, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'trees'], colour: '#f4f8fc', alpha: 0.45, y: 190, h: 16, kind: 'mist' }],
    foreground: [{ id: 'maples', name: 'Maple branches', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { autumn: { layers: { trees: mapleTint(trees.shapes, MAPLE, 1.2) } }, winter: { layers: { far: snowTops(far, W, -30), trees: snowTops(trees, W, -14) } } },
  });
});
export const BACKGROUNDS = [onsenBg, streetBg, valleyBg];

// ---------- effects ----------
const FX = (id, name, o) => fxOf(THEME, id, name, o);
export const EFFECTS = [
  FX('steam', 'Rising steam', {
    cat: 'ambient', element: 'water', size: 'big', loop: true, dur: 3, tags: ['steam', 'warm', 'bath'],
    layers: [
      { name: 'Steam', kind: 'motes', t0: 0, t1: 3, y: -4, n: 9, s0: 8, s1: 16, a0: 0.7, a1: 0, spread0: 6, spread1: 40, squash: 0.4, rise: 60, sway: 8, swayHz: 0.5, seed: 3, color: '#f4f8fc', core: '#ffffff', ease: 'linear' },
      { name: 'Steam, behind', kind: 'motes', t0: 1, t1: 3, y: -10, n: 6, s0: 10, s1: 18, a0: 0.5, a1: 0, spread0: 6, spread1: 46, squash: 0.4, rise: 50, sway: 10, swayHz: 0.4, seed: 7, color: '#e6f5f4', core: '#ffffff', ease: 'linear' },
    ],
  }),
  FX('bath_bubbles', 'Bath bubbles', {
    cat: 'ambient', element: 'water', size: 'hit', loop: true, dur: 2, tags: ['bubbles', 'bath'],
    layers: [
      { name: 'Bubbles', kind: 'bubbles', t0: 0, t1: 2, y: -2, n: 8, s0: 2, s1: 3.2, a0: 1, a1: 0, spread0: 4, spread1: 30, squash: 0.3, rise: 12, sway: 3, seed: 11, color: '#76ccda', core: '#ffffff' },
      { name: 'Ring', kind: 'ring', t0: 0.4, t1: 2, y: -2, s0: 4, s1: 24, a0: 0.5, a1: 0, squash: 0.25, thick: 2.4, color: '#b6e5e7', core: '#ffffff', ease: 'smooth' },
    ],
  }),
  FX('relax', 'Warm and relaxed', {
    cat: 'buff', element: 'water', size: 'hit', dur: 1.2, tags: ['heal', 'relax', 'regen'],
    layers: [
      { name: 'Warm glow', kind: 'glow', t0: 0, t1: 1.2, y: -20, s0: 10, s1: 30, a0: 0.7, a1: 0, color: '#ffd0b8', core: '#fff8f0', add: true, ease: 'smooth' },
      { name: 'Steam swirl', kind: 'motes', t0: 0, t1: 1.2, y: -10, n: 7, s0: 6, s1: 10, a0: 0.6, a1: 0, spread0: 4, spread1: 20, rise: 36, sway: 5, seed: 13, color: '#f4f8fc', core: '#ffffff' },
      { name: 'Hearts of steam', kind: 'sparkles', t0: 0.2, t1: 1.2, y: -24, n: 7, s0: 3.4, s1: 2.2, a0: 1, a1: 0.2, spread0: 4, spread1: 24, rise: 22, seed: 5, color: '#ffc8d8', core: '#ffffff' },
    ],
  }),
  FX('maple_fall', 'Falling maple leaves', {
    cat: 'weather', element: 'nature', size: 'big', loop: true, dur: 3.2, tags: ['autumn', 'leaves', 'wind'],
    layers: [
      { name: 'Red leaves', kind: 'petals', t0: 0, t1: 3.2, y: -80, n: 8, s0: 4.2, s1: 3.8, a0: 1, a1: 0.8, spread0: 6, spread1: 70, squash: 0.4, sway: 14, swayHz: 0.6, fall: 70, spin: 1.4, seed: 17, color: '#e0583e', core: '#ffd6c6' },
      { name: 'Gold leaves', kind: 'petals', t0: 1, t1: 3.2, y: -90, n: 5, s0: 3.6, s1: 3.2, a0: 1, a1: 0.8, spread0: 6, spread1: 70, squash: 0.4, sway: 16, swayHz: 0.5, fall: 60, spin: 1.2, seed: 23, color: '#f2b440', core: '#fff2c8' },
    ],
  }),
  FX('snowfall', 'Soft snowfall', {
    cat: 'weather', element: 'ice', size: 'big', loop: true, dur: 3.6, tags: ['winter', 'snow'],
    layers: [
      { name: 'Snowflakes', kind: 'motes', t0: 0, t1: 3.6, y: -90, n: 16, s0: 2.8, s1: 2.4, a0: 1, a1: 0.5, spread0: 10, spread1: 80, squash: 0.3, sway: 10, swayHz: 0.4, fall: 80, seed: 29, color: '#f4f8ff', core: '#ffffff', ease: 'linear' },
      { name: 'Sparkle flakes', kind: 'sparkles', t0: 0.6, t1: 3.6, y: -80, n: 5, s0: 2.2, s1: 1.6, a0: 0.9, a1: 0, spread0: 10, spread1: 70, squash: 0.4, seed: 31, color: '#e6f5ff', core: '#ffffff' },
    ],
  }),
  FX('splash', 'Bath splash', {
    cat: 'impact', element: 'water', size: 'hit', dur: 0.6, tags: ['water', 'hit', 'splash'],
    layers: [
      { name: 'Ring', kind: 'ring', t0: 0, t1: 0.45, y: -2, s0: 4, s1: 28, a0: 0.9, a1: 0, squash: 0.35, thick: 5, color: '#76ccda', core: '#ffffff' },
      { name: 'Droplets', kind: 'motes', t0: 0, t1: 0.6, y: -6, n: 10, s0: 3, s1: 2.2, a0: 1, a1: 0, spread0: 2, spread1: 22, rise: 22, fall: 40, seed: 19, color: '#b6e5e7', core: '#ffffff' },
      { name: 'Steam puff', kind: 'glow', t0: 0.05, t1: 0.6, y: -12, s0: 6, s1: 22, a0: 0.6, a1: 0, squash: 0.7, color: '#f4f8fc', core: '#ffffff' },
    ],
  }),
];

// ---------- what's saved ----------
export const PICKS = {
  props: [
    ['rock_pool', 1, ['winter']], ['rock_pool', 2], ['wood_tub', 1], ['wood_tub', 2], ['bamboo_spout', 1],
    ['buckets', 1], ['towel_rack', 1], ['towel_rack', 2], ['bath_basket', 1], ['vending_machine', 1, ['night']], ['vending_machine', 2, ['night']],
    ['milk_crate', 1], ['ping_pong', 1], ['massage_chair', 1, ['night']], ['bath_gate', 1, ['night']], ['deck_bench', 1],
    ['maple', 1, ['spring', 'autumn', 'winter']], ['maple', 2, ['autumn']], ['garden_pine', 1, ['winter']], ['garden_pine', 2],
    ['bamboo', 1], ['bamboo', 2], ['moss_stones', 1, ['winter']], ['moss_stones', 2, ['winter']], ['arched_bridge', 1],
    ['stone_lantern', 1, ['winter', 'night']], ['stone_lantern', 2, ['winter', 'night']], ['paper_lantern', 1, ['night']],
    ['onsen_sign', 1], ['onsen_sign', 2], ['bamboo_fence', 1, ['winter']],
  ],
  backgrounds: [['onsen', 1], ['street', 1], ['valley', 1]],
};
