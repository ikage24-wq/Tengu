// Neon buzz (Diner and drive-in): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "diner_neon_buzz",
  name: "Neon buzz",
  theme: "diner",
  tags: ["ambient", "light", "neon", "sign", "night"],
  cat: "ambient",
  element: "light",
  size: "hit",
  loop: true,
  dur: 2.4,
  layers: [
    { id: "l1", name: "Neon glow", kind: "glow", t0: 0, t1: 2.4, ease: "linear", s0: 26, s1: 26, a0: 0.45, a1: 0.45, color: "#ff6ad0", core: "#fff0fa", add: true },
    { id: "l2", name: "Flicker", kind: "glow", t0: 1.5, t1: 1.66, ease: "linear", s0: 32, s1: 30, a0: 0.5, a1: 0, color: "#ff8ae0", core: "#ffffff", add: true },
    { id: "l3", name: "Twinkles", kind: "emit", t0: 0, t1: 2.4, ease: "linear", a0: 1, a1: 1, n: 3, w: 40, h: 14, s0: 2.6, s1: 1.4, rise: 6, cycles: 2, shape: "sparkle", colors: ["#ff9ae0", "#9af0e8"], core: "#ffffff", seed: 11 },
  ],
};
