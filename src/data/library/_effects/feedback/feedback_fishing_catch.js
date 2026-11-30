// Caught one: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// fishing, seed 32) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_fishing_catch',
  name: 'Caught one',
  dur: 1.15,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  size: 'big',
  loop: false,
  tags: ['feedback', 'fishing', 'catch'],
  family: 'fishing',
  seed: 32,
  opts: { style: 'catch' },
  layers: [
    { id: 'l1', name: 'Ripples', kind: 'ripples', t0: 0, t1: 1.15, y: 0, n: 3, s0: 27, s1: 27, a0: 0.95, a1: 0.95, squash: 0.3, thick: 2, stagger: 0.22, color: '#8ec8f0', core: '#ffffff', seed: 8 },
    { id: 'l2', name: 'Splash', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'splash', t0: 0, t1: 0.69, y: -4.5, s0: 2, s1: 10.5, color: '#8ec8f0', core: '#ffffff' },
    { id: 'l3', name: 'Drops', kind: 'icons', t0: 0, t1: 1.15, y: -4, n: 8, s0: 2.8, s1: 2.4, a0: 1, a1: 0.6, cone: 120, aim: -90, spread0: 2, spread1: 18, rise: 24, fall: 45, aimed: -90, shape: 'drop', colors: ['#8ec8f0', '#b8e6ff'], core: '#ffffff', seed: 43 },
    { id: 'l4', name: 'Big splash', kind: 'icons', t0: 0, t1: 1.15, y: -6, n: 6, s0: 3.4, s1: 3, a0: 1, a1: 0.6, cone: 70, aim: -90, spread0: 2, spread1: 10, rise: 34, fall: 46, aimed: -90, shape: 'drop', colors: ['#b8e6ff', '#8ec8f0'], core: '#ffffff', seed: 59 },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.12, t1: 1.15, y: -20, n: 7, s0: 2.8, s1: 1.6, spread0: 4, spread1: 22, rise: 10, seed: 7 },
  ],
};
