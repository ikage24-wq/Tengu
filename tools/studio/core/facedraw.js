// Tengu Studio: the test face the face control rig is previewed on (docs/rigging.md section 7; moved here from the
// rig2 demo page so the studio has its own): a face in the bases' lilac drawn only from rig2/face.js's controls,
// every one of them (eyes, lids, brows, the whole mouth with its teeth and tongue, cheeks, nose, the chibi mouth
// styles, the marks, test ears), and a test hairdo on rig2/hair.js. Dev only, never part of a base or the game.
//   drawTestFace(g, f, { headAng, edge }) draws a face's controls in head space (radius 1, y down);
//   drawOverMarks(g, f), drawEars(g, f), drawHair(g, hair, 'back' | 'front'), testHead(opts) (a base's dev hook).
// Left and right are the face's own (its left eye is on the screen's right), as in face.js.
import { faceAt, visemeTrack, eyeShut, pinch, markSize, markLife, smooth } from '../../../src/render/rig2/face.js';
import { makeHairRig } from '../../../src/render/rig2/hair.js';

const HAIR = { lt: '#eee6fb', base: '#d8cbef', sh: '#b9a8dc', ink: '#8b74b8' };
// (the face's colours: soft plum inks, never near-black; the bases' lilac skin)
const P = {
  skin: '#e2dcee', skinSh: '#cdc3e3', skinLt: '#f6f2fc', skinInk: '#7f6982',
  white: '#fdfbff', whiteSh: 'rgba(150,120,200,0.32)',
  iris: '#8a63c9', irisDeep: '#563a92', irisLt: '#cdb5f4', rim: '#4d3581', pupil: '#3d2868',
  lash: '#5d4480', lid: '#7c6199', shadow: '#cbb3e8',
  brow: '#8c74ad',
  mouthIn: '#9b4a70', mouthDeep: '#73304f', tongue: '#f294b2', tongueSh: '#d6719a', teeth: '#fffdfe', teethSh: '#ddd2ee',
  lip: '#8e486e', lipSoft: '#e2a6c6',
  blush: '#f4a0bf', blushCore: '#ee82aa', blushLine: '#e0699a',
  tear: '#c4e6ff', tearMid: '#a3d3fa', tearInk: '#73a5da',
  anger: '#ff6f92', angerLt: '#ffd0dc',
  star: '#fff4c4', starInk: '#f3b94e',
  ear: '#e6dff2', earIn: '#f2c4da',
};
// Where the face sits on the kid's head (head space): the base's eye line runs low on the head (its skull
// is a big round chibi one), so the eyes sit just above it, the mouth near the chin.
export const LAY = { eyeX: 0.38, eyeY: 0.47, eyeW: 0.18, eyeH: 0.235, browY: 0.095, noseY: 0.745, mouthY: 0.885, mouthW: 0.135, cheekX: 0.62, cheekY: 0.74 };

// The test hairdo: bangs in four clumps, two side locks, a ponytail, an ahoge (head space: radius 1).
// (each lock: its root inside the hairline, its way at rest, its segments, a curl at each joint (+ turns
// clockwise on screen), its width at the root; bangs are round clumps with comma tips, never spikes)
const LOCKS = [
  { name: 'tail', kind: 'long', layer: 'back', root: [-0.62, -0.5], dir: Math.PI * 0.6, segs: [0.3, 0.32, 0.32, 0.3, 0.27, 0.22], curl: [-0.1, -0.1, -0.06, 0.02, 0.1], width: 0.42 },
  { name: 'sideF', kind: 'side', layer: 'back', root: [-0.84, -0.06], dir: Math.PI * 0.52, segs: [0.2, 0.2, 0.18, 0.15], curl: [0.04, 0.06, 0.16], width: 0.26 },
  { name: 'sideN', kind: 'side', layer: 'front', root: [0.86, -0.06], dir: Math.PI * 0.48, segs: [0.2, 0.2, 0.18, 0.15], curl: [-0.04, -0.06, -0.16], width: 0.26 },
  { name: 'bang1', kind: 'front', layer: 'front', root: [-0.6, -0.56], dir: Math.PI * 0.62, segs: [0.16, 0.15, 0.12], curl: [-0.05, -0.4], width: 0.36 },
  { name: 'bang2', kind: 'front', layer: 'front', root: [-0.22, -0.74], dir: Math.PI * 0.54, segs: [0.2, 0.17, 0.13], curl: [-0.04, -0.45], width: 0.4 },
  { name: 'bang3', kind: 'front', layer: 'front', root: [0.2, -0.74], dir: Math.PI * 0.46, segs: [0.2, 0.17, 0.12], curl: [0.04, 0.45], width: 0.4 },
  { name: 'bang4', kind: 'front', layer: 'front', root: [0.6, -0.54], dir: Math.PI * 0.38, segs: [0.16, 0.14, 0.11], curl: [0.05, 0.42], width: 0.34 },
  { name: 'ahoge', kind: 'ahoge', layer: 'front', root: [0.06, -0.94], dir: -Math.PI * 0.4, segs: [0.17, 0.16], curl: [0.75], width: 0.1 },
];
// How wide a lock is along it (u 0 root .. 1 tip), as a part of its root width: bangs and side locks fat
// round clumps closing to a soft comma tip; long hair swelling below the tie, then tapering.
const PROFILE = {
  front: (u) => (0.82 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.1))) * Math.sqrt(Math.max(0, 1 - u ** 2.4)),
  side: (u) => (0.9 + 0.2 * Math.sin(Math.PI * u)) * Math.sqrt(Math.max(0, 1 - u ** 2.2)),
  long: (u) => (0.62 + 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.4))) * Math.sqrt(Math.max(0, 1 - u ** 1.8)),
  ahoge: (u) => 1 - u * 0.85,
};
// (a lock's joints smoothed (Catmull-Rom) into a ribbon of its profile, round at the root)
function lockShape(g, pts, kind, w0) {
  const sm = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    for (let k = 0; k < 6; k++) {
      const s = k / 6;
      const s2 = s * s;
      const s3 = s2 * s;
      sm.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * s3)));
    }
  }
  sm.push(pts[n - 1]);
  const prof = PROFILE[kind] ?? PROFILE.side;
  const L = [];
  const Rt = [];
  for (let i = 0; i < sm.length; i++) {
    const q = sm[Math.min(sm.length - 1, i + 1)];
    const o = sm[Math.max(0, i - 1)];
    const d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
    const [nx, ny] = [-(q[1] - o[1]) / d, (q[0] - o[0]) / d];
    const w = (w0 * prof(i / (sm.length - 1))) / 2;
    L.push([sm[i][0] + nx * w, sm[i][1] + ny * w]);
    Rt.push([sm[i][0] - nx * w, sm[i][1] - ny * w]);
  }
  g.beginPath();
  L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  for (let i = Rt.length - 1; i >= 0; i--) g.lineTo(Rt[i][0], Rt[i][1]);
  // (round at the root, tucked under the hairline)
  const [a] = [L[0]];
  g.quadraticCurveTo(sm[0][0] - (sm[1][0] - sm[0][0]) * 2, sm[0][1] - (sm[1][1] - sm[0][1]) * 2, a[0], a[1]);
  g.closePath();
  return sm;
}
export function drawHair(g, hair, which, between = null) {
  if (!hair) {
    between?.();
    return;
  }
  if (which === 'front') {
    // (the scalp's hair first, the front locks over it)
    g.beginPath();
    g.ellipse(0, -0.12, 1.06, 0.98, 0, Math.PI * 1.02, Math.PI * 1.98);
    g.bezierCurveTo(0.95, -0.3, 0.6, -0.62, 0, -0.66);
    g.bezierCurveTo(-0.6, -0.62, -0.98, -0.3, -1.05, -0.1);
    g.closePath();
    g.lineWidth = 0.07;
    g.strokeStyle = HAIR.ink;
    g.stroke();
    g.fillStyle = HAIR.base;
    g.fill();
    g.globalAlpha = 0.7;
    g.fillStyle = HAIR.lt;
    g.beginPath();
    g.ellipse(-0.28, -0.78, 0.32, 0.08, -0.25, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  }
  // (whatever sits on the scalp under the front locks: the test animal ears)
  between?.();
  for (const L of LOCKS.filter((l) => l.layer === which)) {
    const sm = lockShape(g, hair.points(L.name), L.kind, L.width);
    g.lineWidth = 0.06;
    g.strokeStyle = HAIR.ink;
    g.stroke();
    g.fillStyle = which === 'back' ? HAIR.sh : HAIR.base;
    g.fill();
    // (a soft shade mass down one side of the lock, a light streak down the other)
    g.save();
    g.clip();
    g.globalAlpha = 0.5;
    g.strokeStyle = which === 'back' ? '#a594cf' : HAIR.sh;
    g.lineWidth = L.width * 0.4;
    g.beginPath();
    sm.forEach(([x, y], i) => (i ? g.lineTo(x + L.width * 0.28, y) : g.moveTo(x + L.width * 0.28, y)));
    g.stroke();
    g.globalAlpha = 0.6;
    g.strokeStyle = HAIR.lt;
    g.lineWidth = L.width * 0.1;
    g.beginPath();
    sm.slice(1, Math.ceil(sm.length * 0.55)).forEach(([x, y], i) => (i ? g.lineTo(x - L.width * 0.18, y) : g.moveTo(x - L.width * 0.18, y)));
    g.stroke();
    g.restore();
  }
}

export function testHead(opts = {}) {
  let hair = null;
  let track = null;
  let said = null;
  const hook = (ctx, info) => {
    const { m, a, matOf, at, J, SC, layer } = info;
    const M = matOf('head');
    if (!M) return;
    const mid = [(J.crown[0] + J.neck[0]) / 2, (J.crown[1] + J.neck[1]) / 2 - 2];
    const C = at(M, mid, 'neck');
    const R = Math.abs(J.neck[1] - J.crown[1]) * SC * 0.47;
    const ang = Math.atan2(M[1], M[0]);
    const flip = Boolean(a.flip);
    if (opts.hair !== false) {
      hair ??= makeHairRig(LOCKS, { R });
      hair.flip = flip;
      const sx = flip ? -1 : 1;
      const head = { x: (m.x ?? 0) + sx * C[0], y: (m.y ?? 0) + C[1], ang: ang * sx, flip };
      if (layer === 'under') hair.step(a.dt ?? 1 / 60, head, opts.wind ?? m.r2wind ?? 0);
    }
    ctx.save();
    ctx.translate(C[0], C[1]);
    ctx.rotate(ang);
    ctx.scale(R, R);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (layer === 'under') {
      drawHair(ctx, hair, 'back');
      ctx.restore();
      return;
    }
    hook.frame = ctx.getTransform();
    hook.hair = hair;
    hook.ang = ang;
    if (opts.plate) {
      ctx.restore();
      return;
    }
    // The face (drawn under the bangs): its controls from the face rig.
    if (opts.talk !== said) {
      said = opts.talk;
      track = said ? visemeTrack(said) : null;
    }
    const t = a.now ?? a.t ?? 0;
    const f = faceAt({ seed: m.uid ?? 1, t, mood: opts.mood ?? 'calm', gaze: opts.gaze ?? [0, (a.mo?.rig?.r2gaze ?? 0) / -30], over: opts.over, talk: track ? { track, t0: opts.t0 ?? 0.4 } : null, hero: opts.hero, styles: opts.styles, blinks: opts.blinks, light: opts.light ?? 0.6 });
    hook.f = f;
    drawTestFace(ctx, f, { headAng: ang, edge: opts.edge });
    drawHair(ctx, hair, 'front', opts.ears ? () => drawEars(ctx, f) : null);
    drawOverMarks(ctx, f);
    ctx.restore();
  };
  return hook;
}

// ---------- drawing helpers (head space) ----------
const lerp = (a, b, u) => a + (b - a) * u;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
// (a filled stroke along points, its width eased from w0 to w1, round at both ends)
function taper(g, pts, w0, w1, col) {
  if (pts.length < 2) return;
  const L = [];
  const Rt = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const q = pts[Math.min(n - 1, i + 1)];
    const o = pts[Math.max(0, i - 1)];
    const d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
    const nx = -(q[1] - o[1]) / d;
    const ny = (q[0] - o[0]) / d;
    const w = lerp(w0, w1, i / (n - 1)) / 2;
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
    Rt.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  g.fillStyle = col;
  g.beginPath();
  L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  for (let i = n - 1; i >= 0; i--) g.lineTo(Rt[i][0], Rt[i][1]);
  g.closePath();
  g.fill();
  g.beginPath();
  g.arc(pts[0][0], pts[0][1], w0 / 2, 0, TAU);
  g.arc(pts[n - 1][0], pts[n - 1][1], w1 / 2, 0, TAU);
  g.fill();
}
const quadPts = (a, c, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n;
  return [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
});
const cubicPts = (a, b, c, d, n = 16) => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n;
  const v = 1 - u;
  return [v ** 3 * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u ** 3 * d[0], v ** 3 * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u ** 3 * d[1]];
});
const path = (g, pts, close = false) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (close) g.closePath();
};
// (a soft round glow: a colour fading out from the middle)
function glow(g, x, y, rx, ry, col, a, core = 0) {
  g.save();
  g.translate(x, y);
  g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, rx * core, 0, 0, rx);
  gr.addColorStop(0, col);
  gr.addColorStop(1, col.length === 7 ? `${col}00` : 'rgba(0,0,0,0)');
  g.globalAlpha = a;
  g.fillStyle = gr;
  g.beginPath();
  g.arc(0, 0, rx, 0, TAU);
  g.fill();
  g.restore();
}
// (a four-point sparkle or anything between a round dot (n 2) and a star (n 0.55))
function star(g, x, y, rx, ry, n, rot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  for (let i = 0; i <= 48; i++) {
    const th = (i / 48) * TAU;
    const c = Math.abs(Math.cos(th));
    const s = Math.abs(Math.sin(th));
    const r = 1 / (c ** n + s ** n) ** (1 / n);
    const px = Math.cos(th) * r * rx;
    const py = Math.sin(th) * r * ry;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.closePath();
  g.restore();
}

// The face's parallax with the head's turn and nod (Live2D's 2.5D way): features slide by their depth, the
// eye on the side the face turns toward narrows.
function par(f, x, y, depth) {
  const tx = f.angleX / 30;
  const ty = f.angleY / 30;
  return [x * (1 - 0.1 * Math.abs(tx)) + tx * depth, y - ty * depth * 0.8];
}

// ---------- the face ----------
export function drawTestFace(g, f, { headAng = 0, edge = null } = {}) {
  const life = markLife(f.t ?? 0, f.seed ?? 0);
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  drawCheeks(g, f, life, edge);
  for (const [sd, k] of [[-1, 'R'], [1, 'L']]) drawEye(g, f, sd, k, headAng, life);
  for (const [sd, k] of [[-1, 'R'], [1, 'L']]) drawBrow(g, f, sd, k);
  drawNose(g, f, life);
  drawMouth(g, f, life);
  drawFaceMarks(g, f, life);
  g.restore();
}

// Cheeks: the blush (a wide flush with a rosier core under each eye), lifted by the smile squint; puffed
// cheeks swelling out past the face's edge, round and lit; the blush lines (a mark) over it.
function drawCheeks(g, f, life, edge) {
  for (const [sd, k] of [[-1, 'R'], [1, 'L']]) {
    const puff = f[`puff${k}`];
    const lift = 0.05 * (f.cheekUp + f[`cheekSquint${k}`]) + 0.02 * puff;
    const [x, y] = par(f, sd * (LAY.cheekX + 0.06 * puff), LAY.cheekY - lift + 0.02 * puff, 0.12);
    const bl = cl(f.cheek + 0.5 * f.markBlush + 0.25 * puff, 0, 1.2);
    if (puff > 0.01 && edge) {
      // (the cheek swelling out past the face's edge: the head's own outline (measured, `edge`) opened where
      // the swell is and its ink carried round it, so it reads as the face itself rounding out)
      // (the jaw below the ear: the outline's point straight out from the head's middle, 52° below level)
      const want = sd > 0 ? 52 / 360 : 128 / 360;
      const best = edge.poly[Math.round(want * edge.poly.length) % edge.poly.length];
      const d = Math.hypot(best[0], best[1] - 0.16);
      const n = [best[0] / d, (best[1] - 0.16) / d];
      const cx0 = best[0] - n[0] * (edge.w + 0.03);
      const cy0 = best[1] - n[1] * (edge.w + 0.03);
      const rn = edge.w + 0.03 + 0.07 * puff;
      const rt = 0.15 + 0.05 * puff;
      const ang = Math.atan2(n[1], n[0]);
      const lobe = () => {
        g.beginPath();
        g.ellipse(cx0, cy0, rn, rt, ang, 0, TAU);
      };
      const outside = (poly) => {
        g.beginPath();
        g.rect(-3, -3, 6, 6);
        poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.clip('evenodd');
      };
      g.save();
      outside(edge.poly);
      lobe();
      g.strokeStyle = edge.ink;
      g.lineWidth = edge.w * 2;
      g.stroke();
      g.restore();
      g.save();
      outside(edge.inner);
      lobe();
      g.fillStyle = (sd > 0 ? edge.skinL : edge.skinR) ?? edge.skin;
      g.fill();
      g.restore();
    }
    if (puff > 0.01) {
      // (lit on top, a soft shade under the swell)
      glow(g, x + sd * 0.04, y - 0.02, 0.15 * (0.6 + puff), 0.11 * (0.6 + puff), P.skinLt, 0.85 * puff, 0.2);
      g.globalAlpha = 0.35 * puff;
      g.strokeStyle = P.skinSh;
      g.lineWidth = 0.035;
      g.beginPath();
      g.arc(x + sd * 0.02, y - 0.03, 0.16, Math.PI * 0.25, Math.PI * 0.75);
      g.stroke();
      g.globalAlpha = 1;
    }
    if (bl > 0.01) {
      glow(g, x, y, 0.2 * (1 + 0.2 * puff), 0.12 * (1 + 0.2 * puff), P.blush, 0.55 * Math.min(1, bl));
      glow(g, x, y, 0.11, 0.065, P.blushCore, 0.35 * Math.min(1, bl));
      // (a tiny gloss)
      g.globalAlpha = 0.5 * Math.min(1, bl);
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(x + 0.05, y - 0.03, 0.022, 0.012, -0.3, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
    }
  }
}

// An eye: the open eye on its lids (the upper lid's lash line, the lower lid rising for a smile or a squint),
// its iris looking where the gaze says with its pupil sized by the mood and the light and its highlights
// fixed to the light; or, once the lids have nearly met, the shut line in its place (face.js eyeShut), its
// curve growing from flat; squeezed, a > <. Sparkle eyes turn the highlights to stars; swirl eyes swap the
// iris for a spinning swirl at its smallest. Eyes squash and stretch and pop (monsters and bosses only).
function drawEye(g, f, sd, k, headAng, life) {
  const tx = f.angleX / 30;
  const ty = f.angleY / 30;
  const [ex, ey] = par(f, sd * LAY.eyeX, LAY.eyeY, 0.16);
  let w = LAY.eyeW * (1 - 0.28 * Math.max(0, sd * tx) + 0.05 * Math.max(0, -sd * tx));
  let h = LAY.eyeH * (1 - 0.1 * Math.abs(ty));
  const sc = f[`eyeScale${k}`];
  const sy = 1 + 0.42 * sc;
  const pop = f.eyePop;
  w *= (1 + 0.32 * pop) * sy ** -0.75;
  h *= (1 + 0.32 * pop) * sy;
  const open = f[`eyeOpen${k}`];
  const smile = cl(f[`eyeSmile${k}`], 0, 1);
  const squint = cl(f[`eyeSquint${k}`] + 0.75 * f[`cheekSquint${k}`] + 0.4 * f.cheekUp, 0, 1);
  const wide = cl(f[`eyeWide${k}`] + Math.max(0, open - 1) * 1.6 + 0.6 * pop, 0, 1.8);
  const st = eyeShut(Math.min(1, open));
  const X = (u) => ex + sd * u * w;
  const tilt = (u) => -0.1 * h * u;
  const T = (u) => Math.max(0, 1 - u * u) ** 0.55 * (1 + 0.05 * u);
  const B = (u) => Math.max(0, 1 - u * u) ** 0.72;
  const top = (u) => ey - h * (1 + 0.24 * wide) * T(u) + tilt(u);
  const low = (u) => {
    const bot = ey + h * B(u);
    const sq = ey + h * 0.18 * B(u);
    const sm = ey + h * (0.12 - 0.56 * Math.max(0, 1 - u * u) ** 0.6);
    return lerp(lerp(bot, sq, squint), sm, smile) + tilt(u);
  };
  const US = Array.from({ length: 21 }, (_, i) => -1 + i / 10);
  if (st.drawn === 'shut') {
    // The shut line: relaxed it sags (‿), smiling it arches (^); its curve grows from flat as it shuts.
    const happy = cl(smile + 0.35 * squint, 0, 1);
    const grow = 0.2 + 0.8 * st.grow;
    const yb = ey + h * lerp(0.16, 0.3, happy);
    const sag = h * 0.34 * (1 - 2 * happy) * grow;
    const A = [X(1.02), yb + tilt(1)];
    const Bp = [X(-1.02), yb + tilt(-1)];
    const M = [X(0), yb + sag];
    const Q = [2 * M[0] - (A[0] + Bp[0]) / 2, 2 * M[1] - (A[1] + Bp[1]) / 2];
    // (squeezed shut: the line folds into a soft > <, pointing in toward the nose)
    const q = st.squeeze;
    const A2 = [X(0.82), ey - 0.46 * h];
    const M2 = [X(-0.62), ey + 0.04 * h];
    const B2 = [X(0.82), ey + 0.52 * h];
    const a = [lerp(A[0], A2[0], q), lerp(A[1], A2[1], q)];
    const m = [lerp(M[0], M2[0], q), lerp(M[1], M2[1], q)];
    const b = [lerp(Bp[0], B2[0], q), lerp(Bp[1], B2[1], q)];
    const c1 = [lerp((A[0] + Q[0]) / 2, (A2[0] + M2[0]) / 2, q), lerp((A[1] + Q[1]) / 2, (A2[1] + M2[1]) / 2, q)];
    const c2 = [lerp((Q[0] + Bp[0]) / 2, (M2[0] + B2[0]) / 2, q), lerp((Q[1] + Bp[1]) / 2, (M2[1] + B2[1]) / 2, q)];
    const pts = [...quadPts(a, c1, m, 8), ...quadPts(m, c2, b, 8).slice(1)];
    taper(g, pts, 0.05, lerp(0.03, 0.05, q), P.lash);
    // (the lash's little curled tail at the outer end)
    const tl = 1 - q;
    if (tl > 0.02) taper(g, quadPts(a, [a[0] + sd * 0.022 * tl, a[1] + (happy > 0.5 ? 0.008 : -0.002) * tl], [a[0] + sd * 0.034 * tl, a[1] + (happy > 0.5 ? 0.022 : -0.02) * tl], 5), 0.044, 0.022, P.lash);
    return;
  }
  const lidY = (u) => lerp(top(u), low(u), st.lid);
  const upper = US.map((u) => [X(u), lidY(u)]);
  const lower = US.map((u) => [X(u), low(u)]);
  // (a soft lilac wash on the lid just above the lash, riding down with it, and the lid's crease)
  g.save();
  const lidTop = Math.min(...US.map((u) => lidY(u)));
  path(g, [...US.map((u) => [X(u), lidY(u) - 0.06 * Math.max(0, 1 - u * u) ** 0.5]), ...US.slice().reverse().map((u) => [X(u), lidY(u)])], true);
  const wash = g.createLinearGradient(0, lidTop - 0.06, 0, lidTop + 0.01);
  wash.addColorStop(0, 'rgba(203,179,232,0)');
  wash.addColorStop(1, 'rgba(203,179,232,0.55)');
  g.fillStyle = wash;
  g.fill();
  g.restore();
  g.globalAlpha = 0.35;
  g.strokeStyle = P.lid;
  g.lineWidth = 0.011;
  path(g, US.slice(5, 18).map((u) => [X(u), top(u) - 0.055]));
  g.stroke();
  g.globalAlpha = 1;
  // The white, clipped to the lids.
  g.save();
  path(g, [...upper, ...lower.slice().reverse()], true);
  g.clip();
  g.fillStyle = P.white;
  g.fillRect(ex - w * 1.5, ey - h * 2, w * 3, h * 4);
  // The iris and pupil where the gaze says (each eye turned in by its look-in).
  const ix = ex + (f.eyeBallX - sd * f[`eyeLookIn${k}`] * 0.9) * w * 0.48;
  const iy = ey + 0.05 * h - f.eyeBallY * h * 0.34;
  const irx = w * 0.8 * (1 - 0.22 * pop);
  const iry = h * 0.76 * (1 - 0.22 * pop);
  const sw = pinch(f.markSwirl);
  if (sw.a > 0.01) {
    g.save();
    g.translate(ix, iy);
    g.scale(sw.a, sw.a);
    g.translate(-ix, -iy);
    const ig = g.createLinearGradient(0, iy - iry, 0, iy + iry);
    ig.addColorStop(0, P.irisDeep);
    ig.addColorStop(0.5, P.iris);
    ig.addColorStop(1, P.irisLt);
    g.fillStyle = ig;
    g.beginPath();
    g.ellipse(ix, iy, irx, iry, 0, 0, TAU);
    g.fill();
    g.strokeStyle = P.rim;
    g.lineWidth = 0.016;
    g.stroke();
    // (a soft light pooled low in the iris, the pupil, sparkle eyes brightening the iris)
    glow(g, ix, iy + iry * 0.45, irx * 0.7, iry * 0.38, P.irisLt, 0.7);
    const pf = 1 + 0.38 * f.eyeBallForm;
    g.fillStyle = P.pupil;
    g.beginPath();
    g.ellipse(ix, iy + iry * 0.04, irx * 0.42 * pf, iry * 0.45 * pf, 0, 0, TAU);
    g.fill();
    const sp = f.markSparkle;
    if (sp > 0.01) glow(g, ix, iy, irx * 1.1, iry * 1.1, '#ffffff', 0.25 * sp);
    // (the highlights stay where the light is whatever the head's tilt; a touch smaller with a small pupil;
    // sparkle eyes turn them into stars)
    const hs = (1 + 0.12 * f.eyeBallForm) * (1 + 0.55 * markSize(sp) * sp);
    const rot = (x, y) => [x * Math.cos(-headAng) - y * Math.sin(-headAng), x * Math.sin(-headAng) + y * Math.cos(-headAng)];
    const n = lerp(2, 0.55, smooth(sp));
    const [h1x, h1y] = rot(-irx * 0.34, -iry * 0.36);
    const [h2x, h2y] = rot(irx * 0.34, iry * 0.34);
    g.fillStyle = '#ffffff';
    g.strokeStyle = '#ffffff';
    g.lineWidth = 0.008;
    star(g, ix + h1x, iy + h1y, irx * 0.3 * hs, iry * 0.25 * hs * lerp(1, 1.25, sp), n, -headAng + life.sparkle[0] * 0.15 * sp);
    g.fill();
    g.stroke();
    star(g, ix + h2x, iy + h2y, irx * 0.13 * hs * (1 + 0.4 * sp), irx * 0.13 * hs * (1 + 0.4 * sp), n, -headAng);
    g.fill();
    // (wet eyes: a soft shine pooled along the bottom of the iris as the tears well)
    if (f.tears > 0.02) {
      g.globalAlpha = 0.75 * Math.min(1, f.tears * 1.3);
      g.strokeStyle = '#ffffff';
      g.lineWidth = 0.018;
      g.beginPath();
      g.ellipse(ix, iy, irx * 0.72, iry * 0.74, 0, Math.PI * 0.2, Math.PI * 0.8);
      g.stroke();
      g.globalAlpha = 1;
    }
    g.restore();
  }
  if (sw.b > 0.01) {
    // (swirl eyes: a soft spiral spinning where the iris was)
    const rr = Math.min(irx, iry) * 1.05 * sw.b;
    const spin = life.swirl * (sd > 0 ? 1 : -1);
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const th = (i / 60) * 2.6 * TAU;
      const r = rr * (i / 60);
      pts.push([ix + Math.cos(th + spin) * r, iy + Math.sin(th + spin) * r * (iry / irx)]);
    }
    g.strokeStyle = P.irisDeep;
    g.lineWidth = 0.03 * sw.b;
    path(g, pts);
    g.stroke();
  }
  // (the upper lid's soft shadow on the eye)
  g.globalAlpha = 0.28;
  g.fillStyle = '#7d5fa8';
  path(g, [...upper, ...upper.slice().reverse().map(([x, y]) => [x, y + h * 0.16])], true);
  g.fill();
  g.globalAlpha = 1;
  g.restore();
  // The lash line on the upper lid: thin at the inner corner, thick at the outer, a soft round wing.
  const end = upper[upper.length - 1];
  const wing = [[end[0] + sd * 0.03, end[1] - 0.018], [end[0] + sd * 0.052, end[1] - 0.05]];
  taper(g, upper.slice(2), 0.02, 0.05, P.lash);
  taper(g, [end, ...wing], 0.046, 0.022, P.lash);
  // (sparkle eyes: a four-point twinkle by the eye's outer top, turning, breathing)
  if (f.markSparkle > 0.01) {
    const s = markSize(f.markSparkle) * life.sparkle[1];
    g.fillStyle = P.star;
    g.strokeStyle = P.starInk;
    g.lineWidth = 0.008;
    star(g, ex + sd * w * 1.15, ey - h * 0.95, 0.06 * s, 0.075 * s, 0.55, life.sparkle[0] * 0.3 * sd);
    g.fill();
    g.stroke();
    star(g, ex + sd * w * 1.42, ey - h * 0.45, 0.03 * s, 0.036 * s, 0.55, -life.sparkle[0] * 0.4 * sd);
    g.fill();
    g.stroke();
  }
  // (a faint lower lid, more as it rises in a smile)
  g.globalAlpha = 0.3 + 0.45 * Math.max(smile, squint * 0.6);
  g.strokeStyle = P.lid;
  g.lineWidth = 0.013 + 0.008 * smile;
  path(g, lower.slice(9, 19));
  g.stroke();
  g.globalAlpha = 1;
  // Tears welling: a wet shine along the lower lid, a bead gathering at the outer corner.
  if (f.tears > 0.02) {
    g.globalAlpha = 0.85 * Math.min(1, f.tears * 1.4);
    g.strokeStyle = P.tear;
    g.lineWidth = 0.024;
    path(g, lower.slice(3, 19));
    g.stroke();
    g.globalAlpha = 1;
    const bead = smooth((f.tears - 0.5) / 0.5);
    if (bead > 0.01) {
      const [bx, by] = [X(0.9), low(0.9) + 0.018];
      const r = 0.028 * markSize(bead);
      g.fillStyle = P.tear;
      g.beginPath();
      g.arc(bx, by, r, 0, TAU);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(bx - r * 0.35, by - r * 0.35, r * 0.3, 0, TAU);
      g.fill();
    }
  }
}

// A brow: short, full, even and round at both ends (the player's round brows), set above its eye; up and
// down, in and out, its inner end raised (worried) or lowered (angry), its arch rounder or flattened.
function drawBrow(g, f, sd, k) {
  const Y = f[`brow${k}Y`];
  const Xb = f[`brow${k}X`];
  const ang = f[`brow${k}Angle`];
  const form = f[`brow${k}Form`];
  const inner = f.browInnerUp;
  const outer = f.browOuterUp + f[`browOuterUp${k}`];
  const down = f.browDown + f[`browDown${k}`];
  const [bx0, by0] = par(f, sd * (LAY.eyeX + 0.02), LAY.browY, 0.15);
  const bx = bx0 + sd * (0.07 * Xb - 0.04 * down);
  const by = by0 - 0.12 * Y + 0.07 * down - 0.025 * (inner + outer) * 0.5 - 0.03 * f.eyePop;
  const L = 0.135;
  const innerY = by - 0.09 * ang - 0.1 * inner + 0.04 * down;
  const outerY = by + 0.035 * ang - 0.09 * outer;
  const arch = 0.03 + 0.035 * form;
  const a = [bx - sd * L, innerY];
  const b = [bx + sd * L, outerY];
  const c = [bx + sd * 0.01, (innerY + outerY) / 2 - 2 * arch];
  taper(g, quadPts(a, c, b, 12), 0.056, 0.05, P.brow);
}

// The nose: a small soft shade and a tip light; it wrinkles (soft creases across it), sneers on one side
// (the wing lifts, a crease runs down) and twitches.
function drawNose(g, f, life) {
  const tw = f.noseTwitch * life.twitch;
  const lift = 0.012 * f.noseWrinkle + 0.008 * (f.sneerL + f.sneerR);
  const [nx, ny] = par(f, 0.008 + tw * 0.012, LAY.noseY - lift + tw * 0.004, 0.26);
  glow(g, nx - 0.025, ny + 0.012, 0.05, 0.03, '#b3a2d4', 0.55);
  g.strokeStyle = 'rgba(127,105,150,0.75)';
  g.lineWidth = 0.02;
  g.beginPath();
  g.moveTo(nx - 0.028, ny + 0.02);
  g.quadraticCurveTo(nx - 0.005, ny + 0.034, nx + 0.016, ny + 0.018);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.8)';
  g.beginPath();
  g.ellipse(nx + 0.012, ny - 0.012, 0.014, 0.009, -0.4, 0, TAU);
  g.fill();
  if (f.noseWrinkle > 0.02) {
    g.globalAlpha = 0.55 * Math.min(1, f.noseWrinkle * 1.3);
    g.strokeStyle = P.skinInk;
    g.lineWidth = 0.013;
    for (const dy of [-0.07, -0.105]) {
      const wv = 0.03 + 0.015 * f.noseWrinkle;
      g.beginPath();
      g.moveTo(nx - wv, ny + dy + 0.006);
      g.quadraticCurveTo(nx, ny + dy - 0.01, nx + wv, ny + dy + 0.006);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  for (const [sd, k] of [[-1, 'R'], [1, 'L']]) {
    const s = f[`sneer${k}`];
    if (s < 0.02) continue;
    g.globalAlpha = 0.6 * Math.min(1, s * 1.3);
    g.strokeStyle = P.skinInk;
    g.lineWidth = 0.014;
    g.beginPath();
    g.moveTo(nx + sd * 0.045, ny - 0.02 * s);
    g.quadraticCurveTo(nx + sd * 0.09, ny + 0.03, nx + sd * (0.1 + 0.02 * s), ny + 0.085);
    g.stroke();
    g.globalAlpha = 1;
  }
}

// The mouth. The drawn mouth (style 0): two lips meeting at the corners, the jaw opening it (the lower lip
// riding the jaw most), each corner moving up, down, in and out on its own, each lip up and down on each side,
// rolled in or pushed out, funnelled, puckered, pressed and stretched, the whole mouth shifted, the jaw
// thrust and slid; the teeth and the tongue inside as their own layers; mouthLock holding the lips sealed
// while the jaw opens. Or one of the chibi mouth styles, swapped in through a pinch (face.js), never blended.
function mouthGeo(f) {
  const [mx0, my0] = par(f, f.mouthShift * 0.075 + f.jawSide * 0.02, LAY.mouthY - 0.018 * f.chinUp, 0.2);
  const lock = cl(f.mouthLock, 0, 1);
  const open = Math.max(0, f.mouthOpenY);
  const pressAll = cl(f.press, 0, 1);
  const funnel = f.funnel;
  const pucker = f.pucker;
  // (the gap between the lips at the middle: the jaw, held shut by a press or the lock; a funnel rounds it;
  // never past the chin, however far a cartoon jaw drops)
  const gap = Math.min(0.28, (0.19 * open + 0.09 * f.jawDrop) * (1 - 0.95 * pressAll) * (1 - lock) * (1 + 0.3 * funnel + 0.25 * pucker));
  const side = {};
  for (const [sd, k] of [[-1, 'R'], [1, 'L']]) {
    const up = 0.55 * f.mouthForm + f[`cornerUp${k}`] - f[`cornerDown${k}`] - 0.25 * f[`stretch${k}`];
    const out = 0.75 * f.stretch + 0.75 * f[`stretch${k}`] - 0.65 * f[`cornerIn${k}`] - 0.72 * pucker - 0.5 * funnel + 0.12 * Math.max(0, f.mouthForm) - 0.12 * gap / 0.2 + 0.15 * f[`dimple${k}`];
    const pr = Math.max(pressAll, f[`press${k}`]);
    side[k] = {
      sd,
      up,
      out,
      press: pr,
      x: mx0 + sd * LAY.mouthW * (1 + 0.45 * out),
      y: my0 - 0.042 * up + 0.3 * gap + 0.012 * f.stretch,
      // (how far each lip moves off the middle line on this side; a side pressed shut stays shut)
      top: 0.25 * gap * (1 - 0.92 * pr) + 0.045 * f.lipUpperUp + 0.05 * f[`lipUpperUp${k}`] + 0.02 * f[`sneer${k}`] + 0.008 * f.lipShrugUpper - 0.006 * f.lipRollUpper,
      bot: 0.75 * gap * (1 - 0.92 * pr) + 0.045 * f[`lipLowerDown${k}`] - 0.008 * f.lipShrugLower,
    };
  }
  return { mx: mx0, my: my0, gap, lock, side, open };
}
function drawMouth(g, f, life) {
  const G = mouthGeo(f);
  const style = f.mouthStyle ?? 0;
  const k = cl(f.styleK ?? 1, 0, 1.2);
  if (style !== 0) {
    g.save();
    g.translate(G.mx, G.my);
    g.scale(k, k);
    g.translate(-G.mx, -G.my);
    STYLES[style]?.(g, f, G, life);
    g.restore();
    return;
  }
  g.save();
  g.translate(G.mx, G.my);
  g.scale(k, k);
  g.translate(-G.mx, -G.my);
  drawnMouth(g, f, G, life);
  g.restore();
}
function drawnMouth(g, f, G, life, fang = false) {
  const { mx, my, side } = G;
  const L = side.L;
  const R = side.R;
  const cR = [R.x, R.y];
  const cLp = [L.x, L.y];
  // (the lips' middle line, the jaw sliding the lower lip sideways and the chin pushing it up in a pout)
  const midY = my - 0.012 * f.lipShrugLower * (1 - G.gap / 0.2) - 0.006 * f.chinUp;
  const jx = f.jawSide * 0.03;
  const upY = (s) => midY - s.top;
  const loY = (s) => midY + s.bot + 0.004;
  // (cubic lips from the right corner (screen left) to the left corner, a third of the way in from each)
  const xa = lerp(R.x, L.x, 0.3);
  const xb = lerp(R.x, L.x, 0.7);
  const upper = cubicPts(cR, [xa, upY(R) - 0.004], [xb, upY(L) - 0.004], cLp, 18);
  const lowerPts = cubicPts(cR, [xa + jx, loY(R) + 0.004], [xb + jx, loY(L) + 0.004], cLp, 18);
  const thick = Math.max(...upper.map(([, y], i) => lowerPts[i][1] - y));
  const pressed = Math.max(L.press, R.press);
  // The soft lower lip under the mouth (fuller in a pout, gone when rolled in), and the chin's soft shade
  // dropping with the jaw when the lips are locked shut.
  const lipH = 0.026 * (1 - 0.8 * f.lipRollLower) * (1 + 0.8 * f.lipShrugLower + 0.4 * f.chinUp + 0.5 * f.pucker) * (1 - 0.5 * pressed);
  const lockDrop = G.lock * (0.12 * G.open + 0.06 * f.jawDrop);
  const lowMid = lowerPts[9];
  if (lipH > 0.004) glow(g, lowMid[0], lowMid[1] + 0.03 + lipH * 0.4 + lockDrop * 0.45, 0.07 * (1 - 0.3 * f.pucker), lipH + lockDrop * 0.55, P.lipSoft, 0.6 + 0.3 * Math.min(1, lockDrop * 8));
  if (lockDrop > 0.003 || f.chinUp > 0.05 || f.lipRollLower > 0.05) {
    // (the chin: a soft crease under the lip as the jaw drops behind sealed lips (the lips stretch down
    // with it), a chin pushed up, a lip rolled in)
    g.globalAlpha = 0.6 * Math.min(1, lockDrop * 12 + f.chinUp + f.lipRollLower);
    g.strokeStyle = P.lip;
    g.lineWidth = 0.014;
    g.beginPath();
    const cy = my + 0.07 + lockDrop * 0.9;
    const cw = 0.04 + 0.1 * lockDrop;
    g.moveTo(mx - cw, cy);
    g.quadraticCurveTo(mx, cy + 0.016, mx + cw, cy);
    g.stroke();
    g.globalAlpha = 1;
  }
  if (f.lipShrugUpper > 0.03 || f.lipRollUpper > 0.03) {
    // (the upper lip pushed out casts a soft shade above the line; rolled in, a soft crease)
    g.globalAlpha = 0.3 * Math.min(1, f.lipShrugUpper + f.lipRollUpper);
    g.strokeStyle = P.lip;
    g.lineWidth = 0.012;
    g.beginPath();
    g.moveTo(mx - 0.04, midY - 0.04);
    g.quadraticCurveTo(mx, midY - 0.05 - 0.01 * f.lipShrugUpper, mx + 0.04, midY - 0.04);
    g.stroke();
    g.globalAlpha = 1;
  }
  if (f.pucker > 0.05 || f.funnel > 0.05) {
    // (puckered or funnelled lips pushed forward: a soft round of lip around the mouth)
    const pk = Math.max(f.pucker, f.funnel * 0.8);
    glow(g, mx, my + 0.006, Math.max(0.03, Math.abs(L.x - R.x) * 0.62), 0.03 + 0.025 * pk + G.gap * 0.6, P.lipSoft, 0.7 * pk);
  }
  if (thick > 0.012) {
    // Open: the mouth inside, the upper teeth along the upper lip, the lower teeth riding the jaw (in front
    // with the jaw thrust), the tongue low in the mouth; the lip line round it.
    const shape = [...upper, ...lowerPts.slice().reverse()];
    path(g, shape, true);
    const ig = g.createLinearGradient(0, midY - 0.06, 0, midY + 0.1);
    ig.addColorStop(0, P.mouthDeep);
    ig.addColorStop(1, P.mouthIn);
    g.fillStyle = ig;
    g.fill();
    g.save();
    g.clip();
    const tU = 0.012 + 0.03 * f.teethUp + 0.02 * (f.lipUpperUp + f.lipUpperUpL * 0.5 + f.lipUpperUpR * 0.5 + 0.5 * (f.sneerL + f.sneerR));
    if (tU > 0.016) {
      path(g, [...upper, ...upper.slice().reverse().map(([x, y]) => [x, y + tU])], true);
      g.fillStyle = P.teeth;
      g.fill();
      g.strokeStyle = P.teethSh;
      g.lineWidth = 0.008;
      path(g, upper.slice(3, 16).map(([x, y]) => [x, y + tU]));
      g.stroke();
    }
    const tD = 0.03 * f.teethDown + 0.035 * f.jawForward;
    const lift = 0.04 * f.jawForward;
    if (tD > 0.006) {
      path(g, [...lowerPts.map(([x, y]) => [x, y - lift]), ...lowerPts.slice().reverse().map(([x, y]) => [x, y - tD - lift])], true);
      g.fillStyle = P.teeth;
      g.fill();
    }
    if (f.lipLowerIn > 0.05) {
      // (F and V: the lower lip tucked up under the upper teeth)
      g.fillStyle = P.lipSoft;
      path(g, [...lowerPts, ...lowerPts.slice().reverse().map(([x, y]) => [x, y - 0.03 * f.lipLowerIn])], true);
      g.fill();
    }
    const tongueIn = 0.4 + 0.6 * Math.min(1, G.gap / 0.12);
    g.fillStyle = P.tongue;
    g.beginPath();
    g.ellipse(lowMid[0] + 0.01, lowMid[1] - 0.006 - 0.01 * f.tongue, Math.abs(L.x - R.x) * 0.3, 0.02 + 0.03 * tongueIn * Math.min(1, thick / 0.1), 0, 0, TAU);
    g.fill();
    g.restore();
    if (f.funnel > 0.05) {
      g.strokeStyle = P.lipSoft;
      g.lineWidth = 0.024 * f.funnel;
      path(g, shape, true);
      g.stroke();
    }
    g.strokeStyle = P.lip;
    g.lineWidth = 0.02;
    path(g, shape, true);
    g.stroke();
  } else {
    // Closed: one smooth line, fuller in the middle, its corners curling as part of it.
    const line = upper.map(([x, y], i) => [x, (y + lowerPts[i][1]) / 2]);
    const wMid = 0.034 * (1 - 0.45 * pressed) * (1 - 0.3 * f.lipRollUpper);
    const pts = line;
    const n = pts.length;
    const half = Math.floor(n / 2);
    taper(g, pts.slice(0, half + 1), 0.017, wMid, P.lip);
    taper(g, pts.slice(half), wMid, 0.017, P.lip);
  }
  // (dimples: each corner curling a little further up and out, part of the line)
  for (const s of [L, R]) {
    const d = f.dimple + f[`dimple${s.sd > 0 ? 'L' : 'R'}`] + 0.25 * Math.max(0, s.up);
    if (d < 0.08) continue;
    const c = [s.x, s.y];
    const dd = Math.min(1.2, d);
    taper(g, quadPts(c, [c[0] + s.sd * 0.018 * dd, c[1] - 0.004], [c[0] + s.sd * 0.026 * dd, c[1] - 0.024 * dd], 5), 0.014, 0.008, P.lip);
  }
  // (a tongue poking out over the lower lip, with its soft middle line)
  if (f.tongue > 0.3) {
    const tt = smooth((f.tongue - 0.3) / 0.7);
    const base = lowMid;
    const tw2 = 0.055;
    const tl = 0.11 * tt;
    g.fillStyle = P.tongue;
    g.strokeStyle = P.tongueSh;
    g.lineWidth = 0.012;
    g.beginPath();
    g.moveTo(base[0] - tw2, base[1] - 0.006);
    g.bezierCurveTo(base[0] - tw2, base[1] + tl, base[0] + tw2, base[1] + tl, base[0] + tw2, base[1] - 0.006);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(base[0], base[1]);
    g.lineTo(base[0], base[1] + tl * 0.55);
    g.stroke();
  }
  if (fang) {
    // (a single small fang under the lip on its left side, round-tipped)
    const fx = lerp(R.x, L.x, 0.7);
    const fy = upper[13][1] + 0.004;
    g.fillStyle = P.teeth;
    g.strokeStyle = P.lip;
    g.lineWidth = 0.011;
    g.beginPath();
    g.moveTo(fx - 0.021, fy - 0.004);
    g.quadraticCurveTo(fx - 0.006, fy + 0.04, fx + 0.002, fy + 0.046);
    g.quadraticCurveTo(fx + 0.012, fy + 0.036, fx + 0.021, fy - 0.004);
    g.closePath();
    g.stroke();
    g.fill();
  }
}
// (a mouth-shaped open area: fill, a tongue low in it, upper teeth along the top if asked, the lip line)
function openArea(g, shapeFn, { teeth = 0, tongueY = null, tongueW = 0.05, tongueH = 0.03, top = null } = {}) {
  shapeFn();
  g.fillStyle = P.mouthIn;
  g.fill();
  g.save();
  shapeFn();
  g.clip();
  if (teeth > 0 && top) {
    g.fillStyle = P.teeth;
    g.fillRect(top[0], top[1] - 0.01, top[2], 0.01 + teeth);
  }
  if (tongueY != null) {
    g.fillStyle = P.tongue;
    g.beginPath();
    g.ellipse(tongueY[0], tongueY[1], tongueW, tongueH, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  shapeFn();
  g.strokeStyle = P.lip;
  g.lineWidth = 0.02;
  g.stroke();
}
// The chibi mouth styles: cat (ω), shout triangle, wide D grin, fang, wavy flustered, tiny dot, blep,
// sharp-toothed grin. Each still opens with the jaw, smiles with the corners and moves with the mouth.
const STYLES = {
  1: (g, f, G) => {
    const { mx, my } = G;
    const o = Math.min(1.5, G.open + f.jawDrop * 0.5);
    const up = 0.02 * f.mouthForm + 0.01 * (f.cornerUpL + f.cornerUpR);
    if (o > 0.12) {
      const d = 0.03 + 0.07 * o;
      openArea(g, () => {
        g.beginPath();
        g.moveTo(mx - 0.06, my + 0.018);
        g.bezierCurveTo(mx - 0.06, my + 0.018 + d * 1.3, mx + 0.06, my + 0.018 + d * 1.3, mx + 0.06, my + 0.018);
        g.closePath();
      }, { tongueY: [mx, my + 0.02 + d * 0.8], tongueW: 0.035, tongueH: 0.02 + d * 0.25 });
    }
    const pts = [[mx - 0.11, my - 0.012 - up], [mx - 0.085, my + 0.026], [mx - 0.045, my + 0.032], [mx - 0.006, my + 0.006], [mx, my - 0.006], [mx + 0.006, my + 0.006], [mx + 0.045, my + 0.032], [mx + 0.085, my + 0.026], [mx + 0.11, my - 0.012 - up]];
    const sm = [];
    for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < 4; s++) sm.push([lerp(pts[i][0], pts[i + 1][0], s / 4), lerp(pts[i][1], pts[i + 1][1], s / 4)]);
    sm.push(pts.at(-1));
    g.strokeStyle = P.lip;
    g.lineWidth = 0.024;
    path(g, sm);
    g.stroke();
  },
  2: (g, f, G) => {
    const { mx, my } = G;
    const o = Math.max(0.55, Math.min(1.8, G.open + 0.6 * f.jawDrop));
    const hw = 0.1 + 0.035 * o;
    const tY = my - 0.03;
    const bY = my + 0.03 + 0.1 * o;
    const r = 0.026;
    const tri = () => {
      g.beginPath();
      g.moveTo(mx, tY);
      g.arcTo(mx + hw, tY, mx, bY, r);
      g.arcTo(mx, bY, mx - hw, tY, r * 1.4);
      g.arcTo(mx - hw, tY, mx, tY, r);
      g.closePath();
    };
    openArea(g, tri, { teeth: 0.02 * f.teethUp + 0.012, top: [mx - hw, tY, hw * 2], tongueY: [mx, bY - 0.015], tongueW: hw * 0.42, tongueH: 0.03 + 0.012 * o });
  },
  3: (g, f, G) => {
    const { mx, my } = G;
    const o = Math.max(0.45, Math.min(1.6, G.open + 0.5 * f.jawDrop));
    const hw = 0.135 + 0.02 * Math.max(0, f.mouthForm);
    const tY = my - 0.022 - 0.01 * Math.max(0, f.mouthForm);
    const d = 0.05 + 0.09 * o;
    const D = () => {
      g.beginPath();
      g.moveTo(mx - hw, tY - 0.01);
      g.quadraticCurveTo(mx, tY + 0.012, mx + hw, tY - 0.01);
      g.bezierCurveTo(mx + hw, tY + d * 1.25, mx - hw, tY + d * 1.25, mx - hw, tY - 0.01);
      g.closePath();
    };
    openArea(g, D, { teeth: 0.026, top: [mx - hw, tY, hw * 2], tongueY: [mx, tY + d * 0.95], tongueW: hw * 0.45, tongueH: 0.025 + 0.015 * o });
  },
  4: (g, f, G, life) => drawnMouth(g, { ...f, mouthForm: Math.max(0.4, f.mouthForm) }, mouthGeo({ ...f, mouthForm: Math.max(0.4, f.mouthForm) }), life, true),
  5: (g, f, G, life) => {
    const { mx, my } = G;
    const o = G.open;
    const hw = 0.11;
    const ph = (f.t ?? 0) * 2.2;
    const wave = (x) => 0.013 * Math.sin(((x - mx + hw) / (hw * 2)) * TAU * 1.75 + Math.PI * 0.25 + 0.35 * Math.sin(ph));
    const top = Array.from({ length: 31 }, (_, i) => {
      const x = mx - hw + (i / 30) * hw * 2;
      return [x, my + wave(x)];
    });
    if (o > 0.12) {
      const d = 0.025 + 0.06 * o;
      openArea(g, () => {
        path(g, top);
        g.bezierCurveTo(mx + hw * 0.9, my + d * 1.4, mx - hw * 0.9, my + d * 1.4, top[0][0], top[0][1]);
        g.closePath();
      }, { tongueY: [mx, my + d * 0.95], tongueW: 0.04, tongueH: 0.018 + 0.2 * d });
    } else {
      g.strokeStyle = P.lip;
      g.lineWidth = 0.022;
      path(g, top);
      g.stroke();
    }
  },
  6: (g, f, G) => {
    const { mx, my } = G;
    const o = G.open + 0.5 * f.jawDrop;
    if (o > 0.1) {
      const ry = 0.014 + 0.028 * Math.min(1.5, o);
      openArea(g, () => {
        g.beginPath();
        g.ellipse(mx, my + ry * 0.4, 0.022 + 0.006 * o, ry, 0, 0, TAU);
      });
    } else {
      g.fillStyle = P.lip;
      g.beginPath();
      g.ellipse(mx, my, 0.02, 0.014, 0, 0, TAU);
      g.fill();
    }
  },
  7: (g, f, G) => {
    const { mx, my } = G;
    const up = 0.018 * f.mouthForm;
    // (a little closed mouth with the tongue's tip poking out)
    const tx = mx + 0.012;
    g.fillStyle = P.tongue;
    g.strokeStyle = P.tongueSh;
    g.lineWidth = 0.01;
    g.beginPath();
    g.moveTo(tx - 0.03, my + 0.002);
    g.bezierCurveTo(tx - 0.03, my + 0.06, tx + 0.03, my + 0.06, tx + 0.03, my + 0.002);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(tx, my + 0.006);
    g.lineTo(tx, my + 0.032);
    g.stroke();
    g.strokeStyle = P.lip;
    g.lineWidth = 0.022;
    g.beginPath();
    g.moveTo(mx - 0.085, my - 0.006 - up);
    g.quadraticCurveTo(mx - 0.04, my + 0.012, mx, my + 0.004);
    g.quadraticCurveTo(mx + 0.045, my + 0.012, mx + 0.085, my - 0.006 - up);
    g.stroke();
  },
  8: (g, f, G) => {
    const { mx, my } = G;
    const o = Math.max(0.3, Math.min(1.5, G.open + 0.5 * f.jawDrop));
    const hw = 0.145;
    const up = 0.035 * Math.max(0, f.mouthForm);
    const tY = my - 0.006;
    const d = 0.035 + 0.06 * o;
    const shape = () => {
      g.beginPath();
      g.moveTo(mx - hw, tY - up);
      g.quadraticCurveTo(mx, tY + 0.018, mx + hw, tY - up);
      g.quadraticCurveTo(mx, tY + d * 2, mx - hw, tY - up);
      g.closePath();
    };
    shape();
    g.fillStyle = P.mouthIn;
    g.fill();
    g.save();
    shape();
    g.clip();
    // (a row of soft-tipped teeth above, a row below, meeting between)
    g.fillStyle = P.teeth;
    g.strokeStyle = P.teethSh;
    g.lineWidth = 0.007;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const x0 = mx - hw + (i / n) * hw * 2;
      const x1 = x0 + (hw * 2) / n;
      const xm = (x0 + x1) / 2;
      const yTop = tY + 0.012 - up * ((xm - mx) / hw) ** 2;
      g.beginPath();
      g.moveTo(x0, yTop - 0.03);
      g.lineTo(x0, yTop);
      g.quadraticCurveTo(xm, yTop + d * 0.7, x1, yTop);
      g.lineTo(x1, yTop - 0.03);
      g.closePath();
      g.fill();
      g.stroke();
    }
    for (let i = 0; i < n - 1; i++) {
      const x0 = mx - hw + ((i + 0.5) / n) * hw * 2;
      const x1 = x0 + (hw * 2) / n;
      const xm = (x0 + x1) / 2;
      const yB = tY + d * 1.05 + 0.02 - 0.05 * (((xm - mx) / hw) ** 2);
      g.beginPath();
      g.moveTo(x0, yB + 0.04);
      g.lineTo(x0, yB);
      g.quadraticCurveTo(xm, yB - d * 0.62, x1, yB);
      g.lineTo(x1, yB + 0.04);
      g.closePath();
      g.fill();
      g.stroke();
    }
    g.restore();
    shape();
    g.strokeStyle = P.lip;
    g.lineWidth = 0.02;
    g.stroke();
  },
};

// Marks on the face: blush lines over the cheeks, streaming tears. They pop in (markSize), never fade in.
function drawFaceMarks(g, f, life) {
  const bl = f.markBlush;
  if (bl > 0.01) {
    const s = markSize(bl);
    g.strokeStyle = P.blushLine;
    g.lineWidth = 0.017;
    for (const sd of [-1, 1]) {
      const [cx, cy] = par(f, sd * LAY.cheekX, LAY.cheekY - 0.01, 0.12);
      for (let i = -1; i <= 1; i++) {
        const x = cx + i * 0.05;
        const y = cy + Math.abs(i) * 0.008;
        const l = 0.032 * s * (i === 0 ? 1 : 0.85);
        g.beginPath();
        g.moveTo(x - l * 0.5, y + l);
        g.lineTo(x + l * 0.5, y - l);
        g.stroke();
      }
    }
  }
  const tr = f.markTears;
  if (tr > 0.01) {
    // (two streams welling over the lower lids and running down the cheeks: clear blue, widening as they go,
    // their edges rippling as they flow, a round drop gathering at each end; they grow down from the lids)
    const s = markSize(tr);
    for (const sd of [-1, 1]) {
      const [ex, ey] = par(f, sd * LAY.eyeX, LAY.eyeY, 0.16);
      const x0 = ex + sd * LAY.eyeW * 0.2;
      const y0 = ey + LAY.eyeH * 0.98;
      const len = Math.max(0.02, (1.04 - y0) * Math.min(1, s));
      const N = 20;
      const mid = [];
      const L = [];
      const Rr = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const p = [x0 + sd * 0.06 * u ** 1.4, y0 + len * u];
        // (wide as the eye where it spills over the lid, narrowing a little, its edges rippling as it flows)
        const wv = (0.11 - 0.025 * u) * (1 + 0.1 * Math.sin(u * 12 - life.tears * 7)) * Math.min(1, s);
        mid.push(p);
        L.push([p[0] - wv, p[1]]);
        Rr.push([p[0] + wv * (1 + 0.08 * Math.sin(u * 9 - life.tears * 6 + 1)), p[1]]);
      }
      const shape = [...L, ...Rr.slice().reverse()];
      const tg = g.createLinearGradient(0, y0, 0, y0 + len);
      tg.addColorStop(0, 'rgba(196,230,255,0.95)');
      tg.addColorStop(1, 'rgba(163,211,250,0.8)');
      g.fillStyle = tg;
      path(g, shape, true);
      g.fill();
      g.strokeStyle = P.tearMid;
      g.lineWidth = 0.012;
      g.stroke();
      // (soft streaks of light running down it)
      g.strokeStyle = 'rgba(255,255,255,0.8)';
      g.lineWidth = 0.012;
      for (const off of [-0.05, 0.035]) {
        path(g, mid.slice(1, 17).map(([x, y], i) => [x + off * (1 - i / 40), y]));
        g.stroke();
      }
      // (where it wells over the lid: a soft pool along it)
      g.fillStyle = P.tear;
      g.beginPath();
      g.ellipse(x0 - sd * 0.005, y0 - 0.004, 0.1 * Math.min(1, s), 0.026 * Math.min(1, s), 0, 0, TAU);
      g.fill();
      // (light on the water: a line down its lit side, a few soft dashes flowing)
      g.strokeStyle = '#ffffff';
      g.lineWidth = 0.013;
      g.globalAlpha = 0.9;
      path(g, mid.slice(2, 12).map(([x, y], i) => [x - 0.014 - 0.006 * (i / 10), y]));
      g.stroke();
      for (let j = 0; j < 2; j++) {
        const u = (((life.tears * 0.5 + j * 0.5) % 1) + 1) % 1;
        const q = mid[Math.min(N, Math.round(u * N))];
        g.beginPath();
        g.ellipse(q[0] + 0.012, q[1], 0.008, 0.02, 0, 0, TAU);
        g.fillStyle = '#ffffff';
        g.fill();
      }
      g.globalAlpha = 1;
      // (a round drop gathering at the stream's end)
      const e = mid[N];
      const r = 0.042 * s;
      g.fillStyle = P.tear;
      g.beginPath();
      g.arc(e[0], e[1] + r * 0.4, r, 0, TAU);
      g.fill();
      g.strokeStyle = P.tearInk;
      g.stroke();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(e[0] - r * 0.35, e[1] + r * 0.1, r * 0.28, 0, TAU);
      g.fill();
    }
  }
}
// Marks over the hair: the anger mark on the forehead's corner, the sweat drop by the temple.
export function drawOverMarks(g, f) {
  const life = markLife(f.t ?? 0, f.seed ?? 0);
  if (f.markAnger > 0.01) {
    const s = markSize(f.markAnger) * life.anger;
    g.save();
    g.translate(0.56, -0.4);
    g.scale(s, s);
    for (let q = 0; q < 4; q++) {
      g.save();
      g.rotate((q * Math.PI) / 2 + Math.PI / 4);
      g.beginPath();
      g.moveTo(0.045, -0.105);
      g.quadraticCurveTo(0.045, -0.045, 0.105, -0.045);
      g.strokeStyle = P.angerLt;
      g.lineWidth = 0.07;
      g.stroke();
      g.strokeStyle = P.anger;
      g.lineWidth = 0.042;
      g.stroke();
      g.restore();
    }
    g.restore();
  }
  if (f.markSweat > 0.01) {
    const s = markSize(f.markSweat);
    const p = life.sweat;
    // (it forms at the temple, slides down, shrinks away and forms again)
    const grow = p < 0.14 ? Math.min(1.08, Math.max(0, (p / 0.14) * 1.08)) : p > 0.86 ? 1 - smooth((p - 0.86) / 0.14) : 1;
    const y = -0.2 + 0.22 * smooth((p - 0.1) / 0.8);
    const r = 0.085 * s * grow;
    if (r > 0.002) {
      g.save();
      g.translate(-0.86, y);
      g.beginPath();
      g.moveTo(0, -r * 1.9);
      g.bezierCurveTo(r * 0.35, -r * 1.2, r * 1.05, -r * 0.35, r, r * 0.15);
      g.arc(0, r * 0.15, r, 0, Math.PI);
      g.bezierCurveTo(-r * 1.05, -r * 0.35, -r * 0.35, -r * 1.2, 0, -r * 1.9);
      g.closePath();
      g.fillStyle = P.tear;
      g.fill();
      g.strokeStyle = P.tearInk;
      g.lineWidth = 0.018;
      g.stroke();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(-r * 0.35, -r * 0.1, r * 0.22, r * 0.36, 0.3, 0, TAU);
      g.fill();
      g.restore();
    }
  }
}

// A pair of test animal ears (only to show the ear controls): soft round-tipped ears on top of the head,
// perking up, drooping out and down, flicking at the tip.
export function drawEars(g, f) {
  g.save();
  g.lineJoin = 'round';
  for (const sd of [-1, 1]) {
    const perk = f.earPerk;
    const flick = f.earFlick * (0.6 + 0.4 * Math.sin((f.t ?? 0) * 20));
    const base = [sd * 0.5, -0.78];
    const rot = sd * (0.36 - 0.22 * Math.max(0, perk) + 1.2 * Math.max(0, -perk));
    const len = 0.52 * (1 + 0.12 * perk);
    g.save();
    g.translate(base[0], base[1]);
    g.rotate(rot);
    const tip = [sd * -0.02 - sd * 0.12 * flick, -len];
    const ear = (sc) => {
      g.beginPath();
      g.moveTo(-0.17 * sc, 0.05);
      g.bezierCurveTo(-0.2 * sc, -len * 0.4, tip[0] - 0.06 * sc, tip[1] + 0.03, tip[0], tip[1] * sc);
      g.bezierCurveTo(tip[0] + 0.06 * sc, tip[1] + 0.03, 0.2 * sc, -len * 0.4, 0.17 * sc, 0.05);
      g.closePath();
    };
    ear(1);
    g.fillStyle = P.ear;
    g.strokeStyle = P.skinInk;
    g.lineWidth = 0.06;
    g.stroke();
    g.fill();
    ear(0.62);
    g.fillStyle = P.earIn;
    g.fill();
    g.restore();
  }
  g.restore();
}
