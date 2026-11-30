// Jukebox notes (Diner and drive-in): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "diner_jukebox_notes",
  name: "Jukebox notes",
  theme: "diner",
  tags: ["ambient", "music", "jukebox", "notes", "retro"],
  cat: "ambient",
  element: "music",
  size: "hit",
  loop: true,
  dur: 2.4,
  layers: [
    { id: "l1", name: "Notes", kind: "emit", t0: 0, t1: 2.4, ease: "linear", a0: 1, a1: 1, y: -30, n: 4, w: 24, h: 6, s0: 4.4, s1: 5.6, rise: 30, drift: 8, sway: 5, cycles: 2, fin: 0.15, fout: 0.4, shape: ["note", "notes"], colors: ["#ff6ad0", "#6af0dc", "#ffe066"], core: "#ffffff", seed: 13 },
    { id: "l2", name: "Glow", kind: "glow", t0: 0, t1: 2.4, ease: "linear", y: -30, s0: 24, s1: 24, a0: 0.25, a1: 0.25, color: "#ff8ad8", core: "#fff0fa", add: true },
  ],
};
