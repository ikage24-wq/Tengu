// The Towns and homes pack's garden and yard things (docs/library.md): planters (half barrels, stone troughs,
// urns), hanging baskets, barrels and rain barrels, crates of produce, carts and wheelbarrows with their loads, a
// bicycle with a basket, garden gnomes, wood piles, bird baths, clipped topiary, street trees, a telephone box, a
// weather vane, milk churns, a stoop of steps with pots, hedges. Each a family with styles, in the studio's piece
// format for the game's painter, seeded, never Math.random. Seasons where it's outdoors (spring tulips, autumn
// colours, snow and evergreens in winter); a lit look at night where it gives light.
import { hollySprig } from '../meadow/kit.js';
import { start, finish, rrect, arcPts, ribbonOf, spine, heartPts, starPts, plank, block, post, leg, nail, knob, seam, shadeIn, glint, glassIn, glowAt, LIT, snowCap, snowMound, footTuft, litter, bloom, leaf, unionPts, lumpPts, leafPts, lerp, sd, DEG } from './kit.js';

const { sin, cos, abs, round, max, min, PI } = Math;
const snowR = (pal) => pal.snow ?? 'sky';
const bloomOf = (pal, season, k = 0) => (season === 'autumn' ? (k % 2 ? pal.autumn2 ?? 'butter' : pal.autumn ?? 'peach') : k % 2 ? pal.bloom2 ?? 'butter' : pal.bloom ?? 'rose');
// A ring (a tyre, a hoop): its outer edge round one way and its hole the other, so the hole stays clear.
export function ringPts(cx, cy, ro, ri, n = 24, a0 = 90) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = (a0 + (i / n) * 360) * DEG;
    out.push([cx + cos(a) * ro, cy + sin(a) * ro]);
  }
  for (let i = n; i >= 0; i--) {
    const a = (a0 + (i / n) * 360) * DEG;
    out.push([cx + cos(a) * ri, cy + sin(a) * ri]);
  }
  return out;
}
// A mound of leaves with flowers on it (a planter's, a basket's): returns nothing.
function flowerMound(add, r, x, y, w, h, pal, season, { n = 3, kinds = ['wild'], trail = 0 } = {}) {
  if (season === 'winter') {
    for (let k = 0; k < 3; k++) leaf(add, x + (k - 1) * w * 0.22, y, h * 0.9, h * 0.28, -90 + (k - 1) * 40, pal.ever ?? pal.leaf ?? 'leaf', { tone: 1.6 + (k % 2) * 0.3, rib: false, cast: 0.3 });
    add({ name: 'Berry', type: 'ellipse', e: { cx: x + 1.5, cy: y - h * 0.5, rx: 1.8, ry: 1.7 }, ramp: pal.berry ?? 'coral', tone: 0.7, shade: 0.4, gloss: 0.6, cast: 0.35 });
    snowCap(add, r, [[x - w / 2, y + 0.6], [x - w * 0.15, y - h * 0.32], [x + w * 0.2, y - h * 0.3], [x + w / 2, y + 0.6]], snowR(pal), { th: 2.2, drips: 1, name: 'Snow in the pot' });
    return;
  }
  const cs = [];
  for (let k = 0; k < 5; k++) cs.push({ x: x + (k - 2) * w * 0.2, y: y - h * 0.45 - sin((k / 4) * PI) * h * 0.3, r: w * 0.2 });
  add({ name: 'Leaves', type: 'path', pts: unionPts(cs, 30, y + 1), ramp: season === 'autumn' ? pal.leafAutumn ?? pal.leaf ?? 'leaf' : pal.leaf ?? 'leaf', tone: 1, shade: 0.6, rim: 0.45, texture: 'leaves', seed: sd(r), cast: 0.35 });
  for (let k = 0; k < trail; k++) {
    const s = k % 2 ? 1 : -1;
    add({ name: 'Trailing stem', type: 'path', pts: ribbonOf(spine(x + s * w * 0.42, y - 1, h * 1.1, 90 - s * 20, s * 30, 4), 3, 1.2), ramp: pal.leaf ?? 'leaf', tone: 1.2, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.35 });
  }
  for (let k = 0; k < n; k++) {
    const t = n === 1 ? 0.5 : k / (n - 1);
    bloom(add, r, x - w * 0.32 + t * w * 0.64 + r.range(-1, 1), y - h * (0.75 + (k % 2) * 0.25), max(2.4, w * 0.11), kinds[k % kinds.length], bloomOf(pal, season, k), { tone: 0.45, plain: true, cast: 0.35, centre: k % 2 ? 'cream' : 'butter' });
  }
}

// A planter: barrel (a half barrel of staves and hoops), trough (a long stone trough), urn (a stone urn on its foot).
export function planter(seed, { pal, style = 'barrel', season = 'all', name } = {}) {
  const woodR = pal.wood ?? 'walnut';
  const { data, add, r } = start(seed, name ?? 'Planter', { cat: 'Planters', main: style === 'barrel' ? woodR : pal.stone ?? 'stone', accent: pal.leaf ?? 'leaf' });
  if (style === 'barrel') {
    const W = r.range(30, 34);
    flowerMound(add, r, 0, -17, W, 14, pal, season, { n: 3, kinds: season === 'spring' ? ['poppy'] : ['wild', 'cosmos'], trail: 2 });
    const b = add({ name: 'Half barrel', type: 'path', pts: [[-W / 2, -18], [W / 2, -18], [W / 2 - 1.6, -1], [W / 2 - 3, 0], [-W / 2 + 3, 0], [-W / 2 + 1.6, -1]], sharp: [0, 1], ramp: woodR, tone: 1, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.45 });
    for (const yy of [-15, -4.5]) add({ name: 'Hoop', type: 'path', pts: rrect(-W / 2 - 0.5, yy - 1.2, W / 2 + 0.5, yy + 1.2, 0.6), soft: false, ramp: pal.metal ?? 'iron', tone: 1.1, shade: 0.35, rim: 0.4, gloss: 0.3, clip: b.id });
    for (const x of [-W * 0.22, W * 0.06, W * 0.32]) seam(add, [[x, -18], [x + 0.3, 0]], woodR, { tone: 2.6, w: 0.6, clip: b.id, name: 'Stave' });
    data.contact = { w: W + 4, a: 0.3 };
  } else if (style === 'trough') {
    const W = r.range(54, 62);
    for (let k = 0; k < 4; k++) {
      const x = -W * 0.36 + k * W * 0.24;
      if (season === 'winter') continue;
      const lav = season !== 'autumn' && k % 2 === 0;
      if (lav) for (let j = 0; j < 3; j++) add({ name: 'Lavender spike', type: 'path', pts: ribbonOf(spine(x + (j - 1) * 2.4, -12, r.range(10, 13), -90 + (j - 1) * 14, 0, 4), 2.6, 1.4), sharp: [4], ramp: pal.lavender ?? 'lavender', tone: 0.8 + j * 0.15, shade: 0.5, rim: 0.4, texture: 'scales', seed: sd(r), cast: 0.3 });
      else flowerMound(add, r, x, -12, 13, 10, pal, season, { n: 1, kinds: ['daisy'] });
    }
    if (season === 'winter') {
      flowerMound(add, r, 0, -12, W * 0.6, 10, pal, season);
      hollySprig(add, r, -W * 0.3, -13, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
      hollySprig(add, r, W * 0.32, -13, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
    }
    add({ name: 'Trough', type: 'path', pts: rrect(-W / 2, -14, W / 2, 0, 2), soft: false, ramp: pal.stone ?? 'stone', tone: 1, shade: 0.6, rim: 0.45, texture: 'blocks', seed: sd(r), cast: 0.45 });
    add({ name: 'Trough lip', type: 'path', pts: rrect(-W / 2 - 1.5, -15.5, W / 2 + 1.5, -12, 1.6), soft: false, ramp: pal.stone ?? 'stone', tone: 0.65, shade: 0.45, rim: 0.55, texture: 'speckle', seed: sd(r), cast: 0.4 });
    if (season !== 'winter') add({ name: 'Moss', type: 'path', pts: [[W / 2 - 14, -15.2], [W / 2 - 9, -17], [W / 2 - 3, -15.6], [W / 2 - 4, -13]], ramp: pal.leaf ?? 'leaf', tone: 0.85, shade: 0.4, rim: 0.4, texture: 'leaves', seed: sd(r) });
    data.contact = { w: W + 4, a: 0.28 };
  } else {
    flowerMound(add, r, 0, -27, 26, 14, pal, season, { n: 3, kinds: ['wild'], trail: 2 });
    add({ name: 'Foot', type: 'path', pts: [[0, 0], [-8, 0], [-8, -3], [-4, -5], [-3, -11], [0, -11]], mirror: true, sharp: [1, 2], ramp: pal.stone ?? 'stone', tone: 1.1, shade: 0.55, rim: 0.45, texture: 'speckle', seed: sd(r) });
    add({ name: 'Urn', type: 'path', pts: [[0, -10], [-5, -10], [-11, -16], [-13, -22], [-14, -27], [0, -27]], mirror: true, ramp: pal.stone ?? 'stone', tone: 0.85, shade: 0.6, rim: 0.5, gloss: 0.15, texture: 'speckle', seed: sd(r), cast: 0.4 });
    add({ name: 'Urn lip', type: 'path', pts: rrect(-15, -29.5, 15, -26, 1.6), soft: false, ramp: pal.stone ?? 'stone', tone: 0.6, shade: 0.45, rim: 0.55, cast: 0.4 });
    add({ name: 'Garland', type: 'line', pts: [[-11, -20], [-5, -17], [0, -18.5], [5, -17], [11, -20]], ramp: pal.stone ?? 'stone', tone: 2.4, w: 1.1 });
    if (season === 'winter') hollySprig(add, r, 6, -19, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
    data.contact = { w: 22, a: 0.3 };
  }
  if (season === 'autumn' && style !== 'urn') litter(add, r, 0, 30, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 3);
  return finish(data, { season, tags: ['garden', 'flowers', style] });
}

// A hanging basket on a wall bracket: three chains, a mossy round basket, a mound of flowers spilling over (it
// swings a little on its chains).
export function hangingBasket(seed, { pal, season = 'all', name } = {}) {
  const m = pal.metal ?? 'iron';
  const { data, add, r } = start(seed, name ?? 'Hanging basket', { cat: 'Planters', main: pal.rope ?? 'sand', accent: pal.leaf ?? 'leaf', rests: 'wall' });
  add({ name: 'Wall plate', type: 'path', pts: rrect(-2.4, -7, 2.4, 7, 1), soft: false, ramp: m, tone: 1.2, shade: 0.45, rim: 0.4, gloss: 0.3 });
  add({ name: 'Bracket', type: 'path', pts: rrect(0, -2.6, 24, -0.4, 0.9), soft: false, ramp: m, tone: 1, shade: 0.4, rim: 0.5, cast: 0.4 });
  add({ name: 'Brace', type: 'path', pts: ribbonOf([[1.5, 5], [7, 3], [13, -0.5]], 1.6, 1), ramp: m, tone: 1.1, shade: 0.4, rim: 0.4, cast: 0.35 });
  const cx = 18;
  const ids = [];
  for (const dx of [-7, 0, 7]) ids.push(add({ name: 'Chain', type: 'line', pts: [[cx, -0.5], [cx + dx, 12]], ramp: m, tone: 1.6, w: 0.8 }).id);
  const before = data.shapes.length;
  flowerMound(add, r, cx, 13, 20, 9, pal, season, { n: 3, kinds: ['wild', 'cosmos'], trail: 2 });
  ids.push(add({ name: 'Basket', type: 'path', pts: [[cx - 10, 12], [cx + 10, 12], ...arcPts(cx, 12, 10, 9, 0, 180, 10).slice(1)], ramp: pal.rope ?? 'sand', tone: 0.9, shade: 0.6, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.45 }).id);
  ids.push(add({ name: 'Moss lining', type: 'path', pts: rrect(cx - 10.6, 11, cx + 10.6, 13.6, 1.2), soft: false, ramp: pal.leaf ?? 'leaf', tone: 1.5, shade: 0.4, rim: 0.35, texture: 'leaves', seed: sd(r), cast: 0.3 }).id);
  for (const s of data.shapes.slice(before)) if (!ids.includes(s.id)) ids.push(s.id);
  return finish(data, { season, moves: { kind: 'pendulum', pivot: [cx, -1.5], parts: ids, period: 1.8, amount: 4 }, tags: ['garden', 'flowers', 'hang'] });
}

// Barrels: one barrel (staves, hoops, a lid), a pair with a little keg on top, or a rain barrel (a lid, a tap, a
// watering can beside it). They break (breakable).
export function barrels(seed, { pal, style = 'single', season = 'all', name } = {}) {
  const woodR = pal.barrel ?? pal.wood ?? 'walnut';
  const { data, add, r } = start(seed, name ?? 'Barrel', { cat: 'Barrels', main: woodR, accent: pal.metal ?? 'iron' });
  const barrel = (x, w, h, y0 = 0, lid = true) => {
    const b = add({ name: 'Barrel', type: 'path', pts: [[x - w * 0.42, y0], [x - w / 2, y0 - h * 0.5], [x - w * 0.42, y0 - h], [x + w * 0.42, y0 - h], [x + w / 2, y0 - h * 0.5], [x + w * 0.42, y0]], sharp: [0, 2, 3, 5], ramp: woodR, tone: 1, shade: 0.6, rim: 0.45, gloss: 0.1, texture: 'grain', seed: sd(r), cast: 0.45 });
    for (const t of [0.18, 0.8]) add({ name: 'Hoop', type: 'path', pts: rrect(x - w / 2 - 1, y0 - h * t - 1.2, x + w / 2 + 1, y0 - h * t + 1.2, 0.5), soft: false, ramp: pal.metal ?? 'iron', tone: 1.1, shade: 0.35, rim: 0.4, gloss: 0.3, clip: b.id });
    if (lid) add({ name: 'Lid', type: 'path', pts: rrect(x - w * 0.44, y0 - h - 1.6, x + w * 0.44, y0 - h + 0.8, 1), soft: false, ramp: woodR, tone: 0.65, shade: 0.4, rim: 0.5, cast: 0.35 });
    return b;
  };
  if (style === 'pair') {
    barrel(-11, 20, 26);
    barrel(11, 21, 27);
    barrel(1, 14, 16, -27);
    data.contact = { w: 46, a: 0.3 };
  } else if (style === 'rain') {
    barrel(0, 24, 32);
    add({ name: 'Tap', type: 'path', pts: [[9, -9.5], [15, -9.5], [15, -6.5], [13.4, -6.5], [13.4, -4], [12, -4], [12, -6.5], [9, -6.5]], sharp: [0, 1, 2, 3, 4, 5, 6, 7], ramp: pal.brass ?? 'brass', tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.4 });
    knob(add, 0, -34, 1.8, pal.metal ?? 'iron', { name: 'Lid knob' });
    if (season !== 'winter') {
      add({ name: 'Puddle', type: 'ellipse', e: { cx: 14, cy: -0.5, rx: 7, ry: 1.4 }, ramp: pal.water ?? 'sky', tone: 0.8, shade: 0.2, gloss: 0.6, alpha: 0.85, outline: false });
      footTuft(add, r, -10, 8, 6, pal.leaf ?? 'leaf', { tone: 0.8 });
    }
    // (a watering can at its foot)
    const cx = -20;
    add({ name: 'Can spout', type: 'path', pts: ribbonOf(spine(cx - 5, -6, 11, -150, 0, 3), 1.8, 1.2), ramp: pal.can ?? 'sage', tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Rose', type: 'ellipse', e: { cx: cx - 14.6, cy: -11.6, rx: 1.6, ry: 2.2, a: -30 }, ramp: pal.can ?? 'sage', tone: 0.8, shade: 0.4 });
    add({ name: 'Can handle', type: 'path', pts: ribbonOf(arcPts(cx + 1, -12, 5, 4.6, 180, 360, 8), 1.6, 1.6), ramp: pal.can ?? 'sage', tone: 1, shade: 0.4, rim: 0.4 });
    add({ name: 'Watering can', type: 'path', pts: rrect(cx - 6, -12, cx + 6, 0, 2.6), soft: false, ramp: pal.can ?? 'sage', tone: 0.8, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.4 });
    if (season === 'winter') snowCap(add, r, [[-10.6, -33.4], [0, -34.2], [10.6, -33.4]], snowR(pal), { th: 2.4, drips: 1 });
    data.contact = { w: 48, a: 0.3 };
  } else {
    barrel(0, 24, 32);
    if (season === 'winter') snowCap(add, r, [[-10.6, -33.4], [0, -34.2], [10.6, -33.4]], snowR(pal), { th: 2.4, drips: 1 });
    data.contact = { w: 28, a: 0.3 };
  }
  return finish(data, { season, moves: style === 'rain' ? undefined : { kind: 'breakable' }, tags: ['barrel', 'break', 'storage'] });
}

// Crates: a crate (or two stacked, the top one turned) of slats, filled with apples, cabbages, carrots, bottles,
// or straw. They break (breakable).
export function crates(seed, { pal, load = 'apples', stack = false, season = 'all', name } = {}) {
  const woodR = pal.crate ?? pal.wood ?? 'walnut';
  const { data, add, r } = start(seed, name ?? 'Crate', { cat: 'Crates', main: woodR, accent: pal.fruit ?? 'coral' });
  const crate = (x, y0, w, h, fill) => {
    if (fill) {
      const top = y0 - h;
      if (fill === 'apples' || fill === 'oranges') {
        const n = round(w / 6.4);
        for (let k = 0; k < n; k++) add({ name: fill === 'apples' ? 'Apple' : 'Orange', type: 'ellipse', e: { cx: x - w / 2 + 3.6 + k * ((w - 7.2) / (n - 1)), cy: top - 1.2 - (k % 2) * 1.2, rx: 3.3, ry: 3.1 }, ramp: fill === 'apples' ? pal.fruit ?? 'coral' : pal.fruit2 ?? 'peach', tone: 0.75 + (k % 2) * 0.2, shade: 0.5, rim: 0.4, gloss: 0.6, cast: 0.4 });
        for (let k = 0; k < n - 1; k += 2) add({ name: 'Stalk leaf', type: 'path', pts: leafPts(x - w / 2 + 6.5 + k * ((w - 7.2) / (n - 1)), top - 4, 3.6, 1.3, -40, 0.3), ramp: pal.leaf ?? 'leaf', tone: 0.8, shade: 0.4, rim: 0.3 });
      } else if (fill === 'cabbages') {
        for (let k = 0; k < 3; k++) {
          const cx = x - w * 0.3 + k * w * 0.3;
          const c = add({ name: 'Cabbage', type: 'path', pts: lumpPts(r, cx, top - 2, 5.4, 4.6, 0.08, 12), ramp: pal.veg ?? pal.leaf ?? 'leaf', tone: 0.7 + (k % 2) * 0.2, shade: 0.55, rim: 0.45, gloss: 0.15, cast: 0.4 });
          seam(add, arcPts(cx + 1, top - 1, 3.2, 3.6, 200, 330, 5), pal.veg ?? pal.leaf ?? 'leaf', { tone: 2.4, w: 0.7, clip: c.id, name: 'Leaf fold' });
        }
      } else if (fill === 'carrots') {
        for (let k = 0; k < 5; k++) {
          const cx = x - w * 0.36 + k * w * 0.18;
          add({ name: 'Carrot tops', type: 'path', pts: ribbonOf(spine(cx, top, 7, -90 + (k - 2) * 12, (k - 2) * 8, 3), 3, 0.8), sharp: [3], ramp: pal.leaf ?? 'leaf', tone: 0.8 + (k % 2) * 0.3, shade: 0.4, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.3 });
          add({ name: 'Carrot', type: 'ellipse', e: { cx, cy: top + 1, rx: 2.4, ry: 2.2 }, ramp: pal.carrot ?? 'peach', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.3 });
        }
      } else if (fill === 'bottles') {
        for (let k = 0; k < 4; k++) {
          const cx = x - w * 0.33 + k * w * 0.22;
          add({ name: 'Bottle', type: 'path', pts: [[0, top + 1], [-2.6, top + 1], [-2.6, top - 4], [-1, top - 6.5], [-1, top - 9], [0, top - 9]].map(([px, py]) => [cx + px, py]).concat([[cx + 1, top - 9], [cx + 1, top - 6.5], [cx + 2.6, top - 4], [cx + 2.6, top + 1]]), ramp: k % 2 ? pal.bottle ?? 'sage' : pal.bottle2 ?? 'sky', tone: 0.7, shade: 0.45, rim: 0.4, gloss: 0.7, cast: 0.35 });
        }
      } else {
        add({ name: 'Straw', type: 'path', pts: [[x - w / 2 + 1, top + 1], [x - w * 0.3, top - 3], [x - w * 0.05, top - 1.5], [x + w * 0.2, top - 3.4], [x + w / 2 - 1, top + 1]], ramp: pal.hay ?? 'butter', tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
      }
    }
    const c = add({ name: 'Crate', type: 'path', pts: rrect(x - w / 2, y0 - h, x + w / 2, y0, 1), soft: false, ramp: woodR, tone: 1, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.45 });
    for (const t of [0.34, 0.67]) seam(add, [[x - w / 2, y0 - h * t], [x + w / 2, y0 - h * t]], woodR, { tone: 2.8, w: 0.8, clip: c.id, name: 'Slat gap' });
    for (const s of [-1, 1]) add({ name: 'Corner post', type: 'path', pts: rrect(x + s * (w / 2 - 2) - 2, y0 - h, x + s * (w / 2 - 2) + 2, y0, 0.6), soft: false, ramp: woodR, tone: 0.75, shade: 0.4, rim: 0.4, clip: c.id });
    nail(add, x - w / 2 + 2, y0 - h + 2);
    nail(add, x + w / 2 - 2, y0 - 2);
    return c;
  };
  if (stack) {
    crate(-2, 0, 30, 16, null);
    crate(3, -16, 26, 13, load);
    data.contact = { w: 34, a: 0.3 };
  } else {
    crate(0, 0, 30, 16, load);
    data.contact = { w: 34, a: 0.3 };
  }
  if (season === 'winter') snowCap(add, r, [[-14, stack ? -29.4 : -16.4], [0, stack ? -30.6 : -17.4], [14, stack ? -29.4 : -16.4]], snowR(pal), { th: 2, drips: 1 });
  return finish(data, { season, moves: { kind: 'breakable' }, tags: ['crate', 'break', 'storage', load] });
}

// A two-wheeled hand cart: its bed of planks, sides, one big spoked wheel (its hole kept clear), the handles, a
// prop leg, and its load: flowers in buckets, milk churns, hay, or vegetables. Snow on its load in winter.
export function cart(seed, { pal, load = 'flowers', season = 'all', name } = {}) {
  const woodR = pal.cartWood ?? pal.paint ?? pal.wood ?? 'walnut';
  const { data, add, r } = start(seed, name ?? 'Hand cart', { cat: 'Carts', main: woodR, accent: pal.wood ?? 'walnut' });
  const W = r.range(54, 62);
  const bed = -22;
  // the load (behind the side board)
  if (load === 'flowers') {
    for (let k = 0; k < 3; k++) {
      const x = -W * 0.3 + k * W * 0.27;
      const kind = ['wild', 'daisy', 'cosmos'][k];
      for (let j = 0; j < 3; j++) add({ name: 'Stem', type: 'line', pts: [[x + (j - 1) * 2, bed - 6], [x + (j - 1) * 3.4, bed - 16 - (j % 2) * 3]], ramp: pal.leaf ?? 'leaf', tone: 2.2, w: 1 });
      for (let j = 0; j < 3; j++) bloom(add, r, x + (j - 1) * 3.6, bed - 16.5 - (j % 2) * 3, 3, kind, season === 'autumn' ? bloomOf(pal, 'autumn', j) : [pal.bloom ?? 'rose', pal.bloom2 ?? 'butter', 'cream'][(j + k) % 3], { tone: 0.45, plain: true, cast: 0.35 });
      add({ name: 'Bucket', type: 'path', pts: [[x - 5, bed - 9], [x + 5, bed - 9], [x + 4, bed], [x - 4, bed]], sharp: [0, 1, 2, 3], ramp: pal.metal ?? 'iron', tone: 0.8, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.4 });
    }
  } else if (load === 'milk') {
    for (let k = 0; k < 3; k++) {
      const x = -W * 0.28 + k * W * 0.27;
      add({ name: 'Churn', type: 'path', pts: [[x - 5.6, bed], [x - 5.6, bed - 12], [x - 3, bed - 15], [x - 3, bed - 18], [x + 3, bed - 18], [x + 3, bed - 15], [x + 5.6, bed - 12], [x + 5.6, bed]], sharp: [0, 7], ramp: pal.churn ?? 'slate', tone: 0.6, shade: 0.55, rim: 0.5, gloss: 0.5, cast: 0.4 });
      add({ name: 'Churn lid', type: 'path', pts: rrect(x - 3.8, bed - 20, x + 3.8, bed - 17.4, 1.2), soft: false, ramp: pal.churn ?? 'slate', tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.4, cast: 0.3 });
    }
  } else if (load === 'hay') {
    add({ name: 'Hay', type: 'path', pts: unionPts([{ x: -W * 0.3, y: bed - 6, r: 9 }, { x: -W * 0.05, y: bed - 10, r: 12 }, { x: W * 0.22, y: bed - 7, r: 10 }], 36, bed + 1), ramp: pal.hay ?? 'butter', tone: 0.75, shade: 0.55, rim: 0.5, texture: 'folds', seed: sd(r), cast: 0.4 });
  } else {
    for (let k = 0; k < 4; k++) {
      const x = -W * 0.34 + k * W * 0.22;
      const c = k % 2 ? add({ name: 'Pumpkin', type: 'path', pts: unionPts([{ x: x - 2.4, y: bed - 4, r: 4 }, { x: x + 2.4, y: bed - 4, r: 4 }, { x, y: bed - 4.6, r: 4.6 }], 24, bed + 1), ramp: pal.pumpkin ?? 'peach', tone: 0.8, shade: 0.5, rim: 0.45, gloss: 0.2, cast: 0.4 })
        : add({ name: 'Cabbage', type: 'path', pts: lumpPts(r, x, bed - 4.6, 5.2, 4.6, 0.08, 12), ramp: pal.veg ?? pal.leaf ?? 'leaf', tone: 0.75, shade: 0.55, rim: 0.45, cast: 0.4 });
      void c;
    }
  }
  const side = add({ name: 'Side board', type: 'path', pts: rrect(-W / 2, bed - 8, W / 2, bed + 3, 1.4), soft: false, ramp: woodR, tone: 0.95, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.45 });
  seam(add, [[-W / 2, bed - 2.5], [W / 2, bed - 2.5]], woodR, { tone: 2.8, w: 0.7, clip: side.id, name: 'Board join' });
  if (pal.cartTrim) add({ name: 'Painted stripe', type: 'path', pts: rrect(-W / 2, bed - 6.6, W / 2, bed - 5, 0.4), soft: false, ramp: pal.cartTrim, tone: 0.7, shade: 0.3, outline: false, clip: side.id });
  add({ name: 'Handle', type: 'path', pts: [[W / 2 - 2, bed - 1], [W / 2 + 16, bed - 9], [W / 2 + 18, bed - 7.4], [W / 2, bed + 2]], sharp: [0, 3], ramp: pal.wood ?? 'walnut', tone: 1, shade: 0.45, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  knob(add, W / 2 + 18, bed - 8.6, 1.8, pal.wood ?? 'walnut', { name: 'Grip' });
  add({ name: 'Prop leg', type: 'path', pts: rrect(W / 2 - 6, bed + 2, W / 2 - 3, 0, 0.8), soft: false, ramp: pal.wood ?? 'walnut', tone: 1.3, shade: 0.4, rim: 0.3 });
  const wx = -W * 0.12;
  const wr = 12;
  add({ name: 'Wheel', type: 'path', pts: ringPts(wx, -wr, wr, wr - 2.6, 26, 90), soft: false, ramp: pal.wood ?? 'walnut', tone: 1.15, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.45 });
  for (let k = 0; k < 4; k++) {
    const a = (k * 45 + 20) * DEG;
    add({ name: 'Spoke', type: 'path', pts: ribbonOf([[wx - cos(a) * (wr - 2), -wr - sin(a) * (wr - 2)], [wx + cos(a) * (wr - 2), -wr + sin(a) * (wr - 2)]], 1.4, 1.4), ramp: pal.wood ?? 'walnut', tone: 1.3, shade: 0.4 });
  }
  knob(add, wx, -wr, 2.4, pal.metal ?? 'iron', { name: 'Hub' });
  if (season === 'winter') snowCap(add, r, [[-W / 2, bed - 8.4], [-W * 0.1, bed - 10], [W / 2, bed - 8.4]], snowR(pal), { th: 2.6, drips: 2 });
  data.contact = { w: W + 10, a: 0.28 };
  return finish(data, { season, tags: ['cart', 'shop', load] });
}

// A wheelbarrow: its tray, one front wheel, handles and legs, and a load: flowers in pots, soil with a trowel,
// pumpkins, or logs.
export function wheelbarrow(seed, { pal, load = 'flowers', season = 'all', name } = {}) {
  const trayR = pal.barrow ?? pal.paint ?? 'sage';
  const { data, add, r } = start(seed, name ?? 'Wheelbarrow', { cat: 'Garden', main: trayR, accent: pal.wood ?? 'walnut' });
  add({ name: 'Handle', type: 'path', pts: [[-6, -16], [24, -24], [25.4, -22], [-4, -12.6]], sharp: [0, 3], ramp: pal.wood ?? 'walnut', tone: 1.1, shade: 0.45, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.3 });
  for (const x of [4, 12]) add({ name: 'Leg', type: 'path', pts: rrect(x - 1.2, -14, x + 1.2, 0, 0.6), soft: false, ramp: pal.wood ?? 'walnut', tone: 1.3, shade: 0.4, rim: 0.3 });
  const ty = -14;
  if (load === 'flowers' && season !== 'winter') {
    for (let k = 0; k < 3; k++) {
      const x = -14 + k * 9;
      add({ name: 'Pot', type: 'path', pts: [[x - 4.4, ty - 12], [x + 4.4, ty - 12], [x + 3.4, ty - 3], [x - 3.4, ty - 3]], sharp: [0, 1, 2, 3], ramp: k === 1 ? pal.pot2 ?? 'sky' : pal.pot ?? 'peach', tone: 0.9, shade: 0.5, rim: 0.45, gloss: 0.2, cast: 0.4 });
      flowerMound(add, r, x, ty - 12, 12, 8, pal, season, { n: 2 });
    }
  } else if (load === 'pumpkins') {
    for (const [x, s] of [[-12, 1], [-3, 1.2], [5, 0.9]]) add({ name: 'Pumpkin', type: 'path', pts: unionPts([{ x: x - 2.6 * s, y: ty - 4 * s, r: 4 * s }, { x: x + 2.6 * s, y: ty - 4 * s, r: 4 * s }, { x, y: ty - 4.6 * s, r: 4.6 * s }], 24, ty + 1), ramp: pal.pumpkin ?? 'peach', tone: 0.8, shade: 0.5, rim: 0.45, gloss: 0.2, cast: 0.4 });
  } else if (load === 'logs') {
    for (const [x, y] of [[-12, -3], [-4, -3], [4, -3], [-8, -9], [0, -9]]) {
      add({ name: 'Log end', type: 'ellipse', e: { cx: x, cy: ty + y, rx: 4, ry: 4 }, ramp: pal.logEnd ?? 'oak', tone: 0.7, shade: 0.45, rim: 0.4, cast: 0.4 });
      add({ name: 'Growth ring', type: 'ellipse', e: { cx: x + 0.3, cy: ty + y + 0.2, rx: 1.8, ry: 1.8 }, ramp: pal.logEnd ?? 'oak', tone: 1.6, shade: 0.2, outline: false });
    }
  } else {
    add({ name: 'Soil', type: 'path', pts: unionPts([{ x: -10, y: ty - 2, r: 7 }, { x: 0, y: ty - 4, r: 8 }, { x: 8, y: ty - 1, r: 5 }], 28, ty + 1), ramp: pal.soil ?? 'bark', tone: 1.5, shade: 0.5, rim: 0.35, texture: 'speckle', seed: sd(r), cast: 0.35 });
    add({ name: 'Trowel', type: 'path', pts: [[2, ty - 9], [6, ty - 20], [8, ty - 19.4], [4.4, ty - 8]], sharp: [0, 3], ramp: pal.metal ?? 'iron', tone: 0.7, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.4 });
  }
  if (load === 'flowers' && season === 'winter') flowerMound(add, r, -4, ty - 2, 24, 9, pal, season);
  add({ name: 'Tray', type: 'path', pts: [[-22, ty - 6], [10, ty - 6], [16, ty - 12.5], [18, ty - 11], [12, ty + 3], [-16, ty + 3]], sharp: [0, 1, 2, 3, 4, 5], ramp: trayR, tone: 0.85, shade: 0.6, rim: 0.5, gloss: 0.3, cast: 0.45 });
  add({ name: 'Tray lip', type: 'path', pts: rrect(-23, ty - 7.6, 11, ty - 5, 1.2), soft: false, ramp: trayR, tone: 0.55, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.35 });
  add({ name: 'Wheel', type: 'path', pts: ringPts(-20, -7, 7, 3.4, 22, 90), soft: false, ramp: pal.tyre ?? 'iron', tone: 1.3, shade: 0.5, rim: 0.45, cast: 0.4 });
  knob(add, -20, -7, 1.8, pal.metal ?? 'iron', { name: 'Axle' });
  if (season === 'winter') snowCap(add, r, [[-23, ty - 7.4], [-6, ty - 8.6], [11, ty - 7.4]], snowR(pal), { th: 2.4, drips: 1 });
  data.contact = { w: 50, a: 0.28 };
  return finish(data, { season, tags: ['garden', 'barrow', load] });
}

// A bicycle with a basket of flowers and a loaf, a bell, a cosy saddle; its wheels' holes kept clear.
export function bicycle(seed, { pal, season = 'all', name } = {}) {
  const frameR = pal.bike ?? pal.paint ?? 'sky';
  const { data, add, r } = start(seed, name ?? 'Bicycle', { cat: 'Street', main: frameR, accent: pal.rope ?? 'sand' });
  const R0 = 11.5;
  const [bx, fx] = [-19, 19];
  for (const x of [bx, fx]) {
    add({ name: 'Tyre', type: 'path', pts: ringPts(x, -R0, R0, R0 - 2.8, 26, 270), soft: false, ramp: pal.tyre ?? 'iron', tone: 1.6, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Wheel rim', type: 'path', pts: ringPts(x, -R0, R0 - 2.6, R0 - 3.8, 26, 270), soft: false, ramp: 'slate', tone: 0.5, shade: 0.2, rim: 0.3, outline: false });
    knob(add, x, -R0, 1.8, 'slate', { name: 'Hub', cast: 0 });
  }
  const tube = (pts, w) => add({ name: 'Frame tube', type: 'path', pts: ribbonOf(pts, w, w), ramp: frameR, tone: 0.85, shade: 0.45, rim: 0.45, gloss: 0.35, cast: 0.3 });
  tube([[bx, -R0], [-3, -R0 + 1], [10, -30]], 2.2);
  tube([[-3, -R0 + 1], [-7, -31]], 2.2);
  tube([[-7, -29], [10, -30]], 2);
  tube([[bx, -R0], [-7, -29]], 1.8);
  tube([[10, -30], [fx, -R0]], 2.2);
  tube([[10, -30], [8, -38]], 2);
  add({ name: 'Handlebar', type: 'path', pts: ribbonOf([[3, -40], [8, -38.6], [12, -40.6]], 2, 2), ramp: 'slate', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.4, cast: 0.3 });
  knob(add, 6, -41.6, 1.6, pal.brass ?? 'brass', { name: 'Bell' });
  add({ name: 'Saddle', type: 'path', pts: [[-13, -33], [-9, -35], [-2, -33.6], [-4, -31.4], [-11, -31.2]], ramp: pal.saddle ?? 'walnut', tone: 1, shade: 0.5, rim: 0.45, gloss: 0.4, cast: 0.4 });
  add({ name: 'Chain guard', type: 'path', pts: [[-9, -14.4], [-1, -13], [1, -9], [-2, -7], [-12, -8.6]], ramp: frameR, tone: 1.1, shade: 0.4, rim: 0.4, cast: 0.3 });
  // the basket and what's in it
  const kx = 17;
  const ky = -38;
  if (season !== 'winter') {
    add({ name: 'Baguette', type: 'path', pts: ribbonOf(spine(kx - 3, ky + 2, 16, -70, 0, 3), 3.4, 3), ramp: pal.bread ?? 'oak', tone: 0.6, shade: 0.5, rim: 0.4, gloss: 0.2, cast: 0.35 });
    for (let k = 0; k < 3; k++) bloom(add, r, kx - 3 + k * 4.2, ky - 1.5 - (k % 2) * 2.4, 2.9, 'wild', bloomOf(pal, season, k), { tone: 0.45, plain: true, cast: 0.35 });
  } else add({ name: 'Snow in the basket', type: 'path', pts: unionPts([{ x: kx - 3, y: ky, r: 4 }, { x: kx + 3, y: ky - 0.6, r: 4.4 }], 22, ky + 1.5), ramp: snowR(pal), tone: 0.15, shade: 0.4, rim: 0.6, cast: 0.3 });
  add({ name: 'Basket', type: 'path', pts: [[kx - 8, ky], [kx + 8, ky], [kx + 6.4, ky + 9], [kx - 6.4, ky + 9]], sharp: [0, 1, 2, 3], ramp: pal.rope ?? 'sand', tone: 0.85, shade: 0.55, rim: 0.45, texture: 'weave', seed: sd(r), cast: 0.45 });
  data.contact = { w: 60, a: 0.26 };
  return finish(data, { season, tags: ['street', 'ride', 'basket'] });
}

// A garden gnome (glazed, cute): boots, a round coat with a belt, a white beard, a round rosy nose, happy closed
// eyes, a soft pointed hat with its tip flopping, and what it holds: a lantern (lit at night), a little spade, or
// a flower.
export function gnome(seed, { pal, holds = 'lantern', season = 'all', night = false, name } = {}) {
  const coat = pal.gnomeCoat ?? 'sky';
  const hat = pal.gnomeHat ?? 'coral';
  const { data, add, r } = start(seed, name ?? 'Garden gnome', { cat: 'Statues', main: coat, accent: hat });
  const glows = [];
  for (const s of [-1, 1]) add({ name: 'Boot', type: 'ellipse', e: { cx: s * 4.2 + 0.5, cy: -2.2, rx: 4, ry: 2.6 }, ramp: pal.boot ?? 'walnut', tone: 1, shade: 0.5, rim: 0.4, gloss: 0.4 });
  add({ name: 'Coat', type: 'path', pts: [[0, -3], [-7, -3], [-8.4, -9], [-7, -16], [-4.6, -19], [0, -19.5]], mirror: true, ramp: coat, tone: 0.85, shade: 0.6, rim: 0.5, gloss: 0.4, cast: 0.3 });
  add({ name: 'Belt', type: 'path', pts: rrect(-8, -10.6, 8, -8.2, 0.8), soft: false, ramp: pal.boot ?? 'walnut', tone: 1.2, shade: 0.3, rim: 0.3, cast: 0.3 });
  add({ name: 'Buckle', type: 'path', pts: rrect(-1.8, -11.2, 1.8, -7.6, 0.6), soft: false, ramp: pal.brass ?? 'brass', tone: 0.6, shade: 0.3, rim: 0.4, gloss: 0.5 });
  // (the arm and what it holds, on the right)
  if (holds === 'lantern') {
    add({ name: 'Lantern handle', type: 'line', pts: arcPts(10.4, -13.6, 2.4, 2.6, 180, 360, 6), ramp: pal.metal ?? 'iron', tone: 1.4, w: 0.9 });
    add({ name: 'Lantern glass', type: 'path', pts: rrect(7.8, -13.6, 13, -6.6, 1.2), soft: false, ramp: night ? 'butter' : pal.glass ?? 'sky', tone: night ? 0.1 : 0.55, shade: 0.3, gloss: 0.7, rim: 0.3, cast: 0.4 });
    add({ name: 'Lantern cap', type: 'path', pts: rrect(7.2, -14.8, 13.6, -13, 0.8), soft: false, ramp: pal.metal ?? 'iron', tone: 1, shade: 0.4, rim: 0.4, cast: 0.3 });
    if (night) glows.push(glowAt(10.4, -10, 34, '#ffd890', 0.5, 0.15));
  } else if (holds === 'spade') {
    add({ name: 'Spade handle', type: 'path', pts: ribbonOf([[9, -24], [11, -4]], 1.6, 1.6), ramp: pal.wood ?? 'walnut', tone: 1, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Spade', type: 'path', pts: [[8.4, -6], [13.6, -6.6], [13.4, -1], [11.4, 0.6], [9, -0.4]], ramp: pal.metal ?? 'iron', tone: 0.7, shade: 0.4, rim: 0.45, gloss: 0.5, cast: 0.35 });
  } else {
    add({ name: 'Flower stem', type: 'line', pts: [[9, -12], [10, -18], [11.4, -23]], ramp: pal.leaf ?? 'leaf', tone: 2, w: 1.1 });
    bloom(add, r, 11.6, -24, 3.2, 'daisy', 'cream', { tone: 0.3, cast: 0.3 });
  }
  add({ name: 'Arm', type: 'path', pts: ribbonOf(spine(5.6, -16.5, 6.4, 30, 40, 3), 3.4, 3), ramp: coat, tone: 0.7, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.4 });
  add({ name: 'Hand', type: 'ellipse', e: { cx: 9.6, cy: -12.6, rx: 1.9, ry: 1.8 }, ramp: pal.skin ?? 'peach', tone: 0.5, shade: 0.4, rim: 0.3, gloss: 0.3 });
  add({ name: 'Face', type: 'ellipse', e: { cx: 0, cy: -23.5, rx: 5.2, ry: 4.6 }, ramp: pal.skin ?? 'peach', tone: 0.45, shade: 0.45, rim: 0.4, gloss: 0.3, cast: 0.3 });
  add({ name: 'Beard', type: 'path', pts: [[0, -21.5], [-5.6, -22.4], [-6.4, -18], [-4.6, -13.6], [-2, -11.2], [0, -10.4]], mirror: true, ramp: 'cream', tone: 0.3, shade: 0.5, rim: 0.5, gloss: 0.2, texture: 'folds', seed: sd(r), cast: 0.45 });
  add({ name: 'Nose', type: 'ellipse', e: { cx: 0.3, cy: -22.4, rx: 2.1, ry: 1.9 }, ramp: pal.skin ?? 'peach', tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.6, cast: 0.4 });
  for (const s of [-1, 1]) add({ name: 'Happy eye', type: 'line', pts: arcPts(s * 2.8, -24.2, 1.3, 1.1, 200, 340, 5), ramp: 'plum', tone: 3.2, w: 0.85 });
  add({ name: 'Hat', type: 'path', pts: [[-6.4, -24.6], [-5.4, -30], [-2.6, -36], [1.4, -40], [5.4, -41.6], [7.2, -39], [4.4, -36.4], [4.6, -30], [6.4, -24.6], [0, -26]], sharp: [0, 8], ramp: hat, tone: 0.8, shade: 0.6, rim: 0.5, gloss: 0.4, cast: 0.4 });
  add({ name: 'Hat brim', type: 'path', pts: rrect(-7, -27, 7, -24.2, 1.4), soft: false, ramp: hat, tone: 1.1, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.4 });
  if (season === 'winter') {
    snowCap(add, r, [[-5.6, -30], [-2.6, -36.2], [1.4, -40.2], [5.4, -41.8], [7, -39.4]], snowR(pal), { th: 1.6, drips: 0, name: 'Snow on the hat' });
    snowMound(add, r, 0, 20, snowR(pal), 2.2);
  } else footTuft(add, r, -8, 8, 6, pal.leaf ?? 'leaf', { tone: 0.8 });
  data.contact = { w: 20, a: 0.3 };
  return finish(data, { season, glow: glows.length ? glows : undefined, tags: ['statue', 'garden', 'cute'] });
}

// A wood pile: split logs stacked under a little lean-to roof of planks, a chopping stump with a split log.
export function woodpile(seed, { pal, season = 'all', name } = {}) {
  const woodR = pal.wood ?? 'walnut';
  const { data, add, r } = start(seed, name ?? 'Wood pile', { cat: 'Yard', main: woodR, accent: pal.logEnd ?? 'oak' });
  const W = r.range(44, 50);
  for (const s of [-1, 1]) post(add, r, s * (W / 2 - 1), 3.4, 36, woodR, { top: 'flat', tone: 1.3 });
  const rows = [[0, 5], [-8.4, 5], [-16.6, 4]];
  for (const [ry, n] of rows) {
    for (let k = 0; k < n; k++) {
      const x = -W / 2 + 6 + k * ((W - 12) / (n - 1 || 1)) + (n === 4 ? 4 : 0) + r.range(-0.6, 0.6);
      const y = ry - 4.4;
      const rr = r.range(3.8, 4.6);
      add({ name: 'Log end', type: 'ellipse', e: { cx: x, cy: y, rx: rr, ry: rr * 0.96 }, ramp: pal.logEnd ?? 'oak', tone: 0.6 + (k % 2) * 0.2, shade: 0.45, rim: 0.45, cast: 0.45 });
      add({ name: 'Growth ring', type: 'ellipse', e: { cx: x + 0.3, cy: y + 0.2, rx: rr * 0.45, ry: rr * 0.43 }, ramp: pal.logEnd ?? 'oak', tone: 1.5, shade: 0.2, outline: false });
    }
  }
  add({ name: 'Lean-to roof', type: 'path', pts: [[-W / 2 - 5, -36], [W / 2 + 5, -40], [W / 2 + 5, -36], [-W / 2 - 5, -32]], sharp: [0, 1, 2, 3], ramp: woodR, tone: 0.9, shade: 0.5, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.55 });
  // (a chopping stump beside it)
  const sx = W / 2 + 12;
  add({ name: 'Stump', type: 'path', pts: rrect(sx - 6, -9, sx + 6, 0, 1.6), soft: false, ramp: pal.bark ?? 'bark', tone: 1, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.3 });
  add({ name: 'Stump top', type: 'ellipse', e: { cx: sx, cy: -9, rx: 6, ry: 1.8 }, ramp: pal.logEnd ?? 'oak', tone: 0.6, shade: 0.3, rim: 0.4 });
  add({ name: 'Split log', type: 'path', pts: [[sx - 3, -10], [sx + 1, -10.4], [sx + 1.6, -16], [sx - 2.6, -15.6]], sharp: [0, 1, 2, 3], ramp: pal.logEnd ?? 'oak', tone: 0.8, shade: 0.45, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.4 });
  if (season === 'winter') {
    snowCap(add, r, [[-W / 2 - 5, -36.4], [0, -38.8], [W / 2 + 5, -40.4]], snowR(pal), { th: 2.6, drips: 2 });
    snowCap(add, r, [[sx - 6, -9.4], [sx, -10.4], [sx + 6, -9.4]], snowR(pal), { th: 1.6, drips: 0, name: 'Snow on the stump' });
  } else footTuft(add, r, -W / 2 - 4, 8, 6, pal.leaf ?? 'leaf', { tone: 0.8 });
  data.contact = { w: W + 28, a: 0.28 };
  return finish(data, { season, tags: ['yard', 'firewood', 'gather'] });
}

// A bird bath: a fluted pedestal, a shallow bowl with water and a floating petal or two, ivy round the foot.
export function birdbath(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bird bath', { cat: 'Garden', main: pal.stone ?? 'stone', accent: pal.water ?? 'sky' });
  add({ name: 'Foot', type: 'path', pts: [[0, 0], [-9, 0], [-9, -3], [-5, -5], [0, -5]], mirror: true, sharp: [1, 2], ramp: pal.stone ?? 'stone', tone: 1.1, shade: 0.55, rim: 0.45, texture: 'speckle', seed: sd(r) });
  add({ name: 'Pedestal', type: 'path', pts: [[0, -4], [-4, -4], [-2.8, -14], [-3.6, -22], [-6, -26], [0, -26]], mirror: true, ramp: pal.stone ?? 'stone', tone: 0.9, shade: 0.6, rim: 0.45, texture: 'speckle', seed: sd(r) });
  add({ name: 'Carved ring', type: 'path', pts: rrect(-4.4, -15.4, 4.4, -13, 1), soft: false, ramp: pal.stone ?? 'stone', tone: 0.6, shade: 0.4, rim: 0.5, cast: 0.3 });
  add({ name: 'Water', type: 'ellipse', e: { cx: 0, cy: -30.4, rx: 13.5, ry: 2 }, ramp: pal.water ?? 'sky', tone: season === 'winter' ? 0.3 : 0.8, shade: 0.3, gloss: 0.7, outline: false });
  add({ name: 'Bowl', type: 'path', pts: [[0, -25], [-8, -25.4], [-15, -29.6], [-15.6, -31.4], [0, -30.4]], mirror: true, ramp: pal.stone ?? 'stone', tone: 0.75, shade: 0.55, rim: 0.55, gloss: 0.1, cast: 0.45 });
  for (const [x, rr] of [[-12, 2.2], [11, 2.6], [15, 1.8]]) add({ name: 'Pebble', type: 'ellipse', e: { cx: x, cy: -1.2, rx: rr, ry: rr * 0.7 }, ramp: pal.stone ?? 'stone', tone: 0.6, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.35 });
  if (season === 'winter') {
    snowCap(add, r, [[-15.6, -31], [0, -32.4], [15.6, -31]], snowR(pal), { th: 2.4, drips: 2 });
    hollySprig(add, r, 6, -4, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
  } else {
    add({ name: 'Moss on the bowl', type: 'path', pts: [[-15, -30.6], [-11, -32.8], [-6, -31.6], [-9, -28.6], [-13, -28.2]], ramp: pal.leaf ?? 'leaf', tone: 0.9, shade: 0.4, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.3 });
    add({ name: 'Ivy', type: 'path', pts: [[-9, -1], [-6, -9], [-2.6, -14], [0.4, -9], [-1.6, -4], [2, -1]], ramp: season === 'autumn' ? pal.autumn ?? 'peach' : pal.leaf ?? 'leaf', tone: 0.9, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.35 });
    for (const [x, a] of [[-5, 20], [6, -30]]) add({ name: 'Floating petal', type: 'path', pts: leafPts(x, -31, 3.6, 1.4, a, 0.3), ramp: pal.bloom ?? 'rose', tone: 0.5, shade: 0.3, rim: 0.3, outline: false });
  }
  data.contact = { w: 22, a: 0.3 };
  return finish(data, { season, moves: season === 'winter' ? undefined : { kind: 'water', parts: [data.shapes.find((s) => s.name === 'Water').id], amount: 0.3 }, tags: ['garden', 'water'] });
}

// Clipped topiary in a square planter: ball (two balls on a stem), spiral (a cone wound round), tiers (three
// cushions); evergreen: snow caps in winter, a ribbon bow at its foot in autumn.
export function topiary(seed, { pal, style = 'ball', season = 'all', name } = {}) {
  const gr = pal.hedge ?? pal.leaf ?? 'leaf';
  const { data, add, r } = start(seed, name ?? 'Topiary', { cat: 'Planters', main: gr, accent: pal.box ?? pal.wood ?? 'walnut' });
  const boxR = pal.box ?? pal.wood ?? 'walnut';
  const caps = [];
  if (style === 'ball') {
    add({ name: 'Stem', type: 'path', pts: rrect(-1.4, -46, 1.4, -14, 0.6), soft: false, ramp: pal.wood ?? 'walnut', tone: 1.4, shade: 0.4, rim: 0.3 });
    for (const [y, R0] of [[-28, 9], [-50, 11.5]]) {
      const ball = add({ name: 'Clipped ball', type: 'path', pts: lumpPts(r, 0, y, R0, R0 * 0.96, 0.035, 18), ramp: gr, tone: 0.95, shade: 0.7, rim: 0.5, gloss: 0.08, texture: 'leaves', seed: sd(r), cast: 0.45 });
      add({ name: 'Clipped light', type: 'ellipse', e: { cx: -R0 * 0.3, cy: y - R0 * 0.35, rx: R0 * 0.5, ry: R0 * 0.36, a: -20 }, ramp: gr, tone: 0.3, shade: 0.2, alpha: 0.45, outline: false, blur: 1, clip: ball.id });
      caps.push([[-R0 * 0.8, y - R0 * 0.5], [0, y - R0 - 0.6], [R0 * 0.8, y - R0 * 0.5]]);
    }
    add({ name: 'Ribbon bow', type: 'path', pts: [[0, -38.5], [-5.4, -41.6], [-5.6, -35.8]], ramp: pal.ribbon ?? 'coral', tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.35 });
    add({ name: 'Ribbon bow', type: 'path', pts: [[0, -38.5], [5.4, -41.6], [5.6, -35.8]], ramp: pal.ribbon ?? 'coral', tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.35 });
    knob(add, 0, -38.5, 1.3, pal.ribbon ?? 'coral', { name: 'Bow knot' });
  } else if (style === 'spiral') {
    add({ name: 'Cone', type: 'path', pts: [[0, -66], [-4, -58], [-12, -24], [-12.4, -15], [12.4, -15], [12, -24], [4, -58]], ramp: gr, tone: 1.7, shade: 0.6, rim: 0.3, texture: 'leaves', seed: sd(r) });
    for (let k = 0; k < 5; k++) {
      const y = -20 - k * 9.6;
      const w = 12.6 - k * 2.1;
      add({ name: 'Spiral turn', type: 'path', pts: [[-w, y + 1], [-w * 0.7, y - 4], [w * 0.5, y - 7.6], [w, y - 4.8], [w * 0.8, y - 1], [-w * 0.4, y + 2.6]], ramp: gr, tone: 0.85 + k * 0.05, shade: 0.6, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.5 });
      caps.push([[-w * 0.7, y - 4.4], [w * 0.5, y - 8], [w, y - 5.2]]);
    }
  } else {
    add({ name: 'Stem', type: 'path', pts: rrect(-1.4, -50, 1.4, -14, 0.6), soft: false, ramp: pal.wood ?? 'walnut', tone: 1.4, shade: 0.4, rim: 0.3 });
    for (const [y, w, h] of [[-24, 13, 7.5], [-38, 10, 6.5], [-50.5, 7, 5.5]]) {
      const tier = add({ name: 'Clipped tier', type: 'path', pts: lumpPts(r, 0, y, w, h, 0.03, 16), ramp: gr, tone: 0.95, shade: 0.65, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.5 });
      add({ name: 'Clipped light', type: 'ellipse', e: { cx: -w * 0.25, cy: y - h * 0.4, rx: w * 0.55, ry: h * 0.35 }, ramp: gr, tone: 0.3, shade: 0.2, alpha: 0.45, outline: false, blur: 1, clip: tier.id });
      caps.push([[-w * 0.85, y - h * 0.4], [0, y - h - 0.5], [w * 0.85, y - h * 0.4]]);
    }
  }
  const b = add({ name: 'Planter box', type: 'path', pts: [[-11, -15], [11, -15], [9.6, 0], [-9.6, 0]], sharp: [0, 1, 2, 3], ramp: boxR, tone: 0.95, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.45 });
  add({ name: 'Box lip', type: 'path', pts: rrect(-12.4, -17, 12.4, -14, 1), soft: false, ramp: boxR, tone: 0.65, shade: 0.4, rim: 0.5, cast: 0.4 });
  for (const s of [-1, 1]) knob(add, s * 12.4, -17.6, 1.6, boxR, { name: 'Corner ball' });
  for (const s of [-1, 1]) add({ name: 'Foot', type: 'path', pts: rrect(s * 7.6 - 2.4, -1.4, s * 7.6 + 2.4, 0.6, 0.8), soft: false, ramp: boxR, tone: 1.4, shade: 0.4, rim: 0.3 });
  seam(add, [[-9, -8], [9, -8]], boxR, { tone: 2.6, w: 0.6, clip: b.id, name: 'Panel line' });
  if (season === 'winter') for (const c of caps) snowCap(add, r, c, snowR(pal), { th: 2, drips: 0 });
  if (season === 'autumn') {
    add({ name: 'Ribbon bow', type: 'path', pts: [[0, -20], [-5, -23.4], [-5.4, -17.4]], ramp: pal.ribbon ?? 'coral', tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.35 });
    add({ name: 'Ribbon bow', type: 'path', pts: [[0, -20], [5, -23.4], [5.4, -17.4]], ramp: pal.ribbon ?? 'coral', tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.35 });
  }
  data.contact = { w: 26, a: 0.3 };
  return finish(data, { season, tags: ['garden', 'topiary', style] });
}

// A street tree: a round clipped crown on a straight trunk, an iron guard round its foot; blossom in spring, full
// in summer, gold in autumn, bare branches holding snow in winter.
export function streetTree(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Street tree', { cat: 'Trees', main: pal.leaf ?? 'leaf', accent: pal.wood ?? 'walnut' });
  const H = r.range(84, 96);
  const cy = -H + 24;
  const bark = pal.bark ?? pal.beam ?? 'bark';
  add({ name: 'Trunk', type: 'path', pts: [[-4.4, 0], [-3, -3], [-2.6, cy + 8], [-1.4, cy], [1.4, cy], [2.6, cy + 8], [3, -3], [4.4, 0]], sharp: [0, 7], ramp: bark, tone: 1.1, shade: 0.6, rim: 0.4, texture: 'grain', seed: sd(r) });
  if (season === 'winter') {
    for (const [a, len, bend] of [[-130, 22, 20], [-60, 24, -18], [-95, 20, 6], [-150, 14, 10], [-30, 15, -10]]) {
      const sp = spine(0, cy + 6, len, a, bend, 4);
      add({ name: 'Bare branch', type: 'path', pts: ribbonOf(sp, 2.6, 0.8), sharp: [4], ramp: bark, tone: 1, shade: 0.5, rim: 0.4 });
      snowCap(add, r, [sp[1], sp[2], sp[3]].map(([x, y]) => [x, y - 1]), snowR(pal), { th: 1.4, drips: 0, name: 'Snow on a branch' });
    }
  } else {
    const ramp = season === 'autumn' ? pal.autumn ?? 'peach' : season === 'spring' ? pal.blossomLeaf ?? pal.leaf ?? 'leaf' : pal.leaf ?? 'leaf';
    const ramp2 = season === 'autumn' ? pal.autumn2 ?? 'butter' : pal.leafDeep ?? ramp;
    const cs = [];
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      cs.push({ x: cos(a) * 14, y: cy + sin(a) * 11, r: 11 });
    }
    cs.push({ x: 0, y: cy, r: 15 });
    add({ name: 'Crown', type: 'path', pts: unionPts(cs, 40), ramp, tone: 1.4, shade: 0.7, rim: 0.3, texture: 'leaves', seed: sd(r) });
    for (const [dx, dy, R0, t] of [[-11, 6, 9, 1.2], [9, 6, 9.4, 1.25], [-1, 9, 9, 1.3], [-8, -4, 9.6, 0.85], [8, -5, 9.4, 1], [0, -10, 9, 0.75]]) add({ name: 'Leaf puff', type: 'path', pts: lumpPts(r, dx, cy + dy, R0, R0 * 0.86, 0.06, 14), ramp: (dx + dy) % 2 ? ramp2 : ramp, tone: t, shade: 0.6, rim: 0.45, texture: 'leaves', seed: sd(r), cast: 0.5 });
    if (season === 'spring') for (const [dx, dy] of [[-8, -6], [7, -2], [-2, 4], [10, 8], [-12, 7]]) bloom(add, r, dx, cy + dy, 3.2, 'wild', pal.blossom ?? pal.bloom ?? 'rose', { tone: 0.4, plain: true, cast: 0.35 });
    if (season === 'autumn') litter(add, r, 0, 34, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 5);
  }
  const m = pal.metal ?? 'iron';
  const comb = [[-9, 0]];
  for (let k = 0; k < 6; k++) {
    const x = -8 + k * 3.2;
    comb.push([x - 0.6, 0], [x - 0.6, -13], ...arcPts(x, -13, 0.6, 0.9, 180, 360, 3).slice(1, -1), [x + 0.6, -13], [x + 0.6, 0]);
  }
  comb.push([9, 0], [9, 0.6], [-9, 0.6]);
  add({ name: 'Tree guard', type: 'path', pts: comb, soft: false, ramp: m, tone: 1.1, shade: 0.35, rim: 0.35, gloss: 0.2, cast: 0.4 });
  add({ name: 'Guard ring', type: 'path', pts: rrect(-9.6, -11, 9.6, -9.2, 0.8), soft: false, ramp: m, tone: 0.9, shade: 0.35, rim: 0.4, gloss: 0.3, cast: 0.35 });
  if (season === 'winter') snowMound(add, r, 0, 24, snowR(pal), 2.6);
  data.contact = { w: 26, a: 0.28 };
  return finish(data, { season, tags: ['tree', 'street', 'shade'] });
}

// A telephone box (a cheerful colour, round-topped): glass panes in a grid, a little roof sign with a handset
// picture, the phone inside; lit inside at night.
export function phoneBox(seed, { pal, season = 'all', night = false, name } = {}) {
  const red = pal.phone ?? pal.paint ?? 'coral';
  const { data, add, r } = start(seed, name ?? 'Telephone box', { cat: 'Street', main: red, accent: pal.glass ?? 'sky' });
  const W = 26;
  const H = 62;
  add({ name: 'Plinth', type: 'path', pts: rrect(-W / 2 - 2, -3, W / 2 + 2, 0.5, 1), soft: false, ramp: pal.stone ?? 'stone', tone: 0.9, shade: 0.5, rim: 0.45, cast: 0.3 });
  add({ name: 'Box', type: 'path', pts: rrect(-W / 2, -H, W / 2, -2.6, 1.6), soft: false, ramp: red, tone: 1, shade: 0.6, rim: 0.5, gloss: 0.25 });
  const gp = rrect(-W / 2 + 3.4, -H + 15, W / 2 - 3.4, -14, 1);
  const g = glassIn(add, gp, { night, glass: pal.glass ?? 'sky' });
  // (the phone inside, through the glass)
  add({ name: 'Phone', type: 'path', pts: rrect(3, -36, 8.4, -28, 1.4), soft: false, ramp: pal.phoneSet ?? 'slate', tone: 1.2, shade: 0.4, rim: 0.3, clip: g.id });
  add({ name: 'Handset', type: 'path', pts: ribbonOf([[2.2, -38.4], [5.6, -40], [9.2, -38.4]], 1.8, 1.8), ramp: pal.phoneSet ?? 'slate', tone: 1.4, shade: 0.4, clip: g.id });
  const grid = [];
  for (const x of [-W / 6, W / 6]) grid.push(...rrect(x - 0.7, -H + 14, x + 0.7, -13, 0.2));
  for (let k = 1; k < 4; k++) {
    const y = lerp(-H + 15, -14, k / 4);
    add({ name: 'Glazing bar', type: 'path', pts: rrect(-W / 2 + 3, y - 0.7, W / 2 - 3, y + 0.7, 0.2), soft: false, ramp: red, tone: 0.9, shade: 0.3, clip: g.id });
  }
  for (const x of [-W / 6, W / 6]) add({ name: 'Glazing bar', type: 'path', pts: rrect(x - 0.7, -H + 14, x + 0.7, -13, 0.2), soft: false, ramp: red, tone: 0.9, shade: 0.3, clip: g.id });
  void grid;
  add({ name: 'Door handle', type: 'path', pts: rrect(W / 2 - 2.4, -34, W / 2 - 0.8, -26, 0.6), soft: false, ramp: pal.brass ?? 'brass', tone: 0.8, shade: 0.4, gloss: 0.5, cast: 0.35 });
  add({ name: 'Roof sign', type: 'path', pts: rrect(-W / 2 + 2.5, -H + 4, W / 2 - 2.5, -H + 11, 1), soft: false, ramp: night ? 'butter' : 'cream', tone: night ? 0.1 : 0.4, shade: 0.3, rim: 0.3, gloss: 0.3 });
  add({ name: 'Handset picture', type: 'path', pts: ribbonOf(arcPts(0, -H + 9, 4.4, 2.6, 200, 340, 6), 1.6, 1.6), ramp: red, tone: 0.9, shade: 0.2, outline: false });
  add({ name: 'Domed top', type: 'path', pts: [[-W / 2 - 1.5, -H + 0.5], ...arcPts(0, -H + 0.5, W / 2 + 1.5, 6, 180, 360, 10).slice(1, -1), [W / 2 + 1.5, -H + 0.5], [W / 2 + 1.5, -H + 2.6], [-W / 2 - 1.5, -H + 2.6]], soft: false, ramp: red, tone: 0.8, shade: 0.5, rim: 0.55, gloss: 0.3, cast: 0.45 });
  knob(add, 0, -H - 6.6, 1.8, red, { name: 'Top knob' });
  const glow = night ? [glowAt(0, -34, 60, LIT, 0.45, 0.04)] : undefined;
  if (season === 'winter') snowCap(add, r, arcPts(0, -H + 0.5, W / 2 + 1.8, 6.4, 185, 355, 8), snowR(pal), { th: 2.6, drips: 2 });
  data.contact = { w: W + 6, a: 0.3 };
  return finish(data, { season, glow, tags: ['street', 'call', 'goofy'] });
}

// A weather vane on a little post: a turning arrow with a star at its tail, four arms with balls at their ends;
// the arrow turns with the wind.
export function weathervane(seed, { pal, season = 'all', name } = {}) {
  const m = pal.vane ?? pal.metal ?? 'iron';
  const { data, add, r } = start(seed, name ?? 'Weather vane', { cat: 'Street', main: m, accent: pal.brass ?? 'brass' });
  add({ name: 'Stone base', type: 'path', pts: rrect(-7, -6, 7, 0.4, 1.6), soft: false, ramp: pal.stone ?? 'stone', tone: 0.9, shade: 0.5, rim: 0.45, texture: 'speckle', seed: sd(r), cast: 0.3 });
  add({ name: 'Rod', type: 'path', pts: rrect(-1.1, -60, 1.1, -5.6, 0.5), soft: false, ramp: m, tone: 1.1, shade: 0.4, rim: 0.4, gloss: 0.3 });
  add({ name: 'Arms', type: 'path', pts: rrect(-13, -45, 13, -43.4, 0.6), soft: false, ramp: m, tone: 1.2, shade: 0.3, rim: 0.3 });
  for (const s of [-1, 1]) knob(add, s * 13.6, -44.2, 2, pal.brass ?? 'brass', { name: 'Arm ball' });
  knob(add, 0, -44.2, 2.4, pal.brass ?? 'brass', { name: 'Middle ball' });
  const arrow = add({ name: 'Arrow', type: 'path', pts: [[18, -57], [10, -60.6], [10, -58.2], [-10, -58.2], [-10, -55.8], [10, -55.8], [10, -53.4]], sharp: [0, 1, 2, 3, 4, 5, 6], ramp: pal.brass ?? 'brass', tone: 0.8, shade: 0.45, rim: 0.5, gloss: 0.5, cast: 0.35 });
  const tail = add({ name: 'Star tail', type: 'path', pts: starPts(-14, -57, 6.4, 3), ramp: pal.brass ?? 'brass', tone: 0.6, shade: 0.45, rim: 0.5, gloss: 0.5, cast: 0.35 });
  knob(add, 0, -62, 1.8, m, { name: 'Finial' });
  if (season === 'winter') snowMound(add, r, 0, 18, snowR(pal), 2.2);
  else footTuft(add, r, 8, 7, 6, pal.leaf ?? 'leaf', { tone: 0.8 });
  data.contact = { w: 16, a: 0.28 };
  return finish(data, { season, moves: { kind: 'turn', pivot: [0, -57], parts: [arrow.id, tail.id], amount: 1 }, tags: ['wind', 'street'] });
}

// Milk churns on a low wooden stand: two or three tall cans with lids and handles, a ladle hanging, a crate.
export function churns(seed, { pal, season = 'all', name } = {}) {
  const tin = pal.churn ?? 'slate';
  const { data, add, r } = start(seed, name ?? 'Milk churns', { cat: 'Farm', main: tin, accent: pal.wood ?? 'walnut' });
  add({ name: 'Stand', type: 'path', pts: rrect(-24, -6, 24, -2.6, 1), soft: false, ramp: pal.wood ?? 'walnut', tone: 0.85, shade: 0.45, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  for (const x of [-21, 21]) add({ name: 'Stand leg', type: 'path', pts: rrect(x - 1.6, -3, x + 1.6, 0, 0.5), soft: false, ramp: pal.wood ?? 'walnut', tone: 1.3, shade: 0.3 });
  const n = r.int(2, 3);
  for (let k = 0; k < n; k++) {
    const x = n === 2 ? -9 + k * 18 : -15 + k * 15;
    const h = k === 1 ? 26 : 24;
    const y0 = -6;
    add({ name: 'Churn', type: 'path', pts: [[x - 6.6, y0], [x - 6.6, y0 - h * 0.62], [x - 3.4, y0 - h * 0.8], [x - 3.4, y0 - h], [x + 3.4, y0 - h], [x + 3.4, y0 - h * 0.8], [x + 6.6, y0 - h * 0.62], [x + 6.6, y0]], sharp: [0, 7], ramp: tin, tone: 0.6, shade: 0.6, rim: 0.5, gloss: 0.55, cast: 0.4 });
    add({ name: 'Churn band', type: 'path', pts: rrect(x - 6.9, y0 - h * 0.3, x + 6.9, y0 - h * 0.3 + 1.8, 0.6), soft: false, ramp: tin, tone: 1.1, shade: 0.3, rim: 0.3 });
    add({ name: 'Lid', type: 'path', pts: [[x - 4.4, y0 - h], [x - 4, y0 - h - 2.6], [x, y0 - h - 3.6], [x + 4, y0 - h - 2.6], [x + 4.4, y0 - h]], sharp: [0, 4], ramp: tin, tone: 0.9, shade: 0.45, rim: 0.45, gloss: 0.4, cast: 0.35 });
    for (const s of [-1, 1]) add({ name: 'Handle', type: 'path', pts: ribbonOf(arcPts(x + s * 6.4, y0 - h * 0.66, 2, 2.4, s < 0 ? 90 : -90, s < 0 ? 270 : 90, 6), 1.2, 1.2), ramp: tin, tone: 1.2, shade: 0.3, rim: 0.3 });
    if (season === 'winter') snowCap(add, r, [[x - 4.4, y0 - h - 0.4], [x, y0 - h - 4], [x + 4.4, y0 - h - 0.4]], snowR(pal), { th: 1.6, drips: 0 });
  }
  if (season !== 'winter') footTuft(add, r, 24, 9, 6, pal.leaf ?? 'leaf', { tone: 0.8 });
  data.contact = { w: 52, a: 0.28 };
  return finish(data, { season, tags: ['farm', 'milk', 'storage'] });
}

// A stoop: three stone steps going up to the right, a pot on each (a different plant on each), a watering can on
// the top step; snow on the treads in winter.
export function stoop(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Front steps', { cat: 'Street', main: pal.stone ?? 'stone', accent: pal.pot ?? 'peach' });
  const steps = [[-24, 24, 7], [-16, 24, 14], [-8, 24, 21]];
  for (const [x0, x1, h] of steps) add({ name: 'Step', type: 'path', pts: rrect(x0, -h, x1, -h + 7.4, 1.2), soft: false, ramp: pal.stone ?? 'stone', tone: 0.8 + h * 0.01, shade: 0.55, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.5 });
  add({ name: 'Riser shade', type: 'path', pts: rrect(-24, -7, 24, 0, 0.6), soft: false, ramp: pal.stone ?? 'stone', tone: 1.3, shade: 0.5, rim: 0.3, texture: 'blocks', seed: sd(r) });
  const kinds = ['bloom', 'round', 'trail'];
  for (const [k, [x0, , h]] of steps.entries()) {
    const x = x0 + 5.6;
    if (season === 'winter') {
      snowCap(add, r, [[x0, -h + 0.4], [x0 + 18, -h - 0.4], [24, -h + 0.4]], snowR(pal), { th: 2, drips: 1 });
      continue;
    }
    const pot = add({ name: 'Pot', type: 'path', pts: [[x - 4, -h], [x - 5, -h - 7], [x + 5, -h - 7], [x + 4, -h]], sharp: [0, 3], ramp: k === 1 ? pal.pot2 ?? 'sky' : pal.pot ?? 'peach', tone: 0.9, shade: 0.55, rim: 0.45, gloss: 0.2, cast: 0.4 });
    void pot;
    const top = -h - 7;
    if (kinds[k] === 'trail') {
      for (const s of [-1, 1]) add({ name: 'Trailing ivy', type: 'path', pts: ribbonOf(spine(x + s * 4, top, 9, 90 - s * 30, s * 30, 4), 3, 1.2), ramp: pal.leaf ?? 'leaf', tone: 1, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.35 });
      add({ name: 'Leaves', type: 'path', pts: lumpPts(r, x, top - 2, 5.4, 3.4, 0.08, 12), ramp: pal.leaf ?? 'leaf', tone: 0.9, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.35 });
    } else flowerMound(add, r, x, top, 11, 8, pal, season, { n: kinds[k] === 'bloom' ? 2 : 0 });
  }
  if (season === 'winter') {
    const lx = 15;
    add({ name: 'Lantern', type: 'path', pts: rrect(lx - 3.4, -32, lx + 3.4, -22, 1.2), soft: false, ramp: 'butter', tone: 0.3, shade: 0.3, rim: 0.3, gloss: 0.6, cast: 0.45 });
    add({ name: 'Lantern cap', type: 'path', pts: [[lx - 4.4, -31.6], [lx, -36], [lx + 4.4, -31.6]], ramp: pal.metal ?? 'iron', tone: 1, shade: 0.4, rim: 0.5, cast: 0.4 });
    add({ name: 'Lantern ring', type: 'line', pts: arcPts(lx, -36.6, 1.6, 1.6, 180, 360, 5), ramp: pal.metal ?? 'iron', tone: 1.4, w: 0.8 });
    hollySprig(add, r, -18, -9, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
  }
  if (season !== 'winter') {
    const cx = 14;
    add({ name: 'Watering can', type: 'path', pts: rrect(cx - 4.6, -30, cx + 4.6, -21, 2), soft: false, ramp: pal.can ?? 'sage', tone: 0.8, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.45 });
    add({ name: 'Can spout', type: 'path', pts: ribbonOf([[cx + 3.6, -24], [cx + 9, -29]], 1.6, 1.2), ramp: pal.can ?? 'sage', tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.3 });
  }
  data.contact = { w: 52, a: 0.28 };
  return finish(data, { season, tags: ['steps', 'garden', 'sit'] });
}

// A clipped hedge: a long soft box of leaves with a lighter clipped top and a deep foot, a few flowers in it (or
// berries in autumn, snow on top in winter).
export function hedge(seed, { pal, season = 'all', name, flowering = true } = {}) {
  const gr = season === 'autumn' ? pal.hedgeAutumn ?? pal.hedge ?? pal.leaf ?? 'leaf' : pal.hedge ?? pal.leaf ?? 'leaf';
  const { data, add, r } = start(seed, name ?? 'Hedge', { cat: 'Garden', main: gr, accent: pal.bloom ?? 'rose' });
  const W = r.range(52, 64);
  const H = r.range(24, 30);
  const top = [];
  for (let k = 0; k <= 8; k++) top.push([-W / 2 + (k / 8) * W, -H - sin((k / 8) * PI) * 2 + r.range(-0.6, 0.6)]);
  const body = add({ name: 'Hedge', type: 'path', pts: [[-W / 2 + 1, 0], [-W / 2, -H * 0.5], ...top.slice(1, -1), [W / 2, -H * 0.5], [W / 2 - 1, 0]], ramp: gr, tone: 1.05, shade: 0.7, rim: 0.45, texture: 'leaves', seed: sd(r) });
  add({ name: 'Clipped top', type: 'path', pts: [[-W / 2, -H * 0.62], ...top.slice(1, -1), [W / 2, -H * 0.62], [W / 2, -H * 0.58], [-W / 2, -H * 0.58]], ramp: gr, tone: 0.55, shade: 0.3, rim: 0.4, alpha: 0.75, outline: false, clip: body.id, texture: 'leaves', seed: sd(r) });
  shadeIn(add, rrect(-W / 2, -H * 0.24, W / 2, 0, 1), gr, body.id, { tone: 2.8, alpha: 0.4, blur: 1.4, name: 'Hedge foot' });
  if (season === 'winter') {
    snowCap(add, r, top, snowR(pal), { th: 3, drips: 3 });
    hollySprig(add, r, -W * 0.22, -H * 0.4, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
    hollySprig(add, r, W * 0.24, -H * 0.55, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
  } else if (season === 'autumn') litter(add, r, 0, W, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 4);
  if (season === 'autumn') for (let k = 0; k < 4; k++) add({ name: 'Berry', type: 'ellipse', e: { cx: -W * 0.35 + k * W * 0.23, cy: -H * (0.35 + (k % 2) * 0.25), rx: 1.8, ry: 1.7 }, ramp: pal.berry ?? 'coral', tone: 0.7, shade: 0.4, gloss: 0.6, cast: 0.35 });
  else if (flowering && season !== 'winter') for (let k = 0; k < 4; k++) bloom(add, r, -W * 0.36 + k * W * 0.24 + r.range(-2, 2), -H * (0.42 + (k % 2) * 0.3), 3, 'wild', k % 2 ? pal.bloom2 ?? 'butter' : pal.bloom ?? 'rose', { tone: 0.45, plain: true, cast: 0.35 });
  data.contact = { w: W + 4, a: 0.3 };
  return finish(data, { season, tags: ['garden', 'hide', 'hedge'] });
}
