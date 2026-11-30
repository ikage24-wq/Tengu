// Cherry on top (Ice cream parlour): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ice_cream_cherry_bounce",
  name: "Cherry on top",
  theme: "ice_cream",
  tags: ["feedback", "candy", "cherry", "finish", "bonus", "cute"],
  cat: "feedback",
  element: "candy",
  size: "tap",
  loop: false,
  dur: 1.1,
  layers: [
    { id: "l1", name: "Cherry", kind: "glyph", t0: 0, t1: 1.1, ease: "pop", y: -16, s0: 5, s1: 6, a0: 1, a1: 0, fadeOut: 0.25, shape: "orb", bob: 3, bobK: 2, color: "#ff5a6a", core: "#ffd8dc" },
    { id: "l2", name: "Stars", kind: "icons", t0: 0.1, t1: 0.9, ease: "out", y: -16, n: 5, s0: 2.8, s1: 1.4, a0: 1, a1: 0, spread0: 4, spread1: 18, shape: "star", colors: ["#ffe27a", "#ffffff"], core: "#ffffff", seed: 9 },
  ],
};
