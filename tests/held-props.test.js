// Held things point the right way (2026-11-29, the player, on Lady Chanterelle holding her trowel blade-back
// toward her own face through her whole fight: "How did u not catch this? can u add a check to always find
// these erros"). Each boss's props mark where they're gripped and where their working end is as they're drawn
// (render/bossart/held.js heldMark). This plays each boss, facing either way, through its idle, walk, fight
// idle, basic attack and every cast pose, and fails on any frame where:
//   a 'point' prop (a blade, a tool) has its working end back toward her instead of out ahead;
//   an 'up' prop (a staff, a held-up find) has its far end below her hand;
//   a 'hang' prop (a basket, a lantern) hangs up instead of down;
// or on a prop listed here that never marks itself (a new prop must be marked, and listed).
// Add each boss here as it is remade, with its props and its cast poses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { MOBS } = await import('../src/data/mobs.js');
const { drawMonster } = await import('../src/render/monsters.js');
const { INFO } = await import('../src/render/mobs/hollowfolk.js');
const { setHd, gfx, nextFrame } = await import('../src/render/pixel.js');
setHd(true, 2);
gfx.noBudget = true;

const BOSSES = {
  chanterelle: { props: ['trowel', 'trug', 'mushroom'], casts: ['jab', 'tsk', 'tsk3', 'shake', 'sniff', 'judge', 'tip', 'stamp', 'dust'] },
  nightquill: { props: ['staff', 'lantern'], casts: [] },
  alder: { props: ['heartSeed'], casts: [] },
  fubuki: { props: ['sceptre'], attacks: ['sceptreTap', 'nailFlick'], casts: ['entrance', 'hmph', 'door', 'sunbeam', 'tap', 'guest', 'shoulder', 'cones', 'season', 'warm', 'hmph2'] },
};
// How far off its way a prop may lean before it counts as pointing wrong: a 'point' prop may aim down or up
// at the floor or the sky, never back past straight down/up toward her (its ahead-share under -0.3).
const LEAN = 0.3;

function defOf(id) {
  if (MOBS[id]) return MOBS[id];
  const info = INFO[id];
  return { id, art: id, name: info.name, hp: 10000, w: info.w, h: info.h, boss: true, speed: 30, fight: { every: 2, reach: 40, windup: 0.5 } };
}
const ctxOf = () => {
  const c = document.createElement('canvas');
  c.width = 800;
  c.height = 800;
  return c.getContext('2d');
};
// The states each boss is played through: [label, seconds, set(m, t)].
function statesOf(spec) {
  const S = [
    ['idle', 12, (m) => Object.assign(m, { state: 'idle', fightTest: false, castTest: null })],
    ['walk', 3, (m) => Object.assign(m, { state: 'walk', fightTest: false, castTest: null })],
    ['fight idle', 6, (m) => Object.assign(m, { state: 'idle', fightTest: true, castTest: null })],
    ['wind-up', 1, (m) => Object.assign(m, { state: 'idle', fightTest: true, windup: 0.4 })],
    ['strike', 1.2, (m, t, t0) => Object.assign(m, { state: 'idle', fightTest: true, windup: 0, attackAt: t0 })],
  ];
  // (a boss with several basic attacks in turn: each one's wind-up and blow, m.atkTest)
  for (const k of spec.attacks ?? []) {
    S.push([`${k} wind-up`, 1, (m) => Object.assign(m, { state: 'idle', fightTest: true, windup: 0.4, atkTest: k, castTest: null })]);
    S.push([`${k} strike`, 1.2, (m, t, t0) => Object.assign(m, { state: 'idle', fightTest: true, windup: 0, attackAt: t0, atkTest: k })]);
  }
  for (const c of spec.casts) S.push([`cast ${c}`, 4, (m) => Object.assign(m, { state: 'idle', fightTest: true, windup: 0, atkTest: null, castTest: c })]);
  return S;
}

for (const [id, spec] of Object.entries(BOSSES)) {
  test(`${id}: what she holds points the right way, through every pose, facing either way`, { timeout: 120000 }, () => {
    const def = defOf(id);
    const marked = new Set();
    const wrong = [];
    for (const dir of [1, -1]) {
      const m = { def, x: 0, y: 0, hp: def.hp, dir, state: 'idle', flash: 0, stagger: 0, phase: 1, age: 9, dying: 0, uid: 4242, aggroUntil: 0, attackAt: -99, gloatAt: -99, windup: 0 };
      let t = 3;
      for (const [label, secs, set] of statesOf(spec)) {
        const t0 = t;
        for (let f = 0; f < secs * 60; f++) {
          t += 1 / 60;
          set(m, t, t0);
          nextFrame?.();
          const ctx = ctxOf();
          ctx.setTransform(1, 0, 0, 1, 400, 600);
          if (m.motion) m.motion.held = {};
          drawMonster(ctx, m, 0, 0, t, t);
          // (judged once the pose has eased in: after the first half second of each state)
          if (t - t0 < 0.5) continue;
          for (const [name, h] of Object.entries(m.motion?.held ?? {})) {
            marked.add(name);
            const dx = h.tip.x - h.grip.x;
            const dy = h.tip.y - h.grip.y;
            const len = Math.hypot(dx, dy) || 1;
            const ahead = (dx * dir) / len;
            const bad = h.kind === 'point' ? ahead < -LEAN : h.kind === 'up' ? dy / len > -0.2 : h.kind === 'hang' ? dy / len < 0.2 : false;
            if (bad && wrong.length < 6) wrong.push(`${name} (${h.kind}) facing ${dir > 0 ? 'right' : 'left'}, ${label} at ${(t - t0).toFixed(2)} s: grip (${h.grip.x.toFixed(0)}, ${h.grip.y.toFixed(0)}) → end (${h.tip.x.toFixed(0)}, ${h.tip.y.toFixed(0)})`);
          }
        }
      }
    }
    for (const p of spec.props) assert.ok(marked.has(p), `${id}: '${p}' never marked itself (heldMark in its drawing), so its direction can't be checked`);
    assert.deepEqual(wrong, [], `${id}: something held points the wrong way:\n  ${wrong.join('\n  ')}`);
  });
}
