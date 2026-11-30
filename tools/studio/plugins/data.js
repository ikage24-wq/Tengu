// Data: the game's tables in one place: items (names, prices, stats, what they say), monsters (their stats, what
// they drop and how often), quests (what they ask, what they give), townsfolk (what they say, what their shops
// sell). Search, pick one, change any field (numbers as numbers, words as words, lists like drops and shop stock
// as text); what's changed is marked, and can be put back. Saved as data (data/edits/<table>.js), laid over each
// table's own entries, so the game plays the edited values.
import { ITEMS } from '../../../src/data/items.js';
import { MOBS } from '../../../src/data/mobs.js';
import { QUESTS } from '../../../src/data/quests.js';
import { NPCS } from '../../../src/data/npcs.js';
import { ITEM_EDITS } from '../../../src/data/edits/items.js';
import { MOB_EDITS } from '../../../src/data/edits/mobs.js';
import { QUEST_EDITS } from '../../../src/data/edits/quests.js';
import { NPC_EDITS } from '../../../src/data/edits/npcs.js';
import { getPath, setPath } from '../../../src/data/edits/apply.js';
import { lit } from '../core/jsfile.js';
import { section, button, buttons, note, facts, list, h } from '../core/ui.js';

const copy = (v) => (v === undefined ? undefined : structuredClone(v));
const TABLES = {
  items: { name: 'Items', table: ITEMS, edits: ITEM_EDITS, file: 'items', konst: 'ITEM_EDITS', what: 'items' },
  mobs: { name: 'Monsters', table: MOBS, edits: MOB_EDITS, file: 'mobs', konst: 'MOB_EDITS', what: 'monsters' },
  quests: { name: 'Quests', table: QUESTS, edits: QUEST_EDITS, file: 'quests', konst: 'QUEST_EDITS', what: 'quests' },
  npcs: { name: 'Townsfolk', table: NPCS, edits: NPC_EDITS, file: 'npcs', konst: 'NPC_EDITS', what: 'townsfolk' },
};
// (fields never shown: what the game works out for itself, or pictures and looks the art tools own)
const SKIP = new Set(['look', 'gear', 'nightGear', 'scenes', 'art', 'id']);

export default {
  id: 'data',
  name: 'Data',
  icon: '▤',
  group: 'make',
  order: 60,
  hint: 'items, monsters, quests, townsfolk: search, change any field (drops, prices, stats, lines, shop stock)',
  init() {
    this.tab = 'items';
    this.pick = null;
    this.orig = {}; // table -> id -> path -> the value before this session's first edit
    this.dirty = new Set();
  },
  t() {
    return TABLES[this.tab];
  },
  // The fields of an entry to edit: top level, and one level into small objects (stats, rewards).
  fields(entry) {
    const out = [];
    for (const [k, v] of Object.entries(entry)) {
      if (SKIP.has(k) || typeof v === 'function') continue;
      if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length <= 12 && Object.values(v).every((x) => x == null || typeof x !== 'object')) for (const [k2, v2] of Object.entries(v)) out.push([`${k}.${k2}`, v2]);
      else out.push([k, v]);
    }
    return out;
  },
  set(S, id, path, value) {
    const T = this.t();
    const entry = T.table[id];
    const o = ((this.orig[this.tab] ??= {})[id] ??= {});
    if (!(path in o)) o[path] = copy(getPath(entry, path));
    const before = copy(getPath(entry, path));
    const apply = (v) => {
      setPath(entry, path, copy(v));
      const patch = (T.edits[id] ??= {});
      if (JSON.stringify(v) === JSON.stringify(o[path])) delete patch[path];
      else patch[path] = copy(v);
      if (!Object.keys(patch).length) delete T.edits[id];
      this.dirty.add(this.tab);
      if (S.open === 'data') S.refreshPanel();
    };
    S.history.record({ label: `${id}: ${path}`, do: () => apply(value), undo: () => apply(before) });
    apply(value);
  },
  async save(S) {
    const T = this.t();
    const file = `// The ${T.what} edited in Tengu Studio's data editor (docs/studio.md, "Data"), by id: { 'field' or 'field.sub': value },\n// laid over data/${T.file}.js's own (edits/apply.js). The studio writes this file (never by hand).\n\nexport const ${T.konst} = {\n${Object.entries(T.edits).map(([id, patch]) => `  ${/^[A-Za-z_$][\w$]*$/.test(id) ? id : JSON.stringify(id)}: ${lit(patch)},`).join('\n')}\n};\n`;
    const r = await S.api.save(`src/data/edits/${T.file}.js`, file);
    if (!r.ok) return S.log(`Couldn't save: ${r.why}`, 'err');
    this.dirty.delete(this.tab);
    S.log(`Saved the ${T.what} edits (${Object.keys(T.edits).length} changed).`, 'ok');
    S.refreshPanel();
  },
  field(S, id, path, v) {
    const T = this.t();
    const changed = T.edits[id] && path in T.edits[id];
    const lab = h('span', { class: 'lab mono' + (changed ? ' changed' : '') }, path);
    let input;
    if (typeof v === 'number') {
      input = h('input', { type: 'number', value: v, step: 'any' });
      input.addEventListener('change', () => Number.isFinite(Number(input.value)) && this.set(S, id, path, Number(input.value)));
    } else if (typeof v === 'boolean') {
      input = h('input', { type: 'checkbox' });
      input.checked = v;
      input.addEventListener('change', () => this.set(S, id, path, input.checked));
    } else if (typeof v === 'string' || v == null) {
      const long = String(v ?? '').length > 40;
      input = h(long ? 'textarea' : 'input', long ? { rows: 3 } : { type: 'text' });
      input.value = v ?? '';
      input.addEventListener('change', () => this.set(S, id, path, input.value === '' && v == null ? null : input.value));
    } else {
      input = h('textarea', { rows: Math.min(6, 1 + Math.ceil(JSON.stringify(v).length / 46)), class: 'mono' });
      input.value = JSON.stringify(v);
      input.addEventListener('change', () => {
        try {
          this.set(S, id, path, JSON.parse(input.value));
        } catch {
          S.log(`${path}: that isn't a value (write it as JSON).`, 'warn');
        }
      });
    }
    const back = changed && this.orig[this.tab]?.[id] && path in this.orig[this.tab][id] ? button('Put back', () => this.set(S, id, path, this.orig[this.tab][id][path]), { kind: 'tiny' }) : null;
    return h('div', { class: 'row field' }, lab, input, back);
  },
  panel(S, el) {
    const T = this.t();
    const ids = Object.keys(T.table);
    el.append(section('Tables', [
      h('div', { class: 'chips' }, Object.entries(TABLES).map(([k, x]) => h('span', { class: 'chip' + (k === this.tab ? ' on' : ''), onClick: () => ((this.tab = k), (this.pick = null), S.refreshPanel()) }, `${x.name} ${Object.keys(x.table).length}`))),
      facts([['Changed here', String(Object.keys(T.edits).length)], ['Saved', this.dirty.has(this.tab) ? h('span', { class: 'note warn' }, 'not yet') : 'yes']]),
      buttons(button(`Save the ${T.what}`, () => this.save(S), { kind: 'main' })),
    ], { id: 'data-tables' }));
    el.append(section(T.name, [list(ids.map((id) => ({ id, label: T.table[id].name ?? id, sub: id, badge: T.edits[id] ? 'changed' : undefined })), (it) => ((this.pick = it.id), S.refreshPanel()), { max: 300 })], { id: 'data-list' }));
    const entry = this.pick && T.table[this.pick];
    if (entry) {
      el.append(section(`${entry.name ?? this.pick}`, [
        note(`${T.name}: ${this.pick}`),
        ...this.fields(entry).map(([path, v]) => this.field(S, this.pick, path, v)),
      ], { id: 'data-entry' }));
    }
  },
};
