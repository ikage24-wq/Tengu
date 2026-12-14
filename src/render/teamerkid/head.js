// The Iced-Tea Merkid's head (2026-12-14, a new monster for the Tanuki Tea Terraces' Mist Hollow in the Lantern
// Tanuki's slot). The player: "This is a humanoid looking character so it must follow chant", and on a first head
// built from the Snow Girl's: "hair bad eyes bad neck no connected ... snow girl is a bad example, chant is a perfect
// example". So it is painted with Lady Chanterelle's craft (render/chanterelle/head.js): her thin lines in the hair's
// own warm colour and never over the face, glossy locks with soft round tips (the kit's hlock), a crown with a ring of
// shine and a rim, one glint per fringe lock, her eye (a detailed iris, a full lash line swelling to the outer corner,
// a lid crease, a soft lower lid), her face's soft shading. Her own look, never Chanterelle's.
// Her design units: her face about 42 wide, its middle at the origin, y down, one light from the upper right.
// Who she is: a little merkid of about eight from the iced pond at the bottom of the terraces, who has taken it on
// herself to serve iced tea to everyone who passes, wanted or not; bright, bossy, very proud of her tray.
//   face   a child's: a round forehead, full soft cheeks low, a small round chin; warm peach skin (her body's), cold-
//          pink cheeks and nose from the ice, a few faint freckles over her nose
//   ears   little fins, clear ice-blue, fanned out from under her hair
//   eyes   four on the switch, each its own iris and glint: tea, boba, lemon, mint
//   brows  short and soft, milk-tea
//   hair   milk tea: a warm caramel-brown shading to rose-brown, a pale cream highlight and rim (the cream poured in)
import { TAU, lerp, cr, poly, smooth, ell, ribbon, sideOf, swell, taper, rgba, mixHex, lin, rad, hlock, star4, piece, drawPiece } from '../bossart/kit.js';
import { clump, castOnFace, crownShine } from '../bossart/hair.js';
import { blinker, closeLids, faceSwitch } from '../bossart/face.js';

// (her head is drawn headK() of the base's units to one of hers, base.js; the player, 2026-12-14, "I think head shape is
// to big": three sizes on the switch, each with her chin kept where it was)
export const SIZE_STYLES = {
  A: { label: 'A  as it was (0.36)', k: 0.36 },
  B: { label: 'B  a bit smaller (0.32)', k: 0.32 },
  C: { label: 'C  smaller (0.29)', k: 0.29 },
};
export const SIZE = { style: 'B' };
export const headK = () => (SIZE_STYLES[SIZE.style] ?? SIZE_STYLES.B).k;
// (her chin, in her own units: the base sets her head so it stays at the same place on her neck at every size)
export const CHIN_Y = 23.5;
// (Chanterelle's fine lines: about 1.7 of a face 41 wide)
const LWD = 1.7;

export const T = {
  out: '#8a6056',
  hairOut: '#7e4630',
  // (her skin her body's own, base.js C, so her head and neck are one skin)
  SK: { hi: '#fff6ee', base: '#ffe2cc', sh1: '#f8d0b8', sh2: '#ecb69c', deep: '#d89a84', cold: '#e4ecff', blush: '#ff9aa4', nose: '#ff9aa8', freckle: '#e0a088', lip: '#ef8a98', lipDk: '#a84a5e', mouth: '#5e2034', tongue: '#ff9ab0' },
  // (milk tea, painted Chanterelle's way: the shades deepening and warming toward rose-brown, a pale cream highlight
  // and rim)
  HR: { hi: '#fff4e2', lt: '#efcfa2', base: '#cf9868', sh1: '#a8664a', sh2: '#7c4038', deep: '#542632', rim: '#fff0d8', out: '#7e4630', cream: '#fbecd6' },
  FIN: { lt: '#f4fcff', base: '#d4f0fb', sh: '#a6d8ee', deep: '#74b4d4', out: '#5a8cb4' },
  LASH: '#3a2228',
  SHADOW: '#f0aa98',
};

// ---------- Her face: a child's, a round forehead, full soft cheeks low, a small round chin ----------
const HEAD_PTS = (() => {
  const upR = [[0, -22.4], [11.4, -21], [17.8, -15.4], [20.6, -6.4], [20.8, 2.4]];
  const lowR = [[20.3, 8.8], [18.8, 13.8], [15.6, 18.2], [11, 21.2], [5.8, 22.9], [1.9, 23.4]];
  const lowL = lowR.map(([x, y]) => [-x, y]).reverse();
  const upL = upR.slice(1).map(([x, y]) => [-x, y]).reverse();
  return cr([...upR, ...lowR, [0, 23.5], ...lowL, ...upL], true, 3);
})();
export const HEAD = () => poly(HEAD_PTS);

// ---------- Eyes (Chanterelle's eye, her own irises): four on the switch ----------
//   shape  round (a child's, big and round, the corners level) | cheeky (the outer corner tipped up: bossy)
//   look   the iris's own pattern: swirl (milk turning through tea) | pearls (a ring of tapioca pearls) | segments (a
//          lemon slice's) | veins (a mint leaf's)
//   glint  round | star | leaf
const IRIS = {
  tea: { dk: '#4a200c', mid: '#904a1a', base: '#d48a36', lt: '#ffdc9c', pupil: '#2a1008', ring: '#3a180a', gold: '#ffe0a0' },
  boba: { dk: '#1a0c10', mid: '#3a2024', base: '#6a4036', lt: '#b48a70', pupil: '#0c0408', ring: '#160a0e', gold: '#e8c8a0' },
  lemon: { dk: '#3a440c', mid: '#748c18', base: '#c4c236', lt: '#fff49c', pupil: '#1e2608', ring: '#2a320a', gold: '#fff8c0' },
  mint: { dk: '#0c3a3c', mid: '#18766e', base: '#40baa4', lt: '#c4fcec', pupil: '#062426', ring: '#0a3032', gold: '#e8fff6' },
};
export const EYE_STYLES = {
  A: { label: 'A  tea: round, iced-tea amber, milk swirling through it', shape: 'round', iris: IRIS.tea, look: 'swirl', glint: 'round', ir: 1.04 },
  B: { label: 'B  boba: round, pearl-dark brown, a ring of tiny pearls, star glints', shape: 'round', iris: IRIS.boba, look: 'pearls', glint: 'star', ir: 1.1 },
  C: { label: 'C  lemon: tipped up at the corner (bossy), lemon gold, slice segments', shape: 'cheeky', iris: IRIS.lemon, look: 'segments', glint: 'round', ir: 1 },
  D: { label: 'D  mint: round, mint teal, a leaf\'s veins, a leaf glint', shape: 'round', iris: IRIS.mint, look: 'veins', glint: 'leaf', ir: 1.04 },
};
export const EYE = { style: 'A' };
const ES = () => EYE_STYLES[EYE.style] ?? EYE_STYLES.A;
const EYE_Y = 7.4;
const EYES = [[-9, -1], [9, 1]];

function eyeShape(x, y, o, sp) {
  const E = eyeShape0(x, y, o, sp);
  // (a lid lowered past the lower lid lies along it: a shut eye, never a fold)
  const botR = E.bot.slice().reverse();
  E.top = E.top.map(([px, py], i) => [px, Math.min(py, botR[i][1] - 0.04)]);
  return E;
}
function eyeShape0(x, y, o, sp) {
  const w = 12;
  const h = 11.4 * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const b = (sp.bot ?? 0) * h;
  const lift = (sp.lift ?? 0) * h;
  let inner;
  let outer;
  let top;
  let bot;
  if (ES().shape === 'cheeky') {
    inner = [x - o * w * 0.5, y + h * 0.12];
    outer = [x + o * w * 0.58, y - h * 0.12 - lift];
    top = [inner, [x - o * w * 0.3, y - h * 0.3 + L * 0.8], [x + o * w * 0.06, y - h * 0.44 + L], [x + o * w * 0.42, y - h * 0.38 + L * 0.9], outer];
    bot = [outer, [x + o * w * 0.4, y + h * 0.26 - b], [x, y + h * 0.4 - b], [x - o * w * 0.32, y + h * 0.36 - b], inner];
  } else {
    // (a child's: big and round, the corners level, the lower lid full)
    inner = [x - o * w * 0.48, y + h * 0.06];
    outer = [x + o * w * 0.5, y + h * 0.0 - lift];
    top = [inner, [x - o * w * 0.34, y - h * 0.4 + L * 0.8], [x + o * w * 0.02, y - h * 0.52 + L], [x + o * w * 0.38, y - h * 0.42 + L * 0.9], outer];
    bot = [outer, [x + o * w * 0.4, y + h * 0.4 - b], [x, y + h * 0.5 - b], [x - o * w * 0.36, y + h * 0.42 - b], inner];
  }
  const cl = closeLids(top, bot, sp.close ?? 0, h, 0.12);
  return { w, h, inner, outer, top: cl.top, bot: cl.bot };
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

// each iris's own pattern, over Chanterelle's detailed iris (fibres, a dark limbal ring, a bright lower rim)
function irisPattern(P, C, kind, ix, iy, ir, ry, EY) {
  if (kind === 'swirl') {
    // milk turning through the tea round the pupil: two soft arms fading out
    for (const ph of [0.4, 0.4 + Math.PI]) {
      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16;
        const an = ph + u * 3.6;
        const r = 0.5 + u * 0.38;
        pts.push([ix + Math.cos(an) * ir * r, iy + 0.3 + Math.sin(an) * ry * r]);
      }
      P.detail(poly(ribbon(pts, (u) => 0.75 * Math.sin(Math.PI * u) + 0.04, { n: 1 })), rgba(EY.gold, 0.5), { clip: C, blur: 0.3 });
    }
  } else if (kind === 'pearls') {
    for (let k = 0; k < 10; k++) {
      const an = (k / 10) * TAU + 0.2;
      const px = ix + Math.cos(an) * ir * 0.68;
      const py = iy + 0.3 + Math.sin(an) * ry * 0.68;
      P.detail(ell(px, py, ir * 0.11, ir * 0.11), rgba(EY.lt, 0.45), { clip: C });
      P.detail(ell(px + 0.14, py - 0.14, ir * 0.035, ir * 0.035), rgba('#ffffff', 0.6), { clip: C });
    }
  } else if (kind === 'segments') {
    for (let k = 0; k < 10; k++) {
      const an = (k / 10) * TAU;
      P.stroke([[ix + Math.cos(an) * ir * 0.46, iy + 0.3 + Math.sin(an) * ry * 0.46], [ix + Math.cos(an) * ir * 0.82, iy + 0.3 + Math.sin(an) * ry * 0.82]], rgba(EY.gold, 0.55), 0.3, { clip: C });
    }
    P.detail(ell(ix, iy + 0.3, ir * 0.86, ry * 0.86), 'rgba(0,0,0,0)', { clip: C, stroke: rgba(EY.gold, 0.45), slw: 0.32 });
  } else {
    P.stroke([[ix, iy - ry * 0.8], [ix, iy + ry * 0.85]], rgba(EY.lt, 0.32), 0.26, { clip: C });
    for (let k = 0; k < 4; k++) {
      const vy = iy + (k / 3 - 0.5) * ry * 1.1;
      for (const sd of [-1, 1]) P.stroke(cr([[ix, vy], [ix + sd * ir * 0.4, vy - ry * 0.12], [ix + sd * ir * 0.76, vy - ry * 0.3]], false, 3), rgba(EY.lt, 0.4), 0.24, { clip: C });
    }
  }
}

function openEye(P, clip, x, y, o, sp) {
  const E = eyeShape(x, y, o, sp);
  const st = ES();
  const EY = st.iris;
  const { SK } = T;
  const top = cr(E.top, false, 6);
  const bot = cr(E.bot, false, 6);
  const white = poly([...top, ...bot.slice(1)]);
  // a warm soft colour on the lid above it
  P.detail(poly(ribbon(top.map(([px, py]) => [px, py - 2]), (u) => 2.4 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 0.2, { n: 1 })), rgba(T.SHADOW, 0.36), { clip, blur: 1 });
  P.detail(white, lin(x, y - E.h * 0.5, x, y + E.h * 0.5, [[0, '#f0e2dc'], [0.35, '#ffffff'], [1, '#fff8f2']]), { clip });
  const look = sp.look ?? [0, 0];
  const ir = 5.3 * (sp.ik ?? 1) * (st.ir ?? 1);
  const ix = x + look[0] * E.w * 0.5 + o * 0.2;
  const iy = y + look[1] * E.h * 0.5 + E.h * 0.06;
  const ry = ir * 1.16;
  const iris = ell(ix, iy, ir, ry);
  const W = [white];
  const WI = [white, iris];
  P.detail(iris, rad(ix, iy - ry * 0.45, ir * 1.35, [[0, EY.dk], [0.34, EY.mid], [0.7, EY.base], [1, EY.lt]]), { clip: W });
  P.detail(ell(ix, iy + ry * 0.42, ir * 0.8, ry * 0.42), rgba(EY.lt, 0.72), { clip: WI, blur: 0.5 });
  // (Chanterelle's detailed iris: a dark limbal ring, fine fibres light and dark in turn, a bright lower rim)
  P.detail(iris, 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(EY.dk, 0.75), slw: 1.3, blur: 0.5 });
  for (let k = 0; k < 30; k++) {
    const an = (k / 30) * TAU + 0.13;
    const c = Math.cos(an);
    const sn = Math.sin(an);
    const r0 = 0.44 + ((k * 7) % 5) * 0.015;
    const r1 = 0.74 + ((k * 11) % 7) * 0.03;
    P.stroke([[ix + c * ir * r0, iy + sn * ry * r0], [ix + c * ir * r1, iy + sn * ry * r1]], k % 2 ? rgba(EY.dk, 0.3) : rgba(EY.lt, 0.38), k % 2 ? 0.2 : 0.24, { clip: WI });
  }
  irisPattern(P, WI, st.look, ix, iy, ir, ry, EY);
  P.detail(poly(ribbon(cr([[ix - ir * 0.62, iy + ry * 0.55], [ix, iy + ry * 0.86], [ix + ir * 0.62, iy + ry * 0.55]], false, 6), swell(0.7, 0.03), { n: 1 })), rgba(EY.lt, 0.85), { clip: WI, blur: 0.3 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: EY.ring, slw: 0.7 });
  const pr = ir * 0.38;
  P.detail(ell(ix, iy + 0.3, pr, ry * 0.44), rad(ix, iy + 0.1, pr * 1.3, [[0, EY.pupil], [0.75, EY.pupil], [1, EY.dk]]), { clip: W });
  // her glint high on the side away from the light's fall, a small second light low opposite
  const gx = ix - o * ir * 0.34;
  const gy = iy - ry * 0.4;
  if (st.glint === 'star') {
    star4(P, gx, gy, ir * 0.42, '#ffffff', 0, { clip: W });
    P.detail(ell(gx, gy, ir * 0.14, ir * 0.14), '#ffffff', { clip: W });
    star4(P, ix + o * ir * 0.4, iy + ry * 0.36, ir * 0.2, 'rgba(255,255,255,0.9)', 0.4, { clip: W });
  } else if (st.glint === 'leaf') {
    const leaf = poly(cr([[gx - o * 1.7, gy + 0.9], [gx - o * 0.2, gy - 1.7], [gx + o * 1.7, gy - 0.7], [gx + o * 0.1, gy + 1.3]], true, 3));
    P.detail(leaf, '#ffffff', { clip: W });
    P.stroke([[gx - o * 1.1, gy + 0.6], [gx + o * 1.1, gy - 0.5]], rgba(EY.lt, 0.6), 0.16, { clip: [white, leaf] });
    P.detail(ell(ix + o * ir * 0.4, iy + ry * 0.38, ir * 0.13, ir * 0.13), rgba('#ffffff', 0.9), { clip: W });
  } else {
    P.detail(ell(gx, gy, ir * 0.3, ir * 0.3), '#ffffff', { clip: W });
    P.detail(ell(ix + o * ir * 0.36, iy + ry * 0.36, ir * 0.13, ir * 0.13), rgba('#ffffff', 0.9), { clip: W });
  }
  // the faint window of light down the iris's far side
  P.detail(poly(ribbon(cr([[ix - o * ir * 0.5, iy + ry * 0.1], [ix - o * ir * 0.62, iy + ry * 0.36], [ix - o * ir * 0.48, iy + ry * 0.58]], false, 4), swell(0.4, 0.02), { n: 1 })), rgba('#ffffff', 0.35), { clip: W, blur: 0.15 });
  // the shade the upper lid and lashes cast across the top of the eye
  P.detail(poly(ribbon(top, () => E.h * 0.24, { n: 1 })), rgba(EY.dk, 0.42), { clip: W, blur: 0.6 });
  // ---- the upper lashes (Chanterelle's): one smooth shape hugging the lid, fine at the inner corner, swelling toward
  // the outer corner, running on past it into a soft short flick (a child's: no wing) ----
  const N = top.length;
  const th = (u) => 0.55 + 1.5 * u + 0.35 * Math.sin(Math.PI * u);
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
  const cheeky = st.shape === 'cheeky';
  const tail = cheeky ? [[[1.4, -0.5], 0.8], [[2.6, -1.2], 0.5], [[3.2, -1.8], 0.05]] : [[[0.8, -0.2], 0.6], [[1.4, -0.5], 0.28], [[1.7, -0.75], 0.05]];
  for (const [[dx, dy], k] of tail) {
    lashMid.push([e0[0] + o * dx, e0[1] + dy]);
    lashW.push(tE * k);
  }
  P.detail(bandOf(lashMid, lashW), lin(E.inner[0], 0, E.outer[0], 0, [[0, mixHex(T.LASH, SK.deep, 0.45)], [0.3, T.LASH], [1, T.LASH]]));
  // (two short soft lashes rising from the outer half, a child's)
  for (const [u, len, rise, w0] of [[0.74, 1.5, 1.6, 0.5], [0.9, 1.8, 1.4, 0.55]]) {
    const i = Math.round(u * (N - 1));
    const n = normalAt(top, i, o);
    const p0 = [top[i][0] + n[0] * lashW[i] * 0.7, top[i][1] + n[1] * lashW[i] * 0.7];
    P.detail(poly(ribbon([p0, [p0[0] + o * len * 0.5, p0[1] - rise * 0.5], [p0[0] + o * len, p0[1] - rise]], (v) => w0 * (1 - v) ** 1.25 + 0.04, { n: 6, caps: false })), T.LASH);
  }
  // the sheen along the line's outer half
  const sh0 = Math.round(N * 0.35);
  P.detail(poly(ribbon(lashMid.slice(sh0, N - 1).map(([px, py], i) => {
    const n = normalAt(top, sh0 + i, o);
    return [px + n[0] * lashW[sh0 + i] * 0.28, py + n[1] * lashW[sh0 + i] * 0.28];
  }), swell(0.2, 0.01), { n: 1 })), rgba('#b08a7a', 0.35), { blur: 0.15 });
  // the lid crease, soft and round
  P.stroke(cr(E.top.slice(1, 5).map(([px, py]) => [px, py - 2.6]), false, 4), rgba(SK.deep, 0.55), 0.36);
  // the lower lid: a soft line, the waterline's shine, the inner corner's pink, a soft lower lash
  P.stroke(cr(E.bot.slice(1, 4), false, 4), rgba(SK.deep, 0.65), 0.42);
  P.detail(poly(ribbon(cr(E.bot.slice(1, 4), false, 4).map(([px, py]) => [px, py - 0.3]), swell(0.3, 0.02), { n: 1 })), rgba('#ffffff', 0.3));
  P.detail(ell(E.inner[0] + o * 0.6, E.inner[1] - 0.2, 0.9, 0.6), rgba('#f2a6b0', 0.7));
  P.detail(poly(ribbon(bot.slice(0, Math.round(bot.length * 0.34)), (u) => 0.55 * (1 - u) ** 0.8 + 0.04, { n: 1 })), rgba(T.LASH, 0.6));
}

// Shut eyes: down (a blink), happy (^ ^), squeeze (> <, a hurt), dizzy.
function closedEye(P, x, y, o, kind, grow = 1) {
  const w = 11.8;
  const L = T.LASH;
  const P0 = P;
  if (grow !== 1) P = { stroke: (pts, c, lw) => P0.stroke(pts.map(([px, py]) => [px, y + (py - y) * grow]), c, lw) };
  if (kind === 'happy') {
    P.stroke(cr([[x - o * w * 0.48, y + 2], [x, y - 2], [x + o * w * 0.5, y + 1.8]], false, 5), L, 1.3);
  } else if (kind === 'squeeze') {
    P.stroke([[x + o * w * 0.44, y - 2.4], [x - o * w * 0.28, y + 0.4], [x + o * w * 0.44, y + 3]], L, 1.3);
  } else if (kind === 'dizzy') {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const an = (k / 30) * TAU * 1.8;
      const r = 0.6 + (k / 30) * 4;
      pts.push([x + Math.cos(an) * r, y + Math.sin(an) * r]);
    }
    P.stroke(pts, L, 0.9);
  } else {
    P.stroke(cr([[x - o * w * 0.48, y + 0.6], [x, y + 2.4], [x + o * w * 0.52, y + 1]], false, 5), L, 1.25);
    P.stroke(cr([[x + o * w * 0.5, y + 1], [x + o * w * 0.64, y + 0.6], [x + o * w * 0.74, y - 0.2]], false, 3), L, 0.7);
  }
}
// Her brows: short and soft, rounded at the inner end, milk-tea. b raised + / down -; pinch (cross); worry.
function brows(P, clip, b, pinch = 0, worry = 0) {
  const { HR } = T;
  for (const [x, o] of EYES) {
    const y0 = EYE_Y - 8.8 - b * 1.2;
    const inner = [x - o * 3.8, y0 + 0.6 + pinch * 2.4 - worry * 2.2];
    const peak = [x + o * 0.6, y0 - 0.8 + pinch * 0.6 - worry * 0.5];
    const tail = [x + o * 4.6, y0 + 0.7 - pinch * 0.9 + worry * 1];
    const line = cr([inner, [x - o * 2.2, y0 - 0.4], peak, [x + o * 3, y0 - 0.2], tail], false, 6);
    const shape = poly(ribbon(line, (u) => (u < 0.15 ? lerp(0.9, 1.1, u / 0.15) : lerp(1.1, 0.25, ((u - 0.15) / 0.85) ** 1.2)), { n: 1 }));
    P.detail(shape, lin(inner[0], 0, tail[0], 0, [[0, HR.sh1], [1, mixHex(HR.base, HR.lt, 0.2)]]), { clip });
  }
}
// Her mouth: small, a child's. w half the width, jaw how open, cL/cR each corner up + or down -, dx pushed aside, teeth,
// tongue (only shouting).
const MOUTH_Y = 17.6;
function lips(P, clip, M) {
  const { SK } = T;
  const y = MOUTH_Y;
  const { w, jaw = 0, cL = 0, cR = 0, dx = 0 } = M;
  const Lc = [dx - w, y - cL];
  const Rc = [dx + w, y - cR];
  if (M.mew) {
    P.stroke(cr([Lc, [dx - w * 0.5, y + 0.9], [dx, y - 0.1], [dx + w * 0.5, y + 0.9], Rc], false, 5), rgba(SK.lipDk, 0.9), 0.5, { clip });
    return;
  }
  const line = [Lc, [dx - w * 0.45, y + 0.25 - cL * 0.25], [dx, y + 0.1], [dx + w * 0.45, y + 0.25 - cR * 0.25], Rc];
  if (jaw > 0.015) {
    const bottom = y + jaw * 4.4;
    const mo = poly(cr([...line, [dx + w * 0.86, (y + bottom) * 0.5], [dx + w * 0.42, bottom - 0.1], [dx, bottom], [dx - w * 0.42, bottom - 0.1], [dx - w * 0.86, (y + bottom) * 0.5]], true, 4));
    P.detail(mo, SK.mouth, { clip });
    if ((M.teeth ?? 0) > 0.02) P.detail(poly([[dx - w, y - 1], [dx + w, y - 1], [dx + w, y + 0.9], [dx - w, y + 0.9]]), '#ffffff', { clip: [clip, mo], alpha: Math.min(1, M.teeth) });
    if ((M.tongue ?? 0) > 0.02) P.detail(ell(dx, bottom - 0.4, w * 0.54, 1.1), rgba(SK.tongue, 0.95 * Math.min(1, M.tongue)), { clip: [clip, mo] });
    P.detail(poly(cr([[dx - w * 0.6, bottom + 0.2], [dx, bottom + 1], [dx + w * 0.6, bottom + 0.2]], false, 3).concat([[dx + w * 0.4, bottom + 0.1], [dx - w * 0.4, bottom + 0.1]])), rgba(SK.lip, 0.5), { clip, blur: 0.3 });
  } else {
    P.detail(poly(cr([...line, [dx + w * 0.5, y + 1], [dx, y + 1.3], [dx - w * 0.5, y + 1]], true, 4)), lin(0, y, 0, y + 1.3, [[0, rgba(SK.lip, 0.6)], [1, rgba(SK.lip, 0.15)]]), { clip, blur: 0.15 });
  }
  P.stroke(cr(line, false, 5), rgba(SK.lipDk, 0.85), 0.45, { clip });
}
const MOUTHS = {
  smile: { w: 2.6, cL: 0.7, cR: 0.9 },
  mew: { w: 2.4, mew: true },
  flat: { w: 2.2, cL: -0.1, cR: -0.1 },
  pout: { w: 1.7, cL: -0.3, cR: -0.1, dx: 0.6 },
  frown: { w: 2.6, cL: -1.1, cR: -1 },
  grin: { w: 3, jaw: 0.5, cL: 0.9, cR: 1, teeth: 0.8 },
  sip: { w: 1.2, jaw: 0.34 },
  o: { w: 1.5, jaw: 0.55 },
  shout: { w: 3.4, jaw: 1.25, cL: -0.6, cR: -0.5, teeth: 1, tongue: 1 },
  wave: { w: 2.4, cL: -0.3, cR: 0.3 },
  hum: { w: 1.3, jaw: 0.2 },
};
// Each expression: eye (lid, bot lower lid up, look, wide, ik iris size) or closed; mouth; brow, pinch, worry; blush.
// Her rest is cheery.
const EXPR = {
  cheery: { eye: { lid: 0.04, look: [0.1, 0.02] }, mouth: 'smile', brow: 0.2, blush: 0.7 },
  proud: { eye: { lid: 0.34, bot: 0.12, look: [0.12, 0] }, mouth: 'smile', brow: 0.6, blush: 0.85 },
  serve: { closed: 'happy', mouth: 'grin', brow: 0.5, blush: 0.9 },
  sip: { eye: { lid: 0.2, look: [0.2, 0.32] }, mouth: 'sip', brow: 0.2, blush: 0.8 },
  surprised: { eye: { lid: 0, wide: 1.08, ik: 0.86 }, mouth: 'o', brow: 1.1, blush: 0.6 },
  pout: { eye: { lid: 0.2, look: [-0.22, 0.04] }, mouth: 'pout', brow: -0.3, pinch: 0.6, blush: 0.85 },
  cross: { eye: { lid: 0.3, bot: 0.12 }, mouth: 'frown', brow: -0.6, pinch: 1, blush: 0.7 },
  shout: { eye: { lid: 0.16, ik: 0.9 }, mouth: 'shout', brow: -0.6, pinch: 1, blush: 0.9 },
  content: { closed: 'happy', mouth: 'mew', brow: 0.3, blush: 0.8 },
  hurt: { closed: 'squeeze', mouth: 'wave', brow: 0.8, worry: 1, blush: 0.6 },
  dizzy: { closed: 'dizzy', mouth: 'wave', brow: 0.5, worry: 0.6, blush: 0.6 },
  peek: { eye: { lid: 0.2, look: [0.3, -0.5] }, mouth: 'smile', brow: 0.45, blush: 0.9 },
  hum: { closed: 'happy', mouth: 'hum', brow: 0.35, blush: 0.8 },
  glance: { eye: { lid: 0.08, look: [-0.5, 0.05] }, mouth: 'smile', brow: 0.3, blush: 0.7 },
  blink: { closed: 'down', mouth: 'smile' },
};
export const FACES = Object.keys(EXPR).filter((n) => n !== 'blink');

// ---------- Hair (Chanterelle's craft: a deep back mass, glossy locks with soft round tips, a crown with a ring of
// shine and a rim, fringe locks each with its own side lines and a glint on the ring, thin lines in the hair's own warm
// brown; every line inside the hair drawn right after its own lock, clipped to it). Four styles on the switch, one
// fringe and one face frame shared. ----------
const FY = [-40, 44];
const EDGE = [[-20.4, 1], [-17.8, -6.4], [-13, -13], [-7.4, -16.8], [0, -18], [7.4, -16.8], [13, -13], [17.8, -6.4], [20.4, 1]];
const CROWN = [[23.4, -4], [24, -13.4], [20.4, -22.6], [12.2, -29], [0, -31.6], [-12.2, -29], [-20.4, -22.6], [-24, -13.4], [-23.4, -4]];
// her fringe: parted a little to her far side, the most of it swept across her forehead to her near side; the locks
// ending above her brows, so her eyes show whole. [line root..tip, width, shade side, main?]
// (a bit longer, down to her brows, clear of her eyes: the player, 2026-12-14, "a,b bit longer bangs" (eyes A, hair B))
const FRINGE_LOCKS = [
  [[[-5, -26], [-10.4, -21.4], [-15, -14.6], [-17.8, -7], [-19, -0.6], [-19.5, 2.6]], taper(7.2, 2.8), -1, true],
  [[[-4.4, -24.6], [-7.6, -19], [-10, -12], [-11.4, -6.4], [-11.9, -2.4], [-12.2, 0.2]], taper(6.6, 2.6), -1, true],
  [[[-3.6, -26.4], [2, -22], [8, -15.6], [13.4, -8.6], [16.6, -3], [17.8, 0], [18.9, 3]], taper(8, 2.8), 1, true],
  [[[-3.8, -24.4], [0, -19], [3.4, -12.4], [5.2, -7], [5.7, -2.6], [5.9, -0.2]], taper(7.4, 2.6), 1, true],
  [[[-3.2, -25.4], [4.6, -20.6], [10.2, -13.4], [13.4, -6.6], [14.8, -3.4]], taper(2.2, 0.6), 1, false],
  [[[-5.2, -25], [-9, -20], [-12.8, -12.6], [-14.6, -6.4], [-15.5, -3.2]], taper(2, 0.6), -1, false],
];
const FRINGE = () => FRINGE_LOCKS.filter((l) => l[3]).map(([line, w, sh]) => clump(line, w, sh));
// the locks framing her face down to her jaw (len: how far below her eyes they end)
const SIDE = (s, len) => [[s * 18.4, -12], [s * 20.4, -1], [s * 20.6, 7], [s * 19.8, 7 + len * 0.6], [s * 18.6, 7 + len]];
const SIDE_W = taper(7, 2.6);
const fill = (R) => lin(0, -31, 0, 4, [[0, mixHex(R.base, R.hi, 0.3)], [0.5, R.base], [1, mixHex(R.base, R.sh1, 0.36)]]);
// the back mass, its shape per style
const backMass = (P, R, pts) => {
  const back = smooth(pts, 5);
  P.add(back, lin(0, -32, 0, 24, [[0, mixHex(R.base, R.sh1, 0.4)], [1, mixHex(R.sh1, R.sh2, 0.5)]]));
  P.band(back, [[-18, 12], [0, 15], [18, 12]], 7, rgba(R.deep, 0.45), { blur: 1.2 });
  return back;
};
// a round bun of wound hair: its own light and shade, the wound strands curving round it, a ring of shine, a rim
function bun(P, R, cx, cy, r, { cream = false } = {}) {
  const b = ell(cx, cy, r, r * 0.94);
  P.add(b, rad(cx + r * 0.3, cy - r * 0.4, r * 1.5, [[0, mixHex(R.base, R.hi, 0.35)], [0.45, R.base], [1, mixHex(R.base, R.sh1, 0.7)]]));
  P.detail(ell(cx - r * 0.35, cy + r * 0.42, r * 0.8, r * 0.5), rgba(R.sh2, 0.45), { clip: b, blur: 1 });
  for (const k of [0.36, 0.56, 0.76]) P.stroke(cr([[cx - r * k * 1.05, cy + r * 0.1], [cx - r * k * 0.4, cy - r * k * 0.9], [cx + r * k * 0.5, cy - r * k * 0.85], [cx + r * k * 1.02, cy - r * 0.05]], false, 5), rgba(R.sh2, 0.3), 0.32, { clip: b, blur: 0.1 });
  if (cream) P.detail(poly(ribbon(cr([[cx - r * 0.86, cy + r * 0.2], [cx - r * 0.3, cy - r * 0.52], [cx + r * 0.5, cy - r * 0.56], [cx + r * 0.86, cy - r * 0.1]], false, 5), swell(1.3, 0.1), { n: 1 })), rgba(R.cream, 0.7), { clip: b, blur: 0.4 });
  const ring = cr([[cx - r * 0.5, cy - r * 0.42], [cx + r * 0.05, cy - r * 0.66], [cx + r * 0.55, cy - r * 0.46]], false, 5);
  P.detail(poly(ribbon(ring, swell(1.6, 0.08), { n: 1 })), rgba(R.hi, 0.5), { clip: b, blur: 0.4 });
  P.detail(poly(ribbon(ring, swell(0.55, 0.04), { n: 1 })), rgba('#ffffff', 0.7), { clip: b, blur: 0.12 });
  P.band(b, [[cx + r * 0.2, cy - r * 0.92], [cx + r * 0.7, cy - r * 0.62], [cx + r * 0.95, cy - r * 0.1]], swell(0.9, 0.05), rgba(R.rim, 0.6), { blur: 0.3 });
}
// an ice cube (a clip or a hair tie's bobble): clear, its top face lighter, a frosty glint
function iceCube(P, cx, cy, s, rot = 0.25) {
  const { FIN } = T;
  const c = Math.cos(rot);
  const sn = Math.sin(rot);
  const R = (x, y) => [cx + x * c - y * sn, cy + x * sn + y * c];
  const body = poly(cr([R(-s, -s * 0.7), R(s * 0.8, -s), R(s, s * 0.8), R(-s * 0.8, s)], true, 2));
  P.add(body, lin(cx, cy - s, cx, cy + s, [[0, FIN.lt], [0.6, FIN.base], [1, FIN.sh]]), true, { lc: FIN.out, lw: LWD * 0.7 });
  P.detail(poly(cr([R(-s * 0.9, -s * 0.62), R(s * 0.7, -s * 0.9), R(s * 0.55, -s * 0.3), R(-s * 0.7, -s * 0.1)], true, 2)), rgba('#ffffff', 0.55), { clip: body });
  const g = R(-s * 0.35, -s * 0.45);
  P.detail(ell(g[0], g[1], s * 0.24, s * 0.13, rot), '#ffffff', { clip: body });
}
const lock = (P, R, line, w0, w1, sd, o = {}) => hlock(P, R, line, taper(w0, w1, 0.3), { shade: sd, fy: FY, gy: [-12, 2], strands: 1, gloss: 0.5, edge: 0.4, ...o });
const BOB = (P, R) => {
  backMass(P, R, [[23.4, -6], [26, 8], [24.6, 18], [14, 19], [0, 18], [-14, 19], [-24.6, 18], [-26, 8], [-23.4, -6], [-21.6, -22], [-12.2, -30.6], [0, -32.4], [12.2, -30.6], [21.6, -22]]);
  for (const s of [-1, 1]) {
    lock(P, R, [[s * 10, -26], [s * 22, -12], [s * 26.4, 4], [s * 25.6, 15], [s * 22, 21]], 10, 4.4, -s);
    lock(P, R, [[s * 15, -22], [s * 25.4, -6], [s * 28, 9], [s * 26.4, 18], [s * 23.6, 22.6]], 8.6, 3.8, -s);
  }
};
export const HAIR_STYLES = {
  // A: a chin-length bob, a round bun high on her crown with the cream wound into it, tied with ice cubes; an ice-cube
  // clip
  A: {
    label: 'A  top bun: a chin bob, a round bun on top tied with ice cubes',
    side: 12,
    back(P, R) {
      bun(P, R, 1, -35.4, 9.6, { cream: true });
      BOB(P, R);
    },
    front(P) {
      for (let k = 0; k < 3; k++) iceCube(P, -4.4 + k * 4.6, -30.4 + Math.abs(k - 1) * 0.5, 1.6, -0.3 + k * 0.3);
      iceCube(P, 16.8, -15.4, 2.4, 0.3);
    },
  },
  // B: two round buns high on her head like a pair of tapioca pearls, a chin bob
  B: {
    label: 'B  boba buns: two round buns like tapioca pearls, a chin bob',
    side: 12,
    back(P, R) {
      bun(P, R, -17.4, -29, 8.8, { cream: true });
      bun(P, R, 17.8, -29.4, 8.8);
      BOB(P, R);
    },
  },
  // C: a high ponytail poured over to her near side like tea from a jug, the cream curling down it
  C: {
    label: 'C  poured ponytail: high, poured to one side like tea from a jug',
    side: 8,
    back(P, R) {
      lock(P, R, [[10, -30], [22, -34.6], [31, -27], [34, -12], [33, 4], [35.4, 15], [40, 19]], 12, 3.6, -1, { rim: 0.6 });
      lock(P, R, [[12, -31], [24, -31], [29.4, -19], [29.6, -5], [28, 8], [30, 15]], 7.4, 2.6, 1);
      backMass(P, R, [[22, -6], [23.6, 6], [14, 9], [0, 8], [-14, 9], [-23.6, 6], [-22, -6], [-21.6, -22], [-12.2, -30.6], [0, -32.4], [12.2, -30.6], [21.6, -22]]);
    },
    front(P) {
      for (let k = 0; k < 3; k++) iceCube(P, 9.6 + k * 2.8, -31.4 + k * 0.4, 1.5, 0.4 + k * 0.2);
    },
  },
  // D: two low twintails tied behind her ears with ice-cube bobbles, falling past her shoulders, curling out
  D: {
    label: 'D  ice-cube twintails: two low twintails tied with ice-cube bobbles',
    side: 8,
    back(P, R) {
      backMass(P, R, [[22, -6], [23.6, 6], [14, 9], [0, 8], [-14, 9], [-23.6, 6], [-22, -6], [-21.6, -22], [-12.2, -30.6], [0, -32.4], [12.2, -30.6], [21.6, -22]]);
      for (const s of [-1, 1]) {
        lock(P, R, [[s * 22, 6], [s * 27.6, 14], [s * 29, 25], [s * 27, 33], [s * 30.4, 38]], 10, 3.2, -s, { rim: 0.5 });
        lock(P, R, [[s * 21.4, 7], [s * 25, 15], [s * 24.6, 24], [s * 22.4, 30]], 6.4, 2.4, s);
        iceCube(P, s * 22.6, 5.6, 2.8, s * 0.25);
      }
    },
  },
};
export const HAIR = { style: 'B' };
const HS_ = () => HAIR_STYLES[HAIR.style] ?? HAIR_STYLES.A;

function backPiece() {
  const { HR } = T;
  return piece(`tm2:back:${HAIR.style}`, [-48, -50, 48, 44], (P) => HS_().back(P, HR), { out: T.hairOut, lw: LWD });
}
function frontPiece() {
  const { HR } = T;
  const st = HS_();
  return piece(`tm2:front:${HAIR.style}`, [-30, -40, 30, 34], (P) => {
    const cap = poly(cr([...EDGE, ...CROWN], true, 5));
    P.add(cap, fill(HR));
    P.detail(poly(cr(ribbon(EDGE, () => 3, { n: 4 }), true, 2)), rgba(HR.sh1, 0.4), { clip: cap, blur: 0.6 });
    const sides = new Path2D();
    sides.rect(-30, -34, 60, 40);
    P.detail(sides, lin(-25, 0, 25, 0, [[0, rgba(HR.sh1, 0.4)], [0.25, rgba(HR.sh1, 0)], [0.75, rgba(HR.sh1, 0)], [1, rgba(HR.sh1, 0.32)]]), { clip: cap });
    crownShine(P, HR, cap, -22, CROWN.slice(1, 5).map(([x, y]) => [x - 1.6, y + 1.3]).reverse());
    // the locks framing her face
    for (const s of [-1, 1]) hlock(P, HR, SIDE(s, st.side), SIDE_W, { shade: -s, fy: FY, gy: [-6, 2], strands: 1, rim: 0.5, edge: 0.4 });
    // the fringe, back locks first; each with its side lines and its glint on the ring
    const arcY = (dx) => -15.6 + 5.6 * (dx / 20) ** 2;
    for (const [line, w, sd, main] of [...FRINGE_LOCKS.filter((l) => !l[3]), ...FRINGE_LOCKS.filter((l) => l[3])]) {
      const shp = hlock(P, HR, line, w, { shade: sd, fill: fill(HR), gloss: 0, strands: main ? 1 : 0, outline: main, tone: main ? 0 : -0.06 });
      if (main) for (const k of [-0.9, 0.9]) {
        const e = sideOf(line, w, k);
        P.stroke(e.slice(Math.round(e.length * 0.3), Math.round(e.length * 0.8)), rgba(HR.sh2, 0.5), 0.42, { clip: shp });
      }
      const mid = sideOf(line, w, -sd * 0.12);
      const hit = mid.findIndex(([x, y]) => y > arcY(x) - 0.4);
      if (hit >= 0) {
        const seg = mid.slice(Math.max(0, hit - 3), hit + 4);
        if (seg.length >= 3) {
          const k = main ? 1 : 0.7;
          P.detail(poly(ribbon(seg, swell(1.15 * k, 0.05), { n: 1 })), rgba(HR.hi, 0.55), { clip: shp, blur: 0.25 });
          P.detail(poly(ribbon(seg.slice(1, -1), swell(0.42 * k, 0.03), { n: 1 })), rgba('#ffffff', 0.8), { clip: shp, blur: 0.08 });
        }
      }
    }
    if (st.front) st.front(P, HR);
  }, { out: T.hairOut, lw: LWD });
}

// her ears: little fins, clear ice-blue, fanned out from under her hair, two soft rays in each
function finEars(P) {
  const { FIN } = T;
  for (const s of [-1, 1]) {
    const fin = poly(cr([[s * 18.8, -1], [s * 24.6, -7.4], [s * 28.6, -6.6], [s * 27, -1.4], [s * 28.4, 3.8], [s * 24.4, 5.6], [s * 19.4, 6.6]], true, 4));
    P.add(fin, lin(s * 18, 0, s * 29, 0, [[0, FIN.sh], [0.5, FIN.base], [1, FIN.lt]]), true, { lc: FIN.out, lw: LWD * 0.8 });
    for (const [ex, ey] of [[25.8, -5.6], [26.4, 3]]) P.stroke(cr([[s * 20, 2], [s * (20 + ex) / 2, (2 + ey) / 2 - 0.4], [s * ex, ey]], false, 3), rgba(FIN.deep, 0.45), 0.3, { clip: fin });
    P.detail(ell(s * 24, -3.8, 1.5, 0.7, s * -0.5), rgba('#ffffff', 0.8), { clip: fin, blur: 0.2 });
  }
}

// ---------- Her face (Chanterelle's face shading, her own features) ----------
export function facePiece(name, blink = false, close = 0, grow = 1) {
  const ex = EXPR[name] ?? EXPR.cheery;
  const shut = Boolean(blink || ex.closed);
  if (shut) close = 0;
  else grow = 1;
  const { SK } = T;
  return piece(`tm2:face:${EYE.style}:${HAIR.style}:${name}:${blink ? 1 : 0}:${close}:${grow}`, [-32, -26, 32, 27], (P) => {
    finEars(P);
    const head = HEAD();
    P.add(head, lin(0, -22, 0, 24, [[0, SK.hi], [0.55, SK.base], [1, mixHex(SK.base, SK.sh1, 0.45)]]), true, { stroke: rgba(SK.deep, 0.3), slw: 0.5 });
    P.glow(head, 7, -6, 22, SK.hi, 0.65);
    P.band(head, [[-19, -6], [-20, 4], [-18.6, 12.6], [-13.6, 19]], swell(3.2, 0.3), rgba(SK.sh1, 0.5), { blur: 1.2 });
    P.glow(head, 12, 10.4, 6.8, SK.hi, 0.6);
    for (const sd of [-1, 1]) P.band(head, [[sd * 18.8, 11], [sd * 16.8, 16], [sd * 12.8, 20], [sd * 7.4, 22.4]], swell(2.2, 0.2), rgba(SK.sh1, sd < 0 ? 0.44 : 0.26), { blur: 1.1 });
    P.detail(ell(0.6, 21.4, 3.2, 1.6), rad(0.6, 21.4, 3.2, [[0, rgba(SK.hi, 0.75)], [1, rgba(SK.hi, 0)]]), { clip: head });
    castOnFace(P, [...FRINGE(), ...[-1, 1].map((sd) => clump(SIDE(sd, HS_().side), SIDE_W, -sd))], head, rgba(SK.sh2, 0.5));
    P.band(head, [[20, -2], [19.8, 7], [17.8, 13.6], [13.6, 19]], swell(1, 0.1), rgba('#fff6ea', 0.85), { blur: 0.5 });
    // cheeks: soft, rosy from the ice, a little light on top
    for (const [bx] of EYES) {
      P.detail(ell(bx * 1.24, 14.6, 4.8, 2.8, bx > 0 ? -0.1 : 0.1), rgba(SK.blush, ex.blush * 0.55), { clip: head, blur: 1.4 });
      P.detail(ell(bx * 1.24 + 1.4, 13.6, 0.6, 0.4), rgba('#ffffff', 0.55 * ex.blush), { clip: head, blur: 0.2 });
    }
    // a few faint freckles over her nose
    for (const [fx, fy] of [[-3.4, 12.6], [-2, 13.6], [2.4, 12.8], [3.6, 13.8], [-4.6, 13.9], [4.8, 12.6]]) P.detail(ell(fx, fy, 0.3, 0.27), rgba(SK.freckle, 0.45), { clip: head });
    const kind = blink ? 'down' : ex.closed;
    for (const [x, o] of EYES) {
      if (kind) closedEye(P, x, EYE_Y, o, kind, grow);
      else openEye(P, head, x, EYE_Y, o, close > 0 ? { ...ex.eye, close } : ex.eye);
    }
    brows(P, head, ex.brow ?? 0, ex.pinch ?? 0, ex.worry ?? 0);
    // her nose: a small soft button, a shade under it, a cold-pink tip and a glint
    P.detail(ell(0.3, 13.6, 1.5, 0.55), rgba(SK.sh2, 0.5), { clip: head, blur: 0.5 });
    P.detail(ell(0.6, 12.6, 1.2, 0.85), rgba(SK.nose, 0.4), { clip: head, blur: 0.4 });
    P.detail(ell(0.9, 12.2, 0.5, 0.34), rgba('#ffffff', 0.85), { clip: head, blur: 0.15 });
    lips(P, head, MOUTHS[ex.mouth] ?? MOUTHS.smile);
  }, { out: T.out, lw: LWD });
}

// ---------- Drawing her head (in its own frame, its middle at the origin; base.js scales it by headK()) ----------
export function drawHeadBack(ctx, a, mode, q, flash) {
  drawPiece(ctx, backPiece(), mode, flash);
}
export function drawHeadFront(ctx, a, mode, q, flash) {
  const f = FACES.includes(q?.face) ? q.face : 'cheery';
  // her blink and her face changes (the face kit's swap rule): the lids close on the open eye, then in one frame the shut
  // eye takes over, growing from a line to its curve
  const st = a.mo ? (a.mo.tmFaceSt ??= {}) : (a.tmFaceSt ??= {});
  if (st.fsAt !== a.now) {
    const dt = Math.max(0, Math.min(0.05, (a.now ?? 0) - (st.fsAt ?? a.now ?? 0)));
    st.fsAt = a.now;
    const bk = blinker(st, a, { every: [2.2, 5], close: 0.06, hold: 0.04, open: 0.12, double: 0.25 });
    st.fs = faceSwitch(st, f, dt, EXPR, { blink: bk, blinkFace: 'blink', secs: 0.16 });
  }
  const fs = st.fs ?? { name: f, lid: 0, grow: 1, shut: false };
  const blinkShut = fs.shut && fs.name === 'blink';
  const name = blinkShut ? (FACES.includes(st.fsOpen) ? st.fsOpen : f) : fs.name;
  const close = fs.shut ? 0 : Math.round(fs.lid * 8) / 8;
  const grow = fs.shut ? Math.round(fs.grow * 4) / 4 : 1;
  drawPiece(ctx, facePiece(name, blinkShut, close, grow), mode, flash);
  // (no ink where her fringe lies over her face, only its soft shadow-coloured edge, Chanterelle's way)
  drawPiece(ctx, frontPiece(), mode, flash);
}

// Her head card (tests/human-heads.test.js): what her head is meant to be, measured against the best bosses'.
export const HEAD_CARD = {
  id: 'lantertanuki',
  face: /^tm2:face:[^:]+:[^:]+:cheery:0:/,
  head: /^tm2:face:/,
  hair: /^tm2:(back|front):/,
  eyes: EYES.map(([x]) => [x, EYE_Y]),
  shape: { cheeks: 'mid', words: "a child's: a round forehead, full soft cheeks, a small round chin" },
  eye: { family: 'round', turn: 'up', glint: 'round', open: (() => { const E = eyeShape(EYES[1][0], EYE_Y, 1, {}); return [...E.top, ...E.bot]; })() },
  colours: { skin: T.SK.base, hair: T.HR.base, hairShadow: T.HR.sh2 },
  faces: FACES,
  facePiece: (name) => facePiece(name),
  tongue: { dark: T.SK.tongue, faces: ['shout'] },
  // (her lemon top is one piece of cloth: no garment or cloth rules)
  garment: false,
  // (her body is painted straight onto the canvas, not in pieces: her neckline is the top's upper edge, where the
  // painter left it, in canvas pixels)
  collarOf: (a) => a.tmNeckline,
};
