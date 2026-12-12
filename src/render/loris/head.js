// The Weeping Loris's head (2026-12-12, the Mossy Woods canopy's Lv 18, data id `redpanda`): painted with the bosses'
// fine painting kit (render/bossart/kit.js) the way Lady Fubuki's and the Glass Snail's heads were. Its eyes and its
// eye-patch mask were offered as styles on two switches (EYE_STYLES, MASK_STYLES), rendered from this real head by the
// studio's `styles` job; the player picked D (starry-teary eyes) and A (tear-track mask), 2026-12-12.
// Who it is: the slow loris who reads at the woods' SAD POETRY READINGS NIGHTLY. The woods caught the Glade's
// sadness, and nobody caught it worse: the dark rings round its huge night eyes look like mascara run from crying,
// it dabs them with a lace hanky knotted at its neck, and it does everything in slow motion, like the sad scene of
// a film. Gentle, soulful, a little theatrical.
//   head   round and soft, a short neat muzzle, full fluffy cheeks; warm honey-fawn fur, a cream face, a white blaze
//          between the eyes up over the crown, a soft cocoa stripe starting at the crown (down its back)
//   mask   the cocoa patches round its eyes (MASK_STYLES)
//   eyes   huge, forward-looking night eyes (EYE_STYLES)
//   ears   small and round, half buried in its fur
// Its design units: the skull about 19 in radius, its middle at the origin, y down, facing right (+x) in a
// three-quarter view, one light from the upper right. The rig draws it at FK game px to a unit. `f` (0..1) turns the
// face round to face us (the front view of a turn), in a few fixed steps.
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, lerp, clamp, TAU } from '../bossart/kit.js';

// game px to one of its units (the skull about 16 game px across, before its size in the world)
export const FK = 0.42;
// (the rig's 2 px outline, in its units)
const LWD = 2 / FK;
const R = 19;

export const T = {
  // (the soft ink: its own deep fur colour, never near-black)
  out: '#6f4330',
  FUR: { hi: '#fdecd4', lt: '#f5d3a4', base: '#e4ab70', sh1: '#cc8c52', sh2: '#b07240', deep: '#8e5a33' },
  CREAM: { hi: '#fffdf8', lt: '#fff5e6', base: '#fbe9cf', sh: '#ead0aa' },
  MASK: { lt: '#b67c57', base: '#8f5a3d', deep: '#6c412c', rim: '#c79470' },
  BLAZE: '#fffaf1',
  NOSE: { base: '#d0857b', dk: '#9c5652', hi: '#ffd9cf' },
  MOUTH: { dk: '#6e2f33', lip: '#b8696a', tongue: '#ef8f95' },
  BLUSH: '#ff9a9a',
  LASH: '#3a2016',
  TEAR: { lt: '#f4fbff', base: '#cfe6fb', sh: '#9cc4ea' },
};

// ---------- The switches (picked 2026-12-12: eyes D, mask A; the others removed) ----------
export const EYE_STYLES = {
  D: { label: 'D  starry-teary: tall sparkling eyes, about to spill over' },
};
export const EYE = { style: 'D' };
export const MASK_STYLES = {
  A: { label: 'A  tear tracks: round patches running down the cheeks' },
};
export const MASK = { style: 'A' };
const ES = () => (EYE_STYLES[EYE.style] ? EYE.style : 'D');
const MS = () => (MASK_STYLES[MASK.style] ? MASK.style : 'A');

// ---------- Turning: features on a round head ----------
// (the head's yaw: 0.47 rad turned to the right at the side view, nothing facing us)
const yawOf = (q) => 0.47 * (1 - q);
// A point of the face given as seen from the front (xf across, y down, `d` how far it stands out of the skull), turned
// by the yaw: its x and how much the face is squeezed sideways there.
function proj(xf, y, q, d = 0) {
  const r = Math.max(2, Math.sqrt(Math.max(0, (R + d) ** 2 - y * y)));
  const a = Math.asin(clamp(xf / r, -1, 1));
  const b = a + yawOf(q);
  return { x: r * Math.sin(b), sq: clamp(Math.cos(b) / Math.max(0.35, Math.cos(a)), 0.3, 1) };
}
// (quantized turn steps: the face painted at a few turns, never cross-faded)
const qf = (f, n) => Math.round(clamp(f, 0, 1) * n) / n;

// ---------- The skull: one soft round head, a short muzzle, fluffy cheeks ----------
function skullPts() {
  // (wider than tall, the crown round, the back of the head full; the cheeks carried by the tufts)
  return cr([[0, -18.6], [8.6, -17.4], [15.4, -13.2], [20.6, -7.2], [21.8, -1], [19.8, 7.2], [13.4, 13.4], [5.6, 16.6], [-3.6, 17], [-11.6, 14.2], [-17.2, 8.6], [-19.6, 1], [-18.6, -7.4], [-13.8, -14.4], [-7.2, -18]], true, 5);
}
const SKULL = () => poly(skullPts());
// The muzzle: a short neat snout, standing out of the face at the side view, in the middle of it facing us.
function muzzleOf(q) {
  return { x: lerp(15.8, 0, q), y: lerp(5.2, 6.4, q), rx: lerp(7.4, 6.4, q), ry: lerp(5.6, 5.2, q) };
}
const MUZZLE = (q) => {
  const m = muzzleOf(q);
  // (a rounded wedge: fuller at the top where it meets the brow, the nose end blunt)
  return poly(cr([[m.x - m.rx, m.y - m.ry * 0.5], [m.x - m.rx * 0.2, m.y - m.ry], [m.x + m.rx * 0.7, m.y - m.ry * 0.78], [m.x + m.rx, m.y - m.ry * 0.1], [m.x + m.rx * 0.82, m.y + m.ry * 0.62], [m.x + m.rx * 0.1, m.y + m.ry], [m.x - m.rx * 0.7, m.y + m.ry * 0.8]], true, 5));
};
// The cheek fluff: soft blunt lobes along the lower back of the head (fluff reads soft with rounded tips), mirrored
// round to both sides as it faces us.
function cheekTufts(q) {
  const out = [];
  const lobes = [[-6, 16.4, 4.6, 3.4, 0.4], [-11.6, 13.6, 4.4, 3.6, 0.8], [-16, 9, 3.8, 3.8, 1.2], [-18.6, -5, 2.6, 4.6, 0.3]];
  for (const [x, y, rx, ry, a] of lobes) out.push(ell(lerp(x, x * 0.9 - 1, q), y, rx, ry, a));
  // (the other side's lobes come round from inside the head as it turns, round all the way, never thin slivers)
  if (q > 0) for (const [x, y, rx, ry, a] of lobes) out.push(ell(lerp(-x * 0.35, -x * 0.9 + 1, q), lerp(y * 0.7, y, q), rx * (0.6 + 0.4 * q), ry * (0.6 + 0.4 * q), -a));
  return out;
}

// ---------- The mask: cocoa patches round the eyes ----------
// Each patch in its eye's own frame (the eye's middle at 0, 0), o which way its outer corner points (+1 right).
function maskPts(style, o, w, h) {
  const X = (x) => x * o;
  void style;
  // round, a soft tear track running from under the outer middle of the eye down the cheek
  return cr([[X(-w - 1.6), -h * 0.2], [X(-w * 0.4), -h - 2.8], [X(w * 0.6), -h - 3], [X(w + 2.4), -h * 0.6], [X(w + 2.4), h * 0.5], [X(w * 0.9), h + 1.6], [X(w * 0.66), h + 5.6], [X(w * 0.6), h + 9.4], [X(w * 0.42), h + 10.6], [X(w * 0.24), h + 9.6], [X(w * 0.2), h + 5.4], [X(w * 0.02), h + 2.6], [X(-w * 0.6), h + 2], [X(-w - 1.2), h + 1.2], [X(-w - 2.2), h * 0.5]], true, 5);
}

// ---------- Eyes ----------
// The eyes stand on the round head: the near one (o = -1, its outer corner toward the back of the head) about where
// the face turns toward us, the far one (o = +1) round the curve, squeezed narrow. As seen from the front they sit
// at ±8.4, so facing us they're alike either side of the blaze.
const EYE_XF = 8.4;
const EYE_Y = -1.6;
function eyeAt(which, q) {
  const near = which === 'N';
  const p = proj(near ? -EYE_XF : EYE_XF, EYE_Y, q);
  return { x: p.x, y: EYE_Y, sq: p.sq * (near ? 1 : lerp(0.94, 1, q)), k: near ? 1 : lerp(0.94, 1, q), o: near ? -1 : 1 };
}
// Each style's shape and colours. w, h: the eye's half size. white: how much white shows round the iris.
const STY = {
  D: { w: 6, h: 7.6, white: 0.03, lid: 0, droop: 0.06, iris: { ring: '#3a1830', dk: '#4c2038', mid: '#7a3a52', base: '#b0606e', lt: '#e7a29a', glow: '#ffe0d2', pupil: '#1e0a16' } },
};
// One eye's outline about its own middle. o: which way its outer corner points. lid: how far the top lid is down;
// bot: the lower lid pushed up; tilt: + its outer end higher, - lower; droop: the outer corner dropping (soft, sad).
function eyeOutline(w, h, { lid = 0, bot = 0, droop = 0 }, o) {
  const pts = [];
  for (let i = 0; i < 32; i++) {
    const t = (i / 32) * TAU;
    const c = Math.cos(t);
    const x = c * w;
    let y = Math.sin(t) * h;
    const out = o * c;
    // (sad and soft: the top arching highest toward the inner end, the outer corner dropping, the bottom full)
    y += droop * h * 0.55 * Math.max(0, out) * (y < 0 ? 1 : 0.4);
    if (y < 0) y *= Math.max(0.06, 1 - lid * (1.5 + 0.4 * Math.max(0, out)));
    else y *= Math.max(0.08, 1 - bot);
    pts.push([x, y]);
  }
  return pts;
}
// the lash line along the top lid: thin at the inner end, fuller toward the outer corner, two short soft flicks
function lashes(P, top, o, k = 1, sq = 1) {
  const N = top.length;
  if (N < 3) return;
  P.detail(poly(ribbon(top, (u) => (0.55 + 1.35 * u ** 1.5) * k, { n: 1 })), T.LASH);
  const e = top[N - 1];
  for (const [dx, dy, ww] of [[2.1, -1.7, 0.9], [2.6, -0.1, 0.7]]) {
    const tip = [e[0] + o * dx * k * sq, e[1] + dy * k];
    P.detail(poly(ribbon([e, [(e[0] + tip[0]) / 2, (e[1] + tip[1]) / 2 - 0.3], tip], (u) => ww * k * (1 - u) + 0.05, { n: 4, caps: false })), T.LASH);
  }
}
// A soft round glint (never a spiky star).
const glint = (P, W, x, y, rx, ry, a = 1) => {
  P.detail(ell(x, y, rx * 1.6, ry * 1.6), rgba('#ffffff', 0.22 * a), { clip: W, blur: 0.6 });
  P.detail(ell(x, y, rx, ry), rgba('#ffffff', a), { clip: W });
};

// An open eye, painted about its middle (cx, cy); sq its sideways squeeze; sp the expression's eye.
function openEye(P, st, cx, cy, sq, k, o, sp) {
  const S = STY[st];
  const I = S.iris;
  const lid = clamp((S.lid ?? 0) + (sp.lid ?? 0), -0.15, 0.92);
  const w = S.w * k;
  const h = S.h * k * (1 + Math.max(0, -lid) * 0.5);
  const pts = eyeOutline(w, h, { lid: Math.max(0, lid), bot: sp.bot ?? 0, droop: S.droop + (sp.droop ?? 0) }, o).map(([x, y]) => [cx + x * sq, cy + y]);
  const eye = poly(cr(pts, true, 2));
  const W = [eye];
  const ws = w * sq;
  // the white (a warm cream, a lid shade across its top)
  P.detail(eye, lin(cx, cy - h, cx, cy + h, [[0, '#e9dccd'], [0.45, '#fffaf2'], [1, '#fff4e6']]));
  const look = sp.look ?? [0.15, 0.05];
  const irw = ws * (1 - S.white);
  const irh = h * (1 - S.white * 0.6) * (sp.ik ?? 1);
  const ix = cx + look[0] * ws * 0.28;
  const iy = cy + look[1] * h * 0.22 + h * (0.04 + S.white * 0.6);
  const iris = ell(ix, iy, irw, irh);
  const WI = [eye, iris];
  P.detail(iris, lin(ix, iy - irh, ix, iy + irh, [[0, I.dk], [0.34, I.mid], [0.72, I.base], [1, I.lt]]), { clip: W });
  // light pooled low in the iris
  P.detail(ell(ix, iy + irh * 0.5, irw * 0.84, irh * 0.42), rgba(I.glow, 0.55), { clip: WI, blur: 1 });
  // the pupil
  const pr = 0.4;
  P.detail(ell(ix, iy - irh * 0.02, irw * pr, irh * pr * 1.02), rad(ix, iy, irh * pr * 1.15, [[0, I.pupil], [0.72, I.pupil], [1, rgba(I.dk, 0.4)]]), { clip: WI });
  // the iris's ring, soft
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: rgba(I.ring, 0.7), slw: 0.9 });
  // the lid's shade over the top
  P.detail(ell(cx, cy - h * 1.02, ws * 1.25, h * 0.6), rgba(I.ring, 0.42), { clip: W, blur: 1.2 });
  // the glints: a row of round sparkles (soft, round, never points)
  const gx = ix + irw * 0.32;
  const gy = iy - irh * 0.38;
  glint(P, W, gx, gy, irw * 0.24, irh * 0.2);
  glint(P, W, gx - irw * 0.42, gy + irh * 0.08, irw * 0.12, irh * 0.1, 0.95);
  glint(P, W, ix - irw * 0.34, iy + irh * 0.4, irw * 0.16, irh * 0.12, 0.9);
  glint(P, W, ix + irw * 0.24, iy + irh * 0.5, irw * 0.08, irh * 0.07, 0.85);
  // wet: a bright line of tear pooled along the lower lid, always (it's always about to spill over)
  const wet = Math.max(1, sp.wet ?? 0);
  if (wet > 0) {
    const b = pts.filter(([, y]) => y > cy + h * 0.2).sort((p, q2) => p[0] - q2[0]);
    if (b.length > 2) {
      // (the pool: the eye's lower part glossed, brightest just above the lid, its top a soft wavering line)
      const pool = poly([...b.map(([x, y]) => [x, y + 0.5]).reverse(), ...b.map(([x, y], i) => [x, y - 2.4 * k - 0.35 * Math.sin(i * 1.3)])]);
      P.detail(pool, lin(cx, cy + h * 0.3, cx, cy + h, [[0, rgba('#ffffff', 0)], [0.6, rgba('#e8f4ff', 0.28 * wet)], [1, rgba('#ffffff', 0.4 * wet)]]), { clip: W });
      const lip = b.map(([x, y], i) => [x, y - 2.1 * k - 0.35 * Math.sin(i * 1.3)]).slice(1, -1);
      if (lip.length > 2) P.stroke(cr(lip.filter((_, i) => i % 2 === 0), false, 3), rgba('#ffffff', 0.85 * wet), 0.42, { clip: W });
      const mid = b[Math.floor(b.length * (o > 0 ? 0.6 : 0.4))];
      P.detail(ell(mid[0], mid[1] - 1.1 * k, 1 * k * sq, 0.5 * k), rgba('#ffffff', 0.95 * wet), { clip: W });
    }
  }
  // lids: the lash line on top, a soft crease over it, a fine line under
  const top = pts.filter(([, y]) => y < cy - h * 0.04).sort((p, q2) => p[0] - q2[0]);
  const line = o > 0 ? top : top.slice().reverse();
  lashes(P, line, o, k, Math.max(0.5, sq));
  if (lid > 0.2) P.stroke(cr(line.filter((_, i) => i % 3 === 0).map(([x, y]) => [x, y - 1.9]), false, 4), rgba(T.MASK.deep, 0.8), 0.55);
  return { eye, W, pts, h, ws };
}
// A shut eye: down (a blink, asleep, dabbing), happy (^ content), squeeze (> < pointing in toward the other eye:
// hurt, a sob, effort).
function shutEye(P, cx, cy, sq, k, o, kind) {
  const w = 6.2 * k * sq;
  if (kind === 'happy') {
    P.detail(poly(ribbon(cr([[cx - w, cy + 1.2], [cx, cy - 2.4], [cx + w, cy + 1.2]], false, 6), (u) => 0.8 + 0.7 * Math.sin(Math.PI * u), { n: 1 })), T.LASH);
    return;
  }
  if (kind === 'squeeze') {
    // (> < : its point toward the nose, the inner side)
    const inX = cx - o * w * 0.9;
    const outX = cx + o * w;
    P.detail(poly(ribbon([[outX, cy - 3], [inX, cy + 0.2], [outX, cy + 3.2]], (u) => 1.05 - 0.3 * Math.abs(u - 0.5), { n: 4, caps: true })), T.LASH);
    return;
  }
  // down: a soft lid curve, the lashes at its outer end
  const pts = cr([[cx - o * w, cy - 0.2], [cx, cy + 2], [cx + o * w, cy + 0.9]], false, 6);
  P.detail(poly(ribbon(pts, (u) => 0.55 + 0.9 * u, { n: 1 })), T.LASH);
  const e = pts[pts.length - 1];
  P.detail(poly(ribbon([e, [e[0] + o * 1.2 * k, e[1] + 0.6], [e[0] + o * 2 * k, e[1] + 1.6]], (u) => 0.7 * (1 - u) + 0.05, { n: 4, caps: false })), T.LASH);
}

// ---------- Its expressions ----------
// eye: { look, lid, bot, wet, ik } or closed: down/happy/squeeze; brow: slant (+ cross, - worried, inner end up)
// and lift; mouth; blush; tears (a drop on the near cheek).
const EXPR = {
  calm: { eye: { look: [0.15, 0.06] }, brow: [-0.45, 0], mouth: 'sad', blush: 0.55 },
  weep: { eye: { look: [0.1, 0.3], wet: 1, bot: 0.1 }, brow: [-0.75, 0.6], mouth: 'wobble', blush: 0.9, tears: 1 },
  sob: { closed: 'squeeze', brow: [-0.8, 0.8], mouth: 'wail', blush: 1, tears: 1 },
  hope: { eye: { look: [0.25, -0.3], lid: -0.08, wet: 0.6 }, brow: [-0.25, 1], mouth: 'o', blush: 0.7 },
  sigh: { eye: { look: [0.3, 0.35], lid: 0.36 }, brow: [-0.4, -0.2], mouth: 'sigh', blush: 0.5 },
  moon: { eye: { look: [0.05, -0.75], lid: 0.12, wet: 0.7 }, brow: [-0.55, 0.5], mouth: 'o', blush: 0.6 },
  dab: { closed: 'down', brow: [-0.5, 0.3], mouth: 'sad', blush: 0.8 },
  determined: { eye: { look: [0.55, 0.15], lid: 0.3 }, brow: [0.55, -0.4], mouth: 'pout', blush: 0.6 },
  effort: { closed: 'squeeze', brow: [0.6, -0.3], mouth: 'effort', blush: 0.9 },
  hurt: { closed: 'squeeze', brow: [-0.7, 0.5], mouth: 'wobble', blush: 0.7 },
  surprised: { eye: { look: [0, 0], lid: -0.12, ik: 0.86 }, brow: [-0.1, 1.2], mouth: 'oh', blush: 0.5 },
  nip: { eye: { look: [0.7, 0.12], lid: 0.34 }, brow: [0.65, -0.3], mouth: 'nip', blush: 0.85 },
  happy: { closed: 'happy', brow: [-0.2, 0.5], mouth: 'smile', blush: 1 },
  sleep: { closed: 'down', brow: [-0.2, -0.2], mouth: 'sleep', blush: 0.6 },
  blink: { closed: 'down', brow: [-0.45, 0], mouth: 'sad', blush: 0.55 },
};
export const FACES = ['calm', 'weep', 'sob', 'hope', 'sigh', 'moon', 'dab', 'determined', 'effort', 'hurt', 'surprised', 'happy', 'sleep', 'nip'];
export const FACE_TABLE = EXPR;

// A brow: soft cream fur on the top of the patch, over the eye. slant + cross (inner end down), - worried.
function brow(P, clip, e, slant, lift) {
  const w = 5.6 * e.k * e.sq;
  const y0 = e.y - 7.2 * e.k - 1.6 * lift;
  const inX = e.x - e.o * w * 0.9;
  const outX = e.x + e.o * w * 0.9;
  const dIn = slant * 2.1;
  const pts = cr([[inX, y0 + dIn], [lerp(inX, outX, 0.45), y0 - 1 + dIn * 0.35], [outX, y0 + 0.2 - dIn * 0.15]], false, 6);
  P.detail(poly(ribbon(pts, (u) => (1.5 - 0.8 * u) * e.k, { n: 1 })), rgba(T.CREAM.base, 0.92), { clip, blur: 0.35 });
  P.detail(poly(ribbon(pts.map(([x, y]) => [x, y - 0.3]), (u) => (0.6 - 0.35 * u) * e.k, { n: 1 })), rgba('#ffffff', 0.55), { clip });
}

// The mouth under the muzzle. x, y its middle; sq squeezed sideways.
function mouth(P, clip, kind, x, y, sq) {
  const { MOUTH } = T;
  const X = (d) => x + d * sq;
  const dark = lin(x, y - 2, x, y + 2, [[0, MOUTH.dk], [1, mixHex(MOUTH.dk, MOUTH.lip, 0.35)]]);
  if (kind === 'sad' || kind === 'sleep') {
    const s = kind === 'sleep' ? 0.6 : 1;
    P.stroke(cr([[X(-2.4 * s), y + 0.9 * s], [X(0), y - 0.5 * s], [X(2.4 * s), y + 0.9 * s]], false, 5), MOUTH.dk, 0.62);
  } else if (kind === 'wobble') {
    P.stroke(cr([[X(-2.8), y + 0.8], [X(-1.4), y - 0.3], [X(0), y + 0.5], [X(1.4), y - 0.3], [X(2.8), y + 0.8]], false, 4), MOUTH.dk, 0.62);
  } else if (kind === 'wail') {
    const pts = cr([[X(-2.6), y + 1.6], [X(-1.4), y - 0.6], [X(1.4), y - 0.6], [X(2.6), y + 1.6], [X(0), y + 2.4]], true, 4);
    P.detail(poly(pts), dark, { clip });
    P.detail(ell(x, y + 1.8, 1.4 * sq, 0.6), MOUTH.tongue, { clip: [clip, poly(pts)] });
  } else if (kind === 'o' || kind === 'oh' || kind === 'sigh') {
    const r = kind === 'oh' ? 1.5 : kind === 'sigh' ? 0.9 : 1.1;
    P.detail(ell(x, y + 0.4, r * sq, r * 1.2), dark, { clip });
    P.detail(ell(x, y + 0.4 + r * 0.5, r * 0.6 * sq, r * 0.4), rgba(MOUTH.tongue, 0.8), { clip: [clip, ell(x, y + 0.4, r * sq, r * 1.2)] });
  } else if (kind === 'pout') {
    P.stroke(cr([[X(-1.6), y + 0.3], [X(0), y - 0.2], [X(1.6), y + 0.3]], false, 4), MOUTH.dk, 0.7);
    P.detail(ell(x, y + 0.9, 1.4 * sq, 0.5), rgba(MOUTH.lip, 0.5), { clip, blur: 0.3 });
  } else if (kind === 'effort') {
    P.detail(poly(cr([[X(-2.2), y - 0.6], [X(2.2), y - 0.6], [X(1.7), y + 1.2], [X(-1.7), y + 1.2]], true, 3)), dark, { clip });
    P.detail(poly([[X(-1.8), y - 0.5], [X(1.8), y - 0.5], [X(1.7), y + 0.1], [X(-1.7), y + 0.1]]), '#fffaf2', { clip });
  } else if (kind === 'nip') {
    // (a little nip: the mouth open small, two tiny round front teeth showing)
    const m0 = ell(x, y + 0.5, 1.7 * sq, 1.25);
    P.detail(m0, dark, { clip });
    P.detail(ell(x, y + 1.2, 0.95 * sq, 0.45), rgba(MOUTH.tongue, 0.85), { clip: [clip, m0] });
    for (const d of [-0.5, 0.5]) P.detail(ell(X(d), y - 0.35, 0.42 * sq, 0.5), '#fffaf2', { clip: [clip, m0] });
  } else if (kind === 'smile') {
    P.detail(poly(ribbon(cr([[X(-2.4), y - 0.6], [X(0), y + 1.2], [X(2.4), y - 0.6]], false, 5), swell(0.9, 0.2), { n: 1 })), dark, { clip });
  }
}

// ---------- The face piece: skull, muzzle, cheeks, fur, mask, blaze, brows, nose, mouth (no eyes) ----------
export function facePiece(name = 'calm', f = 0) {
  const ex = EXPR[name] ?? EXPR.calm;
  const q = qf(f, 6);
  const ms = MS();
  const { FUR, CREAM, MASK: MK } = T;
  return piece(`lr:face:${ms}:${name}:${q}`, [-25, -23, 28, 23], (P) => {
    const skull = SKULL();
    const muz = MUZZLE(q);
    const tufts = cheekTufts(q);
    const fill = lin(0, -19, 0, 18, [[0, FUR.lt], [0.5, FUR.base], [1, FUR.sh1]]);
    // the silhouette: every piece outlined, the outlines all under the fills (only the outer edge shows)
    for (const t of tufts) P.add(t, fill);
    P.add(skull, fill);
    P.add(muz, lin(0, 0, 0, 12, [[0, CREAM.lt], [1, CREAM.base]]));
    const all = [skull, muz, ...tufts];
    const head = new Path2D();
    for (const p of all) head.addPath(p);
    // light from the upper right: the crown and the front lit, a deep shade round the back and under the jaw
    P.glow(skull, lerp(9, 2, q), -11, 17, FUR.hi, 0.85);
    P.band(head, [[-17.6, -9], [-19.6, 0], [-18, 8], [-12, 14.6], [-4, 17.4]], swell(5.4, 0.4), rgba(FUR.sh2, lerp(0.5, 0.36, q)), { blur: 1.8 });
    if (q > 0) P.band(head, [[17.6, -9], [19.6, 0], [18, 8], [12, 14.6]], swell(5, 0.4), rgba(FUR.sh2, 0.36 * q), { blur: 1.8 });
    // (the soft cocoa stripe down its back starts at the crown, behind the blaze)
    const cb = proj(0, -14, q).x;
    P.band(skull, cr([[cb - 10, -16.6], [cb - 15.5, -13], [-19.5, -6.4]], false, 5), swell(4.6, 0.6), rgba(FUR.deep, lerp(0.35, 0, q)), { blur: 1.4 });
    // the cream face: round the muzzle, under the eyes and down the cheeks
    const mz = muzzleOf(q);
    const fc = proj(0, 4, q).x;
    P.detail(ell(lerp(fc + 2.6, 0, q), 7.6, lerp(14, 15, q), 9.6), rgba(CREAM.base, 0.95), { clip: head, blur: 2.2 });
    P.detail(ell(mz.x, mz.y + 0.6, mz.rx * 0.9, mz.ry * 0.9), rgba(CREAM.hi, 0.9), { clip: head, blur: 1.2 });
    // the lit rim along the brow and the front of the head
    P.band(skull, cr([[lerp(10, -8, q), -17.6], [lerp(16.4, 6, q), -12.4], [lerp(19.2, 14, q), -4]], false, 5), swell(1.3, 0.1), rgba(FUR.hi, 0.9), { blur: 0.5 });
    // the blush, low on each cheek (under the patches, so it never muddies them)
    const bn = eyeAt('N', q);
    const bf = eyeAt('F', q);
    P.detail(ell(bn.x + lerp(5.6, 0.6, q), lerp(11.6, 11, q), 2.8, 1.6), rgba(T.BLUSH, 0.42 * ex.blush), { clip: head, blur: 1.3 });
    if (q > 0.3) P.detail(ell(bf.x - 0.6, 11, 2.8 * q, 1.6), rgba(T.BLUSH, 0.42 * ex.blush * q), { clip: head, blur: 1.3 });
    // the mask: a cocoa patch round each eye (the far one squeezed round the curve), soft at its edge
    for (const which of ['F', 'N']) {
      const e = eyeAt(which, q);
      const pts = maskPts(ms, e.o, 7.4 * e.k, 7.8 * e.k).map(([x, y]) => [e.x + x * e.sq, e.y + y]);
      const patch = poly(pts);
      P.detail(patch, rgba(MK.lt, 0.6), { clip: head, blur: 0.9 });
      P.detail(patch, rad(e.x, e.y + 1, 12 * e.k, [[0, MK.deep], [0.5, MK.base], [0.85, MK.base], [1, mixHex(MK.base, MK.lt, 0.6)]]), { clip: head, blur: 0.3 });
      // (a soft lit edge along its top, where the fur turns to the light)
      P.band(patch, pts.filter(([, y]) => y < e.y - 4).sort((a0, b0) => a0[0] - b0[0]), swell(1.4, 0.1), rgba(MK.rim, 0.5), { blur: 0.5, clip: [head, patch] });
      // (lit along its top from the upper right, deepest close round the eye)
      P.detail(ell(e.x, e.y + 0.6, 7.6 * e.k * e.sq, 8 * e.k), rgba(MK.deep, 0.55), { clip: [head, patch], blur: 1.2 });
    }
    // the blaze: a white stripe from the crown down between the eyes to the bridge of the nose
    const bl = [-18, -12, -6, -1.6, 2.4].map((y) => [proj(0, y, q, y > 0 ? 2 : 0).x, y]);
    bl.push([lerp(mz.x + 1.6, 0, q), lerp(1.2, 3.2, q)]);
    const bw = (u) => 1.1 + 2.4 * u ** 0.8 * (1 - 0.25 * u);
    P.detail(poly(ribbon(cr(bl, false, 5), bw, { n: 1 })), rgba(CREAM.lt, 0.9), { clip: head, blur: 0.9 });
    P.detail(poly(ribbon(cr(bl, false, 5), (u) => bw(u) * 0.55, { n: 1 })), rgba(T.BLAZE, 0.9), { clip: head, blur: 0.5 });
    // fur: a few soft clumps in the cheek fluff and on the crown (no lines inside the silhouette)
    for (const [x, y, a] of [[-7, 13.6, 0.5], [-12.4, 10.6, 0.9], [-15.6, 5.6, 1.3], [-4, 15.6, 0.3]]) {
      const xx = lerp(x, x * 0.9 - 1, q);
      P.band(head, cr([[xx - 2.2 * Math.cos(a), y - 2.2 * Math.sin(a) - 1], [xx, y], [xx + 2.2 * Math.cos(a), y + 2.2 * Math.sin(a) + 0.6]], false, 4), swell(1.2, 0.1), rgba(FUR.lt, 0.55), { blur: 0.4 });
    }
    // the brows on the mask
    for (const which of ['F', 'N']) brow(P, head, eyeAt(which, q), ex.brow?.[0] ?? -0.4, ex.brow?.[1] ?? 0);
    // the nose: a soft rounded triangle at the muzzle's tip, a glint on it; the line down to the mouth
    const nx = lerp(mz.x + mz.rx * 0.56, 0, q);
    const ny = lerp(mz.y - mz.ry * 0.34, mz.y - mz.ry * 0.45, q);
    const nr = 1.75;
    const nose = poly(cr([[nx - nr * 1.1, ny - nr * 0.5], [nx, ny - nr * 0.85], [nx + nr * 1.1, ny - nr * 0.5], [nx + nr * 0.4, ny + nr * 0.65], [nx - nr * 0.4, ny + nr * 0.65]], true, 4));
    P.detail(nose, lin(nx, ny - nr, nx, ny + nr, [[0, T.NOSE.base], [1, T.NOSE.dk]]), { clip: head });
    P.detail(ell(nx + 0.3, ny - nr * 0.35, 0.75, 0.42), rgba(T.NOSE.hi, 0.9), { clip: head });
    const my = lerp(ny + 3.6, ny + 4.2, q);
    const mx = lerp(nx - 1.4, 0, q);
    P.stroke([[nx - 0.2, ny + nr * 0.62], [lerp(nx - 0.2, mx, 0.6), my - 1]], rgba(T.MOUTH.dk, 0.5), 0.42);
    mouth(P, head, ex.mouth, mx, my, lerp(0.8, 1, q));
    // a tear on the near cheek, weeping
    if (ex.tears) {
      const tx = bn.x - bn.o * 4.2;
      const ty = bn.y + 8.6;
      const drop = poly(cr([[tx, ty - 2.6], [tx + 1.3, ty + 0.2], [tx + 0.9, ty + 1.6], [tx, ty + 2], [tx - 0.9, ty + 1.6], [tx - 1.3, ty + 0.2]], true, 4));
      P.detail(drop, lin(tx, ty - 2.6, tx, ty + 2, [[0, T.TEAR.lt], [1, T.TEAR.base]]), { stroke: rgba(T.TEAR.sh, 0.9), slw: 0.4 });
      P.detail(ell(tx - 0.35, ty + 0.4, 0.4, 0.6), '#ffffff');
    }
  }, { out: T.out, lw: LWD });
}

// Where an eye stands in the head's frame, in px (base.js: its tears fly from there).
export function eyeSpot(which, f = 0) {
  const e = eyeAt(which, clamp(f, 0, 1));
  return [e.x * FK, e.y * FK];
}

// ---------- An eye piece: one eye, open (its lid `lid` further down) or shut ----------
export function eyePiece(which, name = 'calm', lidQ = 0, f = 0) {
  const st = ES();
  const ex = EXPR[name] ?? EXPR.calm;
  const q = qf(f, 6);
  const L = Math.round(clamp(lidQ, 0, 1) * 6) / 6;
  return piece(`lr:eye:${st}:${MS()}:${which}:${name}:${L}:${q}`, [-12, -13, 26, 12], (P) => {
    const e = eyeAt(which, q);
    if (ex.closed) shutEye(P, e.x, e.y, e.sq, e.k, e.o, ex.closed);
    else {
      const sp = ex.eye ?? {};
      const look = sp.look ?? [0.15, 0.06];
      // (both look the same way on screen; facing us they look straight out)
      openEye(P, st, e.x, e.y, e.sq, e.k, e.o, { ...sp, look: [look[0] * (1 - q), look[1]], lid: (sp.lid ?? 0) + L * (0.95 - (sp.lid ?? 0)) });
    }
  }, { out: T.out, lw: LWD });
}

// ---------- The ears: small and round, half buried in the fur ----------
// In its own frame: its root at the origin, standing up (-y). far: the one behind the head (shaded).
export function earPiece(far) {
  const { FUR, MASK: MK } = T;
  return piece(`lr:ear:${far ? 'F' : 'N'}`, [-7, -10, 7, 3], (P) => {
    const ear = poly(cr([[-3.8, 1], [-4.5, -2.6], [-3, -5.9], [0, -6.9], [3, -5.8], [4.3, -2.5], [3.6, 1]], true, 5));
    P.add(ear, lin(0, -8, 0, 2, [[0, far ? FUR.sh1 : FUR.lt], [1, far ? FUR.sh2 : FUR.base]]));
    // the inside: cocoa-pink, a soft fur rim
    const inner = poly(cr([[-2.2, 0.6], [-2.7, -2.3], [-1.6, -4.6], [0.3, -5.1], [2.1, -4.2], [2.6, -1.9], [2.1, 0.6]], true, 4));
    P.detail(inner, lin(0, -6, 0, 1, [[0, mixHex(MK.lt, '#e8a89a', 0.5)], [1, MK.base]]), { clip: ear });
    P.detail(inner, rgba(far ? MK.deep : '#f4c0b0', 0.35), { clip: ear, blur: 0.8 });
    P.band(ear, cr([[-3.7, -2.7], [-2.1, -5.8], [0.8, -6.6], [3.1, -5.1]], false, 4), swell(1, 0.1), rgba(FUR.hi, far ? 0.3 : 0.85), { blur: 0.4 });
  }, { out: T.out, lw: LWD });
}
// where each ear sits on the skull (its root) and how it leans, turned with the face
export function earAt(far, f = 0) {
  const q = qf(f, 6);
  if (far) return { x: lerp(7.6, 12.2, q), y: lerp(-15.4, -13.6, q), a: lerp(0.3, 0.55, q) };
  return { x: lerp(-10.8, -12.2, q), y: lerp(-13.8, -13.6, q), a: lerp(-0.5, -0.55, q) };
}

// ---------- Drawing (the rig calls these in its head frame, in game px) ----------
export function drawFace(ctx, mode, flash = 0, name = 'calm', f = 0, lid = 0) {
  ctx.save();
  ctx.scale(FK, FK);
  drawPiece(ctx, facePiece(name, f), mode, flash);
  if (mode !== 'line') for (const which of ['F', 'N']) drawPiece(ctx, eyePiece(which, name, lid, f), 'fill', flash);
  ctx.restore();
}
export function drawEar(ctx, mode, far, flash = 0, f = 0, swing = 0) {
  const e = earAt(far, f);
  ctx.save();
  ctx.scale(FK, FK);
  ctx.translate(e.x, e.y);
  ctx.rotate(e.a + swing);
  drawPiece(ctx, earPiece(far), mode, flash);
  ctx.restore();
}
