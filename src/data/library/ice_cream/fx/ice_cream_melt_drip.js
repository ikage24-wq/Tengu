// Melty drips (Ice cream parlour): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ice_cream_melt_drip",
  name: "Melty drips",
  theme: "ice_cream",
  tags: ["ambient", "water", "melt", "drip", "ice cream", "summer"],
  cat: "ambient",
  element: "water",
  size: "tap",
  loop: true,
  dur: 2.4,
  layers: [
    { id: "l1", name: "Drips", kind: "emit", t0: 0, t1: 2.4, ease: "linear", a0: 1, a1: 1, n: 2, w: 10, h: 2, s0: 2.4, s1: 2.8, rise: 0, fall: 22, cycles: 2, fin: 0.2, fout: 0.3, shape: "drop", colors: ["#ffb0d0", "#fff0c0"], core: "#ffffff", seed: 4 },
  ],
};
