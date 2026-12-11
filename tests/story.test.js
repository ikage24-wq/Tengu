// The main story (data/story.js, world/story.js): its quests chain, the regions it opens, the
// queens' trials and their return as field bosses, and the cutscenes.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { QUESTS } from '../src/data/quests.js';
import { NPCS } from '../src/data/npcs.js';
import { MOBS } from '../src/data/mobs.js';
import { MAPS } from '../src/data/maps.js';
import { MOUNTS } from '../src/data/mounts.js';
import { SCENES, STORY_LOCKS, TRIALS, STORY_QUESTS } from '../src/data/story.js';
import { createCharacter, gainExp } from '../src/core/character.js';
import { acceptQuest, questState, completeQuest, noteTalk } from '../src/core/quests.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { playScene, advanceScene, storyLock } from '../src/world/story.js';

const DT = 1 / 60;
const idle = { held: new Set(), pressed: new Set() };
const run = (w, secs) => {
  for (let i = 0; i < secs * 60; i++) updateWorld(w, DT, idle);
};

test('the story chains from Mira at level 1 to the Crystal King, every step real', () => {
  const ids = Object.keys(STORY_QUESTS);
  assert.ok(ids.length >= 15);
  for (const id of ids) {
    const q = QUESTS[id];
    assert.ok(q.story && q.chapter >= 1 && q.chapter <= 10, id);
    assert.ok(NPCS[q.giver].quests.includes(id), `${q.giver} offers ${id}`);
    for (const k of ['accept', 'done', 'win']) if (q.scenes?.[k]) assert.ok(SCENES[q.scenes[k]], `${id} scene ${q.scenes[k]}`);
    if (q.prereq) assert.ok(STORY_QUESTS[q.prereq], `${id} follows another story step`);
  }
  // One unbroken line: each step but the first follows exactly one other.
  const firsts = ids.filter((id) => !QUESTS[id].prereq);
  assert.deepEqual(firsts, ['story_1_1']);
  for (const id of ids) assert.ok(ids.filter((o) => QUESTS[o].prereq === id).length <= 1, `${id} branches`);
  // Every step is a card, a line, or staging (world/director.js) that names real people and known
  // emotes and bursts.
  const STAGING = ['walkin', 'cutin', 'title', 'cam', 'walk', 'face', 'jump', 'emote', 'say', 'wait', 'fade', 'flash', 'shake', 'fx', 'spawn', 'leave', 'act', 'mood', 'free', 'spot', 'ride', 'trip', 'place', 'wind', 'night', 'perform', 'expr', 'together', 'ring', 'eyes',
    // A scene's own cast and sets (world/cast.js).
    'set', 'cast', 'show', 'hide', 'peek', 'pose', 'carry', 'crown', 'sprout', 'slump', 'flag', 'play', 'dress', 'duck', 'toss', 'blow', 'sound', 'music', 'amb'];
  // (no 'anger': the anger mark is gone from everything, the player 2026-12-11)
  const EMOTES = ['!', '?', 'heart', 'note', 'sweat', 'zzz', 'sparkle', 'idea'];
  const BURSTS = ['sparkle', 'hearts', 'petals', 'leaves', 'wind', 'confetti', 'spores', 'dust', 'rubble', 'notes', 'china', 'bubbles', 'ink', 'gears', 'pages', 'starfall', 'sparks', 'caramel', 'crumbs', 'shout', 'feathers', 'owldown', 'coins', 'shells', 'clouds'];
  // People, and monsters (a boss acts in its own entrance); only people step in and out.
  // (And whoever the scene casts for itself, from the step that casts them on: world/cast.js.)
  let cast = new Set();
  const actor = (who) => who === 'player' || Boolean(NPCS[who]) || Boolean(MOBS[who]) || cast.has(who) || (typeof who === 'object' && Number.isFinite(who?.x) && Number.isFinite(who?.y));
  const check = (st) => {
    if (st.onMap) assert.ok(MAPS[st.onMap], `onMap names a real map: ${st.onMap}`);
    if (st.cast) {
      assert.ok(['hayate', 'mochi', 'crown', 'beard', 'hero', 'gust', 'cake', 'mob', 'clock'].includes(st.kind ?? 'mochi'), `a known kind of cast: ${st.kind}`);
      cast.add(st.cast);
    }
    if (st.set) assert.ok(MAPS[st.set]?.set, `a scene's set is a set: ${st.set}`);
    if (!st.cast) for (const k of ['show', 'hide', 'peek', 'slump', 'sprout', 'crown', 'carry', 'dress', 'duck', 'toss']) if (st[k] !== undefined) assert.ok(cast.has(st[k]), `${k} names someone the scene cast: ${st[k]}`);
    for (const w of [st.pose ?? [], st.play ?? [], st.blow ?? []].flat()) assert.ok(cast.has(w), `pose, play and blow name someone the scene cast: ${w}`);
    if (st.card || (typeof st.text === 'string' && st.say === undefined)) return;
    const kind = STAGING.find((k) => st[k] !== undefined);
    assert.ok(kind, `a staging step of a known kind: ${JSON.stringify(st)}`);
    if (kind === 'together') return st.together.forEach(check);
    // (the close-ups' cut-in and title card name a boss: ui/closeup.js)
    if (kind === 'cutin' || kind === 'title') {
      assert.ok(MOBS[st[kind]] && (!st.with || MOBS[st.with]), `${kind} names a real monster: ${st[kind]}`);
      return;
    }
    for (const k of ['act', 'mood', 'free']) if (st[k] !== undefined) assert.ok(MOBS[st[k]] || (k === 'mood' && cast.has(st[k])), `${k} names a real monster: ${st[k]}`);
    for (const k of ['walk', 'face', 'jump', 'emote', 'say', 'away', 'trip', 'place']) if (st[k] !== undefined) assert.ok(actor(st[k]), `${k} names a real actor: ${st[k]}`);
    if (st.fx && typeof st.at === 'object') assert.ok(Number.isFinite(st.at.x) && Number.isFinite(st.at.y), 'a burst at a real place');
    else if (st.fx && st.at !== undefined) assert.ok(actor(st.at), `a burst on a real actor: ${st.at}`);
    for (const k of ['spawn', 'leave']) if (st[k] !== undefined) assert.ok(st[k] === 'player' || NPCS[st[k]] || cast.has(st[k]), `${k} names a real person: ${st[k]}`);
    if (st.spot) assert.ok(actor(st.spot), `spot follows a real actor: ${st.spot}`);
    // (a room's bell rung: some strokes, a beat apart, heard where it hangs: world/director.js)
    if (st.eyes) assert.ok(MOBS[st.eyes], `eyes in the dark are a real monster's: ${st.eyes}`);
    if (st.ring) assert.ok((st.n ?? 2) >= 1 && (st.gap ?? 1) > 0 && (st.x === undefined || Number.isFinite(st.x)), 'a bell rung a real number of strokes');
    if (Array.isArray(st.cam)) for (const w of st.cam) assert.ok(actor(w), `cam frames a real actor: ${w}`);
    if (typeof st.to === 'string') assert.ok(actor(st.to), `to a real person: ${st.to}`);
    if (st.emote) assert.ok(EMOTES.includes(st.kind ?? '!'), `a known emote: ${st.kind}`);
    if (st.fx) assert.ok(BURSTS.includes(st.fx), `a known burst: ${st.fx}`);
    if (st.say !== undefined) assert.equal(typeof st.text, 'string', 'a bubble has words');
    if (st.ride) assert.ok(MOUNTS[st.ride], `rides a real mount: ${st.ride}`);
  };
  for (const sc of Object.values(SCENES)) {
    cast = new Set();
    for (const st of sc) check(st);
  }
});

test('the story is optional: every region is open, only its arenas wait for it', () => {
  for (const key of Object.keys(STORY_LOCKS)) {
    const [map, portal] = key.split('.');
    assert.ok(MAPS[map]?.portals.some((p) => p.id === portal), `${key} is a real portal`);
  }
  const w = createWorld(createCharacter('Hana', {}));
  assert.equal(storyLock(w, MAPS.woods, MAPS.woods.portals.find((p) => p.id === 'glade')), null, 'the glade is open from the start');
  const bower = MAPS.glade.portals.find((p) => p.id === 'bower');
  assert.ok(storyLock(w, MAPS.glade, bower), "Sylvana's bower waits for the story");
  w.char.quests.story_3_2 = { state: 'active', kills: {}, marks: {} };
  assert.equal(storyLock(w, MAPS.glade, bower), null, 'open once the story gets there');
});

test("a queen waits in her arena for her trial, and roams her region as a field boss", () => {
  const char = createCharacter('Hana', {});
  gainExp(char, 4e6);
  char.tutorial = null;
  const w = createWorld(char);
  w.god = true;
  loadMap(w, 'bower', 'west');
  assert.ok(!w.mobs.some((m) => m.def.id === 'sylvana'), 'no queen without the trial');
  for (const id of ['story_1_1', 'story_1_2', 'story_1_3', 'story_1_4', 'story_2_1', 'story_2_2', 'story_3_1']) char.quests[id] = { state: 'done' };
  assert.ok(acceptQuest(char, 'story_3_2'));
  loadMap(w, 'bower', 'west');
  const queen = w.mobs.find((m) => m.def.id === 'sylvana');
  assert.ok(queen, 'Sylvana waits in her bower');
  // She uses her moves: warnings go on the ground before they land.
  w.body.x = queen.x - 120;
  run(w, 8);
  assert.ok(w.callout || w.zones.length, 'she called out a move');
  // Felled, she speaks, and the trial is done.
  queen.hp = 1;
  w.pending.push({ mob: queen, damage: 10, fromX: w.body.x, at: w.now, stack: 0 });
  run(w, 0.1);
  assert.equal(w.scene?.id, 'ch3_win');
  advanceScene(w, true);
  assert.equal(questState(char, 'story_3_2'), 'ready');
  assert.ok(completeQuest(char, 'story_3_2'));
  // In the glade she now comes back now and then.
  loadMap(w, 'glade', 'west');
  assert.ok(w.mobs.some((m) => m.def.id === 'sylvana'), 'her rematch on the field');
  const fresh = createWorld(createCharacter('Kai', {}));
  loadMap(fresh, 'glade', 'west');
  assert.ok(fresh.mobs.some((m) => m.def.id === 'sylvana'), 'she roams her region as a field boss from the start');
});

test('a scene holds the world still and steps through its lines', () => {
  const w = createWorld(createCharacter('Hana', {}));
  playScene(w, 'ch1_open');
  const x = w.body.x;
  updateWorld(w, DT, { held: new Set(['ArrowRight']), pressed: new Set() });
  assert.equal(w.body.x, x, 'nobody moves during a scene');
  for (let i = 0; i < SCENES.ch1_open.length; i++) advanceScene(w);
  assert.equal(w.scene, null);
  for (const t of Object.values(TRIALS)) assert.ok(MAPS[t.field] && QUESTS[t.quest]?.trial, `${t.boss} trial`);
});

test('important side quests and every job advancement have scenes, naming real speakers', async () => {
  const { QUEST_SCENES, JOB_SCENES } = await import('../src/data/scenes.js');
  const { MOBS } = await import('../src/data/mobs.js');
  const { JOBS } = await import('../src/data/jobs.js');
  for (const [id, sc] of Object.entries(QUEST_SCENES)) {
    assert.ok(QUESTS[id], `${id} is a quest`);
    for (const k of Object.values(sc)) assert.ok(SCENES[k], `${id}: scene ${k}`);
  }
  for (const j of Object.values(JOBS).filter((j) => j.tier === 1)) assert.ok(JOB_SCENES[j.id], `${j.id} has a scene`);
  for (const [id, sc] of Object.entries(SCENES)) {
    const cast = new Set(sc.filter((st) => st.cast).map((st) => st.cast));
    for (const st of sc) if (st.who && st.who !== 'player' && st.who !== 'hayate') assert.ok(NPCS[st.who] || MOBS[st.who] || cast.has(st.who), `${id}: who is ${st.who}?`);
  }
  // {name} and {job} fill in.
  const w = createWorld(createCharacter('Hana', {}));
  playScene(w, 'job_path', { job: 'Paladin' });
  const { fillScene } = await import('../src/world/story.js');
  assert.equal(fillScene(w, SCENES.job_path[2].text), 'I am a Paladin now.');
});

test('The Wind Returns: at level 50, a title, Hayate\'s Feather, and the wind back for good', () => {
  const char = createCharacter('Hana', {});
  gainExp(char, 4e7);
  for (const id of Object.keys(STORY_QUESTS)) if (id !== 'story_wind') char.quests[id] = { state: 'done' };
  acceptQuest(char, 'story_wind');
  for (const npc of ['pip', 'rook', 'tora', 'elowen']) noteTalk(char, npc);
  const r = completeQuest(char, 'story_wind');
  assert.ok(r, 'handed in');
  assert.equal(char.title, 'the One Who Showed Up');
  assert.ok(char.titles.includes('the One Who Showed Up'));
  assert.equal(char.windBack, true);
  assert.ok(char.inventory.equip.some((e) => e.id === 'hayate_feather'));
});

// The close-up scenes (ui/closeup.js): every line's face (`feel`) is one its speaker has, and every
// reaction (`react`) one the listener could make; the bosses' talking mouths are drawn.
test('the close-up scenes ask only for faces their characters have', async () => {
  const { CLOSEUP_SCENES } = await import('../src/data/scenes.js');
  const { VV_FACES } = await import('../src/render/velvet/head.js');
  const { TWIN_FACES } = await import('../src/render/twins/head.js');
  const { MG_FACES } = await import('../src/render/hostess/head.js');
  const { FACES: CH_FACES } = await import('../src/render/chanterelle/head.js');
  const { FACES: NQ_FACES } = await import('../src/render/nightquill/head.js');
  const { FACES: AL_FACES } = await import('../src/render/alder/head.js');
  const { FACE_STYLES } = await import('../src/render/hero.js');
  const { sayMouth } = await import('../src/ui/closeup.js');
  const OWN = { velvet: VV_FACES, waltzrondo: TWIN_FACES.rondo, waltzminuet: TWIN_FACES.minuet, marigold: MG_FACES, chanterelle: CH_FACES, nightquill: NQ_FACES, alder: AL_FACES };
  const all = new Set([...FACE_STYLES, ...Object.values(OWN).flat()]);
  for (const id of CLOSEUP_SCENES) {
    assert.ok(SCENES[id], `a close-up scene is a scene: ${id}`);
    for (const st of SCENES[id]) {
      if (st.feel) assert.ok((OWN[st.who] ?? FACE_STYLES).includes(st.feel), `${id}: ${st.who} has the face ${st.feel}`);
      if (st.react) assert.ok(all.has(st.react), `${id}: someone has the face ${st.react}`);
      if (st.cutin && st.face) assert.ok(OWN[st.cutin]?.includes(st.face), `${id}: ${st.cutin} has the face ${st.face}`);
    }
  }
  // the lip-sync reads the letters
  assert.equal(sayMouth('Mud', 1, 0, 55), 'say-m');
  assert.equal(sayMouth('On MY runner', 5, 1, 55), 'say-!');
  assert.equal(sayMouth('Tea', 3, 0, 55), null);
});
