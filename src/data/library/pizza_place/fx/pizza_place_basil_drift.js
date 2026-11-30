// Basil drift (Pizza place): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "pizza_place_basil_drift",
  name: "Basil drift",
  theme: "pizza_place",
  tags: ["ambient", "nature", "leaves", "herbs", "breeze", "green"],
  cat: "ambient",
  element: "nature",
  size: "big",
  loop: true,
  dur: 4,
  layers: [
    { id: "l1", name: "Basil leaves", kind: "drift", t0: 0, t1: 4, ease: "linear", a0: 1, a1: 1, w: 640, h: 360, n: 8, s0: 4, s1: 4, cycles: 1, xcycles: 1, sway: 14, swayK: 2, spin: 1, shape: "leaf", colors: ["#6ab85a", "#8ad06a"], core: "#e8ffe0", seed: 13 },
  ],
};
