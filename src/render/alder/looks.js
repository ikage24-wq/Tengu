// Mother Alder's cast looks (2026-11-30, world/alder.js): each telegraph drawn whole in her own look (no plain floor
// marker under it: render/bossfx.js OWN_WARN) while its cast winds up (`warn`, p 0..1 through the warning), and in place of
// the plain flash as it lands (`hit`, u 0..1 over its hold).
// Redrawn from nothing 2026-12-15 (the player: "heavily polished art effects and animations fitting their own unique
// style"): she has minded the Hollow's little ones for a hundred years and can't stop now. Each cast is one small joke of a
// very old tree's, made of her painted nursery things (nursery.js), grown or knitted: moss green, honey, cherry and rose,
// then her autumns. Round, soft and eased, nothing spiked, no rays, no specks in rings. Her music is cherries on their
// stalks. Each is as tall as its danger is (seen from the side: low, or floor to roof).
//   alPat      There, There (the tank): the moss mitten the little ones knitted her, let down on a vine: pat, pat; a daisy
//              comes up where you were patted
//   alSeed     Seed Sowing (spots): an acorn digs itself in, an acorn-cup can waters it, and it comes up far too fast: a
//              bloom much too big for its stalk, which flops over
//   alLeaf     Falling Leaves (spread): rock-a-bye: a leaf rocking down with an acorn asleep in it; landing, flump, and the
//              acorn goes off again on a dandelion umbrella
//   alNote     Sing Along (stack): cherry notes on a stave of vines, a ladybird hopping from note to note to keep the place;
//              landing, everybody's la
//   alRing     Growth Rings: the tree as you'd see it on a cut log, standing up round her, growing a year at a time, the
//              snail who was asleep on its bark carried out with it (out!); then all the wood outside the hollow in the
//              middle of it, floor to roof (in!); then out again
//   alRoot     Tuck In (half the room, then the other): her patchwork quilt, unrolled hand over hand by her own roots; it's
//              too short and her toes stick out; landing, they're tucked in too
//   alBramble  Undergrowth (the floor): brambles, their berries ripening beat by beat, green, red, black; ripe, they drop,
//              and it's over
//   alEmbrace  Stay With Me (her reach): her two mossy arms along the floor, mittens beckoning; a daisy chain from her hand to
//              the one she reaches for, a crown of it over them
//   alLast     The Last Leaves (a wave, floor to roof): strings of autumn leaves hung from the roof, each letting go in turn;
//              the last leaf of all takes its time
//   alHush     Hush (everyone): a dandelion clock as big as her head; she blows; it goes everywhere
//   alStone    Sing Her to Sleep (a note stone): a bluebell hung over the stone, filling with light till it chimes; sung to,
//              it rings and the line floats up; missed, it droops
// (Everything moves on its own eased clock from p, u or plain time; nothing is rounded to a pixel.)
import { VW } from '../../input.js';
import { glow, hash, clamp, TAU, mix } from '../marigold/fx.js';
import { W, S, band, twang, ease, easeIn, sinp, springy, rgbaH, brush, arcPts, cloud, letters, faded, floorRing, floorPool } from '../softfx.js';
import { at } from '../canopydoor/paint.js';
import { drawPiece } from '../bossart/kit.js';
import * as N from './nursery.js';

const { GREEN, MOSSY, HONEY, WOOD, ROSY, CREAM, FALLS } = N;
const FACE = 'Parisienne, "Alegreya", cursive';
const INKG = '#33551f';
const loop = (v) => ((v % 1) + 1) % 1;
const RINGM = [MOSSY[0], MOSSY[1], MOSSY[3]];
const RINGR = [ROSY[0], ROSY[2], ROSY[3]];
const RINGH = [HONEY[0], HONEY[2], HONEY[3]];
const DUST = ['#fff8ea', '#ecdcbc', '#c2a67e'];
const MIST = ['#f6fbe6', '#d6e8b6', '#a6c684'];

// ---------- Shared bits ----------
const put = (ctx, al, pc, x, y, r = 0, sx = 1, sy = sx) => faded(ctx, al, () => at(ctx, pc, x, y, r, sx, sy));
// a leaf blown about: it turns over as it goes (its width), c its colour
const leafAt = (ctx, x, y, s, rot, al, v = 0, c = 'g') => {
  const w = Math.cos(v);
  put(ctx, al, N.leafPiece(c), x, y, rot, s * (Math.abs(w) < 0.2 ? 0.2 * (w < 0 ? -1 : 1) : w), s);
};
// two leaves meeting at their tips, pointing the way to go (ang), slid along it as `v` goes round
function pointer(ctx, x, y, ang, v, al, c = 'g', go = 30, s = 1) {
  const d = (v - 0.5) * go;
  faded(ctx, al * sinp(v), () => {
    ctx.translate(x + Math.cos(ang) * d, y + Math.sin(ang) * d);
    ctx.rotate(ang);
    at(ctx, N.arrowPiece(c), 0, 0, 0, s);
  });
}
// a vine: its dark edge, its body, the light along it
function vine(ctx, pts, w, [hi, mid, lo] = [GREEN[1], GREEN[2], GREEN[4]], al = 1) {
  faded(ctx, al, () => {
    brush(ctx, pts, (u) => w(u) + 2.6, lo);
    brush(ctx, pts, w, mid);
    brush(ctx, pts.map(([x, y]) => [x - 0.5, y - 0.7]), (u) => w(u) * 0.34, hi);
  });
}
// a curve through its points, `n` steps
const line = (a, b, c, d, n = 18) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  const q = 1 - t;
  return [0, 1].map((k) => q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * c[k] + t * t * t * d[k]);
});
// a ripple going out over the floor: one thin soft ring of it
const ripple = (ctx, x, y, r, v, col, w = 3) => {
  if (v > 0 && v < 1) floorRing(ctx, x, y, r, 1, (1 - v) ** 1.3 * 0.8, col, w * (1 - v * 0.6));
};
// a puff of soft dust each side of where something came down
const puffs = (ctx, x, y, r, v, pal = DUST, n = 3) => {
  if (v <= 0 || v >= 1) return;
  for (const sd of [-1, 1]) for (let i = 0; i < n; i++) cloud(ctx, x + sd * (r * (0.5 + i * 0.22) + ease(v) * (14 + i * 7)), y - 4 - ease(v) * (9 - i * 2), (10 - i * 2) * (0.6 + 0.5 * ease(v)), (1 - v) ** 1.4 * 0.85, pal);
};
// leaves thrown up from (x, y) and rocking down again
const fling = (ctx, x, y, v0, n, r, h, seed, cs = ['g', 'm'], s = 0.62) => {
  for (let i = 0; i < n; i++) {
    const v = W(v0, hash(i * 2.3 + seed) * 0.12, 0.78 + hash(i + seed) * 0.22);
    if (v <= 0 || v >= 1) continue;
    const a = (i + 0.5) / n;
    const dx = (a - 0.5) * 2 * r * ease(v);
    const up = h * (0.6 + 0.6 * hash(i * 5 + seed)) * (1 - (2 * Math.min(1, v * 1.15) - 0.85) ** 2 * 1.2);
    leafAt(ctx, x + dx + Math.sin(v * 7 + i) * 5, y - Math.max(-4, up), s * (0.8 + hash(i * 7) * 0.4), Math.sin(v * 6 + i * 2) * 0.9 + (a - 0.5), Math.min(1, v * 9) * (1 - S(v, 0.7, 1)), v * 7 + i, cs[i % cs.length]);
  }
};
// her words, in her own hand, each letter breathing in
const say = (ctx, word, x, y, size, v0, v1, col = INKG) => {
  if (v0 <= 0 || v1 >= 1) return;
  letters(ctx, word, x, y, size, col, '#fffdf2', (j) => {
    const q = springy(clamp(v0 * 1.8 - j * 0.07, 0, 1));
    return { dy: (1 - q) * 7 - v1 * 10 + Math.sin(v0 * 5 + j * 0.7) * 1.1, rot: (1 - q) * 0.3, sc: 0.6 + 0.4 * q, al: Math.min(1, q * 1.4) * (1 - v1) };
  }, FACE);
};
// Over one shoulder, where she had her back as the cast began (straight up over her head is her health bar's place), kept
// there however she turns.
const SIDE = new WeakMap();
const sideOfHer = (z) => {
  if (!SIDE.has(z)) SIDE.set(z, (z.from?.heading ?? z.from?.dir ?? 1) < 0 ? -1 : 1);
  return SIDE.get(z);
};

// The side of a marker away from her, where its words and music go, so they're never over her face.
const AWAY = new WeakMap();
const awayOf = (z) => {
  if (!AWAY.has(z)) AWAY.set(z, (z.x ?? 0) < (z.from?.x ?? 0) ? -1 : 1);
  return AWAY.get(z);
};

// ---------- There, There ----------
// her mitten on its vine, its cuff at (x, y); the vine goes up out of sight
function mitten(ctx, x, y, s, rot, sq, al, time) {
  faded(ctx, al, () => {
    const top = line([x, y + 2], [x + 10 * Math.sin(time * 1.1), y - 50], [x - 26, y - 120], [x - 12, y - 250]);
    vine(ctx, top, (u) => 8 - u * 2);
    for (let i = 0; i < 4; i++) {
      const p = top[3 + i * 4];
      at(ctx, N.leafPiece('g'), p[0] + (i % 2 ? 8 : -8), p[1], (i % 2 ? 1.2 : -1.2) + Math.sin(time * 1.7 + i) * 0.12, 0.85);
    }
    at(ctx, N.mittenPiece(), x, y, rot, s * (1 + sq * 0.16), s * (1 - sq * 0.2));
  });
}
function patWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const up = S(p, 0.8, 1);
  floorPool(ctx, x, y, r, 0.25 + 0.45 * p, rgbaH(MOSSY[4], 0.55), rgbaH(MOSSY[3], 0.3));
  floorRing(ctx, x, y, r, S(p, 0.03, 0.32), 1, RINGM);
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) / 6) * TAU;
    const v = springy(W(p, 0.18 + i * 0.035, 0.36 + i * 0.035));
    if (v > 0.02) put(ctx, 1, N.shootPiece(), x + Math.cos(a) * r, y + Math.sin(a) * r * 0.24, Math.sin(time * 2 + i) * 0.1, 0.62 * v);
  }
  // it comes down slowly, stroking the air over their head; then lifts, to pat
  const cy = mix(y - 250, y - 124, ease(W(p, 0, 0.7))) - up * 15 + Math.sin(time * 1.9) * 2.4;
  mitten(ctx, x + Math.sin(time * 1.5) * 5 * (1 - up), cy, 1, Math.sin(time * 1.5 + 0.6) * 0.1 * (1 - up), -0.15 * up, S(p, 0, 0.16), time);
}
const PATS = [0.03, 0.27];
function patHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  let dn = 0;
  const away = awayOf(z);
  for (const t of PATS) dn = Math.max(dn, band(u, t, t + 0.055, t + 0.075, t + 0.2));
  const off = easeIn(W(u, 0.5, 0.86));
  const cy = y - 136 + dn * 34 - off * 150;
  PATS.forEach((t, i) => {
    const v = W(u, t + 0.05, t + 0.44);
    ripple(ctx, x, y, r * (0.4 + 0.7 * ease(v)), v, RINGM, 4);
    puffs(ctx, x, y, r * 0.5, v, MIST, 2);
    say(ctx, i ? 'there' : 'there,', x + away * (i ? 66 : 60), y - 98 + i * 24, 17, W(u, t + 0.04, t + 0.3), W(u, 0.72, 0.92));
  });
  mitten(ctx, x, cy, 1, Math.sin(u * 9) * 0.04, dn > 0.6 ? (dn - 0.6) * 2 : 0, 1 - S(u, 0.68, 0.86), time);
  fling(ctx, x, y - 22, W(u, 0.06, 0.95), 7, r * 1.2, 34, 4);
  // a daisy up on the spot that was patted
  const d = springy(W(u, 0.38, 0.56));
  if (d > 0.02) {
    const bye = S(u, 0.86, 1);
    const sway = twang((u - 0.42) * 1.1, 12, 3) * 0.3;
    const tx = x + Math.sin(sway) * 18;
    vine(ctx, line([x, y - 40], [x, y - 46], [tx, y - 50], [tx, y - 40 - 17 * Math.min(1.1, d)], 8), () => 1.8, undefined, 1 - bye);
    put(ctx, 1 - bye, N.daisyPiece(0), tx, y - 40 - 17 * d, sway * 2, 0.95 * Math.min(1.15, d));
  }
}

// ---------- Seed Sowing ----------
function seedWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const seed = z.seed ?? 0;
  const sd = hash(seed * 3.7 + 1) < 0.5 ? -1 : 1;
  const fly = W(p, 0, 0.18);
  const inn = W(p, 0.24, 0.42);
  floorPool(ctx, x, y, r, S(p, 0.16, 0.4) * (0.4 + 0.4 * p), rgbaH(WOOD[4], 0.5), rgbaH(ROSY[3], 0.26));
  floorRing(ctx, x, y, r, S(p, 0.14, 0.4), 1, RINGR);
  // it wriggles its way down into the earth, which heaps up round it
  if (inn < 1) {
    const wig = fly >= 1 ? Math.sin(time * 22) * 0.34 * (1 - inn * 0.5) : 0;
    const ax = mix(x - sd * 70, x, fly);
    const ay = fly < 1 ? mix(y - 96, y - 10, easeIn(fly)) - sinp(fly) * 34 : y - 10 - Math.max(0, twang((p - 0.18) * 3, 16, 7)) * 14 + inn * 17;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 110, y - 260, 220, 261);
    ctx.clip();
    put(ctx, S(p, 0, 0.04), N.acornPiece(), ax + wig * 3, ay, fly < 1 ? sd * (fly * TAU - TAU) : wig, 1.15);
    ctx.restore();
  }
  const heap = springy(W(p, 0.22, 0.4));
  // the bud, up on its stalk before it's ready
  const gr = S(p, 0.56, 0.94);
  if (gr > 0.01) {
    const h = 8 + 24 * gr;
    const sway = Math.sin(time * 2.3 + seed) * 2.4 * gr;
    const full = S(p, 0.8, 1);
    vine(ctx, line([x, y - 4], [x, y - h * 0.5], [x + sway, y - h * 0.7], [x + sway, y - h], 8), () => 3.4);
    for (const s of [-1, 1]) put(ctx, 1, N.leafPiece('g'), x + s * 8 * gr, y - h * 0.46, s * (1.1 + Math.sin(time * 2 + s) * 0.08), 0.72 * gr);
    const tr = Math.sin(time * 26) * 0.05 * full;
    put(ctx, 1, N.budPiece(), x + sway, y - h + 2, sway * 0.03 + tr, (0.4 + 0.5 * gr) * (1 + 0.26 * full + tr));
  }
  if (heap > 0.02) put(ctx, 1, N.moundPiece(), x, y, 0, 1.02 * (0.6 + 0.4 * heap), heap * (1 + 0.04 * Math.sin(time * 18) * (1 - inn)));
  // the can, along to water it
  const can = band(p, 0.36, 0.46, 0.74, 0.84);
  if (can > 0.01) {
    const tip = band(p, 0.46, 0.54, 0.68, 0.76);
    const cx = x + sd * 34;
    const cy = y - 60 - (1 - can) * 20 + Math.sin(time * 2.6) * 1.6;
    const rot = -0.62 * tip;
    const sx = N.SPOUT[0] * Math.cos(rot) - N.SPOUT[1] * Math.sin(rot);
    const sy = N.SPOUT[0] * Math.sin(rot) + N.SPOUT[1] * Math.cos(rot);
    for (let i = 0; i < 7; i++) {
      const v = loop(time * 1.9 + i / 7);
      const dx = cx + sd * (sx - 4 - v * 7 + (hash(i) - 0.5) * 6);
      const dy = cy + sy + 4 + v * v * (y - cy - sy - 12);
      faded(ctx, tip * Math.min(1, (1 - v) * 6) * 0.95, () => {
        brush(ctx, [[dx, dy - 5], [dx, dy - 1], [dx, dy + 1.4]], (q) => 1 + q * 2.6, '#4f9db4');
        brush(ctx, [[dx, dy - 4], [dx, dy - 1], [dx, dy + 1]], (q) => 0.4 + q * 1.5, '#c4f0f4');
      });
    }
    faded(ctx, Math.min(1, can * 1.5), () => {
      ctx.translate(cx, cy);
      ctx.scale(sd * Math.min(1, can + 0.15), Math.min(1, can + 0.15));
      at(ctx, N.canPiece(), 0, 0, rot);
    });
  }
}
function seedHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const seed = z.seed ?? 0;
  const sd = hash(seed * 5.1 + 2) < 0.5 ? -1 : 1;
  const bye = S(u, 0.82, 1);
  const pop = springy(W(u, 0, 0.17));
  const flop = ease(W(u, 0.24, 0.46));
  const bob = flop >= 1 ? twang((u - 0.46) * 1.1, 13, 5) : 0;
  ripple(ctx, x, y, r * (0.5 + 0.6 * ease(W(u, 0, 0.4))), W(u, 0.01, 0.42), RINGR, 4);
  // up it goes, stands there a moment, and over: the stalk bows right down
  const K = 0.92;
  const h = 42 * Math.min(1.12, pop);
  const hx = x + sd * (flop * 30 + Math.sin(time * 3) * 1.2 * (1 - flop));
  const hy = mix(y - h, y - 19, easeIn(flop)) - Math.abs(bob) * 7;
  faded(ctx, 1 - bye, () => {
    vine(ctx, line([x, y - 3], [x - sd * flop * 4, y - h * 0.9], [x + sd * flop * 22, y - h * (1 - flop * 0.05) - flop * 6], [hx, hy], 14), () => 4.4);
    for (const s of [-1, 1]) at(ctx, N.leafPiece('g'), x + s * 10, y - 15, s * (1.15 - flop * 0.2), 1);
    at(ctx, N.moundPiece(), x, y, 0, 1.02);
    at(ctx, N.bloomPiece(), hx, hy, sd * flop * 0.5 + Math.sin(time * 2) * 0.03 + bob * 0.2, K * Math.min(1.2, pop) * (1 - 0.1 * flop), K * Math.min(1.2, pop) * (1 - 0.3 * flop) * (1 + bob * 0.2));
  });
  puffs(ctx, hx, y, 18, W(u, 0.42, 0.76), DUST, 2);
  // petals it couldn't hold on to
  for (let i = 0; i < 8; i++) {
    const v = W(u, 0.05 + hash(i * 3 + seed) * 0.1, 0.8 + hash(i) * 0.2);
    if (v <= 0 || v >= 1) continue;
    const a = -Math.PI * ((i + 0.5) / 8);
    const out = 26 + (r * 1.2 - 26) * ease(v);
    const px = x + Math.cos(a) * out + Math.sin(v * 7 + i) * 4;
    const py = Math.min(y - 3, y - 44 + Math.sin(a) * out * 0.8 + easeIn(v) * 66);
    put(ctx, (1 - S(v, 0.7, 1)) * Math.min(1, v * 8), N.petalPiece(i % 2), px, py, v * 4 + i * 1.3, 1.15, 1.15 * (0.45 + 0.55 * Math.abs(Math.cos(v * 6 + i))));
  }
}

// ---------- Falling Leaves ----------
function leafWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const seed = z.seed ?? hash((z.x ?? 0) * 0.013) * 9;
  floorPool(ctx, x, y, r, 0.15 + 0.6 * p, rgbaH(GREEN[4], 0.5), rgbaH(GREEN[3], 0.3));
  floorRing(ctx, x, y, r, S(p, 0.04, 0.35), 1, [GREEN[0], GREEN[1], GREEN[3]]);
  // rocking from side to side the way a leaf comes down, its ends dipping as it swings
  const q = ease(W(p, 0, 1)) * 0.6 + p * 0.4;
  const wide = 30 * (1 - p * 0.72);
  const a = p * 15 + seed;
  const cx = x + Math.sin(a) * wide;
  const cy = mix(y - 236, y - 74, q) - Math.cos(a * 2) * wide * 0.16;
  put(ctx, S(p, 0, 0.12), N.cradlePiece(), cx, cy, Math.cos(a) * 0.2 * (1 - p * 0.5), 0.92);
}
function leafHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const fall = easeIn(W(u, 0, 0.09));
  ripple(ctx, x, y, r * (0.45 + 0.65 * ease(W(u, 0.08, 0.5))), W(u, 0.08, 0.52), [GREEN[0], GREEN[1], GREEN[3]], 4);
  puffs(ctx, x, y, r * 0.8, W(u, 0.08, 0.6), MIST, 3);
  const open = S(u, 0.1, 0.22);
  // flump: the leaf falls open flat
  if (open < 1) put(ctx, 1 - open, N.cradlePiece(), x, mix(y - 74, y - 14, fall), 0, 0.92 * (1 + 0.12 * band(u, 0.08, 0.1, 0.12, 0.2)), 0.92 * (1 - 0.5 * S(u, 0.08, 0.16)));
  if (open > 0) put(ctx, open * (1 - S(u, 0.78, 1)), N.flatLeafPiece(), x, y - 3, 0, 0.98, 1 + 0.5 * Math.max(0, twang((u - 0.12) * 1, 18, 7)));
  fling(ctx, x, y - 4, W(u, 0.08, 0.95), 7, r, 34, 11, ['g', 'm', 'g']);
  // and who was in it goes up, puts up an umbrella, and is off again
  const b = W(u, 0.09, 1);
  if (b > 0) {
    const um = springy(W(u, 0.3, 0.44));
    const ax = x + Math.sin(b * 5) * 12 + b * 10;
    const ay = y - 14 - 58 * ease(W(b, 0, 0.42)) - 26 * W(b, 0.3, 1);
    const al = 1 - S(u, 0.82, 1);
    if (um > 0.02) put(ctx, al, N.fluffPiece(), ax, ay - 21, Math.sin(b * 8) * 0.14, 1.5 * Math.min(1.1, um));
    put(ctx, al, N.acornPiece(), ax + Math.sin(b * 8) * -2, ay, (1 - W(b, 0, 0.34)) * -TAU + Math.sin(b * 8) * 0.14, 0.9);
  }
}

// ---------- Sing Along ----------
const NOTES = 5;
// the stave: five vines on a wave, `half` across, its middle at (x, y); g how far it's grown, `w` how much it's waving
const staveY = (v, time, w) => Math.sin(v * 4.2 + time * 2) * 4 * w - Math.sin(Math.PI * clamp((v + 1) / 2, 0, 1)) * 9;
function stave(ctx, x, y, half, g, al, time, w = 1) {
  if (g <= 0.02) return;
  for (let i = 0; i < 5; i++) {
    const pts = Array.from({ length: 19 }, (_, k) => {
      const v = -1 + (k / 18) * 2 * g;
      return [x + v * half, y + staveY(v, time, w) + (i - 2) * 6.6 * Math.sin(Math.PI * clamp(0.14 + (v + 1) * 0.36, 0, 1))];
    });
    faded(ctx, al, () => {
      brush(ctx, pts, (q) => 3 * Math.sin(Math.PI * (0.08 + q * 0.84)) ** 0.5, GREEN[4]);
      brush(ctx, pts, (q) => 1.5 * Math.sin(Math.PI * (0.08 + q * 0.84)) ** 0.5, GREEN[1]);
    });
  }
  // its clef, a vine's own curl
  const c = Array.from({ length: 30 }, (_, i) => {
    const q = i / 29;
    const a = 2.2 + q * 8.2;
    const rr = 3 + q * 9;
    return [x - half + 5 + Math.cos(a) * rr * 0.8, y + 4 + Math.sin(a) * rr + staveY(-0.9, time, w)];
  });
  vine(ctx, c, (q) => 1.6 + 1.6 * Math.sin(Math.PI * q), undefined, al * S(g, 0.05, 0.3));
}
const noteAt = (x, y, half, i, time, w) => {
  const v = -0.56 + (i / (NOTES - 1)) * 1.44;
  return [x + v * half, y + staveY(v, time, w) + [4, -4, 2, -7, -2][i]];
};
// (hung clear of her: if the one it's over stands right by her, it's let out to the side away from her face)
const clearOf = (z, x, half) => {
  if (z.from?.x == null || z.x == null) return x;
  const s = awayOf(z);
  return x + s * clamp(half + 40 - (z.x - z.from.x) * s, 0, 84);
};
const notePc = (i) => (i % 2 ? N.notePiece(i === 1 ? 1 : 2) : N.pairPiece(0));
function noteWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  floorPool(ctx, x, y, r, 0.35 + 0.4 * p, rgbaH(HONEY[1], 0.5), rgbaH(ROSY[2], 0.28));
  floorRing(ctx, x, y, r, S(p, 0.03, 0.35), 1, RINGR, 4.4);
  // come in, come in
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) pointer(ctx, x + sd * (r + 30), y - 12, sd > 0 ? Math.PI : 0, loop(time * 0.9 + k / 3), S(p, 0.12, 0.3), 'g', 46, 0.8);
  const sy = y - 92;
  const half = r + 16;
  x = clearOf(z, x, half);
  stave(ctx, x, sy, half, S(p, 0.02, 0.28), 1, time, 1);
  // the ladybird keeps the place: a note each hop, on the last as it's time
  const q = W(p, 0.28, 0.97) * NOTES;
  const on = Math.min(NOTES - 1, Math.floor(q));
  for (let i = 0; i < NOTES; i++) {
    const [nx, ny] = noteAt(x, sy, half, i, time, 1);
    const v = springy(W(p, 0.1 + i * 0.035, 0.26 + i * 0.035));
    if (v <= 0.02) continue;
    const since = q - i;
    const hopped = since > 0.96 ? twang(since - 0.96, 9, 2.6) : 0;
    const sung = S(since, 0.96, 1.1);
    glow(ctx, nx, ny, 19, HONEY[1], 0.5 * sung);
    put(ctx, 0.75 + 0.25 * sung, notePc(i), nx, ny + hopped * 5, Math.sin(time * 2 + i) * 0.07, (0.92 + 0.14 * sung) * v, (0.92 + 0.14 * sung) * v * (1 - hopped * 0.18));
  }
  if (p > 0.2) {
    const f = clamp(q - on, 0, 1);
    const from = on === 0 ? [x - half - 10, sy - 34] : noteAt(x, sy, half, on - 1, time, 1);
    const to = noteAt(x, sy, half, on, time, 1);
    const hop = ease(f) * 0.4 + f * 0.6;
    const bx = mix(from[0], to[0], hop) + 1;
    const by = mix(from[1], to[1], hop) - 17 - sinp(f) * 17;
    put(ctx, S(p, 0.2, 0.28), N.ladybirdPiece(), bx, by, (f - 0.5) * 0.7 * sinp(f), 1.15 * (1 - 0.14 * (1 - sinp(f))), 1.15 * (1 + 0.14 * sinp(f)));
  }
}
function noteHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const half = r + 16;
  const sy = y - 92;
  const bye = S(u, 0.46, 0.8);
  for (const k of [0, 0.12]) ripple(ctx, x, y, r * (0.4 + 0.9 * ease(W(u, k, k + 0.5))), W(u, k, k + 0.5), k ? RINGH : RINGR, 4);
  fling(ctx, x, y - 10, W(u, 0.02, 0.9), 8, r * 1.1, 40, 21);
  x = clearOf(z, x, half);
  stave(ctx, x, sy - bye * 12, half, 1, 1 - bye, time, 1 + 2.4 * band(u, 0, 0.06, 0.2, 0.5));
  // the whole tune lets go at once
  for (let i = 0; i < NOTES; i++) {
    const [nx, ny] = noteAt(x, sy, half, i, time, 1);
    const v = W(u, 0.03 + i * 0.045, 0.86 + i * 0.03);
    const jump = ease(v);
    put(ctx, 1 - S(v, 0.6, 1), notePc(i), nx + (i - 2) * 18 * jump, ny - 34 * sinp(Math.min(1, v * 1.2)) - 12 * v, (i - 2) * 0.3 * v + Math.sin(v * 9) * 0.2, 1.06 * (1 + 0.24 * band(v, 0, 0.08, 0.14, 0.4)));
  }
  ['la', 'la', 'laa!'].forEach((w, i) => say(ctx, w, x + [-60, 62, 2][i], y - [66, 62, 54][i], 17 + i * 2, W(u, 0.06 + i * 0.1, 0.4 + i * 0.1), W(u, 0.66, 0.9), [ROSY[4], INKG, ROSY[4]][i]));
  const last = noteAt(x, sy, half, NOTES - 1, time, 1);
  const f = W(u, 0.05, 0.75);
  put(ctx, 1 - S(u, 0.6, 0.78), N.ladybirdPiece(), last[0] + f * 60, last[1] - 17 - ease(f) * 44 + Math.sin(f * 9) * 5, -0.4 - Math.sin(f * 9) * 0.2, 1.15);
}

// ---------- Growth Rings ----------
const YEARS = 7;
// how far out it has grown: a year at a time, each one easing out and stopping
const grown = (q) => {
  const k = clamp(q, 0, 1) * YEARS;
  const i = Math.min(YEARS - 1, Math.floor(k));
  return (i + ease(clamp((k - i) * 1.6, 0, 1))) / YEARS;
};
// its bark, a half round of it standing on the floor, R out, moss and shoots on it (sp 0..1)
function bark(ctx, x, y, R, al, sp, time, w = 11) {
  if (R < 8) return;
  faded(ctx, al, () => {
    ctx.beginPath();
    ctx.rect(x - R - 60, y - R - 60, R * 2 + 120, R + 63);
    ctx.clip();
    const n = 44;
    const arc = (r) => Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI + (i / n) * Math.PI;
      const q = r + Math.sin(i * 1.7) * 0.9;
      return [x + Math.cos(a) * q, y + 2 + Math.sin(a) * q];
    });
    brush(ctx, arc(R), () => w + 4, WOOD[4]);
    brush(ctx, arc(R), () => w, WOOD[3]);
    brush(ctx, arc(R + 1), () => w * 0.6, WOOD[2]);
    brush(ctx, arc(R - w * 0.4), () => 1.8, WOOD[0]);
    for (const [k, o] of [[0.25, 0.4], [-0.1, 1.9]]) brush(ctx, arc(R + w * k), (u) => 1.2 + Math.sin(u * 34 + o * 5) * 0.9, WOOD[4]);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + ((i + 0.6) / 9.2) * Math.PI;
      const v = springy(clamp(sp * 2.2 - hash(i * 3.1) * 1.1, 0, 1));
      if (v <= 0.02) continue;
      const px = x + Math.cos(a) * (R + w * 0.5);
      const py = y + 2 + Math.sin(a) * (R + w * 0.5);
      if (i % 3 === 1) at(ctx, N.daisyPiece(i % 2), px + Math.cos(a) * 2, py + Math.sin(a) * 2, time * 0.2 + i, 0.8 * v);
      else at(ctx, N.shootPiece(), px, py, a + Math.PI / 2 + Math.sin(time * 1.8 + i) * 0.09, 0.82 * v);
    }
  });
}
// the cut face of it out to R: the rings are there already, the bark gives them up as it goes
function wood(ctx, x, y, R, al) {
  if (R < 4) return;
  faded(ctx, al, () => {
    ctx.beginPath();
    ctx.arc(x, y, R, Math.PI, TAU);
    ctx.lineTo(x + R, y + 2);
    ctx.lineTo(x - R, y + 2);
    ctx.closePath();
    ctx.clip();
    ctx.translate(x, y);
    drawPiece(ctx, N.slicePiece(), 'fill');
  });
}
// the snail: standing at (x, y) with the bark under it at `rot`, its eyes out `o` (0 in, 1 wide)
function snail(ctx, x, y, rot, dir, o, al, time, s = 1) {
  faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(dir * s, s);
    for (const [bx, d] of [[10, -3.4], [13, 3]]) {
      const tx = bx + d * 0.6 + Math.sin(time * 2 + d) * 0.6;
      const ty = -10 - 8 * o;
      brush(ctx, [[bx, -8], [(bx + tx) / 2 + d * 0.2, (-8 + ty) / 2], [tx, ty]], () => 3.2, '#5e3038');
      brush(ctx, [[bx, -8], [(bx + tx) / 2 + d * 0.2, (-8 + ty) / 2], [tx, ty]], () => 1.6, '#f6e0ba');
      if (o > 0.15) {
        const er = 2 + o * 1.1;
        for (const [r, c, e] of [[er + 0.9, '#5e3038', 0], [er, '#ffffff', 0], [er * 0.48, '#3a2028', 0.5]]) {
          ctx.beginPath();
          ctx.arc(tx + e, ty + e * 0.4, r, 0, TAU);
          ctx.fillStyle = c;
          ctx.fill();
        }
      }
    }
    at(ctx, N.snailPiece(), 0, 0);
  });
}
// the wood outside the hollow: boards standing floor to roof from its bark edge out to the walls on both sides, up by `g`
function boards(ctx, x, y, inner, g, al, lipAl, time, jolt = 0) {
  for (const sd of [-1, 1]) {
    const x0 = x + sd * (inner + N.LIP - 4 - jolt);
    const n = Math.ceil(((sd > 0 ? VW + 30 - x0 : x0 + 30)) / N.BOARD.w);
    for (let i = 0; i < n; i++) {
      const v = ease(clamp(g * 1.7 - i * 0.12, 0, 1));
      if (v <= 0.01) continue;
      faded(ctx, al, () => {
        ctx.beginPath();
        const bx = x0 + sd * i * N.BOARD.w;
        const top = y - N.BOARD.h * v;
        // (each grows up to a soft round top)
        const a = Math.min(bx, bx + sd * N.BOARD.w);
        ctx.moveTo(a, y + 4);
        ctx.lineTo(a, top + 20);
        ctx.quadraticCurveTo(a + N.BOARD.w / 2, top - 16, a + N.BOARD.w, top + 20);
        ctx.lineTo(a + N.BOARD.w, y + 4);
        ctx.closePath();
        ctx.clip();
        ctx.translate(a, y);
        drawPiece(ctx, N.boardPiece((i + (sd > 0 ? 1 : 0)) % 2), 'fill');
      });
    }
    const v = ease(clamp(g * 1.7, 0, 1));
    if (v > 0.01) faded(ctx, lipAl, () => {
      ctx.beginPath();
      ctx.rect(x - 4000, y - N.BOARD.h * v, 8000, N.BOARD.h * v + 12);
      ctx.clip();
      at(ctx, N.lipPiece(), x + sd * (inner - jolt), y, 0, sd, 1);
    });
  }
}
function ringWarn(ctx, z, x, y, p0, time) {
  // (each of the three shows as the one before it is landing: `showAt` seconds into its own warning)
  const p = z.showAt ? clamp((p0 * z.warn - z.showAt) / Math.max(0.2, z.warn - z.showAt), 0, 1) : p0;
  if (p <= 0) return;
  const last = S(p, 0.84, 1);
  if (z.kind === 'donut') {
    const inner = z.inner;
    // the hollow in the middle of the tree: honey light on its floor, daisies coming up in it
    floorPool(ctx, x, y, inner, S(p, 0, 0.3), rgbaH(HONEY[0], 0.7), rgbaH(HONEY[1], 0.5), 0.2);
    boards(ctx, x, y, inner, S(p, 0, 0.72), 0.5 + 0.16 * last, 1, time, 2 * Math.sin(time * 24) * last * 0.4);
    for (let i = 0; i < 9; i++) {
      const a = (i + 0.5) / 9;
      const v = springy(W(p, 0.2 + hash(i) * 0.25, 0.45 + hash(i) * 0.25));
      if (v > 0.02) put(ctx, 1, N.daisyPiece(i % 2), x + (a - 0.5) * inner * 1.7, y + 6 + (i % 3) * 3, Math.sin(time * 2 + i) * 0.2, 0.75 * v);
    }
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) pointer(ctx, x + sd * (inner + 52), y - 22, sd > 0 ? Math.PI : 0, loop(time * 1.1 + k / 3), S(p, 0.1, 0.3), 'g', 60, 1.05);
    const sy = y - 74 - 14 * p;
    snail(ctx, x + inner - 4, sy, -Math.PI / 2, 1, 0.5 + 0.5 * Math.sin(time * 1.3) ** 2, S(p, 0.2, 0.4), time, 0.95);
    return;
  }
  const r = z.w / 2;
  const q = W(p, 0, 0.8);
  const R = r * grown(q);
  const step = loop(clamp(q, 0, 0.999) * YEARS);
  wood(ctx, x, y, R, 0.62 + 0.14 * last);
  bark(ctx, x, y, R, 1, S(p, 0.35, 0.9), time, 10 + last * 2 * Math.sin(time * 20) * 0.5);
  // carried out on it, wide awake each time it goes
  const dir = (z.ring ?? 0) === 0 ? 1 : -1;
  const a = -Math.PI / 2 + dir * (-0.55 + p * 0.3);
  const start = band(step, 0, 0.1, 0.3, 0.7) * (q > 0 && q < 1 ? 1 : 0);
  snail(ctx, x + Math.cos(a) * (R + 5), y + 2 + Math.sin(a) * (R + 5), a + Math.PI / 2, dir, 0.3 + 0.7 * Math.max(start, last), S(p, 0.04, 0.14), time, 1.15);
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) pointer(ctx, x + sd * (r + 36), y - 14, sd > 0 ? 0 : Math.PI, loop(time * 1.1 + k / 3), S(p, 0.1, 0.3), 'a0', 50, 0.95);
}
function ringHit(ctx, z, x, y, u, e, fade, time) {
  if (z.kind === 'donut') {
    const inner = z.inner;
    const bye = S(u, 0.34, 0.8);
    const j = band(u, 0, 0.04, 0.06, 0.2) * 7 + twang(u, 22, 6) * 3;
    boards(ctx, x, y, inner, 1 - bye * 0.2, 0.16 * (1 - bye) + 0.12 * band(u, 0, 0.03, 0.08, 0.3), 1 - bye, time, j);
    for (const sd of [-1, 1]) {
      for (let i = 0; i < 4; i++) puffs(ctx, x + sd * (inner + 60 + i * 90), y, 10, W(u, i * 0.05, 0.5 + i * 0.07), DUST, 1);
      fling(ctx, x + sd * (inner + 130), y - 120, W(u, 0.02, 1), 9, 130, 60, 30 + sd, ['a0', 'g', 'a1'], 0.7);
    }
    return;
  }
  const r = z.w / 2;
  const bye = S(u, 0.3, 0.75);
  const kick = twang(u, 16, 5);
  const R = r + 5 * kick + 7 * ease(W(u, 0, 0.3));
  wood(ctx, x, y, Math.min(R, r), 0.1 * (1 - bye));
  bark(ctx, x, y, R, 1 - bye, 1, time, 11);
  // the ring it was growing goes on out without it, and another after
  for (const [k, c, w] of [[0.02, [WOOD[0], WOOD[1], WOOD[3]], 7], [0.14, [HONEY[0], HONEY[2], HONEY[3]], 4]]) {
    const v = W(u, k, k + 0.55);
    if (v <= 0 || v >= 1) continue;
    const pts = arcPts(x, y + 2, r + 6 + ease(v) * 46, r + 6 + ease(v) * 46, Math.PI, TAU, 40);
    faded(ctx, (1 - v) ** 1.5 * 0.8, () => {
      brush(ctx, pts, (q) => w * (1 - v * 0.6) * (0.4 + 0.6 * Math.sin(Math.PI * q)), c[2]);
      brush(ctx, pts, (q) => w * 0.6 * (1 - v * 0.6) * (0.4 + 0.6 * Math.sin(Math.PI * q)), c[1]);
    });
  }
  puffs(ctx, x, y, r, W(u, 0.02, 0.6), DUST, 3);
  fling(ctx, x, y - 70, W(u, 0.02, 1), 12, r * 1.25, 70, 8, ['g', 'a0', 'm'], 0.72);
  // off goes the snail, shut up in its shell, over and over, and comes down on its foot
  const dir = (z.ring ?? 0) === 0 ? 1 : -1;
  const a = -Math.PI / 2 - dir * 0.25;
  const v = W(u, 0.02, 0.66);
  const sx0 = x + Math.cos(a) * r;
  const sy0 = y + Math.sin(a) * r;
  const sx = mix(sx0, x - dir * (r + 46), v);
  const sy = mix(sy0, y, easeIn(v)) - sinp(v) * 62;
  const landed = v >= 1 ? springy(W(u, 0.66, 0.82)) : 0;
  snail(ctx, sx, sy - (v < 1 ? 6 : 0), v < 1 ? -dir * v * TAU * 1.5 : 0, -dir, landed, 1 - S(u, 0.88, 1), time, 1.15);
}

// ---------- Tuck In ----------
// The quilt from its wall to `tip`, its patches carried along with the edge being pulled; `lift` 0..1 how it's billowing
function quilt(ctx, outer, tip, y, side, al, time, lift, seed) {
  // (side: the wall it comes from, -1 the left)
  const n = Math.ceil(Math.abs(tip - outer) / N.QW);
  faded(ctx, al, () => {
    if (side < 0) {
      ctx.beginPath();
      ctx.rect(outer - 60, y - 120, tip - outer + 60, 150);
      ctx.clip();
    } else {
      ctx.beginPath();
      ctx.rect(tip, y - 120, outer - tip + 60, 150);
      ctx.clip();
    }
    for (let i = n; i >= 0; i--) {
      const x0 = side < 0 ? tip - (i + 1) * N.QW : tip + i * N.QW;
      if (x0 > VW + 50 || x0 < -N.QW - 50) continue;
      const wave = Math.max(0, Math.sin(i * 0.95 - time * 7)) * lift;
      const next = Math.max(0, Math.sin((i + side) * 0.95 - time * 7)) * lift;
      ctx.save();
      ctx.translate(x0, y - wave * 9 + 2);
      ctx.transform(1, ((wave - next) * 9) / N.QW, 0, 1 + wave * 0.12, 0, 0);
      at(ctx, N.quiltPiece((i + seed) % 3), 0, 0);
      ctx.restore();
    }
  });
}
// her toes out of the bottom of it: a pair every so often; `o(i)` how far out each is
function toes(ctx, outer, tip, y, side, al, time, o) {
  const step = 168;
  for (let i = 0; ; i++) {
    const tx = outer - side * (70 + i * step);
    if ((tip - tx) * side > -26) break;
    if (tx < -30 || tx > VW + 30) continue;
    const v = o(i, tx);
    if (v <= 0.02) continue;
    const w = Math.sin(time * 5 + i * 2) * 0.07;
    faded(ctx, al, () => {
      ctx.translate(tx, y + 11);
      ctx.transform(1, 0, w, 1, 0, 0);
      at(ctx, N.toesPiece(), 0, 0, 0, 1, Math.min(1.1, v));
    });
  }
}
function rootWarn(ctx, z, x, y, p0, time) {
  // (a band: x its left edge on screen, z.w across; z.side the wall the quilt comes from, -1 left, 1 right; the second half
  // shows only from `showAt` seconds into its warning, as the first is landing)
  const p = z.showAt ? clamp((p0 * z.warn - z.showAt) / Math.max(0.2, z.warn - z.showAt), 0, 1) : p0;
  if (p <= 0) return;
  const side = z.side ?? -1;
  const outer = side < 0 ? x : x + z.w;
  const inner = side < 0 ? x + z.w : x;
  const seed = (z.step ?? 0) + (side > 0 ? 1 : 0);
  // pulled in hand over hand: five good tugs
  const T = 5;
  const q = W(p, 0.02, 0.94) * T;
  const i = Math.min(T - 1, Math.floor(q));
  const f = clamp(q - i, 0, 1);
  // (the wall may be far out of sight: the quilt starts no further off than the edge of the screen, so it's always seen
  // coming)
  const from = side < 0 ? Math.max(outer, -70) : Math.min(outer, VW + 70);
  const tip = mix(from, inner, (i + ease(clamp(f * 1.5, 0, 1))) / T);
  const tug = band(f, 0, 0.16, 0.4, 0.72);
  // where it's going: a strip of soft shade on the floor, a running stitch along it, up to a shoot at the open side
  faded(ctx, S(p, 0, 0.12), () => {
    const a = Math.min(tip, inner);
    const w = Math.abs(inner - tip);
    const g = ctx.createLinearGradient(0, y - 30, 0, y + 6);
    g.addColorStop(0, rgbaH(ROSY[2], 0));
    g.addColorStop(1, rgbaH(ROSY[2], 0.42));
    ctx.fillStyle = g;
    ctx.fillRect(a, y - 30, w, 36);
    for (let k = 0; k * 24 < w; k++) {
      const sx = inner + side * (k * 24 + 12);
      if (sx < -20 || sx > VW + 20) continue;
      brush(ctx, [[sx - 6, y + 4], [sx, y + 3.2], [sx + 6, y + 4]], (v) => 3.6 * Math.sin(Math.PI * (0.16 + v * 0.7)), ROSY[3]);
      brush(ctx, [[sx - 6, y + 3.6], [sx, y + 2.8], [sx + 6, y + 3.6]], (v) => 2 * Math.sin(Math.PI * (0.16 + v * 0.7)), '#ffffff');
    }
  });
  put(ctx, S(p, 0, 0.12), N.shootPiece(), inner - side * 4, y, Math.sin(time * 2.4) * 0.1, 1.9 * springy(W(p, 0, 0.16)));
  for (let k = 0; k < 3; k++) pointer(ctx, inner - side * 40, y - 26, side < 0 ? 0 : Math.PI, loop(time * 1.1 + k / 3), S(p, 0.08, 0.2) * (1 - S(p, 0.9, 1)), 'g', 48, 0.95);
  quilt(ctx, from, tip, y, side, 1, time, 0.35 + 0.65 * tug, seed);
  toes(ctx, from, tip, y, side, 1, time, (n, tx) => springy(clamp(((tip - tx) * -side - 40) / 130, 0, 1)));
  // her root, out along the floor from under her skirts, its paw on the roll
  const R = mix(19, 12, (tip - from) / (inner - from || 1));
  const rx = tip - side * R * 0.5;
  const ry = y - R + 2;
  put(ctx, 1, N.rollPiece(), rx, ry, (tip - from) / 19, R / 19.6);
  const reach = Math.abs(inner - rx);
  const arch = 14 + 22 * tug + Math.min(26, reach * 0.06);
  const arm = line([inner - side * 18, y], [mix(inner, rx, 0.3), y - arch * 1.5], [mix(inner, rx, 0.75), y - arch * 1.7], [rx - side * 5, ry - R * 0.75]);
  vine(ctx, arm, (u) => 11 - u * 4, [WOOD[1], WOOD[2], WOOD[4]]);
  for (let k = 1; k < 4; k++) {
    const a = arm[Math.round((k / 4) * 18)];
    put(ctx, 1, N.leafPiece('g'), a[0], a[1] - 9, (k % 2 ? 0.5 : -0.5) + Math.sin(time * 2 + k) * 0.12, 0.8);
  }
  put(ctx, 1, N.rootHandPiece(), rx - side * 7, ry - R * 0.72, side * (0.1 + 0.16 * tug), -side);
}
function rootHit(ctx, z, x, y, u, e, fade, time) {
  const side = z.side ?? -1;
  const outer = side < 0 ? x : x + z.w;
  const inner = side < 0 ? x + z.w : x;
  const seed = (z.step ?? 0) + (side > 0 ? 1 : 0);
  const from = side < 0 ? Math.max(outer, -70) : Math.min(outer, VW + 70);
  const bye = S(u, 0.66, 1);
  // a last good flap, and down flat; the toes are whisked in under it one pair after the next
  const flap = band(u, 0, 0.05, 0.1, 0.26);
  quilt(ctx, from, inner, y - flap * 7 + Math.max(0, -twang(u - 0.2, 16, 6)) * 3, side, 1 - bye, u * 1.4 + 2, flap, seed);
  toes(ctx, from, inner, y, side, 1 - bye, time * 2, (n) => 1 - easeIn(W(u, 0.2 + n * 0.05, 0.34 + n * 0.05)));
  const lo = Math.max(-20, Math.min(from, inner));
  const hi = Math.min(VW + 20, Math.max(from, inner));
  for (let i = 0; i < 6; i++) puffs(ctx, lo + ((i + 0.5) / 6) * (hi - lo), y + 2, 12, W(u, 0.16 + i * 0.02, 0.62 + i * 0.03), DUST, 1);
  fling(ctx, (lo + hi) / 2, y - 18, W(u, 0.04, 0.95), 9, (hi - lo) * 0.46, 30, 14 + seed, ['g', 'm', 'a0'], 0.6);
  say(ctx, 'tuck, tuck', inner + side * 96, y - 62, 17, W(u, 0.18, 0.5), W(u, 0.74, 0.96));
}

// ---------- Undergrowth ----------
const BK = 0.68;
const PATCH = 82;
// The whole floor of it, each patch its own by where it stands in the room (ox: the room's left edge on screen, so they stay
// put as the camera moves). g how grown, `ripe` 0 green .. 2 black, `drop` seconds since the berries let go, `push` a beat
function patches(ctx, ox, y, w, g, ripe, push, time, al, drop = -1) {
  const i0 = Math.max(0, Math.floor((-ox - 60) / PATCH));
  const i1 = Math.min(Math.ceil(w / PATCH), Math.ceil((VW - ox + 60) / PATCH));
  const each = (fn) => {
    for (let i = i0; i <= i1; i++) {
      const v = springy(clamp(g * 1.5 - hash(i * 3.3) * 0.4, 0, 1));
      if (v <= 0.02) continue;
      const s = BK * (0.92 + hash(i * 7.7) * 0.16);
      const beat = push * (0.8 + 0.4 * hash(i * 1.9));
      fn(i, ox + i * PATCH + (hash(i * 5) - 0.5) * 14, s * (1 + beat * 0.05), s * Math.min(1.1, v) * (1 + beat * 0.26), Math.sin(time * 1.6 + i * 0.9) * 0.05 + beat * 0.06 * (i % 2 ? 1 : -1));
    }
  };
  each((i, x, sx, sy, lean) => faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.transform(sx * (i % 2 ? -1 : 1), 0, -lean, sy, 0, 0);
    at(ctx, N.bramblePiece(Math.floor(hash(i * 2.2) * 2)), 0, 0);
  }));
  each((i, x, sx, sy, lean) => {
    const set = N.BERRIES[Math.floor(hash(i * 2.2) * 2)];
    const f = i % 2 ? -1 : 1;
    set.forEach(([bx, by], k) => {
      const h = hash(i * 11 + k * 3.7);
      const r = clamp(ripe * 1.25 - h * 0.25, 0, 2);
      const c = Math.min(2, Math.floor(r + 0.001));
      const just = c > 0 ? twang((r - c) * 3, 9, 4) : 0;
      const px = x + bx * sx * f - lean * by * sy;
      let py = y + by * sy;
      let s = 0.82 * (sy / (BK * 1.0)) ** 0.5 * (1 + just * 0.3) * S(g, 0.5, 0.9);
      let a = al;
      let rot = -lean * 2 + Math.sin(time * 2.4 + i + k) * 0.08;
      if (drop >= 0) {
        // ripe: plop, plop, plop
        const t = drop - h * 0.22;
        if (t > 0) {
          const fl = y - 9;
          const tf = Math.sqrt((fl - py) / 420);
          py = t < tf ? py + 420 * t * t : fl - Math.abs(Math.sin((t - tf) * 11)) * 9 * Math.exp(-(t - tf) * 5);
          rot += t * 3 * (k % 2 ? 1 : -1);
          s = 0.82;
        }
        a = 1 - S(drop, 0.5, 0.75);
      }
      put(ctx, a, N.berryPiece(c), px, py, rot, s);
    });
  });
}
function brambleWarn(ctx, z, x, y, p, time) {
  // (one patch for the whole Undergrowth: its first beat draws it, coming up through the warning; the rest of its beats draw
  // nothing till they land)
  if ((z.tick ?? 0) > 0) return;
  const g = S(p, 0.02, 0.96);
  const gr = ctx.createLinearGradient(0, y - 40, 0, y + 6);
  gr.addColorStop(0, rgbaH(GREEN[3], 0));
  gr.addColorStop(1, rgbaH(GREEN[3], 0.4 * g));
  ctx.fillStyle = gr;
  ctx.fillRect(Math.max(-20, x), y - 40, Math.min(VW + 40, z.w), 46);
  patches(ctx, x, y, z.w, g * 0.96, 0, 0.3 * S(p, 0.86, 1) * Math.sin(time * 16), time, 1);
  // up, up
  const j0 = Math.floor(-x / 200);
  for (let j = j0; j < j0 + Math.ceil(VW / 200) + 1; j++) for (let k = 0; k < 2; k++) pointer(ctx, x + j * 200 + 100, y - 78, -Math.PI / 2, loop(time * 0.9 + k / 2 + j * 0.27), S(p, 0.15, 0.35), 'g', 48, 1.05);
}
// Landed, the brambles stand BEHIND everybody (so whoever's caught in them can still be seen, and see to get out)...
function brambleBehind(ctx, z, x, y, u, e, fade, time) {
  const k = z.tick ?? 0;
  const of = z.of ?? 6;
  const every = z.every ?? 0.75;
  const hold = z.hold ?? 0.7;
  if (k === 0) {
    // the first beat holds the whole Undergrowth (world/alder.js): up it surges each beat, its berries a little riper each
    // time, red halfway, black by the last; then they drop, and down it goes
    const t = u * hold;
    const end = (of - 1) * every;
    const b = t / every;
    const push = t < end + every ? band(loop(b), 0, 0.12, 0.3, 0.9) : 0;
    const drop = t - end - 0.12;
    const gone = S(t, hold - 0.34, hold);
    patches(ctx, x, y, z.w, 0.96 - gone * 0.9, Math.min(2, (2 * (t + 0.1)) / end), push, time, 1 - gone, drop > 0 ? drop : -1);
  }
}
// ...with only their leaves thrown up in front
function brambleHit(ctx, z, x, y, u) {
  const k = z.tick ?? 0;
  const hold = z.hold ?? 0.7;
  // each beat: leaves thrown up all along it
  const uu = k === 0 ? (u * hold) / 0.7 : u;
  if (uu < 1) for (let i = 0; i < 4; i++) fling(ctx, ((i + 0.5) / 4) * VW + (hash(i + k * 5) - 0.5) * 80, y - 34, uu, 3, 40, 26, i * 3 + k * 7, ['g', 'm'], 0.6);
}

// ---------- Stay With Me ----------
// The one she reaches for, on screen (where they stand, kept on the zone by world/alder.js), else null.
const heldAt = (z, x, y) => (z.hx == null ? null : { x: x + (z.hx - z.x), y: y + (z.hy - z.y) });
// One of her arms along the floor, its mitten up at its end at (hx, hy), open toward the middle
function arm(ctx, x, y, hx, hy, sd, al, time, curl = 0, k = 1) {
  faded(ctx, al, () => {
    const x0 = x + sd * 16;
    const pts = line([x0, y - 6], [mix(x0, hx, 0.34), y + 10], [hx + sd * 12, y + 22], [hx + sd * 3, hy + 2], 26);
    // (it comes up out of the floor by her, so its root end is drawn out to a point)
    vine(ctx, pts, (u) => (15 - u * 4) * Math.min(1, 0.06 + u * 5) ** 0.7, [WOOD[1], WOOD[2], WOOD[4]]);
    for (const k of [0.2, -0.16]) brush(ctx, pts.map(([a, b], i) => [a, b + (11 - i * 0.2) * k]), (u) => 1.3 + Math.sin(u * 26) * 0.6, rgbaH(WOOD[4], 0.6));
    for (let i = 0; i < 6; i++) {
      const p = pts[3 + i * 4];
      at(ctx, N.leafPiece(i % 2 ? 'm' : 'g'), p[0], p[1] - 10, sd * (0.5 - i * 0.12) + Math.sin(time * 1.8 + i) * 0.1, 0.95);
      if (i % 3 === 1) at(ctx, N.daisyPiece(1), p[0] + 9, p[1] - 5, i, 0.75);
    }
    at(ctx, N.mittenPiece(), hx, hy, Math.PI - sd * (0.42 + curl), -sd * 0.86 * k, 0.86 * k);
  });
}
// a daisy chain along its points: the stalks, then a daisy every so often
function chain(ctx, pts, al, time, gap = 13) {
  if (pts.length < 2) return;
  vine(ctx, pts, () => 1.8, undefined, al);
  let acc = gap * 0.5;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let k = 0;
    while (acc + d - k >= gap) {
      k += gap - acc;
      acc = 0;
      const f = d ? k / d : 0;
      put(ctx, al, N.daisyPiece((Math.round(i * 1.7) + (k > d / 2 ? 1 : 0)) % 2), mix(pts[i - 1][0], pts[i][0], f), mix(pts[i - 1][1], pts[i][1], f), i + time * 0.2, 0.72);
    }
    acc += d - k;
  }
}
// the crown of them: a ring lying level round (x, y); `front` its near half
function crown(ctx, x, y, r, al, time, front) {
  if (al <= 0.01) return;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + time * 0.7;
    if (Math.sin(a) > 0 !== front) continue;
    put(ctx, al, N.daisyPiece(i % 2), x + Math.cos(a) * r, y + Math.sin(a) * r * 0.34, a, front ? 0.7 : 0.6);
  }
}
const handOf = (z, x, y) => [x + sideOfHer(z) * 34, y - 66];
function embraceWarn(ctx, z, x, y, p, time) {
  const r = z.arms ?? z.w / 2;
  const last = S(p, 0.84, 1);
  floorPool(ctx, x, y, r, S(p, 0, 0.25), rgbaH(HONEY[1], 0.5), rgbaH(ROSY[2], 0.34), 0.16);
  floorRing(ctx, x, y, r, S(p, 0.02, 0.35), 0.9, RINGR, 4.4);
  // her arms, let out along the floor either side, mittens up and beckoning
  const g = ease(W(p, 0.02, 0.42));
  for (const sd of [-1, 1]) arm(ctx, x, y, x + sd * mix(40, r - 6, g), y - mix(8, 34, g), sd, S(p, 0, 0.1), time, 0.2 * Math.max(0, Math.sin(time * 4.4 + (sd > 0 ? 0.7 : 0))) + 0.3 * last);
  const h = heldAt(z, x, y);
  if (!h) return;
  // the chain, out of her hand and over to them
  const o = handOf(z, x, y);
  const out = Math.abs(h.x - x) > r - 4;
  const end = [h.x, h.y - 54];
  const sag = out ? 4 + Math.sin(time * 30) * 1.4 : 26 + Math.sin(time * 1.9) * 4;
  const full = line(o, [mix(o[0], end[0], 0.3), mix(o[1], end[1], 0.3) + sag], [mix(o[0], end[0], 0.7), mix(o[1], end[1], 0.7) + sag], end, 24);
  const cg = S(p, 0.06, 0.4);
  chain(ctx, full.slice(0, Math.max(1, Math.round(cg * 25))), 1, time);
  const cr = springy(W(p, 0.36, 0.5));
  for (const f of [false, true]) crown(ctx, h.x, h.y - 54, 18 * Math.min(1.1, cr), Math.min(1, cr), time, f);
  // come back inside
  if (out) for (let k = 0; k < 3; k++) pointer(ctx, h.x + (h.x < x ? 34 : -34), h.y - 22, h.x < x ? 0 : Math.PI, loop(time * 1.4 + k / 3), 1, 'a2', 44, 1.05);
}
function embraceHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.arms ?? z.w / 2;
  const h = heldAt(z, x, y);
  if (z.broke || !h) {
    // the chain comes apart; her arms go down on the floor and lie there, then are gone
    const dn = easeIn(W(u, 0.08, 0.34));
    for (const sd of [-1, 1]) arm(ctx, x, y, x + sd * (r - 6 + dn * 22), y - 34 + dn * 26, sd, 1 - S(u, 0.6, 0.9), time, -1.2 * dn);
    if (h) {
      const o = handOf(z, x, y);
      for (let i = 0; i < 12; i++) {
        const q = (i + 0.5) / 12;
        const t = Math.max(0, u * 1.5 - hash(i) * 0.12);
        const bx = mix(o[0], h.x, q) + (hash(i * 3) - 0.5) * 70 * t;
        const y0 = mix(o[1], h.y - 54, q) + 20 * sinp(q);
        const fl = y - 4;
        const py = Math.min(fl, y0 - 40 * t + 260 * t * t);
        put(ctx, 1 - S(u, 0.66, 0.95), N.daisyPiece(i % 2), bx, py, t * 7 * (i % 2 ? 1 : -1) * (py < fl ? 1 : 0.6), 0.74);
      }
    }
    fling(ctx, x, y - 40, W(u, 0.02, 0.95), 14, r * 1.2, 60, 5, ['a0', 'a1', 'a2', 'a3'], 0.78);
    ripple(ctx, x, y, r * (0.4 + 0.8 * ease(W(u, 0, 0.6))), W(u, 0, 0.6), [FALLS[0][1], FALLS[1][2], FALLS[3][3]], 4);
    return;
  }
  // stayed: the mittens close in round them, the crown comes down on their head and fits
  const cl = ease(W(u, 0, 0.2));
  const op = S(u, 0.62, 0.86);
  const pat = Math.max(band(u, 0.28, 0.33, 0.36, 0.44), band(u, 0.46, 0.51, 0.54, 0.62));
  for (const sd of [-1, 1]) {
    const tx = mix(x + sd * (r - 6), h.x + sd * 47, cl) + sd * (op * 34 - pat * 7);
    arm(ctx, x, y, tx, mix(y - 34, h.y - 4, cl) + op * 12, sd, 1 - S(u, 0.74, 0.95), time, 0.1 * cl, 1 - 0.22 * cl);
  }
  const cy = h.y - 54 + 13 * easeIn(W(u, 0.06, 0.2)) - Math.abs(twang((u - 0.2) * 1.5, 11, 5)) * 4;
  floorPool(ctx, h.x, h.y, 52, 0.4 * (1 - S(u, 0.5, 0.9)), rgbaH(HONEY[1], 0.6), rgbaH(ROSY[1], 0.3));
  for (const f of [false, true]) crown(ctx, h.x, cy, mix(17, 13, S(u, 0.06, 0.2)), 1 - S(u, 0.84, 1), time, f);
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.16 + i * 0.06, 0.74 + i * 0.05);
    if (v > 0 && v < 1) put(ctx, sinp(v), N.daisyPiece(i % 2), h.x + (hash(i * 4.1) - 0.5) * 84 + Math.sin(v * 6 + i) * 7, h.y - 40 - hash(i * 2.7) * 26 - ease(v) * 44, v * 3 + i, 0.8);
  }
  say(ctx, 'stay...', h.x + (h.x < x ? -64 : 64), h.y - 62, 18, W(u, 0.14, 0.44), W(u, 0.76, 0.96), ROSY[4]);
}

// ---------- The Last Leaves ----------
const STR = 46;
const LAST_SHOW = 2.1;
const strings = (z) => Math.max(2, Math.round(z.w / STR));
function lastWarn(ctx, z, x, y, p0, time) {
  // (each stretch lets its strings down only LAST_SHOW seconds before it's due, so the wave can be read: where they're
  // still coming down is where it's going)
  const warn = z.warn ?? LAST_SHOW;
  const p = clamp((p0 * warn - Math.max(0, warn - LAST_SHOW)) / Math.min(warn, LAST_SHOW), 0, 1);
  if (p <= 0) return;
  const n = strings(z);
  const dir = z.dir ?? 1;
  const seed = (z.step ?? 0) * 7;
  const top = y - N.GAR.h;
  const last = S(p, 0.82, 1);
  // its stretch, floor to roof, in a low amber light
  faded(ctx, S(p, 0, 0.3) * (0.16 + 0.12 * last), () => {
    const g = ctx.createLinearGradient(x, 0, x + z.w, 0);
    g.addColorStop(0, rgbaH(FALLS[0][1], 0));
    g.addColorStop(0.14, FALLS[0][1]);
    g.addColorStop(0.86, FALLS[0][1]);
    g.addColorStop(1, rgbaH(FALLS[0][1], 0));
    ctx.fillStyle = g;
    ctx.fillRect(x, top - 10, z.w, N.GAR.h + 16);
  });
  // let down on their strings one after another, swinging; leaning the way the wind will go
  for (let i = 0; i < n; i++) {
    const t0 = 0.02 + hash(i * 3 + seed) * 0.12;
    const v = W(p, t0, t0 + 0.26);
    if (v <= 0) continue;
    const gx = x + ((i + 0.5) / n) * z.w;
    const sw = Math.sin(time * 1.3 + i * 1.7 + seed) * 0.035 + twang((p - t0 - 0.2) * LAST_SHOW, 6, 1.6) * 0.05 - dir * last * 0.07 + last * Math.sin(time * 24 + i) * 0.008;
    ctx.save();
    ctx.translate(gx, top - (1 - ease(v)) * N.GAR.h);
    ctx.transform(1, 0, -sw, 1, 0, 0);
    at(ctx, N.garlandPiece((i + seed) % 3), 0, 0);
    ctx.restore();
  }
  for (let k = 0; k < 2; k++) pointer(ctx, x + z.w / 2, y - 18, dir > 0 ? 0 : Math.PI, loop(time + k / 2), S(p, 0.15, 0.3), 'a2', z.w * 0.6, 1.05);
}
function lastHit(ctx, z, x, y, u, e, fade, time) {
  const n = strings(z);
  const dir = z.dir ?? 1;
  const seed = (z.step ?? 0) * 7;
  const top = y - N.GAR.h;
  const per = 12;
  // every leaf lets go, the lowest first, and the wind takes them along as they come down
  for (let i = 0; i < n; i++) {
    const gx = x + ((i + 0.5) / n) * z.w;
    // (the bare string, drawn up again out of the way)
    const up = easeIn(W(u, 0.04, 0.4));
    if (up < 1) {
      const sw = dir * 14 * (1 - up);
      brush(ctx, line([gx, top], [gx + sw * 0.3, top + (N.GAR.h - 20) * 0.35 * (1 - up)], [gx + sw, top + (N.GAR.h - 20) * 0.7 * (1 - up)], [gx + sw * 0.6, top + (N.GAR.h - 20) * (1 - up)], 12), () => 1.6, rgbaH(CREAM[3], 0.9));
    }
    for (let j = 0; j < per; j++) {
      const h = hash(i * 13 + j * 3.1 + seed);
      const y0 = top + 12 + (j / per) * (N.GAR.h - 24);
      const v = W(u, (1 - j / per) * 0.1 + h * 0.05, 0.62 + h * 0.24 + (1 - j / per) * 0.1);
      if (v >= 1) continue;
      const fy = mix(y0, y - 4 - h * 5, easeIn(v) * 0.6 + v * 0.4);
      leafAt(ctx, gx + dir * (ease(v) * (46 + h * 70)) + Math.sin(v * 9 + j) * 12, fy, 0.95 + h * 0.15, Math.sin(v * 7 + j * 2) * 1.1 + dir * v, 1 - S(v, 0.86, 1), v * 8 + j, `a${(i + j) % 4}`);
    }
  }
  // three long soft breaths of the wind through them
  for (let i = 0; i < 3; i++) {
    const v = W(u, 0.02 + i * 0.07, 0.6 + i * 0.08);
    if (v <= 0 || v >= 1) continue;
    const wy = y - 60 - i * 104;
    const hx = x + z.w / 2 + dir * (ease(v) * 1.1 - 0.5) * z.w;
    const pts = Array.from({ length: 18 }, (_, k) => [hx - dir * (17 - k) * 13, wy + Math.sin(k * 0.2 + i * 2) * 5]);
    faded(ctx, sinp(v) * 0.5, () => brush(ctx, pts, (q) => 5 * Math.sin(Math.PI * (0.04 + q * 0.92)), '#fff4d8'));
  }
  puffs(ctx, x + z.w / 2, y, z.w * 0.3, W(u, 0.36, 0.86), [FALLS[0][0], FALLS[0][1], FALLS[1][1]], 3);
  // and the last one of all, in no hurry
  if ((z.step ?? 0) === (z.of ?? 5) - 1) {
    const v = W(u, 0.1, 1);
    const a = v * 11;
    put(ctx, 1 - S(u, 0.93, 1), N.leafPiece('a2'), x + z.w / 2 + Math.sin(a) * 34, mix(y - 190, y - 12, v) - Math.abs(Math.cos(a)) * 8, Math.cos(a) * 0.9, 1.7);
  }
}

// ---------- Hush ----------
const clockAt = (z, x, y) => [x + sideOfHer(z) * 92, y - 97];
function clockStem(ctx, z, x, y, cx, cy, al, time) {
  const s = sideOfHer(z);
  vine(ctx, line([x + s * 70, y], [x + s * 62, y - 50], [cx + s * 6, cy + 46], [cx, cy]), (u) => 5.4 - u * 1.6, undefined, al);
  for (const [k, r] of [[-1, -1.25], [1, 1.15], [1, 1.75]]) put(ctx, al, N.leafPiece('g'), x + s * 70 + k * 13, y - 9 + (r > 1.5 ? 5 : 0), r + Math.sin(time * 1.6 + r) * 0.05, 1.2);
}
function hushWarn(ctx, z, x, y, p, time) {
  const s = sideOfHer(z);
  const g = springy(W(p, 0.02, 0.34));
  const [cx0, cy0] = clockAt(z, x, y);
  const last = S(p, 0.74, 1);
  const cx = cx0 + Math.sin(time * 1.5) * 3 - s * last * 6;
  const cy = mix(y - 12, cy0, Math.min(1.06, g));
  if (g > 0.02) {
    clockStem(ctx, z, x, y, cx, cy, 1, time);
    // (it shivers: it knows what's coming)
    glow(ctx, cx, cy, N.CLOCK * 1.9, '#ffffff', 0.28 * g);
    put(ctx, 1, N.clockPiece(), cx + Math.sin(time * 34) * 0.8 * last, cy, Math.sin(time * 1.1) * 0.08, Math.min(1.08, g) * (1 - 0.05 * last));
  }
  // she draws a breath: the air goes in to her, long and soft, from over the room
  const [mx, my] = [x + s * 16, y - 102];
  for (let i = 0; i < 5; i++) {
    const v = loop(time * 0.42 + i / 5);
    const a = [-0.2, 0.35, 0.8, -0.65, 0.1][i] + (i % 2 ? Math.PI : 0);
    const pts = Array.from({ length: 14 }, (_, k) => {
      const d = (1 - v) * 240 + 34 + k * 5.4;
      const b = a + Math.sin(d * 0.02 + i) * 0.16;
      return [mx + Math.cos(b) * d, my + Math.sin(b) * d * 0.55];
    });
    faded(ctx, sinp(v) * 0.45 * S(p, 0.3, 0.55) * (1 - S(p, 0.94, 1)), () => brush(ctx, pts, (q) => 4.6 * Math.sin(Math.PI * (0.06 + q * 0.88)), '#fffdf2'));
  }
  // a seed or two can't wait
  for (let i = 0; i < 3; i++) {
    const v = W(p, 0.42 + i * 0.16, 0.86 + i * 0.16);
    if (v > 0 && v < 1) put(ctx, sinp(v), N.fluffPiece(), cx + s * (20 + v * 60) + Math.sin(v * 8) * 8, cy - 26 - v * 40, Math.sin(v * 9) * 0.3, 0.85);
  }
  say(ctx, 'hush...', x - s * 92, y - 62 + Math.sin(time * 2) * 2, 24, W(p, 0.5, 0.8), 0);
}
// (its stalk stands behind everybody; its seeds and her breath go over them)
function hushBehind(ctx, z, x, y, u, e, fade, time) {
  const s = sideOfHer(z);
  const [cx, cy] = clockAt(z, x, y);
  // puff: the stalk bends away from her and comes back bare
  const bend = twang(u, 7, 3) * 24;
  const bx = cx + s * bend;
  const gone = S(u, 0.7, 0.95);
  clockStem(ctx, z, x, y, bx, cy + Math.abs(bend) * 0.2, 1 - gone, time);
  const off = S(u, 0, 0.08);
  put(ctx, (1 - off) * 0.9, N.clockPiece(), cx + s * off * 20, cy, 0, 1 + off * 0.5);
  put(ctx, (1 - gone) * S(u, 0.01, 0.06), N.barePiece(), bx, cy + Math.abs(bend) * 0.2, 0, 1.1);
}
function hushHit(ctx, z, x, y, u) {
  const [cx, cy] = clockAt(z, x, y);
  // her breath, rolling out both ways over the room: three long strokes a side, gone as soon as you've seen them
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
    const v = W(u, 0.01 + i * 0.05, 0.55 + i * 0.06);
    if (v <= 0 || v >= 1) continue;
    const hx = cx + sd * (30 + ease(v) * 560);
    const pts = Array.from({ length: 20 }, (_, k) => [hx - sd * (19 - k) * 13, cy - 70 + i * 74 + Math.sin(k * 0.17 + i * 2 + v) * 8]);
    faded(ctx, sinp(v) * 0.5, () => brush(ctx, pts, (q) => 6.4 * Math.sin(Math.PI * (0.04 + q * 0.92)), '#fffdf2'));
  }
  // and every seed of it away on its own umbrella, over everybody
  const M = 40;
  for (let i = 0; i < M; i++) {
    const h = hash(i * 3.3);
    const v = W(u, h * 0.05, 0.78 + hash(i * 1.7) * 0.22);
    if (v <= 0 || v >= 1) continue;
    const a = i * 2.39996;
    const r0 = Math.sqrt((i + 0.5) / M) * N.CLOCK;
    const sx = cx + Math.cos(a) * r0;
    const sy = cy + Math.sin(a) * r0;
    const tx = ((i * 0.618) % 1) * (VW + 80) - 40;
    const ty = y - 24 - hash(i * 5.9) * 250;
    const q = ease(v);
    const px = mix(sx, tx, q) + Math.sin(v * 7 + i) * 9 * v;
    const py = mix(sy, ty, q) - sinp(v) * 26 + easeIn(v) * 30;
    put(ctx, Math.min(1, v * 14) * (1 - S(v, 0.74, 1)), N.fluffPiece(), px, py, Math.sin(v * 8 + i) * 0.32 + (tx > sx ? 0.5 : -0.5) * (1 - v), 0.86 + h * 0.5);
  }
}

// ---------- Sing Her to Sleep ----------
const BELLH = 88;
const SK = 0.84;
// the bluebell on its stalk, up from behind the stone and over; (swing) the bell's, `lit` the light in it, `droop` 0..1;
// `side` the side its stalk is on (away from her, so it's never over her face)
function bluebell(ctx, x0, y, g, swing, lit, droop, al, time, side) {
  if (g <= 0.02 || al <= 0.01) return;
  ctx.save();
  ctx.translate(x0, 0);
  ctx.scale(side, 1);
  const x = 0;
  const h = BELLH * g * (1 - droop * 0.34);
  const tx = x + droop * 22;
  const ty = y - h;
  vine(ctx, line([x + 27, y - 4], [x + 36, y - h * 0.8], [x + 20 + droop * 20, y - h * 1.34], [tx, ty], 20), (u) => 4.4 - u * 1.8, undefined, al);
  put(ctx, al, N.leafPiece('g'), x + 37, y - h * 0.42, 0.9 + Math.sin(time * 1.5) * 0.06, 1.15 * g);
  put(ctx, al, N.leafPiece('g'), x + 22, y - h * 0.3, -0.8 + Math.sin(time * 1.7) * 0.06, 0.95 * g);
  if (lit > 0.02) glow(ctx, tx, ty + 18, 30, HONEY[1], 0.5 * lit * al);
  put(ctx, al, N.bellPiece(0), tx, ty, swing, 1.08 * g);
  put(ctx, al * lit, N.bellPiece(1), tx, ty, swing, 1.08 * g);
  ctx.restore();
}
// the note cut in the stone, lit
const cutNote = (ctx, x, y, lit, al) => {
  put(ctx, al, N.cutNotePiece(0), x, y, 0, SK);
  put(ctx, al * lit, N.cutNotePiece(1), x, y, 0, SK);
};
function stoneWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const last = S(p, 0.8, 1);
  const g = springy(W(p, 0, 0.16));
  faded(ctx, 0.5 * S(p, 0, 0.1), () => floorRing(ctx, x, y, r, 1, 1, [CREAM[0], CREAM[2], CREAM[3]], 3));
  floorRing(ctx, x, y, r, p, 1, RINGH, 4.6);
  put(ctx, Math.min(1, g), N.stonePiece(), x, y, 0, SK * (0.8 + 0.2 * Math.min(1.1, g)), SK * Math.min(1.1, g));
  cutNote(ctx, x, y, p, Math.min(1, g));
  // what light there is in the bell falls on the stone
  faded(ctx, 0.3 * p, () => {
    const c = ctx.createLinearGradient(0, y - BELLH + 24, 0, y);
    c.addColorStop(0, rgbaH(HONEY[0], 0.9));
    c.addColorStop(1, rgbaH(HONEY[1], 0.15));
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - BELLH + 26);
    ctx.quadraticCurveTo(x - 22, y - 34, x - 28, y - 6);
    ctx.quadraticCurveTo(x, y + 4, x + 28, y - 6);
    ctx.quadraticCurveTo(x + 22, y - 34, x + 10, y - BELLH + 26);
    ctx.closePath();
    ctx.fill();
  });
  bluebell(ctx, x, y, Math.min(1.08, g), Math.sin(time * 1.7 + z.x) * 0.07 + last * Math.sin(time * 9) * 0.16, p, 0, 1, time, awayOf(z));
  for (let i = 0; i < 3; i++) {
    const v = loop(time * 0.4 + i / 3 + (z.x % 7) * 0.1);
    put(ctx, sinp(v) * S(p, 0.12, 0.3), i % 2 ? N.notePiece(1) : N.pairPiece(1), x + (i - 1) * 20 + Math.sin(v * 6 + i * 2) * 6, y - 22 - v * 52, Math.sin(v * 5 + i) * 0.25, 0.62);
  }
  pointer(ctx, x - 2, y - BELLH - 30, Math.PI / 2, loop(time * 0.9), S(p, 0.12, 0.3) * 1.2, 'a0', 22, 1.15);
}
function stoneHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const bye = S(u, 0.8, 1);
  if (z.sung) {
    // ding: it swings right over, and the sound goes out of it either side in soft rounds
    const sw = twang(u * 1.6, 9, 1.5) * 0.75;
    put(ctx, 1 - bye, N.stonePiece(), x, y, 0, SK);
    cutNote(ctx, x, y, 1 - S(u, 0.5, 0.9), 1 - bye);
    for (let k = 0; k < 2; k++) ripple(ctx, x, y, r * (0.8 + 1.3 * ease(W(u, k * 0.1, k * 0.1 + 0.5))), W(u, k * 0.1, k * 0.1 + 0.5), k ? RINGR : RINGH, 4);
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
      const v = W(u, 0.02 + k * 0.09, 0.4 + k * 0.1);
      if (v <= 0 || v >= 1) continue;
      const R = 20 + ease(v) * 34;
      const pts = Array.from({ length: 13 }, (_, i) => {
        const a = (sd > 0 ? 0 : Math.PI) + (i / 12 - 0.5) * 1.3;
        return [x + Math.cos(a) * R, y - BELLH + 18 + Math.sin(a) * R];
      });
      faded(ctx, (1 - v) * 0.95, () => {
        brush(ctx, pts, (q) => 5.6 * Math.sin(Math.PI * (0.06 + q * 0.88)), HONEY[3]);
        brush(ctx, pts, (q) => 3.2 * Math.sin(Math.PI * (0.08 + q * 0.84)), HONEY[0]);
      });
    }
    bluebell(ctx, x, y, 1, sw, 1 - S(u, 0.5, 0.9), 0, 1 - bye, time, awayOf(z));
    for (let i = 0; i < 6; i++) {
      const v = W(u, 0.02 + i * 0.03, 0.74 + i * 0.03);
      if (v <= 0 || v >= 1) continue;
      const a = -Math.PI * (0.1 + 0.8 * (i / 5));
      put(ctx, Math.min(1, v * 8) * (1 - S(v, 0.6, 1)), i % 2 ? N.notePiece(i % 3) : N.pairPiece(i % 3), x + Math.cos(a) * ease(v) * 74, y - 44 + Math.sin(a) * ease(v) * 46 + easeIn(v) * 12, Math.sin(v * 7 + i) * 0.4, 0.82);
    }
    // the line they sang, floating up over it
    const tx = band(u, 0.05, 0.16, 0.78, 1);
    if (z.text && tx > 0.01) {
      ctx.save();
      ctx.globalAlpha *= tx;
      ctx.font = 'italic 700 15px Alegreya, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const ty = y - BELLH - 34 - ease(W(u, 0.05, 1)) * 12;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4.4;
      ctx.strokeStyle = '#2c4020';
      ctx.strokeText(z.text, x, ty);
      ctx.fillStyle = '#fffbe6';
      ctx.fillText(z.text, x, ty);
      ctx.restore();
    }
    return;
  }
  // missed: the light goes out of it and it hangs its head; one drop falls off the end
  const dr = ease(W(u, 0.04, 0.4));
  put(ctx, 1 - bye, N.stonePiece(), x, y, 0, SK);
  cutNote(ctx, x, y, 1 - S(u, 0, 0.14), 1 - bye);
  bluebell(ctx, x, y, 1, dr * 0.3 + twang(Math.max(0, u - 0.06) * 1.6, 6, 2.4) * 0.16, 1 - S(u, 0, 0.16), dr, 1 - bye, time, awayOf(z));
  const v = W(u, 0.4, 0.66);
  if (v > 0 && v < 1) {
    const dx = x + awayOf(z) * 26;
    const dy = mix(y - BELLH * 0.66 + 30, y - 4, easeIn(v));
    brush(ctx, [[dx, dy - 8], [dx, dy - 3], [dx, dy]], (q) => 1 + q * 5, '#4a6c9c');
    brush(ctx, [[dx, dy - 6], [dx, dy - 3], [dx, dy - 0.5]], (q) => 0.4 + q * 3.2, '#cfe8fa');
  }
  ripple(ctx, x + awayOf(z) * 26, y, 4 + 22 * ease(W(u, 0.66, 0.92)), W(u, 0.66, 0.92), ['#ffffff', '#cfe8fa', '#7898c0'], 2.4);
}

export const AL_FX = {
  alPat: { warn: patWarn, hit: patHit },
  alSeed: { warn: seedWarn, hit: seedHit },
  alLeaf: { warn: leafWarn, hit: leafHit },
  alNote: { warn: noteWarn, hit: noteHit },
  alRing: { warn: ringWarn, hit: ringHit },
  alRoot: { warn: rootWarn, hit: rootHit },
  alBramble: { warn: brambleWarn, hit: brambleHit, behind: brambleBehind },
  alEmbrace: { warn: embraceWarn, hit: embraceHit },
  alLast: { warn: lastWarn, hit: lastHit },
  alHush: { warn: hushWarn, hit: hushHit, behind: hushBehind },
  alStone: { warn: stoneWarn, hit: stoneHit },
};
// How long each landing plays (s): world/bossfight.js LOOK_HOLD has the same.
export const AL_HOLD = { alPat: 1.4, alSeed: 1.4, alLeaf: 1.5, alNote: 1.4, alRing: 1.3, alRoot: 1.2, alBramble: 0.7, alEmbrace: 1.6, alLast: 1.5, alHush: 2, alStone: 1.8 };
export const AL_OWN_WARN = Object.keys(AL_FX);
