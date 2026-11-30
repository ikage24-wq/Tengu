// Gun tracer: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_gun, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_gun_tracer',
  name: 'Gun tracer',
  dur: 0.45,
  theme: 'shared',
  group: 'combat',
  cat: 'projectile',
  size: 'hit',
  loop: false,
  tags: ['combat', 'gun', 'tracer'],
  family: 'weapon_gun',
  seed: 12,
  opts: { style: 'tracer' },
  layers: [
    { id: 'l1', name: 'Muzzle', kind: 'star', t0: 0, t1: 0.18, x: 14, y: -22, n: 5, s0: 3, s1: 12, a0: 1, a1: 0, r1: 20, color: '#ffd870', core: '#ffffff' },
    { id: 'l2', name: 'Pop', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0, t1: 0.23, x: 15, y: -22, s0: 2, s1: 6, color: '#ffa890', core: '#ffffff' },
    { id: 'l3', name: 'Smoke', kind: 'icons', shape: 'cloud', color: '#e8e0f2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.02, t1: 0.45, x: 16, y: -22, n: 3, s0: 3, s1: 4.4, cone: 50, aim: -15, spread0: 2, spread1: 12, rise: 6, seed: 86 },
    { id: 'l4', name: 'Shot 1', kind: 'comet', t0: 0, t1: 0.45, x: 16, y: -22, dx: 230, dy: 0, go: 0.55, ease: 'linear', s0: 2.2, s1: 2.2, a0: 1, a1: 1, fadeOut: 0.15, len: 30, glow: 1.4, shape: 'pellet', head: 1.4, color: '#fff2c0', core: '#ffffff', tint: '#ffd870' },
    { id: 'l5', name: 'Spark 1', kind: 'star', t0: 0.24, t1: 0.4, x: 246, y: -22, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: '#ffa890', core: '#ffffff' },
    { id: 'l6', name: 'Glints', kind: 'trail', t0: 0, t1: 0.45, x: 16, y: -22, dx: 230, go: 0.55, n: 4, life: 0.3, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 5, shape: 'sparkle', color: '#ffa890', core: '#ffffff', seed: 87 },
  ],
};
