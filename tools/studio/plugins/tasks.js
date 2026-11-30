// Task placer (docs/studio.md, "Generators"): where a dungeon room's task things go (core/tasks.js). The room's
// task things now, checked (can each be got to, are they spread round the room, clear of doors, arrivals and
// packs, not bunched); then five better placements drafted from many, each shown on the map against where they
// are now. One picked is put in through the Layout tool (undoable), and saved with the room's layout there.
import { taskOf, taskFindings, placeTasks, taskNow, TIED } from '../core/tasks.js';
import { search } from '../core/gen.js';
import { MAPS } from '../../../src/data/maps.js';
import { section, button, buttons, note, facts, h } from '../core/ui.js';

const SEV = { bad: '#ff7d8d', warn: '#ffc76b', info: '#a596bf' };
const GOLD = '#ffd66b';

export default {
  id: 'tasks',
  name: 'Task placer',
  icon: '❖',
  group: 'edit',
  order: 22,
  hint: "where a dungeon room's task things go: checked, and better places drafted",
  init(S) {
    this.options = null;
    this.shown = 0;
    this.seed = 1;
    S.on('map', () => {
      this.options = null;
      this.shown = 0;
    });
  },
  layout(S) {
    return S.plugins.find((p) => p.id === 'layout');
  },
  draft(S) {
    const map = S.map;
    const all = search(160, (s) => placeTasks(map, s), (o) => o.score, { keep: 160, seed0: this.seed });
    // (the best five that differ: two seeds can land on the same places)
    const seen = new Set();
    this.options = [];
    for (const b of all) {
      const sig = b.o.keys ? b.o.keys.join(',') : b.o.spots.map((p) => `${Math.round(p.x / 40)}:${p.floor}`).sort().join(' ');
      if (seen.has(sig)) continue;
      seen.add(sig);
      this.options.push(b);
      if (this.options.length >= 5) break;
    }
    this.shown = 0;
    if (!this.options.length) S.log("The room has no room for its task: no floor anyone can get to that's clear of its doors.", 'warn');
    S.refreshPanel();
    S.redraw();
  },
  use(S, opt) {
    const L = this.layout(S);
    const o = opt.o;
    L.edit(S, 'Placed the room’s task', (map) => {
      if (o.objects) map.objects = structuredClone(o.objects);
      if (o.keys) {
        map.spawns = (map.spawns ?? []).map((sp, i) => {
          const c = { ...sp };
          if (o.keys.includes(i)) c.key = true;
          else delete c.key;
          return c;
        });
      }
    }, { spawns: true });
    this.options = null;
    S.log(`Placed ${S.map.name ?? S.map.id}'s task (option ${opt.seed}): save it with the layout (Ctrl+S in the Layout tool, or the button here).`, 'ok');
    S.refreshPanel();
    S.redraw();
  },
  overlay(S, g) {
    if (S.open !== 'tasks') return;
    const map = S.map;
    const task = taskOf(map);
    if (!task) return;
    const px = g.px;
    const label = (text, x, y, col) => {
      g.save();
      g.font = `800 ${11 * px}px Nunito, sans-serif`;
      g.lineWidth = 3 * px;
      g.strokeStyle = 'rgba(20,12,28,0.85)';
      g.strokeText(text, x, y);
      g.fillStyle = col;
      g.fillText(text, x, y);
      g.restore();
    };
    // the packs' guard (a task thing here is fought for) and the doors' room
    g.save();
    for (const sp of map.spawns ?? []) {
      g.fillStyle = 'rgba(255,125,141,0.07)';
      g.fillRect(sp.x - 170, sp.y - 60, 340, 64);
    }
    for (const p of map.portals ?? []) {
      if (p.x == null) continue;
      g.fillStyle = 'rgba(255,143,193,0.12)';
      g.fillRect(p.x - 120, (p.y ?? map.groundY) - 60, 240, 64);
    }
    g.restore();
    // where they are now
    const now = task.kind === 'keys' ? (map.spawns ?? []).filter((s) => s.key).map((s) => ({ x: s.x, y: s.y - 14, what: `key: ${s.mob}` })) : (map.objects ?? []).filter((o) => o.kind === task.object).map((o) => ({ x: o.x, y: o.y ?? map.groundY, what: o.kind }));
    for (const o of now) {
      g.save();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 2.5 * px;
      g.setLineDash([4 * px, 3 * px]);
      g.beginPath();
      g.arc(o.x, o.y - 10, 13 * px, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      label(o.what, o.x + 16 * px, o.y - 18 * px, '#ffffff');
    }
    // what's wrong now
    for (const f of taskFindings(map)) {
      if (!f.at || f.sev === 'info') continue;
      g.save();
      g.strokeStyle = SEV[f.sev];
      g.lineWidth = 2 * px;
      g.strokeRect(f.at.x, f.at.y, f.at.w, f.at.h);
      g.restore();
    }
    // the draft shown: its places, numbered
    const opt = this.options?.[this.shown];
    if (opt) {
      opt.o.spots.forEach((p, i) => {
        g.save();
        g.fillStyle = GOLD;
        g.strokeStyle = '#3a2410';
        g.lineWidth = 2 * px;
        g.beginPath();
        g.arc(p.x, p.fy - 14, 11 * px, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = '#3a2410';
        g.font = `900 ${11 * px}px Nunito, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(String(i + 1), p.x, p.fy - 14);
        g.restore();
      });
    }
  },
  panel(S, el) {
    const map = S.map;
    const task = taskOf(map);
    if (!task) {
      const rooms = Object.values(MAPS).filter((m) => m.task);
      el.append(section('Task placer', [
        note('This map has no task. Dungeon rooms do (light the lanterns, pull the levers, find the keys...): open one.'),
        h('div', {}, rooms.map((m) => h('div', { class: 'finding info', onClick: () => S.goTo(m.id) }, h('span', { class: 'n' }, '→'), h('div', {}, h('b', {}, m.name ?? m.id), ` ${m.task.label}`)))),
      ]));
      return;
    }
    const L = this.layout(S);
    const found = taskFindings(map);
    const now = taskNow(map);
    el.append(
      section('The task', [
        facts([
          ['Task', task.label],
          ['What', task.kind === 'keys' ? `${task.count} keys, carried by monsters` : `${task.count} ${task.object}s`],
          ['Their places now', now ? `${now.score} (${now.notes.join(', ') || 'one floor'})` : 'none'],
          ['Layout', L?.dirty.has(map.id) ? h('span', { class: 'note warn' }, 'changed, not saved') : 'as saved'],
        ]),
        TIED[task.object] ? note(`Careful: ${TIED[task.object]}. After moving them, play the room (the autopilot) to see it still works.`, 'warn') : null,
        found.length
          ? h('div', {}, found.map((f) => h('div', { class: `finding ${f.sev}`, onClick: () => f.at && S.centerOn(f.at.x + f.at.w / 2, f.at.y + f.at.h / 2) }, h('span', { class: 'n' }, f.sev === 'bad' ? '!' : f.sev === 'warn' ? '?' : 'i'), h('div', {}, f.msg))))
          : note('Every one can be got to, spread round the room, clear of its doors.', 'ok'),
      ]),
      section('Better places', [
        buttons(
          button('Draft five placements', () => this.draft(S), { kind: 'main' }),
          this.options?.length ? button('Five more', () => ((this.seed += 160), this.draft(S))) : null,
          L?.dirty.has(map.id) ? button('Save the layout', () => L.save(S)) : null,
        ),
        this.options?.length
          ? h('div', {}, this.options.map((opt, i) => h('div', { class: `finding ${i === this.shown ? 'warn' : 'info'}`, onClick: () => ((this.shown = i), S.refreshPanel(), S.redraw()) }, h('span', { class: 'n', style: `background:${GOLD};color:#3a2410` }, String(i + 1)), h('div', {}, h('b', {}, `${opt.score}`), ` · ${opt.o.notes.join(', ') || 'one floor'}${now ? (opt.score > now.score ? `  (now ${now.score})` : '') : ''} `, i === this.shown ? button('Use this one', () => this.use(S, opt), { kind: 'tiny' }) : null))))
          : note('Places drafted from many: spread over the floors and heights, apart, clear of doors, arrivals and packs. Shown on the map as gold numbers (the white rings are where they are now).'),
      ]),
    );
  },
};
