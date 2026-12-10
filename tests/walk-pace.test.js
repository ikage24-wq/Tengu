// Monsters walk at their own pace (2026-11-25, after the Tanuki Picker sprinted everywhere: his short
// legs could only walk 17 px a second, he roamed at 54, so his gait ran flat out, high kicks and all;
// and drawn bigger than his rig, his planted feet slid). Checked for every monster on the blank
// bases' gait, drawn on a stand-in screen:
//   - at its own roaming speed it walks (it may run only faster, chasing);
//   - its steps come no quicker than about three a second each foot (no blur of legs);
//   - a rig drawn scaled up or down tells its gait so (`a.gaitScale`), so its feet keep still;
//   - marks over a rig's head (emotes, dizzy stars, z's) go by its drawn body, not its roomy box.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const { installFakeScreen, fakeCanvas } = await import('./support/fake-screen.js');
installFakeScreen();
const { ARTS } = await import('../src/render/mobs/index.js');
const { MOBS } = await import('../src/data/mobs.js');

// Walks a monster for two seconds at `speed` and returns what its gait did (null: not on the gait).
function walk(def, speed) {
  const rig = ARTS[def.art]?.rig;
  if (!rig) return null;
  const ctx = fakeCanvas(300, 300).getContext('2d');
  const m = { def, hp: def.hp, uid: 1, x: 0, y: 0, dir: 1, state: 'walk', attackAt: -99, gloatAt: -99, aggroUntil: 0, odo: 0, flash: 0, phase: 0 };
  const a = { t: 0, now: 0, dt: 1 / 20, mood: 'calm', moving: true, mo: {}, hurtAgo: 9, flip: false, flash: 0, alpha: 1 };
  for (let i = 0; i < 40; i++) {
    m.odo += speed / 20;
    a.t = a.now = i / 20;
    ctx.setTransform?.(1, 0, 0, 1, 150, 250);
    rig.draw(ctx, m, a);
    if (i === 0 && !a.gait) return null;
  }
  return a.gait;
}

const ON_GAIT = Object.values(MOBS)
  .filter((d) => d.speed > 0)
  .map((d) => [d, walk(d, d.speed)])
  .filter(([, g]) => g);

test('the gait check finds the monsters on the blank bases', () => {
  assert.ok(ON_GAIT.length >= 10, `only ${ON_GAIT.length} found`);
  assert.ok(ON_GAIT.some(([d]) => d.id === 'tanukipicker'));
});

test('at its own roaming speed a monster walks, never runs', () => {
  const bad = ON_GAIT.filter(([, g]) => g.run > 0.05).map(([d, g]) => `${d.id} (runs ${g.run.toFixed(2)} at ${d.speed})`);
  assert.deepEqual(bad, []);
});

test('no blur of legs: at most about three steps a second each foot', () => {
  const bad = ON_GAIT.filter(([, g]) => g.cadence > 3.2).map(([d, g]) => `${d.id} (${g.cadence.toFixed(2)} a second)`);
  assert.deepEqual(bad, []);
});

// Every rig drawn through a scale (ctx.scale(BIG, BIG) around its draw) passes the scale on.
function files(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : p.endsWith('.js') ? [p] : [];
  });
}
test('a rig drawn scaled tells its gait, so its planted feet never slide', () => {
  const bad = [];
  for (const f of files('src/render')) {
    const s = readFileSync(f, 'utf8');
    const re = /ctx\.scale\((\w+), \1\);\n((?:[^\n]*\n){0,3}?)\s*draw0\(ctx, m, a\)/g;
    for (const [, k, between] of s.matchAll(re)) if (!between.includes(`a.gaitScale = ${k}`)) bad.push(f);
  }
  assert.deepEqual(bad, []);
});

test('marks over a rig’s head go by its drawn body, not its box', () => {
  const s = readFileSync('src/render/monsters.js', 'utf8');
  assert.ok(s.includes('function rigTop('));
  assert.ok(!/y - s\.h \* sy/.test(s), 'a head mark still placed at the top of the box');
  assert.ok(!/\(s\.h \* sy\)/.test(s), 'a mark still sized or placed by the box');
});

// ---------- A walk that moves in step, and the new chibi pace (2026-12-09) ----------
// After the Yeti Cub's first walk ("the walk waddle is so clunky"): its body rocked to where it stood
// in the world, not to its own feet, so the waddle drifted in and out of step; and on its short legs
// it took quick little steps the gait had to stretch, rolling heel to toe like a grown-up's shoe on
// round paws. Each walker is strolled at its roaming speed and its body (the torso: its height, its
// sway and its tilt) and its near foot are followed:
//   - every walker with feet: the body's walk motion repeats with every stride, so it is tied to the
//     steps (keyed to the gait's phase, never to the world's x or the clock);
//   - every monster made from now on (not in BEFORE): calm steps (at most 2.2 strides a second), a
//     stride of its own long enough for its roaming speed (the gait never stretches it), and a soft
//     foot roll (at most 24 degrees from heel to toe); one that truly needs more (real shoes on long
//     legs) is named in OWN_PACE with its reason.
let SEEN = null;
globalThis.__tenguRig = { get: () => ({ seen: (o) => { SEEN = o; } }) };
const FPS = 30;
function stroll(def, speed) {
  const rig = ARTS[def.art]?.rig;
  const ctx = fakeCanvas(300, 300).getContext('2d');
  const m = { def, hp: def.hp, uid: 1, x: 0, y: 0, dir: 1, state: 'walk', attackAt: -99, gloatAt: -99, aggroUntil: 0, odo: 0, flash: 0, phase: 0 };
  const a = { t: 0, now: 0, dt: 1 / FPS, mood: 'calm', moving: true, mo: {}, hurtAgo: 9, flip: false, flash: 0, alpha: 1 };
  const deg = (M) => (Math.atan2(M[1], M[0]) * 180) / Math.PI;
  const rec = { y: [], x: [], tilt: [], foot: [] };
  for (let i = 0; i < FPS * 5; i++) {
    m.odo += speed / FPS;
    m.x += speed / FPS;
    a.t = a.now = i / FPS;
    ctx.setTransform?.(1, 0, 0, 1, 150, 250);
    SEEN = null;
    rig.draw(ctx, m, a);
    if (i < FPS * 2 || !SEEN) continue;
    const has = (n) => SEEN.spec.byName[n];
    const T = has('torso') ? SEEN.matOf('torso') : null;
    if (T) rec.y.push(T[5]), rec.x.push(T[4]), rec.tilt.push(deg(T));
    if (has('footN')) rec.foot.push(deg(SEEN.matOf('footN')));
  }
  SEEN = null;
  return { gait: a.gait, rec };
}
// How far a signal is from repeating one stride later, against its own spread (0: in step; about 1
// and up: no tie to the steps at all). Too small a motion to see (under 0.3) is left out.
function offStep(sig, period) {
  const lag = period * FPS;
  const n = Math.floor(sig.length - lag - 1);
  if (n < FPS || sig.length < 2) return null;
  const mu = sig.reduce((s, v) => s + v, 0) / sig.length;
  const sd = Math.sqrt(sig.reduce((s, v) => s + (v - mu) ** 2, 0) / sig.length);
  if (sd < 0.3) return null;
  let r = 0;
  for (let i = 0; i < n; i++) {
    const j = i + lag;
    const later = sig[Math.floor(j)] + (sig[Math.ceil(j)] - sig[Math.floor(j)]) * (j - Math.floor(j));
    r += (later - sig[i]) ** 2;
  }
  return Math.sqrt(r / n) / Math.SQRT2 / sd;
}
const STROLLS = ON_GAIT.map(([d]) => [d, stroll(d, d.speed)]);

// (walkers whose own motion is not stepping, though they have feet)
const NOT_STEPPING = {
  marionetta: 'hangs from her strings and is swung by them, her feet only dangling',
  ermine: 'surfs on its scarf, its feet planted on the board: it never steps',
  yukionna: 'a snow spirit gliding on her mist, her feet hidden under her kimono: she never steps, her float is her own',
};
test('a walk moves in step: the body’s walk motion repeats with every stride', () => {
  const bad = [];
  for (const [d, { gait, rec }] of STROLLS) {
    if (!rec.foot.length || NOT_STEPPING[d.id]) continue;
    for (const k of ['y', 'x', 'tilt']) {
      const off = offStep(rec[k], 1 / gait.cadence);
      if (off != null && off > 0.35) bad.push(`${d.id} (its ${k} ${off.toFixed(2)} off its steps)`);
    }
  }
  assert.deepEqual(bad, []);
});

// Every walker made before this rule, each walked and seen by the player on its own.
const BEFORE = new Set(`macgoblin leafling redpanda mosstort puddlekid boneknight crystalslime tanukipicker kettletanuki
  lantertanuki lamia lamiatrainee saunalamia lamiamanager tansy chanterelle nightquill alder gnarlroot porcelaindoll
  candlebride topiarydryad lanternghost teahatter pumpkinbutler waltzrondo waltzminuet velvet marigold octoscholar abyssia
  coralie musicballerina tindrummer jackbox marionette teddystrong balloonseller leonie marionetta gearheart cometcourier
  nebulawitch meteorgolem geminighosts folio eclipsesol eclipseluna astraea gummybear cottoncandy lollipopwitch peppermint
  toffee gretel bonbon understudy primadonna mugboss noodledragon monday gunner barnacleknight harpist gale matriarch
  whalestorm crystalking nightking alarm grandkettle ophidia`.split(/\s+/));
const OWN_PACE = { ermine: 'surfs on its scarf board: no steps, no stride' };
test('a new monster walks the chibi way: calm steps, its own stride, a soft foot roll', () => {
  const fresh = STROLLS.filter(([d]) => !BEFORE.has(d.id) && !OWN_PACE[d.id]);
  assert.ok(fresh.some(([d]) => d.id === 'yeticub'), 'the Yeti Cub is checked');
  const bad = [];
  for (const [d, { gait, rec }] of fresh) {
    if (gait.cadence > 2.2) bad.push(`${d.id} (${gait.cadence.toFixed(2)} strides a second)`);
    if ((gait.k ?? 1) > 1.05) bad.push(`${d.id} (its stride stretched ${gait.k.toFixed(2)}x: too short for its speed)`);
    const roll = rec.foot.length ? Math.max(...rec.foot) - Math.min(...rec.foot) : 0;
    if (roll > 24) bad.push(`${d.id} (feet roll ${roll.toFixed(0)} degrees heel to toe)`);
  }
  assert.deepEqual(bad, []);
});
