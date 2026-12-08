// The Lamia Staff's body (2026-12-08): every part of her painted with the bosses' kit, in her design units (her
// concept sheet's: the ground at y 0, her middle at x 0, y up negative; the serpent base's own units are these
// times K, about the base's middle 150, 214). She wears the bathhouse's indigo happi coat printed with white
// waves, its white collar crossing left over right, a gold obi with its bow at her side, a wooden "staff" tag
// she pinned on herself; wide sleeves to the elbow, bare forearms; her jade tail with cream belly plates and
// darker diamonds along its back, a gold ring near the curl at its tip; her own wooden bath pail with copper
// hoops, hot water and a ladle; a bottle of fruit milk for after.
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
export const HEAD_AT = [0, -230];
export const HEAD_S = 1.15;

export const C = {
  tail: '#55b48f', tailD: '#2f8a6c', tailL: '#8fd8b4', tailInk: '#2a6e58',
  belly: '#f6e7c1', bellyD: '#e2c993', bellyInk: '#b8955c',
  skin: '#ffe3d2', skinL: '#fff4ea', skinD: '#f5c4b0', skinDD: '#e8a898', skinInk: '#c98e84',
  coat: '#3e5596', coatD: '#2d3f75', coatDD: '#22305e', coatL: '#5f78ba', coatInk: '#26356a',
  obi: '#f3c34f', obiL: '#ffe29a', obiD: '#d99d2c', obiInk: '#a8742a', cord: '#c8503c',
  collar: '#fbf6ee', collarD: '#ddd4cc',
  pail: '#e0b67c', pailL: '#f4d4a2', pailD: '#c08f55', pailInk: '#8e6236', hoop: '#c97b4c', hoopL: '#eaa476',
  water: '#bfe8f2', waterD: '#7cc6dc',
  milk: '#ffc7d6',
};

// ---------- the coat ----------
// Her coat's own print (2026-12-08, the player: nothing generic; it was stock seigaiha): rows of her scales, each one's
// crest rolling over into a curl of steam. `motif` adds one at x, y (r its size).
function motif(p, x, y, r) {
  p.moveTo(x - r, y);
  p.arc(x, y, r, Math.PI, 0);
  p.arc(x + r * 0.64, y, r * 0.36, 0, -Math.PI, true);
  p.arc(x + r * 0.45, y, r * 0.17, -Math.PI, -Math.PI * 1.9, true);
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
  P.glow(shape, g[0], g[1], 11, '#8aa4e0', 0.35);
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
  return piece('lamS:coat', [-30, -194, 30, -124], (P) => {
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
// Her "staff" badge (on her chest bone), pinned on the far side of her chest where her sleeves and her pail never
// cover it (the part check keeps it seen). Nothing stock about it (2026-12-08, the player: "the staff text font is
// so generic, I want nothing generic, all unique"): a plaque of pale bath-house cedar cut in the shape of one of her
// own scales, a groove round its edge, hung crooked from a jade bead on a red cord loop; "staff" is no font but her
// own brush lettering, built stroke by stroke, the two f's sharing one crossbar and the last one's tail curling off
// like a little serpent's.
const BADGE = { at: [-13.8, -166.4], turn: -0.12 };
// (her lettering: each stroke a centre line in letter units, baseline y 0, x-height 2.6; drawn as a brush, thin at
// its ends, full in its middle)
const LETTERS = [
  // s
  [[1.7, -2.3], [0.7, -2.75], [-0.1, -2.1], [0.5, -1.4], [1.5, -0.9], [1.4, -0.1], [0.3, 0.15], [-0.4, -0.3]],
  // t
  [[2.5, -4], [2.25, -1.4], [2.35, -0.15], [3.0, 0], [3.5, -0.6]],
  [[1.5, -2.6], [3.4, -2.75]],
  // a
  [[5.6, -2.3], [4.6, -2.75], [3.8, -1.7], [4.1, -0.1], [5.1, -0.6], [5.65, -2.6], [5.5, -0.7], [6.1, 0.05]],
  // ff: two stems, one crossbar, the last one's tail swimming back under the word as a little serpent
  [[8.1, -4.4], [7.3, -4.7], [6.8, -3.8], [6.7, -1.2], [6.5, 0.9]],
  [[10.0, -4.4], [9.2, -4.7], [8.7, -3.8], [8.6, -1.2], [8.4, 1.0], [7.5, 1.9], [6.0, 1.7], [4.8, 2.2], [3.6, 1.8]],
  [[5.9, -2.65], [7.9, -2.8], [11.0, -2.7]],
];
// (the little serpent's head, at the end of that tail)
const SERPENT_HEAD = [3.3, 1.75];
export function tagPiece() {
  return piece('lamS:tag', [-24, -176, -4, -156], (P) => {
    const [cx, cy] = BADGE.at;
    const c = Math.cos(BADGE.turn);
    const sn = Math.sin(BADGE.turn);
    const T = ([x, y]) => [cx + x * c - y * sn, cy + x * sn + y * c];
    // the scale: round shoulders, coming to a soft point below
    const scale = (k) => smooth([[-5.6, -3], [-3, -4.5], [0, -4.9], [3, -4.5], [5.6, -3], [5.6, 0.4], [3.4, 3.4], [0, 5], [-3.4, 3.4], [-5.6, 0.4]].map(([x, y]) => T([x * k, y * k + (1 - k) * 0.2])), 3);
    const plate = scale(1);
    P.add(plate, lin(...T([-5, -4]), ...T([5, 4.6]), [[0, '#fbe9c2'], [0.55, '#f0cf92'], [1, '#d9a866']]), true, { lw: 1, lc: '#8e6236' });
    // the grain, following the scale's curve, and the groove round its edge
    for (const [y, a] of [[-2.2, 0.28], [1.6, 0.22], [3.4, 0.18]]) P.band(plate, [T([-5.4, y + 0.6]), T([0, y - 0.3]), T([5.4, y + 0.6])], () => 0.28, rgba('#b07a42', a), { n: 4 });
    P.items.push({ path: scale(0.8), line: false, strokeOnly: rgba('#a8743c', 0.55), slw: 0.42, clip: plate });
    P.band(plate, [T([-4.2, -3.6]), T([0, -4.3]), T([4.2, -3.6])], swell(0.7, 0.05), rgba('#ffffff', 0.55), { blur: 0.2 });
    // her lettering, brushed in deep indigo (the coat's ink), small and centred on the plate
    const L = 0.7;
    const off = [-3.85, 0.4];
    for (const st of LETTERS) {
      const pts = st.map(([x, y]) => T([off[0] + x * L, off[1] + y * L]));
      P.detail(poly(ribbon(pts, (u) => 0.2 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.1)), { n: 4 })), C.coatInk, { clip: plate });
    }
    // (the little serpent's head: a round drop of ink, a fleck of jade for its eye, a forked tongue)
    const h = T([off[0] + SERPENT_HEAD[0] * L, off[1] + SERPENT_HEAD[1] * L]);
    P.detail(ell(h[0], h[1], 0.5, 0.4, BADGE.turn), C.coatInk, { clip: plate });
    const ey = T([off[0] + (SERPENT_HEAD[0] + 0.05) * L, off[1] + (SERPENT_HEAD[1] - 0.18) * L]);
    P.detail(ell(ey[0], ey[1], 0.13, 0.13), '#7fd2ae', { clip: plate });
    for (const k of [-1, 1]) P.detail(poly(ribbon([T([off[0] + 2.7 * L, off[1] + 1.8 * L]), T([off[0] + 2.15 * L, off[1] + (1.8 + k * 0.32) * L])], () => 0.1, { n: 1 })), C.cord, { clip: plate });
    // the red cord loop up to the jade bead it hangs from
    const bead = T([-0.6, -7.1]);
    for (const s2 of [-1, 1]) P.detail(poly(ribbon([T([s2 * 1.2, -4.4]), T([s2 * 0.6, -6.2]), bead], () => 0.34, { n: 3 })), C.cord);
    P.add(ell(bead[0], bead[1], 1.05, 1.05), rad(bead[0] - 0.3, bead[1] - 0.4, 1.2, [[0, '#bdeed6'], [0.6, '#4fae8c'], [1, '#246a54']]), true, { lw: 0.6, lc: '#246a54' });
    P.detail(ell(bead[0] - 0.35, bead[1] - 0.4, 0.3, 0.25), rgba('#ffffff', 0.85));
  }, { out: '#8e6236', lw: 1 });
}
// The coat's skirt (on her hip bone): flaring over her hips, the front panels overlapping (the collar band
// running on down the edge), a deeper band at the hem, the waves.
export function skirtPiece() {
  return piece('lamS:skirt', [-44, -146, 44, -80], (P) => {
    const sk = smooth([[-23.6, -142], [23.6, -142], [29.6, -126], [35.4, -106], [40.4, -90], [30, -84.6], [16, -87.6], [4, -85.4], [-10, -88], [-24, -85.4], [-39.4, -90.4], [-35, -108], [-29.4, -126]], 4);
    P.add(sk, lin(-30, -140, 34, -86, [[0, C.coatL], [0.3, C.coat], [1, C.coatD]]));
    waves(P, sk, -44, 44, -138, -84, 0.42);
    // the hem band
    P.band(sk, cr([[-42, -92.4], [-24, -88.6], [-10, -90.4], [4, -88.4], [16, -90.6], [30, -87.6], [42, -92.6]], false, 4), () => 7.4, rgba(C.coatDD, 0.55), { blur: 0.6 });
    P.band(sk, cr([[-40, -96.6], [-22, -93.4], [0, -94.4], [22, -94], [40, -97]], false, 4), () => 0.9, rgba('#ffffff', 0.35));
    // the front edge: the over-panel's collar band, and its shadow on the panel under it
    const edge = smooth([[6.6, -143], [12.6, -143], [14.6, -118], [16.6, -100], [17.8, -87.6], [12.6, -87], [10.4, -102], [8.4, -120]], 3);
    P.band(sk, [[4.4, -140], [6.4, -118], [8.6, -100], [9.6, -86]], swell(2.4, 0.4), rgba(C.coatDD, 0.6), { blur: 0.7 });
    P.detail(edge, lin(8, -142, 16, -88, [[0, C.collar], [1, C.collarD]]), { clip: sk, stroke: rgba(C.coatInk, 0.75), slw: 0.65 });
    // a fold on each side and the far side's shade
    P.band(sk, [[-27, -124], [-31.4, -106], [-34, -92]], swell(4.4, 0.4), rgba(C.coatDD, 0.45), { blur: 1 });
    P.band(sk, [[24, -126], [28.6, -108], [30.4, -92]], swell(0.9, 0.05), rgba(C.coatDD, 0.5), { blur: 0.4 });
    P.band(sk, [[-12, -120], [-14, -104], [-15, -90]], swell(0.8, 0.05), rgba(C.coatDD, 0.45), { blur: 0.4 });
    P.glow(sk, 22, -128, 10, '#8aa4e0', 0.3);
  }, { out: C.coatInk, lw: 1.6 });
}
// The obi (on her waist bone): gold, her scales woven into it, a red cord round it with a jade toggle in front.
export function obiPiece() {
  return piece('lamS:obi', [-30, -142, 30, -118], (P) => {
    const obi = smooth([[-25.6, -138.4], [0, -139.6], [25.6, -138.4], [26.4, -121.4], [0, -120], [-26.4, -121.4]], 2);
    P.add(obi, lin(0, -139, 0, -120, [[0, C.obiL], [0.4, C.obi], [1, C.obiD]]));
    P.band(obi, [[-27, -134.4], [0, -135.4], [27, -134.4]], () => 0.9, rgba(C.obiD, 0.8));
    P.band(obi, [[-27, -125.4], [0, -124.6], [27, -125.4]], () => 0.9, rgba(C.obiD, 0.8));
    P.band(obi, [[-27, -130], [0, -130.4], [27, -130]], () => 1.4, C.cord);
    P.band(obi, [[-27, -130.6], [0, -131], [27, -130.6]], () => 0.4, rgba('#ffb8a0', 0.8));
    // (a row of her scales woven in, gold on gold, above and below the cord)
    for (const y of [-136.6, -127.2]) {
      const sc = new Path2D();
      for (let x = -25; x <= 25; x += 3.2) {
        sc.moveTo(x - 1.4, y);
        sc.arc(x, y, 1.4, Math.PI, 0);
      }
      P.items.push({ path: sc, line: false, strokeOnly: rgba(C.obiInk, 0.4), slw: 0.4, clip: obi });
    }
    P.band(obi, [[-24, -138], [-25.4, -130], [-24, -122]], swell(5, 0.5), rgba(C.obiInk, 0.35), { blur: 1 });
    // the cord's jade toggle in front, like the bead her badge hangs from
    P.detail(poly(ribbon([[11.6, -130.4], [12.6, -127.6], [12.2, -125]], () => 0.45, { n: 2 })), C.cord);
    P.add(ell(12.4, -130.4, 1.9, 1.6), rad(11.8, -131.1, 2.1, [[0, '#bdeed6'], [0.6, '#4fae8c'], [1, '#246a54']]), true, { lw: 0.7, lc: '#246a54' });
    P.detail(ell(11.8, -131, 0.5, 0.35), rgba('#ffffff', 0.85));
    P.glow(obi, 10, -134, 9, '#ffffff', 0.35);
  }, { out: C.obiInk, lw: 1.5 });
}
// The knot at her near side (it sways on its own about its knot, BOW_KNOT), no stock ribbon bow (2026-12-08, the
// player: nothing generic): the obi's end wound into a coil like a sleeping serpent, its rounded end a little head
// tucked in the middle with a fleck of jade for a closed eye; the other end hangs below, cut to a scale's point.
export const BOW_KNOT = [24.4, -129.4];
export function bowPiece() {
  return piece('lamS:bow', [20, -150, 52, -96], (P) => {
    // the hanging end
    const hang = poly(ribbon(cr([[26, -127.6], [30.6, -120.6], [34.4, -111.6], [35.2, -103.4]], false, 4), (u) => 4.8 - u * 1.2, { n: 2, caps: false }));
    const tip = smooth([[33, -104.6], [37.4, -104.2], [35.6, -99.2]], 2);
    P.add(hang, lin(26, -128, 36, -100, [[0, C.obi], [1, C.obiD]]));
    P.add(tip, C.obiD);
    P.band(hang, [[28.6, -123.6], [32.6, -114.6], [34.4, -106]], swell(1.1, 0.1), rgba(C.obiInk, 0.45), { blur: 0.4 });
    // the coil: from the knot out round, then winding in
    const c = [35.6, -134.6];
    const coil = [[25.4, -131.6]];
    for (let k = 0; k <= 18; k++) {
      const q = k / 18;
      const a = Math.PI * 1.05 + q * Math.PI * 2.4;
      const r = 8.4 - q * 5.2;
      coil.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.92]);
    }
    const body = poly(ribbon(coil, (u) => 3.9 - u * 1.3, { n: 3 }));
    P.add(body, lin(27, -144, 44, -126, [[0, C.obiL], [0.5, C.obi], [1, C.obiD]]));
    P.band(body, coil.slice(2, 12).map(([x, y]) => [x + (c[0] - x) * 0.18, y + (c[1] - y) * 0.18 - 0.4]), swell(0.9, 0.1), rgba('#ffffff', 0.5), { blur: 0.3 });
    // its head, tucked in the middle, eye closed
    const end = coil[coil.length - 1];
    const head = ell(end[0], end[1], 2.3, 1.9, 0.3);
    P.add(head, rad(end[0] - 0.6, end[1] - 0.6, 2.6, [[0, C.obiL], [1, C.obi]]));
    P.band(head, [[end[0] - 0.6, end[1] - 0.2], [end[0] + 0.1, end[1] + 0.3], [end[0] + 0.8, end[1] - 0.1]], () => 0.34, '#2f8a6c', { n: 2 });
    const knot = smooth([[21.6, -133.4], [27.4, -133.6], [28.4, -126.4], [22.4, -125.6]], 3);
    P.add(knot, lin(22, -134, 28, -126, [[0, C.obiL], [1, C.obiD]]));
  }, { out: C.obiInk, lw: 1.5 });
}
// Her neck (on the neck bone), up into her head; the shade under her jaw.
export function neckPiece() {
  return piece('lamS:neck', [-10, -212, 10, -176], (P) => {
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
    P.glow(sl, g[0], g[1], 11, '#8aa4e0', 0.35);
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
  P.band(sl, [add2(sh, [nU, -6 * inner], [u, 2]), add2(el, [nE, -7.4 * inner]), add2(c, [nF, -8 * inner])], swell(1.6, 0.1), rgba(near ? '#8aa4e0' : C.coatL, near ? 0.6 : 0.35));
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
  P.detail(mouth, lin(...add2(c, [f, -depth]), ...add2(c, [f, depth]), [[0, '#141c3c'], [1, C.coatDD]]), { clip: sl });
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
  sh2.detail(mouth, lin(...add2(c, [f, -depth]), ...add2(c, [f, depth]), [[0, '#141c3c'], [0.3, rgba('#141c3c', 0.92)], [0.75, rgba('#141c3c', 0.35)], [1, rgba('#141c3c', 0)]]), { clip: sl });
  const L = new Painter({ out: C.coatInk, lw: 1.6 });
  L.band(sl, rimLine, () => 2.1, rgba(C.coatL, 0.95), { n: 2 });
  L.band(sl, rimLine.map((p) => add2(p, [f, 0.9])), () => 0.6, rgba('#a8bce8', 0.8), { n: 2 });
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
  return piece(`lamS:forearm:${k}`, [el[0] - 10, el[1] - 6, el[0] + 10, wr[1] + 6], (P) => {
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
  return piece(`lamS:hand:${k}:${shape}`, [wr[0] - 12, wr[1] - 8, wr[0] + 12, wr[1] + 14], (P) => {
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

// Her bathhouse's mark: a little coiled serpent, its head up at the outer end with a fleck of an eye, the body
// winding in to the tip of its tail. At cx, cy, `s` its size, `col` its ink; on her pail and her fruit milk.
function serpentMark(P, cx, cy, s, col, clip, eye = '#7fd2ae') {
  const pts = [];
  for (let k = 0; k <= 16; k++) {
    const q = k / 16;
    const a = -Math.PI * 0.35 + q * Math.PI * 2.5;
    const r = s * (1 - q * 0.7);
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  P.detail(poly(ribbon(pts, (u) => s * (0.36 - u * 0.28), { n: 3 })), col, { clip });
  const h = [cx + Math.cos(-Math.PI * 0.35) * s, cy + Math.sin(-Math.PI * 0.35) * s - s * 0.12];
  P.detail(ell(h[0], h[1], s * 0.34, s * 0.27, -0.6), col, { clip });
  P.detail(ell(h[0] + s * 0.06, h[1] - s * 0.07, s * 0.08, s * 0.08), eye, { clip });
}

// ---------- her pail, ladle and fruit milk ----------
// The pail, its middle at 0, 0, rim at y -14 (its own units are design units): `full` with hot water and her
// ladle standing in it (`ladle` false: it's out, in her hand).
export const PAIL_GRIP = [[-22.6, -6], [22.6, -6]];
export function pailPiece(full = true, ladle = full) {
  return piece(`lamS:pail:${full ? 1 : 0}${ladle ? 1 : 0}`, [-28, -44, 30, 24], (P) => {
    const body = poly(cr([[-23.4, -14], [23.4, -14], [22.4, 0], [19.6, 17], [10, 20.2], [0, 20.6], [-10, 20.2], [-19.6, 17], [-22.4, 0]], true, 3));
    if (ladle) {
      // the ladle standing in it, its handle up and out
      P.add(poly(ribbon([[6, -12], [24, -38]], () => 2.6, { n: 2 })), lin(6, -12, 24, -38, [[0, C.pailD], [1, C.pailL]]));
    }
    P.add(body, lin(-22, 0, 22, 0, [[0, C.pailD], [0.3, C.pailL], [0.55, C.pail], [1, C.pailD]]));
    for (let i = -16; i <= 16; i += 8) P.band(body, [[i, -14], [i * 0.88, 20]], () => 0.7, rgba(C.pailInk, 0.45), { n: 1 });
    // (its copper hoops stamped with a row of her scales)
    for (const y of [-6.4, 10]) {
      const hoop = poly(ribbon(cr([[-24, y - 0.6], [0, y + 1.4], [24, y - 0.6]], false, 4), () => 3.6, { n: 2, caps: false }));
      P.detail(hoop, lin(0, y - 2, 0, y + 2, [[0, C.hoopL], [1, C.hoop]]), { clip: body, stroke: rgba(C.pailInk, 0.8), slw: 0.5 });
      const sc = new Path2D();
      for (let x = -21; x <= 21; x += 3.5) {
        const yy = y + 1.4 - 2 * (x / 24) ** 2 + 0.9;
        sc.moveTo(x - 1.5, yy);
        sc.arc(x, yy, 1.5, Math.PI, 0);
      }
      P.items.push({ path: sc, line: false, strokeOnly: rgba('#8a4a2a', 0.6), slw: 0.4, clip: [body, hoop] });
    }
    // her bathhouse's mark, painted on in indigo between the hoops
    serpentMark(P, -3, 2.2, 4.2, rgba(C.coatInk, 0.88), body);
    P.band(body, [[-15, -12], [-14.4, 4], [-13, 18]], swell(2.4, 0.2), rgba('#ffffff', 0.4), { blur: 0.6 });
    const rim = ell(0, -14, 23.4, 5.6);
    P.add(rim, lin(0, -19, 0, -9, [[0, C.pailD], [1, C.pailL]]));
    P.detail(ell(0, -13.6, 20.6, 4.4), full ? lin(0, -18, 0, -9, [[0, C.waterD], [1, C.water]]) : C.pailD);
    if (full) {
      P.detail(ell(-6, -14.6, 6.4, 1.3), rgba('#ffffff', 0.8));
      P.detail(ell(8.2, -12.4, 3, 0.8), rgba('#ffffff', 0.55));
    }
    if (ladle) {
      // the ladle's cup just under the water, the handle out of it, its end carved into a curled tail
      P.add(poly(ribbon([[10.4, -16.4], [24, -38]], () => 2.6, { n: 2 })), lin(10, -16, 24, -38, [[0, C.pailD], [1, C.pailL]]));
      P.add(poly(ribbon(tailCurl([24, -38], [0.53, -0.85], 2.6), (u) => 1.3 * (1 - u) + 0.15, { n: 3 })), C.pailL);
    }
  }, { out: C.pailInk, lw: 1.6 });
}
// (a handle's end carved into a curled serpent's tail: from `a` on along `d`, curling round, `s` its size)
function tailCurl(a, d, s) {
  const n = [-d[1], d[0]];
  const pts = [a];
  for (let k = 1; k <= 8; k++) {
    const q = k / 8;
    const ang = q * Math.PI * 1.3;
    const r = s * (1 - q * 0.35);
    const f = Math.sin(ang) * r;
    const g = (1 - Math.cos(ang)) * r;
    pts.push([a[0] + d[0] * f + n[0] * g, a[1] + d[1] * f + n[1] * g]);
  }
  return pts;
}
// The ladle on its own (in her hand): the grip at 0, 0, the handle along -y to its cup.
export function ladlePiece(full = true) {
  return piece(`lamS:ladle:${full ? 1 : 0}`, [-10, -36, 10, 8], (P) => {
    P.add(poly(ribbon([[0, 6], [0, -24]], () => 2.6, { n: 2 })), lin(-1, 0, 1, 0, [[0, C.pailL], [1, C.pailD]]));
    // (its end carved into a curled tail)
    P.add(poly(ribbon(tailCurl([0, 6], [0, 1], 2.6), (u) => 1.3 * (1 - u) + 0.15, { n: 3 })), C.pailL);
    const cup = poly(cr([[-6.6, -26], [6.6, -26], [5.6, -32], [0, -33.6], [-5.6, -32]], true, 3));
    P.add(cup, lin(-6, 0, 6, 0, [[0, C.pailL], [1, C.pailD]]));
    P.detail(ell(0, -26, 6.6, 1.8), full ? C.water : C.pailD, { stroke: rgba(C.pailInk, 0.7), slw: 0.5 });
  }, { out: C.pailInk, lw: 1.5 });
}
// A bottle of fruit milk (in her hand): the grip at 0, 0, its neck along -y; her bathhouse's own label and cap.
export function milkPiece() {
  return piece('lamS:milk', [-8, -24, 8, 12], (P) => {
    const b = smooth([[-3.6, -14.4], [3.6, -14.4], [5.2, -7], [5.2, 9.6], [0, 11], [-5.2, 9.6], [-5.2, -7]], 3);
    P.add(b, lin(-5, 0, 5, 0, [[0, '#ffffff'], [1, '#e8e0ec']]));
    P.detail(poly([[-6, -3.4], [6, -3.4], [6, 11], [-6, 11]]), lin(0, -3, 0, 11, [[0, C.milk], [1, '#f49ab5']]), { clip: b });
    // her bathhouse's own label: one of her scales in cream, the coiled serpent on it in pink
    const lab = smooth([[-4, -0.6], [0, -1.8], [4, -0.6], [4, 3.4], [0, 7], [-4, 3.4]], 3);
    P.detail(lab, '#fff6e0', { clip: b, stroke: rgba('#e07a9c', 0.8), slw: 0.4 });
    serpentMark(P, 0, 2.6, 2, '#e8628c', lab, '#4fae8c');
    // the paper cap, jade, tied on with a red string
    P.add(poly(cr([[-4.2, -18.8], [4.2, -18.8], [4, -14.2], [-4, -14.2]], true, 2)), lin(0, -19, 0, -14, [[0, '#bdeed6'], [1, '#4fae8c']]), true, { lw: 1, lc: '#246a54' });
    P.band(b, [[-4.2, -14.8], [0, -14.4], [4.2, -14.8]], () => 0.6, C.cord);
    P.detail(poly(ribbon([[3.8, -14.6], [5.6, -12.4], [5.2, -10.6]], () => 0.35, { n: 2 })), C.cord);
    P.band(b, [[-3.4, -10], [-3.6, 8]], swell(1.2, 0.1), rgba('#ffffff', 0.7), { blur: 0.3 });
  }, { out: '#c06a88', lw: 1.3 });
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
  // the back: shade toward the top edge, darker diamonds with a jade light in each
  P.band(body, line.map((_, i) => side(i, -0.62)), (u) => W[Math.round(u * (M - 1))] * 0.38, rgba(C.tailD, 0.45), { n: 1 });
  for (let i = 4; i < M - 8; i += 5) {
    const c = side(i, -0.42);
    const t = T[i];
    const r = W[i] * 0.17;
    const d = poly([[c[0] - t[0] * r * 1.5, c[1] - t[1] * r * 1.5], [c[0] - t[1] * r, c[1] + t[0] * r], [c[0] + t[0] * r * 1.5, c[1] + t[1] * r * 1.5], [c[0] + t[1] * r, c[1] - t[0] * r]]);
    P.detail(d, C.tailD, { clip: body });
    P.detail(ell(c[0], c[1], r * 0.36, r * 0.36), C.tailL, { clip: body });
  }
  // the light along the top
  P.band(body, line.slice(2, M - 10).map((_, i) => side(i + 2, -0.74)), swell(Math.max(1.6, W[4] * 0.08), 0.1), rgba('#ffffff', 0.4), { n: 1 });
  // the gold ring near the curl
  const ri = M - 16;
  if (ri > 2) {
    const a = edge(ri, -1.08);
    const b = edge(ri, 1.08);
    P.add(poly(ribbon([a, b], () => 3.6, { n: 1 })), lin(...a, ...b, [[0, C.obiL], [1, C.obiD]]), true, { lc: C.obiInk, lw: 1.3 });
  }
  return P;
}
