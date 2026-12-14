// The Thief's blows, remade from scratch (2026-12-14, the player's order after the Warrior: "Next
// is warrior into thief into archer into general effects"). Drawn on the heat field
// (render/field-fx.js), nothing reused from her old trail or hit mark. Hers is ink let go in water:
// violet, see-through, thin and quick where the Warrior's is a fat swell of blue. Round and
// flowing, nothing spiky, few pieces.
// Her two standing notes from the player (2026-12-05) are kept: the trail thin and in one piece
// (the first, a ribbon breaking up: "too messy"), and the hit very small, a pop gone in a blink.
//   a cut   a thin ribbon of violet along the dagger tip's real path, a round bead at the blade,
//           the tail running up into it, all in one piece;
//   a hit   one small see-through bead that pops with a wobble and is gone; a heavier one is a
//           little bigger with one thin ring opening round it.
import { clamp01, lerp, seg, smooth, outCubic, outBack, rnd, element, field, ring } from './field-fx.js';
import { onMob } from './fx-sprites.js';

export const INK = element([182, 152, 244], [96, 70, 180], [146, 112, 230], [208, 190, 255], [255, 255, 255]);

export function drawThiefHit(ctx, f, x, y, p, big) {
  const [mx, my] = onMob(f, x, y);
  const cy = my - (f.h ?? 40) * 0.55;
  const dir = f.dir < 0 ? -1 : 1;
  const seed = f.seed ?? 0.5;
  const s = big ? 1.35 : 1;
  p = clamp01((p * (f.dur ?? 0.25)) / (big ? 0.32 : 0.26));
  if (p >= 1) return;
  const out = outCubic(p / 0.6);
  const fade = 1 - smooth(seg(p, 0.35, 1));
  const mid = (dir > 0 ? 0 : Math.PI) + (seed - 0.5) * 1.1;
  const blobs = [];
  const pop = (3 + 5 * outCubic(p / 0.14)) * (1 - smooth(seg(p, 0.2, 0.7)));
  const wob = 0.22 * Math.sin(p * 28) * (1 - smooth(p / 0.4));
  blobs.push([mx, cy, pop * s * (1 - wob), 0.75, pop * s * (1 + wob)]);
  field(ctx, blobs, INK, fade, 'glass');
  if (big || f.crit) {
    const R = (5 + 11 * out) * s;
    ring(ctx, mx, cy, R, R * 0.9, 1.8 * (1 - p) + 0.4, 0.65 * fade, INK, mid);
  }
}

// `path`: [{ tip, hand }] from her feet, oldest first (render/effects.js bladePath); `ox, oy` her
// feet on screen.
export function drawThiefCut(ctx, f, ox, oy, p, path) {
  const n = path.length - 1;
  if (n < 2) return;
  // (the tip's path measured out, so the ink is laid in even steps whatever the blade's speed)
  const fine = [];
  let total = 0;
  for (let i = Math.floor(n * 0.2) * 4; i <= n * 4; i++) {
    const x = i / 4;
    const a = path[Math.min(n - 1, Math.floor(x))];
    const b = path[Math.min(n, Math.floor(x) + 1)];
    const k = x - Math.floor(x);
    const tip = [lerp(a.tip[0], b.tip[0], k), lerp(a.tip[1], b.tip[1], k)];
    if (fine.length) total += Math.hypot(tip[0] - fine[fine.length - 1].tip[0], tip[1] - fine[fine.length - 1].tip[1]);
    fine.push({ tip, at: total });
  }
  if (total < 6) return;
  const at = (d) => {
    let i = 1;
    while (i < fine.length - 1 && fine[i].at < d) i++;
    const a = fine[i - 1];
    const b = fine[i];
    const k = clamp01((d - a.at) / Math.max(0.001, b.at - a.at));
    return [ox + lerp(a.tip[0], b.tip[0], k), oy + lerp(a.tip[1], b.tip[1], k)];
  };
  // (there whole with the cut, then its tail runs up to the blade)
  const head = total * clamp01(0.75 + p / 0.08);
  const tail = total * (0.1 + 0.9 * smooth(seg(p, 0.1, 0.8)) ** 1.15);
  if (head - tail < 2) return;
  const fade = 1 - smooth(seg(p, 0.6, 1));
  const seed = f.seed ?? 0.5;
  const blobs = [];
  const len = head - tail;
  const step = 1.7;
  for (let d = tail; d <= head; d += step) {
    const u = (d - tail) / len;
    // (thin at the tail, round at the blade, a slow swell running along it)
    const r = (1.1 + 3 * u ** 1.5) * (1 + 0.18 * Math.sin(u * 9 - p * 14 + seed * 7));
    const [x, y] = at(d);
    blobs.push([x, y, r, (0.2 + 0.26 * u) * Math.min(1, 2.2 / r + 0.25)]);
  }
  const [hx, hy] = at(head);
  blobs.push([hx, hy, 4.2 * (1 - 0.5 * smooth(seg(p, 0.3, 0.9))), 0.4]);
  field(ctx, blobs, INK, 0.9 * fade, 'glass');
}

// Her shadow stepping out of the air (or melting back into it): a drop of ink let go in water. One
// round body blooms, then pulls apart into a few round lobes that curl up and away, thinning as
// they go. See-through all the way, so the shadow copy shows through it. `f.small` for the lesser.
export function drawThiefPoof(ctx, f, x, y, p) {
  const seed = f.seed ?? 0.5;
  const k = f.small ? 0.7 : 1;
  const pop = outBack(p / 0.2, 1.4);
  const apart = smooth(seg(p, 0.15, 0.85));
  const fade = 1 - smooth(seg(p, 0.4, 0.9));
  const blobs = [];
  blobs.push([x, y - 4 * apart, 15 * k * pop * (1 - 0.6 * apart), 0.36 * (1 - 0.5 * apart)]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + seed * 6 + 1.2 * apart * (i % 2 ? 1 : -1);
    const d = (8 + 24 * apart * (0.7 + 0.5 * rnd(seed, i))) * k * pop;
    const r = (10 - 3 * apart) * k * pop * (0.8 + 0.4 * rnd(seed, i + 5));
    blobs.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - 10 * apart, r, 0.3 + 0.2 * apart]);
  }
  field(ctx, blobs, INK, fade, 'glass');
}

// Behind a thrown dagger (Twin Boomerang's pair, Whirl Dance's little ones): a thin thread of ink
// along the way it came (`pts`: screen points, the newest first), round at the dagger and thinning
// back, ending in a small round drop, never a point. `small` for Whirl Dance's.
export function drawThiefTail(ctx, pts, small, alpha = 1) {
  const n = pts.length;
  if (n < 2) return;
  const blobs = [];
  // (Weak-spots list 2026-12-14: thin and pale, and the far end ran to a fine line. Fatter, bolder, and
  // the last third is dropped so it ends round.)
  const w = small ? 3.4 : 5;
  for (let i = 1; i < n; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const m = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 2));
    for (let j = 0; j < m; j++) {
      const k = 1 - (i - 1 + j / m) / n;
      if (k < 0.3) continue;
      const r = 1.8 + w * ((k - 0.3) / 0.7) ** 1.2;
      blobs.push([lerp(ax, bx, j / m), lerp(ay, by, j / m), r, 0.5 * Math.min(1, 2 / r + 0.2) * (0.55 + 0.45 * k)]);
    }
  }
  field(ctx, blobs, INK, 0.95 * alpha, 'glass');
}
