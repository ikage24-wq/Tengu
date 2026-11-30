// Gale: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// wind, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_wind_gale',
  name: 'Gale',
  dur: 2,
  theme: 'shared',
  group: 'ambient',
  cat: 'weather',
  loop: true,
  tags: ['ambient', 'weather', 'wind', 'gale'],
  family: 'wind',
  seed: 33,
  opts: { style: 'gale' },
  layers: [
    { id: 'l1', name: 'Wind lines', kind: 'streaks', t0: 0, t1: 2, ease: 'linear', a0: 0.95, a1: 0.95, n: 26, w: 420, h: 820, len: 60, thick: 2.2, angle: 0, cycles: 3, curl: 1, color: '#c8eedc', core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Leaves', kind: 'drift', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 14, s0: 5.4, s1: 5.4, cycles: 0, xcycles: 3, sway: 14, swayK: 3, spin: 2, flip: 2, shape: 'leaf', colors: ['#9edc84', '#c8e89a', '#f0c070'], core: '#f4ffe8', seed: 40 },
    { id: 'l3', name: 'Gusts', kind: 'wisps', t0: 0, t1: 2, ease: 'linear', a0: 0.4, a1: 0.4, n: 5, w: 700, h: 200, s0: 30, s1: 30, stretch: 4, xcycles: 2, color: '#eef6f4', core: '#ffffff', seed: 38 },
  ],
};
