// Frosty sparkle (Ice cream parlour): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ice_cream_frosty_sparkle",
  name: "Frosty sparkle",
  theme: "ice_cream",
  tags: ["ambient", "ice", "cold", "freezer", "sparkle", "frost"],
  cat: "ambient",
  element: "ice",
  size: "hit",
  loop: true,
  dur: 2.4,
  layers: [
    { id: "l1", name: "Cold mist", kind: "wisps", t0: 0, t1: 2.4, ease: "linear", s0: 10, s1: 10, a0: 0.6, a1: 0.6, n: 4, w: 60, h: 10, xcycles: 1, stretch: 2.2, color: "#e0f4ff", core: "#ffffff", seed: 3 },
    { id: "l2", name: "Sparkles", kind: "emit", t0: 0, t1: 2.4, ease: "linear", a0: 1, a1: 1, n: 4, w: 50, h: 12, s0: 2.6, s1: 1.2, rise: 8, cycles: 2, shape: "sparkle", colors: ["#ffffff", "#cfeaff"], core: "#ffffff", seed: 8 },
  ],
};
