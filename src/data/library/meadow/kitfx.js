// The Nature greens pack's effects (docs/library.md, "A library effect"): ambient drifts that loop (seeds, petals,
// pollen in the light, fireflies, leaves, spores, mist), weather, and a few themed moments (a bloom, a puff, a
// glint of luck), in the studio's effect format (layers on a timeline, drawn by the game's own effect painter,
// render/madefx.js: only its kinds). Soft and cute: glows, soft rings, sparkles never specks; particles drift
// with a sway and fade before they go.
const R2 = (v) => Math.round(v * 100) / 100;

// A drifting layer (petals, motes, feathers, bubbles, embers, sparkles) that fills a wide area: `n` of them over
// `spread` px, rising (rise) or falling (fall), swaying, each starting at its own time (stagger).
export function drift(kind, { color, core = '#ffffff', n = 10, s = 3, s1, spread = 70, rise = 0, fall = 0, sway = 6, swayHz = 0.8, dur = 4, t0 = 0, t1, y = -30, x = 0, seed = 1, a0 = 0.9, a1 = 0.6, stagger = 0.55, spin, squash = 0.5, name } = {}) {
  return { name: name ?? kind, kind, t0: R2(t0), t1: R2(t1 ?? dur), x, y, s0: R2(s), s1: R2(s1 ?? s), a0, a1, color, core, n, seed, spread0: R2(spread * 0.3), spread1: spread, rise, fall, sway, swayHz, stagger, squash, ease: 'linear', ...(spin != null ? { spin } : {}) };
}
// A drift that loops without a seam: the drift itself over the loop, and a second scatter half a loop behind it
// (played as two halves, the end of one loop and the start of the next), so there's never a moment with nothing,
// and the loop's end meets its start exactly.
export function loopDrift(kind, o = {}) {
  const D = o.dur ?? 4;
  const a = drift(kind, { ...o, t0: 0, t1: D });
  const b = { ...o, seed: (o.seed ?? 1) + 50, name: `${o.name ?? kind} (between)` };
  return [a, drift(kind, { ...b, t0: -D / 2, t1: D / 2 }), drift(kind, { ...b, t0: D / 2, t1: D * 1.5 })];
}
// An effect from its layers: ids given in order.
export function fx(id, name, { dur, layers, theme, tags = [], cat = 'ambient', element = 'nature', size = 'hit', loop = false }) {
  return { id, name, dur: R2(dur), theme, tags, cat, element, size, loop, layers: layers.map((l, i) => ({ id: `l${i + 1}`, ...l })) };
}
// A soft glow layer.
export const glow = (o) => ({ name: 'Glow', kind: 'glow', ease: 'smooth', add: true, ...o });
// A soft ring layer.
export const ring = (o) => ({ name: 'Ring', kind: 'ring', ...o });
// A bloom (petals opening) layer.
export const bloomL = (o) => ({ name: 'Bloom', kind: 'bloom', ...o });
// A star flash layer.
export const star = (o) => ({ name: 'Star', kind: 'star', ...o });
// Sparkles flying out.
export const sparkles = (o) => ({ name: 'Sparkles', kind: 'sparkles', ...o });
// Soft puffs.
export const puffs = (o) => ({ name: 'Puffs', kind: 'puffs', ...o });
