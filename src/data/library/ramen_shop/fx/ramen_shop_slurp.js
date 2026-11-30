// Slurp! (Ramen shop): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ramen_shop_slurp",
  name: "Slurp!",
  theme: "ramen_shop",
  tags: ["feedback", "water", "slurp", "noodles", "eat", "happy"],
  cat: "feedback",
  element: "water",
  size: "tap",
  loop: false,
  dur: 0.9,
  layers: [
    { id: "l1", name: "Swirl", kind: "swirl", t0: 0, t1: 0.7, ease: "out", s0: 4, s1: 12, a0: 0.9, a1: 0, n: 2, turns: 1, spin: 1, thick: 2, squash: 0.6, color: "#f6d27a", core: "#fff6d8" },
    { id: "l2", name: "Hearts", kind: "icons", t0: 0.1, t1: 0.9, ease: "out", y: -6, n: 3, s0: 3.4, s1: 2.6, a0: 1, a1: 0, spread0: 2, spread1: 14, rise: 10, shape: "heart", colors: ["#ff8a6a", "#ffb0a0"], core: "#fff0ea", seed: 5 },
    { id: "l3", name: "Words", kind: "text", t0: 0.05, t1: 0.9, ease: "out", y: -22, s0: 7, s1: 8, a0: 1, a1: 0, fadeOut: 0.3, text: "SLURP!", wave: 1.5, color: "#e8603a", core: "#ffe8d8" },
  ],
};
