// Plays the effect sprite strips (Tengu's own effect art, assets/fx/; the list is fx-sheets.js).
// Effects are built from these frames rather than drawn shapes (CLAUDE.md): `fxSprite` draws one
// frame of a strip at a point, picked by progress `p` (0-1, the whole animation over the effect's
// life) or by time `t` (seconds, at the strip's own rate; looping strips wrap). The strips are drawn
// in HD with a soft glow (`d` strip pixels per game pixel) and shown smoothed, and between two
// drawings the next one fades in over the last, so effects flow instead of stepping.

import { FX_SHEETS } from './fx-sheets.js';
import { FX_GROUPS } from './fx-groups.js';
import { gfx } from './pixel.js';

const images = {};
const LISTED = new Set(Object.values(FX_GROUPS).flat());
function load(name) {
  if (!images[name]) {
    // (A strip the list doesn't name still loads, late: say so, so the list gets it. tools/fx-groups.mjs)
    if (!LISTED.has(name)) console.warn(`Effect strip ${name} is not in render/fx-groups.js: run node tools/fx-groups.mjs`);
    const img = new Image();
    images[name] = img;
    img.ready = new Promise((done) => { img.onload = img.onerror = done; });
    img.src = new URL(`../../assets/fx/${name}.png`, import.meta.url).href;
  }
  return images[name];
}
function image(name) {
  if (typeof Image === 'undefined') return null;
  const img = load(name);
  return img.complete && img.naturalWidth ? img : null;
}

// Only the strips the game draws are loaded (render/fx-groups.js, made by tools/fx-groups.mjs from
// the code; engine upgrade 10, 2026-12-13): before, all 433 strips (436 MB) loaded at start, most
// of them art from the retired paths that nothing draws any more. A group loads all at once.
const groups = {};
export function loadFxGroup(group) {
  if (typeof Image === 'undefined') return Promise.resolve();
  return (groups[group] ??= Promise.all(FX_GROUPS[group].map((n) => load(n).ready)));
}

// At start: the fight's own strips first (every job's, the monsters' and the maps'), so the first
// use of an effect never shows a blank frame; then the two-person bosses', the story scenes' and
// the auras', one group after another.
export function preloadFxSprites() {
  const [first, ...rest] = Object.keys(FX_GROUPS);
  rest.reduce((after, g) => after.then(() => loadFxGroup(g)), loadFxGroup(first));
}

// A big version ({ of, k }) plays its effect's strip k times larger.
function sheetOf(name) {
  const s = FX_SHEETS[name];
  return s?.of ? { name: s.of, s: FX_SHEETS[s.of], k: s.k } : { name, s, k: 1 };
}

// Where a strip is at progress `p` or time `t`, in frames (with the fraction toward the next).
function framePos(s, { p, t } = {}) {
  if (t != null) {
    const f = t * s.fps;
    return s.loop ? ((f % s.n) + s.n) % s.n : Math.min(s.n - 1, Math.max(0, f));
  }
  return Math.min(s.n - 1, Math.max(0, (p ?? 0) * s.n));
}

// Draws a strip's frame with its pivot at (x, y). `scale` (1 = the effect's own size), `flip`
// mirrors it (face the other way), `rot` turns it (radians), `alpha` fades it, `sx`/`sy` stretch
// it. A `frame` picks one drawing and holds it; otherwise the next drawing blends in as the
// effect moves toward it.
// A mark on a monster rides on it (knocked back, thrown up, or as it falls), from where it was hit.
export const onMob = (f, x, y) => (f.mob ? [x + (f.mob.x - f.x), y + (f.mob.y - (f.mob.air ?? 0)) - f.y] : [x, y]);

export function fxSprite(ctx, name, x, y, { p, t, frame, next: then, scale = 1, flip = false, rot = 0, alpha = 1, sx = 1, sy = 1 } = {}) {
  const { name: strip, s, k: big } = sheetOf(name);
  const img = s && image(strip);
  if (!img || alpha <= 0) return false;
  // The strips carry their own glow: the screen's glow pass leaves them out.
  if (gfx.glowPass) return true;
  const pos = frame ?? framePos(s, { p, t });
  if (pos < 0) return false;
  const f = Math.floor(pos);
  const k = (scale * big) / s.d;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const a = ctx.globalAlpha * Math.min(1, alpha);
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale((flip ? -k : k) * sx, k * sy);
  // The in-between: both drawings full for the middle of the step, each fading at its own end. A
  // fractional `frame` with `next` given blends too (a loop inside part of a strip).
  const next = then ?? (s.loop ? (f + 1) % s.n : f + 1);
  const frac = (frame == null || then != null) && next < s.n ? pos - f : 0;
  ctx.globalAlpha = a * Math.min(1, 2 * (1 - frac));
  ctx.drawImage(img, f * s.w, 0, s.w, s.h, -s.px, -s.py, s.w, s.h);
  if (frac > 0) {
    ctx.globalAlpha = a * Math.min(1, 2 * frac);
    ctx.drawImage(img, next * s.w, 0, s.w, s.h, -s.px, -s.py, s.w, s.h);
  }
  ctx.restore();
  return true;
}
