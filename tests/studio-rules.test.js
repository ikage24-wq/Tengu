// The player's rules in Tengu Studio (docs/studio.md, "Rules"; data/studio/rules.js): every rule has the player's
// words and what it's about, and every check it names is a real one (the checker's, or the jitter meter and the
// drawing time, which live in their own tools).
import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES } from '../src/data/studio/rules.js';
import { CHECKS } from '../tools/studio/core/checks.js';

test("every rule has the player's words, and names real checks", () => {
  const known = new Set([...CHECKS.map((c) => c.id), 'jitter', 'speed']);
  const ids = new Set();
  for (const r of RULES) {
    assert.ok(r.id && !ids.has(r.id), `${r.id} is used once`);
    ids.add(r.id);
    assert.ok(r.said && r.about, `${r.id} says what the player asked for, and what it's about`);
    for (const c of r.checks ?? []) assert.ok(known.has(c), `${r.id}: ${c} is a real check`);
  }
});
