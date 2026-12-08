// Madame Ophidia's head (2026-12-08), the head of the clan, the Proprietress of the bathhouse: a soft, full oval with a
// small round chin and a long elegant neck line; heavy-lidded almond eyes in molten gold with the family's slit (she
// has seen every kind of guest), a long sweep of lashes, a red flick of colour at each outer corner; full wine-red lips
// that smile more than they mean it; a grown-up's high hairline (no bangs, the Velvet way). Her hair is a grand
// traditional updo: swept back smooth from a soft peak, full rounded wings over the ears, a tall double-looped knot
// on top, a puff at the nape; two jade-tipped hairpins, a gold comb, and a strand of gold beads hanging from the near
// pin (the painter swings it). Jade fin-ears with gilded rims. The player approved her on the clan's concept sheet
// (round 2: "grand updo, hairpins; heavy lids").
// Units: her face about 36 wide, its middle at 0, 0 (the painter scales it onto her head bone).
import { lerp, cr, poly, smooth, ell, ribbon, swell, rgba, mixHex, lin, rad, piece } from '../bossart/kit.js';

const OUT = '#3a1a2c';
const LW = 1.5;
const SK = { hi: '#fff8f4', base: '#fde8de', sh1: '#f2c8bc', sh2: '#d8a096', line: '#b87a76', blush: '#f0a0a8', lip: '#a8243e', lipDk: '#6a1026', mouth: '#3e0a1c', rouge: '#e0485a' };
const HR = { hi: '#d898b8', lt: '#7c3c60', base: '#4c1e3e', sh1: '#38142e', sh2: '#280c22', deep: '#1a0616' };
const EY = { dk: '#7a3c08', mid: '#c87a14', base: '#f0b02c', lt: '#ffe28a', glow: '#fff6d0', slit: '#2a0e04' };
const LASH = '#24101c';
export const JADE = ['#c6f2dc', '#86d8b2', '#52b08c', '#30886a', '#226650'];
export const GOLD = ['#fff2c0', '#f4d070', '#d8a640', '#a87424', '#74501a'];

// ---------- her face's shape: a soft full oval, the cheeks round, a small round chin ----------
const HEAD_PTS = (() => {
  const upR = [[0, -25.4], [10.4, -23.8], [16.4, -18], [18.6, -9.6], [18.8, -1]];
  const lowR = [[18.4, 6], [17, 12.2], [14.2, 17.6], [10.4, 22], [6, 25.4], [2.4, 27]];
  return cr([...upR, ...lowR, [0, 27.6], ...lowR.map(([x, y]) => [-x, y]).reverse(), ...upR.slice(1).map(([x, y]) => [-x, y]).reverse()], true, 3);
})();
const HEAD = () => poly(HEAD_PTS);

// ---------- eyes ----------
const EYE_W = 11.6;
const EYE_H = 7.8;
const EYE_Y = 7.6;
const EYES = [[-8.9, -1], [8.9, 1]];
// Each face: the eyes (open: lid, `lift` of the outer corner, iris size `ik`, `look`, `slit`; or closed: 'down', 'smile',
// 'hurt', 'dizzy'), the mouth, the brows ([near, far] lift), `knit`, `sad`, the blush.
const EXPR = {
  // the hostess at rest: lids heavy, half down, the faintest smile
  idle: { eye: { lid: 0.46, lift: 0.18, ik: 0.86, look: [0.06, 0.02] }, mouth: 'rest', brow: [0.6, 0.6], blush: 0.35 },
  lid2: { eye: { lid: 0.72, lift: 0.18, ik: 0.86, look: [0.06, 0.04] }, mouth: 'rest', brow: [0.5, 0.5], blush: 0.35 },
  blink: { closed: 'down', mouth: 'rest', brow: [0.5, 0.5], blush: 0.35 },
  // her welcoming smile, eyes shut in two soft curves (it never reaches anywhere near her heart)
  smile: { closed: 'smile', mouth: 'smile', brow: [1, 1], blush: 0.6 },
  // amused, from behind the fan
  amused: { eye: { lid: 0.52, lift: 0.26, ik: 0.84, look: [0.14, 0] }, mouth: 'smile', brow: [1.2, 0.5], blush: 0.5 },
  // cold: lids level, the slit narrowed, not a trace of a smile
  cold: { eye: { lid: 0.42, lift: 0.1, ik: 0.8, slit: 0.4, look: [0.16, 0] }, mouth: 'flat', brow: [-0.2, -0.2], knit: 0.6, blush: 0.2 },
  // giving an order: eyes open, the mouth on a crisp word
  command: { eye: { lid: 0.2, lift: 0.22, ik: 0.82, slit: 0.6, look: [0.16, 0] }, mouth: 'speak', brow: [0.2, 0.2], knit: 0.6, blush: 0.4 },
  // "ohohoho": eyes shut, head back, mouth open in her laugh
  laugh: { closed: 'smile', mouth: 'laugh', brow: [1.4, 1.4], blush: 0.7 },
  // a weary sigh over the state of the guests
  sigh: { closed: 'down', mouth: 'pout', brow: [1.1, 1.1], sad: 0.9, blush: 0.3 },
  shock: { eye: { lid: -0.05, wide: 1.18, ik: 0.66, slit: 0.4, look: [0, 0] }, mouth: 'o', brow: [2, 2], blush: 0.45 },
  angry: { eye: { lid: 0.3, lift: 0.36, ik: 0.74, slit: 0.4, look: [0.14, 0] }, mouth: 'grit', brow: [-1, -1], knit: 1.8, blush: 0.5 },
  // her last phase: eyes wide, the slit a needle, the mouth open on a hiss
  fury: { eye: { lid: 0.08, lift: 0.4, ik: 0.7, slit: 0.25, look: [0.14, 0] }, mouth: 'hiss', brow: [-1.2, -1.2], knit: 2, blush: 0.6 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: [0.6, 0.6], knit: 0.6, sad: 1.2, blush: 0.35 },
  beaten: { closed: 'dizzy', mouth: 'pout', brow: [0.8, 0.8], sad: 1, blush: 0.35 },
};
export const FACES = Object.keys(EXPR);

function geom(x, y, w, h0, o, sp) {
  const h = h0 * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const lift = sp.lift ?? 0;
  // (a long almond, the outer corner drawn out and only a little up; the heavy lid's line sits low across it)
  const inner = [x - o * w * 0.5, y + h * 0.1];
  const outer = [x + o * w * 0.62, y - h * (0.08 + lift)];
  const top = [inner, [x - o * w * 0.26, y - h * 0.42 + L * 0.8], [x + o * w * 0.08, y - h * 0.54 + L], [x + o * w * 0.4, y - h * 0.42 + L * 0.9], outer];
  const bot = [outer, [x + o * w * 0.34, y + h * 0.28], [x, y + h * 0.42], [x - o * w * 0.32, y + h * 0.34], inner];
  return { inner, outer, top, bot, h };
}
const frame = (line, i, o) => {
  const a = line[Math.max(0, i - 1)];
  const b = line[Math.min(line.length - 1, i + 1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { t, n: [o * t[1], -o * t[0]] };
};
// her lashes: a heavy sweep along the lid, thickening outward and running on past the corner in a long soft taper,
// three long lashes fanning off it, and a few fine ones under the outer half
function lashes(P, clip, lid, bot, outer, o) {
  const N = lid.length;
  const thick = (u) => 0.5 + 1.6 * u ** 1.3;
  const topPts = [];
  for (let i = N - 1; i >= 0; i--) {
    const { n } = frame(lid, i, o);
    const u = i / (N - 1);
    topPts.push([lid[i][0] + n[0] * thick(u), lid[i][1] + n[1] * thick(u)]);
  }
  const { t } = frame(lid, N - 1, o);
  const tail = [[outer[0] + t[0] * 1.6, outer[1] + t[1] * 1.6 + 0.6], [outer[0] + t[0] * 3.6 + o * 0.4, outer[1] + t[1] * 3.6 + 0.4], [outer[0] + t[0] * 1.4, outer[1] + t[1] * 1.4 - 1.4]];
  P.add(poly(cr([...lid, ...tail, ...topPts], true, 2)), LASH, false);
  for (const [u, len, bend] of [[0.62, 1.8, 0.5], [0.82, 2.4, 0.9], [0.98, 2.8, 1.3]]) {
    const i = Math.round(u * (N - 1));
    const { n } = frame(lid, i, o);
    const bx = lid[i][0] + n[0] * thick(u) * 0.8;
    const by = lid[i][1] + n[1] * thick(u) * 0.8;
    const ln = [[bx, by], [bx + n[0] * len * 0.6 + o * bend * 0.6, by + n[1] * len * 0.6 - 0.2], [bx + n[0] * len + o * bend * 1.5, by + n[1] * len + 0.4]];
    P.detail(poly(ribbon(ln, (q) => 0.55 * (1 - q) + 0.06, { n: 4 })), LASH);
  }
  // (fine lower lashes along the outer half)
  for (const u of [0.15, 0.3, 0.45]) {
    const i = Math.round(u * (bot.length - 1));
    const [bx, by] = bot[i];
    P.detail(poly(ribbon([[bx, by + 0.2], [bx + o * 0.4, by + 1.2], [bx + o * 0.9, by + 1.8]], (q) => 0.3 * (1 - q) + 0.05, { n: 2 })), rgba(LASH, 0.8), { clip });
  }
}
function openEye(P, clip, x, y, o, sp) {
  const w = EYE_W;
  const { inner, outer, top, bot, h } = geom(x, y, w, EYE_H, o, sp);
  const topC = cr(top, false, 8);
  const botC = cr(bot, false, 8);
  const N = topC.length;
  // the lid: a warm rose wash deepening to a red flick at the outer corner (her mark), a soft heavy crease
  const wash = [];
  for (let i = 1; i < N; i++) {
    const { n } = frame(topC, i, o);
    const u = i / (N - 1);
    wash.push([topC[i][0] + n[0] * (1.4 + 1.8 * u), topC[i][1] + n[1] * (1.4 + 1.8 * u)]);
  }
  P.detail(poly(ribbon(wash, (u) => 1.4 + 3 * u, { n: 2 })), lin(inner[0], inner[1], outer[0], outer[1], [[0, rgba('#c86a7a', 0.06)], [0.6, rgba('#c84a5a', 0.3)], [1, rgba(SK.rouge, 0.6)]]), { clip, blur: 1 });
  const crease = [];
  for (let i = Math.round(N * 0.15); i < N; i++) {
    const { n } = frame(topC, i, o);
    const u = i / (N - 1);
    crease.push([topC[i][0] + n[0] * (3.4 + 0.4 * u), topC[i][1] + n[1] * (3.4 + 0.4 * u)]);
  }
  P.band(clip, crease, swell(0.5, 0.05), rgba('#9a5a6a', 0.45), { blur: 0.15, n: 2 });
  const white = poly([...topC, ...botC.slice(1, -1)]);
  P.detail(white, lin(x, y - h * 0.5, x, y + h * 0.4, [[0, '#e6d8dc'], [0.5, '#fffafa'], [1, '#ffffff']]));
  P.detail(ell(inner[0] + o * 0.8, inner[1], 1, 0.8), rgba('#e8a0ac', 0.7), { clip: white, blur: 0.2 });
  // the iris: molten gold, a deep amber rim, rays of light, the slit
  const look = sp.look ?? [0, 0];
  const ix = x + o * w * 0.05 + look[0] * w;
  const iy = y + h * 0.06 + look[1] * h;
  const ik = sp.ik ?? 1;
  const irx = w * 0.33 * ik;
  const iry = EYE_H * 0.64 * ik;
  const iris = ell(ix, iy, irx, iry);
  P.detail(iris, lin(ix, iy - iry, ix, iy + iry, [[0, EY.dk], [0.32, EY.mid], [0.7, EY.base], [1, EY.lt]]), { clip: white });
  P.detail(ell(ix, iy + iry * 0.3, irx * 0.7, iry * 0.5), rgba(EY.lt, 0.35), { clip: [white, iris], blur: 0.6 });
  for (let k = 0; k < 14; k++) {
    const q = Math.PI * 0.06 + (k / 13) * Math.PI * 0.88;
    P.detail(poly(ribbon([[ix + Math.cos(q) * irx * 0.28, iy + Math.sin(q) * iry * 0.28], [ix + Math.cos(q) * irx * 0.9, iy + Math.sin(q) * iry * 0.9]], (u) => 0.22 * (1 - u) + 0.05, { n: 2 })), rgba(EY.glow, 0.32), { clip: [white, iris] });
  }
  P.items.push({ path: iris, line: false, strokeOnly: rgba(EY.dk, 0.95), slw: 0.6, clip: white });
  const sl = sp.slit ?? 0.7;
  P.detail(poly(cr([[ix, iy - iry * 0.84], [ix + irx * 0.16 * sl, iy], [ix, iy + iry * 0.84], [ix - irx * 0.16 * sl, iy]], true, 4)), EY.slit, { clip: white });
  // (the heavy lid's shadow across the top of the eye)
  P.detail(poly(ribbon(top, (u) => h * 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)) + 0.5, { n: 8, caps: false })), rgba('#5a2a3a', 0.26), { clip: white });
  P.detail(ell(ix - irx * 0.34, iy - iry * 0.26, irx * 0.24, iry * 0.17, -0.4), '#ffffff', { clip: white });
  P.detail(ell(ix + irx * 0.42, iy + iry * 0.42, 0.5, 0.5), 'rgba(255,255,255,0.9)', { clip: white });
  const lowOut = botC.slice(0, Math.round(botC.length * 0.6)).map(([px, py]) => [px, py + 0.25]);
  P.band(clip, lowOut, (u) => 0.6 * (1 - u) + 0.08, rgba('#9a5a6a', 0.55), { n: 1, blur: 0.12 });
  lashes(P, clip, topC, botC, outer, o);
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
  // 'smile' a soft ∩, 'down' a heavy downward curve: both with her long lash tail and its fan, the red flick over it
  const up = kind === 'smile' ? -1 : 1;
  const line = [[x - o * w * 0.5, y + 0.6], [x - o * w * 0.08, y + 0.8 + up * 1.6], [x + o * w * 0.34, y + 0.6 + up * 1.2], [x + o * w * 0.62, y - 0.4]];
  P.detail(poly(ribbon(line.map(([px, py]) => [px, py - 2.2]), (u) => 1.2 + 1.6 * u, { n: 6 })), lin(line[0][0], 0, line[3][0], 0, [[0, rgba('#c86a7a', 0.08)], [1, rgba(SK.rouge, 0.55)]]), { clip, blur: 0.9 });
  P.band(clip, line, (u) => 0.5 + 1.4 * u ** 1.2, LASH, { n: 6 });
  const e = line[3];
  P.band(clip, [e, [e[0] + o * 1.6, e[1] + 0.2], [e[0] + o * 3.2, e[1] - 0.4]], (u) => 1.4 - u * 1.2, LASH, { n: 3 });
  for (const [k, len] of [[0.7, 1.8], [0.88, 2.2], [1, 2.6]]) {
    const b = [lerp(line[2][0], e[0], k), lerp(line[2][1], e[1], k) + 0.4];
    P.detail(poly(ribbon([b, [b[0] + o * 0.6, b[1] + len * 0.6], [b[0] + o * 1.5, b[1] + len]], (q) => 0.45 * (1 - q) + 0.06, { n: 3 })), LASH);
  }
}
function brows(P, clip, ex) {
  const [ln, lf] = ex.brow ?? [0, 0];
  const knit = ex.knit ?? 0;
  const sad = ex.sad ?? 0;
  EYES.forEach(([ex0, o], i) => {
    const lift = i === 1 ? ln : lf;
    const y = -4.4 - lift;
    const inY = y + 1.2 + knit * 0.9 - sad * 1.4;
    // (long, soft and gently arched, high on her brow: a lady's painted brows)
    const pts = [[ex0 - o * 4.6, inY], [ex0 + o * 1.4, y - 1.2 + sad * 0.3], [ex0 + o * 7, y + 0.8 + sad * 0.8]];
    P.band(clip, pts, (u) => (u < 0.2 ? lerp(0.5, 0.8, u / 0.2) : lerp(0.8, 0.14, ((u - 0.2) / 0.8) ** 0.9)), HR.sh1, { n: 6 });
  });
}
function nose(P, clip) {
  P.band(clip, [[-0.4, 7], [-0.8, 11.4], [-1, 14.2], [-0.2, 15.6]], swell(0.7, 0.1), rgba(SK.sh2, 0.42), { blur: 0.5, n: 4 });
  P.detail(ell(0.7, 14.4, 0.7, 0.5), rgba('#ffffff', 0.7), { clip, blur: 0.2 });
  P.band(clip, [[-1.1, 15.9], [0, 16.3], [1, 16]], swell(0.26, 0.05), rgba(SK.line, 0.55), { n: 3 });
}
// her lips: full, wine-red, a deep bow on top, a round full lower lip with a gloss; `curve` lifts both corners
function lips(P, clip, my, w, curve = 0, part = 0) {
  const up = smooth([[-w, my + 0.2 - curve], [-w * 0.5, my - 1], [-0.6, my - 1.1], [0, my - 0.5], [0.6, my - 1.1], [w * 0.5, my - 1], [w, my + 0.2 - curve], [0, my + 0.5 + part * 0.2]], 3);
  P.detail(up, lin(0, my - 1.2, 0, my + 0.4, [[0, SK.lipDk], [1, mixHex(SK.lipDk, SK.lip, 0.5)]]), { clip });
  const lo = smooth([[-w * 0.84, my + 0.4 - curve * 0.6 + part], [0, my + 0.55 + part], [w * 0.84, my + 0.4 - curve * 0.6 + part], [w * 0.46, my + 2.2 + part], [0, my + 2.6 + part], [-w * 0.46, my + 2.2 + part]], 3);
  P.detail(lo, lin(0, my + 0.4, 0, my + 2.6 + part, [[0, SK.lip], [1, mixHex(SK.lip, SK.lipDk, 0.4)]]), { clip });
  P.detail(ell(-0.4, my + 1.5 + part, 1.1, 0.36), rgba('#fff0f2', 0.85), { clip, blur: 0.15 });
  P.band(clip, [[-w, my + 0.2 - curve], [0, my + 0.45 + part * 0.5], [w, my + 0.2 - curve]], swell(0.3, 0.08), SK.mouth, { n: 4 });
  if (curve > 0) for (const s of [-1, 1]) P.band(clip, [[s * w, my + 0.2 - curve], [s * (w + 0.8), my - curve - 0.4]], () => 0.2, rgba(SK.line, 0.6), { n: 2 });
}
function openMouth(P, clip, pts, { tongue = false, fangs = false, teeth = false } = {}) {
  const p = smooth(pts, 4);
  P.detail(p, SK.mouth, { clip });
  if (tongue) P.detail(ell(0, pts[4][1] - 1.2, 2.4, 1.3), '#d05a72', { clip: [clip, p] });
  if (teeth) P.detail(poly([[pts[0][0] + 0.6, pts[0][1] + 0.1], [pts[2][0] - 0.6, pts[2][1] + 0.1], [pts[2][0] - 1, pts[2][1] + 0.9], [pts[0][0] + 1, pts[0][1] + 0.9]]), '#ffffff', { clip: [clip, p] });
  if (fangs) for (const s of [-1, 1]) P.detail(poly(cr([[s * 2.1 - 0.6, pts[0][1] + 0.1], [s * 2.1, pts[0][1] + 2.2], [s * 2.1 + 0.6, pts[0][1] + 0.1]], true, 2)), '#ffffff', { clip: [clip, p] });
  P.band(clip, pts.slice(0, 3), swell(0.34, 0.08), SK.lipDk, { n: 3 });
  P.detail(poly(ribbon(pts.slice(2, 6), swell(1, 0.2), { n: 4 })), rgba(SK.lip, 0.95), { clip });
}
function mouth(P, clip, kind) {
  const my = 21;
  if (kind === 'rest') return lips(P, clip, my, 3.4, 0.35);
  if (kind === 'smile') return lips(P, clip, my, 3.6, 1);
  if (kind === 'flat') return lips(P, clip, my, 3.2, -0.2);
  if (kind === 'pout') return lips(P, clip, my + 0.2, 2.6, -0.4, 0.2);
  if (kind === 'speak') return openMouth(P, clip, [[-3, my - 0.6], [0, my - 1], [3, my - 0.6], [2.2, my + 2], [0, my + 2.6], [-2.2, my + 2]], { teeth: true });
  if (kind === 'laugh') return openMouth(P, clip, [[-3.8, my - 1.2], [0, my - 1.2], [3.8, my - 1.2], [2.8, my + 3.2], [0, my + 4.2], [-2.8, my + 3.2]], { tongue: true, teeth: true });
  if (kind === 'hiss') return openMouth(P, clip, [[-3.6, my - 1], [0, my - 1.6], [3.6, my - 1], [2.6, my + 3.4], [0, my + 4.4], [-2.6, my + 3.4]], { tongue: true, fangs: true });
  if (kind === 'o') {
    const p = ell(0, my + 0.9, 1.7, 2);
    P.detail(p, SK.mouth, { clip });
    P.detail(ell(0, my + 2.1, 1.1, 0.6), '#d05a72', { clip: [clip, p] });
    P.items.push({ path: p, line: false, strokeOnly: SK.lipDk, slw: 0.6, clip });
    return;
  }
  if (kind === 'grit') {
    openMouth(P, clip, [[-3.2, my], [0, my - 0.8], [3.2, my], [2, my + 1.5], [0, my + 1.8], [-2, my + 1.5]]);
    P.band(clip, [[-2.6, my + 0.4], [2.6, my + 0.4]], () => 0.7, '#ffffff', { n: 2 });
  }
}
function facePiece(name) {
  const ex = EXPR[name] ?? EXPR.idle;
  return piece(`oph:face:${name}`, [-25, -28, 25, 32], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -25, 0, 28, [[0, SK.hi], [0.5, SK.base], [1, mixHex(SK.base, SK.sh1, 0.5)]]), true, { stroke: rgba(SK.line, 0.4), slw: 0.5 });
    P.glow(head, 4, -8, 22, SK.hi, 0.6);
    for (const sd of [-1, 1]) {
      // (soft full cheeks: a round light on each, a gentle shade under)
      P.detail(ell(sd * 11, 10.4, 4.4, 2.4, sd * -0.2), rgba('#ffffff', sd > 0 ? 0.46 : 0.26), { clip: head, blur: 1 });
      P.band(head, [[sd * 17.4, 8], [sd * 15.6, 14.6], [sd * 11.6, 20], [sd * 6.4, 24.4]], swell(1.8, 0.2), rgba(SK.sh1, sd < 0 ? 0.55 : 0.38), { blur: 1.2 });
      P.band(head, [[sd * 16.4, -8], [sd * 17.6, 0], [sd * 17.6, 6]], swell(2.4, 0.2), rgba(SK.sh1, 0.42), { blur: 1 });
    }
    P.band(head, [[-6.4, 24.4], [0, 27.4], [6.4, 24.4]], swell(1.4, 0.3), rgba(SK.sh1, 0.5), { blur: 0.8 });
    P.detail(ell(0.4, 25.6, 1.8, 0.8), rgba('#ffffff', 0.45), { clip: head, blur: 0.5 });
    // the hair's soft shadow along her high hairline
    P.detail(poly(HAIRLINE.map(([x, y]) => [x, y + 1.8]).concat([[24, -44], [-24, -44]])), rgba(SK.sh2, 0.38), { clip: head, blur: 1 });
    for (const sd of [-1, 1]) P.detail(ell(sd * 11.2, 13, 4.2, 1.6, sd * -0.2), rgba(SK.blush, Math.min(1, ex.blush * 0.75)), { clip: head, blur: 1.2 });
    EYES.forEach(([x, o]) => {
      if (ex.closed) closedEye(P, head, x, EYE_Y, o, ex.closed);
      else openEye(P, head, x, EYE_Y, o, ex.eye);
    });
    brows(P, head, ex);
    nose(P, head);
    mouth(P, head, ex.mouth);
    // (three tiny gold scales at her near temple, laid like leaf)
    for (const [dx, dy, r] of [[15.6, 1.4, 0.9], [16.4, 3.4, 0.8], [15.4, 5.2, 0.65]]) {
      P.detail(ell(dx, dy, r * 1.1, r, 0.4), lin(dx, dy - r, dx, dy + r, [[0, GOLD[1]], [1, GOLD[3]]]), { clip: head });
      P.detail(ell(dx - r * 0.3, dy - r * 0.35, r * 0.4, r * 0.25), rgba('#ffffff', 0.8), { clip: head });
    }
  }, { out: OUT, lw: LW });
}

// ---------- hair: a grand traditional updo ----------
// (her high hairline: a soft peak at the middle of her brow, sweeping up and back to the temples)
const HAIRLINE = [[-18.8, 3], [-18.6, -2], [-17, -8.6], [-13.6, -13.4], [-8, -16.4], [-3, -17.6], [0, -19.4], [3, -17.6], [8, -16.4], [13.6, -13.4], [17, -8.6], [18.6, -2], [18.8, 3]];
const strands = (P, clip, lines, w = 0.5) => {
  for (const l of lines) P.band(clip, cr(l, false, 3), swell(w, 0.05), rgba(HR.sh2, 0.6), { blur: 0.15, n: 4 });
};
const shine = (P, clip, l, w = 1.6, a = 0.6) => P.band(clip, cr(l, false, 3), swell(w, 0.1), rgba(HR.hi, a), { blur: 0.35, n: 4 });
// behind her head: the puff at her nape (tabo), and the back of the knot
function backPiece() {
  return piece('oph:back', [-32, -66, 32, 26], (P) => {
    // (the nape puff sits at the back of her head, behind and below her far wing: she's turned to you)
    const nape = smooth([[-23, -1], [-28.4, 6], [-26.4, 14.6], [-18, 18.4], [-8, 16.4], [-4, 9], [-10, 1]], 4);
    P.add(nape, lin(0, 4, 0, 25, [[0, HR.sh1], [1, HR.deep]]));
    P.band(nape, cr([[-25, 8], [-19, 14.4], [-10, 13.6]], false, 3), swell(1.2, 0.1), rgba(HR.lt, 0.4), { blur: 0.5 });
    const back = smooth([[-25, 2], [-27, -12], [-22, -26], [-12, -33], [0, -35], [12, -33], [22, -26], [27, -12], [25, 2]], 4);
    P.add(back, lin(0, -35, 0, 6, [[0, HR.sh1], [1, HR.deep]]));
  }, { out: OUT, lw: LW });
}
// over her head: the swept-back crown and the full rounded wings over her ears, then the tall double-looped knot on
// top with its binding cord in wine-red, the gold comb at its front, two jade-tipped pins crossing it
function hairPiece() {
  return piece('oph:hair', [-34, -70, 34, 14], (P) => {
    // the knot: one wide, flat, rounded topknot lying across her crown, bound at its middle so it puffs into two
    // broad soft lobes (never ears: they spread out sideways, only a little up)
    const loopL = smooth([[-1, -35], [-6, -41.4], [-13, -46.2], [-20.4, -46.6], [-25, -42.6], [-23.4, -36.6], [-15, -33.8]], 4);
    const loopR = smooth([[1, -35], [6, -41.4], [13, -46.2], [20.4, -46.6], [25, -42.6], [23.4, -36.6], [15, -33.8]], 4);
    for (const [lp, s] of [[loopL, -1], [loopR, 1]]) {
      P.add(lp, lin(s * 4, -36, s * 20, -46, [[0, HR.sh1], [0.5, HR.base], [1, HR.lt]]));
      P.band(lp, cr([[s * 6, -41], [s * 13, -44.6], [s * 20, -44.8]], false, 3), swell(1.5, 0.1), rgba(HR.hi, 0.55), { blur: 0.4 });
      P.band(lp, cr([[s * 8, -35], [s * 16, -35.4], [s * 22, -37.6]], false, 3), swell(1.6, 0.1), rgba(HR.deep, 0.45), { blur: 0.5 });
      strands(P, lp, [[[s * 4, -38], [s * 12, -42.4], [s * 20, -43]], [[s * 6, -36.4], [s * 14, -39], [s * 22, -40]]], 0.4);
    }
    const crown = poly(cr([[-18.8, 3], [-24.4, 3.6], [-29.6, -3], [-29.4, -14], [-24.6, -22], [-17, -29.6], [-8, -34], [0, -35.4], [8, -34], [17, -29.6], [24.6, -22], [29.4, -14], [29.6, -3], [24.4, 3.6], [18.8, 3],
      ...HAIRLINE.slice().reverse().slice(1, -1)], true, 4));
    P.add(crown, lin(0, -35, 0, 8, [[0, HR.lt], [0.45, HR.base], [1, HR.sh1]]));
    // (swept straight back off the peak, and round over each wing)
    strands(P, crown, [[[0, -19.4], [0, -27], [0.4, -34]], [[-5, -17.4], [-6.6, -26], [-7.6, -33]], [[5, -17.4], [6.6, -26], [7.6, -33]], [[-11, -15], [-14, -23], [-16, -29]], [[11, -15], [14, -23], [16, -29]]], 0.45);
    for (const s of [-1, 1]) {
      // each wing: a full rounded puff over the ear, lit across its crest, its fold shaded
      P.band(crown, cr([[s * 21, 2], [s * 27.4, -3], [s * 27.8, -12], [s * 23, -21]], false, 4), swell(2.4, 0.1), rgba(HR.hi, 0.5), { blur: 0.6 });
      P.band(crown, cr([[s * 19, 3], [s * 21.4, -2], [s * 21, -10], [s * 18, -14]], false, 4), swell(1.4, 0.1), rgba(HR.deep, 0.55), { blur: 0.5 });
      strands(P, crown, [[[s * 19, 2], [s * 25, -4], [s * 26, -14]], [[s * 17.6, -4], [s * 22, -12], [s * 21, -20]]], 0.4);
    }
    shine(P, crown, [[-10, -29.6], [0, -32.4], [10, -29.6]], 2, 0.6);
    // the binding cord round the knot's waist: wine-red silk with a gold thread
    const cord = smooth([[-5.4, -40], [5.4, -40], [5.8, -33.6], [-5.8, -33.6]], 2);
    P.add(cord, lin(0, -40, 0, -33.6, [[0, '#d0506a'], [0.5, '#a8244a'], [1, '#6a1430']]), true, { lw: 0.8, lc: '#4a0a20' });
    P.band(cord, [[-5.4, -36.8], [5.4, -36.8]], () => 0.4, GOLD[1], { n: 1 });
    // the gold comb set across the front of the knot: a rounded spine, a lacquered cloud motif, its teeth in the hair
    const comb = smooth([[-12.4, -33], [-8, -38.6], [0, -40.4], [8, -38.6], [12.4, -33], [0, -34.6]], 3);
    P.add(comb, lin(0, -40, 0, -33, [[0, GOLD[0]], [0.4, GOLD[1]], [1, GOLD[3]]]), true, { lw: 0.8, lc: GOLD[4] });
    for (let i = -4; i <= 4; i++) P.band(crown, [[i * 2.6, -33.6], [i * 2.6, -31.4]], () => 0.4, rgba(GOLD[3], 0.7), { n: 1 });
    for (const s of [-1, 1]) {
      const cx = s * 5;
      P.items.push({ path: (() => { const p = new Path2D(); p.arc(cx, -36.6, 1.5, 0.2, Math.PI * 1.8); p.arc(cx + s * 1.4, -36.2, 0.7, Math.PI, 0, true); return p; })(), line: false, strokeOnly: '#a8244a', slw: 0.55, clip: comb });
    }
    P.band(comb, [[-9, -37.4], [0, -39.4], [9, -37.4]], () => 0.45, rgba('#ffffff', 0.85), { n: 1 });
    // two hairpins crossing the knot, each a long gold stem with a jade ball and a gold cap
    for (const [x0, y0, x1, y1] of [[8, -38, -26, -60], [-6, -36, 27, -58]]) {
      P.add(poly(ribbon([[x0, y0], [x1, y1]], (u) => 1.3 - u * 0.4, { n: 2 })), lin(x0, y0, x1, y1, [[0, GOLD[1]], [1, GOLD[3]]]), true, { lw: 0.6, lc: GOLD[4] });
      P.add(ell(x1, y1, 2.8, 2.8), rad(x1 - 0.9, y1 - 0.9, 3.2, [[0, JADE[0]], [0.5, JADE[2]], [1, JADE[4]]]), true, { lw: 0.6, lc: JADE[4] });
      P.detail(ell(x1 - 0.9, y1 - 1, 0.9, 0.6), rgba('#ffffff', 0.85));
    }
  }, { out: OUT, lw: LW });
}
// The bead strand hanging from her near pin's head (BIRA_ROOT), swinging a beat behind her (the painter turns it about
// its root): a gold chain of little round beads, a jade drop, a tiny gold scale at the end
export const BIRA_ROOT = [25.4, -56.6];
export function biraPiece() {
  return piece('oph:bira', [20, -58, 31, -22], (P) => {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const y = -54 + i * 3.6;
      P.add(ell(25.4, y, 1.15, 1.15), rad(25, y - 0.4, 1.4, [[0, GOLD[0]], [0.6, GOLD[2]], [1, GOLD[4]]]), true, { lw: 0.4, lc: GOLD[4] });
    }
    P.add(poly(cr([[25.4, -29.6], [27.4, -26.6], [25.4, -23.2], [23.4, -26.6]], true, 3)), rad(24.8, -27.4, 3, [[0, JADE[0]], [0.5, JADE[2]], [1, JADE[4]]]), true, { lw: 0.5, lc: JADE[4] });
    P.detail(ell(24.8, -27.6, 0.6, 0.9), rgba('#ffffff', 0.85));
  }, { out: GOLD[4], lw: 0.6 });
}
// jade fin-ears with gilded rims, broad and fanned like a court fan, behind the cheek (they flick about their root)
export const FIN_ROOT = { '-1': [-18, 2], 1: [18, 2] };
export function finPiece(s) {
  return piece(`oph:fin:${s}`, [s > 0 ? 14 : -38, -18, s > 0 ? 38 : -14, 16], (P) => {
    const fin = smooth([[s * 17, 3], [s * 22.6, -11], [s * 28.6, -14], [s * 33, -9], [s * 32.4, -1], [s * 28, 6.4], [s * 19.6, 8.4]], 4);
    P.add(fin, lin(s * 17, 0, s * 33, -10, [[0, JADE[3]], [0.5, JADE[2]], [1, JADE[1]]]));
    for (const k of [0, 1, 2, 3]) {
      const a = [s * 19.4, 5 - k * 2];
      const b = [s * (24 + k * 2.6), -11.4 + k * 4.6];
      P.band(fin, [a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) - 0.6], b], swell(0.9, 0.2), rgba(JADE[0], 0.8), { blur: 0.2, n: 3 });
    }
    P.band(fin, [[s * 22.6, -11], [s * 28.6, -14], [s * 33, -9], [s * 32.4, -1], [s * 28, 6.4]], () => 0.7, GOLD[1], { n: 6 });
  }, { out: '#1e5a46', lw: LW });
}
export const headBack = () => backPiece();
export const headFace = (name) => facePiece(name);
export const headHair = () => hairPiece();

// Her forked serpent's tongue (in the head's own units, over her face): `len` 0 in to 1 all the way out, wagging on its
// own clock `ph`; slower and longer than her staff's, savouring.
export function tongue(ctx, len, ph, dir = 0.35) {
  if (len <= 0.02) return;
  const L = 8 * len;
  const cx = Math.cos(dir);
  const cy = Math.sin(dir);
  const pts = [];
  for (let k = 0; k <= 8; k++) {
    const u = k / 8;
    const s = L * u;
    const wag = Math.sin(ph - u * 2.2) * 1.1 * u * len;
    pts.push([1.6 + s * cx - wag * cy, 22.4 + s * cy + wag * cx]);
  }
  const [ex, ey] = pts[8];
  const [px, py] = pts[7];
  const d = Math.atan2(ey - py, ex - px);
  const fork = (side) => {
    const a = d + side * (0.44 + 0.12 * Math.sin(ph * 0.6));
    const f = 2.8 * Math.min(1, len * 1.6);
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
  for (const [w, col] of [[2, SK.lipDk], [1.2, '#d0506e']]) {
    line(pts, w, col);
    line(fork(-1), w * 0.72, col);
    line(fork(1), w * 0.72, col);
  }
  ctx.restore();
}
