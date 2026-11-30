// Slice! (Pizza place): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "pizza_place_slice_pickup",
  name: "Slice!",
  theme: "pizza_place",
  tags: ["pickup", "candy", "pizza", "slice", "yum"],
  cat: "pickup",
  element: "candy",
  size: "tap",
  loop: false,
  dur: 1,
  layers: [
    { id: "l1", name: "Pop", kind: "glow", t0: 0, t1: 0.4, ease: "out", s0: 5, s1: 16, a0: 0.8, a1: 0, color: "#ffc870", core: "#ffffff", add: true },
    { id: "l2", name: "Stars", kind: "icons", t0: 0, t1: 0.9, ease: "out", n: 5, s0: 3, s1: 2, a0: 1, a1: 0, spread0: 3, spread1: 18, rise: 8, shape: "star", colors: ["#ffd04a", "#ff8a6a"], core: "#fff6d8", seed: 4 },
    { id: "l3", name: "Words", kind: "text", t0: 0.05, t1: 1, ease: "out", y: -22, s0: 7, s1: 8, a0: 1, a1: 0, fadeOut: 0.3, text: "YUM!", wave: 1.5, color: "#e8503a", core: "#ffe8d8" },
  ],
};
