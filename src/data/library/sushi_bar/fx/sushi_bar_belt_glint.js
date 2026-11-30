// Belt glints (Sushi bar): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "sushi_bar_belt_glint",
  name: "Belt glints",
  theme: "sushi_bar",
  tags: ["ambient", "light", "conveyor", "shine", "plates"],
  cat: "ambient",
  element: "light",
  size: "big",
  loop: true,
  dur: 2.4,
  layers: [
    { id: "l1", name: "Glints", kind: "drift", t0: 0, t1: 2.4, ease: "linear", a0: 0.9, a1: 0.9, w: 200, h: 16, n: 5, s0: 2.6, s1: 2.6, cycles: 0, xcycles: 1, twinkle: 0.6, twK: 3, shape: "sparkle", colors: ["#ffffff", "#fff2d8"], core: "#ffffff", seed: 6 },
  ],
};
