// A bite!: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// fishing, seed 32) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_fishing_bite',
  name: 'A bite!',
  dur: 0.9,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  size: 'hit',
  loop: false,
  tags: ['feedback', 'fishing', 'bite'],
  family: 'fishing',
  seed: 32,
  opts: { style: 'bite' },
  layers: [
    { id: 'l1', name: 'Ripples', kind: 'ripples', t0: 0, t1: 0.9, y: 0, n: 3, s0: 18, s1: 18, a0: 0.95, a1: 0.95, squash: 0.3, thick: 2, stagger: 0.22, color: '#8ec8f0', core: '#ffffff', seed: 8 },
    { id: 'l2', name: 'Splash', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'splash', t0: 0, t1: 0.54, y: -3, s0: 2, s1: 7, color: '#8ec8f0', core: '#ffffff' },
    { id: 'l3', name: 'Drops', kind: 'icons', t0: 0, t1: 0.9, y: -4, n: 5, s0: 2.8, s1: 2.4, a0: 1, a1: 0.6, cone: 120, aim: -90, spread0: 2, spread1: 12, rise: 16, fall: 30, aimed: -90, shape: 'drop', colors: ['#8ec8f0', '#b8e6ff'], core: '#ffffff', seed: 43 },
    { id: 'l4', name: 'Alert', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'exclaim', t0: 0.05, t1: 0.9, y: -26, s0: 2, s1: 7, bob: 1, bobK: 3, color: '#ffd66b', core: '#ffffff' },
  ],
};
