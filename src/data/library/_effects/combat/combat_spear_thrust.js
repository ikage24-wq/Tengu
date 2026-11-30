// Spear thrust: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_spear, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_spear_thrust',
  name: 'Spear thrust',
  dur: 0.43,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'spear', 'thrust'],
  family: 'weapon_spear',
  seed: 11,
  opts: { style: 'thrust' },
  layers: [
    { id: 'l1', name: 'Thrust', kind: 'thrust', t0: 0, t1: 0.37, x: 4, y: -20, s0: 41.63, s1: 46, a0: 1, a1: 1, fadeOut: 0.2, n: 1, thick: 7, sweep: 1.7, len: 0.6, color: '#b4dcff', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Speed lines', kind: 'thrust', t0: 0, t1: 0.35, x: 0, y: -20, s0: 34, s1: 36, a0: 0.85, a1: 0.85, fadeOut: 0.2, n: 3, gap: 7, thick: 2, sweep: 1.5, len: 0.7, color: '#88c4f4', core: '#ffffff', seed: 89, ease: 'out' },
    { id: 'l3', name: 'Tip', kind: 'star', t0: 0.09, t1: 0.3, x: 50, y: -20, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#88c4f4', core: '#ffffff' },
    { id: 'l4', name: 'Tip ring', kind: 'ring', t0: 0.09, t1: 0.37, x: 50, y: -20, s0: 2, s1: 12, a0: 0.9, a1: 0, thick: 3, squash: 1.5, color: '#b4dcff', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.11, t1: 0.43, x: 50, y: -20, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, color: '#88c4f4', core: '#ffffff', seed: 39 },
  ],
};
