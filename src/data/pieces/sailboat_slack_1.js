// A little sailboat going nowhere: its sail hangs slack off the boom and its pennant droops straight down (Sunny
// Dock's becalmed bay: the wind hasn't blown in weeks). Floats on a quay as `{ kind: 'piece' }` (render/quay.js).
// Painted by render/roompieces/made.js; `accent` is the sail's colour.
export default {
  id: "sailboat_slack_1",
  name: "Becalmed sailboat",
  cat: "Outdoor",
  tags: ["boat", "sail", "sea", "wind", "joke"],
  season: "all",
  size: [62, 70],
  rests: "free",
  layer: "mid",
  hint: "A sailboat with its sail hanging slack",
  main: "beach_wood",
  accent: "beach_cloth",
  light: -115,
  shapes: [
    { id: "s1", name: "Mast", type: "line", pts: [[-2, -10], [-2, -66]], ramp: "beach_wood", tone: 2.2, w: 1.8 },
    { id: "s2", name: "Drooping boom", type: "line", pts: [[-2, -30], [8, -24], [19, -17]], ramp: "beach_wood", tone: 2.3, w: 1.3 },
    { id: "s3", name: "Slack sail", type: "path", pts: [[-1, -63], [2.5, -57], [3, -50], [1.5, -44], [4.5, -38], [9, -31], [14, -24], [18, -18], [13, -21.5], [7, -24.5], [2.5, -27.5], [-1, -29]], sharp: [0, 7, 11], ramp: "accent", tone: 0.5, shade: 0.55, rim: 0.4, texture: "folds", seed: 21, cast: 0.25 },
    { id: "s4", name: "Sag fold", type: "line", pts: [[0.5, -58], [1.5, -50], [0.5, -44], [3, -38], [7, -32]], ramp: "accent", tone: 1.7, w: 0.8, taper: true, clip: "s3" },
    { id: "s9", name: "Sag fold", type: "line", pts: [[2, -36], [6, -29], [11, -24]], ramp: "accent", tone: 1.7, w: 0.7, taper: true, clip: "s3" },
    { id: "s5", name: "Pennant", type: "path", pts: [[-1.5, -66], [0.5, -66], [0.2, -58], [-1, -55], [-1.5, -58]], sharp: [0, 1], ramp: "beach_coral", tone: 1, shade: 0.4, rim: 0.4 },
    { id: "s6", name: "Hull", type: "path", pts: [[-28, -12], [26, -12], [22, -4], [14, 0], [-16, 0], [-24, -5]], sharp: [0, 1], ramp: "beach_wood", tone: 1.4, shade: 0.55, rim: 0.45, texture: "grain", seed: 33, cast: 0.3 },
    { id: "s7", name: "Stripe", type: "path", pts: [[-27, -9.5], [25, -9.5], [24, -7], [-26, -7]], sharp: [0, 1, 2, 3], ramp: "beach_coral", tone: 0.9, shade: 0.4, rim: 0.3, clip: "s6" },
    { id: "s8", name: "Rail", type: "line", pts: [[-28, -12], [26, -12]], ramp: "beach_wood", tone: 2.4, w: 1.1 },
  ],
};
