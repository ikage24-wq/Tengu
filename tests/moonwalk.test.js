// Never a moonwalk (the player 2026-12-12, the Moss Owlet turning round mid-walk: "it did a moonwalk in sec 5", then
// "inform other sessions of this bug its in every remake, learn how to fix it so it doesn't happen again", and after a
// first fix that kept its feet planted but let it step backwards: "it still does it ... now he just walks back").
// Turning round, a rig is still drawn facing the old way for the first half of its turn (its mirror, a.turnSx, swaps
// at the middle: render/mobs/rig.js), and the game used to set off the new way as soon as its short TURN pause was
// over: walking backwards, whatever its feet did. The fix is the game's: a drawn monster waits where it is until its
// drawing has come round to face us (world/mobs.js turnAndEase, m.faceDrawn), so it never travels against the way it
// is drawn facing. Its feet meanwhile step round on the spot or stay put; they never skate.
// Each walker is strolled one way at its roaming speed by the game's own turning (turnAndEase), told to turn back
// mid-walk, and walked back, drawn every frame as the game draws it:
//   - it must never move against the way it is drawn facing (not one frame), and
//   - where it shows its feet to the checks (joints 'footN' and 'footF', as tests/walk-pace.test.js reads them), a foot
//     on the ground must stay where it was set down: through the turn (and the walk out of it), a slide faster than a
//     third of its walking speed for 4 frames running (1/15 s) fails. (A walker made before the stride rule that
//     skates a little on a straight walk too is judged only on what turning round adds to that.)
// Feet done right (render/mossowl/base.js, skeleton: "A foot on the ground stays where it was set down"): a planted
// foot moves back under the body by exactly the ground it covered; a lifted one is carried a stride ahead, or back to
// its own place while it steps round on the spot (it is walking, but held still to turn); never fade the steps out
// while the body still travels; when the mirror swaps, the feet trade places mirrored, each where it stood.
// Also: a rig's part names are its own. A drawing layer named like a joint the checks read ('footF') takes the joint's
// place in the rig's list (spec.byName), and every check reading that joint reads the layer (a blank 0, 0) instead.
import test from 'node:test';
import assert from 'node:assert/strict';

const { installFakeScreen, fakeCanvas } = await import('./support/fake-screen.js');
installFakeScreen();
const { ARTS } = await import('../src/render/mobs/index.js');
const { MOBS } = await import('../src/data/mobs.js');
const { turnAndEase } = await import('../src/world/mobs.js');

let SEEN = null;
globalThis.__tenguRig = { get: () => ({ seen: (o) => { SEEN = o; } }) };
const FPS = 60;
const OUT = 1.2;
const BACK = 1.4;

// Strolled out, turned round mid-walk, walked back, moved by the game's own turning (world/mobs.js turnAndEase) and
// drawn each frame after it, as the game does: how far it went and which way it was drawn facing, frame by frame, and
// where each foot is in the world (if it shows its feet to the checks).
function walkRound(def) {
  const rig = ARTS[def.art]?.rig;
  if (!rig?.draw) return null;
  const ctx = fakeCanvas(300, 300).getContext('2d');
  const m = { def, hp: def.hp, uid: 1, x: 0, y: 0, dir: 1, heading: 1, state: 'walk', attackAt: -99, gloatAt: -99, aggroUntil: 0, odo: 0, flash: 0, phase: 0 };
  const a = { t: 0, now: 0, dt: 1 / FPS, mood: 'calm', moving: true, mo: {}, hurtAgo: 9, flip: false, flash: 0, alpha: 1 };
  const rows = [];
  let feet = true;
  for (let i = 0; i < FPS * (OUT + BACK); i++) {
    const t = i / FPS;
    if (t >= OUT) m.dir = -1;
    const x0 = m.x;
    m.x += (def.speed * m.dir) / FPS;
    turnAndEase(m, x0, 1 / FPS);
    const dx = m.x - x0;
    m.odo += Math.abs(dx);
    a.flip = (m.heading ?? m.dir) < 0;
    a.t = a.now = t;
    ctx.setTransform?.(1, 0, 0, 1, 150, 250);
    SEEN = null;
    rig.draw(ctx, m, a);
    if (!SEEN) return null;
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    const has = (n) => SEEN.spec.byName[n] && !SEEN.spec.byName[n].s;
    feet &&= has('footN') && has('footF');
    const N = feet && SEEN.matOf('footN');
    const F = feet && SEEN.matOf('footF');
    rows.push({ t, sx, dx, feet: feet ? [[m.x + sx * N[4], N[5]], [m.x + sx * F[4], F[5]]] : null });
  }
  SEEN = null;
  return { rows, feet };
}

// How fast its feet on the ground slide, frame by frame (0 where none is down), from frame `i0` to `i1`.
function slides(rows, i0, i1) {
  const W = Math.round(FPS * 0.25);
  // (on the ground: within a quarter pixel of the lowest that foot gets in the quarter second round it, so a far foot
  // drawn a little higher seen from the side still counts)
  const ground = (k, i) => {
    let g = -Infinity;
    for (let j = Math.max(0, i - W); j <= Math.min(rows.length - 1, i + W); j++) g = Math.max(g, rows[j].feet[k][1]);
    return g;
  };
  const down = rows.map((r, i) => [0, 1].map((k) => r.feet[k][1] >= ground(k, i) - 0.25));
  const out = [];
  for (let i = i0; i < i1; i++) {
    const p = rows[i - 1];
    const r = rows[i];
    // (where the mirror swaps facing us, the near foot is drawn where the far one stood: matched by place)
    const pair = r.sx !== p.sx && Math.hypot(r.feet[0][0] - p.feet[1][0], r.feet[0][1] - p.feet[1][1]) < Math.hypot(r.feet[0][0] - p.feet[0][0], r.feet[0][1] - p.feet[0][1]) ? [1, 0] : [0, 1];
    let v = 0;
    for (const k of [0, 1]) {
      const j = pair[k];
      if (!down[i][k] || !down[i - 1][j]) continue;
      v = Math.max(v, Math.abs(r.feet[k][0] - p.feet[j][0]) * FPS);
    }
    out.push([r.t, v]);
  }
  return out;
}
// The longest run of frames turning round (and walking out of it) in which a foot on the ground slides faster than a
// third of its walking speed (or than it slides on a straight walk, if more), and how fast.
function moonwalk(rows, speed) {
  const straight = slides(rows, Math.round(FPS * 0.3), Math.round(FPS * OUT)).map(([, v]) => v).sort((p, q) => p - q);
  const usual = straight.length ? straight[Math.floor(straight.length * 0.9)] : 0;
  const lim = Math.max(4, speed / 3, usual * 1.25 + 3);
  let run = 0;
  let worst = { run: 0, at: 0, v: 0, usual };
  for (const [t, v] of slides(rows, Math.round(FPS * OUT), Math.round(FPS * (OUT + 0.9)))) {
    run = v > lim ? run + 1 : 0;
    if (run > worst.run || (run === worst.run && run && v > worst.v)) worst = { run, at: t, v, usual };
  }
  return worst;
}

const RUNS = Object.values(MOBS)
  .filter((d) => d.speed > 0 && !d.fly)
  .map((d) => [d, walkRound(d)])
  .filter(([, r]) => r);
const WALKERS = RUNS.filter(([, r]) => r.feet).map(([d, r]) => [d, r.rows]);

// Moonwalking itself (walking backwards through a turn) was the game's turning, now fixed for every monster: before the
// fix, these 12 walked backwards turning round mid-walk: honeypaw, windwatch, loris, mossowl, gargkid, marimo,
// glasssnail, nimbelle, ermine, snowgirl, yukionna, fubuki.
// Every walker in the game whose feet still skate turning round when this check was made (2026-12-12), to be fixed
// and taken off: each one's feet planted the way the fix above says, then its name removed here. A monster made or
// remade from now on is never added (the Weeping Loris, still being made that day, fixes its own before it goes in).
// (The Snow Girl, on it at first, was fixed the same day: render/snowgirl/index.js walkOf.)
//   marionette    the Marionette: a foot drags walking out of the turn (36 px/s, walking 20)
//   puddlekid, crystalslime, nightquill, candlebride, peppermint, harpist: a foot slides along the ground as it turns
//                 on the spot (9 to 51 px/s), instead of stepping round
const TO_FIX = new Set(['marionette', 'puddlekid', 'crystalslime', 'nightquill', 'candlebride', 'peppermint', 'harpist']);

test('the moonwalk check finds the walkers whose feet it can read', () => {
  assert.ok(WALKERS.length >= 10, `only ${WALKERS.length} found`);
});

test('turning round mid-walk, it never moves against the way it is drawn facing: it turns, then sets off', () => {
  const bad = [];
  for (const [d, { rows }] of RUNS) {
    const back = rows.filter((r) => r.dx * r.sx < -1e-6);
    if (back.length) bad.push(`${d.id}: walks backwards for ${back.length} frames, from ${(back[0].t - OUT).toFixed(2)} s into the turn`);
  }
  assert.ok(RUNS.length >= 40, `only ${RUNS.length} walkers drawn`);
  assert.deepEqual(bad, []);
});

test('turning round mid-walk, a foot on the ground stays put: never a moonwalk', () => {
  const bad = [];
  const mended = [];
  for (const [d, rows] of WALKERS) {
    const w = moonwalk(rows, d.speed);
    const fails = w.run >= 4;
    if (fails && !TO_FIX.has(d.id)) bad.push(`${d.id}: turning round mid-walk, a planted foot slides ${w.v.toFixed(0)} px/s (walking ${d.speed}${w.usual > 4 ? `, ${w.usual.toFixed(0)} on a straight walk` : ''}) for ${w.run} frames, ${(w.at - OUT).toFixed(2)} s into the turn`);
    if (!fails && TO_FIX.has(d.id)) mended.push(d.id);
  }
  assert.deepEqual(bad, []);
  assert.deepEqual(mended, [], 'these no longer moonwalk: take them off TO_FIX');
});

// Turning round where it stands (the Gargoyle Kid session's find, 2026-12-12): its feet on the ground must not swivel
// along it either. Standing, turned round at 0.5 s: a planted foot sliding faster than 4 px/s for 4 frames running
// fails. Done right (render/gargkid/base.js "Standing (or turning round where it stands)", render/mossowl/base.js):
// standing feet stay pinned; one left too far from its place takes a quick step back under it, one foot at a time.
function standRound(def) {
  const rig = ARTS[def.art]?.rig;
  if (!rig?.draw) return null;
  const ctx = fakeCanvas(300, 300).getContext('2d');
  const m = { def, hp: def.hp, uid: 1, x: 0, y: 0, dir: 1, heading: 1, state: 'idle', attackAt: -99, gloatAt: -99, aggroUntil: 0, odo: 0, flash: 0, phase: 0 };
  const a = { t: 0, now: 0, dt: 1 / FPS, mood: 'calm', moving: false, mo: {}, hurtAgo: 9, flip: false, flash: 0, alpha: 1 };
  const rows = [];
  for (let i = 0; i < FPS * 2; i++) {
    const t = i / FPS;
    a.flip = t >= 0.5;
    m.heading = m.dir = a.flip ? -1 : 1;
    a.t = a.now = t;
    ctx.setTransform?.(1, 0, 0, 1, 150, 250);
    SEEN = null;
    rig.draw(ctx, m, a);
    if (!SEEN) return null;
    const has = (n) => SEEN.spec.byName[n] && !SEEN.spec.byName[n].s;
    if (!has('footN') || !has('footF')) return null;
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    const N = SEEN.matOf('footN');
    const F = SEEN.matOf('footF');
    rows.push({ t, sx, feet: [[sx * N[4], N[5]], [sx * F[4], F[5]]] });
  }
  SEEN = null;
  return rows;
}
// (older monsters whose feet swivel turning round where they stand, on 2026-12-12, to be fixed and taken off:
//   gummybear  the Gummy Bear: a foot sweeps 103 px/s as it turns)
const TO_FIX_STANDING = new Set(['gummybear']);

test('turning round where it stands, a foot on the ground stays put too', () => {
  const bad = [];
  const mended = [];
  let n = 0;
  for (const d of Object.values(MOBS)) {
    const rows = standRound(d);
    if (!rows) continue;
    n++;
    let run = 0;
    let worst = { run: 0, v: 0, at: 0 };
    for (const [t, v] of slides(rows, Math.round(FPS * 0.5), Math.round(FPS * 1.6))) {
      run = v > 4 ? run + 1 : 0;
      if (run > worst.run || (run === worst.run && run && v > worst.v)) worst = { run, v, at: t };
    }
    const fails = worst.run >= 4;
    if (fails && !TO_FIX_STANDING.has(d.id)) bad.push(`${d.id}: turning round where it stands, a planted foot slides ${worst.v.toFixed(0)} px/s for ${worst.run} frames, ${(worst.at - 0.5).toFixed(2)} s into the turn`);
    if (!fails && TO_FIX_STANDING.has(d.id)) mended.push(d.id);
  }
  assert.ok(n >= 40, `only ${n} drawn standing`);
  assert.deepEqual(bad, []);
  assert.deepEqual(mended, [], 'these no longer swivel: take them off TO_FIX_STANDING');
});

// (a rig's spec, as it tells it to the checks when drawn)
function specOf(def) {
  const rig = ARTS[def.art]?.rig;
  if (!rig?.draw) return null;
  const m = { def, hp: def.hp, uid: 1, x: 0, y: 0, dir: 1, heading: 1, state: 'idle', attackAt: -99, gloatAt: -99, aggroUntil: 0, odo: 0, flash: 0, phase: 0 };
  const a = { t: 0, now: 0, dt: 1 / FPS, mood: 'calm', moving: false, mo: {}, hurtAgo: 9, flip: false, flash: 0, alpha: 1 };
  SEEN = null;
  rig.draw(fakeCanvas(300, 300).getContext('2d'), m, a);
  const spec = SEEN?.spec ?? null;
  SEEN = null;
  return spec;
}

test("a rig's part names are its own: no drawing layer takes a joint's name", () => {
  const bad = [];
  for (const d of Object.values(MOBS)) {
    const parts = specOf(d)?.parts;
    if (!parts) continue;
    const seen = new Set();
    for (const p of parts) {
      if (seen.has(p.name)) bad.push(`${d.id}: two parts named '${p.name}'`);
      seen.add(p.name);
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});
