// Check (the easy studio's third mode, docs/studio.md "The easy studio"): the room checker (plugins/check.js,
// core/checks.js) read out kindly: a score with stars, the few things worth fixing first in plain words, each
// with a button that does the fix or takes you to it (add a light, dress a bare wall, show me where), numbered
// marks on the room where they are, and "Check again". The full report stays in the Workshop's Check tool.
import { section, button, buttons, note, h } from '../core/ui.js';

// What each finding's button does: [label, (S, f) => ...]
const FIXES = {
  'bare-walls': [['✨ Dress the wall', (S) => build(S).cosy(S, 'dress')]],
  dressed: [['✨ Make it cosy', (S) => build(S).cosy(S, 'dress')]],
  'flat-light': [['💡 Add a light', (S) => hold(S, 'lights', { kind: 'light', id: 'pool', label: 'Light pool' }, 'Drop a light pool where a lamp or window glows; corners can stay darker.')]],
  'light-sources': [['💡 Lights', (S) => hold(S, 'lights', null, 'Give each glow something that makes it: a lantern, a candle, a window.')]],
  stamped: [['🎲 How to vary it', (S) => S.easy?.say('Click one of the copies and press "🎲 Another look" on its card, or flip it.', { ms: 5000 })]],
  'floor-clutter': [['🧹 Eraser', (S) => (S.easy?.setMode('build'), build(S).pickCat(S, 'eraser'))]],
};
const build = (S) => S.plugins.find((p) => p.id === 'build');
function hold(S, cat, part, tip) {
  S.easy?.setMode('build');
  const B = build(S);
  B.pickCat(S, cat);
  if (part) {
    B.held = part;
    B.tray(S);
  }
  if (tip) S.easy?.say(tip, { ms: 5000 });
}
const stars = (score) => '★'.repeat(Math.round(score / 20)).padEnd(5, '☆');

export default {
  id: 'checkup',
  name: 'Check',
  rail: false,
  icon: '✓',
  group: 'check',
  order: 1,
  hint: 'the easy check: a score, the few fixes that matter, one click each',
  init(S) {
    this.res = null;
    this.busy = false;
    S.on('map', () => {
      this.res = null;
      if (S.open === 'checkup') this.run(S);
    });
  },
  onOpen(S) {
    if (!this.res) this.run(S);
  },
  async run(S) {
    const C = S.plugins.find((p) => p.id === 'check');
    if (!C || this.busy) return;
    this.busy = true;
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 30));
    try {
      await C.run(S);
      this.res = C.result;
    } catch (e) {
      S.log(`The check broke: ${e.message}`, 'err');
    }
    this.busy = false;
    S.refreshPanel();
    S.redraw();
    const sc = this.res?.score;
    if (sc != null) S.easy?.say(sc >= 90 ? `${sc}! This room is lovely.` : sc >= 75 ? `${sc}: nearly there. A couple of easy fixes below.` : `${sc}: let's make it cosier. Start with the first fix.`, { mood: sc >= 90 ? 'happy' : 'hop', ms: 3600 });
    if (sc >= 90) S.easy?.sound('happy');
  },
  findings() {
    const order = { bad: 0, warn: 1, info: 2 };
    return (this.res?.findings ?? []).filter((f) => f.sev !== 'info').sort((a, b) => order[a.sev] - order[b.sev]);
  },
  panel(S, el) {
    if (this.busy) return el.append(section('Checking the room', [note('Looking at the walls, the light, what stands where… a moment.')]));
    if (!this.res) return el.append(section('Check', [note('Not checked yet.'), buttons(button('Check this room', () => this.run(S), { kind: 'main' }))]));
    const r = this.res;
    const list = this.findings();
    el.append(
      h('details', { class: 'sec checkcard', open: true },
        h('summary', {}, S.map.name ?? S.map.id),
        h('div', { class: 'secbody' },
          h('div', { class: 'big' }, h('b', {}, String(r.score)), h('span', { class: 'stars' }, stars(r.score))),
          note(list.length ? `${list.length} thing${list.length === 1 ? '' : 's'} to look at, the most important first.` : 'Nothing to fix. Lovely.'),
          buttons(button('Check again', () => this.run(S)), button('Full report…', () => (S.easy?.workshop(true), S.openPanel('check')))),
        ),
      ),
    );
    list.slice(0, 8).forEach((f, i) => {
      const fixes = [...(FIXES[f.check] ?? [])];
      const acts = fixes.map(([label, run]) => button(label, () => run(S, f), { kind: i === 0 ? 'main' : '' }));
      if (f.at) acts.push(button('👀 Show me', () => (S.easy?.setMode('check'), S.centerOn(f.at.x + (f.at.w ?? 0) / 2, f.at.y + (f.at.h ?? 0) / 2), (this.flash = i), S.redraw())));
      el.append(h('div', { class: 'fix' + (f.sev === 'bad' ? ' bad' : '') }, h('span', { class: 'n' }, String(i + 1)), h('div', { class: 'said' }, f.msg, acts.length ? h('div', { class: 'btns' }, acts) : null)));
    });
    if (list.length > 8) el.append(note(`…and ${list.length - 8} smaller ones in the full report.`));
  },
  overlay(S, g) {
    if (S.open !== 'checkup' || S.mode !== 'edit' || !this.res) return;
    const px = g.px;
    this.findings().slice(0, 8).forEach((f, i) => {
      if (!f.at) return;
      const x = f.at.x + (f.at.w ?? 0) / 2;
      const y = f.at.y + (f.at.h ?? 0) / 2;
      if (f.at.w) {
        g.save();
        g.strokeStyle = f.sev === 'bad' ? '#ff6f8f' : '#ffc94d';
        g.lineWidth = (this.flash === i ? 4 : 2) * px;
        g.setLineDash([7 * px, 5 * px]);
        g.beginPath();
        g.roundRect(f.at.x, f.at.y, f.at.w, f.at.h ?? 10, 10 * px);
        g.stroke();
        g.restore();
      }
      g.beginPath();
      g.arc(x, y, 12 * px, 0, Math.PI * 2);
      g.fillStyle = f.sev === 'bad' ? '#ff8fa6' : '#ffd98a';
      g.fill();
      g.lineWidth = 2.5 * px;
      g.strokeStyle = '#fff';
      g.stroke();
      g.font = `900 ${12 * px}px Nunito, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#4a3a6a';
      g.fillText(String(i + 1), x, y + 0.5 * px);
      g.textAlign = 'start';
      g.textBaseline = 'alphabetic';
    });
  },
};
