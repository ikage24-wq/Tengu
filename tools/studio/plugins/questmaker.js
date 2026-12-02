// Quest maker (docs/studio.md, "Quest maker"): a quest chain the easy way, built to the chain standard (a giver,
// about four steps chained one after the other, a twist in the middle). Pick who gives it and the level; each step is
// a card: what they say, and what to do (defeat monsters, bring drops, talk to someone, go somewhere), picked from
// lists of the game's own monsters, drops, people and maps. Rewards are worked out for you: what hunting those same
// minutes pays at that level, like the game's own side quests (core/makerkit.js), never more than about 80% of a
// level. Saved as new quests in the data editor's quest edits (data/edits/quests.js, `$new`); the giver offers them
// at once.
import { QUESTS } from '../../../src/data/quests.js';
import { QUEST_EDITS } from '../../../src/data/edits/quests.js';
import { NPCS } from '../../../src/data/npcs.js';
import { MOBS } from '../../../src/data/mobs.js';
import { MAPS } from '../../../src/data/maps.js';
import { ITEMS } from '../../../src/data/items.js';
import { SCENES } from '../../../src/data/story.js';
import { questPay, stepMinutes, goldWords, saveEditFile, idOf } from '../core/makerkit.js';
import { walkQuest } from '../core/routes.js';
import { section, slider, button, buttons, note, facts, h } from '../core/ui.js';

const TYPES = [
  ['kill', '⚔ Defeat monsters'],
  ['collect', '🎒 Bring drops'],
  ['talk', '💬 Talk to someone'],
  ['visit', '🗺 Go somewhere'],
];
// Where everyone stands: { npcId: [mapId] }.
function standsAt() {
  const out = {};
  for (const m of Object.values(MAPS)) for (const n of m.npcs ?? []) (out[n.id ?? n] ??= []).push(m.id);
  return out;
}
const mobsNear = (lv) => Object.values(MOBS).filter((m) => !m.boss && m.level != null && Math.abs(m.level - lv) <= 6 && (m.exp ?? 0) > 0).sort((a, b) => a.level - b.level);
// The drops the monsters near a level carry: [{ id, chance, from }].
function dropsNear(lv) {
  const out = new Map();
  for (const m of mobsNear(lv)) for (const d of m.drops ?? []) if (ITEMS[d.id]?.type === 'etc' && (d.chance ?? 0) >= 0.05 && !out.has(d.id)) out.set(d.id, { id: d.id, chance: d.chance, from: m.name });
  return [...out.values()];
}
const bestChance = (item) => Math.max(0, ...Object.values(MOBS).flatMap((m) => (m.drops ?? []).filter((d) => d.id === item).map((d) => d.chance ?? 0))) || 0.5;
const nameOf = (id) => NPCS[id]?.name ?? id;

export default {
  id: 'questmaker',
  name: 'Quest maker',
  icon: '📜',
  group: 'make',
  order: 52,
  hint: 'make a quest chain: who gives it, each step, rewards priced for you',
  init() {
    this.chain = null;
    this.dirty = false;
  },
  // The chains made here: quests marked `made`, grouped by their chain.
  chains() {
    const out = {};
    for (const q of Object.values(QUESTS)) if (q.made) (out[q.chain] ??= []).push(q);
    for (const list of Object.values(out)) list.sort((a, b) => (a.step ?? 0) - (b.step ?? 0));
    return out;
  },
  load(S, chainId) {
    const list = this.chains()[chainId] ?? [];
    const q0 = list[0];
    this.chain = { id: chainId, name: q0?.chainName ?? chainId, giver: q0?.giver, level: q0?.minLevel ?? 10, pay: q0?.pay ?? 1, steps: list.map((q) => ({ id: q.id, name: q.name, text: q.text, objectives: structuredClone(q.objectives ?? []), done: q.scenes?.done, needs: q.needs, flags: q.flags })) };
    this.dirty = false;
    S.refreshPanel();
  },
  // `o`: { giver, level, map } to start from (the Content web's ideas), else Mira at 12.
  newChain(S, o = {}) {
    const at = standsAt();
    const givers = Object.keys(NPCS).filter((k) => at[k] && !NPCS[k].shop);
    const giver = o.giver && at[o.giver] ? o.giver : givers.includes('mira') ? 'mira' : givers[0];
    const lv = o.level ?? 12;
    const mobHere = o.map ? (MAPS[o.map]?.spawns ?? []).map((sp) => MOBS[sp.mob]).find((m) => m && !m.boss && (m.exp ?? 0) > 0) : null;
    const mob = mobsNear(lv)[0];
    const drop = dropsNear(lv)[0];
    const id = idOf(`${giver} chain`, (k) => Object.values(QUESTS).some((q) => q.chain === k));
    this.chain = {
      id,
      name: `${nameOf(giver)}'s favour`,
      giver,
      level: lv,
      pay: 1,
      steps: [
        { name: 'A Small Favour', text: `${nameOf(giver)} needs a hand with something.`, objectives: mobHere ?? mob ? [{ type: 'kill', mob: (mobHere ?? mob).id, count: 12 }] : [] },
        { name: 'Bits and Pieces', text: 'Could you bring me a few of these?', objectives: drop ? [{ type: 'collect', item: drop.id, count: 8 }] : [] },
        { name: 'A Strange Thing', text: 'Something odd is going on. Ask around for me?', objectives: [{ type: 'talk', npc: givers.find((g) => g !== giver) ?? giver, say: 'Oh, that? I know all about it…' }] },
        { name: 'All Sorted', text: 'Thank you so much! Come and see me.', objectives: o.map ? [{ type: 'visit', map: o.map }] : [] },
      ],
    };
    this.dirty = true;
    S.easy?.sound('place');
    S.easy?.say('A four-step chain to start from: change who gives it, the level and each step. Rewards work themselves out.', { mood: 'hop', ms: 4500 });
    S.refreshPanel();
  },
  // A step's story flags in plain words: offered only once a flag is on (or while it's off); sets flags when taken
  // and when done (game side: core/quests.js `needs`, `flags.accept`, `flags.done`).
  flagRows(st, set) {
    const box = (value, onChange, ph) => {
      const inp = h('input', { type: 'text', value: value ?? '', placeholder: ph, style: { width: '120px' } });
      inp.addEventListener('change', () => onChange(inp.value.trim().replace(/\s+/g, '_')));
      return inp;
    };
    const list = (key) => (st.flags?.[key] ?? []).join(', ');
    const setList = (key, v) => set(() => (st.flags = { ...(st.flags ?? {}), [key]: v.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean) }));
    const not = h('select', {}, h('option', { value: '', selected: !st.needs?.not }, 'is on'), h('option', { value: '1', selected: Boolean(st.needs?.not) }, 'is off'));
    not.addEventListener('change', () => set(() => (st.needs = { ...(st.needs ?? {}), not: not.value ? true : undefined })));
    return h('div', { class: 'qm-flags' },
      h('div', { class: 'thenrow' }, h('span', {}, 'Offered only while story flag '), box(st.needs?.flag, (v) => set(() => (st.needs = v ? { ...(st.needs ?? {}), flag: v } : undefined)), '(always)'), not),
      h('div', { class: 'thenrow' }, h('span', {}, 'Taking it sets '), box(list('accept'), (v) => setList('accept', v), 'flags, e.g. metTheFox')),
      h('div', { class: 'thenrow' }, h('span', {}, 'Finishing it sets '), box(list('done'), (v) => setList('done', v), 'flags (!name clears one)')),
    );
  },
  // The clear check: every step walked as a player would, from its giver (core/routes.js walkQuest): where each thing
  // to do is found, the walk there and back; a step nobody could finish is named, in plain words.
  clearCheck() {
    const c = this.chain;
    const out = [];
    c.steps.forEach((st, i) => {
      const q = this.quest(i);
      if (!q.objectives?.length) out.push({ ok: false, msg: `Step ${i + 1} "${q.name}" has nothing to do.` });
      const w = walkQuest(q);
      if (w.unknown?.length) out.push({ ok: false, msg: `Step ${i + 1} "${q.name}": nobody can tell ${w.unknown.join(', ')}.` });
      else out.push({ ok: true, msg: `Step ${i + 1} "${q.name}": about ${Math.max(1, Math.round(w.secs / 60))} min of walking (${w.stops.map((s) => MAPS[s.map]?.name ?? s.map).join(' → ') || 'right here'}).` });
      if (st.needs?.flag) {
        const setter = c.steps.slice(0, i).some((p) => (p.flags?.accept ?? []).includes(st.needs.flag) || (p.flags?.done ?? []).includes(st.needs.flag)) || Object.values(QUESTS).some((qq) => (qq.flags?.done ?? []).includes(st.needs.flag) || (qq.flags?.accept ?? []).includes(st.needs.flag)) || Object.values(MAPS).some((m) => (m.rules ?? []).some((r) => (r.do ?? []).some((a) => a.type === 'flag' && a.name === st.needs.flag)));
        if (!st.needs.not && !setter) out.push({ ok: false, msg: `Step ${i + 1} waits for the story flag "${st.needs.flag}", but nothing in the game sets it.` });
      }
    });
    return out;
  },
  // A step as the game's quest.
  quest(i) {
    const c = this.chain;
    const st = c.steps[i];
    const min = st.objectives.reduce((a, o) => a + stepMinutes(o, { chanceOf: bestChance }), 0) || 1;
    const lv = c.level + Math.floor(i / 2);
    const pay = questPay(lv, min);
    return {
      id: st.id ?? `${c.id}_${i + 1}`,
      name: st.name,
      giver: c.giver,
      minLevel: lv,
      ...(i > 0 ? { prereq: c.steps[i - 1].id ?? `${c.id}_${i}` } : {}),
      text: st.text,
      objectives: st.objectives,
      ...(st.done ? { scenes: { done: st.done } } : {}),
      ...(st.needs?.flag ? { needs: st.needs } : {}),
      ...(st.flags?.accept?.length || st.flags?.done?.length ? { flags: st.flags } : {}),
      rewards: { exp: Math.round(pay.exp * c.pay), gold: Math.round(pay.gold * c.pay), items: [] },
      made: true,
      chain: c.id,
      chainName: c.name,
      step: i + 1,
      pay: c.pay,
      _min: pay.min,
      _capped: pay.capped,
    };
  },
  async save(S) {
    const c = this.chain;
    if (!c?.giver) return;
    c.steps.forEach((st, i) => (st.id ??= `${c.id}_${i + 1}`));
    // (steps taken out since the last save go too)
    for (const [id, patch] of Object.entries(QUEST_EDITS)) if (patch.$new?.chain === c.id && !c.steps.some((st) => st.id === id)) {
      delete QUEST_EDITS[id];
      delete QUESTS[id];
    }
    c.steps.forEach((_, i) => {
      const { _min, _capped, ...q } = this.quest(i);
      QUEST_EDITS[q.id] = { $new: q };
      QUESTS[q.id] = structuredClone(q);
    });
    const r = await saveEditFile(S, { file: 'quests', konst: 'QUEST_EDITS', what: 'quests', edits: QUEST_EDITS });
    if (!r.ok) return S.log(`Couldn't save the quests: ${r.why}`, 'err');
    this.dirty = false;
    S.easy?.sound('save');
    S.log(`Saved "${c.name}": ${c.steps.length} quests from ${nameOf(c.giver)}.`, 'ok');
    S.refreshPanel();
  },
  // A step's ending scene (the chain standard: one after every step, where the giver stands): made with a first line
  // if it's new, then opened in Quick scenes on the giver's map. The chain is saved so the quest plays it.
  async endingScene(S, i) {
    const c = this.chain;
    const st = c.steps[i];
    const mapId = standsAt()[c.giver]?.[0];
    if (!mapId) return S.log(`${nameOf(c.giver)} doesn't stand on any map: put them somewhere first (Build, People).`, 'warn');
    st.id ??= `${c.id}_${i + 1}`;
    const id = st.done ?? `${mapId}_${st.id}_done`;
    st.done = id;
    await this.save(S);
    if (S.map.id !== mapId) S.goTo(mapId);
    const sc = S.plugins.find((p) => p.id === 'scene');
    sc.sceneId = id;
    if (!SCENES[id]) {
      SCENES[id] = [];
      sc.edit(S, 'A quest ending', (list) => list.push({ who: c.giver, text: `Thank you! That's "${st.name}" all done.`, feel: 'happy' }, { who: 'player', text: '…' }));
    }
    S.easy?.workshop(false);
    S.easy?.setMode?.('build');
    S.plugins.find((p) => p.id === 'build')?.scenePanel(S);
    S.easy?.say(`The ending of "${st.name}": write it like a comic strip, ▶ Play it, then Save. It plays when the step is handed in.`, { mood: 'hop', ms: 5000 });
  },
  async removeChain(S) {
    const c = this.chain;
    if (!c || !confirm(`Throw away the chain "${c.name}"?`)) return;
    for (const [id, patch] of Object.entries(QUEST_EDITS)) if (patch.$new?.chain === c.id) {
      delete QUEST_EDITS[id];
      delete QUESTS[id];
    }
    await saveEditFile(S, { file: 'quests', konst: 'QUEST_EDITS', what: 'quests', edits: QUEST_EDITS });
    this.chain = null;
    S.easy?.sound('remove');
    S.refreshPanel();
  },
  // What might trip a player up.
  warnings() {
    const c = this.chain;
    const at = standsAt();
    const w = [];
    if (!at[c.giver]) w.push(`${nameOf(c.giver)} doesn't stand on any map, so nobody can take the chain.`);
    if (c.steps.length !== 4) w.push(`The chain standard is 4 steps (this has ${c.steps.length}).`);
    const noEnd = c.steps.map((st, i) => (st.done && SCENES[st.done] ? null : i + 1)).filter(Boolean);
    if (noEnd.length) w.push(`No ending scene yet for step${noEnd.length > 1 ? 's' : ''} ${noEnd.join(', ')} (the chain standard has one after every step).`);
    c.steps.forEach((st, i) => {
      for (const o of st.objectives) {
        if (o.type === 'kill' && (MOBS[o.mob]?.level ?? 0) > c.level + 6) w.push(`Step ${i + 1}: ${MOBS[o.mob]?.name} is far above level ${c.level}.`);
        if (o.type === 'kill' && !Object.values(MAPS).some((m) => (m.spawns ?? []).some((s) => s.mob === o.mob))) w.push(`Step ${i + 1}: ${MOBS[o.mob]?.name ?? o.mob} doesn't live on any map.`);
        if (o.type === 'collect' && !Object.values(MOBS).some((m) => (m.drops ?? []).some((d) => d.id === o.item))) w.push(`Step ${i + 1}: nothing drops ${ITEMS[o.item]?.name ?? o.item}.`);
        if (o.type === 'talk' && !at[o.npc]) w.push(`Step ${i + 1}: ${nameOf(o.npc)} doesn't stand anywhere.`);
      }
      if (this.quest(i)._min > 30) w.push(`Step ${i + 1} takes about ${this.quest(i)._min} minutes: long for one step.`);
    });
    return w;
  },

  panel(S, el) {
    const chains = this.chains();
    const pick = h('select', {}, h('option', { value: '' }, Object.keys(chains).length ? '(pick a chain)' : '(no chains made yet)'), ...Object.entries(chains).map(([k, list]) => h('option', { value: k, selected: this.chain?.id === k }, list[0]?.chainName ?? k)));
    pick.addEventListener('change', () => pick.value && this.load(S, pick.value));
    el.append(section('Chain', [h('div', { class: 'row' }, pick), buttons(button('＋ New chain', () => this.newChain(S), { kind: this.chain ? '' : 'main' }))]));
    if (!this.chain) return el.append(note('Start a new chain: it comes with four steps to change. Every quest pays like the game’s own at its level.'));
    const c = this.chain;
    const at = standsAt();
    // (a slider: the rewards worked out again once it stops moving)
    const soon = () => {
      this.dirty = true;
      clearTimeout(this.soonT);
      this.soonT = setTimeout(() => S.refreshPanel(), 350);
    };
    const set = (fn) => {
      fn();
      this.dirty = true;
      S.refreshPanel();
    };

    const name = h('input', { type: 'text', value: c.name });
    name.addEventListener('change', () => set(() => (c.name = name.value.trim() || c.name)));
    const giver = h('select', {}, ...Object.keys(NPCS).filter((k) => at[k]).sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map((k) => h('option', { value: k, selected: c.giver === k }, `${nameOf(k)} (${MAPS[at[k][0]]?.name ?? at[k][0]})`)));
    giver.addEventListener('change', () => set(() => (c.giver = giver.value)));
    el.append(
      section('About it', [
        h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Name'), name),
        h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Given by'), giver),
        slider('From level', { min: 1, max: 50, step: 1, get: () => c.level, set: (v) => ((c.level = v), soon()) }),
        slider('Pay', { min: 0.5, max: 2, step: 0.1, get: () => c.pay, set: (v) => ((c.pay = v), soon()), fmt: (v) => (Math.abs(v - 1) < 0.01 ? 'like hunting' : `${Number(v).toFixed(1)}× hunting`), hint: 'The game’s rule: side quests pay about what hunting the same minutes would' }),
      ]),
    );

    // ---- the steps ----
    const mobs = mobsNear(c.level);
    const drops = dropsNear(c.level);
    const people = Object.keys(NPCS).filter((k) => at[k]).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
    const places = Object.values(MAPS).filter((m) => !m.set && !m.dungeon && !String(m.id).startsWith('zz'));
    const strip = h('div', { class: 'qm-steps' });
    c.steps.forEach((st, i) => {
      const q = this.quest(i);
      const title = h('input', { type: 'text', value: st.name, class: 'qm-title' });
      title.addEventListener('change', () => set(() => (st.name = title.value.trim() || st.name)));
      const text = h('textarea', { rows: 2, class: 'plain' }, st.text ?? '');
      text.addEventListener('change', () => set(() => (st.text = text.value)));
      const objs = st.objectives.map((o, oi) => {
        const type = h('select', {}, ...TYPES.map(([k, l]) => h('option', { value: k, selected: o.type === k }, l)));
        type.addEventListener('change', () => set(() => (st.objectives[oi] = type.value === 'kill' ? { type: 'kill', mob: mobs[0]?.id, count: 10 } : type.value === 'collect' ? { type: 'collect', item: drops[0]?.id, count: 8 } : type.value === 'talk' ? { type: 'talk', npc: people[0], say: '…' } : { type: 'visit', map: places[0]?.id })));
        let what = null;
        let count = null;
        if (o.type === 'kill') {
          what = h('select', {}, ...[...mobs, ...(mobs.some((m) => m.id === o.mob) || !MOBS[o.mob] ? [] : [MOBS[o.mob]])].map((m) => h('option', { value: m.id, selected: o.mob === m.id }, `${m.name} (Lv ${m.level})`)));
          what.addEventListener('change', () => set(() => (o.mob = what.value)));
        } else if (o.type === 'collect') {
          what = h('select', {}, ...[...drops, ...(drops.some((d) => d.id === o.item) || !ITEMS[o.item] ? [] : [{ id: o.item, from: '?' }])].map((d) => h('option', { value: d.id, selected: o.item === d.id }, `${ITEMS[d.id]?.name ?? d.id} (${d.from})`)));
          what.addEventListener('change', () => set(() => (o.item = what.value)));
        } else if (o.type === 'talk') {
          what = h('select', {}, ...people.map((k) => h('option', { value: k, selected: o.npc === k }, nameOf(k))));
          what.addEventListener('change', () => set(() => (o.npc = what.value)));
        } else {
          what = h('select', {}, ...places.map((m) => h('option', { value: m.id, selected: o.map === m.id }, m.name ?? m.id)));
          what.addEventListener('change', () => set(() => (o.map = what.value)));
        }
        if (o.type === 'kill' || o.type === 'collect') {
          count = h('input', { type: 'number', min: 1, max: 99, value: o.count ?? 1, style: { width: '52px' } });
          count.addEventListener('change', () => set(() => (o.count = Math.max(1, Number(count.value) || 1))));
        }
        const say = o.type === 'talk' ? h('input', { type: 'text', value: o.say ?? '', placeholder: 'What they answer' }) : null;
        say?.addEventListener('change', () => set(() => (o.say = say.value)));
        const x = h('span', { class: 'x', title: 'Take this out', onClick: () => set(() => st.objectives.splice(oi, 1)) }, '✕');
        return h('div', { class: 'qm-obj' }, h('div', { class: 'thenrow' }, type, x), h('div', { class: 'thenrow' }, what, count), say);
      });
      const move = (d) => set(() => c.steps.splice(i + d, 0, ...c.steps.splice(i, 1)));
      strip.append(
        h('div', { class: 'qm-step' },
          h('div', { class: 'qm-head' }, h('span', { class: 'qm-n' }, String(i + 1)), title, i > 0 ? h('span', { class: 'x', title: 'Earlier', onClick: () => move(-1) }, '▲') : null, h('span', { class: 'x', title: 'Take this step out', onClick: () => set(() => c.steps.splice(i, 1)) }, '✕')),
          text,
          ...objs,
          buttons(button('＋ Something to do', () => set(() => st.objectives.push(mobs[0] ? { type: 'kill', mob: mobs[0].id, count: 10 } : { type: 'talk', npc: c.giver, say: '…' })), { kind: 'tiny' })),
          buttons(button(st.done && SCENES[st.done] ? `🎬 Its ending scene (${SCENES[st.done].length} beats)` : '🎬 Write its ending scene', () => this.endingScene(S, i), { kind: 'tiny', title: 'The chain standard: a short scene after every step, where the giver stands' })),
          this.flagRows(st, set),
          h('div', { class: 'qm-pay' }, `Lv ${q.minLevel} · about ${q._min} min · ${q.rewards.exp.toLocaleString()} EXP · ${q.rewards.gold.toLocaleString()} gold (${goldWords(q.rewards.gold)})${q._capped ? ' · capped at 80% of a level' : ''}`),
        ),
      );
    });
    el.append(section(`Steps (${c.steps.length})`, [strip, buttons(c.steps.length < 6 ? button('＋ Add a step', () => set(() => c.steps.push({ name: 'One More Thing', text: '…', objectives: [] }))) : null)]));

    // the clear check, like a level that must be beaten before it's shared: every step walked as a player would
    const cleared = this.lastClear;
    el.append(section('Can it be finished?', [
      buttons(button('▶ Walk it through', () => ((this.lastClear = this.clearCheck()), S.refreshPanel()), { kind: 'main' })),
      cleared ? h('div', {}, ...cleared.map((r) => h('div', { class: 'finding ' + (r.ok ? 'ok' : 'warn') }, (r.ok ? '✓ ' : '✗ ') + r.msg))) : note('Walks each step from its giver, the way a player would, and says how long it takes or what nobody could find.'),
    ]));
    const warn = this.warnings();
    el.append(
      section('Keep it', [
        warn.length ? h('div', {}, ...warn.map((t) => h('div', { class: 'finding warn' }, t))) : note('Looks good: everyone is where they should be.', 'ok'),
        buttons(button(this.dirty ? 'Save •' : 'Saved ✓', () => this.save(S), { kind: this.dirty ? 'main' : '' }), button('Throw this chain away', () => this.removeChain(S), { kind: 'tiny' })),
        
      ]),
    );
  },
  keys: [{ key: 's', ctrl: true, label: 'Save the chain (Quest maker)', run: (S) => S.open === 'questmaker' && S.plugins.find((p) => p.id === 'questmaker').save(S) }],
};
