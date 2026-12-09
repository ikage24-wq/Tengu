// The painted maps' prop kit (src/render/paintedprops.js): a stirred prop is kicked up by whoever passes on its
// floor (never by someone on another floor) and settles after; two props' sways never run in step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stirrer, sway, inkOf } from '../src/render/paintedprops.js';

test('stirred by someone passing on its floor, settling after they go; never by someone on another floor', () => {
  const S = stirrer();
  S.tick(0, [{ x: 100, y: 200 }]);
  assert.equal(S.at('a', 100, 200), 1);
  assert.equal(S.at('b', 100, 400), 0);
  let e = 1;
  for (let i = 1; i <= 120; i++) {
    S.tick(i / 60, []);
    const n = S.at('a', 100, 200);
    assert.ok(n <= e);
    e = n;
  }
  assert.ok(e < 0.3 && e > 0, `after 2 s: ${e}`);
});

test('two props a little apart sway out of step', () => {
  assert.ok(Math.abs(sway(3, 100) - sway(3, 260)) > 0.005);
  assert.ok(Math.abs(sway(3, 100, {}, 1) - sway(3, 100, {}, 0)) > 0);
});

test("inkOf: an outline in the thing's own hue, deeper, never near-black and never louder than the thing", () => {
  const hsl = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const d = mx - mn;
    let h = 0;
    if (d) h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
    return { h, l: (mx + mn) / 2, c: d };
  };
  for (const c of ['#fff0da', '#d8aa76', '#b2844e', '#9c9ed0', '#52bcc2', '#ffb0c6', '#90cc66', '#2a2a40']) {
    const o = hsl(inkOf(c));
    const i = hsl(c);
    assert.ok(o.l >= 0.28, `${c}: its outline ${inkOf(c)} is near-black`);
    assert.ok(o.l <= i.l + 0.02 || i.l < 0.3, `${c}: its outline is lighter than it`);
    assert.ok(o.c <= i.c + 0.08, `${c}: its outline ${inkOf(c)} is louder than it`);
    if (i.c > 0.1) assert.ok(Math.min(Math.abs(o.h - i.h), 360 - Math.abs(o.h - i.h)) < 12, `${c}: its outline's hue drifted`);
  }
});
