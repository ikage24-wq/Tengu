// Healing Wave's effects (world/hwave.js; its clock data/hwave.js), made from scratch 2026-12-13 on
// the heat field (render/field-fx.js). Minty, round and slow, so it never reads as an attack:
//   mghwgather  as she lifts the staff: beads of light rise off the floor round her and wind in to
//               its crystal, where one big dewdrop swells; on the tap it slides down to the floor;
//   mghwburst   the wave on the floor (behind everyone): the far half of two ripples rolling out to
//               its reach over a glow, and a low swell of water travelling with the front one;
//   mghwfront   the near half of the ripples (in front of everyone), and bubbles that lift off the
//               floor as the wave passes under them, wobbling up and thinning away;
//   mghwheal    on everyone healed: a halo that rises from their feet to over their head and opens,
//               and three bubbles going up round them.
import { HWAVE } from '../data/hwave.js';
import { TAU, lerp, seg, smooth, outCubic, outBack, rnd, HEAL, field, pool, ring, bead } from './field-fx.js';

const TIP = [11, 72]; // the staff's crystal as she holds it up: ahead of her, over her feet (px)

function gather(ctx, f, x, y, u) {
  // (it follows her)
  const dir = f.dir < 0 ? -1 : 1;
  const seed = f.seed ?? 0.5;
  const tx = x + dir * TIP[0];
  const ty = y - TIP[1];
  const fade = 1 - smooth(seg(u, HWAVE.tap + 0.1, HWAVE.tap + 0.35));
  ctx.save();
  const blobs = [];
  // (six beads off the floor, each winding in on its own turn, arriving one after another)
  for (let i = 0; i < 6; i++) {
    const k = seg(u, 0.02 * i, HWAVE.lift - 0.04 + 0.02 * i);
    if (k <= 0 || k >= 1) continue;
    const a = (i / 6) * TAU + seed * 6 + k * 2.6;
    const out = (34 + 14 * rnd(seed, i)) * (1 - k) ** 1.4;
    const bx = lerp(x, tx, k * k) + Math.cos(a) * out;
    const by = lerp(y - 2, ty, smooth(k)) + Math.sin(a) * out * 0.3;
    blobs.push([bx, by, 4.6 - 1.4 * k, 0.62 * smooth(k * 4)]);
  }
  // (the dewdrop at the crystal: swelling as they arrive, then down the staff to the floor)
  const swell = outBack(seg(u, 0.08, HWAVE.lift), 1.6);
  const fall = smooth(seg(u, HWAVE.lift + 0.02, HWAVE.tap));
  const dy = lerp(ty, y - 4, fall * fall);
  const size = 7.5 * swell * (1 - 0.5 * fall) * fade;
  if (size > 0.5 && u < HWAVE.tap + 0.04) {
    blobs.push([tx, dy, size, 0.72, size * (1 + 0.35 * fall)]);
    if (fall > 0) blobs.push([tx, dy - size * 1.2, size * 0.5, 0.4 * (1 - fall)]);
  }
  field(ctx, blobs, HEAL);
  if (swell > 0.3 && fall < 0.2) ring(ctx, tx, ty, 11 * swell, 4 * swell, 1.1, 0.7 * (1 - fall * 5), HEAL, Math.sin(u * 3) * 0.4);
  ctx.restore();
}

// The two ripples: how far each has rolled, and how much of it is left.
const ripples = (f, u) => [0, 0.14].map((late, i) => {
  const v = u - late;
  return { k: outCubic(v / (0.55 + 0.1 * i)), a: v <= 0 ? 0 : (1 - smooth(seg(v, 0.3, 0.72))) * (1 - 0.35 * i), i };
});

function wave(ctx, f, x, y, u, front) {
  const R = f.R ?? 150;
  const seed = f.seed ?? 0.5;
  ctx.save();
  if (!front) pool(ctx, x, y, R * (0.4 + 0.6 * outCubic(u / 0.5)), 0.55 * (1 - smooth(seg(u, 0.25, 0.85))), HEAL);
  for (const { k, a, i } of ripples(f, u)) {
    if (a <= 0.01) continue;
    const rx = 8 + (R - 8) * k;
    // (the far half behind, the near half in front)
    ring(ctx, x, y + 1, rx, rx * 0.1 + 1, 2.2 - 0.6 * i, a, HEAL, 0, front ? 0 : Math.PI, front ? Math.PI : TAU);
  }
  const blobs = [];
  if (!front) {
    // (the swell travelling out with the first ripple, both ways, sinking as it goes)
    const { k } = ripples(f, u)[0];
    const tall = (1 - smooth(seg(u, 0.12, 0.6))) * smooth(u / 0.06);
    if (tall > 0.02) {
      for (const sd of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          const s = j / 4;
          blobs.push([x + sd * (8 + (R - 8) * k) * (1 - 0.16 * s), y - 2 - 3.5 * tall * (1 - s), (11 - 4 * s) * (0.5 + 0.5 * tall), 0.3 * tall * (1 - 0.5 * s), (5 - 2 * s) * (0.5 + 0.5 * tall)]);
        }
      }
    }
    // (where the staff touched down)
    const dot = 1 - smooth(seg(u, 0, 0.3));
    if (dot > 0.02) blobs.push([x + (f.dir < 0 ? -1 : 1) * TIP[0], y - 3, 12 * dot + 2, 0.6 * dot, 6 * dot + 1]);
    field(ctx, blobs, HEAL);
  } else {
    // (bubbles lifting off the floor as the wave passes under them)
    for (let i = 0; i < 9; i++) {
      const bx = (rnd(seed, i) * 2 - 1) * R * 0.92;
      const start = 0.04 + 0.42 * (Math.abs(bx) / R);
      const v = (u - start) / (0.42 + 0.2 * rnd(seed, i + 30));
      if (v <= 0 || v >= 1) continue;
      const r = (2.6 + 2.6 * rnd(seed, i + 10)) * smooth(v * 5);
      const px = x + bx + Math.sin(v * 5 + i * 2) * 3.4;
      const py = y - 4 - (26 + 30 * rnd(seed, i + 20)) * outCubic(v);
      const a = 1 - smooth(seg(v, 0.55, 1));
      ring(ctx, px, py, r, r, 0.9, 0.9 * a, HEAL);
      bead(ctx, px - r * 0.35, py - r * 0.35, r * 0.28, a, HEAL);
    }
  }
  ctx.restore();
}

function healed(ctx, f, x, y, u) {
  const h = f.h ?? 40;
  const seed = f.seed ?? 0.5;
  const up = outCubic(u / 0.5);
  const fade = smooth(u / 0.08) * (1 - smooth(seg(u, 0.5, 0.85)));
  if (fade <= 0.01) return;
  ctx.save();
  pool(ctx, x, y, 20, 0.5 * fade, HEAL);
  // (the halo: up from their feet to over their head, opening as it goes)
  const hy = y - (h + 8) * up;
  const hr = 12 + 5 * smooth(seg(u, 0.4, 0.8));
  ring(ctx, x, hy, hr, hr * 0.3, 1.5, fade, HEAL);
  for (let i = 0; i < 3; i++) {
    const v = seg(u, 0.06 + 0.1 * i, 0.6 + 0.1 * i);
    if (v <= 0 || v >= 1) continue;
    const a = (i / 3) * TAU + seed * 6 + v * 2.2;
    const r = 2.2 + 1.2 * rnd(seed, i);
    const px = x + Math.cos(a) * 15;
    const py = y - 4 - (h + 6) * v + Math.sin(a) * 3;
    ring(ctx, px, py, r, r, 0.9, 0.9 * (1 - smooth(seg(v, 0.6, 1))), HEAL);
  }
  ctx.restore();
}

export function drawHealFx(ctx, f, x, y, p, u) {
  switch (f.kind) {
    case 'mghwgather':
      gather(ctx, f, x, y, u);
      return true;
    case 'mghwburst':
      wave(ctx, f, x, y, u, false);
      return true;
    case 'mghwfront':
      wave(ctx, f, x, y, u, true);
      return true;
    case 'mghwheal':
      healed(ctx, f, x, y, u);
      return true;
    default:
      return false;
  }
}
