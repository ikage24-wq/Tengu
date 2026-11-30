// Bite chomp: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_bite, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_bite_chomp',
  name: 'Bite chomp',
  dur: 0.54,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'bite', 'chomp'],
  family: 'weapon_bite',
  seed: 11,
  opts: { style: 'chomp' },
  layers: [
    { id: 'l1', name: 'Jaws', kind: 'chomp', t0: 0, t1: 0.46, x: 16, y: -20, s0: 12, s1: 12, a0: 1, a1: 1, fadeOut: 0.3, bite: 0.4, n: 3, ease: 'linear', color: '#ffb4c8', core: '#ffffff' },
    { id: 'l2', name: 'Snap', kind: 'star', t0: 0.17, t1: 0.41, x: 16, y: -20, n: 6, s0: 3, s1: 14, a0: 1, a1: 0, color: '#ffe08a', core: '#ffffff' },
    { id: 'l3', name: 'Little stars', kind: 'icons', t0: 0.19, t1: 0.54, x: 16, y: -20, n: 3, s0: 2.6, s1: 2.2, a0: 1, a1: 0.5, spread0: 4, spread1: 16, spin: 1, shape: 'star', colors: ['#ffe9a8', '#ffd0e0'], core: '#ffffff', seed: 6 },
    { id: 'l4', name: 'Puff', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.19, t1: 0.54, x: 16, y: -20, n: 3, s0: 2.6, s1: 3.6, spread0: 4, spread1: 14, rise: 4, seed: 89 },
  ],
};
