// Lady Fubuki's cast looks (2026-12-10, her fight, world/fubuki.js, "Summer Is Members Only"): each telegraph drawn
// whole in her own style (render/bossfx.js OWN_WARN leaves out the plain floor marker under them) while its cast winds
// up (`warn`, p 0..1 through the warning), and in place of the plain flash as it lands (`hit`, u 0..1 over its hold),
// in the colours of her room and her: clear ice and frost, the little sun's gold, her coat's lilac, her gown's navy.
// render/dreamfx.js hands each zone with one of these looks to them. Every shape is round and soft, outlined in a
// deeper shade of its own colour, eased; nothing sharp, no plain circles (each ring breathes and carries its own
// trim). (x, y) is the zone's spot on screen (a lane's left end, a mark's or a circle's middle, her own spot for the
// whole room); the screen is 640 x 360.
//   fbHmph      Hmph! (a lane behind her): frost gathering in a fan along the floor, curls drifting out; landing, a
//               sweep of frost glitter and snow puffs rolling out along it
//   fbDoor      Door's Open (the wind, a drift at your wall): the far door's light, snow streaming in across the
//               room on the wind, a drift growing along your wall; landing, the drift heaped up with a soft whump
//   fbSun       Sunbeam (low stretches, one after another): a warm patch on the floor brightening, the beam slanting
//               down onto it; landing, the beam bright, the floor shimmering gold
//   fbTap       Sceptre Tap (a lane in front of her): ripples of ice from her staff's foot; landing, rings of ice
//               running out along the floor, round ice beads bouncing
//   fbGuest     Guest List (a mark that follows you): a lilac ring under you, her frosted list hovering over it, its
//               stamp held ready; landing, DENIED: the stamp slams down, a lilac seal left on the floor
//   fbShoulder  Cold Shoulder (a ring round her): her coat's shadow round her on the floor, its silk swirling; landing,
//               the coat swept round her in a wide lilac arc, frost thrown off
//   fbCone      Snow Cone Service (marks that follow you): a shadow under you, a snow cone wobbling high over it;
//               landing, the cone tips over and lands with a soft splat of shaved ice and sprinkles
//   fbSeason    Season's Over (the whole room): the room dimming, frost creeping in at the edges, soft flakes;
//               landing, a wave of frost rolling out from her across the whole room
//   fbWarm      Last Warm Spot (everywhere but a ring round her staff): the floor icing over from the walls, the warm
//               ring glowing gold; landing, a blizzard of snow puffs over all of it but the ring

import { glow, pen, sparkle, ell, hash, sstep, clamp, TAU } from '../grandkettle/fx.js';

const SW = 640;
const ICE = ['#f4fbff', '#cfe8ff', '#8fbcf0', '#5a7fd0'];
const SNOW = ['#ffffff', '#f2f7ff', '#c8d8f0', '#8aa2d0'];
const GOLD = ['#fffbe8', '#ffe27a', '#ffb43c', '#c0782a'];
const LILAC = ['#f6f0ff', '#dccff8', '#a898e0', '#6a58b0'];
const NAVY = ['#8a90e0', '#3c3c9a', '#26266e', '#16164a'];
const ease = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;

// A soft snow puff: a round blob outlined in its own shade, a light in it.
export function puff(ctx, x, y, r, al, col = SNOW) {
  if (al <= 0.01 || r <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ell(ctx, x, y, r, r * 0.84);
  pen(ctx, col[2], Math.max(0.6, r * 0.2));
  ctx.stroke();
  ctx.fillStyle = col[1];
  ctx.fill();
  ell(ctx, x - r * 0.24, y - r * 0.24, r * 0.5, r * 0.38);
  ctx.fillStyle = col[0];
  ctx.fill();
  ctx.restore();
}
// A snowflake, soft: six round-ended spokes with a round heart, turning slowly.
export function flake(ctx, x, y, r, ang, al, col = ICE) {
  if (al <= 0.01 || r <= 0.3) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a + 0.25) * r * 0.5, Math.sin(a + 0.25) * r * 0.5, Math.cos(a) * r, Math.sin(a) * r);
  }
  pen(ctx, col[3], r * 0.42);
  ctx.stroke();
  pen(ctx, col[0], r * 0.22);
  ctx.stroke();
  ell(ctx, 0, 0, r * 0.3, r * 0.3);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}
// A curl of wind: a soft spiral tail.
export function curl(ctx, x, y, r, dir, al, col = '#ffffff', w = 1.2) {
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
// A strip of floor, filled and rimmed brightly enough to read on snow or stone, its two ends rounded posts with a
// little frost scallop along its top.
function strip(ctx, x, y, w, h, p, fill, rim, { scallop = true } = {}) {
  ctx.save();
  ctx.globalAlpha = 0.22 + 0.3 * p;
  const g = ctx.createLinearGradient(0, y - h, 0, y + 3);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(1, fill);
  ctx.fillStyle = g;
  ctx.fillRect(x, y - h, w, h + 3);
  ctx.globalAlpha = 0.6 + 0.4 * p;
  ctx.beginPath();
  ctx.moveTo(x, y + 1.5);
  ctx.lineTo(x + w, y + 1.5);
  pen(ctx, rim, 2);
  ctx.stroke();
  if (scallop && w > 12) {
    // (round frost bumps along the floor edge)
    const n = Math.max(2, Math.round(w / 14));
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const cx = x + ((i + 0.5) * w) / n;
      const r = (w / n) * 0.42 * (0.6 + 0.4 * p);
      ctx.moveTo(cx + r, y + 1);
      ctx.arc(cx, y + 1, r, 0, Math.PI, true);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
    pen(ctx, rim, 1);
    ctx.stroke();
  }
  for (const ex of [x, x + w]) {
    ctx.beginPath();
    ctx.moveTo(ex, y + 2);
    ctx.lineTo(ex, y - 8 - 12 * p);
    pen(ctx, rim, 1.8);
    ctx.stroke();
  }
  ctx.restore();
}
// A floor ring that breathes, with little beads of trim running round it (never a plain circle).
function ring(ctx, x, y, r, p, time, col, beads = 8) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 7 + x * 0.05);
  ctx.save();
  glow(ctx, x, y - 2, r * 1.1, col[2], 0.18 + 0.22 * p);
  ctx.globalAlpha = 0.25 + 0.35 * p;
  ell(ctx, x, y, r, r * 0.26);
  ctx.fillStyle = col[1];
  ctx.fill();
  ctx.globalAlpha = 0.6 + 0.4 * pulse;
  pen(ctx, col[3], 1.6);
  ctx.stroke();
  ctx.globalAlpha = 0.8;
  for (let i = 0; i < beads; i++) {
    const a = (i / beads) * TAU + time * 0.8;
    ell(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.26, 1.6, 1.3);
    ctx.fillStyle = col[0];
    ctx.fill();
    pen(ctx, col[3], 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Hmph! ----------
function hmphWarn(ctx, z, x, y, p, time) {
  const w = z.w;
  const dir = z.flow ?? 1;
  strip(ctx, x, y, w, 22 + 26 * p, p, 'rgba(200,226,255,0.9)', ICE[3]);
  // (frost gathering low, curls drifting out the way her hair will fling it)
  for (let i = 0; i < 7; i++) {
    const u = (time * 0.6 + hash(i + 3)) % 1;
    const px = dir > 0 ? x + u * w : x + w - u * w;
    curl(ctx, px, y - 6 - hash(i) * 22 * p, 4 + 3 * p, dir, Math.sin(u * Math.PI) * (0.4 + 0.5 * p), ICE[3], 1.1);
  }
  for (let i = 0; i < Math.floor(w / 40); i++) flake(ctx, x + (i + 0.5) * 40, y - 8 - hash(i * 7) * 20 - p * 10, 2 + p * 1.4, time * 0.8 + i, 0.4 + 0.5 * p);
}
function hmphHit(ctx, z, x, y, u, e, fade) {
  const w = z.w;
  const dir = z.flow ?? 1;
  const front = dir > 0 ? x + w * e : x + w - w * e;
  glow(ctx, front, y - 18, 46, ICE[1], 0.5 * fade);
  for (let i = 0; i < 14; i++) {
    const q = hash(i * 3 + 1);
    const along = clamp(e * 1.15 - q * 0.3, 0, 1);
    const px = dir > 0 ? x + along * w : x + w - along * w;
    puff(ctx, px, y - 6 - hash(i) * 26 - along * 8, 5 + hash(i + 9) * 6, fade * (along > 0 ? 1 : 0));
    sparkle(ctx, px + dir * 8, y - 20 - hash(i + 4) * 30, 2.6 * (1 - u), fade, ICE[1]);
  }
}

// ---------- Door's Open ----------
// (the wind's from the door at z.door, blowing toward z.flow, from `open` into the warning on; the drift lane is z)
function doorWarn(ctx, z, x, y, p, time) {
  const dir = z.flow ?? 1;
  const T = p * z.warn;
  const open = z.wind?.from ?? 1.4;
  const dx = x + (z.door - z.x);
  // (the far door: its cold light, swelling as it bangs open)
  const lit = sstep((T - open + 0.25) / 0.3);
  glow(ctx, dx, y - 40, 40 + 30 * lit, ICE[1], 0.2 + 0.5 * lit);
  // (the drift growing along your wall)
  const grow = sstep((T - open) / Math.max(0.2, z.warn - open));
  strip(ctx, x, y, z.w, 18 + 30 * p, p, 'rgba(214,232,255,0.9)', ICE[3]);
  for (let i = 0; i < Math.floor(z.w / 26); i++) {
    const q = (i + 0.5) / Math.floor(z.w / 26);
    const near = dir > 0 ? q : 1 - q;
    puff(ctx, x + q * z.w, y - 2, 4 + 9 * grow * (0.4 + 0.6 * near) * (0.8 + 0.4 * hash(i)), 0.4 + 0.6 * grow);
  }
  if (lit <= 0.01) return;
  // (the wind streaming across the room: curls and flakes on it)
  const span = Math.abs(z.door - (dir > 0 ? z.x + z.w : z.x)) + z.w;
  for (let i = 0; i < 22; i++) {
    const u = (time * (0.55 + hash(i) * 0.3) + hash(i + 11)) % 1;
    const px = dx + dir * u * span;
    const py = y - 10 - hash(i + 5) * 70;
    if (i % 3 === 0) curl(ctx, px, py, 6, dir, Math.sin(u * Math.PI) * 0.6 * lit, '#ffffff', 1.3);
    else flake(ctx, px, py + Math.sin(time * 3 + i) * 3, 1.8 + hash(i) * 1.4, time * 2 + i, Math.sin(u * Math.PI) * 0.85 * lit);
  }
}
function doorHit(ctx, z, x, y, u, e, fade) {
  const dir = z.flow ?? 1;
  const n = Math.floor(z.w / 22);
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n;
    const near = dir > 0 ? q : 1 - q;
    const pop = Math.sin(clamp(e * 1.2 - hash(i) * 0.2, 0, 1) * Math.PI);
    puff(ctx, x + q * z.w, y - 6 - pop * 10, 7 + 8 * near + 5 * pop, fade);
  }
  glow(ctx, x + z.w / 2, y - 14, z.w * 0.5, SNOW[1], 0.4 * fade);
}

// ---------- Sunbeam ----------
function sunWarn(ctx, z, x, y, p, time) {
  // (each stretch's own warning is long: only its last second draws strongly, so the sweep reads as a sweep)
  const T = p * z.warn;
  const k = sstep(1 - (z.warn - T) / 1.0);
  const w = z.w;
  ctx.save();
  ctx.globalAlpha = 0.2 + 0.8 * k;
  glow(ctx, x + w / 2, y - 2, w * 0.7, GOLD[1], 0.2 + 0.4 * k);
  ell(ctx, x + w / 2, y, w / 2, 5);
  ctx.fillStyle = 'rgba(255,226,122,0.45)';
  ctx.fill();
  pen(ctx, GOLD[3], 1.4);
  ctx.stroke();
  ctx.restore();
  if (k > 0.3) {
    // (the beam slanting down onto it, thin and growing)
    ctx.save();
    const sl = 0.35 * (z.flow ?? 1);
    const bw = w * 0.5 * (k - 0.3) / 0.7;
    ctx.globalAlpha = 0.35 * k;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - bw / 2 - sl * 260, y - 260);
    ctx.lineTo(x + w / 2 + bw / 2 - sl * 260, y - 260);
    ctx.lineTo(x + w / 2 + bw / 2, y);
    ctx.lineTo(x + w / 2 - bw / 2, y);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, y - 260, 0, y);
    g.addColorStop(0, 'rgba(255,251,232,0)');
    g.addColorStop(1, 'rgba(255,226,122,0.9)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 3; i++) {
    const q = (time * 0.9 + i / 3) % 1;
    sparkle(ctx, x + w * (0.2 + 0.3 * i), y - 6 - q * 20, 1.8 * k, k * Math.sin(q * Math.PI), GOLD[1]);
  }
}
function sunHit(ctx, z, x, y, u, e, fade) {
  const w = z.w;
  const sl = 0.35 * (z.flow ?? 1);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.beginPath();
  ctx.moveTo(x - 6 - sl * 300, y - 300);
  ctx.lineTo(x + w + 6 - sl * 300, y - 300);
  ctx.lineTo(x + w + 4, y);
  ctx.lineTo(x - 4, y);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y - 300, 0, y);
  g.addColorStop(0, 'rgba(255,251,232,0)');
  g.addColorStop(0.6, 'rgba(255,240,180,0.55)');
  g.addColorStop(1, 'rgba(255,226,122,0.95)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  glow(ctx, x + w / 2, y - 6, w * 0.8, GOLD[1], 0.6 * fade);
  // (the floor shimmering: soft heat ripples)
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.globalAlpha = fade * 0.7;
    ctx.beginPath();
    const yy = y - 4 - i * 5 - e * 6;
    for (let k = 0; k <= 10; k++) ctx[k ? 'lineTo' : 'moveTo'](x + (k / 10) * w, yy + Math.sin(k * 1.4 + u * 12 + i) * 1.6);
    pen(ctx, GOLD[0], 1.2);
    ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < 4; i++) sparkle(ctx, x + w * hash(i + z.x * 0.01), y - 8 - e * 20 - hash(i) * 14, 2.6 * (1 - u * 0.6), fade, GOLD[1]);
}

// ---------- Sceptre Tap ----------
function tapWarn(ctx, z, x, y, p, time) {
  const dir = z.flow ?? 1;
  strip(ctx, x, y, z.w, 16 + 18 * p, p, 'rgba(207,232,255,0.9)', ICE[3]);
  // (ripples of ice running out from her staff's foot, quickening)
  const x0 = dir > 0 ? x : x + z.w;
  for (let i = 0; i < 3; i++) {
    const u = (time * 1.3 + i / 3) % 1;
    ctx.save();
    ctx.globalAlpha = (1 - u) * (0.4 + 0.6 * p);
    ell(ctx, x0 + dir * u * z.w * 0.9, y, 4 + u * 14, 1.6 + u * 3);
    pen(ctx, ICE[3], 1.4);
    ctx.stroke();
    ctx.restore();
  }
}
function tapHit(ctx, z, x, y, u, e, fade) {
  const dir = z.flow ?? 1;
  const x0 = dir > 0 ? x : x + z.w;
  for (let i = 0; i < 3; i++) {
    const k = clamp(e * 1.3 - i * 0.15, 0, 1);
    ctx.save();
    ctx.globalAlpha = fade * (1 - k * 0.6);
    ell(ctx, x0 + dir * k * z.w * 0.5, y, 8 + k * z.w * 0.5, 3 + k * 5);
    pen(ctx, ICE[3], 2.4);
    ctx.stroke();
    pen(ctx, ICE[0], 1.1);
    ctx.stroke();
    ctx.restore();
  }
  // (round ice beads bouncing)
  for (let i = 0; i < 7; i++) {
    const q = hash(i + 2);
    const bx = x0 + dir * (10 + q * z.w * 0.9) * e;
    const by = y - 3 - Math.abs(Math.sin(u * Math.PI * (1.6 + q))) * (16 + 12 * hash(i)) * (1 - u);
    puff(ctx, bx, by, 2.6 + 1.6 * hash(i + 5), fade, ICE);
  }
  glow(ctx, x0 + dir * 20, y - 6, 34, ICE[1], 0.5 * fade);
}

// ---------- Guest List ----------
// (her frosted list, a rounded card with ruled lines and one line crossed through: yours)
export function listCard(ctx, x, y, s, al, time) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 1.6) * 0.05);
  const w = 22 * s;
  const h = 26 * s;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 4 * s);
  pen(ctx, LILAC[3], 1.4 * s);
  ctx.stroke();
  ctx.fillStyle = LILAC[0];
  ctx.fill();
  // (a curl of scroll at its top and foot)
  for (const yy of [-h / 2, h / 2]) {
    ell(ctx, 0, yy, w / 2 + 1.5 * s, 2.2 * s);
    ctx.fillStyle = LILAC[1];
    ctx.fill();
    pen(ctx, LILAC[3], 1 * s);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const yy = -h / 2 + 5 * s + i * 4 * s;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 4 * s, yy);
    ctx.lineTo(w / 2 - 4 * s - (i % 2) * 3 * s, yy);
    pen(ctx, NAVY[0], 1 * s);
    ctx.stroke();
  }
  // (yours, struck through in her lipstick)
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 2.5 * s, -h / 2 + 13.5 * s);
  ctx.quadraticCurveTo(0, -h / 2 + 12 * s, w / 2 - 2.5 * s, -h / 2 + 13.5 * s);
  pen(ctx, '#d0406a', 1.6 * s);
  ctx.stroke();
  ctx.restore();
}
// (her stamp: a round lilac seal on a gold handle)
function stamp(ctx, x, y, s, al) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ell(ctx, x, y - 14 * s, 3.2 * s, 3.2 * s);
  ctx.fillStyle = GOLD[1];
  ctx.fill();
  pen(ctx, GOLD[3], 1 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x - 1.6 * s, y - 12 * s, 3.2 * s, 7 * s, 1.4 * s);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x - 8 * s, y - 5.5 * s, 16 * s, 6 * s, 2.4 * s);
  ctx.fillStyle = LILAC[2];
  ctx.fill();
  pen(ctx, LILAC[3], 1.2 * s);
  ctx.stroke();
  ctx.restore();
}
function guestWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  ring(ctx, x, y, r, p, time, LILAC, 10);
  // (the list over you, read slowly; the stamp lifted higher as it locks on)
  const lockAt = 1 - (z.lock ?? 0.5) / z.warn;
  const locked = sstep((p - lockAt) / 0.08);
  listCard(ctx, x - 16, y - 70 - Math.sin(time * 2) * 2, 1, 0.5 + 0.5 * p, time);
  stamp(ctx, x + 10, y - 50 - 20 * locked - Math.sin(time * 3) * 1.5, 1.1, 0.4 + 0.6 * p);
  if (locked > 0) ring(ctx, x, y, r * (1 - 0.15 * locked), locked, time * 2, ['#fff0f4', '#f6c6d6', '#e0507a', '#a8244a'], 6);
}
function guestHit(ctx, z, x, y, u, e, fade) {
  const r = z.w / 2;
  // (the stamp slammed down; a seal left on the floor; a ring of puffs out from it)
  stamp(ctx, x, y - 6 + (1 - ease(u / 0.12)) * -40, 1.4, fade);
  ctx.save();
  ctx.globalAlpha = fade * 0.85;
  ell(ctx, x, y + 1, r * 0.7, r * 0.2);
  ctx.fillStyle = 'rgba(168,152,224,0.6)';
  ctx.fill();
  pen(ctx, LILAC[3], 2);
  ctx.stroke();
  ell(ctx, x, y + 1, r * 0.48, r * 0.13);
  pen(ctx, LILAC[0], 1.2);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    puff(ctx, x + Math.cos(a) * r * (0.4 + 0.6 * e), y - 4 + Math.sin(a) * r * 0.2 * e - e * 4, 4 + 2 * hash(i), fade, LILAC);
  }
}

// ---------- Cold Shoulder ----------
function shoulderWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  ring(ctx, x, y, r, p, time, LILAC, 14);
  // (her coat's silk swirling round the ring, quickening)
  for (let i = 0; i < 4; i++) {
    const a = time * 2 + (i * TAU) / 4;
    const px = x + Math.cos(a) * r * 0.85;
    const py = y - 10 - 8 * p + Math.sin(a) * r * 0.18;
    curl(ctx, px, py, 6 + 4 * p, Math.sin(a) > 0 ? 1 : -1, 0.4 + 0.5 * p, LILAC[2], 1.6);
  }
}
function shoulderHit(ctx, z, x, y, u, e, fade) {
  const r = z.w / 2;
  // (the coat swept round her: a wide silk crescent, lilac with its pale lining, turning as it goes)
  ctx.save();
  ctx.globalAlpha = fade;
  const a0 = -Math.PI * 0.95 + e * 0.6;
  const a1 = a0 + Math.PI * (0.6 + 1.2 * e);
  for (const [k, col, lw] of [[1, LILAC[3], 13], [1, LILAC[2], 10], [0.97, LILAC[0], 4]]) {
    ctx.beginPath();
    ctx.ellipse(x, y - 22, r * k, r * 0.34 * k, 0, a0, a1);
    pen(ctx, col, lw);
    ctx.stroke();
  }
  ctx.restore();
  for (let i = 0; i < 8; i++) {
    const a = a0 + (a1 - a0) * hash(i + 1);
    flake(ctx, x + Math.cos(a) * r * (1 + 0.3 * e), y - 22 + Math.sin(a) * r * 0.34 - e * 14, 2.4, u * 4 + i, fade);
  }
}

// ---------- Snow Cone Service ----------
// (a paper cone of shaved ice: a striped cone, a round scoop with syrup, a cherry on top)
const SYRUP = ['#ff9ab8', '#8fd0ff', '#ffd76a'];
export function snowCone(ctx, x, y, s, ang, al, i) {
  if (al <= 0.01) return;
  const sy = SYRUP[i % 3];
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(ang);
  // cone
  ctx.beginPath();
  ctx.moveTo(-6 * s, -2 * s);
  ctx.quadraticCurveTo(0, -3 * s, 6 * s, -2 * s);
  ctx.quadraticCurveTo(1.6 * s, 10 * s, 0, 12 * s);
  ctx.quadraticCurveTo(-1.6 * s, 10 * s, -6 * s, -2 * s);
  ctx.fillStyle = '#fff6ea';
  ctx.fill();
  pen(ctx, '#c08a6a', 1 * s);
  ctx.stroke();
  for (const t of [0.3, 0.62]) {
    ctx.beginPath();
    ctx.moveTo(-6 * s * (1 - t) - 0.5 * s, -2 * s + t * 12 * s);
    ctx.quadraticCurveTo(0, -2.6 * s + t * 12 * s, 6 * s * (1 - t) + 0.5 * s, -2 * s + t * 12 * s);
    pen(ctx, sy, 1.2 * s);
    ctx.stroke();
  }
  // scoop
  ctx.beginPath();
  ctx.arc(-3 * s, -3.5 * s, 3.4 * s, Math.PI * 0.6, Math.PI * 1.7);
  ctx.arc(0.5 * s, -6 * s, 4.2 * s, Math.PI * 1.1, Math.PI * 1.95);
  ctx.arc(3.6 * s, -3.4 * s, 3.2 * s, Math.PI * 1.4, Math.PI * 0.4);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  pen(ctx, SNOW[3], 1 * s);
  ctx.stroke();
  ell(ctx, 1.2 * s, -6.5 * s, 3.4 * s, 2.2 * s, -0.2);
  ctx.fillStyle = sy;
  ctx.globalAlpha *= 0.75;
  ctx.fill();
  ctx.globalAlpha /= 0.75;
  ell(ctx, 0.4 * s, -10.4 * s, 1.6 * s, 1.6 * s);
  ctx.fillStyle = '#e8385a';
  ctx.fill();
  pen(ctx, '#a8244a', 0.7 * s);
  ctx.stroke();
  ell(ctx, -0.1 * s, -10.9 * s, 0.5 * s, 0.4 * s);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}
function coneWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const lockAt = 1 - (z.lock ?? 0.45) / z.warn;
  const locked = sstep((p - lockAt) / 0.08);
  // (its shadow under you, darkening as it nears)
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.4 * p;
  ell(ctx, x, y, r * (0.5 + 0.5 * p), r * 0.22 * (0.5 + 0.5 * p));
  ctx.fillStyle = 'rgba(60,60,154,0.45)';
  ctx.fill();
  ctx.restore();
  ring(ctx, x, y, r, p, time, ICE, 8);
  if (locked > 0) ring(ctx, x, y, r * 0.8, locked, time * 2, ['#fff0f4', '#f6c6d6', '#e0507a', '#a8244a'], 5);
  // (the cone, high, wobbling as it comes down)
  const hy = y - 150 + 70 * p;
  snowCone(ctx, x, hy, 1.4, Math.sin(time * 5 + (z.i ?? 0)) * 0.25, 0.5 + 0.5 * p, z.i ?? 0);
}
function coneHit(ctx, z, x, y, u, e, fade) {
  const r = z.w / 2;
  // (it tips over as it lands; the scoop splats into a soft heap of shaved ice; sprinkles of syrup thrown up)
  const fall = ease(u / 0.12);
  snowCone(ctx, x, y - 80 * (1 - fall) - 10 * fall, 1.4, Math.PI * fall, fade * (u < 0.3 ? 1 : 1 - (u - 0.3) / 0.3), z.i ?? 0);
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i / 5) * Math.PI;
    puff(ctx, x + Math.cos(a) * r * 0.5 * e, y - 3 + Math.sin(a) * 8 * e, 5 + 3 * hash(i), fade * fall);
  }
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * (0.15 + 0.7 * hash(i + 3));
    const d = (14 + 16 * hash(i)) * e;
    ell(ctx, x + Math.cos(a) * d, y - 6 + Math.sin(a) * d + u * u * 30, 1.6, 1.2);
    ctx.save();
    ctx.globalAlpha = fade * fall;
    ctx.fillStyle = SYRUP[i % 3];
    ctx.fill();
    ctx.restore();
  }
}

// ---------- Season's Over ----------
// (the frost creeping in at the screen's edges: round scallops of ice)
function frostEdges(ctx, k, time) {
  if (k <= 0.01) return;
  ctx.save();
  for (const top of [true, false]) {
    const yb = top ? 0 : 360;
    const s = top ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(0, yb);
    for (let i = 0; i <= 16; i++) {
      const x = (i / 16) * SW;
      const d = (18 + 14 * hash(i + (top ? 0 : 40)) + 4 * Math.sin(time * 1.3 + i)) * k;
      ctx.quadraticCurveTo(x - SW / 32, yb + s * d * 1.3, x, yb + s * d * 0.8);
    }
    ctx.lineTo(SW, yb);
    ctx.closePath();
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = ICE[0];
    ctx.fill();
    pen(ctx, ICE[2], 1.6);
    ctx.stroke();
  }
  ctx.restore();
}
function seasonWarn(ctx, z, x, y, p, time) {
  // (the room dimming to her gown's navy from the edges in; the little sun's warmth gone out of it)
  ctx.save();
  const g = ctx.createRadialGradient(x, y - 60, 40, x, y - 60, 420);
  g.addColorStop(0, 'rgba(38,38,110,0)');
  g.addColorStop(1, `rgba(38,38,110,${0.42 * p})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SW, 360);
  ctx.restore();
  frostEdges(ctx, sstep(p * 1.2), time);
  for (let i = 0; i < 26; i++) {
    const fx = hash(i * 2) * SW + Math.sin(time * 0.9 + i) * 12;
    const fy = ((time * (16 + 10 * hash(i)) + hash(i + 7) * 360) % 380) - 10;
    flake(ctx, fx, fy, 1.6 + 1.6 * hash(i + 3), time + i, p * 0.9);
  }
}
function seasonHit(ctx, z, x, y, u, e, fade) {
  // (a wave of frost rolling out from her both ways across the whole room)
  const reach = e * SW * 1.1;
  for (const dir of [-1, 1]) {
    const fx = x + dir * reach;
    glow(ctx, fx, y - 30, 70, SNOW[1], 0.7 * fade);
    for (let i = 0; i < 6; i++) puff(ctx, fx - dir * i * 12, y - 8 - hash(i + (dir > 0 ? 0 : 9)) * 50, 9 + 6 * hash(i + 2), fade);
  }
  ctx.save();
  ctx.globalAlpha = 0.35 * fade;
  ctx.fillStyle = ICE[1];
  ctx.fillRect(Math.max(0, x - reach), y - 10, Math.min(SW, reach * 2), 14);
  ctx.restore();
  frostEdges(ctx, fade, u * 3);
  for (let i = 0; i < 20; i++) sparkle(ctx, hash(i * 3) * SW, 40 + hash(i * 5) * 240, 2.6 * (1 - u * 0.5), fade, ICE[1]);
}

// ---------- Last Warm Spot ----------
function warmWarn(ctx, z, x, y, p, time) {
  // (cold floor icing over from each wall toward the ring)
  strip(ctx, x, y, z.w, 26 + 40 * p, p, 'rgba(190,220,255,0.95)', ICE[3]);
  const n = Math.floor(z.w / 34);
  for (let i = 0; i < n; i++) flake(ctx, x + (i + 0.5) * (z.w / n), y - 16 - 26 * hash(i + z.side * 5) - 6 * Math.sin(time * 2 + i), 2.2 + p, time + i, 0.4 + 0.5 * p);
  // (the warm ring round her staff, drawn by one of the two)
  if (z.side < 0 && z.ring) {
    const rx = x + (z.ring.x - z.x);
    glow(ctx, rx, y - 10, z.ring.r * 1.0, GOLD[1], 0.18 + 0.17 * p);
    ring(ctx, rx, y, z.ring.r, p, time, GOLD, 12);
    for (let i = 0; i < 4; i++) {
      const q = (time * 0.5 + i / 4) % 1;
      sparkle(ctx, rx - z.ring.r * 0.6 + i * z.ring.r * 0.4, y - 10 - q * 28, 2, 0.8 * Math.sin(q * Math.PI), GOLD[1]);
    }
  }
}
function warmHit(ctx, z, x, y, u, e, fade) {
  const n = Math.max(1, Math.floor(z.w / 26));
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n;
    const pop = Math.sin(clamp(e * 1.3 - hash(i + z.side) * 0.3, 0, 1) * Math.PI);
    puff(ctx, x + q * z.w, y - 8 - pop * 18 - hash(i) * 12, 7 + 5 * pop, fade);
    flake(ctx, x + q * z.w + 8, y - 30 - hash(i + 3) * 40 + u * 20, 2.6, u * 5 + i, fade);
  }
  // (the ring stays warm under the blizzard: a soft gold, never so bright it hides who's standing in it)
  if (z.side < 0 && z.ring) glow(ctx, x + (z.ring.x - z.x), y - 8, z.ring.r * 0.9, GOLD[1], 0.28 * fade);
}

export const FB_FX = {
  fbHmph: { warn: hmphWarn, hit: hmphHit },
  fbDoor: { warn: doorWarn, hit: doorHit },
  fbSun: { warn: sunWarn, hit: sunHit },
  fbTap: { warn: tapWarn, hit: tapHit },
  fbGuest: { warn: guestWarn, hit: guestHit },
  fbShoulder: { warn: shoulderWarn, hit: shoulderHit },
  fbCone: { warn: coneWarn, hit: coneHit },
  fbSeason: { warn: seasonWarn, hit: seasonHit },
  fbWarm: { warn: warmWarn, hit: warmHit },
};
// How long each landing plays (s): the same as world/fubuki.js keeps each zone.
export { FB_HOLD } from '../../world/fubuki.js';
// (they draw their own floor markers: render/bossfx.js leaves out the plain one under them)
export const FB_OWN_WARN = Object.keys(FB_FX);
