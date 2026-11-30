// Shake bubbles (Diner and drive-in): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "diner_shake_bubbles",
  name: "Shake bubbles",
  theme: "diner",
  tags: ["ambient", "water", "milkshake", "straw", "bubbles", "sweet"],
  cat: "ambient",
  element: "water",
  size: "tap",
  loop: true,
  dur: 2,
  layers: [
    { id: "l1", name: "Bubbles", kind: "emit", t0: 0, t1: 2, ease: "linear", a0: 1, a1: 1, n: 5, w: 6, h: 2, s0: 2.2, s1: 3.6, rise: 26, sway: 3, cycles: 2, fin: 0.15, fout: 0.4, shape: "bubble", colors: ["#ffb0cc", "#ffd0e0", "#ffe8f0"], core: "#ffffff", seed: 21 },
    { id: "l2", name: "Pop sparkles", kind: "emit", t0: 0, t1: 2, ease: "linear", a0: 1, a1: 1, y: -24, n: 2, w: 10, h: 4, s0: 2.2, s1: 1, rise: 4, cycles: 2, shape: "sparkle", color: "#fff0f6", core: "#ffffff", seed: 5 },
  ],
};
