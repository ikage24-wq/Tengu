// Rig 2 (docs/rigging.md section 10): outfits as pieces, mixed. An outfit is { hide, under, over } for a base's
// dressing (render/mobs/blankrigs.js blankRig(kind, outfit)): the body parts it covers whole, and its pieces
// drawn just under or over named body parts (each body part a slot in the drawing order). Like Spine's skins
// mixed at runtime: a hat from one outfit, a coat from another, boots from a third.
//
//   mixOutfits(a, b, ...) -> one outfit: every part any of them hides is hidden; pieces on the same slot are
//   stacked in the order the outfits are given (later ones on top).

export function mixOutfits(...outfits) {
  const hide = new Set();
  const under = {};
  const over = {};
  const stack = (into, hooks) => {
    for (const [part, fn] of Object.entries(hooks ?? {})) {
      const before = into[part];
      into[part] = before
        ? (ctx, a, mode, S, D) => {
            before(ctx, a, mode, S, D);
            fn(ctx, a, mode, S, D);
          }
        : fn;
    }
  };
  for (const o of outfits) {
    if (!o) continue;
    for (const p of o.hide ?? []) hide.add(p);
    stack(under, o.under);
    stack(over, o.over);
  }
  return { hide: [...hide], under, over };
}
