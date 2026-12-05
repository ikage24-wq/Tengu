// The Mage's Z string, Spell Volley (world/melee.js MG_STRING, 2026-12-04): the fireball lobbed in
// an arc and its burst, the fan of ice crystals, the spark and the lightning it jumps on in, the big
// three-element orb bowled along the floor; and the marks each leaves on what it hits.
// In the glowing style the player liked on Meteor Bonk (render/meteor-fx.js): soft light, travelling
// waves, everything round (no spikes, no hollow rings, no specks), warm or deep edges so it reads on
// a pale sky as well as a dark one.
import { onMob } from './storm-fx.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - (1 - clamp01(t)) ** 3;
const easeOutBack = (t) => {
  const u = clamp01(t) - 1;
  return 1 + 2.4 * u ** 3 + 1.4 * u ** 2;
};
const smooth = (t) => {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
};
const rnd = (seed, i) => {
  const v = Math.sin(seed * 9301 + i * 49.297) * 233280;
  return v - Math.floor(v);
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a))})`;

// Her three elements, each a white-hot heart, its own colour and a deeper edge for pale skies.
const FIRE = { core: hex('#fff8e2'), mid: hex('#ffd156'), body: hex('#ff8c3a'), edge: hex('#e0607a') };
const ICE = { core: hex('#f6fdff'), mid: hex('#c4f0ff'), body: hex('#7fd0f6'), edge: hex('#5a86d8') };
const ZAP = { core: hex('#fffbe0'), mid: hex('#fff09a'), body: hex('#c8a8ff'), edge: hex('#8a64e6') };
const EL = [FIRE, ICE, ZAP];
// (The bolt itself: gold through the middle under the violet edge; all lilac it read as a pale tube.)
const BOLT = { core: hex('#fffdf0'), mid: hex('#fff09a'), body: hex('#ffd84a'), edge: hex('#8a64e6') };

function glow(ctx, x, y, r, col, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
// A hot ball of one element: white heart, its colour, its edge, soft outside.
function orb(ctx, x, y, r, E, a) {
  if (r <= 0.4 || a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(E.core, a));
  g.addColorStop(0.35, rgba(E.mid, a));
  g.addColorStop(0.75, rgba(E.body, a * 0.9));
  g.addColorStop(1, rgba(E.edge, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
// A glowing line along points: a wide soft edge, its colour, a white-hot core.
function beam(ctx, pts, w, E, a) {
  if (pts.length < 2 || a <= 0) return;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [lw, c, al] of [[w * 3.2, E.edge, 0.22], [w * 1.7, E.body, 0.8], [w * 0.7, E.core, 1]]) {
    ctx.strokeStyle = rgba(c, al * a);
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(pts.at(-1)[0], pts.at(-1)[1]);
    ctx.stroke();
  }
}
// A little four-point twinkle, its sides curved deep in, tips round.
function twinkle(ctx, x, y, r, E, a) {
  if (r <= 0.4 || a <= 0) return;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const t = (i / 4) * Math.PI * 2;
    const t2 = t + Math.PI / 2;
    const m = t + Math.PI / 4;
    if (i === 0) ctx.moveTo(x + Math.cos(t) * r, y + Math.sin(t) * r);
    ctx.bezierCurveTo(x + Math.cos(m) * r * 0.08, y + Math.sin(m) * r * 0.08, x + Math.cos(m) * r * 0.08, y + Math.sin(m) * r * 0.08, x + Math.cos(t2) * r, y + Math.sin(t2) * r);
  }
  ctx.closePath();
  ctx.fillStyle = rgba(E.core, a);
  ctx.strokeStyle = rgba(E.body, a);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1;
  ctx.fill();
  ctx.stroke();
}
// A round fire lick rooted at (x, y), pointing `ang`, `h` long: one smooth flame with a wave running
// up it, a cream heart inside, the tip rounded.
function lick(ctx, x, y, ang, h, w, ph, a) {
  if (h < 1 || a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const sway = (t) => Math.sin(ph - t * 2.6) * w * 0.8 * t * t;
  for (const [k, c0, c1] of [[1, FIRE.mid, FIRE.edge], [0.5, FIRE.core, FIRE.mid]]) {
    const W = w * k;
    const H = h * k;
    const g = ctx.createLinearGradient(0, 0, H, 0);
    g.addColorStop(0, rgba(c0, a));
    g.addColorStop(0.5, rgba(k < 1 ? c1 : FIRE.body, a * 0.9));
    g.addColorStop(1, rgba(c1, 0));
    ctx.fillStyle = g;
    // (Its tip a round cap, never a point.)
    const r = W * 0.5;
    const tx = H - r;
    const ty = sway(1);
    ctx.beginPath();
    ctx.moveTo(0, -W);
    ctx.bezierCurveTo(H * 0.4, -W * 1.1 + sway(0.3), tx - r, ty - r, tx, ty - r);
    ctx.arc(tx, ty, r, -Math.PI / 2, Math.PI / 2);
    ctx.bezierCurveTo(tx - r, ty + r, H * 0.4, W * 1.1 + sway(0.3), 0, W);
    ctx.arc(0, 0, W, Math.PI / 2, Math.PI * 1.5);
    ctx.fill();
  }
  ctx.restore();
}
// A rounded snowflake: six arms, each a round-capped stroke with two round buds; it spins.
function snowflake(ctx, x, y, r, rot, a) {
  if (r <= 0.6 || a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.lineCap = 'round';
  for (const [lw, c, al] of [[r * 0.34, ICE.edge, 0.5], [r * 0.2, ICE.mid, 1]]) {
    ctx.strokeStyle = rgba(c, al * a);
    ctx.fillStyle = rgba(c, al * a);
    ctx.lineWidth = lw;
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * Math.PI * 2;
      const cx = Math.cos(t);
      const cy = Math.sin(t);
      ctx.beginPath();
      ctx.moveTo(cx * r * 0.18, cy * r * 0.18);
      ctx.lineTo(cx * r, cy * r);
      ctx.stroke();
      for (const s of [-1, 1]) {
        const bt = t + s * 0.55;
        ctx.beginPath();
        ctx.arc(cx * r * 0.55 + Math.cos(bt) * r * 0.18, cy * r * 0.55 + Math.sin(bt) * r * 0.18, lw * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = rgba(ICE.core, a);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
// A wavy line of lightning from (x0, y0) to (x1, y1): smooth waves travelling along it (never a
// jagged zigzag), widest in the middle, `ph` its phase, `amp` how far it swings.
function arcPts(x0, y0, x1, y1, amp, ph, seed, n = 12) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const env = Math.sin(Math.PI * t);
    const o = amp * env * (Math.sin(t * 9 + ph + seed * 6) * 0.7 + Math.sin(t * 17 - ph * 1.6 + seed * 11) * 0.3);
    pts.push([x0 + dx * t + nx * o, y0 + dy * t + ny * o]);
  }
  return pts;
}

// ---------- In flight ----------
// `f.x, f.y` where it was shot from (world), (x, y) where its head is now (screen).
export function drawMageShot(ctx, f, x, y, dir, cam) {
  if (!['mgspark', 'mgfireball', 'mgcrystal', 'mgrollorb'].includes(f.shot)) return false;
  const ox = f.x - cam.x;
  const oy = f.y - cam.y;
  const t = Math.max(0, f.t);
  const p = clamp01(f.t / Math.max(0.01, f.dur));
  const seed = Math.abs(f.x * 0.013 + f.y * 0.007) % 1;
  if (f.shot === 'mgspark') {
    // The chain's spark: one bright wavy bolt from the staff to its head, waves running along it,
    // two thinner ones twining round it, a flash at the staff and a crackling ball ahead.
    const ph = t * 60;
    const L = Math.hypot(x - ox, y - oy);
    const tail = clamp01(1 - (L - 200) / 200);
    glow(ctx, ox, oy, 16, ZAP.mid, 0.7 * clamp01(1 - t / 0.16));
    for (let k = 0; k < 2; k++) beam(ctx, arcPts(ox, oy, x, y, 7 + 3 * k, ph * (k ? -1.2 : 0.9) + k * 2, seed + k, 14), 1.1, ZAP, 0.45 * tail);
    const n = Math.max(1, Math.floor(L / 26));
    for (let i = 0; i <= n; i++) glow(ctx, ox + ((x - ox) * i) / n, oy + ((y - oy) * i) / n, 11, ZAP.mid, 0.3 * Math.max(0.4, tail) * (0.4 + 0.6 * (i / n)));
    beam(ctx, arcPts(ox, oy, x, y, 6, ph, seed, 18), 3.2, BOLT, Math.max(0.55, tail));
    orb(ctx, x, y, 12, ZAP, 1);
    twinkle(ctx, x, y, 6, ZAP, 1);
    return true;
  }
  if (f.shot === 'mgfireball') {
    // The fireball, lobbed: it rises in an arc and drops onto them (drawn over the straight line the
    // game flies it along, landing on time), spinning, a tail of flame licking back off it, embers
    // shed behind.
    const H = 46;
    const yy = y - H * 4 * p * (1 - p);
    const vx = (x - ox) / Math.max(0.01, p) || dir;
    const vy = ((y - oy) / Math.max(0.01, p)) - H * 4 * (1 - 2 * p);
    const back = Math.atan2(-vy, -vx);
    const grow = easeOutBack(t / 0.12);
    for (let i = 0; i < 3; i++) lick(ctx, x - Math.cos(back) * -4, yy - Math.sin(back) * -4, back + (i - 1) * 0.35 + 0.12 * Math.sin(t * 20 + i), (16 + 4 * (1 - Math.abs(i - 1))) * grow, 5.5 * grow, t * 18 + i * 2, 1);
    for (let i = 0; i < 5; i++) {
      const q = (t * 4 + i / 5) % 1;
      glow(ctx, x + Math.cos(back) * (8 + q * 26) + Math.sin(i * 3.1 + t * 9) * 3, yy + Math.sin(back) * (8 + q * 26) - q * 6, 3.5 * (1 - q) + 1, FIRE.body, 0.8 * (1 - q));
    }
    glow(ctx, x, yy, 22 * grow, FIRE.mid, 0.45);
    orb(ctx, x, yy, 11 * grow, FIRE, 1);
    // (A bright curl turning on it, so it spins.)
    ctx.lineCap = 'round';
    ctx.strokeStyle = rgba(FIRE.core, 0.9);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, yy, 5.5 * grow, t * 14 * dir, t * 14 * dir + 2.2);
    ctx.stroke();
    return true;
  }
  if (f.shot === 'mgcrystal') {
    // An ice crystal: a rounded gem of light pointed along its flight, glinting as it turns, a
    // frosty trail of soft motes and twinkles behind it.
    const ang = Math.atan2((f.ty ?? f.y) - f.y, (f.tx ?? f.x + dir) - f.x);
    const grow = easeOutBack(t / 0.1);
    for (let i = 0; i < 4; i++) {
      const d = 7 + i * 7;
      glow(ctx, x - Math.cos(ang) * d, y - Math.sin(ang) * d, 5 - i, ICE.body, 0.55 * (1 - i / 4));
    }
    twinkle(ctx, x - Math.cos(ang) * 18, y - Math.sin(ang) * 18 + Math.sin(t * 30) * 2, 3, ICE, 0.8);
    glow(ctx, x, y, 14 * grow, ICE.mid, 0.6);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    const L = 9 * grow;
    const W = 4.2 * grow * (0.75 + 0.25 * Math.cos(t * 26)); // (it turns, catching the light)
    for (const [k, c] of [[1.3, ICE.edge], [1, ICE.mid], [0.5, ICE.core]]) {
      ctx.fillStyle = rgba(c, k > 1 ? 0.7 : 1);
      ctx.beginPath();
      ctx.moveTo(L * k, 0);
      ctx.quadraticCurveTo(L * 0.2 * k, -W * k, -L * 0.7 * k, 0);
      ctx.quadraticCurveTo(L * 0.2 * k, W * k, L * k, 0);
      ctx.fill();
    }
    ctx.restore();
    return true;
  }
  // The finisher: a big three-element orb bowled along the floor (f.y is the floor), rolling: fire,
  // frost and lightning swirling round it as it turns, sparks of all three thrown off behind it and
  // a warm glow on the floor under it.
  const R = 17 * easeOutBack(t / 0.18);
  const cy = y - R;
  const roll = (f.tx > f.x ? 1 : -1) * t * 11;
  glow(ctx, x, y, R * 2.2, FIRE.mid, 0.35);
  for (let i = 0; i < 10; i++) {
    const q = (t * 3 + i / 10) % 1;
    const E = EL[i % 3];
    const bx = x - dir * (R * 0.6 + q * 70);
    const by = y - 3 - Math.sin(q * Math.PI) * (10 + 10 * rnd(seed, i)) - q * 4;
    glow(ctx, bx, by, 5 * (1 - q) + 1.5, E.body, 0.8 * (1 - q));
  }
  glow(ctx, x, cy, R * 1.9, ZAP.mid, 0.4);
  orb(ctx, x, cy, R * 1.15, FIRE, 1);
  orb(ctx, x, cy, R * 0.7, ZAP, 1);
  // (The three swirls painted on it, carried round as it rolls.)
  ctx.lineCap = 'round';
  EL.forEach((E, k) => {
    const a0 = roll + (k * Math.PI * 2) / 3;
    for (const [lw, c, al] of [[4.2, E.edge, 0.5], [2.4, E.body, 1], [1, E.core, 1]]) {
      ctx.strokeStyle = rgba(c, al);
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(x, cy, R * 0.78, a0, a0 + 1.4);
      ctx.stroke();
    }
  });
  twinkle(ctx, x, cy, R * 0.55, ZAP, 1);
  return true;
}

// ---------- Bursts and marks ----------
export function drawMageFx(ctx, f, x, y, p) {
  const dir = f.dir || 1;
  const seed = f.seed ?? 0.5;
  const u = p * (f.dur ?? 0.5);
  switch (f.kind) {
    case 'mgfireburst': {
      // (The fireball landing: a full-size burst on it.)
      const [mx, my] = onMob(f, x, y);
      firePop(ctx, mx, my - (f.h ?? 40) * 0.45, dir, p, u, seed, 1.1);
      return true;
    }
    case 'mgchainarc': {
      // The spark jumping on: an arc of lightning from the last one to the next, waves running along
      // it, bright at first and fading, a flash where it lands.
      const tx = x + (f.tx - f.x);
      const ty = y + (f.ty - f.y);
      const fade = 1 - smooth((p - 0.3) / 0.7);
      const reach = easeOut(p / 0.18);
      const ex = x + (tx - x) * reach;
      const ey = y + (ty - y) * reach;
      const lift = -18 - 10 * seed;
      const pts = arcPts(x, y, ex, ey, 6, u * 60, seed, 14).map(([px, py], i, all) => [px, py + lift * Math.sin((Math.PI * i) / (all.length - 1))]);
      beam(ctx, pts, 2.6, BOLT, fade);
      glow(ctx, ex, ey, 14, ZAP.mid, 0.8 * fade);
      return true;
    }
    case 'mghitfire': {
      const [mx, my] = onMob(f, x, y);
      firePop(ctx, mx, my - (f.h ?? 40) * 0.5, dir, p, u, seed, 0.45);
      return true;
    }
    case 'mghitice': {
      const [mx, my] = onMob(f, x, y);
      icePop(ctx, mx, my - (f.h ?? 40) * 0.5, dir, p, u, seed, 0.45);
      return true;
    }
    case 'mghitzap': {
      const [mx, my] = onMob(f, x, y);
      zapPop(ctx, mx, my - (f.h ?? 40) * 0.5, p, u, seed, f.big || f.crit ? 1.2 : 1);
      return true;
    }
    case 'mghittri': {
      const [mx, my] = onMob(f, x, y);
      triPop(ctx, mx, my - (f.h ?? 40) * 0.5, p, u, seed);
      return true;
    }
    default:
      return false;
  }
}

// A puff of fire bursting off the staff's head: a white flash, a round fireball swelling and
// cooling, licks of flame flaring out all round and curling up, embers flung out in arcs, a wisp of
// smoke rising off the top.
function firePop(ctx, x, y, dir, p, u, seed, s) {
  const fade = 1 - smooth((p - 0.55) / 0.45);
  if (fade <= 0) return;
  const pop = easeOutBack(p / 0.25);
  glow(ctx, x, y, 30 * s * pop, FIRE.mid, 0.9 * (1 - smooth(p / 0.35)));
  // (The licks: a fan of them shooting up off the top, each its own height and its own wave,
  // rising off it as the heat lifts.)
  for (let i = 0; i < 4; i++) {
    const ang = -Math.PI / 2 + (i - 1.5) * 0.5 + 0.15 * Math.sin(u * 9 + i);
    const len = (16 + 10 * rnd(seed, i + 9) - 4 * Math.abs(i - 1.5)) * s * easeOutBack((p - 0.03 * i) / 0.3) * (1 - 0.65 * smooth((p - 0.3) / 0.6));
    lick(ctx, x + (i - 1.5) * 3 * s, y - 2 * s - 6 * s * smooth(p), ang, len, len * 0.4, u * 14 + i * 1.7, fade);
  }
  orb(ctx, x, y - 6 * s * smooth(p), 15 * s * pop * (1 - 0.4 * smooth(p)), FIRE, fade);
  // Embers flung out in arcs, falling.
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (rnd(seed, i + 20) - 0.5) * 2.6 + dir * 0.3;
    const v = (60 + 50 * rnd(seed, i + 30)) * s;
    // (Born at the ball's edge and faded in: two still dots on the ball read as eyes.)
    const ex = x + Math.cos(a) * (12 * s + v * u);
    const ey = y + Math.sin(a) * (12 * s + v * u) + 160 * s * u * u;
    const ea = fade * smooth((p - 0.1) / 0.15) * (1 - smooth((p - 0.2) / 0.8));
    glow(ctx, ex, ey, 4 * s + 1, FIRE.body, 0.7 * ea);
    ctx.fillStyle = rgba(FIRE.core, ea);
    ctx.beginPath();
    ctx.arc(ex, ey, 1.4 * Math.max(0.6, s), 0, Math.PI * 2);
    ctx.fill();
  }
  // A soft wisp of smoke off the top, drifting.
  const q = smooth((p - 0.25) / 0.75);
  glow(ctx, x + Math.sin(u * 7) * 4, y - 16 * s - 22 * s * q, (8 + 8 * q) * s, hex('#d9cbe0'), 0.35 * q * fade);
}

// A pop of frost off the staff: a cold flash, a cloud of frost mist blooming, a rounded snowflake
// spinning out of it, round crystals of light flung up, and snow drifting down after.
function icePop(ctx, x, y, dir, p, u, seed, s) {
  const fade = 1 - smooth((p - 0.55) / 0.45);
  if (fade <= 0) return;
  const pop = easeOutBack(p / 0.28);
  glow(ctx, x, y, 32 * s * pop, ICE.mid, 0.9 * (1 - smooth(p / 0.4)));
  // (The mist: soft round puffs blooming out from it, the first ones fullest, drifting apart.)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rnd(seed, i) * 0.8;
    const d = 14 * s * easeOut(p / 0.6);
    glow(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, (10 + 6 * rnd(seed, i + 5)) * s * pop, ICE.body, 0.4 * fade);
  }
  orb(ctx, x, y, 12 * s * pop * (1 - 0.3 * smooth(p)), ICE, fade);
  snowflake(ctx, x, y, 13 * s * pop, dir * (u * 3 + easeOut(p / 0.4) * 1.2), fade);
  // Crystals of light flung up and out (round, glinting), then snow drifting down, swaying.
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (rnd(seed, i + 20) - 0.5) * 2.4;
    const v = (55 + 40 * rnd(seed, i + 30)) * s;
    const fall = smooth((p - 0.3) / 0.7);
    const ex = x + Math.cos(a) * v * Math.min(u, 0.25) + Math.sin(u * 8 + i) * 4 * fall;
    const ey = y + Math.sin(a) * v * Math.min(u, 0.25) + 40 * s * fall;
    const ea = fade * (0.5 + 0.5 * Math.sin(u * 20 + i));
    glow(ctx, ex, ey, 4 * s + 1, ICE.body, 0.6 * fade);
    twinkle(ctx, ex, ey, (2.6 + 1.4 * rnd(seed, i)) * Math.max(0.7, s), ICE, ea);
  }
}

// Lightning landing on it: a bright flash, crackles of light running round it in short curved
// strokes (round it, never radiating out from it: lines out of a middle read as legs), and twinkles
// popping off.
function zapPop(ctx, x, y, p, u, seed, s) {
  const fade = 1 - smooth((p - 0.5) / 0.5);
  if (fade <= 0) return;
  glow(ctx, x, y, 28 * s * easeOutBack(p / 0.2), ZAP.mid, 0.95 * (1 - smooth(p / 0.45)));
  glow(ctx, x, y, 18 * s, ZAP.body, 0.35 * fade);
  orb(ctx, x, y, 9 * s * (1 - 0.5 * smooth(p)), ZAP, fade);
  const R = (12 + 8 * easeOut(p / 0.3)) * s;
  for (let i = 0; i < 4; i++) {
    const a0 = (i / 4) * Math.PI * 2 + u * 7 * (i % 2 ? -1 : 1) + rnd(seed, i);
    const span = 0.9 + 0.3 * Math.sin(u * 30 + i);
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const a = a0 + (k / 6) * span;
      const rr = R * (1 + 0.05 * Math.sin(k * 2.3 + u * 60 + i));
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85]);
    }
    beam(ctx, pts, 1.3 * s, ZAP, fade);
  }
  for (let i = 0; i < 4; i++) {
    const a = rnd(seed, i + 40) * Math.PI * 2;
    const d = (16 + 14 * easeOut(p / 0.5)) * s;
    twinkle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 4 * s * (1 - smooth(p)) * easeOutBack(p / 0.15), ZAP, fade);
  }
}

// The finisher landing: a white flash, then fire, frost and lightning each blooming out of it in
// turn as its own sign (a fireball with licks, a snowflake, a lightning twinkle), sparks of all
// three flung wide, a soft glow under it all (no ring: a hollow ring reads as an eye or a halo).
function triPop(ctx, x, y, p, u, seed) {
  const fade = 1 - smooth((p - 0.5) / 0.5);
  if (fade <= 0) return;
  glow(ctx, x, y, 50 * easeOutBack(p / 0.25), FIRE.mid, 0.55 * fade);
  glow(ctx, x, y, 40 * easeOutBack(p / 0.2), FIRE.core, 0.95 * (1 - smooth(p / 0.4)));
  const spot = (k) => {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / 3 + u * 1.5;
    const d = 18 * easeOut((p - k * 0.06) / 0.4);
    return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8];
  };
  const pop = (k) => easeOutBack((p - k * 0.06) / 0.3) * (1 - 0.35 * smooth(p));
  const [fx, fy] = spot(0);
  for (let i = 0; i < 4; i++) {
    const ang = -Math.PI / 2 + (i - 1.5) * 0.7;
    lick(ctx, fx, fy, ang, 16 * pop(0), 7 * pop(0), u * 14 + i, fade);
  }
  orb(ctx, fx, fy, 13 * pop(0), FIRE, fade);
  const [ix, iy] = spot(1);
  orb(ctx, ix, iy, 11 * pop(1), ICE, fade);
  snowflake(ctx, ix, iy, 12 * pop(1), u * 4, fade);
  const [zx, zy] = spot(2);
  orb(ctx, zx, zy, 11 * pop(2), ZAP, fade);
  twinkle(ctx, zx, zy, 12 * pop(2), ZAP, fade);
  for (let i = 0; i < 12; i++) {
    const E = EL[i % 3];
    const a = rnd(seed, i) * Math.PI * 2;
    const v = 90 + 60 * rnd(seed, i + 12);
    const d = 16 + v * Math.min(u, 0.3);
    const ex = x + Math.cos(a) * d;
    const ey = y + Math.sin(a) * d * 0.7;
    const ea = fade * smooth((p - 0.06) / 0.12);
    glow(ctx, ex, ey, 5, E.body, 0.8 * ea);
    ctx.fillStyle = rgba(E.core, ea);
    ctx.beginPath();
    ctx.arc(ex, ey, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
