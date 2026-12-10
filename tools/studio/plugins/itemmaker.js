// Item maker (docs/studio.md, "Item maker"): a new monster drop or potion, and who drops it, the easy way. Give it a
// name, a colour or another item's picture, a line about it; its price is worked out on the money scale (a drop: about
// a quarter of what a kill at its level is worth, at its chance; a potion: what the shop potions charge for the same
// healing). Then pick which monsters drop it and how often. Saved to the data editor's item and monster edits
// (data/edits/items.js `$new`, data/edits/mobs.js `drops`). Gear stays with the gear ladder (data/items.js).
import { ITEMS } from '../../../src/data/items.js';
import { ITEM_EDITS } from '../../../src/data/edits/items.js';
import { MOBS } from '../../../src/data/mobs.js';
import { MOB_EDITS } from '../../../src/data/edits/mobs.js';
import { ITEM_ART } from '../../../src/render/icons/items.js';
import { drawItemIcon } from '../../../src/render/icons.js';
import { dropPrice, goldWords, saveEditFile, idOf, nice } from '../core/makerkit.js';
import { section, slider, button, buttons, note, facts, h } from '../core/ui.js';

const KINDS = [
  ['drop', '🎒 Monster drop', 'something a monster leaves behind: quests ask for them, shops buy them'],
  ['potion', '🧪 Potion or food', 'heals when used'],
];
// (shop potions: about 9.5 HP and 5 MP a gold: red, orange and white potions, blue potion)
const potionPrice = (hp, mp) => Math.max(1, nice(hp / 9.5 + mp / 5));

export default {
  id: 'itemmaker',
  name: 'Item maker',
  icon: '🎁',
  group: 'make',
  order: 53,
  hint: 'make a new drop or potion, priced for you, and pick who drops it',
  init() {
    this.it = null;
    this.dirty = false;
  },
  made() {
    return Object.entries(ITEM_EDITS).filter(([, p]) => p.$new?.made).map(([id]) => id);
  },
  load(S, id) {
    const d = ITEMS[id] ?? ITEM_EDITS[id]?.$new;
    const droppers = Object.values(MOBS).filter((m) => (m.drops ?? []).some((x) => x.id === id)).map((m) => ({ mob: m.id, chance: m.drops.find((x) => x.id === id).chance }));
    this.it = { id, kind: d.type === 'use' ? 'potion' : 'drop', name: d.name, color: d.color ?? '#ffb3d4', looksLike: d.looksLike ?? '', desc: d.desc ?? '', level: d.level ?? 10, hp: d.effect?.hp ?? 0, mp: d.effect?.mp ?? 0, price: d.price, auto: d.autoPrice !== false, droppers, saved: true };
    this.dirty = false;
    S.refreshPanel();
  },
  newItem(S, kind) {
    this.it = { id: null, kind, name: kind === 'drop' ? 'Shiny Pebble' : 'Berry Tonic', color: kind === 'drop' ? '#a8d8ff' : '#ff9ec8', looksLike: '', desc: kind === 'drop' ? 'A monster drop. Some quests need these; shops buy them.' : 'Restores a little HP.', level: 10, hp: kind === 'potion' ? 200 : 0, mp: 0, price: 0, auto: true, droppers: [] };
    this.dirty = true;
    S.easy?.sound('place');
    S.easy?.say(kind === 'drop' ? 'A new drop! Name it, pick a picture, then choose who drops it.' : 'A new potion! Name it and say how much it heals.', { mood: 'hop', ms: 3500 });
    S.refreshPanel();
  },
  // Its price now: worked out, or the one typed.
  priceOf() {
    const it = this.it;
    if (!it.auto) return it.price;
    if (it.kind === 'potion') return potionPrice(it.hp, it.mp);
    const chance = it.droppers.length ? Math.max(...it.droppers.map((d) => d.chance)) : 0.3;
    return dropPrice(it.level, chance);
  },
  def() {
    const it = this.it;
    const base = { id: it.id, name: it.name, color: it.color, desc: it.desc, price: this.priceOf(), made: true, level: it.level, ...(it.looksLike ? { looksLike: it.looksLike } : {}), ...(it.auto ? {} : { autoPrice: false }) };
    return it.kind === 'potion' ? { ...base, type: 'use', effect: { ...(it.hp ? { hp: it.hp } : {}), ...(it.mp ? { mp: it.mp } : {}) } } : { ...base, type: 'etc', loot: true };
  },
  async save(S) {
    const it = this.it;
    if (!it) return;
    it.id ??= idOf(it.name, (k) => Boolean(ITEMS[k]) || Boolean(ITEM_EDITS[k]));
    const def = this.def();
    ITEM_EDITS[it.id] = { $new: def };
    ITEMS[it.id] = structuredClone(def);
    const r = await saveEditFile(S, { file: 'items', konst: 'ITEM_EDITS', what: 'items', edits: ITEM_EDITS });
    if (!r.ok) return S.log(`Couldn't save the item: ${r.why}`, 'err');
    // (who drops it: each monster's whole drop list, as the data editor keeps it)
    let changed = false;
    for (const m of Object.values(MOBS)) {
      const want = it.droppers.find((d) => d.mob === m.id);
      const has = (m.drops ?? []).find((d) => d.id === it.id);
      if (!want && !has) continue;
      if (want && has && has.chance === want.chance) continue;
      const drops = (m.drops ?? []).filter((d) => d.id !== it.id);
      if (want) drops.push({ id: it.id, chance: want.chance });
      m.drops = drops;
      (MOB_EDITS[m.id] ??= {}).drops = structuredClone(drops);
      changed = true;
    }
    if (changed) {
      const r2 = await saveEditFile(S, { file: 'mobs', konst: 'MOB_EDITS', what: 'monsters', edits: MOB_EDITS });
      if (!r2.ok) return S.log(`Saved the item, but not who drops it: ${r2.why}`, 'err');
    }
    this.dirty = false;
    it.saved = true;
    S.easy?.sound('save');
    S.log(`Saved ${it.name}${it.droppers.length ? `, dropped by ${it.droppers.map((d) => MOBS[d.mob]?.name).join(', ')}` : ''}.`, 'ok');
    S.refreshPanel();
  },
  iconPic(id) {
    const c = h('canvas', { width: 48, height: 48, class: 'im-icon' });
    try {
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      drawItemIcon(g, id, 0, 0, 3);
    } catch {
      // (no picture yet)
    }
    return c;
  },

  panel(S, el) {
    const made = this.made();
    const pick = h('select', {}, h('option', { value: '' }, made.length ? '(pick an item)' : '(no items made yet)'), ...made.map((k) => h('option', { value: k, selected: this.it?.id === k }, ITEMS[k]?.name ?? k)));
    pick.addEventListener('change', () => pick.value && this.load(S, pick.value));
    el.append(section('Item', [h('div', { class: 'row' }, pick), buttons(...KINDS.map(([k, l, hint]) => button(`＋ ${l}`, () => this.newItem(S, k), { title: hint, kind: this.it ? '' : 'main' })))]));
    if (!this.it) return el.append(note('Make a new monster drop or a potion. Its price is worked out on the money scale; then pick who drops it.'));
    const it = this.it;
    const set = (fn, redraw = true) => {
      fn();
      this.dirty = true;
      clearTimeout(this.soonT);
      // (a slider: the card and price worked out again once it stops moving)
      if (redraw) S.refreshPanel();
      else this.soonT = setTimeout(() => S.refreshPanel(), 350);
    };

    // (a live preview: drawn from the item as it is now, in the game's own icon style)
    // (a new id each time: the game keeps each icon's picture by its id)
    delete ITEMS[this.prevId];
    this.prevId = `__itemmaker_preview_${(this.prevN = (this.prevN ?? 0) + 1)}`;
    const prevId = this.prevId;
    ITEMS[prevId] = { ...this.def(), id: prevId };
    const name = h('input', { type: 'text', value: it.name });
    name.addEventListener('change', () => set(() => (it.name = name.value.trim() || it.name)));
    const color = h('input', { type: 'color', value: it.color });
    color.addEventListener('change', () => set(() => (it.color = color.value)));
    const pics = Object.keys(ITEM_ART).filter((k) => ITEMS[k] && (it.kind === 'potion' ? ITEMS[k].type === 'use' : ITEMS[k].type === 'etc')).sort((a, b) => (ITEMS[a].name ?? a).localeCompare(ITEMS[b].name ?? b));
    const look = h('select', {}, h('option', { value: '' }, 'Its own: a simple shape in its colour'), ...pics.map((k) => h('option', { value: k, selected: it.looksLike === k }, `Like ${ITEMS[k].name}`)));
    look.addEventListener('change', () => set(() => (it.looksLike = look.value)));
    const desc = h('textarea', { rows: 2, class: 'plain' }, it.desc);
    desc.addEventListener('change', () => set(() => (it.desc = desc.value), false));
    el.append(
      section('About it', [
        h('div', { class: 'im-card' }, this.iconPic(prevId), h('div', {}, h('b', {}, it.name), h('div', { class: 'im-sub' }, `${KINDS.find(([k]) => k === it.kind)[1]} · ${this.priceOf().toLocaleString()} gold (${goldWords(this.priceOf())})`))),
        h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Name'), name),
        h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Picture'), look),
        it.looksLike ? null : h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Colour'), color),
        h('div', { class: 'row' }, h('span', { class: 'lab' }, 'About'), desc),
      ]),
    );

    // ---- price ----
    const priceKids = [];
    if (it.kind === 'potion') {
      priceKids.push(slider('Heals HP', { min: 0, max: 3000, step: 50, get: () => it.hp, set: (v) => set(() => (it.hp = v), false) }), slider('Heals MP', { min: 0, max: 1500, step: 25, get: () => it.mp, set: (v) => set(() => (it.mp = v), false) }));
    } else {
      priceKids.push(slider('Level', { min: 1, max: 50, step: 1, get: () => it.level, set: (v) => set(() => (it.level = v), false), hint: 'The level of the monsters that drop it: what a kill there is worth' }));
    }
    const own = h('input', { type: 'number', min: 1, value: this.priceOf(), style: { width: '90px' }, disabled: it.auto });
    own.addEventListener('change', () => set(() => (it.price = Math.max(1, Number(own.value) || 1))));
    const autoBox = h('input', { type: 'checkbox' });
    autoBox.checked = it.auto;
    autoBox.addEventListener('change', () => set(() => ((it.auto = autoBox.checked), (it.price = this.priceOf()))));
    priceKids.push(h('div', { class: 'row' }, h('label', {}, autoBox, ' Work the price out'), own));
    el.append(section('Price', priceKids));

    // ---- who drops it ----
    if (it.kind === 'drop') {
      const near = Object.values(MOBS).filter((m) => !m.boss && m.level != null && Math.abs(m.level - it.level) <= 8 && (m.exp ?? 0) > 0).sort((a, b) => a.level - b.level);
      const rows = it.droppers.map((d, i) => {
        const chance = h('input', { type: 'range', min: 0.01, max: 1, step: 0.01, value: d.chance });
        const val = h('span', { class: 'val' }, `${Math.round(d.chance * 100)}%`);
        chance.addEventListener('input', () => set(() => ((d.chance = Number(chance.value)), (val.textContent = `${Math.round(d.chance * 100)}%`)), false));
        return h('div', { class: 'row slider' }, h('span', { class: 'lab' }, MOBS[d.mob]?.name ?? d.mob), chance, val, h('span', { class: 'x', title: 'Not this one', onClick: () => set(() => it.droppers.splice(i, 1)) }, '✕'));
      });
      const add = h('select', {}, h('option', { value: '' }, '＋ Who else drops it…'), ...near.filter((m) => !it.droppers.some((d) => d.mob === m.id)).map((m) => h('option', { value: m.id }, `${m.name} (Lv ${m.level})`)));
      add.addEventListener('change', () => add.value && set(() => it.droppers.push({ mob: add.value, chance: 0.3 })));
      el.append(section('Who drops it', [...rows, h('div', { class: 'row' }, add), note('Monsters within eight levels of it. A common drop is 30–60%; a rare one 1–5%.')]));
    }
    el.append(section('Keep it', [buttons(button(this.dirty ? 'Save •' : 'Saved ✓', () => this.save(S), { kind: this.dirty ? 'main' : '' }))]));
  },
  onClose() {
    delete ITEMS[this.prevId];
  },
  keys: [{ key: 's', ctrl: true, label: 'Save the item (Item maker)', run: (S) => S.open === 'itemmaker' && S.plugins.find((p) => p.id === 'itemmaker').save(S) }],
};
