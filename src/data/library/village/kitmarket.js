// The Towns and homes pack's shops and market things (docs/library.md): market stalls under striped awnings (fruit,
// bread, flowers, cloth, pottery, cheese, sweets, spices), shop fronts with their display windows (lit at night),
// wall awnings, strings of bunting and paper lanterns, sacks, baskets of goods, a weighing scale, chalk boards, a
// parasol table, vendor carts (lemonade, ice cream, balloons), a flag pole, a street clock, the market's arch.
// Each a family with styles, in the studio's piece format for the game's painter, seeded, never Math.random. The
// goods are drawn by small helpers here so a shop's window, a stall's counter and a crate can all show them.
import { hollySprig } from '../meadow/kit.js';
import { start, finish, rrect, archRect, arcPts, ribbonOf, spine, sag, sagAt, scallops, heartPts, starPts, plank, block, post, leg, nail, knob, seam, shadeIn, glint, glassIn, glowAt, LIT, snowCap, snowMound, footTuft, litter, bloom, leaf, unionPts, lumpPts, leafPts, signIcon, jar, basket, lerp, sd, DEG } from './kit.js';

const { sin, cos, abs, round, max, min, PI } = Math;
const snowR = (pal) => pal.snow ?? 'sky';

// ---------- an awning ----------
// A striped awning seen from the front: its panel flaring a little toward us, stripes in turn, a scalloped valance
// with the stripes running on, the soft shade it throws. Returns { main, top } (top: its upper edge, for snow).
export function awningOf(add, r, { x0, x1, yT, yB, flare = 3, n = 8, a, b, valance = 4.6, cast = 0.6 }) {
  const main = add({ name: 'Awning', type: 'path', pts: [[x0, yT], [x1, yT], [x1 + flare, yB], [x0 - flare, yB]], sharp: [0, 1, 2, 3], soft: false, ramp: a, tone: 0.85, shade: 0.55, rim: 0.5, gloss: 0.1, cast });
  const vx0 = x0 - flare;
  const vx1 = x1 + flare;
  for (let i = 1; i < n; i += 2) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    add({ name: 'Stripe', type: 'path', pts: [[lerp(x0, x1, t0), yT - 1], [lerp(x0, x1, t1), yT - 1], [lerp(vx0, vx1, t1), yB + 1], [lerp(vx0, vx1, t0), yB + 1]], soft: false, ramp: b, tone: 0.45, shade: 0.45, outline: false, clip: main.id });
  }
  const val = add({ name: 'Valance', type: 'path', pts: [[vx0, yB - 0.6], [vx1, yB - 0.6], ...scallops(vx0, vx1, yB + valance * 0.35, n, valance)], ramp: a, tone: 1.05, shade: 0.45, rim: 0.45, cast: 0.55 });
  for (let i = 1; i < n; i += 2) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    add({ name: 'Valance stripe', type: 'path', pts: rrect(lerp(vx0, vx1, t0), yB - 1, lerp(vx0, vx1, t1), yB + valance * 1.6, 0), soft: false, ramp: b, tone: 0.6, shade: 0.4, outline: false, clip: val.id });
  }
  return { main, top: [[x0 - 0.5, yT], [(x0 + x1) / 2, yT - 0.8], [x1 + 0.5, yT]] };
}

// ---------- goods ----------
// Round fruit piled up (apples, oranges, lemons, plums): big enough to read, a leaf here and there.
export function fruitPile(add, r, x, y, w, ramp, { leafR = 'leaf', rows = 2, rr = 3.3 } = {}) {
  for (let row = 0; row < rows; row++) {
    const n = max(1, round(w / (rr * 2.1)) - row);
    for (let k = 0; k < n; k++) {
      const fx = x - ((n - 1) * rr * 2.05) / 2 + k * rr * 2.05 + r.range(-0.4, 0.4);
      add({ name: 'Fruit', type: 'ellipse', e: { cx: fx, cy: y - rr - row * rr * 1.65, rx: rr, ry: rr * 0.94 }, ramp, tone: 0.7 + ((k + row) % 2) * 0.22, shade: 0.55, rim: 0.4, gloss: 0.65, cast: 0.45 });
    }
  }
  leaf(add, x + r.range(-2, 2), y - rr * (rows * 1.65 + 0.6), rr * 1.5, rr * 0.55, -40, leafR, { tone: 0.8, rib: false, cast: 0.3 });
}
// Loaves of bread: round loaves and a long one, their slashes, a dusting of flour.
export function loaves(add, r, x, y, w, ramp = 'oak', { long = true } = {}) {
  const n = max(2, round(w / 11));
  for (let k = 0; k < n; k++) {
    const lx = x - w / 2 + 5.5 + (k * (w - 11)) / max(1, n - 1);
    const L = add({ name: 'Loaf', type: 'path', pts: lumpPts(r, lx, y - 4, 5.6, 4.2, 0.03, 14, y), ramp, tone: 0.75 + (k % 2) * 0.2, shade: 0.55, rim: 0.45, gloss: 0.25, cast: 0.45 });
    for (const d of [-1.8, 1.8]) seam(add, [[lx + d - 1, y - 7], [lx + d + 1, y - 2.6]], ramp, { tone: 0.2, w: 0.9, clip: L.id, name: 'Slash' });
  }
  if (long) {
    const b = add({ name: 'Baguette', type: 'path', pts: ribbonOf(spine(x - w * 0.42, y - 8, w * 0.84, -12, 0, 4), 4, 3.6), ramp, tone: 0.6, shade: 0.5, rim: 0.45, gloss: 0.25, cast: 0.45 });
    for (let k = 1; k < 4; k++) seam(add, [[x - w * 0.42 + k * w * 0.2, y - 10.4 - k * 1.2], [x - w * 0.42 + k * w * 0.2 + 2.4, y - 8.6 - k * 1.2]], ramp, { tone: 0.15, w: 0.8, clip: b.id, name: 'Slash' });
  }
}
// Rolls of cloth stood on end and lying down (bolts): each its colour, a soft spiral at its end.
export function bolts(add, r, x, y, w, ramps) {
  const n = max(2, round(w / 9));
  for (let k = 0; k < n; k++) {
    const bx = x - w / 2 + 4.5 + (k * (w - 9)) / max(1, n - 1);
    const h = r.range(14, 19);
    const b = add({ name: 'Bolt of cloth', type: 'path', pts: rrect(bx - 3.8, y - h, bx + 3.8, y, 1.4), soft: false, ramp: ramps[k % ramps.length], tone: 0.7, shade: 0.55, rim: 0.45, texture: 'folds', seed: sd(r), cast: 0.4 });
    add({ name: 'Cloth end', type: 'ellipse', e: { cx: bx, cy: y - h, rx: 3.8, ry: 1.5 }, ramp: ramps[k % ramps.length], tone: 0.4, shade: 0.3, rim: 0.3 });
    seam(add, [[bx - 3.8, y - h * 0.3], [bx + 3.8, y - h * 0.34]], ramps[k % ramps.length], { tone: 2.2, w: 0.8, clip: b.id, name: 'Tie' });
  }
}
// Pottery: jugs, a vase, a bowl, glazed in turn.
export function pottery(add, r, x, y, w, ramps) {
  const kinds = ['jug', 'vase', 'bowl', 'jug'];
  const n = max(2, round(w / 10));
  for (let k = 0; k < n; k++) {
    const px = x - w / 2 + 5 + (k * (w - 10)) / max(1, n - 1);
    const ramp = ramps[k % ramps.length];
    const kind = kinds[k % kinds.length];
    if (kind === 'bowl') {
      add({ name: 'Bowl', type: 'path', pts: [[px - 5.6, y - 5.4], [px + 5.6, y - 5.4], [px + 3.4, y], [px - 3.4, y]], ramp, tone: 0.7, shade: 0.5, rim: 0.45, gloss: 0.5, cast: 0.4 });
    } else if (kind === 'vase') {
      add({ name: 'Vase', type: 'path', pts: [[px, y], [px - 3, y], [px - 4.4, y - 6], [px - 2.2, y - 12], [px - 2.6, y - 15], [px, y - 15]].concat([[px + 2.6, y - 15], [px + 2.2, y - 12], [px + 4.4, y - 6], [px + 3, y]]), ramp, tone: 0.7, shade: 0.55, rim: 0.45, gloss: 0.55, cast: 0.4 });
      add({ name: 'Painted band', type: 'path', pts: rrect(px - 4.6, y - 7.6, px + 4.6, y - 6, 0.3), soft: false, ramp: 'cream', tone: 0.4, shade: 0.2, outline: false, alpha: 0.8 });
    } else {
      add({ name: 'Jug handle', type: 'path', pts: ribbonOf(arcPts(px + 4, y - 7, 2.4, 3.2, -90, 90, 6), 1.3, 1.3), ramp, tone: 0.9, shade: 0.4 });
      add({ name: 'Jug', type: 'path', pts: [[px, y], [px - 3.6, y], [px - 4.6, y - 5], [px - 3, y - 10], [px - 3.6, y - 11.6], [px, y - 11.6]].concat([[px + 3.6, y - 11.6], [px + 3, y - 10], [px + 4.6, y - 5], [px + 3.6, y]]), ramp, tone: 0.65, shade: 0.55, rim: 0.45, gloss: 0.55, cast: 0.4 });
    }
  }
}
// Cheese: big wheels, one cut with a wedge out, a wedge lying beside.
export function cheeses(add, r, x, y, w, ramp = 'butter', rind = 'oak') {
  const n = max(1, round(w / 16));
  for (let k = 0; k < n; k++) {
    const cx = x - w / 2 + 8 + (k * (w - 16)) / max(1, n - 1);
    add({ name: 'Cheese wheel', type: 'path', pts: rrect(cx - 7.4, y - 7, cx + 7.4, y, 3), soft: false, ramp: rind, tone: 0.7, shade: 0.5, rim: 0.45, gloss: 0.2, cast: 0.45 });
    add({ name: 'Cheese top', type: 'ellipse', e: { cx, cy: y - 7, rx: 7.2, ry: 2 }, ramp, tone: 0.4, shade: 0.3, rim: 0.4 });
  }
  add({ name: 'Wedge', type: 'path', pts: [[x + w / 2 - 12, y], [x + w / 2 - 1, y], [x + w / 2 - 1, y - 5.6]], sharp: [0, 1, 2], ramp, tone: 0.5, shade: 0.45, rim: 0.45, cast: 0.4 });
}
// Open sacks with soft mounds of spice (or grain, or beans) in them, a scoop in one.
export function spiceSacks(add, r, x, y, w, ramps, sack = 'sand') {
  const n = max(2, round(w / 12));
  for (let k = 0; k < n; k++) {
    const sx = x - w / 2 + 6 + (k * (w - 12)) / max(1, n - 1);
    add({ name: 'Spice', type: 'path', pts: [[sx - 5.4, y - 9], [sx - 2, y - 13], [sx + 2.4, y - 13.4], [sx + 5.4, y - 9]], ramp: ramps[k % ramps.length], tone: 0.7, shade: 0.45, rim: 0.45, texture: 'speckle', seed: sd(r), cast: 0.3 });
    add({ name: 'Sack', type: 'path', pts: [[sx - 5, y], [sx - 6.4, y - 6], [sx - 6.8, y - 9.6], [sx - 4.6, y - 8.4], [sx, y - 9.4], [sx + 4.6, y - 8.4], [sx + 6.8, y - 9.6], [sx + 6.4, y - 6], [sx + 5, y]], sharp: [0, 8], ramp: sack, tone: 0.8, shade: 0.55, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.4 });
  }
  add({ name: 'Scoop', type: 'path', pts: ribbonOf([[x - w / 2 + 4, y - 11], [x - w / 2 + 9, y - 17]], 1.4, 1.2), ramp: 'brass', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.4, cast: 0.3 });
}
// Bunches of flowers stood in buckets, each bucket its own flower.
export function flowerBuckets(add, r, x, y, w, ramps, { leafR = 'leaf', bucket = 'iron', kinds = ['wild', 'daisy', 'cosmos', 'poppy'] } = {}) {
  const n = max(2, round(w / 13));
  for (let k = 0; k < n; k++) {
    const bx = x - w / 2 + 6.5 + (k * (w - 13)) / max(1, n - 1);
    for (let j = 0; j < 3; j++) add({ name: 'Stem', type: 'line', pts: [[bx + (j - 1) * 1.6, y - 8], [bx + (j - 1) * 3.4, y - 16 - (j % 2) * 3]], ramp: leafR, tone: 2.2, w: 0.9 });
    leaf(add, bx, y - 11, 5.5, 2, k % 2 ? -40 : -140, leafR, { tone: 0.8, rib: false, cast: 0.3 });
    for (let j = 0; j < 3; j++) bloom(add, r, bx + (j - 1) * 3.6, y - 16.6 - (j % 2) * 3, 2.9, kinds[k % kinds.length], ramps[(k + j) % ramps.length], { tone: 0.45, plain: true, cast: 0.35 });
    add({ name: 'Bucket', type: 'path', pts: [[bx - 5.2, y - 9], [bx + 5.2, y - 9], [bx + 4, y], [bx - 4, y]], sharp: [0, 1, 2, 3], ramp: bucket, tone: 0.75, shade: 0.5, rim: 0.45, gloss: 0.35, cast: 0.4 });
  }
}
// Sweets in tall jars with round lids (striped candy, gumdrops, mints), and a lollipop or two.
export function sweetJars(add, r, x, y, w, ramps) {
  const n = max(2, round(w / 11));
  for (let k = 0; k < n; k++) {
    const jx = x - w / 2 + 5.5 + (k * (w - 11)) / max(1, n - 1);
    jar(add, r, jx, y, 8.4, 12 + (k % 2) * 3, { fill: ramps[k % ramps.length], lid: ramps[(k + 1) % ramps.length], round: k % 2 === 1 });
  }
  const lx = x + w / 2 - 2;
  add({ name: 'Lollipop stick', type: 'path', pts: rrect(lx - 0.5, y - 20, lx + 0.5, y, 0.2), soft: false, ramp: 'cream', tone: 0.4, shade: 0.2 });
  add({ name: 'Lollipop', type: 'ellipse', e: { cx: lx, cy: y - 22.5, rx: 4, ry: 4 }, ramp: ramps[0], tone: 0.6, shade: 0.45, rim: 0.45, gloss: 0.6, cast: 0.35 });
  add({ name: 'Swirl', type: 'line', pts: arcPts(lx, y - 22.5, 2.2, 2.2, 0, 300, 8), ramp: 'cream', tone: 0.2, w: 0.9 });
}
// Hats on little stands (a straw sun hat, a bowler, a beret with a feather-free bow).
export function hats(add, r, x, y, w, ramps) {
  const n = max(2, round(w / 14));
  for (let k = 0; k < n; k++) {
    const hx = x - w / 2 + 7 + (k * (w - 14)) / max(1, n - 1);
    add({ name: 'Stand', type: 'path', pts: [[hx - 3.6, y], [hx - 0.8, y - 2], [hx - 0.8, y - 8], [hx + 0.8, y - 8], [hx + 0.8, y - 2], [hx + 3.6, y]], sharp: [0, 5], ramp: 'walnut', tone: 1, shade: 0.4, rim: 0.3 });
    const kind = k % 3;
    const ramp = ramps[k % ramps.length];
    if (kind === 0) {
      add({ name: 'Brim', type: 'ellipse', e: { cx: hx, cy: y - 9, rx: 8, ry: 2 }, ramp, tone: 0.7, shade: 0.45, rim: 0.45, cast: 0.35 });
      add({ name: 'Crown', type: 'path', pts: [[hx - 4.4, y - 9.4], [hx - 4, y - 14], [hx, y - 15], [hx + 4, y - 14], [hx + 4.4, y - 9.4]], ramp, tone: 0.6, shade: 0.5, rim: 0.45, texture: 'weave', seed: sd(r), cast: 0.4 });
      add({ name: 'Hat band', type: 'path', pts: rrect(hx - 4.4, y - 11.6, hx + 4.4, y - 10, 0.3), soft: false, ramp: ramps[(k + 1) % ramps.length], tone: 0.7, shade: 0.3, outline: false });
    } else if (kind === 1) {
      add({ name: 'Bowler brim', type: 'path', pts: rrect(hx - 6.4, y - 10, hx + 6.4, y - 8.2, 0.9), soft: false, ramp, tone: 1.1, shade: 0.4, rim: 0.4 });
      add({ name: 'Bowler', type: 'path', pts: [[hx - 4.4, y - 9.4], ...arcPts(hx, y - 11.5, 4.4, 5.6, 180, 360, 8).slice(1, -1), [hx + 4.4, y - 9.4]], ramp, tone: 0.9, shade: 0.55, rim: 0.45, gloss: 0.35, cast: 0.4 });
    } else {
      add({ name: 'Beret', type: 'path', pts: lumpPts(r, hx + 0.6, y - 11, 6.6, 3.2, 0.04, 14), ramp, tone: 0.8, shade: 0.55, rim: 0.45, cast: 0.4 });
      knob(add, hx + 0.6, y - 14.4, 1.1, ramp, { name: 'Beret tip' });
    }
  }
}
// What a counter, a window or a crate shows, by kind.
export function goods(add, r, kind, x, y, w, pal) {
  if (kind === 'fruit') {
    fruitPile(add, r, x - w * 0.26, y, w * 0.42, pal.fruit ?? 'coral', { leafR: pal.leaf ?? 'leaf' });
    fruitPile(add, r, x + w * 0.24, y, w * 0.42, pal.fruit2 ?? 'peach', { leafR: pal.leaf ?? 'leaf' });
  } else if (kind === 'bread') loaves(add, r, x, y, w, pal.bread ?? 'oak');
  else if (kind === 'flowers') flowerBuckets(add, r, x, y, w, [pal.bloom ?? 'rose', pal.bloom2 ?? 'butter', 'cream', pal.bloom3 ?? 'lavender'], { leafR: pal.leaf ?? 'leaf', bucket: pal.bucket ?? 'iron' });
  else if (kind === 'cloth') bolts(add, r, x, y, w, [pal.cloth ?? 'rose', pal.cloth2 ?? 'sky', pal.cloth3 ?? 'butter', pal.cloth4 ?? 'sage']);
  else if (kind === 'pottery') pottery(add, r, x, y, w, [pal.pot ?? 'peach', pal.glaze ?? 'sky', pal.glaze2 ?? 'sage', 'cream']);
  else if (kind === 'cheese') cheeses(add, r, x, y, w, pal.cheese ?? 'butter', pal.rind ?? 'oak');
  else if (kind === 'spices') spiceSacks(add, r, x, y, w, [pal.spice ?? 'coral', pal.spice2 ?? 'butter', pal.spice3 ?? 'peach', pal.spice4 ?? 'sage'], pal.sack ?? 'sand');
  else if (kind === 'sweets') sweetJars(add, r, x, y, w, [pal.sweet ?? 'rose', pal.sweet2 ?? 'sky', pal.sweet3 ?? 'butter', pal.sweet4 ?? 'sage']);
  else if (kind === 'hats') hats(add, r, x, y, w, [pal.hat ?? 'sand', pal.hat2 ?? 'plum', pal.hat3 ?? 'coral']);
}

// ---------- a market stall ----------
// A market stall: two back posts and two front ones, a plank counter with a painted front, its goods on top (and
// a crate of more beside it), something hung from the awning's bar (garlic and herbs, scarves, little lanterns), a
// striped awning with its scalloped valance, a chalk price board. A lantern lit at night; snow on the awning.
export function stall(seed, { pal, goods: kind = 'fruit', season = 'all', night = false, name } = {}) {
  const woodR = pal.stallWood ?? pal.wood ?? 'walnut';
  const { data, add, r } = start(seed, name ?? 'Market stall', { cat: 'Stalls', main: woodR, accent: pal.awning ?? 'coral' });
  const W = r.range(72, 84);
  const top = -64;
  const glows = [];
  for (const s of [-1, 1]) post(add, r, s * (W / 2 - 3), 3.6, -top - 4, woodR, { top: 'flat', tone: 1.4, name: 'Back post' });
  // (hung from the bar under the awning)
  const hangY = top + 12;
  add({ name: 'Bar', type: 'path', pts: rrect(-W / 2 + 1, hangY - 1.4, W / 2 - 1, hangY + 0.8, 0.6), soft: false, ramp: woodR, tone: 1.2, shade: 0.4, rim: 0.3 });
  const hang = kind === 'cloth' ? 'scarves' : kind === 'spices' || kind === 'cheese' ? 'herbs' : 'lanterns';
  for (let k = 0; k < 4; k++) {
    const hx = -W * 0.36 + k * W * 0.24 + r.range(-2, 2);
    if (hang === 'scarves') {
      add({ name: 'Scarf', type: 'path', pts: [[hx - 3, hangY], [hx + 3, hangY], [hx + 2.6, hangY + 14 + (k % 2) * 4], [hx + 0.6, hangY + 16 + (k % 2) * 4], [hx - 2.4, hangY + 13 + (k % 2) * 4]], ramp: [pal.cloth ?? 'rose', pal.cloth2 ?? 'sky', pal.cloth3 ?? 'butter', pal.cloth4 ?? 'sage'][k], tone: 0.7, shade: 0.5, rim: 0.4, texture: 'folds', seed: sd(r), cast: 0.4 });
    } else if (hang === 'herbs') {
      add({ name: 'String', type: 'line', pts: [[hx, hangY], [hx, hangY + 4]], ramp: 'sand', tone: 2, w: 0.7 });
      add({ name: k % 2 ? 'Garlic' : 'Herb bunch', type: 'path', pts: k % 2 ? unionPts([{ x: hx, y: hangY + 7, r: 3 }, { x: hx - 1.6, y: hangY + 10, r: 2.8 }, { x: hx + 1.6, y: hangY + 10.4, r: 2.8 }], 22) : [[hx - 1, hangY + 4], [hx + 1, hangY + 4], [hx + 4, hangY + 14], [hx, hangY + 12.6], [hx - 4, hangY + 14]], ramp: k % 2 ? 'cream' : pal.leaf ?? 'leaf', tone: k % 2 ? 0.3 : 1, shade: 0.5, rim: 0.4, texture: k % 2 ? undefined : 'leaves', seed: sd(r), cast: 0.4 });
    } else {
      add({ name: 'String', type: 'line', pts: [[hx, hangY], [hx, hangY + 3]], ramp: 'sand', tone: 2, w: 0.7 });
      const lr = [pal.lantern ?? 'coral', pal.lantern2 ?? 'butter'][k % 2];
      add({ name: 'Paper lantern', type: 'path', pts: lumpPts(r, hx, hangY + 7.6, 3.6, 4.6, 0.01, 14), ramp: night ? 'butter' : lr, tone: night ? 0.15 : 0.7, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.4 });
      if (night) glows.push(glowAt(hx, hangY + 7.6, 26, '#ffd890', 0.35, 0.1));
    }
  }
  // the counter and its goods
  const cy = -22;
  goods(add, r, kind, 0, cy - 2.4, W * 0.84, pal);
  add({ name: 'Counter top', type: 'path', pts: rrect(-W / 2 - 1, cy - 2.6, W / 2 + 1, cy + 1, 1), soft: false, ramp: woodR, tone: 0.7, shade: 0.45, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.45 });
  const front = add({ name: 'Counter front', type: 'path', pts: rrect(-W / 2 + 1, cy + 1, W / 2 - 1, 0, 0.8), soft: false, ramp: woodR, tone: 1, shade: 0.55, rim: 0.35, texture: 'grain', seed: sd(r) });
  for (const t of [0.25, 0.5, 0.75]) seam(add, [[lerp(-W / 2, W / 2, t), cy + 1], [lerp(-W / 2, W / 2, t), 0]], woodR, { tone: 2.8, w: 0.7, clip: front.id, name: 'Plank join' });
  add({ name: 'Painted band', type: 'path', pts: rrect(-W / 2 + 1, cy + 6, W / 2 - 1, cy + 10.4, 0.4), soft: false, ramp: pal.awning ?? 'coral', tone: 0.8, shade: 0.4, outline: false, clip: front.id });
  for (const s of [-1, 1]) post(add, r, s * (W / 2 - 1), 4.2, -top, woodR, { top: 'flat', tone: 1.05, cast: 0.4, name: 'Front post' });
  const aw = awningOf(add, r, { x0: -W / 2 - 2, x1: W / 2 + 2, yT: top - 10, yB: top + 2, flare: 4, n: 9, a: pal.awning ?? 'coral', b: pal.awning2 ?? 'cream' });
  // the price board leaning at its side
  const bx = W / 2 + 7;
  add({ name: 'Price board', type: 'path', pts: [[bx - 6, 0], [bx - 4.6, -15], [bx + 4.6, -15], [bx + 6, 0], [bx + 4.4, 0], [bx + 3.4, -12.4], [bx - 3.4, -12.4], [bx - 4.4, 0]], sharp: [0, 1, 2, 3, 4, 5, 6, 7], ramp: woodR, tone: 1, shade: 0.4, rim: 0.4, cast: 0.4 });
  const cb = add({ name: 'Chalk board', type: 'path', pts: rrect(bx - 4, -14.4, bx + 4, -3, 0.8), soft: false, ramp: pal.chalk ?? 'slate', tone: 2.4, shade: 0.3, rim: 0.2 });
  seam(add, [[bx - 2.4, -10], [bx + 2.2, -10.4]], 'cream', { tone: 0.2, w: 0.7, clip: cb.id, name: 'Chalk' });
  signIcon(add, r, bx, -6.4, 2, kind === 'bread' ? 'bread' : kind === 'flowers' ? 'flower' : kind === 'fruit' ? 'apple' : 'heart', [pal.iconA ?? 'cream', pal.leaf ?? 'leaf']);
  if (night) {
    const lx = -W / 2 + 6;
    add({ name: 'Hanging lantern', type: 'path', pts: rrect(lx - 2.8, top + 6, lx + 2.8, top + 13, 1), soft: false, ramp: 'butter', tone: 0.1, shade: 0.3, gloss: 0.6, rim: 0.3, cast: 0.4 });
    glows.push(glowAt(lx, top + 9.5, 70, '#ffd890', 0.5, 0.15));
  }
  if (season === 'winter') snowCap(add, r, aw.top, snowR(pal), { th: 2.8, drips: 3 });
  else if (season === 'autumn') {
    for (const [x, s] of [[-W / 2 - 6, 1], [-W / 2 - 13, 0.8]]) add({ name: 'Pumpkin', type: 'path', pts: unionPts([{ x: x - 2.6 * s, y: -4 * s, r: 4 * s }, { x: x + 2.6 * s, y: -4 * s, r: 4 * s }, { x, y: -4.6 * s, r: 4.6 * s }], 24, 0), ramp: pal.pumpkin ?? 'peach', tone: 0.8, shade: 0.5, rim: 0.45, gloss: 0.2, cast: 0.4 });
  }
  data.contact = { w: W + 20, a: 0.28 };
  return finish(data, { season, glow: glows.length ? glows : undefined, tags: ['stall', 'shop', 'buy', kind] });
}

// ---------- a shop front ----------
// A shop's front: its wall (brick or painted boards), a sign board along the top with its picture, a big display
// window (its goods on two shelves inside, lit warm at night), a glazed door with a little bell, a striped awning
// over both, pots or a crate by the door. Snow on the awning and sill in winter.
export function shopFront(seed, { pal, kind = 'fruit', icon = 'apple', season = 'all', night = false, name, wall = 'brick' } = {}) {
  const wallR = wall === 'brick' ? pal.brick ?? 'coral' : pal.shopWall ?? pal.wall ?? 'cream';
  const { data, add, r } = start(seed, name ?? 'Shop front', { cat: 'Shops', main: wallR, accent: pal.awning ?? 'coral', layer: 'back' });
  const W = r.range(96, 108);
  const H = 92;
  const glows = [];
  add({ name: 'Wall', type: 'path', pts: rrect(-W / 2, -H, W / 2, 0, 0.8), soft: false, ramp: wallR, tone: wall === 'brick' ? 1 : 0.85, shade: 0.5, rim: 0.4, texture: wall === 'brick' ? 'bricks' : 'grain', seed: sd(r) });
  add({ name: 'Cornice', type: 'path', pts: rrect(-W / 2 - 3, -H - 4, W / 2 + 3, -H + 2, 1.4), soft: false, ramp: pal.trim ?? 'cream', tone: 0.7, shade: 0.45, rim: 0.5, cast: 0.5 });
  const sb = add({ name: 'Sign board', type: 'path', pts: rrect(-W / 2 + 6, -H + 4, W / 2 - 6, -H + 18, 2), soft: false, ramp: pal.signBoard ?? pal.shopPaint ?? 'walnut', tone: 1, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.45 });
  add({ name: 'Sign border', type: 'path', pts: rrect(-W / 2 + 8, -H + 6, W / 2 - 8, -H + 16, 1.4), soft: false, ramp: pal.signPaint ?? 'brass', tone: 0.6, shade: 0.3, alpha: 0.5, outline: false, clip: sb.id });
  signIcon(add, r, -W * 0.22, -H + 11, 4.6, icon, [pal.iconA ?? 'butter', pal.iconB ?? 'cream']);
  signIcon(add, r, W * 0.22, -H + 11, 4.6, icon, [pal.iconA ?? 'butter', pal.iconB ?? 'cream']);
  signIcon(add, r, 0, -H + 11, 3.4, 'star', [pal.signPaint ?? 'brass', 'cream']);
  // the display window (left) and its goods
  const wx0 = -W / 2 + 6;
  const wx1 = W * 0.14;
  const wy0 = -H + 30;
  const wy1 = -12;
  add({ name: 'Window frame', type: 'path', pts: rrect(wx0 - 2.4, wy0 - 2.4, wx1 + 2.4, wy1 + 2, 1.2), soft: false, ramp: pal.shopPaint ?? 'cream', tone: 0.85, shade: 0.45, rim: 0.45, cast: 0.45 });
  const g = add({ name: night ? 'Display window (lit)' : 'Display window', type: 'path', pts: rrect(wx0, wy0, wx1, wy1, 0.8), soft: false, ramp: night ? 'butter' : pal.glass ?? 'sky', tone: night ? 0.3 : 1.2, shade: 0.4, rim: 0.2 });
  if (night) add({ name: 'Warm light inside', type: 'ellipse', e: { cx: (wx0 + wx1) / 2, cy: (wy0 + wy1) / 2, rx: (wx1 - wx0) * 0.5, ry: (wy1 - wy0) * 0.45 }, color: '#fff2c8', flat: true, alpha: 0.7, outline: false, blur: 3, clip: g.id });
  const shelfY = lerp(wy0, wy1, 0.5);
  add({ name: 'Shelf', type: 'path', pts: rrect(wx0, shelfY - 0.6, wx1, shelfY + 1.4, 0.3), soft: false, ramp: 'walnut', tone: 1, shade: 0.3, clip: g.id });
  const before = data.shapes.length;
  goods(add, r, kind, (wx0 + wx1) / 2, shelfY - 0.6, (wx1 - wx0) * 0.86, pal);
  goods(add, r, kind === 'fruit' ? 'flowers' : kind, (wx0 + wx1) / 2, wy1 - 0.6, (wx1 - wx0) * 0.86, pal);
  for (const s of data.shapes.slice(before)) if (!s.clip) s.clip = g.id;
  add({ name: 'Glass shine', type: 'path', pts: [[wx0 + 4, wy1], [wx0 + 14, wy1], [wx0 + 30, wy0], [wx0 + 20, wy0]], color: '#ffffff', flat: true, alpha: night ? 0.12 : 0.28, outline: false, clip: g.id });
  add({ name: 'Glazing bar', type: 'path', pts: rrect((wx0 + wx1) / 2 - 0.8, wy0, (wx0 + wx1) / 2 + 0.8, wy1, 0.3), soft: false, ramp: pal.shopPaint ?? 'cream', tone: 0.8, shade: 0.3, clip: g.id });
  add({ name: 'Sill', type: 'path', pts: rrect(wx0 - 4, wy1 + 1, wx1 + 4, wy1 + 4.4, 1), soft: false, ramp: pal.stone ?? 'stone', tone: 0.7, shade: 0.45, rim: 0.5, cast: 0.45 });
  if (night) glows.push(glowAt((wx0 + wx1) / 2, (wy0 + wy1) / 2, 90, LIT, 0.45, 0.04));
  // the door (right)
  const dx = W * 0.33;
  const dw = 22;
  const dh = 46;
  add({ name: 'Door frame', type: 'path', pts: rrect(dx - dw / 2 - 2.6, -dh - 2.6, dx + dw / 2 + 2.6, 0, 1), soft: false, ramp: pal.shopPaint ?? 'cream', tone: 0.85, shade: 0.45, rim: 0.45, cast: 0.4 });
  add({ name: 'Door', type: 'path', pts: rrect(dx - dw / 2, -dh, dx + dw / 2, 0, 0.8), soft: false, ramp: pal.door ?? pal.shopPaint ?? 'walnut', tone: 1, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r) });
  glassIn(add, rrect(dx - dw / 2 + 3, -dh + 3, dx + dw / 2 - 3, -dh * 0.45, 0.6), { night, glass: pal.glass ?? 'sky', name: 'Door glass' });
  add({ name: 'Kick plate', type: 'path', pts: rrect(dx - dw / 2 + 2.4, -10, dx + dw / 2 - 2.4, -3, 0.6), soft: false, ramp: pal.door ?? pal.shopPaint ?? 'walnut', tone: 1.4, shade: 0.4, rim: 0.3 });
  knob(add, dx + dw / 2 - 4, -dh * 0.4, 1.3, pal.brass ?? 'brass');
  add({ name: 'Shop bell', type: 'path', pts: [[dx - 2, -dh - 4], [dx - 2.6, -dh - 0.5], [dx + 2.6, -dh - 0.5], [dx + 2, -dh - 4], [dx, -dh - 5]], ramp: pal.brass ?? 'brass', tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.4 });
  add({ name: 'Step', type: 'path', pts: rrect(dx - dw / 2 - 5, -2.6, dx + dw / 2 + 5, 0.6, 1), soft: false, ramp: pal.stone ?? 'stone', tone: 0.8, shade: 0.4, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.35 });
  const aw = awningOf(add, r, { x0: -W / 2 + 2, x1: W / 2 - 2, yT: -H + 22, yB: -H + 32, flare: 4, n: 11, a: pal.awning ?? 'coral', b: pal.awning2 ?? 'cream' });
  // by the door: pots, or a crate of goods
  if (season === 'winter') {
    snowCap(add, r, aw.top, snowR(pal), { th: 2.8, drips: 3 });
    snowCap(add, r, [[wx0 - 4, wy1 + 1.2], [(wx0 + wx1) / 2, wy1 + 0.2], [wx1 + 4, wy1 + 1.2]], snowR(pal), { th: 1.8, drips: 1, name: 'Snow on the sill' });
    hollySprig(add, r, dx, -dh * 0.72, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
    snowMound(add, r, 0, W + 8, snowR(pal), 2.6);
  } else {
    const px = W / 2 + 5;
    add({ name: 'Pot', type: 'path', pts: [[px - 5, 0], [px - 6.4, -10], [px + 6.4, -10], [px + 5, 0]], sharp: [0, 3], ramp: pal.pot ?? 'peach', tone: 0.9, shade: 0.55, rim: 0.45, gloss: 0.2, cast: 0.4 });
    add({ name: 'Pot greens', type: 'path', pts: unionPts([{ x: px - 4, y: -12, r: 4 }, { x: px + 0.6, y: -15, r: 4.6 }, { x: px + 4.4, y: -12, r: 3.8 }], 22, -9), ramp: season === 'autumn' ? pal.autumn ?? 'peach' : pal.leaf ?? 'leaf', tone: 1, shade: 0.55, rim: 0.45, texture: 'leaves', seed: sd(r), cast: 0.4 });
    if (season !== 'autumn') bloom(add, r, px, -16.6, 2.6, 'wild', pal.bloom ?? 'rose', { tone: 0.45, plain: true, cast: 0.35 });
  }
  data.contact = { w: W + 10, a: 0.3 };
  return finish(data, { season, glow: glows.length ? glows : undefined, tags: ['shop', 'building', 'door', kind] });
}

// ---------- on the walls and overhead ----------
// A wall awning on its own (over a window or a doorway): its brackets and the striped panel. Snow in winter.
export function wallAwning(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Striped awning', { cat: 'Awnings', main: pal.awning ?? 'coral', accent: pal.awning2 ?? 'cream', rests: 'wall' });
  const W = r.range(58, 70);
  add({ name: 'Wall rail', type: 'path', pts: rrect(-W / 2 - 1, -2, W / 2 + 1, 1.4, 0.8), soft: false, ramp: pal.metal ?? 'iron', tone: 1.1, shade: 0.4, rim: 0.4, gloss: 0.3 });
  for (const s of [-1, 1]) add({ name: 'Bracket', type: 'path', pts: ribbonOf([[s * (W / 2 - 2), 0], [s * (W / 2 + 1), 8], [s * (W / 2 + 2), 14]], 1.6, 1.2), ramp: pal.metal ?? 'iron', tone: 1.1, shade: 0.4, rim: 0.4, cast: 0.4 });
  const aw = awningOf(add, r, { x0: -W / 2, x1: W / 2, yT: 0, yB: 14, flare: 3, n: 9, a: pal.awning ?? 'coral', b: pal.awning2 ?? 'cream' });
  if (season === 'winter') snowCap(add, r, aw.top.map(([x, y]) => [x, y - 0.5]), snowR(pal), { th: 2.6, drips: 3 });
  return finish(data, { season, moves: { kind: 'cloth', parts: data.shapes.filter((s) => /Valance/.test(s.name)).map((s) => s.id), amount: 0.4 }, tags: ['awning', 'shop', 'shade'] });
}
// A string of bunting hung between two hooks (it sways in the wind: a rope).
export function buntingString(seed, { pal, season = 'all', name, shape = 'tri' } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bunting', { cat: 'Bunting', main: pal.awning ?? 'coral', accent: pal.awning2 ?? 'cream', rests: 'hang' });
  const W = r.range(96, 120);
  const ramps = [pal.awning ?? 'coral', pal.flag2 ?? 'butter', pal.flag3 ?? 'sky', pal.awning2 ?? 'cream', pal.flag4 ?? 'sage'];
  for (const s of [-1, 1]) knob(add, s * W / 2, 0, 1.8, pal.metal ?? 'iron', { name: 'Hook' });
  const before = data.shapes.length;
  const line = sag(-W / 2, 0, W / 2, 0, 12, 14);
  add({ name: 'String', type: 'line', pts: line, ramp: 'cream', tone: 2.4, w: 0.9 });
  const n = round(W / 10);
  for (let k = 0; k < n; k++) {
    const x = -W / 2 + ((k + 0.5) / n) * W;
    const y = sagAt(-W / 2, 0, W / 2, 0, 12, x);
    const fw = 4.2;
    const fh = 8;
    const pts = shape === 'round' ? [[x - fw, y], [x - fw, y + fh * 0.55], ...arcPts(x, y + fh * 0.55, fw, fh * 0.45, 180, 0, 6).slice(1, -1), [x + fw, y + fh * 0.55], [x + fw, y]] : [[x - fw, y], [x, y + fh], [x + fw, y]];
    add({ name: 'Flag', type: 'path', pts, sharp: shape === 'round' ? [0, pts.length - 1] : [0, 1, 2], ramp: ramps[k % ramps.length], tone: 0.75, shade: 0.45, rim: 0.4, cast: 0.3 });
    if (season === 'winter' && k % 3 === 1) add({ name: 'Snow on a flag', type: 'path', pts: [[x - fw, y - 0.4], [x, y - 1.6], [x + fw, y - 0.4], [x + fw * 0.6, y + 1.2], [x - fw * 0.6, y + 1.2]], ramp: snowR(pal), tone: 0.15, shade: 0.3, rim: 0.5 });
  }
  const parts = data.shapes.slice(before).map((s) => s.id);
  return finish(data, { season, moves: { kind: 'rope', parts, amount: 0.5 }, tags: ['bunting', 'festive', 'hang'] });
}
// A string of round paper lanterns between two hooks: soft colours by day, glowing warm at night.
export function lanternString(seed, { pal, season = 'all', night = false, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Lantern string', { cat: 'Lanterns', main: pal.lantern ?? 'coral', accent: pal.lantern2 ?? 'butter', rests: 'hang' });
  const W = r.range(100, 124);
  for (const s of [-1, 1]) knob(add, s * W / 2, 0, 1.8, pal.metal ?? 'iron', { name: 'Hook' });
  const before = data.shapes.length;
  const dip = 16;
  add({ name: 'Wire', type: 'line', pts: sag(-W / 2, 0, W / 2, 0, dip, 14), ramp: 'slate', tone: 2.2, w: 0.8 });
  const n = 5;
  const glows = [];
  const ramps = [pal.lantern ?? 'coral', pal.lantern2 ?? 'butter', pal.lantern3 ?? 'sky'];
  for (let k = 0; k < n; k++) {
    const x = -W / 2 + ((k + 0.5) / n) * W;
    const y = sagAt(-W / 2, 0, W / 2, 0, dip, x);
    const rr = r.range(5, 6.2);
    add({ name: 'Lantern cap', type: 'path', pts: rrect(x - 2.4, y + 0.4, x + 2.4, y + 2.4, 0.6), soft: false, ramp: 'slate', tone: 1.4, shade: 0.3, rim: 0.3 });
    const l = add({ name: night ? 'Paper lantern (lit)' : 'Paper lantern', type: 'path', pts: lumpPts(r, x, y + 3 + rr, rr, rr * 1.1, 0.01, 16), ramp: night ? 'butter' : ramps[k % 3], tone: night ? 0.1 : 0.6, shade: night ? 0.3 : 0.5, rim: 0.45, gloss: 0.3, cast: 0.4 });
    for (const t of [-0.45, 0, 0.45]) seam(add, [[x - rr, y + 3 + rr + t * rr], [x + rr, y + 3 + rr + t * rr]], night ? 'butter' : ramps[k % 3], { tone: night ? 1 : 1.8, w: 0.6, clip: l.id, name: 'Rib' });
    if (night) glows.push(glowAt(x, y + 3 + rr, 40, '#ffd890', 0.4, 0.12));
    if (season === 'winter') snowCap(add, r, [[x - 2.6, y + 0.4], [x, y - 0.6], [x + 2.6, y + 0.4]], snowR(pal), { th: 1.4, drips: 0 });
  }
  const parts = data.shapes.slice(before).map((s) => s.id);
  return finish(data, { season, glow: glows.length ? glows : undefined, moves: { kind: 'rope', parts, amount: 0.5 }, tags: ['lanterns', 'light', 'festive', 'hang'] });
}

// ---------- on the ground ----------
// Sacks: a slumped row of two or three (flour, grain, beans), one open with a scoop, tied ones with string.
export function sacks(seed, { pal, season = 'all', name, open = 'flour' } = {}) {
  const sackR = pal.sack ?? 'sand';
  const { data, add, r } = start(seed, name ?? 'Sacks', { cat: 'Sacks', main: sackR, accent: pal.wood ?? 'walnut' });
  const fill = open === 'flour' ? 'cream' : open === 'beans' ? pal.beans ?? 'coral' : pal.grain ?? 'butter';
  // (the back one, tied)
  add({ name: 'Sack', type: 'path', pts: [[-20, 0], [-22, -10], [-19, -20], [-16, -22], [-14, -27], [-11, -27.6], [-9, -22], [-5, -19], [-3, -9], [-4, 0]], sharp: [0, 9], ramp: sackR, tone: 1.05, shade: 0.6, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.4 });
  add({ name: 'Tie', type: 'path', pts: rrect(-15.4, -24, -9.6, -22, 0.6), soft: false, ramp: pal.rope ?? 'oak', tone: 1, shade: 0.3, rim: 0.3, cast: 0.3 });
  // (the open one in front)
  add({ name: 'Open sack', type: 'path', pts: [[-6, 0], [-9, -8], [-10.4, -16], [-6, -14.4], [0, -15.6], [6, -14.4], [10.4, -16], [9, -8], [6, 0]], sharp: [0, 8], ramp: sackR, tone: 0.8, shade: 0.55, rim: 0.45, texture: 'weave', seed: sd(r), cast: 0.45 });
  add({ name: 'Rolled rim', type: 'path', pts: rrect(-10.6, -17.6, 10.6, -14, 1.8), soft: false, ramp: sackR, tone: 0.6, shade: 0.4, rim: 0.5, texture: 'weave', seed: sd(r), cast: 0.4 });
  add({ name: open === 'flour' ? 'Flour' : 'Grain', type: 'path', pts: [[-9, -17], [-4, -21], [1, -22.4], [6, -20.6], [9.4, -17]], ramp: fill, tone: open === 'flour' ? 0.3 : 0.7, shade: 0.4, rim: 0.45, texture: open === 'flour' ? undefined : 'speckle', seed: sd(r), cast: 0.3 });
  add({ name: 'Scoop', type: 'path', pts: [[2, -21], [7.6, -27], [9.6, -25.4], [4.4, -19.6]], sharp: [0, 1, 2, 3], ramp: 'brass', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.4 });
  add({ name: 'Stamp', type: 'path', pts: heartPts(0, -7, 6, 5.4), ramp: pal.stamp ?? 'coral', tone: 1, shade: 0.2, outline: false, alpha: 0.7 });
  // (a small one leaning on the right)
  add({ name: 'Small sack', type: 'path', pts: [[8, 0], [9, -8], [12, -13], [14, -16], [17, -15], [18.6, -10], [20, 0]], sharp: [0, 6], ramp: sackR, tone: 1.15, shade: 0.6, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.45 });
  add({ name: 'Tie', type: 'path', pts: rrect(11.6, -14.4, 16.2, -12.6, 0.6), soft: false, ramp: pal.rope ?? 'oak', tone: 1, shade: 0.3, rim: 0.3, cast: 0.3 });
  if (season === 'winter') snowCap(add, r, [[-22, -19], [-16, -22.6], [-11, -27.8], [-6, -20], [-4, -14]], snowR(pal), { th: 2, drips: 1 });
  data.contact = { w: 46, a: 0.3 };
  return finish(data, { season, tags: ['sack', 'storage', open] });
}
// A weighing scale on a little table: a pan each side of a beam on its pillar, fruit in one pan and brass weights
// in the other (it tips: a turn of the beam).
export function scale(seed, { pal, season = 'all', name } = {}) {
  const b = pal.brass ?? 'brass';
  const { data, add, r } = start(seed, name ?? 'Weighing scale', { cat: 'Market', main: b, accent: pal.wood ?? 'walnut' });
  add({ name: 'Table', type: 'path', pts: rrect(-20, -22, 20, -18, 1.2), soft: false, ramp: pal.wood ?? 'walnut', tone: 0.75, shade: 0.45, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.4 });
  for (const s of [-1, 1]) leg(add, r, s * 16, -18, 3, pal.wood ?? 'walnut', { tone: 1.2 });
  add({ name: 'Foot', type: 'path', pts: rrect(-6, -25, 6, -22, 1), soft: false, ramp: b, tone: 0.9, shade: 0.4, rim: 0.45, gloss: 0.4 });
  add({ name: 'Pillar', type: 'path', pts: rrect(-1.4, -44, 1.4, -24.6, 0.6), soft: false, ramp: b, tone: 0.8, shade: 0.4, rim: 0.45, gloss: 0.5 });
  const beam = add({ name: 'Beam', type: 'path', pts: rrect(-17, -45.6, 17, -43.4, 1), soft: false, ramp: b, tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.35 });
  knob(add, 0, -44.5, 2, b, { name: 'Pivot' });
  const parts = [beam.id];
  for (const s of [-1, 1]) {
    const px = s * 15;
    for (const d of [-1, 1]) parts.push(add({ name: 'Pan string', type: 'line', pts: [[px, -44], [px + d * 6, -32]], ramp: b, tone: 1.6, w: 0.6 }).id);
    if (s < 0) {
      for (const [dx, dy] of [[-3, 0], [3, 0], [0, -4.4]]) parts.push(add({ name: 'Apple', type: 'ellipse', e: { cx: px + dx, cy: -35.4 + dy, rx: 2.8, ry: 2.6 }, ramp: pal.fruit ?? 'coral', tone: 0.7, shade: 0.5, rim: 0.4, gloss: 0.6, cast: 0.4 }).id);
    } else {
      parts.push(add({ name: 'Weight', type: 'path', pts: [[px - 3.6, -32.6], [px - 2.6, -37], [px + 2.6, -37], [px + 3.6, -32.6]], sharp: [0, 3], ramp: b, tone: 1, shade: 0.45, rim: 0.45, gloss: 0.4, cast: 0.4 }).id);
      parts.push(knob(add, px, -38.6, 1.4, b, { name: 'Weight knob' }).id);
    }
    parts.push(add({ name: 'Pan', type: 'path', pts: [[px - 7, -32.6], [px + 7, -32.6], [px + 4, -29.4], [px - 4, -29.4]], sharp: [0, 1], ramp: b, tone: 0.65, shade: 0.45, rim: 0.5, gloss: 0.5, cast: 0.4 }).id);
  }
  if (season === 'winter') snowCap(add, r, [[-20, -22.2], [0, -23], [20, -22.2]], snowR(pal), { th: 1.6, drips: 1 });
  data.contact = { w: 44, a: 0.28 };
  return finish(data, { season, moves: { kind: 'turn', pivot: [0, -44.5], parts, amount: 0.15 }, tags: ['market', 'weigh', 'shop'] });
}
// A chalk board (an A-frame on the pavement): a slate in a wooden frame with chalk drawings of today's goods (a
// cup, a loaf, a flower...), a tray with chalk, a little pot of flowers at its foot.
export function chalkBoard(seed, { pal, season = 'all', name, icons = ['cup', 'heart'] } = {}) {
  const woodR = pal.wood ?? 'walnut';
  const { data, add, r } = start(seed, name ?? 'Chalk board', { cat: 'Signs', main: woodR, accent: pal.chalk ?? 'slate' });
  add({ name: 'Back leg', type: 'path', pts: [[6, 0], [2, -40], [5, -40], [10, 0]], sharp: [0, 1, 2, 3], ramp: woodR, tone: 1.5, shade: 0.4, rim: 0.3 });
  add({ name: 'Frame', type: 'path', pts: [[-15, 0], [-11, -42], [11, -42], [15, 0], [11.4, 0], [8.4, -38.4], [-8.4, -38.4], [-11.4, 0]], sharp: [0, 1, 2, 3, 4, 5, 6, 7], ramp: woodR, tone: 1, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  const slate = add({ name: 'Slate', type: 'path', pts: [[-11.4, -6], [-8.6, -38.6], [8.6, -38.6], [11.4, -6]], sharp: [0, 1, 2, 3], ramp: pal.chalk ?? 'slate', tone: 2.5, shade: 0.35, rim: 0.2 });
  add({ name: 'Chalk dust', type: 'ellipse', e: { cx: -2, cy: -24, rx: 9, ry: 12 }, ramp: pal.chalk ?? 'slate', tone: 1.9, shade: 0, alpha: 0.35, outline: false, blur: 2, clip: slate.id });
  add({ name: 'Chalk heading', type: 'line', pts: [[-6, -34], [-3, -35.2], [0, -34], [3, -35.2], [6, -34]], ramp: 'cream', tone: 0.2, w: 1, clip: slate.id });
  signIcon(add, r, -3.6, -26, 4.2, icons[0], [pal.iconA ?? 'cream', pal.iconB ?? 'butter']);
  signIcon(add, r, 4.4, -16.4, 3.4, icons[1] ?? 'heart', [pal.iconC ?? 'rose', 'cream']);
  seam(add, [[-7, -12], [0, -11.4]], 'cream', { tone: 0.2, w: 0.8, clip: slate.id, name: 'Chalk line' });
  add({ name: 'Chalk tray', type: 'path', pts: rrect(-12, -7, 12, -4.6, 0.8), soft: false, ramp: woodR, tone: 0.8, shade: 0.4, rim: 0.45, cast: 0.4 });
  add({ name: 'Chalk', type: 'path', pts: rrect(3, -8.4, 8, -6.8, 0.6), soft: false, ramp: 'cream', tone: 0.2, shade: 0.3 });
  if (season === 'winter') snowCap(add, r, [[-11.4, -42.2], [0, -43], [11.4, -42.2]], snowR(pal), { th: 2, drips: 1 });
  else {
    add({ name: 'Little pot', type: 'path', pts: [[14, 0], [13, -6.4], [21, -6.4], [20, 0]], sharp: [0, 3], ramp: pal.pot ?? 'peach', tone: 0.9, shade: 0.5, rim: 0.4, cast: 0.4 });
    bloom(add, r, 17, -9.4, 2.8, 'wild', season === 'autumn' ? pal.autumn ?? 'peach' : pal.bloom ?? 'rose', { tone: 0.45, plain: true, cast: 0.35 });
  }
  data.contact = { w: 34, a: 0.28 };
  return finish(data, { season, tags: ['sign', 'menu', 'read'] });
}
// A table under a striped parasol, two folding chairs, a jug of lemonade and glasses on it; the parasol's
// scallops flutter in the wind (cloth). Snow on the parasol in winter.
export function parasolTable(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Parasol table', { cat: 'Market', main: pal.awning ?? 'coral', accent: pal.wood ?? 'walnut' });
  const m = pal.metal ?? 'iron';
  for (const s of [-1, 1]) {
    const cx = s * 22;
    add({ name: 'Chair back', type: 'path', pts: [[cx - s * 5, -30], [cx - s * 4, -14], [cx + s * 5, -14], [cx + s * 5.6, -30]], sharp: [0, 1, 2, 3], ramp: pal.chair ?? m, tone: 0.9, shade: 0.45, rim: 0.45, cast: 0.3 });
    add({ name: 'Chair seat', type: 'path', pts: rrect(cx - 6.4, -15.4, cx + 6.4, -12.6, 1), soft: false, ramp: pal.chair ?? m, tone: 0.7, shade: 0.4, rim: 0.5, cast: 0.4 });
    for (const d of [-1, 1]) add({ name: 'Chair leg', type: 'path', pts: ribbonOf([[cx + d * 5, -12.6], [cx + d * 6.4, 0]], 1.4, 1.2), ramp: pal.chair ?? m, tone: 1.2, shade: 0.4 });
  }
  add({ name: 'Pole', type: 'path', pts: rrect(-1.2, -72, 1.2, -20, 0.5), soft: false, ramp: pal.wood ?? 'walnut', tone: 1, shade: 0.4, rim: 0.4 });
  add({ name: 'Table leg', type: 'path', pts: [[-1.6, -19], [-2.4, -2], [-8, 0], [8, 0], [2.4, -2], [1.6, -19]], sharp: [2, 3], ramp: m, tone: 1.1, shade: 0.45, rim: 0.4 });
  add({ name: 'Table top', type: 'path', pts: rrect(-15, -22, 15, -18.6, 1.4), soft: false, ramp: pal.tableTop ?? 'cream', tone: 0.5, shade: 0.45, rim: 0.5, gloss: 0.2, cast: 0.45 });
  add({ name: 'Lemonade jug', type: 'path', pts: [[-9, -22], [-10, -28], [-8, -32], [-4, -32], [-2.6, -28], [-3.4, -22]], sharp: [0, 5], ramp: pal.glass ?? 'sky', tone: 0.3, shade: 0.35, rim: 0.45, gloss: 0.6, alpha: 0.9, cast: 0.35 });
  add({ name: 'Lemonade', type: 'path', pts: rrect(-9.8, -28, -2.8, -22.4, 1), soft: false, ramp: pal.lemon ?? 'butter', tone: 0.5, shade: 0.3, outline: false, alpha: 0.85 });
  for (const gx of [4, 9]) add({ name: 'Glass', type: 'path', pts: [[gx - 2, -22], [gx - 2.4, -27.6], [gx + 2.4, -27.6], [gx + 2, -22]], sharp: [0, 1, 2, 3], ramp: pal.lemon ?? 'butter', tone: 0.4, shade: 0.3, rim: 0.4, gloss: 0.6, cast: 0.3 });
  add({ name: 'Lemon slice', type: 'ellipse', e: { cx: 9.6, cy: -28, rx: 1.8, ry: 1.8 }, ramp: pal.lemon ?? 'butter', tone: 0.7, shade: 0.3, rim: 0.3 });
  // the parasol
  const P0 = -72;
  const canopy = add({ name: 'Parasol', type: 'path', pts: [[-34, P0 + 14], [-22, P0 + 2], [0, P0 - 4], [22, P0 + 2], [34, P0 + 14]], sharp: [0, 4], ramp: pal.awning ?? 'coral', tone: 0.8, shade: 0.55, rim: 0.5, gloss: 0.15, cast: 0.6 });
  for (let k = 1; k < 8; k += 2) {
    const t0 = k / 8;
    const t1 = (k + 1) / 8;
    add({ name: 'Parasol stripe', type: 'path', pts: [[0, P0 - 5], [lerp(-34, 34, t0), P0 + 15], [lerp(-34, 34, t1), P0 + 15]], ramp: pal.awning2 ?? 'cream', tone: 0.45, shade: 0.4, outline: false, clip: canopy.id });
  }
  const val = add({ name: 'Parasol scallops', type: 'path', pts: [[-34, P0 + 13], [34, P0 + 13], ...scallops(-34, 34, P0 + 14.4, 8, 3.6)], ramp: pal.awning ?? 'coral', tone: 1, shade: 0.4, rim: 0.4, cast: 0.45 });
  knob(add, 0, P0 - 6, 1.8, pal.wood ?? 'walnut', { name: 'Finial' });
  if (season === 'winter') snowCap(add, r, [[-30, P0 + 10], [-20, P0 + 1.4], [0, P0 - 4.6], [20, P0 + 1.4], [30, P0 + 10]], snowR(pal), { th: 3, drips: 3 });
  data.contact = { w: 60, a: 0.28 };
  return finish(data, { season, moves: { kind: 'cloth', parts: [val.id], amount: 0.4 }, tags: ['sit', 'eat', 'shade', 'market'] });
}
// A vendor cart with a parasol: lemonade (a big glass jar with a tap, lemons), ice cream (tubs under a lid, cones
// on top), or balloons (a bunch on strings tied to its handle: they bob).
export function vendorCart(seed, { pal, kind = 'lemonade', season = 'all', name } = {}) {
  const bodyR = pal.cart ?? pal.awning2 ?? 'cream';
  const { data, add, r } = start(seed, name ?? 'Vendor cart', { cat: 'Carts', main: bodyR, accent: pal.awning ?? 'coral' });
  let moves;
  // (the parasol on its pole behind)
  add({ name: 'Pole', type: 'path', pts: rrect(-15, -76, -13, -30, 0.5), soft: false, ramp: pal.metal ?? 'iron', tone: 1, shade: 0.4, rim: 0.4 });
  const P0 = -76;
  const canopy = add({ name: 'Parasol', type: 'path', pts: [[-40, P0 + 12], [-28, P0 + 2], [-14, P0 - 3], [0, P0 + 2], [12, P0 + 12]], sharp: [0, 4], ramp: pal.awning ?? 'coral', tone: 0.8, shade: 0.55, rim: 0.5, cast: 0.5 });
  for (let k = 1; k < 6; k += 2) add({ name: 'Parasol stripe', type: 'path', pts: [[-14, P0 - 4], [lerp(-40, 12, k / 6), P0 + 13], [lerp(-40, 12, (k + 1) / 6), P0 + 13]], ramp: pal.awning2 ?? 'cream', tone: 0.45, shade: 0.4, outline: false, clip: canopy.id });
  // what it sells, on top
  if (kind === 'lemonade') {
    const j = add({ name: 'Big jar', type: 'path', pts: rrect(-8, -52, 8, -30, 3), soft: false, ramp: pal.glass ?? 'sky', tone: 0.35, shade: 0.35, rim: 0.45, gloss: 0.6, alpha: 0.9, cast: 0.4 });
    add({ name: 'Lemonade', type: 'path', pts: rrect(-9, -44, 9, -29, 2), soft: false, ramp: pal.lemon ?? 'butter', tone: 0.5, shade: 0.35, outline: false, alpha: 0.85, clip: j.id });
    for (const [x, y] of [[-3, -38], [3, -41]]) add({ name: 'Lemon slice', type: 'ellipse', e: { cx: x, cy: y, rx: 2.4, ry: 2.4 }, ramp: pal.lemon ?? 'butter', tone: 0.8, shade: 0.3, rim: 0.4, clip: j.id });
    add({ name: 'Jar lid', type: 'path', pts: rrect(-8.6, -55, 8.6, -51.6, 1.2), soft: false, ramp: pal.awning ?? 'coral', tone: 0.8, shade: 0.4, rim: 0.45, gloss: 0.3, cast: 0.4 });
    add({ name: 'Tap', type: 'path', pts: rrect(8, -33.6, 12.6, -31.4, 0.6), soft: false, ramp: 'brass', tone: 0.8, shade: 0.4, gloss: 0.5, cast: 0.3 });
    for (const [x, rr] of [[16, 3.4], [21, 3]]) add({ name: 'Lemon', type: 'ellipse', e: { cx: x, cy: -31 - rr, rx: rr * 1.15, ry: rr }, ramp: pal.lemon ?? 'butter', tone: 0.7, shade: 0.45, rim: 0.4, gloss: 0.5, cast: 0.4 });
  } else if (kind === 'icecream') {
    add({ name: 'Lid', type: 'path', pts: [[-12, -30], [-10, -38], [10, -38], [12, -30]], sharp: [0, 3], ramp: pal.cart2 ?? 'sky', tone: 0.7, shade: 0.45, rim: 0.5, gloss: 0.4, cast: 0.4 });
    for (const [x, sc] of [[-5, 'rose'], [2, 'cream'], [9, 'sage']]) {
      add({ name: 'Cone', type: 'path', pts: [[x - 2.6, -38], [x, -46.4 + 16], [x + 2.6, -38]].map(([px, py], i) => (i === 1 ? [x, -31.6] : [px, py - 8])), ramp: 'oak', tone: 0.7, shade: 0.4, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.3 });
      add({ name: 'Scoop', type: 'ellipse', e: { cx: x, cy: -48.6, rx: 3.4, ry: 3 }, ramp: pal[sc] ?? sc, tone: 0.5, shade: 0.45, rim: 0.45, gloss: 0.4, cast: 0.4 });
    }
  } else {
    const hx = 24;
    const ids = [];
    const cols = [pal.awning ?? 'coral', pal.flag2 ?? 'butter', pal.flag3 ?? 'sky', pal.flag4 ?? 'sage', 'lavender'];
    for (let k = 0; k < 5; k++) {
      const bx = hx + (k - 2) * 7 + r.range(-1.5, 1.5);
      const by = -78 - (k % 2) * 9 - r.range(0, 4);
      ids.push(add({ name: 'Balloon string', type: 'line', pts: [[hx, -34], [lerp(hx, bx, 0.5) + 2, lerp(-34, by, 0.5)], [bx, by + 8]], ramp: 'cream', tone: 2.2, w: 0.6 }).id);
      ids.push(add({ name: 'Balloon', type: 'path', pts: [[bx, by + 8.6], [bx - 1.2, by + 7], ...arcPts(bx, by, 5.4, 6.6, 120, 420, 14).slice(1, -1), [bx + 1.2, by + 7]], ramp: cols[k], tone: 0.6, shade: 0.5, rim: 0.45, gloss: 0.8, cast: 0.35 }).id);
    }
    moves = { kind: 'bob', parts: ids, amount: 3 };
  }
  // the body, wheels, handle
  const body = add({ name: 'Cart body', type: 'path', pts: rrect(-20, -30, 20, -8, 2.4), soft: false, ramp: bodyR, tone: 0.8, shade: 0.55, rim: 0.5, gloss: 0.2, texture: 'grain', seed: sd(r), cast: 0.45 });
  add({ name: 'Painted stripe', type: 'path', pts: rrect(-20, -25, 20, -21.6, 0.3), soft: false, ramp: pal.awning ?? 'coral', tone: 0.8, shade: 0.3, outline: false, clip: body.id });
  signIcon(add, r, 0, -15, 3.4, kind === 'lemonade' ? 'cup' : kind === 'icecream' ? 'heart' : 'star', [pal.iconA ?? 'butter', 'cream']);
  add({ name: 'Counter rim', type: 'path', pts: rrect(-21.6, -31.6, 21.6, -29, 1), soft: false, ramp: pal.wood ?? 'walnut', tone: 0.8, shade: 0.4, rim: 0.5, cast: 0.4 });
  add({ name: 'Handle', type: 'path', pts: ribbonOf([[19, -22], [27, -30], [29, -34]], 1.8, 1.6), ramp: pal.metal ?? 'iron', tone: 1, shade: 0.4, rim: 0.4, cast: 0.3 });
  for (const x of [-12, 12]) {
    add({ name: 'Wheel', type: 'ellipse', e: { cx: x, cy: -7, rx: 7, ry: 7 }, ramp: pal.tyre ?? 'iron', tone: 1.4, shade: 0.5, rim: 0.45, cast: 0.4 });
    add({ name: 'Wheel hub', type: 'ellipse', e: { cx: x, cy: -7, rx: 3.6, ry: 3.6 }, ramp: pal.awning ?? 'coral', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.4 });
  }
  if (season === 'winter') snowCap(add, r, [[-38, P0 + 10], [-26, P0 + 1.6], [-14, P0 - 3.6], [0, P0 + 1.6], [10, P0 + 10]], snowR(pal), { th: 2.6, drips: 2 });
  data.contact = { w: 50, a: 0.28 };
  return finish(data, { season, moves, tags: ['cart', 'shop', 'goofy', kind] });
}
// A flag pole: its stone foot, the pole with a gold ball, a long pennant in two colours (it flies: cloth).
export function flagPole(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Flag pole', { cat: 'Market', main: pal.awning ?? 'coral', accent: pal.flag2 ?? 'butter' });
  add({ name: 'Foot', type: 'path', pts: [[0, 0], [-8, 0], [-8, -4], [-4.6, -7], [0, -7]], mirror: true, sharp: [1, 2], ramp: pal.stone ?? 'stone', tone: 0.9, shade: 0.5, rim: 0.45, texture: 'speckle', seed: sd(r) });
  add({ name: 'Pole', type: 'path', pts: rrect(-1.3, -92, 1.3, -6, 0.6), soft: false, ramp: pal.pole ?? 'cream', tone: 0.6, shade: 0.5, rim: 0.45, gloss: 0.3 });
  knob(add, 0, -94, 2.6, 'brass', { name: 'Gold ball' });
  const f = add({ name: 'Pennant', type: 'path', pts: [[1.2, -90], [14, -88], [30, -84.4], [44, -82], [30, -78.6], [14, -76.6], [1.2, -74]], sharp: [0, 3, 6], ramp: pal.awning ?? 'coral', tone: 0.8, shade: 0.5, rim: 0.45, texture: 'folds', seed: sd(r), cast: 0.4 });
  const st = add({ name: 'Pennant stripe', type: 'path', pts: [[1, -85.6], [44, -82.6], [44, -81.4], [1, -78.6]], ramp: pal.flag2 ?? 'butter', tone: 0.5, shade: 0.3, outline: false, clip: f.id });
  add({ name: 'Pennant star', type: 'path', pts: starPts(9, -82, 3.6, 1.7), ramp: pal.flag2 ?? 'butter', tone: 0.4, shade: 0.3, outline: false, clip: f.id });
  for (const yy of [-30, -60]) add({ name: 'Pole ring', type: 'path', pts: rrect(-2, yy - 1, 2, yy + 1, 0.5), soft: false, ramp: 'brass', tone: 0.8, shade: 0.3, rim: 0.3 });
  if (season === 'winter') snowMound(add, r, 0, 22, snowR(pal), 2.6);
  else {
    footTuft(add, r, 8, 7, 6, pal.leaf ?? 'leaf', { tone: 0.8 });
    bloom(add, r, -9, -5, 2.4, 'daisy', 'cream', { tone: 0.3, cast: 0.3 });
  }
  data.contact = { w: 20, a: 0.28 };
  return finish(data, { season, moves: { kind: 'cloth', parts: [f.id, st.id, data.shapes.find((s) => s.name === 'Pennant star').id], amount: 0.6, pivot: [1, -82] }, tags: ['flag', 'wind', 'festive'] });
}
// A street clock on a post: a round two-faced clock with a brass rim, a little roof-shaped cap, scrolls on its
// post; its glass glows at night.
export function streetClock(seed, { pal, season = 'all', night = false, name } = {}) {
  const m = pal.clockPost ?? pal.metal ?? 'iron';
  const { data, add, r } = start(seed, name ?? 'Street clock', { cat: 'Street', main: m, accent: 'brass' });
  add({ name: 'Foot', type: 'path', pts: [[0, 0], [-8, 0], [-8, -3], [-4.4, -6], [-3, -14], [0, -14]], mirror: true, sharp: [1, 2], ramp: m, tone: 1.1, shade: 0.55, rim: 0.45, gloss: 0.2 });
  add({ name: 'Post', type: 'path', pts: rrect(-2, -70, 2, -13, 0.8), soft: false, ramp: m, tone: 1, shade: 0.55, rim: 0.5, gloss: 0.25 });
  for (const s of [-1, 1]) add({ name: 'Scroll', type: 'path', pts: ribbonOf(arcPts(s * 5, -64, 3.4, 4, s < 0 ? -60 : 240, s < 0 ? 200 : -20, 8), 1.6, 1), ramp: m, tone: 1.1, shade: 0.4, rim: 0.4 });
  add({ name: 'Clock case', type: 'ellipse', e: { cx: 0, cy: -82, rx: 13, ry: 13 }, ramp: m, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.4 });
  add({ name: 'Brass rim', type: 'ellipse', e: { cx: 0, cy: -82, rx: 11, ry: 11 }, ramp: 'brass', tone: 0.6, shade: 0.45, rim: 0.5, gloss: 0.5 });
  const face = add({ name: night ? 'Clock face (lit)' : 'Clock face', type: 'ellipse', e: { cx: 0, cy: -82, rx: 9, ry: 9 }, ramp: night ? 'butter' : 'cream', tone: night ? 0.1 : 0.2, shade: 0.3, gloss: 0.5 });
  for (let k = 0; k < 12; k += 3) {
    const a = (k / 12) * 360 * DEG;
    add({ name: 'Hour mark', type: 'ellipse', e: { cx: sin(a) * 7, cy: -82 - cos(a) * 7, rx: 0.9, ry: 0.9 }, ramp: 'plum', tone: 2.4, shade: 0, outline: false, clip: face.id });
  }
  add({ name: 'Hands', type: 'line', pts: [[-3.6, -84.4], [0, -82], [0, -88]], ramp: 'plum', tone: 3, w: 1.1 });
  knob(add, 0, -82, 0.9, 'brass', { name: 'Middle pin', cast: 0 });
  add({ name: 'Cap', type: 'path', pts: [[-8, -94], [0, -101], [8, -94], [5, -93.6], [-5, -93.6]], sharp: [0, 2], ramp: m, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
  knob(add, 0, -102.6, 1.8, 'brass', { name: 'Finial' });
  if (season === 'winter') snowCap(add, r, [[-8, -94.4], [0, -101.6], [8, -94.4]], snowR(pal), { th: 2, drips: 1 });
  data.contact = { w: 18, a: 0.28 };
  return finish(data, { season, glow: night ? [glowAt(0, -82, 40, LIT, 0.4)] : undefined, tags: ['clock', 'time', 'street'] });
}
// The market's arch: two painted posts and a curved board across (its stars and a big picture of the market's
// goods), bunting hanging under it, lanterns at its ends (lit at night).
export function marketArch(seed, { pal, season = 'all', night = false, name } = {}) {
  const woodR = pal.archWood ?? pal.awning ?? 'coral';
  const { data, add, r } = start(seed, name ?? 'Market arch', { cat: 'Market', main: woodR, accent: pal.flag2 ?? 'butter', layer: 'back' });
  const W = 120;
  const glows = [];
  for (const s of [-1, 1]) {
    post(add, r, s * W / 2, 7, 86, woodR, { top: 'flat', tone: 0.9, name: 'Arch post' });
    add({ name: 'Post foot', type: 'path', pts: rrect(s * W / 2 - 6, -8, s * W / 2 + 6, 0.4, 1.2), soft: false, ramp: pal.stone ?? 'stone', tone: 0.8, shade: 0.45, rim: 0.45, texture: 'speckle', seed: sd(r), cast: 0.3 });
    add({ name: 'Lantern', type: 'path', pts: rrect(s * W / 2 - 3.6, -64, s * W / 2 + 3.6, -54, 1.2), soft: false, ramp: night ? 'butter' : pal.lantern2 ?? 'butter', tone: night ? 0.1 : 0.6, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.4 });
    add({ name: 'Lantern cap', type: 'path', pts: [[s * W / 2 - 5, -63.6], [s * W / 2, -68], [s * W / 2 + 5, -63.6]], ramp: pal.metal ?? 'iron', tone: 1, shade: 0.4, rim: 0.5, cast: 0.35 });
    if (night) glows.push(glowAt(s * W / 2, -59, 60, '#ffd890', 0.5, 0.12));
  }
  const top = arcPts(0, -82, W / 2 + 6, 16, 180, 360, 16);
  const bot = arcPts(0, -70, W / 2 + 6, 12, 360, 180, 16);
  const board = add({ name: 'Arch board', type: 'path', pts: [...top, ...bot], soft: false, ramp: pal.archBoard ?? 'cream', tone: 0.6, shade: 0.5, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.5 });
  add({ name: 'Painted edge', type: 'path', pts: [...arcPts(0, -82, W / 2 + 6, 16, 180, 360, 16), ...arcPts(0, -80, W / 2 + 6, 14.4, 360, 180, 16)], soft: false, ramp: woodR, tone: 0.8, shade: 0.3, outline: false, clip: board.id });
  for (let k = 0; k < 5; k++) {
    const t = (k + 0.5) / 5;
    const a = (180 + t * 180) * DEG;
    const x = cos(a) * (W / 2 - 4);
    const y = -76 + sin(a) * 13.6;
    if (k === 2) signIcon(add, r, x, y, 4.6, 'heart', [pal.awning ?? 'coral', 'cream']);
    else signIcon(add, r, x, y, 3.6, k % 2 ? 'apple' : 'star', [k % 2 ? pal.fruit ?? 'coral' : pal.flag2 ?? 'butter', pal.leaf ?? 'leaf']);
  }
  const line = sag(-W / 2 + 4, -68, W / 2 - 4, -68, 10, 14);
  add({ name: 'Bunting string', type: 'line', pts: line, ramp: 'cream', tone: 2.4, w: 0.8 });
  const ramps = [pal.awning ?? 'coral', pal.flag2 ?? 'butter', pal.flag3 ?? 'sky', pal.flag4 ?? 'sage'];
  for (let k = 0; k < 10; k++) {
    const x = -W / 2 + 4 + ((k + 0.5) / 10) * (W - 8);
    const y = sagAt(-W / 2 + 4, -68, W / 2 - 4, -68, 10, x);
    add({ name: 'Flag', type: 'path', pts: [[x - 4, y], [x, y + 8], [x + 4, y]], sharp: [0, 1, 2], ramp: ramps[k % 4], tone: 0.75, shade: 0.45, rim: 0.4, cast: 0.3 });
  }
  if (season === 'winter') snowCap(add, r, top.map(([x, y]) => [x, y - 0.6]), snowR(pal), { th: 3, drips: 4 });
  else for (const s of [-1, 1]) {
    footTuft(add, r, s * (W / 2 + 7), 9, 7, pal.leaf ?? 'leaf', { tone: 0.8 });
    if (season !== 'autumn') bloom(add, r, s * (W / 2 + 9), -8, 2.6, 'wild', pal.bloom ?? 'rose', { tone: 0.45, plain: true, cast: 0.3 });
  }
  data.contact = { w: W + 16, a: 0.26 };
  return finish(data, { season, glow: glows.length ? glows : undefined, tags: ['entrance', 'market', 'festive'] });
}
// Baskets of goods on the ground: eggs-free picnic things: bread and a jar of jam, apples, or a bunch of flowers.
export function goodsBasket(seed, { pal, kind = 'bread', season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Basket of goods', { cat: 'Baskets', main: pal.basket ?? 'sand', accent: pal.cloth ?? 'rose' });
  const b = basket(add, r, 0, 0, 30, 13, pal.basket ?? 'sand', { handle: true });
  // (a gingham cloth tucked in, then the goods on top of it)
  add({ name: 'Cloth', type: 'path', pts: [[-15, -12], [-8, -16], [0, -14], [8, -16.6], [15, -12], [13, -8], [-13, -8]], ramp: pal.cloth ?? 'rose', tone: 0.5, shade: 0.4, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.3 });
  if (kind === 'bread') {
    add({ name: 'Baguette', type: 'path', pts: ribbonOf(spine(-10, -12, 26, -60, 0, 4), 4.2, 3.6), ramp: pal.bread ?? 'oak', tone: 0.6, shade: 0.5, rim: 0.45, gloss: 0.2, cast: 0.4 });
    jar(add, r, 7, -12, 7, 9, { fill: pal.jam ?? 'coral', lid: pal.cloth ?? 'rose', label: 'cream' });
  } else if (kind === 'apples') {
    fruitPile(add, r, 0, -12, 24, pal.fruit ?? 'coral', { leafR: pal.leaf ?? 'leaf', rows: 2 });
  } else {
    for (let j = 0; j < 4; j++) add({ name: 'Stem', type: 'line', pts: [[(j - 1.5) * 2, -12], [(j - 1.5) * 4.4, -28 - (j % 2) * 4]], ramp: pal.leaf ?? 'leaf', tone: 2.2, w: 0.9 });
    for (let j = 0; j < 4; j++) bloom(add, r, (j - 1.5) * 4.6, -28.6 - (j % 2) * 4, 3, 'wild', [pal.bloom ?? 'rose', pal.bloom2 ?? 'butter'][j % 2], { tone: 0.45, plain: true, cast: 0.35 });
  }
  b.rim();
  if (season === 'winter') snowCap(add, r, [[-15, -14], [0, -15], [15, -14]], snowR(pal), { th: 1.6, drips: 1 });
  data.contact = { w: 34, a: 0.3 };
  return finish(data, { season, tags: ['basket', 'shop', kind] });
}
