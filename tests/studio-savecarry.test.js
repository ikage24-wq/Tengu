// The saves-carried-over check (tools/studio/savecarry.cjs): its window is never shown, it reads console errors the
// way every Electron does (old arguments and the event's own details), and its fixed clock is a real moment.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { WINDOW, AT } = createRequire(import.meta.url)('../tools/studio/savecarry.cjs');

test('the savecarry window is hidden and offscreen', () => {
  assert.equal(WINDOW.show, false);
  assert.equal(WINDOW.webPreferences.offscreen, true);
  assert.equal(WINDOW.webPreferences.backgroundThrottling, false);
  assert.ok(!('focus' in WINDOW) && !('fullscreen' in WINDOW));
  assert.equal(new Date(AT).toISOString(), '2026-12-13T12:00:00.000Z');
});

test('the desktop app and the studio tools read console errors in both Electron styles', () => {
  for (const file of ['electron/main.cjs', 'tools/studio/speedtime.cjs', 'tools/studio/saveproof.cjs', 'tools/studio/savecarry.cjs', 'tools/start-check.cjs', 'tools/studio/controls.cjs']) {
    const src = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/on\('console-message', \(([^)]*)\) => \{?([^\n]*(?:\n[^\n]*){0,3})/g)) {
      const body = m[2];
      assert.ok(/e\??\.level|isError\(e/.test(body), `${file}: a console-message handler reads only the old level argument`);
    }
  }
});
