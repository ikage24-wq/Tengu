// Rig 2's cloth in the world (docs/rigging.md sections 11b and 17): curtains and flags on rig2/cloth.js,
// stepped on the props' world clock with the room's wind and passers-by as colliders. Checks: the same every
// run and at 30, 60 and 144 frames a second (within half a pixel), a flag flies out in the wind and droops
// in still air, curtains part round someone walking through and hang still again, and nothing blows up on
// a lag spike.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from '../src/render/rig2/props.js';
import { makeClothCurtain, makeClothFlag } from '../src/render/rig2/props-cloth.js';

const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function scene() {
  const W = makeWorld({ seed: 9, wind: { base: 18, fine: 4, gusts: { every: [1.5, 2.5] }, bounds: [-60, 400] } });
  const flag = W.add(makeClothFlag({ x: 40, y: -80, w: 20, h: 12 }));
  const curtain = W.add(makeClothCurtain({ x0: 150, x1: 186, y: -70, h: 50, rows: 6, cols: 6 }));
  return { W, flag, curtain };
}
const walker = (t) => [{ id: 'k', x: 120 + 30 * t, y: 0, r: 7, h: 36 }];
function run(fps, secs) {
  const S = scene();
  const out = [];
  const dt = 1 / fps;
  let next = 1 / 6;
  for (let i = 1; i <= Math.round(secs * fps); i++) {
    const t = i * dt;
    S.W.step(dt, { walkers: walker(t) });
    if (t >= next - 1e-9) {
      out.push([t, [...S.flag.points(), ...S.curtain.points()]]);
      next += 1 / 6;
    }
  }
  return { S, out };
}

test('cloth props are the same every run and at 30, 60 and 144 frames a second', () => {
  assert.deepEqual(run(60, 2).out, run(60, 2).out);
  const ref = run(144, 3).out;
  for (const fps of [30, 60]) {
    const o = run(fps, 3).out;
    let worst = 0;
    o.forEach(([, pts], k) => pts.forEach((p, i) => (worst = Math.max(worst, dist(p, ref[k][1][i])))));
    assert.ok(worst <= 0.5, `${fps} fps: worst ${worst.toFixed(3)} px`);
  }
});

test('a cloth flag flies out in the wind and droops in still air', () => {
  const calm = makeWorld({ seed: 1, wind: { base: 0 } });
  const windy = makeWorld({ seed: 1, wind: { base: 50 } });
  const a = calm.add(makeClothFlag({ x: 0, y: -80, w: 20, h: 12 }));
  const b = windy.add(makeClothFlag({ x: 0, y: -80, w: 20, h: 12 }));
  for (let i = 0; i < 360; i++) {
    calm.step(1 / 60, {});
    windy.step(1 / 60, {});
  }
  // (the fly end's top corner: row 0, last column)
  const tip = (P) => P.points()[P.cl.cols - 1];
  assert.ok(tip(a)[1] > -80 + 8, `droops in still air (${tip(a).map((v) => v.toFixed(1))})`);
  assert.ok(tip(b)[0] > 12 && tip(b)[1] < tip(a)[1] - 4, `flies out in the wind (${tip(b).map((v) => v.toFixed(1))})`);
});

test('cloth curtains part round someone walking through, then hang still again', () => {
  const W = makeWorld({ seed: 2, wind: { base: 0 } });
  const c = W.add(makeClothCurtain({ x0: 100, x1: 136, y: -70, h: 50, rows: 6, cols: 6, push: 1.1 }));
  for (let i = 0; i < 60; i++) W.step(1 / 60, {});
  let deepest = 0;
  let moved = 0;
  const rest = c.points();
  for (let i = 0; i < 150; i++) {
    const x = 80 + i * 0.5;
    W.step(1 / 60, { walkers: [{ id: 'k', x, y: 0, r: 7, h: 36 }] });
    const rr = 7 * 1.1;
    c.points().forEach((p, k) => {
      moved = Math.max(moved, dist(p, rest[k]));
      if (p[1] > -36 + rr && p[1] < 0) deepest = Math.max(deepest, rr - Math.abs(p[0] - x));
    });
  }
  assert.ok(moved > 3, `pushed aside (${moved.toFixed(1)} px)`);
  assert.ok(deepest < 1.5, `never far inside the walker (${deepest.toFixed(2)} px)`);
  let t = 0;
  while (!c.settled(0.01) && t < 12) {
    W.step(1 / 60, {});
    t += 1 / 60;
  }
  assert.ok(c.settled(0.01), `hangs still again (${t.toFixed(1)} s)`);
});

test('cloth props never blow up on a lag spike or a gale', () => {
  const S = scene();
  for (const [i, dt] of [1 / 60, 0.5, 9, NaN, -1, 1e9, 1 / 60].entries()) {
    S.W.step(dt, { walkers: walker(i * 0.1) });
    if (i === 2) S.W.gust({ strength: 400, width: 300, speed: 300 });
    assert.ok(S.W.ok(), `finite after frame ${i}`);
  }
  for (let i = 0; i < 240; i++) S.W.step(1 / 60, {});
  assert.ok(S.W.ok());
});
