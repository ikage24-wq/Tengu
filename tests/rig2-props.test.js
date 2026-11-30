// Rig 2's world toolkit (docs/rigging.md section 17): every prop on the fixed 120 Hz clock with the room's
// wind field. Checks: the same every run (seeded), the same at 30, 60 and 144 frames a second (within half
// a pixel), everything comes to rest, nothing blows up on a lag spike, gusts travel across the screen so
// neighbours move one after another, and each prop does what it's for (grass bends away and springs back
// slowly, flowers shut at night, doors open toward whoever comes, pendulums keep off the walk's step,
// ripples spread, leaves flutter down and lie flat, a pot breaks into pieces that settle, a clock ticks).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeWorld, makeHinge, makeHanger, safePeriod, STEP } from '../src/render/rig2/props.js';
import { makeTree, makeMeadow, makeFall } from '../src/render/rig2/props-plants.js';
import { makeWindmill, makeWaterWheel, makeFan, makeVane, makeSmoke } from '../src/render/rig2/props-build.js';
import { makeSign, makeLantern, makeBell, makeChimes, makeMobile, makeHangingPlant, makeCharm } from '../src/render/rig2/props-hang.js';
import { makeClock, makeFlame, makeFire, makeKettle, makeLamp, makeRocker, makeCushion } from '../src/render/rig2/props-room.js';
import { makeWater } from '../src/render/rig2/props-water.js';
import { makeBreakable } from '../src/render/rig2/props-break.js';
import { makeBridge, makeLine, makeCurtain, makeFlag, makeRope } from '../src/render/rig2/rope.js';

const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// A world with one of everything, a walker crossing it and things happening on the world's clock.
export function scene({ wind = true } = {}) {
  const W = makeWorld({ seed: 11, stepT: 0.45, wind: wind ? { base: 20, wander: 6, fine: 5, gusts: { every: [2, 4] }, bounds: [-40, 1100] } : { base: 0, bounds: [-40, 1100] } });
  const S = { W };
  S.water = W.add(makeWater({ x0: 300, x1: 440, y: 22 }));
  S.water.addFloat({ x: 400, r: 3 });
  S.fall = W.add(makeFall({ ground: () => 0, water: S.water }));
  S.petals = W.add(makeFall({ kind: 'petal', ground: () => 0, water: S.water, seed: 4 }));
  S.tree = W.add(makeTree({ x: 100, y: 0, h: 110, seed: 3, fruit: 3, drop: S.fall }));
  S.charm = W.add(makeCharm({ pivot: () => S.tree.point(4, 0.8) }));
  S.meadow = W.add(makeMeadow({ x0: 20, x1: 290, y: 0, grass: 30, flowers: 8, reeds: 4, drop: S.petals }));
  S.bridge = W.add(makeBridge({ x0: 300, y0: 0, x1: 440, y1: 0 }));
  S.flag = W.add(makeFlag({ x: 300, y: -40, w: 14, h: 8, pennant: true }));
  S.vine = W.add(makeRope({ kind: 'vine', from: [200, -60], to: [200, -20], n: 8, push: 1, sail: 0.6 }));
  S.sign = W.add(makeSign({ x: 470, y: -50 }));
  S.line = W.add(makeLine({ from: [470, -30], to: [540, -32], clothes: [{ at: 0.3, w: 10, h: 12 }] }));
  S.lantern = W.add(makeLantern({ x: 520, y: -40 }));
  S.bell = W.add(makeBell({ x: 545, y: -60 }));
  S.chimes = W.add(makeChimes({ x: 565, y: -55 }));
  S.mobile = W.add(makeMobile({ x: 600, y: -70 }));
  S.plant = W.add(makeHangingPlant({ x: 630, y: -70 }));
  S.door = W.add(makeHinge({ kind: 'door', x: 650, y: -20, sense: 30, len: 20 }));
  S.shutter = W.add(makeHinge({ kind: 'shutter', x: 680, y: -40, rest: 2.9, lo: 0.3, hi: 3.0, sail: 0.05, windDir: -1, len: 10 }));
  S.lever = W.add(makeHinge({ kind: 'lever', x: 690, y: -10, lo: -0.6, hi: 0.6, rest: -0.6, freq: 4, len: 8 }));
  S.mill = W.add(makeWindmill({ x: 700, y: -90 }));
  S.wheel = W.add(makeWaterWheel({ x: 430, y: 16 }));
  S.vane = W.add(makeVane({ x: 660, y: -95 }));
  S.smoke = W.add(makeSmoke({ x: 640, y: -80 }));
  S.curtain = W.add(makeCurtain({ x0: 740, x1: 770, y: -70, h: 40 }));
  S.clock = W.add(makeClock({ x: 760, y: -60 }));
  S.fan = W.add(makeFan({ x: 800, y: -90 }));
  S.candle = W.add(makeFlame({ x: 820, y: -20 }));
  S.fire = W.add(makeFire({ x: 850, y: 0 }));
  S.kettle = W.add(makeKettle({ spout: [880, -16], lid: [872, -20] }));
  S.lamp = W.add(makeLamp({ x: 900, y: -100 }));
  S.rocker = W.add(makeRocker({ x: 930, y: 0 }));
  S.cushion = W.add(makeCushion({ x: 960, y: 0 }));
  S.pot = W.add(makeBreakable({ x: 990, y: 0, walls: [900, 1050] }));
  // (things happening, on the world's own clock so every frame rate sees them on the same step)
  W.schedule(0.8, () => S.tree.hit(110, -70, 30, -160));
  W.schedule(1.1, () => W.gust({ strength: 70, width: 240, speed: 160 }));
  W.schedule(1.6, () => S.bridge.stomp(370, 300));
  W.schedule(1.9, () => S.water.splash(330, 90, 8));
  W.schedule(2.2, () => S.lever.toggle());
  W.schedule(2.4, () => S.pot.hit(140, 975, -8));
  W.schedule(2.6, () => W.shake(900, -60, 60));
  W.schedule(2.8, () => S.cushion.sit(1));
  return S;
}
// Where the walker is: standing still a moment, then walking right at an even pace across everything,
// onto the bridge (weight eases off and back for a hop), into the house.
export function walker(S, t) {
  const x = 30 + (t < 0.3 ? 0 : (t - 0.3) * 120);
  const onBridge = x > 300 && x < 440;
  const y = onBridge ? S.bridge.surfaceAt(x) : 0;
  const hop = t > 1.35 && t < 1.6 ? Math.sin(((t - 1.35) / 0.25) * Math.PI) : 0;
  return [{ id: 'kid', x, y, r: 7, h: 40, weight: 1 - hop }];
}
const day = (t) => (t < 2 ? 1 : Math.max(0.1, 1 - (t - 2) * 0.6));
// Every prop's drawn points (px), in a fixed order, for comparing runs.
function points(S) {
  const P = [];
  const add = (x, y) => P.push([x, y]);
  const tr = S.tree.pose();
  for (const b of tr.bones) add(b.x1, b.y1);
  for (const c of tr.clusters) add(c.x, c.y);
  for (const f of tr.fruit) add(f.x, f.y);
  for (const q of S.meadow.pose()) add(q.x + Math.sin(q.a) * q.h, q.y - Math.cos(q.a) * q.h + q.nod * 3 + q.open * 3);
  for (const f of [...S.fall.pose(), ...S.petals.pose()]) add(f.x, f.y + f.a * 3);
  const w = S.water.pose();
  for (const p of w.pts) add(p[0], p[1]);
  for (const f of w.floats) add(f.x, f.y + f.a * 3);
  for (const d of w.drops) add(d.x, d.y);
  for (const p of [...S.bridge.deckPts(), ...S.bridge.railPts(), ...S.vine.pts(), ...S.line.linePts()]) add(p[0], p[1]);
  for (const c of S.line.clothPts()) for (const p of [...c.left, ...c.right]) add(p[0], p[1]);
  for (const e of S.flag.edges()) for (const p of e) add(p[0], p[1]);
  for (const s of S.curtain.pts()) for (const p of s) add(p[0], p[1]);
  const sg = S.sign.pose();
  add(sg.board.x, sg.board.y + sg.board.a * 10);
  const ln = S.lantern.pose();
  add(ln.top[0] + Math.sin(ln.a) * 10, ln.top[1]);
  const bl = S.bell.pose();
  add(bl.a * 9, bl.c * 11);
  const ch = S.chimes.pose();
  for (const tb of ch.tubes) add(tb.bottom[0], tb.bottom[1]);
  add(ch.striker.x, ch.striker.y);
  for (const it of S.mobile.pose().items) add(it.x, it.y);
  const pl = S.plant.pose();
  add(pl.pot.x, pl.pot.y);
  for (const v of pl.vines) for (const p of v) add(p[0], p[1]);
  for (const h of [S.door, S.shutter, S.lever]) add(Math.cos(h.pose().a) * 20, Math.sin(h.pose().a) * 20);
  for (const t of [S.mill, S.wheel, S.fan]) {
    const p = t.pose();
    add(Math.cos(p.a) * 30, Math.sin(p.a) * 30 + p.wob * 30);
  }
  add(S.vane.pose().ax * 12, S.vane.pose().az * 12);
  for (const p of [...S.smoke.pose(), ...S.kettle.pose().steam]) add(p.x, p.y + p.r);
  add(S.kettle.pose().lid * 8, 0);
  const ck = S.clock.pose();
  add(ck.bob[0], ck.bob[1]);
  add(Math.sin(ck.sec) * 10, Math.cos(ck.sec) * 10);
  for (const f of [S.candle.pose(), ...S.fire.pose().flames]) add(f.x + f.dx, f.y - f.h);
  for (const s of S.fire.pose().sparks) add(s.x, s.y);
  for (const p of S.lamp.pose().pts) add(p[0], p[1]);
  const rk = S.rocker.pose();
  add(rk.cx, rk.cy + rk.a * 30);
  for (const p of S.cushion.pose().top) add(p[0], p[1]);
  for (const p of S.pot.pose().pieces) add(p.x, p.y + p.a * 8);
  const cm = S.charm.pose();
  add(cm.pts[1][0], cm.pts[1][1]);
  return P;
}
// Run the scene at `fps`, sampling every `every` s.
function run(fps, secs, every = 1 / 6) {
  const S = scene();
  const out = [];
  const dt = 1 / fps;
  let next = every;
  for (let i = 1; i <= Math.round(secs * fps); i++) {
    const t = i * dt;
    S.W.step(dt, { walkers: walker(S, t), daylight: day(t) });
    if (t >= next - 1e-9) {
      out.push([t, points(S)]);
      next += every;
    }
  }
  return { S, out };
}

test('the world is the same every run (seeded, no randomness)', () => {
  const a = run(60, 3).out;
  const b = run(60, 3).out;
  assert.deepEqual(a, b);
  for (const f of ['props.js', 'props-plants.js', 'props-build.js', 'props-hang.js', 'props-room.js', 'props-water.js', 'props-break.js', 'rope.js']) {
    const src = readFileSync(new URL(`../src/render/rig2/${f}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!/Math\.random|Date\.now|performance\.now/.test(src), `${f} uses only the seed and the world's clock`);
  }
});

test('the same at 30, 60 and 144 frames a second (every point within half a pixel)', () => {
  const ref = run(144, 4).out;
  for (const fps of [30, 60]) {
    const o = run(fps, 4).out;
    assert.equal(o.length, ref.length);
    let worst = 0;
    let where = '';
    o.forEach(([t, pts], k) => {
      const r = ref[k][1];
      assert.equal(pts.length, r.length, `${fps} fps at ${t.toFixed(3)}: the same things alive`);
      pts.forEach((p, i) => {
        const d = dist(p, r[i]);
        if (d > worst) {
          worst = d;
          where = `${t.toFixed(3)} s, point ${i}`;
        }
      });
    });
    assert.ok(worst <= 0.5, `${fps} fps: worst ${worst.toFixed(3)} px at ${where}`);
  }
});

test('everything comes to rest once the wind drops and people have gone', () => {
  const S = scene({ wind: false });
  const dt = 1 / 60;
  for (let i = 1; i <= 180; i++) S.W.step(dt, { walkers: walker(S, i * dt), daylight: 1 });
  S.cushion.sit(0);
  let t = 0;
  while (!S.W.settled() && t < 30) {
    S.W.step(dt, { daylight: 1 });
    t += dt;
  }
  const still = S.W.props.filter((p) => !p.alive && !p.settled(0.01)).map((p) => p.kind);
  assert.deepEqual(still, [], `still moving after 30 s: ${still.join(', ')}`);
  assert.ok(S.W.ok());
});

test('never blows up on a lag spike, a gale or a huge knock', () => {
  const S = scene();
  const dt = 1 / 60;
  let t = 0;
  const spikes = { 30: 0.5, 60: 5, 90: 1e9, 120: NaN, 150: -2, 200: 3 };
  for (let i = 1; i <= 260; i++) {
    const frame = spikes[i] ?? dt;
    const t0 = S.W.t;
    t += Number.isFinite(frame) && frame > 0 ? Math.min(frame, 0.1) : 0;
    S.W.step(frame, { walkers: walker(S, t), daylight: 1 });
    assert.ok(S.W.t - t0 <= 0.1 + 1e-9, 'a frame never runs more than 0.1 s of steps');
    if (i === 100) {
      S.W.gust({ strength: 400, width: 300, speed: 300 });
      S.W.shake(500, -40, 3000, 600);
      S.tree.hit(100, -60, 900, -900);
      S.bridge.stomp(360, 5000);
      S.water.splash(360, 2000, 20);
      S.door.hit(80);
    }
    assert.ok(S.W.ok(), `everything finite at frame ${i}`);
    assert.ok(S.bridge.worst() <= 1 + S.bridge.S.stretchLimit + 1e-9, 'the bridge never stretches past its limit');
    for (const h of [S.door, S.shutter, S.lever]) assert.ok(h.a >= h.lo - 1e-9 && h.a <= h.hi + 1e-9, `${h.kind} within its limits`);
    for (const p of S.pot.lowest()) if (S.pot.broken) assert.ok(p <= 0.5, 'pieces never under the ground');
  }
});

test('gusts travel across the screen: neighbours swing one after another, not in step', () => {
  const W = makeWorld({ seed: 5, wind: { base: 0, bounds: [-50, 700] } });
  const a = W.add(makeLantern({ x: 100, y: -60 }));
  const b = W.add(makeLantern({ x: 400, y: -60 }));
  W.gust({ strength: 60, width: 200, speed: 150 });
  const peak = [[0, 0], [0, 0]];
  for (let i = 1; i <= 360; i++) {
    W.step(1 / 60, {});
    [a, b].forEach((L, k) => {
      const v = Math.abs(L.pose().chainA);
      if (v > peak[k][0]) peak[k] = [v, i / 60];
    });
  }
  assert.ok(peak[0][0] > 0.03 && peak[1][0] > 0.03, 'both swing');
  const lag = peak[1][1] - peak[0][1];
  assert.ok(lag > 1.2 && lag < 3, `the far one peaks later, about 300 px / 150 px/s after (${lag.toFixed(2)} s)`);
});

test('grass bends away from a walker, then springs back slowly', () => {
  const W = makeWorld({ seed: 7 });
  const m = W.add(makeMeadow({ tufts: [{ kind: 'grass', x: 50 }, { kind: 'reed', x: 80 }], y: 0 }));
  const rest = m.pose().map((q) => q.a);
  let before = 0;
  let back = null;
  for (let i = 1; i <= 300; i++) {
    const t = i / 60;
    const x = 20 + 30 * t;
    W.step(1 / 60, { walkers: [{ id: 'k', x, y: 0, r: 7, h: 40 }] });
    const a = m.pose()[0].a - rest[0];
    if (x > 38 && x < 47) before = Math.max(before, a);
    if (x > 70 && back == null && Math.abs(a) < 0.05) back = t - 50 / 30 - 0.5;
  }
  assert.ok(before > 0.25, `pushed over away from the walker coming from the left (${before.toFixed(2)})`);
  assert.ok(back != null && back > 0.3 && back < 3, `springs back slowly (${back?.toFixed(2)} s)`);
});

test('flowers close at night, each at its own moment, and open again in the morning', () => {
  const W = makeWorld({ seed: 2 });
  const m = W.add(makeMeadow({ x0: 0, x1: 100, y: 0, flowers: 10, seed: 6 }));
  const shutAt = new Map();
  for (let i = 1; i <= 600; i++) {
    const t = i / 60;
    W.step(1 / 60, { daylight: Math.max(0, 1 - t * 0.12) });
    m.pose().forEach((q, k) => {
      if (q.open < 0.5 && !shutAt.has(k)) shutAt.set(k, t);
    });
  }
  assert.equal(shutAt.size, 10, 'all shut by night');
  const times = [...shutAt.values()];
  assert.ok(Math.max(...times) - Math.min(...times) > 0.8, 'not all at once');
  for (let i = 1; i <= 600; i++) W.step(1 / 60, { daylight: 1 });
  assert.ok(m.pose().every((q) => q.open > 0.95), 'open again in the morning');
});

test("a door opens toward whoever comes, eased, overshooting a little, and settles; a latched door holds in a gale", () => {
  for (const side of [-1, 1]) {
    const W = makeWorld({ seed: 3 });
    const d = W.add(makeHinge({ x: 0, y: 0, sense: 25, len: 20 }));
    let mx = 0;
    let first = null;
    for (let i = 1; i <= 120; i++) {
      W.step(1 / 60, { walkers: [{ id: 'k', x: side * 20, y: 0 }] });
      const a = d.pose().a * side;
      mx = Math.max(mx, a);
      if (i === 3) first = a;
    }
    assert.ok(Math.sign(d.pose().a) === side, `opens toward the side they came from (${side})`);
    assert.ok(first < 0.12, `eased start, no snap (${first.toFixed(3)} rad after 50 ms)`);
    const over = (mx - 1.45) / 1.45;
    assert.ok(over > 0.02 && over < 0.15, `a little overshoot (${(over * 100).toFixed(1)}%)`);
    assert.ok(Math.abs(d.pose().a - side * 1.45) < 0.01 && d.settled(), 'settled open');
    for (let i = 1; i <= 120; i++) W.step(1 / 60, {});
    assert.ok(Math.abs(d.pose().a) < 0.01, 'closes again once they have gone');
  }
  const W = makeWorld({ seed: 4, wind: { base: 0 } });
  const shut = W.add(makeHinge({ x: 0, y: 0, latch: true, sail: 0.05, len: 20 }));
  const loose = W.add(makeHinge({ kind: 'gate', x: 0, y: 0, sail: 0.2, freq: 0.7, len: 20 }));
  W.gust({ strength: 120, width: 300, speed: 200 });
  let moved = 0;
  for (let i = 1; i <= 240; i++) {
    W.step(1 / 60, {});
    assert.equal(shut.pose().a, 0, 'latched: not a rattle');
    moved = Math.max(moved, Math.abs(loose.pose().a));
  }
  assert.ok(moved > 0.05, 'unlatched it swings in the gust');
});

test("swinging things keep their periods away from the walk's step", () => {
  for (const stepT of [0.38, 0.45, 0.52]) {
    for (const p of [0.2, 0.36, 0.45, 0.5, 0.9, 1.0, 1.3, 1.75]) {
      const q = safePeriod(p, stepT);
      for (const k of [0.5, 1, 2]) assert.ok(Math.abs(q - k * stepT) >= 0.15 * k * stepT - 1e-9, `${p} s with a ${stepT} s step -> ${q.toFixed(3)} s`);
    }
  }
  // (and in the world: a pendulum asked for a step's period swings at a safe one)
  const W = makeWorld({ seed: 1, stepT: 0.5 });
  const h = W.add(makeHanger({ x: 0, y: 0, segs: [{ len: 10, period: 1.0, zeta: 0 }] }));
  h.kick(20);
  let last = 0;
  const cross = [];
  for (let i = 1; i <= 1200; i++) {
    W.step(1 / 120, {});
    const a = h.th[0];
    if (last < 0 && a >= 0) cross.push(i / 120);
    last = a;
  }
  const T = (cross.at(-1) - cross[0]) / (cross.length - 1);
  assert.ok(Math.abs(T - 1.0) > 0.12, `period ${T.toFixed(3)} s kept off the 1.0 s stride`);
});

test('water: a ripple spreads out from a splash and dies away; the float bobs and settles', () => {
  const W = makeWorld({ seed: 4 });
  const w = W.add(makeWater({ x0: 0, x1: 150, y: 20, stir: 0 }));
  w.addFloat({ x: 120, r: 3 });
  W.step(1 / 60, {});
  w.splash(30, 120, 8);
  const arrive = {};
  let bob = 0;
  for (let i = 1; i <= 1500; i++) {
    W.step(1 / 60, {});
    for (const x of [30, 60, 90]) if (arrive[x] == null && Math.abs(w.surfaceAt(x) - 20) > 0.3) arrive[x] = i;
    bob = Math.max(bob, Math.abs(w.pose().floats[0].y - 20.45));
  }
  assert.ok(arrive[30] < arrive[60] && arrive[60] < arrive[90], `spreads outward (${JSON.stringify(arrive)})`);
  assert.ok(bob > 0.2, 'the float bobs as it passes');
  assert.ok(w.settled(), 'calm again');
  assert.ok(Math.abs(w.pose().floats[0].y - 20.45) < 0.05, 'the float back at rest');
});

test('falling leaves flutter down, lie flat, and float where they land on water', () => {
  const W = makeWorld({ seed: 3, wind: { base: 14, shelter: 0 } });
  const w = W.add(makeWater({ x0: 40, x1: 200, y: 6, stir: 0 }));
  const f = W.add(makeFall({ ground: () => 0, water: w }));
  f.spawn(0, -90, 0, 0, 1);
  f.spawn(-40, -90, 0, 0, 2);
  let flips = 0;
  let sign = 0;
  for (let i = 1; i <= 600; i++) {
    W.step(1 / 60, {});
    const p = f.pose()[0];
    if (p?.state === 1) {
      const s = Math.sign(p.a);
      if (s && s !== sign) {
        flips++;
        sign = s;
      }
    }
  }
  assert.ok(flips >= 3, `it rocks side to side on the way down (${flips})`);
  const ps = f.pose();
  assert.ok(ps.every((p) => p.state >= 2), 'all landed');
  for (const p of ps) {
    if (p.state === 2) assert.ok(Math.abs(p.y) < 1e-6 && Math.abs(Math.sin(p.a)) < 0.05, 'lying flat on the ground');
    else assert.ok(Math.abs(p.y - w.surfaceAt(p.x)) < 1, 'floating on the water');
  }
  // (a tree hit drops a few)
  const W2 = makeWorld({ seed: 1, wind: { base: 0 } });
  const f2 = W2.add(makeFall({ ground: () => 0 }));
  const tr = W2.add(makeTree({ x: 0, y: 0, h: 100, drop: f2 }));
  W2.step(1 / 60, {});
  tr.hit(10, -60, 0, -150);
  assert.ok(f2.count() >= 2 && f2.count() <= 4, `2 to 4 leaves fall (${f2.count()})`);
});

test('a pot wobbles on a nudge and breaks on a hit into pieces cut from itself, which settle on the ground', () => {
  const W = makeWorld({ seed: 5 });
  const pot = W.add(makeBreakable({ x: 50, y: 0, w: 14, h: 16, walls: [0, 160] }));
  W.step(1 / 60, {});
  pot.hit(20, 40);
  assert.ok(!pot.broken, 'a light knock only rocks it');
  let rock = 0;
  for (let i = 0; i < 60; i++) {
    W.step(1 / 60, {});
    rock = Math.max(rock, Math.abs(pot.pose().whole.a));
  }
  assert.ok(rock > 0.02, 'it rocks');
  pot.hit(120, 40);
  assert.ok(pot.broken && pot.count >= 3 && pot.count <= 8, `breaks into a few pieces (${pot.count})`);
  // (the first frame of the break is the pot: the pieces' outlines add up to its own)
  const area = (poly) => Math.abs(poly.reduce((s, a, i) => s + a[0] * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * a[1], 0) / 2);
  const whole = area(pot.outline);
  const parts = pot.pose().pieces.reduce((s, p) => s + area(p.poly), 0);
  assert.ok(Math.abs(parts - whole) / whole < 0.08, `the pieces make up the pot (${(parts / whole).toFixed(3)})`);
  let t = 0;
  while (!pot.settled() && t < 4) {
    W.step(1 / 60, {});
    t += 1 / 60;
  }
  assert.ok(pot.settled(), `settled within 4 s (${t.toFixed(2)})`);
  for (const lo of pot.lowest()) assert.ok(lo <= 0.05 && lo > -3, 'resting on the ground');
  for (const p of pot.pose().pieces) assert.ok(p.x > 0 && p.x < 160, 'inside the walls');
});

test('a clock ticks once a second, its second hand springing on with a little bounce', () => {
  const W = makeWorld({ seed: 2 });
  const c = W.add(makeClock({ x: 0, y: 0, amp: 0.2 }));
  let over = 0;
  let amp = 0;
  for (let i = 1; i <= 1200; i++) {
    W.step(1 / 120, {});
    const p = c.pose();
    over = Math.max(over, p.sec - (p.ticks * Math.PI * 2) / 60);
    if (i > 960) amp = Math.max(amp, Math.abs(p.a));
  }
  assert.equal(c.pose().ticks, 10, 'ten ticks in ten seconds');
  const tick = (Math.PI * 2) / 60;
  assert.ok(over > tick * 0.01 && over < tick * 0.35, `a little bounce past each mark (${((over / tick) * 100).toFixed(1)}% of a tick)`);
  assert.ok(Math.abs(amp - 0.2) < 0.02, `a steady swing (${amp.toFixed(3)})`);
});

test('a windmill turns faster in a gust and never backwards; a weather vane turns into the wind', () => {
  const W = makeWorld({ seed: 6, wind: { base: 25, bounds: [-50, 300] } });
  const mill = W.add(makeWindmill({ x: 100, y: -80 }));
  const vane = W.add(makeVane({ x: 100, y: -80 }));
  for (let i = 0; i < 600; i++) W.step(1 / 60, {});
  const calm = mill.pose().spin;
  assert.ok(Math.abs(Math.cos(vane.pose().yaw) + 1) < 0.08, `points into a wind from the left (yaw ${vane.pose().yaw.toFixed(2)})`);
  W.gust({ strength: 70, width: 400, speed: 120 });
  let fast = 0;
  let last = mill.pose().a;
  for (let i = 0; i < 300; i++) {
    W.step(1 / 60, {});
    fast = Math.max(fast, mill.pose().spin);
    assert.ok(mill.pose().a >= last, 'never turns back');
    last = mill.pose().a;
    assert.ok(Math.abs(mill.pose().wob) < 0.2);
  }
  assert.ok(fast > calm * 1.5, `faster in the gust (${calm.toFixed(2)} -> ${fast.toFixed(2)} rad/s)`);
  W.wind.base = -25;
  for (let i = 0; i < 600; i++) W.step(1 / 60, {});
  assert.ok(Math.abs(Math.cos(vane.pose().yaw) - 1) < 0.08, `turned round to a wind from the right (yaw ${vane.pose().yaw.toFixed(2)})`);
});

test('a cushion dips under whoever stands on it and puffs back up; a rocking chair rocks when brushed', () => {
  const W = makeWorld({ seed: 8 });
  const c = W.add(makeCushion({ x: 0, y: 0, w: 30, h: 9 }));
  const r = W.add(makeRocker({ x: 60, y: 0 }));
  const top = -9;
  for (let i = 0; i < 120; i++) W.step(1 / 60, { walkers: [{ id: 'k', x: 0, y: c.surfaceAt(0), r: 7 }] });
  const dip = c.surfaceAt(0) - top;
  assert.ok(dip > 9 * 0.3, `dips under them (${dip.toFixed(2)} px)`);
  let puff = 0;
  for (let i = 0; i < 120; i++) {
    W.step(1 / 60, {});
    puff = Math.min(puff, c.surfaceAt(0) - top);
  }
  assert.ok(Math.abs(c.surfaceAt(0) - top) < 0.1, 'back up');
  assert.ok(puff < -0.05, 'with a little puff past its shape');
  let rock = 0;
  for (let i = 0; i < 90; i++) {
    W.step(1 / 60, { walkers: [{ id: 'k', x: 40 + i * 0.6, y: 0, r: 7 }] });
    rock = Math.max(rock, Math.abs(r.pose().a));
  }
  assert.ok(rock > 0.03, `rocks when brushed (${rock.toFixed(3)})`);
});

test('a teleport never flings anything; reset puts everything back; a pre-roll starts the smoke already rising', () => {
  const S = scene({ wind: false });
  for (let i = 1; i <= 60; i++) S.W.step(1 / 60, { walkers: [{ id: 'kid', x: 60, y: 0, r: 7 }] });
  // (jumps 500 px in one frame: grass where it lands is pressed, nothing whips)
  S.W.step(1 / 60, { walkers: [{ id: 'kid', x: 560, y: 0, r: 7 }] });
  assert.ok(S.W.walkers[0].vx === 0, 'a cut, not a dash: no speed');
  S.W.reset();
  assert.ok(S.W.settled(), 'everything at rest after a reset');
  assert.ok(S.W.ok());
  const W = makeWorld({ seed: 1 });
  const sm = W.add(makeSmoke({ x: 0, y: 0 }));
  assert.equal(sm.pose().length, 0);
  W.preroll(3, {});
  assert.ok(sm.pose().length >= 6, `puffs already up the chimney (${sm.pose().length})`);
  assert.ok(Math.min(...sm.pose().map((p) => p.y)) < -25, 'risen');
  void STEP;
});
