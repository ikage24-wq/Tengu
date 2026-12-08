// The Lamia Manager's body (2026-12-08): the floor manager, painted with the bosses' kit in her design units (the
// ground at y 0, her middle at x 0, y up negative; the serpent base's units are these times K, about its middle 150,
// 214; she's drawn at 1.06 of the base, a touch taller than her staff). She wears a slate-navy happi with a fine
// pinstripe, its crisp white collar stamped with tiny scale marks (the house's rank mark), a crimson obi with a gold
// cord, her pocket watch tucked in it on a chain (she times every break), the bathhouse's key ring hanging at her hip,
// a brass name bar lettered MGR by hand; her teal tail is banded in neat pale chevrons, a brass cuff near the tip; and
// she's never without her clipboard (the top sheet headed "RENT?" and, under it, "no ♥").
//
// Parts are pieces (kit.js), each drawn on its bone by the painter (index.js); the tail is built live along the
// rig's tail bones every frame (tailItems).
import { lerp, clamp, cr, poly, smooth, ell, ribbon, swell, rgba, mixHex, lin, rad, piece, Painter } from '../bossart/kit.js';
import { pencil } from './head.js';

// design units to the base's: x 150 + K x, y 214 + K y
export const K = 0.6875;
// her joints at rest, in design units (the serpent base's, measured; each arm moved in and up by ARM_SHIFT so it hangs
// from the end of a sloped shoulder)
export const ARM_SHIFT = { N: [-2.4, -3], F: [2.4, -3] };
export const JD = {
  shF: [-17.4, -180.5], elF: [-20.6, -153.4], wrF: [-21.2, -127.2],
  shN: [17.4, -180.5], elN: [20.6, -153.4], wrN: [21.2, -127.2],
  hip: [0, -128], navel: [0, -139.3], ribs: [0, -153.6], stern: [0, -179.5], neck: [1.5, -187.6],
  serp0: [-32, -18.9], serp1: [-90.2, -14.5], serp2: [-145.5, -8.7],
};
// her head's place on her body: its middle, and how big the face units are in design units
export const HEAD_AT = [0, -227];
export const HEAD_S = 1.12;

export const C = {
  tail: '#2f8e86', tailD: '#1f6660', tailL: '#7ed0c4', tailInk: '#1d5550',
  belly: '#eef0dc', bellyD: '#c8ccb0', bellyInk: '#9aa082',
  skin: '#fbe2d4', skinL: '#fff2ea', skinD: '#efc4b4', skinDD: '#dea494', skinInk: '#b88478', nail: '#8e2a44',
  coat: '#3b3d52', coatD: '#2a2b3c', coatDD: '#1e1f2e', coatL: '#5c5f7a', coatInk: '#16172a', stripe: '#a8acc8',
  obi: '#c0384a', obiL: '#e8687a', obiD: '#8e2434', obiInk: '#641a26', gold: '#e8c25a', goldL: '#fff0b0', goldD: '#a8822a',
  collar: '#f6f6fa', collarD: '#d8d8e6', collarInk: '#8a8aa8',
  brass: '#d8b45a', brassL: '#fbe8a6', brassD: '#94702c', steel: '#d4dae4', steelD: '#8a94a6',
  board: '#a8764a', boardL: '#d4a274', boardD: '#7a5030', paper: '#fffdf6', paperD: '#ece6d6', ink: '#3a3a6a',
};
// (a cool light on her coat, and its dark inside)
const GLOW = '#c8cce8';
export const INSIDE = '#0e0f1c';

// ---------- the coat ----------
// Her coat's own print: a fine pale pinstripe, every fourth line a hair wider, with a tiny scale tick on it every so
// often (tidy, but hers). In the coat's frame; `M` maps it to where it's drawn.
function stripes(P, clip, x0, x1, y0, y1, a = 0.42, M = null) {
  let p = new Path2D();
  let q = new Path2D();
  const step = 3.4;
  for (let i = Math.floor(x0 / step); i * step < x1; i++) {
    const x = i * step;
    const dst = ((i % 4) + 4) % 4 === 0 ? q : p;
    dst.moveTo(x, y0);
    dst.lineTo(x, y1);
    // (the scale ticks: a small arc on every other wide line, staggered down it)
    if (dst === q) for (let y = y0 + ((i * 7) % 11); y < y1; y += 11) {
      q.moveTo(x - 1, y);
      q.quadraticCurveTo(x, y + 1.3, x + 1, y);
    }
  }
  if (M) {
    const a1 = new Path2D();
    a1.addPath(p, M);
    const b1 = new Path2D();
    b1.addPath(q, M);
    p = a1;
    q = b1;
  }
  P.items.push({ path: p, line: false, strokeOnly: rgba(C.stripe, a * 0.75), slw: 0.35, clip });
  P.items.push({ path: q, line: false, strokeOnly: rgba(C.stripe, a), slw: 0.6, clip });
}
// The coat body's outline (on her chest bone): sloped shoulders, slim under the arms (the sleeves make her width);
// the painter also uses it to leave the near sleeve's outline off where the sleeve lies on the coat.
export const coatBody = () => smooth([[-12, -188.2], [-5.6, -190], [5.6, -190], [12, -188.2], [16.4, -185.6], [19.8, -180.4], [21.8, -170], [21.6, -158], [22.6, -146], [24.6, -128], [0, -126.6], [-24.6, -128], [-22.6, -146], [-21.6, -158], [-21.8, -170], [-19.8, -180.4], [-16.4, -185.6]], 3);
// The coat's stripes over just the points `pts` (where they're drawn now; `M` the coat's frame now), on the coat's own
// grid, so a live piece of it runs on from the coat with no seam
function coatStripes(P, clip, pts, M, a = 0.42) {
  const inv = M.inverse();
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  for (const [x, y] of pts) {
    const q = inv.transformPoint(new DOMPoint(x, y));
    x0 = Math.min(x0, q.x);
    y0 = Math.min(y0, q.y);
    x1 = Math.max(x1, q.x);
    y1 = Math.max(y1, q.y);
  }
  stripes(P, clip, x0 - 4, x1 + 4, y0 - 4, y1 + 4, a, M);
}
// The coat's cloth: its colour, pinstripe, the shade down her far side, the cool light on her near shoulder; `mp` and
// `M` map the coat's own frame to where it's drawn (for the live shoulder caps).
function coatFabric(P, shape, mp = (p) => p, M = null, pts = null) {
  const a = mp([-20, -190]);
  const b = mp([22, -130]);
  P.add(shape, lin(a[0], a[1], b[0], b[1], [[0, C.coatL], [0.35, C.coat], [1, C.coatD]]));
  if (M && pts) coatStripes(P, shape, pts, M);
  else stripes(P, shape, -30, 30, -194, -124, 0.42);
  P.band(shape, [[-20, -182], [-21.4, -160], [-23, -130]].map(mp), swell(6, 1), rgba(C.coatDD, 0.5), { blur: 1.4 });
  const g = mp([13, -181]);
  P.glow(shape, g[0], g[1], 11, GLOW, 0.3);
}
// The shoulder caps: the coat's shoulder, from near the collar round the corner and down to under the arm, built live
// from points each skinned between her chest and her upper arm, so coat, shoulder and sleeve never come apart.
export function capItems(pts, M) {
  const P = new Painter({ out: C.coatInk, lw: 1.6 });
  const mp = ([x, y]) => {
    const q = M.transformPoint(new DOMPoint(x, y));
    return [q.x, q.y];
  };
  const cap = poly([...cr(pts.slice(0, 5), false, 4), ...pts.slice(5)]);
  coatFabric(P, cap, mp, M, pts);
  P.path = cap;
  return P;
}
// (the collar's rank marks: tiny navy scale arcs in a row down the band)
function collarMarks(P, clip, line) {
  const p = new Path2D();
  for (let i = 1; i < line.length - 1; i += 2) {
    const [x, y] = line[i];
    p.moveTo(x - 0.9, y - 0.4);
    p.quadraticCurveTo(x, y + 0.8, x + 0.9, y - 0.4);
  }
  P.items.push({ path: p, line: false, strokeOnly: rgba(C.coat, 0.85), slw: 0.4, clip });
}
// The coat's body (on her chest bone): the back collar, the crisp white collar bands crossing left over right down
// to the obi, stamped with her rank marks, a pressed crease down each side.
export function coatPiece() {
  return piece('lamM:coat', [-30, -194, 30, -124], (P) => {
    const body = coatBody();
    coatFabric(P, body);
    P.detail(smooth([[-9.6, -190.4], [0, -192.4], [9.6, -190.4], [8.6, -184.4], [0, -186.4], [-8.6, -184.4]], 3), lin(0, -192, 0, -184, [[0, C.collar], [1, C.collarD]]), { clip: body, stroke: rgba(C.collarInk, 0.8), slw: 0.6 });
    const v = poly([[-7.4, -187], [7.4, -187], [1.6, -170], [0, -168]]);
    P.detail(v, lin(0, -187, 0, -168, [[0, C.skinD], [1, C.skin]]), { clip: body });
    const under = smooth([[3.4, -188.6], [9.6, -188.4], [5.4, -170], [1.8, -158], [-2.4, -160], [1.4, -172]], 3);
    P.detail(under, lin(8, -188, 0, -160, [[0, C.collar], [1, C.collarD]]), { clip: body, stroke: rgba(C.collarInk, 0.8), slw: 0.6 });
    const over = smooth([[-9.6, -188.4], [-3.6, -188.6], [-0.4, -176], [4.4, -160], [9.4, -146], [12.4, -128], [6.4, -127], [2.4, -142], [-3.4, -158], [-7.6, -174]], 3);
    P.detail(over, lin(-8, -188, 8, -128, [[0, C.collar], [1, C.collarD]]), { clip: body, stroke: rgba(C.collarInk, 0.85), slw: 0.6 });
    collarMarks(P, over, cr([[-5.6, -184], [-2.2, -172], [2.4, -160], [6.8, -146], [9.4, -134]], false, 3));
    P.band(over, [[-8, -186], [-4.6, -174], [0.6, -160], [6.6, -146], [9.6, -132]], swell(0.8, 0.1), rgba('#ffffff', 0.9), { blur: 0.3 });
    // pressed creases, and where the coat gathers at the obi
    for (const s of [-1, 1]) P.band(body, [[s * 16, -170], [s * 14.6, -152], [s * 15.6, -136]], swell(0.6, 0.05), rgba(C.coatDD, 0.6), { blur: 0.2 });
    P.band(body, [[-24, -131], [0, -129.4], [24, -131]], swell(2, 0.4), rgba(C.coatDD, 0.5), { blur: 0.8 });
  }, { out: C.coatInk, lw: 1.6 });
}
// Her name bar (on her chest bone, far side): a brass bar, its corners rounded, "MGR" in her own sharp hand (no font:
// each stroke a centre line), a jade bead at each end, pinned dead level (of course).
const BAR = { at: [-12.8, -172] };
const LETTERS = [
  // M
  [[0, 0], [0, -3], [1, -1.2], [2, -3], [2, 0]],
  // G
  [[5.2, -2.5], [4.4, -3], [3.4, -2.6], [3, -1.5], [3.4, -0.3], [4.4, 0.05], [5.3, -0.4], [5.3, -1.4], [4.3, -1.4]],
  // R
  [[6.3, 0], [6.3, -3], [7.5, -3], [8.1, -2.4], [7.5, -1.6], [6.3, -1.6]],
  [[7.2, -1.6], [8.2, 0]],
];
export function tagPiece() {
  return piece('lamM:tag', [-22, -177, -3, -167], (P) => {
    const [cx, cy] = BAR.at;
    const bar = smooth([[cx - 7.4, cy - 2.6], [cx + 7.4, cy - 2.6], [cx + 7.4, cy + 2.6], [cx - 7.4, cy + 2.6]], 1);
    P.add(bar, lin(cx, cy - 2.6, cx, cy + 2.6, [[0, C.brassL], [0.5, C.brass], [1, C.brassD]]), true, { lw: 0.7, lc: C.brassD });
    P.band(bar, [[cx - 6.6, cy - 1.7], [cx + 6.6, cy - 1.7]], () => 0.35, rgba('#ffffff', 0.8), { n: 1 });
    const L = 0.95;
    const off = [cx - 3.9, cy + 1.45];
    for (const st of LETTERS) {
      const pts = st.map(([x, y]) => [off[0] + x * L, off[1] + y * L]);
      P.detail(poly(ribbon(pts, () => 0.32, { n: 3 })), C.coatInk, { clip: bar });
    }
    for (const s of [-1, 1]) {
      P.add(ell(cx + s * 6.2, cy, 0.9, 0.9), rad(cx + s * 6.2 - 0.3, cy - 0.3, 1, [[0, JADE_L], [1, JADE_D]]), true, { lw: 0.4, lc: JADE_D });
    }
  }, { out: C.brassD, lw: 0.7 });
}
const JADE_L = '#bdeed6';
const JADE_D = '#2f8a6c';
// The coat's skirt (on her hip bone): straight and neat over her hips, the pinstripe, a deep navy band at the hem, the
// front panels' overlap; her watch chain swags across it from the obi.
export function skirtPiece() {
  return piece('lamM:skirt', [-42, -146, 42, -82], (P) => {
    const sk = smooth([[-23.6, -142], [23.6, -142], [28, -126], [31.4, -108], [33.6, -90], [16, -88], [2, -87.6], [-14, -88], [-33.6, -90], [-31.4, -108], [-28, -126]], 3);
    P.add(sk, lin(-30, -140, 34, -86, [[0, C.coatL], [0.3, C.coat], [1, C.coatD]]));
    stripes(P, sk, -42, 42, -146, -82, 0.42);
    // the hem band
    const hem = poly([...cr([[-36, -96.4], [0, -94], [36, -96.4]], false, 4), ...cr([[36, -86], [0, -84.6], [-36, -86]], false, 4)]);
    P.detail(hem, lin(0, -97, 0, -85, [[0, C.coatD], [1, C.coatDD]]), { clip: sk });
    P.band(sk, [[-34, -96.4], [0, -94], [34, -96.4]], () => 0.5, rgba(C.stripe, 0.7), { n: 3 });
    // the front panel's edge, overlapping left over right
    P.band(sk, [[10.4, -140], [11.6, -118], [12.6, -90]], swell(0.7, 0.05), rgba(C.coatInk, 0.8), { n: 3 });
    P.band(sk, [[11.6, -140], [12.8, -118], [13.8, -90]], swell(0.5, 0.05), rgba(C.coatL, 0.6), { n: 3 });
    P.band(sk, [[-27, -124], [-30, -106], [-32, -94]], swell(4.4, 0.4), rgba(C.coatDD, 0.5), { blur: 1 });
    P.glow(sk, 20, -128, 10, GLOW, 0.3);
    // the watch chain: from the watch at the obi's near side, swagging down across the skirt to a clip at the front
    const chain = cr([[17, -126], [12, -116.6], [5, -114], [-1.4, -118.6], [-4, -126]], false, 6);
    const links = new Path2D();
    for (let i = 0; i < chain.length; i += 2) {
      const [x, y] = chain[i];
      links.moveTo(x + 0.6, y);
      links.ellipse(x, y, 0.6, 0.45, i * 0.4, 0, Math.PI * 2);
    }
    P.items.push({ path: links, line: false, strokeOnly: C.goldD, slw: 0.7, clip: null });
    P.items.push({ path: links, line: false, strokeOnly: C.gold, slw: 0.35, clip: null });
  }, { out: C.coatInk, lw: 1.6 });
}
// The obi (on her waist bone): crimson, two fine gold cords round it twisted into a rope, a brass clasp at the
// front, the pocket watch tucked in at her near side, only its crown and the top of its case showing.
export function obiPiece(watch = true) {
  return piece(watch ? 'lamM:obi' : 'lamM:obi:out', [-30, -146, 30, -116], (P) => {
    const obi = smooth([[-25.6, -138.4], [0, -139.6], [25.6, -138.4], [26.4, -121.4], [0, -120], [-26.4, -121.4]], 2);
    P.add(obi, lin(0, -139, 0, -120, [[0, C.obiL], [0.4, C.obi], [1, C.obiD]]));
    // (the twisted gold cord)
    for (const y of [-130.4]) {
      P.band(obi, [[-27, y], [0, y - 0.4], [27, y]], () => 1.6, C.goldD);
      const tw = new Path2D();
      for (let x = -26; x < 26; x += 1.4) {
        tw.moveTo(x, y + 0.6);
        tw.lineTo(x + 0.9, y - 0.8);
      }
      P.items.push({ path: tw, line: false, strokeOnly: C.goldL, slw: 0.45, clip: obi });
    }
    P.band(obi, [[-27, -136], [0, -137], [27, -136]], () => 0.6, rgba(C.obiD, 0.9));
    P.band(obi, [[-27, -124], [0, -123.2], [27, -124]], () => 0.6, rgba(C.obiD, 0.9));
    P.band(obi, [[-24, -138], [-25.4, -130], [-24, -122]], swell(5, 0.5), rgba(C.obiInk, 0.35), { blur: 1 });
    P.glow(obi, 10, -134, 9, '#ffffff', 0.3);
    // the brass clasp: a rounded bar with a serpent's coil pressed into it
    const cl = smooth([[-5.4, -133.4], [-1.6, -133.4], [-1.6, -127.4], [-5.4, -127.4]], 1);
    P.add(cl, lin(-3.5, -133.4, -3.5, -127.4, [[0, C.brassL], [1, C.brassD]]), true, { lw: 0.6, lc: C.brassD });
    P.items.push({ path: (() => { const p = new Path2D(); p.arc(-3.5, -130.4, 1.6, 0.3, Math.PI * 1.8); p.arc(-3.5, -130.4, 0.7, Math.PI * 1.8, Math.PI * 0.4, true); return p; })(), line: false, strokeOnly: C.brassD, slw: 0.4, clip: cl });
    // the watch, tucked in, its crown and bow up out of the obi (not while it's out in her hand)
    if (watch) P.add(ell(17.4, -138.6, 3.6, 2), lin(14, -140.6, 21, -136.6, [[0, C.goldL], [0.5, C.gold], [1, C.goldD]]), true, { lw: 0.6, lc: C.goldD });
    if (watch) P.add(ell(17.4, -141.6, 0.9, 1), C.gold, true, { lw: 0.5, lc: C.goldD });
    if (watch) P.items.push({ path: (() => { const p = new Path2D(); p.ellipse(17.4, -143, 1.5, 1.3, 0, 0, Math.PI * 2); return p; })(), line: false, strokeOnly: C.goldD, slw: 0.5, clip: null });
    if (watch) P.band(obi, [[13, -137], [21.6, -137]], () => 0.6, rgba(C.obiInk, 0.6), { n: 1 });
  }, { out: C.obiInk, lw: 1.5 });
}
// The bathhouse's key ring at her near hip (it swings about its hook, BOW_KNOT, a beat behind her; the painter
// springs it): a brass ring, four keys of different cuts, each bow a little serpent's head, one red tag.
export const BOW_KNOT = [24.6, -129];
export function bowPiece() {
  return piece('lamM:keys', [16, -134, 38, -96], (P) => {
    // the hook over the obi
    P.add(poly(ribbon([[24.6, -134], [26, -131], [25.2, -127.6]], () => 1.2, { n: 3 })), lin(24, -134, 26, -127, [[0, C.steel], [1, C.steelD]]), true, { lw: 0.5, lc: C.steelD });
    // the ring
    const ring = new Path2D();
    ring.ellipse(25.6, -121.4, 4.6, 4.2, 0, 0, Math.PI * 2);
    P.items.push({ path: ring, line: false, strokeOnly: C.brassD, slw: 1.5, clip: null });
    P.items.push({ path: ring, line: false, strokeOnly: C.brass, slw: 0.8, clip: null });
    // the keys, hanging from the bottom of the ring, fanned
    const keys = [[-0.34, 14, C.brass, C.brassD], [-0.08, 17, C.steel, C.steelD], [0.2, 15.4, C.brass, C.brassD], [0.46, 12, '#e0a080', '#a8603a']];
    keys.forEach(([ang, len, col, dk], i) => {
      const bx = 25.6 + Math.sin(ang) * 4;
      const by = -117.4;
      const T = (u, v) => [bx + Math.sin(ang) * u + Math.cos(ang) * v, by + Math.cos(ang) * u - Math.sin(ang) * v];
      // the bow: a little serpent's head, a jade eye
      const bow = smooth([T(0, -1.8), T(1.2, -2.4), T(3.4, -1.6), T(4, 0), T(3.4, 1.6), T(1.2, 2.4), T(0, 1.8)], 2);
      P.add(bow, lin(...T(0, -2), ...T(4, 2), [[0, mixHex(col, '#ffffff', 0.4)], [1, col]]), true, { lw: 0.5, lc: dk });
      P.detail(ell(...T(2.2, 0.9), 0.4, 0.4), JADE_D);
      // the blade, its bit cut its own way
      const blade = poly([T(4, -0.7), T(len, -0.7), T(len, 0.7), T(4, 0.7)]);
      P.add(blade, col, true, { lw: 0.5, lc: dk });
      const bits = [[len - 3, 1.8], [len - 1.4, 1.2], [len - 5 - i, 1.5]];
      for (const [u, h] of bits) P.add(poly([T(u - 0.6, 0.6), T(u + 0.6, 0.6), T(u + 0.6, 0.6 + h), T(u - 0.6, 0.6 + h)]), col, true, { lw: 0.4, lc: dk });
    });
    // a red tag, "1F" by strokes
    const tg = smooth([[28.6, -120], [33.4, -118.4], [32.4, -112.4], [27.6, -114]], 1);
    P.add(tg, lin(28, -120, 33, -112, [[0, '#e86070'], [1, '#b02c44']]), true, { lw: 0.5, lc: '#7a1a2c' });
    P.detail(poly(ribbon([[29.6, -118.2], [29.2, -115.2]], () => 0.3, { n: 1 })), '#fff4f4', { clip: tg });
    P.detail(poly(ribbon([[31.6, -117.4], [30.6, -117.6], [30.2, -114.6]], () => 0.3, { n: 2 })), '#fff4f4', { clip: tg });
    P.detail(poly(ribbon([[30.4, -116.2], [31.2, -116]], () => 0.3, { n: 1 })), '#fff4f4', { clip: tg });
  }, { out: C.brassD, lw: 0.6 });
}
// Her neck (on the neck bone), up into her head; the shade under her jaw.
export function neckPiece() {
  return piece('lamM:neck', [-10, -214, 10, -176], (P) => {
    const nk = smooth([[-4.4, -211], [4.4, -211], [5, -191], [6.4, -181.6], [0, -178.6], [-6.4, -181.6], [-5, -191]], 3);
    P.add(nk, lin(-5, 0, 6, 0, [[0, C.skinD], [0.6, C.skin], [1, C.skinL]]));
    P.band(nk, [[-6, -202], [0, -199], [6, -202]], swell(4, 0.5), rgba(C.skinDD, 0.55), { blur: 1 });
    P.band(nk, [[-4, -195], [-4.4, -185]], swell(0.8, 0.05), rgba(C.skinDD, 0.4), { blur: 0.4 });
  }, { out: C.skinInk, lw: 1.4 });
}

// ---------- arms ----------
const alongArm = (a, b) => {
  const d = [b[0] - a[0], b[1] - a[1]];
  const L = Math.hypot(...d) || 1;
  const t = [d[0] / L, d[1] / L];
  const n = [-t[1], t[0]];
  return (u, v) => [a[0] + t[0] * u * L + n[0] * v, a[1] + t[1] * u * L + n[1] * v];
};
const nrm = ([x, y]) => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
const add2 = (p, ...vs) => vs.reduce((q, [v, k]) => [q[0] + v[0] * k, q[1] + v[1] * k], p);
// The sleeve, built live every frame from where the shoulder, elbow and wrist are now: narrower than the staff's
// (a manager's sleeves are kept neat), its mouth turning with the forearm and opening as the elbow bends, the white
// cuff band round its rim; the lower corner hangs a little as the arm lifts. Her pinstripe rides with the upper arm.
// `yoke`: where the shoulder's shared points are now (skinned by the painter).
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
  const wS = 6.2;
  const wE = 8.4;
  const wO = 8.6 + 2.4 * open;
  const depth = 2 + 2.6 * open;
  const c = add2(el, [f, 6 - 2 * open], [u, 1.2]);
  const droop = 1.6 + 2.2 * raise;
  const cornerP = add2(c, [nF, wO]);
  const cornerM = add2(c, [nF, -wO]);
  if (cornerP[1] > cornerM[1]) cornerP[1] += droop;
  else cornerM[1] += droop;
  const rim = add2(c, [f, depth * 0.9]);
  const o = near ? -1 : 1;
  const sx = near ? 1 : -1;
  const lift = clamp(1 - u[1], 0, 1) * clamp(0.5 + u[0] * sx * 2, 0, 1);
  const pit = add2(sh, [nU, -o * (wS + wE) / 2], [u, 13]);
  const under = [pit[0] + (yoke.under[0] - pit[0]) * lift, pit[1] + (yoke.under[1] - pit[1]) * lift];
  const elIn = add2(el, [nE, -o * wE * 0.86]);
  const d = Math.hypot(under[0] - elIn[0], under[1] - elIn[1]);
  const sag = [(under[0] + elIn[0]) / 2, (under[1] + elIn[1]) / 2 + 0.12 * d * lift];
  const up = 8 * clamp(-u[1], 0, 1);
  const a1 = add2(sh, [nU, o * wS], [u, 1.2 + up]);
  const inw = clamp((-u[0] * sx) / 0.45, 0, 1);
  const bIn = inw * inw * (3 - 2 * inw);
  const mixP = (a, b) => [a[0] + (b[0] - a[0]) * bIn, a[1] + (b[1] - a[1]) * bIn];
  const pitTop = add2(sh, [nU, -o * (wS + 2)], [u, 1]);
  const collar = mixP(yoke.collar, yoke.collarIn);
  const lead = mixP(yoke.lead, [(pitTop[0] + yoke.collarIn[0]) / 2, (pitTop[1] + yoke.collarIn[1]) / 2]);
  const innerP = mixP(yoke.inner, pitTop);
  const dc = [a1[0] - collar[0], a1[1] - collar[1]];
  const corner = [(a1[0] + collar[0]) / 2 + dc[1] * sx * 0.08, (a1[1] + collar[1]) / 2 - dc[0] * sx * 0.08];
  const pts = [
    corner, a1, add2(sh, [nU, o * (wS + 0.5)], [u, 4.4 + up * 0.8]), add2(sh, [nU, o * (wS + wE) / 2], [u, 13]), add2(el, [nE, o * wE]),
    o > 0 ? cornerP : cornerM, rim, o > 0 ? cornerM : cornerP,
    elIn, sag, under, innerP, lead, collar,
  ];
  const ring = cr(pts, true, 4);
  const sl = poly(ring);
  const topEdge = new Path2D();
  [...ring.slice((pts.length - 1) * 4), ...ring.slice(0, 9)].forEach(([x, y], i) => (i ? topEdge.lineTo(x, y) : topEdge.moveTo(x, y)));
  const inner = near ? 1 : -1;
  if (near) {
    // (the near sleeve is cut from the coat's own cloth, its stripe laid as the coat's, riding with the upper arm)
    const M = yoke.armM;
    const mp = ([x, y]) => {
      const q = M.transformPoint(new DOMPoint(x, y));
      return [q.x, q.y];
    };
    const ga = mp([-20, -190]);
    const gb = mp([22, -130]);
    P.add(sl, lin(ga[0], ga[1], gb[0], gb[1], [[0, C.coatL], [0.35, C.coat], [1, C.coatD]]));
    coatStripes(P, sl, ring, M);
    const g = mp([13, -181]);
    P.glow(sl, g[0], g[1], 11, GLOW, 0.3);
  } else {
    P.add(sl, lin(...add2(sh, [nU, -8 * inner]), ...add2(el, [nU, 8 * inner]), [[0, C.coat], [0.45, C.coatD], [1, C.coatDD]]));
    const M = new DOMMatrix([nU[0], nU[1], u[0], u[1], sh[0], sh[1]]);
    stripes(P, sl, -16, 18, -10, 46, 0.3, M);
  }
  if (!near) P.band(sl, [add2(sh, [nU, (wS - 0.8) * inner], [u, 8]), add2(el, [nE, (wE - 0.9) * inner]), add2(inner > 0 ? cornerP : cornerM, [nF, -0.9 * inner])], (q) => 1.9 * Math.min(1, q * 2.2), rgba(C.coatDD, 0.6), { n: 4, blur: 0.7 });
  if (lift > 0.05) P.band(sl, [elIn, sag, under], swell(2.2 * lift, 0.2), rgba(C.coatDD, 0.55 * lift), { blur: 0.8 });
  P.band(sl, [add2(sh, [nU, -6 * inner], [u, 2]), add2(el, [nE, -6.6 * inner]), add2(c, [nF, -7 * inner])], swell(1.4, 0.1), rgba(near ? GLOW : C.coatL, near ? 0.45 : 0.3));
  P.band(sl, [add2(sh, [u, 8]), add2(el, [u, -1]), add2(c, [f, -1])], swell(1.1, 0.05), rgba(C.coatDD, 0.4));
  if (open > 0.15) {
    const side = Math.sign(u[0] * f[1] - u[1] * f[0]) || 1;
    for (const k of [0, 1]) {
      const q = add2(el, [nE, side * (4 + k * 2.4)], [u, -1.6 - k * 2]);
      P.band(sl, [add2(q, [u, -1.4]), add2(q, [nE, -side * 2.2]), add2(q, [u, 1.6], [nE, -side * 3.8])], swell(0.65 * open, 0.02), rgba(C.coatDD, 0.7 * open));
    }
  }
  const mouth = ell(c[0], c[1], wO, depth, Math.atan2(nF[1], nF[0]));
  P.detail(mouth, lin(...add2(c, [f, -depth]), ...add2(c, [f, depth]), [[0, INSIDE], [1, C.coatDD]]), { clip: sl });
  const rimLine = [];
  for (let i = 0; i <= 10; i++) {
    const q = Math.PI * (i / 10);
    rimLine.push(add2(c, [nF, Math.cos(q) * wO], [f, Math.sin(q) * depth]));
  }
  const sh2 = new Painter({ out: C.coatInk, lw: 1.6 });
  sh2.detail(mouth, lin(...add2(c, [f, -depth]), ...add2(c, [f, depth]), [[0, INSIDE], [0.3, rgba(INSIDE, 0.92)], [0.75, rgba(INSIDE, 0.35)], [1, rgba(INSIDE, 0)]]), { clip: sl });
  // (her cuffs: a crisp white band round the rim, like her collar)
  const L = new Painter({ out: C.coatInk, lw: 1.6 });
  L.band(sl, rimLine, () => 2.2, rgba(C.collar, 0.98), { n: 2 });
  L.band(sl, rimLine.map((p) => add2(p, [f, -1])), () => 0.4, rgba(C.collarInk, 0.8), { n: 2 });
  Object.assign(P, { mouth, body: sl, topEdge, inside: sh2, lip: L, mouthAt: add2(c, [f, 0.8]), exitAt: add2(c, [f, depth + 3]) });
  return P;
}
const FOREARM = {};
export function forearmPath(k) {
  if (FOREARM[k]) return FOREARM[k];
  const A = alongArm(JD[`el${k}`], JD[`wr${k}`]);
  return (FOREARM[k] = poly(ribbon([A(-0.05, 0), A(0.5, 0), A(1.02, 0)], (u) => lerp(8, 6.2, u), { n: 6 })));
}
export function forearmPiece(k) {
  const near = k === 'N';
  const el = JD[`el${k}`];
  const wr = JD[`wr${k}`];
  const A = alongArm(el, wr);
  return piece(`lamM:forearm:${k}`, [el[0] - 10, el[1] - 6, el[0] + 10, wr[1] + 6], (P) => {
    const arm = forearmPath(k);
    P.add(arm, lin(el[0] + 4, 0, el[0] - 4, 0, [[0, near ? C.skinL : C.skin], [0.5, near ? C.skin : C.skinD], [1, C.skinD]]));
    P.band(arm, [A(0.1, -3), A(0.6, -2.6), A(1, -2.2)], swell(1.3, 0.1), rgba(C.skinDD, 0.45), { blur: 0.4 });
  }, { out: C.skinInk, lw: 1.4 });
}
// Her hands (on the hand bone, from the wrist), each a named shape, slim fingers, short neat plum nails:
//   rest   relaxed, the fingers loosely together
//   grip   closed round a handle (the clipboard's edge, the watch, the keys)
//   open   spread (a shrug, a stop)
//   point  the index finger out, straight at you, the rest curled
//   pinch  thumb and two fingers together (holding the pencil, the memo, the watch's bow)
export const HANDS = ['rest', 'grip', 'open', 'point', 'pinch'];
export function handPiece(k, shape) {
  const near = k === 'N';
  const wr = JD[`wr${k}`];
  const el = JD[`el${k}`];
  const A = alongArm(el, wr);
  const L = Math.hypot(wr[0] - el[0], wr[1] - el[1]);
  const s = near ? -1 : 1;
  const H = (u, v) => A(1 + u / L, v * s);
  return piece(`lamM:hand:${k}:${shape}`, [wr[0] - 14, wr[1] - 8, wr[0] + 14, wr[1] + 16], (P) => {
    const fill = lin(wr[0] + 4, wr[1], wr[0] - 4, wr[1] + 8, [[0, near ? C.skinL : C.skin], [1, near ? C.skin : C.skinD]]);
    const crease = rgba(C.skinDD, 0.85);
    const nail = (u, v, ang = 0) => P.detail(ell(...H(u, v), 0.85, 0.6, ang), C.nail);
    let palm;
    const thumb = (pts, w) => {
      const th = poly(ribbon(pts, w, { n: 3 }));
      P.add(th, fill);
      P.band(th, pts.map((p) => [p[0], p[1]]), swell(1, 0.1), rgba(C.skinDD, 0.4));
    };
    if (shape === 'grip') {
      palm = smooth([H(0, -3.2), H(1.6, -4.2), H(5.2, -4), H(7.2, -2), H(7.4, 1.6), H(5.4, 3.4), H(1.4, 3.4), H(0, 2.8)], 3);
      P.add(palm, fill);
      for (let i = 0; i < 3; i++) P.band(palm, [H(5, -1.6 + i * 1.5), H(7.2, -1.4 + i * 1.5)], swell(0.5, 0.05), crease);
      for (let i = 0; i < 3; i++) nail(6.4, -1.2 + i * 1.5);
      thumb([H(1.6, -3.8), H(4.4, -4.4), H(6.2, -3)], swell(2.2, 1.1));
    } else if (shape === 'open') {
      palm = smooth([H(0, -3), H(2.6, -3.6), H(5.2, -3.4), H(5.8, 0), H(5.2, 3.4), H(2.4, 3.6), H(0, 2.8)], 3);
      for (const [ang, len] of [[-0.4, 5.4], [-0.12, 6.2], [0.16, 6], [0.44, 5]]) {
        const b = H(4.2, Math.sin(ang) * 4.4);
        const tip = H(5 + Math.cos(ang) * len, Math.sin(ang) * (5 + len));
        P.add(poly(ribbon([b, tip], (q) => 1.9 - q * 0.4, { n: 2 })), fill);
        nail(4.6 + Math.cos(ang) * len, Math.sin(ang) * (4.6 + len), ang);
      }
      P.add(poly(ribbon([H(1.2, -3), H(3.4, -6.8), H(4.6, -8.4)], (q) => 2.2 - q * 0.5, { n: 3 })), fill);
      P.add(palm, fill);
    } else if (shape === 'point') {
      palm = smooth([H(0, -3.2), H(2, -4), H(5.2, -3.4), H(6.4, -0.6), H(5.4, 3), H(1.6, 3.4), H(0, 2.8)], 3);
      P.add(poly(ribbon([H(4.4, -2.4), H(12, -2.8)], (q) => 1.9 - q * 0.4, { n: 2 })), fill);
      nail(11.4, -2.8);
      P.add(palm, fill);
      for (let i = 0; i < 2; i++) P.band(palm, [H(4.6, -0.2 + i * 1.5), H(6.2, 0 + i * 1.5)], swell(0.5, 0.05), crease);
      thumb([H(1.6, -3.4), H(4.2, -4.4), H(5.8, -3.2)], swell(2, 1));
    } else if (shape === 'pinch') {
      // thumb and the first two fingers meeting at a point just past the hand, the other two curled
      palm = smooth([H(0, -3.2), H(2.2, -4), H(5.4, -3.2), H(6.6, -0.4), H(5.6, 3), H(1.6, 3.4), H(0, 2.8)], 3);
      P.add(poly(ribbon([H(4.6, -2.6), H(8.6, -2.4), H(10.2, -1)], (q) => 1.8 - q * 0.4, { n: 3 })), fill);
      P.add(poly(ribbon([H(4.8, -0.8), H(8.8, 0.2), H(10, -0.6)], (q) => 1.7 - q * 0.4, { n: 3 })), fill);
      nail(9.6, -1.4);
      P.add(palm, fill);
      for (let i = 0; i < 2; i++) P.band(palm, [H(4.8, 1 + i * 1.2), H(6.2, 1.2 + i * 1.2)], swell(0.45, 0.05), crease);
      thumb([H(1.4, -3.4), H(5, -4.6), H(9.4, -2.6)], swell(2, 0.9));
    } else {
      palm = smooth([H(0, -3), H(2.4, -3.8), H(6, -3.2), H(8.6, -1.4), H(9, 1), H(7.4, 2.8), H(2.6, 3.6), H(0, 2.8)], 3);
      P.add(palm, fill);
      for (const v of [-1.6, 0, 1.6]) P.band(palm, [H(5.6, v), H(8.2, v + 0.2)], swell(0.45, 0.05), crease);
      nail(8.4, 0.4);
      thumb([H(1.2, -3.2), H(4, -4.6), H(5.8, -4)], (q) => 2.1 - q * 0.5);
    }
    P.glow(palm, ...H(3, -1.4), 4, '#ffffff', near ? 0.4 : 0.15);
  }, { out: C.skinInk, lw: 1.3 });
}

// ---------- her clipboard ----------
// Her clipboard (the painter carries it as her "pail", the clan's word for whatever she carries), its middle at 0, 0:
// a warm hardboard with a rounded steel clip at the top, its lever a coiled serpent's tail, a jade bead; the top sheet
// ruled, headed "RENT?" in her hand, under it "no" and a heart, then a checklist of four lines (`ticks` of them ticked).
// Her far hand grips its lower edge at PAIL_GRIP[1], her near hand its other side at PAIL_GRIP[0].
export const PAIL_GRIP = [[12.4, 4], [-12.4, 4]];
const RENT = [
  // R
  [[0, 0], [0, -3], [1.3, -3], [1.9, -2.3], [1.3, -1.6], [0, -1.6]], [[1, -1.6], [2, 0]],
  // E
  [[4, -3], [2.8, -3], [2.8, 0], [4, 0]], [[2.8, -1.5], [3.7, -1.5]],
  // N
  [[4.8, 0], [4.8, -3], [6.4, 0], [6.4, -3]],
  // T
  [[7.2, -3], [9.2, -3]], [[8.2, -3], [8.2, 0]],
  // ?
  [[9.9, -2.4], [10.4, -3.05], [11.2, -2.9], [11.3, -2.1], [10.6, -1.4], [10.6, -0.8]], [[10.6, 0], [10.62, 0.05]],
];
const NO = [[[0, 0], [0, -1.8], [0.3, -2], [1.2, -1.9], [1.4, -1.2], [1.4, 0]], [[2.8, -1.9], [2.2, -1.6], [2.1, -0.4], [2.8, 0.05], [3.5, -0.4], [3.4, -1.6], [2.8, -1.9]]];
export function pailPiece(ticks = 2) {
  const n = Math.max(0, Math.min(4, Math.round(ticks)));
  return piece(`lamM:clip:${n}`, [-16, -22, 16, 20], (P) => {
    const board = smooth([[-12.4, -17], [12.4, -17], [12.4, 17], [-12.4, 17]], 2);
    P.add(board, lin(-12, -17, 12, 17, [[0, C.boardL], [0.4, C.board], [1, C.boardD]]), true, { lw: 1.2, lc: '#5a3820' });
    P.band(board, [[-11, -15.6], [-11.4, 15.6]], () => 0.6, rgba('#ffffff', 0.35), { n: 1 });
    // the paper
    const paper = poly([[-10.2, -14.4], [10.4, -14.6], [10.6, 15.4], [-10.4, 15.6]]);
    P.add(paper, lin(0, -14, 0, 15, [[0, '#ffffff'], [0.6, C.paper], [1, C.paperD]]), true, { lw: 0.5, lc: rgba('#8a7a5a', 0.8) });
    // (a second sheet peeking out under it, a little crooked)
    P.detail(poly([[9.6, 15.4], [11, 15.2], [11.4, 16.6], [9.8, 16.8]]), C.paperD);
    for (let y = -2; y < 15; y += 3.4) P.band(paper, [[-9, y], [9.4, y]], () => 0.22, rgba('#8ab4d8', 0.7), { n: 1 });
    P.band(paper, [[-6.4, -14], [-6.4, 15]], () => 0.22, rgba('#e8808a', 0.6), { n: 1 });
    // RENT? in her sharp hand, underlined twice
    const ink = (strokes, [ox, oy], L, w = 0.34, col = C.ink) => {
      for (const st of strokes) {
        const pts = st.map(([x, y]) => [ox + x * L, oy + y * L]);
        P.detail(poly(ribbon(pts, () => w, { n: 3 })), col, { clip: paper });
      }
    };
    ink(RENT, [-5.6, -7.6], 0.95);
    P.band(paper, [[-5.8, -6.4], [5.4, -6.6]], () => 0.28, C.ink, { n: 1 });
    P.band(paper, [[-5.4, -5.6], [4.6, -5.8]], () => 0.22, C.ink, { n: 1 });
    // "no" and a heart, smaller, in red
    ink(NO, [-5, -2.6], 0.8, 0.3, '#c0384a');
    const hx = 0.6;
    const hy = -3.4;
    P.detail(poly(cr([[hx, hy + 1.4], [hx - 1.3, hy], [hx - 0.9, hy - 0.9], [hx, hy - 0.4], [hx + 0.9, hy - 0.9], [hx + 1.3, hy]], true, 3)), '#e0506a', { clip: paper });
    // the checklist: four boxes, scribbled lines, `n` ticked
    for (let i = 0; i < 4; i++) {
      const y = 1.6 + i * 3.4;
      const bx = poly([[-8.8, y - 1.2], [-6.6, y - 1.2], [-6.6, y + 1], [-8.8, y + 1]]);
      P.items.push({ path: bx, line: false, strokeOnly: C.ink, slw: 0.3, clip: paper });
      const sc = [];
      for (let k = 0; k <= 6; k++) sc.push([-5 + k * (11 - i * 1.6) / 6, y + Math.sin(k * 2.3 + i) * 0.35]);
      P.band(paper, sc, () => 0.24, rgba(C.ink, 0.75), { n: 1 });
      if (i < n) P.band(paper, [[-8.8, y - 0.2], [-7.8, y + 1], [-5.8, y - 2.4]], () => 0.42, '#c0384a', { n: 2 });
    }
    // the clip: a rounded steel plate, its lever a coiled tail with a jade bead at the coil
    const plate = smooth([[-6.4, -19.4], [6.4, -19.4], [7, -13.6], [-7, -13.6]], 2);
    P.add(plate, lin(0, -19.4, 0, -13.6, [[0, '#ffffff'], [0.4, C.steel], [1, C.steelD]]), true, { lw: 0.7, lc: '#5a6478' });
    P.band(plate, [[-5.6, -18.4], [5.6, -18.4]], () => 0.4, rgba('#ffffff', 0.9), { n: 1 });
    const lever = new Path2D();
    lever.moveTo(-4, -19.2);
    lever.bezierCurveTo(-3, -22.6, 3, -22.6, 3.4, -20.2);
    lever.arc(2.2, -20.4, 1.2, 0, Math.PI * 1.6, false);
    P.items.push({ path: lever, line: false, strokeOnly: '#5a6478', slw: 1.4, clip: null });
    P.items.push({ path: lever, line: false, strokeOnly: C.steel, slw: 0.7, clip: null });
    P.add(ell(2.2, -20.4, 0.8, 0.8), rad(1.9, -20.7, 1, [[0, JADE_L], [1, JADE_D]]), true, { lw: 0.3, lc: JADE_D });
  }, { out: '#5a3820', lw: 1.2 });
}
// ---------- what she holds in her hand ----------
// her pencil (the grip at 0, 0, its point along -y)
export function pencilPiece() {
  return piece('lamM:pencil', [-3, -22, 3, 6], (P) => {
    pencil(P, [0, -20], [0, 4.4], 2.1);
  }, { out: '#6a4a24', lw: 1 });
}
// her pocket watch, open in her palm (the grip at 0, 0, its face up along -y): a gold case, the lid open behind, a
// cream face with her serpent mark at twelve and two thin hands, the chain trailing
export function watchPiece() {
  return piece('lamM:watch', [-10, -16, 10, 6], (P) => {
    P.add(ell(-1.4, -9.4, 5.4, 5.6), lin(-6, -15, 4, -4, [[0, C.goldL], [0.5, C.gold], [1, C.goldD]]), true, { lw: 0.7, lc: C.goldD });
    P.detail(ell(-1.4, -9.4, 4.4, 4.6), C.goldD);
    P.add(ell(0.6, -7.6, 5, 5), lin(-4, -12, 5, -3, [[0, C.goldL], [0.5, C.gold], [1, C.goldD]]), true, { lw: 0.7, lc: C.goldD });
    const fc = ell(0.6, -7.6, 3.9, 3.9);
    P.add(fc, rad(0, -8.4, 4.4, [[0, '#ffffff'], [1, '#f2e8d0']]), true, { lw: 0.4, lc: C.goldD });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      P.band(fc, [[0.6 + Math.sin(a) * 3.1, -7.6 - Math.cos(a) * 3.1], [0.6 + Math.sin(a) * 3.6, -7.6 - Math.cos(a) * 3.6]], () => (i % 3 ? 0.18 : 0.32), C.ink, { n: 1 });
    }
    P.band(fc, [[0.6, -7.6], [0.6, -10.4]], () => 0.32, C.ink, { n: 1 });
    P.band(fc, [[0.6, -7.6], [2.6, -6.6]], () => 0.26, C.ink, { n: 1 });
    P.detail(ell(0.6, -7.6, 0.4, 0.4), '#c0384a');
    P.add(ell(0.6, -13, 0.9, 0.9), C.gold, true, { lw: 0.4, lc: C.goldD });
    P.detail(poly(ribbon([[0.6, -13.8], [-1.6, -15], [-3, -13.6]], () => 0.5, { n: 2 })), C.goldD);
  }, { out: C.goldD, lw: 0.7 });
}
// a memo slip torn off her pad, folded once (in her hand: the grip at 0, 0, the slip along -y), a scribble and a stamp
export function memoPiece() {
  return piece('lamM:memo', [-7, -16, 7, 4], (P) => {
    const sl = poly(cr([[-4.6, -14], [4.6, -14.6], [5, 1], [-4.4, 1.6]], true, 1));
    P.add(sl, lin(0, -14, 0, 1, [[0, '#ffffff'], [1, '#fff2c8']]), true, { lw: 0.5, lc: '#a89a6a' });
    for (const y of [-11, -8.6, -6.2]) P.band(sl, [[-3.4, y], [-1, y - 0.5], [1.6, y + 0.3], [3.4, y - 0.2]], () => 0.24, C.ink, { n: 2 });
    P.add(ell(1.4, -2.6, 2, 2), rgba('#c0384a', 0.25), false);
    P.items.push({ path: ell(1.4, -2.6, 2, 2), line: false, strokeOnly: rgba('#c0384a', 0.85), slw: 0.35, clip: null });
    P.band(sl, [[0.4, -2.6], [1.4, -1.6], [2.6, -3.8]], () => 0.3, '#c0384a', { n: 2 });
  }, { out: '#a89a6a', lw: 0.5 });
}
// a loose sheet (flying out of her clipboard): `i` which scribbles
export function sheetPiece(i = 0) {
  return piece(`lamM:sheet:${i % 3}`, [-9, -11, 9, 11], (P) => {
    const sh = poly([[-7.4, -9.6], [7.6, -9.8], [7.8, 9.8], [-7.6, 10]]);
    P.add(sh, lin(0, -10, 0, 10, [[0, '#ffffff'], [1, C.paperD]]), true, { lw: 0.5, lc: rgba('#8a7a5a', 0.9) });
    for (let y = -6 + (i % 3); y < 9; y += 3) P.band(sh, [[-6, y], [6.4, y]], () => 0.2, rgba('#8ab4d8', 0.7), { n: 1 });
    for (let k = 0; k < 3; k++) P.band(sh, [[-5, -6 + k * 3 + (i % 2)], [-1, -6.4 + k * 3], [3 + (i % 3), -5.8 + k * 3]], () => 0.24, C.ink, { n: 2 });
  }, { out: '#8a7a5a', lw: 0.5 });
}

// ---------- the tail ----------
// Her tail's centre line at rest (design units) and its width, each point on the bone that carries it: from her hips
// down to the floor, along it behind her, then a neat tight curl at the tip.
export const TAIL = [
  [0, -132, 47, 'lower'], [5, -112, 48, 'lower'], [7.6, -86, 47, 'lower'], [6.4, -60, 45, 'lower'], [-2, -36, 43, 'lower'], [-18, -22.4, 41, 'lower'],
  [-32, -19.4, 39, 'tailA'], [-52, -18, 36, 'tailA'], [-72, -16.4, 33, 'tailA'],
  [-90.2, -15, 30, 'tailB'], [-110, -13, 26, 'tailB'], [-128, -11.2, 22, 'tailB'],
  [-145.5, -9.4, 18.4, 'tailC'], [-160, -10.4, 14.6, 'tailC'], [-170, -17, 11, 'tailC'], [-171.6, -27, 8, 'tailC'], [-165, -32, 5.4, 'tailC'], [-160, -26, 3.2, 'tailC'],
];
// The tail's items for one frame: `pts` its centre line now and each point's width. One piece from the hips to the
// tip: one outline, the pale belly plates, neat chevron bands across its back at an even step (pale, each with a
// dark edge behind), a light along the top, a brass cuff near the curl with a line engraved round it.
export function tailItems(pts, ws, bs = 1) {
  const P = new Painter({ out: C.tailInk, lw: 1.8 });
  const N = pts.length;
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
  const L = [];
  const R = [];
  for (let i = 0; i < M; i++) {
    L.push(edge(i, -1));
    R.push(edge(i, 1));
  }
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
  const bellyLine = [];
  for (let i = 0; i < M; i++) bellyLine.push(side(i, 0.7));
  P.band(body, bellyLine, (u) => W[Math.round(u * (M - 1))] * 0.4, C.belly, { n: 1 });
  for (let i = 3; i < M - 6; i += 3) {
    const a = side(i, 0.36);
    const b = side(i, 1.05);
    P.items.push({ path: (() => { const p = new Path2D(); p.moveTo(...a); p.quadraticCurveTo(...side(i + 1, 0.7), ...b); return p; })(), line: false, strokeOnly: C.bellyD, slw: 0.9, clip: body });
  }
  P.band(body, bellyLine.map((p, i) => side(i, 0.32)), (u) => W[Math.round(u * (M - 1))] * 0.06, rgba(C.tailInk, 0.35), { n: 1 });
  P.band(body, line.map((_, i) => side(i, -0.62)), (u) => W[Math.round(u * (M - 1))] * 0.38, rgba(C.tailD, 0.45), { n: 1 });
  // the chevrons: pointing down the tail, evenly spaced (she likes things in order)
  for (let i = 6; i < M - 12; i += 7) {
    for (const [dk, col, w] of [[-1.2, rgba(C.tailD, 0.8), 0.07], [0, rgba(C.tailL, 0.85), 0.09]]) {
      const j0 = Math.max(0, Math.round(i + dk));
      const j1 = Math.min(M - 1, Math.round(i + dk + 3));
      P.band(body, [side(j0, -0.98), side(j1, -0.42), side(j0, 0.14)], () => W[i] * w, col, { n: 2 });
    }
  }
  P.band(body, line.slice(2, M - 10).map((_, i) => side(i + 2, -0.74)), swell(Math.max(1.6, W[4] * 0.08), 0.1), rgba('#ffffff', 0.45), { n: 1 });
  // the brass cuff near the curl
  const ri = M - 17;
  if (ri > 2) {
    const band = poly([edge(ri - 1, -1.08), edge(ri + 1, -1.08), edge(ri + 1, 1.08), edge(ri - 1, 1.08)]);
    P.add(band, lin(...edge(ri, -1), ...edge(ri, 1), [[0, C.brassL], [0.5, C.brass], [1, C.brassD]]), true, { lw: 0.8, lc: C.brassD });
    P.band(band, [edge(ri, -1), edge(ri, 1)], () => 0.35, rgba(C.brassD, 0.9), { n: 2 });
    P.band(band, [side(ri - 1, -0.7), side(ri - 1, -0.2)], () => 0.4, rgba('#ffffff', 0.8), { n: 1 });
  }
  return P;
}
