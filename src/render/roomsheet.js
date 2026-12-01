// Rooms dressed in Tengu Studio (docs/studio.md; data/rooms/): a room's own placed pieces, lights and life,
// drawn in three passes of the game's own drawing (render/scenery.js):
//   back   on the wall, right after the room's painted back (behind its own props)
//   mid    over its platforms and props, behind everyone; then its light: soft shade where the room falls
//          dark, warm and cool pools round everything that gives light
//   front  in front of everyone: the foreground frame, light shafts, dust drifting in the light
// Every piece is painted once into a cached picture (render/bossart/kit.js piece; keyed by its settings,
// never by time), so a dressed room costs a few picture draws a frame; its life (a sway, a flicker, dust)
// only moves those pictures or draws a few soft dots. A room with no dressing costs nothing.
import { drawMadeFx } from './madefx.js';
import { MADE_FX } from '../data/fx/index.js';
import { ROOMS } from '../data/rooms/index.js';
import { PIECE_KINDS, paramsOf } from './roompieces/index.js';
import { piece, drawPiece, rgba } from './bossart/kit.js';

const DEG = Math.PI / 180;
export const sheetOf = (map) => (map ? ROOMS[map.id] ?? null : null);

// A stable key for a piece's settings (numbers to 3 places), so equal settings share one picture.
function keyOf(p) {
  return Object.keys(p)
    .sort()
    .map((k) => `${k}=${typeof p[k] === 'number' ? Math.round(p[k] * 1000) / 1000 : p[k]}`)
    .join('&');
}
// The cached picture of a placed item.
export function itemPiece(it) {
  const def = PIECE_KINDS[it.piece];
  if (!def) return null;
  const p = paramsOf(def, it.p);
  return piece(`rp:${it.piece}:${keyOf(p)}`, def.box(p), (P) => def.build(P, p), { out: def.ink?.(p) ?? '#4a2c22', lw: def.lw ?? 1.2 });
}
// An item's bounds in the room: [x0, y0, x1, y1] (rotation ignored: generous enough to pick and cull by).
export function itemBounds(it) {
  const def = PIECE_KINDS[it.piece];
  if (!def) return [it.x - 8, it.y - 8, it.x + 8, it.y + 8];
  const [a, b, c, d] = def.box(paramsOf(def, it.p));
  const s = it.s ?? 1;
  const xs = it.flip ? [-c * s, -a * s] : [a * s, c * s];
  return [it.x + Math.min(...xs), it.y + b * s, it.x + Math.max(...xs), it.y + d * s];
}
// An item's sway (a hung thing, in degrees), keyed by where it hangs so a row of them never swings in step.
const swayOf = (it, t) => (it.sway ? Math.sin(t * (it.swaySpeed ?? 0.8) + it.x * 0.017 + it.y * 0.011) * it.sway * DEG : 0);

// One placed item at its spot (also the studio's previews: a kit being put down, kit pictures).
export function drawItem(ctx, it, t) {
  const pc = itemPiece(it);
  if (!pc) return;
  ctx.save();
  ctx.translate(it.x, it.y);
  // (`spin`: degrees a second, a wheel turning: the cached picture rotated, never repainted)
  const r = (it.rot ?? 0) * DEG + swayOf(it, t) + (it.spin ? (t * it.spin * DEG) % (Math.PI * 2) : 0);
  if (r) ctx.rotate(r);
  const s = it.s ?? 1;
  ctx.scale(it.flip ? -s : s, s);
  if (it.alpha != null) ctx.globalAlpha *= it.alpha;
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  const def = PIECE_KINDS[it.piece];
  if (def.live) def.live(ctx, paramsOf(def, it.p), t, it);
  ctx.restore();
}

// Every light in the room now: its own light items and the glow of every piece that gives light, in the room's
// coordinates: [{ x, y, r, c, k, kind, ... }].
export function roomLights(map, t = 0) {
  const sh = sheetOf(map);
  if (!sh) return [];
  const out = [];
  // (`_off`: hidden in the studio only, never saved)
  for (const L of sh.lights ?? []) if (!L.hidden && !L._off) out.push(L);
  for (const layer of ['back', 'mid', 'front']) {
    for (const it of sh.layers?.[layer] ?? []) {
      const def = PIECE_KINDS[it.piece];
      if (it.hidden || it._off || !def?.glow) continue;
      const s = it.s ?? 1;
      for (const g of def.glow(paramsOf(def, it.p))) out.push({ kind: 'pool', ...g, x: it.x + (it.flip ? -g.x : g.x) * s, y: it.y + g.y * s, r: g.r * s, from: it.id });
    }
  }
  return out;
}
const flickerOf = (L, t) => (L.flicker ? 1 - L.flicker * 0.5 * (1 + Math.sin(t * 7.3 + L.x * 0.37) * Math.sin(t * 3.1 + L.y * 0.21)) * 0.5 : 1);

function drawPoolLight(ctx, L, t) {
  const k = (L.k ?? 0.5) * flickerOf(L, t);
  if (k <= 0.005) return;
  const g = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
  g.addColorStop(0, rgba(L.c ?? '#ffd090', k));
  g.addColorStop(0.35, rgba(L.c ?? '#ffd090', k * 0.45));
  g.addColorStop(1, rgba(L.c ?? '#ffd090', 0));
  ctx.fillStyle = g;
  ctx.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
}
function drawShade(ctx, L) {
  const w = L.w ?? L.r * 2;
  const h = L.h ?? L.r * 2;
  ctx.save();
  ctx.translate(L.x, L.y);
  ctx.scale(w / 2, h / 2);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, rgba(L.c ?? '#140c1c', L.k ?? 0.4));
  g.addColorStop(0.6, rgba(L.c ?? '#140c1c', (L.k ?? 0.4) * 0.6));
  g.addColorStop(1, rgba(L.c ?? '#140c1c', 0));
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}
// A shaft of light from (x, y) down along `angle` (degrees from straight down), `len` long, `w` wide at its
// source widening as it goes; three soft layers for a soft edge (no blur filter: cheap every frame).
function drawShaft(ctx, L, t) {
  const len = L.len ?? 240;
  const w0 = L.w ?? 60;
  const w1 = w0 * (L.spread ?? 1.7);
  const a = (L.angle ?? 0) * DEG;
  const dx = Math.sin(a) * len;
  const dy = Math.cos(a) * len;
  const k = (L.k ?? 0.25) * flickerOf(L, t);
  const nx = Math.cos(a);
  const ny = -Math.sin(a);
  for (const [f, ka] of [[1, 0.35], [0.72, 0.4], [0.45, 0.45]]) {
    const g = ctx.createLinearGradient(L.x, L.y, L.x + dx, L.y + dy);
    g.addColorStop(0, rgba(L.c ?? '#d8d4ff', k * ka));
    g.addColorStop(0.65, rgba(L.c ?? '#d8d4ff', k * ka * 0.5));
    g.addColorStop(1, rgba(L.c ?? '#d8d4ff', 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(L.x - nx * (w0 / 2) * f, L.y - ny * (w0 / 2) * f);
    ctx.lineTo(L.x + nx * (w0 / 2) * f, L.y + ny * (w0 / 2) * f);
    ctx.lineTo(L.x + dx + nx * (w1 / 2) * f, L.y + dy + ny * (w1 / 2) * f);
    ctx.lineTo(L.x + dx - nx * (w1 / 2) * f, L.y + dy - ny * (w1 / 2) * f);
    ctx.closePath();
    ctx.fill();
  }
}

// Dust drifting in a light: `n` soft motes in a box, each on its own slow loop (positions from the clock, no
// state kept), twinkling as they turn through the light.
let MOTE = null;
function moteSprite() {
  if (MOTE || typeof document === 'undefined') return MOTE;
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(8, 8, 0, 8, 8, 8);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.4, 'rgba(255,255,255,0.55)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 16, 16);
  MOTE = c;
  return c;
}
function drawMotes(ctx, L, t) {
  const spr = moteSprite();
  if (!spr) return;
  const n = L.n ?? 14;
  const size = L.size ?? 2.2;
  const sp = L.speed ?? 1;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const h1 = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
    const h2 = Math.sin(i * 78.233 + 1.7) * 12543.13;
    const fx = h1 - Math.floor(h1);
    const fy = h2 - Math.floor(h2);
    const per = 9 + fx * 7;
    const u = (((t * sp) / per + fy) % 1 + 1) % 1;
    const x = L.x + ((fx + Math.sin(t * 0.21 * sp + i) * 0.06 + 1) % 1) * L.w;
    const y = L.y + L.h * (1 - u);
    const tw = 0.35 + 0.65 * Math.max(0, Math.sin(t * (0.9 + fx) + i * 2.1));
    const a = (L.k ?? 0.7) * tw * Math.sin(Math.PI * u);
    if (a < 0.02) continue;
    ctx.globalAlpha = a;
    const s = size * (0.6 + fy * 0.8);
    ctx.drawImage(spr, x - s, y - s, s * 2, s * 2);
  }
  ctx.restore();
  if (L.c) {
    // (a tint over the motes' own white, kept cheap: none by default)
  }
}

// One pass of a room's dressing (back, mid or front), in the game's screen space with the camera at `cam`.
export function drawRoomPass(ctx, map, cam, width, height, time, pass) {
  const sh = sheetOf(map);
  if (!sh) return;
  const list = sh.layers?.[pass] ?? [];
  const x0 = cam.x - 60;
  const x1 = cam.x + width + 60;
  const y0 = cam.y - 60;
  const y1 = cam.y + (height || 400) + 60;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const it of list) {
    if (it.hidden || it._off) continue;
    const [a, b, c, d] = itemBounds(it);
    if (c < x0 || a > x1 || d < y0 || b > y1) continue;
    drawItem(ctx, it, time);
  }
  if (pass === 'mid') {
    const lights = roomLights(map, time);
    for (const L of lights) if (L.kind === 'shade') drawShade(ctx, L);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const L of lights) if (L.kind === 'pool' && L.x + L.r > x0 && L.x - L.r < x1) drawPoolLight(ctx, L, time);
    ctx.restore();
  }
  if (pass === 'front') {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const L of roomLights(map, time)) if (L.kind === 'shaft') drawShaft(ctx, L, time);
    ctx.restore();
    for (const L of sh.life ?? []) if (!L.hidden && !L._off && L.kind === 'motes' && L.x + L.w > x0 && L.x < x1) drawMotes(ctx, L, time);
    // (an ambient effect from the art library looping over the room: fireflies, falling leaves, mist... `fx` is a game
    // effect, data/fx; it plays on the room's own clock, so it costs only its own drawing)
    for (const L of sh.life ?? []) {
      if (L.hidden || L._off || L.kind !== 'ambient' || !MADE_FX[L.fx]) continue;
      const dur = MADE_FX[L.fx].dur ?? 4;
      ctx.save();
      ctx.globalAlpha *= L.k ?? 1;
      drawMadeFx(ctx, { id: L.fx, t: ((time + (L.phase ?? 0)) % dur + dur) % dur }, L.x, L.y);
      ctx.restore();
    }
  }
  ctx.restore();
}

// The room's light pools for the game's light pass (render/post.js drawPools lifts its shade round them), in
// screen space.
export function roomLightHoles(map, cam) {
  const sh = sheetOf(map);
  if (!sh) return [];
  return roomLights(map)
    .filter((L) => L.kind === 'pool')
    .map((L) => ({ x: L.x - cam.x, y: L.y - cam.y, r: L.r, c: L.c, k: Math.min(1, (L.k ?? 0.5) * 1.4) }));
}
