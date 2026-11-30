// Rig 2's engine (docs/rigging.md, 2026-11-30): limb IK that never flips, stretches or snaps; chains that
// keep their lengths and limits; looks shared down a chain; physics that's deterministic, the same at 30,
// 60 and 144 frames a second, settles, never swings past its limits or through what it may not pass,
// never blows up on a lag spike, resets on a teleport, and plays back a baked take exactly.
import test from 'node:test';
import assert from 'node:assert/strict';
import { twoBone, bendFrom, blendAngles, fkEnd, fabrik, chainAngles, lookShares } from '../src/render/rig2/ik.js';
import { makeSway, STEP } from '../src/render/rig2/sway.js';

const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg ?? ''} ${a} vs ${b}`);
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

test('two-bone IK reaches a point it can reach, on the side it is told to bend', () => {
  for (const bend of [1, -1]) {
    const r = twoBone([0, 0], [14, 9], 10, 9, { bend, soft: 0 });
    near(r.end[0], 14, 1e-9);
    near(r.end[1], 9, 1e-9);
    near(dist([0, 0], r.mid), 10, 1e-9, 'first bone keeps its length');
    near(dist(r.mid, r.end), 9, 1e-9, 'second bone keeps its length');
    assert.equal(bendFrom([0, 0], r.mid, r.end), bend);
  }
});

test('two-bone IK never stretches, and eases into full reach without a snap', () => {
  let lastReach = dist([0, 0], twoBone([0, 0], [10, 0], 10, 9, { bend: 1, soft: 0.04 }).end);
  for (let d = 10; d <= 30; d += 0.05) {
    const r = twoBone([0, 0], [d, 0], 10, 9, { bend: 1, soft: 0.04 });
    const reach = dist([0, 0], r.end);
    assert.ok(reach <= 19 + 1e-9, `no stretch at ${d}`);
    assert.ok(reach >= lastReach - 1e-9, 'reach never goes back');
    assert.ok(reach - lastReach < 0.06, `no jump at ${d}`);
    lastReach = reach;
  }
  assert.ok(lastReach > 18.9, 'gets close to straight');
});

test('IK/FK switch matches poses so nothing pops', () => {
  const fk = [0.6, 0.9];
  const { mid, end } = fkEnd([0, 0], fk[0], fk[1], 10, 9);
  const ik = twoBone([0, 0], end, 10, 9, { bend: bendFrom([0, 0], mid, end), soft: 0 });
  near(ik.a1, fk[0], 1e-9);
  near(ik.a2, fk[1], 1e-9);
  // (blending goes the short way round)
  const b = blendAngles([Math.PI * 0.95], [-Math.PI * 0.95], 0.5)[0];
  near(Math.abs(b), Math.PI, 1e-9);
});

test("FABRIK keeps the bones' lengths, reaches what it can, and keeps each joint in its limit", () => {
  const pts = [[0, 0], [8, 0], [16, 0], [24, 0], [32, 0]];
  const lens = [8, 8, 8, 8];
  const out = fabrik(pts, lens, [18, 14]);
  for (let i = 1; i < out.length; i++) near(dist(out[i], out[i - 1]), 8, 1e-6, 'length kept');
  assert.ok(dist(out[4], [18, 14]) < 0.05, 'reached');
  const lim = 0.35;
  const out2 = fabrik(pts, lens, [0, 30], { limits: [Infinity, lim, lim, lim], rest: [0, 0, 0, 0], iters: 20 });
  const turns = chainAngles(out2);
  for (let i = 1; i < turns.length; i++) assert.ok(Math.abs(turns[i]) <= lim + 1e-9, `joint ${i} in its limit`);
  for (let i = 1; i < out2.length; i++) near(dist(out2[i], out2[i - 1]), 8, 1e-6, 'length kept under limits');
});

test('a look is shared down the chain and capped, the rest passed on', () => {
  const s = lookShares(0.5, [0.4, 0.35, 0.15, 0.1], [1, 1, 1, 1]);
  near(s.reduce((a, b) => a + b, 0), 0.5, 1e-12);
  const c = lookShares(2, [0.4, 0.35, 0.15, 0.1], [0.3, 0.5, 0.4, 0.2]);
  assert.deepEqual(c.map((v) => Math.round(v * 1000) / 1000), [0.3, 0.5, 0.4, 0.2]);
});

// A hanging lock of three segments on a root that walks right, stops, and waits.
const LOCK = { segs: [6, 6, 5], strength: 150, damping: 11, inertia: 1, limit: 0.55, react: [1, 1.15, 1.3] };
const DOWN = Math.PI / 2;
function run(fps, secs, rootAt, defs = { lock: LOCK }, extra = () => ({})) {
  const sw = makeSway(defs);
  const out = [];
  const dt = 1 / fps;
  for (let t = dt; t <= secs + 1e-9; t += dt) {
    sw.step(dt, { lock: { root: rootAt(t), pose: [DOWN, DOWN, DOWN], hold: [DOWN, DOWN, DOWN] }, ...extra(t) });
    out.push([t, sw.out('lock')]);
  }
  return { sw, out };
}
// (eased start and stop: 0..1 s walking right 40 px, then still)
const walk = (t) => [40 * (t < 1 ? t * t * (3 - 2 * t) : 1), 0];

test('physics is deterministic', () => {
  const a = run(60, 2, walk).out;
  const b = run(60, 2, walk).out;
  assert.deepEqual(a, b);
});

test('a lock trails the walk (swings back), then settles once the body stops', () => {
  const { sw, out } = run(60, 3, walk);
  const at = (t) => out.find(([tt]) => tt >= t - 1e-9)[1];
  assert.ok(at(0.25)[2] > 0.01, 'speeding up to the right, the tip swings back (clockwise from hanging)');
  assert.ok(at(0.85)[2] < -0.01, 'slowing down, it swings forward past the pose');
  assert.ok(sw.settled(), 'settled within 2 s of stopping');
});

test('the same at 30, 60 and 144 frames a second (each joint within half a pixel)', () => {
  const ref = run(144, 1.5, walk).out;
  const joints = (v) => {
    let p = [0, 0];
    return v.map((th, i) => (p = [p[0] + Math.cos(DOWN + th) * LOCK.segs[i], p[1] + Math.sin(DOWN + th) * LOCK.segs[i]]));
  };
  for (const fps of [30, 60]) {
    const o = run(fps, 1.5, walk).out;
    for (const [t, v] of o) {
      const r = ref.reduce((best, x) => (Math.abs(x[0] - t) < Math.abs(best[0] - t) ? x : best));
      const a = joints(v);
      const b = joints(r[1]);
      for (let i = 0; i < 3; i++) assert.ok(dist(a[i], b[i]) <= 0.5, `${fps} fps at ${t.toFixed(3)} joint ${i}: ${dist(a[i], b[i]).toFixed(3)} px`);
    }
  }
});

test('never past its limits, never blows up on a lag spike', () => {
  const sw = makeSway({ lock: LOCK });
  let t = 0;
  const shake = (tt) => [Math.sin(tt * 40) * 30, Math.cos(tt * 37) * 20];
  for (let k = 0; k < 400; k++) {
    const dt = k === 200 ? 0.6 : 1 / 60;
    t += dt;
    sw.step(dt, { lock: { root: shake(t), pose: [DOWN, DOWN, DOWN] } });
    for (const v of sw.out('lock')) {
      assert.ok(Number.isFinite(v));
      assert.ok(Math.abs(v) <= 0.55 + 1e-9, 'in its limit');
    }
  }
});

test('a teleport resets the chain instead of flinging it', () => {
  const sw = makeSway({ lock: LOCK });
  for (let k = 0; k < 60; k++) sw.step(1 / 60, { lock: { root: [0, 0], pose: [DOWN, DOWN, DOWN] } });
  sw.step(1 / 60, { lock: { root: [900, 0], pose: [DOWN, DOWN, DOWN] } });
  sw.step(1 / 60, { lock: { root: [900, 0], pose: [DOWN, DOWN, DOWN] } });
  for (const v of sw.out('lock')) assert.ok(Math.abs(v) < 1e-6);
});

test('a lock never passes through a circle it collides with', () => {
  // (hanging down beside a head circle, the body jerking left so the lock swings right into it)
  const defs = { lock: { ...LOCK, collide: ['head'], hit: 1, limit: 1.2, strength: 40 } };
  const head = [10, 9, 6];
  const sw = makeSway(defs);
  for (let k = 0; k < 240; k++) {
    const t = k / 60;
    const x = t < 0.3 ? -60 * t * t : -5.4;
    sw.step(1 / 60, { lock: { root: [x, 0], pose: [DOWN, DOWN, DOWN] }, colliders: { head: [head[0] + x, head[1], head[2]] } });
    const th = sw.chains.lock.th;
    let p = [x, 0];
    for (let i = 0; i < 3; i++) {
      p = [p[0] + Math.cos(DOWN + th[i]) * LOCK.segs[i], p[1] + Math.sin(DOWN + th[i]) * LOCK.segs[i]];
      assert.ok(dist(p, [head[0] + x, head[1]]) >= head[2] + 1 - 0.05, `tip ${i} outside at step ${k}`);
    }
  }
});

test('a baked take plays back exactly', () => {
  const sw = makeSway({ lock: LOCK });
  sw.record();
  const live = [];
  for (let k = 1; k <= 120; k++) {
    sw.step(STEP, { lock: { root: walk(k * STEP), pose: [DOWN, DOWN, DOWN] } });
    live.push(sw.out('lock'));
  }
  const take = sw.bake();
  sw.play(take);
  for (let k = 1; k <= 120; k++) {
    sw.step(STEP, {});
    const v = sw.out('lock');
    for (let i = 0; i < 3; i++) near(v[i], live[k - 1][i], 1e-9, `step ${k}`);
  }
});

test('a soft mass jiggles against a bump, stays in its range, and settles', () => {
  const sw = makeSway({ belly: { kind: 'jiggle', strength: 260, damping: 16, inertia: 0.6, limit: 1.4 } });
  let peak = 0;
  for (let k = 1; k <= 240; k++) {
    const t = k / 60;
    // (a footfall: the body dips 1.5 px and comes back in a tenth of a second)
    const y = t > 0.2 && t < 0.3 ? 1.5 * Math.sin(((t - 0.2) / 0.1) * Math.PI) : 0;
    sw.step(1 / 60, { belly: { root: [0, y] } });
    const [dx, dy] = sw.out('belly');
    peak = Math.max(peak, Math.hypot(dx, dy));
    assert.ok(Math.hypot(dx, dy) <= 1.4 + 1e-9);
  }
  assert.ok(peak > 0.05, 'it felt the footfall');
  assert.ok(sw.settled());
});

// ---------- The rig builder's opt-in hooks and the style options (rig2/makerig.js, rig2/style.js) ----------
// A little rig of its own: a body, an arm that swings, a loose tail on the physics.
const { installFakeScreen } = await import('./support/fake-screen.js');
installFakeScreen();
// (the game's monster drawing first, as the game loads it: the rig modules sit inside a ring of imports that only
// settles in that order)
await import('../src/render/monsters.js');
const { makeRig } = await import('../src/render/rig2/makerig.js');
const SPR = { canvas: { width: 10, height: 10 }, res: 1, pad: 0 };
const D = Math.PI / 180;
function testRig(extra = {}) {
  return makeRig({
    w: 40,
    h: 40,
    stride: 30,
    // (a stiff arm, so a fast swing shows in full)
    springs: { arm: [4000, 120] },
    pose: (m, a) => ({ arm: Math.sin(a.t * (m.fast ? 30 : 3)) * 60, lean: Math.sin(a.t) * 5 }),
    parts: [
      { name: 'body', parent: null, s: () => SPR, pivot: [5, 10], at: () => [0, -10], rot: (S) => S.lean * D },
      { name: 'arm', parent: 'body', s: () => SPR, pivot: [0, 0], at: () => [4, -6], rot: (S) => S.arm * D },
      { name: 'tail', parent: 'body', s: () => SPR, pivot: [0, 0], at: () => [-5, 0], soft: { k: 90, c: 6, dir: [-6, 4], max: 20 } },
    ],
    ...extra,
  });
}
// A drawing context that writes down everything drawn (transforms, pictures, paths, colours), rounded.
function logged() {
  const log = [];
  const base = document.createElement('canvas').getContext('2d');
  const r = (v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : typeof v === 'string' ? v : typeof v);
  const ctx = new Proxy(base, {
    get(t, k) {
      const v = t[k];
      if (typeof v !== 'function') return v;
      return (...args) => {
        log.push(`${String(k)}(${args.map(r).join(',')})`);
        return v.apply(t, args);
      };
    },
    set(t, k, v) {
      log.push(`${String(k)}=${r(v)}`);
      t[k] = v;
      return true;
    },
  });
  return { ctx, log };
}
const mob = () => ({ def: { id: 'testrig', fight: { windup: 0.5 } }, x: 0, y: 0, hp: 10, uid: 3, attackAt: -9, windup: 0 });
// Each frame: the drawing's log, and (through the engine's dev hook) the parts' matrices.
function drawRig(rig, m, { fps = 60, secs = 2, each } = {}) {
  const frames = [];
  const mo = {};
  globalThis.__tenguRig = { get: (mm) => mm.__probe ?? null };
  let seen = null;
  m.__probe = { seen: (i) => (seen = i) };
  for (let i = 1; i <= Math.round(secs * fps); i++) {
    const t = i / fps;
    each?.(m, t);
    const { ctx, log } = logged();
    rig.draw(ctx, m, { t, now: t, dt: 1 / fps, mood: 'calm', moving: false, mo, hurtAgo: 9, flip: false, flash: 0, alpha: 1 });
    const M = {};
    for (const n of ['body', 'arm', 'tail']) M[n] = seen.matOf(n).slice();
    frames.push({ t, log, M, lag: mo.rig._r2sty?.lag ?? 0 });
  }
  delete globalThis.__tenguRig;
  return frames;
}
const angOf = (M) => Math.atan2(M[1], M[0]);

test("the builder's hooks change nothing for a rig that doesn't ask for them", () => {
  const plain = drawRig(testRig(), mob());
  const empty = drawRig(testRig(), Object.assign(mob(), { r2style: {} }));
  assert.equal(plain.length, empty.length);
  for (let i = 0; i < plain.length; i++) assert.deepEqual(empty[i].log, plain[i].log, `frame ${i}`);
});

test('limited animation holds the body on twos while its loose parts keep moving every frame', () => {
  const fr = drawRig(testRig(), Object.assign(mob(), { r2style: { limited: { on: 2 } } }), { secs: 1.5 });
  let holds = 0;
  let steps = 0;
  let tailMoves = 0;
  for (let i = 1; i < fr.length; i++) {
    const same = Math.floor(fr[i].t * 12 + 1e-6) === Math.floor(fr[i - 1].t * 12 + 1e-6);
    const d = Math.abs(angOf(fr[i].M.arm) - angOf(fr[i - 1].M.arm));
    if (same) {
      assert.ok(d < 1e-12, `the arm moved within a held pose at ${fr[i].t.toFixed(3)}`);
      holds++;
    } else if (d > 1e-6) steps++;
    const swing = (M) => angOf(M.tail) - angOf(M.body);
    if (Math.abs(swing(fr[i].M) - swing(fr[i - 1].M)) > 1e-7) tailMoves++;
  }
  assert.ok(holds > 60 && steps > 12, `held ${holds} frames, stepped ${steps} times`);
  assert.ok(tailMoves > fr.length * 0.8, `the tail swung on ${tailMoves} of ${fr.length} frames`);
});

test('limited animation holds the body where it stood in the world, so a planted foot never slides', () => {
  const m = Object.assign(mob(), { r2style: { limited: { on: 3 } } });
  const fr = drawRig(testRig(), m, { secs: 1, each: (mm, t) => (mm.x = t * 40) });
  // (the drawing shifted back by however far the body has moved since its pose was taken)
  for (const f of fr) {
    const k = Math.floor(f.t * 8 + 1e-6);
    const held = fr.find((g) => Math.floor(g.t * 8 + 1e-6) === k);
    const want = held.t * 40 - f.t * 40;
    const shift = f.log.find((l) => l.startsWith('translate('));
    if (Math.abs(want) > 1e-9) assert.ok(shift && Math.abs(Number(shift.slice(10).split(',')[0]) - want) < 1e-6, `at ${f.t.toFixed(3)}: ${shift} vs ${want}`);
    else assert.ok(!shift, `at ${f.t.toFixed(3)}: shifted on the frame its pose was taken`);
  }
});

test('hit-stop freezes the body on a heavy blow, then makes the time up', () => {
  const ref = drawRig(testRig(), mob(), { secs: 2 });
  const m = Object.assign(mob(), { r2style: { hitStop: { on: ['heavy'], dur: 4 / 60 } } });
  const fr = drawRig(testRig(), m, { secs: 2, each: (mm, t) => t >= 1 - 1e-9 && mm.r2impact == null && (mm.r2impact = t) });
  const i0 = fr.findIndex((f) => f.t >= 1 - 1e-9);
  // (frozen for its four frames: the arm and the tail's swing exactly still)
  for (let i = i0 + 1; i < i0 + 4; i++) {
    assert.ok(Math.abs(angOf(fr[i].M.arm) - angOf(fr[i - 1].M.arm)) < 1e-12, `moved while frozen at ${fr[i].t.toFixed(3)}`);
    assert.ok(Math.abs(angOf(fr[i].M.tail) - angOf(fr[i - 1].M.tail)) < 1e-12, 'the tail moved while frozen');
  }
  // (then on again, catching up: the time lost made up within a third of a second, back in step with the rig that never froze)
  assert.ok(Math.abs(angOf(fr[i0 + 6].M.arm) - angOf(fr[i0 + 5].M.arm)) > 1e-6, 'it went on');
  assert.ok(fr[i0 + 2].lag > 0, 'it fell behind while frozen');
  assert.ok(fr[i0 + 20].lag < 1e-9, 'the time was made up');
  assert.ok(Math.abs(angOf(fr.at(-1).M.arm) - angOf(ref.at(-1).M.arm)) < 0.5 * D, 'back in step with the rig that never froze');
});

test('impact frames: a heavy blow flashes the figure to flat colours for a moment, at most one every 0.6 s, drawn once a frame', () => {
  let unders = 0;
  const rig = testRig({ under: () => unders++ });
  const m = Object.assign(mob(), { r2style: { impact: { dur: 2 / 60 } } });
  const fr = drawRig(rig, m, {
    secs: 2,
    each: (mm, t) => {
      if (Math.abs(t - 1) < 1e-9 || Math.abs(t - 1.3) < 1e-9 || Math.abs(t - 1.8) < 1e-9) mm.r2impact = t;
    },
  });
  const flat = fr.filter((f) => f.log.includes('fillStyle=#fff3d6'));
  assert.deepEqual(flat.map((f) => Math.round(f.t * 60)), [60, 61, 108, 109], `two frames at 1 s, none at 1.3 s (too soon after), two at 1.8 s: ${flat.map((f) => Math.round(f.t * 60))}`);
  assert.equal(unders, fr.length, 'drawn once a frame, impact or not');
});

test('smears: a very fast limb leaves a streak and ghosts of itself; a slow one none', () => {
  const tips = {
    styleTips: (matOf) => ({ hand: { at: [matOf('arm')[4] + matOf('arm')[0] * 8, matOf('arm')[5] + matOf('arm')[1] * 8], limb: 'arm', r: 2 } }),
    styleLimbs: { arm: ['arm'] },
    // (its arm's tip whips round at up to 250 px a second: past 6 of its 20 px heights a second)
    styleSize: 20,
  };
  const count = (fr, what) => fr.filter((f) => f.t > 0.3).map((f) => f.log.filter((l) => l.startsWith(what)).length);
  const slow = drawRig(testRig(tips), Object.assign(mob(), { r2style: { smear: { speed: 6 } } }), { secs: 1 });
  const fast = drawRig(testRig(tips), Object.assign(mob(), { fast: true, r2style: { smear: { speed: 6 } } }), { secs: 1 });
  assert.ok(count(slow, 'createLinearGradient').every((n) => n === 0), 'a slow arm: no streak');
  assert.ok(count(slow, 'drawImage').every((n) => n === 3), 'a slow arm: no ghosts');
  assert.ok(count(fast, 'createLinearGradient').filter((n) => n > 0).length > 20, 'a fast arm: streaks');
  assert.ok(count(fast, 'drawImage').filter((n) => n > 3).length > 20, 'a fast arm: ghosts');
});
