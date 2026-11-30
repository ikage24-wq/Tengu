// Speed up, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// buff, seed 16) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_speed_on',
  name: 'Speed up, put on',
  dur: 0.89,
  theme: 'shared',
  group: 'status',
  cat: 'buff',
  loop: false,
  tags: ['status', 'buff', 'speed', 'on'],
  family: 'buff',
  seed: 16,
  opts: { kind: 'speed', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#8ee8c4', core: '#8ee8c4' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.53, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#8ee8c4', core: '#ffffff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'wing', t0: 0.04, t1: 0.89, y: -46, dy: -6, s0: 2, s1: 8, color: '#8ee8c4', core: '#ffffff', alt: '#c8f0ff', turn: 1 },
    { id: 'l4', name: 'Wind', kind: 'thrust', t0: 0, t1: 0.62, x: 8, y: -20, r0: 180, s0: 30, s1: 32, a0: 0.85, a1: 0.85, fadeOut: 0.3, n: 4, gap: 7, thick: 2.2, sweep: 1.5, len: 0.7, color: '#c8f0ff', core: '#ffffff', seed: 60, ease: 'out' },
    { id: 'l5', name: 'Arrows', kind: 'emit', t0: 0.07, t1: 0.89, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'up', color: '#8ee8c4', core: '#ffffff', seed: 73, y: -10, n: 3, w: 28, h: 24, s0: 2.4, s1: 3, rise: 26, colors: ['#8ee8c4', '#c8f0ff'] },
  ],
};
