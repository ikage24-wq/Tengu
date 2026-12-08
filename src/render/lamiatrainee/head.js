// The Lamia Trainee's head (2026-12-08), the clan's face made young: a rounder face and softer chin, big round
// gold eyes with the family's slit, wide open and a little nervous, two short lashes, a blush that never quite goes;
// a teal jaw-length bob with straight-cut bangs, its ends flicking out, and a cowlick that won't stay down (it springs:
// the painter swings it); a white headband with pink dots knotted at her side, its two short ends perky; the clan's
// ribbed jade fin-ears. The player approved this face on the clan's concept sheet (round 2).
// Units: her face about 37 wide, its middle at 0, 0 (the painter scales it onto her head bone).
import { lerp, cr, poly, smooth, ell, ribbon, swell, rgba, mixHex, lin, rad, piece } from '../bossart/kit.js';

const OUT = '#2e5a5c';
const LW = 1.5;
const SK = { hi: '#fff6ef', base: '#fde3d2', sh1: '#f2c6b4', sh2: '#dca192', line: '#c08478', blush: '#f49aaa', lip: '#d0607e', lipDk: '#93344f', mouth: '#4e1a2c' };
const HR = { hi: '#c8f4ee', lt: '#6cc8c0', base: '#3a9a96', sh1: '#2a7a78', sh2: '#1e5c5a', deep: '#144240' };
const EY = { dk: '#7a3a0c', mid: '#c06e18', base: '#e9a63a', lt: '#ffe08a', glow: '#fff2c0', slit: '#2a1020' };
const LASH = '#2a2430';
export const JADE = ['#bdeed6', '#7fd2ae', '#4fae8c', '#2f8a6c', '#246a54'];
const TOWEL = ['#ffffff', '#f4f0ea', '#dcd6cc'];
const DOT = '#e0608a';

// ---------- her face's shape: the clan's oval made young, fuller cheeks, a small soft chin ----------
const HEAD_PTS = (() => {
  const upR = [[0, -24.4], [10.2, -22.8], [16.2, -17.4], [18.4, -9.4], [18.6, -1]];
  const lowR = [[18.8, 5.4], [18, 11], [16, 16], [12.6, 20.4], [8.2, 23.6], [3.4, 25.4]];
  return cr([...upR, ...lowR, [0, 26.2], ...lowR.map(([x, y]) => [-x, y]).reverse(), ...upR.slice(1).map(([x, y]) => [-x, y]).reverse()], true, 3);
})();
const HEAD = () => poly(HEAD_PTS);

// ---------- eyes ----------
const EYE_W = 11.2;
const EYE_H = 9.6;
const EYE_Y = 8.2;
const EYES = [[-9, -1], [9, 1]];
// Each face: the eyes (open: how far the lid has come down, `lift` of the outer corner, iris size `ik`, where
// both irises look; or closed: 'down' a heavy curve, 'smile', 'hurt' squeezed pointing in, 'dizzy'), the mouth,
// the brows ([near, far] lift), `knit`, `sad`, the blush.
const EXPR = {
  // eager to help: eyes wide open, a hopeful smile, brows up
  idle: { eye: { lid: 0.04, lift: 0, ik: 1.06, look: [0.04, 0] }, mouth: 'smile', brow: [1.1, 1.1], sad: 0.25, blush: 0.6 },
  lid2: { eye: { lid: 0.6, lift: 0, ik: 1.06, look: [0.04, 0.04] }, mouth: 'smile', brow: [1, 1], sad: 0.25, blush: 0.6 },
  blink: { closed: 'down', mouth: 'smile', brow: [1, 1], sad: 0.25, blush: 0.6 },
  // a worried glance aside, a wobbly mouth
  nervous: { eye: { lid: 0.02, lift: 0, ik: 0.9, look: [-0.16, 0.04] }, mouth: 'wave', brow: [1.6, 1.6], sad: 1.2, blush: 0.8 },
  // looking round for the Manager
  peek: { eye: { lid: 0.1, lift: 0, ik: 0.92, look: [-0.3, 0] }, mouth: 'pout', brow: [1.5, 1.2], sad: 0.8, blush: 0.6 },
  // everything's falling: eyes huge, the irises tiny
  panic: { eye: { lid: -0.1, wide: 1.16, ik: 0.7, slit: 0.45, look: [0, 0] }, mouth: 'yelp', brow: [2.1, 2.1], sad: 1, blush: 0.9 },
  shock: { eye: { lid: -0.08, wide: 1.14, ik: 0.74, slit: 0.5, look: [0, 0] }, mouth: 'o', brow: [2, 2], blush: 0.5 },
  // eyes down on her work, lips pushed out
  focus: { eye: { lid: 0.3, lift: 0, ik: 1, look: [0.1, 0.34] }, mouth: 'pout', brow: [0.6, 0.7], knit: 0.8, blush: 0.6 },
  // counting towels: eyes up, mouthing the numbers
  count: { eye: { lid: 0.06, lift: 0, ik: 1, look: [-0.1, -0.3] }, mouth: 'o', brow: [1.4, 1.2], blush: 0.6 },
  // lost count
  lost: { eye: { lid: 0.12, lift: 0, ik: 0.86, look: [0.05, -0.1] }, mouth: 'wave', brow: [1.8, 1.4], sad: 1.4, knit: 0.4, blush: 0.7 },
  // she did it!
  proud: { closed: 'smile', mouth: 'grin', brow: [1.3, 1.3], blush: 1.1 },
  happy: { closed: 'smile', mouth: 'smile', brow: [1.2, 1.2], sad: 0.3, blush: 0.9 },
  // her brave face for a fight: brows down, teeth set, eyes narrowed (as narrow as hers go)
  determined: { eye: { lid: 0.22, lift: 0.1, ik: 0.95, slit: 0.75, look: [0.16, 0] }, mouth: 'grit', brow: [-0.6, -0.6], knit: 1.4, blush: 0.7 },
  // eyes screwed shut, mouth open: oops
  oops: { closed: 'hurt', mouth: 'yelp', brow: [1.9, 1.9], knit: 0.5, sad: 0.6, blush: 1 },
  // a sheepish little laugh
  sheepish: { closed: 'smile', mouth: 'wave', brow: [1.5, 1.5], sad: 1.1, blush: 1.2 },
  // her practised welcome bow
  bow: { closed: 'down', mouth: 'smile', brow: [1, 1], blush: 0.8 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: [0.6, 0.6], knit: 0.4, sad: 1.4, blush: 0.4 },
  beaten: { closed: 'dizzy', mouth: 'wave', brow: [0.8, 0.8], sad: 1, blush: 0.4 },
};
export const FACES = Object.keys(EXPR);

function geom(x, y, w, h0, o, sp) {
  const h = h0 * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const lift = sp.lift ?? 0;
  const inner = [x - o * w * 0.5, y + h * 0.1];
  const outer = [x + o * w * 0.55, y - h * (0.14 + lift)];
  const top = [inner, [x - o * w * 0.26, y - h * 0.42 + L * 0.75], [x + o * w * 0.1, y - h * 0.54 + L], [x + o * w * 0.4, y - h * 0.42 + L * 0.85], outer];
  const bot = [outer, [x + o * w * 0.3, y + h * 0.24], [x - o * w * 0.02, y + h * 0.42], [x - o * w * 0.32, y + h * 0.34], inner];
  return { inner, outer, top, bot, h };
}
const frame = (line, i, o) => {
  const a = line[Math.max(0, i - 1)];
  const b = line[Math.min(line.length - 1, i + 1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { t, n: [o * t[1], -o * t[0]] };
};
// her liner: thin at the inner corner, thickening, then running straight out past the outer corner to a fine
// tip, three long lashes fanning off its end
function liner(P, lid, outer, o) {
  const N = lid.length;
  const thick = (u) => 0.3 + 1.7 * u ** 1.4;
  const topPts = [];
  for (let i = N - 1; i >= 0; i--) {
    const { n } = frame(lid, i, o);
    const u = i / (N - 1);
    topPts.push([lid[i][0] + n[0] * thick(u), lid[i][1] + n[1] * thick(u)]);
  }
  const { t } = frame(lid, N - 1, o);
  const d0 = [t[0] * 0.9 + o * 0.25, t[1] * 0.9 - 0.25];
  const l = Math.hypot(...d0);
  const d = [d0[0] / l, d0[1] / l];
  const tip = [outer[0] + d[0] * 1.6, outer[1] + d[1] * 1.6];
  const wing = [[outer[0] + d[0] * 1.2, outer[1] + d[1] * 1.2 + 0.35], tip, [outer[0] + d[0] * 1.1 - o * 0.4, outer[1] + d[1] * 1.1 - 1.3]];
  P.add(poly(cr([...lid, ...wing, ...topPts], true, 2)), LASH, false);
  const base = (u) => {
    const i = Math.round(u * (N - 1));
    const { n } = frame(lid, i, o);
    return [lid[i][0] + n[0] * thick(u) * 0.8, lid[i][1] + n[1] * thick(u) * 0.8, n];
  };
  for (const [u, len, bend] of [[0.86, 1.8, 0.6], [1, 2.2, 0.8]]) {
    const [bx, by, n] = base(u);
    const ln = [[bx, by], [bx + n[0] * len * 0.6 + o * bend * 0.7, by + n[1] * len * 0.6 - 0.2], [bx + n[0] * len + o * bend * 1.6, by + n[1] * len + 0.5]];
    P.detail(poly(ribbon(ln, (q) => 0.6 * (1 - q) + 0.06, { n: 4 })), LASH);
  }
}
function openEye(P, clip, x, y, o, sp) {
  const w = EYE_W;
  const { inner, outer, top, bot, h } = geom(x, y, w, EYE_H, o, sp);
  const topC = cr(top, false, 8);
  const botC = cr(bot, false, 8);
  const N = topC.length;
  // the lid: a jade wash deepening toward the outer corner, a crease well above the lash
  const wash = [];
  for (let i = 1; i < N; i++) {
    const { n } = frame(topC, i, o);
    const u = i / (N - 1);
    wash.push([topC[i][0] + n[0] * (1.5 + 1.4 * u), topC[i][1] + n[1] * (1.5 + 1.4 * u)]);
  }
  P.detail(poly(ribbon(wash, (u) => 1.3 + 2.6 * u, { n: 2 })), lin(inner[0], inner[1], outer[0], outer[1], [[0, rgba('#f49aaa', 0.04)], [0.6, rgba('#f49aaa', 0.2)], [1, rgba('#e07a90', 0.3)]]), { clip, blur: 1 });
  const crease = [];
  for (let i = Math.round(N * 0.22); i < N; i++) {
    const { n } = frame(topC, i, o);
    const u = i / (N - 1);
    crease.push([topC[i][0] + n[0] * (3.2 + 0.5 * u), topC[i][1] + n[1] * (3.2 + 0.5 * u)]);
  }
  P.band(clip, crease, swell(0.45, 0.05), rgba('#c07a86', 0.35), { blur: 0.1, n: 2 });
  const white = poly([...topC, ...botC.slice(1, -1)]);
  P.detail(white, lin(x, y - h * 0.5, x, y + h * 0.4, [[0, '#ecdcd8'], [0.5, '#fffaf6'], [1, '#ffffff']]));
  P.detail(ell(inner[0] + o * 0.8, inner[1] - 0.1, 1.1, 0.9), rgba('#eaa4b4', 0.7), { clip: white, blur: 0.2 });
  // the iris: gold, a dark rim, fibres of light, a snake's slit (both irises look the same way)
  const look = sp.look ?? [0, 0];
  const ix = x + o * w * 0.02 + look[0] * w;
  const iy = y + h * 0.04 + look[1] * h;
  const ik = sp.ik ?? 1;
  const irx = w * 0.33 * ik;
  const iry = EYE_H * 0.56 * ik;
  const iris = ell(ix, iy, irx, iry);
  P.detail(iris, lin(ix, iy - iry, ix, iy + iry, [[0, EY.dk], [0.3, EY.mid], [0.7, EY.base], [1, EY.lt]]), { clip: white });
  for (let k = 0; k < 12; k++) {
    const q = Math.PI * 0.08 + (k / 11) * Math.PI * 0.84;
    P.detail(poly(ribbon([[ix + Math.cos(q) * irx * 0.3, iy + Math.sin(q) * iry * 0.3], [ix + Math.cos(q) * irx * 0.88, iy + Math.sin(q) * iry * 0.88]], (u) => 0.26 * (1 - u) + 0.06, { n: 2 })), rgba(EY.glow, 0.32), { clip: [white, iris] });
  }
  P.items.push({ path: iris, line: false, strokeOnly: rgba(EY.dk, 0.9), slw: 0.55, clip: white });
  const sl = sp.slit ?? 1;
  P.detail(poly(cr([[ix, iy - iry * 0.8], [ix + irx * 0.17 * sl, iy], [ix, iy + iry * 0.8], [ix - irx * 0.17 * sl, iy]], true, 4)), EY.slit, { clip: white });
  // the heavy lid's shadow over the eye
  P.detail(poly(ribbon(top, (u) => h * 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)) + 0.4, { n: 8, caps: false })), rgba('#7a5060', 0.2), { clip: white });
  P.detail(ell(ix - irx * 0.36, iy - iry * 0.3, irx * 0.22, iry * 0.17, -0.4), '#ffffff', { clip: white });
  P.detail(ell(ix + irx * 0.4, iy + iry * 0.42, 0.55, 0.55), 'rgba(255,255,255,0.9)', { clip: white });
  P.detail(ell(ix + irx * 0.1, iy - iry * 0.55, 0.35, 0.35), 'rgba(255,255,255,0.75)', { clip: white });
  const lowOut = botC.slice(0, Math.round(botC.length * 0.55)).map(([px, py]) => [px, py + 0.25]);
  P.band(clip, lowOut, (u) => 0.6 * (1 - u) + 0.06, rgba('#c07a86', 0.55), { n: 1, blur: 0.12 });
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
    // squeezed shut, each pointing in toward the nose ("> <")
    P.band(clip, [[x + o * w * 0.5, y - 2.4], [x - o * w * 0.02, y - 0.6], [x - o * w * 0.42, y + 0.3]], (u) => 1.4 - u * 0.75, LASH, { n: 4 });
    P.band(clip, [[x - o * w * 0.42, y + 0.3], [x - o * w * 0.02, y + 1.3], [x + o * w * 0.5, y + 2.9]], (u) => 0.6 + u * 0.75, LASH, { n: 4 });
    return;
  }
  // 'smile' a soft ∩, 'down' a heavy ∪: both keep her straight liner and the lashes off its end
  const up = kind === 'smile' ? -1 : 1;
  const line = [[x - o * w * 0.5, y + 0.6], [x - o * w * 0.05, y + 0.6 + up * 1.7], [x + o * w * 0.36, y + 0.2 + up * 1.1], [x + o * w * 0.56, y - 0.6]];
  P.band(clip, line, (u) => 0.4 + 1.45 * u ** 1.2, LASH, { n: 6 });
  const e = line[3];
  P.band(clip, [e, [e[0] + o * 1.4, e[1] - 0.5], [e[0] + o * 2.8, e[1] - 1]], (u) => 1.45 - u * 1.1, LASH, { n: 3 });
  for (const [k, len] of [[0.86, 1.6], [1, 2]]) {
    const b = [lerp(line[2][0], e[0], k), lerp(line[2][1], e[1], k) + 0.4];
    P.detail(poly(ribbon([b, [b[0] + o * 0.6, b[1] + len * 0.6], [b[0] + o * 1.5, b[1] + len]], (q) => 0.5 * (1 - q) + 0.06, { n: 3 })), LASH);
  }
  P.band(clip, line.map(([px, py]) => [px, py - 2.6]).slice(1), swell(0.4, 0.05), rgba('#a0607e', 0.5), { blur: 0.1, n: 4 });
}
function brows(P, clip, ex) {
  const [ln, lf] = ex.brow ?? [0, 0];
  const knit = ex.knit ?? 0;
  const sad = ex.sad ?? 0;
  EYES.forEach(([ex0, o], i) => {
    const lift = i === 0 ? ln : lf;
    const y = -3 - lift;
    const inY = y + 1.2 + knit * 0.9 - sad * 1.4;
    const pts = [[ex0 - o * 4.6, inY], [ex0 + o * 1.6, y - 1.6 + sad * 0.3], [ex0 + o * 6.4, y + 0.8 + sad * 0.8]];
    P.band(clip, pts, (u) => (u < 0.15 ? lerp(0.75, 1, u / 0.15) : lerp(1, 0.16, ((u - 0.15) / 0.85) ** 0.9)), HR.deep, { n: 6 });
  });
}
function nose(P, clip) {
  P.band(clip, [[-0.6, 8], [-1.1, 11.4], [-1.2, 13.8], [-0.3, 15]], swell(0.85, 0.1), rgba(SK.sh2, 0.45), { blur: 0.5, n: 4 });
  P.detail(ell(0.7, 13.9, 0.8, 0.55), rgba('#ffffff', 0.7), { clip, blur: 0.2 });
  P.band(clip, [[-1.2, 15.2], [0, 15.6], [1.1, 15.3]], swell(0.3, 0.05), rgba(SK.line, 0.6), { n: 3 });
}
// her lips: rose, a soft bow, a full lower lip with a shine; `lift` raises the near corner (a smirk)
function lips(P, clip, my, w, lift = 0, part = 0) {
  const up = smooth([[-w, my + 0.1], [-w * 0.5, my - 1], [-0.4, my - 0.8], [0, my - 0.45], [0.4, my - 0.8], [w * 0.5, my - 1.1 - lift * 0.4], [w + 0.2, my - lift], [0, my + 0.4 + part * 0.2]], 3);
  P.detail(up, lin(0, my - 1.2, 0, my + 0.4, [[0, SK.lipDk], [1, mixHex(SK.lipDk, SK.lip, 0.45)]]), { clip });
  const lo = smooth([[-w * 0.82, my + 0.3 + part], [0, my + 0.4 + part], [w * 0.82, my + 0.3 - lift * 0.6 + part], [w * 0.42, my + 2 + part], [0, my + 2.5 + part], [-w * 0.42, my + 2 + part]], 3);
  P.detail(lo, lin(0, my + 0.4, 0, my + 2.5 + part, [[0, SK.lip], [1, mixHex(SK.lip, SK.lipDk, 0.45)]]), { clip });
  P.detail(ell(-0.7, my + 1.4 + part, 0.95, 0.36), rgba('#fff0f2', 0.8), { clip, blur: 0.12 });
  P.band(clip, [[-w, my + 0.1], [0, my + 0.35 + part * 0.5], [w + 0.2, my - lift]], swell(0.3, 0.07), SK.mouth, { n: 4 });
  if (lift > 0) P.band(clip, [[w + 0.2, my - lift], [w + 1, my - lift - 0.5]], () => 0.24, rgba(SK.line, 0.7), { n: 2 });
}
function openMouth(P, clip, pts, { tongue = false, fangs = false } = {}) {
  const p = smooth(pts, 4);
  P.detail(p, SK.mouth, { clip });
  if (tongue) P.detail(ell(0, pts[4][1] - 1.1, 2.2, 1.2), '#e2788e', { clip: [clip, p] });
  if (fangs) for (const s of [-1, 1]) P.detail(poly(cr([[s * 1.9 - 0.6, pts[0][1] + 0.1], [s * 1.9, pts[0][1] + 1.9], [s * 1.9 + 0.6, pts[0][1] + 0.1]], true, 2)), '#ffffff', { clip: [clip, p] });
  P.band(clip, pts.slice(0, 3), swell(0.3, 0.07), SK.lipDk, { n: 3 });
  P.detail(poly(ribbon(pts.slice(2, 6), swell(0.9, 0.2), { n: 4 })), rgba(SK.lip, 0.9), { clip });
}
function mouth(P, clip, kind) {
  const my = 20.4;
  if (kind === 'smirk') return lips(P, clip, my, 3.4, 0.9);
  if (kind === 'pout') return lips(P, clip, my + 0.4, 2.6, -0.4, 0.3);
  if (kind === 'smile') {
    openMouth(P, clip, [[-3.6, my - 0.6], [0, my - 0.2], [3.6, my - 0.6], [2.4, my + 2.4], [0, my + 3], [-2.4, my + 2.4]], { tongue: true });
    P.detail(poly(cr([[1.6, my - 0.3], [2.1, my + 1.3], [2.6, my - 0.3]], true, 2)), '#ffffff', { clip });
    return;
  }
  if (kind === 'grin') {
    // a wide closed-teeth grin, one fang showing
    openMouth(P, clip, [[-4, my - 0.6], [0, my - 0.4], [4.2, my - 1.2], [2.8, my + 1.6], [0, my + 2], [-2.8, my + 1.5]]);
    P.band(clip, [[-3.2, my + 0.1], [0, my + 0.3], [3.4, my - 0.5]], () => 1, '#ffffff', { n: 3 });
    P.detail(poly(cr([[1.6, my], [2.2, my + 1.8], [2.8, my - 0.1]], true, 2)), '#ffffff', { clip });
    return;
  }
  if (kind === 'yawn') {
    openMouth(P, clip, [[-2.6, my - 1.4], [0, my - 1.8], [2.6, my - 1.4], [2.8, my + 3], [0, my + 5.2], [-2.8, my + 3]], { tongue: true, fangs: true });
    return;
  }
  if (kind === 'o') {
    const p = ell(0, my + 0.8, 1.7, 2);
    P.detail(p, SK.mouth, { clip });
    P.detail(ell(0, my + 2, 1.1, 0.7), '#e2788e', { clip: [clip, p] });
    P.items.push({ path: p, line: false, strokeOnly: SK.lipDk, slw: 0.5, clip });
    return;
  }
  if (kind === 'hiss') {
    openMouth(P, clip, [[-3.8, my - 0.8], [0, my - 1.2], [3.8, my - 0.8], [2.6, my + 2.8], [0, my + 3.4], [-2.6, my + 2.8]], { fangs: true });
    P.band(clip, [[0, my + 1.6], [0, my + 4.6]], () => 0.5, '#e2788e', { n: 2 });
    for (const s of [-1, 1]) P.band(clip, [[0, my + 4.6], [s * 0.9, my + 5.6]], () => 0.45, '#e2788e', { n: 2 });
    return;
  }
  if (kind === 'grit') {
    openMouth(P, clip, [[-3.2, my], [0, my - 0.8], [3.2, my], [2, my + 1.6], [0, my + 1.9], [-2, my + 1.6]]);
    P.band(clip, [[-2.6, my + 0.4], [2.6, my + 0.4]], () => 0.75, '#ffffff', { n: 2 });
    return;
  }
  if (kind === 'blow') {
    // (pursed into a little ring, pushed out toward the near side)
    const p = ell(1.6, my + 0.7, 1.5, 1.35);
    P.detail(ell(1.6, my + 0.7, 2.3, 2.1), lin(0, my - 1.4, 0, my + 2.8, [[0, SK.lip], [1, SK.lipDk]]), { clip });
    P.detail(p, SK.mouth, { clip });
    P.detail(ell(0.9, my - 0.3, 0.8, 0.35), rgba('#fff0f2', 0.75), { clip, blur: 0.12 });
    return;
  }
  if (kind === 'yelp') {
    openMouth(P, clip, [[-3.2, my - 0.4], [0, my - 1], [3.2, my - 0.4], [2.2, my + 3.4], [0, my + 4], [-2.2, my + 3.4]], { tongue: true });
    return;
  }
  if (kind === 'wave') P.band(clip, [[-3.2, my + 0.6], [-1.4, my - 0.2], [0.2, my + 0.8], [1.8, my - 0.1], [3.2, my + 0.6]], () => 0.48, SK.lipDk, { n: 6 });
}
function facePiece(name) {
  const ex = EXPR[name] ?? EXPR.idle;
  return piece(`lamT:face:${name}`, [-25, -27, 25, 31], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -24, 0, 27, [[0, SK.hi], [0.55, SK.base], [1, mixHex(SK.base, SK.sh1, 0.45)]]), true, { stroke: rgba(SK.line, 0.4), slw: 0.5 });
    P.glow(head, 5, -6, 22, SK.hi, 0.6);
    for (const sd of [-1, 1]) {
      P.detail(ell(sd * 11.6, 10.6, 4, 2.1, sd * -0.3), rgba('#ffffff', sd > 0 ? 0.42 : 0.26), { clip: head, blur: 0.9 });
      P.band(head, [[sd * 16.8, 8], [sd * 14.8, 13.6], [sd * 11, 18.6], [sd * 7, 22.4]], swell(1.9, 0.2), rgba(SK.sh1, sd < 0 ? 0.55 : 0.35), { blur: 1.1 });
      P.band(head, [[sd * 16, -6], [sd * 16.8, 2], [sd * 16.8, 8]], swell(2.4, 0.2), rgba(SK.sh1, 0.45), { blur: 1 });
    }
    P.band(head, [[-8.6, 22.6], [0, 26.8], [8.6, 22.6]], swell(1.7, 0.3), rgba(SK.sh1, 0.5), { blur: 0.8 });
    P.detail(ell(0.5, 24.6, 2.2, 0.9), rgba('#ffffff', 0.4), { clip: head, blur: 0.5 });
    // the hairline's soft shadow on her brow
    P.detail(poly(HAIRLINE.map(([x, y]) => [x + 0.3, y + 1.5]).concat([[22, -40], [-22, -40]])), rgba(SK.sh2, 0.4), { clip: head, blur: 0.9 });
    // (puffed cheeks: rounder, lit on top)
    if (ex.puff) for (const sd of [-1, 1]) {
      P.band(head, [[sd * 15.6, 10], [sd * 16.8, 14.6], [sd * 14, 19]], swell(0.6, 0.2), rgba(SK.sh1, 0.6), { blur: 0.5 });
      P.detail(ell(sd * 12.4, 11.2, 2, 1, sd * -0.3), rgba('#ffffff', 0.55), { clip: head, blur: 0.4 });
    }
    for (const sd of [-1, 1]) P.detail(ell(sd * 11.2, 12.2, 4.4, 1.7, sd * -0.25), ex.chill ? rgba('#9cc4ee', 0.5) : rgba(SK.blush, Math.min(1, ex.blush * 0.75)), { clip: head, blur: 1.1 });
    EYES.forEach(([x, o]) => {
      if (ex.closed) closedEye(P, head, x, EYE_Y, o, ex.closed);
      else openEye(P, head, x, EYE_Y, o, ex.eye);
      // two tiny jade scales at the outer corner, her serpent side showing
      for (const [dx, dy, r] of [[7.6, 2.6, 1], [8.4, 4.6, 0.8]]) {
        const sx = x + o * dx;
        const sy = EYE_Y + dy;
        P.detail(ell(sx, sy, r * 1.1, r, o * 0.5), lin(sx, sy - r, sx, sy + r, [[0, JADE[1]], [1, JADE[3]]]), { clip: head });
        P.detail(ell(sx - o * r * 0.3, sy - r * 0.35, r * 0.4, r * 0.25), rgba('#ffffff', 0.7), { clip: head });
      }
    });
    brows(P, head, ex);
    nose(P, head);
    mouth(P, head, ex.mouth);
    // (cold: a little shiver line by each cheek)
    if (ex.chill) for (const sd of [-1, 1]) P.band(head, [[sd * 17.4, 14], [sd * 16.2, 15.4], [sd * 17.4, 16.8], [sd * 16.2, 18.2]], () => 0.4, rgba('#7aa8d8', 0.8), { n: 2 });
  }, { out: OUT, lw: LW });
}

// ---------- hair: a teal bob to the jaw, straight-cut bangs in soft clumps ----------
// (where her bangs end on her brow: the face casts its hair shadow under this line)
const HAIRLINE = [[-18.8, 2], [-17.6, -2], [-16, -4], [-13.4, -7.4], [-10, -3.2], [-6.4, -7.6], [-2.6, -2.6], [1.6, -7.4], [5.6, -3], [9.4, -7.6], [12.6, -3.4], [15.6, -6.4], [17.6, -2], [18.8, 2]];
// (strand lines and a shine band, clipped to a hair shape)
const strands = (P, clip, lines, w = 0.55) => {
  for (const l of lines) P.band(clip, cr(l, false, 3), swell(w, 0.05), rgba(HR.sh2, 0.55), { blur: 0.15, n: 4 });
};
const shine = (P, clip, l, w = 1.4, a = 0.6) => P.band(clip, cr(l, false, 3), swell(w, 0.1), rgba(HR.hi, a), { blur: 0.35, n: 4 });
// the back of the bob, behind her head and neck
function backPiece() {
  return piece('lamT:back', [-28, -40, 28, 28], (P) => {
    const back = smooth([[-24, 4], [-25.4, -12], [-21, -26], [-12, -33], [0, -35], [12, -33], [21, -26], [25.4, -12], [24, 4], [24.6, 18], [21, 24], [-21, 24], [-24.6, 18]], 4);
    P.add(back, lin(0, -35, 0, 24, [[0, HR.sh1], [1, HR.deep]]));
    for (const sx of [-1, 1]) P.band(back, cr([[sx * 14, 2], [sx * 16, 14], [sx * 15, 22]], false, 3), swell(0.8, 0.05), rgba(HR.deep, 0.6), { blur: 0.3 });
  }, { out: OUT, lw: LW });
}
// the bob over her head: the crown, the sides down to the jaw, the bangs cut straight across in soft clumps
function hairPiece() {
  return piece('lamT:hair', [-28, -38, 28, 28], (P) => {
    const cap = poly(cr([[-21.6, 22], [-24.6, 10], [-25, -8], [-21.6, -24], [-12, -32.6], [0, -34.6], [12, -32.6], [21.6, -24], [25, -8], [24.6, 10], [21.6, 22], [18.9, 23], [16.2, 11], [17.4, -2], [15.6, -6.4],
      [12.6, -3.4], [9.4, -7.6], [5.6, -3], [1.6, -7.4], [-2.6, -2.6], [-6.4, -7.6], [-10, -3.2], [-13.4, -7.4], [-16, -4], [-17.4, -2], [-16.2, 11], [-18.9, 23]], true, 3));
    P.add(cap, lin(0, -34, 0, 24, [[0, HR.lt], [0.45, HR.base], [1, HR.sh1]]));
    strands(P, cap, [[[-2.6, -3], [-3.6, -16], [-6, -28]], [[5.6, -3.4], [6.4, -16], [9, -28]], [[-10, -3.6], [-12, -16], [-15, -26]], [[12.6, -4], [14.6, -16], [17, -25]], [[-20, 20], [-22, 4], [-22, -10]], [[20, 20], [22, 4], [22, -10]]]);
    shine(P, cap, [[-14, -24], [-6, -28.4], [4, -28.6], [13, -25]], 1.6);
    P.band(cap, [[-19.6, 20], [-20.6, 10], [-20.4, 0]], swell(0.9, 0.1), rgba(HR.hi, 0.4), { blur: 0.3 });
    // (the bangs' tips a shade darker where they lie on her brow)
    P.band(cap, [[-16, -4.4], [-8, -4.4], [0, -4.4], [8, -4.4], [15.4, -4.8]], swell(1.2, 0.1), rgba(HR.sh1, 0.45), { blur: 0.5 });
  }, { out: OUT, lw: LW });
}
// the bob's ends at each side, flicking out past her jaw: drawn on their own so the painter can swing them a beat
// behind her head (`sway`, radians, about the root; the hair is drawn over the root, so they grow out from under it)
export const LOCK_ROOT = { '-1': [-21, 12], 1: [21, 12] };
export function lockPiece(s) {
  return piece(`lamT:lock:${s}`, [s > 0 ? 14 : -32, 4, s > 0 ? 32 : -14, 32], (P) => {
    const lk = smooth([[s * 17.4, 10], [s * 24.4, 8], [s * 24.8, 18], [s * 27.6, 25.4], [s * 24.6, 25.6], [s * 21.6, 23.4], [s * 18.4, 24.6], [s * 17.6, 18]], 3);
    P.add(lk, lin(0, 8, 0, 26, [[0, HR.base], [1, HR.sh1]]));
    P.band(lk, cr([[s * 22, 12], [s * 23, 19], [s * 25.6, 24]], false, 3), swell(0.8, 0.1), rgba(HR.hi, 0.5), { blur: 0.3 });
    P.band(lk, cr([[s * 19.6, 14], [s * 20, 22]], false, 3), swell(0.5, 0.05), rgba(HR.sh2, 0.6), { blur: 0.15 });
  }, { out: OUT, lw: LW });
}
// the cowlick: a tuft up from her crown that will not stay down (the painter springs it about COW_ROOT, and her
// acts can flatten it, a.lamCow)
export const COW_ROOT = [-1, -33.4];
export function cowlickPiece() {
  return piece('lamT:cowlick', [-10, -48, 6, -30], (P) => {
    const ah = poly(ribbon(cr([[-1.6, -31.6], [0.2, -36.6], [1.4, -39.6], [-1.6, -43.6], [-5.6, -42.4]], false, 4), (u) => 2.2 * (1 - u) + 0.3, { n: 2 }));
    P.add(ah, lin(0, -32, -4, -44, [[0, HR.base], [1, HR.lt]]));
    P.band(ah, [[0.4, -36], [0.6, -39.4], [-1.8, -42.6]], swell(0.5, 0.05), rgba(HR.hi, 0.7), { blur: 0.2 });
  }, { out: OUT, lw: LW });
}
// jade fin-ears, ribbed, behind the cheek (they flick: the painter turns them about their root)
export const FIN_ROOT = { '-1': [-17.6, 2], 1: [17.6, 2] };
export function finPiece(s) {
  return piece(`lamT:fin:${s}`, [s > 0 ? 14 : -34, -14, s > 0 ? 34 : -14, 16], (P) => {
    const fin = smooth([[s * 16.6, 2], [s * 23.4, -7.4], [s * 27.8, -4.4], [s * 27.2, 2], [s * 24.2, 7.4], [s * 18, 8.6]], 4);
    P.add(fin, lin(s * 16, 0, s * 32, -6, [[0, JADE[3]], [0.5, JADE[2]], [1, JADE[1]]]));
    for (const k of [0, 1, 2]) {
      const a = [s * 18.6, 4.6 - k * 2.2];
      const b = [s * (23.8 + k * 1.2), -6 + k * 4.6];
      P.band(fin, [a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) - 0.6], b], swell(0.95, 0.2), rgba(JADE[0], 0.85), { blur: 0.2, n: 3 });
    }
    P.band(fin, [[s * 19.6, 8.2], [s * 24, 7.4], [s * 26.8, 2.4]], swell(0.85, 0.1), rgba(JADE[4], 0.5), { blur: 0.3 });
  }, { out: '#246a54', lw: LW });
}
// her headband across the crown, white with pink dots, a little puffy, knotted at her side (the knot here, the two
// short ends drawn apart, `bandEnds`, so they can bob)
export function bandPiece() {
  return piece('lamT:band', [-28, -40, 26, -8], (P) => {
    const lo = cr([[-22.6, -12], [-17, -24.4], [-6, -31.4], [6, -31.6], [17, -25], [22.8, -12.4]], false, 6);
    const hi = cr([[23, -17.6], [17.6, -30], [6, -36.4], [-6, -36.2], [-17.6, -29.6], [-22.8, -17.4]], false, 6);
    const band = poly([...lo, ...hi]);
    P.add(band, lin(0, -36, 0, -12, [[0, TOWEL[0]], [1, TOWEL[2]]]));
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const a = lo[Math.round(u * (lo.length - 1))];
      const b = hi[Math.round((1 - u) * (hi.length - 1))];
      const r = 0.8 + (i % 2) * 0.25;
      P.detail(ell(lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5), r, r), DOT, { clip: band });
    }
    P.band(band, lo.map(([x, y]) => [x, y - 0.8]), swell(0.85, 0.1), rgba('#c8b8b8', 0.6), { blur: 0.3 });
    P.add(ell(-23.4, -15, 3, 2.8), rad(-24, -16, 3.2, [[0, TOWEL[0]], [1, TOWEL[2]]]));
    P.detail(ell(-23.6, -15.6, 0.7, 0.7), DOT);
  }, { out: '#a08a92', lw: LW });
}
export const KNOT = [-23.4, -15];
export function bandEnd(k) {
  // the two short ends, sticking up and out from the knot like little ears
  return piece(`lamT:bandEnd:${k}`, [-34, -30, -18, -6], (P) => {
    const e = k === 0 ? smooth([[-23.6, -17], [-27.4, -25.4], [-30.6, -24.4], [-26.4, -15.4]], 3) : smooth([[-25, -14], [-31.4, -17.6], [-32.4, -13.4], [-26.4, -12]], 3);
    P.add(e, lin(-24, -16, -31, -22, [[0, TOWEL[1]], [1, TOWEL[0]]]));
    const d = k === 0 ? [-28.4, -22.4] : [-30, -14.8];
    P.detail(ell(d[0], d[1], 0.8, 0.8), DOT, { clip: e });
  }, { out: '#a08a92', lw: LW });
}
export const headBack = () => backPiece();
export const headFace = (name) => facePiece(name);
export const headHair = () => hairPiece();

// Her forked serpent's tongue flicking out between her lips, in the head's own units (drawn on the head's frame over
// her face): `len` 0 in to 1 all the way out, wagging on its own fast clock `ph`; the forks round-tipped.
export function tongue(ctx, len, ph, dir = 0.35) {
  if (len <= 0.02) return;
  // (`dir`: its way out, in radians from straight ahead (her facing side) down: a flick tastes ahead, a scalded one
  // hangs down)
  const L = 7.2 * len;
  const cx = Math.cos(dir);
  const cy = Math.sin(dir);
  const pts = [];
  for (let k = 0; k <= 8; k++) {
    const u = k / 8;
    const s = L * u;
    const wag = Math.sin(ph - u * 2.6) * 1.1 * u * len;
    pts.push([1.6 + s * cx - wag * cy, 21 + s * cy + wag * cx]);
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
  for (const [w, col] of [[2.1, SK.lipDk], [1.25, '#e0607e']]) {
    line(pts, w, col);
    line(fork(-1), w * 0.72, col);
    line(fork(1), w * 0.72, col);
  }
  line(pts.slice(1, 6).map(([x, y]) => [x - 0.25, y - 0.15]), 0.4, rgba('#ffd6e0', 0.8));
  ctx.restore();
}
