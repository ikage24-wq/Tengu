// Meteor Bonk's effects (world/meteor.js, 2026-12-04; redrawn the same day after the player: "looks
// extremely stiff and badly drawn, look at megumin explosion magic"). The craft of that explosion,
// in the Mage's own round, warm look:
//   - one magic circle of light over the spot drawing itself in, growing a ring of light per step
//     the key is held (see below);
//   - the meteor a glowing comet of magic fire with spiralling ribbons, heat rings and streams of
//     motes (see below), leaving smoke hanging in the air;
//   - the blast: a white-hot core flashing out, a pillar of light, shock rings racing out along the
//     floor, and a fireball that rises into a mushroom whose billows boil and roll outward while it
//     cools from white to gold, orange, red and plum into soft smoke; debris arcing out, a dust
//     skirt rolling along the floor, embers drifting up.
// The flash stays local (the player's rule: no screen wash in fights). Every flame and cloud is a
// round lobe, nothing spiky; ink is warm plum, never near-black; everything moves on its own clock
// (the effect's own `t`), overlapping, eased, never a still shape sliding about.
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - (1 - clamp01(t)) ** 3;
const easeOutBack = (t) => {
  const c = 1.9;
  const u = clamp01(t) - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (seed, i) => {
  const v = Math.sin((seed * 977 + i * 131.7) * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgba = (c, a) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${clamp01(a)})`;

// Fire by temperature, 0 (cold smoke) to 1 (white hot).
const HEAT = [[0, '#e2d8ec'], [0.16, '#c2a9c6'], [0.3, '#cf6a84'], [0.44, '#ec5a50'], [0.6, '#ff8c3a'], [0.78, '#ffd156'], [1, '#fff8e2']].map(([t, h]) => [t, hex(h)]);
function heat(t) {
  const v = clamp01(t);
  for (let i = 1; i < HEAT.length; i++) {
    if (v <= HEAT[i][0]) {
      const [a, ca] = HEAT[i - 1];
      const [b, cb] = HEAT[i];
      const k = (v - a) / (b - a);
      return [lerp(ca[0], cb[0], k), lerp(ca[1], cb[1], k), lerp(ca[2], cb[2], k)];
    }
  }
  return HEAT[HEAT.length - 1][1];
}
const GOLD = hex('#ffd156');
const CREAM = hex('#fff8e2');
const ORANGE = hex('#ff8c3a');
const RED = hex('#e8524c');
const PLUM = hex('#8c3d5c');

// All the puffs ([x, y, r]) as one shape, grown by `grow` and shifted by (ox, oy) times each radius.
function puffPath(ctx, blobs, grow = 0, k = 1, ox = 0, oy = 0) {
  ctx.beginPath();
  for (const [x, y, r] of blobs) {
    const rr = r * k + grow;
    if (rr <= 0.2) continue;
    const cx = x + ox * r;
    const cy = y + oy * r;
    ctx.moveTo(cx + rr, cy);
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
  }
}
// A billowing cloud at a temperature: a cooler rim, its body, and a hotter lit top on each puff
// (lit from above: the heart of a fire cloud glows, its underside shadows).
// (Fire is lit by its own heat, so its tops run hotter; cooled to smoke it's lit by the sky, so its
// tops run paler and its rim a touch deeper: a hotter top on smoke read as a dark spot in every puff.)
const mix = (c, d, k) => [lerp(c[0], d[0], k), lerp(c[1], d[1], k), lerp(c[2], d[2], k)];
const SMOKE_RIM = hex('#9d86a8');
function billows(ctx, blobs, temp, a = 1) {
  if (a <= 0 || !blobs.length) return;
  const smoky = 1 - clamp01((temp - 0.36) / 0.2);
  const body = heat(temp);
  ctx.fillStyle = rgba(mix(heat(temp - 0.2), mix(body, SMOKE_RIM, 0.55), smoky), a);
  puffPath(ctx, blobs, 1.6);
  ctx.fill();
  ctx.fillStyle = rgba(body, a);
  puffPath(ctx, blobs);
  ctx.fill();
  ctx.fillStyle = rgba(mix(heat(temp + 0.16), mix(body, CREAM, 0.45), smoky), a);
  puffPath(ctx, blobs, 0, 0.62, -0.12, -0.26);
  ctx.fill();
}
// Soft round glow.
const smooth = (t) => t * t * (3 - 2 * t);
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

export function drawMeteorFx(ctx, f, x, y, p) {
  ctx.save();
  if (f.kind === 'mgring') drawCircles(ctx, f, x, y);
  else if (f.kind === 'mgrock') drawRock(ctx, f, x, y);
  else if (f.kind === 'mgboom') {
    // (Toned down, the player: "the effects look pretty distracting", 2026-12-05: drawn at about two
    // thirds its old size round where it lands, so it no longer fills the screen; it hits as far.)
    ctx.translate(x, y);
    ctx.scale(BOOM_DRAW, BOOM_DRAW);
    ctx.globalAlpha *= 0.9;
    drawBoom(ctx, f, 0, 0);
  }
  else if (f.kind === 'mgcrater') drawScorch(ctx, f, x, y, p);
  ctx.restore();
  return true;
}

// ---------- The circle ----------
// One magic circle of light over the spot (the player: "do the same with the summon circle just keep
// 1", after the meteor was redone as glowing fire), seen nearly edge on. Every part moves:
//   - it's a starfall sigil (see below), drawing itself in: each ring sweeping round from a bright
//     spark, the script lighting one by one behind it, moons, planets, petals popping in;
//   - a soft glowing disc under it, shafts of light rising off it, pulses rippling out from its heart,
//     motes orbiting its rim and spiralling in to gather, sparkles drifting up;
//   - held on, it grows: every step a new ring of light sweeps round it with a burst (f.lv);
//   - the meteor bursts out of it: a flash and a ring flung wide, then it spins down and shrinks away
//     in sparkles; knocked out of the summon, it breaks up into motes and fades.
// Round marks only, nothing spiky; soft light, no dark ink.
const RING_R = 46;
const BOOM_DRAW = 0.62;
const TILT = 0.42; // how open the circle is seen (flatter hid its design)
const LIGHT_GOLD = hex('#ffeaa0');
// Glyphs round a circle's band: round marks only (a ring, a crescent, a pair of dots, a dot).
function glyph(ctx, kind, s) {
  ctx.beginPath();
  if (kind === 0) {
    ctx.arc(0, 0, 2.2 * s, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 1) {
    ctx.arc(0, 0, 2.4 * s, Math.PI * 0.2, Math.PI * 1.3);
    ctx.stroke();
  } else if (kind === 2) {
    ctx.arc(-1.6 * s, 0, 1 * s, 0, Math.PI * 2);
    ctx.moveTo(2.6 * s, 0);
    ctx.arc(1.6 * s, 0, 1 * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.arc(0, 0, 1.3 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}
// A ring of light drawing itself in: `draw` 0-1 of the way round from `from`, a soft wide glow under
// a bright line, a spark at its drawing end while it's still going.
function lightRing(ctx, r, draw, from, col, w, a) {
  if (draw <= 0 || a <= 0) return;
  const end = from + Math.PI * 2 * Math.min(1, draw);
  ctx.lineCap = 'round';
  // (Warm edges round a light middle, so it reads on a pale sky as well as a dark one.)
  for (const [lw, c, al] of [[w * 4.5, ROSE, 0.16], [w * 2.4, col, 0.85], [w, LIGHT_GOLD, 1]]) {
    ctx.strokeStyle = rgba(c, al * a);
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 0, r, from, end);
    ctx.stroke();
  }
  if (draw < 1) glow(ctx, Math.cos(end) * r, Math.sin(end) * r, w * 6, CREAM, a);
}
// The sigil's pieces (drawn in the circle's own flat plane, which the caller tilts).
// A crescent moon at (x, y), radius r, its open side toward `ang`.
function crescent(ctx, x, y, r, ang, a) {
  if (r <= 0.3) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  for (const [k, c] of [[1.25, ORANGE], [1, LIGHT_GOLD]]) {
    ctx.fillStyle = rgba(c, a);
    ctx.beginPath();
    ctx.arc(0, 0, r * k, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(r * 0.45 * k, 0, r * 0.85 * k, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.fill();
  }
  ctx.restore();
}
// Her star-script: little words of round strokes (loop, hook, dot, wave, tick), the same for a seed.
const SCRIPT = new Map();
function starScript(seed) {
  const key = Math.round(seed * 1000);
  if (SCRIPT.has(key)) return SCRIPT.get(key);
  const out = [];
  let i = 0;
  while (out.length < 30) {
    const n = 2 + Math.floor(rnd(seed, i++) * 3);
    for (let k = 0; k < n; k++) out.push({ kind: Math.floor(rnd(seed, i++) * 5), flip: rnd(seed, i++) > 0.5, up: (rnd(seed, i++) - 0.5) * 1.6 });
    out.push({ gap: true });
  }
  SCRIPT.set(key, out);
  return out;
}
function scriptGlyph(ctx, gl, s, a) {
  const stroke = (lw, c) => {
    ctx.strokeStyle = rgba(c, a);
    ctx.fillStyle = rgba(c, a);
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const f = gl.flip ? -1 : 1;
    const y0 = gl.up * s;
    if (gl.kind === 0) {
      ctx.arc(0, y0, 1.8 * s, 0, Math.PI * 2);
      ctx.stroke();
    } else if (gl.kind === 1) {
      ctx.arc(0, y0, 2 * s, Math.PI * (0.1 + (f < 0 ? 1 : 0)), Math.PI * (1.25 + (f < 0 ? 1 : 0)));
      ctx.stroke();
    } else if (gl.kind === 2) {
      ctx.arc(0, y0, 1.1 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (gl.kind === 3) {
      ctx.moveTo(-2.4 * s, y0);
      ctx.quadraticCurveTo(-1.2 * s, y0 - 2 * s * f, 0, y0);
      ctx.quadraticCurveTo(1.2 * s, y0 + 2 * s * f, 2.4 * s, y0);
      ctx.stroke();
    } else {
      ctx.moveTo(0, y0 - 2 * s);
      ctx.lineTo(0, y0 + 1.2 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, y0 + 2.6 * s, 0.8 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  stroke(2.8, ORANGE);
  stroke(1.1, LIGHT_GOLD);
}
// A little planet on the orbit at angle `ang`; ringed or plain.
function planet(ctx, OR, ang, r, ringed, a) {
  if (r <= 0.3) return;
  const x = Math.cos(ang) * OR;
  const y = Math.sin(ang) * OR;
  glow(ctx, x, y, r * 3, GOLD, 0.5 * a);
  ctx.fillStyle = rgba(ORANGE, a);
  ctx.beginPath();
  ctx.arc(x, y, r * 1.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba(LIGHT_GOLD, a);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (ringed) {
    ctx.strokeStyle = rgba(ORANGE, a);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 2.1, r * 0.7, ang * 0.3 + 0.5, 0, Math.PI * 2);
    ctx.stroke();
  }
}
// The comet on the orbit: a bright head, its tail streaming back along the track, fading.
function comet(ctx, OR, ang, r, a) {
  if (r <= 0.3) return;
  ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const t0 = ang - i * 0.07;
    const t1 = ang - (i + 1) * 0.07;
    ctx.strokeStyle = rgba(i < 3 ? LIGHT_GOLD : ORANGE, a * (1 - i / 10));
    ctx.lineWidth = r * 2 * (1 - i / 11);
    ctx.beginPath();
    ctx.arc(0, 0, OR, t1, t0);
    ctx.stroke();
  }
  glow(ctx, Math.cos(ang) * OR, Math.sin(ang) * OR, r * 4, CREAM, a);
}
// A rounded flame petal pointing out along +x from the origin, `len` long.
function petal(ctx, len, a) {
  if (len <= 0.3) return;
  for (const [k, c] of [[1.25, ORANGE], [1, LIGHT_GOLD]]) {
    const w = len * 0.34 * k;
    const L = len * k;
    ctx.fillStyle = rgba(c, a);
    ctx.beginPath();
    ctx.moveTo(0, -w);
    ctx.quadraticCurveTo(L * 0.6, -w * 1.1, L, 0);
    ctx.quadraticCurveTo(L * 0.6, w * 1.1, 0, w);
    ctx.arc(0, 0, w, Math.PI / 2, Math.PI * 1.5);
    ctx.fill();
  }
}
// A soft four-point star: its sides curving deep in, every tip rounded off by a round-joined
// outline in its own colour (nothing spiky).
function softStar(ctx, r, tip, col, a, grow) {
  if (r <= 0.5) return;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const t = (i / 4) * Math.PI * 2;
    const t2 = t + Math.PI / 2;
    const m = t + Math.PI / 4;
    if (i === 0) ctx.moveTo(Math.cos(t) * r, Math.sin(t) * r);
    ctx.bezierCurveTo(Math.cos(m) * r * 0.06, Math.sin(m) * r * 0.06, Math.cos(m) * r * 0.06, Math.sin(m) * r * 0.06, Math.cos(t2) * r, Math.sin(t2) * r);
  }
  ctx.closePath();
  ctx.fillStyle = rgba(col, a);
  ctx.strokeStyle = rgba(col, a);
  ctx.lineJoin = 'round';
  ctx.lineWidth = tip + grow * 2;
  ctx.fill();
  ctx.stroke();
}
function drawCircles(ctx, f, x, y) {
  const u = f.t;
  const seed = f.seed ?? 0.5;
  const cx = x;
  const cy = y + (f.dy ?? -150);
  const lv = f.lv ?? [];
  // (How far each ring held on has grown in: it swells with an overshoot.)
  const grown = lv.reduce((n, at) => n + easeOutBack((u - at) / 0.3), 0);
  const since = u - f.drop;
  const flare = since > 0 ? Math.exp(-since * 7) : 0;
  const shut = clamp01((since - 0.12) / 0.4);
  const fizz = f.fizzle != null ? clamp01((u - f.fizzle) / 0.3) : 0;
  const gone = f.fizzle != null ? fizz : shut;
  const open = easeOutBack(u / 0.3);
  const scale = open * (1 + 0.12 * grown) * (1 - 0.6 * easeOut(gone)) + 0.12 * flare;
  const R = RING_R * scale;
  const a = (1 - gone) * Math.min(1, u / 0.08);
  if (R <= 0.5 || a <= 0) return;
  const spin = u * 1.3 + (since > 0 ? since * since * 10 : 0);
  // Shafts of light rising off it, swaying slowly, their tops fading.
  for (let i = 0; i < 5; i++) {
    const sx = cx + (i - 2) * R * 0.36 + Math.sin(u * 2 + i * 1.7) * R * 0.06;
    const h = R * (1.1 + 0.5 * Math.sin(u * 3 + i * 2.1) + 0.3 * grown) * Math.min(1, u / 0.25);
    const w = R * (0.1 + 0.05 * Math.sin(u * 2.6 + i));
    const g = ctx.createLinearGradient(0, cy, 0, cy - h);
    g.addColorStop(0, rgba(GOLD, 0.34 * a * (1 - Math.abs(i - 2) * 0.2)));
    g.addColorStop(1, rgba(GOLD, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(sx, cy - h / 2, w, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Motes spiralling in to its heart from far round it while it gathers (and as long as it's held).
  if (since < 0.05) {
    for (let i = 0; i < 18; i++) {
      const ph = (u * 1.2 + rnd(seed, i)) % 1;
      const ang = rnd(seed, i + 40) * Math.PI * 2 + ph * 4 * (i % 2 ? 1 : -1);
      const d = R * 2.2 * (1 - ph) ** 2 + 2;
      const mx = cx + Math.cos(ang) * d;
      const my = cy + Math.sin(ang) * d * TILT - (1 - ph) * R * 0.5;
      const ma = a * Math.min(1, ph * 4) * (1 - ph * 0.3);
      glow(ctx, mx, my, 5, GOLD, 0.4 * ma);
      ctx.fillStyle = rgba(i % 3 ? GOLD : CREAM, ma);
      ctx.beginPath();
      ctx.arc(mx, my, 1.4 + 1.2 * ph, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, TILT);
  // The glowing disc under it.
  glow(ctx, 0, 0, R * 1.5, GOLD, 0.45 * a + 0.4 * flare);
  glow(ctx, 0, 0, R * 0.7, CREAM, 0.5 * a + 0.5 * flare);
  // Pulses rippling out from its heart.
  for (let j = Math.floor(u / 0.34); j >= 0 && u - j * 0.34 < 0.6; j--) {
    const q = (u - j * 0.34) / 0.6;
    ctx.strokeStyle = rgba(ORANGE, 0.5 * (1 - q) * a);
    ctx.lineWidth = 2.4 * (1 - q) + 0.4;
    ctx.beginPath();
    ctx.arc(0, 0, R * (0.2 + 1.1 * easeOut(q)), 0, Math.PI * 2);
    ctx.stroke();
  }
  // The starfall sigil (the player: the first design "looks generic and bad"; made for this skill,
  // the falling star, not a stock magic circle), each part drawing itself in on its own beat:
  const draw = (start, len) => easeOut((u - start) / len);
  // The outer rim: two rings turning opposite ways, crescent moons riding it.
  lightRing(ctx, R, draw(0, 0.26), -Math.PI / 2 + spin * 0.3, ORANGE, 2.4, a);
  lightRing(ctx, R * 0.9, draw(0.05, 0.26), Math.PI / 2 - spin * 0.3, GOLD, 1.1, a);
  const moons = draw(0.12, 0.3);
  for (let i = 0; i < 4; i++) {
    const on = clamp01(moons * 4 - i);
    if (on <= 0) continue;
    const ang = (i / 4) * Math.PI * 2 + spin * 0.3 + Math.PI / 4;
    crescent(ctx, Math.cos(ang) * R * 0.95, Math.sin(ang) * R * 0.95, R * 0.1 * easeOutBack(on), ang + Math.PI, a);
  }
  // Her star-script round the band between: loops, hooks, dots and waves in little words, lighting
  // one by one behind the sweep (round strokes only).
  const words = starScript(seed);
  const lit = draw(0.08, 0.34);
  const total = words.length;
  words.forEach((gl, g) => {
    const on = clamp01(lit * total - g);
    if (on <= 0 || gl.gap) return;
    const ang = (g / total) * Math.PI * 2 - spin * 0.3;
    if (Math.abs(Math.sin((ang - spin * 0.3 - Math.PI / 4) * 2)) < 0.18) return;
    ctx.save();
    ctx.translate(Math.cos(ang) * R * 0.8, Math.sin(ang) * R * 0.8);
    ctx.rotate(ang + Math.PI / 2);
    scriptGlyph(ctx, gl, (R / RING_R) * (0.5 + 0.5 * easeOutBack(on)), a);
    ctx.restore();
  });
  // The orbit: a track of dots, little planets circling it at their own pace, one a comet.
  const orbit = draw(0.14, 0.28);
  const OR = R * 0.62;
  ctx.fillStyle = rgba(ORANGE, 0.85 * a);
  for (let d = 0; d < 36 * orbit; d++) {
    const ang = (d / 36) * Math.PI * 2 + spin * 0.15;
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * OR, Math.sin(ang) * OR, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  if (orbit > 0.3) {
    const pop = easeOutBack((orbit - 0.3) / 0.7);
    planet(ctx, OR, u * 1.6 + 0.4, R * 0.075 * pop, true, a);
    planet(ctx, OR, u * 1.1 + 2.6, R * 0.055 * pop, false, a);
    comet(ctx, OR, u * 2.4 + 4.4, R * 0.06 * pop, a);
  }
  // The heart: a sun of rounded flame petals unfurling one by one, turning, a soft four-point star
  // turning the other way over it, and a warm round core.
  const petals = draw(0.18, 0.3);
  for (let i = 0; i < 10; i++) {
    const on = clamp01(petals * 10 - i);
    if (on <= 0) continue;
    const ang = (i / 10) * Math.PI * 2 - spin * 0.6;
    const len = R * 0.2 * easeOutBack(on) * (1 + 0.08 * Math.sin(u * 4 + i));
    ctx.save();
    ctx.rotate(ang);
    ctx.translate(R * 0.24, 0);
    petal(ctx, len, a);
    ctx.restore();
  }
  const star = easeOutBack(clamp01((u - 0.24) / 0.3));
  if (star > 0) {
    ctx.save();
    ctx.rotate(spin * 0.9);
    softStar(ctx, R * 0.6 * star, R * 0.035 * star, ORANGE, a, 1.2);
    softStar(ctx, R * 0.56 * star, R * 0.02 * star, CREAM, a, 0);
    ctx.restore();
    glow(ctx, 0, 0, R * 0.14, CREAM, a);
  }
  // Held on: a ring of light per step round it, sweeping in with a burst, its own dots turning.
  lv.forEach((at, i) => {
    const q = (u - at) / 0.3;
    const rr = R * (1.12 + 0.12 * i);
    lightRing(ctx, rr, easeOut(q), (i % 2 ? 1 : -1) * spin * 0.5 + i, i % 2 ? GOLD : ORANGE, 1.6, a);
    const burst = clamp01((u - at) / 0.35);
    if (burst < 1) {
      ctx.strokeStyle = rgba(CREAM, 0.8 * (1 - burst));
      ctx.lineWidth = 3 * (1 - burst);
      ctx.beginPath();
      ctx.arc(0, 0, rr * (1 + 0.5 * easeOut(burst)), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = rgba(ORANGE, a * clamp01(q));
    for (let d = 0; d < 8 + 2 * i; d++) {
      const ang = (d / (8 + 2 * i)) * Math.PI * 2 + (i % 2 ? -1 : 1) * spin * 0.7;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * rr, Math.sin(ang) * rr, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  // The meteor bursting out of it: a ring flung wide.
  if (since > 0 && since < 0.4) {
    const q = since / 0.4;
    ctx.strokeStyle = rgba(CREAM, 0.9 * (1 - q));
    ctx.lineWidth = 4 * (1 - q) + 0.5;
    ctx.beginPath();
    ctx.arc(0, 0, R * (1 + 1.2 * easeOut(q)), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // Motes orbiting its rim, and sparkles drifting up off it (scattering as it goes).
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + u * (1.6 + 0.4 * (i % 3));
    const rr = R * (1.02 + 0.08 * Math.sin(u * 3 + i)) * (1 + gone * 1.5);
    const mx = cx + Math.cos(ang) * rr;
    const my = cy + Math.sin(ang) * rr * TILT - gone * 20 * rnd(seed, i + 60);
    const front = Math.sin(ang) > 0;
    ctx.fillStyle = rgba(i % 2 ? ORANGE : GOLD, (front ? 1 : 0.5) * (1 - gone * gone) * Math.min(1, u / 0.3));
    ctx.beginPath();
    ctx.arc(mx, my, front ? 1.8 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 10; i++) {
    const ph = (u * 0.9 + rnd(seed, i + 70)) % 1;
    const ang = rnd(seed, i + 80) * Math.PI * 2;
    const mx = cx + Math.cos(ang) * R * 0.9 + Math.sin(ph * 6 + i) * 3;
    const my = cy + Math.sin(ang) * R * 0.3 - ph * R * 1.2;
    const ma = Math.sin(Math.PI * ph) * a;
    glow(ctx, mx, my, 4, GOLD, 0.5 * ma);
    ctx.fillStyle = rgba(CREAM, ma);
    ctx.beginPath();
    ctx.arc(mx, my, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- The meteor ----------
// Fourth drawing (2026-12-04). The player, on the last few: "it looks so badly drawn, u can heavily
// heavily polish it and add many frames", "needs more polish for looks and to be fluid", then "the
// fireball meteor looks worse now, needs to have a lot of effects fluid smoothy animated". Flat
// cel layers of flame (bands, tongues, forks) kept reading as a sausage, bubbles or a flame emoji.
// So it's glowing magic fire now, soft light all through, everything flowing on its own clock:
//   - a white-hot fireball, a soft glowing cap of flame round its back;
//   - a long comet tail of light, hot at the head and cooling to rose as it fades, its edges
//     rippling with waves running back along it;
//   - two ribbons of light spiralling round the tail, passing behind it and in front;
//   - heat rings shed off its front one after another, sliding back along it, widening, fading;
//   - streams of glowing motes flowing back off it and curling away, and sparks flung off;
//   - a burst as it punches out of the top circle; soft smoke left hanging behind the tail.
// Every motion is a travelling wave or a stream (nothing pumping or flickering in size).
const ROCK_R = 15;
const ROSE = hex('#e0607a');
// Smooth through a list of points (each corner rounded off through the midpoints).
function smoothThrough(ctx, pts) {
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const q = pts[i + 1];
    ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  const z = pts[pts.length - 1];
  ctx.lineTo(z[0], z[1]);
}
// The tail's half-width at `s` (0 at the head, 1 at its far end) and its edge ripple.
const tailW = (R, s) => R * (1 - s) ** 0.85;
// A ribbon along the tail, forward along +x: from the head (`x0`) back `len`, `width` times the
// tail's width, its edges rippling, its centre on `sway`.
function ribbon(ctx, R, x0, len, width, u, sway, ripple, ph = 0) {
  const N = 26;
  const top = [];
  const bot = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const x = x0 - len * s;
    const w = tailW(R, s) * width + 0.4;
    const r1 = R * ripple * Math.sin(Math.PI * 2 * (s * 2.2 - u * 3.2) + ph) * Math.sin(Math.PI * s);
    const r2 = R * ripple * Math.sin(Math.PI * 2 * (s * 2.2 - u * 3.2) + ph + 2.4) * Math.sin(Math.PI * s);
    top.push([x, sway(x) - w - r1]);
    bot.push([x, sway(x) + w + r2]);
  }
  ctx.beginPath();
  ctx.moveTo(x0, sway(x0) - tailW(R, 0) * width);
  ctx.arc(x0, sway(x0), tailW(R, 0) * width + 0.4, -Math.PI / 2, Math.PI / 2);
  smoothThrough(ctx, bot);
  smoothThrough(ctx, top.reverse());
  ctx.closePath();
}
// A gradient along the tail: [stop, colour, alpha] from the head back.
function along(ctx, x0, x1, stops) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  for (const [t, c, a] of stops) g.addColorStop(t, rgba(c, a));
  return g;
}
function drawRock(ctx, f, x, y) {
  const seed = f.seed ?? 0.5;
  const u = f.t;
  const D = f.dur;
  const S = f.size ?? 1;
  // (It eases out of the top circle, then falls faster and faster.)
  const fallE = (t) => {
    const k = clamp01(t / D);
    return k * k * (0.6 + 0.4 * k);
  };
  const k = clamp01(u / D);
  const my = y + f.dy * (1 - fallE(u));
  const grow = easeOutBack(u / 0.16);
  const R = ROCK_R * S * grow;
  const v = Math.min(2, 2 * k * (0.6 + 0.6 * k));
  if (R < 0.5) return;
  const T = R * (3.2 + 2.6 * v);
  // The burst as it punches out of the top circle: a flash and a ring flung wide.
  if (u < 0.26) {
    const q = u / 0.26;
    const cy = y + f.dy;
    glow(ctx, x, cy, ROCK_R * S * (2 + 2 * q), CREAM, 0.8 * (1 - q) ** 2);
    ctx.strokeStyle = rgba(GOLD, 0.9 * (1 - q));
    ctx.lineWidth = 3 * (1 - q) + 0.5;
    ctx.beginPath();
    ctx.ellipse(x, cy, ROCK_R * S * (1 + 3.2 * easeOut(q)), ROCK_R * S * (0.34 + 1.1 * easeOut(q)), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Soft smoke left hanging behind the tail, wandering in a lazy S, swelling and fading.
  const bands = [[]];
  for (let j = 0; j * 0.012 < u; j++) {
    const t0 = j * 0.012;
    const age = u - t0;
    if (age > 0.5 || age < 0.04) continue;
    const r0 = ROCK_R * S * easeOutBack(t0 / 0.16);
    const v0 = Math.min(2, 2 * (t0 / D) * (0.6 + 0.6 * t0 / D));
    const side = Math.sin(j * 0.55 + seed * 7) * 0.8 + (rnd(seed, j) - 0.5) * 0.5;
    const r = r0 * (0.35 + 0.45 * easeOut(age / 0.5));
    const px = x + side * (1 + 12 * easeOut(age / 0.5)) + Math.sin(age * 9 + j) * 2.5 * (age / 0.5);
    const py = y + f.dy * (1 - fallE(t0)) - r0 * (2.6 + 2.2 * v0) - 10 * age;
    bands[0].push([px, py, r, age / 0.5]);
  }
  // (A soft haze of glows: drawn as puffs, it bunched into a grey lump on the tail.)
  for (const [px, py, r, a] of bands[0]) glow(ctx, px, py, r * 1.6, mix(SMOKE_RIM, CREAM, 0.35), 0.16 * (1 - a) * (1 - k * 0.3));
  ctx.save();
  ctx.translate(x, my);
  ctx.rotate(Math.PI / 2);
  // (One gentle sway down the whole tail, more the further back.)
  const sway = (px) => {
    const q = Math.min(1.4, Math.max(0, -px / T));
    return R * 0.28 * q * q * Math.sin(u * 7 + q * 3 + seed * 6);
  };
  // Its light: a wide warm halo, and down the tail.
  glow(ctx, 0, 0, R * 4, ORANGE, 0.28);
  glow(ctx, 0, 0, R * 2.4, GOLD, 0.5);
  glow(ctx, -T * 0.35, sway(-T * 0.35), R * 2.6, ORANGE, 0.18);
  // The spiralling ribbons: two strands of light winding round the tail (and over the head),
  // the far side of each turn drawn behind it, the near side in front.
  const strand = (front) => {
    ctx.lineCap = 'round';
    for (let st = 0; st < 2; st++) {
      const N = 30;
      let prev = null;
      for (let i = 0; i <= N; i++) {
        const s = i / N;
        const px = R * 0.9 - (T * 0.85 + R * 0.9) * s;
        const ts = Math.max(0, -px / T);
        const th = s * 9 - u * 15 + st * Math.PI + seed * 3;
        const wid = (tailW(R, ts) * 1.18 + R * 0.12) * (px > 0 ? Math.sqrt(Math.max(0, 1 - (px / (R * 0.95)) ** 2)) : 1);
        const pt = [px, sway(px) + Math.cos(th) * wid];
        const near = Math.sin(th) > 0;
        if (prev && near === front) {
          const fade = (1 - s) ** 1.2 * Math.min(1, s * 8);
          ctx.strokeStyle = rgba(st ? CREAM : GOLD, (front ? 0.95 : 0.45) * fade);
          ctx.lineWidth = R * (0.07 + 0.11 * (1 - s));
          ctx.beginPath();
          ctx.moveTo(prev[0], prev[1]);
          ctx.lineTo(pt[0], pt[1]);
          ctx.stroke();
        }
        prev = pt;
      }
    }
  };
  strand(false);
  // The comet tail: a wide soft glow of it, the tail itself hot to rose, and a white-hot streak
  // down its middle.
  // (Its soft glow is round glows down it: a wider ribbon there showed a hard egg-shaped edge.)
  for (let i = 1; i <= 4; i++) glow(ctx, -T * 0.2 * i, sway(-T * 0.2 * i), R * (2.2 - 0.3 * i), i < 2 ? GOLD : ORANGE, 0.3 - 0.05 * i);
  ctx.fillStyle = along(ctx, R, -T, [[0, CREAM, 1], [0.14, GOLD, 1], [0.36, ORANGE, 0.95], [0.66, ROSE, 0.6], [1, ROSE, 0]]);
  ribbon(ctx, R, 0, T, 1, u, sway, 0.14);
  ctx.fill();
  ctx.fillStyle = along(ctx, R * 0.5, -T * 0.6, [[0, CREAM, 1], [0.45, CREAM, 0.8], [1, GOLD, 0]]);
  ribbon(ctx, R, R * 0.1, T * 0.6, 0.42, u, sway, 0.06, 2.3);
  ctx.fill();
  // Heat rings shed off its front one after another, sliding back along it, widening, fading.
  ctx.lineCap = 'round';
  for (let j = Math.floor(u / 0.09); j >= 0 && u - j * 0.09 < 0.24; j--) {
    const a = (u - j * 0.09) / 0.24;
    const rx = R * 0.6 - a * R * (4 + 3 * v);
    const rr = R * (1.05 + 1.1 * easeOut(a));
    ctx.strokeStyle = rgba(CREAM, 0.75 * (1 - a) ** 1.5 * Math.min(1, u * 8));
    ctx.lineWidth = 1.8 * (1 - a) + 0.6;
    ctx.beginPath();
    ctx.ellipse(rx, sway(rx), rr * 0.26, rr, 0, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
  // The fireball: white-hot through its heart to gold and orange at its edge, soft all round.
  const core = ctx.createRadialGradient(R * 0.3, 0, 0, R * 0.05, 0, R * 1.15);
  core.addColorStop(0, rgba(hex('#ffffff'), 1));
  core.addColorStop(0.32, rgba(CREAM, 1));
  core.addColorStop(0.58, rgba(GOLD, 1));
  core.addColorStop(0.82, rgba(ORANGE, 0.95));
  core.addColorStop(1, rgba(ORANGE, 0));
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(R * 0.05, 0, R * 1.15, 0, Math.PI * 2);
  ctx.fill();
  // (Its front glowing brightest, where it ploughs the air: a soft bow of light hugging it.)
  const bow = ctx.createRadialGradient(R * 0.2, 0, R * 0.7, R * 0.2, 0, R * 1.25);
  bow.addColorStop(0, rgba(CREAM, 0));
  bow.addColorStop(0.45, rgba(CREAM, 0.7 + 0.2 * Math.min(1, v)));
  bow.addColorStop(1, rgba(CREAM, 0));
  ctx.fillStyle = bow;
  ctx.beginPath();
  ctx.arc(R * 0.2, 0, R * 1.25, -1.15, 1.15);
  ctx.closePath();
  ctx.fill();
  strand(true);
  // Glowing motes streaming back off it, drifting out and curling, cooling as they go.
  for (let j = Math.floor(u * 140); j >= 0 && u - j / 140 < 0.3; j--) {
    const a = (u - j / 140) / 0.3;
    const th = (rnd(seed, j + 300) - 0.5) * 2.8;
    const px = R * 0.7 * Math.cos(th) - a * R * (5 + 4 * v);
    const out = Math.sin(th) * R * (0.9 + 1.6 * a);
    const py = sway(px) + out + Math.sin(a * 9 + j) * R * 0.25 * a;
    const mr = (1.3 + 1.3 * rnd(seed, j + 310)) * (1 - a);
    const col = a < 0.35 ? CREAM : a < 0.7 ? GOLD : ORANGE;
    glow(ctx, px, py, mr * 3, col, 0.35 * (1 - a));
    ctx.fillStyle = rgba(col, (1 - a) ** 0.7);
    ctx.beginPath();
    ctx.arc(px, py, mr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- The blast ----------
// Redone in the meteor's glowing style (the player: "and the explosion after"). Soft light all
// through, every part flowing on its own clock, the flash kept local (no screen wash in fights):
//   - a white-hot flash swelling into a soft fireball that lifts into a glowing mushroom, its stem a
//     rippling column of fire, cooling smoothly white, gold, orange, rose to soft lilac smoke;
//   - lobes boiling round the fireball's edge, bright swirls rolling round its cap;
//   - a shockwave dome bursting out, glowing rings racing along the floor, fire sweeping out both ways;
//   - a light pillar shooting up; glowing sparks arcing out on streaks; embers rising after.
// A soft radial glow in a heat colour, its edge fading out.
// (`crisp`: how long it holds solid before its edge fades: higher reads as a defined round lobe.)
function hotBall(ctx, x, y, r, T, a, sy = 1, crisp = 0) {
  if (r <= 0.5 || a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(heat(T), a));
  g.addColorStop(0.4, rgba(heat(T - 0.12), a));
  g.addColorStop(0.72 + 0.2 * crisp, rgba(heat(T - 0.26), a * (0.85 + 0.15 * crisp)));
  g.addColorStop(1, rgba(heat(T - 0.36), 0));
  ctx.fillStyle = g;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, sy);
  ctx.translate(-x, -y);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
// A glowing ring: soft wide rose under a bright line.
function glowRing(ctx, x, y, rx, ry, w, a, from = 0, to = Math.PI * 2) {
  if (a <= 0) return;
  for (const [lw, c, al] of [[w * 4, ROSE, 0.2], [w * 2.2, GOLD, 0.7], [w, CREAM, 1]]) {
    ctx.strokeStyle = rgba(c, al * a);
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, from, to);
    ctx.stroke();
  }
}
// A scratch layer covering (x, y, w, h) in the current drawing's units at its resolution, cleared,
// drawn into in the same units; null where there's no document (the tests).
let LAYER = null;
function layerFor(ctx, x, y, w, h) {
  if (typeof document === 'undefined' || !ctx.getTransform) return null;
  const m = ctx.getTransform();
  const k = Math.min(3, Math.max(0.5, Math.hypot(m.a, m.b)));
  const W = Math.ceil(w * k);
  const H = Math.ceil(h * k);
  LAYER ??= document.createElement('canvas');
  if (LAYER.width !== W || LAYER.height !== H) {
    LAYER.width = W;
    LAYER.height = H;
  }
  const c = LAYER.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, W, H);
  c.setTransform(k, 0, 0, k, -x * k, -y * k);
  c.lineCap = 'round';
  return { canvas: LAYER, c };
}
function drawBoom(ctx, f, x, y) {
  const u = f.t;
  const D = f.dur;
  const seed = f.seed ?? 0.5;
  const r = f.r ?? 90;
  const S = r / 90;
  const fade = 1 - clamp01((u - (D - 0.5)) / 0.5);
  // (How cooled it is: white hot at first, soft smoke by the end.)
  // (Eased in and out: front-loaded, it went lilac in half a second and lost its fire.)
  const cq = clamp01(u / (D * 0.88));
  const T = 1.05 - 0.85 * cq * cq * (3 - 2 * cq);
  ctx.lineCap = 'round';
  // The floor lit round it, cooling.
  hotBall(ctx, x, y, r * 1.8, T, 0.55 * (1 - clamp01(u / 0.9)), 0.22);
  // The light pillar shooting up out of it, soft-edged, narrowing away.
  if (u < 0.55) {
    const k = u / 0.55;
    const H = 320 * S * easeOut(u / 0.1);
    const w = (26 * (1 - k) ** 2 + 2) * S;
    for (const [ww, c, al] of [[w * 2.4, GOLD, 0.35], [w, CREAM, 0.95]]) {
      const g = ctx.createLinearGradient(0, y, 0, y - H);
      g.addColorStop(0, rgba(c, al * (1 - k)));
      g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y - H / 2, ww / 2, H / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Glowing shock rings racing out along the floor, one after another.
  for (let j = 0; j < 3; j++) {
    const uj = u - j * 0.08;
    if (uj <= 0 || uj > 0.65) continue;
    const k = uj / 0.65;
    const R = r * (0.3 + (2.3 - 0.45 * j) * easeOut(k));
    glowRing(ctx, x, y - 1, R, R * 0.13, (2.2 - 0.5 * j) * (1 - k) + 0.4, (1 - k) * (j ? 0.75 : 1));
  }
  // Fire sweeping out along the floor both ways, low and soft, cooling as it goes.
  if (u < 0.8) {
    const k = u / 0.8;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const d = r * (0.3 + (1.5 - 0.3 * i) * easeOut(clamp01((u - i * 0.04) / 0.5)));
        hotBall(ctx, x + side * d, y - 8 * S, r * (0.34 - 0.06 * i), T - 0.1 - 0.3 * k, 0.8 * (1 - k), 0.45);
      }
    }
  }
  // The shockwave dome bursting out through the air.
  if (u < 0.5) {
    const k = u / 0.5;
    const R = r * (0.4 + 1.7 * easeOut(k));
    const g = ctx.createRadialGradient(x, y, R * 0.8, x, y, R);
    g.addColorStop(0, rgba(CREAM, 0));
    g.addColorStop(1, rgba(CREAM, 0.35 * (1 - k)));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, R, Math.PI, Math.PI * 2);
    ctx.fill();
    glowRing(ctx, x, y, R, R, 1.6 * (1 - k) + 0.4, 0.9 * (1 - k), Math.PI * 1.04, Math.PI * 1.96);
  }
  // The fireball: swelling out of the flash, lifting into the mushroom's cap.
  const rise = easeOut(clamp01((u - 0.12) / 1.05));
  const fr = r * (0.26 + 0.3 * easeOut(u / 0.24)) * (1 + 0.2 * rise);
  const cx = x;
  // (Bigger ones grow wider, not much taller: at full charge it reached the top of the screen.)
  const cy = y - fr * 0.6 - 78 * Math.min(S, 1.1) * rise;
  // The cloud: stem, lobes, fireball, its lit top and shaded underside, the rolling swirls. Drawn
  // whole on a layer of its own and faded as one (faded piece by piece, the overlapping lobes showed
  // as rings of circles in the smoke).
  const cloud = (c, fa) => {
    // The stem: a soft rippling column of fire from the floor up into it, narrowing, cooling (glows
    // stacked up it: a filled shape there read as a hard pale vase).
    if (u > 0.1) {
      const grow = clamp01((u - 0.1) / 0.25);
      const top = cy + fr * 0.3;
      // (One smooth column, soft at its sides: stacked glows showed ribs.)
      const N = 16;
      const Lp = [];
      const Rp = [];
      for (let i = 0; i <= N; i++) {
        const q = i / N;
        const sy = lerp(y, top, q);
        const w = lerp(r * 0.24, r * 0.15, q) * grow * (1 + 0.1 * Math.sin(Math.PI * 2 * (q * 1.6 - u * 1.8) + seed * 4));
        const sx = cx + Math.sin(u * 3 + q * 2.5) * 3 * S * q;
        Lp.push([sx - w, sy]);
        Rp.push([sx + w, sy]);
      }
      const wmax = r * 0.26;
      for (const [k, T2, al] of [[1, T - 0.1, 0.92], [0.45, T + 0.05, 0.8]]) {
        const g = c.createLinearGradient(cx - wmax * k, 0, cx + wmax * k, 0);
        g.addColorStop(0, rgba(heat(T2 - 0.1), 0));
        g.addColorStop(0.3, rgba(heat(T2), al * fa));
        g.addColorStop(0.7, rgba(heat(T2), al * fa));
        g.addColorStop(1, rgba(heat(T2 - 0.1), 0));
        c.fillStyle = g;
        const toK = (p) => [cx + (p[0] - cx) * k, p[1]];
        const LL = Lp.map(toK);
        const RR = Rp.map(toK);
        c.beginPath();
        c.moveTo(LL[0][0], LL[0][1]);
        smoothThrough(c, LL);
        c.lineTo(RR[N][0], RR[N][1]);
        smoothThrough(c, [...RR].reverse());
        c.closePath();
        c.fill();
      }
      // (Bright streaks rising up it.)
      for (let i = 0; i < 4; i++) {
        const ph = (u * 1.6 + i / 4) % 1;
        const sy = lerp(y, top, ph);
        const sx = cx + (i % 2 ? 1 : -1) * r * 0.08 * (1 - ph) + Math.sin(u * 3 + ph * 2.5) * 3 * S * ph;
        c.strokeStyle = rgba(CREAM, 0.7 * Math.sin(Math.PI * ph) * fa * (1 - clamp01((u - 0.7) / 0.5)));
        c.lineWidth = 2.4 * S;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx, sy - r * 0.16);
        c.stroke();
      }
    }
    // Lobes boiling round the fireball's edge, each turning slowly round it, swelling and settling.
    // (Lumpy, wider than tall: a mushroom's cap, each lobe crisp-edged and rolling round slowly;
    // fewer, softer ones made one blurry balloon.)
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 + u * (i % 2 ? 0.5 : -0.4) + seed * 3;
      const d = fr * (0.7 + 0.1 * Math.sin(u * 2.5 + i * 1.7));
      const lr = fr * (0.4 + 0.07 * Math.sin(u * 3.1 + i * 2.3)) * (Math.sin(ang) > 0.3 ? 0.8 : 1);
      hotBall(c, cx + Math.cos(ang) * d * 1.15, cy + Math.sin(ang) * d * 0.55, lr, T - 0.16, 0.95 * fa, 1, 1);
    }
    hotBall(c, cx, cy, fr * 0.95, T, fa, 1, 0.8);
    // Bright swirls rolling round its cap (the mushroom's roll), fading as it cools.
    const roll = (1 - clamp01((u - 0.3) / 0.9)) * fa;
    if (roll > 0 && u > 0.08) {
      // (Short arcs at different depths, near side only: a full ring of them read as a saucer.)
      for (let i = 0; i < 4; i++) {
        const th = u * 2.6 + (i / 4) * Math.PI * 2;
        const front = Math.sin(th);
        if (front <= 0.1) continue;
        const span = 0.55;
        const rr = fr * (0.5 + 0.12 * i);
        c.strokeStyle = rgba(CREAM, 0.85 * front * roll);
        c.lineWidth = 2.6 * S;
        c.beginPath();
        c.ellipse(cx, cy - fr * (0.2 - 0.08 * i), rr, rr * 0.34, 0, th - span / 2, th + span / 2);
        c.stroke();
      }
    }
    // (Its top lit from within, its underside in shade: volume, not a flat blob.)
    hotBall(c, cx, cy - fr * 0.35, fr * 0.5, T + 0.1, 0.55 * fa * (1 - clamp01((u - 0.6) / 0.6)));
    hotBall(c, cx, cy + fr * 0.45, fr * 0.6, T - 0.3, 0.3 * fa);
  };
  const L = layerFor(ctx, x - r * 2.2, y - r * 3.6, r * 4.4, r * 4.4);
  if (L) {
    cloud(L.c, 1);
    ctx.save();
    ctx.globalAlpha *= fade;
    ctx.drawImage(L.canvas, x - r * 2.2, y - r * 3.6, r * 4.4, r * 4.4);
    ctx.restore();
  } else cloud(ctx, fade);
  // The first instant: the white-hot flash (local, never a screen wash).
  if (u < 0.3) {
    const k = u / 0.3;
    hotBall(ctx, x, y - 12 * S, r * (0.3 + 0.8 * easeOut(u / 0.06)), 1.1, 1 - k * k);
  }
  // Glowing sparks flung up and out in arcs, each on a fading streak, gone as they land.
  for (let i = 0; i < 12; i++) {
    const ang = -Math.PI / 2 + (i - 5.5) * 0.24 + (rnd(seed, i + 40) - 0.5) * 0.3;
    const v = (200 + 140 * rnd(seed, i + 50)) * S;
    const at = (q) => [x + Math.cos(ang) * v * q, y - 10 + Math.sin(ang) * v * q + 460 * q * q];
    const [ex, ey] = at(u);
    if (ey > y - 2 || u > 1.4) continue;
    const [px, py] = at(Math.max(0, u - 0.06));
    const al = clamp01(1.2 - u);
    const g = ctx.createLinearGradient(px, py, ex, ey);
    g.addColorStop(0, rgba(ORANGE, 0));
    g.addColorStop(1, rgba(GOLD, al));
    ctx.strokeStyle = g;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    glow(ctx, ex, ey, 6, GOLD, 0.6 * al);
    ctx.fillStyle = rgba(CREAM, al);
    ctx.beginPath();
    ctx.arc(ex, ey, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Embers rising off it, wandering up, glowing out.
  for (let i = 0; i < 18; i++) {
    const start = 0.15 + 0.9 * rnd(seed, i + 60);
    const ph = (u - start) / 0.9;
    if (ph <= 0 || ph >= 1) continue;
    const ex = cx + (rnd(seed, i + 70) - 0.5) * fr * 2.4 + Math.sin(ph * 6 + i) * 6;
    const ey = cy + fr * 0.4 - ph * 80 * S;
    const al = Math.sin(Math.PI * ph) * fade;
    glow(ctx, ex, ey, 5, ORANGE, 0.5 * al);
    ctx.fillStyle = rgba(i % 2 ? GOLD : CREAM, al);
    ctx.beginPath();
    ctx.arc(ex, ey, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- The crater ----------
// What the meteor leaves (the player: "the leftover burn thing needs the same work as everything"):
// a soft scorch, a molten pool cooling from its rim inward, a crawling ring of embers, fire tongues
// swaying with waves running up them, embers popping out in arcs and wisps of smoke curling off (no
// wavy heat lines: rising squiggles read as a cartoon smell), every part on its own beat, all fading smoothly.
function drawScorch(ctx, f, x, y, p) {
  const u = f.t;
  const seed = f.seed ?? 0.5;
  const k = (f.r ?? 90) / 90;
  const RX = 46 * k;
  const RY = 8 * k;
  const dent = easeOutBack(clamp01(u / 0.18));
  const fade = 1 - smooth(clamp01((p - 0.72) / 0.28));
  const hot = 1 - smooth(clamp01((u - 0.4) / 2.6));
  if (fade <= 0) return;
  ctx.globalAlpha *= fade;
  // The scorch: a soft warm shadow burnt into the floor, darkest in the middle.
  const sx = RX * 1.35 * dent;
  ctx.save();
  ctx.translate(x, y + 1);
  ctx.scale(1, (RY * 1.35) / Math.max(1, RX * 1.35));
  const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(1, sx));
  sg.addColorStop(0, 'rgba(118,58,88,0.5)');
  sg.addColorStop(0.6, 'rgba(140,72,96,0.32)');
  sg.addColorStop(1, 'rgba(160,90,110,0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, sx), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // The molten pool, cooling from the rim in: the hot middle shrinks as it goes.
  if (hot > 0) {
    const pr = RX * 0.86 * dent;
    const core = 0.15 + 0.55 * hot; // how far out it's still white-gold
    ctx.save();
    ctx.translate(x, y + 1);
    ctx.scale(1, RY / RX);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(1, pr));
    g.addColorStop(0, rgba(heat(0.6 + 0.4 * hot), hot));
    g.addColorStop(core * 0.6, rgba(heat(0.5 + 0.38 * hot), hot));
    g.addColorStop(core, rgba(heat(0.44 + 0.2 * hot), 0.9 * hot));
    g.addColorStop(Math.min(0.97, core + 0.25), rgba(heat(0.3 + 0.1 * hot), 0.55 * hot));
    g.addColorStop(1, rgba(heat(0.28), 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1, pr), 0, Math.PI * 2);
    ctx.fill();
    // Slow glints sliding round the pool's surface.
    for (let i = 0; i < 3; i++) {
      const ang = u * (0.8 + 0.3 * i) + i * 2.1;
      const rr = pr * (0.25 + 0.2 * i);
      glow(ctx, Math.cos(ang) * rr, Math.sin(ang) * rr, pr * 0.22, CREAM, 0.5 * hot);
    }
    ctx.restore();
    // The rim: a ring of embers crawling round, brightness running along it in a wave, shrinking.
    const er = RX * (0.95 - 0.15 * (1 - hot)) * dent;
    const n = 26;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + u * 0.35;
      const wave = 0.5 + 0.5 * Math.sin(ang * 3 - u * 5 + rnd(seed, i));
      const bright = hot * (0.35 + 0.65 * wave);
      if (bright < 0.05) continue;
      const ex = x + Math.cos(ang) * er;
      const ey = y + 1 + Math.sin(ang) * er * (RY / RX);
      glow(ctx, ex, ey, 3.2 + 2.4 * wave, ORANGE, 0.55 * bright);
      ctx.fillStyle = rgba(mix(GOLD, CREAM, wave), bright);
      ctx.beginPath();
      ctx.arc(ex, ey, 1 + 0.9 * wave, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Fire tongues across the pool: each a smooth flame, waves running up it, dying down with the heat
  // one by one (the edges first), never all at once.
  const T = 9;
  for (let i = 0; i < T; i++) {
    const off = (i / (T - 1)) * 2 - 1; // -1..1 across
    const life = clamp01(hot * 1.4 - Math.abs(off) * 0.45 - rnd(seed, i + 20) * 0.15);
    const grow = easeOutBack(clamp01((u - 0.04 * Math.abs(off) * 3) / 0.25));
    const H = (14 + 18 * (1 - Math.abs(off)) + 8 * rnd(seed, i)) * k * life * grow * (0.9 + 0.1 * Math.sin(u * 3 + i));
    if (H < 1.5) continue;
    const bx = x + off * RX * 0.72;
    const by = y + 1 + Math.sin(i * 1.7) * RY * 0.4;
    flameTongue(ctx, bx, by, H, H * 0.3, u * 6 + i * 1.3, 0.9 * Math.min(1, life * 2));
  }
  // Embers popping out in arcs while it's hot, each a bright dot with a little fading trail.
  for (let i = 0; i < 16; i++) {
    const per = 0.55 + 0.4 * rnd(seed, i + 40);
    const born = rnd(seed, i + 60) * per + Math.floor((u - rnd(seed, i + 60) * per) / per) * per;
    const q = (u - born) / per;
    if (q < 0 || q > 1 || born > 2.6) continue;
    const ah = hot * Math.sin(Math.PI * Math.min(1, q * 1.2));
    if (ah <= 0.03) continue;
    const side = rnd(seed, i + 80) * 2 - 1;
    const vx = side * (30 + 30 * rnd(seed, i + 90)) * k;
    const vy = (90 + 50 * rnd(seed, i + 100)) * k;
    const at = (t) => [x + side * RX * 0.5 + vx * t * per, y - vy * t * per + 160 * k * (t * per) ** 2];
    const [px, py] = at(q);
    for (let j = 1; j <= 4; j++) {
      const [tx, ty] = at(Math.max(0, q - j * 0.03));
      ctx.fillStyle = rgba(ORANGE, ah * (1 - j / 5) * 0.7);
      ctx.beginPath();
      ctx.arc(tx, ty, 1.3 * (1 - j / 6), 0, Math.PI * 2);
      ctx.fill();
    }
    glow(ctx, px, py, 4, GOLD, 0.6 * ah);
    ctx.fillStyle = rgba(CREAM, ah);
    ctx.beginPath();
    ctx.arc(px, py, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wisps of smoke curling off, pale and soft, drifting up in lazy turns (they outlast the fire).
  for (let i = 0; i < 6; i++) {
    const q = (u * 0.45 + i / 6) % 1;
    const curl = Math.sin(q * 5 + i * 1.9) * (6 + 10 * q);
    const wx = x + (rnd(seed, i + 140) - 0.5) * RX * 1.2 + curl;
    const wy = y - 8 * k - q * 70 * k;
    glow(ctx, wx, wy, (7 + 14 * q) * k, mix(SMOKE_RIM, CREAM, 0.4), 0.3 * Math.sin(Math.PI * q) * dent);
  }
}
// A fire tongue rooted at (x, y), `h` tall, `w` wide at its base: one smooth flame whose middle
// sways with a wave running up it (the tip swings most, a beat behind), a cream heart inside.
function flameTongue(ctx, x, y, h, w, ph, a) {
  const sway = (t) => Math.sin(ph - t * 2.6) * w * 0.9 * t * t;
  const shape = (sc) => {
    const W = w * sc;
    const Hh = h * sc;
    ctx.beginPath();
    ctx.moveTo(x - W, y);
    ctx.bezierCurveTo(x - W * 1.1 + sway(0.3), y - Hh * 0.4, x - W * 0.45 + sway(1), y - Hh, x + sway(1), y - Hh);
    ctx.bezierCurveTo(x + W * 0.45 + sway(1), y - Hh, x + W * 1.1 + sway(0.3), y - Hh * 0.4, x + W, y);
    ctx.quadraticCurveTo(x, y + W * 0.5, x - W, y);
  };
  let g = ctx.createLinearGradient(0, y, 0, y - h);
  g.addColorStop(0, rgba(GOLD, a));
  g.addColorStop(0.45, rgba(ORANGE, a * 0.9));
  g.addColorStop(1, rgba(ROSE, 0));
  ctx.fillStyle = g;
  shape(1);
  ctx.fill();
  g = ctx.createLinearGradient(0, y, 0, y - h * 0.55);
  g.addColorStop(0, rgba(CREAM, a));
  g.addColorStop(1, rgba(LIGHT_GOLD, 0));
  ctx.fillStyle = g;
  shape(0.5);
  ctx.fill();
}
