// The art standard's rig and motion checks (CLAUDE.md, "The art standard"): every frame of every
// move, solved exactly as the figure is drawn (render/hero.js poseJoints). Moves that broke a rule
// when the check was written are listed as KNOWN, to be fixed; any other move breaking it fails,
// and a listed move that's been fixed must come off its list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVES, moveAt } from '../src/render/moves.js';
import { poseJoints, plantedFeet, HERO_SPRITE_X, hairRamp, strikePose, GUARD_BITE } from '../src/render/hero.js';
import { hairParts, hairStyleOf, HAIR_STYLES } from '../src/render/hair.js';
import { WR_KIT } from '../src/world/melee.js';

const N = 24;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// The inside angle at the middle joint (180 = straight, small = folded tight).
const bendAt = (a, j, b) => {
  const u = [a[0] - j[0], a[1] - j[1]];
  const v = [b[0] - j[0], b[1] - j[1]];
  const c = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
};
function frames(move) {
  const out = [];
  for (let i = 0; i <= N; i++) {
    const j = poseJoints(move, i / N, 0.5);
    if (!j) break;
    out.push(j);
  }
  return out;
}
const ALL = Object.keys(MOVES).map((m) => [m, frames(m)]);
// Checks a rule over every move; `known` moves may still break it (and must, or come off the list).
function rule(name, known, broken) {
  const bad = ALL.filter(([m, fs]) => broken(fs, m)).map(([m]) => m);
  const fresh = bad.filter((m) => !known.includes(m));
  const fixed = known.filter((m) => !bad.includes(m));
  assert.deepEqual(fresh, [], `${name}: these moves break it`);
  assert.deepEqual(fixed, [], `${name}: these are fixed now, take them off the known list`);
}

test('every move is checked, frame by frame', () => {
  assert.ok(ALL.length > 200);
  for (const [m, fs] of ALL) assert.equal(fs.length, N + 1, `${m} draws every frame`);
});

test('limbs never change length: thigh, shin, upper arm and forearm keep theirs in every pose', () => {
  for (const [m, fs] of ALL) {
    for (const [i, j] of fs.entries()) {
      for (const l of j.legs) {
        assert.ok(Math.abs(dist(l.hip, l.knee) - l.a) < 0.01 && Math.abs(dist(l.knee, l.ankle) - l.b) < 0.01, `${m} at ${i}/${N}: a leg keeps its length`);
      }
      for (const a of j.arms) {
        assert.ok(Math.abs(dist(a.shoulder, a.elbow) - a.a) < 0.01 && Math.abs(dist(a.elbow, a.wrist) - a.b) < 0.01, `${m} at ${i}/${N}: an arm keeps its length`);
      }
    }
  }
});

// (The no-squash rule was retired by the player 2026-12-03: "ignore my squish rule i think its not
// needed anymore". Squash and stretch is allowed again, subtly, on the moves reworked with it and
// judged on film (render/hero.js SQUASH_MAX); every other move keeps its proportions.)
// (The Z string by hand; the rest of her kit from its own beats, render/moves.js SQUASH_BEATS,
// 2026-12-03, the player: "now do the body pass on the other moves".)
test('the figure keeps its proportions: only the moves reworked with squash and stretch use it, and only a little', async () => {
  const { SQUASH_MAX } = await import('../src/render/hero.js');
  const { SQUASH_HAND, SQUASH_BEATS } = await import('../src/render/moves.js');
  const SQUASHED = new Set([...SQUASH_HAND, ...SQUASH_BEATS]);
  for (const [m, fs] of ALL) for (const j of fs) {
    assert.equal(j.stretch, 1, `${m} keeps its height`);
    for (const k of ['scale', 'scaleX', 'scaleY', 'headScale']) assert.ok(j.mv[k] == null || j.mv[k] === 1, `${m} has no ${k}`);
    const sq = j.mv.squash ?? 0;
    assert.ok(Math.abs(sq) <= SQUASH_MAX, `${m} squashes no more than ${SQUASH_MAX}`);
    if (!SQUASHED.has(m)) assert.equal(sq, 0, `${m} isn't squashed (not reworked with it)`);
  }
});

test('joints bend the right way: elbows never bend backward, and nothing folds past a natural limit', () => {
  // An arm's bend shown sideways runs 0..1 (toward the viewer to out in the picture); below 0 the
  // elbow is mirrored across the arm, bending backward.
  rule('elbows bend the right way', [], (fs) => fs.some((j) => j.armSide < -0.01 || j.armSide > 1.01));
  for (const [m, fs] of ALL) for (const [i, j] of fs.entries()) {
    for (const l of j.legs) assert.ok(bendAt(l.hip, l.knee, l.ankle) >= 25, `${m} at ${i}/${N}: a knee folds no tighter than 25 degrees`);
    for (const a of j.arms) assert.ok(bendAt(a.shoulder, a.elbow, a.wrist) >= 15, `${m} at ${i}/${N}: an elbow folds no tighter than 15 degrees`);
  }
});

test('hands really hold things: an aimed weapon hand is exactly where the arm reaches', () => {
  for (const [m, fs] of ALL) for (const [i, j] of fs.entries()) {
    if (j.mv.arm == null) continue;
    const front = j.arms.at(-1);
    assert.ok(dist(front.wrist, front.aim) < 0.05, `${m} at ${i}/${N}: the weapon hand reaches its grip`);
  }
});

test('nothing comes apart, and the neck has limits: the head stays on the neck and rolls a natural amount', () => {
  for (const [m, fs] of ALL) for (const [i, j] of fs.entries()) {
    assert.ok(Math.hypot(...j.head) <= 4, `${m} at ${i}/${N}: the head stays on its neck (${Math.hypot(...j.head).toFixed(1)} px off)`);
    assert.ok(Math.abs(j.tilt) <= 25, `${m} at ${i}/${N}: the head rolls no more than 25 degrees`);
  }
});

// Moves whose planted foot drags along the ground (more than 1.2 px between two of 24 moments,
// with the foot down both times), found when this check was written: to be fixed.
const DRAGGING = [];
test('feet stay planted: a foot on the ground never slides unless it steps', () => {
  rule('feet stay planted', DRAGGING, (fs) => fs.some((j, i) => i && !j.air && !fs[i - 1].air && j.legs.some((l, n) => {
    const p = fs[i - 1].legs[n];
    return l.grounded && p.grounded && Math.abs(l.ankle[0] - p.ankle[0]) > 1.2;
  })));
});

// Moves with a long stretch at one steady speed (30% of the move or more). Spinning weapons
// (`weapon` turning round and round) may spin steadily; the rest are to be fixed.
const STEADY = [];
test('no linear motion in bodies: every pose change eases in and out', () => {
  const FIELDS = ['arm', 'weapon', 'lunge', 'lift', 'tilt'];
  const S = 60;
  rule('bodies ease in and out', STEADY, (fs, m) => {
    const vals = [];
    // (A looping pose that runs on its own clock, `(p, dur)`, a seat by the water, an AFK sit, is
    // checked over the long stretch it really plays for.)
    const probe = (d) => JSON.stringify(moveAt(m, 0.7, d), (k, v) => (typeof v === 'function' ? undefined : v));
    const dur = probe(0.5) !== probe(6) ? 6 : 0.5;
    for (let i = 0; i <= S; i++) vals.push(moveAt(m, i / S, dur));
    return FIELDS.some((f) => {
      const v = vals.map((x) => x?.[f] ?? 0);
      const range = Math.max(...v) - Math.min(...v);
      // (A weapon spun round and round turns at a steady speed, as a real spin does.)
      if (range < 4 || (f === 'weapon' && range >= 300)) return false;
      let run = 0;
      let best = 0;
      for (let i = 2; i <= S; i++) {
        const d1 = v[i] - v[i - 1];
        const d0 = v[i - 1] - v[i - 2];
        // (Steady means the speed itself doesn't change: each step within 2% of the last one. Movement
        // too slow to see, under 0.15 a step, is a moving hold's drift, not a glide.)
        if (Math.abs(d1) > Math.max(range * 0.004, 0.15) && Math.abs(d1 - d0) < Math.abs(d1) * 0.02) best = Math.max(best, ++run);
        else run = 0;
      }
      return best / S >= 0.3;
    });
  });
});

// (2026-12-03, a deep lunge showed a sliver of a second heel beside the back foot, and the hilt and
// hair tips held low were cut along a band round the feet: the leaning figure is drawn whole now,
// its feet re-aimed so they land where they'd stand upright, render/hero.js plantFeet.)
test('leaning on her feet: every foot lands where it stands upright, its shoe at the same angle', () => {
  let checked = 0;
  for (const m of Object.keys(MOVES)) {
    for (const wt of [null, 'sword']) {
      for (let i = 0; i <= N; i++) {
        const r = plantedFeet(m, i / N, 0.5, wt);
        if (!r) continue;
        for (const f of r.feet) {
          checked++;
          assert.ok(dist(f.drawn, f.upright) < 0.3, `${m} at ${(i / N).toFixed(2)}: the ${f.leg === 'backLeg' ? 'back' : 'front'} foot lands ${dist(f.drawn, f.upright).toFixed(2)} px off`);
          assert.ok(Math.abs(f.shoe[0] - f.shoe[1]) < (2 * Math.PI) / 180, `${m} at ${(i / N).toFixed(2)}: the shoe turns with the lean`);
        }
      }
    }
  }
  assert.ok(checked > 1000);
});

// (2026-12-03: twin-tails swung back as she leaned were cut off along the sprite's edge in a hard
// straight line.)
test("her hair fits her sprite: every style at its widest swing stays inside, never cut along the edge", () => {
  const ramp = hairRamp('#ffb38a');
  const xs = (o, acc) => {
    if (Array.isArray(o)) {
      if (o.length >= 2 && typeof o[0] === 'number' && typeof o[1] === 'number') { acc[0] = Math.min(acc[0], o[0]); acc[1] = Math.max(acc[1], o[0]); return; }
      for (const v of o) xs(v, acc);
    } else if (o && typeof o === 'object') for (const k in o) xs(o[k], acc);
  };
  const own = ['villainess', 'vampire', 'hexlong', 'idol', 'buzzcut', 'ribbonbuns', 'hearttails', 'sharpbob', 'sidecrop', 'comettail'];
  const bad = [];
  for (const st of [...HAIR_STYLES, ...own]) {
    const style = hairStyleOf({ hairStyle: st });
    for (const root of [-3, 0, 3]) for (const tip of [-6, -5, 0, 5]) for (const lift of [-1, 0, 1]) {
      const p = hairParts(style, ramp, null, { root, tip, lift, wave: 0 }, 'smile');
      const a = [99, -99];
      xs([p.hang, p.head, p.front, p.top], a);
      // (The outline and soft edge take about a pixel more.)
      if (a[0] < HERO_SPRITE_X[0] + 1 || a[1] > HERO_SPRITE_X[1] - 1) bad.push(`${st} ${root},${tip},${lift}: ${a[0].toFixed(1)} to ${a[1].toFixed(1)}`);
    }
  }
  assert.deepEqual(bad.slice(0, 8), []);
});

// (2026-12-03: a big sword's crossguard dug 5-7 px into the floor through her chops and cleaves.)
test('on the combat joints her sword never digs into the floor: its crossguard stays above it, every frame', () => {
  // (Every ground move of her kit at the length and blow timing the game plays it (world/melee.js
  // WR_KIT), and at a plain length too; her air moves (`lag`: landing lag) have no floor under them.)
  const kit = Object.values(WR_KIT()).filter((v) => v?.move && !('lag' in v) && [0.3, 0.5, 0.7].some((p) => moveAt(v.move, p, v.dur, { weapon: 'sword' })?.free));
  assert.ok(kit.length >= 20, `${kit.length} ground moves on the joints`);
  const bad = [];
  for (const v of kit) {
    for (const [dur, hit] of [[0.6, undefined], [v.dur, v.strikes?.[0]?.at]]) {
      for (let i = 0; i <= 90; i++) {
        const s = strikePose({ hairStyle: 'twintail' }, { weapon: { id: 'sword_25' } }, v.move, i / 90, dur, 1, 1, { hit, fin: Boolean(v.finisher) });
        const low = s?.guard ? Math.max(...s.guard.map((g) => g[1])) : -99;
        // (The big sword, 2026-12-04, may bite GUARD_BITE into the floor, cut off there as drawn: its
        // cuts carry on down through, never frozen level. Never deeper.)
        if (low > GUARD_BITE + 0.5) bad.push(`${v.move} at ${(i / 90).toFixed(2)} (dur ${dur.toFixed(2)}): ${low.toFixed(2)} px under`);
      }
    }
  }
  assert.deepEqual(bad.slice(0, 8), []);
});

// (2026-12-03, caught putting the skills on the combat joints.) A move that turns her past about a
// quarter turn (a roll, a flip) must turn her about her middle (`air`, or a lift high enough to
// count as in the air): taken as a lean over planted feet it is capped at 0.5, so the roll never
// showed, and a small lift later let part of the full turn through (the air Crash Down flopped her
// onto her side as she fell).
test('a roll or flip turns her about her middle, never as a capped lean over planted feet', () => {
  const bad = [];
  for (const kind of Object.keys(MOVES).filter((k) => /^wr/.test(k))) {
    for (let i = 0; i <= N; i++) {
      const mv = moveAt(kind, i / N, 0.6, { weapon: 'sword' });
      if (!mv || Math.abs(mv.tilt ?? 0) <= 1.6) continue;
      const air = mv.air ?? Math.min(1, Math.abs(mv.lift ?? 0) / 6);
      if (air < 1) { bad.push(`${kind} at ${(i / N).toFixed(2)}: tilt ${mv.tilt.toFixed(2)}, air ${air.toFixed(2)}`); break; }
    }
  }
  assert.deepEqual(bad, []);
});

// (Same day.) The back throw swings her arm back past her shoulder; it keeps her fists in front of
// her head, as the old drawing did, instead of hiding both hands behind it for the whole heave.
test('the back throw keeps her fists in front of her head', () => {
  for (let i = 0; i <= N; i++) assert.ok(!moveAt('wrthrowb', i / N, 0.56, { weapon: 'sword', hit: 0.52 }).armBack, `hidden at ${(i / N).toFixed(2)}`);
});
