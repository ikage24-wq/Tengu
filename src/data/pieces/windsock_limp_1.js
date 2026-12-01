// A windsock hanging straight down its pole: the windless isle's joke ("the wind hasn't blown in weeks"; Dawnlight
// Beach's clifftop). Painted by render/roompieces/made.js.
export default {
  id: "windsock_limp_1",
  name: "Limp windsock",
  cat: "Outdoor",
  tags: ["windsock", "wind", "pole", "beach", "joke"],
  season: "all",
  size: [14, 62],
  rests: "floor",
  layer: "mid",
  hint: "A windsock with no wind to fill it",
  main: "beach_wood",
  light: -115,
  contact: { w: 12, a: 0.25 },
  shapes: [
    { id: "s1", name: "Sand heap", type: "ellipse", e: { cx: 0, cy: -0.5, rx: 6, ry: 1.8 }, ramp: "beach_sand", tone: 1, shade: 0.4, rim: 0.4 },
    { id: "s2", name: "Pole", type: "line", pts: [[0, 0], [0, -58]], ramp: "beach_wood", tone: 2.2, w: 2 },
    { id: "s3", name: "Knob", type: "ellipse", e: { cx: 0, cy: -59.5, rx: 1.8, ry: 1.8 }, ramp: "beach_coral", tone: 1.2, shade: 0.4, rim: 0.4, gloss: 0.4 },
    { id: "s4", name: "Sock", type: "path", pts: [[0.8, -56], [5.6, -56], [5.2, -46], [4.3, -37], [3, -34.5], [1.8, -37], [1.2, -46]], sharp: [0, 1], ramp: "beach_coral", tone: 0.8, shade: 0.5, rim: 0.4, texture: "folds", seed: 8 },
    { id: "s5", name: "Stripe", type: "path", pts: [[0.9, -51.5], [5.4, -51.5], [5.2, -48], [1.1, -48]], sharp: [0, 1, 2, 3], ramp: "beach_cloth", tone: 0.2, shade: 0.4, rim: 0.3, clip: "s4" },
    { id: "s6", name: "Stripe", type: "path", pts: [[1.2, -44], [5.1, -44], [4.8, -40.5], [1.5, -40.5]], sharp: [0, 1, 2, 3], ramp: "beach_cloth", tone: 0.2, shade: 0.4, rim: 0.3, clip: "s4" },
    { id: "s7", name: "Ring", type: "ellipse", e: { cx: 3.2, cy: -56, rx: 2.6, ry: 0.9 }, ramp: "beach_wood", tone: 2.4, shade: 0.3, rim: 0.3 },
  ],
};
