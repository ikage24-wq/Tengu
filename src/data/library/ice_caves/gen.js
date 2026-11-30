// The ice caves' generators (docs/library.md): blue glow, crystal drips. Its palette (made the Colours tool's way
// from its key colours: glowing ice blue, pale frost, a deep blue-violet, and the cave rock, crystal colours, the warm
// woods and cloths of explorers that go with them), its prop families (crystal clusters, a giant crystal, a geode,
// stalagmites and stalactites, a frozen waterfall, an ice arch, glowing ice mushrooms, crystal flowers, an explorer's
// camp, lanterns, a rope ladder, a crystal ball, a frost runestone, silly things from any time...), the saved picks,
// its backgrounds and its effects. Every family drafts from a seed (the same seed, the same piece; never
// Math.random); anything that glows has its night look (lit, its light given to the room).
import { family, paletteOf, crescentPts, crystal, icicles, lump, rock, drift, snowCap, snowBand, glass, halo, glowAt, flame, glint, starShape, post, plank, rope, knob, wheel, edge, rrect, archPts, arc, spine, ribbonOf, sag, starPts, puffPts, lumpPts, leafPts, turn, lerp, LIT, LIT_CORE, WARM, DEG } from '../snowfields/kit.js';
import { caveWall, ceilingIce, spires, crystalBeds, frozenFalls, caveMouth, peaks, snowHills, snowGround, frame, skies, bgSet } from '../snowfields/kitbg.js';
import { fxOf, VIEW } from '../snowfields/kitfx.js';

export const THEME = 'ice_caves';
export const PALETTE = paletteOf('ice_caves', {
  ice: [198, 0.8, 0.64],
  frost: [204, 0.42, 0.66],
  deep: [232, 0.4, 0.5],
  rock: [244, 0.14, 0.54],
  glow: [176, 0.72, 0.56],
  violet: [266, 0.52, 0.62],
  pink: [330, 0.62, 0.66],
  gold: [42, 0.82, 0.6],
  wood: [26, 0.4, 0.48],
  moss: [154, 0.42, 0.48],
  cloth: [10, 0.62, 0.58],
});
const ICE = 'ice_caves_ice';
const FR = 'ice_caves_frost';
const DEEP = 'ice_caves_deep';
const RK = 'ice_caves_rock';
const GL = 'ice_caves_glow';
const VI = 'ice_caves_violet';
const PK = 'ice_caves_pink';
const GD = 'ice_caves_gold';
const WD = 'ice_caves_wood';
const MS = 'ice_caves_moss';
const CL = 'ice_caves_cloth';
const COAL = '#4c3f58';
// (the light each crystal colour gives)
const GLOWC = { [ICE]: '#a8e8ff', [GL]: '#8af0e0', [VI]: '#d8b8ff', [PK]: '#ffc0dc', [FR]: '#d8f0ff', [MS]: '#a8f0c8' };
const { round, max, min, sin, cos, PI, abs } = Math;
const fam = (id, name, cat, def, draw) => family(THEME, { id, name, cat, ...def }, draw);

// ---------- shared bits of this theme ----------
// Its light at night: a halo painted with it and the light it gives the room.
function lit(add, night, x, y, R, ramp, k = 0.45) {
  if (!night) return [];
  halo(add, x, y, R, { c: GLOWC[ramp] ?? '#a8e8ff', core: '#ffffff', a: 0.15 });
  return [glowAt(x, y, round(R * 5), GLOWC[ramp] ?? '#a8e8ff', k)];
}
// Crystals fanning up from one foot, the short ones behind, the longest in front.
function crystalFan(add, r, { x = 0, y = 0, n = 5, len = 30, w = 9, spread = 70, ramp, night, lean = 0 }) {
  const cs = [];
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) - 0.5 : 0;
    cs.push({ ang: -90 + lean + t * spread + r.range(-6, 6), L: len * (1 - abs(t) * 0.75) * r.range(0.85, 1.1), W: w * (0.72 + (1 - abs(t)) * 0.4) * r.range(0.9, 1.1), dx: t * w * 1.5 });
  }
  cs.sort((a, b) => a.L - b.L);
  for (const c of cs) crystal(add, r, { x: x + c.dx, y: y + 2, len: c.L, w: c.W, ang: c.ang, ramp, tone: 0.55, core: night ? GLOWC[ramp] : null, gloss: 0.5 });
}
// A fern of frost: one outline round a curving stem, leaflets pointing out on both sides, shorter toward its tip.
function fernPts(sp, leaf) {
  const n = sp.length;
  const L = [];
  const R = [];
  for (let i = 0; i < n - 1; i++) {
    const [x, y] = sp[i];
    const [bx, by] = sp[i + 1];
    const dx = bx - x;
    const dy = by - y;
    const d = Math.hypot(dx, dy) || 1;
    const nx = -dy / d;
    const ny = dx / d;
    const k = leaf * (1 - i / (n - 1)) + 1;
    L.push([x + nx * 1, y + ny * 1], [x + nx * k + dx * 0.6, y + ny * k + dy * 0.6]);
    R.push([x - nx * 1, y - ny * 1], [x - nx * k + dx * 0.6, y - ny * k + dy * 0.6]);
  }
  const tip = sp[n - 1];
  const pts = [...L, tip, ...R.reverse()];
  return { pts, sharp: pts.map((_, i) => i).filter((i) => i % 2 === 1 || i === L.length) };
}

export const FAMILIES = [
  // ---- crystals ----
  fam('crystals', 'Crystal cluster', 'Crystals', { main: ICE, accent: RK, spec: { c: [ICE, VI, PK, GL], n: [4, 6], len: [30, 42] }, night: true, tags: ['crystal', 'glow', 'gather'] }, (k) => {
    const { add, r, q, night } = k;
    crystalFan(add, r, { y: -5, n: round(q.n), len: q.len, w: q.len * 0.3, spread: 84, ramp: q.c, night });
    rock(add, r, { w: q.len * 1.25, h: q.len * 0.36, ramp: RK, tone: 1.25, snow: 0.6, snowRamp: FR, cracks: 0, name: 'Rock' });
    const glow = lit(add, night, 0, -q.len * 0.5, q.len * 0.55, q.c);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.15 } } : {}) };
  }),
  fam('bigcrystal', 'Giant crystal', 'Crystals', { main: VI, accent: RK, spec: { c: [VI, ICE, GL, PK], h: [62, 76], tilt: [-12, 12] }, night: true, tags: ['crystal', 'glow', 'landmark'] }, (k) => {
    const { add, r, q, night } = k;
    const core = night ? GLOWC[q.c] : null;
    crystal(add, r, { x: -10, y: 0, len: q.h * 0.5, w: 12, ang: -118 + q.tilt * 0.3, ramp: q.c, tone: 0.7, core });
    crystal(add, r, { x: 9, y: 0, len: q.h * 0.42, w: 11, ang: -58 + q.tilt * 0.3, ramp: q.c, tone: 0.65, core });
    crystal(add, r, { x: 0, y: 2, len: q.h, w: q.h * 0.34, ang: -90 + q.tilt, ramp: q.c, tone: 0.5, core, tip: 0.26 });
    crystal(add, r, { x: -16, y: -6, len: 14, w: 6, ang: -142, ramp: q.c, tone: 0.6, core, glinted: false });
    crystal(add, r, { x: 16, y: -6, len: 12, w: 5.6, ang: -40, ramp: q.c, tone: 0.6, core, glinted: false });
    rock(add, r, { w: 46, h: 14, ramp: RK, tone: 1.2, snow: 0.6, snowRamp: FR, cracks: 1, name: 'Rock' });
    const glow = lit(add, night, 0, -q.h * 0.45, q.h * 0.4, q.c, 0.5);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.12 } } : {}) };
  }),
  fam('geode', 'Crystal geode', 'Crystals', { main: RK, accent: VI, spec: { c: [VI, PK, GL, ICE], w: [40, 50] }, night: true, tags: ['crystal', 'gather', 'rare'] }, (k) => {
    const { add, r, q, night } = k;
    const W = q.w;
    const H = W * 0.8;
    const cy = -H / 2;
    add({ name: 'Geode shell', type: 'path', pts: lumpPts(r, 0, cy, W / 2, H / 2, 0.08, 18, 0.5), ramp: RK, tone: 1.1, shade: 0.6, rim: 0.45, texture: 'speckle', seed: 3, cast: 0.3 });
    const hollow = add({ name: 'Hollow', type: 'ellipse', e: { cx: 0.5, cy: cy + 1, rx: W * 0.34, ry: H * 0.32 }, ramp: DEEP, tone: 1.5, shade: 0.5 });
    add({ name: night ? 'Inner light' : 'Inner gleam', type: 'ellipse', e: { cx: 0, cy: cy + 1, rx: W * 0.2, ry: H * 0.18 }, color: GLOWC[q.c], flat: true, alpha: night ? 0.6 : 0.25, blur: 2, outline: false, clip: hollow.id });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 360 + 15 + r.range(-10, 10);
      const ax = cos(a * DEG);
      const ay = sin(a * DEG);
      crystal(add, r, { x: ax * W * 0.31, y: cy + 1 + ay * H * 0.29, len: r.range(8, 11), w: 5, ang: a + 180, ramp: q.c, tone: 0.45, core: night ? GLOWC[q.c] : null, glinted: false, cast: 0.2 });
    }
    add({ name: 'Rim', type: 'line', pts: arc(0.5, cy + 1, W * 0.35, H * 0.33, 0, 360, 24), ramp: RK, tone: 0.6, w: 2.6 });
    glint(add, -W * 0.1, cy - H * 0.1, 2.6);
    lump(add, r, -W * 0.5, -2.4, 4, 2.6, { ramp: RK, tone: 1.3, name: 'Pebble', rim: 0.4 });
    lump(add, r, W * 0.52, -2, 3.4, 2.2, { ramp: RK, tone: 1.1, name: 'Pebble', rim: 0.4 });
    const glow = lit(add, night, 0, cy, W * 0.42, q.c, 0.4);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.15 } } : {}) };
  }),
  // ---- ice ----
  fam('stalagmites', 'Ice stalagmites', 'Ice', { main: ICE, accent: FR, spec: { n: [3, 5], h: [44, 62] }, tags: ['ice', 'spike', 'cave'] }, (k) => {
    const { add, r, q } = k;
    const n = round(q.n);
    const sp = [];
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) - 0.5 : 0;
      sp.push({ x: t * n * 10 + r.range(-2, 2), H: q.h * (1 - abs(t) * 0.9) * r.range(0.85, 1.05), W: r.range(9, 13) * (1 - abs(t) * 0.4) });
    }
    sp.sort((a, b) => a.H - b.H);
    for (const { x, H, W } of sp) {
      const s = add({ name: 'Stalagmite', type: 'path', pts: [[x - W / 2, 0.5], [x - W * 0.42, -H * 0.32], [x - W * 0.2, -H * 0.7], [x, -H], [x + W * 0.2, -H * 0.68], [x + W * 0.44, -H * 0.3], [x + W / 2, 0.5]], sharp: [0, 3, 6], ramp: ICE, tone: 0.45, shade: 0.5, rim: 0.6, gloss: 0.5, cast: 0.4 });
      add({ name: 'Lit side', type: 'path', pts: [[x - W / 2, 1], [x - W * 0.4, -H * 0.3], [x - W * 0.16, -H * 0.72], [x, -H], [x - W * 0.08, -H * 0.4], [x - W * 0.12, 1]], color: '#ffffff', flat: true, alpha: 0.25, outline: false, clip: s.id });
      for (const f of [0.25, 0.5]) add({ name: 'Drip ring', type: 'line', pts: [[x - W / 2, -H * f + 1.4], [x, -H * f - 0.6], [x + W / 2, -H * f + 1.4]], ramp: FR, tone: 0.2, w: 1, alpha: 0.75, clip: s.id });
    }
    drift(add, r, { w: n * 14 + 10, h: 4, ramp: FR, name: 'Frost' });
    glint(add, sp[sp.length - 1].x - 2, -q.h * 0.6, 2.4);
  }),
  fam('stalactites', 'Hanging stalactites', 'Ice', { main: ICE, accent: RK, rests: 'ceiling', spec: { w: [44, 58], n: [4, 6] }, tags: ['ice', 'ceiling', 'drip'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    const n = round(q.n);
    const spikes = [];
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + 6 + ((W - 12) * i) / (n - 1) + r.range(-1.5, 1.5);
      spikes.push({ x, L: r.range(14, 36) * (i % 2 ? 0.7 : 1), hw: r.range(3.4, 5) });
    }
    for (const { x, L, hw } of spikes) {
      const s = add({ name: 'Stalactite', type: 'path', pts: [[x - hw, 5], [x - hw * 0.5, 5 + L * 0.5], [x + r.range(-0.6, 0.6), 5 + L], [x + hw * 0.5, 5 + L * 0.5], [x + hw, 5]], sharp: [2], ramp: ICE, tone: 0.35, shade: 0.45, rim: 0.6, gloss: 0.5 });
      add({ name: 'Lit side', type: 'path', pts: [[x - hw, 5], [x - hw * 0.5, 5 + L * 0.5], [x, 5 + L], [x - hw * 0.1, 5]], color: '#ffffff', flat: true, alpha: 0.25, outline: false, clip: s.id });
    }
    add({ name: 'Rock', type: 'path', pts: lumpPts(r, 0, 2, W / 2 + 2, 6.6, 0.12, 16), ramp: RK, tone: 1.3, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 4 });
    add({ name: 'Frost', type: 'line', pts: [[-W / 2 + 4, 7.4], [-W * 0.2, 8.4], [W * 0.1, 8], [W / 2 - 4, 7.2]], ramp: FR, tone: 0.2, w: 2.2 });
    const lng = spikes.reduce((a, b) => (b.L > a.L ? b : a));
    add({ name: 'Drop', type: 'path', pts: [[lng.x, 5 + lng.L + 3], [lng.x - 1.4, 5 + lng.L + 5.6], [lng.x, 5 + lng.L + 7], [lng.x + 1.4, 5 + lng.L + 5.6]], sharp: [0], ramp: ICE, tone: 0.3, shade: 0.3, rim: 0.5, gloss: 0.7 });
    glint(add, spikes[1].x, 12, 2.2);
  }),
  fam('icepillar', 'Frozen column', 'Ice', { main: ICE, accent: RK, spec: { h: [86, 104], w: [16, 22] }, tags: ['ice', 'pillar', 'cave'] }, (k) => {
    const { add, r, q } = k;
    const H = q.h;
    const w = q.w;
    const L = [];
    const R = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const nar = 1 - 0.28 * sin(PI * t);
      L.push([-w / 2 * nar + r.range(-0.8, 0.8), -t * H]);
      R.push([w / 2 * nar + r.range(-0.8, 0.8), -t * H]);
    }
    const col = add({ name: 'Ice column', type: 'path', pts: [...L, ...R.reverse()], ramp: ICE, tone: 0.42, shade: 0.5, rim: 0.6, gloss: 0.5 });
    add({ name: 'Inner light', type: 'path', pts: [[-w * 0.3, -2], [-w * 0.12, -H * 0.5], [-w * 0.3, -H + 2], [-w * 0.02, -H + 2], [0, -H * 0.5], [-w * 0.1, -2]], color: '#ffffff', flat: true, alpha: 0.25, outline: false, clip: col.id });
    for (const f of [0.22, 0.48, 0.74]) add({ name: 'Drip ridge', type: 'line', pts: [[-w / 2, -H * f + 2], [0, -H * f - 1], [w / 2, -H * f + 2]], ramp: FR, tone: 0.2, w: 1.1, alpha: 0.7, clip: col.id });
    add({ name: 'Top rock', type: 'path', pts: lumpPts(r, 0, -H - 3, w * 0.9, 7, 0.14, 14), ramp: RK, tone: 1.25, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 5, cast: 0.4 });
    icicles(add, r, -w * 0.85, -w * 0.2, -H + 2.6, { len: 7, ramp: ICE });
    icicles(add, r, w * 0.2, w * 0.85, -H + 2.6, { len: 6, ramp: ICE });
    add({ name: 'Foot rock', type: 'path', pts: lumpPts(r, 0, -3, w * 0.95, 5, 0.14, 14, 0.5), ramp: RK, tone: 1.3, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 6, cast: 0.4 });
    drift(add, r, { w: w * 2.2, h: 3, ramp: FR, name: 'Frost' });
    glint(add, -w * 0.2, -H * 0.62, 2.6);
  }),
  fam('frozenfall', 'Frozen waterfall', 'Ice', { main: ICE, accent: RK, spec: { h: [78, 92], w: [44, 56] }, tags: ['ice', 'waterfall', 'cave', 'landmark'] }, (k) => {
    const { add, r, q } = k;
    const H = q.h;
    const W = q.w;
    rock(add, r, { x: -W * 0.62, w: 22, h: 26, ramp: RK, tone: 1.3, snow: 0.6, snowRamp: FR, cracks: 1, name: 'Side rock' });
    const top = -H + 4;
    const pts = [[-W * 0.36, top]];
    for (let i = 1; i <= 5; i++) pts.push([-W * 0.36 - i * W * 0.035 + r.range(-1, 1), top + ((-top - 8) * i) / 5]);
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const x = -W * 0.54 + ((W * 1.08) * i) / n;
      pts.push([x, -8 + (i % 2 ? 6 : 0) + r.range(-1, 1)]);
    }
    for (let i = 5; i >= 1; i--) pts.push([W * 0.36 + i * W * 0.035 + r.range(-1, 1), top + ((-top - 8) * i) / 5]);
    pts.push([W * 0.36, top]);
    const fall = add({ name: 'Frozen fall', type: 'path', pts, sharp: [n + 6 - n, ...Array.from({ length: n + 1 }, (_, i) => 6 + i).filter((i) => (i - 6) % 2 === 1)], ramp: ICE, tone: 0.35, shade: 0.45, rim: 0.6, gloss: 0.45, texture: 'folds', seed: 4, cast: 0.3 });
    for (let i = 0; i < 4; i++) {
      const fx = -W * 0.28 + i * W * 0.18 + r.range(-2, 2);
      add({ name: 'Ripple', type: 'line', pts: [[fx, top + 4], [fx + r.range(-3, 3), top + H * 0.35], [fx + r.range(-4, 4), top + H * 0.65], [fx + r.range(-3, 5), -10]], color: '#ffffff', w: r.range(1.2, 2.2), alpha: 0.4, taper: true, clip: fall.id });
    }
    add({ name: 'Ledge', type: 'path', pts: lumpPts(r, 0, -H, W * 0.6, 8, 0.15, 16), ramp: RK, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 5, cast: 0.45 });
    snowCap(add, r, edge(-W * 0.5, W * 0.5, -H - 6, 7), { th: 2.6, ramp: FR, drips: 2 });
    add({ name: 'Pool of ice', type: 'path', pts: lumpPts(r, 2, -2, W * 0.72, 4.4, 0.08, 16, 0.6), ramp: ICE, tone: 0.2, shade: 0.3, rim: 0.65, gloss: 0.6 });
    glint(add, -W * 0.12, -H * 0.55, 2.8);
    glint(add, W * 0.2, -H * 0.25, 2, { a: 0.75 });
  }),
  fam('icearch', 'Ice arch', 'Ice', { main: ICE, accent: FR, spec: { w: [64, 80], h: [52, 64], t: [11, 15] }, tags: ['ice', 'arch', 'walk under', 'entrance'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    const H = q.h;
    const T = q.t;
    const outer = arc(0, 0.5, W / 2, H, 180, 360, 16);
    const inner = arc(0, 0.5, W / 2 - T, H - T * 0.9, 360, 180, 14);
    const a = add({ name: 'Ice arch', type: 'path', pts: [...outer, ...inner], sharp: [0, 16, 17, 31], ramp: ICE, tone: 0.4, shade: 0.5, rim: 0.6, gloss: 0.45, cast: 0.3 });
    add({ name: 'Lit face', type: 'path', pts: [[-W / 2 - 2, 2], [-W / 2 + 2, -H * 0.6], [-W * 0.2, -H - 2], [0, -H - 2], [-W * 0.18, -H * 0.8], [-W / 2 + T * 0.6, 2]], color: '#ffffff', flat: true, alpha: 0.24, outline: false, clip: a.id });
    add({ name: 'Frost line', type: 'line', pts: arc(0, 0.5, W / 2 - T * 0.5, H - T * 0.45, 200, 340, 12), ramp: FR, tone: 0.1, w: 1, alpha: 0.6, clip: a.id });
    icicles(add, r, -W * 0.22, W * 0.22, -H + T * 0.9 - 1.6, { len: 9, ramp: ICE });
    snowCap(add, r, arc(0, 0.5, W / 2 - 1, H - 1, 205, 335, 8), { th: 3.4, ramp: FR, drips: 2 });
    rock(add, r, { x: -W / 2 + T * 0.4, w: T * 1.8, h: 9, ramp: RK, tone: 1.3, snow: 0.6, snowRamp: FR, cracks: 0, name: 'Foot rock' });
    rock(add, r, { x: W / 2 - T * 0.4, w: T * 1.6, h: 8, ramp: RK, tone: 1.2, snow: 0.6, snowRamp: FR, cracks: 0, name: 'Foot rock' });
    glint(add, -W * 0.3, -H * 0.6, 2.6);
  }),
  fam('iceboulder', 'Glowing ice boulder', 'Ice', { main: ICE, accent: GL, spec: { w: [34, 44], c: [ICE, GL, VI] }, night: true, tags: ['ice', 'glow', 'rock'] }, (k) => {
    const { add, r, q, night } = k;
    const w = q.w;
    const h = w * 0.72;
    const b = add({ name: 'Ice boulder', type: 'path', pts: lumpPts(r, 0, -h / 2, w / 2, h / 2, 0.1, 16, 0.5), ramp: q.c, tone: 0.4, shade: 0.55, rim: 0.6, gloss: 0.6, cast: 0.3 });
    add({ name: 'Facet', type: 'path', pts: [[-w * 0.5, -h * 0.4], [-w * 0.2, -h], [w * 0.05, -h], [-w * 0.22, -h * 0.45], [-w * 0.42, -h * 0.1]], sharp: [0, 1, 2, 3, 4], color: '#ffffff', flat: true, alpha: 0.26, outline: false, clip: b.id });
    add({ name: 'Deep facet', type: 'path', pts: [[w * 0.1, 0], [w * 0.28, -h * 0.5], [w * 0.55, -h * 0.4], [w * 0.55, 0]], sharp: [0, 1, 2, 3], ramp: q.c, tone: 1.4, flat: true, alpha: 0.3, outline: false, clip: b.id });
    add({ name: night ? 'Inner light' : 'Inner gleam', type: 'ellipse', e: { cx: -w * 0.04, cy: -h * 0.44, rx: w * 0.22, ry: h * 0.22 }, color: GLOWC[q.c], flat: true, alpha: night ? 0.65 : 0.3, blur: 2, outline: false, clip: b.id });
    snowBand(add, r, b.id, { x0: -w / 2, x1: w / 2, y: -h * 0.84, top: -h - 6, amp: 1.6, waves: 3, ramp: FR });
    add({ name: 'Crack', type: 'line', pts: [[w * 0.12, -h * 0.9], [w * 0.2, -h * 0.6], [w * 0.1, -h * 0.36]], ramp: q.c, tone: 1.6, w: 0.8, taper: true, clip: b.id });
    add({ name: 'Crack', type: 'line', pts: [[w * 0.2, -h * 0.6], [w * 0.34, -h * 0.52]], ramp: q.c, tone: 1.6, w: 0.6, taper: true, clip: b.id });
    lump(add, r, -w * 0.58, -2.4, 4.2, 3, { ramp: q.c, tone: 0.4, name: 'Ice pebble', gloss: 0.5 });
    lump(add, r, w * 0.6, -1.8, 3.2, 2.4, { ramp: q.c, tone: 0.5, name: 'Ice pebble', gloss: 0.5 });
    glint(add, -w * 0.16, -h * 0.66, 2.6);
    const glow = lit(add, night, 0, -h * 0.45, w * 0.5, q.c, 0.42);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.15 } } : {}) };
  }),
  // ---- plants of the caves ----
  fam('frostferns', 'Frost ferns', 'Plants', { main: FR, accent: MS, spec: { n: [3, 5], h: [26, 36] }, tags: ['plant', 'frost', 'cave'] }, (k) => {
    const { add, r, q } = k;
    const n = round(q.n);
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) - 0.5 : 0;
      const sp = spine(t * 16, 0, q.h * (1 - abs(t) * 0.45) * r.range(0.9, 1.05), -90 + t * 70, t * 40 + r.range(-8, 8), 6);
      const f = fernPts(sp, 5.2);
      const fr = add({ name: 'Frost fern', type: 'path', pts: f.pts, sharp: f.sharp, ramp: FR, tone: 0.25 + abs(t) * 0.3, shade: 0.45, rim: 0.55, gloss: 0.3, cast: 0.35 });
      add({ name: 'Stem', type: 'line', pts: sp, ramp: FR, tone: 1.4, w: 0.8, taper: true, clip: fr.id });
    }
    drift(add, r, { w: 34, h: 5, ramp: FR, name: 'Frost mound' });
    glint(add, -6, -q.h * 0.7, 2.2);
    glint(add, 8, -q.h * 0.45, 1.8, { a: 0.75 });
    return { moves: { kind: 'bend', amount: 0.25 } };
  }),
  fam('iceshrooms', 'Ice mushrooms', 'Plants', { main: GL, accent: FR, spec: { c: [GL, VI, ICE, PK] }, night: true, tags: ['mushroom', 'glow', 'cute'] }, (k) => {
    const { add, r, q, night } = k;
    const shrooms = [[13, 16, 0.62], [-12, 12, 0.48], [0, 24, 1]];
    for (const [x, h, s] of shrooms) {
      const cw = 22 * s + 2;
      const ch = 11 * s + 1;
      add({ name: 'Stem', type: 'path', pts: [[x - 3.4 * s - 1, 0.5], [x - 2.4 * s - 0.6, -h * 0.5], [x - 2 * s, -h + 1], [x + 2.4 * s, -h + 1], [x + 2.6 * s + 0.6, -h * 0.5], [x + 3.6 * s + 1, 0.5]], ramp: FR, tone: 0.25, shade: 0.5, rim: 0.5, cast: 0.3 });
      add({ name: 'Gills', type: 'ellipse', e: { cx: x, cy: -h + 1.2, rx: cw * 0.42, ry: 1.8 * s + 0.4 }, ramp: q.c, tone: 1.6, shade: 0.3 });
      const cap = add({ name: 'Cap', type: 'path', pts: [[x - cw / 2, -h + 1], ...arc(x, -h + 1, cw / 2, ch, 180, 360, 12), [x + cw / 2, -h + 1]], sharp: [0, 14], ramp: q.c, tone: 0.4, shade: 0.55, rim: 0.6, gloss: 0.55, cast: 0.45 });
      add({ name: 'Frosty rim', type: 'line', pts: arc(x, -h + 1, cw / 2 - 1, ch - 1, 200, 340, 10), color: '#ffffff', w: 1.2, alpha: 0.55, clip: cap.id });
      if (night) add({ name: 'Cap light', type: 'ellipse', e: { cx: x - cw * 0.08, cy: -h - ch * 0.45, rx: cw * 0.28, ry: ch * 0.36 }, color: GLOWC[q.c], flat: true, alpha: 0.7, blur: 1.6, outline: false, clip: cap.id });
    }
    drift(add, r, { w: 46, h: 4.4, ramp: FR, name: 'Frost mound' });
    const glow = lit(add, night, 0, -22, 18, q.c, 0.42);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.2 } } : {}) };
  }),
  fam('iceflowers', 'Crystal flowers', 'Plants', { main: PK, accent: MS, spec: { c: [PK, VI, ICE], n: [3, 4] }, night: true, tags: ['flower', 'glow', 'gather'] }, (k) => {
    const { add, r, q, night } = k;
    const n = round(q.n);
    const heads = [];
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) - 0.5 : 0;
      const sp = spine(t * 22, 0, r.range(18, 28) * (1 - abs(t) * 0.3), -90 + t * 30, t * 16, 5);
      add({ name: 'Leaf', type: 'path', pts: leafPts(sp[1][0], sp[1][1], 8, 2.6, -90 + (i % 2 ? 40 : -40)), sharp: [0, 4], ramp: MS, tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.2 });
      add({ name: 'Stem', type: 'path', pts: ribbonOf(sp, 1.6, 1), ramp: MS, tone: 1, shade: 0.4, rim: 0.3 });
      heads.push(sp[5]);
    }
    for (const [hx, hy] of heads) {
      const st = starPts(hx, hy, 7, 2.6, 6, -90 + r.range(-12, 12));
      const h = add({ name: 'Crystal petals', type: 'path', pts: st.pts, sharp: st.sharp, ramp: q.c, tone: 0.35, shade: 0.45, rim: 0.6, gloss: 0.6, cast: 0.35 });
      add({ name: 'Petal light', type: 'path', pts: starPts(hx - 0.6, hy - 0.6, 4.6, 1.6, 6, -90).pts, color: '#ffffff', flat: true, alpha: 0.3, outline: false, clip: h.id });
      add({ name: 'Heart', type: 'ellipse', e: { cx: hx, cy: hy, rx: 2, ry: 2 }, ...(night ? { color: GLOWC[q.c], flat: true } : { ramp: FR, tone: 0.1, shade: 0.3, gloss: 0.6 }) });
    }
    drift(add, r, { w: 40, h: 4, ramp: FR, name: 'Frost mound' });
    const glow = lit(add, night, 0, -22, 16, q.c, 0.38);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.2 } } : {}) };
  }),
  fam('glowmoss', 'Glowing frost moss', 'Plants', { main: MS, accent: RK, spec: { w: [38, 50] }, night: true, tags: ['moss', 'glow', 'rock'] }, (k) => {
    const { add, r, q, night } = k;
    const w = q.w;
    const h = w * 0.55;
    rock(add, r, { w, h, ramp: RK, tone: 1.2, cracks: 1, name: 'Rock' });
    for (const [fx, fy, s] of [[-0.18, 0.9, 1], [0.22, 0.78, 0.8], [-0.36, 0.5, 0.7]]) {
      const m = add({ name: 'Moss', type: 'path', pts: puffPts(r, fx * w, -fy * h, w * 0.36 * s, 7 * s, { base: -fy * h + 3 * s, lift: 0.3 }), ramp: MS, tone: 0.7, shade: 0.5, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.35 });
      if (night) add({ name: 'Moss glow', type: 'ellipse', e: { cx: fx * w, cy: -fy * h - 1, rx: w * 0.14 * s, ry: 3.4 * s }, color: GLOWC[MS], flat: true, alpha: 0.6, blur: 1.4, outline: false, clip: m.id });
    }
    for (const [x, a] of [[-w * 0.12, -100], [w * 0.2, -70]]) {
      const sp = spine(x, -h * 0.86, 7, a, 60, 4);
      add({ name: 'Sprout', type: 'path', pts: ribbonOf(sp, 1.3, 0.6), ramp: MS, tone: 0.6, shade: 0.4, rim: 0.3 });
      add({ name: 'Sprout tip', type: 'path', pts: leafPts(sp[4][0], sp[4][1], 3.4, 1.6, a + 60), sharp: [0, 4], ramp: MS, tone: 0.4, shade: 0.3, gloss: 0.3 });
    }
    const glow = lit(add, night, 0, -h * 0.8, w * 0.4, MS, 0.36);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.18 } } : {}) };
  }),
  // ---- pools, slides and bridges ----
  fam('frozenpool', 'Frozen pool', 'Ice', { main: ICE, accent: RK, spec: { w: [60, 76] }, night: true, tags: ['pool', 'ice', 'slip', 'glow'] }, (k) => {
    const { add, r, q, night } = k;
    const W = q.w;
    for (const x of [-W * 0.3, W * 0.12]) lump(add, r, x, -6.6, W * 0.2, 4.4, { ramp: RK, tone: 1.4, name: 'Back rim', rim: 0.35, texture: 'speckle' });
    const ice = add({ name: 'Pool ice', type: 'ellipse', e: { cx: 0, cy: -4, rx: W / 2, ry: 6.6 }, ramp: ICE, tone: 0.45, shade: 0.35, rim: 0.7, gloss: 0.8 });
    add({ name: night ? 'Light under the ice' : 'Glow under the ice', type: 'ellipse', e: { cx: W * 0.04, cy: -3.4, rx: W * 0.26, ry: 4 }, color: GLOWC[GL], flat: true, alpha: night ? 0.7 : 0.35, blur: 2.4, outline: false, clip: ice.id });
    add({ name: 'Sheen', type: 'path', pts: [[-W * 0.38, -6.4], [W * 0.02, -9.4], [W * 0.16, -7.6], [-W * 0.24, -5]], color: '#ffffff', flat: true, alpha: 0.45, outline: false, clip: ice.id });
    add({ name: 'Crack', type: 'line', pts: [[W * 0.08, -6], [W * 0.18, -4], [W * 0.3, -4.6]], ramp: ICE, tone: 1.7, w: 0.7, taper: true, clip: ice.id });
    for (const [x, s] of [[-W * 0.46, 1], [-W * 0.18, 0.7], [W * 0.24, 0.85], [W * 0.48, 0.9]]) rock(add, r, { x, y: 1, w: 13 * s, h: 6 * s, ramp: RK, tone: 1.15, snow: 0.8, snowRamp: FR, cracks: 0, name: 'Rim stone' });
    glint(add, -W * 0.12, -8, 2.6);
    const glow = lit(add, night, 0, -6, W * 0.3, GL, 0.4);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.12 } } : {}) };
  }),
  fam('iceslide', 'Ice slide', 'Play', { main: ICE, accent: RK, spec: { w: [76, 92], h: [40, 50] }, tags: ['slide', 'play', 'slip', 'fun'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    const H = q.h;
    for (let i = 0; i < 3; i++) add({ name: 'Ice step', type: 'path', pts: rrect(-W / 2 - 9 + i * 1.6, -H * (0.3 + i * 0.28) - 3, -W / 2 - 2, -H * (0.3 + i * 0.28) + 1, 1.2), ramp: ICE, tone: 0.45, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.3 });
    rock(add, r, { x: -W / 2 + 6, w: 24, h: H, ramp: RK, tone: 1.2, snow: 0.7, snowRamp: FR, cracks: 1, name: 'Tower rock' });
    const sp = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      sp.push([lerp(-W / 2 + 12, W / 2, t), -H + 6 + (H - 8) * (t * t * (3 - 2 * t)) + sin(t * PI) * 4]);
    }
    const slide = add({ name: 'Slide', type: 'path', pts: ribbonOf(sp, 7, 6), ramp: ICE, tone: 0.35, shade: 0.45, rim: 0.65, gloss: 0.7, cast: 0.45 });
    add({ name: 'Slick line', type: 'line', pts: sp.map(([x, y]) => [x, y - 1.6]), color: '#ffffff', w: 1.6, alpha: 0.55, clip: slide.id });
    add({ name: 'Lip', type: 'line', pts: sp.map(([x, y]) => [x, y + 2.4]), ramp: ICE, tone: 1.4, w: 1.1, clip: slide.id });
    drift(add, r, { x: W / 2 - 4, w: 26, h: 5, ramp: FR, name: 'Landing snow' });
    glint(add, 0, -H * 0.4, 2.4);
    return { tags: ['slide'] };
  }),
  fam('icebridge', 'Ice bridge', 'Ice', { main: ICE, accent: WD, spec: { w: [88, 104] }, tags: ['bridge', 'cross', 'ice'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    for (const sd of [-1, 1]) rock(add, r, { x: sd * (W / 2 - 8), w: 26, h: 24, ramp: RK, tone: 1.2 + (sd > 0 ? 0.1 : 0), snow: 0.6, snowRamp: FR, cracks: 1, name: 'Bank rock' });
    const top = arc(0, -10, W / 2 - 6, 8, 180, 360, 12);
    const bottom = arc(0, -4, W / 2 - 8, 5, 360, 180, 12);
    icicles(add, r, -W * 0.3, W * 0.3, -8.6, { len: 8, ramp: ICE });
    const deck = add({ name: 'Ice deck', type: 'path', pts: [...top.map(([x, y]) => [x, y - 4]), ...bottom.map(([x, y]) => [x, y - 4])], sharp: [0, 12, 13, 25], ramp: ICE, tone: 0.4, shade: 0.45, rim: 0.6, gloss: 0.55, cast: 0.4 });
    add({ name: 'Deck facet', type: 'path', pts: top.map(([x, y]) => [x, y - 3]).concat([[W / 2, -6], [-W / 2, -6]]), color: '#ffffff', flat: true, alpha: 0.25, outline: false, clip: deck.id });
    snowCap(add, r, top.slice(1, -1).map(([x, y]) => [x, y - 4]), { th: 2.2, ramp: FR, drips: 1 });
    for (const sd of [-1, 1]) add({ name: 'Rope post', type: 'path', pts: rrect(sd * (W / 2 - 10) - 1.4, -42, sd * (W / 2 - 10) + 1.4, -20, 0.8), ramp: WD, tone: 1.2, shade: 0.5, rim: 0.4 });
    rope(add, sag([-(W / 2 - 10), -40], [W / 2 - 10, -40], 6, 12), { ramp: 'cream', tone: 1.3, w: 1.2, name: 'Hand rope' });
    glint(add, -W * 0.2, -16, 2.4);
  }),
  // ---- the explorers' camp ----
  fam('tent', "Explorer's tent", 'Camp', { main: CL, accent: WD, spec: { c: [CL, GD, MS], w: [54, 64] }, night: true, tags: ['camp', 'rest', 'shelter', 'warm'] }, (k) => {
    const { add, r, q, night } = k;
    const W = q.w;
    const H = W * 0.56;
    add({ name: 'Mat', type: 'path', pts: rrect(W * 0.04, -1.4, W * 0.7, 1, 0.6), ramp: CL === q.c ? GD : CL, tone: 1, shade: 0.4, rim: 0.4, texture: 'weave', seed: 3 });
    for (const sd of [-1, 1]) {
      add({ name: 'Guy line', type: 'line', pts: [[sd * W * 0.36, -H * 0.62], [sd * W * 0.62, 0]], ramp: 'cream', tone: 1.4, w: 0.7 });
      add({ name: 'Peg', type: 'path', pts: rrect(sd * W * 0.62 - 1, -2.4, sd * W * 0.62 + 1, 0.6, 0.4), ramp: WD, tone: 1.4, shade: 0.4 });
    }
    const dome = add({ name: 'Tent', type: 'path', pts: [[-W / 2, 0.5], ...arc(0, 0.5, W / 2, H, 180, 360, 16), [W / 2, 0.5]], sharp: [0, 18], ramp: q.c, tone: 0.8, shade: 0.55, rim: 0.5, texture: 'folds', seed: 5, cast: 0.3 });
    add({ name: 'Pole seam', type: 'line', pts: arc(0, 0.5, W * 0.3, H * 0.98, 190, 350, 10), ramp: q.c, tone: 1.8, w: 0.9, clip: dome.id });
    const dx = W * 0.16;
    const door = add({ name: night ? 'Doorway (lit)' : 'Doorway', type: 'path', pts: [[dx - W * 0.15, 0.4], ...arc(dx, 0.4, W * 0.15, H * 0.64, 180, 360, 10), [dx + W * 0.15, 0.4]], sharp: [0, 12], ...(night ? { color: LIT, flat: true } : { ramp: DEEP, tone: 1.4, shade: 0.5 }), clip: dome.id });
    if (night) add({ name: 'Warm heart', type: 'ellipse', e: { cx: dx, cy: -H * 0.2, rx: W * 0.08, ry: H * 0.24 }, color: LIT_CORE, flat: true, alpha: 0.8, blur: 1.6, outline: false, clip: door.id });
    add({ name: 'Door flap', type: 'path', pts: [[dx + W * 0.02, -H * 0.66], [dx + W * 0.2, -H * 0.08], [dx + W * 0.27, 0.4], [dx + W * 0.16, 0.4]], sharp: [0, 2, 3], ramp: q.c, tone: 0.55, shade: 0.5, rim: 0.5, texture: 'folds', seed: 6, cast: 0.45 });
    snowCap(add, r, arc(0, 0.5, W / 2 - 1, H - 1, 215, 325, 8), { th: 2.6, ramp: FR, drips: 1 });
    add({ name: 'Flag stick', type: 'line', pts: [[-W * 0.04, -H + 0.5], [-W * 0.04, -H - 10]], ramp: WD, tone: 1.2, w: 1.1 });
    add({ name: 'Pennant', type: 'path', pts: [[-W * 0.04, -H - 10], [-W * 0.04 + 8, -H - 7.6], [-W * 0.04, -H - 5.4]], sharp: [0, 1, 2], ramp: GL, tone: 0.6, shade: 0.4, rim: 0.4 });
    const glow = [];
    if (night) {
      halo(add, dx, -H * 0.3, W * 0.3, { a: 0.14 });
      glow.push(glowAt(dx, -H * 0.3, 90, WARM, 0.5, 0.1));
    }
    return { glow, ...(night ? { moves: { kind: 'flicker', amount: 0.1 } } : {}) };
  }),
  fam('campfire', 'Cozy campfire', 'Camp', { main: RK, accent: GD, spec: { kettle: [true, false] }, night: true, tags: ['fire', 'warm', 'rest', 'cook'] }, (k) => {
    const { add, r, q, night } = k;
    for (const [x, s] of [[-10, 0.8], [0, 0.85], [10, 0.8]]) lump(add, r, x, -6.4, 5.4 * s, 3.6 * s, { ramp: RK, tone: 1.5, name: 'Back stone', rim: 0.35, texture: 'speckle' });
    if (q.kettle) {
      for (const [a, b] of [[[-16, 0], [0, -34]], [[16, 0], [0, -34]], [[-4, 1], [0, -34]]]) add({ name: 'Tripod leg', type: 'line', pts: [a, b], ramp: WD, tone: 1.4, w: 1.5 });
      add({ name: 'Chain', type: 'line', pts: [[0, -33], [0, -24]], ramp: 'iron', tone: 1.4, w: 0.9 });
      add({ name: 'Kettle', type: 'path', pts: [[0, -24], [-6, -21.6], [-7, -16], [-4.6, -13], [4.6, -13], [7, -16], [6, -21.6]], ramp: 'iron', tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.45, cast: 0.4 });
      add({ name: 'Spout', type: 'path', pts: [[5.6, -18], [10.4, -21.4], [11, -20.4], [6.6, -15.6]], sharp: [1, 2], ramp: 'iron', tone: 1, shade: 0.4, rim: 0.4 });
    }
    for (const [a, c] of [[-24, 'Log'], [24, 'Log']]) {
      const lg = turn(rrect(-11, -6.4, 11, -2, 2.2), a * 0.6, 0, -4);
      add({ name: c, type: 'path', pts: lg, ramp: WD, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99), cast: 0.35 });
    }
    flame(add, 0, -4, night ? 17 : 11);
    for (const [x, s] of [[-13, 1], [-4, 0.9], [5, 0.95], [13, 1]]) rock(add, r, { x, y: 1, w: 10 * s, h: 6 * s, ramp: RK, tone: 1.15, snow: 0.5, snowRamp: FR, cracks: 0, name: 'Stone' });
    const glow = [glowAt(0, -9, night ? 110 : 70, WARM, night ? 0.55 : 0.35, 0.3)];
    if (night) halo(add, 0, -10, 16, { a: 0.18 });
    return { glow, moves: { kind: 'flicker', at: [0, -9], amount: 0.3 } };
  }),
  fam('lantern', 'Hanging lantern', 'Lamps', { main: GD, accent: 'iron', rests: 'hang', spec: { chain: [10, 18], style: ['box', 'round'] }, night: true, tags: ['light', 'hang', 'swing'] }, (k) => {
    const { add, r, q, night } = k;
    const c = q.chain;
    add({ name: 'Hook ring', type: 'line', pts: arc(0, 2, 2.2, 2.2, 0, 360, 10), ramp: 'iron', tone: 1, w: 1.1 });
    add({ name: 'Chain', type: 'line', pts: [[0, 4], [0, 4 + c]], ramp: 'iron', tone: 1.3, w: 1 });
    const y0 = 4 + c;
    add({ name: 'Cap', type: 'path', pts: [[-7, y0 + 5.4], [-2, y0], [2, y0], [7, y0 + 5.4]], sharp: [0, 3], ramp: GD, tone: 0.9, shade: 0.55, rim: 0.55, gloss: 0.45, cast: 0.4 });
    const gp = q.style === 'round' ? { type: 'ellipse', e: { cx: 0, cy: y0 + 12, rx: 6, ry: 7 } } : { type: 'path', pts: rrect(-5.6, y0 + 5, 5.6, y0 + 18.6, 1.4) };
    const g = glass(add, gp, { night, ramp: ICE, tone: 0.3, name: 'Glass' });
    if (night) flame(add, 0, y0 + 16, 7, { clip: g.id });
    for (const x of [-2.6, 2.6]) add({ name: 'Cage bar', type: 'line', pts: [[x, y0 + 5], [x, y0 + 19]], ramp: GD, tone: 1.4, w: 0.8, clip: g.id });
    add({ name: 'Cup', type: 'path', pts: [[-6.4, y0 + 18.4], [6.4, y0 + 18.4], [4, y0 + 22], [-4, y0 + 22]], sharp: [0, 1], ramp: GD, tone: 1, shade: 0.5, rim: 0.5, gloss: 0.4 });
    add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: y0 + 23.6, rx: 1.6, ry: 1.6 }, ramp: GD, tone: 0.6, shade: 0.4, gloss: 0.6 });
    for (const sd of [-1, 1]) add({ name: 'Frame post', type: 'path', pts: rrect(sd * 5.6 - 0.9, y0 + 4.6, sd * 5.6 + 0.9, y0 + 18.8, 0.4), ramp: GD, tone: 1.1, shade: 0.4, rim: 0.4 });
    add({ name: 'Top knob', type: 'ellipse', e: { cx: 0, cy: y0 - 0.4, rx: 1.6, ry: 1.2 }, ramp: GD, tone: 0.6, shade: 0.4, gloss: 0.5 });
    snowCap(add, r, [[-6.4, y0 + 5], [-3.4, y0 + 2.2], [0, y0 + 0.8], [3.4, y0 + 2.2], [6.4, y0 + 5]], { th: 1.8, ramp: FR, drips: 1 });
    const glow = [];
    if (night) {
      halo(add, 0, y0 + 12, 12);
      glow.push(glowAt(0, y0 + 12, 80, WARM, 0.5, 0.15));
    }
    return { glow, moves: { kind: 'pendulum', amount: 1 } };
  }),
  fam('crystallamp', 'Crystal lamp', 'Lamps', { main: 'iron', accent: GL, spec: { h: [56, 68], c: [GL, ICE, VI] }, night: true, tags: ['light', 'crystal', 'path'] }, (k) => {
    const { add, r, q, night } = k;
    const H = q.h;
    add({ name: 'Base', type: 'path', pts: [[0, 0.4], [-6.4, 0.4], [-6.4, -2.4], [-4, -4.4], [-2.6, -9], [0, -9.6]], mirror: true, sharp: [1, 2], ramp: 'iron', tone: 1.1, shade: 0.6, rim: 0.45, gloss: 0.25 });
    add({ name: 'Post', type: 'path', pts: rrect(-1.6, -H + 12, 1.6, -8, 1.2), ramp: 'iron', tone: 1, shade: 0.6, rim: 0.5, gloss: 0.3 });
    add({ name: 'Collar', type: 'path', pts: rrect(-4.6, -H + 10, 4.6, -H + 13, 1), ramp: GD, tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.5 });
    crystal(add, r, { x: 0, y: -H + 11, len: 20, w: 8.4, ramp: q.c, tone: 0.45, core: night ? GLOWC[q.c] : null, glinted: !night });
    for (const sd of [-1, 1]) add({ name: 'Cage bar', type: 'line', pts: [[sd * 4.6, -H + 11], [sd * 6.4, -H - 2], [sd * 3, -H - 11]], ramp: 'iron', tone: 1, w: 1.1 });
    add({ name: 'Cap', type: 'path', pts: [[-6, -H - 10], [0, -H - 15.6], [6, -H - 10]], sharp: [0, 1, 2], ramp: 'iron', tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.35, cast: 0.35 });
    snowCap(add, r, [[-5.6, -H - 10.2], [-2.6, -H - 13], [0, -H - 15.4], [2.6, -H - 13], [5.6, -H - 10.2]], { th: 1.6, ramp: FR, drips: 1 });
    const glow = lit(add, night, 0, -H + 1, 12, q.c, 0.5);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.15 } } : {}) };
  }),
  fam('ropeladder', 'Rope ladder', 'Camp', { main: WD, accent: 'cream', rests: 'hang', spec: { len: [56, 72], rungs: [5, 7] }, tags: ['climb', 'rope', 'ladder'] }, (k) => {
    const { add, r, q } = k;
    const L = q.len;
    const n = round(q.rungs);
    lump(add, r, 0, -1, 14, 4, { ramp: RK, tone: 1.3, name: 'Ledge rock', texture: 'speckle', rim: 0.35 });
    for (const sd of [-1, 1]) add({ name: 'Spike', type: 'path', pts: rrect(sd * 6 - 1.2, -2, sd * 6 + 1.2, 5, 0.6), ramp: 'iron', tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.4 });
    const side = (sd) => [[sd * 6, 3], [sd * 6.6, L * 0.35], [sd * 6.2, L * 0.7], [sd * 6.8, L]];
    add({ name: 'Rope', type: 'line', pts: side(-1), ramp: 'cream', tone: 1.4, w: 1.4 });
    add({ name: 'Rope', type: 'line', pts: side(1), ramp: 'cream', tone: 1.6, w: 1.4 });
    for (let i = 0; i < n; i++) {
      const y = 8 + ((L - 10) * i) / (n - 1);
      add({ name: 'Rung', type: 'path', pts: rrect(-7.6, y - 1.3, 7.6, y + 1.3, 1.1), ramp: WD, tone: 1 + (i % 2) * 0.15, shade: 0.5, rim: 0.45, texture: 'grain', seed: 3 + i, cast: 0.3 });
    }
    snowCap(add, r, edge(-12, 12, -4.6, 6), { th: 2, ramp: FR, drips: 1 });
    return { moves: { kind: 'rope', len: round(L) } };
  }),
  fam('icepick', 'Ice pick in a block', 'Camp', { main: ICE, accent: 'iron', spec: { tilt: [-32, -16], w: [26, 32] }, tags: ['tool', 'dig', 'gather'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    const b = add({ name: 'Ice block', type: 'path', pts: rrect(-W / 2, -W * 0.62, W / 2, 0.4, 2.2), ramp: ICE, tone: 0.45, shade: 0.5, rim: 0.65, gloss: 0.55, cast: 0.3 });
    add({ name: 'Top face', type: 'path', pts: [[-W / 2, -W * 0.62], [W / 2, -W * 0.62], [W / 2, -W * 0.5], [-W / 2, -W * 0.5]], color: '#ffffff', flat: true, alpha: 0.28, outline: false, clip: b.id });
    add({ name: 'Crack', type: 'line', pts: [[W * 0.06, -W * 0.62], [W * 0.12, -W * 0.4], [W * 0.04, -W * 0.22]], ramp: ICE, tone: 1.7, w: 0.8, taper: true, clip: b.id });
    const ax = W * 0.06;
    const ay = -W * 0.62;
    add({ name: 'Handle', type: 'path', pts: ribbonOf([[ax, ay + 2], turn([[ax, ay - 34]], q.tilt, ax, ay)[0]], 3, 2.6), ramp: WD, tone: 1, shade: 0.5, rim: 0.45, texture: 'grain', seed: 4, cast: 0.4 });
    const head = turn([[ax - 9, ay - 2], [ax - 4, ay - 6], [ax + 4, ay - 6], [ax + 12, ay - 1], [ax + 4, ay - 4], [ax - 4, ay - 3.6]], q.tilt, ax, ay);
    add({ name: 'Pick head', type: 'path', pts: head, sharp: [0, 3], ramp: 'iron', tone: 0.8, shade: 0.5, rim: 0.6, gloss: 0.6, cast: 0.45 });
    for (const [x, a] of [[-W * 0.6, -150], [W * 0.62, -40], [-W * 0.4, -110]]) crystal(add, r, { x, y: 0, len: 6, w: 3.4, ang: a, ramp: ICE, tone: 0.4, glinted: false, cast: 0.2 });
    snowCap(add, r, edge(-W / 2 + 1, -W * 0.08, -W * 0.62, 4), { th: 1.8, ramp: FR, drips: 1 });
    glint(add, -W * 0.24, -W * 0.36, 2.2);
  }),
  fam('backpack', "Explorer's backpack", 'Camp', { main: CL, accent: WD, spec: { c: [CL, MS, GD], roll: [CL, VI, GL] }, tags: ['camp', 'travel', 'bag'] }, (k) => {
    const { add, r, q } = k;
    rock(add, r, { x: 9, w: 24, h: 18, ramp: RK, tone: 1.3, snow: 0.6, snowRamp: FR, cracks: 0, name: 'Rock' });
    const body = add({ name: 'Backpack', type: 'path', pts: [[-11, 0.4], [-12.4, -20], [-9, -25], [8, -25], [10.6, -20], [10, 0.4]], ramp: q.c, tone: 0.85, shade: 0.55, rim: 0.5, texture: 'folds', seed: 3, cast: 0.4 });
    add({ name: 'Pocket', type: 'path', pts: rrect(-8, -11, 7, -1.4, 2.4), ramp: q.c, tone: 1.2, shade: 0.5, rim: 0.4, cast: 0.35 });
    add({ name: 'Flap', type: 'path', pts: [[-11.6, -24.6], [9.6, -24.6], [8.6, -15], [-10.6, -15]], ramp: q.c, tone: 0.6, shade: 0.5, rim: 0.5, cast: 0.45 });
    for (const x of [-5, 4]) add({ name: 'Strap', type: 'path', pts: rrect(x - 1.2, -16, x + 1.2, -8, 0.6), ramp: WD, tone: 1.3, shade: 0.4 });
    for (const x of [-5, 4]) knob(add, x, -8.6, 1, { ramp: GD, name: 'Buckle' });
    const roll = add({ name: 'Bedroll', type: 'path', pts: rrect(-13, -32, 11, -24.4, 3.8), ramp: q.roll, tone: 0.8, shade: 0.5, rim: 0.5, texture: 'stripes', seed: 4, cast: 0.45 });
    void roll;
    add({ name: 'Roll end', type: 'ellipse', e: { cx: 11, cy: -28.2, rx: 2.4, ry: 3.8 }, ramp: q.roll, tone: 0.5, shade: 0.4, rim: 0.4 });
    add({ name: 'Tin cup', type: 'path', pts: rrect(-17, -13, -11.6, -7, 1), ramp: 'iron', tone: 0.7, shade: 0.5, rim: 0.5, gloss: 0.5 });
    add({ name: 'Cup handle', type: 'line', pts: arc(-17, -10, 1.8, 2, 90, 270, 5), ramp: 'iron', tone: 1, w: 0.9 });
    snowCap(add, r, edge(-12, 10, -32, 6), { th: 1.8, ramp: FR, drips: 0 });
    void body;
  }),
  fam('crates', 'Supply crates', 'Camp', { main: WD, accent: 'iron', spec: { w: [30, 36] }, night: true, tags: ['crate', 'supplies', 'break'] }, (k) => {
    const { add, r, q, night } = k;
    const W = q.w;
    const crate = (x0, y1, w, h, tone) => {
      const c = add({ name: 'Crate', type: 'path', pts: rrect(x0, y1 - h, x0 + w, y1, 1), ramp: WD, tone, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
      add({ name: 'Plank lines', type: 'line', pts: [[x0, y1 - h * 0.5], [x0 + w, y1 - h * 0.5]], ramp: WD, tone: 2.4, w: 0.7, clip: c.id });
      add({ name: 'Brace', type: 'line', pts: [[x0 + 1.4, y1 - 1.4], [x0 + w - 1.4, y1 - h + 1.4]], ramp: WD, tone: 1.8, w: 1.6, clip: c.id });
      for (const cx of [x0 + 1.6, x0 + w - 1.6]) knob(add, cx, y1 - h + 1.6, 1, { ramp: 'iron', tone: 0.8, name: 'Corner nail' });
      snowCap(add, r, edge(x0 + 0.6, x0 + w - 0.6, y1 - h, 5), { th: 2, ramp: FR, drips: 1 });
    };
    crate(-W / 2 - 4, 0.4, W, W * 0.78, 1);
    crate(-W / 2 + 6, -W * 0.78 + 0.6, W * 0.66, W * 0.56, 0.85);
    add({ name: 'Rope coil', type: 'line', pts: arc(W / 2 + 6, -4, 6, 3.4, 0, 360, 14), ramp: 'cream', tone: 1.4, w: 2 });
    add({ name: 'Rope coil', type: 'line', pts: arc(W / 2 + 6, -6, 5, 2.8, 0, 360, 12), ramp: 'cream', tone: 1.1, w: 1.8 });
    const ly = -W * 0.78 - W * 0.56 + 0.4;
    const lx = W * 0.02;
    add({ name: 'Lantern cap', type: 'path', pts: [[lx - 4, ly - 9], [lx, ly - 12.4], [lx + 4, ly - 9]], sharp: [0, 1, 2], ramp: GD, tone: 0.9, shade: 0.4, rim: 0.5, cast: 0.3 });
    const g = glass(add, { type: 'path', pts: rrect(lx - 3.2, ly - 9.2, lx + 3.2, ly - 1.6, 1.2) }, { night, ramp: ICE, tone: 0.3, name: 'Lantern glass' });
    if (night) flame(add, lx, ly - 2.6, 4.6, { clip: g.id });
    add({ name: 'Lantern foot', type: 'path', pts: rrect(lx - 3.8, ly - 1.8, lx + 3.8, ly + 0.2, 0.6), ramp: GD, tone: 1.1, shade: 0.4 });
    const glow = [];
    if (night) {
      halo(add, lx, ly - 5, 9);
      glow.push(glowAt(lx, ly - 5, 60, WARM, 0.42, 0.15));
    }
    return { glow, moves: night ? { kind: 'flicker', at: [round(lx), round(ly - 5)], amount: 0.15 } : { kind: 'breakable' } };
  }),
  fam('signpost', 'Cave signpost', 'Signs', { main: WD, accent: GL, spec: { h: [50, 58] }, night: true, tags: ['sign', 'path', 'read'] }, (k) => {
    const { add, r, q, night } = k;
    const H = q.h;
    post(add, r, { h: H, w: 4.6, ramp: WD });
    add({ name: 'Arm', type: 'path', pts: rrect(-1, -H + 2, 12, -H + 4.4, 0.8), ramp: WD, tone: 1.2, shade: 0.4, rim: 0.4 });
    for (const [sd, y, len, icon] of [[1, -H + 10, 21, 'crystal'], [-1, -H + 21, 19, 'arch']]) {
      const x0 = -sd * 2;
      const x1 = sd * len;
      const pts = [[x0, y], [x1 - sd * 4.6, y], [x1, y + 4], [x1 - sd * 4.6, y + 8], [x0, y + 8]];
      const b = add({ name: 'Arrow board', type: 'path', pts: turn(pts, sd * -3, 0, y + 4), sharp: [0, 1, 2, 3, 4], ramp: WD, tone: 0.9, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
      const ix = sd * len * 0.52;
      if (icon === 'crystal') add({ name: 'Crystal sign', type: 'path', pts: [[ix, y + 0.8], [ix - 2.4, y + 3.4], [ix - 1.4, y + 7], [ix + 1.4, y + 7], [ix + 2.4, y + 3.4]], sharp: [0, 1, 2, 3, 4], ramp: GL, tone: 0.5, shade: 0.3, clip: b.id });
      else add({ name: 'Way out sign', type: 'path', pts: archPts(ix - 2.4, y + 1.2, ix + 2.4, y + 7.2, 0.2), ramp: FR, tone: 0.2, shade: 0.3, clip: b.id });
      snowCap(add, r, turn(edge(Math.min(x0, x1 - sd * 4.6), Math.max(x0, x1 - sd * 4.6), y, 4), sd * -3, 0, y + 4), { th: 1.8, ramp: FR, drips: 1, drip: 1.8 });
    }
    const lx = 10.6;
    const ly = -H + 4.4;
    add({ name: 'Lantern hook', type: 'line', pts: [[lx, ly], [lx, ly + 3]], ramp: 'iron', tone: 1.3, w: 0.8 });
    add({ name: 'Lantern cap', type: 'path', pts: [[lx - 3.4, ly + 5.6], [lx, ly + 2.6], [lx + 3.4, ly + 5.6]], sharp: [0, 1, 2], ramp: GD, tone: 0.9, shade: 0.4, rim: 0.5 });
    const g = glass(add, { type: 'path', pts: rrect(lx - 2.8, ly + 5.6, lx + 2.8, ly + 11.6, 1) }, { night, ramp: ICE, tone: 0.3, name: 'Lantern glass' });
    if (night) flame(add, lx, ly + 10.8, 4, { clip: g.id });
    snowCap(add, r, edge(-2.4, 2.4, -H, 3), { th: 2, ramp: FR, drips: 0 });
    drift(add, r, { w: 22, h: 4, ramp: FR, name: 'Frost' });
    const glow = [];
    if (night) {
      halo(add, lx, ly + 8.6, 8);
      glow.push(glowAt(lx, ly + 8.6, 50, WARM, 0.4, 0.15));
    }
    return { glow, ...(night ? { moves: { kind: 'flicker', at: [round(lx), round(ly + 8.6)], amount: 0.15 } } : {}) };
  }),
  fam('thermos', 'Giant thermos', 'Camp', { main: CL, accent: 'iron', spec: { c: [CL, MS, GL, VI] }, tags: ['drink', 'warm', 'silly'] }, (k) => {
    const { add, r, q } = k;
    add({ name: 'Blanket', type: 'path', pts: rrect(-24, -2.4, 22, 0.8, 1.2), ramp: q.c === CL ? GL : CL, tone: 0.8, shade: 0.4, rim: 0.4, texture: 'weave', seed: 3 });
    const body = add({ name: 'Thermos', type: 'path', pts: rrect(-8.4, -40, 8.4, -1.4, 4), ramp: q.c, tone: 0.75, shade: 0.6, rim: 0.55, gloss: 0.45, cast: 0.3 });
    add({ name: 'Band', type: 'path', pts: rrect(-9, -18, 9, -13, 0.6), ramp: 'cream', tone: 0.3, shade: 0.4, clip: body.id });
    add({ name: 'Shoulder', type: 'path', pts: rrect(-7, -46, 7, -39, 2), ramp: 'iron', tone: 0.75, shade: 0.5, rim: 0.55, gloss: 0.55, cast: 0.35 });
    add({ name: 'Stopper', type: 'path', pts: rrect(-4, -50, 4, -45.4, 1.6), ramp: q.c, tone: 1, shade: 0.4, rim: 0.4 });
    add({ name: 'Cup lid', type: 'path', pts: [[11, -1], [12.4, -9.6], [21.6, -9.6], [23, -1]], sharp: [0, 3], ramp: 'iron', tone: 0.7, shade: 0.5, rim: 0.55, gloss: 0.5, cast: 0.4 });
    add({ name: 'Cocoa', type: 'ellipse', e: { cx: 17, cy: -9.4, rx: 4.4, ry: 1.2 }, ramp: WD, tone: 1, shade: 0.3 });
    add({ name: 'Mug', type: 'path', pts: rrect(-21, -9, -13, -0.6, 1.6), ramp: 'cream', tone: 0.3, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Mug handle', type: 'line', pts: arc(-21, -5, 2.2, 2.4, 90, 270, 6), ramp: 'cream', tone: 1, w: 1.2 });
    add({ name: 'Heart', type: 'path', pts: [[-17, -3], [-18.6, -5], [-18, -6.2], [-17, -5.6], [-16, -6.2], [-15.4, -5]], ramp: PK, tone: 0.6, shade: 0.3 });
    glint(add, -4, -34, 2.4);
  }),
  fam('helmet', "Miner's helmet", 'Camp', { main: GD, accent: 'iron', spec: { c: [GD, CL, MS] }, night: true, tags: ['explorer', 'light', 'old'] }, (k) => {
    const { add, r, q, night } = k;
    rock(add, r, { w: 34, h: 10, ramp: RK, tone: 1.25, snow: 0.5, snowRamp: FR, cracks: 0, name: 'Rock' });
    add({ name: 'Brim', type: 'ellipse', e: { cx: 0, cy: -10.4, rx: 15, ry: 3.2 }, ramp: q.c, tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
    const dome = add({ name: 'Helmet', type: 'path', pts: [[-11, -10], ...arc(0, -10, 11, 11, 180, 360, 14), [11, -10]], sharp: [0, 16], ramp: q.c, tone: 0.75, shade: 0.55, rim: 0.6, gloss: 0.6, cast: 0.4 });
    add({ name: 'Ridge', type: 'line', pts: arc(0, -10, 6, 11, 200, 340, 8), ramp: q.c, tone: 1.5, w: 1.2, clip: dome.id });
    add({ name: 'Lamp ring', type: 'ellipse', e: { cx: 3, cy: -16.4, rx: 4.6, ry: 4.6 }, ramp: GD, tone: 0.5, shade: 0.4, rim: 0.5, gloss: 0.6, cast: 0.4 });
    glass(add, { type: 'ellipse', e: { cx: 3, cy: -16.4, rx: 3.2, ry: 3.2 } }, { night, ramp: ICE, tone: 0.2, name: 'Lamp glass' });
    add({ name: 'Strap', type: 'line', pts: [[-10, -10], [-12, -4], [-8, -1.6]], ramp: WD, tone: 1.4, w: 1.4 });
    add({ name: 'Pick handle', type: 'path', pts: ribbonOf([[-22, -1], [-6, -9.6]], 2, 1.8), ramp: WD, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'grain', seed: 6 });
    add({ name: 'Pick head', type: 'path', pts: [[-9.6, -14], [-6.6, -10.6], [-2.4, -6.4], [-5.4, -8.4], [-8.6, -10.2]], sharp: [0, 2], ramp: 'iron', tone: 0.8, shade: 0.5, rim: 0.6, gloss: 0.5, cast: 0.4 });
    const glow = [];
    if (night) {
      add({ name: 'Beam', type: 'path', pts: [[5, -19], [40, -30], [42, -14], [5, -14]], sharp: [0, 3], color: LIT, flat: true, alpha: 0.22, blur: 2, outline: false });
      halo(add, 3, -16.4, 7);
      glow.push(glowAt(10, -18, 70, WARM, 0.42));
    }
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.08 } } : {}) };
  }),
  fam('radio', 'Old radio', 'Camp', { main: WD, accent: GD, spec: { c: [WD, CL, MS] }, tags: ['music', 'old', 'silly'] }, (k) => {
    const { add, r, q } = k;
    const c = add({ name: 'Crate', type: 'path', pts: rrect(-15, -14, 15, 0.4, 1), ramp: WD, tone: 1.2, shade: 0.55, rim: 0.4, texture: 'grain', seed: 3, cast: 0.3 });
    add({ name: 'Crate plank', type: 'line', pts: [[-15, -7], [15, -7]], ramp: WD, tone: 2.3, w: 0.7, clip: c.id });
    const body = add({ name: 'Radio', type: 'path', pts: archPts(-12, -38, 12, -13.4, 1.2), ramp: q.c, tone: 0.85, shade: 0.55, rim: 0.55, gloss: 0.4, texture: q.c === WD ? 'grain' : undefined, seed: 4, cast: 0.4 });
    add({ name: 'Speaker cloth', type: 'path', pts: archPts(-8.6, -34, 8.6, -22, 0.6), ramp: 'cream', tone: 0.5, shade: 0.4, texture: 'weave', seed: 5, clip: body.id });
    add({ name: 'Grille', type: 'line', pts: [[0, -34], [0, -22]], ramp: q.c, tone: 1.2, w: 1.2, clip: body.id });
    add({ name: 'Dial window', type: 'path', pts: rrect(-7, -20.4, 7, -16.6, 1), ramp: GD, tone: 0.4, shade: 0.3, gloss: 0.5 });
    add({ name: 'Needle', type: 'line', pts: [[-1, -20], [1, -17]], ramp: CL, tone: 0.8, w: 0.8 });
    for (const x of [-9, 9]) knob(add, x, -18.4, 1.8, { ramp: GD, tone: 0.6, name: 'Dial' });
    add({ name: 'Antenna', type: 'line', pts: [[8, -36], [16, -50]], ramp: 'iron', tone: 1, w: 1 });
    knob(add, 16, -50, 1.4, { ramp: 'iron', tone: 0.5, name: 'Antenna tip' });
    snowCap(add, r, arc(0, -26, 11.4, 11.6, 210, 330, 6), { th: 1.6, ramp: FR, drips: 0 });
  }),
  // ---- magic ----
  fam('icemirror', 'Ice mirror', 'Magic', { main: ICE, accent: FR, spec: { h: [50, 60] }, night: true, tags: ['magic', 'mirror', 'glass'] }, (k) => {
    const { add, r, q, night } = k;
    const H = q.h;
    for (const sd of [-1, 1]) add({ name: 'Leg', type: 'path', pts: ribbonOf([[sd * 4, -H * 0.3], [sd * 9, -8], [sd * 13, 0.4]], 3.2, 2.6), ramp: ICE, tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.4 });
    const cy = -H * 0.6;
    const rx = 13;
    const ry = H * 0.38;
    const face = add({ name: 'Mirror', type: 'ellipse', e: { cx: 0, cy, rx, ry }, ramp: FR, tone: 0.45, shade: 0.7, rim: 0.5, gloss: 0.9 });
    add({ name: 'Mirror depth', type: 'ellipse', e: { cx: rx * 0.25, cy: cy + ry * 0.25, rx: rx * 0.8, ry: ry * 0.8 }, ramp: DEEP, tone: 0.8, alpha: 0.3, blur: 2, outline: false, clip: face.id });
    add({ name: 'Reflection', type: 'path', pts: [[-rx, cy - ry * 0.2], [-rx * 0.2, cy - ry], [rx * 0.1, cy - ry], [-rx, cy + ry * 0.3]], color: '#ffffff', flat: true, alpha: 0.5, outline: false, clip: face.id });
    add({ name: 'Reflection', type: 'path', pts: [[-rx * 0.1, cy + ry], [rx, cy - ry * 0.1], [rx, cy + ry * 0.12], [rx * 0.1, cy + ry]], color: '#ffffff', flat: true, alpha: 0.3, outline: false, clip: face.id });
    if (night) add({ name: 'Mirror light', type: 'ellipse', e: { cx: 0, cy, rx: rx * 0.6, ry: ry * 0.6 }, color: GLOWC[ICE], flat: true, alpha: 0.45, blur: 2, outline: false, clip: face.id });
    add({ name: 'Frame', type: 'line', pts: arc(0, cy, rx + 1.6, ry + 1.6, 0, 360, 24), ramp: ICE, tone: 0.45, w: 3.6 });
    for (const a of [-90, 0, 180, 90]) crystal(add, r, { x: cos(a * DEG) * (rx + 2), y: cy + sin(a * DEG) * (ry + 2), len: 7, w: 4, ang: a, ramp: ICE, tone: 0.35, glinted: false, cast: 0.2 });
    drift(add, r, { w: 30, h: 3.4, ramp: FR, name: 'Frost' });
    const glow = lit(add, night, 0, cy, ry * 0.8, ICE, 0.4);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.12 } } : {}) };
  }),
  fam('fountain', 'Frozen fountain', 'Ice', { main: RK, accent: ICE, spec: { w: [44, 54] }, tags: ['fountain', 'ice', 'old'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    add({ name: 'Basin', type: 'path', pts: [[-W / 2, -14], [W / 2, -14], [W * 0.4, -2], [W * 0.3, 0.4], [-W * 0.3, 0.4], [-W * 0.4, -2]], sharp: [0, 1], ramp: RK, tone: 1, shade: 0.55, rim: 0.5, texture: 'speckle', seed: 3, cast: 0.3 });
    add({ name: 'Ice in the basin', type: 'ellipse', e: { cx: 0, cy: -14, rx: W / 2 - 1.6, ry: 3.2 }, ramp: ICE, tone: 0.35, shade: 0.3, rim: 0.6, gloss: 0.7 });
    add({ name: 'Pedestal', type: 'path', pts: rrect(-3.4, -30, 3.4, -14, 1.4), ramp: RK, tone: 1.15, shade: 0.5, rim: 0.45, texture: 'speckle', seed: 4 });
    add({ name: 'Bowl', type: 'path', pts: [[-11, -31], [11, -31], [7, -26], [-7, -26]], sharp: [0, 1], ramp: RK, tone: 0.95, shade: 0.5, rim: 0.5, texture: 'speckle', seed: 5, cast: 0.4 });
    // the water frozen mid-splash: a spout and its petals falling over into the basin
    add({ name: 'Frozen spout', type: 'path', pts: [[-2, -31], [-1.4, -42], [0, -46], [1.4, -42], [2, -31]], sharp: [2], ramp: ICE, tone: 0.3, shade: 0.4, rim: 0.6, gloss: 0.6 });
    for (const sd of [-1, 1]) {
      const sp = spine(sd * 2, -40, 24, -90 + sd * 60, sd * 140, 8);
      add({ name: 'Frozen splash', type: 'path', pts: ribbonOf(sp, 3.4, 1.4), sharp: [8], ramp: ICE, tone: 0.35, shade: 0.45, rim: 0.6, gloss: 0.6, cast: 0.3 });
    }
    icicles(add, r, -10, 10, -26.4, { len: 6, ramp: ICE });
    glint(add, -1, -42, 2.6);
    glint(add, -W * 0.3, -16, 2, { a: 0.75 });
    drift(add, r, { w: W * 0.9, h: 3.4, ramp: FR, name: 'Frost' });
  }),
  fam('icegate', 'Ice door', 'Doors', { main: ICE, accent: RK, spec: { w: [34, 42] }, tags: ['door', 'enter', 'exit'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    const H = W * 1.45;
    add({ name: 'Rock frame', type: 'path', pts: archPts(-W / 2 - 7, -H - 7, W / 2 + 7, 0.4, 2), ramp: RK, tone: 1.2, shade: 0.55, rim: 0.4, texture: 'blocks', seed: 3, cast: 0.3 });
    const first = k.data.shapes.length + 1;
    const d = add({ name: 'Ice door', type: 'path', pts: archPts(-W / 2, -H, W / 2, 0.4, 0.6), ramp: ICE, tone: 0.45, shade: 0.5, rim: 0.6, gloss: 0.55, cast: 0.45 });
    for (const x of [-W * 0.17, W * 0.17]) add({ name: 'Plank line', type: 'line', pts: [[x, -H], [x, 0]], ramp: ICE, tone: 1.4, w: 0.8, clip: d.id });
    for (const y of [-H * 0.28, -H * 0.66]) add({ name: 'Iron band', type: 'path', pts: rrect(-W / 2, y - 1.4, W / 2, y + 1.4, 0.4), ramp: 'iron', tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.4, clip: d.id });
    add({ name: 'Facet', type: 'path', pts: [[-W / 2, -H * 0.5], [-W * 0.2, -H], [0, -H], [-W / 2, -H * 0.1]], color: '#ffffff', flat: true, alpha: 0.24, outline: false, clip: d.id });
    crystal(add, r, { x: W * 0.3, y: -H * 0.44, len: 7, w: 4, ang: -90, ramp: GL, tone: 0.4, glinted: false, cast: 0.3 });
    const doorParts = k.data.shapes.slice(first - 1).map((s) => s.id);
    icicles(add, r, -W / 2 - 4, W / 2 + 4, -H - 3, { len: 7, ramp: ICE });
    snowCap(add, r, arc(0, -H - 7 + (W / 2 + 7), W / 2 + 7, W / 2 + 7, 200, 340, 8), { th: 3, ramp: FR, drips: 1 });
    drift(add, r, { w: W + 18, h: 3.6, ramp: FR, name: 'Frost' });
    return { moves: { kind: 'hinge', parts: doorParts, pivot: [round(-W / 2), 0] } };
  }),
  fam('orb', 'Crystal ball', 'Magic', { main: RK, accent: GL, spec: { c: [GL, VI, ICE] }, night: true, tags: ['magic', 'glow', 'fortune'] }, (k) => {
    const { add, r, q, night } = k;
    add({ name: 'Plinth foot', type: 'path', pts: rrect(-11, -5, 11, 0.4, 1.6), ramp: RK, tone: 1.1, shade: 0.5, rim: 0.5, texture: 'speckle', seed: 3, cast: 0.3 });
    add({ name: 'Plinth', type: 'path', pts: [[-6, -5], [-4.6, -22], [4.6, -22], [6, -5]], sharp: [0, 3], ramp: RK, tone: 1.2, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 4 });
    add({ name: 'Plinth top', type: 'path', pts: rrect(-9, -25, 9, -21.4, 1.4), ramp: RK, tone: 0.95, shade: 0.5, rim: 0.5, cast: 0.35 });
    const orb = add({ name: 'Crystal ball', type: 'ellipse', e: { cx: 0, cy: -34.6, rx: 10.4, ry: 10.4 }, ramp: q.c, tone: 0.25, shade: 0.45, rim: 0.7, gloss: 0.9, cast: 0.3 });
    add({ name: night ? 'Swirl (lit)' : 'Swirl', type: 'line', pts: Array.from({ length: 14 }, (_, i) => [cos(i * 0.62) * i * 0.55, -34.6 + sin(i * 0.62) * i * 0.55]), ...(night ? { color: '#ffffff' } : { ramp: q.c, tone: 0 }), w: 1.4, alpha: 0.7, taper: true, clip: orb.id });
    if (night) add({ name: 'Inner light', type: 'ellipse', e: { cx: 0, cy: -34.6, rx: 6, ry: 6 }, color: GLOWC[q.c], flat: true, alpha: 0.6, blur: 2, outline: false, clip: orb.id });
    add({ name: 'Gold trim', type: 'path', pts: rrect(-9.4, -22.6, 9.4, -21.4, 0.4), ramp: GD, tone: 0.6, shade: 0.3, rim: 0.4, gloss: 0.5 });
    glint(add, -4.4, -39, 2.6);
    glint(add, 4.6, -30.6, 1.8, { a: 0.7 });
    for (const x of [-6, 0, 6]) add({ name: 'Prong', type: 'path', pts: [[x - 1.4, -24.6], [x * 1.25, -29], [x * 1.25 + (x < 0 ? -1 : 1) * 0.6, -29.6], [x + 1.4, -24.6]], ramp: GD, tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.5 });
    const glow = lit(add, night, 0, -34.6, 12, q.c, 0.5);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.2 } } : {}) };
  }),
  fam('runestone', 'Frost runestone', 'Magic', { main: RK, accent: GL, spec: { h: [46, 56] }, night: true, tags: ['stone', 'magic', 'glow', 'read'] }, (k) => {
    const { add, r, q, night } = k;
    const H = q.h;
    const st = add({ name: 'Standing stone', type: 'path', pts: [[-11, 0.4], [-12.6, -H * 0.5], [-9, -H + 3], [-3, -H], [6, -H + 2], [11, -H * 0.62], [12, 0.4]], ramp: RK, tone: 1.1, shade: 0.6, rim: 0.45, texture: 'speckle', seed: 3, cast: 0.3 });
    const rc = night ? { color: GLOWC[GL] } : { ramp: GL, tone: 0.8 };
    for (const a of [0, 60, 120]) add({ name: 'Snowflake rune', type: 'line', pts: [[-cos(a * DEG) * 4, -H * 0.72 - sin(a * DEG) * 4], [cos(a * DEG) * 4, -H * 0.72 + sin(a * DEG) * 4]], ...rc, w: 1.3, clip: st.id });
    const moon = crescentPts(0, -H * 0.47, 3.8, 2.8, 10, 10);
    add({ name: 'Moon rune', type: 'path', pts: moon.pts, sharp: moon.sharp, ...(night ? { color: GLOWC[GL], flat: true } : { ramp: GL, tone: 0.8, shade: 0.2 }), outline: false, clip: st.id });
    add({ name: 'Mountain rune', type: 'line', pts: [[-4.6, -H * 0.18], [-1.4, -H * 0.3], [0.6, -H * 0.23], [2.4, -H * 0.3], [4.8, -H * 0.18]], ...rc, w: 1.3, clip: st.id });
    snowBand(add, r, st.id, { x0: -13, x1: 13, y: -H + 7, top: -H - 6, amp: 1.6, waves: 2.5, ramp: FR });
    drift(add, r, { w: 34, h: 4.4, ramp: FR, name: 'Frost' });
    tuftFrost(add, r, -14, -1);
    crystal(add, r, { x: 13, y: 0, len: 11, w: 5, ang: -64, ramp: GL, tone: 0.45, glinted: false });
    lump(add, r, 18, -2, 4, 2.6, { ramp: RK, tone: 1.3, name: 'Pebble', rim: 0.4 });
    glint(add, -6, -q.h * 0.86, 2.4);
    const glow = lit(add, night, 0, -H * 0.5, 14, GL, 0.36);
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.2 } } : {}) };
  }),
  fam('frozenpal', 'Frozen snow pal', 'Silly', { main: ICE, accent: FR, spec: { c: [CL, PK, GD] }, tags: ['silly', 'ice', 'snowman'] }, (k) => {
    const { add, r, q } = k;
    add({ name: 'Bottom snowball', type: 'path', pts: lumpPts(r, 0, -10.6, 11, 10, 0.03, 16), ramp: FR, tone: 0.1, shade: 0.5, rim: 0.5, gloss: 0.15 });
    add({ name: 'Head', type: 'path', pts: lumpPts(r, 0, -27, 8, 7.6, 0.03, 16), ramp: FR, tone: 0.1, shade: 0.5, rim: 0.5, gloss: 0.15, cast: 0.4 });
    for (const sd of [-1, 1]) add({ name: 'Eye', type: 'ellipse', e: { cx: sd * 2.8, cy: -28.6, rx: 0.9, ry: 1.2 }, color: COAL, flat: true, outline: false });
    add({ name: 'Surprised mouth', type: 'ellipse', e: { cx: 0, cy: -24.4, rx: 1.4, ry: 1.7 }, color: COAL, flat: true, outline: false });
    for (const sd of [-1, 1]) add({ name: 'Cheek', type: 'ellipse', e: { cx: sd * 4.6, cy: -25.6, rx: 1.5, ry: 1 }, ramp: PK, tone: 0.6, flat: true, alpha: 0.55, blur: 0.6, outline: false });
    add({ name: 'Nose', type: 'path', pts: [[0.6, -27], [6, -26.4], [0.6, -25.6]], sharp: [1], color: '#f2904a' });
    add({ name: 'Scarf', type: 'path', pts: rrect(-7.6, -21.4, 7.6, -18, 1.4), ramp: q.c, tone: 0.8, shade: 0.5, rim: 0.4, texture: 'weave', seed: 3 });
    const blk = add({ name: 'Ice block', type: 'path', pts: rrect(-17, -42, 17, 0.4, 3), ramp: ICE, tone: 0.3, shade: 0.4, rim: 0.7, gloss: 0.8, alpha: 0.42, cast: 0.3 });
    add({ name: 'Facet', type: 'path', pts: [[-17, -24], [-6, -42], [2, -42], [-17, -8]], color: '#ffffff', flat: true, alpha: 0.3, outline: false, clip: blk.id });
    add({ name: 'Edge', type: 'line', pts: [[-15, -40], [15, -40]], color: '#ffffff', w: 1.4, alpha: 0.6, clip: blk.id });
    snowCap(add, r, edge(-16.4, 16.4, -42, 7), { th: 2.6, ramp: FR, drips: 2 });
    glint(add, -11, -34, 3);
    glint(add, 11, -14, 2.2, { a: 0.75 });
    drift(add, r, { w: 42, h: 3.4, ramp: FR, name: 'Frost' });
  }),
  // ---- rocks and the cave itself ----
  fam('ledge', 'Icy ledge', 'Rocks', { main: RK, accent: ICE, spec: { w: [74, 90] }, tags: ['ledge', 'platform', 'rock'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    const pts = [[-W * 0.3, 0.4], [-W * 0.42, -10], [-W / 2, -22], [-W * 0.46, -27], [-W * 0.2, -29], [W * 0.2, -28.6], [W * 0.48, -27.4], [W / 2, -21], [W * 0.36, -9], [W * 0.26, 0.4]];
    const l = add({ name: 'Ledge rock', type: 'path', pts, ramp: RK, tone: 1.15, shade: 0.6, rim: 0.45, texture: 'speckle', seed: 3, cast: 0.3 });
    for (const y of [-19, -11]) add({ name: 'Strata', type: 'line', pts: [[-W / 2, y], [-W * 0.1, y + 1.6], [W * 0.2, y - 0.6], [W / 2, y + 1]], ramp: RK, tone: 1.9, w: 1, alpha: 0.6, clip: l.id });
    icicles(add, r, -W / 2 + 2, -W * 0.3, -21.4, { len: 9, ramp: ICE });
    icicles(add, r, W * 0.3, W / 2 - 2, -20.6, { len: 8, ramp: ICE });
    snowBand(add, r, l.id, { x0: -W / 2, x1: W / 2, y: -25.6, top: -40, amp: 1.6, waves: 5, ramp: FR });
    crystal(add, r, { x: -W * 0.24, y: -27, len: 12, w: 5, ang: -100, ramp: GL, tone: 0.45 });
    crystal(add, r, { x: W * 0.3, y: -26.6, len: 9, w: 4.4, ang: -70, ramp: VI, tone: 0.45, glinted: false });
    lump(add, r, W * 0.1, -29.6, W * 0.18, 2.4, { ramp: FR, tone: 0.08, name: 'Snow heap' });
    return { tags: ['stand on'] };
  }),
  fam('caverocks', 'Frosty cave rocks', 'Rocks', { main: RK, accent: FR, spec: { n: [3, 4], c: [GL, VI, ICE] }, tags: ['rock', 'cave'] }, (k) => {
    const { add, r, q } = k;
    crystal(add, r, { x: -4, y: -8, len: 18, w: 6, ang: -100, ramp: q.c, tone: 0.45 });
    rock(add, r, { x: -6, w: 34, h: 22, ramp: RK, tone: 1.15, snow: 0.8, snowRamp: FR, cracks: 1, name: 'Big rock' });
    rock(add, r, { x: 18, w: 20, h: 13, ramp: RK, tone: 1.35, snow: 0.7, snowRamp: FR, cracks: 0, name: 'Rock' });
    if (q.n > 3.5) rock(add, r, { x: -26, w: 14, h: 8, ramp: RK, tone: 1.25, snow: 0.7, snowRamp: FR, cracks: 0, name: 'Small rock' });
    crystal(add, r, { x: 8, y: 0, len: 10, w: 4.4, ang: -55, ramp: q.c, tone: 0.45, glinted: false });
    drift(add, r, { x: 2, w: 54, h: 3, ramp: FR, name: 'Frost' });
  }),
  fam('tunnel', 'Cave tunnel', 'Doors', { main: RK, accent: ICE, spec: { w: [70, 86] }, tags: ['door', 'enter', 'tunnel', 'cave'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    const H = W * 0.72;
    add({ name: 'Rock mound', type: 'path', pts: lumpPts(r, 0, -H / 2, W / 2, H / 2, 0.1, 18, 0.5), ramp: RK, tone: 1.15, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 3, cast: 0.3 });
    const open = add({ name: 'Tunnel mouth', type: 'path', pts: [[-W * 0.26, 0.4], ...arc(0, 0.4, W * 0.26, H * 0.66, 180, 360, 12), [W * 0.26, 0.4]], sharp: [0, 14], ramp: DEEP, tone: 1.9, shade: 0.4 });
    add({ name: 'Deeper in', type: 'path', pts: [[-W * 0.15, 0.4], ...arc(0, 0.4, W * 0.15, H * 0.42, 180, 360, 10), [W * 0.15, 0.4]], sharp: [0, 12], ramp: DEEP, tone: 2.5, alpha: 0.7, outline: false, clip: open.id });
    add({ name: 'Faint glow inside', type: 'ellipse', e: { cx: 0, cy: -H * 0.12, rx: W * 0.1, ry: H * 0.12 }, color: GLOWC[GL], flat: true, alpha: 0.3, blur: 2, outline: false, clip: open.id });
    add({ name: 'Frosty lip', type: 'line', pts: arc(0, 0.4, W * 0.27, H * 0.67, 196, 344, 12), ramp: FR, tone: 0.15, w: 2.6 });
    snowBand(add, r, 's1', { x0: -W / 2, x1: W / 2, y: -H * 0.82, top: -H - 6, amp: 2, waves: 3.5, ramp: FR });
    crystal(add, r, { x: -W * 0.38, y: -4, len: 14, w: 5.4, ang: -112, ramp: GL, tone: 0.45 });
    rock(add, r, { x: W * 0.42, w: 16, h: 9, ramp: RK, tone: 1.3, snow: 0.7, snowRamp: FR, cracks: 0, name: 'Small rock' });
    return { tags: ['entrance'] };
  }),
  fam('crystalcart', 'Crystal barrow', 'Camp', { main: WD, accent: VI, spec: { c: [VI, ICE, PK, GL] }, tags: ['gather', 'crystal', 'cart'] }, (k) => {
    const { add, r, q } = k;
    add({ name: 'Handle', type: 'path', pts: ribbonOf([[-8, -14], [-26, -20], [-34, -21]], 2.2, 1.8), ramp: WD, tone: 1.3, shade: 0.5, rim: 0.4 });
    add({ name: 'Leg', type: 'line', pts: [[-14, -12], [-17, 0]], ramp: WD, tone: 1.5, w: 1.8 });
    crystal(add, r, { x: -2, y: -18, len: 18, w: 7, ang: -118, ramp: q.c, tone: 0.5, glinted: false });
    crystal(add, r, { x: 6, y: -18, len: 24, w: 8.4, ang: -84, ramp: q.c, tone: 0.45 });
    crystal(add, r, { x: 13, y: -18, len: 14, w: 6, ang: -52, ramp: q.c, tone: 0.55, glinted: false });
    const tray = add({ name: 'Tray', type: 'path', pts: [[-12, -20], [20, -20], [16, -7], [-6, -7]], sharp: [0, 1, 2, 3], ramp: WD, tone: 1, shade: 0.55, rim: 0.5, texture: 'grain', seed: 3, cast: 0.45 });
    add({ name: 'Tray plank', type: 'line', pts: [[-12, -13.6], [20, -13.6]], ramp: WD, tone: 2.3, w: 0.7, clip: tray.id });
    add({ name: 'Rim', type: 'path', pts: rrect(-13, -21.6, 21, -19.4, 0.8), ramp: 'iron', tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.4 });
    wheel(add, r, { x: 14, y: -6, R: 6, ramp: WD, hub: 'iron', spokes: 5 });
    drift(add, r, { x: -6, w: 26, h: 2.6, ramp: FR, name: 'Frost' });
  }),
  fam('icebench', 'Ice bench', 'Benches', { main: ICE, accent: CL, spec: { w: [44, 54], c: [CL, PK, MS] }, tags: ['bench', 'sit', 'rest'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    for (const sd of [-1, 1]) add({ name: 'Ice leg', type: 'path', pts: rrect(sd * W * 0.32 - 5, -11, sd * W * 0.32 + 5, 0.4, 1.6), ramp: ICE, tone: 0.5, shade: 0.5, rim: 0.55, gloss: 0.5 });
    const back = add({ name: 'Backrest', type: 'path', pts: turn(rrect(-W / 2 + 2, -30, W / 2 - 2, -20, 2.4), -2, 0, -20), ramp: ICE, tone: 0.42, shade: 0.5, rim: 0.6, gloss: 0.6, cast: 0.3 });
    add({ name: 'Back facet', type: 'path', pts: [[-W / 2, -30], [-W * 0.1, -31], [-W * 0.3, -20], [-W / 2, -20]], color: '#ffffff', flat: true, alpha: 0.26, outline: false, clip: back.id });
    const seat = add({ name: 'Seat', type: 'path', pts: rrect(-W / 2, -15.4, W / 2, -10, 2), ramp: ICE, tone: 0.35, shade: 0.5, rim: 0.6, gloss: 0.6, cast: 0.45 });
    add({ name: 'Seat facet', type: 'path', pts: rrect(-W / 2, -15.4, W / 2, -13.8, 0.4), color: '#ffffff', flat: true, alpha: 0.3, outline: false, clip: seat.id });
    add({ name: 'Cushion', type: 'path', pts: lumpPts(r, -W * 0.18, -17.4, W * 0.22, 3, 0.05, 14), ramp: q.c, tone: 0.75, shade: 0.5, rim: 0.5, texture: 'weave', seed: 4, cast: 0.45 });
    snowCap(add, r, turn(edge(-W / 2 + 3, W / 2 - 3, -30, 7), -2, 0, -20), { th: 2.6, ramp: FR, drips: 1 });
    glint(add, W * 0.3, -24, 2.2);
    drift(add, r, { w: W + 6, h: 3, ramp: FR, name: 'Frost' });
  }),
  fam('icecubes', 'Giant ice cubes', 'Silly', { main: ICE, accent: FR, spec: { tilt: [-12, 12] }, tags: ['silly', 'ice', 'giant'] }, (k) => {
    const { add, r, q } = k;
    const cube = (x, y, s, a, name) => {
      const b = add({ name, type: 'path', pts: turn(rrect(x - s / 2, y - s, x + s / 2, y, s * 0.18), a, x, y - s / 2), ramp: ICE, tone: 0.3, shade: 0.45, rim: 0.7, gloss: 0.8, cast: 0.45 });
      add({ name: 'Top face', type: 'path', pts: turn([[x - s / 2, y - s], [x + s / 2, y - s], [x + s / 2, y - s * 0.8], [x - s / 2, y - s * 0.8]], a, x, y - s / 2), color: '#ffffff', flat: true, alpha: 0.32, outline: false, clip: b.id });
      add({ name: 'Bubble trail', type: 'line', pts: turn(arc(x + s * 0.12, y - s * 0.45, s * 0.16, s * 0.24, 120, 300, 6), a, x, y - s / 2), color: '#ffffff', w: 1.1, alpha: 0.5, clip: b.id });
      add({ name: 'Frost line', type: 'line', pts: turn([[x - s * 0.3, y - s * 0.2], [x + s * 0.2, y - s * 0.24]], a, x, y - s / 2), ramp: ICE, tone: 1.4, w: 0.8, alpha: 0.6, clip: b.id });
    };
    cube(-10, 0, 26, q.tilt * 0.3, 'Big ice cube');
    cube(15, 0, 20, -8 + q.tilt * 0.4, 'Ice cube');
    cube(-2, -24, 17, 14 + q.tilt, 'Little ice cube');
    glint(add, -16, -16, 3);
    glint(add, 18, -12, 2.2, { a: 0.75 });
    drift(add, r, { w: 54, h: 3, ramp: FR, name: 'Frost' });
  }),
];
// (frost grass by a stone)
function tuftFrost(add, r, x, y) {
  const pts = [[x - 4, y + 1]];
  for (let i = 0; i < 4; i++) pts.push([x - 3 + i * 2 + r.range(-0.5, 0.5), y - r.range(5, 8)], [x - 2 + i * 2, y - 1]);
  pts.pop();
  pts.push([x + 4, y + 1]);
  add({ name: 'Frost grass', type: 'path', pts, sharp: pts.map((_, i) => i), ramp: FR, tone: 0.4, shade: 0.4, rim: 0.4 });
}

// The saved picks: [family, seed, extra tags]. Each becomes a saved prop (and its night look).
export const SAVED = [
  ['crystals', 1, ['blue']], ['crystals', 2, ['violet']], ['bigcrystal', 1, []], ['geode', 1, []],
  ['stalagmites', 1, []], ['stalactites', 1, []], ['icepillar', 1, []], ['frozenfall', 1, []], ['icearch', 1, []], ['iceboulder', 1, []],
  ['frostferns', 1, []], ['iceshrooms', 1, []], ['iceflowers', 1, []], ['glowmoss', 1, []],
  ['frozenpool', 1, []], ['iceslide', 1, []], ['icebridge', 1, []],
  ['tent', 1, []], ['campfire', 1, []], ['lantern', 1, []], ['crystallamp', 1, []], ['ropeladder', 1, []], ['icepick', 1, []], ['backpack', 1, []], ['crates', 1, []], ['signpost', 1, []], ['thermos', 1, []], ['helmet', 1, []], ['radio', 1, []], ['crystalcart', 1, []],
  ['icemirror', 1, []], ['fountain', 1, []], ['icegate', 1, []], ['orb', 1, []], ['runestone', 1, []],
  ['frozenpal', 1, []], ['icecubes', 1, []], ['icebench', 1, []],
  ['ledge', 1, []], ['caverocks', 1, []], ['tunnel', 1, []],
];

// ---------- backgrounds ----------
// The cave's own light (no sun inside): a deep blue that brightens a little by day as light filters in.
const CAVE_SKY = {
  dawn: { stops: ['#262c66', '#384a8a', '#5a78ae'], stars: 0 },
  day: { stops: ['#2a3878', '#4268a6', '#76aed6'], stars: 0 },
  golden: { stops: ['#2a2e6c', '#485896', '#8a8ab6'], stars: 0 },
  dusk: { stops: ['#23265c', '#383a78', '#665a98'], stars: 0 },
  night: { stops: ['#181a44', '#222858', '#384276'], stars: 0 },
};
const CAVE_LIGHTS = {
  dawn: { tint: '#a8b8e8', a: 0.12, glow: '#c8e0ff', ga: 0.08 },
  day: { tint: '#ffffff', a: 0, glow: '#d8f0ff', ga: 0.06 },
  golden: { tint: '#c8b8e0', a: 0.1, glow: '#e8d8ff', ga: 0.08 },
  dusk: { tint: '#6a6ab8', a: 0.2, glow: '#a8b8ff', ga: 0.08 },
  night: { tint: '#2a3478', a: 0.38, glow: '#8ab0ff', ga: 0.06 },
};
// (crystals glow at every hour in a cave, brighter as the light outside fades)
const glowing = (lamps, base = CAVE_LIGHTS) => Object.fromEntries(Object.entries(base).map(([h, L]) => [h, { ...L, lamps: lamps.map((l) => ({ ...l, k: Math.round(l.k * ({ dawn: 0.7, day: 0.55, golden: 0.7, dusk: 0.85, night: 1 }[h]) * 100) / 100 })) }]));
const W = 640;
const OUTSIDE = skies({
  dawn: ['#8a9ad8', '#e6b6cc', '#ffe6cc'],
  day: ['#7ab4ec', '#bcdcf6', '#f0f7ff'],
  golden: ['#8aa0dc', '#f0caa8', '#ffe8c4'],
  dusk: ['#4e4a96', '#b886b8', '#f8b8a8'],
  night: ['#1e2452', '#2e3a74', '#4a5a96'],
}, { moonAt: [0.5, 0.22] });
export const BACKGROUNDS = [
  () => {
    const wall = caveWall(11, { w: W, ramp: DEEP, veinRamp: ICE, crystalRamps: [GL, VI, ICE, PK], tone: 2.6, layer: 'wall', cols: [GLOWC[GL], GLOWC[VI], GLOWC[ICE], GLOWC[PK]] });
    const beds = crystalBeds(13, { w: W, n: 6, size: 1.2, ramps: [ICE, VI, GL, PK], cols: [GLOWC[ICE], GLOWC[VI], GLOWC[GL], GLOWC[PK]], layer: 'crystals', floorRamp: DEEP, floorTone: 2 });
    return bgSet({
      id: 'crystal_grotto', name: 'Crystal grotto', theme: THEME, tags: ['cave', 'crystals', 'glow'], w: W, sky: CAVE_SKY, lights: glowing([...wall.lamps, ...beds.lamps]),
      layers: [
        { id: 'wall', depth: 0.1, scroll: 0.15, y: 300, w: W, haze: 0.08, shapes: wall.shapes },
        { id: 'spires', depth: 0.35, scroll: 0.35, y: 292, w: W, haze: 0.2, shapes: spires(12, { w: W, n: 8, h: [36, 96], ramp: ICE, floorRamp: FR, ground: 12, tone: 0.55 }) },
        { id: 'crystals', depth: 0.55, scroll: 0.55, y: 322, w: W, haze: 0.06, shapes: beds.shapes },
        { id: 'ceiling', depth: 0.62, scroll: 0.62, y: 0, w: W, haze: 0.04, shapes: ceilingIce(14, { w: W, depth: 30, n: 18, len: [20, 80], ramp: DEEP, tone: 2.5, iceRamp: ICE }) },
        { id: 'floor', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: snowGround(15, { w: W, h: 22, ramp: FR, drifts: 4, glints: 8 }) },
      ],
      fog: [{ between: ['wall', 'spires'], y: 296, h: 34, colour: '#c8e8ff', alpha: 0.35 }, { between: ['crystals', 'ceiling'], y: 330, h: 18, colour: '#d8f0ff', alpha: 0.2 }],
      foreground: [{ id: 'crystal_frame', scroll: 1.3, y: 360, w: W, shapes: frame(16, { w: W, kind: 'crystals', ramp: DEEP }) }],
    });
  },
  () => {
    const wall = caveWall(21, { w: W, ramp: DEEP, veinRamp: ICE, crystalRamps: [ICE, GL], tone: 2.5, pockets: 3, layer: 'wall', cols: [GLOWC[ICE], GLOWC[GL]] });
    return bgSet({
      id: 'frozen_falls_hall', name: 'Frozen falls hall', theme: THEME, tags: ['cave', 'waterfall', 'ice', 'mist'], w: W, sky: CAVE_SKY, lights: glowing(wall.lamps),
      layers: [
        { id: 'wall', depth: 0.08, scroll: 0.12, y: 300, w: W, haze: 0.08, shapes: wall.shapes },
        { id: 'falls', depth: 0.3, scroll: 0.3, y: 300, w: W, haze: 0.2, shapes: frozenFalls(22, { w: W, n: 2, h: 190, ramp: ICE, rockRamp: DEEP }) },
        { id: 'spires', depth: 0.48, scroll: 0.48, y: 318, w: W, haze: 0.08, shapes: spires(23, { w: W, n: 6, h: [30, 70], ramp: ICE, floorRamp: FR, ground: 10 }) },
        { id: 'ceiling', depth: 0.62, scroll: 0.62, y: 0, w: W, haze: 0.03, shapes: ceilingIce(24, { w: W, depth: 40, n: 22, len: [24, 90], ramp: DEEP, tone: 2.5, iceRamp: ICE }) },
        { id: 'floor', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: snowGround(25, { w: W, h: 20, ramp: FR, drifts: 5, glints: 6 }) },
      ],
      fog: [{ between: ['falls', 'spires'], y: 300, h: 40, colour: '#d8f0ff', alpha: 0.4 }, { between: ['spires', 'ceiling'], y: 326, h: 20, colour: '#d8f0ff', alpha: 0.22 }],
      foreground: [{ id: 'icicle_frame', scroll: 1.25, y: 360, w: W, shapes: frame(26, { w: W, kind: 'icicles', ramp: DEEP }) }],
    });
  },
  () => {
    const beds = crystalBeds(33, { w: W, n: 4, size: 1, ramps: [GL, VI, ICE, PK], cols: [GLOWC[GL], GLOWC[VI], GLOWC[ICE], GLOWC[PK]], layer: 'inside', floorRamp: DEEP, floorTone: 2 });
    return bgSet({
      id: 'cave_mouth', name: 'Cave mouth', theme: THEME, tags: ['cave', 'entrance', 'view', 'outside'], w: W, sky: OUTSIDE,
      lights: { dawn: { ...CAVE_LIGHTS.dawn, lamps: beds.lamps.map((l) => ({ ...l, k: 0.3 })) }, day: { ...CAVE_LIGHTS.day, lamps: beds.lamps.map((l) => ({ ...l, k: 0.22 })) }, golden: { ...CAVE_LIGHTS.golden, lamps: beds.lamps.map((l) => ({ ...l, k: 0.3 })) }, dusk: { ...CAVE_LIGHTS.dusk, lamps: beds.lamps.map((l) => ({ ...l, k: 0.38 })) }, night: { ...CAVE_LIGHTS.night, lamps: beds.lamps } },
      layers: [
        { id: 'peaks', depth: 0.1, scroll: 0.15, y: 250, w: W, haze: 0.5, shapes: peaks(31, { w: W, base: 26, amp: 80, n: 4, ramp: DEEP, snowRamp: FR, tone: 0.5, snowline: 0.42 }) },
        { id: 'hills', depth: 0.25, scroll: 0.28, y: 290, w: W, haze: 0.25, shapes: snowHills(32, { w: W, base: 20, amp: 12, ramp: FR, tone: 0.2, trees: 6, treeRamp: MS, treeSnow: FR, treeH: 18 }) },
        { id: 'mouth', depth: 0.55, scroll: 0.55, y: 330, w: W, haze: 0, shapes: caveMouth(34, { w: W, x0: 150, x1: 490, top: -290, ramp: DEEP, tone: 2.4, iceRamp: ICE, frostRamp: FR }) },
        { id: 'inside', depth: 0.7, scroll: 0.7, y: 338, w: W, haze: 0, shapes: beds.shapes },
        { id: 'floor', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: snowGround(35, { w: W, h: 20, ramp: FR, drifts: 4, glints: 6 }) },
      ],
      fog: [{ between: ['peaks', 'hills'], y: 262, h: 26, colour: '#f4f8ff', alpha: 0.4 }],
      foreground: [{ id: 'rock_frame', scroll: 1.3, y: 360, w: W, shapes: frame(36, { w: W, kind: 'rocks', ramp: DEEP }) }],
    });
  },
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fxOf('ice_caves_drips', 'Dripping icicles', { ...T, dur: 3, loop: true, cat: 'ambient', element: 'water', tags: ['drip', 'water', 'cave'] })
    .loop('Drops', 'emit', { y: -120, n: 5, w: 420, h: 10, s0: 2.6, s1: 2.6, rise: 0, fall: 150, cycles: 1, fin: 0.05, fout: 0.15, shape: 'drop', color: '#a8e0ff', core: '#ffffff', seed: 3 })
    .loop('Ripples', 'ripples', { a: 0.75, y: 40, n: 5, s0: 16, s1: 16, w: 420, squash: 0.28, thick: 1.4, cycles: 1, color: '#a8e0ff', core: '#ffffff', seed: 3 })
    .done(),
  fxOf('ice_caves_glimmer', 'Crystal glimmer', { ...T, dur: 4, loop: true, cat: 'ambient', element: 'ice', tags: ['crystal', 'sparkle', 'glow'] })
    .loop('Glimmers', 'drift', { w: 300, h: 160, y: -60, n: 12, s0: 3.6, s1: 3.6, cycles: 0, xcycles: 0, twinkle: 1, twK: 2, shape: ['twinkle', 'sparkle'], colors: ['#ffffff', '#c8f0ff', '#e8d8ff'], core: '#ffffff', seed: 9, add: true })
    .loop('Soft light', 'halo', { a: 0.35, y: -40, s0: 70, s1: 70, pulse: 0.1, cycles: 2, squash: 0.7, color: '#8ad8f8', core: '#d8f4ff', add: true })
    .done(),
  fxOf('ice_caves_cold_mist', 'Cold mist', { ...T, dur: 6, loop: true, cat: 'weather', element: 'ice', tags: ['mist', 'fog', 'cave'] })
    .loop('Mist', 'wisps', { a: 0.45, y: -14, n: 6, w: VIEW.w, h: 40, s0: 44, s1: 44, stretch: 3.4, xcycles: 1, color: '#d8f0ff', core: '#ffffff', seed: 5 })
    .loop('High mist', 'wisps', { a: 0.25, y: -70, n: 4, w: VIEW.w, h: 50, s0: 50, s1: 50, stretch: 3, xcycles: -1, color: '#c8e8ff', core: '#ffffff', seed: 8 })
    .done(),
  fxOf('ice_caves_glow_motes', 'Glowing motes', { ...T, dur: 6, loop: true, cat: 'ambient', element: 'ice', tags: ['motes', 'glow', 'magic'] })
    .loop('Motes', 'drift', { w: 460, h: 220, y: -80, n: 10, s0: 3.2, s1: 3.2, cycles: -1, xcycles: 0, wander: 14, wanderK: 1, twinkle: 0.6, twK: 2, pair: 5, pairK: 1, shape: 'firefly', colors: ['#8af0e0', '#a8e8ff', '#d8b8ff'], core: '#ffffff', seed: 4, add: true })
    .done(),
  fxOf('ice_caves_crystal_chime', 'Crystal chime', { ...T, dur: 1.2, cat: 'feedback', element: 'ice', size: 'tap', tags: ['crystal', 'ring', 'sound'] })
    .add('Ring out', 'ring', { t0: 0, t1: 0.7, y: -20, s0: 4, s1: 30, a0: 0.9, a1: 0, thick: 3, color: '#a8e8ff', core: '#ffffff' })
    .add('Ring out again', 'ring', { t0: 0.18, t1: 0.95, y: -20, s0: 4, s1: 38, a0: 0.7, a1: 0, thick: 2.4, color: '#d8b8ff', core: '#ffffff' })
    .add('Notes', 'icons', { t0: 0.05, t1: 1.2, y: -24, n: 3, s0: 4, s1: 3.4, a0: 1, a1: 0.4, spread0: 4, spread1: 20, rise: 22, cone: 120, aim: -90, shape: 'note', colors: ['#a8e8ff', '#d8b8ff', '#8af0e0'], core: '#ffffff', seed: 5 })
    .add('Glints', 'sparkles', { t0: 0, t1: 0.8, y: -20, n: 5, s0: 3, s1: 2, a0: 1, a1: 0.2, spread0: 4, spread1: 22, color: '#ffffff', core: '#ffffff', seed: 7 })
    .done(),
  fxOf('ice_caves_shatter', 'Ice shatter', { ...T, dur: 0.8, cat: 'impact', element: 'ice', size: 'hit', tags: ['ice', 'break', 'hit'] })
    .add('Flash', 'glow', { t0: 0, t1: 0.25, y: -18, s0: 8, s1: 26, a0: 1, a1: 0, color: '#c8f0ff', core: '#ffffff', add: true })
    .add('Shards', 'icons', { t0: 0, t1: 0.8, y: -18, n: 8, s0: 4.4, s1: 3.4, a0: 1, a1: 0.4, spread0: 3, spread1: 34, fall: 18, shape: 'crystal', aimed: 90, color: '#a8e0ff', core: '#ffffff', seed: 11 })
    .add('Ring', 'ring', { t0: 0.02, t1: 0.5, y: -18, s0: 6, s1: 30, a0: 0.8, a1: 0, thick: 4, color: '#c8f0ff', core: '#ffffff' })
    .add('Frost dust', 'sparkles', { t0: 0.08, t1: 0.8, y: -18, n: 6, s0: 2.6, s1: 1.8, a0: 1, a1: 0.2, spread0: 4, spread1: 26, color: '#e8f8ff', core: '#ffffff', seed: 13 })
    .done(),
  fxOf('ice_caves_crystal_pickup', 'Crystal found', { ...T, dur: 1.1, cat: 'pickup', element: 'ice', size: 'hit', tags: ['crystal', 'gather', 'reward'] })
    .add('Glow', 'glow', { t0: 0, t1: 0.7, y: -22, s0: 10, s1: 32, a0: 0.9, a1: 0, color: '#d8b8ff', core: '#ffffff', add: true })
    .add('Gem', 'glyph', { t0: 0, t1: 1.1, y: -26, s0: 12, s1: 12, a0: 1, a1: 1, ease: 'pop', bob: 3, bobK: 1, shape: 'gem', color: '#b8a0ff', core: '#ffffff', fadeOut: 0.35 })
    .add('Star burst', 'star', { t0: 0.03, t1: 0.35, y: -24, n: 4, s0: 5, s1: 18, a0: 1, a1: 0, color: '#e8d8ff', r0: 0, r1: 30 })
    .add('Sparkles up', 'sparkles', { t0: 0.1, t1: 1.1, y: -20, n: 8, s0: 4, s1: 2.6, a0: 1, a1: 0.3, spread0: 4, spread1: 20, rise: 26, color: '#c8f0ff', core: '#ffffff', seed: 17 })
    .done(),
  fxOf('ice_caves_frozen', 'Chilled', { ...T, dur: 2, loop: true, cat: 'debuff', element: 'ice', size: 'hit', tags: ['cold', 'slow', 'status'] })
    .loop('Frost ring', 'halo', { a: 0.6, y: -4, s0: 20, s1: 20, pulse: 0.08, cycles: 2, squash: 0.35, rim: true, color: '#a8e0ff', core: '#ffffff', add: true })
    .loop('Circling crystals', 'orbit', { y: -24, n: 3, s0: 3.6, s1: 3.6, spread1: 16, squash: 0.45, spin: 1, bob: 1.4, bobK: 2, shape: 'crystal', color: '#a8e0ff', core: '#ffffff' })
    .loop('Flakes', 'emit', { y: -30, n: 4, w: 26, h: 6, s0: 2.4, s1: 2, rise: -16, cycles: 2, fin: 0.15, fout: 0.5, spin: 1, shape: 'flake', color: '#e0f0ff', core: '#ffffff', seed: 6 })
    .done(),
];
