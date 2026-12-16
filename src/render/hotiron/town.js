// What the warriors made out of the First Smith's bits and pieces: the street of cinders, the anvil's face, the two gates,
// the Training Yard's things, the houses, Tora's Forge, the crucible rail. Each is painted once, foot at y = 0.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, INK, IRON, STEEL, HOT, BRASS, BRICK, OAK, RED, CREAM, ASH, LEAF, HIDE, hash, rect, soft, smooth, iron, cast, plate, rounded, rivet, bar, chain, bricks, coals, pole, forged, nameplate } from './paint.js';
import { daisy } from '../harbor/paint.js';
import { arch } from './tools.js';

const O = { out: INK, lw: 2.2 };

// ---------- the street ----------
// where the heat still shows in the cinders under the street: [x, how deep, length, lean]
export const veins = (x0, x1) => {
  const out = [];
  for (let k = Math.floor(x0 / 74); k <= Math.ceil(x1 / 74); k++) {
    const x = k * 74 + 50 * hash(k * 1.3);
    if (x >= x0 && x < x1) out.push([x, 24 + 34 * hash(k * 2.1), 18 + 26 * hash(k * 3.7), (hash(k * 4.3) - 0.5) * 1.2, k]);
  }
  return out;
};
// One stretch of street: `prof` its top, `deep` how far down it's painted; `x0` where it starts (so the stones carry on from
// one stretch to the next); `face` the anvil's toe, flat from, flat to and heel, each [x, y], from the same start.
export const bed = (x0, w, prof, deep, face) => piece(`hi:bed:${x0}:${w}:${deep}:${prof.map((p) => p.join(',')).join(':')}:${face ?? ''}`, [-16, -112, w + 16, deep], (P) => {
  const top = (x) => {
    for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return lerp(prof[i - 1][1], prof[i][1], (x - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0] || 1));
    return prof.at(-1)[1];
  };
  const line = (d, a = -20, b = w + 20) => {
    const xs = [a, ...prof.map((p) => p[0]).filter((x) => x > a && x < b), b];
    return xs.map((x) => [x, top(x) + d]);
  };
  const body = P.add(poly([...line(0), [w + 20, deep + 20], [-20, deep + 20]]), lin(0, -30, 0, deep, [[0, '#4c4478'], [0.4, '#352d5e'], [1, '#211a42']]), false);
  // clinker: lumps of old slag, one on another
  for (let k = Math.floor((x0 - 40) / 26); k < (x0 + w + 40) / 26; k++) for (let r = 0; r < 4; r++) {
    const h = hash(k * 3.3 + r * 17);
    const x = k * 26 - x0 + 18 * h;
    const y = top(x) + 24 + r * 25 + 12 * hash(k + r * 5);
    const s = 8 + 10 * hash(k * 1.9 + r);
    const o = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU + h * 3; const q = s * (0.78 + 0.36 * hash(k + i * 3 + r)); return [x + Math.cos(a) * q * 1.2, y + Math.sin(a) * q * 0.8]; });
    const c = P.detail(smooth(o, 4), rgba(h < 0.5 ? '#5c5490' : '#443b70', 0.75 - r * 0.12), { clip: body });
    P.stroke([[x - s * 0.8, y - s * 0.2], [x - s * 0.1, y - s * 0.62], [x + s * 0.7, y - s * 0.34]], rgba('#a49cd4', 0.4 - r * 0.08), 1.6, { clip: c });
  }
  // the heat in it
  for (const [vx, d, l, a, k] of veins(x0 - 60, x0 + w + 60)) {
    const x = vx - x0;
    const y = top(x) + d;
    const v = cr([[x - l, y - a * 10], [x - l * 0.3, y + 5 * a], [x + l * 0.2, y - 4], [x + l, y + a * 9]], false, 5);
    P.stroke(v, rgba('#1a1236', 0.9), 6, { clip: body }); P.stroke(v, HOT[5], 3.4, { clip: body }); P.stroke(v, rgba(HOT[4], 0.8), 1.4, { clip: body });
    if (k % 3 === 0) P.stroke(cr([[x, y], [x + 6, y + 12], [x + 2, y + 24]], false, 5), HOT[5], 2.4, { clip: body });
  }
  // what she dropped: a nail, a ring, a washer
  for (let k = Math.floor((x0 - 60) / 190); k < (x0 + w + 60) / 190; k++) {
    const x = k * 190 - x0 + 120 * hash(k * 7.7);
    const y = top(x) + 48 + 16 * hash(k * 2.9);
    if (k % 3 === 0) { const b = P.add(poly(ribbon([[x - 26, y - 5], [x + 26, y + 6]], (u) => 7 * (1 - u * 0.8), { n: 4 })), IRON[2], true, { lw: 1.8, clip: body }); P.stroke([[x - 24, y - 7], [x + 14, y + 2]], rgba(IRON[0], 0.5), 1.2, { clip: b }); P.add(ell(x - 27, y - 5, 3.4, 7, 0.2), IRON[1], true, { lw: 1.6, clip: body }); } else if (k % 3 === 1) { P.stroke(Array.from({ length: 19 }, (_, i) => [x + Math.cos(i * 0.35) * 14, y + Math.sin(i * 0.35) * 11]), INK, 8, { clip: body }); P.stroke(Array.from({ length: 19 }, (_, i) => [x + Math.cos(i * 0.35) * 14, y + Math.sin(i * 0.35) * 11]), IRON[2], 4.6, { clip: body }); } else { P.add(poly(Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * 1.047 + 0.3) * 13, y + Math.sin(i * 1.047 + 0.3) * 12])), IRON[3], true, { lw: 1.8, clip: body }); P.add(ell(x, y, 5, 5), '#1e1840', true, { lw: 1.4, clip: body }); }
  }
  // ash, swept and walked flat, lying thick and soft along the top
  const ash = [];
  for (let k = Math.floor((x0 - 34) / 17); k <= (x0 + w + 34) / 17; k++) ash.push([k * 17 - x0, top(k * 17 - x0) + 11 + 8 * hash(k * 2.7) + (k % 4 === 0 ? 6 : 0)]);
  const under = cr(ash, false, 5);
  const a = P.add(poly([...line(0, -40, w + 40), ...[...under].reverse()]), lin(0, 0, 0, 22, [[0, ASH[1]], [0.5, ASH[2]], [1, ASH[3]]]), false);
  P.stroke(under.map(([x, y]) => [x, y + 1]), rgba('#1d1638', 0.7), 2, { clip: body });
  P.stroke(line(1.6), ASH[0], 4, { clip: a });
  for (let k = Math.floor(x0 / 31); k < (x0 + w) / 31; k++) { const x = k * 31 - x0 + 20 * hash(k * 5.1); P.detail(ell(x, top(x) + 7 + 4 * hash(k), 2.6, 1.5), rgba(k % 4 ? ASH[3] : HOT[3], 0.7), { clip: a }); }
  if (!face) return;
  // ---- the anvil: horn, face and heel ----
  const [[toe, tY], [f0, fY], [f1], [heel, hY]] = face;
  const shape = [[toe, tY], [f0, fY], [f1, fY], [heel, hY], [heel - 60, fY + 108], [heel - 150, deep + 20], [toe + 170, deep + 20], [toe + 60, fY + 112]];
  const an = P.add(poly(shape), lin(0, fY, 0, deep, [[0, IRON[1]], [0.16, IRON[2]], [0.5, IRON[3]], [1, IRON[4]]]), true, { lw: 3 });
  P.stroke([[toe, tY + 1.4], [f0, fY + 1.4], [f1, fY + 1.4], [heel, hY + 1.4]], '#ffffff', 5.4, { clip: an });
  P.stroke([[toe, tY + 10], [f0, fY + 10], [f1, fY + 10], [heel, hY + 10]], rgba(STEEL[1], 0.85), 12, { clip: an });
  P.stroke([[toe, tY + 19], [f0 + 4, fY + 19], [f1 - 4, fY + 19], [heel, hY + 19]], rgba(IRON[4], 0.6), 3, { clip: an });
  // the ring of the horn, the step before the face
  for (const u of [0.3, 0.55]) { const x = lerp(toe, f0, u); P.stroke([[x, lerp(tY, fY, u)], [x + 18, lerp(tY, fY, u) + 130]], rgba(IRON[4], 0.35), 3, { clip: an }); }
  P.stroke([[f0, fY], [f0 + 6, fY + 34], [f0 - 4, fY + 150]], rgba(INK, 0.7), 2.6, { clip: an });
  P.stroke([[f0 + 3, fY + 2], [f0 + 9, fY + 34], [f0 - 1, fY + 150]], rgba(IRON[0], 0.5), 2, { clip: an });
  // dents of every blow she ever missed
  for (let k = Math.floor((x0 - 20) / 44); k < (x0 + w + 20) / 44; k++) {
    const x = k * 44 - x0 + 30 * hash(k * 6.1);
    if (x < toe + 60 || x > heel - 60) continue;
    const y = top(x) + 38 + 56 * hash(k * 8.3);
    const r = 4 + 9 * hash(k * 9.1);
    P.detail(ell(x, y, r * 1.3, r * 0.8), rgba(IRON[4], 0.3), { clip: an });
    P.stroke(Array.from({ length: 7 }, (_, i) => [x + Math.cos(0.3 + i * 0.4) * r * 1.3, y + Math.sin(0.3 + i * 0.4) * r * 0.8]), rgba(IRON[0], 0.4), 1.6, { clip: an });
  }
  // her mark: the flame in a ring, and the hardy hole
  const mid = (f0 + f1) / 2;
  P.add(ell(mid, fY + 74, 30, 28), IRON[4], true, { lw: 2.4, clip: an });
  P.stroke(Array.from({ length: 20 }, (_, i) => [mid + Math.cos(2.4 + i * 0.16) * 25, fY + 74 + Math.sin(2.4 + i * 0.16) * 23]), rgba(IRON[0], 0.7), 2, { clip: an });
  P.detail(smooth([[0, -17], [7, -7], [12, 5], [7, 15], [0, 18], [-8, 15], [-12, 5], [-6, -2], [-4, -9]].map(([x, y]) => [mid + x, fY + 74 + y])), rgba(IRON[1], 0.8), { clip: an });
}, { out: INK, lw: 2.6 });

// ---------- the gates ----------
export const GATE = { lamp: [30, -104] };
export const horseshoe = () => piece('hi:horseshoe', [-84, -186, 84, 8], (P) => {
  const l = [[-46, 8], [-60, -40], [-58, -96], [-34, -140], [0, -156], [34, -140], [58, -96], [60, -40], [46, 8]];
  const b = P.add(poly(ribbon(l, () => 34, { n: 10, caps: false })), iron(-74, 78, -150, -60, STEEL), true, { lw: 2.8 });
  const c = cr(l, false, 10);
  P.stroke(c.map(([x, y]) => [x * 1.15, y * 1.06 + 1]), rgba(STEEL[0], 0.75), 3, { clip: b });
  P.stroke(c, rgba(STEEL[4], 0.65), 9, { clip: b });
  P.stroke(c.map(([x, y]) => [x * 0.95, y * 0.96]), rgba(STEEL[1], 0.6), 1.6, { clip: b });
  for (const u of [0.12, 0.2, 0.28, 0.36, 0.64, 0.72, 0.8, 0.88]) { const q = c[Math.round(u * (c.length - 1))]; P.detail(soft(q[0] - 3.4, q[1] - 4, 6.8, 8, 1.4), '#1e1a3c', { clip: b }); P.detail(soft(q[0] - 2, q[1] - 3, 3, 4, 1), BRASS[2], { clip: b }); }
  // the toe's clip, worn to brass where everybody jumps and slaps it for luck
  P.detail(ell(0, -156, 20, 12), rad(0, -158, 22, [[0, BRASS[0]], [0.5, rgba(BRASS[1], 0.9)], [1, rgba(BRASS[2], 0)]]), { clip: b });
}, O);
// the calipers: two bowed legs on one pin, standing open; a moon in the bow of the spring
export const calipers = () => piece('hi:calipers', [-78, -196, 78, 8], (P) => {
  for (const s of [-1, 1]) {
    bar(P, [[s * 36, 5], [s * 52, -24], [s * 58, -74], [s * 40, -130], [s * 8, -164]], 17, { C: STEEL, widths: (u) => 9 + 11 * u, n: 10, lw: 2.6 });
    P.add(ell(s * 37, 0, 7, 6), BRASS[2], true, { lw: 2 });
  }
  bar(P, [[-34, -132], [-30, -152], [-12, -172], [12, -172], [30, -152], [34, -132]], 7, { C: BRASS, n: 8, lw: 2 });
  P.add(ell(0, -162, 14, 14), rad(-4, -167, 20, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[3]]]), true, { lw: 2.4 });
  P.detail(ell(0, -162, 7.4, 7.4), '#f4ecff');
  P.detail(ell(3.4, -164, 6.4, 6.4), BRASS[2]);
}, O);
export const gateplate = (word) => piece(`hi:gateplate:${word}`, [-82, -16, 82, 20], (P) => {
  for (const s of [-1, 1]) chain(P, [[s * 44, -14], [s * 44, -2]], 4.4, { lw: 1.4, C: BRASS });
  nameplate(P, word, 0, 9, 13, { seed: word.length, pad: 7 });
}, O);

// ---------- the Training Yard ----------
// the spring it's on is drawn live; this is the sack, rooted at the spring's top
export const dummy = (k) => piece(`hi:dummy:${k}`, [-30, -70, 30, 8], (P) => {
  P.stroke([[-24, -31], [24, -33]], INK, 8.4); P.stroke([[-24, -31], [24, -33]], OAK[2], 5.4); P.stroke([[-23, -33], [22, -35]], OAK[1], 1.6);
  for (const s of [-1, 1]) { const m = P.add(ell(s * 25, -32, 6, 7), RED[1 + (k % 2)], true, { lw: 1.8 }); P.stroke([[s * 25 - 3, -35], [s * 25 + 1, -37]], RED[0], 1.6, { clip: m }); }
  const o = [[-15, 2], [-18, -14], [-15, -34], [-8, -42], [8, -42], [15, -34], [18, -14], [15, 2], [0, 5]];
  const b = P.add(smooth(o, 6), lin(-18, 0, 18, 0, [[0, HIDE[0]], [0.5, HIDE[1]], [1, HIDE[2]]]), true, { lw: 2.2 });
  P.detail(ell(0, -18, 11, 12), CREAM[1], { clip: b }); P.detail(ell(0, -18, 8, 9), RED[1], { clip: b }); P.detail(ell(0, -18, 4.6, 5.4), CREAM[1], { clip: b }); P.detail(ell(0, -18, 2, 2.4), RED[2], { clip: b });
  for (const [x, y] of [[12, -36], [-13, -6], [12, -2]]) { P.stroke([[x - 4, y - 3], [x + 4, y + 2]], HIDE[3], 1.2, { clip: b }); P.stroke([[x - 2, y + 1], [x + 1, y - 4]], HIDE[3], 1.2, { clip: b }); }
  // a bucket for a head: one split at the rim, one with a wisp of straw out from under
  if (k % 2) for (const a of [-0.5, -0.1, 0.3, 0.7]) P.stroke([[0, -42], [Math.sin(a) * 18, -36 - Math.cos(a) * 3 + 6]], BRASS[1], 2);
  const bk = P.add(poly(rounded([[-12, -42], [12, -42], [10, -64], [-10, -64]], 3)), iron(-12, 13, 0, 0, STEEL), true, { lw: 2.2 });
  P.stroke([[-13, -46], [13, -46]], STEEL[4], 2, { clip: bk }); P.stroke([[-12, -60], [12, -60]], STEEL[4], 1.6, { clip: bk });
  P.stroke([[-6, -62], [-7, -44]], rgba('#ffffff', 0.8), 2, { clip: bk });
  P.stroke(cr([[-11, -45], [-6, -38], [6, -38], [11, -45]], false, 6), INK, 2.6); P.stroke(cr([[-11, -45], [-6, -38], [6, -38], [11, -45]], false, 6), STEEL[1], 1);
}, O);
export const springfoot = () => piece('hi:springfoot', [-18, -8, 18, 6], (P) => { plate(P, [[-15, -5], [15, -5], [16, 6], [-16, 6]], { r: 3, w: 1.6, lw: 2 }); }, O);
// The giant's pincushion, with the yard's weapons stuck in it. `glint`: where each blade shines.
export const RACK = { blades: [[-19, -68, -0.2], [-4, -82, -0.05], [10, -74, 0.1]] };
export const rack = () => piece('hi:rack', [-38, -104, 40, 8], (P) => {
  const blade = (x, y, a, l, w) => {
    const q = (u, v) => [x + Math.cos(a) * v - Math.sin(a) * -u, y - Math.cos(a) * u + Math.sin(a) * v];
    const b = P.add(poly([q(0, -w), q(l, -w), q(l, w), q(0, w)]), lin(...q(0, -w), ...q(0, w), [[0, STEEL[0]], [0.5, STEEL[1]], [0.52, STEEL[2]], [1, STEEL[3]]]), true, { lw: 1.8 });
    void b;
    bar(P, [q(l, -w - 6), q(l + 0.6, 0), q(l, w + 6)], 4.6, { C: BRASS, n: 2, lw: 1.6 });
    bar(P, [q(l + 2, 0), q(l + 14, 0)], 4.6, { C: [...HIDE], n: 2, lw: 1.6 });
    P.add(ell(...q(l + 16, 0), 3.4, 3.4), BRASS[1], true, { lw: 1.4 });
  };
  blade(-17, -24, -0.24, 44, 4.6);
  blade(-3, -28, -0.04, 48, 5.4);
  // an axe and a spear
  bar(P, [[9, -26], [17, -88]], 4.4, { C: [...OAK, INK], n: 2, lw: 1.8 });
  const ax = P.add(smooth([[13, -84], [26, -94], [33, -82], [31, -68], [15, -72]], 5), lin(12, 0, 34, 0, [[0, STEEL[3]], [0.6, STEEL[1]], [1, STEEL[0]]]), true, { lw: 1.9 }); P.stroke([[27, -91], [31, -81], [29, -70]], '#ffffff', 2, { clip: ax });
  bar(P, [[20, -18], [34, -62]], 3.6, { C: [...OAK, INK], n: 2, lw: 1.6 });
  const o = [[-31, 4], [-35, -10], [-27, -28], [-8, -35], [12, -34], [28, -26], [35, -10], [31, 4]];
  const b = P.add(smooth(o, 6), rad(-10, -24, 52, [[0, RED[0]], [0.3, RED[1]], [0.75, RED[2]], [1, RED[3]]]), true, { lw: 2.4 });
  for (const x of [-22, -8, 8, 22]) P.stroke(cr([[x * 0.3, -36], [x * 1.06, -18], [x * 1.1, 6]], false, 6), rgba(RED[3], 0.6), 1.8, { clip: b });
  P.stroke([[-40, -3], [40, -3]], BRASS[2], 7, { clip: b }); P.stroke([[-40, -5], [40, -5]], BRASS[0], 1.6, { clip: b });
  for (const [x, y] of [[-24, -17], [24, -15], [2, -19]]) { P.add(ell(x, y, 2.6, 2.6), [CREAM[0], '#8ad0e8', BRASS[1]][Math.abs(x) % 3], true, { lw: 1.2 }); }
}, O);
// The old round shield on its drum: three stubby swords for legs. The hide is drawn live (it shivers).
export const shield = (w, h) => piece(`hi:shield:${w}:${h}`, [-w / 2 - 12, -h - 6, w / 2 + 12, 8], (P) => {
  for (const x of [-w * 0.3, 0, w * 0.3]) { bar(P, [[x, 5], [x * 1.12, -h + 14]], 7, { C: [...OAK, INK], n: 2, lw: 2 }); P.add(ell(x, 1, 6, 4.4), BRASS[2], true, { lw: 1.6 }); }
  bar(P, [[-w * 0.3, -9], [w * 0.3, -9]], 4, { C: [...OAK, INK], n: 2, lw: 1.6 });
  const o = rounded([[-w / 2 - 3, -h + 2], [w / 2 + 3, -h + 2], [w / 2 - 4, -h + 16], [w * 0.3, -h + 25], [-w * 0.3, -h + 25], [-w / 2 + 4, -h + 16]], 6);
  const b = P.add(poly(o), lin(0, -h, 0, -h + 25, [[0, RED[1]], [0.5, RED[2]], [1, RED[3]]]), true, { lw: 2.4 });
  for (const x of [-0.36, -0.12, 0.12, 0.36]) P.detail(poly([[x * w - 5, -h + 27], [x * w + 5, -h + 27], [x * w * 1.1 + 4, -h + 8], [x * w * 1.1 - 4, -h + 8]]), rgba(CREAM[1], 0.9), { clip: b });
  P.stroke([[-w / 2 - 3, -h + 6], [w / 2 + 3, -h + 6]], INK, 10, { clip: b }); P.stroke([[-w / 2 - 3, -h + 5.4], [w / 2 + 3, -h + 5.4]], BRASS[2], 7, { clip: b }); P.stroke([[-w / 2 - 3, -h + 3.6], [w / 2 + 3, -h + 3.6]], BRASS[0], 2, { clip: b });
  for (let k = 0; k < 7; k++) rivet(P, (k / 6 - 0.5) * (w - 8), -h + 6, 2, IRON, b);
}, O);

// ---------- the Arena ----------
// The ring under the hot bar: posts of nails and a chain, behind the fighters. `w` from post to post.
export const ring = (w) => piece(`hi:ring:${w}`, [-w / 2 - 14, -44, w / 2 + 14, 6], (P) => {
  for (const y of [-24]) for (const s of [-1, 1]) chain(P, [[s * (w / 2), y - 4], [s * w * 0.25, y + 10], [0, y - 2]], 6, { C: STEEL, lw: 1.6 });
  for (const x of [-w / 2, 0, w / 2]) { bar(P, [[x, 5], [x, -32]], 7, { n: 2, lw: 2 }); P.add(ell(x, -34, 9, 4.4), iron(x - 9, x + 9), true, { lw: 2 }); P.detail(ell(x - 2, -35.4, 4, 1.4), rgba(IRON[0], 0.9)); }
}, O);
export const brazier = () => piece('hi:brazier', [-30, -62, 30, 8], (P) => {
  bar(P, [[0, 6], [0, -34]], 10, { n: 2, lw: 2.2, widths: (u) => 7 + 6 * u });
  for (const s of [-1, 1]) bar(P, [[0, -18], [s * 10, -8], [s * 14, 5]], 5, { n: 6, lw: 1.8 });
  coals(P, -18, 18, -46, 8, { seed: 5 });
  const o = rounded([[-25, -46], [25, -46], [18, -32], [-18, -32]], 5);
  const b = P.add(poly(o), iron(-25, 25), true, { lw: 2.4 }); cast(P, b, o, { w: 2, warm: 0.9 });
  for (const x of [-14, 0, 14]) P.detail(ell(x, -39, 2.6, 3.4), HOT[3], { clip: b });
}, O);

// ---------- Hearth Square ----------
export const HEARTH = { rim: -40, w: 92 };
export const hearth = () => piece('hi:hearth', [-66, -74, 100, 10], (P) => {
  // her ladle: the bowl on three feet, the handle leaning away behind
  bar(P, [[34, -34], [58, -46], [86, -64]], 9, { n: 6, lw: 2.4, C: BRASS });
  for (const x of [-34, 0, 34]) { const f = P.add(smooth([[x - 8, 6], [x - 6, -8], [x + 6, -8], [x + 8, 6]]), IRON[3], true, { lw: 2 }); P.stroke([[x - 4, 3], [x - 3, -6]], rgba(IRON[0], 0.6), 1.6, { clip: f }); }
  coals(P, -42, 42, -38, 13, { seed: 2 });
  const o = [[-54, -40], [54, -40], [48, -18], [26, -4], [-26, -4], [-48, -18]];
  const r = rounded(o, 9);
  const b = P.add(poly(r), iron(-54, 56, -30, -8), true, { lw: 2.8 });
  cast(P, b, r, { w: 3, warm: 0.8, dents: 5, seed: 8, box: [-40, -28, 40, -10] });
  P.stroke([[-58, -37], [58, -37]], BRASS[2], 8, { clip: b }); P.stroke([[-58, -39.4], [58, -39.4]], BRASS[0], 2.4, { clip: b }); P.stroke([[-58, -32.4], [58, -32.4]], INK, 1.6, { clip: b });
}, O);
export const BOARD = { notes: [[-22, -76, -0.06, 0], [2, -78, 0.05, 1], [23, -74, -0.04, 2], [-12, -46, 0.07, 3], [14, -46, -0.06, 4]] };
// the party board: her belt buckle, its tongue the post
export const board = () => piece('hi:board', [-80, -130, 80, 8], (P) => {
  for (const s of [-1, 1]) bar(P, [[s * 28, 5], [s * 28, -30]], 9, { n: 2, lw: 2.2 });
  const o = rounded([[-44, -98], [44, -98], [44, -22], [-44, -22]], 13);
  const b = P.add(poly(o), lin(-44, -98, 44, -22, [[0, BRASS[0]], [0.3, BRASS[1]], [0.7, BRASS[2]], [1, BRASS[3]]]), true, { lw: 2.8 });
  cast(P, b, o, { C: BRASS, w: 3, warm: 0.2 });
  const i = P.add(soft(-35, -90, 70, 60, 7), lin(0, -90, 0, -30, [[0, HIDE[3]], [0.3, HIDE[2]], [1, HIDE[2]]]), true, { lw: 2 });
  for (let k = 0; k < 14; k++) P.detail(ell(-32 + 64 * hash(k + 2), -86 + 52 * hash(k + 9), 1.6, 1.2), rgba(HIDE[4], 0.4), { clip: i });
  P.stroke([[-32, -87], [32, -87], [32, -33], [-32, -33], [-32, -87]], rgba(HIDE[0], 0.6), 1.2, { clip: i, dash: [4, 3] });
  nameplate(P, 'PARTY BOARD', 0, -107, 12.5, { pad: 6, seed: 4 });
}, O);
export const note = (k) => piece(`hi:note:${k}`, [-12, -3, 12, 26], (P) => {
  const c = ['#fffaf0', '#ffe6b0', '#ffd8d0', '#e0f0e8', '#f0e4ff'][k];
  const b = P.add(poly([[-9, 0], [9, -0.6], [9.6, 21], [4, 22], [-8.6, 21]]), c, true, { lw: 1.5 });
  for (let i = 0; i < 4; i++) P.stroke([[-6, 8 + i * 3.4], [i === 3 ? 1 : 6, 8 + i * 3.4]], rgba(INK, 0.45), 1.1, { clip: b });
  if (k % 2) P.stroke([[-4, 4], [0, 2.4], [4, 4.4]], RED[2], 1.6, { clip: b });
  P.add(ell(0, 1.4, 2.2, 2.2), RED[1], true, { lw: 1 });
}, O);

// ---------- the houses ----------
export const THIMBLE = { pipe: [34, -126], win: [[-30, -50], [32, -50]] };
export const thimble = () => piece('hi:thimble', [-66, -134, 66, 8], (P) => {
  bar(P, [[30, -88], [34, -108], [34, -122]], 11, { n: 4, lw: 2.2 }); plate(P, [[25, -130], [43, -130], [41, -122], [27, -122]], { r: 3, C: BRASS, w: 1.6, lw: 2 });
  const o = cr([[-54, -8], [-50, -50], [-44, -84], [-28, -106], [0, -113], [28, -106], [44, -84], [50, -50], [54, -8]], false, 8);
  const b = P.add(poly(o), lin(-54, 0, 56, 0, [[0, BRASS[2]], [0.2, BRASS[0]], [0.42, BRASS[1]], [0.75, BRASS[2]], [1, BRASS[3]]]), true, { lw: 2.8 });
  for (let r = 0; r < 7; r++) for (let k = -4; k <= 4; k++) {
    const y = -100 + r * 11;
    const x = (k + (r % 2) * 0.5) * 12.4 * Math.min(1, 0.68 + r * 0.07);
    if (Math.abs(x) > 46) continue;
    P.detail(ell(x, y, 3.4, 3.2), rgba(BRASS[3], 0.75), { clip: b }); P.stroke([[x - 2, y + 2.8], [x + 2.4, y + 2.4]], rgba(BRASS[0], 0.9), 1.2, { clip: b });
  }
  P.stroke(cr([[-58, -26], [0, -20], [58, -26]], false, 6), rgba(BRASS[3], 0.8), 2, { clip: b });
  plate(P, [[-58, -14], [58, -14], [59, 5], [-59, 5]], { r: 7, C: BRASS, w: 2.4, lw: 2.6 });
  const f = P.add(arch(-22, 22, -71), OAK[3], true, { lw: 2.2 }); P.stroke([[-19, 0], [-19, -50]], OAK[1], 1.6, { clip: f });
  const d = P.add(arch(-17, 17, -66), lin(-17, 0, 17, 0, [[0, '#7cc8c4'], [0.6, '#3c94a0'], [1, '#246480']]), true, { lw: 1.8 });
  for (const x of [-6, 6]) P.stroke([[x, 0], [x, -66]], rgba('#1c4a68', 0.7), 1.4, { clip: d });
  P.add(ell(10, -28, 2.6, 2.6), BRASS[1], true, { lw: 1.2 });
  // a pin with its head up for a knocker's bell, and windows where two dimples wore through
  for (const [x, y] of THIMBLE.win) { P.add(ell(x, y, 10, 10), OAK[2], true, { lw: 2 }); P.add(ell(x, y, 7.4, 7.4), '#fff0b8', true, { lw: 1.6 }); P.stroke([[x - 7, y], [x + 7, y]], INK, 1.3); P.stroke([[x, y - 7], [x, y + 7]], INK, 1.3); }
}, O);
export const TANKARD = { rim: -118, win: [30, -62] };
export const tankard = () => piece('hi:tankard', [-66, -132, 88, 8], (P) => {
  bar(P, [[44, -98], [60, -99], [72, -90], [76, -74], [73, -54], [62, -39], [46, -34]], 12, { C: STEEL, n: 10, lw: 2.6 });
  const o = rounded([[-46, -118], [46, -118], [52, -8], [-52, -8]], 4);
  const b = P.add(poly(o), iron(-52, 56, 0, 0, STEEL), true, { lw: 2.8 });
  cast(P, b, o, { C: STEEL, w: 3, warm: 0.5, dents: 5, seed: 3, box: [-36, -100, 40, -86] });
  // a hunting frieze: her hammer, over and over
  P.stroke([[-60, -101], [60, -101]], INK, 22, { clip: b }); P.stroke([[-60, -101], [60, -101]], RED[2], 18, { clip: b });
  for (let x = -40; x <= 44; x += 20) { P.stroke([[x, -95], [x, -105]], BRASS[1], 2.4, { clip: b }); P.stroke([[x - 5, -106], [x + 5, -106]], BRASS[1], 5, { clip: b }); }
  plate(P, [[-56, -15], [56, -15], [58, 5], [-58, 5]], { r: 6, C: BRASS, w: 2.4, lw: 2.6 });
  plate(P, [[-50, -122], [50, -122], [50, -112], [-50, -112]], { r: 4, C: BRASS, w: 1.8, lw: 2.2 });
  const f = P.add(arch(-24, 20, -76), OAK[3], true, { lw: 2.2 }); P.stroke([[-21, 0], [-21, -54]], OAK[1], 1.6, { clip: f });
  const d = P.add(arch(-19, 15, -71), lin(-19, 0, 15, 0, [[0, LEAF[1]], [0.5, LEAF[2]], [1, LEAF[3]]]), true, { lw: 1.8 });
  for (const x of [-8, 4]) P.stroke([[x, 0], [x, -70]], rgba(LEAF[4], 0.6), 1.4, { clip: d });
  P.add(ell(8, -28, 2.6, 2.6), BRASS[1], true, { lw: 1.2 });
  const [x, y] = TANKARD.win;
  P.add(soft(x - 9, y - 11, 18, 22, 5), OAK[2], true, { lw: 2 }); P.add(soft(x - 6, y - 8, 12, 16, 3), '#fff0b8', true, { lw: 1.5 }); P.stroke([[x, y - 8], [x, y + 8]], INK, 1.3); P.stroke([[x - 6, y], [x + 6, y]], INK, 1.3);
}, O);
// its lid, hinged at (0, 0) over the handle
export const lid = () => piece('hi:tanklid', [-108, -30, 10, 8], (P) => {
  const o = cr([[2, 3], [-100, 3], [-96, -5], [-76, -15], [-49, -19], [-22, -15], [-2, -5]], true, 6);
  const b = P.add(poly(o), iron(-100, 6, -20, 0, STEEL), true, { lw: 2.6 });
  P.stroke(cr([[-92, -5], [-70, -13], [-46, -16]], false, 5), '#ffffff', 2.6, { clip: b }); P.stroke([[-104, 0], [4, 0]], STEEL[4], 2, { clip: b });
  P.add(ell(-49, -23, 6, 5), BRASS[1], true, { lw: 1.8 });
}, O);

// ---------- Forge Row ----------
// Tora's Forge: a smithy with its front open. Her hammer came through the left of the roof; nobody could lift it out.
export const SHOP = { fire: [-122, -42], lamp: [118, -72], quench: [74, -30], bar: -78, pegs: [[0, -40], [1, -24], [2, -8], [0, 62], [2, 80], [3, 16], [4, 30], [5, 44]] };
// one thing hanging on the bar, from its peg at (0, 0): a hammer, tongs, a shovel; today's swords, cooling
export const pegged = (k) => piece(`hi:peg:${k}`, [-12, -5, 12, 56], (P) => {
  if (k > 2) { P.add(poly([[-3, 6], [3, 6], [2.4, 42], [0, 47], [-2.4, 42]]), [HOT[2], HOT[4], STEEL[2]][k - 3], true, { lw: 1.6 }); P.stroke([[0, 0], [0, 8]], INK, 4.4); P.stroke([[0, 0], [0, 8]], OAK[1], 2.2); P.stroke([[-7, 8], [7, 8]], INK, 5); P.stroke([[-7, 8], [7, 8]], BRASS[2], 2.8); return; }
  P.stroke([[0, 0], [0, 26]], INK, 4.6); P.stroke([[0, 0], [0, 26]], k === 1 ? IRON[1] : OAK[1], 2.4);
  if (k === 0) P.add(soft(-7, 22, 14, 8, 2), IRON[1], true, { lw: 1.6 });
  else if (k === 1) for (const q of [-4, 5]) { P.stroke([[0, 24], [q, 32], [1, 36]], INK, 4.4); P.stroke([[0, 24], [q, 32], [1, 36]], IRON[1], 2.4); } else P.add(poly([[-4, 24], [4, 24], [5, 38], [0, 42], [-5, 38]]), STEEL[1], true, { lw: 1.5 });
});
export const shop = () => piece('hi:shop', [-206, -196, 132, 8], (P) => {
  // inside: the dark, a warm back wall of brick, her tools on their pegs
  const room = P.add(rect(-178, -110, 280, 112), lin(0, -110, 0, 0, [[0, '#3c2450'], [0.5, '#6e3850'], [1, '#9c4c50']]), false);
  bricks(P, room, [-60, -92, 102, 2], { C: ['#d08a88', '#a8606c', '#8c4c5e', '#6a3850', '#4a2442'], w: 24, h: 11, seed: 5 });
  P.detail(rect(-180, -112, 284, 34), lin(0, -112, 0, -78, [[0, rgba('#2c1840', 0.85)], [1, rgba('#2c1840', 0)]]), { clip: room });
  // the hood and the fire's mouth
  const hood = P.add(poly(rounded([[-156, -112], [-88, -112], [-76, -62], [-168, -62]], 5)), iron(-168, -76, 0, 0), true, { lw: 2.4 });
  for (const x of [-154, -122, -90]) rivet(P, x, -68, 2.6, BRASS, hood);
  const hb = P.add(soft(-168, -38, 92, 44, 4), BRICK[3], true, { lw: 2.4 });
  bricks(P, hb, [-168, -38, -76, 6], { w: 18, h: 10, seed: 2 });
  coals(P, -158, -86, -38, 10, { seed: 7 });
  // tools in a row on a bar
  P.stroke([[-50, -78], [92, -78]], INK, 5); P.stroke([[-50, -78], [92, -78]], OAK[2], 2.6);
  // posts
  for (const x of [-178, -66, 102]) bar(P, [[x, 6], [x, -112]], 12, { C: [...OAK, INK], n: 2, lw: 2.4 });
  // the quench barrel
  const bo = [[58, 4], [54, -14], [58, -32], [90, -32], [94, -14], [90, 4]];
  const bl = P.add(smooth(bo, 5), lin(54, 0, 94, 0, [[0, OAK[1]], [0.5, OAK[2]], [1, OAK[3]]]), true, { lw: 2.2 });
  for (const x of [66, 74, 82]) P.stroke([[x, -32], [x, 4]], rgba(OAK[4], 0.5), 1.2, { clip: bl });
  for (const y of [-24, -4]) { P.stroke([[52, y], [96, y]], INK, 5, { clip: bl }); P.stroke([[52, y], [96, y]], IRON[1], 2.8, { clip: bl }); }
  P.add(ell(74, -32, 16, 4.6), '#4c8cb0', true, { lw: 1.8 }); P.detail(ell(71, -33, 9, 1.8), rgba('#d8f4ff', 0.8));
  // the roof: slate, staved in round the hammer's head, the broken edge standing up round it
  const ridge = [[-204, -106], [-188, -150], [-176, -146], [-168, -160], [-156, -146], [-140, -152], [-118, -142], [-96, -146], [-74, -138], [-52, -144], [-34, -134], [-18, -142], [-8, -166], [2, -160], [10, -176], [104, -176], [126, -106]];
  const r = P.add(poly(ridge), lin(0, -176, 0, -106, [[0, RED[1]], [0.5, RED[2]], [1, RED[3]]]), true, { lw: 2.8 });
  for (let row = 0; row < 5; row++) for (let k = 0; k < 18; k++) {
    const y = -174 + row * 15;
    const x = -212 + k * 20 + (row % 2) * 10;
    const t = P.detail(poly(rounded([[x, y - 2], [x + 19, y - 2], [x + 19, y + 11], [x + 9.5, y + 16], [x, y + 11]], 4)), [mixHex(RED[1], RED[0], 0.2), RED[1], mixHex(RED[1], RED[2], 0.6), RED[2]][Math.floor(hash(row * 9 + k) * 4)], { clip: r });
    P.stroke([[x, y + 11], [x + 9.5, y + 16], [x + 19, y + 11]], rgba(RED[4], 0.75), 1.8, { clip: r }); P.stroke([[x + 2, y], [x + 16, y]], rgba(RED[0], 0.35), 1.6, { clip: [r, t] });
  }
  // cracks running down from where it hit, and props under the beam
  for (const l of [[[-156, -146], [-160, -130], [-150, -118]], [[-52, -144], [-46, -128], [-54, -114]], [[-96, -146], [-100, -134], [-92, -126]]]) { P.stroke(l, INK, 3.4, { clip: r }); P.stroke(l, '#5a2444', 1.4, { clip: r }); }
  const bm = plate(P, [[-206, -110], [128, -110], [128, -98], [-206, -98]], { r: 4, C: [...OAK, INK], fill: lin(0, -110, 0, -98, [[0, OAK[1]], [1, OAK[3]]]), w: 2, warm: 0.6 });
  for (const x of [-196, -120, -66, 20, 110]) rivet(P, x, -104, 2.4, IRON, bm);
  bar(P, [[-178, -70], [-150, -100]], 7, { C: [...OAK, INK], n: 2, lw: 2 }); bar(P, [[102, -70], [78, -100]], 7, { C: [...OAK, INK], n: 2, lw: 2 });
  nameplate(P, "TORA'S FORGE", 0, -124, 18, { pad: 9, seed: 7 });
}, O);
// the crucible rail: `w` long, its posts at `posts` (from its west end), `down` to the street
export const rail = (w, posts, down) => piece(`hi:rail:${w}:${posts.join(',')}:${down}`, [-14, -20, w + 14, down + 6], (P) => {
  for (const x of posts) { bar(P, [[x, down + 5], [x, 4]], 12, { n: 2, lw: 2.4 }); for (const s of [-1, 1]) bar(P, [[x, 34], [x + s * 26, 8]], 6, { n: 2, lw: 2 }); plate(P, [[x - 12, down - 8], [x + 12, down - 8], [x + 14, down + 5], [x - 14, down + 5]], { r: 3, w: 1.8, lw: 2.2 }); }
  const o = rounded([[-6, -6], [w + 6, -6], [w + 6, 7], [-6, 7]], 3);
  const b = P.add(poly(o), lin(0, -6, 0, 7, [[0, IRON[1]], [0.4, IRON[2]], [1, IRON[4]]]), true, { lw: 2.4 });
  P.stroke([[-6, -3.6], [w + 6, -3.6]], IRON[0], 2, { clip: b });
  for (let x = 14; x < w; x += 34) rivet(P, x, 1.6, 2, BRASS, b);
  for (const x of [-4, w + 4]) plate(P, [[x - 6, -12], [x + 6, -12], [x + 6, 12], [x - 6, 12]], { r: 3, C: BRASS, w: 1.6, lw: 2 });
}, O);
// a crucible, lidded with a grate to stand on: top middle at (0, 0), hanging from a wheel `up` over it
export const crucible = (w, up) => piece(`hi:crucible:${w}:${up}`, [-w / 2 - 16, -up - 14, w / 2 + 16, 62], (P) => {
  const a = w / 2;
  bar(P, [[-a - 2, 14], [-a + 6, -up * 0.5], [-8, -up + 22], [0, -up + 16], [8, -up + 22], [a - 6, -up * 0.5], [a + 2, 14]], 6, { n: 8, lw: 2.2 });
  bar(P, [[0, -up + 18], [0, -up + 2]], 5, { n: 2, lw: 1.8 });
  P.add(ell(0, -up - 1, 10, 10), iron(-10, 11), true, { lw: 2.2 }); P.add(ell(0, -up - 1, 3.6, 3.6), BRASS[1], true, { lw: 1.4 });
  const o = rounded([[-a, 0], [a, 0], [a - 3, 22], [a - 15, 46], [a - 25, 55], [-a + 25, 55], [-a + 15, 46], [-a + 3, 22]], 8);
  const b = P.add(poly(o), iron(-a, a + 4, 0, 30), true, { lw: 2.8 });
  P.glow(b, 0, 2, a * 1.2, HOT[3], 0.55);
  cast(P, b, o, { w: 3, warm: 0.9, dents: 3, seed: w, box: [-a + 14, 24, a - 14, 44] });
  // the melt showing through the grate
  P.detail(rect(-a + 4, 4, w - 8, 7), lin(0, 4, 0, 11, [[0, HOT[0]], [1, HOT[2]]]), { clip: b });
  for (let x = -a + 8; x < a - 4; x += 9) P.stroke([[x, 3], [x, 12]], INK, 3.4, { clip: b });
  P.stroke([[-a, 2], [a, 2]], IRON[0], 4, { clip: b }); P.stroke([[-a, 12.4], [a, 12.4]], INK, 2, { clip: b });
  for (const s of [-1, 1]) rivet(P, s * (a - 2), 16, 4.4, BRASS);
}, O);
// the craft bench: her bolt heads for legs, a plank, a vice, a lamp
export const BENCH = { lamp: [-30, -78], drill: [28, -44] };
export const bench = () => piece('hi:bench', [-58, -94, 58, 8], (P) => {
  for (const x of [-32, 32]) { const b = plate(P, [[x - 8, -26], [x + 8, -26], [x + 8, 5], [x - 8, 5]], { r: 2, w: 2, lw: 2.2 }); for (let y = -22; y < 4; y += 6) P.stroke([[x - 9, y + 2], [x + 9, y - 2]], rgba(IRON[5], 0.7), 1.6, { clip: b }); plate(P, [[x - 14, -6], [x + 14, -6], [x + 14, 5], [x - 14, 5]], { r: 3, w: 1.8, lw: 2.2 }); }
  const t = P.add(poly(rounded([[-50, -38], [50, -38], [50, -26], [-50, -26]], 3)), lin(0, -38, 0, -26, [[0, OAK[0]], [0.4, OAK[1]], [1, OAK[2]]]), true, { lw: 2.4 });
  for (const x of [-30, 4, 26]) P.stroke([[x, -33], [x + 16, -32]], rgba(OAK[3], 0.5), 1.2, { clip: t });
  // the lamp on its bent nail, the vice, a half-made ring of keys
  bar(P, [[-40, -38], [-42, -62], [-36, -78], [-26, -80]], 3.6, { n: 6, lw: 1.8 });
  plate(P, [[-36, -82], [-22, -82], [-18, -72], [-40, -72]], { r: 3, C: RED, w: 1.6, lw: 2 });
  plate(P, [[-14, -52], [0, -52], [2, -38], [-16, -38]], { r: 3, w: 1.8, lw: 2 }); plate(P, [[4, -52], [10, -52], [10, -38], [4, -38]], { r: 2, w: 1.4, lw: 1.8 }); P.stroke([[0, -46], [16, -46]], INK, 4); P.stroke([[0, -46], [16, -46]], BRASS[1], 2);
  P.add(poly([[-5, -62], [1, -62], [3, -52], [-7, -52]]), HOT[3], true, { lw: 1.4 });
  for (const [x, c] of [[38, RED[1]], [45, BRASS[1]]]) P.add(soft(x - 3, -48, 6, 10, 2), c, true, { lw: 1.5 });
}, O);
export const drill = () => piece('hi:drill', [-10, -22, 10, 10], (P) => {
  bar(P, [[0, -18], [0, 6]], 3.2, { C: BRASS, n: 2, lw: 1.5 });
  const w = P.add(ell(0, -10, 8, 3.4), IRON[2], true, { lw: 1.6 }); P.stroke([[-6, -11], [2, -12]], IRON[0], 1.4, { clip: w });
}, O);
export const STOVE = { pot: -58, fire: [0, -14] };
export const stove = () => piece('hi:stove', [-38, -64, 38, 8], (P) => {
  // one of her nuts, stood on its edge, its hole the fire
  const o = rounded([[-18, 5], [-30, -27], [-18, -57], [18, -57], [30, -27], [18, 5]], 5);
  const b = P.add(poly(o), iron(-30, 32, -50, 0), true, { lw: 2.8 }); cast(P, b, o, { w: 2.6, warm: 0.9, dents: 3, seed: 6, box: [-20, -50, 20, -44] });
  const h = P.add(ell(0, -25, 16, 16.4), rad(0, -18, 22, [[0, HOT[2]], [0.5, HOT[4]], [1, '#4a1438']]), true, { lw: 2.4 });
  for (let a = 0.5; a < 6; a += 0.7) P.stroke([[Math.cos(a) * 17, -25 + Math.sin(a) * 17], [Math.cos(a + 0.3) * 13.4, -25 + Math.sin(a + 0.3) * 13.4]], rgba(IRON[0], 0.4), 1.4, { clip: h });
  coals(P, -11, 11, -12, 4, { seed: 3, clip: h });
}, O);
export const pot = () => piece('hi:pot', [-28, -30, 28, 8], (P) => {
  const o = rounded([[-20, -22], [20, -22], [19, -4], [12, 3], [-12, 3], [-19, -4]], 6);
  const b = P.add(poly(o), lin(-20, 0, 20, 0, [[0, RED[1]], [0.3, RED[0]], [0.5, RED[1]], [1, RED[3]]]), true, { lw: 2.2 });
  for (const s of [-1, 1]) P.stroke(cr([[s * 18, -17], [s * 25, -16], [s * 24, -9], [s * 18, -9]], false, 5), INK, 4.6);
  for (const s of [-1, 1]) P.stroke(cr([[s * 18, -17], [s * 25, -16], [s * 24, -9], [s * 18, -9]], false, 5), BRASS[1], 2);
  P.stroke([[-22, -18], [22, -18]], CREAM[1], 3, { clip: b });
}, O);
export const potlid = () => piece('hi:potlid', [-26, -16, 26, 4], (P) => {
  const b = P.add(smooth([[-21, 1], [-16, -6], [0, -9], [16, -6], [21, 1]], 5), lin(0, -9, 0, 2, [[0, RED[0]], [0.4, RED[1]], [1, RED[2]]]), true, { lw: 2 });
  P.stroke([[-14, -5], [0, -7.4]], '#ffffff', 1.5, { clip: b }); P.add(ell(0, -11, 3.4, 3), BRASS[1], true, { lw: 1.4 });
}, O);
// the capsule machine: the god of the forge's, black glass and gold
export const GACHA = { globe: -72, r: 21 };
export const gacha = () => piece('hi:gacha', [-38, -112, 38, 8], (P) => {
  const glass = ['#b8a8e0', '#6a5a92', '#43355e', '#2a2040', '#191230'];
  plate(P, [[-28, -8], [28, -8], [30, 5], [-30, 5]], { r: 3, C: BRASS, w: 2, lw: 2.4 });
  const o = rounded([[-21, -50], [21, -50], [25, -8], [-25, -8]], 4);
  const b = P.add(poly(o), lin(-25, 0, 25, 0, [[0, glass[1]], [0.2, glass[0]], [0.36, glass[2]], [1, glass[4]]]), true, { lw: 2.4 });
  for (const l of [[[-18, -44], [-10, -34], [-15, -22], [-6, -10]], [[18, -44], [12, -30], [19, -18]]]) { P.stroke(l, HOT[4], 3, { clip: b }); P.stroke(l, HOT[1], 1.2, { clip: b }); }
  P.add(soft(-9, -24, 18, 13, 4), '#140e26', true, { lw: 2, lc: BRASS[2] });
  P.add(ell(0, -36, 7.4, 7.4), BRASS[1], true, { lw: 1.8 }); P.stroke([[-5, -39], [5, -33]], BRASS[3], 2.6);
  plate(P, [[-24, -56], [24, -56], [22, -48], [-22, -48]], { r: 3, C: BRASS, w: 1.6, lw: 2.2 });
  // behind the globe: its cage and its crown
  P.add(ell(0, -72, 24, 23), '#3a2c58', true, { lw: 2.4 });
  for (const [x, h] of [[-14, 10], [0, 16], [14, 10]]) P.add(poly(rounded([[x - 6, -90], [x, -92 - h], [x + 6, -90]], 2)), BRASS[1], true, { lw: 1.8 });
  plate(P, [[-20, -95], [20, -95], [18, -88], [-18, -88]], { r: 3, C: BRASS, w: 1.6, lw: 2 });
}, O);

// ---------- small things ----------
export const ladder = (h, kind = 'iron') => piece(`hi:ladder:${h}:${kind}`, [-18, -12, 18, h + 8], (P) => {
  const C = kind === 'chain' ? STEEL : IRON;
  if (kind === 'studs') { for (let y = 50; y < h - 4; y += 13) { bar(P, [[-12, y], [12, y]], 4.6, { C: BRASS, n: 2, lw: 1.7 }); } return; }
  if (kind === 'chain') for (const s of [-1, 1]) chain(P, [[s * 11, -4], [s * 11, h + 2]], 5, { C, lw: 1.5 });
  else for (const s of [-1, 1]) bar(P, [[s * 11, -7], [s * 11, h + 5]], 5, { C, n: 2, lw: 2 });
  for (let y = 8; y < h - 3; y += 14) bar(P, [[-11, y], [11, y]], 4.4, { C: kind === 'chain' ? [...OAK, INK] : C, n: 2, lw: 1.7 });
  if (kind !== 'chain') for (const s of [-1, 1]) P.add(ell(s * 11, -7, 4, 4), BRASS[1], true, { lw: 1.6 });
}, O);
export const lantern = () => piece('hi:lantern', [-12, -8, 12, 26], (P) => {
  P.stroke([[-4, 2], [0, -4], [4, 2]], INK, 3.4); P.stroke([[-4, 2], [0, -4], [4, 2]], IRON[1], 1.4);
  plate(P, [[-7, 1], [7, 1], [8, 6], [-8, 6]], { r: 2, w: 1.2, lw: 1.8 });
  const b = P.add(soft(-6.6, 6, 13.2, 13, 3), lin(0, 6, 0, 19, [[0, '#ffd870'], [0.6, '#fff4c0'], [1, '#ffb050']]), true, { lw: 1.8 });
  for (const x of [-2.4, 2.4]) P.stroke([[x, 6], [x, 19]], INK, 1.5, { clip: b });
  plate(P, [[-7, 18], [7, 18], [6, 23], [-6, 23]], { r: 2, w: 1.2, lw: 1.8 });
}, O);
export const bracket = (s) => piece(`hi:bracket:${s}`, [-24, -12, 24, 12], (P) => { bar(P, [[-s * 18, 4], [-s * 8, -5], [0, 0]], 4, { n: 6, lw: 1.8 }); }, O);
// The fork that holds her hammer's handle up, `h` tall.
export const fork = (h) => piece(`hi:fork:${h}`, [-26, -20, 26, h + 6], (P) => {
  bar(P, [[0, h + 5], [0, 26]], 13, { C: [...OAK, INK], n: 2, lw: 2.6 });
  for (const s of [-1, 1]) bar(P, [[0, 34], [s * 12, 14], [s * 16, -10]], 9, { C: [...OAK, INK], n: 8, lw: 2.4 });
  for (const y of [40, 48, 56]) { P.stroke([[-9, y + 2], [9, y - 2]], INK, 7); P.stroke([[-8, y + 2], [8, y - 2]], HIDE[1], 4.4); }
}, O);
// Things lying about: kind 0 a heap of horseshoes, 1 coal sacks, 2 one of her nails bent into a bench, 3 a tub of daisies, 4 a bundle of bar
export const bits = (k) => piece(`hi:bits:${k}`, [-40, -50, 40, 8], (P) => {
  if (k === 0) for (const [x, y, a] of [[-15, -12, 0.12], [15, -12, -0.14], [0, -25, 0.5]]) { const l = [[-9, 13], [-12, 2], [-9, -9], [0, -13], [9, -9], [12, 2], [9, 13]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]); const b = P.add(poly(ribbon(l, () => 7, { n: 8, caps: false })), iron(x - 14, x + 14, 0, 0, STEEL), true, { lw: 2.2 }); const c = cr(l, false, 8); for (const u of [0.16, 0.32, 0.68, 0.84]) { const q = c[Math.round(u * (c.length - 1))]; P.detail(ell(q[0], q[1], 1.5, 1.5), INK, { clip: b }); } }
  if (k === 1) for (const [x, s, c] of [[-14, 1, HIDE], [13, 0.86, OAK]]) { coals(P, x - 8 * s, x + 8 * s, -28 * s, 7 * s, { seed: x + 20 }); const o = [[x - 14 * s, 5], [x - 16 * s, -10 * s], [x - 10 * s, -28 * s], [x + 10 * s, -28 * s], [x + 16 * s, -10 * s], [x + 14 * s, 5]]; const b = P.add(smooth(o, 5), lin(x - 14, 0, x + 14, 0, [[0, c[1]], [1, c[2]]]), true, { lw: 2.2 }); P.stroke([[x - 12 * s, -24 * s], [x + 12 * s, -24 * s]], c[0], 2, { clip: b }); P.stroke([[x - 4, -18 * s], [x - 6, -2]], rgba(c[3], 0.5), 1.8, { clip: b }); }
  if (k === 2) { bar(P, [[-28, 5], [-28, -12], [-22, -18], [0, -18], [22, -18], [28, -12], [28, 5]], 9, { n: 6, lw: 2.4 }); P.add(ell(-28, 1, 9, 4), IRON[1], true, { lw: 1.8 }); }
  if (k === 3) { for (const [x, y, r] of [[-12, -30, 6.4], [0, -38, 7], [12, -29, 6.2], [-4, -25, 5.6], [18, -20, 5]]) { P.stroke([[x * 0.5, -10], [x, y]], LEAF[3], 2.2); daisy(P, x, y, r, { seed: x + 30 }); } const b = plate(P, [[-19, -17], [19, -17], [15, 5], [-15, 5]], { r: 3, C: RED, w: 2, lw: 2.2 }); P.stroke([[-18, -10], [18, -10]], CREAM[1], 2.4, { clip: b }); }
  if (k === 4) { for (const [x, y] of [[-8, -4], [0, -5], [8, -4], [-4, -11], [4, -11]]) bar(P, [[x - 22, y + 2], [x + 22, y]], 6, { n: 2, lw: 1.8, hotEnd: x === 8 ? 0.3 : 0 }); for (const x of [-10, 12]) { P.stroke([[x, 2], [x + 1, -15]], INK, 5); P.stroke([[x, 2], [x + 1, -15]], HIDE[1], 2.8); } }
}, O);
// the washing Rowan hangs under the file: 0 a shirt as big as a sail, 1 a sock, 2 another
export const washing = (k) => piece(`hi:washing:${k}`, [-30, -5, 30, 58], (P) => {
  if (k === 0) { const b = P.add(poly(rounded([[-11, 0], [11, 0], [27, 14], [20, 25], [14, 19], [15, 50], [-15, 50], [-14, 19], [-20, 25], [-27, 14]], 4)), lin(-20, 0, 20, 0, [[0, '#dff0ff'], [0.5, '#a8cdf0'], [1, '#7fa2d4']]), true, { lw: 2 }); P.stroke([[-5, 1], [0, 8], [5, 1]], '#5878b0', 1.6, { clip: b }); for (const y of [16, 26, 36]) P.detail(ell(0, y, 1.5, 1.5), '#ffffff', { clip: b }); daisy(P, 7, 24, 4.4, { clip: b }); } else { const b = P.add(poly(rounded([[-5, 0], [5, 0], [5, 17], [13, 23], [10, 29], [-2, 27], [-5, 20]], 3)), k === 1 ? RED[1] : CREAM[1], true, { lw: 1.8 }); P.stroke([[-6, 5], [6, 5]], k === 1 ? CREAM[1] : RED[1], 3, { clip: b }); }
  for (const x of k ? [0] : [-9, 9]) P.add(soft(x - 1.6, -4, 3.2, 8, 1), OAK[1], true, { lw: 1.1 });
}, O);
export const hearthguard = () => piece('hi:hearthguard', [-22, -22, 22, 26], (P) => {
  const o = cr([[-16, -15], [0, -19], [16, -15], [16, 2], [9, 15], [0, 22], [-9, 15], [-16, 2]], true, 5);
  const b = P.add(poly(o), BRASS[2], true, { lw: 2.2 }); P.stroke(o.slice(24).concat(o.slice(0, 12)), BRASS[0], 2, { clip: b });
  const i = P.add(poly(o.map(([x, y]) => [x * 0.72, y * 0.74 + 0.4])), lin(-11, -14, 11, 14, [[0, RED[1]], [1, RED[3]]]), true, { lw: 1.5 });
  P.detail(smooth([[0, -11], [5, -4], [8, 3], [5, 10], [0, 12], [-5, 10], [-8, 3], [-4, -2], [-3, -6]]), HOT[2], { clip: i }); P.detail(smooth([[0, 0], [3, 5], [0, 10], [-3, 5]]), HOT[0], { clip: i });
}, O);
// looking through a gate: 0 the canyon's striped rock in the sun, 1 the ridge under its moon. 92 wide, 140 high, foot at 0.
export const through = (k) => piece(`hi:through:${k}:back`, [-60, -160, 60, 6], (P) => {
  const b = P.add(rect(-58, -158, 116, 162), k ? lin(0, -158, 0, 0, [[0, '#4a4a98'], [0.5, '#8c84cc'], [1, '#d8c8f0']]) : lin(0, -158, 0, 0, [[0, '#ffdcc0'], [0.6, '#fff0da'], [1, '#ffe2c0']]), false);
  if (k) { P.detail(ell(8, -112, 15, 15), '#fffbe4', { clip: b }); P.glow(b, 8, -112, 44, '#fff6d8', 0.6); for (const [y, c] of [[-60, '#6e68b4'], [-36, '#4c4890'], [-14, '#343070']]) P.detail(smooth([[-70, 20], [-60, y + 8], [-30, y - 12], [-4, y + 6], [22, y - 16], [48, y + 4], [70, 20]]), c, { clip: b }); } else { for (const [x, w, h, c] of [[-26, 30, 88, '#f0a88c'], [28, 24, 66, '#e8907c'], [4, 18, 44, '#d47468']]) { const m = P.detail(poly(rounded([[x - w / 2, 4], [x - w * 0.34, -h], [x + w * 0.3, -h], [x + w / 2, 4]], 5)), c, { clip: b }); for (let y = -h + 8; y < 0; y += 11) P.stroke([[x - w, y], [x + w, y - 3]], rgba('#fff0da', 0.6), 3, { clip: m }); } P.detail(rect(-60, -9, 120, 14), '#ffe6bc', { clip: b }); }
}, { out: INK, lw: 1 });
export { pole, forged };
