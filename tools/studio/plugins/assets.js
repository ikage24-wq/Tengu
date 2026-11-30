// Assets: everything in the game in one searchable place: maps, monsters and bosses, scenes, sounds, effect
// strips. Each shows a preview (drawn only when you pick it: light on the machine) and where it's used.
import { MAPS } from '../../../src/data/maps.js';
import { MOBS } from '../../../src/data/mobs.js';
import { SCENES } from '../../../src/data/story.js';
import { RECIPES } from '../../../src/audio/recipes.js';
import { drawMonster } from '../../../src/render/monsters.js';
import { sfx } from '../../../src/audio/sfx.js';
import { unlock } from '../../../src/audio/engine.js';
import { playScene } from '../../../src/world/story.js';
import { tabs, list, facts, button, buttons, note, h, section } from '../core/ui.js';

// Where a monster is: the maps that spawn it, the scenes it acts in.
function usesOfMob(id) {
  const maps = Object.entries(MAPS).filter(([, m]) => (m.spawns ?? []).some((s) => s.mob === id)).map(([k]) => k);
  const scenes = Object.entries(SCENES).filter(([, steps]) => JSON.stringify(steps).includes(`"${id}"`)).map(([k]) => k);
  return { maps, scenes };
}
// The map a scene belongs to, if it's a boss's entrance (run_mech) or names a map.
function mapOfScene(id) {
  for (const [mid, m] of Object.entries(MAPS)) {
    if (!m.dungeon) continue;
    for (const s of m.spawns ?? []) {
      const mech = MOBS[s.mob]?.mech;
      if (mech && id === `${m.dungeon}_${mech}`) return mid;
    }
  }
  return null;
}

// A monster drawn once, standing, into a small canvas (a few seconds of life on request).
function mobPreview(id) {
  const def = MOBS[id];
  const c = h('canvas', { class: 'thumb', width: 640, height: 420 });
  const g = c.getContext('2d');
  const m = { def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 7, aggroUntil: 0, attackAt: -9, gloatAt: -9, windup: 0 };
  const k = Math.min(3.2, 330 / Math.max(20, def.h ?? 40));
  const draw = (t) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, 420);
    bg.addColorStop(0, '#2c2140');
    bg.addColorStop(1, '#4a3858');
    g.fillStyle = bg;
    g.fillRect(0, 0, 640, 420);
    g.fillStyle = '#3a2c46';
    g.fillRect(0, 380, 640, 40);
    g.save();
    g.translate(320, 380);
    g.scale(k, k);
    try {
      drawMonster(g, m, 0, 0, t, t);
    } catch (e) {
      g.restore();
      g.fillStyle = '#ff7d8d';
      g.fillText(`can't draw: ${e.message}`, 12, 20);
      return;
    }
    g.restore();
  };
  let t = 5;
  // (its rig settles over a few frames first, as it would on the map)
  for (let i = 0; i < 40; i++) draw((t += 1 / 60));
  let running = 0;
  const live = (secs) => {
    const end = performance.now() + secs * 1000;
    const tick = () => {
      draw((t += 1 / 60));
      if (performance.now() < end && running) requestAnimationFrame(tick);
      else running = 0;
    };
    running = 1;
    requestAnimationFrame(tick);
  };
  return { c, live };
}

export default {
  id: 'assets',
  name: 'Assets',
  icon: '❖',
  group: 'view',
  order: 40,
  hint: 'every map, monster, scene, sound and effect, with where it is used',
  panel(S, el) {
    const detail = h('div', {});
    const show = (...kids) => detail.replaceChildren(...kids.flat());
    el.append(
      tabs([
        {
          id: 'mobs',
          label: 'Monsters',
          render: (b) =>
            b.append(
              list(
                Object.entries(MOBS).map(([id, d]) => ({ id, label: d.name ?? id, sub: `lv ${d.level ?? '?'}`, badge: d.boss ? 'boss' : d.elite ? 'elite' : null })),
                (it) => {
                  const d = MOBS[it.id];
                  const pv = mobPreview(it.id);
                  const u = usesOfMob(it.id);
                  show(
                    pv.c,
                    buttons(button('Play 4 s of its idle', () => pv.live(4)), u.maps[0] ? button('Open where it lives', () => S.goTo(u.maps[0])) : null),
                    facts([
                      ['Id', h('span', { class: 'mono' }, it.id)],
                      ['Level / HP', `${d.level ?? '?'} / ${d.hp ?? '?'}`],
                      d.mech ? ['Fight', d.mech] : null,
                      ['On maps', u.maps.length ? h('div', { class: 'chips' }, u.maps.map((mid) => h('span', { class: 'chip', onClick: () => S.goTo(mid) }, MAPS[mid]?.name ?? mid))) : 'none'],
                      ['In scenes', u.scenes.length ? u.scenes.join(', ') : 'none'],
                    ]),
                  );
                },
              ),
            ),
        },
        {
          id: 'maps',
          label: 'Maps',
          render: (b) =>
            b.append(
              list(
                Object.entries(MAPS).map(([id, m]) => ({ id, label: m.name ?? id, sub: m.dungeon ? `room · ${m.dungeon}` : m.theme, badge: m.indoor ? 'indoor' : null })),
                (it) => {
                  const m = MAPS[it.id];
                  const from = Object.entries(MAPS).filter(([, o]) => (o.portals ?? []).some((p) => p.to === it.id)).map(([k]) => k);
                  show(
                    buttons(button('Open', () => S.goTo(it.id), { kind: 'main' })),
                    facts([
                      ['Id', h('span', { class: 'mono' }, it.id)],
                      ['Size', `${m.width ?? '?'} × ${m.height ?? '?'}`],
                      ['Monsters', String((m.spawns ?? []).length)],
                      ['Reached from', from.length ? h('div', { class: 'chips' }, from.map((k) => h('span', { class: 'chip', onClick: () => S.goTo(k) }, MAPS[k]?.name ?? k))) : 'nowhere'],
                    ]),
                  );
                },
              ),
            ),
        },
        {
          id: 'scenes',
          label: 'Scenes',
          render: (b) =>
            b.append(
              list(
                Object.entries(SCENES).map(([id, steps]) => ({ id, label: id, sub: `${steps.length} steps` })),
                (it) => {
                  const home = mapOfScene(it.id);
                  const steps = SCENES[it.id];
                  show(
                    buttons(
                      button(home ? 'Play it in its room' : 'Play it here', () => {
                        if (home && home !== S.map.id) S.goTo(home);
                        const run = S.game.world.dungeon;
                        if (run) for (const m of S.game.world.mobs) if (m.def.boss) (run.met ??= {})[m.def.mech] = true;
                        playScene(S.game.world, it.id);
                        S.setMode('play');
                      }, { kind: 'main' }),
                    ),
                    facts([
                      ['Steps', String(steps.length)],
                      ['Lines', String(steps.filter((s) => typeof s.text === 'string').length)],
                      home ? ['Room', MAPS[home]?.name ?? home] : null,
                    ]),
                    note('The cutscene editor (step 6) will show and edit every step on a timeline.'),
                  );
                },
              ),
            ),
        },
        {
          id: 'sounds',
          label: 'Sounds',
          render: (b) =>
            b.append(
              list(
                Object.keys(RECIPES).map((id) => ({ id, label: id, sub: `${RECIPES[id].layers?.length ?? 0} layers` })),
                (it) => {
                  unlock();
                  sfx(it.id);
                  show(buttons(button('Play again', () => (unlock(), sfx(it.id)))), facts([['Id', h('span', { class: 'mono' }, it.id)], ['Layers', String(RECIPES[it.id].layers?.length ?? 0)]]));
                },
              ),
            ),
        },
        {
          id: 'fx',
          label: 'Effects',
          render: async (b) => {
            const r = await S.api.ls('assets/fx');
            const files = (r.files ?? []).filter((f) => /\.(png|webp)$/i.test(f.name));
            b.append(
              list(
                files.map((f) => ({ id: f.name, label: f.name.replace(/\.(png|webp)$/i, ''), sub: '' })),
                (it) => show(h('img', { class: 'thumb', src: `/assets/fx/${it.id}`, alt: it.label }), note('The effects editor (step 5) will play and edit these.')),
                { empty: r.ok ? 'no effect strips found' : 'needs the studio server' },
              ),
            );
          },
        },
      ], S.store.get('assets:tab', 'mobs')),
      section('Picked', [detail]),
    );
  },
};
