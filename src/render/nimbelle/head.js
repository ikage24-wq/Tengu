// Nimbelle's head (2026-12-11, the Sky Garden's field boss, made from scratch): the bottle's own rain cloud, a young
// woman made of cloud, stuck under the glass since the bottle tipped over, and sulking about it. Painted with the
// bosses' fine painting kit (render/bossart/kit.js, render/bossart/hair.js) in her own design units (her face about
// 40 wide, its middle at the origin, y down), one light from the upper right. The look bar is Lady Chanterelle's
// finish; nothing here is another character's.
//   face   young and soft, deep warm brown skin (the player's pick) with a rose blush; sulky but lovely: her near cheek puffed
//          out in a pout (the head's own outline swells there, not a drawn-on bump)
//   eyes   heavy-lidded, rain grey with a blue-violet depth, long drooping lashes: the player's pick of three
//          samples, 2026-12-12, "eye b": overcast, a long almond under a flat bored lid, rain running down the iris
//   brows  slim and soft in her hair's shade, set a little sulky
//   mouth  small, a pout
//   hair   a big cloud of curls, pale grey shaded in silver-blue, a few raindrops beaded in it: the player's pick of
//          four samples, 2026-12-12, "hair c": two little clouds, puff bunches high on her head over a curly bob
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, lerp, TAU } from '../bossart/kit.js';
import { blinker, closeLids, faceSwitch } from '../bossart/face.js';

// (her head is drawn at G of the base's units to one of hers; her lines' width in her own units)
export const G = 0.56;
const BIGK = 1.3;
const LWD = 2 / (1.3 * G) / BIGK;

// Her skin: deep warm brown (the player, 2026-12-12: "can we try making her dark skinned? test", then B of four
// samples, "b"; A cloud pale, C storm-cloud brown, D golden brown retired), with its own shade ramp (warm, hue-shifted
// shadows), blush, lips and outline, and the body's tones (index.js reads `body`). The switch stays (SKIN_STYLES, SKIN)
// so the studio's tools can show her skin; one style is left in it.
export const SKIN_STYLES = {
  B: {
    label: 'B  deep warm brown',
    // (its skin's lights softer: a bright rim or shine on a deep tone reads as plastic gloss)
    gloss: 0.4,
    out: '#4e2c2c',
    // (her lid wash: the rain cloud's lilac deepened to a plum, which reads on her lids; a pale lilac went ashy grey)
    lid: '#7a4690',
    SK: { hi: '#b88468', base: '#8c5a42', sh1: '#7a4a38', sh2: '#663a30', deep: '#4a2824', blush: '#d4606e', lip: '#b05664', lipDk: '#5a2030', mouth: '#36101c', tongue: '#e27a90' },
    body: { lt: '#a36f55', base: '#8c5a42', sh: '#754636', deep: '#5c3428', ink: '#4e2c2c' },
  },
};
export const SKIN = { style: 'B' };
export const skinOf = () => SKIN_STYLES[SKIN.style] ?? SKIN_STYLES.B;

export const T = {
  get out() {
    return skinOf().out;
  },
  get SK() {
    return skinOf().SK;
  },
  // (pale grey hair, silver-blue in the shade, turning a cool lavender-blue in the deeper shade (light hair needs
  // hue-shifted shadows, never just a darker tint: the head check); outlined in its own deep slate)
  HR: { hi: '#ffffff', lt: '#f6f8fc', base: '#e2e6ee', sh1: '#bcc6da', sh2: '#8f92c4', deep: '#676aa0', rim: '#ffffff', out: '#717ca4' },
  // (the hair behind her head a touch deeper, in her own shadow, so her front curls read off it: the part check's
  // head-seen rule, 2026-12-12)
  HR_BACK: { hi: '#f2f4fa', lt: '#e6eaf2', base: '#d2d7e4', sh1: '#acb6ce', sh2: '#8286ba', deep: '#5c5f96', rim: '#f6f8fc', out: '#717ca4' },
  // (stormy, her hair goes a heavy slate rain-cloud, still hue-shifted toward violet in the shade)
  HR_STORM: { hi: '#dcdcec', lt: '#bdbcd6', base: '#9c9abe', sh1: '#7d7aa6', sh2: '#615c8e', deep: '#4a4474', rim: '#e8e8f4', out: '#4c4a78' },
  // (and the storm hair behind her head a shade deeper again, the underside of a rain cloud, so her front curls stand
  // off it instead of melting into one slate mass)
  HR_STORM_BACK: { hi: '#b4b2cc', lt: '#9896b8', base: '#7b78a2', sh1: '#625e8c', sh2: '#4c4776', deep: '#3a345e', rim: '#d4d4e6', out: '#403c68' },
  LASH: '#363460',
  // (her lid wash: her skin's own, head.js SKIN_STYLES)
  get LID() {
    return skinOf().lid ?? '#9c96d4';
  },
  // (raindrops: clear, a sky-blue edge so they never vanish on her pale hair)
  DROP: { edge: '#6f9ad6', lt: '#e4f2ff', mid: '#b8d8f8', deep: '#5c84c8' },
};

// ---------- Her face shape ----------
// (`puff`: her near cheek blown out in a pout, 0..1: the outline swells low on that side)
const headPts = (puff = 0) => {
  const upR = [[0, -24], [11.2, -22.6], [17.4, -17], [19.8, -8], [20, 1.5]];
  const lowR = [[20, 8.2], [19, 14.2], [16.2, 19.4], [11, 23], [5.4, 24.8], [1.6, 25.2]];
  const bump = [1.6, 4.6, 4.4, 2, 0.5, 0];
  const lowRp = lowR.map(([x, y], i) => [x + puff * bump[i], y + puff * bump[i] * 0.15]);
  const lowL = lowR.map(([x, y]) => [-x, y]).reverse();
  const upL = upR.slice(1).map(([x, y]) => [-x, y]).reverse();
  return cr([...upR, ...lowRp, [0, 25.2], ...lowL, ...upL], true, 3);
};
const HEADS = new Map();
export const HEAD = (puff = 0) => {
  const k = Math.round(puff * 8) / 8;
  if (!HEADS.has(k)) HEADS.set(k, headPts(k));
  return poly(HEADS.get(k));
};

// ---------- Eyes (the player's pick, 2026-12-12: B of three samples, "eye b"; A drizzle and C puddle retired) ----------
// Overcast: a long almond under a flat, bored lid, rain running down the iris like rain down a window, a soft little
// cloud of light for a glint, long lashes sweeping out sideways and drooping at their tips, fine drizzle lashes below.
// The switch stays (EYE_STYLES, EYE) so the studio's tools can show her eyes; one style is left in it.
const IRIS = {
  dusk: { dk: '#3e2f78', mid: '#6762a8', base: '#9aa2c0', lt: '#e2e4f4', pupil: '#251f4c', ring: '#40357a' },
};
export const EYE_STYLES = {
  B: { label: 'B  overcast: a long almond, a flat bored lid, rain down the iris', iris: IRIS.dusk, ir: 5.3, lidK: 1.08 },
};
export const EYE = { style: 'B' };
const ES = () => EYE_STYLES[EYE.style] ?? EYE_STYLES.B;
const EYE_Y = 6.4;
const EYES = [[-9.2, -1], [9.2, 1]];

function eyeShape(x, y, o, sp) {
  const E = eyeShape0(x, y, o, sp);
  // (a lid lowered past the lower lid lies along it: a shut eye, never a fold)
  const botR = E.bot.slice().reverse();
  E.top = E.top.map(([px, py], i) => [px, Math.min(py, botR[i][1] - 0.04)]);
  return E;
}
function eyeShape0(x, y, o, sp) {
  const st = ES();
  const w = 13.6;
  const h = 11.2 * (sp.wide ?? 1);
  const X = (k) => x + o * w * k;
  const L = (sp.lid ?? 0) * (st.lidK ?? 1) * h;
  const b = (sp.bot ?? 0) * h;
  // (a long almond, its lid flat: the lid's arc low and long)
  const I = [X(-0.5), y + h * 0.06];
  const O = [X(0.55), y - h * 0.02];
  const top = [I, [X(-0.3), y - h * 0.36 + L * 0.85], [X(0.06), y - h * 0.42 + L], [X(0.38), y - h * 0.36 + L * 0.85], O];
  const bot = [O, [X(0.36), y + h * 0.34 - b], [X(0), y + h * 0.4 - b], [X(-0.34), y + h * 0.32 - b], I];
  // (closing in a blink or on the way to a shut face: both lids eased onto the shut eye's soft curve, the face kit's way)
  const cl = closeLids(top, bot, sp.close ?? 0, h, 0.12);
  return { w, h, inner: I, outer: O, top: cl.top, bot: cl.bot };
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
// one long soft lash from a point on the lash line: out, then (rise below 0) drooping, thinning to a clean point
const lash = (P, p0, o, len, rise, w0, droop = 0) => {
  const line = cr([p0, [p0[0] + o * len * 0.45, p0[1] - rise * 0.6], [p0[0] + o * len * 0.85, p0[1] - rise * 0.75 + droop * 0.5], [p0[0] + o * len, p0[1] - rise * 0.6 + droop]], false, 4);
  P.detail(poly(ribbon(line, (u) => w0 * (1 - u) ** 1.2 + 0.04, { n: 1, caps: false })), T.LASH);
};
// a raindrop: a clear teardrop, its point up (or `ang` turned), a sky-blue edge, the light through it bright at its
// foot, a glint high on its lit side, a soft shadow under it
function drop(P, x, y, r, ang = 0, o = {}) {
  const D = T.DROP;
  // (a bead of water caught in her hair is round, a little flattened where it sits; only a drop hanging off something
  // is a teardrop, its point up: a teardrop on a head reads as a sweat drop)
  const base = o.round ? [[0, -0.9], [0.66, -0.68], [0.96, -0.06], [0.84, 0.5], [0.42, 0.86], [0, 0.94], [-0.42, 0.86], [-0.84, 0.5], [-0.96, -0.06], [-0.66, -0.68]] : [[0, -1.6], [0.36, -0.94], [0.8, -0.12], [0.86, 0.42], [0.54, 0.86], [0, 1], [-0.54, 0.86], [-0.86, 0.42], [-0.8, -0.12], [-0.36, -0.94]];
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const at = ([px, py]) => [x + (px * c - py * s) * r, y + (px * s + py * c) * r];
  const path = poly(cr(base.map(at), true, 4));
  if (o.shadow !== false) P.detail(ell(x - 0.3 * r, y + r * 0.95, r * 0.9, r * 0.36), rgba(o.shade ?? T.HR.deep, 0.3), { clip: o.clip, blur: 0.5 * r });
  P.detail(path, lin(x, y - r * (o.round ? 0.9 : 1.6), x, y + r, [[0, rgba(D.mid, 0.6)], [0.55, rgba(D.lt, 0.72)], [1, rgba('#ffffff', 0.95)]]), { stroke: rgba(D.edge, 0.85), slw: Math.min(0.5, 0.22 * r + 0.12) });
  // the sky bent through it: a deeper crescent high on its shade side, the light gathered at its foot
  P.detail(ell(x - 0.22 * r, y - 0.1 * r, 0.5 * r, 0.7 * r, -0.3), rgba(D.deep, 0.35), { clip: path, blur: 0.25 * r });
  P.detail(ell(x + 0.05 * r, y + 0.62 * r, 0.5 * r, 0.24 * r), rgba('#ffffff', 0.85), { clip: path, blur: 0.12 * r });
  P.detail(ell(...at([0.34, -0.3]), 0.2 * r, (o.round ? 0.24 : 0.3) * r, ang + 0.6), '#ffffff', { clip: path });
  if (o.round) P.detail(ell(...at([-0.42, 0.32]), 0.1 * r, 0.1 * r), rgba('#ffffff', 0.7), { clip: path });
  return path;
}

function openEye(P, clip, x, y, o, sp) {
  const E = eyeShape(x, y, o, sp);
  const st = ES();
  const EY = st.iris;
  const { SK } = T;
  const top = cr(E.top, false, 6);
  const bot = cr(E.bot, false, 6);
  const white = poly([...top, ...bot.slice(1)]);
  // her lid wash: a soft rain-cloud lilac, deepest toward the outer corner
  P.detail(poly(ribbon(top.map(([px, py]) => [px, py - 2.2]), (u) => 2 + 2.2 * u ** 1.1, { n: 1 })), lin(E.inner[0], 0, E.outer[0], 0, [[0, rgba(T.LID, 0.14)], [0.6, rgba(T.LID, 0.36)], [1, rgba(T.LID, 0.5)]]), { clip, blur: 1.1 });
  P.detail(white, lin(x, y - E.h * 0.5, x, y + E.h * 0.5, [[0, '#dfe0f0'], [0.42, '#ffffff'], [1, '#f4f6fd']]), { clip });
  // the iris (it sits a touch low, under her heavy lid)
  const look = sp.look ?? [0, 0];
  const ir = st.ir * (sp.ik ?? 1);
  const ix = x + look[0] * E.w * 0.5 + o * 0.2;
  const iy = y + look[1] * E.h * 0.5 + E.h * 0.08;
  const ry = ir * 1.1;
  const iris = ell(ix, iy, ir, ry);
  const W = [white];
  const WI = [white, iris];
  P.detail(iris, rad(ix, iy - ry * 0.6, ir * 1.5, [[0, EY.dk], [0.36, EY.mid], [0.72, EY.base], [1, EY.lt]]), { clip: W });
  P.detail(ell(ix, iy + ry * 0.48, ir * 0.8, ry * 0.4), rgba(EY.lt, 0.6), { clip: WI, blur: 0.55 });
  // rain running down the iris like rain down a window: fine slanting streaks, light and dark in turn, the low half
  for (let k = 0; k < 9; k++) {
    const sx = ix - ir * 0.8 + (k / 8) * ir * 1.6;
    const y0 = iy - ry * 0.1 + (k % 3) * 0.6;
    P.stroke([[sx, y0], [sx - o * 0.3, y0 + ry * 0.45], [sx - o * 0.5, y0 + ry * 0.9]], k % 2 ? rgba(EY.dk, 0.26) : rgba(EY.lt, 0.42), 0.24, { clip: WI });
  }
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: EY.ring, slw: 0.65 });
  // the pupil
  P.detail(ell(ix, iy + 0.3, ir * 0.38, ry * 0.44), rad(ix, iy + 0.1, ry * 0.5, [[0, EY.pupil], [0.72, EY.pupil], [1, EY.dk]]), { clip: W });
  // her glints, high on the lit side
  const gx = ix + o * ir * 0.32;
  const gy = iy - ry * 0.36;
  // a soft little cloud of light, and a small round one low on the other side
  for (const [dx, dy, r] of [[-0.2, 0.06, 0.2], [0.04, -0.06, 0.25], [0.28, 0.06, 0.18]]) P.detail(ell(gx + o * dx * ir, gy + dy * ir, r * ir, r * ir * 0.9), rgba('#ffffff', 0.95), { clip: W, blur: 0.12 });
  P.detail(ell(ix - o * ir * 0.4, iy + ry * 0.42, ir * 0.1, ir * 0.1), rgba('#ffffff', 0.85), { clip: W });
  // the shade her heavy lid and lashes cast across the top of the eye
  P.detail(poly(ribbon(top, () => E.h * 0.32, { n: 1 })), rgba(EY.dk, 0.42), { clip: W, blur: 0.6 });
  // ---- the lash line, swelling toward the outer corner; it runs on past the corner the way her lashes go ----
  const N = top.length;
  const th = (u) => 0.5 + 1.05 * u + 0.3 * Math.sin(Math.PI * u);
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
  const tail = [[[1.3, -0.1], 0.6], [[2.4, 0.1], 0.3], [[3, 0.6], 0.04]];
  for (const [[dx, dy], k] of tail) {
    lashMid.push([e0[0] + o * dx, e0[1] + dy]);
    lashW.push(tE * k);
  }
  P.detail(bandOf(lashMid, lashW), lin(E.inner[0], 0, E.outer[0], 0, [[0, mixHex(T.LASH, SK.deep, 0.45)], [0.35, T.LASH], [1, T.LASH]]));
  const from = (u, k = 0.7) => {
    const i = Math.round(u * (N - 1));
    const n = normalAt(top, i, o);
    return [top[i][0] + n[0] * lashW[i] * k, top[i][1] + n[1] * lashW[i] * k];
  };
  // three long lashes sweeping out sideways, their tips dropping
  for (const [u, len, rise, w0, dr] of [[0.66, 2.8, 1.4, 0.46, 0.8], [0.82, 3.6, 1, 0.54, 1.5], [0.96, 4, 0.2, 0.56, 2]]) lash(P, from(u), o, len, rise, w0, dr);
  // the lash line's soft sheen
  const s0 = Math.round(N * 0.35);
  P.detail(poly(ribbon(lashMid.slice(s0, N - 1).map(([px, py], i) => {
    const n = normalAt(top, s0 + i, o);
    return [px + n[0] * lashW[s0 + i] * 0.28, py + n[1] * lashW[s0 + i] * 0.28];
  }), swell(0.2, 0.01), { n: 1 })), rgba('#a4a2dc', 0.45), { blur: 0.15 });
  // the lid crease, low and soft; the lower lid, its waterline, the inner corner; lashes below
  P.stroke(cr(E.top.slice(1, 5).map(([px, py]) => [px, py - 2.1]), false, 4), rgba(SK.deep, 0.5), 0.34);
  P.stroke(cr(E.bot.slice(0, 4), false, 4), rgba(SK.deep, 0.55), 0.38);
  P.detail(poly(ribbon(cr(E.bot.slice(1, 4), false, 4).map(([px, py]) => [px, py - 0.3]), swell(0.3, 0.02), { n: 1 })), rgba('#ffffff', 0.34));
  P.detail(ell(E.inner[0] + o * 0.6, E.inner[1] - 0.1, 0.85, 0.55), rgba(mixHex(SK.blush, '#ffffff', 0.35), 0.7));
  // (her lower lashes: fine straight drizzle lines)
  for (const [u, len] of [[0.12, 1.5], [0.26, 1.7], [0.4, 1.5]]) {
    const p0 = bot[Math.round(u * (bot.length - 1))];
    const line = [p0, [p0[0] + o * 0.15, p0[1] + len * 0.5], [p0[0] + o * 0.25, p0[1] + len]];
    P.detail(poly(ribbon(line, (v) => 0.36 * (1 - v) + 0.03, { n: 3, caps: false })), rgba(T.LASH, 0.7));
  }
}
// Shut eyes: down (a blink: the lid's line curved down, a lash drooping off its end), sigh (a long low arc, lashes
// hanging from it), happy (an upturned arc), hurt > <, dizzy.
function closedEye(P, x, y, o, kind, grow = 1) {
  const w = 12.6;
  const L = T.LASH;
  const P0 = P;
  if (grow !== 1) P = { stroke: (pts, c, lw) => P0.stroke(pts.map(([px, py]) => [px, y + (py - y) * grow]), c, lw) };
  if (kind === 'happy') {
    P.stroke(cr([[x - o * w * 0.5, y + 1.8], [x, y - 1.6], [x + o * w * 0.52, y + 1.6]], false, 5), L, 1.25);
  } else if (kind === 'sigh') {
    P.stroke(cr([[x - o * w * 0.5, y + 0.8], [x, y + 2.8], [x + o * w * 0.56, y + 1.6]], false, 5), L, 1.25);
    for (const u of [0.5, 0.74, 0.95]) P.stroke([[x + o * w * (u - 0.5), y + 2.1 + Math.sin(u * Math.PI) * 0.8], [x + o * w * (u - 0.42), y + 4 + Math.sin(u * Math.PI) * 0.8]], L, 0.45);
  } else if (kind === 'hurt') {
    P.stroke([[x + o * w * 0.45, y - 2.2], [x - o * w * 0.3, y + 0.4], [x + o * w * 0.45, y + 2.8]], L, 1.25);
  } else if (kind === 'dizzy') {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const an = (k / 30) * TAU * 1.8;
      const r = 0.6 + (k / 30) * 3.8;
      pts.push([x + Math.cos(an) * r, y + Math.sin(an) * r]);
    }
    P.stroke(pts, L, 0.9);
  } else {
    P.stroke(cr([[x - o * w * 0.5, y + 0.8], [x, y + 2.5], [x + o * w * 0.56, y + 1.6]], false, 5), L, 1.2);
    P.stroke(cr([[x + o * w * 0.52, y + 1.6], [x + o * w * 0.66, y + 2.4], [x + o * w * 0.74, y + 3.4]], false, 3), L, 0.7);
  }
}
// Her brows: slim and soft in her hair's shade, a little sulky at rest (the inner ends drawn down a touch). b raised +
// / drawn down -; pinch: the inner ends down (cross); worry: the inner ends up.
function brows(P, clip, b, pinch = 0, worry = 0) {
  const { HR } = T;
  for (const [x, o] of EYES) {
    // (set just under her curly fringe's edge, so they show and act; her flat lid sits low, so there's room)
    const y0 = EYE_Y - 8.2 - b * 0.9;
    const inner = [x - o * 5, y0 + 0.6 + pinch * 2.4 - worry * 2.2];
    const peak = [x + o * 0.8, y0 - 0.8 + pinch * 0.4 - worry * 0.5];
    const tail = [x + o * 6.2, y0 + 1.4 - pinch * 0.8 + worry * 0.8];
    const line = cr([inner, [x - o * 2.2, y0 - 0.3], peak, [x + o * 3.8, y0 + 0.2], tail], false, 6);
    const shape = poly(ribbon(line, (u) => (u < 0.18 ? lerp(1, 1.25, u / 0.18) : lerp(1.25, 0.24, ((u - 0.18) / 0.82) ** 1.2)), { n: 1 }));
    P.detail(shape, lin(inner[0], inner[1], tail[0], tail[1], [[0, mixHex(HR.sh2, HR.deep, 0.35)], [0.6, HR.sh2], [1, mixHex(HR.sh2, HR.sh1, 0.5)]]), { clip });
  }
}
// Her mouth: small. w half the width, jaw how open, cL/cR each corner up + or down -, dx pushed aside, pout (pushed
// out: a full little lower lip), mew, teeth, tongue.
const MOUTH_Y = 17.8;
function lips(P, clip, M) {
  const { SK } = T;
  const y = MOUTH_Y;
  const { w, jaw = 0, cL = 0, cR = 0, dx = 0 } = M;
  const Lc = [dx - w, y - cL];
  const Rc = [dx + w, y - cR];
  if (M.mew) {
    P.stroke(cr([Lc, [dx - w * 0.5, y + 0.9], [dx, y - 0.1], [dx + w * 0.5, y + 0.9], Rc], false, 5), rgba(SK.lipDk, 0.9), 0.5, { clip });
    P.detail(ell(dx, y + 1.3, w * 0.4, 0.5), rgba(SK.lip, 0.35), { clip, blur: 0.4 });
    return;
  }
  const line = [Lc, [dx - w * 0.45, y + 0.25 - cL * 0.25], [dx, y + 0.1], [dx + w * 0.45, y + 0.25 - cR * 0.25], Rc];
  if (M.pout) {
    // a pout: the lips pushed out and gathered small, the lower lip full and round under a short line, a shine on it
    const lo = poly(cr([[dx - w * 0.9, y + 0.2], [dx - w * 0.5, y + 1.6], [dx, y + 2], [dx + w * 0.55, y + 1.6], [dx + w * 0.95, y + 0.3], [dx, y + 0.5]], true, 4));
    P.detail(lo, lin(0, y, 0, y + 2, [[0, rgba(SK.lip, 0.9)], [1, rgba(SK.lip, 0.55)]]), { clip, blur: 0.12 });
    P.detail(ell(dx + w * 0.2, y + 1.1, w * 0.28, 0.3), rgba('#ffffff', 0.6), { clip, blur: 0.12 });
    P.detail(poly(cr([[dx - w * 0.8, y + 0.1], [dx - w * 0.3, y - 0.6], [dx, y - 0.3], [dx + w * 0.3, y - 0.6], [dx + w * 0.85, y + 0.2], [dx, y + 0.3]], true, 4)), rgba(SK.lip, 0.55), { clip, blur: 0.12 });
    P.stroke(cr([[dx - w * 0.85, y + 0.25], [dx - w * 0.3, y + 0.05], [dx + w * 0.3, y + 0.05], [dx + w * 0.9, y + 0.3]], false, 4), rgba(SK.lipDk, 0.85), 0.45, { clip });
    P.detail(ell(dx, y + 3, w * 0.7, 0.6), rgba(SK.sh2, 0.4), { clip, blur: 0.4 });
    return;
  }
  if (jaw > 0.015) {
    const bottom = y + jaw * 4.4;
    const mo = poly(cr([...line, [dx + w * 0.86, (y + bottom) * 0.5], [dx + w * 0.42, bottom - 0.1], [dx, bottom], [dx - w * 0.42, bottom - 0.1], [dx - w * 0.86, (y + bottom) * 0.5]], true, 4));
    P.detail(mo, SK.mouth, { clip });
    if ((M.teeth ?? 0) > 0.02) P.detail(poly([[dx - w, y - 1], [dx + w, y - 1], [dx + w, y + 1], [dx - w, y + 1]]), '#ffffff', { clip: [clip, mo], alpha: Math.min(1, M.teeth) });
    if ((M.tongue ?? 0) > 0.02) P.detail(ell(dx, bottom - 0.4, w * 0.52, 1), rgba(SK.tongue, 0.95 * Math.min(1, M.tongue)), { clip: [clip, mo] });
    P.detail(poly(cr([[dx - w * 0.6, bottom + 0.2], [dx, bottom + 1], [dx + w * 0.6, bottom + 0.2]], false, 3).concat([[dx + w * 0.4, bottom + 0.1], [dx - w * 0.4, bottom + 0.1]])), rgba(SK.lip, 0.5), { clip, blur: 0.3 });
  } else {
    P.detail(poly(cr([...line, [dx + w * 0.5, y + 1.1], [dx, y + 1.5], [dx - w * 0.5, y + 1.1]], true, 4)), lin(0, y, 0, y + 1.5, [[0, rgba(SK.lip, 0.75)], [1, rgba(SK.lip, 0.25)]]), { clip, blur: 0.15 });
    P.detail(ell(dx + 0.5, y + 0.9, 0.7, 0.24), rgba('#ffffff', 0.45), { clip, blur: 0.15 });
  }
  P.stroke(cr(line, false, 5), rgba(SK.lipDk, 0.85), 0.45, { clip });
}
const MOUTHS = {
  pout: { w: 1.9, dx: 0.9, pout: true },
  flat: { w: 2.3, cL: -0.15, cR: -0.25, dx: 0.4 },
  sigh: { w: 1.6, jaw: 0.34, dx: 0.3 },
  frown: { w: 2.6, cL: -0.7, cR: -0.7 },
  shy: { w: 2.2, cL: 0.45, cR: 0.6, dx: 0.3 },
  mew: { w: 2.3, mew: true },
  smile: { w: 2.8, jaw: 0.34, cL: 0.7, cR: 0.8, teeth: 0.6 },
  o: { w: 1.5, jaw: 0.5 },
  shout: { w: 3, jaw: 0.95, cL: -1.3, cR: -1.2, teeth: 1, tongue: 1 },
  grit: { w: 2.8, jaw: 0.3, cL: -0.3, cR: -0.3, teeth: 1 },
  wave: { w: 2.4, cL: -0.3, cR: 0.3 },
  'say-m': { w: 2.3 },
  'say-s': { w: 2.1, jaw: 0.3, teeth: 1 },
  'say-a': { w: 2.3, jaw: 0.66 },
  'say-o': { w: 1.5, jaw: 0.52 },
  'say-e': { w: 2.7, jaw: 0.32, teeth: 1 },
};
// Each expression: eye (lid lowered, bot lower lid up, look, wide, ik iris size) or closed; mouth; brow (raised + /
// down -), pinch, worry; blush; puff (her near cheek blown out). Her rest is a sulk.
const EXPR = {
  sulky: { eye: { lid: 0.4, bot: 0.06, look: [-0.26, 0.06] }, mouth: 'pout', brow: -0.15, pinch: 0.35, blush: 0.6, puff: 1 },
  glum: { eye: { lid: 0.46, bot: 0.04, look: [0.06, 0.4] }, mouth: 'flat', brow: 0.1, worry: 0.5, blush: 0.5, puff: 0 },
  // (peeking out from under her umbrella at the sky: her eyes rolled up, still pouting)
  skyward: { eye: { lid: 0.18, bot: 0.06, look: [0.12, -0.55] }, mouth: 'pout', brow: 0.35, pinch: 0.2, blush: 0.6, puff: 0.5 },
  sigh: { closed: 'sigh', mouth: 'sigh', brow: 0.3, worry: 0.7, blush: 0.5, puff: 0 },
  stormy: { eye: { lid: 0.3, bot: 0.12 }, mouth: 'frown', brow: -0.8, pinch: 1, blush: 0.7, puff: 0.5 },
  shout: { eye: { lid: 0.06, wide: 1.06, ik: 0.9 }, mouth: 'shout', brow: -0.8, pinch: 1, blush: 0.75, puff: 0 },
  shy: { eye: { lid: 0.22, bot: 0.14, look: [-0.3, 0.2] }, mouth: 'shy', brow: 0.35, worry: 0.3, blush: 1, puff: 0 },
  content: { closed: 'happy', mouth: 'mew', brow: 0.25, blush: 0.8, puff: 0 },
  surprised: { eye: { lid: 0, wide: 1.1, ik: 0.86 }, mouth: 'o', brow: 1.1, blush: 0.6, puff: 0 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: 0.8, worry: 1, blush: 0.5, puff: 0 },
  dizzy: { closed: 'dizzy', mouth: 'wave', brow: 0.5, worry: 0.6, blush: 0.5, puff: 0 },
  // (her blink's shut eye: drawn with the open face's own mouth and brows, facePiece's blink)
  blink: { closed: 'down', mouth: 'pout', puff: 1 },
};
export const FACES = Object.keys(EXPR).filter((n) => n !== 'blink');

// ---------- Hair: a big cloud of curls ----------
// The player's pick, 2026-12-12: C of four samples, "hair c" (A cumulus, B rain ringlets, D squall retired): two
// little clouds, puff bunches high on her head, over a short curly bob to her jaw; a short curly fringe, one sheet of
// hair whose edge is five little curls; a few raindrops beaded in it. The switch stays (HAIR_STYLES, HAIR) so the
// studio's tools can show her hair; one style is left in it.
// Curls are drawn as puffs (round soft clouds, each with its own curl turning in it), painted back to front, each
// casting a soft shadow on those behind, the ink only on the outer edge.
const FY = [-50, 64];
const hairFillOf = (R, y0 = FY[0], y1 = FY[1]) => (ctx) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, mixHex(R.base, R.lt, 0.5));
  g.addColorStop(0.32, R.base);
  g.addColorStop(0.7, mixHex(R.base, R.sh1, 0.45));
  g.addColorStop(1, mixHex(R.base, R.sh1, 0.8));
  return g;
};
// a puff: [x, y, r, s] (s: which way its curl turns, +1 / -1; ry squash optional as [x, y, r, s, ry, rot])
const puffPath = ([x, y, r, , ry = r * 0.92, rot = 0]) => ell(x, y, r, ry, rot);
const union = (paths) => {
  const u = new Path2D();
  for (const p of paths) u.addPath(p);
  return u;
};
// Paints puffs back to front (the list's order): each one's shadow on those already down, its fill lit from the upper
// right, its shade low on the far side, a curl turning in it (a deep line with a lit ridge beside it), a glint high on
// its lit side. `deep`: a back mass, painted a step darker. Returns their union.
function paintPuffs(P, R, puffs, { deep = 0, done = [] } = {}) {
  const down = [...done];
  for (const p of puffs) {
    const [x, y, r, s = 1] = p;
    const path = puffPath(p);
    if (down.length) P.detail(ell(x - 0.8, y + 1.5, r, (p[4] ?? r * 0.92), p[5] ?? 0), rgba(R.sh2, 0.5), { clip: union(down), blur: 0.9 });
    const lit = mixHex(mixHex(R.base, R.lt, 0.55), R.sh1, deep);
    const mid = mixHex(R.base, R.sh1, deep * 0.9);
    const dk = mixHex(mixHex(R.base, R.sh1, 0.8), R.sh2, deep);
    P.add(path, rad(x + r * 0.34, y - r * 0.42, r * 1.55, [[0, lit], [0.42, mid], [1, dk]]), true, { lc: R.out });
    // its shade, low on the far side, and its deep edge there
    P.detail(ell(x - r * 0.34, y + r * 0.4, r * 0.8, r * 0.56, 0.4), rgba(R.sh1, 0.5), { clip: path, blur: r * 0.22 });
    P.detail(path, 'rgba(0,0,0,0)', { clip: path, stroke: rgba(R.sh2, 0.32), slw: 0.9, blur: 0.4 });
    // its curl, turning in from the edge: a deep line, a lit ridge beside it; each puff's own (how far it turns and
    // where it starts, from a hash of where it sits), and the smallest left plain, so they never read as a pattern
    const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    const sw = [];
    const sl = [];
    const a0 = -2.7 + h * 1.3 + (s < 0 ? 0.5 : 0);
    const turnK = 0.42 + 0.3 * h;
    for (let k = 0; k <= 16 && r > 5.4; k++) {
      const t = k / 16;
      const an = a0 + s * t * TAU * turnK;
      const rr = r * (0.8 - 0.42 * t);
      sw.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.9]);
      sl.push([x + Math.cos(an) * (rr - r * 0.13), y + Math.sin(an) * (rr - r * 0.13) * 0.9]);
    }
    if (sw.length) {
      P.detail(poly(ribbon(sw, swell(Math.min(0.9, r * 0.09), 0.05), { n: 1 })), rgba(R.sh2, 0.42), { clip: path, blur: 0.25 });
      P.detail(poly(ribbon(sl, swell(Math.min(1.1, r * 0.11), 0.05), { n: 1 })), rgba(R.lt, 0.45), { clip: path, blur: 0.3 });
    }
    // a glint high on its lit side
    const g = [];
    for (let k = 0; k <= 6; k++) {
      const an = -1.7 + h * 0.5 + (k / 6) * (0.8 + 0.5 * h);
      g.push([x + Math.cos(an) * r * 0.66, y + Math.sin(an) * r * 0.62]);
    }
    P.detail(poly(ribbon(g, swell(Math.min(1.5, r * 0.15), 0.05), { n: 1 })), rgba(R.hi, 0.6 * (1 - deep)), { clip: path, blur: 0.3 });
    P.detail(poly(ribbon(g.slice(1, 6), swell(Math.min(0.55, r * 0.06), 0.03), { n: 1 })), rgba('#ffffff', 0.85 * (1 - deep)), { clip: path, blur: 0.08 });
    down.push(path);
  }
  return union(down);
}
// the hair over her crown under the curls: from the hairline (`edge`, left to right) up over the top of her head
function crownCap(P, R, edge, top = -34) {
  const e0 = edge[0];
  const e1 = edge[edge.length - 1];
  const crown = [[e1[0] + 3, e1[1] - 4], [24, -15], [20.4, -25.4], [12, top + 3.6], [0, top], [-12, top + 3.6], [-20.4, -25.4], [-24, -15], [e0[0] - 3, e0[1] - 4]];
  const cap = poly(cr([...edge, ...crown], true, 5));
  P.add(cap, lin(0, top, 0, 4, [[0, mixHex(R.base, R.lt, 0.4)], [0.5, R.base], [1, mixHex(R.base, R.sh1, 0.5)]]), true, { lc: R.out });
  P.detail(cap, lin(-25, 0, 25, 0, [[0, rgba(R.sh1, 0.55)], [0.3, rgba(R.sh1, 0)], [0.75, rgba(R.sh1, 0)], [1, rgba(R.sh1, 0.3)]]), { clip: cap });
  return cap;
}
// the shade low in a back mass, where the hair falls behind her neck
const neckShade = (P, R, clip, y = 26) => P.detail(ell(0, y, 18, 12), rad(0, y, 18, [[0, rgba(R.deep, 0.5)], [1, rgba(R.deep, 0)]]), { clip, blur: 1.2 });
// raindrops beaded in her hair: [x, y, r, ang]
const beads = (P, R, list) => {
  for (const [x, y, r, ang = 0] of list) drop(P, x, y, r, ang, { shade: R.deep, round: true });
};
// a fringe as one sheet of curly hair: from her temples up over the crown and down to an edge of little curls (each
// curl a rounded tip, turned out every other way), parted between them; `xs` the partings left to right (the ends at
// her temples), `tips` each curl's lowest point, `flick` each one's turn
function curlSheet(P, R, xs, tips, flick) {
  const top = [[-19.8, -6], [-17.4, -19.6], [-11, -26.8], [0, -29.6], [11, -26.8], [17.4, -19.6], [19.8, -6]];
  const jY = (i) => Math.min(tips[Math.max(0, i - 1)] ?? -20, tips[Math.min(tips.length - 1, i)] ?? -20) - 4.4;
  const edge = [];
  for (let i = xs.length - 2; i >= 0; i--) {
    const x0 = xs[i];
    const x1 = xs[i + 1];
    const f = flick[i];
    const yt = tips[i];
    edge.push([x1, jY(i + 1)], [x1 - (x1 - x0) * 0.16 + f * 0.6, yt - 2.2], [(x0 + x1) / 2 + f, yt], [x0 + (x1 - x0) * 0.2 + f * 0.3, yt - 1.4]);
  }
  edge.push([xs[0], jY(0)]);
  const path = poly(cr([...top, ...edge], true, 3));
  P.add(path, lin(0, -29.6, 0, Math.max(...tips), [[0, mixHex(R.base, R.lt, 0.5)], [0.5, R.base], [1, mixHex(R.base, R.sh1, 0.5)]]), true, { lc: R.out });
  P.detail(path, lin(-20, 0, 20, 0, [[0, rgba(R.sh1, 0.5)], [0.35, rgba(R.sh1, 0)], [0.8, rgba(R.sh1, 0)], [1, rgba(R.sh1, 0.25)]]), { clip: path });
  // its edge over her face, a soft line in its own shadow colour
  P.stroke(cr(edge, false, 2), rgba(R.sh2, 0.8), 0.5, { clip: HEAD() });
  // the partings: deep in the V between two curls, fading up into the sheet, lit on the curl to their right
  for (let i = 1; i < xs.length - 1; i++) {
    const x = xs[i];
    const y = jY(i);
    P.band(path, [[x, y + 0.6], [x - 0.6, y - 5], [x - 1.4, y - 11]], (u) => 1.8 * (1 - u) + 0.1, rgba(R.sh2, 0.5), { blur: 0.6 });
    P.band(path, [[x + 1.4, y - 0.2], [x + 1.4, y - 5], [x + 0.8, y - 10]], (u) => 1.2 * (1 - u) + 0.1, rgba(R.lt, 0.5), { blur: 0.4 });
  }
  // each curl: the hair turning under at its tip, a crease curving round inside it and a lit ridge above the crease
  for (let i = 0; i < xs.length - 1; i++) {
    const xm = (xs[i] + xs[i + 1]) / 2 + flick[i];
    const yt = tips[i];
    const sd = flick[i] >= 0 ? 1 : -1;
    const half = (xs[i + 1] - xs[i]) * 0.3;
    P.stroke(cr([[xm - sd * half, yt - 4.4], [xm - sd * half * 0.2, yt - 1.6], [xm + sd * half * 0.7, yt - 2.4]], false, 4), rgba(R.sh2, 0.5), 0.45, { clip: path });
    P.band(path, [[xm - sd * half * 0.9, yt - 6], [xm - sd * half * 0.1, yt - 3.6], [xm + sd * half * 0.6, yt - 4.2]], swell(0.9, 0.05), rgba(R.lt, 0.55), { blur: 0.3 });
  }
  // the broken ring of shine: a crisp glint across each section
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = lerp(xs[i], xs[i + 1], 0.25);
    const x1 = lerp(xs[i], xs[i + 1], 0.75);
    const yy = (x) => -19 + (x / 22) ** 2 * 6 + x * 0.04;
    const g = [[x0, yy(x0) + 0.3], [(x0 + x1) / 2, yy((x0 + x1) / 2) - 0.3], [x1, yy(x1) + 0.3]];
    P.detail(poly(ribbon(g, swell(1.3, 0.05), { n: 3 })), rgba(R.hi, 0.55), { clip: path, blur: 0.25 });
    P.detail(poly(ribbon(g, swell(0.5, 0.03), { n: 3 })), rgba('#ffffff', 0.85), { clip: path, blur: 0.08 });
  }
  return path;
}

export const HAIR_STYLES = {
  // C: two little clouds: two cloud-puff bunches high on her head, a short curly bob under them to her jaw, a curly
  // fringe; raindrops beaded on the bunches
  C: {
    label: 'C  two little clouds: two puff bunches over a curly bob',
    edge: [[-20.4, 0], [-18.6, -8], [-13.6, -14.6], [-7, -18], [0, -19], [7, -18], [13.6, -14.6], [18.6, -8], [20.4, 0]],
    back(P, R) {
      // the bob behind her head, round and curly, to her jaw
      const u = paintPuffs(P, R, [[0, -34, 11, 1], [-15, -32, 10.4, -1], [15, -32, 10.6, 1], [-25, -20, 10, 1], [25, -20, 10.2, -1], [-27, -6, 9.6, -1], [27, -6, 9.8, 1], [-25, 8, 9.4, 1], [25, 8, 9.6, -1], [-14, 14, 9, -1], [14, 14, 9, 1], [0, 16, 9, 1]], { deep: 0.35 });
      neckShade(P, R, u, 14);
      // the two bunches' backs, behind her head
      for (const s of [-1, 1]) paintPuffs(P, R, [[s * 26, -44, 8.6, s], [s * 34, -36, 8, -s]], { deep: 0.3 });
    },
    front(P, R) {
      crownCap(P, R, this.edge, -34);
      // the two bunches: little clouds of puffs, the big one in the middle, tied at their roots
      for (const s of [-1, 1]) {
        paintPuffs(P, R, [[s * 21, -38, 7.4, -s], [s * 31, -46, 8.2, s], [s * 22, -50, 8.6, -s], [s * 30, -34, 7.2, s], [s * 26, -43, 9.4, s]]);
      }
      const done = [paintPuffs(P, R, [[-20, -16, 7.6, -1], [20, -16, 7.8, 1], [-11, -26, 8, 1], [11, -26, 8.2, -1], [0, -29, 8.6, 1], [-22.4, -3, 7, 1], [22.4, -3, 7, -1], [-24.4, 8, 5.6, -1], [25.6, 7, 5.2, 1]])];
      // (a short curly fringe: one sheet of hair to just above her brows, its edge five little curls turned out every
      // other way, the middle ones a touch longer)
      const all = union([...done, curlSheet(P, R, [-19.4, -12, -4.6, 2.6, 10, 19.4], [-6, -4.8, -4.2, -4.6, -6.2], [-1, 0.8, -0.6, 0.9, 1.2])]);
      beads(P, R, [[-27, -50, 1.7, 0.2], [25, -47, 1.7, -0.2], [10, -30, 1.4, 0]]);
      return all;
    },
  },
};
export const HAIR = { style: 'C' };
const HS_ = () => HAIR_STYLES[HAIR.style] ?? HAIR_STYLES.C;

function backPiece(storm = false) {
  const HR = storm ? T.HR_STORM_BACK : T.HR_BACK;
  return piece(`nb:back:${HAIR.style}${storm ? ':storm' : ''}`, [-56, -64, 56, 84], (P) => HS_().back(P, HR), { out: HR.out, lw: LWD });
}
function frontPiece(storm = false) {
  const HR = storm ? T.HR_STORM : T.HR;
  return piece(`nb:front:${HAIR.style}${storm ? ':storm' : ''}`, [-48, -64, 48, 60], (P) => HS_().front(P, HR), { out: HR.out, lw: LWD });
}
// (her hair, and stormy the slate one laid over it by how stormy she is: a mood that rolls in, not a switch)
function hair(ctx, pc, mode, flash, storm) {
  drawPiece(ctx, pc(false), mode, flash);
  if (mode === 'fill' && storm > 0.02) {
    ctx.save();
    ctx.globalAlpha *= Math.min(1, storm);
    drawPiece(ctx, pc(true), mode, flash);
    ctx.restore();
  }
}
// (the fringe's and the face-framing curls' shadow on her face: each drawn again a little lower, in the skin's shade)
function castFront(P, head, col) {
  const P0 = { add: () => {}, detail: () => {}, stroke: () => {}, glow: () => {}, band: () => {} };
  const shapes = [];
  // (the fringe locks, rebuilt as paths only)
  const R = T.HR;
  const pick = { ...P0, add: (path) => shapes.push(path) };
  const st = HS_();
  // (the locks are the last group a style paints; drawing the front into a sink collects every shape, of which the
  // fringe and the crown's edge are what lie on her face)
  st.front.call(st, pick, R);
  for (const s of shapes) {
    P.detail(s, col, { clip: head, blur: 0.8, draw: (ctx) => {
      ctx.translate(0.4, 2);
      ctx.fillStyle = col;
      ctx.fill(s);
    } });
  }
}

// ---------- Her face ----------
// (`lsx`: the way she faces, 1 to -1, eased through 0 as she turns to face us: only her glance turns with her)
export function facePiece(name, blink = false, say = null, lsx = 1, close = 0, grow = 1) {
  const ex0 = EXPR[name] ?? EXPR.sulky;
  const ex = lsx !== 1 && ex0.eye?.look ? { ...ex0, eye: { ...ex0.eye, look: [ex0.eye.look[0] * lsx, ex0.eye.look[1]] } } : ex0;
  const { SK } = T;
  const puff = ex.puff ?? 0;
  const gl = skinOf().gloss ?? 1;
  return piece(`nb:face:${SKIN.style}:${EYE.style}:${HAIR.style}:${name}:${blink ? 1 : 0}:${say ?? ''}:${lsx}:${close}:${grow}`, [-26, -27, 26, 30], (P) => {
    const head = HEAD(puff);
    P.add(head, lin(0, -24, 0, 26, [[0, SK.hi], [0.5, SK.base], [1, mixHex(SK.base, SK.sh1, 0.55)]]), true, { stroke: rgba(SK.deep, 0.26), slw: 0.5 });
    // lit from the upper right: the forehead and that cheek in light, the shade down the far side and under the jaw
    P.glow(head, 7, -6, 22, SK.hi, 0.6);
    P.band(head, [[-19, -8], [-19.6, 2], [-18.4, 11], [-13.4, 19]], swell(3.4, 0.3), rgba(SK.sh1, 0.6), { blur: 1.2 });
    for (const sd of [-1, 1]) P.band(head, [[sd * 18.8, 10], [sd * 16.4, 15.6], [sd * 11.2, 21], [sd * 5.6, 24]], swell(2, 0.2), rgba(SK.sh1, sd < 0 ? 0.5 : 0.28), { blur: 1.1 });
    P.detail(ell(0.6, 23.4, 3, 1.4), rad(0.6, 23.4, 3, [[0, rgba(SK.hi, 0.8 * gl)], [1, rgba(SK.hi, 0)]]), { clip: head });
    // the hair's shadow on her forehead and cheeks
    castFront(P, head, rgba(SK.sh2, 0.45));
    // a soft rim of light down the lit cheek (round the puff when she pouts)
    P.band(head, [[19.6, -4], [19.6 + puff * 0.6, 6], [17.6 + puff * 2.6, 13.4], [13.6 + puff * 1.4, 18.8]], swell(1, 0.1), rgba(mixHex(SK.hi, '#fff6fa', 0.4), 0.85 * gl), { blur: 0.5 });
    // her blush, a sunrise pink, high and soft; deeper on a puffed cheek, with a little shine on its round
    for (const [bx] of EYES) {
      const pf = bx > 0 ? puff : 0;
      P.detail(ell(bx * 1.16 + pf * 1.2, 13.4, 4.8 + pf * 0.8, 2.4 + pf * 0.6, bx > 0 ? -0.12 : 0.12), rgba(SK.blush, ex.blush * (0.65 + pf * 0.2)), { clip: head, blur: 1.2 });
      if (pf > 0.2) {
        P.detail(ell(bx * 1.16 + 3.8, 11.4, 1.6, 0.8, -0.3), rgba(mixHex(SK.hi, '#ffffff', 0.5), 0.75 * pf * gl), { clip: head, blur: 0.3 });
        // (the cheek blown round: a soft curved crease beside her mouth on that side)
        P.stroke(cr([[9.6, 15.6], [10.8, 17.6], [10.4, 19.8], [9, 21.2]], false, 4), rgba(SK.deep, 0.3 * pf), 0.36, { clip: head });
      }
    }
    const kind = blink ? 'down' : ex.closed;
    for (const [x, o] of EYES) {
      if (kind) closedEye(P, x, EYE_Y, o, kind, grow);
      else openEye(P, head, x, EYE_Y, o, close > 0 ? { ...ex.eye, close } : ex.eye);
    }
    brows(P, head, ex.brow ?? 0, ex.pinch ?? 0, ex.worry ?? 0);
    // her nose: small, a soft shade down the far side, a lit tip
    P.band(head, [[-1, 5], [-1.4, 9], [-1.2, 11.6]], swell(1, 0.1), rgba(SK.sh2, 0.4), { blur: 0.6 });
    P.detail(ell(0.4, 13.2, 1.8, 0.7), rgba(SK.sh2, 0.45), { clip: head, blur: 0.5 });
    P.detail(ell(0.8, 11.8, 1.2, 0.8), rgba(SK.blush, 0.25), { clip: head, blur: 0.4 });
    P.detail(ell(1, 11.4, 0.8, 0.45), rgba(mixHex(SK.hi, '#ffffff', 0.5), 0.85 * Math.sqrt(gl)), { clip: head, blur: 0.2 });
    lips(P, head, MOUTHS[say ?? ex.mouth] ?? MOUTHS.pout);
  }, { out: T.out, lw: LWD });
}

// ---------- Drawing her head (in its own frame, its middle at the origin) ----------
// q: { face, mouth, lsx }
export function drawHeadBack(ctx, a, mode, q, flash) {
  hair(ctx, backPiece, mode, flash, q.storm ?? 0);
}
export function drawHeadFront(ctx, a, mode, q, flash) {
  const f = FACES.includes(q.face) ? q.face : 'sulky';
  // her blink and her face changes (the face kit's swap rule): the lids close on the open eye, then in one frame the
  // shut eye takes over, growing from a line to its curve; a slow, heavy blink
  const st = a.mo ? (a.mo.nbFace ??= {}) : (a.nbFace ??= {});
  if (st.fsAt !== a.now) {
    const dt = Math.max(0, Math.min(0.05, (a.now ?? 0) - (st.fsAt ?? a.now ?? 0)));
    st.fsAt = a.now;
    const bk = blinker(st, a, { every: [2.6, 6], close: 0.08, hold: 0.06, open: 0.16, double: 0.15 });
    st.fs = faceSwitch(st, f, dt, EXPR, { blink: bk, blinkFace: 'blink', secs: 0.2 });
  }
  const fs = st.fs ?? { name: f, lid: 0, grow: 1, shut: false };
  const blinkShut = fs.shut && fs.name === 'blink';
  const name = blinkShut ? (FACES.includes(st.fsOpen) ? st.fsOpen : f) : fs.name;
  const close = fs.shut ? 0 : Math.round(fs.lid * 8) / 8;
  const grow = fs.shut ? Math.round(fs.grow * 4) / 4 : 1;
  drawPiece(ctx, facePiece(name, blinkShut, q.mouth ?? null, q.lsx ?? 1, close, grow), mode, flash);
  // (the hair's outline over her face first, in the fill pass, the face's fill having covered it there)
  if (mode === 'fill') {
    ctx.save();
    ctx.clip(HEAD((EXPR[name] ?? EXPR.sulky).puff ?? 0));
    drawPiece(ctx, frontPiece(), 'line', 0);
    ctx.restore();
  }
  hair(ctx, frontPiece, mode, flash, q.storm ?? 0);
}

// Her head card (tests/human-heads.test.js): what her head is meant to be, measured against the best bosses'.
export const HEAD_CARD = {
  id: 'nimbelle',
  // (her resting face: the sulk)
  face: /^nb:face:[^:]+:[^:]+:[^:]+:sulky:0:/,
  head: /^nb:face:/,
  hair: /^nb:(back|front):/,
  eyes: EYES.map(([x]) => [x, EYE_Y]),
  shape: { cheeks: 'low', words: 'a young woman\'s soft face, its near cheek puffed out in a pout, rounding into a small chin' },
  // (a long almond under a flat, bored lid, level at the corners; a soft little cloud of light for a glint)
  eye: { family: 'almond', turn: 'level', glint: 'cloud', open: (() => { const E = eyeShape(EYES[1][0], EYE_Y, 1, {}); return [...E.top, ...E.bot]; })() },
  colours: { skin: T.SK.base, hair: T.HR.base, hairShadow: T.HR.sh2 },
  faces: FACES,
  facePiece: (name) => facePiece(name),
  // (her tongue shows only when she shouts)
  tongue: { dark: T.SK.tongue, faces: ['shout'] },
  // (her neckline, where her neck comes up out of her clothes: the posture test; index.js logs it)
  collar: /^nb:collar$/,
  // (her raincoat-dress's garment and cloth rules are in index.js's part checks)
};
