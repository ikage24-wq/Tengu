// Fireball Golf's effects (world/golf.js), remade from scratch 2026-12-13 (the player: "come up with
// something u made in ur own"), on the heat field (render/field-fx.js: liquid fire in the game's flat
// bands with an ink rim).
//
// The pieces, each made for the golf joke: the ball sizzling up on a tiny tee of light, a divot of
// fire as the staff clips it, the ball's comet tail bending with every bounce, a liquid splat and a
// lick of flame left on each landing, a round bonk on anything it bowls into, and the hole-out: a
// bloom of fire whose petals open and curl away, leaving a little flag standing in the embers.
import { GOLF } from '../data/golf.js';
import { cuteFace } from './face-fx.js';

import { TAU, clamp01, lerp, seg, smooth, outCubic, outBack, rnd, FIRE, field, soft, pool, ring as ringOf, bead as beadOf, streamer, lick } from './field-fx.js';

// (Golf keeps the crisp bands it was approved with; the softer look is the engine's default.)
const fire = (ctx, blobs, a = 1) => field(ctx, blobs, FIRE, a, true);
const ring = (ctx, x, y, rx, ry, w, a, E = FIRE, rot = 0, from = 0, to = TAU) => ringOf(ctx, x, y, rx, ry, w, a, E, rot, from, to, true);
const bead = (ctx, x, y, r, a = 1) => beadOf(ctx, x, y, r, a, FIRE, true);

// ---- The ball on its tee ----
// It sizzles up out of the floor onto a tiny tee of light as she steps up, a flame curling off it,
// and glows hotter as she winds up over it.
function teePeg(ctx, x, y, g, rot = 0) {
  if (g <= 0.05) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(g, g);
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.lineTo(-1, -2.2);
  ctx.quadraticCurveTo(-1.2, -3.6, -3.4, -4.6);
  ctx.lineTo(3.4, -4.6);
  ctx.quadraticCurveTo(1.2, -3.6, 1, -2.2);
  ctx.lineTo(1, 0);
  ctx.closePath();
  ctx.fillStyle = '#ffd772';
  ctx.fill();
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = '#e2664c';
  ctx.stroke();
  ctx.restore();
}
function tee(ctx, f, x, y, u) {
  const R = GOLF.r;
  const sd = f.seed ?? 0.5;
  const g = outBack(u / 0.26, 2.3);
  if (g <= 0) return;
  const hot = smooth(seg(u, GOLF.top - 0.08, GOLF.impact));
  const cy = y - (R + 3.6) * Math.min(1, g);
  pool(ctx, x, y, R * (2.5 + 1.4 * hot) * g, 0.42 + 0.22 * hot);
  teePeg(ctx, x, y, Math.min(1, g));
  const r = R * g;
  const blobs = [[x, cy, r * 1.24, 0.82], [x, cy + r * 0.1, r * (0.6 + 0.22 * hot), 0.42 + 0.3 * hot]];
  lick(blobs, x, cy - r * 0.25, 15 + 6 * hot, r * 0.72, u, sd, 5, 1.45);
  fire(ctx, blobs);
  // Its face (render/face-fx.js): calm on the tee, worried as she winds up, eyes screwed shut for the hit.
  // (it trembles more and more as the swing comes, and blinks across each change of face)
  const shiver = Math.sin(u * 46) * 0.9 * hot;
  cuteFace(ctx, x + shiver, cy + r * 0.1, r * 1.1, hot > 0.85 ? 'squeeze' : hot > 0.15 ? 'worried' : 'calm', u, '#8a2a1c', smooth(seg(g, 0.6, 1)), Math.abs(hot - 0.15) < 0.07 || (u % 1.3) < 0.07);
  for (let i = 0; i < 3; i++) {
    const q = (u * 0.85 + i / 3 + sd) % 1;
    bead(ctx, x + (rnd(sd, i) - 0.5) * 24 + Math.sin(q * 5 + i) * 2.4, y - 5 - q * 27, 1.7 * Math.sin(Math.PI * q) * g, 1);
  }
}

// ---- The tee shot: a divot of fire ----
// The staff clips it: a ring skims out over the floor, a fan of fire drops is scooped up after the
// ball and falls back, and the little tee flips away behind.
function divot(ctx, f, x, y, u) {
  const dir = f.dir || 1;
  const sd = f.seed ?? 0.5;
  pool(ctx, x, y, 22, 0.5 * (1 - smooth(seg(u, 0.1, 0.4))));
  const rk = outCubic(u / 0.26);
  ring(ctx, x, y, 5 + 22 * rk, (5 + 22 * rk) * 0.24, 1.7 * (1 - rk) + 0.3, 1 - smooth(seg(u, 0.1, 0.28)));
  const blobs = [];
  const flat = 1 - smooth(seg(u, 0.03, 0.2));
  if (flat > 0) blobs.push([x + dir * 4, y - 2, 12 * outBack(u / 0.06) * (0.5 + 0.5 * flat), 0.85 * flat, 5 * flat + 0.5]);
  for (let i = 0; i < 6; i++) {
    const a0 = -lerp(0.2, 1.25, (i + 0.5) / 6) + (rnd(sd, i) - 0.5) * 0.14;
    const sp = 80 + 70 * rnd(sd, i + 9);
    const life = 0.3 + 0.16 * rnd(sd, i + 20);
    const q = u / life;
    if (q >= 1) continue;
    const px = x + dir * Math.cos(a0) * sp * u;
    const py = Math.min(y - 1, y + Math.sin(a0) * sp * u + 300 * u * u);
    blobs.push([px, py, 4.8 * (1 - q) ** 0.8 * smooth(u / 0.04), 0.8 - 0.25 * q]);
  }
  // The swing's own flame: a crescent of fire on the staff's head, down through the ball and up
  // round into the finish, thinning out behind it.
  const hx = x - dir * 27;
  const hy = y - 15 - 7 * smooth(u / 0.16);
  const headAt = (e) => (e < 0 ? lerp(120, 328, Math.min(1, -e / 0.065) ** 1.4) : e < 0.05 ? lerp(120, 44, e / 0.05) : lerp(44, -100, outCubic((e - 0.05) / 0.11)));
  const sw = 1 - smooth(seg(u, 0.05, 0.13));
  if (sw > 0) {
    const a1 = Math.max(24, headAt(u));
    const a0 = headAt(u - 0.075);
    for (let j = 0; j <= 26; j++) {
      const k = j / 26;
      const wa = (lerp(a0, a1, k) * Math.PI) / 180;
      const c = Math.cos(wa);
      const len = 46 * (c < -0.05 ? Math.min(1, 13 / (46 * -c)) : 1) - 4;
      blobs.push([hx + dir * Math.sin(wa) * len, Math.min(y - 2, hy - c * len), (1.2 + 6 * k ** 0.8) * sw, 0.1 + 0.2 * k]);
    }
  }
  fire(ctx, blobs);
  const fa = 1 - smooth(seg(u, 0.3, 0.48));
  teePeg(ctx, x - dir * 46 * u, y - 2 - (130 * u - 300 * u * u), fa, -dir * u * 17);
}

// ---- The ball in flight ----
// A white-hot ball, its tail a river of fire down the very path it flew (so it bends with every
// bounce), two ribbons of light braided along it, beads shed behind, its light riding the floor.
function ball(ctx, f, x, y, u) {
  const R = GOLF.r;
  const sd = f.seed ?? 0.5;
  const dir = f.dir || 1;
  const ox = x - f.x;
  const oy = y - f.y;
  // Its path, newest first, a point every half step so the tail is one smooth body.
  const tr = f.trail ?? [];
  const raw = [[x, y]];
  for (let i = tr.length - 1; i >= 0; i--) {
    const p = [tr[i][0] + ox, tr[i][1] + oy];
    const z = raw[raw.length - 1];
    if (Math.hypot(p[0] - z[0], p[1] - z[1]) > 0.5) raw.push(p);
  }
  const pts = [];
  for (let i = 0; i < raw.length; i++) {
    pts.push(raw[i]);
    if (i < raw.length - 1) pts.push([(raw[i][0] + raw[i + 1][0]) / 2, (raw[i][1] + raw[i + 1][1]) / 2]);
  }
  const n = pts.length;
  const FULL = 32;
  let vx = dir;
  let vy = 0;
  if (n > 2) {
    const d = Math.hypot(pts[0][0] - pts[2][0], pts[0][1] - pts[2][1]) || 1;
    vx = (pts[0][0] - pts[2][0]) / d;
    vy = (pts[0][1] - pts[2][1]) / d;
  }
  // Its light on the floor under it, stronger the lower it flies.
  const b = f.s?.ball;
  if (b) {
    const gy = b.fy + (b.ty - b.fy) * (b.k ?? 0) + oy;
    const high = clamp01((gy - (y + R)) / 60);
    pool(ctx, x, gy, R * (2.8 - 0.8 * high), 0.5 * (1 - 0.65 * high));
  }
  const side = (i, k) => {
    const a = pts[Math.max(0, i - 1)];
    const c = pts[Math.min(n - 1, i + 1)];
    const d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    return [(-(c[1] - a[1]) / d) * k, ((c[0] - a[0]) / d) * k];
  };
  const blobs = [];
  for (let j = n - 1; j >= 1; j--) {
    const s = j / FULL;
    if (s >= 1) continue;
    const [nx, ny] = side(j, Math.sin(s * 6.5 - u * 13 + sd * 6) * 2.8 * s);
    blobs.push([pts[j][0] + nx, pts[j][1] + ny, R * 1.02 * (1 - s) ** 0.8 + 0.5, 0.34 - 0.1 * s]);
  }
  // (The ball itself: a touch long the way it's going, fat and low for a blink as it leaves the floor.)
  const kick = 1 - smooth(seg(f.k ?? 1, 0, 0.14));
  blobs.push([x - vx * 2.4, y - vy * 2.4 + kick * 1.5, R * (1.08 + 0.16 * kick), 0.5, R * (1.08 - 0.2 * kick)]);
  blobs.push([x + vx * 1.4, y + vy * 1.4 + kick * 1.5, R * (1.16 + 0.18 * kick), 0.72, R * (1.16 - 0.22 * kick)]);
  fire(ctx, blobs);
  // Two ribbons of light braided down the tail.
  if (n > 6) {
    for (const ph of [0, Math.PI]) {
      const line = [];
      for (let j = 1; j < n && j / FULL < 0.8; j++) {
        const s = j / FULL;
        const [nx, ny] = side(j, Math.sin(s * 10 - u * 17 + ph) * R * 0.62 * (1 - s) ** 0.6);
        line.push([pts[j][0] + nx, pts[j][1] + ny]);
      }
      streamer(ctx, line, 3, (s) => Math.sin(Math.PI * Math.min(1, s * 1.05)) ** 0.8);
    }
  }
  // Beads shed off the tail, drifting up and winking out.
  for (let i = 0; i < 5; i++) {
    const q = (u * 2.1 + i / 5 + sd) % 1;
    const j = Math.min(n - 1, Math.floor(2 + q * (FULL - 2)));
    if (j < 2 || j / FULL > 0.95) continue;
    const [nx, ny] = side(j, (i % 2 ? 1 : -1) * (4 + 7 * q));
    bead(ctx, pts[j][0] + nx, pts[j][1] + ny - 9 * q * q, 1.9 * Math.sin(Math.PI * q) ** 0.7, 1);
  }
  // (its face, screaming all the way)
  cuteFace(ctx, x, y, R * 1.1, 'scream', u, '#8a2a1c');
}

// ---- A bounce: the splat ----
// It lands like a drop of liquid fire: flat on the floor for a blink, a crown of round drops thrown
// up and falling back as they shrink, a ring skimming out, and a lick of flame left burning there.
function splat(ctx, f, x, y, u) {
  const dir = f.dir || 1;
  const sd = f.seed ?? 0.5;
  pool(ctx, x, y, 32, 0.55 * (1 - smooth(seg(u, 0.3, 0.7))));
  const rk = outCubic(u / 0.32);
  const rr = 6 + GOLF.splash * 1.15 * rk;
  ring(ctx, x, y, rr, rr * 0.23, 1.9 * (1 - rk) + 0.3, 1 - smooth(seg(u, 0.12, 0.34)));
  const blobs = [];
  const flat = 1 - smooth(seg(u, 0.04, 0.26));
  if (flat > 0) blobs.push([x, y - 2, 17 * outBack(u / 0.07) * (0.5 + 0.5 * flat), 0.9 * flat, 6.5 * flat + 0.5]);
  for (let i = 0; i < 7; i++) {
    const a0 = lerp(-2.75, -0.4, (i + 0.5) / 7) + (rnd(sd, i) - 0.5) * 0.2;
    const sp = 72 + 62 * rnd(sd, i + 9);
    const life = 0.4 + 0.2 * rnd(sd, i + 20);
    const q = u / life;
    if (q >= 1) continue;
    const px = x + Math.cos(a0) * sp * u + dir * 16 * u;
    const py = Math.min(y - 1, y + Math.sin(a0) * sp * u + 270 * u * u);
    blobs.push([px, py, 6.2 * (1 - q) ** 0.8 * smooth(u / 0.05), 0.8 - 0.25 * q]);
  }
  const burn = smooth(seg(u, 0.08, 0.2)) * (1 - smooth(seg(u, 0.4, 0.68)));
  if (burn > 0) {
    blobs.push([x, y - 2, 7.5 * burn, 0.72, 3.6 * burn]);
    lick(blobs, x, y - 2, 17 * burn, 5.4 * burn, u, sd, 4, 1.7);
  }
  fire(ctx, blobs);
  for (let i = 0; i < 4; i++) {
    const q = seg(u, 0.04 + 0.05 * i, 0.5 + 0.05 * i);
    if (q <= 0 || q >= 1) continue;
    bead(ctx, x + (rnd(sd, i + 40) - 0.5) * 40 + dir * 8 * q, y - 6 - 30 * q, 1.9 * Math.sin(Math.PI * q) ** 0.7, 1);
  }
}

// ---- Bowling into something: a bonk ----
// A round bloom on what it hits: one hot ball swelling, parting into a ring of soft lobes drifting off.
function bonk(ctx, f, x, y, u) {
  const dir = f.dir || 1;
  const sd = f.seed ?? 0.5;
  const rk = outCubic(u / 0.3);
  ring(ctx, x, y, 5 + 18 * rk, 5 + 18 * rk, 1.6 * (1 - rk) + 0.3, 1 - smooth(seg(u, 0.1, 0.32)));
  const fade = 1 - smooth(seg(u, 0.1, 0.42));
  const blobs = [[x, y, 11.5 * outBack(u / 0.09, 2.4) * fade ** 0.6, 0.9 * fade]];
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * TAU + sd * 6 + u * 1.5;
    const d = 17 * outCubic(u / 0.36);
    blobs.push([x + Math.cos(ang) * d + dir * 10 * u, y + Math.sin(ang) * d * 0.85 - 14 * u, 6.6 * smooth(u / 0.05) * (1 - smooth(seg(u, 0.1, 0.43))), 0.6]);
  }
  fire(ctx, blobs);
  for (let i = 0; i < 3; i++) {
    const q = seg(u, 0.03, 0.42);
    const ang = -0.6 - i * 0.9 + sd * 2;
    bead(ctx, x + Math.cos(ang) * 26 * q + dir * 6 * q, y + Math.sin(ang) * 24 * q, 1.8 * Math.sin(Math.PI * q) ** 0.7, 1);
  }
}

// ---- The hole-out: the big burst ----
// The little flag that stands up out of the embers when the fire has had its say.
function flag(ctx, x, y, dir, u) {
  const up = outBack(seg(u, 0.4, 0.62), 2.6);
  const gone = smooth(seg(u, 1.02, 1.19));
  const H = 31 * up * (1 - gone);
  if (H < 1.5) return;
  const sway = Math.sin(u * 7) * 0.8 * (1 - seg(u, 0.6, 1));
  const tx = x + sway;
  const ty = y - H;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#d8544e';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x, y - 1);
  ctx.quadraticCurveTo(x, y - H * 0.5, tx, ty);
  ctx.stroke();
  ctx.strokeStyle = '#ffd772';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(x, y - 1);
  ctx.quadraticCurveTo(x, y - H * 0.5, tx, ty);
  ctx.stroke();
  // The pennant: unfurls the way the ball flew, a wave running down it, its tip rounded.
  const open = outBack(seg(u, 0.52, 0.74), 2.2) * (1 - gone);
  if (open > 0.05) {
    const L = 15 * open;
    const wv = (s) => Math.sin(s * 4.4 - u * 9.5) * 1.7 * s;
    const top = [];
    const bot = [];
    for (let i = 0; i <= 8; i++) {
      const s = i / 8;
      const half = 4.8 * (1 - s) ** 0.9 + 0.7;
      top.push([tx + dir * L * s, ty + 4.6 - half + wv(s)]);
      bot.push([tx + dir * L * s, ty + 4.6 + half + wv(s)]);
    }
    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    for (const p of top) ctx.lineTo(p[0], p[1]);
    ctx.quadraticCurveTo(tx + dir * (L + 1.4), ty + 4.6 + wv(1), bot[8][0], bot[8][1]);
    for (let i = 8; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath();
    ctx.fillStyle = '#f4566e';
    ctx.fill();
    ctx.lineWidth = 0.8;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#c2325a';
    ctx.stroke();
    ctx.strokeStyle = '#ffd9c2';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i <= 5; i++) ctx[i === 1 ? 'moveTo' : 'lineTo'](tx + dir * L * (i / 8), ty + 3 + wv(i / 8));
    ctx.stroke();
  }
  bead(ctx, tx, ty - 0.5, 2 * (1 - gone), 1);
}
function burst(ctx, f, x, y, u) {
  const r = f.r ?? 80;
  const dir = f.dir || 1;
  const sd = f.seed ?? 0.5;
  pool(ctx, x, y, r * (0.6 + 0.65 * outCubic(u / 0.3)), 0.62 * (1 - smooth(seg(u, 0.5, 1.15))));
  // Warm haze drifting up behind the fire as it cools.
  for (let i = 0; i < 5; i++) {
    const q = seg(u, 0.25 + i * 0.05, 1.05);
    if (q <= 0 || q >= 1) continue;
    soft(ctx, x + (rnd(sd, i + 60) - 0.5) * r * 1.1 + Math.sin(q * 3 + i) * 5, y - r * (0.35 + 0.8 * q) - i * 4, r * (0.2 + 0.18 * q), [255, 190, 160], 0.2 * Math.sin(Math.PI * q));
  }
  const blobs = [];
  // Its heart: a white-hot dome swelling off the floor and sinking back.
  const dome = outBack(u / 0.14, 2) * (1 - smooth(seg(u, 0.16, 0.46)));
  if (dome > 0) blobs.push([x, y - r * 0.14, r * 0.46 * dome, 0.72, r * 0.36 * dome]);
  // The bloom: six fat petals of flame opening up and out like a flower, round at their tips, curling
  // over as they open; then each melts away from its root, its round tip the last to go, floating up.
  // In the middle a plume with a round head climbs out of it. Nothing pointed, nothing left hanging.
  for (let i = 0; i < 7; i++) {
    const mid = i === 6;
    const t = u - 0.02 - 0.016 * ((i * 2) % 5);
    if (t <= 0) continue;
    const side = mid ? 0 : i < 3 ? -1 : 1;
    const base = mid ? -Math.PI / 2 : -Math.PI / 2 + side * lerp(0.42, 1.32, (i % 3) / 2);
    const reach = r * (mid ? 1.08 : 0.8 + 0.08 * rnd(sd, i + 3)) * (0.24 + 0.76 * outCubic(t / 0.46));
    const grow = outBack(t / 0.14, 1.5);
    const curl = side * 1.25 * smooth(t / 0.55);
    for (let j = 0; j < 5; j++) {
      const fj = j / 4;
      const ang = base + curl * fj * fj;
      const d = reach * (0.16 + 0.84 * fj);
      const prof = mid ? 0.62 + 0.5 * fj : 0.6 + 0.4 * Math.sin(Math.PI * (0.12 + 0.72 * fj));
      const die = 1 - smooth(seg(t, 0.2 + 0.22 * fj, 0.46 + 0.36 * fj + 0.05 * rnd(sd, i + 11)));
      let rr = r * (mid ? 0.22 : 0.2) * prof * grow * die;
      if (rr < r * 0.045) rr = 0;
      const rise = r * 0.36 * smooth(t / 0.9) * (0.3 + 0.7 * fj);
      const wave = Math.sin(fj * 3 - t * 7 + i * 1.7) * r * 0.04 * fj;
      blobs.push([x + Math.cos(ang) * d + wave, y + Math.sin(ang) * d * 0.94 - rise - r * 0.08, rr, 0.56 - 0.08 * fj]);
    }
  }
  // Rolls of fire running out along the floor both ways.
  for (const sgn of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const t = u - 0.02 - i * 0.05;
      if (t <= 0) continue;
      const d = r * (0.22 + 0.76 * outCubic(t / (0.4 + 0.08 * i)));
      const rr = r * (0.19 - 0.035 * i) * smooth(t / 0.08) * (1 - smooth(seg(t, 0.2, 0.56)));
      blobs.push([x + sgn * d, y - rr * 0.6, rr * 1.15, 0.56, rr * 0.82]);
    }
  }
  // Embers left burning along the floor.
  for (let i = 0; i < 5; i++) {
    const ex = x + lerp(-0.72, 0.72, i / 4) * r + (rnd(sd, i + 30) - 0.5) * 8;
    const on = smooth(seg(u, 0.3 + 0.03 * i, 0.46 + 0.03 * i)) * (1 - smooth(seg(u, 0.8 + 0.06 * rnd(sd, i + 40), 1.17)));
    if (on <= 0 || i === 2) continue;
    const s = (0.7 + 0.5 * rnd(sd, i + 50)) * on;
    blobs.push([ex, y - 1.5, 6.4 * s, 0.7, 3.2 * s]);
    lick(blobs, ex, y - 2, 16 * s, 4.8 * s, u, rnd(sd, i + 70), 4, 1.6);
  }
  fire(ctx, blobs);
  // Two rings skimming out over the floor.
  for (const [d0, k] of [[0, 1], [0.09, 0.68]]) {
    const rk = outCubic((u - d0) / 0.42);
    if (u <= d0 || rk >= 1) continue;
    const rx = r * (0.2 + 0.85 * rk) * k;
    ring(ctx, x, y, rx, rx * 0.2, 2.4 * (1 - rk) + 0.4, 1 - smooth(seg(rk, 0.55, 1)));
  }
  // Ribbons of light winding up out of it.
  for (let i = 0; i < 2; i++) {
    const t = u - 0.1 - i * 0.09;
    if (t <= 0 || t > 0.8) continue;
    const H = r * 1.4 * outCubic(t / 0.5);
    const line = [];
    for (let j = 0; j <= 18; j++) {
      const s = j / 18;
      line.push([x + Math.sin(s * 3.6 - t * 6 + i * Math.PI) * r * 0.3 * Math.sin(Math.PI * Math.min(1, s * 1.1)), y - H * (0.25 + 0.75 * s)]);
    }
    streamer(ctx, line, 5 * smooth(t / 0.12) * (1 - smooth(seg(t, 0.32, 0.8))), (s) => Math.sin(Math.PI * s) ** 0.8);
  }
  // Beads tossed up, falling back.
  for (let i = 0; i < 10; i++) {
    const a0 = -Math.PI / 2 + (rnd(sd, i + 100) - 0.5) * 2.3;
    const sp = r * (1.3 + 1.1 * rnd(sd, i + 110));
    const life = 0.7 + 0.35 * rnd(sd, i + 120);
    const t = u - 0.03;
    const q = t / life;
    if (t <= 0 || q >= 1) continue;
    const by = y - 10 + Math.sin(a0) * sp * t + 210 * t * t;
    if (by > y - 1) continue;
    bead(ctx, x + Math.cos(a0) * sp * t, by, 2.2 * Math.sin(Math.PI * Math.min(1, q * 1.15)) ** 0.7, 1);
  }
  flag(ctx, x, y, dir, u);
}

// Draws one of Fireball Golf's effects (`u` its age in seconds); false if it isn't one.
export function drawGolfFx(ctx, f, x, y, u) {
  ctx.save();
  let known = true;
  if (f.kind === 'mggolftee') tee(ctx, f, x, y, u);
  else if (f.kind === 'mggolfball') ball(ctx, f, x, y, u);
  else if (f.kind === 'mggolfsplash') (f.small ? divot : splat)(ctx, f, x, y, u);
  else if (f.kind === 'mggolfbump') bonk(ctx, f, x, y, u);
  else if (f.kind === 'mggolfburst') burst(ctx, f, x, y, u);
  else known = false;
  ctx.restore();
  return known;
}
