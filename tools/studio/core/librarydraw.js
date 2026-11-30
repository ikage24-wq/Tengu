// The Library tool's drawing (docs/library.md): everything in the art library drawn the way the game will draw it.
//   props        painted by the game's own painter (render/roompieces/made.js) into cached pictures, in their
//                theme's colours, any colour variation, a moving part apart from the rest (Rig 2's props toolkit
//                moves it: core/librarymove.js)
//   backgrounds  a window on a background set: its sky at an hour (sun, moon, stars), its layers far to near as
//                repeating tiles scrolling at their own speeds (parallax), each faded toward the sky by its depth and
//                lit by the hour, fog between them, lights at dusk and night, the dark foreground framing it; any season
//   effects      played by the game's own effect painter (render/madefx.js) at any moment of their time
// Light on the machine: every picture is painted once and kept (a background's tiles per hour and size), then only
// drawn; nothing is painted per frame.
import { RAMP } from '../../../src/render/roompieces/paint.js';
import { madePiece, boundsOf, outlineOf } from '../../../src/render/roompieces/made.js';
import { paramsOf } from '../../../src/render/roompieces/index.js';
import { piece, drawPiece, forgetPieces } from '../../../src/render/bossart/kit.js';
import { drawMadeFx } from '../../../src/render/madefx.js';
import { studioNames, studioRamp, renameRamps, bgIn, skyAt, hazeOf, hourLight, mixHex } from './library.js';

const TAU = Math.PI * 2;
const rgba = (hex, a) => {
  const n = parseInt(String(hex).slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
};
// (a steady scatter: the same stars every time)
const hash = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

let VER = 1;
const PICS = new Map();
// Lets the painter know a theme's own ramps (by their studio names: two themes may share a ramp's name).
export function usePalette(theme, palette) {
  for (const [k, v] of Object.entries(palette)) RAMP[studioRamp(theme, k)] = v;
}
// Forgets every library picture (a theme loaded again, or the tool closed): they're painted again when next drawn.
export function forgetLibrary() {
  forgetPieces('lib:');
  PICS.clear();
  VER++;
}
const rampName = (theme, palette, n) => (n && palette[n] ? studioRamp(theme, n) : n);

// A prop's cached picture: { pc, box, glow, data }. `a`, `b`: a colour variation (its material and accent, a theme
// ramp or the game's); `part`: 'all', or 'still' / 'moving' for a prop whose moving part (moves.parts) is drawn apart.
export function propPic(prop, theme, palette, { a = null, b = null, part = 'all' } = {}) {
  const key = `lib:${VER}:${theme}:${prop.id}:${a ?? ''}:${b ?? ''}:${part}`;
  const had = PICS.get(key);
  if (had) return had;
  let data = renameRamps(prop, studioNames(prop, theme, palette));
  if (part !== 'all') {
    const moving = new Set(prop.moves?.parts ?? []);
    data = { ...data, shapes: data.shapes.filter((s) => (part === 'moving') === moving.has(s.id)) };
    if (part === 'moving') delete data.contact;
  }
  const def = madePiece({ ...data, id: key });
  const p = paramsOf(def, { ...(a ? { a: rampName(theme, palette, a) } : {}), ...(b ? { b: rampName(theme, palette, b) } : {}) });
  const box = def.box(p);
  const pc = piece(key, box, (P) => def.build(P, p), { out: def.ink(p), lw: def.lw });
  const out = { pc, box, glow: part === 'moving' ? [] : data.glow ?? [], data };
  PICS.set(key, out);
  return out;
}
export function drawPic(ctx, pic) {
  drawPiece(ctx, pic.pc, 'line');
  drawPiece(ctx, pic.pc, 'fill');
}
// The light a lit prop gives off, as a soft glow (the room's light pool, in the game).
export function drawGlow(ctx, glow, k = 1) {
  if (!glow?.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const g of glow) {
    const r = (g.r ?? 50) * 0.55;
    const gr = ctx.createRadialGradient(g.x ?? 0, g.y ?? 0, 0, g.x ?? 0, g.y ?? 0, r);
    gr.addColorStop(0, rgba(g.c ?? '#ffc878', Math.min(1, (g.k ?? 0.3) * k)));
    gr.addColorStop(1, rgba(g.c ?? '#ffc878', 0));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(g.x ?? 0, g.y ?? 0, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
// The backdrops a prop is shown on (as the Art tool's): a dusk room, a light wall, night, plain grey.
export const BACKS = { dusk: '#2a1f38', day: '#e9dfcf', night: '#16132a', plain: '#6e6478' };
// A prop as a little picture (for the panel): fitted into w x h on a backdrop, at most `max` times its size.
export function propThumb(prop, theme, palette, { a, b, w = 96, h = 84, back = 'dusk', max = 3 } = {}) {
  const pic = propPic(prop, theme, palette, { a, b });
  const [x0, y0, x1, y1] = pic.box;
  const c = canvas(w, h);
  const g = c.getContext('2d');
  g.fillStyle = BACKS[back] ?? back;
  g.fillRect(0, 0, w, h);
  const k = Math.min(max, (w - 8) / (x1 - x0), (h - 8) / (y1 - y0));
  g.setTransform(k, 0, 0, k, w / 2 - ((x0 + x1) / 2) * k, h / 2 - ((y0 + y1) / 2) * k);
  if (back === 'night' || back === 'dusk') drawGlow(g, pic.glow, 0.8);
  drawPic(g, pic);
  return c;
}

// ---------- backgrounds ----------
// Where the sun (or moon) sits at each hour, as parts of the window.
const SUN_AT = { dawn: [0.18, 0.66], day: [0.72, 0.16], golden: [0.84, 0.5], dusk: [0.5, 0.78], night: [0.78, 0.2] };
// A background set's painter: `draw(ctx, x, y, { hour, season, camX, time, res, w, h })` draws its window (640 x 360
// game px unless w, h say otherwise) at (x, y) in the current units. Tiles are painted once per hour, season and
// size (`res`: canvas pixels per game pixel) and kept. Layers are lit from straight above unless they say otherwise
// (`light`): a strip as wide as its tile is then shaded the same at both ends, so the tiles meet without a seam.
export function bgPainter(bg, theme, palette) {
  const tiles = new Map();
  const tile = (layer, look, hour, res, sky, fg) => {
    const key = `${look.season}:${hour}:${res}:${layer.id}`;
    if (tiles.has(key)) return tiles.get(key);
    const pkey = `lib:${VER}:bg:${theme}:${bg.id}:${look.season}:${layer.id}`;
    // (a strip as wide as the tile: its cut ends pushed out 3 px so each copy overlaps the next, never a hairline gap
    // where tiles meet, and painted without its rim stroke, which would run down the cut ends; its top is still lit
    // by its body light)
    const TW = layer.w ?? 640;
    const shapes = layer.shapes.map((s) => {
      if (s.type === 'line' || !s.pts || s.mirror) return s;
      const [a, , b] = boundsOf(outlineOf(s));
      if (b - a < TW * 0.95) return s;
      return { ...s, rim: 0, pts: s.pts.map(([x, y]) => [x <= a + 0.5 ? x - 3 : x >= b - 0.5 ? x + 3 : x, y]) };
    });
    const data = renameRamps({ main: layer.main ?? 'stone', accent: layer.accent ?? 'cream', light: layer.light ?? bg.light ?? -90, shapes }, studioNames({ main: layer.main, accent: layer.accent, shapes: layer.shapes }, theme, palette));
    const def = madePiece({ ...data, id: pkey });
    const p = paramsOf(def, {});
    const box = def.box(p);
    const pc = piece(pkey, box, (P) => def.build(P, p), { out: def.ink(p), lw: def.lw });
    const W = layer.w ?? 640;
    const top = box[1];
    const H = box[3] - top;
    const c = canvas(W * res, H * res);
    const g = c.getContext('2d');
    // (the picture three times, a tile apart, so a shape over either end comes round again: it repeats seamlessly;
    // every copy's ink first, then every copy's fill, so a strip's own ends never show a line where tiles meet)
    const ink = Number.isFinite(layer.ink) ? Math.max(0, Math.min(1, layer.ink)) : fg ? 0.6 : Math.max(0, Math.min(1, (layer.depth ?? 0.5) * 1.2 - 0.1));
    if (ink > 0.02) {
      g.globalAlpha = ink;
      for (const off of [-W, 0, W]) {
        g.setTransform(res, 0, 0, res, off * res, -top * res);
        drawPiece(g, pc, 'line');
      }
      g.globalAlpha = 1;
    }
    for (const off of [-W, 0, W]) {
      g.setTransform(res, 0, 0, res, off * res, -top * res);
      drawPiece(g, pc, 'fill');
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    // farther layers fade toward the sky (the air between); the foreground darkens to a silhouette
    const air = mixHex(sky.stops[Math.floor(sky.stops.length / 2)][1], sky.stops[sky.stops.length - 1][1], 0.5);
    const hz = fg ? 0 : hazeOf(layer);
    if (hz > 0) {
      g.fillStyle = rgba(air, Math.min(0.85, hz));
      g.fillRect(0, 0, c.width, c.height);
    }
    const L = hourLight(look, hour);
    if (L.tint) {
      g.fillStyle = rgba(L.tint, Math.min(0.85, L.k * (fg ? 1.3 : 1)));
      g.fillRect(0, 0, c.width, c.height);
    }
    if (fg) {
      g.fillStyle = rgba(mixHex(sky.stops[0][1], '#2a1f40', 0.6), 0.35);
      g.fillRect(0, 0, c.width, c.height);
    }
    // its lights at this hour (a window glowing at dusk), on top
    g.globalCompositeOperation = 'lighter';
    for (const lt of L.lamps.filter((q) => q.layer === layer.id)) {
      for (const off of [-W, 0, W]) {
        const lx = (lt.x + off) * res;
        const ly = (lt.y - top) * res;
        const r = (lt.r ?? 20) * res;
        const gr = g.createRadialGradient(lx, ly, 0, lx, ly, r);
        gr.addColorStop(0, rgba(lt.c ?? '#ffd890', Math.min(1, lt.k ?? 0.4)));
        gr.addColorStop(0.35, rgba(lt.c ?? '#ffd890', Math.min(1, (lt.k ?? 0.4) * 0.45)));
        gr.addColorStop(1, rgba(lt.c ?? '#ffd890', 0));
        g.fillStyle = gr;
        g.fillRect(lx - r, ly - r, r * 2, r * 2);
      }
    }
    g.globalCompositeOperation = 'source-over';
    forgetPieces(pkey);
    const t = { c, top, W, H };
    tiles.set(key, t);
    return t;
  };
  const looks = new Map();
  const lookIn = (season) => {
    if (!looks.has(season)) looks.set(season, { ...bgIn(bg, season), season });
    return looks.get(season);
  };
  return {
    bg,
    draw(ctx, x, y, { hour = 'day', season = 'all', camX = 0, time = 0, res = 2, w = 640, h = 360, guide = false } = {}) {
      const look = lookIn(season);
      const sky = skyAt(look, hour);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.translate(x, y);
      // the sky: its colours top to horizon, the sun's soft glow (or the moon), stars at night
      const gr = ctx.createLinearGradient(0, 0, 0, h);
      for (const [t, c] of sky.stops) gr.addColorStop(Math.max(0, Math.min(1, t)), c);
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, w, h);
      const disc0 = sky.moon ?? sky.sun;
      const glowC = disc0?.c;
      // (where it is: the set's own place, in parts of the view (or px), else where the tool puts each hour's sun)
      const at = (v, d, len) => (Number.isFinite(v) ? (Math.abs(v) <= 1.5 ? v : v / len) : d);
      const sx = at(disc0?.x, (SUN_AT[hour] ?? SUN_AT.day)[0], w);
      const sy = at(disc0?.y, (SUN_AT[hour] ?? SUN_AT.day)[1], h);
      if (glowC) {
        const R = Number.isFinite(disc0.r) ? disc0.r : hour === 'night' ? 13 : 22;
        const halo = ctx.createRadialGradient(sx * w, sy * h, 0, sx * w, sy * h, R * 4.5);
        halo.addColorStop(0, rgba(glowC, hour === 'night' ? 0.45 : 0.7));
        halo.addColorStop(0.3, rgba(glowC, 0.22));
        halo.addColorStop(1, rgba(glowC, 0));
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);
        const disc = ctx.createRadialGradient(sx * w - R * 0.25, sy * h - R * 0.25, 0, sx * w, sy * h, R);
        disc.addColorStop(0, rgba('#ffffff', 0.95));
        disc.addColorStop(0.7, rgba(glowC, 0.85));
        disc.addColorStop(1, rgba(glowC, 0));
        ctx.fillStyle = disc;
        ctx.beginPath();
        ctx.arc(sx * w, sy * h, R, 0, TAU);
        ctx.fill();
      }
      if (sky.stars) {
        for (let i = 0; i < Math.min(80, sky.stars); i++) {
          const px = hash(i) * w;
          const py = hash(i + 50) * h * 0.55;
          const tw = 0.55 + 0.45 * Math.sin(time * 1.6 + i * 1.7);
          const r = (0.9 + hash(i + 90) * 1.4) * (0.75 + tw * 0.35);
          ctx.fillStyle = rgba('#fff6e0', 0.5 + tw * 0.4);
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4;
            const d = k % 2 ? r * 0.32 : r * 1.6;
            ctx[k ? 'lineTo' : 'moveTo'](px + Math.cos(a) * d, py + Math.sin(a) * d);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
      // the layers, far to near, each scrolling at its own speed; fog after the layer it rises from
      const strip = (l, fg) => {
        const t = tile(l, look, hour, res, sky, fg);
        const off = -((((camX * (l.scroll ?? 0.5)) % t.W) + t.W) % t.W);
        for (let px = off; px < w; px += t.W) ctx.drawImage(t.c, px, (l.y ?? 300) + t.top, t.W, t.H);
      };
      for (const l of look.layers) {
        strip(l, false);
        for (const f of look.fog ?? []) {
          const after = Array.isArray(f.between) ? f.between[0] : f.after ?? f.between;
          if (after !== l.id) continue;
          const col = hour === 'night' || hour === 'dusk' ? mixHex(f.colour ?? f.color ?? '#ffffff', sky.stops[sky.stops.length - 1][1], 0.6) : f.colour ?? f.color ?? '#ffffff';
          // (a soft band: its own place and height when the set says, else rising from the layer's foot)
          const y0 = Number.isFinite(f.y) ? f.y - (f.h ?? 40) / 2 : (l.y ?? 300) - 44;
          const fh = Number.isFinite(f.y) ? f.h ?? 40 : 78;
          const fg2 = ctx.createLinearGradient(0, y0, 0, y0 + fh);
          fg2.addColorStop(0, rgba(col, 0));
          fg2.addColorStop(Number.isFinite(f.y) ? 0.5 : 0.62, rgba(col, f.alpha ?? 0.3));
          fg2.addColorStop(1, rgba(col, 0));
          ctx.fillStyle = fg2;
          ctx.fillRect(0, y0, w, fh);
        }
      }
      const HL = hourLight(look, hour);
      if (HL.glow && HL.ga > 0) {
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = rgba(HL.glow, Math.min(0.6, HL.ga));
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
      }
      const gk = hour === 'night' ? 1 : hour === 'dusk' ? 0.55 : 0;
      if (gk > 0 && (look.glows ?? []).length) {
        ctx.globalCompositeOperation = 'lighter';
        for (const [i, q] of look.glows.entries()) {
          // (soft: a small bright heart in a faint halo, breathing a little)
          const r = (q.r ?? 8) * 0.8 * (1 + 0.12 * Math.sin(time * 2 + i * 1.3));
          const g3 = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r * 1.6);
          g3.addColorStop(0, rgba(q.c ?? '#fff4a8', 0.62 * gk));
          g3.addColorStop(0.18, rgba(q.c ?? '#fff4a8', 0.32 * gk));
          g3.addColorStop(1, rgba(q.c ?? '#fff4a8', 0));
          ctx.fillStyle = g3;
          ctx.fillRect(q.x - r * 1.6, q.y - r * 1.6, r * 3.2, r * 3.2);
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      if (guide) {
        // (where the play happens: the hero's floor, a soft line)
        ctx.strokeStyle = 'rgba(255,240,220,0.35)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, h - 40);
        ctx.lineTo(w, h - 40);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      for (const l of look.foreground) strip(l, true);
      ctx.restore();
    },
    forget() {
      tiles.clear();
      looks.clear();
    },
  };
}

// ---------- effects ----------
// An effect at a moment of its time (looping: `t` wraps round its length), at (x, y), facing `dir`.
export function drawFx(ctx, fx, t, x, y, dir = 1) {
  const dur = Math.max(0.05, fx.dur ?? 1);
  drawMadeFx(ctx, { data: fx, t: ((t % (dur + 0.35)) + dur + 0.35) % (dur + 0.35), dir }, x, y);
}
// How long it takes to draw at its busiest (ms), as the Effects tool measures it.
export function fxCost(fx) {
  const c = canvas(640, 360);
  const g = c.getContext('2d');
  let worst = 0;
  for (let i = 1; i <= 6; i++) {
    const f = { data: fx, t: ((fx.dur ?? 1) * i) / 7, dir: 1 };
    for (let k = 0; k < 2; k++) drawMadeFx(g, f, 320, 220);
    const t0 = performance.now();
    for (let k = 0; k < 10; k++) drawMadeFx(g, f, 320, 220);
    worst = Math.max(worst, (performance.now() - t0) / 10);
  }
  return worst;
}
export { canvas, rgba };
