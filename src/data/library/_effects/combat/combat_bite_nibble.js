// Bite nibble: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_bite, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_bite_nibble',
  name: 'Bite nibble',
  dur: 0.65,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'bite', 'nibble'],
  family: 'weapon_bite',
  seed: 13,
  opts: { style: 'nibble' },
  layers: [
    { id: 'l1', name: 'Nibble 1', kind: 'chomp', t0: 0, t1: 0.33, x: 14, y: -22, s0: 8, s1: 8, a0: 1, a1: 1, fadeOut: 0.3, bite: 0.42, n: 3, ease: 'linear', color: '#ffb4c8', core: '#ffffff' },
    { id: 'l2', name: 'Snap 1', kind: 'star', t0: 0.13, t1: 0.29, x: 14, y: -22, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: '#ffe08a', core: '#ffffff' },
    { id: 'l3', name: 'Nibble 2', kind: 'chomp', t0: 0.27, t1: 0.6, x: 19, y: -18, s0: 8, s1: 8, a0: 1, a1: 1, fadeOut: 0.3, bite: 0.42, n: 3, ease: 'linear', color: '#ffb4c8', core: '#ffffff' },
    { id: 'l4', name: 'Snap 2', kind: 'star', t0: 0.4, t1: 0.56, x: 19, y: -18, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: '#ffe08a', core: '#ffffff' },
  ],
};
