// Ice cream parlour (docs/library.md, pack 14 "Food and treats"): scoops, sprinkles, pastel stools. The theme's
// generators: its props in families (cones in their stands, sundaes and banana splits, the dipping cabinet, pint tubs,
// topping jars, the soft-serve machine, pastel stools, heart-back chairs and little tables, the giant cone sign, the
// flavour board, the ice cream cart, popsicles, the waffle-cone iron, a parasol table), its background sets (the
// pastel parlour, the seaside kiosk, the cart in the park) and its effects. Drawn with the food pack's kit
// (../diner/kit.js). Pure functions of their seed.
import { family, DEG, rect, rrect, archTop, arc, vessel, domePts, bowlPts, scallops, drips, tube, sag, starPts, sparklePts, heartPts, ringLine, wavy, MAT, box, oval, line, shape, hard, shine, softShadow, words, neonWords, neonLine, mixHex, cup, straw, cherry, swirl, plate, stool, awning, stringLights, table, board, clock, moved, copyShapes, layerBench, unionPts, lumpPts, leafPts, paletteFrom, seeded } from '../diner/kit.js';
import { skySet, bgSet, bgFamily, fxOf, layerOf, lampsBy, lightsOf, clouds, hills, skyline, shopRow, street, lampPost, windowWall, pendant, floorShade, spots, roundTree, waveTop, lineOf } from '../diner/scenery.js';

const T = 'ice_cream';
const fam = (id, name, cat, tags, draw, o) => family(T, id, name, cat, tags, draw, o);

// Strawberry pink, mint, lemon (the keys), vanilla cream, cocoa, waffle, blueberry lavender, chrome.
export const BASES = {
  bubblegum: '#ff9ac8',
  mint: '#6adcc0',
  lemon: '#ffe066',
  vanilla: { c: '#fff4dc', light: true, s: 0.7 },
  cocoa: '#9a6040',
  wafer: '#e0a058',
  berry: '#a888e8',
  chrome: { c: '#c4cce0', light: true, s: 0.22 },
};
export const PALETTE = paletteFrom(BASES);
const FLAVOURS = ['bubblegum', 'mint', 'lemon', 'vanilla', 'cocoa', 'berry'];
const SPRINKLES = ['#ff8ab8', '#8ae8ff', '#ffe27a', '#a8f08a', '#c8a8ff'];

// ---------- scoops and cones ----------
// One scoop of ice cream sitting at (x, y) (its base), r round: a soft ball with a melty frill at its foot.
function scoop(add, x, y, r, flavour, rv, o = {}) {
  const tone = flavour === 'vanilla' ? 0.25 : flavour === 'cocoa' ? 1 : 0.7;
  const ball = shape(add, lumpPts(rv, x, y - r * 0.8, r, r * 0.86, 0.06, 14), { name: 'Scoop', ramp: flavour, tone, shade: 0.5, rim: 0.45, gloss: 0.35, cast: 0.35 });
  // the frill where it sits: a wavy skirt
  const sk = [];
  const n = 7;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    sk.push([x - r * 1.05 + t * r * 2.1, y - r * 0.12 + (i % 2 ? r * 0.2 : -r * 0.04)]);
  }
  hard(add, [[x - r * 1.02, y - r * 0.5], ...sk, [x + r * 1.02, y - r * 0.5]], { name: 'Scoop frill', ramp: flavour, tone: tone + 0.15, shade: 0.5, rim: 0.3, gloss: 0.2 });
  shine(add, [[x - r * 0.55, y - r * 1.1], [x - r * 0.15, y - r * 1.45]], { w: Math.max(0.8, r * 0.16), alpha: 0.75, clip: ball.id });
  if (flavour === 'mint' && o.chips !== false) for (const [u, v] of [[-0.3, -0.9], [0.35, -0.7], [0.05, -1.25]]) box(add, x + u * r - 0.8, y + v * r - 0.5, x + u * r + 0.8, y + v * r + 0.5, { name: 'Choc chip', ramp: 'cocoa', tone: 1.8, rad: 0.3, shade: 0.2, rim: 0, outline: false, clip: ball.id });
  return ball;
}
// Sprinkles on a scoop: a few soft bars (never a crowd of dots).
function sprinkles(add, x, y, r, rv, n = 5) {
  for (let i = 0; i < n; i++) {
    const a = rv.range(-160, -20) * DEG;
    const d = rv.range(0.3, 0.75) * r;
    const px = x + Math.cos(a) * d;
    const py = y - r * 0.8 + Math.sin(a) * d * 0.9;
    const t = rv.range(0, Math.PI);
    line(add, [[px - Math.cos(t) * 0.9, py - Math.sin(t) * 0.9], [px + Math.cos(t) * 0.9, py + Math.sin(t) * 0.9]], { name: 'Sprinkle', color: SPRINKLES[i % SPRINKLES.length], w: 1.1 });
  }
}
// A waffle cone from its rim (y) down to its point, rx wide at the rim.
function waffleCone(add, x, y, rx, h) {
  const c = hard(add, [[x - rx, y], [x + rx, y], [x + 0.8, y + h], [x - 0.8, y + h]], { name: 'Waffle cone', ramp: 'wafer', tone: 0.8, shade: 0.55, rim: 0.4, texture: 'weave', seed: 3 });
  box(add, x - rx - 0.8, y - 1.6, x + rx + 0.8, y + 1.6, { name: 'Cone rim', ramp: 'wafer', tone: 0.5, rad: 1.4, shade: 0.4, rim: 0.4 });
  return c;
}
// A cone with its scoops standing in a little chrome stand at (x, y).
function coneAt(add, x, y, flavours, rv, o = {}) {
  const r = o.r ?? 6.4;
  const h = o.h ?? 16;
  if (o.stand !== false) {
    oval(add, x, y - 0.6, 6, 1.4, { name: 'Stand foot', ramp: 'chrome', ...MAT.chrome });
    box(add, x - 0.9, y - 7, x + 0.9, y - 0.8, { name: 'Stand stem', ramp: 'chrome', ...MAT.chrome, rad: 0.5 });
  }
  const top = y - (o.stand !== false ? 7 : 0) - h;
  waffleCone(add, x, top, r * 0.95, h);
  if (o.stand !== false) line(add, ringLine(x, top + h * 0.55, r * 0.5, 1.2, 14), { name: 'Stand ring', ramp: 'chrome', tone: 0.6, w: 1.2 });
  let sy = top;
  for (const [i, f] of flavours.entries()) {
    scoop(add, x + (i % 2 ? 0.6 : -0.4), sy, r * (1 - i * 0.08), f, rv);
    if (i === flavours.length - 1 && o.sprinkles) sprinkles(add, x, sy, r * (1 - i * 0.08), rv);
    sy -= r * (1 - i * 0.08) * 1.35;
  }
  return sy;
}

// ---------- the props ----------
const coneFam = fam('cone', 'Ice cream cone', 'Food', ['food', 'ice cream', 'cone', 'sweet', 'cold'], ({ r, rv, add, q }) => {
  const fl = [q.a, q.b, q.c].slice(0, q.n);
  const top = coneAt(add, 0, 0, fl, rv, { sprinkles: q.top === 'sprinkles', r: 6.6 });
  if (q.top === 'cherry') cherry(add, 0.4, top + 4.6, 2.2);
  if (q.top === 'wafer') hard(add, [[2, top + 6], [6, top - 6], [8.4, top - 5], [4.6, top + 7]], { name: 'Wafer stick', ramp: 'wafer', tone: 0.4, shade: 0.4, rim: 0.4, texture: 'stripes' });
  void r;
  return { name: q.n === 1 ? 'Single cone' : q.n === 2 ? 'Double cone' : 'Triple cone', rests: 'shelf' };
}, { spec: { n: [1, 3], a: FLAVOURS, b: FLAVOURS, c: FLAVOURS, top: ['sprinkles', 'cherry', 'wafer', 'none'] }, rests: 'shelf' });

const sundae = fam('sundae', 'Sundae', 'Food', ['food', 'ice cream', 'sundae', 'sweet', 'glass'], ({ r, rv, add, q }) => {
  if (q.kind === 'split') {
    // a banana split: a long boat dish, the banana halves, three scoops, cream, sauce, cherries
    softShadow(add, 0, 0, 18, 1.6);
    hard(add, [[-20, -9], [20, -9], [16, -1], [-16, -1]], { name: 'Boat dish', ramp: 'chrome', ...MAT.glass, alpha: 0.55 });
    oval(add, 0, -1, 10, 1.4, { name: 'Dish foot', ramp: 'chrome', tone: 0.3, shade: 0.3, rim: 0.4, gloss: 0.5, alpha: 0.8 });
    for (const s of [-1, 1]) hard(add, tube([[s * 19, -9], [s * 10, -11.5], [0, -11.2]], 2.4, 2), { name: 'Banana half', ramp: 'lemon', tone: 0.4, shade: 0.45, rim: 0.4, gloss: 0.3 });
    const fl = [q.a, q.b, q.c];
    fl.forEach((f, i) => scoop(add, -11 + i * 11, -10, 5.6, f, rv));
    for (let i = 0; i < 3; i++) swirl(add, -11 + i * 11, -18.4, 6, 4, 'vanilla', { tiers: 2 });
    hard(add, drips(rv, -16, 16, -14, 6, 5), { name: 'Chocolate sauce', ramp: 'cocoa', tone: 1, shade: 0.4, rim: 0.4, gloss: 0.7, alpha: 0.9 });
    for (let i = 0; i < 3; i++) cherry(add, -10.4 + i * 11, -24.4, 1.7);
    return { name: 'Banana split', rests: 'shelf' };
  }
  // a tulip sundae glass: scoops, a ribbon of sauce, whipped cream, a cherry, a wafer fan
  softShadow(add, 0, 0, 7, 1.4);
  oval(add, 0, -1, 6, 1.6, { name: 'Glass foot', ramp: 'chrome', tone: 0.3, shade: 0.3, rim: 0.4, gloss: 0.5, alpha: 0.8 });
  box(add, -1.2, -7, 1.2, -1, { name: 'Glass stem', ramp: 'chrome', tone: 0.2, rad: 0.6, shade: 0.3, rim: 0.4, gloss: 0.5, alpha: 0.8 });
  const g = hard(add, [[-10, -24], [10, -24], [8, -13], [4, -8], [-4, -8], [-8, -13]], { name: 'Sundae glass', ramp: 'chrome', ...MAT.glass, alpha: 0.5 });
  hard(add, rect(-11, -20, 11, -7), { name: 'Bottom scoop', ramp: q.a, tone: q.a === 'vanilla' ? 0.3 : 0.75, shade: 0.4, rim: 0.2, gloss: 0.2, clip: g.id, outline: false });
  hard(add, [...wavy(-11, 11, -20, 1, 3, 16), [11, -17.5], [-11, -17.5]], { name: 'Sauce ribbon', ramp: q.sauce, tone: q.sauce === 'cocoa' ? 1.1 : 0.9, shade: 0.3, rim: 0.2, gloss: 0.6, clip: g.id, outline: false });
  shine(add, [[-8, -22], [-6.4, -14], [-3, -10]], { w: 1.1, alpha: 0.75, clip: g.id });
  scoop(add, -3.4, -23, 6, q.b, rv);
  scoop(add, 4, -23.4, 5.6, q.c, rv);
  swirl(add, 0.4, -31, 11, 7.4, 'vanilla', { tiers: 3 });
  hard(add, drips(rv, -6, 6, -29, 4, 4), { name: 'Sauce drizzle', ramp: q.sauce, tone: q.sauce === 'cocoa' ? 1 : 0.8, shade: 0.3, rim: 0.3, gloss: 0.7 });
  for (let i = 0; i < 3; i++) hard(add, [[6 + i * 1.6, -26], [9 + i * 2.4, -38 + i * 2], [10.6 + i * 2.4, -37.4 + i * 2], [7.6 + i * 1.6, -25.4]], { name: 'Wafer fan', ramp: 'wafer', tone: 0.4 + i * 0.15, shade: 0.4, rim: 0.4, texture: 'stripes' });
  cherry(add, 0, -41.5, 2.2);
  void r;
  return { name: 'Sundae', rests: 'shelf' };
}, { spec: { kind: ['glass', 'glass', 'split'], a: FLAVOURS, b: FLAVOURS, c: FLAVOURS, sauce: ['cocoa', 'bubblegum', 'lemon'] }, rests: 'shelf' });

// A tub of ice cream in a cabinet: a round carton, its top a soft swirl of its flavour, a scoop dug in.
function tubTop(add, x, y, w, flavour, rv) {
  const t = hard(add, [[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 1, y + 7], [x - w / 2 + 1, y + 7]], { name: 'Tub', ramp: 'vanilla', tone: 0.6, shade: 0.4, rim: 0.3 });
  void t;
  const top = shape(add, [[x - w / 2, y + 0.4], [x - w * 0.36, y - 2.4], [x - w * 0.1, y - 3.4], [x + w * 0.15, y - 2.6], [x + w * 0.4, y - 3], [x + w / 2, y + 0.4]], { name: 'Ice cream top', ramp: flavour, tone: flavour === 'vanilla' ? 0.3 : 0.7, shade: 0.4, rim: 0.4, gloss: 0.3, sharp: [0, 5] });
  line(add, [[x - w * 0.3, y - 1.4], [x - w * 0.05, y - 2.4], [x + w * 0.25, y - 1.2]], { name: 'Swirl line', ramp: flavour, tone: 1.4, w: 0.7, alpha: 0.7, clip: top.id });
  if (rv() < 0.4) hard(add, tube([[x + w * 0.1, y - 2], [x + w * 0.5, y - 9]], 0.7), { name: 'Scoop handle', ramp: 'chrome', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.5 });
}
const cabinet = fam('dipping_cabinet', 'Dipping cabinet', 'Shop', ['shop', 'counter', 'freezer', 'ice cream', 'glass', 'glow'], ({ r, rv, add, q, night, data }) => {
  data.main = q.body;
  data.accent = 'chrome';
  // a freezer counter: a curved glass front over two rows of tubs, a pastel body, chrome trims
  const W = q.w / 2;
  box(add, -W, -26, W, 0, { name: 'Cabinet body', ramp: 'main', ...MAT.enamel, tone: 0.7, rad: 2 });
  for (let x = -W + 6; x < W - 2; x += 8) line(add, [[x, -24], [x, -3]], { name: 'Body stripe', ramp: 'main', tone: 0.3, w: 2.4, alpha: 0.7 });
  box(add, -W + 2, -5, W - 2, 0, { name: 'Kick plate', ramp: 'accent', ...MAT.chrome, rad: 1 });
  box(add, -W - 1.5, -29, W + 1.5, -25, { name: 'Chrome ledge', ramp: 'accent', ...MAT.chrome, rad: 1.2 });
  const g = hard(add, [[-W, -29], [-W + 2, -46], [-W + 8, -52], [W - 2, -52], [W, -46], [W, -29]], { name: 'Curved glass', ramp: 'chrome', ...MAT.glass, alpha: night ? 0.55 : 0.4 });
  if (night) hard(add, rect(-W, -52, W, -29), { name: 'Cabinet light', color: '#f4fbff', flat: true, shade: 0, outline: false, alpha: 0.35, blur: 1.6, clip: g.id });
  const n = Math.max(3, Math.round((2 * W) / 13));
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < n; i++) {
      const x = -W + 4 + ((2 * W - 8) * (i + 0.5)) / n + (row ? 3 : 0);
      if (x > W - 4) continue;
      tubTop(add, x, -40 + row * 8, (2 * W - 8) / n - 1.6, FLAVOURS[(i * 2 + row + Math.floor(r() * 3)) % FLAVOURS.length], rv);
    }
  }
  shine(add, [[-W + 4, -48], [-W + 3, -32]], { w: 1.4, alpha: 0.7, clip: g.id });
  line(add, [[-W + 8, -52], [W - 2, -52]], { name: 'Glass top', ramp: 'chrome', tone: 0.4, w: 1.4 });
  return { glow: night ? [{ x: 0, y: -40, r: 70, c: '#eaf6ff', k: 0.36 }] : [], hint: 'the freezer counter of tubs under its curved glass' };
}, { spec: { body: ['bubblegum', 'mint', 'lemon', 'berry'], w: [60, 90] }, night: true });

const pint = fam('pint', 'Pint tub', 'Food', ['food', 'ice cream', 'tub', 'takeaway'], ({ rv, add, q, data }) => {
  data.main = q.carton;
  // a pint carton with its lid off and leaning, a scoop out of it, a spoon stuck in
  softShadow(add, -2, 0, 9, 1.4);
  const c = hard(add, vessel(-2, -18, 0, 8.4, 7, { round: 1.6 }), { name: 'Carton', ramp: 'main', tone: 0.6, shade: 0.5, rim: 0.4, gloss: 0.2 });
  hard(add, rect(-12, -12, 8, -6), { name: 'Carton band', ramp: 'vanilla', tone: 0.2, shade: 0.3, rim: 0, clip: c.id, outline: false });
  words(add, q.word, -2, -10.6, 3.2, { ramp: 'main', tone: 1.4, w: 0.7, clip: c.id });
  for (const dx of [-5, 1]) hard(add, heartPts(-2 + dx + 2, -15, 1.2), { name: 'Printed heart', ramp: 'vanilla', tone: 0.1, shade: 0.2, rim: 0, outline: false, clip: c.id });
  oval(add, -2, -18, 8.4, 2, { name: 'Carton rim', ramp: 'main', tone: 0.3, shade: 0.3, rim: 0.3 });
  shape(add, [[-10, -18], [-6, -22], [-1, -23], [5, -21.6], [6.4, -18]], { name: 'Ice cream', ramp: q.flavour, tone: q.flavour === 'vanilla' ? 0.3 : 0.7, shade: 0.4, rim: 0.4, gloss: 0.3 });
  hard(add, tube([[1, -21], [9, -33]], 0.8), { name: 'Spoon', ramp: 'chrome', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.5 });
  oval(add, 9.6, -34.4, 1.8, 2.6, { name: 'Spoon bowl', ramp: 'chrome', ...MAT.chrome, a: 30 });
  // the lid leaning on its side
  hard(add, [[8, 0], [10, -14], [13.6, -14.4], [12.6, 0]], { name: 'Lid', ramp: 'main', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.3 });
  line(add, [[9.6, -12], [12.8, -12.4]], { name: 'Lid rim', ramp: 'vanilla', tone: 0.2, w: 0.9 });
  return { rests: 'shelf' };
}, { spec: { carton: ['bubblegum', 'mint', 'lemon', 'berry'], flavour: FLAVOURS, word: ['YUM', 'SCOOP', 'COOL'] }, rests: 'shelf' });

const jars = fam('topping_jars', 'Topping jars', 'Shop', ['shop', 'toppings', 'jars', 'sweet'], ({ r, rv, add, q }) => {
  // a row of round jars of toppings: sprinkles, marshmallows, candy hearts, wafer bits
  const kinds = ['sprinkles', 'marshmallows', 'hearts', 'wafer'];
  const n = q.n;
  const start = Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const x = -((n - 1) * 13) / 2 + i * 13;
    const kd = kinds[(start + i) % 4];
    softShadow(add, x, 0, 6, 1.2);
    const j = hard(add, vessel(x, -16, 0, 5.4, 5.6, { round: 2.2, belly: 0.8 }), { name: 'Jar', ramp: 'chrome', ...MAT.glass, alpha: 0.5 });
    if (kd === 'sprinkles') {
      hard(add, rect(x - 7, -11, x + 7, 0), { name: 'Sprinkle fill', ramp: 'vanilla', tone: 0.1, shade: 0.2, rim: 0, outline: false, clip: j.id });
      for (let k = 0; k < 8; k++) {
        const px = x - 4 + (k % 4) * 2.6 + rv.range(-0.5, 0.5);
        const py = -9 + Math.floor(k / 4) * 4.4 + rv.range(-0.6, 0.6);
        const a = rv.range(0, Math.PI);
        line(add, [[px - Math.cos(a) * 1.1, py - Math.sin(a) * 1.1], [px + Math.cos(a) * 1.1, py + Math.sin(a) * 1.1]], { name: 'Sprinkle', color: SPRINKLES[k % 5], w: 1.3, clip: j.id });
      }
    } else if (kd === 'marshmallows') {
      for (let k = 0; k < 5; k++) box(add, x - 4.4 + (k % 3) * 3.2, -10 + Math.floor(k / 3) * 4 - (k % 2), x - 1.6 + (k % 3) * 3.2, -6.8 + Math.floor(k / 3) * 4 - (k % 2), { name: 'Marshmallow', ramp: k % 2 ? 'bubblegum' : 'vanilla', tone: 0.2, rad: 1, shade: 0.4, rim: 0.3, clip: j.id });
    } else if (kd === 'hearts') {
      for (let k = 0; k < 5; k++) hard(add, heartPts(x - 3 + (k % 3) * 3, -9 + Math.floor(k / 3) * 4.4, 1.6), { name: 'Candy heart', ramp: FLAVOURS[k % 3], tone: 0.5, shade: 0.4, rim: 0.3, gloss: 0.3, clip: j.id });
    } else {
      for (let k = 0; k < 4; k++) hard(add, rrect(x - 4.6 + (k % 2) * 4.4, -10.4 + Math.floor(k / 2) * 4.6, x - 1 + (k % 2) * 4.4, -7.6 + Math.floor(k / 2) * 4.6, 0.6), { name: 'Wafer bit', ramp: 'wafer', tone: 0.5, shade: 0.4, rim: 0.3, texture: 'weave', clip: j.id });
    }
    shine(add, [[x - 3.6, -13], [x - 3.8, -4]], { w: 0.9, alpha: 0.7, clip: j.id });
    box(add, x - 5, -19.4, x + 5, -15.6, { name: 'Jar lid', ramp: FLAVOURS[(start + i) % 3], tone: 0.7, rad: 1.4, shade: 0.4, rim: 0.4, gloss: 0.3 });
    oval(add, x, -19.6, 1.4, 0.8, { name: 'Lid knob', ramp: FLAVOURS[(start + i) % 3], tone: 0.4, shade: 0.2, rim: 0.3 });
  }
  return { rests: 'shelf' };
}, { spec: { n: [3, 4] }, rests: 'shelf' });

const softServe = fam('soft_serve', 'Soft-serve machine', 'Machine', ['machine', 'ice cream', 'soft serve', 'shop', 'glow'], ({ rv, add, q, night, data }) => {
  data.main = q.body;
  data.accent = 'chrome';
  // a chubby machine: its body, two hoppers, the levers, a swirl coming out into a cone, the drip tray
  box(add, -18, -6, 18, 0, { name: 'Machine base', ramp: 'accent', ...MAT.chrome, rad: 1.4 });
  const b = box(add, -16, -54, 16, -5, { name: 'Machine body', ramp: 'accent', ...MAT.chrome, tone: 0.7, rad: 4 });
  box(add, -13, -50, 13, -38, { name: 'Panel', ramp: 'main', tone: night ? 0.3 : 0.8, rad: 3, shade: 0.4, rim: 0.4, gloss: 0.3 });
  words(add, 'SOFT', 0, -48, 4.4, { ramp: 'vanilla', tone: 0.05, w: 0.9 });
  hard(add, [...swirlIcon(0, -40.5, 3.6)], { name: 'Swirl picture', ramp: 'vanilla', tone: 0.1, shade: 0.2, rim: 0, outline: false });
  for (const x of [-8, 8]) {
    box(add, x - 5, -62, x + 5, -53, { name: 'Hopper lid', ramp: 'accent', ...MAT.chrome, rad: 3 });
    oval(add, x, -62.4, 2, 1.2, { name: 'Lid knob', ramp: 'main', tone: 0.6, shade: 0.3, rim: 0.3 });
  }
  box(add, -12, -35, 12, -29, { name: 'Dispenser head', ramp: 'accent', ...MAT.chrome, rad: 2 });
  for (const [x, f] of [[-7, q.a], [0, 'vanilla'], [7, q.b]]) {
    hard(add, tube([[x, -35], [x + 1.6, -43]], 0.9, 0.9), { name: 'Lever', ramp: 'chrome', tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.5 });
    oval(add, x + 1.8, -44, 1.8, 1.8, { name: 'Lever knob', ramp: f, tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.5 });
  }
  // the swirl coming down into a cone held under the middle nozzle
  hard(add, [[-1.4, -29], [1.4, -29], [1.8, -26], [-1.8, -26]], { name: 'Nozzle', ramp: 'chrome', ...MAT.chrome });
  swirl(add, 0, -12.6, 9, 9, q.a === 'vanilla' ? 'vanilla' : q.a, { tiers: 3 });
  waffleCone(add, 0, -12.6, 4.2, 8);
  box(add, -12, -9, 12, -6, { name: 'Drip tray', ramp: 'accent', ...MAT.chrome, rad: 1, tone: 1 });
  shine(add, [[-13, -50], [-14, -10]], { w: 1.4, alpha: 0.4, clip: b.id });
  return { glow: night ? [{ x: 0, y: -44, r: 46, c: '#fff0f6', k: 0.34 }] : [] };
}, { spec: { body: ['bubblegum', 'mint', 'berry'], a: ['bubblegum', 'cocoa', 'lemon', 'mint'], b: ['cocoa', 'berry', 'mint'] }, night: true });
function swirlIcon(x, y, r) {
  return [[x - r, y + r * 0.6], [x - r * 0.7, y], [x - r * 0.2, y - r * 0.5], [x + r * 0.3, y - r * 0.9], [x + r * 0.2, y - r * 0.4], [x + r * 0.8, y - r * 0.1], [x + r, y + r * 0.6]];
}

const stoolFam = fam('stool', 'Pastel stool', 'Furniture', ['furniture', 'seat', 'sit', 'stool', 'pastel'], ({ add, q, data }) => {
  data.main = q.seat;
  data.accent = 'chrome';
  const { top } = stool(add, 0, q.h, { seat: 'main', metal: 'accent', r: q.r });
  box(add, -3.4, -q.h + 2.6, 3.4, -q.h + 5.2, { name: 'Collar', ramp: 'accent', ...MAT.chrome, rad: 1 });
  shine(add, [[-q.r * 0.6, -q.h - 2.4], [q.r * 0.1, -q.h - 2.9]], { w: 0.9, alpha: 0.6, clip: top.id });
  // a little scoop-shaped button on top, the cushion's swirl stitching
  line(add, [[-q.r * 0.5, -q.h - 1.2], [0, -q.h - 2.2], [q.r * 0.5, -q.h - 1.2]], { name: 'Stitching', ramp: 'main', tone: 0.2, w: 0.7, alpha: 0.8 });
  hard(add, heartPts(0, -q.h - 1.6, 1.4), { name: 'Heart button', ramp: 'vanilla', tone: 0.1, shade: 0.2, rim: 0.3, outline: false });
  for (const s of [-1, 1]) line(add, [[s * q.r * 0.55, -q.h * 0.4], [s * 1.6, -q.h * 0.55]], { name: 'Ring strut', ramp: 'accent', tone: 1.3, w: 0.9 });
  return {};
}, { spec: { seat: ['bubblegum', 'mint', 'lemon', 'berry'], h: [22, 30], r: [7.5, 9.5] } });

// A heart-back parlour chair (facing right) at x.
function heartChair(add, x, seatRamp, metal = 'chrome') {
  for (const [x0, x1, t] of [[x + 6, x + 7.4, 0.8], [x - 6, x - 7.4, 1.2]]) hard(add, tube([[x0, -16], [x1, 0]], 1, 1.1), { name: 'Chair leg', ramp: metal, tone: t, shade: 0.4, rim: 0.4, gloss: 0.5 });
  box(add, x - 8.5, -19.5, x + 8.5, -15.5, { name: 'Seat', ramp: seatRamp, tone: 0.8, rad: 2, shade: 0.5, rim: 0.4, gloss: 0.3 });
  hard(add, tube([[x - 6.4, -18], [x - 7, -26]], 1, 1), { name: 'Back post', ramp: metal, tone: 1, shade: 0.4, rim: 0.4, gloss: 0.5 });
  const hp = heartPts(x - 7.6, -33, 7);
  line(add, [...hp, hp[0]], { name: 'Heart back', ramp: metal, tone: 0.8, w: 2 });
  hard(add, heartPts(x - 7.6, -33, 4.2), { name: 'Heart cushion', ramp: seatRamp, tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.3 });
}
const tableSet = fam('table_set', 'Parlour table', 'Furniture', ['furniture', 'table', 'sit', 'gathering', 'chairs'], ({ r, rv, add, q, data }) => {
  data.main = q.seat;
  heartChair(add, -24, 'main');
  copyShapes(moved(add, 24, 0, 1, null, true), (() => { const b = layerBench(); heartChair(b.add, 0, q.seat); return b.shapes; })());
  // a little round marble table on a chrome pedestal, a sundae and a cone on it
  oval(add, 0, -1, 7, 1.6, { name: 'Table foot', ramp: 'chrome', ...MAT.chrome });
  box(add, -1.4, -23, 1.4, -1, { name: 'Pedestal', ramp: 'chrome', ...MAT.chrome, rad: 0.8 });
  box(add, -14, -26, 14, -22.5, { name: 'Marble top', ramp: 'vanilla', tone: 0.3, rad: 1.6, shade: 0.4, rim: 0.4, gloss: 0.4 });
  line(add, wavy(-12, 6, -24.4, 0.5, 2, 10), { name: 'Marble vein', ramp: 'berry', tone: 0.6, w: 0.5, alpha: 0.6 });
  coneAt(moved(add, -6, -26, 0.75), 0, 0, [q.f], rv, { sprinkles: true });
  coneAt(moved(add, 6, -26, 0.75), 0, 0, [FLAVOURS[(FLAVOURS.indexOf(q.f) + 2) % 6], q.f], rv, {});
  void r;
  return { name: 'Parlour table and chairs' };
}, { spec: { seat: ['bubblegum', 'mint', 'lemon', 'berry'], f: FLAVOURS } });

const coneSign = fam('cone_sign', 'Giant cone sign', 'Sign', ['sign', 'landmark', 'outdoor', 'glow', 'goofy'], ({ rv, add, q, night, season, data }) => {
  data.main = q.top;
  // a huge cone on a pole: two scoops, a cherry, the words on a banner across it; neon edges at night
  const on = night;
  box(add, -10, -6, 10, 0, { name: 'Sign foot', ramp: 'chrome', ...MAT.chrome, rad: 1.6 });
  box(add, -2.4, -64, 2.4, -5, { name: 'Pole', ramp: 'chrome', ...MAT.chrome, rad: 1.2 });
  waffleCone(add, 0, -100, 17, 38);
  scoop(add, 0, -100, 15, q.top, rv, { chips: true });
  scoop(add, 1, -122, 12.4, q.second, rv, { chips: true });
  cherry(add, 1.4, -137.4, 4.2);
  const glows = [];
  box(add, -26, -96, 26, -82, { name: 'Banner', ramp: q.banner, tone: 0.8, rad: 3, shade: 0.4, rim: 0.4, gloss: 0.2 });
  if (q.neon) glows.push(...neonWords(add, q.text, 0, -93, 8, '#fff0a0', on, { w: 1.3 }));
  else words(add, q.text, 0, -93, 8, { ramp: 'vanilla', tone: 0.05, w: 1.4 });
  if (on) glows.push({ x: 0, y: -110, r: 90, c: '#ffc8e8', k: 0.35 });
  if (season === 'winter') shape(add, [[-14, -132], [-6, -140], [6, -141], [13, -133], [4, -135], [-6, -134.4]], { name: 'Snow on top', ramp: 'vanilla', tone: 0, shade: 0.3, rim: 0.4 });
  return { glow: glows, moves: { kind: 'sway', period: 3.2, amount: 0.12 }, name: 'Giant cone sign' };
}, { spec: { top: ['bubblegum', 'mint', 'lemon'], second: ['vanilla', 'berry', 'cocoa'], banner: ['berry', 'mint', 'bubblegum'], text: ['ICE CREAM', 'SCOOPS', 'GELATO'], neon: [true, false] }, night: true, seasons: ['winter'] });

const flavourBoard = fam('flavour_board', 'Flavour board', 'Sign', ['sign', 'menu', 'wall', 'pastel'], ({ rv, add, q, data }) => {
  data.main = q.board;
  // a pastel board: a scalloped top, a little scoop and a line for every flavour
  const W = 24;
  hard(add, [[-W, -2], [-W, -40], ...scallops(-W, W, -40, 6, 3).map(([x, y]) => [x, 2 * -40 - y]).reverse().reverse(), [W, -40], [W, -2]], { name: 'Board', ramp: 'main', tone: 0.5, shade: 0.45, rim: 0.4 });
  box(add, -W - 1.5, -4, W + 1.5, 0, { name: 'Board ledge', ramp: 'chrome', ...MAT.chrome, rad: 1 });
  words(add, 'FLAVOURS', 0, -38, 4.2, { ramp: 'cocoa', tone: 1.2, w: 0.8 });
  for (let i = 0; i < 6; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = -W + 8 + col * 24;
    const y = -26 + row * 8;
    scoop(add, x, y + 2.6, 2.6, FLAVOURS[i], rv, { chips: false });
    line(add, [[x + 4.4, y], [x + 4.4 + rv.range(8, 12), y]], { name: 'Flavour name', ramp: 'cocoa', tone: 1.4, w: 0.9, alpha: 0.85 });
  }
  return { rests: 'wall', layer: 'back', contact: null };
}, { spec: { board: ['vanilla', 'bubblegum', 'mint'] }, rests: 'wall', layer: 'back' });

const cart = fam('cart', 'Ice cream cart', 'Shop', ['shop', 'cart', 'outdoor', 'vehicle', 'umbrella'], ({ rv, add, q, night, season, data }) => {
  data.main = q.body;
  data.accent = q.umbrella;
  // a pushcart: the cooler box on two wheels, a handle, a striped umbrella, cones in a holder
  for (const wx of [-16, 14]) {
    oval(add, wx, -7, 7, 7, { name: 'Wheel', ramp: 'chrome', tone: 0.8, shade: 0.5, rim: 0.4 });
    oval(add, wx, -7, 2, 2, { name: 'Hub', ramp: 'main', tone: 0.6, shade: 0.3, rim: 0.3, outline: false });
  }
  const b = box(add, -24, -34, 24, -10, { name: 'Cooler box', ramp: 'main', ...MAT.enamel, tone: 0.6, rad: 3 });
  hard(add, rect(-25, -27, 25, -21), { name: 'Box stripe', ramp: 'accent', tone: 0.8, shade: 0.3, rim: 0.2, clip: b.id, outline: false });
  words(add, q.text, 0, -32.2, 4.4, { ramp: 'cocoa', tone: 1.2, w: 0.9 });
  box(add, -25, -37, 25, -33, { name: 'Lid', ramp: 'chrome', ...MAT.chrome, rad: 1.6 });
  hard(add, tube([[24, -24], [34, -30], [36, -36]], 1.2), { name: 'Handle', ramp: 'chrome', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.5 });
  // cones waiting in the holder on the lid
  for (let i = 0; i < 3; i++) waffleCone(add, -16 + i * 5, -44, 2.2, 7);
  coneAt(moved(add, 10, -37, 0.8), 0, 0, [q.f], rv, { sprinkles: true });
  // the umbrella
  line(add, [[-20, -37], [-20, -92]], { name: 'Umbrella pole', ramp: 'chrome', tone: 0.8, w: 1.6 });
  const u = hard(add, [[-50, -82], ...arc(-20, -82, 30, 16, 180, 360, 14), [10, -82], ...scallops(-50, 10, -82, 6, 2.6).reverse()], { name: 'Umbrella', ramp: 'accent', tone: 0.8, shade: 0.45, rim: 0.4 });
  for (let i = 0; i < 6; i += 2) hard(add, [[-20, -98], [-50 + i * 10, -80], [-40 + i * 10, -80]], { name: 'Umbrella stripe', ramp: 'vanilla', tone: 0.1, shade: 0.3, rim: 0.2, clip: u.id, outline: false });
  oval(add, -20, -98.6, 1.6, 1.6, { name: 'Umbrella tip', ramp: 'accent', tone: 0.6, shade: 0.3, rim: 0.3 });
  if (night) {
    line(add, [[-20, -80], [-20, -74]], { name: 'Lamp cord', ramp: 'chrome', tone: 1.6, w: 0.8 });
    oval(add, -20, -71, 2.4, 2.8, { name: 'Lamp', color: '#fff6d8', flat: true, shade: 0, outline: false });
  }
  if (season === 'winter') shape(add, [[-48, -84], [-36, -96], [-20, -99.5], [-4, -96], [8, -84], [-20, -92]], { name: 'Snow on the umbrella', ramp: 'vanilla', tone: 0, shade: 0.3, rim: 0.4 });
  return { glow: night ? [{ x: -20, y: -71, r: 56, c: '#fff2d0', k: 0.42 }] : [], moves: { kind: 'sway', parts: [u.id], pivot: [-20, -82], period: 2.6, amount: 0.15 }, contact: { x: 0, w: 60, a: 0.32 } };
}, { spec: { body: ['vanilla', 'mint', 'bubblegum'], umbrella: ['bubblegum', 'mint', 'lemon', 'berry'], text: ['ICE CREAM', 'GELATO', 'COOL'], f: FLAVOURS }, night: true, seasons: ['winter'] });

const popsicles = fam('popsicles', 'Popsicles', 'Food', ['food', 'ice', 'popsicle', 'cold', 'sweet'], ({ r, rv, add, q }) => {
  // a bucket of ice with popsicles standing in it: rounded bars on sticks, one with a bite, one dipped
  const b = hard(add, vessel(0, -14, 0, 14, 12, { round: 2 }), { name: 'Ice bucket', ramp: q.bucket, tone: 0.8, shade: 0.5, rim: 0.4, gloss: 0.3 });
  line(add, [[-13, -8], [13, -8]], { name: 'Bucket band', ramp: q.bucket, tone: 0.3, w: 1.4, clip: b.id });
  const n = q.n;
  for (let i = 0; i < n; i++) {
    const x = -((n - 1) * 6.4) / 2 + i * 6.4;
    const tilt = (i - (n - 1) / 2) * 4;
    const f = FLAVOURS[(i + Math.floor(r() * 6)) % 6];
    const a = moved(add, x, -14, 1);
    hard(a, tube([[0, 2], [tilt * 0.08, -4]], 0.9), { name: 'Stick', ramp: 'wafer', tone: 0.4, shade: 0.3, rim: 0.3 });
    const top = -4 - 15;
    const pts = rrect(-3.2 + tilt * 0.2, top, 3.2 + tilt * 0.2, -3.6, 3);
    const p = hard(a, i === 1 ? [...pts.slice(0, 4), [2.8 + tilt * 0.2, top + 3], [0.8 + tilt * 0.2, top + 1.2], [-0.4 + tilt * 0.2, top + 2.6], ...pts.slice(4)] : pts, { name: i === 1 ? 'Bitten popsicle' : 'Popsicle', ramp: f, tone: f === 'vanilla' ? 0.3 : 0.6, shade: 0.5, rim: 0.45, gloss: 0.45, cast: 0.3 });
    if (i % 3 === 2) hard(a, rect(-4 + tilt * 0.2, top - 1, 4 + tilt * 0.2, top + 6), { name: 'Chocolate dip', ramp: 'cocoa', tone: 1, shade: 0.4, rim: 0.4, gloss: 0.6, clip: p.id });
    shine(a, [[-1.8 + tilt * 0.2, top + 2.4], [-2 + tilt * 0.2, -6]], { w: 0.8, alpha: 0.7, clip: p.id });
  }
  shape(add, [[-13, -14], [-8, -17.6], [-2, -16], [4, -18], [10, -16.4], [13, -14]], { name: 'Ice', ramp: 'chrome', tone: 0.1, shade: 0.3, rim: 0.5, gloss: 0.6, alpha: 0.9 });
  void rv;
  return { rests: 'shelf' };
}, { spec: { bucket: ['mint', 'bubblegum', 'berry'], n: [3, 5] }, rests: 'shelf' });

const waffleIron = fam('waffle_iron', 'Waffle-cone iron', 'Kitchen', ['kitchen', 'waffle', 'cones', 'warm'], ({ r, rv, add, q }) => {
  // the round iron with its lid up and a fresh waffle on it, the cone roller, a stack of cones
  box(add, -20, -8, 6, 0, { name: 'Iron base', ramp: q.body, tone: 0.8, rad: 2, shade: 0.5, rim: 0.4, gloss: 0.3 });
  oval(add, -7, -8.4, 12, 3, { name: 'Iron plate', ramp: 'chrome', tone: 1.2, shade: 0.4, rim: 0.4 });
  oval(add, -7, -9, 10, 2.4, { name: 'Fresh waffle', ramp: 'wafer', tone: 0.6, shade: 0.3, rim: 0.3, texture: 'weave', seed: 2 });
  hard(add, [[-19, -10], [-17, -30], [3, -30], [5, -10]], { name: 'Lid', ramp: q.body, tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.3 });
  oval(add, -7, -20, 8.4, 7.4, { name: 'Lid plate', ramp: 'chrome', tone: 1, shade: 0.4, rim: 0.3, texture: 'weave', seed: 5 });
  hard(add, tube([[-7, -30], [-7, -36], [2, -36]], 1), { name: 'Lid handle', ramp: 'cocoa', tone: 1, shade: 0.4, rim: 0.3 });
  hard(add, [[9, -2], [13, -16], [15, -16], [11, -2]], { name: 'Cone roller', ramp: 'cocoa', tone: 0.8, shade: 0.4, rim: 0.4, texture: 'grain' });
  for (let i = 0; i < 4; i++) waffleCone(add, 20, -26 + i * 4, 4, 14);
  void r;
  void rv;
  return { glow: [{ x: -7, y: -10, r: 30, c: '#ffc890', k: 0.2 }], rests: 'shelf' };
}, { spec: { body: ['berry', 'mint', 'bubblegum'] }, rests: 'shelf' });

const parasol = fam('parasol_table', 'Parasol table', 'Furniture', ['furniture', 'outdoor', 'table', 'umbrella', 'sit'], ({ rv, add, q, season, data }) => {
  data.main = q.cloth;
  // a little round table with a scalloped striped parasol, a cone on the table, a chair each side
  heartChair(add, -24, q.cloth === 'lemon' ? 'mint' : 'lemon');
  copyShapes(moved(add, 24, 0, 1, null, true), (() => { const b = layerBench(); heartChair(b.add, 0, q.cloth === 'lemon' ? 'mint' : 'lemon'); return b.shapes; })());
  oval(add, 0, -1, 7, 1.6, { name: 'Table foot', ramp: 'chrome', ...MAT.chrome });
  box(add, -1.4, -23, 1.4, -1, { name: 'Pedestal', ramp: 'chrome', ...MAT.chrome, rad: 0.8 });
  box(add, -14, -26, 14, -22.5, { name: 'Table top', ramp: 'vanilla', tone: 0.3, rad: 1.6, shade: 0.4, rim: 0.4, gloss: 0.4 });
  line(add, [[0, -26], [0, -76]], { name: 'Parasol pole', ramp: 'chrome', tone: 0.8, w: 1.6 });
  const u = hard(add, [[-34, -70], ...arc(0, -70, 34, 14, 180, 360, 14), [34, -70], ...scallops(-34, 34, -70, 7, 2.6).reverse()], { name: 'Parasol', ramp: 'main', tone: 0.7, shade: 0.45, rim: 0.4 });
  for (let i = 0; i < 7; i += 2) hard(add, [[0, -84], [-34 + i * 9.7, -68], [-24.3 + i * 9.7, -68]], { name: 'Parasol stripe', ramp: 'vanilla', tone: 0.1, shade: 0.3, rim: 0.2, clip: u.id, outline: false });
  coneAt(moved(add, 0, -26, 0.75), 0, 0, [q.f, 'vanilla'], rv, { sprinkles: true });
  if (season === 'winter') shape(add, [[-32, -72], [-16, -82], [0, -85], [16, -82], [32, -72], [0, -78]], { name: 'Snow', ramp: 'vanilla', tone: 0, shade: 0.3, rim: 0.4 });
  if (season === 'autumn') for (const [lx, ly, a] of [[-12, -80, -10], [10, -81, 30]]) add({ name: 'Fallen leaf', type: 'path', pts: leafPts(lx, ly, 5, 2, a), ramp: 'wafer', tone: 0.8, shade: 0.3, rim: 0.3 });
  return { moves: { kind: 'sway', parts: [u.id], pivot: [0, -70], period: 3, amount: 0.12 } };
}, { spec: { cloth: ['bubblegum', 'mint', 'lemon', 'berry'], f: FLAVOURS }, seasons: ['autumn', 'winter'] });

export const FAMILIES = [coneFam, sundae, cabinet, pint, jars, softServe, stoolFam, tableSet, coneSign, flavourBoard, cart, popsicles, waffleIron, parasol];

// ---------- backgrounds ----------
// The pastel parlour: candy-striped walls, a big cone on the wall, the flavour board, the dipping cabinet and stools
// near, the sunny street through the windows.
const parlourBg = bgFamily(T, 'parlour', 'Pastel parlour', (seed, s) => {
  const r = seeded(seed);
  const rv = seeded(seed + 9);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 4, y: -10, scale: 0.8, ramp: 'vanilla', under: 'berry' });
  const out = layerBench();
  for (const x of spots(r, W, 5, 0.3)) roundTree(out.add, x, 10, r.range(50, 70), { ramp: 'mint', trunk: 'cocoa', tone: 1, flat: true, r });
  out.add({ name: 'Street', type: 'path', soft: false, pts: rect(0, 6, W, 60), ramp: 'chrome', tone: 1.2, flat: true, outline: false, shade: 0 });
  const wall = windowWall(seed + 3, W, { ramp: 'bubblegum', lower: 'mint', frame: 'vanilla', n: 2, bayW: 150, winTop: -236, winBot: -126, texture: 'stripes', tone: 0.35, lowerTone: 0.7, lowerTexture: 'stripes', rail: 'lemon', skirt: 'berry', cornice: 'vanilla', sill: 'lemon' });
  const glows = [];
  for (const b of wall.bays) {
    // scalloped valances over the windows
    hard(wall.add, [[b.x0 - 6, b.y0 - 6], [b.x1 + 6, b.y0 - 6], [b.x1 + 6, b.y0 + 8], ...scallops(b.x0 - 6, b.x1 + 6, b.y0 + 8, 8, 5).reverse(), [b.x0 - 6, b.y0 + 8]], { name: 'Valance', ramp: 'lemon', tone: 0.5, shade: 0.4, rim: 0.4, texture: 'folds' });
    glows.push(pendant(wall.add, (b.x0 + b.x1) / 2, -420, 150, { shade: 'berry', kind: 'dome', size: 1.2 }));
  }
  const [p0, p1] = wall.centres;
  copyShapes(moved(wall.add, p1.cx, -112, 0.9), coneSign.draft(2).shapes);
  glows.push({ x: p1.cx, y: -200, r: 70, c: '#ffd0ea', k: 0.3 });
  copyShapes(moved(wall.add, p0.cx, -150, 1.5), flavourBoard.draft(1).shapes);
  for (let i = 0; i < 7; i++) hard(wall.add, heartPts(40 + i * 90, -300, 9), { name: 'Painted heart', ramp: ['berry', 'mint', 'lemon'][i % 3], tone: 0.5, shade: 0.3, rim: 0.3 });
  floorShade(wall.add, W, 0, 6, 'berry');
  const near = layerBench();
  copyShapes(moved(near.add, 220, 0, 1.6), cabinet.draft(1).shapes);
  copyShapes(moved(near.add, 470, 0, 1.4), softServe.draft(1).shapes);
  for (const [i, x] of [70, 600].entries()) copyShapes(moved(near.add, x, 8, 1.2), stoolFam.draft(i + 1).shapes);
  const fg = layerBench();
  for (const x of [120, 430]) pendant(fg.add, x, -10, 24, { shade: 'bubblegum', kind: 'paper', size: 1.6, ramp: 'cocoa' });
  return bgSet({
    theme: T, id: 'parlour', seed: s, name: 'Pastel parlour', hint: 'candy-striped walls, a giant cone, the flavour board, the dipping cabinet and the soft-serve machine',
    tags: ['interior', 'ice cream', 'pastel', 'shop'],
    sky: skySet('candy'),
    layers: [
      layerOf('clouds', 'Clouds', 0.04, 0.06, 120, cl, { haze: 0.1 }),
      layerOf('street', 'The street outside', 0.25, 0.22, 226, out.shapes, { haze: 0.3, main: 'mint' }),
      layerOf('wall', 'The parlour wall', 0.55, 0.5, 334, wall.shapes, { main: 'bubblegum', accent: 'mint', haze: 0, ink: 0.55 }),
      layerOf('counter', 'The counter', 0.85, 0.85, 358, near.shapes, { main: 'bubblegum', haze: 0, ink: 0.7 }),
    ],
    foreground: [{ id: 'lamps', name: 'Paper lamps close', scroll: 1.3, y: 0, w: W, main: 'bubblegum', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('wall', glows)], { night: { tint: '#3a2c66', a: 0.2, glow: '#ffd0e8', ga: 0.06 }, dusk: { tint: '#6a4a8a', a: 0.14 } }),
  });
});
// The seaside kiosk: the sea and a lighthouse far, the beach, the kiosk with a giant cone on its roof, parasols,
// bunting.
const kioskBg = bgFamily(T, 'seaside', 'Seaside kiosk', (seed, s) => {
  const r = seeded(seed);
  const rv = seeded(seed + 7);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 5, y: 0, ramp: 'vanilla', under: 'berry' });
  const sea = layerBench();
  sea.add({ name: 'Sea', type: 'path', soft: false, pts: rect(0, -10, W, 100), ramp: 'mint', tone: 1.4, flat: true, outline: false, shade: 0 });
  for (let i = 0; i < 12; i++) sea.add({ name: 'Wave light', type: 'line', pts: [[i * 54 + 10, (i % 3) * 7], [i * 54 + 28, (i % 3) * 7 - 2]], ramp: 'mint', tone: 0.3, w: 1.4, alpha: 0.8, taper: true });
  const lx = 520;
  for (let k = 0; k < 4; k++) sea.add({ name: k % 2 ? 'Lighthouse band' : 'Lighthouse', type: 'path', soft: false, pts: rect(lx - 7 + k * 0.6, -60 + k * 12, lx + 7 - k * 0.6, -48 + k * 12), ramp: k % 2 ? 'bubblegum' : 'vanilla', tone: 0.4, flat: true, outline: false, shade: 0 });
  sea.add({ name: 'Lighthouse top', type: 'path', soft: false, pts: [[lx - 8, -60], [lx, -70], [lx + 8, -60]], ramp: 'bubblegum', tone: 0.9, flat: true, outline: false, shade: 0 });
  const beach = layerBench();
  const glows = [];
  hard(beach.add, [...lineOf((x) => -6 + Math.sin((x / W) * Math.PI * 4) * 3, W, 16), [W, 60], [0, 60]], { name: 'Beach', ramp: 'lemon', tone: 0.4, flat: true, outline: false, shade: 0 });
  // the kiosk with its giant cone, its counter, cones and parasols beside it
  const kx = 300;
  box(beach.add, kx - 60, -90, kx + 60, 0, { name: 'Kiosk', ramp: 'vanilla', tone: 0.3, rad: 4, shade: 0.4, rim: 0.3 });
  for (let x = kx - 54; x < kx + 56; x += 12) line(beach.add, [[x, -86], [x, -4]], { name: 'Kiosk stripe', ramp: 'bubblegum', tone: 0.6, w: 5, alpha: 0.8 });
  box(beach.add, kx - 46, -76, kx + 46, -40, { name: 'Serving hatch', ramp: 'mint', tone: 1.2, rad: 3, shade: 0.4, rim: 0.3 });
  box(beach.add, kx - 50, -40, kx + 50, -34, { name: 'Counter', ramp: 'lemon', tone: 0.5, rad: 1.6, shade: 0.4, rim: 0.4 });
  for (let i = 0; i < 4; i++) coneAt(moved(beach.add, kx - 33 + i * 22, -40, 0.9), 0, 0, [FLAVOURS[i], FLAVOURS[(i + 2) % 6]], rv, { sprinkles: i % 2 === 0 });
  awning(beach.add, kx - 66, kx + 66, -104, 16, 9, 'berry', 'vanilla', { scallop: 3.4 });
  copyShapes(moved(beach.add, kx, -104, 0.8), coneSign.draft(1).shapes.filter((sh) => !['Sign foot', 'Pole'].includes(sh.name)));
  glows.push({ x: kx, y: -58, r: 60, c: '#ffe8c8', k: 0.45 }, { x: kx, y: -170, r: 70, c: '#ffd0e8', k: 0.35 });
  for (const [i, x] of [110, 500].entries()) copyShapes(moved(beach.add, x, 0, 1.1), parasol.draft(i + 1).shapes);
  // bunting from the kiosk out to poles
  for (const [a, b] of [[[0, -120], [kx - 66, -104]], [[kx + 66, -104], [640, -120]]]) {
    const pts = sag(a, b, 16, 12);
    line(beach.add, pts, { name: 'Bunting string', ramp: 'cocoa', tone: 1.4, w: 0.8 });
    for (let i = 1; i < 12; i += 1) {
      const [px, py] = pts[i];
      hard(beach.add, [[px - 4, py], [px + 4, py], [px, py + 8]], { name: 'Bunting flag', ramp: FLAVOURS[i % 4], tone: 0.6, shade: 0.3, rim: 0.3 });
    }
  }
  const fg = layerBench();
  for (const px of [30, 400]) {
    fg.add({ name: 'Dune grass', type: 'path', pts: unionPts([{ x: px, y: -6, r: 18 }, { x: px + 22, y: -10, r: 16 }, { x: px + 44, y: -4, r: 14 }], 28, 12), ramp: 'mint', tone: 3, shade: 0.4, rim: 0.2 });
    for (let k = 0; k < 6; k++) fg.add({ name: 'Grass blade', type: 'path', pts: leafPts(px + k * 9, -10, 34, 3, -70 - k * 7), ramp: 'mint', tone: 3, shade: 0.3, rim: 0.2 });
  }
  void r;
  return bgSet({
    theme: T, id: 'seaside', seed: s, name: 'Seaside kiosk', hint: 'a striped ice cream kiosk on the beach, a giant cone on its roof, parasols and bunting, a lighthouse far',
    tags: ['outside', 'beach', 'seaside', 'ice cream', 'summer'],
    sky: skySet('candy'),
    layers: [
      layerOf('clouds', 'Clouds', 0.05, 0.08, 90, cl),
      layerOf('sea', 'The sea', 0.25, 0.2, 230, sea.shapes, { main: 'mint', haze: 0.25 }),
      layerOf('beach', 'The beach and the kiosk', 0.75, 0.7, 330, beach.shapes, { main: 'lemon', haze: 0, ink: 0.65 }),
    ],
    foreground: [{ id: 'dunes', name: 'Dune grass close', scroll: 1.35, y: 372, w: W, main: 'mint', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('beach', glows)]),
    seasons: { winter: { swap: { lemon: 'vanilla' } } },
  });
});
// The cart in the park: rolling lawns and trees (their seasons), a pond, a path, benches, the ice cream cart, lamps.
const parkBg = bgFamily(T, 'park', 'Cart in the park', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 4, y: 0, ramp: 'vanilla', under: 'berry' });
  const far = hills(seed + 2, W, { amp: 30, ramp: 'mint', tone: 1.2, trees: 7, treeRamp: 'mint', treeH: 40 });
  const mid = hills(seed + 3, W, { amp: 22, ramp: 'mint', tone: 0.8, trees: 4, treeRamp: 'leaf', treeH: 80, flat: false });
  const near = layerBench();
  const glows = [];
  hard(near.add, rect(0, -6, W, 60), { name: 'Lawn', ramp: 'mint', tone: 0.7, flat: true, outline: false, shade: 0 });
  hard(near.add, rect(0, 6, W, 22), { name: 'Path', ramp: 'lemon', tone: 0.6, flat: true, outline: false, shade: 0, texture: 'blocks', seed: 3 });
  near.add({ name: 'Pond', type: 'ellipse', e: { cx: 470, cy: -2, rx: 80, ry: 9 }, ramp: 'chrome', tone: 1.2, shade: 0.3, rim: 0.4, gloss: 0.6 });
  for (const x of [80, 260]) {
    box(near.add, x - 26, -22, x + 26, -17, { name: 'Bench seat', ramp: 'berry', tone: 0.9, rad: 1.4, shade: 0.4, rim: 0.4 });
    box(near.add, x - 26, -36, x + 26, -31, { name: 'Bench back', ramp: 'berry', tone: 0.9, rad: 1.4, shade: 0.4, rim: 0.4 });
    for (const lx of [x - 20, x + 20]) box(near.add, lx - 1.6, -36, lx + 1.6, -6, { name: 'Bench leg', ramp: 'cocoa', tone: 1.4, rad: 0.6, shade: 0.4, rim: 0.3 });
  }
  copyShapes(moved(near.add, 360, 14, 1.4), cart.draft(1).shapes);
  glows.push({ x: 332, y: -86, r: 50, c: '#fff2d0', k: 0.45 });
  for (const x of [170, 600]) glows.push(...lampPost(near.add, x, r, 0, { ramp: 'berry', h: 80 }));
  const fg = layerBench();
  for (const px of [20, 330]) {
    const circles = Array.from({ length: 5 }, (_, i) => ({ x: px + i * 16, y: -20 - Math.sin((i / 4) * Math.PI) * 14, r: 16 }));
    fg.add({ name: 'Flower bush', type: 'path', pts: unionPts(circles, 32, 10), ramp: 'leaf', tone: 3, shade: 0.4, rim: 0.2 });
  }
  return bgSet({
    theme: T, id: 'park', seed: s, name: 'Cart in the park', hint: 'an ice cream cart by the pond in a park, benches, lamps, trees through the seasons',
    tags: ['outside', 'park', 'cart', 'trees', 'seasons'],
    sky: skySet('garden'),
    layers: [
      layerOf('clouds', 'Clouds', 0.05, 0.08, 90, cl),
      layerOf('far', 'Far trees', 0.2, 0.18, 250, far.shapes, { main: 'mint', haze: 0.45 }),
      layerOf('mid', 'The park', 0.5, 0.45, 290, mid.shapes, { main: 'mint', haze: 0.12, ink: 0.4 }),
      layerOf('lawn', 'The lawn', 0.85, 0.85, 334, near.shapes, { main: 'mint', haze: 0, ink: 0.65 }),
    ],
    foreground: [{ id: 'bushes', name: 'Bushes close', scroll: 1.35, y: 372, w: W, main: 'leaf', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('lawn', glows)]),
    seasons: {
      spring: { layers: { mid: { ramps: { leaf: 'rose' } } } },
      autumn: { swap: { leaf: 'peach' }, layers: { mid: { ramps: { leaf: 'wafer' } } } },
      winter: { swap: { mint: 'vanilla', leaf: 'slate' } },
    },
  });
});

export const BACKGROUNDS = [parlourBg, kioskBg, parkBg];

// ---------- effects ----------
export const EFFECTS = [
  fxOf(T, 'sprinkle_fall', 'Sprinkles falling', { cat: 'weather', element: 'candy', size: 'big', loop: true, dur: 4, tags: ['sprinkles', 'sweet', 'party', 'fall'], layers: [
    { name: 'Sprinkles', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 640, h: 360, n: 16, s0: 2.6, s1: 2.6, cycles: 1, xcycles: 0, sway: 8, swayK: 2, spin: 2, shape: 'confetti', colors: ['#ff8ab8', '#8ae8ff', '#ffe27a', '#a8f08a', '#c8a8ff'], core: '#ffffff', seed: 11 },
  ] }),
  fxOf(T, 'melt_drip', 'Melty drips', { cat: 'ambient', element: 'water', size: 'tap', loop: true, dur: 2.4, tags: ['melt', 'drip', 'ice cream', 'summer'], layers: [
    { name: 'Drips', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, n: 2, w: 10, h: 2, s0: 2.4, s1: 2.8, rise: 0, fall: 22, cycles: 2, fin: 0.2, fout: 0.3, shape: 'drop', colors: ['#ffb0d0', '#fff0c0'], core: '#ffffff', seed: 4 },
  ] }),
  fxOf(T, 'brain_freeze', 'Brain freeze!', { cat: 'status', element: 'ice', size: 'tap', loop: true, dur: 1.6, tags: ['cold', 'freeze', 'funny', 'status'], layers: [
    { name: 'Flakes round', kind: 'orbit', t0: 0, t1: 1.6, ease: 'linear', y: -24, n: 3, s0: 3.4, s1: 3.4, a0: 1, a1: 1, spread1: 14, squash: 0.4, spin: 1, shape: 'flake', colors: ['#bfe8ff', '#e8f6ff'], core: '#ffffff' },
    { name: 'Shiver', kind: 'glyph', t0: 0, t1: 1.6, ease: 'linear', y: -36, s0: 4, s1: 4, a0: 1, a1: 1, shape: 'exclaim', wobble: 14, wobK: 4, color: '#8ad0ff', core: '#ffffff' },
  ] }),
  fxOf(T, 'scoop_pop', 'Scoop!', { cat: 'pickup', element: 'candy', size: 'tap', dur: 1, tags: ['pickup', 'scoop', 'sweet'], layers: [
    { name: 'Pop', kind: 'glow', t0: 0, t1: 0.4, ease: 'out', s0: 5, s1: 16, a0: 0.8, a1: 0, color: '#ffc8e0', core: '#ffffff', add: true },
    { name: 'Hearts', kind: 'icons', t0: 0, t1: 0.9, ease: 'out', n: 4, s0: 3.2, s1: 2.4, a0: 1, a1: 0, spread0: 3, spread1: 18, rise: 10, shape: 'heart', colors: ['#ff8ab8', '#8ae8d8', '#ffe27a'], core: '#ffffff', seed: 6 },
    { name: 'Sprinkles', kind: 'icons', t0: 0.05, t1: 0.9, ease: 'out', n: 6, s0: 2.4, s1: 2, a0: 1, a1: 0, spread0: 4, spread1: 22, fall: 8, spin: 1, shape: 'confetti', colors: ['#ff8ab8', '#8ae8ff', '#ffe27a', '#c8a8ff'], core: '#ffffff', seed: 14 },
  ] }),
  fxOf(T, 'frosty_sparkle', 'Frosty sparkle', { cat: 'ambient', element: 'ice', size: 'hit', loop: true, dur: 2.4, tags: ['cold', 'freezer', 'sparkle', 'frost'], layers: [
    { name: 'Cold mist', kind: 'wisps', t0: 0, t1: 2.4, ease: 'linear', s0: 10, s1: 10, a0: 0.6, a1: 0.6, n: 4, w: 60, h: 10, xcycles: 1, stretch: 2.2, color: '#e0f4ff', core: '#ffffff', seed: 3 },
    { name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, n: 4, w: 50, h: 12, s0: 2.6, s1: 1.2, rise: 8, cycles: 2, shape: 'sparkle', colors: ['#ffffff', '#cfeaff'], core: '#ffffff', seed: 8 },
  ] }),
  fxOf(T, 'cherry_bounce', 'Cherry on top', { cat: 'feedback', element: 'candy', size: 'tap', dur: 1.1, tags: ['cherry', 'finish', 'bonus', 'cute'], layers: [
    { name: 'Cherry', kind: 'glyph', t0: 0, t1: 1.1, ease: 'pop', y: -16, s0: 5, s1: 6, a0: 1, a1: 0, fadeOut: 0.25, shape: 'orb', bob: 3, bobK: 2, color: '#ff5a6a', core: '#ffd8dc' },
    { name: 'Stars', kind: 'icons', t0: 0.1, t1: 0.9, ease: 'out', y: -16, n: 5, s0: 2.8, s1: 1.4, a0: 1, a1: 0, spread0: 4, spread1: 18, shape: 'star', colors: ['#ffe27a', '#ffffff'], core: '#ffffff', seed: 9 },
  ] }),
];

export const PICKS = {
  props: [
    ['cone', 1], ['cone', 2], ['cone', 3], ['cone', 4], ['cone', 5],
    ['sundae', 1], ['sundae', 2], ['sundae', 3],
    ['dipping_cabinet', 1, ['night']], ['dipping_cabinet', 2, ['night']],
    ['pint', 1], ['pint', 2],
    ['topping_jars', 1], ['topping_jars', 2],
    ['soft_serve', 1, ['night']], ['soft_serve', 2],
    ['stool', 1], ['stool', 2], ['stool', 3],
    ['table_set', 1], ['table_set', 2],
    ['cone_sign', 1, ['night', 'winter']], ['cone_sign', 2, ['night']],
    ['flavour_board', 1], ['flavour_board', 2],
    ['cart', 1, ['night', 'winter']], ['cart', 2],
    ['popsicles', 1], ['popsicles', 2],
    ['waffle_iron', 1],
    ['parasol_table', 1, ['autumn', 'winter']], ['parasol_table', 2],
  ],
  backgrounds: [['parlour', 1], ['seaside', 1], ['park', 1]],
};
