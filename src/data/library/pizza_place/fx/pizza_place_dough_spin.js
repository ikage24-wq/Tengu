// Dough toss (Pizza place): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "pizza_place_dough_spin",
  name: "Dough toss",
  theme: "pizza_place",
  tags: ["feedback", "earth", "dough", "toss", "spin", "chef"],
  cat: "feedback",
  element: "earth",
  size: "hit",
  loop: false,
  dur: 1.2,
  layers: [
    { id: "l1", name: "Dough", kind: "glyph", t0: 0, t1: 1.2, ease: "linear", y: -20, s0: 7, s1: 7, a0: 1, a1: 1, fadeOut: 0.15, dy: -16, lob: 6, go: 1, shape: "orb", flip: 3, color: "#ffe8b8", core: "#fffaf0" },
    { id: "l2", name: "Flour", kind: "emit", t0: 0, t1: 1.2, ease: "linear", y: -20, a0: 0.8, a1: 0.8, n: 4, w: 12, h: 4, s0: 3, s1: 6, rise: 6, fall: 14, cycles: 1, shape: "mist", color: "#fbf6ee", core: "#ffffff", seed: 5 },
    { id: "l3", name: "Sparkles", kind: "icons", t0: 0.6, t1: 1.2, ease: "out", y: -24, n: 4, s0: 2.6, s1: 1.2, a0: 1, a1: 0, spread0: 4, spread1: 16, shape: "sparkle", colors: ["#ffe28a", "#ffffff"], core: "#ffffff", seed: 2 },
  ],
};
