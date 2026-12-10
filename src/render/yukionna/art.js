// The Yuki-onna's parts, "Holiday Mode" (2026-12-10, Frozen Peak's snow women: concept tv/studio/concept/peak-lineup.png).
// A snow woman who is secretly on holiday in the summer room: a white kimono printed with snowflakes and little suns,
// its summer lining coral, showing at every edge (the collar, the sleeve mouths, the hem's piping) and flashing when
// she spins; a sky-blue obi patterned with waves, a gold sun clasp on its cord, coral obiage peeking over it and a
// butterfly bow behind; long swinging furisode sleeves; a folding fan painted with a summer sea and sun; no feet: her
// hem dissolves into a curl of frost mist and she floats. Her head (face, hair, hairpin): ./head.js.
//
// In design units: her base's own (the spirit base's raw units, three to a game pixel), the ground at y 0, her middle
// at x 0, y up negative, facing +x (turned three-quarters to the front). Fixed parts are pieces of the bosses' kit,
// cached and put on their bones by the painter (index.js); her clothes are live painters built every frame from
// where her bones and cloth springs are, all lit by one light (the clothes rules: one cloth, one light).
import { lerp, clamp, cr, poly, ell, ribbon, swell, taper, rgba, mixHex, lin, rad, piece, Painter, TAU } from '../bossart/kit.js';
import { SK } from './head.js';

// her joints at rest (the spirit base's)
export const JD = {
  hip: [0, -66], navel: [0, -73.8], ribs: [0, -83.2], stern: [0, -100.4], neck: [1, -106], crown: [1, -156],
  shF: [-13, -99], elF: [-15.2, -81], wrF: [-15.6, -64], shN: [13, -99], elN: [15.2, -81], wrN: [15.6, -64],
  hipF: [-6, -64], kneeF: [-6, -35], ankF: [-6, -12], hipN: [6, -64], kneeN: [6, -35], ankN: [6, -12],
};
export const C = {
  kim: '#f5f7ff', kimL: '#ffffff', kimD: '#dde2fa', kimDD: '#c0c6ee', kimDDD: '#a2a6dc', kimInk: '#8783c2',
  lin: '#ff8a72', linL: '#ffb8a2', linD: '#e4614f', linInk: '#bf4d47',
  obi: '#6fbfee', obiL: '#a9dcfa', obiD: '#3f90cf', obiInk: '#2e6ea6', wave: '#ffffff',
  gold: '#f7c44c', goldL: '#ffe9a0', goldD: '#d39a2c', goldInk: '#a9741f',
  flake: '#9cc6f2', sun: '#ff9d6e',
  rib: '#e8c58e', ribD: '#c49a5c', ribInk: '#9a7240', sky: '#bfe9ff', sea: '#52b4e8', seaD: '#2f86c8', foam: '#ffffff',
  mist: '#eef6ff', mistD: '#c6dcf6',
};
const LW = 1.25;
const ink = (P, path, col, w, o = {}) => P.items.push({ path, line: false, strokeOnly: col, slw: w, ...o });
const curve = (pts, n = 6) => {
  const p = new Path2D();
  cr(pts, false, n).forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  return p;
};
// a little snowflake: six soft arms with a V near each tip, at x, y, size s, turned r
function flake(P, x, y, s, r, col, clip, w = 0.45) {
  const p = new Path2D();
  for (let i = 0; i < 6; i++) {
    const a = r + (i / 6) * TAU;
    const [cx, cy] = [Math.cos(a), Math.sin(a)];
    p.moveTo(x, y);
    p.lineTo(x + cx * s, y + cy * s);
    const bx = x + cx * s * 0.62;
    const by = y + cy * s * 0.62;
    for (const d of [-0.7, 0.7]) {
      p.moveTo(bx, by);
      p.lineTo(bx + Math.cos(a + d) * s * 0.3, by + Math.sin(a + d) * s * 0.3);
    }
  }
  ink(P, p, col, w, { clip });
}
// a little sun: a round heart and eight round rays (her summer, kept inside)
function sunMark(P, x, y, s, col, clip) {
  P.detail(ell(x, y, s * 0.46, s * 0.46), col, { clip });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    P.detail(poly(ribbon([[x + Math.cos(a) * s * 0.66, y + Math.sin(a) * s * 0.66], [x + Math.cos(a) * s, y + Math.sin(a) * s]], swell(s * 0.13, s * 0.1), { n: 2 })), col, { clip });
  }
}

// ---------- one light over all her clothes ----------
// (from the upper right of her chest down to the lower left of her hem; the painter lays it where her chest is now,
// so her sleeves, kimono and obi are lit as one cloth)
export const LIGHT = [[16, -104], [-14, -14]];
export const kimFill = ([[x0, y0], [x1, y1]]) => lin(x0, y0, x1, y1, [[0, C.kimL], [0.28, C.kim], [0.66, mixHex(C.kim, C.kimD, 0.6)], [1, mixHex(C.kimD, C.kimDD, 0.45)]]);

// ---------- her kimono: one live cloth from her shoulders to her hem ----------
// G: where it hangs this frame, in design units: nape, shoulders (sF, sN), armpits (pF, pN), waist ends (wF, wN), hip
// ends (hF, hN), the hem (far to near), `front` the overlap's line (its top under the obi, its foot on the hem), the
// light; `open` how far the hem's lifted off the lining (its flare).
export function kimonoPainter(G) {
  const P = new Painter({ out: C.kimInk, lw: LW });
  const hem = G.hem;
  // (each side: down from the shoulder through armpit, waist and hip to the hem's end, one smooth curve)
  const sideF = cr([G.sF, G.pF, G.wF, G.hF, lerpP(G.hF, hem[0], 0.5), hem[0]], false, 5);
  const sideN = cr([hem.at(-1), lerpP(G.hN, hem.at(-1), 0.5), G.hN, G.wN, G.pN, G.sN], false, 5);
  const top = cr([G.sN, [lerp(G.sN[0], G.nape[0], 0.5), Math.min(G.sN[1], G.nape[1]) - 0.6], G.nape, [lerp(G.sF[0], G.nape[0], 0.5), Math.min(G.sF[1], G.nape[1]) - 0.6], G.sF], false, 4);
  const shape = poly([...sideF, ...cr(hem, false, 5).slice(1, -1), ...sideN, ...top.slice(1, -1)]);
  P.add(shape, kimFill(G.light));
  // the light: a soft gleam down her near side, the shade down her far side and up under her arms
  P.band(shape, cr([G.pN, G.wN, G.hN, lerpP(G.hN, hem.at(-1), 0.6)], false, 4).map(([x, y]) => [x - 3.4, y]), swell(2.6, 0.3), rgba('#ffffff', 0.7), { blur: 1.4 });
  P.band(shape, cr([G.pF, G.wF, G.hF, lerpP(G.hF, hem[0], 0.7)], false, 4).map(([x, y]) => [x + 3.2, y]), swell(4.2, 0.6), rgba(C.kimDD, 0.55), { blur: 1.8 });
  // (folds: soft shades falling from her hips to the hem, following its swing)
  const across = (u, v) => {
    const top0 = lerpP(G.hF, G.hN, u);
    const i = u * (hem.length - 1);
    const j = Math.min(hem.length - 2, Math.floor(i));
    const b = lerpP(hem[j], hem[j + 1], i - j);
    return lerpP(top0, b, v);
  };
  for (const [u, w, al] of [[0.18, 2.4, 0.45], [0.42, 1.8, 0.34], [0.7, 2, 0.3]]) {
    P.band(shape, [0.08, 0.4, 0.7, 1].map((v) => across(u + (v - 0.5) * 0.02, v)), swell(w, 0.2), rgba(C.kimDD, al), { blur: 1.1, n: 3 });
    P.band(shape, [0.1, 0.45, 0.8, 1].map((v) => across(u + 0.045, v)), swell(w * 0.5, 0.1), rgba('#ffffff', al * 1.3), { blur: 0.8, n: 3 });
  }
  // her print: snowflakes, and little suns low on the skirt (summer, kept inside)
  for (const [u, v, s, r] of [[0.2, 0.2, 2, 0.2], [0.62, 0.12, 1.6, 0.6], [0.82, 0.36, 2.2, 0.1], [0.34, 0.5, 1.8, 0.4], [0.12, 0.72, 2.4, 0.8], [0.58, 0.66, 2, 0.3], [0.88, 0.8, 1.7, 0.5]]) {
    const [x, y] = across(u, v);
    flake(P, x, y, s, r, rgba(C.flake, 0.8), shape);
  }
  for (const [u, v, s] of [[0.44, 0.86, 2], [0.74, 0.56, 1.5], [0.24, 0.9, 1.4]]) {
    const [x, y] = across(u, v);
    sunMark(P, x, y, s, rgba(C.sun, 0.75), shape);
  }
  // the overlap: its edge down the front, the near panel over the far, a shade along its fold
  const fr = cr([G.front[0], lerpP(G.front[0], G.front[1], 0.5), G.front[1]], false, 4);
  P.band(shape, fr.map(([x, y]) => [x - 1.2, y]), swell(1.6, 0.4), rgba(C.kimDD, 0.55), { blur: 0.6, n: 2 });
  ink(P, curve(fr, 4), rgba(C.kimInk, 0.85), 0.55, { clip: shape });
  // the coral piping along the hem (the lining folded round its edge), up the overlap a little
  const hemC = cr(hem, false, 5);
  P.band(shape, hemC.map(([x, y]) => [x, y - 0.9]), () => 1.25, C.lin, { n: 1 });
  P.band(shape, hemC.map(([x, y]) => [x, y - 1.6]), () => 0.35, rgba(C.linL, 0.9), { n: 1 });
  return { P, path: shape };
}
const lerpP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// the lining inside her hem: seen as the hem flares and lifts (spins, the Cold Shoulder), a coral back to the skirt
export function liningPainter(hem, back) {
  const P = new Painter({ out: C.linInk, lw: LW });
  const shape = poly([...cr(hem, false, 5), ...cr(back, false, 5).reverse()]);
  P.add(shape, lin(0, Math.min(...back.map((p) => p[1])), 0, Math.max(...hem.map((p) => p[1])), [[0, C.linD], [0.6, C.lin], [1, C.linL]]));
  P.band(shape, cr(back, false, 5).map(([x, y]) => [x, y + 1.4]), swell(1.6, 0.4), rgba(C.linInk, 0.4), { blur: 0.7 });
  return { P, path: shape };
}

// ---------- her sleeves: one cloth each, from the shoulder to the hanging sleeve ----------
// S: where it is this frame, in design units: sh, el, wr (the joints), bag: the hanging sleeve's two corners (where its
// springs have them), the light; k 'N' near, 'F' far. The sleeve's tube runs down her arm, the furisode's long bag
// hanging from under her forearm, its corners round; the coral lining shows in the sleeve's mouth at her wrist and
// inside the bag's open back edge.
export function sleevePainter(S) {
  const P = new Painter({ out: C.kimInk, lw: LW });
  const { sh, el, wr, bag } = S;
  const norm = (a, b) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  };
  const u1 = norm(sh, el);
  const u2 = norm(el, wr);
  // (the side of each bone that faces down and back: where the sleeve hangs)
  const downOf = (u) => {
    const n = [-u[1], u[0]];
    return n[0] * -0.4 + n[1] * 1 >= 0 ? n : [-n[0], -n[1]];
  };
  const d1 = downOf(u1);
  const d2 = downOf(u2);
  const up1 = [-d1[0], -d1[1]];
  const up2 = [-d2[0], -d2[1]];
  const off = (p, d, w) => [p[0] + d[0] * w, p[1] + d[1] * w];
  // the tube's two sides: one side kept the same side along the whole arm (the upper arm's down side, carried round the
  // bend), so folding her arm right over never crosses the tube into a bow-tie; at the elbow the mean of the two,
  // made whole again and pushed out by the bend (capped), and a round cap there, so the sleeve keeps its width
  const n1 = [-u1[1], u1[0]];
  const sg = n1[0] * d1[0] + n1[1] * d1[1] >= 0 ? 1 : -1;
  const t1 = [n1[0] * sg, n1[1] * sg];
  const t2 = [-u2[1] * sg, u2[0] * sg];
  const v1 = [-t1[0], -t1[1]];
  const v2 = [-t2[0], -t2[1]];
  const elM = [(t1[0] + t2[0]) / 2, (t1[1] + t2[1]) / 2];
  const elL = Math.hypot(elM[0], elM[1]);
  const elK = elL > 0.2 ? Math.min(1.5, 1 / elL) / elL : 0;
  const elD = [elM[0] * elK, elM[1] * elK];
  const elU = [-elD[0], -elD[1]];
  // the tube: over the shoulder, down the upper arm, the forearm, to the mouth at the wrist (a little flared)
  const mouthA = off(wr, v2, 7);
  const mouthB = off(wr, t2, 7.4);
  const tube = poly(cr([off(sh, v1, 6.4), off(lerpP(sh, el, 0.5), v1, 6.2), off(el, elU, 6.4), off(lerpP(el, wr, 0.5), v2, 6.6), mouthA, [wr[0] + u2[0] * 1.6, wr[1] + u2[1] * 1.6], mouthB, off(lerpP(el, wr, 0.5), t2, 7), off(el, elD, 6.8), off(lerpP(sh, el, 0.5), t1, 6.2), off(sh, t1, 5.6), [sh[0] - u1[0] * 3, sh[1] - u1[1] * 3]], true, 4));
  const elCap = ell(el[0], el[1], 6.4, 6.4);
  // the bag: hanging from under her forearm, from near the elbow to near the wrist, its corners where the springs are
  const a0 = off(lerpP(el, wr, 0.12), d2, 6.4);
  const a1 = off(lerpP(el, wr, 0.9), d2, 6.8);
  const [c0, c1] = bag;
  const rnd = (p, q, r) => lerpP(p, q, r);
  const bagShape = poly(cr([a1, rnd(a1, c1, 0.5), rnd(c1, a1, 0.16), [lerp(c1[0], c0[0], 0.1), lerp(c1[1], c0[1], 0.1) + 1.4], [lerp(c1[0], c0[0], 0.5), lerp(c1[1], c0[1], 0.5) + 2], [lerp(c1[0], c0[0], 0.9), lerp(c1[1], c0[1], 0.9) + 1.4], rnd(c0, a0, 0.16), rnd(a0, c0, 0.5), a0, lerpP(a0, a1, 0.5)], true, 4));
  // (a round cap over her shoulder, part of the sleeve, so the sleeve's root covers her shoulder however her arm swings)
  // (the near one up over the shoulder's top; the far one, seen over her back, tucked lower so it never humps above
  // her shoulder line, with its underarm below)
  const capC = S.pit ? [sh[0] + u1[0] * 1.2, sh[1] + u1[1] * 1.2] : [sh[0] - u1[0] * 1.2, sh[1] - u1[1] * 1.2];
  const cap = S.pit ? ell(capC[0], capC[1], 6.4, 6.4) : ell(capC[0], capC[1], 7.2, 7.2);
  // (and its underarm, from that cap down to her kimono's armpit, when it's given one)
  const gus = S.pit ? poly(ribbon([capC, S.pit], (t) => lerp(13, 7, t), { n: 4 })) : null;
  for (const s of [bagShape, tube, cap, elCap, gus]) if (s) P.add(s, kimFill(S.light));
  // (the bag's inside: its open back edge turned, the coral lining showing down it)
  const back = cr([a0, rnd(a0, c0, 0.5), rnd(c0, a0, 0.12)], false, 4);
  P.band(bagShape, back.map(([x, y]) => [x + (c0[0] - a0[0] > 0 ? 0.8 : -0.8) * 0, y]), swell(1.6, 0.6), C.lin, { n: 2 });
  P.band(bagShape, back, swell(0.5, 0.2), rgba(C.linL, 0.8), { n: 2 });
  // shade: under the arm along the tube, the bag's fold where it hangs from the forearm, its round bottom
  P.band(tube, cr([off(sh, d1, 4.2), off(el, elD, 5), off(wr, d2, 5.4)], false, 4), swell(2.2, 0.4), rgba(C.kimDD, 0.55), { blur: 1 });
  P.band(tube, cr([off(sh, up1, 4.4), off(el, elU, 4.4), off(wr, up2, 4.8)], false, 4), swell(1.4, 0.3), rgba('#ffffff', 0.75), { blur: 0.8 });
  P.band(bagShape, cr([a0, lerpP(a0, a1, 0.5), a1], false, 3).map(([x, y]) => [x + d2[0] * 1.6, y + d2[1] * 1.6]), swell(2, 0.3), rgba(C.kimDD, 0.5), { blur: 0.9 });
  P.band(bagShape, cr([[lerp(c1[0], c0[0], 0.1), lerp(c1[1], c0[1], 0.1)], [lerp(c1[0], c0[0], 0.5), lerp(c1[1], c0[1], 0.5) + 0.6], [lerp(c1[0], c0[0], 0.9), lerp(c1[1], c0[1], 0.9)]], false, 4), swell(1.6, 0.3), rgba(C.kimDDD, 0.5), { blur: 0.8 });
  // a fold down the bag from the elbow's end
  const fold = cr([lerpP(a0, a1, 0.42), lerpP(lerpP(a0, a1, 0.42), lerpP(c0, c1, 0.4), 0.55), lerpP(c0, c1, 0.4)], false, 4);
  P.band(bagShape, fold, swell(1.1, 0.2), rgba(C.kimDD, 0.5), { blur: 0.6 });
  P.band(bagShape, fold.map(([x, y]) => [x + 1, y]), swell(0.5, 0.1), rgba('#ffffff', 0.6), { blur: 0.4 });
  // her print on it: two snowflakes and a sun
  const mid = lerpP(lerpP(a0, a1, 0.5), lerpP(c0, c1, 0.5), 0.5);
  flake(P, mid[0] - 2, mid[1] - 1.6, 1.8, 0.3, rgba(C.flake, 0.8), bagShape);
  flake(P, lerp(el[0], wr[0], 0.3) + up2[0] * 2, lerp(el[1], wr[1], 0.3) + up2[1] * 2, 1.4, 0.7, rgba(C.flake, 0.7), tube);
  sunMark(P, mid[0] + 2.6, mid[1] + 3, 1.3, rgba(C.sun, 0.7), bagShape);
  // the coral piping round the bag's bottom
  P.band(bagShape, cr([rnd(c1, a1, 0.16), [lerp(c1[0], c0[0], 0.5), lerp(c1[1], c0[1], 0.5) + 1.2], rnd(c0, a0, 0.16)], false, 5), () => 1.1, C.lin, { n: 1 });
  // the mouth at her wrist: the coral lining inside, a deep shade where her hand goes in
  const mouth = poly(cr([mouthA, lerpP(mouthA, mouthB, 0.5).map((v, i) => v + u2[i] * 1.8), mouthB, lerpP(mouthA, mouthB, 0.5).map((v, i) => v - u2[i] * 1.2)], true, 4));
  P.detail(mouth, lin(mouthA[0], mouthA[1], mouthB[0], mouthB[1], [[0, C.linL], [0.5, C.lin], [1, C.linD]]), { clip: tube, stroke: C.linInk, slw: 0.5 });
  P.detail(ell(wr[0] + u2[0] * 0.6, wr[1] + u2[1] * 0.6, 2.6, 2.6), rgba(C.linInk, 0.5), { clip: mouth, blur: 0.8 });
  const all = new Path2D();
  all.addPath(tube);
  all.addPath(bagShape);
  all.addPath(cap);
  all.addPath(elCap);
  if (gus) all.addPath(gus);
  return { P, path: all };
}

// ---------- fixed pieces ----------
// her neck, and the skin in her collar's V
export function neckPiece() {
  return piece('yk:neck', [-6, -112, 9, -86], (P) => {
    const neck = poly(cr([[-3.4, -110], [4.6, -110], [4.8, -101], [6.4, -96], [3.4, -88], [-0.6, -96], [-3.4, -101]], true, 3));
    P.add(neck, lin(0, -110, 0, -88, [[0, SK.sh2], [0.3, SK.sh1], [0.6, SK.base], [1, SK.hi]]), true, { lc: '#a690c6', lw: LW });
    P.detail(poly([[-6, -112], [9, -112], [9, -105], [-6, -103]]), rgba(SK.sh3, 0.4), { clip: neck, blur: 1.2 });
    P.band(neck, [[-1.6, -104], [-1.2, -99], [0.6, -94]], swell(1, 0.2), rgba(SK.sh1, 0.6), { blur: 0.6 });
  }, { out: '#a690c6', lw: LW });
}
// her collar: the kimono's white collar crossing at her front, the near side over the far, the coral under-collar
// along its inner edge; standing a little off her nape behind (the posture check reads it: 'yk:collar')
export function collarPiece() {
  return piece('yk:collar', [-9, -108, 13, -84], (P) => {
    const far = [[-6.4, -105.2], [-2.4, -101.4], [1.4, -95], [3.8, -88.6]];
    const near = [[9.8, -104.2], [8.2, -99], [6, -93.2], [3.6, -87.8]];
    const bandF = poly(ribbon(far, () => 2.8, { n: 6 }));
    const bandN = poly(ribbon(near, () => 3.1, { n: 6 }));
    // (the coral under-collar: a thin edge along each band's inner side, toward her neck)
    const inF = poly(ribbon(far.map(([x, y]) => [x + 1.7, y - 0.3]), () => 0.9, { n: 6 }));
    const inN = poly(ribbon(near.map(([x, y]) => [x - 1.8, y - 0.2]), () => 0.95, { n: 6 }));
    P.add(inF, C.lin, true, { lc: C.linInk, lw: 0.8 });
    P.add(bandF, lin(0, -105, 0, -88, [[0, C.kimD], [1, C.kim]]), true, { lc: C.kimInk, lw: LW });
    P.add(inN, C.lin, true, { lc: C.linInk, lw: 0.8 });
    P.add(bandN, lin(10, -104, 3, -88, [[0, C.kimL], [1, C.kim]]), true, { lc: C.kimInk, lw: LW });
    P.band(bandN, near.map(([x, y]) => [x - 0.8, y]), swell(0.7, 0.2), rgba('#ffffff', 0.9), { blur: 0.3 });
    P.band(bandF, far.map(([x, y]) => [x + 0.6, y + 0.4]), swell(0.9, 0.2), rgba(C.kimDD, 0.5), { blur: 0.4 });
    // (the near band's shade cast on the far one where it crosses)
    P.detail(ell(3.2, -90, 2.4, 1.6), rgba(C.kimDD, 0.55), { clip: bandF, blur: 0.6 });
  }, { out: C.kimInk, lw: LW });
}
// her obi: wide, sky blue with white wave crests; coral obiage peeking over its top; a gold cord round it with her sun
// clasp at the front
export const OBI = { top: -88.4, bot: -69.8, xF: -15.8, xN: 16.6, clasp: [4.8, -78.6] };
export function obiPiece() {
  return piece('yk:obi', [-18, -92, 20, -66], (P) => {
    const { top, bot, xF, xN, clasp } = OBI;
    const band = poly(cr([[xF, top + 1.4], [lerp(xF, xN, 0.5), top - 0.4], [xN, top + 0.8], [xN + 0.6, lerp(top, bot, 0.5)], [xN, bot - 0.8], [lerp(xF, xN, 0.5), bot + 0.6], [xF, bot - 0.8], [xF - 0.5, lerp(top, bot, 0.5)]], true, 4));
    // the obiage: a soft coral roll along its top
    const age = poly(cr([[xF + 0.6, top + 1.6], [lerp(xF, xN, 0.3), top - 1.2], [lerp(xF, xN, 0.7), top - 1.6], [xN - 0.6, top + 1], [lerp(xF, xN, 0.7), top + 1], [lerp(xF, xN, 0.3), top + 1.2]], true, 4));
    P.add(age, lin(0, top - 2, 0, top + 1.6, [[0, C.linL], [1, C.lin]]), true, { lc: C.linInk, lw: 0.9 });
    P.band(age, [[xF + 2, top + 0.2], [0, top - 1], [xN - 2, top - 0.4]], swell(0.5, 0.1), rgba('#ffffff', 0.6), { blur: 0.3 });
    P.add(band, lin(xN, top, xF, bot, [[0, C.obiL], [0.4, C.obi], [1, C.obiD]]), true, { lc: C.obiInk, lw: LW });
    // wave crests: rows of soft white arcs
    for (const [y, x0, n] of [[top + 4.6, xF + 2, 5], [top + 10.6, xF + 5, 5], [top + 16, xF + 2, 5]]) {
      for (let i = 0; i < n; i++) {
        const cx = x0 + i * 6.4;
        const p = new Path2D();
        p.ellipse(cx, y, 2.6, 2.2, 0, Math.PI * 1.05, Math.PI * 1.95);
        ink(P, p, rgba(C.wave, 0.75), 0.55, { clip: band });
        const q = new Path2D();
        q.ellipse(cx, y + 0.3, 1.5, 1.2, 0, Math.PI * 1.1, Math.PI * 1.9);
        ink(P, q, rgba(C.wave, 0.45), 0.4, { clip: band });
      }
    }
    // (round: lit along its top, shaded under; deep at the far side where it turns away)
    P.band(band, [[xF + 1, top + 2], [0, top + 1], [xN - 1, top + 1.8]], swell(1.2, 0.2), rgba('#ffffff', 0.45), { blur: 0.6 });
    P.band(band, [[xF + 1, bot - 1.6], [0, bot - 0.6], [xN - 1, bot - 1.4]], swell(1.6, 0.2), rgba(C.obiInk, 0.35), { blur: 0.8 });
    P.detail(ell(xF + 1, lerp(top, bot, 0.5), 3.4, 10), rgba(C.obiInk, 0.3), { clip: band, blur: 1.4 });
    // the gold cord, and the sun clasp on it
    const cord = [[xF, clasp[1] + 0.6], [lerp(xF, clasp[0], 0.5), clasp[1] - 0.3], [clasp[0], clasp[1]], [lerp(clasp[0], xN, 0.5), clasp[1] - 0.2], [xN, clasp[1] + 0.4]];
    P.band(band, cord, () => 1, C.goldD, { n: 4 });
    P.band(band, cord.map(([x, y]) => [x, y - 0.3]), () => 0.45, C.goldL, { n: 4 });
    const [cx, cy] = clasp;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const r1 = i % 2 ? 4.2 : 4.8;
      P.add(poly(ribbon([[cx + Math.cos(a) * 2.8, cy + Math.sin(a) * 2.8], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]], swell(0.8, 0.5), { n: 2 })), C.gold, true, { lc: C.goldInk, lw: 0.7 });
    }
    const disc = ell(cx, cy, 3.1, 3.1);
    P.add(disc, rad(cx + 0.8, cy - 0.9, 3.8, [[0, C.goldL], [0.5, C.gold], [1, C.goldD]]), true, { lc: C.goldInk, lw: 0.8 });
    // (its little face: closed happy eyes, a smile; a coral bead hanging from it)
    for (const s of [-1, 1]) ink(P, curve([[cx + s * 1.5 - 0.6, cy - 0.2], [cx + s * 1.5, cy - 0.8], [cx + s * 1.5 + 0.6, cy - 0.2]], 3), C.goldInk, 0.35);
    ink(P, curve([[cx - 0.8, cy + 0.9], [cx, cy + 1.4], [cx + 0.8, cy + 0.9]], 3), C.goldInk, 0.35);
    P.detail(ell(cx + 1, cy - 1.4, 0.9, 0.5), rgba('#ffffff', 0.8), { blur: 0.15 });
  }, { out: C.obiInk, lw: LW });
}
// her obi's butterfly bow behind her back (it peeks out past her far side; the painter springs it)
export const BOW_AT = [-13.4, -82];
export function bowPiece() {
  return piece('yk:bow', [-24, -92, -3, -72], (P) => {
    const [bx, by] = BOW_AT;
    // (a small butterfly bow: two round loops up and back, two short tails down; only its far half peeks past her)
    const wing = (pts, sh) => {
      const s = poly(cr(pts, true, 4));
      P.add(s, lin(bx, by - 12, bx - 14, by + 12, [[0, C.obiL], [0.5, C.obi], [1, C.obiD]]), true, { lc: C.obiInk, lw: LW });
      P.band(s, sh, swell(1.2, 0.2), rgba(C.obiInk, 0.35), { blur: 0.7 });
      return s;
    };
    const up = wing([[bx, by - 0.8], [bx - 3.6, by - 7.4], [bx - 7.8, by - 9], [bx - 9.4, by - 6], [bx - 6.6, by - 2.2]], [[bx - 1.4, by - 2], [bx - 4.8, by - 5.4], [bx - 7.6, by - 6.6]]);
    const dn = wing([[bx, by + 0.8], [bx - 2.6, by + 5.6], [bx - 5.6, by + 8.6], [bx - 7.4, by + 7], [bx - 5, by + 2]], [[bx - 1.2, by + 2], [bx - 3.6, by + 4.6], [bx - 5.6, by + 6.6]]);
    for (const s of [up, dn]) P.detail(ell(bx - 5, by - 2, 2.6, 3.4), rgba('#ffffff', 0.3), { clip: s, blur: 0.8 });
    const knot = ell(bx - 0.6, by, 2, 2.6);
    P.add(knot, lin(bx - 3, by - 3, bx + 1, by + 3, [[0, C.obiL], [1, C.obiD]]), true, { lc: C.obiInk, lw: LW });
  }, { out: C.obiInk, lw: LW });
}

// ---------- her hands ----------
// Every finger her own (the finger rule): each a soft round-tipped ribbon in two joints from its knuckle, in a named
// shape: 'rest' relaxed, fingers together and softly curled in; 'fan' closed round her fan's sticks, the thumb over;
// 'open' spread wide (a throw's end); 'point'; 'pinch' (thumb and first finger together on her hairpin); 'shade' flat.
// In her hand's frame at rest: the wrist at JD.wr, the hand hanging down (+y); her fingers curl in toward her body
// (−x on her near side), k 'N' near, 'F' far.
// (each finger: spread from straight down, curl of its middle and its tip joints, 0 straight .. 1 folded)
const FINGERS = {
  rest: { f: [[0.1, 0.25, 0.35], [0.03, 0.2, 0.3], [-0.04, 0.22, 0.32], [-0.12, 0.3, 0.38]], th: [0.35, 0.2] },
  fan: { f: [[0.04, 0.95, 0.9], [0, 1, 0.95], [-0.04, 1, 0.95], [-0.08, 1, 0.9]], th: [0.9, 0.5] },
  open: { f: [[0.45, 0, 0.05], [0.15, 0, 0.05], [-0.15, 0, 0.05], [-0.45, 0.05, 0.1]], th: [-0.2, 0] },
  point: { f: [[0.04, 0, 0], [0, 0.95, 0.9], [-0.04, 1, 0.9], [-0.08, 1, 0.85]], th: [0.8, 0.4] },
  pinch: { f: [[0.1, 0.55, 0.5], [0, 0.8, 0.7], [-0.05, 0.85, 0.75], [-0.1, 0.9, 0.8]], th: [0.75, 0.25] },
  shade: { f: [[0.08, 0.05, 0.05], [0.03, 0.04, 0.04], [-0.03, 0.04, 0.04], [-0.08, 0.06, 0.06]], th: [0.2, 0.1] },
};
export const HAND_SHAPES = Object.keys(FINGERS);
export function handPiece(k, shape = 'rest') {
  const sh = FINGERS[shape] ?? FINGERS.rest;
  const [wx, wy] = JD[`wr${k}`];
  const s = k === 'N' ? 1 : -1;
  // (which way her fingers fold: in toward her body)
  const inX = -s;
  return piece(`yk:hand:${k}:${shape}`, [wx - 8, wy - 2, wx + 8, wy + 13], (P) => {
    const palm = poly(cr([[wx - 2.3, wy + 0.2], [wx + 2.3, wy + 0.2], [wx + 2.7, wy + 2.8], [wx + 2.5, wy + 5.2], [wx, wy + 5.7], [wx - 2.5, wy + 5.2], [wx - 2.7, wy + 2.8]], true, 3));
    const skin = lin(wx + 2.5, wy, wx - 2.5, wy + 9, [[0, SK.hi], [0.5, SK.base], [1, SK.sh1]]);
    const fingers = [];
    sh.f.forEach(([a, c1, c2], i) => {
      // (knuckles across the palm's bottom, first finger on her outer side)
      const kx = wx + s * (1.9 - i * 1.25);
      const len = [3.4, 3.9, 3.7, 3][i];
      const base = [kx, wy + 4.8 + Math.abs(i - 1.5) * 0.25];
      const a0 = Math.PI / 2 - a * s;
      const a1 = a0 + inX * c1 * 1.3 * -1;
      const a2 = a1 + inX * c2 * 1.5 * -1;
      // (folding in, it shortens as we see it end on)
      const mid = [base[0] + Math.cos(a1) * len * 0.52 * (1 - c1 * 0.25), base[1] + Math.sin(a1) * len * 0.52 * (1 - c1 * 0.35)];
      const tip = [mid[0] + Math.cos(a2) * len * 0.44 * (1 - c2 * 0.3), mid[1] + Math.sin(a2) * len * 0.44 * (1 - c2 * 0.4)];
      fingers.push(poly(ribbon([base, mid, tip], (u) => 0.78 - 0.14 * u, { n: 5 })));
    });
    // the thumb: from her palm's inner side, along it, folding over the fingers as `fold` rises
    const [fold, bend] = sh.th;
    const tb = [wx + inX * 2.1, wy + 1.8];
    const ta = Math.PI / 2 + inX * -(0.5 - fold * 0.8) * -1;
    const tmid = [tb[0] + Math.cos(ta) * 2.3, tb[1] + Math.sin(ta) * 2.3];
    const tt = ta - inX * bend * 0.9;
    const ttip = [tmid[0] + Math.cos(tt) * 1.9, tmid[1] + Math.sin(tt) * 1.9];
    const thumb = poly(ribbon([tb, tmid, ttip], (u) => 0.95 - 0.18 * u, { n: 5 }));
    // (outlines first, then fills: one hand)
    for (const f of [palm, ...fingers, thumb]) P.add(f, skin, true, { lc: '#a690c6', lw: 0.85 });
    // the soft shade between her fingers, her nails' tiny gloss, the palm's light
    fingers.forEach((f, i) => P.detail(f, rgba(SK.sh1, 0.18 + i * 0.05), { blur: 0.3 }));
    P.glow(palm, wx + s * 0.8, wy + 2.4, 3, SK.hi, 0.6);
    P.detail(ell(wx, wy + 0.5, 2.4, 0.8), rgba(SK.sh2, 0.5), { clip: palm, blur: 0.6 });
    P.detail(ell(wx + inX * 1, wy + 4.6, 2, 1), rgba(SK.sh2, 0.35), { clip: palm, blur: 0.6 });
  }, { out: '#a690c6', lw: 0.85 });
}

// ---------- her fan ----------
// A folding fan, painted with a summer sea under a big round sun, bamboo ribs: `open` 0 (shut, a slim bundle) .. 1
// (spread wide in a half circle); its pivot at its rivet, held in her fist; pointing along +x in its own frame.
export function fanPainter(open) {
  const P = new Painter({ out: C.ribInk, lw: 1 });
  const span = lerp(0.16, 2.5, clamp(open, 0, 1));
  const r0 = 4.2;
  const r1 = 17;
  const n = 11;
  const a0 = -span / 2;
  // the paper: from r0 to r1 over the span, its top edge scalloped a little between ribs
  const outer = [];
  for (let i = 0; i <= n * 3; i++) {
    const a = a0 + (span * i) / (n * 3);
    const r = r1 - (i % 3 === 0 ? 0 : 0.35 * open);
    outer.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const inner = [];
  for (let i = n * 3; i >= 0; i--) {
    const a = a0 + (span * i) / (n * 3);
    inner.push([Math.cos(a) * r0 * 1.6, Math.sin(a) * r0 * 1.6]);
  }
  const paper = poly([...outer, ...inner]);
  // (the sea and the sky, laid across the spread fan: sky at its far edge, the sea on the lower half, a sun)
  const sky = lin(0, -r1, 0, r1, [[0, C.sky], [0.5, '#e6f8ff'], [0.52, C.sea], [1, C.seaD]]);
  P.add(paper, sky);
  if (open > 0.3) {
    const k = clamp((open - 0.3) / 0.5, 0, 1);
    P.detail(ell(Math.cos(-0.2) * 11, Math.sin(-0.2) * 11 - 2, 3.4, 3.4), rgba('#ff9058', k), { clip: paper });
    P.detail(ell(Math.cos(-0.2) * 11, Math.sin(-0.2) * 11 - 2, 5.4, 5.4), rgba('#ffd27a', 0.4 * k), { clip: paper, blur: 1.2 });
    // (waves: a few white crests along the sea)
    for (const [r, a1] of [[14, 0.2], [11.4, 0.45], [14.4, 0.7], [9.4, 0.15]]) {
      const p = new Path2D();
      p.arc(Math.cos(a1) * r, Math.sin(a1) * r, 1.4, Math.PI * 1.1, Math.PI * 1.9);
      ink(P, p, rgba(C.foam, 0.9 * k), 0.5, { clip: paper });
    }
  }
  // the folds: alternate panels a touch darker, so it reads pleated
  for (let i = 0; i < n; i++) {
    if (i % 2) continue;
    const aa = a0 + (span * i) / n;
    const ab = a0 + (span * (i + 1)) / n;
    P.detail(poly([[Math.cos(aa) * r0, Math.sin(aa) * r0], [Math.cos(aa) * r1, Math.sin(aa) * r1], [Math.cos(ab) * r1, Math.sin(ab) * r1], [Math.cos(ab) * r0, Math.sin(ab) * r0]]), rgba(C.seaD, 0.12), { clip: paper });
  }
  // the ribs, and the two guards on the outside
  for (let i = 0; i <= n; i++) {
    const a = a0 + (span * i) / n;
    const guard = i === 0 || i === n;
    const end = guard ? r1 + 0.4 : r0 * 1.7;
    P.add(poly(ribbon([[0, 0], [Math.cos(a) * end, Math.sin(a) * end]], () => (guard ? 0.75 : 0.42), { n: 2 })), C.rib, guard, { lc: C.ribInk, lw: 0.6 });
  }
  P.add(ell(0, 0, 0.9, 0.9), C.goldD, true, { lc: C.goldInk, lw: 0.5 });
  // (a light along its far edge)
  P.band(paper, outer.slice(2, -2).map(([x, y]) => [x * 0.94, y * 0.94]), swell(0.6, 0.1), rgba('#ffffff', 0.5), { blur: 0.3 });
  return { P, path: paper };
}

// ---------- her mist ----------
// Below her hem she's frost: a soft mist pouring from under it, curling back behind her into a wisp (she floats; no
// feet). hem: the hem's points; tail: the wisp's curl points (the painter springs and drifts them); a the mist's light.
export function mistPainter(hem, tail, al = 1) {
  const P = new Painter({ out: C.mistD, lw: 0.8 });
  const L = hem[0];
  const R = hem.at(-1);
  const body = poly(cr([[L[0] + 1, L[1] - 2], [L[0] - 0.4, L[1] + 3], ...tail, [lerp(L[0], R[0], 0.5), R[1] + 8], [R[0] - 1, R[1] + 3], [R[0] - 0.4, R[1] - 2]], true, 5));
  P.detail(body, lin(0, L[1] - 2, 0, L[1] + 14, [[0, rgba(C.mistD, 0.95 * al)], [0.5, rgba(C.mist, 0.85 * al)], [1, rgba(C.mistD, 0.4 * al)]]), { blur: 1.4 });
  P.detail(body, rgba('#ffffff', 0.45 * al), { blur: 2.6 });
  P.band(body, cr([[L[0] + 2, L[1] + 1], [lerp(L[0], R[0], 0.5), L[1] + 4], [R[0] - 2, R[1] + 1]], false, 4), swell(2.2, 0.4), rgba('#b9d4f6', 0.7 * al), { blur: 1.2 });
  // (a curl of brighter frost along its middle)
  P.band(body, cr([[lerp(L[0], R[0], 0.6), L[1] + 2], [lerp(L[0], R[0], 0.3), L[1] + 6], ...tail.slice(0, -1)], false, 4), swell(1.6, 0.3), rgba('#ffffff', 0.7 * al), { blur: 0.9 });
  return { P, path: body };
}
void taper;
