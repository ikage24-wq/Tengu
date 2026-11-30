// Lantern glow (Ramen shop): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ramen_shop_lantern_glow",
  name: "Lantern glow",
  theme: "ramen_shop",
  tags: ["ambient", "light", "lantern", "night", "warm", "glow"],
  cat: "ambient",
  element: "light",
  size: "big",
  loop: true,
  dur: 3.2,
  layers: [
    { id: "l1", name: "Warm breath", kind: "glow", t0: 0, t1: 3.2, ease: "linear", s0: 30, s1: 30, a0: 0.4, a1: 0.4, color: "#ffb46a", core: "#fff2d0", add: true },
    { id: "l2", name: "Floating motes", kind: "drift", t0: 0, t1: 3.2, ease: "linear", a0: 0.9, a1: 0.9, w: 120, h: 80, n: 7, s0: 2, s1: 2, cycles: -1, sway: 6, swayK: 2, twinkle: 0.5, shape: "mote", colors: ["#ffd890", "#ffb46a"], core: "#fff6e0", seed: 9 },
  ],
};
