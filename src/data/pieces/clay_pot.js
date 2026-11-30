// Clay pot: a piece painted in Tengu Studio's art editor (docs/studio.md, "Art"), painted by
// render/roompieces/made.js. The studio writes this file (never by hand).
export default {
  id: "clay_pot",
  name: "Clay pot",
  rests: "shelf",
  layer: "mid",
  main: "rose",
  accent: "cream",
  light: -115,
  contact: { w: 30, a: 0.32 },
  shapes: [
    { id: "s1", name: "Belly", type: "path", pts: [[0, 0], [-7.5, 0], [-9.5, -1.5], [-13.5, -7], [-15.5, -14.5], [-13.5, -21.5], [-9, -25.5], [-7, -27.5], [0, -28]], mirror: true, ramp: "main", tone: 1, shade: 0.65, rim: 0.4, gloss: 0.3, texture: "speckle", seed: 3, sharp: [1] },
    { id: "s2", name: "Band", type: "path", pts: [[-16, -17], [0, -14.8], [16, -17], [16, -13.6], [0, -11.4], [-16, -13.6]], ramp: "accent", tone: 1.1, shade: 0.55, outline: false, rim: 0.2, clip: "s1" },
    { id: "s3", name: "Lip", type: "ellipse", e: { cx: 0, cy: -28.2, rx: 8.8, ry: 2.5 }, ramp: "main", tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.5 },
    { id: "s4", name: "Mouth", type: "ellipse", e: { cx: 0, cy: -28.3, rx: 6.4, ry: 1.6 }, ramp: "main", tone: 3.6, shade: 0, outline: false, clip: "s3" },
  ],
};
