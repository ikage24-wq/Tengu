// Lady Chanterelle, final art (2026-11-29; drawn from scratch after the concept, "a concept is only a
// placeholder"). The badger forager of Rootwood Hollow's root cellar: fussy, prim, a little motherly, and
// furious about boots on her mushroom beds. On her own dressed copy of the blank bases' rig (rig.js) on the
// maiden's build (body.js); her head painted in head.js. Her outfit:
//   (2026-11-29, the player: "not everyone should be wearing a dress": a forager's outfit now.) A cream
//   blouse with a lace collar and a rust bow at her throat, its puffed sleeves rolled into a cuff.
//   Moss-green short dungarees: a bib with a stitched pocket and a mushroom on it, straps over her
//   shoulders with brass buttons, shorts to mid-thigh with turned-up cuffs, her charcoal badger legs below.
//   Tall brown leather boots laced to below the knee, a folded cuff at the top.
//   Charcoal gardening gloves to mid-forearm, their cuffs trimmed in ivory fluff (her badger paws), every
//   finger rigged. Dark stockings and little brown lace-up boots.
//   A full bushy badger tail, grizzled charcoal to an ivory tip, swinging behind her.
//   Props: a willow trug of chanterelles hung on her near forearm, and in that hand a silver trowel; her far
//   hand on her hip, or wagging a finger at you.
import { dressRig } from './rig.js';
import { heldMark } from '../bossart/held.js';
import { makeParts, aboutPivot, bendDraw, bendMap } from '../bossart/parts.js';
import { mixHex } from '../bossart/kit.js';
import { drawHeadBack, drawHeadFront, G as HG, FACES, faceBones } from './head.js';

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
  ink: '#86584a',
  skin: ['#fffaf4', '#fdede0', '#f2d0c0', '#dcac9a'],
  dress: ['#ffe4a6', '#f8bc62', '#e6923e', '#bc6a2c'],
  apron: ['#fffef8', '#fcf4e4', '#eedfc4', '#d2bc9c'],
  rust: ['#f08a6a', '#cc5a40', '#9a3a26'],
  glove: ['#6a6476', '#453f50', '#302b38', '#1e1a24'],
  fluff: ['#ffffff', '#f6efe2', '#ddd0bc'],
  stock: ['#5a5466', '#3a3544', '#26222e'],
  boot: ['#c48a58', '#9a6438', '#6a4024', '#3e2414'],
  willow: ['#f0cc8a', '#d4a462', '#a8743e', '#6e4622'],
  steel: ['#ffffff', '#e2e6f0', '#a8b0c4', '#6e768c'],
  cap: ['#fff0b8', '#ffd270', '#f4aa3e', '#c87a26'],
  // (2026-11-29: her forager's dungarees, moss green, so her gold hair stands out)
  moss: ['#c8d8a0', '#94ae66', '#6a8446', '#485e2e', '#2e3e1c'],
  brass: ['#fff2b8', '#f0c860', '#c8962c', '#7a5214'],
};
const INK = L.ink;
// (drawn BIGK times her base's size; her lines thinned to match, so they're as fine on screen as the
// other bosses')
// (2026-11-29: a little smaller than the others, short and stocky; her legs 7 shorter in body.js, the rig
// drawn DROP lower so her feet stay on the ground)
const BIGK = 1.66;
const LW = 2 / BIGK;
const DROP_BODY = 7 / Math.max(200 / 160, 206 / 148);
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
const HCY = 47.8;
const HS = 1.24;
function head(ctx, a, mode, D, part) {
  ctx.save();
  enter(ctx, a, D, 'head');
  const n = D.J.neck;
  ctx.translate(n[0], n[1]);
  ctx.scale(HS, HS);
  ctx.translate(-n[0], -n[1]);
  ctx.translate(HCX, HCY);
  ctx.scale(HG, HG);
  const q = a.ch ?? {};
  const flash = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  if (part === 'back') drawHeadBack(ctx, a, mode, q, flash);
  else drawHeadFront(ctx, a, mode, q, flash);
  ctx.restore();
}

// ---------- The bodice (over the torso, clipped to its outline this frame) ----------
function bodice(ctx, a, mode, S, D) {
  if (mode === 'line' || !a.blTorsoPts) return;
  ctx.save();
  bodyPath(ctx, a);
  ctx.clip();
  // the blouse: cream, lit from the upper right, deepening toward her far side
  ctx.fillStyle = flashed(a, L.apron[1]);
  ctx.fillRect(-500, -500, 1000, 1000);
  ctx.save();
  enter(ctx, a, D, 'chest');
  const cx = 80.7;
  const bg = ctx.createLinearGradient(62, 0, 100, 0);
  bg.addColorStop(0, rgbaOf(L.apron[3], 0.75));
  bg.addColorStop(0.45, rgbaOf(L.apron[2], 0));
  bg.addColorStop(0.8, rgbaOf('#ffffff', 0.5));
  bg.addColorStop(1, rgbaOf(L.apron[3], 0.45));
  ctx.fillStyle = bg;
  ctx.fillRect(50, 50, 62, 50);
  // the blouse's soft folds gathered at the neckline
  for (const sd of [-1, 1]) line(ctx, [[cx + sd * 2.6, 66.6], [cx + sd * 4.4, 69.4], [cx + sd * 5.6, 72]], rgbaOf(L.apron[3], 0.6), 0.35);
  // the dungarees' bib: moss green, from the waist up her chest, its top corners rounded, a stitched seam
  // round it, a pocket with a stitched mushroom; straps up over her shoulders, brass buttons at their ends
  const bb = clamp(a.parts?.bib ?? 0, -0.8, 0.8);
  const bib = () => {
    ctx.beginPath();
    ctx.moveTo(cx - 6.2, 88.6);
    ctx.lineTo(cx - 5.4, 74.4 - bb * 0.6);
    ctx.quadraticCurveTo(cx - 5.3, 72.6 - bb, cx - 3.6, 72.5 - bb);
    ctx.lineTo(cx + 3.6, 72.5 - bb);
    ctx.quadraticCurveTo(cx + 5.3, 72.6 - bb, cx + 5.4, 74.4 - bb * 0.6);
    ctx.lineTo(cx + 6.2, 88.6);
    ctx.closePath();
  };
  // (2026-11-29, more bones: each strap's top slides with its shoulder, strapN/F; the bib's top lifts as she
  // breathes, bib)
  for (const sd of [-1, 1]) {
    const so = a.parts?.[sd > 0 ? 'strapN' : 'strapF'] ?? 0;
    ctx.beginPath();
    ctx.moveTo(cx + sd * 3.4, 73.4);
    ctx.lineTo(cx + sd * 5.2, 73.2);
    ctx.lineTo(cx + sd * (9.6 + so), 62 - Math.abs(so) * 0.4);
    ctx.lineTo(cx + sd * (7.2 + so), 62 - Math.abs(so) * 0.4);
    ctx.closePath();
    ctx.fillStyle = flashed(a, sd > 0 ? L.moss[1] : L.moss[2]);
    ctx.fill();
    ctx.setLineDash([0.6, 0.45]);
    line(ctx, [[cx + sd * 4.2, 72.6], [cx + sd * 8.2, 63]], rgbaOf(L.moss[0], 0.7), 0.16);
    ctx.setLineDash([]);
  }
  // (the bib's soft shadow on the blouse, then the bib)
  ctx.save();
  ctx.translate(-0.4, 0.6);
  bib();
  ctx.fillStyle = rgbaOf(L.apron[3], 0.6);
  ctx.fill();
  ctx.restore();
  bib();
  const mg = ctx.createLinearGradient(cx - 6, 0, cx + 6, 0);
  mg.addColorStop(0, flashed(a, L.moss[3]));
  mg.addColorStop(0.35, flashed(a, L.moss[2]));
  mg.addColorStop(0.75, flashed(a, L.moss[1]));
  mg.addColorStop(1, flashed(a, L.moss[2]));
  ctx.fillStyle = mg;
  ctx.fill();
  ctx.strokeStyle = rgbaOf(L.moss[4], 0.8);
  ctx.lineWidth = 0.3;
  ctx.stroke();
  ctx.save();
  bib();
  ctx.clip();
  ctx.setLineDash([0.6, 0.45]);
  ctx.beginPath();
  ctx.moveTo(cx - 5.4, 88.4);
  ctx.lineTo(cx - 4.7, 74.6);
  ctx.quadraticCurveTo(cx - 4.6, 73.3, cx - 3.4, 73.3);
  ctx.lineTo(cx + 3.4, 73.3);
  ctx.quadraticCurveTo(cx + 4.6, 73.3, cx + 4.7, 74.6);
  ctx.lineTo(cx + 5.4, 88.4);
  ctx.strokeStyle = rgbaOf(L.moss[0], 0.75);
  ctx.lineWidth = 0.17;
  ctx.stroke();
  ctx.setLineDash([]);
  // (2026-11-29, "rich, never plain") an embroidered border along the bib's top: a band a shade lighter between
  // two stitched lines, tiny red-and-gold mushrooms and cream dots in turn along it
  ctx.fillStyle = rgbaOf(L.moss[0], 0.35);
  ctx.fillRect(cx - 5.4, 73.5, 10.8, 1.7);
  for (let k = 0; k < 6; k++) {
    const x = cx - 4.2 + k * 1.7;
    if (k % 2) {
      ell(ctx, x, 74.35, 0.22, 0.22);
      ctx.fillStyle = flashed(a, L.apron[0]);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(x - 0.55, 74.4);
      ctx.quadraticCurveTo(x, 73.6, x + 0.55, 74.4);
      ctx.closePath();
      ctx.fillStyle = flashed(a, k % 4 ? L.cap[2] : L.rust[1]);
      ctx.fill();
      line(ctx, [[x, 74.4], [x, 74.95]], flashed(a, L.apron[0]), 0.2);
    }
  }
  // the pocket: a rounded patch, its top folded over, a little chanterelle stitched on it
  const px = cx + 0.4;
  const py = 79.6;
  ctx.beginPath();
  ctx.moveTo(px - 3.2, py - 2.4);
  ctx.lineTo(px + 3.2, py - 2.4);
  ctx.lineTo(px + 3, py + 2);
  ctx.quadraticCurveTo(px, py + 3.4, px - 3, py + 2);
  ctx.closePath();
  ctx.fillStyle = flashed(a, L.moss[1]);
  ctx.fill();
  ctx.strokeStyle = rgbaOf(L.moss[4], 0.6);
  ctx.lineWidth = 0.2;
  ctx.stroke();
  line(ctx, [[px - 3.2, py - 1.6], [px + 3.2, py - 1.6]], rgbaOf(L.moss[3], 0.7), 0.22);
  ctx.beginPath();
  ctx.moveTo(px - 1.5, py + 0.9);
  ctx.quadraticCurveTo(px, py - 1.2, px + 1.5, py + 0.9);
  ctx.closePath();
  ctx.fillStyle = flashed(a, L.cap[2]);
  ctx.fill();
  line(ctx, [[px, py + 0.9], [px, py + 2]], rgbaOf(L.apron[1], 1), 0.4);
  glow(ctx, cx + 3, 76, 4, '#ffffff', 0.22);
  ctx.restore();
  // (2026-11-29, "very detailed") rivets at the pocket's top corners
  for (const sd of [-1, 1]) {
    ell(ctx, cx + 0.4 + sd * 3, 77.2, 0.3, 0.3);
    ctx.fillStyle = flashed(a, L.brass[1]);
    ctx.fill();
  }
  // brass buckles where the straps meet the bib: a rounded frame, a prong across it, the strap's tongue
  // through it, and the button below
  for (const sd of [-1, 1]) {
    const bx = cx + sd * 4.6;
    ctx.beginPath();
    ctx.roundRect(bx - 1.1, 71.5, 2.2, 1.6, 0.4);
    ctx.strokeStyle = flashed(a, L.brass[2]);
    ctx.lineWidth = 0.4;
    ctx.stroke();
    line(ctx, [[bx, 71.6], [bx, 73]], flashed(a, L.brass[0]), 0.18);
    line(ctx, [[bx - 0.9, 71.9], [bx + 0.9, 71.9]], rgbaOf(L.brass[0], 0.7), 0.12);
  }
  for (const sd of [-1, 1]) {
    ell(ctx, cx + sd * 4.3, 73.6, 0.75, 0.75);
    ctx.fillStyle = flashed(a, L.brass[2]);
    ctx.fill();
    ell(ctx, cx + sd * 4.3 - 0.2, 73.35, 0.32, 0.32);
    ctx.fillStyle = flashed(a, L.brass[0]);
    ctx.fill();
  }
  ctx.restore();
  // below the waist: the dungarees' seat, moss green, a stitched waist seam
  ctx.save();
  enter(ctx, a, D, 'torso');
  const sg = ctx.createLinearGradient(66, 0, 96, 0);
  sg.addColorStop(0, flashed(a, L.moss[3]));
  sg.addColorStop(0.55, flashed(a, L.moss[1]));
  sg.addColorStop(1, flashed(a, L.moss[2]));
  ctx.fillStyle = sg;
  ctx.fillRect(40, 87.6, 82, 60);
  line(ctx, [[66, 88.2], [80.7, 89], [96, 88.2]], rgbaOf(L.moss[4], 0.5), 0.5);
  ctx.setLineDash([0.6, 0.45]);
  line(ctx, [[66, 89.4], [80.7, 90.2], [96, 89.4]], rgbaOf(L.moss[0], 0.6), 0.17);
  ctx.setLineDash([]);
  ctx.restore();
  ctx.restore();
}
// Her shorts' legs: moss green to mid-thigh, a little flared, a turned-up cuff stitched round, a soft fold
// down the inside; along each leg's own points (drawn over her stocking).
function legIndex(pts, q) {
  let k = 0;
  for (let i = 1; i < pts.length; i++) if (Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1]) < Math.hypot(pts[k][0] - q[0], pts[k][1] - q[1])) k = i;
  return k;
}
function shorts(ctx, a, mode, D, side) {
  const lg = a.blShapes?.[`leg${side}`];
  if (!lg) return;
  const { pts, wl, hip, knee } = lg;
  const ki = legIndex(pts, knee);
  const hi = legIndex(pts, hip);
  // (to a little past halfway down the thigh)
  const end = Math.max(hi + 2, Math.round(mix(hi, ki, 0.42)));
  const P = pts.slice(0, end + 1);
  const n = P.length;
  const W = P.map((p, i) => wl[i] * (1.14 + 0.14 * (i / (n - 1))));
  const near = side === 'N';
  D.skin.tubePath(ctx, P, W);
  paint(ctx, a, mode, near ? L.moss[2] : L.moss[3]);
  const e0 = P[n - 2];
  const e1 = P[n - 1];
  const dl = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) || 1;
  const dx = (e1[0] - e0[0]) / dl;
  const dy = (e1[1] - e0[1]) / dl;
  const cw = W[n - 1] * 1.02;
  // the turned-up cuff: a flat band across the leg, its ends rounded
  const cuff = () => {
    const hw = cw * 0.5;
    const pa = (u, v) => [e1[0] - dy * u * hw + dx * v, e1[1] + dx * u * hw + dy * v];
    ctx.beginPath();
    ctx.moveTo(...pa(-1, -1));
    ctx.lineTo(...pa(1, -1));
    ctx.quadraticCurveTo(...pa(1.14, 0), ...pa(1, 1));
    ctx.lineTo(...pa(-1, 1));
    ctx.quadraticCurveTo(...pa(-1.14, 0), ...pa(-1, -1));
    ctx.closePath();
  };
  if (mode !== 'fill') {
    cuff();
    paint(ctx, a, mode, L.moss[1]);
    return;
  }
  ctx.save();
  D.skin.tubePath(ctx, P, W);
  ctx.clip();
  const g = ctx.createLinearGradient(e1[0] - dy * cw * 0.6, e1[1] + dx * cw * 0.6, e1[0] + dy * cw * 0.6, e1[1] - dx * cw * 0.6);
  const C = near ? [L.moss[3], L.moss[2], L.moss[1]] : [L.moss[4], L.moss[3], L.moss[2]];
  g.addColorStop(0, flashed(a, C[0]));
  g.addColorStop(0.55, flashed(a, C[1]));
  g.addColorStop(0.85, flashed(a, C[2]));
  g.addColorStop(1, flashed(a, C[1]));
  ctx.fillStyle = g;
  ctx.fillRect(-500, -500, 1000, 1000);
  line(ctx, [[P[1][0], P[1][1]], [mix(P[1][0], e1[0], 0.6), mix(P[1][1], e1[1], 0.6)]], rgbaOf(L.moss[4], 0.3), 0.4);
  // (2026-11-29, "very detailed") a darned patch on the far leg (the trug hides the near), a lighter square
  // stitched on round its edge
  if (!near) {
    const pc = [mix(P[1][0], e1[0], 0.55) + dy * cw * 0.12, mix(P[1][1], e1[1], 0.55)];
    const hs = cw * 0.2;
    ctx.save();
    ctx.translate(...pc);
    ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2 + 0.12);
    ctx.beginPath();
    ctx.roundRect(-hs, -hs, hs * 2, hs * 2, 0.3);
    ctx.fillStyle = flashed(a, L.moss[0]);
    ctx.fill();
    ctx.setLineDash([0.4, 0.35]);
    ctx.strokeStyle = rgbaOf(L.moss[3], 0.9);
    ctx.lineWidth = 0.16;
    ctx.beginPath();
    ctx.roundRect(-hs + 0.3, -hs + 0.3, hs * 2 - 0.6, hs * 2 - 0.6, 0.2);
    ctx.stroke();
    ctx.setLineDash([]);
    line(ctx, [[-hs * 0.4, -hs * 0.2], [hs * 0.4, hs * 0.3]], rgbaOf(L.moss[3], 0.6), 0.14);
    ctx.restore();
  }
  ctx.restore();
  // (2026-11-29, "rich, never plain") a cream lace frill peeking under the cuff: small round scallops, a fine
  // thread pattern
  {
    const hw = cw * 0.5;
    const pa = (u, v) => [e1[0] - dy * u * hw + dx * v, e1[1] + dx * u * hw + dy * v];
    ctx.beginPath();
    ctx.moveTo(...pa(-1, 0.6));
    const nS = 5;
    // (2026-11-29, more bones: each scallop its own joint of a chain, frillN/F, so a flutter runs along it)
    const fch = a.parts?.[`frill${side}Chain`] ?? [0, 0, 0, 0, 0];
    let acc = 0;
    for (let k = 0; k < nS; k++) {
      const u0 = -1 + (k / nS) * 2;
      const u1 = -1 + ((k + 1) / nS) * 2;
      acc += fch[k] ?? 0;
      ctx.quadraticCurveTo(...pa((u0 + u1) / 2 + acc * 0.25, 2.4 + acc * 1.6), ...pa(u1, 0.6));
    }
    ctx.closePath();
    ctx.fillStyle = flashed(a, near ? L.apron[0] : L.apron[2]);
    ctx.fill();
    for (let k = 0; k < nS; k++) {
      const q = pa(-1 + ((k + 0.5) / nS) * 2, 1.5);
      ell(ctx, q[0], q[1], 0.25, 0.25);
      ctx.fillStyle = rgbaOf(L.apron[3], 0.6);
      ctx.fill();
    }
  }
  cuff();
  ctx.fillStyle = flashed(a, near ? L.moss[1] : L.moss[2]);
  ctx.fill();
  ctx.save();
  cuff();
  ctx.clip();
  ctx.setLineDash([0.55, 0.4]);
  line(ctx, [[e1[0] - dx * 0.2 - dy * cw * 0.5, e1[1] - dy * 0.2 + dx * cw * 0.5], [e1[0] - dx * 0.2 + dy * cw * 0.5, e1[1] - dy * 0.2 - dx * cw * 0.5]], rgbaOf(L.moss[0], 0.8), 0.16);
  ctx.setLineDash([]);
  line(ctx, [[e1[0] - dx * 0.75 - dy * cw * 0.5, e1[1] - dy * 0.75 + dx * cw * 0.5], [e1[0] - dx * 0.75 + dy * cw * 0.5, e1[1] - dy * 0.75 - dx * cw * 0.5]], rgbaOf('#ffffff', 0.35), 0.25);
  ctx.restore();
}
// Her tall boots' shafts: brown leather from the ankle to just below the knee, a folded cuff at the top, laces
// crossing up the front, a sheen down the lit side (along the leg's points, over the stocking).
function bootShaft(ctx, a, mode, D, side) {
  const lg = a.blShapes?.[`leg${side}`];
  if (!lg) return;
  const { pts, wl, knee } = lg;
  const ki = Math.min(pts.length - 2, legIndex(pts, knee) + 1);
  const P = pts.slice(ki);
  const W = wl.slice(ki).map((w) => w + 1.1);
  const near = side === 'N';
  D.skin.tubePath(ctx, P, W);
  paint(ctx, a, mode, near ? L.boot[1] : L.boot[2]);
  const t0 = P[0];
  const t1 = P[1];
  const dl = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]) || 1;
  const dx = (t1[0] - t0[0]) / dl;
  const dy = (t1[1] - t0[1]) / dl;
  const cw = W[0] * 1.08;
  // (2026-11-29, more bones: the cuff flexes on its own as she steps and stamps, cuffN/F)
  const cf = clamp(a.parts?.[`cuff${side}`] ?? 0, -0.35, 0.35);
  const cuffB = () => {
    const hw = cw * 0.5;
    const pa0 = (u, v) => [t0[0] - dy * u * hw + dx * v, t0[1] + dx * u * hw + dy * v];
    const pa = (u, v) => {
      const [px, py] = pa0(u, v);
      const c0 = Math.cos(cf * (v + 1.6) * 0.4);
      const s0 = Math.sin(cf * (v + 1.6) * 0.4);
      return [t0[0] + (px - t0[0]) * c0 - (py - t0[1]) * s0, t0[1] + (px - t0[0]) * s0 + (py - t0[1]) * c0];
    };
    ctx.beginPath();
    ctx.moveTo(...pa(-1, -1.1));
    ctx.quadraticCurveTo(...pa(0, -1.6), ...pa(1, -1.1));
    ctx.quadraticCurveTo(...pa(1.1, 0.4), ...pa(0.96, 1.6));
    ctx.quadraticCurveTo(...pa(0, 2), ...pa(-0.96, 1.6));
    ctx.quadraticCurveTo(...pa(-1.1, 0.4), ...pa(-1, -1.1));
    ctx.closePath();
  };
  if (mode !== 'fill') {
    cuffB();
    paint(ctx, a, mode, L.boot[0]);
    return;
  }
  ctx.save();
  D.skin.tubePath(ctx, P, W);
  ctx.clip();
  const e = P[P.length - 1];
  const g = ctx.createLinearGradient(t0[0] - dy * cw * 0.6, t0[1] + dx * cw * 0.6, t0[0] + dy * cw * 0.6, t0[1] - dx * cw * 0.6);
  const C = near ? [L.boot[3], L.boot[2], L.boot[1], L.boot[0]] : [L.boot[3], L.boot[3], L.boot[2], L.boot[1]];
  g.addColorStop(0, flashed(a, C[0]));
  g.addColorStop(0.4, flashed(a, C[1]));
  g.addColorStop(0.78, flashed(a, C[2]));
  g.addColorStop(0.9, flashed(a, C[3]));
  g.addColorStop(1, flashed(a, C[2]));
  ctx.fillStyle = g;
  ctx.fillRect(-500, -500, 1000, 1000);
  // the laces: brass eyelets up either side of the front, a fine cream lace criss-crossing between them
  const nL = 4;
  const eyes = [];
  for (let i = 0; i < nL; i++) {
    const u = (i + 0.7) / (nL + 0.9);
    const c0 = [mix(t0[0], e[0], u), mix(t0[1], e[1], u)];
    const hw = mix(W[0], W[W.length - 1], u) * 0.14;
    eyes.push([[c0[0] - dy * hw, c0[1] + dx * hw], [c0[0] + dy * hw, c0[1] - dx * hw]]);
  }
  for (let i = 0; i < nL - 1; i++) {
    line(ctx, [eyes[i][0], eyes[i + 1][1]], 'rgba(255,240,215,0.8)', 0.16);
    line(ctx, [eyes[i][1], eyes[i + 1][0]], 'rgba(255,240,215,0.6)', 0.16);
  }
  for (const pr of eyes) for (const q of pr) {
    ell(ctx, q[0], q[1], 0.22, 0.22);
    ctx.fillStyle = flashed(a, L.brass[1]);
    ctx.fill();
  }
  ctx.restore();
  cuffB();
  const cg = ctx.createLinearGradient(t0[0], t0[1] - 1.6, t0[0], t0[1] + 2);
  cg.addColorStop(0, flashed(a, L.boot[0]));
  cg.addColorStop(1, flashed(a, L.boot[2]));
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.save();
  cuffB();
  ctx.clip();
  ctx.setLineDash([0.5, 0.4]);
  line(ctx, [[t0[0] - dy * cw * 0.45 + dx * 1.1, t0[1] + dx * cw * 0.45 + dy * 1.1], [t0[0] + dy * cw * 0.45 + dx * 1.1, t0[1] - dx * cw * 0.45 + dy * 1.1]], 'rgba(255,236,205,0.7)', 0.15);
  ctx.setLineDash([]);
  ctx.restore();
  // (2026-11-29, "very detailed") the laces tied in a little bow at the front of the cuff
  const bw = [t0[0] + dy * cw * 0.12 + dx * 2.2, t0[1] - dx * cw * 0.12 + dy * 2.2];
  for (const sd of [-1, 1]) {
    ell(ctx, bw[0] + sd * 0.7, bw[1] - 0.2, 0.62, 0.42, sd * 0.4);
    ctx.strokeStyle = 'rgba(255,240,215,0.9)';
    ctx.lineWidth = 0.2;
    ctx.stroke();
    line(ctx, [[bw[0], bw[1]], [bw[0] + sd * 0.4, bw[1] + 1.1]], 'rgba(255,240,215,0.85)', 0.18);
  }
}

// ---------- Sleeves: short puffs, their hems turned up in a cream band; the charcoal gloves' cuffs ----------
function sleeve(ctx, a, mode, D, side) {
  const sh = a.blShapes?.[`arm${side}`];
  if (!sh) return;
  const n = sh.pts.length;
  // Her forearms: from the elbow her skin darkens in one soft gradient into charcoal toward the hand, like a
  // badger's dark legs (2026-11-29, the player: "just make it a gradient to fit", after a white fluff cuff
  // over a glove's hard edge never sat right at a bent elbow). Painted over the arm's own skin, inside its
  // outline, so there is no edge, no cuff and no outline of its own.
  if (mode === 'fill') {
    let ke = 0;
    let bd = Infinity;
    sh.pts.forEach((p, i) => {
      const d = Math.hypot(p[0] - sh.el[0], p[1] - sh.el[1]);
      if (d < bd) {
        bd = d;
        ke = i;
      }
    });
    const pts = sh.pts.slice(ke, n);
    if (pts.length > 1) {
      const e0 = pts[0];
      const e1 = pts[pts.length - 1];
      const g = ctx.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
      const C = side === 'F' ? L.glove[2] : L.glove[1];
      g.addColorStop(0, rgbaOf(C, 0));
      g.addColorStop(0.18, rgbaOf(C, 0.12));
      g.addColorStop(0.5, rgbaOf(C, 0.85));
      g.addColorStop(0.7, rgbaOf(C, 1));
      g.addColorStop(1, rgbaOf(C, 1));
      ctx.save();
      // (cut square at the elbow, across the forearm, so none of it reaches up the upper arm)
      const q = pts[Math.min(pts.length - 1, 3)];
      const ang = Math.atan2(q[1] - e0[1], q[0] - e0[0]);
      ctx.beginPath();
      ctx.translate(...e0);
      ctx.rotate(ang);
      ctx.rect(0, -60, 120, 120);
      ctx.rotate(-ang);
      ctx.translate(-e0[0], -e0[1]);
      ctx.clip();
      ctx.beginPath();
      D.skin.tubePath(ctx, sh.pts.slice(Math.max(0, ke - 1), n), sh.wl.slice(Math.max(0, ke - 1), n).map((w) => w + 0.1));
      ctx.fillStyle = a.flash > 0 ? flashed(a, C) : g;
      ctx.fill();
      // (a soft sheen down the dark part)
      const lit = ctx.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
      lit.addColorStop(0, rgbaOf(L.glove[0], 0));
      lit.addColorStop(0.55, rgbaOf(L.glove[0], side === 'N' ? 0.5 : 0.3));
      lit.addColorStop(1, rgbaOf(L.glove[0], side === 'N' ? 0.5 : 0.3));
      line(ctx, pts.slice(0, pts.length - 1).map(([x, y]) => [x + 0.5, y]), lit, 0.6);
      ctx.restore();
    }
  }
  // the puff over the shoulder: built rigid in the upper arm's frame (down the arm and across it), a round
  // dome over the shoulder, full sides, gathered into a cream band at its hem
  const c = sh.sh;
  const ud = [sh.el[0] - c[0], sh.el[1] - c[1]];
  const ul = Math.hypot(...ud) || 1;
  const u = [ud[0] / ul, ud[1] / ul];
  const v = [-u[1], u[0]];
  const P = (du, dv) => [c[0] + u[0] * du + v[0] * dv, c[1] + u[1] * du + v[1] * dv];
  // (2026-11-29, more bones: each puff its own soft bone, puffN/F: it swells (+) and squashes (-) as her arm
  // swings and she's jolted, keeping its volume)
  const pf = clamp(a.parts?.[`puff${side}`] ?? 0, -0.6, 0.6);
  const r = sh.ball + 0.9;
  // (a blouse sleeve rolled up to above the elbow)
  const lp = ul * 0.62 * (1 - pf * 0.06);
  const wp = (r + 0.5) * (1 + pf * 0.08);
  const puff = () => {
    ctx.beginPath();
    ctx.moveTo(...P(0, r));
    ctx.bezierCurveTo(...P(lp * 0.35, wp * 1.16), ...P(lp * 0.8, wp * 1.1), ...P(lp, wp * 0.86));
    ctx.quadraticCurveTo(...P(lp + 1.1, 0), ...P(lp, -wp * 0.86));
    ctx.bezierCurveTo(...P(lp * 0.8, -wp * 1.1), ...P(lp * 0.35, -wp * 1.16), ...P(0, -r));
    const a0 = Math.atan2(-v[1], -v[0]);
    ctx.arc(c[0], c[1], r, a0, a0 + Math.PI, true);
    ctx.closePath();
  };
  puff();
  paint(ctx, a, mode, side === 'F' ? L.apron[2] : L.apron[1]);
  if (mode === 'fill') {
    ctx.save();
    puff();
    ctx.clip();
    glow(ctx, ...P(-r * 0.2, -r * 0.2), r * 1.3, '#ffffff', side === 'N' ? 0.9 : 0.5);
    glow(ctx, ...P(lp, 0), wp * 0.9, L.apron[3], 0.6);
    // its gathers: soft creases running into the band
    for (const k of [-0.35, 0.35]) line(ctx, [P(lp * 0.45, k * wp * 1.02), P(lp * 0.8, k * wp * 0.95), P(lp, k * wp * 0.8)], rgbaOf(L.apron[3], 0.5), 0.3);
    ctx.restore();
  }
  // the rolled cuff at its hem
  const band = () => {
    ctx.beginPath();
    ctx.moveTo(...P(lp - 0.5, wp * 0.86));
    ctx.quadraticCurveTo(...P(lp + 0.4, 0), ...P(lp - 0.5, -wp * 0.86));
    ctx.lineTo(...P(lp + 0.15, -wp * 0.82));
    ctx.quadraticCurveTo(...P(lp + 1.05, 0), ...P(lp + 0.15, wp * 0.82));
    ctx.closePath();
  };
  band();
  paint(ctx, a, mode, side === 'F' ? L.apron[3] : L.apron[2]);
}

// Her far forearm and hand, drawn again in front of her body (2026-11-29: the trug hangs from her far fist, that
// arm brought round before her waist; the base draws the far arm behind her body, so from the elbow on it is
// drawn again here, over her front): the forearm's skin darkening to charcoal toward the hand, the trug, then the
// hand over its handle.
function farArmFront(ctx, a, mode, D) {
  const sh = a.blShapes?.armF;
  if (!sh) return;
  const n = sh.pts.length;
  let ke = 0;
  let bd = Infinity;
  sh.pts.forEach((q, i) => {
    const d = Math.hypot(q[0] - sh.el[0], q[1] - sh.el[1]);
    if (d < bd) {
      bd = d;
      ke = i;
    }
  });
  // Where the arm drawn in front of her starts (2026-11-29, the player: "arms enters her body", then "her right
  // hands ... it still streches"). Her far arm hangs behind her body; from where it comes round her far side it
  // is in front of her, so it is drawn here from that point on, at its true length: while her elbow sits at her
  // side that is the elbow; when her elbow comes forward of her body, the part of her upper arm from where it
  // rounds her far edge is drawn too, then the elbow and forearm (never a forearm stretched out from her edge,
  // never one coming out of her chest). The start is a place along the arm (s, in its points), eased so a hop
  // of her outline's edge as a deep bend folds it never shows.
  // (a.mo.farArmIn: how far inside her outline the drawn arm starts; a.mo.farArmStretch: its drawn length
  // against the arm's own along the same span; both for tests/rig-use.test.js)
  const body = a.blTorsoPts;
  const edgeAt = (y) => {
    const xs = [];
    for (let i = 0; i < body.length; i++) {
      const [x0, y0] = body[i];
      const [x1, y1] = body[(i + 1) % body.length];
      if (y0 !== y1 && (y0 - y) * (y1 - y) <= 0) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
    }
    if (xs.length < 2) return null;
    const lo = Math.min(...xs);
    const hi = Math.max(...xs);
    return sh.sh[0] < (lo + hi) / 2 ? { edge: lo, far: -1 } : { edge: hi, far: 1 };
  };
  // (how far a point is in from her far edge: + inside her outline, - out past it)
  const inOf = (q) => {
    const E = body ? edgeAt(q[1]) : null;
    return E ? (q[0] - E.edge) * -E.far : -1;
  };
  let sWant = ke;
  const elbowIn = inOf(sh.pts[ke]);
  if (a.mo) a.mo.farElbowIn = elbowIn;
  if (elbowIn > 0) {
    // (only along the lower part of her upper arm, below its sleeve: her shoulder itself sits inside her
    // outline, so no crossing above that is the arm coming round her side)
    const lim = Math.max(1, Math.round(ke * 0.62));
    for (let i = ke; i > lim; i--) {
      const dIn = inOf(sh.pts[i]);
      const dPrev = inOf(sh.pts[i - 1]);
      if (dPrev <= 0 && dIn > 0) {
        sWant = i - 1 + -dPrev / (dIn - dPrev);
        break;
      }
    }
  }
  const rst = a.mo?.rig;
  let sNow = sWant;
  if (rst) {
    const dtp = clamp(a.dt ?? 1 / 60, 0, 0.05);
    sNow = Number.isFinite(rst.chFarS) ? rst.chFarS + (sWant - rst.chFarS) * (1 - Math.exp(-dtp * 75)) : sWant;
    rst.chFarS = sNow;
  }
  sNow = clamp(sNow, 0, ke);
  const k0 = Math.floor(sNow);
  const fr = sNow - k0;
  const P = [];
  const W = [];
  if (fr > 1e-4 && k0 + 1 < n) {
    const q0 = sh.pts[k0];
    const q1 = sh.pts[k0 + 1];
    P.push([mix(q0[0], q1[0], fr), mix(q0[1], q1[1], fr)]);
    W.push(mix(sh.wl[k0], sh.wl[k0 + 1], fr));
    for (let i = k0 + 1; i < n; i++) {
      P.push(sh.pts[i]);
      W.push(sh.wl[i]);
    }
  } else {
    for (let i = k0; i < n; i++) {
      P.push(sh.pts[i]);
      W.push(sh.wl[i]);
    }
  }
  if (a.mo && P.length > 1) {
    a.mo.farArmIn = Math.max(0, inOf(P[0]));
    const len = (Q) => Q.slice(1).reduce((acc, q, i) => acc + Math.hypot(q[0] - Q[i][0], q[1] - Q[i][1]), 0);
    const own = len(sh.pts.slice(Math.max(0, k0), n)) - (fr > 1e-4 ? Math.hypot(sh.pts[k0 + 1][0] - sh.pts[k0][0], sh.pts[k0 + 1][1] - sh.pts[k0][1]) * fr : 0);
    a.mo.farArmStretch = len(P) / Math.max(1e-6, own);
  }
  const elbow = sh.pts[ke];
  if (P.length > 1) {
    // (the same soft skin-to-charcoal gradient as her near forearm, over a skin base; outlined, since it now
    // crosses her front)
    D.skin.tubePath(ctx, P, W);
    paint(ctx, a, mode, L.skin[1]);
    if (mode === 'fill') {
      const e0 = elbow;
      const e1 = P[P.length - 1];
      const C = L.glove[1];
      const g = ctx.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
      g.addColorStop(0, rgbaOf(C, 0));
      g.addColorStop(0.18, rgbaOf(C, 0.12));
      g.addColorStop(0.5, rgbaOf(C, 0.85));
      g.addColorStop(0.7, rgbaOf(C, 1));
      g.addColorStop(1, rgbaOf(C, 1));
      ctx.save();
      D.skin.tubePath(ctx, P, W.map((w) => w + 0.05));
      ctx.fillStyle = a.flash > 0 ? flashed(a, C) : g;
      ctx.fill();
      // (a shade along its underside, a soft sheen down its top)
      D.skin.tubePath(ctx, P, W);
      ctx.clip();
      line(ctx, P.map(([x, y]) => [x, y + W[0] * 0.55]), rgbaOf(L.glove[3], 0.45), W[0] * 0.5);
      const lit = ctx.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
      lit.addColorStop(0, rgbaOf(L.glove[0], 0));
      lit.addColorStop(0.55, rgbaOf(L.glove[0], 0.5));
      lit.addColorStop(1, rgbaOf(L.glove[0], 0.5));
      line(ctx, P.slice(0, P.length - 1).map(([x, y]) => [x, y - W[0] * 0.35]), lit, 0.6);
      ctx.restore();
    }
  }
  trug(ctx, a, mode, D);
  glove(ctx, a, mode, 'F');
}
// A chanterelle in her near hand (picked from the trug to sniff: mush): its stem in her fingers, its golden
// funnel cap past them (drawn before the glove, so the fingers wrap the stem).
function heldMush(ctx, a, mode) {
  const k = a.parts?.mush ?? 0;
  if (k < 0.3) return;
  const H = handInfo(a, 'N');
  if (!H) return;
  const { hs, cx, cy, r } = H;
  const M = hs.M;
  // (drawn upright in the world, from her fist, leaning back toward her nose: a hand's own frame turns with
  // the wrist, and a find held up to be smelled stands up)
  const sc = Math.hypot(M[0], M[1]);
  const rr = r * sc * 1.3;
  const bx = M[0] * cx + M[2] * cy + M[4];
  const by = M[1] * cx + M[3] * cy + M[5];
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(-0.42 + (a.parts?.trug ?? 0) * 0.3);
  ctx.globalAlpha *= clamp((k - 0.3) * 3, 0, 1);
  const top = -rr * 1.7;
  heldMark(ctx, a, 'mushroom', 'up', [0, 0], [0, top - rr], clamp((k - 0.3) * 3, 0, 1));
  // its stem: pale gold, tapering down into her fingers
  ctx.beginPath();
  ctx.moveTo(-rr * 0.2, rr * 0.3);
  ctx.quadraticCurveTo(-rr * 0.3, top * 0.5, -rr * 0.34, top);
  ctx.lineTo(rr * 0.34, top);
  ctx.quadraticCurveTo(rr * 0.3, top * 0.5, rr * 0.2, rr * 0.3);
  ctx.closePath();
  paint(ctx, a, mode, L.cap[2], L.cap[3]);
  // its cap: a golden funnel flaring up and out, its rim a little wavy
  const rim = top - rr * 0.95;
  const capP = () => {
    ctx.beginPath();
    ctx.moveTo(-rr * 0.34, top);
    ctx.bezierCurveTo(-rr * 0.7, top - rr * 0.3, -rr * 1.15, rim + rr * 0.2, -rr * 1.3, rim);
    ctx.quadraticCurveTo(-rr * 0.65, rim + rr * 0.32, 0, rim + rr * 0.12);
    ctx.quadraticCurveTo(rr * 0.65, rim + rr * 0.32, rr * 1.3, rim);
    ctx.bezierCurveTo(rr * 1.15, rim + rr * 0.2, rr * 0.7, top - rr * 0.3, rr * 0.34, top);
    ctx.closePath();
  };
  capP();
  paint(ctx, a, mode, L.cap[1], L.cap[3]);
  // the inside of the funnel, seen over its rim
  const cupP = () => {
    ctx.beginPath();
    ctx.moveTo(-rr * 1.3, rim);
    ctx.quadraticCurveTo(-rr * 0.65, rim - rr * 0.36, 0, rim - rr * 0.22);
    ctx.quadraticCurveTo(rr * 0.65, rim - rr * 0.36, rr * 1.3, rim);
    ctx.quadraticCurveTo(rr * 0.65, rim + rr * 0.32, 0, rim + rr * 0.12);
    ctx.quadraticCurveTo(-rr * 0.65, rim + rr * 0.32, -rr * 1.3, rim);
    ctx.closePath();
  };
  cupP();
  paint(ctx, a, mode, L.cap[0], L.cap[3]);
  if (mode === 'fill') {
    ctx.save();
    capP();
    ctx.clip();
    const g = ctx.createLinearGradient(-rr * 1.3, 0, rr * 1.3, 0);
    g.addColorStop(0, flashed(a, L.cap[2]));
    g.addColorStop(0.45, flashed(a, L.cap[1]));
    g.addColorStop(1, flashed(a, L.cap[3]));
    ctx.fillStyle = g;
    ctx.fillRect(-rr * 2, rim - rr, rr * 4, rr * 3);
    // its false gills: soft ridges running down the funnel into the stem
    for (const q of [-0.7, -0.25, 0.25, 0.7]) line(ctx, [[q * rr * 1.1, rim + rr * 0.2], [q * rr * 0.32, top]], rgbaOf(L.cap[3], 0.5), rr * 0.06);
    ctx.restore();
    glow(ctx, -rr * 0.4, rim - rr * 0.05, rr * 0.6, '#fff6d8', 0.45);
  }
  ctx.restore();
}

// ---------- Hands: every finger rigged (charcoal gardening gloves) ----------
const HAND_SHAPES = {
  relaxed: { c: [0.25, 0.15, 0.2, 0.26, 0.34], s: 0 },
  open: { c: [0, 0, 0, 0, 0], s: 1 },
  fist: { c: [1, 1, 1, 1, 1], s: -0.4 },
  point: { c: [0.85, 0, 1, 1, 1], s: -0.2 },
  grip: { c: [0.7, 0.78, 0.84, 0.88, 0.92], s: -0.3 },
  hip: { c: [0.4, 0.5, 0.56, 0.62, 0.66], s: -0.2 },
  limp: { c: [0.15, 0.3, 0.35, 0.4, 0.45], s: 0.25 },
  // (her far hand on the trug's handle, 2026-11-29 polish: a prim pinky raised off it, a tight clutch)
  pinky: { c: [0.72, 0.8, 0.86, 0.9, 0.04], s: -0.15 },
  clutch: { c: [0.9, 0.97, 1, 1, 1], s: -0.5 },
  loose: { c: [0.42, 0.5, 0.56, 0.6, 0.64], s: 0.15 },
  // (2026-11-29, more bones: shapes only jointed fingers can make, [knuckle, middle, tip] each)
  claw: { c: [[0.2, 0.3, 0.3], [0.05, 0.75, 0.85], [0.05, 0.8, 0.9], [0.1, 0.8, 0.9], [0.15, 0.8, 0.85]], s: 0.6 },
  pinch: { c: [[0.55, 0.6, 0.5], [0.55, 0.55, 0.45], [0.35, 0.6, 0.5], [0.45, 0.7, 0.6], [0.55, 0.75, 0.65]], s: -0.1 },
  fan: { c: [[0, 0, 0], [0, 0.05, 0.1], [0.05, 0.1, 0.1], [0.08, 0.12, 0.15], [0.12, 0.15, 0.2]], s: 1.3 },
  prim: { c: [[0.3, 0.2, 0.1], [0.15, 0.25, 0.2], [0.25, 0.35, 0.3], [0.35, 0.45, 0.35], [0.1, 0.05, 0]], s: 0.2 },
};
// her far arm holding the trug before her waist; her near hand dipping into it, then lifting a find to her nose
// (2026-11-29, the player: "i meant her right hands ... it still streches": her far (right) arm held at -14/-64 put
// her hand past her middle, so the forearm drawn round her front ran right across her waist, far longer than a
// forearm; with the elbow bent more, her hand stays before her own side and the forearm reads its length)
const TUNE = (globalThis.__chT ??= { FAR: { sh: 0, el: -90 }, DIP: { sh: 10, el: -12 }, SNIFF: { sh: -50, el: -160 } });
function handTargets(m, a, walk, dead, posed) {
  const test = m.handTest;
  if (test) return typeof test === 'string' ? { F: test, N: test } : test;
  if (dead) return { F: 'limp', N: 'limp' };
  if ((a.hurtAgo ?? 9) < 0.5) return { F: 'grip', N: 'open' };
  if (posed) return { F: 'grip', ...posed };
  return { F: 'grip', N: 'relaxed' };
}
// (2026-11-29, more bones: every finger and the thumb in three joints, knuckle, middle and tip, each on its own
// spring: the knuckle firmest, the tip loosest, so a finger curls in a wave from its knuckle and its tip
// settles last. A shape's finger is either one curl (its joints shared out the way a hand naturally curls) or
// [knuckle, middle, tip] of its own.)
const JOINT_SHARE = [1, 1, 0.85];
const jointsOf = (v) => (Array.isArray(v) ? v : JOINT_SHARE.map((k) => v * k));
function handRig(m, a, st, dt, walk, dead, posed, wag) {
  const tg = handTargets(m, a, walk, dead, posed);
  const out = {};
  for (const side of ['F', 'N']) {
    const sh = HAND_SHAPES[tg[side]] ?? HAND_SHAPES.relaxed;
    const c = [];
    const j = [];
    for (let i = 0; i < 5; i++) {
      const goal = jointsOf(sh.c[i]).slice();
      // (the wagging finger: it taps up and down from its knuckle as she scolds)
      if (tg[side] === 'point' && i === 1) goal[0] += Math.max(0, Math.sin(wag)) * 0.35;
      const base = i === 0 ? 60 : 64 + i * 12;
      const js = goal.map((g, q) => {
        const k = base * [1.1, 0.85, 0.65][q];
        return clamp(spring(st, `chH${side}${i}_${q}`, g, k, 2 * Math.sqrt(k) * [0.74, 0.66, 0.6][q], dt), -0.08, 1.08);
      });
      j.push(js);
      c.push((js[0] + js[1] + js[2] * 0.85) / 2.85);
    }
    out[side] = { c, j, s: spring(st, `chHs${side}`, sh.s, 120, 2 * Math.sqrt(120) * 0.75, dt) };
  }
  a.chHands = out;
  // (for checks: tests/rig-use.test.js)
  if (a.mo) a.mo.handsOut = out;
}
// One finger from its knuckle, along its three joints (2026-11-29, more bones): knuckle, middle and tip each
// fold on their own toward the palm; seen from the back of the hand each bone shortens as it turns away
// (its cosine) and the finger curves a little sideways as it curls; tapering to a round tip.
// `curl`: one number (shared out over the joints) or [knuckle, middle, tip].
function digit(ctx, kx, ky0, ang, len, w0, w1, curl) {
  const J = jointsOf(curl);
  const x0 = kx - Math.sin(ang) * w0 * 0.45;
  const y0 = ky0 - Math.cos(ang) * w0 * 0.45;
  const th1 = J[0] * 1.35;
  const th2 = th1 + J[1] * 1.6;
  const th3 = th2 + J[2] * 1.1;
  const L3 = [len * 0.44, len * 0.32, len * 0.24];
  const seg = [L3[0] * Math.cos(th1), L3[1] * Math.cos(th2), L3[2] * Math.cos(th3)];
  const root = w0 * 0.45;
  const cu = clamp((J[0] + J[1] + J[2] * 0.85) / 2.85, 0, 1);
  const wt = mix(w1, w0 * 0.98, clamp(cu * 1.3, 0, 1));
  const dx = Math.sin(ang);
  const dy = Math.cos(ang);
  const nx = dy;
  const ny = -dx;
  // the centre line, joint by joint: along the finger by each bone's seen length (never folding back past
  // its own knuckle: a curled finger tucks under), a little across as it curls
  const side = (q) => -Math.sin(q) * 0.2;
  const cen = [[0, 0]];
  let along = root;
  let across = 0;
  for (let q = 0; q < 3; q++) {
    along = Math.max(along + seg[q], root + w0 * (0.3 + 0.25 * q));
    across += L3[q] * side([th1, th2, th3][q]);
    cen.push([along, across]);
  }
  const ext = cen[3][0];
  const P = (u, v) => [x0 + dx * u + nx * v, y0 + dy * u + ny * v];
  const N = 12;
  // (points along the centre line, by length)
  const at = (f) => {
    const t = f * 3;
    const q = Math.min(2, Math.floor(t));
    const r = t - q;
    return [mix(cen[q][0], cen[q + 1][0], r), mix(cen[q][1], cen[q + 1][1], r)];
  };
  const pts = [];
  const edge = (f, sd) => {
    const [u, v] = at(f);
    const w = mix(w0, wt, f) / 2;
    return P(u, v + w * sd);
  };
  for (let i = 0; i <= N; i++) pts.push(edge(i / N, 1));
  const [tu, tv] = at(1);
  const tip = P(tu, tv);
  const ta = Math.atan2(ny, nx);
  for (let i = 1; i < 12; i++) {
    const t = ta + (Math.PI * i) / 12;
    pts.push([tip[0] + (Math.cos(t) * wt) / 2, tip[1] + (Math.sin(t) * wt) / 2]);
  }
  for (let i = N; i >= 0; i--) pts.push(edge(i / N, -1));
  const ba = ta + Math.PI;
  for (let i = 1; i < 12; i++) {
    const t = ba + (Math.PI * i) / 12;
    pts.push([x0 + (Math.cos(t) * w0) / 2, y0 + (Math.sin(t) * w0) / 2]);
  }
  ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
  const [mu, mv] = cen[1];
  return { tip, ext, dx, dy, mid: P(mu, mv), joint2: P(...cen[2]) };
}
// fingers (index toward the thumb at +x): a badger's: a little shorter and broader than a lady's glove
const DIGITS = [
  { x: 0.46, len: 0.7, w: 0.44, ang: 0.07 },
  { x: 0.15, len: 0.76, w: 0.45, ang: 0.02 },
  { x: -0.17, len: 0.72, w: 0.45, ang: -0.03 },
  { x: -0.48, len: 0.58, w: 0.42, ang: -0.1 },
];
function handInfo(a, side) {
  const hs = a.blShapes?.[`hand${side}`];
  if (!hs) return null;
  const hd = a.chHands?.[side] ?? { c: HAND_SHAPES.relaxed.c, s: 0 };
  const [cx, cy] = hs.c;
  const r = hs.r * 1.06;
  return { hs, hd, cx, cy, r, ky: cy + r * 0.05 };
}
// A badger's claw at a fingertip (2026-11-29, the player: "detailed ... fingers"): a short, smooth, cream
// claw peeking out past the glove's tip, curving a little down, lit along its back; hidden once the finger
// folds into the palm.
function clawPath(ctx, info, w) {
  const [tx, ty] = info.tip;
  const dx = info.dx;
  const dy = info.dy;
  const nx = dy;
  const ny = -dx;
  const b = w * 0.24;
  const L0 = w * 0.5;
  const p0 = [tx - dx * w * 0.1 + nx * b, ty - dy * w * 0.1 + ny * b];
  const p1 = [tx - dx * w * 0.1 - nx * b, ty - dy * w * 0.1 - ny * b];
  const tip = [tx + dx * L0 - nx * w * 0.06, ty + dy * L0 - ny * w * 0.06];
  ctx.moveTo(...p0);
  // (rounded: full to near its end, then a soft blunt point)
  ctx.bezierCurveTo(tx + dx * L0 * 0.5 + nx * b * 1.05, ty + dy * L0 * 0.5 + ny * b * 1.05, tip[0] + nx * b * 0.55, tip[1] + ny * b * 0.55, ...tip);
  ctx.bezierCurveTo(tip[0] - nx * b * 0.5, tip[1] - ny * b * 0.5, tx + dx * L0 * 0.45 - nx * b * 1.1, ty + dy * L0 * 0.45 - ny * b * 1.1, ...p1);
  ctx.closePath();
  return { tip, nx, ny };
}
const CLAW = ['#fffaf0', '#efe2c8', '#c8b292', '#8a7660'];
function glove(ctx, a, mode, side) {
  const H = handInfo(a, side);
  if (!H) return;
  const { hs, hd, cx, cy, r, ky } = H;
  ctx.save();
  ctx.transform(...hs.M);
  // (the wrist's second way: the hand tipped toward or away from her, foreshortening it from the wrist)
  const fx = clamp(a.parts?.[`wrist${side}`] ?? 0, -0.35, 0.35);
  if (Math.abs(fx) > 1e-4) {
    const wy = cy - r * 0.92;
    ctx.translate(cx, wy);
    ctx.transform(1, 0, fx * 0.18, 1 - Math.abs(fx) * 0.3, 0, 0);
    ctx.translate(-cx, -wy);
  }
  const sp = hd.s;
  // (2026-11-29, more bones: the forearm's twist, twistN/F, turning the hand: the thumb coming round, the
  // fingers bunching as the back of the hand turns away)
  const tw = clamp(a.parts?.[`twist${side}`] ?? 0, -0.5, 0.5);
  const fist = clamp((hd.c[1] + hd.c[2] + hd.c[3] + hd.c[4]) / 4, 0, 1);
  const palm = () => {
    const kb = r * (0.08 + fist * 0.08);
    ctx.moveTo(cx - r * 0.52, cy - r * 0.92);
    ctx.bezierCurveTo(cx - r * 0.76, cy - r * 0.6, cx - r * 0.8, cy - r * 0.15, cx - r * 0.66, ky - r * 0.02);
    ctx.quadraticCurveTo(cx, ky + kb, cx + r * 0.66, ky - r * 0.02);
    ctx.bezierCurveTo(cx + r * 0.8, cy - r * 0.15, cx + r * 0.7, cy - r * 0.62, cx + r * 0.52, cy - r * 0.92);
    ctx.closePath();
  };
  const fingerAt = (i) => {
    const f = DIGITS[i];
    return { x: cx + f.x * r * (1 + sp * 0.12) * (1 - Math.abs(tw) * 0.3) - tw * r * 0.12, y: ky - Math.abs(f.x) * r * 0.08, ang: f.ang * (1 + sp * 2.2) + sp * f.x * 0.25, len: f.len * r, w: f.w * r, curl: hd.c[i + 1], joints: hd.j?.[i + 1] ?? hd.c[i + 1] };
  };
  const finger = (i) => {
    const f = fingerAt(i);
    return digit(ctx, f.x, f.y, f.ang, f.len, f.w, f.w * 0.92, f.joints);
  };
  const tc = hd.c[0];
  const tj = jointsOf(hd.j?.[0] ?? tc);
  const thumb = () => digit(ctx, cx + r * (0.5 - tw * 0.5), cy - r * 0.4, mix(0.75 + sp * 0.25, -0.55, clamp(tj[0], 0, 1)), r * 0.62 * (1 - tc * 0.12), r * 0.48, r * 0.42, [tj[0] * 0.3, tj[1] * 0.4, tj[2] * 0.4]);
  const order = [3, 2, 1, 0];
  const pieces = [...order.map((i) => () => finger(i)), thumb, palm];
  const col = side === 'F' ? L.glove[2] : L.glove[1];
  // (the claws show only on fingers not folded into the palm)
  const clawOn = (n) => (n < 4 ? fingerAt(order[n]).curl : tc) < 0.55;
  const clawW = (n) => (n < 4 ? fingerAt(order[n]).w : r * 0.48);
  if (mode === 'line') {
    ctx.beginPath();
    for (const p of pieces) p();
    paint(ctx, a, mode, col);
    ctx.beginPath();
    for (let n = 0; n < 5; n++) {
      const info = pieces[n]();
      if (!clawOn(n)) continue;
      ctx.beginPath();
      clawPath(ctx, info, clawW(n));
      paint(ctx, a, mode, CLAW[1], '#6a5a4a', LW * 0.8);
    }
    ctx.restore();
    return;
  }
  const fold = rgbaOf(L.glove[3], 0.6);
  const shine = 'rgba(210,200,230,0.22)';
  const knuckle = '#9a92ac';
  for (let n = 0; n < pieces.length; n++) {
    ctx.beginPath();
    const info = pieces[n]();
    paint(ctx, a, mode, col);
    ctx.save();
    ctx.beginPath();
    pieces[n]();
    ctx.clip();
    if (n === 5) {
      glow(ctx, cx + r * 0.1, cy - r * 0.15, r * 0.7, '#d8d0e8', 0.22);
      glow(ctx, cx - r * 0.7, cy + r * 0.2, r * 0.9, '#000000', 0.32);
      // (the glove's stitched seams down the back of the hand)
      for (const k of [-0.24, 0.02, 0.28]) line(ctx, [[cx + k * r, cy - r * 0.78], [cx + k * r * 1.12, cy - r * 0.24]], rgbaOf(L.glove[0], 0.35), r * 0.04);
      ctx.restore();
      continue;
    }
    const f = n < 4 ? fingerAt(order[n]) : null;
    const b0 = f ? [f.x, f.y] : [cx + r * 0.5, cy - r * 0.4];
    const w = f ? f.w : r * 0.48;
    const cu = f ? f.curl : tc;
    const nx = info.dy;
    const ny = -info.dx;
    line(ctx, [[b0[0] - nx * w * 0.42, b0[1] - ny * w * 0.42], [info.tip[0] - nx * w * 0.4, info.tip[1] - ny * w * 0.4]], fold, r * 0.07);
    line(ctx, [[b0[0] + nx * w * 0.12 + info.dx * r * 0.08, b0[1] + ny * w * 0.12 + info.dy * r * 0.08], [mix(b0[0], info.tip[0], 0.75) + nx * w * 0.12, mix(b0[1], info.tip[1], 0.75) + ny * w * 0.12]], shine, r * 0.05);
    glow(ctx, b0[0] + r * 0.03, b0[1] - r * 0.04, r * 0.16, knuckle, 0.4);
    if (f && cu > 0.25) {
      const k = clamp((cu - 0.25) * 2, 0, 1);
      glow(ctx, info.tip[0] - info.dx * w * 0.2, info.tip[1] - info.dy * w * 0.2, w * 0.45, knuckle, 0.35 * k);
      line(ctx, [[info.mid[0] - nx * w * 0.35, info.mid[1] - ny * w * 0.35], [info.mid[0] + nx * w * 0.35, info.mid[1] + ny * w * 0.35]], rgbaOf(L.glove[3], 0.5 * k), r * 0.045);
    }
    // (a soft crease across each straight finger's middle joint, and the stitched seam round its tip)
    if (f && cu <= 0.25) line(ctx, [[info.mid[0] - nx * w * 0.32, info.mid[1] - ny * w * 0.32], [info.mid[0] + nx * w * 0.32, info.mid[1] + ny * w * 0.32]], rgbaOf(L.glove[3], 0.45), r * 0.035);
    ctx.restore();
    // its claw, over its tip and under the next finger
    if (clawOn(n)) {
      ctx.beginPath();
      const cl = clawPath(ctx, info, w);
      const cg = ctx.createLinearGradient(info.tip[0] + cl.nx * w * 0.2, info.tip[1] + cl.ny * w * 0.2, info.tip[0] - cl.nx * w * 0.2, info.tip[1] - cl.ny * w * 0.2);
      cg.addColorStop(0, flashed(a, CLAW[0]));
      cg.addColorStop(0.5, flashed(a, CLAW[1]));
      cg.addColorStop(1, flashed(a, CLAW[2]));
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.save();
      ctx.clip();
      line(ctx, [[info.tip[0] + cl.nx * w * 0.08, info.tip[1] + cl.ny * w * 0.08], [mix(info.tip[0], cl.tip[0], 0.7) + cl.nx * w * 0.04, mix(info.tip[1], cl.tip[1], 0.7) + cl.ny * w * 0.04]], 'rgba(255,255,255,0.85)', w * 0.07);
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---------- Props, in her near hand's frame: the trowel gripped in her fist, the trug hung on her forearm ----------
function trowel(ctx, a, mode) {
  const H = handInfo(a, 'N');
  if (!H) return;
  const { hs, cx, cy, r } = H;
  ctx.save();
  // (in her hand only while she fights: trowelOut; tucked in the trug otherwise)
  ctx.globalAlpha *= e2(clamp(((a.parts?.trowelOut ?? 0) - 0.35) / 0.35, 0, 1));
  ctx.transform(...hs.M);
  // (held through the fist, the blade out past the knuckles, pointing away from her at whoever she's
  // scolding, the handle's butt back toward her; 2026-11-29, the player: "i think her knife is reversed")
  ctx.translate(cx - r * 0.05, cy + r * 0.3);
  ctx.rotate(Math.PI / 2 + (a.parts?.trowel ?? 0));
  const s = r * 0.42;
  heldMark(ctx, a, 'trowel', 'point', [0, 0], [0, s * 8.6], e2(clamp(((a.parts?.trowelOut ?? 0) - 0.35) / 0.35, 0, 1)));
  // the wooden handle, through her fist
  ctx.beginPath();
  ctx.roundRect(-s * 0.75, -s * 4.4, s * 1.5, s * 5.2, s * 0.7);
  paint(ctx, a, mode, L.willow[2]);
  if (mode === 'fill') {
    line(ctx, [[-s * 0.2, -s * 4], [-s * 0.2, s * 0.4]], rgbaOf(L.willow[0], 0.7), s * 0.35);
    line(ctx, [[-s * 0.75, -s * 1.2], [s * 0.75, -s * 1.2]], rgbaOf(L.willow[3], 0.6), s * 0.16);
  }
  // the brass ferrule, then the blade: a rounded spoon-scoop of steel, its middle ridge lit
  ctx.beginPath();
  ctx.roundRect(-s * 0.85, s * 0.6, s * 1.7, s * 1.2, s * 0.3);
  paint(ctx, a, mode, '#d8a840');
  const blade = () => {
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 1.7);
    ctx.bezierCurveTo(-s * 2.2, s * 2.6, -s * 2.1, s * 6.4, 0, s * 8.6);
    ctx.bezierCurveTo(s * 2.1, s * 6.4, s * 2.2, s * 2.6, s * 0.5, s * 1.7);
    ctx.closePath();
  };
  blade();
  paint(ctx, a, mode, L.steel[1], '#5a6074');
  if (mode === 'fill') {
    ctx.save();
    blade();
    ctx.clip();
    const bg = ctx.createLinearGradient(-s * 2, 0, s * 2, 0);
    bg.addColorStop(0, flashed(a, L.steel[3]));
    bg.addColorStop(0.45, flashed(a, L.steel[1]));
    bg.addColorStop(0.55, flashed(a, L.steel[0]));
    bg.addColorStop(1, flashed(a, L.steel[2]));
    ctx.fillStyle = bg;
    ctx.fillRect(-s * 3, s, s * 6, s * 9);
    line(ctx, [[0, s * 2], [0.1, s * 5], [0, s * 7.8]], 'rgba(255,255,255,0.9)', s * 0.3);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.9, s * 3.4, s * 0.35, s * 1.1, 0.2, 0, TAU);
    ctx.fill();
    // (where its blade's tip and heel are on screen this frame, for her swing's smear: swingFx)
    if (a.mo?.rig && typeof ctx.getTransform === 'function') {
      const M = ctx.getTransform();
      const at = (px, py) => [M.a * px + M.c * py + M.e, M.b * px + M.d * py + M.f];
      a.mo.rig.chBlade = [...at(0, s * 8.6), ...at(0, s * 2.2)];
    }
  }
  ctx.restore();
}
// ---------- Her swing's effect (2026-11-29, "polish the attack effects"): as her trowel jabs out, a smear of
// light trails its blade (a ribbon over where the blade has just been, brightest at its edge, fading behind);
// at full reach a little burst at its tip (a star, soil crumbs and rust sparks flying, a puff of dust), all
// eased out over the blow. Drawn over her, in her own frame. ----------
function swingFx(ctx, m, a) {
  const st = a.mo?.rig;
  if (!st || typeof ctx.getTransform !== 'function') return;
  const ap = a.ph ?? {};
  const since = ap.since ?? -1;
  const live = since >= 0 && since < 0.42 && m.hp > 0;
  if (!live) {
    st.chTrail = null;
    st.chImpact = null;
    return;
  }
  const T0 = ctx.getTransform();
  const det = T0.a * T0.d - T0.b * T0.c;
  if (!det) return;
  // (the frame's matrix inverted by hand: screen points back into her frame)
  const loc = (px, py) => {
    const qx = px - T0.e;
    const qy = py - T0.f;
    return [(T0.d * qx - T0.c * qy) / det, (-T0.b * qx + T0.a * qy) / det];
  };
  const tr = (st.chTrail ??= []);
  const bl = st.chBlade;
  if (bl && since < 0.26 && (!tr.length || tr[tr.length - 1].t !== a.now)) {
    const [tx, ty] = loc(bl[0], bl[1]);
    const [hx, hy] = loc(bl[2], bl[3]);
    tr.push({ t: a.now, tx, ty, hx, hy });
  }
  while (tr.length && a.now - tr[0].t > 0.11) tr.shift();
  // the smear: a ribbon between the blade's tip and heel over its last moments, fading back
  if (tr.length >= 2) {
    const fadeOut = 1 - clamp((since - 0.18) / 0.14, 0, 1);
    for (let i = 1; i < tr.length; i++) {
      const q0 = tr[i - 1];
      const q1 = tr[i];
      const k = i / (tr.length - 1);
      const m0 = (q) => [mix(q.hx, q.tx, -0.25), mix(q.hy, q.ty, -0.25)];
      const [ax, ay] = m0(q0);
      const [bx, by] = m0(q1);
      ctx.save();
      ctx.globalAlpha *= fadeOut * (0.25 + 0.75 * k);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(q0.tx, q0.ty);
      ctx.lineTo(q1.tx, q1.ty);
      ctx.lineTo(bx, by);
      ctx.closePath();
      const g = ctx.createLinearGradient(bx, by, q1.tx, q1.ty);
      g.addColorStop(0, 'rgba(255,226,180,0)');
      g.addColorStop(0.55, 'rgba(255,232,196,0.6)');
      g.addColorStop(1, 'rgba(255,255,250,1)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    }
    // its bright leading edge
    const q = tr[tr.length - 1];
    ctx.save();
    ctx.globalAlpha *= fadeOut;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,250,236,0.9)';
    ctx.lineWidth = Math.hypot(q.tx - q.hx, q.ty - q.hy) * 0.14;
    ctx.beginPath();
    ctx.moveTo(tr[0].tx, tr[0].ty);
    for (const p of tr.slice(1)) ctx.lineTo(p.tx, p.ty);
    ctx.stroke();
    ctx.restore();
  }
  // the burst at full reach
  if (since >= 0.07 && !st.chImpact && tr.length) {
    const q = tr[tr.length - 1];
    st.chImpact = { x: q.tx, y: q.ty, L: Math.hypot(q.tx - q.hx, q.ty - q.hy), dx: Math.sign(q.tx - q.hx) || 1 };
  }
  const im = st.chImpact;
  if (im) {
    const u = clamp((since - 0.07) / 0.35, 0, 1);
    const L = im.L;
    const fl = clamp(u / 0.08, 0, 1) * (1 - clamp((u - 0.12) / 0.3, 0, 1));
    if (fl > 0.01) {
      ctx.save();
      ctx.globalAlpha *= fl;
      const gl = ctx.createRadialGradient(im.x, im.y, 0, im.x, im.y, L * 1.4);
      gl.addColorStop(0, 'rgba(255,240,200,1)');
      gl.addColorStop(1, 'rgba(255,244,214,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(im.x - L * 1.4, im.y - L * 1.4, L * 2.8, L * 2.8);
      ctx.translate(im.x, im.y);
      ctx.rotate(u * 1.2);
      ctx.fillStyle = 'rgba(255,255,250,0.95)';
      for (let i = 0; i < 8; i++) {
        const R = L * (0.55 + 0.55 * clamp(u / 0.15, 0, 1)) * (i % 2 ? 0.6 : 1);
        const w = L * 0.09;
        ctx.rotate(TAU / 8);
        ctx.beginPath();
        ctx.moveTo(0, -w);
        ctx.quadraticCurveTo(R * 0.5, -w * 0.5, R, 0);
        ctx.quadraticCurveTo(R * 0.5, w * 0.5, 0, w);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    // soil crumbs and rust sparks flying on, falling
    for (let i = 0; i < 16; i++) {
      const v = clamp(u * 1.3 - ((i * 0.37) % 1) * 0.25, 0, 1);
      if (v <= 0 || v >= 1) continue;
      const an = -1 + (i / 15) * 1.7;
      const d = L * (0.4 + v * (1.3 + (i % 3) * 0.5));
      const px = im.x + im.dx * Math.cos(an) * d;
      const py = im.y + Math.sin(an) * d + v * v * L * 1.6;
      ctx.save();
      ctx.globalAlpha *= 1 - v;
      ctx.beginPath();
      if (i % 3 === 0) {
        ctx.ellipse(px, py, L * 0.09, L * 0.09, 0, 0, TAU);
        ctx.fillStyle = '#ffe2a0';
      } else {
        ctx.ellipse(px, py, L * 0.11, L * 0.09, v * 4, 0, TAU);
        ctx.fillStyle = i % 2 ? '#82593a' : '#b0825a';
      }
      ctx.fill();
      ctx.restore();
    }
    // a puff of dust
    const pv = clamp((u - 0.05) / 0.9, 0, 1);
    if (pv > 0 && pv < 1) {
      ctx.save();
      ctx.globalAlpha *= (1 - pv) * 0.85;
      for (const [ox, oy, k, c] of [[0, 0.06, 1, '#d8b48a'], [0.5, 0.26, 0.7, '#d8b48a'], [-0.4, 0.3, 0.65, '#d8b48a'], [0, 0, 0.9, '#f6e8d0'], [0.5, 0.2, 0.62, '#f6e8d0'], [-0.4, 0.24, 0.58, '#f6e8d0']]) {
        ctx.beginPath();
        ctx.ellipse(im.x + im.dx * (ox + pv * 0.6) * L, im.y + (oy - pv * 0.3) * L, L * k * (0.3 + pv * 0.45), L * k * (0.25 + pv * 0.38), 0, 0, TAU);
        ctx.fillStyle = c;
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
function trug(ctx, a, mode, D) {
  // (2026-11-29, the player: "it should be rigged fingers holding the basket"): out of a fight its handle runs
  // through her fist, her rigged fingers curled round it (the handle drawn before the glove, so the fingers
  // close over it), the basket hanging straight down on its own spring. (Then, the player: "wrong hand, this
  // hand is used for picking up from the basket": it hangs from her FAR fist, that arm brought round in front
  // of her waist (farArmFront), always, fight or not; her near hand picks from it and takes up the trowel.)
  const H = handInfo(a, 'F');
  if (!H) return;
  const M = H.hs.M;
  const gx = H.cx;
  const gy = H.cy + H.r * 0.3;
  const p = [M[0] * gx + M[2] * gy + M[4], M[1] * gx + M[3] * gy + M[5] - 1.5];
  a.chTrugAt = p;
  const sw = a.parts?.trug ?? 0;
  ctx.save();
  ctx.translate(p[0], p[1] + 0.4);
  ctx.rotate(sw);
  heldMark(ctx, a, 'trug', 'hang', [0, 0], [0, 12]);
  ctx.translate(0, 4.2);
  const k = 0.62;
  // the handle: a bent willow arch, wound with a strip
  const handle = () => {
    ctx.beginPath();
    ctx.moveTo(-6.8 * k, 7 * k);
    ctx.bezierCurveTo(-6.2 * k, -9 * k, 6.2 * k, -9 * k, 6.8 * k, 7 * k);
    ctx.lineTo(5.6 * k, 7 * k);
    ctx.bezierCurveTo(5 * k, -7.2 * k, -5 * k, -7.2 * k, -5.6 * k, 7 * k);
    ctx.closePath();
  };
  handle();
  paint(ctx, a, mode, L.willow[2], L.willow[3]);
  if (mode === 'fill') {
    for (let i = 0; i < 6; i++) {
      const u = (i + 0.5) / 6;
      const x = mix(-6, 6, u) * k;
      const y = (7 - Math.sin(u * Math.PI) * 12.6) * k;
      line(ctx, [[x - 0.5, y - 0.4], [x + 0.5, y + 0.6]], rgbaOf(L.willow[0], 0.8), 0.35);
    }
  }
  // her finds heaped in it (2026-11-29: a mix, each its own kind, drawn before the basket's front so the rim
  // sits over their stems): golden chanterelles, a red cap with a few cream flecks, a fat brown porcini, a
  // little lilac button. (2026-11-29, more bones: they bounce in the basket as it's jolted: trugLoad)
  if (mode === 'fill') {
    ctx.save();
    ctx.translate(0, clamp(a.parts?.trugLoad ?? 0, -1.2, 1.2) * k);
    const cap = (x, y, r, cols, dome) => {
      ctx.beginPath();
      if (dome) {
        ctx.moveTo(x - r, y);
        ctx.bezierCurveTo(x - r, y - r * 1.15, x + r, y - r * 1.15, x + r, y);
        ctx.quadraticCurveTo(x, y + r * 0.28, x - r, y);
      } else {
        ctx.moveTo(x - r, y);
        ctx.bezierCurveTo(x - r * 1.1, y - r * 1.2, x + r * 1.1, y - r * 1.2, x + r, y);
        ctx.quadraticCurveTo(x, y + r * 0.5, x - r, y);
      }
      const g = ctx.createRadialGradient(x + r * 0.3, y - r * 0.6, 0, x, y - r * 0.3, r * 1.4);
      g.addColorStop(0, flashed(a, cols[0]));
      g.addColorStop(0.5, flashed(a, cols[1]));
      g.addColorStop(1, flashed(a, cols[2]));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = rgbaOf(cols[2], 0.9);
      ctx.lineWidth = 0.25;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(x + r * 0.25, y - r * 0.62, r * 0.3, r * 0.13, -0.3, 0, TAU);
      ctx.fill();
    };
    const stem = (x, y, w, h) => {
      ctx.beginPath();
      ctx.moveTo(x - w, y);
      ctx.quadraticCurveTo(x - w * 1.2, y + h * 0.6, x - w * 0.9, y + h);
      ctx.lineTo(x + w * 0.9, y + h);
      ctx.quadraticCurveTo(x + w * 1.2, y + h * 0.6, x + w, y);
      ctx.closePath();
      ctx.fillStyle = flashed(a, '#f6ecd8');
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,130,100,0.7)';
      ctx.lineWidth = 0.2;
      ctx.stroke();
    };
    // (back row first)
    stem(-1.6 * k, 4.4 * k, 1.1, 2.6);
    cap(-1.6 * k, 4.4 * k, 3.2, ['#e8b080', '#9a5a30', '#5a3018'], true);
    stem(3.4 * k, 4.6 * k, 0.6, 2);
    cap(3.4 * k, 4.6 * k, 2.4, ['#ff9a8a', '#e04a3a', '#9a2a22'], true);
    for (const [fx, fy, fr] of [[-0.7, -1.1, 0.34], [0.6, -1.5, 0.28], [1.1, -0.6, 0.22]]) {
      ctx.beginPath();
      ctx.ellipse(3.4 * k + fx, 4.6 * k + fy, fr, fr * 0.8, 0, 0, TAU);
      ctx.fillStyle = 'rgba(255,248,236,0.95)';
      ctx.fill();
    }
    for (const [mx, my, r] of [[-4.6, 6, 2.2], [0.8, 6.4, 2.4]]) cap(mx * k, my * k, r, [L.cap[0], L.cap[1], L.cap[3]], false);
    stem(5.4 * k, 6 * k, 0.45, 1.4);
    cap(5.4 * k, 6 * k, 1.5, ['#f4e8ff', '#c4a8e0', '#8a6aaa'], true);
    ctx.restore();
  }
  // the trowel tucked in among her finds, its handle up, while her hand holds the basket (fading as she pulls
  // it out to fight: drawn always, so nothing pops)
  {
    const tuck = 1 - e2(clamp(((a.parts?.trowelOut ?? 0) - 0.35) / 0.35, 0, 1));
    ctx.save();
    ctx.globalAlpha *= tuck;
    ctx.translate(4.6 * k, 4.4 * k);
    ctx.rotate(0.35);
    ctx.beginPath();
    ctx.roundRect(-0.55, -5.4, 1.1, 4.4, 0.5);
    paint(ctx, a, mode, L.willow[2]);
    ctx.beginPath();
    ctx.roundRect(-0.7, -1.2, 1.4, 0.9, 0.3);
    paint(ctx, a, mode, L.brass[2]);
    if (mode === 'fill') line(ctx, [[-0.15, -5], [-0.15, -1.4]], rgbaOf(L.willow[0], 0.7), 0.3);
    ctx.restore();
  }
  // the basket: a shallow boat of willow slats, its rim bound
  const basket = () => {
    ctx.beginPath();
    ctx.moveTo(-8.4 * k, 6.4 * k);
    ctx.quadraticCurveTo(0, 7.6 * k, 8.4 * k, 6.4 * k);
    ctx.bezierCurveTo(8 * k, 11.4 * k, 4 * k, 13.4 * k, 0, 13.4 * k);
    ctx.bezierCurveTo(-4 * k, 13.4 * k, -8 * k, 11.4 * k, -8.4 * k, 6.4 * k);
    ctx.closePath();
  };
  basket();
  paint(ctx, a, mode, L.willow[1], L.willow[3]);
  if (mode === 'fill') {
    ctx.save();
    basket();
    ctx.clip();
    const bg = ctx.createLinearGradient(0, 6 * k, 0, 13.4 * k);
    bg.addColorStop(0, flashed(a, L.willow[0]));
    bg.addColorStop(1, flashed(a, L.willow[2]));
    ctx.fillStyle = bg;
    ctx.fillRect(-9 * k, 6 * k, 18 * k, 8 * k);
    // the slats: curving down round the boat, each with a lit edge
    for (let i = -3; i <= 3; i++) {
      const x = i * 2.4 * k;
      line(ctx, [[x, 7 * k], [x * 1.04, 10.4 * k], [x * 0.7, 13.6 * k]], rgbaOf(L.willow[3], 0.6), 0.32);
      line(ctx, [[x + 0.5, 7 * k], [x * 1.04 + 0.5, 10.4 * k], [x * 0.7 + 0.4, 13.4 * k]], rgbaOf(L.willow[0], 0.7), 0.22);
    }
    line(ctx, [[-8.4 * k, 9.6 * k], [0, 10.8 * k], [8.4 * k, 9.6 * k]], rgbaOf(L.willow[3], 0.5), 0.3);
    glow(ctx, 2.6 * k, 8.6 * k, 4 * k, '#fff6d8', 0.5);
    ctx.restore();
    // the bound rim
    ctx.beginPath();
    ctx.moveTo(-8.4 * k, 6.4 * k);
    ctx.quadraticCurveTo(0, 7.6 * k, 8.4 * k, 6.4 * k);
    ctx.strokeStyle = flashed(a, L.willow[2]);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8.2 * k, 6.1 * k);
    ctx.quadraticCurveTo(0, 7.2 * k, 8.2 * k, 6.1 * k);
    ctx.strokeStyle = rgbaOf(L.willow[0], 0.9);
    ctx.lineWidth = 0.3;
    ctx.stroke();
    // (2026-11-29, "very detailed") a little checked cloth tucked in and hanging over the rim's far end
    // (on the parts rig, cloth: it sways about where it's tucked in at the rim)
    ctx.save();
    // (2026-11-29, more bones: the cloth in three joints down from where it's tucked in at the rim, so it
    // drapes and flutters along itself)
    const clothChain = a.parts?.clothChain ?? [a.parts?.cloth ?? 0];
    const clothDraw = () => {
    const cloth = () => {
      ctx.beginPath();
      ctx.moveTo(-8.4 * k, 6 * k);
      ctx.quadraticCurveTo(-6 * k, 5.6 * k, -3.6 * k, 6.6 * k);
      ctx.quadraticCurveTo(-4.4 * k, 9.4 * k, -6.4 * k, 11.2 * k);
      ctx.quadraticCurveTo(-7.6 * k, 9.4 * k, -8.4 * k, 6 * k);
      ctx.closePath();
    };
    cloth();
    ctx.fillStyle = flashed(a, '#fff6ee');
    ctx.fill();
    ctx.save();
    cloth();
    ctx.clip();
    for (let i = -6; i <= 6; i++) {
      line(ctx, [[-9 * k + i * 0.9, 5 * k], [-9 * k + i * 0.9 + 3, 12 * k]], rgbaOf(L.rust[1], 0.45), 0.35);
      line(ctx, [[-10 * k, 6 * k + i * 0.9], [-3 * k, 6 * k + i * 0.9 - 1.2]], rgbaOf(L.rust[1], 0.35), 0.35);
    }
    ctx.restore();
    cloth();
    ctx.strokeStyle = rgbaOf(L.rust[2], 0.6);
    ctx.lineWidth = 0.25;
    ctx.stroke();
    };
    bendDraw(ctx, [-6 * k, 6 * k], [0, 1], [0, 1.6 * k, 3.2 * k], clothChain, clothDraw, { soft: 1.2, ov: 0.3, steps: 2 });
    ctx.restore();
  }
  ctx.restore();
}

// Spores (2026-11-29, her ambient effect): a few soft golden motes drifting up out of her trug and fading,
// each on its own slow sway; brighter when she's angry in a fight.
function spores(ctx, a, mode) {
  if (mode !== 'fill') return;
  const p = a.chTrugAt;
  if (!p) return;
  const t = a.t ?? 0;
  const N = 7;
  for (let i = 0; i < N; i++) {
    const ph = (t * 0.16 + i / N + (i * 0.37) % 0.2) % 1;
    const al = Math.sin(ph * Math.PI) * 0.85 * clamp(a.parts?.spores ?? 1, 0, 2);
    if (al < 0.03) continue;
    const x = p[0] + ((i * 0.618) % 1 - 0.5) * 12 + Math.sin(t * 1.1 + i * 1.7) * 2.2 * ph;
    const y = p[1] + 6 - ph * 26;
    const r = 0.35 + ((i * 0.41) % 1) * 0.3;
    glow(ctx, x, y, r * 4, '#ffe6a0', al * 0.35);
    ell(ctx, x, y, r, r);
    ctx.fillStyle = `rgba(255,248,215,${al.toFixed(2)})`;
    ctx.fill();
  }
}

// Her forager's pouch (2026-11-29, "very detailed"): a small leather pouch on her far hip (the trug hides her near one) on a loop from her
// waist, its rounded flap stitched round and closed with a brass stud, a seed packet peeking out.
function hipPouch(ctx, a, mode, D) {
  const top = ptOf(a, D, 'torso', [73.4, 89.4]);
  // (on the parts rig, pouch: it swings on its loop from her waist)
  const c0 = ptOf(a, D, 'torso', [72.8, 95.6]);
  const psw = a.parts?.pouch ?? 0;
  const c = [top[0] + (c0[0] - top[0]) * Math.cos(psw) - (c0[1] - top[1]) * Math.sin(psw), top[1] + (c0[0] - top[0]) * Math.sin(psw) + (c0[1] - top[1]) * Math.cos(psw)];
  ctx.save();
  ctx.translate(...c);
  ctx.rotate(psw * 0.6);
  ctx.translate(-c[0], -c[1]);
  const w = 2.6;
  const h = 3;
  line(ctx, [top, [c[0], c[1] - h * 0.7]], mode === 'line' ? INK : flashed(a, L.boot[2]), mode === 'line' ? LW * 1.6 : 0.7);
  const body = () => {
    ctx.beginPath();
    ctx.roundRect(c[0] - w, c[1] - h * 0.6, w * 2, h * 1.5, 0.9);
  };
  const flap = () => {
    ctx.beginPath();
    ctx.moveTo(c[0] - w - 0.1, c[1] - h * 0.65);
    ctx.lineTo(c[0] + w + 0.1, c[1] - h * 0.65);
    ctx.quadraticCurveTo(c[0] + w, c[1] + h * 0.35, c[0], c[1] + h * 0.42);
    ctx.quadraticCurveTo(c[0] - w, c[1] + h * 0.35, c[0] - w - 0.1, c[1] - h * 0.65);
    ctx.closePath();
  };
  body();
  paint(ctx, a, mode, L.boot[1]);
  if (mode === 'fill') {
    // the seed packet peeking out behind the flap
    ctx.beginPath();
    ctx.rect(c[0] - w * 0.6, c[1] - h * 1.05, w * 0.9, h * 0.5);
    ctx.fillStyle = flashed(a, '#f6ecd8');
    ctx.fill();
    line(ctx, [[c[0] - w * 0.45, c[1] - h * 0.9], [c[0] + w * 0.15, c[1] - h * 0.9]], rgbaOf(L.cap[3], 0.7), 0.2);
  }
  // (2026-11-29, more bones: the flap lifts a little on its hinge as she's jolted: pouchFlap)
  const fl = clamp(a.parts?.pouchFlap ?? 0, -0.4, 0.6);
  const hingeY = c[1] - h * 0.65;
  const flapAt = () => {
    ctx.translate(c[0], hingeY);
    ctx.scale(1, 1 - fl * 0.4);
    ctx.rotate(fl * 0.12);
    ctx.translate(-c[0], -hingeY);
  };
  ctx.save();
  flapAt();
  flap();
  paint(ctx, a, mode, L.boot[0]);
  ctx.restore();
  if (mode !== 'fill') {
    ctx.restore();
    return;
  }
  ctx.save();
  body();
  ctx.clip();
  const g = ctx.createLinearGradient(c[0] - w, 0, c[0] + w, 0);
  g.addColorStop(0, rgbaOf(L.boot[3], 0.5));
  g.addColorStop(0.7, 'rgba(255,255,255,0)');
  g.addColorStop(1, rgbaOf(L.boot[3], 0.3));
  ctx.fillStyle = g;
  ctx.fillRect(c[0] - w - 1, c[1] - h, w * 2 + 2, h * 2.2);
  ctx.restore();
  ctx.save();
  flapAt();
  ctx.setLineDash([0.35, 0.3]);
  ctx.save();
  ctx.translate(c[0], c[1] - h * 0.12);
  ctx.scale(0.8, 0.8);
  ctx.translate(-c[0], -(c[1] - h * 0.12));
  flap();
  ctx.strokeStyle = 'rgba(255,236,205,0.7)';
  ctx.lineWidth = 0.14;
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);
  ell(ctx, c[0], c[1] + h * 0.2, 0.45, 0.45);
  ctx.fillStyle = flashed(a, L.brass[1]);
  ctx.fill();
  ell(ctx, c[0] - 0.12, c[1] + h * 0.2 - 0.14, 0.18, 0.18);
  ctx.fillStyle = flashed(a, L.brass[0]);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

// More spores rising behind her (2026-11-29, "rich, never plain"): a soft column of golden motes drifting up
// round her back and fading, fixed slots on their own slow sways (spores: how many).
function sporesBehind(ctx, a, mode, D) {
  if (mode !== 'fill') return;
  const c = ptOf(a, D, 'torso', [78, 96]);
  const t = a.t ?? 0;
  const k = clamp(a.parts?.spores ?? 1, 0, 2);
  for (let i = 0; i < 8; i++) {
    const ph = (t * 0.11 + i / 8 + (i * 0.29) % 0.17) % 1;
    const al = Math.sin(ph * Math.PI) * 0.7 * Math.min(1, k);
    const x = c[0] + (((i * 0.618) % 1) - 0.5) * 34 + Math.sin(t * 0.9 + i * 2.3) * 2.4;
    const y = c[1] + 4 - ph * 44;
    const r = 0.3 + ((i * 0.41) % 1) * 0.3;
    glow(ctx, x, y, r * 4, '#ffe6a0', al * 0.3);
    ell(ctx, x, y, r, r);
    ctx.fillStyle = `rgba(255,248,215,${Math.max(0, al).toFixed(2)})`;
    ctx.fill();
  }
}

// ---------- Stockings and boots ----------
function stocking(ctx, a, mode, D, side) {
  const lg = a.blShapes?.[`leg${side}`];
  if (!lg) return;
  ctx.beginPath();
  D.skin.tubePath(ctx, lg.pts, lg.wl.map((w) => w + 0.3));
  paint(ctx, a, mode, side === 'F' ? L.stock[2] : L.stock[1]);
  if (mode === 'fill') line(ctx, lg.pts.slice(Math.round(lg.pts.length * 0.45), lg.pts.length - 1).map(([x, y]) => [x + 0.5, y]), rgbaOf(L.stock[0], side === 'N' ? 0.7 : 0.4), 0.6);
}
function boot(ctx, a, mode, D, side) {
  const fs0 = a.blShapes?.[`foot${side}`];
  if (!fs0) return;
  ctx.save();
  ctx.transform(...fs0.M);
  const c = fs0.pts.reduce((acc, p) => [acc[0] + p[0] / fs0.pts.length, acc[1] + p[1] / fs0.pts.length], [0, 0]);
  const pts = fs0.pts.map(([x, y]) => [c[0] + (x - c[0]) * 1.14, c[1] + (y - c[1]) * 1.12]);
  const top = Math.min(...pts.map((p) => p[1]));
  const bot = Math.max(...pts.map((p) => p[1]));
  const xs = pts.map((p) => p[0]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  // the boot: the foot's own shape, its shaft rising round the ankle
  const shaft = () => {
    ctx.beginPath();
    ctx.moveTo(x0 + 0.6, top + 1);
    ctx.lineTo(x0 + 0.8, top - 3.2);
    ctx.quadraticCurveTo(mix(x0, x1, 0.32), top - 3.8, mix(x0, x1, 0.6), top - 3.2);
    ctx.lineTo(mix(x0, x1, 0.62), top + 1.6);
    ctx.closePath();
  };
  shaft();
  paint(ctx, a, mode, side === 'F' ? L.boot[2] : L.boot[1]);
  smooth(ctx, pts);
  paint(ctx, a, mode, side === 'F' ? L.boot[2] : L.boot[1]);
  if (mode === 'fill') {
    ctx.save();
    smooth(ctx, pts);
    shaft();
    ctx.clip();
    const g = ctx.createLinearGradient(0, top - 4, 0, bot);
    g.addColorStop(0, rgbaOf(L.boot[0], 0.5));
    g.addColorStop(0.6, 'rgba(255,255,255,0)');
    g.addColorStop(1, rgbaOf(L.boot[3], 0.5));
    ctx.fillStyle = g;
    ctx.fillRect(x0 - 2, top - 5, x1 - x0 + 4, bot - top + 7);
    // the sole and the toe's shine (the laces are on the tall shaft, bootShaft)
    ctx.fillStyle = flashed(a, L.boot[3]);
    ctx.fillRect(x0 - 2, bot - 0.9, x1 - x0 + 4, 1.4);
    glow(ctx, mix(x0, x1, 0.8), c[1] - 0.6, 1.8, '#ffffff', 0.55);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Her badger tail: full and bushy, grizzled charcoal to an ivory tip, behind her ----------
function tail(ctx, a, mode, D) {
  // (2026-11-29, the player: "detailed ... tail"): a badger's short brush, rooted at the small of her back
  // (2026-11-29: bigger and out from behind her, now she wears no skirt) hanging down and back: grizzled silver-grey over charcoal, its edge in soft rounded tufts,
  // fur clumps lit along their tops, an ivory tip, swinging on its spring. (Every line stays inside it.)
  const root = ptOf(a, D, 'torso', [71.2, 100]);
  const chain = a.parts?.tailChain ?? [a.parts?.tail ?? 0];
  ctx.save();
  ctx.translate(...root);
  ctx.rotate(0.5);
  ctx.scale(1.04, 1.04);
  // (five joints down its length, 2026-11-29: it curls and waves along itself, not as one stiff piece)
  tailShape(ctx, a, mode, bendMap([0, 0], [0, 1], [0, 3, 6.2, 9.4, 12.4], chain, 2.6));
  ctx.restore();
}
function tailShape(ctx, a, mode, mp) {
  // its outline: down a soft centre line, widest near the tip, each side in five rounded tufts; every point
  // carried along its chain (mp), so it bends smoothly along itself
  const W = (u) => 1.6 + 2.4 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.1));
  const side = (sd) => {
    const out = [];
    for (let k = 0; k <= 30; k++) {
      const u = k / 30;
      const tuft = 0.32 * Math.abs(Math.sin(u * Math.PI * 5 + (sd > 0 ? 0.8 : 0)));
      out.push([sd * (W(u) + tuft) + Math.sin(u * 2) * 0.3, u * 14]);
    }
    return out;
  };
  const tipCap = [];
  for (let k = 1; k < 8; k++) {
    const an = (k / 8) * Math.PI;
    tipCap.push([Math.cos(an) * W(1) * 0.9, 14 + Math.sin(an) * 2.2]);
  }
  const pts = [...side(1), ...tipCap, ...side(-1).reverse()].map(mp);
  const path = () => smooth(ctx, pts);
  path();
  paint(ctx, a, mode, L.glove[1]);
  if (mode === 'fill') {
    ctx.save();
    path();
    ctx.clip();
    // grizzled: charcoal at the root, silver-grey through the middle, the ivory tip: laid down its bent centre
    // line in soft overlapping rounds, each the colour of where it sits along it
    const stops = [[0, L.glove[3]], [0.3, L.glove[2]], [0.6, '#6e6880'], [0.82, '#a49eb2'], [0.93, '#eee8ee'], [1, '#fffaf0']];
    const colAt = (u) => {
      let k = 0;
      while (k < stops.length - 2 && u > stops[k + 1][0]) k++;
      const [u0, c0] = stops[k];
      const [u1, c1] = stops[k + 1];
      return mixHex(c0, c1, clamp((u - u0) / Math.max(1e-6, u1 - u0), 0, 1));
    };
    // (thin slices across it, each filled with the colour of its place, overlapping a whisker; many and close in
    // colour, so no slice edge shows)
    ctx.save();
    const N = 30;
    for (let k = -1; k <= N + 2; k++) {
      const y0 = (k / N) * 16.4 - 0.5;
      const y1 = ((k + 1) / N) * 16.4 + 0.15;
      const R = 7;
      ctx.beginPath();
      ctx.moveTo(...mp([-R, y0]));
      ctx.lineTo(...mp([R, y0]));
      ctx.lineTo(...mp([R, y1]));
      ctx.lineTo(...mp([-R, y1]));
      ctx.closePath();
      ctx.fillStyle = flashed(a, colAt(clamp((k + 0.5) / N, 0, 1)));
      ctx.fill();
    }
    ctx.restore();
    // its round: a shade down the far side, a light down the near, following the bend
    const edge = (off) => [0.05, 0.3, 0.55, 0.8, 0.95].map((u) => mp([off * W(u), u * 14]));
    ctx.save();
    ctx.filter = `blur(${(0.9 * Math.hypot(ctx.getTransform().a, ctx.getTransform().b)).toFixed(1)}px)`;
    line(ctx, edge(-0.75), 'rgba(20,16,30,0.4)', 2);
    line(ctx, edge(0.6), 'rgba(255,255,255,0.16)', 1.6);
    ctx.restore();
    // grizzled fur: a soft silver sheen down its lit side and a few soft tuft shadows at its edge (no strokes
    // across it: they read as stripes)
    ctx.save();
    ctx.filter = `blur(${(0.6 * Math.hypot(ctx.getTransform().a, ctx.getTransform().b)).toFixed(1)}px)`;
    line(ctx, [[1.2, 2], [1.8, 7], [1.4, 12.4]].map(mp), 'rgba(220,214,232,0.35)', 1.4);
    line(ctx, [[-2.2, 4], [-2.6, 9], [-2, 12.6]].map(mp), 'rgba(20,16,30,0.3)', 1.2);
    ctx.restore();
    glow(ctx, ...mp([0.6, 14.6]), 2.6, '#ffffff', 0.6);
    ctx.restore();
  }
}

// ---------- The neck, shaded round, the jaw's soft shadow across its top; and the lace collar and bow ----------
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
function collar(ctx, a, mode, D) {
  if (!a.blTorsoPts) return;
  // the lace collar: two rounded wings lying on her shoulders from the neckline, clipped to her body, edged
  // in one soft wavy line; at her throat a rust bow
  const draw = () => {
    ctx.save();
    enter(ctx, a, D, 'chest');
    const cx = 80.7;
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, 64.2);
      ctx.bezierCurveTo(cx + sd * 3, 63.4, cx + sd * 7.6, 63.6, cx + sd * 9.4, 65.6);
      ctx.bezierCurveTo(cx + sd * 9.8, 68.2, cx + sd * 7.6, 70.4, cx + sd * 4.6, 70);
      ctx.bezierCurveTo(cx + sd * 2.4, 69.8, cx + sd * 0.6, 68.4, cx, 66.6);
      ctx.closePath();
      if (mode === 'line') {
        ctx.lineWidth = LW;
        ctx.strokeStyle = INK;
        ctx.stroke();
        continue;
      }
      const g = ctx.createLinearGradient(cx, 63, cx, 70);
      g.addColorStop(0, flashed(a, '#ffffff'));
      g.addColorStop(1, flashed(a, sd > 0 ? L.apron[1] : L.apron[2]));
      ctx.fillStyle = g;
      ctx.fill();
      // its lace: a scalloped edge drawn as one soft wavy line just inside, a fine thread pattern
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        const x = cx + sd * mix(9, 0.6, u) * (0.95 - Math.sin(u * Math.PI) * 0.05);
        const y = mix(66.2, 67, u) + Math.sin(u * Math.PI) * 3 + Math.sin(u * Math.PI * 8) * 0.3;
        if (k) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = rgbaOf(L.apron[3], 0.6);
      ctx.lineWidth = 0.24;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };
  ctx.save();
  if (mode === 'fill') {
    bodyPath(ctx, a);
    ctx.clip();
  }
  draw();
  ctx.restore();
}
function throat(ctx, a, mode) {
  const nk = a.blShapes?.neck;
  if (!nk || mode !== 'fill') return;
  const i = Math.round((nk.pts.length - 1) * 0.14);
  const p = nk.pts[i];
  const q = nk.pts[Math.min(nk.pts.length - 1, i + 1)];
  const an = Math.atan2(q[1] - p[1], q[0] - p[0]);
  ctx.save();
  ctx.translate(...p);
  ctx.rotate(an + Math.PI / 2);
  // (its part, bow: swings about its knot)
  aboutPivot(ctx, 0, 1.3, a.parts?.bow ?? 0);
  // (x across the throat, y down it) a rust bow: two loops, two short tails, a round knot with a glint
  // (2026-11-29, more bones: each loop and each tail turns on its own about the knot: bowLoopL/R, bowTailL/R)
  for (const sd of [-1, 1]) {
    const LR = sd < 0 ? 'L' : 'R';
    ctx.save();
    aboutPivot(ctx, 0, 1.4, a.parts?.[`bowTail${LR}`] ?? 0);
    ctx.beginPath();
    ctx.moveTo(0, 1.4);
    ctx.lineTo(sd * 1.4, 4.4);
    ctx.lineTo(sd * 0.6, 4.2);
    ctx.closePath();
    ctx.fillStyle = flashed(a, L.rust[2]);
    ctx.fill();
    ctx.restore();
    ctx.save();
    aboutPivot(ctx, 0, 1.3, a.parts?.[`bowLoop${LR}`] ?? 0);
    ctx.beginPath();
    ctx.moveTo(0, 1.2);
    ctx.quadraticCurveTo(sd * 1.6, -0.6, sd * 3, -0.1);
    ctx.quadraticCurveTo(sd * 3.4, 1.4, sd * 2.8, 2.6);
    ctx.quadraticCurveTo(sd * 1.6, 2.8, 0, 1.4);
    const bg = ctx.createLinearGradient(0, 0, sd * 3, 0);
    bg.addColorStop(0, flashed(a, L.rust[2]));
    bg.addColorStop(1, flashed(a, sd > 0 ? L.rust[0] : L.rust[1]));
    ctx.fillStyle = bg;
    ctx.fill();
    line(ctx, [[sd * 0.8, 0.8], [sd * 2.3, 0.4]], 'rgba(255,220,200,0.7)', 0.22);
    ctx.restore();
  }
  ell(ctx, 0, 1.3, 0.9, 0.85);
  ctx.fillStyle = flashed(a, L.rust[1]);
  ctx.fill();
  ell(ctx, -0.25, 1, 0.3, 0.2);
  ctx.fillStyle = 'rgba(255,230,210,0.9)';
  ctx.fill();
  ctx.restore();
}

// ---------- Her parts rig (2026-11-29, the player: "rig pretty much everything for easier animations") ----------
// Every loose piece, by name, each on its own spring (bossart/parts.js says how to drive them). Angles in
// radians about the part's own root, + clockwise on screen unless the doc says otherwise.
export const CH_PARTS = makeParts({
  earL: { k: 170, z: 0.45, min: -0.3, max: 0.3, chain: 3, lag: 0.4, seg: 0.07, doc: 'left ear: three joints up from where it sits on her head (earL, earL#1, earL#2); - flicks out, + folds in' },
  earR: { k: 170, z: 0.45, min: -0.3, max: 0.3, chain: 3, lag: 0.4, seg: 0.07, doc: 'right ear: three joints up (earR, earR#1, earR#2); + flicks out, - folds in' },
  sideL: { k: 130, z: 0.6, min: -0.09, max: 0.09, chain: 3, lag: 0.35, seg: 0.06, doc: 'left charcoal side lock: three joints down from her temple (sideL, sideL#1, sideL#2)' },
  sideR: { k: 130, z: 0.6, min: -0.09, max: 0.09, chain: 3, lag: 0.35, seg: 0.06, doc: 'right charcoal side lock: three joints down from her temple (sideR, sideR#1, sideR#2)' },
  fringe: { k: 150, z: 0.6, min: -0.1, max: 0.1, doc: 'crown and fringe about the top of her head' },
  backHair: { k: 120, z: 0.65, min: -0.06, max: 0.06, doc: 'the fluffy back hair about her crown' },
  bow: { k: 90, z: 0.3, min: -0.6, max: 0.6, doc: 'the rust bow at her throat about its knot' },
  // (2026-11-29, more bones: each loop and tail of the bow on its own about the knot)
  bowLoopL: { k: 140, z: 0.32, min: -0.4, max: 0.4, doc: 'left loop of the bow, about the knot' },
  bowLoopR: { k: 150, z: 0.32, min: -0.4, max: 0.4, doc: 'right loop of the bow, about the knot' },
  bowTailL: { k: 70, z: 0.3, min: -0.5, max: 0.5, doc: 'left tail of the bow, about the knot' },
  bowTailR: { k: 76, z: 0.3, min: -0.5, max: 0.5, doc: 'right tail of the bow, about the knot' },
  pouchFlap: { k: 110, z: 0.3, min: -0.4, max: 0.6, doc: 'the pouch flap lifting on its hinge (+ lifts)' },
  // (2026-11-29, more bones: her clothes and forearms)
  puffN: { k: 170, z: 0.32, min: -0.6, max: 0.6, doc: 'her near puff sleeve swelling (+) or squashing (-)' },
  puffF: { k: 170, z: 0.32, min: -0.6, max: 0.6, doc: 'her far puff sleeve swelling (+) or squashing (-)' },
  frillN: { k: 110, z: 0.45, min: -0.3, max: 0.3, chain: 5, lag: 0.45, seg: 0.16, doc: 'the near shorts frill: five scallops along it (frillN, frillN#1..#4)' },
  frillF: { k: 110, z: 0.45, min: -0.3, max: 0.3, chain: 5, lag: 0.45, seg: 0.16, doc: 'the far shorts frill: five scallops along it' },
  cuffN: { k: 130, z: 0.4, min: -0.35, max: 0.35, doc: 'her near boot cuff flexing' },
  cuffF: { k: 130, z: 0.4, min: -0.35, max: 0.35, doc: 'her far boot cuff flexing' },
  strapN: { k: 140, z: 0.5, min: -1.2, max: 1.2, doc: 'the near strap\'s top sliding with her shoulder (px)' },
  strapF: { k: 140, z: 0.5, min: -1.2, max: 1.2, doc: 'the far strap\'s top sliding with her shoulder (px)' },
  bib: { k: 80, z: 0.6, min: -0.8, max: 0.8, doc: 'the bib\'s top lifting as she breathes (px)' },
  twistN: { k: 100, z: 0.6, min: -0.5, max: 0.5, doc: 'her near forearm twisting, turning the hand' },
  twistF: { k: 100, z: 0.6, min: -0.4, max: 0.4, doc: 'her far forearm twisting, turning the hand' },
  // (2026-11-29, more bones: each wrist's second way, the hand tipped toward (+) or away from her)
  wristN: { k: 120, z: 0.55, min: -0.3, max: 0.3, doc: 'her near wrist tipping the hand toward (+) or away (-)' },
  wristF: { k: 120, z: 0.55, min: -0.2, max: 0.2, doc: 'her far wrist tipping the hand toward (+) or away (-)' },
  trugLoad: { k: 90, z: 0.28, min: -1.2, max: 1.2, doc: 'her finds bouncing in the trug (+ down)' },
  tail: { k: 48, z: 0.5, min: -0.7, max: 0.7, chain: 5, lag: 0.45, seg: 0.24, doc: 'her bushy tail: five joints from its root to its tip (tail, tail#1..#4, each about the last)' },
  trug: { k: 30, z: 0.4, min: -0.9, max: 0.9, doc: 'the trug swinging on her forearm' },
  trowel: { k: 90, z: 0.7, min: -2, max: 2, doc: 'the trowel turned in her fist' },
  spores: { k: 20, z: 0.8, min: 0, max: 2, rest: 1, doc: 'how many spores drift from the trug (1 normal)' },
  pouch: { k: 24, z: 0.25, min: -0.8, max: 0.8, doc: 'the hip pouch swinging on its loop' },
  trowelOut: { k: 22, z: 0.95, min: 0, max: 1, doc: 'the trowel: 0 tucked in the trug, 1 in her near hand' },
  mush: { k: 30, z: 0.9, min: 0, max: 1, doc: 'a chanterelle in her near hand (picked from the trug to sniff), 0 none' },
  cloth: { k: 36, z: 0.4, min: -0.28, max: 0.28, chain: 3, lag: 0.45, seg: 0.09, doc: 'the checked cloth over the trug rim: three joints from where it is tucked in (cloth, cloth#1, cloth#2)' },
  // (2026-11-29, more bones: every lock of her hair its own chain: the eight fringe locks two joints each,
  // fr0..fr7 (each about its root at the top of her head, then fr#1 halfway down), the six back locks three
  // joints each, bh0..bh5)
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [`fr${i}`, { k: 170 + (i % 4) * 12, z: 0.6, min: -0.07, max: 0.07, chain: 2, lag: 0.35, seg: 0.05, doc: `fringe lock ${i}: two joints, root to tip` }])),
  // (2026-11-29, the player: "back hair moves to much needs to be pinned, if u find anything that moves a lot pin
  // it also": the hair is pinned, stiff, well damped springs and small limits, so it only stirs; the ears, frill,
  // cloth and tail calmer too)
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`bh${i}`, { k: 120 + (i % 3) * 10, z: 0.65, min: -0.045, max: 0.045, chain: 3, lag: 0.3, seg: 0.035, doc: `back lock ${i}: three joints, crown to curled tip` }])),
});

// ---------- Pose ----------
function jolt(m, a, st, dt) {
  const walk = clamp(a.walkW ?? 0, 0, 1);
  const U = a.tkchanterelleU ?? 0;
  const prev = st.chJU ?? U;
  st.chJU = U;
  let kick = 0;
  if (walk > 0.25 && Math.floor(U * 2) !== Math.floor(prev * 2)) kick += 3 * walk;
  const hurt = a.hurtAgo ?? 9;
  if (hurt < (st.chJH ?? 9) - 0.02) kick += 5;
  st.chJH = hurt;
  st.chJV = (st.chJV ?? 0) + kick;
  return clamp(spring(st, 'chJ', 0, 170, 9.5, dt), -1, 1);
}
// (her casts' poses a cutscene can ask her to act out by name: her entrance, data/scenes.js hollow_chanterelle)
const SCENE_POSES = new Set(['sniff', 'judge', 'tsk', 'tsk3', 'shake', 'tip', 'stamp', 'dust', 'jab']);
function pose(m, a, out) {
  // ---------- Her animation, made fresh (2026-11-29, the player: "pls scrap the whole animation and make it
  // from scratch, need to be smooth a bit bouncy and expressive but not over aniamted"). How it is built:
  //   - Every pose and every moment has its own weight, and each weight rides its own soft spring that swings
  //     a little past and settles once: a pose arrives with a small bounce and leaves gently, and one moment
  //     cross-fades into the next (never a pose swapped under a weight still showing).
  //   - Clear, readable poses for each beat, each with its face; only one idle moment at a time, with quiet
  //     between; while a pose is held, nothing but slow drifts (a breath, a bob); quick motion only where it is
  //     the point (her finger wagging, the trug shaken out).
  //   - Her far (right) arm holds the trug steady before her own side, its elbow at her side; her near arm keeps
  //     a clear bend at full reach (never stretched); her trowel's blade always out ahead.
  // ----------
  const st = (a.mo.rig ??= {});
  const dt = clamp(a.dt ?? 0, 0, 0.05);
  const t = a.t ?? 0;
  const now = a.now ?? t;
  const dead = m.hp <= 0;
  const hurt = (a.hurtAgo ?? 9) < 0.45;
  const q = { face: 'prim', jig: 0, sway: 0 };
  a.ch = q;
  const walk = clamp(a.walkW ?? 0, 0, 1);
  const fighting = !dead && (m.fightTest || (m.aggroUntil ?? 0) > now || now - (m.attackAt ?? -99) < 4 || (a.hurtAgo ?? 9) < 3 || Boolean(m.cast) || Boolean(m.castTest));
  // (a weight on its spring: k its stiffness, z its damping ratio; z under 1 swings a little past and settles)
  const W = (key, goal, k = 46, z = 0.62) => spring(st, `chW_${key}`, goal, k, 2 * Math.sqrt(k) * z, dt);
  const go = (p, k) => {
    if (!p || Math.abs(k) < 0.001) return;
    for (const [ch, v] of Object.entries(p)) out[ch] = (out[ch] ?? 0) + (v - (out[ch] ?? 0)) * k;
  };
  const fw = clamp(W('fight', fighting ? 1 - walk * 0.7 : 0, 22, 0.85), 0, 1.1);
  const calm = clamp((1 - walk) * (dead ? 0 : 1) * (1 - Math.min(1, fw)), 0, 1);
  const breath = Math.sin(t * 1.6);
  let face = null;
  let hands = null;
  let trowelGoal = -0.7;
  let earsBack = 0;
  let tailUp = 0;
  const wag = t * 9;
  // (2026-11-29, more bones: her moves cue her smaller bones on purpose: wrists, forearm twists, cuffs, frill)
  const cue = {};
  const addCue = (k, v, w = 1) => {
    cue[k] = (cue[k] ?? 0) + v * w;
  };
  const FAR = TUNE.FAR;

  // ---------- Out of a fight: prim and upright, her trug before her side, her near hand resting on its rim.
  // A slow breath, a glance about now and then; and her signature: she picks a chanterelle from her trug and
  // lifts it to her nose, eyes closed, pleased, then puts it back. Rarely, a tsk with a wagging finger. ----------
  go({ shF: FAR.sh + breath * 1, elF: FAR.el, shN: 6 + breath * 1.2, elN: -22, head: -4 + breath * 0.7, chest: -breath * 0.5, tilt: -1, neckR: Math.sin(t * 0.37) * 4 }, calm);
  const cu = ((t % 12) + 12) % 12;
  const reach = (hold(cu, 0.8, 1.2, 1.4, 1.7) + hold(cu, 4.45, 4.75, 4.95, 5.3)) * calm;
  const sniffEl = hold(cu, 1.5, 2.0, 4.0, 4.6) * calm;
  const sniffSh = hold(cu, 1.75, 2.3, 3.75, 4.3) * calm;
  const sniff = Math.min(sniffEl, sniffSh);
  go({ shN: TUNE.DIP.sh, elN: TUNE.DIP.el, head: -6, chest: -1 }, reach);
  go({ elN: TUNE.SNIFF.el }, sniffEl);
  go({ shN: TUNE.SNIFF.sh, head: -9, tilt: -2, chest: -1 }, sniffSh);
  a.chPick = calm > 0.5 && cu > 1.35 && cu < 5.0 ? 1 : 0;
  if (sniff > 0.35) face = 'pleased';
  if (reach + sniffEl > 0.3) hands = { N: 'grip' };
  const tskC = hold(cu, 7.2, 7.6, 9.2, 9.7) * calm;
  go({ shN: -46, elN: -114 + Math.sin(t * 13) * 5, head: 5, tilt: 2.4, shrugN: 4 }, tskC);
  if (tskC > 0.4) {
    face = 'tsk';
    hands = { N: 'point', F: 'pinky' };
  }

  // ---------- Walking: a brisk, tidy bustle; her near arm swinging, her trug steady at her side ----------
  const ws = Math.sin(t * 8);
  go({ shF: FAR.sh - 2, elF: FAR.el, shN: -8 + ws * 9, elN: -34, head: -2, tilt: 1.5 }, walk * (dead ? 0 : 1));

  // ---------- Her fight stance: the trowel held up before her like a fan she means to rap you with, chin up,
  // a small springy bob on a slow beat. Every so often one moment of her own, then quiet: a "Hmph!" (chin up
  // and away, eyes shut, one shrug), or the trowel pointed right at you with a single stamp. Her mood follows
  // the fight: cross, then a sniffy tsk, then flustered and shouting. ----------
  const ph = m.mech?.phase ?? 1;
  if (fw > 0.001) {
    const bob = Math.sin(t * (TAU / 1.8));
    go({ shN: -64 + bob * 3, elN: -98, shF: FAR.sh, elF: FAR.el, tilt: 2 + bob * 0.6, head: -3 + bob * 1.4, chest: 1, lift: Math.max(0, bob) * 0.005, neckR: Math.sin(t * 0.45) * 3 }, Math.min(1, fw));
    hands = { N: 'grip', F: 'grip' };
    trowelGoal = -0.55 + bob * 0.08;
    face = ph >= 3 ? (Math.sin(t * 0.7) > 0.2 ? 'shout' : 'fluster') : ph === 2 ? 'tsk' : 'cross';
  }
  const fu = (((t + (m.uid % 3) * 2.3) % 9) + 9) % 9;
  const hmph = clamp(W('hmph', fw > 0.6 && fu > 1.0 && fu < 2.7 ? 1 : 0, 40, 0.6), -0.2, 1.2) * Math.min(1, fw);
  go({ head: 11, neckR: -8, tilt: -2.5, chest: -2, shrugN: 8, shrugF: 8, shN: -40, elN: -126 }, hmph);
  addCue('twistN', -0.22, hmph);
  addCue('wristN', 0.15, hmph);
  if (hmph > 0.45) {
    face = 'hmph';
    hands = { N: 'fist', F: 'pinky' };
  }
  const pointW = clamp(W('point', fw > 0.6 && fu > 5.0 && fu < 6.6 ? 1 : 0, 44, 0.62), -0.2, 1.2) * Math.min(1, fw);
  const stp = fu > 5.1 && fu < 5.7 ? Math.sin(((fu - 5.1) / 0.6) * Math.PI) : 0;
  go({ shN: -84, elN: -52, tilt: 4, head: 4, x: 0.005, fyN: stp * 0.22, drop: stp * 0.025 }, pointW);
  addCue('wristN', 0.22, pointW);
  addCue('cuffN', stp * 0.35, pointW);
  addCue('frillN', stp * 0.3, pointW);
  if (pointW > 0.45) {
    face = 'cross';
    hands = { N: 'grip', F: 'clutch' };
    trowelGoal = -0.9;
    earsBack = Math.max(earsBack, pointW * 0.7);
  }
  tailUp = Math.max(tailUp, fw * 0.25 + pointW * 0.4);

  // ---------- Her basic attack (a.ph: the wind-up, then the blow): the trowel drawn back as she sinks a
  // little and turns away, then a quick jab with a step, her wrist snapping through, settling back ----------
  const ap = a.ph ?? { antic: 0, strike: 0 };
  if (!dead && ap.antic > 0.01) {
    go({ shN: 34, elN: -104, tilt: -7, head: -6, x: -0.012, drop: 0.04, turnC: -0.18 }, ap.antic);
    addCue('twistN', -0.3, ap.antic);
    addCue('wristN', -0.18, ap.antic);
    face = 'cross';
    trowelGoal = 0.2;
    hands = { N: 'grip', F: 'clutch' };
    earsBack = Math.max(earsBack, ap.antic);
  }
  if (!dead && ap.strike > 0.01) {
    go({ shN: -80, elN: -46, tilt: 9, head: 3, x: 0.025, fxN: 0.1, hwN: -14, turnC: 0.12 }, ap.strike);
    face = 'shout';
    trowelGoal = -1.2;
    hands = { N: 'grip', F: 'clutch' };
    tailUp = Math.max(tailUp, ap.strike);
  }

  // ---------- Her casts (world/chanterelle.js): each its own pose with its own weight on its spring, so one
  // cast never swaps under another still fading. Each: an anticipation, the beat, a settle. ----------
  let castWant = null;
  let ccu = 0;
  if (!dead && m.cast && m.castPose) {
    castWant = m.castPose;
    ccu = clamp((now - m.cast.t0) / Math.max(0.2, m.cast.dur), 0, 1);
  } else if (!dead && m.phaseAt != null && now - m.phaseAt < 1.6) {
    castWant = ph >= 3 ? 'stamp' : 'dust';
    ccu = (now - m.phaseAt) / 1.6;
  } else if (!dead && m.castTest) {
    castWant = m.castTest;
    ccu = ((now * 0.3) % 1 + 1) % 1;
  } else if (!dead && m.cine?.act && SCENE_POSES.has(m.cine.act.move) && now >= m.cine.act.at && now < m.cine.act.at + m.cine.act.dur) {
    // (a cutscene's own moment (data/scenes.js { act, move }): the pose, props and face of the cast it's
    // named after, played over the scene step's length)
    castWant = m.cine.act.move;
    ccu = (now - m.cine.act.at) / Math.max(0.2, m.cine.act.dur);
  }
  if (castWant) {
    st.chCast = castWant;
    (st.chCastU ??= {})[castWant] = ccu;
  }
  let trowelAway = 0;
  let castLate = 0;
  a.chShake = 0;
  const CASTS = ['jab', 'tsk', 'tsk3', 'shake', 'sniff', 'judge', 'tip', 'stamp', 'dust'];
  for (const name of CASTS) {
    const w = W(`c_${name}`, castWant === name ? 1 : 0, 36, 0.66);
    if (Math.abs(w) < 0.002) continue;
    const u = castWant === name ? ccu : 1;
    const early = e2(u / 0.22);
    const late = e2((u - 0.72) / 0.2);
    const pulse = (c, wd) => Math.max(0, 1 - Math.abs(u - c) / wd);
    const sm = (x) => x * x * (3 - 2 * x);
    let P = null;
    if (name === 'jab') {
      // Trowel Jab (her heavy blow on the tank): she plants her feet, draws the trowel right back and sights
      // along it; on the last beat she lunges
      P = { shN: 30 - late * 112, elN: -112 + late * 64, tilt: -8 + late * 17, head: -6 + late * 8, x: -0.014 + late * 0.04, drop: 0.05 - late * 0.02, fxF: -0.12, fxN: 0.1 * late, turnC: -0.2 + late * 0.32, hwN: -10 * late };
      trowelGoal = mix(trowelGoal, late > 0.3 ? -1.2 : -0.45, w);
      addCue('twistN', 0.15 - late * 0.45, w);
      addCue('wristN', 0.15 - late * 0.3, w);
    } else if (name === 'tsk') {
      // Tsk, Tsk!: hip cocked, chin up, her finger wagging, a slow shake of her head
      P = { shN: -60, elN: -126 + Math.sin(t * 13) * 7, head: 6, neckR: Math.sin(t * 3) * 4, tilt: 3, chest: 2, shrugN: 6, shrugF: 8, pelvis: 6, waist: -4, turnP: 0.2 };
      addCue('wristN', Math.sin(t * 13) * 0.24, w);
      addCue('twistN', 0.2, w);
    } else if (name === 'tsk3') {
      // Tsk, Tsk, TSK!: a lean-in and a jab of the finger on each beat, the last with a stamp of her far boot
      const b = sm(pulse(0.6, 0.09)) + sm(pulse(0.8, 0.09));
      const l = sm(pulse(0.98, 0.1));
      P = { shN: -62 - b * 18 - l * 24, elN: -128 + (b + l) * 48, head: 7 - (b + l) * 5, tilt: 3 + b * 5 + l * 8, chest: 2, fyF: 0.26 * l, drop: 0.04 * l, neckR: Math.sin(t * 3) * 3 };
      addCue('wristN', (b + l) * 0.28, w);
      addCue('cuffF', l * 0.4, w);
      addCue('frillF', l * 0.4, w);
    } else if (name === 'shake') {
      // Spore Shake: the trug lifted at her side and shaken out, two little hops, her near fist on her hip
      const sh = early * (1 - late * 0.6);
      P = { shF: -8 + Math.sin(t * 19) * 4 * sh, elF: -138 + Math.sin(t * 19 + 1.2) * 5 * sh, shN: 22, elN: -66, tilt: -2, head: -4 + Math.sin(t * 9.5) * 1.5 * sh, chest: -2, pelvis: Math.sin(t * 9.5) * 4 * sh, waist: -Math.sin(t * 9.5) * 5 * sh, turnP: -0.12, hop: (sm(pulse(0.35, 0.1)) + sm(pulse(0.6, 0.1))) * 0.035 };
      a.chShake = Math.max(a.chShake, w * sh);
      addCue('twistF', 0.3 * sh, w);
      addCue('wristF', Math.sin(t * 19) * 0.16 * sh, w);
      addCue('puffF', Math.sin(t * 19 + 0.6) * 0.35 * sh, w);
      addCue('frillN', Math.sin(t * 9.5) * 0.25 * sh, w);
      addCue('frillF', Math.sin(t * 9.5 + 1) * 0.25 * sh, w);
    } else if (name === 'sniff') {
      // Truffle Hunt: bent over, nose down, sniffing along; then up she pops with a little skip: aha!
      addCue('wristN', 0.28 * late, w);
      addCue('twistN', -0.15 * late, w);
      P = { drop: 0.16 * (1 - late), tilt: 20 * (1 - late) - late * 3, head: -14 * (1 - late) + Math.sin(t * 8) * 1.5 * (1 - late) + late * 6, chest: 6 * (1 - late), neckR: Math.sin(t * 1.6) * 5 * (1 - late), shN: -18 * (1 - late) - late * 82, elN: -44 * (1 - late) - late * 50, shF: FAR.sh + 4, elF: FAR.el + 4, hop: sm(pulse(0.85, 0.09)) * 0.045 };
    } else if (name === 'judge') {
      // Good Mushroom, Bad Mushroom: she presents the two with her open hand; then recoils from the toadstool,
      // leaning away, nose up, her finger thrust at it
      addCue('wristN', 0.2 - late * 0.45, w);
      addCue('twistN', -0.32 * late, w);
      P = { shN: -40 - late * 46, elN: -56 + late * 6, turnC: 0.15 - late * 0.2, reachF: -2.8 * late, tilt: -late * 6, head: 2 + late * 8, neckR: -late * 10, chest: -late * 2, x: -late * 0.008 };
    } else if (name === 'tip') {
      // Basket Tip: up on her toes, the trug lifted at her side, her near hand raised to send it over; then
      // her wrist turns it out
      addCue('twistF', -0.36 * late, w);
      addCue('wristF', -0.18 * late, w);
      P = { shF: -12 + late * 6, elF: -142 + late * 6, hwF: -20 * late, shN: -118 + late * 24, elN: -52, head: -8 + late * 9, tilt: -5 + late * 9, chest: -2 + late * 3, toeN: 14 * (1 - late), toeF: 14 * (1 - late) };
    } else if (name === 'stamp') {
      // Bumper Crop: her knee drawn up, fist raised, a lean back; then the stomp, a dip through her
      addCue('cuffN', 0.32 * (1 - late) - 0.3 * late, w);
      addCue('frillN', 0.35 * late, w);
      addCue('frillF', 0.3 * late, w);
      P = { fyN: 0.32 * (1 - late), tilt: -4 * (1 - late) + late * 9, head: -3 * (1 - late) + late * 8, shN: -136 + late * 96, elN: -60 - late * 50, drop: late * 0.09, chest: -2 + late * 5 };
    } else if (name === 'dust') {
      // between phases: a brisk brush of her gloves down her bib, then a "hmph" chin-up
      addCue('wristN', Math.sin(t * 9) * 0.22 * (1 - late), w);
      addCue('twistN', Math.sin(t * 9 + 1) * 0.18 * (1 - late), w);
      P = { shN: -22 + Math.sin(t * 9) * 8 * (1 - late), elN: -100 + Math.sin(t * 9 + 1) * 10 * (1 - late), head: -5 + late * 14, neckR: -late * 6, tilt: -2 - late * 3, shrugN: late * 7, shrugF: late * 7 };
    }
    go(P, clamp(w, -0.25, 1.25));
    if (w > 0.4) {
      const swapped = m.mech?.judge?.swapAt != null && u > m.mech.judge.swapAt;
      face = {
        jab: late > 0.3 ? 'shout' : 'cross', tsk: 'tsk', tsk3: late > 0.3 ? 'shout' : 'tsk', shake: 'smug', sniff: late > 0.2 ? 'aha' : 'sniffing',
        judge: u < 0.4 ? 'prim' : swapped && u < m.mech.judge.swapAt + 0.1 ? 'smug' : 'disgust', tip: late > 0.2 ? 'smug' : 'shout', stamp: 'shout', dust: late > 0.3 ? 'hmph' : 'tsk',
      }[name];
      hands = { jab: { N: 'grip', F: 'clutch' }, tsk: { N: 'point', F: 'pinky' }, tsk3: { N: 'point', F: 'pinky' }, shake: { N: 'hip', F: 'clutch' }, sniff: { N: late > 0.1 ? 'point' : 'relaxed', F: 'grip' }, judge: { N: u < 0.5 ? 'open' : 'point', F: 'pinky' }, tip: { N: 'open', F: late > 0.2 ? 'loose' : 'clutch' }, stamp: { N: 'fist', F: 'clutch' }, dust: { N: 'open', F: 'pinky' } }[name];
      earsBack = Math.max(earsBack, { jab: 0.8, tsk: 0.2, tsk3: 0.5, stamp: 0.9, judge: 0.6 * late }[name] ?? 0);
      tailUp = Math.max(tailUp, { jab: 0.6, shake: 0.6, sniff: 0.9, stamp: 0.8, tsk3: 0.5 }[name] ?? 0);
    }
    if (name !== 'jab' && name !== 'stamp') trowelAway = Math.max(trowelAway, clamp(w, 0, 1));
    castLate = Math.max(castLate, late * clamp(w, 0, 1));
  }

  // ---------- Her face, hands and the rest ----------
  if (dead) face = 'dizzy';
  else if (hurt) face = 'hurt';
  const cine = m.cine?.mood;
  if (!dead && !hurt && cine) face = { happy: 'pleased', sad: 'fluster', angry: 'cross', surprised: 'gasp' }[cine] ?? face;
  if (face) q.face = face;
  if (a.mo) a.mo.faceOut = q.face;
  if (m.faceTest && FACES.includes(m.faceTest)) q.face = m.faceTest;
  if (m.sayMouth) q.mouth = m.sayMouth;
  // (her face on its bones, eased toward the face she's making: head.js faceBones)
  faceBones(st, q, t, dt);
  if (a.mo) a.mo.faceBonesOut = q.bones;
  handRig(m, a, st, dt, walk, dead, hands, wag);
  q.jig = jolt(m, a, st, dt);
  const lean = breath * 0.25 + walk * ws * 1.3 + (out.x ?? 0) * 20 + (out.tilt ?? 0) * 0.1;
  const jig = q.jig;
  const step = walk * ws;
  // Her ears and tail act with her: ears pricked in a fight, pinned back as she winds up or stamps, folded
  // when she's pleased, an ear flicking now and then; her tail lifting when she's riled. Her hair and bow get
  // a light toss on a blow and on a cast's big moment.
  const prick = fw * 0.12 + tskC * 0.15 - sniff * 0.2 - hmph * 0.1;
  const flick = Math.floor((t + (m.uid % 7)) / 5.1);
  if (st.chFl !== flick && !dead) CH_PARTS.kick(st, flick % 2 ? 'earL' : 'earR', flick % 2 ? -2 : 2);
  st.chFl = flick;
  const beat = (ap.strike ?? 0) > 0.35 || castLate > 0.35 || pointW > 0.6;
  if (beat && !st.chBeat && !dead) {
    for (let i = 0; i < 8; i++) {
      CH_PARTS.kick(st, `fr${i}`, (i % 2 ? -1 : 1) * 0.3);
      CH_PARTS.kick(st, `fr${i}#1`, (i % 2 ? 1 : -1) * 0.3);
    }
    for (let i = 0; i < 6; i++) {
      CH_PARTS.kick(st, `bh${i}`, (i < 3 ? -1 : 1) * 0.22);
      CH_PARTS.kick(st, `bh${i}#1`, (i < 3 ? 1 : -1) * 0.18);
      CH_PARTS.kick(st, `bh${i}#2`, (i < 3 ? -1 : 1) * 0.18);
    }
    for (const n of ['sideL', 'sideR']) CH_PARTS.kick(st, `${n}#2`, n === 'sideL' ? 0.4 : -0.4);
  }
  if (beat && !st.chBeat && !dead) for (const [n, v] of [['puffN', 3], ['puffF', 2.4], ['frillN', 1], ['frillF', 0.9], ['cuffN', 1.6], ['cuffF', 1.6], ['pouchFlap', 3], ['bowLoopL', -3], ['bowLoopR', 3], ['bowTailL', 3], ['bowTailR', 2.6], ['bowLoopL', -2], ['bowLoopR', 2], ['pouchFlap', 3], ['trugLoad', 6], ['sideL', 0.45], ['sideR', -0.45], ['backHair', -0.4], ['fringe', -0.45], ['bow', -2.4], ['earL', -1.4], ['earR', 1.4], ['trug', 1.6], ['cloth', -0.9], ['fr1', -0.25], ['fr2', -0.2], ['fr5', 0.25], ['fr6', 0.2], ['bh0', -0.18], ['bh1', -0.15], ['bh3', 0.18], ['bh4', 0.15]]) CH_PARTS.kick(st, n, v);
  st.chBeat = beat;
  const goal = {
    earL: (-(prick + jig * 0.2) + step * 0.04 + earsBack * 0.35) * 0.6,
    earR: (prick + jig * 0.2 + step * 0.04 - earsBack * 0.35) * 0.6,
    sideL: (-lean * 0.02 + jig * 0.05 + step * 0.03 - (out.neckR ?? 0) * 0.01) * 0.4,
    sideR: (-lean * 0.02 - jig * 0.05 + step * 0.03 - (out.neckR ?? 0) * 0.01) * 0.4,
    fringe: (-lean * 0.01 - (out.head ?? 0) * 0.007) * 0.5,
    backHair: (lean * 0.02 + step * 0.03 + (out.tilt ?? 0) * 0.004) * 0.35,
    ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => {
      const sd = i < 4 ? 1 : -1;
      const g = (-lean * 0.012 - (out.head ?? 0) * 0.008 + (out.neckR ?? 0) * 0.008 * sd + jig * 0.04) * 0.35;
      return [[`fr${i}`, g + Math.sin(t * 1.3 + i * 0.9) * 0.01], [`fr${i}#1`, g * 0.6 + Math.sin(t * 1.7 + i * 1.3) * 0.014]];
    })),
    ...Object.fromEntries([0, 1, 2, 3, 4, 5].flatMap((i) => {
      const sd = i < 3 ? -1 : 1;
      const g = (lean * 0.02 * sd + step * 0.04 + jig * 0.05 - (out.neckR ?? 0) * 0.006 + (out.tilt ?? 0) * 0.003) * 0.25;
      return [[`bh${i}`, g + Math.sin(t * 1.1 + i) * 0.008], [`bh${i}#1`, g * 0.6 + Math.sin(t * 1.3 - 0.8 + i) * 0.01], [`bh${i}#2`, g * 0.4 + Math.sin(t * 1.3 - 1.6 + i) * 0.01]];
    })),
    'sideL#1': Math.sin(t * 1.4) * 0.012 - lean * 0.004,
    'sideL#2': Math.sin(t * 1.4 - 0.8) * 0.016 - lean * 0.004,
    'sideR#1': Math.sin(t * 1.4 + 1) * 0.012 - lean * 0.004,
    'sideR#2': Math.sin(t * 1.4 + 0.2) * 0.016 - lean * 0.004,
    bow: lean * 0.06 + step * 0.14,
    bowLoopL: -lean * 0.06 + jig * 0.25 - step * 0.08 + Math.sin(t * 1.5) * 0.04,
    bowLoopR: lean * 0.06 - jig * 0.25 + step * 0.08 + Math.sin(t * 1.5 + 1.4) * 0.04,
    bowTailL: lean * 0.08 + step * 0.16 + jig * 0.1,
    bowTailR: lean * 0.08 + step * 0.16 - jig * 0.1,
    pouchFlap: Math.max(0, jig) * 0.8 + Math.abs(step) * 0.2,
    trugLoad: jig * 0.6 + Math.abs(step) * 0.3,
    // (her clothes and forearms: the puffs swell with a jolt and her breath; the frill flutters in a wave along
    // itself as she steps; the boot cuffs flex with her feet; the straps slide with her shoulders; the bib
    // breathes; her forearms twist as her elbows bend and as she strikes)
    puffN: jig * 0.4 + breath * 0.05 + (cue.puffN ?? 0),
    puffF: jig * 0.35 + breath * 0.05 + (cue.puffF ?? 0),
    frillN: step * 0.4 + jig * 0.25 + (cue.frillN ?? 0),
    frillF: step * 0.35 - jig * 0.2 + (cue.frillF ?? 0),
    ...Object.fromEntries([1, 2, 3, 4].flatMap((i) => [[`frillN#${i}`, Math.sin(t * 2.6 - i * 0.9) * 0.03], [`frillF#${i}`, Math.sin(t * 2.4 - i * 0.9 + 1) * 0.03]])),
    cuffN: step * 0.25 + (out.fyN ?? 0) * 0.5 + (cue.cuffN ?? 0),
    cuffF: -step * 0.25 + (out.fyF ?? 0) * 0.5 + (cue.cuffF ?? 0),
    strapN: (out.shrugN ?? 0) * 0.05,
    strapF: (out.shrugF ?? 0) * 0.05,
    bib: breath * 0.35,
    twistN: ((out.elN ?? -90) + 90) * -0.004 + (ap.strike ?? 0) * 0.35 + (cue.twistN ?? 0),
    twistF: ((out.elF ?? -90) + 90) * -0.002 + (cue.twistF ?? 0),
    wristN: (out.hwN ?? 0) * 0.006 + (cue.wristN ?? 0),
    wristF: cue.wristF ?? 0,
    tail: lean * 0.06 + Math.sin(t * 1.9) * (0.08 + tailUp * 0.06) - tailUp * 0.28 + step * 0.14,
    // (along her tail a slow wave travels from root to tip, and it curls up when she's riled)
    ...Object.fromEntries([1, 2, 3, 4].map((i) => [`tail#${i}`, Math.sin(t * 1.9 - i * 0.75) * 0.05 - tailUp * 0.07 + step * 0.03])),
    trug: -(out.elN ?? 0) * 0.002 + lean * 0.03 + (a.chShake ?? 0) * Math.sin(t * 19) * 0.14,
    trowel: trowelGoal,
    spores: 1 + sniff * 0.8 + fw * 0.4 + (a.chShake ?? 0) * 2.5,
    pouch: -lean * 0.08 - step * 0.35 + jig * 0.25,
    trowelOut: clamp(Math.min(1, fw) * 1.4 * (1 - trowelAway) + (ap.antic ?? 0) + (ap.strike ?? 0), 0, 1),
    mush: a.chPick ?? 0,
    cloth: -lean * 0.06 - step * 0.3 - jig * 0.2,
  };
  a.parts = CH_PARTS.step(m, a, st, goal, dt);
  if (a.mo) a.mo.partsOut = a.parts;
  q.sway = spring(st, 'chSw', -lean * 0.04, 34, 6, dt);
}

const DRESS = {
  id: 'chanterelle',
  skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3], ink: INK, guides: false, out: LW },
  liveHead: true,
  noMoves: true,
  under: {
    // (behind her whole body: her tail and the hair behind her head)
    armF: (ctx, a, mode, S, D) => {
      sporesBehind(ctx, a, mode, D);
      tail(ctx, a, mode, D);
      head(ctx, a, mode, D, 'back');
    },
  },
  over: {
    legF: (ctx, a, mode, S, D) => {
      stocking(ctx, a, mode, D, 'F');
      bootShaft(ctx, a, mode, D, 'F');
      shorts(ctx, a, mode, D, 'F');
    },
    legN: (ctx, a, mode, S, D) => {
      stocking(ctx, a, mode, D, 'N');
      bootShaft(ctx, a, mode, D, 'N');
      shorts(ctx, a, mode, D, 'N');
    },
    footFskin: (ctx, a, mode, S, D) => boot(ctx, a, mode, D, 'F'),
    footNskin: (ctx, a, mode, S, D) => boot(ctx, a, mode, D, 'N'),
    torsoSkin: (ctx, a, mode, S, D) => {
      bodice(ctx, a, mode, S, D);
      collar(ctx, a, mode, D);
      hipPouch(ctx, a, mode, D);
    },
    armF: (ctx, a, mode, S, D) => sleeve(ctx, a, mode, D, 'F'),
    armN: (ctx, a, mode, S, D) => sleeve(ctx, a, mode, D, 'N'),
    // (her far hand is drawn in front of her body, holding the trug: farArmFront)
    handFskin: () => {},
    handNskin: (ctx, a, mode, S, D) => {
      heldMush(ctx, a, mode);
      trowel(ctx, a, mode);
      glove(ctx, a, mode, 'N');
      spores(ctx, a, mode);
    },
    neckSkin: (ctx, a, mode, S, D) => {
      neckShade(ctx, a, mode);
      throat(ctx, a, mode);
      farArmFront(ctx, a, mode, D);
    },
    head: (ctx, a, mode, S, D) => head(ctx, a, mode, D, 'front'),
  },
  pose,
};
const R = dressRig('maiden', DRESS);
// (the shortened legs' drop, in the rig's drawn units)
const DROP = DROP_BODY * R.D.SC;
const rig = R.rig;
const draw0 = rig.draw;
rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(BIGK, BIGK);
  ctx.translate(0, DROP);
  a.gaitScale = BIGK;
  draw0(ctx, m, a);
  swingFx(ctx, m, a);
  ctx.restore();
};
rig.w = Math.round(rig.w * BIGK * 1.3);
rig.h = Math.round(rig.h * BIGK * 1.3);
export const CHANTERELLE_ART = { pad: 16, walk: 8, idle: 8, attack: 5, stride: R.stride * BIGK, atkMs: [120, 420, 220, 260], draw: R.still, rig, noHop: true };
export const CHANTERELLE_SIZE = { w: Math.round(R.w * BIGK * 1.08), h: Math.round((R.h - DROP) * BIGK), speed: Math.round(R.speed * BIGK) };
