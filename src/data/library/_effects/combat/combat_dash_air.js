// Air dash: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// dash, seed 10) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_dash_air',
  name: 'Air dash',
  dur: 0.52,
  theme: 'shared',
  group: 'combat',
  cat: 'feedback',
  loop: false,
  tags: ['combat', 'dash', 'air'],
  family: 'dash',
  seed: 10,
  opts: { style: 'air' },
  layers: [
    { id: 'l1', name: 'Streaks', kind: 'thrust', t0: 0, t1: 0.35, x: -4, y: -20, r0: 180, s0: 34, s1: 36, a0: 0.9, a1: 0.9, fadeOut: 0.3, n: 5, gap: 6, thick: 2.6, sweep: 1.4, len: 0.7, color: '#e2eeff', core: '#ffffff', seed: 28, ease: 'out' },
    { id: 'l2', name: 'Air ring', kind: 'ring', t0: 0, t1: 0.31, x: -8, y: -20, squash: 2.2, s0: 3, s1: 11, a0: 0.9, a1: 0, thick: 2.6, color: '#c8e0ff', core: '#ffffff' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.05, t1: 0.52, x: -14, y: -22, n: 4, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, color: '#c8e0ff', core: '#ffffff', seed: 60 },
  ],
};
