// Level up: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// level_up, seed 22) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_level_up_big',
  name: 'Level up',
  dur: 1.92,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  size: 'big',
  loop: false,
  tags: ['feedback', 'level up', 'big'],
  family: 'level_up',
  seed: 22,
  opts: { style: 'big' },
  layers: [
    { id: 'l1', name: 'Feet ring', kind: 'ring', t0: 0, t1: 1.06, y: 0, squash: 0.3, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 5, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l2', name: 'Arrows', kind: 'icons', t0: 0.1, t1: 1.92, y: -8, n: 6, s0: 3.4, s1: 3, a0: 1, a1: 0.4, cone: 90, aim: -90, spread0: 4, spread1: 18, rise: 50, stagger: 0.4, shape: 'up', colors: ['#ffd66b', '#ffb8d0', '#a8e8f0'], core: '#ffffff', seed: 16 },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.19, t1: 1.92, y: -20, n: 10, s0: 3, s1: 1.6, spread0: 6, spread1: 30, rise: 40, seed: 58 },
    { id: 'l4', name: 'Word', kind: 'text', t0: 0.23, t1: 1.92, y: -66, dy: -6, s0: 6, s1: 12, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', text: 'LEVEL UP!', wave: 2.5, waveK: 2, color: '#ffc04a', core: '#fffbe8' },
    { id: 'l5', name: 'Flash', kind: 'flash', t0: 0, t1: 0.23, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fffbe8' },
    { id: 'l6', name: 'Pillar', kind: 'beam', t0: 0, t1: 1.44, y: 0, r0: -90, s0: 10, s1: 96, a0: 0.85, a1: 0.85, thick: 9, wave: 0.14, speed: 4, pulse: 6, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l7', name: 'Floor glow', kind: 'halo', t0: 0, t1: 1.92, y: 0, squash: 0.3, s0: 14, s1: 40, a0: 0.7, a1: 0, fadeIn: 0.05, color: '#ffd66b', core: '#fffbe8', add: true },
    { id: 'l8', name: 'Circle', kind: 'rune', t0: 0, t1: 1.63, y: 0, squash: 0.3, s0: 8, s1: 34, a0: 0.85, a1: 0.85, fadeOut: 0.3, ease: 'pop', spin: 0.25, spin2: 0.15, figure: 'star', n: 16, slots: 6, shape: 'star', color: '#ffd66b', core: '#fffbe8' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.23, t1: 1.34, y: 0, squash: 0.3, s0: 6, s1: 56, a0: 0.75, a1: 0, thick: 4, color: '#ffb8d0', core: '#ffffff' },
    { id: 'l10', name: 'Stars', kind: 'icons', t0: 0.19, t1: 1.92, y: -30, n: 7, s0: 3.6, s1: 3, a0: 1, a1: 0.5, spread0: 6, spread1: 40, rise: 10, fall: 20, spin: 1, shape: 'star', colors: ['#ffd66b', '#ffc8e0', '#c8e0ff'], core: '#ffffff', seed: 45 },
    { id: 'l11', name: 'Confetti', kind: 'icons', shape: 'confetti', colors: ['#ffb8d0', '#ffe08a', '#a8e8f0', '#c8b8ff', '#b8ecb0'], core: '#ffffff', a0: 1, a1: 0.7, flip: 3, sway: 4, t0: 0.29, t1: 1.92, y: -50, n: 12, s0: 2.6, s1: 2.4, spread0: 8, spread1: 50, fall: 44, seed: 47 },
  ],
};
