// Wet, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_wet_on',
  name: 'Wet, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'wet', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'wet', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#7fc0f0', core: '#7fc0f0' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#7fc0f0', core: '#ffffff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'drop', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#7fc0f0', core: '#ffffff', alt: '#b8e6ff', turn: 1 },
    { id: 'l4', name: 'Drips', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'drop', color: '#7fc0f0', core: '#ffffff', seed: 8, y: -36, n: 4, w: 22, h: 6, s0: 2.8, s1: 2.4, rise: 0, fall: 34, fin: 0.1, fout: 0.25, colors: ['#7fc0f0', '#b8e6ff'] },
    { id: 'l5', name: 'Puddle', kind: 'ripples', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, y: 0, n: 3, s0: 14, s1: 14, w: 14, squash: 0.3, thick: 1.6, stagger: 0.25, color: '#7fc0f0', core: '#ffffff', seed: 26 },
    { id: 'l6', name: 'Splash', kind: 'icons', t0: 0, t1: 0.9, y: -26, n: 7, s0: 3.4, s1: 3, a0: 1, a1: 0.5, cone: 150, aim: -90, spread0: 3, spread1: 20, rise: 10, fall: 34, aimed: -90, shape: 'drop', colors: ['#7fc0f0', '#b8e6ff'], core: '#ffffff', seed: 66 },
  ],
};
