// Undo and redo for every edit in the studio. An edit is { label, do(), undo() }; `merge` (a key) folds a run
// of quick edits of the same thing (one drag, one slider) into a single step. `onChange` hears every change.
export function createHistory(onChange = () => {}) {
  const done = [];
  const undone = [];
  const H = {
    // Does it now and remembers it.
    push(edit) {
      edit.do();
      H.record(edit);
    },
    // Remembers an edit already done (a drag that moved things as it went).
    record(edit) {
      const last = done[done.length - 1];
      const now = performance.now();
      if (edit.merge && last?.merge === edit.merge && now - last.at < 900) {
        const first = last.undo;
        last.do = edit.do;
        last.undo = first;
        last.at = now;
      } else done.push({ ...edit, at: now });
      undone.length = 0;
      if (done.length > 400) done.shift();
      onChange(H);
    },
    undo() {
      const e = done.pop();
      if (!e) return null;
      e.undo();
      undone.push(e);
      onChange(H);
      return e.label;
    },
    redo() {
      const e = undone.pop();
      if (!e) return null;
      e.do();
      done.push({ ...e, at: 0 });
      onChange(H);
      return e.label;
    },
    get canUndo() {
      return done.length > 0;
    },
    get canRedo() {
      return undone.length > 0;
    },
    get last() {
      return done[done.length - 1]?.label ?? null;
    },
    clear() {
      done.length = 0;
      undone.length = 0;
      onChange(H);
    },
  };
  return H;
}
