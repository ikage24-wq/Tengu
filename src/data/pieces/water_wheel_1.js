// A mill's water wheel: eight paddles round a timber rim, turned by the river (Sprout Village: the windmill can't
// turn without wind, so the miller put a wheel in the river). Centred on its hub: placed with `spin` it turns
// (render/roomsheet.js). Painted by render/roompieces/made.js.
export default {
  id: "water_wheel_1",
  name: "Water wheel",
  cat: "Outdoor",
  tags: ["wheel", "mill", "river", "water"],
  season: "all",
  size: [84, 84],
  rests: "free",
  layer: "mid",
  hint: "A mill's water wheel; give it a spin to turn it",
  main: "beach_wood",
  light: -115,
  shapes: [
    { id: "p0", name: "Paddle", type: "path", pts: [[27.0, 4.2], [40.0, 4.2], [40.0, -4.2], [27.0, -4.2]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.6, shade: 0.5, rim: 0.4, texture: "grain", seed: 10 },
    { id: "p1", name: "Paddle", type: "path", pts: [[16.1, 22.1], [25.3, 31.3], [31.3, 25.3], [22.1, 16.1]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.6, shade: 0.5, rim: 0.4, texture: "grain", seed: 11 },
    { id: "p2", name: "Paddle", type: "path", pts: [[-4.2, 27.0], [-4.2, 40.0], [4.2, 40.0], [4.2, 27.0]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.6, shade: 0.5, rim: 0.4, texture: "grain", seed: 12 },
    { id: "p3", name: "Paddle", type: "path", pts: [[-22.1, 16.1], [-31.3, 25.3], [-25.3, 31.3], [-16.1, 22.1]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.6, shade: 0.5, rim: 0.4, texture: "grain", seed: 13 },
    { id: "p4", name: "Paddle", type: "path", pts: [[-27.0, -4.2], [-40.0, -4.2], [-40.0, 4.2], [-27.0, 4.2]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.6, shade: 0.5, rim: 0.4, texture: "grain", seed: 14 },
    { id: "p5", name: "Paddle", type: "path", pts: [[-16.1, -22.1], [-25.3, -31.3], [-31.3, -25.3], [-22.1, -16.1]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.6, shade: 0.5, rim: 0.4, texture: "grain", seed: 15 },
    { id: "p6", name: "Paddle", type: "path", pts: [[4.2, -27.0], [4.2, -40.0], [-4.2, -40.0], [-4.2, -27.0]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.6, shade: 0.5, rim: 0.4, texture: "grain", seed: 16 },
    { id: "p7", name: "Paddle", type: "path", pts: [[22.1, -16.1], [31.3, -25.3], [25.3, -31.3], [16.1, -22.1]], sharp: [0, 1, 2, 3], ramp: "beach_wood", tone: 1.6, shade: 0.5, rim: 0.4, texture: "grain", seed: 17 },
    { id: "s0", name: "Spoke", type: "line", pts: [[-29.0, -0.0], [29.0, 0.0]], ramp: "beach_wood", tone: 2.2, w: 2.2 },
    { id: "s1", name: "Spoke", type: "line", pts: [[-20.5, -20.5], [20.5, 20.5]], ramp: "beach_wood", tone: 2.2, w: 2.2 },
    { id: "s2", name: "Spoke", type: "line", pts: [[-0.0, -29.0], [0.0, 29.0]], ramp: "beach_wood", tone: 2.2, w: 2.2 },
    { id: "s3", name: "Spoke", type: "line", pts: [[20.5, -20.5], [-20.5, 20.5]], ramp: "beach_wood", tone: 2.2, w: 2.2 },
    { id: "rim", name: "Rim", type: "line", pts: [[29.0, 0.0], [28.3, 6.5], [26.1, 12.6], [22.7, 18.1], [18.1, 22.7], [12.6, 26.1], [6.5, 28.3], [0.0, 29.0], [-6.5, 28.3], [-12.6, 26.1], [-18.1, 22.7], [-22.7, 18.1], [-26.1, 12.6], [-28.3, 6.5], [-29.0, 0.0], [-28.3, -6.5], [-26.1, -12.6], [-22.7, -18.1], [-18.1, -22.7], [-12.6, -26.1], [-6.5, -28.3], [-0.0, -29.0], [6.5, -28.3], [12.6, -26.1], [18.1, -22.7], [22.7, -18.1], [26.1, -12.6], [28.3, -6.5], [29.0, -0.0]], ramp: "beach_wood", tone: 1.9, w: 3.4 },
    { id: "rim2", name: "Inner rim", type: "line", pts: [[21.0, 0.0], [20.5, 4.7], [18.9, 9.1], [16.4, 13.1], [13.1, 16.4], [9.1, 18.9], [4.7, 20.5], [0.0, 21.0], [-4.7, 20.5], [-9.1, 18.9], [-13.1, 16.4], [-16.4, 13.1], [-18.9, 9.1], [-20.5, 4.7], [-21.0, 0.0], [-20.5, -4.7], [-18.9, -9.1], [-16.4, -13.1], [-13.1, -16.4], [-9.1, -18.9], [-4.7, -20.5], [-0.0, -21.0], [4.7, -20.5], [9.1, -18.9], [13.1, -16.4], [16.4, -13.1], [18.9, -9.1], [20.5, -4.7], [21.0, -0.0]], ramp: "beach_wood", tone: 2.3, w: 1.6 },
    { id: "hub", name: "Hub", type: "ellipse", e: { cx: 0, cy: 0, rx: 6, ry: 6 }, ramp: "beach_wood", tone: 1.5, shade: 0.5, rim: 0.5, gloss: 0.3 },
    { id: "pin", name: "Pin", type: "ellipse", e: { cx: 0, cy: 0, rx: 2.2, ry: 2.2 }, ramp: "beach_rock", tone: 1.8, shade: 0.3, rim: 0.3, gloss: 0.5 },
  ],
};
