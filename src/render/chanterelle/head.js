// Lady Chanterelle's head, final art (2026-11-29; the concept was redrawn from scratch, "concept is just a
// placeholder"). Painted with the bosses' fine painting kit (render/bossart/kit.js) in her own design units
// (a face about 41 wide, its middle at the origin), one light from the upper right.
// The badger forager of the root cellar, fussy and prim, a little motherly:
//   face   her own: a wide soft forehead, round full cheeks that sit low (a badger's chubby cheeks), a
//          short soft heart jaw to a small round chin
//   hair   golden blonde, painted in Lady Marigold's art style (2026-11-29, after rounds of samples: "Nice,
//          so d", then back hair "B"): a curtain fringe from a middle part, overlapping locks with soft round
//          tips; full, fluffy back hair swelling past her cheeks and curling in at the shoulders; charcoal
//          side locks, her badger stripes, ending at her jaw
//   ears   small round badger ears on her head, charcoal, tufted rims, bowls of ivory fluff
//   hat    none (the player: "Just remove it": her old chanterelle hat blended into her golden hair)
//   brows  small round soft charcoal brows that tilt with her mood
//   eyes   her own, picked from six samples ("D but make it detailed"): sly level almonds, a detailed
//          moss-green iris (fibres, a dark limbal ring, an amber collarette, a bright lower rim), a leaf
//          glint; winged lashes flicking up and out
//   nose   a badger's: a leathery dark button with nostrils, a lit bridge and a glint, on a pale muzzle
import { TAU, clamp, cr, poly, ell, ribbon, swell, rgba, mixHex, lin, rad, star4, piece, drawPiece, drawPieceRows, Painter } from '../bossart/kit.js';
import { castOnFace } from '../bossart/hair.js';
import { T, LWD } from './headtones.js';
import { FRINGE_LOCKS, FRINGE, SIDE, BACK_LOCKS, sideClumps, thin, fringeLockPiece, topPiece, sidePiece, backPiece, backLockPiece, earPiece, pinPiece } from './hair.js';
import { aboutPivot, bendPiece } from '../bossart/parts.js';
// (a point a fraction of the way along a line of points, by length)
const alongLine = (line, f) => {
  const seg = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i][0], q[1] - line[i][1]));
  let d = f * seg.reduce((x, y) => x + y, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) {
      const u = seg[i] ? Math.min(1, d / seg[i]) : 0;
      return [line[i][0] + (line[i + 1][0] - line[i][0]) * u, line[i][1] + (line[i + 1][1] - line[i][1]) * u];
    }
    d -= seg[i];
  }
  return line[line.length - 1];
};
// (a piece bent along its joints, drawn row by row)
const bentPiece = (ctx, pc, mode, flash, joints, chain) => bendPiece(ctx, (y0, y1) => drawPieceRows(ctx, pc, mode, flash, y0, y1), joints, chain, pc.box[1] - 4, pc.box[3] + 4);

export { G, T } from './headtones.js';

// ---------- Her face shape: a wide soft forehead, round low cheeks, a short soft heart jaw ----------
const HEAD_PTS = (() => {
  const upR = [[0, -23.8], [11.6, -22.2], [18, -16.2], [20.6, -7], [20.8, 2.4]];
  // (her jaw as the player likes it, sharp down to a small chin: never rounded or slimmed. 2026-12-15, on a rounder
  // one: "her head is a bit fat now", "older head had a sharp jawline, and has a better shape")
  const lowR = [[20.4, 8.8], [19, 13.8], [15.8, 18.4], [11, 21.6], [5.8, 23.6], [2, 24.5]];
  const lowL = lowR.map(([x, y]) => [-x, y]).reverse();
  const upL = upR.slice(1).map(([x, y]) => [-x, y]).reverse();
  return cr([...upR, ...lowR, [0, 24.9], ...lowL, ...upL], true, 9);
})();
export const HEAD = () => poly(HEAD_PTS);
export { earPiece, EXPR, EYE_Y };

// ---------- Faces ----------
// Each expression: eye (lid lowered, lift of the outer corner, iris size ik, lower lid bot, look, wide)
// or closed; mouth; brow (raised +, drawn down -; tw: the right brow cocked higher); blush.
const EXPR = {
  prim: { eye: { lid: 0.12, lift: 0.04, bot: 0.08 }, mouth: 'prim', brow: 0.2, tw: 0.6, blush: 0.45 },
  tsk: { eye: { lid: 0.32, lift: 0.04, bot: 0.1, look: [-0.24, 0.02] }, mouth: 'tsk', brow: -0.3, tw: 1.4, blush: 0.4 },
  cross: { eye: { lid: 0.3, lift: 0.12 }, mouth: 'frown', brow: -1.2, tw: 0, blush: 0.55 },
  shout: { eye: { lid: 0.06, lift: 0.08, wide: 1.06, ik: 0.92 }, mouth: 'shout', brow: -1, tw: 0, blush: 0.7 },
  gasp: { eye: { lid: 0, lift: 0, wide: 1.12, ik: 0.82 }, mouth: 'o', brow: 1.2, tw: 0, blush: 0.6 },
  pleased: { closed: 'happy', mouth: 'smile', brow: 0.4, tw: 0, blush: 0.8 },
  fluster: { eye: { lid: 0.08, bot: 0.12, look: [0.2, 0.08] }, mouth: 'wave', brow: 0.9, tw: 0, blush: 1 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: 1, tw: 0, blush: 0.4 },
  dizzy: { closed: 'dizzy', mouth: 'wave', brow: 0.6, tw: 0, blush: 0.4 },
  // (her fight's own, 2026-11-29: nose down after a truffle, dreamy; "Aha!" as she finds it; a sniff of
  // disgust at a toadstool; smug as her trug tips out over you)
  sniffing: { closed: 'happy', mouth: 'prim', brow: 0.7, tw: 0.4, blush: 0.9 },
  aha: { eye: { lid: 0, lift: 0.02, wide: 1.1, ik: 0.86, look: [0.18, 0.1] }, mouth: 'smile', brow: 1.3, tw: 0, blush: 0.85 },
  disgust: { eye: { lid: 0.46, lift: 0.1, bot: 0.16, look: [0.26, 0.06] }, mouth: 'wave', brow: -0.7, tw: 0.8, blush: 0.25 },
  smug: { eye: { lid: 0.44, lift: 0.12, bot: 0.06, look: [0.14, 0] }, mouth: 'smile', brow: -0.25, tw: 1.1, blush: 0.65 },
  // ("Hmph!": eyes shut, nose in the air, lips pursed, one brow cocked)
  hmph: { closed: 'happy', mouth: 'tsk', brow: -0.55, tw: 1.4, blush: 0.55 },
};
export const FACES = Object.keys(EXPR);
const EYES = [[-8.8, -1], [8.8, 1]];
// Her eye styles (2026-11-29, the player: "Need different iris and eyes"): shown as samples, one picked.
//   shape  cheeky (upturned almond) | round (big and round) | almond (long, level, half-lidded) | tall (tall oval)
//   iris   its colours; look: ring (a gold ring round the pupil, fine streaks) | gill (a chanterelle's gills
//          running out from the pupil) | plain (soft gradient only)
//   glint  tear | round | leaf | star
//   mask   a soft charcoal shadow round the outer eye, a badger's mask
export const EYE_STYLES = {
  A: { label: 'A  now: cheeky amber', shape: 'cheeky', iris: { dk: '#4a2810', mid: '#8c5420', base: '#c8883a', lt: '#f6d08a', pupil: '#2a1206', ring: '#3a1e0a', gold: '#ffd66a' }, look: 'ring', glint: 'tear', ir: 1 },
  B: { label: 'B  round, warm chestnut', shape: 'round', iris: { dk: '#2e1408', mid: '#6a3216', base: '#a8622c', lt: '#e8b070', pupil: '#1a0a04', ring: '#24100a', gold: '#ffcf8a' }, look: 'plain', glint: 'round', ir: 1.16, pupil: 1.25 },
  C: { label: 'C  chanterelle gills, gold', shape: 'cheeky', iris: { dk: '#5a2a08', mid: '#b0601a', base: '#f0a030', lt: '#ffe08a', pupil: '#2a1004', ring: '#4a2206', gold: '#fff0b0' }, look: 'gill', glint: 'tear', ir: 1.04 },
  D: { label: 'D  sly almond, moss green', shape: 'almond', iris: { dk: '#1a3010', mid: '#3a6626', base: '#6e9e44', lt: '#c4e28c', pupil: '#0c1806', ring: '#122008', gold: '#f0e48a', amber: '#d8a040' }, look: 'detailed', glint: 'leaf', ir: 0.98 },
  E: { label: 'E  tall sparkle, honey', shape: 'tall', iris: { dk: '#3e1e0a', mid: '#94501a', base: '#e09838', lt: '#ffe6a0', pupil: '#24100a', ring: '#341a08', gold: '#fff4c8' }, look: 'plain', glint: 'star', ir: 1.08 },
  F: { label: 'F  badger mask, amber', shape: 'cheeky', iris: { dk: '#4a2810', mid: '#8c5420', base: '#c8883a', lt: '#f6d08a', pupil: '#2a1206', ring: '#3a1e0a', gold: '#ffd66a' }, look: 'ring', glint: 'tear', ir: 1, mask: true },
};
// (the player picked D, 2026-11-29: "D but make it detailed")
export const EYE = { style: 'D' };
const ES = () => EYE_STYLES[EYE.style] ?? EYE_STYLES.A;
const EYE_Y = 7.6;
function eyeShape(x, y, o, sp) {
  const E = eyeShape0(x, y, o, sp);
  // (a lid lowered past the lower lid lies along it: a shut eye, never a fold; face bones close it smoothly)
  const botR = E.bot.slice().reverse();
  E.top = E.top.map(([px, py], i) => [px, Math.min(py, botR[i][1] - 0.04)]);
  return E;
}
function eyeShape0(x, y, o, sp) {
  const w = 11.6;
  const h = 10.6 * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const b = (sp.bot ?? 0) * h;
  const lift = (sp.lift ?? 0) * h;
  const shape = ES().shape;
  if (shape === 'round') {
    // (big and round, the corners level, the lower lid full: a soft, open, animal look)
    const inner = [x - o * w * 0.48, y + h * 0.06];
    const outer = [x + o * w * 0.5, y + h * 0.02 - lift];
    const top = [inner, [x - o * w * 0.34, y - h * 0.4 + L * 0.8], [x + o * w * 0.02, y - h * 0.52 + L], [x + o * w * 0.38, y - h * 0.42 + L * 0.9], outer];
    const bot = [outer, [x + o * w * 0.4, y + h * 0.4 - b], [x, y + h * 0.5 - b], [x - o * w * 0.36, y + h * 0.42 - b], inner];
    return { w, h, inner, outer, top, bot };
  }
  if (shape === 'almond') {
    // (long and level, the lid low and straight: sly)
    const L2 = L;
    const inner = [x - o * w * 0.52, y + h * 0.1];
    const outer = [x + o * w * 0.64, y - h * 0.06 - lift];
    const top = [inner, [x - o * w * 0.3, y - h * 0.34 + L2 * 0.8], [x + o * w * 0.08, y - h * 0.42 + L2], [x + o * w * 0.44, y - h * 0.34 + L2 * 0.9], outer];
    const bot = [outer, [x + o * w * 0.42, y + h * 0.22 - b], [x, y + h * 0.32 - b], [x - o * w * 0.34, y + h * 0.28 - b], inner];
    return { w, h, inner, outer, top, bot };
  }
  if (shape === 'tall') {
    // (a tall oval, taller than wide, the lid rounded high: wide-eyed and sparkly)
    const H = h * 1.12;
    const inner = [x - o * w * 0.44, y + H * 0.08];
    const outer = [x + o * w * 0.48, y - H * 0.02 - lift];
    const top = [inner, [x - o * w * 0.34, y - H * 0.42 + L * 0.8], [x + o * w * 0.02, y - H * 0.54 + L], [x + o * w * 0.36, y - H * 0.44 + L * 0.9], outer];
    const bot = [outer, [x + o * w * 0.36, y + H * 0.42 - b], [x, y + H * 0.52 - b], [x - o * w * 0.34, y + H * 0.44 - b], inner];
    return { w, h: H, inner, outer, top, bot };
  }
  // (cheeky: the inner corner a little low, the outer corner tipped up like a cat's, the lid's arc highest
  // toward the outer side, the lower lid curving up as if she's about to smirk)
  const inner = [x - o * w * 0.5, y + h * 0.14];
  const outer = [x + o * w * 0.6, y - h * 0.14 - lift];
  const top = [inner, [x - o * w * 0.3, y - h * 0.26 + L * 0.8], [x + o * w * 0.06, y - h * 0.42 + L], [x + o * w * 0.42, y - h * 0.38 + L * 0.9], outer];
  const bot = [outer, [x + o * w * 0.4, y + h * 0.22 - b], [x, y + h * 0.38 - b], [x - o * w * 0.32, y + h * 0.34 - b], inner];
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
// (2026-11-29, face bones: drawn in layers, `layer`: 'under' (the mask, the lid's colour, the white), 'iris' (the
// iris, pupil and glints, drawn centred: it is moved by its look and clipped to the white live), 'over' (the lid's
// shade, the lashes, the crease, the lower lid); 'all' as before)
function openEye(P, clip, x, y, o, sp, layer = 'all') {
  const U = layer === 'all' || layer === 'under';
  const I = layer === 'all' || layer === 'iris';
  const O = layer === 'all' || layer === 'over';
  const E = eyeShape(x, y, o, sp);
  const st = ES();
  const EY = st.iris;
  const { SK } = T;
  const top = cr(E.top, false, 6);
  const bot = cr(E.bot, false, 6);
  const white = poly([...top, ...bot.slice(1)]);
  // (the iris layer is clipped to the white live, as it moves: none baked in)
  const W = layer === 'iris' ? null : white;
  const C = (...xs) => {
    const v = xs.filter(Boolean);
    return v.length ? v : undefined;
  };
  if (U) {
  // (the badger's mask: a soft charcoal shadow round the outer eye, under the lashes)
  if (st.mask) P.detail(ell(x + o * 2.4, y - 0.6, 9.6, 6.4, o * -0.25), rgba(T.HC.base, 0.32), { clip, blur: 1.8 });
  // a warm soft colour on the lid above it
  P.detail(poly(ribbon(top.map(([px, py]) => [px, py - 2]), (u) => 2.6 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 0.2, { n: 1 })), rgba(T.SHADOW, 0.4), { clip, blur: 1 });
  P.detail(white, lin(x, y - E.h * 0.5, x, y + E.h * 0.5, [[0, '#f0e2dc'], [0.35, '#ffffff'], [1, '#fff8f2']]), { clip });
  }
  if (I) {
  const look = sp.look ?? [0, 0];
  const ir = 5.3 * (sp.ik ?? 1) * (st.ir ?? 1);
  const ix = x + look[0] * E.w * 0.5 + o * 0.2;
  const iy = y + look[1] * E.h * 0.5 + E.h * 0.06;
  const ry = ir * 1.16;
  const iris = ell(ix, iy, ir, ry);
  P.detail(iris, rad(ix, iy - ry * 0.45, ir * 1.35, [[0, EY.dk], [0.34, EY.mid], [0.7, EY.base], [1, EY.lt]]), { clip: C(W) });
  // its lighter lower half, a gold ring round the pupil, fine streaks, a dark rim
  P.detail(ell(ix, iy + ry * 0.42, ir * 0.8, ry * 0.42), rgba(EY.lt, 0.72), { clip: C(W, iris), blur: 0.5 });
  if (st.look === 'ring') {
    P.detail(ell(ix, iy + 0.3, ir * 0.62, ry * 0.62), 'rgba(0,0,0,0)', { clip: C(W), stroke: rgba(EY.gold, 0.6), slw: 0.5 });
    for (let k = 0; k < 14; k++) {
      const an = (k / 14) * TAU + 0.1;
      P.stroke([[ix + Math.cos(an) * ir * 0.5, iy + Math.sin(an) * ry * 0.52], [ix + Math.cos(an) * ir * 0.9, iy + Math.sin(an) * ry * 0.92]], rgba(EY.lt, 0.3), 0.28, { clip: C(W) });
    }
  } else if (st.look === 'detailed') {
    // (the detailed iris: deep green under the lid, clearing to a bright moss along the bottom; fine fibres of uneven
    // length thinning out from the pupil; a warm amber glow round the pupil that melts into the green; a dark soft
    // ring at its edge, 2026-12-15: no wavy outline round the pupil any more)
    P.detail(iris, lin(0, iy - ry, 0, iy + ry, [[0, rgba(EY.dk, 0.85)], [0.42, rgba(EY.dk, 0.15)], [0.62, rgba(EY.lt, 0)], [1, rgba(EY.lt, 0.5)]]), { clip: C(W, iris) });
    for (let k = 0; k < 34; k++) {
      const an = (k / 34) * TAU + 0.13;
      const c = Math.cos(an);
      const sn = Math.sin(an);
      const r0 = 0.4 + ((k * 7) % 5) * 0.02;
      const r1 = 0.72 + ((k * 11) % 7) * 0.03;
      P.detail(poly(ribbon([[ix + c * ir * r0, iy + sn * ry * r0], [ix + c * ir * (r0 + r1) * 0.5, iy + sn * ry * (r0 + r1) * 0.5], [ix + c * ir * r1, iy + sn * ry * r1]], swell(k % 2 ? 0.26 : 0.3, 0.02), { n: 4 })), k % 2 ? rgba(EY.dk, 0.4) : rgba(EY.lt, 0.55), { clip: C(W, iris) });
    }
    P.detail(ell(ix, iy + 0.3, ir * 0.68, ry * 0.68), rad(ix, iy + 0.3, ir * 0.72, [[0, rgba(EY.amber, 0.95)], [0.5, rgba(EY.amber, 0.8)], [0.72, rgba(EY.gold, 0.38)], [1, rgba(EY.gold, 0)]]), { clip: C(W, iris) });
    P.detail(iris, 'rgba(0,0,0,0)', { clip: C(W, iris), stroke: rgba(EY.dk, 0.8), slw: 1.5, blur: 0.5 });
    P.detail(poly(ribbon(cr([[ix - ir * 0.66, iy + ry * 0.5], [ix - ir * 0.3, iy + ry * 0.78], [ix + ir * 0.3, iy + ry * 0.78], [ix + ir * 0.66, iy + ry * 0.5]], false, 8), swell(1, 0.03), { n: 1 })), rgba('#e4f6ae', 0.85), { clip: C(W, iris), blur: 0.3 });
  } else if (st.look === 'gill') {
    // (a chanterelle's gills: soft ridges running out from the pupil, each lit on one side, forking once)
    for (let k = 0; k < 16; k++) {
      const an = (k / 16) * TAU + 0.2;
      const c = Math.cos(an);
      const sn = Math.sin(an);
      P.stroke([[ix + c * ir * 0.42, iy + sn * ry * 0.44], [ix + c * ir * 0.96, iy + sn * ry * 0.96]], rgba(EY.dk, 0.45), 0.42, { clip: C(W, iris) });
      P.stroke([[ix + Math.cos(an + 0.09) * ir * 0.46, iy + Math.sin(an + 0.09) * ry * 0.48], [ix + Math.cos(an + 0.09) * ir * 0.94, iy + Math.sin(an + 0.09) * ry * 0.94]], rgba(EY.lt, 0.5), 0.26, { clip: C(W, iris) });
    }
    P.detail(ell(ix, iy + 0.3, ir * 0.5, ry * 0.5), 'rgba(0,0,0,0)', { clip: C(W), stroke: rgba(EY.gold, 0.7), slw: 0.45 });
  }
  P.detail(iris, 'rgba(0,0,0,0)', { clip: C(W), stroke: EY.ring, slw: 0.7 });
  const pr = ir * 0.36 * (st.pupil ?? 1);
  P.detail(ell(ix, iy + 0.3, pr, ry * 0.42 * (st.pupil ?? 1)), st.look === 'detailed' ? rad(ix, iy + 0.1, pr * 1.3, [[0, EY.pupil], [0.75, EY.pupil], [1, EY.dk]]) : EY.pupil, { clip: C(W) });
  // her glints, by style: a soft teardrop, a big round, a leaf, or a star; a small second light low opposite
  const gx = ix - o * ir * 0.34;
  const gy = iy - ry * 0.4;
  if (st.glint === 'round') {
    P.detail(ell(gx, gy, ir * 0.34, ir * 0.34), '#ffffff', { clip: C(W) });
    P.detail(ell(ix + o * ir * 0.36, iy + ry * 0.34, ir * 0.14, ir * 0.14), rgba('#ffffff', 0.9), { clip: C(W) });
  } else if (st.glint === 'leaf') {
    // (a smooth leaf of light, pointed at both ends, a small round light low opposite, a faint one between)
    const leaf = poly(ribbon(cr([[gx - o * 1.5, gy + 1.5], [gx + o * 0.1, gy - 0.1], [gx + o * 1.5, gy - 1.7]], false, 12), (u) => 2.3 * Math.sin(Math.PI * Math.min(1, u ** 0.85)) ** 0.8 + 0.04, { n: 1 }));
    P.detail(leaf, '#ffffff', { clip: C(W) });
    P.detail(ell(ix + o * ir * 0.42, iy + ry * 0.36, ir * 0.16, ir * 0.16), rgba('#ffffff', 0.95), { clip: C(W) });
    P.detail(ell(ix + o * ir * 0.14, iy + ry * 0.62, ir * 0.08, ir * 0.08), rgba('#ffffff', 0.8), { clip: C(W) });
  } else if (st.glint === 'star') {
    star4(P, gx, gy, ir * 0.42, '#ffffff', 0, { clip: C(W) });
    P.detail(ell(gx, gy, ir * 0.14, ir * 0.14), '#ffffff', { clip: C(W) });
    star4(P, ix + o * ir * 0.4, iy + ry * 0.36, ir * 0.2, 'rgba(255,255,255,0.9)', 0.4, { clip: C(W) });
  } else {
    P.detail(poly(cr([[gx, gy - 1.9], [gx + o * 1.5, gy - 0.1], [gx + o * 0.8, gy + 1.5], [gx - o * 0.9, gy + 1.4], [gx - o * 1.4, gy - 0.2]], true, 3)), '#ffffff', { clip: C(W) });
    star4(P, ix + o * ir * 0.38, iy + ry * 0.36, ir * 0.24, 'rgba(255,255,255,0.9)', 0, { clip: C(W) });
  }
  }
  if (!O) return;
  // the shade the upper lid and lashes cast across the top of the eye
  P.detail(poly(ribbon(top, () => E.h * 0.24, { n: 1 })), rgba(ES().iris.dk, 0.42), { clip: [white], blur: 0.6 });
  // ---- the upper lashes: one smooth shape hugging the lid, fine at the inner corner, swelling toward the
  // outer corner and running on past it into soft round flicks that fan up and out (her cheeky upturn).
  // (A softer line with fur tufts was tried, 2026-11-29, and reverted: "Revert eyelashes".) ----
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
  // (round and tall eyes get a short soft tail and no second flick: the wing is the cheeky eye's)
  const winged = st.shape === 'cheeky' || st.shape === 'almond';
  const tail = winged ? [[[1.4, -0.5], 0.8], [[2.6, -1.2], 0.52], [[3.4, -2], 0.24], [[3.8, -2.7], 0.05]] : [[[0.8, -0.2], 0.6], [[1.4, -0.5], 0.28], [[1.7, -0.75], 0.05]];
  for (const [[dx, dy], k] of tail) {
    lashMid.push([e0[0] + o * dx, e0[1] + dy]);
    lashW.push(tE * k);
  }
  const lashCol = lin(E.inner[0], 0, E.outer[0], 0, [[0, mixHex(T.LASH, SK.deep, 0.45)], [0.3, T.LASH], [1, T.LASH]]);
  P.detail(bandOf(lashMid, lashW), lashCol);
  // (the second flick: rising out of the line's top just before the corner, short and round)
  if (winged) {
  const i2 = Math.round(0.82 * (N - 1));
  const n2 = normalAt(top, i2, o);
  const r0 = [top[i2][0] + n2[0] * lashW[i2] * 0.6, top[i2][1] + n2[1] * lashW[i2] * 0.6];
  P.detail(bandOf([r0, [r0[0] + o * 0.9, r0[1] - 1], [r0[0] + o * 1.8, r0[1] - 1.6], [r0[0] + o * 2.4, r0[1] - 1.8]], [lashW[i2] * 0.9, lashW[i2] * 0.62, lashW[i2] * 0.3, 0.05]), T.LASH);
  }
  // the sheen along the line's outer half
  const sh0 = Math.round(N * 0.35);
  P.detail(poly(ribbon(lashMid.slice(sh0, N - 1).map(([px, py], i) => {
    const n = normalAt(top, sh0 + i, o);
    return [px + n[0] * lashW[sh0 + i] * 0.28, py + n[1] * lashW[sh0 + i] * 0.28];
  }), swell(0.2, 0.01), { n: 1 })), rgba('#b08a6a', 0.35), { blur: 0.15 });
  // the lid crease, soft and round, following her droop, thinning to nothing at both ends
  P.detail(thin(cr(E.top.slice(1, 5).map(([px, py]) => [px, py - 2.9]), false, 10), 0.6), rgba(SK.deep, 0.75));
  // the inner corner's pink, inside the eye; the lower lid, a fine line with the waterline's shine over it, firmer
  // toward the outer corner, and three small lower lashes there
  P.detail(ell(E.inner[0] + o * 0.5, E.inner[1] - 0.1, 1.1, 0.6), rgba('#f2a6b0', 0.8), { clip: [white], blur: 0.2 });
  P.detail(thin(bot, 0.55), rgba(SK.deep, 0.75));
  P.detail(thin(cr(E.bot.slice(1, 4), false, 8).map(([px, py]) => [px, py - 0.35]), 0.34), rgba('#ffffff', 0.5));
  P.detail(poly(ribbon(bot.slice(0, Math.round(bot.length * 0.42)), (u) => 0.75 * (1 - u) ** 0.9 + 0.03, { n: 1 })), rgba(T.LASH, 0.85));
  for (const [u, dx, dy] of [[0.1, 1.3, 1], [0.2, 0.95, 1.15], [0.3, 0.6, 1.05]]) {
    const p = bot[Math.round(u * (bot.length - 1))];
    P.detail(poly(ribbon([p, [p[0] + o * dx * 0.5, p[1] + dy * 0.62], [p[0] + o * dx, p[1] + dy]], (v) => 0.42 * (1 - v) + 0.03, { n: 5 })), rgba(T.LASH, 0.85));
  }
}
// (2026-12-15: every shut eye one smooth curve, full in its middle and fine at its ends, with two soft lashes at its
// outer corner; never a bent stroke of one width)
function closedEye(P, x, y, o, kind) {
  const w = 11.4;
  const L = T.LASH;
  const band = (pts, wd, n = 10) => P.detail(poly(ribbon(pts, wd, { n })), L);
  const arc = (x0, y0, x1, y1, up) => Array.from({ length: 25 }, (_, i) => {
    const u = i / 24;
    return [x + o * w * (x0 + (x1 - x0) * u), y + y0 + (y1 - y0) * u - up * 4 * u * (1 - u)];
  });
  const full = (u) => 0.45 + 1.15 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.08)) ** 0.8;
  if (kind === 'happy') {
    band(arc(-0.5, 1.9, 0.56, 1.7, 4.3), full, 1);
    for (const [u, dx, dy] of [[0.52, 2.4, 0.9], [0.42, 2.8, -0.7]]) band([[x + o * w * u, y + (u > 0.45 ? 1.1 : -0.2)], [x + o * (w * u + dx * 0.6), y + (u > 0.45 ? 1.1 : -0.2) + dy * 0.35], [x + o * (w * u + dx), y + (u > 0.45 ? 1.1 : -0.2) + dy]], (v) => 0.8 * (1 - v) ** 0.8 + 0.05);
  } else if (kind === 'hurt') {
    // (> <, each point toward the nose: the player, 2026-11-29)
    const tip = [x - o * w * 0.32, y + 0.4];
    const arm = (dy) => band([tip, [x + o * w * 0.08, y + 0.4 + dy * 0.48], [x + o * w * 0.46, y + 0.4 + dy]], (u) => 1.45 - 0.95 * u ** 1.6);
    arm(-3);
    arm(2.8);
  } else if (kind === 'dizzy') {
    const pts = [];
    for (let k = 0; k <= 90; k++) {
      const an = (k / 90) * TAU * 2;
      const r = 0.4 + (k / 90) * 3.9;
      pts.push([x + Math.cos(an) * r, y + Math.sin(an) * r]);
    }
    band(pts, (u) => 0.3 + 0.75 * Math.sin(Math.PI * (0.12 + u * 0.8)), 1);
  } else {
    // shut, soft and drooping: a downward curve, two lashes resting on her cheek
    band(arc(-0.5, 0.2, 0.58, 0.9, -1.9), full, 1);
    for (const [u, y0, dx, dy] of [[0.5, 1.6, 2, 1.3], [0.36, 2.2, 1.5, 1.8]]) band([[x + o * w * u, y + y0], [x + o * (w * u + dx * 0.6), y + y0 + dy * 0.4], [x + o * (w * u + dx), y + y0 + dy]], (v) => 0.9 * (1 - v) ** 0.8 + 0.08);
  }
}
// Her brows (2026-11-29, the player: "add a bushy oval eyebrows", "Make eyebrows smaller", "Make small oval eyebrows
// round"): small round soft charcoal tufts above the inner half of each eye, like her stripes. Each inner and outer
// end raised (+) or drawn down (-) on its own, so it tilts and lifts: B = { L: [inner, outer], R: [inner, outer] }.
// (2026-12-15: plush: a smooth round tuft, lit on top, deep below; no scratch marks)
function browsBones(P, clip, B) {
  const { HC } = T;
  for (const [x, o] of EYES) {
    const [bi, bo] = o < 0 ? B.L : B.R;
    const [cx, cy] = [x - o * 1.8, EYE_Y - 8.3 - bo];
    const th = o * (bi - bo) * 0.4;
    const at = (lx, ly) => [cx + o * lx * Math.cos(th) - ly * Math.sin(th), cy + o * lx * Math.sin(th) + ly * Math.cos(th)];
    const ry = 1.55 - Math.min(0, bo) * 0.08;
    const brow = poly(cr([at(-2, 0.1), at(-1.4, -ry * 0.8), at(0, -ry), at(1.4, -ry * 0.74), at(2.15, 0), at(1.45, ry * 0.7), at(0.1, ry), at(-1.4, ry * 0.76)], true, 10));
    P.detail(brow, lin(0, cy - ry, 0, cy + ry, [[0, HC.lt], [0.5, HC.base], [1, HC.sh2]]), { clip });
    P.detail(poly(ribbon(cr([at(-1.3, -ry * 0.42), at(0, -ry * 0.64), at(1.4, -ry * 0.36)], false, 8), swell(0.62, 0.02), { n: 1 })), rgba(HC.hi, 0.75), { clip: [clip, brow], blur: 0.2 });
  }
}
const browsOf = (b, tw) => {
  const bi = b * (b < 0 ? 1.5 : 1.25);
  return { L: [bi, b], R: [bi + tw * 0.9, b + tw * 0.9] };
};
// Her mouth from face bones (2026-11-29): a badger's mouth (the philtrum down to her "w", an open mouth always with
// that w for its top edge), every part on a bone: M = { w (half its width), jaw (how open), cL, cR (each corner up +
// or down -), dx (pushed aside, a pout), teeth, fang, tongue (how much each shows), lip (the soft lower lip of a
// closed mouth), wave (a flustered wobble) }.
// (2026-12-15: the line fine and even, full in the middle and thinning into its corners; inside an open mouth a deep
// rose, teeth that follow her lip, a round tongue with its crease)
function mouthBones(P, clip, M) {
  const { SK } = T;
  const y = 17.4;
  const { w, jaw, cL, cR, dx } = M;
  P.detail(thin(cr([[0.2, 14.9], [0.2 + dx * 0.2, 16.1], [0.1 + dx * 0.6, y - 0.1]], false, 8), 0.5), rgba(SK.lipDk, 0.6), { clip });
  const top = cr([[dx - w, y - cL], [dx - w * 0.52, y + 0.6], [dx, y - 0.05], [dx + w * 0.52, y + 0.6], [dx + w, y - cR]], false, 10);
  if (jaw > 0.015) {
    const bot = y + jaw * 4.6;
    const mid = y + (bot - y) * 0.5;
    const low = cr([[dx + w, y - cR], [dx + w * 0.88, mid], [dx + w * 0.46, bot - 0.16], [dx, bot], [dx - w * 0.46, bot - 0.16], [dx - w * 0.88, mid], [dx - w, y - cL]], false, 10);
    const mo = poly([...top, ...low]);
    P.detail(mo, lin(0, y, 0, bot + 0.1, [[0, '#3e1220'], [1, '#7c2a38']]), { clip, stroke: SK.lipDk, slw: 0.42 });
    if (M.tongue > 0.02) {
      const tg = ell(dx, bot + 0.15, w * 0.62, Math.min(1.7, jaw * 2.1));
      P.detail(tg, lin(0, bot - 1.6, 0, bot + 0.2, [[0, '#ff9eaa'], [1, '#e0687c']]), { clip: [mo], alpha: Math.min(1, M.tongue) });
      P.detail(ell(dx - 0.5, bot - 0.95, w * 0.2, 0.22), rgba('#ffe0e2', 0.8 * Math.min(1, M.tongue)), { clip: [mo, tg], blur: 0.12 });
    }
    if (M.teeth > 0.02) {
      const gr = M.tongue < 0.3 ? 1 : 0;
      P.detail(poly(ribbon(top.map(([px, py]) => [px, py + 0.35]), () => 1.9 + gr * 2.2, { n: 1, caps: false })), '#fffaf2', { clip: [mo], alpha: Math.min(1, M.teeth) });
      // (clenched: the line where her teeth meet)
      if (gr) P.detail(thin(cr([[dx - w * 0.84, y + jaw * 2.1], [dx, y + jaw * 2.6], [dx + w * 0.84, y + jaw * 2.1]], false, 8), 0.3), rgba(SK.lipDk, 0.6 * Math.min(1, M.teeth)), { clip: [mo] });
    }
    if (M.fang > 0.02) P.detail(poly(cr([[dx - w * 0.52 - 0.6, y + 0.36], [dx - w * 0.52 + 0.6, y + 0.36], [dx - w * 0.52 + 0.1, y + 1.75]], true, 4)), '#fffdf8', { clip: [mo], stroke: rgba(SK.lipDk, 0.5), slw: 0.16, alpha: Math.min(1, M.fang) });
  }
  const line = (pts, al) => P.detail(poly(ribbon(pts, (u) => 0.3 + 0.42 * Math.sin(Math.PI * u) ** 0.6, { n: 1 })), rgba(SK.lipDk, al), { clip });
  const sw = 1 - Math.min(1, M.wave);
  if (sw > 0.02) line(top, sw);
  if (M.wave > 0.02) line(cr([[dx - 3, y + 0.6], [dx - 1.5, y - 0.2], [dx - 0.2, y + 0.7], [dx + 1.2, y - 0.2], [dx + 3, y + 0.6]], false, 10), Math.min(1, M.wave));
  const lipK = M.lip * (1 - Math.min(1, jaw * 3));
  if (lipK > 0.02) {
    P.detail(ell(dx + 0.1, y + 1.75, 1.5, 0.6), rgba(SK.lip, 0.5 * lipK), { clip, blur: 0.35 });
    P.detail(ell(dx + 0.4, y + 1.55, 0.5, 0.18), rgba('#ffffff', 0.6 * lipK), { clip, blur: 0.12 });
  }
}
// ---------- Her face on bones (2026-11-29, the player: "the rig is very simple, it needs to have waaay more bones
// that can cover each body part"): her face is no longer one picture per expression swapped whole; it is laid
// in layers, every moving feature on its own bone, each bone eased on its own spring toward what her
// expression asks, so a face melts into the next and every feature moves on its own:
//   brows   each brow's inner and outer end           lids    each eye's upper and lower lid, its outer corner's
//   look    where both irises look (and their size)           lift, how wide it opens (blinks, squints, shut)
//   jaw     how open her mouth is                     corners each corner of her mouth, up or down; a pout aside
//   cheeks  her blush and a puff of each cheek        nose    a twitch of her nose
// Shut-eyed expressions (happy arcs, > <, spirals) fade in over eyes whose lids have closed first.
// The base: her head, its shading, the hair's shadows and the rim of light (no eyes, brows, nose, mouth, blush).
function faceBase(P, head, hs = null) {
  const { SK } = T;
  P.add(head, lin(0, -23, 0, 25, [[0, SK.hi], [0.55, SK.base], [1, mixHex(SK.base, SK.sh1, 0.45)]]), true, { stroke: rgba(SK.deep, 0.3), slw: 0.5 });
  // lit from the upper right: the light across the forehead and that cheek, the shade down the other side
  P.glow(head, 7, -6, 22, SK.hi, 0.65);
  P.band(head, [[-19, -6], [-20, 4], [-18.6, 13], [-13.6, 20]], swell(3.2, 0.3), rgba(SK.sh1, 0.5), { blur: 1.2 });
  // her round cheeks: light high on them, a soft shade below to the jaw; a soft light on her chin, a shade under her lip
  P.glow(head, 12, 10.4, 6.8, SK.hi, 0.6);
  for (const sd of [-1, 1]) P.band(head, [[sd * 19, 11], [sd * 17, 16.4], [sd * 13, 20.6], [sd * 7.6, 23]], swell(2.2, 0.2), rgba(SK.sh1, sd < 0 ? 0.44 : 0.26), { blur: 1.1 });
  P.detail(ell(0.5, 21.9, 2.6, 1), rgba(SK.hi, 0.7), { clip: head, blur: 0.8 });
  P.detail(ell(0.2, 20, 2.2, 0.7), rgba(SK.sh1, 0.3), { clip: head, blur: 0.6 });
  // the hair's shadow: a soft copy of the fringe and the stripes, a little lower, in her skin's own shade
  if (hs) hs.draw(P, head);
  else castOnFace(P, [...FRINGE(), ...sideClumps()], head, rgba(SK.sh2, 0.5));
  // a warm rim of light down the lit cheek; the muzzle's paleness; the shade under her nose
  P.band(head, [[20, -2], [19.8, 7], [17.8, 14], [13.6, 19.6]], swell(1, 0.1), rgba('#fff6ea', 0.85), { blur: 0.5 });
  P.detail(ell(0.2, 15, 4.6, 3.2), rgba('#fffaf6', 0.6), { clip: head, blur: 1.1 });
  P.detail(ell(0.4, 15.7, 2.4, 0.8), rgba(SK.sh2, 0.45), { clip: head, blur: 0.55 });
}
function faceBasePiece() {
  return piece(`ch:faceBase`, [-24, -27, 24, 28], (P) => faceBase(P, HEAD()), { out: T.out, lw: LWD });
}
// Her nose: a badger's leathery button, wider at the top, lit on its bridge, a nostril at each lower corner.
function noseArt(P, head) {
  const nose = poly(cr([[-2.4, 12.6], [-1.2, 12], [0.2, 11.85], [1.6, 12], [2.8, 12.6], [2.3, 13.8], [1.1, 14.8], [0.2, 15.1], [-0.7, 14.8], [-1.9, 13.8]], true, 10));
  P.detail(nose, lin(0, 11.8, 0, 15.1, [[0, '#7c6066'], [0.45, '#48343a'], [1, '#251a1e']]), { clip: head, stroke: '#2a1c20', slw: 0.22 });
  P.detail(ell(0.2, 13.9, 0.5, 0.75), rgba('#92767c', 0.6), { clip: [head, nose], blur: 0.25 });
  for (const sd of [-1, 1]) P.detail(poly(cr([[0.2 + sd * 0.7, 14], [0.2 + sd * 1.3, 13.35], [0.2 + sd * 2, 13.4], [0.2 + sd * 1.7, 14.1], [0.2 + sd * 1.1, 14.4]], true, 8)), rgba('#120a0e', 0.9), { clip: [head, nose] });
  P.detail(poly(ribbon(cr([[-1.6, 12.7], [-0.6, 12.35], [0.7, 12.4]], false, 8), swell(0.75, 0.04), { n: 1 })), rgba('#ffffff', 0.92), { clip: [head, nose], blur: 0.08 });
  P.detail(ell(1.5, 12.75, 0.32, 0.2, 0.3), rgba('#ffffff', 0.65), { clip: [head, nose] });
  P.detail(thin(cr([[-1.1, 14.45], [0.2, 14.95], [1.5, 14.45]], false, 8), 0.3), rgba('#c8a8ae', 0.55), { clip: [head, nose] });
}
// (its own piece so it can twitch)
function nosePiece() {
  return piece('ch:nose', [-4, 10, 4, 17], (P) => noseArt(P, HEAD()), { out: T.out, lw: LWD });
}
// each iris, drawn centred and full size (moved by its look, sized, and clipped to its eye's white live)
function irisPiece(o) {
  const x = EYES.find((e) => e[1] === o)[0];
  return piece(`ch:iris:${EYE.style}:${o}`, [x - 9, EYE_Y - 9, x + 9, EYE_Y + 9], (P) => {
    openEye(P, null, x, EYE_Y, o, { look: [0, 0], ik: 1, wide: 1, lid: 0, lift: 0, bot: 0 }, 'iris');
  }, { out: T.out, lw: LWD });
}
// a shut eye (happy arcs, > <, a spiral, or simply shut)
function closedPiece(kind, o) {
  const x = EYES.find((e) => e[1] === o)[0];
  return piece(`ch:shut:${kind}:${o}`, [x - 10, EYE_Y - 8, x + 10, EYE_Y + 8], (P) => closedEye(P, x, EYE_Y, o, kind), { out: T.out, lw: LWD });
}
// What each expression asks of the face bones.
const MOUTH_BONES = {
  prim: { w: 2.4, jaw: 0, cL: 0.5, cR: 0.5, dx: 0, teeth: 0, fang: 0, tongue: 0, lip: 1, wave: 0 },
  tsk: { w: 1.8, jaw: 0, cL: 0.3, cR: 0.3, dx: 1, teeth: 0, fang: 0, tongue: 0, lip: 1, wave: 0 },
  frown: { w: 2.4, jaw: 0, cL: -0.8, cR: -0.8, dx: 0, teeth: 0, fang: 0, tongue: 0, lip: 0.3, wave: 0 },
  o: { w: 1.7, jaw: 0.65, cL: 0, cR: 0, dx: 0, teeth: 0, fang: 0, tongue: 1, lip: 0, wave: 0 },
  grit: { w: 3, jaw: 0.44, cL: -0.2, cR: -0.2, dx: 0, teeth: 1, fang: 1, tongue: 0, lip: 0, wave: 0 },
  wave: { w: 3, jaw: 0, cL: 0, cR: 0, dx: 0, teeth: 0, fang: 0, tongue: 0, lip: 0, wave: 1 },
  smile: { w: 3, jaw: 0.66, cL: 0.4, cR: 0.4, dx: 0, teeth: 0, fang: 1, tongue: 1, lip: 0, wave: 0 },
  shout: { w: 3.4, jaw: 1, cL: 0, cR: 0, dx: 0, teeth: 1, fang: 1, tongue: 1, lip: 0, wave: 0 },
  'say-m': { w: 2.1, jaw: 0, cL: 0, cR: 0, dx: 0, teeth: 0, fang: 0, tongue: 0, lip: 1, wave: 0 },
  'say-s': { w: 1.9, jaw: 0.4, cL: 0, cR: 0, dx: 0, teeth: 0, fang: 0, tongue: 1, lip: 0, wave: 0 },
  'say-a': { w: 2.4, jaw: 0.72, cL: 0, cR: 0, dx: 0, teeth: 0, fang: 0, tongue: 1, lip: 0, wave: 0 },
  'say-o': { w: 1.4, jaw: 0.6, cL: 0, cR: 0, dx: 0, teeth: 0, fang: 0, tongue: 0, lip: 0, wave: 0 },
  'say-e': { w: 2.8, jaw: 0.38, cL: 0, cR: 0, dx: 0, teeth: 1, fang: 0, tongue: 0, lip: 0, wave: 0 },
  'say-!': { w: 3.4, jaw: 1, cL: 0, cR: 0, dx: 0, teeth: 1, fang: 1, tongue: 1, lip: 0, wave: 0 },
};
// Eases her face bones toward her expression (once a frame, from her pose): q.face, q.mouth; st her rig's state.
// Sets q.bones.
export function faceBones(st, q, t, dt) {
  const ex = EXPR[q.face] ?? EXPR.prim;
  const sp = (key, goal, k, z = 0.7) => {
    const v = (st[`fb_${key}V`] ?? 0) + ((goal - (st[`fb_${key}`] ?? goal)) * k - (st[`fb_${key}V`] ?? 0) * 2 * Math.sqrt(k) * z) * dt;
    st[`fb_${key}V`] = v;
    st[`fb_${key}`] = (st[`fb_${key}`] ?? goal) + v * dt;
    return st[`fb_${key}`];
  };
  // the open eye the face keeps under its lids (a shut-eyed expression keeps the last open one's shape)
  if (!ex.closed) st.fbOpen = q.face;
  const eo = (EXPR[st.fbOpen] ?? EXPR.prim).eye;
  const shut = ex.closed ? 1 : 0;
  // a blink every few seconds, a quick soft close and open (none while shut)
  const bt = ((t % 4.7) + 4.7) % 4.7;
  const blink = bt < 0.22 ? Math.sin((bt / 0.22) * Math.PI) : 0;
  const lidGoal = (base) => clamp(base + (1 - base) * Math.max(shut, blink * (1 - shut)), 0, 1);
  const B = {
    lid: [sp('lidL', lidGoal(eo.lid ?? 0), 300, 0.8), sp('lidR', lidGoal(eo.lid ?? 0), 300, 0.8)],
    bot: [sp('botL', eo.bot ?? 0, 120), sp('botR', eo.bot ?? 0, 120)],
    lift: [sp('liftL', eo.lift ?? 0, 120), sp('liftR', eo.lift ?? 0, 120)],
    wide: sp('wide', eo.wide ?? 1, 140, 0.6),
    ik: sp('ik', eo.ik ?? 1, 140, 0.6),
    shut: clamp(sp('shut', shut, 260, 0.9), 0, 1),
    shutKind: ex.closed ?? st.fbShutKind ?? 'happy',
  };
  if (ex.closed) st.fbShutKind = ex.closed;
  // where she looks: her expression's look, and now and then a little glance aside and back
  const lk = eo.look ?? [0, 0];
  const g = Math.floor((t + 1.3) / 3.1);
  const gx = Math.sin(g * 12.9898) * 0.12;
  const gy = Math.sin(g * 78.233) * 0.05;
  B.look = [sp('lookX', lk[0] + gx, 160, 0.75), sp('lookY', lk[1] + gy, 160, 0.75)];
  // brows: inner and outer ends (drawn down at the inner end when cross; her right brow cocked by tw)
  const b = ex.brow ?? 0;
  const bi = b * (b < 0 ? 1.5 : 1.25);
  const tw = (ex.tw ?? 0) * 0.9;
  B.brows = { L: [sp('bLi', bi, 110, 0.6), sp('bLo', b, 110, 0.6)], R: [sp('bRi', bi + tw, 100, 0.6), sp('bRo', b + tw, 100, 0.6)] };
  // mouth
  const mk = q.mouth ? (q.mouth === 'shout' ? 'shout' : q.mouth) : ex.mouth;
  const M0 = MOUTH_BONES[mk] ?? MOUTH_BONES.prim;
  B.mouth = {};
  for (const [k, v] of Object.entries(M0)) B.mouth[k] = sp(`m_${k}`, v, k === 'jaw' ? 220 : 150, k === 'jaw' ? 0.62 : 0.7);
  B.mouth.jaw = Math.max(0, B.mouth.jaw);
  // cheeks: her blush; a puff when she shouts or huffs
  B.blush = Math.max(0, sp('blush', ex.blush ?? 0.4, 60, 0.9));
  B.puff = sp('puff', mk === 'shout' || q.face === 'hmph' ? 1 : 0, 90, 0.55);
  // nose: a twitch now and then, a quick run of them while she sniffs
  const sniffing = q.face === 'sniffing';
  const nt = ((t % 3.7) + 3.7) % 3.7;
  const tw0 = sniffing ? Math.max(0, Math.sin(t * 19)) * 0.8 : nt < 0.3 ? Math.sin((nt / 0.3) * Math.PI * 2) * 0.5 : 0;
  B.nose = sp('nose', tw0, 400, 0.5);
  q.bones = B;
  return B;
}
// Her face from its bones, in the fill pass (the base piece draws its outline in the line pass).
function drawFaceBones(ctx, a, mode, B, flash) {
  drawPiece(ctx, faceBasePiece(), mode, flash);
  if (mode !== 'fill') return;
  const T0 = ctx.getTransform();
  const k = Math.hypot(T0.a, T0.b);
  const head = HEAD();
  const { SK } = T;
  ctx.save();
  ctx.clip(head);
  // blush, each cheek puffing out a little
  for (const [bx, o] of EYES) {
    const pf = 1 + Math.max(0, B.puff) * 0.12;
    ctx.save();
    ctx.translate(bx * 1.26, 14);
    ctx.scale(pf, pf);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 5.4);
    g.addColorStop(0, rgba(SK.blush, B.blush * 0.8));
    g.addColorStop(1, rgba(SK.blush, 0));
    ctx.fillStyle = g;
    ctx.scale(1, 2.6 / 5.4);
    ctx.beginPath();
    ctx.arc(0, 0, 5.4 * 1.15, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // eyes: the open eye on its lids (live), its iris moved by its look and clipped to its white; a shut-eyed
  // expression fading in over lids that have closed
  // (2026-11-29, the player: "found a bug with eyes": the shut eye faded in over the open one, both showing
  // half see-through at once, and the open eye stayed faintly under the shut one for nearly half a second.
  // Never a fade between the two now: her lids close almost wholly on the open eye, then in one frame the shut
  // eye takes its place, growing from a flat line to its curve; opening, it flattens back to a line and her
  // lids open from there. Always one or the other, wholly drawn)
  for (const [x, o] of EYES) {
    const i = o < 0 ? 0 : 1;
    const sp = { lid: B.lid[i], bot: B.bot[i], lift: B.lift[i], wide: B.wide, look: [0, 0], ik: 1 };
    const su = clamp((Math.min(B.shut, B.lid[i]) - 0.9) / 0.09, 0, 1);
    if (su <= 0) {
      ctx.save();
      const P = new Painter({ out: T.out, lw: LWD });
      openEye(P, head, x, EYE_Y, o, sp, 'under');
      P.paint(ctx, k, 'fill');
      const E = eyeShape(x, EYE_Y, o, sp);
      const white = poly([...cr(E.top, false, 6), ...cr(E.bot, false, 6).slice(1)]);
      ctx.save();
      ctx.clip(white);
      const ix0 = x + o * 0.2;
      const iy0 = EYE_Y + 10.6 * 0.06;
      const ix = ix0 + B.look[0] * E.w * 0.5;
      const iy = EYE_Y + E.h * 0.06 + B.look[1] * E.h * 0.5;
      ctx.translate(ix, iy);
      ctx.scale(B.ik, B.ik);
      ctx.translate(-ix0, -iy0);
      drawPiece(ctx, irisPiece(o), 'fill', flash);
      ctx.restore();
      const P2 = new Painter({ out: T.out, lw: LWD });
      openEye(P2, head, x, EYE_Y, o, sp, 'over');
      P2.paint(ctx, k, 'fill');
      ctx.restore();
    }
    else {
      ctx.save();
      const sy = 0.25 + 0.75 * su * su * (3 - 2 * su);
      ctx.translate(0, EYE_Y);
      ctx.scale(1, sy);
      ctx.translate(0, -EYE_Y);
      drawPiece(ctx, closedPiece(B.shutKind, o), 'fill', flash);
      ctx.restore();
    }
  }
  // brows, nose (twitching), mouth
  const P3 = new Painter({ out: T.out, lw: LWD });
  browsBones(P3, head, B.brows);
  P3.paint(ctx, k, 'fill');
  ctx.save();
  ctx.translate(0.2, 13.5);
  ctx.scale(1 + B.nose * 0.07, 1 - B.nose * 0.06);
  ctx.translate(-0.2, -13.5 + B.nose * 0.25);
  drawPiece(ctx, nosePiece(), 'fill', flash);
  ctx.restore();
  const P4 = new Painter({ out: T.out, lw: LWD });
  mouthBones(P4, head, B.mouth);
  P4.paint(ctx, k, 'fill');
}

// (`hs`: another hair's shadow on the face, { key, draw(P, head) }, for trying hair samples on her face)
export function facePiece(name, blink = false, say = null, hs = null) {
  const ex = EXPR[name] ?? EXPR.prim;
  const { SK } = T;
  return piece(`ch:face:${EYE.style}:${name}:${blink ? 1 : 0}:${say ?? ''}:${hs?.key ?? ''}`, [-24, -27, 24, 28], (P) => {
    const head = HEAD();
    faceBase(P, head, hs);
    // blush: wide and soft over her round cheeks
    for (const [bx] of EYES) P.detail(ell(bx * 1.26, 14, 5.4, 2.6), rgba(SK.blush, ex.blush * 0.8), { clip: head, blur: 1.2 });
    const kind = blink ? 'down' : ex.closed;
    for (const [x, o] of EYES) {
      if (kind) closedEye(P, x, EYE_Y, o, kind);
      else openEye(P, head, x, EYE_Y, o, ex.eye);
    }
    browsBones(P, head, browsOf(ex.brow, ex.tw ?? 0));
    noseArt(P, head);
    mouthBones(P, head, MOUTH_BONES[say ?? ex.mouth] ?? MOUTH_BONES.prim);
  }, { out: T.out, lw: LWD });
}

// ---------- Drawing her head each frame (in its own frame, its middle at the origin) ----------
// q: { face, jig (the soft-body jolt), sway (the hair and hat's lag), mouth }
// (for trying back-hair samples on her: a piece drawn in place of her back hair)
export const BACK_TRY = { piece: null };
// (2026-11-29, the player: the ears were "off centre and poking out": drawn between her crown and her back
// hair, each ear's outer side stood out over the back hair. Now they're drawn behind all her hair, seated a
// little in on her head and tilted out with its curve, so each rises from behind her hair line, its base
// never seen; each still turns and bends along its three joints from its root)
const EARS = [
  ['earL', -1],
  ['earR', 1],
];
function drawEars(ctx, a, mode, flash) {
  const P = a.parts ?? {};
  for (const [part, sd] of EARS) {
    ctx.save();
    ctx.translate(sd * 13.4, -26.6);
    ctx.rotate(sd * 0.24);
    ctx.translate(-sd * 16.2, 25);
    const chain = P[`${part}Chain`] ?? [P[part] ?? 0];
    bentPiece(ctx, earPiece(sd), mode, flash, [[sd * 16.2, -25], [sd * 16.2, -29.2], [sd * 16.2, -33.4]], chain);
    ctx.restore();
  }
}
export function drawHeadBack(ctx, a, mode, q, flash) {
  const j = clamp(q.jig ?? 0, -1, 1);
  drawEars(ctx, a, mode, flash);
  ctx.save();
  // (the waves give softly about their roots, keeping their volume; pinned, 2026-11-29: only a hint)
  ctx.translate(0, -10);
  ctx.scale(1 + j * 0.01, 1 / (1 + j * 0.01));
  ctx.translate(0, 10);
  aboutPivot(ctx, 0, -24, a.parts?.backHair ?? 0);
  drawPiece(ctx, BACK_TRY.piece ?? backPiece(), mode, flash);
  // (each of the six locks along its own three joints, from its root toward its tip)
  if (!BACK_TRY.piece) BACK_LOCKS.forEach(([, line], i) => {
    const chain = a.parts?.[`bh${i}Chain`] ?? [a.parts?.[`bh${i}`] ?? 0];
    bentPiece(ctx, backLockPiece(i), mode, flash, [line[0], alongLine(line, 0.4), alongLine(line, 0.72)], chain);
  });
  ctx.restore();
}
export function drawHeadFront(ctx, a, mode, q, flash) {
  const t = a.t ?? 0;
  const f = FACES.includes(q.face) ? q.face : 'prim';
  const blink = !EXPR[f].closed && (t % 5.3) < 0.13;
  // (her face on its bones when her pose has set them; the old whole-face pictures otherwise: sheets, tests)
  if (q.bones) drawFaceBones(ctx, a, mode, q.bones, flash);
  else drawPiece(ctx, facePiece(f, blink, q.mouth ?? null), mode, flash);
  const sw = clamp(q.sway ?? 0, -0.08, 0.08);
  const hairAt = () => {
    ctx.translate(6, -30);
    ctx.rotate(sw * 0.2);
    ctx.translate(-6, 30);
  };
  // (the side panels, her ears, then the crown and fringe; each hair piece's outline drawn again over her
  // face in the fill pass, the face's fill having covered it there: Lady Marigold's way)
  // (each with its part's turn about its own root: the side locks at her temples, the ears where they sit
  // on her head, the crown and fringe at the top of her head)
  const P = a.parts ?? {};
  const list = [
    [sidePiece(-1), 'sideL', -18.6, -12],
    [sidePiece(1), 'sideR', 18.6, -12],
    [topPiece(), 'fringe', 0, -30],
    ...FRINGE_LOCKS.map((l, i) => [fringeLockPiece(i), `fr${i}`, 0, -30]),
    [pinPiece(), 'fr0', 0, -30],
  ];
  // (2026-11-29, more bones: each ear in three joints up from its root, each side lock in three down from her
  // temple; each bends along itself, its picture drawn in thin bands that follow its joints)
  const BEND = {
    sideL: { joints: [SIDE(-1)[0], alongLine(SIDE(-1), 0.45), alongLine(SIDE(-1), 0.8)] },
    sideR: { joints: [SIDE(1)[0], alongLine(SIDE(1), 0.45), alongLine(SIDE(1), 0.8)] },
  };
  // (a fringe lock: turned with the whole fringe about the top of her head, then bent along its own two
  // joints from its root toward its tip)
  FRINGE_LOCKS.forEach(([line], i) => {
    BEND[`fr${i}`] = { joints: [line[0], alongLine(line, 0.5)], under: 'fringe' };
  });
  const put = (pc, part, px, py, m2, fl) => {
    const B = BEND[part];
    const chain = P[`${part}Chain`] ?? [P[part] ?? 0];
    if (B?.under) aboutPivot(ctx, px, py, P[B.under] ?? 0);
    if (B) bentPiece(ctx, pc, m2, fl, B.joints, chain);
    else {
      aboutPivot(ctx, px, py, P[part] ?? 0);
      drawPiece(ctx, pc, m2, fl);
    }
  };
  // (the outlines over her face first, for every piece, then the pieces themselves: a lock's outline never
  // drawn over the lock before it)
  const sameGroup = (k) => (k.startsWith('ch:fr') || k === 'ch:top' || k === 'ch:pin' ? 'top' : k);
  for (let i = 0; i < list.length; ) {
    let j = i + 1;
    while (j < list.length && sameGroup(list[j][0].key) === sameGroup(list[i][0].key)) j++;
    const grp = list.slice(i, j);
    if (mode === 'fill') {
      for (const [pc, part, px, py] of grp) {
        if (pc.key.startsWith('ch:ear')) continue;
        ctx.save();
        ctx.clip(HEAD());
        hairAt();
        put(pc, part, px, py, 'line', 0);
        ctx.restore();
      }
    }
    for (const [pc, part, px, py] of grp) {
      ctx.save();
      hairAt();
      put(pc, part, px, py, mode, flash);
      ctx.restore();
    }
    i = j;
  }
}
