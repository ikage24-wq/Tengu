// A gull's nest of driftwood twigs with two speckled eggs, tucked on a cliff shelf (Dawnlight Beach's cove). No
// bird: every animal in the game is a live one on the creature rig. Painted by render/roompieces/made.js.
export default {
  id: "gull_nest_1",
  name: "Gull's nest",
  cat: "Plants",
  tags: ["nest", "egg", "bird", "cliff", "beach"],
  season: "all",
  size: [28, 16],
  rests: "floor",
  layer: "mid",
  hint: "A twig nest with two eggs",
  main: "beach_bark",
  light: -115,
  contact: { w: 22, a: 0.25 },
  shapes: [
    { id: "s1", name: "Nest", type: "path", pts: [[-12.5, -1], [-12, -6], [-7, -9.5], [0, -10.5], [7, -9.5], [12, -6], [12.5, -1], [6, 1], [-6, 1]], sharp: [0, 6], ramp: "beach_bark", tone: 1.5, shade: 0.5, rim: 0.4, texture: "grain", seed: 31, cast: 0.3 },
    { id: "s2", name: "Egg", type: "ellipse", e: { cx: -3, cy: -11, rx: 3.2, ry: 4 }, ramp: "beach_cloth", tone: 0.3, shade: 0.4, rim: 0.5, gloss: 0.5, texture: "speckle", seed: 12 },
    { id: "s3", name: "Egg", type: "ellipse", e: { cx: 3.2, cy: -10.2, rx: 3, ry: 3.7 }, ramp: "beach_sky", tone: 0.4, shade: 0.4, rim: 0.5, gloss: 0.5, texture: "speckle", seed: 27 },
    { id: "s4", name: "Front twigs", type: "path", pts: [[-12.5, -4.5], [-6, -2.5], [0, -1.8], [6, -2.5], [12.5, -4.5], [12.5, -1], [6, 1], [-6, 1], [-12.5, -1]], sharp: [0, 4, 5, 8], ramp: "beach_bark", tone: 1.9, shade: 0.5, rim: 0.4, texture: "grain", seed: 40 },
    { id: "s5", name: "Twig", type: "line", pts: [[-11, -3.5], [-3, -2.8], [5, -3.2], [11, -4.5]], ramp: "beach_bark", tone: 2.6, w: 0.8 },
    { id: "s6", name: "Stray twig", type: "line", pts: [[9, -6], [14, -9]], ramp: "beach_bark", tone: 2.3, w: 0.7, taper: true },
  ],
};
