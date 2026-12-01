// Kuro's archery target on a little easel: rings painted round a bullseye nobody has hit, three arrows stuck
// everywhere but in it (one in the frame, one in the grass) (the Practice Field). Painted by
// render/roompieces/made.js.
export default {
  id: "target_board_1",
  name: "Missed target",
  cat: "Outdoor",
  tags: ["target", "archery", "dojo", "kuro", "joke"],
  season: "all",
  size: [44, 46],
  rests: "floor",
  layer: "mid",
  hint: "A target with every arrow nowhere near the middle",
  main: "beach_wood",
  light: -115,
  contact: { w: 34, a: 0.25 },
  shapes: [
    { id: "s1", name: "Leg", type: "line", pts: [[-9, 0], [-4, -22]], ramp: "beach_wood", tone: 2, w: 2 },
    { id: "s2", name: "Leg", type: "line", pts: [[9, 0], [4, -22]], ramp: "beach_wood", tone: 2, w: 2 },
    { id: "s3", name: "Back leg", type: "line", pts: [[0, -22], [3, 0]], ramp: "beach_wood", tone: 2.5, w: 1.6 },
    { id: "s4", name: "Target", type: "ellipse", e: { cx: 0, cy: -27, rx: 14, ry: 14 }, ramp: "beach_sand", tone: 0.6, shade: 0.45, rim: 0.4, texture: "weave", seed: 6, cast: 0.3 },
    { id: "s5", name: "Ring", type: "ellipse", e: { cx: 0, cy: -27, rx: 10.5, ry: 10.5 }, ramp: "beach_coral", tone: 1, shade: 0.35, rim: 0.3 },
    { id: "s6", name: "Ring", type: "ellipse", e: { cx: 0, cy: -27, rx: 7, ry: 7 }, ramp: "beach_cloth", tone: 0.2, shade: 0.3, rim: 0.3 },
    { id: "s7", name: "Bullseye", type: "ellipse", e: { cx: 0, cy: -27, rx: 3.5, ry: 3.5 }, ramp: "beach_sun", tone: 0.7, shade: 0.3, rim: 0.3, gloss: 0.3 },
    { id: "s8", name: "Arrow", type: "line", pts: [[11, -36], [20, -41]], ramp: "beach_wood", tone: 2.2, w: 0.9 },
    { id: "s9", name: "Fletching", type: "path", pts: [[18, -40.5], [22, -44], [21.5, -40], [20.5, -39]], sharp: [0, 1, 2, 3], ramp: "beach_shell", tone: 1, shade: 0.4, rim: 0.4 },
    { id: "s10", name: "Arrow", type: "line", pts: [[-12, -18], [-21, -15]], ramp: "beach_wood", tone: 2.2, w: 0.9 },
    { id: "s11", name: "Fletching", type: "path", pts: [[-19, -15.5], [-23.5, -16.5], [-22, -13.5], [-20.5, -14]], sharp: [0, 1, 2, 3], ramp: "beach_sky", tone: 0.9, shade: 0.4, rim: 0.4 },
    { id: "s12", name: "Arrow in the grass", type: "line", pts: [[17, 0], [21, -9]], ramp: "beach_wood", tone: 2.2, w: 0.9 },
    { id: "s13", name: "Fletching", type: "path", pts: [[20.5, -7.5], [23.5, -11.5], [22.5, -7], [21.5, -6.5]], sharp: [0, 1, 2, 3], ramp: "beach_shell", tone: 1, shade: 0.4, rim: 0.4 },
  ],
};
