// The Towns and homes pack's street things (docs/library.md): wells, the square's fountain, hand pumps, lamp posts,
// benches, fences and gates, hanging shop signs, signposts, post boxes and mailboxes, notice boards. Each a family
// with styles (a theme picks the ones that fit, in its own ramps through `pal`), in the studio's piece format for
// the game's painter, seeded, never Math.random. Lamps glow warm at night (their `glow`); snow lies on tops in
// winter; flowers turn to autumn colours. Things that move say how (`moves`): a bucket swings, a gate opens, a
// pump's handle pumps, a sign rocks on its chains.
import { hollySprig } from '../meadow/kit.js';
import { start, finish, rrect, archRect, arcPts, ribbonOf, spine, heartPts, starPts, plank, block, post, leg, nail, knob, seam, shadeIn, glint, glowAt, LIT, snowCap, snowMound, footTuft, litter, bloom, leaf, unionPts, lumpPts, signIcon, lerp, sd } from './kit.js';
import { roofGable, roofSnow } from './kithome.js';

const { sin, abs, round, max } = Math;
const snowR = (pal) => pal.snow ?? 'sky';

// A wishing well: a stone ring and its rim, two posts holding a little tiled roof, the winding axle and its crank,
// a rope and bucket that swing (pendulum); flowers at its foot, snow on its roof and rim in winter.
export function well(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Wishing well', { cat: 'Wells', main: pal.stone ?? 'stone', accent: pal.roof ?? 'coral' });
  const W = r.range(40, 46);
  add({ name: 'Water in the well', type: 'ellipse', e: { cx: 0, cy: -23, rx: W / 2 - 3, ry: 2.6 }, ramp: pal.water ?? 'sky', tone: 1.6, shade: 0.3, gloss: 0.3, outline: false });
  for (const s of [-1, 1]) post(add, r, s * (W / 2 - 4), 4.4, 46, pal.wood ?? 'walnut', { top: 'flat', tone: 1.2, y0: -18 });
  add({ name: 'Axle', type: 'path', pts: rrect(-W / 2 + 2, -58, W / 2 - 2, -54.6, 1.4), soft: false, ramp: pal.wood ?? 'walnut', tone: 0.9, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.4 });
  add({ name: 'Rope on the axle', type: 'path', pts: rrect(-6, -58.6, 6, -54, 1.6), soft: false, ramp: pal.rope ?? 'sand', tone: 0.8, shade: 0.45, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.3 });
  add({ name: 'Crank', type: 'path', pts: [[W / 2 - 2, -57.4], [W / 2 + 5, -57.4], [W / 2 + 6, -49], [W / 2 + 4, -49], [W / 2 + 3.4, -55.2], [W / 2 - 2, -55.2]], sharp: [0, 1, 2, 3, 4, 5], ramp: pal.metal ?? 'iron', tone: 1.2, shade: 0.4, rim: 0.4, cast: 0.4 });
  knob(add, W / 2 + 5, -48.6, 1.8, pal.wood ?? 'walnut', { name: 'Crank grip' });
  const rope = add({ name: 'Rope', type: 'line', pts: [[1, -55], [1.2, -46], [1, -37.5]], ramp: pal.rope ?? 'sand', tone: 1.8, w: 1.1 });
  const bucket = add({ name: 'Bucket', type: 'path', pts: [[-5.4, -37.5], [5.4, -37.5], [4.2, -28], [-4.2, -28]], sharp: [0, 1, 2, 3], ramp: pal.wood ?? 'walnut', tone: 0.9, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.45 });
  const band = add({ name: 'Bucket band', type: 'path', pts: rrect(-5.6, -35.6, 5.6, -34, 0.4), soft: false, ramp: pal.metal ?? 'iron', tone: 1.1, shade: 0.3, outline: false, clip: bucket.id });
  add({ name: 'Ring', type: 'path', pts: rrect(-W / 2, -20, W / 2, 0, 3), soft: false, ramp: pal.stone ?? 'stone', tone: 1, shade: 0.6, rim: 0.4, texture: 'blocks', seed: sd(r), cast: 0.3 });
  add({ name: 'Rim', type: 'path', pts: rrect(-W / 2 - 2.5, -24, W / 2 + 2.5, -18, 3), soft: false, ramp: pal.stone ?? 'stone', tone: 0.65, shade: 0.5, rim: 0.55, texture: 'speckle', seed: sd(r), cast: 0.5 });
  const { roof, top } = roofGable(add, r, { x0: -W / 2 + 1, x1: W / 2 - 1, yEave: -64, yPeak: -84, ramp: pal.roof ?? 'coral', trim: pal.trim, th: 5.5 });
  if (season === 'winter') {
    roofSnow(add, r, top, snowR(pal), roof.id, 8);
    snowCap(add, r, [[-W / 2 - 2.5, -23.6], [0, -24.4], [W / 2 + 2.5, -23.6]], snowR(pal), { th: 2.6, drips: 2 });
    snowMound(add, r, 0, W + 12, snowR(pal), 3);
  } else {
    for (const s of [-1, 1]) {
      const x = s * (W / 2 + 3);
      add({ name: 'Flowers at the foot', type: 'path', pts: unionPts([{ x: x - 2.5, y: -3.5, r: 3.8 }, { x: x + 1.5, y: -4.6, r: 4.2 }], 22, 0.5), ramp: season === 'autumn' ? pal.autumn ?? 'peach' : pal.leaf ?? 'leaf', tone: 1, shade: 0.55, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.35 });
      if (season !== 'autumn') bloom(add, r, x + 0.5, -7.5, 2.6, 'wild', s < 0 ? pal.bloom ?? 'rose' : pal.bloom2 ?? 'butter', { tone: 0.45, plain: true, cast: 0.3 });
    }
    if (season === 'autumn') litter(add, r, 0, W, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 4);
  }
  data.contact = { w: W + 14, a: 0.3 };
  return finish(data, { season, moves: { kind: 'pendulum', pivot: [1, -55], parts: [rope.id, bucket.id, band.id], period: 2.2, amount: 7 }, tags: ['water', 'wish', 'gather'] });
}

// The square's fountain: a wide stone basin, the water showing over its rim, a column and an upper bowl that
// spills sheets of water, a flower-bud spout jetting at the top. Frozen with snow on its rims in winter.
export function fountain(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Fountain', { cat: 'Fountains', main: pal.stone ?? 'stone', accent: pal.water ?? 'sky' });
  const W = r.range(70, 80);
  const winter = season === 'winter';
  const waterR = pal.water ?? 'sky';
  add({ name: 'Water', type: 'path', pts: rrect(-W / 2 + 3, -22, W / 2 - 3, -14, 3), soft: false, ramp: waterR, tone: winter ? 0.4 : 1, shade: 0.4, rim: 0.5, gloss: 0.6, outline: false });
  add({ name: 'Column', type: 'path', pts: [[0, -14], [-5, -14], [-6.5, -18], [-4.4, -24], [-4.4, -36], [-6, -40], [0, -40]], mirror: true, ramp: pal.stone ?? 'stone', tone: 0.85, shade: 0.55, rim: 0.45, texture: 'speckle', seed: sd(r) });
  add({ name: 'Upper bowl', type: 'path', pts: [[0, -38], [-8, -38.5], [-17, -44], [-18, -46.5], [0, -46.5]], mirror: true, ramp: pal.stone ?? 'stone', tone: 0.75, shade: 0.55, rim: 0.5, gloss: 0.1, cast: 0.5 });
  add({ name: 'Bowl water', type: 'ellipse', e: { cx: 0, cy: -46.6, rx: 15.5, ry: 1.8 }, ramp: waterR, tone: winter ? 0.3 : 0.7, shade: 0.3, gloss: 0.6, outline: false });
  add({ name: 'Flower-bud spout', type: 'path', pts: [[0, -46], [-3.2, -48], [-3.6, -52], [-1.6, -56], [0, -58.5]], mirror: true, ramp: pal.stone ?? 'stone', tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.4 });
  for (const s of [-1, 1]) leaf(add, s * 1.5, -48, 6.5, 2.4, s < 0 ? -160 : -20, pal.stone ?? 'stone', { tone: 0.8, rib: false, cast: 0.35, name: 'Stone leaf' });
  if (!winter) {
    // (water: sheets spilling off the bowl's lip, a jet from the bud falling both ways)
    for (const s of [-1, 1]) {
      add({ name: 'Water sheet', type: 'path', pts: [[s * 17, -45], [s * 20.5, -41], [s * 23, -30], [s * 24, -20.5], [s * 21, -20.5], [s * 19.5, -30], [s * 17.2, -40], [s * 15.5, -44]], ramp: waterR, tone: 0.35, shade: 0.3, rim: 0.4, alpha: 0.78, gloss: 0.4, outline: false });
      add({ name: 'Jet', type: 'line', pts: [[0, -58], [s * 4, -64], [s * 9, -63], [s * 12.5, -55], [s * 13.5, -48]], ramp: waterR, tone: 0.3, w: 1.6, alpha: 0.85, taper: true });
      add({ name: 'Splash', type: 'path', pts: unionPts([{ x: s * 22.5, y: -20, r: 2.4 }, { x: s * 25, y: -19.4, r: 1.8 }, { x: s * 20.4, y: -19.4, r: 1.7 }], 18, -17.6), ramp: waterR, tone: 0.15, shade: 0.2, rim: 0.4, alpha: 0.85, outline: false });
    }
  }
  add({ name: 'Basin', type: 'path', pts: [[-W / 2, -15], [W / 2, -15], [W / 2 - 3, -1], [W / 2 - 6, 0], [-W / 2 + 6, 0], [-W / 2 + 3, -1]], sharp: [0, 1], ramp: pal.stone ?? 'stone', tone: 1, shade: 0.6, rim: 0.4, texture: 'blocks', seed: sd(r), cast: 0.3 });
  add({ name: 'Basin rim', type: 'path', pts: rrect(-W / 2 - 2.5, -19, W / 2 + 2.5, -13.6, 2.6), soft: false, ramp: pal.stone ?? 'stone', tone: 0.6, shade: 0.5, rim: 0.55, texture: 'speckle', seed: sd(r), cast: 0.45 });
  if (winter) {
    snowCap(add, r, [[-W / 2 - 2.5, -18.6], [0, -19.4], [W / 2 + 2.5, -18.6]], snowR(pal), { th: 2.6, drips: 3 });
    snowCap(add, r, [[-18, -46.4], [0, -47.6], [18, -46.4]], snowR(pal), { th: 2.4, drips: 2, name: 'Snow on the bowl' });
    for (const s of [-1, 1]) add({ name: 'Icicle', type: 'path', pts: [[s * 16, -44], [s * 15, -38.5], [s * 14, -44]], sharp: [1], ramp: waterR, tone: 0.2, shade: 0.3, rim: 0.4, gloss: 0.6 });
  } else if (pal.bloom) {
    for (const s of [-1, 1]) bloom(add, r, s * (W / 2 - 8), -20.5, 2.8, 'wild', s < 0 ? pal.bloom : pal.bloom2 ?? 'butter', { tone: 0.45, plain: true, cast: 0.35 });
  }
  data.contact = { w: W + 10, a: 0.28 };
  return finish(data, { season, moves: winter ? undefined : { kind: 'water', parts: data.shapes.filter((s) => /Water sheet|Jet|Splash/.test(s.name)).map((s) => s.id), amount: 0.6 }, tags: ['water', 'square', 'gather', 'wish'] });
}

// A hand pump: a stone slab, the cast-iron body with its cap and spout, the long handle (it pumps: a hinge), a
// bucket under the spout, a little puddle.
export function pump(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Water pump', { cat: 'Wells', main: pal.pump ?? pal.metal ?? 'iron', accent: pal.wood ?? 'walnut' });
  const m = pal.pump ?? pal.metal ?? 'iron';
  add({ name: 'Puddle', type: 'ellipse', e: { cx: 12, cy: -0.6, rx: 11, ry: 1.8 }, ramp: pal.water ?? 'sky', tone: 0.8, shade: 0.2, gloss: 0.6, alpha: 0.85, outline: false });
  add({ name: 'Slab', type: 'path', pts: rrect(-12, -4, 6, 0.4, 1.4), soft: false, ramp: pal.stone ?? 'stone', tone: 0.9, shade: 0.5, rim: 0.45, texture: 'speckle', seed: sd(r), cast: 0.3 });
  const handle = add({ name: 'Handle', type: 'path', pts: ribbonOf(spine(-3, -38, 20, 205, 22, 6), 2.6, 1.8), ramp: m, tone: 1.1, shade: 0.45, rim: 0.45, gloss: 0.3, cast: 0.4 });
  const grip = add({ name: 'Grip', type: 'ellipse', e: { cx: -20.5, cy: -27.5, rx: 2.4, ry: 2.4 }, ramp: pal.wood ?? 'walnut', tone: 0.9, shade: 0.45, rim: 0.4, gloss: 0.3 });
  add({ name: 'Body', type: 'path', pts: [[0, -4], [-5, -4], [-5.6, -8], [-4.6, -12], [-4.6, -32], [-5.4, -36], [0, -36]], mirror: true, ramp: m, tone: 1, shade: 0.6, rim: 0.45, gloss: 0.35, cast: 0.3 });
  add({ name: 'Band', type: 'path', pts: rrect(-5.4, -22, 5.4, -19.4, 1), soft: false, ramp: m, tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
  add({ name: 'Cap', type: 'path', pts: [[0, -35], [-6.4, -35], [-5.6, -38.4], [-2.4, -40.6], [0, -41.4]], mirror: true, ramp: m, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.35 });
  knob(add, 0, -42.2, 1.8, m, { name: 'Cap knob' });
  add({ name: 'Spout', type: 'path', pts: [[4, -27], [11.5, -26.4], [13.6, -24], [13.6, -21.4], [11.6, -21.4], [11, -23], [4, -23.4]], sharp: [0, 6], ramp: m, tone: 0.95, shade: 0.5, rim: 0.45, gloss: 0.35, cast: 0.45 });
  if (season !== 'winter') add({ name: 'Drip', type: 'path', pts: [[12.6, -20.6], [13.6, -17], [12.6, -15.6], [11.6, -17]], ramp: pal.water ?? 'sky', tone: 0.3, shade: 0.3, gloss: 0.7, rim: 0.4, outline: false });
  const b = add({ name: 'Bucket', type: 'path', pts: [[6.6, -12.5], [18, -12.5], [16.8, -0.2], [7.8, -0.2]], sharp: [0, 1, 2, 3], ramp: pal.wood ?? 'walnut', tone: 0.9, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.4 });
  for (const yy of [-10.2, -3.4]) add({ name: 'Bucket hoop', type: 'path', pts: rrect(6, yy, 18.6, yy + 1.4, 0.4), soft: false, ramp: pal.metal ?? 'iron', tone: 1.1, shade: 0.3, outline: false, clip: b.id });
  add({ name: 'Water in the bucket', type: 'ellipse', e: { cx: 12.3, cy: -12.4, rx: 5.2, ry: 1.2 }, ramp: pal.water ?? 'sky', tone: season === 'winter' ? 0.3 : 0.8, shade: 0.2, gloss: 0.6, outline: false });
  if (season === 'winter') {
    snowCap(add, r, [[-6.4, -35.6], [0, -41.8], [6.4, -35.6]], snowR(pal), { th: 2, drips: 1 });
    snowMound(add, r, -2, 26, snowR(pal), 2.6);
  } else footTuft(add, r, -10, 9, 6, pal.leaf ?? 'leaf', { tone: 0.8 });
  data.contact = { w: 32, a: 0.28 };
  return finish(data, { season, moves: { kind: 'hinge', pivot: [-3, -38], parts: [handle.id, grip.id], axis: 'flat', open: 18 }, tags: ['water', 'gather'] });
}

// A street lamp: classic (a lantern on a tall post), crook (a lantern hanging from a curled crook: it swings), twin
// (a cross-arm with two lanterns and a flower basket between). Lit at night (warm glass, its glow); snow on top.
export function lampPost(seed, { pal, style = 'classic', season = 'all', night = false, name } = {}) {
  const m = pal.metal ?? 'iron';
  const { data, add, r } = start(seed, name ?? 'Lamp post', { cat: 'Lamps', main: m, accent: 'butter' });
  const H = r.range(78, 88);
  const glows = [];
  const lantern = (x, y, k = 1, hang = false) => {
    const ids = [];
    if (hang) ids.push(add({ name: 'Hook chain', type: 'line', pts: [[x, y - 9 * k], [x, y - 5.6 * k]], ramp: m, tone: 1.6, w: 1 }).id);
    ids.push(add({ name: 'Lantern roof', type: 'path', pts: [[x - 6.8 * k, y - 0.4 * k], [x - 1.6 * k, y - 5.6 * k], [x, y - 6.6 * k], [x + 1.6 * k, y - 5.6 * k], [x + 6.8 * k, y - 0.4 * k]], sharp: [0, 4], ramp: m, tone: 1, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 }).id);
    const gl = add({ name: night ? 'Lantern glass (lit)' : 'Lantern glass', type: 'path', pts: [[x - 4.8 * k, y], [x + 4.8 * k, y], [x + 3.8 * k, y + 11 * k], [x - 3.8 * k, y + 11 * k]], sharp: [0, 1, 2, 3], ramp: night ? 'butter' : pal.glass ?? 'sky', tone: night ? 0.1 : 0.55, shade: 0.3, rim: 0.3, gloss: 0.6 });
    ids.push(gl.id);
    if (night) ids.push(add({ name: 'Flame', type: 'path', pts: [[x, y + 3.4 * k], [x - 1.6 * k, y + 6.6 * k], [x, y + 8.4 * k], [x + 1.6 * k, y + 6.6 * k]], color: '#fff8dc', flat: true, outline: false, blur: 0.4, clip: gl.id }).id);
    else ids.push(add({ name: 'Candle', type: 'path', pts: rrect(x - 1.1 * k, y + 5.4 * k, x + 1.1 * k, y + 10 * k, 0.4), soft: false, ramp: 'wax', tone: 0.4, shade: 0.3, outline: false, clip: gl.id }).id);
    ids.push(add({ name: 'Frame bar', type: 'path', pts: rrect(x - 0.55 * k, y - 0.4 * k, x + 0.55 * k, y + 11 * k, 0.2), soft: false, ramp: m, tone: 1.5, shade: 0.2, clip: gl.id }).id);
    ids.push(add({ name: 'Lantern base', type: 'path', pts: [[x - 4.6 * k, y + 10.6 * k], [x + 4.6 * k, y + 10.6 * k], [x + 2.6 * k, y + 13.6 * k], [x - 2.6 * k, y + 13.6 * k]], sharp: [0, 1], ramp: m, tone: 1, shade: 0.45, rim: 0.4, cast: 0.4 }).id);
    if (season === 'winter') snowCap(add, r, [[x - 6.8 * k, y - 0.8 * k], [x, y - 7 * k], [x + 6.8 * k, y - 0.8 * k]], snowR(pal), { th: 1.8 * k, drips: 0 });
    if (night) glows.push(glowAt(x, y + 6 * k, 90 * k, '#ffd890', 0.55, 0.12));
    return ids;
  };
  add({ name: 'Foot', type: 'path', pts: [[0, 0], [-7, 0], [-7, -2.6], [-4.4, -4.4], [-3.4, -10], [-2.4, -12], [0, -12]], mirror: true, sharp: [1, 2], ramp: m, tone: 1.15, shade: 0.6, rim: 0.45, gloss: 0.2 });
  let moves;
  if (style === 'crook') {
    add({ name: 'Post', type: 'path', pts: rrect(-1.6, -H + 6, 1.6, -11, 0.8), soft: false, ramp: m, tone: 1.05, shade: 0.6, rim: 0.5, gloss: 0.25 });
    const crook = arcPts(9, -H + 6, 9, 9, 180, 360, 10);
    add({ name: 'Crook', type: 'path', pts: ribbonOf(crook, 3, 2.4), ramp: m, tone: 1, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Curl', type: 'path', pts: ribbonOf(arcPts(5.5, -H + 14, 4, 4, 180, 450, 10), 1.8, 1.2), ramp: m, tone: 1.1, shade: 0.4, rim: 0.4 });
    const [hx, hy] = crook[crook.length - 1];
    const ids = lantern(hx, hy + 9, 1, true);
    moves = { kind: 'pendulum', pivot: [round(hx * 10) / 10, round(hy * 10) / 10], parts: ids, period: 1.6, amount: 5 };
  } else if (style === 'twin') {
    add({ name: 'Post', type: 'path', pts: rrect(-1.8, -H, 1.8, -11, 0.8), soft: false, ramp: m, tone: 1.05, shade: 0.6, rim: 0.5, gloss: 0.25 });
    add({ name: 'Cross arm', type: 'path', pts: rrect(-17, -H + 2, 17, -H + 5, 1.2), soft: false, ramp: m, tone: 0.95, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
    for (const s of [-1, 1]) add({ name: 'Arm curl', type: 'path', pts: ribbonOf(arcPts(s * 6, -H + 9.5, 4.5, 4.5, s < 0 ? -90 : 270, s < 0 ? 150 : 30, 9), 1.8, 1.2), ramp: m, tone: 1.1, shade: 0.4, rim: 0.4 });
    knob(add, 0, -H - 1.6, 2.2, m, { name: 'Finial' });
    const ids = [...lantern(-15, -H + 14, 0.85, true), ...lantern(15, -H + 14, 0.85, true)];
    if (season !== 'winter') {
      const by = -H * 0.6;
      add({ name: 'Flower basket', type: 'path', pts: [[-6, by], [6, by], [4, by + 6], [-4, by + 6]], sharp: [0, 1], ramp: pal.rope ?? 'sand', tone: 0.9, shade: 0.5, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.4 });
      add({ name: 'Trailing flowers', type: 'path', pts: unionPts([{ x: -4.6, y: by - 1, r: 3.4 }, { x: 0, y: by - 2.6, r: 3.8 }, { x: 4.6, y: by - 1, r: 3.4 }, { x: -5, y: by + 4, r: 2.6 }], 26), ramp: pal.leaf ?? 'leaf', tone: 1, shade: 0.55, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.3 });
      for (const [dx, dy] of [[-3.4, -3], [2.6, -4], [-5.6, 3]]) bloom(add, r, dx, by + dy, 2.3, 'wild', season === 'autumn' ? pal.autumn ?? 'peach' : dx < 0 ? pal.bloom ?? 'rose' : pal.bloom2 ?? 'butter', { tone: 0.45, plain: true, cast: 0.3 });
    }
    moves = { kind: 'pendulum', pivot: [0, round(-H + 5)], parts: ids, period: 1.5, amount: 3 };
  } else {
    add({ name: 'Post', type: 'path', pts: rrect(-1.9, -H + 13, 1.9, -11, 0.8), soft: false, ramp: m, tone: 1.05, shade: 0.6, rim: 0.5, gloss: 0.25 });
    add({ name: 'Ring', type: 'path', pts: rrect(-3.2, -H * 0.5 - 1.4, 3.2, -H * 0.5 + 1.4, 1), soft: false, ramp: m, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.35 });
    add({ name: 'Ladder rest', type: 'path', pts: rrect(-8, -H + 16, 8, -H + 18, 0.8), soft: false, ramp: m, tone: 1, shade: 0.4, rim: 0.4, cast: 0.3 });
    lantern(0, -H, 1.25);
    knob(add, 0, -H - 9.2, 1.8, m, { name: 'Finial' });
    moves = night ? { kind: 'flicker', at: [0, round(-H + 7)], amount: 0.12 } : undefined;
  }
  if (season === 'winter') snowMound(add, r, 0, 22, snowR(pal), 2.6);
  data.contact = { w: style === 'twin' ? 26 : 18, a: 0.28 };
  return finish(data, { season, glow: glows.length ? glows : undefined, moves, tags: ['light', 'street'] });
}

// A bench: iron (wooden slats, curly iron ends), painted (all wood, painted, a heart cut in its back), stone (a slab
// on two stone feet, moss and a flower). Snow on its seat in winter.
export function bench(seed, { pal, style = 'iron', season = 'all', name } = {}) {
  const woodR = style === 'painted' ? pal.paint ?? pal.wood ?? 'walnut' : pal.wood ?? 'walnut';
  const { data, add, r } = start(seed, name ?? 'Bench', { cat: 'Benches', main: style === 'stone' ? pal.stone ?? 'stone' : woodR, accent: pal.metal ?? 'iron' });
  const W = r.range(52, 60);
  if (style === 'stone') {
    const st = pal.stone ?? 'stone';
    add({ name: 'Back slab', type: 'path', pts: [[-W / 2 + 3, -17], [-W / 2 + 2, -30], [-W / 4, -33], [W / 4, -33], [W / 2 - 2, -30], [W / 2 - 3, -17]], sharp: [0, 5], ramp: st, tone: 1, shade: 0.6, rim: 0.45, texture: 'speckle', seed: sd(r) });
    add({ name: 'Carved band', type: 'line', pts: [[-W / 2 + 6, -27.5], [-W / 4, -30], [W / 4, -30], [W / 2 - 6, -27.5]], ramp: st, tone: 2.4, w: 0.9 });
    for (const s of [-1, 1]) {
      add({ name: 'Scroll leg', type: 'path', pts: [[s * W * 0.32 - 5.5, 0], [s * W * 0.32 - 4, -6], [s * W * 0.32 - 6, -11], [s * W * 0.32 + 6, -11], [s * W * 0.32 + 4, -6], [s * W * 0.32 + 5.5, 0]], sharp: [0, 5], ramp: st, tone: 1.15, shade: 0.6, rim: 0.4, texture: 'speckle', seed: sd(r) });
      add({ name: 'Scroll curl', type: 'path', pts: ribbonOf(arcPts(s * W * 0.32, -8, 2.6, 2.6, s < 0 ? 0 : 180, s < 0 ? 300 : -120, 8), 1.6, 1), ramp: st, tone: 1.6, shade: 0.3, rim: 0.3 });
    }
    add({ name: 'Seat slab', type: 'path', pts: rrect(-W / 2, -17, W / 2, -11, 2.4), soft: false, ramp: st, tone: 0.75, shade: 0.55, rim: 0.55, texture: 'speckle', seed: sd(r), cast: 0.5 });
    if (season !== 'winter') {
      add({ name: 'Moss', type: 'path', pts: [[-W / 2 + 2, -16.4], [-W / 2 + 6, -19], [-W / 2 + 12, -17.8], [-W / 2 + 14, -16]], ramp: pal.leaf ?? 'leaf', tone: 0.9, shade: 0.4, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.3 });
      add({ name: 'Moss on the back', type: 'path', pts: [[W / 4 - 4, -33], [W / 4 + 3, -34.6], [W / 2 - 2, -30.4], [W / 2 - 4, -28.4]], ramp: pal.leaf ?? 'leaf', tone: 1, shade: 0.4, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.3 });
      footTuft(add, r, W * 0.32 + 9, 8, 7, pal.leaf ?? 'leaf', { tone: 0.8 });
      bloom(add, r, W * 0.32 + 10, -7.5, 2.6, 'wild', season === 'autumn' ? pal.autumn ?? 'peach' : pal.bloom ?? 'rose', { tone: 0.45, plain: true, cast: 0.3 });
      bloom(add, r, -W * 0.32 - 9, -5, 2.4, 'daisy', 'cream', { tone: 0.3, cast: 0.3 });
    } else {
      snowCap(add, r, [[-W / 2, -16.6], [0, -17.6], [W / 2, -16.6]], snowR(pal), { th: 2.6, drips: 2 });
      snowCap(add, r, [[-W / 2 + 2, -30.4], [-W / 4, -33.4], [W / 4, -33.4], [W / 2 - 2, -30.4]], snowR(pal), { th: 2.2, drips: 1, name: 'Snow on the back' });
      hollySprig(add, r, W / 2 - 6, -18, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
    }
    data.contact = { w: W + 4, a: 0.3 };
    return finish(data, { season, tags: ['sit', 'rest', 'street'] });
  }
  const m = pal.metal ?? 'iron';
  const sideR = style === 'iron' ? m : woodR;
  for (const s of [-1, 1]) leg(add, r, s * (W / 2 - 5), -36, 3.2, sideR, { tone: 1.35, foot: 0.9, name: 'Back leg' });
  const back = add({ name: 'Backrest', type: 'path', pts: rrect(-W / 2 + 1, -36, W / 2 - 1, -21, 2), soft: false, ramp: woodR, tone: 1, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.3 });
  if (style === 'painted') add({ name: 'Heart cut-out', type: 'path', pts: heartPts(0, -28.5, 7, 6.2), ramp: woodR, tone: 3.2, shade: 0, outline: false, clip: back.id });
  else for (const yy of [-31, -26]) seam(add, [[-W / 2 + 2, yy], [W / 2 - 2, yy]], woodR, { tone: 2.8, w: 0.8, clip: back.id, name: 'Slat gap' });
  const seat = add({ name: 'Seat', type: 'path', pts: rrect(-W / 2 - 1, -16.5, W / 2 + 1, -12, 1.6), soft: false, ramp: woodR, tone: 0.75, shade: 0.5, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.5 });
  seam(add, [[-W / 2, -14.3], [W / 2, -14.3]], woodR, { tone: 2.6, w: 0.6, clip: seat.id, name: 'Slat gap' });
  for (const s of [-1, 1]) {
    if (style === 'iron') {
      add({ name: 'Iron end', type: 'path', pts: ribbonOf(spine(s * (W / 2 - 3), 0, 22, -90 - s * 8, s * 30, 6), 3, 2.2), ramp: m, tone: 1.1, shade: 0.45, rim: 0.45, gloss: 0.3, cast: 0.45 });
      add({ name: 'Arm curl', type: 'path', pts: ribbonOf(arcPts(s * (W / 2 + 0.5), -18.5, 3.6, 3.6, s < 0 ? 0 : 180, s < 0 ? 270 : -90, 9), 2.4, 1.4), ramp: m, tone: 1, shade: 0.4, rim: 0.45, gloss: 0.3, cast: 0.4 });
    } else {
      leg(add, r, s * (W / 2 - 4), -21, 3.6, woodR, { tone: 1.05, foot: 0.9, name: 'Front leg' });
      add({ name: 'Arm', type: 'path', pts: rrect(s * (W / 2 - 3) - 4, -23.5, s * (W / 2 - 3) + 4, -20.5, 1.4), soft: false, ramp: woodR, tone: 0.8, shade: 0.45, rim: 0.5, cast: 0.45 });
    }
  }
  if (season === 'winter') {
    snowCap(add, r, [[-W / 2 - 1, -16.2], [0, -17], [W / 2 + 1, -16.2]], snowR(pal), { th: 2.4, drips: 2 });
    snowCap(add, r, [[-W / 2 + 1, -35.8], [0, -36.4], [W / 2 - 1, -35.8]], snowR(pal), { th: 1.8, drips: 0, name: 'Snow on the back' });
  } else if (season === 'autumn') litter(add, r, 0, W, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 4);
  data.contact = { w: W + 4, a: 0.3 };
  return finish(data, { season, tags: ['sit', 'rest', 'street'] });
}

// A length of fence: picket (painted pickets, a rose rambling on it), stone (a low wall with a coping, ivy and a
// daisy), iron (railings with spear tops on a low brick wall). Snow on its tops in winter.
export function fence(seed, { pal, style = 'picket', season = 'all', w, name } = {}) {
  const pk = pal.picket ?? pal.trim ?? 'cream';
  const { data, add, r } = start(seed, name ?? 'Fence', { cat: 'Fences', main: style === 'stone' ? pal.stone ?? 'stone' : style === 'iron' ? pal.metal ?? 'iron' : pk, accent: pal.leaf ?? 'leaf' });
  const W = w ?? r.range(56, 64);
  const winter = season === 'winter';
  if (style === 'stone') {
    const st = pal.stone ?? 'stone';
    const wall = add({ name: 'Stone wall', type: 'path', pts: [[-W / 2, 0], [-W / 2, -16], [-W / 2 + 3, -19], [W / 2 - 3, -19], [W / 2, -16], [W / 2, 0]], sharp: [0, 5], ramp: st, tone: 1, shade: 0.65, rim: 0.4, texture: 'blocks', seed: sd(r) });
    shadeIn(add, [[-W / 2, 0], [W / 2, 0], [W / 2, -4], [-W / 2, -3]], st, wall.id, { alpha: 0.35 });
    const nC = 4;
    const caps = [];
    for (let k = 0; k < nC; k++) {
      const x0 = -W / 2 - 1.5 + (k * (W + 3)) / nC;
      const x1 = x0 + (W + 3) / nC - 0.8;
      const h = r.range(4.6, 6);
      add({ name: 'Capstone', type: 'path', pts: rrect(x0, -18 - h, x1, -17, 2.2), soft: false, ramp: st, tone: 0.55 + (k % 2) * 0.15, shade: 0.55, rim: 0.55, texture: 'speckle', seed: sd(r), cast: 0.45 });
      caps.push([[x0, -17.6 - h], [(x0 + x1) / 2, -18.4 - h], [x1, -17.6 - h]]);
    }
    if (winter) {
      for (const c of caps) snowCap(add, r, c, snowR(pal), { th: 2.4, drips: 1 });
      hollySprig(add, r, -W * 0.3, -2.5, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
      snowMound(add, r, W * 0.2, W * 0.5, snowR(pal), 2.6);
    } else {
      add({ name: 'Ivy', type: 'path', pts: [[W * 0.1, -22.5], [W * 0.3, -24.6], [W * 0.44, -21], [W * 0.4, -12], [W * 0.3, -6], [W * 0.26, -15], [W * 0.16, -19]], ramp: season === 'autumn' ? pal.autumn ?? 'peach' : pal.leaf ?? 'leaf', tone: 0.9, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.4 });
      for (const [x, a] of [[W * 0.36, -60], [W * 0.22, -150], [W * 0.42, -10]]) leaf(add, x, -20, 5.4, 2.2, a, season === 'autumn' ? pal.autumn2 ?? 'butter' : pal.leaf ?? 'leaf', { tone: 0.7, rib: false, cast: 0.35 });
      if (season !== 'autumn') {
        bloom(add, r, -W * 0.28, -5, 2.6, 'daisy', 'cream', { tone: 0.3, cast: 0.3 });
        bloom(add, r, -W * 0.2, -3, 2.2, 'daisy', 'cream', { tone: 0.35, cast: 0.3 });
      } else litter(add, r, 0, W, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 4);
      footTuft(add, r, -W * 0.36, 9, 6, pal.leaf ?? 'leaf', { tone: 0.8 });
    }
    data.contact = { w: W + 2, a: 0.26 };
    return finish(data, { season, tags: ['wall', 'garden'] });
  }
  if (style === 'iron') {
    const m = pal.metal ?? 'iron';
    add({ name: 'Low wall', type: 'path', pts: rrect(-W / 2, -9, W / 2, 0, 1.4), soft: false, ramp: pal.brick ?? pal.stone ?? 'stone', tone: 1, shade: 0.6, rim: 0.45, texture: 'bricks', seed: sd(r) });
    const comb = [[-W / 2 + 1, -9]];
    const n = round(W / 6);
    for (let k = 0; k <= n; k++) {
      const x = -W / 2 + 3 + (k * (W - 6)) / n;
      comb.push([x - 0.8, -9], [x - 0.8, -30], [x - 2, -30.4], [x, -34.4], [x + 2, -30.4], [x + 0.8, -30], [x + 0.8, -9]);
    }
    comb.push([W / 2 - 1, -9], [W / 2 - 1, -8.4], [-W / 2 + 1, -8.4]);
    add({ name: 'Railings', type: 'path', pts: comb, soft: false, ramp: m, tone: 1.1, shade: 0.35, rim: 0.35, gloss: 0.2, cast: 0.45 });
    for (const yy of [-27, -13]) add({ name: 'Rail', type: 'path', pts: rrect(-W / 2 + 1, yy - 1, W / 2 - 1, yy + 1, 0.6), soft: false, ramp: m, tone: 1, shade: 0.35, rim: 0.4, gloss: 0.3, cast: 0.4 });
    add({ name: 'Wall coping', type: 'path', pts: rrect(-W / 2 - 1, -10.5, W / 2 + 1, -7.6, 1.2), soft: false, ramp: pal.stone ?? 'stone', tone: 0.7, shade: 0.45, rim: 0.5, cast: 0.4 });
    const px = -W / 2 - 4;
    add({ name: 'Pier', type: 'path', pts: rrect(px - 6, -38, px + 6, 0, 1.4), soft: false, ramp: pal.stone ?? 'stone', tone: 0.9, shade: 0.6, rim: 0.45, texture: 'blocks', seed: sd(r), cast: 0.45 });
    add({ name: 'Pier cap', type: 'path', pts: rrect(px - 7.6, -41.6, px + 7.6, -37.4, 1.4), soft: false, ramp: pal.stone ?? 'stone', tone: 0.6, shade: 0.45, rim: 0.55, cast: 0.45 });
    add({ name: 'Stone ball', type: 'ellipse', e: { cx: px, cy: -46.4, rx: 5, ry: 4.8 }, ramp: pal.stone ?? 'stone', tone: 0.6, shade: 0.6, rim: 0.5, gloss: 0.2, texture: 'speckle', seed: sd(r), cast: 0.45 });
    if (winter) {
      snowCap(add, r, [[-W / 2 - 1, -10.2], [0, -10.8], [W / 2 + 1, -10.2]], snowR(pal), { th: 2.2, drips: 1 });
      snowCap(add, r, [[px - 5, -50], [px, -51.6], [px + 5, -50]], snowR(pal), { th: 2.2, drips: 0, name: 'Snow on the ball' });
      hollySprig(add, r, px + 3, -38, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
    } else {
      add({ name: 'Ivy on the pier', type: 'path', pts: [[px - 6.5, -36], [px - 2, -38.6], [px + 3, -34], [px + 1, -24], [px - 3, -14], [px - 6.5, -20]], ramp: season === 'autumn' ? pal.autumn ?? 'peach' : pal.leaf ?? 'leaf', tone: 0.9, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.4 });
      footTuft(add, r, W * 0.32, 10, 7, pal.leaf ?? 'leaf', { tone: 0.8 });
      bloom(add, r, W * 0.34, -8.5, 2.4, 'wild', pal.bloom2 ?? 'butter', { tone: 0.45, plain: true, cast: 0.3 });
    }
    data.contact = { w: W + 16, a: 0.26 };
    return finish(data, { season, tags: ['railings', 'street'] });

  }
  plank(add, r, -W / 2, -20, W / 2, -16.6, pk, { tone: 1.5, name: 'Rail' });
  plank(add, r, -W / 2, -8.6, W / 2, -5.2, pk, { tone: 1.5, name: 'Rail' });
  const n = round(W / 8.5);
  const tops = [];
  for (let k = 0; k < n; k++) {
    const x = -W / 2 + 4 + (k * (W - 8)) / (n - 1);
    const h = 26 + (k % 2 ? 0 : 1.5);
    post(add, r, x, 5.4, h, pk, { top: k % 2 ? 'round' : 'point', tone: 0.75 + (k % 3) * 0.08, cast: 0.4, name: 'Picket' });
    tops.push([x, -h]);
  }
  if (winter) for (const [x, y] of tops) snowCap(add, r, [[x - 2.8, y + 2.6], [x, y + 0.2], [x + 2.8, y + 2.6]], snowR(pal), { th: 1.8, drips: 0, name: 'Snow cap' });
  else {
    const vine = Array.from({ length: 9 }, (_, i) => [-W / 2 + 3 + (i * (W - 6)) / 8, -18.5 + sin(i * 1.4) * 1.6]);
    add({ name: 'Rose stem', type: 'line', pts: vine, ramp: pal.leaf ?? 'leaf', tone: 2.6, w: 1.1 });
    for (let k = 0; k < 6; k++) {
      const [x, y] = vine[1 + k];
      leaf(add, x, y, 5.6, 2.3, (k % 2 ? -50 : -130) + r.range(-15, 15), season === 'autumn' ? pal.autumn ?? 'peach' : pal.leaf ?? 'leaf', { tone: 0.75 + (k % 3) * 0.2, rib: false, cast: 0.3 });
    }
    if (season !== 'autumn') for (const k of [2, 6]) bloom(add, r, vine[k][0], vine[k][1] - 1, 3.1, 'wild', pal.bloom ?? 'rose', { tone: 0.45, plain: true, cast: 0.35 });
    footTuft(add, r, W * 0.3, 10, 7, pal.leaf ?? 'leaf', { tone: 0.8 });
  }
  data.contact = { w: W + 4, a: 0.26 };
  return finish(data, { season, tags: ['fence', 'garden'] });
}

// A garden gate under a rose arch: two posts with round caps, the gate (slats in a frame, a heart on it), iron
// hinges and latch; it swings on its hinges. Roses on the arch (autumn leaves, snow in winter).
export function gate(seed, { pal, season = 'all', name } = {}) {
  const pk = pal.picket ?? pal.trim ?? 'cream';
  const { data, add, r } = start(seed, name ?? 'Garden gate', { cat: 'Gates', main: pk, accent: pal.leaf ?? 'leaf' });
  const W = 30;
  const arc = arcPts(0, -40, W / 2 + 6, 18, 180, 360, 12);
  add({ name: 'Arch', type: 'path', pts: ribbonOf(arc, 3.4, 3.4), ramp: pal.wood ?? 'walnut', tone: 1.1, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r) });
  for (const s of [-1, 1]) post(add, r, s * (W / 2 + 6), 4.6, 41, pal.wood ?? 'walnut', { top: 'flat', tone: 1.2 });
  if (season !== 'winter') {
    for (let k = 1; k < 12; k += 2) {
      const [x, y] = arc[k];
      leaf(add, x, y, 5.6, 2.4, (x < 0 ? -140 : -40) + r.range(-25, 25), season === 'autumn' ? pal.autumn ?? 'peach' : pal.leaf ?? 'leaf', { tone: 0.7 + (k % 3) * 0.2, rib: false, cast: 0.3 });
    }
    for (const k of [2, 6, 10]) bloom(add, r, arc[k][0], arc[k][1], 3.2, 'wild', season === 'autumn' ? pal.autumn2 ?? 'butter' : pal.bloom ?? 'rose', { tone: 0.45, plain: true, cast: 0.35 });
  } else snowCap(add, r, arc.slice(1, -1).map(([x, y]) => [x, y - 1.6]), snowR(pal), { th: 2.2, drips: 2, name: 'Snow on the arch' });
  for (const s of [-1, 1]) {
    post(add, r, s * (W / 2 + 3.4), 6, 30, pk, { top: 'flat', tone: 0.9, name: 'Gate post' });
    add({ name: 'Post cap', type: 'ellipse', e: { cx: s * (W / 2 + 3.4), cy: -31.6, rx: 3.8, ry: 3.2 }, ramp: pk, tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
  }
  const frame = add({ name: 'Gate', type: 'path', pts: [[-W / 2, -3], [-W / 2, -22], [0, -26.5], [W / 2, -22], [W / 2, -3]], sharp: [0, 1, 3, 4], ramp: pk, tone: 1.6, shade: 0.5, rim: 0.4 });
  for (let k = 0; k < 5; k++) {
    const x = -W / 2 + 3 + (k * (W - 6)) / 4;
    add({ name: 'Slat', type: 'path', pts: rrect(x - 2.4, -30, x + 2.4, -3.4, 1), soft: false, ramp: pk, tone: 0.8, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r), clip: frame.id, cast: 0.3 });
  }
  plank(add, r, -W / 2, -19.6, W / 2, -16.2, pk, { tone: 0.65, cast: 0.45, name: 'Top rail' });
  plank(add, r, -W / 2, -9, W / 2, -5.6, pk, { tone: 0.65, cast: 0.45, name: 'Bottom rail' });
  add({ name: 'Heart', type: 'path', pts: heartPts(0, -12.4, 6, 5.4), ramp: pal.paint ?? pal.bloom ?? 'rose', tone: 0.8, shade: 0.45, rim: 0.45, gloss: 0.3, cast: 0.4 });
  for (const yy of [-18, -7.4]) add({ name: 'Hinge', type: 'path', pts: rrect(-W / 2 - 3, yy - 1.2, -W / 2 + 5, yy + 1.2, 0.8), soft: false, ramp: pal.metal ?? 'iron', tone: 1.3, shade: 0.4, rim: 0.4, gloss: 0.4, cast: 0.4 });
  add({ name: 'Latch', type: 'path', pts: rrect(W / 2 - 3, -14, W / 2 + 4.5, -11.6, 0.8), soft: false, ramp: pal.metal ?? 'iron', tone: 1.2, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.4 });
  if (season === 'winter') for (const s of [-1, 1]) snowCap(add, r, [[s * (W / 2 + 3.4) - 3.8, -32.6], [s * (W / 2 + 3.4), -35], [s * (W / 2 + 3.4) + 3.8, -32.6]], snowR(pal), { th: 2, drips: 0, name: 'Snow cap' });
  else footTuft(add, r, -W / 2 - 9, 9, 7, pal.leaf ?? 'leaf', { tone: 0.8 });
  data.contact = { w: W + 20, a: 0.26 };
  return finish(data, { season, moves: { kind: 'hinge', pivot: [-W / 2, -14], open: 95, swing: 'away', parts: data.shapes.filter((s) => /^(Gate|Slat|Top rail|Bottom rail|Heart|Latch)$/.test(s.name)).map((s) => s.id) }, tags: ['door', 'open', 'garden'] });
}

// A shop's hanging sign: a wall plate and a scrolled bracket, two short chains, the board (round-cornered, oval or
// scalloped) with its picture (a loaf, a mug, a flower, a star...): it rocks on its chains.
export function hangingSign(seed, { pal, icon = 'mug', shape = 'board', season = 'all', name } = {}) {
  const m = pal.metal ?? 'iron';
  const boardR = pal.signBoard ?? pal.wood ?? 'walnut';
  const { data, add, r } = start(seed, name ?? 'Hanging sign', { cat: 'Signs', main: boardR, accent: m, rests: 'wall' });
  const L = r.range(30, 36);
  add({ name: 'Wall plate', type: 'path', pts: rrect(-2.6, -8, 2.6, 8, 1.2), soft: false, ramp: m, tone: 1.2, shade: 0.45, rim: 0.4, gloss: 0.3 });
  add({ name: 'Bracket', type: 'path', pts: rrect(0, -3.2, L, -0.6, 1), soft: false, ramp: m, tone: 1, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.4 });
  add({ name: 'Scroll', type: 'path', pts: ribbonOf([[1.5, 5.5], [6, 4], [12, 0.5], [17, -1]], 1.8, 1.2), ramp: m, tone: 1.1, shade: 0.4, rim: 0.4, cast: 0.35 });
  add({ name: 'Bracket curl', type: 'path', pts: ribbonOf(arcPts(L - 1, -5.4, 3, 3, 90, 400, 10), 1.6, 1.1), ramp: m, tone: 1.1, shade: 0.4, rim: 0.4 });
  const cx = L / 2 + 2;
  const bw = L * 0.8;
  const bt = 6;
  const bh = bw * 0.72;
  const ids = [];
  for (const s of [-1, 1]) ids.push(add({ name: 'Chain', type: 'line', pts: [[cx + s * bw * 0.32, -1], [cx + s * bw * 0.32, bt + 1]], ramp: m, tone: 1.6, w: 0.9 }).id);
  const pts = shape === 'oval' ? arcPts(cx, bt + bh / 2, bw / 2, bh / 2, 0, 360, 20).slice(0, -1) : shape === 'scallop' ? [[cx - bw / 2, bt + 2], [cx + bw / 2, bt + 2], [cx + bw / 2, bt + bh - 4], ...arcPts(cx + bw / 4, bt + bh - 4, bw / 4, 4, 0, 180, 5).slice(1), ...arcPts(cx - bw / 4, bt + bh - 4, bw / 4, 4, 0, 180, 5).slice(1)] : rrect(cx - bw / 2, bt, cx + bw / 2, bt + bh, 3);
  const board = add({ name: 'Board', type: 'path', pts, soft: shape === 'board' ? false : undefined, ramp: boardR, tone: 1, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.45 });
  ids.push(board.id);
  ids.push(add({ name: 'Painted border', type: 'path', pts: shape === 'oval' ? arcPts(cx, bt + bh / 2, bw / 2 - 2, bh / 2 - 2, 0, 360, 20).slice(0, -1) : rrect(cx - bw / 2 + 2, bt + 2, cx + bw / 2 - 2, bt + bh - 2, 2), soft: shape === 'oval' ? undefined : false, ramp: pal.signPaint ?? 'cream', tone: 0.6, shade: 0.3, alpha: 0.55, outline: false, clip: board.id }).id);
  const before = data.shapes.length;
  signIcon(add, r, cx, bt + bh / 2 + 0.5, bh * 0.36, icon, [pal.iconA ?? 'butter', pal.iconB ?? 'cream']);
  for (const s of data.shapes.slice(before)) ids.push(s.id);
  if (season === 'winter') {
    snowCap(add, r, [[0, -3], [L / 2, -3.6], [L, -3]], snowR(pal), { th: 1.6, drips: 0, name: 'Snow on the bracket' });
    const sc = snowCap(add, r, [[cx - bw / 2, bt + 0.4], [cx, bt - 0.4], [cx + bw / 2, bt + 0.4]], snowR(pal), { th: 2, drips: 1, name: 'Snow on the board' });
    ids.push(sc.id);
  }
  return finish(data, { season, moves: { kind: 'pendulum', pivot: [round(cx * 10) / 10, -1.5], parts: ids, period: 1.4, amount: 6 }, tags: ['sign', 'shop', icon] });
}

// A signpost: a post with two or three arrow boards pointing different ways, each with a little picture (a house,
// a tree, a flower, a cup...), a ball on top, a flower pot at its foot.
export function signpost(seed, { pal, season = 'all', name, icons = ['house', 'tree', 'flower'] } = {}) {
  const boardR = pal.signBoard ?? pal.wood ?? 'walnut';
  const { data, add, r } = start(seed, name ?? 'Signpost', { cat: 'Signs', main: boardR, accent: pal.paint ?? 'cream' });
  post(add, r, 0, 5, 62, pal.wood ?? 'walnut', { top: 'flat', tone: 1.2 });
  knob(add, 0, -64, 3.6, pal.paint ?? 'cream', { name: 'Ball top' });
  const n = r.int(2, 3);
  for (let k = 0; k < n; k++) {
    const s = k % 2 ? 1 : -1;
    const y = -56 + k * 13;
    const len = r.range(26, 32);
    const x0 = s < 0 ? 3 : -3;
    const x1 = x0 + s * len;
    const a = r.range(-5, 5);
    const pts = [[x0, y - 4.6], [x1 - s * 5, y - 4.6], [x1, y], [x1 - s * 5, y + 4.6], [x0, y + 4.6]].map(([x, yy]) => [x, yy + ((x - x0) / len) * a * 0.2 * s]);
    const b = add({ name: 'Arrow board', type: 'path', pts, sharp: [0, 2, 4], soft: false, ramp: k === 1 ? pal.paint ?? boardR : boardR, tone: 0.9, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.45 });
    nail(add, x0 + s * 2.5, y, pal.metal ?? 'iron');
    const ic = icons[k % icons.length];
    const ix = x0 + s * len * 0.52;
    if (ic === 'house') add({ name: 'House picture', type: 'path', pts: [[ix - 3.2, y + 3], [ix - 3.2, y - 0.4], [ix, y - 3.4], [ix + 3.2, y - 0.4], [ix + 3.2, y + 3]], sharp: [0, 1, 2, 3, 4], ramp: pal.iconA ?? 'coral', tone: 0.8, shade: 0.3, outline: false, clip: b.id });
    else if (ic === 'tree') add({ name: 'Tree picture', type: 'ellipse', e: { cx: ix, cy: y - 0.6, rx: 3.2, ry: 3.2 }, ramp: pal.leaf ?? 'leaf', tone: 0.9, shade: 0.3, outline: false, clip: b.id });
    else bloom(add, r, ix, y, 3, 'wild', pal.bloom ?? 'rose', { tone: 0.5, plain: true, cast: 0 });
  }
  if (season === 'winter') {
    snowCap(add, r, [[-3.6, -66.4], [0, -68.6], [3.6, -66.4]], snowR(pal), { th: 1.8, drips: 0 });
    snowMound(add, r, 0, 22, snowR(pal), 2.8);
  } else {
    add({ name: 'Flower pot', type: 'path', pts: [[4, 0], [3.2, -7], [13, -7], [12.2, 0]], sharp: [0, 3], ramp: pal.pot ?? 'peach', tone: 1, shade: 0.55, rim: 0.4, cast: 0.4 });
    bloom(add, r, 8, -10, 3, 'wild', season === 'autumn' ? pal.autumn ?? 'peach' : pal.bloom2 ?? 'butter', { tone: 0.45, plain: true, cast: 0.35 });
    footTuft(add, r, -5, 8, 6, pal.leaf ?? 'leaf', { tone: 0.8 });
  }
  data.contact = { w: 24, a: 0.28 };
  return finish(data, { season, tags: ['sign', 'path', 'read'] });
}

// Post: a round pillar box (cap, slot, a little door), a mailbox on a post (a round-topped box, its flag up: the
// flag turns), or a wall box.
export function postBox(seed, { pal, style = 'pillar', season = 'all', name } = {}) {
  const red = pal.post ?? 'coral';
  const { data, add, r } = start(seed, name ?? (style === 'pillar' ? 'Pillar box' : 'Mailbox'), { cat: 'Post', main: red, accent: pal.metal ?? 'iron' });
  let moves;
  if (style === 'pillar') {
    add({ name: 'Plinth', type: 'path', pts: rrect(-9.5, -4, 9.5, 0.4, 1.4), soft: false, ramp: red, tone: 1.5, shade: 0.5, rim: 0.4, cast: 0.3 });
    add({ name: 'Pillar', type: 'path', pts: rrect(-8, -34, 8, -3, 2), soft: false, ramp: red, tone: 1, shade: 0.65, rim: 0.5, gloss: 0.35 });
    add({ name: 'Cap', type: 'path', pts: [[0, -45], [-6, -43.8], [-9.6, -38], [-10, -34.4], [0, -34.4]], mirror: true, ramp: red, tone: 0.85, shade: 0.55, rim: 0.55, gloss: 0.4, cast: 0.45 });
    add({ name: 'Band', type: 'path', pts: rrect(-8.6, -36.4, 8.6, -33.6, 1), soft: false, ramp: red, tone: 1.4, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Slot', type: 'path', pts: rrect(-5, -30.4, 5, -28, 1), soft: false, ramp: red, tone: 3.4, shade: 0, outline: false });
    add({ name: 'Slot lip', type: 'path', pts: rrect(-5.6, -31.6, 5.6, -30.2, 0.6), soft: false, ramp: red, tone: 0.6, shade: 0.3, rim: 0.4, cast: 0.35 });
    add({ name: 'Little door', type: 'path', pts: rrect(-5, -24, 5, -10, 1.4), soft: false, ramp: red, tone: 0.95, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Plate', type: 'path', pts: rrect(-3.4, -21.6, 3.4, -17.4, 0.8), soft: false, ramp: 'cream', tone: 0.3, shade: 0.3, outline: false, cast: 0.2 });
    knob(add, 3.2, -14, 1, pal.brass ?? 'brass', { name: 'Keyhole knob' });
    add({ name: 'Letter', type: 'path', pts: [[-3.6, -31], [-2.8, -35.6], [3.8, -34.6], [3, -30.4]], sharp: [0, 1, 2, 3], ramp: 'paper', tone: 0.3, shade: 0.35, rim: 0.4, cast: 0.4 });
    add({ name: 'Stamp', type: 'path', pts: rrect(1, -34.6, 2.8, -32.8, 0.3), soft: false, ramp: pal.bloom ?? 'rose', tone: 0.8, shade: 0.2, outline: false });
    add({ name: 'Base band', type: 'path', pts: rrect(-8.4, -6.4, 8.4, -4, 0.8), soft: false, ramp: red, tone: 1.3, shade: 0.4, rim: 0.4, cast: 0.3 });
    knob(add, 0, -46, 1.6, red, { name: 'Top knob' });
    if (season === 'winter') {
      snowCap(add, r, [[-10, -38.6], [-6, -44.4], [0, -45.8], [6, -44.4], [10, -38.6]], snowR(pal), { th: 2.6, drips: 1 });
      hollySprig(add, r, -4, -36, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
    }
    data.contact = { w: 22, a: 0.3 };
  } else {
    post(add, r, 0, 4.4, 30, pal.wood ?? 'walnut', { top: 'flat', tone: 1.2 });
    const boxR = pal.mailbox ?? red;
    add({ name: 'Box', type: 'path', pts: [[-11, -30], [-11, -40], ...arcPts(-2.5, -40, 8.5, 6, 180, 360, 8).slice(1, -1), [6, -40], [6, -30]], soft: false, ramp: boxR, tone: 0.9, shade: 0.6, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Box front', type: 'path', pts: [[6, -30], [6, -40], ...arcPts(6, -40, 3.4, 6, 270, 360, 4).slice(1), [9.4, -30]], soft: false, ramp: boxR, tone: 1.35, shade: 0.45, rim: 0.3, cast: 0.3 });
    knob(add, 7.7, -36, 1, pal.brass ?? 'brass', { name: 'Door knob' });
    add({ name: 'Letter peeking out', type: 'path', pts: [[6.6, -39], [12.4, -40.4], [12.8, -37], [6.8, -35.8]], sharp: [0, 1, 2, 3], ramp: 'paper', tone: 0.3, shade: 0.35, rim: 0.4, cast: 0.4 });
    add({ name: 'Box band', type: 'path', pts: rrect(-11.2, -34, 6.2, -32.4, 0.4), soft: false, ramp: boxR, tone: 1.4, shade: 0.3, outline: false });
    add({ name: 'Foot stone', type: 'path', pts: rrect(-6, -2.6, 6, 0.4, 1.2), soft: false, ramp: pal.stone ?? 'stone', tone: 0.9, shade: 0.5, rim: 0.45, texture: 'speckle', seed: sd(r), cast: 0.3 });
    const flag = add({ name: 'Flag', type: 'path', pts: [[-6, -38], [-6, -52], [0.5, -52], [0.5, -47.4], [-3.6, -47.4], [-3.6, -38]], sharp: [0, 1, 2, 3, 4, 5], ramp: pal.flag ?? 'butter', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.4 });
    if (season === 'winter') {
      snowCap(add, r, arcPts(-2.5, -40, 9, 6.6, 190, 350, 6), snowR(pal), { th: 2.2, drips: 1 });
      hollySprig(add, r, -1, -28, { leaf: pal.ever ?? pal.leaf ?? 'leaf', berry: pal.berry ?? 'coral' });
    } else {
      add({ name: 'Climbing flower', type: 'path', pts: [[-2.6, 0], [-4.4, -8], [-2.6, -16], [-4, -22], [-1.4, -26], [0.8, -21], [-0.6, -14], [0.8, -6], [0.4, 0]], ramp: season === 'autumn' ? pal.autumn ?? 'peach' : pal.leaf ?? 'leaf', tone: 0.9, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.35 });
      if (season !== 'autumn') bloom(add, r, -3, -19, 2.6, 'wild', pal.bloom ?? 'rose', { tone: 0.45, plain: true, cast: 0.3 });
      else litter(add, r, 0, 18, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 3);
    }
    moves = { kind: 'hinge', pivot: [-4.8, -39], parts: [flag.id], axis: 'flat', open: 90 };
    data.contact = { w: 18, a: 0.28 };
  }
  return finish(data, { season, moves, tags: ['post', 'letters', 'street'] });
}

// A notice board: two legs, a little shingled roof, a cork board with papers pinned on it (drawings, not words:
// a star, a flower, a lost-mitten-shaped note), a tin cup of pins.
export function noticeBoard(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Notice board', { cat: 'Signs', main: pal.wood ?? 'walnut', accent: pal.roof ?? 'coral' });
  const W = r.range(40, 46);
  for (const s of [-1, 1]) post(add, r, s * (W / 2 - 2), 4, 50, pal.wood ?? 'walnut', { top: 'flat', tone: 1.25 });
  const cork = add({ name: 'Cork', type: 'path', pts: rrect(-W / 2, -46, W / 2, -20, 1.6), soft: false, ramp: pal.cork ?? 'sand', tone: 1.2, shade: 0.5, rim: 0.35, texture: 'speckle', seed: sd(r) });
  add({ name: 'Frame', type: 'path', pts: rrect(-W / 2 - 2, -20.5, W / 2 + 2, -17.5, 1), soft: false, ramp: pal.wood ?? 'walnut', tone: 0.9, shade: 0.45, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  const papers = [['paper', -W * 0.28, -38, 10, 12, -6], ['butter', W * 0.02, -40, 11, 9, 4], ['sky', W * 0.26, -33, 9, 11, -3], ['rose', -W * 0.08, -28, 12, 7, 2]];
  for (const [ramp, x, y, w, h, a] of papers) {
    const pts = rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 0.6).map(([px, py]) => {
      const c = Math.cos(a * Math.PI / 180);
      const s2 = Math.sin(a * Math.PI / 180);
      return [x + (px - x) * c - (py - y) * s2, y + (px - x) * s2 + (py - y) * c];
    });
    const p = add({ name: 'Note', type: 'path', pts, soft: false, ramp: ramp === 'paper' ? 'paper' : ramp, tone: 0.3, shade: 0.35, rim: 0.3, cast: 0.45, clip: cork.id });
    if (ramp === 'paper') add({ name: 'Star drawing', type: 'path', pts: starPts(x, y + 0.5, 3.4, 1.6), ramp: pal.iconA ?? 'coral', tone: 0.9, shade: 0.2, outline: false, clip: p.id });
    else if (ramp === 'sky') bloom(add, r, x, y, 2.8, 'wild', pal.bloom ?? 'rose', { tone: 0.6, plain: true, cast: 0 });
    else seam(add, [[x - w * 0.3, y - 1], [x + w * 0.3, y - 1.4]], 'plum', { tone: 2.6, w: 0.7, clip: p.id, name: 'Scribble' });
    knob(add, x, y - h / 2 + 1.2, 0.9, 'coral', { name: 'Pin', cast: 0.3 });
  }
  add({ name: 'Roof', type: 'path', pts: [[-W / 2 - 5, -45], [0, -54], [W / 2 + 5, -45], [W / 2 + 3, -43], [0, -50.6], [-W / 2 - 3, -43]], sharp: [0, 2, 3, 5], ramp: pal.roof ?? 'coral', tone: 1, shade: 0.5, rim: 0.5, texture: 'tiles', seed: sd(r), cast: 0.5 });
  if (season === 'winter') snowCap(add, r, [[-W / 2 - 5, -45.6], [0, -54.6], [W / 2 + 5, -45.6]], snowR(pal), { th: 2.2, drips: 2 });
  else footTuft(add, r, W / 2 + 3, 9, 7, pal.leaf ?? 'leaf', { tone: 0.8 });
  data.contact = { w: W + 6, a: 0.28 };
  return finish(data, { season, tags: ['read', 'quests', 'street'] });
}
