// The Towns and homes pack's backgrounds (docs/library.md, "A background set"): skies for every hour, layers far
// to near (far ones paler, simpler and slower; the most detail in the middle and near), soft fog between them, dark
// framing in front, the hour's light with the windows lighting up at dusk and night (lamps kept from where each
// layer's windows are), and season looks (autumn trees, snow on every roof in winter). Outdoors: rows of houses
// (side-on, gable-on and thatched roofs, chimneys, a clock tower far off), street bits (a cobbled lane, low walls,
// lamp posts, pots), farm fields and orchards; indoors (kitroombg.js): back walls with windows cut through to the
// sky. Every layer's shapes are in the studio's piece format (painted by the game's painter) and tile across its
// width `w` (the Library tool draws each tile three times, a tile apart, so a shape over either end comes round).
// The meadow's kit gives the hills, clouds and tree lines, so the countryside matches the greens pack's.
import { seeded, unionPts, lumpPts, leafPts, rrect, arcPts, ribbonOf, spine, lerp, scallops, sag, sagAt, heartPts } from './kit.js';
import { hills, clouds, treeline, grove, meadowBand, frame, bgSet, pwave } from '../meadow/kitbg.js';

export { hills, clouds, treeline, grove, meadowBand, frame, bgSet, pwave };
const { sin, cos, PI, max, min, round, abs } = Math;
const R1 = (v) => round(v * 10) / 10;
const P = (pts) => pts.map(([x, y]) => [R1(x), R1(y)]);

// A layer under way: its shapes, numbered.
export function layerBench() {
  const shapes = [];
  const add = (s) => {
    const o = { id: `s${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = P(o.pts);
    if (o.e) o.e = { cx: R1(o.e.cx), cy: R1(o.e.cy), rx: R1(o.e.rx), ry: R1(o.e.ry), ...(o.e.a ? { a: round(o.e.a) } : {}) };
    shapes.push(o);
    return o;
  };
  return { shapes, add };
}

// ---------- skies and light ----------
// The sky for every hour: { stops: [top, middle, horizon], sun or moon, stars }.
export function townSkies({ dawn, day, golden, dusk, night }, { sun = '#fff4d0', moon = '#f4f0ff', stars = 50 } = {}) {
  return {
    dawn: { stops: dawn, sun: { x: 0.2, y: 0.74, r: 26, c: '#ffd8b0' } },
    day: { stops: day, sun: { x: 0.76, y: 0.16, r: 22, c: sun } },
    golden: { stops: golden, sun: { x: 0.82, y: 0.58, r: 30, c: '#ffd890' } },
    dusk: { stops: dusk, sun: { x: 0.86, y: 0.84, r: 30, c: '#ffb890' } },
    night: { stops: night, moon: { x: 0.72, y: 0.18, r: 15, c: moon }, stars },
  };
}
export const TOWN_SKY = {
  dawn: ['#8f8fd0', '#f2b6c6', '#ffe2bc'],
  day: ['#7ec0f0', '#b8e0f8', '#fff4dc'],
  golden: ['#8aa6dc', '#f4c48e', '#ffe2a4'],
  dusk: ['#56489a', '#c47aa6', '#ffb88a'],
  night: ['#1c1e4e', '#34347a', '#5e5698'],
};
// The hour's light (a tint over the layers, a soft wash) with the windows lit: `spots` is [{ layer, x, y, r }] from
// the layers that have windows; a few glow at dawn, about half at dusk, all at night (seeded: the same ones always).
export function townLights(spots, { c = '#ffd890', seed = 5 } = {}) {
  const r = seeded(seed);
  const tag = spots.map((s) => ({ ...s, u: r() }));
  const lamps = (share, k, kr = 1) => tag.filter((s) => s.u < share).map(({ layer, x, y, r: rr }) => ({ layer, x: R1(x), y: R1(y), r: R1((rr ?? 12) * kr), c, k }));
  return {
    dawn: { tint: '#c8b0d8', a: 0.2, glow: '#ffc8a8', ga: 0.2, lamps: lamps(0.25, 0.3, 0.9) },
    day: { tint: '#ffffff', a: 0, glow: '#fff6dc', ga: 0.06 },
    golden: { tint: '#f0c890', a: 0.18, glow: '#ffd890', ga: 0.26, lamps: lamps(0.12, 0.25, 0.9) },
    dusk: { tint: '#9a80c0', a: 0.34, glow: '#ff9ab0', ga: 0.18, lamps: lamps(0.55, 0.42) },
    night: { tint: '#4a4a8a', a: 0.56, glow: '#8a9ae0', ga: 0.06, lamps: lamps(0.92, 0.62, 1.15) },
  };
}

// ---------- houses in a row ----------
// One house for a background layer at (cx, 0), `hw` wide, its wall `wh` tall: its roof (side, gable or thatch), a
// chimney, windows (their middles go into `wins`), a door, and at detail 2 frames, flower boxes and a step.
function bgHouse(add, r, cx, hw, wh, { wall, roof, kind, trim = 'cream', glass = 'sky', door = 'walnut', detail = 1, tone = 1, wins, layer, bloom = 'rose', leaf = 'leaf', brick }) {
  const x0 = cx - hw / 2;
  const x1 = cx + hw / 2;
  const rh = kind === 'gable' ? hw * 0.55 : kind === 'thatch' ? hw * 0.36 : hw * 0.38;
  const yE = -wh;
  // (the chimney first, so the roof hides its foot)
  if (r() < 0.8) {
    const chx = cx + (r() < 0.5 ? -1 : 1) * hw * r.range(0.16, 0.3);
    add({ name: 'Chimney', type: 'path', pts: rrect(chx - 3.4, yE - rh * 0.95, chx + 3.4, yE - rh * 0.3, 0.6), soft: false, ramp: brick ?? roof, tone: tone + 0.3, shade: 0.5, rim: 0.3, texture: detail ? 'bricks' : undefined, seed: r.int(1, 99) });
    add({ name: 'Chimney cap', type: 'path', pts: rrect(chx - 4.4, yE - rh * 0.95 - 2.2, chx + 4.4, yE - rh * 0.95 + 0.6, 0.6), soft: false, ramp: brick ?? roof, tone: tone, shade: 0.4, rim: 0.3 });
  }
  add({ name: 'Wall', type: 'path', pts: kind === 'gable' ? [[x0, 0], [x0, yE], [cx, yE - rh + 4], [x1, yE], [x1, 0]] : rrect(x0, yE, x1, 0, 0.6), sharp: kind === 'gable' ? [0, 1, 2, 3, 4] : undefined, soft: false, ramp: wall, tone, shade: 0.5, rim: 0.3, texture: brick && wall === brick ? 'bricks' : undefined, seed: r.int(1, 99) });
  // windows: rows and columns over the wall, the door's place kept clear at detail 1+
  const cols = hw > 48 ? 3 : 2;
  const rows = wh > 40 ? 2 : 1;
  const doorCol = detail ? r.int(0, cols - 1) : -1;
  const ww = min(10, hw / (cols + 1.6));
  const wwh = ww * 1.15;
  for (let row = 0; row < rows; row++) {
    for (let c = 0; c < cols; c++) {
      if (row === 0 && c === doorCol) continue;
      const wx = lerp(x0, x1, (c + 1) / (cols + 1));
      const wy = rows === 2 ? (row === 0 ? -wh * 0.28 : -wh * 0.72) : -wh * 0.5;
      if (detail >= 1) add({ name: 'Window frame', type: 'path', pts: rrect(wx - ww / 2 - 1.3, wy - wwh / 2 - 1.3, wx + ww / 2 + 1.3, wy + wwh / 2 + 1.3, 0.8), soft: false, ramp: trim, tone: 0.8, shade: 0.4, rim: 0.3 });
      const g = add({ name: 'Window', type: 'path', pts: rrect(wx - ww / 2, wy - wwh / 2, wx + ww / 2, wy + wwh / 2, 0.6), soft: false, ramp: glass, tone: detail ? 1.4 : 1.9, shade: 0.35, gloss: detail ? 0.3 : 0 });
      if (detail >= 1) add({ name: 'Glazing bar', type: 'path', pts: rrect(wx - 0.5, wy - wwh / 2, wx + 0.5, wy + wwh / 2, 0.2), soft: false, ramp: trim, tone: 0.9, shade: 0.2, clip: g.id });
      if (detail >= 2) {
        add({ name: 'Flower box', type: 'path', pts: rrect(wx - ww / 2 - 1.5, wy + wwh / 2 + 1, wx + ww / 2 + 1.5, wy + wwh / 2 + 4, 0.6), soft: false, ramp: door, tone: 1, shade: 0.4, rim: 0.3 });
        add({ name: 'Box flowers', type: 'path', pts: unionPts([{ x: wx - ww * 0.3, y: wy + wwh / 2 + 0.6, r: 2.2 }, { x: wx, y: wy + wwh / 2, r: 2.4 }, { x: wx + ww * 0.3, y: wy + wwh / 2 + 0.6, r: 2.2 }], 18, wy + wwh / 2 + 1.4), ramp: (c + row) % 2 ? bloom : leaf, tone: 0.9, shade: 0.4, rim: 0.3 });
      }
      wins.push({ layer, x: wx, y: wy, r: ww * 1.6 });
    }
  }
  if (detail >= 1) {
    const dx = lerp(x0, x1, (doorCol + 1) / (cols + 1));
    const dw = min(9, hw * 0.2);
    const dh = min(wh * 0.55, 17);
    add({ name: 'Door', type: 'path', pts: [[dx - dw / 2, 0], [dx - dw / 2, -dh + dw / 2], ...arcPts(dx, -dh + dw / 2, dw / 2, dw / 2, 180, 360, 6).slice(1, -1), [dx + dw / 2, -dh + dw / 2], [dx + dw / 2, 0]], soft: false, ramp: door, tone: tone + 0.1, shade: 0.4, rim: 0.3 });
    if (detail >= 2) add({ name: 'Step', type: 'path', pts: rrect(dx - dw / 2 - 2.5, -1.6, dx + dw / 2 + 2.5, 0.8, 0.6), soft: false, ramp: 'stone', tone: 0.9, shade: 0.3, rim: 0.3 });
  }
  // the roof, last, over the wall's top
  if (kind === 'gable') {
    add({ name: 'Roof', type: 'path', pts: [[x0 - 4, yE + 2], [cx - 1.5, yE - rh + 0.5], [cx + 1.5, yE - rh + 0.5], [x1 + 4, yE + 2], [x1 + 1, yE + 4.5], [cx, yE - rh + 6], [x0 - 1, yE + 4.5]], sharp: [0, 3, 4, 5, 6], soft: false, ramp: roof, tone, shade: 0.5, rim: 0.4, texture: detail ? 'tiles' : undefined, seed: r.int(1, 99) });
  } else if (kind === 'thatch') {
    add({ name: 'Thatch', type: 'path', pts: [[x0 - 5, yE + 3], [x0 - 1, yE - rh * 0.42], [x0 + hw * 0.26, yE - rh * 0.86], [cx, yE - rh * 0.94], [x1 - hw * 0.26, yE - rh * 0.86], [x1 + 1, yE - rh * 0.42], [x1 + 5, yE + 3], [cx, yE + 4.4]], ramp: roof, tone, shade: 0.55, rim: 0.4 });
    if (detail >= 1) add({ name: 'Ridge', type: 'path', pts: [[x0 + hw * 0.22, yE - rh * 0.8], [cx, yE - rh * 0.97], [x1 - hw * 0.22, yE - rh * 0.8], [x1 - hw * 0.24, yE - rh * 0.68], [cx, yE - rh * 0.8], [x0 + hw * 0.24, yE - rh * 0.68]], ramp: roof, tone: tone - 0.3, shade: 0.4, rim: 0.4 });
  } else {
    const ins = rh * 0.8;
    add({ name: 'Roof', type: 'path', pts: [[x0 - 4, yE + 2.5], [x0 - 4 + ins, yE - rh], [x1 + 4 - ins, yE - rh], [x1 + 4, yE + 2.5]], sharp: [0, 1, 2, 3], soft: false, ramp: roof, tone, shade: 0.5, rim: 0.4, texture: detail ? 'tiles' : undefined, seed: r.int(1, 99) });
    if (detail >= 1) add({ name: 'Eave', type: 'path', pts: rrect(x0 - 4.5, yE + 1, x1 + 4.5, yE + 3.4, 0.8), soft: false, ramp: trim, tone: 1, shade: 0.3, rim: 0.3 });
  }
}
// A round tree for a background layer: a trunk and a crown of puffs.
function bgTree(add, r, cx, h, { leaf, trunk = 'bark', tone = 1, detail = 1 }) {
  add({ name: 'Trunk', type: 'path', pts: [[cx - 2.4, 0], [cx - 1.6, -h * 0.45], [cx + 1.6, -h * 0.45], [cx + 2.4, 0]], sharp: [0, 3], ramp: trunk, tone: tone + 0.2, shade: 0.5, rim: 0.3 });
  const R0 = h * 0.32;
  const cs = [{ x: cx, y: -h + R0, r: R0 }, { x: cx - R0 * 0.7, y: -h + R0 * 1.6, r: R0 * 0.8 }, { x: cx + R0 * 0.7, y: -h + R0 * 1.55, r: R0 * 0.82 }];
  add({ name: 'Crown', type: 'path', pts: unionPts(cs, 30), ramp: leaf, tone, shade: 0.6, rim: 0.4, texture: detail ? 'leaves' : undefined, seed: r.int(1, 99) });
  if (detail >= 1) add({ name: 'Crown light', type: 'path', pts: lumpPts(r, cx - R0 * 0.35, -h + R0 * 0.85, R0 * 0.62, R0 * 0.5, 0.06, 10), ramp: leaf, tone: tone - 0.35, shade: 0.3, rim: 0.3, texture: 'leaves', seed: r.int(1, 99) });
}
// A row of houses across the tile on a baseline (y 0), trees between some, a ground band under them; a clock tower
// among them if asked. Returns { shapes, wins } (wins: the windows' middles, for the night's lamps).
export function houseRow(seed, { w = 640, n = 8, h = [30, 50], walls, roofs, kinds = ['side', 'gable', 'thatch'], trim = 'cream', glass = 'sky', doors = ['walnut'], detail = 1, trees = 0.25, leaf = 'leaf', trunk = 'bark', ground, groundTone = 1, tone = 1, tower = false, layer, bloom = 'rose', brick, thatch }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const wins = [];
  if (ground) add({ name: 'Ground', type: 'path', pts: [[0, -2], [w, -2], [w, 120], [0, 120]], soft: false, ramp: ground, tone: groundTone, shade: 0.25 });
  const slot = w / n;
  const towerAt = tower ? r.int(1, n - 2) : -1;
  for (let i = 0; i < n; i++) {
    const cx = (i + 0.5) * slot + r.range(-slot * 0.1, slot * 0.1);
    if (i === towerAt) {
      const th = h[1] * 1.9;
      const tw = slot * 0.36;
      add({ name: 'Tower', type: 'path', pts: rrect(cx - tw / 2, -th, cx + tw / 2, 0, 0.8), soft: false, ramp: walls[0], tone, shade: 0.5, rim: 0.3, texture: detail ? 'blocks' : undefined, seed: r.int(1, 99) });
      add({ name: 'Clock face', type: 'ellipse', e: { cx, cy: -th * 0.78, rx: tw * 0.32, ry: tw * 0.32 }, ramp: 'cream', tone: 0.3, shade: 0.3, rim: 0.3 });
      add({ name: 'Clock hands', type: 'line', pts: [[cx, -th * 0.78 - tw * 0.22], [cx, -th * 0.78], [cx + tw * 0.16, -th * 0.78 + tw * 0.06]], ramp: 'plum', tone: 2.6, w: 1 });
      add({ name: 'Tower roof', type: 'path', pts: [[cx - tw / 2 - 3, -th + 1], [cx, -th - tw * 1.3], [cx + tw / 2 + 3, -th + 1]], sharp: [0, 1, 2], soft: false, ramp: roofs[0], tone, shade: 0.5, rim: 0.4, texture: detail ? 'scales' : undefined, seed: r.int(1, 99) });
      add({ name: 'Finial', type: 'ellipse', e: { cx, cy: -th - tw * 1.3 - 1.5, rx: 1.6, ry: 1.6 }, ramp: 'brass', tone: 0.8, shade: 0.4, rim: 0.4 });
      wins.push({ layer, x: cx, y: -th * 0.45, r: tw * 0.9 });
      add({ name: 'Tower window', type: 'path', pts: rrect(cx - tw * 0.18, -th * 0.5, cx + tw * 0.18, -th * 0.38, 0.6), soft: false, ramp: glass, tone: 1.7, shade: 0.3 });
      continue;
    }
    if (r() < trees) {
      bgTree(add, r, cx, r.range(h[0] * 1.1, h[1] * 1.15), { leaf, trunk, tone, detail });
      continue;
    }
    const hw = slot * r.range(0.66, 0.88);
    const wh = r.range(h[0], h[1]);
    const kind = r.pick(kinds);
    const roof = kind === 'thatch' ? thatch ?? roofs[0] : roofs[i % roofs.length];
    const wall = walls[(i + r.int(0, 1)) % walls.length];
    bgHouse(add, r, cx, hw, wh, { wall, roof, kind, trim, glass, door: doors[i % doors.length], detail, tone, wins, layer, bloom, leaf, brick });
  }
  return { shapes, wins };
}

// ---------- the street ----------
// The near street: a cobbled lane (its far kerb and its stones), low walls and picket runs at its back edge, lamp
// posts (their lamps kept for the night), flower pots and a bench now and then. Returns { shapes, wins }.
export function streetBits(seed, { w = 640, cobble = 'stone', wall = 'stone', picket = 'cream', metal = 'iron', pot = 'peach', leaf = 'leaf', bloom = 'rose', bloom2 = 'butter', wood = 'walnut', lamps = 2, layer }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const wins = [];
  add({ name: 'Lane', type: 'path', pts: [[0, -4], [w, -4], [w, 120], [0, 120]], soft: false, ramp: cobble, tone: 1.1, shade: 0.3, texture: 'blocks', seed: r.int(1, 99) });
  add({ name: 'Kerb', type: 'path', pts: [[0, -6], [w, -6], [w, -2.6], [0, -2.6]], soft: false, ramp: cobble, tone: 0.7, shade: 0.3, rim: 0.4 });
  // runs along the back of the lane: a low wall, a picket fence, a hedge, in turn
  let x = r.range(0, 20);
  let k = 0;
  while (x < w - 30) {
    const len = r.range(70, 130);
    const kind = k % 3;
    if (kind === 0) add({ name: 'Low wall', type: 'path', pts: rrect(x, -18, min(w, x + len), -5, 1.6), soft: false, ramp: wall, tone: 1, shade: 0.5, rim: 0.4, texture: 'blocks', seed: r.int(1, 99) });
    else if (kind === 1) {
      const comb = [[x, -5]];
      for (let px = x + 3; px < x + len - 2; px += 6.5) comb.push([px - 2, -5], [px - 2, -17], [px, -20], [px + 2, -17], [px + 2, -5]);
      comb.push([x + len, -5], [x + len, -4], [x, -4]);
      add({ name: 'Pickets', type: 'path', pts: comb, soft: false, ramp: picket, tone: 0.9, shade: 0.4, rim: 0.3 });
      add({ name: 'Picket rail', type: 'path', pts: rrect(x, -14, x + len, -12, 0.4), soft: false, ramp: picket, tone: 1.3, shade: 0.3 });
    } else {
      const cs = [];
      for (let hx = x + 6; hx < x + len - 4; hx += 9) cs.push({ x: hx, y: -12 - r.range(0, 2), r: 8 });
      if (cs.length > 1) add({ name: 'Hedge', type: 'path', pts: unionPts(cs, max(24, cs.length * 6), -4), ramp: leaf, tone: 1, shade: 0.55, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
      for (let b = 0; b < cs.length; b += 2) add({ name: 'Hedge flower', type: 'ellipse', e: { cx: cs[b].x + 2, cy: cs[b].y - 3, rx: 2, ry: 2 }, ramp: b % 4 ? bloom2 : bloom, tone: 0.6, shade: 0.3 });
    }
    x += len + r.range(20, 50);
    k++;
  }
  // lamp posts and pots on the kerb
  for (let i = 0; i < lamps; i++) {
    const lx = ((i + 0.3 + r.range(0, 0.3)) / lamps) * w;
    add({ name: 'Lamp post', type: 'path', pts: rrect(lx - 1.4, -62, lx + 1.4, -5, 0.6), soft: false, ramp: metal, tone: 1, shade: 0.5, rim: 0.4 });
    add({ name: 'Lamp foot', type: 'path', pts: [[lx - 4.4, -4], [lx - 3, -9], [lx + 3, -9], [lx + 4.4, -4]], sharp: [0, 3], ramp: metal, tone: 1.1, shade: 0.4, rim: 0.3 });
    add({ name: 'Lantern', type: 'path', pts: [[lx - 4, -72], [lx + 4, -72], [lx + 3, -63], [lx - 3, -63]], sharp: [0, 1, 2, 3], ramp: 'butter', tone: 0.4, shade: 0.3, rim: 0.3, gloss: 0.4 });
    add({ name: 'Lantern roof', type: 'path', pts: [[lx - 5.4, -71.6], [lx, -77], [lx + 5.4, -71.6]], ramp: metal, tone: 1, shade: 0.4, rim: 0.4 });
    wins.push({ layer, x: lx, y: -67.5, r: 34 });
    const px = lx + r.pick([-1, 1]) * r.range(22, 40);
    add({ name: 'Pot', type: 'path', pts: [[px - 4.6, -4], [px - 5.6, -12], [px + 5.6, -12], [px + 4.6, -4]], sharp: [0, 3], ramp: pot, tone: 0.9, shade: 0.45, rim: 0.4 });
    add({ name: 'Pot flowers', type: 'path', pts: unionPts([{ x: px - 3.4, y: -13.4, r: 3.4 }, { x: px, y: -15.6, r: 3.8 }, { x: px + 3.4, y: -13.4, r: 3.4 }], 20, -11), ramp: i % 2 ? bloom : bloom2, tone: 0.8, shade: 0.4, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
  }
  // a bench
  const bx = r.range(w * 0.45, w * 0.6);
  add({ name: 'Bench', type: 'path', pts: [[bx - 16, -5], [bx - 16, -20], [bx + 16, -20], [bx + 16, -5], [bx + 13, -5], [bx + 13, -11], [bx - 13, -11], [bx - 13, -5]], sharp: [0, 1, 2, 3, 4, 5, 6, 7], soft: false, ramp: wood, tone: 1, shade: 0.4, rim: 0.3, texture: 'grain', seed: r.int(1, 99) });
  return { shapes, wins };
}

// ---------- framing in front ----------
// Bunting strung across the top of the view (dark in front of the play), a hanging basket at one end.
export function buntingFrame(seed, { w = 640, y = -330, dip = 26, ramps = ['rose'], hang = false }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const line = sag(0, y, w, y, dip, 24);
  add({ name: 'String', type: 'line', pts: line, ramp: ramps[0], tone: 2.4, w: 1.4 });
  const n = 16;
  for (let k = 0; k < n; k++) {
    const x = ((k + 0.5) / n) * w;
    const yy = sagAt(0, y, w, y, dip, x);
    add({ name: 'Flag', type: 'path', pts: [[x - 8, yy], [x, yy + 15], [x + 8, yy]], sharp: [0, 1, 2], ramp: ramps[k % ramps.length], tone: 1, shade: 0.3, rim: 0.2 });
  }
  if (hang) {
    const hx = r.range(w * 0.05, w * 0.12);
    add({ name: 'Basket chain', type: 'line', pts: [[hx, y - 20], [hx, y + 6]], ramp: ramps[0], tone: 2.6, w: 1.2 });
    add({ name: 'Hanging basket', type: 'path', pts: unionPts([{ x: hx - 9, y: y + 12, r: 9 }, { x: hx, y: y + 8, r: 11 }, { x: hx + 9, y: y + 12, r: 9 }, { x: hx - 3, y: y + 20, r: 7 }], 30), ramp: ramps[0], tone: 1.2, shade: 0.3, rim: 0.2 });
  }
  return shapes;
}
// Pots, a lamp post and a bench end rising at the bottom corners (dark in front of the play).
export function streetFrame(seed, { w = 640, ramp }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const x0 = r.range(14, 40);
  add({ name: 'Big pot', type: 'path', pts: [[x0 - 16, 10], [x0 - 20, -22], [x0 + 20, -22], [x0 + 16, 10]], sharp: [0, 3], ramp, tone: 3, shade: 0.3 });
  add({ name: 'Pot plant', type: 'path', pts: unionPts([{ x: x0 - 14, y: -30, r: 12 }, { x: x0, y: -40, r: 15 }, { x: x0 + 14, y: -30, r: 12 }, { x: x0 - 4, y: -56, r: 10 }], 34, -20), ramp, tone: 3.1, shade: 0.3 });
  const x1 = w - r.range(30, 60);
  add({ name: 'Lamp post', type: 'path', pts: rrect(x1 - 3, -246, x1 + 3, 10, 1), soft: false, ramp, tone: 3, shade: 0.3 });
  add({ name: 'Lamp arm', type: 'path', pts: ribbonOf(arcPts(x1 - 12, -246, 12, 12, 0, -180, 10), 3, 2.4), ramp, tone: 3, shade: 0.3 });
  add({ name: 'Lantern', type: 'path', pts: [[x1 - 32, -232], [x1 - 16, -232], [x1 - 18, -212], [x1 - 30, -212]], sharp: [0, 1, 2, 3], ramp, tone: 3, shade: 0.3 });
  add({ name: 'Lantern cap', type: 'path', pts: [[x1 - 34, -231], [x1 - 24, -242], [x1 - 14, -231]], sharp: [0, 1, 2], ramp, tone: 3, shade: 0.3 });
  add({ name: 'Bollard', type: 'path', pts: [[x1 - 50, 10], [x1 - 50, -24], [x1 - 44, -30], [x1 - 38, -24], [x1 - 38, 10]], ramp, tone: 3.1, shade: 0.3 });
  for (let k = 0; k < 5; k++) add({ name: 'Leaf', type: 'path', pts: leafPts(x0 + (k - 2) * 7, -34, r.range(18, 26), r.range(6, 8), -90 + (k - 2) * 30, (k - 2) * 0.4), sharp: [0, 4], ramp, tone: 3.05, shade: 0.3 });
  return shapes;
}
