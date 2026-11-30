// Summoning circle: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// summon, seed 28) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_summon_circle',
  name: 'Summoning circle',
  dur: 1.55,
  theme: 'shared',
  group: 'feedback',
  cat: 'summon',
  size: 'big',
  loop: false,
  tags: ['feedback', 'summon', 'circle'],
  family: 'summon',
  seed: 28,
  opts: { style: 'circle' },
  layers: [
    { id: 'l1', name: 'Circle', kind: 'rune', t0: 0, t1: 1.55, y: 0, squash: 0.3, s0: 8, s1: 40, a0: 0.9, a1: 0.9, fadeOut: 0.3, ease: 'pop', spin: 0.25, spin2: 0.2, figure: 'star', n: 16, slots: 6, shape: 'heart', colors: ['#ffc8e0', '#ffe08a'], color: '#ffc8e0', core: '#ffffff' },
    { id: 'l2', name: 'Floor glow', kind: 'halo', t0: 0, t1: 1.55, y: 0, squash: 0.3, s0: 14, s1: 44, a0: 0.7, a1: 0, fadeIn: 0.1, color: '#ffc8e0', core: '#ffffff', add: true },
    { id: 'l3', name: 'Light', kind: 'beam', t0: 0.47, t1: 1.55, y: 0, r0: -90, s0: 10, s1: 80, a0: 0.8, a1: 0.8, thick: 10, wave: 0.15, color: '#ffc8e0', core: '#ffffff' },
    { id: 'l4', name: 'Flash', kind: 'flash', t0: 0.85, t1: 1.05, s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#fff4fa' },
    { id: 'l5', name: 'Puffs', kind: 'icons', shape: 'cloud', color: '#f8e4ee', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.85, t1: 1.55, y: -6, n: 7, s0: 4, s1: 6.4, spread0: 6, spread1: 30, squash: 0.5, rise: 8, seed: 39 },
    { id: 'l6', name: 'Star', kind: 'star', t0: 0.87, t1: 1.32, y: -24, n: 8, s0: 6, s1: 26, a0: 1, a1: 0, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#ffe0f0', core: '#ffffff', t0: 0.16, t1: 1.55, y: -20, n: 8, s0: 2.8, s1: 1.6, spread0: 6, spread1: 30, rise: 10, seed: 12 },
  ],
};
