// Sleep: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_sleep_loop',
  name: 'Sleep',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'sleep', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'sleep', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Zs', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'zz', color: '#b8c0f8', core: '#ffffff', seed: 8, x: 6, y: -40, n: 3, w: 4, h: 2, s0: 2.4, s1: 4.2, rise: 22, drift: 10, sway: 3, fout: 0.35, colors: ['#b8c0f8', '#e8d8ff'] },
    { id: 'l2', name: 'Dream glow', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.55, a1: 0.55, y: -20, squash: 1.3, rim: 'soft', s0: 20, s1: 20, pulse: 0.08, cycles: 1, color: '#b8c0f8', core: '#ffffff' },
  ],
};
