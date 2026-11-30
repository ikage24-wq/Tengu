// Ramen shop (docs/library.md, pack 14 "Food and treats"): steam, noodles, paper lanterns. The theme's generators:
// its props in families (ramen bowls, the noodle pot, paper lanterns, noren curtains, the counter, stools, the ticket
// machine, menu tags, the shop sign, condiments, gyoza, a drinks vending machine, the delivery scooter, noodle crates,
// a potted maple by the door), its background sets (inside at the counter, the lantern alley at night, the ramen cart
// by the river) and its effects. Drawn with the food pack's kit (../diner/kit.js). Every draft a pure function of its
// seed (never Math.random).
import { family, DEG, rect, rrect, archTop, arc, vessel, domePts, bowlPts, scallops, drips, tube, sag, starPts, sparklePts, heartPts, ringLine, wavy, MAT, box, oval, line, shape, hard, shine, softShadow, words, neonWords, mixHex, cup, bowl, stool, awning, stringLights, paperLantern, crate, table, board, clock, moved, copyShapes, layerBench, unionPts, lumpPts, leafPts, paletteFrom, seeded } from '../diner/kit.js';
import { skySet, bgSet, bgFamily, fxOf, layerOf, lampsBy, lightsOf, clouds, hills, skyline, shopRow, street, lampPost, windowWall, pendant, floorShade, spots, roundTree, waveTop, lineOf } from '../diner/scenery.js';

const T = 'ramen_shop';
const fam = (id, name, cat, tags, draw, o) => family(T, id, name, cat, tags, draw, o);

// The palette's base colours: vermilion, warm cream, deep plum lacquer (the theme's keys), pale hinoki wood, golden
// noodles, seaweed, a jammy yolk, rosy chashu, indigo cloth.
export const BASES = {
  vermil: '#e8603a',
  broth: { c: '#f8e8c8', light: true, s: 0.6 },
  lacquer: { c: '#5a4a5a', s: 0.16, l: 0.44 },
  hinoki: '#d8a86a',
  noodle: '#f6d860',
  nori: { c: '#3e6a50', s: 0.3 },
  yolk: '#f6a830',
  chashu: '#e88a8e',
  aizome: '#3e5a9a',
  chrome: { c: '#c4cce0', light: true, s: 0.22 },
};
export const PALETTE = paletteFrom(BASES);

// ---------- the bowl and what's in it ----------
// A ramen bowl at (x, y) (its foot on y), `rx` wide: broth, a tuft of noodles lifted, toppings, chopsticks over it.
function ramenAt(add, x, y, rx, r, o = {}) {
  const depth = rx * 0.62;
  const top = y - depth - 1.6;
  const { bowl: b, inside } = bowl(add, x, top, rx, depth, { ramp: o.bowl ?? 'vermil', inside: o.bowl === 'broth' ? 'broth' : 'lacquer', flat: 0.3 });
  if (o.pattern) {
    // a band of soft waves round the bowl
    line(add, wavy(x - rx * 0.92, x + rx * 0.92, top + depth * 0.36, 0.9, 5, 24), { name: 'Bowl pattern', ramp: o.pattern, tone: 0.6, w: 1.1, clip: b.id });
    line(add, [[x - rx * 0.86, top + depth * 0.62], [x + rx * 0.86, top + depth * 0.62]], { name: 'Bowl band', ramp: o.pattern, tone: 0.8, w: 0.9, clip: b.id });
  }
  shine(add, [[x - rx * 0.7, top + depth * 0.2], [x - rx * 0.5, top + depth * 0.7]], { w: 1.2, alpha: 0.5, clip: b.id });
  const ry = rx * 0.3;
  const broth = oval(add, x, top + 0.4, rx * 0.9, ry * 0.86, { name: 'Broth', ramp: o.broth ?? 'yolk', tone: 0.6, shade: 0.35, rim: 0.2, gloss: 0.5, outline: false, clip: inside.id });
  // toppings sit round the broth's far half, noodles lifted in the middle
  const T2 = o.toppings ?? ['chashu', 'naruto', 'nori', 'egg', 'menma', 'scallion'];
  if (T2.includes('nori')) {
    for (const [dx, a] of [[-0.55, -14], [-0.34, -6]]) hard(add, [[x + dx * rx - 3, top + 1], [x + dx * rx - 4.4, top - rx * 0.62], [x + dx * rx + 3.2, top - rx * 0.66], [x + dx * rx + 4, top + 0.5]].map(([px, py]) => [px, py + a * 0.02]), { name: 'Nori', ramp: 'nori', tone: 1.6, shade: 0.45, rim: 0.35, gloss: 0.2 });
  }
  if (T2.includes('chashu')) {
    for (const [i, dx] of [-0.12, 0.16].entries()) {
      const cx = x + dx * rx;
      const c = oval(add, cx, top - 1.2 + i * 0.6, rx * 0.26, rx * 0.18, { name: 'Chashu', ramp: 'chashu', tone: 0.8, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3, a: -10 + i * 16 });
      line(add, arc(cx, top - 1.2 + i * 0.6, rx * 0.17, rx * 0.11, 200, 340, 6), { name: 'Chashu swirl', ramp: 'chashu', tone: 1.8, w: 0.8, clip: c.id });
    }
  }
  if (T2.includes('egg')) {
    // half an egg on its side: a white dome with a sliver of jammy yolk on its cut face (one egg, never a pair)
    const ex = x + rx * 0.52;
    hard(add, domePts(ex, top + 0.4, rx * 0.22, rx * 0.26, 10), { name: 'Egg', ramp: 'broth', tone: 0.1, shade: 0.45, rim: 0.4, gloss: 0.5, cast: 0.3 });
    hard(add, [...arc(ex - rx * 0.02, top + 0.2, rx * 0.12, rx * 0.12, 200, 340, 6), [ex + rx * 0.1, top + 0.4], [ex - rx * 0.13, top + 0.4]], { name: 'Yolk', ramp: 'yolk', tone: 0.7, shade: 0.3, rim: 0.2, gloss: 0.6, outline: false });
  }
  if (T2.includes('naruto')) {
    const nx = x - rx * 0.32;
    const n = hard(add, arc(nx, top - 0.4, rx * 0.17, rx * 0.13, 0, 360, 16).map(([px, py], i) => [px + (i % 2 ? 0.4 : -0.2), py]), { name: 'Naruto', ramp: 'broth', tone: 0.05, shade: 0.35, rim: 0.3, cast: 0.3 });
    line(add, [[nx, top - 0.4], ...arc(nx, top - 0.4, rx * 0.05, rx * 0.04, 0, 200, 5), ...arc(nx, top - 0.4, rx * 0.1, rx * 0.08, 200, 470, 7)], { name: 'Pink swirl', color: '#f58ab0', w: 1.1, clip: n.id });
  }
  if (T2.includes('menma')) for (const [i, dx] of [0.32, 0.4].entries()) hard(add, tube([[x + dx * rx, top + 1], [x + (dx + 0.08) * rx, top - 2.4]], 0.9 + i * 0.1), { name: 'Menma', ramp: 'hinoki', tone: 0.5, shade: 0.4, rim: 0.3 });
  // the noodles: a lifted tuft of wavy strands over the broth
  const nw = rx * 0.38;
  hard(add, [...wavy(x - nw, x + nw, top - 2.4, 0.8, 3, 14), [x + nw, top + 0.8], [x - nw, top + 0.8]], { name: 'Noodles', ramp: 'noodle', tone: 0.6, shade: 0.5, rim: 0.4, gloss: 0.4, cast: 0.3 });
  for (let i = 0; i < 4; i++) line(add, wavy(x - nw * 0.9, x + nw * 0.9, top - 1.4 + i * 0.6, 0.7, 2.5 + i * 0.4, 12, i * 1.3), { name: 'Noodle strand', ramp: 'noodle', tone: 1.5, w: 0.6, alpha: 0.7 });
  if (T2.includes('scallion')) for (let i = 0; i < 4; i++) {
    const sx = x + r.range(-0.4, 0.45) * rx;
    oval(add, sx, top - 1.6 + r.range(-1, 1), 1.2, 0.8, { name: 'Scallion', ramp: 'leaf', tone: 0.8, shade: 0.3, rim: 0.3, outline: false, a: r.range(-30, 30) });
  }
  void broth;
  if (o.sticks !== false) {
    for (const [dy, t] of [[0, 0], [1.6, 0.2]]) hard(add, tube([[x - rx * 1.15, top - 4 + dy], [x + rx * 1.2, top - 7.5 + dy]], 0.75, 0.55), { name: 'Chopstick', ramp: o.sticks ?? 'hinoki', tone: 0.6 + t, shade: 0.4, rim: 0.4, gloss: 0.2, cast: 0.3 });
  }
  return { b, top };
}
// Steam over something hot: soft rising curls (they sway: moves.parts).
function steam(add, x, y, h = 12, k = 1, n = 3) {
  const ids = [];
  for (let j = 0; j < n; j++) {
    const dx = (j - (n - 1) / 2) * 3.4 * k;
    const ph = j * 2.1;
    const pts = Array.from({ length: 8 }, (_, i) => [x + dx + Math.sin(ph + i * 1.05) * 1.8 * k, y - (h * i) / 7 - (j % 2) * 2]);
    ids.push(add({ name: 'Steam', type: 'line', pts, color: '#ffffff', w: 1.8 * k, alpha: 0.5, taper: true, blur: 0.4 }).id);
  }
  return ids;
}
const ramenBowl = fam('ramen_bowl', 'Ramen bowl', 'Food', ['food', 'ramen', 'noodles', 'hot', 'steam', 'bowl'], ({ r, add, q }) => {
  softShadow(add, 0, 0, q.rx * 0.7, 1.6);
  const tops = { shoyu: 'yolk', miso: 'hinoki', tonkotsu: 'broth', spicy: 'vermil' };
  const { top } = ramenAt(add, 0, 0, q.rx, r, { bowl: q.bowl, broth: tops[q.soup], pattern: q.bowl === 'broth' ? 'vermil' : q.bowl === 'vermil' ? 'broth' : 'yolk', toppings: q.soup === 'spicy' ? ['chashu', 'nori', 'menma', 'scallion'] : ['chashu', 'naruto', 'nori', 'egg', 'menma', 'scallion'].filter((_, i) => i !== (q.skip ?? 9)) });
  if (q.soup === 'spicy') for (let i = 0; i < 3; i++) oval(add, r.range(-q.rx * 0.5, q.rx * 0.5), top + r.range(-1, 1), 2.2, 0.8, { name: 'Chili oil', ramp: 'vermil', tone: 0.6, shade: 0.2, rim: 0, gloss: 0.6, outline: false });
  const ids = steam(add, 0, top - 8, 14, 1, 3);
  return { name: { shoyu: 'Shoyu ramen', miso: 'Miso ramen', tonkotsu: 'Tonkotsu ramen', spicy: 'Spicy ramen' }[q.soup], moves: { kind: 'sway', parts: ids, pivot: [0, top - 8], period: 2.6, amount: 0.4 }, rests: 'shelf' };
}, { spec: { rx: [13, 16], bowl: ['vermil', 'lacquer', 'broth', 'aizome'], soup: ['shoyu', 'miso', 'tonkotsu', 'spicy'], skip: [0, 9, 9, 3] }, rests: 'shelf' });

const noodlePot = fam('noodle_pot', 'Noodle pot', 'Kitchen', ['kitchen', 'cooking', 'pot', 'steam', 'hot'], ({ r, add, q, night }) => {
  // a burner on legs, a deep pot of boiling water, a noodle basket hooked on its rim, a ladle
  for (const x of [-14, 14]) box(add, x - 1.6, -12, x + 1.6, 0, { name: 'Burner leg', ramp: 'lacquer', tone: 1.4, rad: 0.8, shade: 0.5, rim: 0.3 });
  box(add, -17, -15, 17, -10, { name: 'Burner', ramp: 'lacquer', tone: 1.2, rad: 1.6, shade: 0.5, rim: 0.4, gloss: 0.2 });
  for (let i = 0; i < 4; i++) {
    const fx = -9 + i * 6;
    hard(add, [[fx - 2, -15], [fx, -19.5 - (i % 2) * 1.4], [fx + 2, -15]], { name: 'Flame', color: night ? '#9ad8ff' : '#7ab8f0', flat: true, shade: 0, outline: false, alpha: 0.85 });
  }
  const pot = hard(add, vessel(0, -48, -15, 16, 15, { round: 3 }), { name: 'Stock pot', ramp: q.pot, ...(q.pot === 'chrome' ? MAT.chrome : MAT.enamel), tone: 0.7 });
  for (const y of [-42, -21]) line(add, [[-15.6, y], [15.6, y]], { name: 'Pot band', ramp: q.pot, tone: 2.4, w: 0.9, alpha: 0.6, clip: pot.id });
  for (const s of [-1, 1]) hard(add, tube([[s * 15.5, -40], [s * 19.5, -40], [s * 19.5, -36], [s * 15.5, -36]], 1), { name: 'Pot handle', ramp: q.pot, tone: 1.2, shade: 0.4, rim: 0.4 });
  oval(add, 0, -48, 16, 3.8, { name: 'Pot rim', ramp: q.pot, tone: 0.4, shade: 0.4, rim: 0.4 });
  oval(add, 0, -47.6, 14.6, 3, { name: 'Boiling water', ramp: 'broth', tone: 0.8, shade: 0.3, rim: 0.2, gloss: 0.4, outline: false });
  for (let i = 0; i < 3; i++) oval(add, -8 + i * 7 + r.range(-1, 1), -47.8 + r.range(-0.6, 0.6), 1.6, 0.8, { name: 'Bubble', ramp: 'broth', tone: 0.05, shade: 0.2, rim: 0.4, outline: false });
  // the noodle basket: a deep woven cup on a long handle, hooked over the rim
  const bk = hard(add, vessel(8, -52, -40, 5, 4.2, { round: 2.6 }), { name: 'Noodle basket', ramp: 'chrome', tone: 0.8, shade: 0.55, rim: 0.4, texture: 'weave', seed: 4 });
  void bk;
  hard(add, [...wavy(3.4, 12.6, -53.6, 0.7, 2.5, 10), [12.6, -51.5], [3.4, -51.5]], { name: 'Noodles in it', ramp: 'noodle', tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.3 });
  hard(add, tube([[11, -52], [20, -60], [28, -63]], 1.1), { name: 'Basket handle', ramp: 'hinoki', tone: 0.9, shade: 0.4, rim: 0.4, texture: 'grain' });
  // the ladle resting in it
  hard(add, tube([[-6, -50], [-14, -64]], 0.9), { name: 'Ladle handle', ramp: 'chrome', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.4 });
  const ids = steam(add, -2, -54, 16, 1.2, 3);
  return { glow: night ? [{ x: 0, y: -16, r: 30, c: '#9ad8ff', k: 0.25, flicker: 0.2 }] : [], moves: { kind: 'sway', parts: ids, pivot: [-2, -54], period: 2.4, amount: 0.45 } };
}, { spec: { pot: ['chrome', 'broth', 'lacquer'] }, night: true });

const lantern = fam('lantern', 'Paper lantern', 'Light', ['light', 'lantern', 'hanging', 'glow', 'paper'], ({ r, add, q, night, data }) => {
  data.main = q.paper;
  data.accent = 'lacquer';
  line(add, [[0, 0], [0, 6]], { name: 'Hook cord', ramp: 'lacquer', tone: 2.2, w: 1.1 });
  oval(add, 0, 1, 1.6, 1.6, { name: 'Hook ring', ramp: 'lacquer', tone: 1.4, shade: 0.3, rim: 0.4 });
  const ry = q.tall ? 15 : 11.5;
  const rx = q.tall ? 9 : 11;
  const cy = 9 + ry;
  const { body, glows } = paperLantern(add, 0, cy, rx, ry, 'main', night, {
    cap: 'accent',
    tasselRamp: 'accent',
    mark: (b) => {
      // its mark: a bowl with steam, or a band, painted on
      if (q.mark === 'bowl') {
        hard(add, [...arc(0, cy - 0.5, rx * 0.42, rx * 0.36, 180, 0, 8)], { name: 'Painted bowl', ramp: q.ink, tone: night ? 1 : 1.6, shade: 0.2, rim: 0, outline: false, clip: b.id });
        for (const dx of [-2.6, 0.4, 3.2]) line(add, wavy(cy - 7, cy - 2.2, dx, 0.7, 1, 6).map(([a, bb]) => [bb, a]), { name: 'Painted steam', ramp: q.ink, tone: night ? 1 : 1.6, w: 0.9, clip: b.id });
      } else if (q.mark === 'band') {
        for (const y of [cy - ry * 0.55, cy + ry * 0.55]) hard(add, rect(-rx - 1, y - 1.6, rx + 1, y + 1.6), { name: 'Painted band', ramp: q.ink, tone: night ? 1 : 1.4, shade: 0.3, rim: 0, outline: false, clip: b.id });
      } else {
        line(add, [[0, cy - ry * 0.6], ...arc(0, cy, rx * 0.25, ry * 0.3, -90, 200, 8), [rx * 0.1, cy + ry * 0.55]], { name: 'Painted swirl', ramp: q.ink, tone: night ? 1 : 1.6, w: 1.4, clip: b.id });
      }
    },
  });
  void body;
  void r;
  return { glow: glows, moves: { kind: 'pendulum', pivot: [0, 0], period: 1.8, amount: 0.5 }, rests: 'hang', contact: null, name: q.tall ? 'Tall paper lantern' : 'Round paper lantern' };
}, { spec: { paper: ['vermil', 'broth', 'vermil', 'yolk'], ink: ['lacquer', 'aizome', 'vermil'], mark: ['bowl', 'band', 'swirl'], tall: [false, true] }, night: true, rests: 'hang' });

const noren = fam('noren', 'Noren curtain', 'Cloth', ['cloth', 'door', 'curtain', 'entrance'], ({ r, add, q, data }) => {
  data.main = q.cloth;
  data.accent = 'broth';
  const W = q.w / 2;
  const H = q.h;
  const n = q.panels;
  // the rod, then the panels hanging from it with slits between, the shop's mark across them
  for (const s of [-1, 1]) oval(add, s * (W + 3), -H - 1, 2, 2, { name: 'Rod end', ramp: 'hinoki', tone: 1, shade: 0.4, rim: 0.4 });
  box(add, -W - 3, -H - 2.4, W + 3, -H + 0.4, { name: 'Rod', ramp: 'hinoki', ...MAT.wood, rad: 1.2 });
  const pw = (2 * W) / n;
  const ids = [];
  for (let i = 0; i < n; i++) {
    const x0 = -W + pw * i + 0.6;
    const x1 = x0 + pw - 1.2;
    const sway = r.range(-1, 1);
    const p = hard(add, [[x0, -H], [x1, -H], [x1 + sway, -H * 0.06], ...arc((x0 + x1) / 2 + sway, -H * 0.06, (x1 - x0) / 2, 1.2, 0, 180, 4).slice(1, -1), [x0 + sway, -H * 0.06]], { name: 'Panel', ramp: 'main', tone: 1, shade: 0.5, rim: 0.3, texture: 'folds', seed: i + 3 });
    ids.push(p.id);
    hard(add, rect(x0 - 1, -H, x1 + 1, -H + 4), { name: 'Panel top', ramp: 'main', tone: 1.6, shade: 0.3, rim: 0, outline: false, clip: p.id });
  }
  // the mark: a big white bowl with steam over the middle panels
  const mx = 0;
  const my = -H * 0.48;
  const R = Math.min(W * 0.4, H * 0.28);
  if (q.mark === 'bowl') {
    hard(add, [...arc(mx, my, R, R * 0.78, 180, 0, 10)], { name: 'Bowl mark', ramp: 'accent', tone: 0.1, shade: 0.2, rim: 0, outline: false });
    for (const dx of [-R * 0.4, 0, R * 0.4]) line(add, wavy(my - R * 0.9, my - R * 0.15, mx + dx, R * 0.08, 1, 8).map(([a, b]) => [b, a]), { name: 'Steam mark', ramp: 'accent', tone: 0.1, w: R * 0.12 });
  } else if (q.mark === 'circle') {
    line(add, ringLine(mx, my, R, R, 24), { name: 'Circle mark', ramp: 'accent', tone: 0.1, w: R * 0.18 });
    line(add, wavy(mx - R * 0.6, mx + R * 0.6, my, R * 0.14, 1.5, 12), { name: 'Noodle mark', ramp: 'accent', tone: 0.1, w: R * 0.14 });
  } else {
    words(add, 'RAMEN', mx, my - R * 0.4, R * 0.8, { ramp: 'accent', tone: 0.1, w: R * 0.16 });
  }
  return { moves: { kind: 'cloth', pivot: [0, -H], parts: ids, period: 2.6, amount: 0.4 }, rests: 'wall', layer: 'front', contact: null, hint: 'a split doorway curtain with the shop\'s mark; it sways as someone walks through' };
}, { spec: { cloth: ['aizome', 'vermil', 'lacquer', 'broth'], w: [44, 64], h: [34, 46], panels: [3, 4], mark: ['bowl', 'circle', 'word'] }, rests: 'wall', layer: 'front' });

// Little things on a counter (each standing on y).
function chopstickPot(add, x, y) {
  softShadow(add, x, y, 4, 1);
  for (let i = 0; i < 5; i++) line(add, [[x - 1.6 + i * 0.8, y - 6], [x - 2.4 + i * 1.2, y - 14 + (i % 2)]], { name: 'Chopstick', ramp: 'hinoki', tone: 0.8 + (i % 2) * 0.4, w: 0.9 });
  hard(add, vessel(x, y - 8, y, 3.4, 3.2, { round: 1 }), { name: 'Chopstick pot', ramp: 'lacquer', tone: 1.2, shade: 0.5, rim: 0.4, gloss: 0.3 });
  line(add, [[x - 3.2, y - 5], [x + 3.2, y - 5]], { name: 'Pot stripe', ramp: 'vermil', tone: 0.9, w: 1 });
}
function chiliJar(add, x, y) {
  softShadow(add, x, y, 3.4, 0.9);
  const j = hard(add, vessel(x, y - 7, y, 3, 3.2, { round: 1.2, belly: 0.4 }), { name: 'Chili oil jar', ramp: 'broth', ...MAT.glass, alpha: 0.6 });
  hard(add, rect(x - 4, y - 4.2, x + 4, y), { name: 'Chili oil', ramp: 'vermil', tone: 1, shade: 0.3, rim: 0, gloss: 0.4, clip: j.id, outline: false });
  hard(add, domePts(x, y - 7, 3.2, 2, 6), { name: 'Jar lid', ramp: 'vermil', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.3 });
  line(add, [[x + 1.4, y - 8], [x + 4, y - 11]], { name: 'Spoon', ramp: 'chrome', tone: 0.5, w: 1 });
}
function shaker(add, x, y, ramp = 'lacquer') {
  softShadow(add, x, y, 2.6, 0.8);
  hard(add, vessel(x, y - 8, y, 2, 2.2, { round: 1 }), { name: 'Pepper shaker', ramp, tone: 1, shade: 0.5, rim: 0.4, gloss: 0.4 });
  hard(add, domePts(x, y - 8, 2.2, 2, 6), { name: 'Shaker cap', ramp: 'chrome', ...MAT.chrome });
}
function soyBottle(add, x, y) {
  softShadow(add, x, y, 3, 0.9);
  const b = hard(add, vessel(x, y - 9, y, 2, 3, { round: 1.2, belly: 0.6 }), { name: 'Soy bottle', ramp: 'broth', ...MAT.glass, alpha: 0.6 });
  hard(add, rect(x - 4, y - 6, x + 4, y), { name: 'Soy sauce', ramp: 'lacquer', tone: 2, shade: 0.3, rim: 0, clip: b.id, outline: false });
  hard(add, [[x - 1.8, y - 9], [x + 1.8, y - 9], [x + 1.2, y - 11.5], [x - 1.2, y - 11.5]], { name: 'Bottle cap', ramp: 'vermil', tone: 0.9, shade: 0.4, rim: 0.4 });
  line(add, [[x + 1, y - 11], [x + 3.4, y - 12.4]], { name: 'Spout', ramp: 'vermil', tone: 1, w: 0.9 });
}
function waterJug(add, x, y) {
  softShadow(add, x, y, 4.5, 1);
  const j = hard(add, vessel(x, y - 13, y, 3.4, 4.4, { round: 1.6, belly: 0.6 }), { name: 'Water jug', ramp: 'chrome', ...MAT.glass, alpha: 0.5 });
  hard(add, rect(x - 6, y - 9, x + 6, y), { name: 'Water', color: '#bfe6ff', flat: true, shade: 0, outline: false, alpha: 0.6, clip: j.id });
  hard(add, tube([[x + 3.4, y - 11.5], [x + 6.4, y - 10.5], [x + 6, y - 5], [x + 3.8, y - 4]], 0.8), { name: 'Jug handle', ramp: 'chrome', tone: 0.8, shade: 0.4, rim: 0.4 });
  shine(add, [[x - 2.4, y - 10], [x - 2.6, y - 4]], { w: 0.8, clip: j.id });
}

const counter = fam('counter', 'Ramen counter', 'Furniture', ['furniture', 'counter', 'wood', 'shop'], ({ r, add, q, data }) => {
  data.main = q.wood;
  data.accent = q.front;
  const W = q.w / 2;
  box(add, -W, -32, W, 0, { name: 'Counter front', ramp: 'accent', ...MAT.wood, tone: q.front === 'lacquer' ? 1.2 : 1, rad: 1.2 });
  const n = Math.max(3, Math.round((2 * W) / 22));
  for (let i = 1; i < n; i++) line(add, [[-W + (2 * W * i) / n, -31], [-W + (2 * W * i) / n, -1]], { name: 'Board joint', ramp: 'accent', tone: 2.4, w: 0.9, alpha: 0.7 });
  box(add, -W + 1, -4, W - 1, 0, { name: 'Foot rail', ramp: 'chrome', ...MAT.chrome, rad: 1 });
  box(add, -W - 3, -36, W + 3, -31.5, { name: 'Counter top', ramp: 'main', ...MAT.wood, tone: 0.8, rad: 1.4, cast: 0.3 });
  // the raised shelf at the back where bowls are passed over
  box(add, -W + 2, -46, W - 2, -36, { name: 'Raised ledge', ramp: 'accent', ...MAT.wood, tone: 1.4, rad: 1 });
  box(add, -W, -49, W, -45.5, { name: 'Ledge top', ramp: 'main', ...MAT.wood, tone: 0.7, rad: 1.2 });
  const things = [chopstickPot, chiliJar, (a, x, y) => shaker(a, x, y), soyBottle, waterJug];
  const picks = [];
  while (picks.length < 3) {
    const f = r.pick(things);
    if (!picks.includes(f)) picks.push(f);
  }
  picks.forEach((f, i) => f(add, -W + (2 * W * (i + 0.5)) / 3 + r.range(-3, 3), -49));
  if (q.bowl) ramenAt(moved(add, W * 0.45, -36, 0.7), 0, 0, 13, r, { bowl: 'vermil', pattern: 'broth', sticks: 'vermil' });
  return {};
}, { spec: { wood: ['hinoki', 'hinoki', 'lacquer'], front: ['hinoki', 'lacquer', 'vermil'], w: [70, 100], bowl: [true, false] } });

const stoolFam = fam('stool', 'Ramen stool', 'Furniture', ['furniture', 'seat', 'sit', 'stool'], ({ add, q, data }) => {
  data.main = q.seat;
  data.accent = q.legs;
  if (q.kind === 'wood') {
    // a round wooden stool with four splayed legs and a rung
    for (const [x0, x1, t] of [[-6, -8.5, 1.4], [6, 8.5, 1.4], [-2.4, -3.4, 2], [2.4, 3.4, 2]]) hard(add, tube([[x0, -q.h + 3], [x1, 0]], 1.3, 1.5), { name: 'Leg', ramp: 'accent', tone: t, shade: 0.5, rim: 0.3, texture: 'grain' });
    line(add, [[-7, -q.h * 0.35], [7, -q.h * 0.35]], { name: 'Rung', ramp: 'accent', tone: 1.6, w: 1.6 });
    hard(add, rect(-7, -q.h + 3, 7, -q.h + 5.4), { name: 'Seat shadow', ramp: 'accent', tone: 2.6, flat: true, shade: 0, outline: false, alpha: 0.55 });
    const seat = box(add, -10, -q.h - 1, 10, -q.h + 3.4, { name: 'Seat', ramp: 'main', ...MAT.wood, tone: 1, rad: 2 });
    line(add, [[-9, -q.h + 1.6], [9, -q.h + 1.6]], { name: 'Seat edge', ramp: 'main', tone: 2, w: 0.7, alpha: 0.7, clip: seat.id });
    oval(add, 0, -q.h - 1, 10, 2.2, { name: 'Seat top', ramp: 'main', ...MAT.wood, tone: 0.5 });
    line(add, ringLine(0, -q.h - 1, 6.5, 1.3, 16), { name: 'Turned ring', ramp: 'main', tone: 1.6, w: 0.6, alpha: 0.7 });
    shine(add, [[-6, -q.h - 1.6], [1, -q.h - 2.2]], { w: 0.8, alpha: 0.5 });
    return { name: 'Wooden stool' };
  }
  const { top } = stool(add, 0, q.h, { seat: 'main', metal: 'chrome', r: 9 });
  box(add, -3.4, -q.h + 2.6, 3.4, -q.h + 5.2, { name: 'Collar', ramp: 'chrome', ...MAT.chrome, rad: 1 });
  shine(add, [[-5.5, -q.h - 2.4], [1, -q.h - 2.9]], { w: 0.9, alpha: 0.6, clip: top.id });
  for (const sx of [-1, 1]) line(add, [[sx * 5, -q.h * 0.4], [sx * 1.6, -q.h * 0.55]], { name: 'Ring strut', ramp: 'chrome', tone: 1.3, w: 0.9 });
  return { name: 'Round stool' };
}, { spec: { kind: ['wood', 'vinyl'], seat: ['vermil', 'hinoki', 'lacquer'], legs: ['hinoki', 'lacquer'], h: [22, 28] } });

const ticketMachine = fam('ticket_machine', 'Ticket machine', 'Machine', ['machine', 'shop', 'order', 'glow', 'buttons'], ({ r, add, q, night, data }) => {
  data.main = q.body;
  data.accent = 'chrome';
  box(add, -17, -6, 17, 0, { name: 'Base', ramp: 'lacquer', tone: 1.6, rad: 1.2, shade: 0.5, rim: 0.3 });
  const m = box(add, -16, -64, 16, -5, { name: 'Ticket machine', ramp: 'main', ...MAT.enamel, tone: 0.7, rad: 3 });
  box(add, -14, -62, 14, -55, { name: 'Header', ramp: 'vermil', tone: 0.9, rad: 1.6, shade: 0.4, rim: 0.3, gloss: 0.3 });
  words(add, 'TICKETS', 0, -60.6, 4, { ramp: 'broth', tone: 0.1, w: 0.8 });
  // the buttons: rows of pictures of what you can order (a bowl, a plate, a drink), each lit at night
  const pics = ['bowl', 'bowl', 'gyoza', 'drink'];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const x0 = -12.5 + col * 8.6;
      const y0 = -52 + row * 7;
      const b = box(add, x0, y0, x0 + 7.6, y0 + 6, { name: 'Button', ramp: row === 0 ? 'yolk' : 'broth', tone: night ? 0 : 0.3, rad: 1.2, shade: 0.4, rim: 0.3, gloss: 0.3 });
      const p = pics[(row + col) % 4];
      const cx = x0 + 3.8;
      const cy = y0 + 3.4;
      if (p === 'bowl') hard(add, arc(cx, cy - 0.6, 2.2, 1.8, 180, 0, 6), { name: 'Bowl picture', ramp: 'vermil', tone: 0.8, shade: 0.2, rim: 0, outline: false, clip: b.id });
      else if (p === 'gyoza') hard(add, domePts(cx, cy + 0.8, 2.4, 1.8, 6), { name: 'Gyoza picture', ramp: 'hinoki', tone: 0.6, shade: 0.2, rim: 0, outline: false, clip: b.id });
      else box(add, cx - 1, cy - 2, cx + 1, cy + 1.8, { name: 'Drink picture', ramp: 'aizome', tone: 0.8, rad: 0.6, shade: 0.2, rim: 0, outline: false, clip: b.id });
    }
  }
  // the coin slot, the money window, the ticket tray
  box(add, -12.5, -23, -2, -18, { name: 'Money window', ramp: 'lacquer', tone: 2, rad: 1, shade: 0.3, rim: 0.2 });
  line(add, [[-10.5, -20.5], [-4, -20.5]], { name: 'Money digits', color: '#a8f0c8', w: 1 });
  box(add, 3, -23, 12.5, -18, { name: 'Coin slot plate', ramp: 'accent', ...MAT.chrome, rad: 1 });
  line(add, [[7.75, -22], [7.75, -19]], { name: 'Coin slot', ramp: 'lacquer', tone: 2.4, w: 1 });
  box(add, -10, -14, 10, -8, { name: 'Ticket tray', ramp: 'accent', ...MAT.chrome, rad: 2 });
  box(add, -3, -15, 4, -11, { name: 'Ticket', ramp: 'broth', tone: 0.1, rad: 0.5, shade: 0.3, rim: 0.2 });
  shine(add, [[-13, -50], [-14, -20]], { w: 1.4, alpha: 0.35, clip: m.id });
  void r;
  return { glow: night ? [{ x: 0, y: -38, r: 54, c: '#fff2d0', k: 0.38 }] : [], moves: night ? { kind: 'glow', period: 2.4, amount: 0.12 } : undefined };
}, { spec: { body: ['broth', 'vermil', 'aizome'] }, night: true });

const menuTags = fam('menu_tags', 'Menu tags', 'Sign', ['sign', 'menu', 'wall', 'wood'], ({ r, add, q, data }) => {
  data.main = q.wood;
  data.accent = 'lacquer';
  // a rail with wooden tags hanging from it, each brushed with a dish (soft strokes) and its price
  const n = q.n;
  const W = n * 8.6;
  box(add, -W / 2 - 3, -50, W / 2 + 3, -46.5, { name: 'Rail', ramp: 'accent', ...MAT.wood, tone: 1.4, rad: 1.2 });
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + 4.3 + i * 8.6;
    const h = r.range(30, 38);
    const t = box(add, x - 3.6, -46.5, x + 3.6, -46.5 + h, { name: 'Menu tag', ramp: i % 4 === 3 ? 'vermil' : 'main', ...MAT.wood, tone: 0.6, rad: 1 });
    const ink = i % 4 === 3 ? 'broth' : 'lacquer';
    // brushed strokes down the tag (a dish's name as soft marks, never letters of a real script)
    for (let k = 0; k < 3; k++) line(add, [[x - 1.4 + r.range(-0.4, 0.4), -42 + k * 6], [x + 1.4 + r.range(-0.4, 0.4), -40.6 + k * 6 + r.range(-0.6, 0.6)]], { name: 'Brush mark', ramp: ink, tone: ink === 'broth' ? 0.1 : 2, w: 1.2, taper: true, clip: t.id });
    line(add, [[x - 1.6, -46.5 + h - 4], [x + 1.6, -46.5 + h - 4]], { name: 'Price', ramp: 'vermil', tone: ink === 'broth' ? 0 : 0.9, w: 1.1, clip: t.id });
  }
  return { rests: 'wall', layer: 'back', contact: null };
}, { spec: { wood: ['hinoki', 'broth', 'hinoki'], n: [4, 7] }, rests: 'wall', layer: 'back' });

const shopSign = fam('shop_sign', 'Ramen sign', 'Sign', ['sign', 'shop', 'wood', 'glow', 'entrance'], ({ r, add, q, night, data }) => {
  data.main = q.board;
  data.accent = q.paint;
  const W = q.w / 2;
  // a thick plank sign with the bowl painted on, the word across, a little lamp over it at night
  box(add, -W, -24, W, 0, { name: 'Sign plank', ramp: 'main', ...MAT.wood, tone: q.board === 'lacquer' ? 1.3 : 0.9, rad: 3 });
  line(add, [...rrect(-W + 2.4, -21.6, W - 2.4, -2.4, 2), [-W + 2.4, -18]], { name: 'Carved edge', ramp: 'main', tone: 2.4, w: 0.9, soft: false, alpha: 0.8 });
  const bx = -W + 12;
  hard(add, [...arc(bx, -11, 7, 6, 180, 0, 8)], { name: 'Painted bowl', ramp: 'accent', tone: 0.8, shade: 0.4, rim: 0.3, gloss: 0.2 });
  hard(add, [...wavy(bx - 4, bx + 4, -12.4, 0.6, 2, 8), [bx + 4, -10.6], [bx - 4, -10.6]], { name: 'Painted noodles', ramp: 'noodle', tone: 0.4, shade: 0.3, rim: 0.2 });
  for (const dx of [-2.4, 0.4, 3]) line(add, wavy(-21, -14, bx + dx, 0.7, 1, 6).map(([a, b]) => [b, a]), { name: 'Painted steam', ramp: q.board === 'lacquer' ? 'broth' : 'lacquer', tone: q.board === 'lacquer' ? 0.2 : 1.6, w: 1, alpha: 0.8 });
  words(add, q.text, bx + 10 + (W * 2 - 24) / 2 - 2, -16.2, 9, { ramp: q.board === 'lacquer' ? 'broth' : 'accent', tone: q.board === 'lacquer' ? 0.1 : 1.1, w: 1.6, align: 'center' });
  // brackets on the wall, and the lamp
  for (const s of [-1, 1]) box(add, s * W * 0.7 - 1.4, -28, s * W * 0.7 + 1.4, -23, { name: 'Bracket', ramp: 'lacquer', tone: 1.6, rad: 0.6, shade: 0.4, rim: 0.3 });
  line(add, [[W - 6, -24], [W - 6, -30], [W - 13, -31]], { name: 'Lamp arm', ramp: 'lacquer', tone: 1.8, w: 1.2 });
  hard(add, [[W - 17, -31], [W - 9, -31], [W - 11, -27], [W - 15, -27]], { name: 'Lamp hood', ramp: 'lacquer', tone: 1.4, shade: 0.4, rim: 0.4 });
  if (night) hard(add, [[W - 15, -27], [W - 11, -27], [W - 4, -6], [W - 26, -6]], { name: 'Lamp light', color: '#fff2c8', flat: true, shade: 0, outline: false, alpha: 0.28, blur: 2 });
  void r;
  return { glow: night ? [{ x: W - 13, y: -20, r: 50, c: '#ffd890', k: 0.42 }] : [], rests: 'wall', layer: 'back', contact: null, name: `"${q.text}" sign` };
}, { spec: { board: ['hinoki', 'lacquer', 'hinoki'], paint: ['vermil', 'aizome'], w: [64, 80], text: ['RAMEN', 'NOODLES', 'RAMEN'] }, night: true, rests: 'wall', layer: 'back' });

const condiments = fam('condiments', 'Condiment tray', 'Food', ['food', 'condiments', 'table', 'tray'], ({ r, add, q }) => {
  box(add, -16, -3.4, 16, 0, { name: 'Tray', ramp: q.tray, ...MAT.wood, tone: q.tray === 'lacquer' ? 1.3 : 0.9, rad: 1.4 });
  line(add, [[-14.5, -2.4], [14.5, -2.4]], { name: 'Tray lip', ramp: q.tray, tone: 0.4, w: 0.8, alpha: 0.8 });
  const order = [chiliJar, soyBottle, (a, x, y) => shaker(a, x, y, q.shaker), chopstickPot];
  const xs = [-11, -4, 3, 10.5];
  const start = Math.floor(r() * 4);
  for (let i = 0; i < 4; i++) order[(start + i) % 4](add, xs[i], -3.4);
  return { rests: 'shelf' };
}, { spec: { tray: ['lacquer', 'hinoki'], shaker: ['lacquer', 'vermil', 'aizome'] }, rests: 'shelf' });

const gyoza = fam('gyoza', 'Gyoza plate', 'Food', ['food', 'dumplings', 'hot', 'plate'], ({ r, add, q }) => {
  // an oval plate, a row of pleated dumplings with crispy golden bottoms, a little dish of dipping sauce
  oval(add, -2, -2, 18, 4, { name: 'Plate', ramp: q.plate, tone: 0.3, shade: 0.45, rim: 0.4, gloss: 0.3 });
  line(add, ringLine(-2, -2, 15.5, 3.2), { name: 'Plate band', ramp: 'vermil', tone: 1, w: 0.7, alpha: 0.8 });
  const n = q.n;
  for (let i = 0; i < n; i++) {
    const x = -2 - ((n - 1) * 5.4) / 2 + i * 5.4;
    const g = hard(add, [...domePts(x, -2.2, 4.4, 5.6, 10)], { name: 'Gyoza', ramp: 'broth', tone: 0.3, shade: 0.5, rim: 0.4, gloss: 0.2, cast: 0.35 });
    hard(add, rect(x - 5, -4.2, x + 5, -1.6), { name: 'Crispy bottom', ramp: 'hinoki', tone: 0.6, shade: 0.3, rim: 0, gloss: 0.3, clip: g.id, outline: false });
    for (let k = 0; k < 3; k++) line(add, [[x - 2 + k * 2, -7.4], [x - 1.4 + k * 2, -5.2]], { name: 'Pleat', ramp: 'broth', tone: 1.4, w: 0.6, alpha: 0.8, clip: g.id });
  }
  oval(add, 15, -1.6, 4.6, 1.6, { name: 'Sauce dish', ramp: 'vermil', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.3 });
  oval(add, 15, -1.9, 3.4, 1, { name: 'Dipping sauce', ramp: 'lacquer', tone: 1.8, shade: 0.2, rim: 0.2, gloss: 0.6, outline: false });
  const ids = steam(add, -2, -9, 10, 0.8, 2);
  void r;
  return { moves: { kind: 'sway', parts: ids, pivot: [-2, -9], period: 2.4, amount: 0.4 }, rests: 'shelf' };
}, { spec: { n: [4, 5], plate: ['broth', 'aizome'] }, rests: 'shelf' });

const vending = fam('vending', 'Drinks machine', 'Machine', ['machine', 'drinks', 'street', 'glow', 'outdoor'], ({ r, add, q, night, season, data }) => {
  data.main = q.body;
  data.accent = 'chrome';
  box(add, -19, -4, 19, 0, { name: 'Plinth', ramp: 'lacquer', tone: 1.6, rad: 1, shade: 0.5, rim: 0.3 });
  const m = box(add, -18, -70, 18, -3, { name: 'Drinks machine', ramp: 'main', ...MAT.enamel, tone: 0.8, rad: 3 });
  const win = box(add, -15, -66, 15, -32, { name: 'Display window', ramp: 'broth', tone: night ? 0 : 0.4, rad: 2, shade: 0.3, rim: 0.3, gloss: 0.4 });
  if (night) box(add, -14, -65, 14, -33, { name: 'Display light', color: '#ffffff', flat: true, shade: 0, outline: false, alpha: 0.5, blur: 1.6, rad: 1.5, clip: win.id });
  const cols = ['vermil', 'aizome', 'yolk', 'nori', 'chashu', 'chrome'];
  for (let row = 0; row < 3; row++) {
    line(add, [[-14.5, -54 + row * 11], [14.5, -54 + row * 11]], { name: 'Display shelf', ramp: 'chrome', tone: 1, w: 1, clip: win.id });
    for (let c = 0; c < 5; c++) {
      const x = -11.6 + c * 5.8;
      const col = cols[(row * 2 + c + Math.floor(r() * 2)) % cols.length];
      const can = box(add, x - 1.9, -63.5 + row * 11, x + 1.9, -54.6 + row * 11, { name: 'Drink', ramp: col, tone: 0.8, rad: 1.2, shade: 0.4, rim: 0.4, gloss: 0.4, clip: win.id });
      line(add, [[x - 1.6, -60 + row * 11], [x + 1.6, -60 + row * 11]], { name: 'Label', ramp: 'broth', tone: 0.1, w: 1, clip: can.id });
    }
  }
  for (let c = 0; c < 5; c++) box(add, -12.6 + c * 5.8, -31, -10.6 + c * 5.8, -29.6, { name: 'Pick button', ramp: night ? 'yolk' : 'vermil', tone: night ? 0.2 : 0.8, rad: 0.5, shade: 0.2, rim: 0.2 });
  box(add, 6, -26, 14, -19, { name: 'Coin plate', ramp: 'accent', ...MAT.chrome, rad: 1 });
  line(add, [[10, -25], [10, -21]], { name: 'Coin slot', ramp: 'lacquer', tone: 2.4, w: 1 });
  box(add, -14, -14, 14, -7, { name: 'Drop tray', ramp: 'lacquer', tone: 2, rad: 2, shade: 0.4, rim: 0.3 });
  shine(add, [[-16, -66], [-16.5, -10]], { w: 1.4, alpha: 0.35, clip: m.id });
  if (season === 'winter') shape(add, [[-18.5, -69], [-12, -73.5], [0, -74.5], [12, -73.5], [18.5, -69], [10, -70.5], [0, -71], [-10, -70.5]], { name: 'Snow', ramp: 'broth', tone: 0, shade: 0.3, rim: 0.4 });
  return { glow: night ? [{ x: 0, y: -48, r: 66, c: '#eaf6ff', k: 0.46 }] : [], moves: night ? { kind: 'glow', period: 3.2, amount: 0.1 } : undefined };
}, { spec: { body: ['vermil', 'aizome', 'broth', 'nori'] }, night: true, seasons: ['winter'] });

const scooter = fam('scooter', 'Delivery scooter', 'Vehicle', ['vehicle', 'scooter', 'delivery', 'outdoor', 'glow'], ({ r, add, q, night, season, data }) => {
  data.main = q.paint;
  data.accent = 'broth';
  // a round little scooter facing right, a delivery box with the bowl mark on its back
  for (const wx of [-13, 15]) {
    oval(add, wx, -6, 6.4, 6.4, { name: 'Tyre', ramp: 'lacquer', tone: 2.2, shade: 0.4, rim: 0.2, gloss: 0.15 });
    oval(add, wx, -6, 3, 3, { name: 'Hub', ramp: 'chrome', ...MAT.chrome, outline: false });
  }
  const body = shape(add, [[-22, -10], [-22, -20], [-14, -23], [0, -21], [4, -12], [10, -11], [14, -26], [18, -26], [22, -12], [21, -8], [-20, -8]], { name: 'Scooter body', ramp: 'main', ...MAT.vinyl, tone: 0.9, sharp: [0, 10] });
  void body;
  hard(add, [[-17, -23], [-3, -23.4], [-1, -26], [-16, -26.5]], { name: 'Seat', ramp: 'lacquer', tone: 1.6, shade: 0.4, rim: 0.4, gloss: 0.3 });
  hard(add, tube([[16, -26], [14, -38]], 1.2), { name: 'Steering post', ramp: 'chrome', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.4 });
  hard(add, tube([[9, -38], [19, -38.5]], 1.1), { name: 'Handlebar', ramp: 'lacquer', tone: 1.4, shade: 0.4, rim: 0.3 });
  oval(add, 19.5, -31, 2.4, 2.6, { name: 'Headlight', ramp: 'yolk', tone: night ? 0 : 0.4, shade: 0.3, rim: 0.4, gloss: 0.7 });
  box(add, -26, -22, -24, -10, { name: 'Rack post', ramp: 'chrome', ...MAT.chrome, rad: 0.6 });
  const bx = box(add, -30, -42, -10, -23, { name: 'Delivery box', ramp: 'accent', tone: 0.3, rad: 3, shade: 0.5, rim: 0.4, gloss: 0.2 });
  line(add, [[-30, -37], [-10, -37]], { name: 'Box lid line', ramp: 'accent', tone: 1.6, w: 0.9, clip: bx.id });
  hard(add, arc(-20, -31, 5, 4, 180, 0, 8), { name: 'Bowl mark', ramp: 'vermil', tone: 0.9, shade: 0.2, rim: 0, outline: false });
  for (const dx of [-2, 1]) line(add, [[-20 + dx, -36], [-19.4 + dx, -33]], { name: 'Steam mark', ramp: 'vermil', tone: 0.9, w: 0.9 });
  if (night) hard(add, [[21, -33], [42, -38], [42, -24], [21, -29]], { name: 'Headlight beam', color: '#fff6d0', flat: true, shade: 0, outline: false, alpha: 0.22, blur: 2 });
  if (season === 'winter') shape(add, [[-30, -42], [-24, -45], [-16, -45], [-10, -42], [-16, -43], [-24, -43]], { name: 'Snow', ramp: 'broth', tone: 0, shade: 0.3, rim: 0.4 });
  void r;
  return { glow: night ? [{ x: 30, y: -31, r: 52, c: '#fff2c0', k: 0.38 }] : [], moves: { kind: 'bob', period: 1.4, amount: 0.3 }, contact: { x: 0, w: 52, a: 0.32 } };
}, { spec: { paint: ['vermil', 'yolk', 'aizome', 'broth'] }, night: true, seasons: ['winter'] });

const noodleCrates = fam('noodle_crates', 'Noodle crates', 'Kitchen', ['kitchen', 'crates', 'storage', 'wood'], ({ r, add, q }) => {
  // stacked wooden crates of fresh noodle bundles, a sack of flour leaning on them
  const n = q.stack;
  for (let i = 0; i < n; i++) {
    const x0 = -15 + (i === 1 ? r.range(-2, 2) : 0);
    const y1 = -i * 13;
    const c = crate(add, x0, y1 - 12, x0 + 30, y1, { ramp: 'hinoki', slats: 2, seed: i + 2 });
    void c;
    if (i === n - 1) {
      for (let k = 0; k < 4; k++) {
        const bx = x0 + 5 + k * 6.6;
        hard(add, [...wavy(bx - 3, bx + 3, y1 - 13.4, 0.6, 2, 8), [bx + 2.6, y1 - 10.5], [bx - 2.6, y1 - 10.5]], { name: 'Noodle bundle', ramp: 'noodle', tone: 0.5 + (k % 2) * 0.2, shade: 0.45, rim: 0.4, gloss: 0.2 });
        line(add, [[bx - 2.6, y1 - 11.8], [bx + 2.6, y1 - 11.8]], { name: 'Paper band', ramp: 'vermil', tone: 0.9, w: 1 });
      }
    }
    words(add, 'MEN', x0 + 15, y1 - 8, 3.6, { ramp: 'vermil', tone: 1.2, w: 0.8, alpha: 0.85 });
  }
  if (q.sack) {
    const s = shape(add, [[18, 0], [16, -8], [17.5, -15], [20.5, -18], [25, -18.5], [28, -15], [29, -8], [28, 0]], { name: 'Flour sack', ramp: 'broth', tone: 0.4, shade: 0.55, rim: 0.3, texture: 'weave', seed: 5 });
    line(add, [[17.5, -15], [28, -15]], { name: 'Sack tie', ramp: 'vermil', tone: 1, w: 1.1, clip: s.id });
  }
  return {};
}, { spec: { stack: [2, 3], sack: [true, false] } });

const maple = fam('maple_pot', 'Potted maple', 'Plant', ['plant', 'tree', 'entrance', 'outdoor', 'pot'], ({ r, add, q, season, data }) => {
  data.main = q.pot;
  data.accent = 'hinoki';
  // a little maple in a glazed pot by the door: green in spring and summer, red in autumn, bare with snow in winter
  const pot = hard(add, vessel(0, -14, 0, 11, 8, { round: 2 }), { name: 'Glazed pot', ramp: 'main', ...MAT.glaze, tone: 1 });
  line(add, wavy(-10, 10, -9, 0.8, 3, 14), { name: 'Glaze drip', ramp: 'main', tone: 0.4, w: 1.4, alpha: 0.8, clip: pot.id });
  box(add, -12, -16, 12, -13, { name: 'Pot rim', ramp: 'main', ...MAT.glaze, tone: 0.8, rad: 1.4 });
  hard(add, rect(-10.5, -16, 10.5, -14.5), { name: 'Soil', ramp: 'lacquer', tone: 1.8, shade: 0.3, rim: 0, outline: false });
  hard(add, tube([[0, -15], [-1.5, -26], [1.5, -36], [-0.5, -44]], 1.8, 1), { name: 'Trunk', ramp: 'lacquer', tone: 1.2, shade: 0.5, rim: 0.4, texture: 'grain' });
  hard(add, tube([[0.5, -28], [7, -34], [11, -38]], 1, 0.6), { name: 'Branch', ramp: 'lacquer', tone: 1.2, shade: 0.4, rim: 0.3 });
  hard(add, tube([[-0.5, -33], [-7, -39], [-10, -44]], 0.9, 0.6), { name: 'Branch', ramp: 'lacquer', tone: 1.2, shade: 0.4, rim: 0.3 });
  const clumps = [[-9, -46, 8], [0, -50, 9], [10, -41, 7.5], [3, -40, 7], [-6, -38, 6.4]];
  const leafRamp = season === 'autumn' ? 'vermil' : season === 'winter' ? null : 'leaf';
  if (leafRamp) {
    for (const [cx, cy, R] of clumps) {
      const circles = Array.from({ length: 4 }, (_, i) => ({ x: cx + Math.cos(i * 1.6) * R * 0.45, y: cy + Math.sin(i * 1.6) * R * 0.3, r: R * r.range(0.55, 0.7) }));
      shape(add, unionPts(circles, 26), { name: 'Leaf clump', ramp: leafRamp, tone: season === 'spring' ? 0.5 : season === 'autumn' ? 0.8 : 1, shade: 0.55, rim: 0.4, texture: 'leaves', seed: Math.round(cx + 20), cast: 0.3 });
    }
    if (season === 'autumn') for (const [lx, ly, a] of [[-14, -4, -20], [13, -2, 30]]) add({ name: 'Fallen leaf', type: 'path', pts: leafPts(lx, ly, 4.5, 2, a), ramp: 'vermil', tone: 0.7, shade: 0.3, rim: 0.3 });
  } else {
    for (const [cx, cy, R] of clumps.slice(0, 3)) shape(add, [[cx - R * 0.7, cy + 2], [cx - R * 0.3, cy - 1.4], [cx + R * 0.4, cy - 1], [cx + R * 0.7, cy + 2]], { name: 'Snow on a branch', ramp: 'broth', tone: 0, shade: 0.3, rim: 0.4 });
    shape(add, [[-10.5, -16.5], [-4, -18.2], [4, -18.4], [10.5, -16.5]], { name: 'Snow in the pot', ramp: 'broth', tone: 0, shade: 0.3, rim: 0.4 });
  }
  return { moves: { kind: 'sway', pivot: [0, -15], period: 3.4, amount: 0.2 }, name: season === 'winter' ? 'Potted maple (bare)' : 'Potted maple' };
}, { spec: { pot: ['aizome', 'vermil', 'lacquer'] }, seasons: ['spring', 'autumn', 'winter'] });

export const FAMILIES = [ramenBowl, noodlePot, lantern, noren, counter, stoolFam, ticketMachine, menuTags, shopSign, condiments, gyoza, vending, scooter, noodleCrates, maple];

// ---------- backgrounds ----------
// The lantern-lit front of a little eatery (the alley's and the street's shops): a wooden front, a noren over the
// door, a lantern, a sign board, a lit window with a slatted screen.
function eateryFront(add, x0, x1, { glows, snow, r }, o = {}) {
  const H = o.H ?? r.range(140, 180);
  const cloth = o.cloth ?? r.pick(['aizome', 'vermil', 'lacquer']);
  const wood = o.wood ?? r.pick(['hinoki', 'lacquer']);
  const sw = x1 - x0;
  hard(add, rect(x0 + 2, -H, x1 - 2, 60), { name: 'Shop front', ramp: wood, tone: wood === 'lacquer' ? 1.3 : 1, shade: 0.4, rim: 0.2, texture: 'grain', seed: Math.round(x0) });
  // a little tiled roof over the front
  hard(add, [[x0 - 6, -H * 0.55], [x0 + 6, -H * 0.62], [x1 - 6, -H * 0.62], [x1 + 6, -H * 0.55], [x1 + 4, -H * 0.52], [x0 - 4, -H * 0.52]], { name: 'Eave', ramp: 'lacquer', tone: 1.6, shade: 0.5, rim: 0.4, texture: 'tiles', seed: 3 });
  snow.push({ name: 'Snow', type: 'path', pts: [[x0 - 6, -H * 0.55 - 1], [x0 + 6, -H * 0.62 - 3], [x1 - 6, -H * 0.62 - 3], [x1 + 6, -H * 0.55 - 1], [x1 - 4, -H * 0.58], [x0 + 4, -H * 0.58]], ramp: 'broth', tone: 0, shade: 0.3, rim: 0.4 });
  // the upstairs window with a slatted screen, lit at night
  const wy = -H + 18;
  box(add, x0 + sw * 0.2, wy, x1 - sw * 0.2, wy + 30, { name: 'Upper window', ramp: 'broth', tone: 0.6, rad: 1.5, shade: 0.3, rim: 0.3 });
  for (let x = x0 + sw * 0.2 + 4; x < x1 - sw * 0.2 - 2; x += 5) line(add, [[x, wy + 1], [x, wy + 29]], { name: 'Slat', ramp: wood, tone: 1.6, w: 1.4 });
  glows.push({ x: (x0 + x1) / 2, y: wy + 15, r: 26, c: '#ffd890', k: 0.42 });
  // the sign board over the door
  const sy = -H * 0.5 + 4;
  box(add, x0 + 10, sy, x1 - 10, sy + 16, { name: 'Sign board', ramp: o.signRamp ?? 'broth', tone: 0.4, rad: 2, shade: 0.4, rim: 0.4 });
  words(add, o.sign ?? r.pick(['RAMEN', 'SOBA', 'GYOZA', 'UDON', 'CURRY']), (x0 + x1) / 2, sy + 4.4, 7.4, { ramp: o.signInk ?? 'vermil', tone: 1, w: 1.4 });
  glows.push({ x: (x0 + x1) / 2, y: sy + 8, r: 24, c: '#ffe6a8', k: 0.3 });
  // the door way: a warm lit opening, the noren over it
  const dx0 = x0 + sw * 0.18;
  const dx1 = x1 - sw * 0.18;
  box(add, dx0, sy + 22, dx1, 0, { name: 'Doorway', ramp: 'yolk', tone: 0.6, rad: 1, shade: 0.4, rim: 0.2 });
  for (let x = dx0 + 6; x < dx1 - 3; x += 7) line(add, [[x, sy + 23], [x, -1]], { name: 'Door lattice', ramp: wood, tone: 1.4, w: 1.2, alpha: 0.9 });
  glows.push({ x: (dx0 + dx1) / 2, y: (sy + 22) / 2, r: 34, c: '#ffcf80', k: 0.5 });
  const nw = dx1 - dx0 + 8;
  const np = 3;
  for (let i = 0; i < np; i++) {
    const px0 = dx0 - 4 + (nw * i) / np + 0.6;
    const px1 = px0 + nw / np - 1.2;
    hard(add, rect(px0, sy + 20, px1, sy + 46), { name: 'Noren panel', ramp: cloth, tone: 1, shade: 0.5, rim: 0.3, texture: 'folds', seed: i });
  }
  hard(add, arc((dx0 + dx1) / 2, sy + 32, 6, 5, 180, 0, 8), { name: 'Noren mark', ramp: 'broth', tone: 0.1, shade: 0.2, rim: 0, outline: false });
  // a lantern by the door
  const lx = x1 - 8;
  line(add, [[lx, sy + 18], [lx, sy + 24]], { name: 'Lantern cord', ramp: 'lacquer', tone: 2, w: 1 });
  const L = paperLantern(add, lx, sy + 34, 7, 9, 'vermil', true, { cap: 'lacquer', tassel: false });
  glows.push(...L.glows.map((g) => ({ ...g, r: 40, k: 0.55 })));
}
// Inside at the counter: the street through lattice windows, the wall with menu tags and the kitchen hatch, the
// wooden counter with its stools near, lanterns hanging in front.
const insideBg = bgFamily(T, 'inside', 'Ramen shop inside', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 3, y: -10, scale: 0.8, ramp: 'broth', under: 'lavender' });
  const outside = layerBench();
  const og = [];
  let x = 0;
  while (x < W) {
    const w2 = r.range(90, 120);
    eateryFront(moved(outside.add, 0, 0, 1, { flat: true }), x, Math.min(W, x + w2), { glows: og, snow: [], r }, { H: 150 });
    x += w2;
  }
  const wall = windowWall(seed + 3, W, { ramp: 'broth', lower: 'hinoki', frame: 'lacquer', n: 2, bayW: 150, winTop: -236, winBot: -126, texture: 'blocks', tone: 0.4, lowerTone: 1.1, lowerTexture: 'grain', rail: 'lacquer', skirt: 'lacquer', cornice: 'lacquer' });
  const glows = [];
  for (const b of wall.bays) {
    // lattice in the windows (thin wooden bars)
    for (let yy = b.y0 + 18; yy < b.y1 - 4; yy += 22) line(wall.add, [[b.x0, yy], [b.x1, yy]], { name: 'Lattice bar', ramp: 'lacquer', tone: 0.9, w: 1.6 });
  }
  for (const [i, p] of wall.centres.entries()) {
    const cx = p.cx;
    const a2 = moved(wall.add, cx, -150, 1.15);
    drawMenuRail(a2, r, i);
  }
  // the kitchen hatch over one window gap's neighbour: a noren hanging in a dark doorway with steam beyond
  const kx = wall.centres[0].cx;
  box(wall.add, kx - 40, -300, kx + 40, -250, { name: 'Shelf of bowls', ramp: 'hinoki', tone: 0.9, rad: 1.5, shade: 0.4, rim: 0.3 });
  for (let k = 0; k < 5; k++) hard(wall.add, arc(kx - 30 + k * 15, -306, 6, 5, 180, 0, 8), { name: 'Stacked bowl', ramp: k % 2 ? 'vermil' : 'aizome', tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.3 });
  for (const b of wall.bays) glows.push({ x: (b.x0 + b.x1) / 2, y: -320, r: 70, c: '#ffd890', k: 0.35 });
  floorShade(wall.add, W, 0, 6, 'lacquer');
  // near: the long wooden counter and stools, bowls being served
  const near = layerBench();
  const c0 = 60;
  const c1 = 580;
  box(near.add, c0, -40, c1, 0, { name: 'Counter front', ramp: 'hinoki', ...MAT.wood, rad: 1.5 });
  for (let xx = c0 + 30; xx < c1; xx += 44) line(near.add, [[xx, -39], [xx, -1]], { name: 'Board joint', ramp: 'hinoki', tone: 2.4, w: 0.9, alpha: 0.7 });
  box(near.add, c0 - 4, -45, c1 + 4, -39.5, { name: 'Counter top', ramp: 'hinoki', ...MAT.wood, tone: 0.7, rad: 1.6 });
  box(near.add, c0 + 4, -58, c1 - 4, -45, { name: 'Raised ledge', ramp: 'lacquer', ...MAT.wood, tone: 1.3, rad: 1 });
  box(near.add, c0, -61, c1, -57.5, { name: 'Ledge top', ramp: 'hinoki', ...MAT.wood, tone: 0.6, rad: 1.2 });
  for (const [k, bx] of [140, 300, 470].entries()) ramenAt(moved(near.add, bx, -45, 0.85), 0, 0, 13, r, { bowl: ['vermil', 'aizome', 'lacquer'][k], pattern: 'broth' });
  chiliJar(near.add, 215, -61);
  soyBottle(near.add, 228, -61);
  chopstickPot(near.add, 390, -61);
  waterJug(near.add, 520, -61);
  for (let xx = c0 + 40; xx < c1 - 10; xx += 64) stool(moved(near.add, xx, 6, 1.15), 0, 26, { seat: 'vermil', metal: 'chrome', r: 9 });
  const fg = layerBench();
  const fgl = [];
  for (const lx of [70, 330, 560]) {
    line(fg.add, [[lx, -10], [lx, 22]], { name: 'Cord', ramp: 'lacquer', tone: 3, w: 1.6 });
    const L = paperLantern(fg.add, lx, 42, 15, 19, 'vermil', true, { cap: 'lacquer', tasselRamp: 'lacquer' });
    void L;
    fgl.push({ x: lx, y: 42 });
  }
  return bgSet({
    theme: T, id: 'inside', seed: s, name: 'Ramen shop inside', hint: 'a cosy ramen counter: menu tags on the wall, bowls on the ledge, lanterns hanging',
    tags: ['interior', 'ramen', 'counter', 'lanterns', 'cosy'],
    sky: skySet('warm'),
    layers: [
      layerOf('clouds', 'Clouds', 0.04, 0.06, 120, cl, { haze: 0.1 }),
      layerOf('alley', 'The alley outside', 0.25, 0.22, 232, outside.shapes, { haze: 0.35, main: 'hinoki' }),
      layerOf('wall', 'The shop wall', 0.55, 0.5, 334, wall.shapes, { main: 'broth', accent: 'hinoki', haze: 0, ink: 0.55 }),
      layerOf('counter', 'The counter', 0.85, 0.85, 358, near.shapes, { main: 'hinoki', haze: 0, ink: 0.7 }),
    ],
    foreground: [{ id: 'lanterns', name: 'Lanterns hanging close', scroll: 1.3, y: 0, w: W, main: 'vermil', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('wall', glows), lampsBy('alley', og)], { night: { tint: '#33285e', a: 0.22, glow: '#ffc880', ga: 0.06 }, dusk: { tint: '#6a4a8a', a: 0.15 } }),
  });
});
// A rail of menu tags (drawn straight onto a wall layer).
function drawMenuRail(add, r, i) {
  const n = 6;
  const W = n * 9;
  box(add, -W / 2 - 3, -50, W / 2 + 3, -46.5, { name: 'Rail', ramp: 'lacquer', ...MAT.wood, tone: 1.4, rad: 1.2 });
  for (let k = 0; k < n; k++) {
    const x = -W / 2 + 4.5 + k * 9;
    const h = 30 + ((k + i) % 3) * 4;
    const red = (k + i) % 4 === 2;
    const t = box(add, x - 3.8, -46.5, x + 3.8, -46.5 + h, { name: 'Menu tag', ramp: red ? 'vermil' : 'hinoki', ...MAT.wood, tone: 0.55, rad: 1 });
    for (let j = 0; j < 3; j++) line(add, [[x - 1.5, -42 + j * 6], [x + 1.5, -40.6 + j * 6]], { name: 'Brush mark', ramp: red ? 'broth' : 'lacquer', tone: red ? 0.1 : 2, w: 1.2, taper: true, clip: t.id });
  }
  void r;
}
// The lantern alley at night: little eateries side by side, lanterns strung across, the city's glow behind.
const alleyBg = bgFamily(T, 'alley', 'Lantern alley', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const sk = skyline(seed + 2, W, { ramp: 'aizome', tone: 1.4, h: 160, n: 9 });
  const row = layerBench();
  const glows = [];
  const snow = [];
  let x = 0;
  let k = 0;
  const signs = ['RAMEN', 'SOBA', 'GYOZA', 'CURRY', 'UDON'];
  while (x < W - 30) {
    const w2 = Math.min(W - x, r.range(100, 130));
    eateryFront(row.add, x, x + w2, { glows, snow, r }, { sign: signs[k % signs.length], cloth: ['aizome', 'vermil', 'lacquer'][k % 3] });
    x += w2;
    k++;
  }
  // lanterns strung across the alley, in front of the shops
  const wires = layerBench();
  const wg = [];
  for (let i = 0; i < 2; i++) {
    const y0 = -200 - i * 26;
    line(wires.add, [[0, y0], ...Array.from({ length: 9 }, (_, j) => [(W * (j + 1)) / 10, y0 + 14 * Math.sin(((j + 1) / 10) * Math.PI * 4) ** 2]), [W, y0]], { name: 'Wire', ramp: 'lacquer', tone: 2.4, w: 1 });
    for (let j = 0; j < 8; j++) {
      const lx = (W * (j + 0.5 + i * 0.5)) / 8;
      const ly = y0 + 14 * Math.sin((lx / W) * Math.PI * 4) ** 2;
      const L = paperLantern(wires.add, lx % W, ly + 12, 6, 7.5, j % 3 === 0 ? 'yolk' : 'vermil', true, { cap: 'lacquer', tassel: false });
      wg.push(...L.glows.map((g) => ({ ...g, r: 30, k: 0.5 })));
    }
  }
  const st = street(seed + 4, W, {
    pave: 'broth', road: 'lacquer', every: 2,
    items: (add, xx, rr, i) => {
      if (i === 0) {
        scooterAt(moved(add, xx, 30, 1), rr);
        return [];
      }
      vendingAt(moved(add, xx, 2, 1));
      return [{ x: xx, y: -36, r: 46, c: '#eaf6ff', k: 0.5 }];
    },
  });
  const fg = layerBench();
  for (const px of [30, 420]) {
    line(fg.add, [[px, 30], [px, -400]], { name: 'Pole', ramp: 'lacquer', tone: 3.2, w: 8 });
    line(fg.add, [[px - 18, -330], [px + 18, -330]], { name: 'Cross arm', ramp: 'lacquer', tone: 3.2, w: 4 });
    line(fg.add, [[px, -320], [px + 220, -300], [px + 640, -330]], { name: 'Power line', ramp: 'lacquer', tone: 3.2, w: 1.4 });
  }
  return bgSet({
    theme: T, id: 'alley', seed: s, name: 'Lantern alley', hint: 'a narrow lane of little eateries, noren and lanterns, lanterns strung overhead',
    tags: ['street', 'outside', 'alley', 'lanterns', 'night'],
    sky: skySet('city', { stars: 40 }),
    layers: [
      layerOf('city', 'The city behind', 0.2, 0.18, 210, sk.shapes, { main: 'aizome', haze: 0.45 }),
      layerOf('shops', 'The eateries', 0.6, 0.55, 312, row.shapes, { main: 'hinoki', haze: 0.04, ink: 0.6 }),
      layerOf('lanterns', 'Lanterns overhead', 0.7, 0.66, 312, wires.shapes, { main: 'vermil', haze: 0, ink: 0.6 }),
      layerOf('lane', 'The lane', 0.85, 0.85, 328, st.shapes, { main: 'broth', haze: 0, ink: 0.65 }),
    ],
    foreground: [{ id: 'poles', name: 'Poles and wires', scroll: 1.3, y: 380, w: W, main: 'lacquer', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('shops', glows), lampsBy('city', sk.glows), lampsBy('lanterns', wg, { dusk: 0.8 }), lampsBy('lane', st.glows)]),
    seasons: { winter: { layers: { shops: { add: snow } } } },
  });
});
// (the scooter and the drinks machine drawn into a layer)
function scooterAt(add, r) {
  copyShapes(add, scooter.draft(3).shapes);
  void r;
}
function vendingAt(add) {
  copyShapes(add, vending.draft(2, null, { time: 'night' }).shapes);
}
// The ramen cart by the river: willows, the water with the far city's lights, the cart with its noren and lanterns,
// a bench.
const yataiBg = bgFamily(T, 'river_cart', 'Ramen cart by the river', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 3, y: -20, ramp: 'broth', under: 'lavender' });
  const sk = skyline(seed + 2, W, { ramp: 'aizome', tone: 1.3, h: 110, n: 11, bottom: 30 });
  const river = layerBench();
  river.add({ name: 'River', type: 'path', soft: false, pts: rect(0, 0, W, 90), ramp: 'aizome', tone: 1.1, flat: true, outline: false, shade: 0 });
  for (let i = 0; i < 14; i++) {
    const x = (W * (i + r.range(0.1, 0.9))) / 14;
    const y = r.range(6, 50);
    river.add({ name: 'Ripple light', type: 'line', pts: [[x - 10, y], [x, y - 1], [x + 10, y]], ramp: 'aizome', tone: 0.2, w: 1.2, alpha: 0.6, taper: true });
  }
  river.add({ name: 'Far bank', type: 'path', soft: false, pts: rect(0, -4, W, 1.5), ramp: 'aizome', tone: 2, flat: true, outline: false, shade: 0 });
  const rg = [];
  for (let i = 0; i < 9; i++) rg.push({ x: (W * (i + 0.5)) / 9, y: 20 + (i % 3) * 10, r: 16, c: '#ffd890', k: 0.25 });
  // the near bank: a stone path, willows, the cart and a bench
  const bank = layerBench();
  const glows = [];
  hard(bank.add, rect(0, -8, W, 60), { name: 'Stone path', ramp: 'broth', tone: 0.9, flat: true, outline: false, shade: 0, texture: 'blocks', seed: 4 });
  hard(bank.add, rect(0, -10, W, -6), { name: 'Bank edge', ramp: 'broth', tone: 0.3, flat: true, outline: false, shade: 0 });
  for (const wx of [90, 560]) willow(bank.add, wx, -8, 150, r);
  // the cart (yatai): a wooden stall on wheels with a little roof, noren, lanterns, a pot steaming
  const cx = 320;
  for (const wx of [cx - 40, cx + 40]) {
    oval(bank.add, wx, -16, 12, 12, { name: 'Cart wheel', ramp: 'hinoki', tone: 1.4, shade: 0.5, rim: 0.3 });
    oval(bank.add, wx, -16, 3, 3, { name: 'Wheel hub', ramp: 'lacquer', tone: 1.4, shade: 0.3, rim: 0.3, outline: false });
    for (let k = 0; k < 4; k++) line(bank.add, [[wx + Math.cos((k * 45) * DEG) * 11, -16 + Math.sin((k * 45) * DEG) * 11], [wx - Math.cos((k * 45) * DEG) * 11, -16 - Math.sin((k * 45) * DEG) * 11]], { name: 'Spoke', ramp: 'hinoki', tone: 2, w: 1.2 });
  }
  box(bank.add, cx - 70, -70, cx + 70, -18, { name: 'Cart body', ramp: 'hinoki', ...MAT.wood, rad: 2 });
  box(bank.add, cx - 76, -76, cx + 76, -68, { name: 'Cart counter', ramp: 'hinoki', ...MAT.wood, tone: 0.6, rad: 1.6 });
  for (const px of [cx - 66, cx + 66]) box(bank.add, px - 2.5, -150, px + 2.5, -74, { name: 'Roof post', ramp: 'hinoki', ...MAT.wood, rad: 1 });
  hard(bank.add, [[cx - 90, -146], [cx - 70, -164], [cx + 70, -164], [cx + 90, -146], [cx + 86, -142], [cx - 86, -142]], { name: 'Cart roof', ramp: 'lacquer', tone: 1.3, shade: 0.5, rim: 0.4, texture: 'tiles', seed: 6 });
  for (let i = 0; i < 5; i++) {
    const px0 = cx - 66 + i * 26.4 + 0.6;
    hard(bank.add, rect(px0, -142, px0 + 25, -114), { name: 'Noren panel', ramp: 'vermil', tone: 1, shade: 0.5, rim: 0.3, texture: 'folds', seed: i });
  }
  words(bank.add, 'RAMEN', cx, -134, 10, { ramp: 'broth', tone: 0.1, w: 1.8 });
  for (const lx of [cx - 82, cx + 82]) {
    line(bank.add, [[lx, -142], [lx, -132]], { name: 'Lantern cord', ramp: 'lacquer', tone: 2, w: 1 });
    const L = paperLantern(bank.add, lx, -118, 9, 12, 'vermil', true, { cap: 'lacquer', mark: () => null });
    glows.push(...L.glows.map((g) => ({ ...g, r: 56, k: 0.55 })));
  }
  ramenAt(moved(bank.add, cx - 30, -76, 1), 0, 0, 12, r, { bowl: 'aizome', pattern: 'broth' });
  noodlePotAt(moved(bank.add, cx + 30, -76, 0.9));
  glows.push({ x: cx, y: -95, r: 80, c: '#ffcf80', k: 0.5 });
  // a bench beside it
  const bx2 = 460;
  box(bank.add, bx2 - 30, -24, bx2 + 30, -18, { name: 'Bench seat', ramp: 'hinoki', ...MAT.wood, rad: 1.6 });
  for (const lx of [bx2 - 24, bx2 + 24]) box(bank.add, lx - 2, -18, lx + 2, -8, { name: 'Bench leg', ramp: 'hinoki', tone: 1.4, rad: 0.6, shade: 0.4, rim: 0.3 });
  const fg = layerBench();
  for (const gx of [10, 380]) {
    const circles = Array.from({ length: 4 }, (_, i) => ({ x: gx + i * 16, y: -10 - Math.sin((i / 3) * Math.PI) * 16, r: 14 }));
    fg.add({ name: 'Reeds', type: 'path', pts: unionPts(circles, 30, 14), ramp: 'nori', tone: 3, shade: 0.4, rim: 0.2 });
    for (let k = 0; k < 4; k++) fg.add({ name: 'Reed blade', type: 'path', pts: leafPts(gx + k * 14, -12, 46, 4, -80 - k * 6), ramp: 'nori', tone: 3, shade: 0.3, rim: 0.2 });
  }
  return bgSet({
    theme: T, id: 'river_cart', seed: s, name: 'Ramen cart by the river', hint: 'a wooden ramen cart under willows by the river, its noren and lanterns lit',
    tags: ['outside', 'river', 'cart', 'lanterns', 'night'],
    sky: skySet('garden', { stars: 40 }),
    layers: [
      layerOf('clouds', 'Clouds', 0.05, 0.08, 100, cl),
      layerOf('city', 'The far bank', 0.2, 0.16, 226, sk.shapes, { main: 'aizome', haze: 0.45 }),
      layerOf('river', 'The river', 0.35, 0.3, 230, river.shapes, { main: 'aizome', haze: 0.1 }),
      layerOf('bank', 'The near bank', 0.75, 0.7, 330, bank.shapes, { main: 'hinoki', haze: 0, ink: 0.65 }),
    ],
    fog: [{ between: ['river', 'bank'], y: 250, h: 40, colour: '#e8f0ff', alpha: 0.25 }],
    foreground: [{ id: 'reeds', name: 'Reeds up close', scroll: 1.35, y: 370, w: W, main: 'nori', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('bank', glows), lampsBy('city', sk.glows), lampsBy('river', rg)]),
    seasons: {
      spring: { layers: { bank: { ramps: { leaf: 'rose' } } } },
      autumn: { layers: { bank: { ramps: { leaf: 'butter' } } } },
      winter: { layers: { bank: { ramps: { leaf: 'slate' } } } },
    },
  });
});
// A weeping willow: a trunk and long hanging curtains of leaves.
function willow(add, x, y, h, r) {
  hard(add, tube([[x, y + 4], [x - 4, y - h * 0.45], [x + 2, y - h * 0.8]], 6, 3.4), { name: 'Willow trunk', ramp: 'lacquer', tone: 1.4, shade: 0.5, rim: 0.3, texture: 'grain' });
  const circles = Array.from({ length: 5 }, (_, i) => ({ x: x - 34 + i * 17, y: y - h * 0.85 - Math.sin((i / 4) * Math.PI) * 18, r: 24 }));
  shape(add, unionPts(circles, 32), { name: 'Willow crown', ramp: 'leaf', tone: 1.1, shade: 0.55, rim: 0.3, texture: 'leaves', seed: 3 });
  for (let i = 0; i < 9; i++) {
    const sx = x - 40 + i * 10 + r.range(-2, 2);
    const len = r.range(h * 0.35, h * 0.62);
    hard(add, tube([[sx, y - h * 0.82], [sx + 1.5, y - h * 0.82 + len * 0.5], [sx - 1, y - h * 0.82 + len]], 3.4, 1.2), { name: 'Hanging leaves', ramp: 'leaf', tone: 0.8 + (i % 3) * 0.25, shade: 0.4, rim: 0.3, texture: 'leaves', seed: i });
  }
}
function noodlePotAt(add) {
  copyShapes(add, noodlePot.draft(1).shapes);
}

export const BACKGROUNDS = [insideBg, alleyBg, yataiBg];

// ---------- effects ----------
export const EFFECTS = [
  fxOf(T, 'bowl_steam', 'Ramen steam', { cat: 'ambient', element: 'water', size: 'hit', loop: true, dur: 3, tags: ['steam', 'ramen', 'hot', 'cosy'], layers: [
    { name: 'Steam', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 0.85, a1: 0.85, n: 6, w: 22, h: 3, s0: 4, s1: 12, rise: 46, sway: 5, swayHz: 1.2, drift: 3, cycles: 2, fin: 0.2, fout: 0.55, shape: 'mist', colors: ['#fbf6ff', '#ffffff'], core: '#ffffff', seed: 7 },
    { name: 'Warm glint', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, y: -10, n: 2, w: 20, h: 4, s0: 2.4, s1: 1.2, rise: 14, cycles: 2, shape: 'sparkle', color: '#fff2c8', core: '#ffffff', seed: 3 },
  ] }),
  fxOf(T, 'pot_simmer', 'Pot simmer', { cat: 'ambient', element: 'water', size: 'hit', loop: true, dur: 2, tags: ['pot', 'boil', 'bubbles', 'kitchen'], layers: [
    { name: 'Boil bubbles', kind: 'emit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, n: 6, w: 26, h: 3, s0: 1.6, s1: 3.2, rise: 6, cycles: 3, fin: 0.2, fout: 0.3, shape: 'bubble', colors: ['#fff6e0', '#ffffff'], core: '#ffffff', seed: 11 },
    { name: 'Steam', kind: 'emit', t0: 0, t1: 2, ease: 'linear', a0: 0.8, a1: 0.8, y: -6, n: 5, w: 26, h: 4, s0: 5, s1: 14, rise: 50, sway: 5, cycles: 2, fin: 0.2, fout: 0.6, shape: 'mist', colors: ['#f6f2fa', '#ffffff'], core: '#ffffff', seed: 4 },
  ] }),
  fxOf(T, 'lantern_glow', 'Lantern glow', { cat: 'ambient', element: 'light', size: 'big', loop: true, dur: 3.2, tags: ['lantern', 'night', 'warm', 'glow'], layers: [
    { name: 'Warm breath', kind: 'glow', t0: 0, t1: 3.2, ease: 'linear', s0: 30, s1: 30, a0: 0.4, a1: 0.4, color: '#ffb46a', core: '#fff2d0', add: true },
    { name: 'Floating motes', kind: 'drift', t0: 0, t1: 3.2, ease: 'linear', a0: 0.9, a1: 0.9, w: 120, h: 80, n: 7, s0: 2, s1: 2, cycles: -1, sway: 6, swayK: 2, twinkle: 0.5, shape: 'mote', colors: ['#ffd890', '#ffb46a'], core: '#fff6e0', seed: 9 },
  ] }),
  fxOf(T, 'slurp', 'Slurp!', { cat: 'feedback', element: 'water', size: 'tap', dur: 0.9, tags: ['slurp', 'noodles', 'eat', 'happy'], layers: [
    { name: 'Swirl', kind: 'swirl', t0: 0, t1: 0.7, ease: 'out', s0: 4, s1: 12, a0: 0.9, a1: 0, n: 2, turns: 1, spin: 1, thick: 2, squash: 0.6, color: '#f6d27a', core: '#fff6d8' },
    { name: 'Hearts', kind: 'icons', t0: 0.1, t1: 0.9, ease: 'out', y: -6, n: 3, s0: 3.4, s1: 2.6, a0: 1, a1: 0, spread0: 2, spread1: 14, rise: 10, shape: 'heart', colors: ['#ff8a6a', '#ffb0a0'], core: '#fff0ea', seed: 5 },
    { name: 'Words', kind: 'text', t0: 0.05, t1: 0.9, ease: 'out', y: -22, s0: 7, s1: 8, a0: 1, a1: 0, fadeOut: 0.3, text: 'SLURP!', wave: 1.5, color: '#e8603a', core: '#ffe8d8' },
  ] }),
  fxOf(T, 'spicy_puff', 'Spicy puff', { cat: 'status', element: 'fire', size: 'tap', loop: true, dur: 1.6, tags: ['spicy', 'hot', 'chili', 'cute'], layers: [
    { name: 'Little flames', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -18, n: 3, w: 14, h: 4, s0: 3.6, s1: 2, rise: 14, sway: 2, cycles: 2, fin: 0.2, fout: 0.4, shape: 'flame', colors: ['#ff7a4a', '#ffb04a'], core: '#fff2c0', seed: 13 },
    { name: 'Steam puffs', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 0.8, a1: 0.8, y: -14, n: 2, w: 16, h: 2, s0: 3, s1: 7, rise: 18, drift: 10, cycles: 2, shape: 'cloud', color: '#fff0ea', core: '#ffffff', seed: 2 },
  ] }),
  fxOf(T, 'naruto_spin', 'Fish cake spin', { cat: 'pickup', element: 'water', size: 'tap', dur: 1, tags: ['pickup', 'naruto', 'swirl', 'ramen'], layers: [
    { name: 'Pop', kind: 'glow', t0: 0, t1: 0.4, ease: 'out', s0: 5, s1: 16, a0: 0.8, a1: 0, color: '#ffc8d8', core: '#ffffff', add: true },
    { name: 'Pink swirl', kind: 'swirl', t0: 0, t1: 1, ease: 'smooth', s0: 6, s1: 9, a0: 1, a1: 0, fadeOut: 0.3, n: 1, turns: 1.4, spin: 1, thick: 2.2, color: '#f58ab0', core: '#fff0f6' },
    { name: 'Sparkles', kind: 'icons', t0: 0.05, t1: 0.8, ease: 'out', n: 5, s0: 2.6, s1: 1.2, a0: 1, a1: 0, spread0: 4, spread1: 18, shape: 'sparkle', colors: ['#ffe8a8', '#ffc8d8'], core: '#ffffff', seed: 6 },
  ] }),
];

// ---------- the picked drafts ----------
export const PICKS = {
  props: [
    ['ramen_bowl', 1], ['ramen_bowl', 2], ['ramen_bowl', 3], ['ramen_bowl', 4],
    ['noodle_pot', 1, ['night']], ['noodle_pot', 2],
    ['lantern', 1, ['night']], ['lantern', 2, ['night']], ['lantern', 3, ['night']], ['lantern', 4, ['night']],
    ['noren', 1], ['noren', 2], ['noren', 3],
    ['counter', 1], ['counter', 2],
    ['stool', 1], ['stool', 2], ['stool', 3],
    ['ticket_machine', 1, ['night']],
    ['menu_tags', 1], ['menu_tags', 2],
    ['shop_sign', 1, ['night']], ['shop_sign', 2, ['night']],
    ['condiments', 1], ['condiments', 2],
    ['gyoza', 1], ['gyoza', 2],
    ['vending', 1, ['night', 'winter']], ['vending', 2, ['night']],
    ['scooter', 1, ['night', 'winter']],
    ['noodle_crates', 1], ['noodle_crates', 2],
    ['maple_pot', 1, ['spring', 'autumn', 'winter']],
  ],
  backgrounds: [['inside', 1], ['alley', 1], ['river_cart', 1]],
};
