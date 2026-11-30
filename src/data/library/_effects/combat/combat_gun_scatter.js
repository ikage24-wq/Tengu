// Gun scatter: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_gun, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_gun_scatter',
  name: 'Gun scatter',
  dur: 0.54,
  theme: 'shared',
  group: 'combat',
  cat: 'projectile',
  size: 'hit',
  loop: false,
  tags: ['combat', 'gun', 'scatter'],
  family: 'weapon_gun',
  seed: 13,
  opts: { style: 'scatter' },
  layers: [
    { id: 'l1', name: 'Muzzle', kind: 'star', t0: 0, t1: 0.24, x: 14, y: -22, n: 5, s0: 3, s1: 16, a0: 1, a1: 0, r1: 20, color: '#ffd870', core: '#ffffff' },
    { id: 'l2', name: 'Pop', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0, t1: 0.27, x: 15, y: -22, s0: 2, s1: 8, color: '#ffa890', core: '#ffffff' },
    { id: 'l3', name: 'Smoke', kind: 'icons', shape: 'cloud', color: '#e8e0f2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.03, t1: 0.54, x: 16, y: -22, n: 4, s0: 3, s1: 4.4, cone: 50, aim: -15, spread0: 2, spread1: 12, rise: 6, seed: 1 },
    { id: 'l4', name: 'Shot 1', kind: 'comet', t0: 0, t1: 0.54, x: 16, y: -22, dx: 150, dy: -24, go: 0.55, ease: 'linear', s0: 2.2, s1: 2.2, a0: 1, a1: 1, fadeOut: 0.15, len: 30, glow: 1.4, shape: 'pellet', head: 1.4, color: '#fff2c0', core: '#ffffff', tint: '#ffd870' },
    { id: 'l5', name: 'Spark 1', kind: 'star', t0: 0.29, t1: 0.45, x: 166, y: -46, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: '#ffa890', core: '#ffffff' },
    { id: 'l6', name: 'Shot 2', kind: 'comet', t0: 0, t1: 0.54, x: 16, y: -22, dx: 160, dy: 0, go: 0.55, ease: 'linear', s0: 2.2, s1: 2.2, a0: 1, a1: 1, fadeOut: 0.15, len: 30, glow: 1.4, shape: 'pellet', head: 1.4, color: '#fff2c0', core: '#ffffff', tint: '#ffd870' },
    { id: 'l7', name: 'Spark 2', kind: 'star', t0: 0.29, t1: 0.45, x: 176, y: -22, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: '#ffa890', core: '#ffffff' },
    { id: 'l8', name: 'Shot 3', kind: 'comet', t0: 0, t1: 0.54, x: 16, y: -22, dx: 150, dy: 24, go: 0.55, ease: 'linear', s0: 2.2, s1: 2.2, a0: 1, a1: 1, fadeOut: 0.15, len: 30, glow: 1.4, shape: 'pellet', head: 1.4, color: '#fff2c0', core: '#ffffff', tint: '#ffd870' },
    { id: 'l9', name: 'Spark 3', kind: 'star', t0: 0.29, t1: 0.45, x: 166, y: 2, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: '#ffa890', core: '#ffffff' },
  ],
};
