// The painted maps' prop kit (2026-12-09, the player: helpers, "map remakes take forever"). The plumbing every
// reworked map (the ones painted with bossart/kit.js) wrote for itself: 13 copies of plant/at/vis, a stir in five,
// and soft/curve/rng borrowed out of other maps' folders; here once. (propkit.js is the older pixel-era maps' kit:
// ramps and wind for those.) Mechanics only: every map's props are still drawn new for it, in its own colours and
// shapes (the player, 2026-12-06: "never reuse props and drawings for now, always create new hd ones").
//
// Using it in a map's painter:
//   drawing    at(ctx, pc, x, y, r) a piece at a spot, turned r; plant(ctx, pc, x, y, r, cut) one standing on a
//              floor, cut at its floor line so its bottom outline never shows (the planted rule, 2026-12-06).
//   on screen  vis(cam, width, x0, x1) / visY(cam, viewH, y0, y1): skip what's off screen (80 px of slack).
//   alive      const S = stirrer(); each frame S.tick(now, movers) (the hero and the monsters: { x, y });
//              S.at(id, x, y, r) how stirred a thing is (0..1): kicked up by whoever passes near its floor spot,
//              dying away after. sway(time, x, { f, amp, kick, kf }, e): a prop's lean, its own slow sway (phase
//              from where it stands, so two never sway in step) plus a quick wobble when stirred.
//   grounded   shade(ctx, x, y, rx, { tone, a, flat }): the soft contact shadow under it, in the map's own shadow
//              tone (an rgb 'r,g,b'), so nothing floats. inkOf(hex): its outline colour, its own hue deepened, never
//              near-black (the soft-outline rule): piece(..., { out: inkOf(WOOD[3]) }).
//   all at once  stand(ctx, pc, x, y, { S, id, time, sway, shadow, cut }): planted, its shadow under it, swaying
//              and stirred by passers-by: a new prop starts grounded and alive instead of fixed afterwards.
//   shapes     soft(pts, r): a shape with rounded corners (never a point); curve(pts, closed): a smooth curve
//              through the midpoints, never overshooting; rng(seed): a repeatable random.
import { TAU, drawPiece, drawPieceRows } from './bossart/kit.js';
export { soft } from './glade/pieces.js';
export { curve } from './windycanyon/pieces.js';
export { rng } from './sproutvillage/ground.js';

// ---------- drawing ----------
export const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
export const at = (ctx, pc, x, y, r = 0) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  both(ctx, pc);
  ctx.restore();
};
// (planted: cut at the floor line, `cut` local, its body running on below it)
export const plant = (ctx, pc, x, y, r = 0, cut = 1) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  drawPieceRows(ctx, pc, 'line', 0, -1e5, cut);
  drawPieceRows(ctx, pc, 'fill', 0, -1e5, cut);
  ctx.restore();
};

// ---------- on screen ----------
export const vis = (cam, width, x0, x1) => x1 - cam.x > -80 && x0 - cam.x < width + 80;
export const visY = (cam, viewH, y0, y1) => y1 - cam.y > -80 && y0 - cam.y < viewH + 80;

// ---------- alive ----------
// What stirs when someone passes: each thing keeps a little energy, kicked up by whoever is within `r` of it on its
// floor (`band` px up or down), dying away at `fade` a second.
export function stirrer({ band = 44, fade = 1.5 } = {}) {
  const E = new Map();
  let movers = [];
  let last = 0;
  let dt = 0;
  return {
    tick(now, list) {
      dt = Math.min(0.1, Math.max(0, now - last));
      last = now;
      movers = list ?? [];
    },
    at(id, x, y, r = 48) {
      let near = 0;
      for (const m of movers) {
        if (Math.abs(m.y - y) > band) continue;
        near = Math.max(near, 1 - Math.abs(m.x - x) / r);
      }
      const e = Math.max((E.get(id) ?? 0) * Math.exp(-dt * fade), near);
      E.set(id, e);
      return e;
    },
    clear() {
      E.clear();
    },
  };
}
// A prop's lean: its own slow sway (f a second, amp radians; its phase from x) plus, stirred (e), a quick wobble.
export const sway = (time, x, { f = 0.9, amp = 0.02, kick = 0.05, kf = 9, phase = 0.01 } = {}, e = 0) => amp * Math.sin(time * f + x * phase) + kick * e * Math.sin(time * kf);

// ---------- grounded ----------
// The soft contact shadow under a prop (the Glade's, the Canyon's, the Terraces' and the Shrine's, each a copy in its
// own tone): `tone` 'r,g,b' the map's shadow colour, `flat` how squashed.
export function shade(ctx, x, y, rx, { tone = '70,56,96', a = 0.2, flat = 0.24 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, flat);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(${tone},${a})`);
  g.addColorStop(0.55, `rgba(${tone},${a * 0.6})`);
  g.addColorStop(1, `rgba(${tone},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
// A thing's outline colour from its own: the same hue, a little richer and deeper, but never darker than `floor`
// lightness (the soft-outline rule: soft ink in each thing's own tone, never near-black).
export function inkOf(hex, { deepen = 0.55, floor = 0.3 } = {}) {
  const n = parseInt(hex.slice(1, 7), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  const d = mx - mn;
  let h = 0;
  let s = 0;
  if (d) {
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  const L = Math.max(floor, l * deepen);
  // (a little less colourful than it looks, as a shaded edge is: never by HSL saturation, which calls a pale cream fully saturated and
  // would make its outline bright orange)
  void s;
  const S = Math.min(1, (d * 0.8 + 0.06) / Math.max(0.05, 1 - Math.abs(2 * L - 1)));
  const k = (m) => (m + h / 30) % 12;
  const A = S * Math.min(L, 1 - L);
  const f = (m) => Math.round(255 * (L - A * Math.max(-1, Math.min(k(m) - 3, 9 - k(m), 1))));
  return `#${[f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

// ---------- all at once ----------
// A prop standing on its floor: its shadow (shadow: { rx, tone, a } or false), planted (cut at `cut`), leaning by
// its own sway (sway: sway()'s options, or false for something that doesn't move) plus a wobble when someone passes
// (S: the map's stirrer, id: its name, r: how near counts). Returns how stirred it is, for anything else it moves.
export function stand(ctx, pc, x, y, { S = null, id = null, r = 48, time = 0, sway: sw = {}, shadow = false, cut = 1 } = {}) {
  if (shadow) shade(ctx, x, y, shadow.rx ?? 24, shadow);
  const e = S && id != null ? S.at(id, x, y, r) : 0;
  plant(ctx, pc, x, y, sw === false ? 0 : sway(time, x, sw, e), cut);
  return e;
}
