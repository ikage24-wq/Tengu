// Moves made in Tengu Studio's animation editor (docs/studio.md, "Animation"), by monster id, then by move name:
// { len, loop, keys: [{ t, ch: { channel: goal }, face, ease }] }. A rig plays one when its monster is given
// m.dataMove = { name, at } (render/mobs/rig.js). The studio writes these files (never by hand).

export const MOVES = {};
