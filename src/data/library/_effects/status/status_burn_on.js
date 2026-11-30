// Burn, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_burn_on',
  name: 'Burn, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'burn', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'burn', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#ff9e6b', core: '#ff9e6b' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'flame', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#ff9e6b', core: '#fff2c4', alt: '#ffd36b', turn: 1 },
    { id: 'l4', name: 'Flames', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 3, once: true, shape: 'flame', color: '#ff9e6b', core: '#fff2c4', seed: 8, y: -18, n: 6, w: 24, h: 22, s0: 5, s1: 2.8, rise: 22, sway: 2, fout: 0.5, colors: ['#ff9e6b', '#ff8fa0', '#ffd36b'], tilt: 8 },
    { id: 'l5', name: 'Embers', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'ember', color: '#ff9e6b', core: '#fff2c4', seed: 26, y: -18, n: 4, w: 26, h: 26, s0: 1.8, s1: 1.4, rise: 30, sway: 4, colors: ['#ffd36b'] },
    { id: 'l6', name: 'Flare', kind: 'star', t0: 0, t1: 0.27, y: -22, n: 8, s0: 4, s1: 20, a0: 1, a1: 0, color: '#ffd36b', core: '#fff2c4' },
  ],
};
