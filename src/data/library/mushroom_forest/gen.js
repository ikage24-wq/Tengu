// The mushroom forest's generators (docs/library.md): cosy, damp, glowing caps. Its palette (the Colours tool's
// way from its key colours: toadstool red, chanterelle orange, moss green, and its bun browns, damp greens, dark
// barks, cool glow and lilac), its prop families (the pack's kit in mushroom-forest colours, and its own: giant
// mushrooms in five kinds, a mushroom house, logs with shelf fungi, puffballs, a toadstool table and stools, a
// foraging basket, a rain puddle), the saved picks (night looks for what glows), its backgrounds and effects.
// Seeded, never Math.random.
import { paletteOf, start, finish, seeded, tree, pine, bush, flowers, grass, rock, log, mushrooms, fern, bigLeaves, bloom, leaf, rrect, ribbonOf, spine, lumpPts, unionPts, leafPts, oval, loop, snowOn, snowMound, footTuft, litter, hollySprig, lerp, DEG } from '../meadow/kit.js';
import { fence, sign, bridge, lamp, crookLantern } from '../meadow/kitmade.js';
import { hills, treeline, grove, meadowBand, clouds, frame, skies, bgSet, glowPoints } from '../meadow/kitbg.js';
import { fx, drift, loopDrift, glow, ring, star, sparkles } from '../meadow/kitfx.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const sd = (r) => r.int(1, 99);
export const THEME = 'mushroom_forest';
export const PALETTE = paletteOf('mushroom', {
  red: '#d23e34',
  orange: '#f4aa3e',
  moss: '#6a9e46',
  brown: [30, 0.5, 0.52],
  leaf: [136, 0.36, 0.42],
  wood: [16, 0.3, 0.42],
  stone: [96, 0.08, 0.56],
  glow: [192, 0.62, 0.62],
  lilac: [276, 0.44, 0.64],
  cream: [42, 0.5, 0.66],
  snow: [226, 0.26, 0.66],
  shade: [196, 0.36, 0.42],
});
export const PAL = {
  leaf: 'mushroom_leaf', fresh: 'mushroom_moss', deep: 'mushroom_leaf', grass: 'mushroom_moss', pine: 'mushroom_leaf', fern: 'mushroom_moss', fern2: 'mushroom_leaf',
  autumn: 'mushroom_orange', autumn2: 'mushroom_red', wood: 'mushroom_wood', cut: 'oak', stone: 'mushroom_stone', moss: 'mushroom_moss',
  bloom: 'mushroom_lilac', bloom2: 'mushroom_orange', fruit: 'mushroom_red', berry: 'mushroom_red', snow: 'mushroom_snow', hay: 'mushroom_cream',
  dry: 'mushroom_cream', roof: 'mushroom_red', cloth: 'mushroom_red', cloth2: 'cream', water: 'mushroom_glow', paint: 'mushroom_wood', metal: 'iron',
  glass: 'butter', cap: 'mushroom_red', glowCap: 'mushroom_glow', stem: 'cream', patchRamp: 'cream', centre: 'butter', lily: 'mushroom_leaf',
  reed: 'mushroom_moss', rope: 'mushroom_cream', holly: 'mushroom_leaf', frost: 'sage', twig: 'mushroom_wood', tassel: 'mushroom_red', paper: 'mushroom_orange',
  bigLeaf: 'mushroom_leaf', vein: 'mushroom_moss',
};
const P = PAL;
const GLOW = '#a8f0f8';
const WARM = '#ffd090';

// ---------- the mushroom forest's own families ----------
// A giant mushroom, tree-sized: a stout stem (with its skirt), the gills' shade under a wide cap, soft pale patches
// (big and uneven, never eye-like), moss and little ones at its foot. Kinds: dome (red), funnel (a chanterelle),
// bun (a bolete), parasol (tall and flat), cone (glowing). Snow on the cap in winter, leaves round it in autumn.
function giantMushroom(seed, { pal, kind = 'dome', season = 'all', night = false, name } = {}) {
  const K = {
    dome: { cap: pal.cap, H: 74, w: 64, stemW: 12, patches: true },
    funnel: { cap: pal.orange, H: 62, w: 58, stemW: 10, patches: false },
    bun: { cap: pal.brown, H: 60, w: 58, stemW: 17, patches: false },
    parasol: { cap: pal.cream, H: 90, w: 70, stemW: 7, patches: true },
    cone: { cap: pal.glowCap, H: 70, w: 46, stemW: 9, patches: false },
  }[kind];
  const { data, add, r } = start(seed, name ?? 'Giant mushroom', { cat: 'Giant mushrooms', main: K.cap, accent: pal.stem });
  const H = K.H * r.range(0.94, 1.06);
  const W = K.w * r.range(0.94, 1.06);
  const sw = K.stemW;
  const capY = kind === 'funnel' ? -H * 0.86 : -H * 0.66;
  const lean = r.range(-3, 3);
  const stem = add({ name: 'Stem', type: 'path', pts: [[-sw * 1.25, 0], [-sw * 0.9, -6], [-sw * 0.62 + lean * 0.4, capY * 0.55], [-sw * 0.55 + lean, capY], [sw * 0.55 + lean, capY], [sw * 0.62 + lean * 0.4, capY * 0.55], [sw * 0.9, -6], [sw * 1.3, 0]], sharp: [0, 7], ramp: pal.stem, tone: 0.6, shade: 0.65, rim: 0.45, texture: kind === 'bun' ? 'scales' : 'grain', seed: sd(r) });
  add({ name: 'Stem shade', type: 'path', pts: rrect(-sw * 1.4, capY - 2, sw * 1.4, capY * 0.8, 1), soft: false, ramp: pal.stem, tone: 2.8, shade: 0, alpha: 0.45, outline: false, blur: 1.6, clip: stem.id });
  if (kind === 'dome' || kind === 'parasol') add({ name: 'Skirt', type: 'path', pts: [[-sw * 1.25 + lean * 0.6, capY * 0.7], [lean * 0.6, capY * 0.62], [sw * 1.25 + lean * 0.6, capY * 0.7], [sw * 1.05 + lean * 0.6, capY * 0.6 - 2], [lean * 0.6, capY * 0.55 - 2], [-sw * 1.05 + lean * 0.6, capY * 0.6 - 2]], ramp: pal.stem, tone: 0.3, shade: 0.45, rim: 0.45, cast: 0.4 });
  const cx = lean;
  let capPts;
  let snowEdge;
  if (kind === 'funnel') {
    capPts = [[cx - W * 0.5, capY - 6], [cx - W * 0.36, capY + 2], [cx - sw * 0.7, capY + 6], [cx + sw * 0.7, capY + 6], [cx + W * 0.36, capY + 2], [cx + W * 0.5, capY - 6], [cx + W * 0.2, capY - 9], [cx - W * 0.2, capY - 9]];
    add({ name: 'Gill ridges', type: 'path', pts: [[cx - W * 0.42, capY - 2], [cx, capY + 8], [cx + W * 0.42, capY - 2], [cx, capY + 2]], ramp: K.cap, tone: 1.6, shade: 0.4, outline: false });
    snowEdge = [[cx - W * 0.5, capY - 6.4], [cx - W * 0.2, capY - 9.6], [cx + W * 0.2, capY - 9.6], [cx + W * 0.5, capY - 6.4]];
  } else {
    const dome = kind === 'bun' ? 0.42 : kind === 'parasol' ? 0.16 : kind === 'cone' ? 0.7 : 0.48;
    const ch = W * dome;
    capPts = [[cx - W * 0.5, capY + 2], [cx - W * 0.47, capY - ch * 0.4], [cx - W * 0.33, capY - ch * 0.82], [cx, capY - ch], [cx + W * 0.33, capY - ch * 0.82], [cx + W * 0.47, capY - ch * 0.4], [cx + W * 0.5, capY + 2], [cx, capY + 4]];
    if (kind === 'cone') capPts = [[cx - W * 0.5, capY + 2], [cx - W * 0.36, capY - ch * 0.4], [cx - W * 0.12, capY - ch * 0.88], [cx, capY - ch], [cx + W * 0.12, capY - ch * 0.88], [cx + W * 0.36, capY - ch * 0.4], [cx + W * 0.5, capY + 2], [cx, capY + 4]];
    add({ name: 'Gills', type: 'path', pts: [[cx - W * 0.47, capY + 1.6], [cx, capY + 7], [cx + W * 0.47, capY + 1.6], [cx, capY - 1]], ramp: pal.stem, tone: 1.9, shade: 0.3 });
    snowEdge = capPts.slice(1, 6).map(([x, y]) => [x, y - 0.6]);
  }
  const lit = kind === 'cone';
  const cap = add({ name: 'Cap', type: 'path', pts: capPts, sharp: [0, 6], ramp: K.cap, tone: lit ? (night ? 0.1 : 0.55) : 0.85, shade: 0.65, rim: 0.55, gloss: 0.4, cast: 0.45, texture: kind === 'bun' ? 'speckle' : undefined, seed: sd(r) });
  add({ name: 'Cap shade', type: 'path', pts: [[cx - W * 0.6, capY + 4], [cx + W * 0.6, capY + 4], [cx + W * 0.6, capY - 3], [cx - W * 0.6, capY - 1]], ramp: K.cap, tone: 2.6, shade: 0, alpha: 0.35, outline: false, blur: 1.4, clip: cap.id });
  if (K.patches && season !== 'winter') {
    const spots = [[-0.28, 0.55, 1.2], [0.08, 0.78, 1], [0.3, 0.45, 0.85], [-0.05, 0.36, 0.7]];
    const ch = W * (kind === 'parasol' ? 0.16 : 0.48);
    for (const [fx, fy, k] of spots) add({ name: 'Cap patch', type: 'path', pts: lumpPts(r, cx + fx * W, capY - fy * ch, W * 0.06 * k * 1.4, W * 0.05 * k, 0.24, 10), ramp: 'cream', tone: 0.15, shade: 0.25, outline: false, clip: cap.id, alpha: 0.95 });
  }
  if (kind === 'funnel') add({ name: 'Cap rim light', type: 'line', pts: [[cx - W * 0.48, capY - 6.4], [cx - W * 0.2, capY - 8.8], [cx + W * 0.2, capY - 8.8]], ramp: K.cap, tone: 0.1, w: 1.4, clip: cap.id });
  // (little ones at its foot, moss)
  for (const [i, [mx, mh]] of [[-sw * 1.9, 9], [sw * 2.1, 7]].entries()) {
    add({ name: 'Little stem', type: 'path', pts: rrect(mx - 1.3, -mh * 0.7, mx + 1.3, 0, 0.6), soft: false, ramp: pal.stem, tone: 0.5, shade: 0.4, rim: 0.3 });
    add({ name: 'Little cap', type: 'path', pts: [[mx - mh * 0.55, -mh * 0.6], [mx - mh * 0.38, -mh * 0.95], [mx, -mh * 1.08], [mx + mh * 0.38, -mh * 0.95], [mx + mh * 0.55, -mh * 0.6]], sharp: [0, 4], ramp: i ? pal.orange : K.cap, tone: 0.75, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.4 });
  }
  if (season === 'winter') {
    snowOn(add, r, snowEdge, { th: 4, ramp: pal.snow, drips: 3 });
    snowMound(add, r, 0, sw * 6, pal.snow, 3);
  } else {
    add({ name: 'Moss', type: 'path', pts: [[-sw * 1.6, 0.5], [-sw * 1.3, -4], [-sw * 0.4, -5], [0, -2], [-sw * 0.6, 0.8]], ramp: pal.moss, tone: 0.8, shade: 0.45, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.35 });
    if (season === 'autumn') litter(add, r, 0, sw * 6, [pal.autumn, pal.autumn2], 4);
    else footTuft(add, r, sw * 1.2, 10, 7, pal.grass, { tone: 0.75 });
  }
  if (lit) {
    if (night) add({ name: 'Halo', type: 'ellipse', e: { cx, cy: capY - W * 0.3, rx: W * 0.6, ry: W * 0.5 }, color: GLOW, flat: true, alpha: 0.22, blur: 4, outline: false });
    data.glow = [{ x: round(cx), y: round(capY - W * 0.3), r: night ? 90 : 50, c: GLOW, k: night ? 0.5 : 0.24, flicker: 0.04 }];
  }
  data.contact = { w: W * 0.7, a: 0.32 };
  return finish(data, { season, time: night ? 'night' : undefined, moves: lit ? { kind: 'glow', at: [round(cx), round(capY - W * 0.3)], amount: 0.15, pulse: 3.6 } : { kind: 'sway', pivot: [0, 0], amp: 0.8, period: 4 }, tags: ['shade', 'landmark'] });
}
// A mushroom house: a round stem-house with a red cap roof (pale patches), a round door, two windows (lit at night),
// a chimney, flower pots and a path stone.
function mushroomHouse(seed, { pal, season = 'all', night = false, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Mushroom house', { cat: 'Houses', main: pal.cap, accent: pal.stem });
  const W = 50;
  const body = add({ name: 'House', type: 'path', pts: [[0, 0], [-W * 0.4, 0], [-W * 0.42, -6], [-W * 0.36, -34], [0, -36]], mirror: true, sharp: [1], ramp: pal.stem, tone: 0.55, shade: 0.65, rim: 0.45, texture: 'grain', seed: sd(r) });
  add({ name: 'Foot stones', type: 'path', pts: rrect(-W * 0.44, -5, W * 0.44, 0.5, 2), soft: false, ramp: pal.stone, tone: 1, shade: 0.5, rim: 0.4, texture: 'blocks', seed: sd(r), cast: 0.3 });
  const door = add({ name: 'Round door', type: 'path', pts: [[0, -4.6], [-6, -4.6], [-6, -14], [-4.2, -18.6], [0, -20.2]], mirror: true, sharp: [1], ramp: pal.door ?? pal.wood, tone: 0.95, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), clip: body.id, cast: 0.35 });
  add({ name: 'Door window', type: 'ellipse', e: { cx: 0, cy: -15, rx: 2.4, ry: 2.4 }, ramp: pal.glass, tone: night ? 0 : 0.6, shade: 0.3, gloss: 0.5, clip: door.id });
  add({ name: 'Knob', type: 'ellipse', e: { cx: 3.6, cy: -9.6, rx: 0.9, ry: 0.9 }, ramp: 'brass', tone: 0.6, gloss: 0.7, shade: 0.3 });
  for (const x of [-12.5, 12.5]) {
    const win = add({ name: 'Window', type: 'path', pts: [[x, -18], [x - 4, -18], [x - 4, -23.4], [x - 2.4, -26], [x, -26.6], [x + 2.4, -26], [x + 4, -23.4], [x + 4, -18]], sharp: [1, 7], ramp: pal.glass, tone: night ? 0 : 0.55, shade: night ? 0.15 : 0.35, rim: 0.4, gloss: 0.5, clip: body.id });
    add({ name: 'Window bars', type: 'line', pts: [[x, -18], [x, -26.6]], ramp: pal.wood, tone: 1.6, w: 0.9, clip: win.id });
    if (night) add({ name: 'Window light', type: 'ellipse', e: { cx: x, cy: -22, rx: 3, ry: 3 }, color: '#fff4d0', flat: true, alpha: 0.85, blur: 1, outline: false, clip: win.id });
    add({ name: 'Sill', type: 'path', pts: rrect(x - 5, -18.2, x + 5, -16.6, 0.6), soft: false, ramp: pal.wood, tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.3 });
  }
  add({ name: 'Chimney', type: 'path', pts: rrect(12, -66, 18, -50, 1), soft: false, ramp: pal.stone, tone: 0.9, shade: 0.55, rim: 0.45, texture: 'bricks', seed: sd(r) });
  const capPts = [[-W * 0.62, -33], [-W * 0.58, -44], [-W * 0.4, -56], [0, -62], [W * 0.4, -56], [W * 0.58, -44], [W * 0.62, -33], [0, -30]];
  const cap = add({ name: 'Cap roof', type: 'path', pts: capPts, sharp: [0, 6], ramp: pal.cap, tone: 0.85, shade: 0.65, rim: 0.55, gloss: 0.35, cast: 0.5 });
  add({ name: 'Cap shade', type: 'path', pts: [[-W * 0.7, -30], [W * 0.7, -30], [W * 0.7, -37], [-W * 0.7, -35]], ramp: pal.cap, tone: 2.6, shade: 0, alpha: 0.35, outline: false, blur: 1.4, clip: cap.id });
  if (season !== 'winter') for (const [x, y, k] of [[-17, -48, 1.3], [-2, -56, 1], [14, -46, 1.1], [-26, -39, 0.8], [24, -38, 0.7]]) add({ name: 'Cap patch', type: 'path', pts: lumpPts(r, x, y, 3.4 * k, 2.6 * k, 0.24, 10), ramp: 'cream', tone: 0.15, shade: 0.25, outline: false, clip: cap.id, alpha: 0.95 });
  add({ name: 'Path stone', type: 'path', pts: lumpPts(r, 0, 1.2, 8, 1.8, 0.06, 10), ramp: pal.stone, tone: 0.8, shade: 0.5, rim: 0.5, texture: 'speckle', seed: sd(r) });
  if (season === 'winter') {
    snowOn(add, r, capPts.slice(1, 6).map(([x, y]) => [x, y - 0.4]), { th: 4.2, ramp: pal.snow, drips: 3 });
    snowOn(add, r, [[12, -66], [15, -67], [18, -66]], { th: 2, ramp: pal.snow, drips: 0, name: 'Snow on the chimney' });
    snowMound(add, r, 0, 58, pal.snow, 2.6);
  } else {
    for (const x of [-22, 22]) {
      add({ name: 'Flower pot', type: 'path', pts: [[x - 3.6, 0], [x - 4.4, -6], [x + 4.4, -6], [x + 3.6, 0]], sharp: [0, 1, 2, 3], ramp: pal.pot ?? 'peach', tone: 0.8, shade: 0.55, rim: 0.45, gloss: 0.2, cast: 0.3 });
      bloom(add, r, x, -9, 3, 'wild', x < 0 ? pal.bloom : pal.bloom2, { tone: 0.5, plain: true });
    }
  }
  if (night) data.glow = [{ x: -12, y: -22, r: 60, c: WARM, k: 0.42, flicker: 0.1 }, { x: 12, y: -22, r: 60, c: WARM, k: 0.42, flicker: 0.1 }];
  data.contact = { w: W * 1.1, a: 0.32 };
  return finish(data, { season, time: night ? 'night' : undefined, tags: ['house', 'door'] });
}
// A log with shelf fungi: brackets in tiers along its side, moss, a sprout.
function shelfLog(seed, { pal, season = 'all', name } = {}) {
  const d = log(seed, { kind: 'stump', pal, season, name: name ?? 'Stump with shelf fungi', shrooms: false, w: 40 });
  const { data, add, r } = start(seed + 700, d.name, { cat: 'Logs', main: pal.wood, accent: pal.orange });
  for (const s of d.shapes) add({ ...s, id: undefined });
  data.shapes.forEach((s, i) => (s.id = `s${i + 1}`));
  const tiers = [[-18, -9, 9], [-19.5, -16, 7], [17, -12, 8], [18.5, -19, 6]];
  for (const [x, y, w] of tiers) {
    const s = x < 0 ? -1 : 1;
    add({ name: 'Shelf fungus', type: 'path', pts: [[x - s * 2, y + 1], [x + s * w * 0.4, y - 2.6], [x + s * w, y - 0.6], [x + s * w * 0.9, y + 1.8], [x + s * w * 0.3, y + 2.6]], ramp: s < 0 ? pal.orange : pal.brown, tone: 0.75, shade: 0.55, rim: 0.55, gloss: 0.2, cast: 0.45 });
    add({ name: 'Fungus edge', type: 'line', pts: [[x + s * w * 0.3, y + 1.6], [x + s * w * 0.85, y + 1]], ramp: 'cream', tone: 0.4, w: 0.9 });
  }
  if (season === 'winter') for (const [x, y, w] of tiers.slice(0, 2)) snowOn(add, r, [[x - w, y - 1.2], [x - w * 0.5, y - 3.4], [x, y - 1]], { th: 1.6, ramp: pal.snow, drips: 0 });
  data.contact = d.contact;
  return finish(data, { season });
}
// Puffballs: round white-cream puffs of three sizes on the moss, one letting out a soft puff (cute, no dots).
function puffballs(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Puffballs', { cat: 'Mushrooms', main: pal.cream, accent: pal.moss });
  add({ name: 'Moss', type: 'path', pts: lumpPts(r, 0, -1.4, 22, 3, 0.1, 14, 0.6), ramp: pal.moss, tone: 1, shade: 0.45, rim: 0.45, texture: 'leaves', seed: sd(r) });
  for (const [x, rad] of [[-10, 5.4], [4, 8.4], [15, 4.2]]) {
    const b = add({ name: 'Puffball', type: 'path', pts: lumpPts(r, x, -rad * 0.9, rad, rad * 0.88, 0.05, 14, 0), ramp: pal.cream, tone: 0.5, shade: 0.6, rim: 0.5, gloss: 0.35, texture: 'speckle', seed: sd(r), cast: 0.4 });
    add({ name: 'Puff top', type: 'ellipse', e: { cx: x - rad * 0.1, cy: -rad * 1.55, rx: rad * 0.3, ry: rad * 0.16 }, ramp: pal.cream, tone: 1.4, shade: 0.2, outline: false, clip: b.id });
  }
  if (season === 'winter') {
    snowMound(add, r, 0, 44, pal.snow, 2.2);
    hollySprig(add, r, -18, -2, { leaf: pal.leaf, berry: pal.berry });
  } else {
    add({ name: 'Soft puff', type: 'ellipse', e: { cx: 6, cy: -20, rx: 4, ry: 3 }, ramp: 'cream', tone: 0.1, shade: 0, alpha: 0.55, blur: 1.2, outline: false });
    footTuft(add, r, -18, 8, 6, pal.grass, { tone: 0.75 });
    fernSprig(add, r, 20, pal);
  }
  data.contact = { w: 44, a: 0.24 };
  return finish(data, { season, tags: ['gather', 'puff'] });
}
// (a little fern sprig at a foot)
function fernSprig(add, r, x, pal) {
  for (const a of [-120, -70]) add({ name: 'Fern sprig', type: 'path', pts: ribbonOf(spine(x, 0, 9, a, a < -90 ? -30 : 30, 4), 2.6, 0.6), sharp: [4], ramp: pal.fern ?? pal.leaf, tone: 0.9, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(r) });
}
// A toadstool table and two little toadstool stools (a woodland tea set on the table: a teapot, two cups).
function toadstoolTable(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Toadstool table', { cat: 'Furniture', main: pal.cap, accent: pal.stem });
  const stool = (x, h, w, capR) => {
    add({ name: 'Stool stem', type: 'path', pts: [[x - w * 0.24, 0], [x - w * 0.2, -h * 0.8], [x + w * 0.2, -h * 0.8], [x + w * 0.24, 0]], ramp: pal.stem, tone: 0.55, shade: 0.55, rim: 0.4 });
    const c = add({ name: 'Stool seat', type: 'path', pts: [[x - w / 2, -h * 0.72], [x - w * 0.45, -h], [x, -h * 1.12], [x + w * 0.45, -h], [x + w / 2, -h * 0.72], [x, -h * 0.66]], sharp: [0, 4], ramp: capR, tone: 0.8, shade: 0.6, rim: 0.55, gloss: 0.35, cast: 0.4 });
    return c;
  };
  stool(-26, 10, 14, pal.orange);
  stool(26, 9, 13, pal.brown);
  const top = stool(0, 20, 34, pal.cap);
  if (season !== 'winter') for (const [x, y, k] of [[-8, -21, 1.1], [7, -20.6, 0.9]]) add({ name: 'Cap patch', type: 'path', pts: lumpPts(r, x, y, 2.6 * k, 1.4 * k, 0.24, 10), ramp: 'cream', tone: 0.15, shade: 0.2, outline: false, clip: top.id, alpha: 0.95 });
  // tea set
  add({ name: 'Teapot', type: 'path', pts: lumpPts(r, -3, -25.6, 4.4, 3.4, 0.03, 14), ramp: pal.pot ?? 'sky', tone: 0.6, shade: 0.55, rim: 0.45, gloss: 0.5, cast: 0.4 });
  add({ name: 'Spout', type: 'path', pts: ribbonOf(spine(1, -25.6, 4.6, -30, 0, 2), 1.6, 1.1), ramp: pal.pot ?? 'sky', tone: 0.8, shade: 0.4, rim: 0.4 });
  add({ name: 'Lid knob', type: 'ellipse', e: { cx: -3, cy: -29.6, rx: 1.2, ry: 1 }, ramp: pal.pot ?? 'sky', tone: 0.5, gloss: 0.5, shade: 0.3 });
  for (const x of [8, -11]) add({ name: 'Cup', type: 'path', pts: [[x - 1.8, -22.2], [x - 2.2, -25], [x + 2.2, -25], [x + 1.8, -22.2]], sharp: [0, 1, 2, 3], ramp: 'cream', tone: 0.4, shade: 0.45, rim: 0.4, gloss: 0.4, cast: 0.35 });
  if (season === 'winter') {
    snowOn(add, r, [[-17, -15], [-8, -21.4], [0, -23], [8, -21.4], [17, -15]], { th: 2.2, ramp: pal.snow, drips: 2 });
    snowMound(add, r, 0, 70, pal.snow, 2);
  } else footTuft(add, r, 14, 9, 6, pal.grass, { tone: 0.75 });
  data.contact = { w: 72, a: 0.26 };
  return finish(data, { season, tags: ['sit', 'eat', 'gathering'] });
}
// A foraging basket full of mushrooms, a checked cloth tucked in.
function forageBasket(seed, { pal, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Foraging basket', { cat: 'Picnic things', main: pal.wood, accent: pal.cap });
  add({ name: 'Handle', type: 'line', pts: [[-11, -11], [-9, -21], [0, -24.6], [9, -21], [11, -11]], ramp: pal.basket ?? 'oak', tone: 1.2, w: 2.2 });
  for (const [x, y, c, w] of [[-6, -12.6, pal.cap, 5.6], [2, -14, pal.orange, 6.4], [8, -12, pal.brown, 4.8]]) {
    add({ name: 'Mushroom stem', type: 'path', pts: rrect(x - 1.4, y, x + 1.4, y + 4, 0.6), soft: false, ramp: pal.stem, tone: 0.5, shade: 0.4, rim: 0.3 });
    add({ name: 'Mushroom cap', type: 'path', pts: [[x - w / 2, y + 0.6], [x - w * 0.4, y - w * 0.34], [x, y - w * 0.5], [x + w * 0.4, y - w * 0.34], [x + w / 2, y + 0.6]], sharp: [0, 4], ramp: c, tone: 0.75, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.4 });
  }
  add({ name: 'Cloth', type: 'path', pts: [[-12, -10], [-15.6, -14.6], [-10, -13.4], [-8, -10]], ramp: pal.cloth ?? 'coral', tone: 0.8, shade: 0.45, rim: 0.4, texture: 'stripes', seed: sd(r), cast: 0.35 });
  const b = add({ name: 'Basket', type: 'path', pts: [[-12, -11], [-10.4, -1.6], [-8.6, 0], [8.6, 0], [10.4, -1.6], [12, -11]], sharp: [0, 5], ramp: pal.basket ?? 'oak', tone: 0.9, shade: 0.6, rim: 0.45, texture: 'weave', seed: sd(r), cast: 0.4 });
  add({ name: 'Rim', type: 'path', pts: rrect(-12.6, -12.4, 12.6, -10, 1), soft: false, ramp: pal.basket ?? 'oak', tone: 0.6, shade: 0.4, rim: 0.45, cast: 0.3 });
  void b;
  footTuft(add, r, 12, 8, 6, pal.grass, { tone: 0.75 });
  data.contact = { w: 28, a: 0.3 };
  return finish(data, { tags: ['gather', 'carry'] });
}
// A rain puddle on the moss: still water with a ripple ring, a fallen cap floating, moss at its edge.
function puddle(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Rain puddle', { cat: 'Water', main: pal.water, accent: pal.moss });
  add({ name: 'Moss rim', type: 'path', pts: lumpPts(r, 0, -1.6, 30, 4.4, 0.1, 18, 0.6), ramp: pal.moss, tone: 1.1, shade: 0.45, rim: 0.45, texture: 'leaves', seed: sd(r) });
  add({ name: 'Puddle', type: 'path', pts: lumpPts(r, 1, -1.8, 24, 3.2, 0.08, 18), ramp: season === 'winter' ? pal.snow : 'sky', tone: season === 'winter' ? 0.3 : 0.9, shade: 0.4, rim: 0.5, gloss: 0.6 });
  add({ name: 'Ripple', type: 'line', pts: loop(-5, -1.8, 7, 1.4, 16), ramp: 'sky', tone: 0.1, w: 0.7, clip: `s${data.shapes.length}` });
  add({ name: 'Ripple', type: 'line', pts: loop(-5, -1.8, 12, 2.2, 18, 0.05, 0.45), ramp: 'sky', tone: 0.2, w: 0.6, clip: 's2' });
  if (season !== 'winter') {
    add({ name: 'Floating cap', type: 'path', pts: [[6, -1.2], [7, -3.6], [10.4, -4.4], [13.6, -3.4], [14.4, -1.2], [10.4, -0.4]], ramp: pal.cap, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.3 });
    fernSprig(add, r, -26, pal);
    footTuft(add, r, 26, 8, 6, pal.grass, { tone: 0.75 });
  } else {
    add({ name: 'Ice crack', type: 'line', pts: [[-10, -2.6], [-2, -1.4], [6, -2.4]], ramp: pal.snow, tone: 1.6, w: 0.6, clip: 's2' });
    snowMound(add, r, -24, 14, pal.snow, 2.2);
    snowMound(add, r, 25, 12, pal.snow, 2);
    hollySprig(add, r, 22, -2, { leaf: pal.leaf, berry: pal.berry });
  }
  for (const [px, pw] of [[-17, 4.4], [19, 3.6]]) add({ name: 'Pebble', type: 'path', pts: lumpPts(r, px, -pw * 0.35, pw / 2, pw * 0.35, 0.06, 10, 0), ramp: pal.stone, tone: 0.8, shade: 0.55, rim: 0.4, gloss: 0.2, cast: 0.3 });
  data.contact = { w: 60, a: 0.14 };
  data.rests = 'floor';
  return finish(data, { season, moves: { kind: 'water', ripple: true }, tags: ['water', 'splash'] });
}

const fam = (id, name, cat, draft) => ({ id, name, cat, draft });
const GM = (kind) => (s, o = {}) => giantMushroom(s, { pal: { ...P, orange: 'mushroom_orange', brown: 'mushroom_brown', cream: 'mushroom_cream' }, kind, ...o });
export const FAMILIES = [
  fam('giant_red', 'Giant red toadstool', 'giant mushrooms', (s, o = {}) => GM('dome')(s, { name: 'Giant red toadstool', ...o })),
  fam('giant_funnel', 'Giant chanterelle', 'giant mushrooms', (s, o = {}) => GM('funnel')(s, { name: 'Giant chanterelle', ...o })),
  fam('giant_bun', 'Giant bun cap', 'giant mushrooms', (s, o = {}) => GM('bun')(s, { name: 'Giant bun cap', ...o })),
  fam('giant_parasol', 'Giant parasol', 'giant mushrooms', (s, o = {}) => GM('parasol')(s, { name: 'Giant parasol', ...o })),
  fam('giant_glow', 'Giant glow cone', 'giant mushrooms', (s, o = {}) => GM('cone')(s, { name: 'Giant glow cone', ...o })),
  fam('house', 'Mushroom house', 'houses', (s, o = {}) => mushroomHouse(s, { pal: { ...P, door: 'mushroom_orange', bloom2: 'mushroom_orange' }, name: 'Mushroom house', ...o })),
  fam('damptree', 'Damp oak', 'trees', (s, o = {}) => tree(s, { shape: 'round', pal: { ...P, leaf: 'mushroom_leaf', deep: 'mushroom_leaf', autumn: 'mushroom_orange', autumn2: 'mushroom_brown' }, name: 'Damp oak', ...o })),
  fam('pine', 'Mossy pine', 'trees', (s, o = {}) => pine(s, { pal: P, name: 'Mossy pine', ...o })),
  fam('berrybush', 'Red-berry bush', 'bushes', (s, o = {}) => bush(s, { pal: { ...P, leaf: 'mushroom_leaf' }, kind: 'berry', name: 'Red-berry bush', ...o })),
  fam('fern', 'Fern', 'ferns', (s, o = {}) => fern(s, { pal: { ...P, fern: 'mushroom_moss', fern2: 'mushroom_leaf' }, name: 'Damp fern', ...o })),
  fam('bigleaves', 'Big leaves', 'plants', (s, o = {}) => bigLeaves(s, { pal: P, name: 'Big leaves', ...o })),
  fam('redcaps', 'Red toadstools', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: P, name: 'Red toadstools', ...o })),
  fam('orangecaps', 'Chanterelles', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, cap: 'mushroom_orange', patch: false }, style: 'flat', name: 'Chanterelles', ...o })),
  fam('browncaps', 'Bun caps', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, cap: 'mushroom_brown', patch: false }, name: 'Bun caps', ...o })),
  fam('glowcaps', 'Glow caps', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, glowColour: GLOW }, glow: true, style: 'cone', name: 'Glow caps', ...o })),
  fam('lilaccaps', 'Lilac caps', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, glowCap: 'mushroom_lilac', glowColour: '#e8c8ff' }, glow: true, name: 'Lilac glow caps', ...o })),
  fam('puffballs', 'Puffballs', 'mushrooms', (s, o = {}) => puffballs(s, { pal: { ...P, cream: 'mushroom_cream' }, name: 'Puffballs', ...o })),
  fam('shelflog', 'Stump with shelf fungi', 'logs', (s, o = {}) => shelfLog(s, { pal: { ...P, orange: 'mushroom_orange', brown: 'mushroom_brown' }, name: 'Stump with shelf fungi', ...o })),
  fam('log', 'Mossy log', 'logs', (s, o = {}) => log(s, { kind: 'log', pal: P, name: 'Mossy log', ...o })),
  fam('boulder', 'Damp boulder', 'rocks', (s, o = {}) => rock(s, { kind: 'boulder', pal: { ...P, bloom: 'mushroom_lilac' }, name: 'Damp boulder', ...o })),
  fam('pile', 'Mossy rocks', 'rocks', (s, o = {}) => rock(s, { kind: 'pile', pal: P, name: 'Mossy rocks', ...o })),
  fam('grass', 'Damp grass', 'grasses', (s, o = {}) => grass(s, { pal: { ...P, grass: 'mushroom_moss', dry: 'mushroom_cream' }, extra: 'seeds', name: 'Damp grass', ...o })),
  fam('bells', 'Bell flowers', 'flowers', (s, o = {}) => flowers(s, { kind: 'bell', pal: P, petal: 'mushroom_lilac', name: 'Bell flowers', ...o })),
  fam('table', 'Toadstool table', 'furniture', (s, o = {}) => toadstoolTable(s, { pal: { ...P, orange: 'mushroom_orange', brown: 'mushroom_brown', pot: 'sky' }, name: 'Toadstool table', ...o })),
  fam('basket', 'Foraging basket', 'picnic things', (s, o = {}) => forageBasket(s, { pal: { ...P, orange: 'mushroom_orange', brown: 'mushroom_brown', cloth: 'mushroom_red' }, name: 'Foraging basket', ...o })),
  fam('puddle', 'Rain puddle', 'water', (s, o = {}) => puddle(s, { pal: P, name: 'Rain puddle', ...o })),
  fam('mushlamp', 'Mushroom lamp', 'lamps', (s, o = {}) => lamp(s, { pal: { ...P, glowCap: 'mushroom_glow' }, style: 'mushroom', name: 'Mushroom lamp', light: GLOW, ...o })),
  fam('lantern', 'Cap lantern', 'lamps', (s, o = {}) => crookLantern(s, { pal: { ...P, paper: 'mushroom_orange', tassel: 'mushroom_red' }, name: 'Orange lantern', light: WARM, ...o })),
  fam('fence', 'Rail fence', 'fences', (s, o = {}) => fence(s, { pal: P, style: 'rail', vine: true, name: 'Mossy rail fence', ...o })),
  fam('signpost', 'Signpost', 'signs', (s, o = {}) => sign(s, { pal: { ...P, bloom: 'mushroom_red' }, style: 'arrows', name: 'Mushroom signpost', ...o })),
  fam('bridge', 'Log footbridge', 'bridges', (s, o = {}) => bridge(s, { pal: { ...P, paint: 'mushroom_wood' }, name: 'Log footbridge', ...o })),
];

export const SAVED = [
  ['giant_red', 2, ['all', 'autumn', 'winter'], ['shade', 'landmark']],
  ['giant_funnel', 3, ['all', 'autumn', 'winter'], ['shade']],
  ['giant_bun', 1, ['all', 'winter'], ['shade']],
  ['giant_parasol', 4, ['all', 'autumn'], ['shade', 'tall']],
  ['giant_glow', 2, ['all', 'winter'], ['glow'], true],
  ['house', 1, ['all', 'winter'], ['home', 'door'], true],
  ['damptree', 3, ['all', 'spring', 'autumn', 'winter'], ['shade']],
  ['pine', 2, ['all', 'winter'], ['evergreen']],
  ['berrybush', 2, ['all', 'winter'], ['gather']],
  ['fern', 4, ['all', 'spring', 'autumn', 'winter'], ['bend']],
  ['bigleaves', 3, ['all', 'autumn'], ['hide']],
  ['redcaps', 2, ['all', 'autumn'], ['gather']],
  ['orangecaps', 3, ['all'], ['gather']],
  ['browncaps', 4, ['all'], ['gather']],
  ['glowcaps', 1, ['all'], ['glow'], true],
  ['lilaccaps', 5, ['all'], ['glow'], true],
  ['puffballs', 1, ['all', 'winter'], ['gather', 'puff']],
  ['shelflog', 2, ['all', 'winter'], ['sit']],
  ['log', 3, ['all', 'autumn', 'winter'], ['sit', 'hide']],
  ['boulder', 4, ['all', 'winter'], ['sit']],
  ['pile', 2, ['all'], []],
  ['grass', 2, ['all', 'autumn', 'winter'], ['bend']],
  ['bells', 3, ['all'], ['wildflower']],
  ['table', 1, ['all', 'winter'], ['furniture', 'tea']],
  ['basket', 1, ['all'], ['gather']],
  ['puddle', 1, ['all', 'winter'], ['water']],
  ['mushlamp', 1, ['all', 'winter'], ['light'], true],
  ['lantern', 3, ['all'], ['light'], true],
  ['fence', 1, ['all', 'winter'], ['fence']],
  ['signpost', 2, ['all', 'autumn'], ['read', 'path']],
  ['bridge', 2, ['all', 'winter'], ['stream']],
];

// ---------- backgrounds ----------
// A row of giant mushroom silhouettes (a layer's own): stems and caps of different kinds and heights.
function giantRow(seed, { w = 640, n = 6, h = 90, ramps, stem = 'mushroom_cream', tone = 1.2, alpha, ground = 'mushroom_moss' }) {
  const r = seeded(seed);
  const shapes = [];
  const add = (s) => {
    const o = { id: `s${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = o.pts.map(([x, y]) => [round(x * 10) / 10, round(y * 10) / 10]);
    shapes.push(o);
    return o;
  };
  const items = Array.from({ length: n }, (_, k) => ({ x: ((k + r.range(0.2, 0.8)) / n) * w, s: r.range(0.6, 1.15), c: ramps[k % ramps.length], flat: r() < 0.35 }));
  items.sort((a, b) => a.s - b.s);
  for (const it of items) {
    for (const x of [it.x, ...(it.x - 50 < 0 ? [it.x + w] : []), ...(it.x + 50 > w ? [it.x - w] : [])]) {
      const H = h * it.s;
      const W = H * (it.flat ? 1.1 : 0.85);
      add({ name: 'Giant stem', type: 'path', pts: [[x - H * 0.1, 6], [x - H * 0.07, -H * 0.7], [x + H * 0.07, -H * 0.7], [x + H * 0.1, 6]], ramp: stem, tone: tone - 0.3, shade: 0.5, rim: 0.3, alpha });
      const ch = W * (it.flat ? 0.22 : 0.48);
      add({ name: 'Giant cap', type: 'path', pts: [[x - W / 2, -H * 0.66], [x - W * 0.45, -H * 0.66 - ch * 0.5], [x, -H * 0.66 - ch], [x + W * 0.45, -H * 0.66 - ch * 0.5], [x + W / 2, -H * 0.66], [x, -H * 0.62]], sharp: [0, 4], ramp: it.c, tone, shade: 0.5, rim: 0.4, gloss: 0.15, alpha, cast: 0.3 });
    }
  }
  const pts = [[0, 160]];
  for (let x = 0; x <= w + 0.1; x += 16) pts.push([x, -4 - 3 * sin(x * 0.04)]);
  pts.push([w, 160]);
  add({ name: 'Ground', type: 'path', pts, sharp: [0, pts.length - 1], ramp: ground, tone: tone + 0.1, shade: 0.4, rim: 0.3, texture: 'leaves', seed: r.int(1, 99), alpha });
  return shapes;
}
const SKY = skies({
  dawn: ['#7a7ab8', '#e0a8b8', '#ffd8b4'],
  day: ['#88c0d8', '#c4e0d8', '#f4f0d8'],
  golden: ['#8aa0c8', '#f0b890', '#ffe0a8'],
  dusk: ['#4e4a8a', '#b47aa0', '#f0a88a'],
  night: ['#181c42', '#2c3470', '#54508e'],
}, { stars: 50 });
const SEASONS = {
  spring: { swap: { mushroom_leaf: 'mushroom_moss' } },
  autumn: { swap: { mushroom_leaf: 'mushroom_orange', mushroom_moss: 'mushroom_brown' } },
  winter: { swap: { mushroom_leaf: 'mushroom_snow', mushroom_moss: 'mushroom_snow', mushroom_red: 'mushroom_snow', mushroom_orange: 'mushroom_snow', mushroom_brown: 'mushroom_snow' } },
};
const W = 640;
const smallCaps = { n: 8, draw: (add, r, x, y) => {
  const c = r.pick(['mushroom_red', 'mushroom_orange', 'mushroom_glow']);
  add({ name: 'Little cap', type: 'path', pts: [[x - 4.4, y], [x - 3.2, y - 4], [x, y - 5.6], [x + 3.2, y - 4], [x + 4.4, y]], sharp: [0, 4], ramp: c, tone: 0.7, shade: 0.45, rim: 0.4 });
} };
export const BACKGROUNDS = [
  () => bgSet({
    id: 'giant_cap_wood', name: 'Giant cap wood', theme: THEME, tags: ['giant mushrooms', 'cosy'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'far_wood', depth: 0.2, scroll: 0.25, y: 250, w: W, haze: 0.42, shapes: treeline(101, { w: W, base: 20, h: 60, ramp: 'mushroom_leaf', tone: 1.4, pines: 0.3 }) },
      { id: 'far_caps', depth: 0.38, scroll: 0.4, y: 282, w: W, haze: 0.24, shapes: giantRow(102, { w: W, n: 7, h: 70, ramps: ['mushroom_red', 'mushroom_orange', 'mushroom_brown'], tone: 1.3 }) },
      { id: 'mid_caps', depth: 0.62, scroll: 0.62, y: 322, w: W, haze: 0.06, shapes: giantRow(103, { w: W, n: 4, h: 120, ramps: ['mushroom_red', 'mushroom_brown', 'mushroom_orange'], tone: 1 }) },
      { id: 'moss', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: grove(104, { w: W, n: 0, ramp: 'mushroom_leaf', trunkRamp: 'mushroom_wood', groundRamp: 'mushroom_moss', tone: 1.1, ground: 22, extras: [smallCaps] }) },
    ],
    fog: [{ between: ['far_wood', 'far_caps'], y: 262, h: 26, colour: '#f4f0e0', alpha: 0.36 }, { between: ['far_caps', 'mid_caps'], y: 300, h: 22, colour: '#f4f0e0', alpha: 0.22 }],
    foreground: [{ id: 'fern_frame', scroll: 1.3, y: 360, w: W, shapes: frame(105, { w: W, ramp: 'mushroom_shade', kind: 'ferns', hang: true }) }],
    glows: glowPoints(106, { w: W, n: 12, y0: 260, y1: 340, c: '#a8f0f8', r: 10 }),
  }),
  () => bgSet({
    id: 'damp_hollow', name: 'Damp hollow', theme: THEME, tags: ['hollow', 'mist', 'glow caps'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.1, y: 190, w: W, haze: 0.2, shapes: clouds(111, { w: W, n: 3, y: -100, alpha: 0.75 }) },
      { id: 'far_hills', depth: 0.25, scroll: 0.3, y: 256, w: W, haze: 0.4, shapes: hills(112, { w: W, base: 34, amp: 20, ramp: 'mushroom_leaf', tone: 1.5, K: 3, trees: 8, treeRamp: 'mushroom_leaf', treeTone: 1.6, look: 'pine' }) },
      { id: 'mid_trees', depth: 0.5, scroll: 0.5, y: 300, w: W, haze: 0.14, shapes: grove(113, { w: W, n: 4, h: 100, ramp: 'mushroom_leaf', ramp2: 'mushroom_moss', trunkRamp: 'mushroom_wood', groundRamp: 'mushroom_moss', tone: 1.25, ground: 12, extras: [smallCaps] }) },
      { id: 'near_caps', depth: 0.75, scroll: 0.75, y: 340, w: W, haze: 0.02, shapes: giantRow(114, { w: W, n: 3, h: 84, ramps: ['mushroom_glow', 'mushroom_lilac', 'mushroom_red'], tone: 0.9 }) },
    ],
    fog: [{ between: ['far_hills', 'mid_trees'], y: 268, h: 30, colour: '#eef4ec', alpha: 0.44 }, { between: ['mid_trees', 'near_caps'], y: 312, h: 24, colour: '#eef4ec', alpha: 0.3 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(115, { w: W, ramp: 'mushroom_shade', kind: 'grass', hang: false }) }],
    glows: glowPoints(116, { w: W, n: 14, y0: 260, y1: 345, c: '#c8f8ff', r: 10 }),
  }),
  () => bgSet({
    id: 'toadstool_meadow', name: 'Toadstool meadow', theme: THEME, tags: ['open', 'meadow', 'caps'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 200, w: W, haze: 0.1, shapes: clouds(121, { w: W, n: 4, y: -120 }) },
      { id: 'far_hills', depth: 0.24, scroll: 0.3, y: 258, w: W, haze: 0.34, shapes: hills(122, { w: W, base: 28, amp: 16, ramp: 'mushroom_moss', tone: 1.5, K: 3, trees: 6, treeRamp: 'mushroom_red', treeTone: 1.2, fields: 2, hedgeRamp: 'mushroom_leaf' }) },
      { id: 'mid_caps', depth: 0.5, scroll: 0.5, y: 300, w: W, haze: 0.12, shapes: giantRow(123, { w: W, n: 5, h: 64, ramps: ['mushroom_orange', 'mushroom_red', 'mushroom_cream'], tone: 1.1 }) },
      { id: 'meadow', depth: 0.88, scroll: 0.88, y: 360, w: W, haze: 0, shapes: meadowBand(124, { w: W, h: 24, ramp: 'mushroom_moss', tone: 1.1, flowers: 16, flowerRamps: ['mushroom_red', 'mushroom_orange', 'mushroom_lilac', 'cream'] }) },
    ],
    fog: [{ between: ['far_hills', 'mid_caps'], y: 270, h: 22, colour: '#fbf4e4', alpha: 0.3 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.25, y: 360, w: W, shapes: frame(125, { w: W, ramp: 'mushroom_shade', kind: 'leaves', hang: false }) }],
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('mushroom_spores', 'Drifting spores', { ...T, dur: 6, loop: true, cat: 'ambient', element: 'nature', size: 'big', tags: ['spores', 'cosy'], layers: [
    ...loopDrift('motes', { name: 'Warm spores', color: '#ffd8a0', core: '#fffbe8', n: 12, s: 3.6, spread: 90, rise: 30, sway: 9, swayHz: 0.4, dur: 6, y: -20, seed: 3, a0: 0.85, a1: 0.5 }),
  ] }),
  fx('mushroom_glow_spores', 'Glowing spores', { ...T, dur: 6, loop: true, cat: 'ambient', element: 'stars', size: 'big', tags: ['glow', 'night'], layers: [
    ...loopDrift('motes', { name: 'Glow spores', color: '#a8f0f8', core: '#f4ffff', n: 12, s: 4.4, spread: 90, rise: 38, sway: 10, swayHz: 0.35, dur: 6, y: -16, seed: 5, a0: 0.95, a1: 0.6 }),
    ...loopDrift('sparkles', { name: 'Glints', color: '#d8f8ff', core: '#ffffff', n: 5, s: 2.6, spread: 80, rise: 26, dur: 6, y: -30, seed: 7, a0: 0.8, a1: 0.2 }),
  ] }),
  fx('mushroom_drizzle', 'Soft drizzle', { ...T, dur: 3, loop: true, cat: 'weather', element: 'water', size: 'big', tags: ['rain', 'damp'], layers: [
    ...loopDrift('motes', { name: 'Raindrops', color: '#a8d4f8', core: '#ffffff', n: 22, s: 4, spread: 130, fall: 110, sway: 2, dur: 3, y: -130, seed: 9, a0: 1, a1: 0.7 }),
    ...loopDrift('sparkles', { name: 'Splash glints', color: '#d8ecff', core: '#ffffff', n: 6, s: 2.4, spread: 110, rise: 2, dur: 3, y: -4, seed: 13, a0: 0.8, a1: 0.2 }),
  ] }),
  fx('mushroom_cap_bounce', 'Cap bounce', { ...T, dur: 0.7, cat: 'feedback', element: 'nature', size: 'hit', tags: ['jump', 'bounce'], layers: [
    ring({ t0: 0, t1: 0.5, y: 0, squash: 0.3, s0: 6, s1: 30, a0: 0.9, a1: 0, thick: 5, color: '#ffb890', core: '#fff4e8' }),
    star({ t0: 0, t1: 0.25, y: -6, n: 4, s0: 4, s1: 16, a0: 1, a1: 0, color: '#fff2c0', r0: 0, r1: 20 }),
    drift('motes', { name: 'Spore puff', color: '#ffd8a0', core: '#ffffff', n: 8, s: 4, spread: 26, rise: 14, sway: 4, dur: 0.7, y: -4, seed: 21, stagger: 0.1, a0: 1, a1: 0 }),
  ] }),
  fx('mushroom_glow_pop', 'Glow-cap pop', { ...T, dur: 0.9, cat: 'magic', element: 'stars', size: 'hit', tags: ['glow', 'burst'], layers: [
    glow({ name: 'Core', t0: 0, t1: 0.4, y: -20, s0: 6, s1: 26, a0: 1, a1: 0, color: '#a8f0f8', core: '#f4ffff' }),
    ring({ t0: 0.03, t1: 0.6, y: -20, s0: 4, s1: 30, a0: 0.9, a1: 0, thick: 5, color: '#a8f0f8', core: '#ffffff' }),
    drift('motes', { name: 'Spores out', color: '#c8f8ff', core: '#ffffff', n: 10, s: 3.6, spread: 34, rise: 10, sway: 5, dur: 0.9, y: -20, seed: 31, stagger: 0.15, a0: 1, a1: 0.4 }),
  ] }),
  fx('mushroom_forage', 'Forage find', { ...T, dur: 0.9, cat: 'pickup', element: 'nature', size: 'tap', tags: ['gather'], layers: [
    glow({ name: 'Warm glow', t0: 0, t1: 0.5, y: -10, s0: 5, s1: 18, a0: 0.9, a1: 0, color: '#ffc890', core: '#fffbe8' }),
    star({ t0: 0.02, t1: 0.3, y: -12, n: 4, s0: 4, s1: 14, a0: 1, a1: 0, color: '#fff2c0', r0: 0, r1: 30 }),
    sparkles({ t0: 0.08, t1: 0.9, y: -12, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 20, rise: 16, color: '#ffd8a0', core: '#ffffff', seed: 41 }),
  ] }),
];
