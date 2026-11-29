// Held things say which way they point (2026-11-29, the player, on Lady Chanterelle's trowel held blade-back
// toward her own face: "How did u not catch this? can u add a check to always find these erros"). Every prop
// a boss holds or hangs marks itself as it is drawn: where it is gripped and where its working end is, in
// screen space, with what that end should do:
//   'point'  a blade, a tool, a wand: its working end ahead of the hand, out toward whoever she faces
//   'up'     a staff, a held-up find, a raised seed: its far end above the hand
//   'hang'   a basket, a lantern, a pouch: hanging below what holds it
// tests/held-props.test.js plays each boss through its idle, walk, fight idle, basic attack and every cast
// and fails on a frame where one points the wrong way (or on a prop that never marks itself).
export function heldMark(ctx, a, name, kind, grip, tip, shown = 1) {
  if (!a?.mo || shown < 0.5 || !ctx.getTransform) return;
  const T = ctx.getTransform();
  const P = (p) => ({ x: T.a * p[0] + T.c * p[1] + T.e, y: T.b * p[0] + T.d * p[1] + T.f });
  (a.mo.held ??= {})[name] = { kind, grip: P(grip), tip: P(tip), t: a.t };
}
