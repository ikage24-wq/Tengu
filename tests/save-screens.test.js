// The save screens (save safety, 2026-12-13): the scroll buttons on the save files screen, the export window, the
// UNDERSTUDY stamp's files, and the note in play coming and going. The real thing, clicked through in the real game,
// is tools/studio/saveproof.cjs (its window settings and click spots are checked here too).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { installFakeScreen, fakeCanvas } from './support/fake-screen.js';

installFakeScreen();
const { filesScreen } = await import('../src/ui/files.js');
const { drawSaveNote } = await import('../src/ui/savenote.js');
const { beginUi, endUi } = await import('../src/ui/kit.js');
const { saveHealth, newWorld } = await import('../src/core/save.js');
const { WINDOW, SPOT } = createRequire(import.meta.url)('../tools/studio/saveproof.cjs');

const ctx = fakeCanvas().getContext('2d');
const state = () => ({ file: 0, worlds: [newWorld('Snail Hollow'), null, null], chars: [[null, null, null, null], [], []], confirm: false, naming: false, name: '' });
// One frame of the save files screen, with a click at `at` (game coordinates) or a key.
function frame(st, at = null, key = null) {
  const input = { pressed: new Set(key ? [key] : []), typed: [], mouse: { x: at?.[0] ?? -99, y: at?.[1] ?? -99, clicked: Boolean(at), down: false } };
  const ui = beginUi(ctx, input);
  const pick = filesScreen(ui, 1, st);
  endUi(ui);
  return pick;
}

test('the scroll beside Copy opens the export window; Cancel or Escape closes it', () => {
  const st = state();
  frame(st, SPOT.exportScroll);
  assert.equal(st.exporting, true);
  frame(st, null, 'Escape');
  assert.equal(st.exporting, false);
  // (While it's open, the playbills underneath take no clicks.)
  frame(st, SPOT.exportScroll);
  frame(st, SPOT.playbill2);
  assert.equal(st.file, 0);
});

test('an empty playbill is picked, and its scroll asks for a file (never on a world)', () => {
  const st = state();
  frame(st, SPOT.playbill2);
  assert.equal(st.file, 1);
  assert.equal(frame(st, SPOT.importScroll), null);
  assert.equal(st.exporting, undefined);
});

test('a file whose world or hero was loaded from its backup is marked for the stamp', () => {
  const st = state();
  saveHealth.restored.length = 0;
  frame(st);
  assert.deepEqual([...st.restored], []);
  saveHealth.restored.push({ key: 'twzt-w0-c2', at: 1 }, { key: 'twzt-w2', at: 1 });
  frame(st);
  assert.deepEqual([...st.restored].sort(), [0, 2]);
  saveHealth.restored.length = 0;
});

test('the note in play shows while saves fail, says "Saved!" when one works, then goes', () => {
  Object.assign(saveHealth, { ok: true, fails: 0, why: null });
  assert.equal(drawSaveNote(ctx, 100), false);
  Object.assign(saveHealth, { ok: false, fails: 1, why: 'QuotaExceededError' });
  assert.equal(drawSaveNote(ctx, 101), true);
  assert.equal(drawSaveNote(ctx, 160), true, 'it stays as long as saving fails');
  Object.assign(saveHealth, { ok: true, fails: 0, why: null });
  assert.equal(drawSaveNote(ctx, 161), true, '"Saved!"');
  assert.equal(drawSaveNote(ctx, 163), true);
  assert.equal(drawSaveNote(ctx, 164), false, 'gone');
});

test('the save screens proof never shows its window', () => {
  assert.equal(WINDOW.show, false);
  assert.equal(WINDOW.webPreferences.offscreen, true);
  assert.equal(WINDOW.webPreferences.backgroundThrottling, false);
});
