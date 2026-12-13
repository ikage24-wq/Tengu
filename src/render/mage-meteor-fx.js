// Meteor Bonk's effects (world/meteor.js; its clock data/meteor.js), made from scratch 2026-12-13 on
// the heat field (render/field-fx.js):
//   the ring    a hoop of liquid fire pouring itself round a hole in the sky, a bead running ahead
//               of it; the hole a slow whirlpool of light; a bigger hoop outside it for every step
//               the cast is held; the spot it will land on lit on the floor below;
//   the meteor  a round stone, eyes screwed shut, wrapped in a drop of fire, its tail streaming up
//               behind it into the ring;
//   the boom    it splashes like a drop into a pond: a wave of fire rolling out along the floor to
//               both sides as far as the blast reaches, a crown of fat drops thrown up, a ball of
//               fire that rises on a stalk and rolls over into a smoke ring, pebbles hopping away;
//   the crater  a bed of coals cooling from its rim in, three little flames dancing on it.
import { TAU, clamp01, lerp, seg, smooth, outCubic, outBack, rnd, FIRE, field, soft, pool, ring, bead, lick } from './field-fx.js';

const HOOP = 46; // the first hoop's half width (px); each held step adds one `STEP` wider
const STEP = 15;
const FLAT = 0.3; // how flat the ring lies, seen from below and the side
const STONE = [150, 84, 96];
const STONE_HI = [206, 132, 122];
const STONE_INK = [104, 52, 78];

// ---- The ring in the sky ---- (`x, y` the spot on the floor; the ring `f.dy` above it)
function skyRing(ctx, f, x, y, u, seed) {
  const cy = y + (f.dy ?? -150);
  // (Knocked out of the cast: everything lets go and drips away.)
  const fizz = f.fizzle != null ? smooth((u - f.fizzle) / 0.35) : 0;
  const since = u - (f.drop ?? 0.4); // since the meteor left
  const shut = since > 0 ? smooth(seg(since, (f.fall ?? 0.46) * 0.6, (f.fall ?? 0.46) + 0.55)) : 0;
  const live = (1 - fizz) * (1 - shut);
  if (live <= 0.01) return;
  // The spot below: a pool of light and a ring closing in on it as the drop nears.
  const near = since > 0 ? clamp01(since / (f.fall ?? 0.46)) : 0;
  pool(ctx, x, y, 34 + 10 * (f.lv?.length ?? 0), 0.5 * smooth(u / 0.2) * live * (1 - near), FIRE);
  if (since > 0 && near < 1) ring(ctx, x, y, 50 * (1 - 0.6 * near), 50 * 0.22 * (1 - 0.6 * near), 1.4, 0.8 * live, FIRE);
  // The hole: a whirlpool of light, two arms turning.
  const open = smooth(seg(u, 0.12, 0.38));
  if (open > 0) {
    const blobs = [];
    const flare = since > 0 ? 1 - smooth(since / 0.3) : 0;
    blobs.push([x, cy, HOOP * 0.62 * open * (1 + 0.2 * flare), 0.36 + 0.3 * flare, HOOP * 0.62 * FLAT * open * (1 + 0.2 * flare)]);
    for (let k = 0; k < 2; k++) {
      for (let j = 0; j < 12; j++) {
        const s = j / 11;
        const a = u * 3.2 + k * Math.PI + s * 2.4;
        const rr = HOOP * 0.62 * (0.15 + 0.7 * s) * open;
        blobs.push([x + Math.cos(a) * rr, cy + Math.sin(a) * rr * FLAT, 7 * (1 - 0.5 * s) * open, 0.18, 3.4 * (1 - 0.4 * s) * open]);
      }
    }
    field(ctx, blobs, FIRE, 0.75 * live);
  }
  // The hoops: the first pours itself round from the far side; one more for each step held.
  const hoops = [[0, HOOP], ...(f.lv ?? []).map((t0, i) => [t0, HOOP + STEP * (i + 1)])];
  const blobs = [];
  hoops.forEach(([t0, R], i) => {
    const v = u - t0;
    if (v <= 0) return;
    const round = i ? 1 : smooth(v / 0.3);
    const pop = i ? outBack(v / 0.22, 2.4) : 1;
    const n = Math.round(R * 1.15);
    const spin = (i % 2 ? -1 : 1) * u * (1.1 - 0.15 * i);
    for (let j = 0; j < n; j++) {
      const s = j / n;
      if (s > round) break;
      const a = -Math.PI / 2 + (i % 2 ? -1 : 1) * s * TAU;
      // (fat beads of fire travelling round it, the hoop swelling where each one is)
      const fat = 1 + 0.2 * Math.sin(s * TAU * (3 + i) - spin * 4);
      const drip = fizz > 0 || shut > 0 ? (fizz + shut) * (18 + 26 * rnd(seed, j + i * 40)) * (0.4 + 0.6 * Math.max(0, Math.sin(a))) : 0;
      blobs.push([x + Math.cos(a) * R * pop, cy + Math.sin(a) * R * FLAT * pop + drip, (4.6 - 0.4 * i) * fat, 0.3 * live]);
    }
    // (the bead running at the head of the pour)
    if (!i && round < 1) {
      const a = -Math.PI / 2 + round * TAU;
      blobs.push([x + Math.cos(a) * R, cy + Math.sin(a) * R * FLAT, 8, 0.7]);
    }
  });
  field(ctx, blobs, FIRE);
  // (Drops of fire drawn up off the floor into it while it's held open.)
  for (let i = 0; i < 4; i++) {
    const q = (u * 0.9 + i / 4 + seed) % 1;
    const sx = (rnd(seed, i + 7) - 0.5) * 2;
    bead(ctx, x + sx * (30 + 20 * (1 - q)), lerp(y - 8, cy + 6, q), 2 * Math.sin(Math.PI * q) ** 0.7 * live * (since > 0 ? 0 : 1), 1, FIRE);
  }
}

// ---- The meteor ---- (falls from `f.dy` above the spot to it, over the effect's whole life `p`)
function stone(ctx, x, y, R, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = `rgb(${STONE_INK})`;
  ctx.beginPath();
  ctx.arc(0, 0, R + 1.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = `rgb(${STONE})`;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.fill();
  // (lit from below by its own fire)
  ctx.fillStyle = `rgb(${STONE_HI})`;
  ctx.beginPath();
  ctx.arc(0, R * 0.16, R * 0.84, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.arc(0, -R * 0.14, R * 0.86, 0.8 * Math.PI, 0.2 * Math.PI, true);
  ctx.fill();
  // (two dimples, turning with it)
  ctx.fillStyle = `rgb(${STONE_INK})`;
  for (const [a, d, r] of [[spin, 0.55, 0.17], [spin + 2.3, 0.5, 0.12]]) {
    ctx.beginPath();
    ctx.arc(Math.cos(a) * R * d, Math.sin(a) * R * d - R * 0.3, R * r, 0, TAU);
    ctx.fill();
  }
  // (its face: eyes screwed shut, braced for the bonk)
  ctx.strokeStyle = `rgb(${STONE_INK})`;
  ctx.lineWidth = Math.max(1, R * 0.11);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sd * R * 0.5, R * 0.02);
    ctx.lineTo(sd * R * 0.22, R * 0.16);
    ctx.lineTo(sd * R * 0.5, R * 0.3);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, R * 0.52, R * 0.13, 0, TAU);
  ctx.stroke();
  ctx.restore();
}
function meteor(ctx, f, x, y, p, u, seed) {
  const size = f.size ?? 1;
  const R = 15 * size;
  const fall = p * p * (0.4 + 0.6 * p); // slow out of the ring, then faster and faster
  const top = y + (f.dy ?? -150);
  const my = lerp(top, y - R * 0.8, fall);
  const out = outBack(u / 0.12, 1.8);
  const speed = 0.3 + 0.7 * p;
  // Its light running ahead of it on the floor.
  pool(ctx, x, y, R * (1.6 + 1.6 * p), 0.7 * p, FIRE);
  // The drop of fire round it, and the tail streaming up behind.
  const blobs = [];
  const L = (my - top + 26) * (0.5 + 0.5 * speed);
  for (let k = -1; k <= 1; k++) {
    for (let i = 1; i <= 12; i++) {
      const s = i / 12;
      const w = Math.sin(s * 6 - u * 22 + k * 2.1 + seed * 6) * R * 0.5 * s + k * R * 0.5 * (1 - s * 0.6);
      blobs.push([x + w, my - s * L, R * (0.92 - 0.6 * s) * out * (k ? 0.72 : 1), (k ? 0.24 : 0.36) * (1 - s) ** 0.5]);
    }
  }
  blobs.push([x, my + R * 0.25, R * 1.5 * out, 0.62], [x, my - R * 0.5, R * 1.3 * out, 0.4]);
  field(ctx, blobs, FIRE);
  stone(ctx, x, my, R * 0.9 * out, u * 5 + seed * 6);
  // (the fire's bright lip under it)
  ring(ctx, x, my + R * 0.75, R * 1.05 * out, R * 0.42 * out, 1.3, 0.85, FIRE, 0, 0.12 * Math.PI, 0.88 * Math.PI);
  for (let i = 0; i < 4; i++) {
    const q = (u * 2.6 + i / 4 + seed) % 1;
    bead(ctx, x + (i % 2 ? 1 : -1) * R * (0.9 + 0.8 * q), my - R - L * 0.7 * q, 2.1 * Math.sin(Math.PI * q) ** 0.7, 1, FIRE);
  }
}

// ---- The boom ---- (`f.r` how far the blast reaches; `f.lvl` the steps it was held)
function boom(ctx, f, x, y, u, seed) {
  const R = f.r ?? 90;
  const S = 0.9 + 0.12 * (f.lvl ?? 0);
  // The floor lit, and two rings racing out along it.
  pool(ctx, x, y, R * 1.5, 0.75 * (1 - smooth(seg(u, 0.15, 0.7))), FIRE);
  for (const [d, sc] of [[0, 1], [0.08, 0.7]]) {
    const k = outCubic((u - d) / 0.42);
    if (u > d) ring(ctx, x, y, R * (0.2 + 0.95 * k) * sc, R * 0.2 * (0.2 + 0.95 * k) * sc, 2.4 * (1 - k) + 0.3, 1 - smooth(seg(u - d, 0.2, 0.46)), FIRE);
  }
  const blobs = [];
  // The splash: a low dome that's gone in a blink.
  const dome = outBack(u / 0.08, 2) * (1 - smooth(seg(u, 0.06, 0.26)));
  blobs.push([x, y - 8 * S, 44 * S * dome, 0.62 * dome, 26 * S * dome]);
  // The wave: a roll of fire running out along the floor to both sides, as far as the blast reaches,
  // its crest curling over, sinking as it goes.
  const run = outCubic(u / 0.5);
  const sink = 1 - smooth(seg(u, 0.26, 0.62));
  for (const sd of [-1, 1]) {
    const wx = x + sd * R * (0.12 + 0.86 * run);
    for (let j = 0; j < 7; j++) {
      const s = j / 6;
      // (from the crest back to where it came from: tall at the front, a low skin behind)
      blobs.push([wx - sd * s * R * 0.5 * run, y - 5 - 9 * S * (1 - s) * sink, (15 - 8 * s) * S * (0.35 + 0.65 * sink), 0.4 * sink * (1 - 0.5 * s), (12 - 7 * s) * S * (0.35 + 0.65 * sink)]);
    }
    blobs.push([wx + sd * 2 * S, y - 19 * S * sink, 10 * S * (0.4 + 0.6 * sink), 0.44 * sink]);
  }
  // The crown: fat drops thrown up and out, each a teardrop, falling back.
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + ((i + 0.5) / 8 - 0.5) * 2.5 + (rnd(seed, i) - 0.5) * 0.2;
    const sp = (150 + 90 * rnd(seed, i + 9)) * S;
    const life = 0.5 + 0.2 * rnd(seed, i + 18);
    if (u >= life) continue;
    const big = (9.5 - 3 * Math.abs((i + 0.5) / 8 - 0.5) * 2) * S * (1 - u / life) ** 0.7 * smooth(u / 0.05);
    for (let j = 0; j < 3; j++) {
      const v = Math.max(0, u - j * 0.03);
      blobs.push([x + Math.cos(a) * sp * v, y - 10 + Math.sin(a) * sp * v + 420 * v * v, big * (1 - 0.26 * j), 0.6 - 0.14 * j]);
    }
  }
  // The ball: up out of the middle on a stalk, then rolling over into a ring that thins away.
  const rise = outCubic(seg(u, 0.04, 0.6));
  const by = y - (20 + 96 * rise) * S;
  const roll = smooth(seg(u, 0.3, 0.7));
  const gone = smooth(seg(u, 0.55, 1.05));
  const stalk = (1 - smooth(seg(u, 0.24, 0.6))) * smooth(u / 0.08);
  for (let j = 0; j < 7; j++) {
    const s = j / 6;
    blobs.push([x + Math.sin(s * 4 + u * 6) * 3 * s, lerp(y - 6, by, s), (17 - 7 * Math.sin(Math.PI * s)) * S * stalk, 0.17 * stalk]);
  }
  const capR = (26 + 12 * rise) * S;
  for (let j = 0; j < 12; j++) {
    const a = (j / 12) * TAU + u * 1.4;
    // (the ball's heart cools and opens as it rolls: its blobs move out to a ring)
    const d = capR * (0.25 + 0.75 * roll) * (1 + 0.5 * gone);
    blobs.push([x + Math.cos(a) * d, by + Math.sin(a) * d * 0.5, capR * (0.62 - 0.26 * roll) * (1 - 0.3 * gone), (0.17 + 0.1 * roll) * (1 - gone) * smooth(u / 0.1), capR * (0.5 - 0.2 * roll) * (1 - 0.3 * gone)]);
  }
  blobs.push([x, by, capR * 0.8 * (1 - 0.5 * roll), 0.3 * (1 - roll) * smooth(u / 0.1), capR * 0.6 * (1 - 0.5 * roll)]);
  field(ctx, blobs, FIRE);
  // Pebbles hopping away over the floor, one bounce each.
  for (let i = 0; i < 5; i++) {
    const sd = i % 2 ? 1 : -1;
    const far = R * (0.5 + 0.6 * rnd(seed, i + 30));
    const q = seg(u, 0.03, 0.7 + 0.2 * rnd(seed, i + 40));
    if (q <= 0 || q >= 1) continue;
    const hop = q < 0.6 ? Math.sin(Math.PI * (q / 0.6)) * 34 * S : Math.sin(Math.PI * ((q - 0.6) / 0.4)) * 10 * S;
    const px = x + sd * far * outCubic(q);
    const pr = (3.4 - 0.4 * i) * S * (1 - smooth(seg(q, 0.8, 1)));
    ctx.fillStyle = `rgb(${STONE_INK})`;
    ctx.beginPath();
    ctx.arc(px, y - 3 - hop, pr + 0.9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgb(${STONE_HI})`;
    ctx.beginPath();
    ctx.arc(px, y - 3 - hop, pr, 0, TAU);
    ctx.fill();
  }
  for (let i = 0; i < 6; i++) {
    const q = seg(u, 0.2 + i * 0.07, 0.8 + i * 0.1);
    if (q <= 0 || q >= 1) continue;
    bead(ctx, x + (rnd(seed, i + 50) - 0.5) * R * 1.4 + Math.sin(q * 5 + i) * 6, y - 20 - 90 * q * S, 2.2 * Math.sin(Math.PI * q) ** 0.7, 1, FIRE);
  }
}

// ---- The crater ---- (drawn on the floor, behind everyone)
function crater(ctx, f, x, y, u, seed) {
  const R = (f.r ?? 90) * 0.62;
  const life = f.dur ?? 2.4;
  const here = smooth(u / 0.12);
  const cool = smooth(seg(u, 0.5, life - 0.2));
  // The scorch: a soft dark mark that outlasts the coals a moment.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.16);
  soft(ctx, 0, 0, R * 1.25, STONE_INK, 0.34 * here * (1 - smooth(seg(u, life - 0.5, life))));
  ctx.restore();
  // The coals: bright in the middle, cooling from the rim in.
  const blobs = [];
  for (let i = 0; i < 9; i++) {
    const s = (i / 8 - 0.5) * 2;
    const edge = Math.abs(s);
    const k = clamp01(1 - cool * (0.5 + 1.1 * edge));
    blobs.push([x + s * R * 0.9, y - 1.5, 13 * (0.7 + 0.3 * rnd(seed, i)) * (0.5 + 0.5 * k), 0.4 * here * k * (1 - 0.3 * edge), 4.6 * (0.5 + 0.5 * k)]);
  }
  // Three little flames dancing on it, going out one by one.
  [[-0.5, 0.7], [0.08, 1], [0.56, 0.6]].forEach(([s, sc], i) => {
    const out = 1 - smooth(seg(u, 0.5 + i * 0.25, life - 0.5 + i * 0.12));
    lick(blobs, x + s * R, y - 3, 26 * sc * out, 6.5 * sc * out * here, u, rnd(seed, i + 3), 5, 1.4);
  });
  field(ctx, blobs, FIRE);
  for (let i = 0; i < 4; i++) {
    const q = (u * 0.5 + i / 4 + seed) % 1;
    bead(ctx, x + (rnd(seed, i + 12) - 0.5) * R * 1.5 + Math.sin(q * 5 + i) * 4, y - 6 - 46 * q, 1.7 * Math.sin(Math.PI * q) ** 0.7 * (1 - cool), 1, FIRE);
  }
}

// `p` 0 to 1 through the effect's life; its age in seconds is `f.t`.
export function drawMeteorFx(ctx, f, x, y, p) {
  const u = Math.max(0, f.t ?? p * (f.dur ?? 1));
  const seed = f.seed ?? 0.5;
  if (f.kind === 'mgring') skyRing(ctx, f, x, y, u, seed);
  else if (f.kind === 'mgrock') meteor(ctx, f, x, y, clamp01(p), u, seed);
  else if (f.kind === 'mgboom') boom(ctx, f, x, y, u, seed);
  else if (f.kind === 'mgcrater') crater(ctx, f, x, y, u, seed);
  else return false;
  return true;
}
