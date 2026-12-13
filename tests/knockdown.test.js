// Knocked down, a monster lies on its own shadow, on the floor (the player 2026-12-12, a knocked-down Marimo lying a
// body's width from its shadow: "find others who do it like that and fix it", "make a check so it doesnt happen
// again"). Its body is read from its pixels (render/bodybox.js): a bubble drifting over it isn't its head, a paw or a
// wing tip isn't what it rests on. The measure itself is checked here on made-up pictures; then every monster is
// knocked down for real, in a hidden Electron window (tools/knockdown-check.html, run by tools/studio/pagerun.cjs
// --own), and every frame it lies there is read back from the screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { bodyFromPixels, bodyAs, lieDown, lieFix, dipOf } from '../src/render/bodybox.js';

// (a W x H picture, its feet's middle at (ox, oy), with solid boxes drawn on it: [x0, y0, x1, y1] in pixels)
function picture(W, H, boxes) {
  const data = new Uint8ClampedArray(W * H * 4);
  for (const [x0, y0, x1, y1] of boxes) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) data[(y * W + x) * 4 + 3] = 255;
  return data;
}

test('the body is its biggest shape: a bubble drifting over it is not its head', () => {
  // (a 20 x 25 body standing on its feet at (50, 90), a 4 x 4 bubble 40 px over it)
  const data = picture(100, 100, [[40, 65, 60, 90], [48, 20, 52, 24]]);
  const b = bodyFromPixels(data, 100, 100, 50, 90);
  assert.equal(b.T, 25);
  assert.equal(b.B, 0);
  assert.equal(b.L, -10);
  assert.equal(b.R, 10);
  assert.equal(b.mx, 0);
  assert.equal(b.mB, 0);
});

test("a big piece apart from it (a held lantern, a tail) is still its body, and so is what's close by", () => {
  // (a 20 x 30 body; a 16 x 18 lantern 10 px off its side; a 2 x 2 bit 2 px over its shoulder)
  const data = picture(120, 100, [[40, 60, 60, 90], [70, 62, 86, 80], [60, 56, 62, 58]]);
  const b = bodyFromPixels(data, 120, 100, 50, 90);
  assert.equal(b.R, 36);
  assert.equal(b.T, 34);
});

test('read at 4 pixels a world px it measures the same, in world px', () => {
  const data = picture(400, 400, [[160, 260, 240, 360]]);
  const b = bodyFromPixels(data, 400, 400, 200, 360, 4);
  assert.deepEqual([b.L, b.R, b.T, b.B], [-10, 10, 25, 0]);
});

test('it rests on its broad bottom, not on a thin paw under it; but a long tail under it holds it up', () => {
  // (a 30 x 20 body with a 2 px paw hanging 3 px under it: it rests on its body, the paw a little in the floor)
  const paw = bodyFromPixels(picture(100, 100, [[35, 60, 65, 80], [49, 80, 51, 83]]), 100, 100, 50, 90);
  assert.equal(paw.B, 7);
  assert.equal(paw.mB, 10);
  assert.equal(lieFix(paw).y, 10);
  // (the same body with a tail curling 20 px under it: lifted till the tail's only a few px in the floor)
  const tail = bodyFromPixels(picture(100, 100, [[35, 50, 65, 70], [49, 70, 51, 90]]), 100, 100, 50, 90);
  assert.equal(tail.mB, 20);
  assert.equal(lieFix(tail).y, tail.B + dipOf(tail));
  assert.ok(lieFix(tail).y < 20);
});

test('it lies down over its corner: as wide as it stood tall, centred on its feet, on the floor, either way', () => {
  const body = { L: -14, R: 10, T: 30, B: 0 };
  for (const flip of [false, true]) {
    for (const d of [1, -1]) {
      const [shift, ang, pivot] = lieDown(bodyAs(body, flip), d, 1);
      const seen = bodyAs(body, flip);
      // (its corners, tipped over: translate(shift) . rotate(ang) . translate(-pivot))
      const corners = [[seen.L, -seen.B], [seen.R, -seen.B], [seen.L, -seen.T], [seen.R, -seen.T]].map(([x, y]) => {
        const px = x - pivot;
        return [px * Math.cos(ang) - y * Math.sin(ang) + shift, px * Math.sin(ang) + y * Math.cos(ang)];
      });
      const xs = corners.map((c) => c[0]);
      const ys = corners.map((c) => c[1]);
      const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b} (flip ${flip}, falls ${d})`);
      near(Math.min(...xs), -15);
      near(Math.max(...xs), 15);
      near(Math.max(...ys), 0);
      near(Math.min(...ys), -24);
    }
  }
});

// SWITCHED OFF 2026-12-13 (the rule book audit), not deleted. The same day this check was made (2026-12-12) the
// player decided monsters are never knocked down again, only flinch ("I dont like them even falling on the ground"),
// so no monster in the game can be in the pose this reads, and it cost 100 s of a hidden window on every run.
// The measure's own tests above still run. Switch it back on (delete the `skip` line) the day anything in the game
// can knock a monster down again.
const OFF = 'monsters only flinch since 2026-12-12: nothing in the game knocks one down';
test('every monster knocked down lies on its shadow, on the floor (real pixels, hidden window)', { timeout: 400_000, skip: OFF }, async () => {
  // (Electron is one of the project's own tools; without it this can't run, and must say so, not pass)
  const electron = createRequire(import.meta.url)('electron');
  assert.equal(typeof electron, 'string', 'Electron is missing: npm install');
  const root = fileURLToPath(new URL('..', import.meta.url));
  const out = await new Promise((resolve, reject) => {
    const kid = spawn(electron, ['tools/studio/pagerun.cjs', 'tools/knockdown-check.html', '--own', '--secs=360'], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] });
    let text = '';
    kid.stdout.on('data', (d) => (text += d));
    kid.on('error', reject);
    kid.on('close', () => resolve(text));
  });
  const last = out.trim().split('\n').at(-1) ?? '';
  let r;
  try {
    r = JSON.parse(last);
  } catch {
    assert.fail(`the check said nothing readable: ${last.slice(0, 300)}`);
  }
  assert.ok(!r.error, r.error);
  // (every monster but the bosses, which are never knocked down: rigs and the few left on old drawn frames)
  assert.ok(r.checked >= 95, `only ${r.checked} monsters checked`);
  assert.equal(r.rows.length, r.checked * 4);
  const line = (b) => `${b.id} facing ${b.flip ? 'left' : 'right'}, falling ${b.d > 0 ? 'right' : 'left'}: ` + (b.none ? 'nothing drawn' : `${b.offMid} of its allowance most of the time, ${b.offWorst} at worst for 0.1 s (at ${b.at} s: middle ${b.dx} px off its feet, ${b.gap} px over the floor)`);
  assert.deepEqual(r.bad.map(line), []);
});
