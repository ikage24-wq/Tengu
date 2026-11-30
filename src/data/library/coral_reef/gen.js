// Coral reef (docs/library.md, pack 4 "Water and coast"): bright corals, sun rays. The theme's generators: its prop
// families (each `draft(seed, params, { time })` a whole library prop, pure and seeded, never Math.random), its
// background sets (the surface from below, light shafts, reefs far to near) and its effects. Undersea things don't
// change with the seasons; what glows has its night look. Any era mixes in: an old amphora, a brass diving helmet, a
// mooring buoy, a mermaid-town lamp post.
// PICKS are the drafts saved into props/, backgrounds/ and fx/ (tools/zz-lib-water-save.mjs writes them).
import { family, makePalette, mound, rock, shell, starfish, chest, anchor, lantern, body, blob, line, glint, rrect, ovalPts, arcPts, sym, spine, ribbonOf, turn, starPts, wavePts, lumpPts, leafPts, lerp, DEG } from '../beach/kit.js';
import { branchCoral, domeCoral, seaFan, tubes, tableCoral, anemone, giantClam, urchin, seaGrass } from '../beach/kitsea.js';
import { VIEW, layerBench, tileWave, lineOf, bodyUnder, band, edgeLine, alongTop, waterSkies, surfaceFromBelow, lightShafts, seaFloor, reefLine, bgSet, bgFamily, fxOf, seeded } from '../beach/scenery.js';

export const THEME = 'coral_reef';
export const PALETTE = makePalette(THEME, {
  coral: '#ff8aa8', sun: '#ffd45a', sea: '#2ab0d8', orange: '#ff7448', purple: '#b48ae8', teal: '#3ac8a8', grass: '#6ab85a',
  sand: { c: '#f2e2c0', light: true, s: 0.45 }, rock: { c: '#9a90b0', s: 0.14 }, shell: { c: '#f4b8cc', light: true, s: 0.8, l: 0.8 },
  wood: '#a8784e', deep: '#2e4a8a', pearl: { c: '#eeeef8', light: true, s: 0.25 },
});
const P = (k) => `${THEME}_${k}`;
const [CORAL, SUN, SEA, ORANGE, PURPLE, TEAL, GRASS, SAND, ROCK, SHELL, WOOD, DEEP, PEARL] = ['coral', 'sun', 'sea', 'orange', 'purple', 'teal', 'grass', 'sand', 'rock', 'shell', 'wood', 'deep', 'pearl'].map(P);
const BRIGHT = [CORAL, SUN, ORANGE, PURPLE, TEAL];
const F = (id, name, cat, tags, draw, o = {}) => family(THEME, id, name, cat, tags, draw, { main: o.main ?? CORAL, ...o });
const { sin, cos, abs, min, max, PI } = Math;
// (a reef rock base for a coral to grow on: a low lilac boulder)
const base = (add, r, w = 30, h = 9, x = 0) => rock(add, r, { x, y: 0, w, h, ramp: ROCK, tone: 1.4, wet: 0.15, cracks: 1, texture: 'speckle' });

// ---------- corals ----------
const branchy = F('branch_coral', 'Branching coral', 'Corals', ['coral', 'reef', 'plant'], ({ r, q, add }) => {
  base(add, r, 34, 8);
  branchCoral(add, r, { x: 0, y: -5, s: q.s, kind: q.kind, ramp: q.c, tone: 0.95 });
  if (q.kind !== 'pillar') seaGrass(add, r, { x: 14, y: 0, n: 3, h: 14, w: 2.6, spread: 6, ramp: GRASS, tone: 1.1 });
  return { name: { branch: 'Branching coral', staghorn: 'Staghorn coral', pillar: 'Pillar coral' }[q.kind], main: q.c, contact: { w: 34, a: 0.25 }, moves: { kind: 'sway', amount: 0.06, period: 3 } };
}, { spec: { kind: ['branch', 'staghorn', 'pillar'], c: BRIGHT, s: [0.95, 1.2] } });

const dome = F('dome_coral', 'Brain coral', 'Corals', ['coral', 'reef', 'round'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 40, h: 4, ramp: SAND, tone: 1.2 });
  domeCoral(add, r, { x: 0, y: -1, s: q.s, kind: q.kind, ramp: q.c, tone: q.kind === 'bubble' ? 0.6 : 1 });
  if (q.kind !== 'bubble') branchCoral(add, r, { x: 16 * q.s, y: 0, s: 0.45, kind: 'pillar', ramp: q.c2, tone: 1 });
  shell(add, r, { x: -17 * q.s, y: 0.3, s: 6, kind: 'scallop', ramp: SHELL });
  starfish(add, r, { x: -11 * q.s, y: 0.6, s: 8, ramp: q.c === ORANGE ? SUN : ORANGE, tone: 0.9 });
  return { name: { brain: 'Brain coral', bubble: 'Bubble coral', mushroom: 'Mushroom coral' }[q.kind], main: q.c, contact: { w: 36, a: 0.25 } };
}, { spec: { kind: ['brain', 'bubble', 'mushroom'], c: [SUN, TEAL, CORAL, PURPLE, PEARL], c2: BRIGHT, s: [0.95, 1.15] } });

const fans = F('sea_fan', 'Sea fan', 'Corals', ['coral', 'fan', 'reef', 'sway'], ({ r, q, add }) => {
  base(add, r, 26, 8);
  seaFan(add, r, { x: 0, y: -5, s: q.s, kind: q.kind, ramp: q.c, tone: 1 });
  urchin(add, r, { x: 11, y: 0.4, s: 0.45, ramp: PURPLE, tone: 1 });
  return { name: { fan: 'Sea fan', whip: 'Sea whips', plume: 'Feather plume' }[q.kind], main: q.c, contact: { w: 28, a: 0.25 }, moves: { kind: 'bend', amount: 0.35, period: 2.6 } };
}, { spec: { kind: ['fan', 'whip', 'plume'], c: [PURPLE, CORAL, ORANGE, SUN], s: [1, 1.25] } });

const sponges = F('tube_sponge', 'Tube coral', 'Corals', ['coral', 'sponge', 'reef', 'tube'], ({ r, q, add }) => {
  base(add, r, 32, 8);
  tubes(add, r, { x: 0, y: -5, s: q.s, kind: q.kind, ramp: q.c, tone: 1, inner: q.kind === 'organ' ? null : q.c2 });
  seaGrass(add, r, { x: -15, y: 0, n: 3, h: 13, w: 2.4, spread: 6, ramp: GRASS, tone: 1.1 });
  return { name: { organ: 'Organ-pipe coral', vase: 'Vase sponge', barrel: 'Barrel sponge' }[q.kind], main: q.c, contact: { w: 34, a: 0.25 } };
}, { spec: { kind: ['organ', 'vase', 'barrel'], c: [PURPLE, ORANGE, CORAL, SUN, TEAL], c2: [SUN, PEARL, SHELL], s: [0.95, 1.15] } });

const tables = F('table_coral', 'Table coral', 'Corals', ['coral', 'reef', 'flat'], ({ r, q, add }) => {
  base(add, r, 30, 7);
  tableCoral(add, r, { x: 0, y: -4, s: q.s, kind: q.kind, ramp: q.c, tone: 1 });
  if (q.kind !== 'ruffle') anemone(add, r, { x: 10, y: -1, s: 0.42, ramp: CORAL, tip: SHELL });
  starfish(add, r, { x: -12, y: 0.5, s: 7.5, ramp: SUN, tone: 0.9 });
  return { name: { table: 'Table coral', plates: 'Plate coral', ruffle: 'Ruffle coral' }[q.kind], main: q.c, contact: { w: 40, a: 0.25 } };
}, { spec: { kind: ['table', 'plates', 'ruffle'], c: [TEAL, SUN, GRASS, ORANGE], s: [0.95, 1.15] } });

// ---------- anemones, clams, urchins ----------
const anemones = F('anemone', 'Anemone', 'Sea life', ['anemone', 'reef', 'soft'], ({ r, q, add, night }) => {
  base(add, r, 30, 7);
  const lit = night && q.kind === 'glow';
  const a = anemone(add, r, { x: q.kind === 'double' ? -6 : 0, y: -4, s: q.kind === 'tall' ? 1 : 1.1, ramp: lit ? TEAL : q.c, tip: lit ? PEARL : q.tip, tone: lit ? 0.5 : 1, tall: q.kind === 'tall' });
  if (q.kind === 'double') anemone(add, r, { x: 9, y: -1, s: 0.62, ramp: q.tip === SHELL ? SUN : CORAL, tip: PEARL, tone: 0.9 });
  else shell(add, r, { x: 13, y: 0.3, s: 6, kind: 'cowrie', ramp: SHELL });
  const glow = q.kind === 'glow' && night ? [{ x: 0, y: a.cy, r: 70, c: '#9ff8e8', k: 0.5 }] : [];
  return { name: { puff: 'Puffy anemone', tall: 'Tall anemone', double: 'Anemone pair', glow: 'Glowing anemone' }[q.kind], main: q.c, glow, contact: { w: 30, a: 0.25 }, moves: { kind: q.kind === 'glow' && night ? 'glow' : 'sway', amount: 0.08, period: 2.4 } };
}, { night: true, spec: { kind: ['puff', 'tall', 'double', 'glow'], c: [CORAL, PURPLE, TEAL, ORANGE], tip: [SHELL, SUN, PEARL] } });

const clams = F('giant_clam', 'Giant clam', 'Sea life', ['clam', 'pearl', 'reef', 'treasure'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 40, h: 4, ramp: SAND, tone: 1.2 });
  giantClam(add, r, { x: 0, y: -1, s: q.s, ramp: q.shell, mantle: q.mantle, open: q.kind === 'closed' ? 0 : q.kind === 'pearl' ? 1 : 0.55, pearl: q.kind === 'pearl' ? PEARL : null });
  seaGrass(add, r, { x: -18, y: 0, n: 3, h: 12, w: 2.4, spread: 5, ramp: GRASS });
  if (q.kind === 'pearl') glint(add, 6, -22 * q.s, 3, PEARL);
  return { name: { pearl: 'Giant clam with a pearl', open: 'Giant clam', closed: 'Giant clam, shut' }[q.kind], main: q.shell, contact: { w: 32, a: 0.28 }, tags: q.kind === 'pearl' ? ['pickup'] : [] };
}, { spec: { kind: ['pearl', 'open', 'closed'], shell: [ROCK, SAND, PEARL], mantle: [SEA, PURPLE, TEAL], s: [0.95, 1.15] } });

const urchins = F('urchin', 'Sea urchin', 'Sea life', ['urchin', 'reef', 'spiky'], ({ r, q, add }) => {
  if (q.kind === 'rock') {
    base(add, r, 38, 14);
    urchin(add, r, { x: -6, y: -11, s: 0.8, ramp: q.c, tone: 1 });
    urchin(add, r, { x: 9, y: -8, s: 0.55, ramp: q.c2, tone: 0.9 });
  } else {
    mound(add, r, { x: 0, y: 0, w: 34, h: 4, ramp: SAND, tone: 1.2 });
    urchin(add, r, { x: 0, y: -1, s: 1.1, ramp: q.c, tone: 1 });
    add({ name: 'Pebble', type: 'path', pts: lumpPts(r, 9, -1.6, 3, 1.9, 0.1, 9, 0.4), ramp: ROCK, tone: 1.2, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
  }
  shell(add, r, { x: -15, y: 0.4, s: 5.5, kind: 'clam', ramp: SHELL });
  seaGrass(add, r, { x: 15, y: 0, n: 3, h: 11, w: 2.4, spread: 5, ramp: GRASS });
  return { name: q.kind === 'rock' ? 'Urchins on a rock' : 'Sea urchin', main: q.c, contact: { w: 30, a: 0.25 } };
}, { spec: { kind: ['single', 'rock'], c: [PURPLE, DEEP, CORAL], c2: [ORANGE, SUN, PURPLE] } });

// ---------- plants and rocks ----------
const grass = F('sea_grass', 'Sea grass', 'Plants', ['plant', 'grass', 'sway'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: q.kind === 'meadow' ? 46 : 26, h: 3.6, ramp: SAND, tone: 1.2 });
  if (q.kind === 'meadow') for (let i = 0; i < 3; i++) seaGrass(add, r, { x: (i - 1) * 13, y: 0, n: 4, h: 18 + (i % 2) * 6, w: 2.8, spread: 9, ramp: i % 2 ? TEAL : GRASS, tone: 1 });
  else seaGrass(add, r, { x: 0, y: 0, n: 7, h: q.h, w: 3.6, spread: 14, ramp: GRASS, tone: 0.95, lean: r.range(-10, 10) });
  shell(add, r, { x: 12, y: 0.3, s: 5.5, kind: 'scallop', ramp: SHELL });
  return { name: q.kind === 'meadow' ? 'Sea grass meadow' : 'Tall sea grass', main: GRASS, contact: null, moves: { kind: 'bend', amount: 0.5, period: 2.4 } };
}, { main: GRASS, spec: { kind: ['tall', 'meadow'], h: [34, 46] } });

const reefRock = F('reef_rock', 'Reef rock', 'Rocks and shells', ['rock', 'reef', 'arch'], ({ r, q, add }) => {
  if (q.kind === 'arch') {
    const outer = [[-30, 0.5], [-28, -18], [-20, -32], [-4, -38], [14, -34], [26, -22], [30, 0.5]];
    const hole = [[-14, 0.5], [-13, -10], [-5, -19], [5, -19], [12, -10], [13, 0.5]];
    add({ name: 'Rock arch', type: 'path', pts: [...outer, ...[...hole].reverse()], ramp: ROCK, tone: 1.3, shade: 0.6, rim: 0.5, texture: 'speckle', seed: 3 });
    branchCoral(add, r, { x: -14, y: -30, s: 0.5, kind: 'branch', ramp: q.c, tone: 1 });
    domeCoral(add, r, { x: 12, y: -31, s: 0.4, kind: 'brain', ramp: SUN });
    anemone(add, r, { x: 24, y: -14, s: 0.42, ramp: CORAL, tip: SHELL });
    seaGrass(add, r, { x: -24, y: 0, n: 3, h: 12, w: 2.4, spread: 6, ramp: GRASS });
    return { name: 'Rock arch', main: ROCK, contact: { w: 56, a: 0.25 }, tags: ['swim through'] };
  }
  if (q.kind === 'stack') {
    for (const [y, w, h, lean] of [[0, 40, 15, 0], [-12, 28, 12, 0.4], [-21.5, 18, 9, -0.4]]) rock(add, r, { x: lean * 4, y, w, h, ramp: ROCK, tone: 1.3, wet: 0.15, cast: y ? 0.45 : 0, lean });
    tubes(add, r, { x: 6, y: -29, s: 0.4, kind: 'organ', ramp: q.c });
    return { name: 'Stacked reef rocks', main: ROCK, contact: { w: 40, a: 0.25 } };
  }
  rock(add, r, { x: 0, y: 0, w: 46, h: 22, ramp: ROCK, tone: 1.25, wet: 0.15, lean: 0.3 });
  branchCoral(add, r, { x: -8, y: -18, s: 0.55, kind: 'staghorn', ramp: q.c, tone: 1 });
  starfish(add, r, { x: 14, y: -7, s: 10, ramp: ORANGE, tone: 0.9, rot: -70 });
  return { name: 'Coral boulder', main: ROCK, contact: { w: 44, a: 0.25 } };
}, { main: ROCK, spec: { kind: ['arch', 'boulder', 'stack'], c: BRIGHT } });

const ventF = F('bubble_vent', 'Bubble vent', 'Rocks and shells', ['vent', 'bubbles', 'water'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 38, h: 6, ramp: SAND, tone: 1.3 });
  const v = add({ name: 'Vent', type: 'path', pts: [[-12, 0.5], [-7, -9], [-4, -11], [4, -11], [7, -9], [12, 0.5]], ramp: ROCK, tone: 1.5, shade: 0.55, rim: 0.5, texture: 'speckle', seed: 4 });
  void v;
  add({ name: 'Vent mouth', type: 'ellipse', e: { cx: 0, cy: -11, rx: 4.4, ry: 1.6 }, ramp: SEA, tone: 0.6, shade: 0.2, outline: true });
  const bubbles = [[0, -16, 2.6], [1.6, -24, 3.2], [-1.4, -33, 3.8], [1, -43, 4.6]];
  const ids = [];
  for (const [bx, by, br] of bubbles) {
    const b = add({ name: 'Bubble', type: 'ellipse', e: { cx: bx * q.wob, cy: by, rx: br, ry: br }, ramp: SEA, tone: 0.2, shade: 0.4, rim: 0.7, gloss: 0.9, alpha: 0.75 });
    ids.push(b.id);
  }
  seaGrass(add, r, { x: 15, y: 0, n: 3, h: 12, w: 2.4, spread: 5, ramp: GRASS });
  shell(add, r, { x: -16, y: 0.3, s: 5, kind: 'whelk', ramp: SHELL });
  return { main: ROCK, contact: { w: 30, a: 0.25 }, moves: { kind: 'bob', parts: ids, amp: 2.4, period: 1.6 } };
}, { main: ROCK, spec: { wob: [0.6, 1.4] } });

// ---------- treasure and old things ----------
const treasure = F('reef_treasure', 'Treasure chest', 'Treasure', ['treasure', 'chest', 'gold', 'pickup'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 44, h: 5, ramp: SAND, tone: 1.25 });
  if (q.kind === 'heap') {
    add({ name: 'Gold heap', type: 'path', pts: [[-18, 0.5], [-12, -6], [-4, -10], [6, -9], [14, -5], [18, 0.5]], ramp: 'brass', tone: 0.8, shade: 0.45, rim: 0.6, gloss: 0.6 });
    for (const [cx, cy, a] of [[-9, -5, -10], [2, -8, 8], [10, -4, -6]]) add({ name: 'Coin', type: 'ellipse', e: { cx, cy, rx: 2.6, ry: 1.7, a }, ramp: 'brass', tone: 0.4, shade: 0.3, rim: 0.5, gloss: 0.6, outline: false });
    const gob = [[0, -9], [-3, -9.4], [-4.4, -16], [-5, -22], [0, -22.4]];
    add({ name: 'Goblet', type: 'path', pts: sym([[0, -8], [-4, -8.2], [-1.2, -10.6], [-1, -14], [-4.6, -16], [-5, -22], [0, -22.4]], 0).map(([x, y]) => [x - 3, y]), ramp: 'brass', tone: 0.9, shade: 0.5, rim: 0.6, gloss: 0.7, cast: 0.4 });
    void gob;
    add({ name: 'Gem', type: 'path', pts: [[-3, -19.6], [-4.8, -18], [-3, -16.4], [-1.2, -18]], sharp: [0, 1, 2, 3], ramp: CORAL, tone: 0.8, shade: 0.4, rim: 0.6, gloss: 0.8 });
    add({ name: 'Pearl string', type: 'line', pts: [[6, -8], [10, -12], [14, -10], [16, -6]], ramp: PEARL, tone: 0.3, w: 1.6 });
    glint(add, 9, -14, 3, PEARL);
    seaGrass(add, r, { x: -22, y: 0, n: 3, h: 12, w: 2.4, spread: 5, ramp: GRASS });
    return { name: 'Gold heap', main: 'brass', contact: { w: 38, a: 0.28 } };
  }
  const c = chest(add, r, { x: 0, y: 0, w: 26, h: 18, ramp: WOOD, band: 'brass', open: q.kind === 'open', gem: CORAL, gem2: SEA, moss: GRASS });
  void c;
  if (q.kind !== 'open') {
    anemone(add, r, { x: 6, y: -17, s: 0.34, ramp: PURPLE, tip: SHELL });
  }
  starfish(add, r, { x: 17, y: 0.6, s: 8, ramp: SUN, tone: 0.9, rot: -80 });
  return { name: q.kind === 'open' ? 'Treasure chest, open' : 'Coral-grown chest', main: WOOD, contact: { w: 30, a: 0.3 }, moves: q.kind === 'open' ? undefined : { kind: 'hinge', axis: 'flat', every: 3.4 } };
}, { main: WOOD, spec: { kind: ['open', 'closed', 'heap'] } });

const relics = F('sunken_relic', 'Amphora', 'Treasure', ['old', 'sunken', 'relic'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 40, h: 5, ramp: SAND, tone: 1.25 });
  if (q.kind === 'helmet') {
    // a brass diving helmet resting in the sand: a round dome, a round face window, bolts round its collar
    const h = add({ name: 'Diving helmet', type: 'path', pts: sym([[0, -2], [-12, -2.4], [-14, -10], [-13, -20], [-8, -27], [0, -29]], 0), ramp: 'brass', tone: 1, shade: 0.55, rim: 0.6, gloss: 0.6, cast: 0.3 });
    add({ name: 'Collar', type: 'path', pts: rrect(-15, -5, 15, 0.6, 2), soft: false, ramp: 'brass', tone: 1.5, shade: 0.4, rim: 0.5, gloss: 0.4 });
    add({ name: 'Window rim', type: 'ellipse', e: { cx: 1, cy: -15.5, rx: 7.6, ry: 7.4 }, ramp: 'brass', tone: 0.7, shade: 0.4, rim: 0.6, gloss: 0.5, cast: 0.3 });
    add({ name: 'Window', type: 'ellipse', e: { cx: 1, cy: -15.5, rx: 5.6, ry: 5.4 }, ramp: SEA, tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.9 });
    for (const sx of [-1, 1]) add({ name: 'Window bar', type: 'line', pts: [[1 + sx * 2, -20.6], [1 + sx * 2, -10.4]], ramp: 'brass', tone: 1.2, w: 0.9 });
    add({ name: 'Side window', type: 'ellipse', e: { cx: -10.5, cy: -16, rx: 2.4, ry: 3.4 }, ramp: SEA, tone: 0.9, shade: 0.3, rim: 0.4, gloss: 0.6, clip: h.id });
    branchCoral(add, r, { x: 7, y: -27, s: 0.3, kind: 'branch', ramp: CORAL, tone: 1 });
    return { name: 'Old diving helmet', main: 'brass', contact: { w: 30, a: 0.3 } };
  }
  if (q.kind === 'column') {
    const c = add({ name: 'Fallen column', type: 'path', pts: rrect(-24, -11, 18, 0.5, 2.6), soft: false, ramp: PEARL, tone: 1.3, shade: 0.55, rim: 0.5, texture: 'blocks', seed: 4 });
    for (let i = 1; i < 6; i++) line(add, [[-24 + i * 7, -10.6], [-24 + i * 7, 0.2]], PEARL, { name: 'Flute', tone: 2.4, w: 0.8, clip: c.id });
    add({ name: 'Broken end', type: 'path', pts: [[16, -12], [21, -9], [19, -5], [22, -2], [17, 0.6]], ramp: PEARL, tone: 1, shade: 0.4, rim: 0.5 });
    add({ name: 'Capital', type: 'path', pts: rrect(-30, -15, -21, 0.6, 1.4), soft: false, ramp: PEARL, tone: 1.1, shade: 0.5, rim: 0.5, cast: 0.4 });
    seaFan(add, r, { x: -4, y: -10, s: 0.5, kind: 'fan', ramp: PURPLE });
    anemone(add, r, { x: 10, y: -10, s: 0.36, ramp: CORAL, tip: SHELL });
    return { name: 'Fallen column', main: PEARL, contact: { w: 52, a: 0.25 } };
  }
  // an amphora lying tipped in the sand, a little coral on it
  const T = (pts) => turn(pts, -70, 0, -8);
  const a = add({ name: 'Amphora', type: 'path', pts: T(sym([[0, 8], [-3, 7], [-8, 0], [-9, -8], [-6, -16], [-3, -19], [-2.6, -23], [0, -23.4]], 0)), ramp: ORANGE, tone: 1.4, shade: 0.55, rim: 0.5, gloss: 0.3, texture: 'speckle', seed: 3 });
  for (const sx of [-1, 1]) add({ name: 'Handle', type: 'line', pts: T([[sx * 2.6, -21], [sx * 6.6, -20], [sx * 6.4, -15], [sx * 4.6, -15.6]]), ramp: ORANGE, tone: 1.8, w: 1.6 });
  line(add, T([[-8.8, -6], [8.8, -6]]), SUN, { name: 'Painted band', tone: 0.9, w: 1.6, clip: a.id });
  line(add, T(wavePts(-8.6, 8.6, -2, 1, 2.5, 10)), SUN, { name: 'Painted wave', tone: 0.9, w: 1, clip: a.id });
  add({ name: 'Mouth', type: 'ellipse', e: { cx: T([[0, -23]])[0][0], cy: T([[0, -23]])[0][1], rx: 2.2, ry: 2.8, a: 20 }, ramp: ORANGE, tone: 2.4, shade: 0.3, outline: false });
  tubes(add, r, { x: -2, y: -14, s: 0.32, kind: 'organ', ramp: PURPLE });
  seaGrass(add, r, { x: 18, y: 0, n: 3, h: 11, w: 2.4, spread: 5, ramp: GRASS });
  return { name: 'Old amphora', main: ORANGE, contact: { w: 36, a: 0.28 } };
}, { main: ORANGE, spec: { kind: ['amphora', 'helmet', 'column'] } });

const mooring = F('mooring_buoy', 'Mooring buoy', 'Signs and lights', ['buoy', 'rope', 'marker'], ({ r, q, add }) => {
  // a rope from a block on the sand up to a round buoy floating at its top
  mound(add, r, { x: 0, y: 0, w: 30, h: 4, ramp: SAND, tone: 1.25 });
  add({ name: 'Mooring block', type: 'path', pts: rrect(-8, -8, 8, 0.6, 1.4), soft: false, ramp: ROCK, tone: 1.6, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 2 });
  add({ name: 'Ring', type: 'line', pts: ovalPts(0, -10, 2.4, 2.4, 12, 0, 360, true), ramp: 'iron', tone: 1.4, w: 1.1 });
  const parts = [];
  parts.push(add({ name: 'Rope', type: 'line', pts: [[0, -12], [1.6, -30], [-1, -50], [0.6, -66]], ramp: SAND, tone: 1.6, w: 1.3 }).id);
  const b = add({ name: 'Buoy', type: 'ellipse', e: { cx: 0.6, cy: -74, rx: 8.6, ry: 8.4 }, ramp: q.c, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.55 });
  parts.push(b.id);
  parts.push(add({ name: 'Buoy band', type: 'path', pts: rrect(-9, -76, 10, -72, 0.4), soft: false, ramp: PEARL, tone: 0.3, shade: 0.2, outline: false, clip: b.id }).id);
  parts.push(add({ name: 'Buoy eye', type: 'line', pts: ovalPts(0.6, -64.6, 1.8, 1.6, 10, 0, 360, true), ramp: 'iron', tone: 1.4, w: 1 }).id);
  seaGrass(add, r, { x: 11, y: 0, n: 3, h: 12, w: 2.4, spread: 5, ramp: GRASS });
  starfish(add, r, { x: -12, y: 0.6, s: 7, ramp: ORANGE, tone: 0.9 });
  return { main: q.c, contact: { w: 22, a: 0.25 }, moves: { kind: 'rope', parts, pivot: [0, -12], period: 3.2, amount: 0.25 } };
}, { main: CORAL, spec: { c: [ORANGE, SUN, CORAL] } });

const lampF = F('reef_lamp', 'Reef lamp post', 'Signs and lights', ['lamp', 'light', 'mermaid town'], ({ r, rv, q, add, night }) => {
  // a lamp post for a town under the sea: a coral-grown post, a round glass lamp with a shell cap
  mound(add, r, { x: 0, y: 0, w: 26, h: 4, ramp: SAND, tone: 1.25 });
  add({ name: 'Post', type: 'path', pts: sym([[0, 0.6], [-5, 0.4], [-3, -6], [-2, -48], [0, -48]], 0), ramp: q.post, tone: 1.2, shade: 0.55, rim: 0.5, texture: 'stripes', seed: 3 });
  add({ name: 'Post foot', type: 'path', pts: rrect(-6, -5, 6, 0.6, 2), soft: false, ramp: q.post, tone: 1.6, shade: 0.4, rim: 0.4 });
  add({ name: 'Arm', type: 'path', pts: [[-1.6, -46], [8, -52], [9, -50.4], [1, -43.4]], ramp: q.post, tone: 1.3, shade: 0.4, rim: 0.4 });
  const g = add({ name: 'Lamp glass', type: 'ellipse', e: { cx: 9, cy: -43, rx: 5.2, ry: 5.6 }, ramp: night ? SUN : SEA, tone: night ? 0.1 : 0.7, shade: night ? 0.1 : 0.4, rim: 0.6, gloss: 0.9 });
  void g;
  add({ name: 'Shell cap', type: 'path', pts: [[3.4, -47.4], [5, -52], [9, -54], [13, -52], [14.6, -47.4]], ramp: SHELL, tone: 0.9, shade: 0.4, rim: 0.5, cast: 0.4 });
  for (let i = 0; i < 3; i++) line(add, [[9, -48], [5 + i * 4, -52.6]], SHELL, { name: 'Shell rib', tone: 1.9, w: 0.6 });
  add({ name: 'Lamp foot', type: 'ellipse', e: { cx: 9, cy: -37.4, rx: 2.4, ry: 1.2 }, ramp: q.post, tone: 1.2, shade: 0.3 });
  branchCoral(add, r, { x: -3, y: -14, s: 0.32, kind: 'branch', ramp: CORAL, tone: 1 });
  seaGrass(add, r, { x: 9, y: 0, n: 3, h: 12, w: 2.4, spread: 5, ramp: GRASS });
  return { main: q.post, glow: night ? [{ x: 9, y: -43, r: 80, c: '#fff0b0', k: 0.55 }] : [], contact: { w: 20, a: 0.25 }, moves: night ? { kind: 'glow' } : undefined };
}, { night: true, main: PEARL, spec: { post: [PEARL, ROCK, TEAL] } });

const archway = F('coral_archway', 'Coral archway', 'Corals', ['gate', 'arch', 'coral', 'door'], ({ r, q, add }) => {
  // a doorway grown of coral over two reef rocks: an entrance, a gate into another part of the reef
  for (const sx of [-1, 1]) rock(add, r, { x: sx * 26, y: 0, w: 22, h: 30, ramp: ROCK, tone: 1.3, wet: 0.1, lean: -sx * 0.3 });
  const arch = [];
  for (let i = 0; i <= 12; i++) {
    const a = (180 + i * 15) * DEG;
    arch.push([cos(a) * 28, -28 + sin(a) * 24]);
  }
  add({ name: 'Arch', type: 'path', pts: ribbonOf(arch, 10, 10), ramp: q.c, tone: 1, shade: 0.5, rim: 0.5, texture: 'speckle', seed: 5, cast: 0.3 });
  domeCoral(add, r, { x: 0, y: -48, s: 0.4, kind: 'bubble', ramp: SUN, tone: 0.6 });
  anemone(add, r, { x: 20, y: -40, s: 0.38, ramp: q.c2, tip: SHELL });
  seaGrass(add, r, { x: -32, y: 0, n: 3, h: 14, w: 2.6, spread: 6, ramp: GRASS });
  return { main: q.c, contact: { w: 70, a: 0.22 }, tags: ['entrance'] };
}, { main: CORAL, spec: { c: [CORAL, ORANGE, PURPLE], c2: [SUN, TEAL, CORAL] } });

const shellPatch = F('reef_shells', 'Shells on the sea floor', 'Rocks and shells', ['shell', 'small'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 34, h: 5, ramp: SAND, tone: 1.25 });
  if (q.kind === 'conch') {
    shell(add, r, { x: -1, y: -1, s: 17, kind: 'conch', ramp: SHELL, tone: 0.8 });
    seaGrass(add, r, { x: 14, y: 0, n: 3, h: 12, w: 2.4, spread: 5, ramp: GRASS });
    starfish(add, r, { x: -14, y: 0.6, s: 8, ramp: SUN, tone: 0.9 });
  } else {
    for (const [x, kind, ramp, s] of [[-10, 'scallop', CORAL, 8], [0, 'dollar', PEARL, 9], [9, 'cowrie', SUN, 7], [14, 'whelk', SHELL, 7]]) shell(add, r, { x, y: kind === 'dollar' ? 0 : -1.2, s, kind, ramp, tone: 0.8 });
    starfish(add, r, { x: -2, y: -4, s: 10, ramp: PURPLE, tone: 0.9 });
  }
  return { name: q.kind === 'conch' ? 'Big conch' : 'Shells on the sea floor', main: SHELL, contact: null };
}, { main: SHELL, spec: { kind: ['conch', 'pile'] } });

export const FAMILIES_PROPS = [branchy, dome, fans, sponges, tables, archway, anemones, clams, urchins, grass, reefRock, ventF, shellPatch, treasure, relics, mooring, lampF];

// ---------- backgrounds ----------
const W = VIEW.w;
const SKIES = waterSkies();
// (a coral head for a background: a few branches or a dome on a mound, flat when far)
function bgCoral(add, r, x, y, s, ramp, kind) {
  if (kind === 'fan') seaFan(add, r, { x, y, s, kind: 'fan', ramp });
  else if (kind === 'dome') domeCoral(add, r, { x, y, s, kind: 'brain', ramp });
  else if (kind === 'table') tableCoral(add, r, { x, y, s, kind: 'table', ramp });
  else if (kind === 'tubes') tubes(add, r, { x, y, s, kind: 'organ', ramp });
  else if (kind === 'anemone') anemone(add, r, { x, y, s, ramp, tip: SHELL });
  else branchCoral(add, r, { x, y, s, kind: kind === 'stag' ? 'staghorn' : 'branch', ramp });
}
function farReef(r, seed, { y = 236, tone = 1.5 } = {}) {
  // the far reef's skyline: mounds with coral shapes standing up along them (branches, fans, domes), all one flat
  // far colour so it reads as reef, not hills
  const { shapes, add } = layerBench();
  const g = reefLine(add, r, W, { base: 0, amp: 16, spires: 2, ramp: DEEP, tone });
  for (let i = 0; i < 9; i++) {
    const x = ((i + r.range(0.1, 0.9)) / 9) * W;
    const yy = g(x) + 4;
    const k = r.int(0, 2);
    const s = r.range(0.9, 1.4);
    if (k === 0) for (let j = 0; j < 3; j++) add({ name: 'Far coral', type: 'path', pts: ribbonOf(spine(x + (j - 1) * 5 * s, yy, r.range(16, 26) * s, -90 + (j - 1) * 22, r.range(-20, 20), 4), 5 * s, 4 * s), ramp: DEEP, tone, flat: true, outline: false });
    else if (k === 1) add({ name: 'Far fan', type: 'path', pts: [[x - 2, yy], ...arcPts(x, yy - 14 * s, 13 * s, 14 * s, 195, 345, 8), [x + 2, yy]], ramp: DEEP, tone, flat: true, outline: false });
    else add({ name: 'Far dome', type: 'path', pts: arcPts(x, yy + 1, 12 * s, 10 * s, 180, 360, 10), ramp: DEEP, tone, flat: true, outline: false });
  }
  return { id: 'far_reef', name: 'Far reef', depth: 0.18, scroll: 0.2, y, w: W, haze: 0.42, main: DEEP, shapes };
}
function midReef(r, seed, { y = 278, kinds = ['branch', 'fan', 'dome', 'table', 'stag', 'tubes'], n = 9, body = true } = {}) {
  const { shapes, add } = layerBench();
  const g = body ? reefLine(add, r, W, { base: 0, amp: 12, spires: 0, ramp: DEEP, tone: 1.1, name: 'Reef' }) : tileWave(r, W, { amp: 4, waves: [2, 3] });
  if (body) edgeLine(add, lineOf(g, W, 6), { ramp: DEEP, tone: 2, alpha: 0.4 });
  alongTop(add, g, seed + 7, W, { n, gap: 54, draw: (a, x, yy, rr) => bgCoral(a, rr, x, yy + 4, rr.range(1.05, 1.5), rr.pick(BRIGHT), rr.pick(kinds)) });
  alongTop(add, g, seed + 8, W, { n: 4, gap: 120, draw: (a, x, yy, rr) => seaGrass(a, rr, { x, y: yy + 5, n: 4, h: 26, w: 3.4, spread: 14, ramp: GRASS, tone: 1.2 }) });
  return { id: 'mid_reef', name: 'Coral heads', depth: 0.5, scroll: 0.45, y, w: W, haze: 0.2, main: DEEP, shapes };
}
function nearReef(r, seed, { y = 338, n = 5 } = {}) {
  const { shapes, add } = layerBench();
  const f = tileWave(r, W, { amp: 6, waves: [1, 2, 3], base: -4 });
  seaFloor(add, r, f, W, { ramp: SAND, tone: 1.6, bottom: 90 });
  alongTop(add, f, seed + 9, W, { n, gap: 120, draw: (a, x, yy, rr) => {
    const k = rr.int(0, 4);
    if (k === 0) { rock(a, rr, { x, y: yy + 5, w: 64, h: 22, ramp: ROCK, tone: 1.5 }); bgCoral(a, rr, x - 10, yy - 10, 1.3, rr.pick(BRIGHT), 'branch'); bgCoral(a, rr, x + 16, yy - 8, 0.9, rr.pick(BRIGHT), 'anemone'); }
    else if (k === 1) { bgCoral(a, rr, x, yy + 4, 1.6, rr.pick(BRIGHT), 'anemone'); shell(a, rr, { x: x + 26, y: yy + 5, s: 10, kind: 'scallop', ramp: SHELL }); }
    else if (k === 2) seaGrass(a, rr, { x, y: yy + 4, n: 7, h: 52, w: 4.4, spread: 30, ramp: GRASS });
    else if (k === 3) { bgCoral(a, rr, x, yy + 4, 1.6, rr.pick([SUN, PEARL, TEAL]), 'dome'); starfish(a, rr, { x: x - 26, y: yy + 6, s: 13, ramp: ORANGE, tone: 0.9 }); }
    else bgCoral(a, rr, x, yy + 4, 1.5, rr.pick([PURPLE, ORANGE, CORAL]), 'tubes');
  } });
  return { id: 'near_reef', name: 'Near reef', depth: 0.88, scroll: 0.82, y, w: W, main: SAND, shapes };
}
const surface = (seed) => ({ id: 'surface', name: 'Surface above', depth: 0.05, scroll: 0.12, y: 26, w: W, haze: 0, main: PEARL, shapes: surfaceFromBelow(seed, W, { ramp: PEARL, alpha: 0.42 }) });
const shafts = (seed, o = {}) => ({ id: 'shafts', name: 'Light shafts', depth: 0.3, scroll: 0.25, y: 320, w: W, haze: 0, main: PEARL, shapes: lightShafts(seed, W, { ramp: PEARL, ...o }) });
const fgKelp = (seed, side = -1) => {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let i = 0; i < 3; i++) seaGrass(add, r, { x: (side < 0 ? 30 : 1040) + i * 18 * -side, y: 4, n: 4, h: 110 + i * 20, w: 7, spread: 26, ramp: GRASS, tone: 1.6, lean: side * 8 });
  return shapes;
};
const LIGHT = { dusk: { tint: '#6a4ea8', a: 0.22 }, night: { tint: '#1e2a6e', a: 0.42 } };

const sunlitReef = bgFamily(THEME, 'sunlit_reef', 'Sunlit reef', (r, seed) => bgSet({ theme: THEME, id: 'sunlit_reef', seed, name: 'Sunlit reef', tags: ['underwater', 'reef', 'sun rays', 'shallow'],
  sky: SKIES,
  layers: [surface(seed + 1), farReef(r, seed), shafts(seed + 2), midReef(r, seed), nearReef(r, seed)],
  fog: [{ between: ['far_reef', 'shafts'], y: 236, h: 40, colour: '#a8e4f0', alpha: 0.28 }, { between: ['mid_reef', 'near_reef'], y: 300, h: 30, colour: '#a8e4f0', alpha: 0.18 }],
  foreground: [{ id: 'kelp', name: 'Sea grass', scroll: 1.35, y: 360, w: 1100, main: GRASS, ink: 0.4, shapes: fgKelp(seed + 5) }],
  lights: LIGHT,
}));

const coralGarden = bgFamily(THEME, 'coral_garden', 'Coral garden', (r, seed) => {
  // a sandy garden: a far reef, many coral heads in rows, anemones and grass near
  const mid2 = midReef(r, seed + 20, { y: 300, kinds: ['tubes', 'anemone', 'dome', 'branch'], n: 6 });
  mid2.id = 'garden';
  mid2.name = 'Coral garden';
  mid2.depth = 0.66;
  mid2.scroll = 0.6;
  mid2.haze = 0.14;
  return bgSet({ theme: THEME, id: 'coral_garden', seed, name: 'Coral garden', tags: ['underwater', 'reef', 'garden', 'colourful'],
    sky: SKIES,
    layers: [surface(seed + 1), farReef(r, seed, { y: 222 }), shafts(seed + 2, { n: 4, lean: -50 }), midReef(r, seed, { y: 262, n: 4 }), mid2, nearReef(r, seed, { y: 346, n: 4 })],
    fog: [{ between: ['far_reef', 'shafts'], y: 222, h: 40, colour: '#a8e4f0', alpha: 0.26 }, { between: ['mid_reef', 'garden'], y: 268, h: 30, colour: '#a8e4f0', alpha: 0.2 }],
    foreground: [{ id: 'kelp', name: 'Sea grass', scroll: 1.35, y: 360, w: 1100, main: GRASS, ink: 0.4, shapes: fgKelp(seed + 5, 1) }],
    lights: LIGHT,
  });
});

const reefWall = bgFamily(THEME, 'reef_wall', 'Reef wall', (r, seed) => {
  // the edge of the reef: a tall wall of stacked, coral-grown ledges down one side, the deep blue dropping away
  const { shapes, add } = layerBench();
  const wallX = r.range(380, 440);
  // one tall rock face with a lumpy lit edge, a shade down its far side, flat ledges sticking out of it, and the
  // corals drawn last, on the ledges
  const edge = (y2) => wallX + 14 * Math.sin(y2 / 37) + 9 * Math.sin(y2 / 13 + 1.7);
  const left = Array.from({ length: 41 }, (_, i) => [edge(150 - i * 10), 150 - i * 10]);
  add({ name: 'Rock face', type: 'path', pts: [...left, [wallX + 300, -250], [wallX + 300, 150]], ramp: ROCK, tone: 1.8, flat: true, outline: false, texture: 'speckle', seed: 3 });
  add({ name: 'Lit edge', type: 'path', soft: false, pts: [...left, ...left.map(([x2, y2]) => [x2 + 18, y2]).reverse()], ramp: ROCK, tone: 1.2, flat: true, outline: false, alpha: 0.7 });
  add({ name: 'Far shade', type: 'path', soft: false, pts: [[wallX + 150, 150], [wallX + 150, -250], [wallX + 300, -250], [wallX + 300, 150]], ramp: ROCK, tone: 2.6, flat: true, outline: false, alpha: 0.5 });
  add({ name: 'Edge', type: 'line', pts: left, ramp: ROCK, tone: 2.8, w: 1.4, alpha: 0.6 });
  for (let i = 0; i < 6; i++) line(add, [[edge(120 - i * 62) + 30, 120 - i * 62 + 12], [wallX + 140, 120 - i * 62 + 4], [wallX + 260, 120 - i * 62 + 10]], ROCK, { name: 'Crack', tone: 2.7, w: 1, taper: true, alpha: 0.6 });
  const ledges = [];
  for (let i = 0; i < 6; i++) {
    const yy = 128 - i * 64 + r.range(-10, 10);
    const lx = edge(yy) - r.range(4, 16);
    rock(add, r, { x: lx + 22, y: yy, w: r.range(60, 84), h: r.range(14, 20), ramp: ROCK, tone: 1.45, wet: 0.1, cracks: 0, lean: -0.3 });
    ledges.push([lx + r.range(0, 26), yy - 14]);
  }
  for (const [lx, ly] of ledges) bgCoral(add, r, lx, ly + 2, r.range(1, 1.35), r.pick(BRIGHT), r.pick(['fan', 'branch', 'tubes', 'table', 'anemone', 'stag', 'dome']));
  const near = nearReef(r, seed, { y: 350, n: 3 });
  return bgSet({ theme: THEME, id: 'reef_wall', seed, name: 'Reef wall', tags: ['underwater', 'reef', 'wall', 'deep', 'drop-off'],
    sky: SKIES,
    layers: [surface(seed + 1), farReef(r, seed, { y: 300, tone: 2 }), shafts(seed + 2, { n: 3 }), { id: 'wall', name: 'Reef wall', depth: 0.6, scroll: 0.55, y: 250, w: 900, haze: 0.12, main: ROCK, shapes }, near],
    fog: [{ between: ['far_reef', 'shafts'], y: 290, h: 70, colour: '#2a5a9a', alpha: 0.35 }],
    foreground: [{ id: 'kelp', name: 'Sea grass', scroll: 1.35, y: 360, w: 1100, main: GRASS, ink: 0.4, shapes: fgKelp(seed + 5) }],
    lights: LIGHT,
  });
});
export const BACKGROUNDS = [sunlitReef, coralGarden, reefWall];
export const FAMILIES = [...FAMILIES_PROPS, ...BACKGROUNDS];

// ---------- effects ----------
export const EFFECTS = [
  fxOf(THEME, 'reef_bubbles', 'Reef bubbles', { cat: 'ambient', element: 'water', size: 'big', loop: true, dur: 4, tags: ['bubbles', 'underwater'], layers: [
    { name: 'Bubbles', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 600, h: 360, n: 12, s0: 3.6, s1: 3.6, cycles: -2, xcycles: 0, sway: 8, swayK: 2, shape: 'bubble', colors: ['#bff4ff', '#e8d8ff', '#c8fff0'], core: '#ffffff', seed: 21 },
    { name: 'Little bubbles', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 0.8, a1: 0.8, w: 600, h: 360, n: 8, s0: 2.2, s1: 2.2, cycles: -3, xcycles: 0, sway: 5, swayK: 3, shape: 'bubble', color: '#e8fbff', core: '#ffffff', seed: 37 },
  ] }),
  fxOf(THEME, 'caustics', 'Dancing sunlight', { cat: 'ambient', element: 'light', size: 'big', loop: true, dur: 6, tags: ['sun rays', 'light', 'underwater'], layers: [
    { name: 'Rays', kind: 'rays', t0: 0, t1: 6, ease: 'linear', a0: 0.6, a1: 0.6, n: 5, w: 520, h: 380, s0: 34, s1: 34, angle: 74, cycles: 1, color: '#d8fbff', core: '#ffffff', seed: 8, add: true },
    { name: 'Light flecks', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 0.8, a1: 0.8, w: 500, h: 300, n: 10, s0: 2.6, s1: 2.6, cycles: 0, xcycles: 1, wander: 12, twinkle: 0.7, twK: 3, shape: 'twinkle', color: '#e8fdff', core: '#ffffff', seed: 14 },
  ] }),
  fxOf(THEME, 'plankton', 'Drifting plankton', { cat: 'ambient', element: 'water', size: 'big', loop: true, dur: 6, tags: ['motes', 'underwater', 'calm'], layers: [
    { name: 'Motes', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 0.85, a1: 0.85, w: 620, h: 340, n: 10, s0: 3.4, s1: 3.4, cycles: 0, xcycles: 1, wander: 14, wanderK: 2, twinkle: 0.4, twK: 2, shape: 'mote', colors: ['#e8fff4', '#fff4d8'], core: '#ffffff', seed: 5 },
  ] }),
  fxOf(THEME, 'current', 'Reef current', { cat: 'weather', element: 'water', size: 'big', loop: true, dur: 3, tags: ['current', 'flow', 'underwater'], layers: [
    { name: 'Flow lines', kind: 'streaks', t0: 0, t1: 3, ease: 'linear', a0: 0.45, a1: 0.45, n: 8, w: 640, h: 280, len: 60, thick: 1.6, angle: 2, cycles: 2, curl: 1, color: '#d8fbff', core: '#ffffff', seed: 3 },
    { name: 'Swept bubbles', kind: 'drift', t0: 0, t1: 3, ease: 'linear', a0: 0.9, a1: 0.9, w: 640, h: 260, n: 7, s0: 2.6, s1: 2.6, cycles: 0, xcycles: 2, sway: 6, swayK: 2, shape: 'bubble', color: '#e8fbff', core: '#ffffff', seed: 19 },
  ] }),
  fxOf(THEME, 'coral_bloom', 'Coral bloom', { cat: 'magic', element: 'nature', size: 'big', dur: 1.6, tags: ['heal', 'coral', 'bloom'], layers: [
    { name: 'Bloom', kind: 'bloom', t0: 0, t1: 0.9, ease: 'pop', a0: 1, a1: 0, n: 6, s0: 6, s1: 26, open: 0.8, color: '#ff9ab8', core: '#fff0f4' },
    { name: 'Rising glow', kind: 'icons', t0: 0.1, t1: 1.6, ease: 'out', a0: 1, a1: 0, n: 9, s0: 3.4, s1: 2.4, spread0: 6, spread1: 30, rise: 40, sway: 6, shape: 'bubble', colors: ['#ffc8d8', '#fff0b8', '#c8fff0'], core: '#ffffff', seed: 8 },
    { name: 'Sparkles', kind: 'sparkles', t0: 0.2, t1: 1.3, ease: 'out', a0: 1, a1: 0, n: 6, s0: 3, s1: 3, spread0: 8, spread1: 34, rise: 12, color: '#ffe8f0', core: '#ffffff', seed: 4 },
  ] }),
  fxOf(THEME, 'pearl_shine', 'Pearl found', { cat: 'pickup', element: 'water', size: 'hit', dur: 1.2, tags: ['pickup', 'pearl', 'treasure'], layers: [
    { name: 'Halo', kind: 'halo', t0: 0, t1: 1.2, ease: 'out', a0: 0.8, a1: 0, y: -6, s0: 6, s1: 22, rim: 1, color: '#f0f0ff', core: '#ffffff' },
    { name: 'Pearl', kind: 'glyph', t0: 0, t1: 1.2, ease: 'pop', a0: 1, a1: 1, fadeOut: 0.25, y: -8, s0: 3, s1: 7, shape: 'orb', color: '#f4f0ff', core: '#ffffff', bob: 2 },
    { name: 'Glints', kind: 'icons', t0: 0.1, t1: 1, ease: 'out', a0: 1, a1: 0, n: 6, s0: 3, s1: 2, spread0: 4, spread1: 26, shape: 'sparkle', colors: ['#ffffff', '#e8e0ff'], core: '#ffffff', seed: 2 },
  ] }),
  fxOf(THEME, 'bubble_shield', 'Bubble shield', { cat: 'shield', element: 'water', size: 'big', loop: true, dur: 2, tags: ['shield', 'bubble', 'protect'], layers: [
    { name: 'Bubble', kind: 'dome', t0: 0, t1: 2, ease: 'linear', a0: 0.85, a1: 0.85, y: -22, s0: 30, s1: 30, wobble: 0.05, wobK: 2, color: '#a8ecff', core: '#ffffff' },
    { name: 'Tiny bubbles', kind: 'emit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: -4, n: 5, w: 40, h: 6, s0: 1.8, s1: 2.6, rise: 46, sway: 4, cycles: 2, shape: 'bubble', color: '#e8fbff', core: '#ffffff', seed: 6 },
  ] }),
];

export const PICKS = {
  props: [
    ['branch_coral', 7], ['branch_coral', 11], ['branch_coral', 4],
    ['dome_coral', 3], ['dome_coral', 5], ['dome_coral', 4],
    ['sea_fan', 9], ['sea_fan', 3], ['sea_fan', 6],
    ['tube_sponge', 4], ['tube_sponge', 2], ['tube_sponge', 1],
    ['table_coral', 3], ['table_coral', 4], ['table_coral', 1], ['coral_archway', 1],
    ['anemone', 3], ['anemone', 1], ['anemone', 7], ['anemone', 5, ['night']],
    ['giant_clam', 2], ['giant_clam', 5], ['giant_clam', 1], ['urchin', 2], ['urchin', 1],
    ['sea_grass', 1], ['sea_grass', 5], ['reef_rock', 2], ['reef_rock', 1], ['reef_rock', 5], ['bubble_vent', 1],
    ['reef_shells', 2], ['reef_shells', 1],
    ['reef_treasure', 7], ['reef_treasure', 1], ['reef_treasure', 3],
    ['sunken_relic', 4], ['sunken_relic', 1], ['sunken_relic', 3],
    ['mooring_buoy', 1], ['reef_lamp', 1, ['night']],
  ],
  backgrounds: [['sunlit_reef', 1], ['coral_garden', 1], ['reef_wall', 1]],
};
