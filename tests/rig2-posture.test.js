// Rig 2's checks on the human-style bases (docs/rigging.md sections 4, 5, 6 and 14, 2026-11-30): each base played
// through its idle, walk and run (and jumps, slopes, steps, reaches) in Node on a stand-in canvas, its joints
// measured from the rig's own bones every frame.
//   posture   the head over the hips (idle 2% of the height, walk 2.5% with its own sway, run 5%), the chest's
//             in-plane tilt within 4 degrees and the head never pitched down past 4 in locomotion, no shrug at rest
//             (0.6% of the height), the gap between the chin and the shoulders never closing below 70% of the
//             standing gap
//   feet      a planted foot drifts at most 1 px (walking and running, flat, sloped, stepped; at 30, 60 and 144
//             frames a second), never dips into the ground; the knee never flips
//   elbows    a hand placed by target keeps its elbow on one side however the target moves round
//   settle    standing still after a run, everything is back where it would be after standing all along within 1.5 s
//   jumps     between take-off and landing the centre of mass flies a parabola; the feet leave and meet the ground
//   balance   a long reach keeps the centre of mass over the feet
//   ground    the hips lower to the lower foot, the serpent's tail lies along a slope, the centaur's hooves stand on
//             it, the spirit's wisp never dips into it; on flat ground nothing changes
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { ARTS, drawMonster } = await import('../src/render/monsters.js');
const { setHd, gfx } = await import('../src/render/pixel.js');
const { BLANK_ARTS, BLANK_DEFS, BLANK_KINDS } = await import('../src/render/mobs/blankrigs.js');
Object.assign(ARTS, BLANK_ARTS);
gfx.noBudget = true;
setHd(true, 1);
for (const a of Object.values(BLANK_ARTS)) a.noHop = true;
globalThis.__tenguRig = { get: (m) => m.__probe ?? null };

const ap = (M, p) => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]];
const deg = (M) => (Math.atan2(M[1], M[0]) * 180) / Math.PI;
const LEGGED = BLANK_KINDS.filter((k) => BLANK_ARTS[`blank_${k}`].r2.legs && !BLANK_ARTS[`blank_${k}`].r2.horse);
const fresh = (def) => ({ def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 1, aggroUntil: 0, attackAt: -9, gloatAt: -9, windup: 0, odo: 0, spawn: { x: 0, y: 0 }, pose: null, habit: null });
// (the centre of mass from the drawn bones: the same masses the rig balances with, a chibi's head the heaviest)
function comOf(f) {
  const pts = [[f.headC, 0.26], [f.chestC, 0.2], [f.waistC, 0.1], [f.pel, 0.14]];
  for (const k of ['N', 'F']) {
    pts.push([[(f[`sh${k}`][0] + f[`el${k}`][0]) / 2, (f[`sh${k}`][1] + f[`el${k}`][1]) / 2], 0.025], [[(f[`el${k}`][0] + f[`wr${k}`][0]) / 2, (f[`el${k}`][1] + f[`wr${k}`][1]) / 2], 0.025]);
    if (f[`hip${k}`]) pts.push([[(f[`hip${k}`][0] + f[`knee${k}`][0]) / 2, (f[`hip${k}`][1] + f[`knee${k}`][1]) / 2], 0.06], [[(f[`knee${k}`][0] + f[`ank${k}`][0]) / 2, (f[`knee${k}`][1] + f[`ank${k}`][1]) / 2], 0.04]);
  }
  let w = 0;
  let x = 0;
  let y = 0;
  for (const [p, k] of pts) {
    x += p[0] * k;
    y += p[1] * k;
    w += k;
  }
  return [x / w, y / w];
}
// One base played through `script(m, t, dt)` at `fps` for `secs`; each frame's joints in the rig's own space (the
// root, its feet on the ground, at 0, 0) and the world.
function play(kind, script, { fps = 60, secs = 3, setup, every = 1 } = {}) {
  const def = BLANK_DEFS[kind];
  const info = BLANK_ARTS[`blank_${kind}`].r2;
  const { J, SC } = info;
  const m = fresh(def);
  setup?.(m);
  let seen = null;
  let goals = null;
  m.__probe = { seen: (i) => (seen = i), goals: (g) => ((goals = g), g) };
  const ctx = document.createElement('canvas').getContext('2d');
  const loc = (M, j, pivot) => ap(M, [(j[0] - J[pivot][0]) * SC, (j[1] - J[pivot][1]) * SC]);
  const frames = [];
  const dt = 1 / fps;
  for (let i = 1; i <= Math.round(secs * fps); i++) {
    const t = i * dt;
    script(m, t, dt);
    if (m.r2ground) m.y = m.r2ground(m.x);
    ctx.setTransform(1, 0, 0, 1, 100, 100);
    drawMonster(ctx, m, 0, 0, t + 100, t + 100);
    if (!seen || i % every) continue;
    const { matOf, S, a } = seen;
    const st = a.mo.rig;
    // (copies: the rig's state lives on, these are this frame's)
    const f = { t, x: m.x, y: m.y, S: { ...S }, goals: { ...goals }, a, ph: { ...(st.r2ph ?? {}) }, jump: st.r2jump ? { ...st.r2jump } : null, move: a.blMove ? { ...a.blMove } : null };
    const tor = matOf('torso');
    const hd = matOf('head');
    f.pel = [tor[4], tor[5]];
    f.headC = loc(hd, [(J.crown[0] + J.neck[0]) / 2, (J.crown[1] + J.neck[1]) / 2], 'neck');
    f.headDeg = deg(hd);
    const C = matOf('chest');
    f.chestDeg = deg(C);
    f.chestC = loc(C, [(J.ribs[0] + J.stern[0]) / 2, (J.ribs[1] + J.stern[1]) / 2], 'ribs');
    f.waistC = loc(matOf('waistB'), [(J.navel[0] + J.ribs[0]) / 2, (J.navel[1] + J.ribs[1]) / 2], 'navel');
    const chin = loc(hd, [J.neck[0], info.spec.neck?.chin ?? J.neck[1]], 'neck');
    const tops = ['N', 'F'].map((k) => loc(matOf(`cla${k}`), [J[`sh${k}`][0], info.spec.shoulder.y], 'stern'));
    f.gap = Math.min(tops[0][1], tops[1][1]) - chin[1];
    // (each shoulder's height over the chest, in the chest's own frame)
    const det = C[0] * C[3] - C[1] * C[2];
    f.shY = ['N', 'F'].map((k) => {
      const U = matOf(`arm${k}u`);
      const x = U[4] - C[4];
      const y = U[5] - C[5];
      return (-C[1] * x + C[0] * y) / det;
    });
    for (const k of ['N', 'F']) {
      f[`sh${k}`] = [matOf(`arm${k}u`)[4], matOf(`arm${k}u`)[5]];
      f[`el${k}`] = [matOf(`arm${k}f`)[4], matOf(`arm${k}f`)[5]];
      f[`wr${k}`] = [matOf(`hand${k}`)[4], matOf(`hand${k}`)[5]];
      const ft = info.legs && !info.horse ? matOf(`foot${k}`) : null;
      if (!ft) continue;
      f[`hip${k}`] = [matOf(`thigh${k}`)[4], matOf(`thigh${k}`)[5]];
      f[`knee${k}`] = [matOf(`shin${k}`)[4], matOf(`shin${k}`)[5]];
      f[`ank${k}`] = [ft[4], ft[5]];
      f[`heel${k}`] = ap(ft, info.pivots[k].heel);
      f[`ball${k}`] = ap(ft, info.pivots[k].ball);
    }
    f.matOf = matOf;
    frames.push(f);
  }
  return { frames, info, def, m };
}
const idle = (m) => {
  m.state = 'idle';
};
// (walking at a share of its own pace: the game's drawing counts the distance walked, so only its place moves)
const moving = (k, from = 0, to = Infinity) => (m, t, dt) => {
  m.state = t > from && t < to ? 'walk' : 'idle';
  if (m.state === 'walk') m.x += m.def.speed * k * dt;
};
const maxOf = (list, f) => Math.max(...list.map(f));
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
// The ground under a point of the rig (y down, from the ground under its root).
const groundAt = (f, m, x) => (m.r2ground ? m.r2ground(f.x + x) - m.r2ground(f.x) : 0);

test('posture: the head over the hips, the chest and head level, no shrug, the neck kept, in idle, walk and run', { timeout: 120000 }, () => {
  const bad = [];
  for (const kind of BLANK_KINDS) {
    const H = BLANK_DEFS[kind].bodyH;
    const bind = play(kind, (m) => {
      m.pose = 'bind';
    }, { secs: 0.5 }).frames.at(-1);
    const rest = play(kind, idle, { secs: 2 }).frames;
    const runs = { idle: rest.filter((f) => f.t > 1), walk: play(kind, moving(0.6), { secs: 3.2 }).frames.filter((f) => f.t > 1.2), run: play(kind, moving(1.8), { secs: 3.2 }).frames.filter((f) => f.t > 1.2) };
    const lim = { idle: 0.02, walk: 0.025, run: 0.05 };
    for (const [name, fr] of Object.entries(runs)) {
      const head = maxOf(fr, (f) => Math.abs(f.headC[0] - f.pel[0])) / H;
      if (head > lim[name]) bad.push(`${kind} ${name}: head ${(head * 100).toFixed(2)}% of its height off the hips (limit ${lim[name] * 100}%)`);
      const chest = maxOf(fr, (f) => Math.abs(f.chestDeg));
      if (chest > 4) bad.push(`${kind} ${name}: chest tipped ${chest.toFixed(2)} degrees in the picture (limit 4)`);
      const down = maxOf(fr, (f) => f.headDeg);
      if (down > 4) bad.push(`${kind} ${name}: head pitched down ${down.toFixed(2)} degrees (limit 4)`);
      const gap = Math.min(...fr.map((f) => f.gap)) / rest[0].gap;
      if (gap < 0.7) bad.push(`${kind} ${name}: chin-to-shoulder gap down to ${(gap * 100).toFixed(0)}% of standing`);
      // (shoulders over the T-pose's: at rest each, on the move the pair; each arm's own rise and fall is its swing)
      const rise = (f, i) => (bind.shY[i] - f.shY[i]) / H;
      const shrug = name === 'idle' ? maxOf(fr, (f) => Math.max(rise(f, 0), rise(f, 1))) : maxOf(fr, (f) => (rise(f, 0) + rise(f, 1)) / 2);
      if (shrug > 0.006) bad.push(`${kind} ${name}: shoulders shrugged ${(shrug * 100).toFixed(2)}% of its height (limit 0.6%)`);
    }
    // (standing, the hips over the point between the feet)
    if (runs.idle[0].ankN) {
      const mid = maxOf(runs.idle, (f) => Math.abs(f.pel[0] - (f.ankN[0] + f.ankF[0]) / 2)) / H;
      if (mid > 0.02) bad.push(`${kind} idle: hips ${(mid * 100).toFixed(2)}% of its height off the point between its feet`);
    }
  }
  assert.deepEqual(bad, []);
});

// Each planted contact (heel or ball on the ground) and how far it drifts through the world while it stays down.
function slides(frames, m) {
  let worst = 0;
  let where = '';
  for (const k of ['N', 'F']) {
    for (const p of ['heel', 'ball']) {
      let run = null;
      const end = () => {
        if (run && run.n > 2 && run.hi - run.lo > worst) {
          worst = run.hi - run.lo;
          where = `${k} ${p} at ${run.t.toFixed(2)} s`;
        }
        run = null;
      };
      for (const f of frames) {
        const P = f[`${p}${k}`];
        if (!P) continue;
        const on = P[1] - groundAt(f, m, P[0]) >= -0.15;
        const wx = f.x + P[0];
        if (!on) {
          end();
          continue;
        }
        run ??= { lo: wx, hi: wx, n: 0, t: f.t };
        run.lo = Math.min(run.lo, wx);
        run.hi = Math.max(run.hi, wx);
        run.n++;
      }
      end();
    }
  }
  return { worst, where };
}
const under = (frames, m) => maxOf(frames, (f) => Math.max(...['N', 'F'].flatMap((k) => ['heel', 'ball'].map((p) => f[`${p}${k}`][1] - groundAt(f, m, f[`${p}${k}`][0])))));

test('feet: a planted foot drifts at most 1 px and never dips into the ground, walking or running, at any frame rate', { timeout: 180000 }, () => {
  const bad = [];
  for (const kind of LEGGED) {
    for (const [name, k] of [['walk', 0.6], ['run', 1.8]]) {
      for (const fps of [30, 60, 144]) {
        const r = play(kind, moving(k), { fps, secs: 3 });
        const fr = r.frames.filter((f) => f.t > 1.2);
        const s = slides(fr, r.m);
        if (s.worst > 1) bad.push(`${kind} ${name} at ${fps}: a planted foot slid ${s.worst.toFixed(2)} px (${s.where})`);
        const d = under(fr, r.m);
        if (d > 0.05) bad.push(`${kind} ${name} at ${fps}: a sole ${d.toFixed(2)} px into the ground`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('feet on slopes and steps: soles on the ground, the hips down to the lower foot, nothing slides', { timeout: 120000 }, () => {
  const bad = [];
  const grounds = {
    // (flat: starting and stopping, the feet never skate as the stride grows and shrinks)
    'flat, starting and stopping': () => 0,
    'uphill 12 degrees': (x) => -Math.tan((12 * Math.PI) / 180) * x,
    'downhill 12 degrees': (x) => Math.tan((12 * Math.PI) / 180) * x,
    'a step up': (x) => (x > 30 ? -6 : 0),
    'rolling ground': (x) => Math.sin(x / 23) * 4,
  };
  for (const kind of ['kid', 'grownup', 'brute', 'queen']) {
    const info = BLANK_ARTS[`blank_${kind}`].r2;
    for (const [name, g] of Object.entries(grounds)) {
      const r = play(kind, moving(0.6, 0.4, 2.6), { secs: 4, setup: (m) => (m.r2ground = g) });
      const fr = r.frames.filter((f) => f.t > 0.3);
      const s = slides(fr, r.m);
      if (s.worst > 1) bad.push(`${kind} ${name}: a planted foot slid ${s.worst.toFixed(2)} px (${s.where})`);
      const d = under(fr, r.m);
      if (d > 0.05) bad.push(`${kind} ${name}: a sole ${d.toFixed(2)} px into the ground`);
      // (standing on it: both feet down, each sole touching its own ground at heel, middle or ball, neither leg
      // stretched past its standing reach: the hips came down to the lower foot)
      const end = fr.at(-1);
      for (const k of ['N', 'F']) {
        const mid = [(end[`heel${k}`][0] + end[`ball${k}`][0]) / 2, (end[`heel${k}`][1] + end[`ball${k}`][1]) / 2];
        const gap = Math.min(...[end[`heel${k}`], mid, end[`ball${k}`]].map((P) => groundAt(end, r.m, P[0]) - P[1]));
        if (gap > info.leg * 0.03) bad.push(`${kind} ${name}: standing, the ${k} foot is ${gap.toFixed(2)} px off its ground`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('on flat ground a ground line changes nothing: the feet stand exactly as with none', () => {
  for (const kind of ['kid', 'brute', 'serpent', 'spirit', 'centaur']) {
    const a = play(kind, moving(0.6, 0.5, 1.5), { secs: 2.2 }).frames;
    const b = play(kind, moving(0.6, 0.5, 1.5), { secs: 2.2, setup: (m) => (m.r2ground = () => 40) }).frames;
    let worst = 0;
    for (let i = 0; i < a.length; i++) for (const key of ['pel', 'headC', 'ankN', 'ankF', 'wrN']) if (a[i][key]) worst = Math.max(worst, Math.hypot(a[i][key][0] - b[i][key][0], a[i][key][1] - b[i][key][1]));
    assert.ok(worst < 1e-6, `${kind}: a flat ground line moved it ${worst} px`);
  }
});

test('knees never flip; an elbow placed by target keeps its side as the target circles the shoulder', { timeout: 60000 }, () => {
  for (const kind of LEGGED) {
    const fr = [...play(kind, moving(0.6, 0.5, 1.6), { secs: 2 }).frames, ...play(kind, moving(1.8, 0.2, 1.4), { secs: 1.8 }).frames];
    for (const k of ['N', 'F']) {
      const sides = new Set(fr.map((f) => Math.sign(cross(f[`hip${k}`], f[`knee${k}`], f[`ank${k}`]))).filter(Boolean));
      assert.equal(sides.size, 1, `${kind}: the ${k} knee flipped`);
    }
  }
  for (const kind of ['kid', 'grownup', 'queen']) {
    const f0 = play(kind, idle, { secs: 0.2 }).frames.at(-1);
    const sh = f0.shN;
    const reach = Math.hypot(f0.elN[0] - sh[0], f0.elN[1] - sh[1]) + Math.hypot(f0.wrN[0] - f0.elN[0], f0.wrN[1] - f0.elN[1]);
    const r = play(kind, (m, t) => {
      // (the near hand's target swept right round the shoulder, well inside its reach, so the elbow bends)
      const a = t * 2.2;
      m.r2ik = { N: { at: [sh[0] + Math.cos(a) * reach * 0.6, sh[1] + Math.sin(a) * reach * 0.6], space: 'rig' } };
    }, { secs: 3.4 });
    const bends = r.frames.filter((f) => f.t > 0.6).map((f) => {
      const u = Math.atan2(f.elN[1] - f.shN[1], f.elN[0] - f.shN[0]);
      const v = Math.atan2(f.wrN[1] - f.elN[1], f.wrN[0] - f.elN[0]);
      return (Math.atan2(Math.sin(v - u), Math.cos(v - u)) * 180) / Math.PI;
    });
    assert.ok(bends.every((b) => Math.sign(b) === Math.sign(bends[0]) && Math.abs(b) > 5), `${kind}: the near elbow flipped or straightened as its hand went round (${Math.min(...bends).toFixed(1)}..${Math.max(...bends).toFixed(1)} degrees)`);
  }
});

test('settling: standing still after a run, the body is back on its pose and its loose parts at rest within 1.5 s', { timeout: 60000 }, () => {
  // (each channel's lag behind its pose, against a body that stood still all along: the same within a hair; the
  // tail and ears' swing the same within a degree)
  const lagOf = (f) => {
    const out = {};
    for (const [k, v] of Object.entries(f.goals)) if (f.S[k] != null) out[k] = Math.abs(f.S[k] - v);
    return out;
  };
  for (const kind of BLANK_KINDS) {
    const H = BLANK_DEFS[kind].bodyH;
    const ran = play(kind, moving(1.8, 0.3, 1.8), { secs: 3.3 }).frames.at(-1);
    const stood = play(kind, idle, { secs: 3.3 }).frames.at(-1);
    const a = lagOf(ran);
    const b = lagOf(stood);
    for (const [k, v] of Object.entries(a)) {
      const px = ['x', 'lift', 'hop', 'fxN', 'fyN', 'fxF', 'fyF', 'reachN', 'reachF'].includes(k);
      const tol = px ? H * 0.004 : 0.5;
      assert.ok(v <= (b[k] ?? 0) + tol, `${kind}: its ${k} still ${v.toFixed(3)} behind its pose 1.5 s after stopping (standing all along: ${(b[k] ?? 0).toFixed(3)})`);
    }
    for (const [n, v] of Object.entries(ran.ph)) {
      const d = (Math.abs(v - (stood.ph[n] ?? 0)) * 180) / Math.PI;
      assert.ok(d < 1, `${kind}: its ${n} still ${d.toFixed(2)} degrees off 1.5 s after stopping`);
    }
  }
});

test('jumps: the centre of mass flies a parabola between take-off and landing; the feet leave and meet the ground', { timeout: 60000 }, () => {
  for (const kind of ['kid', 'grownup', 'brute', 'player']) {
    const fps = 120;
    const r = play(kind, (m, t) => {
      if (t > 0.6 && !m.act) m.act = { name: 'jump', at: t + 100 };
    }, { fps, secs: 2 });
    const jump = r.frames.filter((f) => f.jump && !f.jump.landed && f.move);
    assert.ok(jump.length > 20, `${kind}: no jump`);
    const J = jump[0].jump;
    // (the flight's middle half: the centre of mass falls with one steady pull, and moves sideways steadily)
    const mid = jump.filter((f) => {
      const ft = f.move.t - J.fl.t0 - J.tp;
      return ft > J.Tf * 0.3 && ft < J.Tf * 0.7;
    });
    const ys = mid.map((f) => comOf(f)[1]);
    const xs = mid.map((f) => comOf(f)[0]);
    const acc = ys.slice(2).map((y, i) => (y - 2 * ys[i + 1] + ys[i]) * fps * fps);
    const g = (2 * J.v0) / J.Tf;
    for (const a of acc) assert.ok(Math.abs(a - g) < g * 0.06, `${kind}: the centre of mass's fall pulls ${a.toFixed(0)} px/s/s, not a steady ${g.toFixed(0)}`);
    const vx = xs.slice(1).map((x, i) => (x - xs[i]) * fps);
    assert.ok(Math.max(...vx) - Math.min(...vx) < 3, `${kind}: its sideways speed wavered in the air`);
    // (the hips higher than standing in the air, the feet off the ground; back down after; the landing sinks)
    const top = Math.min(...jump.map((f) => f.pel[1]));
    assert.ok(r.frames[0].pel[1] - top > J.fl.h * r.info.H * 0.8, `${kind}: the jump didn't rise`);
    const air = jump.filter((f) => f.move.t - J.fl.t0 > J.tp + 0.05 && f.move.t < J.fl.t1 - 0.05);
    assert.ok(air.every((f) => Math.max(f.heelN[1], f.ballN[1], f.heelF[1], f.ballF[1]) < -0.5), `${kind}: a foot stayed on the ground in the air`);
    const after = r.frames.filter((f) => f.t > jump.at(-1).t);
    assert.ok(Math.min(...after.map((f) => f.S.lift)) < -r.info.H * 0.02, `${kind}: the landing didn't sink into the knees`);
    const last = r.frames.at(-1);
    assert.ok(Math.abs(last.pel[1] - r.frames[0].pel[1]) < r.info.H * 0.01, `${kind}: it didn't come back up to standing`);
    // (no pop at take-off or landing: the hips' speed changes by no more than the jump's own push and catch)
    for (let i = 2; i < r.frames.length; i++) {
      const [a, b, c] = [r.frames[i - 2].pel, r.frames[i - 1].pel, r.frames[i].pel];
      const jerk = Math.abs(c[1] - 2 * b[1] + a[1]);
      assert.ok(jerk < J.v0 / fps + 0.5, `${kind}: the hips jumped ${jerk.toFixed(2)} px off their path at ${r.frames[i].t.toFixed(3)} s`);
    }
  }
});

test('balance: a long reach forward keeps the centre of mass over the feet', () => {
  for (const kind of ['kid', 'grownup', 'brute']) {
    const H = BLANK_DEFS[kind].bodyH;
    const r = play(kind, (m) => {
      m.r2ik = { N: { at: [H * 0.75, -H * 0.55], space: 'rig' }, F: { at: [H * 0.7, -H * 0.5], space: 'rig' } };
    }, { secs: 2.5 });
    const f = r.frames.at(-1);
    const c = comOf(f)[0];
    const lo = Math.min(f.heelN[0], f.heelF[0]);
    const hi = Math.max(f.ballN[0], f.ballF[0]);
    assert.ok(c >= lo && c <= hi, `${kind}: reaching, its centre of mass (${c.toFixed(2)}) left its feet (${lo.toFixed(2)}..${hi.toFixed(2)})`);
  }
});

test('legless and four-legged bodies on a slope: the tail lies along it, the hooves stand on it, the wisp clears it', { timeout: 60000 }, () => {
  const slope = (x) => -Math.tan((14 * Math.PI) / 180) * x;
  // (the serpent: each joint of its tail within its wave's height of the ground under it)
  {
    const r = play('serpent', idle, { secs: 1.5, setup: (m) => (m.r2ground = slope) });
    const f = r.frames.at(-1);
    const { J, SC } = r.info;
    const M = (p) => f.matOf(p);
    const pts = [[M('tailB'), 'serp1'], [M('tailC'), 'serp2'], [M('tailC'), 'tailTip']].map(([Mx, j]) => {
      const piv = j === 'serp1' ? 'serp1' : 'serp2';
      return ap(Mx, [(J[j][0] - J[piv][0]) * SC, (J[j][1] - J[piv][1]) * SC]);
    });
    const rest = play('serpent', idle, { secs: 1.5 }).frames.at(-1);
    const flat = [[rest.matOf('tailB'), 'serp1'], [rest.matOf('tailC'), 'serp2'], [rest.matOf('tailC'), 'tailTip']].map(([Mx, j]) => {
      const piv = j === 'serp1' ? 'serp1' : 'serp2';
      return ap(Mx, [(J[j][0] - J[piv][0]) * SC, (J[j][1] - J[piv][1]) * SC]);
    });
    for (let i = 0; i < pts.length; i++) {
      // (as high over the slope as it was over flat ground)
      const over = groundAt(f, r.m, pts[i][0]) - pts[i][1];
      const over0 = -flat[i][1];
      assert.ok(Math.abs(over - over0) < r.info.H * 0.04, `serpent: tail joint ${i + 1} sits ${over.toFixed(2)} px over the slope, ${over0.toFixed(2)} over flat ground`);
    }
  }
  // (the serpent's tail reaching for a point within its reach, raised off the ground behind it: its tip gets there)
  {
    const H = BLANK_DEFS.serpent.bodyH;
    const { J, SC } = BLANK_ARTS.blank_serpent.r2;
    const rest = play('serpent', idle, { secs: 0.5 }).frames.at(-1);
    const root = ap(rest.matOf('tailA'), [0, 0]);
    const tip0 = ap(rest.matOf('tailC'), [(J.tailTip[0] - J.serp2[0]) * SC, (J.tailTip[1] - J.serp2[1]) * SC]);
    // (its rest tip turned 30 degrees up about the tail's root, a little nearer)
    const v = [(tip0[0] - root[0]) * 0.9, (tip0[1] - root[1]) * 0.9];
    const c = Math.cos(0.52);
    const sn = Math.sin(0.52);
    const want = [root[0] + v[0] * c - v[1] * sn, root[1] + v[0] * sn + v[1] * c];
    const r = play('serpent', (m) => {
      m.r2tailAt = want;
    }, { secs: 2 });
    const f = r.frames.at(-1);
    const tip = ap(f.matOf('tailC'), [(J.tailTip[0] - J.serp2[0]) * SC, (J.tailTip[1] - J.serp2[1]) * SC]);
    assert.ok(Math.hypot(tip[0] - want[0], tip[1] - want[1]) < H * 0.04, `serpent: its tail tip ended at ${tip.map((q) => q.toFixed(1))} reaching for ${want.map((q) => q.toFixed(1))}`);
  }
  // (the centaur: each hoof within a hair of the ground under it, standing on the slope)
  for (const kind of ['centaur', 'deertaur']) {
    const r = play(kind, idle, { secs: 1.5, setup: (m) => (m.r2ground = slope) });
    const f = r.frames.at(-1);
    const legs = f.a.blHorse.legs;
    for (const [k, L] of Object.entries(legs)) {
      const gap = groundAt(f, r.m, L.P[0]) - L.P[1];
      const gap0 = -play(kind, idle, { secs: 1.5 }).frames.at(-1).a.blHorse.legs[k].P[1];
      assert.ok(Math.abs(gap - gap0) < r.info.H * 0.03, `${kind}: its ${k} hoof stands ${gap.toFixed(2)} px over the slope (${gap0.toFixed(2)} on flat)`);
    }
  }
  // (the spirit gliding down a slope with the ground rising behind it: its wisp's tip never under the ground)
  {
    const r = play('spirit', moving(0.6, 0.2), { secs: 2.5, setup: (m) => (m.r2ground = (x) => Math.tan((20 * Math.PI) / 180) * x) });
    const { J, SC } = r.info;
    for (const f of r.frames.filter((q) => q.t > 0.5)) {
      const tip = ap(f.matOf('lower'), [(J.wispTip[0] - J.lower[0]) * SC, (J.wispTip[1] - J.lower[1]) * SC]);
      assert.ok(tip[1] < groundAt(f, r.m, tip[0]) + 0.6, `spirit: its wisp dipped ${(tip[1] - groundAt(f, r.m, tip[0])).toFixed(2)} px into the slope`);
    }
  }
});
