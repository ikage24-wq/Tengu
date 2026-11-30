// The Whimsy pack's effects kit (docs/library.md, "A library effect"): layers in the studio's effect format, drawn by
// the game's own effect painter (render/madefx.js, only its kinds). Ambient fields that loop without a seam (whole
// cycles over the loop: drifting icons, looping emitters, breathing halos), and the parts of themed moments (bursts of
// icons, a popping glyph, rings, glows, swirls, ribbons, ripples). Soft and cute: sparkles never specks, round icons,
// soft ink in each shape's own deeper colour.
const R2 = (v) => Math.round(v * 100) / 100;

// An effect from its layers (ids given in order).
export function fx(id, name, { dur, theme, tags = [], cat = 'ambient', element = 'magic', size = 'hit', loop = false, layers }) {
  return { id, name, dur: R2(dur), theme, tags, cat, element, size, loop, layers: layers.map((l, i) => ({ id: `l${i + 1}`, ...l })) };
}
const base = (kind, name, o, dur) => ({ name, kind, t0: 0, t1: dur, ease: 'linear', a0: 1, a1: 1, ...o });

// A field drifting through a w x h area (ambient life, weather): whole `cycles` down (negative: up) a loop.
export const drift = (dur, o) => base('drift', o.name ?? 'Drift', { w: 640, h: 360, n: 14, s0: 4, s1: 4, cycles: 1, xcycles: 0, sway: 8, swayK: 2, seed: 1, ...o }, dur);
// A looping emitter: n icons, each born again `cycles` times a loop, in a w x h patch, rising `rise`.
export const emit = (dur, o) => base('emit', o.name ?? 'Emitter', { w: 60, h: 10, n: 6, s0: 3, s1: 5, cycles: 2, rise: 30, sway: 4, seed: 1, ...o }, dur);
// A burst of icons flying out (spread0 .. spread1), popped in and faded out.
export const burst = (o) => ({ name: o.name ?? 'Burst', kind: 'icons', t0: 0, t1: 0.9, ease: 'out', a0: 1, a1: 1, n: 8, s0: 4, s1: 3.4, spread0: 4, spread1: 34, seed: 1, ...o });
// One icon popping in (ease pop), bobbing a little.
export const glyph = (o) => ({ name: o.name ?? 'Glyph', kind: 'glyph', t0: 0, t1: 1, ease: 'pop', a0: 1, a1: 1, s0: 2, s1: 8, fadeOut: 0.3, ...o });
export const glow = (o) => ({ name: o.name ?? 'Glow', kind: 'glow', t0: 0, t1: 0.6, ease: 'smooth', add: true, a0: 0.9, a1: 0, s0: 8, s1: 30, ...o });
export const ring = (o) => ({ name: o.name ?? 'Ring', kind: 'ring', t0: 0, t1: 0.6, ease: 'out', a0: 0.9, a1: 0, s0: 4, s1: 34, thick: 5, ...o });
export const sparkles = (o) => ({ name: o.name ?? 'Sparkles', kind: 'sparkles', t0: 0, t1: 0.8, ease: 'out', a0: 1, a1: 0, s0: 4, s1: 3, n: 8, spread0: 4, spread1: 34, seed: 1, ...o });
export const swirl = (o) => ({ name: o.name ?? 'Swirl', kind: 'swirl', t0: 0, t1: 1, ease: 'smooth', a0: 0.9, a1: 0, s0: 8, s1: 26, n: 3, turns: 1, thick: 4, spin: 1, ...o });
export const halo = (o) => ({ name: o.name ?? 'Halo', kind: 'halo', t0: 0, t1: 2, ease: 'linear', a0: 0.8, a1: 0.8, s0: 26, s1: 26, pulse: 0.12, cycles: 2, ...o });
export const orbit = (o) => ({ name: o.name ?? 'Orbit', kind: 'orbit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, s0: 3.5, s1: 3.5, n: 5, spread1: 34, squash: 0.35, spin: 1, ...o });
export const ripples = (o) => ({ name: o.name ?? 'Ripples', kind: 'ripples', t0: 0, t1: 2, ease: 'linear', a0: 0.8, a1: 0.8, s0: 4, s1: 30, n: 3, squash: 0.3, cycles: 1, ...o });
export const ribbon = (o) => ({ name: o.name ?? 'Ribbon', kind: 'ribbon', t0: 0, t1: 4, ease: 'linear', a0: 0.8, a1: 0.8, s0: 6, s1: 6, w: 200, amp: 10, waves: 2, cycles: 1, ...o });
export const wisps = (o) => ({ name: o.name ?? 'Mist', kind: 'wisps', t0: 0, t1: 6, ease: 'linear', a0: 0.5, a1: 0.5, s0: 30, s1: 30, w: 640, h: 80, n: 6, xcycles: 1, ...o });
export const rays = (o) => ({ name: o.name ?? 'Light', kind: 'rays', t0: 0, t1: 6, ease: 'linear', a0: 0.4, a1: 0.4, s0: 26, s1: 26, w: 400, h: 300, n: 4, cycles: 1, angle: 70, ...o });
export const puffsL = (o) => ({ name: o.name ?? 'Puffs', kind: 'puffs', t0: 0, t1: 0.7, ease: 'out', a0: 0.85, a1: 0, s0: 4, s1: 9, n: 6, spread0: 2, spread1: 20, seed: 1, ...o });
export const textL = (o) => ({ name: o.name ?? 'Words', kind: 'text', t0: 0, t1: 1.1, ease: 'pop', a0: 1, a1: 1, s0: 4, s1: 10, fadeOut: 0.3, rise: 0, ...o });
export const dome = (o) => ({ name: o.name ?? 'Bubble', kind: 'dome', t0: 0, t1: 1.2, ease: 'out', a0: 0.9, a1: 0, s0: 6, s1: 26, wobble: 0.06, wobK: 3, ...o });
export const trail = (o) => ({ name: o.name ?? 'Trail', kind: 'trail', t0: 0, t1: 1, ease: 'linear', a0: 1, a1: 1, s0: 3, s1: 2, n: 10, life: 0.4, ...o });
export const comet = (o) => ({ name: o.name ?? 'Shot', kind: 'comet', t0: 0, t1: 0.6, ease: 'linear', a0: 1, a1: 1, s0: 5, s1: 5, len: 26, ...o });
export const beam = (o) => ({ name: o.name ?? 'Beam', kind: 'beam', t0: 0, t1: 0.8, ease: 'linear', a0: 1, a1: 1, s0: 80, s1: 80, thick: 10, ...o });
export const bubblesL = (o) => ({ name: o.name ?? 'Bubbles', kind: 'bubbles', t0: 0, t1: 1, ease: 'out', a0: 0.9, a1: 0, s0: 3, s1: 4, n: 8, spread0: 4, spread1: 30, rise: 20, seed: 1, ...o });
export const R = R2;
