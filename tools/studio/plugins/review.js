// Review (the top bar's ⭐ Review): every change Claude puts up for the player, as a card: what changed in plain words,
// the before and after pictures side by side, 👍 Looks good or 👎 Not yet, a comment, and "Make this a rule". The
// answers are read at the start of the next session (tools/studio/status.mjs). Cards are made with
// `node tools/studio/review.mjs add ...` and live in the outbox (studio/reviews/<id>.json and its pictures).
// A pick card (`review.mjs pick ...`, `options`: [{ key, label, pic }]) asks "which one?" instead: a concept sheet's
// directions, each with its own picture and a Pick button. Any picture opens big (`view`): the whole window, Before
// and After (or A, B, C) swapped in place with Space, so a change is seen by flicking, not by squinting at two
// thumbnails. A card answered in chat instead (`review.mjs approved ...`, `where: 'chat'`) says so.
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
    if (patch.verdict === 'pick') S.easy?.say(`Noted: ${patch.pick} it is.`, { mood: 'happy', ms: 2200 });
    await this.load(S);
    S.refreshPanel();
  },
  // The big view: one picture at a time filling the window, the others a key away in the same place.
  view(S, c, start = 0) {
    const shots = c.options
      ? c.options.filter((o) => o.pic).map((o) => ({ label: `${o.key}  ${o.label ?? ''}`.trim(), src: o.pic, key: o.key }))
      : [c.before && { label: 'Before', src: c.before }, c.after && { label: 'After', src: c.after }].filter(Boolean);
    if (!shots.length) return;
    document.getElementById('bigview')?.remove();
    let i = Math.max(0, Math.min(start, shots.length - 1));
    const img = h('img', { class: 'bigpic', title: 'Click for full size and back' });
    const tabs = h('div', { class: 'bigtabs' });
    const body = h('div', { class: 'bigbody' }, img);
    const close = () => {
      box.remove();
      removeEventListener('keydown', key, true);
    };
    const show = () => {
      img.src = S.api.outUrl(shots[i].src);
      // (replaceChildren would print a null as the word "null")
      tabs.replaceChildren(...[
        ...shots.map((s, k) => button(s.label, () => ((i = k), show()), { kind: k === i ? 'main' : '' })),
        c.options && !c.verdict ? button(`✔ Pick ${shots[i].key}`, () => (close(), this.answer(S, c, { verdict: 'pick', pick: shots[i].key })), { kind: 'main pickbtn' }) : null,
      ].filter(Boolean));
    };
    const key = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'ArrowDown') i = (i + 1) % shots.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') i = (i + shots.length - 1) % shots.length;
      else if (/^[1-9]$/.test(e.key) && Number(e.key) <= shots.length) i = Number(e.key) - 1;
      else return;
      e.preventDefault();
      e.stopPropagation();
      if (box.isConnected) show();
    };
    const box = h('div', { id: 'bigview' },
      h('div', { class: 'bigbar' },
        h('b', {}, c.title),
        tabs,
        h('span', { class: 'bighelp' }, shots.length > 1 ? 'Space swaps them in place · click the picture for full size · Esc closes' : 'Click the picture for full size · Esc closes'),
        button('✕', close, { title: 'Close (Esc)' }),
      ),
      body,
    );
    img.addEventListener('click', () => body.classList.toggle('full'));
    body.addEventListener('click', (e) => e.target === body && close());
    addEventListener('keydown', key, true);
    document.body.append(box);
    show();
  },
  panel(S, el) {
    const list = this.cards.filter((c) => this.showAll || !c.verdict);
    el.append(section('Waiting for you', [
      note(list.length ? 'What I changed, before and after. Say yes, or not yet with what to change.' : this.cards.length ? 'Nothing waiting: you\'ve answered every one.' : 'Nothing to review yet. When I change something, it shows up here.'),
      buttons(button(this.showAll ? 'Only the waiting ones' : 'Show the answered ones too', () => ((this.showAll = !this.showAll), S.refreshPanel()))),
    ]));
    for (const c of list) {
      const comment = h('textarea', { class: 'reviewcomment', placeholder: 'What to change (optional)' }, c.comment ?? '');
      const big = (k) => ({ title: 'See it big', onClick: () => this.view(S, c, k) });
      const pics = c.options
        ? h('div', { class: 'pickrow' }, c.options.map((o, k) => h('figure', { class: c.pick === o.key ? 'picked' : '' },
          o.pic ? h('img', { src: S.api.outUrl(o.pic), ...big(k) }) : null,
          h('figcaption', {}, h('b', {}, o.key), o.label ? ' ' + o.label : ''),
          button(c.pick === o.key ? '✔ Picked' : `Pick ${o.key}`, () => this.answer(S, c, { verdict: 'pick', pick: o.key, comment: comment.value }), { kind: c.pick === o.key ? 'main' : '' }),
        )))
        : h('div', { class: 'beforeafter' },
          c.before ? h('figure', {}, h('img', { src: S.api.outUrl(c.before), ...big(0) }), h('figcaption', {}, 'Before')) : null,
          c.after ? h('figure', {}, h('img', { src: S.api.outUrl(c.after), ...big(c.before ? 1 : 0) }), h('figcaption', {}, 'After')) : null,
        );
      const head = h('div', { class: 'reviewhead' }, h('b', {}, c.title), h('span', { class: 'dim' }, (c.where === 'chat' ? 'said in chat · ' : '') + new Date(c.at).toLocaleDateString()));
      if (c.options) {
        el.append(h('div', { class: 'reviewcard' + (c.verdict ? ' yes' : '') },
          head,
          c.said ? h('p', { class: 'reviewsaid' }, c.said) : null,
          pics,
          comment,
          buttons(
            button('🔍 See them big', () => this.view(S, c, Math.max(0, c.options.findIndex((o) => o.key === c.pick)))),
            button('👎 None of these', () => this.answer(S, c, { verdict: 'no', pick: null, comment: comment.value }), { kind: c.verdict === 'no' ? 'danger' : '' }),
          ),
        ));
        continue;
      }
      el.append(h('div', { class: 'reviewcard' + (c.verdict ? ' ' + c.verdict : '') },
        head,
        c.said ? h('p', { class: 'reviewsaid' }, c.said) : null,
        pics,
        comment,
        buttons(
          c.before || c.after ? button('🔍 See it big', () => this.view(S, c, c.before && c.after ? 1 : 0)) : null,
          button('👍 Looks good', () => this.answer(S, c, { verdict: 'yes', comment: comment.value }), { kind: c.verdict === 'yes' ? 'main' : '' }),
          button('👎 Not yet', () => this.answer(S, c, { verdict: 'no', comment: comment.value }), { kind: c.verdict === 'no' ? 'danger' : '' }),
          button('📜 Make it a rule', () => (comment.value.trim() ? S.plugins.find((p) => p.id === 'notes').makeRule(S, comment.value, `the review "${c.title}"`) : S.easy?.say('Write the rule in the comment box first.', { ms: 2500 }))),
        ),
      ));
    }
  },
};
