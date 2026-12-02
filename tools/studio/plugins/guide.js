// Maker guide (docs/studio/maker-plan.md, phase 5, "learn by doing"): the studio teaching itself, like Mario Maker's
// Dojo. Two halves:
//   Your first area: a small area made start to finish, one step at a time (make the map, dress it, join it to the
//   world, put it on the island, three people with words, a three-step quest with its ending scene, every check
//   green). Each step ticks itself by looking at the game's data (nothing to tick by hand), says why it matters, and
//   has one button that opens the tool for it. The Mochi helper cheers each step done.
//   Lessons: the player's rule book (data/studio/rules.js) as lesson cards: the rule in their words, why it's a rule,
//   how to keep it in the studio, and whether the map open now keeps it (its checks, live).
import { MAPS } from '../../../src/data/maps.js';
import { STUDIO_MAPS } from '../../../src/data/studio/maps.js';
import { NPCS } from '../../../src/data/npcs.js';
import { QUESTS } from '../../../src/data/quests.js';
import { SCENES } from '../../../src/data/story.js';
import { RULES } from '../../../src/data/studio/rules.js';
import { SPOT } from '../../../src/data/worldgrid.js';
import { routeBetween } from '../../../src/world/routes.js';
import { CHECKS } from '../core/checks.js';
import { say, sound } from '../core/easy.js';
import { section, note, button, h } from '../core/ui.js';

// Why each rule is a rule, and how to keep it in the studio: the lesson half of a card (the rule itself is the
// player's own words, from the rule book). Rules without one here still show, with their checks.
const LESSONS = {
  reach: ['A floor you can see but never reach is a broken promise.', 'Layout: floors about 80 apart; the walk paths show what a jump reaches. Where it won\'t, hang a rope.'],
  'safe-arrival': ['Arriving into a hit feels unfair: the first second on a map should be calm.', 'Layout: keep monster packs a few steps from every door.'],
  spots: ['A gathering spot squeezed under a door or a rope is fiddly to use.', 'Build → Spots: put them on open floor, away from doors, ropes and springs.'],
  doors: ['A door must stand on something and go somewhere real, both ways.', 'World map: drag from one place to another to join them; Layout moves a door onto its floor.'],
  alive: ['A still map feels dead. Things sway, blink, drift and wander, the way Sprout does.', 'Build → Scenery and Nature: every big thing gets a small motion; add critters and ambience.'],
  'far-view': ['The background sells the place: far hills with their own life (smoke, birds, a balloon).', 'Build → Far view: pick what shows in the distance and its colours.'],
  'spots-fit': ['Things grow where they would: wood by trees, ore by rocks, fish where there is water.', 'Build → Spots: the card says what each spot wants to be near.'],
  crowding: ['Too many things in one place reads as mess, not richness.', 'Build: spread big pieces apart; leave breathing room round doors and signs.'],
  'spawn-spread': ['Monsters in a heap aren\'t fun to fight: give each its own patch of floor.', 'Layout → Spawns: spread packs over the floors; the check names the crowded floor.'],
  'bare-walls': ['A plain wall reads as unfinished.', 'Build → Props: frames, shelves, plants on the walls, never just colour.'],
  light: ['Light tells you where to look and makes a room feel lived in.', 'Build → Lights: a lamp, a window glow, warm pools on the floor.'],
  depth: ['Things in front and behind make a flat picture feel like a place.', 'Build → Front: a few pieces in front of the walk line; far pieces dimmer.'],
  grounded: ['Nothing floats: every prop stands on both feet on its floor.', 'Build: props snap to the floor under them; the check names any that hover.'],
  clutter: ['Mess hides the good pieces.', 'Build: fewer, better pieces; group them, leave space between groups.'],
  indoors: ['Indoor rooms look indoors: walls, a ceiling, no sky.', 'Build → Props → Structure.'],
};
const CHECK_NAMES = () => Object.fromEntries(CHECKS.map((c) => [c.id, c.name]));

export default {
  id: 'guide',
  name: 'Maker guide',
  icon: '★',
  group: 'make',
  order: 1,
  hint: 'make your first area step by step; the rule book as lessons',
  init(S) {
    this.area = S.store.get('guide:area', null);
    this.done = S.store.get('guide:done', 0);
  },
  // The area the guide follows: the one picked, else the newest map made in the studio.
  areaId() {
    if (this.area && MAPS[this.area]) return this.area;
    const made = Object.keys(STUDIO_MAPS).filter((id) => MAPS[id]);
    return made.at(-1) ?? null;
  },
  // The steps, each { name, why, ok, tool, act }: `ok` worked out from the game's data.
  steps(S) {
    const id = this.areaId();
    const m = id ? MAPS[id] : null;
    const npcs = (m?.npcs ?? []).map((n) => n.id).filter((n) => NPCS[n]);
    const quests = Object.values(QUESTS).filter((q) => npcs.includes(q.giver));
    const chains = {};
    for (const q of quests) (chains[q.chain ?? q.id] ??= []).push(q);
    const chain = Object.values(chains).sort((a, b) => b.length - a.length)[0] ?? [];
    const checks = m && id === S.map.id ? S.plugins.find((p) => p.id === 'rules')?.verdicts(S) ?? {} : null;
    const failing = checks ? Object.entries(checks).filter(([, v]) => v === 'fail').map(([k]) => k) : [];
    const open = (tool) => () => {
      if (id && S.map.id !== id) S.goTo(id);
      S.openPanel(tool);
    };
    return [
      { name: 'Make the map', why: 'Name it, pick a place it looks like, a kind and a size: four layouts are drafted on the map rules to pick from.', ok: Boolean(m), act: () => S.plugins.find((p) => p.id === 'newmap')?.open(S), label: '＋ New map' },
      { name: 'Dress it and give it life', why: 'Props, scenery, light and critters: nothing floats, and something moves on every screen.', ok: Boolean(m && ((m.scenery ?? []).length || (m.objects ?? []).length || (m.deco ?? []).length)), act: open('build'), label: 'Open Build' },
      { name: 'Join it to the world', why: 'A door each way to a map next to it, so you can walk there from Sprout.', ok: Boolean(id && (id === 'sprout' || routeBetween('sprout', id))), act: () => (S.openPanel('atlas')), label: 'Open the World map' },
      { name: 'Put it on the island', why: 'Its spot and region on the world map, so players can find it and fly there.', ok: Boolean(id && SPOT[id]) || Boolean(m?.world?.col !== undefined), act: () => S.openPanel('atlas'), label: 'Open the World map' },
      { name: 'Three people live there', why: 'Each their own look, a name that fits, and a day of their own (where they go, what they do).', ok: npcs.length >= 3, act: open('build'), label: 'Build → People', count: `${npcs.length}/3` },
      { name: 'Give them words', why: 'Written like a script: a blank line turns the page. Pages can change as the story goes on.', ok: npcs.length >= 3 && npcs.every((n) => (NPCS[n].greeting ?? '').trim() || (NPCS[n].pages ?? []).length), act: open('build'), label: 'Build → People' },
      { name: 'A three-step quest', why: 'One person asks for help in three steps; rewards are priced for you.', ok: chain.length >= 3, act: open('questmaker'), label: 'Open the Quest maker', count: `${chain.length}/3` },
      { name: 'An ending scene', why: 'After a step, a short scene where the giver stands: the story moves on screen.', ok: chain.some((q) => q.scenes?.done && SCENES[q.scenes.done]), act: open('questmaker'), label: 'Open the Quest maker' },
      { name: 'Every check green', why: 'The rule book, checked: reach, safe arrival, spots that fit, monsters spread, life.', ok: Boolean(checks) && !failing.length, act: open('checkup'), label: 'Open Check', count: checks ? (failing.length ? `${failing.length} to fix` : '') : 'open the area to check', failing },
    ];
  },
  panel(S, el) {
    const id = this.areaId();
    const steps = this.steps(S);
    const n = steps.filter((s) => s.ok).length;
    // (a step newly done: the Mochi cheers)
    if (n > this.done) {
      say(S, n === steps.length ? 'Your area is finished! Walk it from Sprout and show it off.' : `Done: ${steps.filter((s) => s.ok).at(-1).name}! Next: ${steps.find((s) => !s.ok)?.name ?? ''}.`, { mood: 'happy' });
      sound(S, 'save');
    }
    this.done = n;
    S.store.set('guide:done', n);
    const names = CHECK_NAMES();
    const pick = h('select', {}, h('option', { value: '' }, '(the newest map you made)'), ...Object.values(MAPS).filter((m) => !m.dungeon).sort((a, b) => (a.name ?? a.id).localeCompare(b.name ?? b.id)).map((m) => h('option', { value: m.id, selected: m.id === this.area }, m.name ?? m.id)));
    pick.addEventListener('change', () => {
      this.area = pick.value || null;
      S.store.set('guide:area', this.area);
      S.refreshPanel();
    });
    const next = steps.findIndex((s) => !s.ok);
    el.append(section('Your first area', [
      note('A small area of the real game, start to finish. Each step ticks itself when it\'s done.'),
      h('div', { class: 'thenrow' }, h('span', {}, 'Area: '), pick),
      h('div', { class: 'meter' }, h('i', { style: { width: `${Math.round((n / steps.length) * 100)}%` } })),
      note(id ? `${MAPS[id].name ?? id}: ${n} of ${steps.length} steps done.` : 'No area yet: start with step 1.', n === steps.length ? 'ok' : ''),
      ...steps.map((s, i) => h('div', { class: `guidestep${s.ok ? ' ok' : ''}${i === next ? ' next' : ''}` },
        h('span', { class: 'tick' }, s.ok ? '✓' : String(i + 1)),
        h('div', {},
          h('b', {}, s.name, s.count && !s.ok ? h('span', { class: 'count' }, `  ${s.count}`) : null),
          h('p', {}, s.why),
          s.failing?.length ? h('p', { class: 'bad' }, `Still failing: ${s.failing.map((c) => names[c] ?? c).join(', ')}`) : null,
          i === next || !s.ok ? button(s.label, () => (sound(S, 'pick'), s.act()), { kind: i === next ? 'primary tiny' : 'tiny' }) : null,
        ))),
    ], { id: 'guide-area' }));
    el.append(this.lessons(S));
  },
  // The rule book as lesson cards, grouped by what they're about; each shows whether the map open keeps it.
  lessons(S) {
    const v = S.plugins.find((p) => p.id === 'rules')?.verdicts(S) ?? {};
    const names = CHECK_NAMES();
    const abouts = [...new Set(RULES.map((r) => r.about))];
    return section('Lessons', [
      note('The rule book, one card a rule: what it asks, why, and how to keep it here. The dot says whether this map keeps it.'),
      ...abouts.map((a) => h('details', { class: 'lessons', open: a === 'Maps' },
        h('summary', {}, a),
        ...RULES.filter((r) => r.about === a).map((r) => {
          const mine = (r.checks ?? []).filter((c) => v[c]);
          const state = !mine.length ? '' : mine.every((c) => v[c] === 'pass') ? 'pass' : 'fail';
          const [why, how] = LESSONS[r.id] ?? [];
          return h('div', { class: `lesson ${state}` },
            h('b', {}, state ? h('span', { class: 'dot' }, state === 'pass' ? '●' : '●') : null, r.said),
            why ? h('p', {}, why) : null,
            how ? h('p', { class: 'how' }, how) : null,
            mine.length ? h('p', { class: 'checks' }, `Checked by: ${mine.map((c) => `${names[c] ?? c} ${v[c] === 'pass' ? '✓' : '✗'}`).join(', ')}`) : null);
        }))),
    ], { id: 'guide-lessons', open: false });
  },
};
