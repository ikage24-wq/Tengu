// Kuro's homemade dojo gate: two driftwood posts, a bowed crossbar painted tengu red, and a hand-cut board hung
// from it with his leaf mark (the Practice Field, docs/remakes/practice-field.md). Painted by
// render/roompieces/made.js.
export default {
  id: "kuro_gate_1",
  name: "Kuro's dojo gate",
  cat: "Outdoor",
  tags: ["gate", "dojo", "torii", "kuro", "driftwood"],
  season: "all",
  size: [70, 74],
  rests: "floor",
  layer: "mid",
  hint: "A little driftwood gate with a hand-painted board",
  main: "beach_wood",
  light: -115,
  contact: { w: 64, a: 0.25 },
  shapes: [
    { id: "s1", name: "Post", type: "path", pts: [[-27, 0], [-26, -60], [-20, -60], [-20.5, 0]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.8, shade: 0.5, rim: 0.4, texture: "grain", seed: 11, cast: 0.3 },
    { id: "s2", name: "Post", type: "path", pts: [[20.5, 0], [20, -60], [26, -60], [27, 0]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.8, shade: 0.5, rim: 0.4, texture: "grain", seed: 23, cast: 0.3 },
    { id: "s3", name: "Tie beam", type: "path", pts: [[-30, -50], [30, -50], [30, -45.5], [-30, -45.5]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.5, shade: 0.5, rim: 0.4, texture: "grain", seed: 5 },
    { id: "s4", name: "Crossbar", type: "path", pts: [[-36, -64], [-18, -61.5], [0, -61], [18, -61.5], [36, -64], [35, -70], [18, -67.5], [0, -67], [-18, -67.5], [-35, -70]], sharp: [0, 4, 5, 9], ramp: "beach_coral", tone: 1.3, shade: 0.5, rim: 0.45, gloss: 0.15, cast: 0.3 },
    { id: "s5", name: "Rope", type: "line", pts: [[-6, -45.5], [-5, -40]], ramp: "beach_cloth", tone: 2, w: 0.8 },
    { id: "s6", name: "Rope", type: "line", pts: [[6, -45.5], [5, -40]], ramp: "beach_cloth", tone: 2, w: 0.8 },
    { id: "s7", name: "Board", type: "path", pts: [[-9, -40.5], [9, -40], [8.5, -26], [-8.5, -26.5]], sharp: [0, 1, 2, 3], ramp: "beach_sand", tone: 0.8, shade: 0.45, rim: 0.4, texture: "grain", seed: 40, cast: 0.25 },
    { id: "s8", name: "Leaf mark", type: "path", pts: [[0, -38], [3.5, -34.5], [3, -31], [0, -28.5], [-3, -31], [-3.5, -34.5]], sharp: [0, 3], ramp: "beach_coral", tone: 1.6, shade: 0.3, rim: 0.3, outline: false },
    { id: "s9", name: "Leaf vein", type: "line", pts: [[0, -37], [0, -29.5]], ramp: "beach_coral", tone: 2.6, w: 0.6 },
    { id: "s10", name: "Wobble nail", type: "ellipse", e: { cx: -24, cy: -47.8, rx: 0.9, ry: 0.9 }, ramp: "beach_rock", tone: 2.5, outline: false },
    { id: "s11", name: "Wobble nail", type: "ellipse", e: { cx: 23.5, cy: -47.8, rx: 0.9, ry: 0.9 }, ramp: "beach_rock", tone: 2.5, outline: false },
  ],
};
