// A rope swing hanging from a branch: two ropes knotted at the top and a worn plank seat (the Practice Field's
// blossom tree). Hung by its top. Painted by render/roompieces/made.js.
export default {
  id: "rope_swing_1",
  name: "Rope swing",
  cat: "Outdoor",
  tags: ["swing", "rope", "tree", "play"],
  season: "all",
  size: [26, 74],
  rests: "hang",
  layer: "mid",
  hint: "A rope swing with a plank seat",
  main: "beach_wood",
  light: -115,
  shapes: [
    { id: "s1", name: "Rope", type: "line", pts: [[-9, 0], [-10, 35], [-10.5, 68]], ramp: "beach_sand", tone: 2, w: 1.2 },
    { id: "s2", name: "Rope", type: "line", pts: [[9, 0], [10, 35], [10.5, 68]], ramp: "beach_sand", tone: 2, w: 1.2 },
    { id: "s3", name: "Knot", type: "ellipse", e: { cx: -9, cy: 1, rx: 2, ry: 1.6 }, ramp: "beach_sand", tone: 1.8, shade: 0.4, rim: 0.4 },
    { id: "s4", name: "Knot", type: "ellipse", e: { cx: 9, cy: 1, rx: 2, ry: 1.6 }, ramp: "beach_sand", tone: 1.8, shade: 0.4, rim: 0.4 },
    { id: "s5", name: "Seat", type: "path", pts: [[-13, 67], [13, 67], [12.5, 72], [-12.5, 72]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.6, shade: 0.5, rim: 0.45, texture: "grain", seed: 19, cast: 0.3 },
    { id: "s6", name: "Worn spot", type: "ellipse", e: { cx: 0, cy: 68.2, rx: 6, ry: 0.9 }, ramp: "beach_wood", tone: 1, outline: false },
  ],
};
