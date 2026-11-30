// Soy ripple (Sushi bar): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "sushi_bar_soy_ripple",
  name: "Soy ripple",
  theme: "sushi_bar",
  tags: ["ambient", "water", "soy", "ripple", "dip"],
  cat: "ambient",
  element: "water",
  size: "tap",
  loop: true,
  dur: 2,
  layers: [
    { id: "l1", name: "Ripples", kind: "ripples", t0: 0, t1: 2, ease: "linear", s0: 10, s1: 10, a0: 0.7, a1: 0.7, n: 2, squash: 0.35, cycles: 2, color: "#a87860", core: "#f6e8d8" },
  ],
};
