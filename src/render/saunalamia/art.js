// The Sauna Lamia's body (2026-12-08): the sauna floor's regular, painted with the bosses' kit in her design units
// (the ground at y 0, her middle at x 0, y up negative; the serpent base's units are these times K, about its middle
// 150, 214). Nothing on but a big white bath towel wrapped round her and tucked in at the chest (two thin coral
// stripes and a border of little stitched steam curls at the hem), a coral terry sash knotted at her near side, its
// two ends hanging, a little sand hourglass (the sauna's timer) tucked in the top of her towel; bare flushed shoulders
// and arms, a coral hair tie round her near wrist; a coral tail banded with soft heat ripples, a string of sauna-wood
// beads near its tip; and always her birch whisk.
//
// Parts are pieces (kit.js), each drawn on its bone by the painter (index.js); her shoulders and upper arms, and her
// tail, are built live every frame.
import { lerp, clamp, cr, poly, smooth, ell, ribbon, swell, rgba, mixHex, lin, rad, piece, Painter } from '../bossart/kit.js';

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
export const HEAD_AT = [0, -226];
export const HEAD_S = 1.15;

export const C = {
  tail: '#e88f6c', tailD: '#c4674a', tailL: '#ffc8ac', tailInk: '#9a4c36',
  belly: '#fff1dc', bellyD: '#e8cfa8', bellyInk: '#c0a070',
  skin: '#ffe0cc', skinL: '#fff2e8', skinD: '#f6c2aa', skinDD: '#e8a48c', skinInk: '#c4806a', flush: '#f49a84',
  towel: '#fffaf4', towelL: '#ffffff', towelD: '#efe2d6', towelDD: '#d8c4b4', towelInk: '#b89a8a', stripe: '#e8806a',
  sash: '#e8806a', sashL: '#ffb4a0', sashD: '#c45e4a', sashInk: '#9a4436',
  wood: '#d8a46a', woodD: '#a8743e', woodL: '#f4d2a0',
  birch: '#f2ece0', birchD: '#3a3430', leaf: '#8cc85a', leafL: '#c8ec8a', leafD: '#5a9a3a', leafInk: '#3e7428',
};

// ---------- her skin ----------
// The bare torso's outline (on her chest bone): sloped shoulders, slim under the arms; the painter also uses it to
// leave the near arm's outline off where it joins her shoulder. Its shoulder corners sit a little inside: the live
// shoulder caps (capItems) cover them, skinned to the arms.
export const coatBody = () => smooth([[-12, -188.2], [-5.6, -190], [5.6, -190], [12, -188.2], [16.4, -185.6], [19.8, -180.4], [21.8, -170], [21.6, -158], [22.6, -146], [24.6, -128], [0, -126.6], [-24.6, -128], [-22.6, -146], [-21.6, -158], [-21.8, -170], [-19.8, -180.4], [-16.4, -185.6]], 3);
// her skin's light and shade, mapped (`mp`) from her chest's frame to where it's drawn
function skinFill(P, shape, mp = (p) => p) {
  const a = mp([-20, -190]);
  const b = mp([22, -150]);
  P.add(shape, lin(a[0], a[1], b[0], b[1], [[0, C.skinD], [0.5, C.skin], [1, '#ffe6d6']]));
  const g = mp([13, -183]);
  P.glow(shape, g[0], g[1], 8, '#ffffff', 0.25);
  // (the heat on her: a flush across the tops of her shoulders)
  for (const s of [-1, 1]) {
    const f = mp([s * 15, -186]);
    P.glow(shape, f[0], f[1], 6, C.flush, 0.35);
  }
}
// The shoulder caps: from near her neck round the shoulder and down under the arm, built live from points each
// skinned between her chest and her upper arm (the painter blends them by weight), so the shoulder stretches with the
// arm; the upper arm shares its points, so they never come apart. `pts` where those points are now, `M` her chest's
// frame now.
export function capItems(pts, M) {
  const P = new Painter({ out: C.skinInk, lw: 1.4 });
  const mp = ([x, y]) => {
    const q = M.transformPoint(new DOMPoint(x, y));
    return [q.x, q.y];
  };
  const cap = poly([...cr(pts.slice(0, 5), false, 4), ...pts.slice(5)]);
  skinFill(P, cap, mp);
  P.path = cap;
  return P;
}
// Her bare shoulders and chest above the towel (on her chest bone): collarbones, the hollow of her throat, the shade
// down her sides (the towel covers the rest).
export function coatPiece() {
  return piece('lamS:torso', [-30, -194, 30, -124], (P) => {
    const body = coatBody();
    skinFill(P, body);
    for (const s of [-1, 1]) {
      P.band(body, cr([[s * 2.6, -185], [s * 8, -186.6], [s * 14, -185.4]], false, 3), swell(0.7, 0.1), rgba(C.skinDD, 0.55), { blur: 0.4 });
      P.band(body, [[s * 3, -184], [s * 8, -185.4], [s * 13, -184.4]], swell(0.6, 0.1), rgba('#ffffff', 0.5), { blur: 0.3 });
    }
    P.detail(ell(0, -184.6, 2, 1.2), rgba(C.skinDD, 0.4), { clip: body, blur: 0.6 });
    P.band(body, [[-20, -182], [-21.4, -160], [-23, -130]], swell(5, 1), rgba(C.skinDD, 0.4), { blur: 1.4 });
    P.band(body, [[-8, -176], [0, -174], [8, -176]], swell(2, 0.3), rgba(C.skinDD, 0.35), { blur: 1 });
  }, { out: C.skinInk, lw: 1.4 });
}
// The towel, wrapped round her chest and down to her waist (on her chest bone), tucked in at her near side: its top
// edge thick and soft, rolled over once, two thin coral stripes under it, the pile's soft loops, the tucked corner.
export const WRAP_TOP = -173.4;
const terry = (P, clip, x0, x1, y0, y1, step = 2.8, col = C.towelD) => {
  const p = new Path2D();
  let row = 0;
  for (let y = y0; y < y1; y += step, row++) {
    for (let x = x0 + (row % 2 ? step / 2 : 0); x < x1; x += step) {
      const r = 0.42 + 0.14 * Math.abs(Math.sin(x * 2.3 + y * 1.7));
      p.moveTo(x + r, y);
      p.arc(x, y, r, 0, Math.PI);
    }
  }
  P.items.push({ path: p, line: false, strokeOnly: rgba(col, 0.75), slw: 0.35, clip });
};
export const wrapBody = () => smooth([[-22.4, -175.6], [-12, -176.8], [0, -175.2], [12, -177], [22.6, -175.4], [23.4, -160], [24.4, -146], [26.4, -128], [0, -125.6], [-26.4, -128], [-24.4, -146], [-23.4, -160]], 3);
export function wrapPiece() {
  return piece('lamS:wrap', [-30, -182, 30, -122], (P) => {
    const w = wrapBody();
    P.add(w, lin(-24, -176, 26, -128, [[0, C.towelD], [0.35, C.towel], [1, C.towelD]]));
    terry(P, w, -26, 26, -166, -126);
    // the rolled-over top edge
    const roll = poly(cr([[-23, -176.4], [-12, -177.6], [0, -176], [12, -177.8], [23.2, -176.2], [23.4, -171.4], [12, -172.6], [0, -171], [-12, -172.4], [-23.2, -171.2]], true, 3));
    P.add(roll, lin(0, -178, 0, -171, [[0, C.towelL], [1, C.towelD]]));
    P.band(roll, [[-22, -172.2], [0, -171.8], [22, -172.4]], swell(0.8, 0.1), rgba(C.towelDD, 0.7), { blur: 0.3 });
    // the two thin stripes
    for (const y of [-168.4, -165.6]) P.band(w, [[-25, y + 0.6], [0, y + 1], [25, y + 0.4]], () => (y < -167 ? 1.1 : 0.6), C.stripe, { n: 3 });
    // the folds under her chest and down her sides
    P.band(w, [[-23, -160], [0, -157], [23, -160]], swell(1.6, 0.2), rgba(C.towelDD, 0.5), { blur: 1 });
    P.band(w, [[-21, -170], [-22.6, -150], [-24.6, -130]], swell(4, 0.5), rgba(C.towelDD, 0.55), { blur: 1.2 });
    P.band(w, [[6, -156], [9, -142], [10, -130]], swell(0.8, 0.05), rgba(C.towelDD, 0.6), { blur: 0.4 });
    // the tucked corner at her near side
    const tuck = smooth([[12, -177.2], [19.4, -176.6], [17.4, -168], [13.6, -166.4]], 2);
    P.add(tuck, lin(13, -177, 18, -166, [[0, C.towelL], [1, C.towelD]]), true, { lw: 0.8, lc: C.towelInk });
    P.band(tuck, [[13.6, -175], [16.6, -169]], swell(0.6, 0.05), rgba(C.towelDD, 0.6));
    P.glow(w, 12, -168, 10, '#ffffff', 0.35);
  }, { out: C.towelInk, lw: 1.5 });
}
// The sand hourglass (the sauna's own timer, she keeps it on her) tucked in the top of her towel at her far side, its
// wooden ends, a little pink sand running through (the painter's `tag`: always seen).
const GLASS = { at: [-12.4, -177], turn: -0.18 };
export function tagPiece() {
  return piece('lamS:glass', [-22, -190, -4, -166], (P) => {
    const [cx, cy] = GLASS.at;
    const c = Math.cos(GLASS.turn);
    const sn = Math.sin(GLASS.turn);
    const T = ([x, y]) => [cx + x * c - y * sn, cy + x * sn + y * c];
    const glass = smooth([T([-2.6, -5.6]), T([2.6, -5.6]), T([2.4, -3]), T([0.6, -0.4]), T([2.4, 2.4]), T([2.6, 5]), T([-2.6, 5]), T([-2.4, 2.4]), T([-0.6, -0.4]), T([-2.4, -3])], 1.2);
    P.add(glass, rgba('#e8f6ff', 0.85), true, { lw: 0.6, lc: '#7aa8c0' });
    // the sand: a little left on top, a heap below, a thread running between
    P.detail(smooth([T([-1.8, -2.8]), T([1.8, -2.8]), T([0.4, -0.8]), T([-0.4, -0.8])], 1), '#f4b4a0', { clip: glass });
    P.detail(smooth([T([-2.2, 4.8]), T([2.2, 4.8]), T([1.4, 3]), T([0, 2]), T([-1.4, 3])], 1), '#f4b4a0', { clip: glass });
    P.band(glass, [T([0, -0.6]), T([0, 2.4])], () => 0.3, '#e8907a', { n: 1 });
    P.band(glass, [T([-1.6, -4.6]), T([-1.8, -2.8])], () => 0.4, rgba('#ffffff', 0.9), { n: 1 });
    for (const y of [-6.2, 5.6]) {
      const cap = smooth([T([-3.4, y - 0.9]), T([3.4, y - 0.9]), T([3.4, y + 0.9]), T([-3.4, y + 0.9])], 0.6);
      P.add(cap, lin(...T([0, y - 1]), ...T([0, y + 1]), [[0, C.woodL], [1, C.wood]]), true, { lw: 0.6, lc: C.woodD });
    }
  }, { out: '#7aa8c0', lw: 0.6 });
}
// The towel's lower half (on her hip bone), over her hips and down past where her tail begins: it flares a little,
// the overlap where its end comes round runs down her near side; at the hem the two coral stripes again and a border
// of little steam curls stitched in coral.
export function skirtPiece() {
  return piece('lamS:skirt', [-44, -146, 44, -80], (P) => {
    const sk = smooth([[-25.6, -142], [25.6, -142], [30, -126], [33.4, -108], [36, -92.4], [24, -87.6], [10, -89.6], [-4, -87.6], [-18, -89.4], [-36, -92.4], [-33.4, -108], [-30, -126]], 4);
    P.add(sk, lin(-30, -140, 34, -88, [[0, C.towelD], [0.35, C.towel], [1, C.towelD]]));
    terry(P, sk, -40, 40, -138, -94);
    P.band(sk, [[-27, -124], [-30.6, -106], [-33, -94]], swell(4.4, 0.4), rgba(C.towelDD, 0.45), { blur: 1 });
    P.band(sk, [[-8, -136], [-10, -114], [-11, -94]], swell(0.9, 0.05), rgba(C.towelDD, 0.5), { blur: 0.5 });
    // the overlap: the towel's end, its edge down her near side
    const end = smooth([[13, -142], [25.6, -142], [30, -126], [33.4, -108], [36, -92.4], [24, -87.6], [20, -96], [17, -116]], 3);
    P.detail(end, lin(14, -140, 30, -90, [[0, C.towel], [1, C.towelD]]), { clip: sk, stroke: rgba(C.towelInk, 0.8), slw: 0.7 });
    P.band(end, [[14.4, -140], [17.6, -116], [20.6, -96]], swell(1.4, 0.1), rgba(C.towelDD, 0.6), { blur: 0.6 });
    // the hem: two stripes, the steam curls between
    const hem = cr([[-40, -94], [-24, -91], [-10, -92.6], [4, -90.8], [16, -92.6], [30, -90.4], [40, -94.6]], false, 4);
    P.band(sk, hem.map(([x, y]) => [x, y - 2.2]), () => 1.1, C.stripe, { n: 1 });
    P.band(sk, hem.map(([x, y]) => [x, y - 9]), () => 0.7, C.stripe, { n: 1 });
    const curls = new Path2D();
    for (let x = -32; x <= 32; x += 6.4) {
      const y = -98.6 + Math.sin(x * 0.2) * 0.6;
      curls.moveTo(x - 1.6, y + 1.2);
      curls.quadraticCurveTo(x - 2, y - 1, x, y - 1.2);
      curls.quadraticCurveTo(x + 1.6, y - 1, x + 0.8, y + 0.2);
    }
    P.items.push({ path: curls, line: false, strokeOnly: rgba(C.stripe, 0.9), slw: 0.5, clip: sk });
    P.glow(sk, 20, -128, 10, '#ffffff', 0.35);
  }, { out: C.towelInk, lw: 1.6 });
}
// Her sash (on her waist bone): a coral hand towel rolled into a soft rope and tied round her waist, puffy, its pile
// showing, a pale twist line spiralling along it.
export function obiPiece() {
  return piece('lamS:sash', [-30, -140, 30, -120], (P) => {
    const s = smooth([[-26.8, -136.4], [0, -137.4], [26.8, -136.2], [27.4, -127.6], [0, -126.4], [-27.4, -127.8]], 3);
    P.add(s, lin(0, -137, 0, -126, [[0, C.sashL], [0.45, C.sash], [1, C.sashD]]));
    for (let x = -26; x <= 26; x += 3.2) P.band(s, [[x - 1, -136.4], [x + 1.6, -127]], swell(0.55, 0.05), rgba(C.sashD, 0.65), { n: 2 });
    for (let x = -24.4; x <= 26; x += 3.2) P.band(s, [[x - 0.6, -135.6], [x + 0.4, -132.6]], () => 0.45, rgba('#ffd6c8', 0.7), { n: 1 });
    terry(P, s, -28, 28, -135, -128, 2.2, C.sashD);
    P.band(s, [[-26, -136], [-27, -132], [-26, -128]], swell(4, 0.5), rgba(C.sashInk, 0.35), { blur: 1 });
    P.glow(s, 10, -134, 8, '#ffffff', 0.3);
  }, { out: C.sashInk, lw: 1.4 });
}
// The sash's knot at her near side (it sways on its own about the knot, BOW_KNOT): a fat round knot, the two ends
// hanging, one longer, their ends frayed into soft little tufts of pile.
export const BOW_KNOT = [25, -131.6];
export function bowPiece() {
  return piece('lamS:knot', [16, -142, 42, -96], (P) => {
    const end = (pts, w0) => {
      const e = poly(ribbon(cr(pts, false, 4), (u) => w0 - u * 0.8, { n: 2 }));
      P.add(e, lin(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], [[0, C.sash], [1, C.sashD]]));
      for (let k = 1; k < 4; k++) {
        const i = Math.round((k / 4) * (pts.length - 1));
        P.band(e, [[pts[i][0] - 2, pts[i][1] - 1], [pts[i][0] + 2, pts[i][1] + 1]], () => 0.45, rgba(C.sashD, 0.7), { n: 1 });
      }
      const t = pts[pts.length - 1];
      for (const dx of [-1.4, 0, 1.4]) P.add(poly(ribbon([[t[0] + dx, t[1] - 0.6], [t[0] + dx * 1.3, t[1] + 2]], () => 0.9, { n: 1 })), C.sashL, true, { lw: 0.5, lc: C.sashInk });
      return e;
    };
    end([[26.4, -128], [29.4, -118], [30.2, -108], [32.6, -100]], 4.6);
    end([[24, -128], [22, -120], [23, -113.4]], 4.2);
    const knot = smooth([[20.6, -136.4], [26.6, -137.6], [30, -132], [28.6, -126.4], [22.4, -125.6], [19.8, -130.4]], 3);
    P.add(knot, rad(24, -134, 8, [[0, C.sashL], [0.6, C.sash], [1, C.sashD]]));
    P.band(knot, [[21.4, -134], [25, -131], [27.6, -127.4]], swell(0.8, 0.05), rgba(C.sashInk, 0.5));
    P.band(knot, [[22, -136], [26, -136.4]], swell(0.7, 0.05), rgba('#ffffff', 0.6));
  }, { out: C.sashInk, lw: 1.4 });
}
// Her neck (on the neck bone), up into her head; the shade under her jaw, a damp glow.
export function neckPiece() {
  return piece('lamS:neck', [-10, -214, 10, -178], (P) => {
    const nk = smooth([[-4.6, -211], [4.6, -211], [5.2, -192], [6.8, -183], [0, -180], [-6.8, -183], [-5.2, -192]], 3);
    P.add(nk, lin(-5, 0, 6, 0, [[0, C.skinD], [0.6, C.skin], [1, C.skinL]]));
    P.band(nk, [[-6, -202], [0, -199], [6, -202]], swell(4, 0.5), rgba(C.skinDD, 0.55), { blur: 1 });
    P.band(nk, [[-4.2, -195], [-4.6, -186]], swell(0.8, 0.05), rgba(C.skinDD, 0.4), { blur: 0.4 });
    P.band(nk, [[3.2, -196], [3.6, -188]], swell(0.7, 0.05), rgba('#ffffff', 0.5), { blur: 0.3 });
  }, { out: C.skinInk, lw: 1.4 });
}

// ---------- arms ----------
// (a point `u` along a..b, `v` across it toward b's right as she faces you)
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
// Her bare upper arm, built live every frame from where the shoulder, elbow and wrist are now: soft and round from the
// shoulder to the elbow, where it rounds off over the forearm's top (the forearm is drawn under it, and the painter
// leaves this outline off across the forearm, so the elbow is one skin). `yoke`: the shoulder's shared points now
// ({ collar, collarIn, lead, under, inner }, skinned by the painter): the arm's top starts at the shoulder cap's corner,
// its underside ends under the arm, sliding down her side as the arm lifts, so no gap ever opens at the armpit.
export function sleeveItems(sh, el, wr, near, yoke) {
  const P = new Painter({ out: C.skinInk, lw: 1.4 });
  const u = nrm([el[0] - sh[0], el[1] - sh[1]]);
  const f = nrm([wr[0] - el[0], wr[1] - el[1]]);
  const nU = [-u[1], u[0]];
  const nF = [-f[1], f[0]];
  const nE = nrm([nU[0] + nF[0], nU[1] + nF[1]]);
  const bend = Math.acos(clamp(u[0] * f[0] + u[1] * f[1], -1, 1));
  const wS = 5.6;
  const wE = 4.3;
  const o = near ? -1 : 1;
  const sx = near ? 1 : -1;
  const lift = clamp(1 - u[1], 0, 1) * clamp(0.5 + u[0] * sx * 2, 0, 1);
  const pit = add2(sh, [nU, -o * (wS + wE) / 2], [u, 12]);
  const under = [pit[0] + (yoke.under[0] - pit[0]) * lift, pit[1] + (yoke.under[1] - pit[1]) * lift];
  const elIn = add2(el, [nE, -o * wE]);
  const d = Math.hypot(under[0] - elIn[0], under[1] - elIn[1]);
  const sag = [(under[0] + elIn[0]) / 2 - nU[0] * o * 0.6, (under[1] + elIn[1]) / 2 + 0.1 * d * lift];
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
  // (the elbow rounds off over the top of the forearm: a half circle about the elbow, toward the forearm)
  const capE = [];
  for (let k = 1; k < 6; k++) {
    const q = (k / 6) * Math.PI;
    capE.push(add2(el, [nE, o * wE * Math.cos(q)], [f, wE * 0.8 * Math.sin(q)], [u, -wE * 0.3 * Math.sin(q)]));
  }
  const pts = [corner, a1, add2(sh, [nU, o * (wS + 0.4)], [u, 4.4 + up * 0.8]), add2(sh, [nU, o * (wS + wE) / 2], [u, 13]), add2(el, [nE, o * wE]), ...capE, elIn, sag, under, innerP, lead, collar];
  const ring = cr(pts, true, 4);
  const sl = poly(ring);
  // (that top edge on its own: her outline even where the arm lies on her shoulder)
  const topEdge = new Path2D();
  [...ring.slice((pts.length - 1) * 4), ...ring.slice(0, 9)].forEach(([x, y], i) => (i ? topEdge.lineTo(x, y) : topEdge.moveTo(x, y)));
  if (near) {
    const M = yoke.armM;
    const mp = ([x, y]) => {
      const q = M.transformPoint(new DOMPoint(x, y));
      return [q.x, q.y];
    };
    skinFill(P, sl, mp);
  } else P.add(sl, lin(...add2(sh, [nU, 6 * o]), ...add2(el, [nU, -6 * o]), [[0, C.skin], [0.5, C.skinD], [1, C.skinDD]]));
  // the round of her arm: a light down its outer side, a soft shade inside
  P.band(sl, [add2(sh, [nU, o * 3.2], [u, 4]), add2(el, [nE, o * 2.6], [u, -2])], swell(1.4, 0.1), rgba('#ffffff', near ? 0.3 : 0.15), { blur: 0.4 });
  P.band(sl, [add2(sh, [nU, -o * 3.6], [u, 8]), add2(el, [nE, -o * 3], [u, -1])], swell(1.6, 0.1), rgba(C.skinDD, 0.45), { blur: 0.6 });
  if (lift > 0.05) P.band(sl, [elIn, sag, under], swell(2 * lift, 0.2), rgba(C.skinDD, 0.4 * lift), { blur: 0.8 });
  // a soft crease in the crook as she bends it
  const open = Math.min(1, bend / 1.4);
  if (open > 0.2) {
    const side = Math.sign(u[0] * f[1] - u[1] * f[0]) || 1;
    P.band(sl, [add2(el, [nE, side * 3.4], [u, -2.4]), add2(el, [nE, side * 1.4], [u, -0.6])], swell(0.6 * open, 0.02), rgba(C.skinDD, 0.7 * open));
  }
  Object.assign(P, { body: sl, topEdge });
  return P;
}
// The forearm's shape (on the lower arm, at rest): also the painter's cut for the upper arm's outline at the elbow.
const FOREARM = {};
export function forearmPath(k) {
  if (FOREARM[k]) return FOREARM[k];
  const A = alongArm(JD[`el${k}`], JD[`wr${k}`]);
  return (FOREARM[k] = poly(ribbon([A(-0.1, 0), A(0.5, 0), A(1.02, 0)], (u) => lerp(8.4, 6.2, u), { n: 6 })));
}
// The forearm (on the lower arm): bare from elbow to wrist, a coral hair tie round her near wrist.
export function forearmPiece(k) {
  const near = k === 'N';
  const el = JD[`el${k}`];
  const wr = JD[`wr${k}`];
  const A = alongArm(el, wr);
  return piece(`lamS:forearm:${k}`, [el[0] - 10, el[1] - 8, el[0] + 10, wr[1] + 6], (P) => {
    const arm = forearmPath(k);
    P.add(arm, lin(el[0] + 4, 0, el[0] - 4, 0, [[0, near ? '#ffe6d6' : C.skin], [0.5, C.skin], [1, C.skinD]]));
    P.band(arm, [A(0.1, -3), A(0.6, -2.6), A(1, -2.2)], swell(1.3, 0.1), rgba(C.skinDD, 0.45), { blur: 0.4 });
    if (near) {
      const band = poly(ribbon([A(0.86, -3.6), A(0.84, 0), A(0.86, 3.6)], () => 1.6, { n: 2 }));
      P.add(band, lin(...A(0.84, -3), ...A(0.84, 3), [[0, C.sashL], [1, C.sashD]]), true, { lw: 0.6, lc: C.sashInk });
      P.band(band, [A(0.85, -2.6), A(0.84, 1)], () => 0.35, rgba('#ffffff', 0.7), { n: 1 });
    }
  }, { out: C.skinInk, lw: 1.4 });
}
// Her hands (on the hand bone, from the wrist), each a named shape, one smooth shape with the forearm: only its outer
// edge outlined, fingers told apart by soft creases, her nails a soft coral.
//   rest   relaxed, the fingers loosely together and a little curled
//   grip   closed round a handle (her whisk, her hat's brim)
//   open   spread wide (a fan, a wave, a shove)
//   point  the index finger out, the rest curled
//   pinch  thumb and finger together (holding her hat by its loop, a strand of hair)
export const HANDS = ['rest', 'grip', 'open', 'point', 'pinch'];
export function handPiece(k, shape) {
  const near = k === 'N';
  const wr = JD[`wr${k}`];
  const el = JD[`el${k}`];
  const A = alongArm(el, wr);
  const L = Math.hypot(wr[0] - el[0], wr[1] - el[1]);
  const s = near ? -1 : 1;
  const H = (u, v) => A(1 + u / L, v * s);
  return piece(`lamS:hand:${k}:${shape}`, [wr[0] - 12, wr[1] - 8, wr[0] + 12, wr[1] + 14], (P) => {
    const fill = lin(wr[0] + 4, wr[1], wr[0] - 4, wr[1] + 8, [[0, near ? C.skinL : C.skin], [1, near ? C.skin : C.skinD]]);
    const crease = rgba(C.skinDD, 0.85);
    const nail = (p) => P.detail(ell(p[0], p[1], 0.75, 0.6), rgba(C.stripe, 0.8));
    let palm;
    const thumb = (pts, w) => {
      const th = poly(ribbon(pts, w, { n: 3 }));
      P.add(th, fill);
      P.band(th, pts.map((p) => [p[0], p[1]]), swell(1, 0.1), rgba(C.skinDD, 0.4));
    };
    if (shape === 'grip') {
      palm = smooth([H(0, -3.4), H(1.6, -4.4), H(5.4, -4.2), H(7.4, -2), H(7.6, 1.6), H(5.6, 3.6), H(1.4, 3.6), H(0, 3)], 3);
      P.add(palm, fill);
      for (let i = 0; i < 3; i++) P.band(palm, [H(5.2, -1.6 + i * 1.5), H(7.4, -1.4 + i * 1.5)], swell(0.5, 0.05), crease);
      thumb([H(1.6, -4), H(4.4, -4.6), H(6.4, -3.2)], swell(2.4, 1.2));
      nail(H(6.4, -3.2));
    } else if (shape === 'open') {
      palm = smooth([H(0, -3.2), H(2.6, -3.8), H(5.4, -3.6), H(6, 0), H(5.4, 3.6), H(2.4, 3.8), H(0, 3)], 3);
      for (const [ang, len] of [[-0.42, 5.2], [-0.12, 6], [0.16, 5.8], [0.44, 4.8]]) {
        const b = H(4.4, Math.sin(ang) * 4.6);
        const tip = H(5 + Math.cos(ang) * len, Math.sin(ang) * (5 + len));
        P.add(poly(ribbon([b, tip], (q) => 2.1 - q * 0.4, { n: 2 })), fill);
        nail(H(4.4 + Math.cos(ang) * len, Math.sin(ang) * (4.4 + len)));
      }
      P.add(poly(ribbon([H(1.2, -3.2), H(3.4, -7), H(4.6, -8.6)], (q) => 2.4 - q * 0.5, { n: 3 })), fill);
      P.add(palm, fill);
    } else if (shape === 'point') {
      palm = smooth([H(0, -3.4), H(2, -4.2), H(5.4, -3.6), H(6.6, -0.6), H(5.6, 3.2), H(1.6, 3.6), H(0, 3)], 3);
      P.add(poly(ribbon([H(4.6, -2.4), H(11.6, -2.8)], (q) => 2.1 - q * 0.4, { n: 2 })), fill);
      P.add(palm, fill);
      nail(H(10.8, -2.8));
      for (let i = 0; i < 2; i++) P.band(palm, [H(4.8, -0.2 + i * 1.5), H(6.4, 0 + i * 1.5)], swell(0.5, 0.05), crease);
      thumb([H(1.6, -3.6), H(4.4, -4.6), H(6, -3.4)], swell(2.2, 1.1));
    } else if (shape === 'pinch') {
      // the index and thumb tips meeting in a little ring, the rest curled under
      palm = smooth([H(0, -3.2), H(2.2, -4), H(5.6, -3.4), H(7, -0.6), H(6, 2.8), H(2, 3.6), H(0, 3)], 3);
      P.add(palm, fill);
      P.add(poly(ribbon([H(5, -2.6), H(8.4, -3.6), H(9.4, -5.2)], (q) => 2 - q * 0.4, { n: 3 })), fill);
      thumb([H(1.4, -3.6), H(5, -5.6), H(8.8, -5.6)], swell(2.1, 1));
      nail(H(9.2, -5.4));
      for (let i = 0; i < 2; i++) P.band(palm, [H(5, 0.4 + i * 1.4), H(6.6, 0.6 + i * 1.4)], swell(0.5, 0.05), crease);
    } else {
      palm = smooth([H(0, -3.2), H(2.4, -4), H(6.2, -3.4), H(8.6, -1.4), H(9, 1), H(7.4, 3), H(2.6, 3.8), H(0, 3)], 3);
      P.add(palm, fill);
      for (const v of [-1.6, 0, 1.6]) P.band(palm, [H(5.6, v), H(8.2, v + 0.2)], swell(0.5, 0.05), crease);
      thumb([H(1.2, -3.4), H(4, -4.8), H(5.8, -4.2)], (q) => 2.2 - q * 0.5);
    }
    P.glow(palm, ...H(3, -1.4), 4, '#ffffff', near ? 0.4 : 0.15);
  }, { out: C.skinInk, lw: 1.3 });
}

// ---------- her birch whisk ----------
// Held by its handle (the grip at 0, 0), the bundle out along -y: a handle of birch twigs bound tight with coral twine,
// then the twigs fanning out, thick with soft round birch leaves in overlapping clumps (rounded, never jagged), a few
// leaves turned to show their paler backs. `fan` 0 a neat bundle to 1 spread out wide (mid-swat).
export function whiskPiece(fan = 0) {
  const F = Math.round(clamp(fan, 0, 1) * 6) / 6;
  return piece(`lamS:whisk:${F}`, [-26, -62, 26, 12], (P) => {
    // the twigs
    const twigs = [];
    for (let i = -3; i <= 3; i++) {
      const sp = i * (1.2 + F * 1.6);
      twigs.push([[i * 0.4, 6], [i * 0.5, -10], [sp * 2.2, -30], [sp * 3.6 + Math.sin(i) * 1.4, -50 - Math.abs(i) * -0.6]]);
    }
    for (const t of twigs) P.add(poly(ribbon(cr(t, false, 3), (u) => 1.1 - u * 0.6, { n: 2 })), lin(0, 6, 0, -50, [[0, C.birch], [1, '#d8cbb4']]), true, { lw: 0.5, lc: C.birchD });
    // the leaf clumps: soft round leaves, darker ones behind, lighter in front
    const leaf = (x, y, r, a, front) => {
      const c = Math.cos(a);
      const s = Math.sin(a);
      const T = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      const lf = smooth([T(0, -r * 1.2), T(r * 0.7, -r * 0.4), T(r * 0.62, r * 0.5), T(0, r * 1), T(-r * 0.62, r * 0.5), T(-r * 0.7, -r * 0.4)], 2);
      P.add(lf, lin(...T(0, -r), ...T(0, r), front ? [[0, C.leafL], [1, C.leaf]] : [[0, C.leaf], [1, C.leafD]]), true, { lw: 0.6, lc: C.leafInk });
      P.band(lf, [T(0, -r * 0.9), T(0, r * 0.8)], () => 0.3, rgba(C.leafInk, 0.6), { n: 1 });
    };
    const spread = 1 + F * 0.7;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < 14; i++) {
        const q = i / 13;
        const y = -18 - q * 36 - (pass ? 1.4 : 0);
        const w = (2 + Math.sin(q * Math.PI) * 9) * spread;
        const x = Math.sin(i * 2.4 + pass) * w;
        const r = 2.6 + Math.sin(q * Math.PI) * 1.3 - pass * 0.3;
        leaf(x, y, r, Math.sin(i * 1.7) * 0.8 + x * 0.04, pass === 1);
      }
    }
    // a couple turned to show their backs, pale
    for (const [x, y] of [[-4 * spread, -34], [5 * spread, -44]]) P.detail(ell(x, y, 1.6, 2.2, 0.3), rgba('#e8f6d0', 0.8));
    // the handle bound in coral twine
    const h = poly(ribbon([[0, 7], [0, -12]], () => 4.4, { n: 1 }));
    P.add(h, lin(-2, 0, 2, 0, [[0, C.birch], [1, '#d4c6ae']]), true, { lw: 0.8, lc: C.birchD });
    for (let y = 5; y > -11; y -= 2.2) P.band(h, [[-2.6, y + 0.8], [2.6, y - 0.4]], () => 0.9, C.stripe, { n: 1 });
    // (birch bark's little dark marks on the handle's end)
    P.band(h, [[-1.2, 6], [0.4, 6.2]], () => 0.4, C.birchD, { n: 1 });
  }, { out: C.leafInk, lw: 0.8 });
}
// A single birch leaf on its own (the leaves her whisk sheds), its middle at 0, 0
export function leafPiece(i = 0) {
  return piece(`lamS:leaf:${i % 3}`, [-5, -5, 5, 5], (P) => {
    const r = 2.6 + (i % 3) * 0.3;
    const lf = smooth([[0, -r * 1.2], [r * 0.7, -r * 0.4], [r * 0.62, r * 0.5], [0, r], [-r * 0.62, r * 0.5], [-r * 0.7, -r * 0.4]], 2);
    P.add(lf, lin(0, -r, 0, r, [[0, i % 2 ? C.leafL : C.leaf], [1, C.leafD]]), true, { lw: 0.6, lc: C.leafInk });
    P.band(lf, [[0, -r * 0.9], [0, r * 0.8]], () => 0.3, rgba(C.leafInk, 0.6), { n: 1 });
  }, { out: C.leafInk, lw: 0.6 });
}

// ---------- the tail ----------
// Her tail's centre line at rest (design units) and its width, each point on the bone that carries it: from her
// hips down to the floor, along it behind her, then up into a lazy curl at the tip. `w` its full width there.
export const TAIL = [
  [0, -132, 47, 'lower'], [5, -112, 48, 'lower'], [7.6, -86, 47, 'lower'], [6.4, -60, 45, 'lower'], [-2, -36, 43, 'lower'], [-18, -22.4, 41, 'lower'],
  [-32, -19.4, 39, 'tailA'], [-52, -18, 36, 'tailA'], [-72, -16.4, 33, 'tailA'],
  [-90.2, -15, 30, 'tailB'], [-110, -13, 26, 'tailB'], [-128, -11.2, 22, 'tailB'],
  [-145.5, -9.4, 18.4, 'tailC'], [-161, -10, 14.6, 'tailC'], [-172, -16, 11, 'tailC'], [-177, -28, 8, 'tailC'], [-172, -38, 5.4, 'tailC'], [-164, -37, 3.2, 'tailC'],
];
// The tail's items for one frame: `pts` its centre line now and each point's width. One piece from the hips to the
// tip: one outline, the peach belly plates down its inner side, soft heat ripples banding its back (wavy, darker),
// a light along the top, a string of sauna-wood beads near the curl.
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
  // the belly
  const bellyLine = [];
  for (let i = 0; i < M; i++) bellyLine.push(side(i, 0.7));
  P.band(body, bellyLine, (u) => W[Math.round(u * (M - 1))] * 0.4, C.belly, { n: 1 });
  for (let i = 3; i < M - 6; i += 3) {
    const a = side(i, 0.36);
    const b = side(i, 1.05);
    P.items.push({ path: (() => { const p = new Path2D(); p.moveTo(...a); p.quadraticCurveTo(...side(i + 1, 0.7), ...b); return p; })(), line: false, strokeOnly: C.bellyD, slw: 0.9, clip: body });
  }
  P.band(body, bellyLine.map((p, i) => side(i, 0.32)), (u) => W[Math.round(u * (M - 1))] * 0.06, rgba(C.tailInk, 0.3), { n: 1 });
  // the back: a deeper shade toward its top edge
  P.band(body, line.map((_, i) => side(i, -0.62)), (u) => W[Math.round(u * (M - 1))] * 0.38, rgba(C.tailD, 0.4), { n: 1 });
  // heat ripples: soft wavy bands across the back every so often, each a darker wave with a pale one just behind
  for (let i = 6; i < M - 10; i += 9) {
    for (const [dk, col, w] of [[0, rgba(C.tailD, 0.75), 0.14], [1.6, rgba(C.tailL, 0.6), 0.07]]) {
      const pts2 = [];
      for (let q = 0; q <= 6; q++) {
        const k = -0.95 + (q / 6) * 1.2;
        const j = Math.min(M - 1, Math.round(i + dk + Math.sin(q * 1.6) * 1.2));
        pts2.push(side(j, k));
      }
      P.band(body, pts2, () => W[i] * w, col, { n: 3 });
    }
  }
  // the light along the top
  P.band(body, line.slice(2, M - 10).map((_, i) => side(i + 2, -0.74)), swell(Math.max(1.6, W[4] * 0.08), 0.1), rgba('#ffffff', 0.45), { n: 1 });
  // the string of sauna-wood beads near the curl, round the tail
  const ri = M - 16;
  if (ri > 2) {
    const a = edge(ri, -1.06);
    const b = edge(ri, 1.06);
    P.band(body, [a, side(ri + 1, 0), b], () => 0.6, rgba(C.woodD, 0.9), { n: 2 });
    for (let k = 0; k < 5; k++) {
      const c = side(ri + (k % 2), -0.9 + k * 0.45);
      const r = W[ri] * 0.13;
      P.add(ell(c[0], c[1], r, r), rad(c[0] - r * 0.3, c[1] - r * 0.3, r * 1.2, [[0, C.woodL], [0.6, C.wood], [1, C.woodD]]), true, { lc: C.woodD, lw: 0.6 });
    }
  }
  return P;
}
