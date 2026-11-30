// Cherry pop (Diner and drive-in): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "diner_cherry_pop",
  name: "Cherry pop",
  theme: "diner",
  tags: ["pickup", "candy", "cherry", "sweet", "pop"],
  cat: "pickup",
  element: "candy",
  size: "tap",
  loop: false,
  dur: 0.9,
  layers: [
    { id: "l1", name: "Pop", kind: "glow", t0: 0, t1: 0.35, ease: "out", s0: 6, s1: 16, a0: 0.8, a1: 0, color: "#ff8a9a", core: "#ffffff", add: true },
    { id: "l2", name: "Hearts", kind: "icons", t0: 0, t1: 0.9, ease: "out", n: 5, s0: 3.6, s1: 2.4, a0: 1, a1: 0, spread0: 3, spread1: 20, rise: 8, shape: "heart", colors: ["#ff6a78", "#ff9ab8"], core: "#ffe8ee", seed: 8 },
    { id: "l3", name: "Sprinkles", kind: "icons", t0: 0.05, t1: 0.9, ease: "out", n: 6, s0: 2.6, s1: 2, a0: 1, a1: 0, spread0: 4, spread1: 24, fall: 8, spin: 1, shape: "confetti", colors: ["#ffe066", "#8af0e0", "#ff9ae0"], core: "#ffffff", seed: 19 },
  ],
};
