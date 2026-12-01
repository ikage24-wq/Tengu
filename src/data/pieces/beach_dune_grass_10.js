// Dune grass: a piece from the art library (Tropical beach, docs/library.md), added to the game in Tengu Studio's
// Library tool; painted by render/roompieces/made.js. The studio writes this file (never by hand).
export default {
  id: "beach_dune_grass_10",
  name: "Dune grass",
  cat: "Plants",
  tags: ["plant", "grass", "dune"],
  season: "all",
  size: [40, 31],
  moves: { kind: "bend", amount: 0.4, period: 1.6 },
  rests: "floor",
  layer: "mid",
  hint: "Dune grass: from the art library",
  main: "beach_frond",
  light: -115,
  shapes: [
    { id: "s1", name: "Sand", type: "path", pts: [[-16.2, 0.6], [-10.8, -4.2], [-5.4, -6.1], [0, -7.9], [5.4, -7.2], [10.8, -4.3], [16.2, 0.6]], sharp: [0, 6], ramp: "beach_sand", tone: 0.9, shade: 0.4, rim: 0.5, texture: "speckle", seed: 33, cast: 0 },
    { id: "s2", name: "Dune grass", type: "path", pts: [[-11.7, -2], [-13.8, -13.5], [-10, -5.7], [-11.1, -15.8], [-8.4, -6.2], [-9.6, -18.6], [-6.8, -4.6], [-6.6, -16.2], [-5.2, -5.8], [-1.8, -15.2], [-3.5, -4], [-0.6, -13.7], [-1.9, -2]], sharp: [0, 1, 3, 5, 7, 9, 11, 12], ramp: "beach_frond", tone: 0.95, shade: 0.55, rim: 0.4, cast: 0.25 },
    { id: "s3", name: "Dune grass", type: "path", pts: [[-6.5, -4], [-6.4, -19], [-4.9, -7.6], [-3, -23.5], [-3.3, -7.5], [-0.7, -25.2], [-1.6, -10.5], [2.8, -26.3], [0, -7.2], [5.4, -24], [1.6, -8.5], [6.9, -19.3], [3.2, -4]], sharp: [0, 1, 3, 5, 7, 9, 11, 12], ramp: "beach_palm", tone: 1.3, shade: 0.55, rim: 0.4, cast: 0.25 },
    { id: "s4", name: "Dune grass", type: "path", pts: [[4.3, -2], [3.6, -12.2], [6, -4], [5.8, -13.4], [7.6, -5.1], [11, -17.5], [9.2, -6], [14.4, -17], [10.8, -4], [16.9, -13.9], [12.4, -3.6], [19.4, -10.5], [14.1, -2]], sharp: [0, 1, 3, 5, 7, 9, 11, 12], ramp: "beach_frond", tone: 0.95, shade: 0.55, rim: 0.4, cast: 0.25 },
  ],
  from: { theme: "beach", id: "beach_dune_grass_10" },
};
