// Blizzard's effects (world/blizzard.js; its clock data/blizzard.js), made from scratch 2026-12-13 on
// the heat field (render/field-fx.js). A wide storm that goes round her, and since 2026-12-14 one
// small cloud with a face over her head that wakes up and blows (a try-out the player asked to test):
//   the storm   long scarves of cold wind circling her at five heights, all the same way round, each
//               passing behind her and coming round in front (the far half is drawn behind her and
//               the monsters, the near half in front), with fat round snowballs riding them down;
//               a sheet of frost on the floor under it, as wide as it reaches;
//   the staff   its crystal frosted over, a ring of cold turning round it;
//   the end     the scarves unwind outwards and thin away;
//   chilled     a little cap of snow on a monster's head, a ring of frost at its feet, its cold
//               breath puffing out, for as long as it's slowed.
import { BLIZZ, blizzStop } from '../data/blizzard.js';
import { TAU, clamp01, seg, smooth, outCubic, rnd, ICE, field, pool, ring, bead } from './field-fx.js';
import { onMob } from './fx-sprites.js';
import { cuteFace } from './face-fx.js';

// Each scarf: height over the floor (px), its share of the reach, how flat its circle lies (px),
// turns a second, its length (radians), its thickness, where it starts.
const SCARVES = [
  [14, 1, 13, 0.3, 2.3, 9.5, 0],
  [40, 0.84, 16, 0.24, 1.9, 8, 2.3],
  [66, 0.94, 15, 0.34, 2.4, 9, 4.2],
  [92, 0.66, 12, 0.27, 1.8, 7.5, 1.2],
  [28, 0.56, 9, 0.4, 1.6, 6.5, 3.4],
  // (and the snow rolling along the floor)
  [5, 0.92, 10, 0.2, 2.8, 13, 5.3],
];
const BALLS = 16;

function storm(ctx, f, x, y, front) {
  const e = f.e ?? 0;
  const T = blizzStop(f.D ?? BLIZZ.tap + BLIZZ.fin + BLIZZ.end);
  const dir = f.dir < 0 ? -1 : 1;
  const seed = f.seed ?? 0.5;
  const grow = smooth(seg(e, BLIZZ.up - 0.08, BLIZZ.up + 0.3));
  const out = smooth(seg(e, T, T + BLIZZ.fin + 0.24));
  const live = grow * (1 - out);
  if (live <= 0.01) return;
  const R = (f.R ?? 170) * (f.size ?? 1) * (0.3 + 0.7 * outCubic(grow)) * (1 + 0.22 * out);
  ctx.save();
  if (!front) {
    pool(ctx, x, y, R, 0.5 * live, ICE);
    ring(ctx, x, y + 1, R, R * 0.085, 1.6, 0.7 * live, ICE);
    ring(ctx, x, y + 1, R * 0.62, R * 0.052, 1.1, 0.4 * live, ICE);
  }
  const blobs = [];
  // (how much of a point at this depth belongs to this layer: the two halves cross-fade at the sides)
  const share = (sn) => {
    const near = clamp01(0.5 + sn * 2.6);
    return front ? near : 1 - near;
  };
  SCARVES.forEach(([h, k, flat, rate, arc, thick, ph], i) => {
    const Rr = R * k;
    const head = TAU * rate * e + ph + seed * 6;
    const n = Math.max(12, Math.round((arc * Rr) / (thick * 0.4)));
    for (let j = 0; j < n; j++) {
      const s = j / (n - 1);
      const ang = head - s * arc;
      const sn = Math.sin(ang);
      const w = share(sn);
      if (w < 0.03) continue;
      const deep = 1 + 0.24 * sn;
      // (a slow wave down its length; fat in the middle, fading away at both ends by heat)
      const wave = Math.sin(s * 5.2 - e * 3.1 + i * 1.7) * 5;
      const body = Math.sin(Math.PI * s) ** 0.55;
      const bx = x + dir * Math.cos(ang) * Rr;
      // (in front of her it thins right away, so she's never hidden in her own storm)
      const clear = front ? 0.25 + 0.75 * smooth(seg(Math.abs(bx - x), 14, 52)) : 1;
      blobs.push([bx, y - h * (0.4 + 0.6 * grow) + sn * flat + wave, thick * deep * (0.6 + 0.4 * body), (i === 5 ? 0.13 : 0.2) * live * w * body * clear]);
    }
  });
  // (the snowballs: riding round on the same wind, sinking as they go, round again from the top)
  for (let i = 0; i < BALLS; i++) {
    const fall = (e * (0.2 + 0.1 * rnd(seed, i)) + i / BALLS) % 1;
    const ang = TAU * (0.26 + 0.1 * rnd(seed, i + 20)) * e + i * 2.4 + seed * 9;
    const sn = Math.sin(ang);
    const w = share(sn) * Math.sin(Math.PI * fall) ** 0.5;
    if (w < 0.03) continue;
    const Rr = R * (0.42 + 0.5 * rnd(seed, i + 40));
    blobs.push([x + dir * Math.cos(ang) * Rr, y - 104 + 100 * fall + sn * 12, (4 + 3 * rnd(seed, i + 60)) * (1 + 0.3 * sn), 0.62 * live * w]);
  }
  if (front) {
    // (the staff's crystal, frosted over)
    blobs.push([x + dir * BLIZZ.ahead, y - BLIZZ.tip, 8.5 + 1.2 * Math.sin(e * 4.6), 0.6 * live]);
  }
  field(ctx, blobs, ICE);
  if (front) {
    const tx = x + dir * BLIZZ.ahead;
    const ty = y - BLIZZ.tip;
    ring(ctx, tx, ty, 14, 5, 1.3, 0.8 * live, ICE, Math.sin(e * 2.1) * 0.5);
    for (let i = 0; i < 2; i++) {
      const a = e * 5 + i * Math.PI;
      bead(ctx, tx + Math.cos(a) * 14, ty + Math.sin(a) * 5, 1.7, live, ICE);
    }
    // The storm's own little cloud over her head (render/face-fx.js): asleep as the storm starts,
    // then awake, then blowing with its cheeks puffed, swelling the longer the storm runs.
    const age = e - BLIZZ.up;
    const big = 1 + 0.35 * smooth(seg(age, 0.4, 2.4));
    const cx = x - dir * 6 + Math.sin(e * 1.7) * 5;
    const cy = y - 132 + Math.sin(e * 2.6) * 3;
    // (It breathes slowly asleep, stretches up in a yawn as it wakes, then works like a bellows: it
    // swells as it draws breath and squeezes as it blows, over and over.)
    const blowing = age >= 0.95 && out <= 0.3;
    const cyc = blowing ? ((age - 0.95) / 0.62) % 1 : 0;
    const bell = blowing ? (cyc < 0.45 ? smooth(cyc / 0.45) : 1 - smooth((cyc - 0.45) / 0.3)) : 0;
    const yawn = Math.sin(Math.PI * clamp01((age - 0.3) / 0.4));
    const breath = age < 0.3 || out > 0.3 ? 0.04 * Math.sin(e * 3) : 0;
    const cr = 13 * big * outCubic(grow) * (1 + breath + 0.1 * bell);
    const tall = 1 + 0.16 * yawn - 0.07 * bell;
    const puffs = [[cx, cy, cr, 0.5]];
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      puffs.push([cx + Math.cos(a) * cr * 0.95, cy + Math.sin(a) * cr * 0.5 * tall + cr * 0.15, cr * (0.62 + 0.08 * Math.sin(e * 3 + i * 2)), 0.36]);
    }
    puffs.push([cx - cr * 0.7, cy + cr * 0.35, cr * 0.6, 0.36], [cx + cr * 0.7, cy + cr * 0.35, cr * 0.6, 0.36]);
    field(ctx, puffs, ICE, live, 'glass');
    // asleep, a yawn, awake with a blink or two, then: cheeks filling (squeeze), blowing (blow)
    const mood = out > 0.3 || age < 0.3 ? 'sleepy' : age < 0.7 ? 'startled' : age < 0.95 ? 'calm' : cyc < 0.45 ? 'squeeze' : 'blow';
    const shut = (age >= 0.3 && age < 0.52) || Math.abs(age - 0.7) < 0.05 || Math.abs(age - 0.95) < 0.05 || (age > 0.7 && age < 0.95 && Math.abs(age - 0.84) < 0.04);
    cuteFace(ctx, cx, cy + cr * 0.12, cr * 0.95, mood, e, '#3f5a9a', live, shut);
    // (its breath: round puffs blown down into the storm)
    if (blowing) {
      for (let i = 0; i < 3; i++) {
        // (each breath leaves as the cloud squeezes, one puff after another)
        const q = (cyc - 0.45 + 1 + i * 0.12) % 1;
        if (q > 0.7) continue;
        bead(ctx, cx + Math.sin(q * 6 + i * 2) * 6 * q, cy + cr * 0.6 + outCubic(q / 0.7) * 40, (2.2 + 3.4 * q) * (1 - q / 0.7) * big, live, ICE);
      }
    }
  }
  ctx.restore();
}

function chilled(ctx, f, x, y, u) {
  const [mx, my] = onMob(f, x, y);
  const h = f.h ?? 30;
  const w = f.w ?? 30;
  const seed = f.seed ?? 0.5;
  const a = smooth(seg(u, 0, 0.18)) * smooth(clamp01(((f.dur ?? 1) - u) / 0.3));
  if (a <= 0.01) return;
  ctx.save();
  ring(ctx, mx, my, w * 0.52, 3.2, 1.2, 0.6 * a, ICE);
  // (its cap of snow: three soft lumps, settling on with a little bounce)
  const sit = 1 + 0.25 * Math.exp(-u * 9) * Math.cos(u * 22);
  const top = my - h + 2;
  const cw = Math.min(18, w * 0.34);
  const blobs = [
    [mx, top - 2 * sit, cw * 0.72, 0.58 * a, cw * 0.44 * sit],
    [mx - cw * 0.62, top, cw * 0.5, 0.46 * a, cw * 0.32 * sit],
    [mx + cw * 0.62, top + 0.5, cw * 0.48, 0.46 * a, cw * 0.3 * sit],
  ];
  // (its breath: a puff every so often, drifting up and thinning)
  const k = (u * 0.9 + seed) % 1;
  if (k < 0.7) {
    const q = k / 0.7;
    blobs.push([mx + (seed > 0.5 ? 1 : -1) * (w * 0.3 + 8 * q), my - h * 0.5 - 7 * q, 2.4 + 3 * q, 0.42 * a * (1 - q)]);
  }
  field(ctx, blobs, ICE);
  ctx.restore();
}

export function drawBlizzardFx(ctx, f, x, y, p, u) {
  switch (f.kind) {
    case 'mgblizz':
      storm(ctx, f, x, y, true);
      return true;
    case 'mgblizzback':
      storm(ctx, f, x, y, false);
      return true;
    case 'mgchill':
      chilled(ctx, f, x, y, u);
      return true;
    default:
      return false;
  }
}
