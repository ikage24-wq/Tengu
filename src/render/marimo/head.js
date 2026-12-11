// The Marimo's ball, face and leaves (2026-12-11), painted with the bosses' fine painting kit (render/bossart/kit.js)
// the way Lady Fubuki's and the Snow Girl's heads were, its face options on a switch to pick from (EYE_STYLES).
// Who it is: a round velvety moss ball out of the Sky Garden's pond, about the hero's knee-to-waist height; content,
// a little dreamy, pleased by bubbles. Its whole body is its head: the face is set into the moss.
//   ball   deep fresh green velvet, a lighter fuzz at its edge (velvet catches the light at the rim), darker and a
//          touch pond-teal underneath; soft fibres stand out of its silhouette
//   eyes   big and glossy, pond-blue, a bubble-shaped shine: "drowsy dew", the player's pick (2026-12-12, "b")
//   mouth  tiny and happy; soft pink blush
//   wet    out of the pond: darker, its nap flat, a glossy sheen, beads and hanging drops (wetPiece)
//   bubbly happy: tiny bubbles clinging to its fuzz (bubblyPiece)
//   leaves a sprout of two baby leaves on top
// Its design units: the ball 40 in radius, its middle at the origin, y down, one light from the upper right. It's
// drawn at a quarter of that (the ball 20 game px across, the hero 46 tall).
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, TAU } from '../bossart/kit.js';
import { blinker, faceSwitch } from '../bossart/face.js';

export const R = 40;
export const DRAW = 0.25;
const LW = 5.2; // (the rig's own outline, 1.3 of its px, in these units)

export const T = {
  // (the moss: lit tip of the fuzz, light, base, shade, deep; the pond-teal under it; the soft ink)
  M: { fuzz: '#c4ee9c', lt: '#86cf68', base: '#4ba653', sh: '#2f7f47', deep: '#215f3c', pond: '#1d5a52', ink: '#24573a' },
  LEAF: { lt: '#d6f59a', base: '#8fd25c', sh: '#5aa445', vein: '#c9ee8e', ink: '#3b7a3a' },
  SK: { blush: '#ff8fb0', mouth: '#7c2f45', lip: '#1d4a32', tongue: '#ff9db8' },
};

// ---------- The ball ----------
// (its silhouette: round, the velvet's nap making the edge a little soft and uneven, never a ring of bumps)
const BALL_PTS = (() => {
  const out = [];
  for (let i = 0; i < 96; i++) {
    const t = (i / 96) * TAU;
    const r = R + 0.55 * Math.sin(t * 9 + 1.3) + 0.35 * Math.sin(t * 14 + 0.4) + 0.25 * Math.sin(t * 23 + 2.1);
    out.push([Math.cos(t) * r, Math.sin(t) * r]);
  }
  return out;
})();
export const BALL = () => poly(BALL_PTS);
// a point on the ball at an angle (0 = right, + clockwise, y down), pushed out by d
const rim = (deg, d = 0) => {
  const t = (deg * Math.PI) / 180;
  return [Math.cos(t) * (R + d), Math.sin(t) * (R + d)];
};
const arc = (d0, d1, d = 0, n = 8) => Array.from({ length: n + 1 }, (_, i) => rim(d0 + ((d1 - d0) * i) / n, d));

// The fibres standing out of its edge: soft tapered wisps, longest on the lit top, in small uneven groups (degrees round
// the rim, length, lean)
const WISPS = [
  [-128, 3.2, -14], [-121, 2.2, 8], [-104, 3.6, -6], [-97, 2.4, 12], [-82, 3.9, 4], [-74, 2.6, -10], [-58, 3.4, 10], [-49, 2.2, -4],
  [-31, 3, 8], [-18, 2, -8], [4, 2.4, 6], [22, 1.8, -6], [148, 2.2, 10], [166, 2.8, -6], [-162, 2.6, 8], [-146, 3, -10],
];
function wisp(deg, len, lean) {
  const b = rim(deg, -1.4);
  const t = ((deg + lean) * Math.PI) / 180;
  const n = [Math.cos(t), Math.sin(t)];
  const tip = [b[0] + n[0] * (len + 1.4), b[1] + n[1] * (len + 1.4)];
  const mid = [(b[0] + tip[0]) / 2 + n[1] * 0.4, (b[1] + tip[1]) / 2 - n[0] * 0.4];
  return poly(ribbon(cr([b, mid, tip], false, 4), (u) => 1.5 * (1 - u) ** 1.1 + 0.05, { n: 6 }));
}

export function ballPiece() {
  const { M } = T;
  return piece('mr:ball', [-48, -48, 48, 48], (P) => {
    const ball = BALL();
    P.add(ball, rad(14, -16, 62, [[0, M.lt], [0.38, M.base], [0.74, M.sh], [1, M.deep]], 16, -20));
    // round and heavy: the shade round the far side and under it, a pond-teal cool in the deepest of it
    P.band(ball, arc(95, 215, -6, 10), swell(16, 2), rgba(M.deep, 0.75), { blur: 6 });
    P.band(ball, arc(55, 140, -4, 8), swell(9, 1), rgba(M.pond, 0.75), { blur: 4 });
    // the light: a broad soft glow over the upper right, never a hard spot (it's velvet, not wet)
    P.glow(ball, 13, -15, 24, '#a6df7e', 0.55);
    // the velvet's nap: the edge itself lit, a soft lighter fuzz all round the rim, brightest on the lit top and as a
    // back-light down the left
    P.band(ball, arc(-160, 40, -1.6, 14), (u) => 3.2 * Math.sin(Math.PI * u) + 0.6, rgba(M.fuzz, 0.85), { blur: 1.6 });
    P.band(ball, arc(160, 205, -1.4, 6), swell(2.2, 0.3), rgba(M.lt, 0.7), { blur: 1.4 });
    P.band(ball, arc(40, 140, -1, 10), swell(1.6, 0.3), rgba(M.base, 0.6), { blur: 1 });
    // its fuzz: soft fine fibres just standing off the lit edge, over the outline, unoutlined and faint
    for (const [d, l, ln] of WISPS) {
      if (d < -150 || d > 25) continue;
      P.detail(wisp(d, l * 0.7, ln), rgba(M.fuzz, 0.55), { blur: 0.5 });
    }
  }, { out: M.ink, lw: LW });
}

// The moss's clumps: a few broad soft swells catching the light on top, each with its shade tucked under (low contrast,
// uneven, grouped). Their own piece, drawn over the ball, so they turn with it as it rolls (its light stays put).
export function mossPiece() {
  const { M } = T;
  return piece('mr:moss', [-44, -44, 44, 44], (P) => {
    const ball = BALL();
    // (each a soft dome: a lit crescent of nap over its top, its shade a crescent under it, both tapering to nothing)
    const ellArc = (x, y, rx, ry, a0, a1) => Array.from({ length: 9 }, (_, i) => {
      const t = ((a0 + ((a1 - a0) * i) / 8) * Math.PI) / 180;
      return [x + Math.cos(t) * rx, y + Math.sin(t) * ry];
    });
    for (const [x, y, w, a] of [[-12, -21, 13, 0.5], [6, -28, 10, 0.46], [20, -12, 9, 0.36], [-27, -6, 9, 0.28], [-2, -9, 11, 0.3], [11, 6, 10, 0.2], [-17, 14, 10, 0.14], [3, 24, 10, 0.1]]) {
      P.band(ball, ellArc(x, y + 1.5, w, w * 0.55, 30, 150), (u) => w * 0.2 * Math.sin(Math.PI * u) ** 1.2, rgba(M.deep, a * 0.9), { blur: 1.6 });
      P.band(ball, ellArc(x, y, w, w * 0.55, 205, 335), (u) => w * 0.17 * Math.sin(Math.PI * u) ** 1.2, rgba(M.fuzz, a), { blur: 1.3 });
    }
  }, { out: M.ink, lw: LW });
}

// ---------- The baby leaves ----------
// (each in its own frame: the stem from its root at the origin straight up, the blade on from the stem's end; `far`
// is the one behind, a touch deeper)
export function leafPiece(far, stem, len, w, deep = far ? 0.25 : 0) {
  const { LEAF } = T;
  const k = (v) => v / DRAW;
  return piece(`mr:leaf:${far ? 'F' : 'N'}:${deep}`, [-k(w), -k(stem + len) - 4, k(w), 4], (P) => {
    const s0 = [0, 2];
    const s1 = [0, -k(stem)];
    const L = k(len);
    const W = k(w) * 0.5;
    const top = s1[1];
    const blade = poly(cr([s1, [W * 0.9, top - L * 0.18], [W * 1.02, top - L * 0.52], [W * 0.5, top - L * 0.86], [0, top - L], [-W * 0.5, top - L * 0.86], [-W * 1.02, top - L * 0.52], [-W * 0.9, top - L * 0.18]], true, 5));
    const stalk = poly(ribbon([s0, [0.4, (s0[1] + s1[1]) / 2], s1], (u) => 2.4 - u * 0.6, { n: 6 }));
    const tone = deep;
    P.add(stalk, mixHex(LEAF.sh, LEAF.base, 0.3 - tone));
    P.add(blade, lin(0, top - L, 0, top, [[0, mixHex(LEAF.lt, LEAF.sh, tone)], [0.55, mixHex(LEAF.base, LEAF.sh, tone)], [1, mixHex(LEAF.sh, '#2f6f3a', tone)]]));
    // a soft fold down the middle, its lit half and a pale midrib
    P.detail(poly([[0, top], [W * 1.1, top - L * 0.3], [W * 0.6, top - L * 0.9], [0, top - L]]), rgba('#ffffff', 0.14 - deep * 0.32), { clip: blade, blur: 1.2 });
    P.stroke(cr([[0, top - 1], [0.3, top - L * 0.5], [0, top - L * 0.86]], false, 5), rgba(LEAF.vein, 0.8), 0.9, { clip: blade });
    P.band(blade, cr([[-W * 0.9, top - L * 0.2], [-W, top - L * 0.52], [-W * 0.5, top - L * 0.86]], false, 4), swell(1.6, 0.2), rgba(LEAF.sh, 0.5), { blur: 0.8 });
  }, { out: LEAF.ink, lw: LW * 0.8 });
}

// ---------- Its face: "drowsy dew" (the player's pick, 2026-12-12: "b") ----------
// Set into the front of the ball, wrapped round it: each part placed by where it sits on the ball (its longitude
// round from the front, its latitude down from the middle) and narrowed as the ball curves away. `yaw`: which way it
// faces, 1 its 3/4 view facing right, 0 straight at us.
//   eyes   soft and content, the outer corners drooping (tareme), a heavy calm lid; pond-blue with faint ripple rings,
//          an aqua glow pooled low; three bubbles rising as its shine; a short flick of lash at each outer corner
//   mouth  a little cat's "w" at rest, round and small for its bubbles
const FACE_LON = 0.3;
const ON = (lon, lat) => ({ x: R * Math.sin(lon) * Math.cos(lat), y: R * Math.sin(lat), sq: Math.max(0.2, Math.cos(lon)) });
const POND = { dk: '#0f2f5e', mid: '#1c5fa4', base: '#2c97d4', lt: '#86e0f0', aqua: '#7fe6d6', pupil: '#0a1f45', ring: '#0d2a52' };
const LASH = '#163737';

// (the player's pick, 2026-12-12: "b" of four samples; A bubble, C glass marble, D wonder retired. The switch stays so
// the studio's tools can show its eyes; one style is left in it)
export const EYE_STYLES = {
  B: { label: 'B  drowsy dew: droopy content eyes, ripples, three bubbles rising', w: 10.4, h: 11, apart: 0.41, lat: 0.07, white: 0.18, lid: 0.3 },
};
export const EYE = { style: 'B' };
const ES = () => EYE_STYLES[EYE.style] ?? EYE_STYLES.B;

// One eye's outline about its own middle, before the ball narrows it. o: which way its outer corner points (+1 right).
// lid: how far its lid is down; tilt: + its inner end lower (set, cross), - its outer end lower (worried); bot: its
// lower lid pushed up (a smile); close: a blink's lids closing.
function eyeOutline(w, h, { lid = 0, tilt = 0, bot = 0, close = 0 }, o) {
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const t = (i / 28) * TAU;
    const x = Math.cos(t) * w;
    let y = Math.sin(t) * h;
    const out = (o * x) / w;
    // (tareme: the top flatter and dropping toward the outer corner, a full round bottom)
    if (y < 0) y *= 0.86 - 0.16 * Math.max(0, out);
    y += 0.08 * h * out;
    if (y < 0) {
      // (a lowered lid keeps the eye's own arch, only flatter: a sleepy lid, never a frown)
      const f = 1 - lid * 1.5 - Math.max(0, tilt) * 0.7 * Math.max(0, -out) - Math.max(0, -tilt) * 0.7 * Math.max(0, out);
      y *= Math.max(0.04, Math.max(0.15, f) * (1 - close));
    } else y *= 1 - bot - close * 0.5;
    pts.push([x, y]);
  }
  return pts;
}

// One soap bubble: a thin bright ring (broken on the shade side), a crescent gleam inside it, a tiny dot.
function bubble(P, clip, x, y, r, a = 1, tint = 0.16) {
  const ring = [];
  for (let i = 0; i <= 20; i++) {
    const t = -2.6 + (i / 20) * 4.4;
    ring.push([x + Math.cos(t) * r, y + Math.sin(t) * r]);
  }
  P.detail(ell(x, y, r, r), rgba('#e8fffb', tint * a), { clip });
  P.detail(poly(ribbon(ring, (u) => (0.16 + 0.5 * Math.sin(Math.PI * u) ** 0.7) * r * 0.42, { n: 1 })), rgba('#ffffff', 0.95 * a), { clip });
  P.detail(poly(ribbon(cr([[x - r * 0.5, y - r * 0.1], [x - r * 0.32, y - r * 0.5], [x + r * 0.06, y - r * 0.62]], false, 4), swell(r * 0.26, 0.04), { n: 1 })), rgba('#ffffff', 0.9 * a), { clip });
  P.detail(ell(x + r * 0.34, y + r * 0.36, r * 0.13, r * 0.13), rgba('#ffffff', 0.8 * a), { clip });
}

// the soft hollow each eye sits in, and the moss's lit lip under it
function socket(P, ball, cx, cy, w, h, sq) {
  P.detail(ell(cx, cy + 0.6, w + 2.6 * sq, h + 2.4), rgba(T.M.deep, 0.42), { clip: ball, blur: 1.8 });
  P.detail(poly(ribbon(cr([[cx - w * 0.8, cy + h * 0.72], [cx, cy + h + 1.4], [cx + w * 0.8, cy + h * 0.72]], false, 5), swell(1.4, 0.1), { n: 1 })), rgba(T.M.fuzz, 0.55), { clip: ball, blur: 0.8 });
}

function openEye(P, ball, cx, cy, sq, o, sp) {
  const st = ES();
  const wide = sp.wide ?? 1;
  const lid = (st.lid ?? 0) + (sp.lid ?? 0);
  const ew = st.w * wide;
  const h = st.h * wide;
  const pts = eyeOutline(ew, h, { ...sp, lid }, o).map(([x, y]) => [cx + x * sq, cy + y]);
  const eye = poly(cr(pts, true, 2));
  const W = [ball, eye];
  const w = ew * sq;
  socket(P, ball, cx, cy, w, h, sq);
  P.detail(eye, lin(cx, cy - h, cx, cy + h, [[0, '#dfeaf2'], [0.4, '#ffffff'], [1, '#eef7fb']]), { clip: ball });
  const look = sp.look ?? [0, 0];
  const ik = sp.ik ?? 1;
  const ir = h * (1 - st.white * 0.5) * ik;
  const irw = ew * (1 - st.white * 0.45) * sq * ik;
  const ix = cx + look[0] * w * 0.4;
  const iy = cy + look[1] * h * 0.3 + h * 0.06;
  const iris = ell(ix, iy, irw, ir);
  const WI = [ball, eye, iris];
  P.detail(iris, lin(ix, iy - ir, ix, iy + ir, [[0, POND.dk], [0.3, POND.mid], [0.7, POND.base], [1, POND.lt]]), { clip: W });
  // light through water: an aqua glow pooled at the bottom of the iris, faint ripple rings
  P.detail(ell(ix, iy + ir * 0.55, irw * 0.86, ir * 0.42), rgba(POND.aqua, 0.75), { clip: WI, blur: 1 });
  for (const k of [0.5, 0.78]) P.detail(ell(ix, iy + ir * 0.1, irw * k, ir * k * 0.9), 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(POND.lt, 0.35), slw: 0.45 });
  P.detail(ell(ix, iy - ir * 0.04, irw * 0.42, ir * 0.46), rad(ix, iy, ir * 0.5, [[0, POND.pupil], [0.7, POND.pupil], [1, rgba(POND.pupil, 0)]]), { clip: WI });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: rgba(POND.ring, 0.8), slw: 0.8 });
  // the lid's shade on the iris
  P.detail(ell(cx, cy - h * (0.62 - lid), w * 1.1, h * 0.32), rgba(POND.dk, 0.35), { clip: W, blur: 1 });
  P.detail(ell(cx, cy - h * 1.05, w * 1.2, h * 0.55), rgba(POND.dk, 0.4), { clip: W, blur: 1.4 });
  // its shine: three bubbles rising toward the lit side
  const gx = ix + irw * 0.3;
  const gy = iy - ir * 0.36;
  bubble(P, W, gx + irw * 0.06, gy - ir * 0.04, ir * 0.3);
  bubble(P, W, gx - irw * 0.34, gy + ir * 0.38, ir * 0.17, 0.9);
  bubble(P, W, gx - irw * 0.52, gy + ir * 0.72, ir * 0.1, 0.8);
  // the lash line along the top, thicker toward the outer corner, and its two short flicks
  const top = pts.filter(([, y]) => y < cy - h * 0.02).sort((p, q) => p[0] - q[0]);
  if (top.length > 2) {
    const line = o > 0 ? top : top.slice().reverse();
    const N = line.length;
    P.detail(poly(ribbon(cr(line.filter((_, i) => i % 2 === 0 || i === N - 1), false, 4), (u) => 0.5 + 1.1 * u ** 1.4, { n: 1 })), LASH, { clip: ball });
    flicks(P, ball, line[N - 1], o, sq, 1);
  }
  P.stroke(cr([[cx - w * 0.7, cy + h * 0.72 * (1 - (sp.bot ?? 0))], [cx, cy + h * (1 - (sp.bot ?? 0))], [cx + w * 0.7, cy + h * 0.72 * (1 - (sp.bot ?? 0))]], false, 4), rgba(T.M.deep, 0.5), 0.5, { clip: ball });
}
function flicks(P, ball, e, o, sq, k, down = 0) {
  for (const [dx, dy, ww] of [[2.4, -1.4 + down * 2.4, 0.8], [2.6, 0.6 + down * 1.4, 0.6]]) {
    const tip = [e[0] + o * dx * k * sq, e[1] + dy * k];
    P.detail(poly(ribbon([e, [(e[0] + tip[0]) / 2, (e[1] + tip[1]) / 2 - 0.2], tip], (u) => ww * (1 - u) + 0.04, { n: 4, caps: false })), LASH, { clip: ball });
  }
}
// Shut eyes: down (a blink, asleep), happy (^ ^, content), squeeze (> <, hurt or shaking off water), dizzy. `grow`: the
// shut drawing squashed about its eye line, from a flat line up to its curve (the face kit's swap).
function closedEye(P, ball, cx, cy, sq, o, kind, grow = 1) {
  const st = ES();
  const w = st.w * sq;
  socket(P, ball, cx, cy, w, st.h, sq);
  const Y = (p) => [p[0], cy + (p[1] - cy) * grow];
  const line = (pts, wid) => P.detail(poly(ribbon(cr(pts.map(Y), false, 6), wid, { n: 1 })), LASH, { clip: ball });
  const X = (k) => cx + o * w * k;
  if (kind === 'happy') {
    // (a soft content arc, set low in its socket, the outer end a touch lower like its open eye)
    line([[X(-0.85), cy + 3.6], [X(-0.2), cy - 0.2], [X(0.45), cy + 0.2], [X(0.92), cy + 3.8]], (u) => 0.35 + 0.95 * Math.sin(Math.PI * u) ** 0.8);
  } else if (kind === 'squeeze') {
    // (> <: the point toward its nose)
    line([[X(0.7), cy - 4], [X(-0.55), cy + 0.6], [X(0.7), cy + 4.4]], (u) => 0.6 + 0.9 * Math.sin(Math.PI * u));
  } else if (kind === 'dizzy') {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const an = (k / 30) * TAU * 1.8;
      const r = 0.8 + (k / 30) * 6;
      pts.push([cx + Math.cos(an) * r * sq, cy + Math.sin(an) * r]);
    }
    P.stroke(pts.map(Y), LASH, 1.1, { clip: ball });
  } else {
    // (a drowsy shut eye: a soft curve dipping toward the outer corner, its lash flicks hanging)
    line([[X(-0.95), cy + 0.6], [X(-0.1), cy + 3.2], [X(0.6), cy + 3.4], [X(1), cy + 2.4]], (u) => 0.5 + 1.1 * u ** 1.2);
    flicks(P, ball, Y([X(1), cy + 2.4]), o, sq, 0.8, 1);
  }
}

// Its mouth: small; kinds below.
function mouth(P, ball, cx, cy, sq, kind) {
  const { SK } = T;
  const w = 2.6 * sq;
  const open = (top, bot, tongue = 0.85) => {
    const mo = poly(cr([...top, ...bot], true, 4));
    P.detail(mo, SK.mouth, { clip: ball });
    if (tongue > 0) {
      const yb = Math.max(...bot.map((p) => p[1]));
      P.detail(ell(cx, yb - 0.4, w * 0.5, 1.1), rgba(SK.tongue, tongue), { clip: [ball, mo] });
    }
    P.detail(mo, 'rgba(0,0,0,0)', { clip: ball, stroke: rgba(SK.lip, 0.8), slw: 0.5 });
  };
  const L = (pts, lw = 0.75) => P.stroke(cr(pts, false, 5), rgba(SK.lip, 0.9), lw, { clip: ball });
  if (kind === 'mew') L([[cx - w * 1.1, cy - 0.5], [cx - w * 0.55, cy + 0.9], [cx, cy - 0.1], [cx + w * 0.55, cy + 0.9], [cx + w * 1.1, cy - 0.5]]);
  else if (kind === 'smile') L([[cx - w * 1.1, cy - 0.6], [cx, cy + 0.8], [cx + w * 1.1, cy - 0.6]]);
  else if (kind === 'flat') L([[cx - w * 0.8, cy + 0.3], [cx, cy], [cx + w * 0.8, cy + 0.3]]);
  else if (kind === 'wobble') L([[cx - w, cy + 0.4], [cx - w * 0.5, cy - 0.3], [cx, cy + 0.4], [cx + w * 0.5, cy - 0.3], [cx + w, cy + 0.4]], 0.65);
  else if (kind === 'grin') open([[cx - w * 1.15, cy - 0.8], [cx, cy - 0.1], [cx + w * 1.15, cy - 0.8]], [[cx + w * 0.75, cy + 1.6], [cx, cy + 2.7], [cx - w * 0.75, cy + 1.6]]);
  else if (kind === 'o') open([[cx - w * 0.6, cy - 0.2], [cx, cy - 1], [cx + w * 0.6, cy - 0.2]], [[cx + w * 0.55, cy + 1.4], [cx, cy + 2.2], [cx - w * 0.55, cy + 1.4]], 0);
  else if (kind === 'sleep') open([[cx - w * 0.4, cy], [cx, cy - 0.4], [cx + w * 0.4, cy]], [[cx + w * 0.35, cy + 0.9], [cx, cy + 1.3], [cx - w * 0.35, cy + 0.9]], 0);
  else if (kind === 'shout') open([[cx - w * 1.2, cy - 1], [cx, cy - 1.6], [cx + w * 1.2, cy - 1]], [[cx + w * 0.9, cy + 2.6], [cx, cy + 3.8], [cx - w * 0.9, cy + 2.6]]);
  else if (kind === 'puff') {
    // (lips pursed round to blow a bubble: a small round ring)
    P.detail(ell(cx, cy + 0.4, 1.3 * sq, 1.4), SK.mouth, { clip: ball });
    P.detail(ell(cx, cy + 0.4, 1.3 * sq, 1.4), 'rgba(0,0,0,0)', { clip: ball, stroke: rgba(SK.lip, 0.85), slw: 0.7 });
  }
}

// Each expression: eye (lid lowered more, tilt, bot, look, wide, ik iris size) or closed; mouth; blush; puffed cheeks.
// Its rest is content and a little dreamy.
const EXPR = {
  content: { eye: { look: [0.08, 0.04] }, mouth: 'mew', blush: 0.75 },
  // (pleased with itself: a bubble popped against the glass)
  pleased: { closed: 'happy', mouth: 'mew', blush: 0.9 },
  // (very happy: floating up on its bubbles, the end of a cheer)
  happy: { closed: 'happy', mouth: 'grin', blush: 1 },
  // (watching its bubble rise to the glass)
  curious: { eye: { lid: -0.22, look: [0.15, -0.7], wide: 1.04 }, mouth: 'o', blush: 0.7 },
  surprised: { eye: { lid: -0.3, wide: 1.1, ik: 0.8 }, mouth: 'o', blush: 0.6 },
  // (blowing a bubble: cheeks puffed round)
  puff: { eye: { lid: 0.1, look: [0.1, 0.1], bot: 0.12 }, mouth: 'puff', blush: 0.95, cheeks: 1 },
  // (blowing its bubbles out at you)
  blow: { eye: { lid: 0.12, look: [0.3, 0.05] }, mouth: 'puff', blush: 0.85 },
  // (winding up a move: its lids set level and low over a pressed mouth)
  set: { eye: { lid: 0.12, tilt: 1.1, look: [0.3, 0.05] }, mouth: 'flat', blush: 0.6 },
  shout: { eye: { lid: -0.05, tilt: 0.7, look: [0.25, 0] }, mouth: 'shout', blush: 0.75 },
  worried: { eye: { lid: -0.05, tilt: -0.7, look: [-0.12, 0.15] }, mouth: 'wobble', blush: 0.6 },
  hurt: { closed: 'squeeze', mouth: 'wobble', blush: 0.7 },
  // (shaking off the pond like a wet dog)
  shake: { closed: 'squeeze', mouth: 'grin', blush: 0.85 },
  dizzy: { closed: 'dizzy', mouth: 'wobble', blush: 0.5 },
  sleepy: { closed: 'down', mouth: 'sleep', blush: 0.7 },
  // (its blink's shut eye, drawn with the open face's own mouth)
  blink: { closed: 'down', mouth: 'mew' },
};
export const FACES = Object.keys(EXPR).filter((n) => n !== 'blink');

// (`yaw` stepped by whoever draws it; `close` and `grow` the face kit's swap, stepped)
export function facePiece(name = 'content', blink = false, yaw = 1, close = 0, grow = 1, open = null) {
  const ex = EXPR[name] ?? EXPR.content;
  const mouthOf = blink && open ? EXPR[open]?.mouth ?? ex.mouth : ex.mouth;
  return piece(`mr:face:${EYE.style}:${name}:${blink ? open ?? 1 : 0}:${yaw}:${close}:${grow}`, [-44, -44, 44, 44], (P) => {
    const st = ES();
    const ball = BALL();
    const lon0 = FACE_LON * yaw;
    const kind = blink ? 'down' : ex.closed;
    for (const sd of [-1, 1]) {
      const p = ON(lon0 + sd * st.apart, st.lat);
      // the blush, on the ball below and outside each eye; puffed cheeks round and lit
      const bl = ON(lon0 + sd * st.apart * 1.18, st.lat + 0.34);
      const blush = blink && open ? EXPR[open]?.blush ?? 0.75 : ex.blush ?? 0.75;
      P.detail(ell(bl.x, bl.y, 5 * bl.sq * (ex.cheeks ? 1.2 : 1), 2.4 * (ex.cheeks ? 1.3 : 1)), rgba(T.SK.blush, Math.min(1, blush * 1.15)), { clip: ball, blur: 1.2 });
      if (ex.cheeks) P.detail(ell(bl.x + 1.4 * bl.sq, bl.y - 1.6, 2.4 * bl.sq, 1.2), rgba(T.M.fuzz, 0.5), { clip: ball, blur: 0.8 });
      if (kind) closedEye(P, ball, p.x, p.y, p.sq, sd, kind, grow);
      else openEye(P, ball, p.x, p.y, p.sq, sd, close > 0 ? { ...ex.eye, close } : ex.eye);
    }
    const m = ON(lon0, st.lat + 0.3);
    mouth(P, ball, m.x, m.y, m.sq, mouthOf);
  }, { out: T.M.ink, lw: LW });
}

// ---------- Wet, and bubbly ----------
// Out of the pond: the moss darker and its nap lying flat, a glossy wet sheen with crisp highlights, beads of water on
// its fuzz and drops hanging from under it (the falling ones are its effects).
export function wetPiece() {
  const { M } = T;
  return piece('mr:wet', [-48, -48, 48, 60], (P) => {
    const ball = BALL();
    P.detail(ball, rgba('#0c3a2c', 0.3));
    P.band(ball, arc(-160, 40, -1.6, 14), (u) => 3 * Math.sin(Math.PI * u) + 0.6, rgba(M.sh, 0.5), { blur: 1.4 });
    // the sheen: the sky's window caught crisp on the lit shoulder, a softer bounce of pond-light low on the far side
    P.band(ball, arc(-76, -28, -6.5, 8), (u) => 2.6 * Math.sin(Math.PI * u) ** 0.7 + 0.1, rgba('#ffffff', 0.9), { blur: 0.2 });
    P.band(ball, arc(-20, -4, -7, 4), swell(1.3, 0.1), rgba('#ffffff', 0.75), { blur: 0.15 });
    P.band(ball, arc(-120, -96, -5, 4), swell(1.1, 0.1), rgba('#ffffff', 0.55), { blur: 0.2 });
    P.band(ball, arc(135, 178, -3.5, 8), swell(2.6, 0.2), rgba('#c8fff0', 0.4), { blur: 0.8 });
    // beads of water caught in the fuzz
    for (const [x, y, r] of [[-20, -26, 1.9], [24, -22, 1.5], [-31, 8, 1.6], [10, 30, 2], [-6, -33, 1.3]]) {
      P.detail(ell(x, y, r, r * 1.08), lin(0, y - r, 0, y + r, [[0, rgba('#e8fffb', 0.55)], [1, rgba('#a8f0e2', 0.85)]]), { clip: ball });
      P.detail(ell(x, y + r * 0.35, r * 0.9, r * 0.6), rgba('#0c3a2c', 0.25), { clip: ball, blur: 0.3 });
      P.detail(ell(x - r * 0.3, y - r * 0.35, r * 0.32, r * 0.28), '#ffffff', { clip: ball });
    }
    // drops hanging off its underside, about to fall
    for (const [deg, len] of [[72, 4.6], [101, 6.2], [124, 3.8]]) {
      const b = rim(deg, -1);
      const d = poly(cr([[b[0] - 1.4, b[1]], [b[0] - 1.8, b[1] + len * 0.6], [b[0], b[1] + len], [b[0] + 1.8, b[1] + len * 0.6], [b[0] + 1.4, b[1]]], true, 5));
      P.detail(d, lin(0, b[1], 0, b[1] + len, [[0, rgba('#9fe6d6', 0.55)], [1, rgba('#dffcf6', 0.95)]]), { stroke: rgba('#3f8f80', 0.6), slw: 0.5 });
      P.detail(ell(b[0] - 0.5, b[1] + len * 0.62, 0.45, 0.7), '#ffffff');
    }
  }, { out: M.ink, lw: LW });
}
// Happy: tiny bubbles clinging to its fuzz, mostly round its top and lit side (the rising ones are its effects).
export function bubblyPiece() {
  return piece('mr:bubbly', [-52, -52, 52, 52], (P) => {
    for (const [deg, d, r] of [[-62, 1.2, 4.2], [-38, 0.4, 2.4], [-104, 1.5, 3.2], [-12, -2, 2.8], [-140, 0.6, 2.2], [24, -1, 2]]) {
      const [x, y] = rim(deg, d);
      bubble(P, null, x, y, r, 1, 0.3);
      P.detail(ell(x, y, r, r), 'rgba(0,0,0,0)', { stroke: rgba('#d8fff6', 0.55), slw: 0.4 });
    }
  }, { out: T.M.ink, lw: LW });
}

// A preview switch for the studio's sheets (runner `styles marimo LOOK`): `live` is how it is in play.
export const LOOK_STYLES = { live: 'as in play', wet: 'just out of the pond', bubbly: 'happy, bubbles clinging' };
export const LOOK = { style: 'live' };

// ---------- Its face in play ----------
// (rest content; winding up set, then shouting through a move; a hit squeezed shut; cheering happy; asleep; beaten
// dizzy; the studio's faces sheet shows any of them on `faceTest`)
function faceOf(a) {
  if (typeof a.vgFaceTest === 'string' && EXPR[a.vgFaceTest]) return a.vgFaceTest;
  if (LOOK.style === 'bubbly') return 'pleased';
  if (a.vgDead) return 'dizzy';
  // (its motion says what it's up to: motion.js)
  return EXPR[a.mrFace] ? a.mrFace : 'content';
}
function faceNow(a) {
  const st = a.mo ? (a.mo.mrFace ??= {}) : (a.mrFace ??= {});
  const f = faceOf(a);
  if (st.fsAt !== a.now) {
    const dt = Math.max(0, Math.min(0.05, (a.now ?? 0) - (st.fsAt ?? a.now ?? 0)));
    st.fsAt = a.now;
    // (a drowsy creature's slow blink)
    const bk = blinker(st, a, { every: [2.6, 6], close: 0.08, hold: 0.06, open: 0.16, double: 0.2 });
    st.fs = faceSwitch(st, f, dt, EXPR, { blink: bk, blinkFace: 'blink', secs: 0.18 });
  }
  const fs = st.fs ?? { name: f, lid: 0, grow: 1, shut: false };
  const blinkShut = fs.shut && fs.name === 'blink';
  return {
    name: blinkShut ? (FACES.includes(st.fsOpen) ? st.fsOpen : f) : fs.name,
    blink: blinkShut,
    close: fs.shut ? 0 : Math.round(fs.lid * 8) / 8,
    grow: fs.shut ? Math.round(fs.grow * 4) / 4 : 1,
  };
}

// ---------- Drawing it on the rig ----------
// The ball at the middle of the base's round body, never turned (its light stays upper right); the face turned with
// its lean; the leaves on the base's crown springs.
const flashOf = (a) => Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
const step8 = (v) => Math.round(Math.max(0, Math.min(1, v)) * 8) / 8;
export function drawBall(ctx, a, mode, bk) {
  const c = bk.bodyPt([0, -R * DRAW]);
  const flash = flashOf(a);
  const wet = LOOK.style === 'wet' ? 1 : step8(a.mrWet ?? 0);
  const bub = LOOK.style === 'bubbly' ? 1 : step8(a.mrBubbly ?? 0);
  // (the ball drawn the same way round whichever way it faces, so its light stays upper right: what the rig mirrors is
  // turned back, and its face slides across it as it turns round, through the middle facing us)
  const sx = a.turnSx ?? (a.flip ? -1 : 1);
  const tf = Math.max(0, Math.min(1, a.turnF ?? 0));
  // (a wet-dog shake twists it to and fro faster than it can show: its face swishes side to side)
  const jig = (a.mrShake ?? 0) * 0.55 * Math.sin((a.now ?? 0) * 34);
  const yaw = Math.round(Math.max(-1, Math.min(1, sx * (1 - tf) + jig)) * 12) / 12;
  const turnA = sx * (bk.ang + (bk.B ?? 0) * 0.5 + (bk.spin ?? 0));
  ctx.save();
  ctx.translate(c[0], c[1]);
  if (sx < 0) ctx.scale(-1, 1);
  ctx.scale(DRAW, DRAW);
  drawPiece(ctx, ballPiece(), mode, flash);
  if (mode === 'fill') {
    ctx.save();
    ctx.rotate(sx * (bk.spin ?? 0));
    drawPiece(ctx, mossPiece(), mode, flash);
    ctx.restore();
    ctx.save();
    ctx.rotate(turnA);
    const f = faceNow(a);
    drawPiece(ctx, facePiece(f.name, f.blink, yaw, f.close, f.grow, f.blink ? f.name : null), mode, flash);
    ctx.restore();
    if (wet > 0) {
      ctx.globalAlpha *= wet;
      drawPiece(ctx, wetPiece(), mode, flash);
      ctx.globalAlpha /= wet;
    }
    if (bub > 0) {
      ctx.globalAlpha *= bub;
      drawPiece(ctx, bubblyPiece(), mode, flash);
      ctx.globalAlpha /= bub;
    }
  }
  ctx.restore();
}
export function drawLeaves(ctx, a, mode, bk) {
  const flash = flashOf(a);
  // (facing us, both leaves in the same light; tucked into a ball, pressed flat and drawn in)
  const tf = Math.max(0, Math.min(1, a.turnF ?? 0));
  const k = 1 - 0.45 * (bk.ball ?? 0);
  // (rolling: carried round with the ball, about its middle)
  const c = bk.bodyPt([0, -10]);
  if (bk.spin) {
    ctx.save();
    ctx.translate(c[0], c[1]);
    ctx.rotate(bk.spin);
    ctx.translate(-c[0], -c[1]);
  }
  for (const [i, l] of bk.leaves.entries()) {
    ctx.save();
    ctx.translate(l.root[0], l.root[1]);
    ctx.rotate(l.sa + Math.PI / 2);
    ctx.scale(DRAW * k, DRAW * k);
    drawPiece(ctx, leafPiece(i === 0, l.L.stem, l.L.len, l.L.w, i === 0 ? Math.round(0.25 * (1 - tf) * 8) / 8 : 0), mode, flash);
    ctx.restore();
  }
  if (bk.spin) ctx.restore();
}
