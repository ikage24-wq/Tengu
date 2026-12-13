// The new Yuki-onna's head (2026-12-10, the full remake, "Same characters, new build"; the player picked: she floats,
// a young woman of about twenty, a sleepy holiday mood). Painted with the bosses' fine painting kit
// (render/bossart/kit.js, render/bossart/hair.js) in her own design units (her face about 40 wide, its middle at the
// origin), one light from the upper right. Chanterelle is the bar for the look's finish (the player: "almost a perfect
// human like boss/monster in terms of look"); nothing of it is another character's.
//   face   young and soft: a smooth round forehead, the cheeks full high up, the sides running nearly straight past
//          the eyes and turning in late to a short soft chin; snow-white skin, and the joke: a snow woman on the beach
//          got a little sunburnt, a soft pink across her nose and cheeks
//   eyes   always half asleep: lazy droopy eyes (tareme, the outer corners low), snow white with a grey-blue depth and
//          ring and a warm glow of sun round the small pupil (white picked 2026-12-10, "both white"), a coral-peach wash on the lids (the summer she's chasing), soft lashes drooping out at the corners
//          (the player's pick of four, 2026-12-10: "eye a")
//   brows  slim, soft, relaxed, fading to ice at the tails, a frost twinkle above each (picked: "A frost tip")
//   lips   small and natural, a soft pink
//   hair   snow white with strong cool blue-lilac shadows (picked 2026-12-10, "both white"), in a hime cut, the snow woman's classic: a heavy straight
//          fringe just above her brows, side locks cut level at her jaw, long straight hair cut level down her back (the
//          player's pick of four: "hair b")
//   on her sunglasses pushed up on her head, a coral hibiscus
import { cr, poly, ribbon, sideOf, swell, taper, rgba, mixHex, lin, rad, ell, piece, drawPiece, hlock, lerp, star4, TAU } from '../bossart/kit.js';
import { castOnFace } from '../bossart/hair.js';
import { blinker, closeLids, faceSwitch } from '../bossart/face.js';

export const G = 0.56;
const BIGK = 1.3;
const LWD = 2 / (1.3 * G) / BIGK;

export const T = {
  out: '#9a86b4',
  SK: { hi: '#ffffff', base: '#fbf9ff', sh1: '#ebe6f8', sh2: '#d4cdec', deep: '#ab9fd0', blush: '#ff9eb4', burn: '#ff8f9c', lip: '#f08aa2', lipDk: '#b84a6c', mouth: '#5c1c38', tongue: '#ff93ac' },
  // (snow white, strong cool blue-lilac in the shade: light hair, hue-shifted shadows, never flat; outlined in its
  // own deep blue-lilac, never the skin's ink)
  HR: { hi: '#ffffff', lt: '#fafcff', base: '#e7effb', sh1: '#bac8ec', sh2: '#949ed9', deep: '#6575b6', rim: '#ffffff', out: '#7d8ac6' },
  LASH: '#3c2f6a',
  SHADOW: '#ffb39c',
};
// Her colours: white hair and white eyes, picked by the player (2026-12-10: "can we test with white hair color and
// white eyes", then D of four samples, "both white"; the lilac hair and the ice-blue eyes retired). The switch stays
// (COLOR_STYLES, COLOR) so the studio's tools can show her colours; one style is left in it.
export const COLOR_STYLES = { D: { label: 'D  white hair and white eyes' } };
export const COLOR = { style: 'D' };

// ---------- Her face shape ----------
const HEAD_PTS = (() => {
  const upR = [[0, -24], [11.4, -22.6], [17.6, -17], [20, -8], [20.2, 1.5]];
  // (her cheeks soft and full low, rounding into a small chin, 2026-12-11: her own head, not Chanterelle's or Lady
  // Marigold's; the head check)
  const lowR = [[20.2, 8.4], [19.2, 14.6], [16.4, 19.8], [11.2, 23.2], [5.6, 24.9], [1.6, 25.3]];
  const lowL = lowR.map(([x, y]) => [-x, y]).reverse();
  const upL = upR.slice(1).map(([x, y]) => [-x, y]).reverse();
  return cr([...upR, ...lowR, [0, 25.3], ...lowL, ...upL], true, 3);
})();
export const HEAD = () => poly(HEAD_PTS);

// ---------- Eyes (the player's pick, 2026-12-10: A of four samples; the others retired) ----------
// The switch stays (EYE_STYLES, EYE) so the studio's tools can show her eyes; one style is left in it.
const IRIS = {
  // (white: snow-white irises, a soft grey-blue depth at the top and a grey-blue ring, a small slate pupil)
  snow: { dk: '#6f7fac', mid: '#b2c0e2', base: '#e4ecfa', lt: '#ffffff', pupil: '#3b4672', ring: '#7787b8', warm: '#ffe4ae' },
};
export const EYE_STYLES = {
  A: { label: 'A  lazy droop, snow white with a sun glow', shape: 'droop', iris: IRIS.snow, look: 'snow', glint: 'round', lash: 'down', ir: 1, lidK: 1 },
};
export const EYE = { style: 'A' };
const ES = () => EYE_STYLES[EYE.style] ?? EYE_STYLES.A;
const EYE_Y = 6.6;
const EYES = [[-9.4, -1], [9.4, 1]];

function eyeShape(x, y, o, sp) {
  const E = eyeShape0(x, y, o, sp);
  // (a lid lowered past the lower lid lies along it: a shut eye, never a fold)
  const botR = E.bot.slice().reverse();
  E.top = E.top.map(([px, py], i) => [px, Math.min(py, botR[i][1] - 0.04)]);
  return E;
}
function eyeShape0(x, y, o, sp) {
  const w = 12.6;
  const h = 12.6 * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const b = (sp.bot ?? 0) * h;
  const X = (k) => x + o * w * k;
  // droop: the inner corner a little high, the outer corner low, the lid's arc highest toward the inside
  const inner = [X(-0.5), y - h * 0.06];
  const outer = [X(0.56), y + h * 0.14];
  const top = [inner, [X(-0.32), y - h * 0.4 + L * 0.85], [X(0.02), y - h * 0.48 + L], [X(0.36), y - h * 0.34 + L * 0.85], outer];
  const bot = [outer, [X(0.36), y + h * 0.4 - b], [X(0), y + h * 0.46 - b], [X(-0.34), y + h * 0.34 - b], inner];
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
// one soft lash: from a point on the lash line, curving out (and down, out or up), thinning to a clean point
const softLash = (P, p0, o, len, rise, w0) => {
  const line = [p0, [p0[0] + o * len * 0.5, p0[1] - rise * 0.45], [p0[0] + o * len, p0[1] - rise]];
  P.detail(poly(ribbon(line, (u) => w0 * (1 - u) ** 1.3 + 0.04, { n: 6, caps: false })), T.LASH);
};

function openEye(P, clip, x, y, o, sp) {
  const E = eyeShape(x, y, o, sp);
  const st = ES();
  const EY = st.iris;
  const { SK } = T;
  const top = cr(E.top, false, 6);
  const bot = cr(E.bot, false, 6);
  const white = poly([...top, ...bot.slice(1)]);
  // her warm coral-peach lid wash, soft, deepest toward the outer corner
  P.detail(poly(ribbon(top.map(([px, py]) => [px, py - 2]), (u) => 2 + 2 * u ** 1.2, { n: 1 })), lin(E.inner[0], 0, E.outer[0], 0, [[0, rgba(T.SHADOW, 0.12)], [0.6, rgba(T.SHADOW, 0.36)], [1, rgba(T.SHADOW, 0.5)]]), { clip, blur: 1.1 });
  P.detail(white, lin(x, y - E.h * 0.5, x, y + E.h * 0.5, [[0, '#e6e3f6'], [0.4, '#ffffff'], [1, '#f7f6ff']]), { clip });
  // the iris (a sleepy eye's iris sits a touch low, under the heavy lid)
  const look = sp.look ?? [0, 0];
  const ir = 5.4 * (sp.ik ?? 1) * (st.ir ?? 1);
  const ix = x + look[0] * E.w * 0.5 + o * 0.2;
  const iy = y + look[1] * E.h * 0.5 + E.h * 0.08;
  const ry = ir * 1.1;
  const iris = ell(ix, iy, ir, ry);
  const W = [white];
  const WI = [white, iris];
  P.detail(iris, rad(ix, iy - ry * 0.55, ir * 1.45, [[0, EY.dk], [0.34, EY.mid], [0.7, EY.base], [1, EY.lt]]), { clip: W });
  P.detail(ell(ix, iy + ry * 0.46, ir * 0.82, ry * 0.42), rgba(EY.lt, 0.65), { clip: WI, blur: 0.55 });
  // a warm glow of sun round the pupil, fading out into the snow white (no rays), fine fibres light and dark in turn
  P.detail(ell(ix, iy + 0.3, ir * 0.7, ry * 0.7), rad(ix, iy + 0.3, ir * 0.7, [[0, rgba(EY.warm, 0.85)], [0.55, rgba(EY.warm, 0.4)], [1, rgba(EY.warm, 0)]]), { clip: WI, blur: 0.3 });
  for (let k = 0; k < 20; k++) {
    const an = (k / 20) * TAU + 0.13;
    P.stroke([[ix + Math.cos(an) * ir * 0.62, iy + Math.sin(an) * ry * 0.62], [ix + Math.cos(an) * ir * 0.9, iy + Math.sin(an) * ry * 0.9]], k % 2 ? rgba(EY.dk, 0.22) : rgba(EY.lt, 0.32), 0.2, { clip: WI });
  }
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: EY.ring, slw: 0.65 });
  // the pupil
  P.detail(ell(ix, iy + 0.3, ir * 0.4, ry * 0.46), rad(ix, iy + 0.1, ry * 0.5, [[0, EY.pupil], [0.72, EY.pupil], [1, EY.dk]]), { clip: W });
  // glints (on the lit side, high)
  const gx = ix + o * ir * 0.3;
  const gy = iy - ry * 0.4;
  P.detail(ell(gx, gy, ir * 0.28, ir * 0.26), '#ffffff', { clip: W });
  P.detail(ell(ix - o * ir * 0.4, iy + ry * 0.38, ir * 0.12, ir * 0.12), rgba('#ffffff', 0.9), { clip: W });
  // the shade the heavy lid and lashes cast across the top of the eye
  P.detail(poly(ribbon(top, () => E.h * 0.3, { n: 1 })), rgba(EY.dk, 0.42), { clip: W, blur: 0.6 });
  // ---- the lash line: soft, swelling a little toward the outer corner; her lashes at the corner ----
  const N = top.length;
  const th = (u) => 0.5 + 1 * u + 0.28 * Math.sin(Math.PI * u);
  const lashMid = [];
  const lashW = [];
  for (let i = 0; i < N; i++) {
    const n = normalAt(top, i, o);
    const t = th(i / (N - 1));
    lashMid.push([top[i][0] + n[0] * t * 0.5, top[i][1] + n[1] * t * 0.5]);
    lashW.push(t);
  }
  // (the line runs just past the corner, curling the way her lashes go)
  const e0 = lashMid[N - 1];
  const tE = lashW[N - 1];
  const tail = [[[1, 0.5], 0.55], [[1.7, 1.2], 0.25], [[2, 1.7], 0.04]];
  for (const [[dx, dy], k] of tail) {
    lashMid.push([e0[0] + o * dx, e0[1] + dy]);
    lashW.push(tE * k);
  }
  P.detail(bandOf(lashMid, lashW), lin(E.inner[0], 0, E.outer[0], 0, [[0, mixHex(T.LASH, SK.deep, 0.45)], [0.35, T.LASH], [1, T.LASH]]));
  const fan = [[0.7, 1.9, 0.4, 0.5], [0.84, 2.3, -0.3, 0.56], [0.96, 2.2, -1, 0.5]];
  for (const [u, len, rise, w0] of fan) {
    const i = Math.round(u * (N - 1));
    const n = normalAt(top, i, o);
    const p0 = [top[i][0] + n[0] * lashW[i] * 0.7, top[i][1] + n[1] * lashW[i] * 0.7];
    softLash(P, p0, o, len, rise, w0);
  }
  // the lash line's soft sheen
  const s0 = Math.round(N * 0.35);
  P.detail(poly(ribbon(lashMid.slice(s0, N - 1).map(([px, py], i) => {
    const n = normalAt(top, s0 + i, o);
    return [px + n[0] * lashW[s0 + i] * 0.28, py + n[1] * lashW[s0 + i] * 0.28];
  }), swell(0.2, 0.01), { n: 1 })), rgba('#a39ad8', 0.45), { blur: 0.15 });
  // the lid crease (low and soft: a young face), the lower lid, its waterline, the inner corner, two small lower
  // lashes toward the outer corner
  P.stroke(cr(E.top.slice(1, 5).map(([px, py]) => [px, py - 2]), false, 4), rgba(SK.deep, 0.5), 0.34);
  P.stroke(cr(E.bot.slice(0, 4), false, 4), rgba(SK.deep, 0.55), 0.38);
  P.detail(poly(ribbon(cr(E.bot.slice(1, 4), false, 4).map(([px, py]) => [px, py - 0.3]), swell(0.3, 0.02), { n: 1 })), rgba('#ffffff', 0.34));
  P.detail(ell(E.inner[0] + o * 0.6, E.inner[1] - 0.1, 0.85, 0.55), rgba('#f6b0c4', 0.7));
  for (const u of [0.14, 0.3]) {
    const p0 = bot[Math.round(u * (bot.length - 1))];
    P.detail(poly(ribbon([p0, [p0[0] + o * 0.4, p0[1] + 0.8], [p0[0] + o * 0.7, p0[1] + 1.3]], (v) => 0.38 * (1 - v) + 0.03, { n: 3, caps: false })), rgba(T.LASH, 0.7));
  }
}
// Shut eyes, her own: down (a blink, the lid's line curved down, lashes drooping off its end), content (an upturned
// arc), sleep (a long low arc, three lashes hanging from it), hurt > <, dizzy.
function closedEye(P, x, y, o, kind, grow = 1) {
  const w = 12.4;
  const L = T.LASH;
  // (swapped in from a closing eye as a flat line, growing to its curve: every point squashed about the eye line)
  const P0 = P;
  if (grow !== 1) P = { stroke: (pts, c, lw) => P0.stroke(pts.map(([px, py]) => [px, y + (py - y) * grow]), c, lw) };
  if (kind === 'content') {
    P.stroke(cr([[x - o * w * 0.5, y + 1.8], [x, y - 1.6], [x + o * w * 0.52, y + 1.6]], false, 5), L, 1.25);
  } else if (kind === 'sleep') {
    P.stroke(cr([[x - o * w * 0.5, y + 0.6], [x, y + 2.8], [x + o * w * 0.56, y + 1.4]], false, 5), L, 1.25);
    for (const u of [0.45, 0.7, 0.92]) P.stroke([[x + o * w * (u - 0.5), y + 2 + Math.sin(u * Math.PI) * 0.8], [x + o * w * (u - 0.44), y + 3.6 + Math.sin(u * Math.PI) * 0.8]], L, 0.45);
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
    P.stroke(cr([[x - o * w * 0.5, y + 0.6], [x, y + 2.4], [x + o * w * 0.56, y + 1.4]], false, 5), L, 1.2);
    P.stroke(cr([[x + o * w * 0.52, y + 1.4], [x + o * w * 0.66, y + 2], [x + o * w * 0.76, y + 2.8]], false, 3), L, 0.7);
  }
}
// Her brows (picked by the player, 2026-12-10, from four samples: "could get more creative with the eyebrows"): a soft
// slim arch in her hair's shade, its tail fading to ice blue, a tiny frost twinkle just above its end. b raised + / drawn down -;
// pinch: the inner ends down (cross); worry: the inner ends up.
export const BROW_STYLES = { A: 'frost' };
export const BROW = { style: 'A' };
// (ice: a pale sky blue, never white, which would vanish on her snow-white skin)
const ICE = '#94c6f2';
function brows(P, clip, b, pinch = 0, worry = 0) {
  const { HR } = T;
  for (const [x, o] of EYES) {
    const y0 = EYE_Y - 9.4 - b * 0.9;
    const inner = [x - o * 5.2, y0 + 0.4 + pinch * 1.1 - worry * 1.2];
    const peak = [x + o * 0.8, y0 - 0.9 - worry * 0.3];
    const tail = [x + o * 6.4, y0 + 1.2 + worry * 0.4];
    const line = cr([inner, [x - o * 2.4, y0 - 0.5], peak, [x + o * 4, y0 + 0.1], tail], false, 6);
    // slim, fading to ice, a tiny frost twinkle just above its end
    const shape = poly(ribbon(line, (u) => (u < 0.18 ? lerp(0.85, 1.05, u / 0.18) : lerp(1.05, 0.18, ((u - 0.18) / 0.82) ** 1.2)), { n: 1 }));
    P.detail(shape, lin(inner[0], inner[1], tail[0], tail[1], [[0, HR.sh2], [0.5, mixHex(HR.sh1, HR.base, 0.2)], [1, ICE]]), { clip });
    const tw = [tail[0] - o * 2, tail[1] - 2.2];
    P.detail(ell(tw[0], tw[1], 1.3, 1.3), rgba('#bfe0ff', 0.6), { clip, blur: 0.6 });
    star4(P, tw[0], tw[1], 1.6, '#6faee8', 0.4, { clip });
    star4(P, tw[0], tw[1], 0.75, '#ffffff', 0.4, { clip });
  }
}
// Her lips: small and natural. w half the width, jaw how open, cL/cR each corner up + or down -, dx pushed aside,
// mew (a little cat "w"), teeth, tongue.
const MOUTH_Y = 18;
function lips(P, clip, M) {
  const { SK } = T;
  const y = MOUTH_Y;
  const { w, jaw = 0, cL = 0, cR = 0, dx = 0 } = M;
  const Lc = [dx - w, y - cL];
  const Rc = [dx + w, y - cR];
  if (M.mew) {
    // the little "w" of a content cat
    P.stroke(cr([Lc, [dx - w * 0.5, y + 0.9], [dx, y - 0.1], [dx + w * 0.5, y + 0.9], Rc], false, 5), rgba(SK.lipDk, 0.9), 0.5, { clip });
    P.detail(ell(dx, y + 1.3, w * 0.4, 0.5), rgba(SK.lip, 0.35), { clip, blur: 0.4 });
    return;
  }
  const line = [Lc, [dx - w * 0.45, y + 0.25 - cL * 0.25], [dx, y + 0.1], [dx + w * 0.45, y + 0.25 - cR * 0.25], Rc];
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
  content: { w: 2.6, cL: 0.45, cR: 0.55 },
  mew: { w: 2.4, mew: true },
  flat: { w: 2.4, cL: -0.1, cR: -0.1 },
  pout: { w: 1.8, cL: -0.25, cR: -0.05, dx: 0.6 },
  frown: { w: 2.6, cL: -0.7, cR: -0.7 },
  smile: { w: 2.8, jaw: 0.34, cL: 0.7, cR: 0.8, teeth: 0.6 },
  yawn: { w: 2.4, jaw: 1.1, tongue: 1 },
  o: { w: 1.5, jaw: 0.5 },
  shout: { w: 3.2, jaw: 0.95, teeth: 1, tongue: 1 },
  grit: { w: 2.8, jaw: 0.3, cL: -0.3, cR: -0.3, teeth: 1 },
  wave: { w: 2.4, cL: -0.3, cR: 0.3 },
  'say-m': { w: 2.4 },
  'say-s': { w: 2.2, jaw: 0.3, teeth: 1 },
  'say-a': { w: 2.4, jaw: 0.66 },
  'say-o': { w: 1.5, jaw: 0.52 },
  'say-e': { w: 2.8, jaw: 0.32, teeth: 1 },
};
// Each expression: eye (lid lowered, bot lower lid up, look, wide, ik iris size) or closed; mouth; brow (raised + /
// down -), pinch, worry; blush. Her rest is always half asleep.
const EXPR = {
  drowsy: { eye: { lid: 0.36, bot: 0.06, look: [0.12, 0.08] }, mouth: 'content', brow: -0.1, blush: 0.55 },
  content: { closed: 'content', mouth: 'mew', brow: 0.2, blush: 0.75 },
  yawn: { closed: 'sleep', mouth: 'yawn', brow: 0.6, worry: 0.6, blush: 0.6 },
  dozing: { closed: 'sleep', mouth: 'o', brow: 0, blush: 0.6 },
  happy: { eye: { lid: 0.16, bot: 0.12, look: [0.1, 0] }, mouth: 'smile', brow: 0.3, blush: 0.8 },
  annoyed: { eye: { lid: 0.44, bot: 0.1, look: [-0.2, 0.04] }, mouth: 'pout', brow: -0.4, pinch: 0.6, blush: 0.6 },
  cross: { eye: { lid: 0.2 }, mouth: 'frown', brow: -0.8, pinch: 1, blush: 0.6 },
  shout: { eye: { lid: 0.02, wide: 1.06, ik: 0.9 }, mouth: 'shout', brow: -0.8, pinch: 1, blush: 0.7 },
  surprised: { eye: { lid: 0, wide: 1.1, ik: 0.86 }, mouth: 'o', brow: 1.1, blush: 0.6 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: 0.8, worry: 1, blush: 0.5 },
  dizzy: { closed: 'dizzy', mouth: 'wave', brow: 0.5, worry: 0.6, blush: 0.5 },
  // (her blink's shut eye: drawn with the open face's own mouth and brows, facePiece's blink)
  blink: { closed: 'down', mouth: 'content' },
};
export const FACES = Object.keys(EXPR).filter((n) => n !== 'blink');

// ---------- Hair ----------
// Each style: its back (behind her head and shoulders), its front clumps (over her face, painted together so their
// lines stay inside them), its hairline `edge` (left to right), its shine ring and
// where her hibiscus sits.
const FY = [-44, 60];
const hairFillOf = (R) => (ctx) => {
  const g = ctx.createLinearGradient(0, -36, 0, 44);
  g.addColorStop(0, mixHex(R.base, R.lt, 0.45));
  g.addColorStop(0.32, R.base);
  g.addColorStop(0.7, mixHex(R.base, R.sh1, 0.45));
  g.addColorStop(1, mixHex(R.base, R.sh1, 0.75));
  return g;
};
const backMass = (P, R, pts) => {
  const mass = poly(cr(pts, true, 5));
  P.add(mass, lin(0, -36, 0, 60, [[0, mixHex(R.base, R.sh1, 0.45)], [0.6, mixHex(R.sh1, R.sh2, 0.35)], [1, mixHex(R.sh1, R.sh2, 0.7)]]), true, { lc: R.out });
  // the deep shade under her head, where the hair falls behind her neck
  P.detail(ell(0, 30, 18, 12), rad(0, 30, 18, [[0, rgba(R.deep, 0.45)], [1, rgba(R.deep, 0)]]), { clip: mass, blur: 1.2 });
  return mass;
};
const crownOf = (P, R, edge, top = -33.6) => {
  const e0 = edge[0];
  const e1 = edge[edge.length - 1];
  const crown = [[e1[0] + 3, e1[1] - 4], [23.8, -15], [20.2, -25], [11.8, top + 3.6], [0, top], [-11.8, top + 3.6], [-20.2, -25], [-23.8, -15], [e0[0] - 3, e0[1] - 4]];
  const cap = poly(cr([...edge, ...crown], true, 5));
  P.add(cap, lin(0, top, 0, 4, [[0, mixHex(R.base, R.lt, 0.45)], [0.5, R.base], [1, mixHex(R.base, R.sh1, 0.45)]]), true, { lc: R.out });
  P.detail(cap, lin(-25, 0, 25, 0, [[0, rgba(R.sh1, 0.55)], [0.3, rgba(R.sh1, 0)], [0.75, rgba(R.sh1, 0)], [1, rgba(R.sh1, 0.3)]]), { clip: cap });
  const arcY = (dx) => -23.4 + 6 * (dx / 20) ** 2;
  const band = [];
  for (let k = 0; k <= 36; k++) band.push([-18 + k, arcY(-18 + k)]);
  const fade = (a, col) => lin(-18, 0, 18, 0, [[0, rgba(col, 0)], [0.2, rgba(col, a)], [0.8, rgba(col, a)], [1, rgba(col, 0)]]);
  P.detail(poly(cr(ribbon(band, () => 3.6, { n: 1 }), true, 2)), fade(0.5, R.hi), { clip: cap, blur: 0.8 });
  P.detail(poly(cr(ribbon(band, () => 1, { n: 1 }), true, 2)), fade(0.7, '#ffffff'), { clip: cap, blur: 0.3 });
  P.band(cap, [[4, top + 0.6], [12, top + 3.4], [19, -24.6]], swell(1.2, 0.05), rgba(R.rim, 0.7), { blur: 0.35 });
  return cap;
};
// a long lock down her back or by her face (light hair: its shade the strong cool blue-lilac)
const lock = (P, R, line, w, o = {}) => hlock(P, R, line, w, { fy: FY, strands: 1, gloss: 0.6, ...o });
export const HAIR_STYLES = {
  // B: a hime cut (the player's pick, 2026-12-10, "hair b"; the other three samples retired). The switch stays so the
  // studio's tools can show her hair.
  B: {
    label: 'B  hime cut, straight and long',
    flower: [-20, -9.6],
    edge: [[-20.4, 2], [-18, -6], [-13, -12.6], [-6.6, -15.8], [0, -16.6], [6.6, -15.8], [13, -12.6], [18, -6], [20.4, 2]],
    ring: -17.4,
    back(P, R) {
      backMass(P, R, [[0, -36], [14, -34], [24, -26], [28, -10], [28.6, 14], [28.6, 40], [28, 54], [0, 54], [-28, 54], [-28.6, 40], [-28.6, 14], [-28, -10], [-24, -26], [-14, -34]]);
      for (const s of [-1, 1]) {
        lock(P, R, [[s * 21, -14], [s * 26, 6], [s * 26.4, 30], [s * 26, 57]], taper(9, 8.4, 0.02), { shade: -s, gy: [4, 16], end: 'blunt' });
        lock(P, R, [[s * 12, -10], [s * 16, 10], [s * 16.6, 34], [s * 16.4, 57]], taper(10, 9.4, 0.02), { shade: -s, gy: [8, 20], end: 'blunt' });
        // (and a pair down the middle of her back, seen between her shoulders: her long hair as layered locks right
        // across, at the bosses' level of painting; the head check, 2026-12-11)
        lock(P, R, [[s * 4, -8], [s * 6.6, 12], [s * 7, 36], [s * 6.8, 57]], taper(9, 8.6, 0.02), { shade: -s, gy: [10, 22], end: 'blunt', strands: 3 });
      }
    },
    // (one heavy fringe, a single sheet of hair cut straight across just above her brows, so they still show and act;
    // two soft partings open it into three sections of different widths, the left one widest, each cut a hair longer
    // or shorter than the next: a real blunt cut, never a row of tubes)
    front: () => [fringeSheet()],
    sides: [
      [[-17.8, -12], [-20.8, 0], [-21, 12], [-20.8, 22.6]],
      [[17.8, -12], [20.8, 0], [21, 12], [20.8, 22.6]],
    ],
  },
};
export const HAIR = { style: 'B' };
const HS_ = () => HAIR_STYLES[HAIR.style] ?? HAIR_STYLES.A;

// ---------- Her holiday things ----------
// her sunglasses pushed up on her head: two soft rounded lenses in sea-blue, a coral frame, a glint on each
const GL = { frame: '#ff7f6e', frameDk: '#c8504a', frameLt: '#ffc0a8', lensT: '#2c6ab0', lensB: '#8ad8e8', out: '#a84848' };
function glasses(P, R) {
  const y = -26.2;
  for (const s of [-1, 1]) {
    const cx = s * 7.6;
    const lens = poly(cr([[cx - 5.6, y - 2.6], [cx, y - 3.6], [cx + 5.6, y - 2.6], [cx + 5.8, y + 1.2], [cx + 2.6, y + 3.4], [cx - 2.6, y + 3.4], [cx - 5.8, y + 1.2]], true, 4));
    const rim = poly(ribbon(cr([[cx - 5.6, y - 2.6], [cx, y - 3.6], [cx + 5.6, y - 2.6], [cx + 5.8, y + 1.2], [cx + 2.6, y + 3.4], [cx - 2.6, y + 3.4], [cx - 5.8, y + 1.2], [cx - 5.6, y - 2.6]], false, 4), () => 1.3, { n: 1 }));
    P.add(lens, lin(cx, y - 3.6, cx, y + 3.4, [[0, GL.lensT], [1, GL.lensB]]), true, { lc: GL.out, lw: LWD * 0.7 });
    // the sky in the lens, and a glint
    P.detail(poly(cr([[cx - 4.6, y - 1.6], [cx + 1, y - 2.8], [cx + 3.4, y - 2.4], [cx - 2.4, y - 0.4]], true, 3)), rgba('#ffffff', 0.45), { clip: lens, blur: 0.3 });
    P.detail(ell(cx + 3, y + 1.4, 0.9, 0.6), rgba('#ffffff', 0.8), { clip: lens });
    P.detail(rim, lin(cx, y - 4, cx, y + 4, [[0, GL.frameLt], [0.35, GL.frame], [1, GL.frameDk]]));
  }
  // the bridge, and the arms running back into her hair
  P.detail(poly(ribbon(cr([[-2.2, y - 1.6], [0, y - 2.6], [2.2, y - 1.6]], false, 4), () => 1.2, { n: 1 })), GL.frame);
  for (const s of [-1, 1]) P.detail(poly(ribbon([[s * 13.2, y - 1.4], [s * 17, y - 0.6], [s * 19.6, y + 0.6]], (u) => 1.1 * (1 - u * 0.6), { n: 2 })), lin(0, y - 2, 0, y + 2, [[0, GL.frame], [1, GL.frameDk]]));
  // their soft shadow on her hair
  P.detail(poly(cr([[-13, y + 3.4], [0, y + 4.6], [13, y + 3.4], [13, y + 5.2], [0, y + 6.2], [-13, y + 5.2]], true, 3)), rgba(R.sh2, 0.35), { blur: 0.8 });
}
// a coral hibiscus: five round petals with a deeper heart and a little gold stamen
function hibiscus(P, x, y, r = 5) {
  const C = { lt: '#ffb4a0', base: '#ff7a6c', sh: '#e2504e', heart: '#c02c48', out: '#b8444a' };
  for (let k = 0; k < 5; k++) {
    const an = (k / 5) * TAU - Math.PI / 2 + 0.2;
    const px = x + Math.cos(an) * r * 0.58;
    const py = y + Math.sin(an) * r * 0.58;
    const pet = ell(px, py, r * 0.56, r * 0.46, an);
    P.add(pet, rad(x + r * 0.2, y - r * 0.3, r * 1.2, [[0, C.lt], [0.5, C.base], [1, C.sh]]), true, { lc: C.out, lw: LWD * 0.7 });
    P.stroke([[x + Math.cos(an) * r * 0.2, y + Math.sin(an) * r * 0.2], [x + Math.cos(an) * r * 0.8, y + Math.sin(an) * r * 0.8]], rgba(C.sh, 0.5), 0.3, { clip: pet });
  }
  P.detail(ell(x, y, r * 0.34, r * 0.34), rad(x, y, r * 0.34, [[0, C.heart], [1, rgba(C.heart, 0)]]));
  P.detail(poly(ribbon([[x, y], [x + r * 0.4, y - r * 0.5], [x + r * 0.6, y - r * 0.9]], (u) => 0.5 * (1 - u * 0.5), { n: 2 })), '#ffe08a');
  P.detail(ell(x + r * 0.62, y - r * 0.94, r * 0.14, r * 0.14), '#ffd25a');
}
function backPiece() {
  const { HR } = T;
  return piece(`yk2:back:${HAIR.style}:${COLOR.style}`, [-48, -62, 48, 66], (P) => HS_().back(P, HR), { out: HR.out, lw: LWD });
}
// Her fringe as one sheet: from her temples up over the crown and down to a straight-cut edge, with two small partings
// (each a V up from the cut). `pts` its outline; `cut` its lower edge, right to left.
// Its length: down to her lashes, parted in a narrow V over each eye so her eyes peek through (the player's pick,
// 2026-12-10: "can we try longer bangs", then D of four samples as first drawn, "this was good"; a later redraw
// with wider, deeper partings was undone, and the shorter cuts retired). y: the cut's middle (her brows at -2.8,
// her eyes' tops near 0.6); parts: the partings' x; v: how deep their V; vw: how wide. The switch stays
// (FRINGE_STYLES, FRINGE) so the studio's tools can show her fringe; one style is left in it.
export const FRINGE_STYLES = {
  D: { label: 'D  on her lashes, parted over her eyes', y: 1.4, parts: [-9, 9.6], v: 6.4, vw: 1.3 },
};
export const FRINGE = { style: 'D' };
const FR = () => FRINGE_STYLES[FRINGE.style] ?? FRINGE_STYLES.D;
function fringeSheet() {
  const F = FR();
  const top = [[-19.6, -10.4], [-17.4, -19.6], [-11, -26.8], [0, -29.6], [11, -26.8], [17.4, -19.6], [19.6, -10.4]];
  // (each section's cut a little different: the left a touch longer, the right a touch shorter)
  const yM = F.y;
  const yL = yM - 0.4;
  const yR = yM - 0.8;
  const [p0, p1] = F.parts;
  const v = F.v;
  const w = F.vw;
  // (the outer ends: down the temples to the cut, curving in under the side locks)
  const side = Math.max(-8.6, yM - 1.6);
  const cut = [[19.4, side], [17.6, yR + 0.2], [13, yR], [p1 + w, yR - 0.1], [p1 + w * 0.3, yR - v * 0.86], [p1, yR - v], [p1 - w * 0.3, yM - v * 0.86], [p1 - w, yM], [2, yM + 0.1], [p0 + w, yM], [p0 + w * 0.3, yM - v * 0.86], [p0, yM - v], [p0 - w * 0.3, yL - v * 0.86], [p0 - w, yL], [-12, yL + 0.1], [-17.4, yL - 0.2], [-19.4, side + 0.2]];
  const pts = cr([...top, ...cut], true, 3);
  const path = poly(pts);
  return { pts, path, cut, line: [[0, -29.6], [0, yM]], w: () => 30, W: 30, shade: 1, sheet: true };
}
function fringe(P, R, f) {
  // its fill: lit at the crown, deepening toward the cut, one light from the upper right
  const F = FR();
  const dy = F.y + 7;
  P.add(f.path, lin(0, -29.6, 0, -6.4 + dy, [[0, mixHex(R.base, R.lt, 0.5)], [0.5, R.base], [1, mixHex(R.base, R.sh1, 0.55)]]), true, { lc: R.out });
  P.detail(f.path, lin(-20, 0, 20, 0, [[0, rgba(R.sh1, 0.5)], [0.35, rgba(R.sh1, 0)], [0.8, rgba(R.sh1, 0)], [1, rgba(R.sh1, 0.25)]]), { clip: f.path });
  // its edge over her face, a soft line in its own shadow colour
  P.stroke(cr(f.cut, false, 2), rgba(R.sh2, 0.8), 0.5, { clip: HEAD() });
  // the blunt cut's weight: a soft deeper band just above the edge
  P.band(f.path, f.cut.map(([x, y]) => [x, y - 1.2]), swell(2.4, 1.6), rgba(R.sh1, 0.45), { blur: 0.8 });
  // the partings: the hair parting into the V, shaded deep in it and fading up into the sheet; each section's own
  // soft shade down its left side (the light from the upper right) and one fine line down its middle
  const [q0, q1] = F.parts;
  for (const x of F.parts) {
    P.band(f.path, [[x - 0.2, -8 + dy - F.v + 2.8], [x - 0.6, -14 + dy * 0.5], [x - 1.6, -22]], (u) => 1.6 * (1 - u) + 0.1, rgba(R.sh2, 0.5), { blur: 0.6 });
    P.band(f.path, [[x + 1.2, -8.6 + dy - F.v + 2.8], [x + 1.4, -14 + dy * 0.5], [x + 1.2, -20]], (u) => 1.2 * (1 - u) + 0.1, rgba(R.lt, 0.5), { blur: 0.4 });
  }
  for (const [x0, x1] of [[-16, q0 - 0.8], [q0 + 1.4, q1 - 1.4], [q1 + 1.6, 17]]) {
    const xm = (x0 + x1) / 2;
    P.stroke(cr([[xm + 0.4, -22], [xm, -15 + dy * 0.5], [xm - 0.2, -10.4 + dy]], false, 4), rgba(R.sh2, 0.35), 0.38, { clip: f.path });
  }
  // the broken ring of shine: one crisp glint on each section where the ring crosses it
  for (const [x0, x1] of [[-15, -7.4], [-3, 5.4], [9.6, 16.4]]) {
    const yy = (x) => -17.6 + (x / 22) ** 2 * 6 + x * 0.04;
    const g = [[x0, yy(x0) + 0.3], [(x0 + x1) / 2, yy((x0 + x1) / 2) - 0.3], [x1, yy(x1) + 0.3]];
    P.detail(poly(ribbon(g, swell(1.3, 0.05), { n: 3 })), rgba(R.hi, 0.55), { clip: f.path, blur: 0.25 });
    P.detail(poly(ribbon(g, swell(0.5, 0.03), { n: 3 })), rgba('#ffffff', 0.85), { clip: f.path, blur: 0.08 });
  }
}
function frontPiece() {
  const { HR } = T;
  const st = HS_();
  return piece(`yk2:front:${HAIR.style}:${COLOR.style}:${FRINGE.style}`, [-34, -60, 34, 56], (P) => {
    crownOf(P, HR, st.edge, -33.6);
    // the side locks framing her face
    for (const [i, line] of st.sides.entries()) {
      const s = i ? 1 : -1;
      lock(P, HR, line, (u) => 6.6 - u * 0.4, { shade: -s, gy: [-8, 4], end: 'blunt', tone: -0.05 });
    }
    fringe(P, HR, st.front()[0]);
    glasses(P, HR);
    hibiscus(P, st.flower[0], st.flower[1], 5);
  }, { out: HR.out, lw: LWD });
}

// ---------- Her face ----------
// (`lsx`: the way she faces, 1 to -1, eased through 0 as she turns to face us: only her glance turns with her)
export function facePiece(name, blink = false, say = null, lsx = 1, close = 0, grow = 1) {
  const ex0 = EXPR[name] ?? EXPR.drowsy;
  // (Named only by what changes the picture, so one face is never painted twice under two names: her glance turns
  // only open eyes that glance (`look`), lids close only open eyes, a shut eye grows only while shut. The speed check,
  // 2026-12-13: on her first visit to Frozen Peak about a third of her new faces were repeats.)
  const shut = Boolean(blink || ex0.closed);
  if (shut || !ex0.eye?.look) lsx = 1;
  if (shut) close = 0;
  else grow = 1;
  const ex = lsx !== 1 && ex0.eye?.look ? { ...ex0, eye: { ...ex0.eye, look: [ex0.eye.look[0] * lsx, ex0.eye.look[1]] } } : ex0;
  const { SK } = T;
  return piece(`yk2:face:${EYE.style}:${HAIR.style}:${BROW.style}:${COLOR.style}:${FRINGE.style}:${name}:${blink ? 1 : 0}:${say ?? ''}:${lsx}:${close}:${grow}`, [-24, -27, 24, 30], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -24, 0, 26, [[0, SK.hi], [0.5, SK.base], [1, mixHex(SK.base, SK.sh1, 0.55)]]), true, { stroke: rgba(SK.deep, 0.26), slw: 0.5 });
    // lit from the upper right: the forehead and that cheek in light, the shade down the far side and under the jaw
    P.glow(head, 7, -6, 22, SK.hi, 0.6);
    P.band(head, [[-19, -8], [-19.6, 2], [-18.4, 11], [-13.4, 19]], swell(3.4, 0.3), rgba(SK.sh1, 0.6), { blur: 1.2 });
    for (const sd of [-1, 1]) P.band(head, [[sd * 18.8, 10], [sd * 16.4, 15.6], [sd * 11.4, 21], [sd * 5.6, 24]], swell(2, 0.2), rgba(SK.sh1, sd < 0 ? 0.5 : 0.28), { blur: 1.1 });
    P.detail(ell(0.6, 23.4, 3, 1.4), rad(0.6, 23.4, 3, [[0, rgba(SK.hi, 0.8)], [1, rgba(SK.hi, 0)]]), { clip: head });
    // the hair's shadow on her forehead and cheeks
    const cl = HS_().front();
    castOnFace(P, cl, head, rgba(SK.sh2, 0.5));
    // a cool rim of light down the lit cheek
    P.band(head, [[19.6, -4], [19.6, 6], [17.6, 13.4], [13.6, 18.8]], swell(1, 0.1), rgba('#f4f6ff', 0.85), { blur: 0.5 });
    // her sunburn: a soft pink band across her cheeks and the bridge of her nose (a snow woman on the beach), her
    // blush deeper on each cheek
    P.detail(poly(cr([[-15, 11.6], [-6, 9.6], [0, 9.2], [6, 9.6], [15, 11.6], [14, 15.4], [6, 13.4], [0, 13], [-6, 13.4], [-14, 15.4]], true, 4)), rgba(SK.burn, 0.16 + ex.blush * 0.1), { clip: head, blur: 1.4 });
    for (const [bx] of EYES) P.detail(ell(bx * 1.16, 13.4, 4.6, 2.2, bx > 0 ? -0.12 : 0.12), rgba(SK.blush, ex.blush * 0.7), { clip: head, blur: 1.2 });
    const kind = blink ? 'down' : ex.closed;
    for (const [x, o] of EYES) {
      if (kind) closedEye(P, x, EYE_Y, o, kind, grow);
      else openEye(P, head, x, EYE_Y, o, close > 0 ? { ...ex.eye, close } : ex.eye);
    }
    brows(P, head, ex.brow ?? 0, ex.pinch ?? 0, ex.worry ?? 0);
    // her nose: small, a soft shade down the far side, a lit tip (a little pink from the sun)
    P.band(head, [[-1, 5], [-1.4, 9], [-1.2, 11.6]], swell(1, 0.1), rgba(SK.sh2, 0.4), { blur: 0.6 });
    P.detail(ell(0.4, 13.2, 1.8, 0.7), rgba(SK.sh2, 0.45), { clip: head, blur: 0.5 });
    P.detail(ell(0.8, 11.8, 1.2, 0.8), rgba(SK.burn, 0.3), { clip: head, blur: 0.4 });
    P.detail(ell(1, 11.4, 0.8, 0.45), rgba('#ffffff', 0.85), { clip: head, blur: 0.2 });
    lips(P, head, MOUTHS[say ?? ex.mouth] ?? MOUTHS.content);
  }, { out: T.out, lw: LWD });
}

// ---------- Drawing her head (in its own frame, its middle at the origin) ----------
// q: { face, mouth, lsx }
export function drawHeadBack(ctx, a, mode, q, flash) {
  drawPiece(ctx, backPiece(), mode, flash);
}
export function drawHeadFront(ctx, a, mode, q, flash) {
  const f = FACES.includes(q.face) ? q.face : 'drowsy';
  // her blink and her face changes (the face kit's swap rule): the lids close on the open eye, then in one frame the
  // shut eye takes over, growing from a line to its curve; a sleepy, slow blink. Lid and growth in steps, so the
  // cached face pictures stay few.
  const st = a.mo ? (a.mo.ykFace ??= {}) : (a.ykFace ??= {});
  // (worked out once a frame: her outline and fill passes draw the same face)
  if (st.fsAt !== a.now) {
    const dt = Math.max(0, Math.min(0.05, (a.now ?? 0) - (st.fsAt ?? a.now ?? 0)));
    st.fsAt = a.now;
    const bk = blinker(st, a, { every: [2.8, 6.5], close: 0.08, hold: 0.06, open: 0.18, double: 0.15 });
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
    ctx.clip(HEAD());
    drawPiece(ctx, frontPiece(), 'line', 0);
    ctx.restore();
  }
  drawPiece(ctx, frontPiece(), mode, flash);
}

// Her head card (tests/human-heads.test.js, 2026-12-11: the head check reads characters on the dressed rig too): what
// her head is meant to be, measured against the best bosses'.
export const HEAD_CARD = {
  id: 'yukionna',
  face: /^yk2:face:[^:]+:[^:]+:[^:]+:[^:]+:[^:]+:drowsy:0:/,
  // (her skin and features are one piece; at rest any of her faces may be up, so her posture reads whichever)
  head: /^yk2:face:/,
  hair: /^yk2:(back|front):/,
  eyes: EYES.map(([x]) => [x, EYE_Y]),
  shape: { cheeks: 'low', words: 'a young woman\'s soft face: cheeks full and round low, rounding into a small chin' },
  // (her lazy drooping eyes, the outer corners low, a little warm sun glinting in each)
  eye: { family: 'round', turn: 'down', glint: 'sun', open: (() => { const E = eyeShape(EYES[1][0], EYE_Y, 1, ES()); return [...E.top, ...E.bot]; })() },
  colours: { skin: T.SK.base, hair: T.HR.base, hairShadow: T.HR.sh2 },
  faces: FACES,
  facePiece: (name) => facePiece(name),
  // (her tongue shows only in a yawn and a shout)
  tongue: { dark: T.SK.tongue, faces: ['yawn', 'shout'] },
  collar: /^yk:collar$/,
};
