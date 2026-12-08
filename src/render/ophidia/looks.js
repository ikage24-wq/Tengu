// Madame Ophidia's cast looks (2026-12-08, her fight, world/ophidia.js): each telegraph drawn whole in her own style (no
// plain floor marker under it: they are on render/bossfx.js OWN_WARN), while its cast winds up (`warn`, p 0..1 through
// the warning), and in place of the plain flash as it lands (`hit`, u 0..1 over its hold), in the colours of her
// bathhouse and her silk: hot-spring turquoise and its foam, soft white steam, wine and gold, jade. render/dreamfx.js
// hands each zone with one of these looks to them. Every shape is rounded, outlined in a deeper shade of its own
// colour, eased; nothing sharp. (x, y) is the zone's spot on screen (a lane's left end; the floor's from 0; her own
// spot for Rent's Due); the screen is 640 x 360.
//   ophSteam    Steam Fan (a lane at you): steam gathering low along the floor in soft puffs, curls running your way;
//               landing, a rolling bank of steam sweeping out along it
//   ophCoil     Coil Throw (a circle round her): a jade ring on the floor, gold-rimmed scales running round it;
//               landing, the ring swept round in a jade arc, gold flecks thrown off
//   ophGeyser   Geyser Call (columns): a round bubbling pool opening in the floor, bubbles rising faster; landing, a
//               tall soft column of hot water and steam
//   ophFlood    Overflow (the whole floor): the bath's water rising over the floor, foam along its top, a lantern
//               reflection; landing, the wave rolling across, foam thrown up
//   ophTowel    Hot Towel (a marker that follows you): a soft wine ring under you, a rolled hot towel spinning high over
//               it, steaming; landing, it drops with a soft slap and a puff of steam
//   ophRent     Rent's Due (nowhere to hide): gold clouds drifting in from both sides toward her; landing, a ring of
//               gold clouds bursting out from her across the roof
//   ophEmbrace  Coiled Embrace (both sides but close to her): her jade coils' shadow sliding in along the floor from
//               both sides, the safe ground by her marked bright; landing, the coils sweeping in

import { glow, pen, sparkle, ell, hash, sstep, clamp, TAU } from '../grandkettle/fx.js';

const SW = 640;
const SPRING = ['#f0fcff', '#bfeaf6', '#7cc6d6', '#3e8ea4'];
const FOAM = ['#ffffff', '#f2fbff', '#d4ecf4'];
const STEAM = ['#ffffff', '#f6f0f4', '#e0d4dc'];
const WINE = ['#ffd0dc', '#e0506a', '#a8244a', '#6a1430'];
const GOLD = ['#fff6d0', '#ffe08a', '#e8b84a', '#a87424'];
const JADE = ['#c6f2dc', '#86d8b2', '#52b08c', '#2a7050'];
const ease = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;

// A soft round puff (steam, foam): a blob outlined in its own shade, a light in it.
function puff(ctx, x, y, r, al, col = STEAM) {
  if (al <= 0.01 || r <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ell(ctx, x, y, r, r * 0.86);
  pen(ctx, col[2], Math.max(0.6, r * 0.2));
  ctx.stroke();
  ctx.fillStyle = col[1];
  ctx.fill();
  ell(ctx, x - r * 0.22, y - r * 0.24, r * 0.52, r * 0.42);
  ctx.fillStyle = col[0];
  ctx.fill();
  ctx.restore();
}
// A curl of steam or air: a soft spiral tail.
function curl(ctx, x, y, r, dir, al, col = '#ffffff', w = 1.2) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const q = i / 14;
    const a = q * TAU * 1.1;
    const rr = r * (1 - q * 0.7);
    const px = x + dir * (q * r * 2.4 + Math.cos(a) * rr * 0.4);
    const py = y - Math.sin(a) * rr * 0.5;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  pen(ctx, col, w);
  ctx.stroke();
  ctx.restore();
}
// A gold cloud (her kimono's own motif): three bumps on a flat base, curls in them, a mist tail.
function goldCloud(ctx, x, y, s, al, dir = 1, col = GOLD) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.beginPath();
  for (const [dx, dy, r] of [[-4.2, 0.2, 2.6], [-0.4, -1.8, 3.4], [3.8, -0.2, 2.6]]) {
    ctx.moveTo(x + (dx + r) * s, y + dy * s);
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
  }
  ctx.moveTo(x + 7.2 * s, y + 1.2 * s);
  ctx.ellipse(x, y + 1.2 * s, 7.2 * s, 1.9 * s, 0, 0, TAU);
  ctx.moveTo(x + dir * 6 * s, y + 0.2 * s);
  ctx.bezierCurveTo(x + dir * 9.6 * s, y - 0.6 * s, x + dir * 12.6 * s, y + 0.6 * s, x + dir * 14 * s, y + 2.4 * s);
  ctx.bezierCurveTo(x + dir * 11 * s, y + 2.8 * s, x + dir * 8 * s, y + 3 * s, x + dir * 5.4 * s, y + 3 * s);
  pen(ctx, col[3], 1.6 * s);
  ctx.stroke();
  ctx.fillStyle = col[1];
  ctx.fill();
  ctx.beginPath();
  for (const [dx, dy, r] of [[-4.2, 0.2, 2.6], [-0.4, -1.8, 3.4], [3.8, -0.2, 2.6]]) {
    ctx.moveTo(x + (dx + r * 0.55) * s, y + dy * s);
    ctx.arc(x + dx * s, y + dy * s, r * 0.55 * s, 0, Math.PI * 1.5);
  }
  pen(ctx, col[2], 0.7 * s);
  ctx.stroke();
  ctx.restore();
}
// The area a circle covers on the floor, filled and rimmed brightly enough to read on any floor, day or night.
function area(ctx, x, y, r, p, time, fill, rim) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 8);
  ctx.save();
  glow(ctx, x, y - 2, r * 1.1, rim, 0.22 + 0.25 * p);
  ctx.globalAlpha = 0.28 + 0.35 * p;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.26, 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.globalAlpha = 0.6 + 0.4 * pulse;
  pen(ctx, rim, 1.6);
  ctx.stroke();
  ctx.restore();
}
// A strip of floor (a lane), filled and rimmed, its two ends marked
function strip(ctx, x, y, w, h, p, fill, rim) {
  ctx.save();
  ctx.globalAlpha = 0.22 + 0.3 * p;
  const g = ctx.createLinearGradient(0, y - h, 0, y + 3);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(1, fill);
  ctx.fillStyle = g;
  ctx.fillRect(x, y - h, w, h + 3);
  ctx.globalAlpha = 0.55 + 0.4 * p;
  ctx.beginPath();
  ctx.moveTo(x, y + 1.5);
  ctx.lineTo(x + w, y + 1.5);
  pen(ctx, rim, 2);
  ctx.stroke();
  for (const ex of [x, x + w]) {
    ctx.beginPath();
    ctx.moveTo(ex, y + 2);
    ctx.lineTo(ex, y - 10 - 14 * p);
    pen(ctx, rim, 1.8);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Steam Fan ----------
function steamWarn(ctx, z, x, y, p, time) {
  const w = z.w;
  const dir = z.flow ?? 1;
  strip(ctx, x, y, w, 26 + 20 * p, p, 'rgba(240,220,232,0.9)', WINE[1]);
  // puffs gathering low along it, more and fuller as it winds up
  const n = Math.floor(w / 34);
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n;
    const px = dir > 0 ? x + q * w : x + w - q * w;
    const v = (time * 0.6 + hash(i * 2.3)) % 1;
    puff(ctx, px + dir * v * 10, y - 4 - v * 6 - 4 * p, (2.4 + 3.6 * p) * (0.7 + 0.3 * Math.sin(v * Math.PI)), (0.35 + 0.6 * p) * Math.sin(v * Math.PI) + 0.1 * p);
  }
  // curls running your way
  for (let i = 0; i < 3; i++) {
    const v = (time * 0.9 + i / 3) % 1;
    const px = dir > 0 ? x + v * w : x + w - v * w;
    curl(ctx, px, y - 14 - i * 6, 5, dir, (0.3 + 0.6 * p) * Math.sin(v * Math.PI), '#ffffff', 1.3);
  }
}
function steamHit(ctx, z, x, y, u, e, fade) {
  const w = z.w;
  const dir = z.flow ?? 1;
  const front = dir > 0 ? x + e * w : x + w - e * w;
  const n = Math.floor(w / 22);
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n;
    const px = dir > 0 ? x + q * w : x + w - q * w;
    const behind = dir > 0 ? px <= front : px >= front;
    if (!behind) continue;
    const k = 1 - Math.abs(px - front) / (w * 0.6);
    puff(ctx, px, y - 8 - hash(i) * 16 - 10 * Math.max(0, k), 6 + 8 * Math.max(0, k) + hash(i * 3) * 3, fade * (0.55 + 0.4 * Math.max(0, k)));
  }
  puff(ctx, front, y - 18, 14, fade * 0.9);
  for (let i = 0; i < 3; i++) curl(ctx, front - dir * 6, y - 30 - i * 8, 6, dir, fade * 0.8, '#ffffff', 1.4);
}

// ---------- Coil Throw ----------
function coilWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  area(ctx, x, y, r, p, time, 'rgba(82,176,140,0.85)', JADE[0]);
  // gold-rimmed scales running round the ring
  const n = 16;
  for (let i = 0; i < n; i++) {
    // (speeding up as it comes, carried as a phase: the speed's ramp eased in over the warning, never time × speed)
    const a = (i / n) * TAU + time * 0.6 + 1.6 * p * p * (z.warn ?? 2.2) * 0.5;
    const px = x + Math.cos(a) * r * 0.9;
    const py = y + Math.sin(a) * r * 0.9 * 0.26;
    ctx.save();
    ctx.globalAlpha = (0.4 + 0.6 * p) * (0.6 + 0.4 * Math.sin(a));
    ctx.beginPath();
    ctx.arc(px, py, 2.6 + p * 1.6, Math.PI, TAU);
    ctx.closePath();
    pen(ctx, GOLD[2], 1);
    ctx.stroke();
    ctx.fillStyle = JADE[1];
    ctx.fill();
    ctx.restore();
  }
}
function coilHit(ctx, z, x, y, u, e, fade) {
  const r = z.w / 2;
  const a0 = Math.PI - e * Math.PI * 2.2;
  ctx.save();
  ctx.globalAlpha = fade * 0.9;
  for (const [col, w] of [[JADE[3], 9], [JADE[1], 5], [JADE[0], 1.6]]) {
    ctx.beginPath();
    ctx.ellipse(x, y - 4, r, r * 0.3, 0, a0, a0 + 1.8);
    pen(ctx, col, w);
    ctx.stroke();
  }
  ctx.restore();
  for (let i = 0; i < 8; i++) {
    const a = a0 + 0.2 + i * 0.2;
    sparkle(ctx, x + Math.cos(a) * r * (1 + e * 0.2), y - 4 + Math.sin(a) * r * 0.3 - e * 10 * hash(i), 2.4 * (1 - u), fade, GOLD[0]);
  }
}

// ---------- Geyser Call ----------
function geyserWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  area(ctx, x, y, r, p, time, 'rgba(124,198,214,0.85)', SPRING[0]);
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.5 * p;
  ctx.beginPath();
  ctx.ellipse(x, y, r * (0.3 + 0.55 * ease(p)), r * 0.26 * (0.3 + 0.55 * ease(p)), 0, 0, TAU);
  ctx.fillStyle = SPRING[2];
  ctx.fill();
  pen(ctx, SPRING[3], 1.2);
  ctx.stroke();
  ctx.restore();
  // bubbles rising, faster as it comes
  for (let i = 0; i < 6; i++) {
    const v = (time * 0.8 + 1.6 * p * p * (z.warn ?? 2.2) * 0.5 + hash(i * 1.7 + (z.i ?? 0))) % 1;
    const bx = x + (hash(i * 3.3) - 0.5) * r * 1.2;
    const by = y - 2 - v * (10 + 30 * p);
    const br = 1.4 + hash(i) * 1.6;
    ctx.save();
    ctx.globalAlpha = (0.4 + 0.6 * p) * Math.sin(v * Math.PI);
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, TAU);
    ctx.fillStyle = 'rgba(230,250,255,0.6)';
    ctx.fill();
    pen(ctx, SPRING[2], 0.8);
    ctx.stroke();
    ctx.restore();
  }
}
function geyserHit(ctx, z, x, y, u, e, fade) {
  const r = z.w / 2;
  const h = 150 * Math.sin(Math.PI * Math.min(1, u * 1.3));
  ctx.save();
  ctx.globalAlpha = fade * 0.9;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.7, y);
  ctx.bezierCurveTo(x - r * 0.6, y - h * 0.5, x - r * 0.45, y - h * 0.9, x, y - h);
  ctx.bezierCurveTo(x + r * 0.45, y - h * 0.9, x + r * 0.6, y - h * 0.5, x + r * 0.7, y);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, SPRING[0]);
  g.addColorStop(1, SPRING[2]);
  ctx.fillStyle = g;
  ctx.fill();
  pen(ctx, SPRING[3], 1.6);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 5; i++) puff(ctx, x + (hash(i * 2.1) - 0.5) * r * 1.4, y - h - 4 + i * 6 - e * 10, 6 + hash(i) * 4, fade * 0.85);
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * (0.15 + 0.7 * (i / 5));
    puff(ctx, x + Math.cos(a) * r * (0.6 + e), y - 6 + Math.sin(a) * r * 0.6 * e, 2.2, fade * 0.8, FOAM);
  }
}

// ---------- Overflow ----------
function floodWarn(ctx, z, x, y, p, time) {
  const h = 6 + 26 * ease(p);
  ctx.save();
  const g = ctx.createLinearGradient(0, y - h - 16, 0, y);
  g.addColorStop(0, 'rgba(124,198,214,0)');
  g.addColorStop(1, `rgba(124,198,214,${0.35 + 0.45 * p})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, y - h - 16, SW, h + 18);
  ctx.globalAlpha = 0.55 + 0.4 * p;
  ctx.beginPath();
  for (let sx = 0; sx <= SW; sx += 10) ctx.lineTo(sx, y - h * 0.5 + Math.sin(sx * 0.05 + time * 3) * 2);
  pen(ctx, FOAM[0], 1.8);
  ctx.stroke();
  ctx.restore();
  // foam beads riding the top, a lantern's warm reflection wobbling in it
  for (let i = 0; i < 14; i++) {
    const sx = ((hash(i * 2.9) * SW + time * 12 * (i % 2 ? 1 : -1)) % SW + SW) % SW;
    puff(ctx, sx, y - h * 0.5 + Math.sin(sx * 0.05 + time * 3) * 2, 1.6 + p * 1.2, 0.5 + 0.4 * p, FOAM);
  }
  ctx.save();
  ctx.globalAlpha = 0.3 * p;
  for (const lx of [120, 330, 520]) {
    ctx.beginPath();
    ctx.ellipse(lx + Math.sin(time * 2 + lx) * 3, y - h * 0.25, 8, 2, 0, 0, TAU);
    ctx.fillStyle = '#ffd8a0';
    ctx.fill();
  }
  ctx.restore();
}
function floodHit(ctx, z, x, y, u, e, fade) {
  const h = 36 * Math.sin(Math.PI * Math.min(1, u * 1.2));
  ctx.save();
  ctx.globalAlpha = fade * 0.85;
  ctx.beginPath();
  ctx.moveTo(0, y + 2);
  for (let sx = 0; sx <= SW; sx += 12) ctx.lineTo(sx, y - h + Math.sin(sx * 0.06 + e * 9) * 4);
  ctx.lineTo(SW, y + 2);
  ctx.closePath();
  ctx.fillStyle = SPRING[2];
  ctx.fill();
  pen(ctx, SPRING[3], 1.6);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 12; i++) puff(ctx, (i + 0.5) * (SW / 12) + Math.sin(e * 6 + i) * 6, y - h - 2, 3 + e * 2, fade * 0.85, FOAM);
}

// ---------- Hot Towel ----------
function towel(ctx, x, y, s, spin, al) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(spin);
  ell(ctx, 0, 0, s * 1.5, s * 0.8);
  pen(ctx, '#c8b4bc', 1.2);
  ctx.stroke();
  ctx.fillStyle = '#fffaf4';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-s * 0.7, 0, s * 0.5, 0, TAU * 0.85);
  pen(ctx, '#d8c4cc', 1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 1.2, s * 0.5);
  ctx.lineTo(s * 1.2, s * 0.5);
  pen(ctx, WINE[1], 1.2);
  ctx.stroke();
  ctx.restore();
}
function towelWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  area(ctx, x, y, r, p, time, 'rgba(224,80,106,0.7)', WINE[0]);
  const hy = y - 120 + 70 * ease(Math.max(0, (p - 0.7) / 0.3));
  ctx.save();
  ctx.globalAlpha = 0.18 + 0.4 * p;
  ell(ctx, x, y, r * (0.4 + 0.5 * p), r * 0.26 * (0.4 + 0.5 * p));
  ctx.fillStyle = WINE[3];
  ctx.fill();
  ctx.restore();
  towel(ctx, x, hy, 7, time * 6, 0.5 + 0.5 * p);
  for (let i = 0; i < 2; i++) curl(ctx, x - 6 + i * 8, hy - 8, 4, i ? 1 : -1, 0.6 * p, '#ffffff', 1.1);
}
function towelHit(ctx, z, x, y, u, e, fade) {
  towel(ctx, x, y - 6, 7 + 2 * (1 - e), 0, fade);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI * (0.1 + 0.8 * (i / 4));
    puff(ctx, x + Math.cos(a) * (8 + e * 22), y - 6 + Math.sin(a) * (6 + e * 16), 3 + e * 3, fade * 0.85);
  }
}

// ---------- Rent's Due ----------
function rentWarn(ctx, z, x, y, p, time) {
  // gold clouds drifting in from both sides toward her, and a gold light round her that grows
  glow(ctx, x, y - 70, 40 + 80 * p, GOLD[1], 0.15 + 0.3 * p);
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1;
    const v = (time * 0.25 + hash(i * 1.9)) % 1;
    const d = (1 - v) * (260 - 100 * p);
    goldCloud(ctx, x + side * (40 + d), y - 40 - hash(i * 3.7) * 110, 1.1 + p * 0.4, (0.35 + 0.5 * p) * Math.sin(v * Math.PI), -side);
  }
}
function rentHit(ctx, z, x, y, u, e, fade) {
  for (let i = 0; i < 2; i++) {
    const q = clamp(e - i * 0.2, 0, 1);
    ctx.save();
    ctx.globalAlpha = fade * (1 - q) * 0.9;
    ctx.beginPath();
    ctx.ellipse(x, y - 70, 30 + q * 330, 20 + q * 160, 0, 0, TAU);
    pen(ctx, i ? GOLD[1] : GOLD[2], 4 - i * 1.6);
    ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.2;
    const d = 30 + e * 260;
    goldCloud(ctx, x + Math.cos(a) * d, y - 70 + Math.sin(a) * d * 0.55, 1.2, fade, Math.cos(a) > 0 ? 1 : -1);
  }
}

// ---------- Coiled Embrace ----------
function embraceWarn(ctx, z, x, y, p, time) {
  const w = z.w;
  const side = z.side ?? 1;
  // the coils' shadow sliding in from the far end toward her
  const reach = w * ease(p);
  const x0 = side < 0 ? x : x + w - reach;
  ctx.save();
  ctx.globalAlpha = 0.3 + 0.4 * p;
  const g = ctx.createLinearGradient(0, y - 30, 0, y + 2);
  g.addColorStop(0, 'rgba(42,112,80,0)');
  g.addColorStop(1, 'rgba(42,112,80,0.9)');
  ctx.fillStyle = g;
  ctx.fillRect(x0, y - 30, reach, 32);
  ctx.restore();
  // the coil itself, a soft jade wave along the floor, scale arcs riding it
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.45 * p;
  ctx.beginPath();
  for (let sx = 0; sx <= reach; sx += 8) {
    const px = side < 0 ? x + sx : x + w - sx;
    ctx.lineTo(px, y - 8 - Math.abs(Math.sin(sx * 0.04 + time * 3)) * 8 * p);
  }
  pen(ctx, JADE[3], 7);
  ctx.stroke();
  pen(ctx, JADE[1], 4);
  ctx.stroke();
  ctx.restore();
  // its inner edge (toward her) marked bright, so the safe ground between reads
  const ex = side < 0 ? x + w : x;
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.5 * p;
  ctx.beginPath();
  ctx.moveTo(ex, y + 2);
  ctx.lineTo(ex, y - 26 - 30 * p);
  pen(ctx, GOLD[0], 2.4);
  ctx.stroke();
  ctx.restore();
  sparkle(ctx, ex, y - 30 - 30 * p, 2 + p * 2, 0.6 + 0.4 * p, GOLD[0]);
}
function embraceHit(ctx, z, x, y, u, e, fade) {
  const w = z.w;
  const side = z.side ?? 1;
  ctx.save();
  ctx.globalAlpha = fade * 0.9;
  ctx.beginPath();
  for (let sx = 0; sx <= w; sx += 8) {
    const px = side < 0 ? x + sx : x + w - sx;
    ctx.lineTo(px, y - 10 - Math.abs(Math.sin(sx * 0.03 - e * 8)) * 26 * (1 - u * 0.5));
  }
  for (const [col, lw] of [[JADE[3], 14], [JADE[2], 9], [JADE[0], 2]]) {
    pen(ctx, col, lw);
    ctx.stroke();
  }
  ctx.restore();
  for (let i = 0; i < Math.floor(w / 60); i++) sparkle(ctx, x + (i + 0.5) * 60, y - 30 - hash(i) * 14, 2.4 * (1 - u), fade, GOLD[0]);
}

export const OPH_FX = {
  ophSteam: { warn: steamWarn, hit: steamHit },
  ophCoil: { warn: coilWarn, hit: coilHit },
  ophGeyser: { warn: geyserWarn, hit: geyserHit },
  ophFlood: { warn: floodWarn, hit: floodHit },
  ophTowel: { warn: towelWarn, hit: towelHit },
  ophRent: { warn: rentWarn, hit: rentHit },
  ophEmbrace: { warn: embraceWarn, hit: embraceHit },
};
// How long each landing plays (s): the same as world/ophidia.js keeps each zone.
export { OPH_HOLD } from '../../world/ophidia.js';
// (they draw their own floor markers: render/bossfx.js leaves out the plain one under them)
export const OPH_OWN_WARN = Object.keys(OPH_FX);
