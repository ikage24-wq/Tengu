// Nimbelle's cast looks (2026-12-12, her fight, world/nimbelle.js, "Under the Weather"): each telegraph drawn whole in
// her own style (render/bossfx.js OWN_WARN leaves out the plain floor marker under them) while its cast winds up
// (`warn`, p 0..1 through the warning), and in place of the plain flash as it lands (`hit`, u 0..1 over its hold), in
// her colours: soft round raindrops, her coat's periwinkle and her umbrella's cream, the sea-glass of her buttons and
// beads, the slate of her storm, the bottle's warm sun. Every shape round and soft, outlined in a deeper shade of its
// own colour, eased; rain, never lightning bolts (a soft lemon flicker for her thunder). (x, y) is the zone's spot on
// screen (a lane's left end, a mark's middle, her own spot for the whole room), y her floor; the screen is 640 x 360.
//   nbRain     Rain Check (stripes, the second set later): a little rain cloud over each stripe, drizzle thickening,
//              the floor darkening under it; landing, a sheet of rain into the stripe and splash crowns
//   nbStomp    Puddle Stomp (low stretches running out from her): a puddle sheen spreading, rings in it; landing, a
//              round splash wave rising along it, low (jumped)
//   nbBonk     Brolly Bonk (a lane in front of her): her shut umbrella's shadow on the floor, rings where its tip will
//              land; landing, a big splash crown and ripples running out along the lane
//   nbSpin     Spin Cycle (everywhere round her but under her umbrella): drops flung off on arcs, the floor wet out
//              to the edges, the dry patch under her umbrella softly lit; landing, a ring of drops splashing down
//   nbBead     Bead Curtain (marks falling in a row): a sea-glass bead hanging high over its spot, glinting, its
//              shadow below, the next to fall trembling; landing, it drops and splashes
//   nbGrumble  Grumble (the whole room): slate clouds rolling in over the top of the screen, a soft lemon flicker in
//              them, rain thickening; landing, a downpour over everything
//   nbBurst    Cloudburst (everywhere but the sun patches): dark cloud over the wet stretches, rain; the bottle's sun
//              slanting down onto its patches, warm and gold; landing, the downpour, the sun patches bright and dry
//   nbTip      Keep UPRIGHT (a lane one side, then the other): the floor wet that side, her rain sloshing toward its
//              end; landing, a rounded wave of rain slopping out along it

import { glow, pen, sparkle, ell, hash, sstep, clamp, TAU } from '../grandkettle/fx.js';
import { NB_HOLD } from '../../world/nimbelle.js';

const DROP = ['#f4faff', '#c4e0ff', '#86b6ee', '#4f78c8'];
const PERI = ['#eef0ff', '#c8ccf6', '#8f96e0', '#5f66b8'];
const CREAM = ['#fffaf0', '#fff0cf', '#f2d9a6', '#b8935a'];
const SEA = ['#ecfff9', '#bff0e0', '#7fd0bc', '#3f8f80'];
const SUN = ['#fffbe8', '#ffeaa8', '#ffcb62', '#d0903a'];
const SLATE = ['#dcdcee', '#aeaccf', '#77739f', '#4a4572'];
const ease = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;
// (her place on screen, from a zone's: the zone's own x minus its world x plus hers)
const herX = (z, x) => (z.from ? x + (z.from.x - z.x) : x);
const herH = (z) => z.from?.def?.h ?? 120;

// ---------- her drawing pieces ----------
// A raindrop: round below, a soft rounded tip above (never a point), outlined in its own deep blue, a light in it.
export function drop(ctx, x, y, r, al, col = DROP) {
  if (al <= 0.01 || r <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.75);
  ctx.bezierCurveTo(x + r * 0.35, y - r * 1.3, x + r, y - r * 0.55, x + r, y);
  ctx.arc(x, y, r, 0, Math.PI);
  ctx.bezierCurveTo(x - r, y - r * 0.55, x - r * 0.35, y - r * 1.3, x, y - r * 1.75);
  ctx.closePath();
  ctx.fillStyle = col[1];
  ctx.fill();
  pen(ctx, col[3], Math.max(0.5, r * 0.22));
  ctx.stroke();
  ell(ctx, x - r * 0.35, y - r * 0.2, r * 0.26, r * 0.42, 0.35);
  ctx.fillStyle = col[0];
  ctx.fill();
  ctx.restore();
}
// A rain streak: a soft line with round ends, lighter at its top.
function streak(ctx, x, y, len, al, slant = 0, col = DROP[2], w = 1.1) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  const g = ctx.createLinearGradient(x, y - len, x, y);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(1, col);
  ctx.strokeStyle = g;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - slant * len, y - len);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.restore();
}
// A soft cloud puff (her rain clouds): a round blob outlined in its own shade, lit from above.
function puff(ctx, x, y, r, al, col = SLATE) {
  if (al <= 0.01 || r <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ell(ctx, x, y, r, r * 0.86);
  pen(ctx, col[3], Math.max(0.6, r * 0.14));
  ctx.stroke();
  ctx.fillStyle = col[2];
  ctx.fill();
  ell(ctx, x - r * 0.1, y - r * 0.22, r * 0.78, r * 0.56);
  ctx.fillStyle = col[1];
  ctx.fill();
  ell(ctx, x - r * 0.3, y - r * 0.42, r * 0.32, r * 0.2);
  ctx.fillStyle = col[0];
  ctx.fill();
  ctx.restore();
}
// A rain cloud strung along `w` over (x .. x + w) at height y: puffs of a size, bobbing on their own.
function cloudRow(ctx, x, y, w, s, al, time, col = SLATE) {
  const n = Math.max(2, Math.round(w / (s * 1.5)));
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n;
    const r = s * (0.8 + 0.4 * hash(i * 7 + w));
    puff(ctx, x + q * w, y + Math.sin(time * 1.6 + i * 1.7) * 1.4 - (i % 2) * s * 0.35, r, al, col);
  }
}
// A puddle on the floor: a flat sheen with a lit rim and rings breathing in it.
function puddle(ctx, x, y, rx, al, time, col = DROP, rings = 2) {
  if (al <= 0.01 || rx <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ell(ctx, x, y, rx, rx * 0.16);
  ctx.fillStyle = col[1];
  ctx.fill();
  pen(ctx, col[2], 1);
  ctx.stroke();
  ell(ctx, x - rx * 0.2, y - rx * 0.03, rx * 0.5, rx * 0.06);
  ctx.fillStyle = col[0];
  ctx.fill();
  for (let k = 0; k < rings; k++) {
    const u = (time * 0.7 + k / rings + hash(x)) % 1;
    ctx.globalAlpha = al * (1 - u) * 0.8;
    ell(ctx, x + (hash(k + x) - 0.5) * rx * 0.6, y, rx * 0.15 + u * rx * 0.5, (rx * 0.15 + u * rx * 0.5) * 0.18);
    pen(ctx, col[3], 0.7);
    ctx.stroke();
  }
  ctx.restore();
}
// A wet band along the floor (x .. x + w): rounded ends, a darker rim, a sheen growing with p.
function wetBand(ctx, x, y, w, p, al = 1, col = DROP) {
  if (w <= 1 || al <= 0.01) return;
  const h = 4 + 5 * p;
  ctx.save();
  ctx.globalAlpha *= al * (0.35 + 0.55 * p);
  ctx.beginPath();
  ctx.moveTo(x + h, y - h * 0.5);
  ctx.lineTo(x + w - h, y - h * 0.5);
  ctx.quadraticCurveTo(x + w, y - h * 0.5, x + w, y);
  ctx.quadraticCurveTo(x + w, y + h * 0.5, x + w - h, y + h * 0.5);
  ctx.lineTo(x + h, y + h * 0.5);
  ctx.quadraticCurveTo(x, y + h * 0.5, x, y);
  ctx.quadraticCurveTo(x, y - h * 0.5, x + h, y - h * 0.5);
  ctx.closePath();
  ctx.fillStyle = col[1];
  ctx.fill();
  pen(ctx, col[3], 1.2);
  ctx.stroke();
  ctx.globalAlpha = al * 0.7 * p;
  ell(ctx, x + w * 0.5, y - h * 0.15, w * 0.4, h * 0.18);
  ctx.fillStyle = col[0];
  ctx.fill();
  ctx.restore();
}
// A splash crown: a ring of round drops thrown up and out from (x, y), u 0..1 through it.
function crown(ctx, x, y, s, u, al, col = DROP, n = 7) {
  if (al <= 0.01) return;
  const e = ease(u);
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (0.12 + 0.76 * (i / (n - 1)));
    const d = s * (0.5 + 0.9 * e);
    const lift = Math.sin(clamp(u, 0, 1) * Math.PI) * s * (0.8 + 0.5 * hash(i + x));
    drop(ctx, x - Math.cos(a) * d, y - lift * Math.sin(a), s * 0.16 * (1 - u * 0.5), al * (1 - u * 0.6), col);
  }
  ctx.save();
  ctx.globalAlpha *= al * (1 - u);
  ell(ctx, x, y, s * (0.3 + e * 0.8), s * (0.06 + e * 0.14));
  pen(ctx, col[3], 1);
  ctx.stroke();
  ctx.restore();
}
// Rain falling over (x .. x + w) from y0 down to y, `n` streaks, as heavy as `k`.
function rainOver(ctx, x, w, y0, y, k, time, slant = 0.06, seed = 0) {
  const n = Math.max(2, Math.round((w / 9) * k));
  for (let i = 0; i < n; i++) {
    const u = (time * (1.6 + hash(i + seed) * 0.6) + hash(i * 3 + seed)) % 1;
    const px = x + hash(i * 5 + seed) * w;
    streak(ctx, px, y0 + u * (y - y0), 8 + 6 * k, Math.sin(u * Math.PI) * (0.4 + 0.5 * k), slant);
  }
}
// Sun slanting down onto (x .. x + w) of the floor at y: a warm shaft, a gold glow on the floor, motes in it.
function sunPatch(ctx, x, w, y, k, time) {
  if (k <= 0.01) return;
  ctx.save();
  const g = ctx.createLinearGradient(0, y - 200, 0, y);
  g.addColorStop(0, 'rgba(255,240,190,0)');
  g.addColorStop(1, `rgba(255,230,150,${0.45 * k})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.1 + 40, y - 200);
  ctx.lineTo(x + w * 0.9 + 40, y - 200);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  glow(ctx, x + w / 2, y - 2, w * 0.6, SUN[1], 0.5 * k);
  ctx.save();
  ctx.globalAlpha *= k;
  ell(ctx, x + w / 2, y, w / 2, 5);
  ctx.fillStyle = 'rgba(255,233,160,0.55)';
  ctx.fill();
  pen(ctx, SUN[3], 1.2);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 6; i++) {
    const u = (time * 0.25 + hash(i + x) ) % 1;
    sparkle(ctx, x + hash(i * 3 + x) * w + u * 20, y - 20 - u * 150, 1.6, Math.sin(u * Math.PI) * k, SUN[0]);
  }
}
// (a warning's last `s` seconds: 0 till then, 1 at the end; the earlier part drawn softly so an order reads)
const lastSecs = (z, p, s) => sstep(1 - (z.warn - p * z.warn) / s);

// ---------- Rain Check ----------
function rainWarn(ctx, z, x, y, p, time) {
  const w = z.w;
  const x0 = x - w / 2;
  // (the second set held soft till the first has landed: its own last second and a half drawn strong)
  const k = z.second ? 0.3 + 0.7 * lastSecs(z, p, 1.6) : 0.35 + 0.65 * p;
  cloudRow(ctx, x0 + 6, y - 118 - (z.second ? 8 : 0), w - 12, 9, 0.5 + 0.5 * k, time + z.i);
  rainOver(ctx, x0 + 8, w - 16, y - 110, y, 0.25 + 0.75 * k * k, time, 0.06, z.i * 13);
  wetBand(ctx, x0 + 3, y, w - 6, k, 0.9);
}
function rainHit(ctx, z, x, y, u, e, fade, time) {
  const w = z.w;
  const x0 = x - w / 2;
  cloudRow(ctx, x0 + 6, y - 118 - (z.second ? 8 : 0), w - 12, 9, fade, time + z.i);
  // (a sheet of rain into it, then splash crowns along its floor)
  ctx.save();
  const g = ctx.createLinearGradient(0, y - 110, 0, y);
  g.addColorStop(0, 'rgba(196,224,255,0)');
  g.addColorStop(1, `rgba(150,196,250,${0.45 * fade})`);
  ctx.fillStyle = g;
  ctx.fillRect(x0 + 6, y - 110, w - 12, 110);
  ctx.restore();
  rainOver(ctx, x0 + 6, w - 12, y - 110, y, 1.4, time * 1.5, 0.05, z.i * 13);
  for (let i = 0; i < 3; i++) crown(ctx, x0 + w * (0.2 + 0.3 * i), y, 12, clamp(u * 1.4 - i * 0.12, 0, 1), fade);
  wetBand(ctx, x0 + 3, y, w - 6, 1, fade);
}

// ---------- Puddle Stomp ----------
function stompWarn(ctx, z, x, y, p, time) {
  // (each stretch's own warning is long: only its last second drawn strongly, so the run outward reads as a run)
  const k = lastSecs(z, p, 1.0);
  const mx = x + z.w / 2;
  puddle(ctx, mx, y, z.w * (0.25 + 0.25 * k), 0.35 + 0.6 * k, time, DROP, 2);
  if (k > 0.6) for (let i = 0; i < 3; i++) drop(ctx, mx + (i - 1) * z.w * 0.25, y - 4 - Math.abs(Math.sin(time * 9 + i)) * 4 * k, 1.6, (k - 0.6) * 2);
}
function stompHit(ctx, z, x, y, u, e, fade) {
  const dir = z.flow ?? 1;
  const mx = x + z.w / 2;
  // (a low rounded wave of water rising along it: a jump clears it)
  ctx.save();
  ctx.globalAlpha *= fade;
  const hgt = 16 * Math.sin(clamp(u, 0, 1) * Math.PI);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(mx - dir * z.w * 0.15, y - hgt * 1.3, x + z.w, y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(160,204,250,0.75)';
  ctx.fill();
  pen(ctx, DROP[3], 1.3);
  ctx.stroke();
  ctx.restore();
  crown(ctx, mx + dir * z.w * 0.2, y - 2, 14, u, fade, DROP, 6);
  puddle(ctx, mx, y, z.w * 0.5, fade, u * 3, DROP, 1);
}

// ---------- Brolly Bonk ----------
// (where her umbrella's tip lands: the lane's far half)
const bonkAt = (z, x) => ((z.flow ?? 1) > 0 ? x + z.w * 0.62 : x + z.w * 0.38);
function bonkWarn(ctx, z, x, y, p, time) {
  const bx = bonkAt(z, x);
  const dir = z.flow ?? 1;
  wetBand(ctx, x, y, z.w, p, 0.8, PERI);
  // (the shut umbrella's long shadow laid along the floor toward the spot, deepening)
  ctx.save();
  ctx.globalAlpha *= 0.15 + 0.3 * p;
  ell(ctx, bx - dir * 30, y, 44, 4);
  ctx.fillStyle = PERI[3];
  ctx.fill();
  ctx.restore();
  for (let k = 0; k < 3; k++) {
    const u = (time * 0.9 + k / 3) % 1;
    ctx.save();
    ctx.globalAlpha = (1 - u) * (0.3 + 0.6 * p);
    ell(ctx, bx, y, 6 + u * 34 * (0.6 + 0.4 * p), (6 + u * 34) * 0.2);
    pen(ctx, PERI[3], 1.3);
    ctx.stroke();
    ctx.restore();
  }
  drop(ctx, bx, y - 6 - p * 4, 2.2 + p, 0.4 + 0.6 * p, DROP);
}
function bonkHit(ctx, z, x, y, u, e, fade) {
  const bx = bonkAt(z, x);
  glow(ctx, bx, y - 10, 40, PERI[1], 0.45 * fade);
  crown(ctx, bx, y, 30, u, fade, DROP, 9);
  for (const sd of [-1, 1]) {
    const rx = bx + sd * e * z.w * 0.5;
    if (rx >= x - 4 && rx <= x + z.w + 4) crown(ctx, rx, y, 12, clamp(u * 1.3, 0, 1), fade * 0.8, DROP, 5);
  }
  wetBand(ctx, x, y, z.w, 1, fade, PERI);
}

// ---------- Spin Cycle ----------
function spinWarn(ctx, z, x, y, p, time) {
  const x0 = x - z.w / 2;
  wetBand(ctx, x0, y, z.w, p, 0.85);
  // (drops flung off her umbrella's rim on arcs, out over the wet floor, at a steady pace (never the clock times a
  // changing speed: they'd jump), more and bigger as she spins up)
  const hx = herX(z, x);
  const top = y - herH(z) * 1.32;
  const n = Math.round(6 + 10 * p);
  for (let i = 0; i < n; i++) {
    const u = (time * 1.1 + hash(i + z.side * 9)) % 1;
    const reach = 70 + hash(i * 3) * (z.w - 10);
    const dx = (z.side ?? 1) * reach * u;
    const py = top + (y - top) * u * u - Math.sin(u * Math.PI) * 26;
    drop(ctx, hx + (z.side ?? 1) * 56 + dx, py, 1.8 + p, Math.sin(u * Math.PI) * (0.4 + 0.6 * p));
  }
  // (the dry spot under her umbrella, drawn once: a soft cream light on the floor, its edge beaded)
  if (z.side < 0 && z.safe) {
    const sx = herX(z, x);
    glow(ctx, sx, y - 6, z.safe.r * 1.3, CREAM[1], 0.35 + 0.25 * p);
    ctx.save();
    ell(ctx, sx, y, z.safe.r, 6);
    ctx.fillStyle = `rgba(255,244,214,${0.35 + 0.3 * p})`;
    ctx.fill();
    pen(ctx, CREAM[3], 1.4);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + time * 0.9;
      ell(ctx, sx + Math.cos(a) * z.safe.r, y + Math.sin(a) * 6, 1.6, 1.3);
      ctx.fillStyle = SEA[1];
      ctx.fill();
      pen(ctx, SEA[3], 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }
}
function spinHit(ctx, z, x, y, u, e, fade) {
  const x0 = x - z.w / 2;
  const n = Math.floor(z.w / 46);
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n;
    const near = (z.side ?? 1) > 0 ? q : 1 - q;
    crown(ctx, x0 + q * z.w, y, 12 + 6 * hash(i), clamp(u * 1.3 - near * 0.25, 0, 1), fade, DROP, 6);
  }
  wetBand(ctx, x0, y, z.w, 1, fade);
  if (z.side < 0 && z.safe) glow(ctx, herX(z, x), y - 6, z.safe.r * 1.2, CREAM[1], 0.4 * fade);
}

// ---------- Bead Curtain ----------
// (a sea-glass bead: a round glass bead with a drop's light in it)
function bead(ctx, x, y, r, al) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  glow(ctx, x, y, r * 2.2, SEA[1], 0.35);
  ell(ctx, x, y, r, r);
  ctx.fillStyle = SEA[1];
  ctx.fill();
  pen(ctx, SEA[3], Math.max(0.6, r * 0.18));
  ctx.stroke();
  ell(ctx, x + r * 0.15, y + r * 0.25, r * 0.55, r * 0.4);
  ctx.fillStyle = SEA[2];
  ctx.fill();
  ell(ctx, x - r * 0.35, y - r * 0.35, r * 0.3, r * 0.22, -0.5);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}
const BEAD_Y = 112;
function beadWarn(ctx, z, x, y, p, time) {
  // (each bead's own warning is longer the later it falls: it shows its turn by trembling in its last second)
  const k = lastSecs(z, p, 0.9);
  const shake = k > 0.3 ? Math.sin(time * 40 + z.i) * 1.4 * k : 0;
  const by = y - BEAD_Y + Math.sin(time * 2 + z.i * 0.8) * 2.5;
  // (a thin glint of thread up to it: the string of her beads)
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.2 * k;
  pen(ctx, SEA[2], 0.7);
  ctx.beginPath();
  ctx.moveTo(x, by - 30);
  ctx.lineTo(x + shake, by - 5);
  ctx.stroke();
  ctx.restore();
  bead(ctx, x + shake, by, 5 + 1.5 * k, 0.6 + 0.4 * Math.min(1, p * 3));
  // (its shadow on the floor, darkening as its turn comes)
  ctx.save();
  ctx.globalAlpha = 0.12 + 0.45 * k;
  ell(ctx, x, y, z.w / 2 - 4, 4);
  ctx.fillStyle = SEA[3];
  ctx.fill();
  ctx.restore();
  if (k > 0.05) puddle(ctx, x, y, (z.w / 2 - 6) * k, 0.6 * k, time, SEA, 1);
}
function beadHit(ctx, z, x, y, u, e, fade, time) {
  // (it falls the first quarter of its landing, then splashes)
  const f = clamp(u / 0.22, 0, 1);
  if (f < 1) bead(ctx, x, y - BEAD_Y + (BEAD_Y - 6) * f * f, 6.5, 1);
  const s = clamp((u - 0.2) / 0.8, 0, 1);
  if (s > 0) {
    crown(ctx, x, y, 22, s, fade, SEA, 8);
    puddle(ctx, x, y, z.w / 2 - 4, fade, time, SEA, 2);
    sparkle(ctx, x, y - 14, 3 * (1 - s), fade, SEA[0]);
  }
}

// ---------- Grumble ----------
// (slate clouds rolling in over the top of the whole screen, k 0..1)
function sky(ctx, k, time, flick) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, 200);
  g.addColorStop(0, `rgba(74,69,114,${0.35 * k})`);
  g.addColorStop(1, 'rgba(74,69,114,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 200);
  ctx.restore();
  for (let i = 0; i < 9; i++) {
    const cx = (i + 0.5) * 72 + Math.sin(time * 0.5 + i) * 8;
    puff(ctx, cx, 10 + (i % 2) * 14 - (1 - k) * 40, 26 + 8 * hash(i), k, SLATE);
  }
  if (flick > 0.01) for (let i = 0; i < 3; i++) glow(ctx, 120 + i * 200, 30, 80, '#fff2a8', 0.45 * flick);
}
function grumbleWarn(ctx, z, x, y, p, time) {
  const k = sstep(p * 1.4);
  // (a soft lemon flicker every so often, quicker near the end: a slow one giving way to a quick one, each at its own
  // steady rate)
  const fl = (Math.max(0, Math.sin(time * 3 + 1.3)) ** 8 * (1 - p) + Math.max(0, Math.sin(time * 8.5 + 0.4)) ** 8 * p) * p;
  sky(ctx, k, time, fl);
  rainOver(ctx, 0, 640, 30, y, 0.2 + 0.6 * p, time, 0.08, 3);
}
function grumbleHit(ctx, z, x, y, u, e, fade, time) {
  sky(ctx, fade, time, (1 - u) * 0.8);
  rainOver(ctx, 0, 640, 30, y, 1.6 * fade, time * 1.6, 0.1, 3);
  for (let i = 0; i < 12; i++) crown(ctx, 26 + i * 53, y, 10, (u * 1.5 + hash(i)) % 1, fade * 0.8, DROP, 5);
}

// ---------- Cloudburst ----------
function burstWarn(ctx, z, x, y, p, time) {
  const x0 = x - z.w / 2;
  const k = sstep(p * 1.3);
  cloudRow(ctx, x0, y - 150, z.w, 16, 0.4 + 0.6 * k, time + z.i, SLATE);
  rainOver(ctx, x0, z.w, y - 140, y, 0.3 + 0.9 * p, time, 0.06, z.i * 7);
  wetBand(ctx, x0 + 2, y, z.w - 4, p, 0.8);
  // (the sun patches, drawn once: the bottle's sun breaking through, brightening)
  if (z.i === 0 && z.suns) for (const s of z.suns) sunPatch(ctx, s.x - z.x + x - s.r, s.r * 2, y, 0.4 + 0.6 * k, time);
}
function burstHit(ctx, z, x, y, u, e, fade, time) {
  const x0 = x - z.w / 2;
  cloudRow(ctx, x0, y - 150, z.w, 16, fade, time + z.i, SLATE);
  ctx.save();
  const g = ctx.createLinearGradient(0, y - 150, 0, y);
  g.addColorStop(0, 'rgba(150,170,220,0)');
  g.addColorStop(1, `rgba(120,150,220,${0.4 * fade})`);
  ctx.fillStyle = g;
  ctx.fillRect(x0, y - 150, z.w, 150);
  ctx.restore();
  rainOver(ctx, x0, z.w, y - 140, y, 1.8 * fade, time * 1.6, 0.06, z.i * 7);
  const n = Math.max(1, Math.floor(z.w / 50));
  for (let i = 0; i < n; i++) crown(ctx, x0 + (i + 0.5) * (z.w / n), y, 12, (u * 1.4 + hash(i + z.i)) % 1, fade, DROP, 5);
  if (z.i === 0 && z.suns) for (const s of z.suns) sunPatch(ctx, s.x - z.x + x - s.r, s.r * 2, y, fade, time);
}

// ---------- Keep UPRIGHT ----------
function tipWarn(ctx, z, x, y, p, time) {
  const dir = z.flow ?? 1;
  // (the second held soft till the first has gone: its own last two and a half seconds drawn strong)
  const k = z.second ? 0.25 + 0.75 * lastSecs(z, p, 2.5) : 0.3 + 0.7 * p;
  wetBand(ctx, x, y, z.w, k, 0.9, PERI);
  // (her rain sloshing out along it toward its end: little drops running, a wave building at her end)
  for (let i = 0; i < 9; i++) {
    const u = (time * (0.5 + 0.4 * k) + hash(i * 5 + (z.second ? 3 : 0))) % 1;
    const px = dir > 0 ? x + u * z.w : x + z.w - u * z.w;
    drop(ctx, px, y - 3 - Math.abs(Math.sin(u * 9 + i)) * 5, 1.5 + 0.8 * k, Math.sin(u * Math.PI) * k);
  }
  const ex = dir > 0 ? x : x + z.w;
  ctx.save();
  ctx.globalAlpha *= k;
  ctx.beginPath();
  ctx.moveTo(ex, y);
  ctx.quadraticCurveTo(ex + dir * 16, y - 12 * k, ex + dir * 34, y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(160,204,250,0.7)';
  ctx.fill();
  pen(ctx, DROP[3], 1.1);
  ctx.stroke();
  ctx.restore();
}
function tipHit(ctx, z, x, y, u, e, fade) {
  const dir = z.flow ?? 1;
  // (a rounded wave of her rain slopping out along it, its crest running to the end)
  const front = dir > 0 ? x + z.w * e : x + z.w - z.w * e;
  const back = dir > 0 ? x : x + z.w;
  ctx.save();
  ctx.globalAlpha *= fade;
  ctx.beginPath();
  ctx.moveTo(back, y);
  ctx.quadraticCurveTo(back + (front - back) * 0.5, y - 10, front - dir * 14, y - 22 * (1 - u * 0.5));
  ctx.quadraticCurveTo(front, y - 18 * (1 - u * 0.5), front + dir * 8, y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(160,204,250,0.8)';
  ctx.fill();
  pen(ctx, DROP[3], 1.4);
  ctx.stroke();
  ell(ctx, front - dir * 16, y - 16 * (1 - u * 0.5), 6, 2.5, 0);
  ctx.fillStyle = DROP[0];
  ctx.fill();
  ctx.restore();
  crown(ctx, front, y, 18, u, fade, DROP, 7);
  wetBand(ctx, x, y, z.w, 1, fade, PERI);
}

export const NB_FX = {
  nbRain: { warn: rainWarn, hit: rainHit },
  nbStomp: { warn: stompWarn, hit: stompHit },
  nbBonk: { warn: bonkWarn, hit: bonkHit },
  nbSpin: { warn: spinWarn, hit: spinHit },
  nbBead: { warn: beadWarn, hit: beadHit },
  nbGrumble: { warn: grumbleWarn, hit: grumbleHit },
  nbBurst: { warn: burstWarn, hit: burstHit },
  nbTip: { warn: tipWarn, hit: tipHit },
};
// How long each landing plays (s): the same as world/nimbelle.js keeps each zone.
export { NB_HOLD };
// (they draw their own floor markers: render/bossfx.js leaves out the plain one under them)
export const NB_OWN_WARN = Object.keys(NB_FX);
