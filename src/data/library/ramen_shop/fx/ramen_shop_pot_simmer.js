// Pot simmer (Ramen shop): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ramen_shop_pot_simmer",
  name: "Pot simmer",
  theme: "ramen_shop",
  tags: ["ambient", "water", "pot", "boil", "bubbles", "kitchen"],
  cat: "ambient",
  element: "water",
  size: "hit",
  loop: true,
  dur: 2,
  layers: [
    { id: "l1", name: "Boil bubbles", kind: "emit", t0: 0, t1: 2, ease: "linear", a0: 1, a1: 1, n: 6, w: 26, h: 3, s0: 1.6, s1: 3.2, rise: 6, cycles: 3, fin: 0.2, fout: 0.3, shape: "bubble", colors: ["#fff6e0", "#ffffff"], core: "#ffffff", seed: 11 },
    { id: "l2", name: "Steam", kind: "emit", t0: 0, t1: 2, ease: "linear", a0: 0.8, a1: 0.8, y: -6, n: 5, w: 26, h: 4, s0: 5, s1: 14, rise: 50, sway: 5, cycles: 2, fin: 0.2, fout: 0.6, shape: "mist", colors: ["#f6f2fa", "#ffffff"], core: "#ffffff", seed: 4 },
  ],
};
