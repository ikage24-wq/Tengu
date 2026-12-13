// The shared look for the mechanics library (world/mechanics.js, docs/mechanics.md, 2026-11-30): every pattern's
// telegraph as it warns (`warn`, p 0..1 through it) and as it lands or lasts (`hit`, u 0..1 over its hold), drawn
// whole (render/bossfx.js OWN_WARN: no plain floor marker under it). One clear language for all of them, so a
// player learns it once: coral for where it hurts, mint for where it's safe, gold for a marker on a player, the
// rim tracing round as it comes, a last pulse before it lands, arrows for which way to go. Soft and round (the
// game's own look), readable over any room. A boss gives its own look in place of these (`look` on the pattern).
import { glow, pen, sparkle, hash, clamp, TAU, mix, cue } from './marigold/fx.js';
import { VW, VH } from '../input.js';
import { fxWin as W, fxStage as S, fxBand as band, shock, burst, rgbaH, fxEase as ease } from './chanterelle/looks.js';

const DANGER = ['#fff1ea', '#ffc2a8', '#ff8a66', '#e0604a', '#a8403a'];
const SAFE = ['#eafff4', '#aef0cc', '#5ed8a0', '#2f9a70'];
const GOLD = ['#fffbe8', '#ffe28a', '#ffc24a', '#d88a20'];
const SKY = ['#eef6ff', '#b8d8ff', '#6aa8f0', '#3a6ab0'];
const LILAC = ['#f6eeff', '#d8c4ff', '#a888e8', '#6a50b0'];
const INK = '#4a3a48';
const loop = (v) => ((v % 1) + 1) % 1;
const sinp = (v) => Math.sin(Math.PI * clamp(v, 0, 1));

// ---------- Shared bits ----------
// A stretch of floor glowing up from the floor line (x0..x1 on screen, h tall).
function floorFill(ctx, x0, x1, y, h, col, al) {
  if (al <= 0.01) return;
  const a = Math.max(-20, Math.min(x0, x1));
  const b = Math.min(VW + 20, Math.max(x0, x1));
  if (b <= a) return;
  ctx.save();
  const g = ctx.createLinearGradient(0, y - h, 0, y + 4);
  g.addColorStop(0, rgbaH(col, 0));
  g.addColorStop(1, rgbaH(col, al));
  ctx.fillStyle = g;
  ctx.fillRect(a, y - h, b - a, h + 4);
  ctx.restore();
}
// The floor line under a stretch, traced from its start as `p` goes (the timer), a soft rim.
function floorRim(ctx, x0, x1, y, p, col, al = 1) {
  const a = Math.min(x0, x1);
  const b = Math.max(x0, x1);
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a, y);
  ctx.lineTo(b, y);
  pen(ctx, rgbaH(col, 0.35), 2.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(a, y);
  ctx.lineTo(mix(a, b, clamp(p, 0, 1)), y);
  pen(ctx, col, 2.4);
  ctx.stroke();
  ctx.restore();
}
// A patch of floor round (x, y), r across (an ellipse), filled soft and rimmed, its rim traced as `p` goes.
function floorPatch(ctx, x, y, r, p, col, fill = 0.3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.26);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, rgbaH(col[1], fill * 0.6));
  g.addColorStop(1, rgbaH(col[2], fill));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.26, 0, 0, TAU);
  pen(ctx, rgbaH(col[2], 0.45), 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.26, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(p, 0, 1));
  pen(ctx, col[3], 2.4);
  ctx.stroke();
  pen(ctx, rgbaH(col[0], 0.9), 0.9);
  ctx.stroke();
  ctx.restore();
}
// The last beat before it lands: a quick pulse round a patch.
function lastPulse(ctx, x, y, r, p, time, col) {
  const last = S(p, 0.84, 1);
  if (last <= 0.01) return;
  for (const d of [0, 0.5]) {
    const v = loop(time * 3 + d);
    shock(ctx, x, y, r * (1 + v * 0.14), last * 0.5 * (1 - v), 1.2, col[2], col[0]);
  }
}
function chevron(ctx, x, y, s, ang, al, col) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, -s * 0.6);
  ctx.lineTo(s * 0.3, 0);
  ctx.lineTo(-s * 0.5, s * 0.6);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  pen(ctx, rgbaH(INK, 0.5), Math.max(1.4, s * 0.28) + 1.6);
  ctx.stroke();
  pen(ctx, col, Math.max(1.4, s * 0.28));
  ctx.stroke();
  ctx.restore();
}
// A run of chevrons drifting along (x0 to x1) the way to go.
function arrows(ctx, x0, x1, y, dir, time, al, col, n = 3, s = 8) {
  for (let k = 0; k < n; k++) {
    const v = loop(time * 1.1 + k / n);
    chevron(ctx, mix(x0, x1, dir > 0 ? v : 1 - v), y, s, dir > 0 ? 0 : Math.PI, sinp(v) * al, col);
  }
}
// A round badge over a player's head, an icon drawn in it.
function badge(ctx, x, y, r, fill, al, draw) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  glow(ctx, x, y, r * 1.8, fill[1], 0.35);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  const g = ctx.createLinearGradient(0, y - r, 0, y + r);
  g.addColorStop(0, fill[0]);
  g.addColorStop(1, fill[1]);
  ctx.fillStyle = g;
  ctx.fill();
  pen(ctx, fill[3] ?? fill[2], 1.6);
  ctx.stroke();
  ctx.translate(x, y);
  draw?.(ctx, r);
  ctx.restore();
}
// A soft plume of light rising from the floor at x (w across its foot, h tall): a rounded head on a neck that
// leans a little, deep at its root, pale at its head, a paler heart up its middle. (Round, like the game: a
// pointed flame read as spikes.)
function tongue(ctx, x, y, w, h, col, al, lean = 0) {
  if (al <= 0.01 || h <= 2) return;
  const plume = (ww, hh) => {
    const r = Math.min(ww * 0.46, hh * 0.45);
    const top = y - hh + r;
    ctx.beginPath();
    ctx.moveTo(x - ww / 2, y + 1);
    ctx.quadraticCurveTo(x - ww * 0.26 + lean * 0.4, (y + top) / 2, x + lean - r, top);
    ctx.arc(x + lean, top, r, Math.PI, 0);
    ctx.quadraticCurveTo(x + ww * 0.26 + lean * 0.4, (y + top) / 2, x + ww / 2, y + 1);
    ctx.closePath();
  };
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  plume(w, h);
  const g = ctx.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, rgbaH(col[0], 0.55));
  g.addColorStop(0.5, rgbaH(col[1], 0.8));
  g.addColorStop(1, rgbaH(col[2], 0.95));
  ctx.fillStyle = g;
  ctx.fill();
  plume(w * 0.5, h * 0.82);
  ctx.fillStyle = rgbaH(col[0], 0.7);
  ctx.fill();
  ctx.restore();
}
// It landed along a stretch of floor: the floor line flares, tongues of light burst up along it from its middle
// out, each its own height and lean, and sparks fly off as they fall back.
function hitStretch(ctx, x0, x1, y, u, col) {
  const a = Math.max(-20, Math.min(x0, x1));
  const b = Math.min(VW + 20, Math.max(x0, x1));
  if (b <= a) return;
  const f = 1 - S(u, 0.15, 1);
  // a low glow off the floor under it
  ctx.save();
  const h = 10 + 22 * ease(W(u, 0, 0.3));
  const g = ctx.createLinearGradient(0, y - h, 0, y + 3);
  g.addColorStop(0, rgbaH(col[1], 0));
  g.addColorStop(1, rgbaH(col[1], 0.5 * f));
  ctx.fillStyle = g;
  ctx.fillRect(a, y - h, b - a, h + 3);
  ctx.restore();
  // the tongues, from the middle out
  const n = Math.max(2, Math.round((b - a) / 24));
  const mid = (a + b) / 2;
  const wd = ((b - a) / n) * 0.9;
  for (let i = 0; i < n; i++) {
    const cx = a + ((i + 0.5) / n) * (b - a) + (hash(i * 3.7 + a * 0.01) - 0.5) * 6;
    const d = (Math.abs(cx - mid) / (b - a)) * 0.22;
    const v = W(u, d, d + 0.5);
    if (v <= 0 || v >= 1) continue;
    const tall = (22 + hash(i * 5.1 + 2) * 26) * Math.sin(Math.PI * Math.min(1, v * 1.4) ** 0.7);
    tongue(ctx, cx, y, wd * (0.8 + 0.4 * hash(i * 1.9)), tall, col, 1 - S(v, 0.55, 1), (hash(i * 2.3) - 0.5) * 10);
  }
  // the floor line, hot then cooling
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a, y);
  ctx.lineTo(b, y);
  pen(ctx, rgbaH(col[2], 0.8 * f), 3);
  ctx.stroke();
  pen(ctx, rgbaH(col[0], 0.9 * f), 1.2);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < Math.min(14, n * 2); i++) {
    const v = W(u, 0.08 + hash(i * 3.1 + a * 0.01) * 0.2, 0.9);
    if (v <= 0 || v >= 1) continue;
    const sx = mix(a, b, hash(i * 7.3 + b * 0.01));
    sparkle(ctx, sx + (hash(i * 1.7) - 0.5) * 20 * v, y - 10 - ease(v) * (34 + hash(i) * 26), 3 + hash(i) * 3, 1 - v, col[0]);
  }
}
function hitPatch(ctx, x, y, r, u, col) {
  const fl = band(u, 0, 0.04, 0.08, 0.3);
  if (fl > 0.01) burst(ctx, x, y - 10, r * 0.5, fl, col[0], 8, 0.2);
  for (const [d, k] of [[0, 1], [0.1, 0.5]]) {
    const v = W(u, d, d + 0.5);
    if (v > 0 && v < 1) shock(ctx, x, y, 8 + ease(v) * r * 1.3, (1 - v) * k, 2 * k, col[2], col[0]);
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.03 + hash(i * 2.7 + x) * 0.06, 0.8);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.1 + 0.8 * hash(i * 5.3 + 1));
    sparkle(ctx, x + Math.cos(an) * ease(v) * r, y - 8 + Math.sin(an) * ease(v) * 30, 4, 1 - v, col[0]);
  }
}
// Over-the-head spot of a player standing at (x, y) on screen.
const overHead = (x, y) => [x, y - 62];
const posOf = (z, x, y, id) => {
  const p = z.pos?.find((q) => q[0] === id);
  return p ? [x + (p[1] - z.x), y + (p[2] - z.y)] : null;
};

// ---------- Icons ----------
function iconBomb(ctx, r, fuse, time) {
  ctx.beginPath();
  ctx.arc(0, r * 0.12, r * 0.55, 0, TAU);
  ctx.fillStyle = '#5a5070';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-r * 0.18, -r * 0.05, r * 0.16, r * 0.1, -0.5, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(r * 0.25, -r * 0.35);
  ctx.quadraticCurveTo(r * 0.5, -r * 0.7, r * (0.3 + 0.3 * fuse), -r * 0.8);
  pen(ctx, '#8a6a40', 1.4);
  ctx.stroke();
  sparkle(ctx, r * (0.3 + 0.3 * fuse), -r * 0.8, 4 + Math.sin(time * 20) * 1.2, 1, '#ffd060');
}
function iconSun(ctx, r) {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45);
    ctx.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
    pen(ctx, GOLD[3], 1.6);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.36, 0, TAU);
  ctx.fillStyle = GOLD[2];
  ctx.fill();
}
function iconMoon(ctx, r) {
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.5, 0, TAU);
  ctx.arc(r * 0.22, -r * 0.12, r * 0.42, 0, TAU, true);
  ctx.fillStyle = LILAC[2];
  ctx.fill('evenodd');
}
function iconText(ctx, r, text, col = INK) {
  ctx.font = `700 ${Math.round(r * 1.1)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = col;
  ctx.fillText(text, 0, r * 0.06);
}
function iconHand(ctx, r) {
  ctx.beginPath();
  ctx.roundRect(-r * 0.36, -r * 0.2, r * 0.72, r * 0.62, r * 0.18);
  for (let i = 0; i < 4; i++) ctx.roundRect(-r * 0.36 + i * r * 0.19, -r * 0.58, r * 0.15, r * 0.46, r * 0.07);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  pen(ctx, DANGER[3], 1);
  ctx.stroke();
}
// Keep going: two chevrons nudging forward, one after the other.
function iconGo(ctx, r, time) {
  for (const [k, ph] of [[-0.24, 0], [0.18, 0.5]]) {
    const v = sinp(loop(time * 2.2 + ph));
    ctx.beginPath();
    ctx.moveTo((k - 0.16 + 0.06 * v) * r, -r * 0.42);
    ctx.lineTo((k + 0.18 + 0.06 * v) * r, 0);
    ctx.lineTo((k - 0.16 + 0.06 * v) * r, r * 0.42);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    pen(ctx, SAFE[3], r * 0.24);
    ctx.stroke();
  }
}
// Her glare (turn your back on it): a four-pointed flash with rays, opening as it comes. (No eyes drawn
// anywhere: the player's rule.)
function iconGlare(ctx, r, open, time) {
  const s = r * (0.35 + 0.4 * open);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + time * 0.6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * s * 0.9, Math.sin(a) * s * 0.9);
    ctx.lineTo(Math.cos(a) * (s * 0.9 + r * 0.22 * open), Math.sin(a) * (s * 0.9 + r * 0.22 * open));
    pen(ctx, DANGER[3], 1.3);
    ctx.stroke();
  }
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU - Math.PI / 2;
    const rr = i % 2 ? s * 0.32 : s;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = DANGER[2];
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.22, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}
// It's after them: an arrow in the badge pointing at the one it's chasing (`ang`).
function iconAim(ctx, r, ang) {
  ctx.save();
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(-r * 0.5, 0);
  ctx.lineTo(r * 0.3, 0);
  ctx.lineCap = 'round';
  pen(ctx, DANGER[3], r * 0.22);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(r * 0.55, 0);
  ctx.lineTo(r * 0.12, -r * 0.34);
  ctx.lineTo(r * 0.12, r * 0.34);
  ctx.closePath();
  ctx.fillStyle = DANGER[3];
  ctx.fill();
  ctx.restore();
}
// A little petal of light at (x, y), turned `ang`: thrown off where something struck, or drifting down.
function petal(ctx, x, y, sz, ang, al, col) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(-sz, 0);
  ctx.bezierCurveTo(-sz * 0.4, -sz * 0.9, sz * 0.8, -sz * 0.6, sz, 0);
  ctx.bezierCurveTo(sz * 0.6, sz * 0.35, -sz * 0.3, sz * 0.45, -sz, 0);
  const g = ctx.createLinearGradient(-sz, 0, sz, 0);
  g.addColorStop(0, col[0]);
  g.addColorStop(1, col[1]);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}
const ROSE = ['#fff0f4', '#ffc2d4', '#f08aa8', '#c85a7a'];
// A drop over a player's head, no badge round it (a drop in a circle looked like an eye): its pool to drop.
function dropMark(ctx, x, y, r, al, time) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const bob = Math.sin(time * 3) * 1.5;
  ctx.translate(x, y + bob);
  glow(ctx, 0, 0, r * 1.8, LILAC[1], 0.35);
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.05);
  ctx.bezierCurveTo(r * 0.35, -r * 0.5, r * 0.8, -r * 0.05, r * 0.8, r * 0.3);
  ctx.arc(0, r * 0.3, r * 0.8, 0, Math.PI);
  ctx.bezierCurveTo(-r * 0.8, -r * 0.05, -r * 0.35, -r * 0.5, 0, -r * 1.05);
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, LILAC[1]);
  g.addColorStop(1, LILAC[2]);
  ctx.fillStyle = g;
  ctx.fill();
  pen(ctx, LILAC[3], 1.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, r * 0.15, r * 0.14, r * 0.26, 0.4, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fill();
  ctx.restore();
}
function iconChestnut(ctx, r, time) {
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.55);
  ctx.bezierCurveTo(r * 0.6, -r * 0.3, r * 0.55, r * 0.5, 0, r * 0.52);
  ctx.bezierCurveTo(-r * 0.55, r * 0.5, -r * 0.6, -r * 0.3, 0, -r * 0.55);
  ctx.fillStyle = '#a0603a';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, r * 0.3, r * 0.34, r * 0.16, 0, 0, TAU);
  ctx.fillStyle = '#e8c890';
  ctx.fill();
  for (let i = 0; i < 2; i++) {
    const v = loop(time * 1.4 + i / 2);
    ctx.beginPath();
    ctx.arc((i ? 1 : -1) * r * 0.25, -r * 0.6 - v * r * 0.6, r * (0.1 + v * 0.1), 0, TAU);
    ctx.fillStyle = `rgba(255,255,255,${(0.6 * (1 - v)).toFixed(2)})`;
    ctx.fill();
  }
}

// ======================================================================================================
// The looks
// ======================================================================================================

// Checkerboard: its square's stretch of floor; the second lot dimmer till the first has gone.
function checkWarn(ctx, z, x, y, p, time) {
  const first = !z.wave;
  const k = first ? 0.25 + 0.35 * p : 0.08 + 0.12 * p;
  floorFill(ctx, x, x + z.w, y, 46, DANGER[2], k);
  floorRim(ctx, x + 2, x + z.w - 2, y, p, first ? DANGER[3] : rgbaH(DANGER[3], 0.5));
  // a little diamond tiling across it
  ctx.save();
  ctx.globalAlpha *= (first ? 0.5 : 0.25) * S(p, 0, 0.3);
  for (let i = 0; i < Math.floor(z.w / 22); i++) {
    const cx = x + 11 + i * 22;
    ctx.beginPath();
    ctx.moveTo(cx, y - 14);
    ctx.lineTo(cx + 6, y - 8);
    ctx.lineTo(cx, y - 2);
    ctx.lineTo(cx - 6, y - 8);
    ctx.closePath();
    ctx.fillStyle = DANGER[1];
    ctx.fill();
  }
  ctx.restore();
  if (first) lastPulse(ctx, x + z.w / 2, y, z.w / 2, p, time, DANGER);
}
const checkHit = (ctx, z, x, y, u) => hitStretch(ctx, x, x + z.w, y, u, DANGER);

// Rain: a shadow growing under where it'll land, the thing itself dropping into view at the last.
function rainWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.26);
  ctx.beginPath();
  ctx.arc(0, 0, r * (0.3 + 0.7 * p), 0, TAU);
  ctx.fillStyle = rgbaH('#3a2a50', 0.18 + 0.3 * p);
  ctx.fill();
  ctx.restore();
  floorPatch(ctx, x, y, r, p, DANGER, 0.12);
  const fall = S(p, 0.55, 1);
  if (fall > 0.01) {
    const fy = mix(y - 260, y - 8, fall * fall);
    ctx.save();
    ctx.translate(x, fy);
    ctx.rotate(time * 3 + (z.seed ?? 0));
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - Math.PI / 2;
      const b = a + Math.PI / 5;
      ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
      ctx.lineTo(Math.cos(b) * 6, Math.sin(b) * 6);
    }
    ctx.closePath();
    ctx.fillStyle = GOLD[1];
    ctx.fill();
    pen(ctx, GOLD[3], 1.2);
    ctx.stroke();
    ctx.restore();
    for (let k = 1; k < 4; k++) sparkle(ctx, x, fy - k * 14, 3, fall * (1 - k * 0.25), GOLD[0]);
  }
}
const rainHit = (ctx, z, x, y, u) => hitPatch(ctx, x, y, z.w / 2, u, GOLD);

// Exaflare: each hop's stretch, the next ones dimmer; an arrow the way it goes.
function exaWarn(ctx, z, x, y, p, time) {
  const near = S(p, 0.5, 1);
  floorFill(ctx, x, x + z.w, y, 40, DANGER[2], 0.08 + 0.4 * near);
  floorRim(ctx, x + 2, x + z.w - 2, y, p, rgbaH(DANGER[3], 0.4 + 0.6 * near));
  if ((z.step ?? 0) === 0) arrows(ctx, x, x + z.w, y - 26, z.dir ?? 1, time, S(p, 0, 0.3), DANGER[3], 2, 9);
  else chevron(ctx, x + z.w / 2, y - 22, 8, (z.dir ?? 1) > 0 ? 0 : Math.PI, 0.3 + 0.6 * near, DANGER[3]);
  lastPulse(ctx, x + z.w / 2, y, z.w / 2, p, time, DANGER);
}
function exaHit(ctx, z, x, y, u) {
  hitStretch(ctx, x, x + z.w, y, u, DANGER);
  const f = band(u, 0, 0.06, 0.2, 0.7);
  for (let i = 0; i < 4; i++) {
    const cx = x + (i + 0.5) * (z.w / 4);
    glow(ctx, cx, y - 20, 22, DANGER[1], 0.4 * f);
  }
}

// Sweep: a beam's line glowing where it will run (low along the floor, high at head height), an arrow; running,
// its front a bright bar with a trail.
const sweepY = (z, y) => (z.high ? y - 64 : y - 14);
function sweepWarn(ctx, z, x, y, p, time) {
  const yy = sweepY(z, y);
  const dir = z.dir ?? 1;
  ctx.save();
  ctx.globalAlpha *= 0.3 + 0.4 * p;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -time * 40 * dir;
  ctx.beginPath();
  ctx.moveTo(-10, yy);
  ctx.lineTo(VW + 10, yy);
  pen(ctx, z.high ? SKY[2] : DANGER[2], z.high ? 3 : 2.4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  if (z.high) floorFill(ctx, -10, VW + 10, y - 44, 40, SKY[2], 0.18 * p);
  arrows(ctx, 40, VW - 40, yy - 12, dir, time, S(p, 0, 0.3), z.high ? SKY[3] : DANGER[3], 4, 9);
  // its source at the wall, charging
  glow(ctx, x, yy, 30 + 20 * p, z.high ? SKY[1] : DANGER[1], 0.5 * p);
  // what to do: up arrows (jump) for a low one, down for a high one
  for (let k = 0; k < 3; k++) {
    const v = loop(time * 1.3 + k / 3);
    chevron(ctx, 120 + k * 200, z.high ? yy + 18 + v * 16 : yy - 26 - v * 16, 8, z.high ? Math.PI / 2 : -Math.PI / 2, sinp(v) * S(p, 0.2, 0.5), z.high ? SKY[3] : DANGER[3]);
  }
}
function sweepHit(ctx, z, x, y, u, e, fade, time) {
  const after = u * (z.hold ?? 1);
  if (after > (z.life ?? 9)) return;
  const fx = x + (z.dir ?? 1) * z.speed * after;
  const yy = sweepY(z, y);
  const dir = z.dir ?? 1;
  ctx.save();
  const g = ctx.createLinearGradient(fx - dir * 120, 0, fx, 0);
  g.addColorStop(0, rgbaH(z.high ? SKY[1] : DANGER[1], 0));
  g.addColorStop(1, rgbaH(z.high ? SKY[0] : DANGER[0], 0.8));
  ctx.fillStyle = g;
  ctx.fillRect(Math.min(fx, fx - dir * 120), yy - 10, 120, 20);
  ctx.restore();
  glow(ctx, fx, yy, 34, z.high ? SKY[0] : DANGER[0], 0.9);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fx - 5, yy - 16, 10, 32, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
  for (let i = 0; i < 4; i++) sparkle(ctx, fx - dir * (10 + i * 16), yy + Math.sin(time * 20 + i) * 6, 4, 1 - i * 0.2, z.high ? SKY[0] : GOLD[0]);
}

// Shockwave: a ring gathering at her feet, then two crests running out along the floor.
function waveWarn(ctx, z, x, y, p, time) {
  if ((z.k ?? 0) === 0) {
    floorPatch(ctx, x, y, 40 + 10 * Math.sin(time * 6), p, DANGER, 0.25);
    arrows(ctx, x + 30, x + 200, y - 16, 1, time, S(p, 0, 0.3), DANGER[3], 3, 8);
    arrows(ctx, x - 200, x - 30, y - 16, -1, time, S(p, 0, 0.3), DANGER[3], 3, 8);
    for (let k = 0; k < 3; k++) {
      const v = loop(time * 1.2 + k / 3);
      chevron(ctx, x + (k - 1) * 120, y - 50 - v * 16, 8, -Math.PI / 2, sinp(v) * S(p, 0.3, 0.6), DANGER[3]);
    }
  }
  lastPulse(ctx, x, y, 40, p, time, DANGER);
}
function waveHit(ctx, z, x, y, u, e, fade, time) {
  const after = u * (z.hold ?? 1);
  if (after > (z.life ?? 9)) return;
  for (const sd of [-1, 1]) {
    const fx = x + sd * z.speed * after;
    if (fx < -40 || fx > VW + 40) continue;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(fx, y, 12, 26, 0, Math.PI, TAU);
    const g = ctx.createLinearGradient(0, y - 26, 0, y);
    g.addColorStop(0, rgbaH(DANGER[0], 0.2));
    g.addColorStop(1, rgbaH(DANGER[1], 0.9));
    ctx.fillStyle = g;
    ctx.fill();
    pen(ctx, DANGER[3], 1.6);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 3; i++) sparkle(ctx, fx - sd * (8 + i * 12), y - 6 - i * 5, 3.4, 0.8 - i * 0.2, DANGER[0]);
  }
}

// Bait: crosshairs round the player's feet, following; once fixed, it stops, flashes and closes.
function baitWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const lockAt = 1 - (z.lock ?? 1) / (z.warn || 1);
  const locked = p >= lockAt;
  const k = locked ? S(p, lockAt, 1) : 0;
  floorPatch(ctx, x, y, r, p, locked ? DANGER : GOLD, locked ? 0.35 : 0.15);
  ctx.save();
  ctx.globalAlpha *= 0.9;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + (locked ? 0 : time * 2);
    const rr = r * (1.25 - 0.3 * k);
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.26);
    ctx.lineTo(x + Math.cos(a) * (rr + 9), y + Math.sin(a) * (rr + 9) * 0.26);
    pen(ctx, locked ? DANGER[3] : GOLD[3], 2.4);
    ctx.stroke();
  }
  ctx.restore();
  if (locked) {
    if (S(p, lockAt, lockAt + 0.08) < 1) glow(ctx, x, y - 6, r, DANGER[0], 0.6);
    arrows(ctx, x + r + 4, x + r + 60, y - 14, 1, time, 0.8, SAFE[3], 2, 7);
    arrows(ctx, x - r - 60, x - r - 4, y - 14, -1, time, 0.8, SAFE[3], 2, 7);
  }
}
function baitHit(ctx, z, x, y, u) {
  const r = z.w / 2;
  const f = band(u, 0, 0.03, 0.1, 0.35);
  if (f > 0.01) {
    // a lance of light driving down onto the spot: a soft beam round a bright core, widening at its foot
    ctx.save();
    ctx.globalAlpha *= f;
    for (const [w0, w1, col, al] of [[12, r * 0.75, DANGER[1], 0.55], [3, r * 0.28, DANGER[0], 0.95]]) {
      const g = ctx.createLinearGradient(0, y - 230, 0, y);
      g.addColorStop(0, rgbaH(col, 0));
      g.addColorStop(0.55, rgbaH(col, al * 0.7));
      g.addColorStop(1, rgbaH(col, al));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - w0 / 2, y - 230);
      ctx.lineTo(x + w0 / 2, y - 230);
      ctx.quadraticCurveTo(x + w1 * 0.4, y - 40, x + w1, y);
      ctx.lineTo(x - w1, y);
      ctx.quadraticCurveTo(x - w1 * 0.4, y - 40, x - w0 / 2, y - 230);
      ctx.fill();
    }
    ctx.restore();
  }
  // petals of light thrown off where it struck
  for (let i = 0; i < 8; i++) {
    const v = W(u, 0.04 + hash(i * 2.1 + 0.3) * 0.08, 0.78);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.08 + 0.84 * hash(i * 5.7 + 3));
    petal(ctx, x + Math.cos(an) * ease(v) * r * 1.5, y - 6 + Math.sin(an) * ease(v) * 44 + v * v * 22, 4.5, an + v * 4, 1 - v, DANGER);
  }
  hitPatch(ctx, x, y, r, u, DANGER);
}

// Chase: the drops counted down over the chased player; each drop a small patch.
function chaseMarkWarn(ctx, z, x, y, p, time) {
  const [hx, hy] = overHead(x, y);
  const left = Math.max(0, (z.of ?? 6) - Math.floor((p * z.warn) / (z.every ?? 0.7)));
  badge(ctx, hx, hy, 11, DANGER, S(p, 0, 0.1), (c, r) => iconText(c, r, String(left)));
  arrows(ctx, x + 16, x + 70, y - 30, 1, time, 0.7, DANGER[3], 2, 7);
  arrows(ctx, x - 70, x - 16, y - 30, -1, time, 0.7, DANGER[3], 2, 7);
}
function chaseWarn(ctx, z, x, y, p, time) {
  floorPatch(ctx, x, y, z.w / 2, p, DANGER, 0.3);
  lastPulse(ctx, x, y, z.w / 2, p, time, DANGER);
}
const chaseHit = (ctx, z, x, y, u) => hitPatch(ctx, x, y, z.w / 2, u, DANGER);

// Puddles: like a bait (a drop over the player); landed, a bubbling jelly pool that lasts.
function puddleWarn(ctx, z, x, y, p, time) {
  baitWarn(ctx, z, x, y, p, time);
  const [hx, hy] = overHead(x, y);
  dropMark(ctx, hx, hy, 9, S(p, 0, 0.15), time);
}
function puddleHit(ctx, z, x, y, u, e, fade, time) {
  const after = u * (z.hold ?? 1);
  const life = z.life ?? 8;
  const al = Math.min(1, after / 0.25) * (1 - S(after, life - 0.4, life + 0.2));
  if (al <= 0.01) return;
  const r = z.w / 2;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.scale(1, 0.3);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, rgbaH(LILAC[1], 0.85));
  g.addColorStop(0.8, rgbaH(LILAC[2], 0.75));
  g.addColorStop(1, rgbaH(LILAC[3], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.restore();
  for (let i = 0; i < 4; i++) {
    const v = loop(time * 0.8 + hash(i * 3.3 + x));
    ctx.save();
    ctx.globalAlpha *= al * sinp(v);
    ctx.beginPath();
    ctx.arc(x + (hash(i) - 0.5) * r * 1.3, y - 2 - v * 10, 2 + v * 2, 0, TAU);
    pen(ctx, LILAC[0], 1);
    ctx.stroke();
    ctx.restore();
  }
}

// Cover: a big mossy stone on the floor, its shadow on the far side lit safe; the rest of the room tinted.
// A tall, soft-shouldered standing stone: a moss cap hanging in scallops over its top, light down one shoulder,
// a carved spiral that glows gold while it's time to hide behind it (`lit`).
function stone(ctx, x, y, s, lit) {
  ctx.save();
  glow(ctx, x, y - s * 0.55, s * 1.1, GOLD[1], 0.35 * lit);
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.62, s * 0.1, 0, 0, TAU);
  ctx.fillStyle = 'rgba(74,58,72,0.22)';
  ctx.fill();
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.46, y + 1);
    ctx.bezierCurveTo(x - s * 0.53, y - s * 0.55, x - s * 0.37, y - s * 1.02, x - s * 0.02, y - s * 1.08);
    ctx.bezierCurveTo(x + s * 0.34, y - s * 1.06, x + s * 0.5, y - s * 0.6, x + s * 0.44, y + 1);
    ctx.closePath();
  };
  body();
  const g = ctx.createLinearGradient(x - s / 2, y - s, x + s / 2, y);
  g.addColorStop(0, '#dcd6e8');
  g.addColorStop(0.5, '#b6aecd');
  g.addColorStop(1, '#8f87a8');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(x - s * 0.3, y - s * 0.55, s * 0.1, s * 0.42, 0.12, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - s * 0.6, y - s * 1.2);
  ctx.lineTo(x - s * 0.6, y - s * 0.84);
  for (let i = 0; i < 5; i++) {
    const a = x - s * 0.6 + (i / 5) * s * 1.2;
    const b = a + (s * 1.2) / 5;
    ctx.quadraticCurveTo((a + b) / 2, y - s * 0.84 + s * (0.22 + 0.14 * hash(i * 3.3 + 1)), b, y - s * 0.84);
  }
  ctx.lineTo(x + s * 0.6, y - s * 1.2);
  ctx.closePath();
  const mg = ctx.createLinearGradient(0, y - s * 1.1, 0, y - s * 0.7);
  mg.addColorStop(0, SAFE[1]);
  mg.addColorStop(1, SAFE[2]);
  ctx.fillStyle = mg;
  ctx.fill();
  ctx.restore();
  body();
  pen(ctx, '#6a5e80', 1.6);
  ctx.stroke();
  // the carved spiral
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * TAU * 1.6;
    const rr = s * 0.03 + (i / 40) * s * 0.15;
    const px = x + Math.cos(a) * rr;
    const py = y - s * 0.4 + Math.sin(a) * rr;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.lineCap = 'round';
  pen(ctx, rgbaH('#6a5e80', 0.55), 2);
  ctx.stroke();
  if (lit > 0.01) {
    ctx.globalAlpha *= clamp(lit, 0, 1);
    glow(ctx, x, y - s * 0.4, s * 0.3, GOLD[1], 0.5);
    pen(ctx, GOLD[1], 1.4);
    ctx.stroke();
  }
  ctx.restore();
}
// Each stone's shadow on screen (x: the first stone's), left to right: { sx (the stone), dir, s0, s1 }.
function shadowsOf(z, x) {
  return (z.stones ?? [z]).map((s) => {
    const sx = x + (s.x - z.x);
    const dir = s.dir ?? 1;
    return { sx, dir, shadow: s.shadow, s0: dir > 0 ? sx : sx - s.shadow, s1: dir > 0 ? sx + s.shadow : sx };
  }).sort((a, b) => a.s0 - b.s0);
}
// The stretches between the shadows (and out to the screen's edges): [[a, b], ...].
function openOf(sh) {
  const out = [];
  let from = -10;
  for (const s of sh) {
    if (s.s0 > from) out.push([from, s.s0]);
    from = Math.max(from, s.s1);
  }
  if (VW + 10 > from) out.push([from, VW + 10]);
  return out;
}
function coverWarn(ctx, z, x, y, p, time) {
  const sh = shadowsOf(z, x);
  for (const [a, b] of openOf(sh)) floorFill(ctx, a, b, y, 60, DANGER[2], 0.12 + 0.2 * p);
  for (const s of sh) {
    floorFill(ctx, s.s0, s.s1, y, 70, SAFE[2], 0.25 + 0.25 * p);
    floorRim(ctx, s.s0, s.s1, y, p, SAFE[3]);
    stone(ctx, s.sx, y, 54, 0.5 + 0.5 * p);
    arrows(ctx, s.s0, s.s1, y - 30, s.dir, time, S(p, 0, 0.3), SAFE[3], 2, 9);
    if (S(p, 0.8, 1) > 0.01) cue(ctx, 'hide!', s.sx + s.dir * s.shadow * 0.5, y - 90, 9, S(p, 0.8, 1), -0.04, INK, SAFE[0]);
  }
}
function coverHit(ctx, z, x, y, u) {
  const sh = shadowsOf(z, x);
  const f = 1 - S(u, 0.1, 0.8);
  const bx = x + ((z.from?.x ?? z.x) - z.x);
  for (const [a, b] of openOf(sh)) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(a, 0, b - a, VH);
    ctx.clip();
    const g = ctx.createRadialGradient(bx, y - 60, 10, bx, y - 60, 560);
    g.addColorStop(0, rgbaH(DANGER[1], 0.28 * f));
    g.addColorStop(0.45, rgbaH(DANGER[1], 0.18 * f));
    g.addColorStop(1, rgbaH(DANGER[2], 0.12 * f));
    ctx.fillStyle = g;
    ctx.fillRect(a, 0, b - a, VH);
    // streaks of the blast flying out from her
    ctx.lineCap = 'round';
    for (let i = 0; i < 20; i++) {
      const d0 = hash(i * 1.3) * 0.2;
      const v = W(u, d0, d0 + 0.55);
      if (v <= 0 || v >= 1) continue;
      const dir = hash(i * 4.1) < 0.5 ? -1 : 1;
      const sy = 40 + hash(i * 2.9) * (y - 40);
      const sx = bx + dir * (30 + ease(v) * 620);
      ctx.beginPath();
      ctx.moveTo(sx - dir * (30 + 30 * hash(i)), sy);
      ctx.lineTo(sx, sy);
      pen(ctx, rgbaH(DANGER[0], 0.8 * (1 - v)), 2.2);
      ctx.stroke();
    }
    ctx.restore();
  }
  for (const s of sh) stone(ctx, s.sx, y, 54, f);
}

// High and low: a line along the floor (jump) or at head height (stay down), across the screen.
function lowWarn(ctx, z, x, y, p, time) {
  floorFill(ctx, -10, VW + 10, y, 22, DANGER[2], 0.15 + 0.35 * p);
  floorRim(ctx, -10, VW + 10, y, p, DANGER[3]);
  for (let k = 0; k < 4; k++) {
    const v = loop(time * 1.3 + k / 4);
    chevron(ctx, 80 + k * 160, y - 30 - v * 18, 8, -Math.PI / 2, sinp(v) * S(p, 0.2, 0.5), DANGER[3]);
  }
  if (S(p, 0.82, 1) > 0.01) cue(ctx, 'jump!', VW / 2, y - 80, 9, S(p, 0.82, 1), -0.04, INK, DANGER[0]);
}
const lowHit = (ctx, z, x, y, u) => hitStretch(ctx, -10, VW + 10, y, u, DANGER);
function highWarn(ctx, z, x, y, p, time) {
  const yy = y - 64;
  ctx.save();
  const g = ctx.createLinearGradient(0, yy - 26, 0, yy + 26);
  g.addColorStop(0, rgbaH(SKY[2], 0));
  g.addColorStop(0.5, rgbaH(SKY[2], 0.2 + 0.35 * p));
  g.addColorStop(1, rgbaH(SKY[2], 0));
  ctx.fillStyle = g;
  ctx.fillRect(-10, yy - 26, VW + 20, 52);
  ctx.restore();
  for (let k = 0; k < 4; k++) {
    const v = loop(time * 1.3 + k / 4);
    chevron(ctx, 80 + k * 160, yy + 30 + v * 14, 8, Math.PI / 2, sinp(v) * S(p, 0.2, 0.5), SKY[3]);
  }
  if (S(p, 0.82, 1) > 0.01) cue(ctx, 'stay down!', VW / 2, yy - 40, 9, S(p, 0.82, 1), -0.04, INK, SKY[0]);
}
function highHit(ctx, z, x, y, u) {
  const yy = y - 64;
  const f = 1 - S(u, 0.1, 0.9);
  ctx.save();
  ctx.globalAlpha *= f;
  const g = ctx.createLinearGradient(0, yy - 20, 0, yy + 20);
  g.addColorStop(0, rgbaH(SKY[0], 0));
  g.addColorStop(0.5, rgbaH(SKY[0], 0.9));
  g.addColorStop(1, rgbaH(SKY[0], 0));
  ctx.fillStyle = g;
  ctx.fillRect(-10, yy - 20, VW + 20, 40);
  ctx.restore();
}

// Echo: a ghostly shimmer where her copy will stand.
function echoWarn(ctx, z, x, y, p, time) {
  const al = S(p, 0, 0.2) * (1 - S(p, 0.92, 1));
  ctx.save();
  ctx.globalAlpha *= al * 0.55;
  const g = ctx.createLinearGradient(0, y - 130, 0, y);
  g.addColorStop(0, rgbaH(LILAC[1], 0));
  g.addColorStop(1, rgbaH(LILAC[1], 0.8));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y - 60, 24 + Math.sin(time * 3) * 2, 64, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const v = loop(time * 0.7 + i / 5);
    sparkle(ctx, x + Math.sin(i * 2.3 + v * 4) * 20, y - v * 120, 3.5, sinp(v) * al, LILAC[0]);
  }
  floorPatch(ctx, x, y, 30, p, LILAC, 0.2);
}

// Memory: the signs over her head, one by one (left, right, in, out), then gone: remember them.
function signIcon(ctx, r, sg) {
  if (sg === 'left' || sg === 'right') {
    const d = sg === 'left' ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(-d * r * 0.5, 0);
    ctx.lineTo(d * r * 0.5, 0);
    ctx.moveTo(d * r * 0.1, -r * 0.4);
    ctx.lineTo(d * r * 0.5, 0);
    ctx.lineTo(d * r * 0.1, r * 0.4);
    pen(ctx, DANGER[3], 2.6);
    ctx.stroke();
  } else {
    const inward = sg === 'in';
    for (const d of [-1, 1]) {
      ctx.beginPath();
      const a = d * (inward ? r * 0.6 : r * 0.15);
      const b = d * (inward ? r * 0.15 : r * 0.6);
      ctx.moveTo(a, 0);
      ctx.lineTo(b, 0);
      ctx.moveTo(b - d * r * 0.18 * (inward ? -1 : 1), -r * 0.22);
      ctx.lineTo(b, 0);
      ctx.lineTo(b - d * r * 0.18 * (inward ? -1 : 1), r * 0.22);
      pen(ctx, inward ? SAFE[3] : DANGER[3], 2.2);
      ctx.stroke();
    }
  }
}
function signsWarn(ctx, z, x, y, p, time) {
  const signs = z.signs ?? [];
  const t = p * z.warn;
  const show = z.show ?? 1;
  const gone = S(t, signs.length * show + 0.4, signs.length * show + 1);
  signs.forEach((sg, i) => {
    const a = S(t, i * show, i * show + 0.3) * (1 - gone);
    const pop = 1 + 0.25 * band(t, i * show, i * show + 0.12, i * show + 0.2, i * show + 0.4);
    badge(ctx, x + (i - (signs.length - 1) / 2) * 30, y - 170, 12 * pop, GOLD, a, (c, r) => signIcon(c, r, sg));
  });
}
const revealed = (z, p) => !z.reveal || p * z.warn >= z.reveal;
function halfWarn(ctx, z, x, y, p, time) {
  if (!revealed(z, p)) return;
  const k = z.reveal ? S(p * z.warn, z.reveal, z.reveal + 0.2) : S(p, 0, 0.2);
  floorFill(ctx, x, x + z.w, y, 70, DANGER[2], (0.2 + 0.3 * p) * k);
  floorRim(ctx, x, x + z.w, y, p, DANGER[3], k);
  const out = (z.dir ?? 1) > 0 ? 1 : -1;
  arrows(ctx, Math.max(x, -10), Math.min(x + z.w, VW + 10), y - 30, out, time, k, DANGER[3], 3, 9);
  lastPulse(ctx, x + z.w / 2, y, Math.min(300, z.w / 2), p, time, DANGER);
}
const halfHit = (ctx, z, x, y, u) => hitStretch(ctx, x, x + z.w, y, u, DANGER);
function outWarn(ctx, z, x, y, p, time) {
  if (!revealed(z, p)) return;
  const r = z.w / 2;
  floorPatch(ctx, x, y, r, p, DANGER, 0.32);
  arrows(ctx, x + r * 0.3, x + r + 40, y - 18, 1, time, 0.8, DANGER[3], 2, 8);
  arrows(ctx, x - r - 40, x - r * 0.3, y - 18, -1, time, 0.8, DANGER[3], 2, 8);
  lastPulse(ctx, x, y, r, p, time, DANGER);
}
const outHit = (ctx, z, x, y, u) => hitPatch(ctx, x, y, z.w / 2, u, DANGER);
function inWarn(ctx, z, x, y, p, time) {
  if (!revealed(z, p)) return;
  const ir = z.inner;
  floorFill(ctx, -10, x - ir, y, 60, DANGER[2], 0.12 + 0.25 * p);
  floorFill(ctx, x + ir, VW + 10, y, 60, DANGER[2], 0.12 + 0.25 * p);
  floorPatch(ctx, x, y, ir, p, SAFE, 0.35);
  arrows(ctx, x - ir - 120, x - ir, y - 18, 1, time, 0.8, SAFE[3], 2, 8);
  arrows(ctx, x + ir, x + ir + 120, y - 18, -1, time, 0.8, SAFE[3], 2, 8);
}
function inHit(ctx, z, x, y, u) {
  hitStretch(ctx, -10, x - z.inner, y, u, DANGER);
  hitStretch(ctx, x + z.inner, VW + 10, y, u, DANGER);
}

// Knockback: rings pushing out from her; landed, a shove of air. Draw-in: rings closing in, a swirl.
function knockWarn(ctx, z, x, y, p, time) {
  const r = z.push?.r ?? z.w / 2;
  for (let k = 0; k < 3; k++) {
    const v = loop(time * 0.9 + k / 3);
    ctx.save();
    ctx.globalAlpha *= sinp(v) * 0.6 * S(p, 0, 0.3);
    ctx.beginPath();
    ctx.ellipse(x, y - 30, 20 + v * r, (20 + v * r) * 0.35, 0, 0, TAU);
    pen(ctx, SKY[2], 2);
    ctx.stroke();
    ctx.restore();
  }
  arrows(ctx, x + 30, x + r, y - 30, 1, time, 0.8, SKY[3], 3, 9);
  arrows(ctx, x - r, x - 30, y - 30, -1, time, 0.8, SKY[3], 3, 9);
  lastPulse(ctx, x, y, r * 0.5, p, time, SKY);
}
function knockHit(ctx, z, x, y, u) {
  const r = z.push?.r ?? z.w / 2;
  for (let k = 0; k < 2; k++) {
    const v = W(u, k * 0.1, k * 0.1 + 0.6);
    if (v > 0 && v < 1) shock(ctx, x, y - 20, 20 + ease(v) * r, 1 - v, 3 * (1 - v) + 1, SKY[2], SKY[0]);
  }
}
function pullWarn(ctx, z, x, y, p, time) {
  for (let k = 0; k < 3; k++) {
    const v = 1 - loop(time * 0.9 + k / 3);
    ctx.save();
    ctx.globalAlpha *= sinp(v) * 0.6 * S(p, 0, 0.3);
    ctx.beginPath();
    ctx.ellipse(x, y - 30, 20 + v * 300, (20 + v * 300) * 0.35, 0, 0, TAU);
    pen(ctx, LILAC[2], 2);
    ctx.stroke();
    ctx.restore();
  }
  arrows(ctx, x + 30, x + 300, y - 30, -1, time, 0.8, LILAC[3], 3, 9);
  arrows(ctx, x - 300, x - 30, y - 30, 1, time, 0.8, LILAC[3], 3, 9);
}
function pullHit(ctx, z, x, y, u, e, fade, time) {
  const f = 1 - S(u, 0.2, 1);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + time * 4;
    const d = (1 - ease(W(u, 0, 0.6))) * 120;
    sparkle(ctx, x + Math.cos(a) * d, y - 30 + Math.sin(a) * d * 0.35, 4, f, LILAC[0]);
  }
}

// Gale and hedges: wind streaks across the screen the way it blows; the hedge at its wall, soft and round.
function hedge(ctx, x0, x1, y, al, time, seed = 0) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  for (let bx = Math.max(-30, x0); bx < Math.min(VW + 30, x1); bx += 26) {
    const h = 30 + 10 * hash(bx * 0.37 + seed);
    ctx.beginPath();
    ctx.ellipse(bx + 13, y - h / 2, 16, h / 2 + Math.sin(time * 2 + bx) * 1.5, 0, 0, TAU);
    ctx.fillStyle = hash(bx + seed) > 0.5 ? '#5a9a60' : '#4a8a54';
    ctx.fill();
    pen(ctx, '#2f5a3a', 1.2);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(bx + 6 + i * 7, y - h * (0.4 + 0.25 * i), 2.2, 0, TAU);
      ctx.fillStyle = '#f6a6c0';
      ctx.fill();
    }
  }
  ctx.restore();
}
function hedgeWarn(ctx, z, x, y, p, time) {
  floorFill(ctx, x, x + z.w, y, 60, DANGER[2], 0.15 + 0.3 * p);
  hedge(ctx, x, x + z.w, y, S(p, 0, 0.5) * 0.85, time, z.x);
}
function hedgeHit(ctx, z, x, y, u, e, fade, time) {
  const after = u * (z.hold ?? 1);
  const al = 1 - S(after, (z.life ?? 3) - 0.3, (z.life ?? 3) + 0.2);
  hedge(ctx, x, x + z.w, y, al, time, z.x);
  floorFill(ctx, x, x + z.w, y, 40, DANGER[2], 0.25 * al);
}
function windStreaks(ctx, dir, al, time) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  for (let i = 0; i < 9; i++) {
    const v = loop(time * 0.9 + hash(i * 3.7));
    const sx = dir > 0 ? -80 + v * (VW + 160) : VW + 80 - v * (VW + 160);
    const sy = 60 + hash(i * 1.9) * 260;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx - dir * 40, sy - 6, sx - dir * 90, sy + 2);
    pen(ctx, 'rgba(255,255,255,0.55)', 1.6);
    ctx.stroke();
  }
  ctx.restore();
}
function galeWarn(ctx, z, x, y, p, time) {
  hedgeWarn(ctx, z, x, y, p, time);
  windStreaks(ctx, z.dir ?? 1, S(p, 0.3, 1) * 0.6, time);
  arrows(ctx, 60, VW - 60, y - 40, z.dir ?? 1, time, S(p, 0, 0.3), SKY[3], 4, 9);
}
function galeHit(ctx, z, x, y, u, e, fade, time) {
  hedgeHit(ctx, z, x, y, u, e, fade, time);
  const after = u * (z.hold ?? 1);
  windStreaks(ctx, z.dir ?? 1, 1 - S(after, (z.life ?? 3) - 0.4, z.life ?? 3), time);
}

// Gravity well: a swirl growing at its spot, pulling; landed, the swirl that lasts.
function swirl(ctx, x, y, r, al, time) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  glow(ctx, x, y - 10, r * 1.4, LILAC[2], 0.4);
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const v = i / 30;
      const a = time * 3 + k * 2.1 + v * 5;
      const rr = r * (1 - v * 0.9);
      ctx.lineTo(x + Math.cos(a) * rr, y - 10 + Math.sin(a) * rr * 0.4);
    }
    pen(ctx, k % 2 ? LILAC[1] : LILAC[0], 2);
    ctx.stroke();
  }
  ctx.restore();
}
function wellWarn(ctx, z, x, y, p, time) {
  swirl(ctx, x, y, 20 + 30 * p, S(p, 0, 0.3), time);
  floorPatch(ctx, x, y, z.w / 2, p, LILAC, 0.25);
  const reach = z.reach ?? 300;
  arrows(ctx, x + 40, x + reach, y - 26, -1, time, S(p, 0.2, 0.5), LILAC[3], 3, 8);
  arrows(ctx, x - reach, x - 40, y - 26, 1, time, S(p, 0.2, 0.5), LILAC[3], 3, 8);
}
function wellHit(ctx, z, x, y, u, e, fade, time) {
  const after = u * (z.hold ?? 1);
  const al = 1 - S(after, (z.life ?? 3) - 0.4, (z.life ?? 3) + 0.2);
  swirl(ctx, x, y, z.w / 2 + 8, al, time);
}

// Crumble: cracks spreading through its stretch of floor; landed, a glowing pit that lasts.
function cracks(ctx, x0, x1, y, k, seed) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    let cx = mix(x0, x1, hash(i * 2.1 + seed));
    let cy = y;
    ctx.moveTo(cx, cy);
    for (let j = 0; j < 4 * k; j++) {
      cx += (hash(i * 7 + j + seed) - 0.5) * 22;
      cy -= 2 + hash(j + i) * 3;
      ctx.lineTo(cx, cy);
    }
  }
  pen(ctx, rgbaH('#6e5870', 0.7), 1.4);
  ctx.stroke();
  ctx.restore();
}
function crumbleWarn(ctx, z, x, y, p, time) {
  floorFill(ctx, x, x + z.w, y, 30, DANGER[2], 0.12 + 0.25 * p);
  floorRim(ctx, x, x + z.w, y, p, DANGER[3]);
  cracks(ctx, x, x + z.w, y, S(p, 0.1, 0.9), z.seed ?? 0);
}
function crumbleHit(ctx, z, x, y, u, e, fade, time) {
  const after = u * (z.hold ?? 1);
  const al = 1 - S(after, (z.life ?? 3) - 0.4, (z.life ?? 3) + 0.2);
  if (al <= 0.01) return;
  const sink = ease(clamp(after / 0.35, 0, 1));
  ctx.save();
  ctx.globalAlpha *= al;
  // the gap, glowing up from below
  const g = ctx.createLinearGradient(0, y - 24, 0, y + 8);
  g.addColorStop(0, rgbaH(DANGER[1], 0));
  g.addColorStop(0.7, rgbaH(DANGER[2], 0.5));
  g.addColorStop(1, rgbaH(DANGER[3], 0.75));
  ctx.fillStyle = g;
  ctx.fillRect(x, y - 24, z.w, 32);
  // the broken slabs of floor, tipped and sunk into it, bobbing a little
  const n = Math.max(3, Math.round(z.w / 34));
  const sw = z.w / n;
  for (let i = 0; i < n; i++) {
    const tilt = (hash(i * 2.9 + (z.seed ?? 0)) - 0.5) * 0.5 * sink;
    const down = (3 + hash(i * 4.3) * 5) * sink + Math.sin(time * 2 + i) * 0.6;
    ctx.save();
    ctx.translate(x + (i + 0.5) * sw, y + down);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.roundRect(-sw * 0.42, -7, sw * 0.84, 12, 3);
    ctx.fillStyle = '#9a8296';
    ctx.fill();
    pen(ctx, '#6e5870', 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-sw * 0.38, -6.5, sw * 0.76, 3, 1.5);
    ctx.fillStyle = 'rgba(255,240,240,0.35)';
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // embers rising from the gaps
  for (let i = 0; i < 6; i++) {
    const v = loop(time * 0.8 + hash(i + z.w));
    sparkle(ctx, x + hash(i * 3.3 + z.x * 0.01) * z.w, y - 4 - v * 30, 3, sinp(v) * al, DANGER[0]);
  }
}

// Flood: water rising across the floor (one look for the whole flood: its first beat holds it all).
function floodWarn(ctx, z, x, y, p, time) {
  if ((z.tick ?? 0) > 0) return;
  floorFill(ctx, -10, VW + 10, y, 40, SKY[2], 0.12 + 0.3 * p);
  for (let k = 0; k < 4; k++) {
    const v = loop(time * 1.1 + k / 4);
    chevron(ctx, 80 + k * 160, y - 40 - v * 30, 9, -Math.PI / 2, sinp(v) * S(p, 0.2, 0.5), SKY[3]);
  }
}
function floodHit(ctx, z, x, y, u, e, fade, time) {
  if ((z.tick ?? 0) > 0) return;
  const t = u * (z.hold ?? 1);
  const end = (z.of ?? 5) * (z.every ?? 0.8);
  const level = 26 * S(t, 0, 0.3) * (1 - S(t, end, end + 0.4));
  if (level <= 0.5) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-10, y + 2);
  for (let sx = -10; sx <= VW + 10; sx += 16) ctx.lineTo(sx, y - level + Math.sin(sx * 0.05 + time * 3) * 2);
  ctx.lineTo(VW + 10, y + 2);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y - level, 0, y);
  g.addColorStop(0, rgbaH(SKY[1], 0.75));
  g.addColorStop(1, rgbaH(SKY[2], 0.75));
  ctx.fillStyle = g;
  ctx.fill();
  pen(ctx, SKY[0], 1.4);
  ctx.stroke();
  ctx.restore();
}

// Tower: a column of light to stand in, a pip for each it needs, a ring filling as it comes.
function towerWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const up = ease(S(p, 0, 0.25));
  const h = 130 * up;
  // the column: a soft wide glow round a bright core, motes rising up it
  ctx.save();
  for (const [wd, al] of [[r * 1.7, 0.45], [r * 0.7, 0.75]]) {
    const g = ctx.createLinearGradient(0, y - h, 0, y);
    g.addColorStop(0, rgbaH(GOLD[0], 0));
    g.addColorStop(0.6, rgbaH(GOLD[1], al * 0.6));
    g.addColorStop(1, rgbaH(GOLD[1], al + 0.15 * Math.sin(time * 5)));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x - wd / 2, y - h, wd, h, [wd / 2, wd / 2, 0, 0]);
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const v = loop(time * 0.7 + i / 5);
    sparkle(ctx, x + (hash(i * 3.1) - 0.5) * r * 1.2, y - 6 - v * h, 3.5, sinp(v) * up, GOLD[0]);
  }
  floorPatch(ctx, x, y, r, p, GOLD, 0.35);
  // a diamond for each who must stand in it
  const need = z.need ?? 1;
  for (let i = 0; i < need; i++) {
    const px = x + (i - (need - 1) / 2) * 14;
    const py = y - h - 12;
    ctx.beginPath();
    ctx.moveTo(px, py - 6);
    ctx.lineTo(px + 5, py);
    ctx.lineTo(px, py + 6);
    ctx.lineTo(px - 5, py);
    ctx.closePath();
    ctx.fillStyle = GOLD[1];
    ctx.fill();
    pen(ctx, GOLD[3], 1.2);
    ctx.stroke();
  }
  chevron(ctx, x, y - h - 30 + Math.sin(time * 4) * 3, 9, Math.PI / 2, S(p, 0.1, 0.3), GOLD[3]);
  lastPulse(ctx, x, y, r, p, time, GOLD);
}
function towerHit(ctx, z, x, y, u) {
  if (z.sung) {
    for (let k = 0; k < 2; k++) {
      const v = W(u, k * 0.1, k * 0.1 + 0.6);
      if (v > 0 && v < 1) shock(ctx, x, y - 4, 10 + ease(v) * z.w, 1 - v, 2, GOLD[2], GOLD[0]);
    }
    for (let i = 0; i < 6; i++) {
      const v = W(u, hash(i) * 0.1, 0.8);
      if (v > 0 && v < 1) sparkle(ctx, x + (hash(i * 2.2) - 0.5) * 40, y - 10 - ease(v) * 70, 5, 1 - v, GOLD[0]);
    }
  } else hitPatch(ctx, x, y, z.w * 1.6, u, DANGER);
}

// Partners: a ring round the marked player, a "x2" over them (two dots in a badge looked like a face).
function pairWarn(ctx, z, x, y, p, time) {
  floorPatch(ctx, x, y, z.w / 2, p, SAFE, 0.3);
  const [hx, hy] = overHead(x, y);
  badge(ctx, hx, hy, 11, SAFE, S(p, 0, 0.15), (c, r) => iconText(c, r * 0.78, '×2', SAFE[3]));
  arrows(ctx, x - 90, x - z.w / 2, y - 16, 1, time, 0.7, SAFE[3], 2, 7);
  arrows(ctx, x + z.w / 2, x + 90, y - 16, -1, time, 0.7, SAFE[3], 2, 7);
}
const pairHit = (ctx, z, x, y, u) => hitPatch(ctx, x, y, z.w / 2, u, SAFE);

// Line stack: a corridor along the floor from her to the marked player, chevrons running toward them.
function lineWarn(ctx, z, x, y, p, time) {
  const bx = x + ((z.from?.x ?? z.x) - z.x);
  floorFill(ctx, Math.min(bx, x), Math.max(bx, x), y, 34, SAFE[2], 0.2 + 0.2 * p);
  floorRim(ctx, Math.min(bx, x), Math.max(bx, x), y, p, SAFE[3]);
  arrows(ctx, Math.min(bx, x), Math.max(bx, x), y - 22, x > bx ? 1 : -1, time, 0.8, SAFE[3], 3, 8);
  const [hx, hy] = overHead(x, y);
  badge(ctx, hx, hy, 11, SAFE, S(p, 0, 0.15), (c, r) => iconText(c, r, String(z.need ?? 3)));
}
function lineHit(ctx, z, x, y, u) {
  const bx = x + ((z.from?.x ?? z.x) - z.x);
  hitStretch(ctx, Math.min(bx, x), Math.max(bx, x), y, u, SAFE);
}

// Proximity: rings round where it'll crash, strong close in and fading out; chevrons away.
function proxWarn(ctx, z, x, y, p, time) {
  const fo = z.falloff ?? 600;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.3);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, fo);
  g.addColorStop(0, rgbaH(DANGER[2], 0.55 * p + 0.1));
  g.addColorStop(1, rgbaH(DANGER[2], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, fo, 0, TAU);
  ctx.fill();
  ctx.restore();
  arrows(ctx, x + 40, x + 260, y - 20, 1, time, 0.8, DANGER[3], 3, 9);
  arrows(ctx, x - 260, x - 40, y - 20, -1, time, 0.8, DANGER[3], 3, 9);
  lastPulse(ctx, x, y, 60, p, time, DANGER);
}
function proxHit(ctx, z, x, y, u) {
  hitPatch(ctx, x, y, 90, u, DANGER);
  const v = W(u, 0, 0.8);
  if (v > 0 && v < 1) shock(ctx, x, y - 10, 20 + ease(v) * (z.falloff ?? 600), (1 - v) * 0.6, 2, DANGER[2], DANGER[0]);
}

// Bomb: a bomb over the player, its fuse burning down; a ring on the floor round them for its reach.
function bombWarn(ctx, z, x, y, p, time) {
  const r = z.r ?? 100;
  const [hx, hy] = overHead(x, y);
  badge(ctx, hx, hy, 13, DANGER, 1, (c, rr) => iconBomb(c, rr, 1 - p, time));
  ctx.save();
  ctx.globalAlpha *= 0.4 + 0.5 * p;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.26, 0, 0, TAU);
  pen(ctx, DANGER[3], 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  if (S(p, 0.75, 1) > 0.01) cue(ctx, String(Math.ceil((1 - p) * z.warn)), hx, hy - 24, 9, S(p, 0.75, 1), 0, INK, DANGER[0]);
}
function bombHit(ctx, z, x, y, u) {
  hitPatch(ctx, x, y, z.r ?? 100, u, DANGER);
  for (let i = 0; i < 8; i++) {
    const v = W(u, 0, 0.8);
    const a = (i / 8) * TAU;
    ctx.save();
    ctx.globalAlpha *= 1 - v;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * ease(v) * 60, y - 30 + Math.sin(a) * ease(v) * 30, 6 + ease(v) * 8, 0, TAU);
    ctx.fillStyle = i % 2 ? '#e8e0f0' : '#f6c8d8';
    ctx.fill();
    ctx.restore();
  }
}

// Hot potato: a steaming chestnut over whoever holds it, the passes it still needs as pips.
function potatoWarn(ctx, z, x, y, p, time) {
  const [hx, hy] = overHead(x, y);
  badge(ctx, hx, hy, 13, GOLD, 1, (c, r) => iconChestnut(c, r, time));
  const need = z.need ?? 3;
  for (let i = 0; i < need; i++) {
    ctx.beginPath();
    ctx.arc(hx + (i - (need - 1) / 2) * 10, hy + 20, 3.4, 0, TAU);
    ctx.fillStyle = i < (z.passes ?? 0) ? SAFE[2] : 'rgba(255,255,255,0.6)';
    ctx.fill();
    pen(ctx, INK, 0.8);
    ctx.stroke();
  }
  if (S(p, 0.75, 1) > 0.01) cue(ctx, 'pass it!', hx, hy - 26, 8, S(p, 0.75, 1), 0, INK, GOLD[0]);
}
function potatoHit(ctx, z, x, y, u) {
  hitPatch(ctx, x, y, (z.passes ?? 0) >= (z.need ?? 3) ? 20 : 120, u, (z.passes ?? 0) >= (z.need ?? 3) ? GOLD : DANGER);
}

// Tether: a line between the two, red while short, green once far enough apart.
function tetherWarn(ctx, z, x, y, p, time) {
  const ax = x + (z.ax - z.x);
  const ay = y + (z.ay - z.y) - 30;
  const bx = x + (z.bx - z.x);
  const by = y + (z.by - z.y) - 30;
  const long = Math.abs(z.ax - z.bx) >= (z.min ?? 300);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo((ax + bx) / 2, Math.min(ay, by) - 30 * (long ? 0 : 1), bx, by);
  pen(ctx, rgbaH(INK, 0.4), 5);
  ctx.stroke();
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -time * 30;
  pen(ctx, long ? SAFE[2] : DANGER[2], 3);
  ctx.stroke();
  ctx.restore();
  for (const [px, py] of [[ax, ay], [bx, by]]) {
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, TAU);
    ctx.fillStyle = long ? SAFE[2] : DANGER[2];
    ctx.fill();
  }
  if (!long) {
    arrows(ctx, Math.max(ax, bx), Math.max(ax, bx) + 60, Math.max(ay, by), 1, time, 0.8, DANGER[3], 2, 7);
    arrows(ctx, Math.min(ax, bx) - 60, Math.min(ax, bx), Math.min(ay, by), -1, time, 0.8, DANGER[3], 2, 7);
  }
}
function tetherHit(ctx, z, x, y, u) {
  const ax = x + (z.ax - z.x);
  const bx = x + (z.bx - z.x);
  for (const px of [ax, bx]) hitPatch(ctx, px, y + (z.ay - z.y), 30, u, z.long ? SAFE : DANGER);
}

// Sun and moon: her two sides lit gold and lilac with their sign, and the sign over each player.
function sunMoonWarn(ctx, z, x, y, p, time) {
  const sunLeft = z.sunLeft;
  floorFill(ctx, -10, x, y, 80, sunLeft ? GOLD[2] : LILAC[2], 0.2 + 0.25 * p);
  floorFill(ctx, x, VW + 10, y, 80, sunLeft ? LILAC[2] : GOLD[2], 0.2 + 0.25 * p);
  badge(ctx, x - 140, y - 110, 14, sunLeft ? GOLD : LILAC, S(p, 0, 0.2), (c, r) => (sunLeft ? iconSun : iconMoon)(c, r));
  badge(ctx, x + 140, y - 110, 14, sunLeft ? LILAC : GOLD, S(p, 0, 0.2), (c, r) => (sunLeft ? iconMoon : iconSun)(c, r));
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 120);
  pen(ctx, 'rgba(255,255,255,0.7)', 2);
  ctx.stroke();
  ctx.restore();
  for (const [id, mark] of Object.entries(z.marks ?? {})) {
    const at = posOf(z, x, y, id);
    if (!at) continue;
    const [hx, hy] = overHead(...at);
    badge(ctx, hx, hy, 10, mark === 'sun' ? GOLD : LILAC, 1, (c, r) => (mark === 'sun' ? iconSun : iconMoon)(c, r));
  }
}
function sunMoonHit(ctx, z, x, y, u) {
  hitStretch(ctx, -10, x, y, u, z.sunLeft ? GOLD : LILAC);
  hitStretch(ctx, x, VW + 10, y, u, z.sunLeft ? LILAC : GOLD);
}

// Limit cut: a number over the player and a ring round them.
function numberWarn(ctx, z, x, y, p, time) {
  floorPatch(ctx, x, y, z.w / 2, p, DANGER, 0.22);
  const [hx, hy] = overHead(x, y);
  badge(ctx, hx, hy, 12, GOLD, 1, (c, r) => iconText(c, r, String(z.num ?? 1)));
  lastPulse(ctx, x, y, z.w / 2, p, time, DANGER);
}
const numberHit = (ctx, z, x, y, u) => hitPatch(ctx, x, y, z.w / 2, u, DANGER);

// Freeze and keep moving: a stop hand (or running feet) over everyone.
function freezeWarn(ctx, z, x, y, p, time) {
  for (const q of z.pos ?? []) {
    const [hx, hy] = overHead(x + (q[1] - z.x), y + (q[2] - z.y));
    badge(ctx, hx, hy, 11, DANGER, S(p, 0, 0.15), (c, r) => iconHand(c, r));
  }
  if (S(p, 0.7, 1) > 0.01) cue(ctx, 'freeze!', x, y - 170, 10, S(p, 0.7, 1), -0.04, INK, SKY[0]);
}
function runWarn(ctx, z, x, y, p, time) {
  for (const q of z.pos ?? []) {
    const [hx, hy] = overHead(x + (q[1] - z.x), y + (q[2] - z.y));
    badge(ctx, hx, hy, 11, SAFE, S(p, 0, 0.15), (c, r) => iconGo(c, r, time));
  }
  if (S(p, 0.7, 1) > 0.01) cue(ctx, 'keep moving!', x, y - 170, 10, S(p, 0.7, 1), -0.04, INK, SAFE[0]);
}
const noHit = () => {};

// Gaze: her glare gathering over her, opening.
function gazeWarn(ctx, z, x, y, p, time) {
  badge(ctx, x, y - 160, 16, DANGER, S(p, 0, 0.15), (c, r) => iconGlare(c, r, S(p, 0.2, 1), time));
  if (S(p, 0.7, 1) > 0.01) cue(ctx, 'look away!', x, y - 196, 9, S(p, 0.7, 1), -0.04, INK, DANGER[0]);
}
function gazeHit(ctx, z, x, y, u) {
  const f = 1 - S(u, 0, 0.8);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.save();
    ctx.globalAlpha *= f;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 20, y - 160 + Math.sin(a) * 20);
    ctx.lineTo(x + Math.cos(a) * (40 + u * 200), y - 160 + Math.sin(a) * (40 + u * 200));
    pen(ctx, DANGER[1], 2);
    ctx.stroke();
    ctx.restore();
  }
}

// Split: a line of light through her, a count each side.
function splitWarn(ctx, z, x, y, p, time) {
  ctx.save();
  const g = ctx.createLinearGradient(0, y - 200, 0, y);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(1, `rgba(255,255,255,${(0.5 + 0.3 * Math.sin(time * 6)).toFixed(2)})`);
  ctx.fillStyle = g;
  ctx.fillRect(x - 2, y - 200, 4, 200);
  ctx.restore();
  const pos = z.pos ?? [];
  const left = pos.filter((q) => q[1] < z.x).length;
  const right = pos.length - left;
  const even = Math.abs(left - right) <= 1;
  badge(ctx, x - 60, y - 120, 12, even ? SAFE : DANGER, S(p, 0, 0.2), (c, r) => iconText(c, r, String(left)));
  badge(ctx, x + 60, y - 120, 12, even ? SAFE : DANGER, S(p, 0, 0.2), (c, r) => iconText(c, r, String(right)));
}
function splitHit(ctx, z, x, y, u) {
  const even = Math.abs((z.left ?? 0) - (z.right ?? 0)) <= 1;
  hitPatch(ctx, x, y, even ? 30 : 200, u, even ? SAFE : DANGER);
}

// Bleed: rose petals drifting down over the room; a soft rose flash as it lands, petals scattering.
function bleedWarn(ctx, z, x, y, p, time) {
  for (let i = 0; i < 10; i++) {
    const v = loop(time * 0.4 + hash(i * 2.3));
    const dx = hash(i * 5.1) * VW;
    petal(ctx, dx + Math.sin(time * 1.5 + i) * 10, 20 + v * 260, 4.5, time * 1.2 + i, sinp(v) * 0.8 * S(p, 0, 0.3), ROSE);
  }
  floorPatch(ctx, x, y, 60, p, DANGER, 0.2);
}
function bleedHit(ctx, z, x, y, u) {
  const f = band(u, 0, 0.05, 0.1, 0.5);
  if (f > 0.01) {
    ctx.save();
    const g = ctx.createRadialGradient(VW / 2, VH / 2, 60, VW / 2, VH / 2, VW * 0.7);
    g.addColorStop(0, rgbaH(ROSE[0], 0));
    g.addColorStop(1, rgbaH(ROSE[1], 0.35 * f));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, VH);
    ctx.restore();
  }
  for (let i = 0; i < 14; i++) {
    const v = W(u, hash(i * 1.9) * 0.15, 0.95);
    if (v <= 0 || v >= 1) continue;
    const an = hash(i * 3.7) * TAU;
    petal(ctx, x + Math.cos(an) * (20 + ease(v) * 160), y - 60 + Math.sin(an) * (10 + ease(v) * 70) + v * v * 40, 5, an + v * 5, 1 - v, ROSE);
  }
}

// Fixate: a dashed line from the add to the player it's after, an arrow over it pointing at them.
function fixateWarn(ctx, z, x, y, p, time) {
  const tx = x + ((z.tx ?? z.x) - z.x);
  const ty = y + ((z.ty ?? z.y) - z.y);
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.lineDashOffset = -time * 40;
  ctx.beginPath();
  ctx.moveTo(x, y - 30);
  ctx.lineTo(tx, ty - 30);
  pen(ctx, DANGER[2], 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  badge(ctx, x, y - 70, 10, DANGER, 1, (c, r) => iconAim(c, r, Math.atan2(ty - y, tx - x)));
}

// Caster add: a cast bar over the add, filling.
function casterWarn(ctx, z, x, y, p, time) {
  const bw = 70;
  const k = z.castP ?? 0;
  ctx.save();
  ctx.fillStyle = 'rgba(40,30,50,0.7)';
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, y - 92, bw, 10, 5);
  ctx.fill();
  ctx.fillStyle = k > 0.75 ? DANGER[2] : GOLD[2];
  ctx.beginPath();
  ctx.roundRect(x - bw / 2 + 1.5, y - 90.5, (bw - 3) * k, 7, 3.5);
  ctx.fill();
  ctx.font = '600 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(40,30,50,0.8)';
  ctx.strokeText(z.castName ?? '', x, y - 98);
  ctx.fillStyle = '#fff';
  ctx.fillText(z.castName ?? '', x, y - 98);
  ctx.restore();
  if (k > 0.75) glow(ctx, x, y - 40, 40, DANGER[1], 0.3 * Math.sin(time * 10) + 0.3);
}

// Orbs: a glowing orb drifting to her, a trail behind it; caught, a sparkle; reached, swallowed.
function orbWarn(ctx, z, x, y, p, time) {
  const o = z.orb;
  if (o && z.t < o.delay) {
    floorPatch(ctx, x, y + 26, 14, z.t / o.delay, GOLD, 0.2);
    return;
  }
  const dir = Math.sign(((o?.boss?.x ?? z.x) - z.x)) || 1;
  for (let i = 1; i < 5; i++) sparkle(ctx, x - dir * i * 9, y + Math.sin(time * 6 + i) * 3, 3, 0.6 - i * 0.12, GOLD[0]);
  glow(ctx, x, y, 26, GOLD[1], 0.6);
  ctx.beginPath();
  ctx.arc(x, y + Math.sin(time * 4) * 3, 9, 0, TAU);
  const g = ctx.createRadialGradient(x - 3, y - 3, 0, x, y, 10);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, GOLD[2]);
  ctx.fillStyle = g;
  ctx.fill();
  pen(ctx, GOLD[3], 1.2);
  ctx.stroke();
}
function orbHit(ctx, z, x, y, u) {
  if (z.caught) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    sparkle(ctx, x + Math.cos(a) * ease(u) * 30, y + Math.sin(a) * ease(u) * 20, 4, 1 - u, GOLD[0]);
  }
  else if (z.reached) glow(ctx, x, y, 30 * (1 - u), SAFE[1], 0.6 * (1 - u));
}

// Shield: a bubble round her and a bar over her for what's left of it; broken, shards.
function shieldWarn(ctx, z, x, y, p, time) {
  const h = z.bossH ?? 120;
  const left = z.left ?? 1;
  ctx.save();
  ctx.globalAlpha *= 0.35 + 0.25 * left;
  ctx.beginPath();
  ctx.ellipse(x, y - h / 2, h * 0.5, h * 0.62, 0, 0, TAU);
  const g = ctx.createRadialGradient(x - h * 0.15, y - h * 0.7, 0, x, y - h / 2, h * 0.7);
  g.addColorStop(0, 'rgba(255,255,255,0.5)');
  g.addColorStop(1, rgbaH(SKY[1], 0.35));
  ctx.fillStyle = g;
  ctx.fill();
  pen(ctx, SKY[2], 2);
  ctx.stroke();
  ctx.restore();
  const bw = 90;
  ctx.save();
  ctx.fillStyle = 'rgba(40,30,50,0.7)';
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, y - h - 30, bw, 9, 4.5);
  ctx.fill();
  ctx.fillStyle = SKY[2];
  ctx.beginPath();
  ctx.roundRect(x - bw / 2 + 1.5, y - h - 28.5, (bw - 3) * left, 6, 3);
  ctx.fill();
  ctx.restore();
  // its timer: a ring round the bar's end
  floorPatch(ctx, x, y, h * 0.5, 1 - p, SKY, 0.1);
}
function shieldHit(ctx, z, x, y, u) {
  const h = z.bossH ?? 120;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const d = h * 0.5 + ease(u) * 60;
    ctx.save();
    ctx.globalAlpha *= 1 - u;
    ctx.translate(x + Math.cos(a) * d, y - h / 2 + Math.sin(a) * d * 0.8);
    ctx.rotate(a + u * 4);
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 4);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fillStyle = SKY[0];
    ctx.fill();
    ctx.restore();
  }
}

// Break bar: a ring of power gathering round her, and the bar to fill to break it.
function breakWarn(ctx, z, x, y, p, time) {
  const h = z.bossH ?? 120;
  for (let k = 0; k < 3; k++) {
    const v = 1 - loop(time * 0.8 + k / 3);
    ctx.save();
    ctx.globalAlpha *= sinp(v) * 0.5;
    ctx.beginPath();
    ctx.ellipse(x, y - h / 2, 30 + v * 120, (30 + v * 120) * 0.6, 0, 0, TAU);
    pen(ctx, DANGER[2], 2);
    ctx.stroke();
    ctx.restore();
  }
  const bw = 110;
  const k = clamp(z.filled ?? 0, 0, 1);
  ctx.save();
  ctx.fillStyle = 'rgba(74,58,72,0.72)';
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, y - h - 44, bw, 11, 5.5);
  ctx.fill();
  ctx.fillStyle = k >= 1 ? SAFE[2] : '#7ad0ff';
  ctx.beginPath();
  ctx.roundRect(x - bw / 2 + 1.5, y - h - 42.5, (bw - 3) * k, 8, 4);
  ctx.fill();
  ctx.font = '700 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3;
  ctx.strokeStyle = rgbaH(INK, 0.85);
  ctx.strokeText('BREAK!', x, y - h - 50);
  ctx.fillStyle = '#fff';
  ctx.fillText('BREAK!', x, y - h - 50);
  ctx.restore();
  lastPulse(ctx, x, y, 80, p, time, DANGER);
}
function breakHit(ctx, z, x, y, u) {
  const f = band(u, 0, 0.05, 0.12, 0.5);
  if (f > 0.01) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y - 60, 10, x, y - 60, 600);
    g.addColorStop(0, rgbaH(DANGER[1], 0.36 * f));
    g.addColorStop(0.4, rgbaH(DANGER[1], 0.22 * f));
    g.addColorStop(1, rgbaH(DANGER[2], 0.12 * f));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, VH);
    ctx.restore();
  }
  hitPatch(ctx, x, y, 200, u, DANGER);
}

export const MX_FX = {
  mxCheck: { warn: checkWarn, hit: checkHit },
  mxRain: { warn: rainWarn, hit: rainHit },
  mxExa: { warn: exaWarn, hit: exaHit },
  mxSweep: { warn: sweepWarn, hit: sweepHit },
  mxSweepHi: { warn: sweepWarn, hit: sweepHit },
  mxWave: { warn: waveWarn, hit: waveHit },
  mxBait: { warn: baitWarn, hit: baitHit },
  mxChase: { warn: chaseWarn, hit: chaseHit },
  mxChaseMark: { warn: chaseMarkWarn, hit: noHit },
  mxPuddle: { warn: puddleWarn, hit: puddleHit },
  mxCover: { warn: coverWarn, hit: coverHit },
  mxLow: { warn: lowWarn, hit: lowHit },
  mxHigh: { warn: highWarn, hit: highHit },
  mxEcho: { warn: echoWarn, hit: noHit },
  mxSigns: { warn: signsWarn, hit: noHit },
  mxHalf: { warn: halfWarn, hit: halfHit },
  mxOut: { warn: outWarn, hit: outHit },
  mxIn: { warn: inWarn, hit: inHit },
  mxKnock: { warn: knockWarn, hit: knockHit },
  mxPull: { warn: pullWarn, hit: pullHit },
  mxGale: { warn: galeWarn, hit: galeHit },
  mxHedge: { warn: hedgeWarn, hit: hedgeHit },
  mxWell: { warn: wellWarn, hit: wellHit },
  mxCrumble: { warn: crumbleWarn, hit: crumbleHit },
  mxFlood: { warn: floodWarn, hit: floodHit },
  mxTower: { warn: towerWarn, hit: towerHit },
  mxPair: { warn: pairWarn, hit: pairHit },
  mxLine: { warn: lineWarn, hit: lineHit },
  mxProx: { warn: proxWarn, hit: proxHit },
  mxBomb: { warn: bombWarn, hit: bombHit },
  mxPotato: { warn: potatoWarn, hit: potatoHit },
  mxTether: { warn: tetherWarn, hit: tetherHit },
  mxSunMoon: { warn: sunMoonWarn, hit: sunMoonHit },
  mxNumber: { warn: numberWarn, hit: numberHit },
  mxFreeze: { warn: freezeWarn, hit: noHit },
  mxRun: { warn: runWarn, hit: noHit },
  mxGaze: { warn: gazeWarn, hit: gazeHit },
  mxSplit: { warn: splitWarn, hit: splitHit },
  mxBleed: { warn: bleedWarn, hit: bleedHit },
  mxFixate: { warn: fixateWarn, hit: noHit },
  mxCaster: { warn: casterWarn, hit: noHit },
  mxOrb: { warn: orbWarn, hit: orbHit },
  mxShield: { warn: shieldWarn, hit: shieldHit },
  mxBreak: { warn: breakWarn, hit: breakHit },
};
// How long each landing plays (s), where the pattern doesn't set its own (world/bossfight.js LOOK_HOLD has these).
export const MX_HOLD = { mxCheck: 0.8, mxRain: 0.8, mxExa: 0.8, mxBait: 0.9, mxChase: 0.7, mxChaseMark: 0.1, mxCover: 1, mxLow: 0.7, mxHigh: 0.7, mxEcho: 0.1, mxSigns: 0.1, mxHalf: 0.8, mxOut: 0.8, mxIn: 0.8, mxKnock: 0.8, mxPull: 0.9, mxTower: 1.2, mxPair: 0.8, mxLine: 0.8, mxProx: 1.1, mxBomb: 1, mxPotato: 1, mxTether: 0.8, mxSunMoon: 0.8, mxNumber: 0.8, mxFreeze: 0.1, mxRun: 0.1, mxGaze: 0.9, mxSplit: 0.9, mxBleed: 1, mxFixate: 0.1, mxCaster: 0.1, mxOrb: 0.5, mxShield: 0.8, mxBreak: 1.2 };
export const MX_OWN_WARN = Object.keys(MX_FX);
