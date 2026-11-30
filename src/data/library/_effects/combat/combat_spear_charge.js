// Spear charge: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_spear, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_spear_charge',
  name: 'Spear charge',
  dur: 0.69,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'big',
  loop: false,
  tags: ['combat', 'spear', 'charge'],
  family: 'weapon_spear',
  seed: 13,
  opts: { style: 'charge' },
  layers: [
    { id: 'l1', name: 'Kick dust', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.48, x: -6, y: -2, n: 4, s0: 3.4, s1: 5, cone: 50, aim: 180, spread0: 2, spread1: 20, rise: 4, seed: 1 },
    { id: 'l2', name: 'Thrust', kind: 'thrust', t0: 0, t1: 0.55, x: 4, y: -20, s0: 62.71, s1: 66, a0: 1, a1: 1, fadeOut: 0.2, n: 1, thick: 10, sweep: 1.6, len: 0.58, color: '#b4dcff', core: '#ffffff', ease: 'out' },
    { id: 'l3', name: 'Speed lines', kind: 'thrust', t0: 0, t1: 0.55, x: -4, y: -20, s0: 46, s1: 48, a0: 0.85, a1: 0.85, fadeOut: 0.2, n: 5, gap: 6, thick: 2.4, sweep: 1.4, len: 0.7, color: '#88c4f4', core: '#ffffff', seed: 86, ease: 'out' },
    { id: 'l4', name: 'Tip burst', kind: 'star', t0: 0.15, t1: 0.43, x: 68, y: -20, n: 6, s0: 4, s1: 20, a0: 1, a1: 0, r1: 20, color: '#88c4f4', core: '#ffffff' },
    { id: 'l5', name: 'Tip ring', kind: 'ring', t0: 0.17, t1: 0.55, x: 68, y: -20, s0: 4, s1: 24, a0: 0.9, a1: 0, thick: 4, color: '#b4dcff', core: '#ffffff' },
    { id: 'l6', name: 'Sparkles', kind: 'sparkles', t0: 0.18, t1: 0.69, x: 68, y: -20, n: 7, s0: 3, s1: 1.8, a0: 1, a1: 0.2, spread0: 4, spread1: 24, color: '#88c4f4', core: '#ffffff', seed: 26 },
  ],
};
