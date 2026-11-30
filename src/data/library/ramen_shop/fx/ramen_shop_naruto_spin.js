// Fish cake spin (Ramen shop): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ramen_shop_naruto_spin",
  name: "Fish cake spin",
  theme: "ramen_shop",
  tags: ["pickup", "water", "naruto", "swirl", "ramen"],
  cat: "pickup",
  element: "water",
  size: "tap",
  loop: false,
  dur: 1,
  layers: [
    { id: "l1", name: "Pop", kind: "glow", t0: 0, t1: 0.4, ease: "out", s0: 5, s1: 16, a0: 0.8, a1: 0, color: "#ffc8d8", core: "#ffffff", add: true },
    { id: "l2", name: "Pink swirl", kind: "swirl", t0: 0, t1: 1, ease: "smooth", s0: 6, s1: 9, a0: 1, a1: 0, fadeOut: 0.3, n: 1, turns: 1.4, spin: 1, thick: 2.2, color: "#f58ab0", core: "#fff0f6" },
    { id: "l3", name: "Sparkles", kind: "icons", t0: 0.05, t1: 0.8, ease: "out", n: 5, s0: 2.6, s1: 1.2, a0: 1, a1: 0, spread0: 4, spread1: 18, shape: "sparkle", colors: ["#ffe8a8", "#ffc8d8"], core: "#ffffff", seed: 6 },
  ],
};
