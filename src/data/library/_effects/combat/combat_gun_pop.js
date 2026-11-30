// Gun pop: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_gun, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_gun_pop',
  name: 'Gun pop',
  dur: 0.39,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'gun', 'pop'],
  family: 'weapon_gun',
  seed: 11,
  opts: { style: 'pop' },
  layers: [
    { id: 'l1', name: 'Muzzle', kind: 'star', t0: 0, t1: 0.16, x: 14, y: -22, n: 5, s0: 3, s1: 12, a0: 1, a1: 0, r1: 20, color: '#ffd870', core: '#ffffff' },
    { id: 'l2', name: 'Pop', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0, t1: 0.2, x: 15, y: -22, s0: 2, s1: 6, color: '#ffa890', core: '#ffffff' },
    { id: 'l3', name: 'Smoke', kind: 'icons', shape: 'cloud', color: '#e8e0f2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.02, t1: 0.39, x: 16, y: -22, n: 3, s0: 3, s1: 4.4, cone: 50, aim: -15, spread0: 2, spread1: 12, rise: 6, seed: 6 },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.02, t1: 0.39, x: 16, y: -22, n: 4, s0: 2.4, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, color: '#ffa890', core: '#ffffff', seed: 89 },
  ],
};
