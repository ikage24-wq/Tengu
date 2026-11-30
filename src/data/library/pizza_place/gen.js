// Pizza place (docs/library.md, pack 14 "Food and treats"): brick oven, checked cloths. The theme's generators: its
// props in families (whole pizzas, slices, the brick oven, pizza boxes, checked tables, bentwood chairs, the dough
// counter, peels, the pantry (tomatoes, a cheese wheel, oil), the pizzeria sign, the chalk menu, the delivery trike, a
// herb window box, a striped awning, a garlic braid), its background sets (inside by the oven, the piazza, the vine
// terrace by the sea) and its effects. Drawn with the food pack's kit (../diner/kit.js). Pure functions of their seed.
import { family, DEG, rect, rrect, archTop, arc, vessel, domePts, bowlPts, scallops, drips, tube, sag, starPts, sparklePts, heartPts, ringLine, wavy, MAT, box, oval, line, shape, hard, shine, softShadow, words, neonWords, neonLine, mixHex, plate, stool, awning, stringLights, crate, fruit, table, board, clock, pottedPlant, moved, copyShapes, layerBench, unionPts, lumpPts, leafPts, paletteFrom, seeded } from '../diner/kit.js';
import { skySet, bgSet, bgFamily, fxOf, layerOf, lampsBy, lightsOf, clouds, hills, skyline, shopRow, street, lampPost, windowWall, pendant, floorShade, spots, roundTree, waveTop, lineOf } from '../diner/scenery.js';

const T = 'pizza_place';
const fam = (id, name, cat, tags, draw, o) => family(T, id, name, cat, tags, draw, o);

// Tomato red, golden dough, basil green (the keys), creamy mozzarella, dusty brick, white marble, chrome, olive glass.
export const BASES = {
  tomato: '#e8503a',
  dough: '#d8944e',
  basil: '#5a9a4a',
  cheese: { c: '#ffd860', s: 0.85 },
  brick: '#b4705a',
  marble: { c: '#f0e2d0', light: true, s: 0.32 },
  chrome: { c: '#c4cce0', light: true, s: 0.22 },
  olive: '#9aa848',
};
export const PALETTE = paletteFrom(BASES);

// ---------- the pizza (seen a little from above: an ellipse) ----------
// A pizza at (x, y) (its middle), rx across: crust, sauce, cheese, its toppings; `cut`: a slice missing.
function pizzaAt(add, x, y, rx, kind, r, o = {}) {
  const ry = rx * (o.flat ?? 0.42);
  const crust = oval(add, x, y, rx, ry, { name: 'Crust', ramp: 'dough', tone: 0.9, shade: 0.55, rim: 0.4, gloss: 0.2, cast: 0.3 });
  oval(add, x - rx * 0.05, y - ry * 0.12, rx * 0.88, ry * 0.8, { name: 'Crust top', ramp: 'dough', tone: 0.45, shade: 0.2, rim: 0, outline: false });
  const sauce = oval(add, x, y - ry * 0.04, rx * 0.8, ry * 0.72, { name: 'Sauce', ramp: 'tomato', tone: 0.9, shade: 0.4, rim: 0.2, gloss: 0.4, outline: false });
  // cheese: soft melted puddles over the sauce
  const blobs = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + r.range(-0.3, 0.3);
    const d = i === 0 ? 0 : r.range(0.25, 0.5);
    blobs.push({ x: x + Math.cos(a) * rx * d, y: y + Math.sin(a) * ry * d, r: rx * r.range(0.24, 0.32) });
  }
  hard(add, unionPts(blobs, 36).map(([px, py]) => [x + (px - x), y + (py - y) * 0.9]), { name: 'Melted cheese', ramp: 'cheese', tone: 0.6, shade: 0.4, rim: 0.3, gloss: 0.5, clip: sauce.id });
  // toppings, each sitting on the cheese
  const tops = [];
  const n = kind === 'margherita' ? 4 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r.range(-0.2, 0.2) + 0.4;
    const d = r.range(0.38, 0.6);
    tops.push([x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d - 0.4]);
  }
  if (kind === 'pepperoni') tops.forEach(([px, py], i) => {
    const p = oval(add, px, py, rx * 0.15, rx * 0.15 * 0.5, { name: 'Pepperoni', ramp: 'tomato', tone: 1.4, shade: 0.5, rim: 0.4, gloss: 0.5, cast: 0.3 });
    if (i % 2 === 0) shine(add, [[px - rx * 0.07, py - rx * 0.02], [px + rx * 0.03, py - rx * 0.05]], { w: 0.6, clip: p.id, alpha: 0.6 });
  });
  else if (kind === 'margherita') tops.forEach(([px, py], i) => add({ name: 'Basil leaf', type: 'path', pts: leafPts(px - rx * 0.1, py, rx * 0.26, rx * 0.11, -20 + i * 70), ramp: 'basil', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.4, cast: 0.3 }));
  else tops.forEach(([px, py], i) => {
    if (i % 3 === 0) {
      // a mushroom slice: a soft cap and stem
      hard(add, [...arc(px, py, rx * 0.12, rx * 0.08, 180, 360, 6), [px + rx * 0.05, py], [px + rx * 0.04, py + rx * 0.08], [px - rx * 0.04, py + rx * 0.08], [px - rx * 0.05, py]], { name: 'Mushroom', ramp: 'marble', tone: 1.4, shade: 0.4, rim: 0.4, cast: 0.3 });
    } else if (i % 3 === 1) {
      hard(add, tube([[px - rx * 0.1, py + rx * 0.02], [px, py - rx * 0.04], [px + rx * 0.1, py]], rx * 0.03), { name: 'Pepper strip', ramp: i % 2 ? 'basil' : 'cheese', tone: i % 2 ? 0.7 : 1.6, shade: 0.4, rim: 0.4, gloss: 0.5 });
    } else add({ name: 'Basil leaf', type: 'path', pts: leafPts(px - rx * 0.1, py, rx * 0.22, rx * 0.1, i * 50), ramp: 'basil', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.4 });
  });
  if (o.cut) {
    // one slice gone: the board shows through the gap
    hard(add, [[x, y], [x + rx * 1.05, y - ry * 0.25], [x + rx * 0.82, y + ry * 0.82]], { name: 'Slice gap', ramp: o.under ?? 'dough', tone: o.underTone ?? 1.3, shade: 0.3, rim: 0, gloss: 0, outline: false });
  }
  return crust;
}
// A slice (a wedge seen from above at an angle) at (x, y): its point toward `dir`, cheese dripping off its edge.
function sliceAt(add, x, y, L, kind, r, dir = 1) {
  const p = (u, v) => [x + u * dir, y + v];
  const wedge = hard(add, [p(0, 0), p(-L, -L * 0.34), p(-L * 1.04, -L * 0.1), p(-L * 1.0, L * 0.2), p(-L * 0.94, L * 0.26)], { name: 'Slice', ramp: 'tomato', tone: 0.9, shade: 0.45, rim: 0.3, gloss: 0.4 });
  hard(add, [p(-2, -0.3), p(-L * 0.9, -L * 0.3), p(-L * 0.9, L * 0.18), p(-L * 0.5, L * 0.1), p(-L * 0.4, L * 0.24), p(-L * 0.25, L * 0.05)], { name: 'Cheese', ramp: 'cheese', tone: 0.6, shade: 0.4, rim: 0.3, gloss: 0.5, clip: wedge.id });
  hard(add, tube([p(-L * 0.98, -L * 0.36), p(-L * 1.08, -L * 0.06), p(-L * 0.98, L * 0.27)], L * 0.08), { name: 'Crust edge', ramp: 'dough', tone: 0.7, shade: 0.5, rim: 0.4, gloss: 0.2 });
  hard(add, [p(-L * 0.42, L * 0.22), p(-L * 0.36, L * 0.42), ...arc(x - L * 0.33 * dir, y + L * 0.46, L * 0.05, L * 0.05, 180, 0, 4), p(-L * 0.28, L * 0.2)], { name: 'Cheese drip', ramp: 'cheese', tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.6 });
  if (kind === 'pepperoni') for (const [u, v] of [[-0.6, -0.12], [-0.35, 0.02], [-0.75, 0.12]]) oval(add, x + L * u * dir, y + L * v, L * 0.09, L * 0.06, { name: 'Pepperoni', ramp: 'tomato', tone: 1.4, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.3 });
  else for (const [u, v, a] of [[-0.6, -0.1, 20], [-0.4, 0.05, -40]]) add({ name: 'Basil leaf', type: 'path', pts: leafPts(x + L * u * dir, y + L * v, L * 0.2, L * 0.08, a), ramp: 'basil', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.4 });
  void r;
  return wedge;
}

const pizza = fam('pizza', 'Pizza', 'Food', ['food', 'pizza', 'hot', 'cheese'], ({ r, add, q }) => {
  const rx = q.rx;
  if (q.serve === 'board') {
    // on a round wooden board with a handle
    hard(add, tube([[rx * 0.92, -4.4], [rx + 9, -6.4]], 2.2, 2), { name: 'Board handle', ramp: 'walnut', ...MAT.wood, tone: 0.8 });
    oval(add, 0, -3.4, rx + 2.4, (rx + 2.4) * 0.42, { name: 'Wooden board', ramp: 'walnut', ...MAT.wood, tone: 0.8 });
  } else {
    oval(add, 0, -3, rx + 2.4, (rx + 2.4) * 0.42, { name: 'Pizza tray', ramp: 'chrome', ...MAT.chrome });
    for (const x of [-rx * 0.5, rx * 0.5]) box(add, x - 1.4, -2, x + 1.4, 0, { name: 'Tray foot', ramp: 'chrome', ...MAT.chrome, rad: 0.6 });
  }
  pizzaAt(add, 0, -5.4, rx, q.kind, r, { cut: q.cut, under: q.serve === 'board' ? 'walnut' : 'chrome', underTone: q.serve === 'board' ? 1 : 1.2 });
  const ids = [];
  for (const [dx, ph] of [[-4, 0], [3, 2]]) ids.push(add({ name: 'Steam', type: 'line', pts: Array.from({ length: 7 }, (_, i) => [dx + Math.sin(ph + i * 1.1) * 1.6, -10 - i * 1.8]), color: '#ffffff', w: 1.6, alpha: 0.5, taper: true, blur: 0.3 }).id);
  return { name: { margherita: 'Margherita pizza', pepperoni: 'Pepperoni pizza', veggie: 'Garden pizza' }[q.kind], moves: { kind: 'sway', parts: ids, pivot: [0, -10], period: 2.6, amount: 0.4 }, rests: 'shelf' };
}, { spec: { rx: [17, 22], kind: ['margherita', 'pepperoni', 'veggie'], serve: ['board', 'tray'], cut: [true, false] }, rests: 'shelf' });

const slice = fam('slice', 'Pizza slice', 'Food', ['food', 'pizza', 'slice', 'snack'], ({ r, add, q }) => {
  // a slice on a paper plate, a second waiting beside
  oval(add, 0, -1.6, 15, 4, { name: 'Paper plate', ramp: q.plate, tone: 0.2, shade: 0.4, rim: 0.4 });
  line(add, ringLine(0, -1.8, 12.6, 3, 20), { name: 'Plate ridge', ramp: q.plate, tone: 1, w: 0.7, alpha: 0.7 });
  hard(add, [[-16, -1], [-6, -4.6], [2, -2.6], [-8, 1.4]], { name: 'Napkin', ramp: 'tomato', tone: 0.4, shade: 0.4, rim: 0.3, texture: 'folds' });
  line(add, [[-13, -1.4], [-1, -3]], { name: 'Napkin fold', ramp: 'tomato', tone: 1, w: 0.6, alpha: 0.7 });
  sliceAt(add, 9, -4, 17, q.kind, r, 1);
  shine(add, [[-7.4, -9], [-1, -9.6]], { w: 0.8, alpha: 0.6 });
  if (q.two) sliceAt(add, -9, -2.6, 13, q.kind === 'pepperoni' ? 'margherita' : 'pepperoni', r, -1);
  return { rests: 'shelf', name: q.two ? 'Two slices' : 'Pizza slice' };
}, { spec: { kind: ['pepperoni', 'margherita'], plate: ['cheese', 'marble'], two: [false, true] }, rests: 'shelf' });

const oven = fam('oven', 'Brick oven', 'Kitchen', ['kitchen', 'oven', 'fire', 'brick', 'glow', 'warm'], ({ r, add, q, night, data }) => {
  data.main = q.brick;
  data.accent = 'dough';
  // a dome of bricks on a stone base, its arched mouth glowing with a fire and a pizza baking, a chimney, logs below
  const W = q.w / 2;
  box(add, -W - 4, -30, W + 4, 0, { name: 'Oven base', ramp: 'marble', tone: 1, rad: 2, shade: 0.5, rim: 0.4, texture: 'blocks', seed: 4 });
  box(add, -W * 0.7, -24, W * 0.7, -2, { name: 'Log nook', ramp: 'brick', tone: 2.6, rad: 3, shade: 0.4, rim: 0.2 });
  for (let i = 0; i < 4; i++) {
    const lx = -W * 0.55 + i * W * 0.37;
    oval(add, lx, -6 - (i % 2) * 6, 5, 4.2, { name: 'Log end', ramp: 'walnut', tone: 1, shade: 0.5, rim: 0.4 });
    line(add, ringLine(lx, -6 - (i % 2) * 6, 2.4, 2, 12), { name: 'Log ring', ramp: 'walnut', tone: 0.4, w: 0.7, alpha: 0.8 });
  }
  box(add, -W - 6, -34, W + 6, -28, { name: 'Hearth ledge', ramp: 'marble', tone: 0.6, rad: 1.6, shade: 0.4, rim: 0.4 });
  const dome = hard(add, [[-W, -34], ...arc(0, -34, W, W * 0.78, 180, 360, 16), [W, -34]], { name: 'Brick dome', ramp: 'main', tone: 1, shade: 0.6, rim: 0.4, texture: 'bricks', seed: 6 });
  void dome;
  // the arched mouth
  const mw = W * 0.5;
  const mh = W * 0.42;
  box(add, -mw - 4, -34 - mh - 3, mw + 4, -34, { name: 'Arch bricks', ramp: 'main', tone: 0.7, rad: mw, shade: 0.5, rim: 0.5, texture: 'bricks', seed: 2 });
  const mouth = box(add, -mw, -34 - mh, mw, -34, { name: 'Oven mouth', ramp: 'brick', tone: 3.2, rad: mw * 0.95, shade: 0.2, rim: 0 });
  oval(add, 0, -36, mw * 0.9, mh * 0.55, { name: 'Fire glow', color: night ? '#ffc070' : '#ffa860', flat: true, shade: 0, outline: false, alpha: night ? 0.85 : 0.7, blur: 2.5, clip: mouth.id });
  for (const [fx, fh] of [[-mw * 0.55, mh * 0.6], [-mw * 0.3, mh * 0.8], [-mw * 0.05, mh * 0.55]]) hard(add, [[fx - 3.4, -34], [fx - 1, -34 - fh * 0.6], [fx + 0.6, -34 - fh], [fx + 2.6, -34 - fh * 0.5], [fx + 3.6, -34]], { name: 'Flame', color: '#ffd27a', flat: true, shade: 0, outline: false, clip: mouth.id });
  pizzaAt(moved(add, mw * 0.4, -36, 0.42), 0, 0, 18, 'pepperoni', r);
  // the chimney, a little roof over its top
  box(add, W * 0.2, -34 - W * 0.78 - 16, W * 0.48, -34 - W * 0.62, { name: 'Chimney', ramp: 'main', tone: 1.1, rad: 1, shade: 0.5, rim: 0.4, texture: 'bricks', seed: 3 });
  box(add, W * 0.15, -34 - W * 0.78 - 20, W * 0.53, -34 - W * 0.78 - 15, { name: 'Chimney cap', ramp: 'marble', tone: 0.8, rad: 1, shade: 0.4, rim: 0.4 });
  const ids = [];
  for (const [dx, ph] of [[0, 0], [4, 2.2]]) ids.push(add({ name: 'Smoke', type: 'line', pts: Array.from({ length: 8 }, (_, i) => [W * 0.34 + dx + Math.sin(ph + i * 0.9) * 2.2, -34 - W * 0.78 - 22 - i * 3]), color: '#f0eaf4', w: 2.4, alpha: 0.5, taper: true, blur: 0.5 }).id);
  if (q.sign) {
    box(add, -W * 0.55, -34 - W * 0.62, W * 0.12, -34 - W * 0.46, { name: 'Oven plaque', ramp: 'tomato', tone: 0.9, rad: 2, shade: 0.4, rim: 0.4 });
    words(add, 'FORNO', -W * 0.21, -34 - W * 0.6, 4.2, { ramp: 'cheese', tone: 0.1, w: 0.8 });
  }
  void ids;
  return { glow: [{ x: 0, y: -40, r: night ? 90 : 60, c: '#ffa850', k: night ? 0.55 : 0.32, flicker: 0.25 }], moves: { kind: 'flicker', period: 1.6, amount: 0.3 } };
}, { spec: { brick: ['brick', 'tomato', 'dough'], w: [64, 84], sign: [true, false] }, night: true });

const boxes = fam('pizza_boxes', 'Pizza boxes', 'Food', ['food', 'pizza', 'boxes', 'delivery', 'takeaway'], ({ r, add, q, data }) => {
  data.main = q.box;
  // a stack of boxes printed with the shop's slice, the top one open with its pizza
  const n = q.n;
  for (let i = 0; i < n; i++) {
    const y1 = -i * 6.2;
    const dx = r.range(-1.4, 1.4);
    const b = box(add, -19 + dx, y1 - 6, 19 + dx, y1, { name: 'Pizza box', ramp: 'main', tone: 0.6, rad: 0.8, shade: 0.5, rim: 0.4, texture: 'grain', seed: i });
    line(add, [[-18 + dx, y1 - 3], [18 + dx, y1 - 3]], { name: 'Box seam', ramp: 'main', tone: 1.8, w: 0.6, alpha: 0.6, clip: b.id });
    hard(add, [[dx - 3, y1 - 0.8], [dx + 3, y1 - 0.8], [dx, y1 - 5.2]], { name: 'Printed slice', ramp: 'tomato', tone: 0.9, shade: 0.2, rim: 0, outline: false, clip: b.id });
  }
  const top = -n * 6.2;
  if (q.open) {
    // the lid standing open behind, the pizza showing
    const lid = hard(add, [[-19, top], [19, top], [17, top - 30], [-17, top - 30]], { name: 'Open lid', ramp: 'main', tone: 0.8, shade: 0.5, rim: 0.3, texture: 'grain', seed: 9 });
    words(add, 'PIZZA', 0, top - 22, 7, { ramp: 'tomato', tone: 1, w: 1.4, clip: lid.id });
    hard(add, [[-6, top - 8], [6, top - 8], [0, top - 15]], { name: 'Printed slice', ramp: 'tomato', tone: 0.9, shade: 0.2, rim: 0, outline: false, clip: lid.id });
    box(add, -19, top - 3.4, 19, top + 0.4, { name: 'Box tray', ramp: 'main', tone: 1, rad: 0.8, shade: 0.4, rim: 0.3 });
    pizzaAt(add, 0, top - 2.6, 15.5, q.kind, r, { flat: 0.3, cut: true, under: 'dough', underTone: 0.6 });
  }
  return { rests: 'shelf', name: q.open ? 'Open pizza box' : 'Pizza box stack' };
}, { spec: { box: ['cheese', 'dough', 'marble'], n: [2, 4], open: [true, true, false], kind: ['pepperoni', 'margherita', 'veggie'] }, rests: 'shelf' });

// A red and white checked cloth on a table from x0 to x1, its top at y, hanging `drop`.
function checkedCloth(add, x0, x1, y, drop, ramp = 'tomato') {
  const c = hard(add, [[x0, y - 1.5], [x1, y - 1.5], [x1 + 2, y + drop], ...scallops(x0 - 2, x1 + 2, y + drop, 6, 1.6).reverse()], { name: 'Checked cloth', ramp: 'marble', tone: 0.1, shade: 0.45, rim: 0.3, texture: 'folds', seed: 4 });
  const sq = 5;
  for (let x = x0 - 2, i = 0; x < x1 + 2; x += sq, i++) for (let yy = y - 1.5, j = 0; yy < y + drop + 2; yy += sq, j++) if ((i + j) % 2 === 0) hard(add, rect(x, yy, x + sq, yy + sq), { name: 'Check', ramp, tone: 0.9, shade: 0.3, rim: 0, outline: false, clip: c.id, alpha: 0.9 });
  return c;
}
const tableFam = fam('table', 'Checked table', 'Furniture', ['furniture', 'table', 'sit', 'gathering', 'cloth'], ({ r, add, q, night, data }) => {
  data.main = 'walnut';
  data.accent = q.check;
  // a little table in a checked cloth, a bottle candle, the parmesan and chili shakers
  for (const x of [-10, 10]) box(add, x - 1.6, -24, x + 1.6, 0, { name: 'Leg', ramp: 'walnut', ...MAT.wood, rad: 0.6 });
  box(add, -18, -27, 18, -23.5, { name: 'Table top', ramp: 'walnut', ...MAT.wood, rad: 1 });
  checkedCloth(add, -18, 18, -26, 9, q.check);
  // the candle in a round bottle in its straw jacket
  const bx = -8;
  const bot = hard(add, vessel(bx, -40, -27, 1.6, 4.6, { round: 2.6, belly: 2.4 }), { name: 'Bottle', ramp: 'olive', ...MAT.glass, alpha: 0.75, tone: 1 });
  hard(add, rect(bx - 6, -33, bx + 6, -26), { name: 'Straw jacket', ramp: 'dough', tone: 0.6, shade: 0.4, rim: 0.3, texture: 'weave', seed: 2, clip: bot.id });
  void bot;
  hard(add, rrect(bx - 1.2, -46, bx + 1.2, -40, 0.6), { name: 'Candle', ramp: 'cheese', tone: 0.2, shade: 0.3, rim: 0.3 });
  for (let i = 0; i < 2; i++) line(add, [[bx - 1.4 + i * 1.4, -41], [bx - 1.6 + i * 1.6, -37.5]], { name: 'Wax drip', ramp: 'cheese', tone: 0.3, w: 0.9 });
  hard(add, [[bx, -51], [bx - 1.4, -48], [bx, -46], [bx + 1.4, -48]], { name: 'Flame', color: night ? '#fff2c0' : '#ffd890', flat: true, shade: 0, outline: false, alpha: night ? 1 : 0.85 });
  // shakers
  for (const [sx, ramp] of [[6, 'cheese'], [11, 'tomato']]) {
    hard(add, vessel(sx, -33, -27, 1.8, 2, { round: 0.8 }), { name: ramp === 'cheese' ? 'Parmesan' : 'Chili flakes', ramp: 'chrome', ...MAT.glass, alpha: 0.6 });
    hard(add, rect(sx - 1.8, -31, sx + 1.8, -27.2), { name: 'Shaker fill', ramp, tone: 0.6, shade: 0.3, rim: 0, outline: false });
    hard(add, domePts(sx, -33, 2, 1.8, 6), { name: 'Shaker cap', ramp: 'chrome', ...MAT.chrome });
  }
  void r;
  return { glow: night ? [{ x: bx, y: -48, r: 40, c: '#ffd890', k: 0.45, flicker: 0.25 }] : [], moves: night ? { kind: 'flicker', period: 1.4, amount: 0.25 } : undefined };
}, { spec: { check: ['tomato', 'basil', 'tomato'] }, night: true });

const chair = fam('chair', 'Bentwood chair', 'Furniture', ['furniture', 'seat', 'sit', 'wood'], ({ add, q, data }) => {
  data.main = q.wood;
  data.accent = q.seat;
  // a curly bentwood chair: round seat, legs, a hoop and a loop back (facing right)
  const front = hard(add, tube([[7, -18], [7.6, -8], [8.6, 0]], 1.2, 1.4), { name: 'Front leg', ramp: 'main', tone: 1, shade: 0.5, rim: 0.4, gloss: 0.3 });
  void front;
  hard(add, tube([[-6, -18], [-7, -8], [-9, 0]], 1.2, 1.4), { name: 'Back leg', ramp: 'main', tone: 1.3, shade: 0.5, rim: 0.4, gloss: 0.3 });
  line(add, ringLine(0, -8, 7.4, 1.8, 18), { name: 'Leg hoop', ramp: 'main', tone: 1.2, w: 1.3 });
  box(add, -9, -21, 9, -17, { name: 'Seat rim', ramp: 'main', tone: 0.9, rad: 2, shade: 0.5, rim: 0.4, gloss: 0.3 });
  oval(add, 0, -21, 9, 2.4, { name: 'Seat', ramp: 'accent', tone: 0.6, shade: 0.4, rim: 0.3, texture: q.seat === 'dough' ? 'weave' : undefined, seed: 3 });
  hard(add, tube([[-6.4, -20], [-7.4, -32], [-6, -42], [-1.6, -45], [1, -40], [-1.6, -34], [-4, -32]], 1.2, 1.1), { name: 'Loop back', ramp: 'main', tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.3 });
  hard(add, tube([[-6.8, -36], [-4.2, -38], [-3.6, -34]], 0.8), { name: 'Back curl', ramp: 'main', tone: 1.1, shade: 0.4, rim: 0.3 });
  line(add, ringLine(0, -14, 6.2, 1.4, 16), { name: 'Upper hoop', ramp: 'main', tone: 1.4, w: 1 });
  for (const x of [8.6, -9]) oval(add, x, -0.4, 1.8, 0.8, { name: 'Foot cap', ramp: 'main', tone: 2, shade: 0.3, rim: 0.2 });
  line(add, ringLine(0, -21, 6.4, 1.5, 16), { name: 'Cushion seam', ramp: 'accent', tone: 1.4, w: 0.6, alpha: 0.7 });
  shine(add, [[-7.2, -24], [-7.4, -33], [-6, -41]], { w: 0.7, alpha: 0.6 });
  return {};
}, { spec: { wood: ['walnut', 'brick', 'basil'], seat: ['dough', 'tomato', 'walnut'] } });

const doughCounter = fam('dough_counter', 'Dough counter', 'Kitchen', ['kitchen', 'counter', 'dough', 'marble', 'flour'], ({ r, add, q }) => {
  // a marble-topped counter: dough balls, a dusting of flour, a rolling pin, the sauce bowl and ladle, a shaker
  const W = q.w / 2;
  box(add, -W, -30, W, 0, { name: 'Counter body', ramp: q.body, ...MAT.wood, rad: 1.4 });
  for (let i = 1; i < 3; i++) box(add, -W + 4 + (i - 1) * W, -26, -W + (i * W) - 2, -4, { name: 'Cupboard door', ramp: q.body, tone: 1.1, rad: 1.6, shade: 0.4, rim: 0.3, edge: 0.4 });
  for (let i = 0; i < 2; i++) oval(add, -W + W * 0.5 + i * W, -15, 1.2, 1.2, { name: 'Knob', ramp: 'chrome', ...MAT.chrome });
  box(add, -W - 2, -35, W + 2, -29.5, { name: 'Marble top', ramp: 'marble', tone: 0.3, rad: 1.4, shade: 0.4, rim: 0.4, gloss: 0.4 });
  line(add, wavy(-W, W * 0.4, -32.4, 0.6, 2, 12), { name: 'Marble vein', ramp: 'marble', tone: 1.6, w: 0.6, alpha: 0.6 });
  // flour dust: soft white patches (never specks)
  oval(add, -W * 0.3, -35.4, W * 0.42, 1.3, { name: 'Flour dust', ramp: 'marble', tone: 0, shade: 0, rim: 0, outline: false, alpha: 0.85, blur: 0.6 });
  for (let i = 0; i < q.balls; i++) {
    const bx = -W * 0.62 + i * 8.6;
    const d = hard(add, [...domePts(bx, -35, 4.6, 4.4, 10)], { name: 'Dough ball', ramp: 'cheese', tone: 0.4, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
    shine(add, [[bx - 2.6, -37], [bx - 1, -38.4]], { w: 0.8, alpha: 0.6, clip: d.id });
  }
  hard(add, tube([[W * 0.05, -37], [W * 0.5, -36.4]], 1.8), { name: 'Rolling pin', ramp: 'walnut', tone: 0.6, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
  for (const s of [-1, 1]) hard(add, tube([[W * 0.275 + s * W * 0.25, -36.8], [W * 0.275 + s * (W * 0.25 + 4), -36.6]], 0.9), { name: 'Pin handle', ramp: 'walnut', tone: 1.2, shade: 0.4, rim: 0.3 });
  const bw = W * 0.72;
  const b = hard(add, [...arc(bw, -35 - 1, 6, 5, 180, 0, 8)], { name: 'Sauce bowl', ramp: 'chrome', ...MAT.chrome });
  void b;
  oval(add, bw, -36, 6, 1.5, { name: 'Tomato sauce', ramp: 'tomato', tone: 0.9, shade: 0.3, rim: 0.3, gloss: 0.6 });
  hard(add, tube([[bw + 1, -36], [bw + 6, -46]], 0.8), { name: 'Ladle', ramp: 'chrome', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.4 });
  void r;
  return {};
}, { spec: { w: [66, 90], body: ['walnut', 'basil', 'tomato'], balls: [3, 4] } });

const peels = fam('peels', 'Pizza peels', 'Kitchen', ['kitchen', 'tools', 'wood', 'wall'], ({ r, add, q }) => {
  // peels leaning on the wall: wide round wooden paddles on long handles, a metal one
  const n = q.n;
  box(add, -n * 7 - 4, -70, n * 7 + 4, -66, { name: 'Peg rail', ramp: 'walnut', ...MAT.wood, rad: 1 });
  for (let i = 0; i < n; i++) oval(add, -((n - 1) * 12) / 2 + i * 12 + ((i - (n - 1) / 2) * 3), -66, 1.3, 1.3, { name: 'Peg', ramp: 'walnut', tone: 0.8, shade: 0.3, rim: 0.4 });
  for (let i = 0; i < n; i++) {
    const x = -((n - 1) * 12) / 2 + i * 12;
    const metal = i === n - 1 && q.metal;
    const lean = (i - (n - 1) / 2) * 3;
    hard(add, tube([[x + lean * 0.2, 0], [x + lean * 0.7, -36]], 1.3), { name: 'Peel handle', ramp: metal ? 'chrome' : 'walnut', tone: 0.9, shade: 0.5, rim: 0.4, gloss: metal ? 0.5 : 0.1 });
    const by = -50;
    const pad = hard(add, [...arc(x + lean, by, 8, 13, 180, 360, 10), [x + lean + 8, by + 6], [x + lean + 3, by + 14], [x + lean - 3, by + 14], [x + lean - 8, by + 6]], { name: metal ? 'Metal peel' : 'Wooden peel', ramp: metal ? 'chrome' : 'dough', ...(metal ? MAT.chrome : MAT.wood), tone: metal ? 0.7 : 0.8 });
    if (!metal && i === 0) oval(add, x + lean, by - 2, 3.4, 4.6, { name: 'Flour mark', ramp: 'marble', tone: 0, shade: 0, rim: 0, outline: false, alpha: 0.6, blur: 0.8, clip: pad.id });
    if (!metal) line(add, [[x + lean - 3, by - 10], [x + lean - 2, by + 10]], { name: 'Grain', ramp: 'dough', tone: 1.6, w: 0.6, alpha: 0.6, clip: pad.id });
    else shine(add, [[x + lean - 5, by - 6], [x + lean - 4, by + 6]], { w: 1, alpha: 0.6, clip: pad.id });
    line(add, [[x + lean * 0.7 - 0.8, -34], [x + lean * 0.7 + 0.8, -34]], { name: 'Handle band', ramp: metal ? 'chrome' : 'tomato', tone: 1, w: 1.4 });
  }
  void r;
  return { rests: 'wall', layer: 'back', contact: { x: 0, w: n * 14, a: 0.25 } };
}, { spec: { n: [2, 3], metal: [true, false] }, rests: 'wall', layer: 'back' });

const pantry = fam('pantry', 'Pantry', 'Food', ['food', 'ingredients', 'kitchen'], ({ r, add, q }) => {
  if (q.kind === 'tomatoes') {
    crate(add, -18, -14, 18, 0, { ramp: 'walnut', slats: 2 });
    words(add, 'POMODORI', 0, -9, 3.2, { ramp: 'tomato', tone: 1.2, w: 0.7 });
    const spots2 = [[-12, -16], [-4, -17.5], [4, -16.4], [12, -16.8], [-8, -21.5], [1, -22], [9, -21.6]];
    spots2.forEach(([x, y], i) => fruit(add, x, y, 4.4, 'tomato', { r, leaf: i % 2 ? 'basil' : null, gloss: 0.6, stemRamp: 'basil', tone: 1 }));
    return { name: 'Crate of tomatoes' };
  }
  if (q.kind === 'cheese') {
    // a big wheel of cheese with a wedge cut out, the wedge lying beside it, a knife, on a board
    box(add, -22, -2.4, 28, 0.6, { name: 'Cheese board', ramp: 'walnut', ...MAT.wood, rad: 1 });
    const wheel = box(add, -16, -14, 12, 0, { name: 'Cheese wheel', ramp: 'cheese', tone: 0.9, rad: 6, shade: 0.55, rim: 0.4, gloss: 0.2 });
    void wheel;
    oval(add, -2, -14, 14, 4.4, { name: 'Wheel top', ramp: 'cheese', tone: 0.4, shade: 0.3, rim: 0.3 });
    hard(add, [[-2, -14], [10, -16.6], [12, -12.6], [12, -2], [3, -1.2]], { name: 'Cut face', ramp: 'cheese', tone: 0.2, shade: 0.3, rim: 0.2 });
    hard(add, [[14, 0], [24, -2], [22, -8], [14, -6]], { name: 'Cheese wedge', ramp: 'cheese', tone: 0.3, shade: 0.45, rim: 0.4 });
    hard(add, [[14, -6], [22, -8], [21.4, -9.4], [14.4, -7.6]], { name: 'Wedge rind', ramp: 'cheese', tone: 1.3, shade: 0.3, rim: 0.2 });
    hard(add, [[-14, -18], [4, -21], [6, -19.6], [-14, -16.4]], { name: 'Knife blade', ramp: 'chrome', ...MAT.chrome });
    box(add, -21, -18.6, -13, -15.8, { name: 'Knife handle', ramp: 'walnut', tone: 1, rad: 1, shade: 0.4, rim: 0.3 });
    box(add, -12, -10, -4, -5, { name: 'Cheese label', ramp: 'tomato', tone: 0.9, rad: 1, shade: 0.3, rim: 0.3 });
    line(add, [[-14.6, -7], [11, -7]], { name: 'Rind line', ramp: 'cheese', tone: 1.6, w: 0.7, alpha: 0.6 });
    for (let i = 0; i < 3; i++) add({ name: 'Basil sprig', type: 'path', pts: leafPts(20 + i * 2, -8.4, 4.6, 2, -110 + i * 30), ramp: 'basil', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.3 });
    return { name: 'Cheese wheel' };
  }
  // the oil and the herbs: a tall olive-oil bottle, a jar of dried herbs, a garlic bulb, a sprig of basil
  softShadow(add, -8, 0, 5, 1.2);
  const b = hard(add, [[-11, 0], [-11.4, -16], [-9.4, -22], [-9, -30], [-7, -30], [-6.6, -22], [-4.6, -16], [-5, 0]], { name: 'Oil bottle', ramp: 'olive', ...MAT.glass, alpha: 0.75, tone: 0.8 });
  hard(add, rect(-12, -14, -4, 0), { name: 'Olive oil', ramp: 'olive', tone: 0.6, shade: 0.3, rim: 0, gloss: 0.4, clip: b.id, outline: false });
  box(add, -11, -12, -5, -5, { name: 'Label', ramp: 'cheese', tone: 0.2, rad: 0.6, shade: 0.3, rim: 0.2 });
  add({ name: 'Label olive', type: 'path', pts: leafPts(-9.6, -8.4, 3.4, 1.4, -20), ramp: 'olive', tone: 1.2, shade: 0.2, rim: 0, outline: false });
  box(add, -9.6, -33, -6.4, -29.6, { name: 'Cork', ramp: 'dough', tone: 0.9, rad: 0.8, shade: 0.4, rim: 0.3 });
  softShadow(add, 5, 0, 5, 1.2);
  const j = hard(add, vessel(5, -13, 0, 4.4, 4.6, { round: 1.4 }), { name: 'Herb jar', ramp: 'chrome', ...MAT.glass, alpha: 0.55 });
  hard(add, rect(0, -8, 10, 0), { name: 'Dried herbs', ramp: 'basil', tone: 1.4, shade: 0.3, rim: 0, texture: 'leaves', seed: 2, clip: j.id, outline: false });
  box(add, 0.4, -15.5, 9.6, -12.6, { name: 'Jar lid', ramp: 'tomato', tone: 0.9, rad: 1, shade: 0.4, rim: 0.4 });
  const g = shape(add, [[13, 0], [11.4, -3.6], [12.4, -7], [15, -9.4], [16, -12], [17, -9.4], [19.6, -7], [20.6, -3.6], [19, 0]], { name: 'Garlic bulb', ramp: 'marble', tone: 0.4, shade: 0.5, rim: 0.4, sharp: [0, 8] });
  for (const dx of [-1.6, 1.6]) line(add, [[16 + dx * 0.4, -10], [16 + dx * 1.6, -1]], { name: 'Clove line', ramp: 'marble', tone: 1.6, w: 0.6, alpha: 0.7, clip: g.id });
  for (let i = 0; i < 3; i++) add({ name: 'Basil sprig', type: 'path', pts: leafPts(-2 + i * 2, -1, 5, 2.2, -110 + i * 25), ramp: 'basil', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.3 });
  void r;
  return { name: 'Oil and herbs', rests: 'shelf' };
}, { spec: { kind: ['tomatoes', 'cheese', 'oil'] } });

const signFam = fam('sign', 'Pizzeria sign', 'Sign', ['sign', 'wall', 'glow', 'neon', 'shop'], ({ r, add, q, night, data }) => {
  data.main = q.board;
  // a round board painted like a pizza with the word across it; at night its neon edge lights up
  const R = q.r;
  const on = night;
  const glows = [];
  oval(add, 0, -R, R + 3, R + 3, { name: 'Sign rim', ramp: 'walnut', ...MAT.wood, tone: 1 });
  const face = oval(add, 0, -R, R, R, { name: 'Pizza face', ramp: 'dough', tone: 0.7, shade: 0.45, rim: 0.4 });
  oval(add, 0, -R, R * 0.82, R * 0.82, { name: 'Painted sauce', ramp: 'tomato', tone: 0.9, shade: 0.3, rim: 0.2, outline: false, clip: face.id });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    oval(add, Math.cos(a) * R * 0.55, -R + Math.sin(a) * R * 0.55, R * 0.14, R * 0.14, { name: 'Painted pepperoni', ramp: 'tomato', tone: 1.5, shade: 0.3, rim: 0.2, outline: false, clip: face.id });
  }
  box(add, -R - 6, -R - 7, R + 6, -R + 7, { name: 'Word banner', ramp: 'main', tone: 0.8, rad: 3, shade: 0.4, rim: 0.4 });
  words(add, q.text, 0, -R - 4.6, 9.2, { ramp: q.board === 'cheese' ? 'tomato' : 'cheese', tone: q.board === 'cheese' ? 1 : 0.1, w: 1.6 });
  if (q.neon) {
    const ring = arc(0, -R, R + 5.5, R + 5.5, 0, 360, 28);
    add({ name: 'Neon glow', type: 'line', pts: ring, color: '#ffd060', w: on ? 3.6 : 2.4, alpha: on ? 0.5 : 0.2, blur: on ? 1.4 : 0.8 });
    add({ name: 'Neon tube', type: 'line', pts: ring, color: on ? '#fff4c0' : '#ffe2a0', w: 1.2 });
    if (on) glows.push({ x: 0, y: -R, r: R * 5, c: '#ffc860', k: 0.42, flicker: 0.12 });
  }
  for (const s of [-1, 1]) line(add, [[s * R * 0.5, -2 * R - 10], [s * R * 0.4, -2 * R - 2]], { name: 'Hanging chain', ramp: 'chrome', tone: 1.4, w: 1 });
  line(add, [[-R * 0.5 - 4, -2 * R - 10], [R * 0.5 + 4, -2 * R - 10]], { name: 'Bracket arm', ramp: 'walnut', tone: 1.6, w: 2 });
  void r;
  return { glow: glows, moves: { kind: 'pendulum', pivot: [0, -2 * R - 10], period: 2, amount: 0.3 }, rests: 'wall', layer: 'back', contact: null, name: q.neon ? 'Neon pizzeria sign' : 'Pizzeria sign' };
}, { spec: { r: [15, 20], board: ['basil', 'tomato', 'cheese'], text: ['PIZZA', 'PIZZERIA', 'SLICE'], neon: [true, false] }, night: true, rests: 'wall', layer: 'back' });

const menuFam = fam('menu', 'Chalk menu', 'Sign', ['sign', 'menu', 'chalk', 'wall'], ({ r, add, q }) => {
  board(add, -24, -46, 24, 0, { frame: 'walnut', face: 'slate', title: q.title, rows: 4, r, titleSize: 5.6, chalk: '#fff6e8', titleColor: '#ffe2a0' });
  // a chalk pizza drawn in the corner
  line(add, ringLine(15, -10, 5, 5, 16), { name: 'Chalk pizza', color: '#ffd8b0', w: 0.9 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    line(add, [[15, -10], [15 + Math.cos(a) * 5, -10 + Math.sin(a) * 5]], { name: 'Chalk cut', color: '#ffd8b0', w: 0.7 });
  }
  return { rests: 'wall', layer: 'back', contact: null };
}, { spec: { title: ['MENU', 'TODAY', 'PIZZA'] }, rests: 'wall', layer: 'back' });

const trike = fam('delivery_trike', 'Delivery trike', 'Vehicle', ['vehicle', 'delivery', 'outdoor', 'bike'], ({ r, add, q, night, season, data }) => {
  data.main = q.paint;
  // a cargo trike: two wheels at the front under a big insulated box printed with a slice, one at the back, a flag
  for (const [wx, R] of [[-18, 7], [-4, 7], [22, 7.4]]) {
    oval(add, wx, -7, R, R, { name: 'Tyre', ramp: 'walnut', tone: 2.4, shade: 0.4, rim: 0.2 });
    oval(add, wx, -7, R * 0.62, R * 0.62, { name: 'Wheel', ramp: 'chrome', tone: 0.8, shade: 0.4, rim: 0.3, outline: false });
    oval(add, wx, -7, 1.4, 1.4, { name: 'Hub', ramp: 'chrome', ...MAT.chrome, outline: false });
  }
  line(add, [[-11, -10], [12, -14], [22, -7]], { name: 'Frame', ramp: 'main', tone: 0.9, w: 2.6 });
  line(add, [[12, -14], [14, -26]], { name: 'Seat post', ramp: 'main', tone: 1, w: 2.2 });
  box(add, 9, -28.6, 19, -25.6, { name: 'Saddle', ramp: 'walnut', tone: 1.2, rad: 1.4, shade: 0.4, rim: 0.4, gloss: 0.3 });
  line(add, [[-6, -16], [-2, -34], [4, -36]], { name: 'Handlebar', ramp: 'chrome', tone: 0.8, w: 1.6 });
  const b = box(add, -27, -36, 3, -14, { name: 'Pizza box carrier', ramp: 'main', ...MAT.paint, rad: 3, tone: 0.8 });
  box(add, -24, -33, 0, -17, { name: 'Box panel', ramp: 'cheese', tone: 0.3, rad: 2, shade: 0.3, rim: 0.3 });
  hard(add, [[-17, -19], [-7, -19], [-12, -30]], { name: 'Printed slice', ramp: 'tomato', tone: 0.9, shade: 0.2, rim: 0, outline: false });
  void b;
  line(add, [[-26, -36], [-26, -52]], { name: 'Flag pole', ramp: 'chrome', tone: 1, w: 1 });
  const flag = hard(add, [[-26, -52], [-16, -49], [-26, -46]], { name: 'Flag', ramp: 'basil', tone: 0.8, shade: 0.3, rim: 0.3 });
  oval(add, 4.4, -33, 1.6, 1.8, { name: 'Lamp', ramp: 'cheese', tone: night ? 0 : 0.4, shade: 0.3, rim: 0.4, gloss: 0.7 });
  if (night) hard(add, [[6, -34.5], [26, -40], [26, -26], [6, -31.5]], { name: 'Lamp beam', color: '#fff6d0', flat: true, shade: 0, outline: false, alpha: 0.2, blur: 2 });
  if (season === 'winter') shape(add, [[-27.5, -36], [-22, -39], [-2, -39], [3.5, -36], [-2, -37.2], [-22, -37.2]], { name: 'Snow', ramp: 'marble', tone: 0, shade: 0.3, rim: 0.4 });
  void r;
  return { glow: night ? [{ x: 14, y: -33, r: 46, c: '#fff2c0', k: 0.36 }] : [], moves: { kind: 'cloth', parts: [flag.id], pivot: [-26, -49], period: 1.2, amount: 0.4 }, contact: { x: 0, w: 58, a: 0.32 } };
}, { spec: { paint: ['tomato', 'basil', 'cheese'] }, night: true, seasons: ['winter'] });

const herbBox = fam('herb_box', 'Herb window box', 'Plant', ['plant', 'herbs', 'basil', 'window', 'outdoor'], ({ r, add, q, season, data }) => {
  data.main = q.box;
  // a terracotta window box of basil and rosemary: lush in spring and summer, a little leggy in autumn, snowy in winter
  const W = q.w / 2;
  const leaf = season === 'autumn' ? 'olive' : 'basil';
  const n = Math.round(W / 4);
  for (let i = 0; i < n; i++) {
    const x = -W + 4 + ((2 * W - 8) * i) / Math.max(1, n - 1);
    if (i % 3 === 2) {
      // rosemary: a tall stem with needle leaves along it
      line(add, [[x, -12], [x + r.range(-1, 1), -26]], { name: 'Rosemary stem', ramp: 'olive', tone: 1.6, w: 1 });
      for (let k = 0; k < 4; k++) add({ name: 'Rosemary leaves', type: 'path', pts: leafPts(x, -15 - k * 3, 3.4, 0.9, k % 2 ? -40 : -140), ramp: 'olive', tone: 1, shade: 0.3, rim: 0.3 });
    } else {
      const circles = [{ x, y: -17, r: 4 }, { x: x - 2.4, y: -14, r: 3.4 }, { x: x + 2.4, y: -14.4, r: 3.4 }];
      shape(add, unionPts(circles, 20), { name: 'Basil', ramp: leaf, tone: season === 'spring' ? 0.5 : 0.8, shade: 0.5, rim: 0.4, gloss: 0.4, texture: 'leaves', seed: i + 2 });
    }
  }
  if (season === 'summer') for (let i = 0; i < 3; i++) oval(add, -W * 0.6 + i * W * 0.6, -22, 1.4, 1.3, { name: 'Little flower', ramp: 'lavender', tone: 0.5, shade: 0.3, rim: 0.3 });
  const b = box(add, -W, -13, W, 0, { name: 'Window box', ramp: 'main', tone: 1, rad: 1.6, shade: 0.55, rim: 0.4, gloss: 0.1 });
  line(add, wavy(-W + 2, W - 2, -6.5, 0.8, 4, 20), { name: 'Painted wave', ramp: 'cheese', tone: 0.3, w: 1.2, clip: b.id });
  box(add, -W - 1.4, -14.5, W + 1.4, -11.5, { name: 'Box rim', ramp: 'main', tone: 0.6, rad: 1.2, shade: 0.4, rim: 0.4 });
  for (const x of [-W * 0.6, W * 0.6]) box(add, x - 1.6, 0, x + 1.6, 4, { name: 'Bracket', ramp: 'walnut', tone: 1.6, rad: 0.6, shade: 0.4, rim: 0.3 });
  if (season === 'winter') shape(add, [[-W - 1, -14], [-W + 5, -18], [W - 5, -18], [W + 1, -14]], { name: 'Snow', ramp: 'marble', tone: 0, shade: 0.3, rim: 0.4 });
  return { rests: 'wall', layer: 'back', contact: null, moves: { kind: 'sway', pivot: [0, -13], period: 3, amount: 0.2 } };
}, { spec: { box: ['brick', 'tomato', 'basil'], w: [34, 50] }, seasons: ['spring', 'summer', 'autumn', 'winter'], rests: 'wall', layer: 'back' });

const awningFam = fam('awning', 'Striped awning', 'Outdoor', ['outdoor', 'awning', 'shop', 'wall', 'cloth'], ({ r, add, q, season }) => {
  const W = q.w / 2;
  for (const s of [-1, 1]) line(add, [[s * (W - 4), -2], [s * (W - 1), 14]], { name: 'Awning arm', ramp: 'chrome', tone: 1.2, w: 1.2 });
  const a = awning(add, -W, W, 0, 15, Math.round(W / 5), q.a, 'marble', { scallop: 3 });
  words(add, q.text, 0, 3.6, 6.4, { ramp: q.a === 'marble' ? 'tomato' : 'marble', tone: q.a === 'marble' ? 1 : 0.05, w: 1.2, clip: a.id });
  if (season === 'winter') shape(add, [[-W + 1, 0.4], [-W + 5, -3.4], [W - 5, -3.4], [W - 1, 0.4]], { name: 'Snow', ramp: 'marble', tone: 0, shade: 0.3, rim: 0.4 });
  void r;
  return { rests: 'wall', layer: 'back', contact: null, moves: { kind: 'cloth', pivot: [0, 0], period: 2.4, amount: 0.2 } };
}, { spec: { a: ['tomato', 'basil', 'tomato'], w: [56, 80], text: ['PIZZA', 'TRATTORIA', 'FORNO'] }, seasons: ['winter'], rests: 'wall', layer: 'back' });

const braid = fam('garlic_braid', 'Garlic braid', 'Kitchen', ['kitchen', 'hanging', 'garlic', 'chili'], ({ r, add, q }) => {
  // a braid of garlic bulbs hanging from a hook, a few red chillies tied in
  line(add, [[0, 0], [0, 6]], { name: 'String', ramp: 'dough', tone: 1.4, w: 1 });
  oval(add, 0, 1, 1.6, 1.6, { name: 'Hook', ramp: 'chrome', ...MAT.chrome });
  hard(add, tube([[0, 6], [0.6, 20], [-0.4, 34], [0.4, 48]], 2.4, 1.6), { name: 'Braided stalks', ramp: 'dough', tone: 0.8, shade: 0.4, rim: 0.3, texture: 'weave', seed: 3 });
  const n = q.n;
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    const x = s * 4.8;
    const y = 12 + i * (36 / n);
    if (q.chili && i % 3 === 1) {
      hard(add, tube([[x - s * 1, y - 1], [x + s * 2, y + 6], [x + s * 1, y + 10]], 1.6, 0.6), { name: 'Chilli', ramp: 'tomato', tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.6 });
      continue;
    }
    const g = shape(add, [[x, y + 5.5], [x - 4, y + 3.4], [x - 4.4, y], [x - 2, y - 3.4], [x, y - 5], [x + 2, y - 3.4], [x + 4.4, y], [x + 4, y + 3.4]], { name: 'Garlic bulb', ramp: 'marble', tone: 0.3, shade: 0.5, rim: 0.4, cast: 0.3 });
    line(add, [[x, y - 4.6], [x - 1, y + 4.8]], { name: 'Clove line', ramp: 'marble', tone: 1.5, w: 0.6, alpha: 0.7, clip: g.id });
  }
  void r;
  return { rests: 'hang', contact: null, moves: { kind: 'pendulum', pivot: [0, 0], period: 2, amount: 0.4 } };
}, { spec: { n: [6, 8], chili: [true, false] }, rests: 'hang' });

export const FAMILIES = [pizza, slice, oven, boxes, tableFam, chair, doughCounter, peels, pantry, signFam, menuFam, trike, herbBox, awningFam, braid];

// ---------- backgrounds ----------
// Inside by the oven: brick walls, the oven glowing at the back, shelves of jars, the street through arched windows,
// checked tables near.
const insideBg = bgFamily(T, 'inside', 'Pizzeria inside', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 3, y: -10, scale: 0.8, ramp: 'cheese', under: 'lavender' });
  const out = layerBench();
  const sk = skyline(seed + 2, W, { ramp: 'dough', tone: 0.8, h: 100, n: 8, bottom: 60 });
  for (const sh of sk.shapes) out.shapes.push(sh);
  const wall = windowWall(seed + 3, W, { ramp: 'brick', lower: 'walnut', frame: 'walnut', n: 2, bayW: 110, winTop: -236, winBot: -124, texture: 'bricks', tone: 0.7, lowerTone: 1.1, lowerTexture: 'grain', rail: 'walnut', skirt: 'walnut', cornice: 'marble', mullions: false });
  const glows = [];
  for (const b of wall.bays) {
    // arched tops on the windows: a brick arch over each
    hard(wall.add, [[b.x0 - 8, b.y0 + 2], ...arc((b.x0 + b.x1) / 2, b.y0 + 2, (b.x1 - b.x0) / 2 + 8, 26, 180, 360, 12), [b.x1 + 8, b.y0 + 2], [b.x1 + 2, b.y0 + 2], ...arc((b.x0 + b.x1) / 2, b.y0 + 2, (b.x1 - b.x0) / 2 + 2, 20, 360, 180, 12), [b.x0 - 2, b.y0 + 2]], { name: 'Brick arch', ramp: 'brick', tone: 1.3, shade: 0.4, rim: 0.3, texture: 'bricks', seed: 5 });
    copyShapes(moved(wall.add, (b.x0 + b.x1) / 2, b.y1, 1.2), herbBox.draft(1, null, { season: 'summer' }).shapes);
  }
  // the oven in the middle pier, shelves of jars on the other
  const [p0, p1] = wall.centres;
  copyShapes(moved(wall.add, p1.cx, 0, 1.5), oven.draft(1, null, { time: 'night' }).shapes);
  glows.push({ x: p1.cx, y: -60, r: 120, c: '#ffa850', k: 0.55 });
  for (const yy of [-250, -200]) {
    box(wall.add, p0.cx - 60, yy, p0.cx + 60, yy + 5, { name: 'Shelf', ramp: 'walnut', ...MAT.wood, rad: 1 });
    for (let k = 0; k < 6; k++) {
      const jx = p0.cx - 50 + k * 20;
      const j = hard(wall.add, vessel(jx, yy - 18, yy, 6, 6, { round: 1.6 }), { name: 'Jar', ramp: 'chrome', ...MAT.glass, alpha: 0.55 });
      hard(wall.add, rect(jx - 7, yy - 12, jx + 7, yy), { name: 'Jar fill', ramp: ['tomato', 'olive', 'cheese', 'basil', 'dough', 'tomato'][k], tone: 0.8, shade: 0.3, rim: 0, outline: false, clip: j.id, texture: k % 2 ? 'leaves' : undefined });
      box(wall.add, jx - 6.4, yy - 21, jx + 6.4, yy - 17.5, { name: 'Jar lid', ramp: k % 2 ? 'tomato' : 'basil', tone: 0.8, rad: 1, shade: 0.4, rim: 0.3 });
    }
  }
  copyShapes(moved(wall.add, p0.cx, -110, 1.3), menuFam.draft(1).shapes);
  for (const b of wall.bays) glows.push(pendant(wall.add, (b.x0 + b.x1) / 2, -420, 160, { shade: 'tomato', kind: 'cone', size: 1.2 }));
  floorShade(wall.add, W, 0, 6, 'walnut');
  const near = layerBench();
  for (const [i, x] of [110, 330, 540].entries()) {
    const a2 = moved(near.add, x, 0, 1.5);
    copyShapes(moved(a2, -24, 0, 1), chair.draft(i + 1).shapes);
    copyShapes(moved(a2, 24, 0, 1, null, true), chair.draft(i + 2).shapes);
    copyShapes(a2, tableFam.draft(i + 1).shapes);
  }
  const fg = layerBench();
  copyShapes(moved(fg.add, 120, 0, 1.6), braid.draft(1).shapes);
  copyShapes(moved(fg.add, 470, 0, 1.6), braid.draft(2).shapes);
  void r;
  return bgSet({
    theme: T, id: 'inside', seed: s, name: 'Pizzeria inside', hint: 'brick walls round a glowing oven, shelves of jars, checked tables',
    tags: ['interior', 'pizza', 'oven', 'brick', 'cosy'],
    sky: skySet('warm'),
    layers: [
      layerOf('clouds', 'Clouds', 0.04, 0.06, 120, cl, { haze: 0.1 }),
      layerOf('street', 'The street outside', 0.25, 0.22, 226, out.shapes, { haze: 0.35, main: 'dough' }),
      layerOf('wall', 'The brick wall', 0.55, 0.5, 334, wall.shapes, { main: 'brick', accent: 'walnut', haze: 0, ink: 0.55 }),
      layerOf('tables', 'The tables', 0.85, 0.85, 360, near.shapes, { main: 'walnut', haze: 0, ink: 0.7 }),
    ],
    foreground: [{ id: 'braids', name: 'Garlic braids close', scroll: 1.3, y: 0, w: W, main: 'dough', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('wall', glows), lampsBy('street', sk.glows)], { night: { tint: '#30285e', a: 0.22, glow: '#ffc070', ga: 0.06 }, dusk: { tint: '#6a4a8a', a: 0.15 } }),
  });
});
// The piazza: pastel houses with shutters and flower balconies, the pizzeria with its awning and tables outside, a
// fountain, string lights; cypress hills far.
function cypress(add, x, y, h, ramp, tone = 1.6) {
  add({ name: 'Cypress', type: 'path', pts: [[x, y - h], [x - h * 0.1, y - h * 0.75], [x - h * 0.13, y - h * 0.35], [x - h * 0.1, y], [x + h * 0.1, y], [x + h * 0.13, y - h * 0.35], [x + h * 0.1, y - h * 0.75]], ramp, tone, flat: true, outline: false, shade: 0 });
}
function pizzeriaFront(add, x0, x1, { glows, snow, r }) {
  const cx = (x0 + x1) / 2;
  const H = 190;
  hard(add, rect(x0 + 2, -H, x1 - 2, 60), { name: 'Pizzeria', ramp: 'cheese', tone: 0.8, shade: 0.4, rim: 0.3, texture: 'blocks', seed: 8 });
  hard(add, [[x0 - 4, -H], [x1 + 4, -H], [x1 + 4, -H - 8], [x0 - 4, -H - 8]], { name: 'Cornice', ramp: 'brick', tone: 1, shade: 0.4, rim: 0.4 });
  snow.push({ name: 'Snow', type: 'path', pts: [...arc(cx, -H - 8, (x1 - x0) / 2 + 4, 4.5, 180, 360, 10), [x1 + 4, -H - 7], [x0 - 4, -H - 7]], ramp: 'marble', tone: 0, shade: 0.3, rim: 0.4 });
  for (const wx of [x0 + 40, cx, x1 - 40]) {
    box(add, wx - 13, -H + 26, wx + 13, -H + 70, { name: 'Window', ramp: 'chrome', tone: 1.2, rad: 12, shade: 0.4, rim: 0.3, gloss: 0.4 });
    for (const s of [-1, 1]) hard(add, rect(wx + s * 13, -H + 26, wx + s * 22, -H + 70), { name: 'Shutter', ramp: 'basil', tone: 0.9, shade: 0.4, rim: 0.3, texture: 'stripes' });
    box(add, wx - 16, -H + 70, wx + 16, -H + 75, { name: 'Balcony box', ramp: 'brick', tone: 0.9, rad: 1, shade: 0.4, rim: 0.3 });
    for (let f = 0; f < 4; f++) oval(add, wx - 12 + f * 8, -H + 69, 3, 2.6, { name: 'Geraniums', ramp: f % 2 ? 'tomato' : 'rose', tone: 0.8, shade: 0.4, rim: 0.3 });
    glows.push({ x: wx, y: -H + 48, r: 22, c: '#ffd890', k: 0.42 });
  }
  // the big shop window, the awning, the round sign
  box(add, x0 + 18, -88, x1 - 18, -10, { name: 'Shop window', ramp: 'chrome', tone: 1.1, rad: 3, shade: 0.4, rim: 0.3, gloss: 0.5 });
  copyShapes(moved(add, x0 + 70, -10, 1.2), oven.draft(3, null, { time: 'night' }).shapes);
  glows.push({ x: x0 + 70, y: -50, r: 60, c: '#ffa850', k: 0.6 });
  box(add, x1 - 60, -84, x1 - 26, 1, { name: 'Door', ramp: 'basil', tone: 1.1, rad: 3, shade: 0.5, rim: 0.4, texture: 'grain' });
  awning(add, x0 + 6, x1 - 6, -112, 18, 10, 'tomato', 'marble', { scallop: 3.4 });
  snow.push({ name: 'Snow', type: 'path', pts: [...arc(cx, -112, (x1 - x0) / 2 - 8, 4, 180, 360, 10), [x1 - 9, -111], [x0 + 9, -111]], ramp: 'marble', tone: 0, shade: 0.3, rim: 0.4 });
  words(add, 'PIZZERIA', cx, -137, 12, { ramp: 'tomato', tone: 1, w: 2 });
  glows.push({ x: cx, y: -131, r: 60, c: '#ffe6a8', k: 0.3 });
  void r;
}
const piazzaBg = bgFamily(T, 'piazza', 'The piazza', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 4, y: 0, ramp: 'cheese', under: 'lavender' });
  const far = hills(seed + 2, W, { amp: 40, ramp: 'olive', tone: 1.1, trees: 0, bottom: 160 });
  for (const x of spots(r, W, 9, 0.35)) cypress((sh) => (far.shapes.push({ id: `c${far.shapes.length + 1}`, ...sh }), sh), x, far.top(x) + 6, r.range(40, 64), 'basil');
  const row = shopRow(seed + 3, W, { ramps: ['peach', 'butter', 'rose', 'cheese', 'sky'], awnings: ['basil', 'tomato', 'sky', 'brick'], signs: ['GELATO', 'BOOKS', 'CAFE', 'FLOWERS', 'BAKERY'], hero: { w: 250, draw: pizzeriaFront }, frame: 'marble', roof: 'brick', stone: 'marble' });
  const near = layerBench();
  const ng = [];
  hard(near.add, rect(0, 0, W, 60), { name: 'Cobbles', ramp: 'marble', tone: 1.1, flat: true, outline: false, shade: 0, texture: 'blocks', seed: 5 });
  // the fountain
  const fx = 470;
  box(near.add, fx - 46, -16, fx + 46, 0, { name: 'Fountain basin', ramp: 'marble', tone: 0.6, rad: 4, shade: 0.5, rim: 0.4, texture: 'blocks', seed: 2 });
  oval(near.add, fx, -16, 44, 5, { name: 'Basin water', ramp: 'chrome', tone: 1.4, shade: 0.3, rim: 0.3, gloss: 0.6 });
  box(near.add, fx - 5, -50, fx + 5, -16, { name: 'Fountain post', ramp: 'marble', tone: 0.6, rad: 2, shade: 0.5, rim: 0.4 });
  hard(near.add, arc(fx, -50, 18, 6, 0, 180, 10), { name: 'Top bowl', ramp: 'marble', tone: 0.5, shade: 0.5, rim: 0.4 });
  for (const sgn of [-1, 1]) line(near.add, [[fx, -56], [fx + sgn * 10, -64], [fx + sgn * 20, -48], [fx + sgn * 26, -20]], { name: 'Water arc', color: '#cfeaff', w: 2, alpha: 0.75 });
  // tables outside with umbrellas, string lights over
  for (const [i, x] of [90, 250].entries()) {
    const a2 = moved(near.add, x, 0, 1.2);
    copyShapes(moved(a2, -24, 0, 1), chair.draft(i + 3).shapes);
    copyShapes(moved(a2, 24, 0, 1, null, true), chair.draft(i + 4).shapes);
    copyShapes(a2, tableFam.draft(i + 2).shapes);
    line(a2, [[0, -26], [0, -76]], { name: 'Umbrella pole', ramp: 'marble', tone: 0.8, w: 1.6 });
    awning(a2, -30, 30, -84, 10, 6, i ? 'basil' : 'tomato', 'marble', { scallop: 2.4, slope: 18 });
    ng.push({ x, y: -50, r: 30, c: '#ffd890', k: 0.35 });
  }
  ng.push(...stringLights(near.add, [0, -150], [320, -150], 26, 9, ['#ffe28a', '#ffc8a0', '#fff4d0'], true, { wire: 'walnut' }));
  ng.push(...stringLights(near.add, [320, -150], [640, -150], 26, 9, ['#ffe28a', '#ffc8a0', '#fff4d0'], true, { wire: 'walnut' }));
  const fg = layerBench();
  for (const px of [20, 560]) {
    const circles = Array.from({ length: 4 }, (_, i) => ({ x: px + i * 18, y: -30 - Math.sin((i / 3) * Math.PI) * 14, r: 18 }));
    fg.add({ name: 'Oleander bush', type: 'path', pts: unionPts(circles, 32, 10), ramp: 'basil', tone: 3, shade: 0.4, rim: 0.2 });
    fg.add({ name: 'Pot', type: 'path', soft: false, pts: [[px - 6, 30], [px - 2, -6], [px + 58, -6], [px + 62, 30]], ramp: 'brick', tone: 3, shade: 0.3, rim: 0.2 });
  }
  return bgSet({
    theme: T, id: 'piazza', seed: s, name: 'The piazza', hint: 'a sunny square: the pizzeria and its awning, tables out, a fountain, string lights, cypress hills',
    tags: ['outside', 'square', 'pizza', 'town', 'fountain'],
    sky: skySet('warm'),
    layers: [
      layerOf('clouds', 'Clouds', 0.05, 0.08, 80, cl),
      layerOf('hills', 'Cypress hills', 0.2, 0.16, 216, far.shapes, { main: 'olive', haze: 0.45 }),
      layerOf('shops', 'The square', 0.6, 0.55, 304, row.shapes, { main: 'cheese', haze: 0.04, ink: 0.6 }),
      layerOf('square', 'Tables and the fountain', 0.85, 0.85, 340, near.shapes, { main: 'marble', haze: 0, ink: 0.65 }),
    ],
    foreground: [{ id: 'bushes', name: 'Oleanders close', scroll: 1.35, y: 372, w: W, main: 'basil', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('shops', row.glows), lampsBy('square', ng, { dusk: 0.8 })]),
    seasons: { winter: { layers: { shops: { add: row.snow } } }, autumn: { swap: { olive: 'dough' } } },
  });
});
// The vine terrace by the sea: a pergola heavy with vines (its seasons), tables, string lights, a white town and the
// sea below.
const terraceBg = bgFamily(T, 'terrace', 'Vine terrace by the sea', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 3, y: -30, ramp: 'cheese', under: 'lavender' });
  const town = layerBench();
  const tg = [];
  town.add({ name: 'Sea', type: 'path', soft: false, pts: rect(0, -20, W, 100), ramp: 'chrome', tone: 2, flat: true, outline: false, shade: 0 });
  for (let i = 0; i < 10; i++) town.add({ name: 'Wave light', type: 'line', pts: [[i * 64 + 10, -10 + (i % 3) * 8], [i * 64 + 30, -12 + (i % 3) * 8]], ramp: 'chrome', tone: 0.6, w: 1.2, alpha: 0.7, taper: true });
  const hillTop = waveTop(r, W, 50, [1, 2]);
  town.add({ name: 'Headland', type: 'path', soft: false, pts: [...lineOf((x) => hillTop(x) - 30, W, 10), [W, -18], [0, -18]], ramp: 'olive', tone: 1, flat: true, outline: false, shade: 0 });
  for (let i = 0; i < 26; i++) {
    const x = (W * (i + r.range(0.1, 0.9))) / 26;
    const y = hillTop(x) - 30 + r.range(6, 26);
    const hw = r.range(5, 9);
    town.add({ name: 'White house', type: 'path', soft: false, pts: rrect(x - hw, y - hw * 1.2, x + hw, y + 6, 1), ramp: 'marble', tone: 0.2, flat: true, outline: false, shade: 0 });
    town.add({ name: 'Roof', type: 'path', soft: false, pts: [[x - hw - 1, y - hw * 1.2], [x, y - hw * 1.9], [x + hw + 1, y - hw * 1.2]], ramp: 'brick', tone: 0.9, flat: true, outline: false, shade: 0 });
    if (i % 3 === 0) tg.push({ x, y: y - 2, r: 8, c: '#ffd890', k: 0.4 });
  }
  const terrace = layerBench();
  const glows = [];
  hard(terrace.add, rect(0, -6, W, 60), { name: 'Terrace floor', ramp: 'brick', tone: 0.8, flat: true, outline: false, shade: 0, texture: 'tiles', seed: 4 });
  hard(terrace.add, rect(0, -30, W, -6), { name: 'Low wall', ramp: 'marble', tone: 0.5, flat: true, outline: false, shade: 0, texture: 'blocks', seed: 6 });
  hard(terrace.add, rect(0, -34, W, -29), { name: 'Wall cap', ramp: 'marble', tone: 0.2, flat: true, outline: false, shade: 0 });
  for (const [i, x] of [100, 320, 540].entries()) {
    const a2 = moved(terrace.add, x, -6, 1.25);
    copyShapes(moved(a2, -24, 0, 1), chair.draft(i + 5).shapes);
    copyShapes(moved(a2, 24, 0, 1, null, true), chair.draft(i + 6).shapes);
    copyShapes(a2, tableFam.draft(i + 4, null, { time: 'night' }).shapes);
    glows.push({ x, y: -60, r: 34, c: '#ffd890', k: 0.45 });
  }
  // the pergola: posts and beams, the vine over them (its leaves swap with the seasons)
  const per = layerBench();
  for (let x = 0; x < W; x += 160) {
    box(per.add, x + 76, -230, x + 84, 0, { name: 'Pergola post', ramp: 'walnut', ...MAT.wood, rad: 1 });
    for (let k = 0; k < 4; k++) per.add({ name: 'Vine on the post', type: 'path', pts: leafPts(x + 80 + (k % 2 ? 4 : -4), -200 + k * 40, 12, 5, k % 2 ? -30 : -150), ramp: 'basil', tone: 0.9, shade: 0.4, rim: 0.3 });
  }
  box(per.add, 0, -236, W, -226, { name: 'Pergola beam', ramp: 'walnut', ...MAT.wood, rad: 0 });
  per.add({ name: 'Vine shade', type: 'path', soft: false, pts: [[0, -262], [W, -262], ...scallops(0, W, -222, 16, 14).reverse()], ramp: 'basil', tone: 1.8, flat: true, outline: false, shade: 0, texture: 'leaves', seed: 3 });
  per.add({ name: 'Vine canopy', type: 'path', soft: false, pts: [[0, -262], [W, -262], ...scallops(0, W, -230, 20, 12).reverse()], ramp: 'basil', tone: 0.9, flat: true, outline: false, shade: 0, texture: 'leaves', seed: 5 });
  for (let i = 0; i < 14; i++) {
    const gx = 20 + i * 46 + r.range(-6, 6);
    per.add({ name: 'Grape bunch', type: 'path', pts: [[gx - 5, -214], [gx + 5, -214], [gx + 3, -204], [gx, -198], [gx - 3, -204]], ramp: i % 2 ? 'lavender' : 'olive', tone: 1, shade: 0.5, rim: 0.4, gloss: 0.4 });
  }
  glows.push(...stringLights(per.add, [0, -222], [320, -222], 30, 9, ['#ffe28a', '#fff4d0'], true, { wire: 'walnut' }).map((g) => ({ ...g })));
  glows.push(...stringLights(per.add, [320, -222], [640, -222], 30, 9, ['#ffe28a', '#fff4d0'], true, { wire: 'walnut' }));
  const fg = layerBench();
  for (const px of [40, 420]) {
    fg.add({ name: 'Lemon pot', type: 'path', soft: false, pts: [[px - 18, 30], [px - 14, -10], [px + 14, -10], [px + 18, 30]], ramp: 'brick', tone: 3, shade: 0.3, rim: 0.2 });
    const circles = Array.from({ length: 4 }, (_, i) => ({ x: px - 16 + i * 11, y: -30 - Math.sin((i / 3) * Math.PI) * 12, r: 15 }));
    fg.add({ name: 'Lemon tree', type: 'path', pts: unionPts(circles, 30, -8), ramp: 'basil', tone: 3, shade: 0.4, rim: 0.2 });
  }
  return bgSet({
    theme: T, id: 'terrace', seed: s, name: 'Vine terrace by the sea', hint: 'a pergola heavy with vines over checked tables, a white town and the sea below',
    tags: ['outside', 'terrace', 'sea', 'vines', 'seasons'],
    sky: skySet('warm', { stars: 40 }),
    layers: [
      layerOf('clouds', 'Clouds', 0.05, 0.08, 90, cl),
      layerOf('town', 'The white town and the sea', 0.25, 0.2, 230, town.shapes, { main: 'marble', haze: 0.35 }),
      layerOf('terrace', 'The terrace', 0.7, 0.65, 330, terrace.shapes, { main: 'brick', haze: 0, ink: 0.6 }),
      layerOf('pergola', 'The pergola', 0.8, 0.75, 330, per.shapes, { main: 'walnut', haze: 0, ink: 0.65 }),
    ],
    foreground: [{ id: 'lemons', name: 'Lemon trees close', scroll: 1.35, y: 372, w: W, main: 'basil', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('terrace', glows.slice(0, 3)), lampsBy('pergola', glows.slice(3), { dusk: 0.8 }), lampsBy('town', tg)]),
    seasons: {
      autumn: { layers: { pergola: { ramps: { basil: 'dough' } } } },
      winter: { layers: { pergola: { ramps: { basil: 'slate' } } } },
      spring: { layers: { pergola: { ramps: { basil: 'leaf' } } } },
    },
  });
});

export const BACKGROUNDS = [insideBg, piazzaBg, terraceBg];

// ---------- effects ----------
export const EFFECTS = [
  fxOf(T, 'oven_embers', 'Oven embers', { cat: 'ambient', element: 'fire', size: 'hit', loop: true, dur: 2.4, tags: ['oven', 'fire', 'embers', 'warm'], layers: [
    { name: 'Warm glow', kind: 'glow', t0: 0, t1: 2.4, ease: 'linear', s0: 30, s1: 30, a0: 0.4, a1: 0.4, color: '#ff9a48', core: '#ffe2a8', add: true },
    { name: 'Embers', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, n: 6, w: 30, h: 6, s0: 2.2, s1: 1.2, rise: 34, sway: 4, cycles: 2, fin: 0.1, fout: 0.5, shape: 'ember', colors: ['#ffb048', '#ffd27a'], core: '#fff2c0', seed: 7 },
  ] }),
  fxOf(T, 'flour_puff', 'Flour puff', { cat: 'impact', element: 'earth', size: 'hit', dur: 0.9, tags: ['flour', 'dough', 'puff', 'kitchen'], layers: [
    { name: 'Flour cloud', kind: 'puffs', t0: 0, t1: 0.8, ease: 'out', n: 6, s0: 4, s1: 10, a0: 0.9, a1: 0, spread0: 2, spread1: 18, rise: 6, color: '#fbf6ee', core: '#ffffff', seed: 4 },
    { name: 'Sparkles', kind: 'icons', t0: 0.05, t1: 0.8, ease: 'out', n: 4, s0: 2.6, s1: 1.2, a0: 1, a1: 0, spread0: 4, spread1: 20, shape: 'sparkle', colors: ['#ffffff', '#fff2d8'], core: '#ffffff', seed: 6 },
  ] }),
  fxOf(T, 'aroma', 'Yummy aroma', { cat: 'ambient', element: 'nature', size: 'hit', loop: true, dur: 3, tags: ['smell', 'aroma', 'hearts', 'hot'], layers: [
    { name: 'Aroma wisps', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 0.7, a1: 0.7, n: 3, w: 14, h: 4, s0: 4, s1: 9, rise: 36, sway: 6, cycles: 2, fin: 0.2, fout: 0.5, shape: 'mist', colors: ['#fff2e0', '#ffffff'], core: '#ffffff', seed: 3 },
    { name: 'Little hearts', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, y: -10, n: 2, w: 16, h: 4, s0: 2.6, s1: 3.2, rise: 30, sway: 4, cycles: 2, fin: 0.2, fout: 0.4, shape: 'heart', colors: ['#ff8a7a', '#ffb0a0'], core: '#fff0ea', seed: 9 },
  ] }),
  fxOf(T, 'dough_spin', 'Dough toss', { cat: 'feedback', element: 'earth', size: 'hit', dur: 1.2, tags: ['dough', 'toss', 'spin', 'chef'], layers: [
    { name: 'Dough', kind: 'glyph', t0: 0, t1: 1.2, ease: 'linear', y: -20, s0: 7, s1: 7, a0: 1, a1: 1, fadeOut: 0.15, dy: -16, lob: 6, go: 1, shape: 'orb', flip: 3, color: '#ffe8b8', core: '#fffaf0' },
    { name: 'Flour', kind: 'emit', t0: 0, t1: 1.2, ease: 'linear', y: -20, a0: 0.8, a1: 0.8, n: 4, w: 12, h: 4, s0: 3, s1: 6, rise: 6, fall: 14, cycles: 1, shape: 'mist', color: '#fbf6ee', core: '#ffffff', seed: 5 },
    { name: 'Sparkles', kind: 'icons', t0: 0.6, t1: 1.2, ease: 'out', y: -24, n: 4, s0: 2.6, s1: 1.2, a0: 1, a1: 0, spread0: 4, spread1: 16, shape: 'sparkle', colors: ['#ffe28a', '#ffffff'], core: '#ffffff', seed: 2 },
  ] }),
  fxOf(T, 'basil_drift', 'Basil drift', { cat: 'ambient', element: 'nature', size: 'big', loop: true, dur: 4, tags: ['leaves', 'herbs', 'breeze', 'green'], layers: [
    { name: 'Basil leaves', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 640, h: 360, n: 8, s0: 4, s1: 4, cycles: 1, xcycles: 1, sway: 14, swayK: 2, spin: 1, shape: 'leaf', colors: ['#6ab85a', '#8ad06a'], core: '#e8ffe0', seed: 13 },
  ] }),
  fxOf(T, 'slice_pickup', 'Slice!', { cat: 'pickup', element: 'candy', size: 'tap', dur: 1, tags: ['pickup', 'pizza', 'slice', 'yum'], layers: [
    { name: 'Pop', kind: 'glow', t0: 0, t1: 0.4, ease: 'out', s0: 5, s1: 16, a0: 0.8, a1: 0, color: '#ffc870', core: '#ffffff', add: true },
    { name: 'Stars', kind: 'icons', t0: 0, t1: 0.9, ease: 'out', n: 5, s0: 3, s1: 2, a0: 1, a1: 0, spread0: 3, spread1: 18, rise: 8, shape: 'star', colors: ['#ffd04a', '#ff8a6a'], core: '#fff6d8', seed: 4 },
    { name: 'Words', kind: 'text', t0: 0.05, t1: 1, ease: 'out', y: -22, s0: 7, s1: 8, a0: 1, a1: 0, fadeOut: 0.3, text: 'YUM!', wave: 1.5, color: '#e8503a', core: '#ffe8d8' },
  ] }),
];

export const PICKS = {
  props: [
    ['pizza', 1], ['pizza', 2], ['pizza', 3], ['pizza', 4],
    ['slice', 1], ['slice', 2],
    ['oven', 1, ['night']], ['oven', 2, ['night']],
    ['pizza_boxes', 1], ['pizza_boxes', 2], ['pizza_boxes', 3],
    ['table', 1, ['night']], ['table', 2, ['night']],
    ['chair', 1], ['chair', 2], ['chair', 3],
    ['dough_counter', 1], ['dough_counter', 2],
    ['peels', 1], ['peels', 2],
    ['pantry', 1], ['pantry', 2], ['pantry', 3],
    ['sign', 1, ['night']], ['sign', 2, ['night']],
    ['menu', 1], ['menu', 2],
    ['delivery_trike', 1, ['night', 'winter']],
    ['herb_box', 1, ['spring', 'summer', 'autumn', 'winter']],
    ['awning', 1, ['winter']], ['awning', 2],
    ['garlic_braid', 1], ['garlic_braid', 2],
  ],
  backgrounds: [['inside', 1], ['piazza', 1], ['terrace', 1]],
};
