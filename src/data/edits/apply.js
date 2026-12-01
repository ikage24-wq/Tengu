// Edits made in Tengu Studio's data editor (docs/studio.md, "Data"): { id: { 'field' or 'field.sub': value } },
// laid over a table's own entries at the end of its module (data/items.js, mobs.js, quests.js, npcs.js), so the
// game plays the edited values.
export function getPath(o, path) {
  return String(path).split('.').reduce((t, k) => (t == null ? undefined : t[k]), o);
}
export function setPath(o, path, v) {
  const ks = String(path).split('.');
  let t = o;
  for (const k of ks.slice(0, -1)) t = t[k] ??= {};
  if (v === undefined) delete t[ks[ks.length - 1]];
  else t[ks[ks.length - 1]] = v;
}
export function applyEdits(table, edits) {
  for (const [id, patch] of Object.entries(edits ?? {})) {
    // (`$new`: a whole new entry made in the studio, like a townsperson from the easy studio's People)
    if (!table[id] && patch.$new) table[id] = structuredClone(patch.$new);
    if (!table[id]) continue;
    for (const [path, v] of Object.entries(patch)) if (path !== '$new') setPath(table[id], path, structuredClone(v));
  }
}
