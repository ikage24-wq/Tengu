// Healing, drawn live (2026-11-30, the player: "need a waay better heal effect, this is so outdated": it was a
// painted strip, a mint crystal column with plus signs). A heal blooms now: a flower of light opens on the floor
// at the healed one's feet, its ring spreading; two ribbons of light spiral up round them, bright on the near
// side and dimmer where they pass behind, each with a twinkle at its tip; a warm glow gathers at their heart;
// twinkles drift up off them (sparkles, never specks); and as it ends a little star pops over their head. Mint
// and white with a touch of gold, soft and round, eased with a little bounce.
//   heal       a heal on someone (a spell, a potion's worth from a friend, a party member's mend)
//   healbloom  a heal over an area: the same, its floor ring spread out to the area's reach (f.r)
//   healglow   HP coming back to the hero: a small one, the bloom and a few twinkles
// Drawn from progress `p` (0-1) at (x, y), the healed one's feet. Returns false for kinds it doesn't draw.
import { glow, sparkle, hash, TAU } from './marigold/fx.js';
import { fxWin as W, fxStage as S, fxEase as ease, fxSpringy as springy, rgbaH } from './chanterelle/looks.js';
import { drawRandom } from './drawrand.js';

const MINT = ['#f2fff8', '#c8f6de', '#86e2b6', '#46b486'];
const GOLDH = ['#fffbe8', '#ffe6a0'];
const sinp = (v) => Math.sin(Math.PI * Math.max(0, Math.min(1, v)));
// (a body's height above its feet, for where its heart and head are)
const BODY = 46;

// The flower of light opening on the floor: six rounded petals unfolding outward, lying flat, a soft glow in
// its heart, and a ring spreading out past it.
function floorBloom(ctx, x, y, p, k, ringR, seed) {
  const open = springy(W(p, 0, 0.34));
  const fade = 1 - S(p, 0.42, 0.82);
  if (fade <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.34);
  glow(ctx, 0, 0, 30 * k, MINT[2], 0.42 * fade);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + seed * TAU + p * 0.6;
    const len = (6 + 9 * open) * k;
    ctx.save();
    ctx.rotate(a);
    ctx.globalAlpha *= fade * (0.75 + 0.25 * Math.sin(i * 2.1 + seed * 9));
    ctx.beginPath();
    ctx.moveTo(2 * k, 0);
    ctx.bezierCurveTo(5 * k, -5.2 * k * open, len, -4.4 * k * open, len + 2 * k, 0);
    ctx.bezierCurveTo(len, 4.4 * k * open, 5 * k, 5.2 * k * open, 2 * k, 0);
    const g = ctx.createLinearGradient(0, 0, len + 2 * k, 0);
    g.addColorStop(0, rgbaH(MINT[0], 0.95));
    g.addColorStop(1, rgbaH(MINT[2], 0.6));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha *= fade;
  ctx.fillStyle = rgbaH(GOLDH[0], 0.9);
  ctx.beginPath();
  ctx.arc(0, 0, 3.2 * k * open, 0, TAU);
  ctx.fill();
  ctx.restore();
  // the ring spreading out from it
  const v = W(p, 0.04, 0.6);
  if (v > 0 && v < 1) {
    ctx.save();
    ctx.globalAlpha *= 1 - v;
    ctx.beginPath();
    ctx.ellipse(x, y, 8 * k + ease(v) * ringR, (8 * k + ease(v) * ringR) * 0.3, 0, 0, TAU);
    ctx.strokeStyle = rgbaH(MINT[2], 0.85);
    ctx.lineWidth = 2.4 * k * (1 - v) + 0.6;
    ctx.stroke();
    ctx.strokeStyle = rgbaH(MINT[0], 0.9);
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  }
}

// Two ribbons of light spiralling up round them, rising from their feet to over their head, tapering to the tail;
// `front` draws the stretches passing in front of them, else those behind (dimmer).
function ribbons(ctx, x, y, p, k, seed, front) {
  const H = (BODY + 16) * k;
  const head = ease(W(p, 0.04, 0.62)) * H;
  const tail = Math.max(0, head - 0.62 * H) + S(p, 0.55, 0.95) * H * 0.9;
  if (head - tail < 2) return;
  const n = 22;
  for (const ph of [0, Math.PI]) {
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const h = tail + (head - tail) * s;
      const an = seed * TAU + ph + (h / H) * TAU * 1.15 + p * 2;
      const R = (15 - 5 * (h / H)) * k;
      const px = x + Math.cos(an) * R;
      const py = y - h + Math.sin(an) * R * 0.22;
      const depth = Math.sin(an);
      if (prev && (depth >= 0) === front) {
        const w = (0.6 + 2.6 * s) * k;
        const a = (front ? 0.95 : 0.45) * (0.25 + 0.75 * s) * (1 - S(p, 0.7, 1));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prev[0], prev[1]);
        ctx.lineTo(px, py);
        ctx.strokeStyle = rgbaH(MINT[2], a * 0.5);
        ctx.lineWidth = w + 2.4 * k;
        ctx.stroke();
        ctx.strokeStyle = rgbaH(s > 0.7 ? MINT[0] : MINT[1], a);
        ctx.lineWidth = w;
        ctx.stroke();
      }
      prev = [px, py];
    }
    // a twinkle at its tip, in front
    if (front && prev) sparkle(ctx, prev[0], prev[1], 4.6 * k, 1 - S(p, 0.62, 0.9), MINT[0]);
  }
}

// Twinkles drifting up off them, each its own way, swaying.
function twinkles(ctx, x, y, p, k, seed, n) {
  for (let i = 0; i < n; i++) {
    const d = 0.12 + hash(seed * 31 + i) * 0.36;
    const v = W(p, d, d + 0.5);
    if (v <= 0 || v >= 1) continue;
    const sx = x + (hash(seed * 7 + i * 3.1) - 0.5) * 34 * k + Math.sin(v * 5 + i) * 4 * k;
    const sy = y - (8 + hash(seed * 5 + i * 1.7) * 30) * k - ease(v) * 34 * k;
    sparkle(ctx, sx, sy, (2.6 + hash(i * 2.3 + seed) * 2.2) * k, sinp(v), i % 4 === 0 ? GOLDH[1] : MINT[0]);
  }
}

// The little star popping over their head as it ends, a ring round it.
function crown(ctx, x, y, p, k) {
  const v = W(p, 0.5, 1);
  if (v <= 0 || v >= 1) return;
  const hy = y - (BODY + 14) * k;
  const pop = springy(v / 0.4);
  const fade = 1 - S(v, 0.55, 1);
  glow(ctx, x, hy, 14 * k, GOLDH[1], 0.5 * fade);
  sparkle(ctx, x, hy, 8 * k * pop, fade, GOLDH[0]);
  ctx.save();
  ctx.globalAlpha *= fade * (1 - v);
  ctx.beginPath();
  ctx.arc(x, hy, (4 + ease(v) * 12) * k, 0, TAU);
  ctx.strokeStyle = rgbaH(MINT[0], 0.8);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function heal(ctx, f, x, y, p, { k = 1, ring = 26, full = true } = {}) {
  const seed = (f.seed ??= drawRandom());
  if (full) ribbons(ctx, x, y, p, k, seed, false);
  floorBloom(ctx, x, y, p, k, ring * k, seed);
  // the warm glow gathering at their heart (low on the chest and soft, never fogging their face)
  glow(ctx, x, y - BODY * 0.36 * k, 18 * k, MINT[1], 0.24 * sinp(W(p, 0.08, 0.86)));
  if (full) ribbons(ctx, x, y, p, k, seed, true);
  twinkles(ctx, x, y, p, k, seed, full ? 8 : 4);
  if (full) crown(ctx, x, y, p, k);
}

export function drawHealFx(ctx, f, x, y, p) {
  switch (f.kind) {
    case 'heal':
      heal(ctx, f, x, y, p);
      return true;
    case 'healbloom':
      heal(ctx, f, x, y, p, { ring: f.r ? Math.min(140, f.r) : 90 });
      return true;
    case 'healglow':
      heal(ctx, f, x, y, p, { k: 0.7, ring: 16, full: false });
      return true;
    default:
      return false;
  }
}
