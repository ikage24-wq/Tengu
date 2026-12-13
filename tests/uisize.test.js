// The Interface size (ui/uisize.js, upgrade 18): Auto is big on a phone only, a bigger window always stays wholly
// on the screen, and a tap is taken back into the window where it was drawn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settings } from '../src/core/settings.js';
import { measureScreen, bigText, windowZoom, toLocal, toScreen, BIG, viewFor } from '../src/ui/uisize.js';

const screenOf = (w) => ({ getBoundingClientRect: () => ({ width: w }) });

test('Auto is big on a phone, normal on a tablet or a computer; the setting wins', () => {
  const was = settings.uiSize;
  settings.uiSize = 'auto';
  measureScreen(screenOf(693));
  assert.equal(bigText(), true, 'phone (844 x 390)');
  measureScreen(screenOf(1180));
  assert.equal(bigText(), false, 'tablet');
  measureScreen(screenOf(1920));
  assert.equal(bigText(), false, 'computer');
  settings.uiSize = 'big';
  assert.equal(bigText(), true);
  measureScreen(screenOf(693));
  settings.uiSize = 'normal';
  assert.equal(bigText(), false);
  settings.uiSize = was;
});

test('a bigger window fits on the screen wherever it was, and taps land where it is drawn', () => {
  const was = settings.uiSize;
  settings.uiSize = 'big';
  const boxes = [
    { x: 234, y: 44, w: 392, h: 268 },
    { x: 354, y: 74, w: 272, h: 232 },
    { x: 0, y: 0, w: 200, h: 120 },
    { x: 440, y: 240, w: 200, h: 120 },
    { x: 138, y: 38, w: 488, h: 274 },
  ];
  for (const b of boxes) {
    const Tz = windowZoom(b);
    assert.ok(Tz.z >= 1 && Tz.z <= BIG);
    const [x0, y0] = toScreen(Tz, b.x, b.y);
    const [x1, y1] = toScreen(Tz, b.x + b.w, b.y + b.h);
    assert.ok(x0 >= 3.99 && y0 >= 3.99 && x1 <= 636.01 && y1 <= 356.01, `${JSON.stringify(b)} -> ${[x0, y0, x1, y1]}`);
    const [lx, ly] = toLocal(Tz, ...toScreen(Tz, b.x + 17, b.y + 23));
    assert.ok(Math.abs(lx - b.x - 17) < 1e-9 && Math.abs(ly - b.y - 23) < 1e-9);
  }
  settings.uiSize = 'normal';
  assert.equal(windowZoom(boxes[0]), null, 'Normal leaves windows as they are');
  settings.uiSize = was;
});

test('the view takes the screen\'s shape: wider or taller, never smaller than 640 x 360, between 4:3 and 2.4:1', () => {
  assert.deepEqual(viewFor(1920, 1080), [640, 360], '16:9');
  assert.deepEqual(viewFor(844, 390), [779, 360], 'a phone: wider');
  assert.deepEqual(viewFor(1180, 820), [640, 445], 'a tablet: taller');
  assert.deepEqual(viewFor(2560, 1080), [853, 360], 'ultrawide');
  assert.deepEqual(viewFor(5120, 1440), [864, 360], '32:9 stops at 2.4:1');
  assert.deepEqual(viewFor(390, 844), [640, 480], 'upright stops at 4:3');
  for (const [w, h] of [[800, 600], [1366, 768], [3440, 1440], [2532, 1170]]) {
    const [vw, vh] = viewFor(w, h);
    assert.ok(vw >= 640 && vh >= 360);
  }
});
