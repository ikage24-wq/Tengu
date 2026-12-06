// No screen shake, view kick or quake in fights (the player 2026-12-04): the world code pushes no
// shake or kick cue, and no fight cue moves the camera when the renderer takes it in. Cutscenes
// (the director) and gathering (render/life.js) still shake through their own calls. And no slow
// motion, camera punch-in, full-screen flash or screen tint either (the player 2026-12-06).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWorld } from '../src/world/world.js';
import { createParticles, absorbJuice, shakeOffset } from '../src/render/particles.js';
import { settings } from '../src/core/settings.js';
import { makeBotCharacter } from '../src/world/bots.js';

const filesIn = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? filesIn(p) : p.endsWith('.js') ? [p] : [];
});

test('the world code pushes no shake or view-kick cue', () => {
  const bad = filesIn(fileURLToPath(new URL('../src/world', import.meta.url))).filter((f) => /type:\s*'(shake|kick)'/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(bad, []);
});

test('no fight cue shakes or kicks the view', () => {
  const was = settings.screenShake;
  settings.screenShake = 'full';
  try {
    for (const job of ['warrior', 'tidemage', 'sunfeather', 'eclipse']) {
      let n = 7;
      const rng = () => ((n = (n * 16807) % 2147483647) / 2147483647);
      const world = createWorld(makeBotCharacter(rng, { name: 'T', level: 30, jobs: [job] }));
      world.juice = [
        { type: 'hit', x: 50, y: 50, dir: 1, crit: true },
        { type: 'kill', x: 50, y: 50, w: 20, h: 20, boss: true },
        { type: 'hurt', x: 50, y: 50 },
        { type: 'stomp', x: 50, y: 50, dir: 1, big: true },
        { type: 'slam', x: 50, y: 50, range: 60 },
        { type: 'slam', x: 50, y: 50, range: 60, mob: true },
        { type: 'oniimpact', x: 50, y: 50, big: true },
        { type: 'shake', mag: 6, dur: 0.5 },
        { type: 'kick', x: 0, y: 4 },
      ];
      const fx = createParticles();
      absorbJuice(fx, world);
      assert.equal(fx.trauma, 0, `${job}: a fight cue shook the view`);
      assert.deepEqual(shakeOffset(fx, 1.3).map(Math.abs), [0, 0], `${job}: the view moved`);
      assert.ok(!(world.slowmo > 0), `${job}: a fight cue slowed the world`);
      assert.deepEqual(fx.list.filter((p) => p.shape === 'screenflash'), [], `${job}: a fight cue washed the screen`);
    }
  } finally {
    settings.screenShake = was;
  }
});

test('nothing in the game slows the world, punches the camera in, or washes the whole screen in a fight', () => {
  const src = filesIn(fileURLToPath(new URL('../src', import.meta.url))).filter((f) => !/fx-sheets|library/.test(f));
  const bad = src.filter((f) => /\bslowmo\b|zoomPunch|punchZoom|shape: 'screenflash'|kind: 'tint'/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(bad, []);
});
