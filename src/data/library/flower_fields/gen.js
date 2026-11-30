// The flower fields' generators (docs/library.md): soft, sweet, buzzing. Its palette (the Colours tool's way, from
// its key colours: petal pink, butter yellow, soft leaf green, and the lilacs, peaches, reds and blues of a field in
// bloom), its prop families (the pack's kit in flower-field colours and styles, and its own: tulip rows, a giant
// daisy, rose and hydrangea bushes, lupins, daffodils, a wisteria, a little windmill, hive boxes, a watering can, a
// wheelbarrow of flowers, a rose trellis, a half-barrel planter, a tulip lamp, a flower stand), the saved picks,
// its backgrounds (tulip rows, lavender hills, a wildflower slope) and its effects. Seeded, never Math.random.
import { paletteOf, start, finish, tree, bush, flowers, grass, rock, log, lilies, bloom, leaf, rrect, ribbonOf, spine, lumpPts, unionPts, leafPts, oval, loop, rosette, snowOn, snowMound, footTuft, litter, hollySprig, lerp, DEG } from '../meadow/kit.js';
import { fence, gate, sign, bench, swing, crookLantern, birdhouse, arch, planter, cart, picnic, statue } from '../meadow/kitmade.js';
import { hills, mountains, treeline, grove, meadowBand, clouds, frame, skies, bgSet, glowPoints, pwave } from '../meadow/kitbg.js';
import { seeded } from '../meadow/kit.js';
import { fx, drift, loopDrift, glow, ring, bloomL, star, sparkles } from '../meadow/kitfx.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const sd = (r) => r.int(1, 99);
export const THEME = 'flower_fields';
export const PALETTE = paletteOf('flowers', {
  pink: '#f4a3c2',
  butter: '#ffe08a',
  grass: '#a8d88a',
  leaf: [118, 0.4, 0.46],
  lilac: [272, 0.5, 0.66],
  peach: [18, 0.85, 0.66],
  red: [350, 0.66, 0.54],
  sky: [208, 0.62, 0.64],
  wood: [30, 0.38, 0.56],
  stone: [20, 0.12, 0.64],
  autumn: [26, 0.82, 0.56],
  gold: [46, 0.86, 0.52],
  snow: [226, 0.26, 0.66],
  shade: [160, 0.36, 0.42],
});
export const PAL = {
  leaf: 'flowers_leaf', fresh: 'flowers_grass', deep: 'flowers_leaf', grass: 'flowers_grass', pine: 'flowers_leaf',
  autumn: 'flowers_autumn', autumn2: 'flowers_gold', wood: 'flowers_wood', cut: 'oak', stone: 'flowers_stone', moss: 'flowers_grass',
  bloom: 'flowers_pink', bloom2: 'flowers_butter', bloomLight: 'cream', fruit: 'flowers_red', berry: 'flowers_red', snow: 'flowers_snow',
  hay: 'flowers_butter', dry: 'sand', roof: 'flowers_pink', cloth: 'flowers_pink', cloth2: 'cream', cloth3: 'flowers_sky', water: 'flowers_sky',
  paint: 'cream', metal: 'iron', glass: 'flowers_butter', cap: 'flowers_pink', stem: 'cream', centre: 'flowers_butter', disc: 'flowers_wood',
  poppyMid: 'plum', puff: 'cream', lily: 'flowers_leaf', reed: 'flowers_grass', rope: 'flowers_butter', pot: 'flowers_peach', holly: 'flowers_leaf',
  frost: 'sage', twig: 'flowers_wood', tassel: 'flowers_pink', paper: 'flowers_pink', seat: 'flowers_pink',
};
const P = PAL;

// ---------- the flower fields' own families ----------
// A cup flower (a tulip): its cup of three petals, the middle one in front, lit on the left.
function tulipHead(add, x, y, w, ramp, tone = 0.7) {
  const hh = w * 1.5;
  const cup = add({ name: 'Tulip', type: 'path', pts: [[x, y + hh * 0.5], [x - w, y], [x - w * 0.95, y - hh * 0.55], [x - w * 0.45, y - hh * 0.3], [x, y - hh * 0.72], [x + w * 0.45, y - hh * 0.3], [x + w * 0.95, y - hh * 0.55], [x + w, y]], sharp: [2, 4, 6], ramp, tone, shade: 0.6, rim: 0.5, gloss: 0.35, cast: 0.35 });
  add({ name: 'Middle petal', type: 'path', pts: [[x - w * 0.45, y + hh * 0.2], [x - w * 0.5, y - hh * 0.25], [x, y - hh * 0.72], [x + w * 0.5, y - hh * 0.25], [x + w * 0.45, y + hh * 0.2]], sharp: [2], ramp, tone: tone - 0.3, shade: 0.4, rim: 0.4, outline: false, clip: cup.id, cast: 0.3 });
}
// A row of tulips in two colours along a strip of soil, leaves at their feet.
function tulipRow(seed, { pal, colours, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Tulip row', { cat: 'Flowers', main: pal.leaf, accent: colours[0] });
  const n = 7;
  const W = 64;
  add({ name: 'Soil', type: 'path', pts: [[-W / 2 - 3, 1], [-W / 2, -2.6], [0, -3.4], [W / 2, -2.6], [W / 2 + 3, 1]], sharp: [0, 4], ramp: pal.soil ?? 'walnut', tone: 1.2, shade: 0.5, rim: 0.4, texture: 'speckle', seed: sd(r) });
  for (let k = 0; k < 5; k++) leaf(add, -W / 2 + 6 + k * 13 + r.range(-2, 2), -2, r.range(10, 13), 3.6, -90 + (k % 2 ? 24 : -24) + r.range(-8, 8), pal.leaf, { tone: 0.8 + (k % 3) * 0.15, curl: k % 2 ? 0.8 : -0.8, rib: false });
  if (season === 'winter') {
    snowMound(add, r, 0, W + 4, pal.snow, 3);
    for (let k = 0; k < 4; k++) add({ name: 'Bulb shoot', type: 'path', pts: [[-W / 2 + 10 + k * 15, -2], [-W / 2 + 11 + k * 15, -7.5], [-W / 2 + 12 + k * 15, -2]], sharp: [1], ramp: pal.leaf, tone: 0.9, shade: 0.4, rim: 0.4 });
    hollySprig(add, r, W / 2 - 4, -3, { leaf: pal.leaf, berry: pal.berry });
    data.contact = { w: W + 6, a: 0.22 };
    return finish(data, { season });
  }
  for (let k = 0; k < n; k++) {
    const x = -W / 2 + 5 + (k * (W - 10)) / (n - 1) + r.range(-1, 1);
    const h = r.range(20, 26);
    add({ name: 'Stem', type: 'line', pts: [[x, -2], [x + r.range(-1, 1), -h * 0.5], [x + r.range(-1.5, 1.5), -h]], ramp: pal.leaf, tone: 2.1, w: 1.4 });
    if (season === 'autumn') add({ name: 'Seed pod', type: 'ellipse', e: { cx: x, cy: -h - 2, rx: 2.4, ry: 3.4 }, ramp: pal.dry ?? 'sand', tone: 1, shade: 0.5, rim: 0.4, texture: 'scales', seed: sd(r), cast: 0.3 });
    else tulipHead(add, x, -h, r.range(4, 4.6), colours[k % colours.length], 0.65 + (k % 2) * 0.15);
  }
  data.contact = { w: W + 6, a: 0.22 };
  return finish(data, { season, moves: { kind: 'bend', amp: 6, stiff: 0.5 } });
}
// A giant daisy (taller than a child): a thick stem, two big leaves, a bud, one huge flower turned to the light.
function giantFlower(seed, { pal, petal = 'cream', centre, kind = 'daisy', name, season = 'all' } = {}) {
  const { data, add, r } = start(seed, name ?? 'Giant daisy', { cat: 'Flowers', main: pal.leaf, accent: petal });
  const H = r.range(50, 58);
  const sp = spine(0, 0, H, -90, r.range(-12, 12), 6);
  add({ name: 'Stem', type: 'path', pts: ribbonOf(sp, 4.4, 2.6), ramp: pal.leaf, tone: 1.1, shade: 0.6, rim: 0.45 });
  leaf(add, sp[2][0], sp[2][1], 17, 6, -20, pal.leaf, { tone: 0.75, curl: 0.8 });
  leaf(add, sp[1][0], sp[1][1], 15, 5.4, -165, pal.leaf, { tone: 1, curl: -0.8 });
  const bud = spine(sp[3][0], sp[3][1], 12, -55, -20, 3);
  add({ name: 'Bud stem', type: 'path', pts: ribbonOf(bud, 2, 1.4), ramp: pal.leaf, tone: 1, shade: 0.5, rim: 0.4 });
  add({ name: 'Bud', type: 'path', pts: [[bud[3][0] - 2.4, bud[3][1] + 1], [bud[3][0], bud[3][1] - 5], [bud[3][0] + 2.4, bud[3][1] + 1]], sharp: [1], ramp: petal, tone: 0.9, shade: 0.5, rim: 0.4, cast: 0.3 });
  const [tx, ty] = sp[6];
  if (season === 'winter') {
    add({ name: 'Seed head', type: 'ellipse', e: { cx: tx, cy: ty, rx: 7, ry: 6 }, ramp: pal.disc ?? 'walnut', tone: 1, shade: 0.6, rim: 0.4, texture: 'scales', seed: sd(r), cast: 0.4 });
    snowOn(add, r, [[tx - 7, ty - 1], [tx, ty - 6.4], [tx + 7, ty - 1]], { th: 2.8, ramp: pal.snow, drips: 1 });
    snowMound(add, r, 0, 26, pal.snow, 2.6);
  } else {
    bloom(add, r, tx, ty, season === 'autumn' ? 12 : 15, kind, season === 'autumn' ? pal.autumn2 ?? 'butter' : petal, { centre: centre ?? pal.centre, sq: 0.9, rot: -8, tone: 0.45 });
    footTuft(add, r, 0, 14, 8, pal.grass, { tone: 0.75 });
  }
  data.contact = { w: 22, a: 0.24 };
  return finish(data, { season, moves: { kind: 'sway', pivot: [0, 0], amp: 3, period: 3 } });
}
// A rose: outer petals cupped round, a lit inner cup, a soft spiral of petals at its heart.
function roseHead(add, r, x, y, rad, ramp) {
  const ros = rosette(x, y, rad, rad * 0.55, 5, r.range(0, 72), 0.85, 1);
  const h = add({ name: 'Rose', type: 'path', pts: ros.pts, sharp: ros.sharp, ramp, tone: 0.85, shade: 0.55, rim: 0.5, gloss: 0.2, cast: 0.4 });
  add({ name: 'Rose cup', type: 'ellipse', e: { cx: x - 0.3, cy: y - 0.4, rx: rad * 0.55, ry: rad * 0.45 }, ramp, tone: 0.5, shade: 0.4, rim: 0.4, clip: h.id });
  add({ name: 'Rose swirl', type: 'line', pts: loop(x - 0.2, y - 0.4, rad * 0.32, rad * 0.26, 10, 0.1, 0.9).map(([px, py], i) => [px + i * 0.05, py + i * 0.04]), ramp, tone: 2.2, w: 0.7, clip: h.id });
}
// A bush in bloom with roses or hydrangeas (big round flower heads, their florets drawn as petal scales, never dots).
function bloomBush(seed, { pal, kind = 'rose', colours, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? (kind === 'rose' ? 'Rose bush' : 'Hydrangea'), { cat: 'Bushes', main: pal.leaf, accent: colours[0] });
  const W = r.range(42, 50);
  const H = W * 0.66;
  const leafR = season === 'autumn' ? pal.autumn : season === 'winter' ? pal.leaf : pal.leaf;
  const cs = [];
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    cs.push({ x: lerp(-W * 0.36, W * 0.36, t), y: -H * (0.34 + 0.2 * sin(PI * t)), r: H * (0.3 + 0.16 * sin(PI * t)) });
  }
  cs.push({ x: 0, y: -H * 0.5, r: H * 0.5 });
  const mass = add({ name: 'Bush', type: 'path', pts: unionPts(cs, 44, 0), ramp: leafR, tone: 1.4, shade: 0.75, rim: 0.3, texture: 'leaves', seed: sd(r) });
  add({ name: 'Underside', type: 'path', pts: [[-W / 2, 0], [W / 2, 0], [W / 2, -H * 0.3], [-W / 2, -H * 0.24]], ramp: leafR, tone: 3, shade: 0, alpha: 0.4, outline: false, blur: 1.4, clip: mass.id });
  for (let k = 0; k < 4; k++) {
    const x = lerp(-W * 0.32, W * 0.3, k / 3) + r.range(-2, 2);
    const y = -H * r.range(0.4, 0.68);
    add({ name: 'Leaf puff', type: 'path', pts: lumpPts(r, x, y, H * 0.24, H * 0.2, 0.08, 12), ramp: leafR, tone: 1.05 - (k === 0 ? 0.1 : 0), shade: 0.55, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.45 });
  }
  if (season === 'winter') {
    const edge = [];
    for (let i = 0; i <= 8; i++) {
      const x = lerp(-W * 0.44, W * 0.44, i / 8);
      let y = -H * 0.1;
      for (const c of cs) if (abs(x - c.x) < c.r) y = min(y, c.y - Math.sqrt(c.r * c.r - (x - c.x) ** 2));
      edge.push([x, y + 1.2]);
    }
    snowOn(add, r, edge, { th: 4.2, ramp: pal.snow, drips: 2 });
    snowMound(add, r, 0, W * 1.05, pal.snow, 2.4);
    if (kind === 'hydrangea') for (const [x, y] of [[-W * 0.2, -H * 0.62], [W * 0.2, -H * 0.56]]) {
      add({ name: 'Dried flower head', type: 'path', pts: lumpPts(r, x, y, 6.4, 5.6, 0.1, 12), ramp: pal.dryBloom ?? 'rose', tone: 2, shade: 0.5, rim: 0.4, texture: 'scales', seed: sd(r), cast: 0.4 });
      snowOn(add, r, [[x - 6, y - 2], [x, y - 6], [x + 6, y - 2]], { th: 2, ramp: pal.snow, drips: 0 });
    }
    if (kind === 'rose') for (const [x, y] of [[-W * 0.2, -H * 0.55], [W * 0.22, -H * 0.45]]) add({ name: 'Rose hip', type: 'ellipse', e: { cx: x, cy: y, rx: 2.4, ry: 2.8 }, ramp: pal.berry, tone: 0.8, shade: 0.5, rim: 0.4, gloss: 0.6, cast: 0.35 });
  } else if (season === 'autumn') {
    if (kind === 'hydrangea') for (const [x, y] of [[-W * 0.22, -H * 0.62], [W * 0.18, -H * 0.7]]) add({ name: 'Dried flower head', type: 'path', pts: lumpPts(r, x, y, 7, 6, 0.1, 12), ramp: pal.dryBloom ?? 'rose', tone: 2, shade: 0.5, rim: 0.4, texture: 'scales', seed: sd(r), cast: 0.4 });
    litter(add, r, 0, W, [pal.autumn, pal.autumn2], 4);
  } else {
    const heads = kind === 'rose' ? 5 : 4;
    for (let k = 0; k < heads; k++) {
      const t = (k + 0.5) / heads;
      const x = lerp(-W * 0.38, W * 0.36, t) + r.range(-2, 2);
      const y = -H * (0.42 + 0.34 * sin(PI * t)) + r.range(-2, 2);
      if (kind === 'rose') roseHead(add, r, x, y, r.range(4.2, 5) * (season === 'spring' ? 0.85 : 1), colours[k % colours.length]);
      else add({ name: 'Hydrangea head', type: 'path', pts: lumpPts(r, x, y, 7.4, 6.6, 0.1, 14), ramp: colours[k % colours.length], tone: season === 'spring' ? 0.4 : 0.7, shade: 0.6, rim: 0.5, gloss: 0.1, texture: 'scales', seed: sd(r), cast: 0.45 });
    }
  }
  data.contact = { w: W * 1.05, a: 0.3 };
  return finish(data, { season });
}
// Lupins: tall spikes of flowers in three colours, palm-shaped leaves at their feet.
function lupins(seed, { pal, colours, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Lupins', { cat: 'Flowers', main: pal.leaf, accent: colours[0] });
  for (let k = 0; k < 2; k++) {
    const x = (k ? 1 : -1) * 6;
    for (let i = 0; i < 6; i++) leaf(add, x, -3, r.range(7, 9), 2, -90 + (i - 2.5) * 28, pal.leaf, { tone: 0.8 + (i % 2) * 0.2, rib: false, cast: 0.2 });
  }
  const xs = [-8, 0, 8];
  for (const [i, x] of xs.entries()) {
    const h = [30, 38, 28][i] * r.range(0.92, 1.06);
    add({ name: 'Stem', type: 'line', pts: [[x * 0.4, -2], [x * 0.8, -h * 0.4]], ramp: pal.leaf, tone: 2, w: 1.4 });
    add({ name: 'Lupin spike', type: 'path', pts: ribbonOf(spine(x * 0.8, -h * 0.36, h * 0.64, -90 + r.range(-5, 5), r.range(-8, 8), 6), 6.2, 1.2, 0.6), sharp: [6], ramp: colours[i % colours.length], tone: 0.75, shade: 0.55, rim: 0.5, gloss: 0.1, texture: 'scales', seed: sd(r), cast: 0.35 });
  }
  data.contact = { w: 26, a: 0.22 };
  return finish(data, { moves: { kind: 'bend', amp: 5, stiff: 0.5 } });
}
// Daffodils: six-petalled stars with a frilled trumpet, nodding on their stems, long blade leaves.
function daffodils(seed, { pal, petal, cup, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Daffodils', { cat: 'Flowers', main: pal.leaf, accent: petal });
  for (let k = 0; k < 5; k++) add({ name: 'Blade leaf', type: 'path', pts: ribbonOf(spine((k - 2) * 2, 0, r.range(16, 22), -90 + (k - 2) * 12, (k - 2) * 8, 5), 2.6, 0.4), sharp: [5], ramp: pal.leaf, tone: 0.8 + (k % 2) * 0.25, shade: 0.5, rim: 0.4, cast: 0.2 });
  for (let k = 0; k < 3; k++) {
    const x = (k - 1) * 8 + r.range(-1, 1);
    const h = r.range(22, 28);
    add({ name: 'Stem', type: 'line', pts: [[x * 0.4, 0], [x * 0.8, -h * 0.6], [x + 2, -h]], ramp: pal.leaf, tone: 2, w: 1.3 });
    const fx = x + 3.6;
    const fy = -h + 1;
    const ros = rosette(fx, fy, 6, 2.2, 6, 0, 0.8, 0.55);
    add({ name: 'Petals', type: 'path', pts: ros.pts, sharp: [...ros.sharp, ...ros.pts.map((_, i) => i).filter((i) => i % 4 === 2)], ramp: petal, tone: 0.45, shade: 0.5, rim: 0.45, cast: 0.35 });
    add({ name: 'Trumpet', type: 'path', pts: [[fx - 1.6, fy + 0.6], [fx - 2.4, fy - 2], [fx - 3.2, fy - 3.2], [fx, fy - 3.8], [fx + 3.2, fy - 3.2], [fx + 2.4, fy - 2], [fx + 1.6, fy + 0.6]], sharp: [2, 4], ramp: cup, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
  }
  data.contact = { w: 24, a: 0.22 };
  return finish(data, { moves: { kind: 'bend', amp: 5, stiff: 0.55 } });
}
// A wisteria: a twisty trunk, a leafy crown, long hanging trails of lilac flowers (bare and snowy in winter).
function wisteria(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Wisteria', { cat: 'Trees', main: pal.lilac, accent: pal.wood });
  const H = r.range(90, 100);
  const cy = -H * 0.78;
  const trunkSp = [[0, 0], [-3, -H * 0.18], [2.5, -H * 0.36], [-1.5, -H * 0.54], [1, -H * 0.68]];
  add({ name: 'Twisty trunk', type: 'path', pts: ribbonOf(trunkSp, 8.4, 4.2), ramp: pal.wood, tone: 1.1, shade: 0.65, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Root', type: 'path', pts: ribbonOf(spine(-3, -2, 10, 170, -20, 3), 4.6, 1.4), ramp: pal.wood, tone: 1.2, shade: 0.5, rim: 0.3 });
  add({ name: 'Root', type: 'path', pts: ribbonOf(spine(3, -2, 9, 10, 20, 3), 4.2, 1.4), ramp: pal.wood, tone: 1.2, shade: 0.5, rim: 0.3 });
  const winter = season === 'winter';
  const leafR = season === 'autumn' ? pal.autumn2 : pal.leaf;
  if (winter) {
    for (const [ang, len] of [[-150, 34], [-110, 30], [-70, 30], [-30, 34]]) {
      const sp = spine(0, -H * 0.66, len, ang, ang < -90 ? 40 : -40, 6);
      add({ name: 'Bare vine branch', type: 'path', pts: ribbonOf(sp, 3.6, 1.2), ramp: pal.wood, tone: 1.1, shade: 0.5, rim: 0.4 });
      add({ name: 'Bare trail', type: 'path', pts: ribbonOf(spine(sp[6][0], sp[6][1], 18, 92, 6, 4), 1.6, 0.8), ramp: pal.wood, tone: 1.3, shade: 0.4, rim: 0.3 });
      snowOn(add, r, sp.slice(1, 6).map(([x, y]) => [x, y - 1.4]), { th: 2.2, ramp: pal.snow, drips: 1 });
    }
    snowMound(add, r, 0, 34, pal.snow, 2.6);
    return finish(data, { season });
  }
  const crownR = { cx: 0, cy, rx: H * 0.42, ry: H * 0.2 };
  const cs = [];
  for (let i = 0; i < 9; i++) cs.push({ x: lerp(-crownR.rx * 0.85, crownR.rx * 0.85, i / 8), y: cy + r.range(-3, 3) - sin((i / 8) * PI) * 11, r: r.range(9, 12) });
  add({ name: 'Leafy crown', type: 'path', pts: unionPts(cs, 44), ramp: leafR, tone: 1.4, shade: 0.7, rim: 0.3, texture: 'leaves', seed: sd(r) });
  // (the trails hang from the crown's underside in loose bunches of two or three, long and short, back ones deeper)
  const under = (x) => cy + 9 - sin(((x + crownR.rx) / (2 * crownR.rx)) * PI) * 4;
  if (season !== 'autumn') {
    const bunches = season === 'summer' ? 3 : 5;
    const trails = [];
    for (let b = 0; b < bunches; b++) {
      const bx = lerp(-crownR.rx * 0.82, crownR.rx * 0.82, (b + 0.5) / bunches) + r.range(-3, 3);
      const n = r.int(2, 3);
      for (let k = 0; k < n; k++) trails.push({ x: bx + (k - (n - 1) / 2) * 4.4 + r.range(-1, 1), L: r.range(14, 30) * (season === 'summer' ? 0.65 : 1) * (k === 1 ? 1.15 : 0.85), back: k % 2 === 1 });
    }
    for (const t of trails.filter((q) => q.back).concat(trails.filter((q) => !q.back))) {
      // (a raceme: soft round florets along a hanging stem, big at the top, small at the tip)
      const sp = spine(t.x, under(t.x) - 2, t.L, 90 + r.range(-8, 8), r.range(-14, 14), 7);
      const florets = sp.map(([x, y], i) => ({ x: x + (i % 2 ? 0.7 : -0.7), y, r: lerp(3.7, 1.5, i / 7) }));
      add({ name: 'Flower trail', type: 'path', pts: unionPts(florets, 34), ramp: t.back ? pal.lilac2 ?? pal.lilac : pal.lilac, tone: t.back ? 1.05 : 0.55, shade: 0.55, rim: 0.5, gloss: 0.2, texture: 'speckle', seed: sd(r), cast: t.back ? 0 : 0.4 });
    }
  } else litter(add, r, 0, 40, [pal.autumn, pal.autumn2], 5);
  for (let k = 0; k < 3; k++) add({ name: 'Leaf puff', type: 'path', pts: lumpPts(r, lerp(-24, 22, k / 2), cy - 8 + (k === 1 ? -5 : 0), 10, 7.5, 0.08, 12), ramp: leafR, tone: 1.05, shade: 0.55, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.45 });
  data.contact = { w: 30, a: 0.28 };
  return finish(data, { season, moves: { kind: 'sway', pivot: [0, -H * 0.6], amp: 2, period: 3.4 } });
}
// A little field windmill: a round tower of painted boards, a tiled cap, a door and a window, four lattice sails
// (they turn in the wind).
function windmill(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Little windmill', { cat: 'Windmills', main: pal.paint ?? 'cream', accent: pal.roof });
  const towerR = pal.paint ?? 'cream';
  const tower = add({ name: 'Tower', type: 'path', pts: [[0, 0], [-13, 0], [-12.4, -2], [-9, -44], [0, -45]], mirror: true, sharp: [1, 3], ramp: towerR, tone: 0.75, shade: 0.65, rim: 0.45, texture: 'stripes', seed: sd(r) });
  add({ name: 'Foot', type: 'path', pts: rrect(-14, -5, 14, 0, 1.5), soft: false, ramp: pal.stone, tone: 1, shade: 0.5, rim: 0.4, texture: 'blocks', seed: sd(r), cast: 0.3 });
  add({ name: 'Door', type: 'path', pts: [[0, -5], [-4, -5], [-4, -13], [-2.4, -15.4], [0, -16]], mirror: true, sharp: [1], ramp: pal.wood, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r), clip: tower.id, cast: 0.35 });
  add({ name: 'Window', type: 'path', pts: [[0, -27], [-3, -27], [-3, -31.4], [-1.8, -33], [0, -33.4]], mirror: true, sharp: [1], ramp: pal.glass ?? 'butter', tone: 0.6, shade: 0.3, rim: 0.3, gloss: 0.5, clip: tower.id, cast: 0.35 });
  add({ name: 'Window box', type: 'path', pts: rrect(-4.4, -27, 4.4, -24.6, 0.8), soft: false, ramp: pal.wood, tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.35 });
  if (season !== 'winter') for (const [x, c] of [[-2.4, pal.bloom], [0.4, pal.bloom2], [2.8, pal.bloom]]) bloom(add, r, x, -27.6, 1.8, 'wild', c, { tone: 0.5, plain: true });
  add({ name: 'Cap', type: 'path', pts: [[0, -58], [-6, -56], [-12, -46], [-11, -43.6], [0, -43.6]], mirror: true, sharp: [2], ramp: pal.roof, tone: 0.85, shade: 0.6, rim: 0.5, texture: 'tiles', seed: sd(r), cast: 0.45 });
  const hub = [3, -48];
  for (let k = 0; k < 4; k++) {
    const a = 25 + k * 90;
    const c = cos(a * DEG);
    const s = sin(a * DEG);
    const at = (u, v) => [hub[0] + c * u - s * v, hub[1] + s * u + c * v];
    add({ name: 'Sail arm', type: 'path', pts: [at(0, -0.9), at(30, -0.9), at(30, 0.9), at(0, 0.9)], soft: false, ramp: pal.wood, tone: 1, shade: 0.4, rim: 0.4 });
    add({ name: 'Sail', type: 'path', pts: [at(8, 0.9), at(29, 0.9), at(29, 7.4), at(10, 6)], soft: false, ramp: pal.sail ?? 'cream', tone: 0.45, shade: 0.4, rim: 0.4, texture: 'weave', seed: sd(r), alpha: 0.95, cast: 0.3 });
  }
  add({ name: 'Hub', type: 'ellipse', e: { cx: hub[0], cy: hub[1], rx: 2.6, ry: 2.6 }, ramp: pal.metal ?? 'iron', tone: 1, shade: 0.4, gloss: 0.5, rim: 0.4 });
  if (season === 'winter') {
    snowOn(add, r, [[-12, -46.4], [-6, -56.4], [0, -58.6], [6, -56.4], [12, -46.4]], { th: 3, ramp: pal.snow, drips: 2 });
    snowMound(add, r, 0, 36, pal.snow, 2.6);
  } else footTuft(add, r, 12, 10, 7, pal.grass, { tone: 0.75 });
  data.contact = { w: 34, a: 0.3 };
  return finish(data, { season, moves: { kind: 'spin', pivot: hub, speed: 0.4, wind: true, parts: ['Sail arm', 'Sail', 'Hub'] } });
}
// Hive boxes: two stacked painted boxes under a little roof on a stand, their entrance slit, a flower pot beside
// (no bees drawn: cute, never buggy).
function hiveBoxes(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Hive boxes', { cat: 'Farm things', main: pal.butterBox ?? pal.bloom2, accent: pal.roof });
  for (const x of [-10, 10]) add({ name: 'Stand leg', type: 'path', pts: rrect(x - 1.6, -8, x + 1.6, 0, 0.6), soft: false, ramp: pal.wood, tone: 1.2, shade: 0.5, rim: 0.4 });
  add({ name: 'Stand', type: 'path', pts: rrect(-14, -10, 14, -7.4, 1), soft: false, ramp: pal.wood, tone: 0.9, shade: 0.45, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.35 });
  const b1 = add({ name: 'Hive box', type: 'path', pts: rrect(-12, -21, 12, -10, 1), soft: false, ramp: pal.bloom2, tone: 0.75, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  add({ name: 'Entrance', type: 'path', pts: rrect(-6, -12.6, 6, -11.2, 0.6), soft: false, ramp: pal.bloom2, tone: 3.4, shade: 0, outline: false, clip: b1.id });
  add({ name: 'Landing board', type: 'path', pts: rrect(-8, -11, 8, -9.6, 0.5), soft: false, ramp: pal.wood, tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.3 });
  add({ name: 'Hive box', type: 'path', pts: rrect(-12, -31, 12, -20.6, 1), soft: false, ramp: pal.bloom, tone: 0.75, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  add({ name: 'Hand hold', type: 'path', pts: rrect(-4, -27, 4, -25.4, 0.7), soft: false, ramp: pal.bloom, tone: 2.6, shade: 0, outline: false });
  add({ name: 'Roof', type: 'path', pts: [[0, -38], [-15, -31.6], [-14.4, -30], [14.4, -30], [15, -31.6]], sharp: [1, 2, 3, 4], ramp: pal.roof, tone: 0.9, shade: 0.55, rim: 0.5, texture: 'tiles', seed: sd(r), cast: 0.45 });
  add({ name: 'Pot', type: 'path', pts: [[17, 0], [15.6, -7], [23.4, -7], [22, 0]], sharp: [0, 1, 2, 3], ramp: pal.pot, tone: 0.8, shade: 0.55, rim: 0.45, gloss: 0.2, cast: 0.3 });
  if (season === 'winter') {
    snowOn(add, r, [[-15, -32], [0, -38.6], [15, -32]], { th: 2.8, ramp: pal.snow, drips: 2 });
    snowMound(add, r, 0, 44, pal.snow, 2.4);
  } else {
    bloom(add, r, 19.5, -10.4, 3, 'cosmos', pal.bloom, { tone: 0.5 });
    leaf(add, 18, -7, 6, 2.2, -150, pal.leaf, { tone: 0.8, rib: false });
    footTuft(add, r, -16, 9, 6, pal.grass, { tone: 0.75 });
  }
  data.contact = { w: 44, a: 0.28 };
  return finish(data, { season, tags: ['honey'] });
}
// A watering can: its round body, a long spout with a sprinkler rose, a handle, a painted flower.
function wateringCan(seed, { pal, name, colour } = {}) {
  const { data, add, r } = start(seed, name ?? 'Watering can', { cat: 'Garden things', main: colour ?? pal.metal ?? 'sky', accent: pal.bloom });
  const body = colour ?? 'sky';
  add({ name: 'Handle', type: 'path', pts: ribbonOf([[-9, -15], [-8, -21], [0, -23.4], [7, -21], [8, -15]], 2.2, 2.2), ramp: body, tone: 1.1, shade: 0.5, rim: 0.45, gloss: 0.3 });
  add({ name: 'Spout', type: 'path', pts: ribbonOf(spine(8, -6, 18, -42, 8, 4), 3, 1.8), ramp: body, tone: 1, shade: 0.5, rim: 0.45, gloss: 0.3 });
  add({ name: 'Rose', type: 'path', pts: rrect(20, -22.4, 25.4, -17.6, 1.6), soft: false, ramp: body, tone: 0.8, shade: 0.4, rim: 0.45, gloss: 0.4, cast: 0.3 });
  const can = add({ name: 'Can', type: 'path', pts: [[-10, 0], [-11, -3], [-11, -14], [-9, -16], [9, -16], [11, -14], [11, -3], [10, 0]], sharp: [0, 7], ramp: body, tone: 0.8, shade: 0.6, rim: 0.5, gloss: 0.5, cast: 0.35 });
  add({ name: 'Band', type: 'path', pts: rrect(-11, -13.2, 11, -11.4, 0.5), soft: false, ramp: body, tone: 1.8, shade: 0.2, outline: false, clip: can.id });
  bloom(add, r, -1, -7, 3.4, 'wild', pal.bloom, { tone: 0.45, plain: true, cast: 0 });
  leaf(add, 3, -5.6, 5, 1.8, -20, pal.leaf, { tone: 0.6, rib: false, cast: 0 });
  for (const [dx, dy] of [[27, -14], [24.4, -11], [29.4, -9.6]]) add({ name: 'Water drop', type: 'path', pts: [[dx, dy], [dx - 1, dy + 2.4], [dx, dy + 3.4], [dx + 1, dy + 2.4]], sharp: [0], ramp: pal.water, tone: 0.4, shade: 0.3, gloss: 0.6, outline: false });
  add({ name: 'Shine', type: 'line', pts: [[-8, -12], [-8.6, -7], [-8, -3]], color: 'rgba(255,255,255,0.6)', w: 1.4, taper: true, clip: can.id });
  data.contact = { w: 26, a: 0.3 };
  return finish(data, { tags: ['water', 'tool'] });
}
// A wheelbarrow of flowers: its tray, wheel, handles and legs, pots and blooms spilling over.
function wheelbarrow(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Wheelbarrow of flowers', { cat: 'Carts', main: pal.barrow ?? 'sky', accent: pal.bloom });
  const trayR = pal.barrow ?? 'sky';
  add({ name: 'Handle', type: 'path', pts: [[-6, -16], [-34, -9], [-34.4, -7], [-6, -13]], soft: false, ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Leg', type: 'path', pts: rrect(-24, -12, -21.6, 0, 0.8), soft: false, ramp: pal.wood, tone: 1.2, shade: 0.5, rim: 0.3 });
  if (season !== 'winter') {
    const cols = [pal.bloom, pal.bloom2, pal.lilac, 'cream'];
    for (let k = 0; k < 4; k++) {
      const x = -12 + k * 7.6 + r.range(-1, 1);
      leaf(add, x - 2, -20, 7, 2.6, -120 + k * 20, pal.leaf, { tone: 0.8, rib: false, cast: 0.25 });
      bloom(add, r, x, -23 - (k % 2) * 3, r.range(3.4, 4), k % 2 ? 'cosmos' : 'wild', season === 'autumn' ? (k % 2 ? pal.autumn : pal.autumn2) : cols[k], { tone: 0.5 });
    }
  }
  const tray = add({ name: 'Tray', type: 'path', pts: [[-16, -21], [-13, -10], [12, -10], [17, -21]], sharp: [0, 1, 2, 3], ramp: trayR, tone: 0.8, shade: 0.6, rim: 0.45, gloss: 0.3, cast: 0.4 });
  add({ name: 'Tray rim', type: 'path', pts: rrect(-17, -22.4, 18, -20, 1), soft: false, ramp: trayR, tone: 0.5, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.3 });
  add({ name: 'Tray shade', type: 'path', pts: [[-16, -14], [17, -14], [12, -10], [-13, -10]], ramp: trayR, tone: 2.6, shade: 0, alpha: 0.4, outline: false, clip: tray.id });
  const wheel = add({ name: 'Wheel', type: 'ellipse', e: { cx: 12, cy: -7, rx: 7, ry: 7 }, ramp: pal.tyre ?? 'slate', tone: 1.6, shade: 0.5, rim: 0.4, gloss: 0.2, cast: 0.4 });
  add({ name: 'Wheel hub', type: 'ellipse', e: { cx: 12, cy: -7, rx: 3.6, ry: 3.6 }, ramp: trayR, tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.4, clip: wheel.id });
  if (season === 'winter') {
    snowOn(add, r, [[-17, -22.6], [0, -23.4], [18, -22.6]], { th: 3.4, ramp: pal.snow, drips: 2 });
    hollySprig(add, r, -4, -24, { leaf: pal.leaf, berry: pal.berry });
    snowMound(add, r, -6, 44, pal.snow, 2.2);
  }
  data.contact = { w: 46, a: 0.28 };
  return finish(data, { season, tags: ['push'] });
}
// A rose trellis: a painted lattice panel on two posts, a climbing rose woven up it.
function trellis(seed, { pal, season = 'all', name, colours } = {}) {
  const { data, add, r } = start(seed, name ?? 'Rose trellis', { cat: 'Arches', main: pal.paint ?? 'cream', accent: colours[0] });
  const W = 40;
  const H = 52;
  for (const x of [-W / 2, W / 2]) add({ name: 'Post', type: 'path', pts: rrect(x - 2.6, -H - 4, x + 2.6, 0, 1), soft: false, ramp: pal.paint ?? 'cream', tone: 0.9, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r) });
  const panel = add({ name: 'Lattice panel', type: 'path', pts: rrect(-W / 2, -H, W / 2, -6, 0.5), soft: false, ramp: pal.paint ?? 'cream', tone: 1.6, shade: 0.3, alpha: 0.35, outline: false });
  for (let k = -3; k <= 3; k++) {
    add({ name: 'Lattice slat', type: 'line', pts: [[k * 9 - 26, -6], [k * 9 + 20, -H]], ramp: pal.paint ?? 'cream', tone: 0.9, w: 1.6, clip: panel.id });
    add({ name: 'Lattice slat', type: 'line', pts: [[k * 9 + 26, -6], [k * 9 - 20, -H]], ramp: pal.paint ?? 'cream', tone: 1.1, w: 1.6, clip: panel.id });
  }
  add({ name: 'Top rail', type: 'path', pts: rrect(-W / 2 - 3, -H - 3, W / 2 + 3, -H + 0.6, 1.2), soft: false, ramp: pal.paint ?? 'cream', tone: 0.7, shade: 0.45, rim: 0.5, cast: 0.4 });
  const vine = [[-12, 0], [-8, -10], [-12, -20], [-4, -28], [-8, -38], [2, -44], [10, -48], [14, -40]];
  add({ name: 'Climbing rose stem', type: 'line', pts: vine, ramp: pal.leaf, tone: 2.4, w: 1.4 });
  const winter = season === 'winter';
  for (let k = 0; k < 6; k++) {
    const [x, y] = vine[1 + (k % 7)];
    if (!winter) leaf(add, x + (k % 2 ? 3 : -3), y, 6.4, 2.6, k % 2 ? -30 : -150, season === 'autumn' ? pal.autumn : pal.leaf, { tone: 0.8, rib: false, cast: 0.3 });
  }
  if (!winter && season !== 'autumn') for (let k = 0; k < 4; k++) roseHead(add, r, vine[2 + k * 1.6 | 0][0] + 2, vine[2 + k * 1.6 | 0][1] - 1, r.range(3.8, 4.4), colours[k % colours.length]);
  if (winter) {
    snowOn(add, r, [[-W / 2 - 3, -H - 3], [0, -H - 3.6], [W / 2 + 3, -H - 3]], { th: 2.6, ramp: pal.snow, drips: 2 });
    for (const [x, y] of [[-8, -10], [2, -44]]) add({ name: 'Rose hip', type: 'ellipse', e: { cx: x, cy: y, rx: 2, ry: 2.4 }, ramp: pal.berry, tone: 0.8, shade: 0.5, rim: 0.4, gloss: 0.6, cast: 0.3 });
    snowMound(add, r, 0, W + 8, pal.snow, 2.4);
  } else footTuft(add, r, -12, 12, 8, pal.grass, { tone: 0.75 });
  data.contact = { w: W + 8, a: 0.24 };
  return finish(data, { season });
}
// A half-barrel planter overflowing with flowers and trailing leaves.
function barrelPlanter(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Barrel planter', { cat: 'Garden things', main: pal.wood, accent: pal.bloom });
  if (season !== 'winter') {
    for (let k = 0; k < 6; k++) leaf(add, -10 + k * 4, -15, r.range(7, 9), 3, -90 + (k - 2.5) * 22, pal.leaf, { tone: 0.75 + (k % 2) * 0.25, rib: false, cast: 0.25 });
    const cols = [pal.bloom, pal.bloom2, pal.lilac, 'cream', pal.peachy ?? pal.bloom];
    for (let k = 0; k < 5; k++) bloom(add, r, -11 + k * 5.5 + r.range(-1, 1), -19 - (k % 2) * 4, r.range(3.2, 3.8), ['wild', 'cosmos', 'daisy'][k % 3], season === 'autumn' ? [pal.autumn, pal.autumn2][k % 2] : cols[k], { tone: 0.5, plain: k % 2 === 1 });
  }
  const body = add({ name: 'Half barrel', type: 'path', pts: [[0, 0], [-11, 0], [-12.4, -2], [-14, -9], [-13.4, -15.6], [0, -16]], mirror: true, sharp: [1, 4], ramp: pal.wood, tone: 1, shade: 0.65, rim: 0.45, texture: 'grain', seed: sd(r) });
  for (const x of [-8, -3, 2, 7]) add({ name: 'Stave', type: 'line', pts: [[x * 0.85, -0.6], [x * 1.05, -8], [x, -15.4]], ramp: pal.wood, tone: 2.9, w: 0.7, clip: body.id });
  for (const y of [-4, -12]) add({ name: 'Hoop', type: 'path', pts: [[-15, y - 1.2], [15, y - 1.2], [15, y + 1.2], [-15, y + 1.2]], ramp: pal.metal ?? 'iron', tone: 1.2, shade: 0.4, rim: 0.4, gloss: 0.35, outline: false, clip: body.id });
  add({ name: 'Trailing leaves', type: 'path', pts: ribbonOf(spine(9, -15, 12, 70, 30, 4), 4, 1.6), ramp: pal.leaf, tone: 0.9, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.3 });
  if (season === 'winter') {
    snowOn(add, r, [[-13.4, -16], [0, -17], [13.4, -16]], { th: 3.4, ramp: pal.snow, drips: 2 });
    hollySprig(add, r, 5, -18, { leaf: pal.leaf, berry: pal.berry });
  }
  data.contact = { w: 32, a: 0.3 };
  return finish(data, { season });
}
// A tulip lamp: a slim post with leaves winding up it, its light a glowing tulip of glass; brighter at night.
function tulipLamp(seed, { pal, night = false, season = 'all', name, light = '#ffd8e8' } = {}) {
  const { data, add, r } = start(seed, name ?? 'Tulip lamp', { cat: 'Lamps', main: pal.lampPost ?? 'flowers_leaf', accent: pal.bloom });
  const postR = pal.lampPost ?? pal.leaf;
  add({ name: 'Base', type: 'path', pts: [[0, 0], [-6, 0], [-6, -2.4], [-3.4, -4], [-2, -8], [0, -8]], mirror: true, sharp: [1, 2], ramp: postR, tone: 1.2, shade: 0.6, rim: 0.45, gloss: 0.2 });
  const pole = spine(0, -6, 52, -90, 14, 6);
  add({ name: 'Curved post', type: 'path', pts: ribbonOf(pole, 3.2, 2.4), ramp: postR, tone: 1.1, shade: 0.6, rim: 0.5, gloss: 0.25 });
  for (let k = 1; k < 5; k++) leaf(add, pole[k][0], pole[k][1], 6.5, 2.4, k % 2 ? -20 : -160, pal.leaf, { tone: 0.8, rib: false, cast: 0.3 });
  const [tx, ty] = pole[6];
  const hx = tx + 4;
  const hy = ty + 7;
  add({ name: 'Bent stem', type: 'path', pts: ribbonOf([[tx, ty], [tx + 3, ty - 2.4], [hx, hy - 6]], 2.4, 1.8), ramp: postR, tone: 1, shade: 0.5, rim: 0.4 });
  const glass = add({ name: 'Tulip glass', type: 'path', pts: [[hx, hy - 6], [hx - 5.6, hy - 3], [hx - 5.4, hy + 2.6], [hx - 2.4, hy + 1], [hx, hy + 4.4], [hx + 2.4, hy + 1], [hx + 5.4, hy + 2.6], [hx + 5.6, hy - 3]], sharp: [2, 4, 6], ramp: pal.lampGlass ?? pal.bloom, tone: night ? 0.05 : 0.4, shade: night ? 0.2 : 0.45, rim: 0.5, gloss: 0.6, cast: 0.3 });
  add({ name: 'Light', type: 'ellipse', e: { cx: hx, cy: hy - 0.5, rx: 2.6, ry: 2.6 }, color: night ? '#fff8f0' : '#ffeef4', flat: true, outline: false, clip: glass.id, blur: 0.8 });
  if (night) add({ name: 'Halo', type: 'ellipse', e: { cx: hx, cy: hy, rx: 13, ry: 13 }, color: light, flat: true, alpha: 0.24, blur: 3.5, outline: false });
  if (season === 'winter') {
    snowOn(add, r, [[tx - 2, ty + 1], [tx + 3, ty - 3], [hx + 2, hy - 7]], { th: 2, ramp: pal.snow, drips: 0 });
    snowMound(add, r, 0, 18, pal.snow, 2.2);
  } else footTuft(add, r, 0, 11, 7, pal.grass, { tone: 0.75 });
  data.contact = { w: 16, a: 0.26 };
  data.glow = [{ x: round(hx), y: round(hy), r: night ? 80 : 40, c: light, k: night ? 0.48 : 0.2, flicker: 0.05 }];
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'glow', at: [round(hx), round(hy)], amount: 0.08 } });
}
// A flower stand: a wooden stall with a striped awning, buckets of cut flowers along its shelf, a little sign.
function flowerStand(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Flower stand', { cat: 'Stalls', main: pal.wood, accent: pal.bloom });
  for (const x of [-24, 24]) add({ name: 'Post', type: 'path', pts: rrect(x - 2, -48, x + 2, 0, 0.8), soft: false, ramp: pal.wood, tone: 1.15, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r) });
  const counter = add({ name: 'Counter', type: 'path', pts: rrect(-26, -18, 26, -2, 1.2), soft: false, ramp: pal.wood, tone: 0.95, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.35 });
  add({ name: 'Board seam', type: 'line', pts: [[-26, -10], [26, -10]], ramp: pal.wood, tone: 3, w: 0.8, clip: counter.id });
  const sign2 = add({ name: 'Sign', type: 'path', pts: rrect(-9, -14, 9, -6, 1.2), soft: false, ramp: 'cream', tone: 0.35, shade: 0.35, rim: 0.4, cast: 0.35 });
  bloom(add, r, 0, -10, 2.8, 'wild', pal.bloom, { tone: 0.5, plain: true, cast: 0 });
  void sign2;
  const cols = [[pal.bloom, 'cosmos'], [pal.bloom2, 'daisy'], [pal.lilac, 'wild']];
  for (const [k, [c, kind]] of cols.entries()) {
    const x = -16 + k * 16;
    if (season !== 'winter') {
      for (let j = 0; j < 2; j++) {
        add({ name: 'Stem', type: 'line', pts: [[x - 1 + j * 2, -24], [x - 3 + j * 6, -33 - (j % 2) * 3]], ramp: pal.leaf, tone: 2, w: 1 });
        bloom(add, r, x - 3 + j * 6, -33 - (j % 2) * 3, 3.4, kind, season === 'autumn' ? [pal.autumn, pal.autumn2][j % 2] : c, { tone: 0.5, plain: true });
      }
    } else add({ name: 'Pine sprigs', type: 'path', pts: unionPts([{ x, y: -29, r: 5 }, { x: x - 3, y: -26, r: 4 }, { x: x + 3, y: -26, r: 4 }], 20), ramp: pal.leaf, tone: 1.4, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.3 });
    add({ name: 'Bucket', type: 'path', pts: [[x - 5, -18], [x - 6, -25.6], [x + 6, -25.6], [x + 5, -18]], sharp: [0, 1, 2, 3], ramp: pal.metal ?? 'slate', tone: 0.9, shade: 0.55, rim: 0.45, gloss: 0.4, cast: 0.35 });
  }
  add({ name: 'Awning', type: 'path', pts: [[-30, -40], [-26, -52], [26, -52], [30, -40], [24, -38], [18, -40], [12, -38], [6, -40], [0, -38], [-6, -40], [-12, -38], [-18, -40], [-24, -38]], sharp: [0, 1, 2, 3], ramp: pal.awning ?? pal.bloom, tone: 0.7, shade: 0.55, rim: 0.5, texture: 'stripes', seed: sd(r), cast: 0.45 });
  for (let k = 0; k < 5; k++) add({ name: 'Awning stripe', type: 'line', pts: [[-21 + k * 10.5, -52], [-24 + k * 12, -39.5]], ramp: 'cream', tone: 0.3, w: 3.4, alpha: 0.85, clip: `s${data.shapes.length}` });
  if (season === 'winter') snowOn(add, r, [[-26, -52.4], [0, -53], [26, -52.4]], { th: 3, ramp: pal.snow, drips: 3 });
  data.contact = { w: 60, a: 0.28 };
  return finish(data, { season, tags: ['shop', 'gathering'] });
}

const fam = (id, name, cat, draft) => ({ id, name, cat, draft });
const TULIPS = ['flowers_pink', 'flowers_butter'];
export const FAMILIES = [
  fam('blossomtree', 'Blossom tree', 'trees', (s, o = {}) => tree(s, { shape: 'blossom', pal: { ...P, bloom: 'flowers_pink', bloom2: 'flowers_pink' }, name: 'Blossom tree', ...o })),
  fam('lilactree', 'Lilac tree', 'trees', (s, o = {}) => tree(s, { shape: 'blossom', pal: { ...P, bloom: 'flowers_lilac', bloom2: 'flowers_lilac' }, name: 'Lilac tree', h: 90, ...o })),
  fam('wisteria', 'Wisteria', 'trees', (s, o = {}) => wisteria(s, { pal: { ...P, lilac: 'flowers_lilac', lilac2: 'lavender' }, name: 'Wisteria', ...o })),
  fam('rosebush', 'Rose bush', 'bushes', (s, o = {}) => bloomBush(s, { pal: P, kind: 'rose', colours: ['flowers_red', 'flowers_pink'], name: 'Rose bush', ...o })),
  fam('hydrangea', 'Hydrangea', 'bushes', (s, o = {}) => bloomBush(s, { pal: P, kind: 'hydrangea', colours: ['flowers_sky', 'flowers_lilac', 'flowers_pink'], name: 'Hydrangea', ...o })),
  fam('flowerbush', 'Flowering bush', 'bushes', (s, o = {}) => bush(s, { pal: { ...P, bloom: 'flowers_peach' }, kind: 'flowering', name: 'Peach-flower bush', ...o })),
  fam('tulips_pink', 'Tulip row, pink and butter', 'flowers', (s, o = {}) => tulipRow(s, { pal: P, colours: TULIPS, name: 'Tulip row', ...o })),
  fam('tulips_red', 'Tulip row, red and lilac', 'flowers', (s, o = {}) => tulipRow(s, { pal: P, colours: ['flowers_red', 'flowers_lilac', 'cream'], name: 'Tulip row (red and lilac)', ...o })),
  fam('giantdaisy', 'Giant daisy', 'flowers', (s, o = {}) => giantFlower(s, { pal: P, petal: 'cream', name: 'Giant daisy', ...o })),
  fam('giantcosmos', 'Giant cosmos', 'flowers', (s, o = {}) => giantFlower(s, { pal: P, petal: 'flowers_pink', kind: 'cosmos', name: 'Giant cosmos', ...o })),
  fam('lupins', 'Lupins', 'flowers', (s, o = {}) => lupins(s, { pal: P, colours: ['flowers_lilac', 'flowers_pink', 'flowers_sky'], name: 'Lupins', ...o })),
  fam('daffodils', 'Daffodils', 'flowers', (s, o = {}) => daffodils(s, { pal: P, petal: 'flowers_butter', cup: 'flowers_peach', name: 'Daffodils', ...o })),
  fam('peonies', 'Peonies', 'flowers', (s, o = {}) => flowers(s, { kind: 'poppy', pal: { ...P, poppyMid: 'flowers_butter' }, petal: 'flowers_pink', name: 'Peonies', n: 3, ...o })),
  fam('forgetmenots', 'Forget-me-nots', 'flowers', (s, o = {}) => flowers(s, { kind: 'star', pal: P, petal: 'flowers_sky', name: 'Forget-me-nots', n: 4, ...o })),
  fam('lavender', 'Lavender', 'flowers', (s, o = {}) => flowers(s, { kind: 'spike', pal: P, petal: 'flowers_lilac', name: 'Lavender', ...o })),
  fam('sunflowers', 'Sunflowers', 'flowers', (s, o = {}) => flowers(s, { kind: 'sun', pal: P, petal: 'flowers_butter', name: 'Sunflowers', ...o })),
  fam('bluebells', 'Bluebells', 'flowers', (s, o = {}) => flowers(s, { kind: 'bell', pal: P, petal: 'flowers_lilac', name: 'Harebells', ...o })),
  fam('poppies', 'Poppies', 'flowers', (s, o = {}) => flowers(s, { kind: 'poppy', pal: P, petal: 'flowers_red', name: 'Poppies', ...o })),
  fam('grass', 'Flowery grass', 'grasses', (s, o = {}) => grass(s, { pal: P, extra: 'flowers', name: 'Flowery grass', ...o })),
  fam('seedgrass', 'Feather grass', 'grasses', (s, o = {}) => grass(s, { pal: P, extra: 'seeds', name: 'Feather grass', ...o })),
  fam('flowerrock', 'Flower boulder', 'rocks', (s, o = {}) => rock(s, { kind: 'boulder', pal: { ...P, moss: 'flowers_grass' }, name: 'Flower boulder', ...o })),
  fam('stepping', 'Stepping stones', 'rocks', (s, o = {}) => rock(s, { kind: 'stepping', pal: P, name: 'Stepping stones', w: 52, ...o })),
  fam('logplanter', 'Log of flowers', 'logs', (s, o = {}) => log(s, { kind: 'log', pal: { ...P, cap: 'flowers_pink' }, name: 'Mossy log', ...o })),
  fam('lotus', 'Lotus pond', 'water plants', (s, o = {}) => lilies(s, { pal: { ...P, bloom: 'flowers_pink' }, name: 'Lotus pond', ...o })),
  fam('picket', 'Painted fence', 'fences', (s, o = {}) => fence(s, { pal: { ...P, paint: 'flowers_pink' }, style: 'picket', vine: true, name: 'Pink picket fence', ...o })),
  fam('gate', 'Garden gate', 'gates', (s, o = {}) => gate(s, { pal: { ...P, paint: 'cream' }, name: 'White garden gate', arch: true, ...o })),
  fam('signpost', 'Signpost', 'signs', (s, o = {}) => sign(s, { pal: P, style: 'arrows', name: 'Field signpost', ...o })),
  fam('bench', 'White bench', 'benches', (s, o = {}) => bench(s, { pal: { ...P, paint: 'cream' }, style: 'wood', name: 'White garden bench', ...o })),
  fam('swing', 'Flower swing', 'swings', (s, o = {}) => swing(s, { pal: { ...P, paint: 'cream', seat: 'flowers_pink' }, name: 'Garden swing', ...o })),
  fam('lantern', 'Paper lantern', 'lamps', (s, o = {}) => crookLantern(s, { pal: { ...P, paper: 'flowers_pink' }, name: 'Pink paper lantern', ...o })),
  fam('tulipLamp', 'Tulip lamp', 'lamps', (s, o = {}) => tulipLamp(s, { pal: { ...P, lampPost: 'flowers_leaf', lampGlass: 'flowers_pink' }, name: 'Tulip lamp', ...o })),
  fam('birdhouse', 'Birdhouse', 'birdhouses', (s, o = {}) => birdhouse(s, { pal: { ...P, paint: 'flowers_butter', roof: 'flowers_lilac' }, name: 'Birdhouse', ...o })),
  fam('arch', 'Rose arch', 'arches', (s, o = {}) => arch(s, { pal: { ...P, bloom: 'flowers_red', bloom2: 'flowers_pink' }, name: 'Rose arch', ...o })),
  fam('trellis', 'Rose trellis', 'arches', (s, o = {}) => trellis(s, { pal: P, colours: ['flowers_pink', 'flowers_red'], name: 'Rose trellis', ...o })),
  fam('planter', 'Flower box', 'garden things', (s, o = {}) => planter(s, { pal: { ...P, paint: 'flowers_lilac' }, name: 'Flower box', ...o })),
  fam('barrelplanter', 'Barrel planter', 'garden things', (s, o = {}) => barrelPlanter(s, { pal: { ...P, lilac: 'flowers_lilac', peachy: 'flowers_peach' }, name: 'Barrel planter', ...o })),
  fam('flowercart', 'Flower cart', 'carts', (s, o = {}) => cart(s, { pal: { ...P, paint: 'flowers_sky', bloom2: 'flowers_lilac' }, load: 'flowers', name: 'Flower cart', ...o })),
  fam('wheelbarrow', 'Wheelbarrow of flowers', 'carts', (s, o = {}) => wheelbarrow(s, { pal: { ...P, lilac: 'flowers_lilac', barrow: 'flowers_sky' }, name: 'Wheelbarrow of flowers', ...o })),
  fam('wateringcan', 'Watering can', 'garden things', (s, o = {}) => wateringCan(s, { pal: P, colour: 'flowers_sky', name: 'Watering can', ...o })),
  fam('picnic', 'Flower picnic', 'picnic', (s, o = {}) => picnic(s, { pal: { ...P, cloth: 'flowers_pink', berry: 'flowers_red' }, name: 'Picnic in the flowers', ...o })),
  fam('frog', 'Stone frog', 'statues', (s, o = {}) => statue(s, { pal: { ...P, bloom: 'flowers_pink' }, animal: 'frog', name: 'Stone frog', ...o })),
  fam('windmill', 'Little windmill', 'windmills', (s, o = {}) => windmill(s, { pal: { ...P, paint: 'cream', roof: 'flowers_red', sail: 'cream' }, name: 'Little windmill', ...o })),
  fam('hives', 'Hive boxes', 'farm things', (s, o = {}) => hiveBoxes(s, { pal: { ...P, roof: 'flowers_lilac' }, name: 'Hive boxes', ...o })),
  fam('stand', 'Flower stand', 'stalls', (s, o = {}) => flowerStand(s, { pal: { ...P, lilac: 'flowers_lilac', awning: 'flowers_pink', metal: 'slate' }, name: 'Flower stand', ...o })),
];

const ALL4 = ['all', 'spring', 'summer', 'autumn', 'winter'];
export const SAVED = [
  ['blossomtree', 2, ALL4, ['shade']],
  ['lilactree', 4, ['all', 'spring', 'autumn', 'winter'], ['shade']],
  ['wisteria', 1, ['all', 'summer', 'autumn', 'winter'], ['shade', 'hanging flowers']],
  ['rosebush', 3, ALL4, ['roses']],
  ['hydrangea', 2, ['all', 'spring', 'autumn', 'winter'], []],
  ['flowerbush', 5, ['all', 'spring', 'autumn', 'winter'], []],
  ['tulips_pink', 1, ['all', 'autumn', 'winter'], ['rows', 'field']],
  ['tulips_red', 2, ['all'], ['rows', 'field']],
  ['giantdaisy', 3, ['all', 'autumn', 'winter'], ['giant', 'whimsy']],
  ['giantcosmos', 1, ['all'], ['giant', 'whimsy']],
  ['lupins', 2, ['all'], ['tall']],
  ['daffodils', 4, ['all'], ['spring']],
  ['peonies', 1, ['all'], ['garden']],
  ['forgetmenots', 3, ['all'], ['wildflower']],
  ['lavender', 2, ['all'], ['scented']],
  ['sunflowers', 3, ['all', 'autumn'], ['tall', 'summer']],
  ['bluebells', 5, ['all'], ['wildflower']],
  ['poppies', 4, ['all'], ['wildflower']],
  ['grass', 1, ['all', 'autumn', 'winter'], ['bend']],
  ['seedgrass', 3, ['all'], ['bend']],
  ['flowerrock', 2, ['all', 'winter'], ['sit']],
  ['stepping', 2, ['all', 'winter'], ['path']],
  ['logplanter', 3, ['all', 'winter'], ['sit']],
  ['lotus', 2, ['all', 'autumn'], ['pond']],
  ['picket', 2, ['all', 'winter'], ['garden']],
  ['gate', 2, ['all', 'winter'], ['door', 'open']],
  ['signpost', 2, ['all'], ['read', 'path']],
  ['bench', 2, ['all', 'autumn', 'winter'], ['sit', 'rest']],
  ['swing', 2, ['all'], ['play', 'sit']],
  ['lantern', 2, ['all'], ['light'], true],
  ['tulipLamp', 1, ['all', 'winter'], ['light'], true],
  ['birdhouse', 2, ['all', 'winter'], ['garden']],
  ['arch', 2, ['all', 'autumn', 'winter'], ['entrance', 'walk through']],
  ['trellis', 1, ['all', 'autumn', 'winter'], ['wall', 'climb']],
  ['planter', 2, ['all', 'winter'], ['garden']],
  ['barrelplanter', 1, ['all', 'autumn', 'winter'], ['garden', 'break']],
  ['flowercart', 1, ['all'], ['shop']],
  ['wheelbarrow', 1, ['all', 'winter'], ['garden', 'push']],
  ['wateringcan', 1, ['all'], ['tool', 'water']],
  ['picnic', 2, ['all'], ['eat', 'rest']],
  ['frog', 1, ['all', 'winter'], ['garden']],
  ['windmill', 1, ['all', 'winter'], ['landmark', 'wind']],
  ['hives', 1, ['all', 'winter'], ['honey', 'farm']],
  ['stand', 1, ['all', 'autumn', 'winter'], ['shop', 'gathering']],
];

// ---------- backgrounds ----------
// Rows of flowers across a field (bands of colour following the land, each topped with little rounded heads),
// farther rows thinner: the flower fields' own layer.
function flowerRows(seed, { w = 640, base = 20, amp = 10, ramps, ground, rows = 6, rowH = 7, tone = 0.8, alpha, K = 2 }) {
  const r = seeded(seed);
  const shapes = [];
  const add = (s) => {
    const o = { id: `s${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = o.pts.map(([x, y]) => [round(x * 10) / 10, round(y * 10) / 10]);
    shapes.push(o);
    return o;
  };
  const f = pwave(r, w, K);
  const top = (x) => -base - amp * f(x);
  const pts = [[0, 160]];
  for (let x = 0; x <= w + 0.1; x += 8) pts.push([x, top(x)]);
  pts.push([w, 160]);
  const field = add({ name: 'Field', type: 'path', pts, sharp: [0, pts.length - 1], ramp: ground, tone: tone + 0.3, shade: 0.4, rim: 0.3, alpha });
  let d = 2;
  for (let k = 0; k < rows; k++) {
    const h = rowH * (0.6 + k * 0.22);
    const upper = [];
    for (let x = 0; x <= w + 0.1; x += 6) upper.push([x, top(x) + d - (k % 2 ? 0.6 : 0) - Math.abs(Math.sin(x * (0.5 - k * 0.04))) * (1.2 + k * 0.4)]);
    const lower = [];
    for (let x = w; x >= -0.1; x -= 8) lower.push([x, top(x) + d + h]);
    add({ name: 'Flower row', type: 'path', pts: [...upper, ...lower], soft: false, ramp: ramps[k % ramps.length], tone: tone - 0.1 + (k % 2) * 0.15, shade: 0.4, rim: 0.4, alpha, clip: field.id, texture: k > 2 ? 'scales' : undefined, seed: r.int(1, 99) });
    d += h + 2.4 + k * 0.6;
    add({ name: 'Green between', type: 'line', pts: lower.slice().reverse().map(([x, y]) => [x, y + 1.2]), ramp: ground, tone: tone + 0.6, w: 2 + k * 0.4, alpha, clip: field.id });
  }
  return shapes;
}
const SKY = skies({
  dawn: ['#9a90d4', '#f6b4cc', '#ffe2c4'],
  day: ['#86c4f2', '#c4e6fa', '#fff4e6'],
  golden: ['#90aee2', '#f8c4a0', '#ffe8b8'],
  dusk: ['#6a4e9e', '#d27eaa', '#ffbc96'],
  night: ['#22204e', '#3e3a7e', '#7a62a8'],
});
const SEASONS = {
  spring: { swap: { flowers_leaf: 'flowers_grass' } },
  autumn: { swap: { flowers_leaf: 'flowers_autumn', flowers_grass: 'flowers_gold', flowers_pink: 'flowers_autumn', flowers_lilac: 'flowers_red', flowers_sky: 'flowers_gold' } },
  winter: { swap: { flowers_leaf: 'flowers_snow', flowers_grass: 'flowers_snow', flowers_pink: 'flowers_snow', flowers_butter: 'flowers_snow', flowers_lilac: 'flowers_snow', flowers_red: 'flowers_snow', flowers_sky: 'flowers_snow', flowers_peach: 'flowers_snow' } },
};
const W = 640;
// (a windmill's silhouette on a far hill)
const millOn = (x, y, s = 1) => [
  { id: 'm1', name: 'Far windmill', type: 'path', pts: [[x - 7 * s, y], [x - 5 * s, y - 26 * s], [x + 5 * s, y - 26 * s], [x + 7 * s, y]], soft: false, ramp: 'cream', tone: 1.2, shade: 0.3, rim: 0.2 },
  { id: 'm2', name: 'Far windmill cap', type: 'path', pts: [[x - 7 * s, y - 25 * s], [x, y - 33 * s], [x + 7 * s, y - 25 * s]], soft: false, ramp: 'flowers_red', tone: 1.4, shade: 0.3 },
  { id: 'm3', name: 'Far sails', type: 'line', pts: [[x - 14 * s, y - 42 * s], [x + 14 * s, y - 16 * s]], ramp: 'flowers_wood', tone: 1.6, w: 2.4 * s },
  { id: 'm4', name: 'Far sails', type: 'line', pts: [[x - 14 * s, y - 16 * s], [x + 14 * s, y - 42 * s]], ramp: 'flowers_wood', tone: 1.6, w: 2.4 * s },
];
export const BACKGROUNDS = [
  () => bgSet({
    id: 'tulip_rows', name: 'Tulip rows', theme: THEME, tags: ['rows', 'windmill', 'open'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 200, w: W, haze: 0.08, shapes: clouds(41, { w: W, n: 4, y: -120 }) },
      { id: 'far_hills', depth: 0.22, scroll: 0.28, y: 248, w: W, haze: 0.32, shapes: [...hills(42, { w: W, base: 22, amp: 12, ramp: 'flowers_grass', tone: 1.5, trees: 6, treeRamp: 'flowers_leaf', treeTone: 1.4 }), ...millOn(470, -32, 1)] },
      { id: 'far_rows', depth: 0.4, scroll: 0.42, y: 278, w: W, haze: 0.16, shapes: flowerRows(43, { w: W, base: 16, amp: 6, ramps: ['flowers_pink', 'flowers_butter', 'flowers_red', 'flowers_lilac'], ground: 'flowers_grass', rows: 5, rowH: 3.4, tone: 0.9 }) },
      { id: 'near_rows', depth: 0.65, scroll: 0.65, y: 318, w: W, haze: 0.04, shapes: flowerRows(44, { w: W, base: 22, amp: 8, ramps: ['flowers_butter', 'flowers_pink', 'flowers_lilac', 'flowers_red'], ground: 'flowers_grass', rows: 5, rowH: 6, tone: 0.75 }) },
      { id: 'meadow', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(45, { w: W, h: 22, ramp: 'flowers_grass', tone: 1, flowers: 26, flowerRamps: ['flowers_pink', 'flowers_butter', 'flowers_red', 'cream'] }) },
    ],
    fog: [{ between: ['far_hills', 'far_rows'], y: 262, h: 22, colour: '#fff4f6', alpha: 0.3 }],
    foreground: [{ id: 'tulip_frame', scroll: 1.3, y: 360, w: W, shapes: frame(46, { w: W, ramp: 'flowers_shade', kind: 'leaves', hang: false }) }],
  }),
  () => bgSet({
    id: 'lavender_hills', name: 'Lavender hills', theme: THEME, tags: ['lavender', 'hills', 'rows'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 190, w: W, haze: 0.08, shapes: clouds(51, { w: W, n: 3, y: -110, size: 1.2 }) },
      { id: 'mountains', depth: 0.15, scroll: 0.2, y: 238, w: W, haze: 0.5, shapes: mountains(52, { w: W, base: 18, amp: 40, ramp: 'flowers_lilac', tone: 1.4, snowRamp: 'cream' }) },
      { id: 'far_lavender', depth: 0.35, scroll: 0.38, y: 270, w: W, haze: 0.2, shapes: flowerRows(53, { w: W, base: 26, amp: 16, ramps: ['flowers_lilac', 'flowers_lilac', 'flowers_pink'], ground: 'flowers_grass', rows: 6, rowH: 3, tone: 1, K: 3 }) },
      { id: 'mid_trees', depth: 0.55, scroll: 0.55, y: 300, w: W, haze: 0.08, shapes: grove(54, { w: W, n: 3, h: 70, ramp: 'flowers_leaf', ramp2: 'flowers_grass', trunkRamp: 'flowers_wood', groundRamp: 'flowers_grass', tone: 1.15, kind: 'tall', ground: 10 }) },
      { id: 'near_lavender', depth: 0.75, scroll: 0.75, y: 330, w: W, haze: 0.02, shapes: flowerRows(55, { w: W, base: 24, amp: 10, ramps: ['flowers_lilac', 'flowers_lilac', 'flowers_sky'], ground: 'flowers_leaf', rows: 4, rowH: 8, tone: 0.75, K: 2 }) },
    ],
    fog: [{ between: ['mountains', 'far_lavender'], y: 248, h: 24, colour: '#f8f0ff', alpha: 0.34 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(56, { w: W, ramp: 'flowers_shade', kind: 'grass', hang: false }) }],
  }),
  () => bgSet({
    id: 'wildflower_slope', name: 'Wildflower slope', theme: THEME, tags: ['wildflowers', 'blossom trees'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 210, w: W, haze: 0.08, shapes: clouds(61, { w: W, n: 4, y: -130, size: 0.9 }) },
      { id: 'far_hills', depth: 0.25, scroll: 0.3, y: 256, w: W, haze: 0.3, shapes: hills(62, { w: W, base: 30, amp: 20, ramp: 'flowers_grass', tone: 1.5, K: 3, trees: 6, treeRamp: 'flowers_pink', treeTone: 1, fields: 2, hedgeRamp: 'flowers_leaf', patches: ['flowers_pink', 'flowers_butter'] }) },
      { id: 'blossom_grove', depth: 0.55, scroll: 0.55, y: 304, w: W, haze: 0.06, shapes: grove(63, { w: W, n: 4, h: 84, ramp: 'flowers_leaf', ramp2: 'flowers_pink', trunkRamp: 'flowers_wood', groundRamp: 'flowers_grass', tone: 1.1, kind: 'blossom', ground: 12 }) },
      { id: 'slope', depth: 0.8, scroll: 0.8, y: 360, w: W, haze: 0, shapes: hills(64, { w: W, base: 30, amp: 12, ramp: 'flowers_grass', tone: 1.05, K: 2, texture: 'leaves', patches: ['flowers_pink', 'flowers_butter', 'flowers_lilac', 'cream', 'flowers_red'] }) },
    ],
    fog: [{ between: ['far_hills', 'blossom_grove'], y: 270, h: 20, colour: '#fff4f8', alpha: 0.26 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.25, y: 360, w: W, shapes: frame(65, { w: W, ramp: 'flowers_shade', kind: 'leaves', hang: true }) }],
    glows: glowPoints(66, { w: W, n: 10, y0: 250, y1: 330, c: '#fff0a8', r: 9 }),
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('flowers_petal_breeze', 'Petals on the breeze', { ...T, dur: 5, loop: true, cat: 'ambient', size: 'big', tags: ['petals', 'wind'], layers: [
    ...loopDrift('petals', { name: 'Pink petals', color: '#f4a3c2', core: '#ffe8f0', n: 10, s: 4, spread: 110, fall: 26, sway: 18, swayHz: 0.6, dur: 5, y: -60, seed: 3, spin: 1.5 }),
    ...loopDrift('petals', { name: 'Butter petals', color: '#ffe08a', core: '#fffbe8', n: 5, s: 3.4, spread: 100, fall: 20, sway: 14, swayHz: 0.7, dur: 5, y: -54, seed: 9, spin: 1.8 }),
  ] }),
  fx('flowers_sweet_air', 'Sweet air (pollen and glints)', { ...T, dur: 5, loop: true, cat: 'ambient', size: 'big', tags: ['pollen', 'sun'], layers: [
    ...loopDrift('motes', { name: 'Pollen', color: '#ffe08a', core: '#fffbe8', n: 12, s: 4.6, spread: 90, rise: 16, sway: 7, swayHz: 0.4, dur: 5, y: -40, seed: 5, a0: 0.85, a1: 0.6 }),
    ...loopDrift('sparkles', { name: 'Glints', color: '#ffd8e8', core: '#ffffff', n: 5, s: 3, spread: 80, rise: 10, dur: 5, y: -50, seed: 11, a0: 0.8, a1: 0.3 }),
  ] }),
  fx('flowers_lavender_motes', 'Lavender haze', { ...T, dur: 6, loop: true, cat: 'ambient', size: 'big', tags: ['lavender', 'calm'], layers: [
    ...loopDrift('motes', { name: 'Lilac motes', color: '#c8b0f0', core: '#f6f0ff', n: 10, s: 5, spread: 100, rise: 20, sway: 9, swayHz: 0.35, dur: 6, y: -30, seed: 7, a0: 0.75, a1: 0.5 }),
  ] }),
  fx('flowers_blossom_rain', 'Blossom rain', { ...T, dur: 5, loop: true, cat: 'weather', size: 'big', tags: ['petals', 'spring'], layers: [
    ...loopDrift('petals', { name: 'Blossom', color: '#f8b8d0', core: '#fff2f6', n: 16, s: 4, spread: 160, fall: 70, sway: 16, swayHz: 0.55, dur: 5, y: -110, seed: 13, spin: 1.6 }),
    ...loopDrift('petals', { name: 'White petals', color: '#fffaf4', core: '#ffeef4', n: 8, s: 3.2, spread: 160, fall: 60, sway: 12, swayHz: 0.7, dur: 5, y: -120, seed: 17, spin: 2 }),
  ] }),
  fx('flowers_bloom_ring', 'Blooming ring', { ...T, dur: 1.1, cat: 'heal', element: 'nature', size: 'hit', tags: ['heal', 'flowers'], layers: [
    glow({ name: 'Floor glow', t0: 0, t1: 0.7, y: 0, squash: 0.35, s0: 8, s1: 34, a0: 0.6, a1: 0, color: '#f4a3c2', core: '#fff4f8' }),
    ring({ t0: 0, t1: 0.75, y: 0, squash: 0.35, s0: 6, s1: 40, a0: 0.9, a1: 0, thick: 5.5, color: '#f4a3c2', core: '#ffffff' }),
    bloomL({ t0: 0.08, t1: 0.7, y: -18, n: 5, s0: 5, s1: 18, a0: 1, a1: 0, open: 0.7, color: '#ffe08a', r0: 0, r1: 60 }),
    drift('petals', { name: 'Petals rising', color: '#f4a3c2', core: '#ffe8f0', n: 9, s: 4, spread: 34, rise: 30, sway: 6, dur: 1.1, t0: 0.1, y: -4, seed: 21, stagger: 0.25, a0: 1, a1: 0.7 }),
    sparkles({ t0: 0.2, t1: 1.1, y: -14, n: 6, s0: 3.4, s1: 2, a0: 1, a1: 0.3, spread0: 4, spread1: 26, rise: 22, color: '#fff2c0', core: '#ffffff', seed: 23 }),
  ] }),
  fx('flowers_nectar_pickup', 'Nectar drop', { ...T, dur: 0.9, cat: 'pickup', element: 'nature', size: 'tap', tags: ['gather', 'honey'], layers: [
    glow({ name: 'Golden glow', t0: 0, t1: 0.5, y: -12, s0: 5, s1: 18, a0: 0.95, a1: 0, color: '#ffd06a', core: '#fffbe8' }),
    star({ t0: 0.02, t1: 0.3, y: -12, n: 6, s0: 4, s1: 15, a0: 1, a1: 0, color: '#fff2c0', r0: 0, r1: 25 }),
    sparkles({ t0: 0.08, t1: 0.9, y: -12, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 20, rise: 18, color: '#ffe08a', core: '#ffffff', seed: 31 }),
  ] }),
  fx('flowers_crown_buff', 'Flower crown', { ...T, dur: 1.4, cat: 'buff', element: 'nature', size: 'hit', tags: ['buff', 'charm'], layers: [
    ring({ name: 'Crown ring', t0: 0, t1: 0.8, y: -46, squash: 0.35, s0: 4, s1: 14, a0: 1, a1: 0, thick: 3.4, color: '#f4a3c2', core: '#ffffff' }),
    drift('petals', { name: 'Crown petals', color: '#f4a3c2', core: '#ffe8f0', n: 8, s: 3.4, spread: 14, rise: 6, sway: 3, dur: 1.4, y: -46, seed: 41, stagger: 0.2, squash: 0.35, a0: 1, a1: 0.6 }),
    drift('petals', { name: 'Butter petals', color: '#ffe08a', core: '#fffbe8', n: 5, s: 3, spread: 13, rise: 8, sway: 3, dur: 1.4, y: -47, seed: 43, stagger: 0.3, squash: 0.35, a0: 1, a1: 0.6 }),
    sparkles({ t0: 0.2, t1: 1.4, y: -46, n: 5, s0: 3, s1: 2, a0: 1, a1: 0.2, spread0: 4, spread1: 16, rise: 10, color: '#fff2c0', core: '#ffffff', seed: 45 }),
  ] }),
];
