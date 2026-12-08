// Which named parts a part-by-part painter draws, and whether it draws their outlines (2026-12-08, after the player
// found the Lamia's neck drawn over her collar, a line across each wrist and her tag hidden under her sleeve: "make
// new checks to catch it"). In play everything is drawn; the part check (tools/partcheck.html) hides parts, draws
// some alone, or leaves the outlines out, and compares the pictures:
//   under    a part that sits under others (a neck under the collar, a tail under the skirt) never changes a pixel
//            inside them
//   oneOf    parts that make one shape (a forearm and its hand, a coat's pieces) show no outline inside it
//   visible  a part that must be seen (a name tag) is never mostly covered
// A painter names each step with shown(name) and asks noLines() before drawing an outline; its art entry lists its
// own checks as `checks: { under, oneOf, visible }` (render/lamiastaff/index.js).
// (`points`: when an object, painters that can write their join points into it, in canvas pixels)
// (`front`: when an object, painters write into it how far a part that usually sits under others is drawn in front of
// them this moment, 0 to 1: a far sleeve swung across the body. `under` and `oneOf` leave such a part out then.)
export const PARTVIEW = { only: null, hide: null, noLines: false, points: null, front: null };
export const shown = (name) => !(PARTVIEW.only && !PARTVIEW.only.has(name)) && !(PARTVIEW.hide && PARTVIEW.hide.has(name));
export const noLines = () => PARTVIEW.noLines;
