// Scoop! (Ice cream parlour): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ice_cream_scoop_pop",
  name: "Scoop!",
  theme: "ice_cream",
  tags: ["pickup", "candy", "scoop", "sweet"],
  cat: "pickup",
  element: "candy",
  size: "tap",
  loop: false,
  dur: 1,
  layers: [
    { id: "l1", name: "Pop", kind: "glow", t0: 0, t1: 0.4, ease: "out", s0: 5, s1: 16, a0: 0.8, a1: 0, color: "#ffc8e0", core: "#ffffff", add: true },
    { id: "l2", name: "Hearts", kind: "icons", t0: 0, t1: 0.9, ease: "out", n: 4, s0: 3.2, s1: 2.4, a0: 1, a1: 0, spread0: 3, spread1: 18, rise: 10, shape: "heart", colors: ["#ff8ab8", "#8ae8d8", "#ffe27a"], core: "#ffffff", seed: 6 },
    { id: "l3", name: "Sprinkles", kind: "icons", t0: 0.05, t1: 0.9, ease: "out", n: 6, s0: 2.4, s1: 2, a0: 1, a1: 0, spread0: 4, spread1: 22, fall: 8, spin: 1, shape: "confetti", colors: ["#ff8ab8", "#8ae8ff", "#ffe27a", "#c8a8ff"], core: "#ffffff", seed: 14 },
  ],
};
