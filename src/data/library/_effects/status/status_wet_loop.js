// Wet: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_wet_loop',
  name: 'Wet',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'wet', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'wet', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Drips', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'drop', color: '#7fc0f0', core: '#ffffff', seed: 8, y: -36, n: 4, w: 22, h: 6, s0: 2.8, s1: 2.4, rise: 0, fall: 34, fin: 0.1, fout: 0.25, colors: ['#7fc0f0', '#b8e6ff'] },
    { id: 'l2', name: 'Puddle', kind: 'ripples', t0: 0, t1: 1.6, ease: 'linear', a0: 0.9, a1: 0.9, y: 0, n: 3, s0: 14, s1: 14, w: 14, squash: 0.3, thick: 1.6, cycles: 2, color: '#7fc0f0', core: '#ffffff', seed: 26 },
  ],
};
