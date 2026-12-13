// The Mage's command moves (world/melee.js: up, air and run), their effects made from scratch
// 2026-12-13 on the heat field (render/field-fx.js):
//   Flame Geyser   the floor bubbles, then a fountain of liquid fire stands up out of it, climbing in
//                  bulges, its head spilling drops that arc out and fall back;
//   fire dart      a slim drop of flame with two strands of fire braided round its path;
//   frost pearls   round pearls of frost, each with a snow bead circling it;
//   sky bolt       a fat ribbon of lightning from her staff to the spot, little arcs skipping away
//                  along the floor like stones on water;
//   ice shard      a big gem sliding level, a bow wave of frost curling off the floor under it;
//   ice trail      a ribbon of ice laid along the floor under her skid, a sheen running along it,
//                  melting away from where it began.
import { TAU, clamp01, lerp, seg, smooth, outCubic, outBack, rnd, FIRE, ICE, ZAP, field, pool, ring, bead, strand } from './field-fx.js';
import { gem, squiggle } from './mage-volley-fx.js';

// ---- In flight ----
export function drawCommandShot(ctx, f, x, y, dir, cam) {
  if (!['mgdart', 'mgfrostgem', 'mgshard'].includes(f.shot)) return false;
  const t = Math.max(0, f.t);
  const seed = Math.abs(f.x * 0.013 + f.y * 0.007 + (f.ty ?? 0) * 0.011) % 1;
  const ox = f.x - cam.x;
  const oy = f.y - cam.y;
  const ang = Math.atan2(y - oy, x - ox);
  const bx = Math.cos(ang);
  const by = Math.sin(ang);
  const gone = Math.hypot(x - ox, y - oy);
  ctx.save();
  if (f.shot === 'mgdart') {
    // A slim drop of flame; two strands of fire wound round its path behind it, unwinding.
    const grow = outBack(t / 0.07, 2.2);
    const L = Math.min(gone, 78);
    const blobs = [];
    for (let k = 0; k < 2; k++) {
      for (let i = 1; i <= 14; i++) {
        const s = i / 14;
        const back = s * L;
        const w = Math.sin(s * 7.5 - t * 30 + k * Math.PI + seed * 6) * (1.5 + 6 * s);
        blobs.push([x - bx * back - by * w, y - by * back + bx * w, (3.6 * (1 - s) ** 0.7 + 0.8) * grow, 0.3 * (1 - s) ** 0.5]);
      }
    }
    for (let i = 0; i < 4; i++) blobs.push([x - bx * i * 3.4, y - by * i * 3.4, (6.4 - i * 0.9) * grow, 0.6 - 0.08 * i]);
    field(ctx, blobs, FIRE);
    for (let i = 0; i < 2; i++) {
      const q = (t * 3.2 + i / 2 + seed) % 1;
      bead(ctx, x - bx * (14 + 50 * q) - by * (i ? 9 : -9) * q, y - by * (14 + 50 * q) + bx * (i ? 9 : -9) * q, 1.6 * Math.sin(Math.PI * q) ** 0.7, 1, FIRE);
    }
  } else if (f.shot === 'mgfrostgem') {
    // A round pearl of frost, a snow bead circling it, a short breath behind.
    const grow = outBack(t / 0.07, 2.4);
    const blobs = [];
    for (let i = 1; i <= 6; i++) {
      const s = i / 6;
      const back = Math.min(gone, 5 + s * 26);
      blobs.push([x - bx * back, y - by * back, (4.4 * (1 - s) ** 0.8 + 0.6) * grow, 0.34 * (1 - s) ** 0.6]);
    }
    blobs.push([x, y, 6.2 * grow, 0.8]);
    field(ctx, blobs, ICE);
    const a = t * 20 + seed * 6;
    bead(ctx, x + Math.cos(a) * 8.5, y + Math.sin(a) * 6, 1.6, 1, ICE);
  } else {
    // A big gem sliding level along the floor, frost curling up off the floor under it and rolling
    // back like a bow wave, snow beads tumbling in its wake.
    const grow = outBack(t / 0.08, 2.2);
    const blobs = [];
    for (let i = 0; i <= 12; i++) {
      const s = i / 12;
      const back = Math.min(gone, s * 74);
      const curl = Math.sin(s * 5 - t * 18 + seed * 6) * 2.4 * s;
      blobs.push([x - dir * back, y + 9 - 12 * Math.sin(Math.PI * Math.min(1, s * 1.3)) * (1 - s) + curl, (6.6 * (1 - s) ** 0.6 + 1) * grow, 0.42 * (1 - s) ** 0.7, (4.6 * (1 - s) ** 0.6 + 1) * grow]);
    }
    field(ctx, blobs, ICE);
    gem(ctx, x, y, ang, 15 * grow, 6.4 * grow);
    for (let i = 0; i < 3; i++) {
      const q = (t * 2.6 + i / 3 + seed) % 1;
      bead(ctx, x - dir * (16 + 54 * q), y + 6 - 14 * Math.sin(Math.PI * q) - i * 2, 1.7 * Math.sin(Math.PI * q) ** 0.7, 1, ICE);
    }
  }
  ctx.restore();
  return true;
}

// ---- Flame Geyser ---- (`x, y` the floor under them; it erupts `f.wait` after it's called)
function geyser(ctx, f, x, y, u, seed) {
  const R = f.r ?? 32;
  const tall = f.tall ?? 150;
  const wait = f.wait ?? 0.1;
  const e = u - wait;
  // The floor: a pool of light, a ring drawing in to the spot, bubbles swelling and popping up.
  const warn = smooth(u / 0.08);
  const still = 1 - smooth(seg(e, 0.75, 1.3));
  pool(ctx, x, y, R * (1.5 + 0.5 * smooth(e / 0.2)), 0.6 * warn * still, FIRE);
  if (e < 0.04) ring(ctx, x, y, R * (1.7 - 0.9 * smooth(u / (wait + 0.04))), R * 0.3 * (1.7 - 0.9 * smooth(u / (wait + 0.04))), 1.4, warn, FIRE);
  const blobs = [];
  for (let i = 0; i < 4; i++) {
    const q = clamp01((u - i * 0.02) / (wait + 0.05));
    if (e < 0.06) blobs.push([x + (rnd(seed, i) - 0.5) * R * 1.3, y - 2 - 9 * q * q, 5.5 * Math.sin(Math.PI * q) ** 0.6, 0.6]);
  }
  if (e > 0) {
    // The fountain: up fast and a touch too far, standing while bulges climb it, then sinking back
    // into the floor as it thins.
    const up = outBack(e / 0.16, 1.5);
    const dry = smooth(seg(e, 0.5, 0.9));
    const h = tall * up * (1 - 0.86 * dry);
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const sway = Math.sin(s * 3.4 - e * 7 + seed * 6) * R * 0.22 * s;
      const bulge = 0.5 + 0.17 * Math.sin(s * 8 - e * 17) + 0.36 * (1 - s) ** 2;
      blobs.push([x + sway, y - s * h, R * bulge * (1 - 0.45 * dry) * (0.3 + 0.7 * smooth(e / 0.08)), 0.27 * (1 - 0.5 * dry)]);
    }
    // (Its head: a fat crown that swells as it tops out.)
    const top = 1 - smooth(seg(e, 0.5, 0.8));
    blobs.push([x + Math.sin(-e * 7 + 3.4 + seed * 6) * R * 0.22, y - h, R * 0.8 * up * (0.5 + 0.5 * top), 0.5 * top]);
    // (The drops it spills: off the head, out to both sides and down, each a teardrop.)
    for (let i = 0; i < 9; i++) {
      const born = 0.1 + i * 0.05;
      const v = e - born;
      if (v <= 0 || v > 0.62) continue;
      const side = (i % 2 ? 1 : -1) * (0.5 + 0.7 * rnd(seed, i));
      const q = v / 0.62;
      for (let j = 0; j < 3; j++) {
        const w = Math.max(0, v - j * 0.03);
        blobs.push([x + side * R * 2.3 * w / 0.62, y - tall * (1 - 0.86 * smooth(seg(born, 0.5, 0.9))) - 60 * w + 330 * w * w, (7 - j * 1.7) * (1 - q) ** 0.6, 0.6 - 0.14 * j]);
      }
    }
    // (Where it meets the floor: a skirt of fire rolling out, and two rings.)
    const skirt = outCubic(e / 0.3) * (1 - smooth(seg(e, 0.4, 0.9)));
    for (const sd of [-1, 1]) for (let j = 0; j < 6; j++) blobs.push([x + sd * (R * 0.4 + j * R * 0.2 * outCubic(e / 0.3)), y - 4, (12 - j * 1.2) * (0.4 + 0.6 * skirt), 0.34 * skirt, (8.5 - j * 0.5) * (0.4 + 0.6 * skirt)]);
  }
  field(ctx, blobs, FIRE);
  if (e > 0) {
    for (const [d, sc] of [[0, 1], [0.1, 0.72]]) {
      const k = outCubic((e - d) / 0.4);
      if (e > d) ring(ctx, x, y, R * (0.7 + 1.9 * k) * sc, R * 0.22 * (0.7 + 1.9 * k) * sc, 1.8 * (1 - k) + 0.3, 1 - smooth(seg(e - d, 0.12, 0.42)), FIRE);
    }
    // (Embers drifting up after it.)
    for (let i = 0; i < 5; i++) {
      const q = seg(e, 0.2 + i * 0.09, 0.9 + i * 0.12);
      if (q <= 0 || q >= 1) continue;
      bead(ctx, x + (rnd(seed, i + 20) - 0.5) * R * 2 + Math.sin(q * 5 + i) * 5, y - tall * (0.2 + 0.7 * q) * (0.5 + 0.5 * rnd(seed, i + 30)), 2 * Math.sin(Math.PI * q) ** 0.7, 1, FIRE);
    }
  }
}

// ---- Sky Bolt ---- (`x, y` the floor under them; `f.ox, f.oy` her staff's head, in the world)
function skyBolt(ctx, f, x, y, u, seed) {
  const R = f.r ?? 56;
  const wait = f.wait ?? 0.04;
  const sx = x + (f.ox - f.x);
  const sy = y + (f.oy - f.y);
  const hy = y - Math.min(40, (f.tall ?? 96) * 0.35);
  const e = u - wait;
  // The ribbon: shot down from the staff, held a beat with waves running along it, thinning away
  // from the staff's end first.
  const reach = outCubic(u / Math.max(0.03, wait + 0.03));
  const fade = 1 - smooth(seg(e, 0.1, 0.4));
  const ex = sx + (x - sx) * reach;
  const ey = sy + (hy - sy) * reach;
  const blobs = [];
  if (fade > 0) {
    const leave = smooth(seg(e, 0.06, 0.34));
    strand(blobs, squiggle(sx, sy, ex, ey, u, seed, 9), (s) => 3.4 + 3.4 * s, (s) => 0.36 * fade * clamp01((s - leave * 0.9) * 5 + 0.25));
    blobs.push([ex, ey, 10 * (0.5 + 0.5 * fade), 0.8 * fade]);
  }
  if (e > 0) {
    // Where it lands: a dome of light that swells and thins, and arcs skipping away along the floor
    // to both sides, each hop lower than the last.
    const dome = outBack(e / 0.1, 2) * (1 - smooth(seg(e, 0.12, 0.42)));
    blobs.push([x, hy, R * 0.42 * (0.6 + 0.4 * outCubic(e / 0.3)), 0.78 * dome]);
    for (const sd of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const v = e - 0.05 - j * 0.07;
        if (v <= 0 || v > 0.3) continue;
        const x0 = x + sd * (R * 0.3 + j * R * 0.36);
        const x1 = x0 + sd * R * 0.36 * outCubic(v / 0.12);
        const hop = (15 - j * 4) * (1 - smooth(seg(v, 0.14, 0.3)));
        strand(blobs, squiggle(x0, y - 2, x1, y - 2, u, seed + j + sd, 1.6, hop), () => 2.8, () => 0.32 * (1 - smooth(seg(v, 0.14, 0.3))));
      }
    }
  }
  pool(ctx, x, y, R * 1.3, 0.55 * (1 - smooth(seg(e, 0.2, 0.7))) * smooth(u / 0.05), ZAP);
  field(ctx, blobs, ZAP);
  if (e > 0) {
    const k = outCubic(e / 0.36);
    ring(ctx, x, y, R * (0.4 + 0.9 * k), R * 0.2 * (0.4 + 0.9 * k), 1.8 * (1 - k) + 0.3, 1 - smooth(seg(e, 0.14, 0.4)), ZAP);
    // (Sparks left fizzing on the floor a moment.)
    for (let i = 0; i < 4; i++) {
      const q = seg(e, 0.12 + i * 0.06, 0.6 + i * 0.1);
      if (q <= 0 || q >= 1) continue;
      bead(ctx, x + (rnd(seed, i) - 0.5) * R * 1.7, y - 3 - 12 * Math.abs(Math.sin(q * 7 + i)) * (1 - q), 1.8 * Math.sin(Math.PI * q) ** 0.6, 1, ZAP);
    }
  }
}

// ---- The ice under her skid ---- (from `x` toward `f.tx`, laid over `f.grow` seconds)
function iceTrail(ctx, f, x, y, u, seed) {
  const dirn = Math.sign((f.tx ?? x + 1) - f.x) || 1;
  const len = Math.abs((f.tx ?? f.x) - f.x) + 14;
  const laid = outCubic(u / Math.max(0.05, f.grow ?? 0.3));
  const total = f.dur ?? 1.4;
  const melt = smooth(seg(u, (f.grow ?? 0.3) + 0.25, total - 0.05));
  const a = len * melt * 0.96;
  const b = len * laid;
  if (b - a < 2) return;
  const blobs = [];
  const n = Math.max(3, Math.round((b - a) / 4));
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const d = lerp(a, b, s);
    const end = Math.min(1, s * 5, (1 - s) * 5);
    const lump = 1 + 0.22 * Math.sin(d * 0.16 + seed * 9);
    blobs.push([x + dirn * (d - 8), y - 2, 9 * lump * (0.6 + 0.4 * end), 0.5 * (0.5 + 0.5 * end) * (1 - 0.5 * melt), 5.4 * lump * (0.6 + 0.4 * end)]);
  }
  // (Its leading edge, while it's being laid: a curl of frost thrown up ahead of her feet.)
  if (laid < 0.98) for (let j = 0; j < 3; j++) blobs.push([x + dirn * (b - 4 + j * 4), y - 4 - j * 3.4, 5.6 - j * 1.2, 0.5 * (1 - laid) ** 0.4]);
  field(ctx, blobs, ICE);
  // (A sheen running along it, and a snow bead or two lifting off as it melts.)
  const run = (u * 0.9 + seed) % 1;
  const sxp = lerp(a, b, run);
  ring(ctx, x + dirn * (sxp - 8), y - 2, 7, 1.2, 0.8, 0.6 * Math.sin(Math.PI * run) * (1 - melt), ICE);
  for (let i = 0; i < 3; i++) {
    const q = seg(u, 0.2 + i * 0.16, 0.8 + i * 0.2);
    if (q <= 0 || q >= 1) continue;
    bead(ctx, x + dirn * (len * (0.2 + 0.3 * i) - 8) + Math.sin(q * 5 + i) * 3, y - 4 - 16 * q, 1.6 * Math.sin(Math.PI * q) ** 0.7, 1, ICE);
  }
}

export function drawCommandFx(ctx, f, x, y, p, u) {
  const seed = f.seed ?? 0.5;
  switch (f.kind) {
    case 'mggeyser':
      geyser(ctx, f, x, y, u, seed);
      return true;
    case 'mgskybolt':
      skyBolt(ctx, f, x, y, u, seed);
      return true;
    case 'mgicetrail':
      iceTrail(ctx, f, x, y, u, seed);
      return true;
    default:
      return false;
  }
}
