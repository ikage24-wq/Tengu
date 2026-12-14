// The game's general effects (the ones every job and every map shares), remade 2026-12-14 on the
// heat field (render/field-fx.js) in the same see-through, flowing look as the four jobs' own: the
// player, "Just replace all at once". Round all the way: no stars, no spikes, no specks, few pieces.
// render/effects.js drawFx asks here first; an effect not listed below keeps its old drawing.
//   puff        foot dust: a few round rolls of dust let go along the floor, rising as they thin
//   impact      a plain hit on a monster: one bead that pops, three drops, a ring
//   spark       a small flash at a muzzle or a hand
//   buff potion a ring opening at her feet and round beads spiralling up, in the effect's colour
//   powerup     a ring of warm light lifting off the floor round her, beads rising in it
//   roar        two rings rolling out as far as the roar reaches
//   mountpoof   one soft cloud of dust blooming where the mount appears or goes
//   chargeglow  a bead of light swelling at her hand while she charges
//   blinksmoke  one soft puff where she vanished
//   blinkin     a ring closing in and a bead of light where she arrives
//   airring wallring  a ring and a roll of air off a jump in the air or a kick off a wall
//   justflash   a warm bead and a ring for perfect timing
//   ultcue      rings drawn in to her and a bead swelling, the tell before a big move
//   castcircle  a flat circle on the floor with beads running round it
//   blink chargetrail  one ribbon from where she was to where she is
//   heal healbloom healglow  a mint ring and pool at their feet, strands of beads winding up, a pop over their head
//   teamrevive  a peach ring, a soft column of light and rising beads
//   hearts      soft see-through hearts floating up
import { field, ring, DUST, STEEL, FIRE, ICE, ZAP, HEAL, FORGE, clamp01, seg, smooth, outCubic, outBack, rnd } from './field-fx.js';

const TAU = Math.PI * 2;
const BY_SCHOOL = { fire: FIRE, blaze: FIRE, ice: ICE, frost: ICE, lightning: ZAP, storm: ZAP, thunder: ZAP, holy: FORGE, light: FORGE, nature: HEAL, heal: HEAL, wind: HEAL };
const elementOf = (f) => BY_SCHOOL[f.school] ?? BY_SCHOOL[f.element] ?? STEEL;

// One soft cloud: `n` lobes round a heart, bloomed out quick, lifting and melting away. One field,
// so the lobes are a single body (never a bunch of separate bubbles).
function cloud(ctx, x, y, R, p, seed, E, n = 6) {
  const gone = 1 - smooth(seg(p, 0.35, 1));
  if (gone <= 0.02) return;
  const lift = R * 0.35 * smooth(seg(p, 0.1, 1));
  const blobs = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + seed * 5;
    const grow = outBack(clamp01(p / (0.16 + 0.05 * rnd(seed, i))), 1.3);
    const d = R * (0.16 + 0.2 * outCubic(clamp01(p / 0.4))) * (0.85 + 0.3 * rnd(seed, i + 3));
    blobs.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - lift, R * (0.5 + 0.08 * rnd(seed, i + 7)) * grow, 0.24]);
  }
  blobs.push([x, y - lift, R * 0.5 * outBack(clamp01(p / 0.14), 1.3), 0.2]);
  field(ctx, blobs, E, gone, 'glass');
}

// A see-through bead in any colour (the potion's own, a buff's school colour).
function tintBead(ctx, x, y, r, color, a) {
  if (r <= 0.5 || a <= 0.02) return;
  const ga = ctx.globalAlpha;
  ctx.globalAlpha = ga * clamp01(a);
  const g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, 0, x, y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = ga;
}

export function drawGeneralFx(ctx, f, x, y, p) {
  const seed = f.seed ?? 0.5;
  const dir = f.dir < 0 ? -1 : 1;
  switch (f.kind) {
    case 'puff': {
      const S = f.size ?? 1;
      const n = Math.max(2, Math.min(4, f.n ?? 3));
      const fade = 1 - smooth(seg(p, 0.45, 1));
      if (fade <= 0.02) return true;
      const blobs = [];
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1);
        const q = clamp01((p - 0.07 * i) / (1 - 0.07 * i));
        const go = outCubic(clamp01(q / (0.5 + 0.3 * k)));
        const r = (6 + 5 * (1 - k) + 2 * rnd(seed, i)) * S * outBack(clamp01(q / 0.16), 1.5) * (1 - 0.5 * smooth(seg(q, 0.35, 1)));
        blobs.push([x + dir * (4 + (10 + 26 * k) * go) * S, y - r * 0.7 - (2 + 13 * k * k) * q * S, r, 0.44, r * 0.85]);
      }
      // (a forward kick-off: one long low roll of dust under them)
      if (f.streak) blobs.push([x + dir * 10 * S * outCubic(clamp01(p / 0.4)), y - 2.5, 20 * S * (1 - 0.5 * p), 0.26, 4.5 * S]);
      field(ctx, blobs, DUST, fade, 'glass');
      return true;
    }
    case 'impact': {
      const E = elementOf(f);
      const cy = y - (f.h ?? 44) / 2;
      const fade = 1 - smooth(seg(p, 0.4, 1));
      const pop = (5 + 9 * outCubic(clamp01(p / 0.18))) * (1 - smooth(seg(p, 0.18, 0.7)));
      const blobs = [[x, cy, pop, 0.66]];
      const out = outCubic(clamp01(p / 0.6));
      for (let i = 0; i < 3; i++) {
        const a = seed * 6 + (i / 3) * TAU;
        blobs.push([x + Math.cos(a) * (8 + 15 * out), cy + Math.sin(a) * (8 + 15 * out) * 0.85 + 6 * p * p, 3.4 * (1 - 0.7 * smooth(seg(p, 0.3, 1))), 0.5]);
      }
      field(ctx, blobs, E, fade, 'glass');
      const R = 8 + 16 * out;
      ring(ctx, x, cy, R, R * 0.9, 2.2 * (1 - p) + 0.4, 0.65 * fade, E);
      return true;
    }
    case 'spark': {
      const r = (3 + 5 * outCubic(clamp01(p / 0.3))) * (1 - smooth(seg(p, 0.3, 1)));
      field(ctx, [[x, y, r, 0.62]], FORGE, 1 - smooth(seg(p, 0.5, 1)), 'glass');
      return true;
    }
    case 'buff':
    case 'potion': {
      const color = f.color ?? '#ffe36b';
      const fade = 1 - smooth(seg(p, 0.55, 1));
      const ga = ctx.globalAlpha;
      ctx.globalAlpha = ga * 0.85 * fade;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6 * (1 - p) + 0.6;
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 5 + 19 * outCubic(p), 1.6 + 5 * outCubic(p), 0, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = ga;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + p * 4.5;
        const near = Math.sin(a) * 0.5 + 0.5;
        tintBead(ctx, x + Math.cos(a) * 15, y - 8 - p * 38 - Math.sin(a) * 4, (3 + 1.6 * near) * Math.sin(Math.min(1, p * 4) * Math.PI * 0.5), color, fade * (0.6 + 0.4 * near));
      }
      return true;
    }
    case 'powerup': {
      const E = elementOf(f);
      const B = f.big ? 1.35 : 1;
      const fade = 1 - smooth(seg(p, 0.5, 1));
      const up = outCubic(p);
      ring(ctx, x, y - 4 - 34 * up * B, (20 - 4 * up) * B, (6 - 1.5 * up) * B, 2.6 * (1 - p) + 0.6, 0.85 * fade, E);
      ring(ctx, x, y - 2, (8 + 22 * up) * B, (2.5 + 6 * up) * B, 2 * (1 - p) + 0.4, 0.6 * fade, E);
      const blobs = [];
      for (let i = 0; i < 4; i++) {
        const q = clamp01(p * 1.3 - i * 0.08);
        const a = seed * 6 + i * 1.7 + q * 3;
        blobs.push([x + Math.cos(a) * 13 * B, y - 6 - 46 * q * B, 3.6 * Math.sin(q * Math.PI) * B, 0.52]);
      }
      field(ctx, blobs, E, fade, 'glass');
      return true;
    }
    case 'roar': {
      const E = elementOf(f);
      const R = f.r ?? 120;
      for (let i = 0; i < 2; i++) {
        const q = clamp01((p - i * 0.18) / 0.8);
        if (q <= 0) continue;
        const k = outCubic(q);
        ring(ctx, x, y - 24, R * k, R * k * 0.78, 4 * (1 - q) + 0.8, 0.75 * (1 - smooth(seg(q, 0.45, 1))), E);
      }
      return true;
    }
    case 'mountpoof':
      cloud(ctx, x, y - 16, 26, p, seed + (f.on ? 0.3 : 0), DUST, 7);
      return true;
    case 'chargeglow': {
      const E = elementOf(f);
      const grow = 3 + 6 * smooth(p);
      field(ctx, [[x, y, grow * (1 + 0.1 * Math.sin(p * 40)), 0.6]], E, 0.95 * smooth(p / 0.15), 'glass');
      return true;
    }
    case 'blinksmoke':
      if (f.t < 0) return true;
      cloud(ctx, x, y - 22, 20, p, seed, DUST, 5);
      return true;
    case 'blinkin': {
      const E = elementOf(f);
      const fade = 1 - smooth(seg(p, 0.5, 1));
      const R = 26 * (1 - outCubic(p)) + 4;
      ring(ctx, x, y - 22, R, R, 2.4, 0.8 * fade, E);
      field(ctx, [[x, y - 22, (4 + 8 * outCubic(clamp01(p / 0.25))) * (1 - smooth(seg(p, 0.25, 0.9))), 0.62]], E, fade, 'glass');
      return true;
    }
    case 'airring': {
      // (a jump in the air: one flat ring opening under her feet and a soft roll of air in it)
      const fade = 1 - smooth(seg(p, 0.4, 1));
      const k = outCubic(p);
      ring(ctx, x, y + 3 * k, 8 + 22 * k, 2.4 + 5.5 * k, 3.4 * (1 - p) + 0.8, fade, STEEL);
      field(ctx, [[x - 7 * k, y + 2, (6 + 5 * k) * (1 - smooth(seg(p, 0.2, 0.8))), 0.3, 3.4], [x + 7 * k, y + 2, (6 + 5 * k) * (1 - smooth(seg(p, 0.2, 0.8))), 0.3, 3.4]], STEEL, 0.8 * fade, 'glass');
      return true;
    }
    case 'wallring': {
      // (a kick off a wall: an upright ring on the wall and a puff pushed out from it)
      const fade = 1 - smooth(seg(p, 0.4, 1));
      const k = outCubic(p);
      ring(ctx, x, y, 2.4 + 5.5 * k, 8 + 22 * k, 3.4 * (1 - p) + 0.8, fade, STEEL);
      field(ctx, [[x + dir * (4 + 14 * k), y - 4 * k, (6 + 5 * k) * (1 - smooth(seg(p, 0.25, 0.85))), 0.32], [x + dir * (3 + 8 * k), y + 5 * k, (4 + 4 * k) * (1 - smooth(seg(p, 0.2, 0.75))), 0.3]], STEEL, 0.85 * fade, 'glass');
      return true;
    }
    case 'justflash': {
      // (perfect timing: a warm bead that pops at her chest and one ring off it)
      const fade = 1 - smooth(seg(p, 0.45, 1));
      const k = outCubic(p);
      field(ctx, [[x, y - 26, (6 + 10 * outCubic(clamp01(p / 0.2))) * (1 - smooth(seg(p, 0.2, 0.8))), 0.62]], FORGE, fade, 'glass');
      ring(ctx, x, y - 26, 10 + 26 * k, 10 + 26 * k, 2.6 * (1 - p) + 0.5, 0.75 * fade, FORGE);
      return true;
    }
    case 'ultcue': {
      // (the tell before a big move: two rings drawn in to her, then a bead swelling at her chest)
      const E = elementOf(f);
      for (let i = 0; i < 2; i++) {
        const q = clamp01((p - i * 0.2) / 0.6);
        if (q <= 0 || q >= 1) continue;
        const R = 46 * (1 - outCubic(q)) + 6;
        ring(ctx, x, y - 24, R, R, 1.4 + 2 * q, 0.75 * Math.sin(q * Math.PI), E);
      }
      field(ctx, [[x, y - 24, 4 + 9 * smooth(p), 0.56]], E, 0.9 * smooth(seg(p, 0.1, 0.5)) * (1 - smooth(seg(p, 0.85, 1))), 'glass');
      return true;
    }
    case 'castcircle': {
      // (a spell being readied: a flat circle on the floor round her, beads running round it)
      const E = elementOf(f);
      const B = f.big ? 1.3 : 1;
      const open = outBack(clamp01(p / 0.2), 1.4);
      const a = open * (1 - smooth(seg(p, 0.8, 1)));
      const R = 26 * B * open;
      ring(ctx, x, y - 1, R, R * 0.28, 2.2, 0.85 * a, E);
      ring(ctx, x, y - 1, R * 0.66, R * 0.66 * 0.28, 1.4, 0.6 * a, E);
      const u = f.t ?? 0;
      const blobs = [];
      for (let i = 0; i < 4; i++) {
        const th = (i / 4) * TAU + u * 2.4;
        blobs.push([x + Math.cos(th) * R * 0.83, y - 1 + Math.sin(th) * R * 0.83 * 0.28, (2.2 + 1.2 * (Math.sin(th) * 0.5 + 0.5)) * B, 0.5]);
      }
      field(ctx, blobs, E, a, 'glass');
      return true;
    }
    case 'blink':
    case 'chargetrail': {
      // (a dash too quick to see: one ribbon from where she was to where she is, thinning from the tail)
      const E = elementOf(f);
      const dx = (f.tx ?? f.x) - f.x;
      const fade = 1 - smooth(seg(p, 0.55, 1));
      const tail = smooth(seg(p, 0.1, 1)) * 0.85;
      const blobs = [];
      const N = Math.max(6, Math.min(60, Math.round(Math.abs(dx) / 5)));
      for (let i = 0; i <= N; i++) {
        const k = i / N;
        if (k < tail) continue;
        blobs.push([x + dx * k, y - 24 + Math.sin(k * 5 + seed * 6) * 2, 4 + 8 * ((k - tail) / (1 - tail + 0.001)) ** 1.3, 0.3]);
      }
      if (blobs.length) field(ctx, blobs, E, 0.9 * fade, 'glass');
      return true;
    }
    case 'heal':
      if (f.box) return false; // (an old area spell of the same name keeps its own drawing)
      healLight(ctx, x, y, p, seed, 1, 26, true);
      return true;
    case 'healbloom':
      healLight(ctx, x, y, p, seed, 1, f.r ? Math.min(140, f.r) : 90, true);
      return true;
    case 'healglow':
      healLight(ctx, x, y, p, seed, 0.7, 16, false);
      return true;
    case 'teamrevive': {
      // (getting back up: a peach ring along the floor, a soft column of light through them, beads rising)
      const out = 1 - smooth(seg(p, 0.65, 1));
      const k0 = outCubic(clamp01(p / 0.35));
      ring(ctx, x, y - 2, 8 + 30 * k0, 2.5 + 8 * k0, 3.2 * (1 - p) + 0.6, 0.9 * (1 - smooth(seg(p, 0.3, 0.7))), FORGE);
      const h = 84 * outCubic(clamp01((p - 0.06) / 0.3));
      if (h > 2) {
        const ga = ctx.globalAlpha;
        const g = ctx.createLinearGradient(0, y - h, 0, y);
        g.addColorStop(0, 'rgba(255,214,180,0)');
        g.addColorStop(1, 'rgba(255,196,150,0.5)');
        ctx.globalAlpha = ga * out;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x, y - h / 2, 14, h / 2 + 3, 0, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = ga;
        const blobs = [];
        for (let i = 0; i < 4; i++) {
          const q = (p * 1.6 + i / 4) % 1;
          const a = i * 2.3 + p * 6;
          blobs.push([x + Math.cos(a) * (14 - 4 * q), y - 4 - (h - 6) * q, 3.4 * Math.sin(q * Math.PI), 0.5]);
        }
        field(ctx, blobs, FORGE, out, 'glass');
      }
      return true;
    }
    case 'hearts': {
      // (someone pleased with you: soft see-through hearts floating up, swaying, thinning away)
      const N = f.n ?? 3;
      for (let i = 0; i < N; i++) {
        const k = clamp01(p * 1.3 - i * 0.12);
        if (k <= 0 || k >= 1) continue;
        softHeart(ctx, x + (i - (N - 1) / 2) * 9 + Math.sin(k * 6 + i) * 3, y - k * 34, 4.2 * outBack(clamp01(k / 0.2), 1.6), i % 2 ? '#ffb3cf' : '#ff7fa8', 0.9 * (1 - smooth(seg(k, 0.55, 1))));
      }
      return true;
    }
    default:
      return false;
  }
}

// Level up's light (render/effects.js draws the words over it): a gold ring opens along the floor, a
// soft see-through column of light rises through her, two hoops climb it and round beads spiral up.
export function drawLevelLight(ctx, x, y, t, p) {
  const out = 1 - smooth(seg(p, 0.72, 1));
  const k0 = outCubic(clamp01(t / 0.45));
  ring(ctx, x, y - 2, 10 + 50 * k0, 3 + 11 * k0, 4 * (1 - clamp01(t / 0.6)) + 0.6, (1 - smooth(seg(t, 0.25, 0.6))) * 0.9, FORGE);
  const rise = outCubic(clamp01((t - 0.08) / 0.3));
  if (rise <= 0) return;
  const h = 150 * rise;
  const ga = ctx.globalAlpha;
  const g = ctx.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, 'rgba(255,236,170,0)');
  g.addColorStop(0.5, 'rgba(255,226,140,0.3)');
  g.addColorStop(1, 'rgba(255,214,124,0.5)');
  ctx.globalAlpha = ga * out;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y - h / 2, 17 + 2 * Math.sin(t * 5), h / 2 + 4, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = ga;
  for (let i = 0; i < 2; i++) {
    const q = ((t * 0.9 + i * 0.5) % 1);
    ring(ctx, x, y - 6 - (h - 16) * q, 20 - 5 * q, 6 - 1.5 * q, 2.2, 0.8 * out * Math.sin(q * Math.PI), FORGE);
  }
  const blobs = [];
  for (let i = 0; i < 6; i++) {
    const q = ((t * 0.7 + i / 6) % 1);
    const a = i * 2.1 + t * 3.2;
    blobs.push([x + Math.cos(a) * (19 - 6 * q), y - 4 - (h - 8) * q, 3.8 * Math.sin(q * Math.PI), 0.52]);
  }
  field(ctx, blobs, FORGE, out, 'glass');
}

// A fast fall's wake, a dodge's and a dagger dash's (render/scene.js): one soft ribbon along the path she just took,
// fat at her and thinning to its tail, in place of the grey copies of her.
export function drawFallWake(ctx, pts, cam, time, life, E = STEEL) {
  if (pts.length < 2) return;
  const blobs = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[Math.min(pts.length - 1, i + 1)];
    for (let j = 0; j < 2; j++) {
      const px = a.x + (b.x - a.x) * j * 0.5, py = a.y + (b.y - a.y) * j * 0.5;
      const young = 1 - clamp01((time - a.at) / life);
      if (young <= 0.03) continue;
      blobs.push([px - cam.x, py - cam.y, 2.5 + 10 * young ** 1.3, 0.12 + 0.22 * young]);
    }
  }
  if (blobs.length) field(ctx, blobs, E, 0.95, 'glass');
}

// A heal on someone (the old mint flower, ribbons and twinkles, in the see-through look): a mint ring
// spreading along the floor from a pool of light at their feet, two strands of beads winding up round
// them, a soft bead of warmth at their heart, and a round bead that pops over their head as it ends.
// `k` its size, `ringR` how far the floor ring spreads, `full` the strands and the pop too.
function healLight(ctx, x, y, p, seed, k, ringR, full) {
  const fade = 1 - smooth(seg(p, 0.7, 1));
  const v = clamp01((p - 0.04) / 0.56);
  if (v > 0 && v < 1) {
    const R = 8 * k + outCubic(v) * ringR;
    ring(ctx, x, y - 1, R, R * 0.3, 2.8 * k * (1 - v) + 0.6, 0.9 * (1 - v), HEAL);
  }
  const pool = outBack(clamp01(p / 0.3), 1.4) * (1 - smooth(seg(p, 0.4, 0.85)));
  const blobs = [[x, y - 2, 15 * k * pool, 0.4, 4.5 * k * pool]];
  // the warmth at their heart
  blobs.push([x, y - 20 * k, (5 + 5 * Math.sin(clamp01((p - 0.08) / 0.78) * Math.PI)) * k, 0.34 * Math.sin(clamp01((p - 0.08) / 0.78) * Math.PI)]);
  const H = 62 * k;
  const n = full ? 2 : 1;
  for (let sIdx = 0; sIdx < n; sIdx++) {
    for (let i = 0; i < (full ? 5 : 3); i++) {
      const q = clamp01((p - 0.05 - i * 0.06) / 0.6);
      if (q <= 0 || q >= 1) continue;
      const h = outCubic(q) * H;
      const an = seed * TAU + sIdx * Math.PI + (h / H) * TAU * 1.15 + p * 2;
      const near = Math.sin(an) * 0.5 + 0.5;
      blobs.push([x + Math.cos(an) * (15 - 5 * (h / H)) * k, y - h + Math.sin(an) * 3 * k, (3.6 + 2.6 * near) * k * Math.sin(q * Math.PI) ** 0.6 * (1 - i * 0.1), 0.46 + 0.16 * near]);
    }
  }
  field(ctx, blobs, HEAL, fade, 'glass');
  if (!full) return;
  const c = clamp01((p - 0.5) / 0.5);
  if (c > 0 && c < 1) {
    const hy = y - 60 * k;
    const a = 1 - smooth(seg(c, 0.5, 1));
    field(ctx, [[x, hy, 6.5 * k * outBack(clamp01(c / 0.35), 1.8) * (1 - 0.4 * smooth(seg(c, 0.4, 1))), 0.6]], FORGE, a, 'glass');
    ring(ctx, x, hy, (5 + 13 * outCubic(c)) * k, (5 + 13 * outCubic(c)) * k, 1.6 * (1 - c) + 0.4, 0.7 * a, HEAL);
  }
}

// A party healer's heal over the whole group in a dungeon (render/scene.js): one wide mint ring rolling
// out along the floor, a pool of light where it started, three beads rising.
export function drawGroupHeal(ctx, x, y, p) {
  const fade = 1 - smooth(seg(p, 0.35, 1));
  const e = outCubic(p);
  ring(ctx, x, y - 4, 30 + e * 120, 6 + e * 18, 3.4 * (1 - p) + 0.7, 0.9 * fade, HEAL);
  const blobs = [[x, y - 6, 26 * outBack(clamp01(p / 0.3), 1.3), 0.34, 7]];
  for (let i = 0; i < 3; i++) {
    const u = clamp01(p * 1.3 - i * 0.12);
    blobs.push([x + (i - 1) * 18, y - 22 - u * 28 - (i === 1 ? 6 : 0), 6 * Math.sin(u * Math.PI), 0.55]);
  }
  field(ctx, blobs, HEAL, fade, 'glass');
}

function softHeart(ctx, x, y, r, color, a) {
  if (r <= 0.3 || a <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r * 1.5);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, color);
  g.addColorStop(1, color + '55');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.95);
  ctx.bezierCurveTo(x - r * 1.3, y, x - r * 0.95, y - r, x, y - r * 0.3);
  ctx.bezierCurveTo(x + r * 0.95, y - r, x + r * 1.3, y, x, y + r * 0.95);
  ctx.fill();
  ctx.restore();
}
