// The Nature greens pack's made things (docs/library.md): fences, gates, signs, benches, bridges, lamps and
// lanterns, birdhouses, picnic things, swings, wells, carts, barrels and crates, statues, arches, haystacks,
// scarecrows, beehives, pinwheels. Each a family with styles (a theme picks the ones that fit it and its own
// ramps), drawn in the studio's piece format for the game's painter, seeded, never Math.random. Wood shows its
// grain, stone its blocks, roofs their tiles, cloth its folds, baskets their weave; lit glass glows, and a lamp's
// night look is brighter with a halo and a bigger pool of light. Seasons: snow on what's outdoors in winter,
// fallen leaves in autumn.
import { start, finish, rrect, ribbonOf, spine, loop, oval, snowOn, snowMound, footTuft, litter, bloom, leaf, lerp, DEG, unionPts, lumpPts, leafPts, rosette, hollySprig } from './kit.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const sd = (r) => r.int(1, 99);
const snowR = (pal) => pal.snow ?? 'sky';

// A plank (a board seen face on): its grain, a soft top light; `seam` adds a deep line along it.
function plank(add, r, x0, y0, x1, y1, ramp, { tone = 1, rad = 1, cast = 0, name = 'Plank', clip } = {}) {
  return add({ name, type: 'path', pts: rrect(x0, y0, x1, y1, rad), soft: false, ramp, tone, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r), cast, clip });
}
// A round post (a peg, a pole), its top rounded or pointed.
function post(add, r, x, w, h, ramp, { top = 'round', tone = 1.1, cast = 0, name = 'Post', y0 = 0 } = {}) {
  const pts = top === 'point'
    ? [[x - w / 2, y0], [x - w / 2, y0 - h + w * 0.6], [x, y0 - h], [x + w / 2, y0 - h + w * 0.6], [x + w / 2, y0]]
    : top === 'flat'
      ? [[x - w / 2, y0], [x - w / 2, y0 - h], [x + w / 2, y0 - h], [x + w / 2, y0]]
      : [[x - w / 2, y0], [x - w / 2, y0 - h + w * 0.45], [x - w * 0.3, y0 - h + w * 0.08], [x, y0 - h], [x + w * 0.3, y0 - h + w * 0.08], [x + w / 2, y0 - h + w * 0.45], [x + w / 2, y0]];
  return add({ name, type: 'path', pts, sharp: top === 'point' ? [0, 2, 4] : top === 'flat' ? [0, 1, 2, 3] : [0, pts.length - 1], soft: top !== 'flat', ramp, tone, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r), cast });
}
// A nail head (a small soft round, its glint).
const nail = (add, x, y, ramp = 'iron') => add({ name: 'Nail', type: 'ellipse', e: { cx: x, cy: y, rx: 0.9, ry: 0.9 }, ramp, tone: 1.4, shade: 0.4, gloss: 0.6, outline: false });
// A flowering vine along a line (a fence's rail, an arch): a soft wavy stem, leaves either side, a flower or two.
export function vineAlong(add, r, pts, pal, { flowers = 2, leaves = 6 } = {}) {
  const wav = pts.map(([x, y], i) => [x, y + sin(i * 1.7 + r() * 2) * 1.2]);
  add({ name: 'Vine', type: 'line', pts: wav, ramp: pal.leaf, tone: 2.4, w: 1.2 });
  for (let k = 0; k < leaves; k++) {
    const [x, y] = wav[min(wav.length - 1, round((k + 0.5) * (wav.length / leaves)))];
    leaf(add, x, y, r.range(5.5, 7), 2.4, (k % 2 ? -50 : -130) + r.range(-20, 20), pal.leaf, { tone: 0.7 + (k % 3) * 0.2, rib: false, cast: 0.25 });
  }
  for (let k = 0; k < flowers; k++) {
    const [x, y] = wav[min(wav.length - 1, round((k + 0.7) * (wav.length / (flowers + 0.4))))];
    bloom(add, r, x, y - 1, r.range(3, 3.6), 'wild', pal.bloom, { tone: 0.45, sq: 0.85 });
  }
}

// ---------- fences and gates ----------
// A length of fence: picket, rail (split rails on posts), wattle (woven wands), stone (a dry wall), bamboo.
export function fence(seed, { pal, style = 'picket', season = 'all', w, name, vine = false } = {}) {
  const woodR = style === 'picket' ? pal.paint ?? pal.wood : pal.wood;
  const { data, add, r } = start(seed, name ?? 'Fence', { cat: 'Fences', main: style === 'stone' ? pal.stone : woodR, accent: pal.leaf });
  const W = w ?? 52;
  const tops = [];
  if (style === 'picket') {
    plank(add, r, -W / 2, -18.5, W / 2, -15, woodR, { tone: 1.5, name: 'Rail' });
    plank(add, r, -W / 2, -8.5, W / 2, -5, woodR, { tone: 1.5, name: 'Rail' });
    const n = 6;
    for (let k = 0; k < n; k++) {
      const x = -W / 2 + 4 + (k * (W - 8)) / (n - 1);
      const h = 25 + (k % 2 ? 0 : 1.5) + r.range(-0.6, 0.6);
      post(add, r, x, 5.2, h, woodR, { top: 'point', tone: 0.8 + (k % 3) * 0.1, cast: 0.4, name: 'Picket' });
      tops.push([x, -h]);
    }
    if (vine) vineAlong(add, r, Array.from({ length: 9 }, (_, i) => [-W / 2 + 2 + (i * (W - 4)) / 8, -17 + sin(i) * 1.5]), pal, { flowers: 2, leaves: 7 });
    if (season === 'winter') for (const [x, y] of tops) snowOn(add, r, [[x - 2.6, y + 2.6], [x, y + 0.2], [x + 2.6, y + 2.6]], { th: 1.8, ramp: snowR(pal), drips: 0, name: 'Snow cap' });
  } else if (style === 'rail') {
    const xs = [-W / 2 + 3, 0, W / 2 - 3];
    const railA = add({ name: 'Rail', type: 'path', pts: [[-W / 2 - 2, -20], [W / 2 + 2, -18.5], [W / 2 + 2, -15], [-W / 2 - 2, -16.4]], soft: false, ramp: woodR, tone: 1, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r) });
    const railB = add({ name: 'Rail', type: 'path', pts: [[-W / 2 - 2, -10.5], [W / 2 + 2, -9.4], [W / 2 + 2, -6], [-W / 2 - 2, -7]], soft: false, ramp: woodR, tone: 1.1, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r) });
    for (const [rl, y] of [[railA, -17.6], [railB, -8.3]]) add({ name: 'Rail grain', type: 'line', pts: [[-W / 2, y], [-W / 6, y + 0.4], [W / 6, y - 0.3], [W / 2, y + 0.3]], ramp: woodR, tone: 2.8, w: 0.7, clip: rl.id });
    for (const [x, y] of [[-W / 2 - 2, -18.2], [W / 2 + 2, -16.8], [-W / 2 - 2, -8.8], [W / 2 + 2, -7.7]]) add({ name: 'Rail end', type: 'ellipse', e: { cx: x, cy: y, rx: 1.3, ry: 1.9 }, ramp: pal.cut ?? 'oak', tone: 0.7, shade: 0.4, rim: 0.3 });
    for (const x of xs) {
      post(add, r, x, 6.2, 27, woodR, { top: 'round', tone: 0.9, cast: 0.45 });
      tops.push([x, -27]);
    }
    if (vine) vineAlong(add, r, Array.from({ length: 9 }, (_, i) => [-W / 2 + (i * W) / 8, -18 + (i / 8) * 1.5]), pal, { flowers: 2, leaves: 6 });
    if (season === 'winter') {
      snowOn(add, r, [[-W / 2 - 2, -20], [0, -19.2], [W / 2 + 2, -18.5]], { th: 2, ramp: snowR(pal), drips: 2 });
      for (const [x, y] of tops) snowOn(add, r, [[x - 3.1, y + 2.2], [x, y], [x + 3.1, y + 2.2]], { th: 2, ramp: snowR(pal), drips: 0, name: 'Snow cap' });
    }
  } else if (style === 'wattle') {
    const panel = add({ name: 'Woven wands', type: 'path', pts: [[-W / 2, -2], [-W / 2, -20], [-W / 4, -21.5], [0, -20.6], [W / 4, -21.6], [W / 2, -20], [W / 2, -2]], sharp: [0, 6], ramp: woodR, tone: 0.95, shade: 0.6, rim: 0.4, texture: 'weave', seed: sd(r) });
    for (let k = 0; k < 4; k++) add({ name: 'Wand', type: 'line', pts: [[-W / 2, -5 - k * 4.4], [-W / 4, -6.4 - k * 4.4], [0, -5 - k * 4.4], [W / 4, -6.2 - k * 4.4], [W / 2, -5 - k * 4.4]], ramp: woodR, tone: 2.6, w: 0.8, clip: panel.id });
    for (const x of [-W / 2 + 1, -W / 6, W / 6, W / 2 - 1]) {
      post(add, r, x, 3.6, 25 + r.range(-1, 1), woodR, { top: 'point', tone: 1.2, cast: 0.35, name: 'Stake' });
      tops.push([x, -25]);
    }
    if (season === 'winter') snowOn(add, r, [[-W / 2, -20.5], [-W / 4, -22], [0, -21.2], [W / 4, -22], [W / 2, -20.5]], { th: 2.6, ramp: snowR(pal), drips: 2 });
  } else if (style === 'bamboo') {
    const poleR = pal.bamboo ?? pal.leaf;
    add({ name: 'Cross pole', type: 'path', pts: rrect(-W / 2 - 1, -17.5, W / 2 + 1, -14.5, 1.5), soft: false, ramp: poleR, tone: 1.2, shade: 0.5, rim: 0.45, gloss: 0.3 });
    const n = 7;
    for (let k = 0; k < n; k++) {
      const x = -W / 2 + 3.5 + (k * (W - 7)) / (n - 1);
      const h = 23 + (k % 2) * 3 + r.range(-0.6, 0.6);
      const p = add({ name: 'Bamboo pole', type: 'path', pts: rrect(x - 2.6, -h, x + 2.6, 0, 1.4), soft: false, ramp: poleR, tone: 0.75 + (k % 2) * 0.2, shade: 0.55, rim: 0.5, gloss: 0.35, cast: 0.35 });
      add({ name: 'Node', type: 'line', pts: [[x - 2.6, -h * 0.42], [x + 2.6, -h * 0.42]], ramp: poleR, tone: 2.6, w: 0.8, clip: p.id });
      add({ name: 'Cut top', type: 'ellipse', e: { cx: x, cy: -h + 0.6, rx: 2.2, ry: 0.8 }, ramp: poleR, tone: 2.2, shade: 0, outline: false, clip: p.id });
      tops.push([x, -h]);
    }
    for (const x of [-W / 2 + 3.5, W / 2 - 3.5]) add({ name: 'Rope tie', type: 'path', pts: rrect(x - 3.2, -18.5, x + 3.2, -13.8, 1.2), soft: false, ramp: pal.rope ?? 'sand', tone: 0.7, shade: 0.45, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.35 });
    if (season === 'winter') for (const [x, y] of tops) snowOn(add, r, [[x - 2.8, y + 0.8], [x, y - 0.2], [x + 2.8, y + 0.8]], { th: 1.8, ramp: snowR(pal), drips: 0, name: 'Snow cap' });
  } else {
    // a dry stone wall: courses of blocks, a rounded coping, moss and a fern in its cracks
    const wall = add({ name: 'Stone wall', type: 'path', pts: [[-W / 2, 0], [-W / 2, -15], [-W / 2 + 3, -18], [0, -19], [W / 2 - 3, -18], [W / 2, -15], [W / 2, 0]], sharp: [0, 6], ramp: pal.stone, tone: 1, shade: 0.65, rim: 0.45, texture: 'blocks', seed: sd(r) });
    add({ name: 'Coping', type: 'path', pts: rrect(-W / 2 - 1.5, -21.5, W / 2 + 1.5, -16.5, 2.5), soft: false, ramp: pal.stone, tone: 0.6, shade: 0.55, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.45 });
    add({ name: 'Wall foot shade', type: 'path', pts: [[-W / 2, 0], [W / 2, 0], [W / 2, -4], [-W / 2, -3]], ramp: pal.stone, tone: 3, shade: 0, alpha: 0.35, outline: false, blur: 1, clip: wall.id });
    if (season === 'winter') snowOn(add, r, [[-W / 2 - 1.5, -21], [0, -21.8], [W / 2 + 1.5, -21]], { th: 2.8, ramp: snowR(pal), drips: 2 });
    else if (pal.moss) add({ name: 'Moss', type: 'path', pts: [[-W * 0.3, -21.6], [-W * 0.15, -22.8], [0, -22], [-W * 0.08, -19.6], [-W * 0.22, -18.4]], ramp: pal.moss, tone: 0.8, shade: 0.45, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.35 });
  }
  if (season === 'autumn') litter(add, r, 0, W, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 4);
  else if (season !== 'winter') footTuft(add, r, W * 0.3, 10, 7, pal.grass ?? pal.leaf, { tone: 0.75 });
  data.contact = { w: W + 4, a: 0.26 };
  return finish(data, { season });
}
// A garden gate between two posts: its frame, slats, a brace, iron hinges and latch; it swings on its hinges.
export function gate(seed, { pal, season = 'all', name, arch = false } = {}) {
  const woodR = pal.paint ?? pal.wood;
  const { data, add, r } = start(seed, name ?? 'Garden gate', { cat: 'Gates', main: woodR, accent: pal.metal ?? 'iron' });
  const W = 30;
  post(add, r, -W / 2 - 3.6, 7, 36, pal.wood, { top: 'flat', tone: 1.1 });
  post(add, r, W / 2 + 3.6, 7, 36, pal.wood, { top: 'flat', tone: 1.1 });
  for (const x of [-W / 2 - 3.6, W / 2 + 3.6]) add({ name: 'Post cap', type: 'ellipse', e: { cx: x, cy: -37.5, rx: 4.2, ry: 3 }, ramp: pal.wood, tone: 0.7, shade: 0.5, rim: 0.5, gloss: 0.25, cast: 0.4 });
  const frame = add({ name: 'Gate', type: 'path', pts: [[-W / 2, -3], [-W / 2, -24], [-W / 4, -26.4], [0, -27.2], [W / 4, -26.4], [W / 2, -24], [W / 2, -3]], sharp: [0, 1, 5, 6], ramp: woodR, tone: 1.45, shade: 0.6, rim: 0.4, outline: true });
  for (let k = 0; k < 5; k++) {
    const x = -W / 2 + 3 + (k * (W - 6)) / 4;
    const top = -24 - 3.2 * sin(PI * ((x + W / 2) / W));
    add({ name: 'Slat', type: 'path', pts: rrect(x - 2.3, top, x + 2.3, -3.5, 1), soft: false, ramp: woodR, tone: 0.85, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r), clip: frame.id, cast: 0.3 });
  }
  plank(add, r, -W / 2, -21, W / 2, -17.6, woodR, { tone: 0.7, cast: 0.45, name: 'Top rail' });
  plank(add, r, -W / 2, -9.6, W / 2, -6.2, woodR, { tone: 0.7, cast: 0.45, name: 'Bottom rail' });
  add({ name: 'Brace', type: 'path', pts: [[-W / 2 + 1, -8], [-W / 2 + 4.5, -8], [W / 2 - 1, -18.8], [W / 2 - 4.5, -18.8]], soft: false, ramp: woodR, tone: 0.75, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.4 });
  for (const y of [-19.3, -7.9]) add({ name: 'Hinge', type: 'path', pts: rrect(-W / 2 - 2.5, y - 1.3, -W / 2 + 6, y + 1.3, 1), soft: false, ramp: pal.metal ?? 'iron', tone: 1.4, shade: 0.4, rim: 0.4, gloss: 0.4, cast: 0.4 });
  add({ name: 'Latch', type: 'path', pts: rrect(W / 2 - 3, -15, W / 2 + 4.5, -12.4, 1), soft: false, ramp: pal.metal ?? 'iron', tone: 1.2, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.4 });
  if (arch) vineAlong(add, r, Array.from({ length: 8 }, (_, i) => [-W / 2 - 3 + (i * (W + 6)) / 7, -36 - sin((i / 7) * PI) * 6]), pal, { flowers: 2, leaves: 6 });
  if (season === 'winter') {
    snowOn(add, r, [[-W / 2 + 1, -24.4], [-W / 4, -27], [0, -27.8], [W / 4, -27], [W / 2 - 1, -24.4]], { th: 2.2, ramp: snowR(pal), drips: 2 });
    for (const x of [-W / 2 - 3.6, W / 2 + 3.6]) snowOn(add, r, [[x - 4.2, -38], [x, -40.2], [x + 4.2, -38]], { th: 2.2, ramp: snowR(pal), drips: 0, name: 'Snow cap' });
  } else footTuft(add, r, -W / 2 - 6, 9, 7, pal.grass ?? pal.leaf, { tone: 0.75 });
  data.contact = { w: W + 16, a: 0.26 };
  return finish(data, { season, moves: { kind: 'hinge', pivot: [-W / 2, -14], open: 95, swing: 'away' } });
}

// ---------- signs ----------
// A signpost (arrow boards pointing two ways, little painted pictures on them) or a notice board (a little roof,
// pinned notes).
export function sign(seed, { pal, style = 'arrows', season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? (style === 'board' ? 'Notice board' : 'Signpost'), { cat: 'Signs', main: pal.wood, accent: pal.paint ?? 'cream' });
  const woodR = pal.wood;
  let snowEdges = [];
  if (style === 'board') {
    post(add, r, -15, 4.4, 40, woodR, { top: 'flat', tone: 1.2 });
    post(add, r, 15, 4.4, 40, woodR, { top: 'flat', tone: 1.2 });
    const board = add({ name: 'Board', type: 'path', pts: rrect(-18, -33, 18, -12, 1.6), soft: false, ramp: woodR, tone: 0.8, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
    add({ name: 'Frame shade', type: 'path', pts: rrect(-16.2, -31.2, 16.2, -13.8, 1), soft: false, ramp: woodR, tone: 2, shade: 0, alpha: 0.5, outline: false, clip: board.id });
    const roof = add({ name: 'Roof', type: 'path', pts: [[-22, -35], [-15, -42.5], [15, -42.5], [22, -35], [20, -33.2], [-20, -33.2]], sharp: [0, 3, 4, 5], ramp: pal.roof ?? 'coral', tone: 0.9, shade: 0.6, rim: 0.5, texture: 'tiles', seed: sd(r), cast: 0.45 });
    void roof;
    const notes = [[-13, -29.5, 9, 10, -4, 'paper'], [-1.6, -30.5, 8, 7.5, 3, pal.note ?? 'butter'], [8.4, -28.5, 7.5, 11, -2, 'paper']];
    for (const [x, y, w, h, a, ramp] of notes) {
      const pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([px, py]) => [x + (px - x) * cos(a * DEG) - (py - y) * sin(a * DEG), y + (px - x) * sin(a * DEG) + (py - y) * cos(a * DEG)]);
      const note = add({ name: 'Note', type: 'path', pts, soft: false, ramp, tone: 0.35, shade: 0.35, rim: 0.3, texture: 'folds', seed: sd(r), cast: 0.45 });
      for (let k = 0; k < 2; k++) add({ name: 'Writing', type: 'line', pts: [[x + 1.8, y + 2.8 + k * 2.4], [x + w * 0.75, y + 2.8 + k * 2.4 + a * 0.05]], ramp: pal.ink ?? 'indigo', tone: 2, w: 0.7, clip: note.id });
      add({ name: 'Pin', type: 'ellipse', e: { cx: x + w / 2, cy: y + 1, rx: 1.1, ry: 1.1 }, ramp: pal.pin ?? 'coral', tone: 0.8, shade: 0.4, gloss: 0.6, cast: 0.4 });
    }
    snowEdges = [[[-22, -35.4], [-15, -43], [15, -43], [22, -35.4]]];
  } else {
    const p = post(add, r, 0, 5, 46, woodR, { top: 'point', tone: 1.15 });
    void p;
    const arrow = (y, dir, len, tone, icon) => {
      const x0 = dir > 0 ? -5 : 5;
      const x1 = x0 + dir * len;
      const pts = [[x0, y - 4.4], [x1 - dir * 4.6, y - 4.4], [x1, y], [x1 - dir * 4.6, y + 4.4], [x0, y + 4.4]];
      const b = add({ name: 'Arrow board', type: 'path', pts: dir > 0 ? pts : pts.slice().reverse(), sharp: [0, 2, 4], ramp: woodR, tone, shade: 0.55, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.45 });
      const cx = (x0 + x1) / 2 - dir * 1.5;
      if (icon === 'flower') {
        bloom(add, r, cx, y, 2.6, 'wild', pal.bloom ?? 'rose', { tone: 0.5, sq: 1, cast: 0 });
      } else if (icon === 'house') {
        add({ name: 'Little house', type: 'path', pts: [[cx - 2.6, y + 2.6], [cx - 2.6, y - 0.6], [cx, y - 3.2], [cx + 2.6, y - 0.6], [cx + 2.6, y + 2.6]], sharp: [0, 1, 2, 3, 4], soft: false, ramp: pal.paint ?? 'cream', tone: 0.3, shade: 0.3, outline: false, clip: b.id });
      } else {
        add({ name: 'Painted leaf', type: 'path', pts: leafPts(cx - 3, y + 0.5, 6, 2.2, -15), sharp: [0, 4], ramp: pal.leaf, tone: 0.5, shade: 0.3, outline: false, clip: b.id });
      }
      nail(add, dir > 0 ? x0 + 2.2 : x0 - 2.2, y, pal.metal ?? 'iron');
      return b;
    };
    arrow(-36, 1, 22, 0.75, r.pick(['flower', 'leaf']));
    arrow(-25, -1, 19, 0.95, 'house');
    snowEdges = [[[-3, -45], [0, -47.2], [3, -45]], [[-4, -40.2], [6, -40.6], [14, -40.5]]];
    if (season !== 'winter') footTuft(add, r, 0, 12, 8, pal.grass ?? pal.leaf, { tone: 0.75 });
  }
  if (season === 'winter') for (const e of snowEdges) snowOn(add, r, e, { th: 2.2, ramp: snowR(pal), drips: 1 });
  if (season === 'autumn') litter(add, r, 0, 28, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 3);
  data.contact = { w: style === 'board' ? 44 : 22, a: 0.28 };
  return finish(data, { season, moves: style === 'arrows' ? undefined : undefined });
}

// ---------- benches ----------
// A bench to sit on: slatted wood with a back, a log bench (a split log on two stumps), a stone slab bench.
export function bench(seed, { pal, style = 'wood', season = 'all', name } = {}) {
  const woodR = style === 'stone' ? pal.stone : pal.paint ?? pal.wood;
  const { data, add, r } = start(seed, name ?? 'Bench', { cat: 'Benches', main: woodR, accent: pal.metal ?? 'iron' });
  const W = 46;
  let seatEdge;
  if (style === 'wood') {
    // back legs, back slats, seat, front legs, arms
    for (const x of [-W / 2 + 4, W / 2 - 4]) add({ name: 'Back leg', type: 'path', pts: rrect(x - 1.8, -30, x + 1.8, 0, 0.8), soft: false, ramp: woodR, tone: 1.6, shade: 0.5, rim: 0.3, texture: 'grain', seed: sd(r) });
    plank(add, r, -W / 2 + 1, -29, W / 2 - 1, -24.6, woodR, { tone: 0.9, name: 'Back slat', cast: 0.35 });
    plank(add, r, -W / 2 + 1, -22.6, W / 2 - 1, -18.4, woodR, { tone: 1, name: 'Back slat', cast: 0.35 });
    plank(add, r, -W / 2 - 1, -13.2, W / 2 + 1, -9.6, woodR, { tone: 0.75, name: 'Seat', cast: 0.4 });
    add({ name: 'Seat front', type: 'path', pts: rrect(-W / 2 - 1, -10, W / 2 + 1, -7.6, 0.8), soft: false, ramp: woodR, tone: 1.4, shade: 0.4, rim: 0.2, texture: 'grain', seed: sd(r) });
    for (const x of [-W / 2 + 3, W / 2 - 3]) add({ name: 'Leg', type: 'path', pts: rrect(x - 2, -8, x + 2, 0, 0.8), soft: false, ramp: woodR, tone: 1.1, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.3 });
    for (const s of [-1, 1]) add({ name: 'Arm', type: 'path', pts: s < 0 ? [[-W / 2 - 2.6, -17.5], [-W / 2 + 6, -17.5], [-W / 2 + 6, -15], [-W / 2 - 1.5, -15], [-W / 2 - 1.5, -10]] : [[W / 2 + 2.6, -17.5], [W / 2 - 6, -17.5], [W / 2 - 6, -15], [W / 2 + 1.5, -15], [W / 2 + 1.5, -10]], sharp: [1, 2], ramp: woodR, tone: 0.8, shade: 0.5, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.4 });
    for (const x of [-W / 2 + 4, W / 2 - 4]) {
      nail(add, x, -26.8, pal.metal ?? 'iron');
      nail(add, x, -20.5, pal.metal ?? 'iron');
    }
    seatEdge = [[-W / 2 - 1, -13.2], [0, -13.4], [W / 2 + 1, -13.2]];
  } else if (style === 'log') {
    for (const x of [-W / 2 + 7, W / 2 - 7]) {
      const s = add({ name: 'Stump leg', type: 'path', pts: [[x - 6.4, 0], [x - 5.5, -2], [x - 5.2, -11], [x + 5.2, -11], [x + 5.5, -2], [x + 6.6, 0]], sharp: [0, 5], ramp: pal.wood, tone: 1.15, shade: 0.6, rim: 0.4, texture: 'grain', seed: sd(r) });
      add({ name: 'Bark ridge', type: 'line', pts: [[x - 1.5, -10], [x - 1.8, -5], [x - 2.4, -0.5]], ramp: pal.wood, tone: 2.9, w: 0.8, clip: s.id });
    }
    for (const x of [-W / 2 - 1.6, W / 2 + 1.6]) add({ name: 'End grain', type: 'ellipse', e: { cx: x, cy: -13.4, rx: 2, ry: 3.6 }, ramp: pal.cut ?? 'oak', tone: 0.6, shade: 0.4, rim: 0.3 });
    const seat = add({ name: 'Split log seat', type: 'path', pts: [[-W / 2 - 2, -10], [-W / 2 - 3, -14], [-W / 2 + 2, -17], [W / 2 - 2, -17], [W / 2 + 3, -14], [W / 2 + 2, -10]], sharp: [0, 5], ramp: pal.wood, tone: 1, shade: 0.65, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.45 });
    add({ name: 'Flat top', type: 'path', pts: rrect(-W / 2 - 1, -17.6, W / 2 + 1, -15, 1.3), soft: false, ramp: pal.cut ?? 'oak', tone: 0.5, shade: 0.35, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.3 });
    add({ name: 'Bark ridge', type: 'line', pts: [[-W / 2 + 2, -12.5], [0, -12.8], [W / 2 - 3, -12.4]], ramp: pal.wood, tone: 2.8, w: 0.8, clip: seat.id });
    if (pal.moss && season !== 'winter') add({ name: 'Moss', type: 'path', pts: [[W / 2 - 9, -10.2], [W / 2 - 5, -11.5], [W / 2 + 1, -10.8], [W / 2 - 1, -8.6], [W / 2 - 7, -8.8]], ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    if (season !== 'winter') for (const [i, mx] of [-W / 2 + 14, -W / 2 + 17.5].entries()) {
      const hh = i ? 4.5 : 6.5;
      add({ name: 'Mushroom stem', type: 'path', pts: rrect(mx - 1, -hh * 0.7, mx + 1, 0, 0.6), soft: false, ramp: pal.stem ?? 'cream', tone: 0.5, shade: 0.4, rim: 0.3 });
      add({ name: 'Mushroom cap', type: 'path', pts: [[mx - hh * 0.5, -hh * 0.6], [mx - hh * 0.35, -hh * 0.95], [mx, -hh * 1.08], [mx + hh * 0.35, -hh * 0.95], [mx + hh * 0.5, -hh * 0.6]], sharp: [0, 4], ramp: pal.cap ?? 'coral', tone: 0.75, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.4 });
    }
    seatEdge = [[-W / 2 - 1, -17.6], [0, -17.8], [W / 2 + 1, -17.6]];
  } else {
    for (const x of [-W / 2 + 7, W / 2 - 7]) add({ name: 'Stone block', type: 'path', pts: rrect(x - 5, -10, x + 5, 0, 1.5), soft: false, ramp: pal.stone, tone: 1.2, shade: 0.6, rim: 0.4, texture: 'speckle', seed: sd(r) });
    add({ name: 'Stone slab', type: 'path', pts: rrect(-W / 2 - 2, -15, W / 2 + 2, -9.6, 2.2), soft: false, ramp: pal.stone, tone: 0.75, shade: 0.55, rim: 0.5, gloss: 0.12, texture: 'speckle', seed: sd(r), cast: 0.45 });
    if (pal.moss && season !== 'winter') add({ name: 'Moss', type: 'path', pts: [[-W / 2 - 2, -12], [-W / 2 + 4, -15.6], [-W / 2 + 10, -15.4], [-W / 2 + 6, -13.4], [-W / 2, -10]], ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    seatEdge = [[-W / 2 - 2, -15], [0, -15.3], [W / 2 + 2, -15]];
  }
  if (season === 'winter') snowOn(add, r, seatEdge, { th: 2.8, ramp: snowR(pal), drips: 2 });
  else if (season === 'autumn') {
    for (let k = 0; k < 2; k++) add({ name: 'Leaf on the seat', type: 'path', pts: leafPts(-8 + k * 13 + r.range(-2, 2), seatEdge[1][1] - 0.6, 6, 2.2, k ? -170 : -10, 0.4).map(([x, y]) => [x, seatEdge[1][1] - 0.8 + (y - seatEdge[1][1]) * 0.5]), sharp: [0, 4], ramp: k ? pal.autumn2 ?? 'butter' : pal.autumn ?? 'peach', tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.3 });
    litter(add, r, 0, W, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 3);
  } else footTuft(add, r, W / 2 - 1, 8, 6, pal.grass ?? pal.leaf, { tone: 0.75 });
  data.contact = { w: W + 6, a: 0.3 };
  return finish(data, { season, tags: ['sit'] });
}

// ---------- bridges ----------
// A little arched footbridge: its arched deck beam with plank ends, rails on posts, a handrail; snow on it in
// winter.
export function bridge(seed, { pal, season = 'all', name, style = 'wood' } = {}) {
  const woodR = pal.paint ?? pal.wood;
  const { data, add, r } = start(seed, name ?? 'Footbridge', { cat: 'Bridges', main: woodR, accent: pal.wood });
  const W = 84;
  const rise = 10;
  const arc = (k, y0 = 0) => Array.from({ length: k + 1 }, (_, i) => {
    const t = i / k;
    return [lerp(-W / 2, W / 2, t), y0 - rise * sin(PI * t)];
  });
  const top = arc(12, -6);
  const bot = arc(12, 0).reverse().map(([x, y]) => [x, y + 2]);
  const beam = add({ name: 'Deck beam', type: 'path', pts: [...top, ...bot], sharp: [0, 12, 13, 25], ramp: style === 'stone' ? pal.stone : pal.wood, tone: 1.1, shade: 0.65, rim: 0.45, texture: style === 'stone' ? 'blocks' : 'grain', seed: sd(r) });
  for (let k = 1; k < 12; k++) {
    const [x, y] = top[k];
    add({ name: 'Plank end', type: 'line', pts: [[x, y + 0.4], [x, y + 4.6]], ramp: pal.wood, tone: 2.6, w: 0.8, clip: beam.id });
  }
  add({ name: 'Deck top', type: 'path', pts: [...arc(12, -7.4), ...arc(12, -5.6).reverse()], sharp: [0, 12, 13, 25], ramp: pal.cut ?? woodR, tone: 0.55, shade: 0.4, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.3 });
  const postsX = [-W / 2 + 5, -W / 4, 0, W / 4, W / 2 - 5];
  const handTop = postsX.map((x) => [x, -6 - rise * sin(PI * ((x + W / 2) / W)) - 17]);
  for (const [i, x] of postsX.entries()) {
    const y = -6 - rise * sin(PI * ((x + W / 2) / W));
    post(add, r, x, 3.8, 19 + (i === 0 || i === 4 ? 2 : 0), woodR, { top: i === 0 || i === 4 ? 'round' : 'flat', y0: y + 1, tone: 0.95, cast: 0.35 });
  }
  const hand = [...handTop.map(([x, y]) => [x, y - 1.6]), ...handTop.slice().reverse().map(([x, y]) => [x, y + 1.6])];
  add({ name: 'Handrail', type: 'path', pts: hand, sharp: [0, 4, 5, 9], ramp: woodR, tone: 0.75, shade: 0.5, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.4 });
  const mid = handTop.map(([x, y]) => [x, y + 8]);
  add({ name: 'Middle rail', type: 'path', pts: [...mid.map(([x, y]) => [x, y - 1.1]), ...mid.slice().reverse().map(([x, y]) => [x, y + 1.1])], sharp: [0, 4, 5, 9], ramp: woodR, tone: 1.05, shade: 0.5, rim: 0.4, cast: 0.35 });
  if (season === 'winter') {
    snowOn(add, r, handTop.map(([x, y]) => [x, y - 1.4]), { th: 2.2, ramp: snowR(pal), drips: 2 });
    snowOn(add, r, arc(8, -7.4), { th: 2.6, ramp: snowR(pal), drips: 0, name: 'Snow on the deck' });
  } else if (season === 'autumn') litter(add, r, 0, W * 0.6, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 3);
  else {
    footTuft(add, r, -W / 2 + 2, 10, 8, pal.grass ?? pal.leaf, { tone: 0.75 });
    footTuft(add, r, W / 2 - 2, 10, 8, pal.grass ?? pal.leaf, { tone: 0.75 });
  }
  data.contact = { w: W + 4, a: 0.24 };
  return finish(data, { season, tags: ['walk on'] });
}

// ---------- lamps and lanterns ----------
// A lamp: an iron lamp post (a cage of glass, a cap, a flame), a wooden post with a hanging lantern, a stone
// lantern, a mushroom lamp, a crystal lamp. `night` makes its lit look: glass glowing, a halo, a bigger pool.
export function lamp(seed, { pal, style = 'iron', night = false, season = 'all', name, light = '#ffd890' } = {}) {
  const metalR = pal.metal ?? 'iron';
  const { data, add, r } = start(seed, name ?? 'Lamp post', { cat: 'Lamps', main: style === 'wood' ? pal.wood : style === 'stone' ? pal.stone : metalR, accent: pal.glass ?? 'butter' });
  const glassR = pal.glass ?? 'butter';
  const halo = (x, y, rad) => {
    if (!night) return;
    add({ name: 'Halo', type: 'ellipse', e: { cx: x, cy: y, rx: rad, ry: rad }, color: light, flat: true, alpha: 0.22, blur: 3.5, outline: false });
    add({ name: 'Halo heart', type: 'ellipse', e: { cx: x, cy: y, rx: rad * 0.55, ry: rad * 0.55 }, color: '#fff6d8', flat: true, alpha: 0.3, blur: 2.2, outline: false });
  };
  let glowAt = [0, -50];
  let snowEdges = [];
  let moves;
  if (style === 'iron') {
    add({ name: 'Base', type: 'path', pts: [[0, 0], [-6, 0], [-6, -2.6], [-3.6, -4.2], [-2.4, -9], [0, -9]], mirror: true, sharp: [1, 2], ramp: metalR, tone: 1.2, shade: 0.6, rim: 0.45, gloss: 0.2 });
    add({ name: 'Pole', type: 'path', pts: rrect(-1.6, -56, 1.6, -8, 1), soft: false, ramp: metalR, tone: 1.1, shade: 0.6, rim: 0.5, gloss: 0.25 });
    add({ name: 'Ring', type: 'path', pts: rrect(-3, -30, 3, -27.4, 1.2), soft: false, ramp: metalR, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.35 });
    add({ name: 'Lamp foot', type: 'path', pts: [[0, -55], [-5.6, -55], [-4.2, -58.2], [0, -58.2]], mirror: true, ramp: metalR, tone: 1, shade: 0.5, rim: 0.4, cast: 0.35 });
    const glass = add({ name: 'Glass', type: 'path', pts: [[0, -58], [-5.2, -58], [-6.6, -70], [0, -70]], mirror: true, ramp: glassR, tone: night ? 0.05 : 0.35, shade: night ? 0.15 : 0.4, gloss: 0.7, rim: 0.3 });
    add({ name: 'Flame', type: 'path', pts: [[0, -60], [-2, -62.6], [-0.8, -66], [0, -68.2]], mirror: true, color: night ? '#fff8dc' : '#ffe8a8', flat: true, outline: false, clip: glass.id, blur: 0.4 });
    for (const x of [-3.2, 3.2]) add({ name: 'Cage bar', type: 'line', pts: [[x * 0.85, -58], [x * 1.05, -70]], ramp: metalR, tone: 2, w: 0.8, clip: glass.id });
    add({ name: 'Cap', type: 'path', pts: [[0, -77.5], [-2.4, -76.2], [-8.2, -70.6], [-7.6, -69.4], [0, -69.4]], mirror: true, sharp: [2], ramp: metalR, tone: 0.95, shade: 0.6, rim: 0.5, gloss: 0.3, cast: 0.45 });
    add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: -78.6, rx: 1.6, ry: 1.6 }, ramp: metalR, tone: 0.8, gloss: 0.5, shade: 0.4 });
    if (pal.bloom && !night && season !== 'winter') {
      add({ name: 'Flower basket', type: 'path', pts: [[0, -41], [-5.4, -41], [-4.4, -36.4], [0, -35.6]], mirror: true, ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.4 });
      bloom(add, r, -3.2, -42.6, 2.8, 'wild', pal.bloom, { tone: 0.5 });
      bloom(add, r, 2.6, -43.2, 2.6, 'wild', pal.bloom2 ?? pal.bloom, { tone: 0.5 });
      leaf(add, -5, -40.5, 6, 2.2, 160, pal.leaf, { tone: 0.8, rib: false });
    }
    glowAt = [0, -64];
    halo(0, -64, 13);
    snowEdges = [[[-8, -70.4], [-2.4, -76.6], [0, -77.2], [2.4, -76.6], [8, -70.4]]];
  } else if (style === 'wood') {
    // a wooden post with an arm, a lantern hanging from it on a short chain (it swings)
    post(add, r, -6, 5, 62, pal.wood, { top: 'round', tone: 1.1 });
    add({ name: 'Arm', type: 'path', pts: rrect(-6, -56, 14, -52.6, 1.2), soft: false, ramp: pal.wood, tone: 0.85, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
    add({ name: 'Brace', type: 'path', pts: [[-4, -44], [-1, -44], [7, -53], [4, -53]], soft: false, ramp: pal.wood, tone: 1.1, shade: 0.5, rim: 0.4, cast: 0.35 });
    add({ name: 'Chain', type: 'line', pts: [[11, -52.6], [11, -47]], ramp: metalR, tone: 1.6, w: 1 });
    add({ name: 'Lantern top', type: 'path', pts: [[11, -48.5], [6.4, -44], [15.6, -44]], ramp: metalR, tone: 1, shade: 0.5, rim: 0.5, gloss: 0.3 });
    const glass = add({ name: 'Glass', type: 'path', pts: rrect(7, -44, 15, -33.5, 1.5), soft: false, ramp: glassR, tone: night ? 0.05 : 0.35, shade: night ? 0.15 : 0.4, gloss: 0.7, rim: 0.3 });
    add({ name: 'Flame', type: 'path', pts: [[11, -35.5], [9.4, -38], [11, -42], [12.6, -38]], color: night ? '#fff8dc' : '#ffe8a8', flat: true, outline: false, clip: glass.id, blur: 0.4 });
    for (const x of [9.6, 12.4]) add({ name: 'Cage bar', type: 'line', pts: [[x, -44], [x, -33.5]], ramp: metalR, tone: 2, w: 0.7, clip: glass.id });
    add({ name: 'Lantern foot', type: 'path', pts: rrect(6.4, -34, 15.6, -31.6, 1), soft: false, ramp: metalR, tone: 1.1, shade: 0.5, rim: 0.4, cast: 0.35 });
    glowAt = [11, -38];
    halo(11, -38, 12);
    snowEdges = [[[-6, -56.6], [4, -57], [14, -56.6]], [[-8.5, -60.8], [-6, -62.6], [-3.5, -60.8]]];
    moves = { kind: 'pendulum', pivot: [11, -52.6], len: 21, period: 1.6 };
    footTuft(add, r, -6, 10, 7, pal.grass ?? pal.leaf, { tone: 0.75 });
  } else if (style === 'stone') {
    // a stone garden lantern: a foot, a pillar, the light box with its window, a wide roof, a knob
    add({ name: 'Foot', type: 'path', pts: rrect(-8, -4, 8, 0, 1.2), soft: false, ramp: pal.stone, tone: 1.2, shade: 0.6, rim: 0.4, texture: 'speckle', seed: sd(r) });
    add({ name: 'Pillar', type: 'path', pts: [[0, -4], [-3.6, -4], [-3, -20], [0, -20]], mirror: true, ramp: pal.stone, tone: 1, shade: 0.65, rim: 0.45, texture: 'speckle', seed: sd(r) });
    add({ name: 'Tray', type: 'path', pts: rrect(-8, -23.6, 8, -19.6, 1.5), soft: false, ramp: pal.stone, tone: 0.8, shade: 0.5, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.4 });
    const box = add({ name: 'Light box', type: 'path', pts: rrect(-6, -33.6, 6, -23.4, 1), soft: false, ramp: pal.stone, tone: 1, shade: 0.6, rim: 0.4, texture: 'speckle', seed: sd(r) });
    const win = add({ name: 'Window', type: 'path', pts: rrect(-3.4, -31.4, 3.4, -25.4, 0.8), soft: false, ramp: glassR, tone: night ? 0 : 0.9, shade: 0.3, outline: false, clip: box.id });
    add({ name: 'Flame', type: 'path', pts: [[0, -26.2], [-1.6, -28], [0, -30.6], [1.6, -28]], color: night ? '#fff8dc' : '#ffe0a0', flat: true, outline: false, clip: win.id, blur: 0.4 });
    add({ name: 'Roof', type: 'path', pts: [[0, -41], [-4, -39.6], [-12, -34.4], [-11, -33], [0, -33]], mirror: true, sharp: [2], ramp: pal.stone, tone: 0.75, shade: 0.6, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.45 });
    add({ name: 'Knob', type: 'ellipse', e: { cx: 0, cy: -42.4, rx: 2.4, ry: 2.2 }, ramp: pal.stone, tone: 0.7, shade: 0.5, rim: 0.4, cast: 0.3 });
    if (pal.moss && season !== 'winter') add({ name: 'Moss', type: 'path', pts: [[-11.5, -34], [-7, -37.2], [-3, -36], [-6, -34.2]], ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    add({ name: 'Slab', type: 'path', pts: lumpPts(r, 12, -1.4, 6, 1.8, 0.06, 10, 0.4), ramp: pal.stone, tone: 1, shade: 0.5, rim: 0.4, texture: 'speckle', seed: sd(r) });
    if (season !== 'winter') {
      footTuft(add, r, -9, 9, 6, pal.grass ?? pal.leaf, { tone: 0.75 });
      if (pal.moss) add({ name: 'Moss at the foot', type: 'path', pts: [[-8, -3.6], [-5, -5], [0, -4.6], [-2, -2.6], [-7, -2]], ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    }
    glowAt = [0, -28.4];
    halo(0, -28.4, 11);
    snowEdges = [[[-12, -34.6], [-4, -40.2], [0, -41.4], [4, -40.2], [12, -34.6]]];
  } else if (style === 'mushroom') {
    add({ name: 'Stem', type: 'path', pts: [[0, 0], [-4.4, 0], [-3.2, -10], [-2.6, -26], [0, -26]], mirror: true, sharp: [1], ramp: pal.stem ?? 'cream', tone: 0.55, shade: 0.6, rim: 0.4 });
    add({ name: 'Gills', type: 'path', pts: [[-12, -25.6], [0, -22.4], [12, -25.6], [0, -27]], ramp: pal.stem ?? 'cream', tone: 2, shade: 0.3 });
    const cap = add({ name: 'Glowing cap', type: 'path', pts: [[-13, -25], [-11, -32], [-5, -37], [0, -38], [5, -37], [11, -32], [13, -25], [0, -23.4]], sharp: [0, 6], ramp: pal.glowCap ?? pal.cap ?? 'lavender', tone: night ? 0.1 : 0.55, shade: night ? 0.35 : 0.6, rim: 0.55, gloss: 0.55, cast: 0.4 });
    for (const [x, y, rr] of [[-5.5, -31, 2.2], [3.6, -33.4, 1.7], [7.4, -28.6, 1.5]]) add({ name: 'Cap patch', type: 'path', pts: lumpPts(r, x, y, rr * 1.3, rr * 0.9, 0.2, 9), ramp: pal.patchRamp ?? 'cream', tone: 0.1, shade: 0.2, outline: false, clip: cap.id, alpha: 0.9 });
    add({ name: 'Collar', type: 'path', pts: [[-5, -19], [0, -17.6], [5, -19], [4, -16.6], [0, -15.6], [-4, -16.6]], ramp: pal.stem ?? 'cream', tone: 0.3, shade: 0.4, rim: 0.4, cast: 0.35 });
    for (const [mx, mh] of [[8, 6], [11.5, 4.4]]) {
      add({ name: 'Little stem', type: 'path', pts: rrect(mx - 1, -mh * 0.7, mx + 1, 0, 0.5), soft: false, ramp: pal.stem ?? 'cream', tone: 0.5, shade: 0.4, rim: 0.3 });
      add({ name: 'Little cap', type: 'path', pts: [[mx - mh * 0.55, -mh * 0.6], [mx - mh * 0.38, -mh * 0.95], [mx, -mh * 1.08], [mx + mh * 0.38, -mh * 0.95], [mx + mh * 0.55, -mh * 0.6]], sharp: [0, 4], ramp: pal.glowCap ?? pal.cap ?? 'lavender', tone: night ? 0.2 : 0.6, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.35 });
    }
    glowAt = [0, -29];
    halo(0, -30, 15);
    snowEdges = [[[-12.6, -26], [-11, -32.4], [-5, -37.4], [0, -38.4], [5, -37.4], [11, -32.4], [12.6, -26]]];
    footTuft(add, r, -5, 9, 6, pal.grass ?? pal.leaf, { tone: 0.75 });
  } else {
    // crystal: a cluster of glowing crystals on a stone, a soft inner light
    add({ name: 'Stone', type: 'path', pts: lumpPts(r, 0, -4.5, 11, 5, 0.08, 12, 0), ramp: pal.stone, tone: 1.1, shade: 0.65, rim: 0.4, texture: 'speckle', seed: sd(r) });
    if (pal.moss && season !== 'winter') add({ name: 'Moss', type: 'path', pts: [[-11, -4], [-7, -7.4], [-2, -8], [-4, -5], [-9, -2]], ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    const cr = [[-5.5, -6, 4.2, 17, -14], [5, -6, 3.6, 13, 16], [0, -6.5, 5, 24, 2], [-9, -4, 2.6, 8, -30], [9.5, -3.6, 2.2, 7, 34]];
    for (const [x, y, w, h, a] of cr) {
      const pts = [[x - w, y], [x - w, y - h * 0.75], [x, y - h], [x + w, y - h * 0.75], [x + w, y]].map(([px, py]) => {
        const c = cos(a * DEG);
        const s = sin(a * DEG);
        return [x + (px - x) * c - (py - y) * s, y + (px - x) * s + (py - y) * c];
      });
      const c = add({ name: 'Crystal', type: 'path', pts, soft: false, ramp: pal.crystal ?? 'lavender', tone: night ? 0.1 : 0.55, shade: 0.5, rim: 0.6, gloss: 0.6, cast: 0.35 });
      add({ name: 'Facet', type: 'path', pts: [pts[1], pts[2], [x + 0.2, y], [x - w, y]], soft: false, ramp: pal.crystal ?? 'lavender', tone: 0.1, shade: 0, alpha: 0.5, outline: false, clip: c.id });
    }
    add({ name: 'Pebble crystal', type: 'path', pts: [[13, 0], [12.6, -3.4], [14.4, -5.6], [16, -3], [15.6, 0]], soft: false, ramp: pal.crystal ?? 'lavender', tone: night ? 0.2 : 0.7, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.3 });
    glowAt = [0, -16];
    halo(0, -16, 15);
    snowEdges = season === 'winter' ? [[[-11, -5], [-4, -9.4], [3, -9.6], [11, -5]]] : [];
  }
  if (season === 'winter') for (const e of snowEdges) snowOn(add, r, e, { th: 2.2, ramp: snowR(pal), drips: 1 });
  data.contact = { w: style === 'wood' ? 26 : 18, a: 0.28 };
  data.glow = [{ x: glowAt[0], y: round(glowAt[1]), r: night ? 84 : 46, c: light, k: night ? 0.5 : 0.22, flicker: style === 'crystal' || style === 'mushroom' ? 0.04 : 0.15 }];
  return finish(data, { season, time: night ? 'night' : undefined, moves: moves ?? { kind: style === 'crystal' || style === 'mushroom' ? 'glow' : 'flicker', at: glowAt.map(round), amount: 0.15 } });
}
// A paper lantern hung from a shepherd's crook (it swings on the hook).
export function crookLantern(seed, { pal, night = false, season = 'all', name, light = '#ffc890' } = {}) {
  const { data, add, r } = start(seed, name ?? 'Crook lantern', { cat: 'Lamps', main: pal.wood, accent: pal.paper ?? 'peach' });
  const woodR = pal.wood;
  const crook = spine(-4, 0, 58, -90, 0, 4);
  add({ name: 'Crook pole', type: 'path', pts: ribbonOf(crook, 3.6, 3), ramp: woodR, tone: 1.1, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r) });
  add({ name: 'Crook', type: 'path', pts: ribbonOf([[-4, -57], [-3, -63], [2, -66.5], [7, -65], [9.5, -60.6], [9, -57.5]], 3.2, 2.2), ramp: woodR, tone: 0.95, shade: 0.55, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.35 });
  add({ name: 'String', type: 'line', pts: [[9, -57.5], [9, -51.5]], ramp: pal.rope ?? 'sand', tone: 1.5, w: 0.8 });
  const paperR = pal.paper ?? 'peach';
  add({ name: 'Lantern cap', type: 'path', pts: rrect(5.4, -52, 12.6, -49.6, 1), soft: false, ramp: woodR, tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.3 });
  const body = add({ name: 'Paper lantern', type: 'path', pts: oval(9, -42.4, 7.6, 7.8, 20), ramp: paperR, tone: night ? 0.05 : 0.6, shade: night ? 0.3 : 0.55, rim: 0.5, gloss: 0.3, texture: 'stripes', seed: sd(r) });
  if (night) add({ name: 'Inner glow', type: 'ellipse', e: { cx: 8.6, cy: -42, rx: 4.6, ry: 4.6 }, color: '#fff4d8', flat: true, alpha: 0.75, blur: 1.6, outline: false, clip: body.id });
  add({ name: 'Lantern foot', type: 'path', pts: rrect(6, -35.4, 12, -33.2, 1), soft: false, ramp: woodR, tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.3 });
  add({ name: 'Tassel', type: 'path', pts: [[9, -33.2], [7.6, -28.5], [9, -27.4], [10.4, -28.5]], sharp: [1, 3], ramp: pal.tassel ?? 'coral', tone: 0.8, shade: 0.5, rim: 0.4 });
  if (night) {
    add({ name: 'Halo', type: 'ellipse', e: { cx: 9, cy: -42.4, rx: 14, ry: 14 }, color: light, flat: true, alpha: 0.22, blur: 3.5, outline: false });
  }
  for (const s of [-1, 1]) add({ name: 'Bow loop', type: 'path', pts: [[-3.6, -56], [-3.6 + s * 4.2, -58.4], [-3.6 + s * 4.6, -54.6]], ramp: pal.tassel ?? 'coral', tone: 0.75, shade: 0.5, rim: 0.45, cast: 0.3 });
  add({ name: 'Bow tail', type: 'path', pts: ribbonOf(spine(-3.6, -56, 8, 100, 20, 3), 1.8, 1.2), ramp: pal.tassel ?? 'coral', tone: 0.95, shade: 0.5, rim: 0.4 });
  if (season === 'winter') {
    snowOn(add, r, [[-6, -60], [-3, -64.4], [2, -67.4], [7, -66], [10.5, -61]], { th: 2, ramp: snowR(pal), drips: 1 });
    snowMound(add, r, -4, 16, snowR(pal), 2.4);
  } else {
    footTuft(add, r, -4, 10, 7, pal.grass ?? pal.leaf, { tone: 0.75 });
    if (pal.bloom) bloom(add, r, -9, -5, 2.6, 'wild', pal.bloom, { tone: 0.5 });
  }
  data.contact = { w: 14, a: 0.26 };
  data.glow = [{ x: 9, y: -42, r: night ? 80 : 40, c: light, k: night ? 0.48 : 0.18, flicker: 0.12 }];
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'pendulum', pivot: [9, -57.5], len: 24, period: 1.5 } });
}

// ---------- birdhouses ----------
// A birdhouse on a post: a little house with a tiled roof, an arched doorway and a perch, a flower on its sill.
export function birdhouse(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Birdhouse', { cat: 'Birdhouses', main: pal.paint ?? pal.wood, accent: pal.roof ?? 'coral' });
  post(add, r, 0, 4.6, 40, pal.wood, { top: 'flat', tone: 1.15 });
  add({ name: 'Shelf', type: 'path', pts: rrect(-9, -41.6, 9, -38.6, 1), soft: false, ramp: pal.wood, tone: 0.9, shade: 0.5, rim: 0.4, cast: 0.4 });
  const house = add({ name: 'House', type: 'path', pts: [[0, -41.5], [-7.5, -41.5], [-7.5, -55], [0, -61]], mirror: true, sharp: [1, 2], ramp: pal.paint ?? pal.wood, tone: 0.8, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  add({ name: 'Doorway', type: 'path', pts: [[0, -48.8], [-2.4, -48.8], [-2.4, -52], [-1.5, -53.8], [0, -54.3]], mirror: true, sharp: [1], ramp: pal.paint ?? pal.wood, tone: 3.4, shade: 0, outline: false, clip: house.id });
  add({ name: 'Perch', type: 'path', pts: rrect(-1, -47.2, 1, -44, 0.8), soft: false, ramp: pal.wood, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.4 });
  add({ name: 'Roof', type: 'path', pts: [[0, -63.6], [-11, -53.4], [-10, -51.8], [0, -60.6]], mirror: true, sharp: [1, 2], ramp: pal.roof ?? 'coral', tone: 0.85, shade: 0.6, rim: 0.5, texture: 'tiles', seed: sd(r), cast: 0.5 });
  if (season === 'winter') {
    snowOn(add, r, [[-11, -54], [-5.5, -59], [0, -64], [5.5, -59], [11, -54]], { th: 2.6, ramp: snowR(pal), drips: 2 });
    for (const [x, len] of [[-9.4, 3.6], [8.6, 4.4], [10.2, 2.6]]) add({ name: 'Icicle', type: 'path', pts: [[x - 0.9, -53], [x, -53 + len], [x + 0.9, -53]], sharp: [1], ramp: snowR(pal), tone: 0.3, shade: 0.4, rim: 0.5, gloss: 0.6 });
    snowOn(add, r, [[-9, -41.6], [0, -42], [9, -41.6]], { th: 1.8, ramp: snowR(pal), drips: 1, name: 'Snow on the shelf' });
    snowMound(add, r, 0, 18, snowR(pal), 2.4);
  } else {
    bloom(add, r, -5.2, -43.4, 2.6, 'wild', pal.bloom ?? 'rose', { tone: 0.5 });
    leaf(add, -7, -42.6, 5.5, 2, 170, pal.leaf, { tone: 0.8, rib: false });
    footTuft(add, r, 0, 12, 8, pal.grass ?? pal.leaf, { tone: 0.75 });
  }
  data.contact = { w: 14, a: 0.26 };
  return finish(data, { season });
}

// ---------- picnic ----------
// A picnic: a checked blanket, a woven basket with its lid and handle, a pie and a jug.
export function picnic(seed, { pal, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Picnic', { cat: 'Picnic things', main: pal.cloth ?? 'coral', accent: pal.wood });
  const cloth = pal.cloth ?? 'coral';
  const blanket = add({ name: 'Blanket', type: 'path', pts: [[-34, 0], [-26, -7.5], [30, -7.5], [36, 0], [34, 1.8], [-32, 1.8]], sharp: [0, 1, 2, 3], ramp: cloth, tone: 0.9, shade: 0.5, rim: 0.4, texture: 'stripes', seed: sd(r) });
  for (let k = 0; k < 7; k++) {
    const x = -26 + k * 9.4;
    add({ name: 'Check', type: 'line', pts: [[x, -7.5], [x - 8 + k * 0.6, 1.8]], ramp: cloth, tone: 2.2, w: 1.6, alpha: 0.5, clip: blanket.id });
  }
  add({ name: 'Blanket edge', type: 'path', pts: rrect(-34, -0.4, 36, 1.8, 0.8), soft: false, ramp: pal.cloth2 ?? 'cream', tone: 0.5, shade: 0.3, outline: false, clip: blanket.id });
  // basket
  add({ name: 'Handle', type: 'line', pts: [[-17, -12], [-15, -21], [-8, -24.5], [-1, -21], [1, -12]], ramp: pal.wood, tone: 1.2, w: 2.2 });
  const bask = add({ name: 'Basket', type: 'path', pts: [[-19, -12.5], [-17.4, -2.4], [-15.4, -1], [1.4, -1], [3.4, -2.4], [5, -12.5]], sharp: [0, 5], ramp: pal.wood, tone: 0.9, shade: 0.6, rim: 0.45, texture: 'weave', seed: sd(r), cast: 0.4 });
  add({ name: 'Basket band', type: 'path', pts: rrect(-19, -12.8, 5, -10.4, 0.8), soft: false, ramp: pal.wood, tone: 0.6, shade: 0.4, rim: 0.4, outline: false, clip: bask.id });
  add({ name: 'Lid', type: 'path', pts: [[-20, -12.2], [-19, -14.8], [-7, -16.2], [5, -14.8], [6, -12.2]], sharp: [0, 4], ramp: pal.wood, tone: 0.7, shade: 0.5, rim: 0.5, texture: 'weave', seed: sd(r), cast: 0.45 });
  add({ name: 'Napkin', type: 'path', pts: [[-12, -15], [-15, -19], [-9.5, -18.6], [-7.6, -21.8], [-5.4, -16.6]], ramp: pal.cloth2 ?? 'cream', tone: 0.4, shade: 0.4, rim: 0.4, texture: 'folds', seed: sd(r), cast: 0.4 });
  // pie
  add({ name: 'Pie dish', type: 'path', pts: [[10, -4], [11.4, -1], [24.6, -1], [26, -4]], sharp: [0, 3], ramp: pal.dish ?? 'cream', tone: 0.6, shade: 0.5, rim: 0.4, gloss: 0.4, cast: 0.35 });
  const pie = add({ name: 'Pie', type: 'path', pts: [[10.4, -4], [11.6, -6.6], [18, -7.8], [24.4, -6.6], [25.6, -4]], sharp: [0, 4], ramp: 'oak', tone: 0.6, shade: 0.5, rim: 0.5, cast: 0.3 });
  for (let k = 0; k < 3; k++) add({ name: 'Lattice', type: 'line', pts: [[12.5 + k * 4.6, -4.2], [14.5 + k * 4.6, -7.4]], ramp: 'oak', tone: 2, w: 0.8, clip: pie.id });
  add({ name: 'Berry filling', type: 'ellipse', e: { cx: 18, cy: -5.6, rx: 2.2, ry: 0.9 }, ramp: pal.berry ?? 'rose', tone: 1.4, shade: 0.3, outline: false, clip: pie.id });
  // jug
  add({ name: 'Jug handle', type: 'line', pts: [[30, -12], [33.4, -11], [33, -6], [30, -5]], ramp: pal.dish ?? 'cream', tone: 1, w: 1.6 });
  const jug = add({ name: 'Jug', type: 'path', pts: [[29.8, -1], [24.4, -1], [23.6, -6], [24.8, -11], [24, -14.4], [26.4, -14], [29.8, -14.4], [31, -11], [31.4, -6]], sharp: [0, 1], ramp: pal.dish ?? 'cream', tone: 0.5, shade: 0.55, rim: 0.45, gloss: 0.45, cast: 0.4 });
  add({ name: 'Jug band', type: 'path', pts: rrect(23, -8.6, 32, -6.6, 0.6), soft: false, ramp: pal.cloth ?? 'coral', tone: 0.9, shade: 0.3, outline: false, clip: jug.id });
  data.contact = { w: 72, a: 0.18 };
  return finish(data, { tags: ['picnic', 'gathering'] });
}

// ---------- swings ----------
// A swing on an A-frame: legs, a top beam, two ropes and a seat that swings.
export function swing(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Swing', { cat: 'Swings', main: pal.paint ?? pal.wood, accent: pal.rope ?? 'sand' });
  const woodR = pal.paint ?? pal.wood;
  for (const s of [-1, 1]) {
    add({ name: 'Back leg', type: 'path', pts: [[s * 27, 0], [s * 23, -50], [s * 20, -50], [s * 22.5, 0]], soft: false, ramp: woodR, tone: 1.6, shade: 0.5, rim: 0.3, texture: 'grain', seed: sd(r) });
  }
  add({ name: 'Top beam', type: 'path', pts: rrect(-27, -54, 27, -49.4, 2), soft: false, ramp: woodR, tone: 0.8, shade: 0.55, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.4 });
  for (const s of [-1, 1]) {
    add({ name: 'Leg', type: 'path', pts: [[s * 17, 0], [s * 21, -50], [s * 24, -50], [s * 21.5, 0]], soft: false, ramp: woodR, tone: 1, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.35 });
  }
  for (const x of [-7, 7]) add({ name: 'Rope', type: 'line', pts: [[x, -49.6], [x, -13]], ramp: pal.rope ?? 'sand', tone: 1.4, w: 1.3 });
  for (const x of [-7, 7]) add({ name: 'Ring', type: 'path', pts: rrect(x - 1.8, -51, x + 1.8, -48.4, 1), soft: false, ramp: pal.metal ?? 'iron', tone: 1, shade: 0.4, gloss: 0.5, rim: 0.4, cast: 0.3 });
  add({ name: 'Seat', type: 'path', pts: rrect(-10, -14, 10, -10, 1.6), soft: false, ramp: pal.seat ?? woodR, tone: 0.75, shade: 0.5, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.4 });
  if (season === 'winter') {
    snowOn(add, r, [[-27, -54], [0, -54.2], [27, -54]], { th: 2.6, ramp: snowR(pal), drips: 2 });
    snowOn(add, r, [[-10, -14], [10, -14]], { th: 2, ramp: snowR(pal), drips: 0, name: 'Snow on the seat' });
  } else {
    footTuft(add, r, -22, 10, 7, pal.grass ?? pal.leaf, { tone: 0.75 });
    footTuft(add, r, 22, 10, 7, pal.grass ?? pal.leaf, { tone: 0.75 });
  }
  data.contact = { w: 60, a: 0.24 };
  return finish(data, { season, moves: { kind: 'pendulum', pivot: [0, -50], len: 38, period: 2.2, sit: true } });
}

// ---------- wells ----------
// A wishing well: a round wall of stone blocks, the water inside, two posts, a tiled roof, a crank, a bucket on its
// rope.
export function well(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Well', { cat: 'Wells', main: pal.stone, accent: pal.roof ?? 'coral' });
  for (const x of [-17, 17]) add({ name: 'Roof post', type: 'path', pts: rrect(x - 2.2, -54, x + 2.2, -14, 1), soft: false, ramp: pal.wood, tone: 1.1, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Water', type: 'ellipse', e: { cx: 0, cy: -19.4, rx: 18, ry: 3.6 }, ramp: pal.water ?? 'sky', tone: 2.2, shade: 0.3, gloss: 0.4, outline: false });
  const wall = add({ name: 'Well wall', type: 'path', pts: [[0, 0], [-21, 0], [-22.6, -2], [-22.6, -19], [-21, -20.6], [0, -21.2]], mirror: true, sharp: [1, 4], ramp: pal.stone, tone: 1, shade: 0.65, rim: 0.45, texture: 'blocks', seed: sd(r) });
  add({ name: 'Wall shade', type: 'path', pts: rrect(-23, -4, 23, 0, 0), soft: false, ramp: pal.stone, tone: 3, shade: 0, alpha: 0.35, outline: false, blur: 1, clip: wall.id });
  add({ name: 'Rim', type: 'path', pts: [[-23.6, -19.4], [-21, -23], [21, -23], [23.6, -19.4], [21, -18], [-21, -18]], sharp: [0, 3], ramp: pal.stone, tone: 0.6, shade: 0.5, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.4 });
  add({ name: 'Inside', type: 'ellipse', e: { cx: 0, cy: -20.6, rx: 18.2, ry: 1.8 }, ramp: pal.water ?? 'sky', tone: 2.6, shade: 0.2, outline: false });
  add({ name: 'Axle', type: 'path', pts: rrect(-17, -45.4, 17, -42.6, 1.2), soft: false, ramp: pal.wood, tone: 0.85, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  add({ name: 'Crank', type: 'path', pts: [[17, -44.6], [23, -44.6], [23, -37], [21.4, -37], [21.4, -43]], soft: false, ramp: pal.metal ?? 'iron', tone: 1, shade: 0.4, rim: 0.4, gloss: 0.4, cast: 0.35 });
  add({ name: 'Rope', type: 'line', pts: [[-2, -43], [-2, -33]], ramp: pal.rope ?? 'sand', tone: 1.5, w: 1.1 });
  add({ name: 'Rope coil', type: 'path', pts: rrect(-6.5, -45.6, 4, -42.4, 1.4), soft: false, ramp: pal.rope ?? 'sand', tone: 0.7, shade: 0.4, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.35 });
  add({ name: 'Bucket handle', type: 'line', pts: [[-6.5, -29], [-5, -33.2], [-2, -34], [1, -33.2], [2.5, -29]], ramp: pal.metal ?? 'iron', tone: 1.6, w: 0.9 });
  const bucket = add({ name: 'Bucket', type: 'path', pts: [[-6.6, -29.6], [-5.4, -22.4], [1.4, -22.4], [2.6, -29.6]], sharp: [0, 1, 2, 3], ramp: pal.wood, tone: 0.85, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.45 });
  add({ name: 'Hoop', type: 'path', pts: rrect(-7, -28.6, 3, -27.2, 0.5), soft: false, ramp: pal.metal ?? 'iron', tone: 1.2, shade: 0.3, outline: false, clip: bucket.id });
  add({ name: 'Roof', type: 'path', pts: [[0, -65], [-26, -51], [-24.5, -49], [0, -61.4]], mirror: true, sharp: [1, 2], ramp: pal.roof ?? 'coral', tone: 0.85, shade: 0.6, rim: 0.5, texture: 'tiles', seed: sd(r), cast: 0.45 });
  add({ name: 'Ridge', type: 'path', pts: rrect(-3, -66.6, 3, -63.2, 1.4), soft: false, ramp: pal.wood, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
  if (season === 'winter') {
    snowOn(add, r, [[-26, -51.6], [-13, -58.6], [0, -66.4], [13, -58.6], [26, -51.6]], { th: 3, ramp: snowR(pal), drips: 3 });
    snowOn(add, r, [[-23.6, -19.6], [-10, -23.4], [10, -23.4], [23.6, -19.6]], { th: 2.2, ramp: snowR(pal), drips: 1, name: 'Snow on the rim' });
  } else if (pal.moss) {
    add({ name: 'Moss', type: 'path', pts: [[-22.6, -6], [-23.2, -11], [-21, -14], [-19.6, -9], [-20.6, -4]], ramp: pal.moss, tone: 0.8, shade: 0.45, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    footTuft(add, r, 19, 10, 7, pal.grass ?? pal.leaf, { tone: 0.75 });
    if (pal.bloom) bloom(add, r, 21.6, -6.6, 2.6, 'wild', pal.bloom, { tone: 0.5 });
  }
  data.contact = { w: 52, a: 0.3 };
  return finish(data, { season, tags: ['water', 'gathering'] });
}

// ---------- carts, barrels, crates ----------
// A cart: a planked bed on a big spoked wheel, its shafts, loaded with hay, flower pots or fruit.
export function cart(seed, { pal, load = 'hay', season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Cart', { cat: 'Carts', main: pal.paint ?? pal.wood, accent: pal.hay ?? 'butter' });
  const woodR = pal.paint ?? pal.wood;
  add({ name: 'Shaft', type: 'path', pts: [[14, -15], [40, -7.6], [40.4, -5.6], [14, -12]], soft: false, ramp: pal.wood, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Back leg', type: 'path', pts: rrect(-26, -13, -22.6, 0, 1), soft: false, ramp: pal.wood, tone: 1.2, shade: 0.5, rim: 0.3 });
  if (load === 'hay') {
    const hay = add({ name: 'Hay', type: 'path', pts: unionPts([{ x: -16, y: -28, r: 9 }, { x: -4, y: -32, r: 11 }, { x: 9, y: -28, r: 9 }, { x: 0, y: -24, r: 12 }], 36, -22), ramp: pal.hay ?? 'butter', tone: 0.75, shade: 0.6, rim: 0.5, texture: 'folds', seed: sd(r) });
    for (let k = 0; k < 4; k++) add({ name: 'Straw', type: 'line', pts: [[-14 + k * 7, -26 - (k % 2) * 4], [-11 + k * 7 + r.range(-2, 2), -33 - (k % 2) * 3]], ramp: pal.hay ?? 'butter', tone: 2, w: 0.8, clip: hay.id });
  } else if (load === 'flowers') {
    for (let k = 0; k < 3; k++) {
      const x = -16 + k * 12;
      add({ name: 'Flower pot', type: 'path', pts: [[x - 4.6, -22], [x - 3.6, -28], [x + 3.6, -28], [x + 4.6, -22]].reverse(), sharp: [0, 3], ramp: pal.pot ?? 'peach', tone: 0.8, shade: 0.55, rim: 0.45, gloss: 0.2 });
      bloom(add, r, x - 1.5, -32, 3.4, ['cosmos', 'wild', 'daisy'][k], [pal.bloom, pal.bloom2 ?? pal.bloom, pal.cloth2 ?? 'cream'][k], { tone: 0.5 });
      leaf(add, x + 1, -28.6, 6, 2.4, -40, pal.leaf, { tone: 0.8, rib: false });
    }
  } else {
    for (let k = 0; k < 6; k++) {
      const x = -17 + (k % 3) * 9 + (k > 2 ? 4.5 : 0) + r.range(-1, 1);
      const y = k > 2 ? -29.5 : -24.8;
      add({ name: 'Fruit', type: 'ellipse', e: { cx: x, cy: y, rx: 4, ry: 3.8 }, ramp: pal.fruit ?? 'coral', tone: 0.8, shade: 0.6, rim: 0.4, gloss: 0.6, cast: 0.4 });
    }
  }
  const bed = add({ name: 'Cart bed', type: 'path', pts: rrect(-27, -25, 17, -12, 1.4), soft: false, ramp: woodR, tone: 0.9, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  for (const y of [-20.6, -16.4]) add({ name: 'Board seam', type: 'line', pts: [[-27, y], [17, y]], ramp: woodR, tone: 3, w: 0.8, clip: bed.id });
  for (const x of [-25, 15]) add({ name: 'Corner post', type: 'path', pts: rrect(x - 1.8, -27, x + 1.8, -12, 0.8), soft: false, ramp: pal.wood, tone: 0.8, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.35 });
  const wheel = add({ name: 'Wheel', type: 'ellipse', e: { cx: 0, cy: -11.5, rx: 11.5, ry: 11.5 }, ramp: pal.wood, tone: 1, shade: 0.6, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.45 });
  add({ name: 'Wheel hole', type: 'ellipse', e: { cx: 0, cy: -11.5, rx: 8.6, ry: 8.6 }, ramp: pal.wood, tone: 3.4, shade: 0, outline: false, clip: wheel.id, alpha: 0.85 });
  for (let k = 0; k < 4; k++) {
    const a = k * 45 + 12;
    add({ name: 'Spoke', type: 'line', pts: [[-cos(a * DEG) * 9, -11.5 - sin(a * DEG) * 9], [cos(a * DEG) * 9, -11.5 + sin(a * DEG) * 9]], ramp: pal.wood, tone: 1.2, w: 1.6, clip: wheel.id });
  }
  add({ name: 'Hub', type: 'ellipse', e: { cx: 0, cy: -11.5, rx: 2.4, ry: 2.4 }, ramp: pal.metal ?? 'iron', tone: 1, shade: 0.4, gloss: 0.5, rim: 0.4 });
  if (season === 'winter') snowOn(add, r, load === 'hay' ? [[-24, -30], [-15, -36.6], [-4, -42.6], [8, -36.4], [17, -28]] : [[-27, -25.4], [-5, -25.8], [17, -25.4]], { th: 2.8, ramp: snowR(pal), drips: 2 });
  data.contact = { w: 64, a: 0.28 };
  return finish(data, { season, tags: ['push'] });
}
// A barrel: its staves, iron hoops, a lid; a rain barrel holds water with a leaf afloat. It breaks.
export function barrel(seed, { pal, style = 'plain', season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? (style === 'rain' ? 'Rain barrel' : 'Barrel'), { cat: 'Barrels and crates', main: pal.wood, accent: pal.metal ?? 'iron' });
  const H = 26;
  const body = add({ name: 'Barrel', type: 'path', pts: [[0, 0], [-8.6, 0], [-9.6, -2], [-11.2, -H * 0.5], [-9.8, -H + 1.6], [-8.8, -H], [0, -H]], mirror: true, sharp: [1, 5], ramp: pal.wood, tone: 1, shade: 0.65, rim: 0.45, texture: 'grain', seed: sd(r) });
  for (const x of [-6, -2, 2, 6]) add({ name: 'Stave', type: 'line', pts: [[x * 0.86, -0.6], [x * 1.12, -H * 0.5], [x * 0.88, -H + 0.6]], ramp: pal.wood, tone: 2.9, w: 0.7, clip: body.id });
  for (const y of [-4.6, -H + 4.8]) add({ name: 'Hoop', type: 'path', pts: [[-12, y - 1.3], [0, y - 1.6], [12, y - 1.3], [12, y + 1.3], [0, y + 1.6], [-12, y + 1.3]], ramp: pal.metal ?? 'iron', tone: 1.2, shade: 0.4, rim: 0.4, gloss: 0.35, outline: false, clip: body.id });
  const lid = add({ name: style === 'rain' ? 'Rim' : 'Lid', type: 'ellipse', e: { cx: 0, cy: -H, rx: 8.8, ry: 2.4 }, ramp: pal.cut ?? 'oak', tone: 0.6, shade: 0.45, rim: 0.4, cast: 0.3 });
  if (style === 'rain') {
    add({ name: 'Water', type: 'ellipse', e: { cx: 0, cy: -H + 0.3, rx: 7.4, ry: 1.7 }, ramp: pal.water ?? 'sky', tone: season === 'winter' ? 0.3 : 1.4, shade: 0.2, gloss: 0.6, outline: false, clip: lid.id });
    if (season !== 'winter') add({ name: 'Floating leaf', type: 'path', pts: leafPts(-3, -H + 0.2, 5, 1.6, -8).map(([x, y]) => [x, -H + (y + H) * 0.45]), sharp: [0, 4], ramp: pal.leaf, tone: 0.6, shade: 0.3, outline: false });
    add({ name: 'Tap', type: 'path', pts: rrect(8.5, -7.6, 13, -5.6, 0.8), soft: false, ramp: pal.metal ?? 'brass', tone: 0.9, shade: 0.4, gloss: 0.5, rim: 0.4 });
  } else add({ name: 'Lid boards', type: 'line', pts: [[-3, -H - 1.8], [-3.6, -H + 1.8]], ramp: pal.cut ?? 'oak', tone: 2.4, w: 0.6, clip: lid.id });
  add({ name: 'Foot shade', type: 'path', pts: rrect(-12, -4, 12, 0, 0), soft: false, ramp: pal.wood, tone: 3.2, shade: 0, alpha: 0.35, outline: false, blur: 1, clip: body.id });
  if (season === 'winter') {
    snowOn(add, r, [[-9, -H], [-4, -H - 1.6], [4, -H - 1.6], [9, -H]], { th: 2.4, ramp: snowR(pal), drips: 1 });
    snowMound(add, r, 0, 26, snowR(pal), 2);
  } else footTuft(add, r, -9, 8, 6, pal.grass ?? pal.leaf, { tone: 0.75 });
  data.contact = { w: 24, a: 0.32 };
  return finish(data, { season, moves: { kind: 'breakable', pieces: 5, sound: 'wood' } });
}
// A crate of produce (apples, carrots, flowers) or a stack of two crates: planks, battens, a rope.
export function crate(seed, { pal, load = 'fruit', season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Crate', { cat: 'Barrels and crates', main: pal.wood, accent: pal.fruit ?? 'coral' });
  const W = 26;
  const H = 17;
  if (load === 'fruit' || load === 'greens') {
    for (let k = 0; k < 4; k++) {
      const x = -W * 0.32 + k * 5.6 + r.range(-0.6, 0.6);
      if (load === 'fruit') add({ name: 'Apple', type: 'ellipse', e: { cx: x, cy: -H - 1.4 - (k % 2) * 1.4, rx: 3.6, ry: 3.4 }, ramp: k === 2 ? pal.fruit2 ?? pal.fruit ?? 'coral' : pal.fruit ?? 'coral', tone: 0.8, shade: 0.6, rim: 0.4, gloss: 0.65, cast: 0.35 });
      else leaf(add, x - 1, -H + 1, r.range(9, 11), 3.6, -90 + (k - 1.5) * 18, pal.leaf, { tone: 0.7 + (k % 2) * 0.2, cast: 0.3 });
    }
  }
  const box = add({ name: 'Crate', type: 'path', pts: rrect(-W / 2, -H, W / 2, 0, 1.2), soft: false, ramp: pal.wood, tone: 1, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  for (const y of [-H * 0.66, -H * 0.33]) add({ name: 'Plank seam', type: 'line', pts: [[-W / 2, y], [W / 2, y]], ramp: pal.wood, tone: 3, w: 0.8, clip: box.id });
  for (const x of [-W / 2 + 2.2, W / 2 - 2.2]) add({ name: 'Batten', type: 'path', pts: rrect(x - 2.2, -H, x + 2.2, 0, 0.8), soft: false, ramp: pal.wood, tone: 0.75, shade: 0.45, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  add({ name: 'Label', type: 'path', pts: rrect(-5.6, -H * 0.72, 5.6, -H * 0.3, 1), soft: false, ramp: 'paper', tone: 0.4, shade: 0.3, rim: 0.3, cast: 0.3 });
  if (load === 'fruit') add({ name: 'Painted apple', type: 'ellipse', e: { cx: 0, cy: -H * 0.51, rx: 2, ry: 1.8 }, ramp: pal.fruit ?? 'coral', tone: 0.9, shade: 0.3, outline: false });
  else add({ name: 'Painted leaf', type: 'path', pts: leafPts(-2.6, -H * 0.5, 5.2, 1.8, -10), sharp: [0, 4], ramp: pal.leaf, tone: 0.8, shade: 0.3, outline: false });
  if (season === 'winter') snowOn(add, r, [[-W / 2, -H - 2], [0, -H - 4], [W / 2, -H - 2]], { th: 2.6, ramp: snowR(pal), drips: 1 });
  data.contact = { w: W + 4, a: 0.32 };
  return finish(data, { season, moves: { kind: 'breakable', pieces: 4, sound: 'wood' } });
}

// ---------- statues ----------
// A little stone statue on a plinth: a bunny, a frog or a fox (eyes shut in a smile), moss on its shoulders, a
// flower garland on its plinth.
export function statue(seed, { pal, animal = 'bunny', season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? `Stone ${animal}`, { cat: 'Statues', main: pal.stone, accent: pal.moss ?? pal.leaf });
  const st = pal.stone;
  add({ name: 'Plinth', type: 'path', pts: rrect(-12, -12, 12, 0, 1.5), soft: false, ramp: st, tone: 1.15, shade: 0.6, rim: 0.4, texture: 'blocks', seed: sd(r) });
  add({ name: 'Plinth top', type: 'path', pts: rrect(-14, -15, 14, -11.4, 1.6), soft: false, ramp: st, tone: 0.7, shade: 0.5, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.45 });
  const faceAt = [0, 0];
  if (animal === 'bunny') {
    for (const s of [-1, 1]) add({ name: 'Ear', type: 'path', pts: ribbonOf(spine(s * 3, -36, 13, -90 + s * 14, -s * 10, 5), 5, 2.4, 1), sharp: [], ramp: st, tone: 0.9, shade: 0.6, rim: 0.5, texture: 'speckle', seed: sd(r) });
    add({ name: 'Body', type: 'path', pts: lumpPts(r, 0, -22.5, 10, 8, 0.04, 14, -15), ramp: st, tone: 0.95, shade: 0.65, rim: 0.5, gloss: 0.1, texture: 'speckle', seed: sd(r), cast: 0.4 });
    add({ name: 'Tail', type: 'ellipse', e: { cx: 9.6, cy: -19, rx: 3, ry: 2.8 }, ramp: st, tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Head', type: 'ellipse', e: { cx: -1, cy: -34, rx: 7.6, ry: 6.6 }, ramp: st, tone: 0.8, shade: 0.6, rim: 0.55, gloss: 0.12, texture: 'speckle', seed: sd(r), cast: 0.45 });
    for (const s of [-1, 1]) add({ name: 'Paw', type: 'ellipse', e: { cx: -1 + s * 3.6, cy: -16, rx: 2.6, ry: 1.8 }, ramp: st, tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.35 });
    faceAt[0] = -1;
    faceAt[1] = -34;
  } else if (animal === 'frog') {
    add({ name: 'Body', type: 'path', pts: lumpPts(r, 0, -21, 12, 7, 0.04, 14, -15), ramp: st, tone: 0.95, shade: 0.65, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.4 });
    add({ name: 'Head', type: 'path', pts: unionPts([{ x: 0, y: -29, r: 8 }, { x: -5, y: -34, r: 3.6 }, { x: 5, y: -34, r: 3.6 }], 30), ramp: st, tone: 0.8, shade: 0.6, rim: 0.55, gloss: 0.12, texture: 'speckle', seed: sd(r), cast: 0.45 });
    for (const s of [-1, 1]) add({ name: 'Foot', type: 'ellipse', e: { cx: s * 8, cy: -15.6, rx: 3.6, ry: 1.6 }, ramp: st, tone: 0.75, shade: 0.4, rim: 0.4, cast: 0.35 });
    faceAt[1] = -30.5;
  } else {
    add({ name: 'Tail', type: 'path', pts: ribbonOf(spine(6, -18, 14, -30, -60, 5), 6, 2.4, 2), ramp: st, tone: 0.85, shade: 0.6, rim: 0.5, texture: 'speckle', seed: sd(r) });
    add({ name: 'Body', type: 'path', pts: lumpPts(r, -1, -23, 8, 9, 0.04, 14, -15), ramp: st, tone: 0.95, shade: 0.65, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.4 });
    for (const s of [-1, 1]) add({ name: 'Ear', type: 'path', pts: [[s * 2, -38], [s * 6.4, -44.5], [s * 7.6, -36.5]], ramp: st, tone: 0.8, shade: 0.55, rim: 0.5 });
    add({ name: 'Head', type: 'path', pts: [[-7.4, -35], [-6, -40], [0, -41.4], [6, -40], [7.4, -35], [3.4, -30.6], [0, -29.4], [-3.4, -30.6]], ramp: st, tone: 0.8, shade: 0.6, rim: 0.55, texture: 'speckle', seed: sd(r), cast: 0.45 });
    faceAt[1] = -35.4;
  }
  // (a sleepy smiling face, carved: shut eyes as soft arcs, a small smile, no dark holes)
  const [fx, fy] = faceAt;
  for (const s of [-1, 1]) add({ name: 'Shut eye', type: 'line', pts: [[fx + s * 2.2 - 1.3, fy - 0.4], [fx + s * 2.2, fy + 0.6], [fx + s * 2.2 + 1.3, fy - 0.4]], ramp: st, tone: 3, w: 0.8 });
  add({ name: 'Smile', type: 'line', pts: [[fx - 1, fy + 2.4], [fx, fy + 3], [fx + 1, fy + 2.4]], ramp: st, tone: 3, w: 0.7 });
  if (season === 'winter') snowOn(add, r, animal === 'frog' ? [[-7, -35], [0, -37.6], [7, -35]] : animal === 'bunny' ? [[-8, -37], [-1, -41.2], [6, -37]] : [[-6.6, -40], [0, -41.8], [6.6, -40]], { th: 2.2, ramp: snowR(pal), drips: 0 });
  else {
    if (pal.moss) add({ name: 'Moss', type: 'path', pts: [[-14, -15], [-9, -16.4], [-4, -15.4], [-7, -13], [-12, -12.6]], ramp: pal.moss, tone: 0.8, shade: 0.45, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    if (pal.bloom) {
      add({ name: 'Garland', type: 'line', pts: [[-12, -10.5], [-6, -7.6], [0, -7], [6, -7.6], [12, -10.5]], ramp: pal.leaf, tone: 1.8, w: 1.2 });
      for (const x of [-7, 0, 7]) bloom(add, r, x, x ? -8.2 : -7.4, 2.4, 'wild', pal.bloom, { tone: 0.5, sq: 1 });
    }
  }
  data.contact = { w: 30, a: 0.32 };
  return finish(data, { season });
}

// ---------- arches ----------
// A flower arch: two posts and a curved top of painted wood, a lattice inside, a vine twining up with leaves and
// flowers.
export function arch(seed, { pal, season = 'all', name, flowers = 5 } = {}) {
  const woodR = pal.paint ?? pal.wood;
  const { data, add, r } = start(seed, name ?? 'Flower arch', { cat: 'Arches', main: woodR, accent: pal.bloom });
  const W = 52;
  const Hp = 46;
  for (const s of [-1, 1]) {
    const p = add({ name: 'Arch post', type: 'path', pts: rrect(s * W / 2 - 3, -Hp, s * W / 2 + 3, 0, 1), soft: false, ramp: woodR, tone: 0.9, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r) });
    for (let k = 0; k < 4; k++) add({ name: 'Lattice', type: 'line', pts: [[s * W / 2 - 3, -6 - k * 10], [s * W / 2 + 3, -12 - k * 10]], ramp: woodR, tone: 2.4, w: 0.7, clip: p.id });
  }
  const outer = [];
  const inner = [];
  for (let k = 0; k <= 12; k++) {
    const a = PI + (k / 12) * PI;
    outer.push([cos(a) * (W / 2 + 3), -Hp + sin(a) * 20]);
    inner.push([cos(a) * (W / 2 - 3), -Hp + sin(a) * 15]);
  }
  add({ name: 'Arch top', type: 'path', pts: [...outer, ...inner.reverse()], sharp: [0, 12, 13, 25], ramp: woodR, tone: 0.75, shade: 0.55, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.4 });
  // (the vine: up the left post, over the top, a little way down the right)
  const vinePts = [];
  for (let k = 0; k <= 16; k++) {
    const t = k / 16;
    const a = PI + t * PI * 1.15;
    vinePts.push(t < 0.12 ? [-W / 2 + sin(k * 2) * 2, -Hp * (k / 2)] : [cos(min(2 * PI, a)) * (W / 2), -Hp + sin(min(2 * PI, a)) * 17.5 + (a > 2 * PI ? (a - 2 * PI) * 30 : 0)]);
  }
  add({ name: 'Vine', type: 'line', pts: vinePts, ramp: pal.leaf, tone: 2.4, w: 1.4 });
  const winter = season === 'winter';
  const leafR = season === 'autumn' ? pal.autumn ?? 'peach' : pal.leaf;
  if (!winter) {
    for (let k = 0; k < 9; k++) {
      const [x, y] = vinePts[1 + round((k * 14) / 8)];
      leaf(add, x, y, r.range(6, 7.5), 2.6, (k % 2 ? -40 : -140) + r.range(-25, 25), leafR, { tone: 0.7 + (k % 3) * 0.18, rib: false, cast: 0.3 });
    }
    if (season !== 'autumn') {
      for (let k = 0; k < flowers; k++) {
        const [x, y] = vinePts[2 + round((k * 13) / max(1, flowers - 1))];
        bloom(add, r, x, y, r.range(3.4, 4.2), k % 2 ? 'wild' : 'cosmos', k % 3 === 2 ? pal.bloom2 ?? pal.bloom : pal.bloom, { tone: 0.45, sq: 0.9 });
      }
    }
  } else snowOn(add, r, outer.slice(1, 12), { th: 2.6, ramp: snowR(pal), drips: 2 });
  if (!winter) {
    footTuft(add, r, -W / 2, 12, 8, pal.grass ?? pal.leaf, { tone: 0.75 });
    footTuft(add, r, W / 2, 12, 8, pal.grass ?? pal.leaf, { tone: 0.75 });
  }
  data.contact = { w: W + 10, a: 0.22 };
  return finish(data, { season, tags: ['walk through'] });
}

// ---------- the meadow's own made things ----------
// A haystack: a round stack of hay, the straws showing, a pole through its top; snow-capped in winter.
export function haystack(seed, { pal, season = 'all', name } = {}) {
  const hayR = pal.hay ?? 'butter';
  const { data, add, r } = start(seed, name ?? 'Haystack', { cat: 'Farm things', main: hayR, accent: pal.wood });
  add({ name: 'Pole', type: 'path', pts: rrect(-1.6, -50, 1.6, -30, 1), soft: false, ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.4 });
  const stack = add({ name: 'Haystack', type: 'path', pts: [[-24, 0], [-25, -8], [-21, -22], [-12, -36], [0, -41], [12, -36], [21, -22], [25, -8], [24, 0]], sharp: [0, 8], ramp: hayR, tone: 0.8, shade: 0.65, rim: 0.5, texture: 'folds', seed: sd(r) });
  add({ name: 'Hay band', type: 'path', pts: [[-26, -16], [0, -13.6], [26, -16], [26, -11.6], [0, -9.4], [-26, -11.6]], ramp: hayR, tone: 0.45, shade: 0.4, rim: 0.4, clip: stack.id, cast: 0.35 });
  for (let k = 0; k < 6; k++) {
    const x = -16 + k * 6.4 + r.range(-1, 1);
    const y = -6 - abs(x) * 0.2 - r.range(4, 14);
    add({ name: 'Straws', type: 'line', pts: [[x, y + 4], [x + r.range(-1.6, 1.6), y]], ramp: hayR, tone: 2.2, w: 0.8, clip: stack.id });
  }
  for (const s of [-1, 1]) add({ name: 'Loose straw', type: 'line', pts: [[s * 23, -1], [s * 28, -3.2]], ramp: hayR, tone: 1.6, w: 1 });
  if (season === 'winter') snowOn(add, r, [[-21, -22], [-12, -36.6], [0, -41.6], [12, -36.6], [21, -22]], { th: 4, ramp: snowR(pal), drips: 3 });
  else footTuft(add, r, 20, 10, 7, pal.grass ?? pal.leaf, { tone: 0.75 });
  data.contact = { w: 54, a: 0.3 };
  return finish(data, { season });
}
// A scarecrow: a straw hat, a soft sack face with a stitched smile, a patched shirt on a cross pole, straw at its
// cuffs; its shirt flaps in the wind.
export function scarecrow(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Scarecrow', { cat: 'Farm things', main: pal.cloth ?? 'sky', accent: pal.hay ?? 'butter' });
  const hayR = pal.hay ?? 'butter';
  add({ name: 'Pole', type: 'path', pts: rrect(-1.8, -40, 1.8, 0, 1), soft: false, ramp: pal.wood, tone: 1.1, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Cross pole', type: 'path', pts: rrect(-21, -38, 21, -35, 1.2), soft: false, ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  for (const s of [-1, 1]) add({ name: 'Straw cuff', type: 'path', pts: [[s * 18, -38.6], [s * 24.6, -40.6], [s * 25.4, -36.6], [s * 24.4, -33], [s * 18, -34.4]], sharp: [1, 3], ramp: hayR, tone: 0.8, shade: 0.5, rim: 0.4 });
  const shirt = add({ name: 'Shirt', type: 'path', pts: [[-19, -39.5], [-8, -41.5], [8, -41.5], [19, -39.5], [19, -33.5], [9, -33.5], [10, -17], [5, -19.6], [0, -16.6], [-5, -19.6], [-10, -17], [-9, -33.5], [-19, -33.5]], sharp: [0, 3, 4, 6, 10, 12], ramp: pal.cloth ?? 'sky', tone: 0.9, shade: 0.6, rim: 0.45, texture: 'folds', seed: sd(r) });
  add({ name: 'Patch', type: 'path', pts: rrect(2, -30, 7.6, -24.6, 0.8), soft: false, ramp: pal.cloth2 ?? 'coral', tone: 0.8, shade: 0.4, rim: 0.3, clip: shirt.id, cast: 0.3 });
  add({ name: 'Stitches', type: 'line', pts: [[2.4, -29.4], [7.2, -29.4]], ramp: pal.cloth2 ?? 'coral', tone: 2.6, w: 0.6, clip: shirt.id });
  add({ name: 'Rope belt', type: 'path', pts: rrect(-9.5, -24.5, 9.5, -22.4, 0.8), soft: false, ramp: pal.rope ?? 'sand', tone: 0.8, shade: 0.4, rim: 0.3, clip: shirt.id, cast: 0.3 });
  add({ name: 'Head', type: 'path', pts: lumpPts(r, 0, -47.5, 7.4, 7.2, 0.05, 14), ramp: pal.sack ?? 'paper', tone: 0.6, shade: 0.6, rim: 0.5, texture: 'weave', seed: sd(r), cast: 0.4 });
  add({ name: 'Cheek', type: 'ellipse', e: { cx: -4, cy: -45.4, rx: 1.6, ry: 1 }, ramp: 'rose', tone: 1, shade: 0, alpha: 0.6, outline: false, blur: 0.4 });
  add({ name: 'Cheek', type: 'ellipse', e: { cx: 4, cy: -45.4, rx: 1.6, ry: 1 }, ramp: 'rose', tone: 1, shade: 0, alpha: 0.6, outline: false, blur: 0.4 });
  for (const s of [-1, 1]) add({ name: 'Stitched eye', type: 'line', pts: [[s * 2.6 - 1.2, -48.6], [s * 2.6, -47.6], [s * 2.6 + 1.2, -48.6]], ramp: pal.ink ?? 'indigo', tone: 2.2, w: 0.8 });
  add({ name: 'Stitched smile', type: 'line', pts: [[-2.6, -44.6], [-1.3, -43.6], [0, -43.3], [1.3, -43.6], [2.6, -44.6]], ramp: pal.ink ?? 'indigo', tone: 2.2, w: 0.7 });
  add({ name: 'Hat brim', type: 'path', pts: [[-13, -53], [-6, -55.4], [6, -55.4], [13, -53], [6, -51.8], [-6, -51.8]], ramp: hayR, tone: 0.8, shade: 0.5, rim: 0.5, texture: 'weave', seed: sd(r), cast: 0.45 });
  add({ name: 'Hat', type: 'path', pts: [[-6.4, -54.6], [-5.6, -60.4], [0, -62], [5.6, -60.4], [6.4, -54.6]], sharp: [0, 4], ramp: hayR, tone: 0.65, shade: 0.55, rim: 0.5, texture: 'weave', seed: sd(r), cast: 0.4 });
  add({ name: 'Hat band', type: 'path', pts: rrect(-6.4, -57, 6.4, -55, 0.6), soft: false, ramp: pal.cloth2 ?? 'coral', tone: 0.8, shade: 0.4, rim: 0.3, cast: 0.3 });
  if (pal.bloom && season !== 'winter') bloom(add, r, 4.6, -57, 2.4, 'wild', pal.bloom, { tone: 0.45 });
  if (season === 'winter') snowOn(add, r, [[-13, -53.6], [-6, -56], [-5, -60.8], [0, -62.6], [5, -60.8], [6, -56], [13, -53.6]], { th: 2.2, ramp: snowR(pal), drips: 1 });
  else footTuft(add, r, 0, 12, 8, pal.grass ?? pal.leaf, { tone: 0.75 });
  data.contact = { w: 16, a: 0.26 };
  return finish(data, { season, moves: { kind: 'cloth', pinned: 'top', parts: ['Shirt'] } });
}
// A straw beehive (a skep) on a little stool: coiled straw rings, a small arched door; no bees drawn (cute, never
// buggy).
export function skep(seed, { pal, season = 'all', name } = {}) {
  const hayR = pal.hay ?? 'butter';
  const { data, add, r } = start(seed, name ?? 'Straw beehive', { cat: 'Farm things', main: hayR, accent: pal.wood });
  for (const x of [-8, 8]) add({ name: 'Stool leg', type: 'path', pts: [[x - 1.6, 0], [x * 0.8 - 1.4, -9], [x * 0.8 + 1.4, -9], [x + 1.6, 0]], ramp: pal.wood, tone: 1.1, shade: 0.5, rim: 0.4 });
  add({ name: 'Stool', type: 'path', pts: rrect(-13, -11.6, 13, -8.6, 1.2), soft: false, ramp: pal.wood, tone: 0.85, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  const hive = add({ name: 'Skep', type: 'path', pts: [[0, -11.4], [-11.6, -11.4], [-12, -16], [-10.6, -24], [-7, -30.6], [-3, -33.4], [0, -34]], mirror: true, sharp: [1], ramp: hayR, tone: 0.8, shade: 0.65, rim: 0.5, gloss: 0.1 });
  for (let k = 0; k < 5; k++) {
    const y = -13.6 - k * 4.2;
    const w = 12 * Math.sqrt(max(0.05, 1 - ((k * 4.2 + 2) / 23) ** 2));
    add({ name: 'Straw coil', type: 'line', pts: [[-w - 1, y], [0, y + 1.1], [w + 1, y]], ramp: hayR, tone: 2.2, w: 1, clip: hive.id });
  }
  add({ name: 'Little door', type: 'path', pts: [[0, -11.4], [-2.8, -11.4], [-2.6, -14], [-1.4, -15.4], [0, -15.7]], mirror: true, sharp: [1], ramp: hayR, tone: 3.3, shade: 0, outline: false, clip: hive.id });
  if (season === 'winter') snowOn(add, r, [[-10.6, -24.6], [-7, -31.2], [0, -34.6], [7, -31.2], [10.6, -24.6]], { th: 2.6, ramp: snowR(pal), drips: 1 });
  else if (pal.bloom) {
    bloom(add, r, -14, -4.2, 2.8, 'cosmos', pal.bloom, { tone: 0.5 });
    footTuft(add, r, -13, 9, 6, pal.grass ?? pal.leaf, { tone: 0.75 });
  }
  data.contact = { w: 30, a: 0.28 };
  return finish(data, { season });
}
// A pinwheel on a stick: four soft-folded sails round a pin; it turns in the wind.
export function pinwheel(seed, { pal, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Pinwheel', { cat: 'Garden things', main: pal.cloth ?? 'coral', accent: pal.cloth2 ?? 'butter' });
  add({ name: 'Stick', type: 'path', pts: rrect(-1.2, -34, 1.2, 0, 0.8), soft: false, ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.4 });
  const cx = 0;
  const cy = -36;
  const cols = [pal.cloth ?? 'coral', pal.cloth2 ?? 'butter', pal.cloth3 ?? 'sky', pal.bloom ?? 'rose'];
  for (let k = 0; k < 4; k++) {
    const a = k * 90 + 20;
    const pts = [[0, 0], [9.6, -1.6], [9, 3.4], [3, 2.6]].map(([x, y]) => [cx + x * cos(a * DEG) - y * sin(a * DEG), cy + x * sin(a * DEG) + y * cos(a * DEG)]);
    add({ name: 'Sail', type: 'path', pts, sharp: [0, 1, 2], ramp: cols[k], tone: 0.6 + (k % 2) * 0.3, shade: 0.5, rim: 0.5, gloss: 0.15, cast: 0.35 });
  }
  add({ name: 'Pin', type: 'ellipse', e: { cx, cy, rx: 1.8, ry: 1.8 }, ramp: pal.metal ?? 'brass', tone: 0.6, shade: 0.3, gloss: 0.7 });
  for (const [k, c] of [[0, cols[0]], [1, cols[2]]]) add({ name: 'Ribbon', type: 'path', pts: ribbonOf(spine(0.6, -26, 9 + k * 2, 70 + k * 25, 30, 4), 1.6, 0.9), ramp: c, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.25 });
  footTuft(add, r, 0, 9, 6, pal.grass ?? pal.leaf, { tone: 0.75 });
  if (pal.bloom) bloom(add, r, 5.5, -4.5, 2.6, 'wild', pal.bloom2 ?? pal.bloom, { tone: 0.5 });
  data.contact = { w: 10, a: 0.24 };
  return finish(data, { moves: { kind: 'spin', pivot: [cx, cy], speed: 1.2, wind: true } });
}
// A wooden planter box of flowers (a window-box on legs), its boards, soil and blooms in two colours.
export function planter(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Flower planter', { cat: 'Garden things', main: pal.paint ?? pal.wood, accent: pal.bloom });
  const woodR = pal.paint ?? pal.wood;
  const W = 40;
  if (season !== 'winter') {
    for (let k = 0; k < 6; k++) leaf(add, -W / 2 + 4 + k * 6.4, -15, r.range(7, 9), 3, -90 + (k - 2.5) * 16 + r.range(-8, 8), pal.leaf, { tone: 0.75 + (k % 2) * 0.25, rib: false, cast: 0.25 });
    for (let k = 0; k < 5; k++) {
      const x = -W / 2 + 6 + k * 7 + r.range(-1, 1);
      bloom(add, r, x, -20 - (k % 2) * 3.6, r.range(3.2, 3.9), season === 'autumn' ? 'sun' : k % 2 ? 'cosmos' : 'wild', season === 'autumn' ? pal.autumn2 ?? 'butter' : k % 2 ? pal.bloom2 ?? pal.bloom : pal.bloom, { tone: 0.45 });
    }
  }
  const box = add({ name: 'Planter box', type: 'path', pts: rrect(-W / 2, -16, W / 2, -5, 1.4), soft: false, ramp: woodR, tone: 0.85, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  add({ name: 'Board seam', type: 'line', pts: [[-W / 2, -10.5], [W / 2, -10.5]], ramp: woodR, tone: 3, w: 0.8, clip: box.id });
  for (const x of [-W / 2 + 2.5, W / 2 - 2.5]) add({ name: 'Leg', type: 'path', pts: rrect(x - 2, -6, x + 2, 0, 0.8), soft: false, ramp: woodR, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Rim', type: 'path', pts: rrect(-W / 2 - 1.2, -17.4, W / 2 + 1.2, -15, 1), soft: false, ramp: woodR, tone: 0.6, shade: 0.4, rim: 0.5, cast: 0.3 });
  if (season === 'winter') {
    for (let k = 0; k < 3; k++) add({ name: 'Dry stem', type: 'line', pts: [[-W / 2 + 8 + k * 11, -17], [-W / 2 + 9 + k * 11 + r.range(-2, 2), -25 - (k % 2) * 3]], ramp: pal.dry ?? 'sand', tone: 1.8, w: 1 });
    snowOn(add, r, [[-W / 2 - 1, -17.4], [0, -18.2], [W / 2 + 1, -17.4]], { th: 3.2, ramp: snowR(pal), drips: 2 });
    hollySprig(add, r, W / 2 - 6, -19.5, { leaf: pal.holly ?? pal.deep ?? pal.leaf, berry: pal.berry ?? 'coral' });
    snowMound(add, r, 0, W + 6, snowR(pal), 2);
  }
  data.contact = { w: W + 4, a: 0.28 };
  return finish(data, { season });
}
// (rosette, loop, oval, unionPts are used by the themes' own families too)
export { rosette, loop, oval, unionPts };
