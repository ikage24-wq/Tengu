// Red canyon and mesa (docs/library.md, pack 2 "Dry, hot and high"): tall, layered, dusty. The theme's generators:
// its prop families (each `draft(seed, { season, time })` a whole library prop, pure and seeded, never
// Math.random), its background sets and its effects; drawn with the pack's kit (../desert/kit.js, scenery.js).
// Every era at once: an old mine and a movie-set saloon front, a scenic lookout's coin binoculars, a dome tent, a
// dune buggy and a cartoon rocket.
import { family, wobble, strata, shadeSide, rect, rrect, arc, sym, tube, smoothLine, sagLine, turn, flame, glowAt, LIT, rock, pot, barrel, crate, sack, post, hangLantern, awning, tuft, cushion, snowCap, starPts, arrowPts, wheel, sparklePts, lumpPts, unionPts, leafPts, DEG } from '../desert/kit.js';
import { VIEW, layerBench, lineOf, bodyUnder, edgeLine, cloudBand, duneLayer, mesaLayer, mountainLayer, hillLayer, alongTop, coneSil, bgSet, bgFamily, fxOf } from '../desert/scenery.js';
import { flower, seeded } from '../../../render/roompieces/nature.js';

export const THEME = 'canyon';
export const PALETTE = {
  canyon_rock: ['#e6d1bd', '#d9a07e', '#d0643a', '#8c3227', '#3b1719'],
  canyon_peach: ['#f7eee4', '#efccaf', '#e99567', '#d34727', '#752624'],
  canyon_umber: ['#cfbba1', '#bd8e66', '#9b5e3b', '#5a3025', '#361d1c'],
  canyon_sage: ['#d9dfd0', '#b2c49e', '#86ab6b', '#537847', '#283826'],
  canyon_wood: ['#e4e3df', '#c4bcb3', '#a49486', '#77645c', '#43322f'],
  canyon_sky: ['#e5f2f6', '#b3d8ea', '#70b1e1', '#326fc8', '#2a3a6f'],
  canyon_turq: ['#afdace', '#74c9bb', '#3cb4ac', '#296970', '#1b2f37'],
  canyon_bone: ['#faf9f5', '#efebdc', '#e3d4b5', '#c49a73', '#79513f'],
  canyon_deep: ['#c6a9bb', '#ac769e', '#894d7f', '#502f50', '#2e2131'],
};
const ROCK = 'canyon_rock';
const PEACH = 'canyon_peach';
const UMBER = 'canyon_umber';
const SAGE = 'canyon_sage';
const WOOD = 'canyon_wood';
const SKY = 'canyon_sky';
const TURQ = 'canyon_turq';
const BONE = 'canyon_bone';
const DEEP = 'canyon_deep';
const F = (id, name, cat, tags, draw, base = {}) => family(THEME, id, name, cat, tags, draw, { main: base.main ?? ROCK, accent: base.accent ?? PEACH, ...base });

function dust(add, r, x, w, h = 3.5, name = 'Red dust') {
  const pts = [[x - w / 2, 0.6]];
  for (let i = 1; i < 6; i++) pts.push([x - w / 2 + (i / 6) * w, -h * Math.sin((i / 6) * Math.PI) * r.range(0.8, 1.15)]);
  pts.push([x + w / 2, 0.6]);
  return add({ name, type: 'path', pts, sharp: [0, pts.length - 1], ramp: PEACH, tone: 1.6, shade: 0.45, rim: 0.5 });
}
const pebble = (add, r, x, ramp = ROCK) => {
  const w = r.range(4.5, 7);
  add({ name: 'Pebble', type: 'path', pts: lumpPts(r, x, -w * 0.3, w / 2, w * 0.32, 0.08, 9, 0), ramp, tone: r.range(1.2, 1.7), shade: 0.5, rim: 0.4, gloss: 0.15 });
};
const sageTuft = (add, r, x, y = 0, h = 9) => tuft(add, r, { x, y, h, n: 5, ramp: SAGE, tone: 1.4, spread: 40, w: 1.4 });
const snowy = (season) => season === 'winter';

// ---------- rocks and formations ----------
const tower = F('rock_tower', 'Rock tower', 'Rocks and formations', ['rock', 'formation', 'tall', 'layered'], ({ r, rv, add, season }) => {
  const kind = r.pick(['butte', 'pillar', 'twin']);
  const one = (x, H, W, flatTop) => {
    const steps = r.int(4, 6);
    const foot = -H * 0.2;
    const left = [];
    const right = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = foot + 4 - (H + foot + 4) * t;
      let half = (W / 2) * (1 - t * (flatTop ? 0.08 : 0.55));
      if (i > 0 && i < steps) half += i % 2 ? 1.8 : -0.8;
      left.push([x - half + r.range(-0.5, 0.5), y]);
      right.push([x + half + r.range(-0.5, 0.5), y]);
    }
    const pts = [...left, ...(flatTop ? [] : [[x, -H - 5]]), ...right.reverse()];
    const s = add({ name: flatTop ? 'Butte' : 'Pillar', type: 'path', pts, sharp: [0, pts.length - 1, ...(flatTop ? [steps, steps + 1] : [])], ramp: ROCK, tone: 1.45, shade: 0.65, rim: 0.45, texture: 'speckle', seed: r.int(1, 99) });
    strata(add, r, s.id, { x0: x - W, x1: x + W, y0: -H, y1: foot, n: steps, ramp: ROCK, ramp2: PEACH, tone: 1.7, wave: 1 });
    if (flatTop) add({ name: 'Caprock', type: 'path', soft: false, pts: rect(x - W, -H - 2, x + W, -H + 5), ramp: UMBER, tone: 1.5, shade: 0.3, outline: false, clip: s.id });
    shadeSide(add, s.id, { cx: x + W * 0.48, cy: -H * 0.55, rx: W * 0.3, ry: H * 0.6, ramp: ROCK, tone: 2.9, alpha: 0.45 });
    add({ name: 'Lit edge', type: 'line', pts: left.slice(1, -1).map(([px, py]) => [px + 2, py]), color: 'rgba(255,240,220,0.4)', w: 1.8, taper: true, clip: s.id });
    for (let k = 0; k < 2; k++) {
      const cx = x + r.range(-W * 0.25, W * 0.25);
      add({ name: 'Crack', type: 'line', pts: [[cx, -H * r.range(0.45, 0.85)], [cx + r.range(-2, 2), -H * 0.3 + r.range(-4, 4)]], ramp: ROCK, tone: 3.2, w: 0.9, taper: true, clip: s.id });
    }
    // (the scree slope at its foot, in front)
    const tw = W * 0.95;
    add({ name: 'Scree slope', type: 'path', pts: [[x - tw, 0.6], [x - tw * 0.72, -H * 0.1], [x - tw * 0.5, foot], [x + tw * 0.5, foot - 1], [x + tw * 0.74, -H * 0.1], [x + tw, 0.6]], sharp: [0, 5], ramp: PEACH, tone: 1.65, shade: 0.55, rim: 0.5, texture: 'speckle', seed: r.int(1, 99), cast: 0.35 });
    if (snowy(season)) snowCap(add, rv, flatTop ? rect(x - W / 2 - 1, -H - 1, x + W / 2 + 1, -H + 3) : pts, { thick: 3, ramp: BONE, drips: 2 });
    return s;
  };
  if (kind === 'twin') {
    one(-12, r.range(56, 66), 20, false);
    one(12, r.range(70, 82), 22, r.chance(0.5));
  } else one(0, kind === 'butte' ? r.range(52, 62) : r.range(72, 86), kind === 'butte' ? r.range(38, 46) : r.range(22, 28), kind === 'butte');
  dust(add, r, 0, 56, 5);
  pebble(add, r, r.range(-30, -24));
  pebble(add, r, r.range(24, 30));
  sageTuft(add, r, r.pick([-1, 1]) * r.range(20, 26));
  return { contact: { w: 56, a: 0.32 }, name: { butte: 'Butte', pillar: 'Rock pillar', twin: 'Twin spires' }[kind], hint: 'a tall red rock tower banded in layers; snow on its top in winter', tags: season === 'winter' ? ['snow'] : [] };
}, { seasons: ['winter'], main: ROCK, accent: PEACH });

const redBoulder = F('red_boulder', 'Red boulder', 'Rocks and formations', ['rock', 'boulder'], ({ r, rv, add, season }) => {
  const n = r.pick([1, 2, 3]);
  const sizes = [[40, 30], [26, 18], [18, 12]];
  const xs = n === 1 ? [0] : n === 2 ? [-8, 16] : [-12, 12, 26];
  const tops = [];
  xs.forEach((x, i) => {
    const [w, h] = sizes[i];
    const s = rock(add, r, { x, w: w * r.range(0.9, 1.1), h: h * r.range(0.9, 1.1), ramp: i % 2 ? UMBER : ROCK, ramp2: PEACH, tone: 1.4, bands: i ? 2 : 3, cracks: 1, wob: 0.12 });
    if (i === 0 && r.chance(0.6)) add({ name: 'Lichen', type: 'path', pts: lumpPts(r, x - w * 0.2, -h * 0.75, w * 0.14, h * 0.08, 0.2, 9), ramp: TURQ, tone: 1, shade: 0.3, outline: false, clip: s.id, alpha: 0.8 });
    tops.push(s.pts);
  });
  if (snowy(season)) for (const pts of tops) snowCap(add, rv, pts, { thick: 2.6, ramp: BONE, drips: 1 });
  dust(add, r, 6, n * 22 + 18, 3.5);
  sageTuft(add, r, -n * 12 - 6);
  return { contact: { w: n * 22 + 20, a: 0.3 }, name: n === 1 ? 'Red boulder' : 'Red boulders', hint: 'red sandstone boulders, banded and cracked', tags: season === 'winter' ? ['snow'] : [] };
}, { seasons: ['winter'], main: ROCK, accent: UMBER });

const ledge = F('ledge', 'Rock ledge', 'Ground', ['ground', 'rock', 'platform', 'ledge'], ({ r, rv, add, season }) => {
  const W = r.range(80, 104);
  const H = r.range(22, 30);
  const raw = [[-W / 2, 0], [-W / 2 - 3, -H * 0.45], [-W / 2 + 1, -H * 0.8], [-W / 2 + 6, -H], [W / 2 - 4, -H - 1], [W / 2 + 4, -H * 0.85], [W / 2 + 1, -H * 0.4], [W / 2 - 3, 0]];
  const pts = wobble(r, raw, 0.8);
  const s = add({ name: 'Ledge', type: 'path', pts, sharp: [0, 7, 3, 4], ramp: ROCK, tone: 1.45, shade: 0.65, rim: 0.45, texture: 'speckle', seed: r.int(1, 99) });
  strata(add, r, s.id, { x0: -W / 2, x1: W / 2, y0: -H, y1: -1, n: 3, ramp: ROCK, ramp2: PEACH, tone: 1.75 });
  add({ name: 'Flat top', type: 'path', soft: false, pts: [[-W / 2 + 6, -H], [W / 2 - 4, -H - 1], [W / 2 - 1, -H + 3.5], [-W / 2 + 4, -H + 4]], ramp: PEACH, tone: 1.2, shade: 0.3, outline: false, clip: s.id });
  shadeSide(add, s.id, { cx: W / 2, cy: -H / 2, rx: W * 0.14, ry: H * 0.8, ramp: ROCK, tone: 2.9, alpha: 0.45 });
  add({ name: 'Overhang shade', type: 'path', soft: false, pts: [[-W / 2 - 3, -H * 0.45], [W / 2 + 1, -H * 0.4], [W / 2, 0], [-W / 2, 0]], ramp: ROCK, tone: 2.6, flat: true, outline: false, clip: s.id, alpha: 0.35 });
  for (let i = 0; i < 3; i++) {
    const x = r.range(-W * 0.4, W * 0.4);
    add({ name: 'Crack', type: 'line', pts: [[x, -H + 4], [x + r.range(-2, 2), -H * 0.55], [x + r.range(-3, 3), -H * 0.15]], ramp: ROCK, tone: 3.2, w: 0.9, taper: true, clip: s.id });
  }
  for (const x of [-W * 0.3, W * 0.25]) sageTuft(add, r, x, -H + 1, 10);
  if (snowy(season)) snowCap(add, rv, pts, { thick: 3, ramp: BONE, drips: 3 });
  return { contact: { w: W, a: 0.3 }, hint: 'a flat-topped red rock ledge to stand on', tags: season === 'winter' ? ['snow'] : [] };
}, { seasons: ['winter'], main: ROCK, accent: PEACH });

const steps = F('rock_steps', 'Carved steps', 'Ground', ['ground', 'rock', 'steps', 'platform'], ({ r, add }) => {
  const n = r.int(3, 4);
  const sw = r.range(16, 20);
  const sh = r.range(7, 9);
  const base = add({ name: 'Rock', type: 'path', pts: wobble(r, [[-n * sw / 2 - 8, 0], [-n * sw / 2 - 6, -sh * 0.8], [n * sw / 2 + 4, -sh * n - 4], [n * sw / 2 + 10, -sh * n * 0.6], [n * sw / 2 + 8, 0]], 0.8), sharp: [0, 4], ramp: ROCK, tone: 1.6, shade: 0.6, rim: 0.4, texture: 'speckle', seed: r.int(1, 99) });
  void base;
  for (let i = 0; i < n; i++) {
    const x0 = -n * sw / 2 + i * sw;
    const top = -sh * (i + 1);
    const st = add({ name: 'Step', type: 'path', soft: false, pts: rrect(x0, top, x0 + sw + 2, 0, 1.6), ramp: i % 2 ? PEACH : ROCK, tone: 1.3, shade: 0.55, rim: 0.45, texture: 'speckle', seed: r.int(1, 99), cast: i ? 0.4 : 0 });
    add({ name: 'Worn tread', type: 'path', soft: false, pts: rect(x0 + 1, top, x0 + sw + 1, top + 2.4), ramp: PEACH, tone: 0.8, shade: 0.2, outline: false, clip: st.id });
  }
  pebble(add, r, -n * sw / 2 - 12);
  sageTuft(add, r, n * sw / 2 + 12);
  return { contact: { w: n * sw + 24, a: 0.3 }, hint: 'steps carved up a red rock' };
}, { main: ROCK, accent: PEACH });

const petroglyph = F('petroglyph', 'Rock art boulder', 'Statues and totems', ['rock', 'art', 'old'], ({ r, add }) => {
  const W = r.range(44, 54);
  const H = r.range(32, 38);
  const s = rock(add, r, { w: W, h: H, ramp: UMBER, tone: 1.6, bands: 0, cracks: 0, wob: 0.08, name: 'Boulder' });
  add({ name: 'Varnish', type: 'path', pts: lumpPts(r, 2, -H * 0.5, W * 0.38, H * 0.34, 0.1, 14), ramp: DEEP, tone: 1.9, flat: true, outline: false, clip: s.id, alpha: 0.55 });
  const glyphs = [
    (x, y) => add({ name: 'Spiral', type: 'line', pts: Array.from({ length: 22 }, (_, i) => [x + Math.cos(i * 0.55) * i * 0.28, y + Math.sin(i * 0.55) * i * 0.28]), ramp: BONE, tone: 1, w: 1.1, clip: s.id }),
    (x, y) => {
      add({ name: 'Sun', type: 'line', pts: arc(x, y, 3, 3, 0, 360, 14), ramp: BONE, tone: 1, w: 1.1, clip: s.id });
      for (let k = 0; k < 6; k++) add({ name: 'Sun ray', type: 'line', pts: [[x + Math.cos(k * 60 * DEG) * 4.4, y + Math.sin(k * 60 * DEG) * 4.4], [x + Math.cos(k * 60 * DEG) * 6.4, y + Math.sin(k * 60 * DEG) * 6.4]], ramp: BONE, tone: 1, w: 1, clip: s.id });
    },
    (x, y) => add({ name: 'Zigzag', type: 'line', soft: false, pts: [[x - 6, y], [x - 3, y - 3], [x, y], [x + 3, y - 3], [x + 6, y]], ramp: BONE, tone: 1, w: 1.1, clip: s.id }),
    (x, y) => add({ name: 'Star', type: 'path', soft: false, pts: starPts(x, y, 3.4, 0.45, 4), ramp: BONE, tone: 1, outline: false, clip: s.id }),
    (x, y) => add({ name: 'Hand', type: 'path', pts: [[x - 2, y + 3], [x - 3, y - 1], [x - 3.4, y - 4], [x - 2, y - 2], [x - 1, y - 5], [x, y - 2], [x + 1, y - 5], [x + 2, y - 2], [x + 3, y - 4], [x + 2.6, y + 3]], ramp: BONE, tone: 1.1, outline: false, clip: s.id }),
  ];
  const spots = [[-W * 0.2, -H * 0.62], [W * 0.14, -H * 0.66], [-W * 0.04, -H * 0.38], [W * 0.24, -H * 0.36]];
  spots.forEach(([x, y], i) => glyphs[(i + r.int(0, 4)) % glyphs.length](x, y));
  dust(add, r, 0, W + 8, 4);
  sageTuft(add, r, W * 0.55);
  return { contact: { w: W + 6, a: 0.3 }, hint: 'a dark-faced boulder with old rock art: spirals, suns and a hand' };
}, { main: UMBER, accent: BONE });

const cairn = F('cairn', 'Trail cairn', 'Signs', ['sign', 'trail', 'stones'], ({ r, add }) => {
  let y = 0;
  let w = r.range(20, 24);
  let x = -6;
  for (let i = 0; i < 4; i++) {
    const h = w * r.range(0.45, 0.58);
    rock(add, r, { x, y, w, h, ramp: i % 2 ? PEACH : ROCK, tone: 1.35, bands: 0, cracks: 0, top: i === 3, name: 'Stacked stone', cast: i ? 0.5 : 0 });
    y -= h * 0.86;
    x += r.range(-2, 2);
    w *= r.range(0.72, 0.84);
  }
  post(add, r, { x: 16, h: 34, w: 3.4, ramp: WOOD, tone: 1.45 });
  const b = add({ name: 'Trail board', type: 'path', soft: false, pts: [[11, -34], [34, -34], [39, -29], [34, -24], [11, -24]], ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  add({ name: 'Painted peaks', type: 'path', soft: false, pts: [[15, -26], [19, -32], [22, -28.5], [25, -31.5], [30, -26]], ramp: TURQ, tone: 1.4, outline: false, clip: b.id });
  sageTuft(add, r, -18);
  return { contact: { w: 46, a: 0.3 }, hint: 'a stacked stone cairn and a trail sign pointing the way' };
}, { main: ROCK, accent: WOOD });

// ---------- plants ----------
const juniper = F('juniper', 'Juniper', 'Plants and trees', ['plant', 'tree', 'gnarled'], ({ r, rv, add, season }) => {
  const H = r.range(40, 56);
  const lean = r.range(-12, 12);
  rock(add, r, { x: -4, w: 26, h: 12, ramp: ROCK, tone: 1.5, bands: 2, cracks: 0, name: 'Rock at its foot' });
  const trunk = smoothLine([[0, -6], [lean * 0.4 + r.range(-4, 4), -H * 0.4], [lean * 0.8, -H * 0.7], [lean, -H * 0.85]], 3);
  const T = tube(trunk, 3.4, 1.8, { round0: false });
  const tr = add({ name: 'Twisted trunk', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: WOOD, tone: 1.4, shade: 0.6, rim: 0.4 });
  add({ name: 'Bark twist', type: 'line', pts: trunk.map(([x, y], i) => [x + Math.sin(i * 1.3) * 1.4, y]), ramp: WOOD, tone: 2.6, w: 0.9, clip: tr.id });
  const bx = trunk[4][0];
  const by = trunk[4][1];
  const side = lean > 0 ? -1 : 1;
  add({ name: 'Branch', type: 'path', pts: tube(smoothLine([[bx, by], [bx + side * 8, by - 5], [bx + side * 14, by - 12]], 3), 1.8, 1.1), ramp: WOOD, tone: 1.5, shade: 0.5, rim: 0.4 });
  const clumps = [[lean, -H * 0.88, 13], [bx + side * 14, by - 14, 9], [lean * 0.6 - side * 6, -H * 0.72, 9]];
  const ids = [];
  for (const [cx, cy, R] of clumps) {
    const circles = Array.from({ length: 4 }, (_, k) => ({ x: cx + (k - 1.5) * R * 0.45, y: cy + (k % 2 ? 1.5 : -1) * R * 0.25, r: R * r.range(0.5, 0.65) }));
    const c = add({ name: 'Foliage', type: 'path', pts: unionPts(circles, 32), ramp: SAGE, tone: 1.7, shade: 0.6, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.35 });
    ids.push(c.id);
    if (!snowy(season)) for (let k = 0; k < 2; k++) add({ name: 'Berries', type: 'path', pts: unionPts([{ x: cx + rv.range(-R * 0.4, R * 0.4), y: cy + rv.range(-2, 2), r: 1.3 }, { x: cx + rv.range(-R * 0.4, R * 0.4) + 1.6, y: cy + 1, r: 1.2 }], 12), ramp: SKY, tone: 1.6, shade: 0.3, gloss: 0.4, outline: false, clip: c.id });
    else snowCap(add, rv, unionPts(circles, 32), { thick: 2.6, ramp: BONE, drips: 1 });
  }
  return { contact: { w: 32, a: 0.3 }, moves: { kind: 'sway', parts: ids, pivot: [lean, -H * 0.85], amp: 1.6, period: 3.6 }, hint: 'a gnarled juniper growing from the rock; snow in winter', tags: season === 'winter' ? ['snow'] : [] };
}, { seasons: ['winter'], main: SAGE, accent: WOOD });

const sagebrush = F('sagebrush', 'Sagebrush', 'Plants and trees', ['plant', 'bush'], ({ r, rv, add, season }) => {
  const n = r.pick([2, 3]);
  const xs = n === 2 ? [-10, 11] : [-16, 2, 18];
  const ids = [];
  xs.forEach((x, i) => {
    const R = [14, 10, 8][i] * r.range(0.9, 1.1);
    for (let k = 0; k < 4; k++) add({ name: 'Twig', type: 'line', pts: [[x + (k - 1.5) * 2, 0], [x + (k - 1.5) * 3.6, -R * 0.6]], ramp: WOOD, tone: 2, w: 1.1 });
    const circles = Array.from({ length: 5 }, (_, k) => ({ x: x + (k - 2) * R * 0.38, y: -R * (0.9 + (k % 2 ? 0.25 : 0)), r: R * r.range(0.45, 0.6) }));
    const b = add({ name: 'Sagebrush', type: 'path', pts: unionPts(circles, 36, -R * 0.35), ramp: SAGE, tone: 1.05, shade: 0.55, rim: 0.5, texture: 'leaves', seed: r.int(1, 99) });
    ids.push(b.id);
    if (season === 'autumn') for (let k = 0; k < 4; k++) add({ name: 'Yellow blooms', type: 'path', pts: unionPts([{ x: x + (k - 1.5) * R * 0.45, y: -R * 1.35 - (k % 2) * 2, r: 2.2 }, { x: x + (k - 1.5) * R * 0.45 + 2, y: -R * 1.3, r: 1.8 }], 14), ramp: 'butter', tone: 0.9, shade: 0.4, rim: 0.45 });
    if (snowy(season)) snowCap(add, rv, unionPts(circles, 36, -R * 0.35), { thick: 2.4, ramp: BONE, drips: 1 });
  });
  dust(add, r, 0, n * 22 + 10, 3);
  pebble(add, r, -n * 12 - 4);
  return { contact: { w: n * 22 + 8, a: 0.26 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.7 }, hint: 'silvery sagebrush; yellow blooms in autumn, snow in winter', tags: season !== 'all' ? [season] : [] };
}, { seasons: ['autumn', 'winter'], main: SAGE, accent: WOOD });

const cholla = F('cholla', 'Cholla', 'Plants and trees', ['plant', 'cactus', 'fuzzy'], ({ r, rv, add, season }) => {
  const H = r.range(30, 40);
  const segs = [];
  const grow = (x, y, a, L, d) => {
    const ex = x + Math.cos(a * DEG) * L;
    const ey = y + Math.sin(a * DEG) * L;
    segs.push({ x, y, ex, ey, R: 4.2 - d * 0.6 });
    if (d >= 2) return;
    for (const s of d === 0 ? [-1, 1] : [r.pick([-1, 1])]) grow(ex, ey, a + s * r.range(28, 45), L * r.range(0.7, 0.85), d + 1);
  };
  grow(0, 0, -90 + r.range(-6, 6), H * 0.42, 0);
  const tips = [];
  for (const sg of segs) {
    const s = add({ name: 'Fuzzy joint', type: 'path', pts: tube([[sg.x, sg.y], [sg.ex, sg.ey]], sg.R, sg.R * 0.92), ramp: SAGE, tone: 0.85, shade: 0.55, rim: 0.6, texture: 'speckle', seed: r.int(1, 99) });
    add({ name: 'Joint shine', type: 'line', pts: [[sg.x - 1, sg.y - 1], [sg.ex - 1, sg.ey - 1]], color: 'rgba(255,252,236,0.5)', w: 1.2, taper: true, clip: s.id });
    tips.push([sg.ex, sg.ey]);
  }
  for (const [x, y] of tips.slice(-3)) {
    if (season === 'spring') flower(add, x, y - 2, 2.8, 5, 'coral', rv, 'butter');
    else add({ name: 'Fruit', type: 'ellipse', e: { cx: x, cy: y - 2.4, rx: 2, ry: 2.4 }, ramp: 'butter', tone: 1, shade: 0.4, gloss: 0.4, cast: 0.3 });
  }
  dust(add, r, 0, 32, 3.5);
  pebble(add, r, -14);
  return { contact: { w: 30, a: 0.28 }, hint: 'a fuzzy teddy-bear cholla, yellow fruit on its arms; coral flowers in spring', tags: season === 'spring' ? ['flowers'] : [] };
}, { seasons: ['spring'], main: SAGE, accent: 'butter' });

const wildflowers = F('wildflowers', 'Desert wildflowers', 'Plants and trees', ['plant', 'flowers'], ({ r, rv, add, season }) => {
  const kind = r.pick(['globemallow', 'paintbrush']);
  const n = r.int(4, 6);
  const ids = [];
  const full = season === 'spring' || season === 'summer';
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * r.range(5, 7);
    const h = r.range(14, 24);
    const st = add({ name: 'Stem', type: 'line', pts: [[x, 0], [x + r.range(-2, 2), -h * 0.5], [x + r.range(-3, 3), -h]], ramp: SAGE, tone: 1.8, w: 1.2 });
    ids.push(st.id);
    const [tx, ty] = st.pts[2];
    if (kind === 'globemallow') {
      for (let k = 0; k < (full ? 3 : 1); k++) {
        const fx = tx + (k - 1) * 2.4;
        const fy = ty + k * 3;
        add({ name: 'Cup flower', type: 'path', pts: [[fx - 3, fy - 2.6], [fx - 2.4, fy + 1.4], [fx, fy + 2.4], [fx + 2.4, fy + 1.4], [fx + 3, fy - 2.6], [fx, fy - 1.4]], ramp: PEACH, tone: 1.2, shade: 0.4, rim: 0.5 });
      }
    } else {
      const spike = add({ name: 'Paintbrush', type: 'path', pts: tube([[tx, ty + 6], [tx, ty - 2]], 2.2, 1.6), ramp: full ? 'coral' : SAGE, tone: full ? 1.1 : 1.4, shade: 0.5, rim: 0.5 });
      ids.push(spike.id);
      if (full) add({ name: 'Bract tips', type: 'line', soft: false, pts: [[tx - 2.2, ty + 3], [tx - 1, ty + 1], [tx, ty + 3], [tx + 1, ty + 1], [tx + 2.2, ty + 3]], ramp: 'butter', tone: 0.8, w: 0.8, clip: spike.id });
    }
    add({ name: 'Leaf', type: 'path', pts: leafPts(x, -3, r.range(5, 7), 1.8, -90 + (i % 2 ? 40 : -40), 0.3), ramp: SAGE, tone: 1.3, shade: 0.4, rim: 0.4 });
  }
  dust(add, r, 0, n * 7 + 8, 2.6);
  return { contact: { w: n * 7 + 8, a: 0.22 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.3 }, name: kind === 'globemallow' ? 'Globemallow' : 'Paintbrush flowers', hint: 'little canyon wildflowers; in full bloom in spring and summer', tags: full ? ['flowers'] : [] };
}, { seasons: ['spring'], main: SAGE, accent: PEACH });

// ---------- bridges, fences ----------
const ropeBridge = F('rope_bridge', 'Rope bridge', 'Bridges', ['bridge', 'rope', 'wood', 'platform'], ({ r, add }) => {
  const W = r.range(96, 120);
  const sag = r.range(8, 12);
  for (const sx of [-1, 1]) rock(add, r, { x: sx * (W / 2 + 4), w: 30, h: 22, ramp: ROCK, ramp2: PEACH, tone: 1.45, bands: 2, cracks: 1, name: 'Cliff edge' });
  const posts = [];
  for (const sx of [-1, 1]) {
    for (const dx of [0]) posts.push(post(add, r, { x: sx * (W / 2 - 4) + dx, y: -20, h: 26, w: 3.4, ramp: WOOD, tone: 1.4 }).id);
  }
  const deck = sagLine([-W / 2 + 4, -21], [W / 2 - 4, -21], sag, 14);
  const ids = [];
  for (let i = 1; i < deck.length - 1; i++) {
    const [x, y] = deck[i];
    const nx = deck[i + 1][0];
    ids.push(add({ name: 'Plank', type: 'path', soft: false, pts: turn(rect(x - 3, y - 1.4, x + (nx - x) - 3.6, y + 1.6), Math.atan2(deck[i + 1][1] - y, nx - x) / DEG, x, y), ramp: WOOD, tone: 1.1 + (i % 2) * 0.25, shade: 0.5, rim: 0.4, texture: 'grain', seed: i }).id);
  }
  for (const k of [0, 1]) ids.push(add({ name: k ? 'Hand rope' : 'Deck rope', type: 'line', pts: sagLine([-W / 2 + 4, k ? -44 : -21], [W / 2 - 4, k ? -44 : -21], sag * (k ? 0.8 : 1), 14), ramp: BONE, tone: 2.2, w: 1.3 }).id);
  const hand = sagLine([-W / 2 + 4, -44], [W / 2 - 4, -44], sag * 0.8, 14);
  for (let i = 2; i < deck.length - 1; i += 2) ids.push(add({ name: 'Hanger', type: 'line', pts: [hand[i], deck[i]], ramp: BONE, tone: 2.4, w: 0.8 }).id);
  return { contact: { w: W + 30, a: 0.25 }, moves: { kind: 'rope', parts: ids, sag, walkable: true }, hint: 'a rope bridge strung between two cliff edges; its planks dip under you' };
}, { main: WOOD, accent: BONE });

const ropeFence = F('rope_fence', 'Rope fence', 'Fences', ['fence', 'rope', 'wood', 'old west'], ({ r, add }) => {
  const n = r.pick([3, 4]);
  const gap = r.range(28, 34);
  const W = gap * (n - 1);
  const xs = Array.from({ length: n }, (_, i) => -W / 2 + i * gap + r.range(-1.5, 1.5));
  const ropes = [];
  for (let i = 0; i < n - 1; i++) for (const y of [-14, -26]) ropes.push(add({ name: 'Rope', type: 'line', pts: sagLine([xs[i], y], [xs[i + 1], y], 4, 8), ramp: BONE, tone: 2.1, w: 1.3 }).id);
  for (const x of xs) {
    post(add, r, { x, h: r.range(30, 34), w: 4.4, ramp: WOOD, tone: 1.45, cap: true });
    add({ name: 'Rope wrap', type: 'path', soft: false, pts: rect(x - 2.6, -27.5, x + 2.6, -24.5), ramp: BONE, tone: 1.8, shade: 0.4, rim: 0.4, texture: 'weave' });
    sageTuft(add, r, x + r.range(-3, 3), 0, 8);
  }
  return { contact: { w: W + 10, a: 0.25 }, moves: { kind: 'rope', parts: ropes, sag: 4 }, hint: 'a rope fence on weathered posts, like at a canyon lookout' };
}, { main: WOOD, accent: BONE });

// ---------- the old west and the mine ----------
const mineCart = F('mine_cart', 'Mine cart', 'Special', ['mine', 'cart', 'old west', 'ore'], ({ r, add }) => {
  add({ name: 'Rail tie', type: 'path', soft: false, pts: rect(-30, -2.2, 30, 0.6), ramp: WOOD, tone: 1.6, shade: 0.4, rim: 0.3, texture: 'grain' });
  for (const x of [-24, -8, 8, 24]) add({ name: 'Sleeper', type: 'path', soft: false, pts: rect(x - 3, -3.4, x + 3, 0.6), ramp: WOOD, tone: 1.8, shade: 0.4 });
  add({ name: 'Rail', type: 'path', soft: false, pts: rect(-32, -5, 32, -3.4), ramp: 'iron', tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.3 });
  for (const x of [-12, 12]) wheel(add, { x, y: -8, R: 4.6, ramp: 'iron', hub: 'iron', spokes: 4, w: 2.2, tone: 1.6 });
  const tub = add({ name: 'Cart', type: 'path', soft: false, pts: [[-20, -26], [20, -26], [16, -9], [-16, -9]], ramp: 'iron', tone: 1.3, shade: 0.6, rim: 0.5, gloss: 0.3 });
  for (const x of [-12, 0, 12]) add({ name: 'Rib', type: 'line', pts: [[x * 1.1, -26], [x * 0.9, -9]], ramp: 'iron', tone: 2.2, w: 1.1, clip: tub.id });
  add({ name: 'Rim', type: 'path', soft: false, pts: rrect(-21.5, -28, 21.5, -25, 1), ramp: 'brass', tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
  const ore = [{ x: -11, y: -30, r: 5 }, { x: -3, y: -32, r: 5.6 }, { x: 6, y: -31, r: 5 }, { x: 13, y: -29, r: 4.2 }];
  add({ name: 'Ore heap', type: 'path', pts: unionPts(ore, 30, -27), ramp: UMBER, tone: 1.5, shade: 0.5, rim: 0.45, texture: 'speckle', seed: r.int(1, 99) });
  for (const [x, y, ramp] of [[-6, -33, TURQ], [8, -32, 'butter'], [-12, -30, PEACH]]) add({ name: 'Gem', type: 'path', soft: false, pts: [[x, y - 3], [x - 2.4, y], [x, y + 2.6], [x + 2.4, y]], ramp, tone: 0.8, shade: 0.3, gloss: 0.6, rim: 0.4 });
  add({ name: 'Pickaxe handle', type: 'line', pts: [[20, -26], [30, -42]], ramp: WOOD, tone: 1.4, w: 1.8 });
  add({ name: 'Pickaxe head', type: 'path', pts: [[23, -45], [29, -42.5], [36, -42], [30, -40.5], [26, -41]], ramp: 'iron', tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.3 });
  return { contact: { w: 64, a: 0.3 }, moves: { kind: 'turn', parts: [], roll: true }, hint: 'a mine cart full of ore and gems on a bit of track, a pickaxe leaning' };
}, { main: 'iron', accent: UMBER });

const mine = F('mine_entrance', 'Mine entrance', 'Special', ['mine', 'cave', 'old west', 'door'], ({ r, add, night }) => {
  const W = r.range(80, 96);
  const H = r.range(56, 66);
  const face = add({ name: 'Rock face', type: 'path', pts: wobble(r, [[-W / 2, 0], [-W / 2 - 4, -H * 0.32], [-W / 2 + 2, -H * 0.4], [-W / 2 - 2, -H * 0.66], [-W / 2 + 8, -H * 0.9], [-W * 0.16, -H], [W * 0.14, -H - 4], [W * 0.34, -H * 0.88], [W / 2 + 3, -H * 0.7], [W / 2, -H * 0.44], [W / 2 + 4, -H * 0.3], [W / 2, 0]], 1.2), sharp: [0, 2, 5, 9, 11], ramp: ROCK, tone: 1.6, shade: 0.65, rim: 0.45, texture: 'speckle', seed: r.int(1, 99) });
  shadeSide(add, face.id, { cx: W / 2, cy: -H * 0.5, rx: W * 0.16, ry: H * 0.7, ramp: ROCK, tone: 2.9, alpha: 0.45 });
  strata(add, r, face.id, { x0: -W / 2, x1: W / 2, y0: -H, y1: -2, n: 4, ramp: ROCK, ramp2: PEACH, tone: 1.8 });
  add({ name: 'Tunnel', type: 'path', pts: [[-15, 0], [-15, -28], [-10, -34], [10, -34], [15, -28], [15, 0]], sharp: [0, 5], ...(night ? { color: '#ffc880', flat: true } : { ramp: DEEP, tone: 3, shade: 0.2 }), outline: false, clip: face.id });
  if (night) add({ name: 'Warm tunnel', type: 'path', pts: [[-10, 0], [-6, -22], [6, -22], [10, 0]], color: '#fff0c8', flat: true, outline: false, alpha: 0.7, blur: 2 });
  for (const sx of [-1, 1]) add({ name: 'Timber post', type: 'path', soft: false, pts: rect(sx * 15 - 2.6, -36, sx * 15 + 2.6, 0), ramp: WOOD, tone: 1.3, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  add({ name: 'Lintel', type: 'path', soft: false, pts: rect(-20, -40, 20, -35), ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
  const sign = add({ name: 'Sign', type: 'path', soft: false, pts: turn(rect(-14, -52, 14, -42), r.range(-5, 5), 0, -47), ramp: WOOD, tone: 0.9, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  add({ name: 'Painted pick', type: 'line', pts: [[-8, -45], [-2, -50]], ramp: DEEP, tone: 2, w: 1.4, clip: sign.id });
  add({ name: 'Painted pick head', type: 'line', pts: [[-5, -51], [-1, -49.5], [1, -47]], ramp: DEEP, tone: 2, w: 1.3, clip: sign.id });
  add({ name: 'Painted gem', type: 'path', soft: false, pts: [[6, -51], [3.6, -47], [6, -44], [8.4, -47]], ramp: TURQ, tone: 1.2, outline: false, clip: sign.id });
  for (const x of [-8, 8]) add({ name: 'Rail', type: 'line', pts: [[x, 0], [x * 0.7, -12]], ramp: 'iron', tone: 1.4, w: 1.4 });
  const L = hangLantern(add, r, { x: 19, y: -35, h: 10, w: 7, metal: 'iron', glass: 'butter', night, chain: 3, dome: false });
  barrel(add, r, { x: -W / 2 + 8, h: 16, w: 0.75, ramp: WOOD, hoop: 'iron', staves: 4, tone: 1.2 });
  pebble(add, r, W / 2 - 8);
  return { glow: night ? [L.glow, glowAt(0, -14, 60, '#ffb870', 0.4, 0.1)] : undefined, moves: { kind: 'pendulum', parts: L.ids, pivot: [19, -35], len: 13, period: 1.3 }, contact: { w: W, a: 0.3 }, hint: 'a timbered mine mouth in the red rock, rails running in; lantern-lit at night' };
}, { times: ['night'], main: ROCK, accent: WOOD });

const dynamite = F('dynamite', 'Dynamite plunger', 'Special', ['goofy', 'cartoon', 'old west', 'breakable'], ({ r, add }) => {
  crate(add, r, { x: -12, w: 26, h: 18, ramp: WOOD, planks: 2, battens: true, tone: 1.2 });
  const n = 3;
  for (let i = 0; i < n; i++) {
    const x = -18 + i * 6;
    const st = add({ name: 'Stick', type: 'path', soft: false, pts: rrect(x - 2.4, -34, x + 2.4, -17, 1.4), ramp: PEACH, tone: 1.9, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Stick band', type: 'path', soft: false, pts: rect(x - 3, -28, x + 3, -26), ramp: BONE, tone: 0.8, outline: false, clip: st.id });
  }
  add({ name: 'String tie', type: 'path', soft: false, pts: rect(-21, -23.5, -3, -21.5), ramp: BONE, tone: 1.6, shade: 0.3, rim: 0.4 });
  add({ name: 'Fuse wire', type: 'line', pts: [[-12, -34], [-8, -40], [4, -36], [12, -8], [20, -6]], ramp: DEEP, tone: 1.8, w: 1 });
  const box = add({ name: 'Plunger box', type: 'path', soft: false, pts: rrect(16, -14, 34, 0, 2), ramp: WOOD, tone: 1.1, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
  add({ name: 'Warning star', type: 'path', soft: false, pts: starPts(25, -7, 3.6, 0.45, 6), ramp: 'butter', tone: 0.9, outline: false, clip: box.id });
  add({ name: 'Plunger rod', type: 'path', soft: false, pts: rect(24, -26, 26, -14), ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.5, gloss: 0.4 });
  add({ name: 'T handle', type: 'path', soft: false, pts: rrect(18, -29, 32, -25.6, 1.4), ramp: PEACH, tone: 1.6, shade: 0.4, rim: 0.5, cast: 0.4 });
  return { contact: { w: 52, a: 0.3 }, moves: { kind: 'breakable', pieces: 4 }, hint: 'a cartoon dynamite crate wired to a plunger (goofy, it only goes poof)' };
}, { main: WOOD, accent: PEACH });

const saloon = F('saloon_front', 'Saloon front', 'Special', ['old west', 'movie', 'building', 'big', 'goofy'], ({ r, add, night }) => {
  const W = r.range(92, 108);
  const H = r.range(66, 76);
  const col = r.pick([TURQ, PEACH, BONE]);
  // (a film set's false front: propped up from behind on beams)
  for (const x of [-W * 0.3, W * 0.3]) add({ name: 'Prop beam', type: 'path', soft: false, pts: turn(rect(x - 1.6, -H * 0.9, x + 1.6, 0), x > 0 ? 24 : -24, x, 0), ramp: WOOD, tone: 2, shade: 0.4, rim: 0.3, texture: 'grain' });
  const top = [[-W / 2, -H + 12], [-W * 0.3, -H + 12], [-W * 0.3, -H + 4], [-W * 0.12, -H + 4], [-W * 0.12, -H], [W * 0.12, -H], [W * 0.12, -H + 4], [W * 0.3, -H + 4], [W * 0.3, -H + 12], [W / 2, -H + 12]];
  const front = add({ name: 'False front', type: 'path', soft: false, pts: [[-W / 2, -6], ...top, [W / 2, -6]], ramp: col, tone: 1.3, shade: 0.55, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  for (let x = -W / 2 + 6; x < W / 2; x += 6) add({ name: 'Board seam', type: 'line', pts: [[x, -6], [x, -H]], ramp: col, tone: 2.3, w: 0.6, clip: front.id, alpha: 0.6 });
  const sb = add({ name: 'Sign band', type: 'path', soft: false, pts: rrect(-W * 0.28, -H + 6, W * 0.28, -H + 18, 2), ramp: BONE, tone: 0.7, shade: 0.4, rim: 0.45, cast: 0.3 });
  add({ name: 'Painted hat', type: 'path', pts: [[-9, -H + 15], [-5, -H + 13.4], [-4, -H + 9], [0, -H + 10], [4, -H + 9], [5, -H + 13.4], [9, -H + 15], [0, -H + 15.8]], ramp: UMBER, tone: 1.3, outline: false, clip: sb.id });
  for (const sx of [-1, 1]) {
    const wx = sx * W * 0.3;
    const win = add({ name: 'Window', type: 'path', soft: false, pts: rrect(wx - 9, -H * 0.62, wx + 9, -H * 0.36, 1.5), ...(night ? { color: LIT, flat: true } : { ramp: SKY, tone: 1.4 }), shade: 0.4, gloss: 0.4, edge: 0.4 });
    add({ name: 'Window cross', type: 'line', pts: [[wx, -H * 0.62], [wx, -H * 0.36]], ramp: WOOD, tone: 2, w: 1.1, clip: win.id });
    add({ name: 'Window cross', type: 'line', pts: [[wx - 9, -H * 0.49], [wx + 9, -H * 0.49]], ramp: WOOD, tone: 2, w: 1.1, clip: win.id });
  }
  add({ name: 'Doorway', type: 'path', soft: false, pts: rect(-10, -34, 10, -6), ...(night ? { color: '#ffd28e', flat: true } : { ramp: DEEP, tone: 2.6 }), shade: 0.3, outline: false });
  const doors = [];
  for (const sx of [-1, 1]) doors.push(add({ name: 'Swing door', type: 'path', pts: [[sx * 0.6, -28], [sx * 9.6, -30], [sx * 9.6, -13], [sx * 0.6, -14]], sharp: [0, 1, 2, 3], ramp: WOOD, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'stripes', cast: 0.4 }).id);
  add({ name: 'Porch roof', type: 'path', soft: false, pts: [[-W / 2 - 4, -H * 0.3 - 4], [W / 2 + 4, -H * 0.3 - 4], [W / 2 + 8, -H * 0.3 + 3], [-W / 2 - 8, -H * 0.3 + 3]], ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'grain', cast: 0.5 });
  for (const x of [-W / 2 - 4, -W * 0.18, W * 0.18, W / 2 + 4]) add({ name: 'Porch post', type: 'path', soft: false, pts: rect(x - 1.5, -H * 0.3 + 3, x + 1.5, -5), ramp: WOOD, tone: 1.35, shade: 0.4, rim: 0.4 });
  add({ name: 'Boardwalk', type: 'path', soft: false, pts: rect(-W / 2 - 10, -6, W / 2 + 10, 0), ramp: WOOD, tone: 1.3, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
  barrel(add, r, { x: W / 2 + 4, y: -6, h: 14, w: 0.75, ramp: WOOD, hoop: 'iron', staves: 4, tone: 1.2 });
  return { glow: night ? [glowAt(0, -22, 70, '#ffc880', 0.36), glowAt(-W * 0.3, -H * 0.5, 40, '#ffd890', 0.3), glowAt(W * 0.3, -H * 0.5, 40, '#ffd890', 0.3)] : undefined, moves: { kind: 'hinge', parts: doors, pivot: [0, -21], open: [-70, 70], swing: true }, contact: { w: W + 20, a: 0.32 }, hint: 'a movie-set saloon front, propped up from behind on beams; its swing doors flap' };
}, { times: ['night'], main: TURQ, accent: WOOD });

const trough = F('trough', 'Water trough', 'Water and pools', ['water', 'old west', 'trough'], ({ r, add }) => {
  const kind = r.pick(['trough', 'hitch']);
  const W = r.range(44, 52);
  add({ name: 'Trough legs', type: 'path', soft: false, pts: rect(-W / 2 + 3, -6, -W / 2 + 7, 0), ramp: WOOD, tone: 1.8, shade: 0.4 });
  add({ name: 'Trough legs', type: 'path', soft: false, pts: rect(W / 2 - 7, -6, W / 2 - 3, 0), ramp: WOOD, tone: 1.8, shade: 0.4 });
  const tr = add({ name: 'Trough', type: 'path', soft: false, pts: [[-W / 2, -18], [W / 2, -18], [W / 2 - 3, -5], [-W / 2 + 3, -5]], ramp: WOOD, tone: 1.25, shade: 0.55, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  add({ name: 'Hoop', type: 'path', soft: false, pts: rect(-W / 2, -13, W / 2, -11), ramp: 'iron', tone: 1.4, shade: 0.4, outline: false, clip: tr.id });
  add({ name: 'Water', type: 'path', soft: false, pts: rrect(-W / 2 + 1.5, -19.5, W / 2 - 1.5, -17, 1), ramp: SKY, tone: 0.9, shade: 0.2, gloss: 0.6, rim: 0.4 });
  if (kind === 'hitch') {
    for (const x of [-W / 2 - 10, W / 2 + 10]) post(add, r, { x, h: 30, w: 3.6, ramp: WOOD, tone: 1.45, cap: false });
    add({ name: 'Hitching rail', type: 'path', soft: false, pts: rect(-W / 2 - 12, -28, W / 2 + 12, -25), ramp: WOOD, tone: 1.1, shade: 0.4, rim: 0.45, texture: 'grain', cast: 0.4 });
    add({ name: 'Rope', type: 'line', pts: [[W / 2 + 4, -26], [W / 2 + 6, -20], [W / 2 + 2, -14], [W / 2 + 8, -10]], ramp: BONE, tone: 1.8, w: 1.2 });
  } else {
    const bk = barrel(add, r, { x: W / 2 + 10, h: 11, w: 0.95, ramp: WOOD, hoop: 'iron', staves: 3, tone: 1.1, name: 'Bucket' });
    add({ name: 'Bucket handle', type: 'line', pts: arc(W / 2 + 10, bk.top, 5, 3.4, 180, 360, 8), ramp: 'iron', tone: 1.6, w: 0.9 });
  }
  dust(add, r, -W * 0.2, 30, 3);
  return { contact: { w: W + 20, a: 0.3 }, moves: { kind: 'water', parts: [] }, name: kind === 'hitch' ? 'Trough and hitching post' : 'Water trough', hint: 'a wooden water trough, a hitching rail beside it' };
}, { main: WOOD, accent: SKY });

const wheelBarrels = F('wheel_barrels', 'Wagon wheel and barrels', 'Barrels and crates', ['barrel', 'wheel', 'old west', 'breakable'], ({ r, add }) => {
  barrel(add, r, { x: -14, h: 26, w: 0.74, ramp: WOOD, hoop: 'iron', staves: 5, tone: 1.25 });
  barrel(add, r, { x: 8, h: 20, w: 0.78, ramp: UMBER, hoop: 'iron', staves: 4, tone: 1.2, tap: true });
  wheel(add, { x: 24, y: -16, R: 15, ramp: WOOD, hub: 'iron', spokes: 10, w: 2.6, tone: 1.4, turnDeg: r.range(0, 36) });
  const lx = -14;
  const ly = -26;
  add({ name: 'Lasso coil', type: 'line', pts: arc(lx, ly - 3, 7, 2.4, 0, 360, 18), ramp: BONE, tone: 1.6, w: 1.4 });
  add({ name: 'Lasso coil', type: 'line', pts: arc(lx + 0.6, ly - 4.6, 6, 2, 0, 360, 18), ramp: BONE, tone: 1.4, w: 1.3 });
  add({ name: 'Lasso end', type: 'line', pts: [[lx + 6, ly - 3], [lx + 10, ly + 4], [lx + 9, ly + 10]], ramp: BONE, tone: 1.6, w: 1.2 });
  return { contact: { w: 62, a: 0.3 }, moves: { kind: 'breakable', pieces: 5 }, hint: 'barrels with a lasso on top and an old wagon wheel leaning on them' };
}, { main: WOOD, accent: UMBER });

const campfire = F('campfire', 'Campfire', 'Lamps and braziers', ['fire', 'camp', 'warm', 'seat'], ({ r, add, night }) => {
  for (const [x, w] of [[-34, 20], [32, 22]]) {
    const lg = add({ name: 'Log seat', type: 'path', pts: tube([[x - w / 2, -4], [x + w / 2, -4.6]], 4.2, 4), ramp: WOOD, tone: 1.4, shade: 0.55, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
    void lg;
    add({ name: 'Log end', type: 'ellipse', e: { cx: x + w / 2 + 2.2, cy: -4.6, rx: 2.2, ry: 4 }, ramp: BONE, tone: 1.6, shade: 0.4, rim: 0.4 });
  }
  for (const a of [-30, 30]) add({ name: 'Firewood', type: 'path', pts: turn(tube([[-10, -3], [10, -3]], 2.4, 2.2), a, 0, -3), ramp: WOOD, tone: 1.6, shade: 0.5, rim: 0.4 });
  flame(add, -1, -5, 22, 14, { lean: -0.1 });
  flame(add, 5, -4, 15, 10, { lean: 0.2 });
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = 180 + (i / (n - 1)) * 180;
    const x = Math.cos(a * DEG) * 13;
    rock(add, r, { x, y: 1, w: 7.5, h: 5, ramp: i % 2 ? ROCK : UMBER, tone: 1.4, cracks: 0, top: false, cel: false, name: 'Ring stone' });
  }
  const cp = pot(add, r, { x: 16, h: 9, w: 0.95, kind: 'jug', ramp: SKY, tone: 1.4, handles: 'one', name: 'Coffee pot' });
  void cp;
  return { glow: [glowAt(0, -14, night ? 110 : 60, '#ffa850', night ? 0.5 : 0.3, 0.25)], moves: { kind: 'flicker', amount: 0.25, emits: { kind: 'embers', at: [0, -24] } }, contact: { w: 90, a: 0.25 }, hint: 'a campfire in a ring of stones with log seats and a coffee pot' };
}, { times: ['night'], main: WOOD, accent: ROCK });

const lookout = F('lookout', 'Scenic lookout', 'Special', ['modern', 'viewpoint', 'tourist'], ({ r, add }) => {
  const col = r.pick([TURQ, SKY, PEACH]);
  add({ name: 'Base', type: 'path', soft: false, pts: rrect(-10, -5, 10, 0, 1.5), ramp: 'stone', tone: 1.3, shade: 0.5, rim: 0.4 });
  add({ name: 'Pole', type: 'path', soft: false, pts: rect(-2, -30, 2, -5), ramp: 'iron', tone: 1.3, shade: 0.5, rim: 0.45 });
  add({ name: 'Coin box', type: 'path', soft: false, pts: rrect(-5, -34, 5, -27, 1.5), ramp: col, tone: 1.4, shade: 0.5, rim: 0.45, gloss: 0.3 });
  add({ name: 'Coin slot', type: 'path', soft: false, pts: rect(-2.4, -32, 2.4, -31), ramp: 'brass', tone: 1.2, outline: false });
  const body = add({ name: 'Viewer head', type: 'path', pts: tube([[-9, -41], [9, -43]], 7.5, 7.5), ramp: col, tone: 1.15, shade: 0.55, rim: 0.55, gloss: 0.45 });
  add({ name: 'Visor', type: 'path', pts: [[-10, -47.5], [12, -50.5], [15, -49], [13, -47], [-9, -45]], ramp: col, tone: 0.8, shade: 0.4, rim: 0.5, cast: 0.4 });
  add({ name: 'Band', type: 'path', soft: false, pts: rect(-2.6, -52, 2.6, -32), ramp: 'brass', tone: 1, outline: false, clip: body.id });
  add({ name: 'Front lens', type: 'ellipse', e: { cx: 16, cy: -43, rx: 2.6, ry: 6.4 }, ramp: SKY, tone: 0.6, shade: 0.3, gloss: 0.7, rim: 0.4, edge: 0.4 });
  add({ name: 'Eyepiece', type: 'path', pts: tube([[-15, -41], [-19, -40.6]], 4, 4.2), ramp: 'iron', tone: 1.5, shade: 0.4, rim: 0.4 });
  for (const x of [-30, 30]) post(add, r, { x, h: 22, w: 3, ramp: 'iron', tone: 1.4, cap: false, name: 'Rail post' });
  add({ name: 'Railing', type: 'path', soft: false, pts: rect(-32, -22, 32, -19.5), ramp: 'iron', tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.3 });
  add({ name: 'Low rail', type: 'path', soft: false, pts: rect(-32, -11, 32, -9), ramp: 'iron', tone: 1.3, shade: 0.4 });
  const plate = add({ name: 'View plate', type: 'path', soft: false, pts: turn(rect(16, -30, 34, -22), -12, 16, -22), ramp: 'brass', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
  add({ name: 'Engraved peaks', type: 'line', pts: turn([[18, -24], [22, -28], [25, -25.5], [28, -28.5], [32, -24]], -12, 16, -22), ramp: 'brass', tone: 2.3, w: 0.9, clip: plate.id });
  return { contact: { w: 66, a: 0.28 }, moves: { kind: 'turn', parts: [body.id], pivot: [0, -34], range: [-40, 40] }, hint: 'coin binoculars at a scenic lookout, a railing along the edge' };
}, { main: 'iron', accent: TURQ });

const domeTent = F('dome_tent', 'Dome tent', 'Tents and huts', ['tent', 'camp', 'modern'], ({ r, add, night }) => {
  const col = r.pick([TURQ, PEACH, 'butter']);
  const W = r.range(58, 68);
  const H = r.range(30, 36);
  const fly = add({ name: 'Tent', type: 'path', pts: [[-W / 2, 0], [-W / 2 + 4, -H * 0.55], [-W * 0.2, -H], [W * 0.2, -H], [W / 2 - 4, -H * 0.55], [W / 2, 0]], sharp: [0, 5], ramp: col, tone: 1.2, shade: 0.6, rim: 0.5, gloss: 0.25 });
  for (const k of [-0.25, 0.25]) add({ name: 'Pole line', type: 'line', pts: [[k * W * 1.6, 0], [k * W * 0.9, -H * 0.8], [0, -H - 1]], ramp: 'iron', tone: 1.6, w: 1, clip: fly.id });
  add({ name: 'Door', type: 'path', pts: [[-11, 0], [-9, -18], [0, -24], [9, -18], [11, 0]], sharp: [0, 4], ...(night ? { color: '#ffe6a8', flat: true } : { ramp: DEEP, tone: 2.2 }), shade: 0.3, outline: false, clip: fly.id });
  add({ name: 'Rolled flap', type: 'path', pts: tube([[-12, -17], [-4, -23.5]], 2.2, 2), ramp: col, tone: 1.8, shade: 0.4, rim: 0.4, cast: 0.4 });
  add({ name: 'Zip line', type: 'line', pts: [[0, -24], [0, 0]], ramp: col, tone: 2.6, w: 0.8, clip: fly.id });
  for (const sx of [-1, 1]) add({ name: 'Guy line', type: 'line', pts: [[sx * W * 0.32, -H * 0.62], [sx * (W / 2 + 10), 0]], ramp: BONE, tone: 2, w: 0.8 });
  // a folding camp chair and a camp lantern
  const cx = W / 2 + 18;
  for (const a of [-1, 1]) add({ name: 'Chair leg', type: 'line', pts: [[cx - 6 * a, 0], [cx + 6 * a, -12]], ramp: 'iron', tone: 1.5, w: 1.3 });
  add({ name: 'Chair seat', type: 'path', pts: [[cx - 8, -12], [cx + 8, -12], [cx + 7, -9], [cx - 7, -9]], ramp: col === TURQ ? PEACH : TURQ, tone: 1.1, shade: 0.4, rim: 0.4 });
  add({ name: 'Chair back', type: 'path', soft: false, pts: [[cx + 4, -12], [cx + 11, -27], [cx + 14, -26], [cx + 8, -11]], ramp: col === TURQ ? PEACH : TURQ, tone: 1, shade: 0.4, rim: 0.4 });
  const L = hangLantern(add, r, { x: -W / 2 - 8, y: -12, h: 11, w: 7, metal: 'iron', glass: 'cream', night, chain: 0, dome: false });
  add({ name: 'Lantern handle', type: 'line', pts: arc(-W / 2 - 8, -12, 2.4, 2.6, 180, 360, 6), ramp: 'iron', tone: 1.6, w: 0.9 });
  return { glow: night ? [L.glow, glowAt(0, -10, 60, '#ffe6a8', 0.3)] : undefined, moves: { kind: 'cloth', parts: [fly.id], pin: 'poles', amount: 0.15 }, contact: { w: W + 40, a: 0.3 }, hint: 'a modern dome tent with a camp chair and a lantern; glowing inside at night' };
}, { times: ['night'], main: TURQ, accent: PEACH });

const buggy = F('buggy', 'Dune buggy', 'Special', ['modern', 'vehicle', 'goofy'], ({ r, add, night }) => {
  const col = r.pick([PEACH, TURQ, 'butter']);
  for (const x of [-22, 22]) {
    add({ name: 'Tyre', type: 'ellipse', e: { cx: x, cy: -10, rx: 10, ry: 10 }, ramp: 'iron', tone: 2.1, shade: 0.5, rim: 0.5, gloss: 0.2 });
    add({ name: 'Tread', type: 'line', pts: arc(x, -10, 8, 8, 0, 360, 24), ramp: 'iron', tone: 2.6, w: 1.6 });
    add({ name: 'Wheel hub', type: 'ellipse', e: { cx: x, cy: -10, rx: 4.4, ry: 4.4 }, ramp: col, tone: 1, shade: 0.4, gloss: 0.4, rim: 0.4 });
  }
  const body = add({ name: 'Body', type: 'path', pts: [[-32, -14], [-34, -22], [-22, -26], [14, -26], [30, -20], [33, -14], [12, -12], [-12, -12]], sharp: [0, 5], ramp: col, tone: 1.15, shade: 0.6, rim: 0.55, gloss: 0.4 });
  add({ name: 'Stripe', type: 'path', soft: false, pts: rect(-34, -21, 33, -18.5), ramp: 'cream', tone: 0.5, outline: false, clip: body.id });
  add({ name: 'Seat', type: 'path', pts: [[-10, -26], [-12, -36], [-6, -38], [-4, -27]], ramp: DEEP, tone: 1.6, shade: 0.4, rim: 0.4 });
  add({ name: 'Roll cage', type: 'line', pts: [[-18, -26], [-14, -44], [8, -44], [14, -26]], ramp: 'iron', tone: 1.3, w: 2.2 });
  add({ name: 'Steering wheel', type: 'line', pts: arc(6, -32, 3, 3, 0, 360, 12), ramp: 'iron', tone: 1.6, w: 1.2 });
  add({ name: 'Headlight', type: 'ellipse', e: { cx: 30, cy: -23, rx: 2.6, ry: 2.6 }, ...(night ? { color: '#fff6d0', flat: true } : { ramp: 'cream', tone: 0.4 }), gloss: 0.6, rim: 0.4 });
  add({ name: 'Spare tyre', type: 'ellipse', e: { cx: -36, cy: -26, rx: 4, ry: 7 }, ramp: 'iron', tone: 2, shade: 0.5, rim: 0.4 });
  add({ name: 'Flag pole', type: 'line', pts: [[-16, -44], [-20, -62]], ramp: 'iron', tone: 1.5, w: 1 });
  const flag = add({ name: 'Flag', type: 'path', soft: false, pts: [[-20, -62], [-11, -59], [-19, -55]], ramp: 'coral', tone: 1, shade: 0.3, rim: 0.4 });
  return { glow: night ? [glowAt(38, -23, 70, '#fff2c8', 0.4)] : undefined, moves: { kind: 'cloth', parts: [flag.id], pin: 'left' }, contact: { w: 70, a: 0.3 }, hint: 'a chunky little dune buggy with a whip flag; its headlight on at night' };
}, { times: ['night'], main: PEACH, accent: 'iron' });

const rocket = F('rocket', 'Cartoon rocket', 'Special', ['goofy', 'cartoon', 'space', 'big'], ({ r, add }) => {
  const H = r.range(74, 86);
  const col = r.pick(['coral', TURQ, PEACH]);
  add({ name: 'Launch pad', type: 'path', soft: false, pts: rrect(-26, -6, 26, 0, 2), ramp: 'iron', tone: 1.4, shade: 0.5, rim: 0.4 });
  for (const sx of [-1, 1]) add({ name: 'Tower beam', type: 'path', soft: false, pts: rect(sx * 22 - 1.8, -H * 0.8, sx * 22 + 1.8, -6), ramp: 'iron', tone: 1.6, shade: 0.4, rim: 0.4 });
  add({ name: 'Tower arm', type: 'path', soft: false, pts: rect(14, -H * 0.62, 24, -H * 0.58), ramp: 'iron', tone: 1.5, shade: 0.4 });
  for (const sx of [-1, 1]) add({ name: 'Fin', type: 'path', pts: [[sx * 7, -24], [sx * 15, -14], [sx * 15, -6], [sx * 6, -12]], sharp: [2, 3], ramp: col, tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.3 });
  const { pts, sharp } = sym([[0, -H], [-5, -H + 10], [-9, -H + 26], [-9.5, -18], [-7, -9], [0, -9]], 0, [4]);
  const bd = add({ name: 'Rocket', type: 'path', pts, sharp, ramp: 'cream', tone: 0.6, shade: 0.6, rim: 0.55, gloss: 0.4 });
  add({ name: 'Nose cone', type: 'path', soft: false, pts: rect(-12, -H - 2, 12, -H + 12), ramp: col, tone: 1, shade: 0.4, outline: false, clip: bd.id });
  add({ name: 'Band', type: 'path', soft: false, pts: rect(-12, -26, 12, -22), ramp: col, tone: 1.1, outline: false, clip: bd.id });
  add({ name: 'Porthole', type: 'ellipse', e: { cx: 0, cy: -H * 0.58, rx: 4.4, ry: 4.4 }, ramp: 'sky', tone: 0.7, shade: 0.3, gloss: 0.7, rim: 0.5, edge: 0.5 });
  add({ name: 'Middle fin', type: 'path', soft: false, pts: [[-1.6, -18], [1.6, -18], [1.6, -6], [-1.6, -6]], ramp: col, tone: 1.4, shade: 0.4, rim: 0.4 });
  for (const [x, y, s] of [[-14, -6, 8], [12, -5, 7], [0, -2, 6]]) add({ name: 'Steam puff', type: 'ellipse', e: { cx: x, cy: y, rx: s, ry: s * 0.7 }, ramp: 'cream', tone: 0.3, shade: 0.35, rim: 0.5, alpha: 0.9 });
  return { contact: { w: 60, a: 0.3 }, moves: { kind: 'bob', amp: 0.6, period: 0.4, at: 'launch' }, hint: 'a cartoon rocket on its launch pad, steam puffing (purely for show)' };
}, { main: 'cream', accent: 'coral' });

// ---------- pots, signs, lamps ----------
const pottery = F('pottery', 'Painted pottery', 'Pots and jars', ['pot', 'clay', 'basket', 'breakable'], ({ r, add }) => {
  const kind = r.pick(['pots', 'basket']);
  if (kind === 'pots') {
    pot(add, r, { x: -10, h: r.range(24, 28), w: 0.95, kind: 'round', ramp: BONE, tone: 1.3, band: { at: 0.4, h: 5, ramp: ROCK, pat: DEEP }, pattern: 'zigzag', name: 'Painted pot' });
    pot(add, r, { x: 12, h: r.range(18, 22), w: 0.75, kind: 'jug', ramp: PEACH, tone: 1.5, band: { at: 0.45, h: 3.6, ramp: TURQ }, pattern: 'waves', handles: 'one', name: 'Water jug' });
    pot(add, r, { x: 26, h: 9, w: 1.2, kind: 'round', ramp: UMBER, tone: 1.3, band: { at: 0.4, h: 2.2, ramp: BONE }, name: 'Bowl' });
  } else {
    const bk = add({ name: 'Basket', type: 'path', soft: false, pts: rrect(-16, -16, 16, 0, 4), ramp: BONE, tone: 1.7, shade: 0.55, rim: 0.45, texture: 'weave', seed: r.int(1, 99) });
    add({ name: 'Woven band', type: 'path', soft: false, pts: rect(-17, -11, 17, -7), ramp: ROCK, tone: 1.4, outline: false, clip: bk.id });
    add({ name: 'Woven band', type: 'path', soft: false, pts: rect(-17, -5, 17, -3.5), ramp: TURQ, tone: 1.4, outline: false, clip: bk.id });
    add({ name: 'Rim', type: 'ellipse', e: { cx: 0, cy: -16, rx: 16.5, ry: 2.6 }, ramp: BONE, tone: 1.3, shade: 0.4, rim: 0.5 });
    for (const [x, ramp] of [[-6, 'coral'], [3, 'butter'], [9, ROCK]]) add({ name: 'Chili', type: 'path', pts: tube(smoothLine([[x, -16], [x + 2, -22], [x + 1, -27]], 2), 2, 1), ramp, tone: 1, shade: 0.4, gloss: 0.4, rim: 0.4 });
    pot(add, r, { x: 24, h: 18, w: 0.8, kind: 'tall', ramp: BONE, tone: 1.3, band: { at: 0.45, h: 4, ramp: DEEP }, pattern: 'zigzag', name: 'Tall vase' });
  }
  return { contact: { w: 52, a: 0.3 }, moves: { kind: 'breakable', pieces: 4 }, name: kind === 'pots' ? 'Painted pots' : 'Basket and vase', hint: 'painted clay pottery and a woven basket' };
}, { main: BONE, accent: ROCK });

const trailSign = F('trail_sign', 'Trail sign', 'Signs', ['sign', 'trail', 'warning'], ({ r, add }) => {
  const kind = r.pick(['arrows', 'rocks']);
  if (kind === 'arrows') {
    post(add, r, { h: 50, w: 4.4, ramp: WOOD, tone: 1.45 });
    [[-1, -44, TURQ], [1, -33, PEACH], [-1, -22, SAGE]].forEach(([dir, y, ramp]) => {
      const pts = turn([[0, y - 4], [dir * 26, y - 4], [dir * 31, y], [dir * 26, y + 4], [0, y + 4]], r.range(-4, 4), 0, y);
      const b = add({ name: 'Arrow board', type: 'path', soft: false, pts, ramp: WOOD, tone: 1, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
      add({ name: 'Painted stripe', type: 'path', soft: false, pts: rect(dir > 0 ? 4 : -24, y - 1.6, dir > 0 ? 24 : -4, y + 1.6), ramp, tone: 1.3, outline: false, clip: b.id });
    });
  } else {
    add({ name: 'Post', type: 'path', soft: false, pts: rect(-1.6, -40, 1.6, 0), ramp: 'iron', tone: 1.2, shade: 0.5, rim: 0.45 });
    const c = -42;
    const d = add({ name: 'Warning sign', type: 'path', pts: [[0, c - 15], [-15, c], [0, c + 15], [15, c]], ramp: 'butter', tone: 1.15, shade: 0.5, rim: 0.5, gloss: 0.2 });
    add({ name: 'Border', type: 'line', soft: false, pts: [[0, c - 12.6], [-12.6, c], [0, c + 12.6], [12.6, c], [0, c - 12.6]], ramp: DEEP, tone: 2.2, w: 1.4, clip: d.id });
    add({ name: 'Painted cliff', type: 'path', soft: false, pts: [[-8, c + 6], [-8, c - 5], [-3, c - 5], [-3, c + 6]], ramp: DEEP, tone: 2, outline: false, clip: d.id });
    for (const [x, y, s] of [[2, c - 3, 2.4], [5, c + 2, 1.8], [7.5, c + 6, 1.4]]) add({ name: 'Painted rock', type: 'ellipse', e: { cx: x, cy: y, rx: s, ry: s * 0.8 }, ramp: DEEP, tone: 2, outline: false, clip: d.id });
  }
  pebble(add, r, -8);
  sageTuft(add, r, 8);
  return { contact: { w: 24, a: 0.3 }, name: kind === 'arrows' ? 'Trail arrows' : 'Falling rocks sign', hint: 'a trail sign' };
}, { main: WOOD, accent: TURQ });

const oilLantern = F('oil_lantern', 'Oil lantern', 'Lamps and braziers', ['lamp', 'light', 'old west'], ({ r, add, night }) => {
  const kind = r.pick(['hook', 'pair']);
  if (kind === 'hook') {
    post(add, r, { h: 48, w: 4.4, ramp: WOOD, tone: 1.45 });
    add({ name: 'Hook arm', type: 'path', soft: false, pts: rect(-1, -44, 16, -41.5), ramp: WOOD, tone: 1.2, shade: 0.4, rim: 0.45 });
    add({ name: 'Brace', type: 'line', pts: [[1, -32], [10, -42]], ramp: WOOD, tone: 1.8, w: 1.4 });
    const L = hangLantern(add, r, { x: 13, y: -41.5, h: 15, w: 10, metal: 'iron', glass: 'butter', night, chain: 3, dome: false });
    rock(add, r, { x: -6, w: 12, h: 7, ramp: ROCK, tone: 1.4, cracks: 0, top: false });
    return { glow: night ? [L.glow] : undefined, moves: { kind: 'pendulum', parts: L.ids, pivot: [13, -41.5], len: 18, period: 1.5 }, contact: { w: 26, a: 0.3 }, name: 'Lantern on a hook', hint: 'an oil lantern on a hooked post; lit at night' };
  }
  const glows = [];
  for (const [x, h] of [[-8, 18], [9, 14]]) {
    const L = hangLantern(add, r, { x, y: -h - 0.6, h, w: h * 0.62, metal: r.pick(['iron', 'brass']), glass: 'butter', night, chain: 0, dome: false });
    add({ name: 'Handle', type: 'line', pts: arc(x, -h - 0.6, 3, 3.4, 180, 360, 6), ramp: 'iron', tone: 1.6, w: 1 });
    glows.push(L.glow);
  }
  return { glow: night ? glows : undefined, moves: { kind: 'flicker', amount: 0.15, at: 'night' }, contact: { w: 32, a: 0.3 }, name: 'Pair of oil lanterns', hint: 'two oil lanterns set down on the ground; lit at night' };
}, { times: ['night'], main: 'iron', accent: 'butter' });

export const FAMILIES = [tower, redBoulder, ledge, steps, petroglyph, cairn, juniper, sagebrush, cholla, wildflowers, ropeBridge, ropeFence, mineCart, mine, dynamite, saloon, trough, wheelBarrels, campfire, lookout, domeTent, buggy, rocket, pottery, trailSign, oilLantern];

// ---------- backgrounds ----------
export const SKY_HOURS = {
  dawn: [[0, '#7476bc'], [0.5, '#e09cae'], [0.82, '#ffc6a0'], [1, '#ffe0bc']],
  day: [[0, '#4c9ce0'], [0.55, '#88c8ee'], [0.85, '#cce6f0'], [1, '#f6eedc']],
  golden: [[0, '#5a86cc'], [0.5, '#e8b88a'], [0.85, '#ffac68'], [1, '#ffd08c']],
  dusk: [[0, '#34327a'], [0.45, '#a0609a'], [0.8, '#ff8664'], [1, '#ffaa74']],
  night: [[0, '#14183c'], [0.6, '#2a2c64'], [1, '#4c4080']],
};
const LIGHTS = {
  dawn: { tint: '#ff9a9a', a: 0.12, sun: { x: 0.2, y: 0.56, r: 14, c: '#ffe0b8' } },
  day: { sun: { x: 0.74, y: 0.14, r: 12, c: '#fffbe6' } },
  golden: { tint: '#ff9a40', a: 0.17, sun: { x: 0.84, y: 0.44, r: 16, c: '#ffdca0' } },
  dusk: { tint: '#7a4a8a', a: 0.27, sun: { x: 0.88, y: 0.6, r: 18, c: '#ffae86' } },
  night: { tint: '#1e2458', a: 0.52, moon: { x: 0.2, y: 0.16, r: 9, c: '#f4f0ff' } },
};
function blooms(layer, seed, w, n, ramps = ['coral', 'butter', PEACH]) {
  const out = [];
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.1, 0.9)) / n) * w;
    const y = layer.top(x) + r.range(3, 8);
    const ramp = r.pick(ramps);
    for (let k = 0; k < 3; k++) {
      const pts = [];
      const fx = x + (k - 1) * r.range(3.5, 5);
      const fy = y + (k % 2) * 1.4;
      for (let j = 0; j < 20; j++) {
        const a = (j / 20) * Math.PI * 2;
        const kk = 0.7 + 0.3 * Math.cos(a * 5);
        pts.push([fx + Math.cos(a) * 2.2 * kk, fy + Math.sin(a) * 2.2 * kk]);
      }
      out.push({ id: `b${out.length + 1}`, name: 'Bloom', type: 'path', soft: false, pts, ramp, tone: 1, flat: true, outline: false });
    }
  }
  return out;
}
function snowTops(layer, w, above) {
  const out = [];
  let run = [];
  const flush = () => {
    if (run.length > 3) {
      const top = run.map(([x, y]) => [x, y - 0.6]);
      const bot = run.map(([x, y], i) => [x, y + 3 + 2.4 * Math.sin((i / (run.length - 1)) * Math.PI) + (i % 3 === 1 ? 1.6 : 0)]).reverse();
      out.push({ id: `w${out.length + 1}`, name: 'Snow', type: 'path', soft: false, pts: [...top, ...bot], ramp: BONE, tone: 0.3, flat: true, outline: false });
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
const sageAlong = (layer, seed, w, n, tone = 1.6) => alongTop(layer, seed, w, { n, gap: w / n * 0.6, draw: (add, x, y, r) => add({ name: 'Sage', type: 'path', pts: unionPts([{ x: x - 4, y: y - 2, r: 5 }, { x: x + 2, y: y - 4, r: 6 }, { x: x + 7, y: y - 1.5, r: 4.4 }], 24, y + 4), ramp: SAGE, tone, flat: true, outline: false }) });

const canyonBg = bgFamily(THEME, 'canyon', 'Red canyon', (s, seed) => {
  const W = VIEW.w;
  const far = mesaLayer(s + 1, W, { n: 3, h: 40, ramp: PEACH, tone: 1.2, dark: 1.8, bands: 2, flatland: 6, edge: 2 });
  const walls = mesaLayer(s + 2, W, { n: 2, h: 90, ramp: ROCK, cap: UMBER, tone: 1.45, dark: 2.3, bands: 4 });
  const river = layerBench();
  bodyUnder(river.add, lineOf(() => 0, W, 40), W, 160, { name: 'Canyon floor', ramp: PEACH, tone: 1.6 });
  river.add({ name: 'River', type: 'path', soft: false, pts: [...lineOf((x) => 3 + 2 * Math.sin((2 * Math.PI * 2 * x) / W), W, 12), ...lineOf((x) => 14 + 2 * Math.sin((2 * Math.PI * 2 * x) / W + 1), W, 12).reverse()], ramp: TURQ, tone: 1.2, flat: true, outline: false });
  for (let i = 0; i < 8; i++) river.add({ name: 'Shine', type: 'line', pts: [[i * 60 + 12, 8], [i * 60 + 34, 8]], color: 'rgba(255,255,255,0.55)', w: 1 });
  sageAlong({ add: river.add, top: () => 0 }, s + 3, W, 6, 1.7);
  const near = hillLayer(s + 4, W, { amp: 7, ramp: ROCK, tone: 1.6, dark: 2.3, waves: [2, 3, 5] });
  alongTop(near, s + 5, W, { n: 4, gap: 90, draw: (add, x, y, r) => rock(add, r, { x, y: y + 6, w: r.range(20, 28), h: r.range(12, 16), ramp: ROCK, ramp2: PEACH, tone: 1.5, bands: 2, cracks: 0 }) });
  sageAlong(near, s + 6, W, 5, 1.5);
  const fg = layerBench();
  fg.add({ name: 'Rock pillar', type: 'path', pts: [[-30, 2], [-30, -170], [-10, -180], [14, -150], [24, -80], [40, -40], [56, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Rock pillar', type: 'path', pts: [[430, 2], [448, -60], [460, -120], [490, -140], [510, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'canyon', name: 'Red canyon', seed, tags: ['canyon', 'river', 'cliffs'], hint: 'banded red canyon walls over a turquoise river',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 7, W, { n: 3, y: -90, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Far rim', depth: 0.15, scroll: 0.2, y: 150, w: W, haze: 0.5, shapes: far.shapes },
      { id: 'walls', name: 'Canyon walls', depth: 0.4, scroll: 0.4, y: 212, w: W, haze: 0.18, shapes: walls.shapes },
      { id: 'river', name: 'River', depth: 0.62, scroll: 0.62, y: 222, w: W, haze: 0.06, shapes: river.shapes },
      { id: 'near', name: 'Near rocks', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['walls', 'river'], colour: '#ffe2cc', alpha: 0.35, y: 210, h: 16, kind: 'dust' }],
    foreground: [{ id: 'pillars', name: 'Rock pillars', scroll: 1.35, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { spring: { layers: { near: blooms(near, s + 8, W, 6) } }, winter: { layers: { far: snowTops(far, W, -26), walls: snowTops(walls, W, -62) } } },
  });
});

const buttesBg = bgFamily(THEME, 'buttes', 'Butte valley', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 5, h: 34, ramp: DEEP, tone: 0.7, dark: 1.1, round: 0.6, edge: 1.4 });
  const buttes = layerBench();
  const r = seeded(s + 2);
  const bTop = () => 0;
  bodyUnder(buttes.add, lineOf(bTop, W, 40), W, 160, { name: 'Plain', ramp: PEACH, tone: 1.4 });
  for (let i = 0; i < 3; i++) {
    const x = (i + r.range(0.2, 0.8)) * (W / 3);
    const h = r.range(60, 96);
    const w = r.range(18, 40);
    buttes.add({ name: 'Butte talus', type: 'path', pts: [[x - w * 1.3, 2], [x - w * 0.62, -h * 0.28], [x + w * 0.62, -h * 0.28], [x + w * 1.3, 2]], ramp: ROCK, tone: 1.6, flat: true, outline: false });
    buttes.add({ name: 'Butte', type: 'path', soft: false, pts: [[x - w / 2, -h * 0.25], [x - w / 2 + 2, -h], [x + w / 2 - 2, -h], [x + w / 2, -h * 0.25]], ramp: ROCK, tone: 1.4, flat: true, outline: false });
    buttes.add({ name: 'Butte shade', type: 'path', soft: false, pts: [[x + w * 0.12, -h + 1], [x + w / 2 - 2, -h], [x + w / 2, -h * 0.25], [x + w * 1.3, 2], [x + w * 0.4, 2], [x + w * 0.2, -h * 0.26]], ramp: ROCK, tone: 2.3, flat: true, outline: false });
    buttes.add({ name: 'Band', type: 'path', soft: false, pts: rect(x - w / 2, -h * 0.66, x + w / 2, -h * 0.6), ramp: PEACH, tone: 1.6, flat: true, outline: false, alpha: 0.8 });
  }
  const mid = duneLayer(s + 3, W, { n: 4, amp: 12, ramp: PEACH, lit: 1.5, dark: 2.3, ripples: 1, wave: 2 });
  sageAlong(mid, s + 4, W, 6, 1.6);
  const near = hillLayer(s + 5, W, { amp: 4, ramp: UMBER, tone: 1.4, dark: 2, waves: [2, 5] });
  near.add({ name: 'Dirt road', type: 'path', soft: false, pts: [...lineOf((x) => near.top(x) + 6, W, 12), ...lineOf((x) => near.top(x) + 14, W, 12).reverse()], ramp: PEACH, tone: 1.3, flat: true, outline: false });
  alongTop(near, s + 6, W, { n: 3, gap: 140, draw: (add, x, y, rr) => rock(add, rr, { x, y: y + 4, w: rr.range(14, 20), h: rr.range(8, 11), ramp: ROCK, tone: 1.5, bands: 1, cracks: 0 }) });
  const fg = layerBench();
  fg.add({ name: 'Juniper', type: 'path', pts: unionPts([{ x: 30, y: -120, r: 34 }, { x: -6, y: -96, r: 28 }, { x: 60, y: -96, r: 24 }, { x: 20, y: -150, r: 22 }], 36), ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Juniper trunk', type: 'path', pts: [[10, 2], [16, -70], [26, -96], [34, -94], [28, -66], [30, 2]], ramp: DEEP, tone: 2.8, flat: true, outline: false });
  fg.add({ name: 'Rock', type: 'path', pts: [[400, 2], [420, -22], [470, -30], [510, -20], [510, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'buttes', name: 'Butte valley', seed, tags: ['buttes', 'valley', 'road'], hint: 'lone red buttes standing on a wide plain, a dirt road in front',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 7, W, { n: 3, y: -94, scale: 1, flat: 0.5 }) },
      { id: 'far', name: 'Far ranges', depth: 0.12, scroll: 0.18, y: 176, w: W, haze: 0.55, shapes: far.shapes },
      { id: 'buttes', name: 'Buttes', depth: 0.35, scroll: 0.35, y: 202, w: W, haze: 0.22, shapes: buttes.shapes },
      { id: 'mid', name: 'Red dunes', depth: 0.6, scroll: 0.6, y: 228, w: W, haze: 0.08, shapes: mid.shapes },
      { id: 'near', name: 'The road', depth: 0.85, scroll: 0.85, y: 252, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'buttes'], colour: '#ffe6d0', alpha: 0.4, y: 184, h: 14, kind: 'dust' }],
    foreground: [{ id: 'juniper', name: 'Juniper and rock', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { spring: { layers: { mid: blooms(mid, s + 8, W, 6) } }, winter: { layers: { buttes: snowTops({ top: (x) => { let y = 0; for (const sh of buttes.shapes) if (sh.name === 'Butte') { const xs = sh.pts.map((p) => p[0]); if (x >= Math.min(...xs) + 2 && x <= Math.max(...xs) - 2) y = Math.min(y, Math.min(...sh.pts.map((p) => p[1]))); } return y; } }, W, -40) } } },
  });
});

const gulchBg = bgFamily(THEME, 'gulch', 'Gold-rush gulch', (s, seed) => {
  const W = VIEW.w;
  const cliffs = mesaLayer(s + 1, W, { n: 2, h: 70, ramp: ROCK, cap: UMBER, tone: 1.3, dark: 2.1, bands: 3, edge: 2.4 });
  const town = layerBench();
  bodyUnder(town.add, lineOf(() => 0, W, 40), W, 160, { name: 'Street', ramp: PEACH, tone: 1.45 });
  const r = seeded(s + 2);
  let x = 10;
  const lamps = [];
  while (x < W - 30) {
    const bw = r.range(30, 46);
    const bh = r.range(30, 48);
    const steps = r.chance(0.5);
    const top = steps ? [[x, -bh + 6], [x + bw * 0.2, -bh + 6], [x + bw * 0.2, -bh], [x + bw * 0.8, -bh], [x + bw * 0.8, -bh + 6], [x + bw, -bh + 6]] : [[x, -bh], [x + bw, -bh]];
    town.add({ name: 'False front', type: 'path', soft: false, pts: [[x, 2], ...top, [x + bw, 2]], ramp: r.pick([UMBER, WOOD, TURQ]), tone: r.range(1.5, 1.9), flat: true, outline: false });
    town.add({ name: 'Porch', type: 'path', soft: false, pts: rect(x - 2, -14, x + bw + 2, -11), ramp: WOOD, tone: 2.2, flat: true, outline: false });
    for (const wx of [x + bw * 0.28, x + bw * 0.72]) {
      town.add({ name: 'Window', type: 'path', soft: false, pts: rect(wx - 3.5, -bh * 0.62, wx + 3.5, -bh * 0.4), ramp: DEEP, tone: 2.2, flat: true, outline: false });
      lamps.push({ layer: 'town', x: wx, y: -bh * 0.51, r: 14, c: '#ffd890', k: 0.6 });
    }
    x += bw + r.range(4, 14);
  }
  const tx = W * 0.82;
  town.add({ name: 'Water tower', type: 'path', soft: false, pts: rrect(tx - 10, -76, tx + 10, -56, 3), ramp: WOOD, tone: 1.9, flat: true, outline: false });
  town.add({ name: 'Water tower legs', type: 'path', soft: false, pts: [[tx - 9, 2], [tx - 6, -56], [tx + 6, -56], [tx + 9, 2]], ramp: WOOD, tone: 2.2, flat: true, outline: false });
  const near = hillLayer(s + 3, W, { amp: 2, ramp: PEACH, tone: 1.7, dark: 2.2, waves: [3] });
  for (let i = 0; i < 4; i++) {
    const px = i * (W / 4) + 50;
    near.add({ name: 'Hitching post', type: 'path', soft: false, pts: rect(px - 1.5, near.top(px) - 14, px + 1.5, near.top(px) + 3), ramp: WOOD, tone: 1.8, flat: true, outline: false });
    near.add({ name: 'Hitching post', type: 'path', soft: false, pts: rect(px + 28.5, near.top(px) - 14, px + 31.5, near.top(px) + 3), ramp: WOOD, tone: 1.8, flat: true, outline: false });
    near.add({ name: 'Rail', type: 'path', soft: false, pts: rect(px - 2, near.top(px) - 14, px + 32, near.top(px) - 11.5), ramp: WOOD, tone: 1.6, flat: true, outline: false });
  }
  alongTop(near, s + 4, W, { n: 3, gap: 120, draw: (add, bx, by, rr) => barrel(add, rr, { x: bx, y: by + 4, h: 14, w: 0.75, ramp: WOOD, hoop: 'iron', staves: 4, tone: 1.4 }) });
  const fg = layerBench();
  fg.add({ name: 'Wagon wheel', type: 'line', pts: arc(30, -40, 40, 40, 0, 360, 36), ramp: DEEP, tone: 2.7, w: 6 });
  for (let k = 0; k < 5; k++) fg.add({ name: 'Spoke', type: 'line', pts: [[30 + Math.cos(k * 36 * DEG) * 40, -40 + Math.sin(k * 36 * DEG) * 40], [30 - Math.cos(k * 36 * DEG) * 40, -40 - Math.sin(k * 36 * DEG) * 40]], ramp: DEEP, tone: 2.7, w: 3 });
  fg.add({ name: 'Hub', type: 'ellipse', e: { cx: 30, cy: -40, rx: 8, ry: 8 }, ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Sand lip', type: 'path', pts: [[380, 2], [420, -16], [480, -20], [510, 2]], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'gulch', name: 'Gold-rush gulch', seed, tags: ['town', 'old west', 'cliffs'], hint: 'an old-west main street of false fronts under red cliffs; windows lit at night',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 5, W, { n: 3, y: -90, scale: 0.9, flat: 0.45 }) },
      { id: 'cliffs', name: 'Red cliffs', depth: 0.2, scroll: 0.25, y: 190, w: W, haze: 0.35, shapes: cliffs.shapes },
      { id: 'town', name: 'Main street', depth: 0.5, scroll: 0.5, y: 226, w: W, haze: 0.1, shapes: town.shapes },
      { id: 'near', name: 'Hitching posts', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['cliffs', 'town'], colour: '#ffe2cc', alpha: 0.35, y: 196, h: 16, kind: 'dust' }],
    foreground: [{ id: 'wheel', name: 'Wagon wheel', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: { ...LIGHTS, dusk: { ...LIGHTS.dusk, lamps: lamps.slice(0, 5) }, night: { ...LIGHTS.night, lamps } },
    seasons: { winter: { layers: { cliffs: snowTops(cliffs, W, -40) } } },
  });
});
export const BACKGROUNDS = [canyonBg, buttesBg, gulchBg];

// ---------- effects ----------
const FX = (id, name, o) => fxOf(THEME, id, name, o);
export const EFFECTS = [
  FX('red_dust', 'Red dust gust', {
    cat: 'ambient', element: 'earth', size: 'big', loop: true, dur: 2.4, tags: ['weather', 'dust', 'wind'],
    layers: [
      { name: 'Gust', kind: 'smear', t0: 0, t1: 1.3, x: -10, y: -18, s0: 58, s1: 70, a0: 0.5, a1: 0, from: -100, to: -62, thick: 2.4, color: '#f2b494', core: '#fff0e4', ease: 'smooth' },
      { name: 'Dust', kind: 'motes', t0: 0, t1: 2.4, x: -26, y: -8, n: 16, s0: 3.2, s1: 2.4, a0: 1, a1: 0, spread0: 6, spread1: 80, squash: 0.2, sway: 12, swayHz: 0.8, rise: 6, seed: 19, color: '#e99567', core: '#fff0e4', ease: 'linear' },
      { name: 'Dust haze', kind: 'glow', t0: 0, t1: 2.4, y: -6, s0: 30, s1: 80, a0: 0.3, a1: 0, squash: 0.14, color: '#efccaf', core: '#fff4ec', ease: 'smooth' },
    ],
  }),
  FX('falling_pebbles', 'Falling pebbles', {
    cat: 'ambient', element: 'earth', size: 'hit', loop: true, dur: 1.8, tags: ['rocks', 'cliff'],
    layers: [
      { name: 'Pebbles', kind: 'shards', t0: 0, t1: 1, y: -60, n: 5, s0: 3, s1: 3, a0: 1, a1: 0, thick: 3, seed: 3, color: '#d0643a' },
      { name: 'Dust trail', kind: 'motes', t0: 0, t1: 1.8, y: -60, n: 10, s0: 3, s1: 2, a0: 0.9, a1: 0, spread0: 2, spread1: 10, fall: 60, sway: 3, seed: 11, color: '#efccaf', core: '#fff4ec', ease: 'linear' },
      { name: 'Landing puff', kind: 'glow', t0: 1, t1: 1.8, y: -2, s0: 4, s1: 18, a0: 0.6, a1: 0, squash: 0.4, color: '#efccaf', core: '#fff4ec' },
    ],
  }),
  FX('campfire_sparks', 'Campfire sparks', {
    cat: 'ambient', element: 'fire', size: 'hit', loop: true, dur: 1.8, tags: ['fire', 'camp', 'night'],
    layers: [
      { name: 'Sparks', kind: 'embers', t0: 0, t1: 1.8, y: -18, n: 10, s0: 2.2, s1: 1.4, a0: 1, a1: 0, spread0: 2, spread1: 10, rise: 50, sway: 4, seed: 7, color: '#ffb070', core: '#fff4c8', ease: 'linear' },
      { name: 'Warm glow', kind: 'glow', t0: 0, t1: 1.8, y: -12, s0: 22, s1: 26, a0: 0.4, a1: 0.1, color: '#ffa850', core: '#fff0c8', add: true, ease: 'smooth' },
      { name: 'Smoke', kind: 'motes', t0: 0.3, t1: 1.8, y: -34, n: 5, s0: 6, s1: 9, a0: 0.4, a1: 0, spread0: 2, spread1: 8, rise: 30, sway: 6, seed: 23, color: '#d8ccd0', core: '#f4eef0', ease: 'linear' },
    ],
  }),
  FX('rockslide', 'Rockslide', {
    cat: 'impact', element: 'earth', size: 'big', dur: 1, tags: ['rocks', 'hit', 'big'],
    layers: [
      { name: 'Shake ring', kind: 'ring', t0: 0, t1: 0.6, y: -2, s0: 6, s1: 52, a0: 0.9, a1: 0, squash: 0.3, thick: 7, color: '#d9a07e', core: '#fff0e4' },
      { name: 'Rocks', kind: 'shards', t0: 0, t1: 0.7, y: -14, n: 9, s0: 6, s1: 40, a0: 1, a1: 0, thick: 5, seed: 13, color: '#d0643a' },
      { name: 'Dust cloud', kind: 'glow', t0: 0.05, t1: 1, y: -14, s0: 10, s1: 46, a0: 0.8, a1: 0, squash: 0.6, color: '#efccaf', core: '#fff4ec' },
      { name: 'Grit', kind: 'motes', t0: 0.05, t1: 1, y: -16, n: 12, s0: 3, s1: 2.2, a0: 1, a1: 0, spread0: 4, spread1: 44, rise: 10, fall: 24, seed: 29, color: '#e99567', core: '#fff0e4' },
      { name: 'Flash', kind: 'flash', t0: 0, t1: 0.18, s0: 1, s1: 1, a0: 0.14, a1: 0, color: '#fff0e4' },
    ],
  }),
  FX('echo', 'Canyon echo', {
    cat: 'magic', element: 'wind', size: 'hit', dur: 1.4, tags: ['sound', 'echo', 'cute'],
    layers: [
      { name: 'Echo', kind: 'ring', t0: 0, t1: 0.8, y: -24, s0: 6, s1: 34, a0: 0.8, a1: 0, thick: 3, color: '#74c9bb', core: '#ffffff' },
      { name: 'Echo, again', kind: 'ring', t0: 0.3, t1: 1.1, y: -24, s0: 6, s1: 30, a0: 0.6, a1: 0, thick: 2.6, color: '#74c9bb', core: '#ffffff' },
      { name: 'Echo, softer', kind: 'ring', t0: 0.6, t1: 1.4, y: -24, s0: 6, s1: 26, a0: 0.4, a1: 0, thick: 2.2, color: '#74c9bb', core: '#ffffff' },
      { name: 'Notes', kind: 'sparkles', t0: 0, t1: 1.4, y: -24, n: 6, s0: 3, s1: 2, a0: 1, a1: 0, spread0: 6, spread1: 30, rise: 10, seed: 5, color: '#afdace', core: '#ffffff' },
    ],
  }),
  FX('gem_glint', 'Gem glint', {
    cat: 'pickup', element: 'stars', size: 'tap', dur: 0.8, tags: ['gem', 'ore', 'mine'],
    layers: [
      { name: 'Glint', kind: 'star', t0: 0, t1: 0.5, y: -8, n: 4, s0: 3, s1: 16, a0: 1, a1: 0, r0: 0, r1: 30, color: '#74c9bb' },
      { name: 'Gem glow', kind: 'glow', t0: 0, t1: 0.6, y: -8, s0: 4, s1: 14, a0: 0.9, a1: 0, color: '#3cb4ac', core: '#e8fffa', add: true },
      { name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 0.8, y: -8, n: 6, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 18, rise: 6, seed: 2, color: '#afdace', core: '#ffffff' },
    ],
  }),
];

// ---------- what's saved ----------
export const PICKS = {
  props: [
    ['rock_tower', 1, ['winter']], ['rock_tower', 3, ['winter']], ['rock_tower', 8], ['red_boulder', 1, ['winter']], ['red_boulder', 2],
    ['ledge', 1, ['winter']], ['rock_steps', 1], ['petroglyph', 1], ['cairn', 1],
    ['juniper', 1, ['winter']], ['juniper', 2, ['winter']], ['sagebrush', 1, ['autumn', 'winter']], ['cholla', 1, ['spring']], ['cholla', 2, ['spring']],
    ['wildflowers', 1, ['spring']], ['wildflowers', 3, ['spring']],
    ['rope_bridge', 1], ['rope_fence', 1], ['mine_cart', 1], ['mine_entrance', 1, ['night']], ['dynamite', 1],
    ['saloon_front', 1, ['night']], ['saloon_front', 2], ['trough', 1], ['trough', 2], ['wheel_barrels', 1], ['campfire', 1, ['night']],
    ['lookout', 1], ['dome_tent', 1, ['night']], ['dome_tent', 2], ['buggy', 1, ['night']], ['rocket', 1],
    ['pottery', 1], ['pottery', 3], ['trail_sign', 1], ['trail_sign', 2], ['oil_lantern', 1, ['night']], ['oil_lantern', 2, ['night']],
  ],
  backgrounds: [['canyon', 1], ['buttes', 1], ['gulch', 1]],
};
