// Mini city's own drawers (docs/library.md, pack 12 City life): a model-railway town, everything tiny. Model trees on
// flock bases (sponge lollipops, cones, poplars, bushes), tiny houses, a church, a station, track pieces (straight,
// buffer stop, level crossing, points with their lever), a little steam engine, carriages and wagons, semaphore
// signals, a papier-mâché tunnel, a trestle bridge, a windmill, a pond of mirror glass; and the giant hobby things
// around the model (a tin of paint with its brush, a glue tube, the train controller, a pencil pot, the kit's box).
// `onBase` turns any city thing into a little model of itself on a flock base. Drawn with the city pack's kit
// (../downtown/kit.js), each `(seed, q, o, pal)`.
import { start, finish, rrect, rtop, archPts, arc, oval, capsule, starPts, heartPts, ribbon, glass, wheel, halo, glowAt, snowOn, word, pict, lumpPts, turnPts, lerp, DEG } from '../downtown/kit.js';

const { round, max, min, sin, cos, PI } = Math;
const pick = (pal, k, d) => pal[k] ?? d;
const snowR = (pal) => pick(pal, 'snow', 'cream');

// A flock base: the little round green mat a model stands on (white in winter), its edge a touch darker.
function base(add, r, w, pal, season, { x = 0, sd = 3 } = {}) {
  const winter = season === 'winter';
  add({ name: 'Base edge', type: 'path', pts: rrect(x - w / 2, -2.6, x + w / 2, 0.6, 1.4), soft: false, ramp: winter ? 'slate' : pick(pal, 'base', 'moss'), tone: winter ? 0.6 : 1.3, shade: 0.4, rim: 0.3 });
  add({ name: 'Flock', type: 'path', pts: lumpPts(r, x, -2.4, w / 2 + 0.6, 1.8, 0.06, 14, -1.4), ramp: winter ? snowR(pal) : pick(pal, 'flock', 'leaf'), tone: winter ? 0.15 : 0.7, shade: 0.4, rim: 0.4, texture: winter ? undefined : 'leaves', seed: sd });
}
// Any finished city piece as a little model on a flock base: its shapes scaled by `k`, standing on the mat.
export function onBase(piece, k, pal, season, seed = 3, w) {
  const { data, add, r } = start(seed, piece.name, { cat: piece.cat, main: piece.main, accent: piece.accent });
  const bw = w ?? max(16, (piece.size?.[0] ?? 30) * k + 8);
  base(add, r, bw, pal, season, { sd: seed });
  const map = new Map();
  const n0 = data.shapes.length;
  piece.shapes.forEach((s, i) => map.set(s.id, `s${n0 + i + 1}`));
  for (const s of piece.shapes) {
    const o = { ...s, id: map.get(s.id) };
    if (o.pts) o.pts = o.pts.map(([x, y]) => [Math.round(x * k * 10) / 10, Math.round((y * k - 2.2) * 10) / 10]);
    if (o.e) o.e = { ...o.e, cx: Math.round(o.e.cx * k * 10) / 10, cy: Math.round((o.e.cy * k - 2.2) * 10) / 10, rx: Math.round(o.e.rx * k * 10) / 10, ry: Math.round(o.e.ry * k * 10) / 10 };
    if (o.w) o.w = Math.max(0.5, Math.round(o.w * k * 10) / 10);
    if (o.clip) o.clip = map.get(o.clip);
    if (o.blur) o.blur = Math.round(o.blur * k * 10) / 10;
    data.shapes.push(o);
  }
  const extra = {};
  if (piece.glow) extra.glow = piece.glow.map((g) => ({ ...g, x: Math.round(g.x * k), y: Math.round(g.y * k - 2), r: Math.round(g.r * k) }));
  if (piece.moves) extra.moves = { ...piece.moves, ...(piece.moves.pivot ? { pivot: [Math.round(piece.moves.pivot[0] * k), Math.round(piece.moves.pivot[1] * k - 2)] } : {}), parts: piece.moves.parts?.map((id) => map.get(id)) };
  return finish(data, { ...extra, tags: [...(piece.tags ?? []), 'model', 'tiny'] });
}

// A model tree on its flock base: lollipop (a sponge ball on a stick), cone, poplar, or bush. Seasons: blossom,
// autumn colours, snow.
export function modelTree(seed, q, o, pal) {
  const kind = q.kind ?? 'lollipop';
  const { data, add, r, sd } = start(seed, q.name ?? 'Model tree', { cat: 'Model trees', main: pick(pal, 'flock', 'leaf'), accent: pick(pal, 'wood', 'oak') });
  const season = o.season;
  const h = round(q.h ?? 34);
  const ev = kind === 'cone';
  const winter = season === 'winter';
  const fol = season === 'autumn' && !ev ? pick(pal, 'autumn', 'peach') : season === 'spring' && !ev ? pick(pal, 'bloom', 'rose') : ev ? pick(pal, 'pine', 'moss') : pick(pal, 'leaf', 'leaf');
  const bare = winter && !ev;
  const F = bare ? snowR(pal) : fol;
  const ft = (t) => (bare ? t * 0.3 : t);
  base(add, r, kind === 'bush' ? 26 : 24, pal, season, { sd: sd() });
  // (a little companion at its foot: a bush, and two flowers on the flock; snow lumps in winter)
  const cx = kind === 'bush' ? -9 : 7.4;
  add({ name: 'Little bush', type: 'path', pts: lumpPts(r, cx, -4.6, 4.6, 3.2, 0.12, 10, -2.2), ramp: winter ? snowR(pal) : pick(pal, 'flock2', 'moss'), tone: winter ? 0.2 : 0.8, shade: 0.5, rim: 0.4, texture: winter ? undefined : 'leaves', seed: sd() });
  add({ name: 'Bush light', type: 'path', pts: lumpPts(r, cx - 1, -5.8, 2.4, 1.6, 0.12, 8), ramp: winter ? snowR(pal) : pick(pal, 'flock2', 'moss'), tone: winter ? 0.05 : 0.45, shade: 0.3 });
  if (winter) for (const x of [-8, -4]) add({ name: 'Snow drift', type: 'path', pts: lumpPts(r, kind === 'bush' ? -x : x, -2.8, 2.6, 1.2, 0.1, 8, -2), ramp: snowR(pal), tone: 0.05, shade: 0.3, rim: 0.5 });
  if (!winter) for (const [x, k] of [[-8, 'bloom'], [-4.6, 'bloom2']]) add({ name: 'Flock flower', type: 'path', pts: starPts(kind === 'bush' ? -x : x, -3.4, 1.6, 0.8, 5, r.range(0, 60)), ramp: pick(pal, k, 'rose'), tone: 0.35, shade: 0.3 });
  if (kind !== 'bush') add({ name: 'Trunk', type: 'path', pts: [[-1.6, -2], [-1.1, -h * 0.5], [-2.6, -h * 0.58], [0, -h * 0.55], [2.6, -h * 0.6], [1.1, -h * 0.5], [1.6, -2]], sharp: [0, 6], ramp: pick(pal, 'wood', 'oak'), tone: 1, shade: 0.5, rim: 0.4 });
  let top;
  if (kind === 'lollipop') {
    const cy = -h * 0.7;
    const rr = h * 0.3;
    const ball = add({ name: 'Sponge ball', type: 'path', pts: lumpPts(r, 0, cy, rr, rr * 1.04, 0.08, 14), ramp: F, tone: ft(0.85), shade: 0.6, rim: 0.5, texture: 'leaves', seed: sd() });
    for (const [dx, dy, k, t] of [[-0.42, -0.3, 0.5, 0.45], [0.38, 0.1, 0.46, 0.7], [-0.1, 0.42, 0.42, 0.95]]) add({ name: 'Sponge clump', type: 'path', pts: lumpPts(r, dx * rr, cy + dy * rr, rr * k, rr * k, 0.1, 10), ramp: F, tone: ft(t), shade: 0.4, rim: 0.4, texture: 'leaves', seed: sd(), clip: ball.id });
    top = cy - rr;
  } else if (kind === 'cone') {
    for (const [y0, y1, k, t] of [[-h * 0.26, -h * 0.62, 0.3, 1], [-h * 0.5, -h * 0.84, 0.23, 0.8], [-h * 0.72, -h - 2, 0.16, 0.6]]) add({ name: 'Fir tier', type: 'path', pts: [[0, y1], [h * k * 0.5, y1 + (y0 - y1) * 0.4], [h * k, y0], [h * k * 0.5, y0 + 1.6], [0, y0 + 0.6], [-h * k * 0.5, y0 + 1.6], [-h * k, y0], [-h * k * 0.5, y1 + (y0 - y1) * 0.4]], sharp: [0, 2, 6], ramp: F, tone: t, shade: 0.6, rim: 0.45, texture: 'leaves', seed: sd(), cast: 0.3 });
    if (winter) snowOn(add, r, [[-h * 0.2, -h * 0.46], [-h * 0.08, -h * 0.82], [0, -h - 1.6], [h * 0.08, -h * 0.82], [h * 0.2, -h * 0.46]], { ramp: snowR(pal), th: 1.6 });
    top = -h - 2;
  } else if (kind === 'poplar') {
    const body = add({ name: 'Poplar', type: 'path', pts: lumpPts(r, 0, -h * 0.62, h * 0.17, h * 0.42, 0.06, 14), ramp: F, tone: ft(0.85), shade: 0.6, rim: 0.45, texture: 'leaves', seed: sd() });
    for (const [dy, k, t] of [[-0.18, 0.1, 0.5], [0.08, 0.12, 0.65]]) add({ name: 'Poplar light', type: 'path', pts: lumpPts(r, -h * 0.05, -h * 0.62 + dy * h, h * k, h * 0.16, 0.08, 10), ramp: F, tone: ft(t), shade: 0.3, rim: 0.3, texture: 'leaves', seed: sd(), clip: body.id });
    top = -h * 1.04;
  } else {
    const b0 = add({ name: 'Bush', type: 'path', pts: lumpPts(r, 2, -h * 0.3, h * 0.38, h * 0.28, 0.1, 14, -2), ramp: F, tone: ft(0.85), shade: 0.6, rim: 0.45, texture: 'leaves', seed: sd() });
    for (const [dx, dy, k, t] of [[-0.12, -0.12, 0.2, 0.5], [0.16, -0.02, 0.16, 0.7]]) add({ name: 'Bush clump', type: 'path', pts: lumpPts(r, 2 + dx * h, -h * 0.3 + dy * h, h * k, h * k * 0.8, 0.1, 10), ramp: F, tone: ft(t), shade: 0.35, rim: 0.35, texture: 'leaves', seed: sd(), clip: b0.id });
    add({ name: 'Fence post', type: 'path', pts: rrect(10, -9, 11.6, -2, 0.4), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.6, shade: 0.4 });
    add({ name: 'Fence rail', type: 'line', pts: [[6, -6.6], [13, -6.6]], ramp: pick(pal, 'wood', 'oak'), tone: 0.7, w: 0.9 });
    top = -h * 0.58;
  }
  if (season === 'spring' && !ev) for (const [x, y] of [[-3, top + 6], [3, top + 9], [0, top + 4]]) add({ name: 'Blossom', type: 'path', pts: starPts(x, y, 1.6, 0.8, 5, 20), ramp: 'cream', tone: 0.1, shade: 0.3 });
  if (season === 'summer' && kind === 'lollipop') for (const [x, y] of [[-3.4, top + 6], [3.6, top + 9]]) add({ name: 'Fruit', type: 'ellipse', e: { cx: x, cy: y, rx: 1.3, ry: 1.3 }, ramp: pick(pal, 'roof', 'coral'), tone: 0.5, gloss: 0.5, shade: 0.4 });
  if (winter && !ev) snowOn(add, r, [[-5, top + 3], [0, top + 0.6], [5, top + 3]], { ramp: snowR(pal), th: 1.4, drips: 0 });
  return finish(data, { moves: { kind: 'sway', pivot: [0, -2], amount: 0.05, period: 2 }, tags: ['tree', 'model'] });
}

// A tiny model house on its base: cottage, townhouse, shop, or barn. Night: its windows lit (model houses have
// little bulbs inside).
export function modelHouse(seed, q, o, pal) {
  const kind = q.kind ?? 'cottage';
  const Wl = pick(pal, q.wall ?? 'wall', 'cream');
  const Rf = pick(pal, q.roof ?? 'roof', 'coral');
  const { data, add, r, sd } = start(seed, q.name ?? 'Model house', { cat: 'Model houses', main: Wl, accent: Rf });
  const night = o.night;
  const tall = kind === 'townhouse';
  const w = kind === 'barn' ? 36 : tall ? 24 : 30;
  const h = tall ? 34 : kind === 'barn' ? 22 : 20;
  base(add, r, w + 10, pal, o.season, { sd: sd() });
  add({ name: 'Walls', type: 'path', pts: rrect(-w / 2, -h - 2.4, w / 2, -2, 0.6), soft: false, ramp: Wl, tone: 0.7, shade: 0.55, rim: 0.45, texture: kind === 'barn' ? 'grain' : 'speckle', seed: sd() });
  const roofTop = kind === 'barn' ? -h - 2.4 - w * 0.36 : -h - 2.4 - w * 0.42;
  if (kind === 'barn') add({ name: 'Barn roof', type: 'path', pts: [[-w / 2 - 2, -h - 1.4], [-w / 2 + 2, -h - 2.4 - w * 0.2], [0, roofTop], [w / 2 - 2, -h - 2.4 - w * 0.2], [w / 2 + 2, -h - 1.4]], sharp: [0, 1, 2, 3, 4], ramp: Rf, tone: 0.7, shade: 0.55, rim: 0.5, texture: 'stripes', seed: sd(), cast: 0.4 });
  else add({ name: 'Roof', type: 'path', pts: [[-w / 2 - 2.6, -h - 1.4], [0, roofTop], [w / 2 + 2.6, -h - 1.4]], sharp: [0, 1, 2], ramp: Rf, tone: 0.7, shade: 0.55, rim: 0.5, texture: 'tiles', seed: sd(), cast: 0.4 });
  if (kind !== 'barn') add({ name: 'Chimney', type: 'path', pts: rrect(w * 0.18, roofTop + 3, w * 0.18 + 4, roofTop + 10, 0.5), soft: false, ramp: pick(pal, 'brick', 'peach'), tone: 0.9, shade: 0.5, rim: 0.4, texture: 'bricks', seed: sd() });
  const wins = [];
  if (tall) wins.push([-6, -h + 4], [6, -h + 4], [-6, -h + 15]);
  else if (kind === 'barn') wins.push([-w * 0.32, -h + 4]);
  else wins.push([-w * 0.28, -h + 6], [w * 0.28, -h + 6]);
  for (const [x, y] of wins) {
    add({ name: 'Window', type: 'path', pts: rrect(x - 2.8, y - 3.4, x + 2.8, y + 3.4, 0.6), soft: false, ...(night ? { color: '#ffe6a0' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.7 }), shade: 0.3, gloss: 0.4, rim: 0.2 });
    add({ name: 'Window bar', type: 'line', pts: [[x, y - 3.4], [x, y + 3.4]], ramp: pick(pal, 'trim', 'cream'), tone: 0.3, w: 0.6 });
  }
  if (kind === 'barn') {
    add({ name: 'Barn door', type: 'path', pts: rrect(-2, -16, 13, -2, 0.6), soft: false, ramp: Rf, tone: 1, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd() });
    add({ name: 'Door cross', type: 'line', pts: [[-2, -16], [13, -2], [5.5, -9], [-2, -2], [13, -16]], soft: false, ramp: 'cream', tone: 0.2, w: 0.9 });
    add({ name: 'Hay door', type: 'path', pts: rrect(-3, -h - 2.4 - 9, 3, -h - 2.4 - 3, 0.6), soft: false, ramp: 'sand', tone: 0.6, shade: 0.4, rim: 0.3, texture: 'stripes', seed: sd() });
    add({ name: 'Weathervane', type: 'path', pts: starPts(0, roofTop - 3.6, 2.4, 1, 4, 0), ramp: 'brass', tone: 0.4, gloss: 0.5 });
    for (const [x, y] of [[-w / 2 - 3, -4.6], [-w / 2 + 3.4, -4.2]]) add({ name: 'Hay bale', type: 'path', pts: rrect(x - 3.6, y - 3, x + 3.6, y + 2.4, 1.2), soft: false, ramp: 'sand', tone: 0.5, shade: 0.5, rim: 0.4, texture: 'stripes', seed: sd(), cast: 0.3 });
  } else if (kind === 'shop') {
    add({ name: 'Shop window', type: 'path', pts: rrect(-w / 2 + 3, -11, 2, -3, 0.6), soft: false, ...(night ? { color: '#fff0c8' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.55 }), shade: 0.3, gloss: 0.4 });
    add({ name: 'Awning', type: 'path', pts: [[-w / 2 + 2, -14], [3, -14], [4.6, -10.4], [-w / 2 + 0.4, -10.4]], soft: false, ramp: pick(pal, q.cloth ?? 'blue', 'sky'), tone: 0.6, shade: 0.4, rim: 0.4, texture: 'folds', seed: sd(), cast: 0.35 });
    add({ name: 'Door', type: 'path', pts: rrect(5, -12, 11, -2, 0.6), soft: false, ramp: pick(pal, 'door', 'sky'), tone: 0.7, shade: 0.5, rim: 0.4 });
  } else {
    add({ name: 'Door', type: 'path', pts: archPts(-3, -11.4, 3, -2, 6), soft: false, ramp: pick(pal, q.door ?? 'door', 'sky'), tone: 0.65, shade: 0.5, rim: 0.4 });
    add({ name: 'Door step', type: 'path', pts: rrect(-4.4, -2.8, 4.4, -1.4, 0.4), soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.7, shade: 0.4 });
  }
  if (o.season === 'winter') snowOn(add, r, kind === 'barn' ? [[-w / 2 - 2, -h - 1.8], [-w / 2 + 2, -h - 2.8 - w * 0.2], [0, roofTop - 0.4], [w / 2 - 2, -h - 2.8 - w * 0.2], [w / 2 + 2, -h - 1.8]] : [[-w / 2 - 2.6, -h - 1.8], [-w / 4, (roofTop - h) / 2 - 1.8], [0, roofTop - 0.4], [w / 4, (roofTop - h) / 2 - 1.8], [w / 2 + 2.6, -h - 1.8]], { ramp: snowR(pal), th: 1.8, drips: 1 });
  if (night) {
    halo(add, wins[0][0], wins[0][1], 7, '#ffe6a0', 0.9);
    data.glow = wins.map(([x, y]) => glowAt(x, y, 22, '#ffe6a0', 0.32, 0.03));
  }
  return finish(data, { tags: ['house', 'model'] });
}

// A tiny church on its base: nave, a spire with a little cross-less weathervane star, a round window, an arched door.
export function modelChurch(seed, q, o, pal) {
  const Wl = pick(pal, q.wall ?? 'wall', 'cream');
  const Rf = pick(pal, q.roof ?? 'slate', 'slate');
  const { data, add, r, sd } = start(seed, q.name ?? 'Model chapel', { cat: 'Model houses', main: Wl, accent: Rf });
  const night = o.night;
  base(add, r, 46, pal, o.season, { sd: sd() });
  add({ name: 'Nave', type: 'path', pts: rrect(-6, -22, 18, -2, 0.6), soft: false, ramp: Wl, tone: 0.75, shade: 0.55, rim: 0.4, texture: 'blocks', seed: sd() });
  add({ name: 'Nave roof', type: 'path', pts: [[-8, -21], [5, -32], [20, -21]], sharp: [0, 1, 2], ramp: Rf, tone: 0.8, shade: 0.55, rim: 0.5, texture: 'tiles', seed: sd(), cast: 0.4 });
  add({ name: 'Tower', type: 'path', pts: rrect(-18, -34, -6, -2, 0.6), soft: false, ramp: Wl, tone: 0.65, shade: 0.55, rim: 0.45, texture: 'blocks', seed: sd() });
  add({ name: 'Spire', type: 'path', pts: [[-19.6, -33], [-12, -56], [-4.4, -33]], sharp: [0, 1, 2], ramp: Rf, tone: 0.7, shade: 0.55, rim: 0.5, texture: 'tiles', seed: sd(), cast: 0.4 });
  add({ name: 'Weathervane', type: 'path', pts: starPts(-12, -59, 2.6, 1.1, 5, -90), ramp: 'brass', tone: 0.4, gloss: 0.5, shade: 0.3 });
  add({ name: 'Round window', type: 'ellipse', e: { cx: -12, cy: -27, rx: 2.8, ry: 2.8 }, ...(night ? { color: '#ffe6a0' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.5 }), gloss: 0.5, shade: 0.3 });
  for (const x of [1, 11]) add({ name: 'Arched window', type: 'path', pts: archPts(x - 2.4, -17, x + 2.4, -8, 6), soft: false, ...(night ? { color: '#ffe0b0' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.6 }), shade: 0.3, gloss: 0.4 });
  add({ name: 'Door', type: 'path', pts: archPts(-15, -12, -9, -2, 6), soft: false, ramp: pick(pal, 'door', 'sky'), tone: 0.7, shade: 0.5, rim: 0.4 });
  if (o.season === 'winter') {
    snowOn(add, r, [[-8, -21.4], [5, -32.6], [20, -21.4]], { ramp: snowR(pal), th: 1.6 });
    snowOn(add, r, [[-19.6, -33.4], [-12, -55], [-4.4, -33.4]], { ramp: snowR(pal), th: 1.4, drips: 0 });
  }
  if (night) {
    halo(add, 6, -12, 10, '#ffe0b0', 0.8);
    data.glow = [glowAt(6, -12, 34, '#ffe0b0', 0.34, 0.03)];
  }
  return finish(data, { tags: ['landmark', 'model'] });
}

// A little model station: a platform with its canopy, a bench, a nameboard, a lamp (lit at night).
export function modelStation(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'roof', 'coral');
  const { data, add, r, sd } = start(seed, q.name ?? 'Model station', { cat: 'Model railway', main: pick(pal, 'stone', 'stone'), accent: C });
  const night = o.night;
  add({ name: 'Platform', type: 'path', pts: rrect(-34, -8, 34, 0, 0.8), soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.8, shade: 0.5, rim: 0.45, texture: 'blocks', seed: sd() });
  add({ name: 'Platform edge', type: 'path', pts: rrect(-34, -9, 34, -7.4, 0.4), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, shade: 0.3 });
  add({ name: 'Station hut', type: 'path', pts: rrect(-28, -30, -6, -8, 0.6), soft: false, ramp: pick(pal, 'wall', 'cream'), tone: 0.7, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd() });
  add({ name: 'Hut window', type: 'path', pts: rrect(-24, -24, -17, -16, 0.6), soft: false, ...(night ? { color: '#ffe6a0' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.6 }), shade: 0.3, gloss: 0.4 });
  add({ name: 'Hut door', type: 'path', pts: rrect(-14, -22, -9, -8, 0.6), soft: false, ramp: pick(pal, 'door', 'sky'), tone: 0.6, shade: 0.5 });
  for (const x of [2, 28]) add({ name: 'Canopy post', type: 'path', pts: rrect(x - 0.9, -32, x + 0.9, -8, 0.4), soft: false, ramp: pick(pal, 'metal', 'iron'), tone: 0.9 });
  add({ name: 'Canopy', type: 'path', pts: [[-31, -30], [32, -30], [34, -35], [-29, -35]], soft: false, ramp: C, tone: 0.65, shade: 0.5, rim: 0.5, texture: 'stripes', seed: sd(), cast: 0.45 });
  add({ name: 'Valance', type: 'path', pts: [[-31, -30.4], [32, -30.4], [32, -28.6], [28, -27.4], [24, -28.6], [20, -27.4], [16, -28.6], [12, -27.4], [8, -28.6], [4, -27.4], [0, -28.6], [-4, -27.4], [-8, -28.6], [-12, -27.4], [-16, -28.6], [-20, -27.4], [-24, -28.6], [-28, -27.4], [-31, -28.6]], soft: false, ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.3 });
  add({ name: 'Bench', type: 'path', pts: rrect(6, -13, 18, -11, 0.5), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.35 });
  for (const x of [7.4, 16.6]) add({ name: 'Bench leg', type: 'line', pts: [[x, -11], [x, -8]], ramp: pick(pal, 'metal', 'iron'), tone: 1, w: 0.8 });
  add({ name: 'Nameboard', type: 'path', pts: rrect(8, -26, 26, -21, 0.8), soft: false, ramp: 'cream', tone: 0.15, shade: 0.4, rim: 0.4, cast: 0.3 });
  word(add, q.word ?? 'MINI', 17, -23.5, 3, { ramp: C, tone: 1, w: 0.6 });
  add({ name: 'Lamp', type: 'path', pts: [[-31.4, -22], [-29.6, -25], [-28.4, -25], [-26.6, -22]], soft: false, ...(night ? { color: '#ffe6a0' } : { ramp: 'butter', tone: 0.4 }), shade: 0.3, rim: 0.3 });
  add({ name: 'Lamp post', type: 'line', pts: [[-29, -22], [-29, -8]], ramp: pick(pal, 'metal', 'iron'), tone: 1, w: 0.9 });
  if (o.season === 'winter') snowOn(add, r, [[-29, -35.2], [0, -35.6], [34, -35.2]], { ramp: snowR(pal), th: 1.6 });
  if (night) {
    halo(add, -29, -23.5, 8, '#ffe6a0', 0.9);
    data.glow = [glowAt(-29, -23, 30, '#ffe6a0', 0.36, 0.04), glowAt(-20, -20, 30, '#ffe6a0', 0.3, 0.03)];
  }
  return finish(data, { tags: ['station', 'train', 'model'] });
}

// A piece of model track: straight (rails on sleepers on ballast), buffer (a buffer stop at its end), crossing (a
// level crossing gate with its striped arm and lamp, lit at night), or points (a switch lever beside the rails).
export function trackPiece(seed, q, o, pal) {
  const kind = q.kind ?? 'straight';
  const { data, add, r, sd } = start(seed, q.name ?? 'Model track', { cat: 'Model railway', layer: kind === 'straight' ? 'back' : 'mid', main: pick(pal, 'ballast', 'stone'), accent: 'slate' });
  const night = o.night;
  const w = round(q.w ?? 70);
  const hw = w / 2;
  add({ name: 'Ballast', type: 'path', pts: [[-hw - 3, 0], [-hw, -4.4], [hw, -4.4], [hw + 3, 0]], soft: false, ramp: pick(pal, 'ballast', 'stone'), tone: 1, shade: 0.4, rim: 0.4, texture: 'speckle', seed: sd() });
  add({ name: 'Sleepers', type: 'path', pts: rrect(-hw, -6.2, hw, -4, 0.4), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 1.2, shade: 0.4, rim: 0.3, texture: 'blocks', seed: sd() });
  add({ name: 'Rail', type: 'path', pts: rrect(-hw - 1, -8, hw + 1, -6.2, 0.4), soft: false, ramp: 'slate', tone: 0.6, shade: 0.4, rim: 0.6, gloss: 0.6 });
  add({ name: 'Rail shine', type: 'line', pts: [[-hw, -7.8], [hw, -7.8]], color: '#ffffff', w: 0.5, alpha: 0.6 });
  if (kind === 'buffer') {
    add({ name: 'Buffer frame', type: 'path', pts: [[hw - 10, -6], [hw - 8, -18], [hw - 2, -18], [hw, -6]], soft: false, ramp: pick(pal, 'metal', 'iron'), tone: 1, shade: 0.5, rim: 0.4 });
    add({ name: 'Buffer beam', type: 'path', pts: rrect(hw - 13, -17, hw - 1, -12, 0.8), soft: false, ramp: pick(pal, 'roof', 'coral'), tone: 0.5, shade: 0.5, rim: 0.5, cast: 0.35 });
    for (const x of [hw - 10, hw - 6.4, hw - 2.8]) add({ name: 'Beam stripe', type: 'line', pts: [[x - 1, -12.4], [x + 1, -16.6]], ramp: 'cream', tone: 0.1, w: 1.2 });
    add({ name: 'Buffer', type: 'path', pts: capsule(hw - 16, -15.6, hw - 12, -13.4), ramp: pick(pal, 'metal', 'iron'), tone: 0.6, gloss: 0.5, shade: 0.4 });
    add({ name: 'Lamp', type: 'ellipse', e: { cx: hw - 7, cy: -20, rx: 1.6, ry: 1.6 }, ...(night ? { color: '#ff9a8a' } : { ramp: 'coral', tone: 0.5 }), gloss: 0.5 });
    if (night) {
      halo(add, hw - 7, -20, 6, '#ff9a8a', 0.9);
      data.glow = [glowAt(hw - 7, -20, 20, '#ff8a7a', 0.36, 0.1)];
    }
  } else if (kind === 'crossing') {
    add({ name: 'Gate post', type: 'path', pts: rrect(-hw + 4, -26, -hw + 7, -4, 0.6), soft: false, ramp: 'cream', tone: 0.2, shade: 0.5, rim: 0.4 });
    const arm = add({ name: 'Barrier arm', type: 'path', pts: rrect(-hw + 6, -24, hw - 8, -21.6, 1), soft: false, ramp: 'cream', tone: 0.15, shade: 0.4, rim: 0.4, cast: 0.4 });
    for (let x = -hw + 12; x < hw - 10; x += 8) add({ name: 'Arm stripe', type: 'path', pts: rrect(x, -25, x + 4, -20.6, 0.2), soft: false, ramp: pick(pal, 'roof', 'coral'), tone: 0.5, shade: 0.3, clip: arm.id });
    add({ name: 'Counterweight', type: 'path', pts: rrect(-hw + 1, -26, -hw + 5, -21, 0.8), soft: false, ramp: pick(pal, 'metal', 'iron'), tone: 1, shade: 0.4 });
    add({ name: 'Signal light', type: 'ellipse', e: { cx: -hw + 5.5, cy: -30, rx: 2.2, ry: 2.2 }, ...(night ? { color: '#ff9a8a' } : { ramp: 'coral', tone: 0.6 }), gloss: 0.5, shade: 0.3 });
    add({ name: 'Crossbuck', type: 'line', pts: [[-hw + 2, -36], [-hw + 9, -32], [-hw + 5.5, -34], [-hw + 2, -32], [-hw + 9, -36]], soft: false, ramp: 'cream', tone: 0.1, w: 1.3 });
    if (night) {
      halo(add, -hw + 5.5, -30, 7, '#ff9a8a', 1);
      data.glow = [glowAt(-hw + 5.5, -30, 26, '#ff8a7a', 0.4, 0.3)];
    }
    data.moves = { kind: 'hinge', pivot: [-hw + 5.5, -23], parts: data.shapes.filter((s) => s.name === 'Barrier arm' || s.name === 'Arm stripe').map((s) => s.id), axis: 'flat', open: 1.2, every: 3 };
  } else if (kind === 'points') {
    add({ name: 'Second rail', type: 'path', pts: turnPts(rrect(-hw * 0.2, -8, hw + 1, -6.4, 0.4), -6, -hw * 0.2, -7), soft: false, ramp: 'slate', tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.5 });
    add({ name: 'Lever box', type: 'path', pts: rrect(-hw + 2, -9, -hw + 10, -4, 0.8), soft: false, ramp: pick(pal, 'metal', 'iron'), tone: 1, shade: 0.5, rim: 0.4 });
    add({ name: 'Lever', type: 'line', pts: [[-hw + 6, -8], [-hw + 9, -18]], ramp: pick(pal, 'metal', 'iron'), tone: 0.8, w: 1.3 });
    add({ name: 'Lever knob', type: 'ellipse', e: { cx: -hw + 9.4, cy: -19, rx: 1.8, ry: 1.8 }, ramp: pick(pal, 'roof', 'coral'), tone: 0.5, gloss: 0.5 });
    add({ name: 'Point lamp', type: 'path', pts: rrect(-hw + 12, -12, -hw + 16, -7.6, 0.8), soft: false, ...(night ? { color: '#fff4d0' } : { ramp: 'butter', tone: 0.4 }), shade: 0.3, rim: 0.4 });
    for (const x of [hw * 0.2, hw * 0.7]) add({ name: 'Tuft', type: 'path', pts: lumpPts(r, x, -1.6, 4, 2, 0.15, 10, -0.6), ramp: pick(pal, 'flock', 'leaf'), tone: 0.8, shade: 0.4, texture: 'leaves', seed: sd() });
  } else {
    for (const x of [-hw * 0.6, hw * 0.4]) add({ name: 'Tuft', type: 'path', pts: lumpPts(r, x, -1.6, 4, 2, 0.15, 10, -0.6), ramp: pick(pal, 'flock', 'leaf'), tone: 0.8, shade: 0.4, texture: 'leaves', seed: sd() });
    add({ name: 'Telegraph pole', type: 'path', pts: rrect(hw - 6, -34, hw - 4.4, -4, 0.4), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.9, shade: 0.5, rim: 0.4 });
    add({ name: 'Cross arm', type: 'path', pts: rrect(hw - 10, -31.6, hw - 0.4, -30, 0.3), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.8, shade: 0.4, cast: 0.3 });
    for (const x of [hw - 9, hw - 1.4]) add({ name: 'Insulator', type: 'ellipse', e: { cx: x, cy: -32.4, rx: 0.8, ry: 1 }, ramp: 'cream', tone: 0.2, gloss: 0.5 });
    add({ name: 'Mile post', type: 'path', pts: [[-hw + 8, -4.4], [-hw + 8, -11], [-hw + 10, -12.4], [-hw + 12, -11], [-hw + 12, -4.4]], soft: false, ramp: 'cream', tone: 0.15, shade: 0.4, rim: 0.4 });
  }
  if (o.season === 'winter') snowOn(add, r, [[-hw - 2, -0.6], [-hw, -4.6], [0, -5], [hw, -4.6], [hw + 2, -0.6]], { ramp: snowR(pal), th: 1.2, drips: 0 });
  return finish(data, { contact: false, tags: ['track', 'train', 'model'] });
}

// A little steam engine: its boiler, chimney and dome, the cab, wheels with their rod; lamps lit at night.
export function modelEngine(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'engine', 'leaf');
  const { data, add, r } = start(seed, q.name ?? 'Model steam engine', { cat: 'Model railway', main: C, accent: 'brass' });
  const night = o.night;
  add({ name: 'Frame', type: 'path', pts: rrect(-22, -10, 22, -6, 0.8), soft: false, ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.4 });
  add({ name: 'Boiler', type: 'path', pts: rrect(-6, -22, 20, -10, 6), soft: false, ramp: C, tone: 0.7, shade: 0.6, rim: 0.55, gloss: 0.4 });
  for (const x of [2, 12]) add({ name: 'Boiler band', type: 'line', pts: [[x, -22], [x, -10]], ramp: 'brass', tone: 0.5, w: 1 });
  add({ name: 'Smokebox', type: 'path', pts: rrect(17, -22, 23, -10, 3), soft: false, ramp: 'iron', tone: 1.1, shade: 0.5, rim: 0.5 });
  add({ name: 'Chimney', type: 'path', pts: [[14.6, -22], [14, -30], [12.6, -31.6], [19.4, -31.6], [18, -30], [17.4, -22]], soft: false, ramp: 'iron', tone: 1, shade: 0.5, rim: 0.5 });
  add({ name: 'Dome', type: 'path', pts: [[3, -21.6], [4, -25.6], [6.6, -27], [9.2, -25.6], [10.2, -21.6]], ramp: 'brass', tone: 0.45, shade: 0.5, rim: 0.55, gloss: 0.6 });
  add({ name: 'Cab', type: 'path', pts: rrect(-21, -30, -5, -10, 1), soft: false, ramp: C, tone: 0.85, shade: 0.55, rim: 0.45 });
  add({ name: 'Cab roof', type: 'path', pts: rrect(-23, -32.4, -3, -29.4, 1.2), soft: false, ramp: 'iron', tone: 1, shade: 0.4, rim: 0.5, cast: 0.4 });
  add({ name: 'Cab window', type: 'path', pts: rrect(-17, -27, -9, -20, 1), soft: false, ...(night ? { color: '#ffe0a0' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.5 }), shade: 0.3, gloss: 0.4 });
  add({ name: 'Lamp', type: 'ellipse', e: { cx: 23, cy: -24.6, rx: 1.8, ry: 1.8 }, ...(night ? { color: '#fff4d0' } : { ramp: 'butter', tone: 0.3 }), gloss: 0.6 });
  add({ name: 'Buffer beam', type: 'path', pts: rrect(21, -10, 26, -6.6, 0.8), soft: false, ramp: pick(pal, 'roof', 'coral'), tone: 0.6, shade: 0.4 });
  for (const x of [-14, 0, 12]) wheel(add, x, -5.4, x === 0 ? 5.4 : 4.4, { tyre: 'iron', hub: pick(pal, 'roof', 'coral'), cap: false });
  add({ name: 'Coupling rod', type: 'line', pts: [[-14, -4.4], [12, -4.4]], ramp: 'slate', tone: 0.5, w: 1.1 });
  word(add, q.number ?? '7', -13, -14.6, 3.6, { ramp: 'brass', tone: 0.3, w: 0.8 });
  if (o.season === 'winter') snowOn(add, r, [[-23, -32.6], [-13, -33], [-3, -32.6]], { ramp: snowR(pal), th: 1.4, drips: 0 });
  if (night) {
    halo(add, 23, -24.6, 7, '#fff4d0', 0.9);
    data.glow = [glowAt(28, -24, 30, '#fff4d0', 0.36, 0.03)];
  }
  return finish(data, { tags: ['train', 'engine', 'model'] });
}
// A little carriage or wagon: coach (windows lit at night), open wagon with crates, or a tank wagon.
export function modelCarriage(seed, q, o, pal) {
  const kind = q.kind ?? 'coach';
  const C = pick(pal, q.paint ?? 'coach', 'coral');
  const { data, add, r, sd } = start(seed, q.name ?? 'Model carriage', { cat: 'Model railway', main: C, accent: 'cream' });
  const night = o.night;
  add({ name: 'Frame', type: 'path', pts: rrect(-21, -9, 21, -6, 0.6), soft: false, ramp: 'iron', tone: 1.3, shade: 0.4 });
  for (const x of [-25, 21]) add({ name: 'Buffer', type: 'path', pts: capsule(x, -8.6, x + 4, -6.4), ramp: 'slate', tone: 0.6, gloss: 0.4 });
  if (kind === 'coach') {
    add({ name: 'Coach', type: 'path', pts: rrect(-20, -26, 20, -8.4, 1.6), soft: false, ramp: C, tone: 0.75, shade: 0.55, rim: 0.45, gloss: 0.2 });
    add({ name: 'Roof', type: 'path', pts: [[-21, -25], [-19, -29], [19, -29], [21, -25]], soft: false, ramp: 'slate', tone: 0.8, shade: 0.4, rim: 0.5, cast: 0.35 });
    add({ name: 'Cream band', type: 'path', pts: rrect(-20, -23, 20, -14, 0.6), soft: false, ramp: 'cream', tone: 0.2, shade: 0.4 });
    for (const x of [-14, -4, 6]) add({ name: 'Window', type: 'path', pts: rrect(x - 3.4, -21.6, x + 3.4, -15.6, 0.8), soft: false, ...(night ? { color: '#ffe6a8' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.6 }), shade: 0.3, gloss: 0.4 });
    add({ name: 'Door', type: 'path', pts: rrect(12, -22, 18, -10, 0.6), soft: false, ramp: C, tone: 1, shade: 0.4, edge: 0.4 });
    if (night) data.glow = [glowAt(-4, -18, 36, '#ffe6a8', 0.3, 0)];
  } else if (kind === 'wagon') {
    add({ name: 'Wagon', type: 'path', pts: rrect(-20, -18, 20, -8.4, 1), soft: false, ramp: C, tone: 0.8, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd() });
    for (const x of [-10, 0, 10]) add({ name: 'Plank line', type: 'line', pts: [[x, -18], [x, -8.4]], ramp: C, tone: 1.6, w: 0.6 });
    for (const [x, w, h, k] of [[-12, 10, 7, 'wood'], [-1, 9, 9, 'paint2'], [9, 9, 6, 'blue']]) add({ name: 'Crate', type: 'path', pts: rrect(x - w / 2, -18 - h, x + w / 2, -17.6, 0.6), soft: false, ramp: pick(pal, k, 'oak'), tone: 0.7, shade: 0.5, rim: 0.45, texture: k === 'wood' ? 'grain' : undefined, seed: sd(), cast: 0.4 });
  } else {
    add({ name: 'Tank', type: 'path', pts: capsule(-19, -24, 19, -10), ramp: C, tone: 0.6, shade: 0.6, rim: 0.55, gloss: 0.45 });
    add({ name: 'Tank dome', type: 'path', pts: [[-3, -23.6], [-2.4, -27], [2.4, -27], [3, -23.6]], soft: false, ramp: C, tone: 0.5, shade: 0.5, rim: 0.5 });
    for (const x of [-11, 11]) add({ name: 'Tank band', type: 'line', pts: [[x, -24], [x, -10]], ramp: 'iron', tone: 1.2, w: 0.9 });
    word(add, 'MILK', 0, -17, 3.6, { ramp: 'cream', tone: 0.1, w: 0.7 });
  }
  for (const x of [-13, 13]) wheel(add, x, -4.4, 4.2, { tyre: 'iron', hub: 'slate', cap: false });
  if (o.season === 'winter') snowOn(add, r, kind === 'coach' ? [[-19, -29.4], [0, -29.8], [19, -29.4]] : kind === 'wagon' ? [[-20, -18.4], [0, -18.8], [20, -18.4]] : [[-14, -23.4], [0, -24.6], [14, -23.4]], { ramp: snowR(pal), th: 1.4, drips: 0 });
  return finish(data, { tags: ['train', 'model'] });
}

// A semaphore signal: its post and ladder, the striped arm (it drops and rises on its hinge), its lamp (lit at night).
export function signalPost(seed, q, o, pal) {
  const { data, add, r, sd } = start(seed, q.name ?? 'Semaphore signal', { cat: 'Model railway', main: 'cream', accent: pick(pal, 'roof', 'coral') });
  const night = o.night;
  base(add, r, 14, pal, o.season, { sd: sd() });
  add({ name: 'Post', type: 'path', pts: rrect(-1.4, -44, 1.4, -2, 0.6), soft: false, ramp: 'cream', tone: 0.2, shade: 0.5, rim: 0.45 });
  add({ name: 'Ladder', type: 'path', pts: rrect(2, -38, 5, -2, 0.4), soft: false, ramp: pick(pal, 'metal', 'iron'), tone: 1, shade: 0.3, texture: 'stripes', seed: sd() });
  add({ name: 'Foot plate', type: 'path', pts: rrect(-4, -4.6, 6.4, -2, 0.6), soft: false, ramp: pick(pal, 'metal', 'iron'), tone: 1.1, shade: 0.4, rim: 0.4 });
  add({ name: 'Wire', type: 'line', pts: [[-1.4, -30], [-6, -16], [-9, -4]], ramp: pick(pal, 'metal', 'iron'), tone: 1.3, w: 0.6 });
  add({ name: 'Finial', type: 'path', pts: [[0, -49], [-1.8, -45], [-1.4, -43.6], [1.4, -43.6], [1.8, -45]], ramp: pick(pal, 'metal', 'iron'), tone: 0.8, shade: 0.4, rim: 0.4 });
  const n0 = data.shapes.length;
  const arm = add({ name: 'Signal arm', type: 'path', pts: [[-1, -41.6], [-17, -42.6], [-20, -40.2], [-17, -38], [-1, -38.6]], sharp: [0, 4], ramp: pick(pal, 'roof', 'coral'), tone: 0.5, shade: 0.4, rim: 0.5, cast: 0.4 });
  add({ name: 'Arm stripe', type: 'path', pts: rrect(-16, -42.6, -13, -38, 0.2), soft: false, ramp: 'cream', tone: 0.1, clip: arm.id });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  add({ name: 'Spectacle', type: 'path', pts: rrect(0.6, -42, 5, -37, 1), soft: false, ramp: pick(pal, 'metal', 'iron'), tone: 1, shade: 0.4, rim: 0.4 });
  add({ name: 'Lamp', type: 'ellipse', e: { cx: 2.8, cy: -39.5, rx: 1.5, ry: 1.5 }, ...(night ? { color: '#b8ffb0' } : { ramp: pick(pal, 'go', 'leaf'), tone: 0.5 }), gloss: 0.5 });
  if (o.season === 'winter') snowOn(add, r, [[-17, -43], [-9, -42.6], [-1, -42.2]], { ramp: snowR(pal), th: 1, drips: 0 });
  if (night) {
    halo(add, 2.8, -39.5, 6, '#b8ffb0', 1);
    data.glow = [glowAt(2.8, -39.5, 22, '#a8ffa0', 0.36, 0)];
  }
  return finish(data, { moves: { kind: 'hinge', pivot: [0, -40], parts, axis: 'flat', open: 0.6, every: 3.4 }, tags: ['signal', 'train', 'model'] });
}

// A papier-mâché tunnel: a grassy hill with a stone portal, tiny trees on top, the track running in.
export function modelTunnel(seed, q, o, pal) {
  const { data, add, r, sd } = start(seed, q.name ?? 'Model tunnel', { cat: 'Model railway', main: pick(pal, 'flock', 'leaf'), accent: pick(pal, 'stone', 'stone') });
  const winter = o.season === 'winter';
  const autumn = o.season === 'autumn';
  add({ name: 'Hill', type: 'path', pts: [[-46, 0], [-42, -14], [-30, -30], [-12, -40], [8, -42], [26, -34], [40, -18], [46, 0]], sharp: [0, 7], ramp: winter ? snowR(pal) : pick(pal, 'flock', 'leaf'), tone: winter ? 0.2 : 0.85, shade: 0.6, rim: 0.45, texture: winter ? 'speckle' : 'leaves', seed: sd() });
  add({ name: 'Rock face', type: 'path', pts: [[-22, 0], [-24, -12], [-18, -22], [-6, -26], [8, -24], [16, -14], [16, 0]], sharp: [0, 6], ramp: pick(pal, 'rock', 'stone'), tone: 0.9, shade: 0.55, rim: 0.4, texture: 'speckle', seed: sd() });
  add({ name: 'Portal', type: 'path', pts: archPts(-16, -22, 10, 0, 12), soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.7, shade: 0.5, rim: 0.5, texture: 'blocks', seed: sd() });
  add({ name: 'Tunnel', type: 'path', pts: archPts(-12, -18, 6, 0, 10), soft: false, ramp: 'iron', tone: 2.6, shade: 0.2 });
  add({ name: 'Keystone', type: 'path', pts: [[-5.6, -23], [-0.4, -23], [-1.4, -18.6], [-4.6, -18.6]], soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.5, shade: 0.4, rim: 0.5 });
  add({ name: 'Rails', type: 'path', pts: rrect(-12, -2.2, 6, -0.8, 0.3), soft: false, ramp: 'slate', tone: 0.5, gloss: 0.5 });
  for (const [x, h, k] of [[22, 16, 'pine'], [30, 12, 'leaf'], [-30, 13, 'pine'], [8, 10, 'leaf']]) {
    const y = -40 + Math.abs(x) * 0.36;
    const fol = k === 'pine' ? pick(pal, 'pine', 'moss') : autumn ? pick(pal, 'autumn', 'peach') : winter ? snowR(pal) : pick(pal, 'leaf', 'leaf');
    if (k === 'pine') add({ name: 'Little pine', type: 'path', pts: [[x, y - h], [x + h * 0.32, y], [x - h * 0.32, y]], sharp: [0], ramp: fol, tone: 0.8, shade: 0.55, rim: 0.4, texture: 'leaves', seed: sd(), cast: 0.3 });
    else add({ name: 'Little tree', type: 'ellipse', e: { cx: x, cy: y - h * 0.5, rx: h * 0.42, ry: h * 0.48 }, ramp: fol, tone: winter ? 0.2 : 0.8, shade: 0.55, rim: 0.45, texture: 'leaves', seed: sd(), cast: 0.3 });
  }
  if (winter) snowOn(add, r, [[-18, -22.4], [-3, -23.6], [10, -22.4]], { ramp: snowR(pal), th: 1.4, drips: 0 });
  return finish(data, { contact: false, tags: ['tunnel', 'hill', 'train', 'model'] });
}
// A trestle bridge (wooden legs crossing) or a stone arch viaduct, the track on top.
export function modelBridge(seed, q, o, pal) {
  const kind = q.kind ?? 'trestle';
  const { data, add, r, sd } = start(seed, q.name ?? 'Model bridge', { cat: 'Model railway', main: kind === 'trestle' ? pick(pal, 'wood', 'oak') : pick(pal, 'stone', 'stone'), accent: 'slate' });
  const w = 70;
  const h = 34;
  if (kind === 'trestle') {
    for (const x of [-30, -10, 10, 30]) {
      add({ name: 'Trestle leg', type: 'path', pts: [[x - 6, 0], [x - 2, -h], [x + 2, -h], [x + 6, 0], [x + 3.6, 0], [x, -h + 6], [x - 3.6, 0]], soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.9, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd() });
      add({ name: 'Cross brace', type: 'line', pts: [[x - 4.4, -8], [x + 3, -h + 8], [x, -h / 2], [x - 3, -h + 8], [x + 4.4, -8]], soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 1.3, w: 1 });
    }
  } else {
    const v = add({ name: 'Viaduct', type: 'path', pts: [[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0], ...arc(16, 0, 11, 20, 0, -180, 10), ...arc(-16, 0, 11, 20, 0, -180, 10)], soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.8, shade: 0.55, rim: 0.45, texture: 'blocks', seed: sd() });
    for (const x of [-30, 0, 30]) add({ name: 'Pier light', type: 'path', pts: rrect(x - 3, -h + 4, x + 3, 0, 0.6), soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.5, shade: 0.3, clip: v.id });
    add({ name: 'Ivy', type: 'path', pts: lumpPts(r, -30, -h + 12, 5, 9, 0.18, 12), ramp: o.season === 'winter' ? snowR(pal) : pick(pal, 'pine', 'moss'), tone: 0.8, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd() });
  }
  add({ name: 'Deck', type: 'path', pts: rrect(-w / 2 - 2, -h - 3, w / 2 + 2, -h + 1, 0.6), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.7, shade: 0.45, rim: 0.5, texture: 'grain', seed: sd(), cast: 0.35 });
  add({ name: 'Rail', type: 'path', pts: rrect(-w / 2 - 2, -h - 4.6, w / 2 + 2, -h - 3, 0.3), soft: false, ramp: 'slate', tone: 0.5, gloss: 0.5, rim: 0.5 });
  add({ name: 'Guard rail', type: 'line', pts: [[-w / 2, -h - 9], [w / 2, -h - 9]], ramp: pick(pal, 'wood', 'oak'), tone: 1, w: 1 });
  for (const x of [-w / 2, -w / 4, 0, w / 4, w / 2]) add({ name: 'Rail post', type: 'line', pts: [[x, -h - 3], [x, -h - 9]], ramp: pick(pal, 'wood', 'oak'), tone: 1.1, w: 1 });
  if (o.season === 'winter') snowOn(add, r, [[-w / 2 - 2, -h - 4.8], [0, -h - 5.2], [w / 2 + 2, -h - 4.8]], { ramp: snowR(pal), th: 1.2, drips: 2 });
  return finish(data, { contact: false, tags: ['bridge', 'train', 'model'] });
}
// A little model windmill: a round tower, a cap, four sails that turn in the wind, a door.
export function modelWindmill(seed, q, o, pal) {
  const { data, add, r, sd } = start(seed, q.name ?? 'Model windmill', { cat: 'Model houses', main: pick(pal, 'wall', 'cream'), accent: pick(pal, 'roof', 'coral') });
  base(add, r, 26, pal, o.season, { sd: sd() });
  add({ name: 'Tower', type: 'path', pts: [[-10, -2], [-7.4, -34], [7.4, -34], [10, -2]], soft: false, ramp: pick(pal, 'wall', 'cream'), tone: 0.6, shade: 0.55, rim: 0.45, texture: 'speckle', seed: sd() });
  add({ name: 'Cap', type: 'path', pts: [[-9.4, -33], [-7, -39], [0, -43], [7, -39], [9.4, -33]], sharp: [0, 4], ramp: pick(pal, 'roof', 'coral'), tone: 0.6, shade: 0.55, rim: 0.5, texture: 'tiles', seed: sd(), cast: 0.4 });
  add({ name: 'Door', type: 'path', pts: archPts(-3, -11, 3, -2, 6), soft: false, ramp: pick(pal, 'door', 'sky'), tone: 0.7, shade: 0.5 });
  add({ name: 'Window', type: 'ellipse', e: { cx: 0, cy: -22, rx: 2.2, ry: 2.2 }, ...(o.night ? { color: '#ffe6a0' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.6 }), gloss: 0.4 });
  const n0 = data.shapes.length;
  const cx = 0;
  const cy = -36;
  for (let i = 0; i < 4; i++) {
    const a = i * 90 + 45;
    add({ name: 'Sail', type: 'path', pts: turnPts([[1.6, -1.4], [22, -3.6], [22, 3.6], [1.6, 1.4]], a, 0, 0).map(([x, y]) => [cx + x, cy + y]), soft: false, ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.4, texture: 'weave', seed: i + 3, cast: 0.3 });
  }
  add({ name: 'Hub', type: 'ellipse', e: { cx, cy, rx: 2.2, ry: 2.2 }, ramp: pick(pal, 'wood', 'oak'), tone: 0.7, gloss: 0.4 });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  if (o.season === 'winter') snowOn(add, r, [[-9.4, -33.4], [-7, -39.4], [0, -43.4], [7, -39.4], [9.4, -33.4]], { ramp: snowR(pal), th: 1.4 });
  return finish(data, { moves: { kind: 'turn', pivot: [cx, cy], parts, blades: 4, speed: 1.4 }, tags: ['windmill', 'model', 'wind'] });
}
// A pond of mirror glass on a flock base, reeds, a tiny footbridge (ice in winter).
export function modelPond(seed, q, o, pal) {
  const { data, add, r, sd } = start(seed, q.name ?? 'Mirror pond', { cat: 'Model parks', layer: 'back', main: pick(pal, 'glass', 'sky'), accent: pick(pal, 'flock', 'leaf') });
  const winter = o.season === 'winter';
  add({ name: 'Bank', type: 'path', pts: lumpPts(r, 0, -2.6, 34, 4.4, 0.06, 16, 0.4), ramp: winter ? snowR(pal) : pick(pal, 'flock', 'leaf'), tone: winter ? 0.2 : 0.8, shade: 0.45, rim: 0.4, texture: winter ? undefined : 'leaves', seed: sd() });
  add({ name: 'Mirror water', type: 'path', pts: lumpPts(r, 0, -3, 26, 2.6, 0.05, 14), ramp: winter ? 'slate' : pick(pal, 'glass', 'sky'), tone: winter ? 0.2 : 0.4, shade: 0.3, rim: 0.6, gloss: 0.8 });
  add({ name: 'Glint', type: 'line', pts: [[-14, -3.6], [-6, -4]], color: '#ffffff', w: 0.7, alpha: 0.8 });
  for (const x of [-24, -21, 23]) add({ name: 'Reed', type: 'path', pts: [[x - 0.8, -3], [x, -13 - (x % 3)], [x + 0.8, -3]], sharp: [1], ramp: winter ? 'sand' : pick(pal, 'pine', 'moss'), tone: 0.8, shade: 0.4, rim: 0.4 });
  add({ name: 'Cattail', type: 'path', pts: capsule(-21.8, -13.6, -20.2, -9.6), ramp: pick(pal, 'wood', 'oak'), tone: 0.9, shade: 0.4 });
  add({ name: 'Footbridge', type: 'path', pts: [[4, -3], [8, -7.6], [18, -7.6], [22, -3], [19, -3], [16, -5.6], [10, -5.6], [7, -3]], soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.7, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(), cast: 0.3 });
  add({ name: 'Bridge rail', type: 'line', pts: [[7, -11], [9, -12], [17, -12], [19, -11]], ramp: pick(pal, 'wood', 'oak'), tone: 1, w: 0.8 });
  for (const x of [8, 18]) add({ name: 'Rail post', type: 'line', pts: [[x, -7.6], [x, -11.6]], ramp: pick(pal, 'wood', 'oak'), tone: 1.1, w: 0.8 });
  return finish(data, { contact: false, tags: ['pond', 'water', 'model'] });
}

// ---------- the giant hobby things (goofy scale: the model's world) ----------
// A tin of model paint with its brush resting across it, a drip down its side, its label.
export function paintPot(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'roof', 'coral');
  const { data, add, r } = start(seed, q.name ?? 'Giant paint pot', { cat: 'Hobby things', main: 'slate', accent: C });
  add({ name: 'Tin', type: 'path', pts: rrect(-16, -34, 16, 0, 2), soft: false, ramp: 'slate', tone: 0.45, shade: 0.55, rim: 0.55, gloss: 0.55 });
  const lb = add({ name: 'Label', type: 'path', pts: rrect(-16, -26, 16, -8, 0.4), soft: false, ramp: 'cream', tone: 0.15, shade: 0.45, rim: 0.3 });
  add({ name: 'Label stripe', type: 'path', pts: rrect(-16, -24, 16, -20, 0.2), soft: false, ramp: C, tone: 0.5, shade: 0.3, clip: lb.id });
  pict(add, 'drop', -6, -14, 7, { ramp: C, tone: 0.5 });
  word(add, q.word ?? 'RED', 6, -14, 4.4, { ramp: C, tone: 1, w: 0.9 });
  add({ name: 'Rim', type: 'path', pts: rrect(-17, -36.4, 17, -33, 1.4), soft: false, ramp: 'slate', tone: 0.3, shade: 0.4, rim: 0.6, gloss: 0.6, cast: 0.35 });
  add({ name: 'Paint', type: 'path', pts: rrect(-15, -37.4, 15, -35, 1), soft: false, ramp: C, tone: 0.45, shade: 0.3, gloss: 0.6 });
  add({ name: 'Drip', type: 'path', pts: [[10, -35], [12.6, -35], [12.4, -27], [11.3, -24.6], [10.2, -27]], ramp: C, tone: 0.5, shade: 0.4, gloss: 0.5, rim: 0.4 });
  add({ name: 'Brush handle', type: 'path', pts: turnPts(capsule(-30, -40.4, 6, -36.6), -8, -10, -38), ramp: pick(pal, 'wood', 'oak'), tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
  add({ name: 'Ferrule', type: 'path', pts: turnPts(rrect(6, -40.6, 12, -36.4, 0.6), -8, -10, -38), soft: false, ramp: 'slate', tone: 0.4, gloss: 0.6, cast: 0.4 });
  add({ name: 'Bristles', type: 'path', pts: turnPts([[12, -40.6], [20, -41], [23, -38.4], [20, -35.8], [12, -36.4]], -8, -10, -38), ramp: C, tone: 0.5, shade: 0.5, rim: 0.4, cast: 0.4 });
  void r;
  return finish(data, { tags: ['giant', 'paint', 'hobby', 'silly'] });
}
// A giant glue tube, squeezed in the middle, its cap off, a little blob of glue.
export function glueTube(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'blue', 'sky');
  const { data, add, r } = start(seed, q.name ?? 'Giant glue tube', { cat: 'Hobby things', main: C, accent: 'cream' });
  const tube = add({ name: 'Tube', type: 'path', pts: [[-36, -2], [-38, -14], [-34, -16], [-10, -15], [-2, -10], [8, -12], [24, -11], [30, -9], [30, -3], [24, -1.4], [8, -2.6], [-2, -4], [-10, 0], [-34, 0]], sharp: [0, 1, 2], ramp: C, tone: 0.55, shade: 0.55, rim: 0.55, gloss: 0.55 });
  add({ name: 'Crimp', type: 'path', pts: rrect(-40, -16.6, -34, 0.4, 0.6), soft: false, ramp: C, tone: 1, shade: 0.4, texture: 'stripes', seed: 3 });
  add({ name: 'Label', type: 'path', pts: [[-26, -14.6], [-12, -14], [-12, -1.4], [-26, -0.8]], soft: false, ramp: 'cream', tone: 0.15, shade: 0.4, clip: tube.id });
  word(add, 'GLUE', -19, -7.6, 4, { ramp: C, tone: 1.1, w: 0.8 });
  add({ name: 'Nozzle', type: 'path', pts: [[30, -9], [38, -7.4], [38, -4.6], [30, -3]], soft: false, ramp: 'cream', tone: 0.3, shade: 0.4, rim: 0.4 });
  add({ name: 'Glue blob', type: 'path', pts: lumpPts(r, 42, -2, 4, 2.4, 0.12, 10, 0.2), ramp: 'cream', tone: 0.05, shade: 0.3, gloss: 0.8, rim: 0.4 });
  add({ name: 'Cap', type: 'path', pts: [[-52, 0], [-52, -7], [-49, -9], [-43, -9], [-43, 0]], soft: false, ramp: pick(pal, 'roof', 'coral'), tone: 0.6, shade: 0.5, rim: 0.5, texture: 'stripes', seed: 4 });
  return finish(data, { tags: ['giant', 'glue', 'hobby', 'silly'] });
}
// The train controller: a chunky box with a big speed dial, a direction switch, a lamp, its wire trailing off.
export function controller(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'controller', 'slate');
  const { data, add, r } = start(seed, q.name ?? 'Train controller', { cat: 'Hobby things', main: C, accent: pick(pal, 'roof', 'coral') });
  const night = o.night;
  add({ name: 'Wire', type: 'line', pts: [[20, -6], [30, -4], [38, 0], [52, 0]], ramp: 'iron', tone: 1.4, w: 1.6 });
  add({ name: 'Box', type: 'path', pts: [[-22, 0], [-20, -26], [20, -26], [22, 0]], soft: false, ramp: C, tone: 0.75, shade: 0.6, rim: 0.5, gloss: 0.25 });
  add({ name: 'Top panel', type: 'path', pts: rrect(-18, -25, 18, -18, 1), soft: false, ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.4 });
  word(add, 'SPEED', -4, -21.5, 3.2, { ramp: C, tone: 1.2, w: 0.6 });
  add({ name: 'Dial face', type: 'ellipse', e: { cx: -6, cy: -10, rx: 8, ry: 6.4 }, ramp: 'cream', tone: 0.25, shade: 0.4, rim: 0.4 });
  add({ name: 'Dial marks', type: 'line', pts: arc(-6, -10, 6.6, 5.2, 200, 340, 8), ramp: pick(pal, 'roof', 'coral'), tone: 0.6, w: 1 });
  add({ name: 'Knob', type: 'ellipse', e: { cx: -6, cy: -10, rx: 4.6, ry: 4.4 }, ramp: 'iron', tone: 1.1, shade: 0.5, rim: 0.6, gloss: 0.5, cast: 0.45 });
  add({ name: 'Knob pointer', type: 'line', pts: [[-6, -10], [-3, -13.4]], ramp: 'cream', tone: 0.1, w: 1.2 });
  add({ name: 'Switch plate', type: 'path', pts: rrect(6, -15, 16, -5, 1.4), soft: false, ramp: 'slate', tone: 0.6, shade: 0.4, rim: 0.4 });
  add({ name: 'Switch', type: 'path', pts: turnPts(capsule(9.6, -16, 12.4, -9), 20, 11, -10), ramp: pick(pal, 'roof', 'coral'), tone: 0.5, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.4 });
  add({ name: 'Lamp', type: 'ellipse', e: { cx: 15, cy: -21.4, rx: 1.8, ry: 1.8 }, ...(night ? { color: '#b8ffb0' } : { ramp: pick(pal, 'go', 'leaf'), tone: 0.4 }), gloss: 0.6 });
  if (night) {
    halo(add, 15, -21.4, 6, '#b8ffb0', 1);
    data.glow = [glowAt(15, -21, 24, '#a8ffa0', 0.32, 0)];
  }
  void r;
  return finish(data, { tags: ['giant', 'train', 'hobby', 'silly'] });
}
// A pencil pot: a giant cup of pencils and a ruler (the model's world, huge beside it).
export function pencilPot(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'blue', 'sky');
  const { data, add, r } = start(seed, q.name ?? 'Giant pencil pot', { cat: 'Hobby things', main: C, accent: 'butter' });
  const cols = [pick(pal, 'roof', 'coral'), pick(pal, 'paint2', 'butter'), pick(pal, 'flock', 'leaf')];
  [[-8, -64, -12], [2, -70, 4], [10, -60, 14]].forEach(([x, top, a], i) => {
    const T = (pts) => turnPts(pts, a, x, -20);
    add({ name: 'Pencil', type: 'path', pts: T(rrect(x - 3, top + 8, x + 3, -22, 0.6)), soft: false, ramp: cols[i], tone: 0.55, shade: 0.5, rim: 0.5 });
    add({ name: 'Pencil tip', type: 'path', pts: T([[x - 3, top + 8], [x, top], [x + 3, top + 8]]), soft: false, ramp: 'sand', tone: 0.3, shade: 0.4, rim: 0.4 });
    add({ name: 'Lead', type: 'path', pts: T([[x - 1, top + 2.6], [x, top], [x + 1, top + 2.6]]), soft: false, ramp: 'iron', tone: 1.3 });
  });
  add({ name: 'Ruler', type: 'path', pts: turnPts(rrect(-14, -66, -8, -22, 0.6), -18, -11, -22), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, shade: 0.4, rim: 0.4, texture: 'stripes', seed: 5 });
  add({ name: 'Pot', type: 'path', pts: [[-15, 0], [-17, -30], [17, -30], [15, 0]], soft: false, ramp: C, tone: 0.6, shade: 0.6, rim: 0.55, gloss: 0.4 });
  add({ name: 'Pot rim', type: 'path', pts: rrect(-18, -32, 18, -28.6, 1.2), soft: false, ramp: C, tone: 0.4, shade: 0.4, rim: 0.6, gloss: 0.4, cast: 0.35 });
  pict(add, 'star', 0, -15, 12, { ramp3: pick(pal, 'paint2', 'butter'), tone: 0.3 });
  void r;
  return finish(data, { tags: ['giant', 'hobby', 'silly'] });
}
// The model kit's box: a cardboard box with a picture of a little train on its lid, its lid propped against it.
export function kitBox(seed, q, o, pal) {
  const { data, add, r, sd } = start(seed, q.name ?? 'Model kit box', { cat: 'Hobby things', main: 'paper', accent: pick(pal, 'roof', 'coral') });
  add({ name: 'Lid', type: 'path', pts: turnPts(rrect(-44, -46, 0, -6, 1), -10, -22, -6), soft: false, ramp: pick(pal, 'blue', 'sky'), tone: 0.55, shade: 0.5, rim: 0.5 });
  const pic = add({ name: 'Lid picture', type: 'path', pts: turnPts(rrect(-40, -42, -4, -16, 0.6), -10, -22, -6), soft: false, ramp: 'sky', tone: 0.3, shade: 0.3 });
  add({ name: 'Picture hill', type: 'path', pts: turnPts([[-40, -16], [-34, -24], [-24, -27], [-12, -22], [-4, -18], [-4, -16]], -10, -22, -6), ramp: pick(pal, 'flock', 'leaf'), tone: 0.6, shade: 0.4, clip: pic.id });
  pict(add, 'train', -22, -27, 16, { ramp: 'cream', ramp2: pick(pal, 'roof', 'coral'), tone: 0.4 });
  add({ name: 'Box', type: 'path', pts: rrect(-6, -26, 40, 0, 1), soft: false, ramp: 'paper', tone: 0.45, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd() });
  add({ name: 'Box band', type: 'path', pts: rrect(-6, -20, 40, -14, 0.2), soft: false, ramp: pick(pal, 'roof', 'coral'), tone: 0.5, shade: 0.3 });
  word(add, 'KIT', 17, -17, 4, { ramp: 'cream', tone: 0.1, w: 0.9 });
  add({ name: 'Sprue', type: 'path', pts: rrect(2, -32, 34, -26, 0.8), soft: false, ramp: pick(pal, 'controller', 'slate'), tone: 0.6, shade: 0.4, rim: 0.4, texture: 'blocks', seed: sd(), cast: 0.4 });
  void r;
  return finish(data, { tags: ['giant', 'hobby', 'box'] });
}
