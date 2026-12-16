// Nothing drawn uses Math.random or the real clock (the rule book's "Placing" rule; engine upgrade 24, 2026-12-13).
// Drawings that scatter use render/drawrand.js (seeded, the same every run). KNOWN lists what still waits, with why;
// fix one, take it off; nothing new may join.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { drawRandom, resetDrawRandom } from '../src/render/drawrand.js';
import { undoSwaps } from '../tools/studio/phaseswap.mjs';

const ROOT = path.resolve(new URL('../src/render/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const KNOWN = new Map([
  // (open in other sessions: not touched in upgrade 24)
  ['particles.js', 'other session'],
  ['scene.js', 'other session'],
  ['monsters.js', 'other session'],
  // (on purpose: crops grow and the stall changes in real time)
  ['garden.js', 'real-time crops'],
  ['island.js', 'real-time crops'],
  // (timing its own painting, not drawing)
  ['pixel.js', 'paint timing'],
  ['bossart/kit.js', 'paint timing (paintAhead: 5 ms a frame)'],
  // (a moment stamped elsewhere on the real clock: needs the stamp moved to game time where it is set)
  ['town.js', 'gacha turn stamped in ui/gacha.js'],
  ['sproutvillage/index.js', 'gacha turn stamped in ui/gacha.js'],
  ['harbor/index.js', 'gacha turn stamped in ui/gacha.js'],
  ['coinbridge/index.js', 'gacha turn stamped in ui/gacha.js'],
  ['lanternlagoon/index.js', 'gacha turn stamped in ui/gacha.js'],
  ['gacha.js', 'default only: every caller passes its time'],
  ['furniture.js', 'set-down hop stamped where a piece is placed'],
  ['prologue.js', 'star cue stamped by the prologue'],
  ['cast.js', 'sail stamped by the cast'],
  ['effects.js', 'damage numbers eased on the real clock'],
]);
function files(dir, acc = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) files(p, acc);
    else if (p.endsWith('.js')) acc.push(p);
  }
  return acc;
}

test('drawRandom: numbers from 0 up to 1, evenly spread, the same sequence every run', () => {
  resetDrawRandom();
  const a = Array.from({ length: 20000 }, drawRandom);
  resetDrawRandom();
  const b = Array.from({ length: 20000 }, drawRandom);
  assert.deepEqual(a, b);
  assert.ok(a.every((v) => v >= 0 && v < 1));
  const mean = a.reduce((s, v) => s + v, 0) / a.length;
  assert.ok(Math.abs(mean - 0.5) < 0.01, `mean ${mean}`);
  const buckets = new Array(10).fill(0);
  for (const v of a) buckets[Math.floor(v * 10)]++;
  assert.ok(buckets.every((n) => n > 1800 && n < 2200), `buckets ${buckets}`);
});

test('no drawing uses Math.random or the real clock (except the known list, each with its reason)', () => {
  const bad = [];
  const seen = new Set();
  for (const f of files(ROOT)) {
    const rel = path.relative(ROOT, f).split(path.sep).join('/');
    // (comments blanked out)
    const src = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
    if (!/Math\.random\(|Date\.now\(|performance\.now\(/.test(src)) continue;
    if (KNOWN.has(rel)) seen.add(rel);
    else bad.push(rel);
  }
  assert.deepEqual(bad, [], 'a drawing uses Math.random or the real clock: use drawRandom (render/drawrand.js) or the time it is given');
  assert.deepEqual([...KNOWN.keys()].filter((k) => !seen.has(k)), [], 'fixed: take it off KNOWN');
});

test('the phase swap check writes the swaps back exactly', () => {
  const now = "import { phase } from './phase.js';\nimport { drawRandom } from './drawrand.js';\nconst a = Math.sin(phase(z, 'x:' + i, time, 0.8 + f(p, 2)) + k) * drawRandom();\n";
  const { text, swaps } = undoSwaps(now);
  assert.equal(text, 'const a = Math.sin(time * (0.8 + f(p, 2)) + k) * Math.random();\n');
  assert.equal(swaps, 2);
});
