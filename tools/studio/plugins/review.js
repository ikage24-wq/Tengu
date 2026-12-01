// Review (the top bar's ⭐ Review): every change Claude puts up for the player, as a card: what changed in plain words,
// the before and after pictures side by side, 👍 Looks good or 👎 Not yet, a comment, and "Make this a rule". The
// answers are read at the start of the next session (tools/studio/status.mjs). Cards are made with
// `node tools/studio/review.mjs add ...` and live in the outbox (studio/reviews/<id>.json and its pictures).
import { section, button, buttons, note, h } from '../core/ui.js';

export default {
  id: 'review',
  name: 'Review',
  rail: false,
  icon: '⭐',
  group: 'check',
  order: 4,
  hint: 'Claude\'s changes, before and after: say yes or not yet',
  init(S) {
    this.cards = [];
    this.showAll = false;
    this.load(S);
    setInterval(() => this.load(S, true), 60000);
  },
  async load(S, quiet) {
    const ls = await S.api.outls('studio/reviews');
    const names = (ls.files ?? []).filter((f) => f.name.endsWith('.json')).map((f) => f.name);
    const all = await Promise.all(names.map((n) => fetch(S.api.outUrl('studio/reviews/' + n), { cache: 'no-store' }).then((r) => r.json()).then((j) => ({ ...j, file: n })).catch(() => null)));
    this.cards = all.filter(Boolean).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    const waiting = this.cards.filter((c) => !c.verdict).length;
    const btn = document.getElementById('reviewbtn');
    if (btn) {
      btn.textContent = waiting ? `⭐ Review (${waiting})` : '⭐ Review';
      btn.classList.toggle('waiting', waiting > 0);
    }
    if (!quiet && S.open === 'review') S.refreshPanel();
  },
  async answer(S, c, patch) {
    const data = { ...c, ...patch, answeredAt: new Date().toISOString(), seen: false };
    delete data.file;
    await S.api.out('studio/reviews/' + c.file, new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    S.easy?.sound(patch.verdict === 'yes' ? 'happy' : 'pick');
    if (patch.verdict === 'yes') S.easy?.say('Noted: you like it.', { mood: 'happy', ms: 2000 });
    if (patch.verdict === 'no') S.easy?.say('Noted. Say what to change in the comment and I\'ll redo it.', { mood: 'hop', ms: 3500 });
    await this.load(S);
    S.refreshPanel();
  },
  panel(S, el) {
    const list = this.cards.filter((c) => this.showAll || !c.verdict);
    el.append(section('Waiting for you', [
      note(list.length ? 'What I changed, before and after. Say yes, or not yet with what to change.' : this.cards.length ? 'Nothing waiting: you\'ve answered every one.' : 'Nothing to review yet. When I change something, it shows up here.'),
      buttons(button(this.showAll ? 'Only the waiting ones' : 'Show the answered ones too', () => ((this.showAll = !this.showAll), S.refreshPanel()))),
    ]));
    for (const c of list) {
      const comment = h('textarea', { class: 'reviewcomment', placeholder: 'What to change (optional)' }, c.comment ?? '');
      const pics = h('div', { class: 'beforeafter' },
        c.before ? h('figure', {}, h('img', { src: S.api.outUrl(c.before) }), h('figcaption', {}, 'Before')) : null,
        c.after ? h('figure', {}, h('img', { src: S.api.outUrl(c.after) }), h('figcaption', {}, 'After')) : null,
      );
      el.append(h('div', { class: 'reviewcard' + (c.verdict ? ' ' + c.verdict : '') },
        h('div', { class: 'reviewhead' }, h('b', {}, c.title), h('span', { class: 'dim' }, new Date(c.at).toLocaleDateString())),
        c.said ? h('p', { class: 'reviewsaid' }, c.said) : null,
        pics,
        comment,
        buttons(
          button('👍 Looks good', () => this.answer(S, c, { verdict: 'yes', comment: comment.value }), { kind: c.verdict === 'yes' ? 'main' : '' }),
          button('👎 Not yet', () => this.answer(S, c, { verdict: 'no', comment: comment.value }), { kind: c.verdict === 'no' ? 'danger' : '' }),
          button('📜 Make it a rule', () => (comment.value.trim() ? S.plugins.find((p) => p.id === 'notes').makeRule(S, comment.value, `the review "${c.title}"`) : S.easy?.say('Write the rule in the comment box first.', { ms: 2500 }))),
        ),
      ));
    }
  },
};
