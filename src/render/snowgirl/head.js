// The new Snow Girl's head (2026-12-11, the full remake, "Same characters, new build"; her faces done the way Lady
// Fubuki's were, the player: "what i want is the concept for the lady boss": her own head painted with the bosses'
// fine painting kit (render/bossart/kit.js, render/bossart/hair.js), four eyes and four hairs on switches to pick
// from). Her design units: her face about 41 wide, its middle at the origin, y down, one light from the upper right.
// Who she is: a little snow girl of about nine who has made Frozen Peak's summer room her playground, never without
// her shaved ice; easy, cheeky, all cheeks.
//   face   a child's snow dumpling: a round forehead, the cheeks full and round low, a small soft chin; pale peach
//          skin with cold-rosy cheeks and a cold-pink nose tip (the only warm thing about her is the summer she's after)
//   eyes   big and round, a child's, frozen-pond blue with a snowflake glint (the player's pick, "eye a"); soft short
//          lashes, no make-up; a cold blue tint on the lids
//   brows  short and soft, rounded at the inner end, quick to jump
//   mouth  small, a child's: no lipstick, a soft pink line; her tongue only out licking her ice or shouting
//   hair   pale lilac shaded in violet (hue-shifted, never just darker), a mint glow off the snow at the ends: a short
//          layered pixie cut, flicking out, a messy fringe, one cowlick (the player's pick, "hair b")
//   kasa   her straw kasa pushed back off her head, hanging behind it on its coral cord tied under her chin (so her hair
//          shows whole): its woven underside round her head like a sun hat, a heap of snow on its top with a cocktail
//          umbrella stuck in it (the summer she's after)
import { cr, poly, ribbon, swell, taper, rgba, mixHex, lin, rad, ell, piece, drawPiece, drawPieceRows, lerp, TAU } from '../bossart/kit.js';
import { aboutPivot, bendPiece } from '../bossart/parts.js';
import { clump, paintGroup, shine, castOnFace } from '../bossart/hair.js';
import { blinker, closeLids, faceSwitch } from '../bossart/face.js';

// (her lines in her own units: her head is drawn about one of these to one of the base's, index.js)
const LWD = 1.5;

export const T = {
  out: '#b0868e',
  SK: { hi: '#fffbf8', base: '#fff0ea', sh1: '#f8dcd3', sh2: '#ecc2b7', deep: '#d39c94', cold: '#d8e6ff', blush: '#ff8fae', nose: '#ff9fb2', lip: '#ef8aa0', lipDk: '#b4506c', mouth: '#6c2440', tongue: '#ff9ab8' },
  // (pale lilac, violet in the shade, a mint glow off the snow at the ends; outlined in its own deep violet)
  HR: { hi: '#ffffff', lt: '#eeefff', base: '#cfd2f8', sh1: '#a9a6ec', sh2: '#8a70d4', deep: '#6450b0', rim: '#f4feff', out: '#7362bc', mint: '#c4f4e2' },
  LASH: '#2c2558',
  LID: '#a8c4f4',
};

// ---------- Her face: a snow dumpling ----------
const HEAD_PTS = (() => {
  const upR = [[0, -21.5], [10.8, -20], [17, -14.6], [19.7, -6.2], [20.4, 1.4]];
  const lowR = [[20.6, 6.8], [19.8, 11.8], [17, 16], [12.2, 19.2], [6.4, 20.8], [2, 21.3]];
  const lowL = lowR.map(([x, y]) => [-x, y]).reverse();
  const upL = upR.slice(1).map(([x, y]) => [-x, y]).reverse();
  return cr([...upR, ...lowR, [0, 21.4], ...lowL, ...upL], true, 3);
})();
export const HEAD = () => poly(HEAD_PTS);

// ---------- Eyes ----------
//   big and round, the outer corner a touch up; indigo clearing to ice at the bottom like a frozen pond, a fine snow
//   crystal round the pupil, a snowflake glint
const IRIS = {
  pond: { dk: '#1c2266', mid: '#2f52b8', base: '#4a98e6', lt: '#a6eaff', pupil: '#121648', ring: '#1a2058', glow: '#e8fbff' },
};
// (the player's pick, 2026-12-11: "eye a" of four samples; B cheeky, C tall, D smug retired. The switch stays so the
// studio's tools can show her eyes; one style is left in it)
export const EYE_STYLES = {
  A: { label: 'A  bright: big and round, frozen-pond blue, a snowflake glint', shape: 'bright', iris: IRIS.pond, look: 'pond', glint: 'snowflake', ir: 1 },
};
export const EYE = { style: 'A' };
const ES = () => EYE_STYLES[EYE.style] ?? EYE_STYLES.A;
const EYE_Y = 6.2;
const EYES = [[-9.8, -1], [9.8, 1]];

function eyeShape(x, y, o, sp) {
  const E = eyeShape0(x, y, o, sp);
  // (a lid lowered past the lower lid lies along it: a shut eye, never a fold)
  const botR = E.bot.slice().reverse();
  E.top = E.top.map(([px, py], i) => [px, Math.min(py, botR[i][1] - 0.04)]);
  return E;
}
function eyeShape0(x, y, o, sp) {
  const w = 13.4;
  const h = 14 * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const b = (sp.bot ?? 0) * h;
  const lift = (sp.lift ?? 0) * h;
  const X = (k) => x + o * w * k;
  const inner = [X(-0.48), y + h * 0.08];
  const outer = [X(0.52), y - h * 0.08 - lift];
  const top = [inner, [X(-0.3), y - h * 0.44 + L * 0.85], [X(0.06), y - h * 0.52 + L], [X(0.38), y - h * 0.42 + L * 0.85], outer];
  const bot = [outer, [X(0.36), y + h * 0.4 - b], [X(0), y + h * 0.48 - b], [X(-0.32), y + h * 0.4 - b], inner];
  // (closing in a blink or on the way to a shut face: both lids eased onto the shut eye's soft curve, the face kit's way)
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
// one short soft lash, curving out from the lash line to a clean point
const kidLash = (P, p0, o, len, rise, w0) => {
  const line = [p0, [p0[0] + o * len * 0.5, p0[1] - rise * 0.5], [p0[0] + o * len, p0[1] - rise]];
  P.detail(poly(ribbon(line, (u) => w0 * (1 - u) ** 1.25 + 0.04, { n: 6, caps: false })), T.LASH);
};

function openEye(P, clip, x, y, o, sp) {
  const E = eyeShape(x, y, o, sp);
  const st = ES();
  const EY = st.iris;
  const { SK } = T;
  const top = cr(E.top, false, 6);
  const bot = cr(E.bot, false, 6);
  const white = poly([...top, ...bot.slice(1)]);
  // a cold blue tint on the lid (a child's: no make-up, just the cold)
  P.detail(poly(ribbon(top.map(([px, py]) => [px, py - 1.8]), (u) => 1.8 + 1.4 * Math.sin(Math.PI * u), { n: 1 })), rgba(T.LID, 0.3), { clip, blur: 1.1 });
  P.detail(white, lin(x, y - E.h * 0.5, x, y + E.h * 0.5, [[0, '#e2e6f6'], [0.36, '#ffffff'], [1, '#f6f8ff']]), { clip });
  // the iris: big, a child's
  const look = sp.look ?? [0, 0];
  const ir = 6.2 * (sp.ik ?? 1) * (st.ir ?? 1);
  const ix = x + look[0] * E.w * 0.5 + o * 0.2;
  const iy = y + look[1] * E.h * 0.5 + E.h * 0.04;
  const ry = ir * 1.12;
  const iris = ell(ix, iy, ir, ry);
  const W = [white];
  const WI = [white, iris];
  P.detail(iris, lin(ix, iy - ry, ix, iy + ry, [[0, EY.dk], [0.34, EY.mid], [0.72, EY.base], [1, EY.lt]]), { clip: W });
  P.detail(ell(ix, iy + ry * 0.46, ir * 0.82, ry * 0.42), rgba(EY.lt, 0.7), { clip: WI, blur: 0.6 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(EY.dk, 0.75), slw: 1.3, blur: 0.5 });
  {
    // a fine snow crystal round the pupil, six soft arms with little side arms, like frost on a frozen pond
    for (let k = 0; k < 6; k++) {
      const an = (k / 6) * TAU + Math.PI / 6;
      const at = (r) => [ix + Math.cos(an) * ir * r, iy + Math.sin(an) * ry * r];
      P.stroke([at(0.44), at(0.86)], rgba(EY.lt, 0.65), 0.3, { clip: WI });
      for (const [r, sd] of [[0.64, 1], [0.64, -1]]) {
        const p0 = at(r);
        const an2 = an + sd * 0.7;
        P.stroke([p0, [p0[0] + Math.cos(an2) * ir * 0.14, p0[1] + Math.sin(an2) * ry * 0.14]], rgba(EY.lt, 0.5), 0.22, { clip: WI });
      }
    }
  }
  P.detail(poly(ribbon(cr([[ix - ir * 0.6, iy + ry * 0.56], [ix, iy + ry * 0.86], [ix + ir * 0.6, iy + ry * 0.56]], false, 6), swell(0.7, 0.03), { n: 1 })), rgba(EY.lt, 0.85), { clip: WI, blur: 0.3 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: EY.ring, slw: 0.7 });
  // the pupil
  P.detail(ell(ix, iy + 0.2, ir * 0.38, ry * 0.44), rad(ix, iy, ry * 0.5, [[0, EY.pupil], [0.75, EY.pupil], [1, EY.dk]]), { clip: W });
  // glints, high on the lit side
  const gx = ix + o * ir * 0.3;
  const gy = iy - ry * 0.42;
  {
    for (let k = 0; k < 3; k++) {
      const an = (k / 3) * Math.PI + 0.26;
      const d = [Math.cos(an) * ir * 0.34, Math.sin(an) * ir * 0.34];
      P.detail(poly(ribbon([[gx - d[0], gy - d[1]], [gx, gy], [gx + d[0], gy + d[1]]], swell(0.5, 0.12), { n: 2 })), '#ffffff', { clip: W });
    }
    P.detail(ell(gx, gy, ir * 0.12, ir * 0.12), '#ffffff', { clip: W });
    P.detail(ell(ix - o * ir * 0.4, iy + ry * 0.38, ir * 0.13, ir * 0.13), rgba('#ffffff', 0.9), { clip: W });
  }
  // the shade the lid casts across the top of the eye
  P.detail(poly(ribbon(top, () => E.h * 0.2, { n: 1 })), rgba(EY.dk, 0.24), { clip: W, blur: 0.7 });
  // ---- the lash line: soft, a little thicker toward the outer corner, a short flick past it; two small lashes ----
  const N = top.length;
  const th = (u) => 0.55 + 0.95 * u + 0.25 * Math.sin(Math.PI * u);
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
  const flick = [[[1.1, -0.3], 0.6], [[1.9, -0.8], 0.3], [[2.3, -1.2], 0.04]];
  for (const [[dx, dy], k] of flick) {
    lashMid.push([e0[0] + o * dx, e0[1] + dy]);
    lashW.push(tE * k);
  }
  P.detail(bandOf(lashMid, lashW), lin(E.inner[0], 0, E.outer[0], 0, [[0, mixHex(T.LASH, SK.deep, 0.45)], [0.3, T.LASH], [1, T.LASH]]));
  for (const [u, len, rise, w0] of [[0.76, 1.6, 1.7, 0.46], [0.9, 1.9, 1.5, 0.5]]) {
    const i = Math.round(u * (N - 1));
    const n = normalAt(top, i, o);
    kidLash(P, [top[i][0] + n[0] * lashW[i] * 0.7, top[i][1] + n[1] * lashW[i] * 0.7], o, len, rise, w0);
  }
  P.detail(poly(ribbon(lashMid.slice(Math.round(N * 0.35), N - 1), swell(0.2, 0.01), { n: 1 })), rgba('#9aa2e0', 0.4), { blur: 0.15 });
  // the lower lid, its waterline, the inner corner, one tiny lower lash
  P.stroke(cr(E.bot.slice(0, 4), false, 4), rgba(SK.deep, 0.55), 0.4);
  P.detail(poly(ribbon(cr(E.bot.slice(1, 4), false, 4).map(([px, py]) => [px, py - 0.3]), swell(0.3, 0.02), { n: 1 })), rgba('#ffffff', 0.34));
  P.detail(ell(E.inner[0] + o * 0.6, E.inner[1] - 0.1, 0.85, 0.55), rgba('#f6b0c4', 0.7));
  const p0 = bot[Math.round(0.2 * (bot.length - 1))];
  P.detail(poly(ribbon([p0, [p0[0] + o * 0.4, p0[1] + 0.8], [p0[0] + o * 0.7, p0[1] + 1.3]], (v) => 0.36 * (1 - v) + 0.03, { n: 3, caps: false })), rgba(T.LASH, 0.6));
}
// Shut eyes: down (a blink), happy (^ ^), squeeze (> <, a brain freeze or a hurt), dizzy.
function closedEye(P, x, y, o, kind, grow = 1) {
  const w = 13;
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
// Her brows: short and soft, a rounded inner end tapering out. b raised + / drawn down -; pinch: the inner ends down
// (cross); worry: the inner ends up.
function brows(P, clip, b, pinch = 0, worry = 0) {
  const { HR } = T;
  for (const [x, o] of EYES) {
    const y0 = EYE_Y - 11 - b * 1.4;
    const inner = [x - o * 4.6, y0 + 0.6 + pinch * 2.8 - worry * 2.6];
    const peak = [x + o * 0.4, y0 - 0.7 + pinch * 0.6 - worry * 0.5];
    const tail = [x + o * 5, y0 + 0.9 - pinch * 0.9 + worry * 1];
    const line = cr([inner, [x - o * 2.2, y0 - 0.4], peak, [x + o * 3, y0 - 0.1], tail], false, 6);
    const shape = poly(ribbon(line, (u) => (u < 0.15 ? lerp(1.1, 1.3, u / 0.15) : lerp(1.3, 0.3, ((u - 0.15) / 0.85) ** 1.2)), { n: 1 }));
    P.detail(shape, lin(inner[0], 0, tail[0], 0, [[0, HR.sh2], [1, mixHex(HR.sh1, HR.base, 0.3)]]), { clip });
  }
}
// Her mouth: small, a child's. w half the width, jaw how open, cL/cR each corner up + or down -, dx pushed aside, mew
// (a cat's "w"), teeth, tongue (how much shows; lick: out over her lip).
const MOUTH_Y = 15.6;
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
  if (M.lick) {
    // the tip of her tongue out over her lip, licking her ice
    const tg = poly(cr([[dx + 0.2, y + 0.2], [dx + 2.6, y + 0.4], [dx + 2.8, y + 2.4], [dx + 1.4, y + 3.2], [dx + 0.2, y + 2.2]], true, 4));
    P.detail(tg, lin(0, y, 0, y + 3.2, [[0, SK.tongue], [1, mixHex(SK.tongue, SK.lipDk, 0.25)]]), { clip, stroke: rgba(SK.lipDk, 0.7), slw: 0.35 });
    P.stroke([[dx + 1.5, y + 0.8], [dx + 1.5, y + 2.2]], rgba(SK.lipDk, 0.35), 0.25, { clip });
  }
  P.stroke(cr(line, false, 5), rgba(SK.lipDk, 0.85), 0.45, { clip });
}
const MOUTHS = {
  smile: { w: 2.6, cL: 0.7, cR: 0.8 },
  mew: { w: 2.4, mew: true },
  flat: { w: 2.2, cL: -0.1, cR: -0.1 },
  pout: { w: 1.7, cL: -0.3, cR: -0.1, dx: 0.6 },
  frown: { w: 2.6, cL: -1.1, cR: -1 },
  grin: { w: 3, jaw: 0.5, cL: 0.9, cR: 1, teeth: 0.8 },
  lick: { w: 2.4, cL: 0.4, cR: 0.6, lick: true },
  o: { w: 1.5, jaw: 0.55 },
  brr: { w: 3, jaw: 0.32, cL: -0.4, cR: -0.2, teeth: 1 },
  shout: { w: 3.4, jaw: 1.25, cL: -0.6, cR: -0.5, teeth: 1, tongue: 1 },
  wave: { w: 2.4, cL: -0.3, cR: 0.3 },
  // (a small round hum, lips barely parted)
  hum: { w: 1.3, jaw: 0.2 },
  'say-m': { w: 2.2 },
  'say-s': { w: 2, jaw: 0.3, teeth: 1 },
  'say-a': { w: 2.2, jaw: 0.66 },
  'say-o': { w: 1.4, jaw: 0.52 },
  'say-e': { w: 2.6, jaw: 0.32, teeth: 1 },
};
// Each expression: eye (lid lowered, bot lower lid up, look, wide, ik iris size) or closed; mouth; brow (raised + /
// down -), pinch, worry; blush. Her rest is cheery.
const EXPR = {
  cheery: { eye: { lid: 0.04, look: [0.1, 0.02] }, mouth: 'smile', brow: 0.2, blush: 0.7 },
  grin: { eye: { lid: 0.1, bot: 0.16, look: [0.12, 0] }, mouth: 'grin', brow: 0.4, blush: 0.8 },
  lick: { closed: 'happy', mouth: 'lick', brow: 0.3, blush: 0.85 },
  slurp: { eye: { lid: 0.2, look: [0.22, 0.3] }, mouth: 'o', brow: 0.2, blush: 0.7 },
  brainfreeze: { closed: 'squeeze', mouth: 'brr', brow: 0.9, worry: 1, blush: 0.9 },
  surprised: { eye: { lid: 0, wide: 1.08, ik: 0.86 }, mouth: 'o', brow: 1.1, blush: 0.6 },
  pout: { eye: { lid: 0.2, look: [-0.22, 0.04] }, mouth: 'pout', brow: -0.3, pinch: 0.6, blush: 0.85 },
  cross: { eye: { lid: 0.3, bot: 0.12 }, mouth: 'frown', brow: -0.6, pinch: 1, blush: 0.7 },
  shout: { eye: { lid: 0.16, ik: 0.9 }, mouth: 'shout', brow: -0.6, pinch: 1, blush: 0.9 },
  content: { closed: 'happy', mouth: 'mew', brow: 0.3, blush: 0.8 },
  hurt: { closed: 'squeeze', mouth: 'wave', brow: 0.8, worry: 1, blush: 0.6 },
  dizzy: { closed: 'dizzy', mouth: 'wave', brow: 0.5, worry: 0.6, blush: 0.6 },
  // (her walk and her idle, 2026-12-11, the player: "could have more emotions while walking or ideling": gazing down at
  // her ice, adoring it; humming to herself, eyes shut; looking up at the falling snow; giggling to herself; a glance
  // back over her shoulder; proud of herself)
  peek: { eye: { lid: 0.2, look: [0.3, 0.55] }, mouth: 'smile', brow: 0.45, blush: 0.95 },
  hum: { closed: 'happy', mouth: 'hum', brow: 0.35, blush: 0.8 },
  curious: { eye: { lid: 0, wide: 1.04, look: [0.2, -0.5] }, mouth: 'hum', brow: 0.9, blush: 0.6 },
  giggle: { closed: 'happy', mouth: 'grin', brow: 0.55, blush: 1 },
  glance: { eye: { lid: 0.08, look: [-0.5, 0.05] }, mouth: 'smile', brow: 0.3, blush: 0.7 },
  proud: { eye: { lid: 0.34, bot: 0.12, look: [0.12, 0] }, mouth: 'smile', brow: 0.55, blush: 0.85 },
  // (her blink's shut eye: drawn with the open face's own mouth and brows, facePiece's blink)
  blink: { closed: 'down', mouth: 'smile' },
};
export const FACES = Object.keys(EXPR).filter((n) => n !== 'blink');

// ---------- Hair: a short pixie cut, layered, its ends flicking out, a messy fringe and one cowlick ----------
// Each style: its back (behind her head), its front clumps (over her face, painted together so their lines stay
// inside them), its hairline `edge` (left to right, under the crown), its ring of shine, and its own extras.
const hairFillOf = (R) => (ctx) => {
  const g = ctx.createLinearGradient(0, -34, 0, 34);
  g.addColorStop(0, mixHex(R.base, R.lt, 0.4));
  g.addColorStop(0.35, R.base);
  g.addColorStop(0.72, mixHex(R.base, R.sh1, 0.45));
  g.addColorStop(1, mixHex(R.base, R.sh1, 0.75));
  return g;
};
const backMass = (P, R, pts) => {
  const mass = poly(cr(pts, true, 5));
  P.add(mass, lin(0, -36, 0, 54, [[0, mixHex(R.base, R.sh1, 0.45)], [0.6, mixHex(R.sh1, R.sh2, 0.35)], [1, mixHex(R.sh1, R.sh2, 0.7)]]), true, { lc: R.out });
  // the deep shade under her head, where the hair falls behind her neck, and the snow's mint glow on the ends
  P.detail(ell(0, 22, 18, 10), rad(0, 22, 18, [[0, rgba(R.deep, 0.5)], [1, rgba(R.deep, 0)]]), { clip: mass, blur: 1.2 });
  P.detail(mass, lin(0, 10, 0, 54, [[0, rgba(R.mint, 0)], [1, rgba(R.mint, 0.4)]]), { clip: mass, blur: 0.6 });
  return mass;
};
const crownOf = (P, R, edge, top = -34) => {
  const e0 = edge[0];
  const e1 = edge[edge.length - 1];
  const crown = [[e1[0] + 3, e1[1] - 4], [24, -15], [20.6, -25.4], [12, top + 3.6], [0, top], [-12, top + 3.6], [-20.6, -25.4], [-24, -15], [e0[0] - 3, e0[1] - 4]];
  const cap = poly(cr([...edge, ...crown], true, 5));
  P.add(cap, lin(0, top, 0, 4, [[0, mixHex(R.base, R.lt, 0.45)], [0.5, R.base], [1, mixHex(R.base, R.sh1, 0.45)]]), true, { lc: R.out });
  P.detail(cap, lin(-25, 0, 25, 0, [[0, rgba(R.sh1, 0.55)], [0.3, rgba(R.sh1, 0)], [0.75, rgba(R.sh1, 0)], [1, rgba(R.sh1, 0.3)]]), { clip: cap });
  const arcY = (dx) => -24 + 6 * (dx / 20) ** 2;
  const band = [];
  for (let k = 0; k <= 36; k++) band.push([-18 + k, arcY(-18 + k)]);
  const fade = (a, col) => lin(-18, 0, 18, 0, [[0, rgba(col, 0)], [0.2, rgba(col, a)], [0.8, rgba(col, a)], [1, rgba(col, 0)]]);
  P.detail(poly(cr(ribbon(band, () => 3.6, { n: 1 }), true, 2)), fade(0.5, R.hi), { clip: cap, blur: 0.8 });
  P.detail(poly(cr(ribbon(band, () => 1, { n: 1 }), true, 2)), fade(0.7, '#ffffff'), { clip: cap, blur: 0.3 });
  P.band(cap, [[4, top + 0.6], [12, top + 3.4], [19, -25]], swell(1.2, 0.05), rgba(R.rim, 0.7), { blur: 0.35 });
  return cap;
};
// (the player's pick, 2026-12-11: "hair b" of four samples; A round bob, C side ponytail, D long waves retired. The
// switch stays so the studio's tools can show her hair; one style is left in it)
export const HAIR_STYLES = {
  // B: a short pixie cut, layered, the ends flicking out at her cheeks and nape, a messy fringe of uneven locks and
  // one cowlick sticking up off her crown
  B: {
    label: 'B  pixie flicks, a cowlick',
    edge: [[-20.4, -2], [-18.4, -10], [-13.4, -16], [-7, -19.6], [0, -20.6], [7, -19.6], [13.4, -16], [18.4, -10], [20.4, -2]],
    back(P, R) {
      backMass(P, R, [[0, -36], [14, -34], [24, -26], [27, -12], [27, 0], [29.4, 9], [24, 7], [22, 14], [14, 12], [0, 10], [-14, 12], [-22, 14], [-24, 7], [-29.4, 9], [-27, 0], [-27, -12], [-24, -26], [-14, -34]]);
      // (the layered nape: short locks flicking out under the back of her head, each side, painted as one with their
      // shine)
      const nape = [-1, 1].flatMap((s) => [
        clump([[s * 14, -4], [s * 17, 4], [s * 18.4, 10], [s * 22, 15.6]], (u) => taper(6.6, 0.7, 0.3)(u), -s),
        clump([[s * 6, -2], [s * 7.6, 6], [s * 8.4, 11], [s * 11, 16]], (u) => taper(6, 0.7, 0.3)(u), -s),
      ]);
      paintGroup(P, R, nape, { mass: true, lines: true, fill: hairFillOf(R) });
      shine(P, nape, 4, 24, 0.06, R.hi);
    },
    front: () => [
      clump([[-18, -18], [-22.4, -6], [-22.6, 4], [-25.6, 11]], (u) => taper(8.4, 0.8, 0.3)(u), 1),
      clump([[-14, -20], [-18.6, -8], [-19, 2], [-21.4, 8]], (u) => taper(6.4, 0.8, 0.3)(u), 1),
      clump([[18, -18], [22.4, -6], [22.6, 4], [25.6, 11]], (u) => taper(8.4, 0.8, 0.3)(u), -1),
      clump([[14, -20], [18.6, -8], [19, 2], [21.4, 8]], (u) => taper(6.4, 0.8, 0.3)(u), -1),
      // the fringe: four locks of different widths and lengths, their tips flicking a little apart; long, down past
      // her brows to just over her eyes (player, 2026-12-11: "longer bangs")
      clump([[-2, -30], [-8, -24], [-12.6, -16], [-15.6, -9], [-17.6, -3.4], [-19.6, -0.6]], 7.2, 1, 0.9, 2),
      clump([[0, -30], [-2, -22], [-3.4, -13], [-5, -5.6], [-7, -1.4]], 7.6, 1, 0.9, 2),
      clump([[2, -30], [5, -22], [6.8, -13], [6.8, -4.6], [5.6, 0.4]], 8.6, -1, 0.9, 2),
      clump([[4, -30], [10, -24], [14.4, -16], [16.8, -9.4], [18.4, -4], [20.4, -1.6]], 7, -1, 0.9, 2),
    ],
    // (the cowlick, over the crown)
    extra(P, R) {
      const c = [clump([[0.6, -32], [-0.4, -37.4], [2.6, -41.6], [7, -41]], (u) => taper(3.6, 0.5, 0.3)(u), -1)];
      paintGroup(P, R, c, { lines: true, fill: hairFillOf(R) });
    },
    ring: -19,
  },
};
export const HAIR = { style: 'B' };
const HS_ = () => HAIR_STYLES[HAIR.style] ?? HAIR_STYLES.B;

// ---------- Her kasa, pushed back behind her head ----------
const KASA = { x: 1.4, y: -19, rx: 33, ry: 28.5, rot: -0.1, apex: [-0.6, -23.4] };
const STRAW = { hi: '#fff4cc', lt: '#f8dc96', base: '#eec06a', sh: '#cf9746', deep: '#a86e30', out: '#8a5628' };
function kasaPiece() {
  return piece('sg2:kasa', [-46, -76, 46, 20], (P) => {
    const { x, y, rx, ry, rot, apex } = KASA;
    const rim = ell(x, y, rx, ry, rot);
    // the woven underside: in its own shade, deepest up into the cone, lit along the rim on the upper right
    P.add(rim, rad(apex[0], apex[1], rx * 1.05, [[0, STRAW.deep], [0.35, STRAW.sh], [0.8, STRAW.base], [1, STRAW.lt]]), true, { lc: STRAW.out });
    // the weave: rings round the cone, and the spokes of the frame running out from its point
    for (const k of [0.28, 0.46, 0.64, 0.8]) {
      const cx = lerp(apex[0], x, k);
      const cy = lerp(apex[1], y, k);
      P.detail(ell(cx, cy, rx * k, ry * k, rot), 'rgba(0,0,0,0)', { clip: rim, stroke: rgba(STRAW.deep, 0.55), slw: 0.45 });
      P.detail(ell(cx, cy - 0.7, rx * k, ry * k, rot), 'rgba(0,0,0,0)', { clip: rim, stroke: rgba(STRAW.hi, 0.35), slw: 0.35 });
    }
    for (let i = 0; i < 16; i++) {
      const an = (i / 16) * TAU + 0.1;
      const e = [x + Math.cos(an) * rx * 0.94, y + Math.sin(an) * ry * 0.94];
      P.stroke([apex, lerp2(apex, e, 0.5), e], rgba(STRAW.deep, 0.35), 0.35, { clip: rim });
    }
    // its bound rim: a lighter band round the edge, lit at the top right
    P.detail(rim, 'rgba(0,0,0,0)', { clip: rim, stroke: rgba(STRAW.lt, 0.9), slw: 3.2 });
    P.detail(rim, 'rgba(0,0,0,0)', { clip: rim, stroke: rgba(STRAW.deep, 0.5), slw: 0.5, blur: 0.2 });
    P.band(rim, [[x + 4, y - ry + 0.6], [x + 22, y - ry * 0.72], [x + rx - 0.8, y - 4]], swell(1.6, 0.1), rgba(STRAW.hi, 0.85), { blur: 0.4 });
    // the snow heaped on its top, soft and round, a cold blue shade under it where it sits on the straw
    // (sitting down into the rim's top edge, a little of it spilling over the edge on each side)
    const snow = poly(cr([[-21, -40.6], [-15.6, -47], [-6, -50.2], [4, -50.6], [12.4, -48.2], [18.6, -42.6], [17.4, -39.2], [10, -41.4], [2, -42.6], [-6, -42.2], [-14, -39.4]], true, 5));
    P.add(snow, lin(0, -54, 0, -42, [[0, '#ffffff'], [0.6, '#f0f6ff'], [1, '#c4d6f2']]), true, { lc: '#7f98c8' });
    P.detail(ell(-3, -48.4, 9, 1.8, -0.04), rgba('#ffffff', 0.9), { clip: snow, blur: 0.5 });
    for (const [sx, sy, r] of [[-12, -43.6, 0.5], [8, -46.2, 0.45], [-2, -45.4, 0.4], [13, -43.8, 0.35]]) P.detail(ell(sx, sy, r, r), rgba('#a8c4ee', 0.8), { clip: snow });
    // a cocktail umbrella stuck in the snow, leaning out: a wooden stick, a pink and white paper top with fine ribs
    const base = [8, -48.2];
    const tip = [13.6, -61.2];
    P.stroke([base, lerp2(base, tip, 0.5), tip], '#c8955a', 0.9);
    P.stroke([[base[0] + 0.3, base[1]], [tip[0] + 0.3, tip[1]]], rgba('#ffe2b4', 0.7), 0.3);
    const ang = Math.atan2(tip[1] - base[1], tip[0] - base[0]) + Math.PI / 2;
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const top = [tip[0] + (tip[0] - base[0]) * 0.06, tip[1] + (tip[1] - base[1]) * 0.06];
    const W = 8.4;
    const rimL = [tip[0] - ux * W + (base[0] - tip[0]) * 0.22, tip[1] - uy * W + (base[1] - tip[1]) * 0.22];
    const rimR = [tip[0] + ux * W + (base[0] - tip[0]) * 0.22, tip[1] + uy * W + (base[1] - tip[1]) * 0.22];
    const ribs = [];
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      const p0 = lerp2(rimL, rimR, u);
      const sag = Math.sin(u * Math.PI) * 1.4;
      ribs.push([p0[0] + (base[0] - tip[0]) * 0.05 * sag, p0[1] + (base[1] - tip[1]) * 0.05 * sag]);
    }
    const shade = poly(cr([top, ...ribs], true, 2));
    P.add(shade, '#ffffff', true, { lc: '#c2507a', lw: LWD * 0.8 });
    for (let i = 0; i < 6; i += 2) {
      P.detail(poly([top, ribs[i], ribs[i + 1]]), lin(top[0], top[1], ribs[i][0], ribs[i][1], [[0, '#ff8fb4'], [1, '#ff5f92']]), { clip: shade });
    }
    for (const r of ribs) P.stroke([top, r], rgba('#c2507a', 0.45), 0.25, { clip: shade });
    P.detail(ell(top[0], top[1], 0.8, 0.8), '#ffd86a');
  }, { out: STRAW.out, lw: LWD });
}
const lerp2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
// her kasa's coral cord, from behind her jaw on each side to a little bow under her chin
function cordPiece() {
  return piece('sg2:cord', [-24, 8, 24, 32], (P) => {
    const C = '#ff9a86';
    const CD = '#c2544c';
    for (const sd of [-1, 1]) {
      const line = cr([[sd * 18.4, 13.4], [sd * 14, 20.4], [sd * 7, 24.4], [sd * 1.2, 25.4]], false, 6);
      P.stroke(line, CD, 1.3);
      P.stroke(line, C, 0.8);
    }
    // the bow: two soft loops and two short tails
    for (const sd of [-1, 1]) {
      const loop = poly(cr([[0, 25.4], [sd * 2.6, 23.6], [sd * 3.8, 25], [sd * 2.8, 26.8]], true, 4));
      P.add(loop, C, true, { lc: CD, lw: LWD * 0.7 });
      P.stroke([[0, 25.6], [sd * 1.2, 27.8], [sd * 2, 29.6]], CD, 1.1);
      P.stroke([[0, 25.6], [sd * 1.2, 27.8], [sd * 2, 29.6]], C, 0.65);
    }
    P.add(ell(0, 25.5, 1.1, 1), C, true, { lc: CD, lw: LWD * 0.7 });
  }, { out: '#c2544c', lw: LWD });
}

function backPiece() {
  const { HR } = T;
  return piece(`sg2:back:${HAIR.style}`, [-50, -62, 50, 62], (P) => HS_().back(P, HR), { out: HR.out, lw: LWD });
}
function frontPiece() {
  const { HR } = T;
  const st = HS_();
  return piece(`sg2:front:${HAIR.style}`, [-34, -50, 34, 44], (P) => {
    crownOf(P, HR, st.edge, -34);
    if (st.extra) st.extra(P, HR, 'under');
    const cl = st.front();
    paintGroup(P, HR, cl, { fill: hairFillOf(HR), edge: HEAD(), lines: true });
    shine(P, cl, st.ring, 22, 0.06, HR.hi);
  }, { out: HR.out, lw: LWD });
}

// ---------- Her face ----------
// (`lsx`: the way she faces, 1 to -1, eased through 0 as she turns to face us: only her glance turns with her)
export function facePiece(name, blink = false, say = null, lsx = 1, close = 0, grow = 1) {
  const ex0 = EXPR[name] ?? EXPR.cheery;
  // (Named only by what changes the picture, so one face is never painted twice under two names: her glance turns
  // only open eyes that glance (`look`), lids close only open eyes, a shut eye grows only while shut. The speed check,
  // 2026-12-13: on her first visit to Frozen Peak about a third of her new faces were repeats.)
  const shut = Boolean(blink || ex0.closed);
  if (shut || !ex0.eye?.look) lsx = 1;
  if (shut) close = 0;
  else grow = 1;
  const ex = lsx !== 1 && ex0.eye?.look ? { ...ex0, eye: { ...ex0.eye, look: [ex0.eye.look[0] * lsx, ex0.eye.look[1]] } } : ex0;
  const { SK } = T;
  return piece(`sg2:face:${EYE.style}:${HAIR.style}:${name}:${blink ? 1 : 0}:${say ?? ''}:${lsx}:${close}:${grow}`, [-24, -26, 24, 26], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -22, 0, 22, [[0, SK.hi], [0.5, SK.base], [1, mixHex(SK.base, SK.sh1, 0.55)]]), true, { stroke: rgba(SK.deep, 0.26), slw: 0.5 });
    // lit from the upper right: the forehead and that cheek in light, the shade down the far side and under the jaw,
    // a cool snow-light up the far jaw
    P.glow(head, 7, -6, 22, SK.hi, 0.6);
    P.band(head, [[-19.4, -8], [-20, 2], [-18.6, 11], [-13.6, 17.6]], swell(3.4, 0.3), rgba(SK.sh1, 0.6), { blur: 1.2 });
    for (const sd of [-1, 1]) P.band(head, [[sd * 19, 9], [sd * 16, 15], [sd * 11, 19], [sd * 5, 20.8]], swell(2, 0.2), rgba(SK.sh1, sd < 0 ? 0.5 : 0.28), { blur: 1.1 });
    P.band(head, [[-19.6, 4], [-18.4, 11], [-14, 16.6]], swell(0.9, 0.1), rgba(SK.cold, 0.7), { blur: 0.5 });
    P.detail(ell(0.6, 19.6, 3, 1.3), rad(0.6, 19.6, 3, [[0, rgba(SK.hi, 0.8)], [1, rgba(SK.hi, 0)]]), { clip: head });
    // the hair's shadow on her forehead and cheeks
    castOnFace(P, HS_().front(), head, rgba(SK.sh2, 0.5));
    P.band(head, [[19.8, -4], [19.8, 6], [17.6, 12.6], [13.4, 17.4]], swell(1, 0.1), rgba('#fff8f4', 0.85), { blur: 0.5 });
    // her cold-rosy cheeks: big round blush low on each, a little light on top
    for (const [bx] of EYES) {
      P.detail(ell(bx * 1.18, 13.2, 5.2, 3, bx > 0 ? -0.1 : 0.1), rgba(SK.blush, ex.blush * 0.6), { clip: head, blur: 1.4 });
      P.detail(ell(bx * 1.18 + 1.6, 12.2, 0.7, 0.45), rgba('#ffffff', 0.6 * ex.blush), { clip: head, blur: 0.2 });
    }
    const kind = blink ? 'down' : ex.closed;
    for (const [x, o] of EYES) {
      if (kind) closedEye(P, x, EYE_Y, o, kind, grow);
      else openEye(P, head, x, EYE_Y, o, close > 0 ? { ...ex.eye, close } : ex.eye);
    }
    brows(P, head, ex.brow ?? 0, ex.pinch ?? 0, ex.worry ?? 0);
    // her nose: a small button, a soft shade under it and a cold-pink tip
    P.detail(ell(0.3, 11.6, 1.6, 0.6), rgba(SK.sh2, 0.5), { clip: head, blur: 0.5 });
    P.detail(ell(0.6, 10.6, 1.3, 0.9), rgba(SK.nose, 0.4), { clip: head, blur: 0.4 });
    P.detail(ell(0.9, 10.2, 0.6, 0.4), rgba('#ffffff', 0.85), { clip: head, blur: 0.15 });
    lips(P, head, MOUTHS[say ?? ex.mouth] ?? MOUTHS.smile);
  }, { out: T.out, lw: LWD });
}

// ---------- Drawing her head (in its own frame, its middle at the origin) ----------
// q: { face, mouth, lsx }
// (her hair and kasa on their springs (index.js `follow`): her back hair bending about her crown and twice down its
// length, her fringe twice down its length, her kasa rocking on its cord about the back of her neck and bobbing; q.hair
// the angles, radians, + swinging back)
const bent = (ctx, pc, mode, flash, joints, chain) => bendPiece(ctx, (y0, y1) => drawPieceRows(ctx, pc, mode, flash, y0, y1), joints, chain, pc.box[1] - 4, pc.box[3] + 4);
const BACK_J = [[0, -22], [0, 8], [0, 30]];
const FRONT_J = [[0, -30], [0, -12], [0, 6]];
const KASA_PIVOT = [0, 6];
export function drawHeadBack(ctx, a, mode, q, flash) {
  const h = q?.hair;
  if (h && (h.kasa || h.kasaY)) {
    ctx.save();
    ctx.translate(0, h.kasaY ?? 0);
    aboutPivot(ctx, KASA_PIVOT[0], KASA_PIVOT[1], h.kasa ?? 0);
    drawPiece(ctx, kasaPiece(), mode, flash);
    ctx.restore();
  } else drawPiece(ctx, kasaPiece(), mode, flash);
  if (h) bent(ctx, backPiece(), mode, flash, BACK_J, h.back);
  else drawPiece(ctx, backPiece(), mode, flash);
}
const frontHair = (ctx, q, mode, flash) => (q?.hair ? bent(ctx, frontPiece(), mode, flash, FRONT_J, q.hair.front) : drawPiece(ctx, frontPiece(), mode, flash));
export function drawHeadFront(ctx, a, mode, q, flash) {
  const f = FACES.includes(q.face) ? q.face : 'cheery';
  // her blink and her face changes (the face kit's swap rule): the lids close on the open eye, then in one frame the
  // shut eye takes over, growing from a line to its curve
  const st = a.mo ? (a.mo.sgFace ??= {}) : (a.sgFace ??= {});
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
  drawPiece(ctx, facePiece(name, blinkShut, q.mouth ?? null, q.lsx ?? 1, close, grow), mode, flash);
  // (the hair's outline over her face first, in the fill pass, the face's fill having covered it there)
  if (mode === 'fill') {
    ctx.save();
    ctx.clip(HEAD());
    frontHair(ctx, q, 'line', 0);
    ctx.restore();
  }
  frontHair(ctx, q, mode, flash);
  drawPiece(ctx, cordPiece(), mode, flash);
}

// Her head card (tests/human-heads.test.js): what her head is meant to be, measured against the best bosses'.
export const HEAD_CARD = {
  id: 'snowgirl',
  face: /^sg2:face:[^:]+:[^:]+:cheery:0:/,
  head: /^sg2:face:/,
  hair: /^sg2:(back|front):/,
  eyes: EYES.map(([x]) => [x, EYE_Y]),
  shape: { cheeks: 'low', words: 'a child\'s snow dumpling: cheeks full and round low, a small soft chin' },
  eye: { family: 'round', turn: 'up', glint: 'snowflake', open: (() => { const E = eyeShape(EYES[1][0], EYE_Y, 1, {}); return [...E.top, ...E.bot]; })() },
  colours: { skin: T.SK.base, hair: T.HR.base, hairShadow: T.HR.sh2 },
  faces: FACES,
  facePiece: (name) => facePiece(name),
  // (her tongue shows only licking her ice and shouting)
  tongue: { dark: T.SK.tongue, faces: ['lick', 'shout'] },
  // (the top of her coat's fur collar, round her neck: the posture test)
  collar: /^sg2:collar$/,

};
