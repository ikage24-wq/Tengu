// Silenced: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_silenced_loop',
  name: 'Silenced',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'silenced', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'silenced', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Hush', kind: 'glyph', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -46, s0: 6, s1: 6, shape: 'mute', bob: 1.2, bobK: 2, color: '#ff9aa8', core: '#ffffff' },
    { id: 'l2', name: 'Hush bits', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'cross', color: '#ff9aa8', core: '#ffffff', seed: 8, y: -36, n: 2, w: 20, h: 6, s0: 1.8, s1: 2.2, rise: 10, colors: ['#d8d0e8'] },
  ],
};
