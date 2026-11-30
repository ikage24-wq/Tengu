// Scenes: every cutscene in the game as a list of steps read in plain words, played in its room (from the start or
// from any step), and edited: each step's lines, faces, moves, camera and timings; steps added, copied, moved and
// deleted; groups that play together opened up. Saved as data (data/scenes/<id>.js), laid over the scene's own
// steps (data/story.js), so what the studio plays is what the game plays.
import { SCENES } from '../../../src/data/story.js';
import { SCENE_EDITS } from '../../../src/data/scenes/index.js';
import { CLOSEUP_SCENES } from '../../../src/data/scenes.js';
import { playScene } from '../../../src/world/story.js';
import { lit } from '../core/jsfile.js';
import { section, picker, button, buttons, note, facts, h } from '../core/ui.js';

const copy = (v) => structuredClone(v);
const say = (s, n = 64) => {
  const t = String(s ?? '');
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
// A step in plain words.
export function describe(st) {
  if (!st || typeof st !== 'object') return String(st);
  if (st.together) return `Together: ${st.together.map(describe).join(' · ')}`;
  if ('text' in st) return `${st.who ?? 'Narration'}${st.mood ? ` (${st.mood})` : ''}: "${say(st.text)}"`;
  if (st.cutin) return `Close-up of ${st.cutin}${st.face ? ` (${st.face})` : ''}: "${say(st.line, 40)}"`;
  if (st.title) return `Title: ${st.title}${st.sub ? ` · ${st.sub}` : ''}`;
  if (st.act) return `${st.act} acts: ${st.move ?? '?'}${st.dur ? ` for ${st.dur} s` : ''}${st.hold ? `, holds ${st.hold}` : ''}${st.async ? ', in the background' : ''}`;
  if (st.cam) return typeof st.cam === 'string' ? `Camera on ${st.cam}${st.up ? `, ${st.up} up` : ''}${st.dur ? `, ${st.dur} s` : ''}` : `Camera to ${st.cam.x}, ${st.cam.y}${st.dur ? `, ${st.dur} s` : ''}`;
  if ('wait' in st) return `Wait ${st.wait} s`;
  if (st.walkin) return 'The group walks in';
  if (st.fx) return `Effect: ${st.fx}${st.at ? ` at ${typeof st.at === 'string' ? st.at : `${st.at.x}, ${st.at.y}`}` : ''}`;
  if ('shake' in st) return `Shake ${st.shake}${st.dur ? ` for ${st.dur} s` : ''}`;
  if (st.emote) return `${st.emote}: ${st.kind}`;
  if (st.mood) return `${st.mood} feels ${st.as}`;
  if (st.face) return `${st.face} looks at ${st.to}`;
  if (st.ring) return `The bell rings${st.n === 1 ? ' once' : st.n ? ` ${st.n} times` : ''}`;
  const k = Object.keys(st)[0];
  return `${k}: ${say(JSON.stringify(st[k]), 48)}`;
}
// Steps to add, each a sensible start.
const NEW_STEPS = {
  Narration: { who: null, text: 'Something happens.' },
  'Someone says': { who: 'player', text: '...', mood: 'calm' },
  Wait: { wait: 0.6 },
  Camera: { cam: 'player', up: 20, dur: 0.8 },
  'Boss acts': { act: 'boss', move: 'idle', dur: 1.5 },
  'Close-up line': { cutin: 'boss', face: 'calm', line: '...', dur: 1.6 },
  Title: { title: 'A title', sub: 'and its line' },
  Effect: { fx: 'shout', at: 'player' },
  Shake: { shake: 2, dur: 0.3 },
  Emote: { emote: 'player', kind: '!', dur: 1 },
  Together: { together: [{ emote: 'player', kind: '?', dur: 1 }, { wait: 0.4 }] },
};
const safeName = (id) => (/^[A-Za-z_$][\w$]*$/.test(id) ? id : `S_${id.replace(/\W/g, '_')}`);

export default {
  id: 'scene',
  name: 'Scenes',
  icon: '❝',
  group: 'make',
  order: 40,
  hint: 'every cutscene: read it, play it from any step, edit its lines, faces, moves, camera and timing',
  init(S) {
    this.sceneId = null;
    this.sel = null; // [i] or [i, j] (a step inside a group)
    this.dirty = new Set();
    this.orig = new Map(); // a scene's own steps, before the first edit here
    this.sure = false;
    window.addEventListener('beforeunload', (e) => {
      if (this.dirty.size) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  },
  // This room's boss scene, if it has one (the dungeon's id and the boss's mechanics: hollow_nightquill).
  roomScene(S) {
    const w = S.game.world;
    const run = w.dungeon;
    const m = run && w.mobs.find((q) => q.def.boss && SCENES[`${run.id}_${q.def.mech}`]);
    return m ? `${run.id}_${m.def.mech}` : null;
  },
  steps() {
    return SCENES[this.sceneId] ?? [];
  },
  stepAt(path = this.sel) {
    if (!path) return null;
    const st = this.steps()[path[0]];
    return path.length > 1 ? st?.together?.[path[1]] ?? null : st ?? null;
  },
  // One undoable change to the scene's steps (in the game's own list at once: playing it plays the edit).
  edit(S, label, fn) {
    const id = this.sceneId;
    if (!this.orig.has(id)) this.orig.set(id, copy(SCENES[id]));
    const before = copy(SCENES[id]);
    const work = copy(SCENES[id]);
    fn(work);
    const apply = (state) => {
      SCENES[id] = copy(state);
      // (the game keeps cut-down copies of a scene for who's there: forget them)
      for (const k of Object.keys(SCENES)) if (k.startsWith(`${id}~`)) delete SCENES[k];
      this.dirty.add(id);
      if (S.open === 'scene') S.refreshPanel();
    };
    S.history.record({ label, do: () => apply(work), undo: () => apply(before) });
    apply(work);
  },
  play(S, from = 0) {
    const w = S.game.world;
    if (!SCENES[this.sceneId]) return;
    playScene(w, this.sceneId);
    if (from > 0 && w.scene) w.scene.i = Math.min(from, this.steps().length - 1);
    S.setMode('play');
    S.log(`Playing ${this.sceneId}${from ? ` from step ${from + 1}` : ''} in this room (F8 to stop).`);
  },
  async save(S) {
    const id = this.sceneId;
    const steps = SCENES[id];
    const file = `// ${id}: a scene edited in Tengu Studio's scene editor (docs/studio.md, "Scenes"), laid over its own steps\n// (data/story.js). The studio writes this file (never by hand).\nexport default [\n${steps.map((st) => `  ${lit(st)},`).join('\n')}\n];\n`;
    const r = await S.api.save(`src/data/scenes/${id}.js`, file);
    if (!r.ok) return S.log(`Couldn't save the scene: ${r.why}`, 'err');
    SCENE_EDITS[id] = steps;
    if (!(await this.writeIndex(S))) return;
    this.dirty.delete(id);
    S.log(`Saved the scene ${id} (${steps.length} steps, ${r.bytes} bytes).`, 'ok');
    S.refreshPanel();
  },
  async writeIndex(S) {
    const list = Object.keys(SCENE_EDITS).sort();
    const r = await S.api.save('src/data/scenes/index.js', `// Scenes edited in Tengu Studio's scene editor (docs/studio.md, "Scenes"), by scene id: the whole edited list of\n// steps, laid over the scene's own (data/story.js, last). The studio writes these files (never by hand).\n${list.map((k) => `import ${safeName(k)} from './${k}.js';`).join('\n')}${list.length ? '\n' : ''}\nexport const SCENE_EDITS = {${list.length ? ` ${list.map((k) => (safeName(k) === k ? k : `${JSON.stringify(k)}: ${safeName(k)}`)).join(', ')} ` : ''}};\n`);
    if (!r.ok) S.log(`Couldn't write the list of edited scenes: ${r.why}`, 'err');
    return r.ok;
  },
  // Back to the scene's own steps: its edit removed (and the studio reloaded if this session never saw them).
  async revert(S) {
    const id = this.sceneId;
    if (SCENE_EDITS[id]) {
      const r = await S.api.remove(`src/data/scenes/${id}.js`);
      if (!r.ok) return S.log(`Couldn't remove the edit: ${r.why}`, 'err');
      delete SCENE_EDITS[id];
      if (!(await this.writeIndex(S))) return;
    }
    this.dirty.delete(id);
    if (this.orig.has(id) && !this.loadedEdited?.has(id)) {
      SCENES[id] = this.orig.get(id);
      this.orig.delete(id);
      S.history.clear();
      S.log(`${id} is back to its own steps.`, 'ok');
      S.refreshPanel();
    } else {
      S.log(`${id} is back to its own steps: reloading.`, 'ok');
      setTimeout(() => location.reload(), 400);
    }
  },
  keys: [
    { key: 's', ctrl: true, label: 'Save the scene (Scenes)', run: (S) => S.open === 'scene' && S.plugins.find((p) => p.id === 'scene').save(S) },
    ...['Delete', 'Backspace'].map((key) => ({ key, label: 'Delete the picked step (Scenes)', run: (S) => {
      const P = S.plugins.find((p) => p.id === 'scene');
      if (S.open !== 'scene' || !P.sel) return;
      P.removeStep(S);
    } })),
  ],
  removeStep(S) {
    const [i, j] = this.sel;
    this.edit(S, 'Deleted a step', (steps) => {
      if (j != null) {
        steps[i].together.splice(j, 1);
        if (!steps[i].together.length) steps.splice(i, 1);
      } else steps.splice(i, 1);
    });
    this.sel = null;
  },
  panel(S, el) {
    this.loadedEdited ??= new Set(Object.keys(SCENE_EDITS));
    const here = this.roomScene(S);
    this.sceneId ??= here ?? S.store.get('scene:last', null) ?? Object.keys(SCENES).find((k) => !k.includes('~'));
    const ids = Object.keys(SCENES).filter((k) => !k.includes('~')).sort();
    const group = (k) => (k.startsWith('job_') ? 'Jobs' : k.includes('_') ? k.split('_')[0] : 'Story');
    const steps = this.steps();
    el.append(
      section('Scene', [
        picker('Scene', ids.map((k) => ({ value: k, label: k === here ? `${k} (this room's)` : k, group: group(k) })), () => this.sceneId, (v) => ((this.sceneId = v), (this.sel = null), S.store.set('scene:last', v), S.refreshPanel())),
        facts([
          ['Steps', String(steps.length)],
          ['Kind', CLOSEUP_SCENES.has(this.sceneId) ? 'close-up (a boss entrance)' : 'in the world'],
          ['Steps from', SCENE_EDITS[this.sceneId] || this.orig.has(this.sceneId) ? 'edited in the studio' : 'its own'],
          ['Saved', this.dirty.has(this.sceneId) ? h('span', { class: 'note warn' }, 'not yet') : 'yes'],
        ]),
        buttons(
          button('Play it (here)', () => this.play(S, 0), { kind: 'main' }),
          this.sel ? button(`Play from step ${this.sel[0] + 1}`, () => this.play(S, this.sel[0])) : null,
          button('Save (Ctrl+S)', () => this.save(S)),
          SCENE_EDITS[this.sceneId] || this.orig.has(this.sceneId)
            ? button(this.sure ? 'Sure? Click again' : 'Put back its own steps', () => {
              if (!this.sure) {
                this.sure = true;
                return S.refreshPanel();
              }
              this.sure = false;
              this.revert(S);
            }, { kind: 'danger' })
            : null,
        ),
        note(here && here !== this.sceneId ? `This room plays ${here}; a scene from elsewhere plays here too, but its people and places are its own room's.` : 'It plays in this room, as the game plays it (F8 back to editing).'),
      ], { id: 'scene-pick' }),
    );
    // the steps, in order
    const rows = [];
    steps.forEach((st, i) => {
      rows.push(h('div', { class: 'row shape step' + (this.sel?.[0] === i && this.sel.length === 1 ? ' on' : ''), onClick: () => ((this.sel = [i]), (this.sure = false), S.refreshPanel()) }, h('span', { class: 'dim' }, String(i + 1)), h('span', { class: 'lab' }, describe(st))));
      if (st.together && this.sel?.[0] === i) st.together.forEach((sub, j) => rows.push(h('div', { class: 'row shape step sub' + (this.sel[1] === j ? ' on' : ''), onClick: () => ((this.sel = [i, j]), S.refreshPanel()) }, h('span', { class: 'dim' }, `${i + 1}.${j + 1}`), h('span', { class: 'lab' }, describe(sub)))));
    });
    el.append(section(`Steps (${steps.length})`, h('div', { class: 'steps' }, rows), { id: 'scene-steps' }));
    const st = this.stepAt();
    if (st) el.append(this.inspector(S, st));
  },
  inspector(S, st) {
    const path = [...this.sel];
    const set = (key, v, label) => this.edit(S, label ?? `Changed ${key}`, (steps) => {
      const target = path.length > 1 ? steps[path[0]].together[path[1]] : steps[path[0]];
      if (v === undefined) delete target[key];
      else target[key] = v;
    });
    const rows = [];
    for (const [key, v] of Object.entries(st)) {
      if (key === 'together') continue;
      let input;
      if (typeof v === 'number') {
        input = h('input', { type: 'number', value: v, step: 'any' });
        input.addEventListener('change', () => Number.isFinite(Number(input.value)) && set(key, Number(input.value)));
      } else if (typeof v === 'boolean') {
        input = h('input', { type: 'checkbox' });
        input.checked = v;
        input.addEventListener('change', () => set(key, input.checked));
      } else if (typeof v === 'string' || v === null) {
        const long = key === 'text' || key === 'line' || String(v ?? '').length > 40;
        input = h(long ? 'textarea' : 'input', long ? { rows: 3 } : { type: 'text' });
        input.value = v ?? '';
        input.addEventListener('change', () => set(key, key === 'who' && !input.value ? null : input.value));
      } else {
        input = h('input', { type: 'text', value: JSON.stringify(v) });
        input.addEventListener('change', () => {
          try {
            set(key, JSON.parse(input.value));
          } catch {
            S.log(`${key}: that isn't a value (write it as JSON, like {"x": 120, "y": 340}).`, 'warn');
          }
        });
      }
      rows.push(h('div', { class: 'row field' }, h('span', { class: 'lab mono' }, key), input));
    }
    // the whole step as text, for anything a field can't do
    const all = h('textarea', { rows: 4, class: 'mono' });
    all.value = JSON.stringify(st);
    all.addEventListener('change', () => {
      try {
        const v = JSON.parse(all.value);
        this.edit(S, 'Edited a step', (steps) => {
          if (path.length > 1) steps[path[0]].together[path[1]] = v;
          else steps[path[0]] = v;
        });
      } catch {
        S.log("That isn't a step: write it as JSON.", 'warn');
      }
    });
    const move = (d) => this.edit(S, d < 0 ? 'Step up' : 'Step down', (steps) => {
      const list = path.length > 1 ? steps[path[0]].together : steps;
      const i = path[path.length - 1];
      const j = Math.max(0, Math.min(list.length - 1, i + d));
      list.splice(j, 0, list.splice(i, 1)[0]);
      this.sel = path.length > 1 ? [path[0], j] : [j];
    });
    const add = (name) => this.edit(S, `Added: ${name}`, (steps) => {
      const at = path[0] + 1;
      steps.splice(at, 0, copy(NEW_STEPS[name]));
      this.sel = [at];
    });
    return section(`Step ${path.map((k) => k + 1).join('.')}`, [
      note(describe(st)),
      ...rows,
      h('details', { class: 'sub' }, h('summary', {}, 'The whole step as text'), all),
      buttons(
        button('Up', () => move(-1)),
        button('Down', () => move(1)),
        button('Copy', () => this.edit(S, 'Copied a step', (steps) => {
          const list = path.length > 1 ? steps[path[0]].together : steps;
          list.splice(path[path.length - 1] + 1, 0, copy(list[path[path.length - 1]]));
        })),
        button('Delete (Del)', () => this.removeStep(S), { kind: 'danger' }),
      ),
      h('div', { class: 'subhead' }, 'Add after it'),
      h('div', { class: 'chips' }, Object.keys(NEW_STEPS).map((name) => h('span', { class: 'chip', onClick: () => add(name) }, name))),
    ], { id: 'scene-step' });
  },
};
