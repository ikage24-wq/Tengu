// Bosses have full super armor (2026-11-29, the player on Lady Chanterelle: "hitting her shakes her a lot, all
// bosses should have super armor", then "no bosses should never stagger"). A party's blows only light a boss
// up: no flinch, no jolt of her springs and loose parts, no hurt face, no stagger, no hit-stop shudder.
// Each living boss is drawn through eight seconds of fight idle twice, once untouched and once hit four
// times a second: the engine must never pass a hit on to its rig (render/monsters.js mo.hitT / mo.stagT),
// and the props the Hollow bosses hold (render/bossart/held.js) must not move by a hair.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { MOBS } = await import('../src/data/mobs.js');
const { drawMonster } = await import('../src/render/monsters.js');
const { ARTS } = await import('../src/render/mobs/index.js');
const { INFO } = await import('../src/render/mobs/hollowfolk.js');
const { setHd, gfx, nextFrame } = await import('../src/render/pixel.js');
setHd(true, 2);
gfx.noBudget = true;

const defOf = (id) => MOBS[id] ?? { id, art: id, name: id, hp: 10000, w: INFO[id].w, h: INFO[id].h, boss: true, speed: 30, fight: { every: 2, reach: 40, windup: 0.5 } };
function play(def, hits) {
  const m = { def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: 1, age: 9, dying: 0, uid: 4242, aggroUntil: 0, attackAt: -99, gloatAt: -99, windup: 0, fightTest: true };
  const grips = [];
  let t = 3;
  for (let f = 0; f < 60 * 8; f++) {
    t += 1 / 60;
    if (hits && t > 4 && Math.round(t * 60) % 15 === 0) m.flash = 0.12;
    else m.flash = Math.max(0, m.flash - 1 / 60);
    nextFrame?.();
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 400, 600);
    if (m.motion) m.motion.held = {};
    drawMonster(ctx, m, 0, 0, t, t);
    grips.push(Object.values(m.motion?.held ?? {}).map((h) => [h.grip.x, h.grip.y, h.tip.x, h.tip.y]));
  }
  return { m, grips };
}

test('a living boss never flinches, jolts or staggers when hit: blows only light it up', { timeout: 240000 }, () => {
  const ids = [...Object.values(MOBS).filter((d) => d.boss && ARTS[d.art]?.rig).map((d) => d.id), 'nightquill', 'alder'];
  assert.ok(ids.length >= 10, 'expected the rigged bosses');
  const bad = [];
  for (const id of ids) {
    const def = defOf(id);
    const { m } = play(def, true);
    if (m.motion.hitT !== -9 || m.motion.stagT != null) bad.push(`${id}: a blow reached its rig (hitT ${m.motion.hitT}, stagT ${m.motion.stagT})`);
  }
  assert.deepEqual(bad, []);
});

test("the Hollow bosses' held props don't move by a hair when they're hit", { timeout: 120000 }, () => {
  for (const id of ['chanterelle', 'nightquill', 'alder']) {
    const def = defOf(id);
    const a = play(def, false).grips;
    const b = play(def, true).grips;
    let worst = 0;
    for (let f = 0; f < a.length; f++) for (let i = 0; i < Math.min(a[f].length, b[f].length); i++) for (let k = 0; k < 4; k++) worst = Math.max(worst, Math.abs(a[f][i][k] - b[f][i][k]));
    assert.ok(worst < 0.01, `${id}: hits moved what she holds ${worst.toFixed(2)} px`);
  }
});

test('the hit-stop shudder skips a living boss', () => {
  const src = readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  assert.match(src, /const struck = world\.hitstop > 0 && m\.flash > 0 && !\(m\.def\.boss && m\.hp > 0\);/);
});
