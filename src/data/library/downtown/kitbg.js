// The City life pack's backgrounds (docs/library.md, "A background set"): skylines and streets far to near, each
// layer a strip that repeats across its width (a building over the right end comes round on the left), the far
// ones paler and simpler, the most detail in the middle and near; windows that light up at dusk and more at night
// (the set's lamps, in each layer's own coordinates), street lamps glowing, dark framing in front (lamp posts,
// wires, hedges, railings), skies for dawn, day, golden hour, dusk and night, and season looks (snow on the roofs,
// blossom, autumn trees). Shapes in the studio's piece format; painted by the Library tool's own background
// painter (tools/studio/core/librarydraw.js) with the game's piece painter.
import { seeded, bench } from '../../../render/roompieces/nature.js';
import { rrect, rtop, arc, oval, lumpPts, starPts, capsule, archPts, lerp } from './kit.js';

const { round, max, min, sin, cos, PI } = Math;
export const DEEP = 130;
const WARM_LIGHTS = ['#ffd890', '#ffe6b0', '#fff0c8', '#ffd0a0', '#d8ecff'];

// A layer being drawn: { shapes, add, lamps, snow }.
export function layerOf() {
  const { data, add } = bench({});
  const lamps = [];
  const snow = [];
  return { shapes: data.shapes, add, lamps, snow };
}
// A window that may light up: at night (most of them), at dusk (a few).
export function litWindow(L, r, x, y, s, { night = 0.55, dusk = 0.2, k = 0.55, cols = WARM_LIGHTS } = {}) {
  const roll = r();
  if (roll > night) return;
  const c = r.pick(cols);
  L.lamps.push({ x: round(x * 10) / 10, y: round(y * 10) / 10, r: round(s * 10) / 10, c, k, when: roll < dusk ? 'dusk' : 'night' });
}
// Building widths laid out to fill the strip exactly (so it repeats without a seam): [{ x, w }].
export function spread(r, w, n, wMin, wMax, gMin, gMax) {
  const ws = Array.from({ length: n }, () => r.range(wMin, wMax));
  const gs = Array.from({ length: n }, () => r.range(gMin, gMax));
  const total = ws.reduce((a, v) => a + v, 0) + gs.reduce((a, v) => a + v, 0);
  const k = w / total;
  let x = r.range(0, 10);
  return ws.map((bw, i) => {
    const o = { x, w: bw * k };
    x += (bw + gs[i]) * k;
    return o;
  });
}

// ---------- buildings ----------
// One tower: its body (and texture), windows (grid, columns of floors, bands, or none), its crown (flat with a
// parapet, stepped, a spire, a dome, an antenna, a water tank, a gabled peak), snow for its winter look.
function tower(L, r, { x, w, h, ramp, tone = 1, texture, win = 'grid', winRamp = 'sky', winTone = 1.1, roof = 'flat', roofRamp, detail = 1, lit = {}, shade = 0.35, rim = 0.3, sign = null, wobble = 0 }) {
  const add = L.add;
  const x1 = x + w;
  if (wobble > 0) {
    const wb = wobble * r.range(0.6, 1.2);
    add({ name: 'Building', type: 'path', pts: [[x, DEEP], [x - wb, -h * 0.3], [x + wb * 0.5, -h * 0.68], [x, -h], [x1, -h], [x1 - wb * 0.5, -h * 0.68], [x1 + wb, -h * 0.3], [x1, DEEP]], sharp: [0, 3, 4, 7], ramp, tone, shade, rim: rim + 0.1, ...(texture ? { texture, seed: r.int(1, 99) } : {}) });
  } else add({ name: 'Building', type: 'path', pts: rrect(x, -h, x1, DEEP, 1.2), soft: false, ramp, tone, shade, rim, ...(texture ? { texture, seed: r.int(1, 99) } : {}) });
  const rr = roofRamp ?? ramp;
  let top = -h;
  if (roof === 'flat') {
    add({ name: 'Parapet', type: 'path', pts: rrect(x - 0.8, -h - 2.2, x1 + 0.8, -h + 1, 0.6), soft: false, ramp: rr, tone: tone - 0.25, shade: 0.3, rim: 0.4 });
    top = -h - 2.2;
  } else if (roof === 'step') {
    const a = x + w * 0.16;
    const b = x1 - w * 0.16;
    const sh = h * r.range(0.08, 0.14);
    add({ name: 'Setback', type: 'path', pts: rrect(a, -h - sh, b, -h + 1, 0.8), soft: false, ramp, tone: tone - 0.1, shade, rim, ...(texture ? { texture, seed: r.int(1, 99) } : {}) });
    top = -h - sh;
    if (w > 22 && r.chance(0.6)) {
      add({ name: 'Setback', type: 'path', pts: rrect(a + w * 0.14, top - sh * 0.7, b - w * 0.14, top + 1, 0.8), soft: false, ramp, tone: tone - 0.2, shade, rim });
      top -= sh * 0.7;
    }
  } else if (roof === 'spire') {
    const cx = x + w / 2;
    const sh = min(w * 1.1, h * 0.3);
    add({ name: 'Spire', type: 'path', pts: [[x + w * 0.2, -h + 0.5], [cx, -h - sh], [x1 - w * 0.2, -h + 0.5]], sharp: [0, 1, 2], ramp: rr, tone: tone - 0.15, shade, rim });
    add({ name: 'Needle', type: 'line', pts: [[cx, -h - sh], [cx, -h - sh - 10]], ramp: rr, tone: tone + 0.3, w: 1 });
    top = -h - sh;
  } else if (roof === 'dome') {
    const cx = x + w / 2;
    add({ name: 'Dome', type: 'path', pts: [[x + w * 0.12, -h + 0.5], ...arc(cx, -h + 0.5, w * 0.38, w * 0.36, 180, 360, 10), [x1 - w * 0.12, -h + 0.5]], ramp: rr, tone: tone - 0.2, shade, rim: rim + 0.1, gloss: 0.2 });
    top = -h - w * 0.36;
  } else if (roof === 'antenna') {
    const cx = x + w * r.range(0.3, 0.7);
    add({ name: 'Parapet', type: 'path', pts: rrect(x - 0.6, -h - 2, x1 + 0.6, -h + 1, 0.6), soft: false, ramp: rr, tone: tone - 0.25, shade: 0.3, rim: 0.4 });
    add({ name: 'Antenna', type: 'line', pts: [[cx, -h - 2], [cx, -h - 26]], ramp: rr, tone: tone + 0.3, w: 1.2 });
    add({ name: 'Antenna light', type: 'ellipse', e: { cx, cy: -h - 27, rx: 1.4, ry: 1.4 }, ramp: 'coral', tone: 0.6 });
    L.lamps.push({ x: cx, y: -h - 27, r: 5, c: '#ff9a8a', k: 0.7, when: 'dusk' });
    top = -h - 2;
  } else if (roof === 'tank') {
    add({ name: 'Parapet', type: 'path', pts: rrect(x - 0.6, -h - 2, x1 + 0.6, -h + 1, 0.6), soft: false, ramp: rr, tone: tone - 0.25, shade: 0.3, rim: 0.4 });
    const cx = x + w * r.range(0.3, 0.7);
    const tw = min(10, w * 0.32);
    add({ name: 'Tank legs', type: 'path', pts: [[cx - tw * 0.5, -h - 2], [cx - tw * 0.4, -h - 9], [cx + tw * 0.4, -h - 9], [cx + tw * 0.5, -h - 2], [cx + tw * 0.3, -h - 2], [cx, -h - 7], [cx - tw * 0.3, -h - 2]], soft: false, ramp: 'iron', tone: 1.3, shade: 0.3 });
    add({ name: 'Water tank', type: 'path', pts: rrect(cx - tw * 0.55, -h - 9 - tw * 0.9, cx + tw * 0.55, -h - 8.6, 1), soft: false, ramp: 'oak', tone: 0.9, shade: 0.4, rim: 0.3, texture: 'grain', seed: r.int(1, 99) });
    add({ name: 'Tank roof', type: 'path', pts: [[cx - tw * 0.7, -h - 8.6 - tw * 0.9], [cx, -h - 9 - tw * 1.45], [cx + tw * 0.7, -h - 8.6 - tw * 0.9]], sharp: [0, 1, 2], ramp: rr, tone: tone, shade: 0.4, rim: 0.4 });
    top = -h - 2;
    L.snow.push({ name: 'Snow', type: 'path', pts: [[cx - tw * 0.75, -h - 8.4 - tw * 0.9], [cx, -h - 9.6 - tw * 1.5], [cx + tw * 0.75, -h - 8.4 - tw * 0.9], [cx, -h - 8.8 - tw * 1.2]], sharp: [0, 2], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
  } else if (roof === 'peak') {
    add({ name: 'Gable', type: 'path', pts: [[x - 2, -h + 1], [x + w / 2, -h - w * 0.42], [x1 + 2, -h + 1]], sharp: [0, 1, 2], ramp: rr, tone: tone - 0.1, shade: 0.45, rim: 0.4, texture: 'tiles', seed: r.int(1, 99) });
    top = -h - w * 0.42;
  }
  if (roof === 'flat' || roof === 'antenna' || roof === 'tank' || roof === 'step') {
    const sy = roof === 'step' ? top : -h - 2.2;
    const sx0 = roof === 'step' ? x + w * 0.16 : x - 0.8;
    const sx1 = roof === 'step' ? x1 - w * 0.16 : x1 + 0.8;
    L.snow.push({ name: 'Snow on the roof', type: 'path', pts: [[sx0, sy + 0.4], [sx0 + 0.6, sy - 1.8], [(sx0 + sx1) / 2, sy - 2.6], [sx1 - 0.6, sy - 1.8], [sx1, sy + 0.4]], sharp: [0, 4], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
  } else if (roof === 'peak') {
    L.snow.push({ name: 'Snow on the roof', type: 'path', pts: [[x - 2, -h + 1], [x + w / 2, -h - w * 0.42 - 1.6], [x1 + 2, -h + 1], [x1 - 2, -h - 1.4], [x + w / 2, -h - w * 0.42 + 2.2], [x + 2, -h - 1.4]], sharp: [0, 1, 2], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
  } else if (roof === 'dome') {
    L.snow.push({ name: 'Snow on the dome', type: 'path', pts: [...arc(x + w / 2, -h + 0.5, w * 0.39, w * 0.37, 200, 340, 8), ...arc(x + w / 2, -h + 2.6, w * 0.3, w * 0.28, 330, 210, 6)], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
  }
  // windows
  const lit2 = { night: 0.55, dusk: 0.18, ...lit };
  if (win === 'grid') {
    const pw = detail >= 1 ? 5.2 : 3.6;
    const ph = detail >= 1 ? 7 : 5;
    const cols = max(1, Math.floor((w - 5) / (pw * 1.9)));
    const rows = max(1, Math.floor((h - 10) / (ph * 1.75)));
    const gx = (w - cols * pw) / (cols + 1);
    for (let j = 0; j < rows; j++) {
      const y = -h + 6 + j * ph * 1.75;
      if (y > -6) break;
      for (let i = 0; i < cols; i++) {
        const wx = x + gx + i * (pw + gx);
        add({ name: 'Window', type: 'path', pts: rrect(wx, y, wx + pw, y + ph, 0.8), soft: false, ramp: winRamp, tone: winTone, shade: 0.3, rim: 0.2, gloss: 0.2 });
        if (detail >= 1) add({ name: 'Sill', type: 'line', pts: [[wx - 0.6, y + ph + 0.6], [wx + pw + 0.6, y + ph + 0.6]], ramp, tone: tone - 0.4, w: 1 });
        litWindow(L, r, wx + pw / 2, y + ph / 2, pw * 1.5, lit2);
      }
    }
  } else if (win === 'columns') {
    const cols = max(1, Math.floor(w / 7.5));
    const cw = 3.2;
    const gx = (w - cols * cw) / (cols + 1);
    for (let i = 0; i < cols; i++) {
      const wx = x + gx + i * (cw + gx);
      add({ name: 'Window column', type: 'path', pts: rrect(wx, -h + 5, wx + cw, -4, 0.6), soft: false, ramp: winRamp, tone: winTone, shade: 0.25, rim: 0.15, texture: 'stripes', seed: r.int(1, 99) });
      for (let y = -h + 9; y < -8; y += 8) litWindow(L, r, wx + cw / 2, y, 4, { night: lit2.night * 0.5, dusk: lit2.dusk * 0.5, k: 0.5 });
    }
  } else if (win === 'bands') {
    for (let y = -h + 6; y < -8; y += 9) {
      add({ name: 'Window band', type: 'path', pts: rrect(x + 2.4, y, x1 - 2.4, y + 4.4, 0.8), soft: false, ramp: winRamp, tone: winTone, shade: 0.25, rim: 0.2, gloss: 0.25 });
      for (let k = 0; k < Math.floor(w / 14); k++) litWindow(L, r, x + 6 + k * 14 + r.range(0, 6), y + 2.2, 5.6, { night: lit2.night * 0.7, dusk: lit2.dusk * 0.5, k: 0.5 });
    }
  }
  if (sign) {
    const sx = x + w * 0.5;
    const sy = -h + h * 0.3;
    add({ name: 'Neon sign', type: 'path', pts: rrect(sx - 2.4, sy - 9, sx + 2.4, sy + 9, 1.2), soft: false, ramp: sign, tone: 0.5, shade: 0.2, rim: 0.4 });
    L.lamps.push({ x: sx, y: sy, r: 10, c: r.pick(['#ff8ad8', '#8af0ff', '#fff06a']), k: 0.65, when: 'dusk' });
  }
  return top;
}

// A skyline strip: towers of mixed heights, widths and crowns. `kind` far (simple, no windows: floors only), mid
// (window columns and grids, crowns), near (detailed windows with sills).
export function skyline(seed, { w = 640, n = 9, hMin = 60, hMax = 150, wMin = 24, wMax = 52, gap = [-6, 4], ramps = ['stone'], tones = [0.9, 1.3], kind = 'mid', winRamp = 'sky', roofs = ['flat', 'step', 'antenna', 'spire', 'tank', 'dome'], signs = null, litK = 0.55, ground = null, wobble = 0, roofRamps = null }) {
  const r = seeded(seed);
  const L = layerOf();
  const spots = spread(r, w, n, wMin, wMax, gap[0], gap[1]);
  // (taller ones in the middle of their run look grander: heights from a gentle wave plus a jitter)
  for (const [i, s] of spots.entries()) {
    const h = lerp(hMin, hMax, 0.5 + 0.5 * sin(i * 2.4 + r.range(0, 6))) * r.range(0.8, 1.05);
    const ramp = r.pick(ramps);
    const tone = r.range(tones[0], tones[1]);
    const win = kind === 'far' ? (r.chance(0.6) ? 'columns' : 'none') : kind === 'mid' ? r.pick(['columns', 'grid', 'bands', 'grid']) : 'grid';
    tower(L, r, { x: s.x, w: s.w, h, ramp, tone, win, winRamp, winTone: kind === 'far' ? 0.8 : 1.15, roof: r.pick(roofs), roofRamp: roofRamps ? r.pick(roofRamps) : undefined, detail: kind === 'near' ? 1 : 0, texture: kind === 'far' ? undefined : r.chance(0.35) ? 'blocks' : undefined, lit: { k: litK }, sign: signs && r.chance(0.35) ? r.pick(signs) : null, shade: kind === 'far' ? 0.2 : 0.35, rim: kind === 'far' ? 0.15 : 0.3, wobble });
  }
  if (ground) L.add({ name: 'Ground', type: 'path', pts: rrect(0, -3, w, DEEP, 0), soft: false, ramp: ground, tone: 1.3, shade: 0.2, rim: 0.2 });
  return L;
}

// A row of town houses (brownstones, terraces): stoops, bay windows, cornices, chimneys or gables, shop signs at the
// bottom of some, plus a tree or two in front (leaf ramp: seasons swap it).
export function rowHouses(seed, { w = 640, n = 6, hMin = 70, hMax = 100, ramps = ['peach'], trim = 'cream', winRamp = 'sky', roofRamp = 'slate', leaf = 'leaf', wood = 'bark', trees = 2, awnings = [], doorRamps = ['coral'] }) {
  const r = seeded(seed);
  const L = layerOf();
  const add = L.add;
  const spots = spread(r, w, n, 70, 110, 0, 0.1);
  for (const s of spots) {
    const h = r.range(hMin, hMax);
    const ramp = r.pick(ramps);
    const x = s.x;
    const x1 = s.x + s.w;
    const gable = r.chance(0.35);
    add({ name: 'House', type: 'path', pts: rrect(x, -h, x1, DEEP, 0.8), soft: false, ramp, tone: r.range(0.85, 1.15), shade: 0.4, rim: 0.3, texture: r.chance(0.7) ? 'bricks' : 'speckle', seed: r.int(1, 99) });
    if (gable) {
      add({ name: 'Gable', type: 'path', pts: [[x - 1.6, -h + 0.5], [x + s.w * 0.5, -h - s.w * 0.36], [x1 + 1.6, -h + 0.5]], sharp: [0, 1, 2], ramp: roofRamp, tone: 1, shade: 0.45, rim: 0.4, texture: 'tiles', seed: r.int(1, 99) });
      L.snow.push({ name: 'Snow on the gable', type: 'path', pts: [[x - 1.6, -h + 0.5], [x + s.w * 0.5, -h - s.w * 0.36 - 1.8], [x1 + 1.6, -h + 0.5], [x1 - 1.6, -h - 1.4], [x + s.w * 0.5, -h - s.w * 0.36 + 2.4], [x + 1.6, -h - 1.4]], sharp: [0, 1, 2], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
    } else {
      add({ name: 'Cornice', type: 'path', pts: rrect(x - 1.4, -h - 4, x1 + 1.4, -h + 1, 0.8), soft: false, ramp: trim, tone: 0.5, shade: 0.4, rim: 0.5 });
      const cx = x + s.w * r.range(0.2, 0.8);
      add({ name: 'Chimney', type: 'path', pts: rrect(cx - 3, -h - 13, cx + 3, -h - 3, 0.6), soft: false, ramp, tone: 1.1, shade: 0.4, rim: 0.3, texture: 'bricks', seed: r.int(1, 99) });
      L.snow.push({ name: 'Snow on the roof', type: 'path', pts: [[x - 1.4, -h - 3.6], [x, -h - 6], [(x + x1) / 2, -h - 6.8], [x1, -h - 6], [x1 + 1.4, -h - 3.6]], sharp: [0, 4], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
    }
    // windows: rows of tall sash windows; the ground floor a door with a stoop, or a shop
    const floors = max(2, Math.floor((h - 26) / 20));
    const cols = s.w > 90 ? 3 : 2;
    const pw = 8;
    const ph = 12;
    const gx = (s.w - cols * pw) / (cols + 1);
    for (let j = 0; j < floors; j++) {
      const y = -h + 8 + j * 20;
      for (let i = 0; i < cols; i++) {
        const wx = x + gx + i * (pw + gx);
        add({ name: 'Window', type: 'path', pts: j === 0 && r.chance(0.3) ? archPts(wx, y, wx + pw, y + ph, 6) : rrect(wx, y, wx + pw, y + ph, 0.8), soft: false, ramp: winRamp, tone: 1.15, shade: 0.3, rim: 0.2, gloss: 0.2 });
        add({ name: 'Sill', type: 'path', pts: rrect(wx - 1.4, y + ph, wx + pw + 1.4, y + ph + 2, 0.4), soft: false, ramp: trim, tone: 0.45, shade: 0.3, rim: 0.4 });
        litWindow(L, r, wx + pw / 2, y + ph / 2, 9, { night: 0.6, dusk: 0.25, k: 0.6 });
      }
    }
    const shop = awnings.length && r.chance(0.5);
    if (shop) {
      const aw = r.pick(awnings);
      add({ name: 'Shop window', type: 'path', pts: rrect(x + 6, -26, x1 - 20, -4, 1), soft: false, ramp: winRamp, tone: 0.9, shade: 0.3, rim: 0.2, gloss: 0.3 });
      add({ name: 'Awning', type: 'path', pts: [[x + 4, -32], [x1 - 18, -32], [x1 - 16, -26], [x + 2, -26]], soft: false, ramp: aw, tone: 0.6, shade: 0.4, rim: 0.4, texture: 'folds', seed: r.int(1, 99) });
      L.lamps.push({ x: (x + x1 - 14) / 2, y: -15, r: 16, c: '#ffe6b0', k: 0.6, when: 'dusk' });
    }
    const dx = x1 - 15;
    add({ name: 'Door', type: 'path', pts: archPts(dx, -30, dx + 9, -4, 6), soft: false, ramp: r.pick(doorRamps), tone: 0.9, shade: 0.4, rim: 0.3 });
    add({ name: 'Stoop', type: 'path', pts: rrect(dx - 3, -4.6, dx + 12, 0, 0.6), soft: false, ramp: trim, tone: 0.8, shade: 0.4, rim: 0.4, texture: 'blocks', seed: r.int(1, 99) });
    L.lamps.push({ x: dx + 4.5, y: -33, r: 7, c: '#ffd890', k: 0.55, when: 'dusk' });
  }
  add({ name: 'Pavement', type: 'path', pts: rrect(0, -1, w, DEEP, 0), soft: false, ramp: 'stone', tone: 1, shade: 0.2, rim: 0.3, texture: 'blocks', seed: r.int(1, 99) });
  for (let i = 0; i < trees; i++) {
    const tx = ((i + r.range(0.2, 0.8)) / trees) * w;
    const th = r.range(46, 62);
    add({ name: 'Trunk', type: 'path', pts: [[tx - 1.6, 0], [tx - 1, -th * 0.55], [tx + 1, -th * 0.55], [tx + 1.6, 0]], soft: false, ramp: wood, tone: 1, shade: 0.4, rim: 0.3 });
    add({ name: 'Tree', type: 'path', pts: lumpPts(r, tx, -th * 0.68, th * 0.3, th * 0.26, 0.1, 14), ramp: leaf, tone: 0.95, shade: 0.5, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
  }
  return L;
}

// Street level: a sidewalk and kerb, simple shop fronts with awnings and lit windows, street lamps, trees in grates,
// a bus stop, and a parked car or two (the near layer behind the play).
export function streetLevel(seed, { w = 640, ramps = ['peach'], trim = 'cream', winRamp = 'sky', metal = 'iron', leaf = 'leaf', wood = 'bark', awnings = ['coral'], lamps = 3, trees = 3, cars = ['coral'], road = 'slate', h = 60 }) {
  const r = seeded(seed);
  const L = layerOf();
  const add = L.add;
  const spots = spread(r, w, 5, 90, 140, 0, 0.1);
  for (const s of spots) {
    const x = s.x;
    const x1 = s.x + s.w;
    const hh = h + r.range(-8, 20);
    add({ name: 'Shop', type: 'path', pts: rrect(x, -hh, x1, DEEP, 0.8), soft: false, ramp: r.pick(ramps), tone: r.range(0.85, 1.1), shade: 0.4, rim: 0.3, texture: r.chance(0.5) ? 'bricks' : 'speckle', seed: r.int(1, 99) });
    add({ name: 'Fascia', type: 'path', pts: rrect(x + 4, -hh + 6, x1 - 4, -hh + 15, 1.2), soft: false, ramp: r.pick(awnings), tone: 0.9, shade: 0.4, rim: 0.4 });
    add({ name: 'Shop window', type: 'path', pts: rrect(x + 6, -hh + 26, x1 - 26, -6, 1), soft: false, ramp: winRamp, tone: 0.85, shade: 0.3, rim: 0.2, gloss: 0.35 });
    add({ name: 'Awning', type: 'path', pts: [[x + 3, -hh + 17], [x1 - 22, -hh + 17], [x1 - 19, -hh + 26], [x, -hh + 26]], soft: false, ramp: r.pick(awnings), tone: 0.55, shade: 0.45, rim: 0.4, texture: 'folds', seed: r.int(1, 99) });
    add({ name: 'Door', type: 'path', pts: rrect(x1 - 20, -hh + 22, x1 - 8, -1, 1), soft: false, ramp: wood, tone: 0.9, shade: 0.45, rim: 0.3 });
    L.lamps.push({ x: (x + x1 - 20) / 2, y: (-hh + 20) / 2 - 4, r: 20, c: '#ffe6b0', k: 0.6, when: 'dusk' });
    L.lamps.push({ x: x1 - 14, y: -hh + 36, r: 9, c: '#ffd890', k: 0.45, when: 'night' });
    L.snow.push({ name: 'Snow on the awning', type: 'path', pts: [[x + 3, -hh + 17.4], [x + 6, -hh + 15], [(x + x1 - 22) / 2, -hh + 14.4], [x1 - 25, -hh + 15], [x1 - 22, -hh + 17.4]], sharp: [0, 4], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
  }
  add({ name: 'Sidewalk', type: 'path', pts: rrect(0, -1.5, w, 8, 0), soft: false, ramp: 'stone', tone: 0.8, shade: 0.2, rim: 0.4, texture: 'blocks', seed: r.int(1, 99) });
  add({ name: 'Road', type: 'path', pts: rrect(0, 8, w, DEEP, 0), soft: false, ramp: road, tone: 1.6, shade: 0.2, rim: 0.2, texture: 'speckle', seed: r.int(1, 99) });
  for (let i = 0; i < trees; i++) {
    const tx = ((i + r.range(0.3, 0.7)) / trees) * w;
    const th = r.range(50, 64);
    add({ name: 'Trunk', type: 'path', pts: [[tx - 1.8, 0], [tx - 1.1, -th * 0.55], [tx + 1.1, -th * 0.55], [tx + 1.8, 0]], soft: false, ramp: wood, tone: 1, shade: 0.4, rim: 0.3 });
    add({ name: 'Tree', type: 'path', pts: lumpPts(r, tx, -th * 0.7, th * 0.32, th * 0.27, 0.1, 14), ramp: leaf, tone: 0.9, shade: 0.5, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
  }
  for (let i = 0; i < lamps; i++) {
    const lx = ((i + 0.5) / lamps) * w + r.range(-20, 20);
    add({ name: 'Lamp post', type: 'path', pts: rrect(lx - 1, -58, lx + 1, 0, 0.5), soft: false, ramp: metal, tone: 1, shade: 0.4, rim: 0.3 });
    add({ name: 'Lamp', type: 'path', pts: [[lx - 4, -58], [lx - 2.6, -63], [lx + 2.6, -63], [lx + 4, -58]], soft: false, ramp: 'butter', tone: 0.5, shade: 0.3, rim: 0.3 });
    L.lamps.push({ x: lx, y: -59, r: 22, c: '#ffe2a0', k: 0.7, when: 'dusk' });
  }
  for (const c of cars) {
    const cx = r.range(30, w - 60);
    add({ name: 'Parked car', type: 'path', pts: [[cx - 22, 7], [cx - 23, -1], [cx - 18, -7], [cx - 9, -12], [cx + 7, -12], [cx + 13, -6], [cx + 22, -4], [cx + 23, 7]], sharp: [0, 7], ramp: c, tone: 0.8, shade: 0.45, rim: 0.45, gloss: 0.3 });
    add({ name: 'Car window', type: 'path', pts: [[cx - 15, -5.4], [cx - 8.6, -10], [cx + 6, -10], [cx + 10.6, -5.4]], soft: false, ramp: winRamp, tone: 0.7, shade: 0.3, gloss: 0.4 });
    for (const wx of [cx - 13, cx + 13]) add({ name: 'Wheel', type: 'ellipse', e: { cx: wx, cy: 7, rx: 4.4, ry: 4.4 }, ramp: 'iron', tone: 1.5, shade: 0.4 });
    L.snow.push({ name: 'Snow on the car', type: 'path', pts: [[cx - 10, -11.6], [cx - 6, -14.4], [cx + 4, -14.4], [cx + 8, -11.6]], sharp: [0, 3], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
  }
  return L;
}

// Rooftops close up (for the rooftop and apartment sets): flat roofs at different heights with parapets, water
// tanks, AC boxes with fans, vents, skylights, aerials, a neon sign or two, string lights between them.
export function roofRow(seed, { w = 640, n = 5, hMin = 30, hMax = 70, ramps = ['slate'], trim = 'stone', neon = [], tank = 'oak', metal = 'iron', winRamp = 'sky', lightsBetween = true }) {
  const r = seeded(seed);
  const L = layerOf();
  const add = L.add;
  const spots = spread(r, w, n, 100, 150, -4, 6);
  const tops = [];
  for (const s of spots) {
    const h = r.range(hMin, hMax);
    const x = s.x;
    const x1 = s.x + s.w;
    const ramp = r.pick(ramps);
    add({ name: 'Roof block', type: 'path', pts: rrect(x, -h, x1, DEEP, 0.8), soft: false, ramp, tone: r.range(0.9, 1.2), shade: 0.4, rim: 0.3, texture: r.chance(0.5) ? 'bricks' : 'blocks', seed: r.int(1, 99) });
    add({ name: 'Parapet', type: 'path', pts: rrect(x - 1, -h - 5, x1 + 1, -h + 1, 0.8), soft: false, ramp: trim, tone: 0.7, shade: 0.35, rim: 0.5, texture: 'blocks', seed: r.int(1, 99) });
    L.snow.push({ name: 'Snow on the parapet', type: 'path', pts: [[x - 1, -h - 4.6], [x, -h - 7], [(x + x1) / 2, -h - 7.8], [x1, -h - 7], [x1 + 1, -h - 4.6]], sharp: [0, 4], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
    tops.push([x, x1, -h - 5]);
    const things = r.int(2, 3);
    for (let k = 0; k < things; k++) {
      const tx = lerp(x + 12, x1 - 12, (k + r.range(0.2, 0.8)) / things);
      const kind = r.pick(['ac', 'vent', 'tank', 'hut', 'skylight', 'aerial']);
      const y = -h - 5;
      if (kind === 'ac') {
        add({ name: 'AC unit', type: 'path', pts: rrect(tx - 8, y - 10, tx + 8, y, 1.2), soft: false, ramp: 'slate', tone: 0.6, shade: 0.4, rim: 0.4 });
        add({ name: 'Fan', type: 'ellipse', e: { cx: tx - 2, cy: y - 5, rx: 3.6, ry: 3.6 }, ramp: metal, tone: 1.4, shade: 0.3 });
      } else if (kind === 'vent') {
        add({ name: 'Vent', type: 'path', pts: [[tx - 2.4, y], [tx - 2.4, y - 10], [tx - 4.4, y - 12], [tx + 4.4, y - 12], [tx + 2.4, y - 10], [tx + 2.4, y]], soft: false, ramp: 'slate', tone: 0.8, shade: 0.4, rim: 0.4 });
      } else if (kind === 'tank') {
        add({ name: 'Tank legs', type: 'path', pts: [[tx - 6, y], [tx - 5, y - 12], [tx + 5, y - 12], [tx + 6, y], [tx + 4, y], [tx, y - 9], [tx - 4, y]], soft: false, ramp: metal, tone: 1.2, shade: 0.3 });
        add({ name: 'Water tank', type: 'path', pts: rrect(tx - 7, y - 26, tx + 7, y - 11.6, 1), soft: false, ramp: tank, tone: 0.9, shade: 0.4, rim: 0.35, texture: 'grain', seed: r.int(1, 99) });
        add({ name: 'Tank roof', type: 'path', pts: [[tx - 9, y - 25.6], [tx, y - 33], [tx + 9, y - 25.6]], sharp: [0, 1, 2], ramp: ramp, tone: 0.8, shade: 0.4, rim: 0.4 });
        L.snow.push({ name: 'Snow on the tank', type: 'path', pts: [[tx - 9.4, y - 25.4], [tx, y - 34.4], [tx + 9.4, y - 25.4], [tx, y - 30]], sharp: [0, 2], ramp: 'snowcap', tone: 0.1, shade: 0.3, rim: 0.5 });
      } else if (kind === 'hut') {
        add({ name: 'Stair hut', type: 'path', pts: rrect(tx - 10, y - 20, tx + 10, y, 1), soft: false, ramp, tone: 0.9, shade: 0.4, rim: 0.3, texture: 'bricks', seed: r.int(1, 99) });
        add({ name: 'Hut door', type: 'path', pts: rrect(tx - 3.6, y - 13, tx + 3.6, y, 0.6), soft: false, ramp: 'slate', tone: 1, shade: 0.4 });
        add({ name: 'Hut lamp', type: 'ellipse', e: { cx: tx, cy: y - 15.4, rx: 1.4, ry: 1.4 }, ramp: 'butter', tone: 0.4 });
        L.lamps.push({ x: tx, y: y - 15.4, r: 12, c: '#ffd890', k: 0.65, when: 'dusk' });
      } else if (kind === 'skylight') {
        add({ name: 'Skylight', type: 'path', pts: [[tx - 9, y], [tx - 6, y - 6], [tx + 6, y - 6], [tx + 9, y]], soft: false, ramp: winRamp, tone: 0.8, shade: 0.3, gloss: 0.4, rim: 0.3 });
        L.lamps.push({ x: tx, y: y - 3, r: 10, c: '#ffe6b0', k: 0.5, when: 'night' });
      } else {
        add({ name: 'Aerial', type: 'line', pts: [[tx, y], [tx, y - 30]], ramp: metal, tone: 1, w: 1.1 });
        for (const yy of [-26, -20, -14]) add({ name: 'Aerial bar', type: 'line', pts: [[tx - 6, y + yy + 1], [tx, y + yy], [tx + 6, y + yy + 1]], ramp: metal, tone: 1, w: 0.9 });
      }
    }
    if (neon.length && r.chance(0.6)) {
      const nx = x + s.w * r.range(0.3, 0.7);
      const c = r.pick(neon);
      add({ name: 'Neon sign back', type: 'path', pts: rrect(nx - 14, -h - 26, nx + 14, -h - 10, 2), soft: false, ramp: 'night', tone: 2.4, shade: 0.2, rim: 0.2 });
      add({ name: 'Neon tube', type: 'line', pts: [[nx - 9, -h - 18], [nx - 4, -h - 22], [nx + 1, -h - 15], [nx + 6, -h - 22], [nx + 9, -h - 18]], ramp: c, tone: 0.3, w: 1.6 });
      add({ name: 'Sign legs', type: 'line', pts: [[nx - 10, -h - 10], [nx - 10, -h - 5], [nx + 10, -h - 5], [nx + 10, -h - 10]], ramp: metal, tone: 1.2, w: 1 });
      L.lamps.push({ x: nx, y: -h - 18, r: 22, c: r.pick(['#ff8ad8', '#8af0ff', '#ffe86a']), k: 0.75, when: 'dusk' });
    }
    // a window or two in the block's face
    for (let k = 0; k < 2; k++) {
      const wx = lerp(x + 10, x1 - 18, r());
      const wy = -h + 10 + r.range(0, max(0, h - 30));
      add({ name: 'Window', type: 'path', pts: rrect(wx, wy, wx + 8, wy + 11, 0.8), soft: false, ramp: winRamp, tone: 1.1, shade: 0.3, rim: 0.2, gloss: 0.2 });
      litWindow(L, r, wx + 4, wy + 5.5, 10, { night: 0.7, dusk: 0.3, k: 0.6 });
    }
  }
  if (lightsBetween) {
    for (let i = 0; i < tops.length; i++) {
      const a = tops[i];
      const b = tops[(i + 1) % tops.length];
      const ax = a[1] - 6;
      const bx = i + 1 === tops.length ? b[0] + w + 6 : b[0] + 6;
      if (bx - ax > 120) continue;
      const pts = Array.from({ length: 9 }, (_, k) => {
        const t = k / 8;
        return [lerp(ax, bx, t), lerp(a[2] - 8, b[2] - 8, t) + sin(PI * t) * 10];
      });
      add({ name: 'Light string', type: 'line', pts, ramp: metal, tone: 1.4, w: 0.6 });
      for (let k = 1; k < 8; k += 2) {
        add({ name: 'Bulb', type: 'ellipse', e: { cx: pts[k][0], cy: pts[k][1] + 1.4, rx: 1.3, ry: 1.5 }, ramp: 'butter', tone: 0.3 });
        L.lamps.push({ x: pts[k][0], y: pts[k][1] + 1.4, r: 6, c: '#fff0b8', k: 0.75, when: 'dusk' });
      }
    }
  }
  return L;
}

// A park strip (for the plazas and the suburbs): rolling lawn, round trees (seasons swap their ramp), a path, hedges.
export function parkRow(seed, { w = 640, leaf = 'leaf', leaf2 = 'leaf', grass = 'leaf', wood = 'bark', trees = 6, hedge = true, base = 8 }) {
  const r = seeded(seed);
  const L = layerOf();
  const add = L.add;
  const pts = [[0, DEEP]];
  for (let x = 0; x <= w; x += 16) pts.push([x, -base - 3 * sin((x / w) * PI * 4) - 2 * sin((x / w) * PI * 2 + 1)]);
  pts.push([w, DEEP]);
  for (let i = 0; i < trees; i++) {
    const tx = ((i + r.range(0.2, 0.8)) / trees) * w;
    const th = r.range(40, 66);
    add({ name: 'Trunk', type: 'path', pts: [[tx - 1.8, -base + 4], [tx - 1.1, -base - th * 0.5], [tx + 1.1, -base - th * 0.5], [tx + 1.8, -base + 4]], soft: false, ramp: wood, tone: 1, shade: 0.4, rim: 0.3 });
    add({ name: 'Tree', type: 'path', pts: lumpPts(r, tx, -base - th * 0.66, th * r.range(0.28, 0.36), th * 0.28, 0.1, 14), ramp: r.chance(0.5) ? leaf : leaf2, tone: r.range(0.8, 1.05), shade: 0.5, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
  }
  add({ name: 'Lawn', type: 'path', pts, sharp: [0, pts.length - 1], ramp: grass, tone: 0.9, shade: 0.3, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
  if (hedge) for (let i = 0; i < 4; i++) {
    const hx = ((i + r.range(0.1, 0.6)) / 4) * w;
    add({ name: 'Hedge', type: 'path', pts: lumpPts(r, hx, -base + 2, r.range(18, 30), 7, 0.12, 12, -base + 6), ramp: leaf2, tone: 1, shade: 0.45, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
  }
  return L;
}

// Clouds (soft puffs, the bottom flat but not cut: a gentle curve).
export function clouds(seed, { w = 640, n = 4, y = -120, size = 1, ramp = 'cream', alpha = 0.95, tone = 0.15 }) {
  const r = seeded(seed);
  const L = layerOf();
  for (let i = 0; i < n; i++) {
    const cx = ((i + r.range(0.1, 0.9)) / n) * w;
    const cy = y + r.range(-30, 30);
    const k = size * r.range(0.7, 1.2);
    const bumps = [[-22, 2, 12], [-8, -6, 15], [8, -8, 13], [22, 0, 11]].map(([dx, dy, rr]) => [cx + dx * k, cy + dy * k, rr * k]);
    const pts = [];
    pts.push([cx - 34 * k, cy + 8 * k]);
    for (const [bx, by, br] of bumps) for (const a of [200, 250, 300]) pts.push([bx + cos((a * PI) / 180) * br, by + sin((a * PI) / 180) * br]);
    pts.push([cx + 34 * k, cy + 8 * k]);
    pts.push([cx, cy + 11 * k]);
    L.add({ name: 'Cloud', type: 'path', pts, ramp, tone, shade: 0.3, rim: 0.5, alpha });
  }
  return L;
}

// The dark framing in front of the play (it scrolls faster): lamp posts, a traffic light, hedges, railings and
// overhead wires, as silhouettes standing up from the bottom edge (y 0 = the bottom of the view).
export function frame(seed, { w = 640, kind = 'street', ramp = 'night', leaf = 'night' }) {
  const r = seeded(seed);
  const L = layerOf();
  const add = L.add;
  if (kind === 'street' || kind === 'rooftop') {
    const lx = r.range(30, 60);
    add({ name: 'Lamp post', type: 'path', pts: rrect(lx - 3.4, -300, lx + 3.4, 0, 1.4), soft: false, ramp, tone: 1.6, shade: 0.3, rim: 0.2 });
    add({ name: 'Lamp arm', type: 'path', pts: [[lx, -300], [lx + 2, -306], [lx + 24, -308], [lx + 30, -302], [lx + 24, -304], [lx + 2, -302]], soft: false, ramp, tone: 1.6, shade: 0.3 });
    add({ name: 'Post foot', type: 'path', pts: rrect(lx - 8, -12, lx + 8, 0, 1.4), soft: false, ramp, tone: 1.5, shade: 0.3 });
    const tx = w * r.range(0.55, 0.75);
    if (kind === 'street') {
      add({ name: 'Signal pole', type: 'path', pts: rrect(tx - 3, -200, tx + 3, 0, 1.4), soft: false, ramp, tone: 1.6, shade: 0.3 });
      add({ name: 'Signal', type: 'path', pts: rrect(tx - 9, -236, tx + 9, -198, 3.6), soft: false, ramp, tone: 1.5, shade: 0.3 });
    }
    for (const [x0, x1, y0] of [[0, w * 0.4, -12], [w * 0.5, w, -10]]) {
      const pts = [[x0, 0]];
      for (let x = x0; x <= x1; x += 10) pts.push([x, y0 - r.range(0, 8) - 6 * sin(((x - x0) / (x1 - x0)) * PI)]);
      pts.push([x1, 0]);
      add({ name: 'Hedge', type: 'path', pts, sharp: [0, pts.length - 1], ramp: leaf, tone: 1.5, shade: 0.3, texture: 'leaves', seed: r.int(1, 99) });
    }
    const wire = Array.from({ length: 17 }, (_, i) => [(i / 16) * w, -330 + sin((i / 16) * PI) * 26]);
    add({ name: 'Overhead wire', type: 'line', pts: wire, ramp, tone: 1.8, w: 1.6 });
  } else if (kind === 'railing') {
    add({ name: 'Rail', type: 'path', pts: rrect(0, -34, w, -29, 1), soft: false, ramp, tone: 1.6, shade: 0.3 });
    for (let x = 6; x < w; x += 22) add({ name: 'Baluster', type: 'path', pts: rrect(x - 1.6, -30, x + 1.6, 0, 0.6), soft: false, ramp, tone: 1.6, shade: 0.3 });
    for (const x of [w * 0.15, w * 0.72]) {
      add({ name: 'Pot', type: 'path', pts: [[x - 12, 0], [x - 14, -18], [x + 14, -18], [x + 12, 0]], soft: false, ramp, tone: 1.5, shade: 0.3 });
      add({ name: 'Plant', type: 'path', pts: lumpPts(r, x, -30, 18, 15, 0.14, 14, -16), ramp: leaf, tone: 1.4, shade: 0.3, texture: 'leaves', seed: r.int(1, 99) });
    }
  } else {
    for (const x of [r.range(10, 50), w - r.range(30, 70)]) {
      add({ name: 'Tree trunk', type: 'path', pts: rrect(x - 7, -260, x + 7, 0, 3), soft: false, ramp, tone: 1.6, shade: 0.3 });
      add({ name: 'Leaves', type: 'path', pts: lumpPts(r, x, -300, 70, 50, 0.14, 16), ramp: leaf, tone: 1.4, shade: 0.3, texture: 'leaves', seed: r.int(1, 99) });
    }
    const pts = [[0, 0]];
    for (let x = 0; x <= w; x += 12) pts.push([x, -14 - r.range(0, 10)]);
    pts.push([w, 0]);
    add({ name: 'Bushes', type: 'path', pts, sharp: [0, pts.length - 1], ramp: leaf, tone: 1.5, shade: 0.3, texture: 'leaves', seed: r.int(1, 99) });
  }
  return L;
}

// ---------- a set ----------
// The sky at each hour: { dawn: [top, middle, horizon], ... } with the sun and moon where they sit.
export function skies(c, { stars = 34 } = {}) {
  return {
    dawn: { stops: c.dawn, sun: { x: 0.18, y: 0.66, r: 20, c: '#ffd8b0' } },
    day: { stops: c.day, sun: { x: 0.76, y: 0.16, r: 22, c: '#fff6d8' } },
    golden: { stops: c.golden, sun: { x: 0.84, y: 0.5, r: 24, c: '#ffd08a' } },
    dusk: { stops: c.dusk, sun: { x: 0.5, y: 0.8, r: 22, c: '#ff9a7a' } },
    night: { stops: c.night, moon: { x: 0.78, y: 0.2, r: 13, c: '#f4f0ff' }, stars },
  };
}
// A background set from its layers (each a drawn layer and its settings): its lamps sorted into dusk and night,
// its winter look laying snow on the roofs (and swapping its trees), autumn and spring swapping the trees' colours.
export function bgSet({ id, name, theme, tags = [], w = 640, h = 360, sky, layers, fog = [], foreground = [], seasons = {}, snowRamp, leafSwap = {}, glows = [], dawnLamps = false }) {
  const out = [];
  const dusk = [];
  const night = [];
  const winterLayers = {};
  for (const l of layers) {
    const { L, ...rest } = l;
    out.push({ ...rest, shapes: L.shapes });
    for (const lp of L.lamps) {
      const lamp = { layer: l.id, x: lp.x, y: lp.y, r: lp.r, c: lp.c, k: lp.k };
      night.push(lamp);
      if (lp.when === 'dusk') dusk.push({ ...lamp, k: round(lp.k * 0.75 * 100) / 100 });
    }
    if (L.snow.length && snowRamp) winterLayers[l.id] = { add: L.snow.map((s, i) => ({ ...s, id: `snow${i + 1}`, ramp: snowRamp })) };
  }
  const fg = foreground.map(({ L, ...rest }) => ({ ...rest, shapes: L.shapes }));
  const S = { ...seasons };
  if (snowRamp) S.winter = { ...(S.winter ?? {}), swap: { ...(leafSwap.winter ?? {}), ...(S.winter?.swap ?? {}) }, layers: { ...winterLayers, ...(S.winter?.layers ?? {}) } };
  if (leafSwap.autumn) S.autumn = { ...(S.autumn ?? {}), swap: leafSwap.autumn };
  if (leafSwap.spring) S.spring = { ...(S.spring ?? {}), swap: leafSwap.spring };
  if (leafSwap.summer) S.summer = { ...(S.summer ?? {}), swap: leafSwap.summer };
  const lights = { dusk, night };
  if (dawnLamps) lights.dawn = dusk.slice(0, Math.ceil(dusk.length / 3));
  return { id, name, theme, tags, w, h, sky, layers: out, fog, foreground: fg, lights, seasons: S, glows };
}
