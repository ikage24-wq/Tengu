// Mother Alder, Heart of the Hollow, final art (2026-11-29, rebuilt by the game's "Boss build rules": the first
// build was "way worse" than Chanterelle and Nightquill). The ancient dryad of Rootwood Hollow's oldest tree,
// dozing for a hundred years: tall, slender, serene, slow and motherly. Built from Warden Nightquill's files
// (the newest approved boss): her own dressed copy of the blank bases' rig (rig.js) on the maiden's build with
// longer legs (body.js, fbot); her head painted in head.js. Three values: deep teal-moss hair (main), an ivory
// robe and blouse (light), bark brown (dark); rose and fresh green small accents.
//   An ivory blouse wrapping across above her bust, a green piping at its neckline; under the bust a fitted
//   bark-brown bodice laced in cream ribbon through brass eyelets. Over it a long ivory robe open down the front
//   from her shoulders to her ankles: soft gores each on its own spring, a hem in leaf scallops trimmed in
//   green with leaves embroidered above it in a soft sage, its front edges turned back in green, a standing
//   collar behind her neck; cap sleeves to above the elbow ending in a cuff of small leaves. A rose sash with a
//   bow at her far hip, its tails sprung. Below, wide flowing bark-brown trousers gathered at the ankle in a
//   green band; her feet bare, turned to smooth bark, their toes running on into small curling roots. Her
//   forearms turn softly to bark toward her own hands (every finger rigged). A carved wooden locket.
//   In her near hand the Heart Seed: a big glowing acorn-shaped seed, its carved cap scaled, a sprout and a
//   curling tendril rising from it, its light falling warm on her. Leaves fall behind her.
//   Every loose piece is on her parts rig (AL_PARTS); her idle act has three beats (tend, doze, hum).
//   Her fight (2026-11-30, world/alder.js, a lullaby in three seasons): she fights asleep on her feet, rocking
//   and humming, tossing in her sleep; each cast its own pose (CASTS) with her eyes shut as she sings its line,
//   opening them only to look on the tank tenderly, to plead and to let go; Elder Yomogi at her feet in her
//   roots, in her arms while she holds on, and off to cheer once he's free.
import { dressRig } from './rig.js';
import { heldMark } from '../bossart/held.js';
import { drawHeadBack, drawHeadFront, G as HG, FACES } from './head.js';
import { makeParts } from '../bossart/parts.js';
import { drawMochiAnim } from '../mochi-anim.js';
import { rollMochi } from '../../data/mochi-genes.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const e2 = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const hold = (x, a0, a1, b0, b1) => (x <= a0 || x >= b1 ? 0 : x < a1 ? e2((x - a0) / (a1 - a0)) : x <= b0 ? 1 : e2((b1 - x) / (b1 - b0)));
const ell = (ctx, x, y, rx, ry, r = 0) => {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), r, 0, TAU);
};
function smooth(ctx, pts) {
  ctx.beginPath();
  const n = pts.length;
  const mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  ctx.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) ctx.quadraticCurveTo(...pts[i % n], ...mid(i));
  ctx.closePath();
}
const rgbaOf = (hex, al) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${al})`;
};
const flashed = (a, c) => {
  const f = clamp((a.flash ?? 0) * 6, 0, 0.85);
  if (f <= 0.01 || c[0] !== '#') return c;
  const n = parseInt(c.slice(1), 16);
  const m = (v) => Math.round(v + (255 - v) * f);
  return `rgb(${m((n >> 16) & 255)},${m((n >> 8) & 255)},${m(n & 255)})`;
};
function glow(ctx, x, y, r, col, al) {
  if (al <= 0.01 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgbaOf(col, al));
  g.addColorStop(1, rgbaOf(col, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const line = (ctx, pts, col, w) => {
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  if (pts.length === 3) ctx.quadraticCurveTo(...pts[1], ...pts[2]);
  else for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
};
function spring(st, key, goal, k, c, dt) {
  const v = (st[key + 'V'] ?? 0) + ((goal - (st[key] ?? goal)) * k - (st[key + 'V'] ?? 0) * c) * dt;
  st[key + 'V'] = v;
  st[key] = (st[key] ?? goal) + v * dt;
  return st[key];
}

const L = {
  ink: '#6a5048',
  skin: ['#fffcf4', '#fbefe2', '#eed2c2', '#d8b0a0'],
  // (her own hands, for the hand rig)
  leather: ['#fffaf2', '#fbefe2', '#eed2c2', '#c8a094'],
  robe: ['#fffdf6', '#f8f0e0', '#e8dac2', '#cdbb9e'],
  inside: ['#f2e8d4', '#e2d2b8', '#ccb898', '#ac9878'],
  blouse: ['#ffffff', '#fbf6ec', '#ece2d0', '#d4c6ae'],
  bark: ['#b49a80', '#86684e', '#5e4634', '#3e2c20'],
  wood: ['#e0b880', '#b08050', '#7e5430', '#4e3018'],
  leaf: ['#f0fac0', '#c0e070', '#8cbc44', '#5e8c2c'],
  fresh: ['#fcffe0', '#e0f4a0', '#9ccc5c', '#6a9a38'],
  sage: ['#e4ecd4', '#c4d4ac', '#9cb084'],
  // (2026-11-29, "plain" -> her sheer sleeves and sage capelet)
  gauze: ['#f4faea', '#dcecc8', '#c4d8ac', '#94ac7c'],
  sageCloth: ['#dcead0', '#a8c294', '#82a06e', '#5c7a4c'],
  rose: ['#ffd0dc', '#ec8aa6', '#c0607e'],
  moss: ['#a8c470', '#6e9244', '#4a6c2e'],
  bloom: ['#ffffff', '#ffe0ea', '#f6aac0'],
  seed: ['#fffbe0', '#eef4a0', '#c8e26a', '#7aa03a'],
  brass: ['#fff2b8', '#f0c860', '#c8962c', '#8a5e18'],
  leafInk: '#2e5420',
  barkInk: '#3a2e28',
};
const INK = L.ink;
// (drawn BIGK times her base's size, the tallest of the Hollow's three; her lines thinned to match)
const BIGK = 2.06;
const LW = 2 / BIGK;
// (her legs 12 longer than the base's in body.js, the ankle lowered: the rig drawn LIFT higher so her feet stay
// on the ground)
const LIFT_BODY = 12 / Math.max(200 / 160, 206 / 148);
const paint = (ctx, a, mode, col, ink = INK, w = LW) => {
  if (mode === 'line') {
    ctx.lineWidth = w;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink;
    ctx.stroke();
  } else {
    ctx.fillStyle = typeof col === 'string' ? flashed(a, col) : col;
    ctx.fill();
  }
};
function enter(ctx, a, D, bone) {
  D.frame(ctx, a, bone);
  const p = D.J[D.PIV[bone]];
  ctx.scale(D.SC, D.SC);
  ctx.translate(-p[0], -p[1]);
}
const ptOf = (a, D, bone, p) => D.at(a, bone, [(p[0] - D.J[D.PIV[bone]][0]) * D.SC, (p[1] - D.J[D.PIV[bone]][1]) * D.SC]);
const bodyPath = (ctx, a) => {
  const pts = a.blTorsoPts;
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
};

// ---------- Head ----------
const HCX = 80.7;
// (2026-11-29: lowered with the hood gone, the player: "now the head is floating"; her chin sits just over
// the cravat's knot, the bob's ends on her shoulders)
const HCY = 48.6;
// (2026-11-30: 1.24 -> 1.1, the player: "alder needs a better head, seems too large and wide"; head.js NX the
// narrower face)
const HS = 1.1;
function head(ctx, a, mode, D, part) {
  ctx.save();
  enter(ctx, a, D, 'head');
  const n = D.J.neck;
  ctx.translate(n[0], n[1]);
  ctx.scale(HS, HS);
  ctx.translate(-n[0], -n[1]);
  ctx.translate(HCX, HCY);
  ctx.scale(HG, HG);
  const q = a.al ?? {};
  const flash = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  if (part === 'back') drawHeadBack(ctx, a, mode, q, flash);
  else drawHeadFront(ctx, a, mode, q, flash);
  ctx.restore();
}

// A leaf: an almond from its stem point along `ang`, `len` long, lit along one side, a midrib, a pale tip.
function leafPath(ctx, x, y, len, ang, wide = 0.26) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const P = (u, v) => [x + c * u * len - s * v * len, y + s * u * len + c * v * len];
  ctx.beginPath();
  ctx.moveTo(...P(0, 0));
  ctx.bezierCurveTo(...P(0.25, wide * 1.1), ...P(0.7, wide * 0.9), ...P(1, 0));
  ctx.bezierCurveTo(...P(0.7, -wide * 0.9), ...P(0.25, -wide * 1.1), ...P(0, 0));
  ctx.closePath();
  return P;
}
function paintLeaf(ctx, a, mode, x, y, len, ang, cols, wide = 0.26) {
  const P = leafPath(ctx, x, y, len, ang, wide);
  paint(ctx, a, mode, cols[2], L.leafInk);
  if (mode !== 'fill') return;
  ctx.save();
  leafPath(ctx, x, y, len, ang, wide);
  ctx.clip();
  const g = ctx.createLinearGradient(...P(0.5, wide), ...P(0.5, -wide));
  g.addColorStop(0, flashed(a, cols[3]));
  g.addColorStop(0.5, flashed(a, cols[2]));
  g.addColorStop(1, flashed(a, cols[1]));
  ctx.fillStyle = g;
  ctx.fillRect(x - len * 1.5, y - len * 1.5, len * 3, len * 3);
  line(ctx, [P(0.04, 0), P(0.5, -0.02), P(0.94, 0)], rgbaOf(cols[0], 0.7), len * 0.035);
  for (const u of [0.3, 0.55, 0.78]) line(ctx, [P(u, 0), P(u + 0.12, wide * 0.6)], rgbaOf(cols[3], 0.35), len * 0.025);
  glow(ctx, ...P(0.85, -0.05), len * 0.25, cols[0], 0.5);
  ctx.restore();
  // (its own soft edge, so overlapping leaves read one by one)
  leafPath(ctx, x, y, len, ang, wide);
  ctx.strokeStyle = rgbaOf(L.leafInk, 0.55);
  ctx.lineWidth = len * 0.03;
  ctx.stroke();
}

function blossom2(ctx, a, x, y, r) {
  for (let k = 0; k < 5; k++) {
    const an = (k / 5) * TAU + 0.4;
    ell(ctx, x + Math.cos(an) * r * 0.62, y + Math.sin(an) * r * 0.62, r * 0.5, r * 0.42, an);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.1);
    g.addColorStop(0, flashed(a, L.bloom[2]));
    g.addColorStop(0.6, flashed(a, L.bloom[1]));
    g.addColorStop(1, flashed(a, L.bloom[0]));
    ctx.fillStyle = g;
    ctx.fill();
  }
  ell(ctx, x, y, r * 0.26, r * 0.26);
  ctx.fillStyle = '#ffd860';
  ctx.fill();
}

// ---------- Her robe: a long ivory robe, open down the front, from her shoulders to her ankles in soft gores,
// each hem point led by the nearer leg and lagging on its own spring (the Manor's way: never a rigid bell); its
// hem cut in soft leaf scallops with a fresh-green trim and a few leaves embroidered above it in low contrast;
// open between its front edges over her trousers; its inside, seen behind her legs, a deeper cream ----------
const GORES = 8;
function robeGeo(a, D) {
  const st = a.mo?.rig ?? {};
  const wl = ptOf(a, D, 'torso', [69.8, 87.6]);
  const wr = ptOf(a, D, 'torso', [91.6, 87.6]);
  const kf0 = ptOf(a, D, 'shinF', D.J.kneeF);
  const kn0 = ptOf(a, D, 'shinN', D.J.kneeN);
  const af0 = ptOf(a, D, 'shinF', D.J.ankF);
  const an0 = ptOf(a, D, 'shinN', D.J.ankN);
  // (to mid-calf, so her trousers and root feet show)
  const af = [mix(kf0[0], af0[0], 0.55), mix(kf0[1], af0[1], 0.55)];
  const an = [mix(kn0[0], an0[0], 0.55), mix(kn0[1], an0[1], 0.55)];
  const hemY = Math.max(af[1], an[1]);
  const cx = (af[0] + an[0]) / 2;
  const hw = 10.4 + Math.abs(af[0] - an[0]) * 0.3;
  const P = a.parts ?? {};
  const waist = [];
  const hem = [];
  for (let i = 0; i <= GORES; i++) {
    const u = i / GORES;
    waist.push([mix(wl[0], wr[0], u), mix(wl[1], wr[1], u) + Math.sin(u * Math.PI) * 0.8]);
    const lead = u < 0.5 ? af[0] - cx : an[0] - cx;
    const sw = (st[`alG${i}`] ?? 0) + (u < 0.5 ? P.robeF ?? 0 : P.robeN ?? 0) * Math.sin(u * Math.PI * 0.5 + 0.4);
    hem.push([cx + (u - 0.5) * 2 * hw + lead * 0.3 * Math.sin(u * Math.PI) + sw, hemY + Math.sin(u * Math.PI) * 1.2]);
  }
  return { waist, hem, hemY, cx, hw, top: (wl[1] + wr[1]) / 2 };
}
function hemEdge(ctx, p0, p1, dip = 1.8) {
  ctx.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + dip, p1[0], p1[1]);
}
// a run of gores i0..i1 as one panel (its outer side edges curving out over the hips)
function panelPath(ctx, g, i0, i1) {
  ctx.beginPath();
  ctx.moveTo(...g.waist[i0]);
  if (i0 === 0) ctx.bezierCurveTo(g.waist[0][0] - 3.6, mix(g.waist[0][1], g.hem[0][1], 0.22), g.hem[0][0] + 1.2, mix(g.waist[0][1], g.hem[0][1], 0.6), ...g.hem[0]);
  else ctx.quadraticCurveTo(mix(g.waist[i0][0], g.hem[i0][0], 0.5) + 0.6, mix(g.waist[i0][1], g.hem[i0][1], 0.5), ...g.hem[i0]);
  for (let i = i0; i < i1; i++) hemEdge(ctx, g.hem[i], g.hem[i + 1]);
  const w = g.waist[i1];
  if (i1 === GORES) ctx.bezierCurveTo(g.hem[GORES][0] - 1.2, mix(w[1], g.hem[GORES][1], 0.6), w[0] + 3.6, mix(w[1], g.hem[GORES][1], 0.22), ...w);
  else ctx.quadraticCurveTo(mix(g.hem[i1][0], w[0], 0.5) - 0.6, mix(g.hem[i1][1], w[1], 0.5), ...w);
  for (let i = i1 - 1; i > i0; i--) ctx.lineTo(...g.waist[i]);
  ctx.closePath();
}
function robePanel(ctx, a, mode, g, i0, i1, cols) {
  panelPath(ctx, g, i0, i1);
  paint(ctx, a, mode, cols[1]);
  if (mode !== 'fill') return;
  ctx.save();
  panelPath(ctx, g, i0, i1);
  ctx.clip();
  // (lit toward its crest, deep along the folds between its gores, a soft sheen down each crest)
  const x0 = (g.waist[i0][0] + g.hem[i0][0]) / 2;
  const x1 = (g.waist[i1][0] + g.hem[i1][0]) / 2;
  const gr = ctx.createLinearGradient(x0, 0, x1, 0);
  gr.addColorStop(0, flashed(a, cols[3]));
  gr.addColorStop(0.5, flashed(a, cols[1]));
  gr.addColorStop(0.8, flashed(a, cols[0]));
  gr.addColorStop(1, flashed(a, cols[2]));
  ctx.fillStyle = gr;
  ctx.fillRect(Math.min(x0, x1) - 20, g.top - 4, Math.abs(x1 - x0) + 40, g.hemY - g.top + 10);
  for (let i = i0 + 1; i < i1; i++) {
    const c0 = [g.waist[i][0], g.waist[i][1] + 3];
    const c1 = [g.hem[i][0], g.hem[i][1] - 1];
    line(ctx, [c0, [mix(c0[0], c1[0], 0.5) - 0.4, mix(c0[1], c1[1], 0.5)], c1], rgbaOf(cols[3], 0.45), 0.9);
    line(ctx, [[c0[0] + 1.2, c0[1]], [mix(c0[0], c1[0], 0.5) + 0.9, mix(c0[1], c1[1], 0.5)], [c1[0] + 1.2, c1[1]]], rgbaOf('#ffffff', 0.45), 0.6);
  }
  // the hem deepening; a few embroidered leaves above it in a soft sage, low contrast
  const hg = ctx.createLinearGradient(0, g.hemY - 8, 0, g.hemY + 2);
  hg.addColorStop(0, rgbaOf(cols[3], 0));
  hg.addColorStop(1, rgbaOf(cols[3], 0.45));
  ctx.fillStyle = hg;
  ctx.fillRect(Math.min(x0, x1) - 20, g.hemY - 8, Math.abs(x1 - x0) + 40, 12);
  // (2026-11-29, richer) an embroidered border above the hem: a band a shade deeper between two fine green
  // lines, a vine scrolling along it with tiny leaves and, now and then, a blossom
  const off = (d) => {
    const pts = [];
    for (let i = i0; i <= i1; i++) pts.push([g.hem[i][0], g.hem[i][1] - d]);
    return pts;
  };
  const bandTop = off(5.2);
  const bandBot = off(2);
  ctx.beginPath();
  ctx.moveTo(...bandTop[0]);
  for (const q of bandTop.slice(1)) ctx.lineTo(...q);
  for (const q of bandBot.slice().reverse()) ctx.lineTo(...q);
  ctx.closePath();
  ctx.fillStyle = rgbaOf(cols[2], 0.55);
  ctx.fill();
  line(ctx, bandTop, rgbaOf(L.fresh[2], 0.7), 0.25);
  line(ctx, bandBot, rgbaOf(L.fresh[2], 0.7), 0.25);
  const vp = [];
  const steps = (i1 - i0) * 6;
  for (let k = 0; k <= steps; k++) {
    const u = k / steps;
    const fi = i0 + u * (i1 - i0);
    const j = Math.min(i1 - 1, Math.floor(fi));
    const f = fi - j;
    const x = mix(g.hem[j][0], g.hem[j + 1][0], f);
    const y = mix(g.hem[j][1], g.hem[j + 1][1], f) - 3.6 + Math.sin(u * Math.PI * (i1 - i0) * 2) * 0.9;
    vp.push([x, y]);
  }
  line(ctx, vp, rgbaOf(L.leaf[3], 0.7), 0.22);
  for (let k = 2; k < vp.length - 1; k += 3) {
    leafPath(ctx, vp[k][0], vp[k][1], 1.2, k % 2 ? -0.8 : -2.3, 0.4);
    ctx.fillStyle = rgbaOf(L.leaf[2], 0.8);
    ctx.fill();
  }
  for (let k = 6; k < vp.length - 1; k += 12) blossom2(ctx, a, vp[k][0], vp[k][1], 0.7);
  ctx.restore();
  // the fresh-green trim along the scalloped hem
  ctx.beginPath();
  ctx.moveTo(g.hem[i0][0], g.hem[i0][1] - 0.7);
  for (let i = i0; i < i1; i++) hemEdge(ctx, [g.hem[i][0], g.hem[i][1] - 0.7], [g.hem[i + 1][0], g.hem[i + 1][1] - 0.7]);
  ctx.strokeStyle = flashed(a, L.fresh[2]);
  ctx.lineWidth = 0.6;
  ctx.stroke();
}
// the robe's back and inside, behind her legs (seen through the opening and round her sides)
function robeBack(ctx, a, mode, D) {
  const g = robeGeo(a, D);
  underlayer(ctx, a, mode, g, 0, GORES);
  robePanel(ctx, a, mode, g, 0, GORES, L.inside);
}
// its front: the far side's gores and the near side's, open between them over her trousers; the opening's
// edges turned back in a fresh-green facing
function robeFront(ctx, a, mode, D) {
  const g = robeGeo(a, D);
  underlayer(ctx, a, mode, g, 0, 3);
  underlayer(ctx, a, mode, g, 6, GORES);
  robePanel(ctx, a, mode, g, 0, 3, L.robe);
  robePanel(ctx, a, mode, g, 6, GORES, L.robe);
  if (mode !== 'fill') return;
  // (2026-11-29, "very detailed") along each front edge: a thin rose line of lining at the turn, and a fine
  // embroidered vine with tiny leaves running down the facing
  for (const i of [3, 6]) {
    const sd = i === 3 ? 1 : -1;
    const ed = (k) => [[g.waist[i][0] - sd * k, g.waist[i][1] + 1], [mix(g.waist[i][0], g.hem[i][0], 0.5) - sd * (k + 0.4), mix(g.waist[i][1], g.hem[i][1], 0.5)], [g.hem[i][0] - sd * (k + 0.1), g.hem[i][1] - 0.8]];
    line(ctx, ed(0.05), rgbaOf(L.rose[1], 0.8), 0.3);
    const vp = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const e0 = ed(2.2);
      const p = u < 0.5 ? [mix(e0[0][0], e0[1][0], u * 2), mix(e0[0][1], e0[1][1], u * 2)] : [mix(e0[1][0], e0[2][0], (u - 0.5) * 2), mix(e0[1][1], e0[2][1], (u - 0.5) * 2)];
      vp.push([p[0] + Math.sin(u * Math.PI * 6) * 0.45, p[1]]);
    }
    line(ctx, vp, rgbaOf(L.sage[2], 0.8), 0.18);
    for (let k = 1; k < 12; k += 2) {
      leafPath(ctx, vp[k][0], vp[k][1], 1.1, (k % 4 === 1 ? 0.3 : Math.PI - 0.3) + Math.PI / 2 * 0.4, 0.36);
      ctx.fillStyle = rgbaOf(L.sage[1], 0.85);
      ctx.fill();
    }
  }
  for (const i of [3, 6]) {
    const sd = i === 3 ? 1 : -1;
    line(ctx, [[g.waist[i][0] - sd * 0.5, g.waist[i][1] + 1], [mix(g.waist[i][0], g.hem[i][0], 0.5) - sd * 0.9, mix(g.waist[i][1], g.hem[i][1], 0.5)], [g.hem[i][0] - sd * 0.6, g.hem[i][1] - 0.8]], flashed(a, L.fresh[2]), 1.1);
    line(ctx, [[g.waist[i][0] - sd * 1.1, g.waist[i][1] + 1], [mix(g.waist[i][0], g.hem[i][0], 0.5) - sd * 1.5, mix(g.waist[i][1], g.hem[i][1], 0.5)], [g.hem[i][0] - sd * 1.2, g.hem[i][1] - 0.8]], rgbaOf(L.fresh[0], 0.7), 0.3);
  }
}

// ---------- The rose sash at her waist, a bow at her far hip, its two tails on springs (sashA, sashB) ----------
function sash(ctx, a, mode, D) {
  const W = [];
  for (let i = 0; i <= 8; i++) W.push(ptOf(a, D, 'torso', [mix(69.6, 91.8, i / 8), 87.4 + Math.sin((i / 8) * Math.PI) * 0.8]));
  const up = W.map(([x, y]) => [x, y - 1.3]);
  const dn = W.map(([x, y]) => [x, y + 1.3]);
  ctx.beginPath();
  ctx.moveTo(...up[0]);
  for (const p of up.slice(1)) ctx.lineTo(...p);
  for (const p of dn.slice().reverse()) ctx.lineTo(...p);
  ctx.closePath();
  paint(ctx, a, mode, L.rose[1]);
  if (mode === 'fill') {
    line(ctx, W.map(([x, y]) => [x, y - 0.6]), rgbaOf(L.rose[0], 0.8), 0.35);
    line(ctx, W.map(([x, y]) => [x, y + 0.8]), rgbaOf(L.rose[2], 0.6), 0.3);
  }
  // the bow at her far hip: two round loops, a knot, two tails hanging on their springs
  const b = [W[0][0] + 0.6, W[0][1] + 0.4];
  const P = a.parts ?? {};
  for (const [len, ang, k] of [[8, 1.95 + (P.sashA ?? 0), 0], [6.4, 2.3 + (P.sashB ?? 0), 1]]) {
    const ex = b[0] + Math.cos(ang) * len;
    const ey = b[1] + Math.sin(ang) * len;
    const mx = b[0] + Math.cos(ang - 0.12) * len * 0.5;
    const my = b[1] + Math.sin(ang - 0.12) * len * 0.5;
    smooth(ctx, [[b[0] - 0.8, b[1] - 0.4], [mx - 1, my], [ex - 1, ey], [ex + 0.2, ey + 1], [ex + 1, ey - 0.2], [mx + 1, my], [b[0] + 0.8, b[1] + 0.4]]);
    paint(ctx, a, mode, k ? L.rose[2] : L.rose[1]);
    // (2026-11-29, "very detailed") a little carved acorn charm on a thread at each tail's end
    if (mode === 'fill') {
      // (on the parts rig, charmA / charmB: each swings on its thread about the tail's end)
      const csw = k ? P.charmB ?? 0 : P.charmA ?? 0;
      const tx = ex + 0.1;
      const ty = ey + 0.8;
      const cx2 = tx + Math.sin(csw) * 1.1;
      const cy2 = ty + Math.cos(csw) * 1.1;
      line(ctx, [[tx, ty], [cx2, cy2 - 0.6 * Math.cos(csw)]], flashed(a, L.wood[3]), 0.14);
      ell(ctx, cx2, cy2 + 0.3, 0.5, 0.62);
      ctx.fillStyle = flashed(a, L.wood[1]);
      ctx.fill();
      ell(ctx, cx2, cy2 - 0.25, 0.6, 0.32);
      ctx.fillStyle = flashed(a, L.wood[2]);
      ctx.fill();
      ell(ctx, cx2 - 0.15, cy2 + 0.15, 0.15, 0.2);
      ctx.fillStyle = 'rgba(255,240,210,0.8)';
      ctx.fill();
    }
  }
  for (const [dx, dy, r] of [[-2.3, -1.3, 0.5], [2, -1, -0.5]]) {
    ell(ctx, b[0] + dx, b[1] + dy, 2.2, 1.45, r);
    paint(ctx, a, mode, L.rose[1]);
    if (mode === 'fill') {
      ell(ctx, b[0] + dx * 0.8, b[1] + dy * 0.8 - 0.3, 0.9, 0.45, r);
      ctx.fillStyle = rgbaOf(L.rose[0], 0.7);
      ctx.fill();
    }
  }
  ell(ctx, b[0], b[1], 1, 1);
  paint(ctx, a, mode, L.rose[2]);
}

// ---------- Her bodice and blouse (over the torso, clipped to its outline): an ivory blouse wrapping across
// above her bust in soft folds, a fresh-green piping at its neckline; under the bust a fitted bark-brown
// bodice laced up the front in cream ribbon through brass eyelets; the robe's ivory fronts down her sides,
// their edges turned back in green ----------
function bodice(ctx, a, mode, S, D) {
  if (mode === 'line' || !a.blTorsoPts) return;
  ctx.save();
  bodyPath(ctx, a);
  ctx.clip();
  ctx.fillStyle = flashed(a, L.blouse[1]);
  ctx.fillRect(-500, -500, 1000, 1000);
  ctx.save();
  enter(ctx, a, D, 'chest');
  const cx = 80.7;
  const bg = ctx.createLinearGradient(62, 0, 100, 0);
  bg.addColorStop(0, rgbaOf(L.blouse[3], 0.7));
  bg.addColorStop(0.45, rgbaOf(L.blouse[2], 0));
  bg.addColorStop(0.8, rgbaOf('#ffffff', 0.5));
  bg.addColorStop(1, rgbaOf(L.blouse[3], 0.4));
  ctx.fillStyle = bg;
  ctx.fillRect(50, 50, 62, 50);
  // the blouse's wrap: its near side crossing over the far, soft folds gathering to the cross
  line(ctx, [[cx - 6.4, 66.6], [cx - 1.4, 71.4], [cx + 2.4, 75]], rgbaOf(L.blouse[3], 0.8), 0.45);
  line(ctx, [[cx + 6.6, 66.4], [cx + 2.6, 70.4], [cx - 0.6, 74.6]], rgbaOf(L.blouse[3], 0.55), 0.35);
  for (const k of [-3.6, 3.8]) line(ctx, [[cx + k, 68.4], [cx + k * 0.6, 71.6], [cx + k * 0.3, 74]], rgbaOf(L.blouse[3], 0.4), 0.3);
  // the bust: light on the upper curve, a soft shade beneath
  for (const sd of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + sd * 4, 73);
    ctx.scale(1, 0.7);
    glow(ctx, 0, 0, 3.6, '#ffffff', 0.55);
    ctx.restore();
  }
  // the fitted bodice under the bust, laced up the front
  const bod = () => {
    ctx.beginPath();
    ctx.moveTo(50, 92);
    ctx.lineTo(50, 77.4);
    ctx.bezierCurveTo(cx - 9, 76.4, cx - 4, 79, cx, 77.6);
    ctx.bezierCurveTo(cx + 4, 79, cx + 9, 76.4, 112, 77.4);
    ctx.lineTo(112, 92);
    ctx.closePath();
  };
  bod();
  const bb = ctx.createLinearGradient(66, 0, 96, 0);
  bb.addColorStop(0, flashed(a, L.bark[3]));
  bb.addColorStop(0.55, flashed(a, L.bark[1]));
  bb.addColorStop(0.85, flashed(a, L.bark[0]));
  bb.addColorStop(1, flashed(a, L.bark[2]));
  ctx.fillStyle = bb;
  ctx.fill();
  ctx.save();
  bod();
  ctx.clip();
  for (const k of [-5.6, 5.8]) line(ctx, [[cx + k, 78], [cx + k * 0.8, 88]], rgbaOf(L.bark[3], 0.6), 0.4);
  const ey = [79.4, 82, 84.6];
  for (let i = 0; i < ey.length - 1; i++) {
    line(ctx, [[cx - 1.1, ey[i]], [cx + 1.1, ey[i + 1]]], flashed(a, L.blouse[0]), 0.4);
    line(ctx, [[cx + 1.1, ey[i]], [cx - 1.1, ey[i + 1]]], flashed(a, L.blouse[1]), 0.4);
  }
  for (const y of ey) for (const sd of [-1, 1]) {
    ell(ctx, cx + sd * 1.1, y, 0.36, 0.36);
    ctx.fillStyle = flashed(a, L.brass[1]);
    ctx.fill();
  }
  glow(ctx, cx + 3.4, 80, 4, '#ffffff', 0.15);
  ctx.restore();
  line(ctx, [[cx - 9, 77.1], [cx - 4, 79.3], [cx, 77.9], [cx + 4, 79.3], [cx + 9, 77.1]], rgbaOf(L.bark[3], 0.7), 0.3);
  // the robe's fronts down her sides (ivory, their inner edges turned back in green)
  for (const sd of [-1, 1]) {
    // (a soft lapel from the collar down her side to the waist, never a block over her shoulder)
    const x0 = cx + sd * 13;
    const x1 = cx + sd * 7.4;
    ctx.beginPath();
    ctx.moveTo(x0, 66);
    ctx.quadraticCurveTo(cx + sd * 8.6, 66.4, x1, 67.4);
    ctx.quadraticCurveTo(cx + sd * 7.8, 76, cx + sd * 8.8, 90);
    ctx.lineTo(x0 + sd * 2, 90);
    ctx.closePath();
    const rg = ctx.createLinearGradient(x0, 0, x1, 0);
    rg.addColorStop(0, flashed(a, sd < 0 ? L.robe[3] : L.robe[2]));
    rg.addColorStop(1, flashed(a, sd < 0 ? L.robe[1] : L.robe[0]));
    ctx.fillStyle = rg;
    ctx.fill();
    line(ctx, [[x1, 67.4], [cx + sd * 7.8, 76], [cx + sd * 8.8, 90]], flashed(a, L.fresh[2]), 0.8);
  }
  // the green piping along the blouse's neckline
  line(ctx, [[cx - 6.8, 66.2], [cx - 2, 70], [cx + 2.2, 73.4]], flashed(a, L.fresh[2]), 0.45);
  line(ctx, [[cx + 6.9, 66], [cx + 3, 69.4]], flashed(a, L.fresh[2]), 0.45);
  ctx.restore();
  ctx.restore();
}

// ---------- Her arms: bare, a light armlet of small leaves round the upper arm; below the elbow her arm turns
// softly to living bark toward the hand (one smooth gradient, no lines) ----------
function sleeve(ctx, a, mode, D, side) {
  const sh = a.blShapes?.[`arm${side}`];
  if (!sh) return;
  const n = sh.pts.length;
  let ke = 0;
  let bd = Infinity;
  sh.pts.forEach((p, i) => {
    const d = Math.hypot(p[0] - sh.el[0], p[1] - sh.el[1]);
    if (d < bd) {
      bd = d;
      ke = i;
    }
  });
  // the bark on the forearm, painted over its skin
  if (mode === 'fill') {
    const pts = sh.pts.slice(Math.max(0, ke - 1), n);
    if (pts.length > 1) {
      const e0 = pts[0];
      const e1 = pts[pts.length - 1];
      const C = side === 'F' ? L.bark[2] : L.bark[1];
      const g = ctx.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
      g.addColorStop(0, rgbaOf(C, 0));
      g.addColorStop(0.35, rgbaOf(C, 0.3));
      g.addColorStop(0.75, rgbaOf(C, 0.85));
      g.addColorStop(1, rgbaOf(C, 0.95));
      ctx.save();
      ctx.beginPath();
      D.skin.tubePath(ctx, pts, sh.wl.slice(Math.max(0, ke - 1), n).map((w) => w + 0.1));
      ctx.fillStyle = a.flash > 0 ? flashed(a, C) : g;
      ctx.fill();
      // (its sheen down the lit side, soft, never stripes)
      const lit = ctx.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
      lit.addColorStop(0, rgbaOf(L.bark[0], 0));
      lit.addColorStop(0.7, rgbaOf(L.bark[0], side === 'N' ? 0.45 : 0.25));
      line(ctx, pts.slice(0, pts.length - 1).map(([x, y]) => [x + 0.5, y]), lit, 0.8);
      ctx.restore();
    }
  }
  // (no sleeve: her arm bare, a light armlet of small leaves round the upper arm)
  const ai = Math.max(1, Math.round(ke * 0.55));
  const e = sh.pts[ai];
  const p0 = sh.pts[Math.max(0, ai - 2)];
  const ang = Math.atan2(e[1] - p0[1], e[0] - p0[0]);
  const hw = sh.wl[ai] / 2 + 0.2;
  if (mode === 'fill') line(ctx, [[e[0] - Math.sin(ang) * -hw, e[1] + Math.cos(ang) * -hw], [e[0] - Math.sin(ang) * hw, e[1] + Math.cos(ang) * hw]], flashed(a, L.fresh[3]), 0.6);
  for (let k = 0; k < 3; k++) {
    const v = (k / 2 - 0.5) * 2;
    const x = e[0] - Math.sin(ang) * v * hw * 0.8;
    const y = e[1] + Math.cos(ang) * v * hw * 0.8;
    paintLeaf(ctx, a, mode, x, y, 2.8, ang + v * 0.4, k % 2 ? L.fresh : L.leaf, 0.36);
  }
}

// ---------- Her flowing sleeves (2026-11-29, "Alder looks kinda plain"): long sheer sage sleeves from the
// shoulder, close over the upper arm and flaring past the elbow into a wide bell that hangs below her forearm
// (its drape swinging on the parts rig, sleeveF / sleeveN); her bark forearm faintly through the gauze; the
// bell's edge cut in small leaf scallops trimmed in fresh green ----------
function flowSleeve(ctx, a, mode, D, side) {
  const sh = a.blShapes?.[`arm${side}`];
  if (!sh) return;
  const n = sh.pts.length;
  let ke = 0;
  let bd = Infinity;
  sh.pts.forEach((p, i) => {
    const d = Math.hypot(p[0] - sh.el[0], p[1] - sh.el[1]);
    if (d < bd) {
      bd = d;
      ke = i;
    }
  });
  const end = Math.max(ke + 2, n - 2);
  const P = sh.pts.slice(0, end + 1);
  const m = P.length;
  const near = side === 'N';
  const sw = a.parts?.[`sleeve${side}`] ?? 0;
  // its two edges along the arm: the upper close, the lower dropping into the bell past the elbow
  const up = [];
  const lo = [];
  for (let i = 0; i < m; i++) {
    const p0 = P[Math.max(0, i - 1)];
    const p1 = P[Math.min(m - 1, i + 1)];
    const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
    const nx = -(p1[1] - p0[1]) / l;
    const ny = (p1[0] - p0[0]) / l;
    const u = Math.max(0, (i - ke) / Math.max(1, m - 1 - ke));
    const w = sh.wl[i] / 2 + 0.9 + u * 2.2;
    up.push([P[i][0] + nx * w, P[i][1] + ny * w]);
    const q = [P[i][0] - nx * w, P[i][1] - ny * w];
    // (the bell hangs down in the world, whatever the arm's angle, swinging)
    lo.push([q[0] + sw * u * u * 3, q[1] + u ** 1.4 * 7.4]);
  }
  const hem = [];
  const eU = up[m - 1];
  const eL = lo[m - 1];
  for (let k = 0; k <= 4; k++) hem.push([mix(eU[0], eL[0], k / 4), mix(eU[1], eL[1], k / 4)]);
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(...up[0]);
    for (const p of up.slice(1)) ctx.lineTo(...p);
    for (let k = 0; k < 4; k++) {
      const a0 = hem[k];
      const a1 = hem[k + 1];
      const d = [a1[0] - a0[0], a1[1] - a0[1]];
      const l = Math.hypot(...d) || 1;
      ctx.quadraticCurveTo((a0[0] + a1[0]) / 2 + (d[1] / l) * 1.2, (a0[1] + a1[1]) / 2 - (d[0] / l) * 1.2, ...a1);
    }
    for (const p of lo.slice().reverse()) ctx.lineTo(...p);
    ctx.closePath();
  };
  shape();
  paint(ctx, a, mode, near ? L.gauze[1] : L.gauze[2]);
  if (mode !== 'fill') return;
  // (sheer: its fill let a little of the arm through, its folds falling into the bell)
  ctx.save();
  ctx.globalAlpha *= 0.78;
  shape();
  const g = ctx.createLinearGradient(...P[0], eL[0], eL[1]);
  g.addColorStop(0, flashed(a, L.gauze[0]));
  g.addColorStop(0.5, flashed(a, near ? L.gauze[1] : L.gauze[2]));
  g.addColorStop(1, flashed(a, L.gauze[2]));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.save();
  shape();
  ctx.clip();
  for (const k of [0.3, 0.6, 0.85]) {
    const i0 = Math.round(mix(ke, m - 1, 0.1));
    line(ctx, [[mix(up[i0][0], lo[i0][0], k), mix(up[i0][1], lo[i0][1], k)], [mix(eU[0], eL[0], k), mix(eU[1], eL[1], k)]], rgbaOf(L.gauze[3], 0.4), 0.45);
  }
  line(ctx, up.map(([x, y]) => [x, y + 0.6]), rgbaOf('#ffffff', near ? 0.5 : 0.25), 0.8);
  ctx.restore();
  // its scalloped edge: fresh-green trim and a row of tiny leaves
  ctx.beginPath();
  ctx.moveTo(...hem[0]);
  for (let k = 0; k < 4; k++) {
    const a0 = hem[k];
    const a1 = hem[k + 1];
    const d = [a1[0] - a0[0], a1[1] - a0[1]];
    const l = Math.hypot(...d) || 1;
    ctx.quadraticCurveTo((a0[0] + a1[0]) / 2 + (d[1] / l) * 1.2, (a0[1] + a1[1]) / 2 - (d[0] / l) * 1.2, ...a1);
  }
  ctx.strokeStyle = flashed(a, L.fresh[2]);
  ctx.lineWidth = 0.5;
  ctx.stroke();
  for (let k = 0; k < 4; k++) {
    const c = [(hem[k][0] + hem[k + 1][0]) / 2, (hem[k][1] + hem[k + 1][1]) / 2];
    leafPath(ctx, c[0], c[1], 1.5, Math.atan2(eL[1] - eU[1], eL[0] - eU[0]) - Math.PI / 2, 0.4);
    ctx.fillStyle = flashed(a, L.fresh[2]);
    ctx.fill();
  }
}

// ---------- Her capelet: a short cape of sage over her shoulders from the collar, its hem cut in leaf scallops
// trimmed in fresh green with a vine embroidered above it, parted a little at the front; it sways on the parts
// rig (capelet) ----------
function capelet(ctx, a, mode, D) {
  ctx.save();
  enter(ctx, a, D, 'chest');
  const cx = 80.7;
  const sw = a.parts?.capelet ?? 0;
  const N = 9;
  const hemPt = (u) => {
    const x = cx + (u - 0.5) * 2 * 17.4 + sw * Math.sin(u * Math.PI) * 1.4;
    return [x, 72.6 + Math.abs(u - 0.5) * 2.4 - Math.sin(u * Math.PI) * 0.6];
  };
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(cx - 6.6, 64.2);
    ctx.quadraticCurveTo(cx - 13, 64.8, ...hemPt(0));
    for (let k = 0; k < N; k++) {
      const p0 = hemPt(k / N);
      const p1 = hemPt((k + 1) / N);
      if (k === Math.floor(N / 2)) {
        // (the parting at the front: a small V)
        ctx.lineTo(cx + 1, 69.4);
        ctx.lineTo(...p1);
        continue;
      }
      ctx.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 1.8, ...p1);
    }
    ctx.quadraticCurveTo(cx + 13, 64.8, cx + 6.6, 64.2);
    ctx.quadraticCurveTo(cx, 66, cx - 6.6, 64.2);
    ctx.closePath();
  };
  shape();
  paint(ctx, a, mode, L.sageCloth[1]);
  if (mode === 'fill') {
    ctx.save();
    shape();
    ctx.clip();
    const g = ctx.createLinearGradient(cx - 18, 0, cx + 18, 0);
    g.addColorStop(0, flashed(a, L.sageCloth[3]));
    g.addColorStop(0.55, flashed(a, L.sageCloth[1]));
    g.addColorStop(0.82, flashed(a, L.sageCloth[0]));
    g.addColorStop(1, flashed(a, L.sageCloth[2]));
    ctx.fillStyle = g;
    ctx.fillRect(cx - 20, 60, 40, 16);
    // soft folds falling from the collar
    for (const k of [-11, -6, 5, 10]) line(ctx, [[cx + k * 0.55, 65.4], [cx + k * 0.85, 69], [cx + k, 72.4]], rgbaOf(L.sageCloth[3], 0.45), 0.55);
    // the embroidered vine above the hem
    const vp = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      const p = hemPt(u);
      vp.push([p[0], p[1] - 2.2 + Math.sin(u * Math.PI * 10) * 0.4]);
    }
    line(ctx, vp, rgbaOf(L.fresh[1], 0.7), 0.2);
    for (let k = 1; k < 24; k += 3) {
      leafPath(ctx, vp[k][0], vp[k][1], 1.1, k % 2 ? -0.6 : -2.5, 0.4);
      ctx.fillStyle = rgbaOf(L.fresh[1], 0.8);
      ctx.fill();
    }
    ctx.restore();
    // the fresh-green trim along the scallops
    ctx.beginPath();
    ctx.moveTo(...hemPt(0));
    for (let k = 0; k < N; k++) {
      const p0 = hemPt(k / N);
      const p1 = hemPt((k + 1) / N);
      if (k === Math.floor(N / 2)) {
        ctx.moveTo(...p1);
        continue;
      }
      ctx.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 1.8 - 0.5, ...p1);
    }
    ctx.strokeStyle = flashed(a, L.fresh[2]);
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Her train: the robe's back running on behind her along the floor, tapering, its end trailing off
// into roots that curl (train: it sways) ----------
function robeTrain(ctx, a, mode, D) {
  const g = robeGeo(a, D);
  const b0 = g.hem[0];
  const sw = a.parts?.train ?? 0;
  const gy = -0.2;
  const tip = [b0[0] - 6 - sw * 1.6, gy - 0.4];
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(b0[0] + 2.4, b0[1] - 7);
    ctx.bezierCurveTo(b0[0] - 1.6, b0[1] - 1, tip[0] + 1.6, gy - 3.4, tip[0], tip[1] - 1);
    ctx.quadraticCurveTo(tip[0] - 0.6, gy, tip[0] + 2.4, gy);
    ctx.lineTo(b0[0] + 4, gy);
    ctx.quadraticCurveTo(b0[0] + 4, b0[1] + 1, b0[0] + 6, b0[1] - 2);
    ctx.closePath();
  };
  // its roots first, curling off the tip along the floor
  for (const [dx, len, cu] of [[0, 3.6, 1], [2.4, 2.6, 0.6]]) {
    const r0 = [tip[0] + dx + 1, gy - 0.6];
    ctx.beginPath();
    ctx.moveTo(r0[0] + 1, gy - 1.6);
    ctx.quadraticCurveTo(r0[0] - len * 0.5, gy - 1.2, r0[0] - len, gy - 0.8 - cu);
    ctx.quadraticCurveTo(r0[0] - len - 0.9, gy - 1.6 - cu * 1.4, r0[0] - len - 0.3, gy - 2.2 - cu * 1.6);
    ctx.quadraticCurveTo(r0[0] - len + 0.2, gy - 0.4, r0[0] - len * 0.5, gy + 0.1);
    ctx.lineTo(r0[0] + 1.2, gy);
    ctx.closePath();
    paint(ctx, a, mode, L.bark[2], L.barkInk);
  }
  shape();
  paint(ctx, a, mode, L.inside[1]);
  if (mode !== 'fill') return;
  ctx.save();
  shape();
  ctx.clip();
  const gr = ctx.createLinearGradient(b0[0], 0, tip[0], 0);
  gr.addColorStop(0, flashed(a, L.inside[1]));
  gr.addColorStop(0.7, flashed(a, L.inside[2]));
  gr.addColorStop(1, flashed(a, L.bark[1]));
  ctx.fillStyle = gr;
  ctx.fillRect(tip[0] - 4, b0[1] - 6, b0[0] - tip[0] + 12, 12);
  line(ctx, [[b0[0] - 1, b0[1]], [mix(b0[0], tip[0], 0.6), gy - 1.6], [tip[0] + 1, gy - 1]], rgbaOf(L.inside[3], 0.5), 0.6);
  ctx.restore();
}
// the robe's rose underlayer: petal scallops peeking below the hem of a run of gores
function underlayer(ctx, a, mode, g, i0, i1) {
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(g.hem[i0][0], g.hem[i0][1] - 1.4);
    for (let i = i0; i < i1; i++) {
      const p0 = g.hem[i];
      const p1 = g.hem[i + 1];
      const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 2.6];
      ctx.quadraticCurveTo((p0[0] + mid[0]) / 2, mid[1] + 0.6, ...mid);
      ctx.quadraticCurveTo((mid[0] + p1[0]) / 2, mid[1] + 0.6, p1[0], p1[1] + 2.2);
    }
    ctx.lineTo(g.hem[i1][0], g.hem[i1][1] - 1.4);
    ctx.closePath();
  };
  path();
  paint(ctx, a, mode, L.rose[0]);
  if (mode !== 'fill') return;
  ctx.save();
  path();
  ctx.clip();
  const ug = ctx.createLinearGradient(0, g.hemY - 1, 0, g.hemY + 4);
  ug.addColorStop(0, flashed(a, L.rose[1]));
  ug.addColorStop(1, flashed(a, L.rose[0]));
  ctx.fillStyle = ug;
  ctx.fillRect(Math.min(g.hem[i0][0], g.hem[i1][0]) - 4, g.hemY - 3, Math.abs(g.hem[i1][0] - g.hem[i0][0]) + 8, 9);
  ctx.restore();
}

// ---------- A slow ring of leaves round her (her presence): leaves drifting on a tilted ring about her waist,
// those behind her drawn behind, those in front in front; glowing pollen motes among them (orbit: how strong)
// ----------
function orbitLeaves(ctx, a, mode, D, front) {
  if (mode !== 'fill') return;
  const k = clamp(a.parts?.orbit ?? 1, 0, 3);
  if (k < 0.05) return;
  const t = a.t ?? 0;
  const c = ptOf(a, D, 'torso', [80.7, 84]);
  for (let i = 0; i < 8; i++) {
    const vis = clamp(4 + 4 * k - i, 0, 1);
    if (vis <= 0) continue;
    const th = t * 0.45 + (i / 8) * TAU;
    // (drawn in both layers, cross-fading as it passes her sides, so it never pops from one to the other)
    const wf = clamp(0.5 + Math.sin(th) * 3, 0, 1);
    const x = c[0] + Math.cos(th) * 24;
    const y = c[1] + Math.sin(th) * 6 - 6 + Math.sin(t * 1.2 + i) * 1.6;
    ctx.save();
    ctx.globalAlpha *= vis * (front ? 0.95 * wf : 0.7 * (1 - wf));
    paintLeaf(ctx, a, 'fill', x, y, 3.2, th + Math.PI / 2 + Math.sin(t + i) * 0.5, i % 2 ? L.fresh : L.leaf, 0.36);
    ctx.restore();
  }
  // pollen: small warm glowing motes on a wider, slower ring
  for (let i = 0; i < 10; i++) {
    const th = -t * 0.3 + (i / 10) * TAU + i * 0.3;
    const wf = clamp(0.5 + Math.sin(th) * 3, 0, 1);
    const x = c[0] + Math.cos(th) * 28;
    const y = c[1] + Math.sin(th) * 8 - 14 + Math.sin(t * 0.9 + i * 1.7) * 6;
    const al = (0.35 + 0.3 * Math.sin(t * 2 + i)) * Math.min(1, k) * (front ? wf : 1 - wf);
    glow(ctx, x, y, 2, '#fff4b0', al * 0.6);
    ell(ctx, x, y, 0.35, 0.35);
    ctx.fillStyle = `rgba(255,252,220,${Math.max(0, al).toFixed(2)})`;
    ctx.fill();
  }
}

// ---------- Hands: every finger rigged (her own hands) ----------
const HAND_SHAPES = {
  relaxed: { c: [0.25, 0.15, 0.2, 0.26, 0.34], s: 0 },
  open: { c: [0, 0, 0, 0, 0], s: 1 },
  fist: { c: [1, 1, 1, 1, 1], s: -0.4 },
  point: { c: [0.85, 0, 1, 1, 1], s: -0.2 },
  grip: { c: [0.7, 0.78, 0.84, 0.88, 0.92], s: -0.3 },
  limp: { c: [0.15, 0.3, 0.35, 0.4, 0.45], s: 0.25 },
  rub: { c: [0.3, 0.45, 0.55, 0.62, 0.7], s: -0.2 },
};
function handTargets(m, a, dead, posed) {
  const test = m.handTest;
  if (test) return typeof test === 'string' ? { F: test, N: test } : test;
  if (dead) return { F: 'limp', N: 'limp' };
  if ((a.hurtAgo ?? 9) < 0.5) return { F: 'open', N: 'grip' };
  if (posed) return posed;
  return { F: 'relaxed', N: 'grip' };
}
function handRig(m, a, st, dt, dead, posed) {
  const tg = handTargets(m, a, dead, posed);
  const out = {};
  for (const side of ['F', 'N']) {
    const sh = HAND_SHAPES[tg[side]] ?? HAND_SHAPES.relaxed;
    const c = [];
    for (let i = 0; i < 5; i++) {
      const k = i === 0 ? 60 : 64 + i * 12;
      c.push(clamp(spring(st, `alH${side}${i}`, sh.c[i], k, 2 * Math.sqrt(k) * 0.72, dt), -0.05, 1.05));
    }
    out[side] = { c, s: spring(st, `alHs${side}`, sh.s, 120, 2 * Math.sqrt(120) * 0.75, dt) };
  }
  a.alHands = out;
}
function digit(ctx, kx, ky0, ang, len, w0, w1, curl) {
  const x0 = kx - Math.sin(ang) * w0 * 0.45;
  const y0 = ky0 - Math.cos(ang) * w0 * 0.45;
  const th1 = curl * 1.4;
  const th2 = th1 + curl * 1.65;
  const seg1 = len * 0.55 * Math.cos(th1);
  const seg2 = len * 0.45 * Math.cos(th2);
  const root = w0 * 0.45;
  const ext = root + Math.max(w0 * 0.8, seg1 + Math.max(0, seg2));
  const wt = mix(w1, w0 * 0.98, clamp(curl * 1.3, 0, 1));
  const dx = Math.sin(ang);
  const dy = Math.cos(ang);
  const nx = dy;
  const ny = -dx;
  const bendK = 0.08 + 0.22 * Math.sin(clamp(curl, 0, 1) * Math.PI);
  const pts = [];
  const N = 10;
  const along = (u, sd) => {
    const w = mix(w0, wt, u) / 2;
    const bend = u * u * ext * bendK;
    return [x0 + dx * ext * u - nx * bend + nx * w * sd, y0 + dy * ext * u - ny * bend + ny * w * sd];
  };
  for (let i = 0; i <= N; i++) pts.push(along(i / N, 1));
  const tip = [x0 + dx * ext - nx * ext * bendK, y0 + dy * ext - ny * ext * bendK];
  const ta = Math.atan2(ny, nx);
  for (let i = 1; i < 12; i++) {
    const t = ta + (Math.PI * i) / 12;
    pts.push([tip[0] + (Math.cos(t) * wt) / 2, tip[1] + (Math.sin(t) * wt) / 2]);
  }
  for (let i = N; i >= 0; i--) pts.push(along(i / N, -1));
  const ba = ta + Math.PI;
  for (let i = 1; i < 12; i++) {
    const t = ba + (Math.PI * i) / 12;
    pts.push([x0 + (Math.cos(t) * w0) / 2, y0 + (Math.sin(t) * w0) / 2]);
  }
  ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
  const sm = root + Math.max(0, seg1) * 0.98;
  return { tip, ext, dx, dy, mid: [x0 + dx * sm, y0 + dy * sm] };
}
const DIGITS = [
  { x: 0.47, len: 0.78, w: 0.41, ang: 0.07 },
  { x: 0.16, len: 0.86, w: 0.42, ang: 0.02 },
  { x: -0.16, len: 0.8, w: 0.42, ang: -0.03 },
  { x: -0.48, len: 0.64, w: 0.39, ang: -0.1 },
];
function handInfo(a, side) {
  const hs = a.blShapes?.[`hand${side}`];
  if (!hs) return null;
  const hd = a.alHands?.[side] ?? { c: HAND_SHAPES.relaxed.c, s: 0 };
  const [cx, cy] = hs.c;
  const r = hs.r * 1.04;
  return { hs, hd, cx, cy, r, ky: cy + r * 0.05 };
}
// An owl's talon at a gloved fingertip: short, curved, dark, peeking past the glove; hidden once the finger
// folds into the palm.
function talonPath(ctx, info, w) {
  const [tx, ty] = info.tip;
  const dx = info.dx;
  const dy = info.dy;
  const nx = dy;
  const ny = -dx;
  const b = w * 0.24;
  const L0 = w * 0.55;
  const p0 = [tx - dx * w * 0.1 + nx * b, ty - dy * w * 0.1 + ny * b];
  const p1 = [tx - dx * w * 0.1 - nx * b, ty - dy * w * 0.1 - ny * b];
  const tip = [tx + dx * L0 - nx * w * 0.22, ty + dy * L0 - ny * w * 0.22];
  ctx.moveTo(...p0);
  ctx.bezierCurveTo(tx + dx * L0 * 0.5 + nx * b * 1.05, ty + dy * L0 * 0.5 + ny * b * 1.05, tip[0] + nx * b * 0.5, tip[1] + ny * b * 0.5, ...tip);
  ctx.bezierCurveTo(tip[0] - nx * b * 0.3, tip[1] - ny * b * 0.3, tx + dx * L0 * 0.4 - nx * b * 1.1, ty + dy * L0 * 0.4 - ny * b * 1.1, ...p1);
  ctx.closePath();
  return { tip, nx, ny };
}
function glove(ctx, a, mode, side) {
  const H = handInfo(a, side);
  if (!H) return;
  const { hs, hd, cx, cy, r, ky } = H;
  ctx.save();
  ctx.transform(...hs.M);
  const sp = hd.s;
  const fist = clamp((hd.c[1] + hd.c[2] + hd.c[3] + hd.c[4]) / 4, 0, 1);
  const palm = () => {
    const kb = r * (0.08 + fist * 0.08);
    ctx.moveTo(cx - r * 0.5, cy - r * 0.92);
    ctx.bezierCurveTo(cx - r * 0.72, cy - r * 0.6, cx - r * 0.76, cy - r * 0.15, cx - r * 0.64, ky - r * 0.02);
    ctx.quadraticCurveTo(cx, ky + kb, cx + r * 0.64, ky - r * 0.02);
    ctx.bezierCurveTo(cx + r * 0.76, cy - r * 0.15, cx + r * 0.68, cy - r * 0.62, cx + r * 0.5, cy - r * 0.92);
    ctx.closePath();
  };
  const fingerAt = (i) => {
    const f = DIGITS[i];
    return { x: cx + f.x * r * (1 + sp * 0.12), y: ky - Math.abs(f.x) * r * 0.08, ang: f.ang * (1 + sp * 2.2) + sp * f.x * 0.25, len: f.len * r, w: f.w * r, curl: hd.c[i + 1] };
  };
  const finger = (i) => {
    const f = fingerAt(i);
    return digit(ctx, f.x, f.y, f.ang, f.len, f.w, f.w * 0.9, f.curl);
  };
  const tc = hd.c[0];
  const thumb = () => digit(ctx, cx + r * 0.5, cy - r * 0.4, mix(0.75 + sp * 0.25, -0.55, clamp(tc, 0, 1)), r * 0.64 * (1 - tc * 0.12), r * 0.46, r * 0.4, tc * 0.35);
  const order = [3, 2, 1, 0];
  const pieces = [...order.map((i) => () => finger(i)), thumb, palm];
  const col = side === 'F' ? L.leather[2] : L.leather[1];
  const clawOn = () => false;
  const clawW = (n) => (n < 4 ? fingerAt(order[n]).w : r * 0.46);
  if (mode === 'line') {
    ctx.beginPath();
    for (const p of pieces) p();
    paint(ctx, a, mode, col);
    for (let n = 0; n < 5; n++) {
      ctx.beginPath();
      const info = pieces[n]();
      if (!clawOn(n)) continue;
      ctx.beginPath();
      talonPath(ctx, info, clawW(n));
      paint(ctx, a, mode, '#3a3038', '#2a2228', LW * 0.8);
    }
    ctx.restore();
    return;
  }
  for (let n = 0; n < pieces.length; n++) {
    ctx.beginPath();
    const info = pieces[n]();
    paint(ctx, a, mode, col);
    ctx.save();
    ctx.beginPath();
    pieces[n]();
    ctx.clip();
    if (n === 5) {
      glow(ctx, cx + r * 0.1, cy - r * 0.15, r * 0.7, L.leather[0], 0.5);
      glow(ctx, cx - r * 0.7, cy + r * 0.2, r * 0.9, L.leather[3], 0.4);
      ctx.restore();
      continue;
    }
    const f = n < 4 ? fingerAt(order[n]) : null;
    const b0 = f ? [f.x, f.y] : [cx + r * 0.5, cy - r * 0.4];
    const w = f ? f.w : r * 0.46;
    const cu = f ? f.curl : tc;
    const nx = info.dy;
    const ny = -info.dx;
    line(ctx, [[b0[0] - nx * w * 0.42, b0[1] - ny * w * 0.42], [info.tip[0] - nx * w * 0.4, info.tip[1] - ny * w * 0.4]], rgbaOf(L.leather[3], 0.55), r * 0.07);
    line(ctx, [[b0[0] + nx * w * 0.12 + info.dx * r * 0.08, b0[1] + ny * w * 0.12 + info.dy * r * 0.08], [mix(b0[0], info.tip[0], 0.75) + nx * w * 0.12, mix(b0[1], info.tip[1], 0.75) + ny * w * 0.12]], rgbaOf(L.leather[0], 0.6), r * 0.05);
    glow(ctx, b0[0] + r * 0.03, b0[1] - r * 0.04, r * 0.16, L.leather[0], 0.5);
    if (f && cu > 0.25) {
      const k = clamp((cu - 0.25) * 2, 0, 1);
      line(ctx, [[info.mid[0] - nx * w * 0.35, info.mid[1] - ny * w * 0.35], [info.mid[0] + nx * w * 0.35, info.mid[1] + ny * w * 0.35]], rgbaOf(L.leather[3], 0.5 * k), r * 0.045);
    }
    ctx.restore();
    if (clawOn(n)) {
      ctx.beginPath();
      const cl = talonPath(ctx, info, w);
      ctx.fillStyle = flashed(a, '#3a3038');
      ctx.fill();
      line(ctx, [[info.tip[0] + cl.nx * w * 0.08, info.tip[1] + cl.ny * w * 0.08], [mix(info.tip[0], cl.tip[0], 0.6), mix(info.tip[1], cl.tip[1], 0.6)]], 'rgba(200,190,220,0.6)', w * 0.06);
    }
  }
  ctx.restore();
}

// ---------- The Heart Seed (her signature, in her near hand): a big acorn-shaped seed, its cap carved wood in
// overlapping scales with a blossom on top, its body pale gold-green glowing from within (a bright core, fine
// veins), a sprout of two leaves and a curling tendril rising from the cap that unfurls on the parts rig
// (sprout); it lifts off her palm (seed) and its light (glow) falls warm on her ----------
function heartSeed(ctx, a, mode) {
  const H = handInfo(a, 'N');
  if (!H) return;
  const { hs, cx, cy, r } = H;
  const P = a.parts ?? {};
  ctx.save();
  ctx.transform(...hs.M);
  const M = ctx.getTransform();
  let turn = Math.atan2(M.c, M.a);
  if (-M.b * Math.sin(turn) + M.d * Math.cos(turn) < 0) turn += Math.PI;
  ctx.translate(cx, cy + r * 0.1);
  ctx.rotate(turn);
  const k = r * 2.1;
  heldMark(ctx, a, 'heartSeed', 'up', [0, 0], [0, -k * 1.3 - (P.seed ?? 0) * r * 0.5]);
  ctx.translate(0, -k * 1.3 - (P.seed ?? 0) * r * 0.5);
  const gl = Math.max(0, P.glow ?? 1);
  const t = a.t ?? 0;
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(-k * 0.82, -k * 0.2);
    ctx.bezierCurveTo(-k * 0.95, k * 0.6, -k * 0.4, k * 1.15, 0, k * 1.25);
    ctx.bezierCurveTo(k * 0.4, k * 1.15, k * 0.95, k * 0.6, k * 0.82, -k * 0.2);
    ctx.closePath();
  };
  const cap = () => {
    ctx.beginPath();
    ctx.moveTo(-k * 0.98, -k * 0.1);
    ctx.bezierCurveTo(-k * 1.04, -k * 0.7, -k * 0.5, -k * 0.98, 0, -k);
    ctx.bezierCurveTo(k * 0.5, -k * 0.98, k * 1.04, -k * 0.7, k * 0.98, -k * 0.1);
    ctx.quadraticCurveTo(0, k * 0.16, -k * 0.98, -k * 0.1);
    ctx.closePath();
  };
  const sp = clamp(P.sprout ?? 0.6, 0, 1.4);
  const stemTop = [k * 0.1, -k * (1.05 + 0.7 * sp)];
  if (mode === 'line') {
    body();
    paint(ctx, a, mode, L.seed[1]);
    cap();
    paint(ctx, a, mode, L.wood[1], L.barkInk);
    ctx.restore();
    return;
  }
  // its light round it: a warm halo about the seed itself (it used to light everything within seven seeds of it,
  // her face washed out white whenever she held it near: 2026-11-30, the player, "mother alder face get heavily
  // lit up bug"; a stronger glow in a cast grows the halo a little, never over her face)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, k * 0.4, k * (2.4 + 0.9 * Math.min(1.6, Math.max(0.4, gl))), L.seed[2], 0.16 * Math.min(1.6, Math.max(0.4, gl)));
  ctx.restore();
  // the body: glowing gold-green, a bright core, fine veins
  body();
  const g = ctx.createRadialGradient(-k * 0.2, k * 0.3, 0, 0, k * 0.4, k * 1.3);
  g.addColorStop(0, flashed(a, L.seed[0]));
  g.addColorStop(0.45, flashed(a, L.seed[1]));
  g.addColorStop(1, flashed(a, L.seed[3]));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  body();
  ctx.clip();
  glow(ctx, 0, k * 0.45, k * 0.8, '#ffffff', 0.55 * Math.min(1.5, gl) + 0.08 * Math.sin(t * 2.4));
  for (const sd of [-1, 0, 1]) line(ctx, [[sd * k * 0.2, -k * 0.1], [sd * k * 0.45, k * 0.5], [sd * k * 0.2, k * 1.1]], rgbaOf(L.seed[3], 0.35), k * 0.04);
  line(ctx, [[k * 0.5, 0], [k * 0.62, k * 0.5], [k * 0.36, k * 0.95]], rgbaOf('#ffffff', 0.6), k * 0.08);
  ctx.restore();
  // the cap: carved wood in overlapping rounded scales, lit along its top
  cap();
  const cg = ctx.createLinearGradient(0, -k, 0, k * 0.1);
  cg.addColorStop(0, flashed(a, L.wood[0]));
  cg.addColorStop(1, flashed(a, L.wood[2]));
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.save();
  cap();
  ctx.clip();
  for (const [yy, n] of [[-0.75, 3], [-0.45, 4], [-0.16, 5]]) {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * k * 0.42;
      ctx.beginPath();
      ctx.ellipse(x, yy * k, k * 0.24, k * 0.16, 0, 0, Math.PI);
      ctx.strokeStyle = rgbaOf(L.wood[3], 0.7);
      ctx.lineWidth = k * 0.05;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, yy * k - k * 0.04, k * 0.2, k * 0.1, 0, Math.PI * 1.1, Math.PI * 1.9);
      ctx.strokeStyle = rgbaOf(L.wood[0], 0.6);
      ctx.lineWidth = k * 0.04;
      ctx.stroke();
    }
  }
  ctx.restore();
  // the sprout: a stem up from the cap, two round leaves, a tendril curling, unfurling with `sprout`
  line(ctx, [[0, -k * 0.95], [k * 0.06, mix(-k * 0.95, stemTop[1], 0.5)], stemTop], flashed(a, L.fresh[3]), k * 0.12);
  for (const sd of [-1, 1]) {
    paintLeaf(ctx, a, 'fill', stemTop[0], stemTop[1], k * (0.55 + 0.25 * sp), -Math.PI / 2 + sd * (0.6 + 0.5 * sp), L.fresh, 0.42);
  }
  const tc = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const an = -Math.PI / 2 + 0.4 + u * 4.6 * sp;
    const rr = k * 0.5 * (1 - u * 0.7);
    tc.push([stemTop[0] + k * 0.1 + Math.cos(-Math.PI / 2 + 0.4) * k * 0.2 * u + Math.cos(an) * rr * u, stemTop[1] + k * 0.1 + Math.sin(an) * rr * u]);
  }
  line(ctx, tc, flashed(a, L.fresh[2]), k * 0.05);
  // a tiny blossom where the stem meets the cap
  blossom2(ctx, a, -k * 0.34, -k * 0.92, k * 0.26);
  ctx.restore();
}

// ---------- Her trousers: wide and flowing, bark brown, from her hips to her ankles, gathered at the ankle into
// a fresh-green band; soft folds down them ----------
function trousers(ctx, a, mode, D, side) {
  const lg = a.blShapes?.[`leg${side}`];
  if (!lg) return;
  const { pts, wl } = lg;
  const n = pts.length;
  const W = pts.map((p, i) => wl[i] * 1.2 + (i / (n - 1)) ** 1.5 * 6.4);
  const near = side === 'N';
  const P2 = pts.slice(0, n - 1);
  const W2 = W.slice(0, n - 1);
  D.skin.tubePath(ctx, P2, W2);
  paint(ctx, a, mode, near ? L.bark[1] : L.bark[2]);
  const e1 = P2[P2.length - 1];
  const e0 = P2[P2.length - 2];
  const dl = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) || 1;
  const dx = (e1[0] - e0[0]) / dl;
  const dy = (e1[1] - e0[1]) / dl;
  const cw = W2[W2.length - 1] * 0.62;
  const band = () => {
    const hw = cw * 0.5;
    const pa = (u, v) => [e1[0] - dy * u * hw + dx * v, e1[1] + dx * u * hw + dy * v];
    ctx.beginPath();
    ctx.moveTo(...pa(-1, -0.8));
    ctx.lineTo(...pa(1, -0.8));
    ctx.quadraticCurveTo(...pa(1.14, 0), ...pa(1, 0.8));
    ctx.lineTo(...pa(-1, 0.8));
    ctx.quadraticCurveTo(...pa(-1.14, 0), ...pa(-1, -0.8));
    ctx.closePath();
  };
  if (mode !== 'fill') {
    band();
    paint(ctx, a, mode, L.fresh[2]);
    return;
  }
  ctx.save();
  D.skin.tubePath(ctx, P2, W2);
  ctx.clip();
  const C = near ? [L.bark[3], L.bark[1], L.bark[0]] : [L.bark[3], L.bark[2], L.bark[1]];
  const g = ctx.createLinearGradient(e1[0] - dy * cw, e1[1] + dx * cw, e1[0] + dy * cw, e1[1] - dx * cw);
  g.addColorStop(0, flashed(a, C[0]));
  g.addColorStop(0.55, flashed(a, C[1]));
  g.addColorStop(0.85, flashed(a, C[2]));
  g.addColorStop(1, flashed(a, C[1]));
  ctx.fillStyle = g;
  ctx.fillRect(-500, -500, 1000, 1000);
  // soft folds falling to the gathered ankle
  for (const k of [-0.35, 0.25]) {
    const q = P2.slice(Math.round(n * 0.35)).map(([x, y], i, arr) => [x - dy * W2[Math.round(n * 0.35) + i] * k, y]);
    ctx.save();
    ctx.filter = `blur(${(0.6 * Math.hypot(ctx.getTransform().a, ctx.getTransform().b)).toFixed(1)}px)`;
    line(ctx, q, rgbaOf(L.bark[3], 0.35), 1.2);
    line(ctx, q.map(([x, y]) => [x + 1.1, y]), rgbaOf(L.bark[0], 0.2), 0.9);
    ctx.restore();
  }
  ctx.restore();
  band();
  ctx.fillStyle = flashed(a, L.fresh[2]);
  ctx.fill();
  ctx.save();
  band();
  ctx.clip();
  line(ctx, [[e1[0] - dx * 0.3 - dy * cw * 0.5, e1[1] - dy * 0.3 + dx * cw * 0.5], [e1[0] - dx * 0.3 + dy * cw * 0.5, e1[1] - dy * 0.3 - dx * cw * 0.5]], rgbaOf(L.fresh[0], 0.7), 0.3);
  // (2026-11-29, "very detailed") tiny leaves embroidered along the band
  for (let k = -2; k <= 2; k++) {
    const q = [e1[0] - dy * cw * 0.2 * k + dx * 0.2, e1[1] + dx * cw * 0.2 * k + dy * 0.2];
    leafPath(ctx, q[0], q[1], 0.9, Math.atan2(dy, dx) + Math.PI / 2 + (k % 2 ? 0.5 : -0.5), 0.4);
    ctx.fillStyle = rgbaOf(L.fresh[3], 0.8);
    ctx.fill();
  }
  ctx.restore();
}
// ---------- Her feet: bare, her skin turned to smooth bark, the toes running on into small roots that spread
// and curl along the ground (roots: + reaching longer); a tuft of moss at the ankle ----------
function rootFoot(ctx, a, mode, D, side) {
  const fs0 = a.blShapes?.[`foot${side}`];
  if (!fs0) return;
  ctx.save();
  ctx.transform(...fs0.M);
  const c = fs0.pts.reduce((acc, p) => [acc[0] + p[0] / fs0.pts.length, acc[1] + p[1] / fs0.pts.length], [0, 0]);
  const xs = fs0.pts.map((p) => p[0]);
  const ys = fs0.pts.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const bot = Math.max(...ys);
  const len = x1 - x0;
  const reach = 1 + (a.parts?.roots ?? 0) * 0.4;
  smooth(ctx, fs0.pts);
  paint(ctx, a, mode, side === 'F' ? L.bark[2] : L.bark[1], L.barkInk);
  // the roots: from the toes forward and from the heel back, each tapering and curling up at its tip
  const roots = [[x1 - len * 0.1, 1, len * 0.9, 0.5], [x1 - len * 0.3, 1, len * 0.6, 0.9], [x0 + len * 0.15, -1, len * 0.7, 0.7]];
  for (const [rx, sd, rl, curl] of roots) {
    const L2 = rl * reach;
    const tip = [rx + sd * L2, bot - 0.3];
    ctx.beginPath();
    ctx.moveTo(rx - sd * 1.2, bot - 1.6);
    ctx.quadraticCurveTo(rx + sd * L2 * 0.5, bot - 0.9, tip[0], tip[1] - curl * 0.8);
    ctx.quadraticCurveTo(tip[0] + sd * 0.8, tip[1] - curl * 1.6, tip[0] + sd * 0.2, tip[1] - curl * 2.1);
    ctx.quadraticCurveTo(tip[0] - sd * 0.1, tip[1] - 0.2, rx + sd * L2 * 0.5, bot + 0.2);
    ctx.quadraticCurveTo(rx, bot + 0.2, rx + sd * 1.2, bot - 0.6);
    ctx.closePath();
    paint(ctx, a, mode, L.bark[2], L.barkInk);
  }
  if (mode === 'fill') {
    ctx.save();
    smooth(ctx, fs0.pts);
    ctx.clip();
    const g = ctx.createLinearGradient(0, Math.min(...ys), 0, bot);
    g.addColorStop(0, rgbaOf(L.bark[0], 0.5));
    g.addColorStop(1, rgbaOf(L.bark[3], 0.4));
    ctx.fillStyle = g;
    ctx.fillRect(x0 - 2, Math.min(...ys) - 2, len + 4, bot - Math.min(...ys) + 4);
    ctx.restore();
    // a tuft of moss at the ankle
    for (let k = 0; k < 4; k++) {
      ell(ctx, c[0] - len * 0.15 + k * len * 0.12, Math.min(...ys) + 0.4 - (k % 2) * 0.4, 1, 0.7);
      ctx.fillStyle = flashed(a, k % 2 ? L.moss[0] : L.moss[1]);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- Falling leaves (her ambient effect, behind her): fixed slots, each its own path, fading in as the
// count rises (leaves) so a changing count never moves a leaf ----------
function fallingLeaves(ctx, a, mode, D) {
  if (mode !== 'fill') return;
  const k = clamp(a.parts?.leaves ?? 1, 0, 3);
  if (k < 0.05) return;
  const t = a.t ?? 0;
  const top = ptOf(a, D, 'torso', [80.7, 40]);
  for (let i = 0; i < 12; i++) {
    const vis = clamp(3 * k - i, 0, 1);
    if (vis <= 0) continue;
    const ph = (t * 0.09 + i * 0.2 + ((i * 0.37) % 0.13)) % 1;
    const al = Math.min(1, ph * 6, (1 - ph) * 5) * vis;
    const x = top[0] + (((i * 0.618) % 1) - 0.5) * 70 + Math.sin(t * 1.3 + i * 2.1) * 5;
    const y = top[1] - 10 + ph * (Math.abs(top[1]) + 14);
    ctx.save();
    ctx.globalAlpha *= al * 0.9;
    paintLeaf(ctx, a, 'fill', x, y, 3.4, t * (1.4 + (i % 3) * 0.5) + i, i % 2 ? L.fresh : L.leaf, 0.34);
    ctx.restore();
  }
}

// ---------- Her throat: the robe's ivory collar standing up behind her neck and out onto her shoulders, its
// edge in fresh green (her head sits on it); a wooden locket carved with a blossom on a cord (locket) ----------
function collar(ctx, a, mode) {
  const nk = a.blShapes?.neck;
  if (!nk) return;
  const n = nk.pts.length - 1;
  const p = nk.pts[Math.round(n * 0.12)];
  const q = nk.pts[Math.round(n * 0.12) + 1];
  const an = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const hw = nk.wl[Math.round(n * 0.4)] / 2 + 1.4;
  ctx.save();
  ctx.translate(...p);
  ctx.rotate(an + Math.PI / 2);
  // (x across the throat, y down it)
  const col = () => smooth(ctx, [[-hw * 1.2, -6.4], [hw * 1.2, -6.4], [hw * 1.45, -3.6], [hw * 2.1, -1.6], [hw * 2.5, -0.4], [hw * 1.3, -0.2], [0, -1], [-hw * 1.3, -0.2], [-hw * 2.5, -0.4], [-hw * 2.1, -1.6], [-hw * 1.45, -3.6]]);
  col();
  paint(ctx, a, mode, L.robe[1]);
  if (mode === 'fill') {
    ctx.save();
    col();
    ctx.clip();
    const g = ctx.createLinearGradient(-hw * 2.6, 0, hw * 2.6, 0);
    g.addColorStop(0, flashed(a, L.robe[3]));
    g.addColorStop(0.6, flashed(a, L.robe[1]));
    g.addColorStop(0.85, flashed(a, L.robe[0]));
    g.addColorStop(1, flashed(a, L.robe[2]));
    ctx.fillStyle = g;
    ctx.fillRect(-hw * 3, -8, hw * 6, 10);
    ctx.restore();
    line(ctx, [[-hw * 1.2, -6.3], [-hw * 1.45, -3.6], [-hw * 2.1, -1.6], [-hw * 2.5, -0.4]], flashed(a, L.fresh[2]), 0.45);
    line(ctx, [[hw * 1.2, -6.3], [hw * 1.45, -3.6], [hw * 2.1, -1.6], [hw * 2.5, -0.4]], flashed(a, L.fresh[2]), 0.45);
    // (2026-11-29, "very detailed") a blossom pinned where the collar meets her near shoulder
    blossom2(ctx, a, hw * 1.9, -2.4, 0.9);
    // the locket on its cord, swinging a little
    const sw = a.parts?.locket ?? 0;
    ctx.save();
    ctx.translate(0, -3);
    ctx.rotate(sw);
    line(ctx, [[-hw * 0.8, -1.4], [0, 4.2], [hw * 0.8, -1.4]], flashed(a, L.wood[3]), 0.2);
    ell(ctx, 0, 5.4, 1.1, 1.25);
    const lg = ctx.createRadialGradient(-0.35, 5, 0, 0, 5.4, 1.3);
    lg.addColorStop(0, flashed(a, L.wood[0]));
    lg.addColorStop(1, flashed(a, L.wood[2]));
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.strokeStyle = flashed(a, L.wood[3]);
    ctx.lineWidth = 0.25;
    ctx.stroke();
    blossom2(ctx, a, 0, 5.4, 0.6);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- The neck, shaded round ----------
function neckShade(ctx, a, mode) {
  const nk = a.blShapes?.neck;
  if (!nk || mode !== 'fill' || !nk.outline) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(...nk.outline[0]);
  for (const q of nk.outline.slice(1)) ctx.lineTo(...q);
  ctx.closePath();
  ctx.clip('nonzero');
  const body = a.blTorsoPts;
  if (body) {
    ctx.beginPath();
    ctx.rect(-4000, -4000, 8000, 8000);
    ctx.moveTo(...body[0]);
    for (const p of body.slice(1)) ctx.lineTo(...p);
    ctx.closePath();
    ctx.clip('evenodd');
  }
  const M0 = ctx.getTransform();
  const n = nk.pts.length - 1;
  const top = nk.pts[n];
  const bot = nk.pts[0];
  const d = [top[0] - bot[0], top[1] - bot[1]];
  const Ld = Math.hypot(...d) || 1;
  const nx = -d[1] / Ld;
  const ny = d[0] / Ld;
  const side = (k, u) => {
    const i = Math.round(u * n);
    const p = nk.pts[i];
    return [p[0] + nx * nk.wl[i] * 0.5 * k, p[1] + ny * nk.wl[i] * 0.5 * k];
  };
  for (const k of [-1, 1]) {
    const a0 = side(k * 0.6, 0.3);
    const a1 = side(k * 0.62, 1);
    const g = ctx.createLinearGradient(a0[0], a0[1], a1[0], a1[1]);
    g.addColorStop(0, rgbaOf(L.skin[2], 0));
    g.addColorStop(0.35, rgbaOf(L.skin[3], k < 0 ? 0.4 : 0.24));
    g.addColorStop(1, rgbaOf(L.skin[3], k < 0 ? 0.4 : 0.24));
    ctx.save();
    ctx.filter = `blur(${(nk.wl[n] * 0.12 * Math.hypot(M0.a, M0.b)).toFixed(1)}px)`;
    line(ctx, [a0, side(k * 0.64, 0.62), a1], g, nk.wl[n] * 0.3);
    ctx.restore();
  }
  ctx.save();
  const chin = side(0, 0.82);
  ctx.translate(chin[0], chin[1]);
  ctx.scale(1, 0.55);
  glow(ctx, 0, 0, nk.wl[n] * 1.05, L.skin[2], 0.6);
  ctx.restore();
  ctx.restore();
}

// ---------- Her parts rig (every loose piece by name, each on its own spring; bossart/parts.js says how to drive
// them). Angles in radians about the part's own root, + clockwise on screen unless the doc says otherwise. ----------
export const AL_PARTS = makeParts({
  earL: { k: 120, z: 0.35, min: -0.5, max: 0.5, doc: 'left leaf ear; - lifts it, + droops it' },
  earR: { k: 120, z: 0.35, min: -0.5, max: 0.5, doc: 'right leaf ear; + lifts it, - droops it' },
  sideL: { k: 70, z: 0.4, min: -0.22, max: 0.22, doc: 'left long side lock about her temple' },
  sideR: { k: 70, z: 0.4, min: -0.22, max: 0.22, doc: 'right long side lock about her temple' },
  fringe: { k: 90, z: 0.45, min: -0.18, max: 0.18, doc: 'crown and fringe about the top of her head' },
  backHair: { k: 50, z: 0.4, min: -0.14, max: 0.14, doc: 'the long hair down her back about her crown' },
  crown: { k: 80, z: 0.4, min: -0.4, max: 0.4, doc: 'the twig crown tilting on her head' },
  robeF: { k: 30, z: 0.4, min: -8, max: 8, doc: "the robe's far half swinging, units sideways at the hem" },
  robeN: { k: 30, z: 0.4, min: -8, max: 8, doc: "the robe's near half swinging, units sideways at the hem" },
  sashA: { k: 40, z: 0.35, min: -0.8, max: 0.8, doc: "the sash bow's long tail" },
  sashB: { k: 46, z: 0.35, min: -0.8, max: 0.8, doc: "the sash bow's short tail" },
  locket: { k: 50, z: 0.3, min: -0.6, max: 0.6, doc: 'the locket swinging on its cord' },
  seed: { k: 30, z: 0.5, min: -2, max: 3, doc: 'the Heart Seed lifting off her palm (+ up)' },
  sprout: { k: 16, z: 0.8, min: 0, max: 1.4, rest: 0.6, doc: "the seed's sprout unfurling (0 a bud, 1 open)" },
  glow: { k: 24, z: 0.7, min: 0, max: 3, rest: 1, doc: 'the seed light strength (1 normal)' },
  roots: { k: 18, z: 0.6, min: -1, max: 3, doc: 'the roots at her feet reaching (+ longer), for root attacks' },
  leaves: { k: 12, z: 0.9, min: 0, max: 3, rest: 1, doc: 'how many leaves fall round her (1 normal)' },
  charmA: { k: 26, z: 0.22, min: -1, max: 1, doc: "the acorn charm on the sash's long tail swinging" },
  charmB: { k: 30, z: 0.22, min: -1, max: 1, doc: "the acorn charm on the sash's short tail swinging" },
  sleeveF: { k: 26, z: 0.3, min: -1.5, max: 1.5, doc: "the far sleeve's bell swinging, + forward" },
  sleeveN: { k: 26, z: 0.3, min: -1.5, max: 1.5, doc: "the near sleeve's bell swinging, + forward" },
  capelet: { k: 34, z: 0.35, min: -1.5, max: 1.5, doc: 'the capelet swaying, units sideways at its hem' },
  train: { k: 18, z: 0.4, min: -2, max: 2, doc: 'the train swaying behind her along the floor' },
  braid: { k: 40, z: 0.3, min: -0.4, max: 0.4, doc: 'her flower braid swinging about her temple' },
  orbit: { k: 14, z: 0.9, min: 0, max: 3, rest: 1, doc: 'the ring of leaves and pollen round her (1 normal)' },
});

// ---------- Her casts (world/alder.js) ----------
// Each cast's own pose (m.castPose), her season turns (m.phaseAt: Summer's bloom, gathering Elder Yomogi up as
// she holds on, letting him go) and a scene's own moves by the same names (m.cine.act.move).
// ('count': a scene's only, her entrance: data/scenes.js hollow_alder)
const CASTS = ['pat', 'sow', 'leaves', 'hum', 'rings', 'tuck', 'bow', 'cradle', 'reach', 'release', 'hush', 'bloom', 'gather', 'letgo', 'count'];
const SCENE_POSES = new Set(CASTS);
// (her fight idle's shape, where her casts start and end; and her cradle, Elder Yomogi held at her chest)
const READY = { shN: -40, elN: -84, hwN: 8, shF: 14, elF: -24, head: 6, chest: 1 };
const HOLD = { shN: -50, elN: -86, hwN: 4, reachN: 1.5, shF: -40, elF: -96, reachF: 1, tilt: 2, head: 10, chest: 2 };
// (one pose eased into another)
const A = (pa, pb, k) => {
  const o = {};
  for (const key of new Set([...Object.keys(pa), ...Object.keys(pb)])) o[key] = mix(pa[key] ?? 0, pb[key] ?? 0, k);
  return o;
};

// ---------- Pose ----------
function jolt(m, a, st, dt) {
  const walk = clamp(a.walkW ?? 0, 0, 1);
  const U = a.tkalderU ?? 0;
  const prev = st.alJU ?? U;
  st.alJU = U;
  let kick = 0;
  if (walk > 0.25 && Math.floor(U * 2) !== Math.floor(prev * 2)) kick += 2.4 * walk;
  const hurt = a.hurtAgo ?? 9;
  if (hurt < (st.alJH ?? 9) - 0.02) kick += 5;
  st.alJH = hurt;
  st.alJV = (st.alJV ?? 0) + kick;
  return clamp(spring(st, 'alJ', 0, 120, 9, dt), -1, 1);
}
// Her idle act (only while calm), the Manor's way: named beats in a 26 s loop, each with its own pose, face
// and parts. tend: the seed lifted to her face, breathed on, its sprout unfurling, her smile; doze: her head
// sinking, eyes closing, the seed dimming, her crown tipping; wake: a slow blink up; hum: eyes closed, a slow
// sway, more leaves falling.
const BEATS = [
  { name: 'tend', t0: 1, len: 6.4 },
  { name: 'doze', t0: 9, len: 6.6 },
  { name: 'hum', t0: 18, len: 6 },
];
function idleAct(m, a, go, q, w, t, goal, st) {
  const lu = (t + (m.uid % 7) * 3.7) % 26;
  const cur = BEATS.find((b) => lu >= b.t0 && lu < b.t0 + b.len);
  if (!cur || w < 0.05) return;
  const u = lu - cur.t0;
  const k = hold(u, 0, 0.6, cur.len - 0.7, cur.len) * w;
  if (cur.name === 'tend') {
    const lift = hold(u, 0.4, 1.4, 4.8, 5.8);
    go({ shN: -14 - 34 * lift, elN: -70 - 46 * lift, hwN: 10, head: -4 + 6 * lift, tilt: 1.4 * lift }, k);
    goal.seed += 1.4 * lift * k;
    goal.glow += 0.9 * lift * k;
    goal.sprout += 0.6 * hold(u, 1.8, 3.4, 5.4, 6) * k;
    if (k > 0.5) q.face = u < 1.6 ? 'serene' : u < 2.6 ? 'asleep' : 'smile';
  } else if (cur.name === 'doze') {
    const sink = hold(u, 0.3, 2.4, 5.2, 5.8);
    const wake = hold(u, 5.2, 5.5, 6.2, 6.6);
    go({ head: 12 * sink, tilt: 2 * sink, chest: 3 * sink, elN: -64 }, k);
    goal.glow -= 0.5 * sink * k;
    goal.crown += 0.16 * sink * k;
    goal.earL += 0.25 * sink * k;
    goal.earR -= 0.25 * sink * k;
    if (k > 0.3) q.face = wake > 0.4 ? 'waking' : sink > 0.8 ? 'asleep' : sink > 0.3 ? 'drowsy' : 'serene';
  } else {
    const sw = Math.sin(u * 1.6);
    go({ tilt: sw * 3, head: -3 + sw * 2, chest: sw * 1.2 }, k);
    goal.leaves += 1 * k;
    if (k > 0.5) q.face = 'asleep';
    if (k > 0.5) q.mouth = Math.sin(u * 3) > 0 ? 'say-m' : 'say-o';
  }
}
function pose(m, a, out) {
  const st = (a.mo.rig ??= {});
  const dt = clamp(a.dt ?? 0, 0, 0.05);
  const t = a.t ?? 0;
  const now = a.now ?? t;
  const dead = m.hp <= 0;
  const hurt = (a.hurtAgo ?? 9) < 0.45;
  const q = { face: 'serene', jig: 0, sway: 0 };
  a.al = q;
  const walk = clamp(a.walkW ?? 0, 0, 1);
  const fighting = !dead && (m.fightTest || (m.aggroUntil ?? 0) > now || now - (m.attackAt ?? -99) < 4 || (a.hurtAgo ?? 9) < 3 || Boolean(m.cast) || Boolean(m.castTest));
  const fwant = fighting ? 1 - walk * 0.7 : 0;
  st.alFW = Number.isFinite(st.alFW) ? st.alFW + clamp(fwant - st.alFW, -dt * 1.6, dt * 1.2) : fwant;
  const fw = e2(st.alFW);
  const calm = (1 - walk) * (dead ? 0 : 1) * (1 - fw);
  const go = (p, k) => {
    if (k > 0.001) for (const [ch, v] of Object.entries(p)) out[ch] = (out[ch] ?? 0) + (v - (out[ch] ?? 0)) * k;
  };
  const br = Math.sin(t * 1.1);
  let hands = null;
  const ap = a.ph ?? { antic: 0, strike: 0 };
  const goal = { seed: Math.sin(t * 1.6) * 0.4, glow: 1, sprout: 0.6, crown: 0, earL: 0, earR: 0, leaves: 1, roots: 0 };
  // Out of a fight: serene and upright, the Heart Seed held before her in her near hand, her far hand resting;
  // a slow breath; her idle act over it
  go({ shF: 8, elF: -14, shN: -14 + br * 1.2, elN: -70, hwN: 10, head: -2 + br * 0.8, chest: -br * 0.5, tilt: -1 }, calm);
  idleAct(m, a, go, q, calm, t, goal, st);
  // Walking: slow and stately, the seed held close, her robe trailing
  go({ shN: -20, elN: -76, shF: 10, elF: -16, head: -2 }, walk * (dead ? 0 : 1));
  // Fight idle (her lullaby fight, 2026-11-30): asleep on her feet and troubled, the Heart Seed held at her
  // heart, her far hand keeping time to the song she hums; a slow rocking sway, a tree in the wind; now and then
  // she tosses in her sleep: her head rolling, her shoulders lifting, a restless frown, then settling
  if (fw > 0.01) {
    const fb = t * (TAU / 3.4);
    const sw = Math.sin(fb);
    const beat = Math.sin(fb * 2);
    const lt = (t + (m.uid % 5) * 1.7) % 7.3;
    const toss = hold(lt, 0, 0.25, 0.7, 1.2);
    const roll = Math.sin(lt * 6.5) * toss;
    go({ ...READY, shN: READY.shN + sw * 3, elN: READY.elN - beat * 6, hwN: READY.hwN + beat * 6, shF: READY.shF + beat * 10, elF: READY.elF - beat * 8, tilt: sw * 2.2, head: READY.head - sw * 2 - toss * 3, chest: READY.chest + sw * 0.6, turnC: sw * 0.05, neckR: -sw * 3 + roll * 7, shrugN: toss * 2.5, shrugF: toss * 2.5 }, fw);
    q.face = toss > 0.35 ? 'restless' : 'troubled';
    hands = { F: 'relaxed', N: 'grip' };
    goal.glow += 0.2 * fw;
    goal.seed += 0.6 * fw;
    goal.roots += 0.3 * fw + toss * 0.8 * fw;
    goal.leaves += 0.4 * fw;
  }
  // The basic attack: she lifts the seed high, then brings it down; the roots answer at her feet
  if (!dead && ap.antic > 0.01) {
    go({ shN: -130, elN: -30, shF: -110, elF: -30, tilt: -5, head: -8 }, ap.antic);
    q.face = 'stern';
    goal.glow += 0.4 * ap.antic;
  }
  if (!dead && ap.strike > 0.01) {
    go({ shN: -30, elN: -10, shF: -20, elF: -10, tilt: 6, head: 4 }, ap.strike);
    q.face = 'stern';
    goal.roots += 2.4 * ap.strike;
    goal.glow += 0.5 * ap.strike;
  }
  // ---------- Her casts and her season turns (2026-11-30): each its own pose on its own weight, each weight on its
  // own soft spring (a pose arrives with a small sway and leaves slowly, as a tree moves; one never swaps under
  // another still fading). Each: a breath in, the beat, a settle. She sings with her eyes shut, asleep, singing her
  // lullaby; she opens them only to look on the tank tenderly, to plead and when she lets go. ----------
  const Wt = (key, g0, k = 26, zz = 0.74) => spring(st, `alW_${key}`, g0, k, 2 * Math.sqrt(k) * zz, dt);
  const pg = {};
  const addPg = (k, v) => {
    pg[k] = (pg[k] ?? 0) + v;
  };
  let castWant = null;
  let ccu = 0;
  if (!dead && m.cast && m.castPose) {
    castWant = m.castPose;
    ccu = clamp((now - m.cast.t0) / Math.max(0.2, m.cast.dur), 0, 1);
  } else if (!dead && m.phaseAt != null && now - m.phaseAt < 1.8) {
    castWant = m.letGo != null && now - m.letGo < 1.8 ? 'letgo' : m.holding && now - m.holding.at < 1.8 ? 'gather' : 'bloom';
    ccu = (now - m.phaseAt) / 1.8;
  } else if (!dead && m.castTest) {
    castWant = m.castTest;
    ccu = (((now * 0.3) % 1) + 1) % 1;
  } else if (!dead && m.cine?.act && SCENE_POSES.has(m.cine.act.move) && now >= m.cine.act.at && now < m.cine.act.at + m.cine.act.dur + (m.cine.act.hold ?? 0)) {
    castWant = m.cine.act.move;
    ccu = Math.min(1, (now - m.cine.act.at) / Math.max(0.2, m.cine.act.dur));
  }
  // her cradle: whenever she holds Elder Yomogi, her arms round him at her chest, rocking him (under her casts).
  // Sing Her to Sleep (world/alder.js): each line sung back to her loosens her arms a little and draws a little
  // smile out of her (m.holding.sung, lineAt); a stone missed and she clutches him tight, shoulders up, head
  // bowed over him, restless (missAt)
  const hw = Wt('hold', m.holding && !dead ? 1 : 0, 18, 0.8);
  st.alHoldW = hw;
  if (hw > 0.01) {
    const rock = Math.sin(t * 1.7);
    const H = m.holding;
    const squeeze = H?.missAt != null ? hold(now - H.missAt, 0, 0.18, 0.7, 1.4) : 0;
    const eased = H?.lineAt != null ? hold(now - H.lineAt, 0, 0.3, 0.6, 1.3) : 0;
    const loose = Wt('loose', clamp((H?.sung ?? st.alSung ?? 0) / 4, 0, 1), 14, 0.9);
    if (H) st.alSung = H.sung ?? 0;
    go({ ...HOLD, shN: HOLD.shN + loose * 6, elN: HOLD.elN + rock * 4 - squeeze * 14 + loose * 10, elF: HOLD.elF - squeeze * 10, tilt: HOLD.tilt + rock * 1.5 + squeeze * 2, head: HOLD.head + rock * 2 + squeeze * 4 - eased * 5, chest: HOLD.chest + squeeze * 2, shrugN: squeeze * 3, shrugF: squeeze * 3, turnC: rock * 0.05, neckR: -rock * 3 + eased * 6 }, clamp(hw, 0, 1));
    hands = { F: 'open', N: 'grip' };
    addPg('glow', 0.1 * hw + 0.4 * eased);
    addPg('sprout', 0.4 * eased);
    if (hw > 0.5) q.face = squeeze > 0.3 ? 'restless' : eased > 0.3 ? 'smile' : loose >= 0.45 ? 'tender' : 'worried';
  }
  let castFace = null;
  let castMouth = null;
  for (const name of CASTS) {
    const w = castWant === name ? Wt(`c_${name}`, 1, 24, 0.72) : Wt(`c_${name}`, 0, 11, 0.9);
    if (Math.abs(w) < 0.002) continue;
    const wk = clamp(w, 0, 1.12);
    const u = castWant === name ? ccu : 1;
    let P = null;
    let f = null;
    let h = null;
    let mo = null;
    // (her near arm does the big gestures, the Heart Seed in its hand, its light leading them; her far arm, hidden
    // behind her whenever it reaches forward, swings back for balance where it shows)
    if (name === 'pat') {
      // There, There: the Heart Seed lifted high, then her near arm lowered slowly in a long arc toward the tank
      // as she leans in to them (its light pats them: render/alder/looks.js), her eyes opening a little, tender;
      // two soft pats at the last
      const up = e2(u / 0.3);
      const down = e2((u - 0.3) / 0.45);
      const pats = u > 0.78 ? Math.sin(((u - 0.78) / 0.2) * TAU * 2) * (1 - e2((u - 0.96) / 0.04)) : 0;
      P = A(A(READY, { shN: -150, elN: -30, hwN: 6, shF: 30, elF: -20, tilt: -3, head: -5, chest: -2, turnC: 0.1, neckR: 6 }, up), { shN: -72, elN: -12, hwN: 14, shF: 26, elF: -24, tilt: 9, waist: 4, head: 8, chest: 3, turnC: 0.06, x: 0.012, neckR: 4 }, down);
      P.elN -= pats * 12;
      P.hwN += pats * 8;
      P.chest += pats * 1.2;
      P.head += pats;
      f = 'tender';
      h = { F: 'relaxed', N: 'grip' };
      addPg('glow', 0.3 * wk);
      addPg('sleeveN', 0.6 * down * wk);
      addPg('earL', 0.15 * wk);
      addPg('earR', -0.15 * wk);
    } else if (name === 'sow') {
      // Seed Sowing: the Heart Seed drawn in to her chest as she turns in over it, gathering its light; then flung
      // out in a long sowing arc, up and over, her body turning out with it, up on her toes, her far arm swinging
      // back; a second, smaller toss
      const gather = e2(u / 0.3) * (1 - e2((u - 0.3) / 0.12));
      const fling = e2((u - 0.34) / 0.3);
      const toss2 = hold(u, 0.72, 0.8, 0.86, 0.96);
      P = A({ ...READY, shN: -20, elN: -122, hwN: 4, shF: -10, elF: -60, turnC: -0.2, tilt: 3, head: 9, drop: 0.012 }, { shN: -126, elN: -10, hwN: -6, shF: 56, elF: -14, turnC: 0.3, turnP: 0.1, tilt: -3, head: -6, x: 0.01, toeN: 6 }, fling);
      P.shN += toss2 * 34;
      P.elN -= toss2 * 30;
      f = 'sing';
      h = { F: fling > 0.2 ? 'open' : 'relaxed', N: 'grip' };
      addPg('glow', (0.6 * gather + 0.15) * wk);
      addPg('orbit', 1.2 * fling * wk);
      addPg('sprout', 0.4 * wk);
      addPg('sleeveN', 0.8 * fling * wk);
      addPg('seed', 0.8 * fling * wk);
    } else if (name === 'leaves') {
      // Falling Leaves: her arms raised high and wide like boughs, the seed up front, her far arm up behind, on her
      // toes, swaying side to side in a slow wind: the leaves let go
      const rise = e2(u / 0.35);
      const sway = Math.sin((u - 0.3) * TAU * 1.6) * hold(u, 0.3, 0.45, 0.85, 1);
      P = A(READY, { shN: -164, elN: -20, shF: 128, elF: 12, lift: 0.022, toeN: 5, toeF: 5, head: -10, chest: -3, shrugF: 3, shrugN: 3 }, rise);
      Object.assign(P, { shN: P.shN - sway * 8, elN: P.elN + sway * 10, shF: P.shF + sway * 10, elF: P.elF - sway * 10, head: P.head + sway * 3, tilt: sway * 4, turnC: sway * 0.08 });
      f = 'sing';
      h = { F: 'open', N: 'grip' };
      addPg('leaves', 2.2 * rise * wk);
      addPg('orbit', 0.8 * wk);
      addPg('crown', 0.1 * sway * wk);
      addPg('sleeveF', 0.8 * sway * wk);
      addPg('sleeveN', -0.8 * sway * wk);
    } else if (name === 'hum') {
      // Sing Along: a breath in, her chest and shoulders lifting, head back; then she sings: the Heart Seed held
      // out on her open palm to the one she sings to, inviting them in, swaying with the song
      const breath = hold(u, 0, 0.18, 0.22, 0.34);
      const sing = e2((u - 0.22) / 0.25);
      const sw = Math.sin((u - 0.22) * TAU * 1.4) * sing;
      P = { ...READY, chest: -4 * breath - sing, shrugN: 3 * breath, shrugF: 3 * breath, head: -8 * breath - 4 * sing + sw * 2, shN: mix(READY.shN, -80, sing) + sw * 4, elN: mix(READY.elN, -34, sing), hwN: -10 * sing, shF: 20 * sing, elF: -30, tilt: sw * 3 - 1, turnC: 0.08 * sing, neckR: sw * 4 };
      f = 'sing';
      h = { F: 'relaxed', N: 'grip' };
      addPg('glow', (0.4 * sing + 0.2 * breath) * wk);
      addPg('sprout', 0.4 * sing * wk);
      addPg('orbit', 0.6 * sing * wk);
      addPg('seed', 0.6 * sing * wk);
    } else if (name === 'rings') {
      // Growth Rings: up on her toes, her arms lifting out wide, front and back; then she sinks onto her heels and
      // presses the seed down toward the floor, head bowed: her roots spread and the rings of new wood grow from her
      // feet
      const rise = e2(u / 0.4) * (1 - e2((u - 0.5) / 0.15));
      const press = e2((u - 0.5) / 0.2);
      P = A(A(READY, { shN: -100, elN: -18, shF: 86, elF: -8, lift: 0.03, toeN: 8, toeF: 8, head: -8, chest: -3, shrugF: 3, shrugN: 3 }, rise), { shN: -26, elN: -10, hwN: 22, shF: 34, elF: -8, drop: 0.012, head: 10, chest: 4, tilt: 4, waist: 3 }, press);
      f = 'sing';
      h = { F: 'open', N: 'grip' };
      addPg('roots', 2.6 * press * wk);
      addPg('glow', 0.2 * press * wk);
      addPg('leaves', 0.8 * press * wk);
    } else if (name === 'tuck') {
      // Tuck In: her arms spread wide, front and back, as if shaking out a blanket, chest lifting; then drawn in
      // and crossed at her chest as she bows, tucking the room in, her eyes half open, tender
      const spread = e2(u / 0.35);
      const tk = e2((u - 0.45) / 0.35);
      P = A(A(READY, { shN: -112, elN: -10, shF: 104, elF: -4, chest: -4, head: -6, shrugF: 2, shrugN: 2 }, spread), { shN: -58, elN: -112, shF: -44, elF: -108, reachN: 2, reachF: 2, tilt: 7, waist: 6, chest: 4, head: 12 }, tk);
      f = tk > 0.3 ? 'tender' : 'sing';
      h = { F: tk > 0.3 ? 'relaxed' : 'open', N: 'grip' };
      addPg('roots', 2.2 * tk * wk);
      addPg('sleeveF', (spread - 1.2 * tk) * wk);
      addPg('sleeveN', (spread - 1.2 * tk) * wk);
    } else if (name === 'bow') {
      // Undergrowth: a breath in, her arms lifting high and wide; then a deep bow from the waist, the seed swept
      // down to the floor before her, her far arm back, coaxing the brambles up (a bow, never a kneel: bent knees
      // splay her legs)
      const inh = hold(u, 0, 0.2, 0.26, 0.38);
      const bw = e2((u - 0.3) / 0.4);
      P = A(A(READY, { shN: -150, elN: -20, shF: 118, elF: 0, head: -10, chest: -4, lift: 0.015 }, inh), { tilt: 14, waist: 16, chest: 8, head: 14, shN: -48, elN: -10, hwN: 18, shF: 40, elF: -10 }, bw);
      f = 'sing';
      mo = bw > 0.3 ? 'say-o' : null;
      h = { F: 'open', N: 'grip' };
      addPg('roots', 3 * bw * wk);
      addPg('glow', 0.3 * bw * wk);
      addPg('leaves', bw * wk);
      addPg('crown', 0.15 * bw * wk);
    } else if (name === 'cradle') {
      // (her casts while she holds Elder Yomogi: sung from her cradle, rocking him a little harder with each line,
      // her cheek bent to him)
      const rk = Math.sin(u * TAU * 2) * hold(u, 0, 0.2, 0.8, 1);
      P = { tilt: HOLD.tilt + 1 + rk * 3, head: HOLD.head + 2 + rk * 2, turnC: rk * 0.1, neckR: rk * 5, elN: HOLD.elN + rk * 5 };
      // (her face is her cradle's: worried, softening with each line sung back, restless at a miss)
      addPg('glow', 0.2 * wk);
    } else if (name === 'reach') {
      // Stay With Me: the Heart Seed drawn to her heart, gathering herself; then her near arm reached out for the
      // one she wants to stay, the seed offered on her palm, her whole body leaning after it, her eyes open now,
      // pleading; at the last her arm draws back in softly, as if to hold on
      const draw = e2(u / 0.25) * (1 - e2((u - 0.28) / 0.15));
      const rc = e2((u - 0.3) / 0.3);
      const close = e2((u - 0.82) / 0.14);
      P = A(A(READY, { shN: -30, elN: -124, hwN: 4, head: 8, chest: 3, tilt: 2, shF: -20, elF: -90 }, draw), { shN: -96, elN: -8, hwN: -8, reachN: 3, tilt: 8, waist: 4, chest: 2, head: -2, x: 0.018, shF: 34, elF: -26, turnC: 0.16, neckR: 4, toeN: 4 }, rc);
      P.elN -= 34 * close;
      P.shN += 14 * close;
      f = rc > 0.2 ? 'plead' : 'worried';
      h = { F: 'relaxed', N: 'grip' };
      addPg('glow', 0.4 * rc * wk);
      addPg('sleeveN', 1.2 * rc * wk);
      addPg('seed', 0.8 * rc * wk);
      addPg('earL', -0.2 * rc * wk);
      addPg('earR', 0.2 * rc * wk);
    } else if (name === 'count') {
      // Her entrance (data/scenes.js hollow_alder): counting her little ones' singing seats in her sleep. Her near
      // arm drifts out toward one, the Heart Seed's glow lowered over it as if to find a small head there; a soft
      // pat on nothing, then another; her head tipped after it, listening; eyes shut all the while; and the arm
      // drawn slowly home again
      const out = e2(u / 0.42) * (1 - e2((u - 0.8) / 0.2));
      const pats = u > 0.46 && u < 0.78 ? Math.sin(((u - 0.46) / 0.32) * TAU * 2) * 0.6 : 0;
      P = A(READY, { shN: -70, elN: -20, hwN: 16, reachN: 1.4, tilt: 10, waist: 4, chest: 3, head: 12, x: 0.012, turnC: 0.12, neckR: 8, shF: 24, elF: -22 }, out);
      P.elN -= pats * 10;
      P.hwN += pats * 8;
      P.head += pats * 0.6;
      f = 'asleep';
      h = { F: 'relaxed', N: 'grip' };
      addPg('glow', 0.25 * out * wk);
      addPg('sleeveN', 0.8 * out * wk);
      addPg('seed', 0.4 * out * wk);
    } else if (name === 'release') {
      // The Last Leaves: her arms crossed at her heart, holding something dear, head bowed; then thrown up and
      // open, front and back, letting it all go, head back; a long sigh out, her arms floating down
      const hi = e2(u / 0.25) * (1 - e2((u - 0.38) / 0.12));
      const op = e2((u - 0.4) / 0.22);
      const sigh = e2((u - 0.74) / 0.24);
      P = A(A(A(READY, { shN: -52, elN: -116, shF: -44, elF: -108, reachN: 2, reachF: 2, head: 12, chest: 4, tilt: 3 }, hi), { shN: -156, elN: -14, shF: 132, elF: -6, head: -12, chest: -5, lift: 0.02, shrugF: 4, shrugN: 4 }, op), { shN: -64, elN: -30, shF: 40, elF: -10, head: 4, chest: 2, shrugF: -3, shrugN: -3, tilt: 1 }, sigh);
      f = hi > 0.5 || sigh > 0.5 ? 'sad' : 'sing';
      h = { F: op > 0.2 ? 'open' : 'relaxed', N: 'grip' };
      addPg('leaves', 2.8 * op * (1 - 0.5 * sigh) * wk);
      addPg('orbit', 1.4 * op * wk);
      addPg('glow', 0.4 * op * wk);
    } else if (name === 'hush') {
      // Hush: the Heart Seed raised to her lips, her head bowed over it as she breathes her note into it (shh...),
      // its light dimming low; then swept slowly out and down over the room, hushing it, its light breathing out
      // with her note
      const fin = e2(u / 0.3) * (1 - e2((u - 0.6) / 0.15));
      const wave = e2((u - 0.6) / 0.35);
      P = A(A(READY, { shN: -10, elN: -150, hwN: 30, reachN: 4, head: 12, tilt: 3, chest: 2, shF: 10, elF: -30 }, fin), { shN: -60, elN: -16, hwN: 16, head: 6, tilt: 5, turnC: 0.12, shF: 30, elF: -16 }, wave);
      P.shN -= 36 * Math.sin(Math.PI * clamp((u - 0.6) / 0.35, 0, 1));
      f = 'tender';
      mo = fin > 0.5 ? 'small' : null;
      h = { F: 'relaxed', N: 'grip' };
      addPg('glow', (-0.5 * fin + 0.7 * wave) * wk);
      addPg('orbit', -0.5 * fin * wk);
    } else if (name === 'bloom') {
      // Summer: she blossoms: up on her toes, arms flung wide and high, front and back, head back, the seed blazing,
      // leaves and pollen whirling round her, a smile; then settling
      const fl = e2(u / 0.35);
      const set = e2((u - 0.7) / 0.3);
      P = A(A(READY, { shN: -162, elN: -10, shF: 136, elF: -6, lift: 0.03, toeN: 8, toeF: 8, head: -14, chest: -6, shrugF: 4, shrugN: 4 }, fl), READY, set * 0.5);
      f = 'smile';
      h = { F: 'open', N: 'grip' };
      addPg('glow', 0.5 * fl * wk);
      addPg('leaves', 2.5 * fl * wk);
      addPg('orbit', 2 * fl * wk);
      addPg('sprout', 0.6 * fl * wk);
    } else if (name === 'gather') {
      // Holding on: frightened, she bends down to the little one at her feet, her eyes opening wide, and scoops
      // him up to her chest on her arm, holding him tight; then her eyes soften as she rocks him
      const bend = e2(u / 0.35) * (1 - e2((u - 0.45) / 0.3));
      const up = e2((u - 0.45) / 0.3);
      P = A(A(READY, { tilt: 12, waist: 14, chest: 6, head: 14, shN: -38, elN: -12, shF: 20, elF: -20 }, bend), HOLD, up);
      f = u < 0.6 ? 'worried' : 'tender';
      h = { F: 'open', N: 'grip' };
      addPg('roots', 1.5 * bend * wk);
    } else if (name === 'letgo') {
      // Letting go: Elder Yomogi free, her arm lowers him to the floor (he hops down and away); her eyes open, a
      // little lost; she straightens, the seed back at her heart
      const op = e2(u / 0.35);
      const up = e2((u - 0.6) / 0.35);
      P = A(A(HOLD, { shN: -56, elN: -30, shF: 20, elF: -20, tilt: 8, waist: 6, head: 12, chest: 3 }, op), READY, up);
      f = u < 0.5 ? 'waking' : 'sad';
      h = { F: 'open', N: 'grip' };
      addPg('glow', -0.3 * wk);
    }
    if (P) go(P, wk);
    if (w > 0.5) {
      if (f) castFace = f;
      if (mo) castMouth = mo;
      if (h) hands = h;
    }
  }
  // (a pose tried live from the check page: globalThis.alTune { channel: value })
  if (globalThis.alTune) go(globalThis.alTune, 1);
  if (castFace) q.face = castFace;
  // (full super armor: no flinch on a hit while she casts or holds him)
  if (dead) q.face = 'dizzy';
  else if (hurt && !castWant && hw < 0.5) q.face = 'hurt';
  const cine = m.cine?.mood;
  if (!dead && !hurt && cine && !castWant) q.face = { happy: 'smile', sad: 'sad', angry: 'stern', surprised: 'waking', sleep: 'asleep', talk: 'drowsy' }[cine] ?? q.face;
  if (m.faceTest && FACES.includes(m.faceTest)) q.face = m.faceTest;
  // her lullaby's line as she sings it (m.saying, world/alder.js; drawn over her head, render/hollow.js): her
  // mouth shaping its sounds, a sound a beat
  if (!dead && m.saying && now >= m.saying.at && now < m.saying.at + m.saying.dur * 0.86) {
    const syl = Math.floor((now - m.saying.at) * 4.4);
    q.mouth = ['say-o', 'say-a', 'say-m', 'say-e', 'say-o', 'say-s', 'say-a', 'say-m'][(syl + (m.saying.line?.length ?? 0)) % 8];
  }
  if (castMouth) q.mouth = castMouth;
  if (m.sayMouth) q.mouth = m.sayMouth;
  handRig(m, a, st, dt, dead, hands);
  q.jig = jolt(m, a, st, dt);
  const lean = br * 0.25 + walk * Math.sin(t * 6) * 1 + (out.x ?? 0) * 20 + (out.tilt ?? 0) * 0.1;
  const step = walk * Math.sin(t * 6);
  for (let i = 0; i <= GORES; i++) spring(st, `alG${i}`, lean * (0.7 + 0.6 * Math.sin((i / GORES) * Math.PI)), 34 - i * 1.4, 5, dt);
  // her parts: each piece's follow-through, then the act's and any animation's own goals
  const tw = Math.floor((t + (m.uid % 7)) / 6.1);
  if (st.alTw !== tw && calm > 0.5) AL_PARTS.kick(st, tw % 2 ? 'earL' : 'earR', tw % 2 ? -3 : 3);
  st.alTw = tw;
  Object.assign(goal, {
    earL: goal.earL - fw * 0.1,
    earR: goal.earR + fw * 0.1,
    sideL: -lean * 0.02 + q.jig * 0.05 + step * 0.03,
    sideR: -lean * 0.02 - q.jig * 0.05 + step * 0.03,
    fringe: -lean * 0.01,
    backHair: lean * 0.015 + step * 0.03,
    robeF: -lean * 0.6 - step * 1.4,
    robeN: -lean * 0.5 - step * 1.2,
    sashA: lean * 0.08 + step * 0.2,
    sashB: lean * 0.1 + step * 0.24,
    locket: lean * 0.06 + step * 0.12,
    charmA: -lean * 0.1 - step * 0.4 + q.jig * 0.3,
    charmB: -lean * 0.12 - step * 0.45 - q.jig * 0.25,
    sleeveF: -lean * 0.3 - step * 0.6,
    sleeveN: -lean * 0.3 - step * 0.6,
    capelet: -lean * 0.4 - step * 0.6,
    train: -lean * 0.5 - step * 1,
    braid: -lean * 0.02 + q.jig * 0.06 + step * 0.04,
    orbit: 1 + fw * 0.6,
  });
  // (and her casts' own: the seed's light, her roots, the leaves, her sleeves...)
  for (const [k, v] of Object.entries(pg)) goal[k] = (goal[k] ?? 0) + v;
  a.parts = AL_PARTS.step(m, a, st, goal, dt);
  q.sway = spring(st, 'alSw', -lean * 0.04, 30, 6, dt);
}

// ---------- Elder Yomogi (world/alder.js): the little Mochi elder she holds on to. At her feet, wound in her
// roots ("a bit stuck": data/scenes.js hollow_alder has him there); lifted to her chest as she holds on
// (m.holding, her cradle's weight st.alHoldW); when he's free (m.letGo), lowered, a hop down and off to where it's
// safe (m.yomogiX), to sit and cheer her on now and then. Drawn at his own size over her (rig.draw below); gone
// once she's asleep (the ending scene has him). ----------
const YOMO = { seed: 41, force: { dough: '#d8efc0', hairColor: 'yomogi' }, wear: { dress: 'elderrobe', hat: 'elderhat', eyes: 'monocle', face: 'fakebeard' } };
const YOMO_FEET = 46;
function yomogi(ctx, m, a) {
  if (!a.mo || (m.hp ?? 1) <= 0 || m.noYomogi) return;
  const mo = a.mo;
  const y = (mo.alYomo ??= (() => {
    const genes = rollMochi(YOMO.seed, { ...YOMO.force });
    genes.wear = { ...YOMO.wear };
    return { genes, dir: -1, speed: 0, dist: 0, size: 'grown', runPoints: 300, easy: true, noIdle: true };
  })());
  const now = a.now ?? a.t ?? 0;
  const fwd = a.flip ? -1 : 1;
  const arms = [fwd * 17, -66];
  let x = YOMO_FEET;
  let yy = 0;
  let dir = -1;
  let speed = 0;
  let wound = 1;
  if (m.letGo != null) {
    // free: lowered as her arms open, a hop down to the floor, then off to his safe spot, little hops, and there
    // he sits, facing her, cheering her on now and then
    const lt = now - m.letGo;
    const to = (m.yomogiX ?? m.x - fwd * 150) - m.x;
    const land = arms[0] + fwd * 22;
    const dist = Math.abs(to - land);
    const runT = Math.max(0.3, dist / 110);
    const hop = clamp((lt - 0.5) / 0.4, 0, 1);
    const run = clamp((lt - 0.95) / runT, 0, 1);
    wound = 0;
    if (hop <= 0) {
      x = arms[0];
      yy = mix(arms[1], -40, e2(lt / 0.5));
      dir = fwd;
    } else if (hop < 1) {
      x = mix(arms[0], land, hop);
      yy = mix(-40, 0, hop * hop) - Math.sin(hop * Math.PI) * 16;
      dir = fwd;
    } else if (run < 1) {
      x = mix(land, to, e2(run));
      yy = -Math.abs(Math.sin(((run * dist) / 26) * Math.PI)) * 4;
      dir = to > land ? 1 : -1;
      speed = 110;
    } else {
      x = to;
      dir = x > 0 ? -1 : 1;
      if (!y.action && now - (y.cheerAt ?? -9) > 5.5) {
        y.action = { name: 'cheer', t0: now, hold: 1.4 };
        y.cheerAt = now;
      }
    }
  } else {
    // at her feet, then lifted to her chest as she gathers him up
    const lift = m.holding ? e2((now - m.holding.at - 0.55) / 0.75) : clamp(mo.rig?.alHoldW ?? 0, 0, 1);
    wound = 1 - e2(lift * 3);
    x = mix(YOMO_FEET, arms[0], lift);
    yy = mix(0, arms[1], lift) + Math.sin(now * 1.7) * 1.2 * lift;
    dir = lift > 0.5 ? fwd : -1;
  }
  y.dir = dir;
  y.speed = speed;
  if (speed > 0) y.dist = (y.dist ?? 0) + speed * clamp(a.dt ?? 0, 0, 0.05);
  ctx.save();
  ctx.globalAlpha *= clamp(a.alpha ?? 1, 0, 1);
  drawMochiAnim(ctx, y, x, yy - 1, now);
  if (wound > 0.01) {
    // her roots wound softly round him (from her side), a leaf on each
    ctx.globalAlpha *= wound;
    ctx.lineCap = 'round';
    const wob = Math.sin(now * 1.1) * 1.2;
    for (const [c, lw] of [[L.bark[2], 4.2], [L.bark[1], 2.6], [L.bark[0], 0.8]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x - 24, 0);
      ctx.bezierCurveTo(x - 13, -3, x - 13, -12 + wob, x, -11 + wob);
      ctx.bezierCurveTo(x + 11, -10 + wob, x + 12, -5, x + 6, -4);
      ctx.moveTo(x - 20, 1);
      ctx.bezierCurveTo(x - 8, 0, x - 6, -6 - wob, x + 6, -6 - wob);
      ctx.stroke();
    }
    paintLeaf(ctx, a, 'fill', x - 12, -9 + wob, 6, -2.2, L.leaf);
    paintLeaf(ctx, a, 'fill', x + 5, -7 - wob, 5, -0.9, L.fresh);
  }
  ctx.restore();
}

const DRESS = {
  id: 'alder',
  skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3], ink: INK, guides: false, out: LW },
  liveHead: true,
  noMoves: true,
  under: {
    // (behind her whole body: the falling leaves, her robe's back, the hair behind her head)
    armF: (ctx, a, mode, S, D) => {
      fallingLeaves(ctx, a, mode, D);
      orbitLeaves(ctx, a, mode, D, false);
      robeTrain(ctx, a, mode, D);
      robeBack(ctx, a, mode, D);
      head(ctx, a, mode, D, 'back');
    },
  },
  over: {
    legF: (ctx, a, mode, S, D) => trousers(ctx, a, mode, D, 'F'),
    legN: (ctx, a, mode, S, D) => trousers(ctx, a, mode, D, 'N'),
    footFskin: (ctx, a, mode, S, D) => rootFoot(ctx, a, mode, D, 'F'),
    footNskin: (ctx, a, mode, S, D) => rootFoot(ctx, a, mode, D, 'N'),
    torsoSkin: (ctx, a, mode, S, D) => {
      bodice(ctx, a, mode, S, D);
      robeFront(ctx, a, mode, D);
      sash(ctx, a, mode, D);
    },
    armF: (ctx, a, mode, S, D) => {
      sleeve(ctx, a, mode, D, 'F');
      flowSleeve(ctx, a, mode, D, 'F');
    },
    armN: (ctx, a, mode, S, D) => {
      sleeve(ctx, a, mode, D, 'N');
      flowSleeve(ctx, a, mode, D, 'N');
    },
    handFskin: (ctx, a, mode) => glove(ctx, a, mode, 'F'),
    handNskin: (ctx, a, mode, S, D) => {
      glove(ctx, a, mode, 'N');
      heartSeed(ctx, a, mode);
      orbitLeaves(ctx, a, mode, D, true);
    },
    neckSkin: (ctx, a, mode, S, D) => {
      neckShade(ctx, a, mode);
      capelet(ctx, a, mode, D);
      collar(ctx, a, mode);
    },
    head: (ctx, a, mode, S, D) => head(ctx, a, mode, D, 'front'),
  },
  pose,
};
const R = dressRig('maiden', DRESS);
const rig = R.rig;
const LIFT = LIFT_BODY * R.D.SC;
const draw0 = rig.draw;
rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(BIGK, BIGK);
  ctx.translate(0, -LIFT);
  a.gaitScale = BIGK;
  draw0(ctx, m, a);
  ctx.restore();
  yomogi(ctx, m, a);
};
rig.w = Math.round(rig.w * BIGK * 1.3);
rig.h = Math.round(rig.h * BIGK * 1.3);
export const ALDER_ART = { pad: 16, walk: 8, idle: 8, attack: 5, stride: R.stride * BIGK, atkMs: [160, 520, 260, 320], draw: R.still, rig, noHop: true };
export const ALDER_SIZE = { w: Math.round(R.w * BIGK * 0.95), h: Math.round((R.h + LIFT) * BIGK), speed: Math.round(R.speed * BIGK * 0.85) };
