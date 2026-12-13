// Finish board: what is finished and what is left, area by area in the order a new player meets them, read from the
// game itself by tools/studio/finish.mjs (how each kind is judged: its header). The server reads it with a child
// process (/api/finish), so it is never a stale copy. The 🏁 chip in the top bar shows the share finished and opens
// this page. Below the board: the health check (tools/studio/health.mjs), its last result and a button to run it
// hidden. Made 2026-12-13, so the player sees what's left without asking.
import { section, button, buttons, note, h } from '../core/ui.js';
import { MAPS } from '../../../src/data/maps.js';

const KINDS = [['maps', 'Maps'], ['monsters', 'Monsters'], ['bosses', 'Bosses'], ['sounds', 'Sounds'], ['text', 'Text'], ['screens', 'Screens']];
const pct = (d, t) => (t ? Math.round((100 * d) / t) : 0);
const bar = (d, t) => h('div', { class: `fbar${d >= t && t ? ' all' : ''}`, title: `${d} of ${t}` }, h('i', { style: { width: `${pct(d, t)}%` } }));
const at = (iso) => {
  const d = new Date(iso);
  const day = d.toDateString() === new Date().toDateString() ? 'today' : d.toLocaleDateString();
  return `${day} at ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};
const MARK = { fine: '✓', look: '👀', broken: '✖' };
const HOUR = 3600e3;

export default {
  id: 'finish',
  name: 'Finish board',
  icon: '🏁',
  group: 'check',
  order: 1,
  hint: 'what is finished and what is left, area by area, read from the game itself; and the health check',
  init() {
    this.board = null;
    this.why = null;
    this.loading = false;
    this.health = null;
    this.only = true;
    this.area = null;
    this.timer = null;
  },
  chip() {
    const b = document.getElementById('finishbtn');
    if (b && this.board) b.textContent = `🏁 ${pct(this.board.overall.done, this.board.overall.total)}%`;
  },
  async load(S, fresh = false) {
    if (this.loading) return;
    this.loading = true;
    if (S.open === this.id) S.refreshPanel();
    const b = await S.api.finish(fresh);
    this.loading = false;
    if (b?.overall) {
      this.board = b;
      this.why = null;
    } else this.why = b?.why ?? 'the finish board gave no answer';
    this.chip();
    if (S.open === this.id) S.refreshPanel();
  },
  async loadHealth(S) {
    const r = await S.api.health();
    if (!r.ok) return;
    const was = this.health?.running;
    this.health = r;
    if (was && !r.running) S.log(`The health check is done: ${r.last?.verdict ?? 'no result'}.`, r.last?.ok ? 'ok' : 'warn');
    if (S.open === this.id) S.refreshPanel();
  },
  async run(S, quick) {
    const r = await S.api.healthRun(quick);
    if (!r.ok) return S.log(r.why ?? "Couldn't start the health check.", 'warn');
    S.log(r.already ? 'A health check is already running.' : `The health check started, hidden (about ${quick ? 2 : 5} minutes). Keep working: its result shows here.`, 'ok');
    await this.loadHealth(S);
  },
  onOpen(S) {
    // (a board more than an hour old is read again: about 2 s, by the server)
    if (!this.board || Date.now() - new Date(this.board.made).getTime() > HOUR) this.load(S, Boolean(this.board));
    this.loadHealth(S);
    clearInterval(this.timer);
    this.timer = setInterval(() => (this.health?.running ? this.loadHealth(S) : null), 4000);
  },
  onClose() {
    clearInterval(this.timer);
    this.timer = null;
  },
  areaCard(S, r, next) {
    const all = KINDS.reduce((s, [k]) => s + r[k].length, 0);
    const left = KINDS.reduce((s, [k]) => s + r[k].filter((i) => !i.done).length, 0);
    const open = this.area === r.area;
    const lv = r.kind === 'dungeon' ? `dungeon, Lv ${r.level}` : r.ownLevel ? `Lv ${r.level}` : '';
    const card = h('div', { class: `farea${left ? '' : ' done'}${next ? ' next' : ''}` },
      h('div', { class: 'head', title: open ? 'Fold it' : 'What is left here', onClick: () => ((this.area = open ? null : r.area), S.refreshPanel()) },
        h('span', { class: 'nm' }, r.area),
        lv ? h('span', { class: 'left' }, lv) : null,
        bar(all - left, all),
        h('span', { class: 'left' }, left ? `${left} left` : 'finished ✓')));
    if (!open) return card;
    for (const [k, title] of KINDS) {
      const items = r[k];
      if (!items.length) continue;
      const todo = items.filter((i) => !i.done);
      card.append(h('div', { class: 'fkind' }, `${title}: ${items.length - todo.length} of ${items.length}${todo.length ? '' : ' ✓'}`));
      for (const i of todo) {
        const go = k === 'maps' && MAPS[i.id] ? h('a', { title: 'Open this map in the studio', onClick: (e) => (e.stopPropagation(), S.goTo(i.id)) }, ' open ▸') : null;
        card.append(h('div', { class: 'fitem' }, `${i.name}${i.level ? ` (Lv ${i.level})` : ''}`, h('span', { class: 'why' }, ` — ${i.cant ? `can't tell: ${i.cant}` : i.why}`), go));
      }
    }
    return card;
  },
  panel(S, el) {
    const b = this.board;
    if (!b) {
      el.append(section('The game so far', [note(this.loading ? 'Reading the game…' : this.why ? `Couldn't read the board: ${this.why}` : 'Not read yet.', this.why ? 'warn' : ''), buttons(button('Read the game', () => this.load(S, true), { kind: 'main' }))]));
    } else {
      const o = b.overall;
      el.append(section('The game so far', [
        h('div', { class: 'row' }, h('span', { class: 'fbig' }, `${pct(o.done, o.total)}%`), h('span', { class: 'dim' }, `finished: ${o.done} of ${o.total}`)),
        bar(o.done, o.total),
        ...KINDS.map(([k, title]) => {
          const t = b.totals[k];
          return h('div', { class: 'row' }, h('span', { class: 'lab' }, title), bar(t.done, t.total), h('span', { class: 'dim', style: { flex: '0 0 auto' } }, `${t.done} of ${t.total}${t.cant ? `, ${t.cant} can't tell` : ''}`));
        }),
        b.failed?.length ? note(`A reading failed: ${b.failed.join('; ')}`, 'warn') : null,
        note(`Next to finish: ${b.next ?? 'nothing, the board is empty'}.`, 'ok'),
        note(this.loading ? 'Reading the game again…' : `Read ${at(b.made)}, from the game's own data and code: no list is kept by hand.`),
        buttons(
          button('Read the game again', () => this.load(S, true), { kind: 'main', title: 'About 2 seconds' }),
          b.next ? button('Show what is next', () => ((this.area = b.next), (this.only = true), S.refreshPanel())) : null,
        ),
      ].filter(Boolean), { id: 'finish-all' }));
      const areas = b.areas.filter((r) => KINDS.some(([k]) => r[k].length));
      const leftIn = (r) => KINDS.some(([k]) => r[k].some((i) => !i.done));
      const done = areas.filter((r) => !leftIn(r)).length;
      el.append(section('Area by area, in the order a new player meets them', [
        h('label', { class: 'row toggle', title: 'Hide the areas with nothing left' }, h('input', { type: 'checkbox', checked: this.only || undefined, onChange: (e) => ((this.only = e.target.checked), S.refreshPanel()) }), h('span', {}, `Only what is left (${done} of ${areas.length} areas are finished)`)),
        ...areas.filter((r) => !this.only || leftIn(r)).map((r) => this.areaCard(S, r, r.area === b.next)),
      ], { id: 'finish-areas' }));
      const never = b.leftovers?.never ?? [];
      if (never.length) el.append(section(`Leftovers: ${never.length} folder${never.length > 1 ? 's' : ''} the game never loads`, never.map((f) => h('div', { class: 'fitem' }, `${f.folder}`, h('span', { class: 'why' }, ` — ${f.files} file${f.files > 1 ? 's' : ''}`))), { open: false, id: 'finish-left' }));
    }
    // ---- the health check ----
    const H = this.health;
    const last = H?.last;
    el.append(section('Health check', [
      note('Every whole-game check in one go, hidden: every studio button pressed, every map checked, the stuck finder, the picture guard, this board, and tools nothing uses any more.'),
      H?.running ? note(`Running since ${at(H.since)}${H.quick ? ' (the quick one)' : ''}. Keep working: the result shows here when it is done.`, 'ok') : null,
      last ? h('div', { class: 'row' }, h('span', { class: 'fbig', style: { fontSize: '16px' } }, `${last.ok ? '✓' : '✖'} ${last.verdict}`), h('span', { class: 'dim' }, `${at(last.when)}${last.quick ? ', the quick one' : ''}, took ${last.took} s`)) : note('No health check has run yet.'),
      ...(last?.steps ?? []).flatMap((s) => [
        h('div', { class: `fitem f-${s.state}` }, `${MARK[s.state] ?? ''} ${s.name}`, h('span', { class: 'why' }, ` — ${s.line}`)),
        ...(s.state === 'fine' ? [] : s.more.slice(0, 12).map((m) => h('div', { class: 'fitem', style: { paddingLeft: '22px' } }, h('span', { class: 'why' }, m)))),
      ]),
      H?.running ? null : buttons(
        button('Run it now (about 5 minutes)', () => this.run(S, false), { kind: 'main', whole: true }),
        button('The quick one (2 minutes)', () => this.run(S, true), { whole: true }),
      ),
    ].filter(Boolean), { id: 'finish-health' }));
  },
};
