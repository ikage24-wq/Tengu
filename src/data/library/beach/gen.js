// Tropical beach (docs/library.md, pack 4 "Water and coast"): sunny sand, palms, turquoise. The theme's generators:
// its prop families (each `draft(seed, params, { season | time })` a whole library prop, pure and seeded, never
// Math.random), its background sets (far sea and islands to the near sand, skies for every hour) and its effects.
// The game has no set time (the player: "it can be everything, future, space, cartoony ... current time"), so the
// beach has its old driftwood and tiki torches beside a cool box, a radio and a pool float.
// PICKS are the drafts saved into props/, backgrounds/ and fx/ (tools/zz-lib-water-save.mjs writes them).
import { VIEW, layerBench, tileWave, lineOf, bodyUnder, band, edgeLine, alongTop, wrapD, cloud, cloudLayer, glints, foam, island, bgPalm, bgTuft, bgSail, hangingFronds, bottomGrass, bgSet, bgFamily, fxOf, seeded } from './scenery.js';
import { family, makePalette, mound, flame, post, crate, ropeCoil, lantern, rock, shell, starfish, tuft, frond, flagCloth, lifeRing, bottle, parasol, body, blob, line, box, glint, rrect, ovalPts, arcPts, sym, spine, ribbonOf, sagLine, turn, shift, starPts, scallops, wavePts, lumpPts, leafPts, lerp, clamp, DEG, TAU } from './kit.js';

export const THEME = 'beach';
export const PALETTE = makePalette(THEME, {
  sand: { c: '#f2d8a0', light: true, s: 0.5 },
  sea: '#36c4c8',
  coral: '#ff8a6a',
  palm: '#3f9a5a',
  frond: '#a2cc58',
  wood: '#c0905c',
  bark: { c: '#9a7a62', s: 0.22 },
  shell: { c: '#f8cfd8', light: true, s: 0.7 },
  sun: '#ffc845',
  sky: '#4aa4ec',
  rock: { c: '#a39cb0', s: 0.12 },
  cloth: { c: '#f2efe6', light: true, s: 0.3 },
  deep: '#4a5a96',
});
const SAND = 'beach_sand';
const SEA = 'beach_sea';
const CORAL = 'beach_coral';
const PALM = 'beach_palm';
const FROND = 'beach_frond';
const WOOD = 'beach_wood';
const BARK = 'beach_bark';
const SHELL = 'beach_shell';
const SUN = 'beach_sun';
const SKY = 'beach_sky';
const ROCK = 'beach_rock';
const CLOTH = 'beach_cloth';
const DEEP = 'beach_deep';
const F = (id, name, cat, tags, draw, o = {}) => family(THEME, id, name, cat, tags, draw, { main: o.main ?? WOOD, accent: o.accent, ...o });
const { sin, cos, abs, min, max, PI, hypot, round } = Math;
// (three points straight across a ribbon at its spine's point i, `hw` either side, sagging a little)
function across(sp, i, hw, sag = 0.8) {
  const [px, py] = sp[i];
  const [ax, ay] = sp[Math.max(0, i - 1)];
  const [bx, by] = sp[Math.min(sp.length - 1, i + 1)];
  const d = hypot(bx - ax, by - ay) || 1;
  const nx = -(by - ay) / d;
  const ny = (bx - ax) / d;
  return [[px + nx * hw, py + ny * hw], [px, py + sag], [px - nx * hw, py - ny * hw]];
}
// (a little painted wave on a board or a sign: a curl of sea with a foam tip)
function waveIcon(add, x, y, s, clip) {
  const pts = [[x - s, y + s * 0.5], [x - s * 0.7, y - s * 0.1], [x - s * 0.1, y - s * 0.6], [x + s * 0.6, y - s * 0.55], [x + s * 0.95, y - s * 0.1], [x + s * 0.6, y - s * 0.05], [x + s * 0.35, y - s * 0.3], [x + s * 0.05, y - s * 0.1], [x + s * 0.2, y + s * 0.3], [x + s, y + s * 0.5]];
  add({ name: 'Painted wave', type: 'path', pts, sharp: [0, 4, 9], ramp: SEA, tone: 0.9, shade: 0.3, rim: 0.3, outline: false, clip });
  add({ name: 'Foam', type: 'path', pts: [[x + s * 0.3, y - s * 0.42], [x + s * 0.62, y - s * 0.5], [x + s * 0.86, y - s * 0.18], [x + s * 0.6, y - s * 0.22]], ramp: CLOTH, tone: 0.2, shade: 0.1, outline: false, clip });
}
// (a painted sun: a soft disc in a ring of rounded rays)
function sunIcon(add, x, y, s, clip) {
  add({ name: 'Painted sun rays', type: 'path', pts: starPts(x, y, s, 0.7, 8, -90), ramp: SUN, tone: 0.9, shade: 0.2, outline: false, clip });
  add({ name: 'Painted sun', type: 'ellipse', e: { cx: x, cy: y, rx: s * 0.58, ry: s * 0.58 }, ramp: SUN, tone: 0.4, shade: 0.2, outline: false, gloss: 0.3, clip });
}

// ---------- plants ----------
const palm = F('palm', 'Palm tree', 'Plants', ['plant', 'tree', 'palm', 'tropical', 'shade'], ({ r, q, add }) => {
  const H = q.h;
  mound(add, r, { x: 0, y: 0, w: q.kind === 'twin' ? 40 : 30, h: 4.5, ramp: SAND });
  const trunks = q.kind === 'twin'
    ? [{ x: -2.5, lean: -16 - r.range(0, 6), h: H * 0.82, k: 0.9 }, { x: 2.5, lean: 12 + r.range(0, 6), h: H, k: 1 }]
    : [{ x: 0, lean: q.kind === 'lean' ? (q.lean >= 0 ? 1 : -1) * (18 + abs(q.lean)) : q.lean * 0.45, h: q.kind === 'short' ? H * 0.6 : H, k: 1 }];
  for (const t of trunks) {
    const sp = spine(t.x, 0.5, t.h, -90 + t.lean, -t.lean * 0.9, 7);
    const w0 = (q.kind === 'short' ? 11 : 9) * t.k;
    const tr = add({ name: 'Trunk', type: 'path', pts: ribbonOf(sp, w0, 5.2 * t.k, 0.8), ramp: BARK, tone: 1, shade: 0.6, rim: 0.5, texture: 'scales', seed: r.int(1, 99) });
    for (let i = 1; i < sp.length - 1; i += q.kind === 'twin' ? 2 : 1) {
      const hw = (lerp(w0, 5.2 * t.k, i / (sp.length - 1)) + 0.8 * sin((PI * i) / (sp.length - 1))) / 2 + 0.6;
      line(add, across(sp, i, hw, 1.4), BARK, { name: 'Trunk ring', tone: 2.6, w: 1, clip: tr.id });
    }
    const [cx, cy] = sp[sp.length - 1];
    const n = Math.round(q.fronds * (q.kind === 'twin' ? 0.72 : 1) * t.k);
    const fronds = [];
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0.5 : i / (n - 1);
      const a = lerp(-172, -8, u) + r.range(-8, 8) + t.lean * 0.3;
      const up = 1 - abs(u - 0.5) * 2;
      const droop = (a < -90 ? -1 : 1) * r.range(55, 85) * (0.55 + 0.45 * (1 - up));
      fronds.push({ a, droop, len: (24 + H * 0.3) * r.range(0.92, 1.08) * (0.9 + 0.2 * (1 - up)) * t.k, back: i % 2 === 1 });
    }
    // the back fronds (deeper), the coconuts under the crown, the front fronds (lit)
    for (const f of fronds.filter((f) => f.back)) frond(add, r, { x: cx, y: cy, len: f.len * 0.95, ang: f.a - 10, bend: f.droop, w: 12.5 * t.k, teeth: 7, ramp: PALM, tone: 1.3, cast: 0, rib: false });
    const nn = Math.round(q.nuts);
    for (let k = 0; k < nn; k++) blob(add, cx + (k - (nn - 1) / 2) * 4.6 + r.range(-0.6, 0.6), cy + 4 + (k % 2) * 1.8, 3.8, 3.6, WOOD, { name: 'Coconut', tone: 1.9, shade: 0.5, gloss: 0.45, cast: 0.4 });
    for (const f of fronds.filter((f) => !f.back)) frond(add, r, { x: cx, y: cy - 0.5, len: f.len, ang: f.a, bend: f.droop, w: 13 * t.k, teeth: 7, ramp: FROND, tone: 1.05, cast: 0.4 });
    blob(add, cx, cy - 0.6, 3.2 * t.k, 2.4 * t.k, PALM, { name: 'Crown', tone: 1.2, shade: 0.4, outline: false });
  }
  return { moves: { kind: 'sway', period: 2.8, amount: 0.14 }, contact: { w: 26, a: 0.3 } };
}, { main: BARK, spec: { kind: ['tall', 'lean', 'twin', 'short'], h: [56, 84], lean: [-14, 14], fronds: [6, 8], nuts: [1, 3.4] } });

const duneGrass = F('dune_grass', 'Dune grass', 'Plants', ['plant', 'grass', 'dune'], ({ r, rv, q, add, season }) => {
  const autumn = season === 'autumn';
  const g1 = autumn ? SUN : FROND;
  const g2 = autumn ? WOOD : PALM;
  const W = q.w;
  mound(add, r, { x: 0, y: 0, w: W, h: q.kind === 'vine' ? 4 : 8, ramp: SAND });
  if (q.kind === 'vine') {
    // beach morning glory: creeping stems, round leaves, trumpet flowers
    const stems = [];
    for (let s = 0; s < 3; s++) {
      const dir = s === 1 ? -1 : 1;
      const x0 = r.range(-4, 4);
      stems.push(sagLine([x0, -2.5], [x0 + dir * W * r.range(0.32, 0.46), -0.8], -r.range(1.5, 3), 6));
    }
    for (const st of stems) line(add, st, g2, { name: 'Runner', tone: 1.8, w: 1.1 });
    for (const st of stems) for (let i = 1; i < st.length; i += 2) {
      const [lx, ly] = st[i];
      body(add, [[lx, ly], [lx - 3.4, ly - 2.6], [lx - 2.6, ly - 6.2], [lx, ly - 5], [lx + 2.6, ly - 6.2], [lx + 3.4, ly - 2.6]], i % 4 === 1 ? g1 : g2, { name: 'Leaf', tone: autumn ? 1.2 : 1, sharp: [0, 3], cast: 0.35, gloss: 0.15 });
    }
    const flowers = autumn ? 1 : 3;
    for (let k = 0; k < 3; k++) {
      const st = stems[k];
      const [fx, fy] = st[st.length - 2];
      const z = r.range(3.4, 4.4);
      if (k >= flowers) continue;
      body(add, [[fx - z, fy - z * 1.5], [fx, fy - z * 1.15], [fx + z, fy - z * 1.5], [fx + z * 0.5, fy - z * 0.5], [fx, fy], [fx - z * 0.5, fy - z * 0.5]], SHELL, { name: 'Trumpet flower', tone: 1.2, sharp: [4], cast: 0.35, gloss: 0.2 });
      blob(add, fx, fy - z * 1.3, z * 0.5, z * 0.22, SHELL, { name: 'Flower throat', tone: 0.3, shade: 0.2, outline: false });
    }
    return { contact: null };
  }
  const n = q.kind === 'oats' ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * W * 0.26 + r.range(-2, 2);
    const h = q.h * (i === 1 ? 1 : r.range(0.6, 0.8));
    tuft(add, r, { x, y: -2 - (i === 1 ? 2 : 0), w: W * 0.3, h, n: 6, ramp: i % 2 ? g2 : g1, tone: i % 2 ? 1.3 : 0.95, lean: r.range(-0.6, 0.6) + 0.3, name: 'Dune grass' });
  }
  if (q.kind === 'oats') {
    // sea oats: tall stems, each with a nodding head of soft spikelets
    for (let s = 0; s < 3; s++) {
      const x0 = (s - 1) * 4 + r.range(-1, 1);
      const sp = spine(x0, -4, q.h * r.range(1.05, 1.35), -90 + (s - 1) * 10 + 6, 40, 5);
      line(add, sp, g1, { name: 'Oat stem', tone: 1.6, w: 1 });
      const [hx, hy] = sp[sp.length - 1];
      for (let k = 0; k < 4; k++) {
        const ang = 60 + k * 26 + r.range(-6, 6);
        add({ name: 'Spikelet', type: 'path', pts: leafPts(hx + k * 0.9, hy + k * 1.6, 5.2, 1.6, ang), sharp: [0, 4], ramp: autumn ? SUN : SAND, tone: autumn ? 0.9 : 1.6, shade: 0.4, rim: 0.4, cast: 0.3 });
      }
    }
  }
  if (!autumn && rv.chance(0.6) && q.kind !== 'oats') shell(add, rv, { x: W * 0.32, y: 0, s: 6, kind: 'scallop', ramp: SHELL });
  return { moves: { kind: 'bend', amount: 0.4, period: 1.6 }, contact: null };
}, { main: FROND, seasons: ['autumn'], spec: { kind: ['dune', 'oats', 'vine'], w: [26, 38], h: [16, 24] } });

// ---------- rocks, shells and finds ----------
const shells = F('shells', 'Shells on the sand', 'Rocks and shells', ['shell', 'beach', 'small'], ({ r, q, add }) => {
  const kinds = ['scallop', 'conch', 'cowrie', 'clam', 'whelk', 'dollar'];
  if (q.kind === 'pile') {
    mound(add, r, { x: 0, y: 0, w: 30, h: 6, ramp: SAND });
    const spots = [[-8, -3.5, 7.5, 'scallop', -14], [6, -4, 9, 'conch', 8], [-1, -6.5, 6.5, 'cowrie', 0], [10, -0.5, 6, 'clam', 10]];
    spots.forEach(([x, y, s, k, rot], i) => shell(add, r, { x, y, s: s * q.s, kind: k, ramp: i === 1 ? SHELL : i === 2 ? SUN : i === 3 ? CORAL : CLOTH, tone: i === 2 ? 0.5 : 0.8, rot }));
    starfish(add, r, { x: -11, y: 0.3, s: 9 * q.s, ramp: CORAL, tone: 1, rot: -96 });
  } else if (q.kind === 'conch') {
    add({ name: 'Wet sand', type: 'ellipse', e: { cx: 0, cy: -1, rx: 17, ry: 3.4 }, ramp: SAND, tone: 1.6, shade: 0.2, outline: false, gloss: 0.3 });
    shell(add, r, { x: 0, y: 0, s: 17 * q.s, kind: 'conch', ramp: SHELL, tone: 0.75 });
    shell(add, r, { x: 12, y: 0.4, s: 6, kind: 'scallop', ramp: CORAL, tone: 0.8, rot: 18 });
  } else {
    add({ name: 'Wet sand', type: 'ellipse', e: { cx: 0, cy: -1, rx: 19, ry: 3.6 }, ramp: SAND, tone: 1.6, shade: 0.2, outline: false, gloss: 0.3 });
    starfish(add, r, { x: -4, y: 0, s: 15 * q.s, ramp: q.star, tone: 0.95, rot: -90 + r.range(-12, 12) });
    shell(add, r, { x: 9, y: 0.3, s: 7, kind: r.pick(kinds.slice(2)), ramp: SHELL, tone: 0.7 });
    shell(add, r, { x: 13.5, y: 0.6, s: 6, kind: 'dollar', ramp: CLOTH, tone: 0.9 });
  }
  return { contact: null, tags: q.kind === 'pile' ? ['pile'] : [q.kind] };
}, { main: SHELL, spec: { kind: ['pile', 'conch', 'star'], s: [0.95, 1.15], star: [CORAL, SUN, SHELL] } });

const rockpool = F('rock_pool', 'Rock pool', 'Rocks and shells', ['rock', 'pool', 'water'], ({ r, q, add }) => {
  if (q.kind === 'pile') {
    const sizes = [[0, 0, 38, 14, 0], [-3, -12, 28, 11, 0.4], [2, -21.5, 18, 8.5, -0.5]];
    for (const [x, y, w, h, lean] of sizes) rock(add, r, { x, y: y * q.s, w: w * q.s, h: h * q.s, ramp: ROCK, wet: 0.3, cracks: 1, cast: y ? 0.45 : 0, tone: 1.1, lean, band: y ? 0 : 3.5 });
    tuft(add, r, { x: 12 * q.s, y: -9 * q.s, w: 9, h: 7, ramp: PALM, tone: 1.1, lean: 0.8, name: 'Seaweed' });
    shell(add, r, { x: -14 * q.s, y: 0.4, s: 6, kind: 'scallop', ramp: SHELL });
    return { contact: { w: 36 * q.s, a: 0.3 } };
  }
  // a pool held between rocks: the far rock, the water, the near rocks, a starfish in the shallows
  rock(add, r, { x: 4, y: -5, w: 36 * q.s, h: 17 * q.s, ramp: ROCK, tone: 1.3, wet: 0.2, lean: 0.4, band: 3 });
  const pool = add({ name: 'Pool', type: 'ellipse', e: { cx: 0, cy: -2.6, rx: 19 * q.s, ry: 4.6 * q.s }, ramp: SEA, tone: 0.9, shade: 0.4, rim: 0.7, gloss: 0.6 });
  line(add, wavePts(-10 * q.s, 6 * q.s, -3.6 * q.s, 0.5, 1.5, 8), CLOTH, { name: 'Shine', tone: 0.2, w: 0.9, clip: pool.id });
  starfish(add, r, { x: 4 * q.s, y: -1.4, s: 8, ramp: CORAL, tone: 0.9, rot: -80 });
  rock(add, r, { x: -17 * q.s, y: 0, w: 19 * q.s, h: 10 * q.s, ramp: ROCK, wet: 0.35, cast: 0.4, band: 2.5, lean: -0.4 });
  rock(add, r, { x: 18 * q.s, y: 0, w: 15 * q.s, h: 7.5 * q.s, ramp: ROCK, wet: 0.35, cast: 0.4, tone: 1.3, band: 2 });
  tuft(add, r, { x: -16 * q.s, y: -9 * q.s, w: 8, h: 6, ramp: PALM, tone: 1, lean: -0.6, name: 'Seaweed' });
  return { contact: { w: 46 * q.s, a: 0.3 }, moves: { kind: 'water', amp: 0.6, parts: [pool.id] } };
}, { main: ROCK, spec: { kind: ['pool', 'pile'], s: [0.9, 1.1] } });

const driftwood = F('driftwood', 'Driftwood', 'Rocks and shells', ['wood', 'driftwood', 'beach', 'seat'], ({ r, q, add }) => {
  if (q.kind === 'stump') {
    // an upturned stump washed up: its roots in the air, smoothed silver by the sea
    mound(add, r, { x: 0, y: 0, w: 34, h: 4, ramp: SAND });
    const roots = [];
    for (let i = 0; i < 4; i++) {
      const a = -150 + i * 40 + r.range(-8, 8);
      roots.push(add({ name: 'Root', type: 'path', pts: ribbonOf(spine(r.range(-2, 2), -13, r.range(13, 18), a, (a < -90 ? -1 : 1) * r.range(40, 70), 5), 6.4, 2.6), sharp: [], ramp: BARK, tone: 0.7, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.3 }));
    }
    const st = add({ name: 'Stump', type: 'path', pts: sym([[0, 0.5], [-8, 0.3], [-7, -8], [-6.5, -15], [0, -16]], 0), ramp: BARK, tone: 0.55, shade: 0.55, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
    line(add, [[-3, -14], [-2, -8], [-3.5, -2]], BARK, { name: 'Crack', tone: 2.4, w: 0.8, taper: true, clip: st.id });
    shell(add, r, { x: 9, y: 0.4, s: 6.5, kind: 'cowrie', ramp: SHELL });
    add({ name: 'Pebble', type: 'path', pts: lumpPts(r, -11, -1.6, 3, 1.9, 0.1, 9, 0.4), ramp: ROCK, tone: 1, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
    return { contact: { w: 30, a: 0.3 } };
  }
  const L = q.len;
  mound(add, r, { x: 2, y: 0, w: L * 0.9, h: 3, ramp: SAND, tone: 1.05 });
  for (const px of [-L * 0.42, L * 0.36]) add({ name: 'Pebble', type: 'path', pts: lumpPts(r, px, -1.6, 2.8, 1.8, 0.1, 9, 0.4), ramp: ROCK, tone: 1, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
  const sp = spine(-L / 2, -3, L, -4 + r.range(-3, 3), r.range(-10, 10), 6);
  const lg = add({ name: 'Driftwood log', type: 'path', pts: ribbonOf(sp, q.kind === 'branch' ? 6 : 9.5, q.kind === 'branch' ? 3 : 6.5, 1), ramp: BARK, tone: 0.6, shade: 0.55, rim: 0.55, texture: 'grain', seed: r.int(1, 99), cast: 0 });
  if (q.kind === 'branch') {
    const forks = [];
    for (const [i, a, len] of [[2, -60, 13], [4, -120, 11], [5, 30, 9]]) forks.push(spine(sp[i][0], sp[i][1] - 1, len, a + r.range(-10, 10), r.range(-20, 20), 4));
    for (const fk of forks) add({ name: 'Fork', type: 'path', pts: ribbonOf(fk, 3, 1.2), ramp: BARK, tone: 0.75, shade: 0.5, rim: 0.5, cast: 0.35 });
    const [hx, hy] = forks[0][2];
    add({ name: 'Hanging weed', type: 'path', pts: [[hx - 1.6, hy - 1], [hx + 1.8, hy - 1.4], [hx + 2.4, hy + 4], [hx + 1, hy + 8], [hx, hy + 3.6], [hx - 1.4, hy + 6], [hx - 2, hy + 1.6]], ramp: PALM, tone: 1.1, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.4 });
    shell(add, r, { x: -L * 0.3, y: 0.4, s: 5.5, kind: 'cowrie', ramp: SUN, tone: 0.6 });
  } else {
    const [ex, ey] = sp[0];
    const end = add({ name: 'End grain', type: 'ellipse', e: { cx: ex + 1, cy: ey, rx: 2.6, ry: 4.6 }, ramp: WOOD, tone: 0.7, shade: 0.3, rim: 0.3, cast: 0.3 });
    line(add, ovalPts(ex + 1, ey, 1.4, 2.6, 12, 0, 360, true), WOOD, { name: 'Ring', tone: 1.8, w: 0.6, clip: end.id });
    add({ name: 'Knot', type: 'ellipse', e: { cx: sp[3][0], cy: sp[3][1] + 0.5, rx: 2, ry: 1.4 }, ramp: BARK, tone: 1.7, shade: 0.3, outline: false, clip: lg.id });
    const wx = sp[4][0];
    add({ name: 'Seaweed', type: 'path', pts: [[wx - 5, sp[4][1] - 4.5], [wx, sp[4][1] - 5.4], [wx + 5, sp[4][1] - 4], [wx + 4, sp[4][1] + 1], [wx + 2.5, sp[4][1] + 4.5], [wx + 1.4, sp[4][1] - 1], [wx - 1, sp[4][1] + 3.6], [wx - 3, sp[4][1] - 1.5]], ramp: PALM, tone: 1.2, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.4 });
    starfish(add, r, { x: -L * 0.28, y: 0.6, s: 8, ramp: CORAL, tone: 0.9, rot: -70 });
  }
  shell(add, r, { x: L * 0.18, y: 0.4, s: 6, kind: q.kind === 'branch' ? 'whelk' : 'scallop', ramp: SHELL });
  return { contact: { w: L * 0.9, a: 0.28 }, tags: q.kind === 'log' ? ['sit'] : [] };
}, { main: BARK, spec: { kind: ['log', 'branch', 'stump'], len: [40, 56] } });

// ---------- seaside fun ----------
const PAIRS = [[CORAL, CLOTH], [SKY, CLOTH], [SUN, CORAL], [SEA, CLOTH], [SHELL, SKY]];
const parasolF = F('parasol', 'Beach parasol', 'Seaside fun', ['parasol', 'umbrella', 'shade'], ({ r, q, add, season }) => {
  const closed = season === 'winter';
  const [A, B] = q.colours;
  mound(add, r, { x: 0, y: 0, w: 18, h: 3.4, ramp: SAND });
  if (q.kind === 'tiki' && !closed) {
    // a straw umbrella: a thatched dome with a ragged hem on a bamboo pole
    const H = q.h;
    const R = q.w / 2;
    const pole = add({ name: 'Bamboo pole', type: 'path', pts: rrect(-1.4, -H, 1.4, 0.5, 0.8), soft: false, ramp: WOOD, tone: 0.9, shade: 0.5, rim: 0.5 });
    for (const k of [0.3, 0.6]) line(add, [[-1.6, -H * k], [1.6, -H * k]], WOOD, { name: 'Node', tone: 2.2, w: 0.9, clip: pole.id });
    const hem = [];
    const n = 11;
    for (let i = 0; i <= n; i++) hem.push([R - (2 * R * i) / n, -H + 4 + (i % 2 ? 4.5 : 0) + r.range(-0.6, 0.6)]);
    const roof = add({ name: 'Thatch', type: 'path', pts: [[-R, -H + 3.5], [-R * 0.62, -H - 7], [0, -H - 13], [R * 0.62, -H - 7], ...hem], sharp: hem.map((_, i) => 4 + i).filter((i) => (i - 4) % 2 === 1), ramp: SUN, tone: 1.35, shade: 0.6, rim: 0.45, cast: 0.3 });
    for (let i = -3; i <= 3; i++) line(add, [[i * 1.2, -H - 12.5], [i * R * 0.2, -H - 5], [i * R * 0.3, -H + 6]], SUN, { name: 'Straw', tone: 2.3, w: 0.7, clip: roof.id });
    line(add, arcPts(0, -H - 2, R * 0.8, 3, 180, 360, 8), WOOD, { name: 'Tie', tone: 1.8, w: 1.1, clip: roof.id });
    add({ name: 'Top knot', type: 'ellipse', e: { cx: 0, cy: -H - 13.5, rx: 2.6, ry: 2 }, ramp: SUN, tone: 1.6, shade: 0.4, rim: 0.4 });
  } else {
    parasol(add, r, { x: 0, y: 0, h: q.h, w: q.w, rampA: A, rampB: B, panels: q.kind === 'scallop' ? 7 : 6, fringe: q.kind === 'fringe', tilt: q.tilt, closed, pole: CLOTH, dome: q.kind === 'scallop' ? 0.38 : 0.3 });
  }
  return { moves: { kind: 'sway', period: 2.2, amount: 0.1 }, name: closed ? 'Beach parasol, furled' : q.kind === 'tiki' ? 'Straw umbrella' : undefined, main: q.kind === 'tiki' && !closed ? SUN : A, contact: { w: 16, a: 0.3 } };
}, { seasons: ['winter'], spec: { kind: ['stripes', 'scallop', 'fringe', 'tiki'], h: [48, 58], w: [48, 62], tilt: [-12, 12], colours: PAIRS } });

const deckChair = F('deck_chair', 'Deck chair', 'Furniture', ['chair', 'seat', 'sit', 'beach'], ({ r, q, add }) => {
  const [A, B] = q.colours;
  if (q.kind === 'lounger') {
    // a sun lounger seen from the side: a slatted bed, its back raised, a soft striped cushion, a rolled towel
    const L = 58;
    const x0 = -L / 2;
    for (const lx of [x0 + 5, x0 + L - 18]) post(add, r, { x: lx, y: 0, h: 11, w: 2.6, ramp: WOOD, top: 'flat', cast: 0 });
    blob(add, x0 + L - 7, -3, 3, 3, DEEP, { name: 'Wheel', tone: 1.6, shade: 0.4, gloss: 0.3 });
    const bed = add({ name: 'Frame', type: 'path', pts: rrect(x0, -13, x0 + L - 14, -9.5, 1.4), soft: false, ramp: WOOD, tone: 1, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.3 });
    const back = add({ name: 'Backrest', type: 'path', pts: [[x0 + L - 16, -9.5], [x0 + L - 14, -13], [x0 + L - 1, -36], [x0 + L + 2.4, -34.5], [x0 + L - 11, -9.5]], sharp: [0, 4], ramp: WOOD, tone: 1.05, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.3 });
    for (let i = 1; i < 6; i++) line(add, [[x0 + (i * (L - 14)) / 6, -12.8], [x0 + (i * (L - 14)) / 6, -9.8]], WOOD, { name: 'Slat gap', tone: 2.8, w: 0.6, clip: bed.id });
    void back;
    const cu = add({ name: 'Cushion', type: 'path', pts: [[x0 + 1, -13], [x0 + 1.4, -17], [x0 + L - 18, -17.4], [x0 + L - 3.4, -37.4], [x0 + L - 0.4, -35.6], [x0 + L - 13, -13]], sharp: [0, 5], ramp: A, tone: 0.9, shade: 0.5, rim: 0.45, cast: 0.35 });
    for (let i = 0; i < 6; i++) line(add, [[x0 + 4 + i * 8, -17.6], [x0 + 4 + i * 8, -12.6]], B, { name: 'Stripe', tone: 0.9, w: 3.2, clip: cu.id });
    const tw = add({ name: 'Rolled towel', type: 'path', pts: rrect(x0 + L - 14, -26, x0 + L - 5, -20, 3), soft: false, ramp: B === CLOTH ? SEA : CLOTH, tone: 0.9, shade: 0.5, rim: 0.5, texture: 'folds', seed: r.int(1, 99), cast: 0.45 });
    line(add, ovalPts(x0 + L - 5.6, -23, 1.6, 2.4, 10, 0, 360, true), B === CLOTH ? SEA : CLOTH, { name: 'Roll', tone: 2, w: 0.6, clip: tw.id });
    return { name: 'Sun lounger', contact: { w: L * 0.8, a: 0.28 }, main: WOOD };
  }
  // a folding deck chair seen from the front: its back rails, the striped canvas sagging to the seat bar, front legs
  const W = q.kind === 'low' ? 30 : 26;
  const top = q.kind === 'low' ? -28 : -46;
  const seat = q.kind === 'low' ? -10 : -17;
  const tl = -W / 2 + 2;
  const trr = W / 2 - 2;
  for (const [sx, tx] of [[-W / 2 - 1, tl], [W / 2 + 1, trr]]) add({ name: 'Back rail', type: 'path', pts: [[sx - 1.6, 0.4], [tx - 1.5, top - 2], [tx + 1.5, top - 2], [sx + 1.6, 0.4]], soft: false, ramp: WOOD, tone: 1.35, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  const cv = add({ name: 'Canvas', type: 'path', pts: [[tl, top], [tl - 0.8, (top + seat) / 2], [-W / 2 + 0.6, seat], [0, seat + 3.2], [W / 2 - 0.6, seat], [trr + 0.8, (top + seat) / 2], [trr, top]], sharp: [0, 6], ramp: B, tone: 0.75, shade: 0.55, rim: 0.4, texture: 'folds', seed: r.int(1, 99), cast: 0.3 });
  const nS = 5;
  for (let i = 0; i < nS; i += 2) {
    const a = -W / 2 + (W * i) / nS;
    const b = -W / 2 + (W * (i + 1)) / nS;
    add({ name: 'Canvas stripe', type: 'path', pts: [[a, top - 1], [b, top - 1], [b, seat + 5], [a, seat + 5]], soft: false, ramp: A, tone: 1, shade: 0.4, outline: false, clip: cv.id });
  }
  add({ name: 'Sag shade', type: 'path', pts: [[-W / 2, seat - 6], [0, seat - 2.4], [W / 2, seat - 6], [W / 2, seat + 4], [-W / 2, seat + 4]], ramp: DEEP, tone: 1.6, shade: 0, outline: false, alpha: 0.18, clip: cv.id });
  add({ name: 'Top bar', type: 'path', pts: rrect(-W / 2 - 2, top - 2.6, W / 2 + 2, top + 0.6, 1.5), soft: false, ramp: WOOD, tone: 1, shade: 0.5, rim: 0.5, gloss: 0.15, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  add({ name: 'Seat bar', type: 'path', pts: rrect(-W / 2 - 2.6, seat - 1.4, W / 2 + 2.6, seat + 1.8, 1.4), soft: false, ramp: WOOD, tone: 0.95, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
  for (const sx of [-W / 2 - 2.4, W / 2 + 2.4]) add({ name: 'Front leg', type: 'path', pts: [[sx - 1.5, seat - 1], [sx + 1.5, seat - 1], [sx + 1.8 * Math.sign(sx), 0.4], [sx - 1.2 + 1.8 * Math.sign(sx), 0.4]], soft: false, ramp: WOOD, tone: 0.9, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  add({ name: 'Foot bar', type: 'path', pts: rrect(-W / 2 - 1, -3.6, W / 2 + 1, -1.6, 1), soft: false, ramp: WOOD, tone: 1.2, shade: 0.4, rim: 0.4, cast: 0.3 });
  if (q.kind === 'low') {
    for (const sx of [-1, 1]) add({ name: 'Armrest', type: 'path', pts: rrect(sx > 0 ? W / 2 - 1 : -W / 2 - 5, seat - 8, sx > 0 ? W / 2 + 5 : -W / 2 + 1, seat - 5.6, 1.2), soft: false, ramp: WOOD, tone: 0.9, shade: 0.5, rim: 0.5, cast: 0.4 });
    add({ name: 'Cup', type: 'path', pts: rrect(W / 2 + 0.6, seat - 14, W / 2 + 4.8, seat - 7.6, 1), soft: false, ramp: SKY, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.4 });
    line(add, [[W / 2 + 3.2, seat - 13.6], [W / 2 + 4.6, seat - 18]], CORAL, { name: 'Straw', tone: 1, w: 1 });
  } else if (q.extra === 'towel') {
    add({ name: 'Towel', type: 'path', pts: [[tl + 2, top - 3], [trr - 4, top - 3], [trr - 3, top + 12], [trr - 6, top + 14], [trr - 9, top + 11.5], [tl + 5, top + 9], [tl + 1, top + 10]], ramp: B === CLOTH ? SEA : SUN, tone: 0.9, shade: 0.5, rim: 0.4, texture: 'folds', seed: r.int(1, 99), cast: 0.5 });
  } else if (q.extra === 'hat') {
    const hx = trr + 1.5;
    const hy = top + 9;
    add({ name: 'Hat brim', type: 'ellipse', e: { cx: hx, cy: hy, rx: 8, ry: 2.6, a: 15 }, ramp: SUN, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'weave', seed: 3, cast: 0.5 });
    add({ name: 'Hat crown', type: 'path', pts: [[hx - 4.4, hy - 0.4], [hx - 4, hy - 4.6], [hx, hy - 6], [hx + 4, hy - 3.8], [hx + 4.4, hy + 0.8]], ramp: SUN, tone: 1, shade: 0.5, rim: 0.5, texture: 'weave', seed: 4, cast: 0.3 });
    add({ name: 'Hat ribbon', type: 'path', pts: [[hx - 4.3, hy - 1.8], [hx + 4.4, hy - 0.8], [hx + 4.3, hy + 0.6], [hx - 4.4, hy - 0.4]], ramp: CORAL, tone: 1, shade: 0.4, outline: false });
  }
  return { name: q.kind === 'low' ? 'Low beach chair' : undefined, contact: { w: W + 8, a: 0.28 }, main: WOOD, accent: A };
}, { spec: { kind: ['folding', 'folding', 'low', 'lounger'], colours: PAIRS, extra: ['towel', 'hat', 'none'] } });

const sandcastle = F('sandcastle', 'Sandcastle', 'Seaside fun', ['sandcastle', 'sand', 'toy'], ({ r, q, add }) => {
  const S = q.s;
  // (a bucket-moulded tower: tapered, two ridges, merlons on top, an arched window)
  const tower = (x, w, h, merl = 3, win = true) => {
    const fl = w * 0.12;
    const mh = h * 0.16;
    const n = merl * 2 - 1;
    const mw = w / n;
    const pts = [[x - w / 2 - fl, 0.5], [x - w / 2, -h]];
    for (let i = 0; i < n; i++) {
      const a = x - w / 2 + i * mw;
      const top = i % 2 ? -h : -h - mh;
      pts.push([a + (i ? 0.3 : 0), top], [a + mw - (i < n - 1 ? 0.3 : 0), top]);
    }
    pts.push([x + w / 2, -h], [x + w / 2 + fl, 0.5]);
    const t = add({ name: 'Tower', type: 'path', pts, soft: false, ramp: SAND, tone: 0.9, shade: 0.6, rim: 0.55, texture: 'speckle', seed: r.int(1, 99), cast: 0.3 });
    for (const k of [0.32, 0.68]) {
      const yy = -h * k;
      add({ name: 'Ridge', type: 'path', pts: [[x - w / 2 - fl * (1 - k) - 1, yy - 0.8], [x + w / 2 + fl * (1 - k) + 1, yy - 0.8], [x + w / 2 + fl * (1 - k) + 1, yy + 0.9], [x - w / 2 - fl * (1 - k) - 1, yy + 0.9]], soft: false, ramp: SAND, tone: 0.5, shade: 0.3, rim: 0.4, outline: false, clip: t.id });
      line(add, [[x - w / 2 - 2, yy + 1.2], [x + w / 2 + 2, yy + 1.2]], SAND, { name: 'Ridge shadow', tone: 2, w: 0.7, clip: t.id });
    }
    if (win) add({ name: 'Window', type: 'path', pts: [[x - w * 0.11, -h * 0.42], [x - w * 0.11, -h * 0.56], [x, -h * 0.64], [x + w * 0.11, -h * 0.56], [x + w * 0.11, -h * 0.42]], sharp: [0, 4], ramp: SAND, tone: 2.5, shade: 0.3, outline: false, clip: t.id });
    return { t, top: -h - mh };
  };
  const flag = (x, y, ramp) => {
    line(add, [[x, y + 1], [x, y - 11]], WOOD, { name: 'Flag stick', tone: 1.6, w: 0.9 });
    flagCloth(add, r, { x: x + 0.3, y: y - 11, w: 7, h: 4.5, ramp, tone: 0.9, wave: 0.6, pennant: true });
  };
  mound(add, r, { x: 0, y: 0, w: 44 * S, h: 4, ramp: SAND, tone: 1.1 });
  if (q.kind === 'castle') {
    const wall = add({ name: 'Wall', type: 'path', pts: [[-12 * S, 0.5], [-12 * S, -12 * S], [-7 * S, -12 * S], [-7 * S, -14.5 * S], [-3 * S, -14.5 * S], [-3 * S, -12 * S], [2 * S, -12 * S], [2 * S, -14.5 * S], [6 * S, -14.5 * S], [6 * S, -12 * S], [12 * S, -12 * S], [12 * S, 0.5]], soft: false, ramp: SAND, tone: 1.05, shade: 0.55, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
    add({ name: 'Gate', type: 'path', pts: [[-3.4 * S, 0.5], [-3.4 * S, -5.5 * S], [0, -8.4 * S], [3.4 * S, -5.5 * S], [3.4 * S, 0.5]], sharp: [0, 4], ramp: SAND, tone: 2.4, shade: 0.3, outline: false, clip: wall.id });
    const a = tower(-15 * S, 11 * S, 22 * S, 3);
    const b = tower(15 * S, 13 * S, 28 * S, 3);
    flag(-15 * S, a.top, CORAL);
    flag(15 * S, b.top, SKY);
    shell(add, r, { x: 15 * S, y: -6 * S, s: 5, kind: 'scallop', ramp: SHELL, cast: 0.3 });
  } else if (q.kind === 'bucket') {
    const xs = [-13 * S, 0, 13 * S];
    xs.forEach((x, i) => tower(x, 10.5 * S, (i === 1 ? 20 : 15) * S, i === 1 ? 3 : 2, i === 1));
    flag(0, -20 * S - 3.2 * S, q.flag);
    // the spade left standing in the sand beside them
    const sx = 23 * S;
    add({ name: 'Spade blade', type: 'path', pts: [[sx - 4, -1], [sx - 4.2, -7], [sx + 4.2, -7], [sx + 4, -1], [sx, 2]], sharp: [4], ramp: q.flag === SKY ? CORAL : SKY, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.3 });
    add({ name: 'Spade handle', type: 'path', pts: rrect(sx - 1, -24, sx + 1, -6.5, 0.8), soft: false, ramp: q.flag === SKY ? CORAL : SKY, tone: 1.1, shade: 0.4, rim: 0.4 });
    add({ name: 'Spade grip', type: 'path', pts: rrect(sx - 3.4, -26.5, sx + 3.4, -23.4, 1.4), soft: false, ramp: q.flag === SKY ? CORAL : SKY, tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.3 });
  } else {
    const t = tower(0, 18 * S, 26 * S, 4);
    tower(-12 * S, 9 * S, 13 * S, 2, false);
    flag(0, t.top, q.flag);
    shell(add, r, { x: -4 * S, y: -12 * S, s: 4.5, kind: 'cowrie', ramp: SHELL, cast: 0.3 });
    shell(add, r, { x: 5 * S, y: -18.5 * S, s: 4.5, kind: 'scallop', ramp: CORAL, cast: 0.3 });
  }
  add({ name: 'Moat', type: 'path', pts: [[-22 * S, 1], [-14 * S, -0.6], [0, -0.2], [14 * S, -0.8], [22 * S, 1], [14 * S, 2.6], [0, 2.4], [-14 * S, 2.8]], ramp: SEA, tone: 0.9, shade: 0.3, rim: 0.6, gloss: 0.5 });
  return { contact: null };
}, { main: SAND, spec: { kind: ['tower', 'castle', 'bucket'], s: [0.95, 1.12], flag: [CORAL, SKY, SUN] } });

const bucket = F('bucket', 'Bucket and spade', 'Seaside fun', ['bucket', 'spade', 'toy', 'sand'], ({ r, q, add }) => {
  const [A, B] = q.colours;
  const H = 16;
  const pail = (x, y, rot) => {
    const T = (p) => (rot ? turn(p, rot, x, y - H / 2) : p);
    const b = add({ name: 'Bucket', type: 'path', pts: T([[x - 6, y + 0.4], [x - 8.2, y - H], [x + 8.2, y - H], [x + 6, y + 0.4]]), soft: false, ramp: A, tone: 0.95, shade: 0.55, rim: 0.5, gloss: 0.35 });
    add({ name: 'Rim', type: 'path', pts: T(rrect(x - 9, y - H - 1.2, x + 9, y - H + 2.2, 1.2)), soft: false, ramp: A, tone: 0.65, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Painted star', type: 'path', pts: T(starPts(x, y - H * 0.45, 4.2, 0.45, 5, -90)), ramp: B, tone: 0.6, shade: 0.3, outline: false, clip: b.id });
    return b;
  };
  if (q.kind === 'tipped') {
    mound(add, r, { x: 7, y: 0, w: 24, h: 5, ramp: SAND, tone: 1 });
    const b = pail(-6, 0, -84);
    void b;
    add({ name: 'Spilled sand', type: 'path', pts: [[1, 0.5], [3, -5], [8, -7.4], [14, -4.6], [17, 0.5]], ramp: SAND, tone: 0.85, shade: 0.4, rim: 0.5, texture: 'speckle', seed: 5, cast: 0.3 });
    shell(add, r, { x: 9, y: -6.4, s: 5, kind: 'scallop', ramp: SHELL, cast: 0.3 });
    starfish(add, r, { x: 20, y: -2.4, s: 7, ramp: SUN, tone: 0.8, rot: -100 });
    add({ name: 'Spade', type: 'path', pts: [[10, 0.6], [12, -2.2], [26, -1.8], [26.6, 0.2], [24, 1.4], [12.4, 1.4]], ramp: B, tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Spade blade', type: 'path', pts: [[19, -0.6], [21, -4], [27, -3.6], [28.6, 0.6], [21, 1.4]], ramp: B, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
    return { name: 'Tipped bucket', contact: null, main: A, accent: B };
  }
  if (q.kind === 'can') {
    // a toy watering can: round body, spout, rose, a loop handle, a painted flower; a puddle where it's been used
    add({ name: 'Puddle', type: 'ellipse', e: { cx: 14, cy: -0.6, rx: 9, ry: 2 }, ramp: SEA, tone: 0.9, shade: 0.3, rim: 0.6, gloss: 0.5, outline: false });
    const b = add({ name: 'Watering can', type: 'path', pts: rrect(-8, -15, 8, 0.4, 4), soft: false, ramp: A, tone: 0.95, shade: 0.55, rim: 0.5, gloss: 0.35 });
    add({ name: 'Spout', type: 'path', pts: [[6, -5], [16, -15.5], [17.6, -14], [7, -2]], soft: false, ramp: A, tone: 1.05, shade: 0.5, rim: 0.5, cast: 0.3 });
    add({ name: 'Rose', type: 'ellipse', e: { cx: 17.6, cy: -15.6, rx: 2.4, ry: 3, a: 40 }, ramp: B, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.3 });
    add({ name: 'Handle', type: 'line', pts: arcPts(-1, -15, 6.4, 6, 180, 360, 10), ramp: A, tone: 1.4, w: 2.2 });
    for (let k = 0; k < 5; k++) blob(add, -1 + cos((k * 72 - 90) * DEG) * 2.3, -8 + sin((k * 72 - 90) * DEG) * 2.3, 1.7, 1.4, B, { name: 'Painted petal', tone: 0.6, shade: 0.2, outline: false, rim: 0, clip: b.id });
    blob(add, -1, -8, 1.3, 1.3, SUN, { name: 'Petal middle', tone: 0.6, shade: 0.2, outline: false, rim: 0, clip: b.id });
    return { name: 'Toy watering can', contact: { w: 20, a: 0.3 }, main: A, accent: B };
  }
  mound(add, r, { x: 0, y: 0, w: 26, h: 3, ramp: SAND });
  // the spade stuck in the bucket's sand, then the bucket in front of its handle
  const sx = 3;
  add({ name: 'Spade handle', type: 'path', pts: turn(rrect(sx - 1, -34, sx + 1, -12, 0.8), 12, sx, -12), soft: false, ramp: B, tone: 1.05, shade: 0.4, rim: 0.4 });
  add({ name: 'Spade grip', type: 'path', pts: turn(rrect(sx - 3.6, -36.6, sx + 3.6, -33.4, 1.4), 12, sx, -12), soft: false, ramp: B, tone: 0.85, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.3 });
  add({ name: 'Handle', type: 'line', pts: arcPts(0, -16, 8.6, 9, 190, 350, 10), ramp: DEEP, tone: 1.6, w: 1 });
  pail(0, 0, 0);
  add({ name: 'Heaped sand', type: 'path', pts: [[-8, -15.6], [-5, -18.4], [0, -19.6], [5, -18], [8, -15.6]], ramp: SAND, tone: 0.8, shade: 0.3, rim: 0.5, texture: 'speckle', seed: 4, cast: 0.3 });
  add({ name: 'Base band', type: 'path', pts: [[-7, -4], [7, -4], [6.2, 0.4], [-6.2, 0.4]], soft: false, ramp: A, tone: 1.6, shade: 0.4, outline: false });
  shell(add, r, { x: 12, y: 0.3, s: 5.5, kind: 'clam', ramp: SHELL });
  shell(add, r, { x: -12, y: 0.4, s: 5, kind: 'cowrie', ramp: SUN, tone: 0.6 });
  return { contact: { w: 20, a: 0.32 }, main: A, accent: B };
}, { spec: { kind: ['bucket', 'tipped', 'can'], colours: [[CORAL, SUN], [SKY, SUN], [SUN, CORAL], [SEA, SHELL]] } });

// ---------- buildings ----------
const shack = F('surf_shack', 'Surf shack', 'Buildings', ['building', 'shop', 'surf', 'counter'], ({ r, rv, q, add, night }) => {
  const W = q.w;
  const x0 = -W / 2;
  const x1 = W / 2;
  const fl = -7;
  const wallTop = -40;
  for (const sx of [x0 + 4, 0, x1 - 4]) add({ name: 'Stilt', type: 'path', pts: rrect(sx - 1.8, fl, sx + 1.8, 0.4, 0.8), soft: false, ramp: WOOD, tone: 1.6, shade: 0.5, rim: 0.3 });
  const wall = add({ name: 'Wall', type: 'path', pts: rrect(x0 + 2, wallTop, x1 - 2, fl, 0.8), soft: false, ramp: WOOD, tone: 1.05, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  for (const i of [1, 2, 7, 8]) line(add, [[x0 + 2 + ((W - 4) * i) / 9, wallTop], [x0 + 2 + ((W - 4) * i) / 9, fl]], WOOD, { name: 'Board seam', tone: 2.7, w: 0.6, clip: wall.id });
  // the counter window: a warm inside, a shelf, things on it; an awning over it
  const wx0 = x0 + W * 0.2;
  const wx1 = x1 - W * 0.2;
  const wy0 = wallTop + 9;
  const wy1 = fl - 13;
  add({ name: 'Inside', type: 'path', pts: rrect(wx0, wy0, wx1, wy1, 1), soft: false, ramp: night ? SUN : DEEP, tone: night ? 0.5 : 1.7, shade: 0.4, rim: 0, outline: false });
  for (let i = 0; i < 2; i++) add({ name: 'Shelf jar', type: 'path', pts: rrect(wx0 + 3 + i * 6, wy0 + 4, wx0 + 7 + i * 6, wy0 + 9, 1.2), soft: false, ramp: [CORAL, SEA, SUN][i], tone: night ? 0.6 : 1.3, shade: 0.4, outline: false, gloss: 0.4 });
  add({ name: 'Counter', type: 'path', pts: rrect(wx0 - 3, wy1 - 1, wx1 + 3, wy1 + 2.6, 1), soft: false, ramp: WOOD, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.5 });
  if (q.kind === 'juice') {
    for (const [i, cx] of [[0, wx0 + 5]]) {
      blob(add, cx, wy1 - 4, 3.6, 3.2, WOOD, { name: 'Coconut cup', tone: 2.1, shade: 0.5, gloss: 0.4, cast: 0.4 });
      line(add, [[cx + 0.6, wy1 - 6.6], [cx + 2.4 + i, wy1 - 11.6]], i ? CORAL : SKY, { name: 'Straw', tone: 1, w: 1.1 });
    }
    add({ name: 'Pineapple', type: 'ellipse', e: { cx: (wx0 + wx1) / 2, cy: wy1 - 5, rx: 3.6, ry: 4.6 }, ramp: SUN, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'scales', seed: 7, cast: 0.4 });
    tuft(add, r, { x: (wx0 + wx1) / 2, y: wy1 - 9, w: 6, h: 6, n: 4, ramp: PALM, tone: 1 });
  } else {
    blob(add, wx0 + 6, wy1 - 3.6, 4.4, 2.6, SHELL, { name: 'Wax pot', tone: 0.8, shade: 0.4, gloss: 0.5, cast: 0.4 });
    add({ name: 'Fins box', type: 'path', pts: rrect(wx1 - 12, wy1 - 6, wx1 - 2, wy1 - 1, 1), soft: false, ramp: SKY, tone: 1, shade: 0.4, rim: 0.4, cast: 0.4 });
  }
  const aw = add({ name: 'Awning', type: 'path', pts: [[wx0 - 6, wy0 - 1], [wx0 - 3, wy0 - 6], [wx1 + 3, wy0 - 6], [wx1 + 6, wy0 - 1], ...scallops(wx1 + 6, wx0 - 6, wy0 - 1, 6, 2.6, 2).slice(1, -1)], ramp: q.awning, tone: 0.95, shade: 0.5, rim: 0.4, cast: 0.5 });
  for (let i = 1; i < 6; i += 2) add({ name: 'Awning stripe', type: 'path', pts: [[wx0 - 6 + ((wx1 - wx0 + 12) * i) / 6, wy0 + 3], [wx0 - 3 + ((wx1 - wx0 + 6) * i) / 6, wy0 - 7], [wx0 - 3 + ((wx1 - wx0 + 6) * (i + 1)) / 6, wy0 - 7], [wx0 - 6 + ((wx1 - wx0 + 12) * (i + 1)) / 6, wy0 + 3]], soft: false, ramp: CLOTH, tone: 0.6, shade: 0.3, outline: false, clip: aw.id });
  // the deck it stands on
  add({ name: 'Deck', type: 'path', pts: rrect(x0 - 2, fl - 1, x1 + 2, fl + 2.6, 1), soft: false, ramp: WOOD, tone: 1.3, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.5 });
  // its roof: thatch (a ragged hem) or planks
  if (q.roof === 'thatch') {
    const hem = [];
    const n = 15;
    for (let i = 0; i <= n; i++) hem.push([x1 + 6 - ((W + 12) * i) / n, wallTop + 4 + (i % 2 ? 4 : 0) + r.range(-0.5, 0.5)]);
    const roof = add({ name: 'Thatch roof', type: 'path', pts: [[x0 - 6, wallTop + 3], [x0 + 4, wallTop - 14], [0, wallTop - 19], [x1 - 4, wallTop - 14], ...hem], sharp: hem.map((_, i) => 4 + i).filter((i) => (i - 4) % 2 === 1), ramp: SUN, tone: 1.35, shade: 0.6, rim: 0.45, cast: 0.5 });
    for (const i of [-4, -2, 0, 2, 4]) line(add, [[i * 2, wallTop - 18.5], [i * W * 0.07, wallTop - 8], [i * W * 0.1, wallTop + 6]], SUN, { name: 'Straw', tone: 2.3, w: 0.8, clip: roof.id });
  } else {
    const roof = add({ name: 'Plank roof', type: 'path', pts: [[x0 - 5, wallTop + 1], [x0 - 2, wallTop - 7], [x1 + 2, wallTop - 12], [x1 + 5, wallTop - 5.5], [x1 + 4, wallTop - 3.4], [x0 - 4, wallTop + 3]], soft: false, ramp: CORAL, tone: 1.15, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.5 });
    for (const i of [2, 4, 6]) line(add, [[x0 - 4 + ((W + 8) * i) / 7, wallTop + 3 - (9.5 * i) / 7], [x0 - 2 + ((W + 4) * i) / 7, wallTop - 7 - (5 * i) / 7]], CORAL, { name: 'Roof seam', tone: 2.6, w: 0.6, clip: roof.id });
  }
  // the sign over the window: a painted wave and a sun
  const sy = wallTop - (q.roof === 'thatch' ? 22 : 15);
  for (const px of [-W * 0.16, W * 0.16]) add({ name: 'Sign post', type: 'path', pts: rrect(px - 1.1, sy - 2, px + 1.1, sy + (q.roof === 'thatch' ? 5 : 7.5), 0.5), soft: false, ramp: WOOD, tone: 1.5, shade: 0.4, rim: 0.3 });
  const sg = add({ name: 'Sign', type: 'path', pts: rrect(-W * 0.24, sy - 9, W * 0.24, sy, 2.4), soft: false, ramp: CLOTH, tone: 0.5, shade: 0.4, rim: 0.4, texture: 'grain', seed: 9, cast: 0.5 });
  waveIcon(add, -W * 0.06, sy - 4.2, 5, sg.id);
  sunIcon(add, W * 0.14, sy - 4.6, 3.2, sg.id);
  // surfboards leaning on its side
  const bx = x1 + 3;
  for (const [k, ramp] of [[0, q.board], [1, q.board === CORAL ? SKY : CORAL]]) {
    const cx = bx + k * 6;
    const b = add({ name: 'Surfboard', type: 'path', pts: turn([[cx, 0.4], [cx - 3.6, -4], [cx - 4, -20], [cx - 2.4, -33], [cx, -38], [cx + 2.4, -33], [cx + 4, -20], [cx + 3.6, -4]], 8 + k * 4, cx, 0), sharp: [4], ramp, tone: 0.9, shade: 0.5, rim: 0.55, gloss: 0.5, cast: 0.45 });
    line(add, turn([[cx, -2], [cx, -36]], 8 + k * 4, cx, 0), CLOTH, { name: 'Stringer', tone: 0.4, w: 0.9, clip: b.id });
  }
  const glow = night ? [{ x: 0, y: (wy0 + wy1) / 2, r: 90, c: '#ffd89a', k: 0.55 }] : [];
  return { glow, contact: { w: W + 14, a: 0.3 }, name: q.kind === 'juice' ? 'Juice shack' : undefined };
}, { night: true, spec: { kind: ['surf', 'juice'], roof: ['thatch', 'planks'], w: [58, 70], awning: [CORAL, SKY, SEA], board: [CORAL, SKY, SUN] } });

const lifeguard = F('lifeguard_tower', 'Lifeguard tower', 'Buildings', ['building', 'tower', 'lookout', 'climb'], ({ r, rv, q, add, night }) => {
  const W = 30;
  const deckY = -36;
  const roofY = deckY - 26;
  // the back legs (deeper), the front legs and their cross braces
  for (const sx of [-W * 0.3, W * 0.3]) post(add, r, { x: sx, y: -2, h: 36, w: 3, ramp: WOOD, top: 'flat', tone: 2, cast: 0 });
  for (const sx of [-W / 2 + 1, W / 2 - 1]) post(add, r, { x: sx, y: 0, h: 37, w: 4, ramp: WOOD, top: 'flat', tone: 1.2, lean: sx > 0 ? -1.5 : 1.5, cast: 0 });
  for (const [a, b] of [[[-W / 2 + 2, -6], [W / 2 - 2, -30]], [[W / 2 - 2, -6], [-W / 2 + 2, -30]]]) add({ name: 'Brace', type: 'path', pts: ribbonOf([a, b], 2.4, 2.4), soft: false, ramp: WOOD, tone: 1.35, shade: 0.4, rim: 0.4, cast: 0.3 });
  // the ramp up to the deck
  add({ name: 'Ramp', type: 'path', pts: [[W / 2 - 2, deckY + 1], [W / 2 + 2, deckY - 1], [W / 2 + 24, -1], [W / 2 + 20, 0.6]], soft: false, ramp: WOOD, tone: 1, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  for (let i = 1; i < 6; i++) line(add, [[W / 2 + (i * 21) / 6 - 1.5, deckY + 1 + (i * 36) / 6 - 1.6], [W / 2 + (i * 21) / 6 + 1.5, deckY + 1 + (i * 36) / 6 - 3]], WOOD, { name: 'Tread', tone: 2.4, w: 1 });
  add({ name: 'Deck', type: 'path', pts: rrect(-W / 2 - 4, deckY - 1, W / 2 + 4, deckY + 3, 1), soft: false, ramp: WOOD, tone: 0.95, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.5 });
  // the cabin: painted boards, a window, a roof in the lifeguard's colour
  const cab = add({ name: 'Cabin', type: 'path', pts: rrect(-W / 2 + 1, roofY + 3, W / 2 - 1, deckY - 1, 1), soft: false, ramp: q.cabin, tone: 0.95, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  for (let i = 1; i < 6; i++) line(add, [[-W / 2 + 1 + ((W - 2) * i) / 6, roofY + 3], [-W / 2 + 1 + ((W - 2) * i) / 6, deckY - 1]], q.cabin, { name: 'Board seam', tone: 2.5, w: 0.6, clip: cab.id });
  add({ name: 'Window', type: 'path', pts: rrect(-W * 0.3, roofY + 7, W * 0.3, roofY + 16, 1.5), soft: false, ramp: night ? SUN : SKY, tone: night ? 0.3 : 1.1, shade: 0.4, rim: 0.4, gloss: night ? 0.7 : 0.4 });
  line(add, [[0, roofY + 7], [0, roofY + 16]], CLOTH, { name: 'Window bar', tone: 0.6, w: 1.2 });
  add({ name: 'Cross plate', type: 'path', pts: rrect(-4, deckY - 9, 4, deckY - 2.5, 1.2), soft: false, ramp: CLOTH, tone: 0.4, shade: 0.3, rim: 0.4, cast: 0.3 });
  add({ name: 'Cross', type: 'path', pts: [[-0.9, deckY - 8], [0.9, deckY - 8], [0.9, deckY - 6.7], [2.6, deckY - 6.7], [2.6, deckY - 4.9], [0.9, deckY - 4.9], [0.9, deckY - 3.5], [-0.9, deckY - 3.5], [-0.9, deckY - 4.9], [-2.6, deckY - 4.9], [-2.6, deckY - 6.7], [-0.9, deckY - 6.7]], soft: false, ramp: CORAL, tone: 1, shade: 0.3, outline: false });
  add({ name: 'Roof', type: 'path', pts: [[-W / 2 - 5, roofY + 4], [-W / 2 + 3, roofY - 5], [W / 2 - 3, roofY - 5], [W / 2 + 5, roofY + 4]], soft: false, ramp: q.roof, tone: 1, shade: 0.5, rim: 0.5, texture: 'tiles', seed: r.int(1, 99), cast: 0.5 });
  // the rail and a life ring hung on it
  for (const sx of [-W / 2 - 3, W / 2 + 3]) add({ name: 'Rail post', type: 'path', pts: rrect(sx - 0.9, deckY - 8, sx + 0.9, deckY - 0.5, 0.5), soft: false, ramp: WOOD, tone: 1.1, shade: 0.4, rim: 0.4 });
  add({ name: 'Rail', type: 'path', pts: rrect(-W / 2 - 4, deckY - 9, -W / 2 + 0.5, deckY - 7.4, 0.6), soft: false, ramp: WOOD, tone: 1, shade: 0.4, rim: 0.4, cast: 0.3 });
  lifeRing(add, r, { x: -W / 2 - 3.5, y: deckY - 10, R: 5, ramp: CLOTH, band: CORAL });
  // its flag up on a pole at the roof's corner, flying in the wind
  line(add, [[W / 2 - 1, roofY - 4], [W / 2 - 1, roofY - 20]], CLOTH, { name: 'Flag pole', tone: 1.4, w: 1.2 });
  const fl = flagCloth(add, r, { x: W / 2 - 0.6, y: roofY - 20, w: 11, h: 7, ramp: q.flag, tone: 0.9, wave: 1.2 });
  const glow = night ? [{ x: 0, y: roofY + 11, r: 70, c: '#ffe0a0', k: 0.45 }] : [];
  return { glow, moves: { kind: 'cloth', parts: [fl.id], pivot: [W / 2 - 0.6, roofY - 16.5], period: 1.1 }, contact: { w: W + 30, a: 0.25 }, main: WOOD, accent: q.cabin };
}, { night: true, spec: { cabin: [CLOTH, SUN, SKY], roof: [CORAL, SKY, SEA], flag: [CORAL, SUN] } });

// ---------- lights ----------
const tiki = F('tiki_torch', 'Tiki torch', 'Lights', ['light', 'torch', 'fire'], ({ r, q, add, night }) => {
  const H = q.h;
  mound(add, r, { x: 0, y: 0, w: 14, h: 3, ramp: SAND });
  if (q.kind === 'carved') {
    const p = add({ name: 'Carved post', type: 'path', pts: rrect(-2.6, -H + 6, 2.6, 0.4, 1.2), soft: false, ramp: WOOD, tone: 1.2, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
    for (let i = 0; i < 3; i++) {
      const y0 = -H * (0.3 + i * 0.18);
      const zz = [];
      for (let k = 0; k <= 6; k++) zz.push([-3 + k, y0 + (k % 2 ? -1.6 : 0)]);
      add({ name: 'Painted zigzag', type: 'path', pts: [...zz, [3, y0 + 2.2], [-3, y0 + 2.2]], soft: false, ramp: i % 2 ? SEA : CORAL, tone: 0.9, shade: 0.3, outline: false, clip: p.id });
    }
  } else {
    const p = add({ name: 'Bamboo pole', type: 'path', pts: rrect(-1.8, -H + 6, 1.8, 0.4, 0.9), soft: false, ramp: SUN, tone: 1.4, shade: 0.55, rim: 0.5, gloss: 0.2 });
    for (let i = 1; i < 4; i++) add({ name: 'Node', type: 'path', pts: rrect(-2.3, -H * (i / 4) - 0.6, 2.3, -H * (i / 4) + 0.8, 0.6), soft: false, ramp: SUN, tone: 1.9, shade: 0.4, rim: 0.4 });
    void p;
  }
  for (const sx of [-1, 1]) add({ name: 'Tied leaf', type: 'path', pts: leafPts(sx * 1.5, -H + 7.5, 9, 2.6, sx < 0 ? 128 : 52, 0.6), sharp: [0, 4], ramp: PALM, tone: 1.1, shade: 0.5, rim: 0.4, cast: 0.35 });
  const cup = add({ name: 'Woven cup', type: 'path', pts: [[-4.6, -H + 0.5], [-3.2, -H + 7], [3.2, -H + 7], [4.6, -H + 0.5]], ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.5, texture: 'weave', seed: r.int(1, 99), cast: 0.3 });
  for (const sx of [-1, 1]) line(add, [[-3.6 * sx, -H + 1.6], [3 * sx, -H + 6]], CLOTH, { name: 'Lashing', tone: 1.6, w: 0.9, clip: cup.id });
  shell(add, r, { x: 5.5, y: 0.4, s: 5, kind: 'whelk', ramp: SHELL });
  add({ name: 'Cup rim', type: 'path', pts: rrect(-5, -H - 0.6, 5, -H + 1.4, 0.8), soft: false, ramp: WOOD, tone: 1.6, shade: 0.4, rim: 0.4 });
  if (night) flame(add, 0, -H + 0.5, 15, { w: 9, outer: CORAL, mid: SUN, core: SUN, lean: 1.2 });
  else add({ name: 'Wick', type: 'path', pts: [[-2.4, -H + 0.5], [-1.6, -H - 2.6], [0, -H - 3.4], [1.6, -H - 2.6], [2.4, -H + 0.5]], ramp: BARK, tone: 2.2, shade: 0.4, rim: 0.3 });
  return { glow: night ? [{ x: 0, y: -H - 5, r: 80, c: '#ffc070', k: 0.55, flicker: 0.2 }] : [], moves: night ? { kind: 'flicker' } : undefined, contact: { w: 12, a: 0.3 } };
}, { night: true, main: WOOD, spec: { kind: ['bamboo', 'carved'], h: [42, 56] } });

// ---------- more seaside fun ----------
// (a surfboard standing on its tail at (x, y), `L` long, leaning `lean` degrees: its painted band and stringer)
function board(add, x, y, L, Wd, lean, ramp, band, o = {}) {
  const half = [[x, y - L], [x - Wd * 0.26, y - L * 0.93], [x - Wd * 0.47, y - L * 0.7], [x - Wd * 0.5, y - L * 0.38], [x - Wd * 0.42, y - L * 0.06], [x - Wd * 0.24, y + 0.3], [x, y + 0.5]];
  const T = (p) => turn(p, lean, x, y);
  const b = add({ name: o.name ?? 'Surfboard', type: 'path', pts: T(sym(half, x)), sharp: [0], ramp, tone: 0.85, shade: 0.5, rim: 0.6, gloss: 0.55, cast: o.cast ?? 0.4 });
  if (o.style === 'stripes') for (const k of [0.42, 0.52]) add({ name: 'Band', type: 'path', pts: T([[x - Wd, y - L * k], [x + Wd, y - L * k - 2], [x + Wd, y - L * k + 1.6], [x - Wd, y - L * k + 3.6]]), soft: false, ramp: band, tone: 0.8, shade: 0.3, outline: false, clip: b.id });
  else if (o.style === 'nose') add({ name: 'Painted nose', type: 'path', pts: T([[x - Wd, y - L * 0.74], [x + Wd, y - L * 0.8], [x + Wd, y - L - 2], [x - Wd, y - L - 2]]), soft: false, ramp: band, tone: 0.8, shade: 0.3, outline: false, clip: b.id });
  else add({ name: 'Painted flower', type: 'path', pts: T(starPts(x, y - L * 0.55, Wd * 0.3, 0.55, 5, -90)), ramp: band, tone: 0.7, shade: 0.3, outline: false, clip: b.id });
  line(add, T([[x, y - 1.5], [x, y - L + 2.5]]), CLOTH, { name: 'Stringer', tone: 0.5, w: 0.8, clip: b.id });
  return b;
}
const surfboards = F('surfboards', 'Surfboards', 'Seaside fun', ['surfboard', 'surf', 'sport'], ({ r, q, add }) => {
  const cols = [[q.a, CLOTH], [CLOTH, q.a], [SKY, SUN], [SUN, CORAL], [SEA, CLOTH]];
  if (q.kind === 'rack') {
    // a wooden A-frame rack: three boards leaning on its bar
    for (const sx of [-17, 17]) add({ name: 'Rack leg', type: 'path', pts: [[sx - 6, 0.4], [sx - 1.6, -30], [sx + 1.6, -30], [sx + 6, 0.4], [sx + 3.2, 0.4], [sx, -25], [sx - 3.2, 0.4]], soft: false, ramp: WOOD, tone: 1.4, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
    for (let i = 0; i < 3; i++) board(add, -11 + i * 11, 0, r.range(46, 54), 12, -14 + r.range(-2, 2), cols[(i + q.n) % 5][0], cols[(i + q.n) % 5][1], { style: ['stripes', 'nose', 'flower'][(i + q.n) % 3] });
    add({ name: 'Rack bar', type: 'path', pts: rrect(-21, -29, 21, -25.6, 1.4), soft: false, ramp: WOOD, tone: 1, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
    mound(add, r, { x: 0, y: 0.2, w: 46, h: 2.6, ramp: SAND, tone: 1 });
    return { name: 'Surfboard rack', contact: { w: 44, a: 0.25 }, main: WOOD };
  }
  if (q.kind === 'pair') {
    mound(add, r, { x: 0, y: 0, w: 30, h: 5, ramp: SAND });
    board(add, -4, -2, 50, 13, -9, q.a, CLOTH, { style: 'stripes' });
    board(add, 5, -2, 44, 12, 11, SKY, SUN, { style: 'flower' });
    add({ name: 'Leash', type: 'line', pts: [[-6, -2.2], [-2, 1], [4, 1.4], [7, -1.2], [3, -2.8], [-1, -1]], ramp: DEEP, tone: 1.2, w: 1 });
    mound(add, r, { x: 0, y: 0.3, w: 22, h: 3, ramp: SAND, tone: 0.95 });
    return { name: 'Two surfboards', contact: { w: 28, a: 0.3 }, main: q.a };
  }
  // one board stuck upright, its leash coiled at the foot, a towel over its nose
  mound(add, r, { x: 0, y: 0, w: 24, h: 5, ramp: SAND });
  board(add, 0, -2, 54, 15, r.range(-4, 4), q.a, SUN, { style: 'nose' });
  add({ name: 'Leash coil', type: 'line', pts: ovalPts(8, -1.2, 4.6, 1.6, 14, 0, 360, true), ramp: DEEP, tone: 1.3, w: 1.1 });
  add({ name: 'Towel', type: 'path', pts: [[-6, -48], [3, -52], [8, -46], [9, -34], [6, -36], [4.4, -42], [-1, -44], [-5, -40], [-7.4, -42]], ramp: CORAL, tone: 0.9, shade: 0.5, rim: 0.4, texture: 'folds', seed: r.int(1, 99), cast: 0.5 });
  mound(add, r, { x: 0, y: 0.3, w: 16, h: 3.4, ramp: SAND, tone: 0.95 });
  shell(add, r, { x: -10, y: 0.4, s: 5.5, kind: 'scallop', ramp: SHELL });
  starfish(add, r, { x: 13, y: 0.6, s: 7, ramp: CORAL, tone: 0.9, rot: -84 });
  add({ name: 'Wax pot', type: 'path', pts: rrect(-17, -4.6, -12.4, 0.4, 1.4), soft: false, ramp: SUN, tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.4 });
  return { name: 'Surfboard in the sand', contact: { w: 20, a: 0.3 }, main: q.a };
}, { spec: { kind: ['rack', 'pair', 'stuck'], a: [CORAL, SKY, SEA, SUN], n: [0, 1, 2] } });

const floatie = F('floatie', 'Beach ball', 'Seaside fun', ['toy', 'ball', 'float', 'inflatable'], ({ r, q, add }) => {
  if (q.kind === 'ball') {
    const R = 10 * q.s;
    const cy = -R;
    const ball = add({ name: 'Beach ball', type: 'ellipse', e: { cx: 0, cy, rx: R, ry: R }, ramp: CLOTH, tone: 0.5, shade: 0.55, rim: 0.4, gloss: 0.6 });
    // the panels meet at a pole up and to the left (where the light is): soft wedges in turn
    const px = -R * 0.32;
    const py = cy - R * 0.46;
    const cols = [CORAL, SUN, SKY];
    for (let i = 0; i < 3; i++) {
      const a0 = (i * 120 + q.rot) * DEG;
      const a1 = (i * 120 + 60 + q.rot) * DEG;
      add({ name: 'Panel', type: 'path', pts: [[px, py], [px + cos(a0) * R * 2.6, py + sin(a0) * R * 2.6], [px + cos((a0 + a1) / 2) * R * 2.9, py + sin((a0 + a1) / 2) * R * 2.9], [px + cos(a1) * R * 2.6, py + sin(a1) * R * 2.6]], soft: false, ramp: cols[i], tone: 0.95, shade: 0.4, outline: false, clip: ball.id });
    }
    add({ name: 'Pole cap', type: 'ellipse', e: { cx: px, cy: py, rx: R * 0.22, ry: R * 0.2 }, ramp: CLOTH, tone: 0.3, shade: 0.3, rim: 0.4, outline: false, clip: ball.id });
    add({ name: 'Shading', type: 'path', pts: arcPts(0, cy, R * 1.02, R * 1.02, -30, 150, 10), ramp: DEEP, tone: 1.6, shade: 0, outline: false, alpha: 0.22, clip: ball.id });
    add({ name: 'Shine', type: 'ellipse', e: { cx: -R * 0.42, cy: cy - R * 0.38, rx: R * 0.22, ry: R * 0.12, a: -35 }, ramp: CLOTH, tone: 0, shade: 0, outline: false, alpha: 0.85 });
    mound(add, r, { x: R * 0.2, y: 0.3, w: R * 1.8, h: 2, ramp: SAND, tone: 1 });
    shell(add, r, { x: R * 1.25, y: 0.3, s: 5, kind: 'scallop', ramp: SHELL });
    return { name: 'Beach ball', contact: { w: R * 1.8, a: 0.35 }, main: CLOTH, tags: ['bounce'] };
  }
  // a swim ring or a frosted donut float, lying a little tilted on the sand
  const R = 15 * q.s;
  const sq = 0.42;
  const cy = -R * sq - 1.5;
  mound(add, r, { x: 0, y: 0.3, w: R * 2.4, h: 2.2, ramp: SAND, tone: 1 });
  const ring = add({ name: q.kind === 'donut' ? 'Donut float' : 'Swim ring', type: 'path', pts: [...ovalPts(0, cy, R, R * sq + 3, 24, 0, 360), ...ovalPts(0.6, cy - 1, R * 0.42, R * 0.42 * sq, 18, 360, 0)], ramp: q.kind === 'donut' ? SAND : q.a, tone: q.kind === 'donut' ? 1.3 : 0.9, shade: 0.55, rim: 0.5, gloss: 0.55, cast: 0.3 });
  if (q.kind === 'donut') {
    const top = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * 360 * DEG;
      top.push([cos(a) * R * 0.98, cy - 1.6 + sin(a) * (R * sq + 1.6) + (sin(a) > 0 ? (i % 3 === 0 ? 2.4 : 0.4) : 0)]);
    }
    add({ name: 'Frosting', type: 'path', pts: [...top, ...ovalPts(0.6, cy - 1, R * 0.5, R * 0.5 * sq + 0.6, 18, 360, 0)], ramp: SHELL, tone: 1, shade: 0.45, rim: 0.5, gloss: 0.5, outline: false, clip: ring.id });
    const spr = [[-0.62, -0.1, 30, SKY], [-0.3, 0.55, -20, SUN], [0.35, 0.6, 60, SEA], [0.66, 0.05, -40, CLOTH], [0.15, -0.62, 10, SUN]];
    for (const [u, v, a, ramp] of spr) add({ name: 'Sprinkle', type: 'path', pts: rrect(-1.8, -0.6, 1.8, 0.6, 0.6).map(([px, py]) => [u * R * 0.8 + px * cos(a * DEG) - py * sin(a * DEG), cy - 1.6 + v * R * sq * 1.05 + px * sin(a * DEG) + py * cos(a * DEG)]), soft: false, ramp, tone: 0.8, shade: 0.2, outline: false, clip: ring.id });
  } else {
    for (let i = 0; i < 4; i++) {
      const a0 = (i * 90 + 25) * DEG;
      const a1 = a0 + 45 * DEG;
      add({ name: 'Stripe', type: 'path', pts: [[0, cy], [cos(a0) * R * 1.5, cy + sin(a0) * R * 1.5], [cos(a1) * R * 1.5, cy + sin(a1) * R * 1.5]], soft: false, ramp: CLOTH, tone: 0.4, shade: 0.3, outline: false, clip: ring.id });
    }
    add({ name: 'Valve', type: 'path', pts: rrect(R * 0.55, cy - R * sq - 2.6, R * 0.55 + 3, cy - R * sq + 0.2, 1), soft: false, ramp: CLOTH, tone: 0.6, shade: 0.3, rim: 0.4 });
  }
  add({ name: 'Inner shade', type: 'path', pts: arcPts(0.6, cy - 1, R * 0.44, R * 0.44 * sq + 0.5, 180, 360, 10), ramp: DEEP, tone: 1.8, shade: 0, outline: false, alpha: 0.25, clip: ring.id });
  add({ name: 'Shine', type: 'path', pts: arcPts(0, cy, R * 0.78, R * sq * 0.9 + 1.4, 200, 250, 6), ramp: CLOTH, tone: 0, shade: 0, outline: false, alpha: 0.8, clip: ring.id });
  shell(add, r, { x: R * 1.1, y: 0.3, s: 5, kind: 'cowrie', ramp: SHELL });
  return { name: q.kind === 'donut' ? 'Donut float' : 'Swim ring', contact: { w: R * 2, a: 0.28 }, main: q.kind === 'donut' ? SHELL : q.a, tags: ['float'] };
}, { main: CORAL, spec: { kind: ['ball', 'ring', 'donut'], s: [0.92, 1.12], rot: [0, 60], a: [CORAL, SUN, SKY, SEA] } });

const towel = F('towel', 'Beach towel', 'Seaside fun', ['towel', 'picnic', 'rest', 'sit'], ({ r, q, add }) => {
  if (q.kind === 'basket') {
    // a picnic basket on a gingham cloth, its lid propped, a melon slice and a bottle
    add({ name: 'Cloth', type: 'path', pts: [[-28, 0.4], [-18, -9], [26, -9], [18, 0.4]], soft: false, ramp: q.a, tone: 1, shade: 0.4, rim: 0.3, texture: 'weave', seed: r.int(1, 99) });
    add({ name: 'Basket', type: 'path', pts: [[-11, -3], [-12.6, -16], [6, -16], [4.6, -3]], soft: false, ramp: WOOD, tone: 1, shade: 0.55, rim: 0.45, texture: 'weave', seed: r.int(1, 99), cast: 0.4 });
    add({ name: 'Lid', type: 'path', pts: [[-12.8, -16.4], [-11, -24], [6.4, -23], [6.2, -16.4]], soft: false, ramp: WOOD, tone: 0.8, shade: 0.5, rim: 0.45, texture: 'weave', seed: r.int(1, 99), cast: 0.35 });
    add({ name: 'Handle', type: 'line', pts: arcPts(-3.3, -16, 7, 7, 190, 350, 10), ramp: WOOD, tone: 1.6, w: 1.6 });
    add({ name: 'Napkin', type: 'path', pts: [[-11, -16.5], [-8, -20], [-4, -17.5], [-1, -20.5], [2, -16.5]], ramp: CLOTH, tone: 0.5, shade: 0.3, rim: 0.3, texture: 'folds', seed: 3, cast: 0.3 });
    const mel = add({ name: 'Melon slice', type: 'path', pts: [[9, -3.4], [21, -3.4], [15, -12.6]], sharp: [0, 1, 2], ramp: CORAL, tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.4 });
    add({ name: 'Rind', type: 'path', pts: rrect(8.4, -4.8, 21.6, -2.4, 1), soft: false, ramp: PALM, tone: 1, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Rind white', type: 'path', pts: rrect(9, -5.8, 21, -4.4, 0.6), soft: false, ramp: CLOTH, tone: 0.5, shade: 0.2, outline: false, clip: mel.id });
    bottle(add, r, { x: -18, y: -2.5, h: 13, ramp: SEA, paper: SUN, cork: WOOD });
    return { name: 'Picnic basket', contact: null, main: WOOD };
  }
  // a towel spread on the sand (seen a little from above), striped, its end rolled; a hat, a book, sun cream
  const [A, B] = [q.a, q.a === SKY ? SUN : CLOTH];
  const tw = add({ name: 'Towel', type: 'path', pts: [[-27, 0.4], [-17, -10], [25, -10], [15, 0.4]], soft: false, ramp: B, tone: 0.75, shade: 0.4, rim: 0.3, texture: 'folds', seed: r.int(1, 99) });
  for (let i = 0; i < 4; i++) {
    const u0 = 0.12 + i * 0.22;
    const u1 = u0 + 0.11;
    add({ name: 'Towel stripe', type: 'path', pts: [[lerp(-27, 15, u0), 0.6], [lerp(-17, 25, u0), -10.4], [lerp(-17, 25, u1), -10.4], [lerp(-27, 15, u1), 0.6]], soft: false, ramp: A, tone: 0.9, shade: 0.3, outline: false, clip: tw.id });
  }
  add({ name: 'Fringe', type: 'path', pts: [[15, 0.4], [25, -10], [27, -10], [17.4, 1]], soft: false, ramp: A, tone: 1.3, shade: 0.3, outline: false });
  const roll = add({ name: 'Rolled end', type: 'path', pts: rrect(-24, -13.6, -15, -7.6, 3), soft: false, ramp: A, tone: 0.9, shade: 0.5, rim: 0.5, cast: 0.45 });
  line(add, ovalPts(-15.6, -10.6, 1.5, 2.6, 10, 0, 360, true), A, { name: 'Roll', tone: 2, w: 0.6, clip: roll.id });
  if (q.kind === 'hat') {
    add({ name: 'Hat brim', type: 'ellipse', e: { cx: 4, cy: -5, rx: 10, ry: 3.6 }, ramp: SUN, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'weave', seed: 3, cast: 0.5 });
    add({ name: 'Hat crown', type: 'path', pts: [[-1.8, -5], [-1.4, -10.6], [4, -12.6], [9.4, -10.4], [9.8, -5]], ramp: SUN, tone: 0.95, shade: 0.5, rim: 0.5, texture: 'weave', seed: 4, cast: 0.3 });
    add({ name: 'Hat band', type: 'path', pts: [[-1.7, -7.4], [9.8, -7.4], [9.8, -5.6], [-1.7, -5.6]], ramp: CORAL, tone: 1, shade: 0.4, outline: false });
    add({ name: 'Band bow', type: 'path', pts: [[8, -7.8], [12.4, -10], [12.6, -5], [8.6, -5.8]], ramp: CORAL, tone: 0.9, shade: 0.4, rim: 0.4 });
  } else {
    add({ name: 'Book', type: 'path', pts: [[-4, -3], [-1, -9], [10, -8.4], [7.4, -2.4]], soft: false, ramp: SKY, tone: 1, shade: 0.4, rim: 0.4, cast: 0.45 });
    add({ name: 'Pages', type: 'path', pts: [[-4, -3], [7.4, -2.4], [7.2, -1.2], [-4.2, -1.8]], soft: false, ramp: CLOTH, tone: 0.4, shade: 0.2, rim: 0.3 });
    add({ name: 'Bookmark', type: 'path', pts: [[3, -2.6], [4.4, -2.5], [4.2, 1], [3.6, 0.4], [2.9, 1]], soft: false, ramp: CORAL, tone: 1, shade: 0.3, outline: false });
  }
  add({ name: 'Sun cream', type: 'path', pts: rrect(13, -13, 17, -4.2, 1.6), soft: false, ramp: SUN, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.4 });
  add({ name: 'Cream cap', type: 'path', pts: rrect(13.6, -15, 16.4, -12.6, 0.8), soft: false, ramp: CORAL, tone: 1, shade: 0.3, rim: 0.4 });
  sunIcon(add, 15, -8.2, 1.4);
  return { contact: null, main: A, accent: B };
}, { main: CORAL, spec: { kind: ['hat', 'book', 'basket'], a: [CORAL, SKY, SEA, SUN] } });

const coolbox = F('cool_box', 'Cool box', 'Seaside fun', ['box', 'drinks', 'cool', 'radio'], ({ r, q, add }) => {
  if (q.kind === 'radio') {
    // a chunky old radio: one round speaker, a dial window, two knobs, a carry handle, its aerial up
    mound(add, r, { x: 0, y: 0.3, w: 34, h: 2.4, ramp: SAND, tone: 1 });
    add({ name: 'Aerial', type: 'line', pts: [[9, -20], [17, -38]], ramp: 'iron', tone: 1.4, w: 0.9 });
    add({ name: 'Aerial tip', type: 'ellipse', e: { cx: 17.2, cy: -38.4, rx: 1.3, ry: 1.3 }, ramp: 'iron', tone: 0.8, shade: 0.3, gloss: 0.5 });
    add({ name: 'Handle', type: 'path', pts: [[-8, -19], [-7, -26], [7, -26], [8, -19], [5.6, -19], [5, -23.4], [-5, -23.4], [-5.6, -19]], soft: false, ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.5, gloss: 0.4 });
    const bd = add({ name: 'Radio', type: 'path', pts: rrect(-14, -21, 14, 0.4, 4), soft: false, ramp: q.a, tone: 0.95, shade: 0.55, rim: 0.5, gloss: 0.3 });
    add({ name: 'Front plate', type: 'path', pts: rrect(-12, -18.6, 12, -2, 3), soft: false, ramp: CLOTH, tone: 0.6, shade: 0.4, rim: 0.3, clip: bd.id });
    add({ name: 'Speaker', type: 'ellipse', e: { cx: -4.6, cy: -10.2, rx: 6.4, ry: 6.4 }, ramp: WOOD, tone: 1.2, shade: 0.4, rim: 0.4, texture: 'weave', seed: 7 });
    add({ name: 'Dial window', type: 'path', pts: rrect(3.6, -16.4, 10.4, -11, 1.2), soft: false, ramp: SUN, tone: 0.5, shade: 0.3, rim: 0.4, gloss: 0.4 });
    line(add, [[6.8, -15.6], [7.4, -11.8]], CORAL, { name: 'Dial needle', tone: 1.2, w: 0.7 });
    for (const kx of [5, 9]) add({ name: 'Knob', type: 'ellipse', e: { cx: kx, cy: -6.2, rx: 1.9, ry: 1.9 }, ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.4 });
    return { name: 'Beach radio', contact: { w: 30, a: 0.32 }, main: q.a };
  }
  // a cool box: a two-tone box, its lid with a handle, a drink on top
  mound(add, r, { x: 0, y: 0.3, w: 40, h: 2.4, ramp: SAND, tone: 1 });
  const bd = add({ name: 'Cool box', type: 'path', pts: rrect(-15, -17, 15, 0.4, 3), soft: false, ramp: q.a, tone: 0.95, shade: 0.55, rim: 0.5, gloss: 0.25 });
  add({ name: 'Band', type: 'path', pts: rrect(-16, -8, 16, -5, 0.6), soft: false, ramp: CLOTH, tone: 0.6, shade: 0.3, outline: false, clip: bd.id });
  add({ name: 'Drain plug', type: 'path', pts: rrect(10, -3.6, 13, -1.4, 0.8), soft: false, ramp: CLOTH, tone: 0.9, shade: 0.3, rim: 0.3 });
  add({ name: 'Lid', type: 'path', pts: rrect(-16.4, -22, 16.4, -16.4, 2.4), soft: false, ramp: CLOTH, tone: 0.55, shade: 0.45, rim: 0.5, gloss: 0.3, cast: 0.4 });
  add({ name: 'Lid handle', type: 'path', pts: [[-7, -21.6], [-6, -25.4], [6, -25.4], [7, -21.6], [4.6, -21.6], [4, -23.2], [-4, -23.2], [-4.6, -21.6]], soft: false, ramp: CLOTH, tone: 0.9, shade: 0.4, rim: 0.4 });
  for (const sx of [-14.6, 12.6]) add({ name: 'Latch', type: 'path', pts: rrect(sx, -19, sx + 2, -13.6, 0.6), soft: false, ramp: 'iron', tone: 1.1, shade: 0.3, rim: 0.5, gloss: 0.4 });
  const can = add({ name: 'Can', type: 'path', pts: rrect(8.4, -32, 13.6, -22.2, 1), soft: false, ramp: q.a === SEA ? CORAL : SEA, tone: 0.9, shade: 0.45, rim: 0.5, gloss: 0.5, cast: 0.4 });
  add({ name: 'Can band', type: 'path', pts: rrect(8, -28, 14, -26, 0.4), soft: false, ramp: CLOTH, tone: 0.4, shade: 0.2, outline: false, clip: can.id });
  line(add, [[11.6, -32], [13.4, -36.6]], SUN, { name: 'Straw', tone: 1, w: 1 });
  sunIcon(add, -8, -11.4, 3.4, bd.id);
  return { contact: { w: 34, a: 0.32 }, main: q.a };
}, { main: SKY, spec: { kind: ['cooler', 'radio'], a: [SKY, CORAL, SEA, SUN] } });

// ---------- more buildings ----------
const beachHut = F('beach_hut', 'Beach hut', 'Buildings', ['building', 'hut', 'changing', 'door'], ({ r, q, add, night }) => {
  const W = 36;
  const H = 40;
  const wall = add({ name: 'Hut', type: 'path', pts: rrect(-W / 2, -H, W / 2, -3, 0.6), soft: false, ramp: CLOTH, tone: 0.6, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  const n = 7;
  for (let i = 0; i < n; i += 2) add({ name: 'Painted board', type: 'path', pts: rrect(-W / 2 + (W * i) / n, -H - 1, -W / 2 + (W * (i + 1)) / n, -2, 0.2), soft: false, ramp: q.a, tone: 0.9, shade: 0.45, outline: false, clip: wall.id });
  for (let i = 1; i < n; i++) line(add, [[-W / 2 + (W * i) / n, -H], [-W / 2 + (W * i) / n, -3]], CLOTH, { name: 'Board seam', tone: 2.2, w: 0.5, clip: wall.id });
  add({ name: 'Door', type: 'path', pts: rrect(-7, -31, 7, -3, 1.4), soft: false, ramp: q.door, tone: 1, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  add({ name: 'Porthole', type: 'ellipse', e: { cx: 0, cy: -23.4, rx: 3.6, ry: 3.6 }, ramp: night ? SUN : SKY, tone: night ? 0.3 : 1, shade: 0.4, rim: 0.4, gloss: 0.6 });
  line(add, ovalPts(0, -23.4, 3.6, 3.6, 16, 0, 360, true), CLOTH, { name: 'Porthole rim', tone: 0.6, w: 1.2 });
  add({ name: 'Door knob', type: 'ellipse', e: { cx: 4.4, cy: -14, rx: 1.2, ry: 1.2 }, ramp: SUN, tone: 0.8, shade: 0.3, gloss: 0.6 });
  add({ name: 'Roof', type: 'path', pts: [[-W / 2 - 4, -H + 1], [0, -H - 13], [W / 2 + 4, -H + 1], [W / 2 + 2, -H + 3.4], [0, -H - 9.4], [-W / 2 - 2, -H + 3.4]], soft: false, ramp: q.roof, tone: 1, shade: 0.5, rim: 0.55, texture: 'tiles', seed: r.int(1, 99), cast: 0.5 });
  add({ name: 'Gable', type: 'path', pts: [[-W / 2 + 2, -H + 0.4], [0, -H - 8.6], [W / 2 - 2, -H + 0.4]], soft: false, ramp: CLOTH, tone: 0.5, shade: 0.4, rim: 0.3 });
  add({ name: 'Round vent', type: 'ellipse', e: { cx: 0, cy: -H - 2.6, rx: 2.2, ry: 2.2 }, ramp: q.a, tone: 1.1, shade: 0.3, rim: 0.3 });
  add({ name: 'Deck', type: 'path', pts: rrect(-W / 2 - 2, -3.6, W / 2 + 2, -0.6, 0.8), soft: false, ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  add({ name: 'Step', type: 'path', pts: rrect(-6, -1.2, 6, 0.6, 0.6), soft: false, ramp: WOOD, tone: 1.3, shade: 0.4, rim: 0.4 });
  line(add, [[0, -H - 12.6], [0, -H - 24]], CLOTH, { name: 'Flag pole', tone: 1.4, w: 1 });
  const fl = flagCloth(add, r, { x: 0.4, y: -H - 24, w: 9, h: 5.5, ramp: q.a, tone: 0.9, wave: 1, pennant: true });
  lifeRing(add, r, { x: W / 2 - 4.6, y: -H + 9, R: 4.2, ramp: CLOTH, band: CORAL });
  const glow = night ? [{ x: 0, y: -23, r: 60, c: '#ffe0a0', k: 0.45 }] : [];
  return { glow, moves: { kind: 'cloth', parts: [fl.id], pivot: [0.4, -H - 21], period: 1.1 }, contact: { w: W + 8, a: 0.3 }, main: q.a, accent: CLOTH };
}, { night: true, spec: { a: [CORAL, SKY, SEA, SUN], door: [SKY, CORAL, SUN, SEA], roof: [SKY, CORAL, SEA] } });

const iceCream = F('ice_cream_cart', 'Ice cream cart', 'Buildings', ['cart', 'shop', 'ice cream', 'treat'], ({ r, rv, q, add, night }) => {
  const [A, B] = q.colours;
  // the umbrella over it, then the cart: a box with a painted cone, tub lids on top, two wheels and a handle
  parasol(add, r, { x: 6, y: -24, h: 30, w: 50, rampA: A, rampB: B, panels: 6, pole: CLOTH, dome: 0.3 });
  add({ name: 'Handle', type: 'path', pts: [[-20, -20], [-27, -27], [-29.4, -26.2], [-28, -24], [-22, -18.4]], soft: false, ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.5, gloss: 0.4 });
  add({ name: 'Grip', type: 'path', pts: rrect(-31, -29.4, -26.4, -25.4, 1.6), soft: false, ramp: CORAL, tone: 1, shade: 0.4, rim: 0.4 });
  const bx = add({ name: 'Cart', type: 'path', pts: rrect(-20, -26, 22, -6, 3), soft: false, ramp: CLOTH, tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.25 });
  add({ name: 'Cart band', type: 'path', pts: rrect(-21, -12, 23, -8, 0.6), soft: false, ramp: A, tone: 0.9, shade: 0.4, outline: false, clip: bx.id });
  // the painted cone: a wafer and two soft scoops
  add({ name: 'Painted cone', type: 'path', pts: [[-3.6, -18.4], [3.6, -18.4], [0, -9.4]], sharp: [0, 1, 2], ramp: SUN, tone: 1, shade: 0.4, outline: false, texture: 'weave', seed: 5, clip: bx.id });
  add({ name: 'Painted scoop', type: 'ellipse', e: { cx: -1.6, cy: -20, rx: 3.4, ry: 2.8 }, ramp: SHELL, tone: 0.9, shade: 0.3, outline: false, clip: bx.id });
  add({ name: 'Painted scoop', type: 'ellipse', e: { cx: 1.8, cy: -21.4, rx: 3.2, ry: 2.6 }, ramp: SEA, tone: 0.6, shade: 0.3, outline: false, clip: bx.id });
  for (let i = 0; i < 3; i++) add({ name: 'Tub lid', type: 'path', pts: rrect(-15 + i * 12, -28.6, -7 + i * 12, -25.6, 1.4), soft: false, ramp: [SHELL, SUN, SEA][i], tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
  for (const wx of [-12, 14]) {
    add({ name: 'Wheel', type: 'ellipse', e: { cx: wx, cy: -5.6, rx: 5.4, ry: 5.4 }, ramp: DEEP, tone: 1.2, shade: 0.45, rim: 0.4, cast: 0.3 });
    add({ name: 'Hub', type: 'ellipse', e: { cx: wx, cy: -5.6, rx: 2, ry: 2 }, ramp: CLOTH, tone: 0.5, shade: 0.3, rim: 0.4, gloss: 0.5 });
  }
  const glow = [];
  if (night) glow.push(...lantern(add, rv, { x: 18, y: -38, h: 9, w: 6, metal: 'brass', night: true, ring: false, style: 'round' }).glow);
  return { glow, contact: { w: 46, a: 0.3 }, main: CLOTH, accent: A };
}, { night: true, spec: { colours: PAIRS } });

// ---------- signs ----------
const beachSign = F('beach_sign', 'Beach sign', 'Signs', ['sign', 'post', 'arrows'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 18, h: 3, ramp: SAND });
  if (q.kind === 'chalk') {
    // an A-frame chalkboard: today's waves and sun drawn in chalk
    for (const [sx, tx] of [[-12, -9], [12, 9]]) add({ name: 'Leg', type: 'path', pts: ribbonOf([[sx, 0.4], [tx, -34]], 2.4, 2.2), soft: false, ramp: WOOD, tone: 1.3, shade: 0.5, rim: 0.4 });
    const fr = add({ name: 'Frame', type: 'path', pts: [[-12, -4], [-9.2, -34], [9.2, -34], [12, -4]], soft: false, ramp: WOOD, tone: 1, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99) });
    const bd = add({ name: 'Chalkboard', type: 'path', pts: [[-9.6, -6.4], [-7.6, -31.4], [7.6, -31.4], [9.6, -6.4]], soft: false, ramp: PALM, tone: 2.3, shade: 0.3, rim: 0.2, clip: fr.id });
    line(add, wavePts(-6.6, 6.6, -14, 1.4, 1.6, 12), CLOTH, { name: 'Chalk waves', tone: 0.3, w: 0.9, clip: bd.id });
    line(add, wavePts(-7, 7, -10, 1.2, 2, 12, 1), CLOTH, { name: 'Chalk waves', tone: 0.3, w: 0.9, clip: bd.id });
    line(add, ovalPts(3.6, -23.6, 3, 3, 14, 0, 360, true), SUN, { name: 'Chalk sun', tone: 0.4, w: 0.9, clip: bd.id });
    for (let k = 0; k < 6; k++) line(add, [[3.6 + cos(k * 60 * DEG) * 4.4, -23.6 + sin(k * 60 * DEG) * 4.4], [3.6 + cos(k * 60 * DEG) * 6, -23.6 + sin(k * 60 * DEG) * 6]], SUN, { name: 'Chalk ray', tone: 0.4, w: 0.8, clip: bd.id });
    line(add, wavePts(-6.4, -1.2, -24, 0.9, 1, 6), CLOTH, { name: 'Chalk cloud', tone: 0.3, w: 0.9, clip: bd.id });
    add({ name: 'Chalk tray', type: 'path', pts: rrect(-11, -6.6, 11, -4.6, 0.6), soft: false, ramp: WOOD, tone: 1.4, shade: 0.4, rim: 0.4, cast: 0.3 });
    return { name: 'Surf report board', contact: { w: 24, a: 0.3 }, main: WOOD };
  }
  post(add, r, { x: 0, y: 0, h: 50, w: 4.4, ramp: WOOD, top: 'round', tone: 1.2 });
  if (q.kind === 'flags') {
    // the lifeguard's flags: two flags on a bar across the post
    add({ name: 'Bar', type: 'path', pts: rrect(-14, -45, 14, -42.4, 1), soft: false, ramp: WOOD, tone: 1, shade: 0.4, rim: 0.4, cast: 0.4 });
    const a = flagCloth(add, r, { x: -13, y: -42.6, w: 10, h: 12, ramp: CORAL, tone: 0.9, wave: 0.5 });
    const b = flagCloth(add, r, { x: 3, y: -42.6, w: 10, h: 12, ramp: SUN, tone: 0.8, wave: 0.5 });
    const half = add({ name: 'Flag half', type: 'path', pts: [[-14, -43], [-2, -43], [-14, -29]], soft: false, ramp: SUN, tone: 0.8, shade: 0.3, outline: false, clip: a.id });
    add({ name: 'Plate', type: 'path', pts: rrect(-6, -24, 6, -15, 1.6), soft: false, ramp: CLOTH, tone: 0.5, shade: 0.4, rim: 0.4, cast: 0.4 });
    waveIcon(add, 0, -19.6, 3.6);
    lifeRing(add, r, { x: 0, y: -8, R: 5.4, ramp: CLOTH, band: CORAL });
    return { name: 'Lifeguard flags', contact: { w: 14, a: 0.3 }, moves: { kind: 'cloth', parts: [a.id, b.id, half.id], pivot: [0, -43], period: 1.2, amount: 0.5 } };
  }
  // arrow boards pointing every way, each with its painted picture
  const boards = [[-1, -42, 22, CORAL, 'wave'], [1, -33, 20, SEA, 'shell'], [-1, -24.5, 17, SUN, 'sun']];
  for (const [dir, y, w, ramp, pic] of boards) {
    const x0 = dir < 0 ? -w + 3 : -3;
    const x1 = dir < 0 ? 3 : w - 3;
    const tipX = dir < 0 ? x0 - 4 : x1 + 4;
    const pts = dir < 0 ? [[tipX, y], [x0, y - 3.8], [x1, y - 3.8], [x1, y + 3.8], [x0, y + 3.8]] : [[x0, y - 3.8], [x1, y - 3.8], [tipX, y], [x1, y + 3.8], [x0, y + 3.8]];
    const b = add({ name: 'Arrow board', type: 'path', pts, soft: false, ramp, tone: 0.95, shade: 0.45, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
    const cx = (x0 + x1) / 2 + dir * 1;
    if (pic === 'wave') waveIcon(add, cx, y + 0.4, 3, b.id);
    else if (pic === 'sun') sunIcon(add, cx, y, 2.4, b.id);
    else shell(add, r, { x: cx, y: y + 2.4, s: 5, kind: 'scallop', ramp: CLOTH, tone: 0.4, cast: 0 });
  }
  return { name: 'Beach signpost', contact: { w: 14, a: 0.3 }, moves: { kind: 'sway', amount: 0.05, period: 2 } };
}, { spec: { kind: ['arrows', 'flags', 'chalk'] } });

// ---------- finds and odds ----------
const coconuts = F('coconuts', 'Coconuts', 'Plants', ['coconut', 'fruit', 'food', 'drink'], ({ r, q, add }) => {
  if (q.kind === 'drink') {
    // a coconut drink on a round stump table: a straw, a paper umbrella, a slice of lime
    mound(add, r, { x: 0, y: 0.3, w: 24, h: 2.6, ramp: SAND, tone: 1 });
    add({ name: 'Stump table', type: 'path', pts: [[-9, 0.4], [-8, -14], [8, -14], [9, 0.4]], soft: false, ramp: BARK, tone: 1.1, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
    add({ name: 'Table top', type: 'ellipse', e: { cx: 0, cy: -14, rx: 9.4, ry: 2.8 }, ramp: WOOD, tone: 0.7, shade: 0.3, rim: 0.4, cast: 0.3 });
    line(add, ovalPts(0, -14, 5, 1.4, 14, 0, 360, true), WOOD, { name: 'Ring', tone: 1.8, w: 0.6 });
    const nut = add({ name: 'Coconut', type: 'ellipse', e: { cx: -1, cy: -20, rx: 6.4, ry: 5.8 }, ramp: WOOD, tone: 2, shade: 0.5, rim: 0.4, gloss: 0.3, texture: 'grain', seed: 8, cast: 0.4 });
    add({ name: 'Cut top', type: 'ellipse', e: { cx: -1.4, cy: -24.4, rx: 4.4, ry: 1.4 }, ramp: CLOTH, tone: 0.5, shade: 0.3, outline: false, clip: nut.id });
    line(add, [[-0.6, -24.6], [3.4, -33]], CORAL, { name: 'Straw', tone: 1, w: 1.2 });
    line(add, [[-2, -24.6], [-6.6, -32]], WOOD, { name: 'Umbrella stick', tone: 1.4, w: 0.7 });
    add({ name: 'Paper umbrella', type: 'path', pts: [[-12.2, -31], [-6.6, -36.4], [-1, -31.6], [-4, -32.6], [-6.6, -31.4], [-9.2, -32.4]], sharp: [0, 1, 2], ramp: q.a, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Lime slice', type: 'path', pts: arcPts(4.6, -22.6, 3.2, 3.2, 180, 360, 8), ramp: FROND, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.35 });
    return { name: 'Coconut drink', contact: { w: 18, a: 0.32 }, main: WOOD };
  }
  mound(add, r, { x: 0, y: 0, w: 34, h: 3.4, ramp: SAND });
  frond(add, r, { x: -18, y: -1, len: 36, ang: -6, bend: 18, w: 8, teeth: 6, ramp: q.leaf, tone: 1.3, cast: 0 });
  for (const [x, y, R] of [[-6, -4.6, 5.4], [5, -4.4, 5.6], [-0.5, -12.4, 5.2]]) add({ name: 'Coconut', type: 'ellipse', e: { cx: x, cy: y, rx: R, ry: R * 0.94 }, ramp: WOOD, tone: 1.9, shade: 0.55, rim: 0.4, gloss: 0.3, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  add({ name: 'Half coconut', type: 'path', pts: [...arcPts(15, -2.2, 5.6, 5.4, 0, 180, 8)], ramp: WOOD, tone: 2, shade: 0.5, rim: 0.4, cast: 0.3 });
  add({ name: 'Coconut flesh', type: 'ellipse', e: { cx: 15, cy: -2.2, rx: 5.4, ry: 1.8 }, ramp: CLOTH, tone: 0.4, shade: 0.3, rim: 0.3 });
  add({ name: 'Milk', type: 'ellipse', e: { cx: 15.2, cy: -2.2, rx: 3.6, ry: 1 }, ramp: CLOTH, tone: 0.1, shade: 0.1, outline: false, gloss: 0.6 });
  shell(add, r, { x: -15, y: 0.4, s: 5, kind: 'cowrie', ramp: SHELL });
  add({ name: 'Sprout', type: 'path', pts: leafPts(-0.5, -17.2, 7, 2, -70, 0.5), sharp: [0, 4], ramp: FROND, tone: 1, shade: 0.4, rim: 0.4, cast: 0.3 });
  return { name: 'Pile of coconuts', contact: { w: 30, a: 0.3 }, main: WOOD };
}, { main: WOOD, spec: { kind: ['pile', 'drink'], a: [CORAL, SKY, SUN], leaf: [FROND, PALM] } });

const hammock = F('hammock', 'Hammock', 'Furniture', ['hammock', 'rest', 'sit', 'rope'], ({ r, q, add }) => {
  const W = 66;
  const top = -34;
  for (const sx of [-W / 2, W / 2]) mound(add, r, { x: sx, y: 0, w: 14, h: 3, ramp: SAND });
  for (const sx of [-W / 2, W / 2]) post(add, r, { x: sx, y: 0.4, h: 40, w: 5, ramp: q.post === 'palm' ? BARK : WOOD, top: 'round', tone: 1.2 });
  const ends = [[-W / 2 + 2.4, top], [W / 2 - 2.4, top]];
  const parts = [];
  for (const [ex, ey] of ends) parts.push(add({ name: 'Hanging rope', type: 'line', pts: [[ex, ey], [ex * 0.72, ey + 8]], ramp: CLOTH, tone: 1.6, w: 1 }));
  // the net: a sagging cradle of woven cord, its edge cord, spreader bars, a pillow at one end
  const L = (-W / 2) * 0.72;
  const R = (W / 2) * 0.72;
  const upper = sagLine([L, top + 8], [R, top + 8], 13, 8).map(([px, py]) => [px, py - 2.6]);
  const lower = sagLine([R, top + 8], [L, top + 8], 20, 8);
  parts.push(add({ name: 'Hammock', type: 'path', pts: [...upper, ...lower.slice(1, -1)], ramp: q.a, tone: 0.95, shade: 0.55, rim: 0.4, texture: 'weave', seed: r.int(1, 99), cast: 0.3 }));
  parts.push(add({ name: 'Edge cord', type: 'line', pts: sagLine([L, top + 8], [R, top + 8], 13, 10).map(([px, py]) => [px, py - 2.6]), ramp: q.a, tone: 0.5, w: 1.3 }));
  for (const [ex] of ends) parts.push(add({ name: 'Spreader bar', type: 'path', pts: rrect(ex * 0.72 - 1.2, top + 4.4, ex * 0.72 + 1.2, top + 11, 0.6), soft: false, ramp: WOOD, tone: 1.1, shade: 0.4, rim: 0.4 }));
  parts.push(add({ name: 'Pillow', type: 'path', pts: rrect(R - 16, top + 8.4, R - 4, top + 15, 3.2), soft: false, ramp: q.a === CLOTH ? CORAL : CLOTH, tone: 0.6, shade: 0.45, rim: 0.5, texture: 'folds', seed: 6, cast: 0.4 }));
  parts.push(add({ name: 'Book', type: 'path', pts: [[-8, top + 15.6], [-6, top + 10.6], [4, top + 11.6], [2.4, top + 16.6]], soft: false, ramp: SKY, tone: 1, shade: 0.4, rim: 0.4, cast: 0.45 }));
  return { contact: { w: W + 10, a: 0.22 }, moves: { kind: 'pendulum', parts: parts.map((p) => p.id), pivot: [0, top], period: 2.2, amount: 0.4 }, main: q.a };
}, { main: CORAL, spec: { a: [CORAL, SKY, SUN, SEA], post: ['wood', 'palm'] } });

const chimes = F('shell_chimes', 'Shell wind chimes', 'Decorations', ['chimes', 'hanging', 'shell', 'music'], ({ r, q, add }) => {
  // hangs from its hook (0, 0): a string to a driftwood bar, strings of shells and sea glass under it
  add({ name: 'Hook ring', type: 'line', pts: ovalPts(0, 1.6, 1.6, 1.6, 10, 0, 360, true), ramp: CLOTH, tone: 1.6, w: 0.9 });
  for (const sx of [-1, 1]) line(add, [[0, 3], [sx * 11, 8.6]], CLOTH, { name: 'String', tone: 1.8, w: 0.7 });
  add({ name: 'Driftwood bar', type: 'path', pts: ribbonOf(spine(-14, 9.4, 28, 2, r.range(-6, 6), 5), 3.4, 2.6), ramp: BARK, tone: 0.6, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99) });
  const n = Math.round(q.n);
  for (let i = 0; i < n; i++) {
    const x = -10 + (20 * i) / (n - 1);
    const L = 14 + ((i * 7) % 4) * 3.4 + r.range(-1.5, 1.5);
    line(add, [[x, 10.6], [x, 10.6 + L]], CLOTH, { name: 'String', tone: 1.8, w: 0.6 });
    const k = (i + q.start) % 4;
    if (k === 0) shell(add, r, { x, y: 10.6 + L + 5, s: 6.4, kind: 'scallop', ramp: SHELL, rot: 180, cast: 0.25 });
    else if (k === 1) add({ name: 'Sea glass', type: 'path', pts: lumpPts(r, x, 10.6 + L + 3, 2.6, 3.4, 0.15, 8), ramp: SEA, tone: 0.5, shade: 0.3, rim: 0.6, gloss: 0.7, alpha: 0.9 });
    else if (k === 2) shell(add, r, { x, y: 10.6 + L + 6.6, s: 6, kind: 'whelk', ramp: CLOTH, rot: 90, cast: 0.25 });
    else starfish(add, r, { x, y: 10.6 + L + 6, s: 7, ramp: CORAL, tone: 0.9, rot: -90, flat: 1 });
  }
  return { rests: 'hang', layer: 'front', contact: null, moves: { kind: 'pendulum', pivot: [0, 0], period: 1.4 }, main: BARK };
}, { main: BARK, rests: 'hang', spec: { n: [4, 5.4], start: [0, 1, 2, 3] } });

const bottleFind = F('message_bottle', 'Message in a bottle', 'Rocks and shells', ['bottle', 'message', 'find', 'story'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 32, h: 4, ramp: SAND, tone: 1 });
  bottle(add, r, { x: -2, y: -1.2, h: 20, ramp: q.glass, paper: CLOTH, cork: WOOD, lie: true });
  mound(add, r, { x: -9, y: 0.3, w: 14, h: 4.4, ramp: SAND, tone: 0.95, name: 'Sand over it' });
  tuft(add, r, { x: -12, y: -2, w: 9, h: 8, ramp: q.weed, tone: 1.1, lean: -0.5, name: 'Seaweed' });
  shell(add, r, { x: 12, y: 0.3, s: 6, kind: 'cowrie', ramp: SHELL });
  starfish(add, r, { x: 5, y: 1, s: 7, ramp: SUN, tone: 0.85, rot: -80 });
  return { contact: null, main: q.glass, tags: ['quest'] };
}, { main: SEA, spec: { glass: [SEA, SKY, PALM], weed: [PALM, FROND] } });

const shower = F('beach_shower', 'Beach shower', 'Furniture', ['shower', 'water', 'post'], ({ r, q, add }) => {
  // a tall post with a shower head on its arm, a tap, slatted boards to stand on, a puddle
  add({ name: 'Puddle', type: 'ellipse', e: { cx: 3, cy: -0.4, rx: 17, ry: 2.6 }, ramp: SEA, tone: 0.9, shade: 0.3, rim: 0.6, gloss: 0.5, outline: false });
  for (let i = 0; i < 4; i++) add({ name: 'Slat', type: 'path', pts: rrect(-8 + i * 6, -2.6, -3.4 + i * 6, 0.4, 0.6), soft: false, ramp: WOOD, tone: 1.1, shade: 0.4, rim: 0.4, cast: 0.3 });
  post(add, r, { x: -12, y: 0, h: 60, w: 5.4, ramp: q.post, top: 'round', tone: 1.1 });
  add({ name: 'Arm', type: 'path', pts: [[-12, -54], [4, -54], [6, -52.4], [6, -49], [3.6, -49], [3.6, -51.4], [-12, -51.4]], soft: false, ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.4 });
  add({ name: 'Shower head', type: 'path', pts: [[0.4, -48.4], [9.6, -48.4], [8.6, -45.4], [1.4, -45.4]], soft: false, ramp: 'iron', tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.4 });
  add({ name: 'Tap', type: 'path', pts: rrect(-9.6, -32, -6, -28, 1), soft: false, ramp: 'iron', tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.4 });
  add({ name: 'Tap handle', type: 'path', pts: starPts(-6.4, -30, 3, 0.4, 4, 45), ramp: CORAL, tone: 1, shade: 0.4, rim: 0.5, cast: 0.4 });
  add({ name: 'Sign', type: 'path', pts: rrect(-15.6, -44, -8.4, -37, 1.4), soft: false, ramp: CLOTH, tone: 0.5, shade: 0.4, rim: 0.4, cast: 0.4 });
  for (let k = 0; k < 3; k++) add({ name: 'Painted drop', type: 'path', pts: [[-14 + k * 2.2, -42.4], [-14.9 + k * 2.2, -40.2], [-14 + k * 2.2, -39.2], [-13.1 + k * 2.2, -40.2]], sharp: [0], ramp: SKY, tone: 0.9, shade: 0.2, outline: false });
  return { contact: { w: 26, a: 0.25 }, main: q.post };
}, { main: WOOD, spec: { post: [WOOD, CLOTH, SKY] } });

const windmill = F('sand_windmill', 'Sand windmill', 'Seaside fun', ['toy', 'windmill', 'pinwheel', 'wind'], ({ r, q, add }) => {
  mound(add, r, { x: 0, y: 0, w: 16, h: 3.4, ramp: SAND });
  add({ name: 'Stick', type: 'path', pts: rrect(-1, -36, 1, 0.4, 0.6), soft: false, ramp: CLOTH, tone: 1.1, shade: 0.4, rim: 0.4 });
  const cy = -36;
  const blades = [];
  const cols = q.colours;
  for (let i = 0; i < 4; i++) {
    const a = (i * 90 + 20) * DEG;
    const b = a + 90 * DEG;
    blades.push(add({ name: 'Blade', type: 'path', pts: [[0, cy], [cos(a) * 11, cy + sin(a) * 11], [cos(a + 0.55) * 9.6, cy + sin(a + 0.55) * 9.6], [cos(b) * 4.6, cy + sin(b) * 4.6]], sharp: [0, 1, 3], ramp: cols[i % 2], tone: 0.85 + (i % 2) * 0.1, shade: 0.4, rim: 0.4, gloss: 0.2, cast: 0.3 }));
  }
  blades.push(add({ name: 'Pin', type: 'ellipse', e: { cx: 0, cy, rx: 1.8, ry: 1.8 }, ramp: SUN, tone: 0.7, shade: 0.3, gloss: 0.6 }));
  shell(add, r, { x: 6, y: 0.3, s: 5, kind: 'scallop', ramp: SHELL });
  shell(add, r, { x: -6.6, y: 0.4, s: 4.6, kind: 'cowrie', ramp: SUN, tone: 0.6 });
  return { contact: { w: 12, a: 0.3 }, moves: { kind: 'turn', parts: blades.map((b) => b.id), pivot: [0, cy], blades: 4 }, main: cols[0] };
}, { main: CORAL, spec: { colours: [[CORAL, SUN], [SKY, CLOTH], [SEA, SUN], [SHELL, SKY]] } });

const outrigger = F('outrigger', 'Outrigger canoe', 'Boats', ['boat', 'canoe', 'paddle'], ({ r, q, add }) => {
  // pulled up on the sand: its float on long booms behind, the hull, a paddle across it
  const L = 70;
  mound(add, r, { x: 0, y: 0.4, w: L * 1.05, h: 3, ramp: SAND, tone: 1 });
  add({ name: 'Float', type: 'path', pts: [[-L * 0.42, -12], [-L * 0.36, -14.6], [L * 0.36, -14.6], [L * 0.44, -12.4], [L * 0.36, -10.4], [-L * 0.36, -10.4]], ramp: WOOD, tone: 1.6, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  for (const bx of [-L * 0.2, L * 0.18]) add({ name: 'Boom', type: 'path', pts: [[bx - 1.4, -16], [bx + 1.4, -16], [bx + 3.4, -5], [bx + 0.6, -5]], soft: false, ramp: WOOD, tone: 1.3, shade: 0.4, rim: 0.4, cast: 0.3 });
  const hull = add({ name: 'Hull', type: 'path', pts: [[-L / 2, -9], [-L * 0.44, -4], [-L * 0.3, 0.2], [L * 0.3, 0.2], [L * 0.44, -4], [L / 2 + 1, -11], [L * 0.3, -7.6], [-L * 0.3, -7.6]], sharp: [0, 5], ramp: q.hull, tone: 1, shade: 0.55, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.3 });
  add({ name: 'Painted band', type: 'path', pts: [[-L / 2, -7.4], [L / 2, -7.4], [L / 2, -5], [-L / 2, -5]], soft: false, ramp: q.band, tone: 0.9, shade: 0.3, outline: false, clip: hull.id });
  for (const k of [-1, 1]) add({ name: 'Painted triangle', type: 'path', pts: [[k * L * 0.36, -4.6], [k * L * 0.3, -1], [k * L * 0.42, -1.2]], sharp: [0, 1, 2], ramp: CLOTH, tone: 0.4, shade: 0.2, outline: false, clip: hull.id });
  add({ name: 'Gunwale', type: 'path', pts: [[-L / 2, -9.4], [-L * 0.3, -8.4], [L * 0.3, -8.4], [L / 2 + 1, -11.4], [L / 2 + 1, -10], [L * 0.3, -7], [-L * 0.3, -7], [-L / 2, -8]], ramp: WOOD, tone: 0.8, shade: 0.4, rim: 0.5, cast: 0.3 });
  add({ name: 'Paddle', type: 'path', pts: ribbonOf([[-L * 0.12, -16], [L * 0.24, -6.6]], 1.6, 1.6), soft: false, ramp: WOOD, tone: 0.9, shade: 0.4, rim: 0.5, cast: 0.45 });
  add({ name: 'Paddle blade', type: 'path', pts: turn([[0, -3.4], [8, -2.8], [11, 0], [8, 2.8], [0, 3.4]], 14, 0, 0).map(([px, py]) => [px + L * 0.22, py - 7.4]), ramp: q.band, tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.2, cast: 0.45 });
  shell(add, r, { x: -L * 0.44, y: 0.4, s: 5.5, kind: 'scallop', ramp: SHELL });
  return { contact: { w: L * 0.9, a: 0.25 }, main: q.hull };
}, { main: WOOD, spec: { hull: [WOOD, BARK, SEA], band: [CORAL, SUN, SKY] } });

export const FAMILIES_PROPS = [palm, duneGrass, coconuts, shells, rockpool, driftwood, bottleFind, parasolF, deckChair, hammock, shower, sandcastle, bucket, surfboards, floatie, towel, coolbox, windmill, shack, beachHut, iceCream, lifeguard, tiki, chimes, beachSign, outrigger];

// ---------- backgrounds ----------
// The sky over the sea at every hour (top to horizon; the horizon sits a little over halfway down the view).
const SKIES = {
  dawn: { stops: [[0, '#7f93d8'], [0.4, '#e2a8cc'], [0.56, '#ffcfb4'], [1, '#fff0d8']], sun: { x: 0.2, y: 0.47, r: 20, c: '#ffcfa0' } },
  day: { stops: [[0, '#3f9ef0'], [0.5, '#8ad2f6'], [1, '#e8f8f4']], sun: { x: 0.76, y: 0.13, r: 22, c: '#fff4c8' } },
  golden: { stops: [[0, '#5a8ad8'], [0.46, '#f2c08a'], [1, '#ffe4a8']], sun: { x: 0.82, y: 0.4, r: 24, c: '#ffd27a' } },
  dusk: { stops: [[0, '#38387e'], [0.38, '#a8689c'], [0.53, '#f0947e'], [1, '#ffc490']], sun: { x: 0.5, y: 0.5, r: 26, c: '#ff9a6a' }, stars: 8 },
  night: { stops: [[0, '#111a42'], [0.55, '#233670'], [1, '#3a5490']], moon: { x: 0.78, y: 0.17, r: 13, c: '#f4f0ff' }, stars: 40 },
};
const WINTER_SKY = {
  day: { stops: [[0, '#7aa6d4'], [0.5, '#b6d2e4'], [1, '#eef4f2']], sun: { x: 0.74, y: 0.16, r: 20, c: '#fff8e4' } },
  golden: { stops: [[0, '#7a8ec8'], [0.48, '#e8c4a4'], [1, '#f8e8cc']], sun: { x: 0.8, y: 0.42, r: 22, c: '#ffe0b0' } },
};
const W = VIEW.w;
// The far sea from the horizon down, a lighter haze along the horizon, glints, and what's out there.
function farSea(r, { y = 192, islands = 2, sail = true, sea = SKY, tone = 1.5, extra = null } = {}) {
  const { shapes, add } = layerBench();
  add({ name: 'Far sea', type: 'path', soft: false, pts: [[0, 0], [W, 0], [W, 190], [0, 190]], ramp: sea, tone, flat: true, outline: false, shade: 0 });
  add({ name: 'Horizon haze', type: 'path', soft: false, pts: [[0, 0], [W, 0], [W, 9], [0, 9]], ramp: CLOTH, tone: 0.3, flat: true, outline: false, alpha: 0.35 });
  glints(add, r, W, { y0: 4, y1: 38, n: 14, ramp: CLOTH, len: [6, 18], alpha: 0.55 });
  for (let i = 0; i < islands; i++) {
    const x = ((i + 0.3 + r.range(0, 0.3)) / islands) * W;
    island(add, r, x, 1, r.range(60, 110), r.range(9, 16), { ramp: PALM, tone: 1.7, trunk: BARK, palms: r.int(2, 3), sand: SAND });
  }
  if (extra) extra(add);
  if (sail) bgSail(add, r, r.range(0, W), 8, 5, { hull: CLOTH, sail: CLOTH, sail2: CORAL, tone: 0.3 });
  return { id: 'far_sea', name: 'Far sea and islands', depth: 0.22, scroll: 0.18, y, w: W, haze: 0.22, main: sea, shapes };
}
// Shallow turquoise water nearer in: a wavy top, a sunlit band under it, crests of foam, glints.
function shallows(r, { y = 232, depth = 0.42, scroll = 0.3, crests = 3 } = {}) {
  const { shapes, add } = layerBench();
  const f = tileWave(r, W, { amp: 2.2, waves: [3, 5] });
  bodyUnder(add, lineOf(f, W), W, 150, { name: 'Shallows', ramp: SEA, tone: 1.05 });
  band(add, lineOf(f, W), lineOf((x) => f(x) + 9, W), { name: 'Sunlit water', ramp: SEA, tone: 0.55, alpha: 0.55 });
  foam(add, r, f, W, { th: 1.6, alpha: 0.75 });
  for (let i = 0; i < crests * 3; i++) {
    const x = r.range(0, W);
    const yy = 10 + (i % crests) * 13 + r.range(-2, 2);
    const L = r.range(40, 110);
    add({ name: 'Crest', type: 'line', pts: wavePts(x - L / 2, x + L / 2, yy, 0.8, 1.5, 8, r() * 6), ramp: CLOTH, tone: 0.15, w: 1.4, taper: true, alpha: 0.7 });
  }
  glints(add, r, W, { y0: 6, y1: 44, n: 10, ramp: CLOTH, len: [5, 12], alpha: 0.6 });
  return { id: 'shallows', name: 'Shallows', depth, scroll, y, w: W, haze: 0.1, main: SEA, shapes };
}
// The shore: the water's edge in foam, wet sand, dry sand, and what stands on it.
function shore(r, { y = 282, depth = 0.65, scroll = 0.55, draw }) {
  const { shapes, add } = layerBench();
  const f = tileWave(r, W, { amp: 4, waves: [1, 2] });
  bodyUnder(add, lineOf(f, W), W, 110, { name: 'Wet sand', ramp: SAND, tone: 2.25 });
  const dry = (x) => f(x) + 6 + 1.6 * sin((TAU * 3 * x) / W);
  bodyUnder(add, lineOf(dry, W), W, 110, { name: 'Sand', ramp: SAND, tone: 1.55, texture: 'speckle', seed: 4 });
  band(add, lineOf((x) => dry(x) + 14, W), lineOf(() => 110, W), { name: 'Sand shade', ramp: SAND, tone: 2.3, alpha: 0.3 });
  edgeLine(add, lineOf(dry, W), { ramp: SAND, tone: 2.2, alpha: 0.35, w: 0.9 });
  foam(add, r, f, W, { th: 2.6, dy: 0.5 });
  const lamps = draw ? draw(add, (x) => dry(x) + 3) ?? [] : [];
  return { layer: { id: 'shore', name: 'Shore', depth, scroll, y, w: W, main: SAND, shapes }, lamps };
}
// The near sand: a dune bank, its grass, driftwood and shells along its top.
function nearSand(r, seed, { y = 342, depth = 0.88, scroll = 0.82, things = true } = {}) {
  const { shapes, add } = layerBench();
  const f = tileWave(r, W, { amp: 9, waves: [1, 2, 4], base: -6 });
  bodyUnder(add, lineOf(f, W, 6), W, 90, { name: 'Dune bank', ramp: SAND, tone: 1.75, texture: 'speckle', seed: 9, shade: 0 });
  band(add, lineOf((x) => f(x) + 16, W), lineOf(() => 90, W), { name: 'Sand shade', ramp: SAND, tone: 2.6, alpha: 0.32 });
  edgeLine(add, lineOf(f, W, 6), { ramp: SAND, tone: 2.6, alpha: 0.5 });
  if (things) {
    alongTop(add, f, seed + 1, W, { n: 4, gap: 120, draw: (a, x, yy, rr) => {
      for (let k = 0; k < 3; k++) tuft(a, rr, { x: x + (k - 1) * 13, y: yy + 3, w: 22, h: rr.range(20, 34) * (k === 1 ? 1.2 : 0.85), ramp: k === 1 ? PALM : FROND, tone: k === 1 ? 1.3 : 1.05, lean: rr.range(-0.5, 0.7) });
    } });
    alongTop(add, f, seed + 2, W, { n: 3, gap: 140, draw: (a, x, yy, rr) => {
      const k = rr.int(0, 2);
      if (k === 0) shell(a, rr, { x, y: yy + 5, s: 14, kind: 'conch', ramp: SHELL });
      else if (k === 1) starfish(a, rr, { x, y: yy + 6, s: 17, ramp: CORAL, tone: 0.95, rot: rr.range(-100, -80) });
      else a({ name: 'Driftwood', type: 'path', pts: ribbonOf(spine(x - 30, yy + 4, 60, rr.range(-8, 4), rr.range(-12, 12), 5), 9, 6), ramp: BARK, tone: 0.7, shade: 0.5, rim: 0.4, texture: 'grain', seed: 5 });
    } });
  }
  return { id: 'near_sand', name: 'Near dunes', depth, scroll, y, w: W, main: SAND, shapes };
}
// (a little beach hut for a shore: striped boards, a roof, a lit porthole at night) -> its window
function shoreHut(add, r, x, yy, col) {
  const w = 24;
  const h = 26;
  const b = add({ name: 'Hut', type: 'path', soft: false, pts: rrect(x - w / 2, yy - h, x + w / 2, yy, 0.6), ramp: CLOTH, tone: 0.6, shade: 0.4, rim: 0.3 });
  for (let i = 0; i < 5; i += 2) add({ name: 'Board', type: 'path', soft: false, pts: rrect(x - w / 2 + (w * i) / 5, yy - h - 1, x - w / 2 + (w * (i + 1)) / 5, yy + 1, 0.2), ramp: col, tone: 0.9, shade: 0.3, outline: false, clip: b.id });
  add({ name: 'Roof', type: 'path', soft: false, pts: [[x - w / 2 - 3, yy - h + 1], [x, yy - h - 9], [x + w / 2 + 3, yy - h + 1]], ramp: col, tone: 1.2, shade: 0.4, rim: 0.4 });
  add({ name: 'Door', type: 'path', soft: false, pts: rrect(x - 4.4, yy - 17, x + 4.4, yy, 1), ramp: SKY, tone: 1.1, shade: 0.4 });
  add({ name: 'Porthole', type: 'ellipse', e: { cx: x, cy: yy - 12.4, rx: 2.2, ry: 2.2 }, ramp: SUN, tone: 0.6, shade: 0.2, gloss: 0.5 });
  return [x, yy - 12.4];
}
// (a tiki torch for a shore: lit at dusk) -> its flame's place
function shoreTorch(add, r, x, yy) {
  add({ name: 'Torch pole', type: 'path', soft: false, pts: rrect(x - 1.2, yy - 26, x + 1.2, yy + 1, 0.6), ramp: SUN, tone: 1.4, shade: 0.4, rim: 0.3 });
  add({ name: 'Torch cup', type: 'path', pts: [[x - 3, yy - 28], [x - 2, yy - 24], [x + 2, yy - 24], [x + 3, yy - 28]], ramp: WOOD, tone: 1.2, shade: 0.4, rim: 0.3, texture: 'weave', seed: 2 });
  add({ name: 'Flame', type: 'path', pts: [[x - 2.4, yy - 28.5], [x, yy - 35], [x + 2.4, yy - 28.5]], sharp: [1], ramp: SUN, tone: 0.3, shade: 0.1, outline: false });
  return [x, yy - 31];
}

const turquoiseBay = bgFamily(THEME, 'turquoise_bay', 'Turquoise bay', (r, seed) => {
  const clouds = { id: 'clouds', name: 'Clouds', depth: 0.06, scroll: 0.1, y: 104, w: W, haze: 0.12, main: CLOTH, shapes: cloudLayer(seed + 11, W, { n: 3, y: 0, s: 18, ramp: CLOTH, under: SKY, spread: 26 }) };
  const sea = farSea(r, { islands: 2 });
  const sh = shallows(r);
  const lampsOf = [];
  const st = shore(r, { draw: (add, top) => {
    const huts = [];
    alongTop(add, top, seed + 3, W, { n: 3, gap: 150, draw: (a, x, yy, rr) => bgPalm(a, rr, x, yy + 2, rr.range(70, 104), rr.range(-16, 16), { ramp: FROND, ramp2: PALM, trunk: BARK, nuts: WOOD }) });
    const hx = r.range(0, W);
    huts.push(shoreHut(add, r, hx, top(hx), r.pick([CORAL, SKY, SEA])));
    const t1 = shoreTorch(add, r, hx + 22, top(hx + 22));
    const t2 = shoreTorch(add, r, hx - 22, top(hx - 22));
    const px = (hx + W / 2) % W;
    parasol(add, r, { x: px, y: top(px), h: 26, w: 30, rampA: CORAL, rampB: CLOTH, panels: 5, pole: CLOTH });
    const px2 = (px + 60) % W;
    parasol(add, r, { x: px2, y: top(px2), h: 24, w: 28, rampA: SKY, rampB: CLOTH, panels: 5, pole: CLOTH, tilt: 8 });
    for (const [lx, ly] of huts) lampsOf.push({ layer: 'shore', x: lx, y: ly, r: 18, c: '#ffc878', k: 0.32 });
    for (const [lx, ly] of [t1, t2]) lampsOf.push({ layer: 'shore', x: lx, y: ly, r: 24, c: '#ffa850', k: 0.4 });
  } });
  const near = nearSand(r, seed);
  return bgSet({ theme: THEME, id: 'turquoise_bay', seed, name: 'Turquoise bay', tags: ['sea', 'beach', 'palms', 'islands'],
    sky: SKIES,
    layers: [clouds, sea, sh, st.layer, near],
    fog: [{ between: ['far_sea', 'shallows'], y: 198, h: 22, colour: '#f4fbff', alpha: 0.28 }],
    foreground: [
      { id: 'fronds', name: 'Palm fronds', scroll: 1.3, y: 0, w: 1280, main: PALM, ink: 0.5, shapes: hangingFronds(seed + 5, 1280, { x: 40, n: 5, len: 96, ramp: PALM, tone: 1.6 }) },
      { id: 'grass', name: 'Dune grass', scroll: 1.4, y: 360, w: 900, main: PALM, ink: 0.5, shapes: bottomGrass(seed + 6, 900, { n: 2, ramp: PALM, tone: 1.5, h: 44 }) },
    ],
    lights: { dusk: { tint: '#7a4ea8', a: 0.24, lamps: lampsOf }, night: { tint: '#24245e', a: 0.42, lamps: lampsOf } },
    seasons: { winter: { sky: WINTER_SKY, swap: { [FROND]: PALM, [SEA]: SKY } } },
  });
});

// A far volcano island: a soft cone with a dip at its top and a cloud resting there, green down its sides.
function volcanoIsle(add, r, x, y, w, h) {
  const pts = [[x - w / 2, y + 1], [x - w * 0.3, y - h * 0.3], [x - w * 0.1, y - h * 0.9], [x - w * 0.03, y - h * 0.84], [x + w * 0.05, y - h * 0.92], [x + w * 0.16, y - h * 0.5], [x + w / 2, y + 1]];
  const v = add({ name: 'Volcano isle', type: 'path', pts, ramp: PALM, tone: 1.6, flat: true, outline: false });
  add({ name: 'Ridge shade', type: 'path', pts: [[x + w * 0.05, y - h * 0.9], [x + w * 0.2, y - h * 0.45], [x + w * 0.5, y + 2], [x + w * 0.1, y + 2], [x + w * 0.02, y - h * 0.4]], ramp: PALM, tone: 2.2, flat: true, outline: false, alpha: 0.6, clip: v.id });
  cloud(add, r, x + 4, y - h * 0.84, 10, { ramp: CLOTH, under: SKY, alpha: 0.9 });
}
// A sea stack: a rock arch standing out in the water, a palm leaning from its top.
function seaArch(add, r, x, y, s) {
  const outer = [[x - 26 * s, y + 4], [x - 24 * s, y - 20 * s], [x - 14 * s, y - 34 * s], [x + 8 * s, y - 38 * s], [x + 22 * s, y - 26 * s], [x + 27 * s, y + 4]];
  const hole = [[x - 12 * s, y + 4], [x - 11 * s, y - 10 * s], [x - 2 * s, y - 18 * s], [x + 8 * s, y - 12 * s], [x + 11 * s, y + 4]];
  const arch = add({ name: 'Sea arch', type: 'path', pts: [...outer, ...hole.reverse()], ramp: ROCK, tone: 1.75, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 6 });
  add({ name: 'Wet foot', type: 'path', soft: false, pts: [[x - 30 * s, y - 4 * s], [x + 30 * s, y - 4 * s], [x + 30 * s, y + 6], [x - 30 * s, y + 6]], ramp: ROCK, tone: 2.5, flat: true, outline: false, alpha: 0.6, clip: arch.id });
  add({ name: 'Moss cap', type: 'path', pts: [[x - 16 * s, y - 32 * s], [x - 4 * s, y - 39 * s], [x + 10 * s, y - 39 * s], [x + 20 * s, y - 28 * s], [x + 6 * s, y - 32 * s], [x - 8 * s, y - 29 * s]], ramp: PALM, tone: 1.2, shade: 0.4, rim: 0.4 });
  bgPalm(add, r, x + 4 * s, y - 36 * s, 34 * s, 24, { ramp: FROND, ramp2: PALM, trunk: BARK });
  add({ name: 'Foam', type: 'path', pts: [[x - 30 * s, y + 3], [x - 20 * s, y + 0.5], [x + 22 * s, y + 0.5], [x + 31 * s, y + 3], [x, y + 5]], ramp: CLOTH, tone: 0.1, flat: true, outline: false, alpha: 0.85 });
}
const palmCove = bgFamily(THEME, 'palm_cove', 'Palm cove', (r, seed) => {
  const clouds = { id: 'clouds', name: 'Clouds', depth: 0.06, scroll: 0.1, y: 96, w: W, haze: 0.12, main: CLOTH, shapes: cloudLayer(seed + 11, W, { n: 2, y: 0, s: 22, ramp: CLOTH, under: SKY, spread: 20 }) };
  const sea = farSea(r, { islands: 0, sail: true, extra: (add) => volcanoIsle(add, r, r.range(120, 260), 1, 170, 62) });
  const mid = layerBench();
  const fm = tileWave(r, W, { amp: 1.6, waves: [2, 3] });
  bodyUnder(mid.add, lineOf(fm, W), W, 140, { name: 'Lagoon', ramp: SEA, tone: 0.8 });
  band(mid.add, lineOf(fm, W), lineOf((x) => fm(x) + 7, W), { name: 'Sunlit water', ramp: SEA, tone: 0.4, alpha: 0.5 });
  glints(mid.add, r, W, { y0: 5, y1: 40, n: 9, ramp: CLOTH, len: [6, 14], alpha: 0.6 });
  const ax = r.range(420, 540);
  seaArch(mid.add, r, ax, 2, 1.7);
  const lagoon = { id: 'lagoon', name: 'Lagoon and sea arch', depth: 0.45, scroll: 0.32, y: 232, w: W, haze: 0.12, main: SEA, shapes: mid.shapes };
  const lampsOf = [];
  const st = shore(r, { y: 286, draw: (add, top) => {
    alongTop(add, top, seed + 3, W, { n: 3, gap: 150, filter: (x) => abs(wrapD(x, ax, W)) > 80, draw: (a, x, yy, rr) => bgPalm(a, rr, x, yy + 2, rr.range(80, 110), rr.range(18, 30) * (rr.chance(0.7) ? 1 : -1), { ramp: FROND, ramp2: PALM, trunk: BARK, nuts: WOOD }) });
    const cx = r.range(0, W);
    const yy = top(cx);
    add({ name: 'Canoe', type: 'path', pts: [[cx - 34, yy - 9], [cx - 26, yy - 1], [cx + 26, yy - 1], [cx + 35, yy - 10], [cx + 21, yy - 6], [cx - 21, yy - 6]], sharp: [0, 3], ramp: WOOD, tone: 1.7, shade: 0.45, rim: 0.4, texture: 'grain', seed: 3 });
    add({ name: 'Canoe band', type: 'path', soft: false, pts: [[cx - 29, yy - 6], [cx + 29, yy - 6], [cx + 27, yy - 3.6], [cx - 27, yy - 3.6]], ramp: CORAL, tone: 1, flat: true, outline: false });
    add({ name: 'Paddle', type: 'path', soft: false, pts: [[cx - 10, yy - 13], [cx + 14, yy - 4], [cx + 15, yy - 5.4], [cx - 9, yy - 14.4]], ramp: WOOD, tone: 1.2, shade: 0.4, rim: 0.4 });
    rock(add, r, { x: (cx + 90) % W, y: yy + 2, w: 26, h: 14, ramp: ROCK, wet: 0.3, band: 2.5 });
    const tx = (cx + 140) % W;
    const [tfx, tfy] = shoreTorch(add, r, tx, top(tx));
    lampsOf.push({ layer: 'shore', x: tfx, y: tfy, r: 24, c: '#ffa850', k: 0.4 });
  } });
  const near = layerBench();
  const fn = tileWave(r, W, { amp: 7, waves: [1, 3], base: -4 });
  bodyUnder(near.add, lineOf(fn, W, 6), W, 90, { name: 'Sand', ramp: SAND, tone: 1.75, texture: 'speckle', seed: 9 });
  band(near.add, lineOf((x) => fn(x) + 16, W), lineOf(() => 90, W), { name: 'Sand shade', ramp: SAND, tone: 2.6, alpha: 0.32 });
  edgeLine(near.add, lineOf(fn, W, 6), { ramp: SAND, tone: 2.6, alpha: 0.5 });
  alongTop(near.add, fn, seed + 4, W, { n: 3, gap: 170, draw: (a, x, yy, rr) => {
    rock(a, rr, { x, y: yy + 6, w: rr.range(56, 76), h: rr.range(26, 34), ramp: ROCK, tone: 1.7, wet: 0.3, band: 5, lean: rr.range(-0.5, 0.5) });
    rock(a, rr, { x: x - 30, y: yy + 7, w: 26, h: 14, ramp: ROCK, tone: 1.9, wet: 0.3, band: 3 });
    a({ name: 'Tide pool', type: 'ellipse', e: { cx: x + 34, cy: yy + 4, rx: 16, ry: 3.4 }, ramp: SEA, tone: 0.8, shade: 0.3, rim: 0.6, gloss: 0.5 });
    starfish(a, rr, { x: x + 30, y: yy + 5.6, s: 9, ramp: SUN, tone: 0.9, rot: -94 });
    tuft(a, rr, { x: x - 22, y: yy + 3, w: 16, h: 14, ramp: PALM, tone: 1.2, lean: -0.5, name: 'Seaweed' });
  } });
  return bgSet({ theme: THEME, id: 'palm_cove', seed, name: 'Palm cove', tags: ['sea', 'lagoon', 'palms', 'volcano', 'rocks'],
    sky: SKIES,
    layers: [clouds, sea, lagoon, st.layer, { id: 'near_rocks', name: 'Near rocks', depth: 0.88, scroll: 0.82, y: 344, w: W, main: ROCK, shapes: near.shapes }],
    fog: [{ between: ['far_sea', 'lagoon'], y: 200, h: 24, colour: '#f4fbff', alpha: 0.3 }],
    foreground: [
      { id: 'fronds', name: 'Palm fronds', scroll: 1.3, y: 0, w: 1300, main: PALM, ink: 0.5, shapes: hangingFronds(seed + 5, 1300, { x: 1220, n: 5, len: 100, ramp: PALM, tone: 1.6, side: 1 }) },
      { id: 'rocks', name: 'Rocks', scroll: 1.45, y: 362, w: 1000, main: ROCK, ink: 0.5, shapes: (() => { const fg = layerBench(); rock(fg.add, seeded(seed + 8), { x: 60, y: 4, w: 120, h: 44, ramp: ROCK, tone: 2.3 }); bgTuft(fg.add, seeded(seed + 9), 100, -26, 30, 26, { ramp: PALM, tone: 1.6 }); return fg.shapes; })() },
    ],
    lights: { dusk: { tint: '#7a4ea8', a: 0.24, lamps: lampsOf }, night: { tint: '#24245e', a: 0.42, lamps: lampsOf } },
    seasons: { winter: { sky: WINTER_SKY, swap: { [FROND]: PALM, [SEA]: SKY } } },
  });
});

// Breaking waves: long rolling crests, each with a curl of foam and a lather in front of it.
function rollers(r, { y = 240, n = 3 } = {}) {
  const { shapes, add } = layerBench();
  const f = tileWave(r, W, { amp: 1.4, waves: [2, 4] });
  bodyUnder(add, lineOf(f, W), W, 150, { name: 'Surf', ramp: SEA, tone: 1.15 });
  for (let i = 0; i < n; i++) {
    const yy = 6 + i * 15;
    const g = tileWave(r, W, { amp: 2.5, waves: [1, 3], base: yy });
    band(add, lineOf((x) => g(x) - 4.5, W), lineOf((x) => g(x), W), { name: 'Wave face', ramp: SEA, tone: 0.55, alpha: 0.85 });
    foam(add, r, (x) => g(x) - 4.5, W, { th: 2.6 - i * 0.3, alpha: 0.9, name: 'Crest' });
    band(add, lineOf((x) => g(x) + 1, W), lineOf((x) => g(x) + 3.4 + 1.6 * sin((x / W) * TAU * 9), W), { name: 'Lather', ramp: CLOTH, tone: 0.2, alpha: 0.5 });
  }
  return { id: 'surf', name: 'Breaking waves', depth: 0.42, scroll: 0.3, y, w: W, haze: 0.1, main: SEA, shapes };
}
const duneBeach = bgFamily(THEME, 'dune_beach', 'Dune beach', (r, seed) => {
  const streaks = layerBench();
  for (let i = 0; i < 3; i++) {
    const x = ((i + 0.5) / 3) * W + r.range(-30, 30);
    const yy = r.range(-30, 10);
    const L = r.range(110, 180);
    streaks.add({ name: 'Cloud streak', type: 'path', pts: [[x - L / 2, yy], [x - L * 0.2, yy - 5], [x + L * 0.25, yy - 6], [x + L / 2, yy - 1], [x + L * 0.2, yy + 2.6], [x - L * 0.25, yy + 2.4]], ramp: CLOTH, tone: 0.2, flat: true, outline: false, alpha: 0.85 });
  }
  const sea = farSea(r, { islands: 1, sail: true });
  const surf = rollers(r);
  const lampsOf = [];
  const dunes = layerBench();
  const fd = tileWave(r, W, { amp: 14, waves: [1, 2], base: -6 });
  bodyUnder(dunes.add, lineOf(fd, W, 6), W, 110, { name: 'Dunes', ramp: SAND, tone: 1.5, texture: 'speckle', seed: 3 });
  band(dunes.add, lineOf((x) => fd(x) + 18, W), lineOf(() => 110, W), { name: 'Dune shade', ramp: SAND, tone: 2.3, alpha: 0.3 });
  edgeLine(dunes.add, lineOf(fd, W, 6), { ramp: SAND, tone: 2.3, alpha: 0.4 });
  alongTop(dunes.add, fd, seed + 2, W, { n: 4, gap: 110, draw: (a, x, yy, rr) => { for (let k = 0; k < 3; k++) tuft(a, rr, { x: x + (k - 1) * 10, y: yy + 2, w: 16, h: rr.range(14, 22), ramp: k % 2 ? PALM : FROND, tone: 1.1 + k * 0.1, lean: rr.range(0, 0.8) }); } });
  // a sand fence of slats wandering over the dunes
  const fx0 = r.range(0, W / 2);
  for (let i = 0; i < 14; i++) {
    const x = fx0 + i * 9;
    const yy = fd(x % W);
    dunes.add({ name: 'Fence slat', type: 'path', soft: false, pts: rrect(x - 1.3, yy - 15, x + 1.3, yy + 3, 0.6), ramp: WOOD, tone: 1.2 + (i % 2) * 0.2, shade: 0.4, rim: 0.3 });
  }
  dunes.add({ name: 'Fence wire', type: 'line', pts: Array.from({ length: 15 }, (_, i) => [fx0 + i * 9, fd((fx0 + i * 9) % W) - 10]), ramp: WOOD, tone: 2.2, w: 0.8 });
  // the lifeguard tower up on the dune
  const lx = (fx0 + 240) % W;
  const ly = fd(lx);
  for (const sx of [-9, 9]) dunes.add({ name: 'Tower leg', type: 'path', soft: false, pts: [[lx + sx - 1.4, ly + 3], [lx + sx * 0.7 - 1.2, ly - 28], [lx + sx * 0.7 + 1.2, ly - 28], [lx + sx + 1.4, ly + 3]], ramp: WOOD, tone: 1.2, shade: 0.4 });
  dunes.add({ name: 'Tower cabin', type: 'path', soft: false, pts: rrect(lx - 11, ly - 44, lx + 11, ly - 28, 1), ramp: CLOTH, tone: 0.6, shade: 0.4, rim: 0.3 });
  dunes.add({ name: 'Tower window', type: 'path', soft: false, pts: rrect(lx - 6, ly - 41, lx + 6, ly - 35, 1), ramp: SKY, tone: 1, shade: 0.3, gloss: 0.4 });
  dunes.add({ name: 'Tower roof', type: 'path', soft: false, pts: [[lx - 15, ly - 43], [lx - 9, ly - 50], [lx + 9, ly - 50], [lx + 15, ly - 43]], ramp: CORAL, tone: 1, shade: 0.4, rim: 0.4 });
  dunes.add({ name: 'Tower flag', type: 'path', pts: [[lx + 9, ly - 60], [lx + 18, ly - 58], [lx + 9, ly - 54]], sharp: [0, 1, 2], ramp: CORAL, tone: 0.8, shade: 0.3 });
  dunes.add({ name: 'Flag pole', type: 'line', pts: [[lx + 9, ly - 50], [lx + 9, ly - 60]], ramp: CLOTH, tone: 1.4, w: 0.9 });
  lampsOf.push({ layer: 'dunes', x: lx, y: ly - 38, r: 22, c: '#ffd890', k: 0.35 });
  const near = layerBench();
  const fn = tileWave(r, W, { amp: 5, waves: [1, 2], base: -2 });
  bodyUnder(near.add, lineOf(fn, W, 6), W, 90, { name: 'Sand', ramp: SAND, tone: 1.75, texture: 'speckle', seed: 9 });
  band(near.add, lineOf((x) => fn(x) + 16, W), lineOf(() => 90, W), { name: 'Sand shade', ramp: SAND, tone: 2.6, alpha: 0.32 });
  edgeLine(near.add, lineOf(fn, W, 6), { ramp: SAND, tone: 2.6, alpha: 0.5 });
  // a boardwalk over the sand: a run of planks on low posts, a rope rail along it
  const bw0 = r.range(0, W);
  const bwy = (x) => fn(((x % W) + W) % W) + 4;
  for (let i = 0; i < 9; i++) {
    const x = bw0 + i * 19;
    near.add({ name: 'Boardwalk post', type: 'path', soft: false, pts: rrect(x - 2, bwy(x) - 18, x + 2, bwy(x) + 6, 1), ramp: WOOD, tone: 1.6, shade: 0.4, rim: 0.4 });
  }
  near.add({ name: 'Boardwalk', type: 'path', soft: false, pts: [[bw0 - 4, bwy(bw0) - 2], [bw0 + 156, bwy(bw0 + 156) - 2], [bw0 + 156, bwy(bw0 + 156) + 5], [bw0 - 4, bwy(bw0) + 5]], ramp: WOOD, tone: 1.1, shade: 0.4, rim: 0.4, texture: 'grain', seed: 8 });
  for (let i = 1; i < 16; i++) near.add({ name: 'Plank seam', type: 'line', pts: [[bw0 - 4 + i * 10, bwy(bw0 + i * 10) - 2], [bw0 - 4 + i * 10, bwy(bw0 + i * 10) + 5]], ramp: WOOD, tone: 2.6, w: 0.7 });
  near.add({ name: 'Rope rail', type: 'line', pts: Array.from({ length: 9 }, (_, i) => [bw0 + i * 19, bwy(bw0 + i * 19) - 16 + (i % 2 ? 3 : 0)]), ramp: CLOTH, tone: 1.6, w: 1.2 });
  alongTop(near.add, fn, seed + 4, W, { n: 3, gap: 160, filter: (x) => abs(wrapD(x, bw0 + 60, W)) > 90, draw: (a, x, yy, rr) => { for (let k = 0; k < 2; k++) tuft(a, rr, { x: x + k * 12, y: yy + 3, w: 20, h: rr.range(18, 28), ramp: k ? FROND : PALM, tone: 1.1, lean: rr.range(-0.3, 0.8) }); } });
  return bgSet({ theme: THEME, id: 'dune_beach', seed, name: 'Dune beach', tags: ['sea', 'beach', 'dunes', 'waves', 'surf'],
    sky: SKIES,
    layers: [{ id: 'streaks', name: 'Cloud streaks', depth: 0.05, scroll: 0.1, y: 92, w: W, haze: 0.1, main: CLOTH, shapes: streaks.shapes }, sea, surf, { id: 'dunes', name: 'Dunes', depth: 0.62, scroll: 0.55, y: 292, w: W, main: SAND, shapes: dunes.shapes }, { id: 'near_sand', name: 'Boardwalk', depth: 0.88, scroll: 0.82, y: 344, w: W, main: SAND, shapes: near.shapes }],
    fog: [{ between: ['surf', 'dunes'], y: 262, h: 26, colour: '#f4fbff', alpha: 0.32 }],
    foreground: [{ id: 'grass', name: 'Dune grass', scroll: 1.4, y: 360, w: 820, main: PALM, ink: 0.5, shapes: bottomGrass(seed + 6, 820, { n: 2, ramp: PALM, tone: 1.5, h: 46 }) }],
    lights: { dusk: { tint: '#7a4ea8', a: 0.24, lamps: lampsOf }, night: { tint: '#24245e', a: 0.42, lamps: lampsOf } },
    seasons: { autumn: { swap: { [FROND]: SUN } }, winter: { sky: WINTER_SKY, swap: { [FROND]: SAND, [SEA]: SKY } } },
  });
});
export const BACKGROUNDS = [turquoiseBay, palmCove, duneBeach];
export const FAMILIES = [...FAMILIES_PROPS, ...BACKGROUNDS];

// ---------- effects ----------
export const EFFECTS = [
  fxOf(THEME, 'sea_glitter', 'Sea glitter', { cat: 'ambient', element: 'water', size: 'big', loop: true, dur: 4, tags: ['sea', 'sparkle', 'sun'], layers: [
    { name: 'Glitter', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 520, h: 70, n: 14, s0: 3, s1: 3, cycles: 0, xcycles: 0, twinkle: 0.9, twK: 3, shape: 'sparkle', color: '#fffbe8', core: '#ffffff', seed: 11 },
    { name: 'Glints', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 0.8, a1: 0.8, w: 520, h: 70, n: 8, s0: 2, s1: 2, cycles: 0, xcycles: 1, twinkle: 0.7, twK: 2, shape: 'twinkle', color: '#d8fbff', core: '#ffffff', seed: 23 },
  ] }),
  fxOf(THEME, 'shore_wash', 'Waves washing in', { cat: 'ambient', element: 'water', size: 'big', loop: true, dur: 4, tags: ['waves', 'foam', 'shore'], layers: [
    { name: 'Foam rings', kind: 'ripples', t0: 0, t1: 4, ease: 'linear', a0: 0.85, a1: 0.85, n: 4, s0: 60, s1: 60, w: 320, squash: 0.14, thick: 2, cycles: 2, color: '#e8fbff', core: '#ffffff', seed: 7 },
    { name: 'Lather', kind: 'emit', t0: 0, t1: 4, ease: 'linear', a0: 0.9, a1: 0.9, y: 2, n: 7, w: 300, h: 6, s0: 2.2, s1: 3.4, rise: 4, cycles: 2, fin: 0.2, fout: 0.6, shape: 'bubble', color: '#e8fbff', core: '#ffffff', seed: 9 },
    { name: 'Glints', kind: 'emit', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 280, h: 10, s0: 2.6, s1: 1.4, rise: 8, cycles: 2, shape: 'sparkle', color: '#fffbe8', core: '#ffffff', seed: 31 },
  ] }),
  fxOf(THEME, 'sea_breeze', 'Sea breeze', { cat: 'weather', element: 'wind', size: 'big', loop: true, dur: 4, tags: ['wind', 'breeze', 'petals'], layers: [
    { name: 'Breeze', kind: 'streaks', t0: 0, t1: 4, ease: 'linear', a0: 0.5, a1: 0.5, n: 7, w: 640, h: 260, len: 46, thick: 1.4, angle: 4, cycles: 2, curl: 1, color: '#f4fbff', core: '#ffffff', seed: 5 },
    { name: 'Blossom petals', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 640, h: 220, n: 10, s0: 4.6, s1: 4.6, cycles: 0, xcycles: 2, sway: 14, swayK: 2, spin: 2, shape: 'petal', colors: ['#fff4f0', '#ffd0dc', '#ffe8a8'], core: '#ffffff', seed: 17 },
  ] }),
  fxOf(THEME, 'sunbeams', 'Beach sunbeams', { cat: 'ambient', element: 'light', size: 'big', loop: true, dur: 6, tags: ['sun', 'light', 'warm'], layers: [
    { name: 'Rays', kind: 'rays', t0: 0, t1: 6, ease: 'linear', a0: 0.7, a1: 0.7, n: 4, w: 460, h: 360, s0: 44, s1: 44, angle: 68, cycles: 1, color: '#fff0b8', core: '#fffbe8', seed: 4, add: true },
    { name: 'Warm motes', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 0.8, a1: 0.8, w: 400, h: 300, n: 8, s0: 2.4, s1: 2.4, cycles: -1, xcycles: 0, wander: 8, twinkle: 0.5, twK: 2, shape: 'mote', color: '#fff2c0', core: '#fffbe8', seed: 40 },
  ] }),
  fxOf(THEME, 'tiki_embers', 'Torch embers', { cat: 'ambient', element: 'fire', size: 'hit', loop: true, dur: 3, tags: ['fire', 'night', 'torch'], layers: [
    { name: 'Warm glow', kind: 'halo', t0: 0, t1: 3, ease: 'linear', a0: 0.55, a1: 0.55, y: -6, s0: 20, s1: 20, pulse: 0.15, cycles: 3, color: '#ff9a40', core: '#ffe0a0' },
    { name: 'Embers', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, y: -8, n: 6, w: 8, h: 4, s0: 2.2, s1: 1, rise: 46, sway: 6, cycles: 2, shape: 'ember', colors: ['#ffb060', '#ffd27a'], core: '#fff6d8', seed: 12 },
  ] }),
  fxOf(THEME, 'big_splash', 'Big splash', { cat: 'impact', element: 'water', size: 'big', dur: 1.1, tags: ['splash', 'water', 'jump'], layers: [
    { name: 'Splash', kind: 'glyph', t0: 0, t1: 0.75, ease: 'pop', a0: 1, a1: 0, fadeOut: 0.3, s0: 12, s1: 32, shape: 'splash', color: '#8ee4f0', core: '#ffffff' },
    { name: 'Drops', kind: 'icons', t0: 0, t1: 1, ease: 'out', a0: 1, a1: 0.2, n: 10, s0: 4, s1: 3, spread0: 4, spread1: 42, cone: 120, aim: -90, rise: 20, fall: 50, shape: 'drop', colors: ['#8ee4f0', '#c8f4ff'], core: '#ffffff', seed: 3 },
    { name: 'Rings', kind: 'ripples', t0: 0.05, t1: 1.1, ease: 'out', a0: 0.9, a1: 0, y: 4, n: 3, s0: 8, s1: 46, w: 10, squash: 0.25, thick: 2, stagger: 0.25, color: '#c8f4ff', core: '#ffffff', seed: 2 },
    { name: 'Spray', kind: 'icons', t0: 0, t1: 0.9, ease: 'out', a0: 0.9, a1: 0, n: 8, s0: 3, s1: 2, spread0: 4, spread1: 30, cone: 160, aim: -90, rise: 14, shape: 'bubble', colors: ['#c8f4ff', '#e8fbff'], core: '#ffffff', seed: 5 },
  ] }),
  fxOf(THEME, 'starfish_find', 'Starfish find', { cat: 'pickup', element: 'water', size: 'hit', dur: 1.2, tags: ['pickup', 'shell', 'find'], layers: [
    { name: 'Ring', kind: 'ring', t0: 0, t1: 0.6, ease: 'out', a0: 0.9, a1: 0, s0: 6, s1: 26, color: '#ffd0b8', core: '#ffffff' },
    { name: 'Starfish', kind: 'glyph', t0: 0, t1: 1.2, ease: 'pop', a0: 1, a1: 1, fadeOut: 0.25, y: -6, s0: 4, s1: 11, shape: 'star', color: '#ff9a7a', core: '#fff0e0', bob: 2, bobK: 1, wobble: 10, wobK: 2 },
    { name: 'Sparkles', kind: 'icons', t0: 0.05, t1: 1, ease: 'out', a0: 1, a1: 0, n: 7, s0: 3, s1: 2, spread0: 4, spread1: 30, rise: 10, shape: 'sparkle', colors: ['#fff6d8', '#d8fbff'], core: '#ffffff', seed: 6 },
  ] }),
  fxOf(THEME, 'coconut_bonk', 'Coconut bonk', { cat: 'debuff', element: 'nature', size: 'hit', dur: 1.6, tags: ['stun', 'goofy', 'coconut'], layers: [
    { name: 'Coconut', kind: 'glyph', t0: 0, t1: 0.3, ease: 'linear', a0: 1, a1: 1, y: -70, dy: 36, tease: 'in', s0: 6, s1: 6, shape: 'orb', color: '#9a6a44', core: '#e8c8a0' },
    { name: 'Coconut bounce', kind: 'glyph', t0: 0.3, t1: 0.95, ease: 'linear', a0: 1, a1: 0, fadeOut: 0.3, y: -34, dx: 26, dy: 34, lob: 8, s0: 6, s1: 6, shape: 'orb', color: '#9a6a44', core: '#e8c8a0' },
    { name: 'Bonk', kind: 'glyph', t0: 0.28, t1: 0.8, ease: 'pop', a0: 1, a1: 0, fadeOut: 0.4, y: -34, s0: 8, s1: 20, shape: 'pow', color: '#ffd27a', core: '#fffbe8' },
    { name: 'Dizzy stars', kind: 'orbit', t0: 0.4, t1: 1.6, ease: 'linear', a0: 1, a1: 1, fadeOut: 0.2, y: -24, n: 3, s0: 4, s1: 4, spread1: 14, squash: 0.35, spin: 2, shape: 'star', colors: ['#ffe08a', '#ffd0dc', '#d8fbff'], core: '#ffffff' },
  ] }),
];
export const PICKS = {
  props: [
    ['palm', 3], ['palm', 1], ['palm', 4], ['palm', 6],
    ['dune_grass', 10, ['autumn']], ['dune_grass', 1, ['autumn']], ['dune_grass', 2, ['autumn']],
    ['coconuts', 1], ['coconuts', 3],
    ['shells', 2], ['shells', 1], ['shells', 6],
    ['rock_pool', 1], ['rock_pool', 8],
    ['driftwood', 2], ['driftwood', 4], ['driftwood', 1], ['message_bottle', 1],
    ['parasol', 2, ['winter']], ['parasol', 3, ['winter']], ['parasol', 5, ['winter']], ['parasol', 1],
    ['deck_chair', 1], ['deck_chair', 4], ['deck_chair', 7], ['hammock', 1], ['beach_shower', 1],
    ['sandcastle', 3], ['sandcastle', 2], ['sandcastle', 1],
    ['bucket', 2], ['bucket', 3], ['bucket', 1],
    ['surfboards', 1], ['surfboards', 2], ['surfboards', 3],
    ['floatie', 10], ['floatie', 3], ['floatie', 1],
    ['towel', 1], ['towel', 4], ['towel', 3],
    ['cool_box', 1], ['cool_box', 2], ['sand_windmill', 1],
    ['surf_shack', 3, ['night']], ['surf_shack', 1, ['night']], ['beach_hut', 1, ['night']], ['ice_cream_cart', 1, ['night']],
    ['lifeguard_tower', 1, ['night']],
    ['tiki_torch', 3, ['night']], ['tiki_torch', 1, ['night']], ['shell_chimes', 1],
    ['beach_sign', 4], ['beach_sign', 7], ['beach_sign', 1],
    ['outrigger', 1],
  ],
  backgrounds: [['turquoise_bay', 1], ['palm_cove', 1], ['dune_beach', 1]],
};
