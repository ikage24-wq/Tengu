// Mochi fluff: a soft pink heap of the fluff your boat washed up full of (Dawnlight Beach, Kuro: "Full of...
// fluff?"). Painted by render/roompieces/made.js; made for the beach remake (docs/remakes/dawnlight-beach.md).
export default {
  id: "mochi_fluff_1",
  name: "Mochi fluff",
  cat: "Plants",
  tags: ["fluff", "mochi", "soft", "pink", "beach"],
  season: "all",
  size: [52, 22],
  rests: "floor",
  layer: "mid",
  hint: "A soft heap of pink Mochi fluff",
  main: "beach_shell",
  light: -115,
  contact: { w: 40, a: 0.22 },
  shapes: [
    { id: "s1", name: "Wisp", type: "ellipse", e: { cx: -22, cy: -3, rx: 5, ry: 3.4 }, ramp: "beach_shell", tone: 0.8, shade: 0.45, rim: 0.5, gloss: 0.1, cast: 0.2 },
    { id: "s2", name: "Puff", type: "ellipse", e: { cx: -13, cy: -6, rx: 9, ry: 6.5 }, ramp: "beach_shell", tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.15, cast: 0.3 },
    { id: "s3", name: "Puff", type: "ellipse", e: { cx: 10, cy: -7, rx: 10, ry: 7 }, ramp: "beach_shell", tone: 0.7, shade: 0.5, rim: 0.5, gloss: 0.15, cast: 0.3 },
    { id: "s4", name: "Big puff", type: "ellipse", e: { cx: -2, cy: -9.5, rx: 11.5, ry: 9 }, ramp: "beach_shell", tone: 0.6, shade: 0.5, rim: 0.55, gloss: 0.2, cast: 0.35 },
    { id: "s5", name: "Wisp", type: "ellipse", e: { cx: 20, cy: -3.5, rx: 6, ry: 4 }, ramp: "beach_shell", tone: 0.85, shade: 0.45, rim: 0.5, gloss: 0.1, cast: 0.2 },
    { id: "s6", name: "Tuft", type: "ellipse", e: { cx: 3, cy: -18, rx: 4.5, ry: 3.5 }, ramp: "beach_shell", tone: 0.55, shade: 0.4, rim: 0.5, gloss: 0.25, cast: 0.2 },
  ],
};
