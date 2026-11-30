// Skill learned: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// skill_learned, seed 23) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_skill_learned',
  name: 'Skill learned',
  dur: 1.32,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  loop: false,
  tags: ['feedback', 'skill'],
  family: 'skill_learned',
  seed: 23,
  layers: [
    { id: 'l1', name: 'Circle', kind: 'rune', t0: 0, t1: 1.32, y: -34, s0: 4, s1: 18, a0: 0.85, a1: 0.85, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'flower', n: 12, slots: 4, shape: 'sparkle', color: '#c8b8ff', core: '#ffffff' },
    { id: 'l2', name: 'Glow', kind: 'halo', t0: 0, t1: 1.32, y: -34, s0: 6, s1: 16, a0: 0.8, a1: 0, fadeIn: 0.1, color: '#e0d4ff', core: '#ffffff', add: true },
    { id: 'l3', name: 'Scroll', kind: 'glyph', t0: 0.07, t1: 1.32, y: -34, s0: 2, s1: 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: 'scroll', bob: 1.2, bobK: 2, color: '#c8a8f0', core: '#fffaf0' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.11, t1: 0.79, y: -34, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 3.5, color: '#c8b8ff', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#e0d4ff', core: '#ffffff', t0: 0.13, t1: 1.32, y: -34, n: 8, s0: 2.8, s1: 1.6, spread0: 6, spread1: 26, rise: 10, seed: 41 },
    { id: 'l6', name: 'Word', kind: 'text', t0: 0.26, t1: 1.32, y: -56, dy: -5, s0: 5, s1: 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', text: 'New skill!', wave: 1.5, waveK: 2, color: '#b49ae8', core: '#ffffff' },
  ],
};
