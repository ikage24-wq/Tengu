// Every line the player reads, gathered from the game's data (scenes, quests, townsfolk and shopkeepers, the
// sweethearts, the adventurers' chatter, the Mochi diary, items, skills, jobs, monsters, maps), each with where it
// lives, and checked for the slips a read-through catches: spaces doubled or left at an end, a word said twice, a
// sentence left without its stop, a close-up line too long for its panel, a line too long for the talk box,
// placeholder words. Pure data (nothing drawn): the studio's Text tool shows it; it runs as a test too.
import { SCENES } from '../../../src/data/story.js';
import { QUESTS } from '../../../src/data/quests.js';
import { NPCS } from '../../../src/data/npcs.js';
import { ITEMS } from '../../../src/data/items.js';
import { MOBS } from '../../../src/data/mobs.js';
import { MAPS } from '../../../src/data/maps.js';
import { SKILLS } from '../../../src/data/skills.js';
import { JOBS } from '../../../src/data/jobs.js';
import { SWEETHEARTS } from '../../../src/data/sweethearts.js';
import { TOWNSFOLK } from '../../../src/data/townsfolk.js';
import { LINES as ADVENTURER_LINES, COMMON, FIGHT, FIGHT_COMMON } from '../../../src/data/adventurer-lines.js';
import { LINES as DIARY } from '../../../src/data/mochi-diary.js';

// The keys whose strings a player reads, and the kind of line each is.
const KEYS = { text: 'line', line: 'line', greeting: 'line', say: 'line', lines: 'line', thanks: 'line', done: 'line', bye: 'line', intro: 'line', talk: 'line', title: 'name', sub: 'line', name: 'name', desc: 'line', description: 'line', hint: 'line', label: 'name', card: 'line' };
const SOURCES = [
  ['Scenes', SCENES],
  ['Quests', QUESTS],
  ['Townsfolk', NPCS],
  ['Townsfolk', TOWNSFOLK],
  ['Sweethearts', SWEETHEARTS],
  ['Adventurers', { ADVENTURER_LINES, COMMON, FIGHT, FIGHT_COMMON }],
  ['Mochi diary', DIARY],
  ['Items', ITEMS],
  ['Skills', SKILLS],
  ['Jobs', JOBS],
  ['Monsters', MOBS],
  ['Maps', MAPS],
];
const looksLikeWords = (s) => /[a-z]{2,}/i.test(s) && !/^#[0-9a-f]{3,8}$/i.test(s) && !/^[a-z0-9_]+$/.test(s);

// [{ source, path, key, kind, text, scene, step }] (scene lines know their scene and step, to open them).
export function gatherTexts() {
  const out = [];
  const seen = new Set();
  const walk = (source, v, path, key, depth, where) => {
    if (depth > 7 || v == null) return;
    if (typeof v === 'string') {
      const kind = KEYS[key];
      if (!kind || !looksLikeWords(v)) return;
      const id = `${source}|${path}`;
      if (seen.has(id)) return;
      seen.add(id);
      out.push({ source, path, key, kind, text: v, ...where });
      return;
    }
    if (typeof v !== 'object') return;
    if (Array.isArray(v)) {
      v.forEach((x, i) => walk(source, x, `${path}[${i}]`, typeof x === 'string' && KEYS[key] ? key : key, depth + 1, where));
      return;
    }
    for (const [k, x] of Object.entries(v)) {
      if (k.startsWith('_') || typeof x === 'function') continue;
      walk(source, x, path ? `${path}.${k}` : k, k, depth + 1, where);
    }
  };
  for (const [source, table] of SOURCES) {
    if (!table) continue;
    for (const [id, entry] of Object.entries(table)) {
      if (source === 'Scenes') {
        if (id.includes('~') || !Array.isArray(entry)) continue;
        entry.forEach((st, i) => walk(source, st, `${id}[${i}]`, null, 1, { scene: id, step: i }));
        continue;
      }
      // (a table of plain lines: each line is read as it is)
      if (typeof entry === 'string') walk(source, entry, id, 'text', 1, {});
      else if (Array.isArray(entry) && entry.every((x) => typeof x === 'string')) entry.forEach((x, i) => walk(source, x, `${id}[${i}]`, 'text', 1, {}));
      else walk(source, entry, id, null, 1, {});
    }
  }
  return out;
}

// What a read-through would catch in one line: [{ sev, msg }].
export function textIssues(t) {
  const s = t.text;
  const out = [];
  // (spaced round a separator, like "Rank {grade}  ·  {time}", on purpose)
  if (/ {2,}/.test(s.replace(/ +· +/g, ' · '))) out.push({ sev: 'warn', msg: 'two spaces together' });
  if (s !== s.trim()) out.push({ sev: 'warn', msg: 'a space at an end' });
  const twice = s.match(/\b([A-Za-z]{2,})\s+\1\b/i);
  // (said twice on purpose is the characters' own voice: "Hot hot hot!"; noted, never a warning)
  if (twice) out.push({ sev: 'info', msg: `"${twice[1]}" said twice` });
  if (t.kind === 'line' && s.length > 24 && /[A-Za-z0-9)]$/.test(s.trim()) && t.key !== 'title' && t.key !== 'sub' && t.key !== 'hint' && t.key !== 'label') out.push({ sev: 'info', msg: 'no stop at the end' });
  if (t.key === 'line' && t.scene && s.length > 52) out.push({ sev: 'warn', msg: `a close-up line of ${s.length} letters (it may not fit its panel)` });
  if (t.kind === 'line' && s.length > 260) out.push({ sev: 'info', msg: `${s.length} letters: a lot for one talk box` });
  if (/\b(TODO|TBD|FIXME|lorem|ipsum|placeholder|XXX)\b/.test(s)) out.push({ sev: 'bad', msg: 'a placeholder left in' });
  if (/\s[,.!?]/.test(s.replace(/\s\.\.\./g, '').replace(/ \?!/g, ''))) out.push({ sev: 'info', msg: 'a space before a stop or comma' });
  return out;
}
