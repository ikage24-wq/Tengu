// The middle of Coinbridge: the Great Scales (their tower over the street, the beam, the wheels its chains run over, the two
// pans, and the one gold coin that rolls from end to end), the long gallery beside them, and under the arches the night
// traders' pitches and the capsule machine's stand.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, lerp, ribbon } from '../bossart/kit.js';
import { INK, STONE, DUSK, PATINA, GOLD, BRONZE, SILVER, WOOD, IRON, PLASTER, hash, rect, soft, smooth, wall, course, voussoirs, coin, archface, stack, beam, planksDown, pane, bolt } from './paint.js';

const SNUG = 30;
// the beam: how far up its pivot is over the floor on top of the tower, half its length, how far it tips
export const BEAM = { up: 128, half: 180, tip: 0.15, coin: 21, wheel: 15 };
export const RING = 80; // how far over a pan its chains gather

// ---------- the tower ----------
// (0, 0) the street under it, `h` up to the floor on top, `half` that floor's half width
export const tower = (h, half) => piece(`cb:tower:${h}:${half}`, [-half - 12, -h - 12, half + 12, SNUG], (P) => {
  const open = new Path2D();
  open.moveTo(-32, SNUG + 4);
  open.lineTo(-32, -62);
  open.arc(0, -62, 32, Math.PI, 0);
  open.lineTo(32, SNUG + 4);
  open.closePath();
  const face = poly([[-46, -h + 8], [46, -h + 8], [50, -140], [58, -126], [62, SNUG], [-62, SNUG], [-58, -126], [-50, -140]]);
  const body = new Path2D(face);
  body.addPath(open);
  P.add(body, STONE[1], true, { rule: 'evenodd', lw: 2.3, lc: STONE[4] });
  wall(P, face, [-62, -h + 8, 62, SNUG], { seed: 51, h: 16, w: 28, line: false });
  P.detail(open, '#000000', { comp: 'destination-out' });
  const deep = new Path2D(open);
  const inner = new Path2D();
  inner.moveTo(-32, SNUG + 6);
  inner.lineTo(-32, -58);
  inner.arc(-8, -58, 24, Math.PI, 0);
  inner.lineTo(16, SNUG + 6);
  inner.closePath();
  deep.addPath(inner);
  P.detail(deep, lin(0, -94, 0, 10, [[0, DUSK[3]], [1, DUSK[1]]]), { rule: 'evenodd', clip: open });
  for (let y = -56; y < 10; y += 16) P.stroke([[16, y + 3], [33, y]], rgba(DUSK[4], 0.5), 1.2, { clip: open });
  P.stroke([[16, -58], [16, 34]], rgba(DUSK[4], 0.6), 1.3, { clip: open });
  voussoirs(P, 0, -62, 32, 14, 13, { seed: 33 });
  course(P, -64, -134, 128, 8);
  course(P, -54, -144, 108, 8);
  // a round window like a coin with light behind it, then two slits
  const o = P.add(ell(0, -180, 21, 21), lin(-20, -200, 20, -160, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1.9, lc: STONE[4] });
  P.add(ell(0, -180, 16, 16), rad(0, -178, 18, [[0, '#fff2b0'], [0.6, '#ffc860'], [1, '#c87850']]), true, { lw: 1.4, lc: STONE[4] });
  for (let k = 0; k < 8; k++) P.stroke([[0, -180], [Math.cos((k / 8) * TAU) * 16, -180 + Math.sin((k / 8) * TAU) * 16]], rgba(INK, 0.7), 1.2);
  P.add(ell(0, -180, 5, 5), STONE[1], true, { lw: 1.3, lc: STONE[4] });
  void o;
  // great curved brackets carrying the floor out over the street
  for (const s of [-1, 1]) for (const [a, b] of [[0.42, 0.62], [0.72, 0.98]]) {
    const x0 = s * 46;
    const x1 = s * half * b;
    const t = poly([[x0, -h + 12], [x1, -h + 12], ...cr([[x1, -h + 16], [lerp(x0, x1, 0.6), -h + 24], [lerp(x0, x1, 0.16), -h + 40 + 22 * a], [x0, -h + 62 + 30 * a]], false, 5)]);
    P.add(t, lin(0, -h + 10, 0, -h + 70, [[0, STONE[2]], [1, mixHex(STONE[2], DUSK[2], 0.6)]]), true, { lw: 1.8, lc: STONE[4] });
    P.stroke(cr([[x1 - s * 4, -h + 17], [lerp(x0, x1, 0.56), -h + 23], [lerp(x0, x1, 0.2), -h + 38 + 18 * a]], false, 4), rgba(STONE[0], 0.55), 1.4, { clip: t });
  }
  course(P, -half, -h, half * 2, 13);
  for (let k = 0; k < Math.floor((half * 2) / 19); k++) coin(P, -half + 14 + k * 19, -h + 6.4, 4.2, { lw: 1, mill: false });
}, { out: INK });

// The post the beam rocks on, standing on that floor: a column of coins under a gold fork
export const post = () => piece('cb:post', [-26, -BEAM.up - 18, 26, SNUG], (P) => {
  course(P, -20, -10, 40, 10);
  stack(P, 0, -10, 24, 18, { h: 5, seed: 4, lw: 1.5, mix: [GOLD, GOLD, BRONZE] });
  for (const s of [-1, 1]) {
    const a = poly(ribbon(cr([[s * 3, -98], [s * 15, -106], [s * 14, -120], [s * 6, -BEAM.up - 6]], false, 6), (u) => 4.6 - 1.6 * u, { n: 1 }));
    P.add(a, lin(-16, 0, 16, 0, [[0, GOLD[0]], [0.45, GOLD[1]], [1, GOLD[2]]]), true, { lw: 1.9, lc: GOLD[4] });
  }
  P.add(soft(-15, -103, 30, 7, 2), GOLD[1], true, { lw: 1.7, lc: GOLD[4] });
}, { out: INK });
// the beam, lying level, its pivot at (0, 0): a gutter along the top for the coin to roll in
export const scalebeam = () => piece('cb:scalebeam', [-BEAM.half - 22, -26, BEAM.half + 22, 26], (P) => {
  const H = BEAM.half;
  const s = P.add(poly(cr([[-H - 8, -5], [-H * 0.6, -6], [-30, -9], [0, -11], [30, -9], [H * 0.6, -6], [H + 8, -5], [H + 8, 4], [H * 0.6, 6], [30, 12], [0, 15], [-30, 12], [-H * 0.6, 6], [-H - 8, 4]], true, 5)), lin(0, -11, 0, 15, [[0, GOLD[0]], [0.35, GOLD[1]], [0.75, GOLD[2]], [1, GOLD[3]]]), true, { lw: 2.4, lc: GOLD[4] });
  P.stroke(cr([[-H - 4, -2.4], [-H * 0.5, -3], [0, -6], [H * 0.5, -3], [H + 4, -2.4]], false, 6), rgba('#ffffff', 0.7), 1.6, { clip: s });
  // marks along it, as if anybody could read them from down there
  for (let k = -13; k <= 13; k++) if (Math.abs(k) > 1) P.stroke([[k * 12, 1], [k * 12, k % 5 ? 5 : 8]], rgba(GOLD[4], 0.6), 1.2, { clip: s });
  // stops curled up at the ends
  for (const q of [-1, 1]) {
    const c = poly(ribbon(cr([[q * (H - 8), -5], [q * (H + 8), -8], [q * (H + 14), -18], [q * (H + 6), -23], [q * (H + 3), -17]], false, 6), (u) => 3.6 - 1.4 * u, { n: 1 }));
    P.add(c, GOLD[1], true, { lw: 1.8, lc: GOLD[4] });
  }
  coin(P, 0, 2, 13, { lw: 2, face: archface() });
}, { out: INK });
// the wheel at each end that a chain runs over
export const chainwheel = () => piece('cb:chainwheel', [-20, -20, 20, 20], (P) => {
  const r = BEAM.wheel;
  P.add(ell(0, 0, r, r), lin(-r, -r, r, r, [[0, IRON[0]], [0.4, IRON[1]], [1, IRON[3]]]), true, { lw: 2, lc: IRON[4] });
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU;
    P.add(ell(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, 3.2, 3.2), '#6f9ea0', true, { lw: 1.3, lc: IRON[4] });
  }
  P.add(ell(0, 0, 4, 4), GOLD[1], true, { lw: 1.4, lc: GOLD[4] });
}, { out: INK });
// the coin that can't make up its mind
export const bigcoin = () => piece('cb:bigcoin', [-BEAM.coin - 4, -BEAM.coin - 4, BEAM.coin + 4, BEAM.coin + 4], (P) => {
  coin(P, 0, 0, BEAM.coin, { lw: 2.3, face: archface() });
}, { out: INK });

// A pan: a wide shallow dish you can stand in, `w` across at its rim, (0, 0) the middle of its floor; its three chains come
// together at RING overhead, the links drawn live above that (index.js). `back` the far chain and rim, behind you.
export const panback = (w) => piece(`cb:panback:${w}`, [-w / 2 - 8, -RING - 10, w / 2 + 8, 8], (P) => {
  links(P, [[0, -RING + 6], [0, -4]], IRON);
  links(P, [[-w / 2 + 3, -2], [-3, -RING + 4]], IRON);
  links(P, [[w / 2 - 3, -2], [3, -RING + 4]], IRON);
  P.add(ell(0, -RING, 6.4, 6.4), GOLD[2], true, { lw: 1.8, lc: GOLD[4] });
  P.detail(ell(0, -RING, 3, 3), '#8ac0b8');
}, { out: INK });
export const pan = (w) => piece(`cb:pan:${w}`, [-w / 2 - 8, -8, w / 2 + 8, 26], (P) => {
  const W = w / 2;
  const s = P.add(poly([[-W - 4, 0], [W + 4, 0], ...cr([[W + 3, 5], [W * 0.72, 14], [W * 0.3, 19], [0, 20], [-W * 0.3, 19], [-W * 0.72, 14], [-W - 3, 5]], false, 5)]), lin(-W, 0, W, 8, [[0, GOLD[0]], [0.25, GOLD[1]], [0.7, GOLD[2]], [1, GOLD[3]]]), true, { lw: 2.3, lc: GOLD[4] });
  P.stroke(cr([[-W * 0.8, 9], [-W * 0.4, 14.6], [0, 16.4]], false, 5), rgba('#ffffff', 0.6), 2, { clip: s });
  for (let k = 0; k < 11; k++) coin(P, (k - 5) * (w / 12), 8.6 - Math.abs(k - 5) * 0.34, 2.6, { C: GOLD, lw: 0.8, mill: false });
  P.add(soft(-W - 5, -2, w + 10, 5, 2.4), lin(0, -2, 0, 3, [[0, GOLD[0]], [1, GOLD[2]]]), true, { lw: 1.7, lc: GOLD[4] });
  for (const q of [-1, 1]) bolt(P, q * (W - 3), 0.4, 2.2, GOLD);
  P.add(soft(-9, 18, 18, 5, 2), GOLD[2], true, { lw: 1.5, lc: GOLD[4] });
}, { out: INK });
// chain links along a line
export function links(P, [[x0, y0], [x1, y1]], C = IRON, step = 7) {
  const l = Math.hypot(x1 - x0, y1 - y0);
  const a = Math.atan2(y1 - y0, x1 - x0);
  const n = Math.round(l / step);
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n;
    const e = k % 2 ? ell(lerp(x0, x1, u), lerp(y0, y1, u), 4.4, 1.2, a) : ell(lerp(x0, x1, u), lerp(y0, y1, u), 4.2, 2.7, a);
    P.items.push({ path: e, line: false, strokeOnly: C[4], slw: 3.4 });
    P.items.push({ path: e, line: false, strokeOnly: k % 2 ? C[2] : C[1], slw: 1.7 });
  }
}
// a length of chain to hang, drawn over and over (28 px of it, its top at 0)
export const CHAIN = 28;
export const chainbit = () => piece('cb:chain', [-5, -1, 5, CHAIN + 1], (P) => links(P, [[0, 0], [0, CHAIN]], IRON, 7), { out: INK });

// ---------- the long gallery ----------
// a timber walk out along the west side of the tower, `w` long, its floor at 0: one end on a post down to the street (`down`
// below), the other braced to the tower's own wall (`tx` east of its west end)
export const gallery = (w, down, tx) => piece(`cb:gallery:${w}:${down}:${tx}`, [-12, -44, tx + 12, down + 4], (P) => {
  beam(P, [[12, 8], [12, down]], 8, WOOD, { seed: 3, lw: 1.9 });
  P.add(soft(3, down - 12, 18, 12, 2), STONE[1], true, { lw: 1.8, lc: STONE[4] });
  beam(P, [[12, 62], [64, 12]], 5.4, WOOD, { seed: 7, lw: 1.6 });
  beam(P, [[tx, 88], [w * 0.62, 12]], 6.4, WOOD, { seed: 2 });
  beam(P, [[tx, 44], [w * 0.84, 12]], 5, WOOD, { seed: 4, lw: 1.6 });
  for (const y of [44, 88]) P.add(soft(tx - 6, y - 7, 10, 14, 2), IRON[1], true, { lw: 1.6, lc: IRON[4] });
  // the rail behind you
  for (let x = 6; x < w; x += 29) beam(P, [[x, 0], [x, -29]], 4.6, WOOD, { lw: 1.4, grain: false });
  beam(P, [[0, -29], [w + 2, -29]], 5.4, WOOD, { seed: 5 });
  beam(P, [[2, -15], [w, -15]], 3.6, WOOD, { lw: 1.3, grain: false });
  // boards
  for (let x = 0, k = 0; x < w; k++) {
    const l = Math.min(w - x, 18 + 7 * hash(k * 1.9));
    const b = P.add(soft(x, 0, l - 0.6, 8, 1), lin(0, 0, 0, 8, [[0, mixHex(WOOD[1], WOOD[0], 0.6)], [0.4, mixHex(WOOD[1], WOOD[2], 0.3 * hash(k))], [1, WOOD[2]]]), true, { lw: 1.5, lc: WOOD[4] });
    P.stroke([[x + 1.6, 1.5], [x + l - 2, 1.5]], rgba('#fff0d0', 0.6), 1, { clip: b });
    x += l;
  }
  beam(P, [[-4, 11], [w + 3, 11]], 5.4, WOOD, { seed: 8 });
}, { out: INK });

// ---------- under the arches ----------
// By day: whatever came up the river and hasn't been carried up yet. `n` which heap
export const cargo = (n) => piece(`cb:cargo:${n}`, [-40, -66, 40, SNUG], (P) => {
  const crate = (x, y, w, h, s) => {
    const c = P.add(soft(x - w / 2, y - h, w, h + (y >= 0 ? SNUG : 0), 1.6), WOOD[1], true, { lw: 1.9, lc: WOOD[4] });
    planksDown(P, c, x - w / 2, y - h, x + w / 2, y + SNUG, w / 4, WOOD, s);
    for (const q of [y - h + 4, y - 4]) beam(P, [[x - w / 2, q], [x + w / 2, q]], 5, WOOD, { lw: 1.4, seed: s + q, grain: false });
    coin(P, x, y - h / 2, 5.4, { C: WOOD, lw: 1.1, mill: false });
  };
  const sack = (x, y, r, c) => {
    const s = P.add(smooth([[x - r, y + (y >= 0 ? 3 : 0)], [x - r * 1.06, y - r * 0.7], [x - r * 0.4, y - r * 1.4], [x - r * 0.3, y - r * 1.8], [x + r * 0.36, y - r * 1.8], [x + r * 0.4, y - r * 1.4], [x + r * 1.06, y - r * 0.7], [x + r, y + (y >= 0 ? 3 : 0)]], 5), lin(x - r, 0, x + r, 0, [[0, mixHex(c, '#ffffff', 0.5)], [0.5, c], [1, mixHex(c, '#7a4858', 0.4)]]), true, { lw: 1.8, lc: '#54303c' });
    P.stroke([[x - r * 0.46, y - r * 1.36], [x + r * 0.5, y - r * 1.36]], '#b0584c', 2.2);
    P.stroke(cr([[x - r * 0.5, y - r], [x - r * 0.3, y - r * 0.4]], false, 3), rgba('#7a4858', 0.4), 1.4, { clip: s });
    return s;
  };
  if (n % 2) {
    crate(-17, 0, 30, 27, 3);
    crate(15, 0, 28, 22, 5);
    crate(-13, -27, 24, 21, 7);
    sack(16, -22, 9, '#f0d8a8');
  } else {
    sack(-22, 0, 13, '#f0d8a8');
    sack(22, 0, 13, '#e8c090');
    sack(0, 0, 14, '#f8e4b8');
    sack(-10, -20, 11, '#e8c090');
    sack(12, -20, 11, '#f0d8a8');
  }
}, { out: INK });
// After dark: a night trader's pitch. A dark cloth over bent canes, shut like wings round a low counter. `trade` bottles
// or masks
export const nightstall = (trade) => piece(`cb:nightstall:${trade}`, [-46, -88, 46, SNUG], (P) => {
  const V = trade === 'masks' ? ['#d8b0ff', '#7c4cb4', '#532f88', '#371c62', '#1c0e3a'] : ['#a0d8ff', '#3c62a8', '#2a4280', '#1c2a5c', '#101838'];
  const back = P.add(smooth([[-36, 4], [-38, -40], [-24, -68], [0, -78], [24, -68], [38, -40], [36, 4]], 6), lin(0, -78, 0, 0, [[0, V[3]], [1, V[4]]]), true, { lw: 2.1, lc: '#140a28' });
  for (let k = 0; k < 14; k++) P.detail(ell(-28 + 56 * hash(k * 1.7), -66 + 40 * hash(k * 2.9), 0.9, 0.9), '#fff0c0', { clip: back });
  // shelf and wares
  P.add(soft(-27, -43, 54, 3.6, 1), WOOD[2], true, { lw: 1.4, lc: WOOD[4] });
  if (trade === 'bottles') for (let k = 0; k < 5; k++) {
    const x = -21 + k * 10.5;
    const c = ['#8ff0d0', '#ff9ac0', '#ffe070', '#9ab8ff', '#c8a0ff'][k];
    P.add(poly(cr([[x - 1.6, -56], [x + 1.6, -56], [x + 1.6, -52], [x + 4, -48], [x + 3.4, -43.4], [x - 3.4, -43.4], [x - 4, -48], [x - 1.6, -52]], true, 3)), rad(x, -47, 7, [[0, '#ffffff'], [0.5, c], [1, mixHex(c, '#302060', 0.4)]]), true, { lw: 1.2, lc: '#1c1038' });
    P.detail(rect(x - 1.8, -58, 3.6, 2.6), WOOD[1]);
  } else for (let k = 0; k < 4; k++) {
    const x = -20 + k * 13.4;
    const c = ['#fff4e4', '#ffd060', '#c8a0ff', '#ff9aa8'][k];
    P.add(smooth([[x - 5.4, -56], [x, -54], [x + 5.4, -56], [x + 4.6, -49], [x, -44.6], [x - 4.6, -49]], 4), c, true, { lw: 1.3, lc: '#1c1038' });
    for (const q of [-2.3, 2.3]) P.detail(ell(x + q, -51.4, 1.2, 0.8, q * 0.12), '#1c1038');
  }
  // the counter under its cloth, coins along the hem
  const t = P.add(poly([[-34, -25], [34, -25], [37, SNUG], [-37, SNUG]]), lin(0, -25, 0, 4, [[0, V[1]], [1, V[2]]]), true, { lw: 1.9, lc: V[4] });
  for (const x of [-22, -8, 7, 21]) P.stroke(cr([[x, -22], [x * 1.05, -10], [x * 1.1, 6]], false, 3), rgba(V[4], 0.5), 1.5, { clip: t });
  P.add(soft(-36, -28, 72, 5, 2), lin(0, -28, 0, -23, [[0, V[0]], [1, V[1]]]), true, { lw: 1.6, lc: V[4] });
  for (let k = 0; k < 8; k++) coin(P, -31 + k * 8.9, -19, 2.8, { lw: 0.9, mill: false });
  if (trade === 'bottles') {
    P.add(ell(-14, -34, 7, 7), rad(-16, -36, 10, [[0, '#ffffff'], [0.5, '#b8e0ff'], [1, '#6080d0']]), true, { lw: 1.4, lc: '#1c1038' });
    P.add(soft(-19, -29.6, 10, 3, 1), GOLD[2], true, { lw: 1.1, lc: GOLD[4] });
    for (const [x, h] of [[6, 11], [12, 15], [18, 9]]) P.add(poly([[x - 3, -28], [x - 2.4, -28 - h * 0.7], [x, -28 - h], [x + 2.6, -28 - h * 0.6], [x + 3, -28]]), lin(x - 3, 0, x + 3, 0, [[0, '#f4e0ff'], [1, '#a070e8']]), true, { lw: 1.3, lc: '#301860' });
  } else {
    stack(P, -16, -28, 10, 4, { h: 3 });
    P.add(smooth([[2, -36], [8, -40], [14, -35], [20, -41], [26, -35], [20, -28.4], [8, -28.4]], 4), '#ffd060', true, { lw: 1.4, lc: '#5a2c28' });
  }
  // the two wings of cloth, held back
  for (const s of [-1, 1]) {
    const w = P.add(smooth([[s * 1, -84], [s * 26, -74], [s * 42, -44], [s * 43, -14], [s * 40, 2], [s * 35, -22], [s * 27, -46], [s * 12, -66]], 5), lin(s * 4, -80, s * 42, 0, [[0, V[1]], [1, V[2]]]), true, { lw: 2, lc: V[4] });
    P.detail(ell(s * 30, -50, 5.4, 6.6, s * 0.3), rgba('#ffe9a0', 0.85), { clip: w });
    P.detail(ell(s * 30, -50, 2.6, 3.4, s * 0.3), V[4], { clip: w });
    P.stroke(cr([[s * 4, -80], [s * 26, -70], [s * 39, -44], [s * 40, -16]], false, 5), rgba(V[0], 0.6), 1.6, { clip: w });
  }
}, { out: INK });
export const nightlamp = (k) => piece(`cb:nightlamp:${k}`, [-9, -5, 9, 20], (P) => {
  const c = ['#ffb85c', '#ff88a0', '#a8e8ff', '#d0a8ff'][k % 4];
  P.stroke([[0, -4], [0, 2]], '#1c1038', 1.4);
  const s = P.add(smooth([[-4, 2], [4, 2], [7.4, 8], [4, 15], [-4, 15], [-7.4, 8]], 5), rad(0, 9, 9, [[0, '#ffffff'], [0.5, mixHex(c, '#fff4d0', 0.4)], [1, c]]), true, { lw: 1.5, lc: '#3c1c48' });
  for (const x of [-3, 0, 3]) P.stroke(cr([[x * 0.7, 2], [x * 1.4, 8], [x * 0.7, 15]], false, 3), rgba('#7a3858', 0.4), 0.9, { clip: s });
  P.stroke([[0, 15], [0, 19]], '#ffd060', 1.6);
}, { out: INK });

// The capsule machine's stand: somebody's whole market on their back, set down for the night and never picked up. `back`
// goes behind the glass globe (centre (0, GACHA.y), radius GACHA.r), `front` before it.
export const GACHA = { y: -70, r: 23, crank: [17, -27], slot: [-9, -17] };
export const packback = () => piece('cb:packback', [-42, -124, 42, SNUG], (P) => {
  // a frame of canes with things tied to it, up behind the glass
  for (const s of [-1, 1]) beam(P, [[s * 28, -8], [s * 31, -60], [s * 24, -102]], 5, WOOD, { seed: s });
  beam(P, [[-27, -100], [27, -100]], 5, WOOD);
  const r = P.add(poly(cr([[-35, -100], [-20, -112], [0, -118], [20, -112], [35, -100], [30, -95], [-30, -95]], true, 4)), lin(0, -118, 0, -95, [[0, '#8cc47c'], [1, '#4c8468']]), true, { lw: 2, lc: '#1e4448' });
  for (const x of [-18, -6, 6, 18]) P.stroke(cr([[x * 0.6, -115], [x, -105], [x * 1.4, -96]], false, 3), rgba('#1e4448', 0.5), 1.2, { clip: r });
  for (const [x, y, c] of [[-35, -80, '#e8705c'], [35, -84, '#f0c050'], [35, -62, '#7cb8c8']]) P.add(ell(x, y, 5, 6), lin(x - 5, 0, x + 5, 0, [[0, mixHex(c, '#ffffff', 0.5)], [1, c]]), true, { lw: 1.4, lc: '#4c2434' });
  P.add(ell(0, GACHA.y, GACHA.r + 4, GACHA.r + 4), '#4c2c38', true, { lw: 2, lc: '#2c1628' });
}, { out: INK });
export const packfront = () => piece('cb:packfront', [-42, -100, 42, SNUG], (P) => {
  const { y, r } = GACHA;
  const ring = new Path2D(ell(0, y, r + 4.6, r + 4.6));
  ring.addPath(ell(0, y, r - 0.6, r - 0.6));
  P.add(ring, lin(-r, y - r, r, y + r, [[0, GOLD[0]], [0.4, GOLD[1]], [1, GOLD[3]]]), true, { rule: 'evenodd', lw: 1.8, lc: GOLD[4] });
  P.stroke(cr([[-15, y - 8], [-10, y - 15], [-2, y - 18]], false, 4), rgba('#ffffff', 0.9), 2.6);
  // the pack's own body: boards and straps, a brass plate to turn the crank on, a hole the capsules drop from
  const b = P.add(poly(cr([[-31, -44], [31, -44], [33, -20], [32, SNUG], [-32, SNUG], [-33, -20]], true, 3)), lin(-32, 0, 32, 0, [[0, WOOD[0]], [0.35, WOOD[1]], [1, WOOD[2]]]), true, { lw: 2.2, lc: WOOD[4] });
  planksDown(P, b, -33, -44, 33, SNUG, 11, WOOD, 4);
  for (const x of [-23, 23]) {
    P.add(rect(x - 3, -46, 6, 46 + SNUG), PLASTER.wine[2], true, { lw: 1.3, lc: PLASTER.wine[4], clip: b, lineClip: b });
    P.add(soft(x - 4.4, -34, 8.8, 7, 1.5), GOLD[1], true, { lw: 1.3, lc: GOLD[4] });
  }
  P.add(soft(-18, -38, 36, 34, 3), lin(0, -38, 0, -4, [[0, GOLD[0]], [0.4, GOLD[1]], [1, GOLD[2]]]), true, { lw: 1.7, lc: GOLD[4] });
  P.add(soft(GACHA.slot[0] - 7, GACHA.slot[1] - 7, 14, 13, 5), '#3c1a30', true, { lw: 1.4, lc: GOLD[4] });
  P.add(ell(GACHA.slot[0], -31, 4.4, 1.5), '#3c1a30', true, { lw: 1, lc: GOLD[4] });
  course(P, -35, -48, 70, 6, GOLD);
}, { out: INK });
export const packcrank = () => piece('cb:packcrank', [-9, -9, 9, 9], (P) => {
  P.add(soft(-7.6, -2.2, 15.2, 4.4, 2), SILVER[1], true, { lw: 1.4, lc: SILVER[4] });
  P.add(ell(0, 0, 4, 4), SILVER[0], true, { lw: 1.4, lc: SILVER[4] });
}, { out: INK });
void [PATINA, pane];
