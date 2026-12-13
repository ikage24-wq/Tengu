// Tengu Studio's background runner (docs/studio.md, "Background runner"): the studio in a window nobody sees, one
// job run in it, its results into the outbox, then gone. No browser pane, no clicking, nothing on screen.
//   npx electron tools/studio/runner.cjs audit [pixels]        every map checked (and the dressed rooms' art)
//   npx electron tools/studio/runner.cjs check hollow4          a room's checks: its picture with marks and a report
//   npx electron tools/studio/runner.cjs picture canyon         the whole map in one picture
//   npx electron tools/studio/runner.cjs film hollow4 4         a 4 s clip of the room with the world running (MP4)
//   npx electron tools/studio/runner.cjs scene hollow4 hollow_nightquill 60   a scene played and filmed in its room
//   npx electron tools/studio/runner.cjs jitter nightquill 4    a rig's parts watched through its states (jerks)
//   npx electron tools/studio/runner.cjs replay <file> [film]   a saved playtest (studio/plays/<file>) checked, filmed
//   npx electron tools/studio/runner.cjs dungeon hollow [film]  a whole dungeon played by the autopilot: each room's
//                                                             time, and a film sped up 4x if asked
//   npx electron tools/studio/runner.cjs stuck all 100 60      the stuck finder's wanderers through every map (or one
//                                                             map's id): 100 a map, 60 s each, a report in the outbox
//   npx electron tools/studio/runner.cjs sheet all [dawn,night] contact sheets: every map (or a dungeon room's id for its
//                                                             dungeon, or a map list group) at the times of day given
//   npx electron tools/studio/runner.cjs mapshots [scale]    every map outside the dungeons (no rooms, no gates), its art
//                                                             at noon at half size (or scale), one picture each (studio/maps/)
//   npx electron tools/studio/runner.cjs fuzz <file> [n]        a saved playtest replayed n ways shaken a little: does
//                                                             it still end the same, does anything break
//   npx electron tools/studio/runner.cjs flow meadow1 [tries]   the map hunted (kills a minute, empty walking), and
//                                                             small platform changes tried: the better ones listed
//   npx electron tools/studio/runner.cjs guard [baseline]      every map's picture against its baseline (or a new one)
//   npx electron tools/studio/runner.cjs fightfilm hollow4 [gapK] [durK]  a boss room's fight at a pace, filmed at
//                                                             three times speed (studio/fights/)
//   npx electron tools/studio/runner.cjs sweep all [draws]     every map's drawing time, view by view (or a list of
//                                                             map ids, comma-separated): the slowest maps first
//   npx electron tools/studio/runner.cjs nightly [runs] [secs]  the audit, the stuck finder and the picture guard, each
//                                                             set against its last run: an alarms report of only what's
//                                                             new (studio/alarms/); the first night takes the baseline
//   npx electron tools/studio/runner.cjs closeup nightquill head [state] [face] [zoom]   a close-up picture (studio/closeups/)
//   npx electron tools/studio/runner.cjs lineup chanterelle,nightquill,alder 1   side by side on one floor line (studio/lineups/)
//   npx electron tools/studio/runner.cjs bosspics alder [refs]  the Boss check's pictures (tools/studio/bosscheck.mjs)
//   npx electron tools/studio/runner.cjs faces | values nightquill; cost a,b,c   faces sheet, values picture, ms a frame
//   npx electron tools/studio/runner.cjs storyboard hollow6 hollow_alder   a cutscene as a comic strip
//   npx electron tools/studio/runner.cjs oldnew alder [commit] [part]   as it was at a commit beside now
//   npx electron tools/studio/runner.cjs styles chanterelle [EYE]   every style of a boss's switch on one face (--zoom 10 for a small head)
//   npx electron tools/studio/runner.cjs fieldcheck cave        a field map's own self-check on the field stage: every
//                                                             tile at 2x for the look-over, tips, crop, and life on
//                                                             every screen of every floor (studio/<map>/selfcheck/).
//                                                             The whole self-check in one go: tools/studio/mapcheck.mjs
//   npx electron tools/studio/runner.cjs screens [map]         every game window pictured alone over the game's view,
//                                                             on contact sheets of four (studio/screens/)
// Every job also writes a short summary (studio/summaries/latest.txt); every clip gets a frame sheet and phone copy.
// The outbox: --out <folder>, or TENGU_OUT, or the tv folder beside the game, or out/ in the game.
const { app, BrowserWindow } = require('electron');
// (never an error box on the screen, and a stop by itself when its caller has gone: core/quiet.cjs)
require('./core/quiet.cjs')('runner');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '../..');
const args = process.argv.slice(process.argv.findIndex((a) => a.endsWith('runner.cjs')) + 1).filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] ?? '').startsWith('--'));
const flag = (k) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : null;
};
const [job = 'audit', a1, a2, a3] = args;
const OUT = flag('out') ?? process.env.TENGU_OUT ?? (fs.existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const map = job === 'mapshots' || (job === 'screens' && !a1) ? 'sprout' : job === 'audit' || job === 'jitter' || job === 'closeup' || job === 'lineup' || job === 'bosspics' || job === 'oldnew' || job === 'styles' || job === 'faces' || job === 'values' || job === 'cost' || job === 'nightly' || job === 'guard' || job === 'sweep' || ((job === 'stuck' || job === 'sheet') && !/^[a-z0-9_]+$/.test(a1 ?? 'all')) || ((job === 'stuck' || job === 'sheet') && (a1 ?? 'all') === 'all') ? 'hollow4' : job === 'replay' || job === 'fuzz' ? String(a1 ?? '').split('-')[0] || 'hollow4' : a1 ?? 'hollow4';

// Each job, run inside the studio page (window.studio is the studio).
const JOBS = {
  audit: `(async () => { const S = window.studio; const A = S.plugins.find((p) => p.id === 'audit'); return await A.auditAll(S, { pixels: ${JSON.stringify(a1 === 'pixels')} }); })()`,
  check: `(async () => { const S = window.studio; const C = S.plugins.find((p) => p.id === 'check'); await C.run(S); await C.report(S); const r = C.result; const byCheck = {}; for (const f of r.findings) { const b = (byCheck[f.check] ??= { bad: 0, warn: 0 }); if (f.sev === 'bad' || f.sev === 'warn') b[f.sev]++; else if (typeof f.value === 'number') b.value = Math.round(f.value * 1000) / 1000; } return { map: S.map.id, score: r.score, grade: r.grade, byCheck, list: r.findings.filter((f) => f.sev !== 'info').map((f) => ({ check: f.check, name: f.name, sev: f.sev, msg: f.msg })), findings: r.findings.filter((f) => f.sev !== 'info').map((f) => f.sev + ': ' + f.msg) }; })()`,
  picture: `(async () => { const S = window.studio; const C = S.plugins.find((p) => p.id === 'capture'); await C.whole(S); return { map: S.map.id, saved: true }; })()`,
  // fieldcheck <map>: the field stage's own checks in one go (tools/field-stage.html window.fieldCheck)
  fieldcheck: `window.fieldCheck({ life: ${JSON.stringify(a2 !== 'nolife')} })`,
  // screens [map]: every game window pictured alone, and on contact sheets (the Screens tool's shots)
  screens: `(async () => { const S = window.studio; const P = S.plugins.find((p) => p.id === 'screens'); return await P.shots(S); })()`,
  scene: `(async () => {
    const S = window.studio;
    const { playScene } = await import('/src/world/story.js');
    const { recordCanvas } = await import('/tools/studio/core/mp4.js');
    const id = ${JSON.stringify(a2 ?? '')};
    playScene(S.game.world, id);
    if (!S.game.world.scene) return { error: 'no scene called ' + id };
    S.recording = true;
    S.mode = 'play';
    S.game.cam.ready = false;
    const blob = await recordCanvas(S.canvas, Math.round(${Number(a3) || 30} * 60), () => { if (S.game.world.scene) { S.game.step(1 / 60, { play: true }); S.t += 1 / 60; } S.render(); });
    S.recording = false;
    S.mode = 'edit';
    const name = 'studio/' + S.map.id + '/scene-' + id + '.mp4';
    await S.api.out(name, blob);
    return { scene: id, saved: name, over: !S.game.world.scene };
  })()`,
  jitter: `(async () => {
    const S = window.studio;
    S.recording = true;
    S.openPanel('anim');
    const A = S.plugins.find((p) => p.id === 'anim');
    A.pick(S, ${JSON.stringify(a1 ?? 'nightquill')});
    const out = {};
    for (const st of ['idle', 'walk', 'attack']) {
      A.state = st; A.mode = 'live'; A.playing = true; A.jit.clear();
      for (let i = 0; i < ${Number(a2) || 4} * 60; i++) { A.advance(1 / 60); S.render(); }
      out[st] = [...A.jit.entries()].map(([n, q]) => [n, Math.round(q.worst * 10) / 10]).sort((p, q) => q[1] - p[1]).slice(0, 5);
    }
    S.recording = false;
    return { rig: A.mobId, worst: out, marked: Object.values(out).flat().filter(([, w]) => w > 6).map(([n, w]) => n + ' ' + w + '°') };
  })()`,
  replay: `(async () => {
    const S = window.studio;
    const P = S.plugins.find((p) => p.id === 'playtests');
    const file = ${JSON.stringify(a1 ?? '')};
    const result = await P.check(S, file);
    const film = ${JSON.stringify(a2 === 'film')} ? await P.film(S, file) : null;
    return { file, ...result, film };
  })()`,
  dungeon: `(async () => {
    const S = window.studio;
    const { pilotInput } = await import('/tools/studio/core/pilot.js');
    const { DUNGEONS } = await import('/src/data/dungeons.js');
    const { recordCanvas } = await import('/tools/studio/core/mp4.js');
    const d = DUNGEONS[${JSON.stringify(a1 ?? 'hollow')}];
    if (!d) return { error: 'no dungeon called ' + ${JSON.stringify(a1 ?? '')} };
    S.game.reseed();
    S.goTo(d.rooms[0], { keepView: true });
    const w = S.game.world;
    w.god = true;
    S.recording = true;
    S.mode = 'play';
    S.game.cam.ready = false;
    const rooms = [];
    let room = w.map.id;
    let since = 0;
    const limit = 60 * 60 * 12;
    let f = 0;
    const one = () => {
      S.game.step(1 / 60, { play: true, input: pilotInput(w) });
      S.t += 1 / 60;
      since += 1 / 60;
      f++;
      if (w.map.id !== room) {
        rooms.push({ room, secs: Math.round(since) });
        room = w.map.id;
        since = 0;
      }
    };
    const over = () => !w.dungeon || f > limit || (w.dungeon.done ?? false);
    let film = null;
    if (${JSON.stringify(a2 === 'film')}) {
      const blob = await recordCanvas(S.canvas, 60 * 60 * 3, () => { for (let k = 0; k < 4 && !over(); k++) one(); S.render(); }, {});
      film = 'studio/dungeons/' + ${JSON.stringify(a1 ?? 'hollow')} + '-run.mp4';
      await S.api.out(film, blob);
    } else while (!over()) one();
    rooms.push({ room, secs: Math.round(since), last: true });
    S.recording = false;
    S.mode = 'edit';
    return { dungeon: ${JSON.stringify(a1 ?? 'hollow')}, minutes: Math.round(f / 60 / 6) / 10, rooms, finished: !w.dungeon || Boolean(w.dungeon.done), film };
  })()`,
  stuck: `(async () => {
    const S = window.studio;
    const P = S.plugins.find((p) => p.id === 'stuck');
    const which = ${JSON.stringify(a1 ?? 'all')};
    const o = { runs: ${Number(a2) || 40}, secs: ${Number(a3) || 40} };
    const r = await P.runAll(S, which === 'all' ? o : { ...o, ids: [which] });
    return { maps: r.maps, minutes: r.minutes, skipped: r.skipped, found: r.reports.filter((x) => r.found.includes(x.map)).map((x) => ({ map: x.map, stuck: x.stuck?.length ?? 0, held: x.held?.length ?? 0, falls: x.falls?.length ?? 0, never: x.never?.length ?? 0, extra: x.extra?.length ?? 0, error: x.error })) };
  })()`,
  sheet: `(async () => {
    const S = window.studio;
    const C = S.plugins.find((p) => p.id === 'capture');
    const which = ${JSON.stringify(a1 ?? 'all')};
    const times = ${JSON.stringify(a2 ? String(a2).split(',') : ['dawn', 'day', 'dusk', 'night'])};
    return await C.contactSheet(S, { which: /^[a-z0-9_]+$/.test(which) && which !== 'all' ? 'dungeon' : which, times });
  })()`,
  flow: `(async () => {
    const S = window.studio;
    const { hunt, flowSuggest } = await import('/tools/studio/core/hunt.js');
    S.recording = true;
    const now = await hunt(S.game, S.map.id, { secs: 300, seed: 1 });
    const res = await flowSuggest(S.game, S.map.id, { tries: ${Number(a2) || 8}, secs: 150 });
    S.recording = false;
    return { map: S.map.id, now, base: res.base, better: res.tried.filter((t) => t.gain > 4).map((t) => t.say + ': ' + t.perMin + ' a minute (+' + t.gain + '%)') };
  })()`,
  fightfilm: `(async () => {
    const S = window.studio;
    const { filmFight } = await import('/tools/studio/core/fightsim.js');
    const res = await filmFight(S, S.map.id, { gapK: ${Number(a2) || 1}, durK: ${Number(a3) || 1}, seed: 1, speed: 3 });
    return res;
  })()`,
  mapshots: `(async () => {
    const S = window.studio;
    const { drawArt } = await import('/tools/studio/core/checks.js');
    const { MAPS } = await import('/src/data/maps.js');
    const { DUNGEONS } = await import('/src/data/dungeons.js');
    try { await document.fonts.ready; } catch {}
    const gates = new Set(Object.values(DUNGEONS).map((d) => d.gate));
    const ids = Object.keys(MAPS).filter((id) => !MAPS[id].dungeon && !MAPS[id].set && !gates.has(id) && !id.startsWith('zz'));
    const k = ${Number(a1) || 0.5};
    S.recording = true;
    const done = [];
    const failed = [];
    for (const id of ids) {
      const why = S.game.goTo(id, { plain: true });
      if (why || S.game.world.map.id !== id) {
        failed.push(id + ': ' + (why ?? 'did not open'));
        continue;
      }
      S.game.setClock(12.5, null);
      S.game.reseed(1);
      const art = drawArt(S.game.world.map, 10, { light: true });
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.ceil(art.width * k));
      c.height = Math.max(1, Math.ceil(art.height * k));
      c.getContext('2d').drawImage(art, 0, 0, c.width, c.height);
      art.width = art.height = 0;
      const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
      await S.api.out('studio/maps/' + id + '.png', blob);
      done.push(id);
      await new Promise((r) => setTimeout(r, 30));
    }
    S.recording = false;
    return { saved: done.length, failed, folder: 'studio/maps' };
  })()`,
  sweep: `(async () => {
    const S = window.studio;
    const W = await import('/tools/studio/core/sweep.js');
    const ids = ${JSON.stringify(a1 && a1 !== 'all' ? String(a1).split(',') : null)};
    const r = await W.sweepAll(S, ids ?? W.sweepMaps(), { draws: ${Number(a2) || 6} });
    return { report: 'studio/sweep/' + r.file, slowest: r.rows.filter((x) => !x.skipped).slice(0, 8).map((x) => x.name + ': ' + x.worst + ' ms (middle ' + x.middle + ', ' + x.slow + ' slow)'), skipped: r.rows.filter((x) => x.skipped).map((x) => x.map + ': ' + x.skipped) };
  })()`,
  guard: `(async () => {
    const S = window.studio;
    const C = S.plugins.find((p) => p.id === 'compare');
    if (${JSON.stringify(a1 === 'baseline')}) {
      await C.guardBase(S);
      return { baseline: true };
    }
    await C.guardCheck(S);
    const G = C.guard;
    return { changed: G.changed.map((c) => c.map + ' ' + c.share + '%'), same: G.same, missing: G.missing.length, since: G.since ? { appeared: G.since.appeared.length, gone: G.since.gone.length } : null };
  })()`,
  nightly: `(async () => {
    const S = window.studio;
    const A = S.plugins.find((p) => p.id === 'audit');
    const P = S.plugins.find((p) => p.id === 'stuck');
    const C = S.plugins.find((p) => p.id === 'compare');
    const R = await import('/tools/studio/core/regress.js');
    const { MAPS } = await import('/src/data/maps.js');
    const audit = await A.auditAll(S, { pixels: false });
    const stuck = await P.runAll(S, { runs: ${Number(a1) || 24}, secs: ${Number(a2) || 40} });
    await C.guardCheck(S);
    // (maps with no baseline yet get one tonight: the guard fills itself in)
    let first = false;
    let filled = 0;
    if (C.guard && C.guard.missing.length) {
      first = !C.guard.changed.length && !C.guard.same;
      filled = C.guard.missing.length;
      await C.guardBase(S, C.guard.missing);
    }
    const names = Object.fromEntries(Object.entries(MAPS).map(([id, m]) => [id, m.name ?? id]));
    const text = R.alarmsText([['The whole-game audit', audit.since ?? { appeared: [], gone: [] }, audit.since?.file], ['The stuck finder', stuck.since ?? { appeared: [], gone: [] }, stuck.since?.file], ['The picture guard', first ? null : (C.guard?.since ?? { appeared: (C.guard?.changed ?? []).map((c) => ({ map: c.map, what: 'its picture changed (' + c.share + '% of it)' })), gone: [] }), C.guard?.since?.file]], names) + (filled ? String.fromCharCode(10) + '(The picture guard took a baseline tonight for ' + filled + ' map' + (filled === 1 ? '' : 's') + ' it had none for, to compare with from tomorrow.)' + String.fromCharCode(10) : '');
    const name = 'studio/alarms/alarms-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.md';
    await S.api.out(name, new Blob([text], { type: 'text/markdown' }));
    return { alarms: name, newSince: { audit: audit.since?.appeared.length ?? null, stuck: stuck.since?.appeared.length ?? null, pictures: first ? 'baseline taken' : C.guard?.since?.appeared.length ?? null }, baselined: filled };
  })()`,
  fuzz: `(async () => {
    const S = window.studio;
    const P = S.plugins.find((p) => p.id === 'playtests');
    return await P.fuzz(S, ${JSON.stringify(a1 ?? '')}, { n: ${Number(a2) || 12} });
  })()`,
  // closeup <monster> [part] [state] [face] [zoom]: a close-up picture (part: whole, head, hand, tail... any part
  // name or a bit of one; state: idle, walk, attack, hit, beaten, gloat; face: calm, angry, hurt, happy...)
  closeup: `(async () => {
    const S = window.studio;
    const A = S.plugins.find((p) => p.id === 'anim');
    const id = ${JSON.stringify(a1 ?? 'nightquill')};
    const part = ${JSON.stringify(a2 ?? 'whole')};
    const state = ${JSON.stringify(a3 ?? 'idle')};
    const face = ${JSON.stringify(args[4] && args[4] !== '-' ? args[4] : null)};
    const zoom = ${Number(args[5]) || 4};
    const r = await A.closeup(id, { part, state, face, zoom });
    if (r.error) return r;
    const name = 'studio/closeups/' + [id, part, state, face].filter(Boolean).join('-') + '.png';
    await S.api.out(name, r.blob);
    return { saved: name, size: r.w + "x" + r.h, matched: r.matched, parts: r.partNames };
  })()`,
  // lineup <id,id,...> [zoom]: monsters side by side on one floor line, labelled (studio/lineups/)
  lineup: `(async () => {
    const S = window.studio;
    const A = S.plugins.find((p) => p.id === 'anim');
    const ids = ${JSON.stringify(String(a1 ?? 'chanterelle,nightquill,alder,marigold').split(','))};
    const zoom = ${Number(a2) || 1};
    const r = await A.lineup(ids, { zoom });
    if (r.error) return r;
    const name = 'studio/lineups/' + ids.join('-') + '-x' + zoom + '.png';
    await S.api.out(name, r.blob);
    return { saved: name, size: r.w + 'x' + r.h, shown: r.names, missing: r.missing };
  })()`,
  // bosspics <boss> [ref,ref,...]: the Boss check's pictures (tools/studio/bosscheck.mjs): the boss beside the approved
  // ones at the game's size and at 3x, her head and her hands close (studio/bosscheck/)
  bosspics: `(async () => {
    const S = window.studio;
    const A = S.plugins.find((p) => p.id === 'anim');
    const id = ${JSON.stringify(a1 ?? 'nightquill')};
    const refs = ${JSON.stringify(String(a2 ?? 'chanterelle,nightquill,marigold').split(','))}.filter((r) => r !== id);
    const saved = [];
    for (const zoom of [1, 3]) {
      const r = await A.lineup([id, ...refs], { zoom });
      if (r.error) return r;
      const name = 'studio/bosscheck/' + id + '-lineup-x' + zoom + '.png';
      await S.api.out(name, r.blob);
      saved.push(name);
    }
    const parts = {};
    for (const part of ['head', 'hand']) {
      const r = await A.closeup(id, { part, zoom: 5 });
      if (r.error) continue;
      const name = 'studio/bosscheck/' + id + '-' + part + '.png';
      await S.api.out(name, r.blob);
      saved.push(name);
      parts[part] = r.matched.length ? r.matched.join(' ') : 'no part called ' + part + ' (whole figure instead)';
    }
    const fs = await A.faceSheet(id, { zoom: 3 });
    if (!fs.error) {
      await S.api.out('studio/bosscheck/' + id + '-faces.png', fs.blob);
      saved.push('studio/bosscheck/' + id + '-faces.png');
    }
    const v = await A.values(id);
    if (!v.error) {
      await S.api.out('studio/bosscheck/' + id + '-values.png', v.blob);
      saved.push('studio/bosscheck/' + id + '-values.png');
    }
    const cost = A.cost([id, ...refs]);
    return { saved, parts, values: v.error ? null : { groups: v.groups, gap: v.gap, note: v.note }, cost };
  })()`,
  // storyboard <map> <scene>: a cutscene as a comic strip: a picture at every spoken line, title card and cut-in,
  // with its words under it (studio/storyboards/<scene>.png). Lines are moved on by themselves (no key presses).
  storyboard: `(async () => {
    const S = window.studio;
    const { playScene } = await import('/src/world/story.js');
    const { SCENES } = await import('/src/data/story.js');
    const id = ${JSON.stringify(a2 ?? '')};
    const steps = SCENES[id];
    if (!steps) return { error: 'no scene called ' + id };
    const w = S.game.world;
    playScene(w, id);
    if (!w.scene) return { error: 'the scene would not start here (is it this map\\'s?)' };
    S.recording = true;
    S.mode = 'play';
    S.game.cam.ready = false;
    const shots = [];
    const W = 400;
    const H = Math.round(W * S.canvas.height / S.canvas.width);
    let since = 0;
    let lastI = -1;
    for (let f = 0; f < 60 * 240 && w.scene && shots.length < 36; f++) {
      S.game.step(1 / 60, { play: true });
      S.t += 1 / 60;
      if (!w.scene) break;
      const i = w.scene.i;
      if (i !== lastI) { lastI = i; since = 0; }
      since += 1 / 60;
      const st = steps[i] ?? {};
      const shown = st.text != null || st.title || st.cutin;
      const wait = st.text != null ? 1.1 : Math.min(1.2, (st.dur ?? 1.6) * 0.6);
      if (shown && since >= wait && !st._shot) {
        S.render();
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        c.getContext('2d').drawImage(S.canvas, 0, 0, W, H);
        const who = st.who === null ? '(narration)' : st.who ?? (st.title ? 'title card' : 'cut-in');
        const words = st.text ?? (typeof st.title === 'string' ? st.title : typeof st.cutin === 'string' ? st.cutin : JSON.stringify(st.title ?? st.cutin));
        shots.push({ c, cap: who + ': ' + words, step: i });
        st._shot = true;
        if (st.text != null) { w.scene.i += 1; w.scene.t = 0; if (w.scene.i >= steps.length) w.scene = null; }
      }
    }
    for (const st of steps) delete st._shot;
    S.recording = false;
    S.mode = 'edit';
    if (!shots.length) return { error: 'no lines or cards were reached' };
    const cols = 3;
    const capH = 54;
    const rows = Math.ceil(shots.length / cols);
    const out = document.createElement('canvas');
    out.width = cols * (W + 8) + 8;
    out.height = rows * (H + capH + 8) + 8;
    const o = out.getContext('2d');
    o.fillStyle = '#1e1628';
    o.fillRect(0, 0, out.width, out.height);
    o.font = '600 12px Nunito, sans-serif';
    shots.forEach((s, k) => {
      const x = 8 + (k % cols) * (W + 8);
      const y = 8 + Math.floor(k / cols) * (H + capH + 8);
      o.drawImage(s.c, x, y);
      o.fillStyle = '#ffe9c8';
      // (the words wrapped to three lines under the picture)
      const words = (k + 1) + '. ' + s.cap;
      let line = '';
      let ly = y + H + 15;
      let n = 0;
      for (const word of words.split(' ')) {
        if (o.measureText(line + word).width > W - 4 && line) { o.fillText(line, x + 2, ly); ly += 14; line = ''; if (++n >= 2) break; }
        line += word + ' ';
      }
      if (n < 3) o.fillText(line.length > 80 ? line.slice(0, 78) + '…' : line, x + 2, ly);
    });
    const blob = await new Promise((r) => out.toBlob(r, 'image/png'));
    const name = 'studio/storyboards/' + id + '.png';
    await S.api.out(name, blob);
    return { saved: name, panels: shots.length, of: steps.length + ' steps', finished: !w.scene };
  })()`,
  // oldnew <monster> [ref] [part]: the monster at a commit (the last one by default) beside it now (studio/oldnew/)
  oldnew: `(async () => {
    const S = window.studio;
    const A = S.plugins.find((p) => p.id === 'anim');
    const id = ${JSON.stringify(a1 ?? 'nightquill')};
    const ref = ${JSON.stringify(a2 ?? 'HEAD')};
    const r = await A.oldNew(id, { ref, part: ${JSON.stringify(a3 ?? 'whole')} });
    if (r.error) return r;
    const name = 'studio/oldnew/' + id + '-' + ref.replace(/[^\\w-]/g, '_') + (${JSON.stringify(a3 ?? '')} ? '-' + ${JSON.stringify(a3 ?? '')} : '') + '.png';
    await S.api.out(name, r.blob);
    return { saved: name, changed: r.changed == null ? 'n/a' : r.changed + '% of its pixels', before: r.before, now: r.now };
  })()`,
  // styles <boss> [switch] [part]: every style of a switch the boss offers (hair, eyes...) on the same face, side by
  // side, the one in the game marked (studio/styles/)
  styles: `(async () => {
    const S = window.studio;
    const A = S.plugins.find((p) => p.id === 'anim');
    const id = ${JSON.stringify(a1 ?? 'chanterelle')};
    const r = await A.styleSheet(id, { sw: ${JSON.stringify(a2 ?? null)}, part: ${JSON.stringify(a3 ?? 'head')}, zoom: ${Number(flag('zoom')) || 4} });
    if (r.error) return r;
    const name = 'studio/styles/' + id + '-' + r.used.toLowerCase() + '.png';
    await S.api.out(name, r.blob);
    return { saved: name, switch: r.used, styles: r.styles.join(' '), inGame: r.chosen, otherSwitches: r.switches.filter((s) => s !== r.used).join(' ') || 'none' };
  })()`,
  // faces <monster> [zoom]: every face it has, head close, in one labelled sheet (studio/faces/)
  faces: `(async () => {
    const S = window.studio;
    const A = S.plugins.find((p) => p.id === 'anim');
    const id = ${JSON.stringify(a1 ?? 'nightquill')};
    const r = await A.faceSheet(id, { zoom: ${Number(a2) || 4} });
    if (r.error) return r;
    const name = 'studio/faces/' + id + '-faces.png';
    await S.api.out(name, r.blob);
    return { saved: name, size: r.w + 'x' + r.h, faces: r.faces.join(' ') };
  })()`,
  // values <monster> [zoom]: colour, grey and solid shape side by side, and its three value groups (studio/values/)
  values: `(async () => {
    const S = window.studio;
    const A = S.plugins.find((p) => p.id === 'anim');
    const id = ${JSON.stringify(a1 ?? 'nightquill')};
    const r = await A.values(id, { zoom: ${Number(a2) || 3} });
    if (r.error) return r;
    const name = 'studio/values/' + id + '-values.png';
    await S.api.out(name, r.blob);
    return { saved: name, groups: r.groups.map((g) => g.lightness + ' (' + g.share + '%)').join(', '), gap: r.gap, note: r.note };
  })()`,
  // cost <id,id,...>: how long each takes to draw a frame at the game's size (ms, middle and worst 5%)
  cost: `(async () => {
    const A = window.studio.plugins.find((p) => p.id === 'anim');
    return { cost: A.cost(${JSON.stringify(String(a1 ?? 'nightquill,chanterelle,marigold,velvet').split(','))}) };
  })()`,
  film: `(async () => { const S = window.studio; const C = S.plugins.find((p) => p.id === 'capture'); C.secs = ${Number(a2) || 4}; S.sim = true; await C.clip(S); S.sim = false; return { map: S.map.id, secs: C.secs, saved: true }; })()`,
};

// The jobs that run on another page than the studio: [its address, how to tell it's ready].
const PAGES = {
  fieldcheck: [`/tools/field-stage.html?map=${encodeURIComponent(map)}`, "document.title === 'ready' && Boolean(window.W && window.W.map && window.fieldCheck)"],
};

// A short plain-text summary of a job's result (at most ~25 lines), so it can be read at a glance instead of a
// whole report: studio/summaries/<job>-<map>-<time>.txt, and the newest always in studio/summaries/latest.txt.
const NL = String.fromCharCode(10);
const clip = (s, n = 160) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const brief = (v) => (v == null ? '-' : typeof v === 'object' ? clip(JSON.stringify(v).replace(/"/g, ''), 150) : String(v));
function summarize(head, result, films) {
  const lines = [head];
  const r = result && typeof result === 'object' ? result : { result };
  for (const [k, v] of Object.entries(r)) {
    if (lines.length > 24) break;
    if (Array.isArray(v)) {
      lines.push(`${k}: ${v.length}${v.length ? '' : ' (none)'}`);
      for (const x of v.slice(0, 8)) lines.push('  - ' + brief(x));
      if (v.length > 8) lines.push(`  (+${v.length - 8} more in the full result)`);
    } else lines.push(`${k}: ${brief(v)}`);
  }
  for (const f of films) if (f) lines.push(`film ready: sheet ${f.sheet ? path.relative(OUT, f.sheet) : 'failed'}, phone ${f.phone ? path.relative(OUT, f.phone) : 'failed'} (${f.secs} s)`);
  return lines.slice(0, 30).join(NL) + NL;
}
function writeSummary(text, name) {
  try {
    const dir = path.join(OUT, 'studio', 'summaries');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
    fs.writeFileSync(path.join(dir, 'latest.txt'), text);
    return path.join('studio', 'summaries', name);
  } catch {
    return null;
  }
}
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

// (the graphics card is used as in the game, so drawing times are honest)
app.whenReady().then(async () => {
  if (!JOBS[job]) {
    console.error(`No job called ${job}: ${Object.keys(JOBS).join(', ')}`);
    app.exit(2);
    return;
  }
  const { createStudioServer } = await import(pathToFileURL(path.join(__dirname, 'server.mjs')).href);
  const server = createStudioServer({ out: OUT });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const win = new BrowserWindow({ show: false, width: 1500, height: 1000, webPreferences: { backgroundThrottling: false } });
  const done = (code) => {
    server.close();
    app.exit(code);
  };
  try {
    const [page, ready] = PAGES[job] ?? [`/tools/studio/?map=${encodeURIComponent(map)}`, 'Boolean(window.studio && window.studio.map)'];
    await win.loadURL(`http://127.0.0.1:${port}${page}`);
    // (until the page is up and has its map)
    for (let i = 0; i < 200; i++) {
      if (await win.webContents.executeJavaScript(ready)) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    // (every font loaded before any job draws: lettering drawn before its font arrives draws in a stand-in)
    await win.webContents.executeJavaScript('Promise.all([...document.fonts].map((f) => f.load().catch(() => null))).then(() => document.fonts.ready).then(() => true)');
    const t0 = Date.now();
    const result = await win.webContents.executeJavaScript(JOBS[job]);
    const seconds = Math.round((Date.now() - t0) / 100) / 10;
    // (every clip saved gets its frame sheet and phone copy before the runner goes)
    const films = await server.settle();
    const summary = writeSummary(summarize(`${job} ${args.slice(1).join(' ') || map}: done in ${seconds} s`, result, films), `${job}-${map}-${stamp()}.txt`);
    // (the whole result as a file too, for scripts: the console can carry the graphics driver's own lines)
    try {
      fs.writeFileSync(path.join(OUT, 'studio', 'summaries', `last-${job}.json`), JSON.stringify({ job, map, seconds, result }, null, 2));
    } catch {
      // (no outbox)
    }
    console.log(JSON.stringify({ job, map, out: OUT, seconds, summary, result }, null, 2));
    done(0);
  } catch (e) {
    writeSummary(`${job} ${args.slice(1).join(' ')}: FAILED: ${e.message}${NL}`, `${job}-${map}-${stamp()}-failed.txt`);
    console.error(`The ${job} job failed: ${e.message}`);
    done(1);
  }
});
