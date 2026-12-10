// The Yuki-onna's head, "Holiday Mode", the player's pick C "Beach Nap" (2026-12-10, from four face sketches in
// tv/studio/concept/yuki-faces.png, after the first, grown-up head was turned down as "extremely big and ugly"):
// painted at the bosses' level and her own (the head rules, tests/human-heads.test.js):
//   her face   a young girl's round face: full cheeks widest low, a tiny soft chin; snow-pale skin with a cool lilac
//              shade, lit from the upper right; a warm holiday flush across her cheeks and nose
//   her eyes   big and sleepy: the upper lid heavy and lowered over a big glacier iris, the outer corners drooping
//              (she's on holiday, half asleep in the sun); her signature glint a tiny sun; a soft lash dipping down at
//              the corner; a coral wash on her lids; her mouth a little cat smile
//   her hair   ice-silver, shaded toward violet: side-swept bangs over her forehead from a parting on her near side;
//              a short lock down each cheek; one loose braid over her near shoulder tied with a coral bow; the rest falling
//              behind her to her shoulders
//   on top     sunglasses pushed up on her head (coral frames, sky lenses): a snow spirit pretending she's at the beach
//   her pin    an icicle kanzashi on her near side with a coral hibiscus (she throws it, Icicle Hairpin)
// In face units: about 43 wide, its middle at the origin, y down, her near side +x (turned a little to the front
// right); the painter (index.js) puts it at HC on her head bone, scaled by HK.
import { TAU, lerp, clamp, cr, poly, smooth, ell, ribbon, along, sideOf, taper, swell, rgba, mixHex, lin, rad, hlock, star4, piece } from '../bossart/kit.js';
import { clump, paintGroup, shine, scalp } from '../bossart/hair.js';
import { closeLids } from '../bossart/face.js';

export const HC = [1.1, -125.6];
// (her head drawn at this size on her body, about its middle: small enough to sit on her shoulders as a character's
// head, never a big ball on a stick)
export const HK = 0.8;
const LW = 1.25;
// (her skin's line: soft and warm, at Fawnelle's level of finish, 2026-12-10)
const OUT = '#b08aa6';
// (a snow woman: pale snow-white skin, 2026-12-10 the player; clean white with cool soft shade, her blush warm)
export const SK = { hi: '#ffffff', base: '#fcfdff', sh1: '#eaedf8', sh2: '#d6daf0', sh3: '#bcc0e0', cold: '#e4eeff', blush: '#ff9a9c', flush: '#ffb4a6', lip: '#ec8aa6', lipDk: '#a24f78', mouth: '#7c3463', mouthD: '#521c44', tongue: '#ffa3bd', tongueD: '#e9779a' };
// (her hair: ice-silver, shaded toward violet; outlined in its own deep violet; a coral bounce off her lining)
export const HR = { hi: '#ffffff', lt: '#f0f6ff', base: '#bfcdef', sh1: '#a6b5e6', sh2: '#9a8ad6', deep: '#7466bc', rim: '#f6fbff', out: '#7d88c6', bounce: '#ffc9b8' };
const EY = { dk: '#2a2466', mid: '#5c58c4', base: '#7fb2ee', lt: '#c4ecff', glow: '#f2fcff', pupil: '#231d55', ring: '#d6f4ff' };
const LASH = '#3a2c6c';
const BROW = '#7a70c0';

// ---------- her face's shape ----------
// (a young girl's soft egg-shaped face, as in the sketch: gently round cheeks, slim (2026-12-10, the player on a
// puffed-out version: "head looks fat"), down to a small soft chin, never a point; the far side a
// touch narrower: she's turned a little to you)
const HEAD_PTS = (() => {
  const upR = [[0, -24], [11.4, -22.6], [17.4, -18.4], [20.8, -12], [21.8, -4.6]];
  // (a short young face like the best of the game's (Fawnelle): full cheeks, then a soft short curve to a small round
  // chin; never long or sharp, which made her look old: 2026-12-10, the player)
  const lowR = [[21.8, 1], [21.2, 5.8], [19.4, 10.4], [16.2, 14.4], [12, 17.4], [7, 19.4], [2.6, 20.4]];
  const chin = [0, 20.7];
  const far = (pts) => pts.map(([x, y]) => [-x * 0.94, y]);
  return cr([...upR, ...lowR, chin, ...far(lowR).reverse(), ...far(upR.slice(1)).reverse()], true, 3);
})();
export const HEAD = () => poly(HEAD_PTS);

// ---------- her hair's design ----------
// the parting: on her near side, high on her head
export const PART = [6, -27.4];
// her bangs: from the parting, swept over her forehead toward her far side, the tips resting above her brows; two
// longer pieces down her temples (back to front; they're named CURTAIN for the skin's hair shade)
const CURTAIN = [
  { line: [[2, -27.6], [-8, -24], [-15.6, -17], [-20, -8.6], [-21.8, -1]], w: taper(9.6, 4.6, 0.3), sh: 1 },
  { line: [[8, -27.6], [15.6, -23.4], [20.4, -15.6], [22, -6.4], [22.2, 0.6]], w: taper(9.6, 4.6, 0.3), sh: -1 },
  { line: [[4, -27.4], [-4.6, -23], [-11.4, -16.6], [-15, -11.4], [-16, -8]], w: taper(9, 4.8, 0.3), sh: 1 },
  { line: [[7, -27.2], [12.6, -22.4], [16, -16.4], [17.4, -11.6], [17.6, -8.4]], w: taper(8.6, 4.8, 0.3), sh: -1 },
  { line: [[5, -27.4], [-1.4, -22.6], [-6, -16.4], [-8.4, -11.2], [-9, -7.6]], w: taper(9, 5, 0.3), sh: 1 },
  { line: [[6.6, -27.4], [10, -22], [11.4, -16], [11.4, -11], [11, -7.8]], w: taper(8.4, 5, 0.3), sh: -1 },
  { line: [[6, -27.6], [3, -22.4], [0.4, -16.4], [-1, -11.2], [-1.4, -7.2]], w: taper(9, 5.2, 0.3), sh: 1 },
  { line: [[6.4, -27.4], [6.4, -21.6], [5.6, -15.6], [4.6, -10.8], [4.2, -7.4]], w: taper(8.4, 5, 0.3), sh: -1 },
];
// fine strands over them, so the bangs read as layered hair
const CURTAIN_FINE = [
  { line: [[4.6, -26], [-1, -21], [-5, -15]], w: taper(2.2, 0.7, 0.3), sh: 1 },
  { line: [[7.4, -26], [11.4, -21], [13.4, -15.4]], w: taper(2, 0.7, 0.3), sh: -1 },
  { line: [[3, -25], [-5.6, -20], [-11, -13.6]], w: taper(1.6, 0.6, 0.3), sh: 1 },
];
// her side locks: down each cheek in front of her ear from under the bangs to her jaw, the ends rounded
const sideLine = (k) => {
  // (both locks a touch further out than they were, clear of her big eyes' outer corners and lashes)
  const s = k === 'N' ? 1.06 : -1.02;
  return [[s * 19.6, -10], [s * 21, -2], [s * 21, 6], [s * 20, 13.4], [s * 18.6, 19]];
};
const sideFine = (k) => {
  const s = k === 'N' ? 1.06 : -1.02;
  return [[s * 18.6, -8], [s * 19.8, 0], [s * 19.8, 8], [s * 19, 15]];
};
// (a lock's width: full and even down its length, then rounding off at its end)
const SIDE_W = (u) => (u < 0.78 ? lerp(6.4, 5.4, u / 0.78) : 5.4 * Math.cos(((u - 0.78) / 0.22) * Math.PI * 0.5) ** 0.6 + 0.6);
// her braid, on her near side: from behind her ear (behind her near lock), over her shoulder, down onto her chest; a
// coral bow at its end
const BRAID = [[20.4, -3], [23.4, 7], [23.6, 18.6], [22, 30], [19.8, 41]];
export const LOCK_ROOT = { N: [20.8, -10], F: [-20, -10] };
export const BRAID_ROOT = [20.4, -3];
// the hair behind her: from under the bangs, falling behind her neck to her shoulders, the ends rounded
export const SHEET_END = 38;
const SHEET = [
  { line: [[-2, -24], [-2, 0], [-1.6, 20], [-1.2, SHEET_END]], W: 16, sh: -1 },
  { line: [[-11, -23], [-19.4, -8], [-21.6, 8], [-21.4, 24], [-20.2, SHEET_END - 2]], W: 10.4, sh: 1 },
  { line: [[-15.6, -19], [-22.8, -4], [-24.4, 12], [-23.8, 26], [-22.4, SHEET_END - 4]], W: 7.6, sh: 1 },
  { line: [[-7, -24], [-10.6, -4], [-11.4, 16], [-10.8, SHEET_END - 0.6]], W: 11, sh: 1 },
  { line: [[11, -23], [19.4, -8], [21.6, 8], [21.4, 24], [20.2, SHEET_END - 2]], W: 10.4, sh: -1 },
  { line: [[15.6, -19], [22.8, -4], [24.4, 12], [23.8, 26], [22.4, SHEET_END - 4]], W: 7.6, sh: -1 },
  { line: [[6, -24], [9.6, -4], [10.6, 16], [10, SHEET_END - 0.6]], W: 11, sh: -1 },
];

// ---------- her face's looks ----------
// eye: lid (the upper lid lowered, a share of its height: she rests half-lidded), droop (the outer corner down: hers
// rest drooping), ik (iris size), cross (the inner ends pulled down: cross), look (where she looks); closed: happy ∩,
// down (a blink), calm (a long soft ∪ with lashes, at peace), hurt > <, dizzy spirals; wink: that eye (0 far, 1 near) shut
const EXPR = {
  idle: { eye: { sleepy: 1 }, mouth: 'cat', brow: 0.5, blush: 0.7 },
  blink: { closed: 'down', mouth: 'cat', brow: 0.5, blush: 0.7 },
  sigh: { closed: 'calm', mouth: 'sigh', brow: 0.5, blush: 0.8 },
  bask: { closed: 'calm', mouth: 'cat', brow: 0.4, blush: 0.9 },
  peek: { eye: { sleepy: 0.75, look: [-0.16, 0.02] }, mouth: 'smirk', brow: -0.2, blush: 0.7 },
  happy: { closed: 'happy', mouth: 'grin', brow: 0.2, blush: 0.85 },
  cold: { eye: { lid: 0.46, cross: 0.18, ik: 0.9 }, mouth: 'flat', brow: -1, blush: 0.35 },
  aim: { eye: { lid: 0.2, look: [0.12, 0] }, wink: 0, mouth: 'smirk', brow: -0.5, blush: 0.6 },
  surprised: { eye: { lid: -0.08, ik: 0.82, pupil: 0.7 }, mouth: 'o', brow: 1, blush: 0.5 },
  hurt: { closed: 'hurt', mouth: 'wail', brow: 1.2, blush: 0.4 },
  dizzy: { closed: 'dizzy', mouth: 'wobble', brow: 0.6, blush: 0.4 },
};
export const YK_FACES = Object.keys(EXPR);
const EYE_W = 15;
const EYE_H = 12;
const EYE_Y = 2.6;
// (x, which way is outward, width: the far eye a little narrower, turned away)
const EYES = [[-9.6, -1, 0.92], [10.8, 1, 1]];
const MOUTH = [1, 14.2];
// her mouth and head's middle on her body (the effects)
export const MOUTH_AT = [HC[0] + MOUTH[0], HC[1] + MOUTH[1]];

// Her eyes, at the game's best finish (Fawnelle's, 2026-12-10) but her own: big and wide, set low; a heavy upper lash
// with three clumps flaring off its outer end and a tick at the inner corner; a fine lower lash with two tiny clumps;
// a pink inner corner; a deep ice-blue iris clearing to cyan at the bottom, fine light lines through it, a darker rim,
// a ring round the pupil; a big four-point sparkle, a round light, a small dot and her own gold sun; the lid a little
// lowered (she's on holiday). In units u (the eye 24 wide), about the iris's middle.
function eyeGeom(x, y, w, h, o, sp) {
  const u = w / 24;
  const L = ((sp.lid ?? 0) * 7 + (sp.close ?? 0) * 22) * u;
  const cross = (sp.cross ?? 0) * 5 * u;
  const ic = [x + o * 0.4 * u, y + 1.4 * u];
  const at = (dx, dy) => [ic[0] + o * dx * u, ic[1] + dy * u];
  const inner = at(-12, -0.6 + cross / u);
  const outer = at(12.4, 0.4);
  const lo = (p) => [p[0], Math.min(p[1], ic[1] + 9.4 * u)];
  // sleepy (her holiday default, as in the picked sketch): the upper lid comes down to a nearly flat, lazy line across
  // the top of her iris, sagging a touch toward the outer corner
  const sl = sp.sleepy ?? 0;
  const ly = (open, sleepy) => open + (sleepy - open) * sl;
  const top = [inner, lo(at(-7.4, ly(-8.4, -3.4) + ((L + cross) / u) * 0.85)), lo(at(0.4, ly(-10.6, -3.9) + L / u)), lo(at(7.6, ly(-8.8, -3.4) + (L / u) * 0.9)), outer];
  const bot = [outer, at(10.4, 5), at(5, 8.8), at(-1, 9.6), at(-7, 8.2), at(-10.8, 4.2), inner];
  return { inner, outer, top, bot, ic, u, sl };
}
// her glint: a tiny gold sun, eight short round-ended rays about a round heart
function sunGlint(P, clip, x, y, r, col = '#ffcf5e') {
  for (let i = 0; i < 8; i++) {
    const an = -Math.PI / 2 + (i / 8) * TAU;
    const r0 = r * 0.58;
    const r1 = r * (i % 2 ? 0.86 : 1);
    P.detail(poly(ribbon([[x + Math.cos(an) * r0, y + Math.sin(an) * r0], [x + Math.cos(an) * r1, y + Math.sin(an) * r1]], swell(r * 0.17, r * 0.12), { n: 2 })), col, { clip });
  }
  P.detail(ell(x, y, r * 0.42, r * 0.42), col, { clip });
}
// a lash clump: a curved tapering ribbon from `p` toward `d`, bending by `bend`
function lashClump(P, p, d, len, bend, w0) {
  const n = [-d[1], d[0]];
  const m = [p[0] + d[0] * len * 0.55 + n[0] * bend * len * 0.3, p[1] + d[1] * len * 0.55 + n[1] * bend * len * 0.3];
  const e = [p[0] + d[0] * len + n[0] * bend * len * 0.7, p[1] + d[1] * len + n[1] * bend * len * 0.7];
  P.detail(poly(ribbon([p, m, e], (t) => w0 * (1 - t) + w0 * 0.12, { n: 6 })), LASH);
}
function openEye(P, clip, x, y, w, h, o, sp) {
  const { inner, outer, top, bot, ic, u, sl } = eyeGeom(x, y, w, h, o, sp);
  const topC = cr(top, false, 8);
  const botC = cr(bot, false, 8);
  const eye = poly([...topC, ...botC.slice(1, -1)]);
  const look = sp.look ?? [0, 0];
  const ik = sp.ik ?? 1;
  const ix = ic[0] + look[0] * w;
  const iy = ic[1] + look[1] * w * 0.6;
  const irx = 8.8 * u * ik;
  const iry = 10 * u * ik;
  // the lid: a soft lilac-pink shadow above it, and its crease
  // (the lid's crease follows the lid, just above the lash, even when it's lowered: a crease left up where the open
  // lid was read as a second pair of brows, 2026-12-10 the player)
  P.detail(poly(ribbon(top.slice(0, 5).map(([px, py]) => [px, py - 2.2 * u]), (t) => (1.4 + 1.6 * t) * u, { n: 6 })), rgba('#e8a8bc', 0.35), { clip, blur: 0.9 });
  P.band(clip, top.slice(1, -1).map(([px, py]) => [px, py - 2.6 * u]), swell(0.32 * u * 2, 0.05), rgba('#b08aa6', 0.5), { n: 4, blur: 0.1 });
  // the white, cool under the lid, and a pink inner corner
  P.detail(eye, lin(ix, iy - iry, ix, iy + iry, [[0, '#e6e8fa'], [0.4, '#fbfcff'], [1, '#ffffff']]));
  P.detail(ell(inner[0] + o * 1.4 * u, inner[1] + 1.4 * u, 1.8 * u, 1.6 * u), rgba('#f4a8bc', 0.75), { clip: eye, blur: 0.25 });
  // the iris
  const iris = ell(ix, iy, irx, iry);
  const IC = [eye, iris];
  P.detail(iris, lin(ix, iy - iry, ix, iy + iry, [[0, '#24307e'], [0.35, '#3c62b8'], [0.7, '#5fb0e2'], [1, '#b2f0f8']]), { clip: eye });
  // (fine light lines from the pupil out, like frost on glass)
  for (let k = 0; k < 14; k++) {
    const q = Math.PI * 0.06 + (k / 13) * Math.PI * 0.88;
    const r1 = k % 2 ? 0.74 : 0.9;
    P.detail(poly(ribbon([[ix + Math.cos(q) * irx * 0.4, iy + Math.sin(q) * iry * 0.4], [ix + Math.cos(q) * irx * r1, iy + Math.sin(q) * iry * r1]], (t) => 0.28 * (1 - t) + 0.08, { n: 2 })), rgba('#e8fbff', 0.32), { clip: IC });
  }
  // (a crescent of light pooled in its bottom, and a darker rim)
  const pool = new Path2D();
  pool.ellipse(ix, iy + iry * 0.18, irx * 0.84, iry * 0.76, 0, Math.PI * 0.1, Math.PI * 0.9);
  pool.ellipse(ix, iy + iry * 0.02, irx * 0.8, iry * 0.62, 0, Math.PI * 0.88, Math.PI * 0.12, true);
  pool.closePath();
  P.detail(pool, rgba('#d2fbff', 0.85), { clip: IC, blur: 0.25 });
  P.items.push({ path: iris, line: false, strokeOnly: rgba('#1c2466', 0.75), slw: 0.55, clip: eye });
  // the pupil, a soft ring round it
  const pk = sp.pupil ?? 1;
  P.items.push({ path: ell(ix, iy + 0.6 * u, 5.6 * u * pk, 6.6 * u * pk), line: false, strokeOnly: rgba('#9fdcff', 0.45), slw: 0.4, clip: eye });
  P.detail(ell(ix, iy + 0.6 * u, 4 * u * pk, 5 * u * pk), '#1c2466', { clip: eye });
  // the lid's shade across the top of the eye
  P.band(eye, topC, () => 2.4 * u, rgba('#1c2466', 0.38), { n: 6, blur: 0.5 });
  // her lights: a big four-point sparkle toward the light, a round light beside it, a small dot low on the other side,
  // her gold sun high on that side
  const sd = sl * 2.6 * u;
  star4(P, ix + 3.6 * u, iy - 3 * u + sd, 3.6 * u * (1 - sl * 0.2), '#ffffff', 0.32, { clip: eye });
  P.detail(ell(ix + 1.2 * u, iy - 4.4 * u + sd, 1.3 * u, 1.1 * u), '#ffffff', { clip: eye });
  P.detail(ell(ix - 3.8 * u, iy + 5 * u, 1.4 * u, 1.2 * u), 'rgba(255,255,255,0.95)', { clip: eye });
  sunGlint(P, eye, ix - 4.4 * u, iy - 3.8 * u + sd, 1.9 * u);
  // the lower lash: fine along the outer two thirds, two tiny clumps at the corner
  const lowL = botC.slice(0, Math.round(botC.length * 0.62));
  P.band(null, lowL, (t) => (0.55 - 0.4 * t) * u * 1.4, rgba(LASH, 0.8), { n: 6 });
  for (const [k, len] of [[2, 2.2], [5, 1.6]]) {
    const a = lowL[Math.min(lowL.length - 1, k)];
    lashClump(P, a, [o * 0.55, 0.84], len * u, -0.3 * o, 0.5 * u);
  }
  // the upper lash: heavy, thin at the inner corner, thickest at the outer end
  // (heavy like Fawnelle's: a thick band, its top edge lifted, 2026-12-10 the player: "heavier lashes")
  P.band(null, topC.map(([px, py], i) => [px, py - 0.5 * u * Math.sin(Math.PI * i / (topC.length - 1))]), (t) => (1.2 + 2.6 * t ** 0.7) * u * 1.3, LASH, { n: 8 });
  // its clumps flaring up and out along the outer half, longest at the end, and a little tick at the inner corner
  const N = topC.length;
  for (const [t, len, ang, w0] of [[0.5, 2.4, -0.95, 1.3], [0.64, 3, -0.7, 1.5], [0.77, 3.8, -0.42, 1.7], [0.88, 4.6, -0.12, 1.9], [0.98, 5.2, 0.22, 2]]) {
    const pnt = topC[Math.round((N - 1) * t)];
    const d = [o * Math.cos(ang), Math.sin(ang) - 0.55];
    const l = Math.hypot(d[0], d[1]);
    lashClump(P, [pnt[0], pnt[1] - 0.6 * u], [d[0] / l, d[1] / l], len * u, 0.35 * o, w0 * u);
  }
  lashClump(P, topC[1], [-o * 0.7, -0.7], 1.6 * u, -0.2 * o, 0.7 * u);
  // a violet sheen along the lash
  P.band(null, topC.slice(Math.round(N * 0.3), -2).map(([px, py]) => [px, py - 0.5 * u]), swell(0.32 * u, 0.05), rgba('#a8a2f0', 0.55), { n: 3, blur: 0.1 });
}
// (a painter whose lines are squashed toward the line y by sy: a shut eye coming or going)
function squashed(P, y, sy) {
  const sq = (pts) => pts.map(([px, py]) => [px, y + (py - y) * sy]);
  return { band: (clip, pts, ...r) => P.band(clip, sq(pts), ...r), detail: (path, fill, o = {}) => P.detail(path, typeof fill === 'string' && fill.startsWith('rgba') ? fill.replace(/,\s*([\d.]+)\)$/, (m0, al) => `, ${(Number(al) * sy).toFixed(3)})`) : fill, o) };
}
// Eyes shut: 'happy' a soft ∩ (the cheek pushing up beneath it), 'down' a soft ∪ (a blink), 'calm' a long low ∪ with
// its lashes hanging (at peace: basking, sighing), 'hurt' squeezed > and < pointing in, 'dizzy' little spirals.
function closedEye(P, clip, x, y, w, o, kind) {
  if (kind === 'dizzy') {
    const sp = [];
    for (let i = 0; i <= 40; i++) {
      const an = i * 0.42 * o;
      const r = 0.2 + i * 0.1;
      sp.push([x + Math.cos(an) * r, y + 0.6 + Math.sin(an) * r * 0.86]);
    }
    P.band(clip, sp, () => 0.7, LASH, { n: 1 });
    return;
  }
  if (kind === 'hurt') {
    const tip = [x - o * w * 0.26, y + 0.6];
    P.band(clip, [[x + o * w * 0.44, y - 2.2], [x + o * w * 0.08, y - 0.7], tip], (u) => 0.7 + u * 0.7, LASH, { n: 4 });
    P.band(clip, [tip, [x + o * w * 0.08, y + 2], [x + o * w * 0.44, y + 3.2]], (u) => 1.4 - u * 0.7, LASH, { n: 4 });
    return;
  }
  const up = kind === 'happy' ? -1 : 1;
  const yy = y + 0.8;
  const dip = kind === 'calm' ? 1.4 : 2.2;
  const line = [[x - o * w * 0.5, yy - 0.4], [x - o * w * 0.14, yy + up * dip], [x + o * w * 0.26, yy + up * dip * 0.95], [x + o * w * 0.54, yy + 0.8]];
  P.band(clip, line, (u) => 0.5 + 1.5 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.12)), LASH, { n: 6 });
  // (its end sweeping on down and out, as her open lash's, and its lashes)
  const e = line[3];
  P.band(clip, [e, [e[0] + o * 1.4, e[1] + 0.8], [e[0] + o * 2.4, e[1] + 0.9]], (u) => 1 - u * 0.65, LASH, { n: 3 });
  for (const u of kind === 'calm' ? [0.35, 0.55, 0.75, 0.92] : [0.55, 0.8]) {
    const q = along(line, u);
    const d = up > 0 ? 1 : -1;
    const len = kind === 'calm' ? 1.5 : 1.1;
    P.band(clip, [q.p, [q.p[0] + o * 0.3, q.p[1] + d * len * 0.6], [q.p[0] + o * 0.7, q.p[1] + d * len]], (v) => 0.36 * (1 - v) + 0.06, LASH, { n: 3 });
  }
  if (kind === 'happy') P.detail(ell(x, yy + 3.2, w * 0.34, 1.1), rgba('#ffffff', 0.35), { clip, blur: 0.5 });
}
// her brows: long, fine, softly arched; lift + worried (inner ends up), − cross (inner ends down)
function brows(P, lift) {
  // fine brows, finished like her eyes (2026-12-10, the player: round ones were "to bushy"): a slim soft arch, a
  // rounded inner end, tapering out to a fine round tip; darker at the head, fading out along it, a faint sheen on top;
  // set just under her bangs; they lift and tilt with her feelings
  for (const [x, o, k] of [[EYES[0][0], -1, 0.9], [EYES[1][0], 1, 1]]) {
    const y = EYE_Y - 8.4 - Math.max(0, lift) * 0.5;
    const inY = y + 0.4 + (lift > 0 ? -lift * 1.1 : -lift * 1.4);
    const outY = y + 0.9 + (lift > 0 ? lift * 0.4 : lift * 0.2);
    const pts = [[x - o * 3.4 * k, inY], [x - o * 1 * k, y - 0.5], [x + o * 1.8 * k, y - 0.4], [x + o * 4 * k, outY]];
    const c = cr(pts, false, 8);
    const w = (t) => 0.62 * (1 - t) ** 0.6 + 0.2;
    const b = poly(ribbon(c, (t) => w(t) * 2, { n: 12 }));
    const head = ell(c[0][0], c[0][1], w(0), w(0));
    const [e0, e1] = [c[0], c[c.length - 1]];
    const fill = lin(e0[0], e0[1], e1[0], e1[1], [[0, rgba(BROW, 0.95)], [0.6, rgba(BROW, 0.8)], [1, rgba(BROW, 0.55)]]);
    for (const sh of [b, head]) P.detail(sh, fill, { blur: 0.08 });
    P.band(b, c.map(([px, py]) => [px, py - 0.3]), swell(0.18, 0.03), rgba('#ffffff', 0.3), { n: 6, blur: 0.1 });
  }
}
function nose(P, clip) {
  // a tiny button nose: a soft shade under it, a pink tip and a pin-point of light
  const [nx, ny] = [MOUTH[0] + 0.2, 9.4];
  P.detail(ell(nx - 0.3, ny + 0.5, 1.1, 0.5), rgba(SK.sh2, 0.55), { clip, blur: 0.35 });
  P.detail(ell(nx, ny, 0.8, 0.6), rgba('#ff9cae', 0.75), { clip, blur: 0.2 });
  P.detail(ell(nx + 0.3, ny - 0.3, 0.3, 0.25), rgba('#ffffff', 0.9), { clip });
}
function mouth(P, clip, kind) {
  const [mx, my] = MOUTH;
  const lips = (pts, w, col = SK.lipDk) => P.band(clip, pts.map(([x, y]) => [mx + x, my + y]), w, col, { n: 6 });
  const under = (a = 0.4, dy = 1.6) => P.detail(ell(mx, my + dy, 1.6, 0.55), rgba(SK.lip, a), { clip, blur: 0.3 });
  const open = (pts, inner = true) => {
    const p = smooth(pts.map(([x, y]) => [mx + x, my + y]), 4);
    const ys = pts.map((q) => q[1]);
    P.detail(p, lin(0, my + Math.min(...ys), 0, my + Math.max(...ys), [[0, SK.mouthD], [1, SK.mouth]]), { clip, stroke: SK.lipDk, slw: 0.45 });
    if (inner) P.detail(ell(mx, my + Math.max(...ys) - 0.5, 1.6, 0.9), rgba(SK.tongue, 0.85), { clip: [clip, p] });
    P.detail(ell(mx - 0.5, my + Math.min(...ys) + 0.45, 1, 0.3), rgba('#ffffff', 0.3), { clip: [clip, p], blur: 0.15 });
    return p;
  };
  if (kind === 'cat') {
    // (her little cat smile: two soft round bumps, the corners tucked up)
    lips([[-2.8, -0.6], [-1.5, 0.6], [-0.1, -0.1], [1.4, 0.6], [2.8, -0.7]], swell(0.44, 0.12));
    under(0.3, 1.9);
  } else if (kind === 'smile' || kind === 'smirk') {
    // (a small closed smile, the corners tucked up; a smirk lifts her near corner only)
    const r = kind === 'smirk' ? -1.2 : -0.4;
    lips([[-2.8, -0.5], [-1.4, 0.4], [0.2, 0.6], [1.6, 0.3], [2.9, r]], swell(0.46, 0.1));
    under(0.35, 2.1);
  } else if (kind === 'sigh') {
    open([[-0.9, -0.5], [0, -0.8], [0.9, -0.5], [1, 0.7], [0, 1.3], [-1, 0.7]], false);
  } else if (kind === 'grin') {
    open([[-3.2, -0.7], [0, -0.4], [3.2, -0.8], [2.2, 1.6], [0, 2.6], [-2.2, 1.6]]);
  } else if (kind === 'wail') {
    open([[-2.8, -0.9], [0, -1.5], [2.8, -0.9], [2.3, 2.2], [0, 3.2], [-2.3, 2.2]]);
  } else if (kind === 'flat') {
    lips([[-2.6, 0.3], [0, 0], [2.6, 0.4]], swell(0.4, 0.12));
    under(0.3, 1.8);
  } else if (kind === 'o') {
    open([[-1.2, -0.7], [0, -1.1], [1.2, -0.7], [1.3, 1], [0, 1.9], [-1.3, 1]], false);
  } else if (kind === 'wobble') {
    lips([[-3, 0.2], [-1.6, -0.6], [0, 0.3], [1.5, -0.6], [3, 0.2]], () => 0.46);
  }
}
// her skin: the head's shape, lit and shaded, her hair's shade on it
export function skinPiece() {
  return piece('yk:skin', [-25, -29, 25, 28], (P) => {
    const head = HEAD();
    P.add(head, lin(4, -26, -2, 25, [[0, SK.hi], [0.45, SK.base], [1, mixHex(SK.base, SK.sh1, 0.4)]]), true, { lc: OUT, lw: LW });
    // lit from the upper right: a soft light on her near cheekbone and brow; shade down her far side
    P.glow(head, 10, -6, 16, SK.hi, 0.6);
    P.glow(head, 4, -18, 10, SK.hi, 0.45);
    P.band(head, [[-18, -14], [-19.6, -4], [-18.4, 4], [-15.2, 10.4], [-10.4, 15.6], [-4, 19.4]], (u) => 4 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.08)) + 0.4, rgba(SK.sh1, 0.66), { blur: 1 });
    // (her round cheeks: a soft light on each, full and low)
    P.glow(head, 13, 7, 5.4, SK.hi, 0.6);
    P.glow(head, -11, 7, 4.2, SK.hi, 0.3);
    // (along her jaw to the chin, and the round of her chin lit)
    for (const s of [-1, 1]) P.band(head, [[s * 20, 5], [s * 17, 10.6], [s * 12.4, 15.4], [s * 7, 18.4], [s * 2.6, 19.8]], swell(1.6, 0.2), rgba(SK.sh1, s < 0 ? 0.5 : 0.3), { blur: 0.9 });
    P.detail(ell(MOUTH[0] - 0.4, 18.2, 2.6, 1.2), rad(MOUTH[0] - 0.4, 18.2, 2.6, [[0, rgba(SK.hi, 0.75)], [1, rgba(SK.hi, 0)]]), { clip: head });
    P.detail(ell(MOUTH[0], 16.4, 1.8, 0.6), rgba(SK.sh1, 0.32), { clip: head, blur: 0.6 });
    // (a cool snow-light up her far jaw)
    P.band(head, [[-2.6, 19.8], [-8.4, 17.4], [-14.4, 12.6], [-19, 5.6]], swell(1, 0.1), rgba(SK.cold, 0.9), { blur: 0.5 });
    // her hair's shade on her skin: under the curtains at her temples, beside the side locks
    P.detail(poly([[-26, -30], [26, -30], [26, -10], [14, -8.8], [0, -7.8], [-12, -8.6], [-26, -10]]), rgba(SK.sh2, 0.4), { clip: head, blur: 1.6 });
    for (const c of CURTAIN) P.detail(poly(ribbon(c.line.map(([x, y]) => [x * 0.98, y + 1.8]), c.w, { n: 8 })), rgba(SK.sh2, 0.4), { clip: head, blur: 0.8 });
    for (const k of ['N', 'F']) P.detail(poly(ribbon(sideLine(k).map(([x, y]) => [x + (k === 'N' ? -1.4 : 1.4), y + 1]), SIDE_W, { n: 8 })), rgba(SK.sh2, 0.4), { clip: head, blur: 0.8 });
  }, { out: OUT, lw: LW });
}
// Her faces, for the face kit's switch (render/bossart/face.js faceSwitch): which have her eyes shut.
export const YK_FACE_TABLE = EXPR;
// One face: `lid` (0..1) closes her open eyes' lids that much further (a blink, or on the way to a shut-eyed face);
// `grow` (0.25 a flat line .. 1) a shut eye's curve, squashed about her eye line as it comes or goes (the swap rule:
// never a fade between the open and the shut drawing). Both in steps, so few pictures are kept.
export function facePiece(name, lid = 0, grow = 1) {
  const ex = EXPR[name] ?? EXPR.idle;
  const L = Math.round(clamp(lid, 0, 1) * 12) / 12;
  const G = Math.round(clamp(grow, 0.25, 1) * 8) / 8;
  return piece(`yk:face:${name}:${L}:${G}`, [-25, -29, 25, 28], (P) => {
    const head = HEAD();
    // her holiday flush: a soft wide blush under each eye, a rosier heart, three little hatch marks, a tiny gloss
    for (const [bx, o, k] of [[-11.2, -1, 0.85], [12.8, 1, 1]]) {
      P.detail(ell(bx, 10.6, 5.2 * k, 2.4), rgba(SK.flush, ex.blush * 0.7), { clip: head, blur: 1.2 });
      P.detail(ell(bx + o * 0.3, 10.6, 3.2 * k, 1.3), rgba(SK.blush, ex.blush * 0.65), { clip: head, blur: 0.8 });
      for (const dx of [-1.8, 0, 1.8]) P.band(head, [[bx + dx * k + 0.6, 9.6], [bx + dx * k - 0.6, 11.6]], swell(0.3, 0.1), rgba('#e8737e', 0.7 * ex.blush), { n: 2 });
      P.detail(ell(bx - o * 1.6, 9.6, 0.6, 0.35), rgba('#ffffff', 0.8), { clip: head, blur: 0.12 });
    }
    // eyes
    EYES.forEach(([x, o, k], i) => {
      const w = EYE_W * k;
      const kind = ex.closed ?? (ex.wink === i ? 'happy' : null);
      if (kind) closedEye(G < 1 ? squashed(P, EYE_Y + 0.8, G) : P, head, x, EYE_Y, w, o, kind);
      else openEye(P, head, x, EYE_Y, w, EYE_H, o, L > 0 ? { ...ex.eye, close: L } : ex.eye);
    });
    nose(P, head);
    mouth(P, head, ex.mouth);
  }, { out: OUT, lw: LW });
}
export function browPiece(name) {
  const lift = (EXPR[name] ?? EXPR.idle).brow;
  return piece(`yk:brow:${lift}`, [-16, -12, 18, -2], (P) => brows(P, lift), { out: OUT, lw: LW });
}

// ---------- her hair ----------
const fillOf = (y0, y1) => lin(0, y0, 0, y1, [[0, mixHex(HR.base, HR.lt, 0.5)], [0.4, HR.base], [0.75, mixHex(HR.base, HR.sh1, 0.45)], [1, mixHex(HR.base, HR.sh1, 0.8)]]);
const SHEET_CLUMPS = () => SHEET.map((b) => clump(b.line, b.W, b.sh, 0.92, 3.4));
// the long sheet behind her head and body (the painter sways it from its root)
export const SHEET_ROOT = [0, -22];
export function sheetPiece() {
  return piece('yk:hairback', [-32, -30, 33, SHEET_END + 4], (P) => {
    const cl = SHEET_CLUMPS();
    // (deeper than the hair in front: it's behind her, in her shade)
    const fill = lin(0, -24, 0, SHEET_END, [[0, HR.base], [0.3, mixHex(HR.base, HR.sh1, 0.35)], [0.75, mixHex(HR.sh1, HR.sh2, 0.15)], [1, mixHex(HR.sh1, HR.sh2, 0.35)]]);
    paintGroup(P, { ...HR }, cl, { fill, mass: true, lines: true });
    shine(P, cl.slice(1), 4, 28, 0.04, HR.hi);
    shine(P, cl.slice(1), 34, 26, 0.02, HR.lt);
    // (her ends cut level: a deep shade where each tucks in, a coral glow off her lining along them)
    for (const c of cl) {
      const e = c.line.at(-1);
      P.detail(ell(e[0], e[1] - 3, c.w ? 5.4 : 5, 2.4), rgba(HR.deep, 0.32), { clip: c.path, blur: 0.9 });
      P.detail(ell(e[0], e[1] - 1, 4.6, 1.4), rgba(HR.bounce, 0.55), { clip: c.path, blur: 0.5 });
    }
    // (long fine strands down the sheet)
    for (const [x, s] of [[-18, 1], [-6, 1], [6, -1], [18, -1]]) P.stroke(cr([[x, -10], [x - s * 0.8, 16], [x - s * 0.6, 44], [x - s * 0.2, SHEET_END - 4]], false, 6), rgba(HR.sh2, 0.32), 0.4, { blur: 0.1 });
  }, { out: HR.out, lw: LW });
}
// a lock down her cheek in front of her ear, on its own spring about its root (k 'N' near, 'F' far)
export function lockPiece(k) {
  const near = k === 'N';
  const [x0, y0] = LOCK_ROOT[k];
  const s = near ? 1 : -1;
  return piece(`yk:lock:${k}`, [x0 - 10, y0 - 2, x0 + 10, y0 + 34], (P) => {
    const shape = hlock(P, HR, sideLine(k), SIDE_W, { shade: -s, fill: fillOf(-14, 22), fy: [-14, 22], gy: [-4, 2], strands: 3, rim: 0.8, edge: 0.45 });
    P.detail(ell(x0, y0 + 2.4, 6, 3.6), rgba(HR.sh2, 0.45), { clip: shape, blur: 0.9 });
    const e = sideLine(k).at(-1);
    P.detail(ell(e[0], e[1] - 0.6, 4, 1), rgba(HR.lt, 0.6), { clip: shape, blur: 0.4 });
    hlock(P, HR, sideFine(k), taper(2.4, 1, 0.3), { shade: -s, fill: fillOf(-14, 22), fy: [-14, 22], gy: [-3, 1], strands: 1, outline: false, edge: 0.5, tone: -0.05 });
  }, { out: HR.out, lw: LW });
}
export function braidPiece() {
  return braidPainted();
}
// her braid: plaited lobes in turn left and right down the line, each round and lit, a tuft below a coral bow
function braidPainted() {
  return piece('yk:braid', [10, -8, 32, 52], (P) => {
    const n = 7;
    const lobes = [];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const q = along(cr(BRAID, false, 6), u * 0.94);
      const w = lerp(5, 3.8, u);
      const side = i % 2 ? 1 : -1;
      const an = Math.atan2(q.d[1], q.d[0]);
      // (each lobe a round leaf tipped across the braid, the two strands crossing in turn)
      lobes.push({ path: ell(q.p[0] + -q.d[1] * side * w * 0.22, q.p[1] + q.d[0] * side * w * 0.22, w * 0.62, w * 0.98, an + Math.PI / 2 + side * 0.5), u, side, q, w });
    }
    for (const L of lobes) P.add(L.path, lin(L.q.p[0] + 3, L.q.p[1] - 4, L.q.p[0] - 3, L.q.p[1] + 4, [[0, HR.lt], [0.45, HR.base], [1, mixHex(HR.base, HR.sh1, 0.7 + L.u * 0.3)]]), true, { lc: HR.out, lw: LW });
    for (const L of lobes) {
      // (shade where the next lobe tucks under, a gloss across its middle)
      P.detail(ell(L.q.p[0] - L.q.d[0] * L.w * 0.6, L.q.p[1] - L.q.d[1] * L.w * 0.6, L.w * 0.7, L.w * 0.4), rgba(HR.sh2, 0.45), { clip: L.path, blur: 0.7 });
      P.detail(ell(L.q.p[0] + 0.6, L.q.p[1] + 0.2, L.w * 0.36, L.w * 0.2, -0.6 * L.side), rgba(HR.hi, 0.6), { clip: L.path, blur: 0.4 });
      P.band(L.path, [[L.q.p[0] - L.w * 0.3, L.q.p[1] - L.w * 0.5], [L.q.p[0], L.q.p[1]], [L.q.p[0] + L.w * 0.3 * L.side, L.q.p[1] + L.w * 0.6]], swell(0.3, 0.05), rgba(HR.sh2, 0.5), { blur: 0.1, n: 2 });
    }
    // the tuft below the tie: a soft round brush of hair
    const end = BRAID.at(-1);
    const tuft = poly(cr([[end[0] - 2.4, end[1] - 0.4], [end[0] + 2.4, end[1] - 0.4], [end[0] + 3.4, end[1] + 3.4], [end[0] + 1.6, end[1] + 6.4], [end[0] - 0.4, end[1] + 5.4], [end[0] - 2.2, end[1] + 6.6], [end[0] - 3.4, end[1] + 3.6]], true, 4));
    P.add(tuft, lin(end[0], end[1], end[0], end[1] + 7, [[0, HR.base], [1, HR.sh1]]), true, { lc: HR.out, lw: LW });
    P.detail(ell(end[0] - 1, end[1] + 3.4, 1.4, 2.2), rgba(HR.bounce, 0.5), { clip: tuft, blur: 0.5 });
    // the coral bow on the tie: two round loops, two short tails, a knot
    const [bx, by] = [end[0], end[1] - 0.6];
    const loop = (s) => poly(cr([[bx, by], [bx + s * 2.2, by - 2.6], [bx + s * 4.6, by - 2.4], [bx + s * 5, by + 0.2], [bx + s * 2.8, by + 1.6]], true, 4));
    const tail = (s) => poly(cr([[bx + s * 0.4, by + 0.6], [bx + s * 1.8, by + 3.6], [bx + s * 2.8, by + 5.2], [bx + s * 1.4, by + 5], [bx - s * 0.2, by + 1.4]], true, 4));
    for (const sh of [tail(-1), tail(1), loop(-1), loop(1)]) P.add(sh, lin(bx, by - 3, bx, by + 5, [[0, '#ffa08a'], [0.5, '#ff7d62'], [1, '#e2583f']]), true, { lc: '#c2485a', lw: 0.8 });
    for (const s of [-1, 1]) P.detail(ell(bx + s * 3, by - 1.2, 1.2, 0.6), rgba('#ffffff', 0.5), { clip: loop(s), blur: 0.3 });
    P.add(ell(bx, by, 1.3, 1.2), '#e2583f', true, { lc: '#c2485a', lw: 0.8 });
  }, { out: HR.out, lw: LW });
}
// her sunglasses, pushed up on top of her head: round coral frames, sky lenses with a gleam, a bridge; their arms go
// back into her hair
function shades(P) {
  const lens = (cx, cy, w, h, r) => poly(cr([[cx - w, cy - h * 0.2], [cx - w * 0.6, cy - h], [cx + w * 0.6, cy - h], [cx + w, cy - h * 0.3], [cx + w * 0.7, cy + h * 0.8], [cx, cy + h], [cx - w * 0.7, cy + h * 0.8]].map(([x, y]) => [cx + (x - cx) * Math.cos(r) - (y - cy) * Math.sin(r), cy + (x - cx) * Math.sin(r) + (y - cy) * Math.cos(r)]), true, 4));
  const L = [lens(-7.4, -24, 6.4, 3.6, -0.06), lens(9.6, -24.6, 6.8, 3.8, 0.04)];
  // (the arms, back into her hair at each side)
  P.band(null, [[-13.6, -24.6], [-17.4, -23.4], [-20, -21]], swell(0.8, 0.2), '#e2583f', { n: 3 });
  P.band(null, [[16.2, -25.4], [19.4, -23.6], [21.4, -20.6]], swell(0.8, 0.2), '#e2583f', { n: 3 });
  for (const l of L) {
    P.add(l, lin(0, -28.6, 0, -20.6, [[0, '#4fb6ea'], [0.6, '#86d6f6'], [1, '#c8f0ff']]), true, { lc: '#e2583f', lw: 1.5 });
    P.items.push({ path: l, line: false, strokeOnly: '#ff8a6c', slw: 0.7 });
  }
  P.stroke(cr([[-1.2, -24.6], [1, -26], [3.2, -25.2]], false, 4), '#e2583f', 1.2);
  // the gleams: a long soft one across each lens, a small round one
  P.detail(poly(ribbon([[-11, -24.8], [-7, -26.8], [-4, -26.4]], swell(0.7, 0.1), { n: 3 })), rgba('#ffffff', 0.8), { clip: L[0], blur: 0.15 });
  P.detail(poly(ribbon([[5.6, -25.8], [9.6, -27.6], [13, -27]], swell(0.7, 0.1), { n: 3 })), rgba('#ffffff', 0.8), { clip: L[1], blur: 0.15 });
  P.detail(ell(-4.6, -22, 0.7, 0.6), rgba('#ffffff', 0.85), { clip: L[0] });
  P.detail(ell(12.6, -22.4, 0.7, 0.6), rgba('#ffffff', 0.85), { clip: L[1] });
}
// her curtains and the top of her head
export function crownPiece() {
  return piece('yk:crown', [-26, -34, 27, 4], (P) => {
    // (her bangs, swept from a parting on her near side)
    const fill = fillOf(-28, 2);
    scalp(P, HR, [[-21.6, -2], [-19, -12], [-12, -21], [-3.4, -25.6], [6, -23.4], [16, -16], [22, -4]], [[24, -22], [0, -33], [-24, -22]]);
    const cl = CURTAIN.map((c) => ({ ...clump(c.line, c.w, c.sh), shade: c.sh }));
    paintGroup(P, HR, cl, { fill, edge: HEAD(), lines: true });
    for (const f of CURTAIN_FINE) hlock(P, HR, f.line, f.w, { shade: f.sh, fill, gloss: 0, strands: 0, outline: false, tone: -0.08 });
    // one broken ring of glints across the curtains, a little light along the parting
    shine(P, cl, -19, 24, 0.06, HR.hi);
    // (deep where the curtains tuck behind her ears)
    const all = new Path2D();
    for (const c of cl) all.addPath(c.path);
    for (const s of [-1, 1]) P.detail(ell(s * 20.6, -2, 4.4, 5.4), rgba(HR.sh2, 0.45), { clip: all, blur: 1.1 });
    // (deep under the bangs' tips, where they lift off her forehead)
    P.detail(ell(2, -10.4, 14, 2.4), rgba(HR.sh2, 0.35), { clip: all, blur: 1 });
    // baby hairs at her temples, and a stray wisp off the near curtain
    const wisp = (pts, w, al) => P.stroke(cr(pts, false, 6), rgba(HR.sh1, al), w, { blur: 0.08 });
    for (const s of [-0.94, 1]) {
      wisp([[s * 15.6, -19], [s * 17.4, -15.4], [s * 18, -12]], 0.38, 0.85);
      wisp([[s * 14.4, -18.4], [s * 15.6, -15], [s * 15.6, -12.2]], 0.3, 0.6);
    }
    wisp([[8, -26.4], [11.6, -27.4], [14.4, -26.8]], 0.34, 0.7);
    shades(P);
  }, { out: HR.out, lw: LW });
}

// ---------- her hairpin ----------
// an icicle kanzashi pushed into her hair on her near side above her ear, a coral hibiscus at its head
export const PIN_AT = [19, -16.4];
export function pinPiece() {
  return piece('yk:pin', [4, -30, 32, -8], (P) => {
    // the icicle stick, behind the flower, slanting back into her hair
    const stick = poly(ribbon([[PIN_AT[0] + 1, PIN_AT[1] + 0.6], [PIN_AT[0] + 6, PIN_AT[1] - 3.4], [PIN_AT[0] + 10, PIN_AT[1] - 7.2]], (u) => 1.5 * (1 - u) + 0.35, { n: 6 }));
    P.add(stick, lin(PIN_AT[0], PIN_AT[1], PIN_AT[0] + 10, PIN_AT[1] - 7, [[0, '#eaf8ff'], [0.5, '#bfe6ff'], [1, '#e6f6ff']]), true, { lc: '#6e9ed6', lw: 0.8 });
    P.stroke(cr([[PIN_AT[0] + 1.8, PIN_AT[1] - 0.4], [PIN_AT[0] + 6, PIN_AT[1] - 3.8]], false, 3), rgba('#ffffff', 0.85), 0.4);
    // the hibiscus: five round petals, coral, deepening to a crimson heart, a gold stamen
    const [fx, fy] = PIN_AT;
    const petals = [];
    for (let i = 0; i < 5; i++) {
      const an = -Math.PI / 2 + 0.3 + (i / 5) * TAU;
      const c = [fx + Math.cos(an) * 3, fy + Math.sin(an) * 2.8];
      const p = ell(c[0], c[1], 3, 2.4, an);
      petals.push(p);
      P.add(p, rad(fx, fy, 6, [[0, '#d8344e'], [0.35, '#ff6f66'], [1, '#ffb19a']]), true, { lc: '#c2485a', lw: 0.8 });
      P.band(p, [[fx + Math.cos(an) * 1.6, fy + Math.sin(an) * 1.5], [fx + Math.cos(an) * 4.4, fy + Math.sin(an) * 4]], swell(0.3, 0.05), rgba('#ffffff', 0.4), { blur: 0.15, n: 2 });
    }
    P.detail(ell(fx, fy, 1.6, 1.5), rgba('#b8203e', 0.7), { blur: 0.4 });
    P.stroke(cr([[fx, fy], [fx + 1.6, fy - 2.2], [fx + 3.4, fy - 3.4]], false, 4), '#f6c24a', 0.55);
    for (const [dx, dy] of [[3.4, -3.6], [2.6, -4], [3.8, -2.8]]) P.detail(ell(fx + dx, fy + dy, 0.45, 0.45), '#ffd75a');
    P.detail(ell(fx + 1.2, fy - 1.6, 1.4, 0.6, -0.5), rgba('#ffffff', 0.5), { blur: 0.2 });
  }, { out: '#c2485a', lw: LW });
}
// What her head is meant to be (tests/human-heads.test.js holds her to it).
export const HEAD_CARD = {
  id: 'yukionna',
  head: /^yk:skin$/,
  face: /^yk:face:idle:0:1$/,
  hair: /^yk:(hairback|crown|lock:|braid)/,
  eyes: EYES.map(([x]) => [x, EYE_Y]),
  shape: { cheeks: 'mid', words: "a short young anime face: full cheeks, a soft short curve to a small round chin" },
  eye: { family: 'wide', turn: 'down', glint: 'sun', open: (() => { const g = eyeGeom(EYES[1][0], EYE_Y, EYE_W, EYE_H, 1, {}); return [...cr(g.top, false, 8), ...cr(g.bot, false, 8)]; })() },
  colours: { skin: SK.base, hair: HR.base, hairShadow: HR.sh2 },
  faces: Object.keys(EXPR),
  facePiece,
  tongue: { dark: SK.tongueD, faces: [] },
  collar: /^yk:collar$/,
};
void rgba;
