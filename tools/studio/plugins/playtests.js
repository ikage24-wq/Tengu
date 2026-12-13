// Playtests: play a room and it's recorded, key by key from a fresh start (the same seed, the room entered anew,
// the hero as they were); then watch it again, check it (played back as fast as it goes: does it still end the
// same? where you stood, your health, level and gold, the monsters left), or film it. A check is a test of the
// game itself: after a change, the same keys should still end the same way. Saved into the outbox
// (studio/plays/); the background runner checks and films them too (runner.cjs replay <file>).
import { recordCanvas } from '../core/mp4.js';
import { rngOf } from '../core/gen.js';
import { SHAKES, MOVE, SWING, shakeFrames } from '../core/shake.js';
import { MAPS } from '../../../src/data/maps.js';
import { section, button, buttons, note, facts, h } from '../core/ui.js';

const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
// Every playtest starts at the same world clock, and is played back with no mouse. (2026-12-13: both of these sat in
// core/shake.js, unexported, since the tool was made, so recording, checking, shaking and filming all broke on
// their first line. The smoke run, runner.cjs smoke, presses every tool's buttons now: tests/studio-smoke.test.js.)
const START_NOW = 1000;
const blank = () => ({ x: -1, y: -1, down: false, clicked: false, double: false, released: false, right: false, wheel: 0 });
export default {
  id: 'playtests',
  name: 'Playtests',
  icon: '⏺',
  group: 'view',
  order: 35,
  hint: 'record a play, then watch it again, check it still ends the same, or film it',
  init(S) {
    this.rec = null;
    this.list = null;
    this.results = {};
    this.fuzzed = {};
    this.shaking = null;
    S.game.onStep = (inp, play) => {
      if (this.rec && play && !this.replaying) this.rec.frames.push({ h: [...inp.held], p: [...inp.pressed], ...(inp.typed?.length ? { t: [...inp.typed] } : {}) });
    };
    S.on('mode', (m) => {
      if (m === 'edit' && this.rec) this.stop(S);
    });
  },
  // Where the game stands now: what a playtest's end is judged by.
  outcome(S) {
    const w = S.game.world;
    const c = w.char;
    return { map: w.map.id, x: Math.round(w.body.x), y: Math.round(w.body.y), hp: Math.round(c.hp ?? 0), level: c.level, exp: Math.round(c.exp ?? 0), gold: Math.round(c.gold ?? 0), monsters: (w.mobs ?? []).filter((m) => m.hp > 0).length };
  },
  // A fresh start: the same random numbers (or others, for a shaken replay), the world's clock, the hero as
  // given, the room entered anew.
  fresh(S, map, char, seed = undefined) {
    S.game.reseed(seed);
    const w = S.game.world;
    if (char) Object.assign(w.char, structuredClone(char));
    w.now = START_NOW;
    S.goTo(map, { keepView: true, keepHistory: true });
    w.now = START_NOW;
  },
  start(S) {
    let char = null;
    try {
      char = structuredClone(S.game.world.char);
    } catch {
      char = null;
    }
    this.fresh(S, S.map.id, char);
    this.rec = { version: 1, map: S.map.id, at: new Date().toISOString(), char, frames: [] };
    S.setMode('play');
    S.log('Recording a playtest: play, then F8 to stop.', 'ok');
  },
  async stop(S) {
    const rec = this.rec;
    this.rec = null;
    if (!rec?.frames.length) return;
    rec.end = this.outcome(S);
    rec.secs = Math.round((rec.frames.length / 60) * 10) / 10;
    const name = `studio/plays/${rec.map}-${stamp()}.json`;
    const r = await S.api.out(name, new Blob([JSON.stringify(rec)], { type: 'application/json' }));
    S.log(r.ok ? `Saved the playtest (${rec.secs} s): ${name}` : `Couldn't save it: ${r.why}`, r.ok ? 'ok' : 'err');
    this.list = null;
    S.refreshPanel();
  },
  async load(S, file) {
    const res = await fetch(S.api.outUrl(`studio/plays/${file}`), { cache: 'no-store' });
    return res.ok ? res.json() : null;
  },
  // One recorded frame, played.
  play(S, f) {
    S.game.step(1 / 60, { play: true, input: { held: new Set(f.h), pressed: new Set(f.p), mouse: blank(), typed: f.t ? [...f.t] : [], raw: [] } });
    S.t += 1 / 60;
  },
  // Played back as fast as it goes; does it end as it did?
  async check(S, file) {
    const rec = await this.load(S, file);
    if (!rec) return null;
    this.replaying = true;
    S.recording = true;
    try {
      this.fresh(S, rec.map, rec.char);
      for (const f of rec.frames) this.play(S, f);
    } finally {
      S.recording = false;
      this.replaying = false;
    }
    const now = this.outcome(S);
    const diff = Object.keys(rec.end ?? {}).filter((k) => rec.end[k] !== now[k]).map((k) => `${k}: ${rec.end[k]} then, ${now[k]} now`);
    this.results[file] = { same: !diff.length, diff, at: new Date().toLocaleTimeString() };
    S.log(diff.length ? `${file}: it ends differently now (${diff.join('; ')}).` : `${file}: it still ends the same.`, diff.length ? 'warn' : 'ok');
    S.render();
    S.refreshPanel();
    return this.results[file];
  },
  // Shaken replays: the playtest played back `n` ways, each a little different from the recording, as real players
  // differ (SHAKES). Each is watched for breakage (an error, the hero out of the world, stuck holding a way to go)
  // and how it ends is set against how the recording did (the same map, alive, the monsters left). A report goes
  // into the outbox beside the playtest.
  async fuzz(S, file, { n = 12 } = {}) {
    const rec = await this.load(S, file);
    if (!rec) return null;
    const back = S.map.id;
    const out = [];
    this.replaying = true;
    S.recording = true;
    this.shaking = { file, i: 0, n };
    try {
      for (let v = 0; v < n; v++) {
        const shake = SHAKES[v % SHAKES.length];
        const r = rngOf(v * 97 + 13);
        const frames = shakeFrames(rec.frames, shake.id, r);
        const luck = shake.id === 'luck' || shake.id === 'all' ? 1000 + v : undefined;
        this.shaking.i = v + 1;
        if (S.open === 'playtests') S.refreshPanel();
        const res = { n: v + 1, shake: shake.id, say: shake.say, problems: [], notes: [] };
        try {
          this.fresh(S, rec.map, rec.char, luck);
        } catch (e) {
          res.problems.push(`it couldn’t start: ${e.message}`);
          out.push(res);
          continue;
        }
        const w = S.game.world;
        let ax = w.body.x;
        let ay = w.body.y;
        let still = 0;
        for (let i = 0; i < frames.length; i++) {
          const f = frames[i];
          try {
            this.play(S, f);
          } catch (e) {
            res.problems.push(`an error ${Math.round(i / 6) / 10} s in: ${e.message} (${String(e.stack ?? '').split('\n')[1]?.trim() ?? ''})`);
            break;
          }
          const b = w.body;
          const m = w.map;
          if (!Number.isFinite(b.x) || !Number.isFinite(b.y) || b.y > (m.height ?? (m.groundY ?? 300) + 120) + 100 || b.x < -60 || b.x > (m.width ?? 640) + 60) {
            res.problems.push(`the hero left the world ${Math.round(i / 6) / 10} s in (at ${Math.round(b.x)}, ${Math.round(b.y)} in ${m.id})`);
            break;
          }
          // (holding a way to go, not swinging, not in a scene, and going nowhere for three seconds)
          const going = f.h.some((k) => MOVE.has(k)) && !f.h.some((k) => SWING.has(k)) && !w.scene && !w.dead && !(w.attackTimer > 0);
          if (going && Math.hypot(b.x - ax, b.y - ay) <= 6) still += 1 / 60;
          else {
            still = 0;
            ax = b.x;
            ay = b.y;
          }
          if (still > 3) {
            res.problems.push(`stuck ${Math.round(i / 6) / 10} s in, at ${Math.round(b.x)}, ${Math.round(b.y)} in ${m.id}`);
            still = -999;
          }
        }
        const end = this.outcome(S);
        const was = rec.end ?? {};
        if (was.map && end.map !== was.map) res.notes.push(`ends in ${end.map}, not ${was.map}`);
        if ((was.hp ?? 1) > 0 && end.hp <= 0) res.notes.push('the hero is down at the end');
        // (monsters come back in the fields, so only a dungeon room's count, or a room the recording cleared, says much)
        if (was.monsters != null && (MAPS[was.map]?.dungeon || was.monsters === 0) && Math.abs(end.monsters - was.monsters) > 1) res.notes.push(`${end.monsters} monsters left (the recording: ${was.monsters})`);
        if (was.level != null && end.level !== was.level) res.notes.push(`level ${end.level} (the recording: ${was.level})`);
        res.end = end;
        res.ok = !res.problems.length;
        res.same = res.ok && !res.notes.length;
        out.push(res);
        await new Promise((r2) => setTimeout(r2, 0));
      }
    } finally {
      S.recording = false;
      this.replaying = false;
      this.shaking = null;
    }
    S.goTo(back, { keepView: true, keepHistory: true });
    const broke = out.filter((x) => !x.ok);
    const differ = out.filter((x) => x.ok && !x.same);
    this.fuzzed[file] = { at: new Date().toLocaleTimeString(), n, broke: broke.length, differ: differ.length, results: out };
    const name = `studio/plays/${file.replace(/\.json$/, '')}-shaken.json`;
    await S.api.out(name, new Blob([JSON.stringify(this.fuzzed[file], null, 1)], { type: 'application/json' }));
    S.log(`${file}: shaken ${n} ways, ${broke.length ? `${broke.length} broke` : 'nothing broke'}${differ.length ? `, ${differ.length} ended differently` : ''}.`, broke.length ? 'err' : differ.length ? 'warn' : 'ok');
    S.refreshPanel();
    return { file, n, broke: broke.length, differ: differ.length, results: out.map(({ end, ...x }) => x) };
  },
  // Watched again, as it was played.
  async watch(S, file) {
    const rec = await this.load(S, file);
    if (!rec) return;
    this.replaying = true;
    S.recording = true;
    this.fresh(S, rec.map, rec.char);
    S.mode = 'play';
    S.game.cam.ready = false;
    let i = 0;
    await new Promise((done) => {
      const tick = () => {
        if (i >= rec.frames.length || !this.replaying) return done();
        this.play(S, rec.frames[i++]);
        S.render();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    S.recording = false;
    this.replaying = false;
    S.mode = 'edit';
    S.setMode('edit');
    S.refreshPanel();
  },
  async film(S, file) {
    const rec = await this.load(S, file);
    if (!rec) return null;
    this.replaying = true;
    S.recording = true;
    this.fresh(S, rec.map, rec.char);
    S.mode = 'play';
    S.game.cam.ready = false;
    let i = 0;
    const blob = await recordCanvas(S.canvas, rec.frames.length, () => {
      if (i < rec.frames.length) this.play(S, rec.frames[i++]);
      S.render();
    });
    S.recording = false;
    this.replaying = false;
    S.mode = 'edit';
    const name = `studio/plays/${file.replace(/\.json$/, '')}.mp4`;
    const r = await S.api.out(name, blob);
    S.log(r.ok ? `Filmed it: ${name}` : `Couldn't save the film: ${r.why}`, r.ok ? 'ok' : 'err');
    S.refreshPanel();
    return name;
  },
  panel(S, el) {
    if (this.list == null) {
      this.list = [];
      S.api.outls('studio/plays').then((r) => {
        this.list = (r.files ?? []).filter((f) => f.name.endsWith('.json')).map((f) => f.name).sort().reverse();
        if (S.open === 'playtests') S.refreshPanel();
      });
    }
    el.append(section('Record', [
      this.rec
        ? h('div', {}, [facts([['Recording', `${(this.rec.frames.length / 60).toFixed(1)} s in ${this.rec.map}`]]), buttons(button('Stop and save (F8)', () => S.setMode('edit'), { kind: 'danger' }))])
        : buttons(button(`Record a playtest in ${S.map.name ?? S.map.id}`, () => this.start(S), { kind: 'main' })),
      note('It starts the room afresh (the same random numbers every time, the hero as they are now), so it can be played back exactly.'),
    ], { id: 'plays-record' }));
    el.append(section(`Saved playtests (${this.list.length})`, this.list.length
      ? this.list.slice(0, 30).map((file) => {
        const r = this.results[file];
        const z = this.fuzzed[file];
        return h('div', { class: 'rule' }, [
          h('div', { class: 'said' }, file.replace(/\.json$/, '')),
          r ? h('div', { class: r.same ? 'note ok' : 'note warn' }, r.same ? `It still ends the same (${r.at}).` : `It ends differently now: ${r.diff.join('; ')}`) : null,
          z ? h('div', { class: z.broke ? 'note bad' : z.differ ? 'note warn' : 'note ok' }, `Shaken ${z.n} ways (${z.at}): ${z.broke ? `${z.broke} broke` : 'nothing broke'}${z.differ ? `, ${z.differ} ended differently` : ''}.`) : null,
          ...(z ? z.results.filter((x) => !x.same).map((x) => h('div', { class: x.ok ? 'note warn' : 'note bad' }, `${x.n}. ${x.say}: ${[...x.problems, ...x.notes].join('; ')}`)) : []),
          buttons(
            button('Watch', () => this.watch(S, file), { kind: 'tiny' }),
            button('Check', () => this.check(S, file), { kind: 'tiny' }),
            button(this.shaking?.file === file ? `Shaking ${this.shaking.i} of ${this.shaking.n}…` : 'Shake it', () => !this.shaking && this.fuzz(S, file), { kind: 'tiny', title: 'Played back twelve ways, each a little different (keys a frame off, a hesitation, stray jumps, other luck): does anything break?' }),
            button('Film', () => this.film(S, file), { kind: 'tiny' }),
          ),
        ].filter(Boolean));
      })
      : [note('None yet.')], { id: 'plays-list' }));
  },
};
