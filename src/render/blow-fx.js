// A duel blow's burst (world/blow.js; the combat remake from the pro footage, 2026-12-03).
// Smooth and flowing, never spiky (the player, 2026-12-03, of the old cone of spikes and stars:
// "this is what i dont like, the spiky stuff, it needs to be smooth and fluid and flowing"):
//   pop      the first frames: a soft round white pop where the blade met her, a halo of her colour;
//   swoosh   curved brush strokes of the striker's colour (Wren rose, Saffron sky), tapered at
//            both ends, sweeping round the hit the way the cut went, their tails catching up to
//            their heads as they go, like ribbons of water;
//   drops    a few round droplets flung on along the blow, arcing down and shrinking;
//   ripple   a soft round ring opening out and fading.
// A thrust ripples out in rings squeezed along its line; a launch's swooshes curl up, a spike's
// down. Heavier blows are bigger, add a swoosh and leave a few soft motes drifting after. No
// points, no stars, no rays anywhere in the duel's effects: round motes and curves only. Soft ink
// in the striker's own deep colour, never near-black. Kept small: the fighters are the show.

import { SHOUT } from '../data/shout.js';

export const BLOW_INK = [
  { hot: '#fff6fb', body: '#ff9cc0', deep: '#e0558d', ink: '#c86a94' },
  { hot: '#f3f9ff', body: '#8fc2f2', deep: '#3f86d6', ink: '#6895c8' },
];

const rnd = (seed, i) => {
  const v = Math.sin(seed * 997.1 + i * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const easeOut = (u) => 1 - (1 - u) ** 3;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// A swoosh: a curved brush stroke round (x, y) at radius `r`, from angle `a0` (its tail) to `a1`
// (its head), tapered to nothing at both ends and fullest near the head, `wid` across at its
// fullest; a thin white sheen along its inside. Smooth: many points, no corners.
function swoosh(ctx, x, y, r, a0, a1, wid, fill, sheen = 0.8) {
  const N = 18;
  const outer = [];
  const inner = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const a = a0 + (a1 - a0) * u;
    const w = (wid * Math.sin(Math.PI * u) ** 0.8 * (0.3 + 0.7 * u)) / 2;
    outer.push([x + Math.cos(a) * (r + w), y + Math.sin(a) * (r + w)]);
    inner.push([x + Math.cos(a) * (r - w), y + Math.sin(a) * (r - w)]);
  }
  ctx.beginPath();
  outer.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  for (let i = inner.length - 1; i >= 0; i--) ctx.lineTo(inner[i][0], inner[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (sheen > 0 && wid > 1.5) {
    const k = ctx.globalAlpha;
    ctx.globalAlpha = k * sheen;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(0.6, wid * 0.22);
    ctx.lineCap = 'round';
    ctx.beginPath();
    const b0 = a0 + (a1 - a0) * 0.35;
    const b1 = a0 + (a1 - a0) * 0.85;
    ctx.arc(x, y, r - wid * 0.12, Math.min(b0, b1), Math.max(b0, b1));
    ctx.stroke();
    ctx.globalAlpha = k;
  }
}

// A droplet: a round drop of colour with a white spot on it and a soft rim.
function drop(ctx, x, y, r, fill, rim) {
  if (r <= 0.2) return;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (rim) {
    ctx.strokeStyle = rim;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
}

// A mote: a soft round glow, white at its heart fading out through `col` (the duel's twinkles).
function mote(ctx, x, y, r, col) {
  if (r <= 0.2) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, hexA(col, 0.8));
  g.addColorStop(1, hexA(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBlow(ctx, f, x, y, p) {
  // (On the glow layer only its first frames: a glow under the whole burst hazed the fighter it hit
  // out of sight.)
  if (ctx.canvas.width < 600 && p >= 0.16) return;
  const col = BLOW_INK[f.side ?? 0] ?? BLOW_INK[0];
  const R = f.size ?? 14;
  const seed = f.seed ?? 0.5;
  const heavy = f.cls === 'heavy';
  // (The way the blow goes: along her facing, tilted by the cut; up for a launch, down for a spike.)
  let base = (f.dir > 0 ? 0 : Math.PI) + (f.tilt ?? 0) * (f.dir > 0 ? 1 : -1);
  if (f.shape === 'launch') base = -Math.PI / 2 + (f.dir > 0 ? 0.35 : -0.35);
  if (f.shape === 'spike') base = Math.PI / 2 + (f.dir > 0 ? -0.35 : 0.35);
  // (Which way round the swooshes sweep: with the cut, upward cuts one way, downward the other.)
  const spin = ((f.tilt ?? 0) < 0 ? -1 : 1) * (f.dir > 0 ? 1 : -1) * (f.shape === 'launch' ? -1 : 1);
  const grow = easeOut(clamp01(p / 0.22));
  const go = easeOut(p);
  const fade = 1 - clamp01((p - 0.55) / 0.45);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // The pop: a soft white round with a halo of her colour, swelling then melting into the ripple.
  if (p < 0.24) {
    const k = p / 0.24;
    // (Shrinking as it fades, so it melts away rather than leaving a grey disc.)
    const r = R * (0.22 + 0.2 * grow) * (1 - 0.45 * clamp01((k - 0.4) / 0.6));
    ctx.globalAlpha = 0.4 * (1 - k);
    ctx.fillStyle = col.body;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1 - k * k;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The ripple: one soft round ring opening out (squeezed along the line for a thrust).
  {
    const q = clamp01((p - 0.06) / 0.94);
    const r = R * (0.3 + 0.55 * easeOut(q));
    const squeeze = f.shape === 'thrust' ? 0.45 : 1;
    ctx.globalAlpha = 0.35 * (1 - q) * fade;
    ctx.strokeStyle = col.body;
    ctx.lineWidth = Math.max(0.4, R * 0.045 * (1 - q));
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * squeeze, f.shape === 'thrust' ? base : 0, 0, Math.PI * 2);
    ctx.stroke();
    if (f.shape === 'thrust' && q > 0.15) {
      const q2 = (q - 0.15) / 0.85;
      const r2 = R * (0.3 + 1.0 * easeOut(q2));
      ctx.globalAlpha = 0.45 * (1 - q2) * fade;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(base) * R * 0.5 * q2, y + Math.sin(base) * R * 0.5 * q2, r2, r2 * 0.4, base, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // The swooshes: brush strokes sweeping round the hit. Each starts as a short curl and runs on
  // round, its head leading and its tail catching up, thinning as it goes. (Centred a little past
  // the contact, along the blow, so she stays readable through them.)
  const n = f.shape === 'thrust' ? 2 : heavy ? 3 : f.cls === 'solid' ? 2 : f.cls === 'light' ? 2 : 1;
  const ox = x + Math.cos(base) * R * 0.25;
  const oy = y + Math.sin(base) * R * 0.25;
  for (let i = 0; i < n; i++) {
    const side = f.shape === 'thrust' ? (i ? 1 : -1) : spin;
    // (Each its own size and start, the outer ones later and wider.)
    const r = R * (0.62 + 0.3 * i + 0.1 * rnd(seed, i)) * (0.8 + 0.4 * go);
    const lag = 0.06 * i;
    const q = clamp01((p - lag) / (1 - lag));
    if (q <= 0) continue;
    const start = f.shape === 'thrust' ? base + side * (0.5 + 0.2 * i) : base - side * (1.3 - 0.3 * i) + (rnd(seed, i + 5) - 0.5) * 0.4;
    const head = start + side * (0.8 + 1.8 * easeOut(q));
    const tail = head - side * (0.7 + 1.4 * Math.sin(Math.PI * Math.min(1, q * 1.1)) ** 0.7) * (1 - 0.55 * q);
    const wid = R * (heavy ? 0.42 : 0.36) * (1 - 0.7 * q) * (1 - 0.12 * i);
    ctx.globalAlpha = (q < 0.1 ? q / 0.1 : 1) * fade * 0.9;
    swoosh(ctx, ox, oy, r, tail, head, wid, i % 2 ? col.hot : col.body, 0.85);
  }

  // The drops: flung on along the blow, arcing down a little and shrinking.
  const drops = heavy ? 4 : f.cls === 'solid' ? 3 : 2;
  if (p > 0.05) {
    const q = clamp01((p - 0.05) / 0.95);
    for (let i = 0; i < drops; i++) {
      const a = base + (rnd(seed, i + 30) - 0.5) * 1.1;
      const d = R * (0.5 + (0.8 + 0.5 * rnd(seed, i + 40)) * easeOut(q));
      const dx = x + Math.cos(a) * d;
      const dy = y + Math.sin(a) * d + R * 0.6 * q * q;
      const r = R * (0.07 + 0.04 * rnd(seed, i + 50)) * (1 - q) * (0.6 + 0.4 * grow);
      ctx.globalAlpha = fade;
      drop(ctx, dx, dy, r, i % 2 ? col.hot : col.body, hexA(col.deep, 0.35));
    }
  }

  // A heavy blow leaves three soft motes drifting up off it after it's gone.
  if (heavy && p > 0.3) {
    const q = clamp01((p - 0.3) / 0.7);
    for (let i = 0; i < 3; i++) {
      const a = base + (rnd(seed, i + 60) - 0.5) * 2.2;
      const d = R * (0.7 + 0.6 * easeOut(q)) * (0.7 + 0.5 * rnd(seed, i + 70));
      ctx.globalAlpha = 0.85 * Math.sin(Math.PI * q);
      mote(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d - 9 * q, 2.6 * (0.7 + 0.5 * rnd(seed, i + 80)), col.body);
    }
  }
  ctx.restore();
}

// A skill starting in a duel (world/duel.js): the stage drops into shadow behind both fighters for
// a few frames while a glow of her colour swells round the one using it, so the other sees it coming
// (every fighting game announces its big moves this way). Drawn behind the fighters.
export function drawSkillDim(ctx, f, x, y, p) {
  const col = BLOW_INK[f.side ?? 0] ?? BLOW_INK[0];
  const t = f.t;
  const dark = t < 0.04 ? t / 0.04 : 1 - clamp01((p - 0.55) / 0.45);
  ctx.save();
  ctx.globalAlpha = 0.2 * dark;
  ctx.fillStyle = '#251d3c';
  // (The whole view, whatever the camera's zoom.)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (ctx.canvas.width >= 600) ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
  ctx.save();
  // The glow round her: a soft disc of her colour, close round her body. (Toned down 2026-12-03:
  // the long rays and the big haze went; the shadow on the stage carries the announcement.)
  const cy = y - 24;
  const r = 20 + 8 * easeOut(clamp01(p / 0.3));
  const g = ctx.createRadialGradient(x, cy, 2, x, cy, r);
  g.addColorStop(0, hexA(col.hot, 0.9));
  g.addColorStop(0.5, hexA(col.body, 0.5));
  g.addColorStop(1, hexA(col.body, 0));
  ctx.globalAlpha = 0.45 * dark;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Her guard (world/guard.js): a see-through bubble of her colour round her, swelling up over its
// first frames, a brighter rim and a soft glint up on its shoulder. Struck, it flashes brighter all
// over for a moment and shivers. Drawn over her, light enough to see her through it.
export function drawGuard(ctx, w, cam) {
  const g = w.guard;
  if (!g) return;
  const col = BLOW_INK[w === w.duel?.a ? 0 : 1] ?? BLOW_INK[0];
  const b = w.body;
  const up = easeOut(clamp01((w.now - g.at) / (4 / 60)));
  const struck = g.hitAt != null ? 1 - clamp01((w.now - g.hitAt) / 0.18) : 0;
  const x = b.x - cam.x + (struck > 0 ? (Math.floor(w.now * 60) % 2 ? 1 : -1) * struck : 0);
  // (Crouched behind it, the low guard: it settles into a low dome round her, eased each way.)
  const turn = easeOut(clamp01((w.now - (g.switchedAt ?? -9)) / (5 / 60)));
  const low = g.low ? turn : 1 - turn;
  const y = b.y - 25 + 8 * low - cam.y;
  const r = 31 * (0.7 + 0.3 * up);
  ctx.save();
  // (Its halo on the glow layer kept faint: a bright halo made the bubble the loudest thing on screen.)
  if (ctx.canvas.width < 600) ctx.globalAlpha = 0.12 + 0.3 * struck;
  const fill = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  // (Worn by the blows it's stopped, world/guard.js wear: dimmer, and cracked, below.)
  const wear = clamp01(w.guardWear ?? 0);
  const dim = 1 - 0.45 * wear;
  fill.addColorStop(0, 'rgba(255,255,255,0.10)');
  fill.addColorStop(0.7, hexA(col.body, (0.1 + 0.2 * struck) * dim));
  fill.addColorStop(1, hexA(col.body, (0.3 + 0.3 * struck) * dim));
  ctx.fillStyle = fill;
  const rx = r * (0.92 + 0.1 * low);
  const ry = r * (1 - 0.3 * low);
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = hexA(struck > 0.3 ? '#ffffff' : col.deep, 0.6);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = hexA('#ffffff', 0.4 + 0.4 * struck);
  ctx.beginPath();
  ctx.ellipse(x, y, rx * 0.91, ry * 0.92, 0, Math.PI * 1.08, Math.PI * 1.42);
  ctx.stroke();
  // (The glint: a soft round shine on its upper shoulder.)
  mote(ctx, x - rx * 0.46, y - ry * 0.55, 3.6, '#ffffff');
  // The cracks: soft zigzags in from the rim, one more and each a little longer as it wears; always
  // the same ones, so they grow rather than jump about.
  const n = wear > 0.12 ? Math.min(5, Math.ceil(wear * 5)) : 0;
  for (let i = 0; i < n; i++) {
    const a0 = rnd(0.37, i) * Math.PI * 2;
    const len = (0.25 + 0.45 * clamp01(wear * 5 - i)) * r;
    const pts = [[x + Math.cos(a0) * rx, y + Math.sin(a0) * ry]];
    for (let k = 1; k <= 3; k++) {
      const d = 1 - (len / r) * (k / 3);
      const side = (k % 2 ? 1 : -1) * (0.12 + 0.1 * rnd(0.61, i * 3 + k));
      pts.push([x + Math.cos(a0 + side) * rx * d, y + Math.sin(a0 + side) * ry * d]);
    }
    for (const [lw, c] of [[2.4, hexA(col.deep, 0.45)], [1.1, hexA('#ffffff', 0.9)]]) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = c;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      pts.forEach(([px, py], k) => (k ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Her guard shattered (world/guard.js, Guard Breaker): the bubble pops in a white flash, and its
// pieces, soft curved slivers of her colour with a white rim, tumble out and fall away from the
// side the blow came from, a ring of light running out where it burst.
export function drawGuardBreak(ctx, f, x, y, p) {
  const col = BLOW_INK[f.side ?? 0] ?? BLOW_INK[0];
  const fade = 1 - clamp01((p - 0.45) / 0.55);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The pop: a white flash filling the bubble, gone in a few frames.
  if (p < 0.18) {
    ctx.globalAlpha = 0.7 * (1 - p / 0.18);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, 29 * (1 + p), 31 * (1 + p), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The ring running out where it burst.
  ctx.globalAlpha = fade * (1 - p);
  ctx.strokeStyle = col.hot;
  ctx.lineWidth = 1.8 * (1 - p);
  ctx.beginPath();
  ctx.ellipse(x, y, 31 + 14 * easeOut(p), 33 + 12 * easeOut(p), 0, 0, Math.PI * 2);
  ctx.stroke();
  // The pieces: thrown out round the bubble, mostly away from the blow, spinning, dropping.
  ctx.globalAlpha = fade;
  const n = 7;
  for (let i = 0; i < n; i++) {
    const r1 = rnd(f.seed ?? 0.5, i);
    const r2 = rnd(f.seed ?? 0.5, i + 20);
    const a0 = (i / n) * Math.PI * 2 + r1 * 0.5;
    const push = Math.cos(a0) * (f.dir ?? 1) > 0 ? 1.35 : 0.8;
    const out = (28 + (22 + 14 * r2) * push * easeOut(p));
    const px = x + Math.cos(a0) * out;
    const py = y + Math.sin(a0) * out * 0.95 + 40 * p * p;
    const spin = a0 + Math.PI / 2 + (r1 - 0.5) * 7 * p;
    const L = 7 + 3 * r2;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(spin);
    ctx.beginPath();
    ctx.moveTo(-L / 2, 0);
    ctx.quadraticCurveTo(0, -4.5, L / 2, 0);
    ctx.quadraticCurveTo(0, -1.2, -L / 2, 0);
    ctx.closePath();
    ctx.fillStyle = hexA(col.body, 0.75);
    ctx.fill();
    ctx.strokeStyle = hexA(col.deep, 0.8);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-L * 0.3, -1.6);
    ctx.quadraticCurveTo(0, -3.2, L * 0.3, -1.6);
    ctx.stroke();
    ctx.restore();
  }
  // A soft mote or two among them.
  for (let i = 0; i < 3; i++) {
    const a = rnd(f.seed ?? 0.5, i + 40) * Math.PI * 2;
    const d = 26 + 24 * easeOut(p);
    mote(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 3 * (1 - p), col.body);
  }
  ctx.restore();
}

// A blow meeting her guard (world/guard.js): where it struck the bubble, a white flash and a fan of
// two little swooshes curling back the way the blow came, and a ripple running out over the bubble.
export function drawGuardHit(ctx, f, x, y, p) {
  const col = BLOW_INK[f.side ?? 0] ?? BLOW_INK[0];
  const heavy = f.cls === 'heavy';
  const R = heavy ? 13 : 10;
  const grow = easeOut(clamp01(p / 0.2));
  const fade = 1 - clamp01((p - 0.4) / 0.6);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.lineCap = 'round';
  // The flash where it struck.
  if (p < 0.3) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, R * 0.45 * (1 - p), R * 0.8 * (1 - p), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Two little swooshes curling back off it toward the one who struck, and a drop or two.
  // (Curves, not rays: nothing spiky, the player 2026-12-03.)
  const base = f.dir > 0 ? 0 : Math.PI;
  const n = heavy ? 2 : 1;
  for (let i = 0; i < 2 * n; i++) {
    const side = i % 2 ? 1 : -1;
    const k = Math.floor(i / 2);
    const r = R * (0.6 + 0.35 * k) * (0.8 + 0.4 * grow);
    const head = base + side * (0.4 + 1.1 * easeOut(p));
    const tail = head - side * 0.9 * (1 - 0.5 * p);
    ctx.globalAlpha = fade * 0.9;
    swoosh(ctx, x, y, r, tail, head, R * 0.24 * (1 - 0.7 * p), col.body, 0.8);
  }
  ctx.globalAlpha = fade;
  for (let i = 0; i < n + 1; i++) {
    const a = base + (rnd(f.seed ?? 0.5, i) - 0.5) * 1.2;
    const d = R * (0.5 + 1.1 * easeOut(p));
    drop(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d + R * 0.5 * p * p, R * 0.09 * (1 - p), col.body, hexA(col.deep, 0.35));
  }
  ctx.globalAlpha = fade;
  // The ripple: an arc running back over the bubble from the struck point.
  ctx.strokeStyle = col.hot;
  ctx.lineWidth = 1.4 * (1 - p);
  ctx.beginPath();
  const spread = 0.4 + 1.3 * grow;
  ctx.arc(x - f.dir * 27, y, 30, base - spread, base + spread);
  ctx.stroke();
  ctx.restore();
}

// Slammed into the arena's edge (world/world.js, a duel's wall bounce): a ring flat against the
// wall where she struck it, opening out in the striker's colour, a white flash at its heart and
// soft drops thrown back into the arena the way she bounces. (The fighting games' wall splat, kept
// clean: no cracks in the wall.)
export function drawWallRing(ctx, f, x, y, p) {
  const col = BLOW_INK[f.side ?? 0] ?? BLOW_INK[0];
  const R = 20;
  const grow = easeOut(clamp01(p / 0.35));
  const fade = 1 - clamp01((p - 0.35) / 0.65);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.lineCap = 'round';
  if (p < 0.18) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, R * 0.22, R * 0.7 * (1 - p * 2), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The ring, seen edge-on against the wall: tall and narrow.
  for (const [w, c] of [[2.2 * (1 - p) + 0.6, hexA(col.deep, 0.6)], [1.1 * (1 - p) + 0.4, col.hot]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.ellipse(x, y, R * 0.3 * grow, R * grow, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Soft drops thrown back out into the arena.
  const base = f.dir > 0 ? 0 : Math.PI;
  for (let i = 0; i < 3; i++) {
    const a = base + (i / 2 - 0.5) * 1.5;
    const r0 = R * (0.3 + 0.5 * grow);
    const len = R * (0.5 + 0.35 * rnd(f.seed ?? 0.5, i)) * (1 - 0.5 * p);
    drop(ctx, x + Math.cos(a) * (r0 + len), y + Math.sin(a) * (r0 + len) + 6 * p * p, 2.2 * (1 - p), col.body, hexA(col.deep, 0.35));
  }
  ctx.restore();
}

// Earthsplitter's crater (world/split.js): where the blade comes down, a soft dent in the floor
// with a raised lip either side and smooth cracks running off along it, a flat ring of shockwave
// rolling out over the floor, and round clods hopping out and bouncing to rest. It stays while the
// sword is stuck in it and fades once it's yanked out (`out`, its time then). Soft lavender ink,
// never near-black; round and curved, nothing spiky.
const CRATER = { rx: 30, ry: 5.5, wave: 72, waveFor: 0.42, g: 620 };
export function drawCrater(ctx, f, x, y) {
  const u = f.t;
  const seed = f.seed ?? 0.5;
  const col = BLOW_INK[f.side ?? 0] ?? BLOW_INK[0];
  const dent = easeOut(clamp01(u / 0.06));
  const crack = easeOut(clamp01(u / 0.1));
  const fade = Math.min(f.out != null ? 1 - clamp01((u - f.out) / 0.45) : 1, 1 - clamp01((u - (f.dur - 0.3)) / 0.3));
  if (fade <= 0) return;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.lineCap = 'round';
  // The dent: a soft dark oval with a deeper middle.
  ctx.fillStyle = 'rgba(86,64,124,0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, CRATER.rx * dent, CRATER.ry * dent, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(86,64,124,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1.4, CRATER.rx * 0.55 * dent, CRATER.ry * 0.55 * dent, 0, 0, Math.PI * 2);
  ctx.fill();
  // Smooth cracks running off along the floor, three each way.
  ctx.strokeStyle = 'rgba(110,84,150,0.62)';
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const len = (22 + 10 * i + 8 * rnd(seed, i + (s > 0 ? 3 : 0))) * crack;
      const x0 = x + s * CRATER.rx * 0.6;
      const yy = y + 0.6 + i * 1.3;
      const bend = (rnd(seed, i + 9) - 0.5) * 3;
      ctx.lineWidth = 1.3 - 0.3 * i;
      ctx.beginPath();
      ctx.moveTo(x0, yy);
      ctx.quadraticCurveTo(x0 + s * len * 0.5, yy + bend, x0 + s * len, yy + 0.5 * bend + 0.6);
      ctx.stroke();
    }
  }
  // The raised lip either side: soft little mounds of turned-up earth.
  for (const s of [-1, 1]) {
    const lx = x + s * (CRATER.rx - 2) * dent;
    ctx.fillStyle = '#c4b4dc';
    ctx.beginPath();
    ctx.ellipse(lx, y + 0.5, 8 * dent, 4.6 * dent, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#efe8f7';
    ctx.beginPath();
    ctx.ellipse(lx, y + 0.5, 6.8 * dent, 3.6 * dent, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // The flash where it struck and the shockwave rolling out over the floor.
  if (u < 0.08) {
    ctx.globalAlpha = fade * (1 - u / 0.08);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = fade;
  }
  if (u < CRATER.waveFor) {
    const k = u / CRATER.waveFor;
    const R = 10 + (CRATER.wave - 10) * easeOut(k);
    ctx.globalAlpha = fade * (1 - k * k);
    for (const [w, c] of [[2.4 * (1 - k) + 0.6, hexA(col.deep, 0.5)], [1.2 * (1 - k) + 0.4, col.hot]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.ellipse(x, y + 1, R, R * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = fade;
  }
  // Round clods hopping out, bouncing once, then lying by the crater.
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1;
    const vx = s * (36 + 50 * rnd(seed, i + 20));
    const vy = -(110 + 90 * rnd(seed, i + 30));
    const r = 1.5 + 1 * rnd(seed, i + 40);
    const t1 = (-2 * vy) / CRATER.g;
    const v2 = vy * 0.32;
    const t2 = (-2 * v2) / CRATER.g;
    let cx;
    let cy;
    if (u < t1) {
      cx = x + vx * u;
      cy = y + vy * u + 0.5 * CRATER.g * u * u;
    } else {
      const u2 = Math.min(u - t1, t2);
      cx = x + vx * t1 + vx * 0.4 * u2;
      cy = y + v2 * u2 + 0.5 * CRATER.g * u2 * u2;
    }
    drop(ctx, cx, cy - r, r, '#d8c8ec', '#9c88c0');
  }
  ctx.restore();
}

// Battle Shout's yell (world/shout.js), drawn behind her: two bursts of thick cartoon yell lines
// shooting out round her head, and a wave of dust rolling out along the floor both ways to the edge
// of its reach (`r`), fast then slowing, leaving little clouds behind it; each monster turns on her
// as it gets there (data/shout.js waveAt, the same curve).
export function drawShoutRing(ctx, f, x, y, p) {
  const col = BLOW_INK[f.side ?? 0] ?? BLOW_INK[0];
  const seed = f.seed ?? 0.5;
  const sec = p * (f.dur ?? 0.87);
  const wave = SHOUT.wave;
  const r = f.r ?? 220;
  ctx.save();
  // The dust wave: a rolling cloud at the front, a trail of clouds dropping behind it.
  const blobs = [];
  for (const side of [-1, 1]) {
    for (let d = 28, j = 0; d < r; d += 34 + 26 * rnd(seed, 40 + j++ + side * 9)) {
      const born = wave * (1 - Math.cbrt(1 - d / r));
      const age = sec - born;
      if (age <= 0) continue;
      const k = clamp01(age / 0.34);
      const rr = (4.2 + 2 * rnd(seed, d + side)) * (1 - 0.3 * (d / r)) * easeOut(clamp01(age / 0.08)) * (1 - k * k);
      const bx = x + side * (d + 4 * easeOut(k));
      const by = y - 2 - rr * 0.6 - 3 * k;
      blobs.push([bx, by, rr], [bx - side * rr * 0.8, by + rr * 0.3, rr * 0.7], [bx + side * rr * 0.75, by + rr * 0.35, rr * 0.6]);
    }
    const u = clamp01(sec / wave);
    const D = r * easeOut(u);
    const fade = 1 - clamp01((sec - wave) / 0.3);
    if (D > 8 && fade > 0) {
      const big = (10 - 3 * u) * fade;
      const roll = (D / 9) * side;
      const fx = x + side * D;
      blobs.push([fx, y - big * 0.8, big]);
      for (let i = 0; i < 3; i++) {
        const a = roll + (i * Math.PI * 2) / 3;
        blobs.push([fx + Math.cos(a) * big * 0.75 - side * big * 0.4, y - big * 0.8 + Math.sin(a) * big * 0.45, big * 0.62]);
      }
    }
  }
  paintClouds(ctx, blobs);
  // The yell lines: three a side, fanned up and out round her head, shooting out solid and pulling
  // away as they thin.
  ctx.lineCap = 'round';
  const hy = y - 32;
  const k = clamp01(sec / 0.36);
  if (k > 0 && k < 1) {
    const go = easeOut(k);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = -0.6 + i * 0.5 + 0.05 * rnd(seed, i + side);
        const ca = Math.cos(a) * side;
        const sa = Math.sin(a);
        const r0 = 18 + 22 * go;
        const r1 = r0 + (16 - 3 * i) * (1 - 0.8 * k * k);
        const w = 4.2 * (1 - 0.5 * k);
        for (const [lw, c] of [[w + 1.8, col.deep], [w, col.body]]) {
          ctx.strokeStyle = c;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(x + ca * r0, hy + sa * r0 * 0.85);
          ctx.lineTo(x + ca * r1, hy + sa * r1 * 0.85);
          ctx.stroke();
        }
        // (a white glint along each)
        ctx.strokeStyle = col.hot;
        ctx.lineWidth = w * 0.35;
        ctx.beginPath();
        ctx.moveTo(x + ca * (r0 + 1.5), hy + sa * (r0 + 1.5) * 0.85 - w * 0.2);
        ctx.lineTo(x + ca * (r0 + (r1 - r0) * 0.5), hy + sa * (r0 + (r1 - r0) * 0.5) * 0.85 - w * 0.2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// Leap Slam's landing (world/leap.js): THUD. A ring of chunky dust clouds bursts out flat along the
// floor to where it pops them up (`r`), a soft flat dent of shadow under her, and a few clouds
// tossed up either side, all settling away.
export function drawThud(ctx, f, x, y, p) {
  const seed = f.seed ?? 0.5;
  const r = f.r ?? 80;
  const go = easeOut(clamp01(p / 0.45));
  const fade = clamp01((p - 0.35) / 0.65);
  ctx.save();
  // The dent.
  ctx.globalAlpha = 0.22 * (1 - fade);
  ctx.fillStyle = '#56407c';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 10 + 22 * go, 3 + 2 * go, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  const blobs = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + seed * 3;
    const d = (0.35 + 0.65 * go) * r * (0.86 + 0.14 * rnd(seed, i));
    const bx = x + Math.cos(a) * d;
    const by = y - 3 + Math.sin(a) * d * 0.16;
    const rr = (5.4 + 2.2 * rnd(seed, i + 9)) * (1 - 0.4 * go) * (1 - fade * fade) * easeOut(clamp01(p / 0.08));
    blobs.push([bx, by, rr], [bx - rr * 0.7, by + rr * 0.3, rr * 0.7]);
  }
  // (A few tossed up either side.)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const k = clamp01(p / 0.7);
      const bx = x + side * (14 + 30 * easeOut(k) + 10 * i);
      const by = y - 6 - (26 - 10 * i) * Math.sin(Math.PI * k);
      blobs.push([bx, by, (3.6 - i) * (1 - k)]);
    }
  }
  paintClouds(ctx, blobs);
  ctx.restore();
}

// The double jump's ring of air (world/feel.js airJump): a flat ring kicked out under her feet,
// opening and thinning as she rises off it, in her colour, with two little puffs at its ends.
export function drawAirRing(ctx, f, x, y, p) {
  const col = BLOW_INK[f.side ?? 0] ?? BLOW_INK[0];
  const g = easeOut(clamp01(p / 0.6));
  const fade = 1 - clamp01((p - 0.3) / 0.7);
  const R = 8 + 12 * g;
  ctx.save();
  ctx.globalAlpha = fade;
  for (const [w, c] of [[2 * (1 - p) + 0.5, hexA(col.deep, 0.55)], [1.1 * (1 - p) + 0.4, col.hot]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.ellipse(x, y + 4 * g, R, R * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // (Two soft puffs thrown off its ends.)
  ctx.fillStyle = hexA(col.hot, 0.85 * fade);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(x + s * (R + 3 * g), y + 4 * g, 2.5 * (1 - 0.6 * p), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
}

// Dust kicked off the floor (world/dash.js, world/duel.js kickDust): round cartoon puffs that roll
// out along the floor (`dir` one way, 0 both), swell, hang about a second and shrink away, as the
// fighting games' dust does. Pale with a soft lavender ink rim. A dash adds a few streaks along the
// floor behind her for its first moments.
// Little dust clouds ([x, y, r] rounds): a soft lilac rim, white, a soft shade on their lower halves.
function paintClouds(ctx, blobs) {
  const live = blobs.filter((b) => b[2] > 0.3);
  ctx.fillStyle = '#c4b4dc';
  for (const [bx, by, r] of live) {
    ctx.beginPath();
    ctx.arc(bx, by, r + 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f8f3fc';
  for (const [bx, by, r] of live) {
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(196,180,220,0.35)';
  for (const [bx, by, r] of live) {
    ctx.beginPath();
    ctx.arc(bx, by + r * 0.35, r * 0.75, 0, Math.PI);
    ctx.fill();
  }
}

export function drawPuff(ctx, f, x, y, p) {
  const size = f.size ?? 1;
  const seed = f.seed ?? 0.5;
  const n = f.n ?? 4;
  const go = easeOut(clamp01(p / 0.5));
  const grow = easeOut(clamp01(p / 0.3));
  const shrink = clamp01((p - 0.55) / 0.45);
  ctx.save();
  ctx.globalAlpha = 1 - shrink * shrink;
  const blobs = [];
  for (let i = 0; i < n; i++) {
    const side = f.dir || (i % 2 ? 1 : -1);
    const d = (8 + 22 * rnd(seed, i) + 5 * i) * size * go;
    const bx = x + side * (3 + d);
    const by = y - 3 - (2 + 7 * rnd(seed, i + 10)) * size * go;
    // (Smaller since 2026-12-03: at the close camera the clouds stood half her height.)
    const r = (2.8 + 2.4 * rnd(seed, i + 20)) * size * (0.45 + 0.75 * grow) * (1 - 0.75 * shrink);
    // (Each puff a little cloud of three rounds.)
    blobs.push([bx, by, r], [bx - r * 0.7, by + r * 0.25, r * 0.7], [bx + r * 0.7, by + r * 0.3, r * 0.65]);
  }
  paintClouds(ctx, blobs);
  if (f.streak && p < 0.3) {
    const q = p / 0.3;
    ctx.globalAlpha = 1 - q;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const sy = y - 2 - i * 6;
      const x0 = x + f.dir * (4 + 10 * i + 30 * easeOut(q));
      const x1 = x0 + f.dir * (34 - 7 * i) * (1 - 0.5 * q);
      ctx.strokeStyle = '#c4b4dc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0, sy);
      ctx.lineTo(x1, sy);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  ctx.restore();
}

// A big blow's wind-up (world/duel.js, render/moves.js WIND_HOLD): on the blade's tip a glint of her
// colour swells and turns while three motes are drawn in to it, flaring as the cut comes. `q` 0-1
// through the wind-up; (x, y) the tip.
export function drawGlintAt(ctx, x, y, q, side) {
  const col = BLOW_INK[side ?? 0] ?? BLOW_INK[0];
  const grow = easeOut(clamp01(q / 0.5));
  const flare = clamp01((q - 0.82) / 0.18);
  const k = (2 + 2.6 * grow) * (1 + 0.5 * flare);
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 1.2 * q;
    const d = 11 * (1 - easeOut(clamp01(q / 0.85)));
    if (d < 1) continue;
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = col.hot;
    ctx.strokeStyle = hexA(col.deep, 0.55);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // (A soft round glow, not a star: the player wants nothing spiky, 2026-12-03.)
  mote(ctx, x, y, k * 1.3, col.body);
  ctx.restore();
}

// The throw escape (world/duel.js throwTech): a clap between the two of them. A bright pinch of
// light where their hands met, two soft crescents springing apart from it the ways they bounce,
// and a few soft motes. Neutral cream and gold: nobody won it.
export function drawThrowTech(ctx, f, x, y, p) {
  const fade = 1 - clamp01((p - 0.4) / 0.6);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The pinch: a tall four-point flash, in and gone in a few frames.
  if (p < 0.3) {
    const k = p / 0.3;
    ctx.globalAlpha = 1 - k;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, 5 * (1 - k * 0.5), 14 * (1 - k * 0.6), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // The crescents: one each way, bowed outward, sliding apart and thinning.
  const go = easeOut(clamp01(p / 0.7));
  for (const s of [-1, 1]) {
    const cx = x + s * (5 + 20 * go);
    const h = 14 * (1 - 0.35 * go);
    const bow = s * 6 * (1 - 0.4 * go);
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#fff6d8';
    ctx.strokeStyle = 'rgba(176,128,64,0.5)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx, y - h);
    ctx.quadraticCurveTo(cx + bow * 1.6, y, cx, y + h);
    ctx.quadraticCurveTo(cx + bow * 0.6, y, cx, y - h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // A soft ring popping out round the clap.
  ctx.globalAlpha = fade * (1 - p);
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 1.5 * (1 - p);
  ctx.beginPath();
  ctx.ellipse(x, y, 8 + 16 * easeOut(p), 6 + 10 * easeOut(p), 0, 0, Math.PI * 2);
  ctx.stroke();
  // Twinkles thrown up and out.
  ctx.globalAlpha = fade;
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i - 1) * 0.7 + (rnd(f.seed ?? 0.5, i) - 0.5) * 0.4;
    const d = 12 + 18 * easeOut(p) * (0.7 + 0.5 * rnd(f.seed ?? 0.5, i + 9));
    mote(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d + 14 * p * p, 3 * (1 - p), '#ffd98a');
  }
  ctx.restore();
}

// The perfect guard (world/guard.js perfectGuard): the whole bubble rings like a struck bell. A white
// flash filling it, its rim gone bright gold, a ripple running out from it, a soft glow where the blow
// met it and four soft motes thrown off round it. Brighter and rounder than a plain guarded hit's
// flash, so a perfect guard reads at a glance.
export function drawPerfectGuard(ctx, f, x, y, p) {
  const col = BLOW_INK[f.side ?? 0] ?? BLOW_INK[0];
  const fade = 1 - clamp01((p - 0.35) / 0.65);
  ctx.save();
  ctx.lineCap = 'round';
  // The flash filling the bubble.
  if (p < 0.22) {
    ctx.globalAlpha = 0.6 * (1 - p / 0.22);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, f.low ? 34 : 31, f.low ? 23 : 33, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The rim, bright gold, then cooling to her colour.
  ctx.globalAlpha = fade;
  ctx.strokeStyle = p < 0.3 ? '#ffe08a' : col.hot;
  ctx.lineWidth = 2.2 * (1 - 0.6 * p);
  ctx.beginPath();
  ctx.ellipse(x, y, f.low ? 34 : 31, f.low ? 23 : 33, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Two ripples running out.
  for (const [lag, w] of [[0, 1.6]]) {
    const q = clamp01((p - lag) / (1 - lag));
    if (q <= 0) continue;
    ctx.globalAlpha = fade * (1 - q);
    ctx.strokeStyle = '#fff6d0';
    ctx.lineWidth = w * (1 - q);
    ctx.beginPath();
    ctx.ellipse(x, y, (f.low ? 34 : 31) + 14 * easeOut(q), (f.low ? 23 : 33) + 12 * easeOut(q), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // A soft glow where the blow met it.
  const sx = x + (f.dir ?? 1) * 29;
  if (p < 0.5) mote(ctx, sx, y - 2, 8 * (1 - p * 1.6), '#ffe08a');
  // Four soft motes thrown off round it.
  ctx.globalAlpha = fade;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4 + (rnd(f.seed ?? 0.5, i) - 0.5) * 0.3;
    const d = 30 + 14 * easeOut(p);
    mote(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 1.05, 3.2 * (1 - p), '#ffd98a');
  }
  ctx.restore();
}


// Petal Flip's catch (world/duel.js counterCatch): the blow she caught bursts into blossom. A soft
// pink bloom where it met her hand, a thin ring opening out, and five round petals spinning out
// from it on gentle curves, turning as they go and fading; then she's already cutting.
const PETAL_INK = { fill: '#ffc3d8', heart: '#fff1f6', line: '#d77fa2', glow: '#ffd6e6' };
function petal(ctx, x, y, size, ang, alpha) {
  if (size <= 0.3 || alpha <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.globalAlpha = alpha;
  // (A rounded teardrop with a soft notch at its tip, as a blossom petal is.)
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.bezierCurveTo(size * 0.95, size * 0.55, size * 0.8, -size * 0.7, size * 0.18, -size * 0.85);
  ctx.quadraticCurveTo(0, -size * 0.62, -size * 0.18, -size * 0.85);
  ctx.bezierCurveTo(-size * 0.8, -size * 0.7, -size * 0.95, size * 0.55, 0, size);
  ctx.closePath();
  const g = ctx.createRadialGradient(0, size * 0.4, 0, 0, 0, size * 1.1);
  g.addColorStop(0, PETAL_INK.heart);
  g.addColorStop(1, PETAL_INK.fill);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = PETAL_INK.line;
  ctx.stroke();
  ctx.restore();
}
export function drawPetalCatch(ctx, f, x, y, p) {
  const dir = f.dir ?? 1;
  ctx.save();
  // The bloom.
  if (p < 0.35) mote(ctx, x, y, 16 * (1 - p / 0.35) + 6, PETAL_INK.glow);
  // The ring opening out.
  const rq = easeOut(clamp01(p / 0.6));
  ctx.globalAlpha = 0.8 * (1 - rq);
  ctx.strokeStyle = PETAL_INK.fill;
  ctx.lineWidth = 2.2 * (1 - rq) + 0.4;
  ctx.beginPath();
  ctx.ellipse(x, y, 8 + 26 * rq, 7 + 22 * rq, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Five petals spinning out on a curl, mostly back toward her blow's side and up.
  for (let i = 0; i < 5; i++) {
    const base = -Math.PI / 2 + (i - 2) * 0.62 + (rnd(f.seed ?? 0.5, i) - 0.5) * 0.35;
    const u = easeOut(clamp01(p / 0.9));
    const curl = 0.9 * u * (i % 2 ? 1 : -1);
    const a = base + curl;
    const d = 6 + 30 * u;
    const px = x + Math.cos(a) * d * dir * 1.1;
    const py = y + Math.sin(a) * d + 10 * p * p;
    const fade = 1 - clamp01((p - 0.45) / 0.55);
    petal(ctx, px, py, 4.6 * (1 - 0.3 * p), a * dir + 4 * p * (i % 2 ? 1 : -1), fade);
  }
  ctx.restore();
}
