// Animation timing: a monster's impact frame is on screen the instant its blow lands (the strike
// plays at the end of the wind-up), attack frames are timed unevenly (a held impact), and the
// hair and cape springs behave the same at any frame rate.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { framesOf, attackTiming, attackFrame } from '../src/render/monsters.js';
import { springStep, walkBob } from '../src/render/animator.js';
import { MOBS } from '../src/data/mobs.js';

const arts = [...new Set(Object.values(MOBS).map((m) => m.art))].filter((a) => framesOf(a).attack);

test('every attacking monster has one timing per frame after its wind-up', () => {
  assert.ok(arts.length > 30);
  for (const art of arts) {
    const ms = attackTiming(art);
    assert.equal(ms.length, framesOf(art).attack - 1, art);
    assert.ok(ms.every((v) => v >= 30 && v <= 1000), art);
    // Pose to pose, not even: the strike is quick, the impact (or its settle) held well past it.
    assert.ok(Math.max(...ms.slice(1)) >= ms[0] * 2.5, `${art} holds its impact`);
  }
});

test('the impact frame shows the moment the blow lands', () => {
  for (const art of arts) {
    const ms = attackTiming(art);
    // Winding up: the wind-up pose, then the strike in its last moments.
    assert.equal(attackFrame(ms, 0.3, -1, false), 0, art);
    assert.equal(attackFrame(ms, (ms[0] - 10) / 1000, -1, false), 1, art);
    // The blow lands (since = 0) on the impact frame and it holds there.
    assert.equal(attackFrame(ms, 0, 0, true), 2, art);
    assert.equal(attackFrame(ms, 0, (ms[1] - 10) / 1000, true), 2, art);
    // Then the follow-through plays out and the attack ends.
    const rest = ms.slice(1).reduce((a, b) => a + b, 0) / 1000;
    assert.equal(attackFrame(ms, 0, rest - 0.005, true), ms.length, art);
    assert.equal(attackFrame(ms, 0, rest + 0.005, true), -1, art);
    // A touch attack with no wind-up flicks through the strike first.
    assert.equal(attackFrame(ms, 0, 0, false), 1, art);
    assert.equal(attackFrame(ms, 0, (ms[0] + 5) / 1000, false), 2, art);
  }
});

test('springs land in the same place at 30, 60 and 144 fps, and never blow up', () => {
  const run = (hz, secs) => {
    let [x, v] = [0, 0];
    for (let i = 0; i < Math.round(hz * secs); i++) [x, v] = springStep(x, v, 3, 140, 11, 1 / hz);
    return x;
  };
  for (const secs of [1 / 6, 1 / 3, 0.5]) {
    const a = run(30, secs);
    assert.ok(Math.abs(a - run(60, secs)) < 1e-6 && Math.abs(a - run(144, secs)) < 1e-6, `${secs}s`);
  }
  // A long hitch (a tenth of a second at a time) still settles on the target.
  let [x, v] = [5, 40];
  for (let i = 0; i < 30; i++) [x, v] = springStep(x, v, 0, 140, 11, 0.1);
  assert.ok(Math.abs(x) < 1e-3 && Math.abs(v) < 1e-2);
});

test('the walk bob bottoms out just after each foot lands and peaks at the pass', () => {
  assert.ok(walkBob(0.04) < 0.01 && walkBob(0.54) < 0.01);
  assert.ok(walkBob(0.29) > 0.99 && walkBob(0.79) > 0.99);
});

test('every monster walks and idles through clean in-between poses', async () => {
  const { ARTS } = await import('../src/render/mobs/index.js');
  const nums = (o, out = []) => {
    if (typeof o === 'number') out.push(o);
    else if (Array.isArray(o)) o.forEach((x) => nums(x, out));
    else if (o && typeof o === 'object') Object.values(o).forEach((x) => nums(x, out));
    return out;
  };
  for (const [art, a] of Object.entries(ARTS)) {
    for (const pose of ['walk', 'idle']) {
      const n = a[pose] ?? (pose === 'walk' ? 4 : 2);
      for (let f = 0; f < n; f += 0.25) {
        const { shapes } = a.draw(pose, f, 'idle');
        assert.ok(nums(shapes).every(Number.isFinite), `${art} ${pose} ${f}`);
      }
    }
  }
});

// The player's standing rule: the character never squashes, stretches or narrows. Moves may lift,
// lunge, lean and crouch it, but whatever a move asks for, it's drawn at its own width and height
// (a spin flips it cleanly), and jumping and landing show in the pose alone.
test('the character keeps its shape: no squash, stretch or narrowing in any move', async () => {
  const { MOVES, moveAt } = await import('../src/render/moves.js');
  const { rigid } = await import('../src/render/hero.js');
  const { createAnim, stepAnim } = await import('../src/render/animator.js');
  for (const kind of Object.keys(MOVES)) {
    for (let i = 0; i <= 40; i++) {
      const mv = rigid(moveAt(kind, i / 40, 0.6));
      assert.equal(Math.abs(mv.turn), 1, `${kind} at ${i / 40}: turned only as a flip`);
      assert.equal(mv.stretch, 1, `${kind} at ${i / 40}: no stretch`);
    }
  }
  // A jump and a hard landing leave the animator with no squash or stretch to apply.
  const a = createAnim();
  stepAnim(a, { vx: 0, vy: -500, onGround: false, rope: false, facing: 1, y: 0 }, 1 / 60);
  stepAnim(a, { vx: 0, vy: 600, onGround: false, rope: false, facing: 1, y: 0 }, 1 / 60);
  stepAnim(a, { vx: 0, vy: 0, onGround: true, rope: false, facing: 1, y: 0 }, 1 / 60);
  assert.ok(a.land > 0, 'the landing still shows (in the pose)');
  assert.equal(a.sqx, undefined);
  assert.equal(a.sqy, undefined);
});

// With the figure flipping cleanly instead of squeezing, a spinning blade must keep sweeping round
// the body as seen: never jumping across or running backwards when the body flips.
test('a spinning blade sweeps smoothly round through every flip', async () => {
  const { MOVES, moveAt } = await import('../src/render/moves.js');
  const { rigid } = await import('../src/render/hero.js');
  const seen = (kind, p, dur) => {
    const mv = rigid(moveAt(kind, p, dur));
    return { a: mv.turn * mv.weapon, orbit: mv.orbit };
  };
  for (const [kind, dur] of [['spin', 0.9], ['spin', 0.5], ['gyre', 0.55], ['eclipse', 1.6], ['spinback', 0.46], ['cleave', 0.62], ['axehurl', 0.62]]) {
    assert.ok(MOVES[kind]);
    let last = null;
    for (let i = 0; i <= 400; i++) {
      const now = seen(kind, i / 400, dur);
      if (last && now.orbit && last.orbit) {
        // The same direction on screen: the shortest way from the last angle to this one.
        const step = ((((now.a - last.a) % 360) + 540) % 360) - 180;
        assert.ok(Math.abs(step) < 45, `${kind} at ${(i / 400).toFixed(3)}: the blade jumps ${Math.round(step)} degrees`);
        assert.ok(step >= -1, `${kind} at ${(i / 400).toFixed(3)}: the blade runs backwards (${Math.round(step)})`);
      }
      last = now;
    }
  }
});

// Every skill icon sets its own tile (and the palette its shadows use) before drawing on it, so
// any of them can be the first one drawn: a fresh game whose first hotkey is Shoulder Charge
// once crashed here, drawing its helmet before its tile.
test('every skill icon draws on its own, even as the first one drawn', async () => {
  const { SKILL_ART } = await import(`../src/render/icons/skills.js?fresh=${Date.now()}`);
  assert.ok(SKILL_ART.wrrush().length > 0, 'Rush first, on a fresh palette');
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../src/render/icons/skills.js', import.meta.url), 'utf8');
  for (const [, name, body] of src.matchAll(/^function (\w+)\(\) \{\n([\s\S]*?)^\}/gm)) {
    const tileAt = body.search(/\btile\(/);
    const usedAt = body.search(/\b(solid|drop|facet)\(/);
    if (tileAt < 0 || usedAt < 0) continue;
    assert.ok(tileAt < usedAt, `${name} sets its tile before drawing on it`);
  }
  for (const [id, draw] of Object.entries(SKILL_ART)) assert.ok(draw().length > 0, `${id} draws`);
});

// Each weapon swings its own way, but the blow lands at the same moment (the hit is timed by the
// game, not the drawing), and the body leans into a swing while the feet stay planted.
test('every weapon keeps its blow on time and leans into it', async () => {
  const { moveAt, FEEL } = await import('../src/render/moves.js');
  for (const weapon of Object.keys(FEEL)) {
    for (const hit of [0.3, 0.45, 0.6]) {
      const plain = moveAt('slash', hit, 0.4, { weapon });
      const felt = moveAt('slash', hit, 0.4, { weapon, hit });
      assert.ok(Math.abs(plain.weapon - felt.weapon) < 1e-6 || FEEL[weapon].over || FEEL[weapon].twirl, `${weapon}: the blade is where it was when the blow lands`);
    }
  }
  // Mid-cut the body leans forward into the slash; on the wind-up it rocks back.
  assert.ok(moveAt('slash', 0.44, 0.4).tilt > 0.1, 'leans into the cut');
  assert.ok(moveAt('slash', 0.2, 0.4).tilt < 0, 'rocks back on the wind-up');
  // A finisher bounces up off the blow, then settles back down.
  const fin = (p) => moveAt('slash', p, 0.4, { hit: 0.4, fin: true }).lift;
  assert.ok(fin(0.52) > 2 && fin(0.99) < 0.5, 'a finisher bounces, then rests');
});

test('every expression has its own idle loop', async () => {
  const { FACE_STYLES, faceFrame } = await import('../src/render/hero.js');
  const loop = (face) => Array.from({ length: 48 }, (_, i) => JSON.stringify(faceFrame(face, i / 8)));
  const seen = new Map();
  for (const face of FACE_STYLES) {
    const frames = loop(face);
    assert.ok(new Set(frames).size >= 2, `${face} moves`);
    const key = frames.join('|');
    assert.ok(!seen.has(key), `${face} loops like ${seen.get(key)}`);
    seen.set(key, face);
  }
});

const WR_KINDS = ['wrchop', 'wrrise', 'wrxcut', 'wrheavy', 'wrskybreak', 'wrthrust', 'wrwheel', 'wrtwinstab', 'wrbump', 'wrcleave', 'wrupper', 'wrsweep', 'wraircut', 'wrfair', 'wrbair', 'wrairup', 'wrplunge', 'wrplungeland', 'wrslide', 'wrland', 'wrrush', 'wrrising', 'wrgale', 'wrwave', 'wrcrash', 'wrcrashair', 'wrhalo', 'wrpogo', 'wrhopcut', 'wrascend', 'wrfloorstab', 'wrlowx', 'wrkneeflick', 'wrquake', 'wrairback', 'wrmeteor', 'wrcrescent', 'wrpetal', 'wrbreaker', 'wrcomet'];

test('the Warrior line swings round a fist kept under the chin, and nothing comes to rest before the face', async () => {
  const { moveAt, FIST_CAP } = await import('../src/render/moves.js');
  const { PATH_VARIANTS } = await import('../src/world/melee.js');
  const commands = ['rising', 'airslash', 'airslash2', 'meteor', 'dashstab', 'plunge', 'dash', 'ascend', 'plaircut', 'pldive', 'consecrate', 'bash', 'dragrise', 'bkairchop', 'bkdive', 'bkgore', 'bodyslam', 'shieldrush', 'verdict', 'rampage', 'eclipse', 'tgskyward', 'tgaircut', 'tgaircut2', 'tgplunge', 'tgflash', 'tgslam', 'tgrush', 'tgcleave', 'tgcyclone', 'tgrod', 'tgthunderclap', 'tgguard', 'tgfall'];
  const moves = new Set(commands);
  for (const job of ['warrior', 'tempest', 'stormwall']) for (const step of PATH_VARIANTS[job] ?? []) for (const s of step) moves.add(s.move);
  // The Warrior's platform-fighter moveset (world/melee.js WR_MOVES, 2026-12-02).
  for (const m of WR_KINDS) moves.add(m);
  for (const weapon of ['sword', 'axe', 'spear']) {
    for (const kind of moves) {
      for (let i = 0; i <= 40; i++) {
        const mv = moveAt(kind, i / 40, 0.6, { weapon });
        assert.ok(mv, kind);
        // (Her moves on the combat joints (`free`, 2026-12-03, the player's pick) take the arm right up,
        // both hands on the hilt, over and behind her head: the cap is for the rest.)
        assert.ok(mv.free || mv.arm <= FIST_CAP + 0.01 || mv.arm >= 200, `${kind} with a ${weapon} raises the fist to ${mv.arm.toFixed(0)} at ${i / 40}`);
      }
      // The last pose: never the blade standing straight up in front of the face.
      const end = moveAt(kind, 1, 0.6, { weapon });
      const w = ((((end.weapon % 360) + 540) % 360) - 180);
      assert.ok(!(w > -20 && w < 40) || end.orbit, `${kind} with a ${weapon} ends with the blade up before the face (${w.toFixed(0)})`);
    }
  }
});

test('life-skill moves: their own tools, nothing over the face, smooth all the way', async () => {
  const { LIFE_MOVES } = await import('../src/render/life-moves.js');
  const { moveAt } = await import('../src/render/moves.js');
  const { toolShapes } = await import('../src/render/tools.js');
  const { LIFE_BY_KIND } = await import('../src/render/life.js');
  for (const kind of Object.values(LIFE_BY_KIND)) assert.ok(LIFE_MOVES[kind], `${kind} is a life move`);
  const durs = { fishwait: 9, fishbite: 1, fishcatch: 1.4, cook: 2.4, craft: 2.6 };
  for (const kind of Object.keys(LIFE_MOVES)) {
    let last = null;
    for (let i = 0; i <= 200; i++) {
      const p = i / 200;
      const mv = moveAt(kind, p, durs[kind] ?? 1.4);
      for (const t of [mv.tool, mv.backTool].filter((t) => t && t !== 'none')) assert.ok(toolShapes(t), `${kind}: the ${t} is drawn`);
      assert.ok(mv.face, `${kind} at ${p}: acts its own face`);
      if (!mv.armBack) assert.ok(mv.arm <= 135, `${kind} at ${p}: the arm (${Math.round(mv.arm)}) stays clear of the face`);
      const r = { frontLeg: [0, 0, 0], backLeg: [0, 0, 0], backArm: [0, 0], cape: 0 };
      mv.rig?.(r);
      assert.ok(r.backArm[1] >= -8, `${kind} at ${p}: the free hand stays below her jaw`);
      // The angles move on smoothly (a blow is fast, never a teleport), unless the tool changes.
      if (last && last.tool === mv.tool) {
        assert.ok(Math.abs(mv.arm - last.arm) < 40, `${kind} at ${p}: the arm jumps ${Math.round(mv.arm - last.arm)}`);
        assert.ok(Math.abs(mv.weapon - last.weapon) < 60, `${kind} at ${p}: the tool jumps ${Math.round(mv.weapon - last.weapon)}`);
      }
      last = mv;
    }
  }
});

// Mid-move, not just at the ends: whenever a Warrior-line blade stands about upright over the fist
// at her chest (a rising cut, a spin coming round, a raise before a slam), it is drawn behind her
// head, never across her face; and each of the line's moves ends on a pose of its own.
test('the Warrior line never passes a blade across the face mid-move, and each move ends its own way', async () => {
  const { moveAt } = await import('../src/render/moves.js');
  const { weaponBehind, rigid } = await import('../src/render/hero.js');
  const { PATH_VARIANTS } = await import('../src/world/melee.js');
  const moves = new Set(['bkeclipse', 'dragrise', 'plverdict', 'skysplit', 'leapchop', 'tgstrike', 'tgfall', 'tgcyclone', 'tgstorm', 'tgcleave', 'tgskyward']);
  for (const job of ['warrior', 'tempest', 'stormwall']) for (const step of PATH_VARIANTS[job] ?? []) for (const s of step) moves.add(s.move);
  // The Warrior's platform-fighter moveset (world/melee.js WR_MOVES, 2026-12-02).
  for (const m of WR_KINDS) moves.add(m);
  for (const weapon of ['sword', 'axe']) {
    for (const kind of moves) {
      for (let i = 0; i <= 60; i++) {
        const mv = rigid(moveAt(kind, i / 60, 0.8, { weapon }));
        const up = ((((mv.weapon % 360) + 540) % 360) - 180);
        // (Unless the move holds it in front on purpose, `back: false`: Skybreaker's key frame, the sword
        // straight up at arm's length, beside her cheek, the player's pick 2026-12-03.)
        if (up > -22 && up < 30 && mv.arm < 200 && mv.back !== false) assert.ok(weaponBehind(weapon, mv.weapon, mv), `${kind} with a ${weapon} crosses her face at ${(i / 60).toFixed(2)}`);
      }
    }
  }
  const ends = ['tgcut', 'tgreturn', 'tgspin', 'tgstrike', 'tgclap', 'tgstorm'];
  const seen = new Map();
  for (const kind of ends) {
    const mv = moveAt(kind, 1, 0.8, { weapon: 'sword' });
    const sig = `${Math.round((((mv.weapon % 360) + 360) % 360) / 15)}`;
    assert.ok(!seen.has(sig), `${kind} ends on the same pose as ${seen.get(sig)}`);
    seen.set(sig, kind);
  }
});


// The plunge (2026-12-02): its blade points straight down the whole drop (the sword's heft used to
// tip it back as if it were a wind-up), turns point-down within a few frames (the dive lands in
// about five), and it lands in the Warrior's own crouch.
test('the Warrior plunge drops point-down and lands in her own crouch', async () => {
  const { moveAt, MOVES } = await import('../src/render/moves.js');
  for (const p of [0.15, 0.4, 0.8]) {
    const w = moveAt('wrplunge', p, 0.48, { weapon: 'sword' }).weapon;
    // (Point-down a touch forward, 170, since 2026-12-03: straight down, the floor rule tipped it back
    // the frame she landed and the landing threw it forward again, tools/jumpcheck.mjs.)
    assert.ok(Math.abs(((((w - 170) % 360) + 540) % 360) - 180) < 12, `point-down at ${p} (${w.toFixed(0)})`);
  }
  assert.ok(MOVES.wrplungeland, 'her own landing');
  const src = (await import('node:fs')).readFileSync(new URL('../src/world/melee.js', import.meta.url), 'utf8');
  assert.match(src, /wrplunge[^\n]*\? 'wrplungeland'/);
});

// 2026-12-03, the player: "the z right is so clunky and stiff, find other stiff". The thrust is
// carried by the body (coiled back, then a real lunge, the fist travelling from hip to chest); every
// Warrior move ends at rest (they used to end leaning back and pop to standing), and none flips its
// blade from one frame to the next.
test('the Warrior moves are loose: the thrust coils and lunges, every move ends at rest, no frame pops', async () => {
  const { moveAt } = await import('../src/render/moves.js');
  const f = { weapon: 'sword', hit: 0.44 };
  const coil = moveAt('wrthrust', 0.3, 0.5, f);
  const stab = moveAt('wrthrust', 0.48, 0.5, f);
  assert.ok(coil.arm < 25 && stab.arm > 50, `fist from the hip (${coil.arm.toFixed(0)}) to the chest (${stab.arm.toFixed(0)})`);
  assert.ok(stab.lunge - coil.lunge > 15, 'a real lunge');
  // (Each at its own frame data, as the game plays it. Frame by frame, the blade is checked by the
  // next test, as drawn.)
  const { WR_KIT } = await import('../src/world/melee.js');
  for (const [k, st] of Object.entries(WR_KIT())) {
    // (Not the plunge: it holds point-down until she lands, and its landing is its own move.)
    // (Nor Crash Down: the same, its landing the plunge's.)
    if (!st?.strikes || st.strikes.every((s) => s.onLand)) continue;
    const end = moveAt(st.move, 1, st.dur, { weapon: 'sword', hit: (st.strikes[0]?.at ?? 0) });
    assert.ok(Math.abs(end.lunge) < 1 && Math.abs(end.tilt) < 0.05, `${k} ends at rest (${end.lunge.toFixed(1)}, ${end.tilt.toFixed(2)})`);
  }
});

// 2026-12-03: three swings wrote the blade two ways (-164 and 196) at the start of the cut; the
// follow-through read the switch as the blade turning back, and it flicked for a frame. Every
// Warrior drawing is written one way round while the blade moves (back to the usual way only
// while it's still), and as played no layer on top (follow-through, steps, heft) makes it jump.
test('every Warrior drawing writes its blade one way round while it moves, and plays without a jump', async () => {
  const { MOVES, moveAt } = await import('../src/render/moves.js');
  const { WR_KIT } = await import('../src/world/melee.js');
  const wrap = (d) => ((((d % 360) + 540) % 360) - 180);
  for (const [k, st] of Object.entries(WR_KIT())) {
    if (!st?.strikes) continue;
    let prev = null;
    for (let i = 0; i <= 2000; i++) {
      const w = MOVES[st.move](i / 2000).weapon;
      if (prev != null && Math.abs(w - prev) > 10) assert.ok(Math.abs(wrap(w - prev)) < 0.5, `${st.move}: written two ways while it moves at ${(i / 2000).toFixed(4)} (${prev.toFixed(0)} to ${w.toFixed(0)})`);
      prev = w;
    }
    // (Finer than a frame: 1/4000 of the move. A real swing moves a few degrees in that.)
    const hit = (st.strikes[0]?.at ?? 0);
    prev = null;
    for (let i = 0; i <= 4000; i++) {
      const m = moveAt(st.move, i / 4000, st.dur, { weapon: 'sword', hit });
      if (prev) assert.ok(Math.abs(wrap(m.weapon - prev.weapon)) < 12 && Math.abs(m.arm - prev.arm) < 12, `${k}: the blade jumps at ${(i / 4000).toFixed(4)} (${prev.weapon.toFixed(0)} to ${m.weapon.toFixed(0)})`);
      prev = m;
    }
  }
});

// 2026-12-03: the leaping cleave's swing overshot just past straight down, and the floor rule then
// lifted the blade up behind her for a frame. Checked as drawn (floor rule and all), finely enough
// that a flip between two frames is caught too.
test('every Warrior move: the blade as drawn never flips round between one moment and the next', async () => {
  const { strikePose } = await import('../src/render/hero.js');
  const { WR_KIT } = await import('../src/world/melee.js');
  const { createCharacter, wornGear } = await import('../src/core/character.js');
  const { makeEquip } = await import('../src/core/items.js');
  const c = createCharacter('W', {});
  c.equipment.weapon = makeEquip('sword_0', {});
  // (Crash Down turns its point down only once she's up off the floor.)
  const AIR = new Set(['nair', 'air1', 'air2', 'fair', 'bair', 'uair', 'dair', 'wrcrash', 'wrcrashair', 'wrpetal', 'wrcomet']);
  for (const [k, st] of Object.entries(WR_KIT())) {
    // (The low sweep and the slide cut are flat swings: seen side on, the blade passes in front of
    // her in one frame, on the cut, under its smear. Those are meant. The spins are gone, 2026-12-03.)
    if (!st || ['wrsweep', 'wrslide'].includes(st.move)) continue;
    const blow = { hit: (st.strikes[0]?.at ?? 0) ?? 0.5, aloft: AIR.has(k) };
    const at = (p) => strikePose(c.appearance, wornGear(c), st.move, p, st.dur, 1, 1, blow)?.angle;
    const wrap = (d) => ((((d % 360) + 540) % 360) - 180);
    // (Looked at frame by frame, as the game shows it (a basic move plays 0.9 of its length, 60
    // frames a second), from several starting points between frames. A fast cut may sweep far in
    // one frame, but never turns round to the other side in one (near half a turn), and never
    // spikes out one frame and back the next.)
    const frames = Math.max(8, Math.round(st.dur * 54));
    for (const phase of [0, 0.25, 0.5, 0.75]) {
      const seq = [];
      for (let i = 0; i <= frames; i++) {
        const p = Math.min(1, (i + phase) / frames);
        const a = at(p);
        if (a != null) seq.push([p, a]);
      }
      for (let i = 1; i < seq.length; i++) {
        const d1 = wrap(seq[i][1] - seq[i - 1][1]);
        assert.ok(Math.abs(d1) < 150, `${k}: the blade turns round in one frame at ${seq[i][0].toFixed(3)} (${seq[i - 1][1].toFixed(0)} to ${seq[i][1].toFixed(0)})`);
        if (i + 1 < seq.length) {
          const d2 = wrap(seq[i + 1][1] - seq[i][1]);
          assert.ok(!(Math.abs(d1) > 60 && Math.abs(d2) > 60 && Math.sign(d1) !== Math.sign(d2)), `${k}: the blade spikes out and back at ${seq[i][0].toFixed(3)} (${seq[i - 1][1].toFixed(0)}, ${seq[i][1].toFixed(0)}, ${seq[i + 1][1].toFixed(0)})`);
        }
      }
    }
  }
});

// 2026-12-03, the player: "the effects are not matching the sword hitbox pls find others and fix
// it ... make sure it never happens again". The blade the effects aim at is the blade as drawn
// (strikePose keeps the floor rule the drawing keeps), every Warrior blow's blade lies in its own hit
// box and never under the floor, and every blade effect is placed from the blade, not a set height.
test('every Warrior blow: its blade is where it is drawn, inside its hit box, never under the floor', async () => {
  const { strikePose } = await import('../src/render/hero.js');
  const { WR_KIT } = await import('../src/world/melee.js');
  const { createCharacter, wornGear } = await import('../src/core/character.js');
  const { makeEquip } = await import('../src/core/items.js');
  const c = createCharacter('W', {});
  c.equipment.weapon = makeEquip('sword_0', {});
  // (Comet Dive's blows land mid-dive, in the air, as tools/hitcheck.mjs fits them: no floor under
  // its blade. With the big sword, 2026-12-04, the floor rule lifted it out of its box here.)
  const AIR = new Set(['nair', 'air1', 'air2', 'fair', 'bair', 'uair', 'dair', 'wrcomet']);
  const H = 46;
  for (const [k, st] of Object.entries(WR_KIT())) {
    if (!st) continue;
    for (const s of st.strikes) {
      // (Not a shot: Sword Wave's blow is the wave it throws.)
      if (s.onLand || s.shot) continue;
      for (const dir of [1, -1]) {
        // (A skill plays at its written length, her own moves at 0.9 of it: world/melee.js playStep.)
        const pose = strikePose(c.appearance, wornGear(c), st.move, s.at, st.dur * (k.startsWith('wr') ? 1 : 0.9), dir, 1, { hit: (st.strikes[0]?.at ?? 0), aloft: AIR.has(k) });
        assert.ok(pose, `${k} has a blade`);
        const rear = s.rear ?? 6;
        const [x0, x1] = s.around ? [-s.reach, s.reach] : dir > 0 ? [-rear, s.reach - rear] : [rear - s.reach, rear];
        for (const [name, [x, y]] of [['tip', pose.tip], ['hand', pose.hand]]) {
          assert.ok(x >= x0 - 4 && x <= x1 + 4 && y >= -H / 2 - s.h / 2 + (s.dy ?? 0) - 4 && y <= -H / 2 + s.h / 2 + (s.dy ?? 0) + 4, `${k} (${dir}): its ${name} (${x.toFixed(0)}, ${y.toFixed(0)}) lies in its hit box`);
          if (!AIR.has(k)) assert.ok(y <= 1, `${k}: its ${name} stays above the floor (${y.toFixed(0)})`);
        }
      }
    }
  }
});

test('blade effects are placed from the blade: the thrust\'s lance leaves her hand, smears follow the swing, none under the floor', async () => {
  const { readFileSync } = await import('node:fs');
  const melee = readFileSync(new URL('../src/world/melee.js', import.meta.url), 'utf8');
  const effects = readFileSync(new URL('../src/render/effects.js', import.meta.url), 'utf8');
  // The thrust's lance from where the blade is (bladeAt), at its angle; never body-height.
  assert.ok(/kind: 'wrthrust', x: body\.x \+ \(at \?/.test(melee) && /ang: at\?\.angle/.test(melee), 'the lance comes from bladeAt');
  // The smears carry the move, so they're laid along the blade's own path (bladePath, strikePose).
  for (const kind of ['arc', 'pierce']) {
    const line = melee.split('\n').find((l) => l.includes(`kind: '${kind}'`) && l.includes('world.fx.push'));
    assert.ok(line && /move: s\.move/.test(line) && /aloft: !body\.onGround/.test(line), `${kind} follows the blade`);
  }
  const cut = effects.slice(effects.indexOf('function bladeCut('), effects.indexOf('function bladeCutFree('));
  assert.ok(cut.includes('f.aloft') && cut.includes('ctx.clip()') && cut.includes('f.by - cam.y'), 'a smear on the ground is clipped at the floor');
});

// 2026-12-03, the Z strings: a drawing with several blows (the cross cuts, the twin stab) re-times
// only its first onto the frame data; the rest keep the drawing's spacing. So the drawing's blows
// must sit exactly where the frame data puts them, or the blade would land its later blows early
// or late.
test('every Warrior drawing with several blows lands each on the frame its frame data gives', async () => {
  const { CONTACT } = await import('../src/render/moves.js');
  const { WR_KIT } = await import('../src/world/melee.js');
  let several = 0;
  for (const [k, st] of Object.entries(WR_KIT())) {
    if (!st?.strikes) continue;
    const timed = st.strikes.filter((s) => !s.onLand);
    const c = CONTACT[st.move];
    if (timed.length < 2) {
      assert.ok(!Array.isArray(c) || c.length === 1, `${k}: one blow, ${c?.length} drawn`);
      continue;
    }
    several++;
    assert.ok(Array.isArray(c) && c.length === timed.length, `${k}: ${timed.length} blows, the drawing lands ${Array.isArray(c) ? c.length : 1}`);
    const frames = st.dur * 54;
    for (let i = 1; i < c.length; i++) {
      const drawn = (c[i] - c[0]) * frames;
      const due = (timed[i].at - timed[0].at) * frames;
      assert.ok(Math.abs(drawn - due) < 0.5, `${k}: blow ${i + 1} drawn ${drawn.toFixed(1)} frames after the first, due ${due.toFixed(1)}`);
    }
  }
  assert.ok(several >= 2, 'the cross cuts and the twin stab are checked');
});

// 2026-12-03 (the player: "feels stiff", polishing the skills): Whirlwind's spin stopped with her
// facing away, and the frame after it ended she snapped round to the front. She turns to face away
// and back only mid-spin, under its smear.
test('every Warrior move turns her round only mid-spin, never in a frame of its own', async () => {
  const { moveAt } = await import('../src/render/moves.js');
  const { WR_KIT } = await import('../src/world/melee.js');
  for (const [k, st] of Object.entries(WR_KIT())) {
    if (!st?.strikes) continue;
    const frames = Math.max(8, Math.round(st.dur * 60));
    let prev = null;
    for (let i = 0; i <= frames; i++) {
      const m = moveAt(st.move, i / frames, st.dur, { weapon: 'sword', hit: (st.strikes[0]?.at ?? 0) });
      if (prev && Math.sign(m.turn ?? 1) !== Math.sign(prev.turn ?? 1)) assert.ok(m.trail && prev.trail, `${k}: she snaps round at frame ${i} of ${frames}, out of the spin`);
      prev = m;
    }
  }
});

// 2026-12-03, the player: "the spin is really not fitting the game, it can never look good", and
// "the ground smash effect needs to be gone". Seen side on, a flat spin can only flip the blade and
// her facing from one frame to the next. No Warrior move is drawn round her (`orbit`) or turns her
// away, bar the low sweep and the slide cut, no blow of hers hits all round with a flat spinning
// smear, and none cracks the floor or throws up a dust cloud.
test('no Warrior move spins her round, and none smashes the floor with a crack or dust', async () => {
  const { MOVES } = await import('../src/render/moves.js');
  const { WR_KIT } = await import('../src/world/melee.js');
  const { readFileSync } = await import('node:fs');
  for (const [k, st] of Object.entries(WR_KIT())) {
    if (!st?.strikes) continue;
    if (!['wrsweep', 'wrslide'].includes(st.move)) {
      for (let i = 0; i <= 200; i++) {
        const m = MOVES[st.move](i / 200, st.dur);
        assert.ok(!m.orbit && (m.turn ?? 1) > 0, `${k} (${st.move}) spins her round at ${i / 200}`);
      }
    }
    for (const s of st.strikes) {
      assert.ok(!(s.around && s.arc), `${k}: a flat spinning smear round her`);
      assert.ok(!s.crack && s.burst !== 'wrdust', `${k}: a floor crack or dust cloud`);
    }
  }
  const grab = readFileSync(new URL('../src/world/grab.js', import.meta.url), 'utf8');
  const world = readFileSync(new URL('../src/world/world.js', import.meta.url), 'utf8');
  assert.ok(!grab.includes("burst: 'wrdust'"), 'no dust cloud on her slam throws');
  const splat = world.slice(world.indexOf('if (m.splatAt != null'), world.indexOf('if (m.splatAt != null') + 400);
  assert.ok(!splat.includes('wrdust'), 'no dust cloud where a spiked monster hits the floor');
});
