// The Sauna Lamia's head (2026-12-08), the clan's face gone soft in the heat: a long gentle oval with full cheeks
// and a soft round chin, copper eyes with the family's slit under heavy, relaxed lids that droop at the outer corner,
// a few lashes above and two below, a big flush right across her cheeks and nose, a bead of sweat at her temple; long
// damp honey waves falling from under a felt sauna hat (a soft cone with a rolled brim, a coral stitched band, a little
// loop on top, a steam curl stitched on the front), a short fringe under the brim and a damp strand stuck to each
// cheek; her fin-ears coral, round as fans. The player approved this face on the clan's concept sheet (round 2).
// Units: her face about 38 wide, its middle at 0, 0 (the painter scales it onto her head bone).
import { lerp, cr, poly, smooth, ell, ribbon, swell, rgba, mixHex, lin, rad, piece } from '../bossart/kit.js';

const OUT = '#7a4a26';
const LW = 1.5;
const SK = { hi: '#fff4ec', base: '#fdddc8', sh1: '#f2bca4', sh2: '#d9967e', line: '#c07c66', blush: '#f4846e', lip: '#e0705e', lipDk: '#a23a34', mouth: '#561c1e' };
const HR = { hi: '#fff0c0', lt: '#f2c070', base: '#d9963e', sh1: '#b87628', sh2: '#8e5a1c', deep: '#6a4012' };
const EY = { dk: '#6a1e10', mid: '#b4422a', base: '#e0704a', lt: '#ffc08a', glow: '#ffe2c0', slit: '#2a0e0a' };
const LASH = '#3a1e1a';
export const CORAL = ['#ffd8c8', '#ffab90', '#ec7f64', '#c85c46', '#9a4232'];
const HAT = { hi: '#fbf2dc', base: '#ecdcb8', sh: '#cdb48a', dk: '#a88c62', band: '#e0705e', bandD: '#b04c3c', ink: '#8a6a44' };

// ---------- her face: a long soft oval, full cheeks, a round little chin ----------
const HEAD_PTS = (() => {
  const upR = [[0, -24.8], [10.4, -23.2], [16.6, -17.6], [18.8, -9.4], [19, -1]];
  const lowR = [[18.8, 6], [17.4, 12.4], [14.6, 18], [10.8, 22.6], [6.4, 25.8], [2.6, 27.2]];
  return cr([...upR, ...lowR, [0, 27.6], ...lowR.map(([x, y]) => [-x, y]).reverse(), ...upR.slice(1).map(([x, y]) => [-x, y]).reverse()], true, 3);
})();
const HEAD = () => poly(HEAD_PTS);

// ---------- eyes ----------
const EYE_W = 11.6;
const EYE_H = 8.4;
const EYE_Y = 8.6;
const EYES = [[-9.2, -1], [9.2, 1]];
// Each face: the eyes (open: `lid` how far the heavy lid has come down, `droop` the outer corner lower, iris size
// `ik`, `look`; or closed: 'bliss' soft and sagging, 'smile' ∩, 'hurt' > <, 'squint' pressed flat, 'dizzy'), the mouth,
// the brows ([near, far] lift), `knit`, `sad`, the flush, `puff` cheeks.
const EXPR = {
  // melting: lids half down, a soft cat smile, flushed
  idle: { eye: { lid: 0.52, droop: 0.12, ik: 0.98, look: [0.02, 0.1] }, mouth: 'cat', brow: [0.6, 0.6], sad: 0.5, blush: 1.2 },
  lid2: { eye: { lid: 0.8, droop: 0.12, ik: 0.98, look: [0.02, 0.14] }, mouth: 'cat', brow: [0.5, 0.5], sad: 0.5, blush: 1.2 },
  blink: { closed: 'bliss', mouth: 'cat', brow: [0.5, 0.5], sad: 0.5, blush: 1.2 },
  // "ahhh": eyes shut in bliss, mouth open soft
  ahh: { closed: 'bliss', mouth: 'ahh', brow: [1, 1], sad: 0.9, blush: 1.5 },
  // too hot: panting, tongue out, eyes rolled up
  hot: { eye: { lid: 0.42, droop: 0.16, ik: 0.9, look: [0, -0.28] }, mouth: 'pant', brow: [1.4, 1.4], sad: 1.3, blush: 1.7 },
  // daydreaming, eyes up and away
  dreamy: { eye: { lid: 0.36, droop: 0.1, ik: 1, look: [-0.2, -0.22] }, mouth: 'cat', brow: [1, 1], sad: 0.4, blush: 1.3 },
  // eyes on her whisk work
  focus: { eye: { lid: 0.4, droop: 0.06, ik: 1, look: [0.16, 0.26] }, mouth: 'pout', brow: [0.2, 0.3], knit: 0.6, blush: 1.1 },
  // the swat: lazy eyes gone sharp for once, a toothy grin
  swat: { eye: { lid: 0.3, droop: -0.08, ik: 0.92, slit: 0.7, look: [0.2, 0] }, mouth: 'grin', brow: [-0.5, -0.4], knit: 1.2, blush: 1.2 },
  // pleased with herself
  smug: { eye: { lid: 0.6, droop: 0.04, ik: 0.96, look: [0.18, 0.04] }, mouth: 'smirk', brow: [0.4, 1.2], blush: 1.2 },
  // cheeks puffed, blowing
  puff: { closed: 'bliss', mouth: 'blow', brow: [1, 1], blush: 1.5, puff: true },
  // wringing her hair, pressing hard
  squint: { closed: 'squint', mouth: 'grit', brow: [0.4, 0.4], knit: 1.2, blush: 1.4 },
  // a start: wide awake for once
  startle: { eye: { lid: -0.06, droop: 0, wide: 1.18, ik: 0.74, slit: 0.5, look: [0, 0] }, mouth: 'o', brow: [2, 2], blush: 1 },
  sheepish: { closed: 'smile', mouth: 'wave', brow: [1.4, 1.4], sad: 1.1, blush: 1.5 },
  happy: { closed: 'smile', mouth: 'ahh', brow: [1.2, 1.2], sad: 0.3, blush: 1.4 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: [0.6, 0.6], knit: 0.4, sad: 1.4, blush: 0.8 },
  beaten: { closed: 'dizzy', mouth: 'pant', brow: [0.8, 0.8], sad: 1, blush: 1.6 },
};
export const FACES = Object.keys(EXPR);

function geom(x, y, w, h0, o, sp) {
  const h = h0 * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const dr = sp.droop ?? 0;
  const inner = [x - o * w * 0.5, y - h * 0.04];
  const outer = [x + o * w * 0.54, y + h * (0.06 + dr)];
  // (the lid line falls in a long soft slope to the outer corner: sleepy, never sharp)
  const top = [inner, [x - o * w * 0.24, y - h * 0.46 + L * 0.8], [x + o * w * 0.12, y - h * 0.5 + L], [x + o * w * 0.4, y - h * 0.3 + L * 0.8 + dr * h * 0.5], outer];
  const bot = [outer, [x + o * w * 0.3, y + h * 0.4], [x - o * w * 0.04, y + h * 0.46], [x - o * w * 0.32, y + h * 0.32], inner];
  return { inner, outer, top, bot, h };
}
const frame = (line, i, o) => {
  const a = line[Math.max(0, i - 1)];
  const b = line[Math.min(line.length - 1, i + 1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { t, n: [o * t[1], -o * t[0]] };
};
// her liner: soft, thickest in the middle of the lid and tapering both ways, ending in a short downward flick at the
// outer corner (the droop); four lashes along the outer half, curling down and out
function liner(P, lid, outer, o) {
  const N = lid.length;
  const thick = (u) => 0.35 + 1.35 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)) ** 0.8;
  const topPts = [];
  for (let i = N - 1; i >= 0; i--) {
    const { n } = frame(lid, i, o);
    const u = i / (N - 1);
    topPts.push([lid[i][0] + n[0] * thick(u), lid[i][1] + n[1] * thick(u)]);
  }
  const flick = [[outer[0] + o * 1.4, outer[1] + 1.1], [outer[0] + o * 0.4, outer[1] - 0.5]];
  P.add(poly(cr([...lid, ...flick, ...topPts], true, 2)), LASH, false);
  for (const [u, len, bend] of [[0.55, 1.4, 0.3], [0.7, 1.8, 0.5], [0.84, 2.1, 0.8], [0.96, 2.3, 1.1]]) {
    const i = Math.round(u * (N - 1));
    const { n } = frame(lid, i, o);
    const b = [lid[i][0] + n[0] * thick(u) * 0.8, lid[i][1] + n[1] * thick(u) * 0.8];
    const ln = [b, [b[0] + n[0] * len * 0.5 + o * bend * 0.8, b[1] + n[1] * len * 0.5], [b[0] + n[0] * len * 0.8 + o * bend * 1.6, b[1] + n[1] * len * 0.8 + 0.7]];
    P.detail(poly(ribbon(ln, (q) => 0.55 * (1 - q) + 0.06, { n: 4 })), LASH);
  }
}
function openEye(P, clip, x, y, o, sp) {
  const w = EYE_W;
  const { inner, outer, top, bot, h } = geom(x, y, w, EYE_H, o, sp);
  const topC = cr(top, false, 8);
  const botC = cr(bot, false, 8);
  const N = topC.length;
  // the lid: a warm peach wash, heaviest where it droops
  const wash = [];
  for (let i = 1; i < N; i++) {
    const { n } = frame(topC, i, o);
    const u = i / (N - 1);
    wash.push([topC[i][0] + n[0] * (1.6 + 1.2 * u), topC[i][1] + n[1] * (1.6 + 1.2 * u)]);
  }
  P.detail(poly(ribbon(wash, (u) => 1.6 + 2.2 * u, { n: 2 })), lin(inner[0], inner[1], outer[0], outer[1], [[0, rgba('#f4a08a', 0.1)], [0.6, rgba('#f08a74', 0.3)], [1, rgba('#d86a58', 0.38)]]), { clip, blur: 1 });
  const white = poly([...topC, ...botC.slice(1, -1)]);
  P.detail(white, lin(x, y - h * 0.5, x, y + h * 0.4, [[0, '#ecd8d0'], [0.5, '#fff6f0'], [1, '#ffffff']]));
  // the iris: copper, a dark rim, warm fibres, a soft slit (both irises look the same way)
  const look = sp.look ?? [0, 0];
  const ix = x + o * w * 0.03 + look[0] * w;
  const iy = y + h * 0.1 + look[1] * h;
  const ik = sp.ik ?? 1;
  const irx = w * 0.32 * ik;
  const iry = EYE_H * 0.6 * ik;
  const iris = ell(ix, iy, irx, iry);
  P.detail(iris, lin(ix, iy - iry, ix, iy + iry, [[0, EY.dk], [0.35, EY.mid], [0.75, EY.base], [1, EY.lt]]), { clip: white });
  for (let k = 0; k < 10; k++) {
    const q = Math.PI * 0.1 + (k / 9) * Math.PI * 0.8;
    P.detail(poly(ribbon([[ix + Math.cos(q) * irx * 0.32, iy + Math.sin(q) * iry * 0.32], [ix + Math.cos(q) * irx * 0.86, iy + Math.sin(q) * iry * 0.86]], (u) => 0.28 * (1 - u) + 0.06, { n: 2 })), rgba(EY.glow, 0.3), { clip: [white, iris] });
  }
  P.items.push({ path: iris, line: false, strokeOnly: rgba(EY.dk, 0.9), slw: 0.55, clip: white });
  const sl = sp.slit ?? 1;
  P.detail(poly(cr([[ix, iy - iry * 0.75], [ix + irx * 0.2 * sl, iy], [ix, iy + iry * 0.75], [ix - irx * 0.2 * sl, iy]], true, 4)), EY.slit, { clip: white });
  // the heavy lid's warm shadow over the top of the eye
  P.detail(poly(ribbon(top, (u) => h * 0.36 * Math.sin(Math.PI * Math.min(1, u * 1.05 + 0.04)) + 0.5, { n: 8, caps: false })), rgba('#8a4a3a', 0.24), { clip: white });
  // two soft lights, low (her eyes are wet with the steam)
  P.detail(ell(ix - irx * 0.3, iy - iry * 0.18, irx * 0.24, iry * 0.16, -0.3), '#ffffff', { clip: white });
  P.detail(ell(ix + irx * 0.34, iy + iry * 0.4, irx * 0.3, iry * 0.12, 0.2), 'rgba(255,255,255,0.75)', { clip: white });
  // the lower lid, wet and pink, with two little lashes at its outer end
  const lowOut = botC.slice(0, Math.round(botC.length * 0.7)).map(([px, py]) => [px, py + 0.3]);
  P.band(clip, lowOut, (u) => 0.75 * (1 - u) + 0.08, rgba('#c86a5e', 0.6), { n: 1, blur: 0.12 });
  for (const [k, len] of [[0.08, 1.4], [0.22, 1.1]]) {
    const b = botC[Math.round(k * (botC.length - 1))];
    P.detail(poly(ribbon([[b[0], b[1] + 0.3], [b[0] + o * 0.5, b[1] + len * 0.7], [b[0] + o * 1, b[1] + len]], (q) => 0.4 * (1 - q) + 0.05, { n: 3 })), LASH);
  }
  liner(P, topC, outer, o);
}
function closedEye(P, clip, x, y, o, kind) {
  const w = EYE_W;
  if (kind === 'dizzy') {
    const sp = [];
    for (let i = 0; i <= 36; i++) {
      const an = i * 0.44 * o;
      const r = 0.2 + i * 0.09;
      sp.push([x + Math.cos(an) * r, y + Math.sin(an) * r * 0.8]);
    }
    P.band(clip, sp, () => 0.7, LASH, { n: 1 });
    return;
  }
  if (kind === 'hurt') {
    P.band(clip, [[x + o * w * 0.5, y - 2.2], [x - o * w * 0.02, y - 0.4], [x - o * w * 0.42, y + 0.4]], (u) => 1.4 - u * 0.75, LASH, { n: 4 });
    P.band(clip, [[x - o * w * 0.42, y + 0.4], [x - o * w * 0.02, y + 1.4], [x + o * w * 0.5, y + 3]], (u) => 0.6 + u * 0.75, LASH, { n: 4 });
    return;
  }
  if (kind === 'squint') {
    P.band(clip, [[x - o * w * 0.5, y + 0.4], [x, y - 0.4], [x + o * w * 0.52, y + 0.6]], (u) => 0.5 + 1.1 * Math.sin(Math.PI * u), LASH, { n: 6 });
    P.band(clip, [[x - o * w * 0.4, y - 2.4], [x + o * w * 0.4, y - 3]], swell(0.5, 0.05), rgba('#a05a4a', 0.5), { n: 2 });
    return;
  }
  // 'bliss' sagging soft (a long lazy ∪, the lashes hanging off its outer end), 'smile' a ∩
  const up = kind === 'smile' ? -1 : 1;
  const line = [[x - o * w * 0.5, y + 0.2], [x - o * w * 0.1, y + 0.2 + up * 1.6], [x + o * w * 0.32, y + 0.4 + up * 1.4], [x + o * w * 0.56, y + 0.6 + (up > 0 ? 0.6 : -0.2)]];
  P.band(clip, line, (u) => 0.45 + 1.2 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.1)), LASH, { n: 6 });
  const e = line[3];
  for (const [k, len] of [[0.6, 1.5], [0.85, 1.9], [1, 2.2]]) {
    const b = [lerp(line[2][0], e[0], k), lerp(line[2][1], e[1], k) + 0.4];
    P.detail(poly(ribbon([b, [b[0] + o * 0.7, b[1] + len * 0.6], [b[0] + o * 1.5, b[1] + len]], (q) => 0.48 * (1 - q) + 0.06, { n: 3 })), LASH);
  }
  P.band(clip, line.map(([px, py]) => [px, py - 2.8]).slice(1), swell(0.45, 0.05), rgba('#b06a5a', 0.5), { blur: 0.1, n: 4 });
}
function brows(P, clip, ex) {
  const [ln, lf] = ex.brow ?? [0, 0];
  const knit = ex.knit ?? 0;
  const sad = ex.sad ?? 0;
  EYES.forEach(([ex0, o], i) => {
    const lift = i === 0 ? ln : lf;
    const y = -3.6 - lift;
    const inY = y + 1 + knit * 0.9 - sad * 1.3;
    // (soft round arcs, a little thicker inside: relaxed)
    const pts = [[ex0 - o * 4.8, inY], [ex0 + o * 0.6, y - 1.2 + sad * 0.2], [ex0 + o * 5.8, y + 1.4 + sad * 0.9]];
    P.band(clip, cr(pts, false, 3), (u) => lerp(1.05, 0.3, u ** 1.1), HR.sh2, { n: 6 });
  });
}
function nose(P, clip) {
  P.band(clip, [[-0.4, 9], [-1, 12.2], [-1.1, 14.4], [-0.2, 15.6]], swell(0.8, 0.1), rgba(SK.sh2, 0.4), { blur: 0.5, n: 4 });
  P.detail(ell(0.8, 14.4, 0.8, 0.55), rgba('#ffffff', 0.75), { clip, blur: 0.2 });
  P.band(clip, [[-1.1, 15.8], [0, 16.2], [1, 15.9]], swell(0.3, 0.05), rgba(SK.line, 0.55), { n: 3 });
}
function lips(P, clip, my, w, lift = 0, part = 0) {
  const up = smooth([[-w, my + 0.1], [-w * 0.5, my - 0.9], [-0.4, my - 0.7], [0, my - 0.4], [0.4, my - 0.7], [w * 0.5, my - 1 - lift * 0.4], [w + 0.2, my - lift], [0, my + 0.4 + part * 0.2]], 3);
  P.detail(up, lin(0, my - 1.2, 0, my + 0.4, [[0, SK.lipDk], [1, mixHex(SK.lipDk, SK.lip, 0.45)]]), { clip });
  const lo = smooth([[-w * 0.82, my + 0.3 + part], [0, my + 0.4 + part], [w * 0.82, my + 0.3 - lift * 0.6 + part], [w * 0.42, my + 2.1 + part], [0, my + 2.6 + part], [-w * 0.42, my + 2.1 + part]], 3);
  P.detail(lo, lin(0, my + 0.4, 0, my + 2.6 + part, [[0, SK.lip], [1, mixHex(SK.lip, SK.lipDk, 0.45)]]), { clip });
  P.detail(ell(-0.6, my + 1.5 + part, 1, 0.38), rgba('#fff0ea', 0.85), { clip, blur: 0.12 });
  P.band(clip, [[-w, my + 0.1], [0, my + 0.35 + part * 0.5], [w + 0.2, my - lift]], swell(0.3, 0.07), SK.mouth, { n: 4 });
}
function openMouth(P, clip, pts, { tongue = false, fangs = false, lol = false } = {}) {
  const p = smooth(pts, 4);
  P.detail(p, SK.mouth, { clip });
  if (tongue) P.detail(ell(0, pts[4][1] - 1.1, 2.3, 1.3), '#e8786e', { clip: [clip, p] });
  if (fangs) for (const s of [-1, 1]) P.detail(poly(cr([[s * 1.9 - 0.6, pts[0][1] + 0.1], [s * 1.9, pts[0][1] + 1.8], [s * 1.9 + 0.6, pts[0][1] + 0.1]], true, 2)), '#ffffff', { clip: [clip, p] });
  P.band(clip, pts.slice(0, 3), swell(0.3, 0.07), SK.lipDk, { n: 3 });
  P.detail(poly(ribbon(pts.slice(2, 6), swell(0.9, 0.2), { n: 4 })), rgba(SK.lip, 0.9), { clip });
  // (her tongue lolling out over the lower lip, panting)
  if (lol) {
    const t = smooth([[-1.8, pts[4][1] - 1.6], [1.8, pts[4][1] - 1.6], [2, pts[4][1] + 1.6], [0, pts[4][1] + 2.8], [-2, pts[4][1] + 1.6]], 2);
    P.add(t, lin(0, pts[4][1] - 1, 0, pts[4][1] + 3, [[0, '#e8786e'], [1, '#f49a8a']]), true, { lw: 0.5, lc: SK.lipDk });
    P.band(t, [[0, pts[4][1] - 0.8], [0, pts[4][1] + 1.6]], () => 0.3, rgba('#c0504a', 0.7), { n: 2 });
  }
}
function mouth(P, clip, kind) {
  const my = 21;
  if (kind === 'smirk') return lips(P, clip, my, 3.3, 1);
  if (kind === 'pout') return lips(P, clip, my + 0.4, 2.5, -0.3, 0.3);
  if (kind === 'cat') {
    // a contented little cat smile: two soft curls meeting under the nose
    P.band(clip, [[-3.6, my - 0.8], [-1.8, my + 0.8], [0, my - 0.1]], () => 0.5, SK.lipDk, { n: 5 });
    P.band(clip, [[0, my - 0.1], [1.8, my + 0.8], [3.6, my - 0.8]], () => 0.5, SK.lipDk, { n: 5 });
    P.detail(ell(0, my + 1.4, 1.4, 0.5), rgba(SK.lip, 0.5), { clip, blur: 0.3 });
    return;
  }
  if (kind === 'ahh') {
    openMouth(P, clip, [[-2.8, my - 0.6], [0, my - 0.8], [2.8, my - 0.6], [2.2, my + 2.6], [0, my + 3.4], [-2.2, my + 2.6]], { tongue: true });
    return;
  }
  if (kind === 'pant') {
    openMouth(P, clip, [[-3.2, my - 0.8], [0, my - 1.2], [3.2, my - 0.8], [2.4, my + 2.2], [0, my + 2.8], [-2.4, my + 2.2]], { lol: true });
    return;
  }
  if (kind === 'grin') {
    openMouth(P, clip, [[-4, my - 0.6], [0, my - 0.2], [4.2, my - 1.2], [2.8, my + 1.8], [0, my + 2.2], [-2.8, my + 1.6]], { fangs: true });
    P.band(clip, [[-3.2, my + 0.1], [0, my + 0.4], [3.4, my - 0.5]], () => 0.9, '#ffffff', { n: 3 });
    return;
  }
  if (kind === 'o') {
    const p = ell(0, my + 0.8, 1.7, 2.1);
    P.detail(p, SK.mouth, { clip });
    P.detail(ell(0, my + 2, 1.1, 0.7), '#e8786e', { clip: [clip, p] });
    P.items.push({ path: p, line: false, strokeOnly: SK.lipDk, slw: 0.5, clip });
    return;
  }
  if (kind === 'grit') {
    openMouth(P, clip, [[-3.2, my], [0, my - 0.7], [3.2, my], [2, my + 1.6], [0, my + 1.9], [-2, my + 1.6]]);
    P.band(clip, [[-2.6, my + 0.4], [2.6, my + 0.4]], () => 0.75, '#ffffff', { n: 2 });
    return;
  }
  if (kind === 'blow') {
    const p = ell(1.4, my + 0.7, 1.4, 1.3);
    P.detail(ell(1.4, my + 0.7, 2.3, 2.1), lin(0, my - 1.4, 0, my + 2.8, [[0, SK.lip], [1, SK.lipDk]]), { clip });
    P.detail(p, SK.mouth, { clip });
    P.detail(ell(0.8, my - 0.3, 0.8, 0.35), rgba('#fff0ea', 0.75), { clip, blur: 0.12 });
    return;
  }
  if (kind === 'wave') P.band(clip, [[-3.2, my + 0.6], [-1.4, my - 0.2], [0.2, my + 0.8], [1.8, my - 0.1], [3.2, my + 0.6]], () => 0.48, SK.lipDk, { n: 6 });
}
function facePiece(name) {
  const ex = EXPR[name] ?? EXPR.idle;
  return piece(`lamS:face:${name}`, [-25, -27, 25, 31], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -24, 0, 28, [[0, SK.hi], [0.5, SK.base], [1, mixHex(SK.base, SK.sh1, 0.5)]]), true, { stroke: rgba(SK.line, 0.4), slw: 0.5 });
    P.glow(head, 4, -8, 22, SK.hi, 0.55);
    for (const sd of [-1, 1]) {
      P.band(head, [[sd * 17.2, 8], [sd * 15.4, 14.6], [sd * 11.4, 20], [sd * 6.6, 24.4]], swell(2, 0.2), rgba(SK.sh1, sd < 0 ? 0.55 : 0.35), { blur: 1.1 });
      P.band(head, [[sd * 16.4, -6], [sd * 17.2, 2], [sd * 17.2, 8]], swell(2.4, 0.2), rgba(SK.sh1, 0.45), { blur: 1 });
    }
    P.band(head, [[-8, 24], [0, 28.2], [8, 24]], swell(1.7, 0.3), rgba(SK.sh1, 0.5), { blur: 0.8 });
    P.detail(ell(0.4, 25.8, 2.2, 0.9), rgba('#ffffff', 0.45), { clip: head, blur: 0.5 });
    // the hat's and fringe's soft shadow on her brow
    P.detail(poly(FRINGE.map(([x, y]) => [x + 0.3, y + 1.8]).concat([[24, -40], [-24, -40]])), rgba(SK.sh2, 0.42), { clip: head, blur: 1 });
    if (ex.puff) for (const sd of [-1, 1]) {
      P.band(head, [[sd * 15.8, 10], [sd * 17, 15], [sd * 14.2, 19.6]], swell(0.6, 0.2), rgba(SK.sh1, 0.6), { blur: 0.5 });
      P.detail(ell(sd * 12.6, 11.6, 2.1, 1, sd * -0.3), rgba('#ffffff', 0.6), { clip: head, blur: 0.4 });
    }
    // the flush: right across both cheeks and over her nose, with three little heat strokes on each cheek
    const fl = Math.min(1, ex.blush * 0.6);
    P.detail(smooth([[-16, 10.6], [-6, 11.4], [0, 12], [6, 11.4], [16, 10.6], [15.4, 15.4], [6, 15.6], [0, 15], [-6, 15.6], [-15.4, 15.4]], 3), rgba(SK.blush, fl * 0.55), { clip: head, blur: 1.6 });
    for (const sd of [-1, 1]) {
      P.detail(ell(sd * 11.4, 13, 4.8, 2, sd * -0.2), rgba(SK.blush, fl * 0.7), { clip: head, blur: 1 });
      for (const k of [0, 1, 2]) P.band(head, [[sd * (8.6 + k * 2), 12], [sd * (9.4 + k * 2), 14]], () => 0.32, rgba('#e0604e', fl * 0.8), { n: 2 });
    }
    // a bead of sweat at her temple, and the damp shine on her forehead
    P.detail(ell(-8, -8.4, 3.6, 1.3, -0.2), rgba('#ffffff', 0.5), { clip: head, blur: 0.6 });
    const drop = smooth([[-15.6, -3.4], [-14.4, -0.4], [-14.8, 1.4], [-16.4, 1.4], [-16.8, -0.4]], 2);
    P.detail(drop, lin(-16, -3, -15, 2, [[0, '#d6f0ff'], [1, '#9cd2f0']]), { clip: head, stroke: rgba('#6aaed4', 0.9), slw: 0.4 });
    P.detail(ell(-15.9, 0.2, 0.35, 0.5), '#ffffff', { clip: head });
    EYES.forEach(([x, o]) => {
      if (ex.closed) closedEye(P, head, x, EYE_Y, o, ex.closed);
      else openEye(P, head, x, EYE_Y, o, ex.eye);
      // three tiny coral scales trailing from the outer corner, her serpent side showing
      for (const [dx, dy, r] of [[7.8, 4, 1], [8.8, 6, 0.8], [8.4, 7.9, 0.6]]) {
        const sx = x + o * dx;
        const sy = EYE_Y + dy;
        P.detail(ell(sx, sy, r * 1.1, r, o * 0.5), lin(sx, sy - r, sx, sy + r, [[0, CORAL[1]], [1, CORAL[3]]]), { clip: head });
        P.detail(ell(sx - o * r * 0.3, sy - r * 0.35, r * 0.4, r * 0.25), rgba('#ffffff', 0.7), { clip: head });
      }
    });
    brows(P, head, ex);
    nose(P, head);
    mouth(P, head, ex.mouth);
  }, { out: OUT, lw: LW });
}

// ---------- hair: long damp honey waves from under her hat ----------
// (where her short fringe ends on her brow, under the brim)
const FRINGE = [[-19, -6], [-17.4, -10.6], [-14.2, -8.6], [-10.4, -11.6], [-6.4, -8.4], [-2.4, -11.4], [1.8, -8.2], [5.8, -11.2], [9.8, -8.6], [13.6, -11.4], [17, -9.4], [19, -6]];
const strands = (P, clip, lines, w = 0.55) => {
  for (const l of lines) P.band(clip, cr(l, false, 3), swell(w, 0.05), rgba(HR.sh2, 0.5), { blur: 0.15, n: 4 });
};
const shine = (P, clip, l, w = 1.4, a = 0.6) => P.band(clip, cr(l, false, 3), swell(w, 0.1), rgba(HR.hi, a), { blur: 0.35, n: 4 });
// (a wavy edge from a to b: it swings out and in `n` times, `amp` wide)
const wavy = (a, b, n, amp, ph = 0) => {
  const out = [];
  for (let k = 0; k <= n * 4; k++) {
    const u = k / (n * 4);
    out.push([lerp(a[0], b[0], u) + Math.sin(u * n * Math.PI * 2 + ph) * amp, lerp(a[1], b[1], u)]);
  }
  return out;
};
// the long back of her hair, behind her head, shoulders and back, in loose damp waves
function backPiece() {
  return piece('lamS:back', [-34, -30, 34, 70], (P) => {
    const R = wavy([24, -12], [27, 62], 2.5, 2.6);
    const L = wavy([-27, 62], [-24, -12], 2.5, 2.6, 1.2);
    const back = poly(cr([[-20, -24], [0, -28], [20, -24], ...R, [16, 66], [4, 62], [-8, 67], [-18, 64], ...L], true, 2));
    P.add(back, lin(0, -28, 0, 66, [[0, HR.sh1], [0.6, HR.sh2], [1, HR.deep]]));
    for (const sx of [-1, 1]) {
      strands(P, back, [[[sx * 14, 0], [sx * 17, 20], [sx * 14, 40], [sx * 17, 58]], [[sx * 6, 10], [sx * 8, 30], [sx * 5, 50]]], 0.7);
      shine(P, back, [[sx * 20, 4], [sx * 22, 16], [sx * 20, 28]], 1.2, 0.3);
    }
  }, { out: OUT, lw: LW });
}
// her hair under the hat: the short fringe across her brow, the sides down past her jaw framing her face, a damp
// strand stuck to each cheek
function hairPiece() {
  return piece('lamS:hair', [-28, -26, 28, 30], (P) => {
    const cap = poly(cr([[-22.4, -18], [0, -22], [22.4, -18], [24.6, -6], [24, 8], [25.4, 20], [21.6, 26], [18.8, 20], [17.6, 8], [17.8, -2], ...FRINGE.slice(1, -1).reverse(), [-17.8, -2], [-17.6, 8], [-18.8, 20], [-21.6, 26], [-25.4, 20], [-24, 8], [-24.6, -6]], true, 3));
    P.add(cap, lin(0, -22, 0, 26, [[0, HR.lt], [0.4, HR.base], [1, HR.sh1]]));
    strands(P, cap, [[[-2.4, -11], [-2, -16], [-1, -20]], [[5.8, -11], [6.6, -16], [7.6, -20]], [[-10.4, -11.6], [-11.4, -16], [-12, -20]], [[13.6, -11], [15, -16], [16, -19]], [[-21, 22], [-22, 8], [-21.6, -6]], [[21, 22], [22, 8], [21.6, -6]]]);
    P.band(cap, [[-20.4, 18], [-21.6, 6], [-21, -6]], swell(1, 0.1), rgba(HR.hi, 0.45), { blur: 0.3 });
    P.band(cap, [[20.4, 18], [21.6, 6], [21, -6]], swell(0.8, 0.1), rgba(HR.hi, 0.3), { blur: 0.3 });
    // (the fringe's tips a shade darker on her damp brow)
    P.band(cap, [[-16, -9], [-8, -9.4], [0, -9.2], [8, -9.4], [16, -9.6]], swell(1.2, 0.1), rgba(HR.sh1, 0.45), { blur: 0.5 });
    // the damp strands stuck to her cheeks
    for (const sx of [-1, 1]) P.add(poly(ribbon(cr([[sx * 17.4, -2], [sx * 16, 6], [sx * 16.8, 13], [sx * 15.2, 19]], false, 4), (u) => 1.4 * (1 - u) + 0.3, { n: 2 })), lin(0, -2, 0, 19, [[0, HR.base], [1, HR.sh1]]));
  }, { out: OUT, lw: LW });
}
// the top of her head under the hat: damp hair pressed flat, a dent ring where the hat sits (seen when it comes off)
export function crownPiece() {
  return piece('lamS:crown', [-26, -36, 26, -14], (P) => {
    const cr0 = poly(cr([[-22.6, -16], [-21.4, -24], [-14.6, -30.4], [-4, -33], [5, -32.8], [15, -30], [21.6, -24], [22.8, -16], [0, -19]], true, 4));
    P.add(cr0, lin(0, -33, 0, -16, [[0, HR.lt], [0.6, HR.base], [1, HR.sh1]]));
    strands(P, cr0, [[[0, -32], [-3, -26], [-4, -20]], [[0, -32], [5, -26], [7, -20]], [[0, -32], [-10, -27], [-15, -20]], [[0, -32], [12, -27], [16, -20]]], 0.45);
    // (the hat's dent: a soft line pressed round her head)
    P.band(cr0, [[-21.6, -21], [-12, -25.4], [0, -26.4], [12, -25.4], [21.6, -21]], swell(0.9, 0.1), rgba(HR.sh2, 0.45), { blur: 0.4 });
    shine(P, cr0, [[-12, -28], [-4, -30.4], [5, -30.2]], 1.2, 0.55);
    // (her part, where the strands fan from)
    P.detail(ell(0, -32.2, 1.2, 0.7), rgba(HR.sh2, 0.6));
  }, { out: OUT, lw: LW });
}
// her long front waves, one each side, hanging from her temples down over her shoulders: drawn on their own so the
// painter can swing them a beat behind her head (`sway`, radians, about the root; the hair is drawn over the root)
export const LOCK_ROOT = { '-1': [-21, 10], 1: [21, 10] };
export function lockPiece(s) {
  return piece(`lamS:lock:${s}`, [s > 0 ? 12 : -36, 2, s > 0 ? 36 : -12, 72], (P) => {
    const out = wavy([s * 24.6, 6], [s * 27, 62], 2, 2.2 * s);
    const inn = wavy([s * 20, 64], [s * 17.6, 8], 2, 2 * s, 0.9);
    const lk = poly(cr([...out, [s * 25.6, 68], [s * 22.4, 70.6], ...inn], true, 2));
    P.add(lk, lin(0, 6, 0, 70, [[0, HR.base], [0.6, HR.lt], [1, HR.sh1]]));
    shine(P, lk, [[s * 23.6, 14], [s * 25, 26], [s * 23.4, 38]], 1.1, 0.55);
    strands(P, lk, [[[s * 21.4, 12], [s * 22.6, 30], [s * 21, 48], [s * 23, 62]]]);
    // (the damp tips cling together into one curl)
    P.band(lk, [[s * 24, 62], [s * 23, 67], [s * 21.4, 68]], swell(0.8, 0.1), rgba(HR.sh2, 0.6), { blur: 0.2 });
  }, { out: OUT, lw: LW });
}
// coral fin-ears, round as fans, softly ribbed, behind her cheek (they flick: the painter turns them about their root)
export const FIN_ROOT = { '-1': [-17.6, 4], 1: [17.6, 4] };
export function finPiece(s) {
  return piece(`lamS:fin:${s}`, [s > 0 ? 14 : -34, -12, s > 0 ? 34 : -14, 18], (P) => {
    const fin = smooth([[s * 16.6, 4], [s * 22, -6.4], [s * 27.4, -6], [s * 30, 0.6], [s * 28, 7.6], [s * 22.4, 11], [s * 17.4, 10.4]], 4);
    P.add(fin, rad(s * 17, 6, 14, [[0, CORAL[0]], [0.55, CORAL[1]], [1, CORAL[2]]]));
    for (const k of [0, 1, 2, 3]) {
      const a = [s * 18, 7.4];
      const ang = -0.9 + k * 0.48;
      const b = [s * (18 + Math.cos(ang) * 11), 7.4 + Math.sin(ang) * 11];
      P.band(fin, [a, [lerp(a[0], b[0], 0.55), lerp(a[1], b[1], 0.55) - 0.4], b], swell(0.8, 0.2), rgba(CORAL[3], 0.7), { blur: 0.2, n: 3 });
    }
    P.band(fin, [[s * 22.4, -4.6], [s * 27.2, -4], [s * 29, 0.6]], swell(0.9, 0.1), rgba('#ffffff', 0.5), { blur: 0.3 });
  }, { out: CORAL[4], lw: LW });
}
// Her felt sauna hat, in face units, worn over her crown (the painter puts it on her head, in her hand, or flying):
// a soft cone, a little squashed, a rolled brim, a coral band stitched in cream, a steam curl stitched on its front,
// a hanging loop on top. `HAT_GRIP`: where a hand holds it, on the brim's edge.
export const HAT_GRIP = [23.4, -17.6];
export function hatPiece() {
  return piece('lamS:hat', [-30, -62, 30, -12], (P) => {
    const cone = poly(cr([[-20.6, -21], [-18.6, -33], [-13, -44.4], [-4, -50.6], [3, -51.4], [10, -47.6], [16.4, -38], [20.6, -24], [0, -24.6]], true, 4));
    P.add(cone, lin(-14, -50, 16, -22, [[0, HAT.hi], [0.5, HAT.base], [1, HAT.sh]]));
    // (felt: a soft mottle and a dent where it's been sat on)
    P.band(cone, [[4, -50], [6.4, -42], [5, -34]], swell(1.6, 0.1), rgba(HAT.sh, 0.5), { blur: 0.8 });
    P.band(cone, [[-10, -45], [-15.4, -36], [-18, -26]], swell(1.8, 0.1), rgba('#ffffff', 0.55), { blur: 0.5 });
    // the band, its cream stitches
    P.band(cone, [[-20.4, -27.6], [0, -29.8], [20.4, -27.4]], () => 2.4, HAT.band, { n: 6 });
    P.band(cone, [[-20.4, -26.2], [0, -28.4], [20.4, -26]], () => 0.6, HAT.bandD, { n: 6 });
    for (let x = -17; x <= 17; x += 3.4) P.band(cone, [[x, -28.6 - Math.cos(x / 20) * 1.2], [x + 1.4, -28.6 - Math.cos(x / 20) * 1.2]], () => 0.45, '#fff4e4', { n: 1 });
    // the steam curl stitched on its front
    P.band(cone, cr([[-2.4, -33.6], [-3.4, -37.4], [-1.4, -40], [0.8, -38.4], [-0.6, -36.6]], false, 4), () => 0.55, HAT.band, { n: 3 });
    P.band(cone, cr([[2.6, -33.4], [1.8, -36.6], [3.6, -39], [5.4, -37.4]], false, 4), () => 0.55, HAT.band, { n: 3 });
    // the rolled brim
    const brim = poly(cr([[-25.6, -15.6], [-23.4, -21.8], [-12, -25.4], [0, -26.2], [12, -25.4], [23.6, -21.6], [25.8, -15.4], [16, -13.6], [0, -14.4], [-16, -13.6]], true, 4));
    P.add(brim, lin(0, -26, 0, -13.6, [[0, HAT.hi], [0.5, HAT.base], [1, HAT.sh]]));
    P.band(brim, [[-22, -19.6], [0, -22.8], [22, -19.4]], swell(1, 0.1), rgba('#ffffff', 0.5), { blur: 0.3 });
    P.band(brim, [[-24, -15.6], [0, -16], [24, -15.4]], swell(1.2, 0.1), rgba(HAT.dk, 0.5), { blur: 0.4 });
    // the loop on top
    P.add(poly(ribbon(cr([[0.4, -50.6], [-0.6, -55.2], [2.2, -57.6], [4.4, -55], [3, -50.8]], false, 4), () => 0.9, { n: 3 })), HAT.band, true, { lw: 0.6, lc: HAT.bandD });
  }, { out: HAT.ink, lw: LW });
}
export const headBack = () => backPiece();
export const headFace = (name) => facePiece(name);
export const headHair = () => hairPiece();

// Her forked serpent's tongue flicking out between her lips, in the head's own units: `len` 0 in to 1 out, wagging on
// its own clock `ph`, `dir` its way out (radians from straight ahead, down).
export function tongue(ctx, len, ph, dir = 0.35) {
  if (len <= 0.02) return;
  const L = 7 * len;
  const cx = Math.cos(dir);
  const cy = Math.sin(dir);
  const pts = [];
  for (let k = 0; k <= 8; k++) {
    const u = k / 8;
    const s = L * u;
    const wag = Math.sin(ph - u * 2.6) * 1.1 * u * len;
    pts.push([1.6 + s * cx - wag * cy, 21.6 + s * cy + wag * cx]);
  }
  const [ex, ey] = pts[8];
  const [px, py] = pts[7];
  const d = Math.atan2(ey - py, ex - px);
  const fork = (side) => {
    const a = d + side * (0.42 + 0.12 * Math.sin(ph * 0.7));
    const f = 2.6 * Math.min(1, len * 1.6);
    return [[ex, ey], [ex + Math.cos(a) * f * 0.55 + Math.cos(d) * 0.3, ey + Math.sin(a) * f * 0.55 + Math.sin(d) * 0.3], [ex + Math.cos(a) * f, ey + Math.sin(a) * f]];
  };
  const line = (P, w, col) => {
    ctx.lineWidth = w;
    ctx.strokeStyle = col;
    ctx.beginPath();
    P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  };
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [w, col] of [[2.1, SK.lipDk], [1.25, '#e8786e']]) {
    line(pts, w, col);
    line(fork(-1), w * 0.72, col);
    line(fork(1), w * 0.72, col);
  }
  ctx.restore();
}
