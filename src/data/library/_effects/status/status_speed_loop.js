// Speed up: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// buff, seed 16) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_speed_loop',
  name: 'Speed up',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'buff',
  loop: true,
  tags: ['status', 'buff', 'speed', 'loop'],
  family: 'buff',
  seed: 16,
  opts: { kind: 'speed', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Arrows', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'up', color: '#8ee8c4', core: '#ffffff', seed: 60, y: -10, n: 3, w: 28, h: 24, s0: 2.4, s1: 3, rise: 26, colors: ['#8ee8c4', '#c8f0ff'] },
    { id: 'l2', name: 'Wings', kind: 'orbit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -18, n: 2, s0: 3.6, s1: 3.6, spread1: 16, squash: 0.3, spin: 1, color: '#8ee8c4', core: '#ffffff' },
    { id: 'l3', name: 'Breeze', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 3, shape: 'feather', color: '#8ee8c4', core: '#ffffff', seed: 73, y: -18, n: 4, w: 10, h: 30, s0: 3, s1: 2.6, rise: 4, drift: -26, colors: ['#ffffff', '#c8f0ff'] },
  ],
};
