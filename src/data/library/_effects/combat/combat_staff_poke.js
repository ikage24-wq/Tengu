// Staff poke: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_staff, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_staff_poke',
  name: 'Staff poke',
  dur: 0.44,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'staff', 'poke'],
  family: 'weapon_staff',
  seed: 13,
  opts: { style: 'poke' },
  layers: [
    { id: 'l1', name: 'Poke', kind: 'thrust', t0: 0, t1: 0.35, x: 4, y: -22, s0: 24.46, s1: 28, a0: 1, a1: 1, fadeOut: 0.25, thick: 5, sweep: 1.8, len: 0.55, color: '#a4e6c8', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Bloom', kind: 'bloom', t0: 0.09, t1: 0.44, x: 32, y: -22, n: 5, s0: 3, s1: 11, a0: 1, a1: 0, open: 0.6, color: '#ffe08a', core: '#ffffff' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 0.44, x: 32, y: -22, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, color: '#ffe08a', core: '#ffffff', seed: 59 },
  ],
};
