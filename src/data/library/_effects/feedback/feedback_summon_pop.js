// Summon pop: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// summon, seed 28) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_summon_pop',
  name: 'Summon pop',
  dur: 0.93,
  theme: 'shared',
  group: 'feedback',
  cat: 'summon',
  size: 'big',
  loop: false,
  tags: ['feedback', 'summon', 'pop'],
  family: 'summon',
  seed: 28,
  opts: { style: 'pop' },
  layers: [
    { id: 'l1', name: 'Puffs', kind: 'icons', shape: 'cloud', color: '#f8e4ee', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.93, y: -16, n: 7, s0: 5, s1: 7.4, spread0: 4, spread1: 26, rise: 8, seed: 39 },
    { id: 'l2', name: 'Star', kind: 'star', t0: 0, t1: 0.33, y: -18, n: 6, s0: 5, s1: 22, a0: 1, a1: 0, color: '#ffc8e0', core: '#ffffff' },
    { id: 'l3', name: 'Confetti', kind: 'icons', shape: 'confetti', colors: ['#ffb8d0', '#ffe08a', '#a8e8f0', '#c8b8ff', '#b8ecb0'], core: '#ffffff', a0: 1, a1: 0.7, flip: 3, sway: 4, t0: 0.05, t1: 0.93, y: -18, n: 9, s0: 2.6, s1: 2.4, spread0: 6, spread1: 34, fall: 30, seed: 12 },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#ffe0f0', core: '#ffffff', t0: 0.09, t1: 0.93, y: -20, n: 8, s0: 2.8, s1: 1.6, spread0: 6, spread1: 30, rise: 10, seed: 11 },
  ],
};
