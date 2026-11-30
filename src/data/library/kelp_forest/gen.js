// Kelp forest (docs/library.md, pack 4 "Water and coast"): swaying green light. The theme's generators: its prop
// families (each `draft(seed, params, { time })` a whole library prop, pure and seeded, never Math.random), its
// background sets (tall kelp far to near in green light, the canopy from below) and its effects. Kelp sways (its
// `moves`); what glows has its night look. Any era mixes in: a lost lobster trap, an old anchor, a kelp hammock, a
// float lantern someone tied to a stalk.
// PICKS are the drafts saved into props/, backgrounds/ and fx/ (tools/zz-lib-water-save.mjs writes them).
import { family, makePalette, mound, rock, shell, starfish, chest, anchor, crate, ropeCoil, lantern, bottle, body, blob, line, glint, rrect, ovalPts, arcPts, sym, spine, ribbonOf, sagLine, turn, starPts, wavePts, lumpPts, leafPts, lerp, DEG } from '../beach/kit.js';
import { kelpStalk, seaGrass, anemone, urchin, giantClam, branchCoral, seaFan, unionPts } from '../beach/kitsea.js';
import { VIEW, layerBench, tileWave, lineOf, bodyUnder, band, edgeLine, alongTop, waterSkies, surfaceFromBelow, lightShafts, seaFloor, reefLine, bgSet, bgFamily, fxOf, seeded } from '../beach/scenery.js';

export const THEME = 'kelp_forest';
export const PALETTE = makePalette(THEME, {
  kelp: '#3a9a6a', mint: '#8ad8b0', deep: '#1a5a7a', gold: '#c8a03e', rock: { c: '#8a9a98', s: 0.12 }, sand: { c: '#e6dcc0', light: true, s: 0.35 },
  urchin: '#8a5ab8', star: '#ff8a4a', shell: { c: '#c8e0e8', light: true, s: 0.45 }, wood: '#9a7454', pink: '#f08aa8',
});
const P = (k) => `${THEME}_${k}`;
const [KELP, MINT, DEEP, GOLD, ROCK, SAND, URCHIN, STAR, SHELL, WOOD, PINK] = ['kelp', 'mint', 'deep', 'gold', 'rock', 'sand', 'urchin', 'star', 'shell', 'wood', 'pink'].map(P);
const F = (id, name, cat, tags, draw, o = {}) => family(THEME, id, name, cat, tags, draw, { main: o.main ?? KELP, ...o });
const { sin, cos, abs, min, max, PI } = Math;
const holdRock = (add, r, w = 30, h = 10, x = 0) => rock(add, r, { x, y: 0, w, h, ramp: ROCK, tone: 1.3, wet: 0.2, cracks: 1 });

// ---------- kelp ----------
// (bull kelp: one long stem to a big round float, ribbon blades streaming from it)
function bullKelp(add, r, x, y, h, lean, { stem = GOLD, blade = GOLD } = {}) {
  const sp = spine(x, y + 0.5, h, -90 + lean, r.range(-25, 25), 10);
  const ids = [];
  ids.push(add({ name: 'Stem', type: 'path', pts: ribbonOf(sp, 2.2, 3.2), ramp: stem, tone: 1.3, shade: 0.45, rim: 0.4 }).id);
  const [fx, fy] = sp[sp.length - 1];
  for (let i = 0; i < 5; i++) {
    const a = -40 + i * 18 + r.range(-6, 6);
    const bl = spine(fx, fy, h * r.range(0.35, 0.5), a, r.range(30, 70), 6);
    ids.push(add({ name: 'Ribbon blade', type: 'path', pts: ribbonOf(bl, 3.6, 1.4, 1), sharp: [6], ramp: blade, tone: 1 + (i % 2) * 0.25, shade: 0.45, rim: 0.4, texture: 'folds', seed: r.int(1, 99), cast: 0.25 }).id);
  }
  ids.push(add({ name: 'Float', type: 'ellipse', e: { cx: fx, cy: fy, rx: 5.6, ry: 5.2 }, ramp: stem, tone: 0.8, shade: 0.45, rim: 0.6, gloss: 0.6, cast: 0.3 }).id);
  return ids;
}
const kelpF = F('kelp', 'Giant kelp', 'Kelp', ['kelp', 'plant', 'tall', 'sway'], ({ r, q, add }) => {
  holdRock(add, r, q.kind === 'pair' ? 36 : 28, 9);
  let ids = [];
  if (q.kind === 'bull') ids = bullKelp(add, r, 0, -6, q.h, r.range(-8, 8));
  else if (q.kind === 'young') ids = kelpStalk(add, r, { x: 0, y: -6, h: q.h * 0.45, ramp: MINT, float: GOLD, blades: 4, lean: r.range(-8, 8), holdfast: false, tone: 1.1 });
  else if (q.kind === 'pair') {
    ids = [...kelpStalk(add, r, { x: -6, y: -6, h: q.h, ramp: KELP, float: GOLD, blades: 6, lean: -6, holdfast: false }), ...kelpStalk(add, r, { x: 7, y: -5, h: q.h * 0.72, ramp: MINT, float: GOLD, tone: 1.2, blades: 4, lean: 8, holdfast: false })];
  } else ids = kelpStalk(add, r, { x: 0, y: -6, h: q.h, ramp: q.kind === 'gold' ? GOLD : KELP, float: q.kind === 'gold' ? KELP : GOLD, blades: q.kind === 'gold' ? 7 : 8, lean: r.range(-6, 6), holdfast: false });
  add({ name: 'Holdfast', type: 'path', pts: lumpPts(r, 0, -9, 7, 3.4, 0.25, 10), ramp: q.kind === 'bull' || q.kind === 'gold' ? GOLD : KELP, tone: 1.8, shade: 0.45, rim: 0.3 });
  return { name: { tall: 'Giant kelp', pair: 'Two kelp stalks', bull: 'Bull kelp', gold: 'Golden kelp', young: 'Young kelp' }[q.kind], main: q.kind === 'bull' || q.kind === 'gold' ? GOLD : KELP, contact: { w: 26, a: 0.22 }, moves: { kind: 'bend', amount: 0.5, period: 3.2, parts: ids } };
}, { spec: { kind: ['tall', 'pair', 'bull', 'gold', 'young'], h: [84, 120] } });

const clump = F('kelp_clump', 'Kelp clump', 'Kelp', ['kelp', 'plant', 'bush', 'sway'], ({ r, q, add }) => {
  holdRock(add, r, 38, 12);
  const ids = [];
  const n = q.kind === 'bushy' ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 7;
    const sp = spine(x, -9, q.h * r.range(0.7, 1.05) * (q.kind === 'tall' ? 1.8 : 1), -90 + (i - (n - 1) / 2) * 14, r.range(-30, 30), 6);
    ids.push(add({ name: 'Frond', type: 'path', pts: ribbonOf(sp, q.kind === 'bushy' ? 5 : 7, 2.4, 3), sharp: [6], ramp: i % 2 ? MINT : KELP, tone: 1 + (i % 2) * 0.15, shade: 0.5, rim: 0.4, gloss: 0.15, texture: 'folds', seed: r.int(1, 99), cast: 0.3 }).id);
  }
  if (q.kind !== 'bushy') starfish(add, r, { x: 13, y: -7, s: 9, ramp: STAR, tone: 0.9, rot: -60 });
  shell(add, r, { x: -15, y: 0.3, s: 6, kind: 'scallop', ramp: SHELL });
  return { name: { bushy: 'Bushy kelp', wide: 'Kelp clump', tall: 'Tall kelp fronds' }[q.kind], contact: { w: 34, a: 0.22 }, moves: { kind: 'bend', amount: 0.45, period: 2.6, parts: ids } };
}, { spec: { kind: ['bushy', 'wide', 'tall'], h: [30, 42] } });

const seaPalm = F('sea_palm', 'Sea palm', 'Kelp', ['kelp', 'plant', 'palm', 'sway'], ({ r, q, add }) => {
  // a little palm-tree of the sea: a bendy stalk on a rock, a mop of drooping blades at its top
  holdRock(add, r, 30, 12);
  const ids = [];
  const n = q.kind === 'pair' ? 2 : 1;
  for (let k = 0; k < n; k++) {
    const x = n === 2 ? (k ? 8 : -6) : 0;
    const h = (q.h - k * 8) * r.range(0.95, 1.05);
    const sp = spine(x, -9, h, -90 + (k ? 10 : -6), k ? 18 : -14, 6);
    ids.push(add({ name: 'Stalk', type: 'path', pts: ribbonOf(sp, 4, 2.6), ramp: GOLD, tone: 1.2, shade: 0.5, rim: 0.4 }).id);
    const [tx, ty] = sp[sp.length - 1];
    for (let i = 0; i < 7; i++) {
      const a = -170 + i * 27 + r.range(-6, 6);
      const bl = spine(tx, ty, r.range(11, 15), a, (a < -90 ? -1 : 1) * r.range(60, 90), 4);
      ids.push(add({ name: 'Blade', type: 'path', pts: ribbonOf(bl, 3.2, 1, 0.8), sharp: [4], ramp: i % 2 ? GOLD : KELP, tone: 1 + (i % 2) * 0.2, shade: 0.45, rim: 0.4, cast: 0.25 }).id);
    }
  }
  return { name: n === 2 ? 'Two sea palms' : 'Sea palm', main: GOLD, contact: { w: 26, a: 0.22 }, moves: { kind: 'sway', amount: 0.2, period: 2.4, parts: ids } };
}, { spec: { kind: ['single', 'pair'], h: [24, 34] } });

const ribbonWeed = F('ribbon_weed', 'Ribbon weed', 'Kelp', ['plant', 'grass', 'sway'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: q.kind === 'patch' ? 44 : 28, h: 4, ramp: SAND, tone: 1.3 });
  let ids = [];
  if (q.kind === 'patch') for (let i = 0; i < 3; i++) ids = ids.concat(seaGrass(add, r, { x: (i - 1) * 13, y: 0, n: 3, h: 22 + (i % 2) * 8, w: 3.2, spread: 8, ramp: i % 2 ? MINT : KELP }));
  else ids = seaGrass(add, r, { x: 0, y: 0, n: 7, h: q.h, w: 4.2, spread: 16, ramp: KELP, lean: r.range(-10, 10) });
  shell(add, r, { x: 14, y: 0.3, s: 5.5, kind: 'whelk', ramp: SHELL });
  return { name: q.kind === 'patch' ? 'Ribbon weed patch' : 'Ribbon weed', contact: null, moves: { kind: 'bend', amount: 0.55, period: 2.2, parts: ids } };
}, { spec: { kind: ['tall', 'patch'], h: [34, 48] } });

// ---------- rocks and sea life ----------
const kelpRock = F('kelp_rock', 'Kelp rock', 'Rocks and shells', ['rock', 'kelp'], ({ r, q, add }) => {
  if (q.kind === 'arch') {
    const outer = [[-32, 0.5], [-30, -20], [-18, -36], [2, -40], [20, -34], [30, -18], [32, 0.5]];
    const hole = [[-14, 0.5], [-12, -12], [-2, -21], [8, -18], [14, -8], [15, 0.5]];
    add({ name: 'Rock arch', type: 'path', pts: [...outer, ...[...hole].reverse()], ramp: ROCK, tone: 1.35, shade: 0.6, rim: 0.5, texture: 'speckle', seed: 3 });
    const ids = [];
    for (const [x, len, a] of [[-10, 22, 100], [4, 26, 80], [16, 18, 70]]) ids.push(add({ name: 'Hanging kelp', type: 'path', pts: ribbonOf(spine(x, -24, len, a, r.range(-20, 20), 5), 5, 2.2, 1.4), sharp: [5], ramp: KELP, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'folds', seed: r.int(1, 99) }).id);
    anemone(add, r, { x: -24, y: -26, s: 0.4, ramp: MINT, tip: SHELL });
    return { name: 'Kelp-hung arch', main: ROCK, contact: { w: 60, a: 0.22 }, moves: { kind: 'sway', amount: 0.15, parts: ids }, tags: ['swim through'] };
  }
  if (q.kind === 'ledge') {
    rock(add, r, { x: 0, y: 0, w: 56, h: 18, ramp: ROCK, tone: 1.3, wet: 0.2, lean: 0.5 });
    const ids = kelpStalk(add, r, { x: -14, y: -14, h: 46, ramp: KELP, float: GOLD, blades: 4, holdfast: true });
    urchin(add, r, { x: 12, y: -14, s: 0.6, ramp: URCHIN });
    starfish(add, r, { x: 20, y: -5, s: 9, ramp: STAR, tone: 0.9, rot: -70 });
    return { name: 'Rock ledge with kelp', main: ROCK, contact: { w: 52, a: 0.22 }, moves: { kind: 'bend', amount: 0.4, parts: ids } };
  }
  if (q.kind === 'boulder') {
    rock(add, r, { x: 0, y: 0, w: 58, h: 26, ramp: ROCK, tone: 1.25, wet: 0.2, lean: -0.3 });
    const ids = [];
    for (const [x, h, lean] of [[-12, 22, -10], [4, 28, 6]]) {
      const sp = spine(x, -22, h, -90 + lean, lean, 5);
      ids.push(add({ name: 'Sea palm stalk', type: 'path', pts: ribbonOf(sp, 3.4, 2.2), ramp: GOLD, tone: 1.2, shade: 0.5, rim: 0.4 }).id);
      const [tx, ty] = sp[sp.length - 1];
      for (let i = 0; i < 5; i++) ids.push(add({ name: 'Blade', type: 'path', pts: ribbonOf(spine(tx, ty, 10, -160 + i * 35, (i < 2 ? -1 : 1) * 70, 4), 2.8, 1, 0.6), sharp: [4], ramp: i % 2 ? GOLD : KELP, tone: 1.05, shade: 0.45, rim: 0.4 }).id);
    }
    return { name: 'Boulder with sea palms', main: ROCK, contact: { w: 54, a: 0.22 }, moves: { kind: 'sway', amount: 0.15, parts: ids } };
  }
  for (const [y, w, h, lean] of [[0, 42, 16, 0], [-13, 30, 12, 0.4], [-23, 18, 9, -0.4]]) rock(add, r, { x: lean * 4, y, w, h, ramp: ROCK, tone: 1.3, wet: 0.2, cast: y ? 0.45 : 0, lean });
  const ids = seaGrass(add, r, { x: 10, y: -12, n: 3, h: 14, w: 3, spread: 6, ramp: KELP });
  anemone(add, r, { x: -12, y: -12, s: 0.42, ramp: PINK, tip: SHELL });
  return { name: 'Stacked rocks', main: ROCK, contact: { w: 42, a: 0.22 }, moves: { kind: 'bend', amount: 0.3, parts: ids } };
}, { main: ROCK, spec: { kind: ['arch', 'ledge', 'stack', 'boulder'] } });

const urchins = F('urchins', 'Purple urchins', 'Sea life', ['urchin', 'spiky', 'rock'], ({ r, q, add }) => {
  holdRock(add, r, 40, q.kind === 'rock' ? 15 : 8);
  const spots = q.kind === 'rock' ? [[-8, -12, 0.7], [7, -12, 0.55], [15, -5, 0.45]] : q.kind === 'red' ? [[0, -6, 1.15]] : [[-7, -5, 0.65], [8, -5, 0.5]];
  for (const [x, y, s] of spots) urchin(add, r, { x, y, s, ramp: q.kind === 'red' ? STAR : URCHIN, tone: q.kind === 'red' ? 1.3 : 1 });
  add({ name: 'Pebble', type: 'path', pts: lumpPts(r, 16, -1.8, 3.2, 2, 0.1, 9, 0.4), ramp: ROCK, tone: 1.1, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
  shell(add, r, { x: -17, y: 0.3, s: 5.5, kind: 'cowrie', ramp: SHELL });
  if (q.kind === 'red') seaGrass(add, r, { x: -12, y: -3, n: 3, h: 12, w: 2.6, spread: 5, ramp: KELP });
  return { name: { rock: 'Urchins on a rock', pair: 'Two urchins', red: 'Big red urchin' }[q.kind], main: q.kind === 'red' ? STAR : URCHIN, contact: { w: 36, a: 0.22 } };
}, { main: URCHIN, spec: { kind: ['rock', 'pair', 'red'] } });

const stars = F('sea_stars', 'Sea stars', 'Sea life', ['starfish', 'rock', 'small'], ({ r, q, add }) => {
  if (q.kind === 'sunflower') {
    mound(add, r, { x: 0, y: 0, w: 46, h: 4, ramp: SAND, tone: 1.3 });
    const pts = starPts(0, -6, 19, 0.55, 12, -90).map(([px, py]) => [px, -6 + (py + 6) * 0.45]);
    const b = add({ name: 'Sunflower star', type: 'path', pts, ramp: STAR, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.3 });
    add({ name: 'Middle', type: 'ellipse', e: { cx: -0.6, cy: -6.4, rx: 8, ry: 3.4 }, ramp: PINK, tone: 0.8, shade: 0.3, outline: false, clip: b.id });
    for (let i = 0; i < 12; i++) line(add, [[cos((i * 30 - 90) * DEG) * 7, -6 + sin((i * 30 - 90) * DEG) * 3], [cos((i * 30 - 90) * DEG) * 16, -6 + sin((i * 30 - 90) * DEG) * 7.2]], STAR, { name: 'Arm ridge', tone: 0.4, w: 0.9, taper: true, clip: b.id });
    shell(add, r, { x: 20, y: 0.4, s: 5.5, kind: 'whelk', ramp: SHELL });
    return { name: 'Sunflower star', main: STAR, contact: null };
  }
  if (q.kind === 'rock') {
    rock(add, r, { x: 0, y: 0, w: 40, h: 22, ramp: ROCK, tone: 1.25, wet: 0.2, lean: 0.3 });
    starfish(add, r, { x: -5, y: -10, s: 14, ramp: STAR, tone: 0.9, rot: -80, flat: 0.9 });
    starfish(add, r, { x: 9, y: -16, s: 10, ramp: URCHIN, tone: 0.9, rot: -100, flat: 0.9 });
    seaGrass(add, r, { x: 16, y: -2, n: 2, h: 10, w: 2.6, spread: 4, ramp: KELP });
  } else {
    mound(add, r, { x: 0, y: 0, w: 40, h: 4, ramp: SAND, tone: 1.3 });
    starfish(add, r, { x: -6, y: 0, s: 16, ramp: STAR, tone: 0.95, rot: -88 });
    starfish(add, r, { x: 11, y: 0.4, s: 11, ramp: PINK, tone: 0.9, rot: -70 });
    shell(add, r, { x: 2, y: 0.4, s: 6, kind: 'scallop', ramp: SHELL });
  }
  return { name: q.kind === 'rock' ? 'Sea stars on a rock' : 'Sea stars on the sand', main: STAR, contact: q.kind === 'rock' ? { w: 38, a: 0.22 } : null };
}, { main: STAR, spec: { kind: ['rock', 'sand', 'sunflower'] } });

const abalone = F('abalone', 'Abalone shells', 'Rocks and shells', ['shell', 'abalone', 'find'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 38, h: 5, ramp: SAND, tone: 1.3 });
  // an abalone: a low ear-shaped shell, rough outside, its pearly inside shown where it lies tipped up
  const ab = (x, y, s, up) => {
    const out = add({ name: 'Abalone', type: 'path', pts: [[x - 11 * s, y], [x - 12 * s, y - 5 * s], [x - 6 * s, y - 9 * s], [x + 5 * s, y - 9.6 * s], [x + 12 * s, y - 5 * s], [x + 11 * s, y]], ramp: up ? SHELL : WOOD, tone: up ? 0.6 : 1.4, shade: 0.5, rim: 0.5, gloss: up ? 0.7 : 0.2, texture: up ? undefined : 'stripes', seed: 2, cast: 0.3 });
    if (up) {
      add({ name: 'Pearly sheen', type: 'path', pts: [[x - 8 * s, y - 2 * s], [x - 2 * s, y - 7 * s], [x + 8 * s, y - 5 * s]], ramp: PINK, tone: 0.3, shade: 0.1, outline: false, alpha: 0.6, clip: out.id });
      add({ name: 'Sheen', type: 'path', pts: [[x - 4 * s, y - 1 * s], [x + 2 * s, y - 6 * s], [x + 10 * s, y - 2 * s]], ramp: MINT, tone: 0.3, shade: 0.1, outline: false, alpha: 0.5, clip: out.id });
    } else for (let i = 0; i < 4; i++) add({ name: 'Breathing hole', type: 'ellipse', e: { cx: x - 7 * s + i * 4 * s, cy: y - 7.6 * s + i * 0.8 * s, rx: 1.2 * s, ry: 0.8 * s }, ramp: WOOD, tone: 0.8, shade: 0.2, outline: false, clip: out.id });
  };
  if (q.kind === 'single') {
    ab(0, -1, 1.45, true);
    starfish(add, r, { x: 17, y: 0.6, s: 8, ramp: STAR, tone: 0.9 });
    add({ name: 'Pebble', type: 'path', pts: lumpPts(r, -17, -1.8, 3.2, 2, 0.1, 9, 0.4), ramp: ROCK, tone: 1.1, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
  }
  else {
    ab(-7, -1, 1.1, true);
    ab(11, 0, 0.75, false);
  }
  seaGrass(add, r, { x: -20, y: 0, n: 3, h: 12, w: 2.6, spread: 5, ramp: KELP });
  return { name: q.kind === 'single' ? 'Big abalone' : 'Abalone shells', contact: null, main: SHELL };
}, { main: SHELL, spec: { kind: ['pair', 'single'] } });

// ---------- lost things ----------
const trap = F('lobster_trap', 'Lobster trap', 'Lost things', ['trap', 'crate', 'rope', 'old'], ({ r, q, add }) => {
  // an old wooden lobster trap lost on the bottom: a slatted half-round cage, its rope trailing up to a float
  mound(add, r, { x: 0, y: 0, w: 48, h: 4, ramp: SAND, tone: 1.3 });
  const cage = add({ name: 'Trap', type: 'path', pts: [[-20, 0.5], [-20, -12], [-14, -21], [0, -24], [14, -21], [20, -12], [20, 0.5]], ramp: WOOD, tone: 1.2, shade: 0.55, rim: 0.5, texture: 'weave', seed: 3, alpha: 0.95 });
  for (let i = 1; i < 6; i++) line(add, [[-20 + i * 6.6, 0], [-20 + i * 6.6, -24]], WOOD, { name: 'Slat', tone: 0.8, w: 1.6, clip: cage.id });
  for (const k of [0.4, 0.75]) line(add, arcPts(0, 0, 20.4, 24 * k + 2, 180, 360, 10), WOOD, { name: 'Hoop', tone: 1.8, w: 1.2, clip: cage.id });
  add({ name: 'Base', type: 'path', pts: rrect(-22, -3.4, 22, 0.6, 1), soft: false, ramp: WOOD, tone: 1.6, shade: 0.4, rim: 0.4, cast: 0.3 });
  const parts = [add({ name: 'Rope', type: 'line', pts: [[14, -20], [20, -32], [16, -48], [22, -62]], ramp: SAND, tone: 1.8, w: 1.2 }).id];
  parts.push(add({ name: 'Float', type: 'path', pts: rrect(17, -72, 27, -62, 4), soft: false, ramp: STAR, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.5 }).id);
  const ids = kelpStalk(add, r, { x: -18, y: -1, h: 30, ramp: KELP, float: GOLD, blades: 3, holdfast: false });
  return { main: WOOD, contact: { w: 44, a: 0.28 }, moves: { kind: 'rope', parts: [...parts, ...ids], pivot: [14, -20], period: 3, amount: 0.2 } };
}, { main: WOOD });

const lostAnchor = F('lost_anchor', 'Lost anchor', 'Lost things', ['anchor', 'old', 'iron'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 46, h: 5, ramp: SAND, tone: 1.3 });
  anchor(add, r, { x: -2, y: -1, h: 40, ramp: 'iron', tone: 1.3, tilt: q.tilt, rope: null });
  add({ name: 'Chain', type: 'line', pts: [[-2, -40], [8, -36], [14, -26], [16, -12], [22, -2], [30, 0]], ramp: 'iron', tone: 1.8, w: 2.2 });
  const ids = kelpStalk(add, r, { x: 12, y: -1, h: 36, ramp: KELP, float: GOLD, blades: 4, holdfast: true });
  anemone(add, r, { x: -14, y: -16, s: 0.36, ramp: PINK, tip: SHELL });
  return { main: 'iron', contact: { w: 40, a: 0.28 }, moves: { kind: 'bend', amount: 0.4, parts: ids } };
}, { main: 'iron', spec: { tilt: [-28, -12] } });

const kelpChest = F('kelp_chest', 'Tangled chest', 'Lost things', ['treasure', 'chest', 'kelp'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 44, h: 5, ramp: SAND, tone: 1.3 });
  chest(add, r, { x: 0, y: 0, w: 26, h: 18, ramp: WOOD, band: 'brass', open: q.open, gem: PINK, gem2: MINT });
  const ids = [];
  for (const [x, a, len] of [[-12, -100, 20], [10, -70, 16]]) ids.push(add({ name: 'Kelp', type: 'path', pts: ribbonOf(spine(x, -6, len, a, r.range(-30, 30), 5), 4.4, 1.6, 1.2), sharp: [5], ramp: KELP, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'folds', seed: r.int(1, 99) }).id);
  return { name: q.open ? 'Tangled chest, open' : 'Tangled chest', main: WOOD, contact: { w: 30, a: 0.28 }, moves: { kind: 'bend', amount: 0.4, parts: ids } };
}, { main: WOOD, spec: { open: [true, false] } });

const kelpHammock = F('kelp_hammock', 'Kelp hammock', 'Furniture', ['hammock', 'rest', 'sit', 'kelp'], ({ r, q, add }) => {
  // a soft blade of kelp slung between two stalks: somewhere for a sea friend to nap
  const W = 56;
  const parts = [];
  for (const sx of [-1, 1]) kelpStalk(add, r, { x: sx * W / 2, y: 0, h: 64, ramp: KELP, float: GOLD, blades: 4, lean: -sx * 4, holdfast: true });
  const top = -40;
  parts.push(add({ name: 'Kelp hammock', type: 'path', pts: [...sagLine([-W / 2 + 2, top], [W / 2 - 2, top], 9, 8), ...sagLine([W / 2 - 2, top], [-W / 2 + 2, top], 16, 8).slice(1, -1)], ramp: GOLD, tone: 1, shade: 0.5, rim: 0.5, gloss: 0.2, texture: 'folds', seed: 4, cast: 0.35 }).id);
  parts.push(add({ name: 'Shell pillow', type: 'path', pts: [[8, top + 5], [10, top - 1], [18, top - 2], [21, top + 4], [16, top + 7]], ramp: SHELL, tone: 0.6, shade: 0.4, rim: 0.5, cast: 0.3 }).id);
  return { main: GOLD, contact: { w: W + 10, a: 0.22 }, moves: { kind: 'pendulum', parts, pivot: [0, top], period: 2.4, amount: 0.3 } };
}, { main: GOLD });

const floatLamp = F('float_lantern', 'Float lantern', 'Lights', ['lantern', 'light', 'float'], ({ r, rv, q, add, night }) => {
  // a glass float lantern tied by a cord to a kelp stalk: it bobs on its cord, glowing at night
  holdRock(add, r, 26, 9);
  const ids = kelpStalk(add, r, { x: -6, y: -6, h: 70, ramp: KELP, float: GOLD, blades: 5, holdfast: true });
  const lx = 12;
  const ly = -44;
  const parts = [add({ name: 'Cord', type: 'line', pts: [[-4, -50], [4, -48], lx > 0 ? [lx, ly - 9] : [lx, ly - 9]], ramp: SAND, tone: 1.6, w: 0.9 }).id];
  const g = add({ name: 'Glass float', type: 'ellipse', e: { cx: lx, cy: ly, rx: 7.4, ry: 7.4 }, ramp: night ? 'butter' : MINT, tone: night ? 0.1 : 0.6, shade: night ? 0.1 : 0.45, rim: 0.7, gloss: 0.9, alpha: 0.92 });
  parts.push(g.id);
  parts.push(add({ name: 'Net', type: 'path', pts: ovalPts(lx, ly, 7.6, 7.6, 16), ramp: SAND, tone: 1.6, shade: 0.2, outline: false, texture: 'weave', seed: 5, alpha: 0.5, clip: g.id }).id);
  parts.push(add({ name: 'Cap', type: 'path', pts: rrect(lx - 2.6, ly - 10, lx + 2.6, ly - 6.6, 1), soft: false, ramp: 'brass', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.4 }).id);
  if (night) parts.push(add({ name: 'Light', type: 'ellipse', e: { cx: lx - 1, cy: ly + 0.5, rx: 3.6, ry: 4 }, ramp: 'butter', tone: 0, shade: 0, outline: false, gloss: 1 }).id);
  return { main: KELP, glow: night ? [{ x: lx, y: ly, r: 80, c: '#fff0b0', k: 0.55 }] : [], contact: { w: 24, a: 0.22 }, moves: { kind: 'bob', parts, amp: 2.4, period: 2.8 } };
}, { night: true });

const oysterBed = F('oyster_bed', 'Oyster bed', 'Rocks and shells', ['oyster', 'pearl', 'shell'], ({ r, q, add }) => {
  holdRock(add, r, 44, 10);
  giantClam(add, r, { x: -6, y: -6, s: 0.62, ramp: ROCK, mantle: PINK, open: 0.9, pearl: SHELL });
  giantClam(add, r, { x: 12, y: -4, s: 0.46, ramp: SAND, mantle: MINT, open: 0 });
  glint(add, -3, -18, 2.6, SHELL);
  seaGrass(add, r, { x: -20, y: -2, n: 3, h: 12, w: 2.6, spread: 5, ramp: KELP });
  return { main: ROCK, contact: { w: 40, a: 0.22 }, tags: ['pickup', 'pearl'] };
}, { main: ROCK });

const kelpAnemone = F('kelp_anemone', 'Anemone', 'Sea life', ['anemone', 'soft', 'rock'], ({ r, q, add }) => {
  holdRock(add, r, 32, 10);
  if (q.kind === 'pair') {
    anemone(add, r, { x: -7, y: -7, s: 0.9, ramp: q.c, tip: SHELL });
    anemone(add, r, { x: 10, y: -5, s: 0.6, ramp: PINK, tip: MINT });
  } else anemone(add, r, { x: 0, y: -7, s: q.kind === 'tall' ? 1 : 1.1, ramp: q.c, tip: q.kind === 'tall' ? GOLD : SHELL, tall: q.kind === 'tall' });
  seaGrass(add, r, { x: 15, y: -2, n: 2, h: 10, w: 2.6, spread: 4, ramp: KELP });
  return { name: { puff: 'Green anemone', tall: 'Tall anemone', pair: 'Anemone pair' }[q.kind], main: q.c, contact: { w: 28, a: 0.22 }, moves: { kind: 'sway', amount: 0.08, period: 2.4 } };
}, { spec: { kind: ['puff', 'tall', 'pair'], c: [MINT, KELP, PINK] } });

const pens = F('sea_pen', 'Sea pen', 'Sea life', ['plume', 'feather', 'soft'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 30, h: 4, ramp: SAND, tone: 1.3 });
  seaFan(add, r, { x: 0, y: -1, s: 1.15, kind: q.kind, ramp: q.kind === 'plume' ? GOLD : PINK, tone: 1 });
  shell(add, r, { x: 12, y: 0.3, s: 5.5, kind: 'scallop', ramp: SHELL });
  shell(add, r, { x: -12, y: 0.4, s: 5, kind: 'cowrie', ramp: STAR, tone: 0.8 });
  return { name: q.kind === 'plume' ? 'Sea pens' : 'Sea whips', main: q.kind === 'plume' ? GOLD : PINK, contact: null, moves: { kind: 'bend', amount: 0.35, period: 2.6 } };
}, { spec: { kind: ['plume', 'whip'] } });

const rowboat = F('sunken_rowboat', 'Sunken rowboat', 'Lost things', ['boat', 'wreck', 'old'], ({ r, q, add }) => {
  // a little rowing boat settled on the bottom, half in the sand, kelp growing out of it
  mound(add, r, { x: 0, y: 0, w: 72, h: 5, ramp: SAND, tone: 1.3 });
  const hull = add({ name: 'Hull', type: 'path', pts: [[-32, -14], [-26, -4], [-12, 0.5], [14, 0.5], [28, -5], [34, -17], [20, -12], [-18, -11]], sharp: [0, 5], ramp: WOOD, tone: 1.3, shade: 0.55, rim: 0.5, texture: 'grain', seed: 4 });
  for (const k of [0.35, 0.65]) line(add, [[-30, -14 + 12 * k], [0, -10 + 10 * k], [31, -16 + 12 * k]], WOOD, { name: 'Plank seam', tone: 2.6, w: 0.7, clip: hull.id });
  add({ name: 'Gunwale', type: 'path', pts: [[-33, -15], [-18, -12.4], [20, -13.4], [35, -18.4], [35, -16], [20, -11], [-18, -10], [-33, -12.6]], ramp: WOOD, tone: 0.9, shade: 0.4, rim: 0.5, cast: 0.3 });
  add({ name: 'Broken plank', type: 'path', pts: [[4, -3], [10, -7], [13, -2], [8, 0.5]], ramp: SAND, tone: 1.7, shade: 0.3, outline: false, clip: hull.id });
  add({ name: 'Oar', type: 'path', pts: [[-40, -2], [-20, -22], [-18.4, -20.6], [-38.4, -0.6]], soft: false, ramp: WOOD, tone: 1, shade: 0.4, rim: 0.4, cast: 0.4 });
  const ids = kelpStalk(add, r, { x: 2, y: -11, h: 44, ramp: KELP, float: GOLD, blades: 4, holdfast: false });
  mound(add, r, { x: -20, y: 0.4, w: 26, h: 5, ramp: SAND, tone: 1.2, name: 'Sand over it' });
  return { main: WOOD, contact: { w: 62, a: 0.26 }, moves: { kind: 'bend', amount: 0.4, parts: ids } };
}, { main: WOOD });

const bottles = F('old_bottles', 'Old bottles', 'Lost things', ['bottle', 'glass', 'find'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 36, h: 5, ramp: SAND, tone: 1.3 });
  bottle(add, r, { x: -6, y: -1, h: 18, ramp: KELP, paper: SAND, cork: WOOD, lie: true });
  bottle(add, r, { x: 9, y: 0, h: 15, ramp: DEEP, paper: SHELL, cork: WOOD });
  add({ name: 'Sea glass', type: 'path', pts: lumpPts(r, 16, -1.6, 3, 2, 0.15, 8, 0.4), ramp: MINT, tone: 0.5, shade: 0.3, rim: 0.6, gloss: 0.7 });
  seaGrass(add, r, { x: -18, y: 0, n: 3, h: 12, w: 2.6, spread: 5, ramp: KELP });
  return { main: KELP, contact: null, tags: ['quest'] };
}, { main: KELP });

const snorkel = F('lost_snorkel', 'Lost snorkel gear', 'Lost things', ['fin', 'snorkel', 'goofy', 'find'], ({ r, q, add }) => {
  // a lost swim fin and a snorkel resting on the sand: someone's holiday, sinking slowly into the kelp story
  mound(add, r, { x: 0, y: 0, w: 46, h: 4, ramp: SAND, tone: 1.3 });
  add({ name: 'Swim fin', type: 'path', pts: [[-22, -2], [-18, -6.6], [-8, -7.4], [6, -10], [12, -7], [10, -1], [-8, 0.5], [-20, 0.4]], ramp: q.c, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.3 });
  for (let i = 0; i < 3; i++) line(add, [[-8, -3.4 + i * 1.3], [9, -6 + i * 2]], q.c, { name: 'Fin rib', tone: 1.8, w: 0.7 });
  add({ name: 'Foot pocket', type: 'path', pts: [[-22, -2.4], [-19, -8], [-12, -8.4], [-10, -3]], ramp: DEEP, tone: 1.4, shade: 0.45, rim: 0.4 });
  add({ name: 'Snorkel', type: 'path', pts: ribbonOf([[14, -0.5], [24, -1.5], [28, -6], [29, -22]], 3.2, 3), ramp: STAR, tone: 0.9, shade: 0.45, rim: 0.5, gloss: 0.3, cast: 0.35 });
  add({ name: 'Mouthpiece', type: 'path', pts: rrect(10, -3.4, 15.6, 1, 1.4), soft: false, ramp: DEEP, tone: 1.5, shade: 0.4, rim: 0.4 });
  add({ name: 'Snorkel tip', type: 'path', pts: rrect(26.8, -26, 31.4, -21, 1.2), soft: false, ramp: SHELL, tone: 0.6, shade: 0.4, rim: 0.4 });
  seaGrass(add, r, { x: -28, y: 0, n: 3, h: 12, w: 2.6, spread: 5, ramp: KELP });
  return { main: q.c, contact: null };
}, { main: GOLD, spec: { c: [GOLD, PINK, MINT] } });

const kelpSign = F('kelp_sign', 'Kelp crossing sign', 'Signs and lights', ['sign', 'post', 'goofy'], ({ r, q, add }) => {
  holdRock(add, r, 24, 8);
  add({ name: 'Post', type: 'path', pts: rrect(-2, -46, 2, -4, 1), soft: false, ramp: WOOD, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'grain', seed: 3 });
  const b = add({ name: 'Sign', type: 'path', pts: [[0, -58], [13, -45], [0, -32], [-13, -45]], soft: false, ramp: GOLD, tone: 0.8, shade: 0.45, rim: 0.5, cast: 0.4 });
  add({ name: 'Sign border', type: 'path', pts: [[0, -55.6], [10.6, -45], [0, -34.4], [-10.6, -45]], soft: false, ramp: GOLD, tone: 0.5, shade: 0.3, outline: false, clip: b.id });
  // its picture: a little kelp stalk with a float
  add({ name: 'Painted kelp', type: 'path', pts: ribbonOf(spine(0, -37, 15, -90, 20, 5), 1.6, 1.2), ramp: KELP, tone: 1.6, shade: 0.2, outline: false, clip: b.id });
  add({ name: 'Painted blade', type: 'path', pts: leafPts(0.6, -44, 6, 1.8, -40, 0.4), ramp: KELP, tone: 1.4, shade: 0.2, outline: false, clip: b.id });
  add({ name: 'Painted float', type: 'ellipse', e: { cx: 1.4, cy: -51.4, rx: 1.8, ry: 1.8 }, ramp: STAR, tone: 1, shade: 0.2, outline: false, clip: b.id });
  const ids = seaGrass(add, r, { x: 9, y: -4, n: 3, h: 16, w: 2.6, spread: 6, ramp: KELP });
  urchin(add, r, { x: -9, y: -6, s: 0.4, ramp: URCHIN });
  return { main: WOOD, contact: { w: 22, a: 0.22 }, moves: { kind: 'bend', amount: 0.4, parts: ids } };
}, { main: WOOD });

const lettuce = F('sea_lettuce', 'Sea lettuce', 'Kelp', ['plant', 'frilly', 'green'], ({ r, q, add }) => {
  holdRock(add, r, 34, 9);
  for (const [x, y, s, c] of [[-7, -6, 1, MINT], [8, -5, 0.75, KELP]]) {
    const lobes = [];
    for (let i = 0; i < 6; i++) {
      const a = (190 + i * 32) * DEG;
      lobes.push({ x: x + cos(a) * 9 * s, y: y - 7 * s + sin(a) * 7 * s, r: 5.4 * s * r.range(0.85, 1.1) });
    }
    lobes.push({ x, y: y - 6 * s, r: 7 * s });
    const b = add({ name: 'Sea lettuce', type: 'path', pts: unionPts(lobes, 36, y + 0.5), ramp: c, tone: 0.9, shade: 0.45, rim: 0.55, gloss: 0.3, texture: 'folds', seed: r.int(1, 99), cast: 0.3 });
    for (let i = 0; i < 4; i++) line(add, arcPts(x + (i - 1.5) * 5 * s, y - 2 * s, 4 * s, 5 * s, 195, 345, 6), c, { name: 'Frill', tone: 0.3, w: 0.8, clip: b.id });
  }
  starfish(add, r, { x: 16, y: -2, s: 8, ramp: STAR, tone: 0.9 });
  return { main: MINT, contact: { w: 32, a: 0.22 }, moves: { kind: 'sway', amount: 0.08 } };
}, { main: MINT });

const cave = F('sea_cave', 'Sea cave', 'Rocks and shells', ['cave', 'rock', 'entrance', 'door'], ({ r, q, add }) => {
  // a low cave mouth in a mound of rock: a dark-blue hollow (soft, not black), kelp at its lip, a way in
  const outer = [[-44, 0.5], [-42, -16], [-32, -32], [-12, -42], [12, -42], [32, -32], [42, -16], [44, 0.5]];
  add({ name: 'Rock mound', type: 'path', pts: outer, ramp: ROCK, tone: 1.35, shade: 0.6, rim: 0.5, texture: 'speckle', seed: 2 });
  add({ name: 'Cave mouth', type: 'path', pts: [[-18, 0.5], [-17, -12], [-8, -22], [8, -22], [17, -12], [18, 0.5]], ramp: DEEP, tone: 1.9, shade: 0.4, rim: 0.2, outline: false });
  add({ name: 'Inner shade', type: 'path', pts: [[-12, 0.5], [-10, -10], [0, -16], [10, -10], [12, 0.5]], ramp: DEEP, tone: 2.4, shade: 0.2, outline: false });
  const ids = [];
  for (const [x, len, a] of [[-16, 16, 96], [-4, 12, 88], [10, 14, 84]]) ids.push(add({ name: 'Hanging kelp', type: 'path', pts: ribbonOf(spine(x, -20, len, a, r.range(-20, 20), 4), 4, 1.8, 1), sharp: [4], ramp: KELP, tone: 1.1, shade: 0.5, rim: 0.4 }).id);
  kelpStalk(add, r, { x: 30, y: -28, h: 30, ramp: GOLD, float: KELP, blades: 3, holdfast: false });
  anemone(add, r, { x: -32, y: -24, s: 0.4, ramp: PINK, tip: SHELL });
  return { main: ROCK, contact: { w: 80, a: 0.22 }, tags: ['entrance', 'swim through'], moves: { kind: 'sway', amount: 0.12, parts: ids } };
}, { main: ROCK });

export const FAMILIES_PROPS = [kelpF, clump, seaPalm, ribbonWeed, lettuce, kelpRock, cave, kelpAnemone, pens, urchins, stars, abalone, oysterBed, trap, lostAnchor, kelpChest, rowboat, bottles, snorkel, kelpHammock, kelpSign, floatLamp];

// ---------- backgrounds ----------
const W = VIEW.w;
const GREEN_SKIES = (() => {
  const s = waterSkies();
  // (green light under the kelp: every hour leans to sea-green)
  s.day.stops = [[0, '#c8f0c8'], [0.3, '#7cd0a8'], [0.72, '#2e8a8a'], [1, '#1a5a7a']];
  s.dawn.stops = [[0, '#e0dcc0'], [0.3, '#90c4a8'], [0.7, '#3a7a8a'], [1, '#22486e']];
  s.golden.stops = [[0, '#eee8a8'], [0.3, '#a0cc90'], [0.72, '#3a8070'], [1, '#1e4e60']];
  s.dusk.stops = [[0, '#b8a8d0'], [0.34, '#5a8aa0'], [0.76, '#2a4a70'], [1, '#1a2c50']];
  s.night.stops = [[0, '#2e5a7a'], [0.42, '#1c3a5a'], [1, '#10223e']];
  return s;
})();
// (a kelp stalk for a background: flat and plain far, detailed near)
function bgKelp(add, r, x, y, h, { ramp = KELP, flat = true, tone = 1.6, blades = 6, w = 3 } = {}) {
  const sp = spine(x, y + 2, h, -90 + r.range(-4, 4), r.range(-18, 18), 12);
  add({ name: 'Kelp stalk', type: 'path', pts: ribbonOf(sp, w, w * 0.7), ramp, tone: tone + 0.3, flat, outline: !flat, shade: flat ? 0 : 0.4 });
  for (let i = 0; i < blades; i++) {
    const k = 2 + Math.floor((i * (sp.length - 3)) / blades);
    const [bx, by] = sp[k];
    const side = i % 2 ? 1 : -1;
    const L = h * r.range(0.1, 0.16);
    add({ name: 'Kelp blade', type: 'path', pts: leafPts(bx, by, L, L * 0.28, side > 0 ? -50 + r.range(-10, 10) : -130 + r.range(-10, 10), side * 0.5), sharp: [0, 4], ramp, tone: tone + (i % 2) * 0.15, flat, outline: !flat, shade: flat ? 0 : 0.4, rim: flat ? 0 : 0.35 });
  }
}
function kelpLayer(r, seed, { id, name, y, depth, scroll, n, h, tone, ramp = KELP, flat = true, haze, floor = null, w = 3 }) {
  const { shapes, add } = layerBench();
  if (floor) {
    const f = tileWave(r, W, { amp: 5, waves: [1, 2, 3], base: -2 });
    seaFloor(add, r, f, W, { ramp: SAND, tone: floor, bottom: 120, ripples: 6 });
  } else bodyUnder(add, lineOf(tileWave(r, W, { amp: 4, waves: [2, 3] }), W), W, 140, { name: 'Floor', ramp: ROCK, tone: tone + 0.4 });
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.15, 0.85)) / n) * W;
    bgKelp(add, r, x, 0, h * r.range(0.8, 1.15), { ramp: i % 3 === 2 ? GOLD : ramp, flat, tone, w });
  }
  return { id, name, depth, scroll, y, w: W, haze, main: ramp, shapes };
}
const surface = (seed) => ({ id: 'surface', name: 'Surface above', depth: 0.05, scroll: 0.12, y: 26, w: W, haze: 0, main: SHELL, shapes: surfaceFromBelow(seed, W, { ramp: SHELL, alpha: 0.4 }) });
const shafts = (seed, o = {}) => ({ id: 'shafts', name: 'Green light', depth: 0.3, scroll: 0.25, y: 320, w: W, haze: 0, main: MINT, shapes: lightShafts(seed, W, { ramp: MINT, alpha: 0.15, ...o }) });
const LIGHT = { dusk: { tint: '#5a4ea0', a: 0.22 }, night: { tint: '#1a2a5e', a: 0.42 } };
const fgFronds = (seed, side = -1) => {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let i = 0; i < 3; i++) add({ name: 'Frond', type: 'path', pts: ribbonOf(spine((side < 0 ? 20 : 1060) + i * 22 * -side, 6, 150 + i * 30, -90 + side * -6, side * -20 + r.range(-10, 10), 8), 18, 6, 6), sharp: [8], ramp: KELP, tone: 1.8, shade: 0.3, rim: 0.2 });
  return shapes;
};
const kelpForest = bgFamily(THEME, 'kelp_forest', 'Kelp forest', (r, seed) => bgSet({ theme: THEME, id: 'kelp_forest', seed, name: 'Kelp forest', tags: ['underwater', 'kelp', 'green light', 'forest'],
  sky: GREEN_SKIES,
  layers: [surface(seed + 1),
    kelpLayer(r, seed, { id: 'far_kelp', name: 'Far kelp', y: 250, depth: 0.16, scroll: 0.18, n: 6, h: 230, tone: 2.1, ramp: DEEP, haze: 0.5 }),
    shafts(seed + 2),
    kelpLayer(r, seed, { id: 'mid_kelp', name: 'Kelp', y: 300, depth: 0.5, scroll: 0.45, n: 4, h: 260, tone: 1.6, flat: false, haze: 0.2, w: 4 }),
    kelpLayer(r, seed, { id: 'near_floor', name: 'Sea floor', y: 344, depth: 0.88, scroll: 0.82, n: 2, h: 300, tone: 1.4, flat: false, haze: 0, floor: 1.5, w: 6 })],
  fog: [{ between: ['far_kelp', 'shafts'], y: 250, h: 60, colour: '#a8e0c8', alpha: 0.28 }],
  foreground: [{ id: 'fronds', name: 'Kelp fronds', scroll: 1.35, y: 360, w: 1100, main: KELP, ink: 0.4, shapes: fgFronds(seed + 5) }],
  lights: LIGHT,
}));
const canopy = bgFamily(THEME, 'kelp_canopy', 'Kelp canopy', (r, seed) => {
  // under the canopy: the kelp's tops spreading along the surface, floats hanging, stalks going down out of sight
  const { shapes, add } = layerBench();
  for (let i = 0; i < 6; i++) {
    const x = ((i + r.range(0.1, 0.9)) / 6) * W;
    const L = r.range(60, 110);
    add({ name: 'Canopy blade', type: 'path', pts: ribbonOf(spine(x - L / 2, r.range(-6, 10), L, r.range(-8, 8), r.range(-20, 20), 6), 8, 3, 3), sharp: [6], ramp: GOLD, tone: 1.4, flat: true, outline: false, alpha: 0.9 });
    add({ name: 'Float', type: 'ellipse', e: { cx: x + r.range(-10, 10), cy: r.range(8, 16), rx: 4, ry: 4 }, ramp: GOLD, tone: 1, flat: true, outline: false });
    if (i % 2 === 0) bgKelp(add, r, x, 300, 300, { ramp: KELP, flat: true, tone: 1.7, blades: 4, w: 3 });
  }
  return bgSet({ theme: THEME, id: 'kelp_canopy', seed, name: 'Kelp canopy', tags: ['underwater', 'kelp', 'canopy', 'surface'],
    sky: GREEN_SKIES,
    layers: [surface(seed + 1), kelpLayer(r, seed, { id: 'far_kelp', name: 'Far kelp', y: 270, depth: 0.16, scroll: 0.18, n: 6, h: 250, tone: 2.1, ramp: DEEP, haze: 0.5 }), shafts(seed + 2, { n: 6, lean: 40 }), { id: 'canopy', name: 'The canopy', depth: 0.45, scroll: 0.4, y: 40, w: W, haze: 0.12, main: GOLD, shapes }, kelpLayer(r, seed, { id: 'near_floor', name: 'Sea floor', y: 350, depth: 0.88, scroll: 0.82, n: 2, h: 320, tone: 1.4, flat: false, haze: 0, floor: 1.5, w: 6 })],
    fog: [{ between: ['far_kelp', 'shafts'], y: 270, h: 70, colour: '#a8e0c8', alpha: 0.3 }],
    foreground: [{ id: 'fronds', name: 'Kelp fronds', scroll: 1.35, y: 360, w: 1100, main: KELP, ink: 0.4, shapes: fgFronds(seed + 5, 1) }],
    lights: LIGHT,
  });
});
const rockyBed = bgFamily(THEME, 'rocky_kelp_bed', 'Rocky kelp bed', (r, seed) => {
  const mid = layerBench();
  const g = reefLine(mid.add, r, W, { base: 0, amp: 30, spires: 3, ramp: ROCK, tone: 1.9, name: 'Rocks' });
  alongTop(mid.add, g, seed + 3, W, { n: 4, gap: 120, draw: (a, x, yy, rr) => bgKelp(a, rr, x, yy + 4, rr.range(150, 220), { ramp: rr.chance(0.3) ? GOLD : KELP, flat: false, tone: 1.4, w: 4 }) });
  alongTop(mid.add, g, seed + 4, W, { n: 3, gap: 160, draw: (a, x, yy, rr) => { for (let k = 0; k < 2; k++) urchin(a, rr, { x: x + k * 12, y: yy + 5, s: 0.7, ramp: URCHIN }); } });
  const near = layerBench();
  const f = tileWave(r, W, { amp: 6, waves: [1, 2], base: -3 });
  seaFloor(near.add, r, f, W, { ramp: SAND, tone: 1.5, bottom: 100 });
  alongTop(near.add, f, seed + 6, W, { n: 4, gap: 140, draw: (a, x, yy, rr) => { rock(a, rr, { x, y: yy + 5, w: 60, h: 22, ramp: ROCK, tone: 1.4 }); starfish(a, rr, { x: x + 8, y: yy - 9, s: 13, ramp: STAR, tone: 0.9 }); seaGrass(a, rr, { x: x - 34, y: yy + 4, n: 5, h: 34, w: 4, spread: 18, ramp: KELP }); } });
  return bgSet({ theme: THEME, id: 'rocky_kelp_bed', seed, name: 'Rocky kelp bed', tags: ['underwater', 'kelp', 'rocks', 'urchins'],
    sky: GREEN_SKIES,
    layers: [surface(seed + 1), kelpLayer(r, seed, { id: 'far_kelp', name: 'Far kelp', y: 240, depth: 0.16, scroll: 0.18, n: 5, h: 220, tone: 2.1, ramp: DEEP, haze: 0.5 }), shafts(seed + 2, { n: 4 }), { id: 'rocks', name: 'Kelp on the rocks', depth: 0.55, scroll: 0.5, y: 300, w: W, haze: 0.16, main: ROCK, shapes: mid.shapes }, { id: 'near_floor', name: 'Sea floor', depth: 0.88, scroll: 0.82, y: 346, w: W, main: SAND, shapes: near.shapes }],
    fog: [{ between: ['far_kelp', 'shafts'], y: 240, h: 60, colour: '#a8e0c8', alpha: 0.26 }],
    foreground: [{ id: 'fronds', name: 'Kelp fronds', scroll: 1.35, y: 360, w: 1100, main: KELP, ink: 0.4, shapes: fgFronds(seed + 5) }],
    lights: LIGHT,
  });
});
export const BACKGROUNDS = [kelpForest, canopy, rockyBed];
export const FAMILIES = [...FAMILIES_PROPS, ...BACKGROUNDS];

// ---------- effects ----------
export const EFFECTS = [
  fxOf(THEME, 'green_light', 'Swaying green light', { cat: 'ambient', element: 'light', size: 'big', loop: true, dur: 6, tags: ['light', 'kelp', 'underwater'], layers: [
    { name: 'Light', kind: 'rays', t0: 0, t1: 6, ease: 'linear', a0: 0.6, a1: 0.6, n: 5, w: 520, h: 380, s0: 30, s1: 30, angle: 80, cycles: 1, color: '#d8ffe8', core: '#ffffff', seed: 6, add: true },
    { name: 'Flecks', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 0.8, a1: 0.8, w: 500, h: 300, n: 8, s0: 2.6, s1: 2.6, cycles: 0, xcycles: 1, wander: 10, twinkle: 0.6, twK: 3, shape: 'twinkle', color: '#e8fff0', core: '#ffffff', seed: 12 },
  ] }),
  fxOf(THEME, 'kelp_bubbles', 'Kelp bubbles', { cat: 'ambient', element: 'water', size: 'big', loop: true, dur: 4, tags: ['bubbles', 'underwater'], layers: [
    { name: 'Bubbles', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 600, h: 360, n: 10, s0: 3.4, s1: 3.4, cycles: -2, xcycles: 0, sway: 9, swayK: 2, shape: 'bubble', colors: ['#c8fff0', '#e8fbff'], core: '#ffffff', seed: 23 },
  ] }),
  fxOf(THEME, 'drifting_blades', 'Drifting kelp bits', { cat: 'ambient', element: 'nature', size: 'big', loop: true, dur: 6, tags: ['kelp', 'leaves', 'drift'], layers: [
    { name: 'Bits of kelp', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 1, a1: 1, w: 620, h: 320, n: 7, s0: 4.6, s1: 4.6, cycles: 0, xcycles: 1, sway: 14, swayK: 2, spin: 1, shape: 'leaf', colors: ['#6ac890', '#d8c060', '#9ae0b8'], core: '#f0fff4', seed: 31 },
  ] }),
  fxOf(THEME, 'swell', 'Swell', { cat: 'weather', element: 'water', size: 'big', loop: true, dur: 4, tags: ['current', 'swell', 'underwater'], layers: [
    { name: 'Swell lines', kind: 'streaks', t0: 0, t1: 4, ease: 'linear', a0: 0.4, a1: 0.4, n: 7, w: 640, h: 300, len: 70, thick: 1.8, angle: 6, cycles: 2, curl: 1, color: '#d8ffe8', core: '#ffffff', seed: 9 },
  ] }),
  fxOf(THEME, 'kelp_wrap', 'Kelp wrap', { cat: 'debuff', element: 'nature', size: 'hit', loop: true, dur: 2, tags: ['slow', 'snare', 'kelp'], layers: [
    { name: 'Wrap', kind: 'swirl', t0: 0, t1: 2, ease: 'linear', a0: 0.75, a1: 0.75, y: -18, n: 3, s0: 18, s1: 18, turns: 0.8, thick: 3, spin: 1, squash: 0.45, color: '#5ac080', core: '#d8ffe0' },
    { name: 'Blades', kind: 'orbit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: -18, n: 3, s0: 4.6, s1: 4.6, spread1: 16, squash: 0.4, spin: 1, shape: 'leaf', colors: ['#5ac080', '#d8c060'], core: '#f0fff4' },
  ] }),
  fxOf(THEME, 'float_pop', 'Float pop', { cat: 'pickup', element: 'water', size: 'hit', dur: 0.9, tags: ['pop', 'bubble', 'pickup'], layers: [
    { name: 'Pop ring', kind: 'ring', t0: 0, t1: 0.5, ease: 'out', a0: 0.9, a1: 0, s0: 4, s1: 22, color: '#d8c060', core: '#ffffff' },
    { name: 'Bubbles out', kind: 'icons', t0: 0, t1: 0.9, ease: 'out', a0: 1, a1: 0, n: 8, s0: 3, s1: 2, spread0: 3, spread1: 28, rise: 12, shape: 'bubble', colors: ['#e8fbff', '#c8fff0'], core: '#ffffff', seed: 4 },
    { name: 'Sparkle', kind: 'glyph', t0: 0, t1: 0.5, ease: 'pop', a0: 1, a1: 0, s0: 3, s1: 9, shape: 'sparkle', color: '#fff6c8', core: '#ffffff' },
  ] }),
];

export const PICKS = {
  props: [
    ['kelp', 2], ['kelp', 4], ['kelp', 5], ['kelp', 1], ['kelp', 3],
    ['kelp_clump', 3], ['kelp_clump', 4], ['kelp_clump', 1], ['sea_palm', 1], ['sea_palm', 3],
    ['ribbon_weed', 2], ['ribbon_weed', 1], ['sea_lettuce', 1],
    ['kelp_rock', 4], ['kelp_rock', 1], ['kelp_rock', 2], ['sea_cave', 1],
    ['kelp_anemone', 4], ['kelp_anemone', 1], ['kelp_anemone', 2], ['sea_pen', 3], ['sea_pen', 1],
    ['urchins', 1], ['urchins', 2], ['urchins', 4], ['sea_stars', 5], ['sea_stars', 3], ['sea_stars', 1],
    ['abalone', 1], ['abalone', 3], ['oyster_bed', 1],
    ['lobster_trap', 1], ['lost_anchor', 1], ['kelp_chest', 1], ['kelp_chest', 5], ['sunken_rowboat', 1], ['old_bottles', 1], ['lost_snorkel', 1],
    ['kelp_hammock', 1], ['kelp_sign', 1], ['float_lantern', 1, ['night']],
  ],
  backgrounds: [['kelp_forest', 1], ['kelp_canopy', 1], ['rocky_kelp_bed', 1]],
};
