// Volcano and lava fields (docs/library.md, pack 2 "Dry, hot and high"): glowing, rumbling, dark rock. The theme's
// generators: its prop families (each `draft(seed, { season, time })` a whole library prop, pure and seeded, never
// Math.random), its background sets and its effects; drawn with the pack's kit (../desert/kit.js, scenery.js).
// Cute, never grim: lava glows warm and soft, burnt trees sprout new green, and a research dome, a cartoon villain's
// vault door and sausages roasting over a lava crack keep it goofy.
import { family, wobble, strata, shadeSide, rect, rrect, arc, sym, tube, smoothLine, sagLine, turn, flame, glowAt, LIT, rock, pot, barrel, crate, sack, post, hangLantern, tuft, snowCap, starPts, arrowPts, wheel, lumpPts, unionPts, leafPts, DEG } from '../desert/kit.js';
import { VIEW, layerBench, lineOf, bodyUnder, cloudBand, mountainLayer, hillLayer, alongTop, bgSet, bgFamily, fxOf } from '../desert/scenery.js';
import { flower, seeded } from '../../../render/roompieces/nature.js';

export const THEME = 'volcano';
export const PALETTE = {
  volcano_lava: ['#f3e6d8', '#e9b896', '#e67c4d', '#ba3722', '#5e1d1f'],
  volcano_rock: ['#c3b6c1', '#a38aa1', '#806080', '#4b3c4e', '#2b2130'],
  volcano_gold: ['#f7f3e4', '#eee0ae', '#e9bf67', '#d37f27', '#744024'],
  volcano_obsidian: ['#b9a3ce', '#8b6aba', '#5a3f99', '#3a285a', '#261d35'],
  volcano_ash: ['#e2dedf', '#d2cacd', '#bcadb5', '#8f7989', '#51384e'],
  volcano_wood: ['#cabfaf', '#b0967c', '#8f6a51', '#563b33', '#312221'],
  volcano_moss: ['#cad8c5', '#9bbe93', '#65a55f', '#406d44', '#213125'],
  volcano_deep: ['#a8c1c7', '#749dae', '#4b728b', '#2e3d51', '#202531'],
};
const LAVA = 'volcano_lava';
const ROCK = 'volcano_rock';
const GOLD = 'volcano_gold';
const OBS = 'volcano_obsidian';
const ASH = 'volcano_ash';
const WOOD = 'volcano_wood';
const MOSS = 'volcano_moss';
const DEEP = 'volcano_deep';
const F = (id, name, cat, tags, draw, base = {}) => family(THEME, id, name, cat, tags, draw, { main: base.main ?? ROCK, accent: base.accent ?? LAVA, ...base });
// Molten colours, lit from inside (flat, soft; brighter at night).
const MELT = ['#ff8a3c', '#ffb050', '#ffd878', '#fff2c8'];
const melt = (k, night) => MELT[Math.min(3, k + (night ? 1 : 0))];

function ashMound(add, r, x, w, h = 3.5, name = 'Ash') {
  const pts = [[x - w / 2, 0.6]];
  for (let i = 1; i < 6; i++) pts.push([x - w / 2 + (i / 6) * w, -h * Math.sin((i / 6) * Math.PI) * r.range(0.8, 1.15)]);
  pts.push([x + w / 2, 0.6]);
  return add({ name, type: 'path', pts, sharp: [0, pts.length - 1], ramp: ASH, tone: 1.9, shade: 0.45, rim: 0.5 });
}
// A glowing crack: a soft wide glow line and a hot thin core, clipped inside a rock.
function glowCrack(add, r, clip, pts, night, w = 2.2) {
  add({ name: 'Crack glow', type: 'line', pts, color: melt(0, night), w: w * 2.2, alpha: 0.5, blur: 1, clip });
  return add({ name: 'Hot crack', type: 'line', pts, color: melt(2, night), w, taper: true, clip });
}
const crackPts = (r, x, y, len, a = 90) => {
  const pts = [[x, y]];
  let cx = x;
  let cy = y;
  for (let i = 0; i < 3; i++) {
    const ang = (a + r.range(-35, 35)) * DEG;
    cx += Math.cos(ang) * len / 3;
    cy += Math.sin(ang) * len / 3;
    pts.push([cx, cy]);
  }
  return pts;
};

// ---------- rocks ----------
const lavaRock = F('lava_rock', 'Lava rock', 'Rocks and formations', ['rock', 'basalt', 'glow'], ({ r, add, night }) => {
  const n = r.pick([1, 2, 3]);
  const sizes = [[40, 30], [26, 19], [18, 12]];
  const xs = n === 1 ? [0] : n === 2 ? [-8, 16] : [-12, 12, 26];
  const glows = [];
  xs.forEach((x, i) => {
    const [w, h] = sizes[i];
    const s = rock(add, r, { x, w: w * r.range(0.9, 1.1), h: h * r.range(0.9, 1.1), ramp: ROCK, tone: 1.9, bands: 0, cracks: 0, wob: 0.14, texture: 'speckle', name: 'Basalt' });
    const c = crackPts(r, x - w * 0.2, -h * 0.85, h * 0.8, 80);
    glowCrack(add, r, s.id, c, night);
    if (i === 0) glowCrack(add, r, s.id, crackPts(r, x + w * 0.15, -h * 0.7, h * 0.55, 100), night, 1.6);
    glows.push(glowAt(x, -h * 0.5, night ? 50 : 30, '#ff9a48', night ? 0.42 : 0.2, 0.15));
  });
  ashMound(add, r, 6, n * 22 + 16, 3);
  for (let k = 0; k < 3; k++) add({ name: 'Fern sprout', type: 'path', pts: leafPts(-n * 12 - 8 + k * 2.4, 0, 7 + k * 2, 2, -118 + k * 28, 0.5), ramp: MOSS, tone: 1.15, shade: 0.4, rim: 0.4 });
  return { glow: glows, moves: { kind: 'glow', pulse: 2.2 }, contact: { w: n * 22 + 18, a: 0.32 }, name: n === 1 ? 'Lava rock' : 'Lava rocks', hint: 'dark basalt with warm glowing cracks; brighter at night' };
}, { times: ['night'], main: ROCK, accent: LAVA });

const cooledLava = F('cooled_lava', 'Cooled lava', 'Ground', ['ground', 'lava', 'platform'], ({ r, add, night }) => {
  const W = r.range(80, 100);
  const H = r.range(12, 16);
  const s = add({ name: 'Lava crust', type: 'path', pts: wobble(r, [[-W / 2, 0.5], [-W / 2 + 4, -H * 0.7], [-W * 0.2, -H], [W * 0.15, -H * 0.9], [W / 2 - 6, -H * 0.75], [W / 2, 0.5]], 0.8), sharp: [0, 5], ramp: ROCK, tone: 1.8, shade: 0.6, rim: 0.5, gloss: 0.25 });
  for (let i = 0; i < 5; i++) {
    const cx = -W * 0.38 + i * W * 0.17 + r.range(-3, 3);
    add({ name: 'Ropy fold', type: 'line', pts: arc(cx, -H * 0.4, 5.5, 4, 200, 340, 8), ramp: ROCK, tone: 0.9, w: 1.2, clip: s.id, alpha: 0.8 });
    add({ name: 'Ropy fold shade', type: 'line', pts: arc(cx, -H * 0.4 + 1.6, 5.5, 4, 200, 340, 8), ramp: ROCK, tone: 2.6, w: 1, clip: s.id, alpha: 0.7 });
  }
  const seam = [[-W * 0.3, -1], [-W * 0.1, -H * 0.3], [W * 0.1, -H * 0.15], [W * 0.32, -H * 0.4]];
  glowCrack(add, r, s.id, seam, night, 1.8);
  add({ name: 'Lit crust', type: 'path', pts: lumpPts(r, -W * 0.15, -H * 0.85, W * 0.3, H * 0.15, 0.1, 12), ramp: ROCK, tone: 1, flat: true, outline: false, clip: s.id, alpha: 0.6, blur: 0.8 });
  const sprout = r.chance(0.6);
  if (sprout) for (let k = 0; k < 3; k++) add({ name: 'Fern sprout', type: 'path', pts: leafPts(W * 0.3 + k * 2, -H * 0.72, 7 + k, 2, -110 + k * 30, 0.5), ramp: MOSS, tone: 1.2, shade: 0.4, rim: 0.4 });
  return { glow: [glowAt(0, -H * 0.3, night ? 50 : 30, '#ff9a48', night ? 0.38 : 0.16, 0.12)], contact: { w: W, a: 0.2 }, hint: 'a flat crust of ropy cooled lava to walk on, a warm seam still glowing' };
}, { times: ['night'], main: ROCK, accent: LAVA });

const lavaPool = F('lava_pool', 'Lava pool', 'Water and pools', ['lava', 'pool', 'glow', 'hot'], ({ r, add, night }) => {
  const W = r.range(70, 92);
  const H = r.range(14, 18);
  add({ name: 'Crust rim', type: 'path', pts: lumpPts(r, 0, -H * 0.36, W / 2 + 8, H * 0.62, 0.06, 22, 0.6), ramp: ROCK, tone: 1.9, shade: 0.55, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  const lava = add({ name: 'Molten lava', type: 'path', pts: lumpPts(r, 0, -H * 0.42, W / 2, H * 0.44, 0.04, 22), color: melt(0, night), flat: true, outline: false });
  add({ name: 'Hot middle', type: 'path', pts: lumpPts(r, -W * 0.05, -H * 0.45, W * 0.3, H * 0.22, 0.08, 16), color: melt(1, night), flat: true, outline: false, clip: lava.id, blur: 1.4 });
  const ids = [lava.id];
  for (let i = 0; i < 4; i++) {
    const x = r.range(-W * 0.35, W * 0.35);
    ids.push(add({ name: 'Crust plate', type: 'path', pts: lumpPts(r, x, -H * r.range(0.3, 0.55), r.range(4, 8), r.range(1.4, 2.4), 0.15, 9), ramp: ROCK, tone: 2.2, shade: 0.4, outline: false, clip: lava.id }).id);
  }
  for (let i = 0; i < 3; i++) {
    const x = r.range(-W * 0.3, W * 0.3);
    const R = r.range(2, 3.4);
    ids.push(add({ name: 'Bubble', type: 'ellipse', e: { cx: x, cy: -H * r.range(0.35, 0.6), rx: R, ry: R * 0.8 }, color: melt(2, night), flat: true, outline: false, clip: lava.id }).id);
  }
  for (let i = 0; i < 4; i++) rock(add, r, { x: -W / 2 + ((i + 0.5) / 4) * W + r.range(-3, 3), y: 1, w: r.range(9, 13), h: r.range(5, 7), ramp: ROCK, tone: 2, cracks: 0, top: false, cel: true, name: 'Rim rock' });
  return { glow: [glowAt(0, -H * 0.4, night ? 90 : 60, '#ff8a3c', night ? 0.55 : 0.3, 0.12)], moves: { kind: 'water', parts: ids, bubbling: true }, contact: { w: W + 16, a: 0.2 }, hint: 'a bubbling pool of glowing lava in a crust of dark rock' };
}, { times: ['night'], main: ROCK, accent: LAVA });

const steamVent = F('steam_vent', 'Steam vent', 'Special', ['vent', 'steam', 'hot'], ({ r, add }) => {
  const W = r.range(40, 52);
  const H = r.range(16, 22);
  const m = add({ name: 'Vent mound', type: 'path', pts: wobble(r, [[-W / 2, 0.5], [-W * 0.3, -H * 0.6], [-W * 0.12, -H], [W * 0.12, -H], [W * 0.3, -H * 0.6], [W / 2, 0.5]], 0.6), sharp: [0, 5], ramp: ASH, tone: 1.7, shade: 0.6, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  shadeSide(add, m.id, { cx: W * 0.4, cy: -H * 0.4, rx: W * 0.26, ry: H * 0.8, ramp: ASH, tone: 2.8, alpha: 0.4 });
  add({ name: 'Vent mouth', type: 'ellipse', e: { cx: 0, cy: -H + 0.5, rx: W * 0.12, ry: 2.2 }, ramp: ROCK, tone: 2.6, shade: 0.3, outline: false });
  for (const [x, y] of [[-W * 0.2, -H * 0.7], [W * 0.18, -H * 0.62], [W * 0.05, -H * 0.35]]) add({ name: 'Sulfur crust', type: 'path', pts: lumpPts(r, x, y, 4, 2.2, 0.2, 9), ramp: GOLD, tone: 1, shade: 0.4, rim: 0.4, clip: m.id });
  const puffs = [];
  const sx = r.range(-3, 3);
  [[0, -H - 6, 6], [sx * 0.6 - 3, -H - 16, 8], [sx + 2, -H - 29, 10]].forEach(([x, y, R], i) => puffs.push(add({ name: 'Steam puff', type: 'path', pts: unionPts([{ x: x - R * 0.4, y, r: R * 0.7 }, { x: x + R * 0.4, y: y - R * 0.2, r: R * 0.75 }, { x, y: y - R * 0.5, r: R * 0.6 }], 26), ramp: ASH, tone: 0.2, shade: 0.3, rim: 0.5, alpha: 0.9 - i * 0.2 }).id));
  for (const k of [-1, 1]) add({ name: 'Crystal', type: 'path', soft: false, pts: [[k * W * 0.36, 0], [k * W * 0.36 - 2, -5], [k * W * 0.36, -9], [k * W * 0.36 + 2, -5]], ramp: GOLD, tone: 0.8, shade: 0.3, gloss: 0.5, rim: 0.4 });
  return { moves: { kind: 'glow', parts: puffs, emits: { kind: 'steam', at: [0, -H] } }, contact: { w: W, a: 0.28 }, hint: 'a hissing steam vent ringed with yellow sulfur crystals' };
}, { main: ASH, accent: GOLD });

const obsidian = F('obsidian', 'Obsidian shards', 'Rocks and formations', ['rock', 'obsidian', 'glass', 'crystal'], ({ r, add, night }) => {
  const n = r.int(4, 6);
  const shards = [];
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1);
    const a = -90 + (u - 0.5) * 70 + r.range(-8, 8);
    const L = r.range(16, 30) * (1 - Math.abs(u - 0.5) * 0.7);
    shards.push({ x: (u - 0.5) * 22, a, L, w: r.range(4.4, 6.4), front: Math.abs(u - 0.5) });
  }
  shards.sort((p, q) => q.front - p.front);
  for (const sh of shards) {
    const c = Math.cos(sh.a * DEG);
    const s = Math.sin(sh.a * DEG);
    const tip = [sh.x + c * sh.L, s * sh.L];
    const nx = -s * sh.w;
    const ny = c * sh.w;
    const pts = [[sh.x + nx, ny], [sh.x + nx * 0.9 + c * sh.L * 0.75, ny * 0.9 + s * sh.L * 0.75], tip, [sh.x - nx * 0.9 + c * sh.L * 0.75, -ny * 0.9 + s * sh.L * 0.75], [sh.x - nx, -ny]];
    const g = add({ name: 'Obsidian', type: 'path', soft: false, pts, ramp: OBS, tone: 1.9, shade: 0.5, rim: 0.6, gloss: 0.6 });
    add({ name: 'Facet', type: 'path', soft: false, pts: [pts[0], pts[1], tip, [sh.x + c * sh.L * 0.4, s * sh.L * 0.4]], ramp: OBS, tone: 1.2, flat: true, outline: false, clip: g.id, alpha: 0.6 });
    add({ name: 'Glint', type: 'line', pts: [[sh.x + nx * 0.4 + c * 3, ny * 0.4 + s * 3], [sh.x + nx * 0.4 + c * sh.L * 0.6, ny * 0.4 + s * sh.L * 0.6]], color: 'rgba(255,255,255,0.65)', w: 1, taper: true, clip: g.id });
  }
  rock(add, r, { x: 0, y: 2, w: 34, h: 10, ramp: ROCK, tone: 2, bands: 0, cracks: 0, top: false, name: 'Base rock' });
  add({ name: 'Sparkle', type: 'path', soft: false, pts: starPts(shards[shards.length - 1].x + 3, -18, 2.6, 0.3, 4), color: '#ffffff', flat: true, outline: false, alpha: 0.9 });
  return { glow: night ? [glowAt(0, -14, 40, '#b89af0', 0.25)] : undefined, contact: { w: 38, a: 0.3 }, hint: 'glassy violet obsidian shards, glinting' };
}, { times: ['night'], main: OBS, accent: ROCK });

const basalt = F('basalt_columns', 'Basalt columns', 'Rocks and formations', ['rock', 'basalt', 'columns', 'platform'], ({ r, add }) => {
  const n = r.int(4, 6);
  const cw = r.range(10, 13);
  const W = n * cw;
  const tops = [];
  for (let i = 0; i < n; i++) tops.push(r.range(16, 40) * (1 - Math.abs(i - (n - 1) / 2) / n * 0.6));
  // (back to front: the tallest behind)
  const order = [...tops.keys()].sort((a, b) => tops[b] - tops[a]);
  for (const i of order) {
    const x0 = -W / 2 + i * cw;
    const h = tops[i];
    const col = add({ name: 'Column', type: 'path', soft: false, pts: [[x0, 0], [x0, -h], [x0 + cw * 0.18, -h - 2.4], [x0 + cw * 0.82, -h - 2.4], [x0 + cw, -h], [x0 + cw, 0]], ramp: ROCK, tone: 1.7 + (i % 2) * 0.2, shade: 0.55, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
    add({ name: 'Face', type: 'path', soft: false, pts: rect(x0 + cw * 0.62, -h, x0 + cw, 0), ramp: ROCK, tone: 2.5, flat: true, outline: false, clip: col.id, alpha: 0.55 });
    add({ name: 'Column top', type: 'path', soft: false, pts: [[x0 + 0.6, -h - 0.4], [x0 + cw * 0.2, -h - 2.4], [x0 + cw * 0.8, -h - 2.4], [x0 + cw - 0.6, -h - 0.4], [x0 + cw * 0.8, -h + 1.6], [x0 + cw * 0.2, -h + 1.6]], ramp: ROCK, tone: 1, shade: 0.3, rim: 0.4, outline: false });
    if (r.chance(0.4)) add({ name: 'Joint', type: 'line', pts: [[x0, -h * r.range(0.3, 0.6)], [x0 + cw, -h * r.range(0.3, 0.6)]], ramp: ROCK, tone: 2.8, w: 0.9, clip: col.id });
  }
  ashMound(add, r, 0, W + 10, 4);
  if (r.chance(0.6)) for (let k = 0; k < 3; k++) add({ name: 'Fern', type: 'path', pts: leafPts(-W / 2 - 4 + k * 2, 0, 8 + k * 2, 2, -120 + k * 25, 0.5), ramp: MOSS, tone: 1.2, shade: 0.4, rim: 0.4 });
  return { contact: { w: W + 8, a: 0.32 }, hint: 'six-sided basalt columns, steps to climb' };
}, { main: ROCK, accent: ASH });

const pumice = F('pumice', 'Ash and pumice', 'Ground', ['ground', 'ash', 'stones'], ({ r, add }) => {
  const W = r.range(60, 76);
  ashMound(add, r, 0, W, r.range(7, 10), 'Ash drift');
  for (let i = 0; i < 6; i++) {
    const x = -W * 0.4 + i * W * 0.16 + r.range(-2, 2);
    const w = r.range(7, 12);
    const s = add({ name: 'Pumice', type: 'path', pts: lumpPts(r, x, -w * 0.35, w / 2, w * 0.36, 0.12, 10, 0), ramp: i % 2 ? ASH : GOLD, tone: i % 2 ? 1.2 : 1.6, shade: 0.5, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
    void s;
  }
  add({ name: 'Ripple', type: 'line', pts: [[-W * 0.4, -3], [-W * 0.2, -5], [0, -3.5]], ramp: ASH, tone: 2.6, w: 0.9, taper: true });
  for (let k = 0; k < 2; k++) add({ name: 'Sprout', type: 'path', pts: leafPts(W * 0.3 + k * 3, -3, 6 + k * 2, 2, -100 + k * 30, 0.4), ramp: MOSS, tone: 1.1, shade: 0.4, rim: 0.4 });
  add({ name: 'Sulfur crystal', type: 'path', soft: false, pts: [[-W * 0.42, -1], [-W * 0.42 - 2, -6], [-W * 0.42, -10], [-W * 0.42 + 2, -6]], ramp: GOLD, tone: 0.8, shade: 0.3, gloss: 0.5, rim: 0.4 });
  return { contact: { w: W, a: 0.18 }, hint: 'a drift of soft grey ash with light pumice stones' };
}, { main: ASH, accent: GOLD });

const lavaFall = F('lava_fall', 'Lava fall', 'Special', ['lava', 'glow', 'big', 'cliff'], ({ r, add, night }) => {
  const W = r.range(70, 84);
  const H = r.range(54, 64);
  const cliff = add({ name: 'Cliff', type: 'path', pts: wobble(r, [[-W / 2, 0], [-W / 2 - 3, -H * 0.5], [-W / 2 + 4, -H], [W / 2 - 4, -H - 2], [W / 2 + 3, -H * 0.5], [W / 2, 0]], 1), sharp: [0, 5, 2, 3], ramp: ROCK, tone: 1.9, shade: 0.6, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  shadeSide(add, cliff.id, { cx: W / 2, cy: -H / 2, rx: W * 0.2, ry: H * 0.7, ramp: ROCK, tone: 2.9, alpha: 0.45 });
  const fx = r.range(-W * 0.1, W * 0.1);
  const fall = add({ name: 'Lava fall', type: 'path', pts: [[fx - 6, -H - 1], [fx + 6, -H - 1], [fx + 8, -H * 0.5], [fx + 11, -2], [fx - 11, -2], [fx - 8, -H * 0.5]], color: melt(0, night), flat: true, outline: false });
  add({ name: 'Hot stream', type: 'path', pts: [[fx - 2, -H], [fx + 2, -H], [fx + 3, -H * 0.5], [fx + 4, -3], [fx - 4, -3], [fx - 3, -H * 0.5]], color: melt(2, night), flat: true, outline: false, clip: fall.id, blur: 0.8 });
  for (let i = 0; i < 3; i++) add({ name: 'Flow line', type: 'line', pts: [[fx - 4 + i * 4, -H + 4], [fx - 5 + i * 5, -H * 0.5], [fx - 7 + i * 7, -4]], color: melt(1, night), w: 1.2, clip: fall.id });
  const pool = add({ name: 'Lava pool', type: 'path', pts: lumpPts(r, fx, -2.5, 22, 4.4, 0.05, 16, 0.6), color: melt(0, night), flat: true, outline: false });
  add({ name: 'Pool crust', type: 'path', pts: lumpPts(r, fx + 12, -2.6, 5, 1.6, 0.1, 9), ramp: ROCK, tone: 2.3, outline: false, clip: pool.id });
  for (const sx of [-1, 1]) rock(add, r, { x: fx + sx * 26, y: 1, w: 14, h: 9, ramp: ROCK, tone: 2, cracks: 0, top: false, name: 'Rock' });
  return { glow: [glowAt(fx, -H * 0.5, night ? 110 : 70, '#ff8a3c', night ? 0.55 : 0.32, 0.1)], moves: { kind: 'water', parts: [fall.id, pool.id], flow: true }, contact: { w: W + 10, a: 0.3 }, hint: 'a ribbon of lava pouring off a dark cliff into a glowing pool' };
}, { times: ['night'], main: ROCK, accent: LAVA });

// ---------- life after the fire ----------
const ashTree = F('ash_tree', 'Charred tree', 'Plants and trees', ['plant', 'tree', 'new growth'], ({ r, rv, add, season }) => {
  const H = r.range(44, 60);
  const lean = r.range(-8, 8);
  const trunk = smoothLine([[0, 0], [lean * 0.4, -H * 0.45], [lean, -H * 0.8]], 3);
  const T = tube(trunk, 3.6, 2, { round0: false });
  add({ name: 'Charred trunk', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: WOOD, tone: 2.3, shade: 0.55, rim: 0.4 });
  const tips = [];
  for (const k of [-1, -0.4, 0.5, 1]) {
    const by = -H * r.range(0.45, 0.75);
    const bx = lean * (-by / H);
    const tip = [bx + k * r.range(12, 18), by - r.range(8, 16)];
    add({ name: 'Bare branch', type: 'path', pts: tube(smoothLine([[bx, by], [(bx + tip[0]) / 2, (by + tip[1]) / 2 - 2], tip], 3), 1.6, 0.8), ramp: WOOD, tone: 2.4, shade: 0.5, rim: 0.4 });
    tips.push(tip);
  }
  const green = season === 'spring' || season === 'summer';
  for (const [x, y] of tips.slice(0, green ? 4 : 2)) {
    for (let k = 0; k < (green ? 3 : 2); k++) add({ name: 'New leaf', type: 'path', pts: leafPts(x, y, rv.range(4, 6), 1.8, -90 + (k - 1) * 45 + rv.range(-10, 10), 0.3), ramp: MOSS, tone: 1 + k * 0.15, shade: 0.4, rim: 0.45 });
  }
  if (green) flower(add, tips[1][0], tips[1][1] - 2, 2.6, 5, 'coral', rv, 'butter');
  ashMound(add, r, 0, 40, 4);
  for (let k = 0; k < 3; k++) add({ name: 'Fern sprout', type: 'path', pts: leafPts(10 + k * 2.4, 0, 7 + k * 2, 2, -115 + k * 28, 0.5), ramp: MOSS, tone: 1.1, shade: 0.4, rim: 0.4 });
  return { contact: { w: 36, a: 0.3 }, moves: { kind: 'sway', parts: [], amp: 0.6 }, hint: 'a charred tree putting out new green leaves; a flower in spring and summer', tags: green ? ['green'] : [] };
}, { seasons: ['spring'], main: WOOD, accent: MOSS });

const pompoms = F('pompom_flowers', 'Pompom flowers', 'Plants and trees', ['plant', 'flowers', 'new growth'], ({ r, rv, add, season }) => {
  const kind = r.pick(['pompom', 'fern']);
  const ids = [];
  if (kind === 'pompom') {
    const H = r.range(24, 32);
    const T = tube([[0, 0], [r.range(-3, 3), -H * 0.6]], 2.4, 1.6, { round0: false });
    add({ name: 'Shrub stem', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: WOOD, tone: 1.6, shade: 0.5, rim: 0.4 });
    const leaves = add({ name: 'Leaves', type: 'path', pts: unionPts([{ x: -8, y: -H * 0.65, r: 8 }, { x: 4, y: -H * 0.75, r: 9 }, { x: 12, y: -H * 0.6, r: 6.5 }, { x: -2, y: -H * 0.9, r: 7 }], 32), ramp: MOSS, tone: 1.4, shade: 0.55, rim: 0.5, texture: 'leaves', seed: r.int(1, 99) });
    ids.push(leaves.id);
    const n = season === 'winter' ? 1 : season === 'spring' ? 5 : 3;
    const spots = [[-8, -H * 0.95], [5, -H * 1.05], [13, -H * 0.82], [-3, -H * 0.72], [8, -H * 0.66]];
    for (const [x, y] of spots.slice(0, n)) {
      const pp = add({ name: 'Pompom', type: 'ellipse', e: { cx: x, cy: y, rx: 4.2, ry: 4 }, ramp: 'coral', tone: 1.1, shade: 0.5, rim: 0.55 });
      for (let k = 0; k < 5; k++) add({ name: 'Stamen', type: 'line', pts: [[x, y], [x + Math.cos((k * 72 - 90) * DEG) * 4.6, y + Math.sin((k * 72 - 90) * DEG) * 4.6]], ramp: 'coral', tone: 0.5, w: 0.7, clip: pp.id });
      add({ name: 'Pollen tips', type: 'path', soft: false, pts: starPts(x, y - 1, 2.6, 0.45, 5), ramp: GOLD, tone: 0.8, outline: false, clip: pp.id, alpha: 0.8 });
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const a = -160 + i * 28 + r.range(-6, 6);
      const L = r.range(16, 22) * (1 - Math.abs(i - 2.5) * 0.08);
      const f = add({ name: 'Frond', type: 'path', pts: leafPts(0, -1, L, 3.4, a, ((a + 90) / 90) * 0.8), ramp: MOSS, tone: 1.15 + (i % 2) * 0.2, shade: 0.5, rim: 0.45 });
      add({ name: 'Frond rib', type: 'line', pts: leafPts(0, -1, L * 0.9, 0.4, a, ((a + 90) / 90) * 0.8).slice(0, 5), ramp: MOSS, tone: 2.2, w: 0.7, clip: f.id });
      ids.push(f.id);
    }
    for (let k = 0; k < 2; k++) add({ name: 'Fiddlehead', type: 'line', pts: arc(-4 + k * 8, -16 - k * 3, 2.2, 2.2, 0, 300, 8), ramp: MOSS, tone: 0.9, w: 1.3 });
  }
  ashMound(add, r, 0, 36, 3);
  return { contact: { w: 32, a: 0.28 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.6 }, name: kind === 'pompom' ? 'Pompom flower shrub' : 'Lava fern', hint: kind === 'pompom' ? 'a shrub of fluffy red pompom flowers, the first to grow on new lava' : 'a young fern unrolling from the ash', tags: season !== 'all' ? [season] : [] };
}, { seasons: ['spring'], main: MOSS, accent: 'coral' });

const magmaCrystal = F('magma_crystal', 'Magma crystals', 'Special', ['crystal', 'glow', 'gem'], ({ r, add, night }) => {
  const n = r.int(3, 5);
  const ids = [];
  for (let i = 0; i < n; i++) {
    const u = i / Math.max(1, n - 1);
    const a = -90 + (u - 0.5) * 60 + r.range(-6, 6);
    const L = r.range(14, 26) * (1 - Math.abs(u - 0.5) * 0.6);
    const x = (u - 0.5) * 18;
    const c = Math.cos(a * DEG);
    const s = Math.sin(a * DEG);
    const w = r.range(3.6, 5);
    const pts = [[x - s * w, c * w], [x - s * w + c * L * 0.8, c * w + s * L * 0.8], [x + c * L, s * L], [x + s * w + c * L * 0.8, -c * w + s * L * 0.8], [x + s * w, -c * w]];
    const g = add({ name: 'Crystal', type: 'path', soft: false, pts, ramp: GOLD, tone: night ? 0.4 : 0.9, shade: 0.4, rim: 0.6, gloss: 0.6 });
    add({ name: 'Inner fire', type: 'line', pts: [[x + c * 2, s * 2], [x + c * L * 0.7, s * L * 0.7]], color: melt(1, night), w: 2.2, taper: true, clip: g.id, blur: 0.6 });
    ids.push(g.id);
  }
  rock(add, r, { x: 0, y: 2, w: 30, h: 10, ramp: ROCK, tone: 2, bands: 0, cracks: 0, top: false, name: 'Base rock' });
  add({ name: 'Sparkle', type: 'path', soft: false, pts: starPts(-6, -20, 2.6, 0.3, 4), color: '#ffffff', flat: true, outline: false });
  add({ name: 'Sparkle', type: 'path', soft: false, pts: starPts(9, -12, 1.8, 0.3, 4), color: '#fff4d8', flat: true, outline: false });
  add({ name: 'Small crystal', type: 'path', soft: false, pts: [[16, 0], [14, -5], [17, -10], [19, -5]], ramp: GOLD, tone: 0.9, shade: 0.4, gloss: 0.5, rim: 0.5 });
  return { glow: [glowAt(0, -12, night ? 60 : 36, '#ffb050', night ? 0.5 : 0.25, 0.06)], moves: { kind: 'glow', parts: ids, pulse: 2.6 }, contact: { w: 32, a: 0.3 }, hint: 'amber crystals glowing with fire inside; brighter at night' };
}, { times: ['night'], main: GOLD, accent: ROCK });

// ---------- people's things: science, safety, goofiness ----------
const observatory = F('observatory', 'Volcano lab', 'Tents and huts', ['building', 'science', 'modern', 'dome'], ({ r, add, night }) => {
  const W = r.range(60, 72);
  const H = r.range(28, 34);
  add({ name: 'Plinth', type: 'path', soft: false, pts: rrect(-W / 2 - 4, -6, W / 2 + 4, 0, 1.5), ramp: ASH, tone: 1.5, shade: 0.5, rim: 0.4 });
  const wall = add({ name: 'Lab walls', type: 'path', soft: false, pts: rrect(-W / 2, -H - 6, W / 2, -6, 3), ramp: 'cream', tone: 0.8, shade: 0.55, rim: 0.5 });
  add({ name: 'Stripe', type: 'path', soft: false, pts: rect(-W, -14, W, -11), ramp: LAVA, tone: 1.4, outline: false, clip: wall.id });
  const dome = add({ name: 'Dome', type: 'path', pts: [[-W * 0.36, -H - 6], ...arc(0, -H - 6, W * 0.36, W * 0.32, 180, 360, 12).slice(1, -1), [W * 0.36, -H - 6]], sharp: [0, 12], ramp: 'slate', tone: 0.8, shade: 0.55, rim: 0.6, gloss: 0.5 });
  add({ name: 'Dome slit', type: 'path', soft: false, pts: rect(-3, -H - 6 - W * 0.32, 3, -H - 7), ...(night ? { color: LIT, flat: true } : { ramp: DEEP, tone: 2 }), outline: false, clip: dome.id });
  add({ name: 'Door', type: 'path', soft: false, pts: rrect(-W * 0.36, -H * 0.7 - 6, -W * 0.36 + 12, -6, 2), ramp: 'slate', tone: 1.3, shade: 0.5, rim: 0.4, edge: 0.3 });
  const win = add({ name: 'Window', type: 'path', soft: false, pts: rrect(W * 0.04, -H * 0.62 - 6, W * 0.36, -H * 0.32 - 6, 3), ...(night ? { color: LIT, flat: true } : { ramp: DEEP, tone: 1.4 }), shade: 0.4, gloss: 0.5, edge: 0.4 });
  void win;
  add({ name: 'Mast', type: 'line', pts: [[W * 0.42, -H - 6], [W * 0.42, -H - 34]], ramp: 'iron', tone: 1.4, w: 1.4 });
  add({ name: 'Mast dish', type: 'ellipse', e: { cx: W * 0.42 + 4, cy: -H - 30, rx: 5, ry: 2.2, a: -30 }, ramp: 'cream', tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.3 });
  const led = add({ name: 'Beacon', type: 'ellipse', e: { cx: W * 0.42, cy: -H - 35, rx: 1.8, ry: 1.8 }, color: night ? '#ffd0d8' : '#ff8a9a', flat: true, outline: false });
  for (const [x, ramp] of [[-W / 2 - 10, LAVA], [W / 2 + 10, GOLD]]) barrel(add, r, { x, h: 14, w: 0.75, ramp, hoop: 'iron', staves: 3, tone: 1.3, name: 'Sample drum' });
  return { glow: night ? [glowAt(W * 0.2, -H * 0.5 - 6, 50, '#ffe6a8', 0.4), glowAt(W * 0.42, -H - 35, 20, '#ff8a9a', 0.5)] : undefined, moves: { kind: 'glow', parts: [led.id], pulse: 1 }, contact: { w: W + 30, a: 0.32 }, hint: 'a little volcano research lab with a dome and a blinking mast; lit at night' };
}, { times: ['night'], main: 'cream', accent: 'slate' });

const seismograph = F('seismograph', 'Seismograph', 'Special', ['science', 'machine', 'modern'], ({ r, add, night }) => {
  add({ name: 'Table', type: 'path', soft: false, pts: rect(-22, -18, 22, -15), ramp: WOOD, tone: 1.2, shade: 0.4, rim: 0.45, texture: 'grain' });
  for (const x of [-19, 19]) add({ name: 'Table leg', type: 'path', soft: false, pts: rect(x - 1.4, -16, x + 1.4, 0), ramp: WOOD, tone: 1.6, shade: 0.4 });
  const box = add({ name: 'Machine', type: 'path', soft: false, pts: rrect(-18, -36, 6, -18, 2.5), ramp: 'slate', tone: 1, shade: 0.55, rim: 0.5, gloss: 0.3 });
  add({ name: 'Drum', type: 'path', soft: false, pts: rrect(-14, -33, 2, -21, 4), ramp: 'paper', tone: 0.5, shade: 0.4, rim: 0.4, clip: box.id });
  add({ name: 'Wiggle line', type: 'line', soft: false, pts: [[-13, -27], [-11, -27], [-10, -31], [-8.5, -23], [-7, -30], [-5.5, -25], [-4, -27], [1, -27]], ramp: LAVA, tone: 1.6, w: 0.9, clip: box.id });
  add({ name: 'Needle arm', type: 'line', pts: [[6, -32], [-2, -27]], ramp: 'iron', tone: 1.2, w: 1.2 });
  add({ name: 'Dial', type: 'ellipse', e: { cx: 0, cy: -40, rx: 5, ry: 5 }, ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.5, cast: 0.3 });
  add({ name: 'Dial needle', type: 'line', pts: [[0, -40], [3, -43]], ramp: LAVA, tone: 1.4, w: 1 });
  const lamp = add({ name: 'Alarm light', type: 'ellipse', e: { cx: -13, cy: -39, rx: 2.6, ry: 2.6 }, color: night ? '#ffe0a0' : '#ff9a48', flat: true, outline: false });
  add({ name: 'Paper roll', type: 'path', pts: [[8, -18], [10, -28], [16, -28], [20, -18]], ramp: 'paper', tone: 0.6, shade: 0.4, rim: 0.4 });
  add({ name: 'Printed wiggle', type: 'line', soft: false, pts: [[10, -22], [12, -24], [13, -20], [15, -25], [16, -21], [18, -22]], ramp: LAVA, tone: 1.6, w: 0.7 });
  crate(add, r, { x: 30, w: 14, h: 12, ramp: WOOD, planks: 2, battens: false, tone: 1.2 });
  return { glow: [glowAt(-13, -39, night ? 30 : 16, '#ff9a48', night ? 0.5 : 0.25)], moves: { kind: 'flicker', parts: [lamp.id], amount: 0.3 }, contact: { w: 56, a: 0.3 }, hint: 'a seismograph scribbling every rumble, its alarm light blinking' };
}, { times: ['night'], main: 'slate', accent: LAVA });

const vaultDoor = F('vault_door', "Villain's vault door", 'Special', ['goofy', 'movie', 'door', 'big'], ({ r, add, night }) => {
  const W = r.range(92, 106);
  const H = r.range(70, 80);
  const face = add({ name: 'Rock face', type: 'path', pts: wobble(r, [[-W / 2, 0], [-W / 2 - 4, -H * 0.5], [-W / 2 + 6, -H * 0.88], [-W * 0.12, -H - 4], [W * 0.18, -H - 1], [W / 2 - 4, -H * 0.86], [W / 2 + 4, -H * 0.45], [W / 2, 0]], 1.2), sharp: [0, 7], ramp: ROCK, tone: 1.9, shade: 0.6, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  shadeSide(add, face.id, { cx: W / 2, cy: -H / 2, rx: W * 0.16, ry: H * 0.7, ramp: ROCK, tone: 2.9, alpha: 0.45 });
  const R = H * 0.34;
  const cy = -R - 6;
  add({ name: 'Door frame', type: 'ellipse', e: { cx: 0, cy, rx: R + 5, ry: R + 5 }, ramp: 'iron', tone: 1.6, shade: 0.5, rim: 0.5, gloss: 0.2 });
  const door = add({ name: 'Vault door', type: 'ellipse', e: { cx: 0, cy, rx: R, ry: R }, ramp: 'iron', tone: 0.9, shade: 0.55, rim: 0.6, gloss: 0.45, cast: 0.4 });
  add({ name: 'Ring', type: 'line', pts: arc(0, cy, R * 0.72, R * 0.72, 0, 360, 28), ramp: 'iron', tone: 2, w: 1.4, clip: door.id });
  for (let k = 0; k < 3; k++) add({ name: 'Wheel spoke', type: 'line', pts: [[Math.cos(k * 60 * DEG) * R * 0.4, cy + Math.sin(k * 60 * DEG) * R * 0.4], [-Math.cos(k * 60 * DEG) * R * 0.4, cy - Math.sin(k * 60 * DEG) * R * 0.4]], ramp: GOLD, tone: 1.2, w: 2.4 });
  add({ name: 'Wheel hub', type: 'ellipse', e: { cx: 0, cy, rx: 4, ry: 4 }, ramp: GOLD, tone: 0.8, shade: 0.4, gloss: 0.5, rim: 0.5 });
  for (const sx of [-1, 1]) add({ name: 'Hazard stripes', type: 'path', soft: false, pts: rect(sx * (R + 9) - 4, cy - R, sx * (R + 9) + 4, -6), ramp: GOLD, tone: 0.9, shade: 0.4, rim: 0.4, texture: 'stripes' });
  const lamps = [];
  for (const sx of [-1, 1]) lamps.push(add({ name: 'Warning lamp', type: 'ellipse', e: { cx: sx * (R + 9), cy: cy - R - 4, rx: 3.4, ry: 3.4 }, color: night ? '#ffd0c0' : '#ff7a5a', flat: true, outline: false }).id);
  add({ name: 'Doormat', type: 'path', soft: false, pts: [[-16, 0], [-13, -3.5], [13, -3.5], [16, 0]], ramp: LAVA, tone: 1.6, shade: 0.4, rim: 0.4, texture: 'weave' });
  add({ name: 'Doormat star', type: 'path', soft: false, pts: starPts(0, -1.8, 2.2, 0.45, 5), ramp: GOLD, tone: 0.8, outline: false });
  return { glow: night ? [glowAt(-(R + 9), cy - R - 4, 30, '#ff7a5a', 0.5), glowAt(R + 9, cy - R - 4, 30, '#ff7a5a', 0.5)] : undefined, moves: { kind: 'hinge', parts: [door.id], pivot: [-R, cy], open: [0, 100], spin: true }, contact: { w: W, a: 0.3 }, hint: "a cartoon villain's round vault door set in the volcano rock (with a welcome mat)" };
}, { times: ['night'], main: ROCK, accent: 'iron' });

const roast = F('lava_roast', 'Lava roast', 'Special', ['goofy', 'food', 'cooking', 'glow'], ({ r, add, night }) => {
  const W = r.range(54, 64);
  const s = add({ name: 'Cracked rock', type: 'path', pts: wobble(r, [[-W / 2, 0.5], [-W * 0.4, -9], [-W * 0.1, -12], [W * 0.2, -11], [W / 2, 0.5]], 0.6), sharp: [0, 4], ramp: ROCK, tone: 1.9, shade: 0.55, rim: 0.5 });
  glowCrack(add, r, s.id, [[-W * 0.3, -2], [-W * 0.1, -7], [W * 0.08, -4], [W * 0.3, -9]], night, 2.4);
  const kind = r.pick(['sausages', 'marshmallows']);
  for (let i = 0; i < 2; i++) {
    const x0 = -W * 0.42 + i * 10;
    const stick = [[x0 - 6, -2], [x0 + 18, -30 - i * 4]];
    add({ name: 'Roasting stick', type: 'line', pts: stick, ramp: WOOD, tone: 1.5, w: 1.4 });
    const tx = x0 + 18;
    const ty = -30 - i * 4;
    if (kind === 'sausages') add({ name: 'Sausage', type: 'path', pts: turn(tube([[tx - 2, ty + 2], [tx + 8, ty - 4]], 2.6, 2.6), 0, tx, ty), ramp: LAVA, tone: 1.5, shade: 0.5, rim: 0.5, gloss: 0.4 });
    else {
      add({ name: 'Marshmallow', type: 'path', soft: false, pts: turn(rrect(tx, ty - 3.4, tx + 7, ty + 3.4, 2.4), -30, tx + 3.5, ty), ramp: 'cream', tone: 0.4, shade: 0.4, rim: 0.4 });
      add({ name: 'Toasty side', type: 'path', soft: false, pts: turn(rrect(tx + 3.5, ty - 3.4, tx + 7, ty + 3.4, 2), -30, tx + 3.5, ty), ramp: GOLD, tone: 1.6, outline: false });
    }
  }
  add({ name: 'Picnic plate', type: 'ellipse', e: { cx: W * 0.32, cy: -12.5, rx: 7, ry: 1.8 }, ramp: 'cream', tone: 0.6, shade: 0.4, rim: 0.5, cast: 0.3 });
  pot(add, r, { x: W * 0.45, h: 9, w: 0.7, kind: 'tall', ramp: LAVA, tone: 1.2, name: 'Ketchup' });
  return { glow: [glowAt(0, -6, night ? 60 : 36, '#ff9a48', night ? 0.45 : 0.22, 0.15)], contact: { w: W, a: 0.25 }, name: kind === 'sausages' ? 'Lava sausage roast' : 'Lava marshmallow roast', hint: 'sticks propped over a glowing lava crack, roasting snacks (goofy)' };
}, { times: ['night'], main: ROCK, accent: LAVA });

const lavaLamp = F('lava_lamp', 'Giant lava lamp', 'Special', ['goofy', 'lamp', 'glow', 'retro'], ({ r, add, night }) => {
  const col = r.pick([['coral', OBS], [GOLD, LAVA], [MOSS, 'sky']]);
  const H = r.range(56, 66);
  add({ name: 'Base', type: 'path', pts: [[-13, 0], [-9, -14], [9, -14], [13, 0]], sharp: [0, 3], ramp: 'brass', tone: 1.1, shade: 0.55, rim: 0.55, gloss: 0.5 });
  const glass = add({ name: 'Glass', type: 'path', pts: [[-9, -14], [-12, -H * 0.55], [-6, -H + 8], [6, -H + 8], [12, -H * 0.55], [9, -14]], sharp: [0, 5], ramp: col[1], tone: night ? 0.6 : 1, shade: 0.4, rim: 0.5, gloss: 0.6, alpha: 0.95 });
  const blobs = [];
  for (const [x, y, rr] of [[-2, -20, 5.5], [3, -H * 0.5, 4.2], [-3, -H * 0.68, 3.2], [1, -H + 14, 2.4]]) blobs.push(add({ name: 'Wax blob', type: 'path', pts: lumpPts(r, x, y, rr, rr * 1.2, 0.12, 12), ramp: col[0], tone: night ? 0.5 : 0.9, shade: 0.4, rim: 0.5, gloss: 0.5, clip: glass.id }).id);
  add({ name: 'Cap', type: 'path', pts: [[-6, -H + 8.5], [-4, -H], [4, -H], [6, -H + 8.5]], sharp: [0, 3], ramp: 'brass', tone: 1, shade: 0.5, rim: 0.55, gloss: 0.5, cast: 0.3 });
  add({ name: 'Glass shine', type: 'line', pts: [[-8, -18], [-10, -H * 0.5], [-5, -H + 12]], color: 'rgba(255,255,255,0.5)', w: 1.4, taper: true, clip: glass.id });
  add({ name: 'Base band', type: 'path', soft: false, pts: rect(-12, -7, 12, -5), ramp: col[0], tone: 1, outline: false });
  add({ name: 'Cord', type: 'line', pts: [[10, -3], [18, 0], [26, -1]], ramp: 'iron', tone: 1.8, w: 1 });
  add({ name: 'Plug', type: 'path', soft: false, pts: rrect(25, -3.4, 30, 0.4, 1), ramp: 'cream', tone: 0.7, shade: 0.4, rim: 0.4 });
  return { glow: [glowAt(0, -H * 0.5, night ? 70 : 40, '#ff9ab8', night ? 0.45 : 0.22)], moves: { kind: 'glow', parts: blobs, rise: true }, contact: { w: 28, a: 0.3 }, hint: 'a giant retro lava lamp, its wax blobs drifting up' };
}, { times: ['night'], main: 'brass', accent: 'coral' });

const stoneBridge = F('stone_bridge', 'Stone bridge', 'Bridges', ['bridge', 'stone', 'lava', 'platform'], ({ r, add, night }) => {
  const W = r.range(84, 100);
  const pool = add({ name: 'Lava stream', type: 'path', pts: lumpPts(r, 0, -2, W * 0.36, 3.2, 0.05, 14, 0.6), color: melt(0, night), flat: true, outline: false });
  add({ name: 'Hot middle', type: 'path', pts: lumpPts(r, 0, -2, W * 0.2, 1.4, 0.08, 10), color: melt(2, night), flat: true, outline: false, clip: pool.id, blur: 0.8 });
  const outer = [[-W / 2, 0], [-W / 2, -18], [-W * 0.2, -24], [W * 0.2, -24], [W / 2, -18], [W / 2, 0], [W * 0.3, 0], [W * 0.26, -8], [W * 0.1, -14], [-W * 0.1, -14], [-W * 0.26, -8], [-W * 0.3, 0]];
  const b = add({ name: 'Bridge', type: 'path', pts: outer, sharp: [0, 1, 4, 5, 6, 11], ramp: ROCK, tone: 1.6, shade: 0.6, rim: 0.5, texture: 'blocks', seed: r.int(1, 99) });
  add({ name: 'Glow underneath', type: 'path', pts: outer.slice(6), ramp: LAVA, tone: 1, flat: true, outline: false, clip: b.id, alpha: 0.35, blur: 2 });
  add({ name: 'Walkway', type: 'path', soft: false, pts: [[-W / 2 - 2, -18], [-W * 0.2, -24.5], [W * 0.2, -24.5], [W / 2 + 2, -18], [W / 2 + 2, -15.5], [W * 0.2, -22], [-W * 0.2, -22], [-W / 2 - 2, -15.5]], ramp: ROCK, tone: 1.1, shade: 0.4, rim: 0.5, cast: 0.4 });
  for (const sx of [-1, 1]) add({ name: 'Post', type: 'path', soft: false, pts: rrect(sx * (W / 2 - 3) - 3, -30, sx * (W / 2 - 3) + 3, -17, 1.4), ramp: ROCK, tone: 1.3, shade: 0.5, rim: 0.45 });
  for (const sx of [-1, 1]) add({ name: 'Post cap', type: 'ellipse', e: { cx: sx * (W / 2 - 3), cy: -31, rx: 4, ry: 1.8 }, ramp: ROCK, tone: 0.9, shade: 0.4, rim: 0.5 });
  add({ name: 'Keystone', type: 'path', soft: false, pts: [[-3, -14], [3, -14], [4, -21], [-4, -21]], ramp: ROCK, tone: 1.1, shade: 0.4, rim: 0.4, clip: b.id });
  for (const sx of [-1, 1]) rock(add, r, { x: sx * (W / 2 + 6), y: 1, w: 12, h: 8, ramp: ROCK, tone: 2, cracks: 0, top: false, name: 'Rock' });
  add({ name: 'Lava bubble', type: 'ellipse', e: { cx: -W * 0.1, cy: -2.4, rx: 2, ry: 1.4 }, color: melt(2, night), flat: true, outline: false, clip: pool.id });
  return { glow: [glowAt(0, -4, night ? 70 : 44, '#ff8a3c', night ? 0.45 : 0.24, 0.1)], contact: { w: W, a: 0.25 }, hint: 'a stone arch bridge over a glowing lava stream' };
}, { times: ['night'], main: ROCK, accent: LAVA });

const hazardSign = F('hazard_sign', 'Hazard sign', 'Signs', ['sign', 'warning', 'modern'], ({ r, add }) => {
  const kind = r.pick(['hot', 'trail']);
  if (kind === 'hot') {
    add({ name: 'Post', type: 'path', soft: false, pts: rect(-1.6, -38, 1.6, 0), ramp: 'iron', tone: 1.2, shade: 0.5, rim: 0.45 });
    const c = -42;
    const t = add({ name: 'Warning sign', type: 'path', pts: [[0, c - 16], [-16, c + 11], [16, c + 11]], sharp: [0, 1, 2], ramp: GOLD, tone: 1, shade: 0.5, rim: 0.5, gloss: 0.2 });
    add({ name: 'Border', type: 'line', soft: false, pts: [[0, c - 12], [-12.4, c + 8.6], [12.4, c + 8.6], [0, c - 12]], ramp: DEEP, tone: 2.2, w: 1.4, clip: t.id });
    flame(add, 0, c + 7, 12, 8, { cols: ['#e67c4d', '#ff9a48', '#ffd06a'] });
  } else {
    post(add, r, { h: 46, w: 4.4, ramp: WOOD, tone: 1.6 });
    [[-1, -40, LAVA], [1, -28, MOSS]].forEach(([dir, y, ramp]) => {
      const b = add({ name: 'Arrow board', type: 'path', soft: false, pts: turn([[0, y - 4], [dir * 26, y - 4], [dir * 31, y], [dir * 26, y + 4], [0, y + 4]], r.range(-4, 4), 0, y), ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
      add({ name: 'Painted mark', type: 'path', soft: false, pts: dir < 0 ? [[-10, y + 3], [-14, y - 3], [-18, y + 3]] : [[8, y + 3], [12, y - 3], [16, y + 3]], ramp, tone: 1.2, outline: false, clip: b.id });
    });
  }
  ashMound(add, r, 0, 24, 3);
  rock(add, r, { x: 9, w: 9, h: 6, ramp: ROCK, tone: 2, cracks: 0, top: false });
  for (const x of [-14, 18]) {
    add({ name: 'Marker stake', type: 'path', soft: false, pts: rect(x - 1.2, -12, x + 1.2, 0), ramp: WOOD, tone: 1.5, shade: 0.4 });
    add({ name: 'Marker flag', type: 'path', soft: false, pts: [[x + 1, -12], [x + 7, -10], [x + 1, -8]], ramp: LAVA, tone: 1.2, shade: 0.3, rim: 0.4 });
  }
  return { contact: { w: 24, a: 0.3 }, name: kind === 'hot' ? 'Hot ground sign' : 'Crater trail sign', hint: 'a sign warning of hot ground, or pointing to the crater' };
}, { main: GOLD, accent: 'iron' });

const railing = F('safety_rail', 'Safety railing', 'Fences', ['fence', 'metal', 'safety', 'modern'], ({ r, add }) => {
  const n = r.pick([3, 4]);
  const gap = r.range(26, 32);
  const W = gap * (n - 1);
  const xs = Array.from({ length: n }, (_, i) => -W / 2 + i * gap);
  for (const x of xs) {
    add({ name: 'Post', type: 'path', soft: false, pts: rect(x - 1.8, -30, x + 1.8, 0), ramp: 'iron', tone: 1.2, shade: 0.5, rim: 0.5, gloss: 0.3 });
    add({ name: 'Post band', type: 'path', soft: false, pts: rect(x - 2, -26, x + 2, -22), ramp: GOLD, tone: 0.9, outline: false });
    add({ name: 'Post cap', type: 'ellipse', e: { cx: x, cy: -30.5, rx: 2.6, ry: 1.6 }, ramp: 'iron', tone: 0.8, gloss: 0.4 });
  }
  add({ name: 'Top rail', type: 'path', soft: false, pts: rect(-W / 2 - 2, -29, W / 2 + 2, -26.5), ramp: 'iron', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.3 });
  const chains = [];
  for (let i = 0; i < n - 1; i++) chains.push(add({ name: 'Chain', type: 'line', pts: sagLine([xs[i], -16], [xs[i + 1], -16], 5, 8), ramp: GOLD, tone: 1.4, w: 1.4 }).id);
  rock(add, r, { x: xs[0] - 6, w: 11, h: 7, ramp: ROCK, tone: 2, cracks: 0, top: false });
  return { contact: { w: W + 8, a: 0.25 }, moves: { kind: 'rope', parts: chains, sag: 5 }, hint: 'a metal safety railing with a sagging chain, yellow-banded posts' };
}, { main: 'iron', accent: GOLD });

const torch = F('obsidian_torch', 'Obsidian torch', 'Lamps and braziers', ['fire', 'light', 'stone'], ({ r, add, night }) => {
  const kind = r.pick(['pillar', 'lantern']);
  if (kind === 'pillar') {
    const col = add({ name: 'Pillar', type: 'path', pts: [[-7, 0], [-5.5, -32], [5.5, -32], [7, 0]], sharp: [0, 3], ramp: OBS, tone: 1.8, shade: 0.5, rim: 0.6, gloss: 0.5 });
    add({ name: 'Facet', type: 'path', soft: false, pts: [[-5.5, -32], [-1, -32], [-2, 0], [-7, 0]], ramp: OBS, tone: 1.2, flat: true, outline: false, clip: col.id, alpha: 0.5 });
    const { pts, sharp } = sym([[0, -32], [-10, -32], [-8, -36], [0, -37]], 0, [1]);
    add({ name: 'Bowl', type: 'path', pts, sharp, ramp: ROCK, tone: 1.6, shade: 0.5, rim: 0.5 });
    flame(add, 0, -36, 18, 12);
    add({ name: 'Plinth', type: 'path', soft: false, pts: rrect(-10, -4, 10, 0, 1.5), ramp: ROCK, tone: 1.8, shade: 0.5, rim: 0.4 });
  } else {
    const st = add({ name: 'Stone lantern', type: 'path', soft: false, pts: rrect(-8, -26, 8, -8, 2), ramp: ROCK, tone: 1.7, shade: 0.55, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
    add({ name: 'Fire window', type: 'path', soft: false, pts: rrect(-4.5, -22, 4.5, -12, 2), color: melt(night ? 2 : 1, night), flat: true, outline: false, clip: st.id });
    add({ name: 'Roof', type: 'path', pts: [[0, -34], [-12, -25], [12, -25]], sharp: [1, 2], ramp: ROCK, tone: 1.4, shade: 0.5, rim: 0.5, cast: 0.4 });
    add({ name: 'Stem', type: 'path', soft: false, pts: rect(-3, -8, 3, -3), ramp: ROCK, tone: 1.9, shade: 0.5 });
    add({ name: 'Base', type: 'path', soft: false, pts: rrect(-9, -4, 9, 0, 1.5), ramp: ROCK, tone: 1.6, shade: 0.5, rim: 0.4 });
  }
  for (const sx of [-1, 1]) rock(add, r, { x: sx * 14, w: 9, h: 6, ramp: ROCK, tone: 2, cracks: 0, top: false, cel: false, name: 'Stone' });
  for (let k = 0; k < 3; k++) add({ name: 'Fern', type: 'path', pts: leafPts(18 + k * 2, 0, 6 + k * 2, 1.8, -115 + k * 28, 0.4), ramp: MOSS, tone: 1.15, shade: 0.4, rim: 0.4 });
  add({ name: 'Ember', type: 'path', soft: false, pts: [[2, kind === 'pillar' ? -58 : -38], [3, kind === 'pillar' ? -60 : -40], [4, kind === 'pillar' ? -58 : -38], [3, kind === 'pillar' ? -56 : -36]], color: '#ffd878', flat: true, outline: false });
  return { glow: [glowAt(0, kind === 'pillar' ? -44 : -17, night ? 80 : 46, '#ffa050', night ? 0.5 : 0.28, 0.2)], moves: { kind: 'flicker', amount: 0.22 }, contact: { w: 22, a: 0.3 }, name: kind === 'pillar' ? 'Obsidian torch' : 'Stone fire lantern', hint: 'a fire burning on obsidian; brighter at night' };
}, { times: ['night'], main: OBS, accent: ROCK });

const urns = F('fire_urns', 'Glazed urns', 'Pots and jars', ['pot', 'glaze', 'breakable'], ({ r, add }) => {
  pot(add, r, { x: -10, h: r.range(26, 30), w: 0.8, kind: 'urn', ramp: OBS, tone: 1.5, band: { at: 0.4, h: 4, ramp: LAVA, pat: GOLD }, pattern: 'waves', lid: GOLD, name: 'Fire-glazed urn' });
  pot(add, r, { x: 11, h: r.range(18, 22), w: 0.9, kind: 'round', ramp: LAVA, tone: 1.5, band: { at: 0.45, h: 3, ramp: ROCK, pat: GOLD }, pattern: 'zigzag', handles: 'ears', name: 'Red pot' });
  pot(add, r, { x: 25, h: 10, w: 1.1, kind: 'round', ramp: ASH, tone: 1.3, name: 'Ash bowl' });
  return { contact: { w: 50, a: 0.3 }, moves: { kind: 'breakable', pieces: 4 }, hint: 'urns glazed in fire colours; they break' };
}, { main: OBS, accent: LAVA });

const sampleCrates = F('sample_crates', 'Sample crates', 'Barrels and crates', ['crate', 'science', 'breakable'], ({ r, add }) => {
  const mark = (x, y) => ({ type: 'path', soft: false, pts: [[x, y - 4.6], [x - 4.6, y + 3.4], [x + 4.6, y + 3.4]], ramp: GOLD, tone: 0.9 });
  crate(add, r, { x: -8, w: 30, h: 22, ramp: WOOD, planks: 3, battens: true, rope: true, mark, tone: 1.3 });
  crate(add, r, { x: -6, y: -22, w: 20, h: 15, ramp: WOOD, planks: 2, battens: true, tone: 1.15 });
  const jar = add({ name: 'Sample jar', type: 'path', soft: false, pts: rrect(14, -14, 22, 0, 2), ramp: 'sky', tone: 0.4, shade: 0.3, gloss: 0.6, alpha: 0.9 });
  add({ name: 'Glowing rock', type: 'path', pts: lumpPts(r, 18, -4, 3, 2.4, 0.15, 9), ramp: LAVA, tone: 1, flat: true, outline: false, clip: jar.id });
  add({ name: 'Jar lid', type: 'path', soft: false, pts: rrect(13.4, -16, 22.6, -13.4, 1), ramp: 'iron', tone: 1.1, shade: 0.4, gloss: 0.4 });
  add({ name: 'Label', type: 'path', soft: false, pts: rect(15, -10, 21, -7), ramp: 'paper', tone: 0.6, outline: false, clip: jar.id });
  return { contact: { w: 50, a: 0.3 }, moves: { kind: 'breakable', pieces: 5 }, hint: 'crates of rock samples and a jar with a glowing pebble' };
}, { main: WOOD, accent: GOLD });

export const FAMILIES = [lavaRock, cooledLava, lavaPool, steamVent, obsidian, basalt, pumice, lavaFall, ashTree, pompoms, magmaCrystal, observatory, seismograph, vaultDoor, roast, lavaLamp, stoneBridge, hazardSign, railing, torch, urns, sampleCrates];

// ---------- backgrounds ----------
export const SKY_HOURS = {
  dawn: [[0, '#5a5a9a'], [0.5, '#c88aa0'], [0.82, '#f6a890'], [1, '#ffcaa0']],
  day: [[0, '#6a90c4'], [0.55, '#a8bcd8'], [0.85, '#e0d4d4'], [1, '#f4dcc8']],
  golden: [[0, '#5a6aa8'], [0.5, '#d89a88'], [0.82, '#ff9a6a'], [1, '#ffc088']],
  dusk: [[0, '#2a2466'], [0.45, '#8a4a80'], [0.78, '#ff6e54'], [1, '#ff9a60']],
  night: [[0, '#140f2e'], [0.6, '#2a1c4a'], [1, '#5a2a4a']],
};
const LIGHTS = {
  dawn: { tint: '#ff8a8a', a: 0.14, sun: { x: 0.18, y: 0.58, r: 14, c: '#ffd8b8' } },
  day: { tint: '#ffb4a0', a: 0.06, sun: { x: 0.72, y: 0.16, r: 12, c: '#fff4e4' } },
  golden: { tint: '#ff8a40', a: 0.18, sun: { x: 0.84, y: 0.46, r: 16, c: '#ffd0a0' } },
  dusk: { tint: '#7a3a70', a: 0.3, sun: { x: 0.86, y: 0.62, r: 18, c: '#ff9a7a' } },
  night: { tint: '#1a1440', a: 0.5, moon: { x: 0.2, y: 0.15, r: 8, c: '#f0e8ff' } },
};
function lavaStreak(add, pts, w = 3) {
  add({ name: 'Lava glow', type: 'line', pts, color: '#ff8a3c', w: w * 2.6, alpha: 0.45, blur: 1.4 });
  add({ name: 'Lava', type: 'line', pts, color: '#ffb050', w, taper: true });
}
// Lights for glowing lava at every hour (stronger toward night).
const lavaLamps = (list) => Object.fromEntries(Object.entries(LIGHTS).map(([h, v]) => [h, { ...v, lamps: list.map((l) => ({ ...l, k: l.k * ({ dawn: 0.7, day: 0.45, golden: 0.7, dusk: 0.9, night: 1 })[h] })) }]));

const volcanoBg = bgFamily(THEME, 'volcano', 'The volcano', (s, seed) => {
  const W = VIEW.w;
  const cone = layerBench();
  bodyUnder(cone.add, lineOf(() => 0, W, 40), W, 160, { name: 'Plain', ramp: ROCK, tone: 1.3 });
  const cx = 300;
  cone.add({ name: 'Volcano', type: 'path', pts: [[cx - 170, 2], [cx - 90, -50], [cx - 40, -96], [cx - 20, -104], [cx + 20, -104], [cx + 46, -94], [cx + 100, -48], [cx + 180, 2]], ramp: ROCK, tone: 1.4, flat: true, outline: false });
  cone.add({ name: 'Volcano shade', type: 'path', pts: [[cx + 18, -103], [cx + 46, -94], [cx + 100, -48], [cx + 180, 2], [cx + 40, 2], [cx + 22, -60]], ramp: ROCK, tone: 2, flat: true, outline: false });
  lavaStreak(cone.add, [[cx - 6, -102], [cx - 14, -76], [cx - 30, -50], [cx - 40, -20], [cx - 54, 0]], 3.4);
  lavaStreak(cone.add, [[cx + 8, -102], [cx + 16, -70], [cx + 30, -40], [cx + 36, -10]], 2.6);
  cone.add({ name: 'Crater glow', type: 'ellipse', e: { cx, cy: -104, rx: 22, ry: 4 }, color: '#ffb050', flat: true, outline: false, blur: 1.4 });
  for (const [dx, dy, R, a] of [[-6, -116, 12, 0.9], [8, -132, 16, 0.85], [-4, -152, 20, 0.75], [14, -172, 24, 0.6]]) cone.add({ name: 'Ash plume', type: 'path', pts: unionPts([{ x: cx + dx - R * 0.5, y: dy, r: R * 0.7 }, { x: cx + dx + R * 0.5, y: dy - R * 0.15, r: R * 0.75 }, { x: cx + dx, y: dy - R * 0.45, r: R * 0.65 }], 28), ramp: ASH, tone: 0.9, flat: true, outline: false, alpha: a });
  const hills = hillLayer(s + 2, W, { amp: 10, ramp: ROCK, tone: 1.8, dark: 2.4, waves: [2, 3] });
  const r = seeded(s + 3);
  const lamps = [];
  for (let i = 0; i < 4; i++) {
    const x = (i + r.range(0.2, 0.8)) * (W / 4);
    const y = hills.top(x) + 6;
    lavaStreak(hills.add, [[x - 14, y], [x - 4, y + 3], [x + 8, y + 1], [x + 18, y + 5]], 2.2);
    lamps.push({ layer: 'hills', x, y: y + 2, r: 34, c: '#ff8a3c', k: 0.5 });
  }
  const near = hillLayer(s + 4, W, { amp: 5, ramp: ASH, tone: 2.1, dark: 2.6, waves: [2, 5] });
  alongTop(near, s + 5, W, { n: 5, gap: 70, draw: (add, x, y, rr) => { for (let k = 0; k < 4; k++) add({ name: 'Fern', type: 'path', pts: leafPts(x + k * 2.6, y + 4, rr.range(8, 13), 2.2, -130 + k * 26, 0.5), ramp: MOSS, tone: 1.4, flat: true, outline: false }); } });
  alongTop(near, s + 6, W, { n: 3, gap: 140, draw: (add, x, y, rr) => rock(add, rr, { x, y: y + 6, w: rr.range(16, 24), h: rr.range(10, 14), ramp: ROCK, tone: 2.1, cracks: 0 }) });
  const fg = layerBench();
  fg.add({ name: 'Basalt', type: 'path', soft: false, pts: [[-20, 2], [-20, -96], [-4, -100], [6, -96], [6, -58], [20, -62], [30, -58], [30, -20], [46, -24], [56, -20], [56, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Rock', type: 'path', pts: [[420, 2], [436, -24], [470, -36], [500, -30], [500, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'volcano', name: 'The volcano', seed, tags: ['volcano', 'lava', 'smoke'], hint: 'a big cone volcano with lava trickling down, glowing cracks and young ferns in front',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 1, W, { n: 2, y: -90, scale: 0.9, ramp: ASH, under: ROCK, flat: 0.45, alpha: 0.8 }) },
      { id: 'cone', name: 'Volcano', depth: 0.2, scroll: 0.22, y: 200, w: W, haze: 0.35, shapes: cone.shapes },
      { id: 'hills', name: 'Lava hills', depth: 0.55, scroll: 0.55, y: 228, w: W, haze: 0.1, shapes: hills.shapes },
      { id: 'near', name: 'Ash and ferns', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['cone', 'hills'], colour: '#e8c8c0', alpha: 0.4, y: 206, h: 16, kind: 'smoke' }],
    foreground: [{ id: 'basalt', name: 'Basalt columns', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: lavaLamps([{ layer: 'cone', x: cx, y: -100, r: 50, c: '#ff8a3c', k: 0.7 }, ...lamps]),
    seasons: { spring: { layers: { near: alongTopShapes(near, s + 7, W) } } },
  });
});
// (spring: more ferns along a layer)
function alongTopShapes(layer, seed, w) {
  const out = [];
  const r = seeded(seed);
  for (let i = 0; i < 6; i++) {
    const x = (i + r.range(0.1, 0.9)) * (w / 6);
    const y = layer.top(x) + 5;
    for (let k = 0; k < 3; k++) out.push({ id: `f${out.length + 1}`, name: 'Spring fern', type: 'path', pts: leafPts(x + k * 2.6, y, r.range(8, 12), 2.2, -128 + k * 28, 0.5).map(([a, b]) => [Math.round(a * 10) / 10, Math.round(b * 10) / 10]), ramp: MOSS, tone: 1.1, flat: true, outline: false });
  }
  return out;
}

const fieldsBg = bgFamily(THEME, 'fields', 'Lava fields', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 4, h: 50, ramp: ROCK, tone: 1, dark: 1.5, round: 0.4, edge: 1.6 });
  const plain = layerBench();
  bodyUnder(plain.add, lineOf((x) => -2 * Math.sin((2 * Math.PI * 2 * x) / W), W, 12), W, 160, { name: 'Crust', ramp: ROCK, tone: 1.7 });
  const r = seeded(s + 2);
  const lamps = [];
  for (let k = 0; k < 2; k++) {
    const y0 = 6 + k * 14;
    const pts = [];
    for (let i = 0; i <= 12; i++) pts.push([(i / 12) * W, y0 + 3 * Math.sin(i * 1.3 + k * 2 + r.range(0, 1))]);
    lavaStreak(plain.add, pts, 3 + k);
    for (let i = 0; i < 3; i++) lamps.push({ layer: 'plain', x: (i + 0.5) * (W / 3) + k * 40, y: y0, r: 30, c: '#ff8a3c', k: 0.4 });
  }
  const near = hillLayer(s + 3, W, { amp: 4, ramp: ROCK, tone: 2, dark: 2.5, waves: [3, 4] });
  alongTop(near, s + 4, W, {
    n: 3, gap: 140, draw: (add, x, y, rr) => {
      add({ name: 'Vent', type: 'path', pts: [[x - 12, y + 4], [x - 5, y - 6], [x + 5, y - 6], [x + 12, y + 4]], ramp: ASH, tone: 1.8, flat: true, outline: false });
      for (const [dy, R, a] of [[-12, 6, 0.8], [-22, 8, 0.6], [-34, 10, 0.4]]) add({ name: 'Steam', type: 'ellipse', e: { cx: x + rr.range(-3, 3), cy: y + dy, rx: R, ry: R * 0.8 }, ramp: ASH, tone: 0.2, flat: true, outline: false, alpha: a });
    },
  });
  const fg = layerBench();
  for (let i = 0; i < 5; i++) {
    const x = -10 + i * 13;
    const h = 60 + ((i * 37) % 50);
    fg.add({ name: 'Basalt column', type: 'path', soft: false, pts: [[x, 2], [x, -h], [x + 3, -h - 3], [x + 10, -h - 3], [x + 13, -h], [x + 13, 2]], ramp: DEEP, tone: 2.7 - (i % 2) * 0.1, flat: true, outline: false });
  }
  return bgSet({
    theme: THEME, id: 'fields', name: 'Lava fields', seed, tags: ['lava', 'plain', 'vents'], hint: 'a wide crust of cooled lava with glowing rivers and steaming vents',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Smoky clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 5, W, { n: 3, y: -90, scale: 1, ramp: ASH, under: ROCK, flat: 0.5, alpha: 0.85 }) },
      { id: 'far', name: 'Far peaks', depth: 0.15, scroll: 0.2, y: 196, w: W, haze: 0.45, shapes: far.shapes },
      { id: 'plain', name: 'Lava rivers', depth: 0.5, scroll: 0.5, y: 212, w: W, haze: 0.08, shapes: plain.shapes },
      { id: 'near', name: 'Steam vents', depth: 0.85, scroll: 0.85, y: 254, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'plain'], colour: '#f0c8b8', alpha: 0.45, y: 204, h: 14, kind: 'heat' }],
    foreground: [{ id: 'columns', name: 'Basalt columns', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: lavaLamps(lamps),
  });
});

const calderaBg = bgFamily(THEME, 'caldera', 'Obsidian caldera', (s, seed) => {
  const W = VIEW.w;
  const rim = mountainLayer(s + 1, W, { peaks: 5, h: 70, ramp: ROCK, tone: 1.3, dark: 2, round: 0.25, edge: 2 });
  const lake = layerBench();
  bodyUnder(lake.add, lineOf(() => 0, W, 40), W, 160, { name: 'Crater floor', ramp: ROCK, tone: 1.9 });
  lake.add({ name: 'Lava lake', type: 'path', soft: false, pts: [...lineOf((x) => 2 + 1.5 * Math.sin((2 * Math.PI * 3 * x) / W), W, 12), ...lineOf((x) => 22 + 2 * Math.sin((2 * Math.PI * 2 * x) / W), W, 12).reverse()], color: '#ff8a3c', flat: true, outline: false });
  lake.add({ name: 'Hot band', type: 'path', soft: false, pts: rect(0, 8, W, 14), color: '#ffc060', flat: true, outline: false, alpha: 0.8 });
  const r = seeded(s + 2);
  for (let i = 0; i < 7; i++) lake.add({ name: 'Crust plate', type: 'path', pts: lumpPts(r, (i + 0.5) * (W / 7), r.range(6, 18), r.range(8, 16), r.range(2, 3.5), 0.15, 10), ramp: ROCK, tone: 2.3, flat: true, outline: false });
  const near = hillLayer(s + 3, W, { amp: 6, ramp: ROCK, tone: 2, dark: 2.5, waves: [2, 3] });
  alongTop(near, s + 4, W, {
    n: 4, gap: 100, draw: (add, x, y, rr) => {
      for (let k = 0; k < 3; k++) {
        const a = -90 + (k - 1) * 22;
        const L = rr.range(14, 24);
        const c = Math.cos(a * DEG);
        const sn = Math.sin(a * DEG);
        add({ name: 'Obsidian spike', type: 'path', soft: false, pts: [[x + (k - 1) * 6 - sn * 4, y + 4 + c * 4], [x + (k - 1) * 6 + c * L, y + 4 + sn * L], [x + (k - 1) * 6 + sn * 4, y + 4 - c * 4]], ramp: OBS, tone: 1.6, flat: true, outline: false });
      }
    },
  });
  const fg = layerBench();
  fg.add({ name: 'Arch', type: 'path', pts: [[-20, 2], [-20, -270], [500, -270], [500, 2], [470, 2], [466, -160], [430, -224], [240, -250], [50, -224], [14, -160], [10, 2]], sharp: [0, 1, 2, 3, 4, 10], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'caldera', name: 'Obsidian caldera', seed, tags: ['caldera', 'lava lake', 'obsidian'], hint: 'a glowing lava lake inside a crater rim, obsidian spikes in front, seen through a rock arch',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Smoky clouds', depth: 0.02, scroll: 0.1, y: 140, w: W, shapes: cloudBand(s + 5, W, { n: 2, y: -90, scale: 1.1, ramp: ASH, under: ROCK, flat: 0.5, alpha: 0.85 }) },
      { id: 'rim', name: 'Crater rim', depth: 0.2, scroll: 0.25, y: 200, w: W, haze: 0.3, shapes: rim.shapes },
      { id: 'lake', name: 'Lava lake', depth: 0.5, scroll: 0.5, y: 214, w: W, haze: 0.04, shapes: lake.shapes },
      { id: 'near', name: 'Obsidian', depth: 0.85, scroll: 0.85, y: 254, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['rim', 'lake'], colour: '#ffb890', alpha: 0.35, y: 210, h: 14, kind: 'heat' }],
    foreground: [{ id: 'arch', name: 'Rock arch', scroll: 1.25, y: 270, w: W, shapes: fg.shapes }],
    lights: lavaLamps([{ layer: 'lake', x: 120, y: 12, r: 60, c: '#ff8a3c', k: 0.5 }, { layer: 'lake', x: 360, y: 12, r: 60, c: '#ff8a3c', k: 0.5 }]),
  });
});
export const BACKGROUNDS = [volcanoBg, fieldsBg, calderaBg];

// ---------- effects ----------
const FX = (id, name, o) => fxOf(THEME, id, name, o);
export const EFFECTS = [
  FX('embers', 'Rising embers', {
    cat: 'ambient', element: 'fire', size: 'big', loop: true, dur: 2.4, tags: ['fire', 'embers', 'hot'],
    layers: [
      { name: 'Embers', kind: 'embers', t0: 0, t1: 2.4, y: -6, n: 14, s0: 2.4, s1: 1.6, a0: 1, a1: 0, spread0: 6, spread1: 50, squash: 0.4, rise: 60, sway: 6, seed: 3, color: '#ffb070', core: '#fff4c8', ease: 'linear' },
      { name: 'Embers, further', kind: 'embers', t0: 0.8, t1: 2.4, y: -10, n: 9, s0: 1.8, s1: 1.2, a0: 0.8, a1: 0, spread0: 6, spread1: 60, squash: 0.4, rise: 50, sway: 8, seed: 11, color: '#ff9a8a', core: '#fff0e8', ease: 'linear' },
    ],
  }),
  FX('ash_fall', 'Falling ash', {
    cat: 'weather', element: 'earth', size: 'big', loop: true, dur: 3.2, tags: ['weather', 'ash'],
    layers: [
      { name: 'Ash flakes', kind: 'motes', t0: 0, t1: 3.2, y: -80, n: 14, s0: 2.6, s1: 2, a0: 0.9, a1: 0.2, spread0: 10, spread1: 80, squash: 0.3, sway: 10, swayHz: 0.5, fall: 70, seed: 7, color: '#d2cacd', core: '#f4f0f2', ease: 'linear' },
      { name: 'Ash haze', kind: 'glow', t0: 0, t1: 3.2, y: -40, s0: 70, s1: 80, a0: 0.12, a1: 0.04, squash: 0.8, color: '#bcadb5', core: '#e2dedf', ease: 'smooth' },
    ],
  }),
  FX('steam_puff', 'Steam puff', {
    cat: 'ambient', element: 'water', size: 'hit', loop: true, dur: 1.8, tags: ['steam', 'vent'],
    layers: [
      { name: 'Steam', kind: 'motes', t0: 0, t1: 1.8, y: -6, n: 8, s0: 6, s1: 12, a0: 0.8, a1: 0, spread0: 2, spread1: 10, rise: 46, sway: 6, seed: 19, color: '#e2dedf', core: '#ffffff', ease: 'linear' },
      { name: 'Hiss', kind: 'glow', t0: 0, t1: 0.6, y: -4, s0: 4, s1: 14, a0: 0.6, a1: 0, squash: 0.6, color: '#f4f0f2', core: '#ffffff' },
    ],
  }),
  FX('lava_burst', 'Lava burst', {
    cat: 'impact', element: 'fire', size: 'big', dur: 1, tags: ['lava', 'fire', 'hit', 'big'],
    layers: [
      { name: 'Flash', kind: 'flash', t0: 0, t1: 0.2, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#ffe0b0' },
      { name: 'Core', kind: 'glow', t0: 0, t1: 0.5, y: -14, s0: 8, s1: 38, a0: 1, a1: 0, color: '#ff8a3c', core: '#fff2c8', add: true },
      { name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.6, y: -6, s0: 6, s1: 44, a0: 0.9, a1: 0, squash: 0.45, thick: 7, color: '#ffb050', core: '#fff2c8' },
      { name: 'Lava blobs', kind: 'shards', t0: 0, t1: 0.6, y: -14, n: 8, s0: 6, s1: 36, a0: 1, a1: 0, thick: 5, seed: 23, color: '#ff8a3c' },
      { name: 'Embers', kind: 'embers', t0: 0.05, t1: 1, y: -14, n: 12, s0: 2.6, s1: 1.6, a0: 1, a1: 0, spread0: 4, spread1: 40, rise: 30, seed: 5, color: '#ffb070', core: '#fff4c8' },
    ],
  }),
  FX('heat_wave', 'Heat wave', {
    cat: 'debuff', element: 'fire', size: 'hit', dur: 1, tags: ['heat', 'burn'],
    layers: [
      { name: 'Heat ring', kind: 'ring', t0: 0, t1: 0.7, y: -20, s0: 6, s1: 36, a0: 0.8, a1: 0, thick: 5, color: '#ff9a48', core: '#fff0d8' },
      { name: 'Shimmer', kind: 'motes', t0: 0, t1: 1, y: -20, n: 8, s0: 8, s1: 11, a0: 0.4, a1: 0, spread0: 6, spread1: 26, sway: 6, swayHz: 2, rise: 14, seed: 31, color: '#ffd0a8', core: '#ffffff' },
      { name: 'Embers', kind: 'embers', t0: 0.1, t1: 1, y: -20, n: 6, s0: 2, s1: 1.4, a0: 1, a1: 0, spread0: 4, spread1: 22, rise: 20, seed: 9, color: '#ffb070', core: '#fff4c8' },
    ],
  }),
  FX('rumble', 'Volcano rumble', {
    cat: 'feedback', element: 'earth', size: 'big', dur: 1.2, tags: ['quake', 'shake'],
    layers: [
      { name: 'Ground ring', kind: 'ring', t0: 0, t1: 0.8, y: -2, s0: 10, s1: 70, a0: 0.8, a1: 0, squash: 0.25, thick: 6, color: '#bcadb5', core: '#f4f0f2' },
      { name: 'Second ring', kind: 'ring', t0: 0.3, t1: 1.1, y: -2, s0: 10, s1: 60, a0: 0.6, a1: 0, squash: 0.25, thick: 5, color: '#ff9a48', core: '#fff0d8' },
      { name: 'Pebbles', kind: 'shards', t0: 0, t1: 0.6, y: -6, n: 6, s0: 4, s1: 28, a0: 1, a1: 0, thick: 3, seed: 17, color: '#806080' },
      { name: 'Dust', kind: 'glow', t0: 0.1, t1: 1.2, y: -10, s0: 10, s1: 40, a0: 0.5, a1: 0, squash: 0.5, color: '#d2cacd', core: '#f4f0f2' },
    ],
  }),
];

// ---------- what's saved ----------
export const PICKS = {
  props: [
    ['lava_rock', 1, ['night']], ['lava_rock', 4, ['night']], ['cooled_lava', 1, ['night']], ['cooled_lava', 2],
    ['lava_pool', 1, ['night']], ['lava_pool', 2], ['steam_vent', 1], ['steam_vent', 2], ['obsidian', 1, ['night']], ['obsidian', 2],
    ['basalt_columns', 1], ['basalt_columns', 2], ['pumice', 1], ['lava_fall', 1, ['night']],
    ['ash_tree', 1, ['spring']], ['ash_tree', 2, ['spring']], ['pompom_flowers', 1, ['spring']], ['pompom_flowers', 3, ['spring']],
    ['magma_crystal', 1, ['night']], ['magma_crystal', 2],
    ['observatory', 1, ['night']], ['seismograph', 1, ['night']], ['vault_door', 1, ['night']], ['lava_roast', 1, ['night']], ['lava_roast', 2],
    ['lava_lamp', 1, ['night']], ['lava_lamp', 2], ['stone_bridge', 1, ['night']], ['hazard_sign', 1], ['hazard_sign', 3],
    ['safety_rail', 1], ['obsidian_torch', 1, ['night']], ['obsidian_torch', 2, ['night']], ['fire_urns', 1], ['sample_crates', 1],
  ],
  backgrounds: [['volcano', 1], ['fields', 1], ['caldera', 1]],
};
