// Ramen steam (Ramen shop): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ramen_shop_bowl_steam",
  name: "Ramen steam",
  theme: "ramen_shop",
  tags: ["ambient", "water", "steam", "ramen", "hot", "cosy"],
  cat: "ambient",
  element: "water",
  size: "hit",
  loop: true,
  dur: 3,
  layers: [
    { id: "l1", name: "Steam", kind: "emit", t0: 0, t1: 3, ease: "linear", a0: 0.85, a1: 0.85, n: 6, w: 22, h: 3, s0: 4, s1: 12, rise: 46, sway: 5, swayHz: 1.2, drift: 3, cycles: 2, fin: 0.2, fout: 0.55, shape: "mist", colors: ["#fbf6ff", "#ffffff"], core: "#ffffff", seed: 7 },
    { id: "l2", name: "Warm glint", kind: "emit", t0: 0, t1: 3, ease: "linear", a0: 1, a1: 1, y: -10, n: 2, w: 20, h: 4, s0: 2.4, s1: 1.2, rise: 14, cycles: 2, shape: "sparkle", color: "#fff2c8", core: "#ffffff", seed: 3 },
  ],
};
