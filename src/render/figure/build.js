// The figure's builds (render/figure/): what a body measures and how it is shaped. A build is only
// numbers: where the joints are, how long the bones are, and each part of the body as a row of rings
// (an oval slice of it at one place along its bone: half its width, half its depth, and how far its
// middle sits off the bone). body.js turns these into the solid body; nothing here draws.
//
// Lengths in game pixels, the ground at y = 0, x to the figure's left, z the way it faces. A ring row is
// [place along the bone, half-width, half-depth, middle off to the side, middle off the other way]; the
// left side is written, the right is its mirror.
//
// MAIDEN keeps the height and head size of the old maiden base (about 54 px tall, the head 16 px), so
// characters made on it stand at the game's sizes. What is new is the body under those numbers: a neck
// that shows, shoulders that slope down from it, a ribcage narrower than the shoulders so the arms hang
// beside it, a chest held up over the hips, straight legs under the hips.

// The mannequin's colours: flat lilac, one shade tone, a soft line of its own deeper colour (never black).
// (`far`, `farSh`: the same two tones for an arm or leg on the far side of the body.)
const LILAC = { base: '#ebe5f6', sh: '#cdc3e4', far: '#d6cdea', farSh: '#bbafd8', ink: '#8d7bb8', line: '#9a89c2', guide: '#cfc5e6' };

export const MAIDEN = {
  name: 'maiden',
  colours: LILAC,
  J: {
    hip: [0, 22.7, 0], spine: [0, 26.4, -0.1], chest: [0, 30.4, 0.05], neck: [0, 35.2, -0.4], head: [0, 38.9, -0.35],
    clav: [0.5, 34.8, 0.6], shoulder: [3.75, 33.9, -0.15], socket: [2.0, 22.7, 0],
  },
  arm: { upper: 6.2, fore: 6.0 },
  leg: { thigh: 10.36, shin: 9.67, ankle: 2.67 },
  stance: 2.3,
  // The trunk, from between the legs up through the waist, the chest and the neck into the head: one
  // unbroken shape, so nothing joins it to itself. ([height, half-width, half-depth, -, middle forward])
  torso: [
    [19.7, 0.5, 0.6, 0, -0.05],
    [20.0, 1.7, 1.9, 0, -0.05],
    [21.3, 4.1, 3.15, 0, -0.35],
    [23.3, 4.95, 3.55, 0, -0.55],
    [25.6, 4.2, 3.0, 0, -0.3],
    [28.2, 2.7, 2.2, 0, 0.05],
    [30.6, 3.05, 2.6, 0, 0.2],
    [32.6, 3.55, 3.1, 0, 0.4],
    [34.3, 3.85, 2.75, 0, 0.1],
    [35.3, 3.6, 2.2, 0, -0.15],
    [35.9, 2.7, 1.9, 0, -0.28],
    [36.5, 1.75, 1.6, 0, -0.38],
    [37.2, 1.42, 1.45, 0, -0.42],
    [39.4, 1.38, 1.4, 0, -0.35],
  ],
  // (where the head's shadow falls on the neck: from the first height up to the second it comes on)
  neckShade: [35.7, 36.5],
  // The head, from the chin up to the crown (height from the top of the neck): a round skull, the face a
  // little flatter in front, a short soft chin set forward.
  head: [
    [-1.0, 0.15, 0.15, 0, 3.0],
    [-0.9, 0.75, 0.85, 0, 2.95],
    [-0.35, 2.6, 2.7, 0, 2.1],
    [0.6, 4.5, 4.6, 0, 1.35],
    [2.0, 6.0, 6.1, 0, 0.95],
    [3.8, 6.95, 7.1, 0, 0.8],
    [5.8, 7.3, 7.55, 0, 0.7],
    [8.2, 7.3, 7.65, 0, 0.6],
    [10.6, 6.75, 7.1, 0, 0.5],
    [12.6, 5.5, 5.85, 0, 0.45],
    [14.1, 3.7, 4.0, 0, 0.4],
    [15.0, 1.8, 1.95, 0, 0.4],
    [15.3, 0.2, 0.2, 0, 0.4],
  ],
  eyeLine: 5.6,
  ear: { at: [7.15, 5.3, 0.45], r: [0.7, 1.45, 1.0] },
  // The breasts, on the chest (from the chest joint): each a full lower part set a little out to the side,
  // and a flatter slope above it that runs up into the chest toward the collarbone (so the weight sits low,
  // as it really does, instead of a ball stuck on the ribs).
  breast: { at: [1.75, 1.0, 2.55], r: [1.7, 1.7, 1.7], slope: { at: [1.55, 2.35, 2.0], r: [1.55, 2.0, 1.45] } },
  // The arm (down from each joint): a round shoulder, the upper arm fullest just under it, the forearm
  // fullest below the elbow, a flat wrist.
  upperArm: [[0.0, 1.4, 1.45, 0.05, 0], [-1.3, 1.42, 1.5, 0.12, 0], [-3.0, 1.22, 1.3, 0.05, 0], [-4.8, 1.08, 1.12, 0, 0], [-6.2, 1.0, 1.05, 0, 0]],
  foreArm: [[0, 1.0, 1.05, 0, 0], [-1.5, 1.06, 1.12, 0, 0.08], [-3.8, 0.9, 0.94, 0, 0], [-6.0, 0.72, 0.92, 0, 0]],
  hand: {
    palm: [[0, 0.72, 0.92, 0, 0], [-0.9, 0.68, 1.12, 0, 0.05], [-1.85, 0.64, 1.2, 0, 0.05], [-2.5, 0.56, 1.1, 0, 0.02]],
    // (each finger: where it starts on the hand, its two bones' lengths, its width, how far each joint
    // curls in a fist, how far it fans when the hand spreads)
    fingers: [
      { at: [0, -2.55, 0.82], len: [0.98, 0.82], r: 0.31, curl: [72, 82], fan: 14 },
      { at: [0, -2.68, 0.29], len: [1.1, 0.92], r: 0.32, curl: [80, 90], fan: 4 },
      { at: [0, -2.62, -0.24], len: [1.02, 0.85], r: 0.3, curl: [88, 98], fan: -5 },
      { at: [0, -2.4, -0.73], len: [0.8, 0.66], r: 0.27, curl: [95, 105], fan: -15 },
    ],
    thumb: { at: [-0.14, -0.6, 0.92], len: [0.92, 0.8], r: 0.38, fwd: 48, in: 12, curl: [35, 50] },
  },
  // The leg: the thigh full at the top and running up inside the hips, a calf set back behind the shin.
  thigh: [[0.5, 1.75, 1.95, 0, -0.1], [-1.0, 2.1, 2.25, 0.1, -0.1], [-3.5, 1.95, 2.05, 0.08, -0.05], [-6.5, 1.65, 1.72, 0.02, 0], [-9.0, 1.42, 1.48, 0, 0.05], [-10.36, 1.36, 1.42, 0, 0.1]],
  shin: [[0, 1.36, 1.42, 0, 0.1], [-1.6, 1.36, 1.52, 0, -0.18], [-3.4, 1.3, 1.48, 0, -0.3], [-6.4, 1.04, 1.1, 0, -0.12], [-9.67, 0.95, 1.0, 0, 0]],
  // The foot, heel to the ball of the foot, then the toes on their own bone (so the heel can lift and the
  // toes stay down). ([place along the foot from the ankle, half-width, half-height, -, middle's height])
  // Every ring's underside is at the sole, 2.67 under the ankle, so the sole lies flat on the ground.
  foot: {
    heel: [[-1.55, 0.72, 0.78, 0, -1.89], [-0.6, 0.98, 1.22, 0, -1.45], [0.4, 1.02, 1.12, 0, -1.55], [1.25, 1.08, 0.88, 0, -1.79], [2.0, 1.12, 0.74, 0, -1.93]],
    ball: [0, -1.93, 2.0],
    toes: [[0, 1.12, 0.74, 0, 0], [0.85, 1.04, 0.68, 0, -0.06], [1.5, 0.86, 0.58, 0, -0.16]],
  },
};

export const BUILDS = { maiden: MAIDEN };
