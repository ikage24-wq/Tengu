// Fight maker (docs/studio.md, "Fight maker"): a boss fight made from cards, the easy way. Every mechanic in the
// library (docs/mechanics.md) is a card on a shelf; click one and it joins the fight's timeline. A fight has phases
// that start at health marks (each with its own callout), every cast can be renamed and given its own callout and the
// wait before it; each card keeps the warning time the library tuned for a human (world/fightmaker.js). Fight it at
// once in the blank boss room with a group, save it as data (data/fights/made/<id>.js), and give it to a boss. The
// Boss fights tool tunes it afterwards like any other.
import { MADE_FIGHTS } from '../../../src/data/fights/made/index.js';
import { MOBS } from '../../../src/data/mobs.js';
import { MOB_EDITS } from '../../../src/data/edits/mobs.js';
import { fightCards, SHELVES, loopSecs, madeLists } from '../../../src/world/fightmaker.js';
import { lit } from '../core/jsfile.js';
import { checkMadeFight } from '../core/fightfair.js';
import { section, slider, button, buttons, note, facts, h } from '../core/ui.js';

const TRY_KEY = 'tengu-studio:fightmaker:try';
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'fight';
const blank = (id, name) => ({ id, name, enrage: 0, phases: [{ at: 1, name: '', steps: [] }] });
// A starter so a new fight is never an empty page: a tank hit, a get-out, a hit on everyone, a spread.
const STARTER = ['tank-hit', 'get-out', 'raidwide', 'spread'];

export default {
  id: 'fightmaker',
  name: 'Fight maker',
  icon: '🃏',
  group: 'make',
  order: 51,
  hint: 'make a boss fight from mechanic cards: phases, callouts, waits; fight it at once',
  init(S) {
    this.fight = null;
    this.phase = 0;
    this.sel = null;
    this.shelf = 'basics';
    this.dirty = false;
  },
  onOpen(S) {
    if (!this.fight) {
      const first = Object.keys(MADE_FIGHTS)[0];
      if (first) this.load(S, first);
    }
  },
  load(S, id) {
    this.fight = structuredClone(MADE_FIGHTS[id]);
    this.fight.phases ??= [{ at: 1, steps: [] }];
    this.phase = 0;
    this.sel = null;
    this.dirty = false;
    S.refreshPanel();
  },
  newFight(S) {
    let n = 1;
    while (MADE_FIGHTS[`fight${n}`]) n++;
    this.fight = blank(`fight${n}`, `New fight ${n}`);
    const C = fightCards();
    this.fight.phases[0].steps = STARTER.filter((c) => C[c]).map((card) => ({ card, cast: C[card].cast, sub: C[card].sub, gap: C[card].gap }));
    this.phase = 0;
    this.sel = null;
    this.dirty = true;
    S.easy?.sound('place');
    S.easy?.say('A new fight with four basics in it. Click cards to add more, rename the casts, then Fight it!', { mood: 'hop', ms: 4500 });
    S.refreshPanel();
  },
  changed(S, why) {
    this.dirty = true;
    if (why) S.easy?.sound('tick');
    S.refreshPanel();
  },
  ph() {
    return this.fight?.phases?.[this.phase] ?? null;
  },
  addCard(S, id) {
    const C = fightCards();
    const p = this.ph();
    if (!p || !C[id]) return;
    const at = this.sel != null ? this.sel + 1 : p.steps.length;
    p.steps.splice(at, 0, { card: id, cast: C[id].cast, sub: C[id].sub, gap: C[id].gap });
    this.sel = at;
    S.easy?.sound('place');
    this.changed(S);
  },
  move(S, d) {
    const p = this.ph();
    const i = this.sel;
    if (i == null || i + d < 0 || i + d >= p.steps.length) return;
    p.steps.splice(i + d, 0, ...p.steps.splice(i, 1));
    this.sel = i + d;
    this.changed(S, true);
  },
  remove(S) {
    const p = this.ph();
    if (this.sel == null) return;
    p.steps.splice(this.sel, 1);
    this.sel = p.steps.length ? Math.min(this.sel, p.steps.length - 1) : null;
    S.easy?.sound('remove');
    this.changed(S);
  },
  addPhase(S) {
    const ps = this.fight.phases;
    const last = Math.min(...ps.map((p) => p.at ?? 1));
    ps.push({ at: Math.max(0.1, Math.round((last - 0.3) * 20) / 20), name: `Phase ${ps.length + 1}!`, sub: 'She changes her moves!', steps: [] });
    this.phase = ps.length - 1;
    this.sel = null;
    S.easy?.say('A new phase. It starts at that much health: add its own cards (the old ones can come back too).', { ms: 4000 });
    this.changed(S);
  },
  // The fight as the game will read it (the steps' names and callouts trimmed, empty ones left to the card's own).
  clean() {
    const f = this.fight;
    return {
      id: f.id,
      name: f.name,
      ...(f.enrage ? { enrage: f.enrage } : {}),
      phases: f.phases.map((p) => ({ at: p.at ?? 1, ...(p.name ? { name: p.name } : {}), ...(p.sub ? { sub: p.sub } : {}), steps: p.steps.map((s) => ({ card: s.card, cast: s.cast, sub: s.sub, gap: Math.round(s.gap * 10) / 10 })) })),
    };
  },
  async save(S) {
    if (!this.fight) return;
    const f = this.clean();
    if (!f.phases.some((p) => p.steps.length)) return S.log('Put at least one card in the fight first.', 'warn');
    const file = `// "${f.name}", a boss fight made in Tengu Studio's Fight maker (docs/studio.md, "Fight maker"): mechanic cards in\n// phases (world/fightmaker.js). The studio writes this file (never by hand).\nexport default ${lit(f)};\n`;
    const r = await S.api.save(`src/data/fights/made/${f.id}.js`, file);
    if (!r.ok) return S.log(`Couldn't save the fight: ${r.why}`, 'err');
    MADE_FIGHTS[f.id] = f;
    const r2 = await this.saveIndex(S);
    if (!r2.ok) return S.log(`Saved, but not the list of made fights: ${r2.why}`, 'err');
    this.dirty = false;
    S.easy?.sound('save');
    S.log(`Saved the fight "${f.name}".`, 'ok');
    S.refreshPanel();
  },
  saveIndex(S) {
    const list = Object.keys(MADE_FIGHTS).sort();
    return S.api.save('src/data/fights/made/index.js', `// Boss fights made in Tengu Studio's Fight maker (docs/studio.md, "Fight maker"), by id: mechanic cards in phases\n// (world/fightmaker.js). A boss uses one with \`mech: 'made:<id>'\`. The studio writes these files (never by hand).\n${list.map((k) => `import ${k} from './${k}.js';`).join('\n')}${list.length ? '\n' : ''}\nexport const MADE_FIGHTS = {${list.length ? ` ${list.join(', ')} ` : ''}};\n`);
  },
  async removeFight(S) {
    const id = this.fight?.id;
    if (!id) return;
    if (!confirm(`Throw away the fight "${this.fight.name}"? (Undo: it stays in git until you commit.)`)) return;
    if (MADE_FIGHTS[id]) {
      await S.api.remove(`src/data/fights/made/${id}.js`);
      delete MADE_FIGHTS[id];
      await this.saveIndex(S);
    }
    this.fight = null;
    S.easy?.sound('remove');
    S.refreshPanel();
  },
  // Can a person get out of everything in it? The human-dodge check (core/fightfair.js), each phase played by a group
  // in Lady Chanterelle's room (two low ledges, like the boss room); under a second or two.
  checkFair(S) {
    const f = this.clean();
    if (!f.phases.some((p) => p.steps.length)) return S.log('Put at least one card in the fight first.', 'warn');
    this.fair = { sig: JSON.stringify(f), busy: true };
    S.refreshPanel();
    setTimeout(() => {
      try {
        const r = checkMadeFight(f);
        this.fair = { sig: JSON.stringify(f), ...r };
        S.easy?.sound(r.ok ? 'save' : 'remove');
        S.easy?.say(r.ok ? 'A person can get out of everything in it. Fair!' : 'Some of it a person can’t get out of in time: see the list.', { mood: r.ok ? 'happy' : 'oops', ms: 3500 });
      } catch (e) {
        this.fair = null;
        S.log(`The check didn't run: ${e.message}`, 'err');
      }
      S.refreshPanel();
    }, 30);
  },
  // The check's findings in plain words: [{ phase, cast, text }].
  fairWords() {
    return (this.fair?.problems ?? []).map(({ phase, what }) => {
      const m = /^(.*): from (-?\d+) px of the boss( \(up on a ledge\))?$/.exec(what);
      if (!m) return { phase, cast: what, text: what };
      const dx = Number(m[2]);
      return { phase, cast: m[1], text: `${m[1]}: someone ${Math.abs(dx)} px to her ${dx < 0 ? 'left' : 'right'}${m[3] ? ', up on a ledge,' : ''} can't get out in time` };
    });
  },
  // Fight it now: the blank boss room with a group, this fight on the stand-in (unsaved changes too).
  tryIt(S) {
    const f = this.clean();
    if (!f.phases.some((p) => p.steps.length)) return S.log('Put at least one card in the fight first.', 'warn');
    try {
      localStorage.setItem(TRY_KEY, JSON.stringify(f));
    } catch {
      // (no storage: the saved version plays)
    }
    const look = this.look ?? 'alder';
    window.open(`/tools/zz-bossroom.html?boss=made:${encodeURIComponent(f.id)}&art=${look}&name=${encodeURIComponent(f.name)}&group=1&job=${this.job ?? 'warrior'}&lv=14`, '_blank');
    S.easy?.say('Opened the boss room in a new tab: arrows to move, Z to attack, Space to jump.', { ms: 4000 });
  },
  // Give the fight to a boss (data/edits/mobs.js `mech`), or give a boss its own fight back.
  async giveTo(S, bossId) {
    const f = this.fight;
    const own = MOB_EDITS[bossId]?.mech == null ? MOBS[bossId].mech : MOB_EDITS[bossId].__ownMech;
    const back = bossId && MOBS[bossId].mech === `made:${f.id}`;
    if (!back && !confirm(`Give "${f.name}" to ${MOBS[bossId].name}? Its own fight is kept, and "Give it back" undoes this.`)) return;
    MOB_EDITS[bossId] ??= {};
    if (back) {
      delete MOB_EDITS[bossId].mech;
      MOBS[bossId].mech = MOB_EDITS[bossId].__ownMech ?? MOBS[bossId].mech;
      delete MOB_EDITS[bossId].__ownMech;
      if (!Object.keys(MOB_EDITS[bossId]).length) delete MOB_EDITS[bossId];
    } else {
      MOB_EDITS[bossId].__ownMech = own;
      MOB_EDITS[bossId].mech = `made:${f.id}`;
      MOBS[bossId].mech = `made:${f.id}`;
    }
    const file = `// The monsters edited in Tengu Studio's data editor (docs/studio.md, "Data"), by id: { 'field' or 'field.sub': value },\n// laid over data/mobs.js's own (edits/apply.js). The studio writes this file (never by hand).\n\nexport const MOB_EDITS = {\n${Object.entries(MOB_EDITS).map(([id, patch]) => `  ${/^[A-Za-z_$][\w$]*$/.test(id) ? id : JSON.stringify(id)}: ${lit(patch)},`).join('\n')}\n};\n`;
    const r = await S.api.save('src/data/edits/mobs.js', file);
    if (!r.ok) return S.log(`Couldn't save: ${r.why}`, 'err');
    S.log(back ? `${MOBS[bossId].name} has its own fight back.` : `${MOBS[bossId].name} fights with "${f.name}" now.`, 'ok');
    S.refreshPanel();
  },

  panel(S, el) {
    const ids = Object.keys(MADE_FIGHTS);
    const pick = h('select', {}, h('option', { value: '' }, ids.length ? '(pick a fight)' : '(no fights made yet)'), ...ids.map((k) => h('option', { value: k, selected: this.fight?.id === k }, MADE_FIGHTS[k].name ?? k)));
    pick.addEventListener('change', () => pick.value && this.load(S, pick.value));
    el.append(section('Fight', [h('div', { class: 'row' }, pick), buttons(button('＋ New fight', () => this.newFight(S), { kind: this.fight ? '' : 'main' }), button('Tune a real boss…', () => (S.easy?.workshop(true), S.openPanel('fight')), { title: 'The Boss fights tool: a boss’s own rotation as it plays, each cast’s timing tuned live' }))]));
    if (!this.fight) return el.append(note('Start a new fight: it comes with four basics, and every mechanic in the library is a card you click to add.'));
    const f = this.fight;

    // ---- name, enrage ----
    const name = h('input', { type: 'text', value: f.name, placeholder: 'The fight’s name' });
    name.addEventListener('change', () => {
      f.name = name.value.trim() || f.name;
      if (!MADE_FIGHTS[f.id]) f.id = slug(f.name);
      this.changed(S);
    });
    el.append(
      section('About it', [
        h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Name'), name),
        slider('Enrage after', { min: 0, max: 360, step: 15, get: () => f.enrage || 0, set: (v) => ((f.enrage = v), (this.dirty = true)), fmt: (v) => (v ? `${v} s` : 'never'), hint: 'After this long she hits harder, and a minute later comes a hit nobody lives through' }),
      ]),
    );

    // ---- the timeline ----
    const C = fightCards();
    const lists = madeLists(this.clean());
    // (the fairness check's findings, if it was run on the fight as it is now)
    const fresh = this.fair && this.fair.sig === JSON.stringify(this.clean());
    const unfair = new Set(fresh ? this.fairWords().map((q) => `${q.phase}|${q.cast}`) : []);
    const tl = h('div', { class: 'fm-timeline' });
    f.phases.forEach((p, pi) => {
      const secs = loopSecs(lists.find((q) => q.at === (p.at ?? 1))?.list ?? []);
      const head = h('div', { class: 'fm-phasehead' + (pi === this.phase ? ' on' : ''), onClick: () => ((this.phase = pi), (this.sel = null), S.refreshPanel()) },
        h('b', {}, pi === 0 ? 'Opening' : `Phase ${pi + 1}`),
        h('span', { class: 'fm-hp' }, pi === 0 ? 'from the start' : `from ${Math.round((p.at ?? 1) * 100)}% health`),
        h('span', { class: 'fm-secs', title: 'One go round this phase: every wait and every cast' }, p.steps.length ? `${Math.round(secs)} s a round` : 'empty'),
      );
      const row = h('div', { class: 'fm-row' });
      p.steps.forEach((s, si) => {
        const card = C[s.card];
        const w = Math.max(70, Math.round(((s.gap ?? 2) + (card?.dur ?? 2)) * 15));
        row.append(
          h('div', { class: 'fm-chip' + (pi === this.phase && si === this.sel ? ' sel' : '') + (card ? '' : ' gone') + (unfair.has(`${p.at ?? 1}|${s.cast}`) ? ' unfair' : ''), style: { width: `${w}px` }, title: `${s.cast}: “${s.sub ?? ''}” (wait ${s.gap} s, cast ${card?.dur ?? '?'} s)`, onClick: () => ((this.phase = pi), (this.sel = si), S.easy?.sound('pick'), S.refreshPanel()) },
            h('span', { class: 'fm-wait', style: { width: `${Math.round(((s.gap ?? 2) / ((s.gap ?? 2) + (card?.dur ?? 2))) * 100)}%` } }),
            h('span', { class: 'fm-ico' }, card?.icon ?? '?'),
            h('span', { class: 'fm-name' }, s.cast),
          ),
        );
      });
      if (!p.steps.length) row.append(h('div', { class: 'fm-empty' }, pi === this.phase ? 'Click cards below to fill this phase' : 'No cards yet'));
      tl.append(h('div', { class: 'fm-phase' + (pi === this.phase ? ' on' : '') }, head, row));
    });
    el.append(section('Timeline', [tl, buttons(button('＋ Add a phase', () => this.addPhase(S), { title: 'A new set of moves from a lower health' }), f.phases.length > 1 && this.phase > 0 ? button('Remove this phase', () => (f.phases.splice(this.phase, 1), (this.phase = 0), (this.sel = null), this.changed(S))) : null), note('Each chip is a cast: the pale part is the wait before it, the rest its cast bar. A round of 25 to 60 seconds reads well; a whole fight 1½ to 2 minutes.')]));

    // ---- the phase or the cast picked ----
    const p = this.ph();
    const s = this.sel != null ? p?.steps[this.sel] : null;
    if (s) {
      const card = C[s.card];
      const cast = h('input', { type: 'text', value: s.cast, placeholder: card?.cast });
      cast.addEventListener('change', () => ((s.cast = cast.value.trim() || card.cast), this.changed(S)));
      const sub = h('textarea', { rows: 2, class: 'plain', placeholder: card?.sub }, s.sub ?? '');
      sub.addEventListener('change', () => ((s.sub = sub.value.trim() || card.sub), this.changed(S)));
      el.append(
        section(`${card?.icon ?? ''} ${card?.name ?? s.card}`, [
          h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Cast name'), cast),
          h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Callout'), sub),
          slider('Wait before', { min: 1.2, max: 6, step: 0.1, get: () => s.gap, set: (v) => ((s.gap = v), (this.dirty = true)), fmt: (v) => `${Number(v).toFixed(1)} s`, hint: 'How long after the last cast this one starts (at least 1.2 s, so two never land on top of each other)' }),
          facts([['Cast bar', `${card?.dur ?? '?'} s (kept as the library tuned it: fair to a person)`], ['Original', card?.cast ?? s.card]]),
          buttons(button('◀', () => this.move(S, -1), { title: 'Earlier' }), button('▶', () => this.move(S, 1), { title: 'Later' }), button('Copy', () => (p.steps.splice(this.sel + 1, 0, structuredClone(s)), this.sel++, this.changed(S, true))), button('Remove', () => this.remove(S), { kind: 'danger' })),
        ]),
      );
    } else if (p && this.phase > 0) {
      const pname = h('input', { type: 'text', value: p.name ?? '', placeholder: 'What she shouts as it starts' });
      pname.addEventListener('change', () => ((p.name = pname.value.trim()), this.changed(S)));
      const psub = h('input', { type: 'text', value: p.sub ?? '', placeholder: 'The line under it' });
      psub.addEventListener('change', () => ((p.sub = psub.value.trim()), this.changed(S)));
      el.append(section(`Phase ${this.phase + 1}`, [slider('Starts at', { min: 5, max: 95, step: 5, get: () => Math.round((p.at ?? 1) * 100), set: (v) => ((p.at = v / 100), (this.dirty = true)), fmt: (v) => `${v}% health` }), h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Callout'), pname), h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Under it'), psub)]));
    }

    // ---- the cards ----
    const tabs = h('div', { class: 'fm-tabs' }, ...SHELVES.map(([id, label, hint]) => h('button', { class: 'fm-tab' + (this.shelf === id ? ' on' : ''), title: hint, onClick: () => ((this.shelf = id), S.refreshPanel()) }, label)));
    const grid = h('div', { class: 'fm-cards' });
    for (const c of Object.values(C).filter((c) => c.shelf === this.shelf)) {
      grid.append(h('button', { class: 'fm-card', title: `${c.sub} (cast bar ${c.dur} s)`, onClick: () => this.addCard(S, c.id) }, h('span', { class: 'fm-ico' }, c.icon), h('span', {}, c.name)));
    }
    el.append(section(`Cards: add to ${this.phase === 0 ? 'the opening' : `phase ${this.phase + 1}`}${s ? ', after the one picked' : ''}`, [tabs, grid, note('Hover a card to see what it does and the callout it comes with.')]));

    // ---- try, save, give ----
    const looks = Object.values(MOBS).filter((m) => m.boss && m.art && !String(m.id).startsWith('made:')).slice(0, 60);
    const look = h('select', { title: 'Who stands in for the boss while you try it' }, ...looks.map((m) => h('option', { value: m.id, selected: (this.look ?? 'alder') === m.id }, m.name.split(',')[0])));
    look.addEventListener('change', () => (this.look = look.value));
    const bosses = Object.values(MOBS).filter((m) => m.boss && m.mech);
    const give = h('select', {}, h('option', { value: '' }, 'Give it to a boss…'), ...bosses.map((m) => h('option', { value: m.id }, `${m.mech === `made:${f.id}` ? '✓ ' : ''}${m.name.split(',')[0]}`)));
    give.addEventListener('change', () => give.value && this.giveTo(S, give.value));
    const users = bosses.filter((m) => m.mech === `made:${f.id}`);
    el.append(
      section('Try it and keep it', [
        h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Stand-in'), look),
        buttons(button('⚔ Fight it', () => this.tryIt(S), { kind: 'main', title: 'The blank boss room with a group, in a new tab (unsaved changes too)' }), button(this.dirty ? 'Save •' : 'Saved ✓', () => this.save(S), { kind: this.dirty ? '' : 'tiny' })),
        buttons(button(this.fair?.busy ? 'Checking…' : '✓ Can a person dodge it?', () => this.checkFair(S), { title: 'The human-dodge check: half a second to react, walking speed, a jump; from every spot round her' })),
        fresh && !this.fair.busy
          ? this.fair.ok
            ? note(`Fair: a person can get out of all ${this.fair.casts} warnings, from every spot round her.`, 'ok')
            : h('div', {}, ...this.fairWords().map((q) => h('div', { class: 'finding warn' }, h('span', { class: 'n' }, '!'), h('div', {}, `${q.phase < 1 ? `Phase from ${Math.round(q.phase * 100)}%: ` : ''}${q.text}`))), note('Give the cast before it a longer wait, or move it: the red chips are the ones.'))
          : this.fair && !this.fair.busy
            ? note('Changed since the last check: check again.')
            : null,
        h('div', { class: 'row' }, give),
        users.length ? note(`Used by ${users.map((m) => m.name.split(',')[0]).join(', ')}. Pick it again in the list to give it back its own fight.`) : null,
        buttons(button('Throw this fight away', () => this.removeFight(S), { kind: 'tiny' })),
      ]),
    );
  },
  keys: [{ key: 's', ctrl: true, label: 'Save the fight (Fight maker)', run: (S) => S.open === 'fightmaker' && S.plugins.find((p) => p.id === 'fightmaker').save(S) }],
};
