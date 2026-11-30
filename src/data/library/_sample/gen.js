// The sample theme's generators (docs/library.md): a cosy garden nook's props and its rolling-hills backgrounds,
// each drafted from a seed (the same seed, the same draft; nothing random but the seed). It's Tengu Studio's Library tool's own
// sample to build and test against (not in the theme list); the packs' gen.js files work the same way.
//
// What the Library tool reads from a theme's gen.js (FAMILIES, a list):
//   { id, name, kind: 'prop' | 'background', spec, seasons, night, draft(seed, params, opts) }
//   draft(seed)                 a new item from a seed (a prop in the piece format, a background set, an effect)
//   draft(seed, params)         the same family drawn from given settings (the item keeps its `params`): how
//                               *More like the hearted* breeds and nudges drafts, as the Art tool's prop families do
//   draft(seed, params, { season: 'winter' } | { time: 'night' })   the same item in another season or at night
//   spec                        each setting's range ([min, max]) or choices (a list), for breeding
//   seasons / night             which variants the family can draw (kept with the item when the player keeps it)
// Everything soft and cute: round shapes, soft own-colour ink, one light from the upper left, sparkles not specks.
import { rngOf } from '../../../../tools/studio/core/gen.js';
import { bench, unionPts, leafPts, flower, r1, DEG } from '../../../render/roompieces/nature.js';
import { madeBox } from '../../../render/roompieces/made.js';

const TAU = Math.PI * 2;
const THEME = '_sample';
const isNum = (s) => Array.isArray(s) && s.length === 2 && typeof s[0] === 'number' && typeof s[1] === 'number';
// Settings for a family from a seed: numbers within their range (to a tenth), choices picked.
function paramsOf(spec, r) {
  const out = {};
  for (const [k, s] of Object.entries(spec)) out[k] = isNum(s) ? Math.round(r.range(s[0], s[1]) * 100) / 100 : r.pick(s);
  return out;
}
// A drafted prop's library fields: its size on screen and how detailed it is.
function finish(data, extra) {
  const [x0, y0, x1, y1] = madeBox(data);
  return { ...data, theme: THEME, ...extra, size: [Math.round(x1 - x0), Math.round(y1 - y0)], detail: data.shapes.length };
}
const pick = (season, map, base) => map[season] ?? base;

// ---------- flower pots ----------
function potMake(q, r, { season = 'all' }) {
  const rd = rngOf(q._deco ?? 11);
  const { data, add } = bench({ name: `${{ tulip: 'Tulip', daisy: 'Daisy', puff: 'Puffball' }[q.bloom]} pot`, cat: 'Plants', rests: 'floor', layer: 'mid', main: q.pot, accent: q.flower, light: -115, contact: { w: 0, a: 0.32 } });
  const H = q.h;
  const W = H * q.w;
  const bw = W * (0.66 - q.flare);
  const rimH = Math.max(3, H * 0.2);
  const pot = add({ name: 'Pot', type: 'path', pts: [[0, 0], [-bw / 2, 0], [-bw / 2 - 0.8, -1.4], [-W / 2 + 0.8, -H + rimH], [0, -H + rimH]], sharp: [1], mirror: true, ramp: 'main', tone: 1, shade: 0.6, rim: 0.4, gloss: 0.25, texture: q.pot === 'pebble' ? 'speckle' : undefined, seed: r.int(1, 99) });
  if (q.band) add({ name: 'Painted band', type: 'path', pts: [[-W, -H * 0.46], [0, -H * 0.42], [W, -H * 0.46], [W, -H * 0.3], [0, -H * 0.26], [-W, -H * 0.3]], ramp: 'accent', tone: 0.9, shade: 0.4, outline: false, clip: pot.id });
  const rim = add({ name: 'Rim', type: 'path', pts: [[0, -H + rimH + 0.5], [-W / 2 - 1.3, -H + rimH + 0.5], [-W / 2 - 1.9, -H + rimH * 0.45], [-W / 2 - 1.4, -H - 0.7], [0, -H - 0.7]], mirror: true, ramp: 'main', tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.45 });
  add({ name: 'Soil', type: 'ellipse', e: { cx: 0, cy: -H - 0.1, rx: W / 2 - 0.2, ry: 1.6 }, ramp: 'timber', tone: 3, shade: 0, outline: false, clip: rim.id });
  data.contact = { w: W * 1.15, a: 0.32 };
  const soil = -H;
  // the plant: leaves at its foot, stems fanned out, blooms (buds in spring, orange in autumn, a sprig in snow in winter)
  const leafRamp = pick(season, { autumn: 'apricot' }, 'mint');
  if (season === 'winter') {
    for (const side of [-1, 1]) add({ name: 'Evergreen sprig', type: 'path', pts: leafPts(side * 1.2, soil + 0.4, H * 0.5, H * 0.12, side < 0 ? -125 : -55, 0.5), ramp: 'mint', tone: 1.9, shade: 0.5, rim: 0.3, cast: 0.3 });
    add({ name: 'Berry', type: 'ellipse', e: { cx: 1.4, cy: soil - H * 0.28, rx: 1.9, ry: 1.8 }, ramp: 'petal', tone: 1.6, shade: 0.4, gloss: 0.6, cast: 0.4 });
    add({ name: 'Snow on the soil', type: 'path', pts: [[0, soil - 1.6], [-W * 0.22, soil - 2.2], [-W / 2 - 1.2, soil - 1], [-W / 2 - 1.6, soil + 0.8], [0, soil + 1]], mirror: true, ramp: 'cream', tone: 0.15, shade: 0.3, rim: 0.5, cast: 0.25 });
    add({ name: 'Snow on the rim', type: 'path', pts: [[0, soil - 0.8], [-W / 2 - 1.5, soil - 0.5], [-W / 2 - 2.2, soil + 1.5], [-W / 2 - 1.2, soil + 2.4], [-W * 0.3, soil + 1.4], [0, soil + 1.8]], mirror: true, ramp: 'cream', tone: 0.1, shade: 0.25, rim: 0.4, gloss: 0.2 });
    return data;
  }
  const n = Math.round(q.blooms);
  const stems = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const ang = (-90 + (t - 0.5) * 64 + r.range(-7, 7)) * DEG;
    const len = H * r.range(0.8, 1.1) * (1 - Math.abs(t - 0.5) * 0.4);
    const x0 = (t - 0.5) * W * 0.3;
    stems.push({ x0, bx: x0 + Math.cos(ang) * len, by: soil + Math.sin(ang) * len, ang });
  }
  for (let k = 0; k < Math.round(q.leaves); k++) {
    const side = k % 2 ? 1 : -1;
    add({ name: 'Leaf', type: 'path', pts: leafPts(side * r.range(0.4, 2.2), soil + 0.6, H * r.range(0.5, 0.72), H * 0.14, side > 0 ? r.range(-62, -32) : r.range(-148, -118), 0.6), ramp: leafRamp, tone: r.range(0.85, 1.35), shade: 0.5, rim: 0.35, cast: 0.3 });
  }
  for (const s of stems) add({ name: 'Stem', type: 'line', pts: [[s.x0, soil + 0.6], [(s.x0 + s.bx) / 2 + r.range(-1, 1), (soil + s.by) / 2], [s.bx, s.by + 1.5]], ramp: leafRamp, tone: 2.1, w: 1.1 });
  const shown = season === 'autumn' ? stems.filter((_, i) => i % 2 === 0) : stems;
  for (const s of shown) {
    const bud = season === 'spring';
    const z = q.size * (bud ? 0.7 : 1) * rd.range(0.9, 1.1);
    const ramp = season === 'autumn' ? 'apricot' : 'accent';
    const tone = season === 'autumn' ? 1.3 : rd.range(0.8, 1.15);
    if (q.bloom === 'tulip' || bud) {
      const cup = add({ name: bud ? 'Bud' : 'Tulip', type: 'path', pts: [[s.bx - z * 0.95, s.by - z * 0.2], [s.bx - z * 1.05, s.by - z * (bud ? 1.2 : 1.45)], [s.bx - z * 0.45, s.by - z * 0.95], [s.bx, s.by - z * 1.6], [s.bx + z * 0.45, s.by - z * 0.95], [s.bx + z * 1.05, s.by - z * (bud ? 1.2 : 1.45)], [s.bx + z * 0.95, s.by - z * 0.2], [s.bx, s.by + z * 0.55]], sharp: [1, 3, 5], ramp, tone, shade: 0.55, rim: 0.45, gloss: 0.2, cast: 0.35 });
      add({ name: 'Inner petal', type: 'ellipse', e: { cx: s.bx, cy: s.by - z * 0.55, rx: z * 0.42, ry: z * 0.8 }, ramp, tone: tone - 0.45, shade: 0.3, outline: false, clip: cup.id });
    } else if (q.bloom === 'daisy') {
      flower(add, s.bx, s.by, z * 1.25, 6, season === 'autumn' ? 'apricot' : 'accent', rd, 'butter');
    } else {
      const ball = add({ name: 'Puffball', type: 'path', pts: unionPts([{ x: s.bx - z * 0.55, y: s.by, r: z * 0.85 }, { x: s.bx + z * 0.55, y: s.by, r: z * 0.85 }, { x: s.bx, y: s.by - z * 0.7, r: z * 0.9 }], 24), ramp, tone, shade: 0.55, rim: 0.45, gloss: 0.25, texture: 'speckle', seed: rd.int(1, 99), cast: 0.35 });
      add({ name: 'Puff shine', type: 'ellipse', e: { cx: s.bx - z * 0.4, cy: s.by - z * 0.75, rx: z * 0.45, ry: z * 0.32, a: -20 }, ramp, tone: tone - 0.7, shade: 0, flat: true, outline: false, alpha: 0.6, clip: ball.id, blur: 0.4 });
    }
  }
  if (season === 'autumn') add({ name: 'Fallen leaf', type: 'path', pts: leafPts(W * 0.55, -0.6, H * 0.36, H * 0.12, -8, 0.4), ramp: 'apricot', tone: 1.5, shade: 0.4, rim: 0.3 });
  return data;
}

// ---------- round bushes ----------
function bushMake(q, r, { season = 'all' }) {
  const rd = rngOf(q._deco ?? 23);
  const leaf = pick(season, { autumn: 'apricot', winter: 'mint' }, q.leaf);
  const { data, add } = bench({ name: 'Round bush', cat: 'Plants', rests: 'floor', layer: 'mid', main: leaf, accent: q.flower, light: -112 });
  const W = q.w;
  const H = W * q.tall;
  const n = Math.round(q.lumps);
  const circles = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const mid = 1 - Math.abs(t - 0.5) * 1.3;
    const rad = (W / n) * r.range(0.8, 1.15) * (0.8 + mid * 0.6);
    circles.push({ x: -W / 2 + rad * 0.6 + t * (W - rad * 1.2), y: -rad * 0.9 - mid * H * 0.4 + r.range(-1.5, 1.5), r: rad });
  }
  // (a dome of leaf clumps: their tops, then down the sides to a flat foot on the ground, never caved in below)
  const dome = (cs) => {
    const x0 = Math.min(...cs.map((c) => c.x - c.r));
    const x1 = Math.max(...cs.map((c) => c.x + c.r));
    const top = (x) => {
      let y = null;
      for (const c of cs) if (Math.abs(x - c.x) < c.r) y = Math.min(y ?? 0, c.y - Math.sqrt(c.r * c.r - (x - c.x) ** 2));
      return y;
    };
    const L = cs.reduce((a, c) => (c.x - c.r < a.x - a.r ? c : a));
    const R = cs.reduce((a, c) => (c.x + c.r > a.x + a.r ? c : a));
    const pts = [[x0 + 1.4, 0], [x0 + 0.2, Math.min(-1, L.y * 0.45)]];
    for (let x = x0 + 0.8; x <= x1 - 0.8; x += 1.8) {
      const y = top(x);
      if (y != null) pts.push([x, Math.min(-1, y)]);
    }
    pts.push([x1 - 0.2, Math.min(-1, R.y * 0.45)], [x1 - 1.4, 0]);
    return pts;
  };
  const back = add({ name: 'Back leaves', type: 'path', pts: dome(circles.map((c) => ({ ...c, r: c.r * 0.96, y: c.y + 0.5 }))), ramp: 'main', tone: season === 'winter' ? 2.4 : 2, shade: 0.4, outline: true, texture: 'leaves', seed: r.int(1, 99) });
  // (round leaf clumps over it, the higher ones first, each lit on its upper left: they make the bush's soft bumpy
  // outline; only the ground cuts them, so it stands flat)
  const cx0 = Math.min(...circles.map((c) => c.x - c.r * 1.02)) - 0.5;
  const cx1 = Math.max(...circles.map((c) => c.x + c.r * 1.02)) + 0.5;
  const cy0 = Math.min(...circles.map((c) => c.y - c.r * 0.95)) - 0.5;
  const ground = add({ name: 'Ground line (cuts the clumps)', type: 'path', soft: false, pts: [[cx0, 0], [cx0, cy0], [cx1, cy0], [cx1, 0]], hidden: true });
  const front = back;
  const order = [...circles].sort((a, b) => a.y - b.y);
  for (const [i, c] of order.entries()) {
    add({ name: 'Leaf clump', type: 'ellipse', e: { cx: c.x, cy: c.y, rx: c.r * 1.02, ry: c.r * 0.95 }, ramp: 'main', tone: (season === 'winter' ? 1.5 : 0.95) + (i % 2) * 0.18, shade: 0.55, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: i ? 0.22 : 0, clip: ground.id });
  }
  add({ name: 'Shade inside', type: 'ellipse', e: { cx: W * 0.06, cy: -H * 0.18, rx: W * 0.42, ry: H * 0.22 }, ramp: 'main', tone: 2.7, shade: 0, flat: true, outline: false, alpha: 0.4, clip: front.id, blur: 1.6 });
  data.contact = { w: W * 1.05, a: 0.3 };
  const top = (x) => {
    let y = 0;
    for (const c of circles) if (Math.abs(x - c.x) < c.r) y = Math.min(y, c.y - Math.sqrt(c.r * c.r - (x - c.x) ** 2));
    return y;
  };
  if (season === 'winter') {
    const pts = [];
    for (let x = -W / 2 - 1; x <= W / 2 + 1; x += 2.5) pts.push([x, top(x) - 1.6]);
    for (let x = W / 2 + 1; x >= -W / 2 - 1; x -= 2.5) pts.push([x, top(x) + 3.2 + Math.sin(x * 0.7) * 1.1]);
    add({ name: 'Snow cap', type: 'path', pts, ramp: 'cream', tone: 0.15, shade: 0.35, rim: 0.5, cast: 0.3 });
  } else if (season !== 'autumn' && q.flowers > 0) {
    const k = Math.round(q.flowers) + (season === 'spring' ? 2 : 0);
    for (let i = 0; i < k; i++) {
      const x = rd.range(-W * 0.36, W * 0.36);
      flower(add, x, top(x) + rd.range(3, H * 0.4), rd.range(2.1, 2.7), 5, season === 'spring' ? 'petal' : 'accent', rd, 'butter');
    }
  } else if (season === 'autumn') {
    for (const sx of [-1, 1]) add({ name: 'Fallen leaf', type: 'path', pts: leafPts(sx * (W / 2 + rd.range(1, 4)), -0.5, W * 0.16, W * 0.06, sx < 0 ? 170 : 8, 0.4), ramp: 'apricot', tone: 1.4, shade: 0.4, rim: 0.3 });
  }
  void back;
  return data;
}

// ---------- hanging lanterns ----------
function lanternMake(q, r, { time = 'day' }) {
  const lit = time === 'night';
  const { data, add } = bench({ name: lit ? 'Lantern (lit)' : 'Lantern', cat: 'Light', rests: 'hang', layer: 'mid', main: q.metal, accent: q.glass, light: -100 });
  const c = q.chain;
  const H = q.h;
  const W = H * q.w;
  add({ name: 'Hook ring', type: 'ellipse', e: { cx: 0, cy: 1.2, rx: 1.5, ry: 1.5 }, ramp: 'main', tone: 1.6, shade: 0.4, rim: 0.4 });
  add({ name: 'Chain', type: 'line', pts: [[0, 2.4], [0, c]], ramp: 'main', tone: 2.3, w: 1.1 });
  for (let y = 4; y < c - 1; y += 3) add({ name: 'Link', type: 'ellipse', e: { cx: 0, cy: y, rx: 0.9, ry: 1.3 }, ramp: 'main', tone: 1.4, shade: 0.4, outline: false });
  const top = c + 4;
  const bot = c + H;
  const mid = (top + bot) / 2;
  let glass;
  if (q.shape === 'round') glass = add({ name: 'Glass', type: 'ellipse', e: { cx: 0, cy: mid, rx: W / 2, ry: (bot - top) / 2 }, ramp: 'accent', tone: lit ? 0.05 : 0.35, shade: lit ? 0.15 : 0.3, gloss: 0.5, rim: 0.3 });
  else if (q.shape === 'tall') glass = add({ name: 'Glass', type: 'path', pts: [[0, top], [-W * 0.42, top], [-W / 2, top + 2.5], [-W / 2, bot - 2.5], [-W * 0.42, bot], [0, bot]], mirror: true, ramp: 'accent', tone: lit ? 0.05 : 0.35, shade: lit ? 0.15 : 0.3, gloss: 0.5, rim: 0.3 });
  else glass = add({ name: 'Glass', type: 'path', pts: [[0, top], [-W * 0.3, top + 1], [-W / 2, bot - 3], [-W * 0.46, bot], [0, bot]], mirror: true, ramp: 'accent', tone: lit ? 0.05 : 0.35, shade: lit ? 0.15 : 0.3, gloss: 0.5, rim: 0.3 });
  add({ name: 'Inner light', type: 'ellipse', e: { cx: 0, cy: mid + 1, rx: W * 0.32, ry: (bot - top) * 0.36 }, ramp: 'butter', tone: 0, flat: true, shade: 0, outline: false, alpha: lit ? 0.95 : 0.55, blur: 2.2, clip: glass.id });
  add({ name: 'Flame', type: 'path', pts: [[0, mid - (lit ? 4.6 : 3.4)], [-1.9, mid + 0.6], [0, mid + 2.6], [1.9, mid + 0.6]], color: '#fffbe6', shade: 0, outline: false, gloss: 0.5, clip: glass.id });
  for (let i = 0; i < Math.round(q.bars); i++) {
    const x = -W / 2 + (W * (i + 1)) / (Math.round(q.bars) + 1);
    add({ name: 'Frame bar', type: 'line', pts: [[x, top], [x * 1.08, mid], [x, bot]], ramp: 'main', tone: 2.2, w: 1, clip: glass.id });
  }
  add({ name: 'Cap', type: 'path', pts: [[0, c - 0.5], [-W * 0.22, c + 0.4], [-W / 2 - 1.6, top + 0.8], [0, top + 1.4]], mirror: true, ramp: 'main', tone: 1, shade: 0.6, rim: 0.5, gloss: 0.3, cast: 0.4 });
  add({ name: 'Base', type: 'path', pts: [[0, bot - 1.2], [-W / 2 - 0.6, bot - 1], [-W * 0.36, bot + 2.4], [0, bot + 2.8]], mirror: true, ramp: 'main', tone: 1.2, shade: 0.5, rim: 0.35, cast: 0.35 });
  add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: bot + 3.8, rx: 1.4, ry: 1.3 }, ramp: 'main', tone: 1, gloss: 0.4 });
  data.glow = [{ x: 0, y: Math.round(mid), r: lit ? 70 : 48, c: '#ffc878', k: lit ? 0.5 : 0.26, flicker: 0.18 }];
  return data;
}

// ---------- garden benches ----------
function benchMake(q, r) {
  const { data, add } = bench({ name: q.cushion ? 'Cushioned bench' : 'Garden bench', cat: 'Furniture', rests: 'floor', layer: 'mid', main: q.wood, accent: q.cloth, light: -112 });
  const W = q.w;
  const seat = -q.seat;
  const backTop = -q.h;
  const lx = W / 2 - 5;
  add({ name: 'Back post', type: 'path', soft: false, pts: [[-W / 2 + 3, seat], [-W / 2 + 3, backTop + 1], [-W / 2 + 6, backTop], [-W / 2 + 6, seat]], mirror: true, ramp: 'main', tone: 1.6, shade: 0.5, rim: 0.3, texture: 'grain', seed: r.int(1, 99) });
  add({ name: 'Post cap', type: 'ellipse', e: { cx: -W / 2 + 4.5, cy: backTop - 0.6, rx: 2.3, ry: 1.5 }, mirror: true, ramp: 'main', tone: 1.1, shade: 0.4, rim: 0.4, gloss: 0.2 });
  // (the back: a rounded top rail over the slats)
  add({ name: 'Top rail', type: 'path', pts: [[-W / 2 + 2, backTop + 3.4], [-W / 2 + 3, backTop + 0.4], [0, backTop - 1.2], [W / 2 - 3, backTop + 0.4], [W / 2 - 2, backTop + 3.4], [0, backTop + 2.2]], sharp: [0, 4], ramp: 'main', tone: 0.85, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.35 });
  const n = Math.round(q.slats);
  const span = seat - 4 - (backTop + 4.5);
  for (let i = 0; i < n; i++) {
    const y0 = backTop + 4.5 + (span * i) / n;
    const hh = (span / n) * 0.62;
    add({ name: 'Back slat', type: 'path', pts: [[-W / 2 + 2, y0], [W / 2 - 2, y0], [W / 2 - 2, y0 + hh], [-W / 2 + 2, y0 + hh]], soft: false, ramp: 'main', tone: 0.95 + i * 0.12, shade: 0.5, rim: 0.35, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  }
  add({ name: 'Leg', type: 'path', soft: false, pts: [[-lx - 1.6, 0], [-lx - 1.6, seat], [-lx + 1.6, seat], [-lx + 1.6, 0]], mirror: true, ramp: 'main', tone: 1.7, shade: 0.5, rim: 0.25 });
  add({ name: 'Foot', type: 'ellipse', e: { cx: -lx, cy: -0.3, rx: 2.5, ry: 1.2 }, mirror: true, ramp: 'main', tone: 2, shade: 0.3 });
  if (q.legs === 'curly') add({ name: 'Leg curl', type: 'line', pts: [[-lx + 1.4, seat + 3], [-lx + 4.5, seat + 4.5], [-lx + 5, seat + 1.2]], mirror: true, ramp: 'main', tone: 1.9, w: 1.2 });
  add({ name: 'Apron', type: 'path', soft: false, pts: [[-W / 2 + 3, seat + 0.2], [W / 2 - 3, seat + 0.2], [W / 2 - 3.5, seat + 2.6], [-W / 2 + 3.5, seat + 2.6]], ramp: 'main', tone: 1.5, shade: 0.4, texture: 'grain', seed: r.int(1, 99) });
  const seatS = add({ name: 'Seat', type: 'path', pts: [[-W / 2, seat - 3.4], [W / 2, seat - 3.4], [W / 2 + 0.6, seat - 1.6], [W / 2, seat + 0.4], [-W / 2, seat + 0.4], [-W / 2 - 0.6, seat - 1.6]], sharp: [0, 1, 3, 4], ramp: 'main', tone: 0.8, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
  add({ name: 'Seat edge', type: 'line', pts: [[-W / 2 + 1, seat - 0.9], [W / 2 - 1, seat - 0.9]], ramp: 'main', tone: 2.4, w: 0.7, clip: seatS.id });
  if (q.arms) add({ name: 'Arm', type: 'line', pts: [[-W / 2 + 4.5, seat - 10], [-W / 2 + 0.5, seat - 10.6], [-W / 2 - 1.8, seat - 7.5], [-W / 2 - 0.6, seat - 3.6]], mirror: true, ramp: 'main', tone: 1.3, w: 2.2 });
  if (q.cushion) {
    add({ name: 'Cushion', type: 'path', pts: [[-W / 2 + 3, seat - 3.2], [-W / 2 + 4, seat - 6.4], [0, seat - 7.2], [W / 2 - 4, seat - 6.4], [W / 2 - 3, seat - 3.2]], ramp: 'accent', tone: 0.8, shade: 0.55, rim: 0.4, texture: 'folds', seed: r.int(1, 99), cast: 0.4 });
    add({ name: 'Cushion button', type: 'ellipse', e: { cx: 0, cy: seat - 5.3, rx: 1.1, ry: 0.9 }, ramp: 'accent', tone: 1.8, shade: 0.3, gloss: 0.5, outline: false });
    add({ name: 'Tie', type: 'path', pts: [[-W * 0.22, seat - 6.6], [-W * 0.22 - 2.2, seat - 8], [-W * 0.22 - 1.4, seat - 5.4]], ramp: 'accent', tone: 1.4, shade: 0.4, outline: false, mirror: true });
  }
  data.contact = { w: W * 1.06, a: 0.32 };
  return data;
}

// ---------- hanging signs ----------
function signMake(q, r) {
  const { data, add } = bench({ name: `${{ heart: 'Heart', round: 'Round', cloud: 'Cloud' }[q.board]} sign`, cat: 'Signs', rests: 'hang', layer: 'mid', main: q.wood, accent: q.paint, light: -105 });
  const c = q.chain;
  const W = q.w;
  const H = W * 0.78;
  add({ name: 'Hook', type: 'ellipse', e: { cx: 0, cy: 1.2, rx: 1.6, ry: 1.5 }, ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.4 });
  add({ name: 'Chains', type: 'line', pts: [[0, 2.4], [-W * 0.28, c + 2]], mirror: true, ramp: 'iron', tone: 2.1, w: 0.9 });
  for (const t of [0.35, 0.7]) add({ name: 'Chain link', type: 'ellipse', e: { cx: -W * 0.28 * t, cy: 2.4 + (c - 0.4) * t, rx: 0.8, ry: 1.1, a: 20 }, mirror: true, ramp: 'iron', tone: 1.4, shade: 0.3, outline: false });
  // (the board: its trim first, its painted face inset)
  const cy = c + H / 2;
  const shrink = (pts, k) => pts.map(([x, y]) => [x * k, cy + (y - cy) * k + 0.4]);
  let outline;
  if (q.board === 'heart') outline = { type: 'path', pts: [[0, c + H], [-W * 0.3, c + H * 0.62], [-W / 2, c + H * 0.28], [-W * 0.44, c + 0.6], [-W * 0.22, c - 0.6], [0, c + 3]], sharp: [0, 5], mirror: true };
  else if (q.board === 'round') outline = { type: 'ellipse', e: { cx: 0, cy, rx: W / 2, ry: H / 2 } };
  else outline = { type: 'path', pts: unionPts([{ x: -W * 0.28, y: c + H * 0.56, r: W * 0.26 }, { x: 0, y: c + H * 0.4, r: W * 0.3 }, { x: W * 0.28, y: c + H * 0.56, r: W * 0.26 }], 36, c + H * 0.86) };
  const board = add({ name: 'Board', ...outline, ramp: 'main', tone: 1.25, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
  const face = add(outline.type === 'ellipse'
    ? { name: 'Painted face', type: 'ellipse', e: { cx: 0, cy: cy + 0.3, rx: W / 2 - 2.2, ry: H / 2 - 2.2 }, ramp: 'main', tone: 0.6, shade: 0.4, gloss: 0.25, outline: false, clip: board.id }
    : { name: 'Painted face', ...outline, pts: shrink(outline.pts, 0.8), ramp: 'main', tone: 0.6, shade: 0.4, gloss: 0.25, outline: false, clip: board.id });
  const my = c + H * (q.board === 'heart' ? 0.4 : 0.52);
  for (const side of [-1, 1]) add({ name: 'Leaf', type: 'path', pts: leafPts(side * W * 0.05, my + W * 0.08, W * 0.2, W * 0.07, side < 0 ? 160 : 20, 0.4), ramp: 'mint', tone: 1, shade: 0.4, rim: 0.3, clip: face.id });
  if (q.mark === 'flower') flower(add, 0, my, W * 0.15, 5, 'accent', r, 'butter');
  else add({ name: 'Painted heart', type: 'path', pts: [[0, my + W * 0.15], [-W * 0.1, my + W * 0.04], [-W * 0.15, my - W * 0.05], [-W * 0.08, my - W * 0.11], [0, my - W * 0.05]], sharp: [0, 4], mirror: true, ramp: 'accent', tone: 0.9, shade: 0.4, rim: 0.3, gloss: 0.3, clip: board.id });
  // (a little bow where the chains meet the board's top)
  add({ name: 'Bow loop', type: 'path', pts: [[0, c + 1.6], [-2.8, c - 0.6], [-3.4, c + 1.8], [-1.2, c + 2.6]], mirror: true, ramp: 'accent', tone: 1, shade: 0.4, rim: 0.3, cast: 0.3 });
  add({ name: 'Bow knot', type: 'ellipse', e: { cx: 0, cy: c + 1.8, rx: 1.1, ry: 1 }, ramp: 'accent', tone: 1.3, shade: 0.3, gloss: 0.4 });
  // (no nails: a pair of dots on a round board reads as eyes)
  return data;
}

// ---------- pinwheels ----------
function pinMake(q, r) {
  const { data, add } = bench({ name: 'Pinwheel', cat: 'Toys', rests: 'floor', layer: 'mid', main: q.c1, accent: q.c2, light: -110 });
  const L = q.len;
  const stick = add({ name: 'Stick', type: 'path', soft: false, pts: [[-0.9, 0], [-0.9, -L], [0.9, -L], [0.9, 0]], ramp: 'timber', tone: 1, shade: 0.5, rim: 0.4 });
  add({ name: 'Stick shine', type: 'line', pts: [[-0.3, -1], [-0.3, -L + 1]], color: 'rgba(255,255,255,0.45)', w: 0.5, clip: stick.id });
  add({ name: 'Ribbon', type: 'path', pts: [[0.8, -L * 0.62], [5.5, -L * 0.6], [4, -L * 0.5], [6, -L * 0.42], [0.8, -L * 0.52]], ramp: 'accent', tone: 1, shade: 0.4, rim: 0.3, cast: 0.3 });
  add({ name: 'Ribbon tie', type: 'ellipse', e: { cx: 0.6, cy: -L * 0.57, rx: 1.3, ry: 1.1 }, ramp: 'accent', tone: 1.4, shade: 0.3 });
  add({ name: 'Bead', type: 'ellipse', e: { cx: 0, cy: -L + 3.2, rx: 1.4, ry: 1.3 }, ramp: 'butter', tone: 1, gloss: 0.5 });
  const R = q.r;
  const parts = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * 90 + q.turn) * DEG;
    const b = a + 62 * DEG;
    const blade = add({ name: 'Blade', type: 'path', pts: [[0, -L], [Math.cos(a) * R, -L + Math.sin(a) * R], [Math.cos(a + 22 * DEG) * R * 0.92, -L + Math.sin(a + 22 * DEG) * R * 0.92], [Math.cos(b) * R * 0.5, -L + Math.sin(b) * R * 0.5]], sharp: [0, 1], ramp: i % 2 ? 'accent' : 'main', tone: 0.85, shade: 0.55, rim: 0.4, gloss: 0.2, cast: 0.35 });
    // (its fold: the lit inside of the curl)
    const fold = add({ name: 'Blade fold', type: 'path', pts: [[0, -L], [Math.cos(a + 22 * DEG) * R * 0.86, -L + Math.sin(a + 22 * DEG) * R * 0.86], [Math.cos(b) * R * 0.48, -L + Math.sin(b) * R * 0.48]], ramp: i % 2 ? 'accent' : 'main', tone: 0.35, shade: 0.2, outline: false, clip: blade.id });
    parts.push(blade.id, fold.id);
  }
  const hub = add({ name: 'Hub', type: 'ellipse', e: { cx: 0, cy: -L, rx: 1.9, ry: 1.9 }, ramp: 'butter', tone: 0.8, shade: 0.3, gloss: 0.6, cast: 0.4 });
  parts.push(hub.id);
  data.contact = { w: 10, a: 0.28 };
  data.moves = { kind: 'spin', pivot: [0, -L], parts, speed: q.speed };
  return data;
}

// ---------- rolling hills (a background set) ----------
// Layers are tiles `w` wide that repeat (their outlines meet at both ends); shapes stand on the layer's baseline
// (y 0, at `y` down the 360-tall view), and reach well below it so nothing shows under a hill.
const SKY = {
  dawn: { stops: ['#8c90d4', '#f2b4cc', '#ffe2c4'], sun: '#ffd6b0' },
  day: { stops: ['#8ccaf4', '#c4e8fb', '#fff6e2'], sun: '#fffbe6' },
  golden: { stops: ['#e8a2a0', '#ffcc9e', '#fff0c8'], sun: '#ffdc8a' },
  dusk: { stops: ['#5c4a9c', '#c47aaa', '#ffb890'], sun: '#ffb890' },
  night: { stops: ['#1e1c46', '#383274', '#6c5aa0'], moon: '#fff6e0', stars: true },
};
function ridge(r, w, amp, ks) {
  const ph = ks.map(() => r() * TAU);
  const as = ks.map(() => r.range(0.4, 1));
  const tot = as.reduce((a, b) => a + b, 0);
  return (x) => (-amp * ks.reduce((s, k, i) => s + as[i] * (0.5 + 0.5 * Math.sin((TAU * k * x) / w + ph[i])), 0)) / tot;
}
function hillsMake(q, r) {
  const layer = (id, name, o) => {
    const { data, add } = bench({ name, main: o.main, accent: o.accent, light: -110 });
    return { id, name, depth: o.depth, scroll: o.scroll, y: o.y, w: o.w, haze: o.haze, main: o.main, accent: o.accent, shapes: data.shapes, _add: add };
  };
  const strip = (f, w, step, bottom) => {
    const pts = [];
    for (let x = 0; x <= w + 0.01; x += step) pts.push([r1(x), r1(f(x))]);
    pts.push([w, bottom], [0, bottom]);
    return pts;
  };
  // far: pale soft hills
  const far = layer('far', 'Far hills', { depth: 0.15, scroll: 0.15, y: 232, w: 640, haze: 0.55, main: 'pebble' });
  const fr = ridge(r, 640, 52, [1, 2, 3]);
  far._add({ name: 'Far hills', type: 'path', pts: strip((x) => fr(x) - 6, 640, 16, 140), ramp: 'main', tone: 0.55, shade: 0.2, rim: 0.2, outline: false });
  // middle: hills with trees (and a cottage)
  const mid = layer('mid', 'Hills with trees', { depth: 0.45, scroll: 0.35, y: 276, w: 560, haze: 0.28, main: 'mint', accent: 'timber' });
  const mr = ridge(r, 560, 34, [1, 2]);
  mid._add({ name: 'Hills', type: 'path', pts: strip(mr, 560, 14, 110), ramp: 'main', tone: 0.9, shade: 0.35, rim: 0.3, texture: 'leaves', seed: r.int(1, 99) });
  const lights = { dusk: [], night: [] };
  const trees = Math.round(q.trees);
  for (let i = 0; i < trees; i++) {
    const x = ((i + r.range(0.15, 0.85)) / trees) * 560;
    const gy = mr(x) + 3;
    const s = r.range(1.05, 1.5);
    if (q.kind === 'pine') {
      mid._add({ name: 'Trunk', type: 'path', soft: false, pts: [[x - 1.6 * s, gy], [x - 1.2 * s, gy - 8 * s], [x + 1.2 * s, gy - 8 * s], [x + 1.6 * s, gy]], ramp: 'accent', tone: 1.8, shade: 0.4 });
      mid._add({ name: 'Pine', type: 'path', pts: [[x, gy - 34 * s], [x - 7 * s, gy - 18 * s], [x - 4 * s, gy - 19 * s], [x - 10 * s, gy - 6 * s], [x + 10 * s, gy - 6 * s], [x + 4 * s, gy - 19 * s], [x + 7 * s, gy - 18 * s]], sharp: [0], ramp: 'leaf', tone: 1.3, shade: 0.5, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
    } else {
      mid._add({ name: 'Trunk', type: 'path', soft: false, pts: [[x - 1.5 * s, gy], [x - 1.1 * s, gy - 10 * s], [x + 1.1 * s, gy - 10 * s], [x + 1.5 * s, gy]], ramp: 'accent', tone: 1.8, shade: 0.4 });
      mid._add({ name: 'Tree', type: 'path', pts: unionPts([{ x: x - 5 * s, y: gy - 14 * s, r: 6 * s }, { x: x + 5 * s, y: gy - 14 * s, r: 6 * s }, { x, y: gy - 20 * s, r: 7.5 * s }], 30), ramp: 'leaf', tone: 1, shade: 0.5, rim: 0.45, texture: 'leaves', seed: r.int(1, 99) });
    }
  }
  if (q.cottage) {
    const x = r.range(120, 440);
    const gy = mr(x) + 4;
    mid._add({ name: 'Cottage', type: 'path', soft: false, pts: [[x - 11, gy], [x - 11, gy - 13], [x + 11, gy - 13], [x + 11, gy]], ramp: 'cream', tone: 0.6, shade: 0.4, rim: 0.3 });
    mid._add({ name: 'Roof', type: 'path', pts: [[x - 14, gy - 12], [x, gy - 25], [x + 14, gy - 12]], sharp: [0, 1, 2], ramp: 'petal', tone: 1.1, shade: 0.5, rim: 0.4, texture: 'tiles', seed: r.int(1, 99) });
    mid._add({ name: 'Window', type: 'path', soft: false, pts: [[x - 6.5, gy - 9.5], [x - 2.5, gy - 9.5], [x - 2.5, gy - 5], [x - 6.5, gy - 5]], ramp: 'butter', tone: 0.6, shade: 0, flat: true, outline: false });
    mid._add({ name: 'Door', type: 'path', pts: [[x + 2.5, gy], [x + 2.5, gy - 7], [x + 5, gy - 8.4], [x + 7.5, gy - 7], [x + 7.5, gy]], sharp: [0, 4], ramp: 'accent', tone: 1.4, shade: 0.4 });
    lights.dusk.push({ layer: 'mid', x: r1(x - 4.5), y: r1(gy - 7.2), r: 18, c: '#ffd890', k: 0.35 });
    lights.night.push({ layer: 'mid', x: r1(x - 4.5), y: r1(gy - 7.2), r: 26, c: '#ffd890', k: 0.6 });
  }
  // near: a hedge with flowers
  const near = layer('near', 'Hedge', { depth: 0.75, scroll: 0.7, y: 322, w: 480, haze: 0.08, main: 'mint', accent: 'petal' });
  const blobs = [];
  for (let x = -6; x < 486; x += r.range(14, 22)) blobs.push({ x, y: -r.range(6, 13), r: r.range(9, 14) });
  const hedge = [];
  for (let x = 0; x <= 480.01; x += 6) {
    let y = 0;
    for (const b of blobs) for (const off of [-480, 0, 480]) if (Math.abs(x - b.x - off) < b.r) y = Math.min(y, b.y - Math.sqrt(b.r * b.r - (x - b.x - off) ** 2));
    hedge.push([r1(x), r1(y)]);
  }
  hedge[hedge.length - 1][1] = hedge[0][1];
  near._add({ name: 'Hedge', type: 'path', soft: false, pts: [...hedge, [480, 60], [0, 60]], ramp: 'main', tone: 1.15, shade: 0.5, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
  for (let i = 0, n = Math.round(q.flowers); i < n; i++) {
    const x = ((i + r.range(0.2, 0.8)) / n) * 480;
    const fy = -r.range(4, 12);
    near._add({ name: 'Flower', type: 'ellipse', e: { cx: x, cy: fy, rx: 2.6, ry: 2.4 }, ramp: 'accent', tone: 0.8, shade: 0.35, rim: 0.4, gloss: 0.3 });
    near._add({ name: 'Flower heart', type: 'ellipse', e: { cx: x, cy: fy, rx: 0.9, ry: 0.9 }, ramp: 'butter', tone: 0.8, shade: 0, outline: false });
  }
  // the foreground: leafy fronds rising from the bottom corners of the view (dark, framing the play)
  const fg = layer('fronds', 'Leafy fronds', { depth: 1, scroll: 1.35, y: 360, w: 720, main: 'mint' });
  for (const cx of [r.range(20, 80), r.range(380, 460)]) {
    for (let k = 0; k < 5; k++) {
      const a = -90 + (k - 2) * r.range(16, 22);
      fg._add({ name: 'Frond', type: 'path', pts: leafPts(cx + (k - 2) * 6, 6, r.range(52, 78), r.range(8, 11), a, 0.8), ramp: 'main', tone: 2.6, shade: 0.4, rim: 0.2 });
    }
  }
  const clean = ({ _add, ...l }) => (void _add, l);
  const seasons = {
    spring: { layers: { mid: { ramps: { leaf: 'petal' } } } },
    autumn: { layers: { mid: { ramps: { leaf: 'apricot', mint: 'apricot' } }, near: { ramps: { mint: 'apricot' } }, fronds: { ramps: { mint: 'apricot' } } } },
    winter: { layers: { far: { ramps: { pebble: 'cream' } }, mid: { ramps: { mint: 'cream', leaf: 'mint' } }, near: { ramps: { mint: 'cream', petal: 'petal' } } }, sky: { day: { stops: ['#a8c8ec', '#d8e8f8', '#f6f8ff'], sun: '#ffffff' } } },
  };
  return {
    name: `${q.kind === 'pine' ? 'Pine' : 'Round-tree'} hills${q.cottage ? ' with a cottage' : ''}`,
    theme: THEME,
    tags: ['outdoor', 'hills', 'trees', ...(q.cottage ? ['cottage'] : [])],
    sky: SKY,
    layers: [far, mid, near].map(clean),
    fog: [{ between: ['far', 'mid'], colour: '#fff4f0', alpha: 0.22 }],
    foreground: [clean(fg)],
    lights,
    seasons,
  };
}

// ---------- the families ----------
const family = (o) => ({
  kind: 'prop',
  ...o,
  // (a draft: its settings from the seed unless given, drawn; the same seed and settings, the same item)
  draft(seed, params = null, opts = {}) {
    const q = { ...(params ?? paramsOf(o.spec, rngOf(seed))) };
    const id = `${o.id}_${seed}`;
    const made = o.make({ ...q, _deco: seed * 7 + 3 }, rngOf(seed * 13 + 1), opts);
    if (o.kind === 'background') return { id, ...made, family: o.id, seed, params: q };
    const extra = { tags: o.tags(q), season: opts.season ?? 'all', family: o.id, seed, params: q };
    if (opts.season && opts.season !== 'all') extra.variantOf = id;
    if (opts.time === 'night') Object.assign(extra, { time: 'night', variantOf: id });
    const out = finish({ id: opts.season && opts.season !== 'all' ? `${id}_${opts.season}` : opts.time === 'night' ? `${id}_night` : id, ...made }, extra);
    if (o.moves && !out.moves) out.moves = o.moves(q);
    return out;
  },
});

export const FAMILIES = [
  family({
    id: 'pot',
    name: 'Flower pot',
    seasons: ['spring', 'autumn', 'winter'],
    spec: { h: [13, 19], w: [0.95, 1.25], flare: [0.04, 0.2], blooms: [3, 5], leaves: [2, 4], bloom: ['tulip', 'daisy', 'puff'], size: [2.6, 3.4], pot: ['timber', 'apricot', 'petal', 'pebble'], flower: ['petal', 'apricot', 'butter', 'lavender', 'cream'], band: [true, false] },
    tags: (q) => ['plant', 'flowers', 'pot', 'garden', 'breakable', q.bloom],
    moves: () => ({ kind: 'breakable', breakAt: 60 }),
    make: potMake,
  }),
  family({
    id: 'bush',
    name: 'Round bush',
    seasons: ['spring', 'autumn', 'winter'],
    spec: { w: [24, 38], tall: [0.62, 0.9], lumps: [4, 7], flowers: [0, 4], leaf: ['mint', 'leaf', 'sage'], flower: ['petal', 'butter', 'lavender', 'cream'] },
    tags: () => ['plant', 'bush', 'garden', 'outdoor'],
    moves: () => ({ kind: 'bend', amount: 0.3, period: 1.9 }),
    make: bushMake,
  }),
  family({
    id: 'lantern',
    name: 'Hanging lantern',
    night: true,
    spec: { h: [16, 22], w: [0.62, 0.82], chain: [8, 16], bars: [1, 3], shape: ['round', 'tall', 'bell'], metal: ['brass', 'iron', 'timber'], glass: ['butter', 'apricot', 'petal', 'cream'] },
    tags: () => ['light', 'lantern', 'hanging', 'glow'],
    moves: (q) => ({ kind: 'pendulum', pivot: [0, 0], period: Math.round((1.1 + q.chain * 0.03) * 100) / 100 }),
    make: lanternMake,
  }),
  family({
    id: 'bench',
    name: 'Garden bench',
    spec: { w: [40, 56], seat: [10, 13], h: [22, 28], slats: [2, 3], legs: ['straight', 'curly'], arms: [true, false], cushion: [true, false], wood: ['timber', 'oak', 'walnut', 'petal'], cloth: ['petal', 'mint', 'butter', 'lavender'] },
    tags: (q) => ['furniture', 'bench', 'sit', 'wood', 'garden', ...(q.cushion ? ['cushion'] : [])],
    make: benchMake,
  }),
  family({
    id: 'sign',
    name: 'Hanging sign',
    spec: { w: [18, 26], chain: [7, 12], board: ['heart', 'round', 'cloud'], mark: ['flower', 'heart'], wood: ['timber', 'oak', 'cream'], paint: ['petal', 'mint', 'butter', 'apricot'] },
    tags: (q) => ['sign', 'hanging', 'wood', q.board],
    moves: () => ({ kind: 'pendulum', pivot: [0, 0], period: 1.25 }),
    make: signMake,
  }),
  family({
    id: 'pinwheel',
    name: 'Pinwheel',
    spec: { len: [28, 38], r: [7, 10], turn: [0, 90], speed: [2, 5], c1: ['petal', 'butter', 'mint', 'lavender'], c2: ['cream', 'apricot', 'petal', 'sky'] },
    tags: () => ['toy', 'pinwheel', 'garden', 'wind'],
    make: pinMake,
  }),
  family({
    id: 'hills',
    name: 'Rolling hills',
    kind: 'background',
    spec: { kind: ['round', 'pine'], trees: [5, 9], cottage: [true, false], flowers: [8, 14] },
    make: (q, r) => hillsMake(q, r),
  }),
];
