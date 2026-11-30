// Fossil badlands (docs/library.md, pack 2 "Dry, hot and high"): sun-baked, cute old bones. The theme's generators:
// its prop families (each `draft(seed, { season, time })` a whole library prop, pure and seeded, never
// Math.random), its background sets and its effects; drawn with the pack's kit (../desert/kit.js, scenery.js).
// The bones are cute and clean: rib arches, vertebra bridges, cartoon femurs, a claw, a tooth, footprints, spiral
// ammonites and a nest of eggs (never a skull's eye-holes); and the dig site of now, with its grid pits, sifting
// screen, field tent, plaster jackets, display stand and a giant magnifying glass.
import { family, wobble, strata, shadeSide, rect, rrect, arc, sym, tube, smoothLine, sagLine, turn, flame, glowAt, LIT, rock, pot, barrel, crate, sack, post, hangLantern, tuft, cushion, starPts, arrowPts, wheel, lumpPts, unionPts, leafPts, DEG } from '../desert/kit.js';
import { VIEW, layerBench, lineOf, bodyUnder, cloudBand, mesaLayer, hillLayer, alongTop, bgSet, bgFamily, fxOf } from '../desert/scenery.js';
import { flower, seeded } from '../../../render/roompieces/nature.js';

export const THEME = 'fossil_badlands';
export const PALETTE = {
  fossil_badlands_bone: ['#faf9f5', '#f0ebdb', '#e6d5b3', '#c8996f', '#7c4f3c'],
  fossil_badlands_clay: ['#f4f1e6', '#e5d5b8', '#d7ad7a', '#ba6f40', '#693c30'],
  fossil_badlands_ochre: ['#e5dcc6', '#d5b78a', '#c88a4a', '#8c4f30', '#3e221c'],
  fossil_badlands_rust: ['#e7cfcc', '#d39493', '#c45660', '#8d364d', '#42212f'],
  fossil_badlands_sage: ['#dee4d7', '#b6c9a6', '#88b072', '#56804b', '#2b402b'],
  fossil_badlands_wood: ['#dcd7cf', '#bfb1a0', '#a3866f', '#71554b', '#352725'],
  fossil_badlands_sky: ['#e4f3f6', '#b2dbec', '#6db6e3', '#2f74cb', '#283c71'],
  fossil_badlands_canvas: ['#c1d6de', '#89b2ca', '#4e86b8', '#354e7a', '#1d2135'],
  fossil_badlands_deep: ['#c5a9c6', '#a676ac', '#7c4d89', '#432f50', '#282131'],
};
const BONE = 'fossil_badlands_bone';
const CLAY = 'fossil_badlands_clay';
const OCHRE = 'fossil_badlands_ochre';
const RUST = 'fossil_badlands_rust';
const SAGE = 'fossil_badlands_sage';
const WOOD = 'fossil_badlands_wood';
const SKY = 'fossil_badlands_sky';
const CANVAS = 'fossil_badlands_canvas';
const DEEP = 'fossil_badlands_deep';
const F = (id, name, cat, tags, draw, base = {}) => family(THEME, id, name, cat, tags, draw, { main: base.main ?? BONE, accent: base.accent ?? CLAY, ...base });

function clayMound(add, r, x, w, h = 3.5, name = 'Sun-baked clay') {
  const pts = [[x - w / 2, 0.6]];
  for (let i = 1; i < 6; i++) pts.push([x - w / 2 + (i / 6) * w, -h * Math.sin((i / 6) * Math.PI) * r.range(0.8, 1.15)]);
  pts.push([x + w / 2, 0.6]);
  return add({ name, type: 'path', pts, sharp: [0, pts.length - 1], ramp: CLAY, tone: 1.6, shade: 0.45, rim: 0.5 });
}
const sageTuft = (add, r, x, y = 0, h = 9) => tuft(add, r, { x, y, h, n: 5, ramp: SAGE, tone: 1.4, spread: 40, w: 1.3 });
// A cartoon bone from a to b: a shaft and two round knobs at each end (one soft outline).
export function bonePts(a, b, R) {
  const [ax, ay] = a;
  const [bx, by] = b;
  const L = Math.hypot(bx - ax, by - ay) || 1;
  const ux = (bx - ax) / L;
  const uy = (by - ay) / L;
  const nx = -uy;
  const ny = ux;
  const circles = [];
  const steps = Math.max(3, Math.round(L / (R * 0.8)));
  for (let i = 0; i <= steps; i++) circles.push({ x: ax + ux * L * (i / steps), y: ay + uy * L * (i / steps), r: R * 0.62 });
  for (const [px, py] of [[ax, ay], [bx, by]]) for (const s of [-1, 1]) circles.push({ x: px + nx * R * 0.72 * s, y: py + ny * R * 0.72 * s, r: R });
  return unionPts(circles, 64);
}
function bone(add, r, a, b, R, { tone = 0.9, name = 'Bone', cast = 0, cracks = 1 } = {}) {
  const s = add({ name, type: 'path', pts: bonePts(a, b, R), ramp: BONE, tone, shade: 0.6, rim: 0.55, gloss: 0.15, cast });
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  add({ name: 'Bone shine', type: 'line', pts: [[a[0] + (mid[0] - a[0]) * 0.4, a[1] + (mid[1] - a[1]) * 0.4 - R * 0.25], [b[0] - (b[0] - mid[0]) * 0.4, b[1] - (b[1] - mid[1]) * 0.4 - R * 0.25]], color: 'rgba(255,255,250,0.55)', w: Math.max(1, R * 0.28), taper: true, clip: s.id });
  for (let k = 0; k < cracks; k++) {
    const t = r.range(0.3, 0.7);
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    add({ name: 'Hairline crack', type: 'line', pts: [[cx, cy - R * 0.5], [cx + r.range(-1, 1), cy], [cx + r.range(-1, 1), cy + R * 0.45]], ramp: BONE, tone: 3, w: 0.8, taper: true, clip: s.id });
  }
  return s;
}

// ---------- the bones ----------
const ribArch = F('rib_arch', 'Rib arch', 'Special', ['bones', 'fossil', 'arch', 'big'], ({ r, add }) => {
  const W = r.range(84, 104);
  const H = r.range(58, 72);
  const n = r.pick([3, 4]);
  // (a spine along the ground behind, ribs rising and curving over)
  bone(add, r, [-W / 2 - 4, -5], [W / 2 + 4, -7], 3.6, { tone: 1.4, name: 'Backbone', cracks: 0 });
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const x0 = -W * 0.36 + t * W * 0.72;
    const h = H * (0.75 + 0.25 * Math.sin(Math.PI * t)) * r.range(0.94, 1.04);
    const lean = (t - 0.5) * 10;
    const line = smoothLine([[x0 - 14, 0], [x0 - 12, -h * 0.55], [x0 + lean, -h], [x0 + 12, -h * 0.55], [x0 + 15, -2]], 4);
    const rib = add({ name: 'Rib', type: 'path', pts: tube(line, 3.4, 2.4, { round0: true, round1: true }), ramp: BONE, tone: 0.95 + (i % 2) * 0.15, shade: 0.6, rim: 0.55, gloss: 0.1, cast: 0.35 });
    add({ name: 'Rib shine', type: 'line', pts: line.slice(2, -3).map(([x, y]) => [x - 1, y - 0.8]), color: 'rgba(255,255,250,0.5)', w: 1.2, taper: true, clip: rib.id });
  }
  for (const x of [-W * 0.45, W * 0.12, W * 0.46]) clayMound(add, r, x, 26, 5);
  sageTuft(add, r, -W * 0.25, 0, 10);
  flower(add, W * 0.3, -6, 2.6, 5, RUST, r, 'butter');
  return { contact: { w: W + 10, a: 0.28 }, hint: 'great old ribs rising from the clay in an arch to walk under' };
}, { main: BONE, accent: CLAY });

const spineBridge = F('spine_bridge', 'Spine bridge', 'Bridges', ['bones', 'bridge', 'platform', 'fossil'], ({ r, add }) => {
  const W = r.range(90, 110);
  const sag = r.range(-10, -4);
  for (const sx of [-1, 1]) add({ name: 'Gully side', type: 'path', pts: [[sx * W * 0.34, 0.6], [sx * W * 0.38, -14], [sx * W * 0.6, -16], [sx * W * 0.64, 0.6]], ramp: CLAY, tone: 1.6, shade: 0.5, rim: 0.5, texture: 'stripes' });
  const pts = sagLine([-W / 2 + 6, -18], [W / 2 - 6, -18], sag, 10);
  const ids = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    const v = add({ name: 'Vertebra', type: 'path', pts: unionPts([{ x, y, r: 4.6 }, { x: x - 3.2, y: y - 3, r: 2.6 }, { x: x + 3.2, y: y - 3, r: 2.6 }, { x, y: y - 6.5, r: 2.4 }], 28), ramp: BONE, tone: 0.9 + (i % 2) * 0.15, shade: 0.55, rim: 0.55, cast: i ? 0.3 : 0 });
    ids.push(v.id);
  }
  for (const sx of [-1, 1]) bone(add, r, [sx * (W / 2 - 4), -16], [sx * (W / 2 + 10), -4], 2.6, { tone: 1.1, name: 'Leg bone', cracks: 0 });
  return { contact: { w: W + 10, a: 0.22 }, moves: { kind: 'rope', parts: ids, sag: Math.abs(sag), walkable: true }, hint: 'a long fossil spine spanning a gully, its vertebrae a bumpy bridge' };
}, { main: BONE, accent: CLAY });

const femur = F('big_bone', 'Big bone', 'Special', ['bones', 'fossil', 'goofy'], ({ r, add }) => {
  const kind = r.pick(['lying', 'standing', 'pair']);
  if (kind === 'lying') {
    clayMound(add, r, 0, 76, 6);
    bone(add, r, [-30, -9], [30, -13], r.range(7, 8.5), { tone: 0.9, cracks: 2 });
    clayMound(add, r, 20, 30, 7, 'Clay over the end');
  } else if (kind === 'standing') {
    bone(add, r, [r.range(-3, 3), -4], [r.range(-6, 6), -52], r.range(6.5, 7.5), { tone: 0.95, cracks: 2 });
    clayMound(add, r, 0, 42, 8, 'Clay round its foot');
    sageTuft(add, r, 18, 0, 10);
  } else {
    bone(add, r, [-26, -6], [10, -22], 5.4, { tone: 1, cracks: 1 });
    bone(add, r, [-6, -4], [28, -8], 5, { tone: 0.85, cast: 0.4, cracks: 1 });
    clayMound(add, r, 0, 70, 5);
  }
  rock(add, r, { x: -34, w: 10, h: 6, ramp: CLAY, tone: 1.5, bands: 0, cracks: 0, top: false });
  return { contact: { w: 70, a: 0.28 }, name: { lying: 'Big bone', standing: 'Standing bone', pair: 'Crossed bones' }[kind], hint: 'a huge cartoon bone in the clay' };
}, { main: BONE, accent: CLAY });

const clawTooth = F('claw_tooth', 'Giant claw', 'Special', ['bones', 'fossil', 'tall'], ({ r, add }) => {
  const kind = r.pick(['claw', 'tooth', 'claw']);
  if (kind === 'claw') {
    const H = r.range(44, 56);
    const line = smoothLine([[-4, 0], [-6, -H * 0.4], [0, -H * 0.8], [12, -H], [20, -H * 0.94]], 4);
    const widths = line.map((_, i) => 8 * (1 - i / (line.length - 1)) + 1.2);
    const c = add({ name: 'Claw', type: 'path', pts: tube(line, 8, 1.2, { round0: false, widths }), ramp: BONE, tone: 1.1, shade: 0.6, rim: 0.55, gloss: 0.2 });
    add({ name: 'Claw shine', type: 'line', pts: line.slice(2, -4).map(([x, y]) => [x - 2.4, y]), color: 'rgba(255,255,250,0.5)', w: 1.6, taper: true, clip: c.id });
    for (const y of [-H * 0.2, -H * 0.36]) add({ name: 'Growth ring', type: 'line', pts: [[-12, y], [6, y - 2]], ramp: BONE, tone: 2.2, w: 0.8, clip: c.id, alpha: 0.7 });
  } else {
    const H = r.range(38, 46);
    const { pts, sharp } = sym([[0, -H], [-5, -H * 0.7], [-10, -H * 0.3], [-11, 0], [0, 0]], 0, [3]);
    const t = add({ name: 'Tooth', type: 'path', pts, sharp, ramp: BONE, tone: 0.85, shade: 0.55, rim: 0.6, gloss: 0.35 });
    add({ name: 'Enamel', type: 'path', pts: [[-6, -H * 0.62], [0, -H], [5, -H * 0.62], [0, -H * 0.5]], ramp: BONE, tone: 0.3, shade: 0.2, outline: false, clip: t.id, alpha: 0.7 });
    add({ name: 'Serration', type: 'line', soft: false, pts: [[5.6, -H * 0.62], [7.4, -H * 0.5], [6.4, -H * 0.44], [8.4, -H * 0.32], [7.4, -H * 0.26], [9.6, -H * 0.12]], ramp: BONE, tone: 1.8, w: 0.8 });
  }
  clayMound(add, r, 0, 42, 7, 'Clay at its root');
  rock(add, r, { x: 22, w: 11, h: 7, ramp: OCHRE, tone: 1.5, bands: 0, cracks: 0, top: false });
  sageTuft(add, r, -20, 0, 9);
  return { contact: { w: 46, a: 0.28 }, name: kind === 'claw' ? 'Giant claw' : 'Giant tooth', hint: kind === 'claw' ? 'a giant fossil claw curling out of the clay' : 'a huge fossil tooth sticking up from the ground' };
}, { main: BONE, accent: CLAY });

const footprints = F('footprints', 'Dino footprints', 'Ground', ['ground', 'fossil', 'tracks', 'platform'], ({ r, add }) => {
  const W = r.range(84, 104);
  const slab = add({ name: 'Rock slab', type: 'path', pts: wobble(r, [[-W / 2, 0.5], [-W / 2 + 3, -8], [-W * 0.1, -10], [W * 0.3, -9], [W / 2 - 2, -7], [W / 2, 0.5]], 0.6), sharp: [0, 5], ramp: OCHRE, tone: 1.4, shade: 0.5, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  add({ name: 'Slab top', type: 'path', pts: [[-W / 2 + 4, -7.6], [-W * 0.1, -9.6], [W * 0.3, -8.6], [W / 2 - 3, -6.6], [W / 2 - 4, -4.6], [-W / 2 + 5, -5]], ramp: OCHRE, tone: 0.9, shade: 0.2, outline: false, clip: slab.id });
  const n = r.int(3, 4);
  for (let i = 0; i < n; i++) {
    const x = -W * 0.32 + i * (W * 0.64) / (n - 1);
    const y = -6.2 + (i % 2) * 0.8;
    const toes = [];
    for (const a of [-130, -90, -50]) toes.push({ x: x + Math.cos(a * DEG) * 3.6, y: y + Math.sin(a * DEG) * 1.6, r: 1.1 });
    add({ name: 'Footprint', type: 'path', pts: unionPts([{ x, y: y + 0.4, r: 1.8 }, ...toes.map((t) => ({ ...t, x: (t.x + x) / 2, y: (t.y + y) / 2 })), ...toes], 24), ramp: OCHRE, tone: 2.3, shade: 0.3, outline: false, clip: slab.id });
  }
  sageTuft(add, r, W / 2 + 4, 0, 9);
  sageTuft(add, r, -W / 2 - 3, 0, 8);
  return { contact: { w: W, a: 0.2 }, hint: 'a flat slab of rock with a trail of three-toed dino footprints' };
}, { main: OCHRE, accent: SAGE });

const ammonite = F('ammonite', 'Ammonite', 'Rocks and formations', ['fossil', 'shell', 'spiral', 'rock'], ({ r, add }) => {
  const kind = r.pick(['in rock', 'big', 'in rock']);
  const R = kind === 'big' ? r.range(18, 22) : r.range(11, 14);
  let clip = null;
  if (kind === 'in rock') {
    const s = rock(add, r, { w: R * 3.4, h: R * 2.5, ramp: OCHRE, tone: 1.5, bands: 2, cracks: 1, wob: 0.1, name: 'Rock' });
    clip = s.id;
  }
  const cy = kind === 'big' ? -R - 1 : -R * 1.25;
  const shell = add({ name: 'Ammonite', type: 'ellipse', e: { cx: 0, cy, rx: R, ry: R }, ramp: CLAY, tone: 1.2, shade: 0.55, rim: 0.55, gloss: 0.3, ...(clip ? { clip } : {}), cast: clip ? 0 : 0.3 });
  const spiral = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const a = t * Math.PI * 4.4;
    const rr = R * (0.92 - t * 0.78);
    spiral.push([Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  add({ name: 'Spiral', type: 'line', pts: spiral, ramp: CLAY, tone: 2.4, w: 1.3, clip: shell.id });
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    add({ name: 'Rib', type: 'line', pts: [[Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.55], [Math.cos(a) * R * 0.95, cy + Math.sin(a) * R * 0.95]], ramp: CLAY, tone: 1.9, w: 0.8, clip: shell.id, alpha: 0.7 });
  }
  add({ name: 'Pearly sheen', type: 'ellipse', e: { cx: -R * 0.3, cy: cy - R * 0.35, rx: R * 0.4, ry: R * 0.22, a: -30 }, ramp: SKY, tone: 0.5, flat: true, outline: false, clip: shell.id, alpha: 0.4 });
  if (kind === 'big') clayMound(add, r, 0, R * 2.8, 5);
  return { contact: { w: R * 3.4, a: 0.28 }, name: kind === 'big' ? 'Giant ammonite' : 'Ammonite in rock', hint: 'a spiral ammonite shell, pearly in the sun' };
}, { main: CLAY, accent: OCHRE });

const eggNest = F('egg_nest', 'Fossil eggs', 'Special', ['fossil', 'eggs', 'nest', 'cute'], ({ r, add }) => {
  const W = r.range(40, 50);
  add({ name: 'Nest of stone', type: 'path', pts: [[-W / 2, 0], [-W / 2 - 2, -6], [-W * 0.3, -9], [W * 0.3, -9], [W / 2 + 2, -6], [W / 2, 0]], ramp: OCHRE, tone: 1.6, shade: 0.5, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  const n = r.pick([3, 4, 5]);
  const cols = [BONE, CLAY, RUST];
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * (W / (n + 0.5));
    const tall = r.range(9, 12);
    const e = add({ name: 'Fossil egg', type: 'ellipse', e: { cx: x, cy: -9 - tall * 0.5 + (i % 2) * 1.5, rx: tall * 0.6, ry: tall * 0.75, a: r.range(-12, 12) }, ramp: cols[i % 3], tone: 0.8 + (i % 2) * 0.2, shade: 0.55, rim: 0.55, gloss: 0.3, cast: 0.3 });
    add({ name: 'Crackle', type: 'line', soft: false, pts: [[x - 2, -13], [x, -11], [x + 1.4, -14], [x + 3, -12]], ramp: cols[i % 3], tone: 2.4, w: 0.7, clip: e.id });
  }
  add({ name: 'Nest rim', type: 'path', pts: [[-W / 2 - 2, -6], [-W * 0.3, -3], [0, -2], [W * 0.3, -3], [W / 2 + 2, -6], [W / 2 + 1, -1], [-W / 2 - 1, -1]], ramp: OCHRE, tone: 1.3, shade: 0.45, rim: 0.5, cast: 0.4 });
  sageTuft(add, r, W / 2 + 6, 0, 9);
  return { contact: { w: W + 6, a: 0.28 }, hint: 'a nest of round fossil eggs in a ring of stone' };
}, { main: OCHRE, accent: BONE });

const tailCurl = F('tail_curl', 'Fossil tail', 'Ground', ['bones', 'fossil', 'ground'], ({ r, add }) => {
  const n = r.int(9, 12);
  const R0 = r.range(5, 6);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = Math.PI * (0.1 + t * 1.25);
    const rr = 34 * (1 - t * 0.55);
    pts.push([-Math.cos(a) * rr, -Math.sin(a) * rr * 0.32 - 3]);
  }
  clayMound(add, r, 0, 86, 4);
  pts.forEach(([x, y], i) => {
    const R = R0 * (1 - (i / n) * 0.6);
    add({ name: 'Tail bone', type: 'path', pts: unionPts([{ x, y, r: R * 0.8 }, { x: x - R * 0.7, y: y - R * 0.3, r: R * 0.45 }, { x: x + R * 0.7, y: y - R * 0.3, r: R * 0.45 }, { x, y: y - R * 0.9, r: R * 0.4 }], 22), ramp: BONE, tone: 0.9 + (i % 2) * 0.12, shade: 0.55, rim: 0.55, cast: i ? 0.25 : 0 });
  });
  clayMound(add, r, -36, 22, 4.4, 'Clay over its end');
  sageTuft(add, r, 34, 0, 9);
  return { contact: { w: 86, a: 0.18 }, hint: 'a curling fossil tail, bone by bone, half out of the clay' };
}, { main: BONE, accent: CLAY });

// ---------- the land ----------
const badMound = F('clay_hill', 'Banded clay hill', 'Rocks and formations', ['rock', 'clay', 'badlands', 'layered'], ({ r, add }) => {
  const W = r.range(70, 90);
  const H = r.range(30, 42);
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const bump = Math.sin(Math.PI * t) ** 0.8 + 0.12 * Math.sin(t * 19 + r.range(0, 3));
    pts.push([-W / 2 + t * W, -H * Math.max(0, bump)]);
  }
  const hill = add({ name: 'Clay hill', type: 'path', pts: [[-W / 2, 0.6], ...pts.slice(1, -1), [W / 2, 0.6]], ramp: CLAY, tone: 1.6, shade: 0.6, rim: 0.5 });
  const cols = [RUST, BONE, OCHRE, DEEP];
  for (let k = 0; k < 5; k++) {
    const y = -H * (0.08 + k * 0.17) + r.range(-1.5, 1.5);
    const th = r.range(2.4, 4.6);
    add({ name: 'Clay band', type: 'path', pts: lineOf((x) => y + Math.sin(x * 0.12 + k) * 1.2, W + 10, 8).map(([x, yy]) => [x - W / 2 - 5, yy]).concat(lineOf((x) => y + th + Math.sin(x * 0.12 + k + 0.8) * 1.2, W + 10, 8).map(([x, yy]) => [x - W / 2 - 5, yy]).reverse()), ramp: cols[(k + r.int(0, 3)) % 4], tone: 1.3, shade: 0.3, outline: false, clip: hill.id, alpha: 0.75 });
  }
  for (let i = 0; i < 4; i++) {
    const x = -W * 0.35 + i * W * 0.23;
    add({ name: 'Rill', type: 'line', pts: [[x, -H * 0.85], [x + r.range(-2, 2), -H * 0.45], [x + r.range(-3, 3), -1]], ramp: CLAY, tone: 2.6, w: 0.9, taper: true, clip: hill.id });
  }
  shadeSide(add, hill.id, { cx: W * 0.35, cy: -H * 0.4, rx: W * 0.25, ry: H * 0.8, ramp: CLAY, tone: 2.8, alpha: 0.4 });
  if (r.chance(0.6)) bone(add, r, [W * 0.1, -H * 0.45], [W * 0.26, -H * 0.38], 2.6, { tone: 0.8, name: 'Bone peeking out', cracks: 0 });
  sageTuft(add, r, -W / 2 - 2, 0, 9);
  return { contact: { w: W, a: 0.28 }, hint: 'a rounded badlands hill striped in rose, cream and ochre clay; a bone peeks out' };
}, { main: CLAY, accent: RUST });

const clayPillar = F('clay_pillar', 'Clay pillar', 'Rocks and formations', ['rock', 'clay', 'hoodoo', 'tall'], ({ r, add }) => {
  const n = r.pick([1, 2]);
  const xs = n === 1 ? [0] : [-10, 12];
  xs.forEach((x, i) => {
    const H = (i ? 44 : 62) * r.range(0.9, 1.1);
    const w = i ? 12 : 16;
    const col = add({ name: 'Pillar', type: 'path', pts: wobble(r, [[x - w, 0], [x - w * 0.55, -H * 0.4], [x - w * 0.45, -H * 0.85], [x - w * 0.2, -H], [x + w * 0.25, -H - 1], [x + w * 0.5, -H * 0.8], [x + w * 0.6, -H * 0.35], [x + w, 0]], 0.6), sharp: [0, 7], ramp: CLAY, tone: 1.6, shade: 0.6, rim: 0.5 });
    strata(add, r, col.id, { x0: x - w - 2, x1: x + w + 2, y0: -H, y1: -2, n: 5, ramp: RUST, ramp2: BONE, tone: 1.3, wave: 1 });
    add({ name: 'Cap stone', type: 'path', pts: lumpPts(r, x, -H - 3, w * 0.7, 4.4, 0.1, 12), ramp: OCHRE, tone: 1.5, shade: 0.55, rim: 0.5, cast: 0.5 });
    shadeSide(add, col.id, { cx: x + w * 0.6, cy: -H * 0.45, rx: w * 0.5, ry: H * 0.6, ramp: CLAY, tone: 2.8, alpha: 0.4 });
  });
  clayMound(add, r, 0, 50, 5);
  sageTuft(add, r, 26, 0, 9);
  return { contact: { w: 48, a: 0.3 }, name: n === 1 ? 'Clay pillar' : 'Clay pillars', hint: 'a striped clay pillar wearing a little stone cap' };
}, { main: CLAY, accent: RUST });

const sagebrush = F('sage_bush', 'Sage bush', 'Plants and trees', ['plant', 'bush'], ({ r, rv, add, season }) => {
  const n = r.pick([2, 3]);
  const xs = n === 2 ? [-9, 11] : [-15, 2, 17];
  const ids = [];
  xs.forEach((x, i) => {
    const R = [13, 10, 8][i] * r.range(0.9, 1.1);
    for (let k = 0; k < 3; k++) add({ name: 'Twig', type: 'line', pts: [[x + (k - 1) * 2.4, 0], [x + (k - 1) * 4, -R * 0.6]], ramp: WOOD, tone: 2, w: 1.1 });
    const lobes = Array.from({ length: 5 }, (_, k) => ({ x: x + (k - 2) * R * 0.38, y: -R * (0.9 + (k % 2 ? 0.25 : 0)), r: R * r.range(0.45, 0.6) }));
    const b = add({ name: 'Sage', type: 'path', pts: unionPts(lobes, 36, -R * 0.35), ramp: SAGE, tone: 1.1, shade: 0.55, rim: 0.5, texture: 'leaves', seed: r.int(1, 99) });
    ids.push(b.id);
    if (season === 'spring') for (let k = 0; k < 3; k++) flower(add, x + (k - 1) * R * 0.5, -R * 1.3 - (k % 2) * 2, 2.2, 5, k % 2 ? RUST : 'butter', rv, 'cream');
  });
  clayMound(add, r, 0, n * 22 + 10, 3);
  return { contact: { w: n * 22 + 8, a: 0.26 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.7 }, hint: 'silvery sage bushes; little flowers in spring', tags: season === 'spring' ? ['flowers'] : [] };
}, { seasons: ['spring'], main: SAGE, accent: WOOD });

const wildflowers = F('badland_flowers', 'Badland flowers', 'Plants and trees', ['plant', 'flowers'], ({ r, rv, add, season }) => {
  const n = r.int(5, 7);
  const ids = [];
  const full = season === 'spring';
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * r.range(5.5, 7);
    const h = r.range(10, 18);
    const st = add({ name: 'Stem', type: 'line', pts: [[x, 0], [x + r.range(-2, 2), -h]], ramp: SAGE, tone: 1.8, w: 1.1 });
    ids.push(st.id);
    if (full || i % 2 === 0) flower(add, st.pts[1][0], st.pts[1][1], full ? 3.2 : 2.4, 5, r.pick([RUST, 'butter', DEEP]), rv, 'cream');
    add({ name: 'Leaf', type: 'path', pts: leafPts(x, -2, r.range(5, 7), 1.6, -90 + (i % 2 ? 45 : -45), 0.3), ramp: SAGE, tone: 1.3, shade: 0.4, rim: 0.4 });
  }
  clayMound(add, r, 0, n * 7 + 8, 2.6);
  return { contact: { w: n * 7 + 8, a: 0.2 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.35 }, hint: 'little wildflowers on the clay; a carpet of them in spring', tags: full ? ['flowers'] : [] };
}, { seasons: ['spring'], main: SAGE, accent: RUST });

// ---------- the dig site ----------
const digPit = F('dig_pit', 'Dig pit', 'Ground', ['dig', 'science', 'ground', 'modern'], ({ r, add }) => {
  const W = r.range(80, 96);
  const pit = add({ name: 'Pit', type: 'path', soft: false, pts: [[-W / 2, -2], [-W / 2 + 6, 6], [W / 2 - 6, 6], [W / 2, -2]], ramp: CLAY, tone: 2.1, shade: 0.4, rim: 0.3 });
  add({ name: 'Pit floor', type: 'path', soft: false, pts: rect(-W / 2 + 8, 2, W / 2 - 8, 6), ramp: CLAY, tone: 1.7, shade: 0.3, outline: false, clip: pit.id });
  bone(add, r, [-W * 0.22, 1], [W * 0.12, -1], 3.2, { tone: 0.9, name: 'Half-dug bone', cracks: 1 });
  add({ name: 'Rib', type: 'path', pts: tube(smoothLine([[W * 0.2, 3], [W * 0.26, -4], [W * 0.32, 2]], 3), 1.8, 1.6), ramp: BONE, tone: 1, shade: 0.5, rim: 0.5 });
  for (const sx of [-1, 1]) add({ name: 'Spoil heap', type: 'path', pts: lumpPts(r, sx * (W / 2 + 8), -4, 12, 6, 0.12, 12, 0.6), ramp: CLAY, tone: 1.5, shade: 0.5, rim: 0.5 });
  const stakes = [-W / 2 + 2, -W / 6, W / 6, W / 2 - 2];
  for (const x of stakes) add({ name: 'Stake', type: 'path', soft: false, pts: rect(x - 1.2, -12, x + 1.2, 0.5), ramp: WOOD, tone: 1.4, shade: 0.4 });
  add({ name: 'Grid string', type: 'line', pts: [[stakes[0], -10], [stakes[3], -10]], ramp: RUST, tone: 1.1, w: 0.8 });
  for (const x of stakes) add({ name: 'Grid tag', type: 'path', soft: false, pts: rect(x + 1.2, -11.6, x + 5, -8.6), ramp: 'butter', tone: 0.8, shade: 0.3, outline: false });
  add({ name: 'Trowel', type: 'path', pts: [[W * 0.36, -2], [W * 0.42, -6], [W * 0.46, -2.4]], ramp: 'iron', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.4 });
  add({ name: 'Trowel handle', type: 'line', pts: [[W * 0.42, -6], [W * 0.44, -11]], ramp: WOOD, tone: 1.4, w: 1.6 });
  add({ name: 'Brush', type: 'path', soft: false, pts: rrect(-W * 0.44, -5, -W * 0.36, -2, 1), ramp: RUST, tone: 1.1, shade: 0.4, rim: 0.4 });
  return { contact: { w: W + 20, a: 0.2 }, hint: 'a gridded dig pit with a half-uncovered bone, a trowel and a brush' };
}, { main: CLAY, accent: BONE });

const sieve = F('sieve', 'Sifting screen', 'Special', ['dig', 'science', 'tool'], ({ r, add }) => {
  for (const [x0, x1] of [[-16, -12], [16, 12], [-10, -14], [10, 14]]) add({ name: 'Leg', type: 'line', pts: [[x0, 0], [x1, -22]], ramp: WOOD, tone: 1.5, w: 1.6 });
  const frame = add({ name: 'Screen frame', type: 'path', soft: false, pts: turn(rrect(-22, -30, 22, -22, 1.5), -8, 0, -26), ramp: WOOD, tone: 1.1, shade: 0.45, rim: 0.5, texture: 'grain' });
  add({ name: 'Mesh', type: 'path', soft: false, pts: turn(rect(-19, -28.6, 19, -23.4), -8, 0, -26), ramp: 'iron', tone: 1.4, shade: 0.3, outline: false, texture: 'weave', clip: frame.id });
  add({ name: 'Dirt on the mesh', type: 'path', pts: turn(lumpPts(r, -4, -29, 10, 2.4, 0.12, 10), -8, 0, -26), ramp: CLAY, tone: 1.6, shade: 0.4, rim: 0.4 });
  add({ name: 'Tiny fossil', type: 'path', soft: false, pts: turn(rrect(8, -31, 13, -28.4, 1), -8, 0, -26), ramp: BONE, tone: 0.7, shade: 0.3, rim: 0.5, gloss: 0.3 });
  add({ name: 'Dirt pile', type: 'path', pts: lumpPts(r, 2, -2.6, 14, 3.6, 0.12, 12, 0.6), ramp: CLAY, tone: 1.5, shade: 0.45, rim: 0.5 });
  const bk = barrel(add, r, { x: 26, h: 12, w: 0.95, ramp: CANVAS, hoop: 'iron', staves: 3, tone: 1.2, name: 'Bucket' });
  add({ name: 'Bucket handle', type: 'line', pts: arc(26, bk.top, 5.4, 3.4, 180, 360, 8), ramp: 'iron', tone: 1.5, w: 0.9 });
  return { contact: { w: 56, a: 0.28 }, moves: { kind: 'bob', amp: 1.2, period: 0.3, at: 'shake' }, hint: 'a sifting screen on legs, a tiny fossil caught in the mesh' };
}, { main: WOOD, accent: 'iron' });

const fieldTent = F('field_tent', 'Field tent', 'Tents and huts', ['tent', 'camp', 'science', 'modern'], ({ r, add, night }) => {
  const W = r.range(76, 90);
  const H = r.range(40, 46);
  for (const sx of [-1, 1]) add({ name: 'Pole', type: 'path', soft: false, pts: rect(sx * (W / 2 - 3) - 1.5, -H, sx * (W / 2 - 3) + 1.5, 0), ramp: 'iron', tone: 1.4, shade: 0.4, rim: 0.4 });
  const canopy = add({ name: 'Canopy', type: 'path', pts: [[-W / 2 - 6, -H + 6], [-W / 2 + 4, -H - 6], [W / 2 - 4, -H - 6], [W / 2 + 6, -H + 6], [W / 2 - 2, -H + 8], [0, -H + 4], [-W / 2 + 2, -H + 8]], sharp: [0, 3], ramp: CANVAS, tone: 1.3, shade: 0.55, rim: 0.5, texture: 'folds', seed: r.int(1, 99), cast: 0.45 });
  void canopy;
  add({ name: 'Table', type: 'path', soft: false, pts: rect(-W * 0.32, -18, W * 0.28, -15), ramp: WOOD, tone: 1.1, shade: 0.4, rim: 0.5, cast: 0.3 });
  for (const x of [-W * 0.28, W * 0.24]) add({ name: 'Table leg', type: 'line', pts: [[x, -15], [x, 0]], ramp: 'iron', tone: 1.5, w: 1.4 });
  bone(add, r, [-W * 0.22, -22], [-W * 0.02, -21], 2.6, { tone: 0.8, name: 'Bone on the table', cracks: 0 });
  add({ name: 'Notebook', type: 'path', soft: false, pts: turn(rect(W * 0.05, -21, W * 0.16, -18), -6, W * 0.1, -19), ramp: 'butter', tone: 0.9, shade: 0.3, rim: 0.4 });
  add({ name: 'Microscope', type: 'path', pts: [[W * 0.2, -18], [W * 0.2, -22], [W * 0.18, -28], [W * 0.22, -30], [W * 0.25, -24], [W * 0.26, -18]], sharp: [0, 5], ramp: 'iron', tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.3 });
  const L = hangLantern(add, r, { x: W * 0.32, y: -H + 6, h: 10, w: 7, metal: 'iron', glass: 'cream', night, chain: 2, dome: false });
  for (const sx of [-1, 1]) add({ name: 'Guy rope', type: 'line', pts: [[sx * (W / 2 + 5), -H + 6], [sx * (W / 2 + 14), 0]], ramp: WOOD, tone: 2, w: 0.8 });
  crate(add, r, { x: -W / 2 - 6, w: 16, h: 12, ramp: WOOD, planks: 2, battens: false, tone: 1.2 });
  return { glow: night ? [L.glow, glowAt(0, -20, 70, '#ffe6b0', 0.3)] : undefined, moves: { kind: 'cloth', parts: [canopy.id], pin: 'poles', amount: 0.2 }, contact: { w: W + 24, a: 0.3 }, hint: "a scientist's canvas shade with a work table, a bone, a notebook and a microscope; a lantern lit at night" };
}, { times: ['night'], main: CANVAS, accent: WOOD });

const specimenCrates = F('specimen_crates', 'Specimen crates', 'Barrels and crates', ['crate', 'science', 'breakable', 'fossil'], ({ r, add }) => {
  const mark = (x, y) => ({ type: 'path', pts: bonePts([x - 5, y], [x + 5, y], 1.8), ramp: RUST, tone: 1.2 });
  crate(add, r, { x: -10, w: 30, h: 22, ramp: WOOD, planks: 3, battens: true, rope: r.chance(0.5), mark, tone: 1.25 });
  crate(add, r, { x: -8, y: -22, w: 20, h: 14, ramp: WOOD, planks: 2, battens: true, tone: 1.1 });
  const jacket = add({ name: 'Plaster jacket', type: 'path', pts: lumpPts(r, 22, -8, 13, 8, 0.08, 14, 0), ramp: BONE, tone: 0.5, shade: 0.55, rim: 0.55, texture: 'weave', seed: r.int(1, 99) });
  add({ name: 'Label', type: 'path', soft: false, pts: rect(16, -11, 27, -6), ramp: 'butter', tone: 0.8, outline: false, clip: jacket.id });
  add({ name: 'Label writing', type: 'line', pts: [[18, -8.4], [25, -8.4]], ramp: DEEP, tone: 2, w: 0.9, clip: jacket.id });
  add({ name: 'Bone end', type: 'path', pts: unionPts([{ x: 34, y: -9, r: 2.6 }, { x: 34, y: -5, r: 2.6 }, { x: 31, y: -7, r: 2 }], 20), ramp: BONE, tone: 1, shade: 0.4, rim: 0.5 });
  return { contact: { w: 60, a: 0.3 }, moves: { kind: 'breakable', pieces: 5 }, hint: 'labelled fossil crates and a bone wrapped in a plaster jacket' };
}, { main: WOOD, accent: BONE });

const barrow = F('wheelbarrow', 'Wheelbarrow', 'Barrels and crates', ['dig', 'tool', 'cart'], ({ r, add }) => {
  const col = r.pick([CANVAS, RUST, 'butter']);
  wheel(add, { x: 22, y: -7, R: 7, ramp: 'iron', hub: 'iron', spokes: 6, w: 2.4, tone: 1.6 });
  add({ name: 'Leg', type: 'line', pts: [[-12, -10], [-14, 0]], ramp: 'iron', tone: 1.5, w: 1.6 });
  const tub = add({ name: 'Tub', type: 'path', pts: [[-22, -24], [20, -24], [14, -8], [-12, -8]], sharp: [0, 1, 2, 3], ramp: col, tone: 1.1, shade: 0.55, rim: 0.5, gloss: 0.3 });
  void tub;
  add({ name: 'Rim', type: 'path', soft: false, pts: rrect(-23, -26, 21, -23, 1), ramp: col, tone: 0.8, shade: 0.4, rim: 0.5 });
  add({ name: 'Handle', type: 'line', pts: [[-12, -12], [-34, -18]], ramp: WOOD, tone: 1.4, w: 2 });
  add({ name: 'Load of clay', type: 'path', pts: lumpPts(r, -2, -27, 17, 5, 0.12, 14, -24), ramp: CLAY, tone: 1.5, shade: 0.5, rim: 0.5 });
  bone(add, r, [-8, -31], [8, -33], 2.2, { tone: 0.8, name: 'Bone in the load', cracks: 0 });
  add({ name: 'Shovel handle', type: 'line', pts: [[14, -26], [30, -48]], ramp: WOOD, tone: 1.4, w: 1.6 });
  add({ name: 'Shovel blade', type: 'path', pts: [[10, -27], [14, -22], [19, -27], [15, -32]], ramp: 'iron', tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.3 });
  return { contact: { w: 64, a: 0.3 }, hint: 'a wheelbarrow of clay with a bone in it and a shovel' };
}, { main: CANVAS, accent: WOOD });

const display = F('display_stand', 'Display stand', 'Statues and totems', ['museum', 'bones', 'display'], ({ r, add }) => {
  const kind = r.pick(['bone', 'ammonite']);
  add({ name: 'Plinth', type: 'path', soft: false, pts: rrect(-16, -28, 16, 0, 2), ramp: 'cream', tone: 0.8, shade: 0.55, rim: 0.5 });
  add({ name: 'Plinth top', type: 'path', soft: false, pts: rrect(-18, -31, 18, -27, 1.4), ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.5, cast: 0.4 });
  const plate = add({ name: 'Placard', type: 'path', soft: false, pts: rrect(-10, -20, 10, -12, 1), ramp: 'brass', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.4 });
  for (const y of [-17.4, -14.6]) add({ name: 'Engraving', type: 'line', pts: [[-7, y], [7, y]], ramp: 'brass', tone: 2.3, w: 0.8, clip: plate.id });
  add({ name: 'Stand post', type: 'path', soft: false, pts: rect(-1.4, -42, 1.4, -31), ramp: 'brass', tone: 1.1, shade: 0.4, rim: 0.5 });
  if (kind === 'bone') bone(add, r, [-20, -46], [20, -48], 4.4, { tone: 0.8, name: 'Displayed bone', cracks: 1 });
  else {
    const sh = add({ name: 'Displayed ammonite', type: 'ellipse', e: { cx: 0, cy: -52, rx: 11, ry: 11 }, ramp: CLAY, tone: 1, shade: 0.55, rim: 0.55, gloss: 0.4 });
    const spiral = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const a = t * Math.PI * 4;
      spiral.push([Math.cos(a) * 10 * (0.92 - t * 0.78), -52 + Math.sin(a) * 10 * (0.92 - t * 0.78)]);
    }
    add({ name: 'Spiral', type: 'line', pts: spiral, ramp: CLAY, tone: 2.3, w: 1.1, clip: sh.id });
  }
  for (const x of [-30, 30]) {
    add({ name: 'Rope post', type: 'path', soft: false, pts: rect(x - 1.4, -22, x + 1.4, 0), ramp: 'brass', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.3 });
    add({ name: 'Post knob', type: 'ellipse', e: { cx: x, cy: -23, rx: 2.2, ry: 2.2 }, ramp: 'brass', tone: 0.8, gloss: 0.5 });
  }
  const rope = add({ name: 'Velvet rope', type: 'line', pts: sagLine([-30, -20], [30, -20], 6, 10), ramp: RUST, tone: 1.2, w: 1.8 });
  return { contact: { w: 66, a: 0.3 }, moves: { kind: 'rope', parts: [rope.id], sag: 6 }, name: kind === 'bone' ? 'Bone on display' : 'Ammonite on display', hint: 'a museum plinth with a fossil on show behind a velvet rope' };
}, { main: 'cream', accent: 'brass' });

const digSign = F('dig_sign', 'Dig site sign', 'Signs', ['sign', 'dig', 'direction'], ({ r, add }) => {
  for (const x of [-14, 14]) post(add, r, { x, h: 40, w: 3.6, ramp: WOOD, tone: 1.45, cap: false });
  const bd = add({ name: 'Board', type: 'path', soft: false, pts: rrect(-22, -46, 22, -24, 2.5), ramp: 'butter', tone: 1, shade: 0.5, rim: 0.5, cast: 0.4 });
  add({ name: 'Border', type: 'line', soft: false, pts: [...rrect(-19.5, -43.5, 19.5, -26.5, 1.6), rrect(-19.5, -43.5, 19.5, -26.5, 1.6)[0]], ramp: RUST, tone: 1.2, w: 1.1, clip: bd.id });
  add({ name: 'Painted bone', type: 'path', pts: bonePts([-11, -35], [3, -35], 2.6), ramp: BONE, tone: 0.5, outline: false, clip: bd.id });
  add({ name: 'Painted shovel', type: 'line', pts: [[8, -30], [14, -40]], ramp: DEEP, tone: 1.8, w: 1.3, clip: bd.id });
  add({ name: 'Painted blade', type: 'path', pts: [[6, -30], [8, -27], [11, -29.6], [9, -32]], ramp: DEEP, tone: 1.8, outline: false, clip: bd.id });
  const ar = add({ name: 'Arrow board', type: 'path', soft: false, pts: arrowPts([-16, -14], [18, -14], 7, 7, 12), ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'grain', cast: 0.4 });
  void ar;
  clayMound(add, r, 0, 40, 3);
  sageTuft(add, r, 18, 0, 9);
  return { contact: { w: 44, a: 0.3 }, hint: 'a bright dig-site sign with a bone and a shovel, an arrow pointing the way' };
}, { main: 'butter', accent: WOOD });

const ropeLine = F('rope_line', 'Rope line', 'Fences', ['fence', 'rope', 'dig'], ({ r, add }) => {
  const n = r.pick([4, 5]);
  const gap = r.range(20, 26);
  const W = gap * (n - 1);
  const xs = Array.from({ length: n }, (_, i) => -W / 2 + i * gap);
  const ropes = [];
  for (let i = 0; i < n - 1; i++) ropes.push(add({ name: 'Rope', type: 'line', pts: sagLine([xs[i], -16], [xs[i + 1], -16], 4, 8), ramp: RUST, tone: 1.1, w: 1.2 }).id);
  for (let i = 0; i < n - 1; i++) {
    const [fx, fy] = sagLine([xs[i], -16], [xs[i + 1], -16], 4, 8)[4];
    ropes.push(add({ name: 'Pennant', type: 'path', soft: false, pts: [[fx - 3, fy], [fx + 3, fy], [fx, fy + 5]], ramp: i % 2 ? 'butter' : RUST, tone: 0.9, shade: 0.3, rim: 0.4 }).id);
  }
  for (const x of xs) {
    add({ name: 'Stake', type: 'path', soft: false, pts: [[x - 1.6, -20], [x + 1.6, -20], [x + 1.6, -2], [x, 1], [x - 1.6, -2]], ramp: WOOD, tone: 1.4, shade: 0.45, rim: 0.4 });
    add({ name: 'Stake cap', type: 'path', soft: false, pts: rect(x - 1.8, -21, x + 1.8, -18.4), ramp: 'butter', tone: 0.9, outline: false });
  }
  clayMound(add, r, 0, W + 10, 3);
  return { contact: { w: W + 8, a: 0.2 }, moves: { kind: 'rope', parts: ropes, sag: 4 }, hint: 'a rope line of stakes and little pennants round the dig' };
}, { main: WOOD, accent: RUST });

const magnifier = F('magnifier', 'Giant magnifier', 'Special', ['goofy', 'science', 'glass'], ({ r, add }) => {
  for (const [x, t] of [[-12, 1.5], [12, 1.5], [2, 2.3]]) add({ name: 'Tripod leg', type: 'path', soft: false, pts: [[-1, -26], [1, -26], [x + 1.2, 0], [x - 1.2, 0]], ramp: 'brass', tone: t, shade: 0.4, rim: 0.4 });
  add({ name: 'Arm', type: 'line', pts: [[0, -26], [6, -40]], ramp: 'brass', tone: 1.2, w: 2 });
  const R = r.range(15, 18);
  const cx = 12;
  const cy = -52;
  add({ name: 'Rim', type: 'ellipse', e: { cx, cy, rx: R + 2.4, ry: R + 2.4 }, ramp: 'brass', tone: 0.9, shade: 0.5, rim: 0.55, gloss: 0.4 });
  const glass = add({ name: 'Lens', type: 'ellipse', e: { cx, cy, rx: R, ry: R }, ramp: SKY, tone: 0.5, shade: 0.3, gloss: 0.7, alpha: 0.85 });
  add({ name: 'Magnified bone', type: 'path', pts: bonePts([cx - R * 0.6, cy + 3], [cx + R * 0.5, cy - 2], 4.6), ramp: BONE, tone: 0.7, shade: 0.4, outline: false, clip: glass.id, alpha: 0.9 });
  add({ name: 'Lens shine', type: 'line', pts: arc(cx, cy, R * 0.72, R * 0.72, 200, 250, 6), color: 'rgba(255,255,255,0.75)', w: 2, taper: true, clip: glass.id });
  bone(add, r, [cx - 8, -3], [cx + 8, -4], 2.4, { tone: 0.9, name: 'Little bone', cracks: 0 });
  clayMound(add, r, 4, 48, 3);
  return { contact: { w: 50, a: 0.28 }, moves: { kind: 'turn', parts: [glass.id], pivot: [6, -40], range: [-20, 20] }, hint: 'a giant magnifying glass on a tripod, making a little bone look huge (goofy)' };
}, { main: 'brass', accent: SKY });

const campLantern = F('camp_lantern', 'Camp lantern', 'Lamps and braziers', ['lamp', 'light', 'camp'], ({ r, add, night }) => {
  const kind = r.pick(['stake', 'crate']);
  if (kind === 'stake') {
    post(add, r, { h: 40, w: 3.4, ramp: WOOD, tone: 1.45 });
    add({ name: 'Hook', type: 'line', pts: [[0, -36], [7, -38], [10, -34]], ramp: 'iron', tone: 1.5, w: 1.4 });
    const L = hangLantern(add, r, { x: 10, y: -34, h: 14, w: 9, metal: 'iron', glass: 'cream', night, chain: 2, dome: false });
    clayMound(add, r, 0, 26, 3);
    sageTuft(add, r, -8, 0, 8);
    return { glow: night ? [L.glow] : undefined, moves: { kind: 'pendulum', parts: L.ids, pivot: [10, -34], len: 17, period: 1.5 }, contact: { w: 26, a: 0.3 }, name: 'Lantern on a stake', hint: 'a camp lantern on a stake; lit at night' };
  }
  crate(add, r, { x: 0, w: 26, h: 16, ramp: WOOD, planks: 2, battens: true, tone: 1.2 });
  const L = hangLantern(add, r, { x: -5, y: -32, h: 15, w: 10, metal: 'iron', glass: 'cream', night, chain: 0, dome: false });
  add({ name: 'Handle', type: 'line', pts: arc(-5, -32, 3, 3.4, 180, 360, 6), ramp: 'iron', tone: 1.6, w: 1 });
  pot(add, r, { x: 7, y: -16, h: 8, w: 0.9, kind: 'round', ramp: CANVAS, tone: 1.2, handles: 'one', name: 'Mug' });
  return { glow: night ? [L.glow] : undefined, moves: { kind: 'flicker', amount: 0.12, at: 'night' }, contact: { w: 30, a: 0.3 }, name: 'Lantern on a crate', hint: 'a camp lantern and a mug on a crate; lit at night' };
}, { times: ['night'], main: 'iron', accent: 'cream' });

const jars = F('sample_jars', 'Sample jars', 'Pots and jars', ['pot', 'jar', 'science', 'breakable'], ({ r, add }) => {
  add({ name: 'Shelf', type: 'path', soft: false, pts: rect(-26, -4, 26, 0), ramp: WOOD, tone: 1.2, shade: 0.4, rim: 0.45, texture: 'grain' });
  const items = [[-18, 14, CLAY], [-6, 18, SKY], [6, 12, OCHRE], [18, 16, BONE]];
  items.forEach(([x, h, ramp], i) => {
    const g = add({ name: 'Glass jar', type: 'path', soft: false, pts: rrect(x - 5, -4 - h, x + 5, -4, 2), ramp: 'sky', tone: 0.35, shade: 0.3, gloss: 0.6, alpha: 0.9 });
    add({ name: 'Contents', type: 'path', soft: false, pts: rect(x - 6, -4 - h * 0.55, x + 6, -4), ramp, tone: 1.2, outline: false, clip: g.id });
    if (i === 1) add({ name: 'Tiny ammonite', type: 'ellipse', e: { cx: x, cy: -4 - h * 0.3, rx: 2.6, ry: 2.6 }, ramp: CLAY, tone: 1, shade: 0.4, outline: false, clip: g.id });
    add({ name: 'Lid', type: 'path', soft: false, pts: rrect(x - 5.6, -6.6 - h, x + 5.6, -3.6 - h, 1), ramp: i % 2 ? RUST : CANVAS, tone: 1.1, shade: 0.4, rim: 0.5 });
    add({ name: 'Label', type: 'path', soft: false, pts: rect(x - 4, -4 - h * 0.78, x + 4, -4 - h * 0.62), ramp: 'paper', tone: 0.5, outline: false, clip: g.id });
  });
  return { contact: { w: 56, a: 0.28 }, moves: { kind: 'breakable', pieces: 4 }, hint: 'labelled sample jars of clay, sand and little fossils on a plank' };
}, { main: 'sky', accent: CLAY });

const plankBridge = F('plank_bridge', 'Plank bridge', 'Bridges', ['bridge', 'wood', 'platform'], ({ r, add }) => {
  const W = r.range(76, 92);
  for (const sx of [-1, 1]) add({ name: 'Gully side', type: 'path', pts: [[sx * W * 0.3, 0.6], [sx * W * 0.34, -12], [sx * W * 0.58, -14], [sx * W * 0.62, 0.6]], ramp: CLAY, tone: 1.6, shade: 0.5, rim: 0.5, texture: 'stripes' });
  const deck = add({ name: 'Planks', type: 'path', soft: false, pts: rect(-W / 2, -18, W / 2, -13), ramp: WOOD, tone: 1.2, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
  for (let x = -W / 2 + 9; x < W / 2; x += 9) add({ name: 'Plank seam', type: 'line', pts: [[x, -18], [x, -13]], ramp: WOOD, tone: 2.6, w: 0.7, clip: deck.id });
  for (const x of [-W * 0.2, W * 0.2]) add({ name: 'Support', type: 'path', soft: false, pts: rect(x - 2, -13, x + 2, -4), ramp: WOOD, tone: 1.6, shade: 0.4 });
  bone(add, r, [-W * 0.12, -6], [W * 0.08, -4], 2.2, { tone: 0.9, name: 'Bone in the gully', cracks: 0 });
  for (const sx of [-1, 1]) sageTuft(add, r, sx * (W / 2 + 6), 0, 9);
  return { contact: { w: W + 10, a: 0.22 }, hint: 'planks laid across a little gully, a bone glimpsed below' };
}, { main: WOOD, accent: CLAY });

export const FAMILIES = [ribArch, spineBridge, femur, clawTooth, footprints, ammonite, eggNest, tailCurl, badMound, clayPillar, sagebrush, wildflowers, digPit, sieve, fieldTent, specimenCrates, barrow, display, digSign, ropeLine, magnifier, campLantern, jars, plankBridge];

// ---------- backgrounds ----------
export const SKY_HOURS = {
  dawn: [[0, '#7880c0'], [0.5, '#e4a4b4'], [0.82, '#ffcca8'], [1, '#ffe4c4']],
  day: [[0, '#4c9ee2'], [0.55, '#8ecaee'], [0.85, '#d0ecf2'], [1, '#faf2dc']],
  golden: [[0, '#5a88d0'], [0.5, '#e8bc90'], [0.85, '#ffb470'], [1, '#ffd894']],
  dusk: [[0, '#36347c'], [0.45, '#a8669c'], [0.8, '#ff9070'], [1, '#ffb47c']],
  night: [[0, '#121a3c'], [0.6, '#282e66'], [1, '#4a4484']],
};
const LIGHTS = {
  dawn: { tint: '#ff9aa0', a: 0.12, sun: { x: 0.18, y: 0.56, r: 14, c: '#ffe0b8' } },
  day: { sun: { x: 0.74, y: 0.15, r: 12, c: '#fffbe6' } },
  golden: { tint: '#ffa048', a: 0.16, sun: { x: 0.84, y: 0.44, r: 16, c: '#ffe0a0' } },
  dusk: { tint: '#7a4a8e', a: 0.26, sun: { x: 0.88, y: 0.6, r: 18, c: '#ffb088' } },
  night: { tint: '#202a5e', a: 0.52, moon: { x: 0.22, y: 0.17, r: 9, c: '#f4f0ff' } },
};
// Banded badland hills: rounded humps striped in clay colours (a layer's own shapes).
function bandedHills(seed, w, { n = 5, h = 40, tones = [1.3, 1.6] } = {}) {
  const r = seeded(seed);
  const L = layerBench();
  const hs = Array.from({ length: n }, (_, i) => ({ c: ((i + 0.5 + r.range(-0.2, 0.2)) / n) * w, h: h * r.range(0.6, 1), s: (w / n) * r.range(0.7, 1) }));
  const wrapD = (x, c) => {
    let d = x - c;
    d -= Math.round(d / w) * w;
    return d;
  };
  const f = (x) => -Math.max(2, ...hs.map((p) => {
    const d = Math.abs(wrapD(x, p.c)) / p.s;
    return d >= 1 ? 0 : p.h * Math.cos((d * Math.PI) / 2) ** 1.4;
  }));
  const top = lineOf(f, w, 4);
  const body = bodyUnder(L.add, top, w, 160, { name: 'Badlands', ramp: CLAY, tone: tones[0] });
  const cols = [RUST, BONE, OCHRE, DEEP];
  for (let k = 0; k < 5; k++) {
    const y = -h * (0.1 + k * 0.18);
    L.add({ name: 'Clay band', type: 'path', soft: false, pts: [...lineOf((x) => y + 1.4 * Math.sin((2 * Math.PI * 6 * x) / w + k), w, 8), ...lineOf((x) => y + 4 + 1.4 * Math.sin((2 * Math.PI * 6 * x) / w + k + 1), w, 8).reverse()], ramp: cols[k % 4], tone: tones[1], flat: true, outline: false, clip: body.id, alpha: 0.65 });
  }
  for (const p of hs) L.add({ name: 'Shaded side', type: 'path', soft: false, pts: [...lineOf((x) => f(x + p.c) - 0.2, p.s * 0.95, 4).map(([x, y]) => [x + p.c, y]), [p.c + p.s, 4], [p.c + p.s * 0.2, 4]], ramp: CLAY, tone: tones[0] + 0.9, flat: true, outline: false, clip: body.id, alpha: 0.55 });
  L.add({ name: 'Edge', type: 'line', pts: top, ramp: CLAY, tone: 3, w: 1.1, alpha: 0.55 });
  return { shapes: L.shapes, top: f, add: L.add };
}

const badlandsBg = bgFamily(THEME, 'badlands', 'Striped badlands', (s, seed) => {
  const W = VIEW.w;
  const far = mesaLayer(s + 1, W, { n: 3, h: 44, ramp: OCHRE, tone: 1.1, dark: 1.6, bands: 2, flatland: 4, edge: 2 });
  const mid = bandedHills(s + 2, W, { n: 5, h: 56 });
  const near = hillLayer(s + 3, W, { amp: 4, ramp: CLAY, tone: 1.7, dark: 2.3, waves: [2, 5] });
  const r = seeded(s + 4);
  for (let i = 0; i < 4; i++) {
    const x = (i + r.range(0.2, 0.8)) * (W / 4);
    const y = near.top(x) + 6;
    near.add({ name: 'Bone in the ground', type: 'path', pts: bonePts([x - 10, y], [x + 10, y - 2], 2.6), ramp: BONE, tone: 0.8, flat: true, outline: false });
  }
  alongTop(near, s + 5, W, { n: 4, gap: 90, draw: (add, x, y, rr) => tuft(add, rr, { x, y: y + 4, h: rr.range(8, 11), n: 5, ramp: SAGE, tone: 1.6, spread: 40, w: 1.3 }) });
  const fg = layerBench();
  for (let i = 0; i < 3; i++) {
    const x0 = -10 + i * 26;
    fg.add({ name: 'Rib silhouette', type: 'path', pts: tube(smoothLine([[x0, 2], [x0 + 6, -90 + i * 14], [x0 + 40, -140 + i * 20], [x0 + 70, -120 + i * 22]], 4), 6, 3), ramp: DEEP, tone: 2.7, flat: true, outline: false });
  }
  fg.add({ name: 'Clay lip', type: 'path', pts: [[400, 2], [430, -20], [480, -26], [510, 2]], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'badlands', name: 'Striped badlands', seed, tags: ['badlands', 'clay', 'bones'], hint: 'rounded badland hills striped rose, cream and ochre, bones half in the clay, great ribs framing the view',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 6, W, { n: 3, y: -90, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Far buttes', depth: 0.15, scroll: 0.2, y: 176, w: W, haze: 0.5, shapes: far.shapes },
      { id: 'hills', name: 'Banded hills', depth: 0.45, scroll: 0.45, y: 224, w: W, haze: 0.14, shapes: mid.shapes },
      { id: 'near', name: 'Clay flats', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'hills'], colour: '#fff0dc', alpha: 0.45, y: 182, h: 16, kind: 'shimmer' }],
    foreground: [{ id: 'ribs', name: 'Rib silhouettes', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { spring: { layers: { near: flowersAlong(near, s + 7, W, 7) } } },
  });
});
function flowersAlong(layer, seed, w, n) {
  const out = [];
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.1, 0.9)) / n) * w;
    const y = layer.top(x) + r.range(3, 7);
    const ramp = r.pick([RUST, 'butter', DEEP, 'cream']);
    for (let k = 0; k < 3; k++) out.push({ id: `b${out.length + 1}`, name: 'Bloom', type: 'ellipse', e: { cx: Math.round((x + (k - 1) * 4.4) * 10) / 10, cy: Math.round((y + (k % 2) * 1.4) * 10) / 10, rx: 2, ry: 1.8 }, ramp, tone: 0.9, flat: true, outline: false });
  }
  return out;
}

const digBg = bgFamily(THEME, 'dig_site', 'The dig site', (s, seed) => {
  const W = VIEW.w;
  const far = bandedHills(s + 1, W, { n: 4, h: 40, tones: [1.1, 1.3] });
  const camp = layerBench();
  bodyUnder(camp.add, lineOf(() => 0, W, 40), W, 160, { name: 'Flat ground', ramp: CLAY, tone: 1.6 });
  const r = seeded(s + 2);
  const lamps = [];
  for (let i = 0; i < 3; i++) {
    const x = (i + r.range(0.2, 0.8)) * (W / 3);
    camp.add({ name: 'Canvas shade', type: 'path', pts: [[x - 26, -18], [x - 20, -28], [x + 20, -28], [x + 26, -18]], sharp: [0, 3], ramp: CANVAS, tone: 1.4, flat: true, outline: false });
    for (const sx of [-1, 1]) camp.add({ name: 'Pole', type: 'path', soft: false, pts: rect(x + sx * 22 - 1, -20, x + sx * 22 + 1, 2), ramp: WOOD, tone: 2, flat: true, outline: false });
    camp.add({ name: 'Table', type: 'path', soft: false, pts: rect(x - 12, -8, x + 12, -6), ramp: WOOD, tone: 1.8, flat: true, outline: false });
    lamps.push({ layer: 'camp', x: x + 14, y: -16, r: 18, c: '#ffe6b0', k: 0.6 });
  }
  for (let i = 0; i < 4; i++) {
    const x = i * (W / 4) + 60;
    camp.add({ name: 'Grid pit', type: 'path', soft: false, pts: rect(x - 18, 4, x + 18, 10), ramp: CLAY, tone: 2.3, flat: true, outline: false });
    camp.add({ name: 'Grid string', type: 'line', pts: [[x - 18, 4], [x + 18, 4]], ramp: RUST, tone: 1.2, w: 0.8 });
  }
  const near = hillLayer(s + 3, W, { amp: 3, ramp: CLAY, tone: 1.8, dark: 2.3, waves: [2, 4] });
  alongTop(near, s + 4, W, { n: 3, gap: 120, draw: (add, x, y, rr) => crate(add, rr, { x, y: y + 4, w: rr.range(16, 22), h: rr.range(12, 15), ramp: WOOD, planks: 2, battens: true, tone: 1.4 }) });
  const fg = layerBench();
  fg.add({ name: 'Wheelbarrow', type: 'path', pts: [[380, -40], [470, -40], [456, -10], [400, -10]], sharp: [0, 1, 2, 3], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Barrow wheel', type: 'ellipse', e: { cx: 462, cy: -8, rx: 12, ry: 12 }, ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Barrow handle', type: 'path', soft: false, pts: [[400, -22], [340, -34], [338, -30], [398, -18]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Spoil heap', type: 'path', pts: [[-20, 2], [-20, -30], [30, -34], [70, -14], [90, 2]], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'dig_site', name: 'The dig site', seed, tags: ['dig', 'camp', 'science', 'modern'], hint: 'a busy dig site of canvas shades and gridded pits under striped hills; lanterns at night',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 5, W, { n: 3, y: -90, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Striped hills', depth: 0.2, scroll: 0.25, y: 196, w: W, haze: 0.35, shapes: far.shapes },
      { id: 'camp', name: 'Dig camp', depth: 0.55, scroll: 0.55, y: 228, w: W, haze: 0.06, shapes: camp.shapes },
      { id: 'near', name: 'Crates', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'camp'], colour: '#fff0dc', alpha: 0.4, y: 200, h: 14, kind: 'shimmer' }],
    foreground: [{ id: 'barrow', name: 'Barrow and spoil heap', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: { ...LIGHTS, dusk: { ...LIGHTS.dusk, lamps }, night: { ...LIGHTS.night, lamps } },
    seasons: { spring: { layers: { near: flowersAlong(near, s + 6, W, 6) } } },
  });
});

const valleyBg = bgFamily(THEME, 'bone_valley', 'Bone valley', (s, seed) => {
  const W = VIEW.w;
  const far = mesaLayer(s + 1, W, { n: 2, h: 50, ramp: RUST, tone: 1.2, dark: 1.8, bands: 3, flatland: 4, edge: 2 });
  const skel = bandedHills(s + 2, W, { n: 4, h: 34 });
  // (a great skeleton lying along the hills: a spine and its ribs, the head tucked away behind a hill)
  const sx0 = 40;
  const spine = [];
  for (let i = 0; i <= 14; i++) {
    const x = sx0 + i * 26;
    spine.push([x, skel.top(x) - 10 - 6 * Math.sin((i / 14) * Math.PI)]);
  }
  skel.add({ name: 'Spine', type: 'line', pts: spine, ramp: BONE, tone: 1.1, w: 4 });
  for (let i = 2; i < 12; i++) {
    const [x, y] = spine[i];
    const h = 18 + 10 * Math.sin((i / 13) * Math.PI);
    skel.add({ name: 'Rib', type: 'path', pts: tube(smoothLine([[x, y], [x + 6, y + h * 0.5], [x + 2, y + h]], 3), 1.6, 1.1), ramp: BONE, tone: 1.2, flat: true, outline: false });
  }
  skel.add({ name: 'Tail', type: 'line', pts: [spine[14], [spine[14][0] + 20, spine[14][1] + 6], [spine[14][0] + 34, spine[14][1] + 16]], ramp: BONE, tone: 1.1, w: 3 });
  const near = hillLayer(s + 3, W, { amp: 5, ramp: CLAY, tone: 1.8, dark: 2.3, waves: [2, 3] });
  alongTop(near, s + 4, W, { n: 3, gap: 120, draw: (add, x, y, rr) => add({ name: 'Ammonite', type: 'ellipse', e: { cx: x, cy: y + 4, rx: rr.range(5, 7), ry: rr.range(5, 7) }, ramp: CLAY, tone: 1.4, flat: true, outline: false }) });
  alongTop(near, s + 5, W, { n: 4, gap: 80, draw: (add, x, y, rr) => tuft(add, rr, { x, y: y + 4, h: rr.range(8, 11), n: 5, ramp: SAGE, tone: 1.6, spread: 40, w: 1.3 }) });
  const fg = layerBench();
  fg.add({ name: 'Tooth', type: 'path', pts: [[-10, 2], [0, -60], [6, -80], [12, -60], [30, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Bone', type: 'path', pts: bonePts([400, -14], [500, -30], 12), ramp: DEEP, tone: 2.7, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'bone_valley', name: 'Bone valley', seed, tags: ['skeleton', 'valley', 'bones'], hint: 'a great old skeleton lying along the striped hills, its spine and ribs bleached in the sun',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 6, W, { n: 3, y: -90, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Red mesas', depth: 0.15, scroll: 0.2, y: 178, w: W, haze: 0.5, shapes: far.shapes },
      { id: 'skeleton', name: 'Skeleton hills', depth: 0.45, scroll: 0.45, y: 226, w: W, haze: 0.1, shapes: skel.shapes },
      { id: 'near', name: 'Clay and ammonites', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'skeleton'], colour: '#fff0dc', alpha: 0.45, y: 184, h: 16, kind: 'shimmer' }],
    foreground: [{ id: 'bones', name: 'Tooth and bone', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { spring: { layers: { near: flowersAlong(near, s + 7, W, 7) } } },
  });
});
export const BACKGROUNDS = [badlandsBg, digBg, valleyBg];

// ---------- effects ----------
const FX = (id, name, o) => fxOf(THEME, id, name, o);
export const EFFECTS = [
  FX('clay_dust', 'Clay dust', {
    cat: 'ambient', element: 'earth', size: 'big', loop: true, dur: 2.4, tags: ['dust', 'wind', 'weather'],
    layers: [
      { name: 'Gust', kind: 'smear', t0: 0, t1: 1.3, x: -10, y: -16, s0: 58, s1: 70, a0: 0.45, a1: 0, from: -100, to: -62, thick: 2.2, color: '#f0dcc4', core: '#fffaf0', ease: 'smooth' },
      { name: 'Dust', kind: 'motes', t0: 0, t1: 2.4, x: -26, y: -8, n: 16, s0: 3.2, s1: 2.4, a0: 1, a1: 0, spread0: 6, spread1: 80, squash: 0.2, sway: 12, rise: 6, seed: 5, color: '#e5d5b8', core: '#fffaf0', ease: 'linear' },
    ],
  }),
  FX('discovery', 'Fossil found!', {
    cat: 'pickup', element: 'holy', size: 'hit', dur: 1, tags: ['find', 'discovery', 'fossil'],
    layers: [
      { name: 'Star', kind: 'star', t0: 0, t1: 0.5, y: -16, n: 6, s0: 6, s1: 26, a0: 1, a1: 0, r0: 0, r1: 25, color: '#ffe9a8' },
      { name: 'Glow', kind: 'glow', t0: 0, t1: 0.6, y: -16, s0: 6, s1: 24, a0: 1, a1: 0, color: '#f0ebdb', core: '#ffffff', add: true },
      { name: 'Ring', kind: 'ring', t0: 0.05, t1: 0.7, y: -16, s0: 6, s1: 34, a0: 0.9, a1: 0, thick: 4, color: '#e6d5b3', core: '#fffaf0' },
      { name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 1, y: -16, n: 10, s0: 3.4, s1: 2.2, a0: 1, a1: 0.2, spread0: 4, spread1: 36, rise: 12, seed: 7, color: '#fff2c0', core: '#ffffff' },
    ],
  }),
  FX('brushing', 'Brushing away', {
    cat: 'feedback', element: 'earth', size: 'tap', loop: true, dur: 0.9, tags: ['dig', 'brush'],
    layers: [
      { name: 'Brush swipe', kind: 'smear', t0: 0, t1: 0.45, y: -4, s0: 10, s1: 14, a0: 0.8, a1: 0, from: -150, to: -30, thick: 3, color: '#e5d5b8', core: '#fffaf0' },
      { name: 'Grains', kind: 'motes', t0: 0.05, t1: 0.9, y: -4, n: 8, s0: 2.2, s1: 1.6, a0: 1, a1: 0, spread0: 2, spread1: 16, rise: 8, fall: 10, seed: 13, color: '#d7ad7a', core: '#fffaf0' },
    ],
  }),
  FX('ancient_glow', 'Ancient amber glow', {
    cat: 'magic', element: 'time', size: 'big', dur: 1.4, tags: ['magic', 'amber', 'old'],
    layers: [
      { name: 'Amber glow', kind: 'glow', t0: 0, t1: 1.4, y: -24, s0: 10, s1: 36, a0: 0.8, a1: 0, color: '#f2b440', core: '#fff6d8', add: true, ease: 'smooth' },
      { name: 'Time ring', kind: 'ring', t0: 0, t1: 1, y: -24, s0: 8, s1: 44, a0: 0.8, a1: 0, thick: 4, color: '#e6c070', core: '#fffaf0' },
      { name: 'Motes', kind: 'motes', t0: 0.1, t1: 1.4, y: -24, n: 10, s0: 4, s1: 3, a0: 1, a1: 0, spread0: 6, spread1: 36, rise: 22, sway: 4, seed: 17, color: '#ffd890', core: '#fffbe8' },
    ],
  }),
  FX('bone_clatter', 'Bone clatter', {
    cat: 'impact', element: 'earth', size: 'hit', dur: 0.6, tags: ['bones', 'hit', 'cute'],
    layers: [
      { name: 'Pop', kind: 'glow', t0: 0, t1: 0.3, y: -10, s0: 6, s1: 18, a0: 0.8, a1: 0, color: '#f0ebdb', core: '#ffffff', add: true },
      { name: 'Little bones', kind: 'shards', t0: 0, t1: 0.5, y: -10, n: 6, s0: 5, s1: 26, a0: 1, a1: 0, thick: 3.4, seed: 19, color: '#e6d5b3' },
      { name: 'Dust', kind: 'motes', t0: 0.05, t1: 0.6, y: -6, n: 8, s0: 2.6, s1: 2, a0: 1, a1: 0, spread0: 4, spread1: 24, rise: 6, fall: 14, seed: 23, color: '#e5d5b8', core: '#fffaf0' },
    ],
  }),
  FX('heat_waves', 'Badland heat', {
    cat: 'ambient', element: 'fire', size: 'big', loop: true, dur: 3, tags: ['heat', 'weather'],
    layers: [
      { name: 'Shimmer', kind: 'motes', t0: 0, t1: 3, y: -4, n: 10, s0: 12, s1: 16, a0: 0.32, a1: 0, spread0: 10, spread1: 90, squash: 0.18, sway: 6, swayHz: 2.2, rise: 14, seed: 29, color: '#fff0dc', core: '#ffffff', ease: 'linear' },
      { name: 'Warm air', kind: 'glow', t0: 0, t1: 3, y: -10, s0: 60, s1: 90, a0: 0.24, a1: 0, squash: 0.16, color: '#ffe2b8', core: '#fff8ec', ease: 'in' },
    ],
  }),
];

// ---------- what's saved ----------
export const PICKS = {
  props: [
    ['rib_arch', 1], ['rib_arch', 2], ['spine_bridge', 1], ['spine_bridge', 2], ['big_bone', 1], ['big_bone', 2], ['big_bone', 3],
    ['claw_tooth', 1], ['claw_tooth', 2], ['footprints', 1], ['footprints', 2], ['ammonite', 1], ['ammonite', 2], ['egg_nest', 1], ['egg_nest', 2],
    ['tail_curl', 1], ['clay_hill', 1], ['clay_hill', 2], ['clay_pillar', 1], ['clay_pillar', 2], ['sage_bush', 1, ['spring']], ['sage_bush', 2, ['spring']],
    ['badland_flowers', 1, ['spring']], ['badland_flowers', 2, ['spring']], ['dig_pit', 1], ['dig_pit', 2], ['sieve', 1], ['field_tent', 1, ['night']], ['field_tent', 2, ['night']],
    ['specimen_crates', 1], ['specimen_crates', 2], ['wheelbarrow', 1], ['display_stand', 1], ['display_stand', 2], ['dig_sign', 1],
    ['rope_line', 1], ['magnifier', 1], ['camp_lantern', 1, ['night']], ['camp_lantern', 2, ['night']], ['sample_jars', 1], ['plank_bridge', 1],
  ],
  backgrounds: [['badlands', 1], ['dig_site', 1], ['bone_valley', 1]],
};
