// Charmed: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_charmed_loop',
  name: 'Charmed',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'charmed', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'charmed', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Hearts', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'heart', color: '#ffa8c8', core: '#fff4f8', seed: 8, y: -26, n: 4, w: 22, h: 14, s0: 3.2, s1: 4.4, rise: 26, sway: 4, colors: ['#ffa8c8', '#ffd0e4', '#ff9ec0'] },
    { id: 'l2', name: 'Circling hearts', kind: 'orbit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -42, n: 3, s0: 2.6, s1: 2.6, spread1: 12, squash: 0.35, spin: 1, bob: 1, shape: 'heart', color: '#ffa8c8', core: '#fff4f8' },
  ],
};
