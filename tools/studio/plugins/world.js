// World: which map you're looking at, its facts and doors, the time of day and the light, the room's bosses,
// the view, and every shortcut. (Replaces tools/map-shot.html's map/time/night settings.)
import { gfx } from '../../../src/render/pixel.js';
import { MAPS } from '../../../src/data/maps.js';
import { section, row, slider, toggle, picker, button, buttons, facts, note, h } from '../core/ui.js';

export default {
  id: 'world',
  name: 'World',
  icon: '🗺',
  group: 'view',
  order: 10,
  hint: 'open any map, set the time and light, look around',
  panel(S, el) {
    const m = S.map;
    const { w, h: mh } = S.mapSize();
    const clock = S.game.clock;
    el.append(
      section('Map', [
        picker('Open', S.game.maps(), () => m.id, (id) => S.goTo(id)),
        facts([
          ['Name', m.name ?? m.id],
          ['Id', h('span', { class: 'mono' }, m.id)],
          ['Size', `${w} × ${mh}`],
          ['Kind', [m.dungeon ? `dungeon room (${m.dungeon})` : null, m.indoor ? 'indoors' : null, m.theme].filter(Boolean).join(', ')],
          m.look?.painted ? ['Painted art', m.look.painted] : null,
          m.look?.light ? ['Light', m.look.light] : null,
          ['Monsters', String(S.game.world.mobs.length)],
        ]),
      ]),
      section('Doors', (m.portals ?? []).length ? [h('div', { class: 'chips' }, m.portals.map((p) => h('span', { class: 'chip', title: `${p.id} at ${p.x}, ${p.y}`, onClick: () => (MAPS[p.to] ? S.goTo(p.to, { portal: p.toPortal }) : null) }, `${p.id} → ${MAPS[p.to]?.name ?? p.to}${p.sealed ? ' (sealed)' : ''}`)))] : [note('No doors.')]),
      section('Time and light', [
        slider('Hour', { min: 0, max: 24, step: 0.25, get: () => clock.hour, set: (v) => (S.game.setClock(v), S.redraw()), fmt: (v) => `${String(Math.floor(v)).padStart(2, '0')}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}` }),
        toggle('Darkness as the hour says', () => clock.night == null, (on) => (S.game.setClock(S.game.clock.hour, on ? null : 0.6), S.refreshPanel(), S.redraw())),
        clock.night != null ? slider('Darkness', { min: 0, max: 1, step: 0.05, get: () => S.game.clock.night, set: (v) => (S.game.setClock(S.game.clock.hour, v), S.redraw()), fmt: (v) => v.toFixed(2) }) : null,
        toggle('Light pass (shade, warm pools, rays)', () => !gfx.noLight, (on) => ((gfx.noLight = !on), S.redraw()), 'Off shows the art with no light over it'),
        toggle('Glow', () => !gfx.noGlow, (on) => ((gfx.noGlow = !on), S.redraw())),
        note(m.indoor || m.theme === 'hollow' ? 'Indoors: the hour only shows through windows.' : 'Outdoors: the hour tints everything.'),
      ]),
      S.game.world.dungeon
        ? section('Bosses', [
            note('A boss waits out of sight until its entrance plays.'),
            buttons(
              button('Show them standing', () => (S.game.showBosses(true), S.redraw())),
              button('Wait for their entrance', () => (S.game.showBosses(false), S.redraw())),
            ),
          ])
        : null,
      section('View', [
        slider('Zoom', { min: 8, max: 600, step: 1, get: () => Math.round(S.view.zoom * 100), set: (v) => S.zoomTo(v / 100), fmt: (v) => `${v}%` }),
        buttons(
          button('Fit', () => S.fit(), { key: 'F' }),
          button('1:1', () => S.zoomTo(1), { key: '1' }),
          button('2×', () => S.zoomTo(2), { key: '2' }),
          button('On the hero', () => S.centerOn(S.game.world.body.x, S.game.world.body.y - 60)),
        ),
        note(`Pan: drag with the right or middle button, or hold Space and drag. Zoom: the wheel. The view is ${Math.round(S.viewRect().w)} × ${Math.round(S.viewRect().h)} of the map.`),
      ]),
      section('Shortcuts', [h('div', {}, keysList(S))], { open: false }),
    );
  },
  init(S) {
    S.on('view', () => S.open === 'world' && null);
  },
};

function keysList(S) {
  const rows = [
    ['F8', 'Play / edit'],
    ['Ctrl+Z', 'Undo'],
    ['Ctrl+Y', 'Redo'],
    ['F', 'Fit the whole map'],
    ['1 / 2', 'Zoom 100% / 200%'],
    ['L', 'Animate'],
    ['H', 'HUD over the view'],
    ...S.plugins.flatMap((p) => (p.keys ?? []).map((k) => [`${k.ctrl ? 'Ctrl+' : ''}${k.shift ? 'Shift+' : ''}${k.key.toUpperCase()}`, `${k.label} (${p.name})`])),
  ];
  return h('table', { class: 'facts' }, rows.map(([k, v]) => h('tr', {}, h('th', {}, h('kbd', {}, k)), h('td', {}, v))));
}
