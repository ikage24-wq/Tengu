// A tuft of sea thrift growing out of a crack in a cliff: grassy blades and two pink pom-pom flowers (Dawnlight
// Beach's cove). Sits on a wall at its crack. Painted by render/roompieces/made.js.
export default {
  id: "cliff_tuft_1",
  name: "Cliff thrift",
  cat: "Plants",
  tags: ["thrift", "cliff", "crack", "flower", "beach"],
  season: "all",
  size: [22, 20],
  rests: "wall",
  mount: "grows",
  layer: "mid",
  hint: "Sea thrift growing from a crack in the rock",
  main: "beach_frond",
  light: -115,
  shapes: [
    { id: "s1", name: "Crack", type: "ellipse", e: { cx: 0, cy: 0.5, rx: 8, ry: 2 }, ramp: "beach_rock", tone: 3, shade: 0.2, rim: 0 },
    { id: "s2", name: "Crack line", type: "line", pts: [[7, 1], [11, 3], [13, 6]], ramp: "beach_rock", tone: 3, w: 0.8, taper: true },
    { id: "s3", name: "Blade", type: "path", pts: [[-6, 0], [-9.5, -10], [-3.5, -1]], sharp: [0, 1, 2], ramp: "beach_frond", tone: 1.3, shade: 0.4, rim: 0.4 },
    { id: "s4", name: "Blade", type: "path", pts: [[-2.5, 0], [-3, -13], [1, 0]], sharp: [0, 1, 2], ramp: "beach_frond", tone: 1.1, shade: 0.4, rim: 0.4 },
    { id: "s5", name: "Blade", type: "path", pts: [[2, 0], [6.5, -11], [5, 0.5]], sharp: [0, 1, 2], ramp: "beach_frond", tone: 1.2, shade: 0.4, rim: 0.4 },
    { id: "s6", name: "Blade", type: "path", pts: [[4, 0.5], [10.5, -6], [7, 1.5]], sharp: [0, 1, 2], ramp: "beach_frond", tone: 1.4, shade: 0.4, rim: 0.4 },
    { id: "s7", name: "Stalk", type: "line", pts: [[-1, -1], [-1.5, -8], [-1, -14]], ramp: "beach_frond", tone: 2, w: 0.7 },
    { id: "s8", name: "Stalk", type: "line", pts: [[3, -1], [4.5, -8], [5.5, -12]], ramp: "beach_frond", tone: 2, w: 0.7 },
    { id: "s9", name: "Flower", type: "ellipse", e: { cx: -1, cy: -16, rx: 3.2, ry: 3 }, ramp: "beach_shell", tone: 0.85, shade: 0.45, rim: 0.5, gloss: 0.2 },
    { id: "s10", name: "Flower", type: "ellipse", e: { cx: 5.8, cy: -14, rx: 2.7, ry: 2.5 }, ramp: "beach_shell", tone: 0.95, shade: 0.45, rim: 0.5, gloss: 0.2 },
  ],
};
