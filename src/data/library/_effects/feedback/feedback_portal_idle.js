// Portal: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// portal, seed 27) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_portal_idle',
  name: 'Portal',
  dur: 2,
  theme: 'shared',
  group: 'feedback',
  cat: 'portal',
  loop: true,
  tags: ['feedback', 'portal', 'idle'],
  family: 'portal',
  seed: 27,
  opts: { style: 'idle' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 2, ease: 'linear', a0: 0.7, a1: 0.7, y: -26, squash: 1.35, s0: 24, s1: 24, pulse: 0.06, cycles: 2, color: '#c8a8ff', core: '#ffffff', add: true },
    { id: 'l2', name: 'Swirl', kind: 'swirl', t0: 0, t1: 2, ease: 'linear', a0: 0.95, a1: 0.95, y: -26, squash: 1.35, n: 3, s0: 20, s1: 20, turns: 0.9, thick: 5, spin: 1, color: '#c8a8ff', core: '#ffffff' },
    { id: 'l3', name: 'Rim', kind: 'halo', t0: 0, t1: 2, ease: 'linear', a0: 0.9, a1: 0.9, y: -26, squash: 1.35, s0: 22, s1: 22, rim: true, pulse: 0.04, cycles: 2, color: '#a8d8ff', core: '#ffffff' },
    { id: 'l4', name: 'Glints', kind: 'orbit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: -26, n: 6, s0: 2.2, s1: 2.2, spread1: 24, squash: 1.35, spin: 1, shape: 'sparkle', color: '#e8d8ff', core: '#ffffff' },
    { id: 'l5', name: 'Motes', kind: 'emit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: -26, n: 5, w: 30, h: 40, s0: 2.6, s1: 1.8, rise: 10, sway: 4, cycles: 2, shape: 'mote', color: '#e0d0ff', core: '#ffffff', seed: 41 },
  ],
};
