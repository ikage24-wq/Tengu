// Small things every painted map needs to feel alive (plumbing only: no look of its own): what a map remembers from one
// frame to the next, values that ease, things that swing when somebody brushes past, and a few marks drawn live.
// Each map keeps its memory on `map.live`:  { t, you: {x, y} | null, wind: bool, v: {} }.
import { TAU, clamp, rgba, mixHex } from './bossart/kit.js';
import { phase } from './phase.js';

export const vis = (cam, width, x0, x1) => x1 - cam.x > -40 && x0 - cam.x < width + 40;

export const live = (map, time = 0) => (map.live ??= { t: time, you: null, wind: false, v: {} });
// called once a frame, before anything reads it
export function remember(map, time, hero, floor = 0) {
  const s = live(map, time);
  s.wind = Boolean(hero?.wind);
  s.you = hero?.x != null ? { x: hero.x, y: hero.y ?? floor } : null;
  return s;
}
// the same map with an empty memory: for painting pieces ahead of time
export const blank = (map) => ({ ...map, live: { t: 0, you: null, wind: false, v: {} } });
// a value easing toward `to` at `speed` a second, kept under `key`
export function toward(map, key, to, time, speed) {
  const v = live(map, time).v;
  const q = v[key] ?? (v[key] = { v: to, t: time });
  const dt = clamp(time - q.t, 0, 0.1);
  q.t = time;
  q.v += clamp(to - q.v, -speed * dt, speed * dt);
  return q.v;
}
// how far along the map you are from x (a lot, when nobody's there); `near` also asks for the same floor
export const far = (map, x) => {
  const y = map.live?.you;
  return y ? Math.abs(y.x - x) : 1e4;
};
export const near = (map, x, y, rx, ry = 70) => {
  const q = map.live?.you;
  return Boolean(q) && Math.abs(q.x - x) < rx && Math.abs(q.y - y) < ry;
};
// 0 the calm, 1 the wind that the story brings back
export const windy = (map, time) => toward(map, 'wind', map.live?.wind ? 1 : 0, time, 0.6);
// how hard something hanging at x was last brushed by somebody passing: a swing that dies down
export function brush(map, key, x, time, reach = 46) {
  const v = live(map, time).v;
  const q = v[`b:${key}`] ?? (v[`b:${key}`] = { on: false, t: -9, d: 1 });
  const on = far(map, x) < reach;
  if (on && !q.on) {
    q.t = time;
    q.d = (map.live.you?.x ?? 0) < x ? -1 : 1;
  }
  q.on = on;
  const u = time - q.t;
  return u > 5 || u < 0 ? 0 : q.d * Math.sin(u * 4.6) * Math.exp(-u * 0.85);
}
// One heave going through a whole place (a swell under moored ships, a gust down a street), from west to east, every
// `every` seconds: how long ago it passed x. Everything hanging answers it in its turn, then comes to rest (the player,
// 2026-12-16: "Animations are extremely poor": a wind-up, a move, an overshoot that settles, a rest; never a sine for ever).
export const passed = (x, time, { every = 9, speed = 420 } = {}) => (((time - x / speed) % every) + every) % every;
// what a hanging thing does about it, `u` seconds after: a small pull back, the swing, two or three smaller ones, still
export const settle = (u, { freq = 3.6, damp = 0.85, wait = 0 } = {}) => {
  const t = u - wait;
  return t <= 0 ? 0 : -Math.sin(t * freq) * Math.exp(-t * damp) * Math.min(1, t / 0.3);
};
// seconds since a spring at `art` near x last threw somebody (99: never)
export function thrown(map, art, x = null) {
  const sp = (map.springs ?? []).find((q) => q.art === art && (x == null || Math.abs(q.x - x) < 8));
  return sp?.firedAt == null ? 99 : (map.clock ?? 0) - sp.firedAt;
}

export const line = (ctx, pts, c, w) => {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
export const dot = (ctx, x, y, rx, ry, c, a = 0) => {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, TAU);
  ctx.fill();
};
// One breath of smoke: light in the middle, its edge melting into the air (no rim, no holes: the player, 2026-12-16).
function waft(ctx, x, y, r, c, c2) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c); g.addColorStop(0.4, rgba(mixHex(c, c2, 0.4), 0.62)); g.addColorStop(1, rgba(c2, 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
// smoke or steam going up in one soft thread that widens and leans as it climbs (never a row of round bubbles)
export function steam(ctx, x, y, time, { n = 4, rise = 34, speed = 0.5, r0 = 2, r1 = 6, c = '#ffffff', c2 = '#ece4f6', a = 0.85, sway = 2, seed = 0, lean = 0 } = {}) {
  const m = n * 4;
  ctx.save();
  const A = ctx.globalAlpha;
  for (let k = 0; k < m; k++) {
    const u = (((time * speed + k / m + seed) % 1) + 1) % 1;
    const w = Math.sin(u * 5 - time * speed * 3 + seed * 9) * sway * u * 1.6 + ((((k * 0.618 + seed) % 1) + 1) % 1 - 0.5) * r1 * 0.9 * u;
    ctx.globalAlpha = A * 0.62 * Math.min(1, u * 7) * (1 - u) ** 1.1 * a;
    waft(ctx, x + w + lean * u ** 1.4, y - u * rise * (1 - 0.3 * Math.min(1, lean / 40)), (r0 + u * (r1 - r0)) * 1.75, c, c2);
  }
  ctx.restore();
}
// a four-pointed glint
export function star(ctx, x, y, r, a, c = '255,255,255') {
  if (r < 0.4) return;
  ctx.fillStyle = `rgba(${c},${a})`;
  ctx.beginPath();
  for (let k = 0; k < 8; k++) {
    const q = (k / 8) * TAU;
    const l = k % 2 ? r * 0.26 : r;
    ctx.lineTo(x + Math.sin(q) * l, y - Math.cos(q) * l);
  }
  ctx.fill();
}
export function ringAt(ctx, x, y, u, r, a, c = '255,255,255') {
  ctx.strokeStyle = `rgba(${c},${a * (1 - u)})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(x, y, 1 + r * u, 0.4 + r * 0.24 * u, 0, 0, TAU);
  ctx.stroke();
}
// A cloth flag flying from (x, y), `w` long and `h` deep: hanging in folds in a calm, out and rippling in a wind.
// `paint(ctx, at)` draws on it: at(u, v) gives the point u along and v down.
export function cloth(ctx, map, key, x, y, w, h, time, [body, shade, ink], { paint = null, dir = 1, notch = 0 } = {}) {
  const b = windy(map, time);
  const p = phase(map, `cloth:${key}`, time, 1.3 + 6 * b);
  const N = 8;
  const top = [];
  const at = (u, v) => {
    // in a calm it droops along its own length; in a wind it stands out
    const a = (1 - b) * 0.62 + 0.05 * Math.sin(p * 0.6);
    const l = w * u;
    const wave = Math.sin(u * 5.4 - p * 1.5) * (1.2 + 2.6 * b) * u;
    return [x + dir * (Math.cos(a) * l + (1 - b) * -v * h * 0.3 * u + wave * (1 - b) * 0.7), y + Math.sin(a) * l * 0.94 + v * h * (1 - 0.2 * (1 - b) * u) + wave * (0.3 + b)];
  };
  ctx.beginPath();
  for (let k = 0; k <= N; k++) {
    const q = at(k / N, 0);
    top.push(q);
    if (k) ctx.lineTo(...q);
    else ctx.moveTo(...q);
  }
  if (notch) ctx.lineTo(...at(1 - notch, 0.5));
  for (let k = N; k >= 0; k--) ctx.lineTo(...at(k / N, 1));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = body;
  ctx.fill();
  // the folds
  ctx.save();
  ctx.clip();
  for (let k = 0; k < 3; k++) {
    const u = (((k + 0.4) / 3 + p * 0.06) % 1 + 1) % 1;
    const [a, c] = [at(u, -0.1), at(Math.min(1, u + 0.1), 1.1)];
    line(ctx, [a, c], shade, w * 0.13);
  }
  if (paint) paint(ctx, at);
  ctx.restore();
}
