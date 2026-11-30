// Play: the map as a player has it, with your own keys (F8 in and out). Put yourself anywhere (Alt+click in
// the view), be hittable or not, slow it down, step it frame by frame, play a room's boss entrance, start the
// room over. (Replaces tools/field-stage.html and tools/dungeon-stage.html for live checks.)
import { section, toggle, slider, button, buttons, note, facts, h } from '../core/ui.js';
import { playScene } from '../../../src/world/story.js';
import { SCENES } from '../../../src/data/story.js';
import { pilotInput } from '../core/pilot.js';

export default {
  id: 'play',
  name: 'Play',
  icon: '▶',
  group: 'view',
  order: 30,
  hint: 'play the map with your keys, step frames, play scenes',
  panel(S, el) {
    const w = S.game.world;
    const run = w.dungeon;
    const bossScenes = run ? w.mobs.filter((m) => m.def.boss && SCENES[`${run.id}_${m.def.mech}`]).map((m) => [m, `${run.id}_${m.def.mech}`]) : [];
    el.append(
      section('Play', [
        buttons(button(S.mode === 'play' ? 'Back to editing (F8)' : 'Play here (F8)', () => S.setMode(S.mode === 'play' ? 'edit' : 'play'), { kind: 'main' })),
        note('While you play, the game has your keys (arrows, Space, Z, Q W E…). Alt+click in the view while editing puts you there.'),
        toggle('Untouchable', () => Boolean(w.god), (v) => (w.god = v)),
        toggle('Autopilot: the hero plays the dungeon by itself (fights, dodges, does each room, leaves)', () => Boolean(S.autopilot), (v) => (S.autopilot = v ? (world) => pilotInput(world) : null)),
        slider('Speed', { min: 0.1, max: 2, step: 0.05, get: () => S.speed, set: (v) => (S.speed = v), fmt: (v) => `${v.toFixed(2)}×` }),
        buttons(
          button('Step 1 frame', () => (S.game.step(1 / 60, { play: S.mode === 'play' }), (S.t += 1 / 60), S.redraw()), { title: 'One game frame (1/60 s), while editing' }),
          button('Step 10 frames', () => {
            for (let i = 0; i < 10; i++) S.game.step(1 / 60);
            S.t += 10 / 60;
            S.redraw();
          }),
        ),
      ]),
      bossScenes.length
        ? section('Boss entrances', [
            note('Plays the entrance as a player meets it: the group walks in, the scene runs.'),
            ...bossScenes.map(([m, id]) =>
              buttons(
                button(`Play ${m.def.name}'s entrance`, () => {
                  S.game.showBosses(false);
                  run.met = { ...(run.met ?? {}), [m.def.mech]: false };
                  S.setMode('play');
                  // (the room's own trigger: walk at them and it plays, exactly as in the game)
                  S.log(`Walk toward ${m.def.name} to meet them, or wait: the scene plays when you get close.`);
                }),
                button('Play the scene now', () => {
                  run.met = { ...(run.met ?? {}), [m.def.mech]: true };
                  playScene(w, id);
                  S.setMode('play');
                }),
              ),
            ),
          ])
        : null,
      section('This room', [
        facts([['You', `${Math.round(w.body.x)}, ${Math.round(w.body.y)}`], run ? ['Run', `${run.id}${run.room?.cleared ? ' (room cleared)' : ''}`] : null]),
        buttons(button('Start this room over', () => S.goTo(S.map.id, { keepView: true }))),
      ]),
    );
  },
  onPointerAlways(S, e) {
    if (e.type !== 'down' || !e.alt) return false;
    S.game.placeHero(e.x, e.y);
    S.redraw();
    S.log(`Put you at ${Math.round(e.x)}, ${Math.round(e.y)}`);
    return true;
  },
};
