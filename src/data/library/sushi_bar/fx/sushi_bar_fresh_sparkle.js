// Fresh! (Sushi bar): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "sushi_bar_fresh_sparkle",
  name: "Fresh!",
  theme: "sushi_bar",
  tags: ["feedback", "water", "fresh", "fish", "sparkle", "pickup"],
  cat: "feedback",
  element: "water",
  size: "tap",
  loop: false,
  dur: 1,
  layers: [
    { id: "l1", name: "Splash", kind: "icons", t0: 0, t1: 0.7, ease: "out", n: 5, s0: 3, s1: 2, a0: 1, a1: 0, spread0: 2, spread1: 16, rise: 6, fall: 10, shape: "drop", colors: ["#8ad0ff", "#c8ecff"], core: "#ffffff", seed: 5 },
    { id: "l2", name: "Sparkles", kind: "icons", t0: 0.05, t1: 0.9, ease: "out", y: -6, n: 5, s0: 3.2, s1: 1.4, a0: 1, a1: 0, spread0: 4, spread1: 18, shape: "sparkle", colors: ["#ffffff", "#ffe6c8"], core: "#ffffff", seed: 12 },
    { id: "l3", name: "Words", kind: "text", t0: 0.05, t1: 1, ease: "out", y: -24, s0: 7, s1: 8, a0: 1, a1: 0, fadeOut: 0.3, text: "FRESH!", wave: 1.5, color: "#4a8ac8", core: "#e8f6ff" },
  ],
};
