// Flour puff (Pizza place): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "pizza_place_flour_puff",
  name: "Flour puff",
  theme: "pizza_place",
  tags: ["impact", "earth", "flour", "dough", "puff", "kitchen"],
  cat: "impact",
  element: "earth",
  size: "hit",
  loop: false,
  dur: 0.9,
  layers: [
    { id: "l1", name: "Flour cloud", kind: "puffs", t0: 0, t1: 0.8, ease: "out", n: 6, s0: 4, s1: 10, a0: 0.9, a1: 0, spread0: 2, spread1: 18, rise: 6, color: "#fbf6ee", core: "#ffffff", seed: 4 },
    { id: "l2", name: "Sparkles", kind: "icons", t0: 0.05, t1: 0.8, ease: "out", n: 4, s0: 2.6, s1: 1.2, a0: 1, a1: 0, spread0: 4, spread1: 20, shape: "sparkle", colors: ["#ffffff", "#fff2d8"], core: "#ffffff", seed: 6 },
  ],
};
