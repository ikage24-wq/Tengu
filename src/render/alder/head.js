// Mother Alder's head, final art (2026-11-29; drawn from scratch after the concept, built the way Lady Chanterelle's and
// Warden Nightquill's were: Lady Marigold's art style, the hair rules in the game's CLAUDE.md). Painted with the bosses'
// fine painting kit (render/bossart/kit.js) in her own design units (a face about 41 wide, its middle at the origin), one
// light from the upper right. Her hair, ears, braid and crown: hair.js.
// The ancient dryad of the oldest tree, dozing for a hundred years: serene, gentle, slow, motherly.
//   face   her own: a gentle, slightly long face, soft cheeks, a small soft pointed chin
//   eyes   her own: long gentle almonds, the outer corners drooping (serene, sleepy), a jade iris of growth rings round an
//          amber heart like sap, a seed for a pupil, a dewdrop glint; long soft lashes
//   brows  two willow leaves
//   mouth  small, a petal's bow, its corners curling like a tendril's tips
// (2026-12-15: her face on bones like the other two's, so one expression melts into the next instead of swapping a whole
// picture; every line thinning to nothing at its ends)
import { TAU, clamp, cr, poly, ell, ribbon, swell, rgba, mixHex, lin, rad, piece, drawPiece, drawPieceRows, Painter } from '../bossart/kit.js';
import { aboutPivot, bendPiece } from '../bossart/parts.js';
import { thin } from '../bossart/locks.js';
import { G, NX, T, LWD } from './headtones.js';
import { FRINGE_LOCKS, SIDE_LOCKS, BACK_LOCKS, backPiece, backLockPiece, sidePiece, braidPiece, topPiece, fringeLockPiece, earPiece, crownPiece } from './hair.js';

export { G, T };

// (a point a share f of the way along a line, by length)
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
// (a piece bent along its joints, drawn row by row: bossart/parts.js bendPiece)
const bentPiece = (ctx, pc, mode, flash, joints, chain) => bendPiece(ctx, (y0, y1) => drawPieceRows(ctx, pc, mode, flash, y0, y1), joints, chain, pc.box[1] - 4, pc.box[3] + 4);

// ---------- Her face's shape (kept exactly: the player picked it) ----------
const HEAD_PTS = (() => {
  const jaw = (x, y) => x * NX * (y > 8 ? 1 - 0.05 * ((y - 8) / 19) : 1);
  const upR = [[0, -24], [11.4, -22.4], [17.8, -16], [20.2, -6.6], [20.2, 2.4]].map(([x, y]) => [jaw(x, y), y]);
  const lowR = [[19.4, 9.6], [17.4, 15.4], [13.8, 20.2], [9.2, 23.8], [4.6, 26], [1.4, 26.8]].map(([x, y]) => [jaw(x, y), y]);
  const lowL = lowR.map(([x, y]) => [-x, y]).reverse();
  const upL = upR.slice(1).map(([x, y]) => [-x, y]).reverse();
  return cr([...upR, ...lowR, [0, 27], ...lowL, ...upL], true, 3);
})();
export const HEAD = () => poly(HEAD_PTS);

// ---------- Faces ----------
// Each expression: eye (lid lowered, iris size ik, look, wide) or closed; mouth; brow (raised +, drawn down -; sad: inner
// ends lifted); blush.
const EXPR = {
  serene: { eye: { lid: 0.34 }, mouth: 'soft', brow: 0.2, blush: 0.45 },
  asleep: { closed: 'down', mouth: 'soft', brow: 0.1, blush: 0.45 },
  drowsy: { eye: { lid: 0.6 }, mouth: 'small', brow: 0.3, blush: 0.4 },
  waking: { eye: { lid: 0, wide: 1.12, ik: 0.9 }, mouth: 'o', brow: 0.9, blush: 0.5 },
  smile: { closed: 'happy', mouth: 'smile', brow: 0.4, blush: 0.7 },
  sad: { eye: { lid: 0.3, look: [0, 0.18] }, mouth: 'frown', brow: 0.6, sad: true, blush: 0.4 },
  stern: { eye: { lid: 0.36, bot: 0.1 }, mouth: 'flat', brow: -1, blush: 0.3 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: 1, blush: 0.4 },
  dizzy: { closed: 'dizzy', mouth: 'wave', brow: 0.6, blush: 0.4 },
  // (her lullaby fight, 2026-11-30: she fights asleep, singing, tossing in her sleep; her eyes open only to look on the
  // tank tenderly, to plead and to let go)
  troubled: { closed: 'down', mouth: 'frown', brow: 0.5, sad: true, blush: 0.35 },
  restless: { closed: 'press', mouth: 'wave', brow: 0.85, sad: true, blush: 0.4 },
  sing: { closed: 'down', mouth: 'o', brow: 0.55, blush: 0.55 },
  tender: { eye: { lid: 0.5, look: [0, 0.16], bot: 0.08 }, mouth: 'soft', brow: 0.55, blush: 0.7 },
  worried: { eye: { lid: 0.12, wide: 1.04, look: [0, 0.12] }, mouth: 'small', brow: 0.75, sad: true, blush: 0.45 },
  plead: { eye: { lid: 0.06, wide: 1.08, ik: 1.04 }, mouth: 'o', brow: 0.85, sad: true, blush: 0.55 },
};
export const FACES = Object.keys(EXPR);
// (her eyes sized with her face: when it went NX as wide they were left as big and crowded it, up against her side locks;
// the player: "her face kinda looks ugly")
const EK = 0.9;
const EYES = [[-8.2, -1], [8.2, 1]];
const EYE_Y = 6.8;
// long gentle almonds, the outer corners drooping (serene), the lid flattening as it lowers
function eyeShape(x, y, o, sp) {
  const w = 12.8 * EK;
  const h = 10.4 * EK * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const b = (sp.bot ?? 0) * h;
  const inner = [x - o * w * 0.48, y + h * 0.02];
  const outer = [x + o * w * 0.52, y + h * 0.16];
  const top = [inner, [x - o * w * 0.3, y - h * 0.44 + L * 0.9], [x + o * w * 0.06, y - h * 0.5 + L], [x + o * w * 0.38, y - h * 0.3 + L * 0.85], outer];
  const bot = [outer, [x + o * w * 0.36, y + h * 0.44 - b], [x, y + h * 0.5 - b], [x - o * w * 0.34, y + h * 0.4 - b], inner];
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
    const [nx, ny] = normalAt(mid, i, 1);
    Lp.push([mid[i][0] - nx * wid[i] * 0.5, mid[i][1] - ny * wid[i] * 0.5]);
    Rp.push([mid[i][0] + nx * wid[i] * 0.5, mid[i][1] + ny * wid[i] * 0.5]);
  }
  return poly(cr([...Lp, ...Rp.reverse()], true, 3));
};
// (drawn in layers, `layer`: 'under' (the lid's colour, the white), 'iris' (iris, pupil, glints, drawn centred: moved by
// its look and clipped to the white live), 'over' (the lid's shade, the lashes, the crease, the lower lid); 'all' together)
function openEye(P, clip, x, y, o, sp, layer = 'all') {
  const E = eyeShape(x, y, o, sp);
  const { EY, SK } = T;
  const top = cr(E.top, false, 6);
  const bot = cr(E.bot, false, 6);
  const white = poly([...top, ...bot.slice(1)]);
  const W = layer === 'iris' ? null : white;
  const C = (...xs) => {
    const v = xs.filter(Boolean);
    return v.length ? v : undefined;
  };
  if (layer === 'all' || layer === 'under') {
    P.detail(poly(ribbon(top.map(([px, py]) => [px, py - 1.8]), (u) => 2.4 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 0.2, { n: 1 })), rgba('#dca090', 0.42), { clip, blur: 1 });
    P.detail(white, lin(x, y - E.h * 0.5, x, y + E.h * 0.5, [[0, '#ece0da'], [0.35, '#ffffff'], [1, '#fff8f2']]), { clip });
  }
  if (layer === 'all' || layer === 'iris') {
    const look = sp.look ?? [0, 0];
    const ir = 5.9 * EK * (sp.ik ?? 1);
    const ix = x + look[0] * E.w * 0.5 + o * 0.3;
    const iy = y + look[1] * E.h * 0.5 + E.h * 0.06;
    const ry = ir * 1.08;
    const iris = ell(ix, iy, ir, ry);
    // Her iris (2026-11-29, "special iris rule": her own, never generic): a cross-section of living wood in jade: soft
    // growth rings, light and dark in turn and a little uneven, round a warm amber heartwood like sap; a pupil shaped like a
    // seed, pointed up as if about to sprout; a dewdrop glint high on it and a small round drop low opposite.
    P.detail(iris, rad(ix, iy - ry * 0.3, ir * 1.3, [[0, EY.mid], [0.6, EY.base], [1, EY.dk]]), { clip: C(W) });
    const ringAt = (rr, wob, ph) => Array.from({ length: 37 }, (_, k) => {
      const an = (k / 36) * TAU;
      const w = 1 + Math.sin(an * 3 + ph) * wob + Math.sin(an * 5 + ph * 2) * wob * 0.5;
      return [ix + Math.cos(an) * ir * rr * w, iy + Math.sin(an) * ry * rr * w];
    });
    for (const [rr, wob, ph, c, al, w] of [[0.9, 0.025, 0.4, 'dk', 0.4, 0.45], [0.78, 0.03, 1.3, 'lt', 0.44, 0.36], [0.67, 0.035, 2.1, 'dk', 0.34, 0.3], [0.57, 0.04, 2.9, 'lt', 0.44, 0.3]]) P.stroke(ringAt(rr, wob, ph), rgba(c === 'dk' ? EY.dk : EY.lt, al), w, { clip: C(W, iris) });
    P.detail(ell(ix, iy - ry * 0.52, ir * 1.1, ry * 0.6), rgba(EY.dk, 0.5), { clip: C(W, iris), blur: 0.8 });
    P.detail(ell(ix, iy + 0.1, ir * 0.48, ry * 0.48), rad(ix, iy + 0.1, ir * 0.5, [[0, rgba(EY.gold, 0.98)], [0.6, rgba(EY.amber, 0.92)], [1, rgba(EY.amber, 0)]]), { clip: C(W, iris), blur: 0.2 });
    P.detail(ell(ix, iy + ry * 0.52, ir * 0.8, ry * 0.4), rgba(EY.lt, 0.66), { clip: C(W, iris), blur: 0.55 });
    P.detail(iris, 'rgba(0,0,0,0)', { clip: C(W, iris), stroke: rgba(EY.dk, 0.8), slw: 1.2, blur: 0.45 });
    P.detail(thin(cr([[ix - ir * 0.66, iy + ry * 0.54], [ix, iy + ry * 0.87], [ix + ir * 0.66, iy + ry * 0.54]], false, 8), 0.8), rgba('#eafff0', 0.95), { clip: C(W, iris), blur: 0.22 });
    P.detail(iris, 'rgba(0,0,0,0)', { clip: C(W), stroke: EY.ring, slw: 0.6 });
    const pr = ir * 0.3;
    const seedP = poly(cr([[ix, iy - pr * 1.55], [ix + pr * 0.62, iy - pr * 0.4], [ix + pr * 0.95, iy + pr * 0.45], [ix + pr * 0.5, iy + pr * 1.05], [ix, iy + pr * 1.15], [ix - pr * 0.5, iy + pr * 1.05], [ix - pr * 0.95, iy + pr * 0.45], [ix - pr * 0.62, iy - pr * 0.4]], true, 3));
    P.detail(seedP, lin(ix, iy - pr * 1.5, ix, iy + pr, [[0, EY.dk], [0.4, EY.pupil], [1, EY.pupil]]), { clip: C(W) });
    const gx = ix - o * ir * 0.42;
    const gy = iy - ry * 0.2;
    const dr = ir * 0.24;
    const dew = poly(cr([[gx, gy - dr * 1.8], [gx + dr * 0.66, gy - dr * 0.3], [gx + dr * 0.86, gy + dr * 0.42], [gx, gy + dr], [gx - dr * 0.86, gy + dr * 0.42], [gx - dr * 0.66, gy - dr * 0.3]], true, 4));
    P.detail(dew, '#ffffff', { clip: C(W) });
    P.detail(ell(ix + o * ir * 0.4, iy + ry * 0.4, ir * 0.14, ir * 0.15), 'rgba(255,255,255,0.95)', { clip: C(W) });
    P.detail(ell(ix + o * ir * 0.2, iy + ry * 0.58, ir * 0.06, ir * 0.07), 'rgba(255,255,255,0.85)', { clip: C(W) });
  }
  if (layer !== 'all' && layer !== 'over') return;
  P.detail(poly(ribbon(top, () => E.h * 0.2, { n: 1 })), rgba('#d4a090', 0.5), { clip: [white], blur: 0.6 });
  // the upper lashes: a soft line hugging the lid, fuller toward the drooping outer corner, a long soft tail curving down and
  // out; two soft lashes at the corner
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
  // a mossy sheen along the line; the lid's crease; the lower lid, its waterline, two small lashes at its outer corner
  P.detail(thin(lashMid.slice(Math.round(N * 0.3), N - 1).map(([px, py]) => [px, py - 0.16]), 0.3), rgba('#7c9a6c', 0.7));
  P.detail(thin(cr(E.top.slice(1, 5).map(([px, py]) => [px, py - 2.4]), false, 10), 0.6), rgba(SK.deep, 0.75));
  P.detail(ell(E.inner[0] + o * 0.6, E.inner[1] - 0.1, 0.9, 0.55), rgba('#f2a6b0', 0.75), { clip: [white], blur: 0.2 });
  P.detail(thin(bot, 0.5), rgba(SK.deep, 0.75));
  P.detail(poly(ribbon(bot.slice(0, Math.round(bot.length * 0.4)), (u) => 0.6 * (1 - u) ** 0.9 + 0.03, { n: 1 })), rgba(T.LASH, 0.75));
  for (const [u, dx, dy] of [[0.12, 1.1, 0.9], [0.24, 0.8, 1]]) {
    const p = bot[Math.round(u * (bot.length - 1))];
    P.detail(poly(ribbon([p, [p[0] + o * dx * 0.5, p[1] + dy * 0.6], [p[0] + o * dx, p[1] + dy]], (v) => 0.4 * (1 - v) + 0.03, { n: 5 })), rgba(T.LASH, 0.7));
  }
}
// Every shut eye one smooth curve, full in its middle and fine at its ends, long lashes resting at its drooping corner.
function closedEye(P, x, y, o, kind) {
  const w = 12.4 * EK;
  const L = T.LASH;
  const band = (pts, wd, n = 10) => P.detail(poly(ribbon(pts, wd, { n })), L);
  const arc = (x0, y0, x1, y1, up) => Array.from({ length: 25 }, (_, i) => {
    const u = i / 24;
    return [x + o * w * (x0 + (x1 - x0) * u), y + y0 + (y1 - y0) * u - up * 4 * u * (1 - u)];
  });
  const full = (u) => 0.36 + 1.1 * Math.sin(Math.PI * Math.min(1, u * 0.84 + 0.06)) ** 0.8;
  const lashes = (list) => {
    for (const [u, y0, dx, dy] of list) band([[x + o * w * u, y + y0], [x + o * (w * u + dx * 0.6), y + y0 + dy * 0.35], [x + o * (w * u + dx), y + y0 + dy]], (v) => 0.8 * (1 - v) ** 0.8 + 0.06);
  };
  if (kind === 'happy') {
    band(arc(-0.5, 1.5, 0.52, 2, 4), full, 1);
    lashes([[0.48, 1.5, 1.6, 1.1], [0.4, 0.1, 1.9, 0]]);
  } else if (kind === 'hurt') {
    // (> <, each point toward the nose: the player, 2026-11-29)
    const tip = [x - o * w * 0.3, y + 0.4];
    for (const dy of [-2.7, 2.6]) band([tip, [x + o * w * 0.08, y + 0.4 + dy * 0.48], [x + o * w * 0.45, y + 0.4 + dy]], (u) => 1.4 - 0.95 * u ** 1.6);
  } else if (kind === 'dizzy') {
    const pts = Array.from({ length: 91 }, (_, k) => {
      const an = (k / 90) * TAU * 2;
      const r = 0.4 + (k / 90) * 3.8;
      return [x + Math.cos(an) * r, y + Math.sin(an) * r];
    });
    band(pts, (u) => 0.3 + 0.75 * Math.sin(Math.PI * (0.12 + u * 0.8)), 1);
  } else {
    // (asleep, or a blink: a long soft curve down to its drooping outer corner; 'press': held tight in a bad dream, a small
    // crease beside it)
    const press = kind === 'press';
    band(arc(-0.48, press ? 0.9 : 0.5, 0.52, press ? 1.2 : 1.7, press ? -0.9 : -1.5), full, 1);
    lashes(press ? [[0.48, 1.4, 1.5, 0.7], [0.36, 2, 1.3, 1.3], [0.2, 2.2, 0.8, 1.4]] : [[0.48, 1.9, 1.5, 1.3], [0.36, 2.5, 1.2, 1.6], [0.22, 2.7, 0.8, 1.6], [0.08, 2.6, 0.4, 1.4]]);
    P.detail(thin(arc(-0.36, -2.2, 0.4, -1.5, -0.4), 0.55), rgba(T.SK.deep, 0.55));
    if (press) P.detail(thin(arc(-0.56, -0.8, -0.44, 1.6, 0.2), 0.5), rgba(T.SK.deep, 0.7));
  }
}
// ---------- Her face on bones: every moving feature eased on its own spring toward what her expression asks ----------
//   brows   each brow's height and its inner and outer end    lids    her upper and lower lids, how wide they open
//   look    where both irises look (their size)               jaw     how open her mouth is
//   corners each corner up or down; bud (a round 'oo')        cheeks  her blush; nose a twitch
// Shutting her eyes: her lids close, then the shut eye swaps in from a flat line (never a fade; CLAUDE.md).
// Her brows (2026-11-29, "eyebrows rule": her own): two willow leaves, long and slender, widest a little in from their inner
// end and tapering to a fine point, sage green with a fine lit midrib; they rise when she wakes, press down at the inner end
// when she's stern, and wilt (inner ends up, outer ends drooping) when she's sad. B.L, B.R: [height, inner, outer], + down
function browsBones(P, clip, B) {
  const { HR } = T;
  for (const [x, o] of EYES) {
    const [b, inner, outer] = o < 0 ? B.L : B.R;
    const cx = x - o * 0.6;
    const cy = EYE_Y - 7 - b * 0.7;
    const line = cr([[cx - o * 4.4 * EK, cy + 0.4 + inner], [cx - o * 1.2 * EK, cy - 0.8 + inner * 0.3], [cx + o * 1.8 * EK, cy - 0.5], [cx + o * 4.4 * EK, cy + outer]], false, 8);
    const brow = poly(ribbon(line, (u) => 0.16 + 1.2 * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.06)) * (1 - u * 0.5), { n: 1 }));
    P.detail(brow, lin(cx - o * 4, cy, cx + o * 4, cy, [[0, HR.base], [0.5, mixHex(HR.base, HR.sh1, 0.5)], [1, HR.sh2]]), { clip });
    P.detail(thin(line.slice(1, Math.round(line.length * 0.86)), 0.3), rgba(HR.hi, 0.85), { clip: [clip, brow] });
  }
}
const browsOf = (ex) => {
  const b = ex.brow ?? 0;
  const v = [b, ex.sad ? -1.5 : Math.min(0, b) * -0.9, ex.sad ? 1.2 : 0.4];
  return { L: v, R: v };
};
// Her mouth (2026-11-29, "mouth rule": her own): an upper lip shaped like a petal's bow, its corners ending in tiny upward
// curls like a tendril's tips; every open mouth a petal or a bud, a rose inside. From its bones: { w (half width), jaw (how
// open), cL, cR (each corner, + up), bud (rounded like a bud), teeth, tongue, wave (a troubled wobble), curl }
function mouthBones(P, clip, M) {
  const { SK } = T;
  const y = 18.6;
  const { jaw, cL, cR, bud, w } = M;
  const op = clamp(jaw * 4, 0, 1);
  const c = (cL + cR) / 2;
  // (closed: one soft line bowing down between its corners; open: the petal's bow, two soft arcs meeting in a dip)
  const mid = 0.1 + 0.4 * clamp(1 + c, 0, 1) * (1 - op) - 0.4 * op;
  const dip = -0.14 + 0.5 * op;
  const top = cr([[-w, y - cL], [-w * 0.5, y + mid], [0, y + mid + dip], [w * 0.5, y + mid], [w, y - cR]], false, 10);
  const line = (pts, al, k = 1) => P.detail(poly(ribbon(pts, (u) => (0.22 + 0.48 * Math.sin(Math.PI * u) ** 0.6) * k, { n: 1 })), rgba(SK.lipDk, al), { clip });
  if (jaw > 0.02) {
    const h = jaw * 4.6;
    const bot = y + h;
    const k = 1 - bud * 0.22;
    const low = cr([[w, y - cR], [w * (0.98 + bud * 0.06), y + h * 0.44], [w * 0.62 * k, y + h * 0.88], [0, bot], [-w * 0.62 * k, y + h * 0.88], [-w * (0.98 + bud * 0.06), y + h * 0.44], [-w, y - cL]], false, 10);
    const mo = poly([...top, ...low]);
    P.detail(mo, lin(0, y, 0, bot, [[0, '#451a24'], [1, '#86384a']]), { clip, stroke: SK.lipDk, slw: 0.42 });
    if (M.tongue > 0.02) {
      const tg = ell(0, bot + 0.1, w * 0.66, Math.min(1.8, h * 0.44));
      P.detail(tg, lin(0, bot - 1.6, 0, bot, [[0, '#ffa4b2'], [1, '#e27088']]), { clip: [mo], alpha: Math.min(1, M.tongue) });
      P.detail(ell(-w * 0.2, bot - Math.min(1.1, h * 0.28), w * 0.2, 0.18), rgba('#ffe8ea', 0.8 * Math.min(1, M.tongue)), { clip: [mo, tg] });
    }
    if (M.teeth > 0.02) {
      const grit = M.tongue < 0.3 ? 1 : 0;
      P.detail(poly(ribbon(top.map(([px, py]) => [px, py + 0.3]), () => 1.5 + grit * 2.4, { n: 1, caps: false })), '#fffaf2', { clip: [mo], alpha: Math.min(1, M.teeth) });
      if (grit) P.detail(thin(cr([[-w * 0.86, y + h * 0.46], [0, y + h * 0.6], [w * 0.86, y + h * 0.46]], false, 8), 0.3), rgba(SK.lipDk, 0.6 * Math.min(1, M.teeth)), { clip: [mo] });
    }
    line(top, 1, 0.8);
  }
  const still = (1 - Math.min(1, M.wave)) * (1 - op);
  if (still > 0.02) {
    line(top, still);
    P.detail(ell(0, y + mid + 1.1, w * 0.5, 0.45), rgba(SK.lip, 0.4 * still), { clip, blur: 0.4 });
  }
  if (M.wave > 0.02) line(cr([[-3, y + 0.6], [-1.5, y - 0.3], [0, y + 0.6], [1.5, y - 0.3], [3, y + 0.6]], false, 10), Math.min(1, M.wave));
  // the corners' tendril curls: up with a smile, down with a frown
  const u = M.curl;
  if (Math.abs(u) > 0.1) for (const sd of [-1, 1]) {
    const [cx, cy] = [sd * w, y - (sd < 0 ? cL : cR)];
    P.detail(poly(ribbon(cr([[cx - sd * 0.1, cy], [cx + sd * 0.5, cy - 0.16 * u], [cx + sd * 0.66, cy - 0.62 * u], [cx + sd * 0.34, cy - 0.86 * u]], false, 6), (v) => 0.46 * (1 - v) ** 0.7 + 0.05, { n: 1 })), rgba(SK.lipDk, 0.9 * Math.min(1, Math.abs(u))), { clip });
  }
}
// The base: her head, its shading, the fringe's shadow (no eyes, brows, nose, mouth or blush: those are on bones)
function faceBase(P, head) {
  const { SK } = T;
  P.add(head, lin(0, -24, 0, 27, [[0, SK.hi], [0.55, SK.base], [1, mixHex(SK.base, SK.sh1, 0.45)]]), true, { stroke: rgba(SK.deep, 0.3), slw: 0.5 });
  P.glow(head, 7, -6, 18, SK.hi, 0.42);
  P.band(head, [[-19.6, -6], [-20, 4], [-18.6, 13], [-13.4, 21]].map(([x, y]) => [x * NX, y]), swell(3.4, 0.3), rgba(SK.sh1, 0.62), { blur: 1.2 });
  P.glow(head, 12, 10.6, 7, SK.hi, 0.6);
  for (const sd of [-1, 1]) P.band(head, [[sd * 19, 11], [sd * 16.8, 17], [sd * 12.6, 21.6], [sd * 6.4, 25.2]].map(([x, y]) => [x * NX * 0.97, y]), swell(2.2, 0.2), rgba(SK.sh1, sd < 0 ? 0.44 : 0.26), { blur: 1.1 });
  P.detail(ell(0.6, 24.4, 3, 1.5), rad(0.6, 24.4, 3, [[0, rgba(SK.hi, 0.75)], [1, rgba(SK.hi, 0)]]), { clip: head });
  for (const [line, w, , main] of FRINGE_LOCKS) if (main) P.detail(poly(ribbon(line.map(([x, y]) => [x * NX + 0.4, y + 2]), w, { n: 8 })), rgba(SK.sh2, 0.5), { clip: head, blur: 0.8 });
  P.band(head, [[20, -2], [19.8, 7], [17.8, 14], [13.4, 20]].map(([x, y]) => [x * NX * 0.98, y]), swell(1, 0.1), rgba('#fff6ea', 0.85), { blur: 0.5 });
}
const faceBasePiece = () => piece('al:faceBase', [-24, -27, 24, 29], (P) => faceBase(P, HEAD()), { out: T.out, lw: LWD });
// her nose: small and straight, a soft shade down its shadow side, a tip of light
function noseArt(P, head) {
  const { SK } = T;
  P.detail(thin(cr([[-0.5, 9.6], [-0.9, 12.4], [-0.5, 14.2]], false, 8), 0.8), rgba(SK.sh2, 0.65), { clip: head, blur: 0.25 });
  P.detail(ell(-0.2, 14.8, 1.2, 0.55), rgba(SK.sh2, 0.55), { clip: head, blur: 0.4 });
  P.detail(ell(0.1, 13.9, 0.9, 0.8), rgba('#f6b4ac', 0.3), { clip: head, blur: 0.4 });
  P.detail(ell(0.35, 13.6, 0.5, 0.38), rgba('#ffffff', 0.9), { clip: head, blur: 0.1 });
}
const nosePiece = () => piece('al:nose', [-4, 8, 4, 18], (P) => noseArt(P, HEAD()), { out: T.out, lw: LWD });
function irisPiece(o) {
  const x = EYES.find((e) => e[1] === o)[0];
  return piece(`al:iris:${o}`, [x - 10, EYE_Y - 10, x + 10, EYE_Y + 10], (P) => openEye(P, null, x, EYE_Y, o, { look: [0, 0], ik: 1, wide: 1, lid: 0, bot: 0 }, 'iris'), { out: T.out, lw: LWD });
}
function closedPiece(kind, o) {
  const x = EYES.find((e) => e[1] === o)[0];
  return piece(`al:shut:${kind}:${o}`, [x - 10, EYE_Y - 8, x + 10, EYE_Y + 8], (P) => closedEye(P, x, EYE_Y, o, kind), { out: T.out, lw: LWD });
}
const rest = { jaw: 0, cL: 0, cR: 0, bud: 0, teeth: 0, tongue: 0, wave: 0, curl: 0 };
const MOUTH_BONES = {
  soft: { ...rest, w: 2.4, curl: 1, cL: 0.06, cR: 0.06 },
  small: { ...rest, w: 1.1, jaw: 0.3, bud: 1 },
  o: { ...rest, w: 1.6, jaw: 0.6, bud: 1, tongue: 1 },
  frown: { ...rest, w: 2.4, cL: -0.9, cR: -0.9, curl: -0.8 },
  flat: { ...rest, w: 2.3, cL: -0.3, cR: -0.36 },
  grit: { ...rest, w: 3, jaw: 0.46, cL: -0.1, cR: -0.1, teeth: 1 },
  wave: { ...rest, w: 3, wave: 1 },
  smile: { ...rest, w: 2.8, jaw: 0.56, cL: 0.4, cR: 0.4, tongue: 1, curl: 1 },
  'say-m': { ...rest, w: 2.1, cL: 0.1, cR: 0.1 },
  'say-s': { ...rest, w: 1.9, jaw: 0.35, tongue: 1 },
  'say-a': { ...rest, w: 2.3, jaw: 0.68, tongue: 1 },
  'say-o': { ...rest, w: 1.4, jaw: 0.54, bud: 1 },
  'say-e': { ...rest, w: 2.7, jaw: 0.34, teeth: 1, tongue: 0.4 },
  'say-!': { ...rest, w: 3, jaw: 0.86, teeth: 1, tongue: 1 },
};
// Eases her face bones toward her expression (once a frame, from her pose): q.face, q.mouth; st her rig's state.
export function faceBones(st, q, t, dt) {
  const ex = EXPR[q.face] ?? EXPR.serene;
  const sp = (key, goal, k, z = 0.8) => {
    const v = (st[`fb_${key}V`] ?? 0) + ((goal - (st[`fb_${key}`] ?? goal)) * k - (st[`fb_${key}V`] ?? 0) * 2 * Math.sqrt(k) * z) * dt;
    st[`fb_${key}V`] = v;
    st[`fb_${key}`] = (st[`fb_${key}`] ?? goal) + v * dt;
    return st[`fb_${key}`];
  };
  if (!ex.closed) st.fbOpen = q.face;
  const eo = (EXPR[st.fbOpen] ?? EXPR.serene).eye ?? {};
  const shut = ex.closed ? 1 : 0;
  // a slow blink every few seconds, slower than the others' (none while shut)
  const bt = ((t % 6.1) + 6.1) % 6.1;
  const blink = bt < 0.36 ? Math.sin((bt / 0.36) * Math.PI) : 0;
  const lid = clamp((eo.lid ?? 0) + (1 - (eo.lid ?? 0)) * Math.max(shut, blink * (1 - shut)), 0, 1);
  const B = {
    lid: sp('lid', lid, 240),
    bot: sp('bot', eo.bot ?? 0, 110),
    wide: sp('wide', eo.wide ?? 1, 120, 0.7),
    ik: sp('ik', eo.ik ?? 1, 120, 0.7),
    shut: clamp(sp('shut', shut, 220, 0.9), 0, 1),
  };
  if (ex.closed) st.fbShutKind = ex.closed;
  B.shutKind = st.fbShutKind ?? 'down';
  // (a pose can steer her gaze: q.look, [x, y] in eye widths, + right and down)
  const lk = q.look ?? eo.look ?? [0, 0];
  const g = Math.floor((t + 1.3) / 4.2);
  B.look = [sp('lookX', lk[0] + Math.sin(g * 12.9898) * 0.1, 90), sp('lookY', lk[1] + Math.sin(g * 78.233) * 0.05, 90)];
  const bv = browsOf(ex).L;
  B.brows = { L: bv.map((v, i) => sp(`bL${i}`, v, 90, 0.7)), R: bv.map((v, i) => sp(`bR${i}`, v, 80, 0.7)) };
  const M0 = MOUTH_BONES[q.mouth ?? ex.mouth] ?? MOUTH_BONES.soft;
  B.mouth = {};
  for (const [k, v] of Object.entries(M0)) B.mouth[k] = sp(`m_${k}`, v, k === 'jaw' ? 190 : 130, 0.75);
  B.mouth.jaw = Math.max(0, B.mouth.jaw);
  B.mouth.bud = clamp(B.mouth.bud, 0, 1);
  B.blush = Math.max(0, sp('blush', ex.blush ?? 0.4, 50, 0.9));
  const nt = ((t % 5.3) + 5.3) % 5.3;
  B.nose = sp('nose', nt < 0.3 ? Math.sin((nt / 0.3) * TAU) * 0.4 : 0, 400, 0.5);
  q.bones = B;
  return B;
}
// her face from its bones, in the fill pass (the base piece draws its outline in the line pass)
function drawFaceBones(ctx, mode, B, flash) {
  drawPiece(ctx, faceBasePiece(), mode, flash);
  if (mode !== 'fill') return;
  const T0 = ctx.getTransform();
  const k = Math.hypot(T0.a, T0.b);
  const head = HEAD();
  ctx.save();
  ctx.clip(head);
  for (const [bx] of EYES) {
    ctx.save();
    ctx.translate(bx * 1.22, 14.4);
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 5.6);
    gr.addColorStop(0, rgba(T.SK.blush, B.blush * 0.85));
    gr.addColorStop(1, rgba(T.SK.blush, 0));
    ctx.fillStyle = gr;
    ctx.scale(1, 0.48);
    ctx.beginPath();
    ctx.arc(0, 0, 5.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  const paint = (draw) => {
    const P = new Painter({ out: T.out, lw: LWD });
    draw(P);
    P.paint(ctx, k, 'fill');
  };
  // (a blink, too, ends on the shut eye)
  const su = clamp((B.lid - 0.9) / 0.09, 0, 1);
  for (const [x, o] of EYES) {
    ctx.save();
    if (su <= 0) {
      const sp = { lid: B.lid, bot: B.bot, wide: B.wide, look: [0, 0], ik: 1 };
      paint((P) => openEye(P, head, x, EYE_Y, o, sp, 'under'));
      const E = eyeShape(x, EYE_Y, o, sp);
      ctx.save();
      ctx.clip(poly([...cr(E.top, false, 6), ...cr(E.bot, false, 6).slice(1)]));
      const ix0 = x + o * 0.3;
      const iy0 = EYE_Y + 10.4 * EK * 0.06;
      ctx.translate(ix0 + B.look[0] * E.w * 0.5, iy0 + B.look[1] * E.h * 0.5);
      ctx.scale(B.ik, B.ik);
      ctx.translate(-ix0, -iy0);
      drawPiece(ctx, irisPiece(o), 'fill', flash);
      ctx.restore();
      paint((P) => openEye(P, head, x, EYE_Y, o, sp, 'over'));
    } else {
      ctx.translate(0, EYE_Y);
      ctx.scale(1, 0.25 + 0.75 * su * su * (3 - 2 * su));
      ctx.translate(0, -EYE_Y);
      drawPiece(ctx, closedPiece(B.shut > 0.06 ? B.shutKind : 'down', o), 'fill', flash);
    }
    ctx.restore();
  }
  paint((P) => browsBones(P, head, B.brows));
  ctx.save();
  ctx.translate(0, 13.8);
  ctx.scale(1 + B.nose * 0.06, 1 - B.nose * 0.05);
  ctx.translate(0, -13.8 + B.nose * 0.2);
  drawPiece(ctx, nosePiece(), 'fill', flash);
  ctx.restore();
  paint((P) => mouthBones(P, head, B.mouth));
}
// (a whole face as one picture, for sheets and tests: the same parts, at rest)
export function facePiece(name, blink = false, say = null) {
  const ex = EXPR[name] ?? EXPR.serene;
  return piece(`al:face:${name}:${blink ? 1 : 0}:${say ?? ''}`, [-24, -27, 24, 29], (P) => {
    const head = HEAD();
    faceBase(P, head);
    for (const [bx] of EYES) P.detail(ell(bx * 1.22, 14.4, 5.2, 2.4), rgba(T.SK.blush, ex.blush * 0.8), { clip: head, blur: 1.2 });
    for (const [x, o] of EYES) {
      if (blink || ex.closed) closedEye(P, x, EYE_Y, o, ex.closed ?? 'down');
      else openEye(P, head, x, EYE_Y, o, ex.eye);
    }
    browsBones(P, head, browsOf(ex));
    noseArt(P, head);
    mouthBones(P, head, MOUTH_BONES[say ?? ex.mouth] ?? MOUTH_BONES.soft);
  }, { out: T.out, lw: LWD });
}

// ---------- Drawing her head each frame ----------
// q: { face, jig, sway, mouth, look, bones }; a.parts her parts rig (alder/index.js AL_PARTS)
export function drawHeadBack(ctx, a, mode, q, flash) {
  const j = clamp(q.jig ?? 0, -1, 1);
  ctx.save();
  ctx.scale(NX, 1);
  aboutPivot(ctx, 0, -24, a.parts?.backHair ?? 0);
  ctx.translate(0, -10);
  ctx.scale(1 + j * 0.02, 1 / (1 + j * 0.02));
  ctx.translate(0, 10);
  drawPiece(ctx, backPiece(), mode, flash);
  // (each of the six waves along its own three joints, from its root toward its tip)
  BACK_LOCKS.forEach(([, line], i) => bentPiece(ctx, backLockPiece(i), mode, flash, [line[0], alongLine(line, 0.42), alongLine(line, 0.72)], a.parts?.[`bh${i}Chain`] ?? [0]));
  ctx.restore();
}
const SL = [SIDE_LOCKS(-1)[0][0], SIDE_LOCKS(1)[0][0]];
const BEND = {
  sideL: { joints: [SL[0][0], alongLine(SL[0], 0.4), alongLine(SL[0], 0.74)] },
  sideR: { joints: [SL[1][0], alongLine(SL[1], 0.4), alongLine(SL[1], 0.74)] },
  braid: { joints: [[-17.4, -7], [-16.8, 5], [-16.2, 17]] },
  crown: { joints: null, under: 'fringe' },
};
FRINGE_LOCKS.forEach(([line], i) => {
  BEND[`fr${i}`] = { joints: [line[0], alongLine(line, 0.5)], under: 'fringe' };
});
export function drawHeadFront(ctx, a, mode, q, flash) {
  const t = a.t ?? 0;
  const f = FACES.includes(q.face) ? q.face : 'serene';
  const P = a.parts ?? {};
  // (her leaf ears first, under her side locks)
  for (const [s, part] of [[-1, 'earL'], [1, 'earR']]) {
    ctx.save();
    ctx.scale(NX, 1);
    aboutPivot(ctx, s * 20, 2, P[part] ?? 0);
    drawPiece(ctx, earPiece(s), mode, flash);
    ctx.restore();
  }
  // (her face on its bones when her pose has set them; the whole-face pictures otherwise: sheets, tests)
  if (q.bones) drawFaceBones(ctx, mode, q.bones, flash);
  else drawPiece(ctx, facePiece(f, !EXPR[f].closed && (t % 6.1) < 0.16, q.mouth ?? null), mode, flash);
  const sw = clamp(q.sway ?? 0, -0.08, 0.08);
  // (the side locks, her braid, then the crown of her head and the fringe's locks over their roots, then her circlet; each
  // hair piece's outline drawn again over her face in the fill pass, the face's fill having covered it: Lady Marigold's way)
  const groups = [
    [[sidePiece(-1), 0.3, 'sideL', -18.4, -14]],
    [[sidePiece(1), 0.3, 'sideR', 18.4, -14]],
    [[braidPiece(), 0.3, 'braid', -17.4, -7]],
    [[topPiece(), 0.35, 'fringe', 0, -28], ...FRINGE_LOCKS.map((l, i) => [fringeLockPiece(i), 0.35, `fr${i}`, 0, -28])],
    [[crownPiece(), 0.35, 'crown', 0, -30]],
  ];
  const put = ([pc, k, part, px, py], m2, fl) => {
    const B = BEND[part];
    ctx.save();
    ctx.scale(NX, 1);
    aboutPivot(ctx, 0, -30, sw * k);
    if (B?.under) aboutPivot(ctx, 0, -28, P[B.under] ?? 0);
    if (B?.joints) bentPiece(ctx, pc, m2, fl, B.joints, P[`${part}Chain`] ?? [P[part] ?? 0]);
    else {
      aboutPivot(ctx, px, py, P[part] ?? 0);
      drawPiece(ctx, pc, m2, fl);
    }
    ctx.restore();
  };
  for (const grp of groups) {
    const top = grp[0][2] === 'fringe';
    if (mode === 'fill' && (top || grp[0][2].startsWith('side'))) {
      ctx.save();
      ctx.clip(HEAD());
      for (const g of grp) put(g, 'line', 0);
      ctx.restore();
    }
    for (const g of grp) put(g, mode, flash);
    if (!top || mode !== 'fill') continue;
    // (her brows showing faintly through her fringe, the anime way)
    ctx.save();
    ctx.globalAlpha *= 0.6;
    const PB = new Painter({ out: T.out, lw: LWD });
    browsBones(PB, HEAD(), q.bones?.brows ?? browsOf(EXPR[f]));
    PB.paint(ctx, Math.hypot(ctx.getTransform().a, ctx.getTransform().b), 'fill');
    ctx.restore();
  }
}
