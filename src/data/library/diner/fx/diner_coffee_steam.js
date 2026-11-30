// Coffee steam (Diner and drive-in): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "diner_coffee_steam",
  name: "Coffee steam",
  theme: "diner",
  tags: ["ambient", "water", "coffee", "steam", "hot", "cosy"],
  cat: "ambient",
  element: "water",
  size: "tap",
  loop: true,
  dur: 3,
  layers: [
    { id: "l1", name: "Steam curls", kind: "emit", t0: 0, t1: 3, ease: "linear", a0: 0.75, a1: 0.75, n: 4, w: 6, h: 2, s0: 3, s1: 8, rise: 30, sway: 4, swayHz: 1.4, cycles: 2, fin: 0.25, fout: 0.55, shape: "mist", colors: ["#fbf6ff", "#ffffff"], core: "#ffffff", seed: 7 },
  ],
};
