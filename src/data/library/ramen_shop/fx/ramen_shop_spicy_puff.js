// Spicy puff (Ramen shop): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ramen_shop_spicy_puff",
  name: "Spicy puff",
  theme: "ramen_shop",
  tags: ["status", "fire", "spicy", "hot", "chili", "cute"],
  cat: "status",
  element: "fire",
  size: "tap",
  loop: true,
  dur: 1.6,
  layers: [
    { id: "l1", name: "Little flames", kind: "emit", t0: 0, t1: 1.6, ease: "linear", a0: 1, a1: 1, y: -18, n: 3, w: 14, h: 4, s0: 3.6, s1: 2, rise: 14, sway: 2, cycles: 2, fin: 0.2, fout: 0.4, shape: "flame", colors: ["#ff7a4a", "#ffb04a"], core: "#fff2c0", seed: 13 },
    { id: "l2", name: "Steam puffs", kind: "emit", t0: 0, t1: 1.6, ease: "linear", a0: 0.8, a1: 0.8, y: -14, n: 2, w: 16, h: 2, s0: 3, s1: 7, rise: 18, drift: 10, cycles: 2, shape: "cloud", color: "#fff0ea", core: "#ffffff", seed: 2 },
  ],
};
