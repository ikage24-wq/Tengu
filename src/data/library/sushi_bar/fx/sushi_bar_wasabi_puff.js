// Wasabi puff (Sushi bar): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "sushi_bar_wasabi_puff",
  name: "Wasabi puff",
  theme: "sushi_bar",
  tags: ["impact", "nature", "wasabi", "spicy", "green", "puff"],
  cat: "impact",
  element: "nature",
  size: "hit",
  loop: false,
  dur: 0.9,
  layers: [
    { id: "l1", name: "Green puff", kind: "puffs", t0: 0, t1: 0.7, ease: "out", n: 6, s0: 4, s1: 9, a0: 0.9, a1: 0, spread0: 2, spread1: 16, color: "#a8e08a", core: "#f0ffe8", seed: 3 },
    { id: "l2", name: "Zing sparkles", kind: "icons", t0: 0.05, t1: 0.9, ease: "out", n: 6, s0: 3, s1: 1.4, a0: 1, a1: 0, spread0: 4, spread1: 22, rise: 6, shape: "sparkle", colors: ["#c8f0a8", "#ffffff"], core: "#ffffff", seed: 9 },
    { id: "l3", name: "Little flames", kind: "icons", t0: 0.1, t1: 0.8, ease: "out", y: -8, n: 2, s0: 3, s1: 2, a0: 1, a1: 0, spread0: 2, spread1: 10, rise: 10, shape: "flame", colors: ["#8ad06a"], core: "#f0ffe0", seed: 4 },
  ],
};
