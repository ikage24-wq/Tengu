// Every line the player reads (Tengu Studio's Text tool; tools/studio/core/texts.js): gathered from every source,
// and nothing a read-through must catch (placeholders left in, spaces doubled, a close-up line too long for its
// panel) anywhere in the game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gatherTexts, textIssues } from '../tools/studio/core/texts.js';

test('every line the player reads is gathered, and none has a slip a read-through must catch', () => {
  const all = gatherTexts();
  assert.ok(all.length > 3000, `${all.length} lines gathered`);
  for (const source of ['Scenes', 'Quests', 'Townsfolk', 'Items', 'Monsters', 'Maps']) assert.ok(all.some((t) => t.source === source), `${source} gathered`);
  const caught = all.map((t) => [t, textIssues(t).filter((i) => i.sev !== 'info')]).filter(([, is]) => is.length);
  assert.deepEqual(caught.map(([t, is]) => `${t.source} ${t.path}: ${is.map((i) => i.msg).join('; ')}`), []);
  assert.deepEqual(textIssues({ text: 'A TODO here.', kind: 'line', key: 'text' }).map((i) => i.sev), ['bad']);
});
