// The Snow Girl's head, painted at the bosses' level (2026-12-09, the player on her first head: "The eyes and hair
// needs to be made from scratch, human characters should never be this simple looking", "even trainee is simple
// hair, find others", "needs to make a unique fitting head for her"). Studied from Lady Marigold, Chanterelle,
// Nightquill and Velvet (their craft: a defined face, layered eyes, hair in designed clumps), drawn as her own:
//   her face   a snow dumpling: a child's short face, the cheeks full and round LOW (she's always got a mouthful
//              of shaved ice), a small soft round chin; lit from the upper right, the kasa's shade across her brow, a
//              cool snow-light along her far jaw, cold-pink cheeks
//   her eyes   round, the outer corners turned up (mischief), a deep indigo iris clearing to ice-blue at the bottom
//              like a frozen pond, a six-armed snowflake glint, a lash flicked up at the end; no lower lid
//   her hair   a pale lilac bob under the kasa, shaded in violet (hue-shifted, never just darker lilac): a fringe of
//              six locks from a part on her far side, sweeping across; a lock each side framing her cheeks to the
//              lash wings, its tip curling in under her cheek; the bob behind puffed out round her jaw, its ends
//              turned under; a mint glow off her coat on the ends; glints in one broken ring; baby hairs
// In face units: about 40 wide, its middle at the origin, y down, her near side +x (turned a little to the front
// right); the painter (index.js) puts it at HC on her head bone, one unit to one of her body's.
import { TAU, lerp, clamp, cr, poly, smooth, ell, ribbon, along, sideOf, taper, swell, rgba, mixHex, lin, rad, hlock, star4, piece } from '../bossart/kit.js';
import { clump, paintGroup, shine, scalp } from '../bossart/hair.js';
import { closeLids } from '../bossart/face.js';

export const HC = [4.6, -84];
const LW = 1.25;
const OUT = '#c48c86';
const SK = { hi: '#fff8f3', base: '#ffe9df', sh1: '#f6cdbf', sh2: '#e3a99b', cold: '#d6e6ff', blush: '#ff9fb6', lip: '#ee7c98', lipDk: '#a8445f', mouth: '#7a2f4c', mouthD: '#541c36', tongue: '#ffa6bf', tongueD: '#ee7c9c' };
// (her hair: pale lilac, shaded toward violet; outlined in its own deep violet)
export const HR = { hi: '#ffffff', lt: '#f2f3ff', base: '#d3d6fa', sh1: '#b6b2f0', sh2: '#8e7cd6', deep: '#6c55b4', rim: '#f4feff', out: '#7766c0', bounce: '#c4f4e2' };
const EY = { dk: '#191d5c', mid: '#2b4bb2', base: '#3a8ee0', lt: '#8de2ff', glow: '#eafcff', pupil: '#111545', ring: '#c4f5ff' };
const LASH = '#2a2560';
const BROW = '#6550ae';

// ---------- her face's shape: a snow dumpling ----------
// (fullest low at the cheeks, a broad soft round bottom to a small chin; the far side a touch narrower: she's
// turned a little to you)
const HEAD_PTS = (() => {
  const upR = [[0, -21], [10.6, -19.6], [16.8, -14.4], [19.5, -6.2], [20.3, 1.4]];
  const lowR = [[20.6, 6.8], [19.9, 11.6], [17.2, 15.8], [12.4, 18.9], [6.6, 20.5], [2.2, 21]];
  const chin = [0, 21.1];
  const far = (pts) => pts.map(([x, y]) => [-x * 0.95, y]);
  return cr([...upR, ...lowR, chin, ...far(lowR).reverse(), ...far(upR.slice(1)).reverse()], true, 3);
})();
export const HEAD = () => poly(HEAD_PTS);

// ---------- her hair's design ----------
// the fringe: six locks from the part (x -4, under the kasa's brim) sweeping across, their tips above her lashes
const FRINGE = [
  // (back to front: the outer ones first, the big sweep over the part last)
  { line: [[-9.6, -17], [-14.4, -11.4], [-17.2, -6.4], [-17.8, -2.8]], w: taper(6.2, 3.2, 0.34), sh: 1 },
  { line: [[7, -17], [12.4, -12], [17, -7.6], [19.4, -4.4], [19.6, -2.4]], w: taper(7, 3.4, 0.34), sh: -1 },
  { line: [[-6, -17], [-8.8, -11], [-11.6, -6.6], [-13.8, -4.2], [-14.6, -2.6]], w: taper(7.6, 3.6, 0.34), sh: 1 },
  { line: [[-4.2, -17], [-4.8, -11], [-4, -6], [-2.6, -3.2]], w: taper(6, 3.2, 0.36), sh: -1 },
  { line: [[-3.6, -17.4], [0.6, -11.6], [3.6, -6.4], [4.8, -2.8], [4.2, -1]], w: taper(7.8, 3.8, 0.36), sh: -1 },
  { line: [[-3.4, -17.6], [3.6, -13], [9.4, -8.4], [13.4, -5.2], [15.2, -3.6]], w: taper(8.2, 3.8, 0.34), sh: -1 },
];
// fine locks lying over them, so the fringe reads as layered hair
const FRINGE_FINE = [
  { line: [[-2.6, -15.4], [3.8, -11], [9, -7.2], [11.8, -5]], w: taper(2.4, 0.7, 0.3), sh: -1 },
  { line: [[-5.4, -14.6], [-8.6, -9.4], [-11.4, -5.6]], w: taper(2.2, 0.7, 0.3), sh: 1 },
];
export const FRINGE_ROOT = [-4, -16];
// her side locks (k 'N' her near side, 'F' her far side): from under the brim in front of her ear down past her
// cheek, the tip curling in under it; a fine strand over each
const sideLine = (k) => {
  const s = k === 'N' ? 1 : -0.95;
  return [[s * 19.4, -14.6], [s * 21.4, -5], [s * 21.4, 4.6], [s * 19.8, 11.8], [s * 16.8, 16.8], [s * 13.6, 18.6]];
};
const sideFine = (k) => {
  const s = k === 'N' ? 1 : -0.95;
  return [[s * 17.6, -13.4], [s * 18.6, -4], [s * 18.2, 4.4], [s * 16.6, 10]];
};
const SIDE_W = (u) => (u < 0.5 ? lerp(7.8, 7, u / 0.5) : 7 * Math.cos(((u - 0.5) / 0.5) * Math.PI * 0.5) ** 0.8 + 0.6);
export const LOCK_ROOT = { N: [19.4, -14.6], F: [-18.4, -14.6] };
// the bob behind her head: five clumps from under the kasa, puffed out round her jaw, the ends turned under
const BOB = [
  { line: [[-2, -16], [-1.4, 2], [-1.6, 15], [-4, 20.4]], W: 15, sh: -1 },
  { line: [[-13, -16], [-19.6, -5], [-21.4, 6], [-19.6, 14.4], [-15.4, 19.2], [-12.4, 19.4]], W: 10, sh: 1 },
  { line: [[-16.8, -16], [-23.2, -5], [-25, 6.4], [-23.4, 14.6], [-19.4, 19.6], [-16.2, 20.2]], W: 8.6, sh: 1 },
  { line: [[14, -16], [21, -5], [22.6, 6], [20.8, 14.4], [16.6, 19.4], [13.4, 19.6]], W: 10, sh: -1 },
  { line: [[17.6, -16], [24.4, -5], [26.4, 6.4], [24.8, 14.8], [20.6, 19.8], [17.2, 20.4]], W: 8.6, sh: -1 },
];

// ---------- her face's looks ----------
// eye: lid (the upper lid lowered, a share of its height), lift (outer corner up: hers rest turned up), ik (iris
// size), cross (the inner ends pulled down: cross), look (where she looks); closed: happy ∩, down (a blink),
// hurt > <, dizzy spirals; wink: that eye (0 far, 1 near) shut
const EXPR = {
  idle: { eye: { lid: 0.06 }, mouth: 'cat', brow: 0, blush: 0.6 },
  blink: { closed: 'down', mouth: 'cat', brow: 0, blush: 0.6 },
  lick: { closed: 'happy', mouth: 'lick', brow: -0.2, blush: 0.75 },
  freeze: { closed: 'hurt', mouth: 'wobble', brow: 1.1, blush: 0.25, shiver: true },
  happy: { closed: 'happy', mouth: 'grin', brow: -0.4, blush: 0.8 },
  angry: { eye: { lid: 0.3, cross: 0.24, ik: 0.92 }, mouth: 'pout', brow: -1.2, blush: 0.7 },
  hurt: { closed: 'hurt', mouth: 'wail', brow: 1.2, blush: 0.45 },
  catch: { eye: { lid: -0.02, look: [0.05, -0.14], ik: 1.02 }, mouth: 'catch', brow: 0.7, blush: 0.65 },
  eep: { eye: { lid: -0.06, ik: 0.8, pupil: 0.7 }, mouth: 'o', brow: 1, blush: 0.5 },
  aim: { eye: { lid: 0.22, look: [0.1, 0] }, wink: 1, mouth: 'aim', brow: -0.5, blush: 0.55 },
  dizzy: { closed: 'dizzy', mouth: 'dizzy', brow: 0.6, blush: 0.45 },
};
export const SG_FACES = Object.keys(EXPR);
const EYE_W = 10.6;
const EYE_H = 10.6;
const EYE_Y = 3.2;
// (x, which way is outward, width: the far eye a little narrower, turned away)
const EYES = [[-8.2, -1, 0.92], [10.4, 1, 1]];
const MOUTH = [2.2, 13.6];
// her mouth and head's middle on her body (the effects)
export const MOUTH_AT = [HC[0] + MOUTH[0], HC[1] + MOUTH[1]];

function eyeGeom(x, y, w, h, o, sp) {
  const L = (sp.lid ?? 0) * h;
  const cross = (sp.cross ?? 0) * h;
  const lift = 0.1 + (sp.lift ?? 0);
  const inner = [x - o * w * 0.5, y + h * 0.08 + cross * 0.4];
  const outer = [x + o * w * 0.52, y - h * (0.02 + lift)];
  const top = [inner, [x - o * w * 0.32, y - h * 0.36 + L * 0.8 + cross], [x + o * w * 0.02, y - h * 0.48 + L + cross * 0.45], [x + o * w * 0.34, y - h * 0.41 + L * 0.9], outer];
  const bot = [outer, [x + o * w * 0.4, y + h * 0.3], [x + o * w * 0.04, y + h * 0.5], [x - o * w * 0.32, y + h * 0.4], inner];
  // (blinking, `close`: her top lid flattens down onto the soft curve from corner to corner, as a real lid does,
  // never just sliding down between corners that stay put)
  return { inner, outer, ...closeLids(top, bot, sp.close ?? 0, h, 0.18) };
}
// the frame along a lid: its tangent (inner to outer) and its outward normal
function lidFrame(lid, i, o) {
  const N = lid.length;
  const a = lid[Math.max(0, i - 1)];
  const b = lid[Math.min(N - 1, i + 1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { t, n: [o * t[1], -o * t[0]] };
}
// Her upper lash: fine at the inner corner, thickening outward, the end flicked UP into a short round wing; three
// short round-tipped clumps from its top on the outer half; a lilac sheen along it.
// (blinking, `close`: it thins and its wing and clumps fold down, ending as the shut eye's fine line, never a dark
// V with horns)
function upperLash(P, lid, inner, outer, o, close = 0) {
  const N = lid.length;
  const ck = 1 - 0.55 * close;
  const thick = (u) => (0.4 + 2 * (u < 0.18 ? (u / 0.18) * 0.28 : 0.28 + 0.72 * ((u - 0.18) / 0.82) ** 0.75)) * ck;
  const topAt = (i) => {
    const { n } = lidFrame(lid, i, o);
    const tk = thick(i / (N - 1));
    return [lid[i][0] + n[0] * tk, lid[i][1] + n[1] * tk];
  };
  const flick = (i, len, tilt) => {
    const { t, n } = lidFrame(lid, i, o);
    const base = topAt(i);
    const d = [n[0] * Math.cos(tilt) + t[0] * Math.sin(tilt), n[1] * Math.cos(tilt) + t[1] * Math.sin(tilt)];
    const pp = [-d[1], d[0]];
    // (a soft clump: narrowing from its root to a round end, never a point)
    const r0 = 0.62;
    const r = 0.3;
    const c = [base[0] + d[0] * (len - r), base[1] + d[1] * (len - r)];
    const out = [[base[0] + pp[0] * r0 * o, base[1] + pp[1] * r0 * o]];
    for (let k = 0; k <= 4; k++) {
      const an = (k / 4) * Math.PI;
      const sx = Math.cos(an);
      const sy = Math.sin(an);
      out.push([c[0] + (pp[0] * o * sx + d[0] * sy) * r, c[1] + (pp[1] * o * sx + d[1] * sy) * r]);
    }
    out.push([base[0] - pp[0] * r0 * o, base[1] - pp[1] * r0 * o]);
    return out;
  };
  // (the wing: out along the lid's end, then turning up, round at its tip)
  const { t: tw } = lidFrame(lid, N - 1, o);
  const fold = 1 - 0.85 * close;
  const W = (a, b) => [outer[0] + tw[0] * a * (1 - 0.35 * close), outer[1] + tw[1] * a * (1 - 0.35 * close) - b * fold];
  const wing = [W(0.6, 0.05), W(1.5, 0.5), W(2.1, 1.3), W(2.2, 2.1), W(1.6, 2.4), W(0.9, 2.2)];
  const fl = [[Math.round((N - 1) * 0.58), 0.8, 0.45], [Math.round((N - 1) * 0.76), 1, 0.65], [Math.round((N - 1) * 0.9), 1.2, 0.85]].map(([j, len, tl]) => [j, Math.max(0.65, len * fold), tl]);
  const top = [];
  for (let i = N - 2; i >= 1; i--) {
    const f = fl.find(([j]) => j === i);
    if (f) top.push(...flick(i, f[1], f[2]));
    else if (fl.some(([j]) => Math.abs(i - j) <= 1)) continue;
    else top.push(topAt(i));
  }
  const shape = poly(cr([...lid, ...wing, ...top], true, 3));
  P.add(shape, lin(inner[0], inner[1], outer[0], outer[1], [[0, mixHex(LASH, EY.mid, 0.4)], [0.3, LASH], [1, LASH]]), false);
  const sheen = [];
  for (let i = Math.round(N * 0.22); i <= Math.round(N * 0.82); i += 2) {
    const { n } = lidFrame(lid, i, o);
    const tk = thick(i / (N - 1));
    sheen.push([lid[i][0] + n[0] * tk * 0.55, lid[i][1] + n[1] * tk * 0.55]);
  }
  P.band(shape, sheen, swell(0.48, 0.04), rgba('#a99be8', 0.6), { blur: 0.12, n: 3 });
}
// her glint: a little snowflake, six round-ended arms about a round heart
function flakeGlint(P, clip, x, y, r, a0 = 0) {
  for (let i = 0; i < 6; i++) {
    const an = a0 - Math.PI / 2 + (i / 6) * TAU;
    P.detail(poly(ribbon([[x, y], [x + Math.cos(an) * r * 0.5, y + Math.sin(an) * r * 0.5], [x + Math.cos(an) * r, y + Math.sin(an) * r]], swell(r * 0.3, r * 0.16), { n: 2 })), '#ffffff', { clip });
  }
  P.detail(ell(x, y, r * 0.34, r * 0.34), '#ffffff', { clip });
}
function openEye(P, clip, x, y, w, h, o, sp) {
  const { inner, outer, top, bot } = eyeGeom(x, y, w, h, o, sp);
  const topC = cr(top, false, 8);
  const botC = cr(bot, false, 8);
  const N = topC.length;
  // the lid: a frosty wash, pink at the inner end to lilac at the outer, and its crease
  const wash = [];
  for (let i = 2; i < N; i++) {
    const { n } = lidFrame(topC, i, o);
    const u = i / (N - 1);
    wash.push([topC[i][0] + n[0] * (1.4 + 1.2 * u), topC[i][1] + n[1] * (1.4 + 1.2 * u)]);
  }
  P.detail(poly(ribbon(wash, (u) => 1.2 + 2.2 * u, { n: 2 })), lin(inner[0], inner[1], outer[0], outer[1], [[0, rgba('#f7a8bc', 0.1)], [0.55, rgba('#f0a2c4', 0.36)], [1, rgba('#b9a2ec', 0.55)]]), { clip, blur: 0.9 });
  const crease = [];
  for (let i = Math.round(N * 0.24); i < N - 2; i++) {
    const { n } = lidFrame(topC, i, o);
    const u = i / (N - 1);
    crease.push([topC[i][0] + n[0] * (2.7 + 0.9 * u), topC[i][1] + n[1] * (2.7 + 0.9 * u)]);
  }
  P.band(clip, crease, swell(0.4, 0.04), rgba('#c48aa6', 0.5), { blur: 0.1, n: 2 });
  // the white: cool under the lid, a pink inner corner, a soft shade round its bottom
  const white = poly([...topC, ...botC.slice(1, -1)]);
  P.detail(white, lin(x, y - h * 0.5, x, y + h * 0.5, [[0, '#dde2f8'], [0.42, '#fbfcff'], [1, '#ffffff']]));
  P.detail(ell(inner[0] + o * 0.9, inner[1] - 0.1, 1.4, 1.1), rgba('#f4abc0', 0.7), { clip: white, blur: 0.2 });
  P.band(white, botC.slice(1, -1), swell(0.9, 0.1), rgba('#d8dcf2', 0.6), { blur: 0.3, n: 2 });
  // the iris: deep indigo under the lid clearing to ice-blue at the bottom, like a frozen pond
  const look = sp.look ?? [0, 0];
  const ik = sp.ik ?? 1;
  const ix = x + o * w * 0.02 + look[0] * w;
  const iy = y + h * 0.05 + look[1] * h;
  const irx = w * 0.42 * ik;
  const iry = h * 0.47 * ik;
  const iris = ell(ix, iy, irx, iry);
  const IC = [white, iris];
  P.detail(iris, rad(ix, iy + iry * 0.45, iry * 1.2, [[0, EY.lt], [0.34, EY.base], [0.7, EY.mid], [1, EY.dk]]), { clip: white });
  P.detail(iris, lin(ix, iy - iry, ix, iy + iry, [[0, rgba(EY.dk, 0.95)], [0.34, rgba(EY.dk, 0.45)], [0.58, rgba(EY.dk, 0)]]), { clip: white });
  // (fine light lines from the pupil out, like cracks of light in ice)
  for (let k = 0; k < 14; k++) {
    const q = Math.PI * 0.06 + (k / 13) * Math.PI * 0.88;
    const r1 = k % 2 ? 0.78 : 0.9;
    P.detail(poly(ribbon([[ix + Math.cos(q) * irx * 0.36, iy + Math.sin(q) * iry * 0.36], [ix + Math.cos(q) * irx * r1, iy + Math.sin(q) * iry * r1]], (u) => 0.32 * (1 - u) + 0.1, { n: 2 })), rgba(EY.glow, 0.32), { clip: IC });
  }
  P.items.push({ path: ell(ix, iy + iry * 0.04, irx * 0.7, iry * 0.7), line: false, strokeOnly: rgba(EY.ring, 0.42), slw: 0.42, clip: white });
  // (a crescent of ice-light pooled in its bottom)
  const pool = new Path2D();
  pool.ellipse(ix, iy + iry * 0.2, irx * 0.84, iry * 0.76, 0, Math.PI * 0.1, Math.PI * 0.9);
  pool.ellipse(ix, iy + iry * 0.02, irx * 0.8, iry * 0.64, 0, Math.PI * 0.88, Math.PI * 0.12, true);
  pool.closePath();
  P.detail(pool, lin(ix, iy + iry * 0.3, ix, iy + iry * 0.94, [[0, rgba(EY.lt, 0.2)], [1, rgba(EY.glow, 0.92)]]), { clip: IC, blur: 0.25 });
  P.items.push({ path: iris, line: false, strokeOnly: rgba(EY.dk, 0.85), slw: 0.55, clip: white });
  const pk = sp.pupil ?? 1;
  P.detail(ell(ix, iy + iry * 0.02, w * 0.2 * pk, h * 0.24 * pk), rgba(EY.dk, 0.4), { clip: white, blur: 0.2 });
  P.detail(ell(ix, iy + iry * 0.02, w * 0.14 * pk, h * 0.18 * pk), EY.pupil, { clip: white });
  // the lid's shadow across the top of the eye
  P.detail(poly(ribbon(top, (u) => h * 0.22 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)) + 0.4, { n: 8, caps: false })), rgba('#4a3f8a', 0.4), { clip: white });
  // her lights: the snowflake up toward the front, a round light low on the inner side, a tiny twinkle
  flakeGlint(P, white, ix + o * w * 0.13, iy - iry * 0.36, w * 0.13, 0.2);
  P.detail(ell(ix - o * w * 0.17, iy + iry * 0.38, w * 0.06, w * 0.055), 'rgba(255,255,255,0.95)', { clip: white });
  star4(P, ix + o * w * 0.24, iy + iry * 0.2, w * 0.065, 'rgba(255,255,255,0.85)', 0.3, { clip: white });
  // (no lower lid: only a soft light on the cheek under the eye)
  const lowMid = botC[Math.round(botC.length * 0.5)];
  P.detail(ell(lowMid[0], lowMid[1] + 1.6, w * 0.28, 0.8), rgba('#ffffff', 0.3), { clip, blur: 0.6 });
  upperLash(P, topC, inner, outer, o, sp.close ?? 0);
}
// (a painter whose lines are squashed toward the line y by sy: a shut eye coming or going)
function squashed(P, y, sy) {
  const sq = (pts) => pts.map(([px, py]) => [px, y + (py - y) * sy]);
  return { band: (clip, pts, ...r) => P.band(clip, sq(pts), ...r), detail: (path, fill, o = {}) => P.detail(path, typeof fill === 'string' && fill.startsWith('rgba') ? fill.replace(/,\s*([\d.]+)\)$/, (m0, al) => `, ${(Number(al) * sy).toFixed(3)})`) : fill, o) };
}
// Eyes shut: 'happy' a soft ∩ (the cheek pushing up beneath it), 'down' a soft ∪ (a blink), 'hurt' squeezed >
// and < pointing in toward her nose, 'dizzy' little spirals.
function closedEye(P, clip, x, y, w, o, kind) {
  if (kind === 'dizzy') {
    const sp = [];
    for (let i = 0; i <= 40; i++) {
      const an = i * 0.42 * o;
      const r = 0.2 + i * 0.1;
      sp.push([x + Math.cos(an) * r, y + 0.6 + Math.sin(an) * r * 0.9]);
    }
    P.band(clip, sp, () => 0.7, LASH, { n: 1 });
    return;
  }
  if (kind === 'hurt') {
    // (> on her far eye, < on her near one: both pointing in)
    const tip = [x - o * w * 0.26, y + 0.6];
    P.band(clip, [[x + o * w * 0.42, y - 2.4], [x + o * w * 0.08, y - 0.8], tip], (u) => 0.7 + u * 0.7, LASH, { n: 4 });
    P.band(clip, [tip, [x + o * w * 0.08, y + 2], [x + o * w * 0.42, y + 3.4]], (u) => 1.4 - u * 0.7, LASH, { n: 4 });
    return;
  }
  const up = kind === 'happy' ? -1 : 1;
  const yy = y + 0.8;
  const line = [[x - o * w * 0.5, yy + 0.4], [x - o * w * 0.12, yy + up * 2.4], [x + o * w * 0.28, yy + up * 2.2], [x + o * w * 0.54, yy - 0.6]];
  P.band(clip, line, (u) => 0.5 + 1.4 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.1)), LASH, { n: 6 });
  // (its end flicked up, as her open lash's, and two short lashes)
  const e = line[3];
  P.band(clip, [e, [e[0] + o * 1.1, e[1] - 0.9], [e[0] + o * 1.4, e[1] - 2]], (u) => 1 - u * 0.65, LASH, { n: 3 });
  for (const u of [0.5, 0.75]) {
    const q = along(line, u);
    const d = up > 0 ? 1 : -1;
    P.band(clip, [q.p, [q.p[0] + o * 0.5, q.p[1] + d * 1], [q.p[0] + o * 1, q.p[1] + d * 1.5]], (v) => 0.34 * (1 - v) + 0.06, LASH, { n: 3 });
  }
  if (kind === 'happy') P.detail(ell(x, yy + 3.2, w * 0.34, 1.1), rgba('#ffffff', 0.35), { clip, blur: 0.5 });
}
// her brows: short, round and soft; lift + worried (inner ends up), − cross (inner ends down); painted see-through
// over her fringe (as a drawn anime head's are), so they always read
function brows(P, lift) {
  for (const [x, o, k] of [[EYES[0][0], -1, 0.92], [EYES[1][0], 1, 1]]) {
    const y = EYE_Y - 9.3 - Math.max(0, lift) * 0.6;
    const inY = y + (lift > 0 ? -lift * 1.4 : -lift * 1.6);
    const outY = y + (lift > 0 ? lift * 0.6 : lift * 0.3);
    const pts = [[x - o * 2.6 * k, inY + 0.4], [x + o * 0.2 * k, y - 0.7], [x + o * 2.8 * k, outY + 0.3]];
    const b = poly(ribbon(pts, (u) => (u < 0.3 ? lerp(1.1, 1.4, u / 0.3) : lerp(1.4, 0.7, (u - 0.3) / 0.7)), { n: 6 }));
    P.detail(b, rgba(BROW, 0.9), { blur: 0.06 });
    P.band(b, pts.map(([px, py]) => [px, py - 0.3]), swell(0.4, 0.02), rgba('#ffffff', 0.3), { n: 6, blur: 0.15 });
  }
}
function nose(P, clip) {
  const [nx, ny] = [MOUTH[0] - 0.4, 9];
  P.band(clip, [[nx - 0.4, ny - 1.6], [nx - 0.9, ny], [nx + 0.4, ny + 0.6]], swell(0.8, 0.1), rgba(SK.sh2, 0.5), { blur: 0.45, n: 4 });
  P.detail(ell(nx + 0.5, ny - 0.2, 0.75, 0.48), rgba('#ffffff', 0.8), { clip, blur: 0.2 });
  P.detail(ell(nx, ny + 0.6, 0.9, 0.42), rgba(SK.blush, 0.3), { clip, blur: 0.35 });
}
// her tongue: a soft round tab with a groove down its middle and a gloss (`len` out, `ang` its lean)
function tongue(P, clip, x, y, len, w, ang = 0) {
  const d = [Math.sin(ang), Math.cos(ang)];
  const line = [[x, y], [x + d[0] * len * 0.5, y + d[1] * len * 0.5], [x + d[0] * len, y + d[1] * len]];
  const t = poly(ribbon(line, (u) => w * (0.78 + 0.22 * Math.sin(Math.PI * u)) + 0.3, { n: 5 }));
  P.add(t, lin(x, y, x + d[0] * len, y + d[1] * len, [[0, SK.tongueD], [0.35, SK.tongue], [1, mixHex(SK.tongue, '#ffffff', 0.15)]]), true, { lc: SK.tongueD, lw: 0.5 });
  P.stroke(cr([[x, y + 0.4], [x + d[0] * len * 0.3, y + d[1] * len * 0.45], [x + d[0] * len * 0.45, y + d[1] * len * 0.62]], false, 4), rgba(SK.tongueD, 0.6), 0.36, { clip: t });
  P.detail(ell(x + d[0] * len * 0.55 + 0.5, y + d[1] * len * 0.55, w * 0.18, w * 0.24), rgba('#ffffff', 0.55), { clip: t, blur: 0.1 });
}
// (the mouths that show her tongue: only ones that are about it)
export const TONGUE_MOUTHS = ['lick', 'catch'];
function mouth(P, clip, kind) {
  const [mx, my] = MOUTH;
  const lips = (pts, w) => P.band(clip, pts.map(([x, y]) => [mx + x, my + y]), w, SK.lipDk, { n: 6 });
  const under = (a = 0.4, dy = 1.6) => P.detail(ell(mx, my + dy, 1.5, 0.5), rgba(SK.lip, a), { clip, blur: 0.3 });
  const open = (pts, inner = true) => {
    const p = smooth(pts.map(([x, y]) => [mx + x, my + y]), 4);
    const ys = pts.map((q) => q[1]);
    P.detail(p, lin(0, my + Math.min(...ys), 0, my + Math.max(...ys), [[0, SK.mouthD], [1, SK.mouth]]), { clip, stroke: SK.lipDk, slw: 0.45 });
    if (inner) P.detail(ell(mx, my + Math.max(...ys) - 0.5, 1.8, 1.1), SK.tongue, { clip: [clip, p] });
    P.detail(ell(mx - 0.6, my + Math.min(...ys) + 0.45, 1.1, 0.3), rgba('#ffffff', 0.3), { clip: [clip, p], blur: 0.15 });
    return p;
  };
  if (kind === 'cat' || kind === 'aim') {
    // (a little cat smile, ω, closed: her tongue only ever shows when she's licking or catching, 2026-12-09, the
    // player: "her tongue is out a lot")
    lips([[-2.8, -0.3], [-1.4, 0.8], [0, 0.1], [1.4, 0.8], [2.8, -0.3]], swell(0.5, 0.12));
    under(0.3, 2.8);
  } else if (kind === 'lick' || kind === 'catch') {
    open([[-2.4, -0.8], [0, -1.4], [2.4, -0.8], [1.9, 1.6], [0, 2.4], [-1.9, 1.6]], false);
    tongue(P, clip, mx + 0.2, my + 0.8, kind === 'lick' ? 5.4 : 4.2, 2.8, kind === 'catch' ? 0.05 : 0.18);
  } else if (kind === 'grin') {
    open([[-3.4, -0.8], [0, -0.5], [3.4, -0.8], [2.4, 1.8], [0, 3], [-2.4, 1.8]]);
  } else if (kind === 'wail') {
    open([[-3, -1], [0, -1.6], [3, -1], [2.5, 2.4], [0, 3.4], [-2.5, 2.4]]);
  } else if (kind === 'wobble') {
    lips([[-3.4, 0], [-2.2, -0.9], [-0.8, 0.2], [0.6, -0.9], [2, 0.2], [3.2, -0.7]], () => 0.55);
  } else if (kind === 'pout') {
    lips([[-2.2, 0.8], [0, -0.3], [2.2, 0.8]], swell(0.55, 0.12));
    under(0.45, 1.8);
  } else if (kind === 'o') {
    open([[-1.2, -0.6], [0, -1], [1.2, -0.6], [1.3, 1], [0, 1.8], [-1.3, 1]], false);
  } else if (kind === 'dizzy') {
    lips([[-3, 0.2], [-1.5, -0.6], [0, 0.4], [1.5, -0.6], [3, 0.2]], () => 0.5);
  }
}
// her skin: the head's shape, lit and shaded, the kasa's and her hair's shade on it
export function skinPiece() {
  return piece('sg:skin', [-24, -24, 24, 26], (P) => {
    const head = HEAD();
    P.add(head, lin(4, -21, -2, 21, [[0, SK.hi], [0.5, SK.base], [1, mixHex(SK.base, SK.sh1, 0.35)]]), true, { lc: OUT, lw: LW });
    // lit from the upper right: a soft light on her near cheek; shade down her far side and under her cheeks
    P.glow(head, 9, -2, 18, SK.hi, 0.55);
    P.band(head, [[-18.6, -8], [-19.4, 2], [-18.4, 10], [-14.6, 16.6], [-8, 20.4]], (u) => 4.2 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.08)) + 0.4, rgba(SK.sh1, 0.62), { blur: 1 });
    P.band(head, [[19.8, -6], [20.6, 4], [19.4, 11]], (u) => 2.6 * Math.sin(Math.PI * u) + 0.3, rgba(SK.sh1, 0.38), { blur: 1 });
    // (the round of her full low cheeks: a light on each, a soft shade beneath running round to her chin)
    P.glow(head, 13.2, 9.2, 6.2, SK.hi, 0.7);
    P.glow(head, -10.6, 9.4, 4.4, SK.hi, 0.35);
    for (const s of [-1, 1]) P.band(head, [[s * 18.4, 12.6], [s * 15.6, 16.6], [s * 10.6, 19.2], [s * 5.4, 20.2]], swell(2.2, 0.2), rgba(SK.sh1, s < 0 ? 0.5 : 0.32), { blur: 1 });
    P.detail(ell(MOUTH[0] - 0.2, 19.2, 3.2, 1.4), rad(MOUTH[0] - 0.2, 19.2, 3.2, [[0, rgba(SK.hi, 0.75)], [1, rgba(SK.hi, 0)]]), { clip: head });
    P.detail(ell(MOUTH[0], 16.6, 2.2, 0.8), rgba(SK.sh1, 0.32), { clip: head, blur: 0.6 });
    // (a cool snow-light up her far jaw)
    P.band(head, [[-8.4, 20.2], [-14.8, 16.4], [-18.4, 10]], swell(1.1, 0.1), rgba(SK.cold, 0.9), { blur: 0.5 });
    // the kasa's shade across her brow, and her hair's on her skin
    P.detail(poly([[-26, -26], [26, -26], [26, -11], [14, -12.6], [0, -13.4], [-14, -12.6], [-26, -11]]), rgba(SK.sh2, 0.5), { clip: head, blur: 1.6 });
    for (const f of FRINGE) P.detail(poly(ribbon(f.line.map(([x, y]) => [x + 0.5, y + 1.5]), f.w, { n: 8 })), rgba(SK.sh2, 0.42), { clip: head, blur: 0.7 });
    for (const k of ['N', 'F']) P.detail(poly(ribbon(sideLine(k).map(([x, y]) => [x + (k === 'N' ? -1.2 : 1.2), y + 1]), SIDE_W, { n: 8 })), rgba(SK.sh2, 0.4), { clip: head, blur: 0.8 });
  }, { out: OUT, lw: LW });
}
// her features in a look: cheeks, eyes, nose, mouth (her brows: browPiece, over her fringe)
// Her faces, for the face kit's switch (render/bossart/face.js faceSwitch): which have her eyes shut.
export const SG_FACE_TABLE = EXPR;
// One face: `lid` (0..1) closes her open eyes' lids that much further (a blink, or on the way to a shut-eyed face);
// `grow` (0.25 a flat line .. 1) a shut eye's curve, squashed about her eye line as it comes or goes (the swap rule:
// never a fade between the open and the shut drawing). Both in steps, so few pictures are kept.
export function facePiece(name, lid = 0, grow = 1) {
  const ex = EXPR[name] ?? EXPR.idle;
  const L = Math.round(clamp(lid, 0, 1) * 12) / 12;
  const G = Math.round(clamp(grow, 0.25, 1) * 8) / 8;
  return piece(`sg:face:${name}:${L}:${G}`, [-24, -24, 24, 26], (P) => {
    const head = HEAD();
    // her cold-pink cheeks: a wide flush, a rosier heart, a tiny gloss
    for (const [bx, o, k] of [[-10.8, -1, 0.85], [13.6, 1, 1]]) {
      P.detail(ell(bx, 10.6, 5.2 * k, 2.8), rgba('#ffb0c2', ex.blush * 0.8), { clip: head, blur: 1.1 });
      P.detail(ell(bx + o * 0.2, 10.6, 3 * k, 1.5), rgba(SK.blush, ex.blush * 0.85), { clip: head, blur: 0.7 });
      P.detail(ell(bx - o * 0.8, 9.6, 0.7, 0.42), rgba('#ffffff', 0.8), { clip: head, blur: 0.12 });
    }
    if (ex.shiver) {
      for (const [x, o] of [[-17.2, -1], [19.4, 1]]) P.band(head, [[x, 6.6], [x + o * 0.9, 8], [x, 9.4], [x + o * 0.9, 10.8], [x, 12.2]], () => 0.42, rgba('#6f9cf0', 0.75), { n: 3 });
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
  return piece(`sg:brow:${lift}`, [-14, -10, 17, 0], (P) => brows(P, lift), { out: OUT, lw: LW });
}

// ---------- her hair ----------
const fillOf = (y0, y1) => lin(0, y0, 0, y1, [[0, mixHex(HR.base, HR.lt, 0.5)], [0.4, HR.base], [0.75, mixHex(HR.base, HR.sh1, 0.45)], [1, mixHex(HR.base, HR.sh1, 0.8)]]);
const BOB_CLUMPS = () => BOB.map((b) => clump(b.line, b.W, b.sh, 0.82, 2.6));
// the bob behind her head (under her far arm)
export function backPiece() {
  return piece('sg:hairback', [-34, -22, 36, 26], (P) => {
    const cl = BOB_CLUMPS();
    // (deeper than the hair in front: it's behind her head, in its shade)
    const fill = lin(0, -16, 0, 22, [[0, HR.base], [0.45, mixHex(HR.base, HR.sh1, 0.4)], [1, mixHex(HR.sh1, HR.sh2, 0.2)]]);
    paintGroup(P, { ...HR }, cl, { fill, mass: true, lines: true });
    shine(P, cl.slice(1), -1, 26, 0.04, HR.hi);
    // (her ends turned under: deep where they tuck in, a mint glow off her coat on their lower edges)
    for (const c of cl.slice(1)) {
      const s = c.line.at(-1)[0] > 0 ? 1 : -1;
      P.detail(ell(c.line.at(-1)[0] + s * 2, c.line.at(-1)[1] - 1.2, 4.2, 2.2), rgba(HR.deep, 0.35), { clip: c.path, blur: 0.8 });
      const lo = sideOf(c.line, c.w, -c.shade * 0.8);
      P.band(c.path, lo.slice(Math.round(lo.length * 0.55), -3), swell(1, 0.05), rgba(HR.bounce, 0.55), { blur: 0.35, n: 1 });
    }
  }, { out: HR.out, lw: LW });
}
// a side lock framing her cheek, on its own spring about its root
export function lockPiece(k) {
  const near = k === 'N';
  const [x0, y0] = LOCK_ROOT[k];
  return piece(`sg:lock:${k}`, near ? [x0 - 12, y0 - 2, x0 + 8, y0 + 36] : [x0 - 8, y0 - 2, x0 + 12, y0 + 36], (P) => {
    const s = near ? 1 : -1;
    const shape = hlock(P, HR, sideLine(k), SIDE_W, { shade: -s, fill: fillOf(-16, 20), fy: [-16, 20], gy: [-7.4, -1.4], strands: 2, rim: 0.8, edge: 0.45 });
    // (deep where it tucks under the brim and the fringe; a mint glow low on its outer edge)
    P.detail(ell(x0, y0 + 2.2, 6, 3.6), rgba(HR.sh2, 0.45), { clip: shape, blur: 0.9 });
    const oe = sideOf(sideLine(k), SIDE_W, s * 0.84);
    P.band(shape, oe.slice(Math.round(oe.length * 0.5), -6), swell(0.9, 0.05), rgba(HR.bounce, 0.55), { blur: 0.3, n: 1 });
    // (the fine strand over it)
    hlock(P, HR, sideFine(k), taper(2.6, 1, 0.3), { shade: -s, fill: fillOf(-16, 20), fy: [-16, 20], gy: [-6, -2], strands: 1, outline: false, edge: 0.5, tone: -0.05 });
  }, { out: HR.out, lw: LW });
}
// her fringe
export function fringePiece() {
  return piece('sg:bangs', [-24, -22, 25, 2], (P) => {
    const fill = fillOf(-17, 0);
    scalp(P, HR, [[-19.6, -4], [-14, -8.4], [-6, -10.2], [4, -9.8], [13, -8], [20.4, -4]], [[22, -19], [0, -21.4], [-22, -19]]);
    const cl = FRINGE.map((f) => ({ ...clump(f.line, f.w, f.sh), shade: f.sh }));
    paintGroup(P, HR, cl, { fill, edge: HEAD(), lines: true });
    for (const f of FRINGE_FINE) hlock(P, HR, f.line, f.w, { shade: f.sh, fill, gloss: 0, strands: 0, outline: false, tone: -0.08 });
    // one broken ring of glints across every lock
    shine(P, cl, -10.4, 22, 0.05, HR.hi);
    // (the deep shade up under the brim, so the fringe sits under the kasa)
    const all = new Path2D();
    for (const c of cl) all.addPath(c.path);
    P.detail(poly([[-26, -24], [26, -24], [26, -13.4], [0, -14.6], [-26, -13.4]]), rgba(HR.sh2, 0.55), { clip: all, blur: 1.2 });
    // baby hairs at her temples, and a stray wisp off the big sweep
    const wisp = (pts, w, al) => P.stroke(cr(pts, false, 6), rgba(HR.sh1, al), w, { blur: 0.08 });
    for (const s of [-0.95, 1]) {
      wisp([[s * 17.4, -9.6], [s * 18.6, -5.4], [s * 18.2, -2]], 0.4, 0.85);
      wisp([[s * 16.4, -8.4], [s * 17, -4.6], [s * 16.2, -1.6]], 0.3, 0.6);
    }
    wisp([[11.6, -5.8], [14.4, -3.4], [15.6, -0.8]], 0.34, 0.7);
  }, { out: HR.out, lw: LW });
}

// What her head is meant to be (tests/human-heads.test.js holds her to it).
export const HEAD_CARD = {
  id: 'snowgirl',
  head: /^sg:skin$/,
  face: /^sg:face:idle:0:1$/,
  hair: /^sg:(hairback|bangs|lock:)/,
  eyes: EYES.map(([x]) => [x, EYE_Y]),
  shape: { cheeks: 'low', words: 'a snow dumpling: a child\'s short face, full round cheeks low, a small soft round chin' },
  eye: { family: 'round', turn: 'up', glint: 'snowflake', open: (() => { const g = eyeGeom(EYES[1][0], EYE_Y, EYE_W, EYE_H, 1, EXPR.idle.eye); return [...cr(g.top, false, 8), ...cr(g.bot, false, 8)]; })() },
  colours: { skin: SK.base, hair: HR.base, hairShadow: HR.sh2 },
  // (her faces, to check: her tongue only out in the ones listed, never at rest; her collar, for her posture)
  faces: Object.keys(EXPR),
  facePiece,
  tongue: { dark: SK.tongueD, faces: TONGUE_MOUTHS },
  collar: /^sg:collar$/,
};
void clamp;
