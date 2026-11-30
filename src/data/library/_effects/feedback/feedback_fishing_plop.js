// Line plops in: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// fishing, seed 32) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_fishing_plop',
  name: 'Line plops in',
  dur: 0.8,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  size: 'tap',
  loop: false,
  tags: ['feedback', 'fishing', 'plop'],
  family: 'fishing',
  seed: 32,
  opts: { style: 'plop' },
  layers: [
    { id: 'l1', name: 'Ripples', kind: 'ripples', t0: 0, t1: 0.8, y: 0, n: 2, s0: 12.6, s1: 12.6, a0: 0.95, a1: 0.95, squash: 0.3, thick: 2, stagger: 0.22, color: '#8ec8f0', core: '#ffffff', seed: 8 },
    { id: 'l2', name: 'Splash', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'splash', t0: 0, t1: 0.48, y: -2.1, s0: 2, s1: 4.9, color: '#8ec8f0', core: '#ffffff' },
    { id: 'l3', name: 'Drops', kind: 'icons', t0: 0, t1: 0.8, y: -4, n: 4, s0: 2.8, s1: 2.4, a0: 1, a1: 0.6, cone: 120, aim: -90, spread0: 2, spread1: 8.4, rise: 11.2, fall: 21, aimed: -90, shape: 'drop', colors: ['#8ec8f0', '#b8e6ff'], core: '#ffffff', seed: 43 },
  ],
};
