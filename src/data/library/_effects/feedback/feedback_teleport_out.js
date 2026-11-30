// Teleport away: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// teleport, seed 26) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_teleport_out',
  name: 'Teleport away',
  dur: 0.98,
  theme: 'shared',
  group: 'feedback',
  cat: 'portal',
  loop: false,
  tags: ['feedback', 'teleport', 'out'],
  family: 'teleport',
  seed: 26,
  opts: { style: 'out' },
  layers: [
    { id: 'l1', name: 'Floor', kind: 'halo', t0: 0, t1: 0.98, y: 0, squash: 0.3, s0: 12, s1: 26, a0: 0.8, a1: 0, color: '#a8d8ff', core: '#ffffff', add: true },
    { id: 'l2', name: 'Swirl', kind: 'swirl', t0: 0, t1: 0.98, y: 0, squash: 0.3, n: 3, s0: 10, s1: 26, a0: 0.8, a1: 0, turns: 0.8, thick: 4, spin: 1.5, color: '#a8d8ff', core: '#ffffff' },
    { id: 'l3', name: 'Column', kind: 'beam', t0: 0.1, t1: 0.98, y: 0, r0: -90, s0: 10, s1: 90, a0: 0.8, a1: 0.8, thick: 8, wave: 0.15, speed: 5, color: '#a8d8ff', core: '#ffffff' },
    { id: 'l4', name: 'Rising', kind: 'sparkles', a0: 1, a1: 0.2, color: '#c8e8ff', core: '#ffffff', t0: 0.1, t1: 0.98, y: -10, n: 9, s0: 3, s1: 1.8, spread0: 4, spread1: 14, rise: 70, seed: 14 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0, t1: 0.49, y: 0, squash: 0.3, s0: 6, s1: 34, a0: 0.9, a1: 0, thick: 4, color: '#a8d8ff', core: '#ffffff' },
  ],
};
