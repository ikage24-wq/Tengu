// Play: the map as a player has it, with your own keys (F8 in and out). Put yourself anywhere (Alt+click in
// the view), be hittable or not, slow it down, step it frame by frame, play a room's boss entrance, start the
// room over. (Replaces tools/field-stage.html and tools/dungeon-stage.html for live checks.)
import { section, toggle, slider, button, buttons, note, facts, h } from '../core/ui.js';
import { playScene } from '../../../src/world/story.js';
import { SCENES } from '../../../src/data/story.js';
import { pilotInput } from '../core/pilot.js';
import { balanceChar, BALANCE_JOBS } from '../../balance.mjs';
import { makeBotCharacter } from '../../../src/world/bots.js';
import { computeStats } from '../../../src/core/stats.js';
import { JOBS } from '../../../src/data/jobs.js';

// One-click test heroes: where a player would be at each stage of the game (docs/studio.md "Test heroes").
const STAGES = [
  ['🌱', 'Brand new', 1, 'novice'],
  ['🌿', 'First job', 10],
  ['🌳', 'Mid game', 30],
  ['⭐', 'End game', 50],
];

export default {
  id: 'play',
  name: 'Play',
  rail: false,
  icon: '▶',
  group: 'view',
  order: 30,
  hint: 'play the map with your keys, step frames, play scenes',
  panel(S, el) {
    const w = S.game.world;
    const run = w.dungeon;
    const bossScenes = run ? w.mobs.filter((m) => m.def.boss && SCENES[`${run.id}_${m.def.mech}`]).map((m) => [m, `${run.id}_${m.def.mech}`]) : [];
    el.append(
      ...[section('Play', [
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
      this.heroSection(S, w),
      section('This room', [
        facts([['You', `${Math.round(w.body.x)}, ${Math.round(w.body.y)}`], run ? ['Run', `${run.id}${run.room?.cleared ? ' (room cleared)' : ''}`] : null]),
        buttons(button('Start this room over', () => S.goTo(S.map.id, { keepView: true }))),
      ])].filter(Boolean),
    );
  },
  // ---- test heroes: a job, a level and gear, swapped in where you stand ----
  heroSection(S, w) {
    // (today's jobs only: the eight retired paths are still data, for old saves, and play as their base jobs)
    const jobs = BALANCE_JOBS.filter((j) => !JOBS[j]?.retired);
    this.job ??= jobs.includes(w.char.job) ? w.char.job : 'tidemage';
    this.level ??= w.char.level;
    this.gear ??= 'ladder';
    const job = h('select', {}, ...jobs.map((j) => h('option', { value: j, selected: this.job === j }, JOBS[j]?.name ?? j)));
    job.addEventListener('change', () => (this.job = job.value));
    const gear = h('select', { title: 'What they wear' }, h('option', { value: 'ladder', selected: this.gear === 'ladder' }, 'Their level’s best weapon, every skill maxed'), h('option', { value: 'player', selected: this.gear === 'player' }, 'Like a real player (gear and outfits)'));
    gear.addEventListener('change', () => (this.gear = gear.value));
    return section('Test hero', [
      h('div', { class: 'stagepick' }, ...STAGES.map(([icon, label, lv, as]) => button(`${icon} ${label}`, () => this.swapHero(S, as ?? this.job, lv), { title: `Lv ${lv}${as ? ' Novice' : ''}` }))),
      h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Job'), job),
      slider('Level', { min: 1, max: 50, step: 1, get: () => this.level, set: (v) => (this.level = v) }),
      h('div', { class: 'row' }, gear),
      buttons(button('Swap the hero in', () => this.swapHero(S, this.job, this.level), { kind: 'main' })),
      facts([['Now', `Lv ${w.char.level} ${JOBS[w.char.job]?.name ?? w.char.job}`], ['Attack', String(Math.round(Math.max(w.stats.watk ?? 0, w.stats.matk ?? 0)))], ['Health', String(Math.round(w.stats.maxHp))]]),
    ]);
  },
  swapHero(S, job, level) {
    const w = S.game.world;
    let c;
    if (job === 'novice') c = makeBotCharacter(Math.random, { name: 'Studio', pro: false, level: 1, jobs: [] });
    else if (this.gear === 'player') c = makeBotCharacter(Math.random, { name: 'Studio', pro: true, level, jobs: [job] });
    else c = balanceChar(job, level);
    c.name = 'Studio';
    c.mapId = w.char.mapId;
    // (the look stays: a new hero in the same face, so pictures match)
    c.appearance = w.char.appearance ?? c.appearance;
    w.char = c;
    w.stats = computeStats(c, 0);
    c.hp = w.stats.maxHp;
    c.mp = w.stats.maxMp;
    Object.assign(w, { valor: 0, momentum: 0, shadow: 0, spirit: 0, ki: 0, tails: 0, rage: 0, faith: 0, attackTimer: 0, lockTimer: 0, dead: false });
    this.level = c.level;
    if (job !== 'novice') this.job = job;
    S.easy?.sound('place');
    S.easy?.say(`Now a Lv ${c.level} ${JOBS[c.job]?.name ?? c.job}. Press Play to try them.`, { mood: 'hop', ms: 2600 });
    S.log(`The hero is a Lv ${c.level} ${JOBS[c.job]?.name ?? c.job} now.`, 'ok');
    S.refreshPanel();
    S.redraw();
  },
  onPointerAlways(S, e) {
    if (e.type !== 'down' || !e.alt) return false;
    S.game.placeHero(e.x, e.y);
    S.redraw();
    S.log(`Put you at ${Math.round(e.x)}, ${Math.round(e.y)}`);
    return true;
  },
};
