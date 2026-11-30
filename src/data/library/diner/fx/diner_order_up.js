// Order up! (Diner and drive-in): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "diner_order_up",
  name: "Order up!",
  theme: "diner",
  tags: ["feedback", "light", "bell", "order", "ding", "service"],
  cat: "feedback",
  element: "light",
  size: "hit",
  loop: false,
  dur: 1.1,
  layers: [
    { id: "l1", name: "Ding ring", kind: "ring", t0: 0, t1: 0.6, ease: "out", y: -8, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: "#ffe066", core: "#ffffff" },
    { id: "l2", name: "Bell", kind: "glyph", t0: 0, t1: 1.1, ease: "pop", y: -10, s0: 7, s1: 8, a0: 1, a1: 0, fadeOut: 0.3, shape: "star", wobble: 12, wobK: 2, color: "#ffd860", core: "#fff8d8" },
    { id: "l3", name: "Words", kind: "text", t0: 0.1, t1: 1.1, ease: "out", y: -30, s0: 8, s1: 9, a0: 1, a1: 0, fadeOut: 0.3, text: "ORDER UP!", wave: 2, color: "#ff6a78", core: "#ffe8ec" },
    { id: "l4", name: "Sparkles", kind: "icons", t0: 0, t1: 0.8, ease: "out", y: -10, n: 6, s0: 3, s1: 1.4, a0: 1, a1: 0, spread0: 4, spread1: 22, shape: "sparkle", colors: ["#ffe066", "#ff9ae0", "#8af0e0"], core: "#ffffff", seed: 3 },
  ],
};
