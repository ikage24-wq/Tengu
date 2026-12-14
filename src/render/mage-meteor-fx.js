// Meteor Bonk's effects (world/meteor.js; its clock data/meteor.js), made from scratch 2026-12-13 on
// the heat field (render/field-fx.js):
//   the ring    a cute summoning circle flat in the sky (2026-12-14): two rings, drops of fire running
//               round between them, a ring pulsing outward, one more ring for every step the cast
//               is held; the spot it will land on lit on the floor below;
//   the meteor  a round stone with a face, waiting in the circle and getting crosser with every step
//               held (sleepy, woken, cross, furious), then falling wrapped in a drop of fire, its tail
//               streaming up behind it into the ring;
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

// ---- The summoning circle in the sky ---- (`x, y` the spot on the floor; the circle `f.dy` above it)
// The player, 2026-12-14: "needs a cute summon circle and a cute metoer that grows angrier based on
// hold". A flat circle seen from below: a see-through warm floor of light, a fat outer ring and a
// thin inner one, little drops of fire running round between them, a ring pulsing outward, and one
// more ring popping on outside for every step the cast is held, a bead running round each. The
// meteor waits in the middle of it, looking down, and gets crosser with every step (stone()).
function skyRing(ctx, f, x, y, u, seed) {
  const cy = y + (f.dy ?? -150);
  // (Knocked out of the cast, or the meteor gone: it shrinks away.)
  const fizz = f.fizzle != null ? smooth((u - f.fizzle) / 0.35) : 0;
  const since = u - (f.drop ?? 0.4); // since the meteor left
  const shut = since > 0 ? smooth(seg(since, (f.fall ?? 0.46) * 0.6, (f.fall ?? 0.46) + 0.55)) : 0;
  const live = (1 - fizz) * (1 - shut);
  if (live <= 0.01) return;
  const lv = f.lv ?? [];
  // The spot below: a pool of light and a ring closing in on it as the drop nears.
  const near = since > 0 ? clamp01(since / (f.fall ?? 0.46)) : 0;
  pool(ctx, x, y, 34 + 10 * lv.length, 0.5 * smooth(u / 0.2) * live * (1 - near), FIRE);
  if (since > 0 && near < 1) ring(ctx, x, y, 50 * (1 - 0.6 * near), 50 * 0.22 * (1 - 0.6 * near), 1.4, 0.8 * live, FIRE);
  const open = outBack(clamp01(u / 0.26), 1.7) * (1 - 0.35 * (fizz + shut));
  if (open <= 0.02) return;
  const R = HOOP * open;
  const flare = since > 0 ? 1 - smooth(since / 0.3) : 0;
  // Its floor of light, see-through, a touch brighter as the meteor leaves.
  field(ctx, [[x, cy, R * 0.98, 0.24 + 0.22 * flare, R * 0.98 * FLAT]], FIRE, 0.6 * live, 'glass');
  ring(ctx, x, cy, R, R * FLAT, 3, live, FIRE);
  ring(ctx, x, cy, R * 0.66, R * 0.66 * FLAT, 1.5, 0.75 * live, FIRE);
  // (a ring pulsing outward from it, over and over)
  const pulse = (u * 0.9) % 1;
  ring(ctx, x, cy, R * (1 + 0.3 * pulse), R * (1 + 0.3 * pulse) * FLAT, 1.6 * (1 - pulse) + 0.3, 0.55 * (1 - pulse) * live, FIRE);
  // Little drops of fire running round between the two rings, fatter on the near side.
  const drops = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + u * 1.6;
    const nearSide = Math.sin(a) * 0.5 + 0.5;
    const dx = x + Math.cos(a) * R * 0.83;
    const dy = cy + Math.sin(a) * R * 0.83 * FLAT;
    const r = (2.6 + 1.8 * nearSide) * open;
    drops.push([dx, dy, r, 0.56], [dx - Math.sin(a) * -r * 0.9, dy - Math.cos(a) * r * 0.3 * FLAT - r * 0.2, r * 0.6, 0.4]);
  }
  field(ctx, drops, FIRE, live, 'glass');
  // One more ring for every step held: each pops on, and a bead runs round it.
  lv.forEach((t0, i) => {
    const v = u - t0;
    if (v <= 0) return;
    const pop = outBack(clamp01(v / 0.24), 2.4);
    const Rk = (HOOP + STEP * (i + 1)) * pop * (1 - 0.35 * (fizz + shut));
    ring(ctx, x, cy, Rk, Rk * FLAT, 2.4, 0.9 * live, FIRE);
    const a = (i % 2 ? -1 : 1) * u * (2.2 - 0.3 * i) + i * 2;
    field(ctx, [[x + Math.cos(a) * Rk, cy + Math.sin(a) * Rk * FLAT, 4.4, 0.62], [x - Math.cos(a) * Rk, cy - Math.sin(a) * Rk * FLAT, 3.2, 0.5]], FIRE, live, 'glass');
    // (the pop's own little ring flying off)
    if (v < 0.4) ring(ctx, x, cy, Rk * (1 + 0.25 * v / 0.4), Rk * (1 + 0.25 * v / 0.4) * FLAT, 1.2, 0.6 * (1 - v / 0.4) * live, FIRE);
  });
  // (Drops of fire drawn up off the floor into it while it's held open.)
  for (let i = 0; i < 4; i++) {
    const q = (u * 0.9 + i / 4 + seed) % 1;
    const sx = (rnd(seed, i + 7) - 0.5) * 2;
    bead(ctx, x + sx * (30 + 20 * (1 - q)), lerp(y - 8, cy + 6, q), 2 * Math.sin(Math.PI * q) ** 0.7 * live * (since > 0 ? 0 : 1), 1, FIRE);
  }
  // The meteor waiting in it: it peeks out as the circle opens, bobs there, and gets crosser (and a
  // little bigger, hotter and shakier) with every step held. Gone from here the moment it drops.
  if (since <= 0 && fizz < 0.5) {
    const last = lv.length ? u - lv[lv.length - 1] : 9;
    const bump = lv.length ? 1 + 0.22 * Math.sin(Math.PI * clamp01(last / 0.28)) * (1 - clamp01(last / 0.28)) * 2 : 1;
    const mood = lv.length;
    const peek = outBack(seg(u, 0.14, 0.4), 1.8) * (1 - fizz * 2);
    const Rs = 11.5 * (1 + 0.2 * mood) * peek * bump;
    const shake = mood >= 2 ? Math.sin(u * (26 + 10 * mood)) * (0.5 + 0.5 * (mood - 2)) : 0;
    const my = cy + 2 + Math.sin(u * 3.2) * 1.6;
    field(ctx, [[x + shake, my + Rs * 0.2, Rs * 1.45, 0.3 + 0.08 * mood]], FIRE, 0.9 * live, 'glass');
    stone(ctx, x + shake, my, Rs, 0, mood, u);
  }
}

// ---- The meteor ---- (falls from `f.dy` above the spot to it, over the effect's whole life `p`)
// The meteor itself: a round stone with a face. `mood` 0 to 3, the steps the cast was held:
//   0 sleepy and pleased (shut smiling eyes, a little smile, rosy cheeks)
//   1 woken up (round eyes, a small "o")
//   2 cross (brows down, a pout, cheeks puffed, the stone warming)
//   3 furious (brows hard down, glaring, mouth wide open shouting, the stone glowing hot, steam
//     puffing off its head). Never the red vein mark.
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
function stone(ctx, x, y, R, spin, mood = 0, u = 0) {
  if (R <= 0.6) return;
  const hot = clamp01(mood / 3);
  const body = mix(STONE, [226, 84, 70], hot * 0.8);
  const hi = mix(STONE_HI, [255, 170, 110], hot * 0.8);
  const ink = `rgb(${STONE_INK})`;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(0, 0, R + 1.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = `rgb(${body})`;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.fill();
  // (lit from below by its own fire)
  ctx.fillStyle = `rgb(${hi})`;
  ctx.beginPath();
  ctx.arc(0, R * 0.16, R * 0.84, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.arc(0, -R * 0.14, R * 0.86, 0.8 * Math.PI, 0.2 * Math.PI, true);
  ctx.fill();
  // (two dimples on its brow)
  ctx.fillStyle = ink;
  for (const [a, d, r] of [[spin - 2.2, 0.62, 0.12], [spin - 0.7, 0.66, 0.09]]) {
    ctx.beginPath();
    ctx.arc(Math.cos(a) * R * d, Math.sin(a) * R * d, R * r, 0, TAU);
    ctx.fill();
  }
  // Cheeks: rosy, and puffed out when it's cross.
  const puff = mood >= 2 ? 1.25 + 0.08 * Math.sin(u * 9) : 1;
  ctx.fillStyle = `rgba(255, ${150 - 40 * hot}, ${150 - 60 * hot}, ${0.55 + 0.25 * hot})`;
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sd * R * 0.56, R * 0.34, R * 0.17 * puff, R * 0.12 * puff, 0, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = Math.max(1, R * 0.11);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const ex = R * 0.34;
  const ey = R * 0.06;
  for (const sd of [-1, 1]) {
    if (mood <= 0) {
      // shut, smiling: two little arches
      ctx.beginPath();
      ctx.arc(sd * ex, ey + R * 0.08, R * 0.15, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else {
      // open: a round eye with a shine, narrowed from above as it gets crosser
      const er = R * (mood === 1 ? 0.15 : 0.14);
      ctx.beginPath();
      ctx.arc(sd * ex, ey, er, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sd * ex - er * 0.3, ey - er * 0.3, er * 0.36, 0, TAU);
      ctx.fill();
      ctx.fillStyle = ink;
      if (mood >= 2) {
        // the brow: down toward the middle, lower and steeper when furious
        const drop = mood >= 3 ? 0.2 : 0.1;
        ctx.lineWidth = Math.max(1.2, R * (mood >= 3 ? 0.16 : 0.13));
        ctx.beginPath();
        ctx.moveTo(sd * (ex + R * 0.22), ey - R * (0.3 + drop * 0.2));
        ctx.lineTo(sd * (ex - R * 0.2), ey - R * (0.12 - drop));
        ctx.stroke();
        ctx.lineWidth = Math.max(1, R * 0.11);
      }
    }
  }
  // The mouth.
  const mY = R * 0.5;
  ctx.beginPath();
  if (mood <= 0) {
    ctx.arc(0, mY - R * 0.1, R * 0.14, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  } else if (mood === 1) {
    ctx.arc(0, mY, R * 0.09, 0, TAU);
    ctx.stroke();
  } else if (mood === 2) {
    // a pout: a small arch turned down
    ctx.arc(0, mY + R * 0.12, R * 0.15, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    // shouting: wide open, its tongue showing
    const open = 0.2 + 0.035 * Math.sin(u * 22);
    ctx.ellipse(0, mY + R * 0.02, R * 0.21, R * open, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgb(255, 150, 140)';
    ctx.beginPath();
    ctx.ellipse(0, mY + R * (open - 0.04), R * 0.12, R * 0.07, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // Furious: round puffs of steam off its head, one after another.
  if (mood >= 3) {
    for (let i = 0; i < 2; i++) {
      const q = (u * 1.8 + i * 0.5) % 1;
      const sd = i ? 1 : -1;
      bead(ctx, x + sd * R * (0.55 + 0.5 * q), y - R * (0.9 + 0.9 * q), R * 0.2 * Math.sin(Math.PI * q) ** 0.6, 0.9, FIRE);
    }
  }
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
  // (its face stays the right way up as it falls, as cross as the hold left it)
  stone(ctx, x, my, R * 0.9 * out, 0, f.lvl ?? Math.round((size - 1) / 0.2), u + 5);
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
