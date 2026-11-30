// Oven embers (Pizza place): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "pizza_place_oven_embers",
  name: "Oven embers",
  theme: "pizza_place",
  tags: ["ambient", "fire", "oven", "embers", "warm"],
  cat: "ambient",
  element: "fire",
  size: "hit",
  loop: true,
  dur: 2.4,
  layers: [
    { id: "l1", name: "Warm glow", kind: "glow", t0: 0, t1: 2.4, ease: "linear", s0: 30, s1: 30, a0: 0.4, a1: 0.4, color: "#ff9a48", core: "#ffe2a8", add: true },
    { id: "l2", name: "Embers", kind: "emit", t0: 0, t1: 2.4, ease: "linear", a0: 1, a1: 1, n: 6, w: 30, h: 6, s0: 2.2, s1: 1.2, rise: 34, sway: 4, cycles: 2, fin: 0.1, fout: 0.5, shape: "ember", colors: ["#ffb048", "#ffd27a"], core: "#fff2c0", seed: 7 },
  ],
};
