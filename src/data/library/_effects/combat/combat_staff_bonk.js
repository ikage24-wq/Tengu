// Staff bonk: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_staff, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_staff_bonk',
  name: 'Staff bonk',
  dur: 0.54,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'staff', 'bonk'],
  family: 'weapon_staff',
  seed: 11,
  opts: { style: 'bonk' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.54, x: 6, y: -20, s0: 20.81, s1: 22.06, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -112, to: 28, n: 1, thick: 7.25, gap: 5.85, sweep: 1.9, len: 0.72, soft: 0.28, r0: 0, r1: 0, color: '#a4e6c8', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Bonk', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'star', t0: 0.1, t1: 0.48, x: 24.38, y: -10.23, s0: 3, s1: 9, wobble: 12, color: '#ffe08a', core: '#ffffff' },
    { id: 'l3', name: 'Little stars', kind: 'icons', t0: 0.12, t1: 0.54, x: 24.38, y: -10.23, n: 3, s0: 2.6, s1: 2.2, a0: 1, a1: 0.5, cone: 120, aim: -90, spread0: 3, spread1: 14, rise: 8, fall: 14, spin: 1, shape: 'star', colors: ['#ffe9a8', '#ffc8e0'], core: '#ffffff', seed: 89 },
  ],
};
