// A kite lying in the sand, its tail trailing: nobody has flown one in weeks (Dawnlight Beach's windless joke).
// Painted by render/roompieces/made.js.
export default {
  id: "kite_sand_1",
  name: "Grounded kite",
  cat: "Outdoor",
  tags: ["kite", "wind", "toy", "beach", "joke"],
  season: "all",
  size: [52, 15],
  rests: "floor",
  layer: "mid",
  hint: "A kite lying in the sand, waiting for wind",
  main: "beach_sky",
  light: -115,
  contact: { w: 32, a: 0.25 },
  shapes: [
    { id: "s1", name: "Tail", type: "line", pts: [[13, -3.5], [18, -1.5], [23, -3], [28, -1], [33, -1.8], [37, -0.6]], ramp: "beach_cloth", tone: 2, w: 0.8 },
    { id: "s2", name: "Bow", type: "ellipse", e: { cx: 20, cy: -2, rx: 1.8, ry: 1.1 }, ramp: "beach_shell", tone: 0.9, shade: 0.4, rim: 0.4 },
    { id: "s3", name: "Bow", type: "ellipse", e: { cx: 27, cy: -1.5, rx: 1.8, ry: 1.1 }, ramp: "beach_sun", tone: 0.7, shade: 0.4, rim: 0.4 },
    { id: "s4", name: "Bow", type: "ellipse", e: { cx: 34, cy: -1.4, rx: 1.6, ry: 1 }, ramp: "beach_shell", tone: 0.9, shade: 0.4, rim: 0.4 },
    { id: "s5", name: "Kite", type: "path", pts: [[-14, -3], [0, -12.5], [14, -5], [1, 1]], sharp: [0, 1, 2, 3], ramp: "beach_sky", tone: 0.7, shade: 0.5, rim: 0.5, cast: 0.3 },
    { id: "s6", name: "Panel", type: "path", pts: [[0, -12.5], [14, -5], [0.6, -4.2]], sharp: [0, 1, 2], ramp: "beach_coral", tone: 0.9, shade: 0.45, rim: 0.4, clip: "s5" },
    { id: "s7", name: "Panel", type: "path", pts: [[-14, -3], [0.6, -4.2], [1, 1]], sharp: [0, 1, 2], ramp: "beach_sun", tone: 0.6, shade: 0.45, rim: 0.4, clip: "s5" },
    { id: "s8", name: "Spar", type: "line", pts: [[-13.5, -3.1], [13.5, -5]], ramp: "beach_wood", tone: 2.2, w: 0.8, clip: "s5" },
    { id: "s9", name: "Spar", type: "line", pts: [[0, -12], [0.9, 0.6]], ramp: "beach_wood", tone: 2.2, w: 0.8, clip: "s5" },
    { id: "s10", name: "Sand", type: "path", pts: [[-16, 1.2], [-10, -0.6], [-4, 0], [-8, 1.6]], sharp: [0, 3], ramp: "beach_sand", tone: 0.9, shade: 0.4, rim: 0.5 },
  ],
};
