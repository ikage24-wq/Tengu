// Never multiply the clock by a speed that changes (2026-12-02, Mossy Woods' weeping willow: its tears fell at
// `time * (0.35 + sob * 0.4)`; the clock is a big number, so each little change in the sob moved every tear by a long
// way, and they jumped about). Something whose speed changes carries its own phase forward instead:
// `phase += dt * speed` (render/woods/index.js willowStep). A speed fixed per item (an index, a hash, a seed) is fine.
// This scans every drawing for `time * ( ... )` and fails on any name in the speed that isn't one of those.
// KNOWN lists the places found that day, waiting to be fixed: fix one, take it off; nothing new may join it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('../src/render/', import.meta.url);
// names that are fixed per item in every place they're used (checked by hand 2026-12-02)
const STEADY = new Set(['i', 'j', 'k', 'h', 'f', 'r', 'row', 'hs', 'par', 'seed', 'rarity', 't', 's_index']);
// file:name pairs fixed per item where a short name could mean either (checked by hand)
const STEADY_AT = new Set(['courseart.js:s', 'lagoon.js:t', 'assets/index.js:a.fps', 'garden-weather.js:near',
  // (each gleam's, wave row's or cloud's own place in its list: checked 2026-12-16)
  'coinbridge/back.js:a', 'harbor/back.js:a', 'dawnbeach/back.js:d', 'sunnydock/back.js:d']);
// (2026-12-13, engine upgrade 24: the rest now carry their phase forward, render/phase.js. These two wait because
// their drawing has nothing steady to keep its phase on: the cheer squad's flag is drawn through the pose with no
// one's name, and a cage is drawn by scene.js with a clock shifted per cage.)
const KNOWN = new Set(['courseart.js:brisk', 'dungeon.js:freeing']);

function speedsIn(code) {
  // (comments blanked out, their lines kept)
  const src = code.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
  const out = [];
  const re = /\btime\s*\*\s*\(/g;
  let m;
  while ((m = re.exec(src))) {
    let i = m.index + m[0].length;
    let depth = 1;
    while (depth && i < src.length) {
      if (src[i] === '(') depth++;
      else if (src[i] === ')') depth--;
      i++;
    }
    const e = src.slice(m.index + m[0].length, i - 1).replace(/\b(hash|h01|hashOf)\s*\([^()]*\)/g, '0').replace(/Math\.\w+/g, '').replace(/\b\d+(\.\d+)?\b/g, '');
    for (const id of e.match(/[A-Za-z_$][\w$.]*/g) ?? []) out.push({ id, line: src.slice(0, m.index).split('\n').length });
  }
  return out;
}
function files(dir, acc = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) files(p, acc);
    else if (p.endsWith('.js')) acc.push(p);
  }
  return acc;
}

test('no drawing multiplies the clock by a speed that changes (carry a phase forward instead)', () => {
  const root = path.resolve(new URL(ROOT).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  const seen = new Set();
  const bad = [];
  for (const f of files(root)) {
    const rel = path.relative(root, f).split(path.sep).join('/');
    for (const { id, line } of speedsIn(fs.readFileSync(f, 'utf8'))) {
      if (STEADY.has(id) || STEADY_AT.has(`${rel}:${id}`)) continue;
      const key = `${rel}:${id}`;
      if (KNOWN.has(key)) {
        seen.add(key);
        continue;
      }
      bad.push(`${rel}:${line} time * (... ${id} ...)`);
    }
  }
  assert.deepEqual(bad, [], 'a speed that may change multiplies the clock: carry a phase forward (phase += dt * speed)');
  assert.deepEqual([...KNOWN].filter((k) => !seen.has(k)), [], 'fixed: take it off KNOWN');
});
