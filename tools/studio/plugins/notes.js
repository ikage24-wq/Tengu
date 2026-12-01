// Notes: the player's feedback pinned to the spot it's about. Click where something looks wrong, type what you see,
// Pin it: the note is saved with a picture of that spot, the map, the place, the time of day and what's there (the
// monster, door, platform or room piece under it, and the game files that draw it), so nothing has to be guessed.
// Saved in the outbox (studio/notes/<id>.json + .png); tools/studio/status.mjs lists the open ones.
import { section, button, buttons, note, text, toggle, h } from '../core/ui.js';
import { whatsHere, filesFor } from '../core/whatshere.js';

const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

export default {
  id: 'notes',
  name: 'Notes',
  rail: false,
  icon: '✎',
  group: 'check',
  order: 5,
  hint: 'pin a note to a spot: a picture of it, where it is and what is there, saved for Claude to read',
  init(S) {
    this.notes = [];
    this.at = null;
    this.text = '';
    this.showDone = false;
    this.load(S);
  },
  onMap(S) {
    this.at = null;
    this.load(S);
  },
  async load(S) {
    const ls = await S.api.outls('studio/notes');
    const names = (ls.files ?? []).filter((f) => f.name.endsWith('.json')).map((f) => f.name);
    const all = await Promise.all(
      names.map((n) =>
        fetch(S.api.outUrl('studio/notes/' + n), { cache: 'no-store' })
          .then((r) => r.json())
          .then((j) => ({ ...j, file: n }))
          .catch(() => null),
      ),
    );
    this.notes = all.filter(Boolean).sort((a, b) => String(a.at).localeCompare(String(b.at)));
    S.redraw();
    if (S.open === 'notes') S.refreshPanel();
  },
  onPointer(S, e) {
    if (e.type !== 'down' || e.button !== 0 || e.alt) return false;
    this.at = { x: e.x, y: e.y };
    S.redraw();
    S.refreshPanel();
    return true;
  },
  async pin(S) {
    if (!this.at || !this.text.trim()) return;
    const { x, y } = this.at;
    const id = 'note-' + stamp();
    // a picture of the spot as the view shows it (a box round it on the canvas)
    S.render();
    const c = S.toCanvas(x, y);
    const bw = Math.min(S.canvas.width, 420);
    const bh = Math.min(S.canvas.height, 280);
    const sx = Math.max(0, Math.min(S.canvas.width - bw, Math.round(c.x - bw / 2)));
    const sy = Math.max(0, Math.min(S.canvas.height - bh, Math.round(c.y - bh / 2)));
    const pic = document.createElement('canvas');
    pic.width = bw;
    pic.height = bh;
    const g = pic.getContext('2d');
    g.drawImage(S.canvas, sx, sy, bw, bh, 0, 0, bw, bh);
    // (the spot marked)
    g.strokeStyle = '#ff5fa8';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(c.x - sx, c.y - sy, 14, 0, Math.PI * 2);
    g.stroke();
    const blob = await new Promise((r) => pic.toBlob(r, 'image/png'));
    await S.api.out(`studio/notes/${id}.png`, blob);
    const here = whatsHere(S, x, y, { max: 5 });
    // (each thing with the two files that most likely draw it)
    for (const o of here) o.files = (await filesFor(S, o.find)).slice(0, 2).map((f) => `${f.file}:${f.line}`);
    const data = {
      id,
      at: new Date().toISOString(),
      map: S.map.id,
      mapName: S.map.name,
      x: Math.round(x),
      y: Math.round(y),
      text: this.text.trim(),
      zoom: Math.round(S.view.zoom * 100) / 100,
      hour: S.game.clock?.hour ?? null,
      picture: `studio/notes/${id}.png`,
      here: here.map((o) => `${o.kind}: ${o.name}${o.files.length ? ' (' + o.files.join(', ') + ')' : ''}`),
      state: 'open',
      done: false,
    };
    await S.api.out(`studio/notes/${id}.json`, new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    S.log(`Pinned: “${data.text.slice(0, 60)}” on ${data.mapName}.`, 'ok');
    this.text = '';
    this.at = null;
    await this.load(S);
  },
  async setDone(S, n, done) {
    return this.setState(S, n, done ? 'done' : 'open');
  },
  // A note is a to-do: open (waiting), doing (being fixed), done (fixed: `after` is the picture of the fix).
  async setState(S, n, state) {
    const data = { ...n, state, done: state === 'done' };
    delete data.file;
    await S.api.out('studio/notes/' + n.file, new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    S.easy?.sound(state === 'done' ? 'happy' : 'pick');
    await this.load(S);
  },
  // "Make this a rule": the note's words go into the rules waiting to be written into the rule book
  // (docs/studio/new-rules.md; tools/studio/status.mjs shows them, and Claude writes them into CLAUDE.md).
  async makeRule(S, words, from) {
    const file = 'docs/studio/new-rules.md';
    let had = '';
    try {
      had = await fetch('/' + file, { cache: 'no-store' }).then((r) => (r.ok ? r.text() : ''));
    } catch {
      had = '';
    }
    const head = had.trim() ? had.replace(/\s*$/, '\n') : '# Rules waiting for the rule book\n\nThe player made these rules in the studio (a note or a review: "Make this a rule"). Claude writes each into CLAUDE.md (folding it into the rule it belongs to) and marks it written.\n\n';
    const line = `- [ ] ${new Date().toISOString().slice(0, 10)}: "${String(words).replace(/\s+/g, ' ').trim()}" (from ${from})\n`;
    const r = await S.api.save(file, head + line);
    if (!r.ok) return S.log(`Couldn't keep the rule: ${r.why}`, 'err');
    S.easy?.sound('save');
    S.easy?.say('Kept as a rule. It goes into the rule book next session, and I\'ll follow it from then on.', { mood: 'happy', ms: 4000 });
  },
  panel(S, el) {
    const stateOf = (n) => n.state ?? (n.done ? 'done' : 'open');
    const here = this.notes.filter((n) => n.map === S.map.id && (this.showDone || stateOf(n) !== 'done'));
    const open = this.notes.filter((n) => stateOf(n) !== 'done').length;
    el.append(
      section('Pin a note', [
        note(this.at ? `At ${Math.round(this.at.x)}, ${Math.round(this.at.y)}: say what's wrong or what you'd like.` : 'Click the map where something looks wrong (or could be better), then say what you see.'),
        text('Note', { get: () => this.text, set: (v) => (this.text = v), placeholder: 'e.g. her hair looks flat here' }),
        buttons(button('Pin it', () => this.pin(S), { kind: 'primary' }), button('Clear', () => ((this.at = null), (this.text = ''), S.redraw(), S.refreshPanel()))),
      ]),
      section(`Notes here (${here.length}; ${open} open in all)`, [
        toggle('Show the done ones too', () => this.showDone, (v) => ((this.showDone = v), S.refreshPanel())),
        ...(here.length
          ? here.map((n, i) =>
              h('div', { class: 'notecard ' + stateOf(n), title: (n.here ?? []).join('\n') },
                h('div', { class: 'notetop' }, h('b', {}, `${i + 1}.`), h('span', { class: 'chip state' }, { open: 'waiting', doing: 'being fixed', done: 'fixed ✓' }[stateOf(n)]), h('span', { class: 'dim' }, new Date(n.at).toLocaleDateString())),
                h('div', { class: 'notetext' }, n.text),
                n.after ? h('img', { class: 'noteafter', src: S.api.outUrl(n.after), title: 'How it looks now' }) : null,
                buttons(
                  button('👀 Show', () => (S.centerOn(n.x, n.y), S.redraw())),
                  stateOf(n) === 'done' ? button('Reopen', () => this.setState(S, n, 'open')) : button('✓ Fixed', () => this.setState(S, n, 'done')),
                  button('📜 Make it a rule', () => this.makeRule(S, n.text, `a note on ${n.mapName ?? n.map}`), { title: 'Keep this as a rule for every change from now on' }),
                ),
              ),
            )
          : [note('No notes on this map yet.')]),
      ]),
    );
  },
  overlay(S, g) {
    const px = g.px;
    const list = this.notes.filter((n) => n.map === S.map.id && (this.showDone || !n.done));
    const pin = (x, y, label, col) => {
      g.beginPath();
      g.arc(x, y, 9 * px, 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
      g.lineWidth = 2 * px;
      g.strokeStyle = 'rgba(20,10,30,0.9)';
      g.stroke();
      g.font = `800 ${10 * px}px Nunito, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#1a1020';
      g.fillText(label, x, y + 0.5 * px);
      g.textAlign = 'start';
      g.textBaseline = 'alphabetic';
    };
    list.forEach((n, i) => pin(n.x, n.y, String(i + 1), (n.state ?? (n.done ? 'done' : 'open')) === 'done' ? '#9fe0b4' : n.state === 'doing' ? '#ffd98a' : '#ff8fc1'));
    if (this.at) pin(this.at.x, this.at.y, '+', '#ffd98a');
  },
};
