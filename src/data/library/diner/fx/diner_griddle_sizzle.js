// Griddle sizzle (Diner and drive-in): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "diner_griddle_sizzle",
  name: "Griddle sizzle",
  theme: "diner",
  tags: ["ambient", "fire", "griddle", "cooking", "steam", "sizzle"],
  cat: "ambient",
  element: "fire",
  size: "hit",
  loop: true,
  dur: 1.6,
  layers: [
    { id: "l1", name: "Sizzle sparkles", kind: "emit", t0: 0, t1: 1.6, ease: "linear", a0: 1, a1: 1, n: 6, w: 40, h: 4, s0: 2.6, s1: 1, rise: 12, sway: 2, cycles: 3, fin: 0.1, fout: 0.5, shape: "sparkle", colors: ["#fff2c0", "#ffd890"], core: "#ffffff", seed: 31 },
    { id: "l2", name: "Steam puffs", kind: "emit", t0: 0, t1: 1.6, ease: "linear", a0: 0.8, a1: 0.8, y: -6, n: 4, w: 36, h: 4, s0: 5, s1: 13, rise: 40, drift: 6, sway: 4, cycles: 2, fin: 0.2, fout: 0.6, shape: "mist", colors: ["#f4eef8", "#ffffff"], core: "#ffffff", seed: 9 },
  ],
};
