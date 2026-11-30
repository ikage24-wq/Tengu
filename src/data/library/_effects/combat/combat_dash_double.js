// Double dash: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// dash, seed 10) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_dash_double',
  name: 'Double dash',
  dur: 0.69,
  theme: 'shared',
  group: 'combat',
  cat: 'feedback',
  loop: false,
  tags: ['combat', 'dash', 'double'],
  family: 'dash',
  seed: 10,
  opts: { style: 'double' },
  layers: [
    { id: 'l1', name: 'Streaks 1', kind: 'thrust', t0: 0, t1: 0.47, x: -4, y: -20, r0: 180, s0: 34, s1: 36, a0: 0.9, a1: 0.9, fadeOut: 0.3, n: 5, gap: 6, thick: 2.6, sweep: 1.4, len: 0.7, color: '#e2eeff', core: '#ffffff', seed: 28, ease: 'out' },
    { id: 'l2', name: 'Streaks 2', kind: 'thrust', t0: 0.22, t1: 0.69, x: -10, y: -20, r0: 180, s0: 34, s1: 36, a0: 0.9, a1: 0.9, fadeOut: 0.3, n: 5, gap: 6, thick: 2.6, sweep: 1.4, len: 0.7, color: '#e2eeff', core: '#ffffff', seed: 60, ease: 'out' },
    { id: 'l3', name: 'Kick dust', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.69, x: -6, y: -2, n: 3, s0: 3, s1: 4.6, cone: 40, aim: 180, spread0: 2, spread1: 16, rise: 4, seed: 7 },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.69, x: -14, y: -22, n: 4, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, color: '#c8e0ff', core: '#ffffff', seed: 83 },
  ],
};
