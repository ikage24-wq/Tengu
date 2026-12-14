// The Archer's shots, remade from scratch (2026-12-14, the player's order: Warrior, Thief, Archer,
// then the general effects). Drawn on the heat field (render/field-fx.js), nothing reused from her
// old wakes, pops and puffs. Hers is light through rose water: pink for the quick arrows, peach-gold
// for the power shot, see-through and flowing like the Warrior's water and the Thief's ink. Round,
// nothing spiky, few pieces. The arrows themselves, her feathers and her trick props are things
// she owns, not effects: they stay as drawn (render/archer-fx.js).
import { clamp01, seg, smooth, outCubic, outBack, rnd, element, field, ring } from './field-fx.js';

export const ROSE = element([255, 176, 204], [226, 104, 150], [255, 142, 182], [255, 208, 226], [255, 255, 255]);
export const GOLD = element([255, 208, 150], [226, 128, 96], [255, 172, 108], [255, 226, 168], [255, 253, 240]);

// Behind an arrow in flight: a ribbon of light from its tail back along the way it came (`bx, by`
// the unit way back, `L` long, `W` wide at the arrow), swelling a little as it runs, ending in a
// round drop or two, never a point. `big` for the power shot: gold, with round motes shed off it.
export function arrowWake(ctx, x, y, bx, by, L, W, big, t = 0, seed = 0.5) {
  if (L <= 2 || W <= 0) return;
  const blobs = [];
  const step = 2;
  for (let d = 0; d <= L; d += step) {
    const k = 1 - d / L;
    const r = (1.4 + W * 0.7 * k ** 1.2) * (1 + 0.16 * Math.sin(d * 0.22 - t * 26 + seed * 6));
    blobs.push([x + bx * d, y + by * d, r, (0.15 + 0.22 * k) * Math.min(1, step / r + 0.25)]);
  }
  blobs.push([x + bx * (L + 4), y + by * (L + 4), big ? 3 : 2, 0.5]);
  if (big) {
    for (let i = 0; i < 3; i++) {
      const q = (t * 2.6 + i / 3 + rnd(seed, i)) % 1;
      const d = L * (0.15 + 0.8 * q);
      const side = (rnd(seed, i + 5) - 0.5) * 22 * q;
      blobs.push([x + bx * d - by * side, y + by * d + bx * side, 3.6 * (1 - q) * smooth(q / 0.15), 0.5]);
    }
  }
  field(ctx, blobs, big ? GOLD : ROSE, 0.9, 'glass');
}

// An arrow landing: a round bead that pops with a wobble and a ring of light opening round it; `k`
// its size (a power shot's is bigger, gold, with a second ring).
export function arrowPop(ctx, x, y, p, seed, k) {
  const big = k > 1.1;
  const E = big ? GOLD : ROSE;
  const out = outCubic(p / 0.6);
  const fade = 1 - smooth(seg(p, 0.35, 1));
  const pop = (4 + 7 * outCubic(p / 0.14)) * k * (1 - smooth(seg(p, 0.15, 0.6)));
  const wob = 0.2 * Math.sin(p * 26) * (1 - smooth(p / 0.4));
  const blobs = [[x, y, pop * (1 + wob), 0.7, pop * (1 - wob)]];
  // (three round drops let go of it, each its own way)
  for (let i = 0; i < 3; i++) {
    const a = seed * 6 + (i / 3) * Math.PI * 2;
    const d = (6 + 13 * out) * k;
    blobs.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85 + 5 * p * p, 3 * k * (1 - 0.7 * smooth(seg(p, 0.25, 1))), 0.5]);
  }
  field(ctx, blobs, E, fade, 'glass');
  const R = (6 + 12 * out) * k;
  ring(ctx, x, y, R, R * 0.9, 2 * (1 - p) + 0.4, 0.65 * fade, E);
  // (The power shot's second ring is gone, the weak-spots list 2026-12-14: three hits in a row made
  // too many gold rings at once.)
}

// The power shot leaving the bow: a round bead off the bow and a flat ring of air standing across
// the arrow's way, opening as the arrow goes.
export function arrowLoose(ctx, x, y, dir, p) {
  const fade = 1 - smooth(seg(p, 0.3, 1));
  const pop = 8 * outBack(p / 0.12, 1.5) * (1 - smooth(seg(p, 0.1, 0.5)));
  field(ctx, [[x + dir * 9, y, pop, 0.65]], GOLD, fade, 'glass');
  const out = outCubic(p / 0.6);
  ring(ctx, x + dir * (6 + 10 * out), y, 3 + 5 * out, 8 + 14 * out, 2.2 * (1 - p) + 0.4, 0.7 * fade, GOLD);
}

// The charge gathering on the arrowhead through the long draw (`k` 0-1 how full, `u` her clock):
// a bead of gold light that swells with a slow breath, round motes circling in to it; `flare` as
// it is let go.
export function arrowCharge(ctx, x, y, k, u, seed, gathering) {
  if (k <= 0) return;
  const blobs = [[x, y, (4.5 + 8 * k) * (1 + 0.08 * Math.sin(u * 40)), 0.6]];
  if (gathering) {
    for (let i = 0; i < 4; i++) {
      const q = (u * 2.2 + i / 4 + rnd(seed, i) * 0.1) % 1;
      const r = 26 * (1 - q) + 4;
      const a = i * 1.6 + q * 2.6;
      blobs.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 2.8 * Math.sin(q * Math.PI) * k, 0.5]);
    }
  }
  field(ctx, blobs, GOLD, 0.95, 'glass');
}

// One see-through bead of her light (rose, or `gold`): what every puff and warm ball in her trick
// shots is made of now (render/archer-fx.js puff, orb).
export function lightBead(ctx, x, y, r, a, gold = false) {
  if (r <= 0.5 || a <= 0.02) return;
  field(ctx, [[x, y, r, 0.6]], gold ? GOLD : ROSE, Math.min(1, a), 'glass');
}
// A flat ring of her light opening (the bomb's ring of air).
export function lightRing(ctx, x, y, rx, ry, w, a, gold = true) {
  ring(ctx, x, y, rx, ry, w, a, gold ? GOLD : ROSE);
}

// The Bomb Arrow's cloud as ONE body of see-through light (the weak-spots list, 2026-12-14: it read
// as a bunch of separate bubbles): eight lobes round a heart, close enough to melt together, bloomed
// out quick, lifting a little and melting from the edge in.
export function bombCloud(ctx, x, y, r, p, seed) {
  const k = r / 90;
  const lift = 14 * k * smooth(seg(p, 0.15, 1));
  const gone = 1 - smooth(seg(p, 0.3, 0.8));
  if (gone <= 0.02) return;
  const blobs = [];
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + seed * 5;
    const grow = outBack(clamp01(p / (0.14 + 0.04 * rnd(seed, i))), 1.4);
    const d = r * (0.16 + 0.16 * outCubic(clamp01(p / 0.35))) * (0.85 + 0.3 * rnd(seed, i + 3));
    const pr = r * (0.2 + 0.05 * rnd(seed, i + 7)) * grow * (1 - 0.25 * smooth(seg(p, 0.2, 0.8)));
    blobs.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - lift * (1.1 - Math.sin(a) * 0.3), pr, 0.24]);
  }
  const heart = r * 0.3 * outBack(clamp01(p / 0.12), 1.4);
  blobs.push([x, y - lift, heart, 0.34]);
  field(ctx, blobs, ROSE, 0.72 * gone, 'glass');
  // (a gold heart for the first instant: the bang)
  const bang = 1 - smooth(seg(p, 0.04, 0.3));
  if (bang > 0.02) field(ctx, [[x, y - lift, r * 0.24 * outBack(clamp01(p / 0.1), 1.4), 0.6]], GOLD, bang, 'glass');
}

// Arrow Rain's little cloud as ONE soft body (the player, 2026-12-14: "Arrow rain sky smoke got
// worse" once its puffs were separate see-through beads): every puff `[x, y, r]` in one field, so
// they melt into a single cloud with a lumpy edge.
export function rainCloud(ctx, puffs, a) {
  if (a <= 0.02 || !puffs.length) return;
  field(ctx, puffs.map(([x, y, r]) => [x, y - r * 0.3, r * 1.75, 0.2]), ROSE, Math.min(1, a), 'glass');
}
