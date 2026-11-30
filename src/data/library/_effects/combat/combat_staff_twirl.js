// Staff twirl: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_staff, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_staff_twirl',
  name: 'Staff twirl',
  dur: 0.63,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'staff', 'twirl'],
  family: 'weapon_staff',
  seed: 12,
  opts: { style: 'twirl' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.63, x: 6, y: -24, s0: 16.7, s1: 17.7, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -90, to: 630, n: 2, thick: 5.8, gap: 5.2, sweep: 1.2, len: 0.35, soft: 0.26, r0: 0, r1: 0, color: '#a4e6c8', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Motes', kind: 'motes', t0: 0.06, t1: 0.63, x: 6, y: -24, n: 6, s0: 3.4, s1: 2.6, a0: 0.9, a1: 0.4, spread0: 10, spread1: 24, rise: 6, sway: 3, color: '#ffe08a', core: '#ffffff', seed: 87 },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.13, t1: 0.63, x: 6, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 12, spread1: 24, color: '#ffe08a', core: '#ffffff', seed: 24 },
  ],
};
