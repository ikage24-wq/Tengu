// The Glass Snail's head and eyes (2026-12-11, new for the Sky Garden: the garden in a giant glass bottle lying on
// its side in the clouds). Painted with the bosses' fine painting kit (render/bossart/kit.js) the way Lady Fubuki's
// and the Snow Girl's heads were; its eyes offered as four styles on a switch (EYE_STYLES) for the player to pick
// from, rendered from this real head by the studio's `styles` job. Nothing else is built until they pick.
// Its design units: the head about 40 wide, its middle at the origin, y down, facing right (+x) in a three-quarter
// view, one light from the upper right. The rig draws it at FK game px to a unit (snailbase.js's head frame).
// Who it is: the little snail who keeps the bottle's outside polished, out on the glass top in the gusts; gentle,
// house-proud and a bit of a worrier (the wind might blow it off; there's always another smudge).
//   head   a soft slug's head, a round brow, the cheeks full low, melting down into its upright body; soft
//          peachy-pink, a warm blush
//   eyes   big and gentle on the tips of its two eyestalks: wide, honey-amber with a ring, a little worried
//   mouth  small and round
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, lerp, TAU } from '../bossart/kit.js';

// game px to one of its units (its head 9 px wide each side of the middle, 20 units)
export const FK = 0.45;
// (its lines: the base's 2 px line, in its units)
const LWD = 2 / FK;

export const T = {
  out: '#b07482',
  SK: { hi: '#fffaf6', lt: '#ffeee6', base: '#ffd6c8', sh1: '#f6b6a8', sh2: '#e4968e', deep: '#c87480', blush: '#ff8aa2', mouth: '#7a2a40', lip: '#e98496', lipDk: '#a84860', warm: '#ffc0a8' },
  LASH: '#4a2418',
  // honey-amber: dark amber ring, honey to a gold glow at the bottom
  IR: { ring: '#5a2a0c', dk: '#7a3c10', mid: '#b8661a', base: '#e8a234', lt: '#ffd878', glow: '#fff1c4', pupil: '#331606', fleck: '#ffe8a0' },
};

// ---------- Its head: a soft slug's head ----------
const HEAD_U = (() => {
  // (wider than tall, the cheeks fullest low: a head on its body, never the top of a column)
  const upR = [[1, -17.4], [11, -16.4], [17.6, -11.6], [21, -4.4], [22.2, 2.4]];
  const lowR = [[21.4, 8.6], [17.8, 13.6], [11.4, 16.6], [3.6, 17.6]];
  const lowL = [[-4.4, 17.4], [-11.8, 16.2], [-17.6, 12.8], [-20.8, 7.4]];
  const upL = [[-21.2, 1.2], [-19.8, -5.6], [-15.8, -12], [-9, -16.2]];
  return cr([...upR, ...lowR, ...lowL, ...upL], true, 4);
})();
export const HEAD = () => poly(HEAD_U);
// (the same outline in game px, for the rig's body shape)
export const HEAD_PTS = HEAD_U.map(([x, y]) => [x * FK, y * FK]);

// ---------- Eyes ----------
// Each eye sits on its stalk's tip, in a round bulb of skin (its middle at the origin); o = +1 the near eye (its
// outer corner to the right), -1 the far one. Big, gentle, honey-amber with a ring, a little worried (the inner end of
// the lid raised, the outer corner dropping).
// (the player's pick, 2026-12-12: "b" of four samples, the marble: no white, all glassy honey under a soft lid, a
// four-pane window glint like the bottle's glass; A dewdrop, C teardrop, D hooded retired. The switch stays so the
// studio's tools can show its eyes; one style is left in it)
export const EYE_STYLES = {
  B: { label: 'B  marble: no white, all glassy honey under a soft lid, a window glint' },
};
export const EYE = { style: 'B' };
const ES = () => 'B';
// the bulb's radius in its units (4.1 game px): a rim of skin round the eye, the lashes ending inside it
const RB = 9.2;
const EYE_K = 1;

const normalAt = (pts, i, o) => {
  const a0 = pts[Math.max(0, i - 1)];
  const b0 = pts[Math.min(pts.length - 1, i + 1)];
  const l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
  return [(o * (b0[1] - a0[1])) / l, (-o * (b0[0] - a0[0])) / l];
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
// one short soft lash, from the lash line to a clean point
const lash = (P, p0, o, len, drop, w0) => {
  const line = [p0, [p0[0] + o * len * 0.55, p0[1] + drop * 0.2 - len * 0.2], [p0[0] + o * len, p0[1] + drop]];
  P.detail(poly(ribbon(line, (u) => w0 * (1 - u) ** 1.25 + 0.04, { n: 6, caps: false })), T.LASH);
};

// The bulb: a round of skin on the stalk's tip, lit from the upper right.
function bulbShape() {
  return ell(0, 0, RB, RB * 1.02);
}
function bulb(P, st, far) {
  const { SK } = T;
  const B = bulbShape();
  P.add(B, lin(0, -RB, 0, RB, [[0, SK.hi], [0.42, SK.lt], [1, mixHex(SK.base, SK.sh1, 0.4)]]));
  P.glow(B, RB * 0.4, -RB * 0.5, RB * 0.9, SK.hi, 0.7);
  P.band(B, cr([[-RB * 0.96, -RB * 0.3], [-RB * 0.8, RB * 0.5], [-RB * 0.2, RB * 1], [RB * 0.5, RB * 0.86]], false, 5), swell(RB * 0.34, 0.2), rgba(SK.sh1, far ? 0.75 : 0.6), { blur: 1 });
  P.band(B, cr([[RB * 0.96, -RB * 0.2], [RB * 0.92, RB * 0.3], [RB * 0.66, RB * 0.72]], false, 4), swell(0.7, 0.05), rgba('#fffaf6', 0.8), { blur: 0.4 });
  return B;
}

// The eye's opening: inner and outer corner, the top lid and the bottom one (left to right for o = +1).
// w, h its size; droop how far the outer corner drops; lid how far the top lid is lowered; bot the lower lid raised.
function opening(o, { w, h, droop = 0, lid = 0, bot = 0, cx = 0, cy = 0, round = 0.5 }) {
  const X = (k) => cx + o * w * k;
  const inner = [X(-0.5), cy - h * 0.06];
  const outer = [X(0.5), cy + droop];
  const L = lid * h;
  const top = [inner, [X(-0.3), cy - h * (0.38 + round * 0.1) + L * 0.7], [X(0.02), cy - h * 0.5 + L], [X(0.32), cy - h * 0.42 + droop * 0.4 + L * 0.9], outer];
  const b = bot * h;
  const bt = [outer, [X(0.3), cy + h * 0.42 + droop * 0.4 - b], [X(-0.02), cy + h * 0.5 - b], [X(-0.32), cy + h * 0.38 - b * 0.8], inner];
  return { inner, outer, top: cr(top, false, 6), bot: cr(bt, false, 6), w, h };
}
// The honey iris (and a ring), its pupil and its glints, clipped to the eye's white.
function honeyIris(P, W, ix, iy, ir, ry, { ring = 0.9, pupil = 0.4, flecks = true, glow = 0.8 } = {}) {
  const { IR } = T;
  const iris = ell(ix, iy, ir, ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ix, iy - ry, ix, iy + ry, [[0, IR.dk], [0.32, IR.mid], [0.7, IR.base], [1, IR.lt]]), { clip: W });
  P.detail(ell(ix, iy + ry * 0.42, ir * 0.84, ry * 0.46), rgba(IR.lt, glow), { clip: WI, blur: 0.7 });
  if (flecks) {
    // fine honey streaks out from the pupil
    for (let k = 0; k < 14; k++) {
      const an = (k / 14) * TAU + 0.2;
      const at = (r) => [ix + Math.cos(an) * ir * r, iy + Math.sin(an) * ry * r];
      P.stroke([at(0.5), at(0.84 + (k % 3) * 0.04)], rgba(IR.fleck, 0.32 + (Math.sin(an) > 0 ? 0.25 : 0)), 0.36, { clip: WI });
    }
  }
  // the ring: a dark amber edge, soft inside
  P.detail(iris, 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(IR.ring, 0.55), slw: 2.2, blur: 0.6 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: ring });
  // the pupil
  P.detail(ell(ix, iy + ry * 0.04, ir * pupil, ry * pupil * 1.1), rad(ix, iy, ry * pupil * 1.2, [[0, IR.pupil], [0.7, IR.pupil], [1, IR.dk]]), { clip: W });
  return { iris, WI };
}
// shade the lid casts over the top of the eye
const lidShade = (P, W, top, h, col) => P.detail(poly(ribbon(top, () => h * 0.22, { n: 1 })), rgba(col, 0.26), { clip: W, blur: 0.8 });
// the lash line along the top lid, thicker toward the outer corner, then a soft dropping end
function lashLine(P, top, o, { w0 = 0.6, w1 = 1.6, tail = 1 } = {}) {
  const N = top.length;
  const mid = [];
  const wid = [];
  for (let i = 0; i < N; i++) {
    const n = normalAt(top, i, o);
    const t = lerp(w0, w1, i / (N - 1)) + 0.25 * Math.sin((Math.PI * i) / (N - 1));
    mid.push([top[i][0] + n[0] * t * 0.45, top[i][1] + n[1] * t * 0.45]);
    wid.push(t);
  }
  if (tail > 0) {
    const e = mid[N - 1];
    const tE = wid[N - 1];
    for (const [[dx, dy], k] of [[[0.9, 0.5], 0.6], [[1.6, 1.2], 0.3], [[2, 1.8], 0.04]]) {
      mid.push([e[0] + o * dx * tail, e[1] + dy * tail]);
      wid.push(tE * k);
    }
  }
  P.detail(bandOf(mid, wid), T.LASH);
  return { mid, wid };
}

function eyeB(P, B, o, sp) {
  // marble: no white, the whole eye glassy honey under a soft round lid, a four-pane window glint like the bottle's
  const { SK, IR } = T;
  const E = opening(o, { w: 12.2, h: 12.6, droop: 0.8, lid: sp.lid ?? 0.16, cx: o * 0.4, cy: 0.8, round: 1 });
  const win = poly([...E.top, ...E.bot.slice(1)]);
  const W = [B, win];
  const look = sp.look ?? [0.14, 0.04];
  const ix = o * 0.4 + look[0] * 2.2;
  const iy = 1.2 + look[1] * 2.2;
  // the whole window honey, a darker ring at its edge; the pupil big and soft
  P.detail(win, lin(0, -6, 0, 7, [[0, IR.dk], [0.3, IR.mid], [0.66, IR.base], [1, IR.lt]]), { clip: B });
  P.detail(win, 'rgba(0,0,0,0)', { clip: W, stroke: rgba(IR.ring, 0.75), slw: 3, blur: 0.8 });
  for (let k = 0; k < 16; k++) {
    const an = (k / 16) * TAU + 0.15;
    const at = (r) => [ix + Math.cos(an) * 6 * r, iy + Math.sin(an) * 6.4 * r];
    P.stroke([at(0.42), at(0.8)], rgba(IR.fleck, 0.3 + (Math.sin(an) > 0 ? 0.25 : 0)), 0.36, { clip: W });
  }
  // a bright crescent low inside, light through glass
  P.detail(poly(ribbon(cr([[ix - 4.4, iy + 2.2], [ix - 1.4, iy + 4.6], [ix + 2.4, iy + 4.4], [ix + 4.4, iy + 2]], false, 5), swell(1.3, 0.05), { n: 1 })), rgba(IR.glow, 0.75), { clip: W, blur: 0.6 });
  P.detail(ell(ix, iy, 2.6, 2.9), rad(ix, iy, 3.1, [[0, IR.pupil], [0.68, IR.pupil], [1, rgba(IR.dk, 0.6)]]), { clip: W });
  // the window glint: four little panes
  const gx = ix + 2.2;
  const gy = iy - 2.6;
  for (const [dx, dy] of [[-0.75, -0.8], [0.75, -0.8], [-0.75, 0.8], [0.75, 0.8]]) P.detail(poly(cr([[gx + dx - 0.55, gy + dy - 0.6], [gx + dx + 0.55, gy + dy - 0.6], [gx + dx + 0.55, gy + dy + 0.6], [gx + dx - 0.55, gy + dy + 0.6]], true, 2)), '#ffffff', { clip: W });
  P.detail(ell(ix - 2.4, iy + 2.4, 0.6, 0.6), rgba('#ffffff', 0.85), { clip: W });
  lidShade(P, W, E.top, E.h, IR.ring);
  // the lid: a soft skin edge, no lashes, its inner end lifted (worried); a fold of skin above it
  const L = lashLine(P, E.top, o, { w0: 0.8, w1: 1.1, tail: 0 });
  P.band(B, E.top.map(([x, y]) => [x, y - 1.9]), swell(1.7, 0.2), rgba(SK.sh1, 0.75), { blur: 0.6 });
  P.stroke(cr([[E.inner[0] + o * 0.4, E.inner[1] - 3.9], [o * 0.6, -6.4], [E.outer[0] - o * 0.6, E.outer[1] - 4.2]], false, 5), rgba(SK.sh2, 0.85), 0.55, { clip: B });
  P.stroke(E.bot.slice(2, -2), rgba(SK.deep, 0.55), 0.45);
  void L;
}

const EYE_FN = { B: eyeB };

// A shut eye on its bulb: down (a blink, a huff), happy (^, admiring its work), squeeze (> <, pointing in toward the
// other eye: a gust, a hurt), dizzy.
function shutEye(P, B, o, kind = 'down') {
  const { SK } = T;
  if (kind === 'happy') {
    P.band(B, cr([[-o * 5.6, -0.4], [0, -3.4], [o * 5.8, -0.2]], false, 5), swell(2.6, 0.4), rgba(SK.sh1, 0.5), { blur: 0.8 });
    P.detail(poly(ribbon(cr([[-o * 5.2, 2.2], [o * 0.2, -1.4], [o * 5.4, 2]], false, 6), (u) => 0.7 + 0.6 * Math.sin(Math.PI * u), { n: 1 })), T.LASH);
    return;
  }
  if (kind === 'squeeze') {
    P.band(B, cr([[-o * 5.6, -1], [0, -3.4], [o * 5.8, -0.4]], false, 5), swell(3, 0.4), rgba(SK.sh1, 0.6), { blur: 0.8 });
    P.detail(poly(ribbon([[o * 4.8, -2.8], [-o * 3.4, 0.4], [o * 4.8, 3.2]], (u) => 0.95 - 0.25 * Math.abs(u - 0.5), { n: 4, caps: true })), T.LASH);
    return;
  }
  if (kind === 'dizzy') {
    const pts = [];
    for (let k = 0; k <= 36; k++) {
      const an = (k / 36) * TAU * 1.9;
      const r = 0.6 + (k / 36) * 4.4;
      pts.push([Math.cos(an) * r * o, 0.6 + Math.sin(an) * r]);
    }
    P.detail(poly(ribbon(pts, () => 0.7, { n: 1 })), T.LASH);
    return;
  }
  P.band(B, cr([[-o * 5.6, -1], [0, -3.6], [o * 5.8, -0.4]], false, 5), swell(3, 0.4), rgba(SK.sh1, 0.6), { blur: 0.8 });
  P.detail(poly(ribbon(cr([[-o * 5.6, 0.6], [o * 0.2, 2.6], [o * 5.6, 1.6]], false, 6), (u) => 0.5 + 0.8 * u, { n: 1 })), T.LASH);
  lash(P, [o * 5.4, 1.8], o, 1.4, 1.2, 0.45);
}

// Its expressions: eye (lid lowered, look) or closed (down, happy, squeeze, dizzy); mouth; blush. Its rest is a little
// worried, its usual self.
const EXPR = {
  calm: { eye: { look: [0.14, 0.04] }, mouth: 'o', blush: 0.75 },
  // (wiping: peering down at the spot, lids lowered, lips pushed out)
  focus: { eye: { look: [0.3, 0.6], lid: 0.36 }, mouth: 'pout', blush: 0.7 },
  // (breathing on the glass: eyes shut, a big round huff)
  huff: { closed: 'down', mouth: 'huff', blush: 0.95 },
  // (admiring its reflection)
  happy: { closed: 'happy', mouth: 'smile', blush: 1 },
  proud: { eye: { look: [0.14, 0], lid: 0.32 }, mouth: 'smile', blush: 0.9 },
  // (a worried glance up at the sky: is a gust coming?)
  up: { eye: { look: [0.06, -0.62], lid: 0.04 }, mouth: 'o', blush: 0.7 },
  // (the gust: eyes wide, then squeezed shut ducking into its shell)
  wide: { eye: { look: [0.1, -0.1], lid: 0 }, mouth: 'oh', blush: 0.6 },
  scared: { closed: 'squeeze', mouth: 'wobble', blush: 0.8 },
  // (its attacks: set on the job, then the effort of it)
  determined: { eye: { look: [0.36, 0.12], lid: 0.4 }, mouth: 'pout', blush: 0.8 },
  effort: { closed: 'squeeze', mouth: 'effort', blush: 0.95 },
  hurt: { closed: 'squeeze', mouth: 'wobble', blush: 0.7 },
  dizzy: { closed: 'dizzy', mouth: 'wobble', blush: 0.6 },
  blink: { closed: 'down', mouth: 'o', blush: 0.75 },
};
export const FACES = ['calm', 'focus', 'huff', 'happy', 'proud', 'up', 'wide', 'scared', 'determined', 'effort', 'hurt', 'dizzy'];
// (quantized turn steps: its face and eyes painted at a few turns round to face us, never cross-faded)
const qf = (f, n) => Math.round(Math.min(1, Math.max(0, f)) * n) / n;

export function eyePiece(which, name = 'calm', blink = false, f = 0) {
  const st = ES();
  const ex = EXPR[name] ?? EXPR.calm;
  const far = which === 'F';
  const q = qf(f, 4);
  return piece(`gs:eye:${st}:${which}:${name}:${blink ? 1 : 0}:${q}`, [-RB - 1, -RB - 1, RB + 1, RB * 1.14 + 1], (P) => {
    const B = bulb(P, st, far);
    // (the far eye: it looks the same way as the near one, a touch smaller from being further off; facing us both
    // look straight out)
    const o = far ? -1 : 1;
    const kind = blink ? 'down' : ex.closed;
    if (kind) shutEye(P, B, o, kind);
    else {
      const e = ex.eye ?? {};
      EYE_FN[st](P, B, o, { ...e, look: [(e.look?.[0] ?? 0.14) * (1 - q), e.look?.[1] ?? 0.04] });
    }
  }, { out: T.out, lw: LWD, scale: EYE_K });
}

// ---------- Its face: blush, a small round mouth, the head's light and shade ----------
// (x: the mouth's middle, slid round to the middle of its face as it turns to face us)
function mouth(P, clip, kind, x) {
  const { SK } = T;
  const y = 5.6;
  const dark = lin(0, y - 2, 0, y + 2, [[0, SK.mouth], [1, mixHex(SK.mouth, SK.lipDk, 0.4)]]);
  const round = (rx, ry, lip = 0.55) => {
    P.detail(ell(x, y, rx + 0.8, ry + 0.8), rgba(SK.lip, lip), { clip, blur: 0.3 });
    P.detail(ell(x, y + 0.1, rx, ry), dark, { clip });
    P.detail(ell(x + 0.4, y + ry + 0.3, 0.9, 0.35), rgba('#ffffff', 0.55), { clip, blur: 0.15 });
  };
  if (kind === 'o') round(1.4, 1.6);
  else if (kind === 'oh') round(1.9, 2.3, 0.6);
  else if (kind === 'huff') {
    round(2.3, 2.6, 0.7);
    P.detail(ell(x, y + 1.2, 1.3, 0.8), rgba('#ff9ab0', 0.7), { clip: [clip, ell(x, y + 0.1, 2.3, 2.6)] });
  } else if (kind === 'pout') {
    P.detail(ell(x + 0.3, y, 1.7, 1.2), rgba(SK.lip, 0.7), { clip, blur: 0.25 });
    P.stroke(cr([[x - 0.8, y - 0.1], [x + 0.3, y + 0.3], [x + 1.3, y - 0.1]], false, 4), rgba(SK.lipDk, 0.9), 0.55, { clip });
  } else if (kind === 'smile') {
    P.detail(poly(ribbon(cr([[x - 2.4, y - 0.6], [x, y + 1.3], [x + 2.4, y - 0.6]], false, 5), swell(0.8, 0.2), { n: 1 })), dark, { clip });
    P.detail(ell(x, y + 0.9, 1, 0.4), rgba('#ff9ab0', 0.8), { clip });
  } else if (kind === 'wobble') {
    P.stroke(cr([[x - 2.6, y + 0.6], [x - 1.3, y - 0.4], [x, y + 0.5], [x + 1.3, y - 0.4], [x + 2.6, y + 0.6]], false, 4), SK.lipDk, 0.6, { clip });
  } else if (kind === 'effort') {
    P.detail(poly(cr([[x - 2, y - 0.4], [x + 2, y - 0.4], [x + 1.6, y + 1.1], [x - 1.6, y + 1.1]], true, 3)), dark, { clip });
    P.detail(poly([[x - 1.7, y - 0.3], [x + 1.7, y - 0.3], [x + 1.6, y + 0.3], [x - 1.6, y + 0.3]]), '#ffffff', { clip });
  }
}
export function facePiece(name = 'calm', f = 0) {
  const ex = EXPR[name] ?? EXPR.calm;
  const { SK } = T;
  const q = qf(f, 8);
  const L = (a, b) => lerp(a, b, q);
  // (no outline of its own: the body's one soft shape outlines the head, and the head melts down into the body, its
  // painting fading out low so no edge shows where it meets the neck)
  return piece(`gs:face:${name}:${q}`, [-22, -20, 22, 20], (P) => {
    const head = HEAD();
    P.detail(head, lin(0, -18, 0, 18, [[0, SK.hi], [0.45, SK.lt], [1, SK.base]]));
    // lit from the upper right (from above, facing us): the brow and that cheek in light, a shade down the far side
    P.glow(head, L(7, 0), -7, 20, SK.hi, 0.75);
    P.band(head, [[-18.6, -9], [-19.6, 0], [-18, 8], [-13, 13.6]], swell(4.2, 0.3), rgba(SK.sh1, L(0.55, 0.42)), { blur: 1.4 });
    if (q > 0) P.band(head, [[18.6, -9], [19.6, 0], [18, 8], [13, 13.6]], swell(4.2, 0.3), rgba(SK.sh1, 0.42 * q), { blur: 1.4 });
    P.band(head, [[20, -4], [20.2, 3], [18.6, 9]], swell(1, 0.1), rgba('#fffaf6', 0.85 * (1 - q)), { blur: 0.5 });
    // a warm glow round the cheeks, the blush on each (the far one smaller, round the side; alike facing us)
    P.detail(ell(L(14.6, 12.4), 3.2, L(5, 4.6), L(3, 2.9)), rgba(SK.blush, ex.blush * L(0.6, 0.55)), { clip: head, blur: 1.5 });
    P.detail(ell(L(-6.4, -12.4), 3.4, L(3.8, 4.6), L(2.6, 2.9)), rgba(SK.blush, ex.blush * L(0.45, 0.55)), { clip: head, blur: 1.4 });
    P.detail(ell(L(16, 13.8), 2.2, 0.8, 0.5), rgba('#ffffff', 0.6 * ex.blush), { clip: head, blur: 0.2 });
    if (q > 0) P.detail(ell(-11, 2.2, 0.8, 0.5), rgba('#ffffff', 0.6 * ex.blush * q), { clip: head, blur: 0.2 });
    // where the stalks grow from: two soft dimples on the crown
    P.detail(ell(L(-5.4, -9.3), -14.2, 2.6, 1.2), rgba(SK.sh1, 0.26), { clip: head, blur: 0.8 });
    P.detail(ell(L(6.2, 9.3), L(-15, -14.2), 2.8, 1.2), rgba(SK.sh1, 0.24), { clip: head, blur: 0.8 });
    mouth(P, head, ex.mouth, L(7.6, 0));
  }, { out: T.out, lw: LWD, fade: [10, 17.8, 1] });
}

// ---------- Drawing (the rig calls these in its head frame and on its stalk tips) ----------
// The face: in the body's fill pass, in the head's frame (game px), scaled to its units. f: turned round to face us.
export function drawFace(ctx, a, flash = 0, name = 'calm', f = 0) {
  ctx.save();
  ctx.scale(FK, FK);
  drawPiece(ctx, facePiece(name, f), 'fill', flash);
  ctx.restore();
}
// An eye: in both passes, on its stalk's tip (game px), scaled to its units.
export function drawEye(ctx, mode, which, flash = 0, name = 'calm', blink = false, f = 0) {
  const k = FK * lerp(which === 'F' ? 0.94 : 1, 1, Math.min(1, Math.max(0, f)));
  ctx.save();
  ctx.scale(k, k);
  drawPiece(ctx, eyePiece(which, name, blink, f), mode, flash);
  ctx.restore();
}
