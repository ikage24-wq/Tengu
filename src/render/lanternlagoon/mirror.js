// The still water. The wind stopped and the lagoon went as flat as a looking glass, so from its waterline down it is simply
// a picture of everything above it, the other way up: the town, the sky, and whoever is walking by.
//   keep     after everybody has been drawn: remembers the picture above the waterline, for the next frame's water
//   reflect  while the town is being drawn: lays that picture down in the water, in strips that shift a little
// (The people come from the frame before, a sixtieth of a second ago. With no frame before, a still picture or the first
// one, the water shows the town as it's drawn so far.)
import { rgba } from '../bossart/kit.js';
import { phase } from '../phase.js';
import { takeUnmirrored } from '../unmirrored.js';

const canvasOf = (w, h) => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const SOFT = 2; // the picture is kept at half size: water is never quite sharp
const buf = { now: null, last: null };
let seen = null; // what `last` holds: { map, t, cw, ch, py, h, x, y, k }

// copies what's above the waterline (at world y `water`, the canvas already moved to the world) into a buffer
function copy(ctx, which, water) {
  const c = ctx.canvas;
  if (!c?.width || !ctx.getTransform) return null;
  const m = ctx.getTransform();
  const py = m.d * water + m.f;
  const h = Math.min(Math.ceil(c.height - py) + 8, Math.floor(py));
  if (!(h > 6) || py > c.height - 2) return null;
  const [w, bh] = [Math.ceil(c.width / SOFT), Math.ceil(h / SOFT)];
  let b = buf[which];
  if (!b || b.width !== w || b.height < bh) {
    b = canvasOf(w, Math.max(bh, b?.width === w ? b.height : 0));
    if (!b) return null;
    buf[which] = b;
  }
  const g = b.getContext('2d');
  g.globalCompositeOperation = 'copy';
  g.drawImage(c, 0, py - h, c.width, h, 0, 0, w, bh);
  return { cw: c.width, ch: c.height, py, h, x: m.e, y: m.f, k: m.d, bh };
}

export function keep(ctx, map, water, time, cam) {
  const q = copy(ctx, 'last', water);
  // (the buttons over people's heads are painted out again, with the town that was behind them)
  for (const [x, y, w, h] of takeUnmirrored()) {
    if (!q || !buf.now || buf.now.width !== buf.last.width) continue;
    const [px, qy] = [((x + cam.x - 2) * q.k + q.x) / SOFT, ((y + cam.y - 2) * q.k + q.y - (q.py - q.h)) / SOFT];
    const [pw, ph] = [((w + 4) * q.k) / SOFT, ((h + 4) * q.k) / SOFT];
    if (qy < 0 || qy + ph > q.bh || px < 0 || px + pw > buf.now.width) continue;
    const g = buf.last.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.drawImage(buf.now, px, qy, pw, ph, px, qy, pw, ph);
  }
  seen = q ? { ...q, map, t: time } : null;
}

// `feet` [y0, y1]: the strip of the world where people's name tags hang; the water never shows those
export function reflect(ctx, map, water, time, { wind = 0, feet = null } = {}) {
  const now = copy(ctx, 'now', water);
  if (!now) return;
  const old = seen && seen.map === map && time >= seen.t && time - seen.t < 0.2 && seen.cw === now.cw && seen.ch === now.ch && seen.k === now.k && Math.abs(seen.x - now.x) < 60 * now.k && Math.abs(seen.y - now.y) < 60 * now.k ? seen : null;
  const { cw, py, h, k } = now;
  const run = phase(map, 'lagoon:ripple', time, 1.1 + wind);
  const amp = (0.5 + 2.6 * wind) * k;
  const step = Math.max(2, Math.round(1.6 * k));
  ctx.save();
  // upside down about the waterline: every strip is drawn where it came from and lands where it belongs
  ctx.setTransform(1, 0, 0, -1, 0, 2 * py);
  for (let d = 0; d < h; d += step) {
    const wy = water - d / k;
    const people = old && d + step < old.h && !(feet && wy < feet[1] + 1 && wy > feet[0] - 2);
    const src = people ? old : now;
    const b = people ? buf.last : buf.now;
    const sy = (src.h - d - step) / SOFT;
    if (sy < 0) break;
    const depth = d / k;
    const dx = Math.sin(run + depth * 0.34) * amp * (0.35 + depth / 70) + Math.sin(time * 0.7 + depth * 0.11) * amp * 0.8;
    const shift = people ? now.x - old.x : 0;
    ctx.drawImage(b, 0, sy, b.width, step / SOFT, dx + shift - 2 * k, py - d - step, cw + 4 * k, step + 0.6);
  }
  ctx.restore();
  // deeper, the water keeps some of it for itself
  const [x0, x1] = [-now.x / k, (cw - now.x) / k];
  const g = ctx.createLinearGradient(0, water, 0, water + 150);
  g.addColorStop(0, rgba('#8ce0dc', 0.16 + 0.16 * wind));
  g.addColorStop(0.4, rgba('#4c9cc4', 0.3 + 0.12 * wind));
  g.addColorStop(1, rgba('#2c3c94', 0.66));
  ctx.fillStyle = g;
  ctx.fillRect(x0, water, x1 - x0, 200);
}
