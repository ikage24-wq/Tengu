// The marks every one of the Warrior's blows leaves (world/melee.js, world/feel.js), made from
// scratch 2026-12-13 on the heat field (render/field-fx.js). Round and quick, nothing spiky:
//   wrhit      on what she hit: a bead of bright steel that pops and a fat crescent of light thrown
//              on the way the cut went;
//   wrhitbig   a heavy blow: the same in forge orange, bigger, a second crescent running on ahead
//              of the first;
//   the cut    the smear of light her blade leaves along the path it really took (drawWarriorCut);
//   wrdust     floor dust rolling out both ways as wide as the blow reaches, rounding up and gone;
//   wrthrust   the thrust: a lance of light run out along the blade from her hand, fat at its tip,
//              popping through a hoop on the way.
import { clamp01, lerp, seg, smooth, outCubic, rnd, STEEL, FORGE, DUST, field, ring } from './field-fx.js';
import { onMob } from './fx-sprites.js';

function hit(ctx, f, x, y, p, big) {
  const [mx, my] = onMob(f, x, y);
  const cy = my - (f.h ?? 40) * 0.55;
  const dir = f.dir < 0 ? -1 : 1;
  const seed = f.seed ?? 0.5;
  const E = big ? FORGE : STEEL;
  const s = big ? 1.3 : 1;
  // (over in a third of a second, however long the game keeps the mark)
  p = clamp01((p * (f.dur ?? 0.3)) / (big ? 0.36 : 0.3));
  if (p >= 1) return;
  const out = outCubic(p / 0.6);
  const fade = 1 - smooth(seg(p, 0.3, 1));
  // (each hit turned a little its own way, so a string of them never stamps the same mark)
  const mid = (dir > 0 ? 0 : Math.PI) + (seed - 0.5) * 0.9;
  const blobs = [];
  // The pop: a bead that swells, then shrinks away to nothing in the first third.
  const pop = (4 + 7 * outCubic(p / 0.16)) * (1 - smooth(seg(p, 0.14, 0.4)));
  blobs.push([mx, cy, pop * s, 0.85]);
  // The splash: a fat crescent thrown on the way the cut went, thinning to its two ends, opening
  // and sliding out as it goes.
  const R = (9 + 9 * out) * s;
  const half = 0.75 + 0.35 * out;
  const cx = mx + Math.cos(mid) * 4 * out * s;
  const cyy = cy + Math.sin(mid) * 4 * out * s;
  const n = Math.ceil((R * half * 2) / 1.6);
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const a = mid + (k - 0.5) * 2 * half;
    const fat = Math.sin(k * Math.PI) ** 0.8;
    blobs.push([cx + Math.cos(a) * R, cyy + Math.sin(a) * R, (0.9 + 2.5 * fat * (1 - 0.5 * p)) * s, 0.2 + 0.34 * fat]);
  }
  // (a heavy blow: a second, wider crescent running on ahead of the first)
  if (big) {
    const R2 = (13 + 19 * out) * s;
    const n2 = Math.ceil((R2 * 1.3) / 1.6);
    for (let i = 0; i <= n2; i++) {
      const k = i / n2;
      const a = mid + (k - 0.5) * 1.3;
      const fat = Math.sin(k * Math.PI) ** 0.8;
      blobs.push([cx + Math.cos(a) * R2, cyy + Math.sin(a) * R2, (0.8 + 1.9 * fat * (1 - 0.6 * p)) * s, 0.16 + 0.3 * fat]);
    }
  }
  // (fading as a whole, its colours kept: let down by its heat it would darken to an outline)
  field(ctx, blobs, E, fade);
}

// A cut's smear (render/effects.js bladeCut): light laid along the path her blade's tip really took
// (`path`: [{ tip, hand }] from her feet, oldest first), fat and bright at the blade, thinning back
// to nothing; it runs out with the cut, then its tail catches up and it is gone. Orange on a heavy blow.
export function drawWarriorCut(ctx, f, ox, oy, p, path) {
  const n = path.length - 1;
  if (n < 2) return;
  const E = f.big ? FORGE : STEEL;
  const big = f.big ? 1.2 : 1;
  // (The blade is already through its cut when this starts: the band is there whole at once, its
  // first stretch, where the blade was still turning out of the wind-up, left off; then the tail
  // runs up it.)
  const head = clamp01(0.7 + p / 0.1);
  const tail = 0.22 + 0.78 * smooth(seg(p, 0.15, 1)) ** 1.3;
  if (head - tail < 0.02) return;
  const fade = 1 - smooth(seg(p, 0.55, 1));
  const live = smooth((head - tail) / 0.35);
  const blobs = [];
  let prev = null;
  // (walked in small steps so the light is one unbroken band, never a row of dots; the heats are
  // small because a dozen blobs overlap at every point of it and they add up)
  const steps = n * 4;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    if (u < tail || u > head) continue;
    const x = u * n;
    const a = path[Math.min(n - 1, Math.floor(x))];
    const b = path[Math.min(n, Math.floor(x) + 1)];
    const k = x - Math.floor(x);
    const tip = [lerp(a.tip[0], b.tip[0], k), lerp(a.tip[1], b.tip[1], k)];
    const hand = [lerp(a.hand[0], b.hand[0], k), lerp(a.hand[1], b.hand[1], k)];
    // (0 at the tail, 1 at the blade)
    const s = (u - tail) / Math.max(0.05, head - tail);
    // (a band a good third of the blade deep at the blade's end of it, drawn down to a point at
    // its tail; what is left of it thins away as the tail catches up, never a blob left hanging)
    const body = smooth(s / 0.6);
    const w = (1.2 + 4.6 * body) * big * live;
    const gap = prev ? Math.hypot(tip[0] - prev[0], tip[1] - prev[1]) : 9;
    if (gap < w * 0.5 && u < head - 0.01) continue;
    prev = tip;
    // (how many of these overlap here: the closer they sit for their size, the less each carries)
    const share = Math.min(1, Math.max(0.2, gap / w));
    for (let j = 0; j < 4; j++) {
      const d = 0.03 + j * 0.1 * body;
      const hot = (0.2 + 0.5 * s * s) * (1 - 0.24 * j) * share * fade * live;
      blobs.push([ox + lerp(tip[0], hand[0], d), oy + lerp(tip[1], hand[1], d), w * (1 - 0.1 * j), hot]);
    }
  }
  field(ctx, blobs, E);
}

function dust(ctx, f, x, y, p) {
  const R = f.r ?? 90;
  const seed = f.seed ?? (Math.abs(x * 0.013) % 1);
  const out = outCubic(p * 1.15);
  const fade = smooth(p / 0.12) * (1 - smooth(seg(p, 0.4, 1)));
  const blobs = [];
  for (const sd of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) / 4;
      const r = (5 + 3.5 * rnd(seed, j + (sd > 0 ? 4 : 0))) * (0.6 + 0.7 * p) * Math.min(1.3, R / 70);
      // (rolling: each puff rides up and over as it goes)
      const roll = Math.sin(p * 5 + j * 1.4);
      blobs.push([x + sd * R * k * out, y - r * 0.6 - 3 * p - 1.5 * roll, r, 0.42 * fade * (1 - 0.35 * k), r * 0.74]);
    }
  }
  field(ctx, blobs, DUST);
}

function lance(ctx, f, x, y, p) {
  const dir = f.dir < 0 ? -1 : 1;
  // (the blade's angle as drawn: 0 straight up, 90 level ahead)
  const a = ((f.ang ?? 90) * Math.PI) / 180;
  const vx = dir * Math.sin(a);
  const vy = -Math.cos(a);
  const L = Math.max(30, f.r ?? 90);
  const head = L * outCubic(p / 0.3);
  const tail = L * 0.8 * smooth(seg(p, 0.25, 0.9));
  const fade = 1 - smooth(seg(p, 0.45, 1));
  ctx.save();
  // (the hoop it pops through)
  const age = p - 0.14;
  if (age > 0) {
    const g = outCubic(age / 0.5);
    ring(ctx, x + vx * L * 0.62, y + vy * L * 0.62, 2.5 + 3.5 * g, 7 + 11 * g, 1.4 * (1 - g) + 0.3, 1 - smooth(age / 0.6), STEEL, Math.atan2(vy, vx));
  }
  const blobs = [];
  const n = Math.max(6, Math.round((head - tail) / 2.2));
  for (let i = 0; i <= n && head - tail > 3; i++) {
    const s = i / n;
    const d = lerp(tail, head, s);
    blobs.push([x + vx * d, y + vy * d, 1.8 + 3.4 * s * s, 0.36 * fade * (0.3 + 0.7 * s)]);
  }
  blobs.push([x + vx * head, y + vy * head, 6.5 * (1 - 0.5 * p), 0.8 * fade]);
  field(ctx, blobs, STEEL);
  ctx.restore();
}

export function drawWarriorBlowFx(ctx, f, x, y, p) {
  switch (f.kind) {
    case 'wrhit':
      hit(ctx, f, x, y, p, false);
      return true;
    case 'wrhitbig':
      hit(ctx, f, x, y, p, true);
      return true;
    case 'wrdust':
      dust(ctx, f, x, y, p);
      return true;
    case 'wrthrust':
      lance(ctx, f, x, y, p);
      return true;
    default:
      return false;
  }
}
