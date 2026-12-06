// The Mage's Z string, Spell Volley (world/melee.js MG_STRING, 2026-12-04): the fireball lobbed in
// an arc and its burst, the fan of ice crystals, the spark and the lightning it jumps on in, the big
// three-element orb bowled along the floor; and the marks each leaves on what it hits. And her
// command moves (2026-12-05): the Flame Geyser's pillar of fire, the fire dart and the bolt hammered
// down from the air, the ice shard slung off a skid and the strip of ice she skids on.
// In the glowing style the player liked on Meteor Bonk (render/meteor-fx.js): soft light, travelling
// waves, everything round (no spikes, no hollow rings, no specks), warm or deep edges so it reads on
// a pale sky as well as a dark one.
import { onMob } from './fx-sprites.js';
import { GOLF } from '../data/golf.js';
import { ROD } from '../data/rod.js';
import { BLIZZ, blizzStop, blizzRock } from '../data/blizzard.js';
import { TBLINK } from '../data/tblink.js';
import { HWAVE } from '../data/hwave.js';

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
// (Lightning electric blue, 2026-12-05, the player: "why is lightning not blue"; a deeper, richer
// blue than her pale icy cyan, so the two never mix up.)
const ZAP = { core: hex('#ffffff'), mid: hex('#c6ecff'), body: hex('#5c9cff'), edge: hex('#2f4fd0') };
const EL = [FIRE, ICE, ZAP];
// (The bolt itself: a bright sky-blue body under its deep blue edge, white-hot down the middle; a
// pale one alone read as a thin tube on a light sky.)
// (Healing water, 2026-12-05: a clear minty aqua, softer and greener than her ice, so a heal never
// reads as an attack.)
const HEAL = { core: hex('#ffffff'), mid: hex('#d8fff3'), body: hex('#5fd8c4'), edge: hex('#2e9aa6') };
const BOLT = { core: hex('#ffffff'), mid: hex('#e2f6ff'), body: hex('#7cc8ff'), edge: hex('#2f4fd0') };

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
function lick(ctx, x, y, ang, h, w, ph, a, heart = true) {
  if (h < 1 || a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const sway = (t) => Math.sin(ph - t * 2.6) * w * 0.8 * t * t;
  for (const [k, c0, c1] of heart ? [[1, FIRE.mid, FIRE.edge], [0.5, FIRE.core, FIRE.mid]] : [[1, FIRE.mid, FIRE.edge]]) {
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
function arcPts(x0, y0, x1, y1, amp, ph, seed, n = 12, fq = 1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const env = Math.sin(Math.PI * t);
    const o = amp * env * (Math.sin(t * 9 * fq + ph + seed * 6) * 0.7 + Math.sin(t * 17 * fq - ph * 1.6 + seed * 11) * 0.3);
    pts.push([x0 + dx * t + nx * o, y0 + dy * t + ny * o]);
  }
  return pts;
}
// A cluster of round puffs of soft light (2026-12-05, the player: "so blocky and outlined"): no line
// round them, each a ball of light, its heart white-hot up-front, fading through its colour into a
// soft halo of its deeper body colour (the halo, not a line, is what lets it read on a pale sky).
function puffs(ctx, list, E, a, edge = 0, heart = 0.38) {
  if (a <= 0 || !list.length) return;
  for (const [x, y, r] of list) glow(ctx, x, y, r * 1.8, E.body, 0.3 * a);
  for (const [x, y, r] of list) {
    if (r <= 0.4) continue;
    const g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, 0, x, y, r * 1.15);
    g.addColorStop(0, rgba(heart > 0 ? E.core : E.mid, 0.95 * a));
    g.addColorStop(0.35, rgba(E.mid, 0.85 * a));
    g.addColorStop(0.72, rgba(E.body, 0.6 * a));
    g.addColorStop(1, rgba(E.body, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.15, 0, Math.PI * 2);
    ctx.fill();
  }
}
// A smooth tapering streak of light through [x, y, r] points (head first): no line round it; layered
// from a wide faint halo of its colour in to a white-hot core running down its middle, so its edge
// melts away softly.
function streak(ctx, list, E, a) {
  const n = list.length;
  if (n < 2 || a <= 0) return;
  const path = (k) => {
    const L = [];
    const R = [];
    let hn = [0, 1];
    for (let i = 0; i < n; i++) {
      const [x0, y0] = list[Math.max(0, i - 1)];
      const [x2, y2] = list[Math.min(n - 1, i + 1)];
      const len = Math.hypot(x2 - x0, y2 - y0) || 1;
      const nx = -(y2 - y0) / len;
      const ny = (x2 - x0) / len;
      if (i === 0) hn = [nx, ny];
      const rr = Math.max(0.2, list[i][2] * k);
      L.push([list[i][0] + nx * rr, list[i][1] + ny * rr]);
      R.push([list[i][0] - nx * rr, list[i][1] - ny * rr]);
    }
    const [hx, hy, hr] = list[0];
    ctx.beginPath();
    smoothLine(ctx, L);
    smoothLine(ctx, R.reverse(), false);
    ctx.arc(hx, hy, Math.max(0.2, hr * k), Math.atan2(-hn[1], -hn[0]), Math.atan2(hn[1], hn[0]), true);
    ctx.closePath();
  };
  for (const [k, c, al] of [[1.9, E.body, 0.12], [1.45, E.body, 0.2], [1.1, E.body, 0.4], [0.82, E.mid, 0.6], [0.55, E.mid, 0.85], [0.3, E.core, 0.95]]) {
    path(k);
    ctx.fillStyle = rgba(c, al * a);
    ctx.fill();
  }
}
// A long gem of ice pointed along `ang` (a small round nose, widest a third of the way back, a small
// round tail; never a point), turning so its two faces swap light, a ridge down its length, a deep
// outline so it reads on a pale sky, and a glint running down it.
function iceGem(ctx, x, y, ang, L, W, turn, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const gem = (k, pad = 0) => {
    const l = L * k + pad;
    const w = W * k + pad;
    ctx.beginPath();
    ctx.moveTo(l - w * 0.3, -w * 0.28);
    ctx.arc(l - w * 0.3, 0, w * 0.28, -Math.PI / 2, Math.PI / 2);
    ctx.bezierCurveTo(l * 0.45, w * 1.05, -l * 0.2, w * 0.7, -l * 0.62, w * 0.2);
    ctx.arc(-l * 0.62, 0, w * 0.2, Math.PI / 2, Math.PI * 1.5);
    ctx.bezierCurveTo(-l * 0.2, -w * 0.7, l * 0.45, -w * 1.05, l - w * 0.3, -w * 0.28);
    ctx.closePath();
  };
  // (Its rim a soft halo of light, not a line.)
  glow(ctx, 0, 0, L * 1.1, ICE.body, 0.4);
  for (const [pad, al] of [[5, 0.16], [2.5, 0.3]]) {
    gem(1, pad);
    ctx.fillStyle = rgba(ICE.body, al);
    ctx.fill();
  }
  gem(1);
  const g = ctx.createLinearGradient(0, -W, 0, W);
  g.addColorStop(0, rgba(ICE.core, 1));
  g.addColorStop(0.46 + 0.12 * turn, rgba(ICE.mid, 1));
  g.addColorStop(0.54 + 0.12 * turn, rgba(ICE.body, 1));
  g.addColorStop(1, rgba(ICE.body, 0.9));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = rgba(ICE.core, 0.95);
  ctx.lineWidth = Math.max(1.2, W * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(L * 0.8, 0);
  ctx.quadraticCurveTo(L * 0.2, -W * 0.25 * turn, -L * 0.52, 0);
  ctx.stroke();
  const gq = (t * 2.6) % 1;
  twinkle(ctx, L * (0.7 - 1.3 * gq), -W * 0.3, W * 0.6 * Math.sin(gq * Math.PI), ICE, 1);
  ctx.restore();
}

// A soft glow stretched along a direction (a halo that follows a shot's own path; a round cloud
// round it read as a separate layer stuck on).
function glowAlong(ctx, x, y, ang, rx, ry, col, a) {
  if (a <= 0 || rx <= 0 || ry <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(1, ry / rx);
  glow(ctx, 0, 0, rx, col, a);
  ctx.restore();
}
// One round-capped line along points (the same smoothing as beam), for a deep outline under a beam.
function outline(ctx, pts, lw, col, a) {
  if (pts.length < 2 || a <= 0) return;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = rgba(col, a);
  ctx.lineWidth = lw;
  ctx.beginPath();
  smoothLine(ctx, pts);
  ctx.stroke();
}

// ---------- In flight ----------
// `f.x, f.y` where it was shot from (world), (x, y) where its head is now (screen).
export function drawMageShot(ctx, f, x, y, dir, cam) {
  if (!['mgspark', 'mgfireball', 'mgcrystal', 'mgrollorb', 'mgdart', 'mgshard', 'mgfrostgem'].includes(f.shot)) return false;
  const ox = f.x - cam.x;
  const oy = f.y - cam.y;
  const t = Math.max(0, f.t);
  const p = clamp01(f.t / Math.max(0.01, f.dur));
  const seed = Math.abs(f.x * 0.013 + f.y * 0.007) % 1;
  if (f.shot === 'mgdart') {
    // The fire dart flung down from the air, as toon fire: a fat comet of flame, its head a white-hot
    // ball, the noise streaming back down its body so its tail tears into flickering tongues, a soft
    // warm light along it and a few embers shed behind.
    const ang = Math.atan2(y - oy, x - ox);
    const bx = -Math.cos(ang);
    const by = -Math.sin(ang);
    const grow = easeOutBack(t / 0.1);
    const L = Math.min(64, Math.hypot(x - ox, y - oy)) * grow;
    glowAlong(ctx, x + bx * L * 0.3, y + by * L * 0.3, ang, (L * 0.5 + 22) * grow, 18 * grow, FIRE.mid, 0.35);
    toonStreak(ctx, x, y, bx, by, L, 13 * grow, t, seed, FIRE_RAMP, 1, 300, 0.8);
    for (let i = 0; i < 5; i++) {
      const q = (t * 4 + i / 5) % 1;
      const d = 14 + q * (L + 16);
      const side = Math.sin(i * 2.7 + t * 11) * 8 * q;
      glow(ctx, x + bx * d - by * side, y + by * d + bx * side, 2.6, FIRE.mid, 0.9 * (1 - q) * smooth(q / 0.15));
    }
    return true;
  }
  if (f.shot === 'mgshard' || f.shot === 'mgfrostgem') {
    // The big ice shard slung off the skid (and the smaller gems of the air burst): a long rounded gem
    // of ice turning so its faces catch the light, riding a toon wake of frost (the noise streaming
    // back down it so it tears into wisps), a soft cold light along it, and snow shed behind.
    const big = f.shot === 'mgshard';
    const ang = Math.atan2((f.ty ?? f.y) - f.y, (f.tx ?? f.x + dir) - f.x);
    const grow = easeOutBack(t / 0.12);
    const bx = -Math.cos(ang);
    const by = -Math.sin(ang);
    const S = big ? 1 : 0.55;
    const trail = Math.min(big ? 110 : 60, Math.hypot(x - ox, y - oy));
    glowAlong(ctx, x + bx * trail * 0.35, y + by * trail * 0.35, ang, (trail * 0.55 + 26 * S) * grow, 18 * S * grow, ICE.mid, 0.45);
    toonStreak(ctx, x - bx * (big ? 10 : 5), y - by * (big ? 10 : 5), bx, by, trail, 11 * S * grow, t, seed, ICE_RAMP, 0.95, 200, 0.7);
    for (let i = 0; i < 6; i++) {
      const q = (t * 3.5 + i / 6) % 1;
      const d = 14 + q * (trail + 20);
      const side = Math.sin(i * 2.3 + t * 7) * 10 * S * q;
      const sx = x + bx * d - by * side;
      const sy = y + by * d + bx * side + 12 * q * q;
      twinkle(ctx, sx, sy, (4.5 * (1 - q) + 1) * Math.max(0.7, S), ICE, (1 - q) * smooth(q / 0.15));
    }
    iceGem(ctx, x, y, ang, (big ? 46 : 24) * grow, (big ? 12 : 7) * grow * (0.82 + 0.18 * Math.cos(t * 9)), Math.cos(t * 9), t);
    return true;
  }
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
      firePop(ctx, mx, my - (f.h ?? 40) * 0.5, dir, p, u, seed, f.big ? 0.8 : 0.5);
      return true;
    }
    case 'mghitice': {
      const [mx, my] = onMob(f, x, y);
      icePop(ctx, mx, my - (f.h ?? 40) * 0.5, dir, p, u, seed, f.big ? 0.8 : 0.5);
      return true;
    }
    case 'mghitzap': {
      const [mx, my] = onMob(f, x, y);
      zapPop(ctx, mx, my - (f.h ?? 40) * 0.5, p, u, seed, f.big || f.crit ? 1.2 : 1);
      return true;
    }
    case 'mgcastfire':
      castFlash(ctx, x, y, FIRE, u, seed, dir);
      return true;
    case 'mgcastice':
      castFlash(ctx, x, y, ICE, u, seed, dir);
      return true;
    case 'mgcastzap':
      castFlash(ctx, x, y, ZAP, u, seed, dir);
      return true;
    case 'mggolftee':
      golfTee(ctx, x, y, u, seed);
      return true;
    case 'mggolfball':
      golfBall(ctx, f, x, y, u, seed);
      return true;
    case 'mggolfsplash':
      toonPop(ctx, x, y, f.small ? 11 : 30, f.small ? 10 : 28, u, f.small ? 0.28 : 0.55, seed);
      return true;
    case 'mgblizz':
    case 'mgblizzback':
      blizzard(ctx, f, x, y, f.kind === 'mgblizzback');
      return true;
    case 'mgchill':
      chillFrost(ctx, f, x, y);
      return true;
    case 'mghwburst':
      healWave(ctx, f, x, y, u, seed, true);
      return true;
    case 'mghwfront':
      healWave(ctx, f, x, y, u, seed, false);
      return true;
    case 'mghwgather': {
      const b = f.body;
      healGather(ctx, f, b ? x + (b.x - f.x) : x, b ? y + (b.y - f.y) : y, u, seed);
      return true;
    }
    case 'mghwheal': {
      const b = f.body;
      const bx = b ? x + (b.x - f.x) : x;
      const by = b ? y + (b.y - f.y) : y;
      healGlow(ctx, f, bx, by, u, seed);
      return true;
    }
    case 'mgtblinkin':
      blinkIn(ctx, f, x, y, u, seed);
      return true;
    case 'mgtblink':
      blinkStreak(ctx, f, x, y, u, seed);
      return true;
    case 'mgtblinkout':
      blinkOut(ctx, f, x, y, u, seed);
      return true;
    case 'mgrod':
      lightningRod(ctx, f, x, y, u, seed);
      return true;
    case 'mggolfburst':
      golfBurst(ctx, f, x, y, u, seed);
      return true;
    case 'mggeyser':
      geyser(ctx, f, x, y, u, seed);
      return true;
    case 'mgskybolt':
      skyBolt(ctx, f, x, y, p, u, seed);
      return true;
    case 'mgicetrail':
      iceTrail(ctx, f, x, y, u, seed);
      return true;
    case 'mghittri': {
      const [mx, my] = onMob(f, x, y);
      triPop(ctx, mx, my - (f.h ?? 40) * 0.5, p, u, seed);
      return true;
    }
    default:
      return false;
  }
}

// The solid heart of a hit: a ring of round puffs of its element bursting out of the spot and
// shrinking away (a glow alone read as a faint smudge at game size).
function popPuffs(ctx, x, y, E, p, s, seed) {
  const k = easeOutBack(p / 0.18) * (1 - smooth((p - 0.12) / 0.4));
  if (k <= 0) return;
  const d = 10 * s * easeOut(p / 0.35);
  const list = [[x, y, 13 * s * k]];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + rnd(seed, i + 60) * 0.9;
    list.push([x + Math.cos(a) * d * 1.4, y + Math.sin(a) * d, (8 + 3 * rnd(seed, i + 61)) * s * k]);
  }
  puffs(ctx, list, E, 1);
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
  popPuffs(ctx, x, y, FIRE, p, s, seed);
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
  popPuffs(ctx, x, y, ICE, p, s, seed);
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
  // (No round puffs in a lightning hit: lilac balls with yellow hearts read as eggs.)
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

// ---------- Her command moves (2026-12-05) ----------
// A smooth closed shape through points (curves through each pair's middle).
function smoothLine(ctx, pts, start = true) {
  if (start) ctx.moveTo(pts[0][0], pts[0][1]);
  else ctx.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  ctx.lineTo(pts.at(-1)[0], pts.at(-1)[1]);
}
// A soft flat glow lying on the floor.
function floorGlow(ctx, x, y, rx, col, a) {
  if (a <= 0 || rx <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.26);
  glow(ctx, 0, 0, rx, col, a);
  ctx.restore();
}

// ---------- Toon fire (2026-12-05 redesign, the player: "it looks so amateur") ----------
// How stylized game fire is really made (League's VFX style guide, VFX Apprentice's stylized flame
// notes, the usual toon-fire shader): not vector blobs but a soft mask of the shape eaten away by
// noise scrolling the way the fire flows, coloured in clean bands (cream heart, yellow, orange, a
// deep red-orange rim). The erosion cuts the S-swoops, hooks and C-shapes of hand-drawn flame on its
// own, every frame different, and nothing has a line round it. Rendered small into a scratch canvas
// and drawn up smooth.
const NS = 128;
let NOISE = null;
function noiseTex() {
  if (NOISE) return NOISE;
  const N = new Float32Array(NS * NS);
  let s = 1234567;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let total = 0;
  for (const [g, amp] of [[4, 0.5], [8, 0.28], [16, 0.15], [32, 0.07]]) {
    total += amp;
    const L = Array.from({ length: g * g }, rand);
    const cell = NS / g;
    for (let y = 0; y < NS; y++) {
      for (let x = 0; x < NS; x++) {
        const gx = x / cell;
        const gy = y / cell;
        const x0 = Math.floor(gx);
        const y0 = Math.floor(gy);
        const fx = smooth(gx - x0);
        const fy = smooth(gy - y0);
        const a = L[(y0 % g) * g + (x0 % g)];
        const b = L[(y0 % g) * g + ((x0 + 1) % g)];
        const c = L[((y0 + 1) % g) * g + (x0 % g)];
        const d = L[((y0 + 1) % g) * g + ((x0 + 1) % g)];
        N[y * NS + x] += amp * (a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy);
      }
    }
  }
  // (Spread to the full 0..1: fbm bunches round the middle.)
  let lo = 1;
  let hi = 0;
  for (let i = 0; i < N.length; i++) {
    N[i] /= total;
    lo = Math.min(lo, N[i]);
    hi = Math.max(hi, N[i]);
  }
  for (let i = 0; i < N.length; i++) N[i] = smooth((N[i] - lo) / (hi - lo));
  NOISE = N;
  return N;
}
// Noise at (x, y) in texels, tiling, smoothly interpolated.
function nz(x, y) {
  const N = NOISE ?? noiseTex();
  const xf = Math.floor(x);
  const yf = Math.floor(y);
  const fx = x - xf;
  const fy = y - yf;
  // (NS is a power of two: wrap with a mask, it runs per pixel.)
  const x0 = xf & 127;
  const y0 = yf & 127;
  const x1 = (x0 + 1) & 127;
  const y1 = (y0 + 1) & 127;
  const a = N[y0 * NS + x0];
  const b = N[y0 * NS + x1];
  const c = N[y1 * NS + x0];
  const d = N[y1 * NS + x1];
  return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
}
// The colour bands: [from value, colour, alpha], low to high.
// (A thin, ragged rim: an even deep band all round read as an outline again.)
// (See-through toward the edges, solid only in the hot heart: fully solid bands sat on the scene
// like a sticker; the player's idea, 2026-12-05.)
// (Softer than pure flame colours, the shadow leaning rose: "not easy on the eyes", 2026-12-05.)
const FIRE_RAMP = [[0, hex('#ee7a72'), 0.58], [0.1, hex('#ff9d60'), 0.8], [0.36, hex('#ffcf78'), 0.93], [0.74, hex('#fff5de'), 1]];
const ICE_RAMP = [[0, hex('#5b9be6'), 0.38], [0.18, hex('#86cdf5'), 0.6], [0.4, hex('#cdf2ff'), 0.84], [0.66, hex('#ffffff'), 0.96]];
const ZAP_RAMP = [[0, hex('#3552d6'), 0.42], [0.18, hex('#5c9cff'), 0.66], [0.4, hex('#a8e2ff'), 0.9], [0.64, hex('#f4fbff'), 1]];
let TOON = null;
// Fills the box (bx, by, bw, bh) from `row(wy)`, which gives a function of wx returning the value
// there (or null to skip the row); `R` scratch pixels per unit; `a` its opacity.
function toon(ctx, bx, by, bw, bh, R, row, ramp, a = 1) {
  if (typeof OffscreenCanvas === 'undefined' || bw < 1 || bh < 1 || a <= 0) return;
  const cw = Math.min(420, Math.ceil(bw * R));
  const ch = Math.min(520, Math.ceil(bh * R));
  const sx = bw / cw;
  const sy = bh / ch;
  if (!TOON || TOON.width < cw || TOON.height < ch) {
    TOON = new OffscreenCanvas(Math.max(cw, TOON?.width ?? 0), Math.max(ch, TOON?.height ?? 0));
    TOON.g = TOON.getContext('2d');
  }
  const img = TOON.g.createImageData(cw, ch);
  const d = img.data;
  const aa = 0.05;
  const t0 = ramp[0][0];
  for (let j = 0; j < ch; j++) {
    const fx = row(by + (j + 0.5) * sy);
    if (!fx) continue;
    for (let i = 0; i < cw; i++) {
      const v = fx(bx + (i + 0.5) * sx);
      if (!(v > t0 - aa)) continue;
      let [r, g, b] = ramp[0][1];
      let al = ramp[0][2] * Math.min(1, (v - t0 + aa) / (2 * aa));
      for (let q = 1; q < ramp.length; q++) {
        const w = Math.min(1, (v - ramp[q][0] + aa) / (2 * aa));
        if (w <= 0) break;
        const c = ramp[q][1];
        r += (c[0] - r) * w;
        g += (c[1] - g) * w;
        b += (c[2] - b) * w;
        al += (ramp[q][2] - al) * w;
      }
      const o = (j * cw + i) * 4;
      d[o] = r;
      d[o + 1] = g;
      d[o + 2] = b;
      d[o + 3] = al * a * 255;
    }
  }
  TOON.g.putImageData(img, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(TOON, 0, 0, cw, ch, bx, by, bw, bh);
  ctx.restore();
}

// A toon streak: a teardrop of the element from its head (x, y) back along (bx, by) for `L`, `R` its
// head's radius, the noise flowing back down it (`flow` per second) so it streams like a comet;
// eaten more toward its tail so the tail breaks into tongues and wisps.
function toonStreak(ctx, x, y, bx, by, L, R, t, seed, ramp, a = 1, flow = 260, eat = 0.75) {
  const tx = x + bx * L;
  const ty = y + by * L;
  const pad = R * 1.6;
  const x0 = Math.min(x, tx) - pad;
  const y0 = Math.min(y, ty) - pad;
  const sd = seed * 97;
  toon(ctx, x0, y0, Math.abs(tx - x) + pad * 2, Math.abs(ty - y) + pad * 2, 1.4, (wy) => (wx) => {
    const dx = wx - x;
    const dy = wy - y;
    const al = dx * bx + dy * by;
    const ac = -dx * by + dy * bx;
    if (al < -R * 1.2 || al > L + R) return -1;
    const k = Math.max(0, al) / Math.max(1, L);
    const w = al < 0 ? R * Math.sqrt(Math.max(0, 1 - (al / R) ** 2)) : R * (1 - k) ** 0.7 + 0.5;
    const m = Math.max(0, 1 - (ac / w) ** 2);
    const n = 0.76 * nz(al * 0.55 - t * flow * 0.55 + sd, ac * 1.6 + sd) + 0.24 * nz(al * 1.1 - t * flow + sd + 21, ac * 2.6 + 9);
    return m * 1.2 - n * eat * (0.45 + 0.9 * k) + 0.08;
  }, ramp, a);
}

// ---- Fireball Golf (world/golf.js, 2026-12-05), in the geyser's toon fire ----
// The ball on the tee: a fireball sizzling up out of the floor in front of her as she steps up to it,
// its flame licking straight up, swelling in, then sitting there flickering till she strikes it.
function golfTee(ctx, x, y, u, seed) {
  const g = easeOutBack(u / 0.2);
  if (g <= 0) return;
  const r = GOLF.r * g;
  floorGlow(ctx, x, y, r * 2.4, FIRE.body, 0.3 * g);
  // (Its flame streams straight up off it, swaying: the streak's tail runs up.)
  const sw = 0.14 * Math.sin(u * 9 + seed * 7);
  toonStreak(ctx, x, y - r, sw, -Math.sqrt(1 - sw * sw), (5 + 2 * Math.sin(u * 13)) * g, r, u, seed, FIRE_RAMP, 1, 220, 0.45);
}
// The ball in flight: a round fireball with its flame streaming back along its path, the trail
// stretched by its speed, embers shed behind it.
function golfBall(ctx, f, x, y, u, seed) {
  const tr = f.trail ?? [];
  const [px, py] = tr.length > 3 ? tr[tr.length - 4] : [f.x - (f.dir || 1) * 8, f.y];
  let bx = px - f.x;
  let by = py - f.y;
  const d = Math.hypot(bx, by) || 1;
  bx /= d;
  by /= d;
  const r = GOLF.r;
  const L = Math.min(24, 6 + d * 0.6);
  glowAlong(ctx, x + bx * L * 0.35, y + by * L * 0.35, Math.atan2(-by, -bx), L * 0.6 + r, r * 1.4, FIRE.mid, 0.3);
  toonStreak(ctx, x, y, bx, by, L, r * 1.05, u, seed, FIRE_RAMP, 1, 280, 0.62);
  for (let i = 0; i < 4; i++) {
    const q = (u * 3 + i / 4) % 1;
    const dd = r + q * (L + 10);
    const side = Math.sin(i * 2.7 + u * 9) * 6 * q;
    glow(ctx, x + bx * dd - by * side, y + by * dd + bx * side - 8 * q * q, 2.4, FIRE.mid, 0.85 * (1 - q) * smooth(q / 0.15));
  }
}
// A splash of fire where the ball lands: a little crown of flame bursting up off the floor and
// tearing into tongues as it sinks back, in the geyser's bands. (`Rx` wide, `Ry` tall, over `life` s.)
function toonPop(ctx, x, y, Rx, Ry, u, life, seed, ramp = FIRE_RAMP, glowCol = FIRE.body) {
  const k = u / life;
  if (k >= 1) return;
  const g = easeOutBack(k / 0.22);
  const eat = smooth(k);
  const sd = seed * 97;
  floorGlow(ctx, x, y, Rx * 1.4, glowCol, 0.3 * (1 - eat));
  const H = Ry * g * (1 + 0.3 * eat);
  const W = Rx * (0.7 + 0.3 * g);
  toon(ctx, x - W * 1.1, y - H * 1.3, W * 2.2, H * 1.3 + 4, 1.8, (wy) => {
    const ny = (y - wy) / Math.max(1, H);
    if (ny < -0.1) return null;
    const scroll = (wy - y) * 0.6 + u * 110;
    return (wx) => {
      const nx = (wx - x) / W;
      // (A crown: low and wide, its middle tallest, the noise tearing upward tongues off its top.)
      const m = 1 - nx * nx - ny * ny * (1 + 0.6 * nx * nx);
      if (m < -0.3) return -1;
      const n = 0.72 * nz((wx - x) * 0.9 + sd, scroll) + 0.28 * nz((wx - x) * 1.8 + sd + 13, scroll * 1.4 + 5);
      return m * 1.25 - n * (0.45 + 1.1 * eat) + 0.12;
    };
  }, ramp, 1);
}
// The big burst at the end: a tall crown of fire bursting up, a ring of light running out along the
// floor, embers thrown up and out, and the game's curvy sparkle stars popping as it dies.
function golfBurst(ctx, f, x, y, u, seed) {
  const r = f.r ?? 80;
  const rk = smooth(u / 0.35);
  if (rk < 1) {
    ctx.save();
    ctx.globalAlpha = 0.5 * (1 - rk);
    ctx.strokeStyle = rgba(FIRE.mid, 1);
    ctx.lineWidth = 4 * (1 - rk) + 1;
    ctx.beginPath();
    ctx.ellipse(x, y, r * (0.3 + 0.8 * rk), r * 0.12 * (0.3 + 0.8 * rk), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  toonPop(ctx, x, y, r * 0.62, r * 0.95, u, 0.9, seed);
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (rnd(seed, i) - 0.5) * 2.4;
    const v = 90 + 70 * rnd(seed, i + 10);
    const q = Math.min(1, u / 0.8);
    const ea = smooth(q / 0.1) * (1 - smooth((q - 0.4) / 0.6));
    glow(ctx, x + Math.cos(a) * v * q, y - 20 + Math.sin(a) * v * q + 140 * q * q, 3, FIRE.mid, 0.9 * ea);
  }
  for (let i = 0; i < 4; i++) {
    const s = Math.sin(Math.PI * clamp01((u - 0.35 - i * 0.08) / 0.4));
    if (s > 0) twinkle(ctx, x + [-0.5, 0.45, -0.15, 0.25][i] * r, y - [0.9, 0.75, 1.15, 0.5][i] * r, 4 + 3 * s, FIRE, s);
  }
}

// ---- Blizzard (world/blizzard.js, remade 2026-12-05: "No cloud it's a blizzard needs bigger range
// it, it doesn't pull monsters just hits and slow") ----
// The whole storm round her, `back` its far half (drawn behind her and the monsters): a pale
// whiteout haze over the ground she covers, frost glowing on the floor, snow driven sideways on the
// wind right across it (flakes and soft round flurries, big near, small and faint far), wavy gusts
// of icy wind streaking through, and her staff's crystal blazing as she holds it up. It grows out
// from her as she raises the staff, its edges soft, and blows itself out when she lets go.
function blizzard(ctx, f, x, y, back) {
  const e = f.e ?? 0;
  const T = blizzStop(f.D ?? 1.5);
  const a = smooth((e - 0.06) / (BLIZZ.up + 0.2)) * (1 - smooth((e - T) / 0.3));
  if (a <= 0) return;
  const R = (f.R ?? 170) * (f.size ?? BLIZZ.grow);
  const H = 120;
  const sd = (f.seed ?? 0) * 97;
  const dir = f.dir || 1;
  const wrap = (v, m) => ((v % m) + m) % m;
  // (Soft at its edges: nothing pops in or out where the storm ends.)
  const edge = (px) => 1 - smooth((Math.abs(px - x) / R - 0.72) / 0.28);
  if (back) {
    floorGlow(ctx, x, y, R * 1.05, ICE.body, 0.28 * a);
    // The whiteout: a pale haze over the ground it covers, thickest low down.
    ctx.save();
    ctx.translate(x, y - H * 0.3);
    ctx.scale(1, (H * 0.75) / R);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    g.addColorStop(0, rgba(ICE.core, 0.3 * a));
    g.addColorStop(0.6, rgba(ICE.mid, 0.16 * a));
    g.addColorStop(1, rgba(ICE.mid, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // The snow, driven sideways on the wind and falling: each flake loops across the storm, big and
  // bright near (in front), small and faint far (behind).
  // (Toned down, the player: "the effects look pretty distracting", 2026-12-05: about half the
  // snow, streaks and gusts it had, the near layer lighter so she and the monsters read through it.)
  const N = back ? 22 : 16;
  const near = back ? 0 : 1;
  for (let i = 0; i < N; i++) {
    const k = i + 200 * near;
    const vx = dir * (150 + 70 * rnd(sd, k + 1)) * (back ? 0.75 : 1);
    const vy = 55 + 35 * rnd(sd, k + 2);
    const px = x - R + wrap(rnd(sd, k + 3) * 2 * R + vx * e, 2 * R);
    const yy = wrap(rnd(sd, k + 4) * H + vy * e, H);
    const py = y - H + yy + Math.sin(e * 3 + k) * 4;
    const fa = a * edge(px) * smooth(yy / 18) * (1 - smooth((yy - H + 14) / 14));
    if (fa <= 0.01) continue;
    if (i % 2 === 0) puffs(ctx, [[px, py, (back ? 1.8 : 2.6) + rnd(sd, k + 6)]], ICE, fa * (back ? 0.55 : 0.75));
    else snowflake(ctx, px, py, (back ? 2.4 : 3.2) + 1.4 * rnd(sd, k + 5), e * (2 + rnd(sd, k)) + k, fa * (back ? 0.6 : 0.8));
  }
  // The driven snow: short streaks of it slanting along the wind, fast.
  const D = back ? 7 : 8;
  for (let i = 0; i < D; i++) {
    const k = i + 400 + 200 * near;
    const vx = dir * (300 + 120 * rnd(sd, k + 1));
    const vy = 90 + 40 * rnd(sd, k + 2);
    const px = x - R + wrap(rnd(sd, k + 3) * 2 * R + vx * e, 2 * R);
    const yy = wrap(rnd(sd, k + 4) * H + vy * e, H);
    const py = y - H + yy;
    const fa = a * edge(px) * smooth(yy / 18) * (1 - smooth((yy - H + 14) / 14)) * (back ? 0.45 : 0.8);
    if (fa <= 0.01) continue;
    const L = 9 + 8 * rnd(sd, k + 5);
    const sp = Math.hypot(vx, vy);
    streak(ctx, [[px, py, back ? 1 : 1.4], [px - (vx / sp) * L * 0.5, py - (vy / sp) * L * 0.5, back ? 0.7 : 1], [px - (vx / sp) * L, py - (vy / sp) * L, 0.3]], ICE, fa);
  }
  // The gusts: wavy streaks of icy wind racing through it, low and high.
  const G = back ? 2 : 3;
  for (let i = 0; i < G; i++) {
    const k = i + 50 + 100 * near;
    const L = 70 + 50 * rnd(sd, k);
    const speed = (330 + 120 * rnd(sd, k + 1)) * (back ? 0.8 : 1);
    const span = 2 * R + L;
    const head = x - R + wrap(rnd(sd, k + 2) * span + speed * e, span);
    const hy = y - 10 - (H - 30) * rnd(sd, k + 3);
    const pts = [];
    for (let j = 0; j <= 10; j++) {
      const q = j / 10;
      const px = dir > 0 ? head - L * q : 2 * x - head + L * q;
      pts.push([px, hy + Math.sin(q * 5 + e * 7 + k) * 4, (back ? 2 : 3) * (1 - q) ** 0.8 + 0.3]);
    }
    const ga = a * edge(pts[0][0]) * edge(pts[10][0]) * (back ? 0.4 : 0.6);
    if (ga > 0.01) streak(ctx, pts, ICE, ga);
  }
  if (back) return;
  // Her staff's crystal, blazing (where the rock puts it: render/moves.js mgblizz), the snow
  // whirling off it.
  const lean = (blizzRock(e) * BLIZZ.rock * Math.PI) / 180;
  const tx = x + dir * (BLIZZ.ahead + Math.sin(lean) * 60);
  const ty = y - BLIZZ.tip;
  const lit = a * smooth((e - BLIZZ.up * 0.5) / 0.2);
  glow(ctx, tx, ty, 20, ICE.mid, 0.6 * lit);
  twinkle(ctx, tx, ty, 6 + 1.5 * Math.sin(e * 9), ICE, lit);
  for (let k = 0; k < 4; k++) {
    const q = (e * 1.4 + k / 4) % 1;
    const ang = q * Math.PI * 2 + k * 1.6;
    snowflake(ctx, tx + Math.cos(ang) * (6 + 16 * q), ty + Math.sin(ang) * (5 + 9 * q), 2.6 * (1 - q) + 1, e * 4 + k, lit * Math.sin(Math.PI * q));
  }
}
// Frost on a monster the Blizzard has chilled (world/blizzard.js chill), for as long as it's slowed:
// a pale frosty glow round it, a rime of frost on the floor at its feet, and a few snowflakes
// circling it slowly; fading in and out.
function chillFrost(ctx, f, x, y) {
  const [mx, my] = onMob(f, x, y);
  const t = f.t ?? 0;
  const left = (f.dur ?? 1) - t;
  const a = smooth(t / 0.15) * smooth(left / 0.3);
  if (a <= 0) return;
  const h = f.h ?? 30;
  const w = f.w ?? 30;
  const sd = (f.seed ?? 0) * 97;
  floorGlow(ctx, mx, my, w * 0.7 + 6, ICE.mid, 0.45 * a);
  glow(ctx, mx, my - h * 0.5, Math.max(w, h) * 0.7, ICE.mid, 0.2 * a);
  for (let i = 0; i < 3; i++) {
    const ang = t * 1.6 + (i * Math.PI * 2) / 3 + sd;
    snowflake(ctx, mx + Math.cos(ang) * (w * 0.55 + 4), my - h * (0.35 + 0.3 * rnd(sd, i)) + Math.sin(ang) * 4, 2.4, t * 2 + i, a * (0.65 + 0.35 * Math.sin(ang)));
  }
}

// ---- Healing Wave (world/hwave.js, 2026-12-05) ----
// (Her staff's crystal: held up high as she heaves it, then planted out in front after the tap;
// render/moves.js mghwave. px from her feet.)
const lerpN = (a, b, k) => a + (b - a) * k;
const HW_TIP_UP = { x: 5, y: 76 };
const HW_TIP_DOWN = { x: 3, y: 64 };
// The gathering (the player: a bigger look, 2026-12-05): as she heaves the staff up, its crystal
// lights up minty and droplets of water spiral in to it from all round, a ball of water swelling
// there; on the tap it flashes and bursts in a ring of droplets.
function healGather(ctx, f, x, y, u, seed) {
  const dir = f.dir || 1;
  const T = HWAVE.tap;
  const k = smooth(u / T);
  // (Up with the crystal as she heaves, then down with it as she brings it down to tap.)
  const dn = smooth((u - HWAVE.lift) / (T - HWAVE.lift));
  const tx = x + dir * lerpN(HW_TIP_UP.x, HW_TIP_DOWN.x, dn);
  const ty = y - lerpN(HW_TIP_UP.y, HW_TIP_DOWN.y, dn);
  if (u < T) {
    glow(ctx, tx, ty, 14 + 16 * k, HEAL.mid, 0.35 + 0.4 * k);
    for (let i = 0; i < 9; i++) {
      const q = clamp01((u - i * 0.022) / 0.2);
      if (q <= 0 || q >= 1) continue;
      const ang = (i / 9) * Math.PI * 2 + seed * 6 + q * 2.4;
      const rr = 46 * (1 - easeOut(q));
      orb(ctx, tx + Math.cos(ang) * rr, ty + Math.sin(ang) * rr * 0.8, 2.6 + 1.2 * q, HEAL, Math.sin(Math.PI * Math.min(1, q * 1.2)));
    }
    orb(ctx, tx, ty, 3 + 4 * k, HEAL, 0.5 + 0.5 * k);
    return;
  }
  // (The flash, down where the crystal lands on the tap, and the droplets bursting off it.)
  const v = u - T;
  const fx = x + dir * HW_TIP_DOWN.x;
  const fy = y - HW_TIP_DOWN.y;
  const fl = 1 - smooth(v / 0.3);
  if (fl <= 0) return;
  glow(ctx, fx, fy, 40 * easeOutBack(clamp01(v / 0.1)), HEAL.mid, 0.75 * fl);
  twinkle(ctx, fx, fy, 12 * Math.sin(Math.PI * clamp01(v / 0.26)), HEAL, 1);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + seed;
    const q = easeOut(clamp01(v / 0.3));
    orb(ctx, fx + Math.cos(ang) * 30 * q, fy + Math.sin(ang) * 24 * q + 14 * q * q, 3 * (1 - 0.5 * q), HEAL, fl);
  }
}
// The wave: a ring of water rising up off the floor round her as it rolls out to the edge of its
// reach, a clear minty wall with a white foam crest frothing along its top, a second smaller ring
// close behind it, the floor glowing wet in its wake and bubbles welling up off it. Its far half
// is drawn behind her (back, render/effects.js GROUND_FX) and its near half in front of her feet.
function healWave(ctx, f, x, y, u, seed, back) {
  const R = f.R ?? 150;
  const fade = 1 - smooth((u - 0.45) / 0.4);
  if (fade <= 0) return;
  if (back) {
    const q0 = easeOut(clamp01(u / 0.5));
    floorGlow(ctx, x, y, R * q0, HEAL.body, 0.4 * fade);
    floorGlow(ctx, x, y, R * q0 * 0.55, HEAL.mid, 0.35 * fade);
  }
  for (const [lag, size] of [[0, 1], [0.13, 0.6]]) {
    const q = easeOut(clamp01((u - lag) / 0.55));
    if (q <= 0) continue;
    const r = R * q;
    // (The near half only once it's out past her feet, so it never washes over her.)
    const a = (1 - smooth((u - lag - 0.32) / 0.36)) * fade * (back ? smooth(r / 30) : smooth((r - 40) / 30));
    if (a <= 0.02) continue;
    // (The wall rises as it sets off and sinks as it reaches the edge.)
    const hgt = 16 * size * Math.sin(Math.PI * Math.min(1, 0.15 + q * 0.85));
    const n = 22;
    const top = [];
    const bot = [];
    for (let i = 0; i <= n; i++) {
      const ang = back ? Math.PI + (i / n) * Math.PI : (i / n) * Math.PI;
      const wob = Math.sin(ang * 5 + u * 14 + seed * 9) * 2.5 * size;
      const px = x + Math.cos(ang) * r;
      const py = y + Math.sin(ang) * r * 0.22;
      bot.push([px, py]);
      top.push([px, py - hgt - wob]);
    }
    ctx.save();
    const g = ctx.createLinearGradient(0, y - hgt - r * 0.22, 0, y + r * 0.22);
    // (A crest of water, not a wall: bright at its top, clear by the floor.)
    g.addColorStop(0, rgba(HEAL.mid, 0.8 * a));
    g.addColorStop(0.35, rgba(HEAL.body, 0.42 * a));
    g.addColorStop(1, rgba(HEAL.body, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    top.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath();
    ctx.fill();
    // (Its crest: a white line of light, round foam puffs frothing along it.)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = rgba(HEAL.core, 0.85 * a);
    ctx.lineWidth = 2.4 * size;
    ctx.beginPath();
    top.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.stroke();
    ctx.restore();
    const foam = [];
    for (let i = 1; i < n; i += 2) foam.push([top[i][0], top[i][1] - 1, (2.6 + 1.6 * rnd(seed, i + lag * 50)) * size]);
    puffs(ctx, foam, HEAL, 0.9 * a);
  }
  if (!back) return;
  // (Bubbles welling up off the wet floor where it's passed, sparkles over them.)
  for (let i = 0; i < 14; i++) {
    const k = rnd(seed, i) * 2 - 1;
    const start = 0.06 + Math.abs(k) * 0.4;
    const q = clamp01((u - start) / 0.5);
    if (q <= 0 || q >= 1) continue;
    orb(ctx, x + k * R * 0.9 + Math.sin(q * 6 + i) * 3, y - 4 - 60 * easeOut(q) * (0.5 + rnd(seed, i + 40) * 0.7), 2.2 + 2 * rnd(seed, i + 80), HEAL, Math.sin(Math.PI * q));
  }
  for (let i = 0; i < 4; i++) {
    const q = clamp01((u - 0.1 - i * 0.07) / 0.45);
    if (q <= 0 || q >= 1) continue;
    twinkle(ctx, x + (rnd(seed, i + 120) * 2 - 1) * R * 0.6, y - 30 - 40 * q, 4 * Math.sin(Math.PI * q), HEAL, Math.sin(Math.PI * q));
  }
}
// Healed: a soft glow round them, bubbles rising round them and a twinkle over their head.
function healGlow(ctx, f, x, y, u, seed, big = true) {
  const h = f.h ?? 40;
  const fade = Math.sin(Math.PI * clamp01(u / (f.dur ?? 0.8)));
  if (fade <= 0) return;
  if (big) glow(ctx, x, y - h * 0.5, h * 0.8, HEAL.mid, 0.22 * fade);
  const n = big ? 7 : 3;
  for (let i = 0; i < n; i++) {
    const q = clamp01((u - i * 0.06) / ((f.dur ?? 0.8) * 0.8));
    if (q <= 0 || q >= 1) continue;
    const ang = (i / n) * Math.PI * 2 + seed * 6;
    orb(ctx, x + Math.cos(ang) * h * 0.45, y - h * 0.15 - h * 1.1 * easeOut(q), (big ? 3.2 : 2.4) * (1 - 0.4 * q), HEAL, Math.sin(Math.PI * q));
  }
  if (big) twinkle(ctx, x, y - h - 10 - 10 * easeOut(u / 0.5), 6 * fade, HEAL, fade);
}

// ---- Thunder Blink (world/tblink.js, 2026-12-05) ----
// Her middle, where the lightning gathers and leaves from.
const BLINK_MID = 22;
// The crackle as she gathers herself: sparks drawn in to her middle, little arcs flickering round
// her; then as she goes, a flash and a ring of sparks popping out where she stood.
function blinkIn(ctx, f, x, y, u, seed) {
  const cy = y - BLINK_MID;
  const go = TBLINK.go;
  if (u < go + 0.02) {
    const k = clamp01(u / go);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + seed * 6;
      const rr = 30 * (1 - k) + 4;
      twinkle(ctx, x + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * 0.8, 3.2, ZAP, 0.4 + 0.6 * k);
    }
    for (let i = 0; i < 2; i++) {
      const a0 = seed * 9 + i * 3 + Math.floor(u * 40);
      beam(ctx, arcPts(x + Math.cos(a0) * 14, cy + Math.sin(a0) * 16, x + Math.cos(a0 + 2) * 12, cy + Math.sin(a0 + 2) * 14, 3, u * 60 + i, seed + i, 8), 1.2, BOLT, k);
    }
  }
  const v = u - go;
  if (v < 0) return;
  glow(ctx, x, cy, 24 * easeOutBack(v / 0.1), ZAP.mid, 0.8 * (1 - smooth(v / 0.18)));
  const go2 = easeOut(v / 0.22);
  const fade = 1 - smooth((v - 0.06) / 0.18);
  if (fade > 0) {
    const ring = [];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + rnd(seed, i) * 0.4;
      ring.push([x + Math.cos(ang) * 28 * go2, cy + Math.sin(ang) * 22 * go2, 3.4 * (1 - 0.5 * go2)]);
    }
    puffs(ctx, ring, ZAP, fade);
  }
}
// The streak: a bolt of lightning racing from where she was to where she's going, a bright ball of
// light at its head (her), its tail catching up behind; once there it hangs a moment, crackling,
// and fades into a trail of sparkles.
function blinkStreak(ctx, f, x, y, u, seed) {
  const x0 = x;
  const y0 = y - BLINK_MID;
  const x1 = x + (f.tx ?? 0);
  const y1 = y + (f.ty ?? 0) - BLINK_MID;
  const run = TBLINK.out - TBLINK.go;
  const head = easeOut(u / run);
  const tail = easeOut((u - run * 0.4) / 0.22);
  const fade = 1 - smooth((u - run - 0.06) / 0.25);
  const at = (k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  const [hx, hy] = at(head);
  const [sx, sy] = at(Math.min(head, tail));
  const L = Math.hypot(hx - sx, hy - sy);
  if (fade > 0 && L > 2) {
    const main = arcPts(sx, sy, hx, hy, Math.min(8, L * 0.05), u * 60, seed, 18, 1.4);
    outline(ctx, main, 14, ZAP.body, 0.3 * fade);
    beam(ctx, main, 3.4, BOLT, fade);
    beam(ctx, arcPts(sx, sy, hx, hy, Math.min(12, L * 0.08), u * 50 + 3, seed + 1, 14, 2), 1.4, BOLT, 0.7 * fade);
  }
  // (Her, as a ball of light at its head, till she pops out.)
  if (u < run + 0.03) {
    glow(ctx, hx, hy, 22, ZAP.mid, 0.9);
    orb(ctx, hx, hy, 6, BOLT, 1);
    twinkle(ctx, hx, hy, 8, ZAP, 1);
  }
  // (The sparkles it leaves along the way.)
  for (let i = 0; i < 7; i++) {
    const k = (i + 0.5) / 7;
    if (k > head) continue;
    const sv = Math.sin(Math.PI * clamp01((u - run * k - 0.04) / 0.45));
    if (sv <= 0) continue;
    const [px, py] = at(k);
    twinkle(ctx, px + (rnd(seed, i) - 0.5) * 10, py + (rnd(seed, i + 9) - 0.5) * 12 - 6 * sv, 2.5 + 2 * sv, ZAP, sv);
  }
}
// Out of it: a flash where she lands, a ring of spark puffs popping out round her and a few
// twinkles hopping off, a ring of light on the floor if she's standing.
function blinkOut(ctx, f, x, y, u, seed) {
  const cy = y - BLINK_MID;
  glow(ctx, x, cy, 34 * easeOutBack(u / 0.1), ZAP.mid, 0.85 * (1 - smooth(u / 0.3)));
  twinkle(ctx, x, cy, 12 * Math.sin(Math.PI * clamp01(u / 0.25)), ZAP, 1);
  const go = easeOut(u / 0.3);
  const fade = 1 - smooth((u - 0.12) / 0.28);
  if (fade > 0) {
    const ring = [];
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + rnd(seed, i) * 0.4;
      ring.push([x + Math.cos(ang) * 34 * go, cy + Math.sin(ang) * 26 * go, 3.8 * (1 - 0.5 * go)]);
    }
    puffs(ctx, ring, ZAP, fade);
  }
  floorGlow(ctx, x, y, 26 * easeOut(u / 0.2), ZAP.mid, 0.5 * (1 - smooth(u / 0.4)));
  for (let i = 0; i < 4; i++) {
    const q = clamp01((u - 0.05 - i * 0.04) / 0.4);
    if (q <= 0 || q >= 1) continue;
    const ang = -Math.PI / 2 + (rnd(seed, i + 20) - 0.5) * 2.4;
    twinkle(ctx, x + Math.cos(ang) * 40 * q, cy + Math.sin(ang) * 36 * q + 30 * q * q, 3 + 2 * Math.sin(Math.PI * q), ZAP, Math.sin(Math.PI * q));
  }
}

// ---- Lightning Rod (world/rod.js, 2026-12-05) ----
// The storm cloud's bands: a slate-blue belly up to a white top, soft at the edges.
const CLOUD_RAMP = [[0, hex('#5f6fae'), 0.64], [0.22, hex('#8394d0'), 0.86], [0.5, hex('#cbd6f3'), 0.95], [0.78, hex('#f4f7ff'), 1]];
// Its puffs, round its middle: [x, y, r] in units of its size (a flat belly, bumps on top).
const PUFFS = [[-0.62, 0.12, 0.42], [-0.22, -0.2, 0.52], [0.3, -0.12, 0.48], [0.7, 0.14, 0.36], [0.02, 0.18, 0.5]];
// The whole thing, from the THUNK: sparks running up her staff and along the floor to where the
// rod springs up out of it; the little rod (a round stone foot, a gold shaft with two rings, a glass
// ball on top full of lightning); the cloud gathering over it, bobbing, lit from inside as it
// strikes; each strike cracking down onto the ball and jumping from it monster to monster; and at
// the end the cloud drifting apart as the rod sinks back into the floor.
function lightningRod(ctx, f, x, y, u, seed) {
  const end = smooth((u - (f.dur - 0.5)) / 0.5);
  const sd = seed * 97;
  // The THUNK: a flash on the floor where the staff's foot hit, sparks up the staff and along the
  // floor to the rod.
  const fx = x + (f.from ?? 0) + (f.dir || 1) * 12;
  const fy = y + (f.fy ?? 0);
  if (u < 0.6) {
    const v = u / 0.6;
    floorGlow(ctx, fx, fy, 30 * easeOut(v / 0.3), ZAP.mid, 0.8 * (1 - smooth(v)));
    for (let i = 0; i < 3; i++) {
      const q = clamp01((u - i * 0.05) / 0.3);
      if (q > 0 && q < 1) twinkle(ctx, fx + Math.sin(q * 9 + i) * 2, fy - 6 - q * 52, 3.5 * Math.sin(q * Math.PI), ZAP, 1);
    }
    const run = easeOut(u / 0.16);
    const fade = 1 - smooth((u - 0.16) / 0.25);
    for (let k = 0; k < 2; k++) beam(ctx, arcPts(fx, fy - 1, fx + (x - fx) * run, y - 1, 2.5, u * 60 + k * 2, seed + k, 10), 1, ZAP, 0.8 * fade);
  }
  // The rod, springing up out of the floor (and sinking back at the end).
  const last = f.zaps?.at(-1);
  const since = last ? u - last.t : 9;
  const hot = 1 - smooth(since / 0.35);
  drawRod(ctx, x, y, u, f, end, since);
  // The cloud, gathering over it, bobbing, lit from inside as it strikes, drifting apart at the end.
  const g = easeOutBack(u / ROD.gather);
  if (g > 0.02) {
    const S = 26 * g * (1 + 0.25 * end);
    const cx = x + Math.sin(u * 1.7 + sd) * 3;
    const cy = y - ROD.high + Math.sin(u * 2.3 + sd) * 2;
    const flash = hot * (0.6 + 0.4 * Math.sin(u * 80));
    // (Toned down 2026-12-05, "distracting": its glow and strikes lighter, the strikes thinner.)
    glow(ctx, cx, cy, S * 1.25, ZAP.body, 0.1 + 0.18 * flash);
    const eat = 0.3 + 0.9 * end + 0.5 * (1 - Math.min(1, g));
    toon(ctx, cx - S * 1.2, cy - S * 0.85, S * 2.4, S * 1.5, 1.6, (wy) => (wx) => {
      const dx = (wx - cx) / S;
      const dy = (wy - cy) / S;
      if (dy > 0.62) return -1;
      let v = -1;
      for (const [px, py, pr] of PUFFS) {
        const ex = (dx - px) / pr;
        const ey = (dy - py) / pr;
        const d = ex * ex + ey * ey;
        // (Each puff lit from above: its top cream, its belly lilac.)
        if (d < 1.2) v = Math.max(v, (1 - d) * 0.8 + 0.32 * -ey + 0.18);
      }
      // (Its flat belly, and its edges worn soft by drifting noise.)
      v -= smooth((dy - 0.35) / 0.3) * 0.6;
      const n = nz(wx * 0.9 + sd - u * 6, wy * 0.9 + sd);
      return v - n * eat * 0.5 + 0.12 * flash;
    }, CLOUD_RAMP, 1 - end);
    glow(ctx, cx, cy + S * 0.15, S * 0.9, ZAP.mid, 0.28 * flash);
    // The strikes: down onto the ball, then from it to each in turn, each jump a beat later.
    for (const z of f.zaps ?? []) {
      const a = u - z.t;
      if (a < 0 || a > 0.4) continue;
      const fade = 1 - smooth((a - 0.1) / 0.25);
      const top = [cx + (z.seed - 0.5) * 10, cy + S * 0.45];
      const pts = z.pts.map(([px, py]) => [x + px, y + py]);
      const legs = [[top, pts[0]], ...pts.slice(1).map((pt, i) => [pts[i], pt])];
      legs.forEach(([p0, p1], i) => {
        const reach = easeOut((a - 0.035 * i) / 0.04);
        if (reach <= 0) return;
        const ex = p0[0] + (p1[0] - p0[0]) * reach;
        const ey = p0[1] + (p1[1] - p0[1]) * reach;
        const L = Math.hypot(ex - p0[0], ey - p0[1]);
        const main = arcPts(p0[0], p0[1], ex, ey, Math.min(6, L * 0.06), a * 60 + i, z.seed + i, 14, 1.6);
        const w = i ? 0.75 : 1;
        outline(ctx, main, 7 * w, ZAP.body, 0.2 * fade);
        beam(ctx, main, 1.9 * w, BOLT, fade);
        glow(ctx, p1[0], p1[1], 11 * w, ZAP.mid, 0.4 * fade * reach);
      });
    }
    // (Drifting apart: a few twinkles as it goes.)
    if (end > 0) for (let i = 0; i < 3; i++) {
      const sv = Math.sin(Math.PI * clamp01((end - i * 0.15) / 0.6));
      if (sv > 0) twinkle(ctx, cx + [-0.8, 0.9, 0.1][i] * S, cy - [0.2, 0.1, 0.7][i] * S, 3 + 2 * sv, ZAP, sv);
    }
  }
}

// The lightning rod (redrawn 2026-12-05, the player: "the placed staff needs a heavy redraw"): a
// little storm spire. A round stone it stands in, two leaves at its foot; a deep blue steel shaft,
// lit down one side, a copper wire wound round it; a pink ribbon bow tied under its gold collar,
// fluttering; a gold crescent cradle on top holding a glass ball with lightning swirling in it.
// It springs up out of the floor with a stretch and a squash and wobbles to a stop; struck, the ball
// blazes, a pulse of light runs down the wire into the floor, and it gives a little jolt.
const ROD_C = { ink: hex('#3a3f86'), steel: [hex('#8aa2ec'), hex('#4c63c0'), hex('#2e3d8e')], gold: hex('#f6cf6a'), goldDk: hex('#c48c3a'), goldLt: hex('#fff1bf'), wire: hex('#f0a860'), wireDk: hex('#b0643a'), stone: [hex('#e2ddf2'), hex('#aaa2cc')], leaf: hex('#9fd889'), leafDk: hex('#5f9c5a'), bow: hex('#ff9fc2'), bowDk: hex('#d0628c') };
function drawRod(ctx, x, y, u, f, end, since) {
  const H = ROD.tall;
  const k = (u - 0.08) / 0.3;
  if (k <= 0) return;
  // (Up with a stretch, settling with a squash; sinking back into the floor at the end.)
  const grow = easeOutBack(k) * (1 - easeOut(end));
  if (grow < 0.03) return;
  const sy = grow * (1 + 0.12 * bump01((k - 0.15) / 0.5) - 0.1 * bump01((k - 0.55) / 0.45));
  const sx = 1 / Math.sqrt(Math.max(0.6, sy));
  const a = Math.max(0, u - 0.38);
  const jolt = since < 0.4 ? Math.sin(since * 40) * Math.exp(-since * 9) : 0;
  const rot = 0.1 * Math.sin(a * 16) * Math.exp(-a * 5) + 0.05 * jolt;
  const hot = 1 - smooth(since / 0.35);
  ctx.save();
  // (Its soft shadow on the floor first, not turned with it.)
  ctx.fillStyle = rgba(ROD_C.ink, 0.16);
  ctx.beginPath();
  ctx.ellipse(x, y + 0.5, 11 * Math.min(1, grow), 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sx, sy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const inkLine = (w) => {
    ctx.strokeStyle = rgba(ROD_C.ink, 0.85);
    ctx.lineWidth = w;
    ctx.stroke();
  };
  // The shaft: tapering, lit down its left side.
  const top = -H * 0.78;
  const shaft = () => {
    ctx.beginPath();
    ctx.moveTo(-1.9, -2);
    ctx.lineTo(-1.35, top);
    ctx.lineTo(1.35, top);
    ctx.lineTo(1.9, -2);
    ctx.closePath();
  };
  const sg = ctx.createLinearGradient(-2, 0, 2, 0);
  sg.addColorStop(0, rgba(ROD_C.steel[0], 1));
  sg.addColorStop(0.45, rgba(ROD_C.steel[1], 1));
  sg.addColorStop(1, rgba(ROD_C.steel[2], 1));
  shaft();
  ctx.fillStyle = sg;
  ctx.fill();
  inkLine(0.8);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-1.1, -4);
  ctx.lineTo(-0.8, top + 2);
  ctx.stroke();
  // The copper wire wound round it, each turn bowing down across its front; struck, a pulse of
  // light runs down it into the floor.
  const pulse = since < 0.4 ? top + (-2 - top) * clamp01((since - 0.03) / 0.22) : 99;
  for (let wy = -5; wy > top + 3; wy -= 3.6) {
    const w = 1.6 + 0.3 * (wy / top);
    for (const [c, lw, dy] of [[ROD_C.wireDk, 1.3, 0.35], [ROD_C.wire, 0.9, 0]]) {
      ctx.strokeStyle = rgba(c, 1);
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-w - 0.2, wy + 1 + dy);
      ctx.quadraticCurveTo(0, wy + 1.9 + dy, w + 0.2, wy - 0.6 + dy);
      ctx.stroke();
    }
    const lit = Math.max(0, 1 - Math.abs(wy - pulse) / 5) * (1 - smooth((since - 0.25) / 0.15));
    if (lit > 0.02) glow(ctx, 0, wy + 0.6, 5, ZAP.mid, 0.9 * lit);
  }
  // Its foot: a round stone it stands in, lit on top, a leaf either side.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 5.5, -1.6);
    ctx.rotate(side * 0.7);
    ctx.beginPath();
    ctx.ellipse(0, -1.6, 1.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = rgba(ROD_C.leaf, 1);
    ctx.fill();
    ctx.strokeStyle = rgba(ROD_C.leafDk, 0.9);
    ctx.lineWidth = 0.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0.6);
    ctx.lineTo(0, -3);
    ctx.stroke();
    ctx.restore();
  }
  const stone = ctx.createLinearGradient(0, -5.5, 0, 0);
  stone.addColorStop(0, rgba(ROD_C.stone[0], 1));
  stone.addColorStop(1, rgba(ROD_C.stone[1], 1));
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.bezierCurveTo(-7.4, -4.6, -3, -6, 0, -6);
  ctx.bezierCurveTo(3, -6, 7.4, -4.6, 7, 0);
  ctx.closePath();
  ctx.fillStyle = stone;
  ctx.fill();
  inkLine(0.8);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(-1.2, -1.2, 4, -2.6, -1.9);
  ctx.stroke();
  // (The shaft going in: a little dark ring where it meets the stone.)
  ctx.fillStyle = rgba(ROD_C.ink, 0.35);
  ctx.beginPath();
  ctx.ellipse(0, -5.6, 2.4, 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  // The ribbon bow under the collar: two round loops and two tails fluttering back.
  const by = top + 3;
  const fl = Math.sin(u * 7) * 0.8;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, by);
    ctx.bezierCurveTo(side * 1.5, by + 3, side * (2.4 + 0.3 * fl), by + 6 + fl, side * (1.2 + 0.4 * fl), by + 8 + fl);
    ctx.strokeStyle = rgba(ROD_C.bowDk, 1);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = rgba(ROD_C.bow, 1);
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 2.6, by - 0.4, 2.3, 1.5, side * (-0.35 + 0.08 * fl), 0, Math.PI * 2);
    ctx.fillStyle = rgba(ROD_C.bow, 1);
    ctx.fill();
    ctx.strokeStyle = rgba(ROD_C.bowDk, 0.95);
    ctx.lineWidth = 0.6;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.ellipse(side * 2.6 - 0.5, by - 0.9, 0.8, 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(0, by, 1.1, 1.1, 0, 0, Math.PI * 2);
  ctx.fillStyle = rgba(ROD_C.bowDk, 1);
  ctx.fill();
  // The gold collar, and the crescent cradle curling up round the ball.
  const oy = -H - 2;
  for (const [c, lw] of [[ROD_C.ink, 2.8], [ROD_C.goldDk, 2], [ROD_C.gold, 1.3]]) {
    ctx.strokeStyle = c === ROD_C.ink ? rgba(c, 0.85) : rgba(c, 1);
    ctx.lineWidth = lw;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 0.8, top - 1);
      ctx.bezierCurveTo(side * 5.6, top - 2.5, side * 7.4, oy + 2, side * 4.6, oy - 3.6);
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.ellipse(0, top - 0.6, 2.8, 1.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = rgba(ROD_C.gold, 1);
  ctx.fill();
  inkLine(0.7);
  ctx.fillStyle = rgba(ROD_C.goldLt, 1);
  ctx.beginPath();
  ctx.ellipse(-0.9, top - 1, 1, 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // The glass ball, lightning swirling in it, blazing as it's struck.
  glow(ctx, 0, oy, 10 + 12 * hot, ZAP.body, 0.3 + 0.45 * hot);
  const bg = ctx.createRadialGradient(-1.2, oy - 1.4, 0, 0, oy, 5.4);
  bg.addColorStop(0, rgba(ZAP.core, 1));
  bg.addColorStop(0.45, rgba(ZAP.mid, 1));
  bg.addColorStop(1, rgba(ZAP.body, 1));
  ctx.beginPath();
  ctx.arc(0, oy, 5, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = rgba(ZAP.edge, 0.8);
  ctx.lineWidth = 0.7;
  ctx.stroke();
  const sw = u * 6;
  beam(ctx, [[Math.cos(sw) * 3, oy + Math.sin(sw) * 3], [Math.cos(sw + 2.2) * 1.2, oy + Math.sin(sw + 2.2) * 1.2], [Math.cos(sw + 3.6) * 3, oy + Math.sin(sw + 3.6) * 3]], 0.45, ZAP, 0.9);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.ellipse(-1.8, oy - 2, 1.2, 0.8, -0.6, 0, Math.PI * 2);
  ctx.fill();
  // (Its gold tips round, over the ball's sides.)
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * 4.6, oy - 3.6, 1.1, 0, Math.PI * 2);
    ctx.fillStyle = rgba(ROD_C.gold, 1);
    ctx.fill();
    inkLine(0.6);
  }
  // (Static now and then crawling round the ball while it waits.)
  const cr = Math.max(0, Math.sin(u * 5.3 + (f.seed ?? 0) * 97)) ** 6;
  if (cr > 0.05) for (let q = 0; q < 2; q++) beam(ctx, arcPts(q ? 6 : -6, oy + 2, q ? 9.5 : -9.5, oy - 4, 1.6, u * 40 + q, (f.seed ?? 0) + q, 6), 0.6, ZAP, cr);
  ctx.restore();
}
const bump01 = (t) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI));

// The Flame Geyser, in toon fire (the player's pick over a drawn-art redo, 2026-12-05). Anticipation:
// the floor turns molten where it'll come, a pool of fire churning in its bands. Climax: it erupts, a
// pillar of fire shooting up out of the pool (overshooting, then settling), its whole body flowing up,
// the noise tearing tongues off its edges, brightest as it bursts, blobs of flame pinching off its tip
// and floating up. Dissipation (short, low contrast): it sinks, eaten away from the top down, the pool
// cooling and shrinking last, breaking up into embers and the game's curvy sparkle stars.
const GEYSER = { erupt: 0.1, die: 0.74, gone: 1.2 };
function geyser(ctx, f, x, y, u, seed) {
  // (About 150 tall: the first was "too big". Its hit box is the same, world/melee.js.)
  const W = Math.max(34, f.r ?? 40);
  const tall = Math.min(f.tall ?? 200, 150);
  const G = GEYSER;
  const warm = smooth(u / G.erupt);
  const k = u - G.erupt;
  const rise = k > 0 ? easeOutBack(k / 0.22) : 0;
  const die = smooth((u - G.die) / (G.gone - G.die));
  const H = tall * rise * (1 - 0.7 * die);
  const pool = warm * (1 - smooth((u - 0.8) / 0.4));
  const burst = k > 0 ? 1 - smooth(k / 0.3) : 0;
  const burning = Math.min(1, rise) * (1 - die);
  const sd = seed * 97;
  // A soft warm light on the floor under it all (low contrast, under the fire).
  // (The pool and its glow kept snug round the pillar's foot: "make the starter area smaller".)
  floorGlow(ctx, x, y, W * (1.2 + 0.5 * warm), FIRE.body, 0.26 * pool + 0.12 * burst);
  const sway = (t) => Math.sin(t * 3 - u * 6 + seed * 5) * W * 0.14 * t + Math.sin(u * 3.5 + seed * 7) * W * 0.22 * t * t;
  // Blobs of flame pinching off the tip and floating up, each a little teardrop shrinking away.
  const blobs = [];
  for (let j = 0; j < 3 && H > 1; j++) {
    const life = (Math.max(0, k) * 1.7 + j / 3) % 1;
    // (Small and torn, never far from the tip: big round ones flying off read as eggs.)
    const r = W * 0.24 * Math.min(1, life * 6) * (1 - life) * burning;
    if (r > 2) blobs.push({ x: x + sway(1) + Math.sin(j * 2.1 + life * 4) * W * 0.25, y: y - H * (0.95 + 0.3 * life) - 4, r });
  }
  const top = H > 1 ? y - H * 1.4 - 20 : y - W * 0.6;
  const bw = W * 3.6;
  toon(ctx, x - bw / 2, top, bw, y + 8 - top, 1.6, (wy) => {
    const t = H > 1 ? (y - wy) / H : -1;
    // The pillar's row: its middle (swaying, the top more), its half width (a wide flared foot
    // where it bursts out of the pool, a full body, narrowing into a point up top).
    const col = t > -0.05 && t < 1.35;
    const cx = col ? x + sway(Math.max(0, t)) : 0;
    const taper = 1 - 0.55 * smooth((t - 0.45) / 0.7);
    const hw = col ? W * (0.6 + 0.14 * Math.sin(Math.min(1, t) * 2.6) + 0.45 * (1 - smooth(t / 0.12))) * taper * (1 - 0.3 * die) : 1;
    const py = (wy - y) / (W * 0.26);
    const inPool = pool > 0 && py > -1.3 && py < 0.6;
    const bs = blobs.filter((b) => Math.abs(wy - b.y) < b.r * 2.7);
    if (!col && !inPool && !bs.length) return null;
    // (The noise stretched tall and scrolled up fast: it tears the fire into upward tongues and
    // streaks, the way drawn flame flows; round noise only wobbled a tube.)
    const scroll = (wy - y) * 0.5 + u * 90;
    const gone = 1.5 * die;
    return (wx) => {
      let v = -1;
      // (Far outside the pillar and the pool: nothing to draw, skip the noise.)
      if (col && Math.abs(wx - cx) < hw * 1.05 + W * 0.32) {
        const wob = (nz((wx - x) * 0.5 + sd, scroll * 0.4 + 40) - 0.5) * W * 0.6;
        const dx = Math.abs(wx + wob - cx) / hw;
        // (Mask minus noise, the usual toon-fire erosion: the middle stays yellow with cream streaks,
        // the sides and the top tear into tongues. The top falls off sooner at the sides than in the
        // middle, a rounded point; by height alone it cut a flat, square top through the streaks.)
        const m = Math.max(0, 1 - dx * dx) * (1 - smooth((t - 0.4 + 0.35 * dx * dx) / 0.8));
        // (The fine layer kept light: strong, it tore the tips into sharp spikes.)
        const n = 0.76 * nz((wx - x) * 2.1 + sd, scroll) + 0.24 * nz((wx - x) * 3.4 + sd + 31, scroll * 1.5 + 17);
        v = m * 1.2 - n * 0.85 + 0.06 - gone + 0.3 * burst * m;
      }
      if (inPool && Math.abs(wx - x) < W * (0.85 + 0.25 * warm)) {
        const dx = (wx - x) / (W * (0.85 + 0.25 * warm));
        const m = Math.max(0, 1 - dx * dx - py * py) * pool;
        const pv = m * 1.05 - nz((wx - x) * 0.7 + sd + 60, (wy - y) * 0.5 + u * 30) * 0.62 + 0.02;
        if (pv > v) v = pv;
      }
      for (const b of bs) {
        // (A teardrop: round below, drawn up into a soft tip above.)
        const dy = (wy - b.y) * (wy < b.y ? 0.38 : 1);
        const d = Math.hypot(wx - b.x, dy) / b.r;
        if (d >= 1) continue;
        const bv = (1 - d * d) * 1.1 - nz((wx - b.x) * 2.1 + sd + 90, scroll) * 0.7 + 0.08;
        if (bv > v) v = bv;
      }
      return v;
    };
  }, FIRE_RAMP, 1);
  // Embers rising off it while it burns.
  for (let i = 0; i < 6; i++) {
    const q = (u * 0.9 + i / 6) % 1;
    const ex = x + sway(q) + (i % 2 ? 1 : -1) * W * (0.7 + 0.3 * rnd(seed, i + 9));
    const ey = y - (H + 20) * q * 1.1;
    glow(ctx, ex, ey, 2.5 + 1.5 * rnd(seed, i), FIRE.mid, 0.9 * Math.sin(q * Math.PI) * burning);
  }
  // As it dies: the game's curvy sparkle stars popping where the fire was, one after another.
  if (die > 0 && die < 1) {
    for (let i = 0; i < 5; i++) {
      const s = Math.sin(Math.PI * clamp01((die - i * 0.1) / 0.5));
      if (s <= 0) continue;
      const hy = 0.25 + 0.15 * i;
      twinkle(ctx, x + sway(hy) + (i % 2 ? 1 : -1) * W * (0.3 + 0.12 * i), y - tall * hy - 10 * s, 5 + 3 * s, FIRE, s);
    }
  }
}

// The bolt hammered down from the air: from the staff's head down to the floor under them, one
// bright wavy bolt (gold under its violet edge, its waves scaled to its length) with two thin ones
// twining round it and two forks peeling off it, shot down in an instant; a second strike cracks
// down the same way a beat later, then it fades. Where it lands: a big flash and a dome of light,
// crackles running round it along the floor, a glow lying on the floor, little balls of lightning
// hopping away along the floor, twinkles popping up, and static still crawling over the spot after.
function skyBolt(ctx, f, x, y, p, u, seed) {
  const ox = x + ((f.ox ?? f.x) - f.x);
  const oy = y + ((f.oy ?? f.y - 160) - f.y);
  const reach = easeOut(u / 0.05);
  const ex = ox + (x - ox) * reach;
  const ey = oy + (y - oy) * reach;
  const L = Math.hypot(ex - ox, ey - oy);
  const amp = Math.min(7, L * 0.045);
  // (Two strikes: the first, then a second down the same path a beat later.)
  const s1 = 1 - smooth((u - 0.06) / 0.12);
  const s2 = Math.max(0, Math.sin(clamp01((u - 0.13) / 0.2) * Math.PI));
  const fade = Math.max(s1, 0.85 * s2, 0.6 * (1 - smooth((u - 0.3) / 0.3))) * (1 - smooth((u - 0.34) / 0.3));
  if (fade > 0) {
    glow(ctx, ox, oy, 20, ZAP.mid, 0.8 * fade);
    const sd = u < 0.12 ? seed : seed + 0.37;
    for (let k = 0; k < 2; k++) beam(ctx, arcPts(ox, oy, ex, ey, amp * (2.2 + 0.8 * k), u * (k ? -70 : 55) + k * 2, sd + k, 16), 1.6, ZAP, 0.6 * fade);
    for (let i = 0; i <= 6; i++) glow(ctx, ox + ((ex - ox) * i) / 6, oy + ((ey - oy) * i) / 6, 15, ZAP.mid, 0.25 * fade);
    const main = arcPts(ox, oy, ex, ey, amp, u * 60, sd, 28, 2.2);
    // (A deep violet outline under it, then the bolt itself three times as thick as it was: a thin
    // pale bolt read as a hairline at game size.)
    const fl = 0.95 + 0.12 * Math.sin(u * 70);
    outline(ctx, main, 22 * fl, ZAP.body, 0.22 * fade);
    outline(ctx, main, 12 * fl, ZAP.body, 0.4 * fade);
    beam(ctx, main, 4 * fl, BOLT, fade);
    // (Forks peeling off it partway down, short, curving out and down.)
    for (const [at, side] of [[8, -1], [13, 1]]) {
      const [fx, fy] = main[Math.min(main.length - 1, at)];
      const tx = fx + side * (18 + 10 * rnd(sd, at));
      const ty = fy + 16 + 10 * rnd(sd, at + 1);
      const fk = fade * (1 - smooth((u - 0.04) / 0.14)) * reach;
      const fork = arcPts(fx, fy, tx, ty, 3, u * 50 + at, sd + at, 6);
      outline(ctx, fork, 9, ZAP.body, 0.3 * fk);
      beam(ctx, fork, 2.6, BOLT, fk);
    }
  }
  if (u < 0.04) return;
  const v = u - 0.04;
  const land = 1 - smooth((v - 0.35) / 0.5);
  glow(ctx, x, y - 14, 46 * easeOutBack(v / 0.1), ZAP.mid, 0.7 * (1 - smooth(v / 0.35)));
  floorGlow(ctx, x, y, 74 * easeOut(v / 0.15), ZAP.body, 0.35 * land);
  floorGlow(ctx, x, y, 46 * easeOutBack(v / 0.12), ZAP.mid, 0.9 * (1 - smooth(v / 0.45)));
  const R = 26 + 30 * easeOut(v / 0.25);
  for (let i = 0; i < 5; i++) {
    const a0 = (i / 5) * Math.PI * 2 + v * 5 * (i % 2 ? -1 : 1) + rnd(seed, i);
    const pts = [];
    for (let kk = 0; kk <= 6; kk++) {
      const a = a0 + kk * 0.16;
      const rr = R * (1 + 0.06 * Math.sin(kk * 2.1 + v * 50 + i));
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.22 - 2]);
    }
    beam(ctx, pts, 1.4, ZAP, land * (1 - smooth((v - 0.2) / 0.3)));
  }
  // The strike's burst, as toon lightning: a ball of plasma blooming out of the spot (wider than
  // tall, sat on the floor), the noise boiling outward through it so its rim breaks into wisps, then
  // eaten away from the outside in.
  const pb = v / 0.36;
  if (pb < 1) {
    const Rb = 40 * easeOut(Math.min(1, pb / 0.25));
    const cy = y - 12;
    const sd = seed * 97;
    toon(ctx, x - Rb * 1.4, cy - Rb * 1.2, Rb * 2.8, Rb * 1.2 + 14, 1.8, (wy) => (wx) => {
      const dx = wx - x;
      const dy = wy - cy;
      const r = Math.hypot(dx, dy * 1.9) / Math.max(1, Rb);
      const n = nz(Math.atan2(dy, dx) * (NS / (Math.PI * 2)) + sd, r * 16 - v * 80 + sd);
      return (1 - r * r) * 1.15 - n * (0.6 + 1.5 * smooth(pb)) + 0.1;
    }, ZAP_RAMP, 1);
  }
  // (No balls of lightning hopping off along the floor: lying there they read as purple eggs.)
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (rnd(seed, i + 50) - 0.5) * 2.2;
    const d = 20 + 55 * easeOut(v / 0.4);
    twinkle(ctx, x + Math.cos(a) * d * 0.9, y - 10 + Math.sin(a) * d * 0.7 + 30 * v * v, 5 * (1 - smooth(v / 0.5)) * easeOutBack(v / 0.1), ZAP, land);
  }
  // Static still crawling over the spot: short soft crackles turning on the floor, dying down.
  const stat = smooth((v - 0.15) / 0.1) * (1 - smooth((v - 0.5) / 0.4));
  for (let i = 0; i < 3; i++) {
    const a0 = v * (3 + i) * (i % 2 ? -1 : 1) + i * 2.1;
    const rr = 14 + 8 * i;
    const pts = [];
    for (let kk = 0; kk <= 5; kk++) {
      const a = a0 + kk * 0.2;
      pts.push([x + Math.cos(a) * rr, y - 3 + Math.sin(a) * rr * 0.22 + Math.sin(kk * 2 + v * 30) * 1.5]);
    }
    beam(ctx, pts, 1, ZAP, stat);
  }
}

// The strip of ice she skids on: it freezes on under her foot as she goes (frost mist puffing up at
// its leading end), a glassy strip lying on the floor with a white shine along its top, a glint
// sliding along it and slow twinkles on it; then it melts away from where it began.
function iceTrail(ctx, f, x, y, u, seed) {
  const grow = Math.max(0.01, f.grow ?? 0.3);
  const L = (f.tx - f.x) * clamp01(u / grow);
  const melt = smooth((u - grow - 0.3) / 0.8);
  if (Math.abs(L) < 1 || melt >= 1) return;
  const x0 = x + L * melt;
  const x1 = x + L;
  const a = 1 - smooth((u - grow - 0.6) / 0.5);
  const lo = Math.min(x0, x1);
  const hi = Math.max(x0, x1);
  const th = 7;
  const g = ctx.createLinearGradient(0, y - th, 0, y + 2);
  g.addColorStop(0, rgba(ICE.core, 0.95 * a));
  g.addColorStop(0.5, rgba(ICE.mid, 0.9 * a));
  g.addColorStop(1, rgba(ICE.body, 0.85 * a));
  floorGlow(ctx, (lo + hi) / 2, y, (hi - lo) / 2 + 20, ICE.mid, 0.45 * a);
  ctx.fillStyle = rgba(ICE.edge, 0.45 * a);
  ctx.beginPath();
  ctx.roundRect(lo - 4, y - th - 1.5, hi - lo + 8, th + 4, (th + 4) / 2);
  ctx.fill();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(lo - 3, y - th, hi - lo + 6, th + 2, (th + 2) / 2);
  ctx.fill();
  ctx.strokeStyle = rgba([255, 255, 255], 0.85 * a);
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lo + 3, y - th + 1.4);
  ctx.lineTo(hi - 3, y - th + 1.4);
  ctx.stroke();
  // (The glint sliding along it, and a few slow twinkles resting on it.)
  const gq = (u * 1.6) % 1;
  twinkle(ctx, lo + (hi - lo) * gq, y - th + 1, 4 * Math.sin(gq * Math.PI), ICE, a);
  for (let i = 0; i < 4; i++) {
    const tx = x + (f.tx - f.x) * (0.15 + 0.22 * i + 0.05 * rnd(seed, i));
    if ((tx - lo) * (tx - hi) > 0) continue;
    twinkle(ctx, tx, y - th - 2, 2.6 * (0.5 + 0.5 * Math.sin(u * 5 + i * 1.9)), ICE, a);
  }
  // (No crystals or bumps standing on it: thin bumps read as a line graph, crystal clusters as blue
  // sprouts. The clean glossy strip reads best.)
  const dir = Math.sign(L) || 1;
  // Snow sprayed up off her foot as she skids, thrown back and falling.
  const spray = 1 - smooth((u - grow) / 0.25);
  for (let i = 0; i < 12; i++) {
    const q = (u * 3.4 + i / 12) % 1;
    const vx = 40 + 60 * rnd(seed, i + 40);
    const px = x1 - dir * (q * vx * 0.5 + 4);
    const py = y - 3 - Math.sin(q * Math.PI) * (10 + 14 * rnd(seed, i + 50));
    const sa = spray * Math.sin(q * Math.PI);
    if (i % 3) glow(ctx, px, py, 3 + 2 * q, ICE.mid, 0.8 * sa);
    else twinkle(ctx, px, py, 2.8, ICE, sa);
  }
  // Frost mist puffing up off its leading end while it's still freezing on.
  const mist = 1 - smooth((u - grow) / 0.4);
  for (let i = 0; i < 4; i++) {
    const q = (u * 3 + i / 4) % 1;
    glow(ctx, x1 - Math.sign(L || 1) * q * 16, y - 4 - q * 16, 6 + 6 * q, ICE.mid, 0.5 * (1 - q) * mist);
  }
}

// The staff's head through a wind-up (world/melee.js `tip`): its element gathering there, glowing
// brighter, motes of it spiralling in, and its own sign at the heart (a flame licking up, a spinning
// snowflake, crackles running round), then a flare as the spell leaves it.
export function drawMageTip(ctx, x, y, f, u) {
  const E = f.el === 'fire' ? FIRE : f.el === 'ice' ? ICE : ZAP;
  const seed = f.seed ?? 0.5;
  const c = smooth((u - f.from) / Math.max(0.05, f.to - f.from)) * smooth((u - f.from + 0.08) / 0.08);
  const flare = u >= f.to ? 1 - smooth((u - f.to) / 0.22) : 0;
  const k = u < f.to ? c : flare;
  if (k <= 0) return;
  glow(ctx, x, y, 12 + 16 * k, E.mid, 0.5 * k);
  if (u < f.to) {
    for (let i = 0; i < 7; i++) {
      const q = (u * 2.4 + i / 7 + rnd(seed, i) * 0.1) % 1;
      const r = 34 * (1 - q) + 3;
      const a = i * 0.9 + q * 3.4 + u * 2;
      const al = c * Math.sin(q * Math.PI);
      glow(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 3 + 1.5 * (1 - q), E.body, 0.8 * al);
      if (i % 2) twinkle(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 2.2, E, al);
    }
    if (f.el === 'fire') {
      for (let i = 0; i < 3; i++) lick(ctx, x + (i - 1) * 2.5, y, -Math.PI / 2 + (i - 1) * 0.4 + 0.1 * Math.sin(u * 14 + i), (6 + 10 * c) * (1 - 0.25 * Math.abs(i - 1)), 2.4 + 1.6 * c, u * 18 + i * 2, c);
      orb(ctx, x, y, 4 + 4 * c, FIRE, c);
    } else if (f.el === 'ice') {
      orb(ctx, x, y, 4 + 3 * c, ICE, c);
      snowflake(ctx, x, y, 5 + 6 * c, u * 5, c);
    } else {
      orb(ctx, x, y, 4 + 4 * c, ZAP, c);
      const R = 9 + 6 * c;
      for (let i = 0; i < 3; i++) {
        const a0 = (i / 3) * Math.PI * 2 + u * 9 * (i % 2 ? -1 : 1);
        const pts = [];
        for (let kk = 0; kk <= 5; kk++) pts.push([x + Math.cos(a0 + kk * 0.22) * R, y + Math.sin(a0 + kk * 0.22) * R]);
        beam(ctx, pts, 1, ZAP, c);
      }
    }
    twinkle(ctx, x, y, 3 + 5 * c, E, c);
  } else {
    glow(ctx, x, y, 14 + 14 * (1 - flare), E.core, 0.6 * flare);
    twinkle(ctx, x, y, 6 + 10 * flare, E, flare);
  }
}

// A spell leaving the staff's head: a quick pop of light in its colour, a ring of little twinkles of
// it flying out and fading, gone in a blink (a lingering ball read as a second shot).
function castFlash(ctx, x, y, E, u, seed, dir) {
  const p = clamp01(u / 0.3);
  if (p >= 1) return;
  const fade = 1 - smooth(p);
  glow(ctx, x, y, 20 * easeOutBack(p / 0.3), E.mid, 0.55 * fade);
  glow(ctx, x, y, 11 * easeOutBack(p / 0.2), E.core, 0.8 * (1 - smooth(p / 0.5)));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rnd(seed, i) * 0.6 + dir * 0.3;
    const d = 6 + 26 * easeOut(p);
    twinkle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 3.4 * (1 - p) + 0.6, E, fade);
  }
  twinkle(ctx, x, y, 11 * (1 - p) * easeOutBack(p / 0.15), E, fade);
}
