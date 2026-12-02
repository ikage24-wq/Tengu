// Every person's own talk look (ui/talkskin.js; the player, 2026-12-02: "make sure text never goes out of the bubble or
// name tag, make a check for it"). Measured with a stand-in that is a little wider than the real lettering, so a word
// that fits here fits in the game: every name sits inside its tag, every name and title inside the chat window's
// header, and every line the townspeople can say inside its bubble, which itself stays narrow enough for the screen.
// Also: nobody is left on a bare default look.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NPCS } from '../src/data/npcs.js';
import { SKINS, ADV_SKINS, skinFor, folkSkin, advSkin, tagLayout, headerLayout, bubbleLayout } from '../src/ui/talkskin.js';
import { ADVENTURERS } from '../src/data/adventurers.js';
import * as ADV_LINES from '../src/data/adventurer-lines.js';
import { JOBS } from '../src/data/jobs.js';
import { TOPICS, PAIRS, MUTTER, TO_YOU } from '../src/data/townlife/lines.js';
import { VOICES, GOSSIP, MORE_TOPICS } from '../src/data/townlife/voices.js';
import { TOWNSFOLK } from '../src/data/townsfolk.js';

// a generous stand-in for the real fonts: capitals and wide letters wider, the script and display fonts wider still
const measure = (s, f) => {
  const size = Number(/([\d.]+)px/.exec(f)[1]);
  const k = (/Cherry Swash|Parisienne|Alegreya/.test(f) ? 1.08 : 1) * 1.26; // (1.26: checked 2026-12-02 against the real fonts, which were up to 1.24x the plain stand-in)
  let w = 0;
  for (const ch of String(s)) w += (ch === ' ' ? 0.3 : /[A-Z0-9MWmw@%&]/.test(ch) ? 0.78 : /[il.,'!:;|]/.test(ch) ? 0.32 : 0.58) * size * k;
  return w;
};
const strings = (v, out = []) => {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out));
  return out;
};
// the longest names the {...} blanks can take
const LONG = 'Malvina Grimsworth';
const fill = (s) => s.replace(/\{[a-z]+\}/g, LONG);
const LINES = [...new Set([TOPICS, PAIRS, MUTTER, TO_YOU, VOICES, GOSSIP, MORE_TOPICS, ...Object.values(ADV_LINES)].flatMap((p) => strings(p)).map(fill))];
const everyone = () => {
  const skins = Object.keys(NPCS).map((id) => [id, skinFor(id)]);
  for (const folk of Object.values(TOWNSFOLK)) for (const p of folk) skins.push([p.id, folkSkin(p.id, p.look?.outfitColor)]);
  for (const a of ADVENTURERS) skins.push([a.id, advSkin(a.id)]);
  return skins;
};

test('every name fits inside its own name tag', () => {
  for (const [id, skin] of Object.keys(NPCS).map((id) => [id, skinFor(id)])) {
    const L = tagLayout(measure, skin, NPCS[id].name);
    assert.ok(L.lead + L.textW + L.tail <= L.w + 0.01, `${id}: "${NPCS[id].name}" runs out of its tag`);
    assert.ok(L.size >= 6.5, `${id}: name lettering shrunk too small`);
  }
});

test('every name and title fit the chat window header, the name never cut', () => {
  for (const [id, n] of Object.entries(NPCS)) {
    const T = headerLayout(measure, skinFor(id), n.name, n.title, 286);
    assert.ok(T.w <= 286, `${id}: header ${T.w.toFixed(1)} wider than the window`);
    if (SKINS[id]) assert.equal(T.title, n.title ?? '', `${id}: title cut`);
  }
});

test('every line the townspeople can say stays inside its bubble', () => {
  assert.ok(LINES.length > 300, `only ${LINES.length} lines found`);
  const seen = new Set();
  for (const [id, skin] of everyone()) {
    const key = `${skin.body}|${skin.bodyStyle ?? ''}|${skin.paper}`;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const line of LINES) {
      const L = bubbleLayout(measure, skin, line, { max: 110 });
      for (const l of L.lines) assert.ok(measure(l, L.font) <= 110 + 0.01, `${id}: "${l}" wider than its bubble`);
      assert.ok(L.w >= L.textW + 14 - 0.01, `${id}: bubble narrower than its words: "${line}"`);
      assert.ok(L.h >= L.lines.length * L.lh + 8 - 0.01, `${id}: bubble shorter than its lines: "${line}"`);
      assert.ok(L.w <= 128, `${id}: bubble too wide for the screen: "${line}"`);
      assert.equal(L.lines.join(' ').replaceAll('- ', '').replaceAll('-', ''), line.replaceAll('-', ''), `${id}: words lost wrapping "${line}"`);
    }
  }
});

test('every adventurer has their own look, and their tag and talk window header fit', () => {
  const longestJob = Object.values(JOBS).reduce((a, j) => (j.name.length > a.length ? j.name : a), '');
  for (const a of ADVENTURERS) {
    assert.ok(ADV_SKINS[a.id], `${a.id} has no look of their own`);
    const L = tagLayout(measure, advSkin(a.id), `Lv50 ${a.name}`, 7.5);
    assert.ok(L.lead + L.textW + L.tail <= L.w + 0.01, `${a.id}: tag too small`);
    assert.ok(L.w <= 110, `${a.id}: tag ${L.w} too wide over their head`);
    const T = headerLayout(measure, advSkin(a.id), a.name, `Guild Veteran · Lv 50 ${longestJob}`, 286);
    assert.ok(T.w <= 286, `${a.id}: header too wide`);
  }
  const papers = new Set(Object.values(ADV_SKINS).map((k) => k.paper));
  assert.ok(papers.size >= 14, `only ${papers.size} different papers across the sixteen`);
});

test('a word too long for a line is broken, never left hanging out', () => {
  const L = bubbleLayout(measure, skinFor('mira'), 'Supercalifragilisticexpialidociouslylonglonglong word');
  for (const l of L.lines) assert.ok(measure(l, L.font) <= 118 + 0.01);
});

test('nobody is on a bare default look', () => {
  for (const [id, skin] of everyone()) {
    assert.ok(skin.paper && skin.motif && skin.font && skin.pal?.ink, `${id}: missing a part of their look`);
  }
  for (const id of ['mira', 'malvina', 'kestrel', 'lulu', 'pip', 'posy', 'clover']) assert.ok(SKINS[id], `${id} should have a hand-picked look`);
});
