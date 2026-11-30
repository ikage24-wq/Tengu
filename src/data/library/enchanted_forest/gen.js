// The enchanted forest's generators (docs/library.md): glowing, hushed, magical. Its palette (the Colours tool's way
// from its key colours: deep teal leaves, soft lavender, a warm glow yellow, and its mosses, purple-grey barks,
// rune cyan and fairy pink), its prop families (the pack's kit in enchanted colours and styles, and its own: ancient
// trees with great roots, glowing mushrooms, lantern flowers, rune stones, crystals, a mossy stone arch, a fairy
// door in a stump, a moon pool, a toadstool ring, glowing ferns and big leaves), the saved picks (night looks for
// everything that glows), its backgrounds (a glowing glade, an ancient wood, a misty hollow) and its effects
// (fireflies, wisps, spores of light, rune sparks). Seeded, never Math.random.
import { paletteOf, start, finish, seeded, tree, pine, bush, flowers, grass, rock, log, mushrooms, lilies, fern, bigLeaves, bloom, leaf, crown, trunk, rrect, ribbonOf, spine, lumpPts, unionPts, leafPts, oval, loop, rosette, snowOn, snowMound, footTuft, litter, lerp, DEG } from '../meadow/kit.js';
import { fence, sign, bench, bridge, lamp, crookLantern, statue } from '../meadow/kitmade.js';
import { hills, treeline, grove, meadowBand, clouds, frame, skies, bgSet, glowPoints } from '../meadow/kitbg.js';
import { fx, drift, loopDrift, glow, ring, star, sparkles } from '../meadow/kitfx.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const sd = (r) => r.int(1, 99);
export const THEME = 'enchanted_forest';
export const PALETTE = paletteOf('enchanted', {
  teal: '#5aa88a',
  lavender: '#b49ae0',
  glow: '#ffe9a8',
  leaf: [150, 0.44, 0.36],
  moss: [92, 0.44, 0.52],
  bark: [268, 0.14, 0.5],
  stone: [36, 0.1, 0.56],
  rune: [188, 0.72, 0.6],
  pink: [322, 0.56, 0.7],
  autumn: [300, 0.38, 0.52],
  gold: [40, 0.8, 0.56],
  snow: [226, 0.26, 0.66],
  shade: [212, 0.4, 0.42],
  wood: [24, 0.34, 0.46],
});
export const PAL = {
  leaf: 'enchanted_teal', fresh: 'enchanted_moss', deep: 'enchanted_leaf', grass: 'enchanted_moss', pine: 'enchanted_leaf', fern: 'enchanted_teal', fern2: 'enchanted_leaf',
  autumn: 'enchanted_autumn', autumn2: 'enchanted_gold', wood: 'enchanted_bark', cut: 'enchanted_wood', stone: 'enchanted_stone', moss: 'enchanted_moss',
  bloom: 'enchanted_pink', bloom2: 'enchanted_lavender', bloomLight: 'cream', fruit: 'enchanted_glow', berry: 'enchanted_rune', snow: 'enchanted_snow',
  hay: 'enchanted_gold', dry: 'enchanted_gold', roof: 'enchanted_lavender', cloth: 'enchanted_lavender', cloth2: 'cream', water: 'enchanted_rune',
  paint: 'enchanted_wood', metal: 'iron', glass: 'enchanted_glow', cap: 'enchanted_lavender', glowCap: 'enchanted_lavender', stem: 'cream', patchRamp: 'cream',
  centre: 'enchanted_glow', disc: 'enchanted_wood', puff: 'cream', lily: 'enchanted_teal', reed: 'enchanted_moss', rope: 'enchanted_gold', holly: 'enchanted_leaf',
  frost: 'sage', twig: 'enchanted_bark', tassel: 'enchanted_pink', paper: 'enchanted_glow', rune: 'enchanted_rune', crystal: 'enchanted_lavender', bigLeaf: 'enchanted_teal', vein: 'enchanted_rune',
};
const P = PAL;
const GLOW = '#ffe9a8';
const RUNE = '#8af0f0';
const PINK = '#ffc8e8';

// A piece's light: its glow (the room's light) and, at night, a soft halo drawn on it and a bigger, brighter pool.
function lit(add, data, { x, y, c, night, r: rad = 13, k = 0.24 }) {
  if (night) {
    add({ name: 'Halo', type: 'ellipse', e: { cx: x, cy: y, rx: rad, ry: rad }, color: c, flat: true, alpha: 0.24, blur: 3.5, outline: false });
    add({ name: 'Halo heart', type: 'ellipse', e: { cx: x, cy: y, rx: rad * 0.45, ry: rad * 0.45 }, color: '#fffaf0', flat: true, alpha: 0.32, blur: 2, outline: false });
  }
  data.glow = [...(data.glow ?? []), { x: round(x), y: round(y), r: night ? 80 : 44, c, k: night ? 0.48 : k, flicker: 0.05 }];
}

// ---------- the enchanted forest's own families ----------
// An ancient tree: a broad trunk on great roots, a hollow with a soft light inside, moss on its shoulders, a wide
// teal crown, moss strands hanging; violet in autumn, frosted in winter.
function ancientTree(seed, { pal, season = 'all', night = false, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Ancient tree', { cat: 'Trees', main: pal.leaf, accent: pal.wood });
  const H = r.range(112, 124);
  const tw = 15;
  const top = -H * 0.5;
  for (const [x0, ang, len, w] of [[-tw * 0.7, 168, 24, 9], [tw * 0.7, 12, 26, 9], [-tw * 0.3, 128, 14, 6], [tw * 0.35, 58, 13, 6]]) {
    add({ name: 'Great root', type: 'path', pts: ribbonOf(spine(x0, -tw * 0.5, len, ang, ang > 90 ? -24 : 24, 5), w, 2.4), ramp: pal.wood, tone: 1.05, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r) });
  }
  const tk = add({ name: 'Trunk', type: 'path', pts: [[-tw, 0], [-tw * 0.82, -tw * 0.5], [-tw * 0.62, top * 0.5], [-tw * 0.7, top], [tw * 0.7, top], [tw * 0.6, top * 0.5], [tw * 0.84, -tw * 0.5], [tw, 0]], sharp: [0, 7], ramp: pal.wood, tone: 1.1, shade: 0.7, rim: 0.45, texture: 'grain', seed: sd(r) });
  for (const [x, a] of [[-tw * 0.3, -4], [tw * 0.25, 6]]) add({ name: 'Bark spiral', type: 'line', pts: [[x, -4], [x + a * 0.5, top * 0.35], [x - a * 0.3, top * 0.7], [x + a * 0.2, top]], ramp: pal.wood, tone: 2.9, w: 1.1, taper: true, clip: tk.id });
  const hollow = add({ name: 'Hollow', type: 'path', pts: [[-4.4, -10], [-4.6, -20], [-2.6, -25], [0, -26.4], [2.6, -25], [4.6, -20], [4.4, -10]], sharp: [0, 6], ramp: pal.wood, tone: 3.4, shade: 0, outline: false, clip: tk.id });
  add({ name: 'Hollow light', type: 'ellipse', e: { cx: 0, cy: -13, rx: 3.6, ry: 4 }, color: night ? '#fff4c8' : '#ffe8a0', flat: true, alpha: night ? 0.9 : 0.55, blur: 1.4, outline: false, clip: hollow.id });
  add({ name: 'Moss on the roots', type: 'path', pts: [[-tw * 1.9, -4], [-tw * 1.4, -8.4], [-tw * 0.8, -9.6], [-tw * 0.9, -6], [-tw * 1.6, -2.6]], ramp: pal.moss, tone: 0.8, shade: 0.45, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.35 });
  const winter = season === 'winter';
  const leafR = season === 'autumn' ? pal.autumn : pal.leaf;
  const cy = -H + 26;
  if (winter) {
    for (const [ang, len] of [[-150, 40], [-115, 36], [-65, 36], [-30, 40]]) {
      const sp = spine(0, top + 4, len, ang, ang < -90 ? 20 : -20, 6);
      add({ name: 'Limb', type: 'path', pts: ribbonOf(sp, 7, 2.2), ramp: pal.wood, tone: 1.1, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r) });
      snowOn(add, r, sp.slice(1, 6).map(([x, y]) => [x, y - 2.6]), { th: 2.6, ramp: pal.snow, drips: 1 });
    }
    snowMound(add, r, 0, 70, pal.snow, 3.4);
  } else {
    crown(add, r, { cx: 0, cy, rx: 46, ry: 30, ramp: leafR, ramp2: season === 'autumn' ? pal.autumn2 : pal.deep, tone: 1.05, tips: 3 });
    for (let k = 0; k < 2; k++) {
      const x = k ? 26 : -30;
      const sp = spine(x, cy + 20, r.range(16, 22), 90 + r.range(-5, 5), r.range(-16, 16), 5);
      add({ name: 'Hanging vine', type: 'line', pts: sp, ramp: pal.leaf, tone: 2, w: 1.2 });
      for (const j of [2, 4]) leaf(add, sp[j][0], sp[j][1], 5.5, 2.2, j === 2 ? (k ? 20 : 160) : (k ? 160 : 20), season === 'autumn' ? pal.autumn2 : pal.moss, { tone: 0.8, rib: false, cast: 0.25 });
    }
    if (season === 'spring') for (const [x, y] of [[-24, cy - 4], [8, cy - 14], [28, cy + 4], [-6, cy + 8]]) bloom(add, r, x, y, 4.4, 'wild', pal.bloom, { tone: 0.4, plain: true, centre: pal.centre });
    if (season === 'autumn') litter(add, r, 0, 60, [pal.autumn, pal.autumn2], 5);
    if (night) for (const [x, y] of [[-30, cy + 26], [22, cy + 30], [36, cy + 10]]) add({ name: 'Wisp', type: 'ellipse', e: { cx: x, cy: y, rx: 2.2, ry: 2.2 }, color: '#fff6c8', flat: true, alpha: 0.95, blur: 0.8, outline: false });
  }
  lit(add, data, { x: 0, y: -15, c: GLOW, night, r: 10, k: 0.16 });
  data.contact = { w: 76, a: 0.32 };
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'sway', pivot: [0, top], amp: 1, period: 4.4 } });
}
// Lantern flowers: arching stems hung with glowing bells (soft light in each), leaves at the foot.
function lanternFlowers(seed, { pal, night = false, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Lantern flowers', { cat: 'Flowers', main: pal.leaf, accent: pal.glass });
  for (let k = 0; k < 4; k++) leaf(add, (k - 1.5) * 3, 0, r.range(9, 11), 3.4, -90 + (k - 1.5) * 34, pal.leaf, { tone: 0.8 + (k % 2) * 0.2, rib: false, curl: k < 2 ? -0.6 : 0.6 });
  for (let k = 0; k < 3; k++) {
    const sp = spine((k - 1) * 3, 0, r.range(22, 30), -90 + (k - 1) * 22, (k - 1) * 60 + 30, 6);
    add({ name: 'Arching stem', type: 'line', pts: sp, ramp: pal.leaf, tone: 2, w: 1.3 });
    for (const j of [3, 5, 6]) {
      const [x, y] = sp[j];
      const w = j === 6 ? 2.8 : 2.4;
      const bell = add({ name: 'Lantern bell', type: 'path', pts: [[x, y], [x - w, y + w * 0.6], [x - w * 1.1, y + w * 1.9], [x, y + w * 2.3], [x + w * 1.1, y + w * 1.9], [x + w, y + w * 0.6]], ramp: pal.glass, tone: night ? 0.05 : 0.45, shade: night ? 0.2 : 0.5, rim: 0.5, gloss: 0.5, cast: 0.3 });
      add({ name: 'Bell light', type: 'ellipse', e: { cx: x, cy: y + w * 1.4, rx: w * 0.55, ry: w * 0.55 }, color: '#fffaf0', flat: true, alpha: night ? 0.9 : 0.5, blur: 0.7, outline: false, clip: bell.id });
    }
  }
  lit(add, data, { x: 0, y: -18, c: GLOW, night, r: 14, k: 0.2 });
  data.contact = { w: 24, a: 0.22 };
  return finish(data, { time: night ? 'night' : undefined, moves: { kind: 'bend', amp: 4, stiff: 0.5 } });
}
// A rune stone: a tall standing stone with a carved spiral that glows, moss on its shoulder (night: the rune bright).
function runeStone(seed, { pal, night = false, season = 'all', name } = {}) {
  const d = rock(seed, { kind: 'standing', pal: { ...pal, rune: pal.rune }, season, name: name ?? 'Rune stone', w: 26 });
  const { data, add, r } = start(seed + 900, d.name, { cat: 'Rocks', main: pal.stone, accent: pal.rune });
  for (const s of d.shapes) add({ ...s, id: undefined });
  data.shapes.forEach((s, i) => (s.id = `s${i + 1}`));
  const H = -d.size[1];
  for (const [y, w] of [[0.28, 6], [0.78, 5]]) add({ name: 'Carved line', type: 'line', pts: [[-w, H * y + 3], [w, H * y + 3]], ramp: pal.rune, tone: night ? 0.1 : 0.7, w: 1.2, clip: 's1' });
  add({ name: 'Rune glow', type: 'ellipse', e: { cx: 0, cy: H * 0.55, rx: 7, ry: 7 }, color: RUNE, flat: true, alpha: night ? 0.45 : 0.2, blur: 2.6, outline: false, clip: 's1' });
  for (const [px, pw] of [[15, 5], [-15, 4]]) add({ name: 'Pebble', type: 'path', pts: lumpPts(r, px, -pw * 0.35, pw / 2, pw * 0.35, 0.06, 10, 0), ramp: pal.stone, tone: 0.8, shade: 0.55, rim: 0.4, gloss: 0.2, cast: 0.3 });
  if (season !== 'winter') bloom(add, r, 12, -6, 2.6, 'star', pal.bloom2, { tone: night ? 0.1 : 0.45, centre: pal.centre });
  lit(add, data, { x: 0, y: H * 0.55, c: RUNE, night, r: 12, k: 0.18 });
  data.contact = d.contact;
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'glow', at: [0, round(H * 0.55)], amount: 0.2, pulse: 3 } });
}
// A mossy stone arch: two pillars of blocks, a round arch over them, moss on top, vines and glowing flowers hanging.
function mossyArch(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Mossy stone arch', { cat: 'Arches', main: pal.stone, accent: pal.moss });
  const W = 56;
  for (const x of [-W / 2, W / 2]) add({ name: 'Pillar', type: 'path', pts: rrect(x - 6, -46, x + 6, 0, 1.5), soft: false, ramp: pal.stone, tone: 1.05, shade: 0.65, rim: 0.45, texture: 'blocks', seed: sd(r) });
  const outer = [];
  const inner = [];
  for (let k = 0; k <= 12; k++) {
    const a = PI + (k / 12) * PI;
    outer.push([cos(a) * (W / 2 + 6), -46 + sin(a) * 24]);
    inner.push([cos(a) * (W / 2 - 6), -46 + sin(a) * 16]);
  }
  add({ name: 'Arch', type: 'path', pts: [...outer, ...inner.reverse()], sharp: [0, 12, 13, 25], ramp: pal.stone, tone: 0.85, shade: 0.6, rim: 0.5, texture: 'blocks', seed: sd(r), cast: 0.4 });
  add({ name: 'Keystone', type: 'path', pts: rrect(-4.4, -72, 4.4, -61, 1.2), soft: false, ramp: pal.stone, tone: 0.6, shade: 0.5, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.4 });
  add({ name: 'Keystone rune', type: 'line', pts: loop(0, -66.5, 2.2, 2.6, 10, 0, 0.85), ramp: pal.rune, tone: night ? 0.1 : 0.6, w: 1.1 });
  const top = outer.slice(2, 11).map(([x, y]) => [x, y - 0.6]);
  if (season === 'winter') {
    snowOn(add, r, top, { th: 3.2, ramp: pal.snow, drips: 3 });
    for (const [x, len] of [[-14, 5], [-4, 3.6], [8, 6], [17, 4]]) {
      const y = -46 - Math.sqrt(max(0, 1 - (x / (W / 2 - 6)) ** 2)) * 16;
      add({ name: 'Icicle', type: 'path', pts: [[x - 1, y], [x, y + len], [x + 1, y]], sharp: [1], ramp: pal.snow, tone: 0.3, shade: 0.4, rim: 0.5, gloss: 0.6 });
    }
    snowMound(add, r, -W / 2, 22, pal.snow, 2.6);
    snowMound(add, r, W / 2, 22, pal.snow, 2.6);
  } else {
    add({ name: 'Moss', type: 'path', pts: [...top.map(([x, y]) => [x, y - 2.2]), ...top.slice().reverse().map(([x, y], i) => [x, y + 2.4 + (i % 3 === 0 ? 2.6 : 0)])], ramp: pal.moss, tone: 0.8, shade: 0.45, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.35 });
    for (const [x0, L] of [[-18, 22], [-6, 14], [12, 26], [22, 12]]) {
      const sp = spine(x0, -46 + -Math.sqrt(max(0, 1 - (x0 / (W / 2)) ** 2)) * 16 + 1, L, 90, r.range(-12, 12), 5);
      add({ name: 'Hanging vine', type: 'line', pts: sp, ramp: pal.leaf, tone: 2, w: 1.1 });
      leaf(add, sp[2][0], sp[2][1], 5, 2, sp[2][0] > 0 ? 20 : 160, season === 'autumn' ? pal.autumn : pal.leaf, { tone: 0.8, rib: false });
      const [bx, by] = sp[5];
      add({ name: 'Glow bud', type: 'ellipse', e: { cx: bx, cy: by + 1, rx: 1.9, ry: 2.2 }, ramp: pal.glass, tone: night ? 0 : 0.4, shade: 0.3, rim: 0.4, gloss: 0.5 });
    }
    footTuft(add, r, -W / 2, 12, 8, pal.moss, { tone: 0.75 });
    footTuft(add, r, W / 2, 12, 8, pal.moss, { tone: 0.75 });
  }
  lit(add, data, { x: 0, y: -40, c: GLOW, night, r: 18, k: 0.14 });
  data.contact = { w: W + 16, a: 0.28 };
  return finish(data, { season, time: night ? 'night' : undefined, tags: ['walk through', 'entrance'] });
}
// A fairy door in a stump: a round-topped little door with a knob, a step, a tiny lantern, mushrooms and moss.
function fairyDoor(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Fairy door stump', { cat: 'Fairy things', main: pal.wood, accent: pal.door ?? pal.lavender });
  const W = 40;
  const H = 34;
  const body = add({ name: 'Stump', type: 'path', pts: [[-W * 0.56, 0], [-W * 0.48, -4], [-W * 0.44, -H * 0.5], [-W * 0.46, -H], [W * 0.46, -H], [W * 0.44, -H * 0.5], [W * 0.48, -4], [W * 0.57, 0]], sharp: [0, 3, 4, 7], ramp: pal.wood, tone: 1.1, shade: 0.7, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Cut top', type: 'ellipse', e: { cx: 0, cy: -H, rx: W * 0.46, ry: W * 0.14 }, ramp: pal.cut, tone: 0.6, shade: 0.45, rim: 0.45, cast: 0.2 });
  add({ name: 'Rings', type: 'line', pts: loop(0.4, -H + 0.2, W * 0.28, W * 0.08, 18), ramp: pal.cut, tone: 2.1, w: 0.7, clip: `s${data.shapes.length}` });
  const door = add({ name: 'Little door', type: 'path', pts: [[0, -3], [-6, -3], [-6, -14], [-4.4, -18.4], [0, -20]], mirror: true, sharp: [1], ramp: pal.door ?? 'enchanted_lavender', tone: 0.9, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), clip: body.id, cast: 0.35 });
  add({ name: 'Door frame', type: 'line', pts: [[-6.6, -3], [-6.6, -14.2], [-4.8, -18.8], [0, -20.6], [4.8, -18.8], [6.6, -14.2], [6.6, -3]], ramp: pal.wood, tone: 0.6, w: 1.4, clip: body.id });
  add({ name: 'Round window', type: 'ellipse', e: { cx: 0, cy: -14.6, rx: 2.2, ry: 2.2 }, ramp: pal.glass, tone: night ? 0 : 0.5, shade: 0.3, gloss: 0.5, clip: door.id });
  add({ name: 'Knob', type: 'ellipse', e: { cx: 3.6, cy: -9, rx: 0.9, ry: 0.9 }, ramp: 'brass', tone: 0.6, gloss: 0.7, shade: 0.3 });
  add({ name: 'Step', type: 'path', pts: rrect(-8, -3, 8, 0.6, 1.2), soft: false, ramp: pal.stone, tone: 0.8, shade: 0.5, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.35 });
  add({ name: 'Lantern hook', type: 'line', pts: [[W * 0.3, -24], [W * 0.42, -24], [W * 0.42, -21]], ramp: 'iron', tone: 1.4, w: 0.9 });
  const lan = add({ name: 'Tiny lantern', type: 'path', pts: rrect(W * 0.42 - 2.2, -21, W * 0.42 + 2.2, -15.4, 1), soft: false, ramp: pal.glass, tone: night ? 0 : 0.45, shade: 0.4, rim: 0.4, gloss: 0.6, cast: 0.3 });
  void lan;
  if (season === 'winter') {
    snowOn(add, r, [[-W * 0.46, -H], [-W * 0.2, -H - W * 0.13], [W * 0.2, -H - W * 0.13], [W * 0.46, -H]], { th: 3.2, ramp: pal.snow, drips: 2 });
    snowMound(add, r, 0, W * 1.3, pal.snow, 2.4);
  } else {
    for (const [i, [mx, h]] of [[-W * 0.6, 9], [-W * 0.5 - 4, 6]].entries()) {
      add({ name: 'Mushroom stem', type: 'path', pts: rrect(mx - 1.2, -h * 0.7, mx + 1.2, 0, 0.6), soft: false, ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.3 });
      add({ name: 'Glow cap', type: 'path', pts: [[mx - h * 0.55, -h * 0.6], [mx - h * 0.38, -h * 0.95], [mx, -h * 1.08], [mx + h * 0.38, -h * 0.95], [mx + h * 0.55, -h * 0.6]], sharp: [0, 4], ramp: pal.cap, tone: night ? 0.1 : 0.6, shade: 0.55, rim: 0.5, gloss: 0.45, cast: 0.4 });
      void i;
    }
    add({ name: 'Moss', type: 'path', pts: [[-W * 0.46, -H + 1], [-W * 0.3, -H - 2.6], [-W * 0.1, -H - 1.4], [-W * 0.2, -H + 3], [-W * 0.4, -H + 5]], ramp: pal.moss, tone: 0.8, shade: 0.45, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.35 });
  }
  lit(add, data, { x: W * 0.42, y: -18, c: GLOW, night, r: 9, k: 0.2 });
  data.contact = { w: W * 1.3, a: 0.32 };
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'hinge', pivot: [-6, -11], open: 80, swing: 'away' }, tags: ['door', 'fairy'] });
}
// A moon pool: a ring of mossy stones round still glowing water, a lily on it, a light rising from it at night.
function moonPool(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Moon pool', { cat: 'Water', main: pal.stone, accent: pal.water });
  add({ name: 'Water', type: 'path', pts: oval(0, -3, 30, 6.4, 24), ramp: pal.water, tone: night ? 0.3 : 0.9, shade: 0.4, rim: 0.5, gloss: 0.6 });
  add({ name: 'Moon in the water', type: 'ellipse', e: { cx: -8, cy: -3.4, rx: 5, ry: 1.4 }, color: '#f4faff', flat: true, alpha: night ? 0.9 : 0.5, blur: 0.8, outline: false, clip: 's1' });
  add({ name: 'Ripple', type: 'line', pts: loop(4, -2.8, 16, 3, 18, 0.05, 0.45), ramp: pal.water, tone: 0.1, w: 0.8, clip: 's1' });
  const stones = [[-30, 0, 9, 6], [-17, 2.4, 10, 6.4], [-2, 3.4, 11, 6], [14, 2.6, 10, 6.2], [28, 0.4, 9, 6]];
  for (const [x, y, w, h] of stones) add({ name: 'Rim stone', type: 'path', pts: lumpPts(r, x, y - h / 2, w / 2, h / 2, 0.08, 12, y), ramp: pal.stone, tone: 0.9 + r.range(-0.1, 0.2), shade: 0.6, rim: 0.5, gloss: 0.15, texture: 'speckle', seed: sd(r), cast: 0.4 });
  for (const [x, y] of [[-24, -7], [22, -6.4]]) add({ name: 'Back stone', type: 'path', pts: lumpPts(r, x, y, 5, 3, 0.08, 10), ramp: pal.stone, tone: 1.3, shade: 0.5, rim: 0.3, texture: 'speckle', seed: sd(r) });
  if (season === 'winter') {
    add({ name: 'Thin ice', type: 'path', pts: oval(0, -3, 26, 5, 22), ramp: pal.snow, tone: 0.3, shade: 0.3, rim: 0.5, gloss: 0.6, alpha: 0.55 });
    for (const x of [-17, 14]) snowOn(add, r, [[x - 5, -2.6], [x, -4.6], [x + 5, -2.6]], { th: 1.8, ramp: pal.snow, drips: 0 });
  } else {
    const ros = rosette(6, -5, 4.6, 1.6, 7, -90, 0.55, 0.5);
    add({ name: 'Glow lily', type: 'path', pts: ros.pts, sharp: [...ros.sharp, ...ros.pts.map((_, i) => i).filter((i) => i % 4 === 2)], ramp: pal.bloom2, tone: night ? 0.05 : 0.4, shade: 0.4, rim: 0.5, cast: 0.35 });
    add({ name: 'Lily pad', type: 'path', pts: oval(11, -3.4, 5, 1.6, 12), ramp: pal.leaf, tone: 0.8, shade: 0.5, rim: 0.4, gloss: 0.3 });
    for (const x of [-30, 28]) add({ name: 'Moss', type: 'path', pts: lumpPts(r, x, -5.4, 4.4, 1.8, 0.1, 10), ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
  }
  if (night) add({ name: 'Rising light', type: 'path', pts: [[-6, -4], [-3, -40], [3, -40], [6, -4]], color: '#dff8ff', flat: true, alpha: 0.18, blur: 3, outline: false });
  lit(add, data, { x: 0, y: -6, c: RUNE, night, r: 14, k: 0.2 });
  data.contact = { w: 70, a: 0.2 };
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'water', ripple: true }, tags: ['water', 'wish'] });
}
// A toadstool ring: little glowing toadstools in a ring on the moss, a soft light in its middle.
function toadstoolRing(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Toadstool ring', { cat: 'Mushrooms', main: pal.cap, accent: pal.stem });
  add({ name: 'Moss patch', type: 'path', pts: oval(0, -2, 30, 5, 22), ramp: pal.moss, tone: 1.2, shade: 0.45, rim: 0.4, texture: 'leaves', seed: sd(r) });
  add({ name: 'Ring light', type: 'ellipse', e: { cx: 0, cy: -2.6, rx: 16, ry: 3 }, color: night ? '#fff8d8' : '#fff2c0', flat: true, alpha: night ? 0.7 : 0.3, blur: 2, outline: false, clip: 's1' });
  const spots = [];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * PI * 2 + 0.3;
    spots.push({ x: cos(a) * 22, y: sin(a) * 3.4 - 2, h: r.range(6, 9.5) * (sin(a) > 0 ? 1.12 : 0.9) });
  }
  spots.sort((p, q) => p.y - q.y);
  for (const s of spots) {
    const { x, y, h } = s;
    add({ name: 'Stem', type: 'path', pts: [[x - 1.4, y], [x - 1, y - h * 0.65], [x + 1, y - h * 0.65], [x + 1.4, y]], ramp: pal.stem, tone: 0.5, shade: 0.5, rim: 0.3 });
    add({ name: 'Toadstool cap', type: 'path', pts: [[x - h * 0.55, y - h * 0.55], [x - h * 0.38, y - h * 0.92], [x, y - h * 1.06], [x + h * 0.38, y - h * 0.92], [x + h * 0.55, y - h * 0.55]], sharp: [0, 4], ramp: pal.cap, tone: night ? 0.1 : 0.65, shade: 0.55, rim: 0.5, gloss: 0.45, cast: 0.4 });
  }
  if (season === 'winter') snowMound(add, r, 0, 56, pal.snow, 2);
  lit(add, data, { x: 0, y: -6, c: PINK, night, r: 14, k: 0.18 });
  data.contact = { w: 64, a: 0.16 };
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'glow', at: [0, -6], amount: 0.15, pulse: 3.2 }, tags: ['fairy', 'gathering'] });
}
// A glowing crystal cluster (the kit's crystal lamp, here in rune blue or lavender).
const crystals = (seed, { pal, night = false, season = 'all', name, colour, light }) => lamp(seed, { pal: { ...pal, crystal: colour }, style: 'crystal', night, season, name, light });

const fam = (id, name, cat, draft) => ({ id, name, cat, draft });
export const FAMILIES = [
  fam('ancient', 'Ancient tree', 'trees', (s, o = {}) => ancientTree(s, { pal: P, name: 'Ancient tree', ...o })),
  fam('silvertree', 'Silver-bark tree', 'trees', (s, o = {}) => tree(s, { shape: 'birch', pal: { ...P, birch: 'cream', mark: 'enchanted_bark', leaf: 'enchanted_teal', autumn: 'enchanted_gold', autumn2: 'enchanted_gold' }, name: 'Silver-bark tree', ...o })),
  fam('glowtree', 'Glow-blossom tree', 'trees', (s, o = {}) => tree(s, { shape: 'blossom', pal: { ...P, leaf: 'enchanted_leaf', bloom: 'enchanted_lavender', bloom2: 'enchanted_pink' }, name: 'Glow-blossom tree', ...o })),
  fam('darkpine', 'Hushed pine', 'trees', (s, o = {}) => pine(s, { pal: { ...P, pine: 'enchanted_leaf' }, name: 'Hushed pine', ...o })),
  fam('glowbush', 'Rune-berry bush', 'bushes', (s, o = {}) => bush(s, { pal: { ...P, leaf: 'enchanted_leaf', berry: 'enchanted_rune' }, kind: 'berry', name: 'Rune-berry bush', ...o })),
  fam('lavbush', 'Lavender-flower bush', 'bushes', (s, o = {}) => bush(s, { pal: { ...P, bloom: 'enchanted_lavender' }, kind: 'flowering', name: 'Lavender-flower bush', ...o })),
  fam('fern', 'Fern', 'ferns', (s, o = {}) => fern(s, { pal: P, name: 'Fern', ...o })),
  fam('bigleaves', 'Glow-vein leaves', 'plants', (s, o = {}) => bigLeaves(s, { pal: P, glow: true, name: 'Glow-vein leaves', ...o })),
  fam('lanterns', 'Lantern flowers', 'flowers', (s, o = {}) => lanternFlowers(s, { pal: P, name: 'Lantern flowers', ...o })),
  fam('starflowers', 'Star flowers', 'flowers', (s, o = {}) => flowers(s, { kind: 'star', pal: P, petal: 'enchanted_lavender', name: 'Star flowers', ...o })),
  fam('bellflowers', 'Moon bells', 'flowers', (s, o = {}) => flowers(s, { kind: 'bell', pal: P, petal: 'enchanted_rune', name: 'Moon bells', ...o })),
  fam('glowcaps', 'Glow caps', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, glowColour: '#e8c8ff' }, glow: true, name: 'Glow caps', ...o })),
  fam('tealcaps', 'Teal toadstools', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, cap: 'enchanted_rune', glowCap: 'enchanted_rune', glowColour: '#a8f0f0' }, glow: true, style: 'cone', name: 'Teal toadstools', ...o })),
  fam('ring', 'Toadstool ring', 'mushrooms', (s, o = {}) => toadstoolRing(s, { pal: P, name: 'Toadstool ring', ...o })),
  fam('grass', 'Moss grass', 'grasses', (s, o = {}) => grass(s, { pal: { ...P, grass: 'enchanted_moss' }, extra: 'flowers', name: 'Mossy grass', ...o })),
  fam('runestone', 'Rune stone', 'rocks', (s, o = {}) => runeStone(s, { pal: P, name: 'Rune stone', ...o })),
  fam('boulder', 'Mossy boulder', 'rocks', (s, o = {}) => rock(s, { kind: 'boulder', pal: P, name: 'Mossy boulder', ...o })),
  fam('crystals', 'Rune crystals', 'crystals', (s, o = {}) => crystals(s, { pal: P, colour: 'enchanted_rune', name: 'Rune crystals', light: RUNE, ...o })),
  fam('amethyst', 'Lavender crystals', 'crystals', (s, o = {}) => crystals(s, { pal: P, colour: 'enchanted_lavender', name: 'Lavender crystals', light: '#e0c8ff', ...o })),
  fam('log', 'Hollow log', 'logs', (s, o = {}) => log(s, { kind: 'log', pal: { ...P, cap: 'enchanted_lavender' }, name: 'Mossy log', ...o })),
  fam('fairydoor', 'Fairy door stump', 'fairy things', (s, o = {}) => fairyDoor(s, { pal: { ...P, door: 'enchanted_lavender' }, name: 'Fairy door stump', ...o })),
  fam('pool', 'Moon pool', 'water', (s, o = {}) => moonPool(s, { pal: P, name: 'Moon pool', ...o })),
  fam('lilies', 'Glow lilies', 'water plants', (s, o = {}) => lilies(s, { pal: { ...P, bloom: 'enchanted_lavender', lily: 'enchanted_teal' }, name: 'Glow lilies', ...o })),
  fam('arch', 'Mossy stone arch', 'arches', (s, o = {}) => mossyArch(s, { pal: P, name: 'Mossy stone arch', ...o })),
  fam('wattle', 'Woven fence', 'fences', (s, o = {}) => fence(s, { pal: { ...P, wood: 'enchanted_wood' }, style: 'wattle', name: 'Woven willow fence', ...o })),
  fam('signpost', 'Wayfinder post', 'signs', (s, o = {}) => sign(s, { pal: { ...P, wood: 'enchanted_wood', bloom: 'enchanted_lavender' }, style: 'arrows', name: 'Wayfinder post', ...o })),
  fam('rootbench', 'Root bench', 'benches', (s, o = {}) => bench(s, { pal: { ...P, wood: 'enchanted_bark' }, style: 'log', name: 'Root bench', ...o })),
  fam('stonebridge', 'Mossy stone bridge', 'bridges', (s, o = {}) => bridge(s, { pal: { ...P, paint: 'enchanted_wood', wood: 'enchanted_wood' }, style: 'stone', name: 'Mossy stone bridge', ...o })),
  fam('stonelantern', 'Stone lantern', 'lamps', (s, o = {}) => lamp(s, { pal: P, style: 'stone', name: 'Stone lantern', light: GLOW, ...o })),
  fam('wisp', 'Wisp lantern', 'lamps', (s, o = {}) => crookLantern(s, { pal: { ...P, wood: 'enchanted_bark', paper: 'enchanted_glow', tassel: 'enchanted_lavender' }, name: 'Wisp lantern', ...o })),
  fam('fox', 'Stone fox', 'statues', (s, o = {}) => statue(s, { pal: { ...P, bloom: 'enchanted_lavender' }, animal: 'fox', name: 'Stone fox', ...o })),
];

export const SAVED = [
  ['ancient', 2, ['all', 'spring', 'autumn', 'winter'], ['shade', 'landmark', 'home'], true],
  ['silvertree', 3, ['all', 'autumn', 'winter'], ['slender']],
  ['glowtree', 1, ['all', 'spring', 'autumn', 'winter'], ['blossom']],
  ['darkpine', 2, ['all', 'winter'], ['evergreen']],
  ['glowbush', 4, ['all', 'winter'], ['berries', 'gather']],
  ['lavbush', 2, ['all', 'spring', 'autumn', 'winter'], []],
  ['fern', 3, ['all', 'spring', 'autumn', 'winter'], ['bend']],
  ['bigleaves', 1, ['all', 'autumn'], ['hide']],
  ['lanterns', 2, ['all'], ['glow'], true],
  ['starflowers', 3, ['all'], ['wildflower']],
  ['bellflowers', 1, ['all'], ['wildflower']],
  ['glowcaps', 2, ['all', 'autumn'], ['glow', 'gather']],
  ['tealcaps', 5, ['all'], ['glow']],
  ['ring', 1, ['all', 'winter'], ['fairy', 'glow'], true],
  ['grass', 2, ['all', 'autumn', 'winter'], ['bend']],
  ['runestone', 1, ['all', 'winter'], ['magic', 'read'], true],
  ['boulder', 3, ['all', 'winter'], ['sit']],
  ['crystals', 2, ['all'], ['magic', 'glow'], true],
  ['amethyst', 4, ['all'], ['magic', 'glow'], true],
  ['log', 2, ['all', 'autumn', 'winter'], ['sit', 'hide']],
  ['fairydoor', 1, ['all', 'winter'], ['door', 'fairy'], true],
  ['pool', 1, ['all', 'winter'], ['water', 'wish'], true],
  ['lilies', 2, ['all', 'winter'], ['pond']],
  ['arch', 1, ['all', 'autumn', 'winter'], ['entrance'], true],
  ['wattle', 1, ['all', 'winter'], ['fence']],
  ['signpost', 3, ['all', 'winter'], ['read', 'path']],
  ['rootbench', 1, ['all'], ['sit', 'rest']],
  ['stonebridge', 1, ['all', 'winter'], ['stream', 'walk on']],
  ['stonelantern', 1, ['all', 'winter'], ['light'], true],
  ['wisp', 1, ['all'], ['light'], true],
  ['fox', 1, ['all', 'winter'], ['guardian']],
];

// ---------- backgrounds ----------
// Tall forest trunks in a row (an old wood's columns), their roots, light between them.
function trunks(seed, { w = 640, n = 6, h = 220, ramp, tone = 1.2, alpha, crownRamp, crownTone = 1.4 }) {
  const r = seeded(seed);
  const shapes = [];
  const add = (s) => {
    const o = { id: `s${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = o.pts.map(([x, y]) => [round(x * 10) / 10, round(y * 10) / 10]);
    shapes.push(o);
    return o;
  };
  if (crownRamp) {
    const cs = [];
    for (let x = -20; x <= w + 20; x += r.range(22, 34)) cs.push({ x, y: -h + r.range(-10, 20), r: r.range(26, 40) });
    const pts = [[0, -h - 80]];
    for (let x = 0; x <= w; x += 6) {
      let y = -h + 40;
      for (const c of cs) if (abs(x - c.x) < c.r) y = max(y, c.y + Math.sqrt(c.r * c.r - (x - c.x) ** 2));
      pts.push([x, y]);
    }
    pts.push([w, -h - 80]);
    add({ name: 'Canopy', type: 'path', pts, soft: false, ramp: crownRamp, tone: crownTone, shade: 0.4, rim: 0.2, texture: 'leaves', seed: r.int(1, 99), alpha });
  }
  for (let k = 0; k < n; k++) {
    const x = ((k + r.range(0.25, 0.75)) / n) * w;
    const tw = r.range(14, 22);
    for (const xx of [x, ...(x - tw * 2 < 0 ? [x + w] : []), ...(x + tw * 2 > w ? [x - w] : [])]) {
      const t = add({ name: 'Trunk', type: 'path', pts: [[xx - tw * 1.9, 6], [xx - tw * 0.75, -tw * 0.7], [xx - tw * 0.5, -h * 0.5], [xx - tw * 0.42, -h], [xx + tw * 0.42, -h], [xx + tw * 0.5, -h * 0.5], [xx + tw * 0.75, -tw * 0.7], [xx + tw * 1.9, 6]], sharp: [0, 7], ramp, tone, shade: 0.6, rim: 0.4, texture: 'grain', seed: r.int(1, 99), alpha });
      add({ name: 'Moss on the bark', type: 'path', pts: [[xx - tw * 0.9, -tw * 0.4], [xx - tw * 0.6, -tw * 2.4], [xx - tw * 0.1, -tw * 1.8], [xx + tw * 0.3, -tw * 0.5]], ramp: 'enchanted_moss', tone: 1.1, shade: 0.4, rim: 0.3, alpha, outline: false, clip: t.id, texture: 'leaves', seed: r.int(1, 99) });
    }
  }
  return shapes;
}
const SKY = skies({
  dawn: ['#6a6aa8', '#c8a0c8', '#f0d0c0'],
  day: ['#6ab0c8', '#a8d8d0', '#e8f4e0'],
  golden: ['#7a90b8', '#d8b8a0', '#f8e0b0'],
  dusk: ['#3e3e80', '#8a6aa8', '#d8a0b0'],
  night: ['#141a3e', '#26306a', '#4a4a8a'],
}, { stars: 60 });
const LIGHTS = {
  dawn: { tint: '#b8a8d8', a: 0.26, glow: '#ffc8d8', ga: 0.2 },
  day: { tint: '#d8f0e8', a: 0.12, glow: '#fff6dc', ga: 0.1 },
  golden: { tint: '#e8c8a0', a: 0.2, glow: '#ffe0a0', ga: 0.24 },
  dusk: { tint: '#8a78c0', a: 0.42, glow: '#e8a0d8', ga: 0.2 },
  night: { tint: '#3a4a8a', a: 0.6, glow: '#8ad0e8', ga: 0.1 },
};
const SEASONS = {
  spring: { swap: { enchanted_teal: 'enchanted_moss' } },
  autumn: { swap: { enchanted_teal: 'enchanted_autumn', enchanted_leaf: 'enchanted_autumn', enchanted_moss: 'enchanted_gold' } },
  winter: { swap: { enchanted_teal: 'enchanted_snow', enchanted_leaf: 'enchanted_snow', enchanted_moss: 'enchanted_snow' } },
};
const W = 640;
const shrooms = { n: 5, draw: (add, r, x, y) => add({ name: 'Glow cap', type: 'path', pts: [[x - 4, y], [x - 3, y - 4], [x, y - 5.4], [x + 3, y - 4], [x + 4, y]], sharp: [0, 4], ramp: 'enchanted_lavender', tone: 0.4, shade: 0.4, rim: 0.4 }) };
export const BACKGROUNDS = [
  () => bgSet({
    id: 'glowing_glade', name: 'Glowing glade', theme: THEME, tags: ['glade', 'glow', 'clearing'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'far_wood', depth: 0.2, scroll: 0.25, y: 250, w: W, haze: 0.45, shapes: treeline(71, { w: W, base: 20, h: 70, ramp: 'enchanted_leaf', tone: 1.3, pines: 0.35 }) },
      { id: 'mid_wood', depth: 0.45, scroll: 0.45, y: 290, w: W, haze: 0.2, shapes: treeline(72, { w: W, base: 16, h: 84, ramp: 'enchanted_teal', tone: 1.4, trunkRamp: 'enchanted_bark', detail: 7, pines: 0.2, texture: 'leaves' }) },
      { id: 'glade_trees', depth: 0.7, scroll: 0.7, y: 326, w: W, haze: 0.04, shapes: grove(73, { w: W, n: 3, h: 120, ramp: 'enchanted_teal', ramp2: 'enchanted_leaf', trunkRamp: 'enchanted_bark', groundRamp: 'enchanted_moss', tone: 1.15, ground: 14, extras: [shrooms] }) },
      { id: 'moss', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(74, { w: W, h: 22, ramp: 'enchanted_moss', tone: 1.1, flowers: 14, flowerRamps: ['enchanted_lavender', 'enchanted_glow', 'enchanted_rune'] }) },
    ],
    fog: [{ between: ['far_wood', 'mid_wood'], y: 262, h: 30, colour: '#e8f8f0', alpha: 0.4 }, { between: ['mid_wood', 'glade_trees'], y: 306, h: 22, colour: '#e8f8f0', alpha: 0.24 }],
    foreground: [{ id: 'fern_frame', scroll: 1.3, y: 360, w: W, shapes: frame(75, { w: W, ramp: 'enchanted_shade', kind: 'ferns', hang: true }) }],
    glows: glowPoints(76, { w: W, n: 16, y0: 220, y1: 340, c: '#fff2a8', r: 10 }),
  }),
  () => bgSet({
    id: 'ancient_wood', name: 'Ancient wood', theme: THEME, tags: ['deep wood', 'trunks', 'canopy'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'far_trunks', depth: 0.2, scroll: 0.25, y: 300, w: W, haze: 0.45, shapes: trunks(81, { w: W, n: 7, h: 260, ramp: 'enchanted_bark', tone: 1.3, crownRamp: 'enchanted_leaf', crownTone: 1.4 }) },
      { id: 'mid_trunks', depth: 0.45, scroll: 0.45, y: 320, w: W, haze: 0.12, shapes: trunks(82, { w: W, n: 4, h: 300, ramp: 'enchanted_bark', tone: 1.75 }) },
      { id: 'ferns', depth: 0.7, scroll: 0.7, y: 340, w: W, haze: 0.05, shapes: meadowBand(83, { w: W, h: 30, ramp: 'enchanted_teal', tone: 1.1, flowers: 10, flowerRamps: ['enchanted_glow', 'enchanted_lavender'] }) },
      { id: 'floor', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(84, { w: W, h: 16, ramp: 'enchanted_moss', tone: 1.15, flowers: 8, flowerRamps: ['enchanted_rune', 'enchanted_pink'] }) },
    ],
    fog: [{ between: ['far_trunks', 'mid_trunks'], y: 250, h: 50, colour: '#e0f0ec', alpha: 0.42 }, { between: ['mid_trunks', 'ferns'], y: 318, h: 24, colour: '#e0f0ec', alpha: 0.26 }],
    foreground: [{ id: 'root_frame', scroll: 1.3, y: 360, w: W, shapes: frame(85, { w: W, ramp: 'enchanted_shade', kind: 'leaves', hang: true }) }],
    glows: glowPoints(86, { w: W, n: 14, y0: 180, y1: 330, c: '#bff8f0', r: 9 }),
  }),
  () => bgSet({
    id: 'misty_hollow', name: 'Misty hollow', theme: THEME, tags: ['mist', 'hollow', 'hills'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.1, y: 190, w: W, haze: 0.2, shapes: clouds(91, { w: W, n: 3, y: -110, alpha: 0.7 }) },
      { id: 'far_hills', depth: 0.22, scroll: 0.28, y: 252, w: W, haze: 0.42, shapes: hills(92, { w: W, base: 34, amp: 24, ramp: 'enchanted_leaf', tone: 1.5, K: 3, trees: 9, treeRamp: 'enchanted_leaf', treeTone: 1.6, look: 'pine' }) },
      { id: 'mid_hills', depth: 0.45, scroll: 0.45, y: 290, w: W, haze: 0.2, shapes: hills(93, { w: W, base: 26, amp: 18, ramp: 'enchanted_teal', tone: 1.4, K: 2, trees: 6, treeRamp: 'enchanted_leaf', treeTone: 1.3 }) },
      { id: 'hollow_trees', depth: 0.68, scroll: 0.68, y: 324, w: W, haze: 0.05, shapes: grove(94, { w: W, n: 4, h: 96, ramp: 'enchanted_leaf', ramp2: 'enchanted_lavender', trunkRamp: 'enchanted_bark', groundRamp: 'enchanted_moss', tone: 1.15, kind: 'blossom', ground: 12, extras: [shrooms] }) },
      { id: 'moss', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(95, { w: W, h: 20, ramp: 'enchanted_moss', tone: 1.1, flowers: 12, flowerRamps: ['enchanted_lavender', 'enchanted_glow'] }) },
    ],
    fog: [{ between: ['far_hills', 'mid_hills'], y: 262, h: 30, colour: '#eef8f4', alpha: 0.48 }, { between: ['mid_hills', 'hollow_trees'], y: 300, h: 26, colour: '#eef8f4', alpha: 0.36 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(96, { w: W, ramp: 'enchanted_shade', kind: 'grass', hang: false }) }],
    glows: glowPoints(97, { w: W, n: 12, y0: 230, y1: 335, c: '#ffd8f0', r: 9 }),
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('enchanted_fireflies', 'Fireflies', { ...T, dur: 6, loop: true, cat: 'ambient', element: 'stars', size: 'big', tags: ['night', 'glow'], layers: [
    ...loopDrift('motes', { name: 'Fireflies', color: '#fff2a8', core: '#ffffff', n: 9, s: 4.4, spread: 100, rise: 18, sway: 14, swayHz: 0.45, dur: 6, y: -40, seed: 3, a0: 1, a1: 0.7 }),
  ] }),
  fx('enchanted_wisps', 'Drifting wisps', { ...T, dur: 7, loop: true, cat: 'ambient', element: 'stars', size: 'big', tags: ['magic', 'glow'], layers: [
    ...loopDrift('motes', { name: 'Wisps', color: '#a8f0f0', core: '#f4ffff', n: 5, s: 7, spread: 110, rise: 26, sway: 18, swayHz: 0.3, dur: 7, y: -50, seed: 5, a0: 0.8, a1: 0.5 }),
    ...loopDrift('sparkles', { name: 'Wisp sparkles', color: '#d8f8ff', core: '#ffffff', n: 5, s: 2.6, spread: 100, rise: 20, dur: 7, y: -54, seed: 7, a0: 0.8, a1: 0.2 }),
  ] }),
  fx('enchanted_light_spores', 'Spores of light', { ...T, dur: 6, loop: true, cat: 'ambient', element: 'nature', size: 'big', tags: ['mushrooms', 'glow'], layers: [
    ...loopDrift('motes', { name: 'Spores', color: '#e0c8ff', core: '#fbf6ff', n: 12, s: 3.4, spread: 70, rise: 40, sway: 8, swayHz: 0.5, dur: 6, y: -10, seed: 9, a0: 0.9, a1: 0.5 }),
  ] }),
  fx('enchanted_mist', 'Low mist', { ...T, dur: 8, loop: true, cat: 'weather', element: 'water', size: 'big', tags: ['mist', 'hush'], layers: [
    glow({ name: 'Mist bank', y: -6, squash: 0.28, s0: 70, s1: 80, a0: 0.22, a1: 0.16, color: '#e8f8f4', core: '#ffffff', t1: 8, add: false }),
    ...loopDrift('motes', { name: 'Mist wisps', color: '#eef8f6', core: '#ffffff', n: 6, s: 16, spread: 100, rise: 4, sway: 14, swayHz: 0.2, dur: 8, y: -8, seed: 11, squash: 0.4, a0: 0.45, a1: 0.3 }),
  ] }),
  fx('enchanted_rune_spark', 'Rune spark', { ...T, dur: 0.9, cat: 'magic', element: 'stars', size: 'hit', tags: ['magic', 'rune'], layers: [
    glow({ name: 'Core', t0: 0, t1: 0.35, y: -24, s0: 6, s1: 26, a0: 1, a1: 0, color: '#8af0f0', core: '#f4ffff' }),
    star({ t0: 0, t1: 0.32, y: -24, n: 4, s0: 6, s1: 24, a0: 1, a1: 0, color: '#c8f8ff', r0: 45, r1: 80 }),
    ring({ t0: 0.04, t1: 0.6, y: -24, s0: 4, s1: 32, a0: 0.9, a1: 0, thick: 4.6, color: '#8af0f0', core: '#ffffff' }),
    sparkles({ t0: 0.08, t1: 0.9, y: -24, n: 8, s0: 3.4, s1: 2, a0: 1, a1: 0.3, spread0: 4, spread1: 32, rise: 8, color: '#b8f8ff', core: '#ffffff', seed: 21 }),
  ] }),
  fx('enchanted_fairy_ring', 'Fairy ring glow', { ...T, dur: 1.4, cat: 'portal', element: 'stars', size: 'big', tags: ['fairy', 'teleport'], layers: [
    glow({ name: 'Floor glow', t0: 0, t1: 1.2, y: 0, squash: 0.32, s0: 10, s1: 40, a0: 0.7, a1: 0, color: '#e8c8ff', core: '#fff8ff' }),
    ring({ t0: 0, t1: 0.9, y: 0, squash: 0.32, s0: 8, s1: 44, a0: 1, a1: 0, thick: 5, color: '#c8a8f0', core: '#ffffff' }),
    ring({ name: 'Second ring', t0: 0.25, t1: 1.2, y: 0, squash: 0.32, s0: 6, s1: 34, a0: 0.8, a1: 0, thick: 4, color: '#ffc8e8', core: '#ffffff' }),
    drift('motes', { name: 'Rising lights', color: '#ffe9a8', core: '#ffffff', n: 10, s: 3.6, spread: 34, rise: 46, sway: 6, dur: 1.4, t0: 0.1, y: -4, seed: 31, stagger: 0.35, a0: 1, a1: 0.6 }),
  ] }),
  fx('enchanted_glow_heal', 'Moonlight mend', { ...T, dur: 1.2, cat: 'heal', element: 'holy', size: 'hit', tags: ['heal', 'moon'], layers: [
    glow({ name: 'Column', t0: 0, t1: 1, y: -24, squash: 2.4, s0: 8, s1: 14, a0: 0.5, a1: 0, color: '#c8f0ff', core: '#ffffff' }),
    drift('sparkles', { name: 'Moon sparkles', color: '#e8f8ff', core: '#ffffff', n: 9, s: 3.4, spread: 18, rise: 44, sway: 3, dur: 1.2, y: -6, seed: 41, stagger: 0.3, a0: 1, a1: 0.3 }),
    ring({ t0: 0.05, t1: 0.7, y: 0, squash: 0.35, s0: 6, s1: 28, a0: 0.8, a1: 0, thick: 4, color: '#a8e8f8', core: '#ffffff' }),
  ] }),
];
