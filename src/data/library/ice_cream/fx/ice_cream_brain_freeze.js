// Brain freeze! (Ice cream parlour): an effect made for it and kept in the art library
// (docs/library.md). Written by the pack's save script as the studio's Library tool writes a kept draft.
export default {
  id: "ice_cream_brain_freeze",
  name: "Brain freeze!",
  theme: "ice_cream",
  tags: ["status", "ice", "cold", "freeze", "funny"],
  cat: "status",
  element: "ice",
  size: "tap",
  loop: true,
  dur: 1.6,
  layers: [
    { id: "l1", name: "Flakes round", kind: "orbit", t0: 0, t1: 1.6, ease: "linear", y: -24, n: 3, s0: 3.4, s1: 3.4, a0: 1, a1: 1, spread1: 14, squash: 0.4, spin: 1, shape: "flake", colors: ["#bfe8ff", "#e8f6ff"], core: "#ffffff" },
    { id: "l2", name: "Shiver", kind: "glyph", t0: 0, t1: 1.6, ease: "linear", y: -36, s0: 4, s1: 4, a0: 1, a1: 1, shape: "exclaim", wobble: 14, wobK: 4, color: "#8ad0ff", core: "#ffffff" },
  ],
};
