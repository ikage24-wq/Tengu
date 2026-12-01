// Dungeons (docs/studio.md, "Dungeon board"): every dungeon at a glance, for the remakes (the Moonlit Manor's
// recipe, done dungeon by dungeon). Each dungeon's rooms as small drawn floor plans in run order (click one to open
// it), and how far its remake has come from what the game shows: rooms dressed in the studio, close-up boss
// entrances, residents waiting in disguise, story spots, and whether a full-run film is in the outbox.
import { DUNGEONS } from '../../../src/data/dungeons.js';
import { MAPS } from '../../../src/data/maps.js';
import { MOBS } from '../../../src/data/mobs.js';
import { ROOMS } from '../../../src/data/rooms/index.js';
import { CLOSEUP_SCENES } from '../../../src/data/scenes.js';
import { section, button, buttons, note, h } from '../core/ui.js';

// A room's floor plan, drawn small (ground, floors, ropes, doors, monsters, the boss).
function plan(m) {
  const c = document.createElement('canvas');
  c.width = 120;
  c.height = 70;
  const g = c.getContext('2d');
  const W = m.width ?? 640;
  const H = (m.height ?? (m.groundY ?? 300) + 40) || 360;
  const k = Math.min(116 / W, 66 / H);
  const ox = (120 - W * k) / 2;
  const oy = (70 - H * k) / 2;
  g.fillStyle = '#efe6ff';
  g.fillRect(ox, oy, W * k, H * k);
  g.strokeStyle = '#7bbb63';
  g.lineWidth = 2;
  g.beginPath();
  const t = m.terrain ?? [[0, m.groundY ?? H - 40], [W, m.groundY ?? H - 40]];
  t.forEach(([x, y], i) => (i ? g.lineTo(ox + x * k, oy + y * k) : g.moveTo(ox + x * k, oy + y * k)));
  g.stroke();
  g.fillStyle = '#a8774c';
  for (const p of m.platforms ?? []) g.fillRect(ox + p.x * k, oy + p.y * k, Math.max(2, p.w * k), 2);
  g.fillStyle = '#ff8fbf';
  for (const p of m.portals ?? []) if (!p.hidden) g.fillRect(ox + p.x * k - 1.5, oy + (p.y ?? m.groundY) * k - 5, 3, 5);
  for (const s of m.spawns ?? []) {
    g.fillStyle = MOBS[s.mob]?.boss ? '#e0506f' : '#ffb3c6';
    g.beginPath();
    g.arc(ox + s.x * k, oy + s.y * k - 2, MOBS[s.mob]?.boss ? 3 : 1.6, 0, 7);
    g.fill();
  }
  return c;
}

export default {
  id: 'dungeons',
  name: 'Dungeons',
  icon: '🏰',
  group: 'view',
  order: 15,
  hint: 'every dungeon at a glance: its rooms in order, and how far its remake has come',
  init(S) {
    this.films = null;
  },
  async onOpen(S) {
    const a = await S.api.outls('');
    const b = await S.api.outls('studio/dungeons');
    this.films = [...(a.files ?? []), ...(b.files ?? [])].map((f) => f.name).filter((n) => /\.mp4$/i.test(n));
    S.refreshPanel();
  },
  facts(id, d) {
    const rooms = d.rooms ?? [];
    const close = [...(CLOSEUP_SCENES instanceof Set ? CLOSEUP_SCENES : Object.keys(CLOSEUP_SCENES ?? {}))].filter((k) => String(k).startsWith(id + '_')).length;
    const disguised = rooms.filter((r) => (MAPS[r]?.spawns ?? []).some((s) => s.lurk)).length;
    const dressed = rooms.filter((r) => ROOMS[r]).length;
    const spots = rooms.filter((r) => MAPS[r]?.storySpots?.length).length;
    const bosses = [...new Set(rooms.flatMap((r) => (MAPS[r]?.spawns ?? []).filter((s) => MOBS[s.mob]?.boss).map((s) => MOBS[s.mob].name.split(',')[0])))];
    const film = (this.films ?? []).find((n) => n.startsWith(id + '-') && /run/i.test(n));
    return { rooms, close, disguised, dressed, spots, bosses, film };
  },
  panel(S, el) {
    el.append(note('Each dungeon\'s rooms in run order (click one to open it), and its remake so far. Green: done; grey: not yet.'));
    for (const [id, d] of Object.entries(DUNGEONS)) {
      const f = this.facts(id, d);
      const done = (ok, label) => h('span', { class: 'chip ' + (ok ? 'pass' : 'none') }, (ok ? '✓ ' : '') + label);
      el.append(section(`${d.name}${d.minLevel ? ' · Lv ' + d.minLevel : ''}`, [
        h('div', { class: 'roomstrip' }, f.rooms.map((r, i) => h('button', { class: 'roomcell' + (S.map.id === r ? ' on' : ''), title: `${MAPS[r]?.name ?? r} (${r})`, onClick: () => (S.goTo(r), S.refreshPanel()) }, plan(MAPS[r] ?? {}), h('span', {}, `${i + 1}. ${MAPS[r]?.name ?? r}`)))),
        h('div', { class: 'chips' },
          done(f.close > 0, `${f.close} close-up entrance${f.close === 1 ? '' : 's'}`),
          done(f.disguised > 0, `residents in disguise: ${f.disguised}/${f.rooms.length} rooms`),
          done(f.dressed > 0, `rooms dressed in the studio: ${f.dressed}`),
          done(Boolean(f.film), f.film ? 'full-run film' : 'no full-run film yet'),
        ),
        f.bosses.length ? note('Bosses: ' + f.bosses.join(', ')) : null,
        buttons(button('Film a full run', () => S.easy?.say(`Filming runs in the background runner: npx electron tools/studio/runner.cjs dungeon ${id} film`, { ms: 5000 }), { title: 'The autopilot plays the whole dungeon, filmed' })),
      ], { open: f.rooms.includes(S.map.id), id: 'dg-' + id }));
    }
  },
};
