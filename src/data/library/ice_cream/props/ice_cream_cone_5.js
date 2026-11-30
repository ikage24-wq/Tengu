// Triple cone (Ice cream parlour): a prop drafted by its generator (cone, seed 5) and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ice_cream_cone_5",
  name: "Triple cone",
  theme: "ice_cream",
  family: "cone",
  seed: 5,
  cat: "Food",
  tags: ["food", "ice cream", "cone", "sweet", "cold"],
  season: "all",
  size: [21, 41],
  detail: 8,
  rests: "shelf",
  layer: "mid",
  hint: "triple cone, ice cream",
  light: -115,
  params: { n: 1.11, a: "berry", b: "bubblegum", c: "bubblegum", top: "none" },
  shapes: [
    { id: "s1", name: "Stand foot", type: "ellipse", e: { cx: 0, cy: -0.6, rx: 6, ry: 1.4 }, tone: 0.6, shade: 0.75, rim: 0.65, ramp: "chrome", gloss: 0.75 },
    { id: "s2", name: "Stand stem", type: "path", soft: false, pts: [[-0.9, -6.5], [-0.8, -6.7], [-0.7, -6.9], [-0.4, -7], [0.4, -7], [0.7, -6.9], [0.8, -6.7], [0.9, -6.5], [0.9, -1.3], [0.8, -1], [0.7, -0.9], [0.4, -0.8], [-0.4, -0.8], [-0.6, -0.9], [-0.8, -1], [-0.9, -1.3]], tone: 0.6, shade: 0.75, rim: 0.65, ramp: "chrome", gloss: 0.75 },
    { id: "s3", name: "Waffle cone", type: "path", soft: false, pts: [[-6.3, -23], [6.3, -23], [0.8, -7], [-0.8, -7]], tone: 0.8, shade: 0.55, rim: 0.4, ramp: "wafer", texture: "weave", seed: 3 },
    { id: "s4", name: "Cone rim", type: "path", soft: false, pts: [[-7.1, -23.2], [-6.9, -23.9], [-6.4, -24.4], [-5.7, -24.6], [5.7, -24.6], [6.4, -24.4], [6.9, -23.9], [7.1, -23.2], [7.1, -22.8], [6.9, -22.1], [6.4, -21.6], [5.7, -21.4], [-5.7, -21.4], [-6.4, -21.6], [-6.9, -22.1], [-7.1, -22.8]], tone: 0.5, shade: 0.4, rim: 0.4, ramp: "wafer" },
    { id: "s5", name: "Stand ring", type: "line", pts: [[3.3, -14.2], [3, -13.7], [2.1, -13.3], [0.7, -13], [-0.7, -13], [-2.1, -13.3], [-3, -13.7], [-3.3, -14.2], [-3, -14.7], [-2.1, -15.1], [-0.7, -15.4], [0.7, -15.4], [2.1, -15.1], [3, -14.7], [3.3, -14.2]], w: 1.2, tone: 0.6, ramp: "chrome" },
    { id: "s6", name: "Scoop", type: "path", pts: [[6.3, -28.3], [5.6, -25.8], [3.8, -23.8], [1.1, -22.7], [-1.8, -22.9], [-4.4, -24], [-6.3, -25.8], [-6.9, -28.3], [-6.3, -30.7], [-4.5, -32.7], [-1.9, -33.8], [1.1, -33.8], [3.9, -32.9], [5.9, -30.9]], tone: 0.7, shade: 0.5, rim: 0.45, ramp: "berry", gloss: 0.35, cast: 0.35 },
    { id: "s7", name: "Scoop frill", type: "path", soft: false, pts: [[-7.1, -26.3], [-7.3, -24.1], [-5.4, -22.5], [-3.4, -24.1], [-1.4, -22.5], [0.6, -24.1], [2.6, -22.5], [4.5, -24.1], [6.5, -22.5], [6.3, -26.3]], tone: 0.85, shade: 0.5, rim: 0.3, ramp: "berry", gloss: 0.2 },
    { id: "s8", name: "Shine", type: "line", pts: [[-4, -30.3], [-1.4, -32.6]], w: 1.06, color: "#fffdf6", alpha: 0.75, taper: true, clip: "s6" },
  ],
};
