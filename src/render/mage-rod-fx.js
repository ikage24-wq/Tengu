// Lightning Rod's effects (world/rod.js; its clock data/rod.js), made from scratch 2026-12-13 on the
// heat field (render/field-fx.js). One effect for the whole of its life:
//   the rod     a little brass post with a glass ball on top, springing up out of the floor; a
//               crackle runs to it along the floor from where her staff came down, and up it;
//   the cloud   puffs drifting in over it and melting into one small grumpy storm cloud, bobbing,
//               its belly flickering as the next zap builds, a raindrop now and then;
//   a zap       the cloud squeezes its eyes shut and drops a fat ribbon of lightning onto the ball,
//               and from the ball it hops on along the chain, each hop thinner; the ball rings;
//   the end     the cloud yawns apart into puffs that drift off, and the rod sinks back down.
import { ROD } from '../data/rod.js';
import { TAU, clamp01, lerp, seg, smooth, outCubic, outBack, rnd, ZAP, STORM, field, pool, ring, bead, strand } from './field-fx.js';
import { squiggle } from './mage-volley-fx.js';

const BRASS = [236, 190, 96];
const BRASS_HI = [255, 236, 170];
const BRASS_INK = [150, 96, 84];
const FACE = [84, 80, 150];

function post(ctx, x, y, up, lean) {
  const h = ROD.tall * up;
  if (h < 2) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  const bar = (w, y0, y1, col) => {
    ctx.fillStyle = `rgb(${col})`;
    ctx.beginPath();
    ctx.roundRect(-w / 2, y0, w, y1 - y0, Math.min(w / 2, 2));
    ctx.fill();
  };
  // (its foot, the shaft, two collars; an ink edge under each)
  bar(11, -4, 0.5, BRASS_INK);
  bar(9, -3.4, -0.4, BRASS);
  bar(5.4, -h, -3, BRASS_INK);
  bar(3.4, -h + 0.6, -3, BRASS);
  bar(1.2, -h + 2, -5, BRASS_HI);
  for (const at of [0.55, 1]) {
    bar(8.4, -h * at - 1.6, -h * at + 2.2, BRASS_INK);
    bar(6.6, -h * at - 0.8, -h * at + 1.4, BRASS);
  }
  ctx.restore();
}

export function drawRodFx(ctx, f, x, y, p, u) {
  if (f.kind !== 'mgrod') return false;
  const seed = f.seed ?? 0.5;
  const life = f.dur ?? ROD.gather + ROD.life + 0.5;
  const end = smooth(seg(u, life - 0.5, life));
  // The rod: up out of the floor with a spring, a wobble that dies; down again at the end.
  const up = outBack(u / 0.2, 2.2) * (1 - end);
  const lean = Math.sin(u * 26) * 0.12 * Math.exp(-u * 7);
  const topX = x + Math.sin(lean) * ROD.tall * up;
  const topY = y - ROD.tall * up - 5;
  // The newest zap, and how charged the ball is for the next.
  const zaps = f.zaps ?? [];
  const last = zaps.length ? zaps[zaps.length - 1] : null;
  const since = last ? u - last.t : u - ROD.gather + ROD.every;
  const charge = clamp01(since / ROD.every) * (u > ROD.gather ? 1 : 0) * (1 - end);
  const crack = last ? 1 - smooth(since / 0.3) : 0;
  pool(ctx, x, y, 30 + 16 * crack, (0.25 + 0.2 * charge + 0.4 * crack) * up, ZAP);
  post(ctx, x, y, up, lean);
  ctx.save();
  // The crackle that runs to it from her staff's foot, and up it, as it's planted.
  const blobs = [];
  if (u < 0.5) {
    const along = outCubic(u / 0.16);
    const fade = 1 - smooth(seg(u, 0.18, 0.46));
    const sx = x + (f.from ?? -40);
    strand(blobs, squiggle(sx, y - 2 + (f.fy ?? 0), lerp(sx, x, along), y - 2, u, seed, 2.4, 5), () => 2.6, () => 0.32 * fade);
    const climb = outCubic(seg(u, 0.12, 0.3));
    if (climb > 0) strand(blobs, squiggle(x, y - 3, topX, lerp(y - 3, topY, climb), u, seed + 1, 2.2), () => 2.6, () => 0.32 * fade);
  }
  // The glass ball: filling with light as the next zap builds, ringing when it cracks.
  blobs.push([topX, topY, (5.4 + 1.6 * charge + 2.4 * crack) * up, 0.56 + 0.3 * charge]);
  // The zaps: cloud to ball, then on along the chain, each hop a moment later and thinner.
  const cloudY = y - ROD.high;
  for (const z of zaps) {
    const v = u - z.t;
    if (v < 0 || v > 0.36) continue;
    const fade = 1 - smooth(seg(v, 0.1, 0.36));
    strand(blobs, squiggle(x + 2, cloudY + 8, topX, topY, u, z.seed, 6), (s) => 3.6 + 2 * s, () => 0.38 * fade);
    for (let i = 1; i < z.pts.length; i++) {
      const w = v - 0.04 * (i - 1);
      if (w <= 0) continue;
      const reach = outCubic(w / 0.07);
      const [ax, ay] = i === 1 ? [topX, topY] : [x + z.pts[i - 1][0], y + z.pts[i - 1][1]];
      const bx = lerp(ax, x + z.pts[i][0], reach);
      const by = lerp(ay, y + z.pts[i][1], reach);
      strand(blobs, squiggle(ax, ay, bx, by, u, z.seed + i, 6.5 - i, 10 * reach), (s) => 3.4 - 0.5 * i + 1.4 * s, () => 0.34 * fade);
      blobs.push([bx, by, 6.6 - i, 0.66 * fade]);
    }
  }
  field(ctx, blobs, ZAP);
  if (crack > 0) ring(ctx, topX, topY, 5 + 13 * (1 - crack), 5 + 13 * (1 - crack), 1.4 * crack + 0.2, crack, ZAP);
  // (two motes circling the ball, quicker as it charges)
  for (let i = 0; i < 2; i++) {
    const a = u * (5 + 6 * charge) + i * Math.PI;
    bead(ctx, topX + Math.cos(a) * 9, topY + Math.sin(a) * 4, 1.5 * up * (0.4 + 0.6 * charge), 1, ZAP);
  }
  // The cloud: five puffs in from the sides, melting into one; it bobs, and squashes with each zap.
  const g = smooth(u / ROD.gather);
  const bob = Math.sin(u * 2.2) * 2;
  const squash = 1 + 0.16 * crack;
  const cy = cloudY + bob + 4 * crack;
  const puffs = [[-20, 3, 13], [-8, -6, 15], [7, -7, 16], [21, 2, 13], [0, 5, 15]];
  const cloud = [];
  puffs.forEach(([dx, dy, r], i) => {
    const sd = dx < 0 ? -1 : dx > 0 ? 1 : i % 2 ? 1 : -1;
    const away = (1 - outCubic(clamp01(g * 1.2 - i * 0.04))) * 46 + end * (26 + 10 * i);
    const breathe = 1 + 0.06 * Math.sin(u * 3 + i * 1.7);
    cloud.push([x + (dx + sd * away) * squash, cy + dy / squash - end * (6 + 3 * i), r * breathe * (0.5 + 0.5 * g) * (1 - 0.3 * end), 0.68 * smooth(g * 1.6) * (1 - end), (r * breathe * (0.5 + 0.5 * g) * (1 - 0.3 * end)) / squash]);
  });
  // (its flat belly)
  cloud.push([x, cy + 9 / squash, 24 * g * squash, 0.3 * g * (1 - end), 7]);
  field(ctx, cloud, STORM);
  // (its belly flickering with what's coming)
  if (g > 0.6 && end < 0.3) {
    const fl = [];
    for (let i = 0; i < 2; i++) {
      const k = Math.max(0, Math.sin(u * 13 + i * 2.6 + seed * 6)) * charge;
      fl.push([x + (i ? 9 : -10), cy + 8, 7 * k, 0.5 * k, 3.6 * k]);
    }
    if (crack > 0) fl.push([x, cy + 9, 18 * crack, 0.7 * crack, 7 * crack]);
    field(ctx, fl, ZAP);
  }
  // (its face: grumpy little eyes, screwed shut when it zaps; a yawn as it goes)
  const seen = smooth(seg(g, 0.75, 1)) * (1 - smooth(end * 2.2));
  if (seen > 0) {
    ctx.globalAlpha = seen;
    ctx.strokeStyle = `rgb(${FACE})`;
    ctx.fillStyle = `rgb(${FACE})`;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const blink = crack > 0.25 || (u * 0.31 + seed) % 1 > 0.95;
    for (const sd of [-1, 1]) {
      const ex = x + sd * 6.5 * squash;
      const ey = cy - 1;
      ctx.beginPath();
      if (blink) {
        ctx.moveTo(ex - sd * 2.4, ey - 1.6);
        ctx.lineTo(ex + sd * 1.2, ey);
        ctx.lineTo(ex - sd * 2.4, ey + 1.6);
        ctx.stroke();
      } else {
        ctx.arc(ex, ey, 1.7, 0, TAU);
        ctx.fill();
        // (a heavy lid slanting in: grumpy, no more)
        ctx.beginPath();
        ctx.moveTo(ex - sd * 3, ey - 1.8);
        ctx.lineTo(ex + sd * 2.6, ey - 3.6);
        ctx.stroke();
      }
    }
    ctx.beginPath();
    if (end > 0.05) ctx.arc(x, cy + 4.5, 1.8, 0, TAU);
    else {
      ctx.moveTo(x - 2.2, cy + 4.6);
      ctx.lineTo(x + 2.2, cy + 4.6);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // (a raindrop now and then)
  for (let i = 0; i < 2; i++) {
    const q = (u * 0.7 + i * 0.5 + seed) % 1;
    if (q > 0.5 || g < 1 || end > 0) continue;
    const k = q / 0.5;
    bead(ctx, x + (i ? 13 : -15), cy + 12 + 46 * k * k, 1.7 * (1 - k) ** 0.4, 1, ZAP);
  }
  ctx.restore();
  return true;
}
