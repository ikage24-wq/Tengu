// What's warm. The tiles show their colours where you are, where you've just walked, and round a HOT tap while its
// water runs. Lamias are cold-blooded: the tiles never warm for them, which is why they've never read the bill.
import { CELL } from './layout.js';
import { live } from '../livekit.js';
import { hash } from './paint.js';

const RISE = 560; // how fast the hot water runs through the walls, px a second
const HOLD = 17; // how long a tap runs
const KEEP = 3.4; // how long your warmth stays where you were

// once a frame, before anything is drawn: your trail, and how far each tap's water has run
export function warmUp(map, L, time, cold) {
  const v = live(map, time).v;
  const H = (v.heat ??= { t: time, trail: [], taps: L.TAPS.map(() => 0), bath: -99, wake: 0 });
  // (a clock that went back starts again)
  if (time < H.t) Object.assign(H, { t: time, trail: [], taps: L.TAPS.map(() => 0), bath: -99, wake: 0 });
  const dt = Math.min(0.1, time - H.t);
  H.t = time;
  H.trail = H.trail.filter((q) => time - q.t < KEEP);
  const you = map.live.you;
  if (you) {
    const last = H.trail[H.trail.length - 1];
    if (!last || Math.hypot(last.x - you.x, last.y - you.y) > 12) H.trail.push({ x: you.x, y: you.y, t: time });
    else last.t = time;
    if (L.BASINS.some((b) => Math.abs(you.y - b.y) < 8 && you.x > b.x0 && you.x < b.x1)) H.bath = time;
  }
  if (H.trail.length > 60) H.trail.shift();
  H.run = 99;
  (map.springs ?? []).filter((s) => s.art === 'tap').forEach((s, i) => {
    const ago = s.firedAt == null ? 99 : (map.clock ?? 0) - s.firedAt;
    const on = ago >= 0 && ago < (cold ? 4 : HOLD);
    if (ago >= 0) H.run = Math.min(H.run, ago);
    H.taps[i] = Math.max(0, Math.min(cold ? 220 : Math.hypot(L.WIDTH, L.H), (H.taps[i] ?? 0) + (on ? RISE : -RISE * 0.8) * dt));
  });
  // 0 the walls asleep .. 1 the hot water's through them
  H.hot = Math.min(1, Math.max(0, ...H.taps) / (L.WIDTH / 2));
  H.wake += Math.max(-dt * 0.5, Math.min(dt * 1.2, (H.hot > 0.45 ? 1 : 0) - H.wake));
  return H;
}
// how long after a bath you're still steaming, 1 to 0
export const steaming = (H, time) => Math.max(0, 1 - (time - H.bath) / 9);

// the warm tiles as a path: a row of tiles at a time, their ends a little ragged
function disc(ctx, x, y, r, cam, width, height, seed) {
  const y0 = Math.max(cam.y - CELL, y - r);
  const y1 = Math.min(cam.y + height + CELL, y + r);
  for (let q = Math.floor(y0 / CELL) * CELL; q < y1; q += CELL) {
    const d = q + 3 - y;
    if (Math.abs(d) >= r) continue;
    const w = Math.sqrt(r * r - d * d);
    const a = Math.max(cam.x - 12, Math.round((x - w) / CELL + (hash(q, seed) - 0.5) * 2) * CELL);
    const b = Math.min(cam.x + width + 12, Math.round((x + w) / CELL + (hash(seed, q) - 0.5) * 2) * CELL);
    if (b > a) ctx.rect(a, q, b - a, CELL);
  }
}
// clips to what's warm, `grow` px wider; false when nothing is
export function clipWarm(ctx, map, L, time, cam, width, height, grow = 0) {
  const H = map.live.v.heat;
  ctx.beginPath();
  let any = false;
  const put = (x, y, r, seed) => {
    if (r < CELL || x + r < cam.x || x - r > cam.x + width || y + r < cam.y || y - r > cam.y + height) return;
    any = true;
    disc(ctx, x, y, r, cam, width, height, seed);
  };
  const you = map.live.you;
  if (you) put(you.x, you.y - 4, 52 + 34 * steaming(H, time) + grow, 1);
  for (const q of H.trail) {
    const u = (time - q.t) / KEEP;
    put(q.x, q.y + 12, 34 * (1 - u * u) + grow, 2);
  }
  L.TAPS.forEach((t, i) => H.taps[i] > 0 && put(t.x, t.floor, H.taps[i] + grow, 3 + i));
  if (any) ctx.clip();
  return any;
}
