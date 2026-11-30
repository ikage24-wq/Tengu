// The Towns and homes pack's effects (docs/library.md, "A library effect"): the homely ambients that loop (chimney
// smoke, steam off a cup or a pot, flour puffs, soap bubbles, petals off a flower box, dust motes in a sunbeam, the
// warm flicker of a hearth) and a few themed moments (a doorbell's notes, a fresh-baked sparkle, a letter
// delivered, a cosy heart), in the studio's effect format (layers on a timeline, drawn by the game's own effect
// painter, render/madefx.js: only its kinds). Soft and cute: glows, soft rings, sparkles never specks; smoke and
// steam rise in soft puffs that fade before they go; whatever repeats inside a looping layer goes round a whole
// number of times so the loop meets itself. The meadow's kit gives the drifts, glows and rings.
import { fx, drift, loopDrift, glow, ring, bloomL, star, sparkles, puffs } from '../meadow/kitfx.js';

export { fx, drift, loopDrift, glow, ring, bloomL, star, sparkles, puffs };
// A looping emitter (smoke, steam, bubbles, flour): `n` icons born `cycles` times a loop in a w x h patch, rising,
// drifting, swaying, growing; soft in, long fade out.
export const emit = (o) => ({ name: 'Emitter', kind: 'emit', t0: 0, ease: 'linear', a0: 1, a1: 1, fin: 0.2, fout: 0.55, ...o });
// A field of icons drifting through an area (weather, motes, petals, bubbles).
export const field = (o) => ({ name: 'Drifting', kind: 'drift', t0: 0, ease: 'linear', a0: 1, a1: 1, ...o });
// A burst of icons flying out.
export const icons = (o) => ({ name: 'Burst', kind: 'icons', ease: 'out', ...o });
// One popping icon.
export const glyph = (o) => ({ name: 'Icon', kind: 'glyph', ease: 'pop', ...o });
// A breathing halo.
export const halo = (o) => ({ name: 'Halo', kind: 'halo', ease: 'linear', ...o });
// Mist wisps drifting in a band.
export const wisps = (o) => ({ name: 'Wisps', kind: 'wisps', ease: 'linear', ...o });
// Light shafts slanting down.
export const rays = (o) => ({ name: 'Rays', kind: 'rays', ease: 'linear', ...o });
// Rings spreading (water, a landing).
export const ripples = (o) => ({ name: 'Ripples', kind: 'ripples', ease: 'linear', ...o });

// Chimney smoke: soft grey-lilac puffs rising and leaning with the breeze, a few smaller wisps after them.
export function smoke({ id, name, theme, tags = [], dur = 4, color = ['#d4ccdf', '#e2dbea'], core = '#f6f2fa', drift: dx = 22, rise = 96, seed = 11 }) {
  return fx(id, name, { theme, dur, loop: true, cat: 'ambient', element: 'wind', size: 'big', tags: ['smoke', 'chimney', ...tags], layers: [
    emit({ name: 'Smoke puffs', t1: dur, n: 6, w: 10, h: 4, s0: 6, s1: 22, rise, drift: dx, sway: 6, cycles: 2, shape: 'mist', colors: color, core, seed }),
    emit({ name: 'Wisps', t1: dur, y: -26, n: 3, w: 14, h: 8, s0: 4, s1: 12, rise: rise * 0.75, drift: dx * 1.3, sway: 9, cycles: 3, shape: 'mist', color: color[1], core, seed: seed + 7, fout: 0.65 }),
  ] });
}
// Steam off something hot (a cup, a pot, a bath): thin soft curls rising and swaying, fading high up.
export function steam({ id, name, theme, tags = [], dur = 3, w = 12, rise = 46, color = '#f4f0f8', core = '#ffffff', seed = 21, n = 4 }) {
  return fx(id, name, { theme, dur, loop: true, cat: 'ambient', element: 'water', size: 'hit', tags: ['steam', 'warm', ...tags], layers: [
    emit({ name: 'Steam curls', t1: dur, n, w, h: 2, s0: 3, s1: 9, rise, drift: 3, sway: 5, swayHz: 1.2, cycles: 2, shape: 'mist', color, core, seed, fout: 0.6 }),
    emit({ name: 'Steam wisps', t1: dur, y: -8, n: 2, w: w * 0.8, h: 3, s0: 2, s1: 6, rise: rise * 0.8, drift: -2, sway: 4, swayHz: 1.6, cycles: 3, shape: 'wisp', color, core, seed: seed + 9, fout: 0.6 }),
  ] });
}
