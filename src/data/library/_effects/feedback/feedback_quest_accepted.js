// Quest accepted: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// quest, seed 24) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_quest_accepted',
  name: 'Quest accepted',
  dur: 1.09,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  size: 'hit',
  loop: false,
  tags: ['feedback', 'quest', 'accepted'],
  family: 'quest',
  seed: 24,
  opts: { style: 'accepted' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 1.09, y: -50, s0: 4, s1: 14, a0: 0.8, a1: 0, fadeIn: 0.1, color: '#ffe9a8', core: '#ffffff', add: true },
    { id: 'l2', name: 'Sign', kind: 'glyph', t0: 0, t1: 1.09, y: -50, s0: 2, s1: 7, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: 'exclaim', bob: 1.5, bobK: 3, color: '#ffd66b', core: '#ffffff' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.05, t1: 0.6, y: -50, s0: 3, s1: 20, a0: 0.9, a1: 0, thick: 3, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.09, t1: 1.09, y: -50, n: 5, s0: 2.8, s1: 1.6, spread0: 4, spread1: 18, rise: 6, seed: 60 },
  ],
};
