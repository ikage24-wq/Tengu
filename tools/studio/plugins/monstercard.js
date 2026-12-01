// Monster card (docs/studio.md, "Monster card"): one monster on a card, the easy way. Its picture, its level, and each
// of its numbers (health, attack, experience, gold) on a bar against what monsters of its level usually have
// (core/balance.js curves), with "Fit" to set one to its level's usual. Its drops with how often, priced on the money
// scale; add or take out any. Saved to the data editor's monster edits (data/edits/mobs.js). Bosses are their own
// (their numbers are the fight's): the card shows them without the fits. New monsters start from a copy of a blank
// base (tools/studio/new-monster.mjs), never here.
import { MOBS } from '../../../src/data/mobs.js';
import { MOB_EDITS } from '../../../src/data/edits/mobs.js';
import { ITEMS } from '../../../src/data/items.js';
import { MAPS } from '../../../src/data/maps.js';
import { usualAt, killWorth, goldWords, saveEditFile, nice } from '../core/makerkit.js';
import { section, slider, button, buttons, note, facts, h } from '../core/ui.js';

const NUMS = [
  ['hp', 'Health', '❤'],
  ['atk', 'Attack', '⚔'],
  ['exp', 'Experience', '✨'],
];
const goldMid = (m) => (Array.isArray(m.gold) ? (m.gold[0] + m.gold[1]) / 2 : m.gold ?? 0);

export default {
  id: 'monstercard',
  name: 'Monster card',
  icon: '🐾',
  group: 'make',
  order: 54,
  hint: "a monster's numbers against its level's usual, its drops; fit any with one click",
  init(S) {
    this.mob = null;
    this.dirty = new Set();
    S.on('map', () => {
      // (the first ordinary monster of the map opened, if none is picked)
      if (this.mob) return;
      const sp = (S.map?.spawns ?? []).map((s) => MOBS[s.mob]).find((m) => m && !m.boss);
      this.mob = sp?.id ?? null;
    });
  },
  // A change to the monster, live in the game and kept for saving.
  set(S, path, v) {
    const m = MOBS[this.mob];
    m[path] = structuredClone(v);
    (MOB_EDITS[this.mob] ??= {})[path] = structuredClone(v);
    this.dirty.add(this.mob);
  },
  async save(S) {
    const r = await saveEditFile(S, { file: 'mobs', konst: 'MOB_EDITS', what: 'monsters', edits: MOB_EDITS });
    if (!r.ok) return S.log(`Couldn't save: ${r.why}`, 'err');
    S.log(`Saved ${[...this.dirty].map((k) => MOBS[k]?.name ?? k).join(', ')}.`, 'ok');
    this.dirty.clear();
    S.easy?.sound('save');
    S.refreshPanel();
  },
  pic(S, id) {
    const c = h('canvas', { width: 120, height: 100, class: 'mc-pic' });
    setTimeout(() => {
      try {
        const A = S.plugins.find((p) => p.id === 'anim');
        const r = A.render1(id, { secs: 0.25, zoom: 1 });
        if (r.error) return;
        const g = c.getContext('2d');
        const b = r.box;
        const k = Math.min(c.width / b.w, c.height / b.h) * 0.9;
        g.drawImage(r.canvas, b.x, b.y, b.w, b.h, (c.width - b.w * k) / 2, c.height - b.h * k, b.w * k, b.h * k);
      } catch {
        // (a monster that can't be drawn keeps a blank card)
      }
    }, 30);
    return c;
  },
  // A bar: the monster's value against its level's usual (1 = the middle of the bar).
  bar(v, want) {
    const by = want > 0 ? v / want : 1;
    const pos = Math.max(0, Math.min(1, 0.5 + Math.log(by) / Math.log(4)));
    const tone = by > 1.6 || by < 1 / 1.6 ? 'off' : by > 1.25 || by < 0.8 ? 'near' : 'ok';
    return h('div', { class: `mc-bar ${tone}`, title: `${Math.round(by * 100)}% of the usual (${want.toLocaleString()})` }, h('i', { style: { left: `${pos * 100}%` } }), h('span', { class: 'mid' }));
  },

  panel(S, el) {
    const all = Object.values(MOBS).filter((m) => m.level != null && !String(m.id).startsWith('made:')).sort((a, b) => a.level - b.level || (a.name ?? '').localeCompare(b.name ?? ''));
    const here = new Set((S.map?.spawns ?? []).map((s) => s.mob));
    const pick = h('select', {},
      ...(here.size ? [h('optgroup', { label: 'In this room' }, ...all.filter((m) => here.has(m.id)).map((m) => h('option', { value: m.id, selected: this.mob === m.id }, `${m.name} (Lv ${m.level})`)))] : []),
      h('optgroup', { label: 'Every monster' }, ...all.filter((m) => !here.has(m.id)).map((m) => h('option', { value: m.id, selected: this.mob === m.id }, `${m.boss ? '👑 ' : ''}${m.name} (Lv ${m.level})`))),
    );
    pick.addEventListener('change', () => ((this.mob = pick.value), S.easy?.sound('pick'), S.refreshPanel()));
    el.append(section('Monster', [h('div', { class: 'row' }, pick)]));
    const m = MOBS[this.mob];
    if (!m) return el.append(note('Pick a monster.'));
    const usual = usualAt(m.level);
    const worth = killWorth(m.level);
    const lives = Object.values(MAPS).filter((mp) => (mp.spawns ?? []).some((s) => s.mob === m.id)).map((mp) => mp.name ?? mp.id);

    // ---- the card ----
    const rows = NUMS.map(([k, label, icon]) =>
      h('div', { class: 'mc-row' },
        h('span', { class: 'mc-lab' }, `${icon} ${label}`),
        h('b', { class: 'mc-val' }, (m[k] ?? 0).toLocaleString()),
        m.boss ? h('span', { class: 'mc-boss' }, 'its fight’s') : this.bar(m[k] ?? 0, usual[k]),
        m.boss || Math.abs((m[k] ?? 0) / Math.max(1, usual[k]) - 1) < 0.2 ? null : button('Fit', () => (this.set(S, k, usual[k]), S.easy?.sound('tick'), S.refreshPanel()), { kind: 'tiny', title: `Set it to ${usual[k].toLocaleString()}, the usual at level ${m.level}` }),
      ),
    );
    el.append(
      section('Card', [
        h('div', { class: 'mc-card' + (m.boss ? ' boss' : '') },
          h('div', { class: 'mc-top' }, this.pic(S, m.id), h('div', {}, h('div', { class: 'mc-name' }, m.name), h('div', { class: 'mc-sub' }, `Level ${m.level}${m.boss ? ' · boss' : ''}${m.fly ? ' · flies' : ''}${m.aggro ? ' · comes at you' : ' · peaceful till hit'}`), h('div', { class: 'mc-sub' }, lives.length ? `Lives in ${lives.slice(0, 3).join(', ')}${lives.length > 3 ? '…' : ''}` : 'Lives nowhere yet'))),
          ...rows,
        ),
        m.boss ? null : slider('Level', { min: 1, max: 50, step: 1, get: () => m.level, set: (v) => (this.set(S, 'level', v), clearTimeout(this.t), (this.t = setTimeout(() => S.refreshPanel(), 350))), hint: 'Its numbers stay put: Fit each one after' }),
        m.boss ? null : buttons(button('Fit all to its level', () => (NUMS.forEach(([k]) => this.set(S, k, usual[k])), S.easy?.sound('place'), S.refreshPanel()))),
      ]),
    );

    // ---- gold and drops ----
    const g = goldMid(m);
    const gold = slider('Gold a kill', { min: 0, max: Math.max(200, nice(worth * 3)), step: 1, get: () => Math.round(g), set: (v) => (this.set(S, 'gold', [Math.round(v * 0.8), Math.round(v * 1.2)]), clearTimeout(this.t), (this.t = setTimeout(() => S.refreshPanel(), 350))), fmt: (v) => `${v}` });
    const drops = (m.drops ?? []).map((d, i) => {
      const r = h('input', { type: 'range', min: 0.01, max: 1, step: 0.01, value: d.chance ?? 0 });
      const val = h('span', { class: 'val' }, `${Math.round((d.chance ?? 0) * 100)}%`);
      r.addEventListener('input', () => {
        const list = structuredClone(m.drops);
        list[i].chance = Number(r.value);
        val.textContent = `${Math.round(list[i].chance * 100)}%`;
        this.set(S, 'drops', list);
      });
      const x = h('span', { class: 'x', title: 'Not this drop', onClick: () => (this.set(S, 'drops', m.drops.filter((_, j) => j !== i)), S.refreshPanel()) }, '✕');
      return h('div', { class: 'row slider' }, h('span', { class: 'lab', title: `${ITEMS[d.id]?.price ?? '?'} gold each` }, ITEMS[d.id]?.name ?? d.id), r, val, x);
    });
    const etc = Object.values(ITEMS).filter((d) => d.type === 'etc' && (d.loot || d.made) && !(m.drops ?? []).some((x) => x.id === d.id)).sort((a, b) => a.name.localeCompare(b.name));
    const add = h('select', {}, h('option', { value: '' }, '＋ Add a drop…'), ...etc.map((d) => h('option', { value: d.id }, d.name)));
    add.addEventListener('change', () => add.value && (this.set(S, 'drops', [...(m.drops ?? []), { id: add.value, chance: 0.3 }]), S.refreshPanel()));
    const loot = g + (m.drops ?? []).reduce((a, d) => a + (d.chance ?? 0) * (ITEMS[d.id]?.price ?? 0), 0);
    el.append(
      section('Gold and drops', [
        gold,
        ...drops,
        h('div', { class: 'row' }, add),
        facts([['A kill is worth', `${Math.round(loot).toLocaleString()} gold (a hundred kills: ${Math.round(loot * 100).toLocaleString()}, ${goldWords(loot * 100)})`], m.boss ? null : ['Usual at its level', `${Math.round(worth).toLocaleString()} gold`]]),
        buttons(button('Make a new drop…', () => (S.easy?.workshop(true), S.openPanel('itemmaker')), { kind: 'tiny' })),
      ]),
    );
    el.append(section('Keep it', [buttons(button(this.dirty.size ? `Save • (${this.dirty.size})` : 'Saved ✓', () => this.save(S), { kind: this.dirty.size ? 'main' : '' })), note('Changes play in the game at once; Save keeps them.')]));
  },
  keys: [{ key: 's', ctrl: true, label: 'Save the monsters (Monster card)', run: (S) => S.open === 'monstercard' && S.plugins.find((p) => p.id === 'monstercard').save(S) }],
};
