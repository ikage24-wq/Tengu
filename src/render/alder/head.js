// Mother Alder's head, final art (2026-11-29; drawn from scratch after the concept, built the way Lady
// Chanterelle's and Warden Nightquill's were: Lady Marigold's art style, the hair rules in the game's CLAUDE.md).
// Painted with the bosses' fine painting kit (render/bossart/kit.js) in her own design units (a face about 41
// wide, its middle at the origin), one light from the upper right.
// The ancient dryad of the oldest tree, dozing for a hundred years: serene, gentle, slow, motherly.
//   face   her own: a gentle, slightly long face, soft cheeks, a small soft pointed chin
//   ears   long leaf-shaped ears, her skin turning a soft new-leaf green toward their tips
//   hair   moss green, from a side part: a fringe sweeping across her forehead to her far temple, long locks
//          either side falling past her shoulders, long soft waves down her back to her waist, the ends
//          paling to sage; a few round rosettes of pale lichen and tiny pink blossoms in it
//   crown  a circlet of woven twigs on her head, small leaves along it, three short twigs rising with a
//          round leaf bud each (never antlers), blossoms at its front
//   eyes   her own: long gentle almonds, the outer corners drooping (serene, sleepy), a dewy jade iris with an
//          amber heart like sap, a leaf-shaped glint; long soft lashes
//   brows  long thin gentle arches, sage green
//   mouth  small, soft; a serene smile
//   glasses none
import { TAU, lerp, clamp, cr, poly, smooth, ell, ribbon, sideOf, swell, taper, rgba, mixHex, lin, rad, hlock, star4, piece, drawPiece } from '../bossart/kit.js';
import { crownShine } from '../bossart/hair.js';
import { aboutPivot } from '../bossart/parts.js';

export const G = 0.56;
// (fine lines: she is drawn BIGK times her base's size, so the head's lines are thinned to match)
const BIGK = 2.3;
const LWD = 2 / (1.3 * G) / BIGK;
export const T = {
  out: '#6a4a40',
  SK: { hi: '#fffcf4', base: '#fbefe2', sh1: '#eed2c2', sh2: '#dab0a2', deep: '#bc8c80', blush: '#f4a6ac', lip: '#e08088', lipDk: '#a04a54', mouth: '#5a2430' },
  // (a deep mossy teal-green, darker and cooler than her leaves, so hair and leaves read apart)
  HR: { hi: '#d8f0e0', lt: '#8cbc9a', base: '#4e8a6a', sh1: '#38684e', sh2: '#264c38', deep: '#183426', rim: '#c8ecd4', out: '#1c3628' },
  WOOD: { hi: '#e8c898', lt: '#b88a58', base: '#8a6038', sh: '#5e3e22', out: '#3e2614' },
  LEAF: ['#e4f6b0', '#a8d468', '#6aa840', '#447a2a'],
  BLOOM: ['#ffffff', '#ffe0ea', '#f6aac0', '#d8788e'],
  LICHEN: ['#f0f6e4', '#cfe0c0', '#a4bc98'],
  EY: { dk: '#123a2c', mid: '#2a7a5c', base: '#4ab088', lt: '#bff0d4', pupil: '#0a1c14', ring: '#0c2a20', amber: '#f0b040', gold: '#ffe8a0' },
  LASH: '#2a2a1e',
};

// ---------- Her face: gentle and a little long, soft cheeks, a small soft pointed chin ----------
// (2026-11-30, the player: "alder needs a better head, seems too large and wide": a slimmer oval now, NX of its
// old width and the jaw tapering a little more toward the chin, the whole head smaller on her (index.js HS); the
// hair, crown, braid and ears are drawn NX as wide to follow it, round it as before)
const NX = 0.9;
const HEAD_PTS = (() => {
  const jaw = (x, y) => x * NX * (y > 8 ? 1 - 0.05 * ((y - 8) / 19) : 1);
  const upR = [[0, -24], [11.4, -22.4], [17.8, -16], [20.2, -6.6], [20.2, 2.4]].map(([x, y]) => [jaw(x, y), y]);
  const lowR = [[19.4, 9.6], [17.4, 15.4], [13.8, 20.2], [9.2, 23.8], [4.6, 26], [1.4, 26.8]].map(([x, y]) => [jaw(x, y), y]);
  const lowL = lowR.map(([x, y]) => [-x, y]).reverse();
  const upL = upR.slice(1).map(([x, y]) => [-x, y]).reverse();
  return cr([...upR, ...lowR, [0, 27], ...lowL, ...upL], true, 3);
})();
export const HEAD = () => poly(HEAD_PTS);

// ---------- Hair (designed, then drawn; no stray lines: every line inside the hair is drawn right after its own
// lock, clipped to it, before the locks in front) ----------
const FY = [-40, 80];
// moss green down from the roots, paling to sage at the ends
const hairFill = (y0, y1) => lin(0, y0, 0, y1, [[0, mixHex(T.HR.base, T.HR.hi, 0.16)], [0.4, T.HR.base], [0.75, mixHex(T.HR.base, T.HR.lt, 0.55)], [1, '#d4ecd8']]);
const CROWN = [[23.6, -4], [24.2, -13.4], [20.6, -22.8], [12.4, -29.2], [0, -31.8], [-12.4, -29.2], [-20.6, -22.8], [-24.2, -13.4], [-23.6, -4]];
const EDGE = [[-20.2, 1], [-17.6, -6.4], [-12.8, -13], [-7.2, -16.8], [0, -18], [7.2, -16.8], [12.8, -13], [17.6, -6.4], [20.2, 1]];
// The fringe: from her side part (over her near eye) sweeping across her forehead to her far temple in long soft
// locks, a short pair falling the other way from the part; their tips soft and round. Each [line root..tip,
// width, shade side, main?].
const FRINGE_LOCKS = [
  [[[7.4, -27.2], [8, -18], [8.6, -10], [8, -3.6]], taper(7.4, 2.8, 0.28), 1, true],
  [[[8.6, -27], [11, -19], [13.4, -11], [14.8, -4.6]], taper(8.2, 3, 0.28), 1, true],
  [[[10.6, -26.4], [14.6, -19], [17.6, -11], [19, -3]], taper(7.4, 2.6, 0.3), 1, true],
  [[[6, -27.6], [5, -18], [2.4, -9], [-1, -3.2]], taper(8.6, 3, 0.28), -1, true],
  [[[4.6, -27.6], [2, -18], [-4, -9.6], [-9.4, -4]], taper(8.8, 3, 0.28), -1, true],
  [[[3.2, -27.8], [-1, -19], [-8.6, -11], [-15, -4.4]], taper(8.6, 3, 0.28), -1, true],
  [[[1.6, -27.8], [-4.6, -20], [-12.4, -12], [-19, -2.4]], taper(8, 2.8, 0.28), -1, true],
  [[[3.6, -26.6], [0.4, -17.6], [-5.6, -9.4]], taper(2.2, 0.6), -1, false],
  [[[9.6, -26.4], [12.6, -18.6], [15.6, -10.4]], taper(2, 0.6), 1, false],
];
// the long locks either side of her face, from under her crown past her jaw to her shoulders
const SIDE_LOCKS = (s) => [
  [[[s * 18.4, -12], [s * 20.8, 0], [s * 21, 12], [s * 20, 24], [s * 18.6, 34]], taper(7, 2.6, 0.3), -s],
  [[[s * 16.6, -10], [s * 18.2, 2], [s * 17.8, 14], [s * 16.6, 23]], taper(4.6, 1.8, 0.3), -s],
];
// The hair behind her head: a deep mass from the crown, and three long soft waves a side flowing down her back
// past her shoulder blades, each ending in a soft round sage tip; a few lichen rosettes on them.
const BACK = 78;
function backPiece() {
  const { HR, LICHEN } = T;
  return piece('al:back', [-40, -46, 40, BACK + 4], (P) => {
    const pts = [[22.8, -6], [27, 10], [27.6, 30], [25.4, 52], [20, 68], [8, 72], [0, 70], [-8, 72], [-20, 68], [-25.4, 52], [-27.6, 30], [-27, 10], [-22.8, -6], [-21.8, -22], [-12.4, -30.8], [0, -32.6], [12.4, -30.8], [21.8, -22]];
    const back = smooth(pts, 5);
    P.add(back, lin(0, -32, 0, 72, [[0, mixHex(HR.base, HR.sh1, 0.4)], [1, mixHex(HR.sh1, HR.sh2, 0.5)]]));
    P.band(back, [[-16, 16], [0, 20], [16, 16]], 9, rgba(HR.deep, 0.45), { blur: 1.4 });
    const fill = hairFill(-30, 76);
    const locks = [];
    for (const s of [-1, 1]) {
      for (const [line, w0, w1] of [
        [[[s * 10, -26], [s * 21, -10], [s * 25.6, 10], [s * 23.6, 32], [s * 25.6, 52], [s * 21.4, 70]], 10, 4.6],
        [[[s * 15, -22], [s * 25, -6], [s * 28.4, 14], [s * 26, 36], [s * 27.6, 56], [s * 24.4, 74]], 9, 4.2],
        [[[s * 19, -16], [s * 27.4, 0], [s * 29.8, 18], [s * 27.8, 40], [s * 28.6, 60], [s * 26.4, 72]], 7, 3.4],
      ]) locks.push(hlock(P, HR, line, taper(w0, w1, 0.3), { shade: -s, fill, fy: FY, gy: [-12, 2], strands: 1, gloss: 0.5, edge: 0.4 }));
    }
    // (lichen: small soft pale rosettes sitting on the hair, each a few round frills, a shade under each)
    // (2026-11-29, "very detailed") blossoms caught in her back hair
    for (const [x, y, r, rot] of [[-27, 22, 1.6, 0.3], [25.6, 44, 1.4, 1]]) blossom(P, x, y, r, rot);
    for (const [x, y, r] of [[-25, 40, 1.8], [26.6, 58, 1.6]]) {
      P.detail(ell(x + 0.3, y + 0.6, r * 1.3, r), rgba(HR.deep, 0.35), { blur: 0.4 });
      for (let k = 0; k < 5; k++) {
        const an = (k / 5) * TAU;
        P.detail(ell(x + Math.cos(an) * r * 0.6, y + Math.sin(an) * r * 0.5, r * 0.6, r * 0.5), lin(x, y - r, x, y + r, [[0, LICHEN[0]], [1, LICHEN[2]]]));
      }
      P.detail(ell(x, y, r * 0.4, r * 0.34), LICHEN[0]);
    }
  }, { out: T.HR.out, lw: LWD });
}
// One side's long locks (each side its own part: sideL, sideR).
// Her flower braid (2026-11-29, richer; its own part, braid): a slim braid falling in front of her far side lock
// from her temple to past her shoulder, its plaits lit along their tops, tiny blossoms woven in, tied off with
// a rose ribbon.
function braidPiece() {
  const { HR } = T;
  return piece('al:braid', [-26, -16, -6, 40], (P) => {
    const n = 9;
    const pts = [];
    for (let k = 0; k <= n; k++) pts.push([lerp(-17.2, -15.4, k / n) + Math.sin(k * 0.8) * 0.4, lerp(-6, 30, k / n)]);
    for (let k = 0; k < n; k++) {
      const [x, y] = pts[k];
      const sd = k % 2 ? 1 : -1;
      const pl = poly(cr([[x + sd * 1.6, y - 0.6], [x + sd * 0.2, y - 1.6], [x - sd * 1.4, y + 1.2], [x - sd * 0.2, y + 3.6], [x + sd * 1.4, y + 2.4]], true, 3));
      P.add(pl, lin(x, y - 1.6, x, y + 3.6, [[0, mixHex(HR.base, HR.hi, 0.25)], [0.5, HR.base], [1, HR.sh1]]), true, { lc: HR.out, lw: LWD * 0.8 });
      P.stroke([[x + sd * 1, y - 0.6], [x - sd * 0.6, y + 1]], rgba(HR.hi, 0.6), 0.25, { clip: pl });
    }
    for (const k of [2, 5]) blossom(P, pts[k][0] + 1.2, pts[k][1] + 1, 1.1, k * 0.7);
    const e = pts[n];
    P.add(ell(e[0] - 1, e[1] - 0.4, 1.2, 0.7, 0.4), '#ec8aa6', true, { lc: '#a04a62', lw: LWD * 0.6 });
    P.add(ell(e[0] + 1, e[1] - 0.4, 1.2, 0.7, -0.4), '#ec8aa6', true, { lc: '#a04a62', lw: LWD * 0.6 });
    P.add(poly(cr([[e[0] - 0.8, e[1]], [e[0] + 0.8, e[1]], [e[0] + 0.5, e[1] + 3.2], [e[0] - 0.6, e[1] + 2.6]], true, 2)), lin(e[0], e[1], e[0], e[1] + 3, [[0, HR.base], [1, '#d4ecd8']]), true, { lc: HR.out, lw: LWD * 0.7 });
  }, { out: T.HR.out, lw: LWD });
}
function sidePiece(s) {
  const { HR } = T;
  return piece(`al:side:${s}`, [-30, -20, 30, 40], (P) => {
    for (const [line, w, sh] of SIDE_LOCKS(s)) {
      const shp = hlock(P, HR, line, w, { shade: sh, fill: hairFill(-14, 36), fy: FY, gy: [-6, 2], strands: 1, rim: 0.5, edge: 0.4 });
      const e = sideOf(line, w, sh * 0.9);
      P.stroke(e.slice(Math.round(e.length * 0.3), Math.round(e.length * 0.8)), rgba(HR.sh2, 0.45), 0.4, { clip: shp });
    }
    // (2026-11-29, "very detailed") two small leaves woven into the long lock, and a tiny blossom
    const [ml] = SIDE_LOCKS(s)[0];
    leaf(P, ml[2][0] - s * 0.6, ml[2][1] + 1, 2.6, s > 0 ? 0.6 : Math.PI - 0.6);
    leaf(P, ml[3][0] - s * 0.4, ml[3][1] - 1, 2.2, s > 0 ? 1.9 : Math.PI - 1.9);
    if (s < 0) blossom(P, ml[2][0] + 0.6, ml[2][1] + 3.2, 1.3, 0.4);
    // (2026-11-29, "plain" -> richer) an ivy vine winding down the long lock from her crown, small heart-
    // shaped ivy leaves along it
    const ivy = [];
    for (let k = 0; k <= 14; k++) {
      const u = k / 14;
      const i = Math.min(ml.length - 2, Math.floor(u * (ml.length - 1)));
      const f = u * (ml.length - 1) - i;
      ivy.push([lerp(ml[i][0], ml[i + 1][0], f) + Math.sin(u * Math.PI * 5) * 1.6 * s, lerp(ml[i][1], ml[i + 1][1], f)]);
    }
    P.stroke(ivy, '#4e7a34', 0.35);
    for (let k = 2; k < 14; k += 3) {
      const [x, y] = ivy[k];
      const hp = poly(cr([[x, y + 1.3], [x - 1.2, y], [x - 0.7, y - 1], [x, y - 0.5], [x + 0.7, y - 1], [x + 1.2, y]], true, 3));
      P.add(hp, lin(x, y - 1, x, y + 1.3, [[0, '#a8d070'], [1, '#5e9038']]), true, { lc: '#2e5420', lw: LWD * 0.5 });
    }
  }, { out: T.HR.out, lw: LWD });
}
// Her leaf ears (each its own part: earL, earR): long and leaf-shaped, pointing out and up from under her hair,
// her skin turning a soft new-leaf green toward the tip, a fine lit vein down the middle, a shade inside.
function earPiece(s) {
  const { SK, LEAF } = T;
  return piece(`al:ear:${s}`, [-34, -14, 34, 16], (P) => {
    const b0 = [s * 19.4, -1];
    const tip = [s * 30.4, -9.6];
    const ear = poly(cr([[s * 19, 7.4], [s * 23.4, 6], [s * 27.6, 1.4], tip, [s * 26, -5.4], [s * 22, -3.4], b0], true, 4));
    P.add(ear, lin(s * 19, 0, tip[0], tip[1], [[0, SK.base], [0.55, mixHex(SK.base, LEAF[0], 0.4)], [1, LEAF[1]]]), true, { lc: T.out });
    P.detail(poly(cr([[s * 20.4, 4.4], [s * 23.6, 2.6], [s * 26.6, -2.4], [s * 24, -1.4], [s * 21.4, 0.6]], true, 3)), rgba(SK.sh2, 0.5), { clip: ear, blur: 0.5 });
    P.stroke(cr([[s * 20.6, 3.4], [s * 24.6, -0.6], [s * 29, -8]], false, 4), rgba(LEAF[0], 0.8), 0.3, { clip: ear });
    P.band(ear, [[s * 22, 6.4], [s * 26.6, 2], [s * 29.6, -7]], swell(0.6, 0.05), rgba('#ffffff', 0.55), { blur: 0.2 });
  }, { out: T.out, lw: LWD });
}
// Her crown and fringe, as one piece: the crown lit from above with a ring of shine, then the fringe's locks,
// each lit by the one light, its side lines right after it, inside it; one glint per lock on the shine ring.
function fringePiece() {
  const { HR } = T;
  return piece('al:fringe', [-28, -40, 28, 8], (P) => {
    const cap = poly(cr([...EDGE, ...CROWN], true, 5));
    const capFill = lin(0, -31, 0, 4, [[0, mixHex(HR.base, HR.hi, 0.3)], [0.5, HR.base], [1, mixHex(HR.base, HR.sh1, 0.36)]]);
    P.add(cap, capFill);
    P.detail(poly(cr(ribbon(EDGE, () => 3, { n: 4 }), true, 2)), rgba(HR.sh1, 0.4), { clip: cap, blur: 0.6 });
    const sides = new Path2D();
    sides.rect(-30, -34, 60, 40);
    P.detail(sides, lin(-25, 0, 25, 0, [[0, rgba(HR.sh1, 0.4)], [0.25, rgba(HR.sh1, 0)], [0.75, rgba(HR.sh1, 0)], [1, rgba(HR.sh1, 0.32)]]), { clip: cap });
    crownShine(P, HR, cap, -22, CROWN.slice(1, 5).map(([x, y]) => [x - 1.6, y + 1.3]).reverse());
    // (her side part: a soft shade line where the hair parts)
    P.stroke(cr([[6.4, -31], [6, -28.4], [5.2, -26.6]], false, 3), rgba(HR.sh2, 0.5), 0.5, { clip: cap });
    const shapes = FRINGE_LOCKS.map(([line, w, sh, main]) => {
      const shp = hlock(P, HR, line, w, { shade: sh, fill: capFill, gloss: 0, gy: [-21, -15], strands: main ? 1 : 0, outline: main, tone: main ? 0 : -0.06 });
      if (main) for (const k of [-0.9, 0.9]) {
        const e = sideOf(line, w, k);
        P.stroke(e.slice(Math.round(e.length * 0.3), Math.round(e.length * 0.8)), rgba(HR.sh2, 0.5), 0.42, { clip: shp });
      }
      return shp;
    });
    const arcY = (dx) => -17.6 + 5.6 * (dx / 20) ** 2;
    shapes.forEach((shp, i) => {
      const [line, w, sd, main] = FRINGE_LOCKS[i];
      const mid = sideOf(line, w, -sd * 0.12);
      const hit = mid.findIndex(([x, y]) => y > arcY(x) - 0.4);
      if (hit < 0) return;
      const seg = mid.slice(Math.max(0, hit - 3), hit + 4);
      if (seg.length < 3) return;
      const k = main ? 1 : 0.7;
      P.detail(poly(ribbon(seg, swell(1.15 * k, 0.05), { n: 1 })), rgba(HR.hi, 0.6), { clip: shp, blur: 0.25 });
      P.detail(poly(ribbon(seg.slice(1, -1), swell(0.42 * k, 0.03), { n: 1 })), rgba('#ffffff', 0.85), { clip: shp, blur: 0.08 });
    });
  }, { out: T.HR.out, lw: LWD });
}
// A tiny blossom: five round petals, pale pink deepening to their middles, a gold heart.
function blossom(P, x, y, r, rot = 0) {
  const { BLOOM } = T;
  for (let k = 0; k < 5; k++) {
    const an = rot + (k / 5) * TAU;
    const px = x + Math.cos(an) * r * 0.62;
    const py = y + Math.sin(an) * r * 0.62;
    P.add(ell(px, py, r * 0.5, r * 0.42, an), rad(x, y, r * 1.1, [[0, BLOOM[2]], [0.55, BLOOM[1]], [1, BLOOM[0]]]), true, { lc: BLOOM[3], lw: LWD * 0.6 });
  }
  P.detail(ell(x, y, r * 0.26, r * 0.26), '#ffd860');
}
// A small almond leaf on a twig, lit along its midrib.
function leaf(P, x, y, len, ang) {
  const { LEAF } = T;
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const L = (u, v) => [x + c * u * len - s * v * len, y + s * u * len + c * v * len];
  const sh = poly(cr([L(0, 0), L(0.35, 0.24), L(0.78, 0.18), L(1, 0), L(0.78, -0.18), L(0.35, -0.24)], true, 3));
  P.add(sh, lin(...L(0, 0.3), ...L(0, -0.3), [[0, LEAF[3]], [0.5, LEAF[2]], [1, LEAF[1]]]), true, { lc: '#2e5420', lw: LWD * 0.7 });
  P.stroke([L(0.06, 0), L(0.5, 0.02), L(0.9, 0)], rgba(LEAF[0], 0.8), 0.22, { clip: sh });
}
// Her crown (its own part, crown): a circlet of woven twigs following the top of her head, leaves along it,
// three short twigs rising with a round leaf bud each, blossoms at its front; and a blossom tucked by her far
// temple.
function crownPiece() {
  const { WOOD } = T;
  return piece('al:crown', [-30, -50, 30, -12], (P) => {
    const arc = [[-20.6, -19.4], [-16.6, -25.6], [-9.6, -30], [0, -31.8], [9.6, -30], [16.6, -25.6], [20.6, -19.4]];
    // the rising twigs first (behind the circlet), each ending in a round bud
    for (const [x0, y0, x1, y1] of [[-9, -29.6, -11, -38], [0.6, -31.6, 1.2, -40.4], [9.6, -29.6, 12, -37.6]]) {
      const tw = poly(ribbon(cr([[x0, y0], [mix(x0, x1, 0.5) + 0.6, mix(y0, y1, 0.5)], [x1, y1]], false, 4), (u) => 1.1 - u * 0.5, { n: 1 }));
      P.add(tw, lin(x0 - 1, 0, x0 + 1, 0, [[0, WOOD.sh], [1, WOOD.lt]]), true, { lc: WOOD.out, lw: LWD * 0.8 });
      leaf(P, x1, y1 + 0.4, 4, -Math.PI / 2 - 0.5);
      leaf(P, x1, y1 + 0.4, 3.6, -Math.PI / 2 + 0.6);
    }
    // the circlet: two twigs woven round each other
    for (const ph of [0, Math.PI]) {
      const pts = [];
      for (let k = 0; k <= 40; k++) {
        const u = k / 40;
        const i = Math.min(arc.length - 2, Math.floor(u * (arc.length - 1)));
        const f = u * (arc.length - 1) - i;
        const x = lerp(arc[i][0], arc[i + 1][0], f);
        const y = lerp(arc[i][1], arc[i + 1][1], f) + Math.sin(u * TAU * 4 + ph) * 0.7;
        pts.push([x, y]);
      }
      const tw = poly(ribbon(pts, () => 1.3, { n: 1 }));
      P.add(tw, lin(0, -33, 0, -18, [[0, WOOD.lt], [1, WOOD.base]]), true, { lc: WOOD.out, lw: LWD * 0.8 });
      P.stroke(pts.map(([x, y]) => [x + 0.2, y - 0.35]), rgba(WOOD.hi, 0.55), 0.25, { clip: tw });
    }
    // leaves along it, alternately leaning out
    [[-18.6, -22.4, -2.6], [-13.6, -27.6, -2.2], [-4.6, -31.2, -1.7], [5, -31.2, -1.4], [14, -27.6, -0.9], [19, -22.2, -0.5]].forEach(([x, y, a]) => leaf(P, x, y, 4.6, a));
    // blossoms at its front, and one by her far temple
    blossom(P, -15.2, -25.6, 2.4, 0.3);
    blossom(P, 3.4, -31.6, 2.2, 0.9);
    blossom(P, 16.8, -24.6, 1.9, 0.1);
    blossom(P, -21.2, -10.4, 2, 0.6);
  }, { out: WOOD.out, lw: LWD });
}
const mix = lerp;

// ---------- Faces ----------
// Each expression: eye (lid lowered, iris size ik, look, wide) or closed; mouth; brow (raised +, drawn down -;
// sad: inner ends lifted); blush.
const EXPR = {
  serene: { eye: { lid: 0.34 }, mouth: 'soft', brow: 0.2, blush: 0.45 },
  asleep: { closed: 'down', mouth: 'soft', brow: 0.1, blush: 0.45 },
  drowsy: { eye: { lid: 0.6 }, mouth: 'small', brow: 0.3, blush: 0.4 },
  waking: { eye: { lid: 0, wide: 1.12, ik: 0.9 }, mouth: 'o', brow: 0.9, blush: 0.5 },
  smile: { closed: 'happy', mouth: 'smile', brow: 0.4, blush: 0.7 },
  sad: { eye: { lid: 0.3, look: [0, 0.18] }, mouth: 'frown', brow: 0.6, sad: true, blush: 0.4 },
  stern: { eye: { lid: 0.36 }, mouth: 'flat', brow: -1, blush: 0.3 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: 1, blush: 0.4 },
  dizzy: { closed: 'dizzy', mouth: 'wave', brow: 0.6, blush: 0.4 },
  // (her lullaby fight, 2026-11-30: she fights asleep, singing, tossing in her sleep; her eyes open only to
  // look on the tank tenderly, to plead and to let go)
  troubled: { closed: 'down', mouth: 'frown', brow: 0.5, sad: true, blush: 0.35 },
  restless: { closed: 'down', mouth: 'wave', brow: 0.85, sad: true, blush: 0.4 },
  sing: { closed: 'down', mouth: 'o', brow: 0.55, blush: 0.55 },
  tender: { eye: { lid: 0.52, look: [0, 0.16] }, mouth: 'soft', brow: 0.55, blush: 0.7 },
  worried: { eye: { lid: 0.12, wide: 1.04, look: [0, 0.12] }, mouth: 'small', brow: 0.75, sad: true, blush: 0.45 },
  plead: { eye: { lid: 0.06, wide: 1.08, ik: 1.04 }, mouth: 'o', brow: 0.85, sad: true, blush: 0.55 },
};
export const FACES = Object.keys(EXPR);
// (her eyes sized with her face: when it went NX as wide they were left as big and crowded it, up against her
// side locks; the player: "her face kinda looks ugly")
const EK = 0.9;
const EYES = [[-8.2, -1], [8.2, 1]];
const EYE_Y = 6.8;
// long gentle almonds, the outer corners drooping (serene), the lid flattening as it lowers
function eyeShape(x, y, o, sp) {
  const w = 12.8 * EK;
  const h = 10.4 * EK * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const inner = [x - o * w * 0.48, y + h * 0.02];
  const outer = [x + o * w * 0.52, y + h * 0.16];
  const top = [inner, [x - o * w * 0.3, y - h * 0.44 + L * 0.9], [x + o * w * 0.06, y - h * 0.5 + L], [x + o * w * 0.38, y - h * 0.3 + L * 0.85], outer];
  const bot = [outer, [x + o * w * 0.36, y + h * 0.44], [x, y + h * 0.5], [x - o * w * 0.34, y + h * 0.4], inner];
  return { w, h, inner, outer, top, bot };
}
const normalAt = (pts, i, o) => {
  const a0 = pts[Math.max(0, i - 1)];
  const b0 = pts[Math.min(pts.length - 1, i + 1)];
  const l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
  return [o * (b0[1] - a0[1]) / l, -o * (b0[0] - a0[0]) / l];
};
const bandOf = (mid, wid) => {
  const Lp = [];
  const Rp = [];
  for (let i = 0; i < mid.length; i++) {
    const a0 = mid[Math.max(0, i - 1)];
    const b0 = mid[Math.min(mid.length - 1, i + 1)];
    const l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
    const nx = -(b0[1] - a0[1]) / l;
    const ny = (b0[0] - a0[0]) / l;
    Lp.push([mid[i][0] + nx * wid[i] * 0.5, mid[i][1] + ny * wid[i] * 0.5]);
    Rp.push([mid[i][0] - nx * wid[i] * 0.5, mid[i][1] - ny * wid[i] * 0.5]);
  }
  return poly(cr([...Lp, ...Rp.reverse()], true, 3));
};
function openEye(P, clip, x, y, o, sp) {
  const E = eyeShape(x, y, o, sp);
  const { EY, SK } = T;
  const top = cr(E.top, false, 6);
  const bot = cr(E.bot, false, 6);
  const white = poly([...top, ...bot.slice(1)]);
  // a warm shade on the lid
  P.detail(poly(ribbon(top.map(([px, py]) => [px, py - 1.8]), (u) => 2.4 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 0.2, { n: 1 })), rgba('#dca090', 0.4), { clip, blur: 1 });
  P.detail(white, lin(x, y - E.h * 0.5, x, y + E.h * 0.5, [[0, '#f2e6e0'], [0.35, '#ffffff'], [1, '#fff8f2']]), { clip });
  const look = sp.look ?? [0, 0];
  const ir = 5.9 * EK * (sp.ik ?? 1);
  const ix = x + look[0] * E.w * 0.5 + o * 0.3;
  const iy = y + look[1] * E.h * 0.5 + E.h * 0.06;
  const ry = ir * 1.08;
  const iris = ell(ix, iy, ir, ry);
  // Her iris (2026-11-29, "special iris rule": her own, never generic): a cross-section of living wood in
  // jade: soft growth rings, light and dark in turn and a little uneven, round a warm amber heartwood like sap;
  // a pupil shaped like a seed, pointed up as if about to sprout; a dewdrop glint high on it and a small round
  // drop low opposite; a dark rim and a bright bounce of light along its lower edge.
  P.detail(iris, rad(ix, iy - ry * 0.3, ir * 1.3, [[0, EY.mid], [0.6, EY.base], [1, EY.dk]]), { clip: [white] });
  const ringAt = (rr, wob, ph) => {
    const pts = [];
    for (let k = 0; k <= 36; k++) {
      const an = (k / 36) * TAU;
      const w = 1 + Math.sin(an * 3 + ph) * wob + Math.sin(an * 5 + ph * 2) * wob * 0.5;
      pts.push([ix + Math.cos(an) * ir * rr * w, iy + Math.sin(an) * ry * rr * w]);
    }
    return pts;
  };
  [[0.9, 0.025, 0.4, 'dk', 0.34, 0.45], [0.78, 0.03, 1.3, 'lt', 0.3, 0.35], [0.67, 0.035, 2.1, 'dk', 0.26, 0.3], [0.57, 0.04, 2.9, 'lt', 0.32, 0.3]].forEach(([rr, wob, ph, c, al, w]) => {
    P.stroke(ringAt(rr, wob, ph), rgba(c === 'dk' ? EY.dk : EY.lt, al), w, { clip: [white, iris] });
  });
  // the heartwood: amber sap, glowing a little
  P.detail(ell(ix, iy + 0.1, ir * 0.46, ry * 0.46), rad(ix, iy + 0.1, ir * 0.5, [[0, rgba(EY.gold, 0.95)], [0.6, rgba(EY.amber, 0.9)], [1, rgba(EY.amber, 0)]]), { clip: [white, iris], blur: 0.25 });
  P.detail(ell(ix, iy + ry * 0.46, ir * 0.8, ry * 0.4), rgba(EY.lt, 0.55), { clip: [white, iris], blur: 0.5 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: [white, iris], stroke: rgba(EY.dk, 0.8), slw: 1.2, blur: 0.45 });
  P.detail(poly(ribbon(cr([[ix - ir * 0.62, iy + ry * 0.56], [ix, iy + ry * 0.88], [ix + ir * 0.62, iy + ry * 0.56]], false, 6), swell(0.7, 0.03), { n: 1 })), rgba(EY.lt, 0.9), { clip: [white, iris], blur: 0.3 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: [white], stroke: EY.ring, slw: 0.6 });
  // the seed pupil: round below, pointed above
  const pr = ir * 0.3;
  const seedP = poly(cr([[ix, iy - pr * 1.55], [ix + pr * 0.62, iy - pr * 0.4], [ix + pr * 0.95, iy + pr * 0.45], [ix + pr * 0.5, iy + pr * 1.05], [ix, iy + pr * 1.15], [ix - pr * 0.5, iy + pr * 1.05], [ix - pr * 0.95, iy + pr * 0.45], [ix - pr * 0.62, iy - pr * 0.4]], true, 3));
  P.detail(seedP, lin(ix, iy - pr * 1.5, ix, iy + pr, [[0, EY.dk], [0.4, EY.pupil], [1, EY.pupil]]), { clip: [white] });
  P.detail(poly(ribbon(top, () => E.h * 0.2, { n: 1 })), rgba('#dcaa9a', 0.5), { clip: [white], blur: 0.6 });
  // her glints: a dewdrop high on the outer side of the iris (round below, pointed above), a small round drop
  // low opposite
  const gx = ix - o * ir * 0.42;
  const gy = iy - ry * 0.06;
  const dr = ir * 0.19;
  const dew = poly(cr([[gx, gy - dr * 1.7], [gx + dr * 0.7, gy - dr * 0.2], [gx + dr * 0.8, gy + dr * 0.5], [gx, gy + dr], [gx - dr * 0.8, gy + dr * 0.5], [gx - dr * 0.7, gy - dr * 0.2]], true, 3));
  P.detail(dew, '#ffffff', { clip: [white] });
  P.detail(ell(ix + o * ir * 0.38, iy + ry * 0.42, ir * 0.12, ir * 0.12), 'rgba(255,255,255,0.85)', { clip: [white] });
  // the upper lashes: a soft line hugging the lid, fuller toward the drooping outer corner, a long soft tail
  // curving down and out; two soft lashes at the corner
  const N = top.length;
  const th = (u) => (0.5 + 1.2 * u + 0.3 * Math.sin(Math.PI * u)) * (0.5 + 0.5 * EK);
  const lashMid = [];
  const lashW = [];
  for (let i = 0; i < N; i++) {
    const n = normalAt(top, i, o);
    const t = th(i / (N - 1));
    lashMid.push([top[i][0] + n[0] * t * 0.5, top[i][1] + n[1] * t * 0.5]);
    lashW.push(t);
  }
  const e0 = lashMid[N - 1];
  const tE = lashW[N - 1];
  for (const [[dx, dy], k] of [[[1, 0.5], 0.6], [[1.8, 1.1], 0.3], [[2.3, 1.6], 0.06]]) {
    lashMid.push([e0[0] + o * dx, e0[1] + dy]);
    lashW.push(tE * k);
  }
  P.detail(bandOf(lashMid, lashW), lin(E.inner[0], 0, E.outer[0], 0, [[0, mixHex(T.LASH, SK.deep, 0.45)], [0.3, T.LASH], [1, T.LASH]]));
  for (const u of [0.7, 0.86]) {
    const i = Math.round(u * (N - 1));
    const n = normalAt(top, i, o);
    const r0 = [top[i][0] + n[0] * lashW[i] * 0.55, top[i][1] + n[1] * lashW[i] * 0.55];
    P.detail(bandOf([r0, [r0[0] + n[0] * 0.9 + o * 0.6, r0[1] + n[1] * 0.9], [r0[0] + n[0] * 1.5 + o * 1.4, r0[1] + n[1] * 1.5 + 0.3]], [lashW[i] * 0.7, lashW[i] * 0.45, 0.1]), T.LASH);
  }
  P.stroke(cr(E.top.slice(1, 5).map(([px, py]) => [px, py - 2.4]), false, 4), rgba(SK.deep, 0.6), 0.38);
  P.stroke(cr(E.bot.slice(1, 4), false, 4), rgba(SK.deep, 0.55), 0.4);
  P.detail(ell(E.inner[0] + o * 0.6, E.inner[1] - 0.1, 0.8, 0.55), rgba('#f2a6b0', 0.7));
}
function closedEye(P, x, y, o, kind) {
  const w = 12.4 * EK;
  const L = T.LASH;
  if (kind === 'happy') {
    P.stroke(cr([[x - o * w * 0.5, y + 1.6], [x, y - 2], [x + o * w * 0.5, y + 1.8]], false, 5), L, 1.3);
  } else if (kind === 'hurt') {
    // (> <, each point toward the nose: the player, 2026-11-29)
    P.stroke([[x + o * w * 0.45, y - 2.2], [x - o * w * 0.3, y + 0.4], [x + o * w * 0.45, y + 2.8]], L, 1.3);
  } else if (kind === 'dizzy') {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const an = (k / 30) * TAU * 1.8;
      const r = 0.6 + (k / 30) * 3.8;
      pts.push([x + Math.cos(an) * r, y + Math.sin(an) * r]);
    }
    P.stroke(pts, L, 0.9);
  } else {
    // asleep: a long soft downward curve, its outer end drooping into a lash tail, two lashes below it
    P.stroke(cr([[x - o * w * 0.48, y + 0.6], [x, y + 2.2], [x + o * w * 0.5, y + 1.6], [x + o * w * 0.66, y + 2.8]], false, 5), L, 1.2);
    for (const u of [0.15, 0.4]) P.stroke([[x + o * w * u, y + 2.2], [x + o * w * (u + 0.05), y + 3.2]], rgba(L, 0.6), 0.3);
  }
}
// Her brows (2026-11-29, "eyebrows rule": her own): two willow leaves, long and slender, widest a little in from
// their inner end and tapering to a fine point at the outer, sage green with a fine lit midrib; they rise when
// she wakes, press down at the inner end when she's stern, and wilt (inner ends up, outer ends drooping) when
// she's sad
function brows(P, clip, ex) {
  const { HR } = T;
  const b = ex.brow;
  for (const [x, o] of EYES) {
    const cx = x - o * 0.6;
    const cy = EYE_Y - 7 - b * 0.7;
    const inner = ex.sad ? -1.5 : Math.min(0, b) * -0.9;
    const outer = ex.sad ? 1.2 : 0.4;
    const mid = [[cx - o * 4.2 * EK, cy + 0.4 + inner], [cx - o * 1.2 * EK, cy - 0.8 + inner * 0.3], [cx + o * 1.8 * EK, cy - 0.5], [cx + o * 4 * EK, cy + outer]];
    const line = cr(mid, false, 6);
    const leafW = (u) => 0.18 + 1.05 * Math.sin(Math.PI * Math.min(1, u * 1.25 + 0.05)) * (1 - u * 0.55);
    const brow = poly(ribbon(line, leafW, { n: 1 }));
    P.detail(brow, lin(cx - o * 4, cy, cx + o * 4, cy, [[0, HR.base], [0.5, mixHex(HR.base, HR.sh1, 0.5)], [1, HR.sh2]]), { clip });
    P.stroke(line.slice(2, Math.round(line.length * 0.82)), rgba(HR.hi, 0.7), 0.16, { clip: [clip, brow] });
  }
}
// Her mouth (2026-11-29, "mouth rule": her own): an upper lip shaped like a petal's bow (two soft arcs meeting in
// a dip), its corners ending in tiny upward curls like a tendril's tips; every open mouth a petal or a bud: a
// bowed top, a rounded or softly pointed bottom, a rose inside.
function mouth(P, clip, kind) {
  const { SK } = T;
  const y = 18.6;
  const st = (pts, w = 0.7, col = SK.lipDk) => P.stroke(cr(pts, false, 5), col, w, { clip });
  // the petal bow across the top of a mouth, xw half its width
  const bow = (xw, yy, dip = 0.35) => [[-xw, yy], [-xw * 0.5, yy - dip], [0, yy - dip * 0.1], [xw * 0.5, yy - dip], [xw, yy]];
  const curl = (sd, x0, y0, up = 1) => st([[x0, y0], [x0 + sd * 0.45, y0 - 0.25 * up], [x0 + sd * 0.4, y0 - 0.6 * up]], 0.45);
  const open = (xw, top, bot, shape = 'petal', inside = true, teeth = false) => {
    const pts = [...bow(xw, top)];
    if (shape === 'bud') pts.push([xw * 0.8, (top + bot) / 2], [xw * 0.3, bot - 0.2], [0, bot], [-xw * 0.3, bot - 0.2], [-xw * 0.8, (top + bot) / 2]);
    else pts.push([xw * 0.85, top + (bot - top) * 0.55], [xw * 0.45, bot - 0.15], [0, bot], [-xw * 0.45, bot - 0.15], [-xw * 0.85, top + (bot - top) * 0.55]);
    const mo = poly(cr(pts, true, 4));
    P.detail(mo, SK.mouth, { clip, stroke: SK.lipDk, slw: 0.4 });
    if (teeth) P.detail(poly([[-5, top - 1], [5, top - 1], [5, top + 0.8], [-5, top + 0.8]]), '#ffffff', { clip: [mo] });
    if (inside) P.detail(ell(0, bot - 0.55, xw * 0.6, 0.75), rgba('#ff9aac', 0.9), { clip: [mo] });
    return mo;
  };
  if (kind === 'soft') {
    // the serene closed smile: the bow drawn as one soft line, its corners curling up
    st(cr([[-2.4, y], [-1.2, y + 0.5], [0, y + 0.35], [1.2, y + 0.5], [2.4, y]], false, 3), 0.65);
    curl(-1, -2.4, y);
    curl(1, 2.4, y);
    P.detail(ell(0, y + 1.5, 1.3, 0.5), rgba(SK.lip, 0.35), { clip, blur: 0.4 });
  } else if (kind === 'small') {
    open(1, y, y + 1.3, 'bud');
  } else if (kind === 'o') {
    open(1.5, y - 0.2, y + 2.6, 'bud');
  } else if (kind === 'frown') {
    st([[-2.4, y + 0.9], [-1.2, y + 0.1], [0, y + 0.05], [1.2, y + 0.1], [2.4, y + 0.9]], 0.7);
    curl(-1, -2.4, y + 0.9, -0.8);
    curl(1, 2.4, y + 0.9, -0.8);
  } else if (kind === 'flat') {
    st([[-2.3, y + 0.3], [-1.1, y + 0.05], [0, y + 0.2], [1.1, y + 0.05], [2.3, y + 0.35]], 0.7);
  } else if (kind === 'grit') {
    const mo = open(3, y, y + 2, 'petal', false);
    P.detail(poly([[-3, y - 0.5], [3, y - 0.5], [3, y + 1.6], [-3, y + 1.6]]), '#ffffff', { clip: [mo] });
  } else if (kind === 'wave') {
    st([[-3, y + 0.6], [-1.4, y - 0.4], [0, y + 0.6], [1.4, y - 0.4], [3, y + 0.6]], 0.65);
    curl(-1, -3, y + 0.6);
    curl(1, 3, y + 0.6);
  } else if (kind === 'smile') {
    open(2.8, y - 0.3, y + 2.5, 'petal');
    curl(-1, -2.8, y - 0.3);
    curl(1, 2.8, y - 0.3);
  } else if (kind.startsWith('say-')) {
    const k = kind.slice(4);
    if (k === 'm') {
      st([[-2.1, y + 0.3], [-1, y + 0.6], [0, y + 0.45], [1, y + 0.6], [2.1, y + 0.3]], 0.8);
    } else if (k === 's') open(1.9, y - 0.1, y + 1.6, 'petal');
    else if (k === 'a') open(2.3, y - 0.3, y + 3, 'petal');
    else if (k === 'o') open(1.4, y - 0.4, y + 2.4, 'bud', false);
    else if (k === 'e') open(2.7, y - 0.1, y + 1.5, 'petal', false, true);
    else open(3, y - 0.4, y + 3.8, 'petal', true, true);
  }
}
export function facePiece(name, blink = false, say = null) {
  const ex = EXPR[name] ?? EXPR.serene;
  const { SK } = T;
  return piece(`al:face:${name}:${blink ? 1 : 0}:${say ?? ''}`, [-24, -27, 24, 29], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -24, 0, 27, [[0, SK.hi], [0.55, SK.base], [1, mixHex(SK.base, SK.sh1, 0.45)]]), true, { stroke: rgba(SK.deep, 0.3), slw: 0.5 });
    P.glow(head, 7, -6, 18, SK.hi, 0.42);
    P.band(head, [[-19.6, -6], [-20, 4], [-18.6, 13], [-13.4, 21]].map(([x, y]) => [x * NX, y]), swell(3.4, 0.3), rgba(SK.sh1, 0.62), { blur: 1.2 });
    P.glow(head, 12, 10.6, 7, SK.hi, 0.6);
    for (const sd of [-1, 1]) P.band(head, [[sd * 19, 11], [sd * 16.8, 17], [sd * 12.6, 21.6], [sd * 6.4, 25.2]].map(([x, y]) => [x * NX * 0.97, y]), swell(2.2, 0.2), rgba(SK.sh1, sd < 0 ? 0.44 : 0.26), { blur: 1.1 });
    P.detail(ell(0.6, 24.4, 3, 1.5), rad(0.6, 24.4, 3, [[0, rgba(SK.hi, 0.75)], [1, rgba(SK.hi, 0)]]), { clip: head });
    // the fringe's soft shadow on her face
    for (const [line, w, , main] of FRINGE_LOCKS) if (main) P.detail(poly(ribbon(line.map(([x, y]) => [x * NX + 0.4, y + 2]), w, { n: 8 })), rgba(SK.sh2, 0.5), { clip: head, blur: 0.8 });
    P.band(head, [[20, -2], [19.8, 7], [17.8, 14], [13.4, 20]].map(([x, y]) => [x * NX * 0.98, y]), swell(1, 0.1), rgba('#fff6ea', 0.85), { blur: 0.5 });
    for (const [bx] of EYES) P.detail(ell(bx * 1.22, 14.4, 5.2, 2.4), rgba(SK.blush, ex.blush * 0.8), { clip: head, blur: 1.2 });
    const kind = blink ? 'down' : ex.closed;
    for (const [x, o] of EYES) {
      if (kind) closedEye(P, x, EYE_Y, o, kind);
      else openEye(P, head, x, EYE_Y, o, ex.eye);
    }
    brows(P, head, ex);
    // her nose: small and straight, a soft shade down its shadow side, a tip of light
    P.stroke(cr([[-0.4, 9.4], [-0.8, 12.6], [-0.4, 14.2]], false, 3), rgba(SK.sh2, 0.5), 0.5, { clip: head, blur: 0.3 });
    P.detail(ell(-0.4, 14.4, 1, 0.6), rgba(SK.sh2, 0.4), { clip: head, blur: 0.4 });
    P.detail(ell(0.3, 13.8, 0.6, 0.45), rgba('#ffffff', 0.85), { clip: head });
    mouth(P, head, say ?? ex.mouth);
  }, { out: T.out, lw: LWD });
}
// Her brows again, alone, to show through her fringe (the anime way)
function browsPiece(name) {
  const ex = EXPR[name] ?? EXPR.serene;
  return piece(`al:brows:${name}`, [-20, -8, 20, 8], (P) => brows(P, HEAD(), ex), { out: T.out, lw: LWD });
}

// ---------- Drawing her head each frame ----------
// q: { face, jig, sway, mouth }; a.parts her parts rig (alder/index.js AL_PARTS)
export function drawHeadBack(ctx, a, mode, q, flash) {
  const j = clamp(q.jig ?? 0, -1, 1);
  ctx.save();
  ctx.scale(NX, 1);
  aboutPivot(ctx, 0, -24, a.parts?.backHair ?? 0);
  ctx.translate(0, -10);
  ctx.scale(1 + j * 0.02, 1 / (1 + j * 0.02));
  ctx.translate(0, 10);
  drawPiece(ctx, backPiece(), mode, flash);
  ctx.restore();
}
export function drawHeadFront(ctx, a, mode, q, flash) {
  const t = a.t ?? 0;
  const f = FACES.includes(q.face) ? q.face : 'serene';
  const blink = !EXPR[f].closed && (t % 6.1) < 0.16;
  const P = a.parts ?? {};
  // (her leaf ears first, under her side locks)
  for (const [s, part] of [[-1, 'earL'], [1, 'earR']]) {
    ctx.save();
    ctx.scale(NX, 1);
    aboutPivot(ctx, s * 20, 2, P[part] ?? 0);
    drawPiece(ctx, earPiece(s), mode, flash);
    ctx.restore();
  }
  drawPiece(ctx, facePiece(f, blink, q.mouth ?? null), mode, flash);
  const sw = clamp(q.sway ?? 0, -0.08, 0.08);
  const at = (k) => {
    ctx.translate(0, -30);
    ctx.rotate(sw * k);
    ctx.translate(0, 30);
  };
  // (each with its part's turn about its own root; each hair piece's outline drawn again over her face in the
  // fill pass, the face's fill having covered it: Lady Marigold's way)
  const list = [
    [sidePiece(-1), 0.3, 'sideL', -18.4, -12],
    [sidePiece(1), 0.3, 'sideR', 18.4, -12],
    [braidPiece(), 0.3, 'braid', -17.2, -6],
    [fringePiece(), 0.35, 'fringe', 0, -28],
    [crownPiece(), 0.3, 'crown', 0, -30],
  ];
  for (const [pc, k, part, px, py] of list) {
    const ang = P[part] ?? 0;
    if (mode === 'fill' && pc.key !== 'al:crown' && pc.key !== 'al:braid') {
      ctx.save();
      ctx.clip(HEAD());
      ctx.scale(NX, 1);
      at(k);
      aboutPivot(ctx, px, py, ang);
      drawPiece(ctx, pc, 'line', 0);
      ctx.restore();
    }
    ctx.save();
    ctx.scale(NX, 1);
    at(k);
    aboutPivot(ctx, px, py, ang);
    drawPiece(ctx, pc, mode, flash);
    ctx.restore();
    if (pc.key === 'al:fringe' && mode === 'fill') {
      ctx.save();
      ctx.globalAlpha *= 0.6;
      drawPiece(ctx, browsPiece(f), 'fill', flash);
      ctx.restore();
    }
  }
}
