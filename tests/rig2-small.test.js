// Rig 2 for the small animal and bird bases (docs/rigging.md sections 3, 9b, 11 and 14; 2026-11-30): the bunny,
// rodent and bird families (render/mobs/blankbunny.js, blankrodent.js, blankbird.js) stand on real bones. For
// each of the nine kinds:
//   - its families still export the same kinds, arts and stand-in monsters (the registry and the studio's new
//     monster maker read them);
//   - a skeleton of parented parts, one root, every bone reachable from it, with its loose parts on the physics;
//   - the rest pose (`m.pose = 'bind'`) is clean: the back level, the head level, every foot on the ground, the
//     ears up (a lop's hanging), the wings folded, the legs' bones at their rest lengths;
//   - every loose part is rooted inside the body (an ear inside the head, a tail inside the rump);
//   - legs reach their feet by IK and never stretch: each leg bone keeps its length, every frame, walking and
//     running; the knee never flips to the wrong side;
//   - the gaits keep their timing at any frame rate, and the physics too: loose parts at 30 and at 144 frames a
//     second stay within half a pixel of each other at each part's middle, everything loose settles after a
//     run and a swing, and nothing jumps between frames past what the gait itself does at the test's pace.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { ARTS, drawMonster } = await import('../src/render/monsters.js');
const { setHd, gfx } = await import('../src/render/pixel.js');
const bunny = await import('../src/render/mobs/blankbunny.js');
const rodent = await import('../src/render/mobs/blankrodent.js');
const bird = await import('../src/render/mobs/blankbird.js');
setHd(true, 1);
gfx.noBudget = true;

const FAMILIES = [
  ['BUNNY', bunny, ['bunny', 'lop', 'hare']],
  ['RODENT', rodent, ['squirrel', 'hamster', 'mouse']],
  ['BIRD', bird, ['songbird', 'duck', 'owl']],
];
const DEFS = {};
for (const [up, mod] of FAMILIES) {
  Object.assign(ARTS, mod[`${up}_ARTS`]);
  for (const a of Object.values(mod[`${up}_ARTS`])) a.noHop = true;
  Object.assign(DEFS, mod[`${up}_DEFS`]);
}
const KINDS = Object.keys(DEFS);
globalThis.__tenguRig = { get: (m) => m.__probe ?? null };
const ctx = document.createElement('canvas').getContext('2d');
const fresh = (def) => ({ def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 1, aggroUntil: 0, attackAt: -9, gloatAt: -9, windup: 0, odo: 0, spawn: { x: 0, y: 0 }, pose: null, habit: null });
const wrap = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const D = 180 / Math.PI;

// One run of a kind: `script(m, t, dt)` sets what it does; `each(seen, t)` sees every frame (the engine's own
// view of the rig: its spec, its matrices, the frame's info and the base's skeleton `a.bk`).
function play(kind, { fps = 60, end = 2, script = () => {}, each = () => {}, uid = 1 } = {}) {
  const m = fresh(DEFS[kind]);
  m.uid = uid;
  m.kind = kind;
  let seen = null;
  m.__probe = { seen: (info) => (seen = info) };
  let t = 0;
  const dt = 1 / fps;
  while (t < end - 1e-9) {
    t += dt;
    script(m, t, dt);
    ctx.setTransform(1, 0, 0, 1, 32, 60);
    drawMonster(ctx, m, 0, 0, t + 100, t + 100);
    if (seen) each(seen, t, m);
  }
  return m;
}
const bones = (seen) => seen.spec.parts.filter((p) => !/[<>]$/.test(p.name) && !p.s);
const joint = (seen, name) => {
  const M = seen.matOf(name);
  return [M[4], M[5]];
};
// (the test page's script: still, walking, running, a swing, still again)
const SCRIPT = (m, t, dt) => {
  m.state = 'idle';
  m.windup = 0;
  if (t > 0.8 && t < 2.4) {
    m.state = 'walk';
    m.x += m.def.speed * 0.6 * dt;
    m.odo += m.def.speed * 0.6 * dt;
  } else if (t >= 2.4 && t < 3.6) {
    m.state = 'walk';
    m.x += m.def.speed * 1.8 * dt;
    m.odo += m.def.speed * 1.8 * dt;
  } else if (t >= 3.6 && t < 4.0) m.windup = 4.0 - t;
  else if (t >= 4.0 && m.attackAt < 0) m.attackAt = t + 100;
};

test('the three families keep their kinds, arts and stand-in monsters', () => {
  for (const [up, mod, kinds] of FAMILIES) {
    assert.deepEqual(mod[`${up}_KINDS`], kinds);
    for (const kind of kinds) {
      const art = mod[`${up}_ARTS`][`blank_${kind}`];
      assert.ok(art?.rig?.draw && art.draw, `${kind}: art with a rig and a still`);
      const def = mod[`${up}_DEFS`][kind];
      assert.equal(def.id, `blank_${kind}`);
      assert.equal(def.art, `blank_${kind}`);
      assert.ok(def.speed > 0 && def.w > 0 && def.h > 0 && def.bodyH > 0, `${kind}: its size and speed`);
    }
  }
});

test('each base is a skeleton of parented bones from one root, its loose parts on the physics', () => {
  for (const kind of KINDS) {
    play(kind, {
      end: 0.2,
      each: (seen, t) => {
        if (t < 0.19) return;
        const list = bones(seen);
        const by = Object.fromEntries(list.map((p) => [p.name, p]));
        const roots = list.filter((p) => !p.parent);
        assert.equal(roots.length, 1, `${kind}: one root`);
        for (const p of list) {
          let q = p;
          for (let i = 0; i < 40 && q.parent; i++) q = by[q.parent];
          assert.equal(q, roots[0], `${kind}: ${p.name} hangs from the root`);
        }
        assert.ok(list.length >= 30, `${kind}: a full skeleton (${list.length} bones)`);
        const loose = list.filter((p) => p.soft).length + Object.keys(seen.a.mo.rig.r2ph ?? {}).length;
        assert.ok(loose >= 1, `${kind}: loose parts on the physics`);
      },
    });
  }
});

test('the rest pose is clean: back and head level, feet on the ground, ears up, wings folded, legs at rest', () => {
  for (const kind of KINDS) {
    play(kind, {
      end: 1.2,
      script: (m) => (m.pose = 'bind'),
      each: (seen, t) => {
        if (t < 1.19) return;
        const sk = seen.a.bk;
        const A = (n) => sk.F.A(n);
        // (the spine level: every spine bone at the root's angle, within a hair)
        for (const n of ['hips', 'withers', 'chest', 'loin', 'shoulders']) if (seen.spec.byName[n]) assert.ok(Math.abs(wrap(A(n) - A('body'))) * D < 0.5, `${kind}: ${n} level with the body`);
        assert.ok(Math.abs(wrap(A('body'))) * D < 1, `${kind}: the body level (${(A('body') * D).toFixed(2)})`);
        assert.ok(Math.abs(wrap(A('head') - (sk.ha ?? A('head')))) < 1e-9 && Math.abs(wrap(A('head'))) * D < 1, `${kind}: the head level (${(A('head') * D).toFixed(2)})`);
        // (every foot on the ground: the far legs, set a little higher for the three-quarter view, may keep a
        // far forepaw up to half a pixel off it, as the bases always stood)
        const ys = Object.values(sk.legs).map((L) => L.P[1]);
        assert.ok(Math.max(...ys) - Math.min(...ys) < 0.6, `${kind}: every foot on the ground (${ys.map((y) => y.toFixed(2))})`);
        // (ears up: upright ears point up, a lop's hang down)
        if (seen.spec.byName.earN1) {
          const up = -Math.sin(A('earN1'));
          if (kind === 'lop') assert.ok(up < -0.8, `${kind}: its ears hang`);
          else assert.ok(up > 0.85, `${kind}: its ears up (${up.toFixed(2)})`);
        }
        // (wings folded along the body)
        if (sk.wings) for (const w of Object.values(sk.wings)) assert.equal(w.open, 0, `${kind}: wings folded`);
      },
    });
  }
});

test('every loose part is rooted inside the body or the head', () => {
  const inside = (pts, [x, y]) => {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  for (const kind of KINDS) {
    play(kind, {
      end: 1.2,
      script: (m) => (m.pose = 'bind'),
      each: (seen, t) => {
        if (t < 1.19) return;
        const sk = seen.a.bk;
        const body = sk.pts ?? Array.from({ length: 48 }, (_, i) => sk.at([Math.cos((i / 48) * Math.PI * 2) * 6, Math.sin((i / 48) * Math.PI * 2) * 5]));
        // (each ear's base inside the head: its distance from the head's middle less than the head's size)
        for (const K of ['N', 'F']) {
          if (!seen.spec.byName[`ear${K}0`]) continue;
          const [x, y] = joint(seen, `ear${K}0`);
          const d = Math.hypot(x - sk.hp[0], y - sk.hp[1]);
          assert.ok(d < (DEFS[kind].h ?? 20) * 0.45, `${kind}: ear ${K} rooted in the head (${d.toFixed(2)})`);
        }
        // (the tail's root inside the body's outline)
        const root = seen.spec.byName.tail0 ? 'tail0' : 'tail';
        if (sk.pts) assert.ok(inside(body, joint(seen, root)), `${kind}: tail rooted inside the body`);
      },
    });
  }
});

test('legs reach their feet by IK: every leg bone keeps its length and the knees never flip', () => {
  for (const kind of KINDS) {
    const rest = {};
    play(kind, {
      end: 3.6,
      script: SCRIPT,
      each: (seen, t) => {
        for (const [k, L] of Object.entries(seen.a.bk.legs)) {
          const lens = [Math.hypot(L.J1[0] - L.T[0], L.J1[1] - L.T[1]), Math.hypot(L.J2[0] - L.J1[0], L.J2[1] - L.J1[1]), Math.hypot(L.P[0] - L.J2[0], L.P[1] - L.J2[1])];
          rest[k] ??= lens;
          lens.forEach((l, i) => assert.ok(Math.abs(l - rest[k][i]) < 1e-6, `${kind} ${k}: bone ${i} kept its length at ${t.toFixed(2)}`));
          // (a hind knee (and a bird's) always on the front side of the line from the hip to the hock, a
          // foreleg's elbow always behind it from the shoulder to the wrist)
          const cross = (L.J1[0] - L.T[0]) * (L.J2[1] - L.T[1]) - (L.J1[1] - L.T[1]) * (L.J2[0] - L.T[0]);
          const hind = L.hind || k.startsWith('leg');
          assert.ok(hind ? cross >= -1e-6 : cross <= 1e-6, `${kind} ${k}: knee or elbow on its own side at ${t.toFixed(2)}`);
        }
      },
    });
  }
});

test('the gaits keep their timing at any frame rate', () => {
  for (const kind of KINDS) {
    const phase = {};
    for (const fps of [30, 144]) {
      play(kind, {
        fps,
        end: 2.4,
        script: (m, t, dt) => {
          if (t > 0.5) {
            m.state = 'walk';
            m.x += m.def.speed * 0.8 * dt;
            m.odo += m.def.speed * 0.8 * dt;
          }
        },
        each: (seen, t) => {
          if (t > 2.4 - 1 / fps - 1e-6) {
            const st = seen.a.mo.rig;
            phase[fps] = st.bnU ?? st.rdU ?? st.bdU;
          }
        },
      });
    }
    // (both walks start on a frame of their own clock, up to a frame apart; the phase may differ by that much)
    const d = Math.abs(wrap((phase[30] - phase[144]) * Math.PI * 2)) / (Math.PI * 2);
    assert.ok(d < 0.035, `${kind}: stride phase at 30 vs 144 frames a second ${d.toFixed(4)}`);
  }
});

test('the physics: the same at 30 and 144 frames a second, settled after stopping, nothing jumping', () => {
  // (each loose part's swing at its middle, px: how far it may differ between frame rates)
  const lever = {};
  const runAt = (kind, fps) => {
    const frames = [];
    play(kind, {
      fps,
      end: 6,
      script: SCRIPT,
      each: (seen, t) => {
        const f = { t, soft: {}, joints: {} };
        for (const p of bones(seen)) {
          const M = seen.matOf(p);
          f.joints[p.name] = [M[4], M[5]];
          if (p.soft) {
            const Mp = seen.matOf(p.parent);
            f.soft[p.name] = Math.atan2(M[1], M[0]) - Math.atan2(Mp[1], Mp[0]);
            lever[`${kind}:${p.name}`] = Math.hypot(...p.soft.dir);
          }
        }
        for (const [n, v] of Object.entries(seen.a.mo.rig.r2ph ?? {})) {
          f.soft[`ph:${n}`] = v;
          const i = Number(n.replace('tail', ''));
          lever[`${kind}:ph:${n}`] = Math.hypot(...seen.a.bk.tail.pts[i].map((v2, j) => v2 - seen.a.bk.tail.pts[i - 1][j]));
        }
        frames.push(f);
      },
    });
    return frames;
  };
  for (const kind of KINDS) {
    const a = runAt(kind, 30);
    const b = runAt(kind, 144);
    const mid = runAt(kind, 60);
    let worst = 0;
    let worstPart = '';
    for (const fa of a) {
      const fb = b.reduce((best, x) => (Math.abs(x.t - fa.t) < Math.abs(best.t - fa.t) ? x : best));
      for (const [n, v] of Object.entries(fa.soft)) {
        if (fb.soft[n] == null) continue;
        const px = Math.abs(wrap(v - fb.soft[n])) * (lever[`${kind}:${n}`] ?? 1);
        if (px > worst) [worst, worstPart] = [px, n];
      }
    }
    assert.ok(worst < 0.5, `${kind}: loose parts within half a pixel at 30 vs 144 (${worst.toFixed(3)} px, ${worstPart})`);
    let move = 0;
    const tail = mid.filter((f) => f.t > 5.6);
    for (let i = 1; i < tail.length; i++) for (const [n, v] of Object.entries(tail[i].soft)) move = Math.max(move, Math.abs(wrap(v - (tail[i - 1].soft[n] ?? v))) * D);
    assert.ok(move < 0.05, `${kind}: settled (${move.toFixed(3)} degrees a frame)`);
    // (frame-to-frame jumps outside the swing: the legs' own landings and kicks and the wings' beats at this
    // test's pace (twice a game's), never a snap; the old bases reached 9.7 to 11.3 px here)
    let pop = 0;
    let popPart = '';
    for (let i = 2; i < mid.length; i++) {
      if (mid[i].t > 3.55 && mid[i].t < 4.6) continue;
      for (const [n, p] of Object.entries(mid[i].joints)) {
        const p1 = mid[i - 1].joints[n];
        const p2 = mid[i - 2].joints[n];
        const e = Math.hypot(p[0] - 2 * p1[0] + p2[0], p[1] - 2 * p1[1] + p2[1]);
        if (e > pop) [pop, popPart] = [e, n];
      }
    }
    const limit = /^(songbird|duck|owl)$/.test(kind) ? 11 : /^(bunny|lop|hare)$/.test(kind) ? 9 : 3.5;
    assert.ok(pop < limit, `${kind}: worst frame jump ${pop.toFixed(2)} px (${popPart})`);
  }
});

test('a rig drawn once with no history (a still) and a teleport never throw or fling', () => {
  for (const kind of KINDS) {
    const rig = ARTS[`blank_${kind}`].rig;
    assert.doesNotThrow(() => rig.draw(ctx, fresh(DEFS[kind]), { t: 0, now: 0, dt: 0, mood: 'calm', moving: false, mo: {}, hurtAgo: 9, flip: false, flash: 0, alpha: 1 }));
    let worst = 0;
    play(kind, {
      end: 1.4,
      script: (m, t) => {
        if (Math.abs(t - 0.7) < 1e-3) m.x += 500;
      },
      each: (seen) => {
        for (const p of bones(seen).filter((q) => q.soft)) {
          const M = seen.matOf(p);
          const Mp = seen.matOf(p.parent);
          const sw = Math.abs(wrap(Math.atan2(M[1], M[0]) - Math.atan2(Mp[1], Mp[0]) - seen.a.bk.L[p.name].rot)) * D;
          worst = Math.max(worst, sw);
        }
      },
    });
    assert.ok(worst < 3, `${kind}: a teleport leaves its loose parts still (${worst.toFixed(2)} degrees)`);
  }
});
