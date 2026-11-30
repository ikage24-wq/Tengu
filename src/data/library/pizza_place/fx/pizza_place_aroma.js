// Yummy aroma (Pizza place): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "pizza_place_aroma",
  name: "Yummy aroma",
  theme: "pizza_place",
  tags: ["ambient", "nature", "smell", "aroma", "hearts", "hot"],
  cat: "ambient",
  element: "nature",
  size: "hit",
  loop: true,
  dur: 3,
  layers: [
    { id: "l1", name: "Aroma wisps", kind: "emit", t0: 0, t1: 3, ease: "linear", a0: 0.7, a1: 0.7, n: 3, w: 14, h: 4, s0: 4, s1: 9, rise: 36, sway: 6, cycles: 2, fin: 0.2, fout: 0.5, shape: "mist", colors: ["#fff2e0", "#ffffff"], core: "#ffffff", seed: 3 },
    { id: "l2", name: "Little hearts", kind: "emit", t0: 0, t1: 3, ease: "linear", a0: 1, a1: 1, y: -10, n: 2, w: 16, h: 4, s0: 2.6, s1: 3.2, rise: 30, sway: 4, cycles: 2, fin: 0.2, fout: 0.4, shape: "heart", colors: ["#ff8a7a", "#ffb0a0"], core: "#fff0ea", seed: 9 },
  ],
};
