// Axe chop: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_axe, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_axe_chop',
  name: 'Axe chop',
  dur: 0.58,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'axe', 'chop'],
  family: 'weapon_axe',
  seed: 11,
  opts: { style: 'chop' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.58, x: 6, y: -20, s0: 24.6, s1: 26.07, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -122, to: 76, n: 1, thick: 15.23, gap: 12.29, sweep: 2.1, len: 0.68, soft: 0.36, r0: 0, r1: 0, color: '#ffcf9c', core: '#fffbf0', ease: 'out' },
    { id: 'l2', name: 'Glint', kind: 'star', t0: 0.09, t1: 0.29, x: 11.95, y: 3.87, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#ffb070', core: '#fffbf0' },
    { id: 'l3', name: 'Chips', kind: 'icons', t0: 0.11, t1: 0.58, x: 11.95, y: 3.87, n: 3, s0: 4, s1: 3.6, a0: 1, a1: 0.6, cone: 140, aim: -90, spread0: 2, spread1: 18, rise: 8, fall: 30, spin: 1, shape: 'rock', colors: ['#f6dcb8', '#f0cca0'], core: '#fff6e8', seed: 89 },
    { id: 'l4', name: 'Thud', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.11, t1: 0.58, x: 30, y: -2, n: 3, s0: 3, s1: 4.6, cone: 130, aim: -90, spread0: 2, spread1: 13, rise: 4, seed: 39 },
  ],
};
