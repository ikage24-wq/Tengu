// The Lamia Staff's head (2026-12-08), painted with the bosses' kit the grown-up way (the Velvet way: a high
// hairline with no bangs, a fine nose, real lips, deep-set eyes under a heavy lid), her own face: long gold
// almond eyes with a snake's slit under lazy, half-closed lids washed in jade, a liner running straight out to
// a thin tip with three long lashes off its end, two tiny jade scales at each outer corner; plum hair parted in
// the middle and swept up into a bun under a white bathhouse headband with indigo dots, knotted at the back,
// two long locks framing her face; ribbed jade fin-ears. The player approved this face on her concept sheet.
// Units: her face about 37 wide, its middle at 0, 0 (the painter scales it onto her head bone).
//
//   headPieces(face) -> the pieces of her head, back to front: [piece, layer] where layer 'back' sits behind her
//   neck and 'front' over it. Faces: FACES.
import { lerp, cr, poly, smooth, ell, ribbon, swell, rgba, mixHex, lin, rad, piece } from '../bossart/kit.js';

const OUT = '#6a3858';
const LW = 1.5;
const SK = { hi: '#fff6ef', base: '#fde3d2', sh1: '#f2c6b4', sh2: '#dca192', line: '#c08478', blush: '#f49aaa', lip: '#d0607e', lipDk: '#93344f', mouth: '#4e1a2c' };
const HR = { hi: '#f2c2dc', lt: '#c47aa2', base: '#9c4c7a', sh1: '#7c3660', sh2: '#5e264a', deep: '#4a1c3a' };
const EY = { dk: '#7a3a0c', mid: '#c06e18', base: '#e9a63a', lt: '#ffe08a', glow: '#fff2c0', slit: '#2a1020' };
const LASH = '#3a1430';
export const JADE = ['#bdeed6', '#7fd2ae', '#4fae8c', '#2f8a6c', '#246a54'];
const TOWEL = ['#ffffff', '#f4f0ea', '#dcd6cc'];
const DOT = '#4c6fb8';

// ---------- her face's shape: a long oval, high cheekbones, the jaw narrowing to a neat pointed chin ----------
const HEAD_PTS = (() => {
  const upR = [[0, -24.4], [10.2, -22.8], [16.2, -17.4], [18.4, -9.4], [18.6, -1]];
  const lowR = [[18.2, 5.4], [17, 10.8], [14.6, 15.8], [11, 20.2], [6.8, 23.8], [3, 26.2]];
  return cr([...upR, ...lowR, [0, 27.4], ...lowR.map(([x, y]) => [-x, y]).reverse(), ...upR.slice(1).map(([x, y]) => [-x, y]).reverse()], true, 3);
})();
const HEAD = () => poly(HEAD_PTS);

// ---------- eyes ----------
const EYE_W = 11.8;
const EYE_H = 7.8;
const EYE_Y = 7.4;
const EYES = [[-9, -1], [9, 1]];
// Each face: the eyes (open: how far the lid has come down, `lift` of the outer corner, iris size `ik`, where
// both irises look; or closed: 'down' a heavy curve, 'smile', 'hurt' squeezed pointing in, 'dizzy'), the mouth,
// the brows ([near, far] lift), `knit`, `sad`, the blush.
const EXPR = {
  // lounging, smug: lids half down, looking at you sideways
  idle: { eye: { lid: 0.44, lift: 0.04, ik: 0.95, look: [0.1, 0.02] }, mouth: 'smirk', brow: [0.8, 0.2], blush: 0.4 },
  // (the lids on their way down for a blink, or a slow lazy look)
  lid2: { eye: { lid: 0.78, lift: 0.02, ik: 0.95, look: [0.08, 0.06] }, mouth: 'smirk', brow: [0.6, 0.1], blush: 0.4 },
  blink: { closed: 'down', mouth: 'smirk', brow: [0.6, 0.1], blush: 0.4 },
  // a sly look over at you, one brow up
  sly: { eye: { lid: 0.36, lift: 0.08, ik: 0.92, look: [0.2, 0] }, mouth: 'smirk', brow: [1.6, -0.2], blush: 0.5 },
  happy: { closed: 'smile', mouth: 'smile', brow: [1, 1], sad: 0.35, blush: 0.75 },
  // eyes shut in bliss (a hot bath, a sip of fruit milk)
  bliss: { closed: 'smile', mouth: 'smirk', brow: [1.1, 1.1], sad: 0.5, blush: 1.15 },
  // a big lazy yawn
  yawn: { closed: 'down', mouth: 'yawn', brow: [1.4, 1.4], sad: 0.6, blush: 0.5 },
  // asleep in the bath: a soft open mouth
  sleep: { closed: 'down', mouth: 'o', brow: [0.6, 0.6], sad: 0.3, blush: 0.6 },
  // caught out, eyes wide
  shock: { eye: { lid: -0.04, wide: 1.12, ik: 0.78, slit: 0.5, look: [0, 0] }, mouth: 'o', brow: [2, 2], blush: 0.35 },
  angry: { eye: { lid: -0.06, wide: 1.14, ik: 0.84, slit: 0.55 }, mouth: 'hiss', brow: [-0.8, -0.8], knit: 1.7, blush: 0.45 },
  // a hard grin as she swings (her attacks' wind-ups)
  grin: { eye: { lid: 0.24, lift: 0.12, ik: 0.9, slit: 0.7, look: [0.16, 0] }, mouth: 'grin', brow: [-0.3, 0.6], knit: 0.8, blush: 0.5 },
  cold: { eye: { lid: 0.58, lift: 0, ik: 0.92, look: [-0.12, 0.12] }, mouth: 'pout', brow: [0.9, 0.9], sad: 1.2, blush: 0, chill: 1 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: [0.6, 0.6], knit: 0.4, sad: 1.3, blush: 0.3 },
  beaten: { closed: 'dizzy', mouth: 'wave', brow: [0.8, 0.8], sad: 0.9, blush: 0.25 },
  // blowing on a hot ladle: lips pursed out to the side, cheeks puffed pink, eyes on it
  blow: { eye: { lid: 0.56, lift: 0, ik: 0.9, look: [0.2, 0.16] }, mouth: 'blow', brow: [1.2, 1], blush: 1.1, puff: 1 },
  // a guilty look back over her shoulder (is the Manager about?)
  peek: { eye: { lid: 0.16, lift: 0.02, ik: 0.84, look: [-0.3, -0.02] }, mouth: 'pout', brow: [1.6, 1.3], blush: 0.5 },
  // eyes down on her work
  focus: { eye: { lid: 0.52, lift: 0.02, ik: 0.95, look: [0.12, 0.34] }, mouth: 'pout', brow: [0.4, 0.5], knit: 0.6, blush: 0.5 },
  // the sigh after a cold fruit milk
  ahh: { closed: 'smile', mouth: 'o', brow: [1.3, 1.3], sad: 0.6, blush: 1.25 },
  // too hot! eyes screwed shut, mouth open
  yelp: { closed: 'hurt', mouth: 'yelp', brow: [1.9, 1.9], knit: 0.5, sad: 0.4, blush: 1 },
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
  const tip = [outer[0] + d[0] * 3, outer[1] + d[1] * 3];
  const wing = [[outer[0] + d[0] * 1.2, outer[1] + d[1] * 1.2 + 0.35], tip, [outer[0] + d[0] * 1.1 - o * 0.4, outer[1] + d[1] * 1.1 - 1.3]];
  P.add(poly(cr([...lid, ...wing, ...topPts], true, 2)), LASH, false);
  const base = (u) => {
    const i = Math.round(u * (N - 1));
    const { n } = frame(lid, i, o);
    return [lid[i][0] + n[0] * thick(u) * 0.8, lid[i][1] + n[1] * thick(u) * 0.8, n];
  };
  for (const [u, len, bend] of [[0.72, 2.2, 0.5], [0.86, 2.8, 0.7], [1, 3.1, 0.9]]) {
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
  P.detail(poly(ribbon(wash, (u) => 1.3 + 2.6 * u, { n: 2 })), lin(inner[0], inner[1], outer[0], outer[1], [[0, rgba(JADE[2], 0.04)], [0.6, rgba(JADE[2], 0.26)], [1, rgba(JADE[3], 0.4)]]), { clip, blur: 1 });
  const crease = [];
  for (let i = Math.round(N * 0.22); i < N; i++) {
    const { n } = frame(topC, i, o);
    const u = i / (N - 1);
    crease.push([topC[i][0] + n[0] * (3.2 + 0.5 * u), topC[i][1] + n[1] * (3.2 + 0.5 * u)]);
  }
  P.band(clip, crease, swell(0.45, 0.05), rgba('#a0607e', 0.6), { blur: 0.1, n: 2 });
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
  P.detail(poly(ribbon(top, (u) => h * 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)) + 0.4, { n: 8, caps: false })), rgba('#6a3050', 0.45), { clip: white });
  P.detail(ell(ix - irx * 0.36, iy - iry * 0.3, irx * 0.22, iry * 0.17, -0.4), '#ffffff', { clip: white });
  P.detail(ell(ix + irx * 0.4, iy + iry * 0.42, 0.4, 0.4), 'rgba(255,255,255,0.9)', { clip: white });
  const lowOut = botC.slice(0, Math.round(botC.length * 0.55)).map(([px, py]) => [px, py + 0.25]);
  P.band(clip, lowOut, (u) => 0.6 * (1 - u) + 0.06, rgba(JADE[4], 0.6), { n: 1, blur: 0.12 });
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
  for (const [k, len] of [[0.7, 1.8], [0.88, 2.2], [1, 2.4]]) {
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
  return piece(`lamS:face:${name}`, [-25, -27, 25, 31], (P) => {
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

// ---------- hair: plum, centre-parted, swept up into a bun; a high hairline (her forehead shows) ----------
const HAIRLINE = [[-18.8, 2], [-18.6, -5], [-16.8, -11.6], [-12.8, -16.6], [-7.2, -19.4], [-2, -20.4], [0, -19], [2, -20.4], [7.2, -19.4], [12.8, -16.6], [16.8, -11.6], [18.6, -5], [18.8, 2]];
const CROWN = [[21.6, 1], [23.6, -8], [23, -17], [19.4, -25.4], [12, -31], [2, -33], [-8, -32.4], [-16.6, -28], [-21.6, -20], [-23.4, -10], [-21.8, 1]];
// the hair behind her head down to the nape, and the bun, wound round, each turn catching the light
function backPiece() {
  return piece('lamS:back', [-28, -52, 28, 22], (P) => {
    const back = smooth([[-22, 2], [-24, -12], [-21, -25], [-12, -33], [0, -35], [12, -33], [21, -25], [24, -12], [22, 2], [19, 13], [12, 18], [-12, 18], [-19, 13]], 4);
    P.add(back, lin(0, -35, 0, 18, [[0, HR.sh1], [1, HR.deep]]));
    const bun = ell(2, -38.5, 11.5, 9.6);
    P.add(bun, rad(-1, -42, 12, [[0, HR.lt], [0.55, HR.base], [1, HR.sh1]]));
    for (const [r, a0, a1] of [[8.4, 3.4, 5.4], [5.6, 3.2, 5.8], [8.6, 0.2, 1.6]]) {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const a = lerp(a0, a1, i / 10);
        pts.push([2 + Math.cos(a) * r * 1.15, -38.5 + Math.sin(a) * r]);
      }
      P.band(bun, pts, swell(0.95, 0.1), rgba(a0 < 1 ? HR.sh2 : HR.hi, a0 < 1 ? 0.6 : 0.55), { blur: 0.3 });
    }
    // a hairpin through the bun: a little wooden stick, a jade bead on its end
    P.add(poly(ribbon([[-10, -34], [14, -46]], () => 1.3, { n: 2 })), lin(-10, -34, 14, -46, [[0, '#c8924e'], [1, '#e8b870']]));
    const bead = ell(14.6, -46.4, 1.9, 1.9);
    P.add(bead, rad(14, -47, 2, [[0, JADE[0]], [1, JADE[3]]]));
  }, { out: OUT, lw: LW });
}
function hairPiece() {
  return piece('lamS:hair', [-26, -36, 26, 6], (P) => {
    const cap = poly(cr([...HAIRLINE, ...CROWN], true, 5));
    P.add(cap, lin(0, -33, 0, 2, [[0, HR.lt], [0.5, HR.base], [1, HR.sh1]]));
    // strands swept up and back from the part and the temples toward the bun
    for (const s of [-1, 1]) {
      for (const [x0, y0, x1, y1] of [[2.4, -19.6, 6, -31], [7.6, -18.8, 12, -29], [12.6, -16, 17, -25], [16.4, -11, 20.6, -18], [18.4, -4, 22.4, -10]]) {
        P.band(cap, [[s * x0, y0], [s * lerp(x0, x1, 0.5) + s * 0.8, lerp(y0, y1, 0.5)], [s * x1, y1]], swell(0.6, 0.06), rgba(HR.sh2, 0.55), { blur: 0.15, n: 4 });
      }
      P.band(cap, [[s * 4.6, -21.6], [s * 9.6, -26.4], [s * 13.2, -28.6]], swell(1.5, 0.1), rgba(HR.hi, 0.6), { blur: 0.35, n: 4 });
      P.band(cap, [[s * 14.6, -18.6], [s * 18.2, -14], [s * 20.2, -8.6]], swell(1.1, 0.1), rgba(HR.hi, 0.45), { blur: 0.3, n: 4 });
    }
    P.band(cap, [[0, -19.2], [0, -26], [0.6, -32.4]], swell(0.5, 0.05), rgba(HR.deep, 0.7), { n: 4 });
  }, { out: OUT, lw: LW });
}
// a long lock from each temple, curving in front of the ear past the jaw to a comma tip: drawn on its own so
// the painter can swing it a beat behind her head (`sway`, radians, about its root)
export const LOCK_ROOT = { '-1': [-17.6, -8], 1: [17.6, -8] };
export function lockPiece(s) {
  return piece(`lamS:lock:${s}`, [s > 0 ? 12 : -30, -20, s > 0 ? 30 : -12, 46], (P) => {
    // (its root starts up under the hair cap, which is drawn over it: the lock grows out from under the hair)
    const line = [[s * 18.6, -16], [s * 18.4, -8], [s * 20.8, 4], [s * 20.6, 16], [s * 18.4, 28], [s * 19.4, 38], [s * 23, 42]];
    const w = (u) => 1.7 + 3.4 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.5);
    const lk = poly(ribbon(cr(line, false, 6), w, { n: 2 }));
    P.add(lk, lin(s * 16, 0, s * 23, 0, [[0, HR.sh1], [0.5, HR.base], [1, HR.lt]]));
    P.band(lk, cr([[s * 19.4, -4], [s * 21.4, 8], [s * 20.4, 22], [s * 19.6, 32]], false, 4), swell(0.95, 0.1), rgba(HR.hi, 0.6), { blur: 0.3 });
    P.band(lk, cr([[s * 18, 0], [s * 19.2, 14], [s * 17.8, 26]], false, 4), swell(0.55, 0.05), rgba(HR.sh2, 0.6), { blur: 0.15 });
  }, { out: OUT, lw: LW });
}
// jade fin-ears, ribbed, behind the cheek (they flick: the painter turns them about their root)
export const FIN_ROOT = { '-1': [-17.6, 2], 1: [17.6, 2] };
export function finPiece(s) {
  return piece(`lamS:fin:${s}`, [s > 0 ? 14 : -34, -14, s > 0 ? 34 : -14, 16], (P) => {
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
// the bathhouse headband across the crown: her own tenugui (2026-12-08, the player: nothing generic; it was
// polka dots): tiny indigo scales, each crest curling into steam like her coat's print, its ends dyed indigo in front of the bun; its knot at the back of her
// head, the two ends drawn apart (`bandEnds`) so they can flutter
export function bandPiece() {
  return piece('lamS:band', [-28, -40, 26, -8], (P) => {
    const lo = cr([[-22.6, -12], [-17, -24.4], [-6, -31.4], [6, -31.6], [17, -25], [22.8, -12.4]], false, 6);
    const hi = cr([[23, -17.6], [17.6, -30], [6, -36.8], [-6, -36.6], [-17.6, -29.6], [-22.8, -17.4]], false, 6);
    const band = poly([...lo, ...hi]);
    P.add(band, lin(0, -36, 0, -12, [[0, TOWEL[0]], [1, TOWEL[2]]]));
    for (let i = 0; i < 8; i++) {
      const u = (i + 0.5) / 8;
      const a = lo[Math.round(u * (lo.length - 1))];
      const b = hi[Math.round((1 - u) * (hi.length - 1))];
      const m = [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)];
      // (each little scale leans with the band's curve)
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
      P.items.push({ path: towelMotif(m, 1.5, ang), line: false, strokeOnly: DOT, slw: 0.5, clip: band });
    }
    P.band(band, lo.map(([x, y]) => [x, y - 0.8]), swell(0.85, 0.1), rgba('#b8b0a6', 0.6), { blur: 0.3 });
    P.add(ell(-23.4, -15, 3.2, 3), rad(-24, -16, 3.4, [[0, TOWEL[0]], [1, TOWEL[2]]]));
  }, { out: '#8b8296', lw: LW });
}
// (one of her scale-and-steam motifs, small, at m turned by ang)
function towelMotif([x, y], r, ang) {
  const p = new Path2D();
  p.moveTo(-r, 0.4 * r);
  p.arc(0, 0.4 * r, r, Math.PI, 0);
  p.arc(r * 0.64, 0.4 * r, r * 0.36, 0, -Math.PI, true);
  p.arc(r * 0.45, 0.4 * r, r * 0.17, -Math.PI, -Math.PI * 1.9, true);
  const q = new Path2D();
  q.addPath(p, new DOMMatrix().translate(x, y).rotate((ang * 180) / Math.PI));
  return q;
}
export const KNOT = [-23.4, -15];
export function bandEnd(k) {
  // the two ends of the knot, hanging back from it
  return piece(`lamS:bandEnd:${k}`, [-36, -26, -20, 0], (P) => {
    const e = k === 0 ? smooth([[-24, -17], [-30, -22.6], [-33.4, -20.4], [-28.6, -15.6]], 3) : smooth([[-24.6, -13], [-30.4, -9], [-31.6, -4], [-27, -8.6]], 3);
    // (dyed indigo toward the tips, the dye soaking in unevenly)
    const tip = k === 0 ? [-33.4, -20.6] : [-31.6, -4];
    P.add(e, rad(tip[0], tip[1], 7.6, [[0, '#3c5aa0'], [0.45, DOT], [0.62, mixHex(DOT, TOWEL[1], 0.55)], [0.8, TOWEL[1]], [1, TOWEL[0]]]));
  }, { out: '#8b8296', lw: LW });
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
