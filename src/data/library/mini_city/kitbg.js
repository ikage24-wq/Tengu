// Mini city's background layers (docs/library.md, "A background set"): the model railway on its table. A painted
// backscene (soft hills and clouds painted on the board behind, pale and flat), model hills of flock with sponge
// trees, a tiny town (little houses, a chapel, a windmill), the track bed with a little train on it, and the
// table's front edge in front (dark wood, a giant paint pot or glue tube at its ends). Each layer a strip that
// repeats across its width; windows light up at dusk and night. Built on the city pack's background kit.
import { seeded } from '../../../render/roompieces/nature.js';
import { rrect, arc, lumpPts, starPts, capsule, archPts, lerp } from '../downtown/kit.js';
import { layerOf, litWindow, spread, DEEP } from '../downtown/kitbg.js';

const { round, max, min, sin, cos, PI } = Math;

// The painted backscene: soft rolling hills in two tones, a few painted clouds; flat (it's paint on a board).
export function backscene(seed, { w = 640, ramp = 'sky', ramp2 = 'leaf', base = 30, amp = 26, clouds = 3 }) {
  const r = seeded(seed);
  const L = layerOf();
  const ridge = (b, a, k, ph) => {
    const pts = [[0, DEEP]];
    for (let x = 0; x <= w; x += 16) pts.push([x, -b - a * (0.5 + 0.5 * sin((x / w) * PI * 2 * k + ph))]);
    pts.push([w, DEEP]);
    return pts;
  };
  L.add({ name: 'Painted hills far', type: 'path', pts: ridge(base + 14, amp, 2, r.range(0, 6)), sharp: [0], ramp, tone: 0.6, shade: 0.15, rim: 0.1 });
  L.add({ name: 'Painted hills', type: 'path', pts: ridge(base, amp * 0.7, 3, r.range(0, 6)), sharp: [0], ramp: ramp2, tone: 0.55, shade: 0.15, rim: 0.15 });
  for (let i = 0; i < clouds; i++) {
    const cx = ((i + r.range(0.2, 0.8)) / clouds) * w;
    const cy = -base - amp - r.range(30, 70);
    L.add({ name: 'Painted cloud', type: 'path', pts: [[cx - 22, cy + 4], [cx - 18, cy - 4], [cx - 8, cy - 9], [cx + 4, cy - 10], [cx + 14, cy - 6], [cx + 22, cy + 4]], sharp: [0, 5], ramp: 'cream', tone: 0.1, shade: 0.1, rim: 0.2, alpha: 0.85 });
  }
  return L;
}
// Model hills: round flock hills with sponge trees and cone trees standing on them (their leaf ramp swaps with the
// seasons), a few little fields.
export function modelHills(seed, { w = 640, base = 20, amp = 30, ramp = 'leaf', tree = 'leaf', pine = 'moss', wood = 'oak', trees = 9, fields = ['butter'] }) {
  const r = seeded(seed);
  const L = layerOf();
  const add = L.add;
  const top = (x) => -base - amp * (0.55 + 0.45 * sin((x / w) * PI * 4 + 1.3)) - 6 * sin((x / w) * PI * 2);
  const spots = Array.from({ length: trees }, (_, i) => ((i + r.range(0.15, 0.85)) / trees) * w);
  for (const x of spots) {
    const y = top(x) + 2;
    const h = r.range(14, 22);
    if (r.chance(0.35)) add({ name: 'Cone tree', type: 'path', pts: [[x, y - h], [x + h * 0.3, y], [x - h * 0.3, y]], sharp: [0], ramp: pine, tone: 0.85, shade: 0.5, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
    else {
      add({ name: 'Trunk', type: 'line', pts: [[x, y], [x, y - h * 0.5]], ramp: wood, tone: 1, w: 1.4 });
      add({ name: 'Sponge tree', type: 'ellipse', e: { cx: x, cy: y - h * 0.62, rx: h * 0.32, ry: h * 0.34 }, ramp: tree, tone: 0.85, shade: 0.55, rim: 0.45, texture: 'leaves', seed: r.int(1, 99) });
    }
  }
  const pts = [[0, DEEP]];
  for (let x = 0; x <= w; x += 10) pts.push([x, top(x)]);
  pts.push([w, DEEP]);
  add({ name: 'Flock hills', type: 'path', pts, sharp: [0, pts.length - 1], ramp, tone: 0.8, shade: 0.4, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
  for (let i = 0; i < fields.length * 2; i++) {
    const x = r.range(20, w - 80);
    const fw = r.range(40, 70);
    const y0 = top(x + fw / 2) + 8;
    add({ name: 'Field', type: 'path', pts: [[x, y0 + 2], [x + 6, y0 - 3], [x + fw, y0 - 2], [x + fw - 4, y0 + 4]], ramp: fields[i % fields.length], tone: 0.6, shade: 0.3, rim: 0.3, texture: 'stripes', seed: r.int(1, 99) });
  }
  return L;
}
// A tiny town: little houses with pointed roofs and lit windows, a chapel with a spire, a windmill, trees between.
export function tinyTown(seed, { w = 640, n = 9, walls = ['cream'], roofs = ['coral'], winRamp = 'sky', tree = 'leaf', wood = 'oak', chapel = true, mill = true, ground = 'leaf' }) {
  const r = seeded(seed);
  const L = layerOf();
  const add = L.add;
  const spots = spread(r, w, n, 22, 40, 6, 18);
  for (const [i, s] of spots.entries()) {
    const x = s.x;
    const hw = s.w / 2;
    const cx = x + hw;
    if (chapel && i === 2) {
      add({ name: 'Chapel', type: 'path', pts: rrect(cx - 10, -24, cx + 12, 4, 0.6), soft: false, ramp: walls[0], tone: 0.7, shade: 0.45, rim: 0.35, texture: 'blocks', seed: r.int(1, 99) });
      add({ name: 'Spire', type: 'path', pts: [[cx - 12, -23], [cx - 6, -50], [cx, -23]], sharp: [0, 1, 2], ramp: 'slate', tone: 0.8, shade: 0.45, rim: 0.4 });
      add({ name: 'Chapel window', type: 'path', pts: archPts(cx + 2, -16, cx + 7, -7, 6), soft: false, ramp: winRamp, tone: 1, shade: 0.3 });
      litWindow(L, r, cx + 4.5, -11.5, 8, { night: 1, dusk: 0.8, k: 0.6 });
      L.snow.push({ name: 'Snow on the spire', type: 'path', pts: [[cx - 12.4, -23], [cx - 6, -50.6], [cx + 0.4, -23], [cx - 2.4, -25], [cx - 6, -44], [cx - 9.6, -25]], sharp: [0, 1, 2], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
      continue;
    }
    if (mill && i === 6) {
      add({ name: 'Mill', type: 'path', pts: [[cx - 7, 4], [cx - 5, -24], [cx + 5, -24], [cx + 7, 4]], soft: false, ramp: walls[walls.length - 1], tone: 0.7, shade: 0.45, rim: 0.35 });
      add({ name: 'Mill cap', type: 'path', pts: [[cx - 6.4, -23.4], [cx, -30], [cx + 6.4, -23.4]], sharp: [0, 1, 2], ramp: roofs[0], tone: 0.8, shade: 0.4, rim: 0.4 });
      for (let k = 0; k < 4; k++) {
        const a = (k * 90 + 30) * (PI / 180);
        add({ name: 'Sail', type: 'line', pts: [[cx, -26], [cx + cos(a) * 16, -26 + sin(a) * 16]], ramp: 'cream', tone: 0.3, w: 2.6 });
      }
      continue;
    }
    const h = r.range(12, 20);
    const wall = r.pick(walls);
    add({ name: 'Little house', type: 'path', pts: rrect(x, -h, x + s.w, 4, 0.5), soft: false, ramp: wall, tone: r.range(0.6, 0.85), shade: 0.45, rim: 0.35, texture: 'speckle', seed: r.int(1, 99) });
    add({ name: 'Little roof', type: 'path', pts: [[x - 2, -h + 0.5], [cx, -h - s.w * 0.4], [x + s.w + 2, -h + 0.5]], sharp: [0, 1, 2], ramp: r.pick(roofs), tone: 0.75, shade: 0.45, rim: 0.4, texture: 'tiles', seed: r.int(1, 99) });
    L.snow.push({ name: 'Snow on the roof', type: 'path', pts: [[x - 2, -h + 0.5], [cx, -h - s.w * 0.4 - 1.4], [x + s.w + 2, -h + 0.5], [x + s.w - 1, -h - 1.2], [cx, -h - s.w * 0.4 + 2], [x + 1, -h - 1.2]], sharp: [0, 1, 2], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
    const nw = s.w > 30 ? 2 : 1;
    for (let k = 0; k < nw; k++) {
      const wx = x + (s.w * (k + 1)) / (nw + 1) - 2.4;
      add({ name: 'Window', type: 'path', pts: rrect(wx, -h + 4, wx + 4.8, -h + 9, 0.5), soft: false, ramp: winRamp, tone: 1.1, shade: 0.3 });
      litWindow(L, r, wx + 2.4, -h + 6.5, 6, { night: 0.8, dusk: 0.35, k: 0.6 });
    }
    if (r.chance(0.5)) {
      const tx = x + s.w + r.range(3, 7);
      add({ name: 'Little tree', type: 'ellipse', e: { cx: tx, cy: -8, rx: 5, ry: 6 }, ramp: tree, tone: 0.85, shade: 0.5, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
    }
  }
  add({ name: 'Ground', type: 'path', pts: rrect(0, 2, w, DEEP, 0), soft: false, ramp: ground, tone: 0.9, shade: 0.2, rim: 0.3, texture: 'leaves', seed: r.int(1, 99) });
  return L;
}
// The track bed with a little train on it: ballast, sleepers, the rail, the engine and its carriages (their windows
// light up at night), telegraph poles, a signal.
export function trackBed(seed, { w = 640, ballast = 'stone', wood = 'oak', engine = 'leaf', coach = 'coral', winRamp = 'sky', ground = 'leaf', train = true }) {
  const r = seeded(seed);
  const L = layerOf();
  const add = L.add;
  for (let x = 30; x < w; x += 110) {
    add({ name: 'Telegraph pole', type: 'line', pts: [[x, 0], [x, -40]], ramp: wood, tone: 1, w: 1.6 });
    add({ name: 'Cross arm', type: 'line', pts: [[x - 6, -36], [x + 6, -36]], ramp: wood, tone: 1, w: 1.2 });
  }
  if (train) {
    const tx = r.range(120, w - 200);
    add({ name: 'Engine boiler', type: 'path', pts: rrect(tx + 90, -20, tx + 116, -8, 5), soft: false, ramp: engine, tone: 0.7, shade: 0.5, rim: 0.45, gloss: 0.3 });
    add({ name: 'Engine cab', type: 'path', pts: rrect(tx + 74, -28, tx + 91, -8, 1), soft: false, ramp: engine, tone: 0.85, shade: 0.5, rim: 0.4 });
    add({ name: 'Chimney', type: 'path', pts: rrect(tx + 108, -28, tx + 113, -19, 0.6), soft: false, ramp: 'iron', tone: 1.2, shade: 0.4 });
    add({ name: 'Cab roof', type: 'path', pts: rrect(tx + 72, -30, tx + 93, -27, 1), soft: false, ramp: 'iron', tone: 1.1, shade: 0.4 });
    L.lamps.push({ x: tx + 118, y: -14, r: 14, c: '#fff4d0', k: 0.7, when: 'dusk' });
    for (const cx of [tx, tx + 36]) {
      add({ name: 'Carriage', type: 'path', pts: rrect(cx, -24, cx + 33, -7, 1.4), soft: false, ramp: coach, tone: 0.75, shade: 0.5, rim: 0.4, gloss: 0.2 });
      add({ name: 'Carriage roof', type: 'path', pts: rrect(cx - 1, -26.6, cx + 34, -23.6, 1.2), soft: false, ramp: 'slate', tone: 0.8, shade: 0.4, rim: 0.4 });
      for (let k = 0; k < 3; k++) {
        const wx = cx + 4 + k * 9.6;
        add({ name: 'Carriage window', type: 'path', pts: rrect(wx, -20.6, wx + 6, -14.6, 0.8), soft: false, ramp: winRamp, tone: 1, shade: 0.3 });
        L.lamps.push({ x: wx + 3, y: -17.6, r: 7, c: '#ffe6a8', k: 0.6, when: 'dusk' });
      }
    }
    for (const x of [tx + 6, tx + 27, tx + 42, tx + 63, tx + 80, tx + 98, tx + 110]) add({ name: 'Wheel', type: 'ellipse', e: { cx: x, cy: -5.6, rx: 3.4, ry: 3.4 }, ramp: 'iron', tone: 1.4, shade: 0.4 });
  }
  add({ name: 'Ballast', type: 'path', pts: [[0, DEEP], [0, -2], [w, -2], [w, DEEP]], soft: false, ramp: ballast, tone: 1, shade: 0.3, rim: 0.4, texture: 'speckle', seed: r.int(1, 99) });
  add({ name: 'Sleepers', type: 'path', pts: rrect(0, -3.6, w, -1.6, 0), soft: false, ramp: wood, tone: 1.2, shade: 0.3, texture: 'blocks', seed: r.int(1, 99) });
  add({ name: 'Rail', type: 'path', pts: rrect(0, -5, w, -3.4, 0), soft: false, ramp: 'slate', tone: 0.6, shade: 0.3, rim: 0.5, gloss: 0.5 });
  add({ name: 'Verge', type: 'path', pts: rrect(0, 6, w, DEEP, 0), soft: false, ramp: ground, tone: 0.9, shade: 0.2, rim: 0.3, texture: 'leaves', seed: r.int(1, 99) });
  return L;
}
// The table's front edge (the dark framing in front): the baseboard's wooden fascia along the bottom, and a giant
// hobby thing at each end (a paint pot, a glue tube, a pencil pot, a brush), seen as silhouettes.
export function tableEdge(seed, { w = 640, ramp = 'night', things = ['pot', 'brush'] }) {
  const r = seeded(seed);
  const L = layerOf();
  const add = L.add;
  add({ name: 'Baseboard edge', type: 'path', pts: rrect(0, -18, w, 0, 0), soft: false, ramp, tone: 1.5, shade: 0.3, rim: 0.3, texture: 'grain', seed: r.int(1, 99) });
  add({ name: 'Edge trim', type: 'path', pts: rrect(0, -21, w, -17, 0), soft: false, ramp, tone: 1.2, shade: 0.3, rim: 0.4 });
  const at = [r.range(20, 60), w - r.range(60, 110)];
  things.forEach((t, i) => {
    const x = at[i % 2];
    if (t === 'pot') {
      add({ name: 'Giant paint pot', type: 'path', pts: rrect(x - 34, -110, x + 34, -18, 4), soft: false, ramp, tone: 1.6, shade: 0.3, rim: 0.2 });
      add({ name: 'Pot rim', type: 'path', pts: rrect(x - 36, -116, x + 36, -106, 3), soft: false, ramp, tone: 1.4, shade: 0.3, rim: 0.3 });
    } else if (t === 'glue') {
      add({ name: 'Giant glue tube', type: 'path', pts: [[x - 70, -18], [x - 72, -40], [x - 60, -44], [x + 20, -40], [x + 40, -32], [x + 40, -22], [x + 20, -18]], sharp: [0, 1, 2], ramp, tone: 1.6, shade: 0.3 });
    } else if (t === 'pencils') {
      add({ name: 'Giant pencil pot', type: 'path', pts: [[x - 30, -18], [x - 34, -100], [x + 34, -100], [x + 30, -18]], soft: false, ramp, tone: 1.6, shade: 0.3 });
      for (const [dx, h, a] of [[-14, 150, -0.12], [4, 170, 0.04], [18, 140, 0.16]]) add({ name: 'Giant pencil', type: 'path', pts: [[x + dx - 6, -96], [x + dx - 6 + h * a, -96 - h * 0.86], [x + dx + h * a, -96 - h], [x + dx + 6 + h * a, -96 - h * 0.86], [x + dx + 6, -96]], soft: false, ramp, tone: 1.5, shade: 0.3 });
    } else {
      add({ name: 'Giant brush', type: 'path', pts: [[x - 8, -18], [x - 6, -150], [x - 10, -176], [x, -196], [x + 10, -176], [x + 6, -150], [x + 8, -18]], sharp: [0, 6], ramp, tone: 1.6, shade: 0.3 });
    }
  });
  return L;
}
