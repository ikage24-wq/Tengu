// Dodge: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// miss, seed 6) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_miss_dodge',
  name: 'Dodge',
  dur: 0.66,
  theme: 'shared',
  group: 'combat',
  cat: 'feedback',
  loop: false,
  tags: ['combat', 'miss', 'dodge'],
  family: 'miss',
  seed: 6,
  opts: { style: 'dodge' },
  layers: [
    { id: 'l1', name: 'Afterimage', kind: 'thrust', t0: 0, t1: 0.46, x: -2, y: -20, r0: 180, s0: 28, s1: 30, a0: 0.8, a1: 0.8, fadeOut: 0.3, n: 4, gap: 7, thick: 2.4, sweep: 1.5, len: 0.7, color: '#e8f0ff', core: '#ffffff', seed: 50, ease: 'out' },
    { id: 'l2', name: 'Kick dust', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.66, x: -4, y: -2, n: 3, s0: 3, s1: 4.4, cone: 50, aim: 180, spread0: 2, spread1: 16, rise: 4, seed: 74 },
    { id: 'l3', name: 'Swish', kind: 'slash', t0: 0, t1: 0.33, x: -6, y: -22, s0: 16, s1: 17, a0: 0.5, a1: 0.5, fadeOut: 0.4, from: -100, to: 100, thick: 2.2, sweep: 2, len: 0.7, color: '#dce8ff', core: '#ffffff', ease: 'out' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.66, x: -10, y: -24, n: 3, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, color: '#c8e0ff', core: '#ffffff', seed: 99 },
  ],
};
