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
      done: false,
    };
    await S.api.out(`studio/notes/${id}.json`, new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    S.log(`Pinned: “${data.text.slice(0, 60)}” on ${data.mapName}.`, 'ok');
    this.text = '';
    this.at = null;
    await this.load(S);
  },
  async setDone(S, n, done) {
    const data = { ...n, done };
    delete data.file;
    await S.api.out('studio/notes/' + n.file, new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    await this.load(S);
  },
  panel(S, el) {
    const here = this.notes.filter((n) => n.map === S.map.id && (this.showDone || !n.done));
    const open = this.notes.filter((n) => !n.done).length;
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
              h('div', { class: 'row', title: (n.here ?? []).join('\n') }, h('span', { class: 'lab' }, `${i + 1}. ${n.done ? '✓ ' : ''}${n.text}`), buttons(button('Show', () => (S.centerOn(n.x, n.y), S.redraw())), button(n.done ? 'Reopen' : 'Done', () => this.setDone(S, n, !n.done)))),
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
    list.forEach((n, i) => pin(n.x, n.y, String(i + 1), n.done ? '#9fe0b4' : '#ff8fc1'));
    if (this.at) pin(this.at.x, this.at.y, '+', '#ffd98a');
  },
};
