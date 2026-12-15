// The cutscene director (world/director.js): scenes staged in the world itself. People walk, the
// camera pans, emotes and bubbles show, the world's own clock stays paused, Esc plays the rest out
// at once, and afterwards everyone is back where they belong.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { SCENES } from '../src/data/story.js';
import { createCharacter } from '../src/core/character.js';
import { createWorld, updateWorld, loadMap } from './support/world.js';
import { playScene, advanceScene } from '../src/world/story.js';
import { MAPS } from '../src/data/maps.js';
import { groundAt } from '../src/world/physics.js';

const DT = 1 / 60;
const idle = { held: new Set(), pressed: new Set() };
const run = (w, secs) => {
  for (let i = 0; i < secs * 60 && w.scene; i++) updateWorld(w, DT, idle);
};

function inSprout() {
  const w = createWorld(createCharacter('Hana', {}));
  loadMap(w, 'sprout', 'start');
  w.body.x = 1000;
  return w;
}

test('a staged scene walks people over, pans the camera and pops emotes, with the world paused', () => {
  SCENES.__walk = [
    { emote: 'mira', kind: '!' },
    { walk: 'mira', to: 'player', gap: 30 },
    { cam: 'player', dur: 0.5 },
    { say: 'mira', text: 'Hello!' },
  ];
  const w = inSprout();
  const mira = w.map.npcs.find((n) => n.id === 'mira');
  const home = mira.x;
  const now = w.now;
  playScene(w, '__walk');
  run(w, 0.2);
  assert.equal(w.cine.emotes[0]?.kind, '!', 'the emote is up');
  run(w, 8);
  assert.ok(Math.abs(mira.x - (1000 - 30)) < 1, `she walked up to you (${mira.x})`);
  assert.ok(w.cine.cam, 'the scene holds the camera');
  assert.equal(w.cine.say?.text, 'Hello!', 'her bubble waits for a press');
  assert.equal(w.now, now, "the world's own clock stays paused");
  w.cine.go = true;
  run(w, 0.1);
  w.cine && (w.cine.go = true);
  run(w, 0.1);
  assert.equal(w.scene, null, 'the scene is over');
  assert.equal(mira.x, home, 'she went back to her place');
  assert.equal(mira.cine, undefined);
  delete SCENES.__walk;
});

test('skipping plays the rest out at once: the hero ends where the scene puts them, visitors leave', () => {
  SCENES.__skip = [
    { spawn: 'rook', x: 900 },
    { walk: 'player', to: 1000 },
    { who: 'rook', text: 'A line nobody has to read.' },
    { fade: 'out', dur: 2 },
    { walk: 'player', by: 40 },
  ];
  const w = inSprout();
  const count = w.map.npcs.length;
  playScene(w, '__skip');
  run(w, 0.1);
  assert.equal(w.map.npcs.length, count + 1, 'Rook came for the scene');
  advanceScene(w, true);
  assert.equal(w.scene, null);
  assert.equal(w.body.x, 1040, 'the hero walked all the way, at once');
  assert.equal(w.map.npcs.length, count, 'the visitor left with the scene');
  assert.equal(w.cine, null);
  delete SCENES.__skip;
});

test('a step naming someone who is not here is passed over, never stuck', () => {
  SCENES.__missing = [{ walk: 'kestrel', to: 'player' }, { emote: 'tora', kind: 'heart' }, { jump: 'nobody' }];
  const w = inSprout();
  w.body.x = 2400;
  // Kestrel is in Sprout, but Tora and "nobody" are not.
  playScene(w, '__missing');
  run(w, 30);
  assert.equal(w.scene, null, 'the scene played through');
  delete SCENES.__missing;
});

test('the real story scenes play through on their own staging and presses', () => {
  for (const id of ['ch1_open', 'ch1_hello', 'ch1_end']) {
    const w = inSprout();
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

// The instructors' story chains play at their camp, where the people in them stand.
test("Brann's shield story plays through at Ember Crag", () => {
  for (const id of ['brann_stand_done', 'brann_ruins_done', 'brann_forge_done', 'brann_howl_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'crag', 'west');
    const brann = w.map.npcs.find((n) => n.id === 'brann');
    w.body.x = brann.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("Kestrel's arrow story plays through in Sprout Village", () => {
  for (const id of ['kestrel_targets_done', 'kestrel_canyon_done', 'kestrel_glade_done', 'kestrel_wings_done']) {
    const w = inSprout();
    const kestrel = w.map.npcs.find((n) => n.id === 'kestrel');
    w.body.x = kestrel.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("Elowen's teapot story plays through in Moonleaf Grove, and Mira comes to tea", () => {
  for (const id of ['elowen_dance_done', 'elowen_wisps_done', 'elowen_foxfire_done', 'elowen_lid_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'grove', 'west');
    const elowen = w.map.npcs.find((n) => n.id === 'elowen');
    w.body.x = elowen.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    assert.ok(!w.map.npcs.some((n) => n.id === 'mira'), `${id}: Mira goes home after tea`);
  }
});

test("Vex's hammer story plays through on Pastel Harbor, and Tora comes to the show", () => {
  for (const id of ['vex_shadows_done', 'vex_stage_done', 'vex_miko_done', 'vex_festival_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'harbor', 'west');
    const vex = w.map.npcs.find((n) => n.id === 'vex');
    w.body.x = vex.x - 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    assert.ok(!w.map.npcs.some((n) => n.id === 'tora'), `${id}: Tora goes home to her forge`);
  }
});

test("Marlo's dream-jar story plays through on Pastel Harbor", () => {
  for (const id of ['marlo_scales_done', 'marlo_tusk_done', 'marlo_key_done', 'spa_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'harbor', 'west');
    const marlo = w.map.npcs.find((n) => n.id === 'marlo');
    w.body.x = marlo.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("Yuzu's second tail plays through in Moonleaf Grove", () => {
  for (const id of ['yuzu_maps_done', 'yuzu_peak_done', 'yuzu_tail_done', 'yuzu_loved_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'grove', 'start');
    const yuzu = w.map.npcs.find((n) => n.id === 'yuzu');
    w.body.x = yuzu.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test('Yuzu has one tail until her story is done, and two after', async () => {
  const { lookOf } = await import('../src/render/scene.js');
  const { NPCS } = await import('../src/data/npcs.js');
  const w = createWorld(createCharacter('Hana', {}));
  assert.equal(lookOf(w, NPCS.yuzu).tails ?? 1, 1, 'one tail at first');
  w.char.quests.yuzu_loved = { state: 'done' };
  assert.equal(lookOf(w, NPCS.yuzu).tails, 2, 'two once she is loved');
  assert.equal(lookOf(w, NPCS.nim), NPCS.nim.look, 'nobody else changes');
});

test("Rowan's night watch plays through in Ember Crag", () => {
  for (const id of ['rowan_rope_done', 'rowan_scout_done', 'rowan_courage_done', 'rowan_watch_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'crag', 'start');
    const rowan = w.map.npcs.find((n) => n.id === 'rowan');
    w.body.x = rowan.x - 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("Celeste's dreamer plays through in Moonleaf Grove", () => {
  for (const id of ['celeste_pillow_done', 'celeste_kite_done', 'celeste_silk_done', 'celeste_dreamer_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'grove', 'start');
    const celeste = w.map.npcs.find((n) => n.id === 'celeste');
    w.body.x = celeste.x - 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("Skipper Nimbus's last voyage plays through on Cloudcatch Pier", () => {
  for (const id of ['nimbus_sail_done', 'nimbus_storm_done', 'nimbus_lantern_done', 'nimbus_voyage_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'cloudcatch_pier', 'start');
    const nimbus = w.map.npcs.find((n) => n.id === 'nimbus');
    w.body.x = nimbus.x - 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("Twinkle, the fallen star, plays through on Starfall Heights' West Rim (both ways her story can end)", () => {
  for (const [id, before] of [['twinkle_glow_done'], ['twinkle_kite_done'], ['twinkle_feather_done'], ['twinkle_count_done'], ['twinkle_notice_done'], ['twinkle_light_done'], ['twinkle_light_done', 'story_7_2']]) {
    const w = createWorld(createCharacter('Hana', {}));
    // (Her last scene changes once Prismaris already has his star.)
    if (before) w.char.quests[before] = { state: 'done' };
    loadMap(w, 'starfall', 'west');
    const twinkle = w.map.npcs.find((n) => n.id === 'twinkle');
    assert.ok(twinkle, 'Twinkle sits on the West Rim');
    w.body.x = twinkle.x - 60;
    playScene(w, id);
    const lines = [];
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) {
        lines.push(step.text);
        advanceScene(w);
      }
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    if (id === 'twinkle_light_done') assert.ok(lines.some((l) => (before ? /palace/ : /coming/).test(l)), `${id}: the right ending`);
  }
});

test("Professor Lumen's fallen star plays through on the Observatory Steps", () => {
  for (const id of ['lumen_lens_done', 'lumen_fallen_done', 'lumen_chips_done', 'lumen_home_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'observatory_steps', 'start');
    const lumen = w.map.npcs.find((n) => n.id === 'lumen');
    w.body.x = lumen.x - 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    assert.equal(w.map.npcs.find((n) => n.id === 'lumen').x, lumen.x, `${id}: Lumen is back at his telescope`);
  }
});

test("Master Sencha's tea story plays through on the Tea Terraces' rim", () => {
  for (const id of ['tea_leaves_done', 'tea_kettles_done', 'tea_lanterns_done', 'tea_grandkettle_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'tea', 'west');
    const sencha = w.map.npcs.find((n) => n.id === 'sencha');
    w.body.x = sencha.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("Tora's Great Forge story plays through in Ember Crag", () => {
  for (const id of ['tora_handles_done', 'tora_bellows_done', 'tora_draught_done', 'cores_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'crag', 'start');
    const tora = w.map.npcs.find((n) => n.id === 'tora');
    w.body.x = tora.x - 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    assert.equal(w.map.npcs.find((n) => n.id === 'tora').x, tora.x, `${id}: Tora is back at her forge`);
  }
});

test("Nim's runaway-candle story plays through in Moonleaf Grove", () => {
  for (const id of ['nim_chimes_done', 'candles_open', 'candles_done', 'nim_cape_done', 'stardust_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'grove', 'start');
    const nim = w.map.npcs.find((n) => n.id === 'nim');
    w.body.x = nim.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    assert.ok(!w.cine || (w.cine.fade.a === 0 && !w.cine.spot), `${id}: the lights come back up`);
  }
});

test("Pip's never-left-the-shop story plays through in Sprout Village", () => {
  for (const id of ['pip_snails_done', 'pip_parcel_done', 'pip_souvenirs_done', 'pip_lunch_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'sprout', 'start');
    const pip = w.map.npcs.find((n) => n.id === 'pip');
    w.body.x = pip.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    assert.equal(w.map.npcs.find((n) => n.id === 'pip').x, pip.x, `${id}: Pip is back behind her counter`);
  }
});

test("Clover's Golden Bun story plays through in Sprout Village, and you ride off on your bun", () => {
  for (const id of ['clover_count_done', 'clover_bun_done', 'clover_golden_done', 'clover_parade_done']) {
    const char = createCharacter('Hana', {});
    char.mounts = ['bun'];
    const w = createWorld(char);
    loadMap(w, 'sprout', 'start');
    const clover = w.map.npcs.find((n) => n.id === 'clover');
    w.body.x = clover.x - 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    assert.equal(Boolean(w.riding), id === 'clover_bun_done', `${id}: only the round-up scene puts you on your bun`);
  }
});

test("Bramble's Great Wipe story plays through at the Hollow Gate", () => {
  for (const id of ['bramble_check_done', 'hollow_open', 'bramble_hollow_done', 'bramble_wipe_done', 'bramble_charge_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'hollow_gate', 'start');
    const bramble = w.map.npcs.find((n) => n.id === 'bramble');
    w.body.x = bramble.x - 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    assert.equal(w.map.npcs.find((n) => n.id === 'bramble').x, bramble.x, `${id}: Bramble is back at his post`);
  }
});

test('the endings for Rook, Mira, Lulu and Granny Kelp play through where each of them stands', () => {
  for (const [id, mapId, who] of [['rook_harpies_done', 'harbor', 'rook'], ['letter_done', 'sprout', 'mira'], ['winter_done', 'sprout', 'lulu'], ['kelp_done', 'lagoon', 'kelp']]) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, mapId, 'start');
    const giver = w.map.npcs.find((n) => n.id === who);
    assert.ok(giver, `${who} stands on ${mapId}`);
    w.body.x = giver.x - 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test('the new main-story scenes play through where their givers stand', () => {
  for (const [id, mapId, who] of [['ch2_found', 'harbor', 'rook'], ['ch4_road', 'harbor', 'vex'], ['ch6_sky', 'grove', 'elowen'], ['ch6_stars', 'grove', 'elowen'], ['ch7_rook', 'sprout', 'mira']]) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, mapId, 'start');
    const giver = w.map.npcs.find((n) => n.id === who);
    assert.ok(giver, `${who} stands on ${mapId}`);
    w.body.x = giver.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test('the new chapter 2 and 3 scenes play through where Mira and Bramble stand', () => {
  for (const [id, mapId, who] of [['ch2_sour_open', 'sprout', 'mira'], ['ch2_festival', 'sprout', 'mira'], ['ch3_root_open', 'hollow_gate', 'bramble'], ['ch3_root_done', 'hollow_gate', 'bramble']]) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, mapId, 'start');
    const giver = w.map.npcs.find((n) => n.id === who);
    w.body.x = giver.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("chapter 4's scenes play through where Elowen stands", () => {
  for (const id of ['party_open', 'party_invite', 'party_clocks']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'grove', 'start');
    const elowen = w.map.npcs.find((n) => n.id === 'elowen');
    w.body.x = elowen.x - 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("chapter 5's new scenes play through at Tidepool Pier where Marina stands", () => {
  for (const id of ['tide_open', 'tide_done', 'coralie_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'tidepool_pier', 'start');
    const marina = w.map.npcs.find((n) => n.id === 'marina');
    w.body.x = marina.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("chapter 6's new scenes play through at the Carnival Gates where Tock stands", () => {
  for (const id of ['fair_open', 'fair_done', 'gearheart_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'carnival_gate', 'start');
    const tock = w.map.npcs.find((n) => n.id === 'tock');
    w.body.x = tock.x - 70;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("chapter 7's scenes play through at Nim's shop, and Elowen and Mira come for the twist", () => {
  for (const id of ['charts_open', 'charts_done', 'falling_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'grove', 'start');
    const nim = w.map.npcs.find((n) => n.id === 'nim');
    const elowenX = w.map.npcs.find((n) => n.id === 'elowen').x;
    w.body.x = nim.x + 60;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    assert.ok(!w.map.npcs.some((n) => n.id === 'mira'), `${id}: Mira goes home to Sprout`);
    assert.equal(w.map.npcs.find((n) => n.id === 'elowen').x, elowenX, `${id}: Elowen goes back to her tower`);
  }
});

test("chapter 8's new scenes play through on the Sugar Trail where Chef Praline stands", () => {
  for (const id of ['dessert_open', 'dessert_done', 'bonbon_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'sugar_trail', 'start');
    const praline = w.map.npcs.find((n) => n.id === 'praline');
    w.body.x = praline.x - 70;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("chapter 9's new scenes play through on Theatre Row where Madame Encore stands", () => {
  for (const id of ['encore_open', 'encore_done', 'playwright_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'theatre_row', 'start');
    const encore = w.map.npcs.find((n) => n.id === 'encore');
    w.body.x = encore.x - 70;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test("chapter 10's whale scenes play through at Cloudcatch Pier where Skipper Nimbus stands", () => {
  for (const id of ['whale_open', 'whale_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'cloudcatch_pier', 'start');
    const nimbus = w.map.npcs.find((n) => n.id === 'nimbus');
    w.body.x = nimbus.x - 70;
    playScene(w, id);
    for (let k = 0; k < 200 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
  }
});

test('the finale plays through under the windmill, with the friends you made, and the wind comes back', () => {
  const chains = ['pip_lunch', 'bramble_charge', 'clover_parade', 'tora_cores'];
  for (const finished of [[], chains]) {
    const char = createCharacter('Hana', {});
    for (const q of finished) char.quests[q] = { state: 'done' };
    char.windBack = true;
    const w = createWorld(char);
    loadMap(w, 'sprout', 'start');
    const mira = w.map.npcs.find((n) => n.id === 'mira');
    const miraX = mira.x;
    w.body.x = mira.x + 60;
    playScene(w, 'wind_finale');
    const lines = SCENES[w.scene.id].filter((st) => st.who === 'bramble').length;
    assert.equal(lines > 0, finished.length > 0, 'Bramble only charges in if you finished his story');
    let wasHeld = false;
    let returned = false;
    for (let k = 0; k < 300 && w.scene; k++) {
      run(w, 0.5);
      if (w.cine) w.cine.go = true;
      if (w.windHold) wasHeld = true;
      else if (wasHeld) returned = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, 'the finale finished');
    assert.ok(wasHeld, 'the wind waited for its moment');
    assert.ok(returned, 'and came back during the scene');
    assert.ok(!w.windHold, 'and stays back afterwards');
    assert.ok(Math.abs(w.body.x - 2838) < 80, 'you stand under the windmill');
    assert.equal(w.map.npcs.find((n) => n.id === 'mira').x, miraX, 'Mira goes home to her spot');
    assert.ok(!w.map.npcs.some((n) => ['rook', 'tora', 'elowen', 'nim', 'bramble'].includes(n.id)), 'the guests go home');
    assert.ok(w.map.npcs.every((n) => !n.cine), 'everyone is back to themselves');
  }
});

test("Malvina's villain story plays through at her tower, and the party guests go home after", () => {
  for (const id of ['malv_minion_done', 'malv_well_done', 'malv_mob_done', 'malv_diary_done']) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'sprout', 'start');
    const home = Object.fromEntries(w.map.npcs.map((n) => [n.id, n.x]));
    w.body.x = home.malvina - 120;
    playScene(w, id);
    let performed = false;
    for (let k = 0; k < 300 && w.scene; k++) {
      run(w, 0.5);
      if (w.map.npcs.find((n) => n.id === 'malvina')?.cine?.move) performed = true;
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(performed, `${id}: Malvina plays her own moves`);
    assert.ok(w.map.npcs.every((n) => !n.cine), `${id}: everyone is back to themselves`);
    for (const n of w.map.npcs) assert.equal(n.x, home[n.id], `${id}: ${n.id} is back where they stand`);
  }
});

test('a beaten boss stands up for its farewell, then leaves the room for good', async () => {
  const { spawnMob } = await import('../src/world/mobs.js');
  const { MOBS } = await import('../src/data/mobs.js');
  for (const [boss, id] of [['alder', 'hollow_sleep'], ['marigold', 'manor_freed'], ['coralie', 'aquarium_freed'], ['gearheart', 'carnival_freed'], ['astraea', 'observatory_freed']]) {
    const w = createWorld(createCharacter('Hana', {}));
    loadMap(w, 'dawnbeach', 'start');
    const m = spawnMob(w.map, { mob: boss, x: w.body.x + 160, y: w.body.y });
    w.mobs.push(m);
    m.hp = 0;
    m.dying = 0.05;
    playScene(w, id);
    let stood = false;
    let left = false;
    for (let k = 0; k < 300 && w.scene; k++) {
      run(w, 0.3);
      if (m.cine?.freed && !m.cine.gone) stood = true;
      if (m.cine?.gone) left = true;
      if (w.cine) w.cine.go = true;
      const step = w.scene && SCENES[w.scene.id][w.scene.i];
      if (step && (step.card || (typeof step.text === 'string' && step.say === undefined))) advanceScene(w);
    }
    assert.equal(w.scene, null, `${id} finished`);
    assert.ok(stood, `${boss} stood up for it`);
    assert.ok(left, `${boss} left`);
    run(w, 0.1);
    assert.ok(!w.mobs.includes(m), `${boss} is gone from the room`);
  }
});

// (2026-12-02: a hero moved onto Sprout's raised square in the same instant a scene began stayed sunk in its floor
// for the whole scene, the world being paused)
test('a scene starts with the hero standing on the floor, never inside it', () => {
  const w = inSprout();
  const floor = groundAt(MAPS.sprout, 3440);
  w.body.x = 3440;
  w.body.y = floor + 24;
  playScene(w, 'malv_mob_done');
  assert.equal(w.body.y, floor, 'stood back on top of the square');
});
