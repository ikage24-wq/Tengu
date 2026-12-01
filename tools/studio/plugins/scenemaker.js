// Quick scenes (the easy studio's scene maker, docs/studio.md "The easy studio"): a cutscene written like a comic
// strip. Pick one of this room's scenes or start a new one; each line is a beat (who says it, the words, how they
// feel), and the staging beats (the group walks in, a title card, the camera, an emote, a close-up, a wait) are
// one click each. Play it right here, and put a story spot in the room so it plays when you walk there. It edits
// through the Scenes tool (its undo, saving and the game's own scene list), which stays in the Workshop for every
// detail.
import { SCENES } from '../../../src/data/story.js';
import { MOBS } from '../../../src/data/mobs.js';
import { NPCS } from '../../../src/data/npcs.js';
import { describe } from './scene.js';
import { section, button, buttons, note, h } from '../core/ui.js';

const FEELS = ['calm', 'happy', 'sad', 'angry', 'surprised', 'shy', 'smug', 'nervous', 'sleepy'];

export default {
  id: 'scenemaker',
  name: 'Quick scenes',
  rail: false,
  icon: '❞',
  group: 'make',
  order: 39,
  hint: 'write a cutscene like a comic strip, play it, put it on a spot',
  init(S) {
    this.placingSpot = false;
    S.on('map', () => (this.placingSpot = false));
  },
  sc(S) {
    return S.plugins.find((p) => p.id === 'scene');
  },
  // The scenes that belong to this room: its dungeon's (dungeon_<thing>), any naming the map, and its story spots'.
  roomScenes(S) {
    const m = S.map;
    const pre = [m.dungeon ? `${m.dungeon}_` : null, `${m.id}_`].filter(Boolean);
    const spots = (m.storySpots ?? []).map((s) => s.scene);
    // (this room's own boss scene first: its entrance)
    const own = this.sc(S).roomScene?.(S);
    return [...new Set([...(own ? [own] : []), ...spots, ...Object.keys(SCENES).filter((k) => !k.includes('~') && pre.some((p) => k.startsWith(p)))])];
  },
  // Who can speak or act here: you, narration, the monsters and people in the room.
  cast(S) {
    const w = S.game.world;
    const out = [['player', 'You'], ['', 'Narration']];
    for (const mo of w.mobs ?? []) if (mo.def?.boss && !out.some(([k]) => k === mo.def.mech)) out.push([mo.def.mech ?? mo.def.id, mo.def.name.split(',')[0]]);
    // (the people who stand on this map: the map's own list, named as the game names them)
    for (const n of [...(w.npcs ?? []), ...(S.map.npcs ?? [])]) {
      const id = n.id ?? n;
      if (id && !out.some(([k]) => k === id)) out.push([id, n.name ?? NPCS[id]?.name ?? id]);
    }
    return out;
  },
  start(S) {
    const sc = this.sc(S);
    const mine = this.roomScenes(S);
    if (!sc.sceneId || !SCENES[sc.sceneId] || !mine.includes(sc.sceneId)) sc.sceneId = mine[0] ?? null;
    S.refreshPanel();
  },
  newScene(S) {
    const sc = this.sc(S);
    let n = 1;
    while (SCENES[`${S.map.id}_scene${n}`]) n++;
    const id = `${S.map.id}_scene${n}`;
    SCENES[id] = [];
    sc.sceneId = id;
    sc.edit(S, 'A new scene', (st) => st.push({ who: 'player', text: 'Hm? What was that?', feel: 'surprised' }));
    S.easy?.say(`A new scene: ${id}. Write the lines, add beats, then Play.`, { mood: 'hop' });
    S.refreshPanel();
  },
  add(S, step, label) {
    const sc = this.sc(S);
    if (!sc.sceneId) return;
    sc.edit(S, label, (st) => st.push(step));
    S.easy?.sound('place');
    S.refreshPanel();
    setTimeout(() => document.querySelector('.strip')?.lastElementChild?.scrollIntoView({ block: 'nearest' }), 20);
  },
  panel(S, el) {
    const sc = this.sc(S);
    const list = this.roomScenes(S);
    const pick = h('select', {}, h('option', { value: '' }, list.length ? '(pick a scene)' : '(no scenes here yet)'), ...list.map((k) => h('option', { value: k, selected: k === sc.sceneId }, k)));
    pick.addEventListener('change', () => ((sc.sceneId = pick.value || null), S.refreshPanel()));
    el.append(section('Scene', [h('div', { class: 'row' }, pick), buttons(button('＋ New scene', () => this.newScene(S), { kind: list.length ? '' : 'main' }), button('Every scene…', () => (S.easy?.workshop(true), S.openPanel('scene'))))]));
    if (!sc.sceneId || !SCENES[sc.sceneId]) return el.append(note('Pick a scene, or start a new one.'));
    const steps = SCENES[sc.sceneId];
    const cast = this.cast(S);
    const strip = h('div', { class: 'strip' });
    steps.forEach((st, i) => {
      const x = h('span', { class: 'x', title: 'Take this beat out', onClick: () => (sc.edit(S, 'Took a beat out', (s) => s.splice(i, 1)), S.refreshPanel()) }, '✕');
      const up = h('span', { class: 'x', title: 'Move it up', onClick: () => i > 0 && (sc.edit(S, 'Moved a beat', (s) => s.splice(i - 1, 0, ...s.splice(i, 1))), S.refreshPanel()) }, '▲');
      if ('text' in st) {
        const who = h('select', { style: { maxWidth: '96px' } }, ...cast.map(([k, label]) => h('option', { value: k, selected: (st.who ?? '') === k }, label)), ...(cast.some(([k]) => k === (st.who ?? '')) ? [] : [h('option', { value: st.who, selected: true }, st.who)]));
        who.addEventListener('change', () => sc.edit(S, 'Who says it', (s) => (s[i].who = who.value || null)));
        const ta = h('textarea', {}, st.text ?? '');
        ta.addEventListener('change', () => sc.edit(S, 'The words', (s) => (s[i].text = ta.value)));
        const feel = h('select', { style: { maxWidth: '84px' }, title: 'How they feel' }, h('option', { value: '' }, 'feeling'), ...FEELS.map((f) => h('option', { value: f, selected: (st.feel ?? st.mood) === f }, f)));
        feel.addEventListener('change', () => sc.edit(S, 'The feeling', (s) => (s[i].feel = feel.value || undefined)));
        // (who and how they feel on top, the words underneath at full width: a speech bubble)
        strip.append(h('div', { class: 'beat line' }, h('div', { class: 'beathead' }, h('span', { class: 'who' }, '💬'), who, feel, h('span', { style: { flex: 1 } }), up, x), ta));
      } else strip.append(h('div', { class: 'beat' }, h('span', { class: 'who' }, '◆'), h('span', { style: { flex: 1 } }, describe(st)), x, up));
    });
    el.append(section(`Beats (${steps.length})`, [strip]));
    const boss = cast.find(([k]) => !['player', ''].includes(k))?.[0] ?? 'player';
    el.append(
      section('Add', [
        h('div', { class: 'addbeat' },
          button('💬 A line', () => this.add(S, { who: 'player', text: '…' }, 'A line')),
          button('📜 Narration', () => this.add(S, { who: null, text: 'Meanwhile…' }, 'Narration')),
          button('🚶 Walk in', () => this.add(S, { walkin: true }, 'The group walks in')),
          button('🎬 Title card', () => this.add(S, { title: boss, dur: 2.8 }, 'A title card')),
          button('🎥 Camera', () => this.add(S, { cam: boss, up: 30, dur: 1.2 }, 'The camera')),
          button('❗ Emote', () => this.add(S, { emote: boss, kind: '!', dur: 1 }, 'An emote')),
          button('🔍 Close-up', () => this.add(S, { cutin: boss, face: 'calm', line: '…', dur: 1.6 }, 'A close-up')),
          button('⏳ Wait', () => this.add(S, { wait: 0.8 }, 'A wait')),
        ),
      ]),
    );
    const spots = (S.map.storySpots ?? []).filter((s) => s.scene === sc.sceneId);
    el.append(
      section('Play it', [
        buttons(button('▶ Play here', () => sc.play(S, 0), { kind: 'main' }), button(this.placingSpot ? 'Click the room…' : '📍 Plays when you walk here', () => ((this.placingSpot = !this.placingSpot), S.easy?.say('Click where it should start: when you walk there, the scene plays (once).', { ms: 3500 }), S.refreshPanel()))),
        note(spots.length ? `On ${spots.length} spot${spots.length === 1 ? '' : 's'} in this room (the pink box): it plays the first time you walk in.` : 'Not on a spot yet: it only plays from here or from the game\'s own story.'),
        ...(spots.length ? [buttons(button('Take its spot away', () => this.layout(S).edit(S, 'Took a story spot away', (map) => (map.storySpots = (map.storySpots ?? []).filter((s) => s.scene !== sc.sceneId)), {})))] : []),
        note('Save (top) keeps the scene and its spot.'),
      ]),
    );
  },
  layout(S) {
    return S.plugins.find((p) => p.id === 'layout');
  },
  onPointer(S, e) {
    if (!this.placingSpot || e.type !== 'down' || e.button !== 0) return false;
    const sc = this.sc(S);
    const fy = S.easy?.floorUnder(e.x, e.y);
    if (fy == null) {
      S.easy?.say('Put it on a floor.', { ms: 2000 });
      return true;
    }
    const spot = { x: Math.round(e.x), y: Math.round(fy), w: 80, h: 90, scene: sc.sceneId, once: true };
    this.layout(S).edit(S, 'A story spot', (map) => (map.storySpots ??= []).push(spot), {});
    this.placingSpot = false;
    S.easy?.sound('place');
    S.easy?.burst(spot.x, spot.y - 30);
    S.easy?.say('Done! Walk into the pink box in Play to see it.', { mood: 'happy' });
    S.refreshPanel();
    return true;
  },
  overlay(S, g) {
    if (S.mode !== 'edit' || !['scenemaker', 'build'].includes(S.open)) return;
    const px = g.px;
    for (const s of S.map.storySpots ?? []) {
      g.save();
      g.strokeStyle = '#ff8fbf';
      g.fillStyle = 'rgba(255,143,191,0.14)';
      g.lineWidth = 2.5 * px;
      g.setLineDash([7 * px, 5 * px]);
      g.beginPath();
      g.roundRect(s.x - (s.w ?? 80) / 2, s.y - (s.h ?? 90), s.w ?? 80, s.h ?? 90, 10 * px);
      g.fill();
      g.stroke();
      g.font = `800 ${11 * px}px Nunito, sans-serif`;
      g.fillStyle = '#c0436f';
      g.fillText('📍 ' + s.scene, s.x - (s.w ?? 80) / 2 + 4 * px, s.y - (s.h ?? 90) - 5 * px);
      g.restore();
    }
  },
};
void MOBS;
