// Burn: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_burn_loop',
  name: 'Burn',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'burn', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'burn', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Flames', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 3, shape: 'flame', color: '#ff9e6b', core: '#fff2c4', seed: 8, y: -18, n: 6, w: 24, h: 22, s0: 5, s1: 2.8, rise: 22, sway: 2, fout: 0.5, colors: ['#ff9e6b', '#ff8fa0', '#ffd36b'], tilt: 8 },
    { id: 'l2', name: 'Embers', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'ember', color: '#ff9e6b', core: '#fff2c4', seed: 26, y: -18, n: 4, w: 26, h: 26, s0: 1.8, s1: 1.4, rise: 30, sway: 4, colors: ['#ffd36b'] },
  ],
};
