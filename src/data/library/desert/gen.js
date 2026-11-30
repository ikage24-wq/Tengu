// Desert dunes (docs/library.md, pack 2 "Dry, hot and high"): bright, wide, shimmering. The theme's generators:
// its prop families (each `draft(seed, { season, time })` a whole library prop, pure and seeded, never
// Math.random), its background sets (far mesas to near dunes, skies for every hour) and its effects. The game's
// time is anything (the player: "it can be everything, future, space, cartoony, anime, movies, current time"), so
// the desert has its old caravans and its roadside motels, its film sets and a saucer that came down too fast.
// PICKS are the drafts saved into props/, backgrounds/ and fx/ (tools/zz-lib-dry-save.mjs writes them).
import { family, wobble, strata, shadeSide, rect, rrect, arc, sym, tube, smoothLine, offsetLine, sagLine, turn, flame, glowAt, LIT, rock, pot, barrel, crate, sack, post, hangLantern, awning, tuft, cushion, starPts, arrowPts, crescentPts, wheel, sparklePts, lumpPts, unionPts, leafPts, DEG } from './kit.js';
import { flower } from '../../../render/roompieces/nature.js';
import { VIEW, layerBench, lineOf, bodyUnder, skyStars, cloudBand, duneLayer, mesaLayer, mountainLayer, hillLayer, alongTop, bgSet, bgFamily, fxOf } from './scenery.js';
import { seeded } from '../../../render/roompieces/nature.js';

export const THEME = 'desert';
// Made the Colours tool's way (tools/zz-lib-dry-palette.mjs: rampOf from each colour, lit warm, shaded cool, soft
// ink; checked to tell apart).
export const PALETTE = {
  desert_sand: ['#f7f3e4', '#eedcaf', '#e8b868', '#d17628', '#733c25'],
  desert_clay: ['#f0e6d5', '#e3bd95', '#dc8a50', '#ac4a29', '#55231f'],
  desert_sky: ['#e4f4f7', '#afdeee', '#68bbe9', '#2779d3', '#253d74'],
  desert_cactus: ['#cdded1', '#9cc3a8', '#68aa84', '#467662', '#243632'],
  desert_wood: ['#ddd6c6', '#c5b091', '#b0845a', '#774f3d', '#33221f'],
  desert_stone: ['#f1eee9', '#dbcec1', '#c2a18e', '#9f695a', '#5c3e3c'],
  desert_cloth: ['#aed3d7', '#73b5c5', '#3e8cae', '#2a4d6b', '#1b2536'],
  desert_rose: ['#f2e1df', '#e3a3a2', '#d8606a', '#af3251', '#5b253c'],
  desert_deep: ['#c4b9d0', '#9886b6', '#68569a', '#473960', '#272131'],
};
const SAND = 'desert_sand';
const CLAY = 'desert_clay';
const SKY = 'desert_sky';
const CACT = 'desert_cactus';
const WOOD = 'desert_wood';
const STONE = 'desert_stone';
const CLOTH = 'desert_cloth';
const ROSE = 'desert_rose';
const DEEP = 'desert_deep';
const F = (id, name, cat, tags, draw, base = {}) => family(THEME, id, name, cat, tags, draw, { main: base.main ?? SAND, accent: base.accent ?? CLAY, ...base });

// A low drift of sand round something's foot (drawn after it, so it's half buried).
function drift(add, r, x, w, h = 4, name = 'Sand drift') {
  const pts = [[x - w / 2, 0.6]];
  for (let i = 1; i < 6; i++) pts.push([x - w / 2 + (i / 6) * w, -h * Math.sin((i / 6) * Math.PI) * r.range(0.8, 1.15)]);
  pts.push([x + w / 2, 0.6]);
  return add({ name, type: 'path', pts, sharp: [0, pts.length - 1], ramp: SAND, tone: 1.5, shade: 0.45, rim: 0.5, outline: true });
}
// A pebble or two (never a scatter of specks: few and big enough to read).
function pebbles(add, r, xs, ramp = STONE) {
  for (const x of xs) {
    const w = r.range(4, 6.5);
    add({ name: 'Pebble', type: 'path', pts: lumpPts(r, x, -w * 0.3, w / 2, w * 0.32, 0.08, 9, 0), ramp, tone: r.range(1, 1.6), shade: 0.5, rim: 0.4, gloss: 0.15 });
  }
}
// A cactus flower: soft petals round a gold middle (spring).
const bloom = (add, rv, x, y, rad, ramp = 'cream', n = 5) => flower(add, x, y, rad, n, ramp, rv, 'butter');

// ---------- plants ----------
const saguaro = F('saguaro', 'Saguaro cactus', 'Plants and trees', ['plant', 'cactus', 'tall'], ({ r, rv, add, season }) => {
  const H = r.range(56, 84);
  const R = r.range(6.4, 8.4);
  const lean = r.range(-5, 5);
  const nArms = r.pick([1, 2, 2, 3]);
  const side0 = r.chance(0.5) ? -1 : 1;
  const arms = [];
  for (let i = 0; i < nArms; i++) arms.push({ side: i % 2 ? -side0 : side0, at: r.range(0.3, 0.55) + (i >= 2 ? 0.14 : 0), out: r.range(7, 12), up: H * r.range(0.2, 0.36), rr: R * r.range(0.64, 0.78) });
  drift(add, r, lean * 0.1, R * 4.2, 4.5, 'Sand mound');
  const tops = [];
  for (const a of arms) {
    const y0 = -H * a.at;
    const x0 = lean * a.at;
    const line = smoothLine([[x0, y0], [x0 + a.side * a.out * 0.75, y0 + 0.6], [x0 + a.side * a.out, y0 - a.rr * 1.4], [x0 + a.side * (a.out + 0.8), y0 - a.up]], 3);
    const arm = add({ name: 'Arm', type: 'path', pts: tube(line, a.rr, a.rr * 0.94), ramp: CACT, tone: 1.4, shade: 0.6, rim: 0.4 });
    for (const k of [-0.42, 0.38]) add({ name: 'Rib', type: 'line', pts: offsetLine(line, a.rr * k).slice(2), ramp: CACT, tone: 2.6, w: 0.8, clip: arm.id });
    tops.push([x0 + a.side * (a.out + 0.8), y0 - a.up - a.rr * 0.9, a.rr]);
  }
  const spine = smoothLine([[0, 0], [lean * 0.35, -H * 0.35], [lean * 0.7, -H * 0.7], [lean, -H + R]], 4);
  const T = tube(spine, R * 1.05, R * 0.95, { round0: false });
  const trunk = add({ name: 'Trunk', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: CACT, tone: 1.25, shade: 0.65, rim: 0.45, cast: 0.45 });
  for (const k of [-0.62, -0.22, 0.2, 0.6]) add({ name: 'Rib', type: 'line', pts: offsetLine(spine, R * k), ramp: CACT, tone: 2.5, w: 0.85, clip: trunk.id });
  add({ name: 'Shine', type: 'line', pts: offsetLine(spine, -R * 0.42).slice(4, -3), color: 'rgba(255,252,236,0.4)', w: 1.6, taper: true, clip: trunk.id });
  add({ name: 'Crown', type: 'ellipse', e: { cx: lean, cy: -H + R * 0.3, rx: R * 0.6, ry: R * 0.28 }, ramp: CACT, tone: 0.5, shade: 0.2, outline: false, clip: trunk.id, alpha: 0.7, blur: 0.6 });
  tops.push([lean, -H - 0.4, R]);
  drift(add, r, lean * 0.05 + r.range(-2, 2), R * 3, 3, 'Sand at the foot');
  pebbles(add, r, [-R * 2.2, R * 2.4].map((v) => v + r.range(-2, 2)));
  if (season === 'spring') for (const [x, y, rr] of tops) for (let i = 0, n = rr > 6 ? 3 : 2; i < n; i++) bloom(add, rv, x + (i - (n - 1) / 2) * rr * 0.7, y + Math.abs(i - (n - 1) / 2) * 1.6, rv.range(2.6, 3.2), 'cream');
  return { contact: { w: R * 4.4, a: 0.3 }, hint: 'a tall saguaro, arms raised; white blossoms on its tops in spring', tags: season === 'spring' ? ['flowers'] : [] };
}, { seasons: ['spring'], main: CACT, accent: SAND });

const barrelCactus = F('barrel_cactus', 'Barrel cactus', 'Plants and trees', ['plant', 'cactus', 'round'], ({ r, rv, add, season }) => {
  const potted = r.chance(0.34);
  const n = potted ? 1 : r.pick([1, 2, 3, 3]);
  const sizes = [1, 0.66, 0.5].slice(0, n);
  const spots = [0, r.chance(0.5) ? -1 : 1, 0];
  spots[2] = -spots[1];
  let base = 0;
  let potW = 0;
  if (potted) {
    potW = r.range(22, 28);
    const ph = r.range(13, 17);
    const { pts, sharp } = sym([[0, -ph], [-potW / 2, -ph], [-potW * 0.42, -ph * 0.4], [-potW * 0.34, 0], [0, 0]], 0, [1, 3]);
    const pt = add({ name: 'Pot', type: 'path', pts, sharp, ramp: CLAY, tone: 1.6, shade: 0.6, rim: 0.45, gloss: 0.2 });
    add({ name: 'Painted band', type: 'path', soft: false, pts: rect(-potW / 2, -ph * 0.62, potW / 2, -ph * 0.46), ramp: CLOTH, tone: 1.4, outline: false, clip: pt.id });
    base = -ph + 1.5;
  }
  const tops = [];
  for (let i = 0; i < n; i++) {
    const k = sizes[i];
    const w = r.range(18, 26) * k * (potted ? 0.95 : 1);
    const h = w * r.range(0.95, 1.3);
    const x = spots[i] * (sizes[0] * 13 + w * 0.42) + (i ? r.range(-1, 1) : 0);
    const y = base + (i ? r.range(0, 1) : 0);
    const body = add({ name: 'Cactus', type: 'path', pts: lumpPts(r, x, y - h / 2 + 0.6, w / 2, h / 2, 0.035, 16, y), ramp: CACT, tone: 1.25 + i * 0.15, shade: 0.65, rim: 0.5, gloss: 0.12, cast: i ? 0 : 0 });
    const ribs = Math.round(5 + k * 2);
    for (let j = 1; j < ribs; j++) {
      const u = -1 + (2 * j) / ribs;
      add({ name: 'Rib', type: 'line', pts: [[x + u * w * 0.3, y], [x + u * w * 0.5, y - h * 0.5], [x + u * w * 0.16, y - h * 0.96]], ramp: CACT, tone: 2.45, w: 0.85, clip: body.id });
    }
    add({ name: 'Shine', type: 'line', pts: [[x - w * 0.3, y - h * 0.3], [x - w * 0.34, y - h * 0.55], [x - w * 0.22, y - h * 0.78]], color: 'rgba(255,252,236,0.42)', w: 1.5, taper: true, clip: body.id });
    add({ name: 'Woolly crown', type: 'ellipse', e: { cx: x, cy: y - h + 1.2, rx: w * 0.2, ry: 1.8 }, ramp: 'cream', tone: 0.6, shade: 0.3, outline: false, rim: 0.3 });
    tops.push([x, y - h, w]);
  }
  if (!potted) {
    drift(add, r, 0, sizes[0] * 30 + (n > 1 ? 22 : 0), 3.2);
    pebbles(add, r, [r.range(-20, -14), r.range(14, 20)]);
  } else add({ name: 'Rim', type: 'path', pts: rrect(-potW / 2 - 1.5, base - 2.5, potW / 2 + 1.5, base + 1.6, 1.6), soft: false, ramp: CLAY, tone: 1.1, shade: 0.45, rim: 0.5, cast: 0.4 });
  // (yellow fruit all year, a ring of blooms in spring)
  for (const [x, y, w] of tops) {
    if (season === 'spring') for (let j = 0; j < 3; j++) bloom(add, rv, x + (j - 1) * w * 0.2, y - 0.4 + (j === 1 ? -1.4 : 0), rv.range(2.4, 3), rv.pick([ROSE, 'butter', 'coral']));
    else if (w > 14) for (const dx of [-w * 0.12, w * 0.14]) add({ name: 'Fruit', type: 'ellipse', e: { cx: x + dx, cy: y - 0.6, rx: 1.7, ry: 2.1 }, ramp: 'butter', tone: 0.9, shade: 0.4, gloss: 0.4, cast: 0.3 });
  }
  return { contact: { w: potted ? potW + 4 : sizes[0] * 30 + (n > 1 ? 24 : 0), a: 0.3 }, name: potted ? 'Potted barrel cactus' : n > 1 ? 'Barrel cactus family' : 'Barrel cactus', tags: [...(potted ? ['potted'] : []), ...(season === 'spring' ? ['flowers'] : [])] };
}, { seasons: ['spring'], main: CACT, accent: CLAY });

const pricklyPear = F('prickly_pear', 'Prickly pear', 'Plants and trees', ['plant', 'cactus', 'fruit'], ({ r, rv, add, season }) => {
  const pads = [];
  const roots = r.pick([1, 2]);
  const grow = (x, y, a, size, depth) => {
    const ry = r.range(8.5, 11) * size;
    const rx = ry * r.range(0.66, 0.78);
    const cx = x + Math.sin(a * DEG) * ry * 0.9;
    const cy = y - Math.cos(a * DEG) * ry * 0.9;
    pads.push({ cx, cy, rx, ry, a, depth });
    if (depth >= 2 || pads.length > 9) return;
    const kids = depth === 0 ? r.pick([2, 2, 3]) : r.pick([0, 1, 1, 2]);
    for (let k = 0; k < kids; k++) {
      const side = kids === 1 ? r.pick([-1, 1]) : k % 2 ? 1 : -1;
      const na = a + side * r.range(18, 40) + (kids === 3 && k === 2 ? -side * 30 : 0);
      const tx = cx + Math.sin(a * DEG) * ry * 0.78 + Math.cos(a * DEG) * side * rx * 0.35;
      const ty = cy - Math.cos(a * DEG) * ry * 0.78 + Math.sin(a * DEG) * side * rx * 0.35;
      grow(tx, ty, na, size * r.range(0.78, 0.92), depth + 1);
    }
  };
  for (let i = 0; i < roots; i++) grow((i - (roots - 1) / 2) * 10, 1, (i - (roots - 1) / 2) * 22 + r.range(-8, 8), 1, 0);
  drift(add, r, 0, 38, 3.5, 'Sand mound');
  const outer = [];
  pads.forEach((p, i) => {
    const pad = add({ name: 'Pad', type: 'ellipse', e: { cx: p.cx, cy: p.cy, rx: p.rx, ry: p.ry, a: p.a }, ramp: CACT, tone: 1.05 + p.depth * 0.18 + r.range(-0.1, 0.1), shade: 0.6, rim: 0.5, gloss: 0.1, cast: i ? 0.4 : 0 });
    const tip = [p.cx + Math.sin(p.a * DEG) * p.ry * 0.62, p.cy - Math.cos(p.a * DEG) * p.ry * 0.62];
    const foot = [p.cx - Math.sin(p.a * DEG) * p.ry * 0.6, p.cy + Math.cos(p.a * DEG) * p.ry * 0.6];
    add({ name: 'Pad shine', type: 'line', pts: [foot, [(foot[0] + tip[0]) / 2 - 1.2, (foot[1] + tip[1]) / 2], tip], color: 'rgba(255,252,236,0.32)', w: 1.4, taper: true, clip: pad.id });
    if (p.depth === 2 || (p.depth === 1 && !pads.some((q) => q.depth === 2))) outer.push(p);
  });
  const fruitPads = outer.slice(0, 4);
  fruitPads.forEach((p, i) => {
    const off = (i % 2 ? 1 : -1) * p.rx * 0.45;
    const x = p.cx + Math.sin(p.a * DEG) * p.ry + Math.cos(p.a * DEG) * off;
    const y = p.cy - Math.cos(p.a * DEG) * p.ry + Math.sin(p.a * DEG) * off;
    if (season === 'spring') bloom(add, rv, x, y - 1, rv.range(2.8, 3.4), 'butter', 6);
    else add({ name: 'Fruit', type: 'ellipse', e: { cx: x, cy: y - 1.4, rx: 2.1, ry: 2.8, a: p.a * 0.6 }, ramp: ROSE, tone: 1.1, shade: 0.5, rim: 0.4, gloss: 0.45, cast: 0.35 });
  });
  pebbles(add, r, [r.range(-22, -16), r.range(16, 22)]);
  return { contact: { w: 40, a: 0.3 }, hint: 'a prickly pear of round pads, its fruit rosy; yellow flowers in spring', tags: season === 'spring' ? ['flowers'] : [] };
}, { seasons: ['spring'], main: CACT, accent: ROSE });

const agave = F('agave', 'Agave', 'Plants and trees', ['plant', 'succulent'], ({ r, rv, add, season }) => {
  const n = r.int(9, 11);
  const big = r.range(24, 30);
  const ramp = r.pick([CACT, CACT, 'sage']);
  const leaves = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const up = 1 - Math.abs(u - 0.5) * 2;
    leaves.push({ a: -164 + u * 148 + r.range(-4, 4), L: big * (0.48 + 0.52 * up) * r.range(0.92, 1.06), w: r.range(3.6, 4.6) * (1.15 - 0.3 * up), front: Math.abs(u - 0.5), up });
  }
  // (the upright middle leaves behind, the spreading ones in front, each curling out at its tip)
  leaves.sort((p, q) => p.front - q.front);
  for (const l of leaves) {
    const curl = ((l.a + 90) / 90) * 0.9;
    const pts = leafPts(r.range(-1.2, 1.2), -1, l.L, l.w, l.a, curl);
    const lf = add({ name: 'Leaf', type: 'path', pts, ramp, tone: 1.55 - l.front * 0.9 + r.range(-0.08, 0.08), shade: 0.6, rim: 0.5, cast: 0.4 });
    const mid = leafPts(0, -1, l.L * 0.86, l.w * 0.2, l.a, curl);
    add({ name: 'Leaf middle', type: 'line', pts: mid.slice(0, 5), color: 'rgba(255,252,236,0.38)', w: 1.2, taper: true, clip: lf.id });
  }
  for (const side of [-1, 1]) {
    const lf = add({ name: 'Low leaf', type: 'path', pts: leafPts(side * 2, -0.5, big * r.range(0.5, 0.62), 3.4, side > 0 ? -8 : -172, side * -0.4), ramp, tone: 1.05, shade: 0.6, rim: 0.5, cast: 0.45 });
    void lf;
  }
  const stalk = season === 'spring' || r.chance(0.3);
  const ex = {};
  if (stalk) {
    const H = big * r.range(2.2, 2.8);
    const top = [r.range(-4, 4), -H];
    const st = add({ name: 'Flower stalk', type: 'path', pts: tube([[0, -big * 0.6], [top[0] * 0.5, -H * 0.55], top], 1.5, 1.1), ramp: WOOD, tone: 1.4, shade: 0.5, rim: 0.4 });
    const ids = [st.id];
    for (let i = 0; i < 4; i++) {
      const y = -H * (0.64 + i * 0.11);
      const x = top[0] * (0.64 + i * 0.11);
      for (const side of [-1, 1]) {
        const c = add({ name: 'Bloom cluster', type: 'path', pts: unionPts([{ x: x + side * 3.4, y, r: 2.7 }, { x: x + side * 5.4, y: y - 1.6, r: 2.1 }], 18), ramp: season === 'spring' ? 'butter' : WOOD, tone: season === 'spring' ? 0.9 : 1.2, shade: 0.5, rim: 0.45, cast: 0.3 });
        ids.push(c.id);
      }
    }
    ex.moves = { kind: 'sway', parts: ids, pivot: [0, -big * 0.6], amp: 2.5, period: 3.4 };
  }
  drift(add, r, 0, big * 1.6, 3);
  pebbles(add, r, [r.range(-big * 1.1, -big * 0.9), r.range(big * 0.9, big * 1.1)]);
  return { ...ex, contact: { w: big * 2.2, a: 0.3 }, name: stalk ? 'Agave in flower' : 'Agave', tags: season === 'spring' ? ['flowers'] : [] };
}, { seasons: ['spring'], main: CACT, accent: WOOD });

const yucca = F('yucca', 'Yucca', 'Plants and trees', ['plant', 'tree'], ({ r, rv, add, season }) => {
  const H = r.range(30, 44);
  const lean = r.range(-6, 6);
  const heads = r.pick([1, 2, 2]);
  const trunkLine = smoothLine([[0, 0], [lean * 0.4, -H * 0.45], [lean, -H]], 3);
  const T = tube(trunkLine, 3.6, 2.8, { round0: false });
  add({ name: 'Trunk', type: 'path', pts: T, sharp: [0, T.length - 1], ramp: WOOD, tone: 1.6, shade: 0.6, rim: 0.4, texture: 'scales', seed: r.int(1, 99) });
  const crowns = [[lean, -H]];
  if (heads === 2) {
    const s = r.pick([-1, 1]);
    const b = [lean * 0.55 + s * 10, -H * 0.72];
    add({ name: 'Branch', type: 'path', pts: tube(smoothLine([[lean * 0.45, -H * 0.5], [lean * 0.5 + s * 6, -H * 0.58], b], 3), 2.4, 2.2), ramp: WOOD, tone: 1.7, shade: 0.6, rim: 0.4, texture: 'scales', seed: r.int(1, 99) });
    crowns.push(b);
  }
  const sway = [];
  for (const [cx, cy] of crowns) {
    add({ name: 'Dry skirt', type: 'path', pts: unionPts([{ x: cx, y: cy + 3, r: 5 }, { x: cx - 3, y: cy + 5, r: 3.6 }, { x: cx + 3, y: cy + 5, r: 3.6 }], 24), ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'folds', seed: r.int(1, 99) });
    const n = r.int(13, 17);
    for (let i = 0; i < n; i++) {
      const a = -180 - 25 + (i / (n - 1)) * 230 + r.range(-6, 6);
      const L = r.range(9, 13) * (a > -30 || a < -150 ? 0.85 : 1);
      const lf = add({ name: 'Blade', type: 'path', pts: leafPts(cx, cy, L, 1.7, a), ramp: r.pick([CACT, 'sage']), tone: 1 + r.range(0, 0.6), shade: 0.5, rim: 0.35 });
      sway.push(lf.id);
    }
  }
  const ex = {};
  if (season === 'spring') {
    const [cx, cy] = crowns[0];
    const st = add({ name: 'Bloom stalk', type: 'path', pts: tube([[cx, cy - 2], [cx + 1, cy - 14]], 1, 0.8), ramp: WOOD, tone: 1.3, shade: 0.4 });
    sway.push(st.id);
    for (let i = 0; i < 6; i++) {
      const b = add({ name: 'Bell flower', type: 'ellipse', e: { cx: cx + (i % 2 ? 2.6 : -2.4), cy: cy - 6 - i * 1.9, rx: 1.8, ry: 2.2 }, ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.4, cast: 0.25 });
      sway.push(b.id);
    }
  }
  ex.moves = { kind: 'sway', parts: sway, pivot: [lean, -H], amp: 2, period: 2.8 };
  drift(add, r, 0, 22, 3);
  return { ...ex, contact: { w: 26, a: 0.3 }, hint: 'a shaggy yucca, its blade crowns swaying; cream bells in spring', tags: season === 'spring' ? ['flowers'] : [] };
}, { seasons: ['spring'], main: WOOD, accent: CACT });

const tumbleweed = F('tumbleweed', 'Tumbleweed', 'Plants and trees', ['plant', 'tumbleweed', 'rolls'], ({ r, add }) => {
  const R = r.range(11, 15);
  const circles = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + r.range(-0.3, 0.3);
    circles.push({ x: Math.cos(a) * R * 0.34, y: -R + Math.sin(a) * R * 0.3, r: R * r.range(0.6, 0.74) });
  }
  add({ name: 'Dust puff', type: 'ellipse', e: { cx: -R * 1.15, cy: -2.6, rx: 5, ry: 2.8 }, ramp: SAND, tone: 1.1, shade: 0.3, alpha: 0.55, outline: false, blur: 0.8 });
  add({ name: 'Dust puff', type: 'ellipse', e: { cx: -R * 1.6, cy: -4.4, rx: 3, ry: 2 }, ramp: SAND, tone: 1, shade: 0.3, alpha: 0.4, outline: false, blur: 0.8 });
  const body = add({ name: 'Tumbleweed', type: 'path', pts: unionPts(circles, 40), ramp: WOOD, tone: 1.05, shade: 0.45, rim: 0.55, alpha: 0.72 });
  add({ name: 'Hollow middle', type: 'path', pts: unionPts(circles.map((c) => ({ ...c, r: c.r * 0.62 })), 30), ramp: WOOD, tone: 2.4, shade: 0, flat: true, outline: false, clip: body.id, alpha: 0.4, blur: 1.6 });
  for (let i = 0; i < 16; i++) {
    const cx = r.range(-R * 0.55, R * 0.55);
    const cy = -R + r.range(-R * 0.55, R * 0.55);
    const rr = r.range(3, 6.5);
    const a0 = r.range(0, 360);
    add({ name: 'Twig curl', type: 'line', pts: arc(cx, cy, rr, rr * r.range(0.6, 1), a0, a0 + r.range(160, 280), 8), ramp: WOOD, tone: i % 3 ? 0.5 : 2.2, w: i % 3 ? 1.1 : 0.9, clip: body.id });
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 360 + r.range(-15, 15);
    const x0 = Math.cos(a * DEG) * R * 0.88;
    const y0 = -R + Math.sin(a * DEG) * R * 0.88;
    const x1 = x0 + Math.cos((a + 20) * DEG) * 3.4;
    const y1 = y0 + Math.sin((a + 20) * DEG) * 3.4;
    add({ name: 'Twig', type: 'line', pts: [[x0, y0], [x1, y1], [x1 + Math.cos((a + 80) * DEG) * 1.6, y1 + Math.sin((a + 80) * DEG) * 1.6]], ramp: WOOD, tone: 1.6, w: 1, taper: true });
  }
  return { contact: { w: R * 1.5, a: 0.26 }, moves: { kind: 'spin', roll: true, wind: true, radius: R }, hint: 'a tumbleweed that rolls when the wind blows' };
}, { main: WOOD, accent: SAND });

const dryGrass = F('dry_grass', 'Dry grass', 'Plants and trees', ['plant', 'grass'], ({ r, rv, add, season }) => {
  const clumps = r.pick([2, 3]);
  const ids = [];
  for (let c = 0; c < clumps; c++) {
    const x = (c - (clumps - 1) / 2) * r.range(9, 13);
    const h = r.range(12, 20) * (c === Math.floor(clumps / 2) ? 1.15 : 0.9);
    ids.push(...tuft(add, r, { x, h, n: r.int(6, 9), ramp: season === 'spring' ? 'sage' : SAND, tone: season === 'spring' ? 1.3 : 1.9, spread: 42, w: 1.5 }));
    // (a seed head or two on their stalks)
    for (let k = 0; k < 2; k++) {
      const sx = x + r.range(-3, 3);
      const top = -h * r.range(1.05, 1.3);
      const st = add({ name: 'Seed stalk', type: 'line', pts: [[sx, -2], [sx + r.range(-2, 2), top * 0.5], [sx + r.range(-3, 3), top]], ramp: WOOD, tone: 1.6, w: 0.9 });
      const hd = add({ name: 'Seed head', type: 'ellipse', e: { cx: st.pts[2][0], cy: top - 2.4, rx: 1.5, ry: 3.2, a: r.range(-15, 15) }, ramp: season === 'spring' ? 'cream' : WOOD, tone: season === 'spring' ? 0.5 : 1.2, shade: 0.4, rim: 0.4 });
      ids.push(st.id, hd.id);
    }
  }
  pebbles(add, r, [r.range(-6, 6)]);
  return { contact: { w: 30, a: 0.22 }, moves: { kind: 'bend', parts: ids, root: [0, 0], stiff: 0.4 }, hint: 'dry desert grass that bends as someone walks through; green in spring', tags: season === 'spring' ? ['green'] : [] };
}, { seasons: ['spring'], main: SAND, accent: WOOD });

// ---------- rocks and formations ----------
const boulder = F('sandstone', 'Sandstone boulder', 'Rocks and formations', ['rock', 'sandstone'], ({ r, add }) => {
  const kind = r.pick(['round', 'slab', 'pair', 'ledge']);
  const ramp = r.pick([STONE, CLAY]);
  const ramp2 = ramp === STONE ? CLAY : STONE;
  let W = 48;
  if (kind === 'slab') {
    const w = r.range(52, 64);
    const h = r.range(20, 26);
    const tilt = r.range(-4, 4);
    W = w + 12;
    const raw = [[-w / 2, 0], [-w / 2 - 1.5, -h * 0.42], [-w / 2 + 2.5, -h * 0.52], [-w * 0.42, -h], [-w * 0.05, -h - 1.5], [w * 0.28, -h - 0.5], [w * 0.34, -h * 0.8], [w / 2, -h * 0.72], [w / 2 + 1.5, -h * 0.3], [w / 2, 0]];
    const pts = turn(wobble(r, raw, 0.7), tilt, 0, 0);
    const s = add({ name: 'Slab', type: 'path', pts, sharp: [0, 2, 6, 9], ramp, tone: 1.4, shade: 0.6, rim: 0.45, texture: 'speckle', seed: r.int(1, 99), edge: 0.12 });
    strata(add, r, s.id, { x0: -w / 2, x1: w / 2, y0: -h * 0.92, y1: -h * 0.05, n: 3, ramp, ramp2, tone: 1.75 });
    shadeSide(add, s.id, { cx: w * 0.46, cy: -h * 0.4, rx: w * 0.2, ry: h * 0.85, ramp, tone: 2.8, alpha: 0.45 });
    add({ name: 'Lit top', type: 'path', pts: turn([[-w * 0.42, -h + 0.4], [-w * 0.05, -h - 1.1], [w * 0.28, -h - 0.1], [w * 0.27, -h + 3], [-w * 0.05, -h + 2.2], [-w * 0.4, -h + 3.6]], tilt, 0, 0), ramp, tone: 0.55, shade: 0.2, outline: false, clip: s.id, alpha: 0.85 });
    for (let i = 0; i < 2; i++) {
      const x = r.range(-w * 0.3, w * 0.3);
      add({ name: 'Crack', type: 'line', pts: [[x, -h * 0.95], [x + r.range(-2, 2), -h * 0.6], [x + r.range(-3, 3), -h * 0.25]], ramp, tone: 3.2, w: 0.9, taper: true, clip: s.id });
    }
    rock(add, r, { x: w * 0.46, w: 14, h: 10, ramp, ramp2, tone: 1.3, bands: 2, cracks: 0, name: 'Stone' });
  } else if (kind === 'pair') {
    rock(add, r, { x: -9, w: 36, h: 32, ramp, ramp2, tone: 1.45, bands: 3, cracks: 1, name: 'Big stone' });
    rock(add, r, { x: 15, w: 22, h: 16, ramp: ramp2, ramp2: ramp, tone: 1.3, bands: 2, cracks: 1, name: 'Small stone' });
  } else if (kind === 'ledge') {
    rock(add, r, { x: 0, w: 50, h: 18, ramp, ramp2, tone: 1.45, bands: 2, cracks: 1, wob: 0.06, name: 'Low rock' });
    rock(add, r, { x: -5, y: -14, w: 30, h: 17, ramp: ramp2, ramp2: ramp, tone: 1.3, bands: 2, cracks: 1, name: 'Rock on top', cast: 0.5 });
    W = 56;
  } else {
    rock(add, r, { w: r.range(40, 48), h: r.range(28, 34), ramp, ramp2, tone: 1.45, bands: 3, cracks: 2, wob: 0.12, name: 'Boulder' });
  }
  drift(add, r, r.range(-6, 6), W, 4);
  if (r.chance(0.5)) tuft(add, r, { x: r.pick([-1, 1]) * r.range(W * 0.42, W * 0.5), h: 9, n: 5, ramp: 'sage', tone: 1.5, spread: 40, w: 1.3 });
  else pebbles(add, r, [r.range(-W * 0.55, -W * 0.45), r.range(W * 0.45, W * 0.55)], ramp);
  return { contact: { w: W, a: 0.32 }, name: { round: 'Sandstone boulder', slab: 'Sandstone slab', pair: 'Sandstone pair', ledge: 'Stacked sandstone' }[kind], hint: 'a wind-worn sandstone rock, its layers banded' };
}, { main: STONE, accent: SAND });

const hoodoo = F('hoodoo', 'Hoodoo rock', 'Rocks and formations', ['rock', 'formation', 'tall'], ({ r, add }) => {
  const kind = r.pick(['mushroom', 'stacked', 'spire']);
  const ramp = r.pick([STONE, CLAY]);
  const ramp2 = ramp === STONE ? CLAY : STONE;
  const H = r.range(60, 80);
  if (kind === 'stacked') {
    let y = 0;
    let w = r.range(32, 38);
    let x = 0;
    for (let i = 0; i < 4; i++) {
      const h = w * r.range(0.46, 0.58);
      rock(add, r, { x, y, w, h, ramp: i % 2 ? ramp2 : ramp, ramp2: i % 2 ? ramp : ramp2, tone: 1.35, bands: 2, cracks: i < 2 ? 1 : 0, top: i === 3, name: 'Balanced stone', cast: i ? 0.5 : 0 });
      y -= h * 0.88;
      x += r.range(-3.5, 3.5);
      w *= r.range(0.72, 0.84);
    }
  } else {
    const spire = kind === 'spire';
    const steps = spire ? r.int(5, 6) : r.int(4, 5);
    const topY = spire ? -H : -H + 9;
    const left = [];
    const right = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = topY * t;
      let half = spire ? 14 * (1 - t * 0.82) + 2.4 : 9.5 * (1 - t * 0.45) + (t < 0.12 ? 7 * (1 - t / 0.12) : 0);
      if (i > 0 && i < steps) half += (i % 2 ? 1.7 : -0.9);
      left.push([-half + r.range(-0.7, 0.7), y]);
      right.push([half + r.range(-0.7, 0.7), y]);
    }
    const pts = [...left, ...(spire ? [[0, topY - 5]] : []), ...right.reverse()];
    const col = add({ name: spire ? 'Spire' : 'Neck', type: 'path', pts, sharp: [0, pts.length - 1], ramp, tone: 1.5, shade: 0.65, rim: 0.45, texture: 'speckle', seed: r.int(1, 99) });
    strata(add, r, col.id, { x0: -18, x1: 18, y0: topY + 2, y1: -2, n: steps, ramp, ramp2, tone: 1.8, wave: 1.2 });
    shadeSide(add, col.id, { cx: 9, cy: topY * 0.45, rx: 9, ry: -topY * 0.6, ramp, tone: 2.9, alpha: 0.42 });
    add({ name: 'Lit edge', type: 'line', pts: left.slice(1, -1).map(([x, y]) => [x + 2.2, y]), color: 'rgba(255,246,226,0.42)', w: 1.8, taper: true, clip: col.id });
    if (!spire) {
      const capW = r.range(36, 44);
      const cap = add({ name: 'Cap stone', type: 'path', pts: lumpPts(r, r.range(-3, 3), topY - 4.5, capW / 2, 8.5, 0.1, 16), ramp: ramp2, tone: 1.6, shade: 0.65, rim: 0.5, gloss: 0.1, texture: 'speckle', seed: r.int(1, 99), cast: 0.6, castFar: 2.8 });
      add({ name: 'Cap underside', type: 'path', pts: lumpPts(r, 1, topY + 1.5, capW * 0.46, 4, 0.08, 12), ramp: ramp2, tone: 2.7, flat: true, outline: false, clip: cap.id, alpha: 0.6, blur: 0.8 });
      add({ name: 'Cap lit top', type: 'path', pts: lumpPts(r, -capW * 0.1, topY - 10, capW * 0.3, 2.6, 0.1, 10), ramp: ramp2, tone: 0.75, outline: false, clip: cap.id, alpha: 0.8, blur: 0.6 });
      add({ name: 'Crack', type: 'line', pts: [[capW * 0.18, topY - 10], [capW * 0.16, topY - 6], [capW * 0.2, topY - 2]], ramp: ramp2, tone: 3.2, w: 0.9, taper: true, clip: cap.id });
    }
  }
  drift(add, r, r.range(-4, 4), 48, 5);
  pebbles(add, r, [r.range(-27, -21), r.range(21, 27)], ramp);
  if (r.chance(0.5)) tuft(add, r, { x: r.pick([-1, 1]) * r.range(14, 18), h: 8, n: 4, ramp: 'sage', tone: 1.5, spread: 40, w: 1.2 });
  return { contact: { w: 48, a: 0.32 }, name: { mushroom: 'Mushroom rock', stacked: 'Balanced stones', spire: 'Sandstone spire' }[kind], hint: 'a tall wind-carved rock, its layers banded' };
}, { main: STONE, accent: CLAY });

const archRock = F('rock_arch', 'Rock arch', 'Rocks and formations', ['rock', 'formation', 'big', 'arch'], ({ r, add }) => {
  const W = r.range(94, 118);
  const H = r.range(60, 74);
  const leg = r.range(17, 22);
  const thick = r.range(15, 19);
  const ramp = r.pick([CLAY, STONE]);
  const ramp2 = ramp === STONE ? CLAY : STONE;
  const outer = wobble(r, [[-W / 2, 0], [-W / 2 - 2, -H * 0.3], [-W / 2 + 1, -H * 0.36], [-W / 2 - 1, -H * 0.62], [-W / 2 + 5, -H * 0.86], [-W * 0.26, -H], [W * 0.02, -H - 2], [W * 0.24, -H - 1], [W / 2 - 4, -H * 0.84], [W / 2 + 1, -H * 0.58], [W / 2 - 1, -H * 0.5], [W / 2 + 2, -H * 0.24], [W / 2, 0]], 0.9);
  const inner = wobble(r, [[W / 2 - leg, 0], [W / 2 - leg + 1, -H * 0.3], [W / 2 - leg - 1, -H * 0.48], [W * 0.18, -H + thick + 1], [-W * 0.02, -H + thick + 2.5], [-W * 0.2, -H + thick + 1], [-W / 2 + leg + 1, -H * 0.46], [-W / 2 + leg - 1, -H * 0.28], [-W / 2 + leg, 0]], 0.7);
  const pts = [...outer, ...inner];
  const s = add({ name: 'Arch', type: 'path', pts, sharp: [0, outer.length - 1, outer.length, pts.length - 1, 2, 10], ramp, tone: 1.45, shade: 0.7, rim: 0.45, texture: 'speckle', seed: r.int(1, 99), edge: 0.12 });
  strata(add, r, s.id, { x0: -W / 2, x1: W / 2, y0: -H - 2, y1: -3, n: 5, ramp, ramp2, tone: 1.8, wave: 1.8 });
  add({ name: 'Lit crown', type: 'path', pts: [outer[4], outer[5], outer[6], outer[7], outer[8], [W * 0.2, -H + 4], [-W * 0.02, -H + 2.5], [-W * 0.24, -H + 4.5], [-W / 2 + 7, -H * 0.82]], ramp, tone: 0.7, shade: 0.2, outline: false, clip: s.id, alpha: 0.8 });
  add({ name: 'Shade under the arch', type: 'path', pts: [...inner.slice(2, 7), [-W * 0.2, -H + thick + 7], [-W * 0.02, -H + thick + 8.5], [W * 0.18, -H + thick + 7]], ramp, tone: 3, flat: true, outline: false, clip: s.id, alpha: 0.5, blur: 1.2 });
  shadeSide(add, s.id, { cx: W / 2 - leg * 0.3, cy: -H * 0.35, rx: leg * 0.55, ry: H * 0.62, ramp, tone: 2.9, alpha: 0.45 });
  for (let i = 0; i < 4; i++) {
    const x = r.range(-W * 0.42, W * 0.42);
    const y = -H * r.range(0.6, 0.95);
    add({ name: 'Crack', type: 'line', pts: [[x, y], [x + r.range(-2, 2), y + 5], [x + r.range(-3, 3), y + 10]], ramp, tone: 3.2, w: 0.9, taper: true, clip: s.id });
  }
  rock(add, r, { x: -W / 2 - 7, w: 17, h: 12, ramp, ramp2, tone: 1.3, bands: 2, cracks: 0, name: 'Fallen stone' });
  rock(add, r, { x: W * 0.1, w: 13, h: 8, ramp: ramp2, tone: 1.2, bands: 0, cracks: 0, name: 'Fallen stone' });
  drift(add, r, -W * 0.38, 36, 4.5);
  drift(add, r, W * 0.4, 32, 4.5);
  tuft(add, r, { x: W / 2 + 6, h: 10, n: 5, ramp: 'sage', tone: 1.5, spread: 40, w: 1.3 });
  return { contact: { w: W + 12, a: 0.3 }, hint: 'a banded sandstone arch to walk under' };
}, { main: CLAY, accent: SAND });

// ---------- ground pieces ----------
const dune = F('dune', 'Sand dune', 'Ground', ['ground', 'sand', 'dune'], ({ r, add }) => {
  const W = r.range(76, 100);
  const H = r.range(16, 24);
  const crest = r.range(0.08, 0.28) * W;
  const a = crest + W / 2;
  const b = W / 2 - crest;
  const prof = (x) => (x < crest ? H * Math.sin((Math.PI / 2) * Math.max(0, (x + W / 2) / a)) ** 2 : H * Math.max(0, 1 - (x - crest) / b) ** 1.5);
  const top = [];
  for (let i = 0; i <= 16; i++) {
    const x = -W / 2 + (W * i) / 16;
    top.push([x, -prof(x)]);
  }
  const buried = r.pick(['wheel', 'bottle', 'sign', 'pot', 'grass']);
  if (buried === 'wheel') {
    wheel(add, { x: -W * 0.16, y: -H * 0.42, R: 10, ramp: WOOD, hub: 'iron', spokes: 8, w: 2.2, tone: 1.6, turnDeg: r.range(0, 30) });
  } else if (buried === 'pot') {
    pot(add, r, { x: -W * 0.14, y: -H * 0.2, h: 17, w: 0.8, kind: 'amphora', ramp: CLAY, tone: 1.4, band: { at: 0.4, h: 2.6, ramp: CLOTH }, pattern: 'zigzag', handles: 'loops', name: 'Old amphora' });
  }
  const body = add({ name: 'Dune', type: 'path', soft: false, pts: [[-W / 2 - 2, 0.6], ...top.slice(1, -1), [W / 2 + 2, 0.6]], ramp: SAND, tone: 1.35, shade: 0.4, rim: 0.55 });
  add({ name: 'Sunny slope', type: 'path', pts: [[-W * 0.36, -prof(-W * 0.36) + 1.5], [crest - W * 0.12, -prof(crest - W * 0.12) + 1], [crest - 1, -H + 1.4], [crest - W * 0.1, -prof(crest - W * 0.1) + 5], [-W * 0.3, -prof(-W * 0.3) + 4.5]], ramp: SAND, tone: 0.8, shade: 0.2, outline: false, clip: body.id, alpha: 0.75, blur: 0.8 });
  const lee = [];
  for (let i = 0; i <= 8; i++) {
    const x = crest + (b * i) / 8;
    lee.push([x, -prof(x) - 0.5]);
  }
  add({ name: 'Shaded slip face', type: 'path', pts: [...lee, [W / 2 + 2, 1], [crest + b * 0.42, 1], [crest + b * 0.12, -H * 0.45]], ramp: SAND, tone: 2.35, shade: 0.3, outline: false, clip: body.id, blur: 0.5 });
  for (let i = 0; i < 5; i++) {
    const x0 = -W * 0.44 + i * W * 0.075 + r.range(-2, 2);
    const len = W * r.range(0.14, 0.2);
    const y0 = -prof(x0 + len / 2) + 3 + i * 0.6;
    add({ name: 'Ripple', type: 'line', pts: [[x0, y0 + 1.6], [x0 + len * 0.35, y0 - 0.6], [x0 + len * 0.7, y0 + 0.9], [x0 + len, y0 - 0.4]], ramp: SAND, tone: 2.2, w: 0.9, taper: true, clip: body.id });
  }
  if (buried === 'bottle') {
    const bx = -W * 0.2;
    const by = -prof(bx) + 2;
    const T = (pts) => turn(pts, -24, 0, 0).map(([x, y]) => [x + bx, y + by]);
    const bt = add({ name: 'Bottle', type: 'path', soft: false, pts: T(rrect(-7, -3.4, 7, 3.4, 3)), ramp: SKY, tone: 0.8, shade: 0.4, gloss: 0.6, rim: 0.4, alpha: 0.92 });
    add({ name: 'Rolled note', type: 'path', soft: false, pts: T(rect(-3.5, -1.4, 3.5, 1.4)), ramp: 'paper', tone: 0.5, outline: false, clip: bt.id });
    add({ name: 'Cork', type: 'path', soft: false, pts: T(rect(7, -1.9, 10.5, 1.9)), ramp: 'oak', tone: 1, shade: 0.4, rim: 0.4 });
    drift(add, r, bx + 5, 16, 3.4, 'Sand over it');
  } else if (buried === 'sign') {
    const x = crest + b * 0.4;
    const y = -prof(x);
    add({ name: 'Old post', type: 'path', soft: false, pts: rect(x - 1.8, y - 22, x + 1.8, y + 3), ramp: WOOD, tone: 1.6, shade: 0.5, rim: 0.4, texture: 'grain' });
    const bd = add({ name: 'Tilted board', type: 'path', soft: false, pts: turn(rect(x - 13, y - 23, x + 6, y - 13), 9, x, y - 18), ramp: WOOD, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
    add({ name: 'Painted drop', type: 'path', pts: [[x - 4, y - 22], [x - 6.5, y - 17.5], [x - 4, y - 15], [x - 1.5, y - 17.5]], ramp: SKY, tone: 1.3, shade: 0.3, outline: false, clip: bd.id });
    add({ name: 'Painted arrow', type: 'path', soft: false, pts: arrowPts([x + 1, y - 18.5], [x + 5, y - 18.5], 1.6, 2.6, 4), ramp: CLOTH, tone: 1.6, outline: false, clip: bd.id });
  } else if (buried === 'wheel' || buried === 'pot') drift(add, r, -W * 0.14, 30, 4, 'Sand over it');
  if (buried === 'grass' || r.chance(0.5)) tuft(add, r, { x: crest - W * 0.14, y: -prof(crest - W * 0.14) + 1, h: 11, n: 6, ramp: 'sage', tone: 1.5, spread: 40, w: 1.3 });
  pebbles(add, r, [W / 2 - 4, -W / 2 + 6]);
  return { contact: { w: W, a: 0.18 }, name: { wheel: 'Dune with an old wheel', bottle: 'Dune with a bottle', sign: 'Dune with a buried sign', pot: 'Dune with an old amphora', grass: 'Grassy dune' }[buried], hint: 'a low dune to stand on, its ripples windblown' };
}, { main: SAND, accent: WOOD });

const ruin = F('ruin_column', 'Ruined column', 'Ground', ['ruin', 'stone', 'old'], ({ r, add }) => {
  const kind = r.pick(['standing', 'fallen', 'gate']);
  const ramp = r.pick([STONE, SAND]);
  const tone = ramp === SAND ? 1.7 : 1.35;
  const column = (x, h, w, broken) => {
    const top = -h;
    add({ name: 'Plinth', type: 'path', soft: false, pts: rrect(x - w / 2 - 5, -5, x + w / 2 + 5, 0, 1.2), ramp, tone: tone - 0.15, shade: 0.5, rim: 0.4, texture: 'blocks', seed: r.int(1, 99) });
    add({ name: 'Base', type: 'path', soft: false, pts: rrect(x - w / 2 - 2.5, -9, x + w / 2 + 2.5, -4.6, 1.5), ramp, tone: tone - 0.3, shade: 0.5, rim: 0.45, cast: 0.3 });
    const jag = broken ? [[x + w / 2, top + 5], [x + w * 0.24, top - 0.5], [x + w * 0.05, top + 3.5], [x - w * 0.22, top - 2.5], [x - w / 2, top + 2.5]] : [[x + w / 2, top], [x - w / 2, top]];
    const c = add({ name: 'Column', type: 'path', soft: false, pts: [[x - w / 2, -8.6], [x + w / 2, -8.6], ...jag], ramp, tone, shade: 0.6, rim: 0.4, texture: 'blocks', seed: r.int(1, 99), cast: 0.3 });
    for (const u of [-0.28, 0.04, 0.34]) add({ name: 'Fluting', type: 'line', pts: [[x + u * w, -10], [x + u * w, top + 5]], ramp, tone: tone + 1.1, w: 1.1, clip: c.id });
    shadeSide(add, c.id, { cx: x + w * 0.5, cy: top / 2, rx: w * 0.3, ry: -top * 0.6, ramp, tone: tone + 1.4, alpha: 0.4 });
    add({ name: 'Crack', type: 'line', pts: [[x - w * 0.1, top + 6], [x - w * 0.18, top + 14], [x - w * 0.08, top + 20]], ramp, tone: tone + 1.8, w: 0.9, taper: true, clip: c.id });
    if (!broken) {
      add({ name: 'Capital', type: 'path', soft: false, pts: rrect(x - w / 2 - 4, top - 6, x + w / 2 + 4, top + 0.5, 2), ramp, tone: tone - 0.2, shade: 0.5, rim: 0.45, cast: 0.45 });
      for (const sx of [-1, 1]) add({ name: 'Scroll', type: 'ellipse', e: { cx: x + sx * (w / 2 + 2.5), cy: top - 2.6, rx: 2.4, ry: 2.4 }, ramp, tone: tone + 0.2, shade: 0.4, rim: 0.4 });
    }
    return c;
  };
  if (kind === 'standing') {
    const h = r.range(42, 56);
    column(0, h, 15, true);
    const cap = add({ name: 'Fallen capital', type: 'path', soft: false, pts: turn([[-12, 0], [-10, -7.5], [10, -7.5], [12, 0]], r.range(-14, -6), 0, 0).map(([x, y]) => [x + 22, y]), ramp, tone, shade: 0.6, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
    add({ name: 'Scroll', type: 'ellipse', e: { cx: 13, cy: -4.6, rx: 2.4, ry: 2.4 }, ramp, tone: tone + 0.3, shade: 0.5, rim: 0.4, clip: cap.id });
    rock(add, r, { x: -16, w: 9, h: 6, ramp, tone, cracks: 0, top: false, name: 'Broken chunk' });
  } else if (kind === 'fallen') {
    for (let i = 0; i < 3; i++) {
      const x = -26 + i * 18 + r.range(-2, 2);
      const tilt = r.range(-6, 6);
      const d = add({ name: 'Drum', type: 'path', pts: turn(rrect(x - 8.5, -13, x + 8.5, 0, 3), tilt, x, -6), soft: false, ramp, tone: tone + i * 0.08, shade: 0.6, rim: 0.45, texture: 'blocks', seed: r.int(1, 99), cast: i ? 0.4 : 0 });
      add({ name: 'Drum face', type: 'ellipse', e: { cx: x + 8, cy: -6.5, rx: 2.6, ry: 6.2, a: tilt }, ramp, tone: tone - 0.35, shade: 0.4, rim: 0.4, clip: d.id });
      for (const fy of [-9.5, -3.5]) add({ name: 'Fluting', type: 'line', pts: turn([[x - 7, fy], [x + 6, fy]], tilt, x, -6), ramp, tone: tone + 1.2, w: 1, clip: d.id });
      add({ name: 'Crack', type: 'line', pts: turn([[x - 2, -12], [x - 1, -8], [x - 3, -4]], tilt, x, -6), ramp, tone: tone + 1.8, w: 0.9, taper: true, clip: d.id });
    }
    add({ name: 'Fallen capital', type: 'path', soft: false, pts: rrect(26, -9, 42, 0, 2), ramp, tone: tone - 0.15, shade: 0.55, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
    add({ name: 'Scroll', type: 'ellipse', e: { cx: 27, cy: -6, rx: 2.4, ry: 2.4 }, ramp, tone: tone + 0.2, shade: 0.4, rim: 0.4 });
  } else {
    column(-19, r.range(42, 48), 12, false);
    column(19, r.range(30, 38), 12, true);
    const lint = add({ name: 'Lintel', type: 'path', soft: false, pts: turn(rect(-30, -58, 16, -50), r.range(5, 9), -25, -54), ramp, tone: tone - 0.1, shade: 0.6, rim: 0.45, texture: 'blocks', seed: r.int(1, 99), cast: 0.5 });
    add({ name: 'Carved band', type: 'line', pts: turn([[-29, -54], [15, -54]], 7, -25, -54), ramp: CLAY, tone: 1.6, w: 1.4, clip: lint.id });
  }
  drift(add, r, r.range(-8, 8), 54, 5);
  if (r.chance(0.6)) bloom(add, r, r.pick([-1, 1]) * r.range(24, 30), -3, 2.6, r.pick([ROSE, 'butter']));
  else tuft(add, r, { x: r.pick([-1, 1]) * r.range(26, 30), h: 9, n: 5, ramp: 'sage', tone: 1.5, spread: 40, w: 1.3 });
  return { contact: { w: 60, a: 0.3 }, name: { standing: 'Broken column', fallen: 'Fallen column', gate: 'Ruined gateway' }[kind], hint: 'old sandstone ruins half in the sand' };
}, { main: STONE, accent: SAND });

// ---------- tents and huts ----------
const tent = F('tent', 'Nomad tent', 'Tents and huts', ['tent', 'home', 'cloth', 'shelter'], ({ r, add, night }) => {
  const kind = r.pick(['canopy', 'dome', 'peaked']);
  const cloth = r.pick([CLOTH, ROSE]);
  const cloth2 = cloth === CLOTH ? ROSE : CLOTH;
  const ex = { glow: [] };
  if (kind === 'canopy') {
    const W = r.range(74, 86);
    const H = r.range(46, 54);
    add({ name: 'Inside', type: 'path', soft: false, pts: [[-W / 2 + 4, 0], [-W / 2 + 4, -H + 6], [W / 2 - 4, -H + 6], [W / 2 - 4, 0]], ...(night ? { color: '#ffcf8e', flat: true } : { ramp: cloth, tone: 2.6, shade: 0.4 }), texture: 'folds', seed: r.int(1, 99) });
    add({ name: 'Rug', type: 'path', pts: [[-W * 0.42, 0], [-W * 0.36, -4.5], [W * 0.36, -4.5], [W * 0.42, 0]], soft: false, ramp: ROSE, tone: 1.2, shade: 0.4, rim: 0.3, texture: 'stripes' });
    cushion(add, r, { x: -W * 0.24, y: -3.5, w: 15, h: 8, ramp: 'butter' });
    cushion(add, r, { x: W * 0.24, y: -3.5, w: 13, h: 7, ramp: cloth2 });
    add({ name: 'Low table', type: 'path', soft: false, pts: rrect(-9, -9, 9, -6.5, 1), ramp: WOOD, tone: 1, shade: 0.4, rim: 0.45, cast: 0.4 });
    for (const sx of [-1, 1]) add({ name: 'Table leg', type: 'path', soft: false, pts: rect(sx * 6 - 1, -7, sx * 6 + 1, -3.5), ramp: WOOD, tone: 1.6, shade: 0.4 });
    pot(add, r, { x: -2, y: -9, h: 7, w: 1, kind: 'jug', ramp: 'brass', tone: 0.9, handles: 'one', name: 'Teapot' });
    pot(add, r, { x: 5, y: -9, h: 3.4, w: 1.1, kind: 'round', ramp: SKY, tone: 1, name: 'Tea glass' });
    for (const sx of [-1, 1]) post(add, r, { x: sx * (W / 2 - 3), h: H - 2, w: 3.4, ramp: WOOD, tone: 1.4, name: 'Pole' });
    // (curtains tied back at both poles)
    for (const sx of [-1, 1]) {
      const x0 = sx * (W / 2 - 3);
      const x1 = sx * (W / 2 - 16);
      const pts = [[x0, -H + 5], [x1, -H + 5], [x1 + sx * 4, -H * 0.62], [x0 - sx * 3, -H * 0.42], [x0 - sx * 8, -H * 0.2], [x0 - sx * 9, 0], [x0 + sx * 1, 0], [x0 + sx * 1, -H * 0.4]];
      const cur = add({ name: 'Curtain', type: 'path', pts, sharp: [0, 1, 5, 6], ramp: cloth2, tone: 1.15, shade: 0.55, rim: 0.4, texture: 'folds', seed: r.int(1, 99), cast: 0.45 });
      void cur;
      add({ name: 'Tie', type: 'path', pts: rrect(x0 - sx * 6 - 2, -H * 0.44 - 1.4, x0 - sx * 6 + 2, -H * 0.44 + 1.6, 0.8), soft: false, ramp: 'butter', tone: 1, shade: 0.4, rim: 0.4 });
    }
    awning(add, r, { x0: -W / 2 - 5, x1: W / 2 + 5, y0: -H - 7, y1: -H + 6, ramp: cloth, ramp2: 'cream', stripes: 8, scallops: 6, name: 'Canopy' });
    const L = hangLantern(add, r, { x: W * 0.1, y: -H + 7, h: 11, w: 7.5, glass: 'butter', night, chain: 3 });
    ex.glow.push(L.glow);
    ex.moves = { kind: 'pendulum', parts: L.ids, pivot: [W * 0.1, -H + 7], len: 14, period: 1.4 };
    if (night) ex.glow.push(glowAt(0, -H * 0.5, 70, '#ffb870', 0.25));
  } else if (kind === 'dome') {
    const W = r.range(60, 72);
    const H = r.range(44, 52);
    const half = [[0, -H], [-W * 0.26, -H * 0.94], [-W * 0.44, -H * 0.62], [-W / 2, -H * 0.18], [-W / 2 - 1, 0], [0, 0]];
    const { pts, sharp } = sym(half, 0, [4]);
    const dome = add({ name: 'Dome', type: 'path', pts, sharp, ramp: 'cream', tone: 1.5, shade: 0.6, rim: 0.45, texture: 'folds', seed: r.int(1, 99) });
    for (const u of [-0.62, 0, 0.62]) add({ name: 'Band', type: 'path', pts: [[u * W * 0.5 - 4, 1], [u * W * 0.36 - 3, -H * 0.6], [u * W * 0.1 - 1.2, -H - 1], [u * W * 0.1 + 1.2, -H - 1], [u * W * 0.36 + 3, -H * 0.6], [u * W * 0.5 + 4, 1]], ramp: cloth, tone: 1.4, shade: 0.4, outline: false, clip: dome.id });
    add({ name: 'Trim', type: 'path', soft: false, pts: rect(-W, -6, W, 0), ramp: cloth2, tone: 1.4, shade: 0.4, outline: false, clip: dome.id, texture: 'stripes' });
    const dx = r.range(-6, 6);
    const door = add({ name: 'Doorway', type: 'path', pts: [[dx - 9, 0], [dx - 9, -18], [dx, -27], [dx + 9, -18], [dx + 9, 0]], sharp: [0, 4], ...(night ? { color: LIT, flat: true } : { ramp: DEEP, tone: 2.3, shade: 0.3 }), outline: false, clip: dome.id });
    if (night) add({ name: 'Warm inside', type: 'path', pts: [[dx - 9, 0], [dx - 9, -10], [dx + 9, -10], [dx + 9, 0]], soft: false, color: '#ffc880', flat: true, outline: false, clip: door.id, alpha: 0.6 });
    const flap = add({ name: 'Rolled flap', type: 'path', pts: tube([[dx - 10, -19], [dx, -28.5], [dx + 10, -19]], 2.4, 2.4), ramp: cloth2, tone: 1.1, shade: 0.5, rim: 0.45, cast: 0.45 });
    add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: -H - 3, rx: 2.6, ry: 2.6 }, ramp: 'brass', tone: 0.9, gloss: 0.5, rim: 0.4 });
    add({ name: 'Flag pole', type: 'line', pts: [[0, -H - 4], [0, -H - 15]], ramp: WOOD, tone: 2, w: 1.1 });
    const pennant = add({ name: 'Pennant', type: 'path', pts: [[0.5, -H - 15], [11, -H - 12.5], [0.5, -H - 10]], ramp: cloth2, tone: 1, shade: 0.4, rim: 0.4 });
    for (const sx of [-1, 1]) {
      add({ name: 'Guy rope', type: 'line', pts: [[sx * W * 0.4, -H * 0.5], [sx * (W / 2 + 8), 0]], ramp: 'paper', tone: 2, w: 0.9 });
      add({ name: 'Peg', type: 'path', soft: false, pts: rect(sx * (W / 2 + 8) - 1.2, -3, sx * (W / 2 + 8) + 1.2, 0.5), ramp: WOOD, tone: 1.3, shade: 0.4 });
    }
    ex.moves = { kind: 'cloth', parts: [pennant.id, flap.id], pin: 'left', wind: true };
    if (night) ex.glow.push(glowAt(dx, -10, 64, '#ffb870', 0.38, 0.1));
  } else {
    const W = r.range(84, 100);
    const H = r.range(40, 48);
    const p1 = -W * 0.2;
    const p2 = W * 0.22;
    const roof = add({ name: 'Roof cloth', type: 'path', pts: [[-W / 2, -8], [p1 - 8, -H * 0.86], [p1, -H], [(p1 + p2) / 2, -H * 0.78], [p2, -H - 2], [p2 + 8, -H * 0.88], [W / 2, -8], [W / 2 - 4, -4], [-W / 2 + 4, -4]], sharp: [0, 6, 7, 8], ramp: cloth, tone: 1.9, shade: 0.6, rim: 0.4, texture: 'stripes', seed: r.int(1, 99) });
    add({ name: 'Lit roof', type: 'path', pts: [[-W / 2, -8], [p1 - 8, -H * 0.86], [p1, -H], [(p1 + p2) / 2, -H * 0.78], [p2, -H - 2], [p2 + 2, -H * 0.84], [(p1 + p2) / 2, -H * 0.66], [p1, -H * 0.86], [-W * 0.4, -10]], ramp: cloth, tone: 1.1, shade: 0.2, outline: false, clip: roof.id, alpha: 0.6 });
    const opening = add({ name: 'Open front', type: 'path', soft: false, pts: [[-W * 0.32, 0], [-W * 0.3, -H * 0.5], [W * 0.26, -H * 0.5], [W * 0.28, 0]], ...(night ? { color: '#ffd28e', flat: true } : { ramp: DEEP, tone: 2.2, shade: 0.4 }), outline: false });
    add({ name: 'Front valance', type: 'path', pts: [[-W * 0.34, -H * 0.56], [W * 0.3, -H * 0.56], [W * 0.3, -H * 0.46], [W * 0.15, -H * 0.43], [0, -H * 0.46], [-W * 0.17, -H * 0.43], [-W * 0.34, -H * 0.46]], ramp: cloth2, tone: 1.2, shade: 0.4, rim: 0.4, cast: 0.5 });
    add({ name: 'Rug', type: 'path', soft: false, pts: [[-W * 0.28, 0], [-W * 0.24, -3.5], [W * 0.22, -3.5], [W * 0.26, 0]], ramp: ROSE, tone: 1.2, shade: 0.4, rim: 0.3, texture: 'weave' });
    cushion(add, r, { x: -W * 0.12, y: -3, w: 14, h: 7, ramp: 'butter' });
    pot(add, r, { x: W * 0.12, y: -2.5, h: 13, w: 0.8, kind: 'round', ramp: CLAY, tone: 1.4, band: { at: 0.45, h: 3, ramp: cloth }, pattern: 'zigzag' });
    for (const x of [p1, p2]) add({ name: 'Pole tip', type: 'ellipse', e: { cx: x, cy: x === p1 ? -H - 1.5 : -H - 3.5, rx: 1.8, ry: 1.8 }, ramp: 'brass', tone: 1, gloss: 0.4 });
    for (const sx of [-1, 1]) add({ name: 'Guy rope', type: 'line', pts: [[sx * W * 0.46, -10], [sx * (W / 2 + 7), 0]], ramp: 'paper', tone: 2, w: 0.9 });
    if (night) ex.glow.push(glowAt(0, -H * 0.3, 70, '#ffb870', 0.36, 0.1));
    ex.moves = { kind: 'cloth', parts: [roof.id], pin: 'poles', wind: true, amount: 0.3 };
    void opening;
  }
  return { ...ex, glow: ex.glow.length ? ex.glow : undefined, contact: { w: 90, a: 0.3 }, name: { canopy: 'Shade canopy', dome: 'Round tent', peaked: 'Long tent' }[kind], hint: 'a nomad tent to rest in; lit warm inside at night' };
}, { times: ['night'], main: CLOTH, accent: ROSE });

// ---------- market stalls ----------
const stall = F('stall', 'Market stall', 'Market stalls', ['stall', 'market', 'shop'], ({ r, add, night }) => {
  const kind = r.pick(['spice', 'pottery', 'rugs']);
  const W = r.range(66, 78);
  const H = r.range(52, 60);
  const cloth = r.pick([CLOTH, ROSE]);
  const ex = { glow: [] };
  for (const sx of [-1, 1]) post(add, r, { x: sx * (W / 2 - 2), h: H, w: 3.6, ramp: WOOD, tone: 1.35, name: 'Pole' });
  if (kind === 'rugs') {
    add({ name: 'Rail', type: 'path', soft: false, pts: rect(-W / 2, -H + 14, W / 2, -H + 11.5), ramp: WOOD, tone: 1.6, shade: 0.4, rim: 0.4, cast: 0.3 });
    const cols = [ROSE, CLOTH, 'butter', DEEP];
    for (let i = 0; i < 3; i++) {
      const x0 = -W / 2 + 4 + i * ((W - 8) / 3);
      const x1 = x0 + (W - 8) / 3 - 2;
      const len = r.range(26, 36);
      const rug = add({ name: 'Hung rug', type: 'path', soft: false, pts: rect(x0, -H + 12, x1, -H + 12 + len), ramp: cols[(i + r.int(0, 3)) % 4], tone: 1.3, shade: 0.5, rim: 0.3, texture: 'weave', seed: r.int(1, 99), cast: 0.4 });
      add({ name: 'Rug border', type: 'path', soft: false, pts: rect(x0 + 2, -H + 14, x1 - 2, -H + 10 + len), ramp: 'cream', tone: 0.8, outline: false, clip: rug.id, alpha: 0.9 });
      add({ name: 'Rug middle', type: 'path', soft: false, pts: rect(x0 + 3.4, -H + 15.4, x1 - 3.4, -H + 8.6 + len), ramp: cols[(i + 2) % 4], tone: 1.2, outline: false, clip: rug.id });
      add({ name: 'Diamond', type: 'path', soft: false, pts: [[(x0 + x1) / 2, -H + 18], [x0 + 5, -H + 12 + len / 2], [(x0 + x1) / 2, -H + 6 + len], [x1 - 5, -H + 12 + len / 2]], ramp: 'butter', tone: 0.9, outline: false, clip: rug.id });
      for (let k = 0; k < 3; k++) add({ name: 'Fringe', type: 'line', pts: [[x0 + 2 + k * ((x1 - x0 - 4) / 2), -H + 12 + len], [x0 + 2 + k * ((x1 - x0 - 4) / 2), -H + 14.5 + len]], ramp: 'cream', tone: 1, w: 1 });
    }
    add({ name: 'Rolled rugs', type: 'path', pts: tube([[-W * 0.34, -4], [W * 0.1, -4]], 4, 4), ramp: ROSE, tone: 1.2, shade: 0.6, rim: 0.45, texture: 'stripes' });
    add({ name: 'Rolled rug end', type: 'ellipse', e: { cx: W * 0.1 + 3, cy: -4, rx: 2.4, ry: 4 }, ramp: ROSE, tone: 0.9, shade: 0.4, rim: 0.4 });
    add({ name: 'Second roll', type: 'path', pts: tube([[-W * 0.28, -11], [W * 0.04, -11]], 3.4, 3.4), ramp: CLOTH, tone: 1.2, shade: 0.6, rim: 0.45, texture: 'stripes', cast: 0.4 });
  } else {
    const ch = 20;
    const counter = add({ name: 'Counter', type: 'path', soft: false, pts: rect(-W / 2 + 1, -ch, W / 2 - 1, 0), ramp: WOOD, tone: 1.3, shade: 0.6, rim: 0.3, texture: 'grain', seed: r.int(1, 99) });
    add({ name: 'Painted front', type: 'path', soft: false, pts: rect(-W / 2 + 4, -ch + 5, W / 2 - 4, -4), ramp: cloth, tone: 1.3, shade: 0.4, outline: false, clip: counter.id });
    const zz = [];
    for (let i = 0; i <= 12; i++) zz.push([-W / 2 + 6 + (i / 12) * (W - 12), -ch / 2 - 0.5 + (i % 2 ? -2.2 : 2.2)]);
    add({ name: 'Zigzag', type: 'line', soft: false, pts: zz, ramp: 'butter', tone: 0.8, w: 1.1, clip: counter.id });
    add({ name: 'Counter top', type: 'path', soft: false, pts: rect(-W / 2 - 2, -ch - 3, W / 2 + 2, -ch), ramp: WOOD, tone: 0.9, shade: 0.4, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
    if (kind === 'spice') {
      const spices = [CLAY, 'butter', CACT, ROSE, 'coral'];
      const n = 4;
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + 9 + i * ((W - 18) / (n - 1));
        const y = -ch - 3;
        add({ name: 'Bowl', type: 'path', pts: [[x - 7, y], [x - 7.5, y - 3.2], [x + 7.5, y - 3.2], [x + 7, y], [x + 4, y + 0.2], [x - 4, y + 0.2]], sharp: [1, 2], ramp: r.pick([CLAY, 'cream', SKY]), tone: 1, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.3 });
        const hgt = r.range(6, 9);
        add({ name: 'Spice heap', type: 'path', pts: [[x - 6.5, y - 3], [x - 3, y - 3 - hgt * 0.7], [x, y - 3 - hgt], [x + 3, y - 3 - hgt * 0.7], [x + 6.5, y - 3]], sharp: [0, 4], ramp: spices[(i + r.int(0, 4)) % spices.length], tone: 1, shade: 0.55, rim: 0.45 });
      }
      sack(add, r, { x: -W * 0.3, h: 15, w: 14, ramp: 'paper', open: true, fill: CLAY });
      sack(add, r, { x: W * 0.32, h: 13, w: 13, ramp: 'paper', open: true, fill: 'butter' });
    } else {
      const kinds = ['jug', 'round', 'amphora', 'urn', 'tall'];
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + 10 + i * ((W - 20) / 3);
        pot(add, r, { x, y: -ch - 3, h: r.range(11, 16), w: r.range(0.6, 0.85), kind: kinds[(i + r.int(0, 4)) % 5], ramp: r.pick([CLAY, SKY, CLOTH, 'cream']), tone: 1.2, band: { at: 0.45, h: 2.6, ramp: r.pick([ROSE, 'butter', DEEP]) }, pattern: r.pick(['zigzag', 'waves', null]) });
      }
      pot(add, r, { x: -W * 0.36, h: 18, w: 0.62, kind: 'amphora', ramp: CLAY, tone: 1.3, band: { at: 0.4, h: 3, ramp: CLOTH }, pattern: 'zigzag', handles: 'loops' });
    }
  }
  awning(add, r, { x0: -W / 2 - 5, x1: W / 2 + 5, y0: -H - 8, y1: -H + 3, ramp: cloth, ramp2: 'cream', stripes: 8, scallops: 6 });
  const sign = add({ name: 'Sign board', type: 'path', pts: rrect(-13, -H - 19, 13, -H - 8, 3), soft: false, ramp: WOOD, tone: 1, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
  const icon = { spice: [[-4, -H - 10], [0, -H - 17], [4, -H - 10]], pottery: [[0, -H - 17.5], [-3, -H - 15], [-4, -H - 12], [-2, -H - 10], [2, -H - 10], [4, -H - 12], [3, -H - 15]], rugs: [[-5, -H - 16.5], [5, -H - 16.5], [5, -H - 10.5], [-5, -H - 10.5]] }[kind];
  add({ name: 'Painted sign', type: 'path', pts: icon, soft: kind === 'pottery', ramp: kind === 'spice' ? CLAY : kind === 'rugs' ? ROSE : SKY, tone: 1.1, shade: 0.3, outline: false, clip: sign.id });
  const L = hangLantern(add, r, { x: -W * 0.3, y: -H + 3, h: 10, w: 7, glass: r.pick(['butter', ROSE]), night, chain: 3 });
  ex.glow.push(L.glow);
  ex.moves = { kind: 'pendulum', parts: L.ids, pivot: [-W * 0.3, -H + 3], len: 13, period: 1.3 };
  return { ...ex, contact: { w: W + 8, a: 0.3 }, name: { spice: 'Spice stall', pottery: 'Pottery stall', rugs: 'Rug stall' }[kind], hint: 'a market stall under a striped awning; its lantern lit at night' };
}, { times: ['night'], main: WOOD, accent: CLOTH });

// ---------- signs ----------
const signpost = F('signpost', 'Signpost', 'Signs', ['sign', 'wood', 'direction'], ({ r, add }) => {
  const H = r.range(48, 58);
  post(add, r, { h: H, w: 4.6, ramp: WOOD, tone: 1.45 });
  const icons = r.pick([['drop', 'sun', 'tent'], ['cactus', 'drop'], ['tent', 'cactus', 'sun']]);
  const ys = [-H + 9, -H + 21, -H + 33];
  icons.forEach((ic, i) => {
    const dir = i % 2 ? -1 : 1;
    const y = ys[i] + r.range(-1, 1);
    const L = r.range(24, 30);
    const tilt = r.range(-5, 5);
    const x0 = dir > 0 ? -3 : 3;
    const x1 = x0 + dir * L;
    const pts = turn([[x0, y - 4.2], [x1, y - 4.2], [x1 + dir * 5, y], [x1, y + 4.2], [x0, y + 4.2]], tilt, 0, y);
    const b = add({ name: 'Arrow board', type: 'path', soft: false, pts, ramp: WOOD, tone: 1 + i * 0.1, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
    const cx = x0 + dir * L * 0.55;
    const mk = {
      drop: () => add({ name: 'Painted drop', type: 'path', pts: [[cx, y - 3.4], [cx - 2.4, y + 0.6], [cx, y + 2.8], [cx + 2.4, y + 0.6]], ramp: SKY, tone: 1.3, shade: 0.3, outline: false, clip: b.id }),
      sun: () => add({ name: 'Painted sun', type: 'ellipse', e: { cx, cy: y, rx: 2.8, ry: 2.8 }, ramp: 'butter', tone: 1.2, shade: 0.3, outline: false, clip: b.id }),
      tent: () => add({ name: 'Painted tent', type: 'path', soft: false, pts: [[cx - 3.6, y + 2.8], [cx, y - 3.2], [cx + 3.6, y + 2.8]], ramp: ROSE, tone: 1.2, outline: false, clip: b.id }),
      cactus: () => add({ name: 'Painted cactus', type: 'path', pts: tube([[cx, y + 3], [cx, y - 3]], 1.3, 1.3), ramp: CACT, tone: 1.4, outline: false, clip: b.id }),
    };
    mk[ic]();
    for (const nx of [x0 + dir * 2.5]) add({ name: 'Nail', type: 'ellipse', e: { cx: nx, cy: y, rx: 0.9, ry: 0.9 }, ramp: 'iron', tone: 1, gloss: 0.4, outline: false });
  });
  const ex = {};
  if (r.chance(0.5)) {
    const hy = -H - 1;
    add({ name: 'Hat brim', type: 'path', pts: [[-11, hy], [-7, hy - 2.4], [7, hy - 2.4], [11, hy], [7, hy + 0.8], [-7, hy + 0.8]], ramp: CLAY, tone: 1.4, shade: 0.5, rim: 0.45, cast: 0.4 });
    const crown = add({ name: 'Hat crown', type: 'path', pts: [[-5.5, hy - 2], [-5, hy - 9], [-1.5, hy - 10.5], [0, hy - 8.6], [1.5, hy - 10.5], [5, hy - 9], [5.5, hy - 2]], sharp: [0, 6], ramp: CLAY, tone: 1.25, shade: 0.55, rim: 0.45, cast: 0.3 });
    add({ name: 'Hat band', type: 'path', soft: false, pts: rect(-5.6, hy - 4.6, 5.6, hy - 2.4), ramp: ROSE, tone: 1.2, outline: false, clip: crown.id });
    ex.name = 'Signpost with a hat';
  }
  rock(add, r, { x: -5, w: 11, h: 6, ramp: STONE, tone: 1.3, cracks: 0, top: false, name: 'Stone' });
  rock(add, r, { x: 6, w: 8, h: 5, ramp: STONE, tone: 1.5, cracks: 0, top: false, name: 'Stone' });
  return { ...ex, contact: { w: 24, a: 0.3 }, hint: 'a signpost: water, camp and sun painted on its arrows' };
}, { main: WOOD, accent: SKY });

const motelSign = F('motel_sign', 'Motel sign', 'Signs', ['sign', 'retro', 'neon', 'road', 'modern'], ({ r, add, night }) => {
  const H = r.range(78, 88);
  const bx0 = -27;
  const bx1 = 25;
  const by0 = -H;
  const by1 = -H + 30;
  for (const x of [-9, 9]) add({ name: 'Pole', type: 'path', soft: false, pts: rect(x - 1.8, by1 - 2, x + 1.8, 0), ramp: 'iron', tone: 1.3, shade: 0.5, rim: 0.4 });
  add({ name: 'Foot', type: 'path', pts: rrect(-15, -4, 15, 0, 1.5), soft: false, ramp: STONE, tone: 1.4, shade: 0.5, rim: 0.4 });
  add({ name: 'Star stalk', type: 'line', pts: [[bx1 - 6, by0], [bx1 - 4, by0 - 9]], ramp: 'iron', tone: 1.6, w: 1.4 });
  const board = add({ name: 'Board', type: 'path', soft: false, pts: rrect(bx0, by0, bx1, by1, 6), ramp: CLOTH, tone: 1.25, shade: 0.55, rim: 0.5, gloss: 0.25 });
  add({ name: 'Panel', type: 'path', soft: false, pts: rrect(bx0 + 4, by0 + 4, bx1 - 4, by1 - 4, 4), ramp: 'cream', tone: night ? 0.2 : 0.75, shade: 0.3, outline: false, clip: board.id });
  const neon = [];
  const ring = rrect(bx0 + 5.6, by0 + 5.6, bx1 - 5.6, by1 - 5.6, 3);
  neon.push(add({ name: 'Neon tube', type: 'line', soft: false, pts: [...ring, ring[0]], ...(night ? { color: '#ffd2ec' } : { ramp: ROSE, tone: 1.1 }), w: 1.3, clip: board.id }).id);
  neon.push(add({ name: 'Painted moon', type: 'path', pts: crescentPts(bx0 + 15, by0 + 15, 6.4), ...(night ? { color: '#fff2b8', flat: true } : { ramp: 'butter', tone: 1.2 }), shade: 0.3, outline: false, clip: board.id }).id);
  for (const [sx, sy, sr] of [[bx0 + 27, by0 + 11, 3], [bx0 + 34, by0 + 18, 2.2], [bx0 + 41, by0 + 12, 2.6]]) neon.push(add({ name: 'Painted star', type: 'path', soft: false, pts: starPts(sx, sy, sr), ...(night ? { color: '#fff2b8', flat: true } : { ramp: ROSE, tone: 1.1 }), outline: false, clip: board.id }).id);
  const arrow = add({ name: 'Arrow', type: 'path', soft: false, pts: arrowPts([bx0 + 22, by1 + 3], [bx0 - 2, by1 + 22], 6.5, 9, 15), ramp: ROSE, tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.25, cast: 0.45 });
  neon.push(add({ name: 'Arrow neon', type: 'line', pts: [[bx0 + 19.5, by1 + 4.4], [bx0 + 3, by1 + 17.5]], ...(night ? { color: '#fff4fa' } : { ramp: 'cream', tone: 0.6 }), w: 1.2, clip: arrow.id }).id);
  neon.push(add({ name: 'Star', type: 'path', soft: false, pts: starPts(bx1 - 4, by0 - 12, 6.5), ...(night ? { color: '#fff0a0', flat: true } : { ramp: 'butter', tone: 0.9 }), shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 }).id);
  if (r.chance(0.5)) {
    const c = add({ name: 'Cactus in a tyre', type: 'path', pts: lumpPts(r, 18, -6, 5.5, 6.5, 0.04, 12, -1), ramp: CACT, tone: 1.3, shade: 0.6, rim: 0.5 });
    for (const u of [-0.4, 0, 0.4]) add({ name: 'Rib', type: 'line', pts: [[18 + u * 5, -1], [18 + u * 6, -6], [18 + u * 3, -12]], ramp: CACT, tone: 2.5, w: 0.8, clip: c.id });
    add({ name: 'Tyre', type: 'path', pts: rrect(10, -4.5, 26, 0, 2.2), soft: false, ramp: 'iron', tone: 2.2, shade: 0.5, rim: 0.4, gloss: 0.2 });
  }
  const glow = night ? [glowAt(-1, by0 + 15, 80, '#ff9ad0', 0.42, 0.08), glowAt(bx1 - 4, by0 - 12, 34, '#ffe08a', 0.36)] : undefined;
  return { glow, moves: { kind: 'flicker', parts: neon, amount: 0.12, at: 'night' }, contact: { w: 34, a: 0.3 }, hint: 'a roadside motel sign: moon and stars on its board, its neon on at night' };
}, { times: ['night'], main: CLOTH, accent: ROSE });

const roadSign = F('road_sign', 'Road sign', 'Signs', ['sign', 'road', 'modern'], ({ r, add }) => {
  const kind = r.pick(['crossing', 'route', 'miles']);
  const H = r.range(44, 52);
  add({ name: 'Post', type: 'path', soft: false, pts: rect(-1.6, -H + 6, 1.6, 0), ramp: 'iron', tone: 1.2, shade: 0.5, rim: 0.45 });
  if (kind === 'crossing') {
    const c = -H + 6;
    const d = add({ name: 'Warning sign', type: 'path', pts: [[0, c - 16], [-16, c], [0, c + 16], [16, c]], ramp: 'butter', tone: 1.15, shade: 0.5, rim: 0.5, gloss: 0.2 });
    add({ name: 'Border', type: 'line', soft: false, pts: [[0, c - 13.6], [-13.6, c], [0, c + 13.6], [13.6, c], [0, c - 13.6]], ramp: DEEP, tone: 2.2, w: 1.4, clip: d.id });
    const tw = add({ name: 'Painted tumbleweed', type: 'ellipse', e: { cx: 1.5, cy: c + 2, rx: 5, ry: 5 }, ramp: WOOD, tone: 1.9, shade: 0.3, outline: false, clip: d.id });
    for (let i = 0; i < 3; i++) add({ name: 'Curl', type: 'line', pts: arc(1.5 + (i - 1) * 1.6, c + 2 + (i % 2) * 1.4, 2.4, 2, i * 90, i * 90 + 220, 6), ramp: WOOD, tone: 0.8, w: 0.7, clip: tw.id });
    for (const k of [0, 1, 2]) add({ name: 'Rolling line', type: 'line', pts: [[-9 + k * 0.5, c - 1 + k * 3], [-4.5, c - 1 + k * 3]], ramp: DEEP, tone: 2.2, w: 1, clip: d.id });
  } else if (kind === 'route') {
    const t = -H + 4;
    const sh = add({ name: 'Shield', type: 'path', pts: [[0, t - 13], [-8, t - 15], [-14, t - 12], [-14, t + 1], [-8, t + 9], [0, t + 13], [8, t + 9], [14, t + 1], [14, t - 12], [8, t - 15]], ramp: 'cream', tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.2 });
    add({ name: 'Shield top', type: 'path', soft: false, pts: rect(-15, t - 17, 15, t - 7), ramp: CLOTH, tone: 1.6, shade: 0.4, outline: false, clip: sh.id });
    add({ name: 'Road', type: 'line', pts: [[-4, t + 9], [3, t + 3], [-3, t - 1], [4, t - 5]], ramp: DEEP, tone: 2, w: 3.4, clip: sh.id });
    add({ name: 'Road line', type: 'line', pts: [[-4, t + 9], [3, t + 3], [-3, t - 1], [4, t - 5]], ramp: 'butter', tone: 0.8, w: 0.8, clip: sh.id });
  } else {
    for (const [i, y] of [[0, -H + 2], [1, -H + 13]]) {
      const b = add({ name: 'Mileage board', type: 'path', pts: rrect(-19, y - 4.5, 19, y + 4.5, 2), soft: false, ramp: CACT, tone: 2.2, shade: 0.5, rim: 0.45, cast: 0.4 });
      add({ name: 'Painted arrow', type: 'path', soft: false, pts: arrowPts([i ? 13 : -13, y], [i ? 5 : -5, y], 1.6, 3.4, 5), ramp: 'cream', tone: 0.5, outline: false, clip: b.id });
      for (const k of [0, 1]) add({ name: 'Painted words', type: 'line', pts: [[i ? -14 + k * 9 : -2 + k * 9, y], [i ? -8 + k * 9 : 4 + k * 9, y]], ramp: 'cream', tone: 0.5, w: 1.6, clip: b.id });
    }
  }
  tuft(add, r, { x: r.range(-6, 6), h: 9, n: 5, ramp: 'sage', tone: 1.5, spread: 42, w: 1.3 });
  return { contact: { w: 20, a: 0.28 }, name: { crossing: 'Tumbleweed crossing sign', route: 'Route sign', miles: 'Mileage sign' }[kind], hint: 'a roadside sign' };
}, { main: 'iron', accent: 'butter' });

// ---------- the theme's own things: the roadside, the old west, a saucer ----------
const gasPump = F('gas_pump', 'Old gas pump', 'Special', ['retro', 'road', 'machine', 'modern'], ({ r, add, night }) => {
  const col = r.pick([ROSE, CLOTH, 'coral']);
  const H = r.range(46, 52);
  const W = r.range(18, 21);
  add({ name: 'Plinth', type: 'path', pts: rrect(-W / 2 - 5, -5, W / 2 + 5, 0, 1.5), soft: false, ramp: STONE, tone: 1.3, shade: 0.5, rim: 0.4 });
  add({ name: 'Hose', type: 'line', pts: [[W / 2 - 1, -H * 0.62], [W / 2 + 6, -H * 0.45], [W / 2 + 8, -14], [W / 2 + 4, -8], [W / 2 + 1, -14]], ramp: DEEP, tone: 2, w: 2.2 });
  const body = add({ name: 'Pump', type: 'path', soft: false, pts: rrect(-W / 2, -H + 6, W / 2, -5, 4.5), ramp: col, tone: 1.15, shade: 0.6, rim: 0.5, gloss: 0.35 });
  add({ name: 'Stripe', type: 'path', soft: false, pts: rect(-W / 2, -H * 0.36, W / 2, -H * 0.3), ramp: 'cream', tone: 0.6, outline: false, clip: body.id });
  const dial = add({ name: 'Dial window', type: 'path', soft: false, pts: rrect(-W / 2 + 3, -H + 11, W / 2 - 3, -H + 24, 3), ...(night ? { color: LIT, flat: true } : { ramp: 'cream', tone: 0.4 }), shade: 0.3, rim: 0.3, gloss: 0.3, cast: 0.3 });
  add({ name: 'Needle', type: 'line', pts: [[0, -H + 21], [-3.4, -H + 14.5]], ramp: ROSE, tone: 1.6, w: 1, clip: dial.id });
  add({ name: 'Dial hub', type: 'ellipse', e: { cx: 0, cy: -H + 21, rx: 1.3, ry: 1.3 }, ramp: DEEP, tone: 1.6, outline: false });
  add({ name: 'Price panel', type: 'path', soft: false, pts: rrect(-W / 2 + 4, -H + 27, W / 2 - 4, -H + 33, 1.5), ramp: DEEP, tone: 1.8, shade: 0.3, outline: false, clip: body.id });
  for (const k of [-1, 1]) add({ name: 'Price', type: 'line', pts: [[k * 4 - 2, -H + 30], [k * 4 + 2, -H + 30]], ramp: 'butter', tone: 0.6, w: 1.4, clip: body.id });
  add({ name: 'Collar', type: 'path', soft: false, pts: rrect(-5, -H + 3, 5, -H + 7, 1), ramp: 'iron', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.4 });
  const globe = add({ name: 'Globe', type: 'ellipse', e: { cx: 0, cy: -H - 1, rx: W * 0.44, ry: 6.5 }, ...(night ? { color: '#fff4d0', flat: true } : { ramp: 'cream', tone: 0.4 }), shade: 0.4, rim: 0.5, gloss: 0.6, cast: 0.3 });
  add({ name: 'Globe band', type: 'path', soft: false, pts: rect(-W, -H - 2.6, W, -H + 0.6), ramp: col, tone: 1, outline: false, clip: globe.id });
  add({ name: 'Nozzle', type: 'path', soft: false, pts: [[W / 2 - 1, -H * 0.66], [W / 2 + 3.5, -H * 0.66], [W / 2 + 4.5, -H * 0.58], [W / 2 - 1, -H * 0.56]], ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.4 });
  const c = add({ name: 'Little cactus', type: 'path', pts: lumpPts(r, -W / 2 - 9, -6, 4.6, 6, 0.04, 12, -1), ramp: CACT, tone: 1.3, shade: 0.6, rim: 0.5 });
  for (const u of [-0.4, 0.05, 0.45]) add({ name: 'Rib', type: 'line', pts: [[-W / 2 - 9 + u * 4, -1], [-W / 2 - 9 + u * 5, -6], [-W / 2 - 9 + u * 2.4, -11.5]], ramp: CACT, tone: 2.5, w: 0.8, clip: c.id });
  add({ name: 'Tyre planter', type: 'path', pts: rrect(-W / 2 - 16.5, -4.5, -W / 2 - 1.5, 0, 2.2), soft: false, ramp: 'iron', tone: 2.2, shade: 0.5, rim: 0.4, gloss: 0.2 });
  const glow = night ? [glowAt(0, -H - 1, 46, '#fff0c0', 0.4), glowAt(0, -H + 17, 30, '#ffe6a8', 0.25)] : undefined;
  return { glow, contact: { w: W + 24, a: 0.3 }, hint: 'a round old gas pump, its glass globe lit at night' };
}, { times: ['night'], main: ROSE, accent: 'cream' });

const trailer = F('trailer', 'Silver trailer', 'Tents and huts', ['home', 'trailer', 'retro', 'modern'], ({ r, add, night }) => {
  const W = r.range(104, 118);
  const H = r.range(44, 50);
  const base = -9;
  const col = r.pick([ROSE, CLOTH, 'butter']);
  wheel(add, { x: -W * 0.04, y: -7, R: 7.2, ramp: 'iron', hub: 'slate', spokes: 6, w: 3.4, tone: 2.2 });
  add({ name: 'Hitch', type: 'path', soft: false, pts: [[-W / 2 + 4, base - 6], [-W / 2 - 14, base - 2], [-W / 2 - 14, base + 0.5], [-W / 2 + 4, base - 2]], ramp: 'iron', tone: 1.5, shade: 0.4, rim: 0.4 });
  add({ name: 'Jack', type: 'path', soft: false, pts: rect(-W / 2 - 11, base - 1, -W / 2 - 8.6, -2.5), ramp: 'iron', tone: 1.7, shade: 0.4 });
  add({ name: 'Jack foot', type: 'ellipse', e: { cx: -W / 2 - 9.8, cy: -1.8, rx: 2.6, ry: 1.6 }, ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.4 });
  const pts = [[-W / 2 + 6, base], [-W / 2, base - 6], [-W / 2 - 1.5, base - H * 0.56], [-W / 2 + 12, base - H], [W / 2 - 12, base - H], [W / 2 + 1.5, base - H * 0.56], [W / 2, base - 6], [W / 2 - 6, base]];
  const body = add({ name: 'Body', type: 'path', pts, sharp: [0, 7], ramp: 'slate', tone: 0.85, shade: 0.6, rim: 0.6, gloss: 0.55 });
  for (const k of [0.3, 0.62]) add({ name: 'Panel seam', type: 'line', pts: [[-W / 2, base - H * k], [W / 2, base - H * k]], ramp: 'slate', tone: 1.9, w: 0.7, clip: body.id });
  for (const u of [-0.3, 0.05]) add({ name: 'Panel seam', type: 'line', pts: [[u * W, base - H], [u * W, base]], ramp: 'slate', tone: 1.9, w: 0.6, clip: body.id });
  add({ name: 'Stripe', type: 'path', soft: false, pts: rect(-W / 2 - 2, base - H * 0.26, W / 2 + 2, base - H * 0.16), ramp: col, tone: 1.2, shade: 0.4, outline: false, clip: body.id });
  const win = (x0, x1, y0, y1, rad) => {
    const g = add({ name: 'Window', type: 'path', soft: false, pts: rrect(x0, y0, x1, y1, rad), ...(night ? { color: LIT, flat: true } : { ramp: SKY, tone: 0.8 }), shade: 0.4, gloss: 0.6, rim: 0.3, edge: 0.3, cast: 0.3 });
    add({ name: 'Curtain', type: 'path', pts: [[x0, y0], [x0 + (x1 - x0) * 0.32, y0], [x0 + (x1 - x0) * 0.2, (y0 + y1) / 2], [x0 + (x1 - x0) * 0.26, y1], [x0, y1]], sharp: [0, 1, 4], ramp: ROSE, tone: 1, shade: 0.4, outline: false, clip: g.id });
    if (!night) add({ name: 'Glass shine', type: 'line', pts: [[x0 + (x1 - x0) * 0.5, y0 + 1.5], [x0 + (x1 - x0) * 0.75, y1 - 1.5]], color: 'rgba(255,255,255,0.5)', w: 1.2, taper: true, clip: g.id });
  };
  win(-W / 2 + 5, -W / 2 + 22, base - H * 0.78, base - H * 0.48, 4);
  win(-W * 0.22, -W * 0.02, base - H * 0.78, base - H * 0.5, 3);
  const dx = W * 0.2;
  const door = add({ name: 'Door', type: 'path', soft: false, pts: rrect(dx, base - H * 0.86, dx + 15, base - 1, 4), ramp: 'slate', tone: 1.25, shade: 0.5, rim: 0.4, gloss: 0.3, edge: 0.3, cast: 0.3 });
  add({ name: 'Porthole', type: 'ellipse', e: { cx: dx + 7.5, cy: base - H * 0.66, rx: 3.8, ry: 3.8 }, ...(night ? { color: LIT, flat: true } : { ramp: SKY, tone: 0.8 }), shade: 0.4, gloss: 0.6, rim: 0.4, edge: 0.4, clip: door.id });
  add({ name: 'Handle', type: 'path', soft: false, pts: rect(dx + 11, base - H * 0.42, dx + 13, base - H * 0.32), ramp: 'brass', tone: 0.9, gloss: 0.5, outline: false });
  awning(add, r, { x0: dx - 7, x1: dx + 23, y0: base - H - 1, y1: base - H * 0.82, ramp: col, ramp2: 'cream', stripes: 6, scallops: 4, depth: 2.6, name: 'Door awning' });
  for (const x of [dx - 6, dx + 22]) add({ name: 'Awning pole', type: 'line', pts: [[x, base - H * 0.82], [x + (x < dx ? -4 : 4), 0]], ramp: 'iron', tone: 1.6, w: 1 });
  add({ name: 'Roof vent', type: 'path', soft: false, pts: rrect(-W * 0.3, base - H - 5, -W * 0.18, base - H + 1, 2), ramp: 'slate', tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
  for (const [i, y] of [[0, -4.5], [1, -9]]) add({ name: 'Step', type: 'path', soft: false, pts: rrect(dx + 1 + i * 2, y, dx + 14 - i * 2, y + 4.5, 1), ramp: 'iron', tone: 1.2 + i * 0.2, shade: 0.4, rim: 0.4, cast: 0.3 });
  const px = dx + 26;
  const { pts: pp, sharp: ps } = sym([[0, -11], [-5.5, -11], [-4.2, -3], [-3.4, 0], [0, 0]], px, [1, 3]);
  const c = add({ name: 'Potted cactus', type: 'path', pts: lumpPts(r, px, -16, 4.2, 6.5, 0.04, 12, -10), ramp: CACT, tone: 1.3, shade: 0.6, rim: 0.5 });
  for (const u of [-0.4, 0.1]) add({ name: 'Rib', type: 'line', pts: [[px + u * 4, -10], [px + u * 4.6, -16], [px + u * 2, -22]], ramp: CACT, tone: 2.5, w: 0.8, clip: c.id });
  add({ name: 'Pot', type: 'path', pts: pp, sharp: ps, ramp: CLAY, tone: 1.4, shade: 0.6, rim: 0.45, gloss: 0.2, cast: 0.4 });
  const glow = night ? [glowAt(-W * 0.12, base - H * 0.6, 90, '#ffd08a', 0.34, 0.06), glowAt(dx + 7, base - H * 0.6, 40, '#ffd08a', 0.3)] : undefined;
  return { glow, contact: { w: W + 16, a: 0.32 }, hint: 'a round silver trailer to live in, a striped awning at its door; lit windows at night' };
}, { times: ['night'], main: 'slate', accent: ROSE });

const dish = F('dish', 'Satellite dish', 'Special', ['space', 'machine', 'modern'], ({ r, add, night }) => {
  const tilt = r.range(-44, -30);
  const cx = r.range(-2, 2);
  const cy = -34;
  add({ name: 'Base', type: 'path', soft: false, pts: rrect(-12, -6, 12, 0, 1.5), ramp: STONE, tone: 1.4, shade: 0.5, rim: 0.4 });
  add({ name: 'Mast', type: 'path', soft: false, pts: rect(-2.2, -26, 2.2, -6), ramp: 'iron', tone: 1.2, shade: 0.5, rim: 0.45 });
  add({ name: 'Bracket', type: 'path', soft: false, pts: turn(rrect(-4, -4, 6, 4, 1.5), tilt, 0, 0).map(([x, y]) => [x + cx + 2, y - 27]), ramp: 'iron', tone: 1.4, shade: 0.5, rim: 0.4 });
  const plate = add({ name: 'Dish', type: 'ellipse', e: { cx, cy, rx: 19, ry: 7.5, a: tilt }, ramp: 'cream', tone: 0.7, shade: 0.6, rim: 0.6, gloss: 0.35, cast: 0.3 });
  add({ name: 'Bowl', type: 'ellipse', e: { cx: cx - 0.8, cy: cy + 0.6, rx: 16.4, ry: 5.6, a: tilt }, ramp: 'cream', tone: 1.5, shade: 0.5, outline: false, clip: plate.id });
  const fx = cx + Math.cos((tilt - 90) * DEG) * 14;
  const fy = cy + Math.sin((tilt - 90) * DEG) * 14;
  for (const k of [-1, 1]) add({ name: 'Strut', type: 'line', pts: [[cx + Math.cos(tilt * DEG) * 15 * k, cy + Math.sin(tilt * DEG) * 15 * k], [fx, fy]], ramp: 'iron', tone: 1.6, w: 1 });
  add({ name: 'Feed', type: 'path', soft: false, pts: turn(rrect(-2.4, -3.4, 2.4, 3.4, 1), tilt, 0, 0).map(([x, y]) => [x + fx, y + fy]), ramp: r.pick([ROSE, CLOTH, 'butter']), tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.3 });
  add({ name: 'Cable', type: 'line', pts: [[2, -8], [8, -3], [14, -2]], ramp: DEEP, tone: 2, w: 1.1 });
  add({ name: 'Box', type: 'path', soft: false, pts: rrect(13, -11, 24, 0, 1.5), ramp: 'iron', tone: 1, shade: 0.5, rim: 0.5, gloss: 0.2 });
  const led = add({ name: 'Light', type: 'ellipse', e: { cx: 18.5, cy: -7, rx: 1.4, ry: 1.4 }, color: night ? '#b8ffe0' : '#6ad8a8', flat: true, outline: false });
  return { glow: night ? [glowAt(18.5, -7, 22, '#8af0c8', 0.4)] : undefined, moves: { kind: 'glow', parts: [led.id], pulse: 1.2 }, contact: { w: 36, a: 0.3 }, hint: 'a satellite dish listening to the sky; its little light blinks' };
}, { times: ['night'], main: 'cream', accent: 'iron' });

const ufo = F('saucer', 'Crashed saucer', 'Special', ['space', 'goofy', 'ufo', 'big'], ({ r, add, night }) => {
  const tilt = r.range(12, 20);
  const oy = -16;
  const T = (pts) => turn(pts, tilt, 0, 0).map(([x, y]) => [x, y + oy]);
  drift(add, r, -6, 70, 7, 'Sand behind');
  for (let i = 0; i < 2; i++) add({ name: 'Smoke puff', type: 'ellipse', e: { cx: -24 - i * 6, cy: -34 - i * 10, rx: 6 - i, ry: 5 - i }, ramp: STONE, tone: 0.6, shade: 0.4, alpha: 0.7, outline: false, blur: 0.8 });
  const dome = add({ name: 'Dome', type: 'path', pts: T(arc(0, -4, 13, 12, 180, 360, 12)), ...(night ? { color: '#c8fff4', flat: true } : { ramp: SKY, tone: 0.5 }), shade: 0.5, rim: 0.5, gloss: 0.7, alpha: 0.95 });
  add({ name: 'Dome shine', type: 'line', pts: T(arc(0, -4, 9, 8.5, 205, 250, 5)), color: 'rgba(255,255,255,0.7)', w: 1.4, taper: true, clip: dome.id });
  const ant = T([[6, -14], [9, -21], [13, -22]]);
  add({ name: 'Antenna', type: 'line', pts: ant, ramp: 'iron', tone: 1.6, w: 1 });
  add({ name: 'Antenna ball', type: 'ellipse', e: { cx: ant[2][0], cy: ant[2][1], rx: 1.8, ry: 1.8 }, ramp: ROSE, tone: 1, gloss: 0.5, rim: 0.4 });
  add({ name: 'Under hull', type: 'path', pts: T(arc(0, 1, 19, 7, 0, 180, 12)), ramp: 'iron', tone: 1.5, shade: 0.5, rim: 0.4 });
  const hull = add({ name: 'Saucer', type: 'ellipse', e: { cx: 0, cy: oy - 1, rx: 32, ry: 7.5, a: tilt }, ramp: 'slate', tone: 0.75, shade: 0.6, rim: 0.6, gloss: 0.55, cast: 0.4 });
  add({ name: 'Rim band', type: 'path', pts: T([[-32, -0.8], [32, -0.8], [30, 2.4], [-30, 2.4]]), ramp: 'slate', tone: 1.6, shade: 0.3, outline: false, clip: hull.id });
  const lights = [];
  [[-22, 'butter'], [-8, ROSE], [7, 'butter'], [21, ROSE]].forEach(([x, ramp]) => {
    const [p] = T([[x, 0.6]]);
    lights.push(add({ name: 'Rim light', type: 'ellipse', e: { cx: p[0], cy: p[1], rx: 2.3, ry: 1.7, a: tilt }, ...(night ? { color: ramp === 'butter' ? '#fff4b0' : '#ffd0e4', flat: true } : { ramp, tone: 0.8 }), shade: 0.3, gloss: 0.5, outline: false, clip: hull.id }).id);
  });
  add({ name: 'Sand piled up', type: 'path', pts: [[6, 0.6], [10, -6], [18, -11], [27, -9], [34, -4], [40, 0.6]], sharp: [0, 5], ramp: SAND, tone: 1.4, shade: 0.45, rim: 0.55 });
  add({ name: 'Sand clump', type: 'path', pts: lumpPts(r, 44, -2.4, 4, 2.6, 0.1, 9, 0), ramp: SAND, tone: 1.6, shade: 0.4, rim: 0.5 });
  add({ name: 'Sand clump', type: 'path', pts: lumpPts(r, -34, -1.8, 3.2, 2, 0.1, 9, 0), ramp: SAND, tone: 1.6, shade: 0.4, rim: 0.5 });
  const glow = night ? [glowAt(0, -24, 70, '#8af0e0', 0.4, 0.05), glowAt(0, -14, 50, '#ffe08a', 0.22)] : undefined;
  return { glow, moves: { kind: 'glow', parts: lights, pulse: 1.4 }, contact: { w: 80, a: 0.28 }, hint: 'a little flying saucer nose-down in a dune, its lights still blinking' };
}, { times: ['night'], main: 'slate', accent: SKY });

const filmSet = F('film_set', 'Film set', 'Special', ['movie', 'film set', 'modern'], ({ r, add, night }) => {
  const kind = r.pick(['chair', 'camera', 'light']);
  const ex = {};
  if (kind === 'chair') {
    for (const sx of [-1, 1]) add({ name: 'Leg', type: 'path', soft: false, pts: turn(rect(-1.2, -19, 1.2, 1), sx * 30, 0, -9), ramp: WOOD, tone: 1.5, shade: 0.5, rim: 0.4 });
    for (const sx of [-1, 1]) add({ name: 'Back post', type: 'path', soft: false, pts: rect(sx * 10 - 1.3, -42, sx * 10 + 1.3, -17), ramp: WOOD, tone: 1.3, shade: 0.5, rim: 0.4 });
    add({ name: 'Seat', type: 'path', pts: [[-11, -19.5], [11, -19.5], [10.5, -15.5], [0, -14.5], [-10.5, -15.5]], sharp: [0, 1], ramp: ROSE, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'weave' });
    const back = add({ name: 'Back', type: 'path', pts: [[-11, -41], [11, -41], [11, -32], [0, -31], [-11, -32]], sharp: [0, 1], ramp: ROSE, tone: 1, shade: 0.5, rim: 0.45, texture: 'weave' });
    add({ name: 'Painted star', type: 'path', soft: false, pts: starPts(0, -36.4, 3.6), ramp: 'butter', tone: 0.8, outline: false, clip: back.id });
    for (const sx of [-1, 1]) add({ name: 'Armrest', type: 'path', soft: false, pts: rrect(sx * 10 - (sx > 0 ? 2 : 6), -27, sx * 10 + (sx > 0 ? 6 : 2), -24.6, 1), ramp: WOOD, tone: 1, shade: 0.4, rim: 0.45, cast: 0.3 });
    add({ name: 'Megaphone', type: 'path', pts: [[-6, -22], [5, -25.5], [5, -17.5], [-6, -20.4]], sharp: [0, 3], ramp: 'cream', tone: 0.7, shade: 0.5, rim: 0.5, cast: 0.4 });
    add({ name: 'Megaphone mouth', type: 'ellipse', e: { cx: 5, cy: -21.5, rx: 1.6, ry: 4 }, ramp: 'cream', tone: 1.6, shade: 0.3, rim: 0.4 });
    const cb = add({ name: 'Clapperboard', type: 'path', soft: false, pts: turn(rect(14, -13, 28, 0), -8, 14, 0), ramp: DEEP, tone: 1.6, shade: 0.5, rim: 0.45 });
    for (const k of [0, 1]) add({ name: 'Chalk line', type: 'line', pts: turn([[16, -8 + k * 4], [26, -8 + k * 4]], -8, 14, 0), ramp: 'cream', tone: 0.5, w: 1, clip: cb.id });
    const bar = add({ name: 'Clapper', type: 'path', soft: false, pts: turn(rect(14, -17, 28, -13.4), -22, 14, -13), ramp: 'cream', tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.4 });
    for (let k = 0; k < 3; k++) add({ name: 'Clapper stripe', type: 'path', soft: false, pts: turn([[16 + k * 5, -17.5], [18.5 + k * 5, -17.5], [16.5 + k * 5, -13], [14 + k * 5, -13]], -22, 14, -13), ramp: DEEP, tone: 1.8, outline: false, clip: bar.id });
    ex.name = "Director's chair";
  } else if (kind === 'camera') {
    for (const [x, t] of [[-12, 1.6], [12, 1.6], [3, 2.4]]) add({ name: 'Tripod leg', type: 'path', soft: false, pts: [[-1, -30], [1, -30], [x + 1.2, 0], [x - 1.2, 0]], ramp: WOOD, tone: t, shade: 0.4, rim: 0.4 });
    add({ name: 'Tripod head', type: 'path', soft: false, pts: rrect(-5, -33, 5, -29, 1), ramp: 'iron', tone: 1.4, shade: 0.4, rim: 0.4 });
    for (const [x, R] of [[-6, 7], [7, 6]]) {
      const reel = add({ name: 'Film reel', type: 'ellipse', e: { cx: x, cy: -52, rx: R, ry: R }, ramp: 'iron', tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.25 });
      for (let k = 0; k < 3; k++) add({ name: 'Reel spoke', type: 'line', pts: [[x, -52], [x + Math.cos((k * 120 - 90) * DEG) * R * 0.75, -52 + Math.sin((k * 120 - 90) * DEG) * R * 0.75]], ramp: 'iron', tone: 2.2, w: 1.2, clip: reel.id });
      add({ name: 'Reel hub', type: 'ellipse', e: { cx: x, cy: -52, rx: 1.4, ry: 1.4 }, ramp: 'iron', tone: 0.6, outline: false });
    }
    add({ name: 'Camera', type: 'path', soft: false, pts: rrect(-12, -46, 12, -32, 3), ramp: DEEP, tone: 1.4, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Lens hood', type: 'path', soft: false, pts: [[12, -43], [19, -45.5], [19, -32.5], [12, -35]], ramp: DEEP, tone: 1.7, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Lens', type: 'ellipse', e: { cx: 19, cy: -39, rx: 2, ry: 6 }, ramp: SKY, tone: 0.6, shade: 0.3, gloss: 0.7, rim: 0.4 });
    add({ name: 'Eyepiece', type: 'path', soft: false, pts: rrect(-17, -42, -12, -37, 1.5), ramp: 'iron', tone: 1.5, shade: 0.4, rim: 0.4 });
    add({ name: 'Rec light', type: 'ellipse', e: { cx: 7, cy: -42.5, rx: 1.3, ry: 1.3 }, color: '#ff8a9a', flat: true, outline: false });
    ex.name = 'Film camera';
  } else {
    for (const [x, t] of [[-11, 1.6], [11, 1.6], [2, 2.4]]) add({ name: 'Stand leg', type: 'path', soft: false, pts: [[-0.8, -18], [0.8, -18], [x + 1, 0], [x - 1, 0]], ramp: 'iron', tone: t, shade: 0.4, rim: 0.4 });
    add({ name: 'Stand pole', type: 'path', soft: false, pts: rect(-1.4, -40, 1.4, -17), ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.45 });
    add({ name: 'Yoke', type: 'line', pts: [[-9, -46], [-9, -38], [9, -38], [9, -46]], ramp: 'iron', tone: 1.6, w: 1.6 });
    add({ name: 'Lamp', type: 'path', soft: false, pts: turn(rrect(-8, -11, 10, 11, 4), -18, 0, 0).map(([x, y]) => [x, y - 47]), ramp: r.pick([ROSE, CLOTH, DEEP]), tone: 1.3, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Lens', type: 'ellipse', e: { cx: 10.5, cy: -50.5, rx: 3.4, ry: 10, a: -18 }, ...(night ? { color: '#fff6d8', flat: true } : { ramp: 'cream', tone: 0.4 }), shade: 0.3, gloss: 0.6, rim: 0.4 });
    for (const k of [-1, 1]) add({ name: 'Barn door', type: 'path', soft: false, pts: turn([[13, k * 9], [19, k * 12], [19, k * 15], [13, k * 11.5]], -18, 0, 0).map(([x, y]) => [x, y - 47]), ramp: DEEP, tone: 1.8, shade: 0.4, rim: 0.4 });
    add({ name: 'Cable', type: 'line', pts: [[-1, -20], [-6, -6], [-14, -2], [-22, -3]], ramp: DEEP, tone: 2, w: 1.2 });
    if (night) ex.glow = [glowAt(20, -50, 90, '#fff2cc', 0.42)];
    ex.name = 'Film light';
  }
  return { ...ex, contact: { w: 34, a: 0.3 }, hint: 'a piece of a desert film set' };
}, { times: ['night'], main: ROSE, accent: DEEP });

const windPump = F('wind_pump', 'Wind pump', 'Special', ['windmill', 'water', 'old west', 'tall'], ({ r, add }) => {
  const H = r.range(84, 98);
  const top = -H + 14;
  for (const [x0, x1, t, a] of [[-9, -2, 2.4, 0.7], [9, 2, 2.4, 0.7], [-15, -3.2, 1.3, 1], [15, 3.2, 1.3, 1]]) add({ name: 'Tower leg', type: 'path', pts: tube([[x0, 0], [x1, top]], 1.7, 1.1, { round0: false }), ramp: 'iron', tone: t, shade: 0.4, rim: 0.4, alpha: a });
  for (const k of [0.3, 0.62]) {
    const y = top * k;
    const half = 15 - (15 - 3.2) * k;
    add({ name: 'Brace', type: 'line', pts: [[-half, y], [half * 0.4, y + top * 0.16]], ramp: 'iron', tone: 1.8, w: 1 });
    add({ name: 'Brace', type: 'line', pts: [[half, y], [-half * 0.4, y + top * 0.16]], ramp: 'iron', tone: 1.8, w: 1 });
  }
  add({ name: 'Platform', type: 'path', soft: false, pts: rect(-6, top - 1, 6, top + 2), ramp: WOOD, tone: 1.4, shade: 0.4, rim: 0.4 });
  const hx = 0;
  const hy = top - 10;
  add({ name: 'Tail boom', type: 'line', pts: [[hx, hy], [hx + 24, hy + 1]], ramp: 'iron', tone: 1.6, w: 1.4 });
  const vane = add({ name: 'Tail vane', type: 'path', soft: false, pts: [[hx + 18, hy - 6], [hx + 30, hy - 7], [hx + 31, hy + 7], [hx + 18, hy + 4]], ramp: ROSE, tone: 1.2, shade: 0.5, rim: 0.45, cast: 0.3 });
  add({ name: 'Vane stripe', type: 'path', soft: false, pts: [[hx + 22, hy - 8], [hx + 25, hy - 8], [hx + 25, hy + 8], [hx + 22, hy + 8]], ramp: 'cream', tone: 0.7, outline: false, clip: vane.id });
  const blades = [];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a0 = (i * 360) / n;
    const pts = [[4, a0 - 4], [16, a0 - 9], [16, a0 + 9], [4, a0 + 4]].map(([d, a]) => [hx + Math.cos(a * DEG) * d, hy + Math.sin(a * DEG) * d]);
    blades.push(add({ name: 'Blade', type: 'path', soft: false, pts, ramp: i % 2 ? 'cream' : 'iron', tone: i % 2 ? 0.9 : 1, shade: 0.4, rim: 0.4 }).id);
  }
  blades.push(add({ name: 'Wheel ring', type: 'line', pts: arc(hx, hy, 12, 12, 0, 360, 28), ramp: 'iron', tone: 1.9, w: 1 }).id);
  blades.push(add({ name: 'Hub', type: 'ellipse', e: { cx: hx, cy: hy, rx: 3.4, ry: 3.4 }, ramp: ROSE, tone: 1, shade: 0.4, gloss: 0.4, rim: 0.45 }).id);
  add({ name: 'Pipe', type: 'line', pts: [[0, top + 2], [0, -6], [14, -6]], ramp: 'iron', tone: 1.6, w: 1.6 });
  barrel(add, r, { x: 24, h: 17, w: 1.25, ramp: WOOD, hoop: 'iron', staves: 6, tone: 1.3, name: 'Water tank' });
  const tr = add({ name: 'Trough', type: 'path', soft: false, pts: rrect(-26, -7, -8, 0, 1.5), ramp: WOOD, tone: 1.3, shade: 0.5, rim: 0.4, texture: 'grain' });
  add({ name: 'Water', type: 'path', soft: false, pts: rect(-25, -7.4, -9, -5.4), ramp: SKY, tone: 0.8, shade: 0.2, gloss: 0.5, outline: false, clip: tr.id });
  return { contact: { w: 64, a: 0.3 }, moves: { kind: 'turn', parts: blades, pivot: [hx, hy], drive: 'wind', speed: 1 }, hint: 'an old wind pump, its wheel turning in the wind, filling a trough' };
}, { main: 'iron', accent: ROSE });

const waterTower = F('water_tower', 'Water tower', 'Special', ['tower', 'water', 'old west', 'tall'], ({ r, add }) => {
  const legH = r.range(44, 54);
  const W = r.range(34, 40);
  for (const [x0, x1, t, a] of [[-W * 0.32, -W * 0.22, 2.3, 0.8], [W * 0.32, W * 0.22, 2.3, 0.8], [-W * 0.5, -W * 0.36, 1.3, 1], [W * 0.5, W * 0.36, 1.3, 1]]) add({ name: 'Leg', type: 'path', soft: false, pts: [[x0 - 2, 0], [x1 - 1.6, -legH], [x1 + 1.6, -legH], [x0 + 2, 0]], ramp: WOOD, tone: t, shade: 0.5, rim: 0.4, texture: 'grain', alpha: a });
  for (const k of [0.25, 0.62]) {
    const y = -legH * k;
    add({ name: 'Brace', type: 'line', pts: [[-W * 0.47, y], [W * 0.4, y - legH * 0.3]], ramp: WOOD, tone: 1.8, w: 1.5 });
    add({ name: 'Brace', type: 'line', pts: [[W * 0.47, y], [-W * 0.4, y - legH * 0.3]], ramp: WOOD, tone: 1.8, w: 1.5 });
  }
  add({ name: 'Deck', type: 'path', soft: false, pts: rect(-W * 0.56, -legH - 2, W * 0.56, -legH + 1), ramp: WOOD, tone: 1.1, shade: 0.4, rim: 0.4, texture: 'grain', cast: 0.3 });
  const t = barrel(add, r, { y: -legH - 1, h: 32, w: W / 32, ramp: WOOD, hoop: 'iron', staves: 7, tone: 1.2, name: 'Tank' });
  const top = t.top;
  add({ name: 'Roof', type: 'path', pts: [[0, top - 15], [-W * 0.18, top - 10], [-W / 2 - 3, top + 1], [W / 2 + 3, top + 1], [W * 0.18, top - 10]], sharp: [2, 3], ramp: CLAY, tone: 1.3, shade: 0.6, rim: 0.45, texture: 'tiles', cast: 0.45 });
  add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: top - 15.5, rx: 1.8, ry: 1.8 }, ramp: 'brass', tone: 0.9, gloss: 0.5 });
  for (const sx of [W / 2 + 3, W / 2 + 8]) add({ name: 'Ladder rail', type: 'line', pts: [[sx, 0], [sx - 2, top + 6]], ramp: WOOD, tone: 1.7, w: 1.1 });
  for (let i = 1; i < 9; i++) {
    const y = -((-top - 6) * i) / 9;
    const f = i / 9;
    add({ name: 'Rung', type: 'line', pts: [[W / 2 + 3 - f * 2, y], [W / 2 + 8 - f * 2, y]], ramp: WOOD, tone: 1.6, w: 0.9 });
  }
  add({ name: 'Spout', type: 'path', pts: tube([[-W * 0.4, top + 22], [-W * 0.62, top + 26], [-W * 0.7, top + 33]], 1.6, 1.4), ramp: 'iron', tone: 1.4, shade: 0.4, rim: 0.4 });
  add({ name: 'Drip', type: 'path', pts: [[-W * 0.7, top + 36], [-W * 0.7 - 1.4, top + 38.4], [-W * 0.7, top + 39.6], [-W * 0.7 + 1.4, top + 38.4]], ramp: SKY, tone: 0.8, gloss: 0.6, outline: false });
  return { contact: { w: W + 8, a: 0.3 }, hint: 'a tall wooden water tower on stilts, its ladder up the side' };
}, { main: WOOD, accent: CLAY });

const wagon = F('wagon', 'Covered wagon', 'Special', ['wagon', 'old west', 'caravan'], ({ r, add, night }) => {
  const cloth = r.pick(['cream', 'paper']);
  add({ name: 'Shaft', type: 'line', pts: [[30, -15], [52, -7]], ramp: WOOD, tone: 1.7, w: 2.2 });
  const bed = add({ name: 'Wagon bed', type: 'path', soft: false, pts: [[-38, -24], [34, -24], [32, -11], [-36, -11]], ramp: WOOD, tone: 1.3, shade: 0.55, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  add({ name: 'Side board', type: 'line', pts: [[-37, -17.5], [33, -17.5]], ramp: WOOD, tone: 2.4, w: 0.9, clip: bed.id });
  add({ name: 'Painted trim', type: 'path', soft: false, pts: rect(-40, -24, 36, -21.4), ramp: r.pick([ROSE, CLOTH]), tone: 1.3, outline: false, clip: bed.id });
  const cover = add({ name: 'Cover', type: 'path', pts: [[-36, -23], [-40, -36], [-32, -50], [-12, -55], [10, -55], [27, -50], [33, -37], [31, -23]], sharp: [0, 7], ramp: cloth, tone: 1.2, shade: 0.6, rim: 0.5, texture: 'folds', seed: r.int(1, 99) });
  for (const x of [-18, 2, 20]) add({ name: 'Hoop line', type: 'line', pts: [[x - 2, -24], [x - 1, -42], [x, -54]], ramp: cloth, tone: 2.6, w: 1, clip: cover.id });
  add({ name: 'Back opening', type: 'ellipse', e: { cx: -37, cy: -36, rx: 4, ry: 10 }, ...(night ? { color: LIT, flat: true } : { ramp: DEEP, tone: 2.2 }), shade: 0.3, outline: false, clip: cover.id });
  barrel(add, r, { x: 8, y: -12, h: 13, w: 0.8, ramp: WOOD, hoop: 'iron', staves: 4, tone: 1.1, name: 'Water keg' });
  wheel(add, { x: -22, y: -12.5, R: 12.5, ramp: WOOD, hub: 'iron', spokes: 10, w: 2.4, tone: 1.5, turnDeg: r.range(0, 30) });
  wheel(add, { x: 22, y: -10, R: 10, ramp: WOOD, hub: 'iron', spokes: 8, w: 2.2, tone: 1.5, turnDeg: r.range(0, 30) });
  const L = hangLantern(add, r, { x: -42, y: -30, h: 10, w: 7, glass: 'butter', night, chain: 3 });
  return { glow: night ? [L.glow] : undefined, moves: { kind: 'pendulum', parts: L.ids, pivot: [-42, -30], len: 13, period: 1.3 }, contact: { w: 92, a: 0.32 }, hint: 'a covered wagon, its lantern swinging at the back' };
}, { times: ['night'], main: WOOD, accent: 'cream' });

const well = F('well', 'Desert well', 'Water and pools', ['well', 'water', 'stone'], ({ r, add }) => {
  const W = r.range(32, 38);
  for (const sx of [-1, 1]) post(add, r, { x: sx * (W / 2 - 2), y: -16, h: 36, w: 3.4, ramp: WOOD, tone: 1.4, cap: false, name: 'Post' });
  add({ name: 'Well wall', type: 'path', soft: false, pts: rrect(-W / 2, -18, W / 2, 0, 5), ramp: STONE, tone: 1.35, shade: 0.6, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
  const rimE = add({ name: 'Rim', type: 'ellipse', e: { cx: 0, cy: -18, rx: W / 2 + 1, ry: 4 }, ramp: STONE, tone: 0.8, shade: 0.4, rim: 0.5, cast: 0.3 });
  add({ name: 'Dark water', type: 'ellipse', e: { cx: 0, cy: -17.6, rx: W / 2 - 3, ry: 2.4 }, ramp: SKY, tone: 3, shade: 0, outline: false, clip: rimE.id });
  add({ name: 'Axle', type: 'path', soft: false, pts: rect(-W / 2, -42, W / 2, -39), ramp: WOOD, tone: 1.2, shade: 0.4, rim: 0.45, texture: 'grain', cast: 0.4 });
  add({ name: 'Rope coil', type: 'path', soft: false, pts: rrect(-5, -44, 5, -37, 2.5), ramp: 'paper', tone: 1.8, shade: 0.4, rim: 0.45, texture: 'weave' });
  add({ name: 'Crank', type: 'line', pts: [[W / 2, -40.5], [W / 2 + 5, -40.5], [W / 2 + 5, -35]], ramp: 'iron', tone: 1.6, w: 1.6 });
  add({ name: 'Crank knob', type: 'ellipse', e: { cx: W / 2 + 5, cy: -34, rx: 1.6, ry: 2 }, ramp: WOOD, tone: 1, gloss: 0.3 });
  const rope = add({ name: 'Rope', type: 'line', pts: [[0, -37], [0, -27]], ramp: 'paper', tone: 2, w: 1 });
  const bucket = barrel(add, r, { x: 0, y: -19.5, h: 8, w: 0.95, ramp: WOOD, hoop: 'iron', staves: 3, tone: 1.1, name: 'Bucket' });
  const handle = add({ name: 'Bucket handle', type: 'line', pts: arc(0, -27.5, 4, 2.4, 180, 360, 8), ramp: 'iron', tone: 1.6, w: 0.9 });
  add({ name: 'Roof', type: 'path', soft: false, pts: [[-W / 2 - 8, -43], [0, -59], [W / 2 + 8, -43], [W / 2 + 8, -40.5], [0, -56], [-W / 2 - 8, -40.5]], ramp: CLAY, tone: 1.3, shade: 0.55, rim: 0.45, texture: 'tiles', cast: 0.45 });
  return { contact: { w: W + 6, a: 0.32 }, moves: { kind: 'pendulum', parts: [rope.id, bucket.body.id, bucket.lid.id, handle.id], pivot: [0, -37], len: 18, period: 1.6 }, hint: 'a stone well with a little tiled roof, its bucket on a rope' };
}, { main: STONE, accent: CLAY });

// ---------- lamps and braziers ----------
const lanterns = F('lantern', 'Lantern', 'Lamps and braziers', ['lamp', 'light'], ({ r, add, night }) => {
  const kind = r.pick(['post', 'floor', 'floor']);
  const glass = [ROSE, CLOTH, 'butter', CACT];
  if (kind === 'post') {
    const H = r.range(52, 60);
    add({ name: 'Foot', type: 'path', soft: false, pts: rrect(-7, -4, 7, 0, 1.5), ramp: 'brass', tone: 1.5, shade: 0.5, rim: 0.4 });
    add({ name: 'Post', type: 'path', soft: false, pts: rect(-1.6, -H, 1.6, -3.6), ramp: 'brass', tone: 1.5, shade: 0.5, rim: 0.45 });
    add({ name: 'Hook arm', type: 'line', pts: [[0, -H], [7, -H - 3], [13, -H], [14, -H + 3]], ramp: 'brass', tone: 1.6, w: 1.6 });
    add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: -H - 1.5, rx: 2, ry: 2 }, ramp: 'brass', tone: 0.8, gloss: 0.5 });
    const L = hangLantern(add, r, { x: 14, y: -H + 3, h: 16, w: 10, glass: r.pick(glass), night, chain: 3 });
    pot(add, r, { x: -10, h: 9, w: 0.9, kind: 'round', ramp: CLAY, tone: 1.4 });
    return { glow: night ? [L.glow] : undefined, moves: { kind: 'pendulum', parts: L.ids, pivot: [14, -H + 3], len: 18, period: 1.5 }, contact: { w: 26, a: 0.3 }, name: 'Lantern post', hint: 'a brass lantern post, its coloured lantern swinging; lit at night' };
  }
  const n = r.pick([2, 3]);
  const glows = [];
  const xs = n === 2 ? [-7, 8] : [-12, 0, 12];
  xs.forEach((x, i) => {
    const h = [17, 12, 14][(i + (n === 2 ? 0 : 1)) % 3] * r.range(0.9, 1.1);
    const w = h * 0.62;
    const L = hangLantern(add, r, { x, y: -h - 0.6, h, w, glass: glass[(i + r.int(0, 3)) % 4], night, chain: 0, dome: r.chance(0.7) });
    add({ name: 'Handle', type: 'line', pts: arc(x, -h - 0.6, w * 0.26, w * 0.3, 180, 360, 6), ramp: 'brass', tone: 1.6, w: 1 });
    glows.push(L.glow);
  });
  return { glow: night ? glows : undefined, moves: { kind: 'flicker', amount: 0.15, at: 'night' }, contact: { w: n * 13, a: 0.3 }, name: n === 2 ? 'Pair of lanterns' : 'Floor lanterns', hint: 'coloured glass lanterns set on the ground; lit at night' };
}, { times: ['night'], main: 'brass', accent: 'butter' });

const brazier = F('brazier', 'Brazier', 'Lamps and braziers', ['fire', 'light', 'warm'], ({ r, add, night }) => {
  const kind = r.pick(['tripod', 'pillar']);
  const bowlY = kind === 'tripod' ? -24 : -34;
  if (kind === 'tripod') {
    for (const [x, t, a] of [[-11, 1.4, 1], [11, 1.4, 1], [2, 2.2, 0.8]]) add({ name: 'Leg', type: 'path', pts: tube([[x * 0.4, bowlY + 4], [x * 0.85, bowlY * 0.4], [x, 0]], 1.3, 1.1, { round0: false }), ramp: 'iron', tone: t, shade: 0.4, rim: 0.4, alpha: a });
    add({ name: 'Ring', type: 'path', soft: false, pts: rect(-8, -9, 8, -7.4), ramp: 'iron', tone: 1.7, shade: 0.4 });
  } else {
    const col = add({ name: 'Pillar', type: 'path', soft: false, pts: [[-8, 0], [-6.5, bowlY + 4], [6.5, bowlY + 4], [8, 0]], ramp: STONE, tone: 1.3, shade: 0.6, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
    add({ name: 'Carved band', type: 'path', soft: false, pts: rect(-9, bowlY + 12, 9, bowlY + 15), ramp: CLAY, tone: 1.4, outline: false, clip: col.id });
    add({ name: 'Plinth', type: 'path', soft: false, pts: rrect(-11, -4, 11, 0, 1.5), ramp: STONE, tone: 1.1, shade: 0.5, rim: 0.4 });
  }
  flame(add, -2, bowlY - 1, 18, 12, { lean: -0.1 });
  flame(add, 4, bowlY - 1, 13, 9, { lean: 0.15 });
  const { pts, sharp } = sym([[0, bowlY - 3], [-13, bowlY - 3], [-12, bowlY], [-8, bowlY + 4.5], [0, bowlY + 5.5]], 0, [1]);
  const bowl = add({ name: 'Bowl', type: 'path', pts, sharp, ramp: 'brass', tone: 1.25, shade: 0.6, rim: 0.5, gloss: 0.35, cast: 0.3 });
  add({ name: 'Bowl band', type: 'path', soft: false, pts: rect(-14, bowlY - 0.6, 14, bowlY + 1.4), ramp: CLAY, tone: 1.3, outline: false, clip: bowl.id });
  for (const x of [-7, 0, 7]) add({ name: 'Coal', type: 'ellipse', e: { cx: x, cy: bowlY - 3, rx: 3.4, ry: 1.8 }, ramp: 'coral', tone: 1.6, shade: 0.3, outline: false, clip: bowl.id });
  add({ name: 'Bowl lip', type: 'path', pts: [[-13.4, bowlY - 3.6], [13.4, bowlY - 3.6], [13, bowlY - 2], [-13, bowlY - 2]], soft: false, ramp: 'brass', tone: 0.8, shade: 0.3, rim: 0.4, outline: false });
  return { glow: [glowAt(0, bowlY - 8, night ? 92 : 56, '#ffb060', night ? 0.46 : 0.28, 0.22)], moves: { kind: 'flicker', amount: 0.22, emits: { kind: 'embers', at: [0, bowlY - 12] } }, contact: { w: 28, a: 0.3 }, name: kind === 'tripod' ? 'Tripod brazier' : 'Stone brazier', hint: 'a fire bowl, flickering; brighter at night' };
}, { times: ['night'], main: 'brass', accent: STONE });

// ---------- pots, barrels and crates ----------
const pots = F('pots', 'Clay pots', 'Pots and jars', ['pot', 'clay', 'breakable'], ({ r, add }) => {
  const kind = r.pick(['pair', 'stack', 'jug']);
  const bands = [CLOTH, ROSE, DEEP, 'butter'];
  const pick = () => ({ at: r.range(0.38, 0.5), h: r.range(2.6, 3.6), ramp: r.pick(bands), pat: 'cream' });
  if (kind === 'pair') {
    pot(add, r, { x: -8, h: r.range(32, 38), w: 0.6, kind: 'amphora', ramp: CLAY, tone: 1.45, band: pick(), pattern: 'zigzag', handles: 'loops', name: 'Amphora' });
    pot(add, r, { x: 11, h: r.range(17, 21), w: 0.8, kind: 'round', ramp: r.pick([CLAY, 'cream', SKY]), tone: 1.3, band: pick(), pattern: 'dots', name: 'Little pot' });
  } else if (kind === 'stack') {
    pot(add, r, { x: -4, h: r.range(22, 26), w: 0.95, kind: 'round', ramp: CLAY, tone: 1.4, band: pick(), pattern: 'waves', handles: 'ears', name: 'Big pot' });
    pot(add, r, { x: -2, y: -r.range(22, 25), h: 13, w: 0.85, kind: 'urn', ramp: r.pick([SKY, 'cream']), tone: 1.1, band: pick(), lid: CLAY, name: 'Small urn' });
    pot(add, r, { x: 16, h: 8, w: 1.2, kind: 'round', ramp: CLAY, tone: 1.2, name: 'Cup' });
  } else {
    pot(add, r, { x: -5, h: r.range(28, 32), w: 0.66, kind: 'jug', ramp: CLAY, tone: 1.4, band: pick(), pattern: r.pick(['zigzag', 'waves']), handles: 'one', cloth: r.pick([ROSE, CLOTH]), name: 'Water jug' });
    pot(add, r, { x: 14, h: 15, w: 0.72, kind: 'tall', ramp: r.pick([SKY, 'cream']), tone: 1.1, band: pick(), name: 'Little vase' });
  }
  return { contact: { w: 34, a: 0.3 }, moves: { kind: 'breakable', pieces: 4 }, name: { pair: 'Amphora and pot', stack: 'Stacked pots', jug: 'Water jug and vase' }[kind], hint: 'painted clay pots; they break' };
}, { main: CLAY, accent: CLOTH });

const waterBarrel = F('water_barrel', 'Water barrel', 'Barrels and crates', ['barrel', 'water', 'wood'], ({ r, add }) => {
  const b = barrel(add, r, { h: r.range(28, 32), w: 0.74, ramp: WOOD, hoop: 'iron', tap: true, staves: 5, tone: 1.25 });
  add({ name: 'Puddle', type: 'ellipse', e: { cx: b.W * 0.3, cy: 0.4, rx: 6, ry: 1.4 }, ramp: SKY, tone: 0.9, shade: 0.2, gloss: 0.5, alpha: 0.8, outline: false });
  const lx = -b.W * 0.36;
  add({ name: 'Ladle handle', type: 'line', pts: [[lx + 2, b.top - 1], [lx - 3, b.top + 9]], ramp: WOOD, tone: 1.6, w: 1.4 });
  add({ name: 'Ladle cup', type: 'ellipse', e: { cx: lx - 3.4, cy: b.top + 11, rx: 3.2, ry: 2.4 }, ramp: CLAY, tone: 1.2, shade: 0.5, rim: 0.45, cast: 0.4 });
  if (r.chance(0.5)) pot(add, r, { x: b.W * 0.75, h: 10, w: 1, kind: 'round', ramp: CLAY, tone: 1.3, name: 'Cup' });
  else sack(add, r, { x: b.W * 0.8, h: 13, w: 12, ramp: 'paper' });
  return { contact: { w: b.W + 16, a: 0.32 }, moves: { kind: 'breakable', pieces: 5 }, hint: 'a water barrel with a brass tap and a ladle' };
}, { main: WOOD, accent: 'iron' });

const crates = F('crates', 'Crates', 'Barrels and crates', ['crate', 'wood', 'cargo', 'breakable'], ({ r, add }) => {
  const marks = [
    (x, y) => ({ type: 'ellipse', e: { cx: x, cy: y, rx: 4, ry: 4 }, ramp: ROSE, tone: 1.3 }),
    (x, y) => ({ type: 'path', soft: false, pts: starPts(x, y, 5), ramp: CLOTH, tone: 1.4 }),
    (x, y) => ({ type: 'path', pts: [[x, y - 5], [x - 3.4, y + 1], [x, y + 4], [x + 3.4, y + 1]], ramp: SKY, tone: 1.4 }),
  ];
  const w1 = r.range(28, 34);
  crate(add, r, { x: -6, w: w1, h: w1 * 0.8, ramp: WOOD, planks: 3, battens: true, rope: r.chance(0.5), mark: r.pick(marks), tone: 1.2 });
  const w2 = r.range(20, 24);
  crate(add, r, { x: -6 + r.range(-4, 4), y: -w1 * 0.8, w: w2, h: w2 * 0.8, ramp: WOOD, planks: 2, battens: true, mark: r.pick(marks), tone: 1.05 });
  sack(add, r, { x: w1 / 2 + 4, h: 16, w: 14, ramp: 'paper', open: r.chance(0.5), fill: 'butter' });
  return { contact: { w: w1 + 22, a: 0.32 }, moves: { kind: 'breakable', pieces: 6 }, name: 'Crates and a sack', hint: 'stacked caravan crates; they break' };
}, { main: WOOD, accent: 'paper' });

const sacks = F('sacks', 'Grain sacks', 'Barrels and crates', ['sack', 'cloth', 'food'], ({ r, add }) => {
  const n = r.pick([2, 3]);
  const xs = n === 2 ? [-8, 8] : [-14, 0, 13];
  xs.forEach((x, i) => sack(add, r, { x, h: r.range(16, 22) * (i === 1 ? 1.1 : 1), w: r.range(14, 17), ramp: r.pick(['paper', 'cream', SAND]), tie: r.pick([ROSE, CLOTH, 'bark']), open: i === n - 1, fill: r.pick(['butter', CLAY, 'cream']), tone: 1.4 + i * 0.1 }));
  add({ name: 'Scoop', type: 'path', pts: [[xs[n - 1] + 6, -1], [xs[n - 1] + 6, -5.5], [xs[n - 1] + 13, -6], [xs[n - 1] + 13, -1]], ramp: 'brass', tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.4 });
  add({ name: 'Scoop handle', type: 'line', pts: [[xs[n - 1] + 6, -3.5], [xs[n - 1] + 2, -3.5]], ramp: WOOD, tone: 1.5, w: 1.6 });
  return { contact: { w: n * 17, a: 0.3 }, hint: 'tied grain sacks, one open, a brass scoop beside' };
}, { main: 'paper', accent: 'butter' });

// ---------- statues and totems ----------
const totem = F('sun_totem', 'Sun totem', 'Statues and totems', ['totem', 'statue', 'stone'], ({ r, add }) => {
  const blocks = r.int(3, 4);
  let y = 0;
  const inlays = [CLOTH, ROSE, CACT, 'butter'];
  for (let i = 0; i < blocks; i++) {
    const w = 22 - i * 2 + r.range(-1, 1);
    const h = r.range(10, 13);
    const b = add({ name: 'Carved block', type: 'path', soft: false, pts: rrect(-w / 2, y - h, w / 2, y, 2.5), ramp: STONE, tone: 1.3 + (i % 2) * 0.15, shade: 0.6, rim: 0.45, texture: 'speckle', seed: r.int(1, 99), cast: i ? 0.4 : 0 });
    const motif = r.pick(['zig', 'diamonds', 'band']);
    if (motif === 'band') add({ name: 'Inlay band', type: 'path', soft: false, pts: rect(-w, y - h * 0.62, w, y - h * 0.38), ramp: inlays[(i + r.int(0, 3)) % 4], tone: 1.2, outline: false, clip: b.id });
    else if (motif === 'zig') {
      const z = [];
      for (let k = 0; k <= 8; k++) z.push([-w / 2 + 2 + (k / 8) * (w - 4), y - h / 2 + (k % 2 ? -2.4 : 2.4)]);
      add({ name: 'Carved zigzag', type: 'line', soft: false, pts: z, ramp: inlays[(i + 1) % 4], tone: 1.3, w: 1.6, clip: b.id });
    } else for (const k of [-1, 0, 1]) add({ name: 'Inlay diamond', type: 'path', soft: false, pts: [[k * 6.5, y - h / 2 - 3], [k * 6.5 - 2.6, y - h / 2], [k * 6.5, y - h / 2 + 3], [k * 6.5 + 2.6, y - h / 2]], ramp: inlays[(i + 2 + Math.abs(k)) % 4], tone: 1.2, outline: false, clip: b.id });
    y -= h - 0.5;
  }
  const cy = y - 11;
  for (let i = 0; i < 8; i++) {
    const a = i * 45 - 90;
    add({ name: 'Ray', type: 'path', pts: [[Math.cos((a - 12) * DEG) * 8, cy + Math.sin((a - 12) * DEG) * 8], [Math.cos(a * DEG) * 15, cy + Math.sin(a * DEG) * 15], [Math.cos((a + 12) * DEG) * 8, cy + Math.sin((a + 12) * DEG) * 8]], ramp: 'brass', tone: 1.1, shade: 0.5, rim: 0.45 });
  }
  const sun = add({ name: 'Sun disc', type: 'ellipse', e: { cx: 0, cy, rx: 9.5, ry: 9.5 }, ramp: 'brass', tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.45, cast: 0.4 });
  add({ name: 'Carved ring', type: 'line', pts: arc(0, cy, 6.2, 6.2, 0, 360, 20), ramp: 'brass', tone: 2, w: 1, clip: sun.id });
  drift(add, r, 0, 34, 4);
  return { contact: { w: 30, a: 0.32 }, hint: 'a carved stone totem crowned with a brass sun' };
}, { main: STONE, accent: 'brass' });

const obelisk = F('obelisk', 'Obelisk', 'Statues and totems', ['statue', 'stone', 'tall'], ({ r, add }) => {
  const H = r.range(64, 80);
  const W = r.range(15, 18);
  add({ name: 'Plinth', type: 'path', soft: false, pts: rrect(-W / 2 - 7, -8, W / 2 + 7, 0, 1.5), ramp: STONE, tone: 1.2, shade: 0.55, rim: 0.45, texture: 'blocks', seed: r.int(1, 99) });
  const sh = add({ name: 'Shaft', type: 'path', soft: false, pts: [[-W / 2, -8], [-W * 0.36, -H + 8], [W * 0.36, -H + 8], [W / 2, -8]], ramp: r.pick([STONE, SAND]), tone: 1.6, shade: 0.65, rim: 0.45, texture: 'speckle', seed: r.int(1, 99) });
  const glyphs = [
    (y) => ({ type: 'ellipse', e: { cx: 0, cy: y, rx: 2.6, ry: 2.6 } }),
    (y) => ({ type: 'path', pts: [[0, y - 3.4], [-3, y + 2.4], [3, y + 2.4]], soft: false }),
    (y) => ({ type: 'path', pts: crescentPts(0, y, 3) }),
    (y) => ({ type: 'path', soft: false, pts: starPts(0, y, 3.4) }),
    (y) => ({ type: 'line', pts: [[-3, y + 2], [0, y - 2], [3, y + 2]], w: 1.3 }),
  ];
  for (let i = 0; i < 5; i++) add({ name: 'Carved sign', ...r.pick(glyphs)(-16 - i * ((H - 30) / 5)), ramp: CLAY, tone: 2.2, outline: false, clip: sh.id });
  add({ name: 'Lit edge', type: 'line', pts: [[-W / 2 + 1.5, -9], [-W * 0.36 + 1.4, -H + 9]], color: 'rgba(255,246,226,0.35)', w: 1.6, clip: sh.id });
  add({ name: 'Gold cap', type: 'path', soft: false, pts: [[-W * 0.38, -H + 8.5], [0, -H - 3], [W * 0.38, -H + 8.5]], ramp: 'brass', tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.5, cast: 0.4 });
  drift(add, r, r.range(-4, 4), 38, 4.5);
  return { contact: { w: W + 16, a: 0.32 }, hint: 'a tall carved obelisk with a gold cap' };
}, { main: STONE, accent: 'brass' });

// ---------- fences, walls and walkways ----------
const ranchFence = F('ranch_fence', 'Ranch fence', 'Fences', ['fence', 'wood', 'old west'], ({ r, add }) => {
  const n = r.pick([3, 3, 4]);
  const gap = r.range(26, 32);
  const W = gap * (n - 1);
  const posts = Array.from({ length: n }, (_, i) => -W / 2 + i * gap + r.range(-2, 2));
  const broken = r.int(0, n - 2);
  for (let k = 0; k < 2; k++) {
    const y = -12 - k * 11;
    for (let i = 0; i < n - 1; i++) {
      if (k === 1 && i === broken) {
        add({ name: 'Fallen rail', type: 'path', soft: false, pts: turn(rect(posts[i] + 2, y - 2, posts[i + 1] + 3, y + 1.6), 20, posts[i] + 2, y), ramp: WOOD, tone: 1.4, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
        continue;
      }
      add({ name: 'Rail', type: 'path', pts: [[posts[i] - 2, y - 1.8], [(posts[i] + posts[i + 1]) / 2, y - 2.4 + r.range(-0.6, 0.6)], [posts[i + 1] + 2, y - 1.6], [posts[i + 1] + 2, y + 1.6], [(posts[i] + posts[i + 1]) / 2, y + 1.2], [posts[i] - 2, y + 1.8]], sharp: [0, 2, 3, 5], ramp: WOOD, tone: 1.25 + k * 0.1, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
    }
  }
  for (const x of posts) {
    post(add, r, { x, h: r.range(30, 34), w: 4.6, ramp: WOOD, tone: 1.45, cap: r.chance(0.5) });
    tuft(add, r, { x: x + r.range(-3, 3), h: 8, n: 4, ramp: 'sage', tone: 1.5, spread: 40, w: 1.2 });
  }
  return { contact: { w: W + 10, a: 0.25 }, hint: 'a weathered split-rail fence, one rail fallen' };
}, { main: WOOD, accent: SAND });

const adobeWall = F('adobe_wall', 'Adobe wall', 'Fences', ['wall', 'adobe', 'clay'], ({ r, add, night }) => {
  const W = r.range(62, 78);
  const H = r.range(28, 34);
  const pts = [[-W / 2, 0], [-W / 2 - 1, -H * 0.7], [-W / 2 + 3, -H], [W * 0.1, -H - 2], [W / 2 - 3, -H + 1], [W / 2 + 1, -H * 0.65], [W / 2, 0]];
  const wall = add({ name: 'Wall', type: 'path', pts, sharp: [0, 6], ramp: SAND, tone: 1.75, shade: 0.6, rim: 0.5, texture: 'speckle', seed: r.int(1, 99) });
  const px = r.range(-W * 0.3, -W * 0.1);
  add({ name: 'Bare bricks', type: 'path', pts: lumpPts(r, px, -H * 0.45, 9, 6.5, 0.18, 10), ramp: CLAY, tone: 1.6, shade: 0.4, outline: false, clip: wall.id, texture: 'bricks', seed: r.int(1, 99), edge: 0.4 });
  add({ name: 'Crack', type: 'line', pts: [[W * 0.32, -H + 2], [W * 0.3, -H * 0.7], [W * 0.34, -H * 0.5]], ramp: SAND, tone: 3, w: 0.9, taper: true, clip: wall.id });
  const nx = W * 0.15;
  add({ name: 'Niche', type: 'path', pts: [[nx - 5, -8], [nx - 5, -17], [nx, -22], [nx + 5, -17], [nx + 5, -8]], sharp: [0, 4], ...(night ? { color: '#ffd89a', flat: true } : { ramp: SAND, tone: 2.6, shade: 0.3 }), outline: false, clip: wall.id });
  add({ name: 'Candle', type: 'path', soft: false, pts: rect(nx - 1.4, -13.5, nx + 1.4, -8.4), ramp: 'wax', tone: 0.6, shade: 0.4, rim: 0.4 });
  const fl = add({ name: 'Candle flame', type: 'path', pts: [[nx, -17.6], [nx - 1.2, -15.2], [nx, -13.8], [nx + 1.2, -15.2]], color: night ? '#fff4c8' : '#ffd88a', flat: true, outline: false });
  add({ name: 'Cap', type: 'path', pts: [[-W / 2 - 1, -H * 0.68], [-W / 2 + 3, -H - 1], [W * 0.1, -H - 3], [W / 2 - 3, -H], [W / 2 + 1.5, -H * 0.64], [W / 2 - 2, -H * 0.58], [W * 0.1, -H + 2.5], [-W / 2 + 2, -H * 0.62]], ramp: SAND, tone: 1.1, shade: 0.4, rim: 0.55, cast: 0.4 });
  const pot1 = pot(add, r, { x: -W * 0.3, y: -H - 1, h: 11, w: 0.9, kind: 'round', ramp: CLAY, tone: 1.4 });
  add({ name: 'Cactus in the pot', type: 'path', pts: lumpPts(r, -W * 0.3, pot1.top - 4, 3.8, 5, 0.05, 10, pot1.top + 1), ramp: CACT, tone: 1.3, shade: 0.6, rim: 0.5 });
  drift(add, r, W * 0.3, 26, 3.5);
  return { glow: [glowAt(nx, -14, night ? 40 : 18, '#ffc878', night ? 0.4 : 0.16, 0.2)], moves: { kind: 'flicker', parts: [fl.id], amount: 0.2 }, contact: { w: W + 4, a: 0.3 }, hint: 'a low adobe wall, a candle in its niche' };
}, { times: ['night'], main: SAND, accent: CLAY });

const boardwalk = F('boardwalk', 'Boardwalk', 'Bridges', ['walkway', 'wood', 'platform', 'bridge'], ({ r, add }) => {
  const W = r.range(84, 104);
  const y = -14;
  for (const x of [-W / 2 + 6, -W / 6, W / 6, W / 2 - 6]) add({ name: 'Stilt', type: 'path', soft: false, pts: rect(x - 2, y + 2, x + 2, 1), ramp: WOOD, tone: 1.9, shade: 0.5, rim: 0.3, texture: 'grain', seed: r.int(1, 99) });
  const deck = add({ name: 'Deck', type: 'path', soft: false, pts: rect(-W / 2, y - 4, W / 2, y + 2), ramp: WOOD, tone: 1.2, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
  for (let x = -W / 2 + 8; x < W / 2; x += 8 + r.range(-0.6, 0.6)) add({ name: 'Plank seam', type: 'line', pts: [[x, y - 4], [x, y + 2]], ramp: WOOD, tone: 2.6, w: 0.8, clip: deck.id });
  const railPosts = [-W / 2 + 3, 0, W / 2 - 3];
  for (const x of railPosts) post(add, r, { x, y: y - 3, h: 16, w: 3, ramp: WOOD, tone: 1.4, name: 'Rail post' });
  const rope = [];
  for (let i = 0; i < 2; i++) rope.push(add({ name: 'Rope rail', type: 'line', pts: sagLine([railPosts[i], y - 16], [railPosts[i + 1], y - 16], 4, 8), ramp: 'paper', tone: 2, w: 1.3 }).id);
  for (const x of [-W * 0.3, W * 0.36]) drift(add, r, x, 26, 6);
  return { contact: { w: W, a: 0.2 }, moves: { kind: 'rope', parts: rope, sag: 4 }, hint: 'a plank walkway over the sand, a rope rail sagging between its posts' };
}, { main: WOOD, accent: 'paper' });

const mailbox = F('mailbox', 'Mailbox', 'Signs', ['mailbox', 'road', 'modern'], ({ r, add }) => {
  const col = r.pick([ROSE, CLOTH, 'slate', 'butter']);
  post(add, r, { h: 30, w: 4, ramp: WOOD, tone: 1.45, cap: false });
  const box = add({ name: 'Mailbox', type: 'path', pts: [[-12, -29], [-12, -38], [-9, -42.5], [9, -42.5], [12, -38], [12, -29]], sharp: [0, 5], ramp: col, tone: 1.1, shade: 0.6, rim: 0.5, gloss: 0.35 });
  add({ name: 'Door', type: 'path', pts: [[-12, -29.5], [-12, -38], [-10.5, -41.5], [-9, -42], [-9, -29.5]], sharp: [0, 4], ramp: col, tone: 1.6, shade: 0.4, outline: false, clip: box.id });
  add({ name: 'Painted letter', type: 'path', soft: false, pts: rect(-3, -38, 5, -33), ramp: 'cream', tone: 0.6, outline: false, clip: box.id });
  add({ name: 'Letter fold', type: 'line', soft: false, pts: [[-3, -38], [1, -35], [5, -38]], ramp: 'cream', tone: 1.8, w: 0.7, clip: box.id });
  const flagPole = add({ name: 'Flag arm', type: 'path', soft: false, pts: rect(11.5, -46, 13.5, -33), ramp: ROSE, tone: 1.3, shade: 0.4, rim: 0.4 });
  const flagBoard = add({ name: 'Flag', type: 'path', soft: false, pts: rect(13.5, -46, 18, -42), ramp: ROSE, tone: 1.1, shade: 0.4, rim: 0.45, cast: 0.3 });
  const c = add({ name: 'Cactus', type: 'path', pts: tube([[-14, 0], [-14, -18]], 3.4, 3.2, { round0: false }), ramp: CACT, tone: 1.3, shade: 0.6, rim: 0.5 });
  add({ name: 'Rib', type: 'line', pts: [[-14, -1], [-14, -19]], ramp: CACT, tone: 2.5, w: 0.8, clip: c.id });
  drift(add, r, -4, 26, 3);
  return { moves: { kind: 'hinge', parts: [flagPole.id, flagBoard.id], pivot: [12.5, -33], open: [0, 90] }, contact: { w: 28, a: 0.28 }, hint: 'a mailbox on a post, its flag goes up when there is mail' };
}, { main: ROSE, accent: WOOD });

export const FAMILIES = [saguaro, barrelCactus, pricklyPear, agave, yucca, tumbleweed, dryGrass, boulder, hoodoo, archRock, dune, ruin, tent, stall, signpost, motelSign, roadSign, gasPump, trailer, dish, ufo, filmSet, windPump, waterTower, wagon, well, lanterns, brazier, pots, waterBarrel, crates, sacks, totem, obelisk, ranchFence, adobeWall, boardwalk, mailbox];

// ---------- backgrounds ----------
// The desert's sky by hour: [stop, colour] from the top of the sky to the horizon.
export const SKY_HOURS = {
  dawn: [[0, '#7a7cc0'], [0.5, '#e6a2b4'], [0.82, '#ffcfa6'], [1, '#ffe6c0']],
  day: [[0, '#4fa0e4'], [0.55, '#92cdf0'], [0.85, '#d4ecf2'], [1, '#fff0d2']],
  golden: [[0, '#5a8ed4'], [0.5, '#e8c08c'], [0.85, '#ffb868'], [1, '#ffd890']],
  dusk: [[0, '#38357a'], [0.45, '#a8669a'], [0.8, '#ff8e6a'], [1, '#ffb27a']],
  night: [[0, '#121a3c'], [0.6, '#283068'], [1, '#4c4686']],
};
const LIGHTS = {
  dawn: { tint: '#ff9a9a', a: 0.12, sun: { x: 0.18, y: 0.56, r: 14, c: '#ffe0b8' } },
  day: { sun: { x: 0.74, y: 0.15, r: 12, c: '#fffbe6' } },
  golden: { tint: '#ffa048', a: 0.16, sun: { x: 0.84, y: 0.44, r: 16, c: '#ffe0a0' } },
  dusk: { tint: '#7a4a8e', a: 0.26, sun: { x: 0.88, y: 0.6, r: 18, c: '#ffb088' } },
  night: { tint: '#202a5e', a: 0.52, moon: { x: 0.22, y: 0.17, r: 9, c: '#f4f0ff' } },
};
// A saguaro's silhouette for the far and middle layers (flat, a trunk and its arms).
function cactusSil(add, x, y, h, tone, ramp = CACT) {
  const R = h * 0.09;
  add({ name: 'Saguaro', type: 'path', pts: tube([[x, y + 2], [x, y - h + R]], R, R * 0.92, { round0: false }), ramp, tone, flat: true, outline: false });
  for (const [side, at, up] of [[-1, 0.42, 0.26], [1, 0.58, 0.2]]) {
    const y0 = y - h * at;
    add({ name: 'Saguaro arm', type: 'path', pts: tube(smoothLine([[x, y0], [x + side * h * 0.16, y0 + 1], [x + side * h * 0.2, y0 - h * up]], 3), R * 0.7, R * 0.66), ramp, tone, flat: true, outline: false });
  }
}
// A few spring blooms along a layer's top (small soft flowers in clumps, well apart).
function blooms(layer, seed, w, n, tone = 1) {
  const out = [];
  const { add } = { add: (s) => (out.push({ id: `b${out.length + 1}`, ...s }), out[out.length - 1]) };
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.1, 0.9)) / n) * w;
    const y = layer.top(x) + r.range(3, 10);
    const ramp = r.pick([ROSE, 'butter', 'lavender', 'coral']);
    for (let k = 0; k < 3; k++) {
      const fx = x + (k - 1) * r.range(3.5, 5);
      const fy = y + (k % 2) * 1.4;
      out.push({ id: `b${out.length + 1}`, name: 'Bloom', type: 'path', soft: false, pts: sparklePtsRound(fx, fy, 2.2), ramp, tone, flat: true, outline: false });
    }
  }
  void add;
  return out;
}
// (a five-lobed soft flower outline, flat)
function sparklePtsRound(x, y, R) {
  const pts = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const k = 0.7 + 0.3 * Math.cos(a * 5);
    pts.push([x + Math.cos(a) * R * k, y + Math.sin(a) * R * k]);
  }
  return pts;
}
// Snow caps for a far layer's tops in winter (where the top rises above `above`).
function snowTops(layer, w, above, ramp = 'cream') {
  const out = [];
  let run = [];
  const flush = () => {
    if (run.length > 3) {
      const top = run.map(([x, y]) => [x, y - 0.6]);
      const bot = run.map(([x, y], i) => [x, y + 3 + 2.4 * Math.sin((i / (run.length - 1)) * Math.PI) + (i % 3 === 1 ? 1.6 : 0)]).reverse();
      out.push({ id: `w${out.length + 1}`, name: 'Snow', type: 'path', soft: false, pts: [...top, ...bot], ramp, tone: 0.3, flat: true, outline: false });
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

const dunesBg = bgFamily(THEME, 'dunes', 'Wide dunes', (s, seed) => {
  const W = VIEW.w;
  const far = mesaLayer(s + 1, W, { n: 2, h: 34, ramp: STONE, tone: 1, dark: 1.6, bands: 2, flatland: 5, edge: 2 });
  const farD = duneLayer(s + 2, W, { n: 3, amp: 30, ramp: SAND, lit: 1.05, dark: 1.9, ripples: 1, edge: 2.4 });
  const mid = duneLayer(s + 3, W, { n: 4, amp: 24, ramp: SAND, lit: 1.25, dark: 2.3, ripples: 2 });
  alongTop(mid, s + 4, W, { n: 3, gap: 110, draw: (add, x, y, r) => cactusSil(add, x, y + 3, r.range(22, 30), 2.3) });
  const near = duneLayer(s + 5, W, { n: 5, amp: 14, ramp: SAND, lit: 1.45, dark: 2.45, ripples: 3, wave: 3 });
  alongTop(near, s + 6, W, { n: 5, gap: 70, draw: (add, x, y, r) => tuft(add, r, { x, y: y + 4, h: r.range(8, 12), n: 5, ramp: 'sage', tone: 1.5, spread: 40, w: 1.3 }) });
  const fg = layerBench();
  fg.add({ name: 'Dune lip', type: 'path', pts: [[-40, 2], [-40, -34], [20, -40], [70, -24], [110, -6], [130, 2]], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  cactusSil(fg.add, 40, -36, 54, 2.9, DEEP);
  fg.add({ name: 'Dune lip', type: 'path', pts: [[400, 2], [440, -14], [500, -22], [520, -22], [520, 2]], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'dunes', name: 'Wide dunes', seed, tags: ['dunes', 'open', 'sunny'], hint: 'rolling golden dunes to the far mesas, heat shimmer between',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Wisps of cloud', depth: 0.02, scroll: 0.1, y: 150, w: W, shapes: cloudBand(s + 8, W, { n: 2, y: -100, scale: 0.8, flat: 0.3, alpha: 0.75 }) },
      { id: 'far', name: 'Far mesas', depth: 0.15, scroll: 0.2, y: 172, w: W, haze: 0.55, shapes: far.shapes },
      { id: 'far_dunes', name: 'Far dunes', depth: 0.4, scroll: 0.4, y: 198, w: W, haze: 0.3, shapes: farD.shapes },
      { id: 'mid', name: 'Dunes and saguaros', depth: 0.65, scroll: 0.6, y: 226, w: W, haze: 0.12, shapes: mid.shapes },
      { id: 'near', name: 'Near dunes', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far', 'far_dunes'], colour: '#fff2dc', alpha: 0.5, y: 176, h: 22, kind: 'shimmer' }],
    foreground: [{ id: 'lip', name: 'Dune lip', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { spring: { layers: { near: blooms(near, s + 9, W, 6), mid: blooms(mid, s + 10, W, 4, 1.4) } }, winter: { layers: { far: snowTops(far, W, -22) } } },
  });
});

const mesasBg = bgFamily(THEME, 'mesas', 'Mesa country', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 4, h: 60, ramp: DEEP, tone: 0.7, dark: 1.2, round: 0.5, edge: 1.6 });
  const mesas = mesaLayer(s + 2, W, { n: 3, h: 74, ramp: CLAY, cap: STONE, tone: 1.35, dark: 2.25, bands: 3, flatland: 3 });
  const hood = hillLayer(s + 3, W, { amp: 10, ramp: STONE, tone: 1.5, dark: 2.2, waves: [2, 3] });
  alongTop(hood, s + 4, W, {
    n: 4, gap: 90, draw: (add, x, y, r) => {
      const kind = r.pick(['spire', 'mushroom', 'arch']);
      if (kind === 'arch') {
        add({ name: 'Arch', type: 'path', soft: false, pts: [[x - 30, y + 4], [x - 31, y - 22], [x - 18, y - 36], [x + 16, y - 38], [x + 30, y - 24], [x + 30, y + 4], [x + 20, y + 4], [x + 19, y - 18], [x + 8, y - 26], [x - 10, y - 25], [x - 20, y - 16], [x - 20, y + 4]], ramp: CLAY, tone: 1.9, flat: true, outline: false });
        add({ name: 'Arch shade', type: 'path', soft: false, pts: [[x + 18, y - 37], [x + 30, y - 24], [x + 30, y + 4], [x + 20, y + 4], [x + 19, y - 18], [x + 12, y - 25]], ramp: CLAY, tone: 2.6, flat: true, outline: false });
      } else if (kind === 'spire') {
        const h = r.range(34, 48);
        add({ name: 'Spire', type: 'path', pts: [[x - 9, y + 4], [x - 6, y - h * 0.5], [x - 3, y - h], [x + 3, y - h], [x + 5, y - h * 0.5], [x + 9, y + 4]], ramp: CLAY, tone: 1.9, flat: true, outline: false });
        add({ name: 'Spire shade', type: 'path', pts: [[x + 1, y - h], [x + 3, y - h], [x + 5, y - h * 0.5], [x + 9, y + 4], [x + 2, y + 4]], ramp: CLAY, tone: 2.6, flat: true, outline: false });
      } else {
        const h = r.range(28, 40);
        add({ name: 'Hoodoo neck', type: 'path', pts: [[x - 7, y + 4], [x - 4, y - h * 0.6], [x - 3, y - h], [x + 3, y - h], [x + 4, y - h * 0.6], [x + 7, y + 4]], ramp: STONE, tone: 1.9, flat: true, outline: false });
        add({ name: 'Hoodoo cap', type: 'ellipse', e: { cx: x, cy: y - h - 3, rx: 12, ry: 5 }, ramp: CLAY, tone: 2.3, flat: true, outline: false });
      }
    },
  });
  const near = hillLayer(s + 5, W, { amp: 8, ramp: SAND, tone: 1.6, dark: 2.3, waves: [2, 3, 5] });
  alongTop(near, s + 6, W, { n: 4, gap: 90, draw: (add, x, y, r) => rock(add, r, { x, y: y + 6, w: r.range(18, 26), h: r.range(10, 14), ramp: STONE, tone: 1.6, texture: 'stripes', cracks: 0, top: true }) });
  alongTop(near, s + 7, W, { n: 5, gap: 60, draw: (add, x, y, r) => tuft(add, r, { x, y: y + 5, h: r.range(7, 10), n: 5, ramp: 'sage', tone: 1.8, spread: 40, w: 1.3 }) });
  const fg = layerBench();
  fg.add({ name: 'Rock', type: 'path', pts: [[-30, 2], [-30, -70], [-6, -78], [18, -62], [30, -30], [46, -12], [60, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  fg.add({ name: 'Rock', type: 'path', pts: [[430, 2], [446, -26], [470, -44], [500, -50], [510, 2]], ramp: DEEP, tone: 2.7, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'mesas', name: 'Mesa country', seed, tags: ['mesas', 'rocks', 'tall'], hint: 'banded mesas and wind-carved spires under far blue mountains',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 150, w: W, shapes: cloudBand(s + 9, W, { n: 3, y: -96, scale: 0.9, flat: 0.45, alpha: 0.85 }) },
      { id: 'far', name: 'Far mountains', depth: 0.12, scroll: 0.2, y: 160, w: W, haze: 0.6, shapes: far.shapes },
      { id: 'mesas', name: 'Mesas', depth: 0.35, scroll: 0.35, y: 196, w: W, haze: 0.3, shapes: mesas.shapes },
      { id: 'spires', name: 'Spires and arches', depth: 0.6, scroll: 0.6, y: 228, w: W, haze: 0.14, shapes: hood.shapes },
      { id: 'near', name: 'Rocky ground', depth: 0.85, scroll: 0.85, y: 256, w: W, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['mesas', 'spires'], colour: '#ffe2c4', alpha: 0.35, y: 200, h: 18, kind: 'dust' }],
    foreground: [{ id: 'rocks', name: 'Framing rocks', scroll: 1.35, y: 270, w: W, shapes: fg.shapes }],
    lights: LIGHTS,
    seasons: { spring: { layers: { near: blooms(near, s + 10, W, 6) } }, winter: { layers: { far: snowTops(far, W, -34) } } },
  });
});

const roadBg = bgFamily(THEME, 'roadside', 'Roadside', (s, seed) => {
  const W = VIEW.w;
  const far = mountainLayer(s + 1, W, { peaks: 5, h: 46, ramp: DEEP, tone: 0.75, dark: 1.2, round: 0.6, edge: 1.6 });
  const plain = hillLayer(s + 2, W, { amp: 4, ramp: SAND, tone: 1.4, dark: 1.9, waves: [2, 3] });
  const pr = seeded(s + 3);
  const towerX = pr.range(60, 160);
  const tx = towerX;
  const ty = plain.top(tx);
  plain.add({ name: 'Far water tower legs', type: 'path', soft: false, pts: [[tx - 8, ty + 2], [tx - 5, ty - 22], [tx + 5, ty - 22], [tx + 8, ty + 2]], ramp: STONE, tone: 2.1, flat: true, outline: false });
  plain.add({ name: 'Far water tower', type: 'path', pts: rrect(tx - 9, ty - 36, tx + 9, ty - 21, 3), soft: false, ramp: STONE, tone: 2.1, flat: true, outline: false });
  plain.add({ name: 'Far roof', type: 'path', soft: false, pts: [[tx - 11, ty - 35], [tx, ty - 43], [tx + 11, ty - 35]], ramp: STONE, tone: 2.1, flat: true, outline: false });
  const bx = towerX + pr.range(150, 230);
  const by = plain.top(bx);
  plain.add({ name: 'Far billboard legs', type: 'path', soft: false, pts: [[bx - 12, by + 2], [bx - 12, by - 14], [bx - 9, by - 14], [bx - 9, by + 2]], ramp: STONE, tone: 2.1, flat: true, outline: false });
  plain.add({ name: 'Far billboard legs', type: 'path', soft: false, pts: [[bx + 9, by + 2], [bx + 9, by - 14], [bx + 12, by - 14], [bx + 12, by + 2]], ramp: STONE, tone: 2.1, flat: true, outline: false });
  plain.add({ name: 'Far billboard', type: 'path', soft: false, pts: rect(bx - 22, by - 34, bx + 22, by - 14), ramp: STONE, tone: 2.1, flat: true, outline: false });
  const poles = layerBench();
  const groundTop = (x) => -2 * Math.sin((2 * Math.PI * 2 * x) / W);
  bodyUnder(poles.add, lineOf(groundTop, W, 8), W, 160, { name: 'Flat ground', ramp: SAND, tone: 1.55 });
  const n = 4;
  const tops = [];
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * W;
    const y = groundTop(x);
    poles.add({ name: 'Telephone pole', type: 'path', soft: false, pts: rect(x - 1.6, y - 46, x + 1.6, y + 2), ramp: WOOD, tone: 2.2, flat: true, outline: false });
    poles.add({ name: 'Crossbar', type: 'path', soft: false, pts: rect(x - 9, y - 42, x + 9, y - 39.6), ramp: WOOD, tone: 2.2, flat: true, outline: false });
    tops.push([x, y - 41]);
  }
  for (let i = 0; i < n; i++) {
    const [x0, y0] = tops[i];
    const [x1, y1] = i === n - 1 ? [tops[0][0] + W, tops[0][1]] : tops[i + 1];
    for (const dx of [-7, 7]) poles.add({ name: 'Wire', type: 'line', pts: sagLine([x0 + dx, y0], [x1 + dx, y1], 7, 10), ramp: DEEP, tone: 2.2, w: 0.7, alpha: 0.8 });
  }
  const mx = pr.range(300, 420);
  const msy = groundTop(mx);
  poles.add({ name: 'Motel sign far', type: 'path', soft: false, pts: rect(mx - 1.4, msy - 30, mx + 1.4, msy + 2), ramp: 'iron', tone: 2.3, flat: true, outline: false });
  poles.add({ name: 'Motel board far', type: 'path', soft: false, pts: rrect(mx - 12, msy - 46, mx + 10, msy - 30, 3), ramp: CLOTH, tone: 2, flat: true, outline: false });
  poles.add({ name: 'Motel arrow far', type: 'path', soft: false, pts: arrowPts([mx - 2, msy - 30], [mx - 12, msy - 22], 3.4, 5, 8), ramp: ROSE, tone: 1.8, flat: true, outline: false });
  const road = layerBench();
  const rTop = (x) => -3 + 1.5 * Math.sin((2 * Math.PI * 3 * x) / W);
  bodyUnder(road.add, lineOf(rTop, W, 8), W, 160, { name: 'Roadside sand', ramp: SAND, tone: 1.7 });
  road.add({ name: 'Road', type: 'path', soft: false, pts: [[0, 6], [W, 6], [W, 22], [0, 22]], ramp: 'iron', tone: 2.1, flat: true, outline: false });
  road.add({ name: 'Road edge', type: 'path', soft: false, pts: [[0, 6], [W, 6], [W, 8], [0, 8]], ramp: 'cream', tone: 1.2, flat: true, outline: false });
  for (let x = 6; x < W; x += 40) road.add({ name: 'Road dash', type: 'path', soft: false, pts: rect(x, 13.2, x + 18, 15.2), ramp: 'butter', tone: 0.9, flat: true, outline: false });
  for (let i = 0; i < 6; i++) {
    const x = (i / 6) * W + 20;
    road.add({ name: 'Fence post', type: 'path', soft: false, pts: rect(x - 1.6, rTop(x) - 17, x + 1.6, rTop(x) + 1), ramp: WOOD, tone: 1.9, flat: true, outline: false });
    road.add({ name: 'Fence rail', type: 'path', soft: false, pts: rect(x, rTop(x) - 14, x + W / 6, rTop(x) - 12), ramp: WOOD, tone: 1.7, flat: true, outline: false });
  }
  alongTop({ add: road.add, top: rTop }, s + 5, W, { n: 3, gap: 120, draw: (add, x, y, r) => cactusSil(add, x, y + 1, r.range(24, 32), 1.9) });
  const fg = layerBench();
  fg.add({ name: 'Sand lip', type: 'path', pts: [[-30, 2], [-30, -26], [30, -30], [80, -14], [110, 2]], ramp: DEEP, tone: 2.6, flat: true, outline: false });
  fg.add({ name: 'Signpost', type: 'path', soft: false, pts: rect(452, -72, 456, 2), ramp: DEEP, tone: 2.8, flat: true, outline: false });
  fg.add({ name: 'Sign arrow', type: 'path', soft: false, pts: arrowPts([456, -64], [496, -64], 10, 8, 14), ramp: DEEP, tone: 2.8, flat: true, outline: false });
  fg.add({ name: 'Sign arrow', type: 'path', soft: false, pts: arrowPts([452, -48], [420, -50], 9, 8, 13), ramp: DEEP, tone: 2.8, flat: true, outline: false });
  return bgSet({
    theme: THEME, id: 'roadside', name: 'Roadside', seed, tags: ['road', 'modern', 'retro'], hint: 'a long desert road, telephone poles and a far motel sign glowing at night',
    sky: SKY_HOURS,
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.02, scroll: 0.1, y: 150, w: W, shapes: cloudBand(s + 7, W, { n: 3, y: -94, scale: 1, flat: 0.5 }) },
      { id: 'far', name: 'Far mountains', depth: 0.12, scroll: 0.2, y: 168, w: W, haze: 0.6, shapes: far.shapes },
      { id: 'plain', name: 'The plain', depth: 0.35, scroll: 0.35, y: 192, w: W, haze: 0.32, shapes: plain.shapes },
      { id: 'poles', name: 'Telephone poles', depth: 0.6, scroll: 0.6, y: 214, w: W, haze: 0.12, shapes: poles.shapes },
      { id: 'road', name: 'The road', depth: 0.85, scroll: 0.85, y: 244, w: W, haze: 0, shapes: road.shapes },
    ],
    fog: [{ between: ['plain', 'poles'], colour: '#fff0dc', alpha: 0.4, y: 196, h: 14, kind: 'shimmer' }],
    foreground: [{ id: 'roadsign', name: 'Signpost and sand', scroll: 1.3, y: 270, w: W, shapes: fg.shapes }],
    lights: { ...LIGHTS, night: { ...LIGHTS.night, lamps: [{ layer: 'poles', x: mx, y: msy - 38, r: 40, c: '#ff9ad0', k: 0.55 }, { layer: 'road', x: 240, y: 10, r: 120, c: '#ffd890', k: 0.12 }] } },
    seasons: { spring: { layers: { road: blooms({ top: rTop }, s + 8, W, 5) } }, winter: { layers: { far: snowTops(far, W, -26) } } },
  });
});
export const BACKGROUNDS = [dunesBg, mesasBg, roadBg];

// ---------- effects ----------
const FX = (id, name, o) => fxOf(THEME, id, name, o);
export const EFFECTS = [
  FX('sand_drift', 'Sand drift', {
    cat: 'ambient', element: 'earth', size: 'big', loop: true, dur: 2.4, tags: ['weather', 'sand', 'wind'],
    layers: [
      { name: 'Wind streak', kind: 'smear', t0: 0, t1: 1.3, x: -10, y: -16, s0: 60, s1: 70, a0: 0.5, a1: 0, from: -100, to: -60, thick: 2.2, color: '#f6e2b8', core: '#fffaf0', ease: 'smooth' },
      { name: 'Drifting sand', kind: 'motes', t0: 0, t1: 2.4, x: -30, y: -6, n: 18, s0: 3.4, s1: 2.4, a0: 1, a1: 0, spread0: 6, spread1: 80, squash: 0.18, sway: 12, swayHz: 0.8, rise: 4, seed: 11, color: '#f2d0a0', core: '#fff6e0', ease: 'linear' },
      { name: 'Wind streak, later', kind: 'smear', t0: 1, t1: 2.4, x: 14, y: -26, s0: 54, s1: 64, a0: 0.42, a1: 0, from: -95, to: -62, thick: 2, color: '#f6e2b8', core: '#fffaf0', ease: 'smooth' },
      { name: 'Drifting sand (far)', kind: 'motes', t0: 0.6, t1: 2.4, x: 20, y: -16, n: 12, s0: 2.6, s1: 1.8, a0: 0.8, a1: 0, spread0: 6, spread1: 70, squash: 0.16, sway: 14, swayHz: 0.6, rise: 2, seed: 23, color: '#eedcaf', core: '#fffaf0', ease: 'linear' },
      { name: 'Sand haze', kind: 'glow', t0: 0, t1: 2.4, y: -4, s0: 30, s1: 80, a0: 0.35, a1: 0, squash: 0.12, color: '#f2d8a4', core: '#fff4dc', ease: 'smooth' },
    ],
  }),
  FX('heat_shimmer', 'Heat shimmer', {
    cat: 'ambient', element: 'fire', size: 'big', loop: true, dur: 3, tags: ['weather', 'heat'],
    layers: [
      { name: 'Shimmer', kind: 'motes', t0: 0, t1: 3, y: -4, n: 10, s0: 12, s1: 16, a0: 0.34, a1: 0, spread0: 10, spread1: 90, squash: 0.18, sway: 6, swayHz: 2.2, rise: 14, seed: 5, color: '#fff2d8', core: '#ffffff', ease: 'linear' },
      { name: 'Warm air', kind: 'glow', t0: 0, t1: 3, y: -10, s0: 60, s1: 90, a0: 0.26, a1: 0, squash: 0.16, color: '#ffe6b8', core: '#fff8ec', ease: 'in' },
      { name: 'Shimmer, higher', kind: 'motes', t0: 1, t1: 3, y: -14, n: 8, s0: 10, s1: 14, a0: 0.28, a1: 0, spread0: 10, spread1: 80, squash: 0.2, sway: 7, swayHz: 2.6, rise: 12, seed: 9, color: '#fff6e8', core: '#ffffff', ease: 'linear' },
    ],
  }),
  FX('dust_devil', 'Dust devil', {
    cat: 'ambient', element: 'wind', size: 'big', loop: true, dur: 2.2, tags: ['weather', 'sand', 'wind', 'whirl'],
    layers: [
      { name: 'Dust at the foot', kind: 'glow', t0: 0, t1: 2.2, y: -3, s0: 16, s1: 22, a0: 0.5, a1: 0, squash: 0.3, color: '#e8c890', core: '#fff2d8', ease: 'smooth' },
      { name: 'Funnel, low', kind: 'ring', t0: 0, t1: 1.1, y: -6, s0: 5, s1: 9, a0: 0.75, a1: 0, squash: 0.3, thick: 3.4, color: '#e8c890', core: '#fff2d8', ease: 'smooth' },
      { name: 'Funnel', kind: 'ring', t0: 0.25, t1: 1.4, y: -17, s0: 8, s1: 13, a0: 0.7, a1: 0, squash: 0.3, thick: 3.6, color: '#ecd09c', core: '#fff4dc', ease: 'smooth' },
      { name: 'Funnel, high', kind: 'ring', t0: 0.5, t1: 1.7, y: -30, s0: 11, s1: 17, a0: 0.65, a1: 0, squash: 0.3, thick: 3.8, color: '#f0d8a8', core: '#fff6e0', ease: 'smooth' },
      { name: 'Funnel, top', kind: 'ring', t0: 0.75, t1: 2.2, y: -45, s0: 14, s1: 22, a0: 0.55, a1: 0, squash: 0.3, thick: 4, color: '#f2dcb0', core: '#fff8e8', ease: 'smooth' },
      { name: 'Whirling sand', kind: 'motes', t0: 0, t1: 2.2, y: -6, n: 14, s0: 3, s1: 2.2, a0: 1, a1: 0, spread0: 4, spread1: 16, squash: 0.4, sway: 8, swayHz: 2.4, rise: 48, seed: 17, color: '#f2d0a0', core: '#fff6e0', ease: 'linear' },
    ],
  }),
  FX('sun_flare', 'Sun flare', {
    cat: 'magic', element: 'holy', size: 'big', dur: 1.05, tags: ['sun', 'cast'],
    layers: [
      { name: 'Flash', kind: 'flash', t0: 0, t1: 0.22, s0: 1, s1: 1, a0: 0.18, a1: 0, color: '#fffbe8' },
      { name: 'Sun core', kind: 'glow', t0: 0, t1: 0.5, y: -24, s0: 8, s1: 40, a0: 1, a1: 0, color: '#ffd66b', core: '#fffbe8', add: true },
      { name: 'Sun rays', kind: 'star', t0: 0, t1: 0.42, y: -24, n: 8, s0: 10, s1: 44, a0: 1, a1: 0, r0: 0, r1: 22, color: '#ffe9a8' },
      { name: 'Halo', kind: 'ring', t0: 0.05, t1: 0.7, y: -24, s0: 6, s1: 52, a0: 0.9, a1: 0, thick: 7, color: '#ffc870', core: '#fff4d0' },
      { name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 1.05, y: -24, n: 10, s0: 5, s1: 3, a0: 1, a1: 0.3, spread0: 6, spread1: 54, rise: 8, seed: 31, color: '#fff2c0', core: '#ffffff' },
    ],
  }),
  FX('sand_burst', 'Sand burst', {
    cat: 'impact', element: 'earth', size: 'hit', dur: 0.6, tags: ['sand', 'hit'],
    layers: [
      { name: 'Ground ring', kind: 'ring', t0: 0, t1: 0.45, y: -2, s0: 4, s1: 30, a0: 0.9, a1: 0, squash: 0.35, thick: 6, color: '#e8c890', core: '#fff2d8' },
      { name: 'Dust cloud', kind: 'glow', t0: 0, t1: 0.6, y: -8, s0: 8, s1: 26, a0: 0.8, a1: 0, squash: 0.55, color: '#ecd09c', core: '#fff6e4' },
      { name: 'Pebble chips', kind: 'shards', t0: 0.02, t1: 0.42, y: -6, n: 7, s0: 4, s1: 24, a0: 1, a1: 0, thick: 3, seed: 7, color: '#d8a878' },
      { name: 'Grains', kind: 'motes', t0: 0.04, t1: 0.6, y: -10, n: 10, s0: 2.8, s1: 2, a0: 1, a1: 0, spread0: 4, spread1: 30, rise: 6, fall: 18, seed: 13, color: '#f2d0a0', core: '#fff6e0' },
    ],
  }),
  FX('mirage', 'Mirage pool', {
    cat: 'ambient', element: 'water', size: 'big', loop: true, dur: 2.6, tags: ['mirage', 'shimmer', 'magic'],
    layers: [
      { name: 'Pool shine', kind: 'glow', t0: 0, t1: 2.6, y: -2, s0: 36, s1: 46, a0: 0.4, a1: 0, squash: 0.14, color: '#8ec6ee', core: '#ecf8ff', ease: 'smooth' },
      { name: 'Ripple', kind: 'ring', t0: 0, t1: 1.6, y: -2, s0: 10, s1: 44, a0: 0.5, a1: 0, squash: 0.16, thick: 4, color: '#b8e4f8', core: '#ffffff' },
      { name: 'Ripple, later', kind: 'ring', t0: 1, t1: 2.6, y: -2, s0: 10, s1: 44, a0: 0.45, a1: 0, squash: 0.16, thick: 4, color: '#b8e4f8', core: '#ffffff' },
      { name: 'Glints', kind: 'sparkles', t0: 0.3, t1: 2.6, y: -4, n: 6, s0: 2.6, s1: 1.8, a0: 0.9, a1: 0, spread0: 6, spread1: 40, squash: 0.2, seed: 41, color: '#e8f6ff', core: '#ffffff' },
    ],
  }),
];

// ---------- what's saved ----------
// [family, seed, variants]: the drafts kept as the theme's props (tools/zz-lib-dry-save.mjs).
export const PICKS = {
  props: [
    ['saguaro', 1, ['spring']], ['saguaro', 2, ['spring']], ['saguaro', 3],
    ['barrel_cactus', 1, ['spring']], ['barrel_cactus', 3, ['spring']], ['barrel_cactus', 8],
    ['prickly_pear', 1, ['spring']], ['prickly_pear', 2, ['spring']],
    ['agave', 1], ['agave', 2, ['spring']], ['yucca', 1, ['spring']], ['yucca', 3],
    ['tumbleweed', 1], ['dry_grass', 1, ['spring']],
    ['sandstone', 1], ['sandstone', 2], ['sandstone', 3], ['hoodoo', 1], ['hoodoo', 3], ['hoodoo', 4], ['rock_arch', 1],
    ['dune', 1], ['dune', 3], ['dune', 7], ['ruin_column', 1], ['ruin_column', 2], ['ruin_column', 3],
    ['tent', 1, ['night']], ['tent', 2, ['night']], ['tent', 3, ['night']],
    ['stall', 1, ['night']], ['stall', 2], ['stall', 6, ['night']],
    ['signpost', 1], ['signpost', 5], ['motel_sign', 1, ['night']], ['road_sign', 1], ['road_sign', 3], ['road_sign', 5], ['mailbox', 1],
    ['gas_pump', 1, ['night']], ['trailer', 1, ['night']], ['dish', 1, ['night']], ['saucer', 1, ['night']],
    ['film_set', 1, ['night']], ['film_set', 2, ['night']], ['film_set', 3],
    ['wind_pump', 1], ['water_tower', 1], ['wagon', 1, ['night']], ['well', 1],
    ['lantern', 1, ['night']], ['lantern', 3, ['night']], ['brazier', 1, ['night']], ['brazier', 3, ['night']],
    ['pots', 1], ['pots', 2], ['pots', 5], ['water_barrel', 1], ['crates', 1], ['sacks', 1],
    ['sun_totem', 1], ['sun_totem', 2], ['obelisk', 1], ['ranch_fence', 1], ['adobe_wall', 1, ['night']], ['boardwalk', 1],
  ],
  backgrounds: [['dunes', 1], ['mesas', 1], ['roadside', 1]],
};
