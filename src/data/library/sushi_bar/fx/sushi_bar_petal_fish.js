// Lucky fish (Sushi bar): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "sushi_bar_petal_fish",
  name: "Lucky fish",
  theme: "sushi_bar",
  tags: ["pickup", "water", "fish", "lucky", "bubbles"],
  cat: "pickup",
  element: "water",
  size: "hit",
  loop: false,
  dur: 1.1,
  layers: [
    { id: "l1", name: "Glow", kind: "glow", t0: 0, t1: 0.5, ease: "out", s0: 6, s1: 20, a0: 0.8, a1: 0, color: "#ffb48a", core: "#ffffff", add: true },
    { id: "l2", name: "Bubbles", kind: "icons", t0: 0, t1: 1, ease: "out", n: 6, s0: 2.6, s1: 3.4, a0: 1, a1: 0, spread0: 3, spread1: 18, rise: 18, shape: "bubble", colors: ["#a8dcff", "#d8f0ff"], core: "#ffffff", seed: 8 },
    { id: "l3", name: "Coin", kind: "glyph", t0: 0, t1: 1.1, ease: "pop", y: -12, s0: 5, s1: 6, a0: 1, a1: 0, fadeOut: 0.3, shape: "coin", flip: 2, color: "#ffd04a", core: "#fff6c8" },
  ],
};
