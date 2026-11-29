// No animation races as a cast goes on (2026-11-29, the player on Lady Chanterelle's Tsk, Tsk! and Good
// Mushroom, Bad Mushroom: "play way to fast the gas i mean animation error"). A wobble or swirl written as
// `Math.sin(time * (8 + p * 10))`, its speed growing with the cast's progress `p`, multiplies that progress
// by the game's clock, hundreds of seconds in: as p creeps up the phase leaps, dozens of turns a second,
// a blur. A speed-up eases in instead: `time * 8 + 10 * p * p * dur * 0.5` (the speed rising from 8 to 18
// over the warning, never more). This scans the drawing code for the racing form.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../src/render/', import.meta.url));
function filesUnder(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...filesUnder(p));
    else if (name.endsWith('.js')) out.push(p);
  }
  return out;
}
// A clock (time, t, now, a.t) times a bracket holding something that grows through a cast or a move
// (p, u, e, late, early, cu, ccu, fw, cw, prog, prog), or a sin-of-speed helper sw(... u * ...).
const CLOCK = /\b(?:time|t|now|a\.t)\s*\*\s*\(([^()]*)\)/g;
const GROWS = /\b(?:p|u|e|late|early|cu|ccu|fw|cw|prog)\s*\*/;
const SW = /\bsw\(([^()]*)\)/g;

test("no animation's speed is the clock times a cast's progress (it races late in the cast)", () => {
  const bad = [];
  for (const file of filesUnder(ROOT)) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      if (/^\s*\/\//.test(line)) return;
      for (const m of line.matchAll(CLOCK)) if (GROWS.test(m[1])) bad.push(`${file.slice(ROOT.length)}:${i + 1}: ${m[0]}`);
      for (const m of line.matchAll(SW)) if (GROWS.test(m[1])) bad.push(`${file.slice(ROOT.length)}:${i + 1}: ${m[0]}`);
    });
  }
  assert.deepEqual(bad, [], `ease a speed-up in instead (time * a + b * p * p * dur * 0.5):\n  ${bad.join('\n  ')}`);
});
