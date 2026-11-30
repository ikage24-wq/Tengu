// The bamboo grove's generators (docs/library.md): calm, striped light. Its palette (the Colours tool's way from its
// key colours: bamboo green, pale lime light, deep grove green, and its leaf teal, warm woods, grey stones, dry
// gold, maple red and water blue), its prop families (the pack's kit in grove colours, and its own: bamboo clumps,
// bamboo shoots, a tall single stalk, a tipping bamboo water spout, a stone water basin with its ladle, a paper
// floor lamp, a bamboo bench, bamboo wind chimes, a raked gravel bed, a tea table with cushions, a basket of shoots),
// the saved picks, its backgrounds (tall bamboo in striped light) and its effects. Seeded, never Math.random.
import { paletteOf, start, finish, seeded, tree, pine, flowers, grass, rock, lilies, fern, bloom, leaf, rrect, ribbonOf, spine, lumpPts, unionPts, leafPts, oval, loop, snowOn, snowMound, footTuft, litter, hollySprig, lerp, DEG } from '../meadow/kit.js';
import { fence, sign, bridge, lamp, crookLantern, statue } from '../meadow/kitmade.js';
import { hills, mountains, treeline, meadowBand, clouds, frame, skies, bgSet, glowPoints } from '../meadow/kitbg.js';
import { fx, drift, loopDrift, glow, ring, star, sparkles } from '../meadow/kitfx.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const sd = (r) => r.int(1, 99);
export const THEME = 'bamboo_grove';
export const PALETTE = paletteOf('bamboo', {
  stalk: '#8fcf6a',
  light: '#d8e8a0',
  deep: '#5a8a4a',
  leaf: [148, 0.4, 0.44],
  wood: [30, 0.38, 0.5],
  stone: [40, 0.08, 0.58],
  gold: [40, 0.7, 0.58],
  maple: [6, 0.66, 0.52],
  autumn: [26, 0.8, 0.56],
  water: [200, 0.5, 0.6],
  snow: [230, 0.24, 0.66],
  shade: [200, 0.34, 0.42],
});
export const PAL = {
  leaf: 'bamboo_deep', fresh: 'bamboo_light', deep: 'bamboo_leaf', grass: 'bamboo_stalk', pine: 'bamboo_leaf', fern: 'bamboo_stalk', fern2: 'bamboo_deep',
  autumn: 'bamboo_maple', autumn2: 'bamboo_gold', wood: 'bamboo_wood', cut: 'oak', stone: 'bamboo_stone', moss: 'bamboo_stalk', bamboo: 'bamboo_stalk',
  bloom: 'rose', bloom2: 'bamboo_light', fruit: 'bamboo_maple', berry: 'bamboo_maple', snow: 'bamboo_snow', hay: 'bamboo_gold', dry: 'bamboo_gold',
  roof: 'bamboo_deep', cloth: 'indigo', cloth2: 'cream', water: 'bamboo_water', paint: 'bamboo_wood', metal: 'iron', glass: 'butter', cap: 'bamboo_maple',
  stem: 'cream', centre: 'butter', lily: 'bamboo_leaf', reed: 'bamboo_stalk', rope: 'bamboo_gold', holly: 'bamboo_leaf', frost: 'sage', twig: 'bamboo_wood',
  tassel: 'bamboo_maple', paper: 'cream',
};
const P = PAL;
const WARM = '#ffd8a0';

// ---------- the bamboo grove's own families ----------
// One bamboo stalk: a column of segments, each node a ring (a lit lip and a shade line), standing a little leant.
function stalk(add, r, x, h, w, ramp, { lean = 0, tone = 0.85, nodes = 5, clipTop = false } = {}) {
  const top = [x + lean, -h];
  const s = add({ name: 'Bamboo stalk', type: 'path', pts: [[x - w / 2, 0], [x - w / 2 + lean * 0.5, -h * 0.5], [top[0] - w * 0.45, -h], [top[0] + w * 0.45, -h], [x + w / 2 + lean * 0.5, -h * 0.5], [x + w / 2, 0]], sharp: [0, 2, 3, 5], ramp, tone, shade: 0.6, rim: 0.55, gloss: 0.4 });
  for (let k = 1; k <= nodes; k++) {
    const t = k / (nodes + 0.6);
    const y = -h * t;
    const nx = x + lean * t;
    add({ name: 'Node', type: 'line', pts: [[nx - w / 2 - 0.4, y], [nx + w / 2 + 0.4, y - 0.3]], ramp, tone: 2.6, w: 1.1, clip: s.id });
  }
  if (!clipTop) add({ name: 'Cut top', type: 'ellipse', e: { cx: top[0], cy: -h + 0.6, rx: w * 0.42, ry: w * 0.16 }, ramp, tone: 2.2, shade: 0, outline: false, clip: s.id });
  return { s, top };
}
// A spray of bamboo leaves: long narrow leaves fanned from a twig.
function spray(add, r, x, y, dir, ramp, { n = 4, len = 11, tone = 0.9, twig = true } = {}) {
  if (twig) add({ name: 'Twig', type: 'line', pts: [[x, y], [x + cos(dir * DEG) * 5, y + sin(dir * DEG) * 5]], ramp, tone: 2.2, w: 0.8 });
  const bx = x + cos(dir * DEG) * 5;
  const by = y + sin(dir * DEG) * 5;
  for (let k = 0; k < n; k++) {
    const a = dir + (k - (n - 1) / 2) * 22 + 25 + r.range(-6, 6);
    add({ name: 'Bamboo leaf', type: 'path', pts: leafPts(bx, by, len * r.range(0.85, 1.12), 2.8, a, 0.4), sharp: [0, 4], ramp, tone: tone + (k % 2) * 0.22, shade: 0.5, rim: 0.45, gloss: 0.1, cast: 0.25 });
  }
}
// A bamboo clump: stalks of different heights (the tallest in the middle), leaf sprays from their nodes; young
// shoots in spring, deeper in summer, yellowing in autumn, snow on the leaves in winter. It sways.
function bambooClump(seed, { pal, season = 'all', name, n } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bamboo clump', { cat: 'Bamboo', main: pal.bamboo, accent: pal.leaf });
  const count = n ?? r.int(4, 5);
  const leafR = season === 'autumn' ? pal.autumn2 : season === 'spring' ? pal.fresh : season === 'summer' ? pal.deep : pal.leaf;
  const stalkR = season === 'winter' ? pal.deep : pal.bamboo;
  const items = Array.from({ length: count }, (_, k) => ({ x: (k - (count - 1) / 2) * 6.2 + r.range(-1, 1), h: r.range(70, 104) * (1 - abs(k - (count - 1) / 2) * 0.12), w: r.range(4.4, 5.6), lean: (k - (count - 1) / 2) * r.range(2, 5) }));
  const tops = [];
  for (const it of items.slice().sort((a, b) => a.h - b.h)) {
    const { top } = stalk(add, r, it.x, it.h, it.w, stalkR, { lean: it.lean, tone: 0.75 + r.range(0, 0.25), nodes: 3, clipTop: it.h < 90 });
    tops.push({ ...it, top });
  }
  const sprays = season === 'winter' ? 3 : 4;
  for (let k = 0; k < sprays; k++) {
    const t = tops[k % tops.length];
    const u = r.range(0.55, 0.95);
    const x = t.x + t.lean * u;
    const y = -t.h * u;
    const dir = (x < 0 ? -150 : -30) + r.range(-15, 15);
    spray(add, r, x, y, dir, leafR, { n: 3, len: r.range(15, 19), tone: 0.8, twig: false });
  }
  if (season === 'spring') for (const x of [-12, 13]) add({ name: 'Young shoot', type: 'path', pts: [[x - 3, 0], [x - 1.4, -8], [x, -12], [x + 1.4, -8], [x + 3, 0]], sharp: [2], ramp: pal.dry, tone: 0.7, shade: 0.55, rim: 0.5, texture: 'stripes', seed: sd(r), cast: 0.3 });
  if (season === 'winter') {
    for (const t of tops.slice(-3)) snowOn(add, r, [[t.top[0] - 3, t.top[1] + 1], [t.top[0], t.top[1] - 0.4], [t.top[0] + 3, t.top[1] + 1]], { th: 2, ramp: pal.snow, drips: 0, name: 'Snow cap' });
    snowMound(add, r, 0, 40, pal.snow, 3);
  } else if (season === 'autumn') litter(add, r, 0, 40, [pal.autumn2, pal.dry], 4);
  else footTuft(add, r, 0, 22, 8, pal.grass, { tone: 0.75 });
  data.contact = { w: 40, a: 0.28 };
  return finish(data, { season, moves: { kind: 'sway', pivot: [0, 0], amp: 2.4, period: 3.2 } });
}
// Bamboo shoots: three pointed young shoots in their striped sheaths, a curl of new leaf at one tip.
function shoots(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bamboo shoots', { cat: 'Bamboo', main: pal.dry, accent: pal.fresh });
  for (const [x, h, w] of [[-9, 14, 7], [3, 22, 9], [13, 10, 6]]) {
    const s = add({ name: 'Shoot', type: 'path', pts: [[x - w / 2, 0], [x - w * 0.36, -h * 0.5], [x - w * 0.12, -h * 0.88], [x, -h], [x + w * 0.12, -h * 0.88], [x + w * 0.36, -h * 0.5], [x + w / 2, 0]], sharp: [0, 3, 6], ramp: pal.dry, tone: 0.75, shade: 0.6, rim: 0.5, gloss: 0.2, texture: 'stripes', seed: sd(r) });
    for (const t of [0.3, 0.6]) add({ name: 'Sheath edge', type: 'line', pts: [[x - w * 0.45 * (1 - t * 0.5), -h * t + 2], [x, -h * t - 1], [x + w * 0.45 * (1 - t * 0.5), -h * t + 2]], ramp: pal.dry, tone: 2.4, w: 0.8, clip: s.id });
  }
  leaf(add, 3, -21, 8, 2.4, -60, pal.fresh, { tone: 0.6, rib: false, curl: 0.6 });
  if (season === 'winter') snowMound(add, r, 0, 34, pal.snow, 2.4);
  else {
    add({ name: 'Earth', type: 'path', pts: lumpPts(r, 2, -1, 18, 2.4, 0.1, 12, 0.6), ramp: pal.wood, tone: 1.4, shade: 0.4, rim: 0.3, texture: 'speckle', seed: sd(r) });
    footTuft(add, r, -16, 8, 6, pal.grass, { tone: 0.75 });
  }
  data.contact = { w: 34, a: 0.26 };
  return finish(data, { season, tags: ['gather', 'food'] });
}
// A tipping bamboo water spout: a pipe pours into a bamboo tube on a pivot that tips onto a stone, a basin below.
function waterSpout(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bamboo water spout', { cat: 'Water', main: pal.bamboo, accent: pal.stone });
  add({ name: 'Basin', type: 'path', pts: lumpPts(r, 6, -4, 16, 4.6, 0.06, 16, 0), ramp: pal.stone, tone: 0.9, shade: 0.6, rim: 0.5, gloss: 0.15, texture: 'speckle', seed: sd(r) });
  add({ name: 'Water', type: 'ellipse', e: { cx: 6, cy: -7.6, rx: 12, ry: 2 }, ramp: season === 'winter' ? pal.snow : pal.water, tone: season === 'winter' ? 0.3 : 0.8, shade: 0.3, gloss: 0.6, outline: false });
  for (const x of [-12, -2]) add({ name: 'Post', type: 'path', pts: rrect(x - 1.8, -30, x + 1.8, 0, 1), soft: false, ramp: pal.bamboo, tone: 1, shade: 0.5, rim: 0.45, gloss: 0.25 });
  add({ name: 'Pivot peg', type: 'line', pts: [[-12, -21], [-2, -21]], ramp: pal.wood, tone: 1.2, w: 1.6 });
  // (the tipping tube, angled down to the stone, cut on a slant at its mouth)
  const tube = [[-22, -27], [8, -16]];
  const c = Math.atan2(tube[1][1] - tube[0][1], tube[1][0] - tube[0][0]);
  const nx = -sin(c) * 2.6;
  const ny = cos(c) * 2.6;
  add({ name: 'Tipping tube', type: 'path', pts: [[tube[0][0] + nx, tube[0][1] + ny], [tube[1][0] + nx, tube[1][1] + ny], [tube[1][0] - nx + 1.6, tube[1][1] - ny - 1], [tube[0][0] - nx, tube[0][1] - ny]], soft: false, ramp: pal.bamboo, tone: 0.75, shade: 0.55, rim: 0.5, gloss: 0.35, texture: 'stripes', seed: sd(r), cast: 0.4 });
  add({ name: 'Tube node', type: 'line', pts: [[-8 + nx, -22 + ny], [-8 - nx, -22 - ny]], ramp: pal.bamboo, tone: 2.6, w: 1 });
  add({ name: 'Pipe', type: 'path', pts: rrect(-34, -36, -22, -32.4, 1.4), soft: false, ramp: pal.bamboo, tone: 0.85, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.35 });
  add({ name: 'Pipe post', type: 'path', pts: rrect(-33, -36, -29.6, 0, 1), soft: false, ramp: pal.bamboo, tone: 1.1, shade: 0.5, rim: 0.4 });
  if (season !== 'winter') add({ name: 'Water stream', type: 'line', pts: [[-21.6, -32.6], [-21.8, -29.6], [-21.2, -27.6]], ramp: pal.water, tone: 0.3, w: 1.4, alpha: 0.85 });
  add({ name: 'Striking stone', type: 'path', pts: lumpPts(r, 12, -14, 4, 2.6, 0.08, 10), ramp: pal.stone, tone: 0.7, shade: 0.5, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.35 });
  if (season === 'winter') {
    snowOn(add, r, [[-22, -27.6], [-7, -22.4], [8, -16.6]], { th: 1.8, ramp: pal.snow, drips: 1 });
    snowMound(add, r, 0, 50, pal.snow, 2.4);
  } else {
    add({ name: 'Moss', type: 'path', pts: [[-10, -2], [-7, -5.4], [-2, -5.6], [-3, -2.4], [-8, -0.6]], ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    footTuft(add, r, 22, 9, 6, pal.grass, { tone: 0.75 });
  }
  data.contact = { w: 60, a: 0.26 };
  return finish(data, { season, moves: { kind: 'hinge', pivot: [-7, -21], open: -18, swing: 'tip', period: 4 }, tags: ['water', 'sound'] });
}
// A stone water basin: a round carved basin of water, a bamboo pipe dripping into it, a bamboo ladle across it,
// pebbles and moss round it.
function waterBasin(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Stone water basin', { cat: 'Water', main: pal.stone, accent: pal.bamboo });
  add({ name: 'Pipe', type: 'path', pts: rrect(-24, -24, -8, -21, 1.4), soft: false, ramp: pal.bamboo, tone: 0.85, shade: 0.5, rim: 0.45, gloss: 0.3 });
  add({ name: 'Pipe post', type: 'path', pts: rrect(-24, -24, -20.6, 0, 1), soft: false, ramp: pal.bamboo, tone: 1.1, shade: 0.5, rim: 0.4 });
  add({ name: 'Basin', type: 'path', pts: [[0, 0], [-11, 0], [-13, -3], [-14, -10], [-12, -15], [0, -16]], mirror: true, sharp: [1], ramp: pal.stone, tone: 0.9, shade: 0.6, rim: 0.5, texture: 'speckle', seed: sd(r) });
  add({ name: 'Basin rim', type: 'ellipse', e: { cx: 0, cy: -15.4, rx: 12.4, ry: 3 }, ramp: pal.stone, tone: 0.6, shade: 0.45, rim: 0.5, cast: 0.3 });
  add({ name: 'Water', type: 'ellipse', e: { cx: 0, cy: -15.4, rx: 9.6, ry: 2 }, ramp: season === 'winter' ? pal.snow : pal.water, tone: season === 'winter' ? 0.3 : 0.9, shade: 0.3, gloss: 0.6, outline: false });
  add({ name: 'Ladle handle', type: 'line', pts: [[-6, -18.4], [14, -17]], ramp: pal.bamboo, tone: 1, w: 1.4 });
  add({ name: 'Ladle cup', type: 'path', pts: rrect(12.4, -19.6, 17, -15.4, 1), soft: false, ramp: pal.bamboo, tone: 0.8, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.35 });
  for (const [px, pw] of [[-16, 5], [16, 4.4], [20, 3.4]]) add({ name: 'Pebble', type: 'path', pts: lumpPts(r, px, -pw * 0.35, pw / 2, pw * 0.35, 0.06, 10, 0), ramp: pal.stone, tone: 0.8, shade: 0.55, rim: 0.4, gloss: 0.2, cast: 0.3 });
  if (season === 'winter') {
    snowOn(add, r, [[-12.6, -15.6], [0, -18.6], [12.6, -15.6]], { th: 2, ramp: pal.snow, drips: 1 });
    snowMound(add, r, 0, 44, pal.snow, 2);
  } else {
    add({ name: 'Drip', type: 'path', pts: [[-8.4, -20.4], [-9, -18.6], [-8.4, -18], [-7.8, -18.6]], sharp: [0], ramp: pal.water, tone: 0.3, gloss: 0.6, outline: false });
    add({ name: 'Moss', type: 'path', pts: [[-14, -3], [-12, -7], [-8, -7.6], [-9, -3.6], [-12, -1]], ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
  }
  data.contact = { w: 46, a: 0.26 };
  return finish(data, { season, tags: ['water', 'drink'] });
}
// A paper floor lamp: a wooden frame round a paper shade on four short legs; its light warm through the paper,
// brighter at night.
function paperLamp(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Paper floor lamp', { cat: 'Lamps', main: pal.wood, accent: pal.paper });
  for (const x of [-8, 8]) add({ name: 'Leg', type: 'path', pts: rrect(x - 1.4, -6, x + 1.4, 0, 0.6), soft: false, ramp: pal.wood, tone: 1.1, shade: 0.5, rim: 0.4 });
  const shade = add({ name: 'Paper shade', type: 'path', pts: rrect(-9, -32, 9, -5, 1), soft: false, ramp: pal.paper, tone: night ? 0 : 0.35, shade: night ? 0.2 : 0.45, rim: 0.4, texture: 'weave', seed: sd(r) });
  add({ name: 'Inner light', type: 'ellipse', e: { cx: 0, cy: -17, rx: 6, ry: 9 }, color: night ? '#fff6e0' : '#fff2d8', flat: true, alpha: night ? 0.85 : 0.45, blur: 2, outline: false, clip: shade.id });
  for (const x of [-9, 9]) add({ name: 'Frame post', type: 'path', pts: rrect(x - 1.2, -34, x + 1.2, -4, 0.5), soft: false, ramp: pal.wood, tone: 0.9, shade: 0.5, rim: 0.45, cast: 0.3 });
  for (const y of [-33.6, -19, -5]) add({ name: 'Frame rail', type: 'path', pts: rrect(-10, y - 0.9, 10, y + 0.9, 0.4), soft: false, ramp: pal.wood, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
  add({ name: 'Top', type: 'path', pts: rrect(-11, -36.4, 11, -33.4, 1), soft: false, ramp: pal.wood, tone: 0.7, shade: 0.4, rim: 0.5, cast: 0.35 });
  if (night) add({ name: 'Halo', type: 'ellipse', e: { cx: 0, cy: -18, rx: 18, ry: 18 }, color: WARM, flat: true, alpha: 0.22, blur: 3.6, outline: false });
  if (season === 'winter') snowOn(add, r, [[-11, -36.6], [0, -37], [11, -36.6]], { th: 2, ramp: pal.snow, drips: 1 });
  else footTuft(add, r, 12, 8, 5, pal.grass, { tone: 0.75 });
  data.contact = { w: 22, a: 0.28 };
  data.glow = [{ x: 0, y: -18, r: night ? 80 : 40, c: WARM, k: night ? 0.48 : 0.2, flicker: 0.08 }];
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'flicker', at: [0, -18], amount: 0.08 } });
}
// A bamboo bench: poles laid side by side for a seat and a back, on bamboo legs tied with rope.
function bambooBench(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bamboo bench', { cat: 'Benches', main: pal.bamboo, accent: pal.rope });
  const W = 46;
  for (const x of [-W / 2 + 4, W / 2 - 4]) add({ name: 'Back leg', type: 'path', pts: rrect(x - 1.8, -26, x + 1.8, 0, 1), soft: false, ramp: pal.bamboo, tone: 1.5, shade: 0.5, rim: 0.3 });
  for (const y of [-25, -21]) {
    const p = add({ name: 'Back pole', type: 'path', pts: rrect(-W / 2, y - 1.6, W / 2, y + 1.6, 1.6), soft: false, ramp: pal.bamboo, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.3 });
    add({ name: 'Node', type: 'line', pts: [[-6, y - 1.6], [-6, y + 1.6]], ramp: pal.bamboo, tone: 2.6, w: 0.8, clip: p.id });
  }
  for (const [k, y] of [-12.4, -10, -7.6].entries()) {
    const p = add({ name: 'Seat pole', type: 'path', pts: rrect(-W / 2 - 1, y - 1.3, W / 2 + 1, y + 1.3, 1.3), soft: false, ramp: pal.bamboo, tone: 0.7 + k * 0.15, shade: 0.5, rim: 0.5, gloss: 0.35, cast: 0.35 });
    add({ name: 'Node', type: 'line', pts: [[8 - k * 3, y - 1.3], [8 - k * 3, y + 1.3]], ramp: pal.bamboo, tone: 2.6, w: 0.8, clip: p.id });
  }
  for (const x of [-W / 2 + 3, W / 2 - 3]) {
    add({ name: 'Leg', type: 'path', pts: rrect(x - 2, -8, x + 2, 0, 1), soft: false, ramp: pal.bamboo, tone: 1, shade: 0.5, rim: 0.45, gloss: 0.25 });
    add({ name: 'Rope tie', type: 'path', pts: rrect(x - 2.8, -13.6, x + 2.8, -10.4, 1), soft: false, ramp: pal.rope, tone: 0.7, shade: 0.4, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.3 });
  }
  if (season === 'winter') snowOn(add, r, [[-W / 2 - 1, -13.6], [0, -14], [W / 2 + 1, -13.6]], { th: 2.6, ramp: pal.snow, drips: 2 });
  else if (season === 'autumn') litter(add, r, 0, W, [pal.autumn, pal.autumn2], 3);
  else footTuft(add, r, W / 2 - 1, 8, 6, pal.grass, { tone: 0.75 });
  data.contact = { w: W + 6, a: 0.28 };
  return finish(data, { season, tags: ['sit', 'rest'] });
}
// Bamboo wind chimes on a stand: a crossbar, five tubes of different lengths on strings, a wooden clapper and a
// paper tail (they swing and ring in the wind).
function windChimes(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bamboo wind chimes', { cat: 'Garden things', main: pal.bamboo, accent: pal.paper });
  add({ name: 'Stand', type: 'path', pts: rrect(-17, -62, -13.6, 0, 1), soft: false, ramp: pal.wood, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Arm', type: 'path', pts: rrect(-17, -62, 12, -58.6, 1), soft: false, ramp: pal.wood, tone: 0.85, shade: 0.45, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.35 });
  add({ name: 'Hanging cord', type: 'line', pts: [[4, -58.6], [4, -52]], ramp: pal.rope, tone: 1.6, w: 0.8 });
  add({ name: 'Crossbar', type: 'path', pts: rrect(-6, -52.6, 14, -50, 1.2), soft: false, ramp: pal.wood, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
  for (const [k, len] of [17, 23, 28, 21, 15].entries()) {
    const x = -4 + k * 4.4;
    add({ name: 'String', type: 'line', pts: [[x, -50], [x, -47]], ramp: pal.rope, tone: 1.6, w: 0.6 });
    const t = add({ name: 'Chime tube', type: 'path', pts: [[x - 1.6, -47], [x - 1.6, -47 + len], [x + 1.6, -47 + len - 1.6], [x + 1.6, -47]], soft: false, ramp: pal.bamboo, tone: 0.7 + (k % 2) * 0.2, shade: 0.5, rim: 0.5, gloss: 0.35, cast: 0.3 });
    add({ name: 'Node', type: 'line', pts: [[x - 1.6, -47 + len * 0.45], [x + 1.6, -47 + len * 0.45]], ramp: pal.bamboo, tone: 2.6, w: 0.7, clip: t.id });
  }
  add({ name: 'Clapper', type: 'ellipse', e: { cx: 4.8, cy: -35, rx: 3, ry: 1.4 }, ramp: pal.wood, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
  add({ name: 'Wind tail', type: 'path', pts: [[3.6, -33], [6.4, -33], [7.4, -20], [5, -21.4], [2.6, -20]], sharp: [0, 1, 2, 4], ramp: pal.paper, tone: 0.3, shade: 0.4, rim: 0.4, texture: 'folds', seed: sd(r), cast: 0.3 });
  if (season === 'winter') {
    snowOn(add, r, [[-17, -62.4], [0, -62.6], [12, -62.4]], { th: 2, ramp: pal.snow, drips: 1 });
    snowMound(add, r, -15, 14, pal.snow, 2.2);
  } else footTuft(add, r, -15, 10, 7, pal.grass, { tone: 0.75 });
  data.contact = { w: 14, a: 0.26 };
  return finish(data, { season, moves: { kind: 'pendulum', pivot: [4, -58.6], len: 14, period: 1.4, parts: ['Crossbar', 'Chime tube', 'String', 'Clapper', 'Wind tail', 'Node'] }, tags: ['sound', 'wind'] });
}
// A raked gravel bed: pale gravel in a stone kerb, raked lines curving round two mossy stones.
function gravelBed(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Raked gravel bed', { cat: 'Garden things', main: pal.gravel ?? 'sand', accent: pal.stone });
  const bed = add({ name: 'Gravel', type: 'path', pts: oval(0, -2.4, 40, 6, 24), ramp: season === 'winter' ? pal.snow : pal.gravel ?? 'sand', tone: 0.35, shade: 0.4, rim: 0.4, texture: 'speckle', seed: sd(r) });
  for (let k = 1; k <= 3; k++) add({ name: 'Raked line', type: 'line', pts: loop(-12, -2.8, 6 + k * 3.6, 1.4 + k * 0.7, 18), ramp: season === 'winter' ? pal.snow : pal.gravel ?? 'sand', tone: 1.6, w: 0.7, clip: bed.id });
  for (let k = 0; k < 3; k++) add({ name: 'Raked line', type: 'line', pts: [[2, -6.6 + k * 2.6], [16, -6.4 + k * 2.6 + sin(k) * 0.4], [38, -6.6 + k * 2.6]], ramp: season === 'winter' ? pal.snow : pal.gravel ?? 'sand', tone: 1.6, w: 0.7, clip: bed.id });
  add({ name: 'Kerb', type: 'line', pts: loop(0, -2.4, 40.6, 6.4, 26), ramp: pal.stone, tone: 1.2, w: 1.6 });
  const s1 = add({ name: 'Stone', type: 'path', pts: lumpPts(r, -12, -7, 7.6, 6.4, 0.08, 14, -1), ramp: pal.stone, tone: 0.95, shade: 0.65, rim: 0.5, gloss: 0.12, texture: 'speckle', seed: sd(r), cast: 0.4 });
  add({ name: 'Lit face', type: 'path', pts: [[-19, -8], [-15, -13], [-10, -13], [-13, -8]], ramp: pal.stone, tone: 0.25, shade: 0.2, alpha: 0.55, outline: false, blur: 0.5, clip: s1.id });
  add({ name: 'Small stone', type: 'path', pts: lumpPts(r, 22, -4.6, 4.4, 3.6, 0.08, 12, -1), ramp: pal.stone, tone: 0.85, shade: 0.6, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.4 });
  if (season === 'winter') snowOn(add, r, [[-19, -10], [-12, -13.8], [-5, -10]], { th: 2.4, ramp: pal.snow, drips: 0 });
  else add({ name: 'Moss', type: 'path', pts: [[-19, -9], [-14, -13.2], [-8, -12.8], [-11, -10], [-16, -7.6]], ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
  data.contact = { w: 84, a: 0.12 };
  return finish(data, { season, tags: ['calm', 'garden'] });
}
// A low tea table with two floor cushions: a teapot, two cups, a dish of sweets.
function teaTable(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Tea table', { cat: 'Picnic things', main: pal.wood, accent: pal.cloth });
  for (const x of [-28, 28]) {
    add({ name: 'Floor cushion', type: 'path', pts: lumpPts(r, x, -3, 11, 3.2, 0.04, 14, 0.4), ramp: pal.cloth, tone: 0.8, shade: 0.55, rim: 0.45, texture: 'folds', seed: sd(r) });
    add({ name: 'Cushion tuft', type: 'ellipse', e: { cx: x, cy: -4.4, rx: 1.4, ry: 0.9 }, ramp: pal.cloth, tone: 2, shade: 0.3, outline: false });
  }
  for (const x of [-15, 15]) add({ name: 'Table leg', type: 'path', pts: rrect(x - 2, -9, x + 2, 0, 0.8), soft: false, ramp: pal.wood, tone: 1.2, shade: 0.5, rim: 0.4 });
  add({ name: 'Table top', type: 'path', pts: rrect(-19, -12, 19, -8.6, 1.2), soft: false, ramp: pal.wood, tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.25, texture: 'grain', seed: sd(r), cast: 0.35 });
  add({ name: 'Teapot', type: 'path', pts: lumpPts(r, -6, -15.6, 4.4, 3.4, 0.03, 14), ramp: pal.pot ?? 'slate', tone: 0.9, shade: 0.55, rim: 0.45, gloss: 0.5, cast: 0.4 });
  add({ name: 'Spout', type: 'path', pts: ribbonOf(spine(-2, -15.6, 4.4, -30, 0, 2), 1.5, 1.1), ramp: pal.pot ?? 'slate', tone: 1, shade: 0.4, rim: 0.4 });
  add({ name: 'Handle', type: 'line', pts: [[-9, -18], [-6, -21], [-3, -18]], ramp: pal.bamboo, tone: 1, w: 1.2 });
  for (const x of [4, 10]) add({ name: 'Cup', type: 'path', pts: [[x - 1.8, -12.2], [x - 2.2, -15], [x + 2.2, -15], [x + 1.8, -12.2]], sharp: [0, 1, 2, 3], ramp: 'cream', tone: 0.4, shade: 0.45, rim: 0.4, gloss: 0.4, cast: 0.35 });
  add({ name: 'Sweets dish', type: 'ellipse', e: { cx: 15, cy: -12.6, rx: 3.4, ry: 1 }, ramp: 'cream', tone: 0.5, shade: 0.3, rim: 0.4 });
  for (const [x, c] of [[14, 'rose'], [16.4, 'bamboo_light']]) add({ name: 'Sweet', type: 'ellipse', e: { cx: x, cy: -13.6, rx: 1.4, ry: 1.2 }, ramp: c, tone: 0.6, shade: 0.4, gloss: 0.5, rim: 0.3 });
  if (season === 'winter') snowOn(add, r, [[-19, -12.2], [0, -12.6], [19, -12.2]], { th: 1.6, ramp: pal.snow, drips: 1 });
  data.contact = { w: 84, a: 0.2 };
  return finish(data, { season, tags: ['sit', 'tea', 'gathering'] });
}
// A carrying basket of bamboo shoots.
function shootBasket(seed, { pal, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Basket of shoots', { cat: 'Picnic things', main: pal.bamboo, accent: pal.dry });
  for (const [x, h] of [[-5, 12], [1, 15], [7, 11]]) add({ name: 'Shoot', type: 'path', pts: [[x - 3, -10], [x - 1.4, -10 - h * 0.6], [x, -10 - h], [x + 1.4, -10 - h * 0.6], [x + 3, -10]], sharp: [2], ramp: pal.dry, tone: 0.75, shade: 0.55, rim: 0.5, texture: 'stripes', seed: sd(r), cast: 0.35 });
  add({ name: 'Basket', type: 'path', pts: [[-11, -11], [-9.6, -1.4], [-8, 0], [8, 0], [9.6, -1.4], [11, -11]], sharp: [0, 5], ramp: pal.dry, tone: 0.9, shade: 0.6, rim: 0.45, texture: 'weave', seed: sd(r), cast: 0.4 });
  add({ name: 'Rim', type: 'path', pts: rrect(-11.6, -12.4, 11.6, -10, 1), soft: false, ramp: pal.dry, tone: 0.6, shade: 0.4, rim: 0.45, cast: 0.3 });
  add({ name: 'Strap', type: 'line', pts: [[-11, -9], [-14, -4], [-12.6, 2]], ramp: pal.rope, tone: 1.4, w: 1.4 });
  add({ name: 'Leaf', type: 'path', pts: leafPts(3, -24, 8, 2.2, -60), sharp: [0, 4], ramp: pal.fresh, tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.25 });
  footTuft(add, r, 12, 8, 6, pal.grass, { tone: 0.75 });
  add({ name: 'Spare shoot', type: 'path', pts: [[-16, 0], [-19, -2.6], [-23, -3.4], [-19.6, -0.4]], sharp: [2], ramp: pal.dry, tone: 0.8, shade: 0.5, rim: 0.45, texture: 'stripes', seed: sd(r), cast: 0.3 });
  add({ name: 'Pebble', type: 'path', pts: lumpPts(r, 16, -1.2, 2.4, 1.6, 0.06, 10, 0), ramp: pal.stone, tone: 0.8, shade: 0.5, rim: 0.4, gloss: 0.2, cast: 0.3 });
  data.contact = { w: 26, a: 0.3 };
  return finish(data, { tags: ['gather', 'carry'] });
}

const fam = (id, name, cat, draft) => ({ id, name, cat, draft });
export const FAMILIES = [
  fam('clump', 'Bamboo clump', 'bamboo', (s, o = {}) => bambooClump(s, { pal: P, name: 'Bamboo clump', ...o })),
  fam('tallclump', 'Tall bamboo', 'bamboo', (s, o = {}) => bambooClump(s, { pal: P, name: 'Tall bamboo', n: 6, ...o })),
  fam('shoots', 'Bamboo shoots', 'bamboo', (s, o = {}) => shoots(s, { pal: P, name: 'Bamboo shoots', ...o })),
  fam('maple', 'Grove maple', 'trees', (s, o = {}) => tree(s, { shape: 'wide', pal: { ...P, leaf: 'bamboo_leaf', fresh: 'bamboo_light', deep: 'bamboo_deep', autumn: 'bamboo_maple', autumn2: 'bamboo_autumn', bloom: 'rose' }, name: 'Grove maple', h: 84, ...o })),
  fam('pine', 'Garden pine', 'trees', (s, o = {}) => pine(s, { pal: { ...P, pine: 'bamboo_leaf' }, name: 'Garden pine', tiers: 4, ...o })),
  fam('fern', 'Fern', 'ferns', (s, o = {}) => fern(s, { pal: P, name: 'Shade fern', ...o })),
  fam('grass', 'Grove grass', 'grasses', (s, o = {}) => grass(s, { pal: { ...P, grass: 'bamboo_stalk' }, extra: 'seeds', name: 'Grove grass', ...o })),
  fam('irises', 'Irises', 'flowers', (s, o = {}) => flowers(s, { kind: 'tulip', pal: { ...P, leaf: 'bamboo_deep' }, petal: 'indigo', name: 'Irises', ...o })),
  fam('mossrock', 'Mossy stone', 'rocks', (s, o = {}) => rock(s, { kind: 'boulder', pal: P, name: 'Mossy stone', ...o })),
  fam('stepping', 'Stepping stones', 'rocks', (s, o = {}) => rock(s, { kind: 'stepping', pal: P, name: 'Stepping stones', w: 54, ...o })),
  fam('gravel', 'Raked gravel bed', 'garden things', (s, o = {}) => gravelBed(s, { pal: { ...P, gravel: 'sand' }, name: 'Raked gravel bed', ...o })),
  fam('spout', 'Bamboo water spout', 'water', (s, o = {}) => waterSpout(s, { pal: P, name: 'Bamboo water spout', ...o })),
  fam('basin', 'Stone water basin', 'water', (s, o = {}) => waterBasin(s, { pal: P, name: 'Stone water basin', ...o })),
  fam('lotus', 'Lotus pond', 'water plants', (s, o = {}) => lilies(s, { pal: { ...P, bloom: 'rose', lily: 'bamboo_leaf' }, name: 'Lotus pond', ...o })),
  fam('fence', 'Bamboo fence', 'fences', (s, o = {}) => fence(s, { pal: P, style: 'bamboo', name: 'Bamboo fence', ...o })),
  fam('board', 'Notice board', 'signs', (s, o = {}) => sign(s, { pal: { ...P, roof: 'bamboo_deep', note: 'cream' }, style: 'board', name: 'Grove notice board', ...o })),
  fam('bench', 'Bamboo bench', 'benches', (s, o = {}) => bambooBench(s, { pal: P, name: 'Bamboo bench', ...o })),
  fam('bridge', 'Plank bridge', 'bridges', (s, o = {}) => bridge(s, { pal: { ...P, paint: 'bamboo_wood' }, name: 'Plank bridge', ...o })),
  fam('stonelantern', 'Stone lantern', 'lamps', (s, o = {}) => lamp(s, { pal: P, style: 'stone', name: 'Stone lantern', light: WARM, ...o })),
  fam('paperlamp', 'Paper floor lamp', 'lamps', (s, o = {}) => paperLamp(s, { pal: P, name: 'Paper floor lamp', ...o })),
  fam('lantern', 'Hanging lantern', 'lamps', (s, o = {}) => crookLantern(s, { pal: { ...P, wood: 'bamboo_stalk', paper: 'cream', tassel: 'bamboo_maple' }, name: 'Bamboo crook lantern', light: WARM, ...o })),
  fam('chimes', 'Bamboo wind chimes', 'garden things', (s, o = {}) => windChimes(s, { pal: P, name: 'Bamboo wind chimes', ...o })),
  fam('teatable', 'Tea table', 'picnic things', (s, o = {}) => teaTable(s, { pal: { ...P, cloth: 'indigo', pot: 'slate' }, name: 'Tea table', ...o })),
  fam('basket', 'Basket of shoots', 'picnic things', (s, o = {}) => shootBasket(s, { pal: P, name: 'Basket of shoots', ...o })),
  fam('frog', 'Stone frog', 'statues', (s, o = {}) => statue(s, { pal: { ...P, bloom: null }, animal: 'frog', name: 'Mossy stone frog', ...o })),
];

export const SAVED = [
  ['clump', 1, ['all', 'spring', 'summer', 'autumn', 'winter'], ['sway', 'hide']],
  ['clump', 4, ['all', 'winter'], ['sway', 'hide']],
  ['tallclump', 2, ['all', 'spring', 'autumn', 'winter'], ['sway', 'wall']],
  ['shoots', 1, ['all', 'winter'], ['gather', 'spring']],
  ['maple', 3, ['all', 'spring', 'autumn', 'winter'], ['shade']],
  ['pine', 2, ['all', 'winter'], ['evergreen']],
  ['fern', 1, ['all', 'autumn', 'winter'], ['bend']],
  ['grass', 3, ['all', 'autumn', 'winter'], ['bend']],
  ['irises', 2, ['all'], ['water edge']],
  ['mossrock', 1, ['all', 'winter'], ['sit']],
  ['stepping', 3, ['all', 'winter'], ['path']],
  ['gravel', 1, ['all', 'winter'], ['calm']],
  ['spout', 1, ['all', 'winter'], ['water', 'sound']],
  ['basin', 1, ['all', 'winter'], ['water', 'drink']],
  ['lotus', 3, ['all', 'autumn'], ['pond']],
  ['fence', 1, ['all', 'winter'], ['fence']],
  ['board', 1, ['all'], ['read', 'quests']],
  ['bench', 1, ['all', 'autumn', 'winter'], ['sit', 'rest']],
  ['bridge', 3, ['all', 'winter'], ['stream']],
  ['stonelantern', 2, ['all', 'winter'], ['light'], true],
  ['paperlamp', 1, ['all', 'winter'], ['light'], true],
  ['lantern', 2, ['all'], ['light'], true],
  ['chimes', 1, ['all', 'winter'], ['sound', 'wind']],
  ['teatable', 1, ['all', 'winter'], ['tea', 'rest']],
  ['basket', 1, ['all'], ['gather']],
  ['frog', 2, ['all', 'winter'], ['garden']],
];

// ---------- backgrounds ----------
// A wall of bamboo: stalks across the tile at a depth, their nodes, leaf sprays at their tops (a layer's own).
function bambooWall(seed, { w = 640, n = 18, h = 300, ramp, leafRamp, tone = 1, alpha, sprays = 1 }) {
  const r = seeded(seed);
  const shapes = [];
  const add = (s) => {
    const o = { id: `s${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = o.pts.map(([x, y]) => [round(x * 10) / 10, round(y * 10) / 10]);
    shapes.push(o);
    return o;
  };
  for (let k = 0; k < n; k++) {
    const x = ((k + r.range(0.1, 0.9)) / n) * w;
    const sw = r.range(6, 10) * (h / 300);
    const lean = r.range(-10, 10);
    for (const xx of [x, ...(x - 20 < 0 ? [x + w] : []), ...(x + 20 > w ? [x - w] : [])]) {
      const s = add({ name: 'Stalk', type: 'path', pts: [[xx - sw / 2, 8], [xx - sw / 2 + lean, -h], [xx + sw / 2 + lean, -h], [xx + sw / 2, 8]], soft: false, ramp, tone: tone + r.range(-0.15, 0.2), shade: 0.5, rim: 0.45, gloss: 0.2, alpha });
      for (let j = 1; j < 6; j++) add({ name: 'Node', type: 'line', pts: [[xx - sw / 2 + lean * (j / 6), -h * (j / 6)], [xx + sw / 2 + lean * (j / 6), -h * (j / 6) - 0.6]], ramp, tone: tone + 1.4, w: 1.2, alpha, clip: s.id });
      for (let j = 0; j < sprays; j++) {
        const u = r.range(0.45, 0.95);
        const bx = xx + lean * u;
        const by = -h * u;
        const dir = r() < 0.5 ? -150 : -30;
        for (let q = 0; q < 3; q++) add({ name: 'Leaf', type: 'path', pts: leafPts(bx, by, r.range(14, 20) * (h / 300), 3 * (h / 300), dir + (q - 1) * 24 + 30, 0.4), sharp: [0, 4], ramp: leafRamp, tone: tone + (q % 2) * 0.2, shade: 0.4, rim: 0.4, alpha });
      }
    }
  }
  return shapes;
}
const SKY = skies({
  dawn: ['#8a96c4', '#e8c0c0', '#fff0d0'],
  day: ['#9ad0e8', '#d0ecdc', '#f8fbe8'],
  golden: ['#a0b8d0', '#f0d0a0', '#fff0c0'],
  dusk: ['#5a5a96', '#c890a8', '#f8c0a0'],
  night: ['#1a2248', '#2e3a6e', '#56629a'],
});
const SEASONS = {
  spring: { swap: { bamboo_deep: 'bamboo_light' } },
  autumn: { swap: { bamboo_deep: 'bamboo_gold', bamboo_leaf: 'bamboo_maple' } },
  winter: { swap: { bamboo_deep: 'bamboo_snow', bamboo_leaf: 'bamboo_snow', bamboo_stalk: 'bamboo_snow' } },
};
const W = 640;
export const BACKGROUNDS = [
  () => bgSet({
    id: 'tall_bamboo', name: 'Tall bamboo', theme: THEME, tags: ['bamboo', 'striped light', 'calm'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'far_bamboo', depth: 0.2, scroll: 0.25, y: 300, w: W, haze: 0.5, shapes: bambooWall(131, { w: W, n: 22, h: 300, ramp: 'bamboo_stalk', leafRamp: 'bamboo_deep', tone: 1.3, sprays: 1 }) },
      { id: 'mid_bamboo', depth: 0.45, scroll: 0.45, y: 330, w: W, haze: 0.22, shapes: bambooWall(132, { w: W, n: 12, h: 340, ramp: 'bamboo_stalk', leafRamp: 'bamboo_deep', tone: 1.05, sprays: 2 }) },
      { id: 'near_bamboo', depth: 0.7, scroll: 0.7, y: 350, w: W, haze: 0.04, shapes: bambooWall(133, { w: W, n: 5, h: 380, ramp: 'bamboo_stalk', leafRamp: 'bamboo_leaf', tone: 0.85, sprays: 2 }) },
      { id: 'floor', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(134, { w: W, h: 18, ramp: 'bamboo_deep', tone: 1.1, flowers: 6, flowerRamps: ['bamboo_light', 'cream'] }) },
    ],
    fog: [{ between: ['far_bamboo', 'mid_bamboo'], y: 250, h: 60, colour: '#f4faea', alpha: 0.4 }, { between: ['mid_bamboo', 'near_bamboo'], y: 320, h: 30, colour: '#f4faea', alpha: 0.24 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.3, y: 360, w: W, shapes: frame(135, { w: W, ramp: 'bamboo_shade', kind: 'leaves', hang: true }) }],
  }),
  () => bgSet({
    id: 'grove_path', name: 'Grove path', theme: THEME, tags: ['path', 'hills', 'bamboo'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.1, y: 190, w: W, haze: 0.12, shapes: clouds(141, { w: W, n: 3, y: -110, size: 1.1 }) },
      { id: 'mountains', depth: 0.15, scroll: 0.2, y: 240, w: W, haze: 0.55, shapes: mountains(142, { w: W, base: 22, amp: 54, ramp: 'bamboo_leaf', tone: 1.4, snowRamp: 'cream' }) },
      { id: 'far_hills', depth: 0.3, scroll: 0.35, y: 270, w: W, haze: 0.3, shapes: hills(143, { w: W, base: 24, amp: 14, ramp: 'bamboo_deep', tone: 1.4, K: 3, trees: 10, treeRamp: 'bamboo_leaf', treeTone: 1.3, look: 'pine' }) },
      { id: 'bamboo', depth: 0.6, scroll: 0.6, y: 330, w: W, haze: 0.06, shapes: bambooWall(144, { w: W, n: 8, h: 200, ramp: 'bamboo_stalk', leafRamp: 'bamboo_deep', tone: 0.95, sprays: 2 }) },
      { id: 'path', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(145, { w: W, h: 22, ramp: 'bamboo_stalk', tone: 1.1, flowers: 8, flowerRamps: ['bamboo_light', 'rose'] }) },
    ],
    fog: [{ between: ['mountains', 'far_hills'], y: 248, h: 26, colour: '#f6faee', alpha: 0.42 }, { between: ['far_hills', 'bamboo'], y: 286, h: 26, colour: '#f6faee', alpha: 0.3 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(146, { w: W, ramp: 'bamboo_shade', kind: 'grass', hang: false }) }],
  }),
  () => bgSet({
    id: 'misty_slopes', name: 'Misty bamboo slopes', theme: THEME, tags: ['mist', 'slopes', 'terraces'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'far_slope', depth: 0.2, scroll: 0.25, y: 250, w: W, haze: 0.5, shapes: hills(151, { w: W, base: 40, amp: 30, ramp: 'bamboo_leaf', tone: 1.5, K: 2, trees: 14, treeRamp: 'bamboo_deep', treeTone: 1.5, look: 'pine' }) },
      { id: 'mid_slope', depth: 0.42, scroll: 0.42, y: 288, w: W, haze: 0.3, shapes: hills(152, { w: W, base: 30, amp: 22, ramp: 'bamboo_deep', tone: 1.4, K: 3, trees: 12, treeRamp: 'bamboo_stalk', treeTone: 1.2, look: 'pine' }) },
      { id: 'bamboo', depth: 0.68, scroll: 0.68, y: 346, w: W, haze: 0.05, shapes: bambooWall(153, { w: W, n: 6, h: 260, ramp: 'bamboo_stalk', leafRamp: 'bamboo_deep', tone: 0.9, sprays: 2 }) },
      { id: 'floor', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(154, { w: W, h: 16, ramp: 'bamboo_deep', tone: 1.1, flowers: 6, flowerRamps: ['cream', 'bamboo_light'] }) },
    ],
    fog: [{ between: ['far_slope', 'mid_slope'], y: 262, h: 34, colour: '#f2f8f0', alpha: 0.5 }, { between: ['mid_slope', 'bamboo'], y: 300, h: 30, colour: '#f2f8f0', alpha: 0.4 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.3, y: 360, w: W, shapes: frame(155, { w: W, ramp: 'bamboo_shade', kind: 'leaves', hang: true }) }],
    glows: glowPoints(156, { w: W, n: 10, y0: 240, y1: 330, c: '#fff6c0', r: 9 }),
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('bamboo_leaf_drift', 'Bamboo leaves drifting', { ...T, dur: 5, loop: true, cat: 'ambient', element: 'wind', size: 'big', tags: ['leaves', 'wind'], layers: [
    ...loopDrift('petals', { name: 'Leaves', color: '#8fcf6a', core: '#e8f4c8', n: 8, s: 4.6, spread: 110, fall: 40, sway: 20, swayHz: 0.5, dur: 5, y: -80, seed: 3, spin: 1.2 }),
    ...loopDrift('petals', { name: 'Gold leaves', color: '#e8c870', core: '#fff4d0', n: 4, s: 4, spread: 100, fall: 34, sway: 16, swayHz: 0.6, dur: 5, y: -76, seed: 7, spin: 1.5 }),
  ] }),
  fx('bamboo_light_shafts', 'Striped light', { ...T, dur: 6, loop: true, cat: 'ambient', element: 'holy', size: 'big', tags: ['light', 'calm'], layers: [
    glow({ name: 'Shaft', x: -26, y: -70, squash: 3.4, s0: 16, s1: 18, a0: 0.24, a1: 0.16, color: '#f4f8c8', core: '#ffffff', t1: 6 }),
    glow({ name: 'Shaft', x: 18, y: -66, squash: 3.6, s0: 12, s1: 14, a0: 0.2, a1: 0.14, color: '#f4f8c8', core: '#ffffff', t1: 6 }),
    ...loopDrift('motes', { name: 'Motes in the light', color: '#f8f4c8', core: '#ffffff', n: 8, s: 3, spread: 50, rise: 20, sway: 5, swayHz: 0.3, dur: 6, y: -40, seed: 5, a0: 0.8, a1: 0.5 }),
  ] }),
  fx('bamboo_mist', 'Grove mist', { ...T, dur: 8, loop: true, cat: 'weather', element: 'water', size: 'big', tags: ['mist', 'calm'], layers: [
    glow({ name: 'Mist bank', y: -8, squash: 0.26, s0: 74, s1: 82, a0: 0.22, a1: 0.16, color: '#eef6ec', core: '#ffffff', t1: 8, add: false }),
    ...loopDrift('motes', { name: 'Mist wisps', color: '#f0f8f0', core: '#ffffff', n: 6, s: 16, spread: 100, rise: 4, sway: 14, swayHz: 0.2, dur: 8, y: -10, seed: 9, squash: 0.4, a0: 0.42, a1: 0.28 }),
  ] }),
  fx('bamboo_chime', 'Chime ring', { ...T, dur: 1, cat: 'feedback', element: 'wind', size: 'hit', tags: ['sound', 'calm'], layers: [
    ring({ t0: 0, t1: 0.7, y: -30, s0: 4, s1: 26, a0: 0.8, a1: 0, thick: 3, color: '#d8f0c0', core: '#ffffff' }),
    ring({ name: 'Second ring', t0: 0.2, t1: 0.95, y: -30, s0: 4, s1: 22, a0: 0.6, a1: 0, thick: 2.4, color: '#d8f0c0', core: '#ffffff' }),
    sparkles({ t0: 0.05, t1: 1, y: -30, n: 5, s0: 3, s1: 2, a0: 1, a1: 0.2, spread0: 4, spread1: 22, rise: 8, color: '#f4fbe0', core: '#ffffff', seed: 21 }),
  ] }),
  fx('bamboo_wind_slash', 'Bamboo wind cut', { ...T, dur: 0.6, cat: 'slash', element: 'wind', size: 'hit', tags: ['attack', 'wind'], layers: [
    { name: 'Slash', kind: 'smear', t0: 0, t1: 0.3, y: -24, s0: 22, s1: 28, a0: 1, a1: 0, from: -70, to: 64, thick: 7, color: '#bfe8a0', core: '#ffffff' },
    drift('petals', { name: 'Cut leaves', color: '#8fcf6a', core: '#e8f4c8', n: 7, s: 4, spread: 34, fall: 18, sway: 6, dur: 0.6, t0: 0.05, y: -24, seed: 31, stagger: 0.15, a0: 1, a1: 0.7, spin: 2 }),
    star({ t0: 0.08, t1: 0.3, x: 20, y: -30, n: 4, s0: 4, s1: 14, a0: 1, a1: 0, color: '#e8f8d0' }),
  ] }),
  fx('bamboo_calm_heal', 'Calm breath', { ...T, dur: 1.4, cat: 'heal', element: 'nature', size: 'hit', tags: ['heal', 'calm'], layers: [
    glow({ name: 'Soft glow', t0: 0, t1: 1.2, y: -20, s0: 8, s1: 26, a0: 0.6, a1: 0, color: '#d8f0b8', core: '#ffffff' }),
    drift('petals', { name: 'Rising leaves', color: '#a8dc80', core: '#f0f8e0', n: 7, s: 3.6, spread: 22, rise: 40, sway: 6, dur: 1.4, y: -4, seed: 41, stagger: 0.3, a0: 1, a1: 0.5, spin: 1 }),
    ring({ t0: 0.05, t1: 0.8, y: 0, squash: 0.35, s0: 6, s1: 30, a0: 0.8, a1: 0, thick: 4, color: '#bfe8a0', core: '#ffffff' }),
  ] }),
];
