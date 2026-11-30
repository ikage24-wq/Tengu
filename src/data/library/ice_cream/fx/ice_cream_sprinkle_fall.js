// Sprinkles falling (Ice cream parlour): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ice_cream_sprinkle_fall",
  name: "Sprinkles falling",
  theme: "ice_cream",
  tags: ["weather", "candy", "sprinkles", "sweet", "party", "fall"],
  cat: "weather",
  element: "candy",
  size: "big",
  loop: true,
  dur: 4,
  layers: [
    { id: "l1", name: "Sprinkles", kind: "drift", t0: 0, t1: 4, ease: "linear", a0: 1, a1: 1, w: 640, h: 360, n: 16, s0: 2.6, s1: 2.6, cycles: 1, xcycles: 0, sway: 8, swayK: 2, spin: 2, shape: "confetti", colors: ["#ff8ab8", "#8ae8ff", "#ffe27a", "#a8f08a", "#c8a8ff"], core: "#ffffff", seed: 11 },
  ],
};
