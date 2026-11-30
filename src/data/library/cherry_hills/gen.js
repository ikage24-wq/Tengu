// The cherry blossom hills' generators (docs/library.md): pink drifts, spring. Its palette (the Colours tool's way
// from its key colours: blossom pale, cherry pink, mint, and its spring grass, leaf greens, dark cherry bark, lantern
// red, picnic blue), its prop families (the pack's kit in blossom colours, and its own: cherry trees in full bloom,
// a weeping cherry, a staked cherry sapling, petal drifts, a line of paper lanterns, a hanami picnic, a parasol
// bench, a blossom hill stone), the saved picks (night looks for the lanterns), its backgrounds (blossom hills, a
// cherry-lined stream, lantern slopes) and its effects (petal drifts and showers, a blossom burst). Seeded, never
// Math.random.
import { paletteOf, start, finish, seeded, tree, weeping, bush, flowers, grass, rock, log, fern, bloom, leaf, crown, trunk, bareLimbs, blossoms, fruit, rrect, ribbonOf, spine, lumpPts, unionPts, leafPts, oval, loop, rosette, snowOn, snowMound, footTuft, litter, hollySprig, lerp, DEG } from '../meadow/kit.js';
import { fence, sign, bench, bridge, lamp, swing } from '../meadow/kitmade.js';
import { hills, mountains, grove, meadowBand, clouds, frame, skies, bgSet, glowPoints } from '../meadow/kitbg.js';
import { fx, drift, loopDrift, glow, ring, bloomL, star, sparkles } from '../meadow/kitfx.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const TAU = PI * 2;
const sd = (r) => r.int(1, 99);
export const THEME = 'cherry_hills';
export const PALETTE = paletteOf('cherry', {
  pale: [346, 0.6, 0.66],
  pink: [334, 0.8, 0.56],
  mint: '#a8dcc4',
  grass: [92, 0.42, 0.6],
  leaf: [124, 0.36, 0.44],
  bark: [8, 0.24, 0.42],
  wood: [30, 0.36, 0.56],
  stone: [40, 0.06, 0.62],
  red: [358, 0.66, 0.52],
  blue: [218, 0.52, 0.58],
  gold: [44, 0.8, 0.6],
  autumn: [20, 0.8, 0.56],
  snow: [232, 0.2, 0.66],
  shade: [196, 0.32, 0.42],
});
export const PAL = {
  leaf: 'cherry_leaf', fresh: 'cherry_grass', deep: 'cherry_leaf', grass: 'cherry_grass', pine: 'cherry_leaf', fern: 'cherry_mint', fern2: 'cherry_leaf',
  autumn: 'cherry_autumn', autumn2: 'cherry_gold', wood: 'cherry_bark', cut: 'oak', stone: 'cherry_stone', moss: 'cherry_mint',
  bloom: 'cherry_pink', bloom2: 'cherry_pale', bloomLight: 'cherry_pale', fruit: 'cherry_red', berry: 'cherry_red', snow: 'cherry_snow', hay: 'cherry_gold',
  dry: 'sand', roof: 'cherry_red', cloth: 'cherry_blue', cloth2: 'cream', water: 'sky', paint: 'cherry_wood', metal: 'iron', glass: 'butter', cap: 'cherry_pink',
  stem: 'cream', centre: 'butter', lily: 'cherry_leaf', reed: 'cherry_grass', rope: 'cherry_gold', holly: 'cherry_leaf', frost: 'sage', twig: 'cherry_bark',
  tassel: 'cherry_red', paper: 'cherry_pale', mark: 'cherry_bark', birch: 'cherry_pale',
};
const P = PAL;
const WARM = '#ffd0b0';

// ---------- the cherry hills' own families ----------
// A cherry tree: a dark trunk with its bark bands, a broad crown of blossom puffs in pinks (all year it's the
// blooming tree: the hills' own look), petals lying round its foot; green with cherries in summer, red-orange in
// autumn, bare and frosted in winter.
function cherryTree(seed, { pal, season = 'all', name, h, wide = 0.44 } = {}) {
  const { data, add, r } = start(seed, name ?? 'Cherry tree', { cat: 'Trees', main: pal.bloom, accent: pal.wood });
  const H = h ?? r.range(90, 104);
  const rx = H * wide;
  const ry = H * 0.27;
  const cy = -H + ry + 1;
  const tw = H * 0.085;
  const lean = r.range(-4, 4);
  const top = cy + ry * 0.4;
  const winter = season === 'winter';
  const { trunk: tk } = trunk(add, r, { x: 0, top: winter ? top * 0.82 : top, w: tw, lean, ramp: pal.wood, forks: winter ? 0 : 2, bark: 0 });
  for (let k = 0; k < 4; k++) {
    const y = top * (0.18 + k * 0.17);
    add({ name: 'Bark band', type: 'line', pts: [[-tw * 0.55 + lean * (y / top), y], [tw * 0.5 + lean * (y / top), y - 0.6]], ramp: pal.wood, tone: 0.4, w: 1, alpha: 0.7, clip: tk.id });
  }
  if (winter) {
    bareLimbs(add, r, { x: lean * 0.8, y: top * 0.82, w: tw, span: rx * 2, h: abs(cy - top * 0.82) + ry * 0.8, ramp: pal.wood, tone: 1.1, snow: pal.snow, n: 4 });
    snowMound(add, r, 0, tw * 6, pal.snow);
    hollySprig(add, r, tw * 2.2, -1.5, { leaf: pal.leaf, berry: pal.berry });
    return finish(data, { season });
  }
  const summer = season === 'summer';
  const autumn = season === 'autumn';
  const ramps = autumn ? [pal.autumn, pal.autumn2] : summer ? [pal.leaf, pal.fresh] : [pal.bloom2, pal.bloom, pal.bloom2];
  data.main = ramps[0];
  crown(add, r, { cx: lean, cy, rx, ry, ramp: ramps[0], alt: ramps, tone: summer || autumn ? 1 : 0.65, tips: 0 });
  if (!summer && !autumn) blossoms(add, r, { cx: lean, cy, rx, ry, ramp: pal.bloomLight ?? 'cream', n: 4, centre: pal.bloom });
  if (summer) {
    for (const [fx2, fy2] of [[-0.3, 0.45], [0.25, 0.38], [0.05, 0.62]]) {
      const x = lean + fx2 * rx;
      const y = cy + fy2 * ry;
      add({ name: 'Cherry stalks', type: 'line', pts: [[x, y - 5], [x - 2.4, y], [x, y - 5], [x + 2.6, y + 0.4]], ramp: pal.leaf, tone: 2, w: 0.8 });
      for (const dx of [-2.4, 2.6]) add({ name: 'Cherry', type: 'ellipse', e: { cx: x + dx, cy: y + 1.8, rx: 2.4, ry: 2.3 }, ramp: pal.fruit, tone: 0.75, shade: 0.55, rim: 0.3, gloss: 0.75, cast: 0.35 });
    }
  }
  if (!summer) {
    // (fallen blossom, or fallen leaves, round its foot)
    for (let k = 0; k < 5; k++) {
      const px = r.range(-tw * 4, tw * 4);
      add({ name: autumn ? 'Fallen leaf' : 'Fallen petal', type: 'path', pts: leafPts(px, r.range(-1, 0.4), autumn ? 5.6 : 3.4, autumn ? 2 : 1.7, r.pick([0, 180]) + r.range(-25, 25), 0.4).map(([x, y]) => [x, y * 0.5]), sharp: [0, 4], ramp: autumn ? ramps[k % 2] : pal.bloom, tone: 0.5, shade: 0.4, rim: 0.4, cast: 0.25 });
    }
  }
  footTuft(add, r, r.range(-2, 2), tw * 2.6, tw * 1.4, pal.grass, { tone: 0.8 });
  data.contact = { w: rx * 1.4, a: 0.28 };
  return finish(data, { season, moves: { kind: 'sway', pivot: [0, top], amp: 1.4, period: 3.6 } });
}
// A cherry sapling: a slim young tree tied to its stake, a small crown of blossom.
function sapling(seed, { pal, season = 'all', name } = {}) {
  const d = cherryTree(seed, { pal, season, name: name ?? 'Cherry sapling', h: 64, wide: 0.36 });
  const { data, add, r } = start(seed + 400, d.name, { cat: 'Trees', main: d.main, accent: pal.wood });
  add({ name: 'Stake', type: 'path', pts: rrect(5, -40, 7.6, 0, 0.8), soft: false, ramp: pal.paint ?? pal.wood, tone: 0.9, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  for (const s of d.shapes) add({ ...s, id: undefined });
  data.shapes.forEach((s, i) => (s.id = `s${i + 1}`));
  for (const s of data.shapes) if (s.clip) s.clip = `s${Number(s.clip.slice(1)) + 1}`;
  add({ name: 'Tie', type: 'path', pts: rrect(-2.4, -26, 8, -23.6, 1), soft: false, ramp: pal.rope, tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.3 });
  data.contact = d.contact;
  return finish(data, { season, moves: d.moves });
}
// A drift of fallen petals: a soft pink heap on the grass, petals lying loose round it.
function petalDrift(seed, { pal, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Petal drift', { cat: 'Ground', main: pal.bloom2, accent: pal.bloom });
  add({ name: 'Grass', type: 'path', pts: lumpPts(r, 0, -1.4, 30, 3.2, 0.1, 16, 0.6), ramp: pal.grass, tone: 1, shade: 0.45, rim: 0.4, texture: 'leaves', seed: sd(r) });
  add({ name: 'Petal heap', type: 'path', pts: unionPts([{ x: -8, y: -2, r: 7 }, { x: 4, y: -3, r: 9 }, { x: 15, y: -1, r: 5 }], 32, 0.4), ramp: pal.bloom2, tone: 0.5, shade: 0.5, rim: 0.55, gloss: 0.15, texture: 'scales', seed: sd(r), cast: 0.3 });
  add({ name: 'Heap top', type: 'path', pts: unionPts([{ x: 2, y: -6, r: 5 }, { x: -6, y: -4, r: 4 }], 24), ramp: pal.bloom, tone: 0.55, shade: 0.4, rim: 0.5, cast: 0.35 });
  for (let k = 0; k < 7; k++) {
    const px = r.range(-28, 28);
    add({ name: 'Loose petal', type: 'path', pts: leafPts(px, r.range(-1.6, 0.6), 3.6, 1.8, r.pick([0, 180]) + r.range(-30, 30), 0.4).map(([x, y]) => [x, y * 0.55]), sharp: [0, 4], ramp: k % 2 ? pal.bloom : pal.bloom2, tone: 0.45, shade: 0.4, rim: 0.4, cast: 0.25 });
  }
  data.contact = { w: 60, a: 0.12 };
  return finish(data, { tags: ['ground', 'petals'], moves: { kind: 'breakable', pieces: 8, sound: 'soft', note: 'scatters into petals' } });
}
// A line of paper lanterns: two posts, a rope sagging between them, five lanterns in two colours hung along it (they
// swing; lit at night).
function lanternLine(seed, { pal, night = false, season = 'all', name, light = WARM } = {}) {
  const { data, add, r } = start(seed, name ?? 'Lantern line', { cat: 'Lamps', main: pal.wood, accent: pal.paper });
  const W = 96;
  for (const x of [-W / 2, W / 2]) {
    add({ name: 'Post', type: 'path', pts: rrect(x - 2.2, -62, x + 2.2, 0, 1), soft: false, ramp: pal.paint ?? pal.wood, tone: 1, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r) });
    add({ name: 'Post cap', type: 'path', pts: [[x - 3.4, -61], [x, -66], [x + 3.4, -61]], sharp: [0, 1, 2], ramp: pal.roof, tone: 0.9, shade: 0.5, rim: 0.45, cast: 0.35 });
  }
  const sag = (x) => -58 + 10 * (1 - (x / (W / 2)) ** 2);
  const rope = [];
  for (let k = 0; k <= 12; k++) rope.push([-W / 2 + (k * W) / 12, sag(-W / 2 + (k * W) / 12)]);
  add({ name: 'Rope', type: 'line', pts: rope, ramp: pal.rope, tone: 1.4, w: 1 });
  const lanterns = [];
  for (let k = 0; k < 5; k++) {
    const x = -W / 2 + ((k + 0.5) * W) / 5 + r.range(-2, 2);
    const y0 = sag(x);
    const c = k % 2 ? pal.paper2 ?? pal.bloom : pal.paper;
    add({ name: 'String', type: 'line', pts: [[x, y0], [x, y0 + 4]], ramp: pal.rope, tone: 1.6, w: 0.7 });
    const bd = add({ name: 'Paper lantern', type: 'path', pts: oval(x, y0 + 10.5, 5.4, 6.4, 18), ramp: c, tone: night ? 0.05 : 0.5, shade: night ? 0.25 : 0.55, rim: 0.5, gloss: 0.3, texture: 'stripes', seed: sd(r) });
    if (night) add({ name: 'Inner glow', type: 'ellipse', e: { cx: x - 0.4, cy: y0 + 10.5, rx: 3.4, ry: 3.8 }, color: '#fff4e0', flat: true, alpha: 0.8, blur: 1.4, outline: false, clip: bd.id });
    add({ name: 'Lantern cap', type: 'path', pts: rrect(x - 3, y0 + 3.6, x + 3, y0 + 5.2, 0.6), soft: false, ramp: pal.wood, tone: 0.9, shade: 0.4, rim: 0.4 });
    add({ name: 'Tassel', type: 'path', pts: [[x - 1, y0 + 16.6], [x - 1.4, y0 + 21], [x + 1.4, y0 + 21], [x + 1, y0 + 16.6]], ramp: pal.tassel, tone: 0.8, shade: 0.4, rim: 0.4 });
    lanterns.push([x, y0 + 10.5]);
  }
  if (night) for (const [x, y] of lanterns.filter((_, i) => i % 2 === 0)) add({ name: 'Halo', type: 'ellipse', e: { cx: x, cy: y, rx: 11, ry: 11 }, color: light, flat: true, alpha: 0.2, blur: 3.4, outline: false });
  if (season === 'winter') for (const x of [-W / 2, W / 2]) snowOn(add, r, [[x - 3.4, -61.4], [x, -66.6], [x + 3.4, -61.4]], { th: 1.6, ramp: pal.snow, drips: 0 });
  else for (const x of [-W / 2, W / 2]) footTuft(add, r, x, 10, 7, pal.grass, { tone: 0.75 });
  data.contact = { w: W + 10, a: 0.18 };
  data.glow = lanterns.map(([x, y]) => ({ x: round(x), y: round(y), r: night ? 56 : 30, c: light, k: night ? 0.42 : 0.14, flicker: 0.12 }));
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'rope', pins: [[-W / 2, -58], [W / 2, -58]], sag: 10, hangers: lanterns.map(([x]) => round(x)) }, tags: ['festival'] });
}
// A hanami picnic: a blue checked blanket, a stacked bento box, a teapot and cups, rice balls, petals on the cloth.
function hanami(seed, { pal, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Hanami picnic', { cat: 'Picnic things', main: pal.cloth, accent: pal.bloom });
  const blanket = add({ name: 'Blanket', type: 'path', pts: [[-36, 0], [-28, -8], [32, -8], [38, 0], [36, 1.8], [-34, 1.8]], sharp: [0, 1, 2, 3], ramp: pal.cloth, tone: 0.8, shade: 0.45, rim: 0.4, texture: 'stripes', seed: sd(r) });
  for (let k = 0; k < 7; k++) add({ name: 'Check', type: 'line', pts: [[-28 + k * 10, -8], [-36 + k * 10.6, 1.8]], ramp: pal.cloth, tone: 2, w: 1.6, alpha: 0.45, clip: blanket.id });
  for (const [k, c] of [pal.bloom, pal.cloth, pal.leaf].entries()) add({ name: 'Bento tier', type: 'path', pts: rrect(-22, -9 - k * 4.2, -8, -5 - k * 4.2, 0.8), soft: false, ramp: c, tone: 0.75, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.35 });
  add({ name: 'Bento lid knot', type: 'path', pts: [[-17, -17.6], [-15, -20.4], [-13, -17.6], [-15, -16.4]], ramp: pal.bloom, tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.3 });
  for (const x of [-2, 4.6]) {
    add({ name: 'Rice ball', type: 'path', pts: [[x - 3.4, -3], [x, -8.4], [x + 3.4, -3], [x, -2.2]], ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.4, cast: 0.35 });
    add({ name: 'Seaweed', type: 'path', pts: rrect(x - 1.8, -4.6, x + 1.8, -2.4, 0.4), soft: false, ramp: pal.leaf, tone: 2.4, shade: 0.3, outline: false });
  }
  add({ name: 'Teapot', type: 'path', pts: lumpPts(r, 16, -6.4, 4.2, 3.4, 0.03, 14), ramp: pal.pot ?? 'cream', tone: 0.5, shade: 0.55, rim: 0.45, gloss: 0.5, cast: 0.4 });
  add({ name: 'Spout', type: 'path', pts: ribbonOf(spine(19.6, -6.6, 4.4, -30, 0, 2), 1.5, 1.1), ramp: pal.pot ?? 'cream', tone: 0.6, shade: 0.4, rim: 0.4 });
  for (const x of [25, 30]) add({ name: 'Cup', type: 'path', pts: [[x - 1.6, -2.4], [x - 2, -5], [x + 2, -5], [x + 1.6, -2.4]], sharp: [0, 1, 2, 3], ramp: 'cream', tone: 0.4, shade: 0.45, rim: 0.4, gloss: 0.4, cast: 0.35 });
  for (let k = 0; k < 4; k++) add({ name: 'Petal on the cloth', type: 'path', pts: leafPts(r.range(-30, 30), r.range(-5, -1), 3.2, 1.6, r.range(0, 360), 0.4).map(([x, y]) => [x, y]), sharp: [0, 4], ramp: pal.bloom2, tone: 0.4, shade: 0.3, rim: 0.4, cast: 0.2 });
  data.contact = { w: 76, a: 0.16 };
  return finish(data, { tags: ['picnic', 'eat', 'gathering'] });
}
// A parasol bench: a bench draped in red cloth under a big paper parasol on its pole.
function parasolBench(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Parasol bench', { cat: 'Benches', main: pal.parasol ?? pal.red, accent: pal.wood });
  const W = 48;
  for (const x of [-W / 2 + 4, W / 2 - 4]) add({ name: 'Leg', type: 'path', pts: rrect(x - 2, -12, x + 2, 0, 0.8), soft: false, ramp: pal.wood, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Seat', type: 'path', pts: rrect(-W / 2, -15, W / 2, -11, 1), soft: false, ramp: pal.wood, tone: 0.9, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r) });
  add({ name: 'Red cloth', type: 'path', pts: [[-W / 2 - 1, -15.6], [W / 2 + 1, -15.6], [W / 2 + 1.6, -8], [-W / 2 - 1.6, -8]], sharp: [0, 1, 2, 3], ramp: pal.red, tone: 0.85, shade: 0.55, rim: 0.45, texture: 'folds', seed: sd(r), cast: 0.35 });
  add({ name: 'Parasol pole', type: 'path', pts: rrect(8, -64, 10.4, -12, 0.6), soft: false, ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.4 });
  const can = [[-14, -52], [-6, -63], [9, -67.6], [24, -63], [32, -52], [24, -50.6], [16, -52.6], [9, -50.4], [2, -52.6], [-6, -50.6]];
  const c = add({ name: 'Paper parasol', type: 'path', pts: can, sharp: [0, 4, 5, 6, 7, 8, 9], ramp: pal.parasol ?? pal.red, tone: 0.75, shade: 0.55, rim: 0.5, gloss: 0.15, cast: 0.45 });
  for (let k = 0; k < 5; k++) add({ name: 'Rib', type: 'line', pts: [[9, -67], [-12 + k * 10.6, -51.4]], ramp: pal.parasol ?? pal.red, tone: 2.2, w: 0.8, clip: c.id });
  add({ name: 'Parasol top', type: 'ellipse', e: { cx: 9, cy: -67.4, rx: 2, ry: 1.4 }, ramp: pal.wood, tone: 0.8, shade: 0.4, rim: 0.4 });
  if (season === 'winter') {
    snowOn(add, r, [[-12, -53], [-6, -63.6], [9, -68.2], [24, -63.6], [30, -53]], { th: 3, ramp: pal.snow, drips: 2 });
    snowMound(add, r, 0, W + 4, pal.snow, 2.2);
  } else {
    for (let k = 0; k < 3; k++) add({ name: 'Petal on the cloth', type: 'path', pts: leafPts(-16 + k * 12, -16, 3.2, 1.6, r.range(0, 360), 0.4), sharp: [0, 4], ramp: pal.bloom2, tone: 0.4, shade: 0.3, rim: 0.4, cast: 0.2 });
    footTuft(add, r, -W / 2 + 2, 9, 6, pal.grass, { tone: 0.75 });
  }
  data.contact = { w: W + 6, a: 0.28 };
  return finish(data, { season, tags: ['sit', 'rest', 'shade'] });
}
// A hill stone: a rounded marker stone with a carved blossom, petals and grass at its foot.
function hillStone(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Blossom hill stone', { cat: 'Rocks', main: pal.stone, accent: pal.bloom });
  const s = add({ name: 'Hill stone', type: 'path', pts: [[-12, 0], [-13, -14], [-10, -26], [0, -31], [10, -26], [13, -14], [12, 0]], sharp: [0, 6], ramp: pal.stone, tone: 0.9, shade: 0.65, rim: 0.5, gloss: 0.12, texture: 'speckle', seed: sd(r) });
  add({ name: 'Lit face', type: 'path', pts: [[-13, -10], [-10, -26], [-2, -30], [-6, -14]], ramp: pal.stone, tone: 0.2, shade: 0.2, alpha: 0.5, outline: false, blur: 0.6, clip: s.id });
  const ros = rosette(0, -17, 5.4, 1.8, 5, -90, 1, 0.95);
  add({ name: 'Carved blossom', type: 'path', pts: ros.pts, sharp: ros.sharp, ramp: pal.stone, tone: 1.8, shade: 0.2, outline: false, clip: s.id });
  add({ name: 'Blossom paint', type: 'path', pts: rosette(0, -17.4, 4.4, 1.5, 5, -90, 1, 0.95).pts, ramp: pal.bloom, tone: 0.8, shade: 0.3, outline: false, clip: s.id, alpha: 0.85 });
  if (season === 'winter') {
    snowOn(add, r, [[-10, -26.4], [0, -31.6], [10, -26.4]], { th: 3, ramp: pal.snow, drips: 1 });
    snowMound(add, r, 0, 34, pal.snow, 2.4);
    hollySprig(add, r, 12, -2, { leaf: pal.leaf, berry: pal.berry });
  } else {
    footTuft(add, r, -12, 10, 7, pal.grass, { tone: 0.75 });
    footTuft(add, r, 13, 8, 6, pal.grass, { tone: 0.8 });
    for (let k = 0; k < 4; k++) add({ name: 'Fallen petal', type: 'path', pts: leafPts(r.range(-16, 16), r.range(-1, 0.4), 3.4, 1.7, r.pick([0, 180]), 0.4).map(([x, y]) => [x, y * 0.5]), sharp: [0, 4], ramp: pal.bloom2, tone: 0.45, shade: 0.4, rim: 0.4, cast: 0.25 });
  }
  data.contact = { w: 30, a: 0.3 };
  return finish(data, { season, tags: ['landmark', 'read'] });
}

const fam = (id, name, cat, draft) => ({ id, name, cat, draft });
export const FAMILIES = [
  fam('cherry', 'Cherry tree', 'trees', (s, o = {}) => cherryTree(s, { pal: P, name: 'Cherry tree', ...o })),
  fam('widecherry', 'Wide cherry tree', 'trees', (s, o = {}) => cherryTree(s, { pal: { ...P, bloom: 'cherry_pale', bloom2: 'cherry_pink', bloomLight: 'cream' }, name: 'Wide cherry tree', wide: 0.52, h: 96, ...o })),
  fam('weeping', 'Weeping cherry', 'trees', (s, o = {}) => weeping(s, { pal: { ...P, willow: o.season === 'summer' ? 'cherry_leaf' : 'cherry_pale', fresh: 'cherry_pink', autumn: 'cherry_autumn', twig: 'cherry_bark' }, name: 'Weeping cherry', ...o })),
  fam('sapling', 'Cherry sapling', 'trees', (s, o = {}) => sapling(s, { pal: { ...P, paint: 'cherry_wood' }, name: 'Cherry sapling', ...o })),
  fam('azalea', 'Azalea bush', 'bushes', (s, o = {}) => bush(s, { pal: { ...P, bloom: 'cherry_pink' }, kind: 'flowering', name: 'Azalea bush', ...o })),
  fam('mintbush', 'Clipped hedge', 'bushes', (s, o = {}) => bush(s, { pal: { ...P, leaf: 'cherry_leaf', bloom: 'cherry_pale' }, kind: 'hedge', name: 'Clipped hedge', w: 50, ...o })),
  fam('dandelions', 'Dandelions', 'flowers', (s, o = {}) => flowers(s, { kind: 'daisy', pal: P, petal: 'cherry_gold', name: 'Dandelions', n: 4, ...o })),
  fam('violets', 'Violets', 'flowers', (s, o = {}) => flowers(s, { kind: 'star', pal: P, petal: 'lavender', name: 'Violets', n: 4, ...o })),
  fam('tulips', 'Pink tulips', 'flowers', (s, o = {}) => flowers(s, { kind: 'tulip', pal: P, petal: 'cherry_pink', name: 'Pink tulips', ...o })),
  fam('grass', 'Spring grass', 'grasses', (s, o = {}) => grass(s, { pal: P, extra: 'flowers', name: 'Spring grass', ...o })),
  fam('clover', 'Clover grass', 'grasses', (s, o = {}) => grass(s, { pal: { ...P, grass: 'cherry_mint', bloom: 'cream' }, extra: 'flowers', name: 'Clover grass', ...o })),
  fam('fern', 'Mint fern', 'ferns', (s, o = {}) => fern(s, { pal: P, name: 'Mint fern', ...o })),
  fam('drift', 'Petal drift', 'ground', (s, o = {}) => petalDrift(s, { pal: P, name: 'Petal drift', ...o })),
  fam('hillstone', 'Blossom hill stone', 'rocks', (s, o = {}) => hillStone(s, { pal: P, name: 'Blossom hill stone', ...o })),
  fam('boulder', 'Pale boulder', 'rocks', (s, o = {}) => rock(s, { kind: 'boulder', pal: { ...P, bloom: 'cherry_pink' }, name: 'Pale boulder', ...o })),
  fam('stepping', 'Stepping stones', 'rocks', (s, o = {}) => rock(s, { kind: 'stepping', pal: { ...P, bloom: 'cherry_pink' }, name: 'Stepping stones', w: 50, ...o })),
  fam('log', 'Blossom log', 'logs', (s, o = {}) => log(s, { kind: 'log', pal: { ...P, cap: 'cherry_pink' }, name: 'Mossy log', ...o })),
  fam('lanterns', 'Lantern line', 'lamps', (s, o = {}) => lanternLine(s, { pal: { ...P, paint: 'cherry_wood', paper: 'cherry_pale', paper2: 'cherry_red' }, name: 'Lantern line', ...o })),
  fam('stonelantern', 'Stone lantern', 'lamps', (s, o = {}) => lamp(s, { pal: P, style: 'stone', name: 'Stone lantern', light: WARM, ...o })),
  fam('picnic', 'Hanami picnic', 'picnic things', (s, o = {}) => hanami(s, { pal: { ...P, pot: 'cream' }, name: 'Hanami picnic', ...o })),
  fam('parasol', 'Parasol bench', 'benches', (s, o = {}) => parasolBench(s, { pal: { ...P, wood: 'cherry_wood', parasol: 'cherry_red' }, name: 'Parasol bench', ...o })),
  fam('bench', 'Pastel bench', 'benches', (s, o = {}) => bench(s, { pal: { ...P, paint: 'cherry_mint' }, style: 'wood', name: 'Mint garden bench', ...o })),
  fam('swing', 'Blossom swing', 'swings', (s, o = {}) => swing(s, { pal: { ...P, paint: 'cherry_wood', seat: 'cherry_pink' }, name: 'Blossom swing', ...o })),
  fam('bridge', 'Stream bridge', 'bridges', (s, o = {}) => bridge(s, { pal: { ...P, paint: 'cherry_red', wood: 'cherry_wood' }, name: 'Red stream bridge', ...o })),
  fam('fence', 'Low fence', 'fences', (s, o = {}) => fence(s, { pal: { ...P, wood: 'cherry_wood' }, style: 'rail', vine: true, name: 'Blossom rail fence', ...o })),
  fam('signpost', 'Hill signpost', 'signs', (s, o = {}) => sign(s, { pal: { ...P, wood: 'cherry_wood' }, style: 'arrows', name: 'Hill signpost', ...o })),
];

export const SAVED = [
  ['cherry', 2, ['all', 'summer', 'autumn', 'winter'], ['blossom', 'shade', 'landmark']],
  ['widecherry', 5, ['all', 'summer', 'autumn', 'winter'], ['blossom', 'shade']],
  ['weeping', 3, ['all', 'summer', 'autumn', 'winter'], ['blossom', 'hanging']],
  ['sapling', 1, ['all', 'summer', 'autumn', 'winter'], ['young']],
  ['azalea', 2, ['all', 'summer', 'autumn', 'winter'], []],
  ['mintbush', 1, ['all', 'winter'], ['hedge']],
  ['dandelions', 3, ['all'], ['wildflower']],
  ['violets', 2, ['all'], ['wildflower']],
  ['tulips', 4, ['all'], ['garden']],
  ['grass', 1, ['all', 'autumn', 'winter'], ['bend']],
  ['clover', 3, ['all'], ['bend', 'luck']],
  ['fern', 2, ['all', 'autumn'], ['bend']],
  ['drift', 1, ['all'], ['petals']],
  ['drift', 4, ['all'], ['petals']],
  ['hillstone', 1, ['all', 'winter'], ['landmark']],
  ['boulder', 2, ['all', 'winter'], ['sit']],
  ['stepping', 2, ['all'], ['path']],
  ['log', 1, ['all', 'winter'], ['sit']],
  ['lanterns', 1, ['all', 'winter'], ['festival', 'light'], true],
  ['stonelantern', 3, ['all', 'winter'], ['light'], true],
  ['picnic', 1, ['all'], ['eat', 'rest']],
  ['parasol', 1, ['all', 'winter'], ['sit', 'shade']],
  ['bench', 2, ['all', 'autumn', 'winter'], ['sit']],
  ['swing', 3, ['all', 'winter'], ['play']],
  ['bridge', 2, ['all', 'winter'], ['stream']],
  ['fence', 2, ['all', 'winter'], ['fence']],
  ['signpost', 2, ['all'], ['read', 'path']],
];

// ---------- backgrounds ----------
const SKY = skies({
  dawn: ['#9a96d4', '#f6b8d0', '#ffe4d4'],
  day: ['#8ccaf4', '#cce8fa', '#fff2f4'],
  golden: ['#94b0e4', '#f8c4b0', '#ffe8c0'],
  dusk: ['#6c4e9e', '#d880b0', '#ffc0a8'],
  night: ['#221e4e', '#3e387c', '#7e62a8'],
});
const SEASONS = {
  summer: { swap: { cherry_pink: 'cherry_leaf', cherry_pale: 'cherry_grass' } },
  autumn: { swap: { cherry_pink: 'cherry_autumn', cherry_pale: 'cherry_gold', cherry_grass: 'cherry_gold', cherry_mint: 'cherry_gold' } },
  winter: { swap: { cherry_pink: 'cherry_snow', cherry_pale: 'cherry_snow', cherry_grass: 'cherry_snow', cherry_mint: 'cherry_snow', cherry_leaf: 'cherry_snow' } },
};
const W = 640;
export const BACKGROUNDS = [
  () => bgSet({
    id: 'blossom_hills', name: 'Blossom hills', theme: THEME, tags: ['hills', 'blossom', 'open'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 200, w: W, haze: 0.08, shapes: clouds(161, { w: W, n: 4, y: -120 }) },
      { id: 'mountains', depth: 0.14, scroll: 0.2, y: 236, w: W, haze: 0.55, shapes: mountains(162, { w: W, base: 16, amp: 46, ramp: 'cherry_blue', tone: 1.2, snowRamp: 'cream' }) },
      { id: 'far_hills', depth: 0.3, scroll: 0.35, y: 262, w: W, haze: 0.3, shapes: hills(163, { w: W, base: 26, amp: 16, ramp: 'cherry_mint', tone: 1.4, K: 3, trees: 12, treeRamp: 'cherry_pink', treeTone: 0.9 }) },
      { id: 'mid_hills', depth: 0.5, scroll: 0.5, y: 296, w: W, haze: 0.14, shapes: hills(164, { w: W, base: 24, amp: 18, ramp: 'cherry_grass', tone: 1.25, K: 2, trees: 7, treeRamp: 'cherry_pale', treeTone: 0.8, patches: ['cherry_pink', 'cherry_pale', 'cherry_pink'] }) },
      { id: 'cherry_trees', depth: 0.72, scroll: 0.72, y: 326, w: W, haze: 0.04, shapes: grove(165, { w: W, n: 3, h: 96, ramp: 'cherry_pale', ramp2: 'cherry_pink', trunkRamp: 'cherry_bark', groundRamp: 'cherry_grass', tone: 0.85, kind: 'blossom', ground: 12 }) },
      { id: 'meadow', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(166, { w: W, h: 24, ramp: 'cherry_grass', tone: 1, flowers: 24, flowerRamps: ['cherry_pink', 'cherry_pale', 'cream', 'cherry_gold'] }) },
    ],
    fog: [{ between: ['mountains', 'far_hills'], y: 240, h: 28, colour: '#fff2f6', alpha: 0.4 }, { between: ['mid_hills', 'cherry_trees'], y: 306, h: 20, colour: '#fff2f6', alpha: 0.2 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(167, { w: W, ramp: 'cherry_shade', kind: 'grass', hang: false }) }],
  }),
  () => bgSet({
    id: 'cherry_stream', name: 'Cherry-lined stream', theme: THEME, tags: ['stream', 'blossom', 'avenue'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.1, y: 190, w: W, haze: 0.1, shapes: clouds(171, { w: W, n: 3, y: -110, size: 1.2 }) },
      { id: 'far_blossom', depth: 0.25, scroll: 0.3, y: 260, w: W, haze: 0.36, shapes: grove(172, { w: W, n: 9, h: 54, ramp: 'cherry_pale', ramp2: 'cherry_pink', trunkRamp: 'cherry_bark', groundRamp: 'cherry_mint', tone: 0.9, kind: 'blossom', ground: 8 }) },
      { id: 'mid_blossom', depth: 0.5, scroll: 0.5, y: 300, w: W, haze: 0.14, shapes: grove(173, { w: W, n: 5, h: 84, ramp: 'cherry_pink', ramp2: 'cherry_pale', trunkRamp: 'cherry_bark', groundRamp: 'cherry_grass', tone: 0.8, kind: 'blossom', ground: 10 }) },
      { id: 'stream', depth: 0.64, scroll: 0.64, y: 322, w: W, haze: 0.02, shapes: [
        { id: 's1', name: 'Stream', type: 'path', pts: [[0, 40], [0, -6], [160, -8], [320, -5], [480, -8], [640, -6], [640, 40]], soft: false, ramp: 'sky', tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.4 },
        { id: 's2', name: 'Ripple', type: 'line', pts: [[40, 0], [120, -1], [200, 0]], ramp: 'sky', tone: 0.1, w: 1.4, clip: 's1' },
        { id: 's3', name: 'Ripple', type: 'line', pts: [[300, 3], [380, 2], [460, 3]], ramp: 'sky', tone: 0.1, w: 1.2, clip: 's1' },
        { id: 's4', name: 'Ripple', type: 'line', pts: [[520, -1], [600, -2], [640, -1]], ramp: 'sky', tone: 0.1, w: 1.2, clip: 's1' },
        { id: 's5', name: 'Floating petals', type: 'path', pts: [[90, 6], [94, 4.6], [98, 6], [94, 7]], ramp: 'cherry_pink', tone: 0.5, shade: 0.3, outline: false },
        { id: 's6', name: 'Floating petals', type: 'path', pts: [[410, 8], [414, 6.6], [418, 8], [414, 9]], ramp: 'cherry_pale', tone: 0.4, shade: 0.3, outline: false },
      ] },
      { id: 'stream_bank', depth: 0.78, scroll: 0.78, y: 344, w: W, haze: 0.02, shapes: hills(174, { w: W, base: 14, amp: 6, ramp: 'cherry_grass', tone: 1.1, K: 2, texture: 'leaves', patches: ['cherry_pink', 'cherry_pale'] }) },
      { id: 'meadow', depth: 0.92, scroll: 0.92, y: 360, w: W, haze: 0, shapes: meadowBand(175, { w: W, h: 14, ramp: 'cherry_grass', tone: 1, flowers: 18, flowerRamps: ['cherry_pink', 'cherry_pale', 'cream'] }) },
    ],
    fog: [{ between: ['far_blossom', 'mid_blossom'], y: 270, h: 24, colour: '#fff4f8', alpha: 0.34 }],
    foreground: [{ id: 'blossom_frame', scroll: 1.25, y: 360, w: W, shapes: frame(176, { w: W, ramp: 'cherry_shade', kind: 'leaves', hang: true }) }],
  }),
  () => bgSet({
    id: 'lantern_slopes', name: 'Lantern slopes at dusk', theme: THEME, tags: ['lanterns', 'evening', 'hills'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'far_hills', depth: 0.22, scroll: 0.28, y: 252, w: W, haze: 0.36, shapes: hills(181, { w: W, base: 36, amp: 22, ramp: 'cherry_mint', tone: 1.45, K: 3, trees: 10, treeRamp: 'cherry_pink', treeTone: 0.9 }) },
      { id: 'mid_hills', depth: 0.45, scroll: 0.45, y: 292, w: W, haze: 0.16, shapes: hills(182, { w: W, base: 26, amp: 18, ramp: 'cherry_grass', tone: 1.3, K: 2, trees: 6, treeRamp: 'cherry_pale', treeTone: 0.8, fields: 2, hedgeRamp: 'cherry_leaf' }) },
      { id: 'near_trees', depth: 0.7, scroll: 0.7, y: 330, w: W, haze: 0.04, shapes: grove(183, { w: W, n: 3, h: 110, ramp: 'cherry_pale', ramp2: 'cherry_pink', trunkRamp: 'cherry_bark', groundRamp: 'cherry_grass', tone: 0.85, kind: 'blossom', ground: 12 }) },
      { id: 'meadow', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(184, { w: W, h: 20, ramp: 'cherry_grass', tone: 1.05, flowers: 18, flowerRamps: ['cherry_pink', 'cream'] }) },
    ],
    fog: [{ between: ['far_hills', 'mid_hills'], y: 262, h: 24, colour: '#fff0f4', alpha: 0.3 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(185, { w: W, ramp: 'cherry_shade', kind: 'grass', hang: true }) }],
    glows: glowPoints(186, { w: W, n: 9, y0: 270, y1: 300, c: '#ffc890', r: 12 }),
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('cherry_petal_drift', 'Blossom on the wind', { ...T, dur: 5, loop: true, cat: 'ambient', size: 'big', tags: ['petals', 'wind'], layers: [
    ...loopDrift('petals', { name: 'Pink petals', color: '#f4a8c0', core: '#fff0f4', n: 12, s: 4.2, spread: 120, fall: 34, sway: 20, swayHz: 0.5, dur: 5, y: -70, seed: 3, spin: 1.5 }),
    ...loopDrift('petals', { name: 'Pale petals', color: '#fff0f2', core: '#ffd8e4', n: 8, s: 3.6, spread: 110, fall: 28, sway: 16, swayHz: 0.6, dur: 5, y: -64, seed: 9, spin: 1.8 }),
  ] }),
  fx('cherry_petal_storm', 'Petal storm', { ...T, dur: 4, loop: true, cat: 'weather', size: 'big', tags: ['petals', 'spring'], layers: [
    ...loopDrift('petals', { name: 'Petal storm', color: '#f8b8cc', core: '#fff2f6', n: 22, s: 4.4, spread: 170, fall: 80, sway: 24, swayHz: 0.7, dur: 4, y: -120, seed: 13, spin: 2 }),
    ...loopDrift('petals', { name: 'White petals', color: '#fffaf6', core: '#ffe4ec', n: 10, s: 3.6, spread: 160, fall: 70, sway: 18, swayHz: 0.8, dur: 4, y: -130, seed: 17, spin: 2.2 }),
  ] }),
  fx('cherry_lantern_glow', 'Lantern glow', { ...T, dur: 5, loop: true, cat: 'ambient', element: 'fire', size: 'big', tags: ['lanterns', 'evening'], layers: [
    glow({ name: 'Warm pool', y: -40, s0: 30, s1: 34, a0: 0.3, a1: 0.24, color: '#ffc890', core: '#fff4e0', t1: 5 }),
    ...loopDrift('motes', { name: 'Warm motes', color: '#ffd8a8', core: '#fffbe8', n: 8, s: 3.2, spread: 60, rise: 24, sway: 6, swayHz: 0.4, dur: 5, y: -36, seed: 5, a0: 0.85, a1: 0.5 }),
  ] }),
  fx('cherry_blossom_burst', 'Blossom burst', { ...T, dur: 1, cat: 'magic', element: 'nature', size: 'hit', tags: ['flowers', 'burst'], layers: [
    glow({ name: 'Core', t0: 0, t1: 0.36, y: -24, s0: 6, s1: 28, a0: 1, a1: 0, color: '#f8b8d0', core: '#fff4f8' }),
    bloomL({ t0: 0, t1: 0.55, y: -24, n: 5, s0: 6, s1: 24, a0: 1, a1: 0, open: 0.6, color: '#f4a8c0', r0: 10, r1: 72 }),
    ring({ t0: 0.04, t1: 0.6, y: -24, s0: 4, s1: 34, a0: 0.9, a1: 0, thick: 5, color: '#f8c8d8', core: '#ffffff' }),
    drift('petals', { name: 'Petals out', color: '#f4a8c0', core: '#fff0f4', n: 10, s: 4.2, spread: 40, fall: 24, sway: 7, dur: 1, t0: 0.04, y: -24, seed: 21, stagger: 0.2, a0: 1, a1: 0.8, spin: 1.8 }),
  ] }),
  fx('cherry_wish', 'Hanami wish', { ...T, dur: 1.3, cat: 'buff', element: 'holy', size: 'hit', tags: ['buff', 'luck'], layers: [
    ring({ name: 'Petal ring', t0: 0, t1: 0.9, y: -2, squash: 0.35, s0: 6, s1: 30, a0: 0.9, a1: 0, thick: 4, color: '#f8c8d8', core: '#ffffff' }),
    drift('petals', { name: 'Rising petals', color: '#f8b8cc', core: '#fff4f8', n: 9, s: 3.6, spread: 22, rise: 46, sway: 6, dur: 1.3, y: -4, seed: 31, stagger: 0.3, a0: 1, a1: 0.5, spin: 1.2 }),
    sparkles({ t0: 0.15, t1: 1.3, y: -20, n: 6, s0: 3.2, s1: 2, a0: 1, a1: 0.2, spread0: 4, spread1: 20, rise: 26, color: '#fff2c0', core: '#ffffff', seed: 33 }),
  ] }),
];
