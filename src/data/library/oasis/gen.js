// Oasis (docs/library.md, pack 2 "Dry, hot and high"): cool water in the heat. The theme's generators: its prop
// families (each `draft(seed, { season, time })` a whole library prop, pure and seeded, never Math.random), its
// background sets and its effects; drawn with the pack's kit (../desert/kit.js, ../desert/scenery.js). Old and new
// side by side: date palms, a water wheel and a tiled pavilion, and a sun lounger, a smoothie cart and a donut float.
import { family, wobble, strata, shadeSide, rect, rrect, arc, sym, tube, smoothLine, sagLine, turn, flame, glowAt, LIT, rock, pot, barrel, crate, sack, post, hangLantern, awning, tuft, cushion, starPts, arrowPts, wheel, palm, sparklePts, lumpPts, unionPts, leafPts, DEG } from '../desert/kit.js';
import { VIEW, layerBench, lineOf, bodyUnder, edgeLine, cloudBand, duneLayer, hillLayer, alongTop, palmSil, coneSil, bgSet, bgFamily, fxOf } from '../desert/scenery.js';
import { flower, seeded } from '../../../render/roompieces/nature.js';

export const THEME = 'oasis';
// Made the Colours tool's way (tools/zz-lib-dry-palette.mjs: rampOf from each colour, lit warm, shaded cool, soft
// ink; checked to tell apart).
export const PALETTE = {
  oasis_water: ['#c7e6de', '#8cd5c9', '#4cc8c0', '#31838d', '#1d363f'],
  oasis_sand: ['#f6f2e4', '#ece0b1', '#e4bf6c', '#cd812d', '#724227'],
  oasis_palm: ['#aecfae', '#79b87f', '#4a9a5a', '#305d41', '#1f3329'],
  oasis_frond: ['#e1e9d4', '#b9d59c', '#8ac460', '#51923b', '#284825'],
  oasis_wood: ['#d6cdbb', '#bfa585', '#a87850', '#6b4536', '#33211f'],
  oasis_stone: ['#e8e7e0', '#dbd6ca', '#c8bda9', '#a08571', '#56423b'],
  oasis_tile: ['#bbd4e2', '#7dabd3', '#3c78c8', '#2a4183', '#191c39'],
  oasis_flower: ['#f7e4e5', '#eeafbb', '#e9688d', '#d32775', '#742556'],
  oasis_deep: ['#a3c2cc', '#6c9db7', '#416f95', '#293a57', '#1e2234'],
};
const WATER = 'oasis_water';
const SAND = 'oasis_sand';
const PALM = 'oasis_palm';
const FROND = 'oasis_frond';
const WOOD = 'oasis_wood';
const STONE = 'oasis_stone';
const TILE = 'oasis_tile';
const FLOWER = 'oasis_flower';
const DEEP = 'oasis_deep';
const F = (id, name, cat, tags, draw, base = {}) => family(THEME, id, name, cat, tags, draw, { main: base.main ?? PALM, accent: base.accent ?? SAND, ...base });

// ---------- shared bits ----------
function bank(add, r, x, w, h = 4, name = 'Sand bank') {
  const pts = [[x - w / 2, 0.6]];
  for (let i = 1; i < 6; i++) pts.push([x - w / 2 + (i / 6) * w, -h * Math.sin((i / 6) * Math.PI) * r.range(0.8, 1.15)]);
  pts.push([x + w / 2, 0.6]);
  return add({ name, type: 'path', pts, sharp: [0, pts.length - 1], ramp: SAND, tone: 1.4, shade: 0.45, rim: 0.5 });
}
// A soft patch of water seen from the side: its surface, a darker deep, a sky shine, ripple lines.
function waterPatch(add, r, { x = 0, y = 0, w = 60, h = 12, name = 'Water', night = false } = {}) {
  const pts = lumpPts(r, x, y - h * 0.3, w / 2, h / 2, 0.03, 20);
  const s = add({ name, type: 'path', pts, ramp: WATER, tone: 1.2, shade: 0.4, rim: 0.5, gloss: 0.35 });
  add({ name: 'Deep water', type: 'path', pts: lumpPts(r, x + w * 0.06, y - h * 0.1, w * 0.36, h * 0.3, 0.05, 14), ramp: WATER, tone: 2.3, flat: true, outline: false, clip: s.id, alpha: 0.55, blur: 1.4 });
  add({ name: 'Sky shine', type: 'path', pts: lumpPts(r, x - w * 0.16, y - h * 0.55, w * 0.22, h * 0.12, 0.05, 10), color: night ? 'rgba(220,230,255,0.4)' : 'rgba(255,255,255,0.55)', flat: true, outline: false, clip: s.id, blur: 0.6 });
  const ids = [s.id];
  for (let i = 0; i < 3; i++) {
    const cx = x + r.range(-w * 0.3, w * 0.3);
    const cy = y - h * r.range(0.15, 0.5);
    ids.push(add({ name: 'Ripple', type: 'line', pts: arc(cx, cy, r.range(4, 8), r.range(1, 1.6), 200, 340, 8), ramp: WATER, tone: 0.3, w: 0.9, clip: s.id, alpha: 0.85 }).id);
  }
  return { s, ids };
}
// A lily pad: a round leaf with its notch, lying on the water.
function lilyPad(add, x, y, R, tone = 1.2) {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const a = 20 + (i / 14) * 320;
    pts.push([x + Math.cos(a * DEG) * R, y + Math.sin(a * DEG) * R * 0.42]);
  }
  pts.push([x, y]);
  return add({ name: 'Lily pad', type: 'path', pts, sharp: [0, pts.length - 2, pts.length - 1], ramp: FROND, tone, shade: 0.5, rim: 0.45, cast: 0.3 });
}
// A lotus: pointed petals round a gold heart (open), or a closed bud.
function lotus(add, rv, x, y, s, open = true, ramp = FLOWER) {
  if (!open) {
    add({ name: 'Lotus bud', type: 'path', pts: [[x, y - s * 1.6], [x - s * 0.7, y - s * 0.6], [x - s * 0.5, y], [x + s * 0.5, y], [x + s * 0.7, y - s * 0.6]], ramp, tone: 1.1, shade: 0.5, rim: 0.45, gloss: 0.2 });
    return;
  }
  for (const [a, k, t] of [[-150, 0.9, 1.4], [-30, 0.9, 1.4], [-120, 1.1, 1.1], [-60, 1.1, 1.1], [-90, 1.2, 0.8]]) {
    add({ name: 'Lotus petal', type: 'path', pts: leafPts(x, y, s * 1.5 * k, s * 0.42, a), ramp, tone: t, shade: 0.4, rim: 0.45 });
  }
  add({ name: 'Lotus heart', type: 'ellipse', e: { cx: x, cy: y - s * 0.35, rx: s * 0.38, ry: s * 0.24 }, ramp: 'butter', tone: 0.9, shade: 0.3, gloss: 0.3 });
  void rv;
}
// A band of painted tiles across a shape: a strip with diamonds on it (a mosaic, never a scatter of dots).
function tileBand(add, clip, x0, x1, y, h, { ramp = TILE, ramp2 = 'cream', n = 0 } = {}) {
  add({ name: 'Tile band', type: 'path', soft: false, pts: rect(x0, y - h / 2, x1, y + h / 2), ramp, tone: 1.3, shade: 0.3, outline: false, clip });
  const k = n || Math.max(2, Math.round((x1 - x0) / (h * 1.5)));
  for (let i = 0; i < k; i++) {
    const cx = x0 + ((i + 0.5) / k) * (x1 - x0);
    add({ name: 'Tile diamond', type: 'path', soft: false, pts: [[cx, y - h * 0.36], [cx - h * 0.36, y], [cx, y + h * 0.36], [cx + h * 0.36, y]], ramp: ramp2, tone: 0.7, outline: false, clip });
  }
}
// A pointed (ogee) arch's outline, from its feet up to its point.
const ogee = (x0, x1, yBase, ySpring, rise) => {
  const cx = (x0 + x1) / 2;
  const hw = (x1 - x0) / 2;
  return [[x0, yBase], [x0, ySpring], [x0 + hw * 0.08, ySpring - rise * 0.45], [cx - hw * 0.35, ySpring - rise * 0.85], [cx, ySpring - rise], [cx + hw * 0.35, ySpring - rise * 0.85], [x1 - hw * 0.08, ySpring - rise * 0.45], [x1, ySpring], [x1, yBase]];
};

// ---------- plants ----------
const datePalm = F('date_palm', 'Date palm', 'Plants and trees', ['plant', 'tree', 'palm', 'tall'], ({ r, add }) => {
  const two = r.chance(0.4);
  const ids = [];
  bank(add, r, 0, two ? 60 : 44, 5, 'Sand mound');
  if (two) {
    const p2 = palm(add, r, { x: 14, h: r.range(52, 64), lean: r.range(10, 18), R: 3.6, trunk: WOOD, frond: FROND, frond2: PALM, n: 8, len: 22, dates: null, name: 'Young palm' });
    ids.push(...p2.ids);
  }
  const H = r.range(84, 104);
  const p = palm(add, r, { x: two ? -6 : 0, h: H, lean: r.range(-16, 16), R: 4.8, trunk: WOOD, frond: FROND, frond2: PALM, n: r.int(9, 11), len: r.range(30, 36), dates: r.pick(['coral', 'butter', 'oak']), name: 'Date palm' });
  ids.push(...p.ids);
  rock(add, r, { x: -16, w: 10, h: 6, ramp: STONE, tone: 1.3, cracks: 0, top: false, name: 'Stone' });
  tuft(add, r, { x: 18, h: 9, n: 5, ramp: FROND, tone: 1.4, spread: 40, w: 1.3 });
  return { contact: { w: two ? 56 : 40, a: 0.3 }, moves: { kind: 'sway', parts: ids, pivot: p.crown, amp: 3, period: 3.2, wind: true }, name: two ? 'Date palms' : 'Date palm', hint: 'a tall date palm, its fronds swaying, dates hanging under the crown' };
}, { main: PALM, accent: WOOD });

const fanPalm = F('fan_palm', 'Fan palm', 'Plants and trees', ['plant', 'palm', 'bush'], ({ r, add }) => {
  const n = r.pick([2, 3]);
  const ids = [];
  bank(add, r, 0, 46, 4, 'Sand mound');
  const stems = n === 2 ? [[-7, 0.8], [8, 1]] : [[-12, 0.7], [1, 1], [13, 0.82]];
  // (the tallest last, in front)
  stems.sort((p, q) => p[1] - q[1]);
  let crown = [0, -30];
  for (const [x, k] of stems) {
    const H = r.range(26, 36) * k;
    const p = palm(add, r, { x, h: H, lean: r.range(-6, 6), R: 3.2, trunk: WOOD, frond: PALM, frond2: FROND, n: 7, len: r.range(20, 26) * (0.8 + k * 0.2), dates: null, fan: true, name: 'Fan palm' });
    ids.push(...p.ids);
    crown = p.crown;
  }
  for (let i = 0; i < 4; i++) {
    const x = -18 + i * 12 + r.range(-2, 2);
    add({ name: 'Low leaf', type: 'path', pts: leafPts(x, 0, r.range(9, 13), 2.6, -90 + (i - 1.5) * 34, (i - 1.5) * 0.6), ramp: FROND, tone: 1.2, shade: 0.5, rim: 0.4 });
  }
  return { contact: { w: 46, a: 0.3 }, moves: { kind: 'sway', parts: ids, pivot: crown, amp: 2.4, period: 2.6, wind: true }, name: n === 2 ? 'Fan palms' : 'Fan palm clump', hint: 'a clump of short fan palms' };
}, { main: PALM, accent: WOOD });

const reeds = F('reeds', 'Papyrus reeds', 'Plants and trees', ['plant', 'reeds', 'water'], ({ r, rv, add, season }) => {
  const kind = r.pick(['papyrus', 'cattail']);
  const n = r.int(5, 7);
  const ids = [];
  const green = season === 'spring' ? FROND : PALM;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * r.range(4.5, 6);
    const h = r.range(30, 46) * (1 - Math.abs(i - (n - 1) / 2) * 0.1);
    const bend = r.range(-5, 5);
    const st = add({ name: 'Stem', type: 'path', pts: tube(smoothLine([[x, 0], [x + bend * 0.3, -h * 0.5], [x + bend, -h]], 3), 1.1, 0.8, { round0: false }), ramp: green, tone: 1.3 + (i % 2) * 0.2, shade: 0.5, rim: 0.4 });
    ids.push(st.id);
    if (kind === 'papyrus') {
      for (let k = 0; k < 7; k++) {
        const a = -170 + k * 26.6;
        ids.push(add({ name: 'Papyrus ray', type: 'path', pts: leafPts(x + bend, -h, r.range(6, 8), 1.1, a, 0), ramp: season === 'spring' ? FROND : 'sage', tone: 1 + (k % 2) * 0.3, shade: 0.4, rim: 0.4 }).id);
      }
    } else if (i % 2 === 0) {
      ids.push(add({ name: 'Cattail', type: 'path', pts: tube([[x + bend, -h + 2], [x + bend * 1.05, -h - 7]], 2, 2), ramp: WOOD, tone: 1.8, shade: 0.5, rim: 0.4, gloss: 0.2 }).id);
      ids.push(add({ name: 'Cattail tip', type: 'line', pts: [[x + bend * 1.05, -h - 9], [x + bend * 1.08, -h - 13]], ramp: green, tone: 1.6, w: 0.9 }).id);
    }
  }
  for (let i = 0; i < 4; i++) ids.push(add({ name: 'Blade', type: 'path', pts: leafPts((i - 1.5) * 6, 0, r.range(14, 20), 2, -90 + (i - 1.5) * 24, (i - 1.5) * 0.8), ramp: FROND, tone: 1.2, shade: 0.5, rim: 0.4 }).id);
  waterPatch(add, r, { y: 2, w: 46, h: 6, name: 'Water at the roots' });
  return { contact: { w: 44, a: 0.2 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.5 }, name: kind === 'papyrus' ? 'Papyrus reeds' : 'Cattail reeds', hint: 'reeds at the water, bending as you pass', tags: season === 'spring' ? ['green'] : [] };
}, { seasons: ['spring'], main: PALM, accent: WOOD });

const lilies = F('lilies', 'Water lilies', 'Water and pools', ['water', 'flowers', 'lily'], ({ r, rv, add, season }) => {
  const W = r.range(54, 70);
  const w = waterPatch(add, r, { w: W, h: 12 });
  const n = r.int(3, 4);
  const spots = [];
  for (let i = 0; i < n; i++) spots.push([(i - (n - 1) / 2) * (W / n) * 0.9 + r.range(-3, 3), -r.range(3, 7)]);
  spots.forEach(([x, y], i) => lilyPad(add, x, y, r.range(6, 8.5), 1.1 + (i % 2) * 0.25));
  const open = season === 'summer' || season === 'spring';
  const fl = r.pick([FLOWER, 'cream', 'lavender']);
  spots.slice(0, open ? 3 : 2).forEach(([x, y], i) => lotus(add, rv, x + r.range(-2, 2), y - 1, r.range(3.2, 4.2), open || i === 0 ? open : false, fl));
  return { contact: { w: W, a: 0.12 }, moves: { kind: 'bob', parts: w.ids, amp: 0.6, period: 2.4 }, rests: 'floor', name: 'Water lilies', hint: 'lily pads on still water; lotus flowers open in spring and summer', tags: open ? ['flowers'] : [] };
}, { seasons: ['spring', 'summer'], main: WATER, accent: FROND });

const pool = F('pool', 'Oasis pool', 'Water and pools', ['water', 'pool', 'big'], ({ r, add, night }) => {
  const W = r.range(96, 124);
  const H = r.range(16, 22);
  bank(add, r, 0, W + 20, 6, 'Back bank');
  const w = waterPatch(add, r, { w: W, h: H, name: 'Pool', night });
  // (stones along the front edge, big and few)
  const n = r.int(6, 8);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = -W / 2 + t * W + r.range(-3, 3);
    const s = r.range(8, 13);
    rock(add, r, { x, y: 1, w: s * 1.2, h: s * 0.62, ramp: STONE, tone: 1.2 + (i % 2) * 0.25, cracks: 0, top: false, cel: true, name: 'Rim stone' });
  }
  lilyPad(add, W * 0.22, -H * 0.42, 5.5);
  lilyPad(add, W * 0.3, -H * 0.28, 4.2, 1.4);
  for (const sx of [-1, 1]) tuft(add, r, { x: sx * (W / 2 + 4), y: -2, h: r.range(12, 18), n: 6, ramp: FROND, tone: 1.3, spread: 36, w: 1.5 });
  return { contact: { w: W + 10, a: 0.14 }, moves: { kind: 'water', parts: w.ids, surface: -H * 0.6 }, hint: 'a cool pool ringed with stones, lily pads afloat' };
}, { times: [], main: WATER, accent: STONE });

// ---------- water works ----------
const fountain = F('fountain', 'Tiled fountain', 'Water and pools', ['water', 'fountain', 'tiles'], ({ r, add, night }) => {
  const kind = r.pick(['tiered', 'wall']);
  const W = r.range(54, 64);
  const ids = [];
  if (kind === 'tiered') {
    const basin = add({ name: 'Basin', type: 'path', soft: false, pts: rrect(-W / 2, -14, W / 2, 0, 3), ramp: STONE, tone: 1.2, shade: 0.55, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
    tileBand(add, basin.id, -W / 2, W / 2, -7, 5, { n: 6 });
    const surf = add({ name: 'Water', type: 'ellipse', e: { cx: 0, cy: -14, rx: W / 2 - 2, ry: 3.4 }, ...(night ? { color: '#9ee8f0', flat: true } : { ramp: WATER, tone: 0.9 }), shade: 0.3, gloss: 0.5, rim: 0.4 });
    ids.push(surf.id);
    add({ name: 'Basin lip', type: 'path', soft: false, pts: rrect(-W / 2 - 2, -17, W / 2 + 2, -13.5, 1.6), ramp: STONE, tone: 0.8, shade: 0.4, rim: 0.5, cast: 0.3 });
    add({ name: 'Column', type: 'path', soft: false, pts: [[-4, -15], [-3, -34], [3, -34], [4, -15]], ramp: STONE, tone: 1.3, shade: 0.55, rim: 0.45 });
    const { pts: bowl, sharp } = sym([[0, -36], [-16, -36], [-13, -32], [-7, -29.5], [0, -29]], 0, [1]);
    add({ name: 'Bowl', type: 'path', pts: bowl, sharp, ramp: TILE, tone: 1.2, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Bowl water', type: 'ellipse', e: { cx: 0, cy: -36, rx: 14.5, ry: 2.2 }, ramp: WATER, tone: 0.8, shade: 0.3, gloss: 0.5, outline: false });
    add({ name: 'Spout', type: 'path', pts: tube([[0, -36], [0, -44]], 1.8, 1.4), ramp: 'brass', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.4 });
    for (const sx of [-1, 1]) {
      ids.push(add({ name: 'Water arc', type: 'line', pts: [[0, -45], [sx * 6, -49], [sx * 12, -44], [sx * 15, -36]], color: 'rgba(214,248,255,0.85)', w: 1.6, taper: true }).id);
      ids.push(add({ name: 'Water fall', type: 'line', pts: [[sx * 15, -35], [sx * 16.5, -26], [sx * 17.5, -15]], color: 'rgba(214,248,255,0.75)', w: 1.8, taper: true }).id);
    }
    ids.push(add({ name: 'Splash', type: 'path', soft: false, pts: sparklePts(0, -46, 2.6), color: '#ffffff', flat: true, outline: false, alpha: 0.9 }).id);
  } else {
    const wall = add({ name: 'Tiled wall', type: 'path', pts: ogee(-W / 2 + 6, W / 2 - 6, 0, -40, 16), sharp: [0, 8], ramp: STONE, tone: 1.15, shade: 0.55, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
    add({ name: 'Arch panel', type: 'path', pts: ogee(-W / 2 + 12, W / 2 - 12, 0, -34, 12), sharp: [0, 8], ramp: TILE, tone: 1.4, shade: 0.4, outline: false, clip: wall.id, texture: 'tiles' });
    tileBand(add, wall.id, -W, W, -42, 4, { ramp: FLOWER, n: 5 });
    const spout = add({ name: 'Spout', type: 'path', pts: [[-3, -28], [3, -28], [2.4, -24], [-2.4, -24]], ramp: 'brass', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.4 });
    void spout;
    ids.push(add({ name: 'Water fall', type: 'line', pts: [[0, -24], [0.6, -18], [0.4, -11]], color: 'rgba(214,248,255,0.85)', w: 2.4, taper: true }).id);
    const basin = add({ name: 'Basin', type: 'path', soft: false, pts: rrect(-W / 2, -11, W / 2, 0, 3), ramp: STONE, tone: 1.1, shade: 0.55, rim: 0.45, texture: 'blocks', seed: r.int(1, 99), cast: 0.3 });
    tileBand(add, basin.id, -W / 2, W / 2, -5.5, 4.4, { n: 7 });
    ids.push(add({ name: 'Water', type: 'ellipse', e: { cx: 0, cy: -11, rx: W / 2 - 2, ry: 3 }, ...(night ? { color: '#9ee8f0', flat: true } : { ramp: WATER, tone: 0.9 }), shade: 0.3, gloss: 0.5, rim: 0.4 }).id);
    pot(add, r, { x: -W / 2 - 6, h: 14, w: 0.8, kind: 'round', ramp: TILE, tone: 1.2, band: { at: 0.45, h: 2.6, ramp: 'cream' }, pattern: 'waves', name: 'Planter' });
    tuft(add, r, { x: -W / 2 - 6, y: -14, h: 10, n: 5, ramp: FROND, tone: 1.2, spread: 40, w: 1.6 });
  }
  return { glow: night ? [glowAt(0, -16, 60, '#8af0e8', 0.35)] : undefined, moves: { kind: 'water', parts: ids, flow: true }, contact: { w: W + 8, a: 0.3 }, name: kind === 'tiered' ? 'Tiled fountain' : 'Wall fountain', hint: 'a tiled fountain splashing; lit from under the water at night' };
}, { times: ['night'], main: STONE, accent: TILE });

const waterWheel = F('water_wheel', 'Water wheel', 'Water and pools', ['water', 'wheel', 'big', 'machine'], ({ r, add }) => {
  const R = r.range(28, 34);
  const cy = -R - 6;
  add({ name: 'Channel', type: 'path', soft: false, pts: rect(-R - 22, -6, R + 26, 0), ramp: STONE, tone: 1.4, shade: 0.5, rim: 0.4, texture: 'blocks', seed: r.int(1, 99) });
  add({ name: 'Channel water', type: 'path', soft: false, pts: rect(-R - 21, -6.5, R + 25, -4.2), ramp: WATER, tone: 0.9, shade: 0.2, gloss: 0.5, outline: false });
  add({ name: 'Pier', type: 'path', soft: false, pts: [[R * 0.4 - 6, -2], [R * 0.4 - 3, cy - 2], [R * 0.4 + 7, cy - 2], [R * 0.4 + 10, -2]], ramp: STONE, tone: 1.6, shade: 0.55, rim: 0.4, texture: 'blocks', seed: r.int(1, 99), alpha: 0.95 });
  const ids = wheel(add, { x: 0, y: cy, R, ramp: WOOD, hub: 'iron', spokes: 12, w: 3, tone: 1.4, turnDeg: r.range(0, 30) });
  ids.push(add({ name: 'Inner rim', type: 'line', pts: arc(0, cy, R * 0.82, R * 0.82, 0, 360, 28), ramp: WOOD, tone: 1.8, w: 1.6 }).id);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 360 + 10;
    const px = Math.cos(a * DEG) * (R + 1.5);
    const py = cy + Math.sin(a * DEG) * (R + 1.5);
    const bx = pot(add, r, { x: px, y: py + 4, h: 7.5, w: 0.9, kind: 'round', ramp: 'peach', tone: 1.3, name: 'Clay bucket' });
    ids.push(bx.body.id);
  }
  ids.push(add({ name: 'Axle cap', type: 'ellipse', e: { cx: 0, cy, rx: 4, ry: 4 }, ramp: 'brass', tone: 0.9, shade: 0.4, gloss: 0.5, rim: 0.5 }).id);
  add({ name: 'Aqueduct', type: 'path', soft: false, pts: rect(R * 0.6, cy - R - 6, R + 30, cy - R + 1), ramp: STONE, tone: 1.2, shade: 0.5, rim: 0.45, texture: 'blocks', seed: r.int(1, 99), cast: 0.4 });
  add({ name: 'Aqueduct water', type: 'path', soft: false, pts: rect(R * 0.6, cy - R - 6.6, R + 30, cy - R - 4.6), ramp: WATER, tone: 0.8, gloss: 0.5, outline: false });
  add({ name: 'Aqueduct pier', type: 'path', soft: false, pts: rect(R + 18, cy - R + 1, R + 25, 0), ramp: STONE, tone: 1.4, shade: 0.55, rim: 0.4, texture: 'blocks', seed: r.int(1, 99) });
  add({ name: 'Pouring water', type: 'line', pts: [[R * 0.62, cy - R - 5], [R * 0.45, cy - R - 2], [R * 0.36, cy - R + 4]], color: 'rgba(214,248,255,0.85)', w: 2, taper: true });
  return { moves: { kind: 'turn', parts: ids, pivot: [0, cy], drive: 'flow', speed: 0.6 }, contact: { w: 2 * R + 40, a: 0.3 }, hint: 'a big wooden water wheel lifting water in clay buckets to the aqueduct' };
}, { main: WOOD, accent: STONE });

const stepping = F('stepping_stones', 'Stepping stones', 'Ground', ['ground', 'water', 'stones', 'platform'], ({ r, add }) => {
  const W = r.range(80, 100);
  const w = waterPatch(add, r, { w: W, h: 10, name: 'Stream' });
  const n = r.int(4, 5);
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + ((i + 0.5) / n) * W + r.range(-2, 2);
    const s = r.range(12, 16);
    const st = add({ name: 'Stepping stone', type: 'path', pts: lumpPts(r, x, -3.5, s / 2, 3.6, 0.06, 12), ramp: STONE, tone: 1.15 + (i % 2) * 0.2, shade: 0.55, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
    add({ name: 'Wet edge', type: 'path', pts: lumpPts(r, x + 1, -1.2, s / 2 - 0.5, 1.4, 0.05, 10), ramp: STONE, tone: 2.4, flat: true, outline: false, clip: st.id, alpha: 0.55 });
    if (i % 2 === 0) add({ name: 'Moss', type: 'path', pts: lumpPts(r, x - 2, -6.2, s * 0.22, 1.4, 0.1, 9), ramp: FROND, tone: 1.2, shade: 0.4, outline: false, clip: st.id });
  }
  return { contact: { w: W, a: 0.1 }, moves: { kind: 'water', parts: w.ids }, hint: 'flat stones across a little stream, to hop over' };
}, { main: STONE, accent: WATER });

const footbridge = F('footbridge', 'Footbridge', 'Bridges', ['bridge', 'wood', 'water', 'platform'], ({ r, add }) => {
  const W = r.range(70, 86);
  const rise = r.range(8, 12);
  waterPatch(add, r, { w: W * 0.8, h: 8, name: 'Canal' });
  for (const sx of [-1, 1]) add({ name: 'Bank', type: 'path', pts: [[sx * W * 0.38, 0.6], [sx * W * 0.4, -5], [sx * W * 0.52, -6], [sx * W * 0.58, 0.6]], ramp: SAND, tone: 1.5, shade: 0.45, rim: 0.5 });
  const deckTop = [];
  for (let i = 0; i <= 10; i++) deckTop.push([-W / 2 + (i / 10) * W, -6 - Math.sin((i / 10) * Math.PI) * rise]);
  const deck = add({ name: 'Deck', type: 'path', pts: [...deckTop, ...deckTop.slice().reverse().map(([x, y]) => [x, y + 4.5])], sharp: [0, 10, 11, 21], ramp: WOOD, tone: 1.2, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
  for (let i = 1; i < 10; i++) add({ name: 'Plank seam', type: 'line', pts: [[deckTop[i][0], deckTop[i][1]], [deckTop[i][0], deckTop[i][1] + 4.5]], ramp: WOOD, tone: 2.6, w: 0.7, clip: deck.id });
  const rail = deckTop.map(([x, y]) => [x, y - 13]);
  for (let i = 0; i <= 10; i += 2) add({ name: 'Baluster', type: 'path', soft: false, pts: rect(deckTop[i][0] - 1.3, deckTop[i][1] - 13, deckTop[i][0] + 1.3, deckTop[i][1]), ramp: WOOD, tone: 1.4, shade: 0.4, rim: 0.4 });
  add({ name: 'Handrail', type: 'path', pts: [...rail.map(([x, y]) => [x, y - 1.4]), ...rail.slice().reverse().map(([x, y]) => [x, y + 1.6])], sharp: [0, 10, 11, 21], ramp: WOOD, tone: 1, shade: 0.4, rim: 0.5, cast: 0.4 });
  for (const sx of [-1, 1]) add({ name: 'Post cap', type: 'ellipse', e: { cx: sx * W / 2, cy: -21, rx: 2.4, ry: 2.4 }, ramp: TILE, tone: 1, gloss: 0.4, rim: 0.4 });
  return { contact: { w: W, a: 0.2 }, hint: 'a little arched wooden bridge over a canal' };
}, { main: WOOD, accent: TILE });

// ---------- buildings ----------
const pavilion = F('pavilion', 'Tiled pavilion', 'Tents and huts', ['building', 'pavilion', 'tiles', 'big'], ({ r, add, night }) => {
  const W = r.range(70, 82);
  const H = r.range(44, 50);
  add({ name: 'Floor', type: 'path', soft: false, pts: rrect(-W / 2 - 4, -6, W / 2 + 4, 0, 1.5), ramp: STONE, tone: 1.2, shade: 0.5, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
  add({ name: 'Inside', type: 'path', soft: false, pts: rect(-W / 2 + 4, -H, W / 2 - 4, -6), ...(night ? { color: '#ffd8a0', flat: true } : { ramp: DEEP, tone: 2, shade: 0.4 }) });
  add({ name: 'Rug', type: 'path', soft: false, pts: [[-W * 0.32, -6], [-W * 0.28, -9], [W * 0.28, -9], [W * 0.32, -6]], ramp: FLOWER, tone: 1.3, shade: 0.4, texture: 'stripes' });
  cushion(add, r, { x: -W * 0.16, y: -8.5, w: 13, h: 7, ramp: 'butter' });
  cushion(add, r, { x: W * 0.16, y: -8.5, w: 12, h: 6.5, ramp: TILE });
  // (the arcade: pointed arches between the columns)
  const facade = add({ name: 'Arcade', type: 'path', soft: false, pts: [[-W / 2, -6], [-W / 2, -H - 6], [W / 2, -H - 6], [W / 2, -6], [W / 2 - 6, -6], ...ogee(W / 2 - 6 - (W - 12) / 2 + 3, W / 2 - 6, -6, -H * 0.62, H * 0.3).slice(1, -1).reverse(), [W / 2 - 6 - (W - 12) / 2 + 3, -6], [-W / 2 + 6 + (W - 12) / 2 - 3, -6], ...ogee(-W / 2 + 6, -W / 2 + 6 + (W - 12) / 2 - 3, -6, -H * 0.62, H * 0.3).slice(1, -1).reverse(), [-W / 2 + 6, -6]], ramp: 'cream', tone: 1.1, shade: 0.55, rim: 0.45 });
  tileBand(add, facade.id, -W / 2, W / 2, -H - 1, 5, { n: 8 });
  shadeSide(add, facade.id, { cx: W / 2, cy: -H / 2, rx: W * 0.15, ry: H * 0.7, ramp: 'cream', tone: 2.6, alpha: 0.35 });
  const top = -H - 6;
  const dome = add({ name: 'Dome', type: 'path', pts: [[-W * 0.34, top], [-W * 0.36, top - H * 0.2], [-W * 0.2, top - H * 0.44], [0, top - H * 0.62], [W * 0.2, top - H * 0.44], [W * 0.36, top - H * 0.2], [W * 0.34, top]], sharp: [0, 6], ramp: TILE, tone: 1.15, shade: 0.6, rim: 0.5, gloss: 0.35, texture: 'tiles', cast: 0.3 });
  add({ name: 'Dome band', type: 'path', soft: false, pts: rect(-W * 0.4, top - 4, W * 0.4, top), ramp: 'brass', tone: 1, outline: false, clip: dome.id });
  add({ name: 'Finial', type: 'path', pts: tube([[0, top - H * 0.6], [0, top - H * 0.6 - 9]], 1, 0.7), ramp: 'brass', tone: 0.9, gloss: 0.5 });
  add({ name: 'Finial moon', type: 'ellipse', e: { cx: 0, cy: top - H * 0.6 - 10, rx: 2, ry: 2 }, ramp: 'brass', tone: 0.8, gloss: 0.5 });
  const L = hangLantern(add, r, { x: 0, y: -H * 0.62 - 6 + 2, h: 9, w: 6.5, glass: r.pick(['butter', FLOWER]), night, chain: 2 });
  return { glow: night ? [L.glow, glowAt(0, -H * 0.3, 80, '#ffc880', 0.3)] : undefined, moves: { kind: 'pendulum', parts: L.ids, pivot: [0, -H * 0.62 - 4], len: 11, period: 1.2 }, contact: { w: W + 10, a: 0.3 }, hint: 'a tiled pavilion with a blue dome, cushions inside; lit warm at night' };
}, { times: ['night'], main: 'cream', accent: TILE });

const mudHouse = F('mud_house', 'Mud-brick house', 'Tents and huts', ['building', 'home', 'adobe'], ({ r, add, night }) => {
  const W = r.range(62, 76);
  const H = r.range(40, 48);
  const roof = r.pick(['dome', 'flat']);
  const wall = add({ name: 'Walls', type: 'path', pts: [[-W / 2, 0], [-W / 2 - 1.5, -H * 0.6], [-W / 2 + 1, -H], [W / 2 - 1, -H - 1], [W / 2 + 1.5, -H * 0.55], [W / 2, 0]], sharp: [0, 5], ramp: SAND, tone: 1.7, shade: 0.6, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  shadeSide(add, wall.id, { cx: W / 2, cy: -H / 2, rx: W * 0.22, ry: H * 0.8, ramp: SAND, tone: 2.8, alpha: 0.4 });
  add({ name: 'Bare bricks', type: 'path', pts: lumpPts(r, -W * 0.3, -H * 0.3, 6, 4.5, 0.18, 10), ramp: 'peach', tone: 1.6, shade: 0.4, outline: false, clip: wall.id, texture: 'bricks', seed: r.int(1, 99) });
  if (roof === 'dome') {
    add({ name: 'Dome', type: 'path', pts: [[-W * 0.3, -H + 1], [-W * 0.3, -H - 8], [-W * 0.16, -H - 18], [0, -H - 22], [W * 0.16, -H - 18], [W * 0.3, -H - 8], [W * 0.3, -H + 1]], sharp: [0, 6], ramp: SAND, tone: 1.4, shade: 0.6, rim: 0.5, cast: 0.3 });
  } else {
    add({ name: 'Roof beams', type: 'path', soft: false, pts: rect(-W / 2 - 3, -H - 3, W / 2 + 3, -H + 1), ramp: WOOD, tone: 1.3, shade: 0.4, rim: 0.45, texture: 'grain', cast: 0.4 });
    for (let x = -W / 2 + 4; x < W / 2; x += 9) add({ name: 'Beam end', type: 'ellipse', e: { cx: x, cy: -H + 3, rx: 1.6, ry: 1.6 }, ramp: WOOD, tone: 1.8, shade: 0.4, outline: false });
    const sh = add({ name: 'Reed shade', type: 'path', soft: false, pts: [[W * 0.04, -H - 4], [W * 0.5 + 4, -H - 4], [W * 0.5 + 12, -H + 7], [W * 0.04 + 6, -H + 7]], ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'weave', seed: r.int(1, 99), cast: 0.45 });
    void sh;
    for (let k = 0; k < 6; k++) {
      const fx = W * 0.04 + 8 + k * ((W * 0.46) / 5);
      add({ name: 'Frond tip', type: 'path', pts: leafPts(fx, -H + 6, 6.5, 1.8, 100 + (k % 2) * 14, 0.3), ramp: FROND, tone: 1.3 + (k % 2) * 0.2, shade: 0.4, rim: 0.4 });
    }
    for (const fx of [W * 0.12, W * 0.5 + 6]) add({ name: 'Shade post', type: 'line', pts: [[fx, -H + 7], [fx + 2, 0]], ramp: WOOD, tone: 1.8, w: 1.6 });
  }
  const dx = r.range(-W * 0.12, W * 0.08);
  const door = add({ name: 'Door', type: 'path', pts: ogee(dx - 7, dx + 7, 0, -18, 6), sharp: [0, 8], ramp: TILE, tone: 1.5, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99), edge: 0.3 });
  add({ name: 'Door studs', type: 'line', pts: [[dx, -1], [dx, -22]], ramp: TILE, tone: 2.6, w: 0.8, clip: door.id });
  add({ name: 'Door ring', type: 'line', pts: arc(dx + 3.5, -10, 1.4, 1.4, 0, 360, 10), ramp: 'brass', tone: 1, w: 0.8 });
  const wx = dx > 0 ? -W * 0.3 : W * 0.26;
  const win = add({ name: 'Window', type: 'path', pts: ogee(wx - 5, wx + 5, -H * 0.42, -H * 0.62, 4), sharp: [0, 8], ...(night ? { color: LIT, flat: true } : { ramp: DEEP, tone: 2.2 }), shade: 0.3, edge: 0.3 });
  void win;
  for (const sx of [-1, 1]) add({ name: 'Shutter', type: 'path', soft: false, pts: rect(wx + sx * 5, -H * 0.42 - 13, wx + sx * 9, -H * 0.42), ramp: TILE, tone: 1.3, shade: 0.4, rim: 0.4, texture: 'stripes', cast: 0.3 });
  pot(add, r, { x: dx + 14, h: 13, w: 0.7, kind: 'jug', ramp: 'peach', tone: 1.4, band: { at: 0.45, h: 2.4, ramp: TILE }, pattern: 'zigzag', name: 'Water jug' });
  add({ name: 'Step', type: 'path', soft: false, pts: rrect(dx - 10, -2.5, dx + 10, 0.5, 1), ramp: STONE, tone: 1.2, shade: 0.4, rim: 0.4 });
  return { glow: night ? [glowAt(wx, -H * 0.55, 50, '#ffd08a', 0.38, 0.06)] : undefined, moves: { kind: 'hinge', parts: [door.id], pivot: [dx - 7, -10], open: [0, 80] }, contact: { w: W + 8, a: 0.32 }, name: roof === 'dome' ? 'Domed mud-brick house' : 'Mud-brick house', hint: 'a mud-brick home with blue shutters; its window lit at night' };
}, { times: ['night'], main: SAND, accent: TILE });

// ---------- market stalls and the modern bits ----------
const fruitStall = F('fruit_stall', 'Fruit stall', 'Market stalls', ['stall', 'market', 'food'], ({ r, add, night }) => {
  const kind = r.pick(['fruit', 'juice']);
  const W = r.range(66, 76);
  const H = r.range(50, 56);
  for (const sx of [-1, 1]) post(add, r, { x: sx * (W / 2 - 2), h: H, w: 3.4, ramp: WOOD, tone: 1.35, name: 'Pole' });
  const ch = 20;
  const counter = add({ name: 'Counter', type: 'path', soft: false, pts: rect(-W / 2 + 1, -ch, W / 2 - 1, 0), ramp: kind === 'juice' ? TILE : WOOD, tone: 1.3, shade: 0.6, rim: 0.3, texture: kind === 'juice' ? undefined : 'grain', seed: r.int(1, 99) });
  if (kind === 'juice') tileBand(add, counter.id, -W / 2, W / 2, -ch / 2, 6, { ramp: 'cream', ramp2: FLOWER, n: 7 });
  else add({ name: 'Painted front', type: 'path', soft: false, pts: rect(-W / 2 + 4, -ch + 4, W / 2 - 4, -4), ramp: FROND, tone: 1.3, outline: false, clip: counter.id, texture: 'stripes' });
  add({ name: 'Counter top', type: 'path', soft: false, pts: rect(-W / 2 - 2, -ch - 3, W / 2 + 2, -ch), ramp: WOOD, tone: 0.9, shade: 0.4, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  const y = -ch - 3;
  if (kind === 'fruit') {
    // watermelons, oranges and dates, each its own soft shape (never a heap of specks)
    const melon = add({ name: 'Watermelon', type: 'ellipse', e: { cx: -W * 0.3, cy: y - 6, rx: 9, ry: 6.5 }, ramp: PALM, tone: 1.2, shade: 0.55, rim: 0.5, gloss: 0.3 });
    for (const k of [-0.5, 0, 0.5]) add({ name: 'Melon stripe', type: 'line', pts: [[-W * 0.3 + k * 12, y - 12], [-W * 0.3 + k * 14, y - 6], [-W * 0.3 + k * 12, y]], ramp: PALM, tone: 2.5, w: 1.4, clip: melon.id });
    const slice = add({ name: 'Melon slice', type: 'path', pts: [[-W * 0.12, y], [-W * 0.12 - 7, y - 8], [-W * 0.12 + 7, y - 8]], ramp: FLOWER, tone: 1.1, shade: 0.4, rim: 0.5 });
    add({ name: 'Rind', type: 'line', pts: [[-W * 0.12 - 7, y - 8], [-W * 0.12 + 7, y - 8]], ramp: PALM, tone: 1.4, w: 1.6, clip: slice.id });
    const bowl = (bx, ramp, n, name) => {
      add({ name: 'Bowl', type: 'path', pts: [[bx - 8, y], [bx - 8.5, y - 3.4], [bx + 8.5, y - 3.4], [bx + 8, y]], sharp: [1, 2], ramp: STONE, tone: 0.9, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.3 });
      for (let i = 0; i < n; i++) add({ name, type: 'ellipse', e: { cx: bx + (i - (n - 1) / 2) * 5, cy: y - 5.5 - (i % 2) * 1.8, rx: 2.9, ry: 2.7 }, ramp, tone: 1.1, shade: 0.5, rim: 0.4, gloss: 0.35, cast: 0.3 });
    };
    bowl(W * 0.08, 'coral', 3, 'Orange');
    bowl(W * 0.3, FLOWER, 3, 'Pomegranate');
    const L = hangLantern(add, r, { x: W * 0.2, y: -H + 3, h: 10, w: 7, glass: 'butter', night, chain: 3 });
    awning(add, r, { x0: -W / 2 - 5, x1: W / 2 + 5, y0: -H - 8, y1: -H + 3, ramp: FROND, ramp2: 'cream', stripes: 8, scallops: 6 });
    return { glow: night ? [L.glow] : undefined, moves: { kind: 'pendulum', parts: L.ids, pivot: [W * 0.2, -H + 3], len: 13, period: 1.3 }, contact: { w: W + 8, a: 0.3 }, name: 'Fruit stall', hint: 'a stall of melons, oranges and pomegranates under a green awning' };
  }
  // (the modern one: a juice bar with a blender, cups with straws and a fruit sign)
  const jar = add({ name: 'Blender jar', type: 'path', pts: [[-W * 0.3 - 5, y - 4], [-W * 0.3 - 6, y - 16], [-W * 0.3 + 6, y - 16], [-W * 0.3 + 5, y - 4]], sharp: [1, 2], ramp: 'sky', tone: 0.5, shade: 0.4, gloss: 0.6, rim: 0.4, alpha: 0.9 });
  add({ name: 'Smoothie', type: 'path', soft: false, pts: rect(-W * 0.3 - 7, y - 11, -W * 0.3 + 7, y - 3), ramp: FLOWER, tone: 1, outline: false, clip: jar.id });
  add({ name: 'Blender base', type: 'path', soft: false, pts: rrect(-W * 0.3 - 6, y - 4.5, -W * 0.3 + 6, y, 1.5), ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.5, gloss: 0.3 });
  [['butter', 0], [FLOWER, 1], ['coral', 2], [FROND, 3]].forEach(([ramp, i]) => {
    const cx = -W * 0.08 + i * 10;
    const cup = add({ name: 'Cup', type: 'path', soft: false, pts: [[cx - 3.6, y - 10], [cx + 3.6, y - 10], [cx + 2.8, y], [cx - 2.8, y]], ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.3, alpha: 0.95 });
    add({ name: 'Juice', type: 'path', soft: false, pts: rect(cx - 4, y - 8, cx + 4, y), ramp, tone: 1, outline: false, clip: cup.id });
    add({ name: 'Straw', type: 'line', pts: [[cx + 0.6, y - 9], [cx + 1.6, y - 14], [cx + 3.4, y - 15]], ramp: i % 2 ? TILE : FLOWER, tone: 1, w: 1.1 });
  });
  const sign = add({ name: 'Fruit sign', type: 'ellipse', e: { cx: 0, cy: -H - 13, rx: 10, ry: 10 }, ramp: 'coral', tone: 1, shade: 0.5, rim: 0.5, gloss: 0.35, cast: 0.3 });
  add({ name: 'Sign slice', type: 'path', pts: arc(0, -H - 13, 7, 7, 0, 360, 16), ramp: 'butter', tone: 0.8, outline: false, clip: sign.id });
  for (let k = 0; k < 6; k++) add({ name: 'Segment', type: 'line', pts: [[0, -H - 13], [Math.cos((k * 60) * DEG) * 6.5, -H - 13 + Math.sin((k * 60) * DEG) * 6.5]], ramp: 'coral', tone: 0.9, w: 0.8, clip: sign.id });
  add({ name: 'Leaf', type: 'path', pts: leafPts(3, -H - 22, 7, 2.2, -40, 0.4), ramp: FROND, tone: 1.2, shade: 0.4, rim: 0.4 });
  awning(add, r, { x0: -W / 2 - 5, x1: W / 2 + 5, y0: -H - 6, y1: -H + 4, ramp: FLOWER, ramp2: 'cream', stripes: 8, scallops: 6 });
  const bulbs = [];
  if (night) for (let k = 0; k < 5; k++) bulbs.push(glowAt(-W / 2 + 6 + k * ((W - 12) / 4), -H + 6, 22, '#ffe6a8', 0.35));
  return { glow: night ? [...bulbs, glowAt(0, -ch - 10, 60, '#ffd8a0', 0.25)] : undefined, contact: { w: W + 8, a: 0.3 }, name: 'Juice bar', hint: 'a smoothie and juice bar with a blender and a fruit sign' };
}, { times: ['night'], main: WOOD, accent: FROND });

const lounger = F('lounger', 'Sun lounger', 'Special', ['modern', 'relax', 'seat', 'beach'], ({ r, add }) => {
  const col = r.pick([FLOWER, TILE, 'butter', 'coral']);
  // the umbrella: a pole, a striped canopy tilted toward the sun
  const tilt = r.range(-12, 12);
  const pole = [[16, 0], [16 + tilt * 0.3, -58]];
  add({ name: 'Umbrella pole', type: 'line', pts: pole, ramp: 'cream', tone: 1.4, w: 1.8 });
  const cx = pole[1][0];
  const cy = pole[1][1];
  const canopy = turn([[0, -9], [-12, -6], [-24, 3], [-12, 1.2], [0, 2.2], [12, 1.2], [24, 3], [12, -6]], tilt, 0, 0).map(([x, y]) => [x + cx, y + cy]);
  const cp = add({ name: 'Umbrella', type: 'path', pts: canopy, ramp: col, tone: 1.1, shade: 0.5, rim: 0.5, cast: 0.4 });
  for (const u of [-0.55, 0, 0.55]) add({ name: 'Umbrella stripe', type: 'path', soft: false, pts: turn([[u * 24 - 4, -12], [u * 24 + 4, -12], [u * 30 + 4, 6], [u * 30 - 4, 6]], tilt, 0, 0).map(([x, y]) => [x + cx, y + cy]), ramp: 'cream', tone: 0.6, outline: false, clip: cp.id });
  add({ name: 'Umbrella top', type: 'ellipse', e: { cx: cx + tilt * -0.15, cy: cy - 9, rx: 1.8, ry: 1.8 }, ramp: col, tone: 0.8, gloss: 0.4 });
  // the lounger: a frame and a cushion, its back raised
  for (const x of [-26, -2]) add({ name: 'Leg', type: 'path', soft: false, pts: rect(x - 1, -6, x + 1, 0), ramp: 'iron', tone: 1.4, shade: 0.4 });
  add({ name: 'Frame', type: 'path', soft: false, pts: [[-30, -8], [0, -8], [0, -5.5], [-30, -5.5]], ramp: WOOD, tone: 1.3, shade: 0.4, rim: 0.4, texture: 'grain' });
  add({ name: 'Back rest', type: 'path', soft: false, pts: [[-32, -8], [-40, -22], [-37, -23.5], [-29, -8]], ramp: WOOD, tone: 1.2, shade: 0.4, rim: 0.4, texture: 'grain', cast: 0.3 });
  add({ name: 'Cushion', type: 'path', pts: [[-28, -8], [-1, -8], [-1, -11], [-28, -11], [-30, -10], [-37.5, -22.5], [-35, -23.5], [-27, -11.5]], ramp: col, tone: 0.9, shade: 0.5, rim: 0.45, texture: 'stripes' });
  add({ name: 'Towel', type: 'path', pts: [[-20, -11], [-10, -11], [-9, -8], [-21, -8]], ramp: 'cream', tone: 0.6, shade: 0.4, outline: false, texture: 'stripes' });
  // a little table with a cool drink
  add({ name: 'Table leg', type: 'path', soft: false, pts: rect(5.5, -11, 7.5, 0), ramp: 'iron', tone: 1.4, shade: 0.4 });
  add({ name: 'Table top', type: 'ellipse', e: { cx: 6.5, cy: -11.5, rx: 6, ry: 1.8 }, ramp: 'cream', tone: 0.7, shade: 0.4, rim: 0.5, cast: 0.3 });
  const glass = add({ name: 'Glass', type: 'path', soft: false, pts: [[3.5, -20], [8, -20], [7.4, -12.5], [4.1, -12.5]], ramp: 'sky', tone: 0.4, shade: 0.3, gloss: 0.6, alpha: 0.9 });
  add({ name: 'Drink', type: 'path', soft: false, pts: rect(3, -17, 8.5, -12), ramp: 'coral', tone: 0.9, outline: false, clip: glass.id });
  add({ name: 'Straw', type: 'line', pts: [[6.4, -19], [7.6, -24], [9.6, -25]], ramp: FLOWER, tone: 1, w: 1 });
  add({ name: 'Lemon', type: 'ellipse', e: { cx: 3.5, cy: -19.6, rx: 1.8, ry: 1.8 }, ramp: 'butter', tone: 0.8, gloss: 0.3 });
  add({ name: 'Flip-flop', type: 'ellipse', e: { cx: -16, cy: -0.6, rx: 3.8, ry: 1.3 }, ramp: col, tone: 1.4, shade: 0.4, rim: 0.4 });
  add({ name: 'Flip-flop', type: 'ellipse', e: { cx: -8, cy: -0.4, rx: 3.8, ry: 1.3, a: 8 }, ramp: col, tone: 1.4, shade: 0.4, rim: 0.4 });
  return { contact: { w: 70, a: 0.3 }, moves: { kind: 'cloth', parts: [cp.id], pin: 'pole', amount: 0.15 }, hint: 'a sun lounger under a striped umbrella, a cool drink beside it' };
}, { main: WOOD, accent: FLOWER });

const floatRing = F('float_ring', 'Pool float', 'Special', ['modern', 'goofy', 'pool', 'toy'], ({ r, add }) => {
  const kind = r.pick(['donut', 'ball']);
  if (kind === 'donut') {
    const cx = 0;
    const cy = -9;
    const ring = add({ name: 'Donut float', type: 'path', pts: [...arc(cx, cy, 17, 9, 0, 360, 24)], ramp: 'peach', tone: 1.1, shade: 0.55, rim: 0.5, gloss: 0.4 });
    add({ name: 'Icing', type: 'path', pts: [...arc(cx, cy - 1.4, 15.5, 7.4, 180, 360, 14), ...[[cx + 15, cy - 0.4], [cx + 11, cy + 1.4], [cx + 7, cy + 0.2], [cx + 3, cy + 2.2], [cx - 2, cy + 0.4], [cx - 7, cy + 2], [cx - 12, cy + 0.2], [cx - 15, cy - 0.6]]], ramp: FLOWER, tone: 0.9, shade: 0.4, rim: 0.45, gloss: 0.4, outline: false, clip: ring.id });
    add({ name: 'Hole', type: 'ellipse', e: { cx, cy: cy - 1, rx: 6, ry: 2.6 }, ramp: 'peach', tone: 2.4, shade: 0.3, outline: false, clip: ring.id });
    const cols = ['butter', TILE, FROND, 'cream', 'coral', 'lavender'];
    [[-10, -14], [-4, -15.5], [8, -14.5], [12, -11.5], [-13, -10], [3, -16]].forEach(([dx, dy], i) => add({ name: 'Sprinkle', type: 'line', pts: [[cx + dx, cy + dy + 5], [cx + dx + (i % 2 ? 2 : -2), cy + dy + 4]], ramp: cols[i], tone: 0.9, w: 1.3, clip: ring.id }));
    add({ name: 'Valve', type: 'ellipse', e: { cx: cx + 14, cy: cy + 3, rx: 1.4, ry: 1.2 }, ramp: 'cream', tone: 0.6, outline: false });
  } else {
    const ball = add({ name: 'Beach ball', type: 'ellipse', e: { cx: -6, cy: -10, rx: 10, ry: 10 }, ramp: 'cream', tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.5 });
    for (const [a, ramp] of [[-60, FLOWER], [0, TILE], [60, 'butter']]) add({ name: 'Ball panel', type: 'path', pts: [[-6, -20], ...arc(-6, -10, 10, 10, a - 90 - 14, a - 90 + 14, 4), [-6, 0]].map(([x, y]) => [x, y]), ramp, tone: 1, shade: 0.4, outline: false, clip: ball.id });
    add({ name: 'Ball cap', type: 'ellipse', e: { cx: -6, cy: -20, rx: 2.4, ry: 1.2 }, ramp: 'cream', tone: 0.6, outline: false, clip: ball.id });
    add({ name: 'Bucket', type: 'path', soft: false, pts: [[8, -12], [20, -12], [18.5, 0], [9.5, 0]], ramp: 'coral', tone: 1, shade: 0.5, rim: 0.45, gloss: 0.3 });
    add({ name: 'Bucket handle', type: 'line', pts: arc(14, -12, 6, 4, 180, 360, 8), ramp: 'butter', tone: 1, w: 1 });
    add({ name: 'Spade', type: 'path', soft: false, pts: turn([[20, -2], [28, -2], [29, -5], [20, -4]], -20, 20, -2), ramp: TILE, tone: 1, shade: 0.4, rim: 0.4 });
    add({ name: 'Sandcastle', type: 'path', pts: [[-28, 0], [-28, -7], [-25, -7], [-25, -9.5], [-22, -9.5], [-22, -7], [-19, -7], [-19, -11], [-16, -11], [-16, 0]], sharp: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], ramp: SAND, tone: 1.5, shade: 0.5, rim: 0.5 });
    add({ name: 'Flag', type: 'path', soft: false, pts: [[-17.5, -11], [-17.5, -17], [-13, -15.5], [-17.5, -14]], ramp: FLOWER, tone: 1, shade: 0.3, rim: 0.4 });
  }
  bank(add, r, 0, 48, 3);
  return { contact: { w: 44, a: 0.25 }, moves: { kind: 'bob', amp: 1, period: 2 }, name: kind === 'donut' ? 'Donut float' : 'Beach ball and bucket', hint: 'a goofy pool float left on the sand' };
}, { main: 'peach', accent: FLOWER });

const picnic = F('picnic', 'Picnic', 'Special', ['picnic', 'food', 'rug'], ({ r, add }) => {
  const kind = r.pick(['tea', 'cooler']);
  if (kind === 'tea') {
    add({ name: 'Rug', type: 'path', soft: false, pts: [[-34, 0], [-28, -6], [28, -6], [34, 0]], ramp: FLOWER, tone: 1.3, shade: 0.4, rim: 0.4, texture: 'weave' });
    add({ name: 'Rug border', type: 'line', soft: false, pts: [[-31, -1.6], [-27, -4.8], [27, -4.8], [31, -1.6], [-31, -1.6]], ramp: 'butter', tone: 0.8, w: 1 });
    add({ name: 'Tray', type: 'ellipse', e: { cx: 0, cy: -6, rx: 13, ry: 3 }, ramp: 'brass', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
    pot(add, r, { x: -3, y: -7, h: 10, w: 0.95, kind: 'jug', ramp: 'brass', tone: 0.9, handles: 'one', name: 'Teapot' });
    for (const x of [6, 10.5]) pot(add, r, { x, y: -7, h: 4.6, w: 1, kind: 'round', ramp: TILE, tone: 1, name: 'Tea glass' });
    add({ name: 'Dates bowl', type: 'path', pts: [[-24, -5], [-24.5, -8], [-14.5, -8], [-15, -5]], sharp: [1, 2], ramp: STONE, tone: 0.9, shade: 0.5, rim: 0.45 });
    add({ name: 'Dates', type: 'path', pts: unionPts([{ x: -21.5, y: -9.4, r: 2 }, { x: -18.5, y: -10.2, r: 2.1 }, { x: -16.8, y: -9.2, r: 1.8 }], 20), ramp: 'oak', tone: 1.5, shade: 0.4, gloss: 0.4 });
    cushion(add, r, { x: 22, y: -5, w: 14, h: 7, ramp: TILE });
  } else {
    const box = add({ name: 'Cooler', type: 'path', soft: false, pts: rrect(-24, -18, 2, 0, 3), ramp: TILE, tone: 1.1, shade: 0.55, rim: 0.5, gloss: 0.3 });
    add({ name: 'Lid', type: 'path', soft: false, pts: rrect(-25, -21, 3, -16, 2.4), ramp: 'cream', tone: 0.6, shade: 0.4, rim: 0.5, cast: 0.4 });
    add({ name: 'Handle', type: 'path', soft: false, pts: rrect(-15, -23, -7, -20.5, 1.2), ramp: 'cream', tone: 0.9, shade: 0.4 });
    add({ name: 'Stripe', type: 'path', soft: false, pts: rect(-25, -9, 3, -6.5), ramp: 'cream', tone: 0.8, outline: false, clip: box.id });
    const sl = add({ name: 'Watermelon slice', type: 'path', pts: [[8, 0], [22, 0], [15, -10]], ramp: FLOWER, tone: 1, shade: 0.4, rim: 0.5 });
    add({ name: 'Rind', type: 'line', pts: [[8, -0.4], [22, -0.4]], ramp: PALM, tone: 1.3, w: 1.8, clip: sl.id });
    const bt = add({ name: 'Bottle', type: 'path', pts: [[26, 0], [25.5, -9], [27, -12], [27, -15], [29, -15], [29, -12], [30.5, -9], [30, 0]], sharp: [0, 7], ramp: FROND, tone: 0.9, shade: 0.4, gloss: 0.6, rim: 0.4, alpha: 0.9 });
    add({ name: 'Label', type: 'path', soft: false, pts: rect(25, -7, 31, -3.4), ramp: 'butter', tone: 0.8, outline: false, clip: bt.id });
    add({ name: 'Flip-flop', type: 'ellipse', e: { cx: -32, cy: -0.6, rx: 4, ry: 1.3 }, ramp: 'coral', tone: 1.2, shade: 0.4, rim: 0.4 });
    for (const lx of [-17, -9]) add({ name: 'Sunglasses lens', type: 'ellipse', e: { cx: lx, cy: -23.2, rx: 3.2, ry: 2.1 }, ramp: DEEP, tone: 1.6, shade: 0.3, gloss: 0.6, rim: 0.4 });
    add({ name: 'Sunglasses bridge', type: 'line', pts: [[-14, -23.6], [-12, -24.2]], ramp: DEEP, tone: 2, w: 0.9 });
  }
  return { contact: { w: 66, a: 0.25 }, name: kind === 'tea' ? 'Tea picnic' : 'Cooler and melon', hint: 'a little picnic laid out on the sand' };
}, { main: FLOWER, accent: 'brass' });

// ---------- seats, lamps, pots, planters ----------
const bench = F('tile_bench', 'Tiled bench', 'Special', ['seat', 'bench', 'tiles'], ({ r, add }) => {
  const W = r.range(50, 60);
  const seat = add({ name: 'Bench', type: 'path', soft: false, pts: rrect(-W / 2, -15, W / 2, 0, 2.5), ramp: 'cream', tone: 1.1, shade: 0.55, rim: 0.45 });
  tileBand(add, seat.id, -W / 2, W / 2, -7.5, 7, { ramp: TILE, ramp2: 'butter', n: 6 });
  add({ name: 'Seat top', type: 'path', soft: false, pts: rrect(-W / 2 - 2, -18, W / 2 + 2, -14, 1.6), ramp: STONE, tone: 0.9, shade: 0.4, rim: 0.5, cast: 0.4 });
  add({ name: 'Back', type: 'path', pts: ogee(-W / 2 + 4, W / 2 - 4, -17, -30, 8), sharp: [0, 8], ramp: 'cream', tone: 1.2, shade: 0.5, rim: 0.45 });
  cushion(add, r, { x: -W * 0.2, y: -17.5, w: 14, h: 7, ramp: FLOWER });
  pot(add, r, { x: W / 2 + 9, h: 16, w: 0.8, kind: 'urn', ramp: TILE, tone: 1.2, band: { at: 0.4, h: 2.6, ramp: 'cream' }, pattern: 'waves', name: 'Planter' });
  for (let i = 0; i < 3; i++) add({ name: 'Leaf', type: 'path', pts: leafPts(W / 2 + 9, -16, r.range(10, 13), 2.6, -130 + i * 40, (i - 1) * 0.6), ramp: FROND, tone: 1.2, shade: 0.4, rim: 0.4 });
  return { contact: { w: W + 16, a: 0.3 }, hint: 'a mosaic bench to sit on, a potted plant beside' };
}, { main: 'cream', accent: TILE });

const lanterns = F('lantern', 'Lantern', 'Lamps and braziers', ['lamp', 'light'], ({ r, add, night }) => {
  const kind = r.pick(['string', 'stand']);
  if (kind === 'string') {
    const W = r.range(70, 84);
    for (const sx of [-1, 1]) post(add, r, { x: sx * W / 2, h: 46, w: 3.4, ramp: WOOD, tone: 1.4, name: 'Post' });
    const line = sagLine([-W / 2, -44], [W / 2, -44], 10, 12);
    add({ name: 'String', type: 'line', pts: line, ramp: WOOD, tone: 2, w: 0.9 });
    const glows = [];
    const ids = [];
    const cols = ['butter', FLOWER, TILE, 'coral'];
    for (let i = 0; i < 4; i++) {
      const t = (i + 0.5) / 4;
      const x = -W / 2 + t * W;
      const y = -44 + Math.sin(Math.PI * t) * 10;
      const L = hangLantern(add, r, { x, y, h: 9, w: 7, glass: cols[i], night, chain: 2 });
      ids.push(...L.ids);
      glows.push(L.glow);
    }
    return { glow: night ? glows : undefined, moves: { kind: 'rope', parts: ids, sag: 10 }, contact: { w: W + 6, a: 0.25 }, name: 'Lantern string', hint: 'coloured lanterns on a string between two posts; lit at night' };
  }
  add({ name: 'Foot', type: 'path', soft: false, pts: rrect(-8, -4, 8, 0, 1.5), ramp: 'brass', tone: 1.4, shade: 0.5, rim: 0.4 });
  add({ name: 'Stand', type: 'path', soft: false, pts: rect(-1.4, -34, 1.4, -3.6), ramp: 'brass', tone: 1.4, shade: 0.5, rim: 0.45 });
  const L = hangLantern(add, r, { x: 0, y: -52, h: 18, w: 12, glass: r.pick(['butter', FLOWER, TILE]), night, chain: 0, dome: true });
  add({ name: 'Ring', type: 'line', pts: arc(0, -52, 2.4, 2.4, 0, 360, 10), ramp: 'brass', tone: 1.4, w: 1 });
  add({ name: 'Collar', type: 'path', soft: false, pts: rrect(-3.4, -36, 3.4, -33.5, 1), ramp: 'brass', tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.4 });
  pot(add, r, { x: 12, h: 12, w: 0.85, kind: 'round', ramp: TILE, tone: 1.1, band: { at: 0.45, h: 2.4, ramp: 'cream' }, name: 'Planter' });
  return { glow: night ? [L.glow] : undefined, moves: { kind: 'flicker', amount: 0.15, at: 'night' }, contact: { w: 18, a: 0.3 }, name: 'Lantern stand', hint: 'a tall brass lantern on a stand; lit at night' };
}, { times: ['night'], main: 'brass', accent: 'butter' });

const jars = F('jars', 'Water jars', 'Pots and jars', ['pot', 'clay', 'water', 'breakable'], ({ r, add }) => {
  const kind = r.pick(['row', 'stand']);
  const bands = [TILE, FLOWER, PALM, 'butter'];
  if (kind === 'row') {
    pot(add, r, { x: -12, h: r.range(28, 32), w: 0.72, kind: 'jug', ramp: 'peach', tone: 1.4, band: { at: 0.42, h: 3.2, ramp: r.pick(bands) }, pattern: 'zigzag', handles: 'one', cloth: r.pick([TILE, FLOWER]), name: 'Tall jug' });
    pot(add, r, { x: 7, h: r.range(20, 24), w: 0.9, kind: 'round', ramp: TILE, tone: 1.1, band: { at: 0.45, h: 3, ramp: 'cream' }, pattern: 'waves', handles: 'ears', name: 'Blue pot' });
    pot(add, r, { x: 21, h: 11, w: 1.1, kind: 'round', ramp: 'peach', tone: 1.2, name: 'Cup' });
  } else {
    add({ name: 'Stand', type: 'path', soft: false, pts: rect(-14, -14, 14, -11), ramp: WOOD, tone: 1.2, shade: 0.4, rim: 0.45, texture: 'grain' });
    for (const x of [-12, 12]) add({ name: 'Stand leg', type: 'path', soft: false, pts: rect(x - 1.4, -12, x + 1.4, 0), ramp: WOOD, tone: 1.5, shade: 0.4 });
    pot(add, r, { x: 0, y: -14, h: 30, w: 0.62, kind: 'amphora', ramp: 'peach', tone: 1.4, band: { at: 0.4, h: 3, ramp: r.pick(bands) }, pattern: 'zigzag', handles: 'loops', name: 'Water jar' });
    pot(add, r, { x: 0, y: -46, h: 6, w: 1.4, kind: 'round', ramp: TILE, tone: 1, name: 'Cup lid' });
    pot(add, r, { x: 20, h: 12, w: 0.8, kind: 'tall', ramp: TILE, tone: 1.2, band: { at: 0.4, h: 2.4, ramp: 'cream' }, name: 'Little vase' });
  }
  return { contact: { w: 46, a: 0.3 }, moves: { kind: 'breakable', pieces: 4 }, name: kind === 'row' ? 'Water jars' : 'Water jar on a stand', hint: 'clay water jars painted in blue; they break' };
}, { main: 'peach', accent: TILE });

const planter = F('planter', 'Flower planter', 'Plants and trees', ['plant', 'flowers', 'pot'], ({ r, rv, add, season }) => {
  const W = r.range(28, 36);
  const H = r.range(14, 18);
  const { pts, sharp } = sym([[0, -H], [-W / 2, -H], [-W * 0.44, -H * 0.4], [-W * 0.34, 0], [0, 0]], 0, [1, 3]);
  const pt = add({ name: 'Planter', type: 'path', pts, sharp, ramp: TILE, tone: 1.15, shade: 0.6, rim: 0.5, gloss: 0.3 });
  tileBand(add, pt.id, -W / 2, W / 2, -H * 0.55, 4, { ramp: 'cream', ramp2: TILE, n: 4 });
  const bush = [];
  const n = r.int(5, 7);
  for (let i = 0; i < n; i++) bush.push({ x: (i - (n - 1) / 2) * (W / n) * 1.1 + r.range(-2, 2), y: -H - r.range(6, 14), r: r.range(6, 8.5) });
  bush.push({ x: 0, y: -H - 18, r: 8 });
  const b = add({ name: 'Bougainvillea', type: 'path', pts: unionPts(bush, 44, -H + 1), ramp: PALM, tone: 1.3, shade: 0.55, rim: 0.45, texture: 'leaves', seed: r.int(1, 99) });
  void b;
  const blooms = season === 'spring' || season === 'summer' ? 7 : 4;
  for (let i = 0; i < blooms; i++) {
    const c = bush[i % bush.length];
    const cx = c.x + rv.range(-3, 3);
    const cy = c.y - c.r * 0.4 + rv.range(-2, 2);
    add({ name: 'Bloom cluster', type: 'path', pts: unionPts([{ x: cx, y: cy, r: 2.6 }, { x: cx + 2.4, y: cy + 1.2, r: 2.2 }, { x: cx - 2, y: cy + 1.6, r: 2 }], 18), ramp: FLOWER, tone: 1 + (i % 2) * 0.3, shade: 0.4, rim: 0.45, cast: 0.25 });
  }
  add({ name: 'Rim', type: 'path', soft: false, pts: rrect(-W / 2 - 1.5, -H - 2, W / 2 + 1.5, -H + 1.4, 1.2), ramp: TILE, tone: 0.9, shade: 0.4, rim: 0.5, cast: 0.3 });
  return { contact: { w: W + 6, a: 0.3 }, hint: 'a tiled planter of bougainvillea; full of pink blooms in spring and summer', tags: blooms > 4 ? ['flowers'] : [] };
}, { seasons: ['spring', 'summer'], main: TILE, accent: FLOWER });

const wetRocks = F('wet_rocks', 'Mossy rocks', 'Rocks and formations', ['rock', 'water', 'moss'], ({ r, add }) => {
  const n = r.pick([2, 3]);
  waterPatch(add, r, { w: 60, h: 8, name: 'Shallows' });
  const xs = n === 2 ? [-9, 12] : [-16, 2, 18];
  xs.forEach((x, i) => {
    const w = [30, 22, 18][i] * r.range(0.9, 1.1);
    const h = w * r.range(0.55, 0.7);
    const s = rock(add, r, { x, y: 1, w, h, ramp: STONE, tone: 1.3 + i * 0.1, bands: 0, cracks: 1, name: 'Wet rock' });
    add({ name: 'Moss', type: 'path', pts: lumpPts(r, x - w * 0.1, 1 - h * 0.92, w * 0.32, h * 0.18, 0.15, 10), ramp: FROND, tone: 1.3, shade: 0.4, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), cast: 0.3 });
    add({ name: 'Wet foot', type: 'path', pts: lumpPts(r, x, 0, w * 0.48, h * 0.16, 0.06, 10), ramp: STONE, tone: 2.6, flat: true, outline: false, clip: s.id, alpha: 0.5 });
  });
  tuft(add, r, { x: xs[0] - 16, h: 12, n: 5, ramp: FROND, tone: 1.3, spread: 36, w: 1.5 });
  return { contact: { w: 60, a: 0.25 }, hint: 'smooth wet rocks in the shallows, moss on their tops' };
}, { main: STONE, accent: FROND });

const frondFence = F('frond_fence', 'Palm-frond fence', 'Fences', ['fence', 'palm', 'woven'], ({ r, add }) => {
  const W = r.range(64, 80);
  const H = r.range(28, 34);
  for (const x of [-W / 2, 0, W / 2]) post(add, r, { x, h: H + 4, w: 4, ramp: WOOD, tone: 1.45 });
  const panel = [];
  for (let i = 0; i <= 10; i++) panel.push([-W / 2 + (i / 10) * W, -H + Math.sin(i * 1.7) * 1.4 - (i % 2) * 1.6]);
  const p = add({ name: 'Woven fronds', type: 'path', pts: [[-W / 2, -3], ...panel, [W / 2, -3]], sharp: [0, 12], ramp: 'sage', tone: 1.5, shade: 0.55, rim: 0.45, texture: 'weave', seed: r.int(1, 99) });
  for (let x = -W / 2 + 4; x < W / 2; x += 5) add({ name: 'Frond rib', type: 'line', pts: [[x, -3], [x + 0.6, -H]], ramp: 'sage', tone: 2.4, w: 0.7, clip: p.id });
  for (const y of [-H * 0.35, -H * 0.7]) add({ name: 'Tie rope', type: 'path', soft: false, pts: rect(-W / 2, y - 1, W / 2, y + 1), ramp: WOOD, tone: 1.6, shade: 0.4, rim: 0.4, cast: 0.3 });
  for (const x of [-W / 2, 0, W / 2]) add({ name: 'Post top', type: 'ellipse', e: { cx: x, cy: -H - 4, rx: 2.4, ry: 1.4 }, ramp: WOOD, tone: 1, outline: false });
  tuft(add, r, { x: -W * 0.3, h: 10, n: 5, ramp: FROND, tone: 1.3, spread: 40, w: 1.4 });
  return { contact: { w: W + 6, a: 0.25 }, hint: 'a fence of woven palm fronds tied to posts' };
}, { main: 'sage', accent: WOOD });

const sundial = F('sundial', 'Sundial', 'Statues and totems', ['statue', 'stone', 'time'], ({ r, add }) => {
  const kind = r.pick(['sundial', 'urn']);
  add({ name: 'Plinth', type: 'path', soft: false, pts: rrect(-14, -6, 14, 0, 1.5), ramp: STONE, tone: 1.2, shade: 0.5, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
  const col = add({ name: 'Pedestal', type: 'path', pts: [[-7, -6], [-5, -12], [-6, -26], [-9, -30], [9, -30], [6, -26], [5, -12], [7, -6]], sharp: [0, 3, 4, 7], ramp: STONE, tone: 1.3, shade: 0.6, rim: 0.45, texture: 'speckle', seed: r.int(1, 99) });
  tileBand(add, col.id, -10, 10, -18, 4, { ramp: TILE, n: 2 });
  if (kind === 'sundial') {
    const face = add({ name: 'Dial', type: 'ellipse', e: { cx: 0, cy: -31, rx: 13, ry: 4 }, ramp: 'brass', tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
    for (let k = 0; k < 7; k++) {
      const a = 190 + k * 26.7;
      add({ name: 'Hour line', type: 'line', pts: [[0, -31], [Math.cos(a * DEG) * 11, -31 + Math.sin(a * DEG) * 3.4]], ramp: 'brass', tone: 2.2, w: 0.7, clip: face.id });
    }
    add({ name: 'Gnomon', type: 'path', soft: false, pts: [[-1, -31], [6, -31], [-1, -40]], ramp: 'brass', tone: 1.2, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.4 });
  } else {
    const u = pot(add, r, { y: -30, h: 20, w: 0.95, kind: 'urn', ramp: TILE, tone: 1.1, band: { at: 0.4, h: 3, ramp: 'cream' }, pattern: 'waves', name: 'Urn' });
    for (const sx of [-1, 1]) add({ name: 'Overflow', type: 'line', pts: [[sx * 5, u.top], [sx * 9, u.top + 4], [sx * 10, u.top + 12], [sx * 10.5, -30]], color: 'rgba(214,248,255,0.8)', w: 1.4, taper: true });
  }
  tuft(add, r, { x: 16, h: 9, n: 5, ramp: FROND, tone: 1.3, spread: 40, w: 1.4 });
  return { contact: { w: 32, a: 0.3 }, moves: kind === 'urn' ? { kind: 'water', flow: true } : undefined, name: kind === 'sundial' ? 'Sundial' : 'Urn fountain', hint: kind === 'sundial' ? 'a brass sundial on a tiled pedestal' : 'a tiled urn overflowing with water' };
}, { main: STONE, accent: TILE });

const hammock = F('hammock', 'Hammock', 'Special', ['seat', 'relax', 'rope'], ({ r, add }) => {
  const W = r.range(76, 90);
  for (const sx of [-1, 1]) {
    const T = tube([[sx * W / 2, 0], [sx * (W / 2 - 1), -40]], 3.4, 3, { round0: false });
    add({ name: 'Palm stump', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: WOOD, tone: 1.4, shade: 0.55, rim: 0.4, texture: 'scales', seed: r.int(1, 99) });
    add({ name: 'Stump top', type: 'ellipse', e: { cx: sx * (W / 2 - 1), cy: -41, rx: 3.6, ry: 1.6 }, ramp: WOOD, tone: 0.9, shade: 0.3, outline: false });
    add({ name: 'Tuft', type: 'path', pts: leafPts(sx * (W / 2 - 1), -42, 10, 2.4, sx > 0 ? -60 : -120, 0.4), ramp: FROND, tone: 1.2, shade: 0.4, rim: 0.4 });
  }
  const col = r.pick([FLOWER, TILE, 'butter']);
  const top = sagLine([-W / 2 + 3, -34], [W / 2 - 3, -34], 16, 12);
  const bot = sagLine([-W / 2 + 3, -33], [W / 2 - 3, -33], 24, 12);
  const ropes = [];
  for (const sx of [-1, 1]) ropes.push(add({ name: 'Rope', type: 'line', pts: [[sx * (W / 2 - 2), -36], [sx * (W / 2 - 12), -26]], ramp: 'paper', tone: 2, w: 1 }).id);
  const net = add({ name: 'Hammock', type: 'path', pts: [...top.slice(1, -1), ...bot.slice(1, -1).reverse()], ramp: col, tone: 1.1, shade: 0.55, rim: 0.45, texture: 'stripes', seed: r.int(1, 99) });
  ropes.push(net.id);
  ropes.push(cushion(add, r, { x: -W * 0.24, y: -20, w: 14, h: 6, ramp: 'cream' }).id);
  return { contact: { w: W + 8, a: 0.25 }, moves: { kind: 'rope', parts: ropes, sag: 20, sway: true }, hint: 'a striped hammock slung between two palm stumps' };
}, { main: WOOD, accent: FLOWER });

export const FAMILIES = [datePalm, fanPalm, reeds, lilies, pool, fountain, waterWheel, stepping, footbridge, pavilion, mudHouse, fruitStall, lounger, floatRing, picnic, bench, lanterns, jars, planter, wetRocks, frondFence, sundial, hammock];

// ---------- backgrounds ----------
export const SKY_HOURS = {
  dawn: [[0, '#7c86c8'], [0.5, '#e8a8bc'], [0.82, '#ffd2ac'], [1, '#ffeacc']],
  day: [[0, '#4aa6e6'], [0.55, '#8fd4f0'], [0.85, '#cdeef0'], [1, '#f8f2d8']],
  golden: [[0, '#5a92d6'], [0.5, '#e6c494'], [0.85, '#ffbe74'], [1, '#ffdc98']],
  dusk: [[0, '#3a3a80'], [0.45, '#a46ca0'], [0.8, '#ff9470'], [1, '#ffba84']],
  night: [[0, '#10203e'], [0.6, '#22386a'], [1, '#3c5a88']],
};
const LIGHTS = {
  dawn: { tint: '#ff9aa6', a: 0.12, sun: { x: 0.16, y: 0.56, r: 14, c: '#ffe2bc' } },
  day: { sun: { x: 0.7, y: 0.14, r: 12, c: '#fffbe6' } },
  golden: { tint: '#ffa850', a: 0.15, sun: { x: 0.84, y: 0.44, r: 16, c: '#ffe2a4' } },
  dusk: { tint: '#6a4a90', a: 0.26, sun: { x: 0.88, y: 0.62, r: 18, c: '#ffb48a' } },
  night: { tint: '#1a2c5e', a: 0.5, moon: { x: 0.24, y: 0.16, r: 9, c: '#f0f4ff' } },
};
// A band of still water across a layer (tiles): its surface, soft shine lines.
function lakeBand(add, w, y0, y1, seed) {
  const r = seeded(seed);
  add({ name: 'Water', type: 'path', soft: false, pts: rect(0, y0, w, y1), ramp: WATER, tone: 1.1, flat: true, outline: false });
  add({ name: 'Far water', type: 'path', soft: false, pts: rect(0, y0, w, y0 + (y1 - y0) * 0.3), ramp: WATER, tone: 0.7, flat: true, outline: false, alpha: 0.7 });
  for (let i = 0; i < 10; i++) {
    const x = (i + r.range(0.1, 0.9)) * (w / 10);
    const y = y0 + (y1 - y0) * r.range(0.35, 0.85);
    const L = r.range(10, 24);
    add({ name: 'Shine', type: 'line', pts: [[x, y], [x + L, y]], color: 'rgba(255,255,255,0.6)', w: 1, alpha: 0.8 });
  }
}

const poolBg = bgFamily(THEME, 'pool', 'Oasis pool', (s, seed) => {
  const W = VIEW.w;
  const far = duneLayer(s + 1, W, { n: 3, amp: 26, ramp: SAND, lit: 1, dark: 1.7, ripples: 0, edge: 2.2 });
  const grove = hillLayer(s + 2, W, { amp: 4, ramp: SAND, tone: 1.4, dark: 1.9, waves: [2, 3], shadeBand: false });
  alongTop(grove, s + 3, W, { n: 9, gap: 36, draw: (add, x, y, r) => palmSil(add, x, y + 3, r.range(40, 64), { ramp: PALM, tone: r.range(1.9, 2.3), lean: r.range(-12, 12), seed: r.int(1, 999) }) });
  const lake = layerBench();
  bodyUnder(lake.add, lineOf(() => 0, W, 40), W, 160, { name: 'Bank', ramp: SAND, tone: 1.5 });
  lakeBand(lake.add, W, -2, 40, s + 4);
  const near = hillLayer(s + 5, W, { amp: 5, ramp: SAND, tone: 1.55, dark: 2.1, waves: [2, 5] });
  alongTop(near, s + 6, W, { n: 6, gap: 60, draw: (add, x, y, r) => tuft(add, r, { x, y: y + 4, h: r.range(12, 18), n: 6, ramp: FROND, tone: 1.4, spread: 34, w: 1.5 }) });
  alongTop(near, s + 7, W, { n: 3, gap: 120, draw: (add, x, y, r) => rock(add, r, { x, y: y + 5, w: r.range(16, 22), h: r.range(9, 12), ramp: STONE, tone: 1.4, cracks: 0 }) });
  const fg = layerBench();
  const fgy = -230;
  for (const [a, L] of [[-30, 120], [-5, 100], [20, 90], [45, 70]]) fg.add({ name: 'Frond', type: 'path', pts: leafPts(-30, fgy, L, 14, a, 1.6), ramp: DEEP, tone: 2.6, flat: true, outline: false });
  fg.add({ name: 'Reeds', type: 'path', pts: [[400, 2], [410, -40], [416, -10], [424, -56], [430, -12], [440, -46], [446, -8], [460, -30], [470, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'pool', name: 'Oasis pool', seed, tags: ['water', 'palms', 'lake'], hint: 'a palm grove round still blue water, dunes beyond',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 150, w: W, shapes: cloudBand(s + 8, W, { n: 3, y: -96, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Far dunes', depth: 0.15, scroll: 0.2, y: 176, w: W, haze: 0.55, shapes: far.shapes },
      { id: 'grove', name: 'Palm grove', depth: 0.45, scroll: 0.45, y: 204, w: W, haze: 0.22, shapes: grove.shapes },
      { id: 'lake', name: 'The pool', depth: 0.6, scroll: 0.6, y: 210, w: W, haze: 0.06, shapes: lake.shapes },
      { id: 'near', name: 'Near bank', depth: 0.85, scroll: 0.85, y: 260, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'grove'], colour: '#fff2dc', alpha: 0.45, y: 182, h: 16, kind: 'shimmer' }],
    foreground: [{ id: 'fronds', name: 'Hanging fronds and reeds', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: { ...LIGHTS, night: { ...LIGHTS.night, lamps: [{ layer: 'grove', x: 140, y: -10, r: 30, c: '#ffd890', k: 0.45 }, { layer: 'grove', x: 330, y: -8, r: 26, c: '#ffd890', k: 0.4 }] } },
    seasons: { spring: { layers: { near: blooms(near, s + 9, W, 6) } } },
  });
});
// A few spring flowers along a layer (each a soft five-lobed bloom, in clumps well apart).
function blooms(layer, seed, w, n) {
  const out = [];
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.1, 0.9)) / n) * w;
    const y = layer.top(x) + r.range(3, 8);
    const ramp = r.pick([FLOWER, 'butter', 'lavender']);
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

const townBg = bgFamily(THEME, 'town', 'Palm town', (s, seed) => {
  const W = VIEW.w;
  const far = duneLayer(s + 1, W, { n: 2, amp: 22, ramp: SAND, lit: 1, dark: 1.6, ripples: 0, edge: 2 });
  const town = layerBench();
  const tTop = (x) => -1.5 * Math.sin((2 * Math.PI * 2 * x) / W);
  bodyUnder(town.add, lineOf(tTop, W, 12), W, 160, { name: 'Ground', ramp: SAND, tone: 1.4 });
  const r = seeded(s + 2);
  let x = 6;
  const lamps = [];
  while (x < W - 20) {
    const bw = r.range(24, 44);
    const bh = r.range(20, 42);
    const tone = r.range(1.5, 1.9);
    town.add({ name: 'House', type: 'path', soft: false, pts: rrect(x, tTop(x) - bh, x + bw, tTop(x) + 2, 2.5), ramp: SAND, tone, flat: true, outline: false });
    if (r() < 0.4) town.add({ name: 'Dome', type: 'path', pts: [[x + bw * 0.2, tTop(x) - bh + 1], [x + bw * 0.2, tTop(x) - bh - 6], [x + bw * 0.5, tTop(x) - bh - 14], [x + bw * 0.8, tTop(x) - bh - 6], [x + bw * 0.8, tTop(x) - bh + 1]], sharp: [0, 4], ramp: r() < 0.5 ? TILE : SAND, tone: tone - 0.1, flat: true, outline: false });
    if (r() < 0.25) {
      const tx = x + bw * 0.8;
      town.add({ name: 'Tower', type: 'path', soft: false, pts: [[tx - 4, tTop(x) - bh + 2], [tx - 4, tTop(x) - bh - 28], [tx, tTop(x) - bh - 36], [tx + 4, tTop(x) - bh - 28], [tx + 4, tTop(x) - bh + 2]], ramp: SAND, tone: tone - 0.2, flat: true, outline: false });
    }
    const wx = x + bw * r.range(0.25, 0.65);
    const wy = tTop(x) - bh * r.range(0.4, 0.7);
    town.add({ name: 'Window', type: 'path', pts: [[wx - 2, wy + 3], [wx - 2, wy - 1], [wx, wy - 3], [wx + 2, wy - 1], [wx + 2, wy + 3]], sharp: [0, 4], ramp: DEEP, tone: 2.2, flat: true, outline: false });
    lamps.push({ layer: 'town', x: wx, y: wy, r: 14, c: '#ffd890', k: 0.65 });
    x += bw + r.range(-4, 8);
  }
  const palms = hillLayer(s + 3, W, { amp: 3, ramp: SAND, tone: 1.6, dark: 2, waves: [3], shadeBand: false });
  alongTop(palms, s + 4, W, { n: 6, gap: 60, draw: (add, px, py, rr) => palmSil(add, px, py + 3, rr.range(56, 74), { ramp: PALM, tone: rr.range(1.6, 2), lean: rr.range(-14, 14), seed: rr.int(1, 999) }) });
  const near = hillLayer(s + 5, W, { amp: 3, ramp: SAND, tone: 1.75, dark: 2.2, waves: [2, 4] });
  for (let i = 0; i < 4; i++) {
    const wx = i * (W / 4) + 30;
    near.add({ name: 'Low wall', type: 'path', pts: rrect(wx, near.top(wx) - 12, wx + 56, near.top(wx) + 4, 4), soft: false, ramp: SAND, tone: 1.4, flat: true, outline: false });
    near.add({ name: 'Wall shade', type: 'path', soft: false, pts: rect(wx + 44, near.top(wx) - 12, wx + 56, near.top(wx) + 4), ramp: SAND, tone: 2.2, flat: true, outline: false, alpha: 0.6 });
    near.add({ name: 'Pot', type: 'path', pts: [[wx + 60, near.top(wx) + 3], [wx + 58, near.top(wx) - 6], [wx + 62, near.top(wx) - 12], [wx + 66, near.top(wx) - 6], [wx + 64, near.top(wx) + 3]], ramp: 'peach', tone: 1.4, flat: true, outline: false });
  }
  const fg = layerBench();
  fg.add({ name: 'Arch pillar', type: 'path', soft: false, pts: rect(-10, -270, 26, 2), ramp: DEEP, tone: 2.6, flat: true, outline: false });
  fg.add({ name: 'Arch pillar', type: 'path', soft: false, pts: rect(454, -270, 490, 2), ramp: DEEP, tone: 2.6, flat: true, outline: false });
  fg.add({ name: 'Arch', type: 'path', pts: [[-10, -272], [490, -272], [490, -170], [454, -190], [380, -236], [240, -256], [100, -236], [26, -190], [-10, -170]], sharp: [0, 1, 2, 8], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'town', name: 'Palm town', seed, tags: ['town', 'domes', 'palms'], hint: 'a mud-brick town with domes and towers through an arch, palms in front; windows lit at night',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 150, w: W, shapes: cloudBand(s + 6, W, { n: 3, y: -96, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Far dunes', depth: 0.15, scroll: 0.2, y: 178, w: W, haze: 0.55, shapes: far.shapes },
      { id: 'town', name: 'The town', depth: 0.4, scroll: 0.4, y: 206, w: W, haze: 0.25, shapes: town.shapes },
      { id: 'palms', name: 'Palms', depth: 0.62, scroll: 0.62, y: 226, w: W, haze: 0.08, shapes: palms.shapes },
      { id: 'near', name: 'Walls and pots', depth: 0.85, scroll: 0.85, y: 254, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'town'], colour: '#fff0d8', alpha: 0.4, y: 186, h: 14, kind: 'shimmer' }],
    foreground: [{ id: 'arch', name: 'Arch', scroll: 1.25, y: 270, w: W, shapes: fg.shapes }],
    lights: { ...LIGHTS, dusk: { ...LIGHTS.dusk, lamps: lamps.slice(0, 4) }, night: { ...LIGHTS.night, lamps } },
    seasons: { spring: { layers: { near: blooms(near, s + 7, W, 5) } } },
  });
});

const gardenBg = bgFamily(THEME, 'garden', 'Water garden', (s, seed) => {
  const W = VIEW.w;
  const far = hillLayer(s + 1, W, { amp: 8, ramp: SAND, tone: 1.1, dark: 1.5, waves: [1, 2], shadeBand: false });
  alongTop(far, s + 2, W, { n: 7, gap: 50, draw: (add, x, y, r) => palmSil(add, x, y + 2, r.range(36, 50), { ramp: PALM, tone: 1.5, lean: r.range(-10, 10), seed: r.int(1, 999) }) });
  const px = 300;
  far.add({ name: 'Pavilion', type: 'path', soft: false, pts: rect(px - 30, far.top(px) - 26, px + 30, far.top(px) + 2), ramp: 'cream', tone: 1.2, flat: true, outline: false });
  far.add({ name: 'Pavilion dome', type: 'path', pts: [[px - 22, far.top(px) - 25], [px - 22, far.top(px) - 32], [px - 10, far.top(px) - 46], [px, far.top(px) - 52], [px + 10, far.top(px) - 46], [px + 22, far.top(px) - 32], [px + 22, far.top(px) - 25]], sharp: [0, 6], ramp: TILE, tone: 1.2, flat: true, outline: false });
  const mid = layerBench();
  bodyUnder(mid.add, lineOf(() => 0, W, 40), W, 160, { name: 'Lawn', ramp: FROND, tone: 1.5 });
  mid.add({ name: 'Canal wall', type: 'path', soft: false, pts: rect(0, 4, W, 18), ramp: STONE, tone: 1.2, flat: true, outline: false });
  mid.add({ name: 'Canal', type: 'path', soft: false, pts: rect(0, 6, W, 15), ramp: WATER, tone: 1, flat: true, outline: false });
  for (let x = 6; x < W; x += 24) mid.add({ name: 'Tile', type: 'path', soft: false, pts: [[x, 16.5], [x + 3, 15], [x + 6, 16.5], [x + 3, 18]], ramp: TILE, tone: 1.2, flat: true, outline: false });
  for (let i = 0; i < 8; i++) mid.add({ name: 'Shine', type: 'line', pts: [[i * 60 + 10, 10], [i * 60 + 30, 10]], color: 'rgba(255,255,255,0.6)', w: 1 });
  for (let i = 0; i < 6; i++) coneSil(mid.add, i * (W / 6) + 40, 2, 60, { ramp: PALM, tone: 2.1, w: 15, seed: s + i });
  const near = hillLayer(s + 3, W, { amp: 3, ramp: FROND, tone: 1.3, dark: 1.9, waves: [2, 3] });
  alongTop(near, s + 4, W, {
    n: 5, gap: 80, draw: (add, x, y, r) => {
      add({ name: 'Flower bed', type: 'path', pts: unionPts([{ x: x - 10, y: y - 1, r: 9 }, { x, y: y - 4, r: 11 }, { x: x + 11, y: y - 1, r: 8 }], 30, y + 6), ramp: PALM, tone: 1.4, flat: true, outline: false });
      for (let k = 0; k < 4; k++) add({ name: 'Bloom', type: 'ellipse', e: { cx: x - 12 + k * 8, cy: y - 7 - (k % 2) * 3, rx: 3, ry: 2.6 }, ramp: r.pick([FLOWER, 'butter', 'coral']), tone: 1, flat: true, outline: false });
    },
  });
  const fg = layerBench();
  const top = sagLine([-20, -250], [500, -250], 30, 24);
  fg.add({ name: 'Lantern string', type: 'line', pts: top, ramp: DEEP, tone: 2.6, w: 1.4 });
  for (let i = 1; i < 6; i++) {
    const [lx, ly] = top[i * 4];
    fg.add({ name: 'Lantern', type: 'path', pts: [[lx, ly], [lx - 6, ly + 8], [lx - 5, ly + 16], [lx, ly + 20], [lx + 5, ly + 16], [lx + 6, ly + 8]], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  }
  fg.add({ name: 'Potted plant', type: 'path', pts: unionPts([{ x: 10, y: -40, r: 20 }, { x: -6, y: -30, r: 16 }, { x: 26, y: -28, r: 14 }], 30, 2), ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'garden', name: 'Water garden', seed, tags: ['garden', 'canal', 'tiles'], hint: 'a tiled canal through a garden of cypress and flower beds, a blue-domed pavilion beyond',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 150, w: W, shapes: cloudBand(s + 5, W, { n: 3, y: -96, scale: 0.9, flat: 0.45 }) },
      { id: 'far', name: 'Palms and pavilion', depth: 0.25, scroll: 0.25, y: 186, w: W, haze: 0.45, shapes: far.shapes },
      { id: 'canal', name: 'Canal and cypresses', depth: 0.55, scroll: 0.55, y: 214, w: W, haze: 0.12, shapes: mid.shapes },
      { id: 'near', name: 'Flower beds', depth: 0.85, scroll: 0.85, y: 254, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'canal'], colour: '#f4fff8', alpha: 0.3, y: 196, h: 14, kind: 'mist' }],
    foreground: [{ id: 'lanterns', name: 'Lanterns and a potted plant', scroll: 1.25, y: 270, w: W, shapes: fg.shapes }],
    lights: { ...LIGHTS, night: { ...LIGHTS.night, lamps: [{ layer: 'far', x: px, y: -12, r: 30, c: '#ffd890', k: 0.6 }] } },
    seasons: { spring: { layers: { near: blooms(near, s + 6, W, 6) } } },
  });
});
export const BACKGROUNDS = [poolBg, townBg, gardenBg];

// ---------- effects ----------
const FX = (id, name, o) => fxOf(THEME, id, name, o);
export const EFFECTS = [
  FX('ripples', 'Water ripples', {
    cat: 'ambient', element: 'water', size: 'big', loop: true, dur: 2.4, tags: ['water', 'calm'],
    layers: [
      { name: 'Ripple', kind: 'ring', t0: 0, t1: 1.6, y: -2, s0: 4, s1: 34, a0: 0.8, a1: 0, squash: 0.25, thick: 3.4, color: '#8cd5c9', core: '#ffffff', ease: 'smooth' },
      { name: 'Ripple, later', kind: 'ring', t0: 0.8, t1: 2.4, y: -2, s0: 4, s1: 34, a0: 0.7, a1: 0, squash: 0.25, thick: 3, color: '#8cd5c9', core: '#ffffff', ease: 'smooth' },
      { name: 'Glints', kind: 'sparkles', t0: 0, t1: 2.4, y: -3, n: 6, s0: 2.4, s1: 1.6, a0: 0.9, a1: 0, spread0: 8, spread1: 36, squash: 0.25, seed: 3, color: '#e8fffa', core: '#ffffff' },
    ],
  }),
  FX('fountain_spray', 'Fountain spray', {
    cat: 'ambient', element: 'water', size: 'hit', loop: true, dur: 1.6, tags: ['water', 'fountain'],
    layers: [
      { name: 'Spray', kind: 'motes', t0: 0, t1: 1.6, y: -30, n: 12, s0: 2.6, s1: 2, a0: 1, a1: 0, spread0: 2, spread1: 18, rise: 8, fall: 34, seed: 9, color: '#b8f0f4', core: '#ffffff', ease: 'linear' },
      { name: 'Bubbles', kind: 'bubbles', t0: 0.2, t1: 1.6, y: -4, n: 6, s0: 2, s1: 2.8, a0: 0.9, a1: 0, spread0: 2, spread1: 14, rise: 12, sway: 3, seed: 4, color: '#8cd5c9', core: '#ffffff' },
      { name: 'Mist', kind: 'glow', t0: 0, t1: 1.6, y: -10, s0: 14, s1: 22, a0: 0.3, a1: 0, squash: 0.6, color: '#d8f8f8', core: '#ffffff', ease: 'smooth' },
    ],
  }),
  FX('breeze', 'Cool breeze', {
    cat: 'ambient', element: 'wind', size: 'big', loop: true, dur: 3, tags: ['weather', 'wind', 'leaves'],
    layers: [
      { name: 'Leaves', kind: 'petals', t0: 0, t1: 3, y: -50, n: 6, s0: 4, s1: 3.6, a0: 1, a1: 0.8, spread0: 4, spread1: 70, squash: 0.3, sway: 14, swayHz: 0.7, fall: 40, spin: 1.2, seed: 21, color: '#8ac460', core: '#e1e9d4' },
      { name: 'Breeze', kind: 'smear', t0: 0, t1: 1.4, y: -30, s0: 50, s1: 60, a0: 0.35, a1: 0, from: -110, to: -70, thick: 2, color: '#d8fff0', core: '#ffffff', ease: 'smooth' },
      { name: 'Cool air', kind: 'motes', t0: 0.4, t1: 3, y: -20, n: 8, s0: 4, s1: 3, a0: 0.6, a1: 0, spread0: 6, spread1: 60, squash: 0.3, sway: 10, rise: 6, seed: 33, color: '#c8fff0', core: '#ffffff', ease: 'linear' },
    ],
  }),
  FX('splash', 'Splash', {
    cat: 'impact', element: 'water', size: 'hit', dur: 0.6, tags: ['water', 'hit'],
    layers: [
      { name: 'Ring', kind: 'ring', t0: 0, t1: 0.45, y: -2, s0: 4, s1: 28, a0: 0.9, a1: 0, squash: 0.35, thick: 5, color: '#8cd5c9', core: '#ffffff' },
      { name: 'Droplets', kind: 'motes', t0: 0, t1: 0.6, y: -6, n: 10, s0: 3, s1: 2.2, a0: 1, a1: 0, spread0: 2, spread1: 22, rise: 22, fall: 40, seed: 15, color: '#b8f0f4', core: '#ffffff' },
      { name: 'Bubbles', kind: 'bubbles', t0: 0.05, t1: 0.6, y: -4, n: 6, s0: 2.2, s1: 3, a0: 1, a1: 0, spread0: 2, spread1: 16, rise: 10, seed: 6, color: '#8cd5c9', core: '#ffffff' },
      { name: 'Splash glow', kind: 'glow', t0: 0, t1: 0.3, y: -6, s0: 6, s1: 20, a0: 0.8, a1: 0, color: '#c7f0ea', core: '#ffffff', add: true },
    ],
  }),
  FX('spring_heal', 'Oasis spring', {
    cat: 'heal', element: 'water', size: 'big', dur: 1.2, tags: ['heal', 'water', 'cool'],
    layers: [
      { name: 'Pool glow', kind: 'glow', t0: 0, t1: 1.2, y: 0, s0: 10, s1: 30, a0: 0.7, a1: 0, squash: 0.35, color: '#4cc8c0', core: '#e8fffa', add: true, ease: 'smooth' },
      { name: 'Ring', kind: 'ring', t0: 0, t1: 0.9, y: 0, s0: 6, s1: 40, a0: 0.9, a1: 0, squash: 0.35, thick: 5, color: '#8cd5c9', core: '#ffffff' },
      { name: 'Rising bubbles', kind: 'bubbles', t0: 0.05, t1: 1.2, y: -4, n: 9, s0: 2.4, s1: 3.4, a0: 1, a1: 0.2, spread0: 4, spread1: 18, rise: 46, sway: 4, seed: 27, color: '#8cd5c9', core: '#ffffff' },
      { name: 'Sparkles', kind: 'sparkles', t0: 0.2, t1: 1.2, y: -16, n: 8, s0: 3.6, s1: 2.2, a0: 1, a1: 0.3, spread0: 4, spread1: 22, rise: 30, seed: 8, color: '#e8fffa', core: '#ffffff' },
    ],
  }),
  FX('night_glimmers', 'Night glimmers', {
    cat: 'ambient', element: 'stars', size: 'big', loop: true, dur: 3.2, tags: ['night', 'glow', 'calm'],
    layers: [
      { name: 'Glimmers', kind: 'motes', t0: 0, t1: 3.2, y: -20, n: 9, s0: 4, s1: 3.4, a0: 1, a1: 0, spread0: 10, spread1: 60, squash: 0.5, sway: 10, swayHz: 0.6, rise: 16, seed: 37, color: '#fff2a8', core: '#ffffff', ease: 'linear' },
      { name: 'Glimmers, further', kind: 'motes', t0: 1, t1: 3.2, y: -34, n: 6, s0: 3, s1: 2.6, a0: 0.8, a1: 0, spread0: 10, spread1: 70, squash: 0.5, sway: 12, swayHz: 0.5, rise: 12, seed: 41, color: '#c8fff0', core: '#ffffff', ease: 'linear' },
    ],
  }),
];

// ---------- what's saved ----------
export const PICKS = {
  props: [
    ['date_palm', 1], ['date_palm', 2], ['date_palm', 3], ['fan_palm', 1], ['fan_palm', 2],
    ['reeds', 1, ['spring']], ['reeds', 2, ['spring']], ['lilies', 1, ['summer']], ['lilies', 2, ['spring']],
    ['pool', 1], ['pool', 2], ['fountain', 1, ['night']], ['fountain', 2, ['night']], ['water_wheel', 1],
    ['stepping_stones', 1], ['footbridge', 1],
    ['pavilion', 1, ['night']], ['mud_house', 1, ['night']], ['mud_house', 4, ['night']],
    ['fruit_stall', 1, ['night']], ['fruit_stall', 2, ['night']],
    ['lounger', 1], ['lounger', 2], ['float_ring', 1], ['float_ring', 2], ['picnic', 1], ['picnic', 2],
    ['tile_bench', 1], ['lantern', 1, ['night']], ['lantern', 2, ['night']],
    ['jars', 1], ['jars', 2], ['planter', 1, ['spring']], ['planter', 2, ['summer']],
    ['wet_rocks', 1], ['wet_rocks', 2], ['frond_fence', 1], ['sundial', 1], ['sundial', 3], ['hammock', 1],
  ],
  backgrounds: [['pool', 1], ['town', 1], ['garden', 1]],
};
