// Bite big: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_bite, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_bite_big',
  name: 'Bite big',
  dur: 0.73,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'big',
  loop: false,
  tags: ['combat', 'bite', 'big'],
  family: 'weapon_bite',
  seed: 12,
  opts: { style: 'big' },
  layers: [
    { id: 'l1', name: 'Jaws', kind: 'chomp', t0: 0, t1: 0.63, x: 20, y: -20, s0: 18, s1: 18, a0: 1, a1: 1, fadeOut: 0.3, bite: 0.4, n: 4, ease: 'linear', color: '#ffb4c8', core: '#ffffff' },
    { id: 'l2', name: 'Snap', kind: 'star', t0: 0.23, t1: 0.47, x: 20, y: -20, n: 6, s0: 3, s1: 22, a0: 1, a1: 0, color: '#ffe08a', core: '#ffffff' },
    { id: 'l3', name: 'Little stars', kind: 'icons', t0: 0.25, t1: 0.73, x: 20, y: -20, n: 5, s0: 2.6, s1: 2.2, a0: 1, a1: 0.5, spread0: 4, spread1: 26, spin: 1, shape: 'star', colors: ['#ffe9a8', '#ffd0e0'], core: '#ffffff', seed: 86 },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.25, t1: 0.65, x: 20, y: -20, s0: 4, s1: 30, a0: 0.9, a1: 0, thick: 4.5, color: '#ffb4c8', core: '#ffffff' },
    { id: 'l5', name: 'Shards', kind: 'shards', t0: 0.25, t1: 0.59, x: 20, y: -20, n: 8, s0: 6, s1: 26, a0: 1, a1: 0, thick: 3.5, color: '#ffe08a', seed: 87 },
  ],
};
