// The Lamia Trainee's body (2026-12-08): the yard's newest hand, painted with the bosses' kit in her design units (the
// ground at y 0, her middle at x 0, y up negative; the serpent base's units are these times K, about its middle 150,
// 214; her rig is drawn at 0.8 of that, she's the clan's smallest). She wears a rookie's pink happi printed with soap
// bubbles (she does the laundry), a white half-apron with a crib note in its pocket, a mint obi with a clothespin clipped
// on and a bow she tied lopsided, a beginner's leaf pinned on her chest with a paper "new!" tag; her lime tail is
// spotted like a hatchling's, with a plaster near the tip where she keeps tripping; and she's never without a stack of
// fresh towels.
//
// Parts are pieces (kit.js), each drawn on its bone by the painter (index.js); the tail is built live along the
// rig's tail bones every frame (tailItems).
import { lerp, clamp, cr, poly, smooth, ell, ribbon, swell, rgba, mixHex, lin, rad, piece, Painter } from '../bossart/kit.js';

// design units to the base's: x 150 + K x, y 214 + K y
export const K = 0.6875;
// her joints at rest, in design units (the serpent base's, measured)
// (the arms are her own fit, not the base's (2026-12-08, the player: the base's wide low shoulders "look like a
// blob, edit it to fit"): each arm moved in and up by ARM_SHIFT, so it hangs from the end of a sloped shoulder)
export const ARM_SHIFT = { N: [-2.4, -3], F: [2.4, -3] };
export const JD = {
  shF: [-17.4, -180.5], elF: [-20.6, -153.4], wrF: [-21.2, -127.2],
  shN: [17.4, -180.5], elN: [20.6, -153.4], wrN: [21.2, -127.2],
  hip: [0, -128], navel: [0, -139.3], ribs: [0, -153.6], stern: [0, -179.5], neck: [1.5, -187.6],
  serp0: [-32, -18.9], serp1: [-90.2, -14.5], serp2: [-145.5, -8.7],
};
// her head's place on her body: its middle, and how big the face units are in design units
export const HEAD_AT = [0, -225];
export const HEAD_S = 1.15;

export const C = {
  tail: '#9ccc5a', tailD: '#6fa03a', tailL: '#d8f2a6', tailInk: '#4e7a28',
  belly: '#fdf3d4', bellyD: '#eedba6', bellyInk: '#bfa266',
  skin: '#ffe6d6', skinL: '#fff6ee', skinD: '#f7c9b6', skinDD: '#eaac9c', skinInk: '#cc9086',
  coat: '#e58aa6', coatD: '#c4607e', coatDD: '#a84a68', coatL: '#f6b4c8', coatInk: '#9a4462',
  obi: '#8fd8b4', obiL: '#c8f2de', obiD: '#5fb48c', obiInk: '#3a8a66', cord: '#6cb4e4',
  collar: '#fffaf4', collarD: '#ecdcd6',
  apron: '#fffdf8', apronD: '#ead9cf', apronInk: '#c69a98',
  // (her towels, each its own colour, a stripe near each end)
  towels: [['#ffffff', '#e8e2dc', '#8fc8e8'], ['#ffd6e2', '#f0afc4', '#ffffff'], ['#fff0b8', '#ecd47a', '#e58aa6'], ['#d4f4e4', '#a8dcc4', '#ffffff']],
  towelInk: '#b08a8e',
};
// (soft white light on her coat, and its dark inside)
const GLOW = '#ffd2de';
export const INSIDE = '#4a1830';

// ---------- the coat ----------
// Her coat's own print: soap bubbles in rows (the yard's laundry is hers), each a ring with a curl of shine, their
// sizes stepping so the rows never look stamped. `motif` adds one at x, y (r its cell).
function motif(p, x, y, r) {
  const b = r * (0.42 + 0.2 * Math.abs(Math.sin(x * 1.7 + y * 2.3)));
  p.moveTo(x + b, y);
  p.arc(x, y, b, 0, Math.PI * 2);
  p.moveTo(x + Math.cos(Math.PI * 1.1) * b * 0.6, y + Math.sin(Math.PI * 1.1) * b * 0.6);
  p.arc(x, y, b * 0.6, Math.PI * 1.1, Math.PI * 1.45);
}
// (her print in white, clipped to a shape)
function waves(P, clip, x0, x1, y0, y1, a = 0.5, r = 4.2, M = null) {
  let p = new Path2D();
  let row = 0;
  for (let y = y0; y < y1; y += r * 1.3, row++) {
    for (let x = x0 + (row % 2 ? r : 0); x < x1; x += r * 2) motif(p, x, y, r);
  }
  if (M) {
    const q = new Path2D();
    q.addPath(p, M);
    p = q;
  }
  P.items.push({ path: p, line: false, strokeOnly: rgba('#ffffff', a), slw: 0.75, clip });
}
// The coat body's outline (on her chest bone): the painter also uses it to leave the near sleeve's outline off
// where the sleeve lies on the coat, so the sleeve grows out of the coat at the shoulder with no line.
// (2026-12-08, the player: the old wide round top "looks like a blob": now her shoulders slope down from the
// collar to where the sleeves hang, and the body under the arms is slimmer; the sleeves make her width)
// (its shoulder corners sit a little inside: the live shoulder caps (capItems) cover them, skinned to the arms)
export const coatBody = () => smooth([[-12, -188.2], [-5.6, -190], [5.6, -190], [12, -188.2], [16.4, -185.6], [19.8, -180.4], [21.8, -170], [21.6, -158], [22.6, -146], [24.6, -128], [0, -126.6], [-24.6, -128], [-22.6, -146], [-21.6, -158], [-21.8, -170], [-19.8, -180.4], [-16.4, -185.6]], 3);
// The coat's print over just the points `pts` (where they're drawn now; `M` the coat's frame now), on the coat's own
// grid (whole steps out from its corner, -30, -184), so a live piece of it runs on from the coat with no seam
function coatWaves(P, clip, pts, M, a = 0.42) {
  const inv = M.inverse();
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  for (const [x, y] of pts) {
    const q = inv.transformPoint(new DOMPoint(x, y));
    x0 = Math.min(x0, q.x);
    y0 = Math.min(y0, q.y);
    x1 = Math.max(x1, q.x);
    y1 = Math.max(y1, q.y);
  }
  const R = 4.2;
  const gx = -30 + 2 * R * (Math.floor((x0 + 30) / (2 * R)) - 1);
  const gy = -184 + 2 * 1.3 * R * (Math.floor((y0 + 184) / (2 * 1.3 * R)) - 1);
  waves(P, clip, gx, x1 + 2 * R, gy, y1 + 1.3 * R * 2, a, R, M);
}
// The coat's cloth: its colour, wave print, the shade down her far side, the light on her near shoulder; `mp` and `M`
// map the coat's own frame to where it's drawn (for the live shoulder caps, so their cloth lines up with the coat's).
function coatFabric(P, shape, mp = (p) => p, M = null, pts = null) {
  const a = mp([-20, -190]);
  const b = mp([22, -130]);
  P.add(shape, lin(a[0], a[1], b[0], b[1], [[0, C.coatL], [0.35, C.coat], [1, C.coatD]]));
  if (M && pts) coatWaves(P, shape, pts, M);
  else waves(P, shape, -30, 30, -184, -124, 0.42, 4.2, M);
  P.band(shape, [[-20, -182], [-21.4, -160], [-23, -130]].map(mp), swell(6, 1), rgba(C.coatDD, 0.45), { blur: 1.4 });
  const g = mp([13, -181]);
  P.glow(shape, g[0], g[1], 11, GLOW, 0.35);
}
// The shoulder caps (2026-12-08, the player: "can't the whole arm be rigged to the shoulder/torso/body so it never
// disconnects"): the coat's shoulder, from near the collar round the corner and down to under the arm, built live
// from points each skinned between her chest and her upper arm (the painter blends them by weight), so the shoulder
// stretches with the arm; the sleeve shares its points, so coat, shoulder and sleeve can never come apart. `pts` are
// where those points are now, `M` her chest's frame now (the cloth is painted in it).
export function capItems(pts, M) {
  const P = new Painter({ out: C.coatInk, lw: 1.6 });
  const mp = ([x, y]) => {
    const q = M.transformPoint(new DOMPoint(x, y));
    return [q.x, q.y];
  };
  // (its outer edge, collar round the shoulder to under the arm, a smooth curve that never bulges past its ends; the
  // inner edge, under the coat, straight)
  const cap = poly([...cr(pts.slice(0, 5), false, 4), ...pts.slice(5)]);
  coatFabric(P, cap, mp, M, pts);
  P.path = cap;
  return P;
}
// The coat's body (on her chest bone): the back collar behind her neck, the front's two collar bands crossing
// left over right down to the obi, the waves, shading.
export function coatPiece() {
  return piece('lamT:coat', [-30, -194, 30, -124], (P) => {
    const body = coatBody();
    coatFabric(P, body);
    // the back collar, behind the neck
    P.detail(smooth([[-9.6, -190.4], [0, -192.4], [9.6, -190.4], [8.6, -184.4], [0, -186.4], [-8.6, -184.4]], 3), lin(0, -192, 0, -184, [[0, C.collar], [1, C.collarD]]), { clip: body, stroke: rgba(C.coatInk, 0.7), slw: 0.6 });
    // the open front: skin in the V, the under-collar (her right side) then the over-collar (her left) across it
    const v = poly([[-7.4, -187], [7.4, -187], [1.6, -168], [0, -166]]);
    P.detail(v, lin(0, -187, 0, -166, [[0, C.skinD], [1, C.skin]]), { clip: body });
    const under = smooth([[3.4, -188.6], [9.6, -188.4], [5.4, -170], [1.8, -158], [-2.4, -160], [1.4, -172]], 3);
    P.detail(under, lin(8, -188, 0, -160, [[0, C.collar], [1, C.collarD]]), { clip: body, stroke: rgba(C.coatInk, 0.75), slw: 0.65 });
    const over = smooth([[-9.6, -188.4], [-3.6, -188.6], [-0.4, -176], [4.4, -160], [9.4, -146], [12.4, -128], [6.4, -127], [2.4, -142], [-3.4, -158], [-7.6, -174]], 3);
    P.detail(over, lin(-8, -188, 8, -128, [[0, C.collar], [1, C.collarD]]), { clip: body, stroke: rgba(C.coatInk, 0.75), slw: 0.65 });
    P.band(over, [[-8, -186], [-4.6, -174], [0.6, -160], [6.6, -146], [9.6, -132]], swell(1.1, 0.1), rgba(C.collarD, 0.9), { blur: 0.3 });
    // a soft fold under each arm, and where the coat gathers at the obi
    for (const s of [-1, 1]) P.band(body, [[s * 16, -168], [s * 13, -152], [s * 15, -136]], swell(0.8, 0.05), rgba(C.coatDD, 0.5), { blur: 0.4 });
    P.band(body, [[-24, -131], [0, -129.4], [24, -131]], swell(2.2, 0.4), rgba(C.coatDD, 0.5), { blur: 0.8 });
  }, { out: C.coatInk, lw: 1.6 });
}
// Her badge (on her chest bone, on the far side where her towels never cover it): a beginner's leaf, the green and
// yellow chevron new hands wear, pinned on a little crooked, and under it a paper tag on a blue thread with "new!" in
// her own careful pink letters (no font: each stroke built by hand, round-ended like a felt pen).
const BADGE = { at: [-13.6, -168], turn: 0.14 };
// (her letters, each stroke a centre line in letter units, baseline y 0, x-height 2.6)
const LETTERS = [
  // n
  [[0, -2.5], [0, 0]],
  [[0, -1.7], [0.6, -2.55], [1.45, -2.4], [1.7, -1.5], [1.7, 0]],
  // e
  [[2.6, -1.3], [4.1, -1.35], [3.95, -2.3], [3.2, -2.65], [2.55, -2.05], [2.5, -0.7], [3.2, 0.02], [4.15, -0.3]],
  // w
  [[4.9, -2.55], [5.45, 0], [6.15, -1.8], [6.85, 0], [7.45, -2.6]],
  // !
  [[8.45, -3.7], [8.35, -1.1]],
  [[8.3, -0.15], [8.32, 0.02]],
];
export function tagPiece() {
  return piece('lamT:tag', [-24, -178, -2, -150], (P) => {
    const [cx, cy] = BADGE.at;
    const c = Math.cos(BADGE.turn);
    const sn = Math.sin(BADGE.turn);
    const T = ([x, y]) => [cx + x * c - y * sn, cy + x * sn + y * c];
    // the paper tag hanging under it on its thread, turned the other way
    const tc = T([0.8, 6.6]);
    const tt = -0.22;
    const Q = ([x, y]) => [tc[0] + x * Math.cos(tt) - y * Math.sin(tt), tc[1] + x * Math.sin(tt) + y * Math.cos(tt)];
    P.detail(poly(ribbon([T([0, 2.6]), T([0.3, 4.2]), Q([-0.4, -2.2])], () => 0.28, { n: 3 })), C.cord);
    const tag = smooth([Q([-4.4, -2.1]), Q([4.4, -2.1]), Q([4.6, 2.1]), Q([-4.6, 2.1])], 1);
    P.add(tag, lin(...Q([0, -2]), ...Q([0, 2.2]), [[0, '#ffffff'], [1, '#f2ebe4']]), true, { lw: 0.7, lc: C.towelInk });
    P.detail(ell(...Q([-3.4, -1.1]), 0.42, 0.42), rgba(C.towelInk, 0.8));
    const L = 0.62;
    const off = [-2.4, 1.05];
    for (const st of LETTERS) {
      const pts = st.map(([x, y]) => Q([off[0] + x * L, off[1] + y * L]));
      P.detail(poly(ribbon(pts.length > 1 ? pts : [pts[0], pts[0]], () => 0.3, { n: 4 })), '#e0608a', { clip: tag });
    }
    // the leaf: a chevron pointing down, yellow on her left, green on her right, a pale rim, a soft shine
    const half = (k) => smooth([T([0, -2.2]), T([k * 3.9, -4.6]), T([k * 4.1, 0.4]), T([0, 4.6])], 1);
    const leaf = smooth([T([-3.9, -4.6]), T([0, -2.2]), T([3.9, -4.6]), T([4.1, 0.4]), T([0, 4.6]), T([-4.1, 0.4])], 1);
    P.add(leaf, '#ffffff', true, { lw: 0.9, lc: '#3a7a3a' });
    P.detail(half(-1), lin(...T([-4, -4]), ...T([0, 4]), [[0, '#ffe680'], [1, '#f2c21e']]), { clip: leaf });
    P.detail(half(1), lin(...T([4, -4]), ...T([0, 4]), [[0, '#62c46a'], [1, '#2e8c3c']]), { clip: leaf });
    P.band(leaf, [T([0, -2]), T([0, 4.4])], () => 0.35, '#ffffff', { n: 2 });
    P.band(leaf, [T([-3.2, -3.6]), T([-2, -2.6]), T([-1, -2])], swell(0.6, 0.05), rgba('#ffffff', 0.7));
  }, { out: '#3a7a3a', lw: 0.9 });
}
// The coat's skirt (on her hip bone): flaring a little over her hips, the bubbles, a deeper band at the hem; over it
// her white half-apron, tied under the obi, with a pocket and a crib note peeking out (the bathhouse rules, in tiny
// scribbles: she hasn't learned them yet).
export function skirtPiece() {
  return piece('lamT:skirt', [-44, -146, 44, -80], (P) => {
    const sk = smooth([[-23.6, -142], [23.6, -142], [29, -126], [33.6, -108], [37.4, -92], [28, -86.6], [14, -88.8], [2, -86.8], [-12, -89], [-25, -86.8], [-36.8, -92], [-33.4, -108], [-28.6, -126]], 4);
    P.add(sk, lin(-30, -140, 34, -86, [[0, C.coatL], [0.3, C.coat], [1, C.coatD]]));
    waves(P, sk, -44, 44, -138, -84, 0.5);
    P.band(sk, cr([[-40, -93], [-24, -89.8], [-10, -91.4], [4, -89.6], [16, -91.6], [30, -89], [40, -93.4]], false, 4), () => 6, rgba(C.coatDD, 0.5), { blur: 0.6 });
    P.band(sk, [[-27, -124], [-30.6, -106], [-33, -94]], swell(4.4, 0.4), rgba(C.coatDD, 0.45), { blur: 1 });
    P.band(sk, [[24, -126], [28, -108], [30, -94]], swell(0.9, 0.05), rgba(C.coatDD, 0.5), { blur: 0.4 });
    P.glow(sk, 22, -128, 10, GLOW, 0.35);
    // the apron
    const ap = smooth([[-15.4, -136], [15.4, -136], [17.2, -118], [17.6, -100], [12, -94.6], [0, -93.6], [-12, -94.6], [-17.6, -100], [-17.2, -118]], 3);
    P.detail(ap, lin(-14, -136, 14, -94, [[0, '#ffffff'], [0.6, C.apron], [1, C.apronD]]), { clip: sk, stroke: rgba(C.apronInk, 0.85), slw: 0.8 });
    P.band(ap, [[-10, -133], [-11.6, -112], [-11, -97]], swell(0.8, 0.05), rgba(C.apronD, 0.9), { blur: 0.4 });
    P.band(ap, [[7, -133], [8.4, -112], [8, -97]], swell(0.7, 0.05), rgba(C.apronD, 0.8), { blur: 0.4 });
    // its pocket, and the note
    const note = poly([[3.2, -121.4], [9.6, -123.2], [10.6, -114], [4.2, -113]]);
    P.detail(note, '#fff6c8', { clip: ap, stroke: rgba('#c8a860', 0.9), slw: 0.4 });
    for (const y of [-121, -119.4, -117.8]) P.band(note, [[4.4, y + 0.6], [6.6, y - 0.1], [9, y - 0.6]], () => 0.22, rgba('#7a6aa8', 0.8), { n: 2 });
    const pk = smooth([[1.2, -117], [12.6, -117], [12.2, -106.6], [6.8, -105.4], [1.6, -106.6]], 2);
    P.detail(pk, lin(0, -117, 0, -105, [[0, '#ffffff'], [1, C.apronD]]), { clip: ap, stroke: rgba(C.apronInk, 0.85), slw: 0.6 });
    P.band(pk, [[1.6, -116], [12.4, -116]], () => 0.5, rgba(C.apronInk, 0.5), { n: 2 });
    // a bubble embroidered on the pocket
    P.items.push({ path: (() => { const p = new Path2D(); p.arc(6.8, -111, 1.6, 0, Math.PI * 2); p.moveTo(8.8, -108.6); p.arc(8.4, -108.6, 0.7, 0, Math.PI * 2); return p; })(), line: false, strokeOnly: rgba(C.cord, 0.9), slw: 0.45, clip: pk });
  }, { out: C.coatInk, lw: 1.6 });
}
// The obi (on her waist bone): mint, a band of bubbles woven in, her sky-blue cord round it, a wooden clothespin
// clipped on in front (she clips it there and forgets it).
export function obiPiece() {
  return piece('lamT:obi', [-30, -142, 30, -116], (P) => {
    const obi = smooth([[-25.6, -138.4], [0, -139.6], [25.6, -138.4], [26.4, -121.4], [0, -120], [-26.4, -121.4]], 2);
    P.add(obi, lin(0, -139, 0, -120, [[0, C.obiL], [0.4, C.obi], [1, C.obiD]]));
    P.band(obi, [[-27, -134.6], [0, -135.6], [27, -134.6]], () => 0.8, rgba(C.obiD, 0.8));
    P.band(obi, [[-27, -125.2], [0, -124.4], [27, -125.2]], () => 0.8, rgba(C.obiD, 0.8));
    P.band(obi, [[-27, -130], [0, -130.4], [27, -130]], () => 1.3, C.cord);
    P.band(obi, [[-27, -130.5], [0, -130.9], [27, -130.5]], () => 0.4, rgba('#e4f6ff', 0.9));
    const bub = new Path2D();
    for (let x = -24; x <= 24; x += 3.4) for (const y of [-137, -127.8]) {
      const r = 0.7 + 0.35 * Math.abs(Math.sin(x * 2.1 + y));
      bub.moveTo(x + r, y);
      bub.arc(x, y, r, 0, Math.PI * 2);
    }
    P.items.push({ path: bub, line: false, strokeOnly: rgba('#ffffff', 0.75), slw: 0.4, clip: obi });
    P.band(obi, [[-24, -138], [-25.4, -130], [-24, -122]], swell(5, 0.5), rgba(C.obiInk, 0.35), { blur: 1 });
    // the clothespin
    const pin = (k) => poly(ribbon([[4.4 + k * 0.9, -137.6], [4.6 + k * 0.9, -128], [4.2 + k * 1.1, -123.6]], () => 1.05, { n: 2 }));
    for (const k of [-1, 1]) P.add(pin(k), lin(3, -138, 6, -123, [[0, '#f4d6a2'], [1, '#d4a86a']]), true, { lw: 0.6, lc: '#9a6e3c' });
    P.band(obi, [[3.2, -131.4], [6, -131.4]], () => 0.8, '#b8c4cc');
    P.glow(obi, 10, -134, 9, '#ffffff', 0.35);
  }, { out: C.obiInk, lw: 1.5 });
}
// Her bow at her near side (it sways on its own about its knot, BOW_KNOT), tied the way a new hand ties it: one
// loop big and floppy, the other small and pinched, the two tails uneven and one flipped over showing its paler
// back. Nothing like a shop bow.
export const BOW_KNOT = [24.4, -129.4];
export function bowPiece() {
  return piece('lamT:bow', [18, -150, 52, -96], (P) => {
    const fillL = lin(24, -146, 46, -120, [[0, C.obiL], [0.5, C.obi], [1, C.obiD]]);
    // the tails: a long one hanging, a short one flipped up showing its back
    const t1 = poly(ribbon(cr([[25.6, -127], [29.4, -118], [31, -108.6], [33.8, -101]], false, 4), (u) => 4.2 - u * 1.4, { n: 2 }));
    P.add(t1, lin(26, -128, 34, -100, [[0, C.obi], [1, C.obiD]]));
    P.band(t1, [[27.4, -123], [30, -114], [32.4, -104]], swell(0.9, 0.1), rgba(C.obiInk, 0.4), { blur: 0.3 });
    const t2 = poly(ribbon(cr([[25, -126], [22.4, -118.4], [23.6, -113], [26.8, -112.4]], false, 4), (u) => 3.6 - u * 0.8, { n: 2 }));
    P.add(t2, lin(22, -126, 27, -112, [[0, C.obiL], [1, '#e6faf0']]));
    // the big floppy loop, drooping out and down
    const big = smooth([[25.6, -132.6], [33, -141], [42.4, -143.6], [47.6, -137.6], [45.4, -129], [37.6, -127.4], [28, -129.6]], 3);
    P.add(big, fillL);
    P.band(big, [[30, -131.4], [38, -132.4], [44.6, -134]], swell(1.6, 0.2), rgba(C.obiInk, 0.35), { blur: 0.7 });
    P.band(big, [[31, -137.6], [39, -141.4], [45, -140]], swell(0.9, 0.1), rgba('#ffffff', 0.55), { blur: 0.3 });
    // the small pinched loop, up and back
    const small = smooth([[24.6, -132.2], [22.4, -139], [25.4, -143.4], [28.6, -139.6], [27, -132]], 3);
    P.add(small, fillL);
    P.band(small, [[24.6, -134], [25.4, -140.4]], swell(0.8, 0.1), rgba(C.obiInk, 0.4), { blur: 0.3 });
    const knot = smooth([[22.4, -134.4], [28.2, -134.8], [28.8, -127.4], [23, -126.6]], 3);
    P.add(knot, lin(22, -135, 28, -127, [[0, C.obiL], [1, C.obiD]]));
    P.band(knot, [[24.4, -133.6], [25.4, -130.6], [24.8, -127.6]], swell(0.6, 0.05), rgba(C.obiInk, 0.5));
  }, { out: C.obiInk, lw: 1.5 });
}
// Her neck (on the neck bone), up into her head; the shade under her jaw.
export function neckPiece() {
  return piece('lamT:neck', [-10, -212, 10, -176], (P) => {
    const nk = smooth([[-4.8, -209], [4.8, -209], [5.4, -190], [6.6, -181.6], [0, -178.6], [-6.6, -181.6], [-5.4, -190]], 3);
    P.add(nk, lin(-5, 0, 6, 0, [[0, C.skinD], [0.6, C.skin], [1, C.skinL]]));
    P.band(nk, [[-6, -200.4], [0, -197.6], [6, -200.4]], swell(4, 0.5), rgba(C.skinDD, 0.55), { blur: 1 });
    P.band(nk, [[-4.4, -194], [-4.8, -185]], swell(0.8, 0.05), rgba(C.skinDD, 0.4), { blur: 0.4 });
  }, { out: C.skinInk, lw: 1.4 });
}

// ---------- arms ----------
// An arm piece is drawn along the arm at rest (shoulder to elbow, elbow to wrist), so it turns with its bone.
// (a point `u` along a..b, `v` across it toward b's right as she faces you)
const alongArm = (a, b) => {
  const d = [b[0] - a[0], b[1] - a[1]];
  const L = Math.hypot(...d) || 1;
  const t = [d[0] / L, d[1] / L];
  const n = [-t[1], t[0]];
  return (u, v) => [a[0] + t[0] * u * L + n[0] * v, a[1] + t[1] * u * L + n[1] * v];
};
// The sleeve, built live every frame from where the shoulder, elbow and wrist are now (2026-12-08, the player: "the
// sleeves need to dynamically open up with the hands"): wide from a round shoulder to the elbow; past the elbow its
// mouth turns with the forearm and flares open as the elbow bends, the dark inside showing more the more it opens,
// the lighter cuff round its rim; the lower corner of the mouth hangs, more as the arm lifts (the sleeve falls
// below the arm like a kimono's). Its wave print rides with the upper arm. `sh, el, wr` in design units now.
let WAVES_LOCAL = null;
const wavesLocal = () => {
  if (WAVES_LOCAL) return WAVES_LOCAL;
  const p = new Path2D();
  const r = 4.2;
  let row = 0;
  for (let y = -10; y < 46; y += r * 1.3, row++) {
    for (let x = -16 + (row % 2 ? r : 0); x < 18; x += r * 2) motif(p, x, y, r);
  }
  return (WAVES_LOCAL = p);
};
const nrm = ([x, y]) => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
const add2 = (p, ...vs) => vs.reduce((q, [v, k]) => [q[0] + v[0] * k, q[1] + v[1] * k], p);
// `yoke`: where the shoulder's shared points are now ({ corner, under, inner }, skinned by the painter): the sleeve's
// top starts at the shoulder's corner (shared with the shoulder cap), its underside ends under the arm, and its inner
// edge tucks in over the cap; as the arm lifts, the underside slides down to the coat's side and the cloth stretches
// between, so no gap ever opens under the arm.
export function sleeveItems(sh, el, wr, near, yoke) {
  const P = new Painter({ out: C.coatInk, lw: 1.6 });
  const u = nrm([el[0] - sh[0], el[1] - sh[1]]);
  const f = nrm([wr[0] - el[0], wr[1] - el[1]]);
  const nU = [-u[1], u[0]];
  const nF = [-f[1], f[0]];
  const nE = nrm([nU[0] + nF[0], nU[1] + nF[1]]);
  const bend = Math.acos(clamp(u[0] * f[0] + u[1] * f[1], -1, 1));
  const open = Math.min(1, bend / 1.4);
  const raise = clamp((1 - u[1]) / 1.2, 0, 1);
  const wS = 6.4;
  const wE = 9.4;
  const wO = 9.8 + 3 * open;
  const depth = 2.2 + 2.8 * open;
  // the mouth: its middle a little down the forearm, nearer the elbow as it bends
  const c = add2(el, [f, 6.6 - 2 * open], [u, 1.2]);
  const droop = 2.4 + 3 * raise;
  const cornerP = add2(c, [nF, wO]);
  const cornerM = add2(c, [nF, -wO]);
  // (the lower corner hangs)
  if (cornerP[1] > cornerM[1]) cornerP[1] += droop;
  else cornerM[1] += droop;
  const rim = add2(c, [f, depth * 0.9]);
  // (o: the outer side, away from her body)
  const o = near ? -1 : 1;
  // (under the arm: in the armpit while it hangs, sliding down to the coat's side as it lifts out to her side)
  const sx = near ? 1 : -1;
  const lift = clamp(1 - u[1], 0, 1) * clamp(0.5 + u[0] * sx * 2, 0, 1);
  const pit = add2(sh, [nU, -o * (wS + wE) / 2], [u, 13]);
  const under = [pit[0] + (yoke.under[0] - pit[0]) * lift, pit[1] + (yoke.under[1] - pit[1]) * lift];
  const elIn = add2(el, [nE, -o * wE * 0.86]);
  const d = Math.hypot(under[0] - elIn[0], under[1] - elIn[1]);
  // (the cloth between hangs in a soft curve)
  const sag = [(under[0] + elIn[0]) / 2, (under[1] + elIn[1]) / 2 + 0.14 * d * lift];
  // (with the arm overhead the top of the arm starts higher up it, so its top never dips into the coat)
  const up = 8 * clamp(-u[1], 0, 1);
  // (the shoulder's top: from the collar to the top of the arm, bowed a little outward, never dipping between)
  const a1 = add2(sh, [nU, o * wS], [u, 1.2 + up]);
  // (as the arm swings in across her front, the sleeve's base pulls in from the collar to round the shoulder itself,
  // or the cloth between collar and arm would pinch into a spike)
  const inw = clamp((-u[0] * sx) / 0.45, 0, 1);
  const bIn = inw * inw * (3 - 2 * inw);
  const mixP = (a, b) => [a[0] + (b[0] - a[0]) * bIn, a[1] + (b[1] - a[1]) * bIn];
  // (the armpit side of the arm, at the shoulder: the sleeve's upper edge then wraps over the top of the shoulder)
  const pitTop = add2(sh, [nU, -o * (wS + 2)], [u, 1]);
  const collar = mixP(yoke.collar, yoke.collarIn);
  const lead = mixP(yoke.lead, [(pitTop[0] + yoke.collarIn[0]) / 2, (pitTop[1] + yoke.collarIn[1]) / 2]);
  const innerP = mixP(yoke.inner, pitTop);
  const dc = [a1[0] - collar[0], a1[1] - collar[1]];
  const sx2 = near ? 1 : -1;
  const corner = [(a1[0] + collar[0]) / 2 + dc[1] * sx2 * 0.08, (a1[1] + collar[1]) / 2 - dc[0] * sx2 * 0.08];
  const pts = [
    corner, a1, add2(sh, [nU, o * (wS + 0.5)], [u, 4.4 + up * 0.8]), add2(sh, [nU, o * (wS + wE) / 2], [u, 13]), add2(el, [nE, o * wE]),
    o > 0 ? cornerP : cornerM, rim, o > 0 ? cornerM : cornerP,
    elIn, sag, under, innerP, lead, collar,
  ];
  const ring = cr(pts, true, 4);
  const sl = poly(ring);
  // (that top edge on its own: always her outline, even where the sleeve lies on the coat)
  const topEdge = new Path2D();
  [...ring.slice((pts.length - 1) * 4), ...ring.slice(0, 9)].forEach(([x, y], i) => (i ? topEdge.lineTo(x, y) : topEdge.moveTo(x, y)));
  const inner = near ? 1 : -1;
  if (near) {
    // (the near sleeve is cut from the coat's own cloth: its colour and print laid as the coat's, riding with the upper
    // arm (`yoke.armM`: her upper arm's frame now), so while the arm hangs no seam shows where it lies on the coat)
    const M = yoke.armM;
    const mp = ([x, y]) => {
      const q = M.transformPoint(new DOMPoint(x, y));
      return [q.x, q.y];
    };
    const ga = mp([-20, -190]);
    const gb = mp([22, -130]);
    P.add(sl, lin(ga[0], ga[1], gb[0], gb[1], [[0, C.coatL], [0.35, C.coat], [1, C.coatD]]));
    coatWaves(P, sl, ring, M);
    const g = mp([13, -181]);
    P.glow(sl, g[0], g[1], 11, GLOW, 0.35);
  } else {
    P.add(sl, lin(...add2(sh, [nU, -8 * inner]), ...add2(el, [nU, 8 * inner]), [[0, C.coat], [0.45, C.coatD], [1, C.coatDD]]));
    // the print, riding with the upper arm
    const wv = new Path2D();
    wv.addPath(wavesLocal(), new DOMMatrix([nU[0], nU[1], u[0], u[1], sh[0], sh[1]]));
    P.items.push({ path: wv, line: false, strokeOnly: rgba('#ffffff', 0.3), slw: 0.75, clip: sl });
  }
  // the inner edge where it hangs over the coat: a fold line coming in from nothing below the shoulder (the far one;
  // the near one is the coat's cloth going on)
  if (!near) P.band(sl, [add2(sh, [nU, (wS - 0.8) * inner], [u, 8]), add2(el, [nE, (wE - 0.9) * inner]), add2(inner > 0 ? cornerP : cornerM, [nF, -0.9 * inner])], (q) => 1.9 * Math.min(1, q * 2.2), rgba(C.coatDD, 0.6), { n: 4, blur: 0.7 });
  // the stretched cloth under a lifted arm: a soft shade along its underside
  if (lift > 0.05) P.band(sl, [elIn, sag, under], swell(2.4 * lift, 0.2), rgba(C.coatDD, 0.55 * lift), { blur: 0.8 });
  // light down the outer side, a soft shade down the middle
  P.band(sl, [add2(sh, [nU, -6 * inner], [u, 2]), add2(el, [nE, -7.4 * inner]), add2(c, [nF, -8 * inner])], swell(1.6, 0.1), rgba(near ? GLOW : C.coatL, near ? 0.6 : 0.35));
  P.band(sl, [add2(sh, [u, 8]), add2(el, [u, -1]), add2(c, [f, -1])], swell(1.2, 0.05), rgba(C.coatDD, 0.4));
  // creases in the crook of the elbow as it bends
  if (open > 0.15) {
    const side = Math.sign(u[0] * f[1] - u[1] * f[0]) || 1;
    for (const k of [0, 1]) {
      const o = add2(el, [nE, side * (4.4 + k * 2.6)], [u, -1.6 - k * 2]);
      P.band(sl, [add2(o, [u, -1.4]), add2(o, [nE, -side * 2.4]), add2(o, [u, 1.6], [nE, -side * 4.2])], swell(0.7 * open, 0.02), rgba(C.coatDD, 0.7 * open));
    }
  }
  // the mouth: the dark inside, deeper as it opens, the lighter cuff round its rim
  const mouth = ell(c[0], c[1], wO, depth, Math.atan2(nF[1], nF[0]));
  P.detail(mouth, lin(...add2(c, [f, -depth]), ...add2(c, [f, depth]), [[0, INSIDE], [1, C.coatDD]]), { clip: sl });
  const rimLine = [];
  for (let i = 0; i <= 10; i++) {
    const q = Math.PI * (i / 10);
    rimLine.push(add2(c, [nF, Math.cos(q) * wO], [f, Math.sin(q) * depth]));
  }
  // Her forearm comes out of the mouth (2026-12-08, the player: the arm stopped at the rim with the empty inside
  // showing above it; then the cuff's lip crossing the arm read as a cut): the painter draws the cuff's lip, then the
  // forearm again inside the mouth over it, then this shade over the arm, so it fades into the dark inside.
  const sh2 = new Painter({ out: C.coatInk, lw: 1.6 });
  // (the arm fades into the dark inside: gone before the back of the opening, full where it comes out over the lip)
  sh2.detail(mouth, lin(...add2(c, [f, -depth]), ...add2(c, [f, depth]), [[0, INSIDE], [0.3, rgba(INSIDE, 0.92)], [0.75, rgba(INSIDE, 0.35)], [1, rgba(INSIDE, 0)]]), { clip: sl });
  const L = new Painter({ out: C.coatInk, lw: 1.6 });
  L.band(sl, rimLine, () => 2.1, rgba(C.coatL, 0.95), { n: 2 });
  L.band(sl, rimLine.map((p) => add2(p, [f, 0.9])), () => 0.6, rgba('#ffe0ea', 0.8), { n: 2 });
  Object.assign(P, { mouth, body: sl, topEdge, inside: sh2, lip: L, mouthAt: add2(c, [f, 0.8]), exitAt: add2(c, [f, depth + 3]) });
  return P;
}
// The forearm's shape (on the lower arm, at rest): also the painter's cut for the sleeve's outline, which never runs
// across the arm where it comes out of the sleeve (2026-12-08, the player: a dark line across the arm at the cuff)
const FOREARM = {};
export function forearmPath(k) {
  if (FOREARM[k]) return FOREARM[k];
  const A = alongArm(JD[`el${k}`], JD[`wr${k}`]);
  return (FOREARM[k] = poly(ribbon([A(-0.05, 0), A(0.5, 0), A(1.02, 0)], (u) => lerp(8.4, 6.6, u), { n: 6 })));
}
// The forearm (on the lower arm): bare, from inside the sleeve down to the wrist; drawn with its hand as one shape.
export function forearmPiece(k) {
  const near = k === 'N';
  const el = JD[`el${k}`];
  const wr = JD[`wr${k}`];
  const A = alongArm(el, wr);
  return piece(`lamT:forearm:${k}`, [el[0] - 10, el[1] - 6, el[0] + 10, wr[1] + 6], (P) => {
    const arm = forearmPath(k);
    P.add(arm, lin(el[0] + 4, 0, el[0] - 4, 0, [[0, near ? C.skinL : C.skin], [0.5, near ? C.skin : C.skinD], [1, C.skinD]]));
    P.band(arm, [A(0.1, -3.2), A(0.6, -2.8), A(1, -2.4)], swell(1.4, 0.1), rgba(C.skinDD, 0.45), { blur: 0.4 });
  }, { out: C.skinInk, lw: 1.4 });
}
// Her hands (on the hand bone, from the wrist), each a named shape, four fingers and a thumb, one smooth shape with
// her forearm: only its outer edge is outlined; the fingers are told apart by soft creases, never ink lines.
//   rest   relaxed, the fingers loosely together and a little curled
//   grip   closed round a handle (the pail's rim, the ladle, the bottle): the knuckles round, the thumb over
//   open   spread wide (a stretch, a wave, a shove)
//   point  the index finger out, the rest curled
export const HANDS = ['rest', 'grip', 'open', 'point'];
export function handPiece(k, shape) {
  const near = k === 'N';
  const wr = JD[`wr${k}`];
  const el = JD[`el${k}`];
  const A = alongArm(el, wr);
  const L = Math.hypot(wr[0] - el[0], wr[1] - el[1]);
  // (hand units: u along the arm past the wrist, v across; s turns the thumb to the front)
  const s = near ? -1 : 1;
  const H = (u, v) => A(1 + u / L, v * s);
  return piece(`lamT:hand:${k}:${shape}`, [wr[0] - 12, wr[1] - 8, wr[0] + 12, wr[1] + 14], (P) => {
    const fill = lin(wr[0] + 4, wr[1], wr[0] - 4, wr[1] + 8, [[0, near ? C.skinL : C.skin], [1, near ? C.skin : C.skinD]]);
    const crease = rgba(C.skinDD, 0.85);
    let palm;
    const thumb = (pts, w) => {
      const th = poly(ribbon(pts, w, { n: 3 }));
      P.add(th, fill);
      // (where the thumb lies over the palm: a soft shade along its edge, no line)
      P.band(th, pts.map((p) => [p[0], p[1]]), swell(1, 0.1), rgba(C.skinDD, 0.4));
    };
    if (shape === 'grip') {
      palm = smooth([H(0, -3.4), H(1.6, -4.4), H(5.4, -4.2), H(7.4, -2), H(7.6, 1.6), H(5.6, 3.6), H(1.4, 3.6), H(0, 3)], 3);
      P.add(palm, fill);
      // the curled fingers: soft creases between them across the front
      for (let i = 0; i < 3; i++) P.band(palm, [H(5.2, -1.6 + i * 1.5), H(7.4, -1.4 + i * 1.5)], swell(0.5, 0.05), crease);
      thumb([H(1.6, -4), H(4.4, -4.6), H(6.4, -3.2)], swell(2.4, 1.2));
    } else if (shape === 'open') {
      palm = smooth([H(0, -3.2), H(2.6, -3.8), H(5.4, -3.6), H(6, 0), H(5.4, 3.6), H(2.4, 3.8), H(0, 3)], 3);
      for (const [ang, len] of [[-0.42, 5.2], [-0.12, 6], [0.16, 5.8], [0.44, 4.8]]) {
        const b = H(4.4, Math.sin(ang) * 4.6);
        const tip = H(5 + Math.cos(ang) * len, Math.sin(ang) * (5 + len));
        P.add(poly(ribbon([b, tip], (q) => 2.1 - q * 0.4, { n: 2 })), fill);
      }
      P.add(poly(ribbon([H(1.2, -3.2), H(3.4, -7), H(4.6, -8.6)], (q) => 2.4 - q * 0.5, { n: 3 })), fill);
      P.add(palm, fill);
    } else if (shape === 'point') {
      palm = smooth([H(0, -3.4), H(2, -4.2), H(5.4, -3.6), H(6.6, -0.6), H(5.6, 3.2), H(1.6, 3.6), H(0, 3)], 3);
      P.add(poly(ribbon([H(4.6, -2.4), H(11.6, -2.8)], (q) => 2.1 - q * 0.4, { n: 2 })), fill);
      P.add(palm, fill);
      for (let i = 0; i < 2; i++) P.band(palm, [H(4.8, -0.2 + i * 1.5), H(6.4, 0 + i * 1.5)], swell(0.5, 0.05), crease);
      thumb([H(1.6, -3.6), H(4.4, -4.6), H(6, -3.4)], swell(2.2, 1.1));
    } else {
      // rest: the fingers together, the tips curling in, the thumb along the side
      palm = smooth([H(0, -3.2), H(2.4, -4), H(6.2, -3.4), H(8.6, -1.4), H(9, 1), H(7.4, 3), H(2.6, 3.8), H(0, 3)], 3);
      P.add(palm, fill);
      for (const v of [-1.6, 0, 1.6]) P.band(palm, [H(5.6, v), H(8.2, v + 0.2)], swell(0.5, 0.05), crease);
      thumb([H(1.2, -3.4), H(4, -4.8), H(5.8, -4.2)], (q) => 2.2 - q * 0.5);
    }
    P.glow(palm, ...H(3, -1.4), 4, '#ffffff', near ? 0.4 : 0.15);
  }, { out: C.skinInk, lw: 1.3 });
}

// ---------- her towels ----------
// One folded towel, its middle at x, y (w wide, h thick), tilted `ang`, in colours [face, shade, stripe]: a soft
// slab, the folded edge rolling round at her near end, a stripe near each end, little loops of pile along its face.
function towel(P, x, y, w, h, ang, [face, shade, stripe]) {
  const c = Math.cos(ang);
  const sn = Math.sin(ang);
  const T = (u, v) => [x + u * c - v * sn, y + u * sn + v * c];
  const hw = w / 2;
  const hh = h / 2;
  const slab = smooth([T(-hw + 1.6, -hh), T(hw - 3, -hh - 0.3), T(hw, -hh + 1.2), T(hw + 0.6, 0), T(hw, hh - 1), T(hw - 3, hh), T(-hw + 1.6, hh + 0.2), T(-hw, 0)], 3);
  P.add(slab, lin(...T(0, -hh), ...T(0, hh), [[0, face], [0.55, face], [1, shade]]), true, { lw: 1.2, lc: C.towelInk });
  // the fold, rolling round at the near end
  P.band(slab, [T(hw - 3.2, -hh + 0.4), T(hw - 1.4, 0), T(hw - 3.2, hh - 0.4)], swell(0.9, 0.1), rgba(shade, 0.95));
  // the stripes
  for (const u of [-hw + 5, hw - 7.4]) P.band(slab, [T(u, -hh), T(u + 0.4, hh)], () => 1.1, stripe, { n: 2 });
  // the pile: soft little loops along its face
  const pile = new Path2D();
  for (let u = -hw + 3; u < hw - 4; u += 2.6) {
    const [px, py] = T(u, -hh + 1.6 + (Math.abs(Math.sin(u * 3.1)) * 1.2));
    pile.moveTo(px - 0.5, py);
    pile.arc(px, py, 0.5, Math.PI, 0);
  }
  P.items.push({ path: pile, line: false, strokeOnly: rgba(shade, 0.9), slw: 0.35, clip: slab });
  P.band(slab, [T(-hw + 2, -hh + 0.6), T(hw - 4, -hh + 0.4)], () => 0.7, rgba('#ffffff', 0.7), { n: 2 });
  return slab;
}
// Her towel stack (held in her arms like the pail was the Staff's; the painter carries it as her "pail"), its middle
// at 0, 0, the bottom towel's underside at y 12, `n` towels high (1 to 4): never quite square, each a little off the
// one under it. Her hands grip its sides at PAIL_GRIP.
export const PAIL_GRIP = [[-21.4, 6], [21.4, 6]];
const STACK = [[0.4, 0.02], [-1.6, -0.05], [1.4, 0.06], [-0.6, -0.08]];
export function pailPiece(n = 4) {
  const k = Math.max(1, Math.min(4, Math.round(n)));
  return piece(`lamT:stack:${k}`, [-28, -26, 28, 16], (P) => {
    for (let i = 0; i < k; i++) towel(P, STACK[i][0], 8.2 - i * 7.6, 40, 7.6, STACK[i][1], C.towels[i]);
  }, { out: C.towelInk, lw: 1.2 });
}
// One towel on the floor, flat (in a pile she dropped): `i` which, middle at 0, 0
export function floorTowelPiece(i) {
  return piece(`lamT:ftowel:${i}`, [-26, -8, 26, 8], (P) => {
    towel(P, 0, 0, 40, 6, 0, C.towels[i % 4]);
  }, { out: C.towelInk, lw: 1.2 });
}
// A towel rolled up tight for a snap (in her hand): the grip at 0, 0, the roll along -y, its loose end a flap.
export function rollPiece() {
  return piece('lamT:roll', [-9, -46, 9, 10], (P) => {
    const [face, shade, stripe] = C.towels[1];
    const roll = poly(ribbon(cr([[0, 6], [0.8, -12], [-0.6, -28], [0.6, -40]], false, 4), (u) => 5.4 - u * 1.6, { n: 3 }));
    P.add(roll, lin(-3, 0, 3, 0, [[0, face], [1, shade]]), true, { lw: 1.2, lc: C.towelInk });
    for (let y = 2; y > -38; y -= 4.6) P.band(roll, [[-5, y + 2], [0, y], [5, y - 1.6]], () => 0.7, rgba(shade, 0.9), { n: 2 });
    P.band(roll, [[-4, -33], [4, -35]], () => 1.4, stripe);
    P.band(roll, [[-1.8, 4], [-2, -36]], swell(0.8, 0.05), rgba('#ffffff', 0.7));
  }, { out: C.towelInk, lw: 1.2 });
}
// A towel held up by one corner, hanging open (shaking it out): the grip at 0, 0, the towel out ahead of her hand
// (+x) and down; it hangs `d` deep, its far edge drooping, the free corner lower than the held one.
export function openTowelPiece(d = 14) {
  const D = Math.round(d);
  // (a long bath towel held up by one corner: its top edge pulled taut along the flick, its sides rippling more
  // the further it hangs, a striped hem and a little fringe at the bottom; d how far it has dropped)
  return piece(`lamT:open:${D}`, [-12, -8, 60, 96], (P) => {
    const [face, shade, stripe] = C.towels[2];
    const L = 46 + D * 1.3;
    const wv = 0.9 + D * 0.1;
    const side = (x0, x1, ph) => {
      const out = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        out.push([lerp(x0, x1, u) + Math.sin(u * 5.2 + ph) * wv * u, lerp(0, L, u) + (x0 > 10 ? 3 : 0) * (1 - u)]);
      }
      return out;
    };
    const R = side(42, 36, 0.6);
    const Lf = side(0, -1.6, 1.9).reverse();
    const bot = [[36, L + 0.6], [24, L + 2.4 + Math.sin(D * 0.3) * 1.2], [11, L + 1], [-1.6, L - 0.6]];
    const t = poly(cr([[0, 0], [14, 0.6], [28, 1.8], ...R, ...bot.slice(1, 3), ...Lf], true, 2));
    P.add(t, lin(12, 0, 12, L, [[0, face], [0.75, face], [1, shade]]), true, { lw: 1.1, lc: C.towelInk });
    // (folds hanging down from her grip, deeper where the cloth gathers)
    for (const [x, a] of [[7, 0.75], [19, 0.55], [30, 0.7]]) P.band(t, [[x * 0.4, 1.5], [x + Math.sin(x) * wv, L * 0.5], [x * 0.9, L - 2]], swell(1.3, 0.1), rgba(shade, a), { blur: 0.6 });
    P.band(t, [[1, 1.2], [20, 2], [39, 3.6]], () => 1.2, rgba('#ffffff', 0.85), { n: 2 });
    // (the striped hem)
    P.band(t, [[-3, L - 8], [18, L - 6.6], [40, L - 7.4]], () => 2.6, stripe, { n: 3 });
    P.band(t, [[-3, L - 13.4], [18, L - 12], [40, L - 12.8]], () => 1, stripe, { n: 3 });
    // (the fringe)
    for (let k = 0; k < 10; k++) {
      const x = lerp(1, 34, k / 9);
      const y = L + 0.6 + Math.sin(k * 1.7 + D) * 0.3;
      P.add(poly(ribbon([[x, y - 0.6], [x + Math.sin(k + D * 0.2) * 0.7, y + 3.6]], () => 0.7, { n: 1 })), face, true, { lw: 0.5, lc: C.towelInk });
    }
  }, { out: C.towelInk, lw: 1.1 });
}

// ---------- the tail ----------
// Her tail's centre line at rest (design units) and its width, each point on the bone that carries it: from her
// hips down to the floor, along it behind her, then up into a little curl at the tip. `w` its full width there.
export const TAIL = [
  // [x, y, width, bone]
  [0, -132, 46, 'lower'], [5, -112, 47, 'lower'], [7.6, -86, 46, 'lower'], [6.4, -60, 44, 'lower'], [-2, -36, 42, 'lower'], [-18, -22.4, 40, 'lower'],
  [-32, -18.9, 38, 'tailA'], [-52, -17.4, 35, 'tailA'], [-72, -15.8, 32, 'tailA'],
  [-90.2, -14.5, 29, 'tailB'], [-110, -12.4, 25, 'tailB'], [-128, -10.6, 21, 'tailB'],
  [-145.5, -8.7, 17.6, 'tailC'], [-160, -9.4, 14, 'tailC'], [-171, -15, 10.6, 'tailC'], [-175, -26, 7.6, 'tailC'], [-169.4, -35, 5, 'tailC'], [-162.4, -32.6, 3, 'tailC'],
];
// The tail's items for one frame: `pts` its centre line now ([x, y] in design units) and each point's width.
// One piece from the hips to the tip: one outline, the cream belly plates down its inner side, the darker
// diamonds along its back, a light along the top, a gold ring near the curl.
export function tailItems(pts, ws, bs = 1) {
  const P = new Painter({ out: C.tailInk, lw: 1.8 });
  const N = pts.length;
  // (a dense line, and each point's width, its tangent and its belly side: the right of the line as it runs
  // down from her hips, so the belly faces front, then down along the floor)
  const line = cr(pts, false, 5);
  const M = line.length;
  const W = line.map((_, i) => {
    const f = (i / (M - 1)) * (N - 1);
    const j = Math.min(N - 2, Math.floor(f));
    return lerp(ws[j], ws[j + 1], f - j);
  });
  const T = line.map((_, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(M - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  const edge = (i, k) => [line[i][0] + T[i][1] * (W[i] / 2) * k, line[i][1] - T[i][0] * (W[i] / 2) * k];
  // (her markings' side: bs 1 as drawn; turning round, it eases through 0, the belly facing us as the tail points
  // away, to -1, the drawing mirrored, so the belly stays under her and the outline never changes)
  const side = (i, k) => edge(i, k * bs);
  // (k +1: the belly side, -1: the back)
  const L = [];
  const R = [];
  for (let i = 0; i < M; i++) {
    L.push(edge(i, -1));
    R.push(edge(i, 1));
  }
  // a round tip
  const tip = line[M - 1];
  const capPts = [];
  for (let k = 1; k < 6; k++) {
    const a = (k / 6) * Math.PI;
    const t = T[M - 1];
    const h = W[M - 1] / 2;
    capPts.push([tip[0] + (-t[1] * Math.cos(a) + t[0] * Math.sin(a)) * h, tip[1] + (t[0] * Math.cos(a) + t[1] * Math.sin(a)) * h]);
  }
  const body = poly([...L, ...capPts, ...R.reverse()]);
  P.add(body, C.tail);
  // the belly: a cream band down the inner side, plates across it
  const bellyLine = [];
  for (let i = 0; i < M; i++) bellyLine.push(side(i, 0.7));
  P.band(body, bellyLine, (u) => W[Math.round(u * (M - 1))] * 0.4, C.belly, { n: 1 });
  for (let i = 3; i < M - 6; i += 3) {
    const a = side(i, 0.36);
    const b = side(i, 1.05);
    P.items.push({ path: (() => { const p = new Path2D(); p.moveTo(...a); p.quadraticCurveTo(...side(i + 1, 0.7), ...b); return p; })(), line: false, strokeOnly: C.bellyD, slw: 0.9, clip: body });
  }
  P.band(body, bellyLine.map((p, i) => side(i, 0.92)), (u) => W[Math.round(u * (M - 1))] * 0.1, rgba(C.bellyInk, 0.35), { n: 1 });
  // (where the jade meets the cream: a soft darker seam)
  P.band(body, bellyLine.map((p, i) => side(i, 0.32)), (u) => W[Math.round(u * (M - 1))] * 0.06, rgba(C.tailInk, 0.35), { n: 1 });
  // the back: shade toward the top edge, and a hatchling's soft spots in pairs, a pale ring round each
  P.band(body, line.map((_, i) => side(i, -0.62)), (u) => W[Math.round(u * (M - 1))] * 0.38, rgba(C.tailD, 0.4), { n: 1 });
  for (let i = 4; i < M - 8; i += 8) {
    for (const [k, rk] of [[-0.5, 0.1], [-0.2, 0.06]]) {
      const c = side(i + (k > -0.3 ? 2 : 0), k);
      const r = W[i] * rk;
      P.detail(ell(c[0], c[1], r * 1.15, r * 1.15), rgba(C.tailL, 0.8), { clip: body });
      P.detail(ell(c[0], c[1], r, r), C.tailD, { clip: body });
    }
  }
  // the light along the top
  P.band(body, line.slice(2, M - 10).map((_, i) => side(i + 2, -0.74)), swell(Math.max(1.6, W[4] * 0.08), 0.1), rgba('#ffffff', 0.45), { n: 1 });
  // a plaster near the curl, two strips crossed, where she keeps tripping on it
  const ri = M - 18;
  if (ri > 2) {
    for (const [d, k] of [[-2, 1], [2, -1]]) {
      const a = edge(ri + d, -1.1);
      const b = edge(ri - d, 1.1);
      const strip = poly(ribbon([a, b], () => 3.4, { n: 1 }));
      P.add(strip, lin(...a, ...b, [[0, '#ffe6d0'], [1, '#f4c8a8']]), true, { lc: '#c89a7c', lw: 1 });
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (k > 0) P.detail(ell(m[0], m[1], 1.5, 1.5), '#fff4ea', { stroke: rgba('#c89a7c', 0.6), slw: 0.3 });
    }
  }
  return P;
}
