// Lady Fubuki's sceptre (2026-12-10), "Frozen Summer", the player's pick of four (A Sun Orb, B Sunburst, D Snow Globe
// retired): a tall staff of clear faceted ice in gold fittings, the summer room's little sun shut inside an ice teardrop
// at its top and glowing through it. The summer she keeps to herself, frozen in her hand.
// She holds it in her far hand, its foot on the ground beside her; it slides in her hand as her arm moves, lifts off
// the ground as she struts, and when she lets go of it (to look at her nails) it stays standing on its own, hovering a
// touch and swaying, until she takes it back. Soft round shapes only; its outline the same soft ink as hers.
import { heldMark } from '../bossart/held.js';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const rgba = (hex, al) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${al})`;
};
const GOLD = { lt: '#fff3c4', base: '#ffd76a', sh: '#e8a838', deep: '#a8661c' };
const ICE = { lt: '#f4fbff', base: '#cfe8ff', sh: '#8fbcf0', deep: '#5a7fd0' };
const SUN = { core: '#fffbe8', mid: '#ffe27a', rim: '#ffb43c', glow: '#ffcf6a' };
// (its size, in her hand's radius: its whole length; where her hand holds it at rest, up from its foot)
const LEN = 36;
const GRIP = 20.5;

function glow(ctx, x, y, r, col, al) {
  if (al <= 0.01 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, al));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// a rod from y0 down to y1 (y grows down), w wide, round at its foot
function rodPath(ctx, y0, y1, w) {
  ctx.moveTo(-w / 2, y0);
  ctx.lineTo(w / 2, y0);
  ctx.lineTo(w / 2, y1);
  ctx.arc(0, y1, w / 2, 0, Math.PI);
  ctx.closePath();
}
function ring(ctx, y, w, h) {
  ctx.beginPath();
  ctx.ellipse(0, y, w / 2, h / 2, 0, 0, TAU);
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, GOLD.sh);
  g.addColorStop(0.4, GOLD.lt);
  g.addColorStop(1, GOLD.deep);
  ctx.fillStyle = g;
  ctx.fill();
}
// the little sun: a warm core, its rim, a soft breathing glow
function sun(ctx, x, y, r, pulse) {
  glow(ctx, x, y, r * (2.6 + 0.3 * pulse), SUN.glow, 0.55);
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, SUN.core);
  g.addColorStop(0.55, SUN.mid);
  g.addColorStop(1, SUN.rim);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - r * 0.3, y - r * 0.38, r * 0.28, r * 0.16, -0.5, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();
}

// The staff from its foot at (0, 0) straight up (y up is negative), in units of her hand's radius u.
function staff(ctx, mode, u, k) {
  const w = 0.6 * u;
  const ty = -(LEN - 0.6) * u;
  const drop = () => {
    ctx.moveTo(0, ty - 2.5 * u);
    ctx.bezierCurveTo(1.0 * u, ty - 1.2 * u, 1.9 * u, ty, 1.6 * u, ty + 1.3 * u);
    ctx.bezierCurveTo(1.3 * u, ty + 2.3 * u, -1.3 * u, ty + 2.3 * u, -1.6 * u, ty + 1.3 * u);
    ctx.bezierCurveTo(-1.9 * u, ty, -1.0 * u, ty - 1.2 * u, 0, ty - 2.5 * u);
    ctx.closePath();
  };
  const foot = -0.3 * u;
  if (mode === 'line') {
    rodPath(ctx, ty + 2 * u, foot, w);
    drop();
    return;
  }
  ctx.beginPath();
  rodPath(ctx, ty + 2 * u, foot, w);
  const sg = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  sg.addColorStop(0, ICE.sh);
  sg.addColorStop(0.35, ICE.lt);
  sg.addColorStop(0.6, ICE.base);
  sg.addColorStop(1, ICE.deep);
  ctx.fillStyle = sg;
  ctx.fill();
  // (its facets: long light and shade strips down the clear ice)
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillRect(-w * 0.18, ty, w * 0.14, -ty);
  ctx.fillStyle = rgba(ICE.deep, 0.25);
  ctx.fillRect(w * 0.22, ty, w * 0.12, -ty);
  ctx.restore();
  // (its gold fittings: under the teardrop, either side of where her hand holds it, its foot)
  for (const y of [ty + 2.3 * u, -(GRIP + 1.3) * u, -(GRIP - 1.3) * u]) ring(ctx, y, w * 1.7, 0.4 * u);
  ring(ctx, -0.5 * u, w * 1.9, 0.42 * u);
  // (the ice teardrop, the sun glowing through it)
  ctx.beginPath();
  drop();
  const ig = ctx.createLinearGradient(-1.6 * u, ty - 2.5 * u, 1.6 * u, ty + 2 * u);
  ig.addColorStop(0, ICE.lt);
  ig.addColorStop(0.6, ICE.base);
  ig.addColorStop(1, ICE.sh);
  ctx.fillStyle = ig;
  ctx.fill();
  sun(ctx, 0, ty + 0.5 * u + k.bob * 0.1 * u, 0.95 * u, k.pulse);
  ctx.beginPath();
  drop();
  const g = ctx.createLinearGradient(-1.6 * u, ty - 2.5 * u, 1.6 * u, ty + 2 * u);
  g.addColorStop(0, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.5, rgba(ICE.base, 0.28));
  g.addColorStop(1, rgba(ICE.sh, 0.5));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-0.7 * u, ty - 0.4 * u, 0.25 * u, 0.9 * u, 0.35, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fill();
  // (a gold cradle under it)
  ctx.beginPath();
  ctx.moveTo(-1.5 * u, ty + 1.5 * u);
  ctx.quadraticCurveTo(0, ty + 2.6 * u, 1.5 * u, ty + 1.5 * u);
  ctx.quadraticCurveTo(0, ty + 2.1 * u, -1.5 * u, ty + 1.5 * u);
  const cg = ctx.createLinearGradient(-1.5 * u, ty + 1.5 * u, 1.5 * u, ty + 2.6 * u);
  cg.addColorStop(0, GOLD.lt);
  cg.addColorStop(0.5, GOLD.base);
  cg.addColorStop(1, GOLD.sh);
  ctx.fillStyle = cg;
  ctx.fill();
}

// Her staff, drawn in the layer of the hand that holds it, just before the hand, so her fingers close over it.
// `a.fbStaff` (her pose sets it each frame): { free: 0..1 let go of, standing on its own; carry: 0..1 held off the
// ground at its resting length (her strut, the "hmph" thump) }.
export function drawSceptre(ctx, a, mode, { ink, lw }, side = 'F') {
  // (in the hand that holds it: her far hand or her near one, by turns, as she faces each way)
  if ((a.fbHold ?? 'F') !== side) return;
  const hs = a.blShapes?.[`hand${side}`];
  if (!hs) return;
  const S = ((a.mo ??= {}).fbSc ??= { ph: 0 });
  const st = a.fbStaff ?? { free: 0, carry: 0 };
  const u = hs.r;
  const [cx, cy] = hs.c;
  const M = hs.M;
  const px = cx;
  const py = cy + hs.r * 0.35;
  const gx = M[0] * px + M[2] * py + M[4];
  const gy = M[1] * px + M[3] * py + M[5];
  // (worked out once a frame, in the outline pass, and kept for the fill pass so both draw it in the same place)
  if (mode === 'line' || S.at == null) {
    const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
    S.ph = (S.ph + dt) % 600;
    // held: leaning a touch with her hand (never as much), its top tipped out clear of her hair; its foot on the
    // ground (the rig's y 0), or carried at its resting length and kept off the ground as she struts
    // (and tipped further by her moves, `tilt` (radians, toward where she faces), held off the ground)
    const lean = clamp(Math.atan2(M[1], M[0]) * 0.15, -0.2, 0.2) + (side === 'F' ? -0.15 : 0.15) + (st.tilt ?? 0) * (side === 'F' ? 1 : -1) * clamp(st.carry, 0, 1);
    const ground = -gy / Math.cos(lean);
    if (st.carry < 0.02 && st.free < 0.02 && (a.walkW ?? 0) < 0.05) S.rest = ground;
    const rest = S.rest ?? ground;
    const len = Math.min(mix(ground, rest, clamp(st.carry, 0, 1)), ground - 0.6 * u * (a.walkW ?? 0));
    const hx = gx - Math.sin(lean) * len;
    const hy = gy + Math.cos(lean) * len;
    // let go of: it stays where its foot was, hovering a touch
    const f = clamp(st.free, 0, 1);
    if (f < 0.01) {
      S.fx = hx;
      S.flean = lean;
    }
    // (it keeps the lean it had, its top clear of her hair, swaying a touch)
    const fl = (S.flean ?? lean) + 0.025 * Math.sin(S.ph * 1.7) * f;
    const hover = -0.5 * u * f * (1 + 0.25 * Math.sin(S.ph * 2.3));
    // turning: her far hand (which holds it) swaps sides as her drawing does at the middle of the turn, so right then
    // it's kept exactly where it is on screen, and glides over on a soft spring to her hand on the other side,
    // passing behind her (snapped straight over, it jumped across her in one frame)
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    if (S.sx !== undefined && S.sx !== sx) {
      if (S.fx != null) S.fx = -S.fx;
      if (S.flean != null) S.flean = -S.flean;
    }
    const x = mix(hx, S.fx ?? hx, f);
    const ln = mix(lean, fl, f);
    if (S.sx !== undefined && S.sx !== sx && S.last) {
      S.off = -S.last.x - x;
      S.loff = -S.last.lean - ln;
      S.offV = 0;
      S.loffV = 0;
    }
    S.sx = sx;
    const K = 120;
    const C = 2 * Math.sqrt(K);
    S.offV = (S.offV ?? 0) + (-K * (S.off ?? 0) - C * (S.offV ?? 0)) * dt;
    S.off = (S.off ?? 0) + S.offV * dt;
    S.loffV = (S.loffV ?? 0) + (-K * (S.loff ?? 0) - C * (S.loffV ?? 0)) * dt;
    S.loff = (S.loff ?? 0) + S.loffV * dt;
    S.at = { x: x + S.off, y: mix(hy, hover, f), lean: ln + S.loff };
    S.last = { x: S.at.x, lean: S.at.lean };
  }
  const k = { pulse: Math.sin(S.ph * 2.2), bob: Math.sin(S.ph * 1.6) };
  ctx.save();
  ctx.translate(S.at.x, S.at.y);
  ctx.rotate(S.at.lean);
  // (drawn the same way round whichever way she faces, like her head: its light and facets never swap sides as her
  // drawing does at the middle of a turn)
  // (where her hand grips it and where its sun is, for the held-props check (tests/held-props.test.js): a staff, its
  // top above her hand; not while it stands on its own)
  heldMark(ctx, a, 'sceptre', 'up', [0, -GRIP * u], [0, -(LEN - 1) * u], 1 - clamp(st.free, 0, 1));
  if ((a.turnSx ?? (a.flip ? -1 : 1)) < 0) ctx.scale(-1, 1);
  if (mode === 'line') {
    ctx.beginPath();
    staff(ctx, 'line', u, k);
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  } else staff(ctx, 'fill', u, k);
  ctx.restore();
}
