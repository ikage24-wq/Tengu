// The Lamia Manager's head (2026-12-08), the clan's face grown sharp: a longer oval with a neat pointed chin, narrow
// upswept eyes in cool jade-green with the family's slit (she misses nothing), a sharp winged liner and two lashes,
// thin plum lips that rarely smile, a mole under her far eye; a sleek navy bob, side-parted, the long side swept across
// her brow and cut on a slant to the chin (it swings: the painter springs its slanted end), the short side tucked
// behind her near fin-ear with her pencil parked there; the clan's ribbed jade fin-ears. The player approved this face
// on the clan's concept sheet (round 2: "sleek side-parted bob, pencil behind the ear").
// Units: her face about 36 wide, its middle at 0, 0 (the painter scales it onto her head bone).
import { lerp, cr, poly, smooth, ell, ribbon, swell, rgba, mixHex, lin, rad, piece } from '../bossart/kit.js';

const OUT = '#2a2648';
const LW = 1.5;
const SK = { hi: '#fff6f0', base: '#fbe2d4', sh1: '#eec2b2', sh2: '#d69c90', line: '#b47c74', blush: '#ee98a6', lip: '#b8506a', lipDk: '#7e2c44', mouth: '#4a1428' };
const HR = { hi: '#c4c0f0', lt: '#6a64a8', base: '#3e3866', sh1: '#2c2850', sh2: '#201c3e', deep: '#16122c' };
const EY = { dk: '#0e4a40', mid: '#1f7a66', base: '#3eae8c', lt: '#9ce8c8', glow: '#e0fff0', slit: '#0c1a18' };
const LASH = '#1c1a2c';
export const JADE = ['#bdeed6', '#7fd2ae', '#4fae8c', '#2f8a6c', '#246a54'];

// ---------- her face's shape: longer, the cheeks lean, the chin a neat point ----------
const HEAD_PTS = (() => {
  const upR = [[0, -24.6], [10, -23], [15.8, -17.6], [17.8, -9.6], [18, -1]];
  const lowR = [[17.8, 5.4], [16.6, 11.4], [14, 16.8], [10.4, 21.6], [6, 25.2], [2.2, 27.4]];
  return cr([...upR, ...lowR, [0, 28.2], ...lowR.map(([x, y]) => [-x, y]).reverse(), ...upR.slice(1).map(([x, y]) => [-x, y]).reverse()], true, 3);
})();
const HEAD = () => poly(HEAD_PTS);

// ---------- eyes ----------
const EYE_W = 11;
const EYE_H = 7.6;
const EYE_Y = 8.4;
const EYES = [[-8.8, -1], [8.8, 1]];
// Each face: the eyes (open: lid, `lift` of the outer corner, iris size `ik`, `look`; or closed: 'down', 'smile',
// 'hurt', 'dizzy', 'wink' (the near one shut, the far open)), the mouth, the brows ([near, far] lift), `knit`, `sad`,
// `arch` (the near brow cocked), the blush.
const EXPR = {
  // cool and appraising: lids a third down, the outer corners up, a thin flat mouth
  idle: { eye: { lid: 0.28, lift: 0.3, ik: 0.84, look: [0.04, 0] }, mouth: 'thin', brow: [0.6, 0.6], blush: 0.25 },
  lid2: { eye: { lid: 0.66, lift: 0.3, ik: 0.84, look: [0.04, 0.04] }, mouth: 'thin', brow: [0.5, 0.5], blush: 0.25 },
  blink: { closed: 'down', mouth: 'thin', brow: [0.5, 0.5], blush: 0.25 },
  // looking you up and down, unimpressed
  glare: { eye: { lid: 0.42, lift: 0.36, ik: 0.78, slit: 0.6, look: [0.16, 0.02] }, mouth: 'thin', brow: [-0.4, -0.2], knit: 1, blush: 0.2 },
  // tsk: the mouth pulled to one side, one brow up
  tsk: { eye: { lid: 0.36, lift: 0.3, ik: 0.82, look: [-0.12, 0] }, mouth: 'tsk', brow: [1.4, 0.2], arch: 1, blush: 0.2 },
  smirk: { eye: { lid: 0.4, lift: 0.36, ik: 0.84, look: [0.12, 0] }, mouth: 'smirk', brow: [0.9, 0.4], arch: 0.6, blush: 0.35 },
  // "Back to work!": eyes wide and sharp, the mouth open on the shout
  shout: { eye: { lid: 0, lift: 0.4, ik: 0.74, slit: 0.5, look: [0.12, 0] }, mouth: 'shout', brow: [-0.6, -0.6], knit: 1.6, blush: 0.5 },
  // eyes down on her clipboard
  read: { eye: { lid: 0.46, lift: 0.28, ik: 0.86, look: [0.12, 0.4] }, mouth: 'thin', brow: [0.4, 0.5], knit: 0.4, blush: 0.25 },
  write: { eye: { lid: 0.5, lift: 0.28, ik: 0.86, look: [0.2, 0.44] }, mouth: 'purse', brow: [0.2, 0.3], knit: 0.8, blush: 0.25 },
  // a long-suffering sigh
  sigh: { closed: 'down', mouth: 'wave', brow: [1.1, 1.1], sad: 0.8, blush: 0.25 },
  // satisfied: eyes shut in a smug curve, a small closed smile
  pleased: { closed: 'smile', mouth: 'smirk', brow: [0.9, 0.9], blush: 0.6 },
  // a wink with the smirk (on the beat she ticks a box)
  wink: { closed: 'wink', eye: { lid: 0.34, lift: 0.36, ik: 0.84, look: [0.1, 0] }, mouth: 'smirk', brow: [1, 0.3], arch: 0.6, blush: 0.5 },
  shock: { eye: { lid: -0.1, wide: 1.2, ik: 0.66, slit: 0.4, look: [0, 0] }, mouth: 'o', brow: [2, 2], blush: 0.4 },
  angry: { eye: { lid: 0.3, lift: 0.5, ik: 0.74, slit: 0.5, look: [0.12, 0] }, mouth: 'grit', brow: [-1, -1], knit: 1.8, blush: 0.5 },
  // counting: eyes up, lips moving
  count: { eye: { lid: 0.2, lift: 0.3, ik: 0.84, look: [-0.06, -0.32] }, mouth: 'o', brow: [1, 0.9], blush: 0.25 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: [0.6, 0.6], knit: 0.6, sad: 1.2, blush: 0.3 },
  beaten: { closed: 'dizzy', mouth: 'wave', brow: [0.8, 0.8], sad: 1, blush: 0.3 },
};
export const FACES = Object.keys(EXPR);

function geom(x, y, w, h0, o, sp) {
  const h = h0 * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const lift = sp.lift ?? 0;
  // (narrow and upswept: the inner corner low, the outer corner high and long)
  const inner = [x - o * w * 0.5, y + h * 0.16];
  const outer = [x + o * w * 0.6, y - h * (0.22 + lift)];
  const top = [inner, [x - o * w * 0.24, y - h * 0.4 + L * 0.75], [x + o * w * 0.12, y - h * 0.52 + L], [x + o * w * 0.42, y - h * 0.46 + L * 0.85], outer];
  const bot = [outer, [x + o * w * 0.32, y + h * 0.18], [x - o * w * 0.02, y + h * 0.38], [x - o * w * 0.32, y + h * 0.34], inner];
  return { inner, outer, top, bot, h };
}
const frame = (line, i, o) => {
  const a = line[Math.max(0, i - 1)];
  const b = line[Math.min(line.length - 1, i + 1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { t, n: [o * t[1], -o * t[0]] };
};
// her liner: fine at the inner corner, a crisp sharp wing flicked up off the outer corner, two lashes off the wing
function liner(P, lid, outer, o) {
  const N = lid.length;
  const thick = (u) => 0.3 + 1.5 * u ** 1.6;
  const topPts = [];
  for (let i = N - 1; i >= 0; i--) {
    const { n } = frame(lid, i, o);
    const u = i / (N - 1);
    topPts.push([lid[i][0] + n[0] * thick(u), lid[i][1] + n[1] * thick(u)]);
  }
  const { t } = frame(lid, N - 1, o);
  const d0 = [t[0] * 0.7 + o * 0.5, t[1] * 0.7 - 0.7];
  const l = Math.hypot(...d0);
  const d = [d0[0] / l, d0[1] / l];
  const tip = [outer[0] + d[0] * 3, outer[1] + d[1] * 3];
  const wing = [[outer[0] + d[0] * 1.4, outer[1] + d[1] * 1.4 + 0.3], tip, [outer[0] + d[0] * 1.2 - o * 0.5, outer[1] + d[1] * 1.2 - 1.2]];
  P.add(poly(cr([...lid, ...wing, ...topPts], true, 2)), LASH, false);
  const base = (u) => {
    const i = Math.round(u * (N - 1));
    const { n } = frame(lid, i, o);
    return [lid[i][0] + n[0] * thick(u) * 0.8, lid[i][1] + n[1] * thick(u) * 0.8, n];
  };
  for (const [u, len, bend] of [[0.86, 2.2, 0.8], [1, 2.6, 1.1]]) {
    const [bx, by, n] = base(u);
    const ln = [[bx, by], [bx + n[0] * len * 0.6 + o * bend * 0.7, by + n[1] * len * 0.6 - 0.2], [bx + n[0] * len + o * bend * 1.6, by + n[1] * len + 0.3]];
    P.detail(poly(ribbon(ln, (q) => 0.55 * (1 - q) + 0.06, { n: 4 })), LASH);
  }
}
function openEye(P, clip, x, y, o, sp) {
  const w = EYE_W;
  const { inner, outer, top, bot, h } = geom(x, y, w, EYE_H, o, sp);
  const topC = cr(top, false, 8);
  const botC = cr(bot, false, 8);
  const N = topC.length;
  // the lid: a cool plum shadow deepening to the outer corner, a fine crease
  const wash = [];
  for (let i = 1; i < N; i++) {
    const { n } = frame(topC, i, o);
    const u = i / (N - 1);
    wash.push([topC[i][0] + n[0] * (1.4 + 1.6 * u), topC[i][1] + n[1] * (1.4 + 1.6 * u)]);
  }
  P.detail(poly(ribbon(wash, (u) => 1.2 + 2.8 * u, { n: 2 })), lin(inner[0], inner[1], outer[0], outer[1], [[0, rgba('#8a6aa8', 0.04)], [0.6, rgba('#8a6aa8', 0.22)], [1, rgba('#6a4a8a', 0.34)]]), { clip, blur: 1 });
  const crease = [];
  for (let i = Math.round(N * 0.2); i < N; i++) {
    const { n } = frame(topC, i, o);
    const u = i / (N - 1);
    crease.push([topC[i][0] + n[0] * (3 + 0.6 * u), topC[i][1] + n[1] * (3 + 0.6 * u)]);
  }
  P.band(clip, crease, swell(0.42, 0.05), rgba('#8a6a8a', 0.4), { blur: 0.1, n: 2 });
  const white = poly([...topC, ...botC.slice(1, -1)]);
  P.detail(white, lin(x, y - h * 0.5, x, y + h * 0.4, [[0, '#dcd8e4'], [0.5, '#fbfaff'], [1, '#ffffff']]));
  P.detail(ell(inner[0] + o * 0.8, inner[1] - 0.1, 1, 0.8), rgba('#e0a0b0', 0.7), { clip: white, blur: 0.2 });
  // the iris: jade-green, a dark rim, fibres of light, the slit
  const look = sp.look ?? [0, 0];
  const ix = x + o * w * 0.04 + look[0] * w;
  const iy = y + h * 0.04 + look[1] * h;
  const ik = sp.ik ?? 1;
  const irx = w * 0.32 * ik;
  const iry = EYE_H * 0.62 * ik;
  const iris = ell(ix, iy, irx, iry);
  P.detail(iris, lin(ix, iy - iry, ix, iy + iry, [[0, EY.dk], [0.3, EY.mid], [0.7, EY.base], [1, EY.lt]]), { clip: white });
  for (let k = 0; k < 12; k++) {
    const q = Math.PI * 0.08 + (k / 11) * Math.PI * 0.84;
    P.detail(poly(ribbon([[ix + Math.cos(q) * irx * 0.3, iy + Math.sin(q) * iry * 0.3], [ix + Math.cos(q) * irx * 0.88, iy + Math.sin(q) * iry * 0.88]], (u) => 0.24 * (1 - u) + 0.06, { n: 2 })), rgba(EY.glow, 0.3), { clip: [white, iris] });
  }
  P.items.push({ path: iris, line: false, strokeOnly: rgba(EY.dk, 0.9), slw: 0.55, clip: white });
  const sl = sp.slit ?? 0.8;
  P.detail(poly(cr([[ix, iy - iry * 0.8], [ix + irx * 0.15 * sl, iy], [ix, iy + iry * 0.8], [ix - irx * 0.15 * sl, iy]], true, 4)), EY.slit, { clip: white });
  P.detail(poly(ribbon(top, (u) => h * 0.34 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)) + 0.4, { n: 8, caps: false })), rgba('#4a3a5a', 0.22), { clip: white });
  P.detail(ell(ix - irx * 0.36, iy - iry * 0.28, irx * 0.22, iry * 0.16, -0.4), '#ffffff', { clip: white });
  P.detail(ell(ix + irx * 0.4, iy + iry * 0.4, 0.5, 0.5), 'rgba(255,255,255,0.9)', { clip: white });
  const lowOut = botC.slice(0, Math.round(botC.length * 0.55)).map(([px, py]) => [px, py + 0.25]);
  P.band(clip, lowOut, (u) => 0.55 * (1 - u) + 0.06, rgba('#8a6a8a', 0.55), { n: 1, blur: 0.12 });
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
    P.band(clip, [[x + o * w * 0.5, y - 2.4], [x - o * w * 0.02, y - 0.6], [x - o * w * 0.42, y + 0.3]], (u) => 1.4 - u * 0.75, LASH, { n: 4 });
    P.band(clip, [[x - o * w * 0.42, y + 0.3], [x - o * w * 0.02, y + 1.3], [x + o * w * 0.5, y + 2.9]], (u) => 0.6 + u * 0.75, LASH, { n: 4 });
    return;
  }
  // 'smile' a smug ∩ tilted up to the outer corner, 'down' a level heavy line: both end in her sharp wing
  const up = kind === 'smile' ? -1 : 1;
  const line = [[x - o * w * 0.5, y + 0.8], [x - o * w * 0.05, y + 0.6 + up * 1.4], [x + o * w * 0.36, y - 0.2 + up * 0.8], [x + o * w * 0.6, y - 1.4]];
  P.band(clip, line, (u) => 0.4 + 1.3 * u ** 1.2, LASH, { n: 6 });
  const e = line[3];
  P.band(clip, [e, [e[0] + o * 1.4, e[1] - 0.9], [e[0] + o * 2.8, e[1] - 2]], (u) => 1.3 - u * 1.1, LASH, { n: 3 });
  for (const [k, len] of [[0.86, 1.8], [1, 2.2]]) {
    const b = [lerp(line[2][0], e[0], k), lerp(line[2][1], e[1], k) + 0.4];
    P.detail(poly(ribbon([b, [b[0] + o * 0.6, b[1] + len * 0.6], [b[0] + o * 1.5, b[1] + len]], (q) => 0.45 * (1 - q) + 0.06, { n: 3 })), LASH);
  }
  P.band(clip, line.map(([px, py]) => [px, py - 2.4]).slice(1), swell(0.4, 0.05), rgba('#8a6a8a', 0.5), { blur: 0.1, n: 4 });
}
function brows(P, clip, ex) {
  const [ln, lf] = ex.brow ?? [0, 0];
  const knit = ex.knit ?? 0;
  const sad = ex.sad ?? 0;
  const arch = ex.arch ?? 0;
  EYES.forEach(([ex0, o], i) => {
    const lift = i === 1 ? ln : lf;
    const y = -3.4 - lift;
    const inY = y + 1.4 + knit * 0.9 - sad * 1.4;
    // (thin, sharp, a clean arch high toward the outer end; `arch` peaks the near one)
    const pk = i === 1 ? arch * 1.6 : 0;
    const pts = [[ex0 - o * 4.4, inY], [ex0 + o * 2.4, y - 1.8 - pk + sad * 0.3], [ex0 + o * 6.8, y + 0.6 + sad * 0.8]];
    P.band(clip, pts, (u) => (u < 0.15 ? lerp(0.6, 0.85, u / 0.15) : lerp(0.85, 0.12, ((u - 0.15) / 0.85) ** 0.9)), HR.deep, { n: 6 });
  });
}
function nose(P, clip) {
  P.band(clip, [[-0.4, 7.6], [-0.9, 11.6], [-1.2, 14.6], [-0.3, 16]], swell(0.75, 0.1), rgba(SK.sh2, 0.45), { blur: 0.5, n: 4 });
  P.detail(ell(0.7, 14.8, 0.7, 0.5), rgba('#ffffff', 0.7), { clip, blur: 0.2 });
  P.band(clip, [[-1.2, 16.2], [0, 16.6], [1.1, 16.3]], swell(0.28, 0.05), rgba(SK.line, 0.6), { n: 3 });
}
// her lips: thin, plum, a crisp bow, a short lower lip with a dot of shine; `lift` raises the near corner, `side`
// pulls the mouth sideways (tsk)
function lips(P, clip, my, w, lift = 0, part = 0, side = 0) {
  const sx = side;
  const up = smooth([[-w + sx, my + 0.1], [-w * 0.5 + sx, my - 0.7], [-0.4 + sx, my - 0.6], [sx, my - 0.3], [0.4 + sx, my - 0.6], [w * 0.5 + sx, my - 0.8 - lift * 0.4], [w + 0.2 + sx, my - lift], [sx, my + 0.3 + part * 0.2]], 3);
  P.detail(up, lin(0, my - 1, 0, my + 0.3, [[0, SK.lipDk], [1, mixHex(SK.lipDk, SK.lip, 0.45)]]), { clip });
  const lo = smooth([[-w * 0.8 + sx, my + 0.3 + part], [sx, my + 0.35 + part], [w * 0.8 + sx, my + 0.3 - lift * 0.6 + part], [w * 0.4 + sx, my + 1.5 + part], [sx, my + 1.8 + part], [-w * 0.4 + sx, my + 1.5 + part]], 3);
  P.detail(lo, lin(0, my + 0.4, 0, my + 1.8 + part, [[0, SK.lip], [1, mixHex(SK.lip, SK.lipDk, 0.45)]]), { clip });
  P.detail(ell(-0.6 + sx, my + 1.1 + part, 0.7, 0.26), rgba('#fff0f2', 0.8), { clip, blur: 0.12 });
  P.band(clip, [[-w + sx, my + 0.1], [sx, my + 0.3 + part * 0.5], [w + 0.2 + sx, my - lift]], swell(0.28, 0.07), SK.mouth, { n: 4 });
  if (lift > 0) P.band(clip, [[w + 0.2 + sx, my - lift], [w + 1 + sx, my - lift - 0.5]], () => 0.22, rgba(SK.line, 0.7), { n: 2 });
}
function openMouth(P, clip, pts, { tongue = false, fangs = false } = {}) {
  const p = smooth(pts, 4);
  P.detail(p, SK.mouth, { clip });
  if (tongue) P.detail(ell(0, pts[4][1] - 1.1, 2.2, 1.2), '#d8687e', { clip: [clip, p] });
  if (fangs) for (const s of [-1, 1]) P.detail(poly(cr([[s * 1.9 - 0.6, pts[0][1] + 0.1], [s * 1.9, pts[0][1] + 1.9], [s * 1.9 + 0.6, pts[0][1] + 0.1]], true, 2)), '#ffffff', { clip: [clip, p] });
  P.band(clip, pts.slice(0, 3), swell(0.3, 0.07), SK.lipDk, { n: 3 });
  P.detail(poly(ribbon(pts.slice(2, 6), swell(0.8, 0.2), { n: 4 })), rgba(SK.lip, 0.9), { clip });
}
function mouth(P, clip, kind) {
  const my = 21.4;
  if (kind === 'thin') return lips(P, clip, my, 3.2, 0);
  if (kind === 'smirk') return lips(P, clip, my, 3.2, 1);
  if (kind === 'tsk') return lips(P, clip, my, 2.6, 0.7, 0.1, 1.2);
  if (kind === 'purse') return lips(P, clip, my + 0.2, 2.2, -0.2, 0.2);
  if (kind === 'shout') {
    openMouth(P, clip, [[-3.6, my - 1], [0, my - 1.4], [3.6, my - 1], [2.6, my + 3.4], [0, my + 4.4], [-2.6, my + 3.4]], { tongue: true, fangs: true });
    return;
  }
  if (kind === 'o') {
    const p = ell(0, my + 0.8, 1.5, 1.8);
    P.detail(p, SK.mouth, { clip });
    P.detail(ell(0, my + 1.9, 1, 0.6), '#d8687e', { clip: [clip, p] });
    P.items.push({ path: p, line: false, strokeOnly: SK.lipDk, slw: 0.5, clip });
    return;
  }
  if (kind === 'grit') {
    openMouth(P, clip, [[-3.2, my], [0, my - 0.8], [3.2, my], [2, my + 1.5], [0, my + 1.8], [-2, my + 1.5]]);
    P.band(clip, [[-2.6, my + 0.4], [2.6, my + 0.4]], () => 0.7, '#ffffff', { n: 2 });
    return;
  }
  if (kind === 'wave') P.band(clip, [[-3, my + 0.6], [-1.4, my - 0.1], [0.2, my + 0.7], [1.8, my - 0.1], [3, my + 0.5]], () => 0.44, SK.lipDk, { n: 6 });
}
function facePiece(name) {
  const ex = EXPR[name] ?? EXPR.idle;
  return piece(`lamM:face:${name}`, [-25, -27, 25, 32], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -24, 0, 28, [[0, SK.hi], [0.55, SK.base], [1, mixHex(SK.base, SK.sh1, 0.45)]]), true, { stroke: rgba(SK.line, 0.4), slw: 0.5 });
    P.glow(head, 5, -6, 22, SK.hi, 0.55);
    for (const sd of [-1, 1]) {
      // (lean cheeks: a shade under the cheekbone, a light on top of it)
      P.detail(ell(sd * 11.6, 9.6, 3.6, 1.8, sd * -0.3), rgba('#ffffff', sd > 0 ? 0.42 : 0.24), { clip: head, blur: 0.9 });
      P.band(head, [[sd * 16.6, 9], [sd * 14.4, 15], [sd * 10.6, 20], [sd * 6, 24.6]], swell(1.9, 0.2), rgba(SK.sh1, sd < 0 ? 0.6 : 0.4), { blur: 1.1 });
      P.band(head, [[sd * 15.6, -6], [sd * 16.4, 2], [sd * 16.6, 8]], swell(2.4, 0.2), rgba(SK.sh1, 0.45), { blur: 1 });
    }
    P.band(head, [[-7, 24.6], [0, 28.6], [7, 24.6]], swell(1.6, 0.3), rgba(SK.sh1, 0.5), { blur: 0.8 });
    P.detail(ell(0.5, 26.4, 1.8, 0.8), rgba('#ffffff', 0.4), { clip: head, blur: 0.5 });
    // the hair's soft shadow on her brow (slanting with her side part)
    P.detail(poly(HAIRLINE.map(([x, y]) => [x + 0.3, y + 1.6]).concat([[22, -40], [-22, -40]])), rgba(SK.sh2, 0.4), { clip: head, blur: 0.9 });
    for (const sd of [-1, 1]) P.detail(ell(sd * 11.4, 12.8, 3.8, 1.4, sd * -0.25), rgba(SK.blush, Math.min(1, ex.blush * 0.75)), { clip: head, blur: 1.1 });
    EYES.forEach(([x, o]) => {
      if (ex.closed === 'wink') {
        if (o > 0) closedEye(P, head, x, EYE_Y, o, 'smile');
        else openEye(P, head, x, EYE_Y, o, ex.eye);
      } else if (ex.closed) closedEye(P, head, x, EYE_Y, o, ex.closed);
      else openEye(P, head, x, EYE_Y, o, ex.eye);
      // two tiny jade scales at the outer corner
      for (const [dx, dy, r] of [[8, 1.4, 0.9], [8.8, 3.2, 0.7]]) {
        const sx = x + o * dx;
        const sy = EYE_Y + dy;
        P.detail(ell(sx, sy, r * 1.1, r, o * 0.5), lin(sx, sy - r, sx, sy + r, [[0, JADE[1]], [1, JADE[3]]]), { clip: head });
        P.detail(ell(sx - o * r * 0.3, sy - r * 0.35, r * 0.4, r * 0.25), rgba('#ffffff', 0.7), { clip: head });
      }
    });
    brows(P, head, ex);
    nose(P, head);
    mouth(P, head, ex.mouth);
    // her mole, under her far eye
    P.detail(ell(-12.4, 14.2, 0.62, 0.62), '#5a3040', { clip: head });
  }, { out: OUT, lw: LW });
}

// ---------- hair: a sleek navy bob, side-parted ----------
// (where her hair ends on her brow: the long side sweeps across from the part, high on her near side, down over her
// far brow)
const HAIRLINE = [[-18.4, 6], [-17.6, 0], [-15, -3.2], [-11, -5.4], [-6, -7.6], [-1, -10.4], [3.4, -14.4], [6.6, -18.6], [10.6, -16.4], [14.6, -12], [17, -6], [18.4, 0]];
const strands = (P, clip, lines, w = 0.5) => {
  for (const l of lines) P.band(clip, cr(l, false, 3), swell(w, 0.05), rgba(HR.sh2, 0.6), { blur: 0.15, n: 4 });
};
const shine = (P, clip, l, w = 1.6, a = 0.65) => P.band(clip, cr(l, false, 3), swell(w, 0.1), rgba(HR.hi, a), { blur: 0.35, n: 4 });
// the back of the bob, behind her head and neck (short and neat: the bob is cut level at the nape)
function backPiece() {
  return piece('lamM:back', [-28, -40, 28, 26], (P) => {
    const back = smooth([[-23.4, 4], [-25, -12], [-21, -26], [-12, -33], [0, -35], [12, -33], [21, -26], [24.4, -12], [23, 2], [22.4, 14], [18, 19], [-18, 19.6], [-23, 16]], 4);
    P.add(back, lin(0, -35, 0, 20, [[0, HR.sh1], [1, HR.deep]]));
    for (const sx of [-1, 1]) P.band(back, cr([[sx * 14, 2], [sx * 15.6, 12], [sx * 14.6, 18]], false, 3), swell(0.7, 0.05), rgba(HR.deep, 0.6), { blur: 0.3 });
  }, { out: OUT, lw: LW });
}
// the bob over her head: glossy crown, the part on her near side, the long side swept over her far brow and down past
// her cheek (its slanted end is the lock, swinging), the short side smoothed back behind her near fin-ear
function hairPiece() {
  return piece('lamM:hair', [-28, -38, 28, 26], (P) => {
    const cap = poly(cr([[-21.4, 14], [-24.6, 2], [-25.4, -10], [-21.6, -25], [-12, -32.6], [0, -34.6], [12, -32.6], [21.4, -25], [24.4, -12], [23.4, -2], [20.6, 2.2],
      ...HAIRLINE.slice().reverse().slice(1, -1), [-17.6, 6], [-17.4, 12]], true, 3));
    P.add(cap, lin(-10, -34, 8, 16, [[0, HR.lt], [0.45, HR.base], [1, HR.sh1]]));
    // (strands sweep from the part across and down the long side; the short side's strands combed straight back)
    strands(P, cap, [[[6.6, -19], [-2, -24], [-14, -23], [-22, -12]], [[4, -16.6], [-6, -17.6], [-16, -10], [-22, 4]], [[1, -11.6], [-9, -10], [-18, 0], [-20, 10]],
      [[8, -20.6], [14, -24], [20, -17]], [[11, -16.6], [17, -13.6], [21.6, -5]]], 0.48);
    // the part: a fine line from the brow up to the crown
    P.band(cap, [[6.6, -18.8], [7.6, -26], [9, -33.4]], swell(0.45, 0.05), rgba(HR.deep, 0.8), { n: 4 });
    // a sleek glossy band across the crown and down the long side
    shine(P, cap, [[10, -29], [0, -31], [-12, -28.6], [-20, -19.6]], 1.9, 0.72);
    P.band(cap, [[-22.4, -6], [-22.8, 4], [-21, 12]], swell(1, 0.1), rgba(HR.hi, 0.45), { blur: 0.3 });
    P.band(cap, [[15, -28], [20, -22], [22.6, -12]], swell(0.9, 0.1), rgba(HR.hi, 0.4), { blur: 0.3 });
    // (the swept edge, a shade darker where it lies over her brow)
    P.band(cap, HAIRLINE.slice(1, 7).map(([x, y]) => [x, y - 1.2]), swell(1.2, 0.1), rgba(HR.sh1, 0.5), { blur: 0.5 });
  }, { out: OUT, lw: LW });
}
// The bob's ends, drawn apart so the painter can swing them a beat behind her head about their root (the hair is drawn
// over the root): her far side, the long sweep cut on a slant to her chin, its point forward; her near side, the
// short end tucked behind her fin-ear, a little flick showing past it.
export const LOCK_ROOT = { '-1': [-20.6, 10], 1: [20.6, -2] };
export function lockPiece(s) {
  if (s < 0) {
    return piece('lamM:lock:-1', [-30, 2, -8, 34], (P) => {
      const lk = smooth([[-17.6, 6], [-24.6, 8], [-25.6, 18], [-22.4, 26.4], [-14.6, 30.6], [-12.4, 29], [-16.2, 23], [-17.6, 14]], 3);
      P.add(lk, lin(-24, 8, -14, 30, [[0, HR.base], [1, HR.sh1]]));
      P.band(lk, cr([[-22.6, 10], [-23, 18], [-19.6, 26]], false, 3), swell(0.9, 0.1), rgba(HR.hi, 0.55), { blur: 0.3 });
      P.band(lk, cr([[-19.6, 12], [-19.6, 20], [-16, 27]], false, 3), swell(0.45, 0.05), rgba(HR.sh2, 0.6), { blur: 0.15 });
    }, { out: OUT, lw: LW });
  }
  return piece('lamM:lock:1', [16, -6, 30, 14], (P) => {
    const lk = smooth([[19.6, -4], [24.4, -2.6], [27.6, 3.4], [26.4, 8.6], [24.4, 5.6], [21, 3]], 3);
    P.add(lk, lin(20, -4, 27, 8, [[0, HR.base], [1, HR.sh1]]));
    P.band(lk, cr([[22, -2], [25, 1.6], [26.4, 6]], false, 3), swell(0.6, 0.1), rgba(HR.hi, 0.5), { blur: 0.2 });
  }, { out: OUT, lw: LW });
}
// jade fin-ears, ribbed, behind the cheek (they flick: the painter turns them about their root); sharper than the
// others', swept back
export const FIN_ROOT = { '-1': [-17, 2], 1: [17, 2] };
export function finPiece(s) {
  return piece(`lamM:fin:${s}`, [s > 0 ? 14 : -36, -16, s > 0 ? 36 : -14, 14], (P) => {
    const fin = smooth([[s * 16, 2], [s * 23.4, -9], [s * 30.4, -9.6], [s * 28, -3], [s * 25.4, 4.4], [s * 18, 7.6]], 4);
    P.add(fin, lin(s * 16, 0, s * 32, -8, [[0, JADE[3]], [0.5, JADE[2]], [1, JADE[1]]]));
    for (const k of [0, 1, 2]) {
      const a = [s * 18.4, 4.4 - k * 2.2];
      const b = [s * (25 + k * 1.6), -7.6 + k * 4.4];
      P.band(fin, [a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) - 0.6], b], swell(0.9, 0.2), rgba(JADE[0], 0.85), { blur: 0.2, n: 3 });
    }
    P.band(fin, [[s * 19.6, 7.2], [s * 24, 5.6], [s * 27.6, -1]], swell(0.8, 0.1), rgba(JADE[4], 0.5), { blur: 0.3 });
  }, { out: '#246a54', lw: LW });
}
// Her pencil, parked behind her near ear, slanting back over the tucked hair: yellow cedar with a pink eraser in a
// brass ferrule, sharpened to a fine point (drawn over the hair; the painter hides it while it's in her hand)
export const PENCIL_EAR = [21.4, -4];
export function pencilEarPiece() {
  return piece('lamM:pencilEar', [8, -24, 34, 8], (P) => {
    pencil(P, [12.6, -18.6], [30.4, 4.6], 2.2);
  }, { out: '#6a4a24', lw: 1 });
}
// (a pencil from a to b: a the sharpened tip, b the eraser end; `w` how thick)
export function pencil(P, a, b, w = 2.2) {
  const d = [b[0] - a[0], b[1] - a[1]];
  const L = Math.hypot(...d);
  const t = [d[0] / L, d[1] / L];
  const n = [-t[1], t[0]];
  const at = (u, v) => [a[0] + t[0] * u + n[0] * v, a[1] + t[1] * u + n[1] * v];
  const h = w / 2;
  const body = poly([at(4.2, -h), at(L - 3.4, -h), at(L - 3.4, h), at(4.2, h)]);
  P.add(body, lin(...at(0, -h), ...at(0, h), [[0, '#ffe27a'], [0.5, '#f2c230'], [1, '#c8920e']]));
  P.band(body, [at(4.4, -h * 0.35), at(L - 3.6, -h * 0.35)], () => 0.25, rgba('#fff6c8', 0.9), { n: 1 });
  const cone = poly([at(0.4, 0), at(4.2, -h), at(4.2, h)]);
  P.add(cone, lin(...at(1, 0), ...at(4.2, 0), [[0, '#e8c8a0'], [1, '#f6e2c4']]));
  P.add(poly([at(0, 0), at(1.4, -h * 0.35), at(1.4, h * 0.35)]), '#3a3440');
  const fer = poly([at(L - 3.4, -h - 0.1), at(L - 1.8, -h - 0.1), at(L - 1.8, h + 0.1), at(L - 3.4, h + 0.1)]);
  P.add(fer, lin(...at(0, -h), ...at(0, h), [[0, '#f4e0a0'], [1, '#a88a3a']]));
  P.add(poly(cr([at(L - 1.8, -h), at(L - 0.2, -h * 0.8), at(L + 0.2, 0), at(L - 0.2, h * 0.8), at(L - 1.8, h)], true, 2)), lin(...at(0, -h), ...at(0, h), [[0, '#ffb4c0'], [1, '#e0788e']]));
}
export const headBack = () => backPiece();
export const headFace = (name) => facePiece(name);
export const headHair = () => hairPiece();

// Her forked serpent's tongue, a quick disapproving flick (in the head's own units, over her face): `len` 0 in to 1
// all the way out, wagging on its own fast clock `ph`.
export function tongue(ctx, len, ph, dir = 0.35) {
  if (len <= 0.02) return;
  const L = 6.6 * len;
  const cx = Math.cos(dir);
  const cy = Math.sin(dir);
  const pts = [];
  for (let k = 0; k <= 8; k++) {
    const u = k / 8;
    const s = L * u;
    const wag = Math.sin(ph - u * 2.6) * 0.9 * u * len;
    pts.push([1.6 + s * cx - wag * cy, 22 + s * cy + wag * cx]);
  }
  const [ex, ey] = pts[8];
  const [px, py] = pts[7];
  const d = Math.atan2(ey - py, ex - px);
  const fork = (side) => {
    const a = d + side * (0.42 + 0.12 * Math.sin(ph * 0.7));
    const f = 2.4 * Math.min(1, len * 1.6);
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
  for (const [w, col] of [[1.9, SK.lipDk], [1.1, '#d8587a']]) {
    line(pts, w, col);
    line(fork(-1), w * 0.72, col);
    line(fork(1), w * 0.72, col);
  }
  ctx.restore();
}
