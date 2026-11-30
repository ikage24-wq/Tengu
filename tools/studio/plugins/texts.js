// Text: every line the player reads in one place (core/texts.js: scenes, quests, townsfolk, the sweethearts, the
// adventurers, the Mochi diary, items, skills, jobs, monsters, maps), searchable, by where it lives, with what a
// read-through would catch marked; a scene's line opens in the Scenes tool to edit; the whole list (or what's
// found) saved for a read-through.
import { gatherTexts, textIssues } from '../core/texts.js';
import { section, toggle, button, buttons, note, facts, h } from '../core/ui.js';

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

export default {
  id: 'texts',
  name: 'Text',
  icon: '✍',
  group: 'check',
  order: 40,
  hint: 'every line the player reads: search it, see where it lives, catch slips, edit scene lines',
  init(S) {
    this.q = '';
    this.only = false;
    this.notes = false;
    this.off = new Set();
    this.limit = 150;
    this.all = null;
    void S;
  },
  load() {
    this.all = gatherTexts().map((t) => ({ ...t, issues: textIssues(t) }));
  },
  shown() {
    const q = this.q.toLowerCase();
    return this.all.filter((t) => !this.off.has(t.source) && (!q || t.text.toLowerCase().includes(q) || t.path.toLowerCase().includes(q)) && (!this.only || t.issues.some((i) => i.sev !== 'info' || this.notes)));
  },
  open(S, t) {
    if (t.scene == null) return S.log(`${t.source}: ${t.path} (a ${t.source.toLowerCase()} table in data/)`);
    const P = S.plugins.find((p) => p.id === 'scene');
    P.sceneId = t.scene;
    P.sel = [t.step];
    S.openPanel('scene');
  },
  async saveList(S, list) {
    const lines = [`# Every line the player reads (${list.length}), ${new Date().toLocaleString()}`, ''];
    let src = null;
    for (const t of list) {
      if (t.source !== src) lines.push('', `## ${(src = t.source)}`, '');
      lines.push(`- ${t.text.replace(/\n/g, ' ')}  _(${t.path})_${t.issues.length ? `  **${t.issues.map((i) => i.msg).join('; ')}**` : ''}`);
    }
    const name = `studio/text/lines-${stamp()}.md`;
    const r = await S.api.out(name, new Blob([lines.join('\n')], { type: 'text/markdown' }));
    S.log(r.ok ? `Saved ${list.length} lines: ${name}` : `Couldn't save: ${r.why}`, r.ok ? 'ok' : 'err');
  },
  panel(S, el) {
    if (!this.all) this.load();
    const sources = [...new Set(this.all.map((t) => t.source))];
    const shown = this.shown();
    const caught = this.all.filter((t) => t.issues.some((i) => i.sev !== 'info')).length;
    const noted = this.all.filter((t) => t.issues.length).length;
    const search = h('input', { type: 'search', placeholder: 'find words, a name, a scene…', class: 'search wide', value: this.q });
    let timer = null;
    search.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        this.q = search.value;
        this.limit = 150;
        S.refreshPanel();
        const again = document.querySelector('#panelbody input[type=search]');
        again?.focus();
        again?.setSelectionRange(again.value.length, again.value.length);
      }, 220);
    });
    el.append(section('Every line', [
      facts([['Lines', String(this.all.length)], ['Caught', String(caught)], ['Noted (no stop, long, said twice)', String(noted - caught)], ['Showing', String(shown.length)]]),
      search,
      h('div', { class: 'chips' }, sources.map((s) => h('span', { class: 'chip' + (this.off.has(s) ? '' : ' on'), onClick: () => (this.off.has(s) ? this.off.delete(s) : this.off.add(s), S.refreshPanel()) }, `${s} ${this.all.filter((t) => t.source === s).length}`))),
      toggle('Only what the checks caught', () => this.only, (v) => ((this.only = v), S.refreshPanel())),
      this.only ? toggle('…and the notes (no stop at the end, long lines, a word said twice)', () => this.notes, (v) => ((this.notes = v), S.refreshPanel())) : null,
      buttons(button('Save this list for a read-through', () => this.saveList(S, shown)), button('Gather again', () => (this.load(), S.refreshPanel()))),
    ].filter(Boolean), { id: 'texts-top' }));
    const rows = shown.slice(0, this.limit).map((t) => h('div', { class: `finding ${t.issues.some((i) => i.sev === 'bad') ? 'bad' : t.issues.some((i) => i.sev === 'warn') ? 'warn' : ''}`, title: t.scene != null ? 'Open in the Scenes tool' : t.path, onClick: () => this.open(S, t) }, [
      h('span', { class: 'n' }, t.scene != null ? '❝' : t.kind === 'name' ? 'N' : '·'),
      h('div', {}, [h('div', { class: 'said' }, t.text), h('div', { class: 'dim' }, `${t.source} · ${t.path}${t.issues.length ? ` · ${t.issues.map((i) => i.msg).join('; ')}` : ''}`)]),
    ]));
    el.append(section(`Lines${shown.length > this.limit ? ` (the first ${this.limit} of ${shown.length})` : ''}`, [
      ...rows,
      shown.length > this.limit ? buttons(button('Show more', () => ((this.limit += 300), S.refreshPanel()))) : null,
      shown.length ? null : note('Nothing matches.'),
    ].filter(Boolean), { id: 'texts-list' }));
  },
};
