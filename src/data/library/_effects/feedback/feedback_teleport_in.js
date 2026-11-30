// Teleport in: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// teleport, seed 26) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_teleport_in',
  name: 'Teleport in',
  dur: 0.98,
  theme: 'shared',
  group: 'feedback',
  cat: 'portal',
  loop: false,
  tags: ['feedback', 'teleport', 'in'],
  family: 'teleport',
  seed: 26,
  opts: { style: 'in' },
  layers: [
    { id: 'l1', name: 'Floor', kind: 'halo', t0: 0, t1: 0.98, y: 0, squash: 0.3, s0: 26, s1: 12, a0: 0.8, a1: 0, color: '#a8d8ff', core: '#ffffff', add: true },
    { id: 'l2', name: 'Swirl', kind: 'swirl', t0: 0, t1: 0.98, y: 0, squash: 0.3, n: 3, s0: 26, s1: 8, a0: 0.8, a1: 0, turns: 0.8, thick: 4, spin: -1.5, color: '#a8d8ff', core: '#ffffff' },
    { id: 'l3', name: 'Column', kind: 'beam', t0: 0, t1: 0.83, y: -90, r0: 90, s0: 10, s1: 90, a0: 0.8, a1: 0.8, thick: 8, wave: 0.15, speed: 5, color: '#a8d8ff', core: '#ffffff' },
    { id: 'l4', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.78, y: -24, n: 8, s0: 3, s1: 2, a0: 0.9, a1: 0.9, spread0: 34, spread1: 2, glide: 'in', stagger: 0.4, shape: 'twinkle', colors: ['#c8e8ff', '#e0d4ff'], core: '#ffffff', seed: 14 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.59, t1: 0.98, y: 0, squash: 0.3, s0: 6, s1: 34, a0: 0.9, a1: 0, thick: 4, color: '#a8d8ff', core: '#ffffff' },
    { id: 'l6', name: 'Arrival', kind: 'star', t0: 0.61, t1: 0.98, y: -24, n: 6, s0: 4, s1: 22, a0: 1, a1: 0, color: '#e0d4ff', core: '#ffffff' },
  ],
};
