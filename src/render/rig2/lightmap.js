// Rig 2's map light (docs/rigging.md section 19, 2026-11-30): the light over a scene, drawn on canvases kept and
// reused, the light layer at a lower resolution (its light is soft, so nothing is lost and it costs a quarter).
//
//   const M = makeMapLight({ res: 0.5 });     one per scene view
//   M.layer(ctx, w, h, grade, lights, { floor })   the light layer: the hour's ambient multiplied over the scene
//                       (white = the art as drawn), each light's pool laid into it in its own colour with a smooth
//                       falloff (light.js falloff: the inverse square, softened and windowed); `floor` keeps the
//                       playfield readable however dark (the ambient never below that lightness)
//   M.layerOn(g, w, h, grade, lights, opts)   the same onto a layer with open parts that stay open (a near scene
//                       on its own canvas over the sky), then the hour's colour laid on softly (soft light, the
//                       game's hour-tint way), less inside the lights' pools
//   M.glow(ctx, lights, grade)    the warm air round each light (screen), kept low
//   M.bloom(ctx, sources)         a small soft halo on true light sources only (bulbs, flames, crystals,
//                                 lit panes), never on anything that doesn't give off light
//   veil(ctx, w, h, grade)        the weather's veil (snow's cool white lift, a mist)
//   blobShadow, groundAO, cornerAO, castShadow   soft shadows: under props and people, where things meet the
//                       ground and in corners (never so much that open ground goes dark), and a big thing's long
//                       shadow away from the light when the sun is low
//   fogBand, hazeOver   atmospheric depth: fog between parallax planes (mid scene, never over the playfield), a
//                       far layer's colours drawn toward the haze
//   shaft               a light shaft (through a window, leaves, a cave mouth): a soft beam, breathing slowly
// A light: { x, y, r (its reach, px), col, amt (its strength now: on-ness x flicker, 0..1), core } in screen px.
// Nothing here reads the clock: flicker and pulses come in through `amt` (light.js flicker, on the game's time).

import { falloff, rgba, mix, toLch, lchHex } from './light.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function canvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
// A radial falloff as a gradient (eight stops sampled from light.js's falloff), centred at x, y.
const STOPS = [0, 0.08, 0.18, 0.3, 0.44, 0.6, 0.78, 1];
export function pool(g, x, y, r, col, amt, core = r * 0.3, ry = r) {
  if (amt <= 0.004 || r <= 0) return;
  g.save();
  g.translate(x, y);
  g.scale(1, ry / r);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
  for (const u of STOPS) gr.addColorStop(u, rgba(col, clamp(amt * falloff(u * r, r, core), 0, 1)));
  g.fillStyle = gr;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
}

export function makeMapLight({ res = 0.5 } = {}) {
  let cv = null;
  function layer(ctx, w, h, grade, lights = [], { floor = 0.5, amb = null } = {}) {
    const W = Math.ceil(w * res);
    const H = Math.ceil(h * res);
    if (!cv) cv = canvas(W, H);
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    // (the ambient, never so dark the playfield stops reading)
    let a = amb ?? grade.amb;
    const [L, C, hu] = toLch(a);
    if (L < floor) a = lchHex([floor, C, hu]);
    g.fillStyle = a;
    g.fillRect(0, 0, W, H);
    g.setTransform(res, 0, 0, res, 0, 0);
    // Each light's pool in its own colour: laid over the ambient (so a warm lamp's pool is warm, not just
    // brighter), then a little added where pools overlap.
    for (const l of lights) pool(g, l.x, l.y, l.r, l.col, (l.amt ?? 1) * 0.92, l.core ?? l.r * 0.3, l.ry ?? l.r);
    g.globalCompositeOperation = 'lighter';
    for (const l of lights) pool(g, l.x, l.y, l.r * 0.8, l.col, (l.amt ?? 1) * 0.22, (l.core ?? l.r * 0.3) * 0.8, (l.ry ?? l.r) * 0.8);
    g.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(cv, 0, 0, W, H, 0, 0, w, h);
    ctx.restore();
  }
  // The same light laid onto a layer that has open (transparent) parts which must stay open (a near scene drawn
  // on its own canvas, its sky left clear for the sky and the far layers to keep their own light): the light is
  // cut to the layer's own shape first, then multiplied in.
  let full = null;
  function layerOn(g, w, h, grade, lights = [], opts = {}) {
    if (!full) full = canvas(w, h);
    if (full.width !== w || full.height !== h) {
      full.width = w;
      full.height = h;
    }
    const f = full.getContext('2d');
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.globalCompositeOperation = 'source-over';
    f.clearRect(0, 0, w, h);
    f.fillStyle = '#fff';
    f.fillRect(0, 0, w, h);
    layer(f, w, h, grade, lights, opts);
    f.globalCompositeOperation = 'destination-in';
    f.drawImage(g.canvas, 0, 0);
    f.globalCompositeOperation = 'source-over';
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.drawImage(full, 0, 0);
    g.restore();
    // The hour's colour, laid on softly (soft light keeps the art's own colours), less inside the lights' pools.
    if (grade.tintAmt > 0.01) {
      f.clearRect(0, 0, w, h);
      f.fillStyle = rgba(grade.tint, grade.tintAmt);
      f.fillRect(0, 0, w, h);
      f.globalCompositeOperation = 'destination-out';
      for (const l of lights) pool(f, l.x, l.y, l.r, '#000000', (l.amt ?? 1) * 0.8, l.core ?? l.r * 0.3, l.ry ?? l.r);
      f.globalCompositeOperation = 'destination-in';
      f.drawImage(g.canvas, 0, 0);
      f.globalCompositeOperation = 'source-over';
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'soft-light';
      g.drawImage(full, 0, 0);
      g.restore();
    }
  }
  // The warm air round each light, added softly over everything (kept low: a glow, not a fog).
  function glow(ctx, lights = [], grade = null, k = 1) {
    const night = grade?.night ?? 1;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'screen';
    for (const l of lights) {
      if (l.glow === false) continue;
      pool(ctx, l.x, l.y, l.r * 0.62, l.col, (l.amt ?? 1) * k * (0.12 + 0.2 * night) * (l.glowAmt ?? 1), l.r * 0.12, (l.ry ?? l.r) * 0.62);
    }
    ctx.restore();
  }
  // A small halo on each true light source (a bulb, a flame, a crystal, a lit pane): low, and never on anything
  // that doesn't give off light.
  function bloom(ctx, sources = [], k = 1) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    for (const s of sources) {
      const r = s.r;
      pool(ctx, s.x, s.y, r, s.col, clamp((s.amt ?? 1) * 0.28 * k, 0, 0.35), r * 0.1, s.ry ?? r);
    }
    ctx.restore();
  }
  return { layer, layerOn, glow, bloom, res };
}

// The weather's veil over a scene: a screen lift (snow's cool white, a dawn mist), from the grade.
export function veil(ctx, w, h, grade) {
  if (!(grade.liftAmt > 0.003)) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = rgba(grade.lift, grade.liftAmt);
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// ---------- Shadows ----------
// A soft blob shadow on the ground (under a prop, a barrel, a bench): its colour the hour's shadow colour, cool,
// never black; a tight core and a soft skirt.
export function blobShadow(ctx, x, y, rx, ry, col, amt) {
  if (amt <= 0.003) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, rgba(col, amt));
  gr.addColorStop(0.55, rgba(col, amt * 0.62));
  gr.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
// Where something meets the ground: a soft dark strip along its foot (x0..x1 at y), fading up `up` and out `out`
// along the ground; ambient occlusion, kept gentle.
export function groundAO(ctx, x0, x1, y, up, out, col, amt) {
  if (amt <= 0.003) return;
  ctx.save();
  let gr = ctx.createLinearGradient(0, y - up, 0, y);
  gr.addColorStop(0, rgba(col, 0));
  gr.addColorStop(1, rgba(col, amt * 0.7));
  ctx.fillStyle = gr;
  ctx.fillRect(x0, y - up, x1 - x0, up);
  gr = ctx.createLinearGradient(0, y, 0, y + out);
  gr.addColorStop(0, rgba(col, amt));
  gr.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.ellipse((x0 + x1) / 2, y, (x1 - x0) / 2 + out * 1.2, out, 0, 0, Math.PI);
  ctx.fill();
  ctx.restore();
}
// A corner (a wall meeting a wall or the floor): a soft dark strip on `side` ('left' | 'right' | 'up' | 'down') of
// the line, `w` wide.
export function cornerAO(ctx, x0, y0, x1, y1, w, side, col, amt) {
  if (amt <= 0.003) return;
  const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[side];
  ctx.save();
  const mx = side === 'left' || side === 'right' ? x0 : 0;
  const my = side === 'up' || side === 'down' ? y0 : 0;
  const gr = ctx.createLinearGradient(mx, my, mx + dx * w, my + dy * w);
  gr.addColorStop(0, rgba(col, amt));
  gr.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = gr;
  const xa = Math.min(x0, x1, x0 + dx * w);
  const ya = Math.min(y0, y1, y0 + dy * w);
  const xb = Math.max(x0, x1, x0 + dx * w);
  const yb = Math.max(y0, y1, y0 + dy * w);
  ctx.fillRect(xa, ya, xb - xa, yb - ya);
  ctx.restore();
}
// A big thing's cast shadow from the key light (upper left): its shape (drawn by `shape(g)` standing on (0, 0),
// up is -y) laid down along the ground to the right by `len` of its height and squashed flat, soft, in the
// shadow colour. Only for big things, only where it helps the picture.
export function castShadow(ctx, shape, x, y, len, col, amt, { squash = 0.22, blur = 3 } = {}) {
  if (amt <= 0.003 || len <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  // (a shear: what stands at height -v lands len * v to the right, flattened to squash)
  ctx.transform(1, 0, -len, squash, 0, 0);
  ctx.filter = `blur(${blur}px)`;
  ctx.fillStyle = rgba(col, amt);
  shape(ctx);
  ctx.restore();
}

// ---------- Depth ----------
// Fog between parallax planes: a soft horizontal band (x, y its middle, h tall), the haze's colour; mid scene,
// never over the playfield.
export function fogBand(ctx, x, y, w, h, col, amt) {
  if (amt <= 0.003) return;
  ctx.save();
  const gr = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  gr.addColorStop(0, rgba(col, 0));
  gr.addColorStop(0.5, rgba(col, amt));
  gr.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = gr;
  ctx.fillRect(x, y - h / 2, w, h);
  ctx.restore();
}
// A far layer drawn toward the haze: whatever was drawn into g (its own layer canvas) gets the fog's colour over
// it at `amt`, its contrast lowered with it (atop: only where it's drawn).
export function hazeOver(g, w, h, col, amt) {
  if (amt <= 0.003) return;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = rgba(col, clamp(amt, 0, 0.92));
  g.fillRect(0, 0, w, h);
  g.restore();
}

// ---------- Shafts ----------
// A light shaft from (x0, y0) (the opening, w0 wide) to (x1, y1) (where it lands, w1 wide): a soft beam added over
// the scene, brightest at the opening, fading as it falls; its edges feathered.
export function shaft(ctx, x0, y0, x1, y1, w0, w1, col, amt) {
  if (amt <= 0.003) return;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const n = Math.hypot(dx, dy) || 1;
  const nx = -dy / n;
  const ny = dx / n;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  // (three overlapping beams, each a little wider and fainter: a soft edge without a blur)
  for (const [k, a] of [[0.55, 0.5], [0.8, 0.32], [1.05, 0.18]]) {
    const gr = ctx.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, rgba(col, amt * a));
    gr.addColorStop(0.65, rgba(col, amt * a * 0.45));
    gr.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(x0 + nx * w0 * k * 0.5, y0 + ny * w0 * k * 0.5);
    ctx.lineTo(x1 + nx * w1 * k * 0.5, y1 + ny * w1 * k * 0.5);
    ctx.lineTo(x1 - nx * w1 * k * 0.5, y1 - ny * w1 * k * 0.5);
    ctx.lineTo(x0 - nx * w0 * k * 0.5, y0 - ny * w0 * k * 0.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// The colour a lit window pane glows (warm, a little richer when it's darker outside).
export const paneGlow = (grade, warm = '#ffd38a') => mix(warm, '#ffb070', 0.25 * (grade?.night ?? 1));
