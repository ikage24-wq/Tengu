// Rig 2's ropes (docs/rigging.md sections 11 and 17): Verlet strands on the fixed clock. Checks: no
// segment ever longer than its limit, whatever the load, a lag spike or a gale; a rope bridge dips under
// whoever stands on it (most where they stand), dips further on a landing and springs back; the rail comes
// down with the deck; curtains part as someone walks through and hang again; a washing line sags under its
// clothes and the wind lifts them; a flag flies out in the wind and droops in still air; a chain swung by a
// moving pin follows it and settles; reset puts each back as it was hung.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from '../src/render/rig2/props.js';
import { makeBridge, makeLine, makeCurtain, makeFlag, makeRope } from '../src/render/rig2/rope.js';

const within = (P, msg) => assert.ok(P.worst() <= 1 + P.S.stretchLimit + 1e-9, `${msg}: stretched ${((P.worst() - 1) * 100).toFixed(2)}%`);

test('no rope, line, curtain, flag or chain ever stretches past its limit', () => {
  const W = makeWorld({ seed: 2, wind: { base: 30, wander: 10, gusts: { every: [1, 2], strength: [80, 200] }, bounds: [-50, 600] } });
  const bridge = W.add(makeBridge({ x0: 0, y0: 0, x1: 140, y1: 0 }));
  const line = W.add(makeLine({ from: [160, -40], to: [240, -42], clothes: [{ at: 0.25, w: 10, h: 12 }, { at: 0.65, w: 14, h: 10 }] }));
  const curtain = W.add(makeCurtain({ x0: 260, x1: 300, y: -60, h: 50, push: 1.3 }));
  const flag = W.add(makeFlag({ x: 320, y: -60, w: 20, h: 12 }));
  let t = 0;
  const chain = W.add(makeRope({ kind: 'chain', from: [400, -80], n: 9, pts: Array.from({ length: 9 }, (_, k) => [400, -80 + k * 4]), pins: { 0: () => [400 + Math.sin(t * 9) * 25 + (t > 3 ? 300 : 0), -80] }, mass: 2 }));
  const all = [bridge, line, curtain, flag, chain];
  const spikes = { 40: 0.5, 80: 7, 120: 1e9, 160: NaN, 200: -3 };
  for (let i = 1; i <= 480; i++) {
    const dt = spikes[i] ?? 1 / 60;
    t += Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    // (someone running back and forth over the bridge, jumping hard, and through the curtain)
    const x = 70 + Math.sin(t * 1.3) * 60;
    const k = { id: 'kid', x, y: bridge.surfaceAt(x), r: 7, h: 40 };
    const c = { id: 'b', x: 260 + ((t * 30) % 60), y: -10, r: 8, h: 40 };
    W.step(dt, { walkers: [k, c] });
    if (i % 25 === 0) bridge.stomp(x, 1200 + i * 10);
    if (i === 300) W.shake(200, -40, 5000, 500);
    for (const P of all) {
      within(P, `${P.kind} at frame ${i}`);
      assert.ok(P.finite(), `${P.kind} finite at frame ${i}`);
    }
  }
});

test('a rope bridge dips under whoever stands on it, deepest where they stand, and more on a landing', () => {
  const W = makeWorld({ seed: 1 });
  const b = W.add(makeBridge({ x0: 0, y0: 0, x1: 140, y1: 0, planks: 12, sag: 9 }));
  for (let i = 0; i < 240; i++) W.step(1 / 60, {});
  assert.ok(b.settled(), 'hangs still on its own');
  const rest = [30, 70, 110].map((x) => b.surfaceAt(x));
  const railRest = b.railPts()[6][1];
  assert.ok(rest[1] > 6 && rest[1] < 20, `sags in the middle (${rest[1].toFixed(1)} px)`);
  const on = (x) => ({ walkers: [{ id: 'k', x, y: b.surfaceAt(x), r: 7, h: 40 }] });
  for (let i = 0; i < 240; i++) W.step(1 / 60, on(70));
  const loaded = [30, 70, 110].map((x) => b.surfaceAt(x));
  assert.ok(loaded[1] - rest[1] > 3, `dips under them (${(loaded[1] - rest[1]).toFixed(1)} px)`);
  assert.ok(loaded[1] - rest[1] > loaded[0] - rest[0] + 1.5, 'most where they stand');
  assert.ok(b.railPts()[6][1] > railRest + 1, 'the hangers pull the rail down with it');
  b.stomp(70, 300);
  let low = loaded[1];
  let high = Infinity;
  for (let i = 0; i < 180; i++) {
    W.step(1 / 60, on(70));
    low = Math.max(low, b.surfaceAt(70));
    if (i > 10 && i < 60) high = Math.min(high, b.surfaceAt(70));
  }
  assert.ok(low - loaded[1] > 1.5, `a landing dips it further (${(low - loaded[1]).toFixed(1)} px)`);
  assert.ok(high < low - 1, 'and it springs back up');
  assert.ok(Math.abs(b.surfaceAt(70) - loaded[1]) < 0.3, 'then settles under them again');
  // (stepping on and off is smooth: no step at the banks)
  assert.equal(b.surfaceAt(-1), 0);
  assert.ok(Math.abs(b.surfaceAt(0.5)) < 1.5 && Math.abs(b.surfaceAt(139.5)) < 1.5);
  W.reset();
  assert.ok(Math.abs(b.surfaceAt(70) - 9) < 0.01, 'reset hangs it as it was made');
});

test('curtains part as someone walks through and hang straight again; a draft lifts them', () => {
  const W = makeWorld({ seed: 3, wind: { base: 0, bounds: [-50, 400] } });
  const c = W.add(makeCurtain({ x0: 100, x1: 140, y: -60, h: 50, strands: 6, pts: 7, push: 1.2 }));
  for (let i = 0; i < 60; i++) W.step(1 / 60, {});
  let parted = false;
  for (let i = 0; i < 150; i++) {
    const x = 80 + i * 0.6;
    W.step(1 / 60, { walkers: [{ id: 'k', x, y: 0, r: 8, h: 40 }] });
    // (no point of the curtain inside the walker's body: a capsule from their feet to their crown)
    const rr = 8 * 1.2;
    for (const s of c.pts())
      for (const p of s.slice(1)) {
        if (p[1] > 0) continue;
        const cy = Math.max(-40 + rr, Math.min(-rr * 0.5, p[1]));
        if (Math.hypot(p[0] - x, p[1] - cy) < rr - 0.6) assert.fail(`a point inside the walker at x ${x.toFixed(1)}: ${p.map((v) => v.toFixed(1))}`);
      }
    if (Math.abs(x - 120) < 2) parted = c.pts().some((s) => s.slice(3).some((p) => Math.abs(p[0] - 120) > 3 && Math.abs(p[0] - 120) < 12));
  }
  assert.ok(parted, 'pushed aside around them');
  let t = 0;
  while (!c.settled(0.01) && t < 10) {
    W.step(1 / 60, {});
    t += 1 / 60;
  }
  assert.ok(c.settled(0.01), `hangs still again (${t.toFixed(1)} s)`);
  const bottoms = c.pts().map((s) => s.at(-1));
  bottoms.forEach((p, k) => assert.ok(Math.abs(p[0] - (100 + k * 8)) < 1.5, 'straight down from the rod'));
  W.gust({ strength: 60, width: 160, speed: 120, region: [60, 200] });
  let lift = 0;
  for (let i = 0; i < 120; i++) {
    W.step(1 / 60, {});
    lift = Math.max(lift, ...c.pts().map((s, k) => s.at(-1)[0] - (100 + k * 8)));
  }
  assert.ok(lift > 3, `the draft lifts them (${lift.toFixed(1)} px)`);
});

test('a washing line sags under its clothes; the wind lifts them', () => {
  const W = makeWorld({ seed: 4, wind: { base: 0, bounds: [-50, 400] } });
  const bare = W.add(makeLine({ from: [0, -40], to: [100, -40] }));
  const hung = W.add(makeLine({ from: [0, -40], to: [100, -40], clothes: [{ at: 0.45, w: 12, h: 14 }] }));
  for (let i = 0; i < 300; i++) W.step(1 / 60, {});
  const mid = (P) => P.linePts().reduce((m, p) => Math.max(m, p[1]), -1e9);
  assert.ok(mid(hung) > mid(bare) + 1, `sags more under the cloth (${(mid(hung) - mid(bare)).toFixed(1)} px)`);
  const hem = () => hung.clothPts()[0].left.at(-1)[0];
  const still = hem();
  W.gust({ strength: 70, width: 250, speed: 140 });
  let blown = 0;
  for (let i = 0; i < 180; i++) {
    W.step(1 / 60, {});
    blown = Math.max(blown, hem() - still);
  }
  assert.ok(blown > 3, `the hem blows out downwind (${blown.toFixed(1)} px)`);
});

test('a flag flies out in the wind and droops when the air is still', () => {
  const calm = makeWorld({ seed: 5, wind: { base: 0 } });
  const windy = makeWorld({ seed: 5, wind: { base: 45 } });
  const a = calm.add(makeFlag({ x: 0, y: -60, w: 20, h: 12 }));
  const b = windy.add(makeFlag({ x: 0, y: -60, w: 20, h: 12 }));
  for (let i = 0; i < 360; i++) {
    calm.step(1 / 60, {});
    windy.step(1 / 60, {});
  }
  const tip = (P) => P.edges()[0].at(-1);
  assert.ok(tip(a)[1] - -60 > 10, `droops in still air (${(tip(a)[1] + 60).toFixed(1)} px down)`);
  assert.ok(tip(b)[0] > 14 && tip(b)[1] < tip(a)[1] - 5, `flies out in the wind (${tip(b).map((v) => v.toFixed(1)).join(', ')})`);
});

test('a chain follows its moving pin, swings, and settles; reset puts it back', () => {
  const W = makeWorld({ seed: 6 });
  let px = 0;
  const c = W.add(makeRope({ kind: 'chain', pts: Array.from({ length: 8 }, (_, k) => [0, k * 4]), pins: { 0: () => [px, 0] }, mass: 2 }));
  let swung = null;
  for (let i = 1; i <= 60; i++) {
    px = Math.min(30, i * 1.5);
    W.step(1 / 60, {});
    if (i === 14) swung = c.pts().at(-1)[0];
  }
  assert.ok(swung < 21 - 2, `the end lags behind the moving pin (${swung.toFixed(1)} vs 21)`);
  let t = 0;
  while (!c.settled(0.01) && t < 15) {
    W.step(1 / 60, {});
    t += 1 / 60;
  }
  assert.ok(c.settled(0.01), `settles (${t.toFixed(1)} s)`);
  assert.ok(Math.abs(c.pts().at(-1)[0] - 30) < 0.5, 'hanging straight under the pin');
  px = 0;
  W.reset();
  assert.deepEqual(c.pts().at(-1), [0, 28]);
});
