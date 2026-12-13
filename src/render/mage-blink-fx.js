// Thunder Blink's effects (world/tblink.js; its clock data/tblink.js), made from scratch 2026-12-13
// on the heat field (render/field-fx.js). Three, in order:
//   mgtblinkin   where she was: hoops of light closing in on her as she tucks, then a ring of static
//                left hanging where she went;
//   mgtblink     the streak: a bright bead that runs from where she was to where she comes out,
//                pulling a ribbon of lightning behind it, fat at the head; it pops through three
//                hoops on the way; then the ribbon hangs a moment, goes slack and fades;
//   mgtblinkout  where she comes out: the bead bursts into a ring, five round curls of lightning roll
//                away from it, and two motes of static go round her head while she finds her feet.
import { TBLINK } from '../data/tblink.js';
import { TAU, lerp, seg, smooth, outCubic, ZAP, field, ring, bead, strand } from './field-fx.js';
import { squiggle } from './mage-volley-fx.js';

const MID = 20; // her middle, px over her feet

function gone(ctx, f, x, y, u) {
  const cy = y - MID;
  const seed = f.seed ?? 0.5;
  ctx.save();
  // (closing in)
  for (let i = 0; i < 2; i++) {
    const k = seg(u, 0.02 * i, TBLINK.go + 0.03 * i);
    if (k <= 0 || k >= 1) continue;
    const r = lerp(34 - 8 * i, 5, k * k);
    ring(ctx, x, cy, r, r, 1.6, 0.9 * smooth(k * 3), ZAP);
  }
  // (what's left where she was)
  const v = u - TBLINK.go;
  if (v > 0) {
    const fade = 1 - smooth(seg(v, 0.05, 0.33));
    const open = outCubic(v / 0.22);
    ring(ctx, x, cy, 6 + 20 * open, 6 + 20 * open, 1.4 * fade + 0.2, fade, ZAP);
    field(ctx, [[x, cy, 9 * (1 - open) + 2, 0.7 * fade]], ZAP);
  }
  ctx.restore();
}

function streak(ctx, f, x, y, u) {
  const seed = f.seed ?? 0.5;
  const ax = x;
  const ay = y - MID;
  const bx = x + (f.tx ?? 0);
  const by = y + (f.ty ?? 0) - MID;
  const fly = TBLINK.out - TBLINK.go;
  const run = outCubic(u / fly);
  // (once she's out of it, its head end lets go of her and thins)
  const done = smooth(seg(u, fly, fly + 0.12));
  const hx = lerp(ax, bx, run * (1 - 0.14 * done));
  const hy = lerp(ay, by, run * (1 - 0.14 * done));
  // (the tail lets go of where she was a moment after the head has left)
  const tail = smooth(seg(u, fly * 0.6, 0.4));
  const sx = lerp(ax, bx, tail * 0.55);
  const sy = lerp(ay, by, tail * 0.55);
  const fade = 1 - smooth(seg(u, fly + 0.04, 0.5));
  ctx.save();
  // (the hoops she goes through)
  const ang = Math.atan2(by - ay, bx - ax);
  for (const k of [0.28, 0.54, 0.8]) {
    const age = u - fly * k;
    if (age <= 0 || age > 0.36) continue;
    const g = outCubic(age / 0.3);
    ring(ctx, lerp(ax, bx, k), lerp(ay, by, k), 3 + 4 * g, 9 + 15 * g, 1.5 * (1 - g) + 0.3, 1 - smooth(age / 0.36), ZAP, ang);
  }
  const blobs = [];
  if (fade > 0.01 && Math.hypot(hx - sx, hy - sy) > 4) {
    // (taut while it runs, slack and wavier as it hangs)
    const amp = 5 + 9 * smooth(seg(u, fly, 0.5));
    strand(blobs, squiggle(sx, sy, hx, hy, u * 0.5, seed, amp), (s) => 3 + 4.5 * s * s * (1 - done), (s) => 0.4 * fade * (0.4 + 0.6 * s) * (1 - 0.5 * done * s));
  }
  // (the bead at its head, until she pops out of it)
  if (u < fly + 0.05) blobs.push([hx, hy, 10 - 3 * run, 0.85]);
  field(ctx, blobs, ZAP);
  ctx.restore();
}

function pop(ctx, f, x, y, u) {
  const seed = f.seed ?? 0.5;
  const cy = y - MID;
  const open = outCubic(u / 0.26);
  const fade = 1 - smooth(seg(u, 0.1, 0.4));
  ctx.save();
  ring(ctx, x, cy, 8 + 30 * open, 8 + 30 * open, 2 * fade + 0.2, fade, ZAP);
  ring(ctx, x, cy, 4 + 18 * open, 4 + 18 * open, 1.2 * fade + 0.2, 0.7 * fade, ZAP);
  const blobs = [[x, cy, 13 * (1 - open) + 1, 0.8 * fade]];
  // (five curls rolling away, each curling round on itself as it goes)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + seed * 6;
    const way = i % 2 ? 1 : -1;
    const d = 14 + 32 * open;
    const r = 5 + 3.5 * open;
    const kx = x + Math.cos(a) * d;
    const ky = cy + Math.sin(a) * d;
    for (let j = 0; j <= 12; j++) {
      const s = j / 12;
      const th = a + way * (-1.3 + 3.8 * s + 2.4 * open);
      blobs.push([kx + Math.cos(th) * r, ky + Math.sin(th) * r, 1.9 + 1.1 * s, 0.34 * fade * (0.35 + 0.65 * s)]);
    }
  }
  field(ctx, blobs, ZAP);
  // (static going round her head as she finds her feet)
  const dizzy = smooth(seg(u, 0.06, 0.16)) * (1 - smooth(seg(u, 0.34, 0.5)));
  for (let i = 0; i < 2; i++) {
    const a = u * 11 + i * Math.PI;
    bead(ctx, x + Math.cos(a) * 13, y - 44 + Math.sin(a) * 4, 1.9 * dizzy, dizzy, ZAP);
  }
  ctx.restore();
}

export function drawBlinkFx(ctx, f, x, y, p, u) {
  switch (f.kind) {
    case 'mgtblinkin':
      gone(ctx, f, x, y, u);
      return true;
    case 'mgtblink':
      streak(ctx, f, x, y, u);
      return true;
    case 'mgtblinkout':
      pop(ctx, f, x, y, u);
      return true;
    default:
      return false;
  }
}
