// Sushi bar (docs/library.md, pack 14 "Food and treats"): conveyor belt, wood counter, tea. The theme's generators:
// its props in families (nigiri, maki rolls, stacks of coloured plates, the conveyor belt, the counter with its fish
// case, tea, soy and ginger, the sushi boat, lanterns, noren, the rice tub, a carved fish sign, a bamboo planter,
// stools, the chef's board), its background sets (round the conveyor belt, the harbour front, the counter with its
// little garden) and its effects. Drawn with the food pack's kit (../diner/kit.js). Pure functions of their seed.
import { family, DEG, rect, rrect, archTop, arc, vessel, domePts, bowlPts, scallops, drips, tube, sag, starPts, sparklePts, heartPts, ringLine, wavy, MAT, box, oval, line, shape, hard, shine, softShadow, words, mixHex, bowl, stool, paperLantern, crate, moved, copyShapes, layerBench, unionPts, lumpPts, leafPts, paletteFrom, seeded } from '../diner/kit.js';
import { skySet, bgSet, bgFamily, fxOf, layerOf, lampsBy, lightsOf, clouds, hills, skyline, street, lampPost, windowWall, pendant, floorShade, spots, roundTree, waveTop, lineOf } from '../diner/scenery.js';

const T = 'sushi_bar';
const fam = (id, name, cat, tags, draw, o) => family(T, id, name, cat, tags, draw, o);

// Rice cream, tuna red, a green-tea green (the keys), soft salmon, nori, pale cedar, egg yellow, a blue glaze.
export const BASES = {
  rice: { c: '#f4ecdc', light: true, s: 0.5 },
  tuna: '#e8504a',
  salmon: '#ff9a72',
  sencha: '#4a8a6a',
  nori: { c: '#34466a', s: 0.3, l: 0.42 },
  cedar: { c: '#d8b890', s: 0.38 },
  tamago: '#f6d04e',
  glaze: '#6a9cc8',
  chrome: { c: '#c4cce0', light: true, s: 0.22 },
};
export const PALETTE = paletteFrom(BASES);
const PLATES = ['glaze', 'tamago', 'tuna', 'sencha', 'rose', 'lavender'];

// ---------- sushi pieces (each standing on y, `k` its size) ----------
function riceBlock(add, x, y, w, h, fine = true) {
  const b = shape(add, [[x - w / 2, y], [x - w / 2 - 0.6, y - h * 0.55], [x - w * 0.35, y - h], [x + w * 0.35, y - h], [x + w / 2 + 0.6, y - h * 0.55], [x + w / 2, y]], { name: 'Rice', ramp: 'rice', tone: 0.15, shade: 0.5, rim: 0.4, gloss: 0.1, sharp: [0, 5] });
  if (fine) for (let i = 0; i < 3; i++) oval(add, x - w * 0.28 + i * w * 0.28, y - h * 0.4 + (i % 2) * h * 0.15, w * 0.1, h * 0.09, { name: 'Rice grain', ramp: 'rice', tone: 0.6, shade: 0.2, rim: 0, outline: false, a: i * 30 - 30, clip: b.id });
  return b;
}
// One nigiri: a rice block, its topping draped over (tuna, salmon with soft stripes, egg with a nori belt, shrimp).
function nigiri(add, x, y, kind, k = 1) {
  const w = 11 * k;
  const h = 5 * k;
  const fine = k >= 0.8;
  riceBlock(add, x, y, w, h, fine);
  const top = y - h;
  if (kind === 'tamago') {
    const t = box(add, x - w * 0.6, top - 3.6 * k, x + w * 0.6, top + 0.6, { name: 'Tamago', ramp: 'tamago', tone: 0.6, rad: 1.4 * k, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.35 });
    line(add, [[x - w * 0.55, top - 1.6 * k], [x + w * 0.55, top - 1.6 * k]], { name: 'Egg layer', ramp: 'tamago', tone: 1.4, w: 0.6, alpha: 0.6, clip: t.id });
    hard(add, rect(x - 1.8 * k, top - 4 * k, x + 1.8 * k, y + 0.2), { name: 'Nori belt', ramp: 'nori', tone: 2.2, shade: 0.4, rim: 0.3, gloss: 0.2 });
    return;
  }
  const ramp = kind === 'tuna' ? 'tuna' : 'salmon';
  const f = shape(add, [[x - w * 0.62, top + 1.2], [x - w * 0.55, top - 2.4 * k], [x, top - 3.4 * k], [x + w * 0.58, top - 2.6 * k], [x + w * 0.68, top + 1.6], [x + w * 0.2, top + 0.4], [x - w * 0.3, top + 0.8]], { name: kind === 'ebi' ? 'Shrimp' : kind === 'tuna' ? 'Tuna' : 'Salmon', ramp, tone: kind === 'tuna' ? 1 : 0.7, shade: 0.5, rim: 0.45, gloss: 0.55, cast: 0.35 });
  if (kind === 'salmon' || kind === 'ebi') for (let i = 0; i < (fine ? 3 : 2); i++) line(add, [[x - w * 0.35 + i * w * 0.3, top - 2.8 * k], [x - w * 0.42 + i * w * 0.3, top + 0.6]], { name: kind === 'ebi' ? 'Shrimp stripe' : 'Salmon stripe', ramp: kind === 'ebi' ? 'tuna' : 'rice', tone: kind === 'ebi' ? 0.9 : 0.1, w: 0.8 * k, alpha: 0.75, clip: f.id });
  if (kind === 'ebi') hard(add, [[x + w * 0.62, top + 1.2], [x + w * 0.9, top - 1.2], [x + w * 0.85, top + 2]], { name: 'Shrimp tail', ramp: 'tuna', tone: 0.9, shade: 0.3, rim: 0.3 });
  if (fine) shine(add, [[x - w * 0.4, top - 2 * k], [x + w * 0.2, top - 2.9 * k]], { w: 0.8 * k, alpha: 0.7, clip: f.id });
}
// A maki roll seen a little from above: nori round the side, rice on top with its filling.
function maki(add, x, y, r, fill, k = 1) {
  const h = r * 1.1;
  hard(add, [[x - r, y - h], [x - r, y - 0.8], ...arc(x, y - 0.8, r, r * 0.34, 180, 0, 8).slice(1, -1), [x + r, y - 0.8], [x + r, y - h]], { name: 'Nori wrap', ramp: 'nori', tone: 2, shade: 0.45, rim: 0.35, gloss: 0.25 });
  const top = oval(add, x, y - h, r, r * 0.42, { name: 'Rice top', ramp: 'rice', tone: 0.1, shade: 0.3, rim: 0.3, cast: 0.2 });
  line(add, ringLine(x, y - h, r * 0.96, r * 0.4, 16), { name: 'Nori rim', ramp: 'nori', tone: 2.2, w: 0.9 });
  // the filling: soft irregular pieces, two colours, never a dot in a ring
  hard(add, [[x - r * 0.42, y - h - r * 0.04], [x - r * 0.05, y - h - r * 0.2], [x + r * 0.12, y - h + r * 0.06], [x - r * 0.24, y - h + r * 0.18]], { name: 'Filling', ramp: fill[0], tone: fill[0] === 'sencha' ? 0.5 : 0.8, shade: 0.3, rim: 0.2, gloss: 0.4, outline: false, clip: top.id });
  hard(add, [[x + r * 0.02, y - h - r * 0.18], [x + r * 0.44, y - h - r * 0.08], [x + r * 0.3, y - h + r * 0.16], [x + r * 0.05, y - h + r * 0.1]], { name: 'Filling', ramp: fill[1], tone: 0.7, shade: 0.3, rim: 0.2, gloss: 0.4, outline: false, clip: top.id });
  void k;
}
// A sushi plate (the belt's coloured plates): a shallow dish seen from the side.
function dish(add, x, y, rx, ramp) {
  oval(add, x, y - 1, rx, rx * 0.24, { name: 'Plate', ramp, tone: 0.8, shade: 0.5, rim: 0.4, gloss: 0.35 });
  oval(add, x, y - 1.6, rx * 0.72, rx * 0.15, { name: 'Plate well', ramp: 'rice', tone: 0.2, shade: 0.2, rim: 0, gloss: 0.1, outline: false });
}

// ---------- the props ----------
const nigiriFam = fam('nigiri', 'Nigiri', 'Food', ['food', 'sushi', 'fish', 'rice'], ({ r, add, q }) => {
  // a little wooden board (or a plate) with a pair of each, a curl of ginger and a dab of wasabi
  if (q.serve === 'board') {
    box(add, -22, -5, 22, -1.4, { name: 'Serving board', ramp: 'cedar', ...MAT.wood, rad: 1.4 });
    for (const x of [-16, 16]) box(add, x - 3, -1.6, x + 3, 0.4, { name: 'Board foot', ramp: 'cedar', tone: 1.6, rad: 0.6, shade: 0.4, rim: 0.2 });
  } else {
    oval(add, 0, -2.2, 22, 4.6, { name: 'Plate', ramp: q.plate, tone: 0.6, shade: 0.45, rim: 0.4, gloss: 0.35 });
    oval(add, 0, -2.8, 17, 3.2, { name: 'Plate well', ramp: 'rice', tone: 0.15, shade: 0.2, rim: 0, outline: false });
  }
  const y = q.serve === 'board' ? -5 : -3;
  const kinds = [q.a, q.b, q.c];
  kinds.forEach((kd, i) => nigiri(add, -12 + i * 12, y, kd, 1));
  // ginger petals and the wasabi
  for (let i = 0; i < 3; i++) shape(add, leafPts(14 + i * 1.6, y - 1.2, 4.4, 2, -150 + i * 30), { name: 'Pink ginger', ramp: 'rose', tone: 0.4, shade: 0.3, rim: 0.4, gloss: 0.3 });
  shape(add, [[-19.5, y], [-18.5, y - 2.4], [-16.6, y - 3.2], [-15.6, y - 1.6], [-15.2, y]], { name: 'Wasabi', ramp: 'sencha', tone: 0.3, shade: 0.4, rim: 0.3 });
  void r;
  return { rests: 'shelf' };
}, { spec: { serve: ['board', 'plate'], plate: ['glaze', 'nori', 'rice'], a: ['tuna', 'salmon'], b: ['tamago', 'ebi', 'salmon'], c: ['salmon', 'tuna', 'ebi'] }, rests: 'shelf' });

const makiFam = fam('maki', 'Maki rolls', 'Food', ['food', 'sushi', 'rolls', 'rice'], ({ r, add, q }) => {
  box(add, -20, -4, 20, -0.6, { name: 'Board', ramp: q.board, ...(q.board === 'cedar' ? MAT.wood : MAT.glaze), rad: 1.6 });
  const fills = [['tuna', 'sencha'], ['salmon', 'tamago'], ['sencha', 'tamago'], ['tuna', 'salmon']];
  const n = q.n;
  for (let i = 0; i < n; i++) maki(add, -((n - 1) * 7.4) / 2 + i * 7.4, -4, 3.4, fills[(i + Math.floor(r() * 4)) % fills.length]);
  if (q.sticks) for (const dy of [0, 1.4]) hard(add, tube([[-22, -9 + dy], [22, -12 + dy]], 0.7, 0.5), { name: 'Chopstick', ramp: 'cedar', tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.3 });
  return { rests: 'shelf' };
}, { spec: { board: ['cedar', 'nori', 'glaze'], n: [4, 5], sticks: [true, false] }, rests: 'shelf' });

const plateStack = fam('plate_stack', 'Plate stack', 'Tableware', ['tableware', 'plates', 'counter', 'fun'], ({ r, add, q }) => {
  // the plates you've eaten from, stacked up high in their colours
  softShadow(add, 0, 0, 10, 1.6);
  let y = 0;
  const cols = [];
  for (let i = 0; i < q.n; i++) cols.push(PLATES[Math.floor(r() * PLATES.length)]);
  for (const [i, c] of cols.entries()) {
    const dx = r.range(-0.8, 0.8);
    hard(add, [[dx - 9, y - 2.6], [dx - 7.4, y], [dx + 7.4, y], [dx + 9, y - 2.6]], { name: 'Plate', ramp: c, tone: 0.8, shade: 0.45, rim: 0.4, gloss: 0.35, edge: 0.3 });
    if (i === cols.length - 1) {
      oval(add, dx, y - 2.6, 9, 2, { name: 'Top plate', ramp: c, tone: 0.5, shade: 0.3, rim: 0.3, gloss: 0.3 });
      oval(add, dx, y - 2.8, 6, 1.2, { name: 'Plate well', ramp: 'rice', tone: 0.1, shade: 0.2, rim: 0, outline: false });
    }
    y -= 2.7;
  }
  return { rests: 'shelf', name: q.n > 8 ? 'Tall plate stack' : 'Plate stack' };
}, { spec: { n: [5, 11] }, rests: 'shelf' });

const conveyor = fam('conveyor', 'Sushi conveyor', 'Machine', ['machine', 'conveyor', 'counter', 'sushi'], ({ r, add, q }) => {
  // a run of the belt: its rail, the belt's links, plates riding on it, some under clear domes
  const W = q.w / 2;
  box(add, -W, -18, W, 0, { name: 'Belt stand', ramp: 'cedar', ...MAT.wood, rad: 1.4 });
  box(add, -W - 1, -22, W + 1, -17, { name: 'Rail', ramp: 'chrome', ...MAT.chrome, rad: 1.4 });
  const belt = box(add, -W + 1, -24.5, W - 1, -21.5, { name: 'Belt', ramp: 'nori', tone: 0.6, rad: 1.2, shade: 0.4, rim: 0.3, gloss: 0.3 });
  for (let x = -W + 4; x < W - 1; x += 6) line(add, [[x, -24.2], [x - 1, -21.8]], { name: 'Belt link', ramp: 'nori', tone: 1.6, w: 0.7, clip: belt.id });
  const ids = [];
  for (const s of [-1, 1]) {
    const roller = oval(add, s * (W - 2), -20, 2.6, 2.6, { name: 'Roller', ramp: 'chrome', ...MAT.chrome });
    ids.push(roller.id);
  }
  const n = Math.max(2, Math.round((2 * W) / 30));
  for (let i = 0; i < n; i++) {
    const x = -W + (2 * W * (i + 0.5)) / n;
    const c = PLATES[(i + Math.floor(r() * 6)) % PLATES.length];
    dish(add, x, -24.5, 8, c);
    const kind = r.pick(['tuna', 'salmon', 'tamago', 'ebi', 'maki']);
    if (kind === 'maki') {
      maki(add, x - 2.6, -26, 2.6, ['tuna', 'sencha']);
      maki(add, x + 2.6, -26, 2.6, ['salmon', 'tamago']);
    } else {
      nigiri(add, x - 3, -26, kind, 0.62);
      nigiri(add, x + 3.4, -26, kind, 0.62);
    }
    if (i % 2 === 1 && q.domes) {
      hard(add, [...domePts(x, -25.4, 8.4, 9, 10)], { name: 'Clear dome', ramp: 'chrome', ...MAT.glass, alpha: 0.32 });
      oval(add, x, -34.8, 1.4, 1, { name: 'Dome knob', ramp: 'chrome', ...MAT.chrome });
    }
  }
  return { moves: { kind: 'spin', parts: ids, speed: 0.5 }, hint: 'a run of the sushi belt with plates riding on it' };
}, { spec: { w: [70, 96], domes: [true, false] } });

const counterFam = fam('counter', 'Sushi counter', 'Furniture', ['furniture', 'counter', 'wood', 'glass', 'fish case'], ({ r, add, q, night, data }) => {
  data.main = 'cedar';
  data.accent = q.front;
  const W = q.w / 2;
  box(add, -W, -34, W, 0, { name: 'Counter front', ramp: 'accent', ...MAT.wood, tone: q.front === 'nori' ? 1.4 : 1.1, rad: 1.2 });
  for (let i = 1; i < 4; i++) line(add, [[-W + (2 * W * i) / 4, -33], [-W + (2 * W * i) / 4, -1]], { name: 'Board joint', ramp: 'accent', tone: 2.4, w: 0.9, alpha: 0.6 });
  box(add, -W - 3, -38.5, W + 3, -33.5, { name: 'Counter top', ramp: 'main', ...MAT.wood, tone: 0.6, rad: 1.6 });
  // the fish case: a long glass case on the counter, its blocks of fish on ice
  const cw = W * 0.8;
  box(add, -cw, -42, cw, -38.5, { name: 'Case base', ramp: 'chrome', ...MAT.chrome, rad: 1 });
  const g = hard(add, [[-cw, -42], [-cw + 2, -56], [cw - 2, -56], [cw, -42]], { name: 'Fish case glass', ramp: 'chrome', ...MAT.glass, alpha: 0.4 });
  hard(add, rect(-cw, -45, cw, -42), { name: 'Ice', ramp: 'rice', tone: 0, shade: 0.3, rim: 0.3, gloss: 0.4, clip: g.id, outline: false });
  const fish = ['tuna', 'salmon', 'tamago', 'tuna', 'salmon'];
  const n = Math.max(3, Math.round(cw / 10));
  for (let i = 0; i < n; i++) {
    const x = -cw + 6 + ((2 * cw - 12) * i) / Math.max(1, n - 1);
    const f = fish[(i + Math.floor(r() * 2)) % fish.length];
    const b = box(add, x - 4.4, -50, x + 4.4, -44.4, { name: 'Fish block', ramp: f, tone: f === 'tamago' ? 0.5 : 0.8, rad: 1.4, shade: 0.5, rim: 0.4, gloss: 0.5, clip: g.id });
    if (f === 'salmon') for (let k = 0; k < 2; k++) line(add, [[x - 2 + k * 3, -50], [x - 3 + k * 3, -44.6]], { name: 'Stripe', ramp: 'rice', tone: 0, w: 0.7, alpha: 0.7, clip: b.id });
    shape(add, leafPts(x - 4, -44.4, 5, 1.6, -20), { name: 'Bamboo leaf', ramp: 'sencha', tone: 0.6, shade: 0.3, rim: 0.3, clip: g.id });
  }
  if (night) box(add, -cw + 1, -55.5, cw - 1, -43, { name: 'Case light', color: '#f2fbff', flat: true, shade: 0, outline: false, alpha: 0.3, blur: 1.6, rad: 1, clip: g.id });
  shine(add, [[-cw + 4, -54], [-cw + 2.6, -43.6]], { w: 1.2, alpha: 0.7, clip: g.id });
  line(add, [[-cw + 2, -56], [cw - 2, -56]], { name: 'Case top', ramp: 'chrome', tone: 0.4, w: 1.2 });
  return { glow: night ? [{ x: 0, y: -50, r: 60, c: '#e8f6ff', k: 0.3 }] : [], hint: 'the sushi counter with its glass case of fish on ice' };
}, { spec: { front: ['cedar', 'nori', 'sencha'], w: [80, 110] }, night: true });

const teaSet = fam('tea', 'Green tea', 'Tableware', ['drink', 'tea', 'hot', 'steam', 'cup'], ({ r, add, q, data }) => {
  data.main = q.glaze;
  // a tall cup of green tea painted with a fish, a pot with a side handle, steam
  softShadow(add, -8, 0, 6, 1.2);
  const c = hard(add, vessel(-8, -17, 0, 4.8, 4.2, { round: 1.6 }), { name: 'Tea cup', ramp: 'main', ...MAT.glaze, tone: 0.7, texture: 'speckle', seed: 3 });
  const fx = -8;
  shape(add, [[fx - 2.8, -9], [fx - 0.4, -11], [fx + 1.6, -9.6], [fx + 3, -11], [fx + 2.6, -8], [fx + 3, -6.6], [fx + 1.6, -8], [fx - 0.4, -6.8]], { name: 'Painted fish', ramp: q.glaze === 'rice' ? 'glaze' : 'rice', tone: q.glaze === 'rice' ? 1 : 0.1, shade: 0.2, rim: 0, outline: false, clip: c.id });
  oval(add, -8, -17, 4.8, 1.3, { name: 'Tea', ramp: 'sencha', tone: 0.4, shade: 0.2, rim: 0.3, gloss: 0.4 });
  softShadow(add, 8, 0, 9, 1.4);
  const p = hard(add, [[1.4, -2], [0.6, -8], [3, -13], [8, -14.4], [13, -13], [15.4, -8], [14.6, -2], [12, 0], [4, 0]], { name: 'Teapot', ramp: 'main', ...MAT.glaze, tone: 0.9 });
  void p;
  hard(add, tube([[14.8, -7], [19, -9.5], [21, -13]], 1.2, 0.8), { name: 'Spout', ramp: 'main', tone: 1, shade: 0.4, rim: 0.4, gloss: 0.4 });
  hard(add, tube([[1.6, -9], [-4, -14], [-7, -15.6]], 1.3, 1.2), { name: 'Side handle', ramp: 'cedar', tone: 0.8, shade: 0.4, rim: 0.4, texture: 'grain' });
  oval(add, 8, -14.2, 4.6, 1.4, { name: 'Lid', ramp: 'main', tone: 0.6, shade: 0.3, rim: 0.4, gloss: 0.4 });
  oval(add, 8, -16, 1.4, 1.2, { name: 'Lid knob', ramp: 'main', tone: 0.8, shade: 0.3, rim: 0.3 });
  const ids = [];
  for (const [dx, ph] of [[-9.5, 0], [-6.5, 2]]) ids.push(add({ name: 'Steam', type: 'line', pts: Array.from({ length: 7 }, (_, i) => [dx + Math.sin(ph + i * 1.1) * 1.4, -19 - i * 1.7]), color: '#ffffff', w: 1.5, alpha: 0.55, taper: true, blur: 0.3 }).id);
  void r;
  return { moves: { kind: 'sway', parts: ids, pivot: [-8, -19], period: 2.6, amount: 0.4 }, rests: 'shelf' };
}, { spec: { glaze: ['glaze', 'rice', 'sencha', 'nori'] }, rests: 'shelf' });

const soySet = fam('soy_set', 'Soy and ginger', 'Tableware', ['tableware', 'soy', 'ginger', 'wasabi', 'condiments'], ({ r, add, q }) => {
  // the soy pot, a little dish of soy, the ginger dish, a wasabi leaf, chopsticks on their rest
  softShadow(add, -12, 0, 4.4, 1);
  const s = hard(add, vessel(-12, -11, 0, 2.6, 3.8, { round: 1.6, belly: 1.2 }), { name: 'Soy pot', ramp: q.pot, ...MAT.glaze, tone: 0.9 });
  void s;
  hard(add, domePts(-12, -11, 3, 2.4, 8), { name: 'Pot lid', ramp: q.pot, tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.4 });
  hard(add, tube([[-9.2, -8], [-6, -10.5]], 0.9, 0.6), { name: 'Pot spout', ramp: q.pot, tone: 0.9, shade: 0.4, rim: 0.3 });
  oval(add, -1, -1.4, 5, 1.6, { name: 'Soy dish', ramp: 'rice', tone: 0.2, shade: 0.4, rim: 0.4, gloss: 0.3 });
  oval(add, -1, -1.7, 3.6, 1, { name: 'Soy', ramp: 'nori', tone: 2.6, shade: 0.2, rim: 0.2, gloss: 0.7, outline: false });
  oval(add, 10, -1.6, 6, 2, { name: 'Ginger dish', ramp: 'glaze', tone: 0.7, shade: 0.4, rim: 0.4, gloss: 0.3 });
  for (let i = 0; i < 4; i++) shape(add, leafPts(7 + i * 1.6, -2.4, 4.6, 2.1, -160 + i * 24), { name: 'Pink ginger', ramp: 'rose', tone: 0.4, shade: 0.3, rim: 0.4, gloss: 0.3 });
  shape(add, leafPts(14, -1.2, 7, 2.6, -15), { name: 'Shiso leaf', ramp: 'sencha', tone: 0.7, shade: 0.4, rim: 0.3 });
  shape(add, [[15, -1.8], [15.8, -4.4], [17.6, -5], [18.6, -3.4], [18.8, -1.8]], { name: 'Wasabi', ramp: 'sencha', tone: 0.3, shade: 0.4, rim: 0.3 });
  box(add, -6, -3.2, -2, -1.4, { name: 'Chopstick rest', ramp: 'glaze', tone: 0.6, rad: 0.8, shade: 0.3, rim: 0.3 });
  for (const dy of [0, 1.2]) hard(add, tube([[-8, -4.6 + dy], [12, -6.8 + dy]], 0.6, 0.45), { name: 'Chopstick', ramp: 'cedar', tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.3 });
  void r;
  return { rests: 'shelf' };
}, { spec: { pot: ['rice', 'glaze', 'nori'] }, rests: 'shelf' });

const boat = fam('boat', 'Sushi boat', 'Food', ['food', 'sushi', 'platter', 'boat', 'party'], ({ r, add, q }) => {
  // a wooden boat platter piled with sushi, a little sail
  const L = q.len / 2;
  const hull = hard(add, [[-L - 6, -14], [-L, -3], [-L + 6, 0], [L - 6, 0], [L, -3], [L + 9, -17], [L + 3, -12], [-L + 4, -12]], { name: 'Boat hull', ramp: 'cedar', ...MAT.wood, tone: 0.9 });
  line(add, [[-L, -9], [L + 3, -9]], { name: 'Hull plank', ramp: 'cedar', tone: 2.2, w: 0.9, alpha: 0.7, clip: hull.id });
  line(add, [[-L + 2, -5], [L, -5]], { name: 'Hull plank', ramp: 'cedar', tone: 2.2, w: 0.9, alpha: 0.7, clip: hull.id });
  box(add, -L - 1, -14, L + 5, -11.5, { name: 'Gunwale', ramp: 'cedar', tone: 0.6, rad: 1, shade: 0.4, rim: 0.4 });
  // the sail and its mast
  line(add, [[-L * 0.55, -13], [-L * 0.55, -44]], { name: 'Mast', ramp: 'cedar', tone: 1.6, w: 1.6 });
  hard(add, [[-L * 0.55 + 1, -42], [-L * 0.55 + 15, -32], [-L * 0.55 + 1, -22]], { name: 'Sail', ramp: 'rice', tone: 0.2, shade: 0.45, rim: 0.4, texture: 'folds' });
  hard(add, arc(-L * 0.55 + 6, -33, 2.6, 2.2, 0, 360, 10), { name: 'Sail mark', ramp: 'tuna', tone: 0.8, shade: 0.2, rim: 0, outline: false });
  // the sushi aboard
  const kinds = ['tuna', 'salmon', 'tamago', 'ebi', 'salmon', 'tuna'];
  const n = Math.round(q.len / 11);
  for (let i = 0; i < n; i++) {
    const x = -L + 6 + i * ((2 * L - 6) / Math.max(1, n - 1));
    if (i % 3 === 2) maki(add, x, -12, 3.2, ['tuna', 'sencha']);
    else nigiri(add, x, -12, kinds[(i + Math.floor(r() * 3)) % kinds.length], 0.85);
  }
  for (let i = 0; i < 2; i++) shape(add, leafPts(L - 4 + i * 2.6, -12.4, 7, 2.4, -120 + i * 40), { name: 'Bamboo leaf', ramp: 'sencha', tone: 0.6, shade: 0.4, rim: 0.3 });
  return { rests: 'shelf', name: 'Sushi boat' };
}, { spec: { len: [44, 60] }, rests: 'shelf' });

const lanternFam = fam('lantern', 'Fish lantern', 'Light', ['light', 'lantern', 'hanging', 'glow', 'paper'], ({ r, add, q, night }) => {
  line(add, [[0, 0], [0, 6]], { name: 'Hook cord', ramp: 'nori', tone: 2.2, w: 1.1 });
  oval(add, 0, 1, 1.6, 1.6, { name: 'Hook ring', ramp: 'nori', tone: 1.4, shade: 0.3, rim: 0.4 });
  const cy = 9 + q.ry;
  const { glows } = paperLantern(add, 0, cy, q.rx, q.ry, q.paper, night, {
    cap: 'nori',
    tasselRamp: 'tuna',
    mark: (b) => {
      // a jolly fish painted on (a round body, a tail, a fin: no eye)
      const fx = 0;
      hard(add, [[fx - q.rx * 0.5, cy], [fx - q.rx * 0.15, cy - q.ry * 0.3], [fx + q.rx * 0.3, cy - q.ry * 0.22], [fx + q.rx * 0.45, cy], [fx + q.rx * 0.3, cy + q.ry * 0.22], [fx - q.rx * 0.15, cy + q.ry * 0.28]], { name: 'Painted fish', ramp: q.ink, tone: night ? 0.9 : 1.2, shade: 0.2, rim: 0, outline: false, clip: b.id });
      hard(add, [[fx + q.rx * 0.38, cy], [fx + q.rx * 0.7, cy - q.ry * 0.25], [fx + q.rx * 0.62, cy], [fx + q.rx * 0.7, cy + q.ry * 0.25]], { name: 'Painted tail', ramp: q.ink, tone: night ? 0.9 : 1.2, shade: 0.2, rim: 0, outline: false, clip: b.id });
      line(add, wavy(-q.rx, q.rx, cy + q.ry * 0.62, 1, 3, 14), { name: 'Painted waves', ramp: q.ink, tone: night ? 0.9 : 1.2, w: 1.1, clip: b.id });
    },
  });
  void r;
  return { glow: glows, moves: { kind: 'pendulum', pivot: [0, 0], period: 1.9, amount: 0.5 }, rests: 'hang', contact: null };
}, { spec: { paper: ['rice', 'tuna', 'rice'], ink: ['tuna', 'glaze', 'nori'], rx: [9, 11], ry: [11, 14] }, night: true, rests: 'hang' });

const norenFam = fam('noren', 'Wave noren', 'Cloth', ['cloth', 'door', 'curtain', 'entrance'], ({ r, add, q, data }) => {
  data.main = q.cloth;
  data.accent = 'rice';
  const W = q.w / 2;
  const H = q.h;
  box(add, -W - 3, -H - 2.4, W + 3, -H + 0.4, { name: 'Rod', ramp: 'cedar', ...MAT.wood, rad: 1.2 });
  for (const s of [-1, 1]) oval(add, s * (W + 3), -H - 1, 2, 2, { name: 'Rod end', ramp: 'cedar', tone: 1, shade: 0.4, rim: 0.4 });
  const ids = [];
  const n = 3;
  const pw = (2 * W) / n;
  const panels = [];
  for (let i = 0; i < n; i++) {
    const x0 = -W + pw * i + 0.6;
    const x1 = x0 + pw - 1.2;
    const p = hard(add, [[x0, -H], [x1, -H], [x1 + r.range(-0.8, 0.8), -H * 0.08], [x0 + r.range(-0.8, 0.8), -H * 0.08]], { name: 'Panel', ramp: 'main', tone: 1, shade: 0.5, rim: 0.3, texture: 'folds', seed: i + 5 });
    ids.push(p.id);
    panels.push(p);
  }
  // rolling waves across the bottom and a fish leaping over them
  for (const [i, p] of panels.entries()) {
    const x0 = -W + pw * i;
    for (let k = 0; k < 2; k++) line(add, [...arc(x0 + pw * (0.3 + k * 0.45), -H * 0.22, pw * 0.2, H * 0.1, 180, 360, 8)], { name: 'Wave', ramp: 'accent', tone: 0.1, w: 1.4, clip: p.id });
  }
  const fy = -H * 0.55;
  hard(add, [[-9, fy + 2], [-3, fy - 4], [4, fy - 4.4], [8, fy - 1], [4, fy + 2.6], [-3, fy + 3.2]], { name: 'Fish mark', ramp: 'accent', tone: 0.1, shade: 0.2, rim: 0, outline: false });
  hard(add, [[7, fy - 0.8], [12.5, fy - 5], [11, fy - 0.4], [12.5, fy + 3.6]], { name: 'Fish tail', ramp: 'accent', tone: 0.1, shade: 0.2, rim: 0, outline: false });
  return { moves: { kind: 'cloth', pivot: [0, -H], parts: ids, period: 2.6, amount: 0.4 }, rests: 'wall', layer: 'front', contact: null };
}, { spec: { cloth: ['glaze', 'nori', 'tuna'], w: [44, 60], h: [34, 44] }, rests: 'wall', layer: 'front' });

const riceTub = fam('rice_tub', 'Rice tub', 'Kitchen', ['kitchen', 'rice', 'wood', 'tub'], ({ r, add, q }) => {
  // a wide wooden tub with copper bands, sushi rice heaped in it, the paddle and a paper fan
  const t = hard(add, vessel(0, -13, 0, 21, 19, { round: 2 }), { name: 'Rice tub', ramp: 'cedar', ...MAT.wood, tone: 0.8 });
  for (let i = 1; i < 6; i++) line(add, [[-21 + i * 7, -13], [-19 + i * 6.4, 0]], { name: 'Stave', ramp: 'cedar', tone: 2, w: 0.8, alpha: 0.6, clip: t.id });
  for (const y of [-10, -3.4]) box(add, -22, y - 1.2, 22, y + 1.2, { name: 'Copper band', ramp: 'brass', tone: 1.4, rad: 1, shade: 0.5, rim: 0.5, gloss: 0.6, clip: t.id });
  oval(add, 0, -13, 21, 4, { name: 'Tub rim', ramp: 'cedar', tone: 0.6, shade: 0.3, rim: 0.4 });
  shape(add, [[-18, -13], [-12, -16.5], [-2, -18], [8, -17.4], [17, -14.4], [18, -12.6], [-18, -12.4]], { name: 'Sushi rice', ramp: 'rice', tone: 0.1, shade: 0.4, rim: 0.4, gloss: 0.1 });
  hard(add, tube([[4, -16], [16, -28], [19, -31]], 1.8, 1.2), { name: 'Rice paddle', ramp: 'cedar', tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.2 });
  if (q.fan) {
    hard(add, tube([[-14, -15], [-20, -24]], 0.7), { name: 'Fan handle', ramp: 'cedar', tone: 1.4, shade: 0.3, rim: 0.3 });
    const f = hard(add, [[-20, -24], ...arc(-22, -30, 8, 6, 110, 250, 8).map(([x, y]) => [x, y])], { name: 'Paper fan', ramp: q.fanPaper, tone: 0.5, shade: 0.4, rim: 0.4 });
    line(add, wavy(-30, -16, -30, 0.8, 2, 10), { name: 'Fan wave', ramp: 'glaze', tone: 0.9, w: 0.9, clip: f.id });
  }
  void r;
  return {};
}, { spec: { fan: [true, false], fanPaper: ['rice', 'tamago', 'rose'] } });

const fishSign = fam('fish_sign', 'Carved fish sign', 'Sign', ['sign', 'wood', 'wall', 'fish', 'hanging'], ({ r, add, q, data }) => {
  data.main = q.wood;
  data.accent = q.paint;
  // a big jolly wooden fish hung on two ropes, its scales carved, a word on its side
  for (const x of [-12, 12]) line(add, [[x * 0.6, 0], [x, 9]], { name: 'Rope', ramp: 'cedar', tone: 1.6, w: 1 });
  const L = q.len / 2;
  const body = shape(add, [[-L, 18], [-L + 8, 11], [0, 9], [L * 0.6, 12], [L * 0.8, 18], [L * 0.6, 24], [0, 27], [-L + 8, 25]], { name: 'Fish board', ramp: 'main', ...MAT.wood, tone: 0.9 });
  hard(add, [[L * 0.7, 18], [L + 6, 10], [L + 3, 18], [L + 6, 26]], { name: 'Tail', ramp: 'main', ...MAT.wood, tone: 1.1 });
  hard(add, [[-4, 10], [2, 4.5], [7, 10.5]], { name: 'Top fin', ramp: 'accent', tone: 0.8, shade: 0.4, rim: 0.4 });
  for (let i = 0; i < 3; i++) line(add, arc(-L * 0.2 + i * 8, 18, 4, 7, -60, 60, 6), { name: 'Carved scale', ramp: 'main', tone: 2, w: 0.9, alpha: 0.7, clip: body.id });
  line(add, arc(-L + 10, 18, 3, 5, -70, 70, 6), { name: 'Gill line', ramp: 'main', tone: 2.2, w: 1, clip: body.id });
  words(add, q.text, L * 0.05, 15.4, 5.2, { ramp: 'accent', tone: 1, w: 1, clip: body.id });
  void r;
  return { rests: 'wall', layer: 'back', contact: null, moves: { kind: 'pendulum', pivot: [0, 0], period: 2.2, amount: 0.2 } };
}, { spec: { wood: ['cedar', 'cedar', 'nori'], paint: ['tuna', 'glaze', 'rice'], len: [40, 56], text: ['SUSHI', 'FRESH', 'FISH'] }, rests: 'wall', layer: 'back' });

const bamboo = fam('bamboo_planter', 'Bamboo planter', 'Plant', ['plant', 'bamboo', 'entrance', 'outdoor'], ({ r, add, q, season, data }) => {
  data.main = q.box;
  // a slatted box of bamboo by the door: green stalks with their joints, leaves; snow in winter
  const W = q.w / 2;
  const n = q.stalks;
  for (let i = 0; i < n; i++) {
    const x = -W + 4 + ((2 * W - 8) * i) / Math.max(1, n - 1) + r.range(-1.5, 1.5);
    const h = r.range(46, 68);
    hard(add, rrect(x - 2, -h, x + 2, -10, 1.8), { name: 'Bamboo stalk', ramp: 'sencha', tone: 0.7 + (i % 2) * 0.3, shade: 0.5, rim: 0.4, gloss: 0.3 });
    for (let y = -16; y > -h + 6; y -= 12) line(add, [[x - 2.2, y], [x + 2.2, y]], { name: 'Joint', ramp: 'sencha', tone: 2, w: 1 });
    for (let k = 0; k < 2; k++) {
      const ly = -h + 8 + k * 14;
      shape(add, leafPts(x, ly, r.range(8, 11), 2.4, i % 2 ? -30 + k * 20 : -150 - k * 20), { name: 'Bamboo leaf', ramp: season === 'autumn' ? 'tamago' : 'sencha', tone: 0.6, shade: 0.4, rim: 0.3, cast: 0.2 });
    }
    if (season === 'winter') oval(add, x, -h, 2.6, 1.6, { name: 'Snow cap', ramp: 'rice', tone: 0, shade: 0.3, rim: 0.4 });
  }
  const b = box(add, -W, -14, W, 0, { name: 'Planter', ramp: 'main', ...MAT.wood, rad: 1.4 });
  for (let x = -W + 4; x < W; x += 5) line(add, [[x, -13.5], [x, -0.5]], { name: 'Slat', ramp: 'main', tone: 2, w: 0.8, alpha: 0.6, clip: b.id });
  box(add, -W - 1, -15.5, W + 1, -12.5, { name: 'Planter rim', ramp: 'main', tone: 0.7, rad: 1, shade: 0.4, rim: 0.4 });
  if (season === 'winter') shape(add, [[-W - 1, -15], [-W + 4, -18], [W - 4, -18], [W + 1, -15]], { name: 'Snow', ramp: 'rice', tone: 0, shade: 0.3, rim: 0.4 });
  return { moves: { kind: 'bend', pivot: [0, -14], period: 3.4, amount: 0.25 } };
}, { spec: { box: ['cedar', 'nori'], w: [24, 36], stalks: [3, 5] }, seasons: ['autumn', 'winter'] });

const stoolFam = fam('stool', 'Counter chair', 'Furniture', ['furniture', 'seat', 'sit', 'wood'], ({ add, q, data }) => {
  data.main = q.wood;
  data.accent = q.cushion;
  // a wooden bar chair with a low back and a flat cushion
  for (const [x0, x1, t] of [[-7, -8, 1.4], [7, 8, 1.4], [-3, -3.4, 2], [3, 3.4, 2]]) hard(add, tube([[x0, -24], [x1, 0]], 1.3, 1.4), { name: 'Leg', ramp: 'main', tone: t, shade: 0.5, rim: 0.3, texture: 'grain' });
  line(add, [[-7.6, -8], [7.6, -8]], { name: 'Rung', ramp: 'main', tone: 1.6, w: 1.6 });
  box(add, -10, -27, 10, -23, { name: 'Seat', ramp: 'main', ...MAT.wood, tone: 1, rad: 1.4 });
  box(add, -9, -30.5, 9, -26.6, { name: 'Cushion', ramp: 'accent', tone: 0.8, rad: 2, shade: 0.5, rim: 0.4, texture: 'weave', seed: 2 });
  hard(add, tube([[-8.4, -27], [-9.4, -42]], 1.3, 1.2), { name: 'Back post', ramp: 'main', tone: 1.2, shade: 0.5, rim: 0.4 });
  hard(add, tube([[8.4, -27], [9.4, -42]], 1.3, 1.2), { name: 'Back post', ramp: 'main', tone: 1.4, shade: 0.5, rim: 0.4 });
  box(add, -10.4, -45, 10.4, -39, { name: 'Back rail', ramp: 'main', ...MAT.wood, tone: 0.8, rad: 2 });
  line(add, [[-8, -42], [8, -42]], { name: 'Rail groove', ramp: 'main', tone: 2, w: 0.7, alpha: 0.7 });
  return {};
}, { spec: { wood: ['cedar', 'nori'], cushion: ['glaze', 'tuna', 'sencha'] } });

const chefBoard = fam('chef_board', "Chef's board", 'Kitchen', ['kitchen', 'board', 'fish', 'knife'], ({ r, add, q }) => {
  // a thick cutting board, a block of fish, sliced pieces fanned out, the long knife, a bowl of rice
  box(add, -24, -6, 24, 0, { name: 'Cutting board', ramp: 'cedar', ...MAT.wood, tone: 0.5, rad: 1.6 });
  line(add, [[-22, -3], [22, -3]], { name: 'Board edge', ramp: 'cedar', tone: 1.6, w: 0.8, alpha: 0.6 });
  const f = q.fish;
  const b = box(add, -18, -13, -2, -6, { name: 'Fish block', ramp: f, tone: f === 'tuna' ? 1 : 0.7, rad: 1.6, shade: 0.5, rim: 0.4, gloss: 0.5 });
  if (f === 'salmon') for (let k = 0; k < 3; k++) line(add, [[-15 + k * 5, -13], [-16.5 + k * 5, -6]], { name: 'Stripe', ramp: 'rice', tone: 0, w: 0.8, alpha: 0.7, clip: b.id });
  for (let i = 0; i < 4; i++) shape(add, [[1 + i * 3.2, -6], [2 + i * 3.2, -11], [4.6 + i * 3.2, -11.6], [4.2 + i * 3.2, -6]], { name: 'Fish slice', ramp: f, tone: (f === 'tuna' ? 0.9 : 0.6) + (i % 2) * 0.15, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.3 });
  hard(add, [[-20, -16.5], [14, -15], [18, -16.4], [14, -17.6], [-20, -18]], { name: 'Knife blade', ramp: 'chrome', ...MAT.chrome, tone: 0.5 });
  box(add, -30, -18.4, -19.6, -15.6, { name: 'Knife handle', ramp: 'cedar', tone: 1.4, rad: 1.2, shade: 0.4, rim: 0.3 });
  bowl(add, 17, -10, 6, 4, { ramp: 'glaze', inside: 'rice' });
  shape(add, [[11.5, -10], [14, -12.4], [17, -13], [20, -12.4], [22.5, -10]], { name: 'Rice in the bowl', ramp: 'rice', tone: 0.1, shade: 0.3, rim: 0.3 });
  void r;
  return { rests: 'shelf' };
}, { spec: { fish: ['tuna', 'salmon'] }, rests: 'shelf' });

export const FAMILIES = [nigiriFam, makiFam, plateStack, conveyor, counterFam, teaSet, soySet, boat, lanternFam, norenFam, riceTub, fishSign, bamboo, stoolFam, chefBoard];

// ---------- backgrounds ----------
// Round the conveyor belt: the harbour through the windows, the wall of wooden menu plaques and the tea taps, the
// belt running past near with its plates, lanterns hanging in front.
function sea(add, w, { tone = 0.9, ramp = 'glaze', y = 0 } = {}) {
  add({ name: 'Sea', type: 'path', soft: false, pts: rect(0, y, w, 120), ramp, tone, flat: true, outline: false, shade: 0 });
  for (let i = 0; i < 12; i++) {
    const x = (w * (i + 0.5)) / 12;
    const yy = y + 8 + (i % 4) * 9;
    add({ name: 'Wave light', type: 'line', pts: [[x - 9, yy], [x - 3, yy - 2], [x + 3, yy], [x + 9, yy - 2]], ramp, tone: 0.1, w: 1.2, alpha: 0.7, taper: true });
  }
}
function fishingBoat(add, x, y, k, ramp, r) {
  const a = moved(add, x, y, k);
  hard(a, [[-30, -10], [32, -10], [24, 2], [-24, 2]], { name: 'Boat hull', ramp, tone: 0.8, shade: 0.4, rim: 0.3 });
  line(a, [[-26, -6], [28, -6]], { name: 'Hull stripe', ramp: 'rice', tone: 0.1, w: 1.6 });
  box(a, -8, -26, 14, -10, { name: 'Cabin', ramp: 'rice', tone: 0.2, rad: 2, shade: 0.4, rim: 0.3 });
  box(a, -4, -22, 2, -16, { name: 'Cabin window', ramp: 'glaze', tone: 0.8, rad: 1, shade: 0.3, rim: 0.2 });
  line(a, [[16, -10], [16, -40]], { name: 'Mast', ramp: 'cedar', tone: 1.6, w: 1.6 });
  for (let i = 0; i < 3; i++) line(a, [[16, -38 + i * 8], [-26 + i * 4, -12]], { name: 'Flag line', ramp: 'nori', tone: 2, w: 0.6 });
  for (let i = 0; i < 4; i++) hard(a, [[16 - i * 7, -36 + i * 5.6], [12 - i * 7, -34.4 + i * 5.6], [15 - i * 7, -31.6 + i * 5.6]], { name: 'Flag', ramp: ['tuna', 'tamago', 'glaze', 'sencha'][i], tone: 0.8, shade: 0.3, rim: 0.2 });
  void r;
}
const beltBg = bgFamily(T, 'belt', 'Round the conveyor belt', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 4, y: -10, scale: 0.8, ramp: 'rice', under: 'lavender' });
  const out = layerBench();
  sea(out.add, W, { y: -30 });
  for (const [i, x] of spots(r, W, 3, 0.3).entries()) fishingBoat(out.add, x, -22, 0.9, ['tuna', 'glaze', 'sencha'][i], r);
  const wall = windowWall(seed + 3, W, { ramp: 'rice', lower: 'cedar', frame: 'cedar', n: 2, bayW: 170, winTop: -240, winBot: -128, texture: 'grain', tone: 0.3, lowerTone: 1, lowerTexture: 'grain', rail: 'nori', skirt: 'nori', cornice: 'cedar' });
  const glows = [];
  // wooden menu plaques across the top: each a fish or a roll painted on, a price
  const kinds = ['tuna', 'salmon', 'tamago', 'ebi', 'maki'];
  for (let i = 0; i < 12; i++) {
    const x = 26 + i * 53;
    box(wall.add, x - 20, -330, x + 20, -282, { name: 'Menu plaque', ramp: 'cedar', ...MAT.wood, tone: 0.5, rad: 2 });
    const k = kinds[i % kinds.length];
    if (k === 'maki') maki(wall.add, x, -300, 6, ['tuna', 'sencha']);
    else nigiri(wall.add, x, -300, k, 1.5);
    line(wall.add, [[x - 6, -288], [x + 6, -288]], { name: 'Price', ramp: 'tuna', tone: 1, w: 1.6 });
  }
  // the hot-water taps for tea on the piers
  for (const p of wall.centres) {
    const a2 = moved(wall.add, p.cx, -170, 1);
    box(a2, -14, -30, 14, 20, { name: 'Tea station', ramp: 'chrome', ...MAT.chrome, rad: 3 });
    box(a2, -10, -24, 10, -10, { name: 'Tea sign', ramp: 'sencha', tone: 0.8, rad: 2, shade: 0.3, rim: 0.3 });
    words(a2, 'TEA', 0, -20.5, 6, { ramp: 'rice', tone: 0.1, w: 1.1 });
    box(a2, -3, -6, 3, 4, { name: 'Tap', ramp: 'chrome', ...MAT.chrome, rad: 1 });
    glows.push({ x: p.cx, y: -190, r: 40, c: '#e8fff0', k: 0.3 });
  }
  for (const b of wall.bays) glows.push({ x: (b.x0 + b.x1) / 2, y: -340, r: 90, c: '#fff0d0', k: 0.3 });
  floorShade(wall.add, W, 0, 6, 'nori');
  // near: the belt running the whole way, the counter under it
  const near = layerBench();
  box(near.add, 0, -40, W, 30, { name: 'Counter front', ramp: 'cedar', ...MAT.wood, rad: 0, flat: true, outline: false });
  for (let x = 30; x < W; x += 64) line(near.add, [[x, -39], [x, 30]], { name: 'Board joint', ramp: 'cedar', tone: 2.2, w: 1, alpha: 0.6 });
  hard(near.add, rect(0, -46, W, -39), { name: 'Counter top', ramp: 'cedar', tone: 0.5, flat: true, outline: false, shade: 0 });
  hard(near.add, rect(0, -52, W, -46), { name: 'Rail', ramp: 'chrome', tone: 0.6, flat: true, outline: false, shade: 0 });
  hard(near.add, rect(0, -55, W, -51.5), { name: 'Belt', ramp: 'nori', tone: 0.8, flat: true, outline: false, shade: 0 });
  for (let x = 3; x < W; x += 6) line(near.add, [[x, -54.6], [x - 1, -52]], { name: 'Belt link', ramp: 'nori', tone: 1.8, w: 0.7 });
  for (let i = 0; i < 9; i++) {
    const x = 36 + i * 71;
    const c = PLATES[i % PLATES.length];
    const a2 = moved(near.add, x, -55, 1.25);
    dish(a2, 0, 0, 8, c);
    const kd = kinds[(i * 2) % kinds.length];
    if (kd === 'maki') {
      maki(a2, -2.6, -1.5, 2.6, ['tuna', 'sencha']);
      maki(a2, 2.6, -1.5, 2.6, ['salmon', 'tamago']);
    } else {
      nigiri(a2, -3, -1.5, kd, 0.62);
      nigiri(a2, 3.4, -1.5, kd, 0.62);
    }
  }
  const fg = layerBench();
  for (const lx of [100, 420]) {
    line(fg.add, [[lx, -10], [lx, 20]], { name: 'Cord', ramp: 'nori', tone: 3, w: 1.6 });
    paperLantern(fg.add, lx, 40, 14, 18, 'rice', true, { cap: 'nori', tasselRamp: 'tuna' });
  }
  return bgSet({
    theme: T, id: 'belt', seed: s, name: 'Round the conveyor belt', hint: 'a sushi bar by the harbour: plates riding the belt, menu plaques, boats through the windows',
    tags: ['interior', 'sushi', 'conveyor', 'harbour'],
    sky: skySet('city'),
    layers: [
      layerOf('clouds', 'Clouds', 0.04, 0.06, 110, cl, { haze: 0.1 }),
      layerOf('harbour', 'The harbour outside', 0.25, 0.22, 236, out.shapes, { haze: 0.3, main: 'glaze' }),
      layerOf('wall', 'The wall', 0.55, 0.5, 334, wall.shapes, { main: 'rice', accent: 'cedar', haze: 0, ink: 0.55 }),
      layerOf('belt', 'The belt', 0.85, 0.85, 360, near.shapes, { main: 'cedar', haze: 0, ink: 0.7 }),
    ],
    foreground: [{ id: 'lanterns', name: 'Lanterns close', scroll: 1.3, y: 0, w: W, main: 'rice', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('wall', glows)], { night: { tint: '#2c2c62', a: 0.22, glow: '#ffe0b0', ga: 0.05 }, dusk: { tint: '#6a4a8a', a: 0.15 } }),
  });
});
// The sushi bar on the harbour front: the sea and boats, the shop with its noren and lanterns, crates on the quay.
const harbourBg = bgFamily(T, 'harbour', 'Harbour front', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 4, y: 0, ramp: 'rice', under: 'lavender' });
  const far = hills(seed + 2, W, { amp: 40, ramp: 'sencha', tone: 1.2, trees: 5, treeRamp: 'sencha', treeH: 34 });
  const water = layerBench();
  sea(water.add, W, { y: 0 });
  for (const [i, x] of spots(r, W, 2, 0.3).entries()) fishingBoat(water.add, x, 14, 1, ['tuna', 'sencha'][i], r);
  const row = layerBench();
  const glows = [];
  const snow = [];
  // the shops on the quay: the sushi bar in the middle, a fishmonger and a tea house each side
  const shops = [{ x0: 20, x1: 190, sign: 'FISH', cloth: 'glaze' }, { x0: 230, x1: 430, sign: 'SUSHI', cloth: 'tuna', hero: true }, { x0: 470, x1: 620, sign: 'TEA', cloth: 'sencha' }];
  for (const sh of shops) quayShop(row.add, sh, glows, snow, r);
  const quay = layerBench();
  hard(quay.add, rect(0, 0, W, 60), { name: 'Quay', ramp: 'rice', tone: 1, flat: true, outline: false, shade: 0, texture: 'blocks', seed: 3 });
  hard(quay.add, rect(0, 0, W, 2), { name: 'Quay edge', ramp: 'rice', tone: 0.3, flat: true, outline: false, shade: 0 });
  for (const x of [60, 300, 560]) {
    crate(moved(quay.add, x, 0, 1), -16, -14, 16, 0, { ramp: 'cedar', slats: 2 });
    for (let k = 0; k < 3; k++) shape(quay.add, [[x - 11 + k * 8, -14], [x - 8 + k * 8, -19], [x - 3 + k * 8, -19.5], [x - 1 + k * 8, -14]], { name: 'Fish in the crate', ramp: k % 2 ? 'glaze' : 'salmon', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.5 });
  }
  for (const x of [180, 450]) {
    oval(quay.add, x, -6, 8, 6, { name: 'Bollard', ramp: 'nori', tone: 1.4, shade: 0.5, rim: 0.4 });
    line(quay.add, [[x, -8], [x + 60, 10]], { name: 'Mooring rope', ramp: 'cedar', tone: 1.4, w: 1.6 });
  }
  const fg = layerBench();
  for (const px of [40, 500]) {
    line(fg.add, [[px, 40], [px, -120]], { name: 'Pier post', ramp: 'nori', tone: 3, w: 12 });
    line(fg.add, [[px - 30, -100], [px + 30, -100]], { name: 'Rope', ramp: 'nori', tone: 3, w: 3 });
  }
  return bgSet({
    theme: T, id: 'harbour', seed: s, name: 'Harbour front', hint: 'the sushi bar on the quay, fishing boats and crates of fish, the hills across the bay',
    tags: ['outside', 'harbour', 'sea', 'sushi', 'boats'],
    sky: skySet('city'),
    layers: [
      layerOf('clouds', 'Clouds', 0.05, 0.08, 80, cl),
      layerOf('hills', 'Across the bay', 0.2, 0.16, 190, far.shapes, { main: 'sencha', haze: 0.5 }),
      layerOf('sea', 'The bay', 0.32, 0.28, 196, water.shapes, { main: 'glaze', haze: 0.12 }),
      layerOf('shops', 'The quay shops', 0.6, 0.55, 316, row.shapes, { main: 'cedar', haze: 0.04, ink: 0.6 }),
      layerOf('quay', 'The quay', 0.85, 0.85, 330, quay.shapes, { main: 'rice', haze: 0, ink: 0.65 }),
    ],
    foreground: [{ id: 'posts', name: 'Pier posts', scroll: 1.35, y: 380, w: W, main: 'nori', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('shops', glows)]),
    seasons: { winter: { layers: { shops: { add: snow } } }, spring: { swap: { sencha: 'rose' } }, autumn: { swap: { sencha: 'tamago' } } },
  });
});
function quayShop(add, { x0, x1, sign, cloth, hero }, glows, snow, r) {
  const H = hero ? 190 : 150;
  const cx = (x0 + x1) / 2;
  hard(add, rect(x0, -H, x1, 60), { name: 'Shop', ramp: hero ? 'rice' : 'cedar', tone: hero ? 0.4 : 0.9, shade: 0.4, rim: 0.3, texture: hero ? 'blocks' : 'grain', seed: Math.round(x0) });
  // a tiled roof with upturned ends
  hard(add, [[x0 - 14, -H + 6], [x0 - 4, -H - 4], [cx, -H - 26], [x1 + 4, -H - 4], [x1 + 14, -H + 6], [x1 + 6, -H + 4], [x0 - 6, -H + 4]], { name: 'Roof', ramp: 'nori', tone: 1.4, shade: 0.5, rim: 0.4, texture: 'tiles', seed: 2 });
  snow.push({ name: 'Snow', type: 'path', pts: [[x0 - 12, -H + 3], [x0 - 4, -H - 6], [cx, -H - 28], [x1 + 4, -H - 6], [x1 + 12, -H + 3], [cx, -H - 20]], ramp: 'rice', tone: 0, shade: 0.3, rim: 0.4 });
  // the window over the door, lit
  box(add, cx - 30, -H + 20, cx + 30, -H + 56, { name: 'Upper window', ramp: 'rice', tone: 0.6, rad: 2, shade: 0.3, rim: 0.3 });
  for (let x = cx - 26; x < cx + 30; x += 8) line(add, [[x, -H + 21], [x, -H + 55]], { name: 'Lattice', ramp: 'cedar', tone: 1.6, w: 1.2 });
  glows.push({ x: cx, y: -H + 38, r: 30, c: '#ffd890', k: 0.45 });
  // the sign over the door
  const sy = -H + 66;
  box(add, cx - 34, sy, cx + 34, sy + 18, { name: 'Sign board', ramp: hero ? 'cedar' : 'rice', tone: 0.6, rad: 2, shade: 0.4, rim: 0.4 });
  words(add, sign, cx, sy + 4.6, 9, { ramp: hero ? 'tuna' : 'nori', tone: 1, w: 1.6 });
  glows.push({ x: cx, y: sy + 9, r: 30, c: '#ffe6a8', k: 0.3 });
  // the doorway, its noren with waves, lanterns each side
  box(add, cx - 30, sy + 24, cx + 30, 0, { name: 'Doorway', ramp: 'tamago', tone: 0.6, rad: 1, shade: 0.4, rim: 0.2 });
  glows.push({ x: cx, y: (sy + 24) / 2, r: 40, c: '#ffcf80', k: 0.5 });
  for (let i = 0; i < 3; i++) {
    const px0 = cx - 34 + i * 22.6 + 0.6;
    const p = hard(add, rect(px0, sy + 22, px0 + 21.4, sy + 52), { name: 'Noren panel', ramp: cloth, tone: 1, shade: 0.5, rim: 0.3, texture: 'folds', seed: i });
    line(add, [...arc(px0 + 10.7, sy + 46, 7, 4, 180, 360, 8)], { name: 'Wave', ramp: 'rice', tone: 0.1, w: 1.4, clip: p.id });
  }
  for (const lx of [cx - 46, cx + 46]) {
    line(add, [[lx, sy + 18], [lx, sy + 26]], { name: 'Lantern cord', ramp: 'nori', tone: 2, w: 1 });
    const L = paperLantern(add, lx, sy + 38, 8, 11, hero ? 'tuna' : 'rice', true, { cap: 'nori', tassel: false });
    glows.push(...L.glows.map((g) => ({ ...g, r: 40, k: 0.5 })));
  }
  void r;
}
// The counter with its little garden: a wide window on raked gravel, a stone lantern, bamboo and a maple (its
// seasons), the chef's counter near.
const gardenBg = bgFamily(T, 'garden', 'Counter with a garden view', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 3, y: -20, ramp: 'rice', under: 'lavender' });
  const garden = layerBench();
  const gl = [];
  hard(garden.add, rect(0, -6, W, 80), { name: 'Raked gravel', ramp: 'rice', tone: 0.7, flat: true, outline: false, shade: 0 });
  for (let i = 0; i < 4; i++) garden.add({ name: 'Rake line', type: 'line', pts: wavy(0, W, 4 + i * 8, 1.2, 8, 64), ramp: 'rice', tone: 1.4, w: 1, alpha: 0.7 });
  hard(garden.add, rect(0, -60, W, -6), { name: 'Garden wall', ramp: 'rice', tone: 0.35, flat: true, outline: false, shade: 0 });
  hard(garden.add, rect(0, -66, W, -58), { name: 'Wall cap', ramp: 'nori', tone: 1.6, flat: true, outline: false, shade: 0, texture: 'tiles', seed: 4 });
  for (const [i, x] of [110, 430].entries()) {
    // a maple, then a stone lantern
    hard(garden.add, tube([[x, 0], [x - 6, -60], [x + 4, -110]], 6, 3), { name: 'Maple trunk', ramp: 'nori', tone: 1.8, shade: 0.5, rim: 0.3 });
    const circles = Array.from({ length: 6 }, (_, k) => ({ x: x - 50 + k * 20, y: -110 - Math.sin((k / 5) * Math.PI) * 26, r: 26 }));
    garden.add({ name: 'Maple crown', type: 'path', pts: unionPts(circles, 36), ramp: 'sencha', tone: 0.9, shade: 0.55, rim: 0.35, texture: 'leaves', seed: 7 + i });
    const lx = x + 120;
    box(garden.add, lx - 12, -8, lx + 12, 0, { name: 'Lantern foot', ramp: 'stone', tone: 1, rad: 1, shade: 0.4, rim: 0.3 });
    box(garden.add, lx - 4, -36, lx + 4, -8, { name: 'Lantern post', ramp: 'stone', tone: 0.9, rad: 1, shade: 0.4, rim: 0.3 });
    box(garden.add, lx - 10, -50, lx + 10, -36, { name: 'Lantern box', ramp: 'stone', tone: 0.8, rad: 1.4, shade: 0.4, rim: 0.3 });
    box(garden.add, lx - 5, -47, lx + 5, -39, { name: 'Lantern light', ramp: 'tamago', tone: 0.4, rad: 1, shade: 0.2, rim: 0.2 });
    hard(garden.add, [[lx - 16, -50], [lx, -62], [lx + 16, -50]], { name: 'Lantern roof', ramp: 'stone', tone: 1, shade: 0.5, rim: 0.4 });
    gl.push({ x: lx, y: -43, r: 30, c: '#ffd890', k: 0.5 });
    for (let k = 0; k < 4; k++) {
      const bx = x + 60 + k * 8;
      garden.add({ name: 'Bamboo', type: 'path', soft: false, pts: rrect(bx - 2, -120 - k * 6, bx + 2, 0, 1.8), ramp: 'sencha', tone: 0.6 + (k % 2) * 0.3, shade: 0.4, rim: 0.3 });
    }
  }
  const wall = windowWall(seed + 3, W, { ramp: 'rice', lower: 'cedar', frame: 'nori', n: 1, bayW: 420, winTop: -250, winBot: -110, texture: 'grain', tone: 0.3, lowerTone: 1, lowerTexture: 'grain', rail: 'nori', skirt: 'nori', cornice: 'cedar', mullions: false });
  for (const b of wall.bays) for (let x = b.x0 + 70; x < b.x1 - 20; x += 70) line(wall.add, [[x, b.y0], [x, b.y1]], { name: 'Window post', ramp: 'nori', tone: 1.2, w: 3 });
  const glows = [];
  const kx = wall.centres[0].cx;
  copyShapes(moved(wall.add, kx, -260, 1.3), fishSign.draft(2).shapes);
  glows.push({ x: kx, y: -240, r: 60, c: '#fff0d0', k: 0.3 });
  floorShade(wall.add, W, 0, 6, 'nori');
  const near = layerBench();
  box(near.add, 40, -40, 600, 10, { name: 'Counter front', ramp: 'cedar', ...MAT.wood, rad: 2 });
  box(near.add, 34, -46, 606, -39, { name: 'Counter top', ramp: 'cedar', ...MAT.wood, tone: 0.5, rad: 2 });
  copyShapes(moved(near.add, 150, -46, 1.2), chefBoard.draft(1).shapes);
  copyShapes(moved(near.add, 330, -46, 1.15), boat.draft(2).shapes);
  copyShapes(moved(near.add, 500, -46, 1.2), teaSet.draft(1).shapes);
  const fg = layerBench();
  for (const lx of [60, 380]) {
    line(fg.add, [[lx, -10], [lx, 24]], { name: 'Cord', ramp: 'nori', tone: 3, w: 1.6 });
    paperLantern(fg.add, lx, 44, 14, 18, 'rice', true, { cap: 'nori', tasselRamp: 'tuna' });
  }
  void r;
  return bgSet({
    theme: T, id: 'garden', seed: s, name: 'Counter with a garden view', hint: "the chef's counter before a wide window on a little garden: raked gravel, a stone lantern, a maple",
    tags: ['interior', 'sushi', 'garden', 'counter', 'seasons'],
    sky: skySet('garden'),
    layers: [
      layerOf('clouds', 'Clouds', 0.04, 0.06, 110, cl, { haze: 0.1 }),
      layerOf('garden', 'The little garden', 0.3, 0.26, 240, garden.shapes, { main: 'sencha', haze: 0.12, ink: 0.4 }),
      layerOf('wall', 'The window wall', 0.55, 0.5, 334, wall.shapes, { main: 'rice', accent: 'cedar', haze: 0, ink: 0.55 }),
      layerOf('counter', "The chef's counter", 0.85, 0.85, 360, near.shapes, { main: 'cedar', haze: 0, ink: 0.7 }),
    ],
    foreground: [{ id: 'lanterns', name: 'Lanterns close', scroll: 1.3, y: 0, w: W, main: 'rice', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('wall', glows), lampsBy('garden', gl)], { night: { tint: '#2c2c62', a: 0.24, glow: '#ffe0b0', ga: 0.05 } }),
    seasons: {
      spring: { layers: { garden: { ramps: { sencha: 'rose' } } } },
      autumn: { layers: { garden: { ramps: { sencha: 'tuna' } } } },
      winter: { layers: { garden: { ramps: { sencha: 'slate' } } } },
    },
  });
});

export const BACKGROUNDS = [beltBg, harbourBg, gardenBg];

// ---------- effects ----------
export const EFFECTS = [
  fxOf(T, 'tea_steam', 'Tea steam', { cat: 'ambient', element: 'water', size: 'tap', loop: true, dur: 3, tags: ['tea', 'steam', 'hot', 'calm'], layers: [
    { name: 'Steam curls', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 0.7, a1: 0.7, n: 4, w: 6, h: 2, s0: 3, s1: 8, rise: 30, sway: 4, swayHz: 1.4, cycles: 2, fin: 0.25, fout: 0.55, shape: 'mist', colors: ['#f6fff8', '#ffffff'], core: '#ffffff', seed: 7 },
  ] }),
  fxOf(T, 'wasabi_puff', 'Wasabi puff', { cat: 'impact', element: 'nature', size: 'hit', dur: 0.9, tags: ['wasabi', 'spicy', 'green', 'puff'], layers: [
    { name: 'Green puff', kind: 'puffs', t0: 0, t1: 0.7, ease: 'out', n: 6, s0: 4, s1: 9, a0: 0.9, a1: 0, spread0: 2, spread1: 16, color: '#a8e08a', core: '#f0ffe8', seed: 3 },
    { name: 'Zing sparkles', kind: 'icons', t0: 0.05, t1: 0.9, ease: 'out', n: 6, s0: 3, s1: 1.4, a0: 1, a1: 0, spread0: 4, spread1: 22, rise: 6, shape: 'sparkle', colors: ['#c8f0a8', '#ffffff'], core: '#ffffff', seed: 9 },
    { name: 'Little flames', kind: 'icons', t0: 0.1, t1: 0.8, ease: 'out', y: -8, n: 2, s0: 3, s1: 2, a0: 1, a1: 0, spread0: 2, spread1: 10, rise: 10, shape: 'flame', colors: ['#8ad06a'], core: '#f0ffe0', seed: 4 },
  ] }),
  fxOf(T, 'fresh_sparkle', 'Fresh!', { cat: 'feedback', element: 'water', size: 'tap', dur: 1, tags: ['fresh', 'fish', 'sparkle', 'pickup'], layers: [
    { name: 'Splash', kind: 'icons', t0: 0, t1: 0.7, ease: 'out', n: 5, s0: 3, s1: 2, a0: 1, a1: 0, spread0: 2, spread1: 16, rise: 6, fall: 10, shape: 'drop', colors: ['#8ad0ff', '#c8ecff'], core: '#ffffff', seed: 5 },
    { name: 'Sparkles', kind: 'icons', t0: 0.05, t1: 0.9, ease: 'out', y: -6, n: 5, s0: 3.2, s1: 1.4, a0: 1, a1: 0, spread0: 4, spread1: 18, shape: 'sparkle', colors: ['#ffffff', '#ffe6c8'], core: '#ffffff', seed: 12 },
    { name: 'Words', kind: 'text', t0: 0.05, t1: 1, ease: 'out', y: -24, s0: 7, s1: 8, a0: 1, a1: 0, fadeOut: 0.3, text: 'FRESH!', wave: 1.5, color: '#4a8ac8', core: '#e8f6ff' },
  ] }),
  fxOf(T, 'belt_glint', 'Belt glints', { cat: 'ambient', element: 'light', size: 'big', loop: true, dur: 2.4, tags: ['conveyor', 'shine', 'plates'], layers: [
    { name: 'Glints', kind: 'drift', t0: 0, t1: 2.4, ease: 'linear', a0: 0.9, a1: 0.9, w: 200, h: 16, n: 5, s0: 2.6, s1: 2.6, cycles: 0, xcycles: 1, twinkle: 0.6, twK: 3, shape: 'sparkle', colors: ['#ffffff', '#fff2d8'], core: '#ffffff', seed: 6 },
  ] }),
  fxOf(T, 'soy_ripple', 'Soy ripple', { cat: 'ambient', element: 'water', size: 'tap', loop: true, dur: 2, tags: ['soy', 'ripple', 'dip'], layers: [
    { name: 'Ripples', kind: 'ripples', t0: 0, t1: 2, ease: 'linear', s0: 10, s1: 10, a0: 0.7, a1: 0.7, n: 2, squash: 0.35, cycles: 2, color: '#a87860', core: '#f6e8d8' },
  ] }),
  fxOf(T, 'petal_fish', 'Lucky fish', { cat: 'pickup', element: 'water', size: 'hit', dur: 1.1, tags: ['pickup', 'fish', 'lucky', 'bubbles'], layers: [
    { name: 'Glow', kind: 'glow', t0: 0, t1: 0.5, ease: 'out', s0: 6, s1: 20, a0: 0.8, a1: 0, color: '#ffb48a', core: '#ffffff', add: true },
    { name: 'Bubbles', kind: 'icons', t0: 0, t1: 1, ease: 'out', n: 6, s0: 2.6, s1: 3.4, a0: 1, a1: 0, spread0: 3, spread1: 18, rise: 18, shape: 'bubble', colors: ['#a8dcff', '#d8f0ff'], core: '#ffffff', seed: 8 },
    { name: 'Coin', kind: 'glyph', t0: 0, t1: 1.1, ease: 'pop', y: -12, s0: 5, s1: 6, a0: 1, a1: 0, fadeOut: 0.3, shape: 'coin', flip: 2, color: '#ffd04a', core: '#fff6c8' },
  ] }),
];

export const PICKS = {
  props: [
    ['nigiri', 1], ['nigiri', 2], ['nigiri', 3],
    ['maki', 1], ['maki', 2],
    ['plate_stack', 1], ['plate_stack', 2], ['plate_stack', 3],
    ['conveyor', 1], ['conveyor', 2],
    ['counter', 1, ['night']], ['counter', 2, ['night']],
    ['tea', 1], ['tea', 2], ['tea', 3],
    ['soy_set', 1], ['soy_set', 2],
    ['boat', 1], ['boat', 2],
    ['lantern', 1, ['night']], ['lantern', 2, ['night']], ['lantern', 3, ['night']],
    ['noren', 1], ['noren', 2],
    ['rice_tub', 1], ['rice_tub', 2],
    ['fish_sign', 1], ['fish_sign', 2], ['fish_sign', 3],
    ['bamboo_planter', 1, ['autumn', 'winter']], ['bamboo_planter', 2, ['winter']],
    ['stool', 1], ['stool', 2],
    ['chef_board', 1], ['chef_board', 2],
  ],
  backgrounds: [['belt', 1], ['harbour', 1], ['garden', 1]],
};
