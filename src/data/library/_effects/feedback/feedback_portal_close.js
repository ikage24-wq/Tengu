// Portal closes: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// portal, seed 27) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_portal_close',
  name: 'Portal closes',
  dur: 0.96,
  theme: 'shared',
  group: 'feedback',
  cat: 'portal',
  loop: false,
  tags: ['feedback', 'portal', 'close'],
  family: 'portal',
  seed: 27,
  opts: { style: 'close' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 0.96, y: -26, squash: 1.35, s0: 24, s1: 2, a0: 0.8, a1: 0, ease: 'in', color: '#c8a8ff', core: '#ffffff', add: true },
    { id: 'l2', name: 'Swirl', kind: 'swirl', t0: 0, t1: 0.96, y: -26, squash: 1.35, n: 3, s0: 20, s1: 1, a0: 0.95, a1: 0.6, turns: 0.9, thick: 5, spin: 1.5, ease: 'in', color: '#c8a8ff', core: '#ffffff' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.67, t1: 0.96, y: -26, squash: 1.35, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#a8d8ff', core: '#ffffff' },
    { id: 'l4', name: 'Pop', kind: 'star', t0: 0.67, t1: 0.96, y: -26, n: 6, s0: 3, s1: 20, a0: 1, a1: 0, color: '#e8d8ff', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#e8d8ff', core: '#ffffff', t0: 0.69, t1: 0.96, y: -26, n: 7, s0: 2.8, s1: 1.6, spread0: 8, spread1: 30, seed: 84 },
  ],
};
