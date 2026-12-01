// Animation: any monster or boss on the shared rig (render/mobs/rig.js, every boss and monster built on it) on a
// stage of its own: its states (idle, walk, an attack, a hit, beaten, gloating, its own named moves), its skeleton
// (every part's joint, picked and turned by hand), every channel of it (the numbers its bones are driven by) held
// to a value with a slider, and moves made of keys (those channels in time, each key eased in, with a face) played
// through the rig's own springs, so a made move keeps its weight and follow-through. Scrubbing is exact (the rig
// is run from the move's start to that frame), onion skins show the keys either side, and a jitter meter watches
// every part while it plays. Saved as data (data/moves/<monster>.js), played in the game by m.dataMove.
//
// Control rigs (docs/rigging.md section 20, 2026-11-30; core/ctrl*.js): the bases (the human-style ones first) are
// posed with an animator's controls drawn over them: IK boxes, FK circles, poles, gears, the root at the feet, the
// body; IK/FK switching with snap, spaces that keep their place, mirror, reset, selection sets, layers. Keys go on
// the controls; a move made so is baked for the game when it's played or saved, so the game shows it exactly.
import { MOBS } from '../../../src/data/mobs.js';
import { MOVES } from '../../../src/data/moves/index.js';
import { ARTS } from '../../../src/render/mobs/index.js';
import { drawMonster } from '../../../src/render/monsters.js';
import { nextFrame } from '../../../src/render/pixel.js';
import { EASES } from '../../../src/render/mobs/rig.js';
import { block } from '../core/jsfile.js';
import { section, slider, toggle, picker, button, buttons, note, facts, text, h } from '../core/ui.js';

const copy = (v) => structuredClone(v);
const STATES = [['idle', 'Idle'], ['walk', 'Walk'], ['attack', 'Attack'], ['hit', 'Hit'], ['beaten', 'Beaten'], ['gloat', 'Gloat']];
const FACES = ['calm', 'angry', 'hurt', 'dead', 'happy', 'smug', 'sad', 'surprised', 'sleepy', 'asleep', 'peek', 'peer'];
import { moveDraft, idleLife, TIMINGS, SPRING_PRESETS } from '../core/movegen.js';
import { SPRING_EDITS } from '../../../src/data/moves/springs/index.js';
import { makeCtrl, rigTypeFor } from '../core/ctrl.js';
import { newCtlMove, keyPose, poseAt, withBake, moveText, isCtlMove, deleteKeyAt, snapT, KEY_STEP, fixSwitches, setCurve, CURVE_EASES } from '../core/ctrlkeys.js';
import { curveEditor } from '../core/ctrlcurves.js';
import { drawTestFace, drawOverMarks } from '../core/facedraw.js';
import { faceAt, EXPRESSIONS, BIG_EXPRESSIONS } from '../../../src/render/rig2/face.js';
import { drawControls, drawFingerBones, drawFaceGuides } from '../core/ctrldraw.js';
import { lit } from '../core/jsfile.js';

const STEP = 1 / 60;
const hooks = () => (globalThis.__tenguRig ??= new WeakMap());
const rigged = (def) => Boolean(def && ARTS[def.art]?.rig);
const scratch = (() => {
  try {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    return c.getContext('2d');
  } catch {
    return null;
  }
})();

// A monster on the stage: the same state any monster has in the world.
function freshMob(def, uid = 0) {
  return { def, x: 0, y: 0, hp: def.hp, dir: 1, heading: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid, aggroUntil: 0, attackAt: -99, gloatAt: -99, windup: 0, odo: 0 };
}
// A part's place and turn from the channels S, worked out the way the rig does (without its soft layers): for
// finding which channels drive a part.
function placeOf(spec, S, a, name, memo = {}) {
  if (memo[name]) return memo[name];
  const p = spec.byName?.[name];
  if (!p) return [1, 0, 0, 1, 0, 0];
  const base = p.parent ? placeOf(spec, S, a, p.parent, memo) : [1, 0, 0, 1, 0, 0];
  let x = 0;
  let y = 0;
  let r = 0;
  try {
    [x, y] = p.at ? p.at(S, a) : [0, 0];
    r = p.rot ? p.rot(S, a) : 0;
  } catch {
    // (a part that needs more of the rig than a probe gives)
  }
  const c = Math.cos(r);
  const s = Math.sin(r);
  const [A, B, C, D, E, F] = base;
  return (memo[name] = [A * c + C * s, B * c + D * s, -A * s + C * c, -B * s + D * c, A * x + C * y + E, B * x + D * y + F]);
}

export default {
  id: 'anim',
  name: 'Animation',
  icon: '◈',
  group: 'make',
  order: 20,
  hint: 'any rig: states, skeleton, every channel, keyed moves through its own springs, onion skins, jitter',
  init(S) {
    this.mobId = S.store.get('anim:mob', 'nightquill');
    this.state = 'idle';
    this.playing = true;
    this.speed = 1;
    this.t = 0;
    this.pins = new Map(); // channel -> goal held
    this.chans = {}; // the channels as last drawn
    this.joints = []; // [{ name, parent, x, y, ang }] in the stage's units
    this.part = null; // a picked part
    this.drivers = []; // the channels that turn it: [{ ch, k }] (radians a unit)
    this.move = null; // the move being made: { name, len, loop, keys }
    this.moveName = null;
    this.key = null;
    this.cursor = 0; // the move's time looked at
    this.mode = 'live'; // live (its states) | move (the move playing) | still (the move at the cursor, exact)
    this.onion = S.store.get('anim:onion', true);
    this.trails = S.store.get('anim:trails', false);
    this.skeleton = S.store.get('anim:skel', true);
    this.jit = new Map();
    this.dirty = false;
    // (the control rig: the bases come in once their module has loaded; see pick)
    this.ctrl = null;
    this.ctrlOn = S.store.get('anim:ctrlOn', true);
    this.hoverCtl = null;
    this.stage = {
      owner: this,
      zoomMax: 16,
      draw: (S2, ctx) => this.drawStage(S2, ctx),
      bounds: () => {
        const d = this.defOf(this.mobId);
        const w = Math.max(60, (d?.w ?? 60) * 1.6);
        const hh = Math.max(80, (d?.h ?? 80) * 1.5);
        return { x: -w / 2 - 20, y: -hh, w: w + 40, h: hh + 40 };
      },
    };
    window.addEventListener('beforeunload', (e) => {
      if (this.dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  },
  onOpen(S) {
    this.view0 = { ...S.view };
    S.stage = this.stage;
    // (the bases, loaded the first time the tool opens: then a base picked before is picked again)
    if (!this.bases && !this.basesLoading) {
      this.basesLoading = import('../../../src/render/mobs/blankrigs.js')
        .then((mod) => {
          this.bases = mod;
          if (S.open === 'anim') {
            if (this.isBase() && !this.ctrl) {
              this.pick(S, this.mobId);
              S.fit();
            }
            S.refreshPanel();
          }
        })
        .catch((e) => S.log(`The bases didn't load: ${e.message}`, 'err'));
    }
    this.pick(S, this.mobId);
    S.fit();
    this.loop(S);
  },
  onClose(S) {
    if (S.stage === this.stage) S.stage = null;
    this.running = false;
    if (this.view0) Object.assign(S.view, this.view0);
    S.keepInside();
    S.emit('view');
    S.redraw();
  },
  // The stage runs on its own clock while it's open.
  loop(S) {
    if (this.running) return;
    this.running = true;
    let last = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (this.playing && this.mode !== 'still' && S.mode === 'edit' && !S.recording) {
        this.advance(dt * this.speed);
        S.redraw();
      } else if (this.posing() && S.mode === 'edit' && !S.recording) {
        // (posing: the clock runs on, so loose parts (a tail, round ears) swing and settle as the body is moved)
        this.t += dt;
        S.redraw();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },
  // ---------- the monster ----------
  pick(S, id) {
    const def = this.defOf(id);
    if (this.isBase(id) && !this.bases) {
      // (the bases' module is still loading: picked as soon as it's in)
      this.mobId = id;
      return;
    }
    if (!rigged(def)) return S.log(`${def?.name ?? id} isn't on the shared rig.`, 'warn');
    this.mobId = id;
    S.store.set('anim:mob', id);
    this.m = freshMob(def);
    this.hook(this.m);
    this.pins.clear();
    this.part = null;
    this.drivers = [];
    this.jit.clear();
    this.t = 0;
    this.moveName = Object.keys(MOVES[id] ?? {})[0] ?? null;
    this.move = this.moveName ? copy(MOVES[id][this.moveName]) : null;
    this.key = null;
    this.mode = 'live';
    this.dirty = false;
    this.cursor = 0;
    // (a base with a control rig of its type: posed with its controls)
    const art = ARTS[def.art];
    const type = art?.r2 && art.rig?.spec ? rigTypeFor(art.r2) : null;
    this.ctrl = type ? makeCtrl(type, { info: art.r2, spec: art.rig.spec }) : null;
    if (this.ctrl) {
      this.ctrl.layers = { ...this.ctrl.layers, ...S.store.get('anim:ctrlLayers', {}) };
      this.ctrl.sets = { ...this.ctrl.sets, ...S.store.get(`anim:ctrlSets:${type.id}`, {}) };
      if (this.ctrlOn) this.mode = 'still';
      if (this.ctrlMove()) this.ctrl.setValues(poseAt(this.ctrl, this.move, 0, this.ctrl.values));
    }
    S.history.clear();
  },
  // ---------- the control rig (docs/rigging.md section 20; core/ctrl*.js) ----------
  isBase(id = this.mobId) {
    return String(id ?? '').startsWith('blank_');
  },
  // a monster's def, or a base's (its art put where the game's drawing finds it)
  defOf(id) {
    if (!this.isBase(id)) return MOBS[id];
    const d = this.bases?.BLANK_DEFS?.[String(id).slice(6)];
    if (d) ARTS[d.art] ??= this.bases.BLANK_ARTS[d.art];
    return d ?? null;
  },
  ctrlMove() {
    return isCtlMove(this.move) ? this.move : null;
  },
  // posing with the controls (not playing the move back)
  posing() {
    return Boolean(this.ctrl && this.ctrlOn && this.mode === 'still');
  },
  setCtrlOn(S, on) {
    this.ctrlOn = on;
    S.store.set('anim:ctrlOn', on);
    this.mode = on ? 'still' : 'live';
    this.playing = !on;
    if (this.m) this.m.r2ctrl = false;
    S.refreshPanel();
    S.redraw();
  },
  // the key on the cursor's frame, if there is one (edits go into it as they're made)
  keyAtCursor() {
    const mv = this.ctrlMove();
    if (!mv) return null;
    const t = snapT(this.cursor);
    return mv.ctl.find((k) => Math.abs(k.t - t) < 1e-6) ?? null;
  },
  // an edit of the controls: undoable, and keyed into the key on the cursor's frame if there is one
  ctrlEdit(S, label, fn, { merge, v0 = null } = {}) {
    const C = this.ctrl;
    if (!C) return;
    const before = v0 ?? C.snapshot();
    const mv0 = this.move ? copy(this.move) : null;
    fn?.(C);
    const changed = C.defs.map((d) => d.id).filter((id) => JSON.stringify(before[id]) !== JSON.stringify(C.values[id]));
    if (!changed.length) return;
    const mv = this.ctrlMove();
    if (mv && this.keyAtCursor()) {
      keyPose(C, mv, this.cursor, C.values, changed);
      this.dirty = true;
      this.playData = null;
    }
    const after = C.snapshot();
    const mv1 = this.move ? copy(this.move) : null;
    S.history.record({ label, merge, do: () => this.ctrlRestore(S, after, mv1), undo: () => this.ctrlRestore(S, before, mv0) });
    S.redraw();
  },
  ctrlRestore(S, values, mv) {
    this.ctrl.setValues(values);
    if (mv !== undefined) this.move = mv ? copy(mv) : null;
    if (this.key != null && !this.ctrlMove()?.ctl?.[this.key]) this.key = null;
    this.ghostsCtl();
    S.redraw();
    if (S.open === 'anim') S.refreshPanel();
  },
  // Key the picked controls (or every control when none is picked) on the cursor's frame; a base with no move yet
  // gets one (its first key holds every control).
  keyCtrl(S, ids = null) {
    const C = this.ctrl;
    const before = this.move ? copy(this.move) : null;
    if (!this.ctrlMove()) {
      let i = 1;
      while (MOVES[this.mobId]?.[`pose_${i}`]) i++;
      this.move = newCtlMove(C, { len: 1.2 });
      this.moveName = `pose_${i}`;
    }
    const list = ids ?? (C.sel.length ? C.sel : C.defs.map((d) => d.id));
    keyPose(C, this.move, this.cursor, C.values, list);
    this.cursor = snapT(this.cursor);
    this.key = this.move.ctl.findIndex((k) => Math.abs(k.t - this.cursor) < 1e-6);
    this.recordMove(S, `Key ${list.length === C.defs.length ? 'every control' : list.length === 1 ? C.byId[list[0]].name : `${list.length} controls`}`, before);
    this.ghostsCtl();
    S.refreshPanel();
  },
  // the controls at the cursor (the move's curves), and the onion skins of the keys either side
  toCursorCtl() {
    const C = this.ctrl;
    const mv = this.ctrlMove();
    if (!C || !mv) return;
    C.setValues(poseAt(C, mv, this.cursor, C.values));
    this.ghostsCtl();
  },
  ghostsCtl() {
    const C = this.ctrl;
    const mv = this.ctrlMove();
    this.ghostPrev = null;
    this.ghostNext = null;
    if (!C || !mv || !this.onion) return;
    const t = snapT(this.cursor);
    const prev = [...mv.ctl].reverse().find((k) => k.t < t - 1e-6);
    const next = mv.ctl.find((k) => k.t > t + 1e-6);
    const ghost = (k) => {
      if (!k) return null;
      const g = freshMob(this.defOf(this.mobId), 0);
      g.r2ctrl = true;
      g.__ctrlCh = C.sv.solve(poseAt(C, mv, k.t, C.values)).ch;
      this.hook(g);
      g._t = this.t;
      return g;
    };
    this.ghostPrev = ghost(prev);
    this.ghostNext = ghost(next);
  },
  // Play the move as the game will: baked, then played through the rig's own drawing (m.dataMove).
  playCtl(S) {
    const mv = this.ctrlMove();
    if (!mv) return;
    this.playData = withBake(this.ctrl, mv);
    this.mode = 'move';
    this.playing = true;
    this.m.r2ctrl = false;
    this.m.dataMove = null;
    S.refreshPanel();
  },
  // where the rig's own space lies on the stage (from the last drawing): a point there, and back
  toView(p) {
    const A = this.A;
    return A ? [A[0] * p[0] + A[2] * p[1] + A[4], A[1] * p[0] + A[3] * p[1] + A[5]] : p;
  },
  toRig(x, y) {
    const A = this.A;
    if (!A) return [x, y];
    const det = A[0] * A[3] - A[1] * A[2];
    const px = x - A[4];
    const py = y - A[5];
    return [(A[3] * px - A[2] * py) / det, (-A[1] * px + A[0] * py) / det];
  },
  // The editor's own say over a monster's rig: the held channels over its goals, and its parts told back.
  hook(m, { still = null } = {}) {
    hooks().set(m, {
      goals: (g) => {
        if (still || !this.pins.size) return g;
        const out = { ...g };
        for (const [k, v] of this.pins) out[k] = v;
        return out;
      },
      // (the control rig holding it: every channel set to what the controls say, after the springs, the springs told
      // where they are so letting go eases from there; a ghost of a key carries its own channels)
      exact: (Sx, mm, a) => {
        if (mm.r2ctrl !== true) return null;
        const ch = mm.__ctrlCh ?? (this.ctrl && this.ctrlOn ? this.ctrl.channels() : null);
        if (!ch) return null;
        const st = a.mo?.rig;
        if (st) for (const [k, v] of Object.entries(ch)) if (st[k] && typeof st[k] === 'object' && 'v' in st[k] && 'x' in st[k]) Object.assign(st[k], { x: v, v: 0 });
        return ch;
      },
      seen: (info) => {
        if (m !== this.view) return;
        // (a rig drawn in depth tells the control rig where its feet were drawn: core/ctrlmany.js)
        if (this.ctrl?.sv?.see && info.a?.r2feet && this.ctrl.sv.see(info.a.r2feet, info.S)) this.ctrl.touch();
        this.seenBase = info.base;
        this.spec = info.spec;
        this.a = info.a;
        this.chans = { ...info.S };
        const out = [];
        const B = info.base;
        for (const p of info.spec.parts) {
          let M;
          try {
            M = info.matOf(p);
          } catch {
            continue;
          }
          const pt = B.transformPoint({ x: M[4], y: M[5] });
          const ax = B.a * M[0] + B.c * M[1];
          const ay = B.b * M[0] + B.d * M[1];
          out.push({ name: p.name, parent: p.parent ?? null, cx: pt.x, cy: pt.y, ang: Math.atan2(ay, ax), shown: Boolean(p.s) });
        }
        this.seenAt = out;
      },
    });
  },
  // One step of the clock: the state it's acting out (as the old boss-rig page did), the move playing.
  advance(dt) {
    const m = this.m;
    if (!m) return;
    this.t += dt;
    const t = this.t;
    if (this.mode === 'move' && this.move) {
      const len = (this.move.len ?? 1) + (this.move.loop ? 0 : 0.8);
      // (a control move plays its bake: exactly what the game plays)
      const data = this.ctrlMove() ? (this.playData ??= withBake(this.ctrl, this.move)) : this.move;
      m.r2ctrl = false;
      if (!m.dataMove || (!this.move.loop && t - m.dataMove.at > len)) m.dataMove = { name: this.moveName ?? 'new', at: t, data };
      this.cursor = Math.min(this.move.len ?? 1, (t - m.dataMove.at) % (this.move.loop ? this.move.len || 1 : Infinity));
      // (the controls follow the move as it plays)
      if (this.ctrl && this.ctrlMove()) this.ctrl.setValues(poseAt(this.ctrl, this.move, this.cursor, this.ctrl.values));
    } else m.dataMove = null;
    const st = this.state;
    m.hp = st === 'beaten' ? 0 : m.def.hp;
    m.dying = st === 'beaten' ? Math.min(3, (m.dying ?? 0) + dt) : 0;
    m.state = st === 'walk' ? 'walk' : 'idle';
    if (st === 'walk') m.x += (m.def.speed ?? 40) * 0.6 * dt * (m.dir ?? 1);
    if (st === 'attack') {
      const cyc = t % 2.4;
      const wind = m.def.fight?.windup ?? 0.55;
      m.windup = cyc < wind ? wind - cyc : 0;
      if (cyc >= wind && (m._blow ?? -9) < t - 2) {
        m._blow = t;
        m.attackAt = t;
      }
    } else m.windup = 0;
    if (st === 'hit' && (m._hit ?? -9) < t - 1.2) {
      m._hit = t;
      m.flash = 0.15;
    }
    m.flash = Math.max(0, (m.flash ?? 0) - dt);
    if (st === 'gloat' && (m.gloatAt ?? -99) < t - 2.4) m.gloatAt = t;
  },
  // The move at time `at`, exactly as the game would show it: the rig run from the move's start (settled
  // first), a frame at a time, on a monster of its own.
  stillAt(at) {
    const def = this.defOf(this.mobId);
    const m = freshMob(def, 0);
    this.hook(m, { still: true });
    const t0 = 0.6;
    m.dataMove = this.move ? { name: this.moveName ?? 'new', at: t0, data: this.move } : null;
    const g = scratch;
    for (let t = 0; t < t0 + at - 1e-6; t += STEP) {
      if (!g) break;
      nextFrame();
      g.save();
      drawMonster(g, m, 0, 0, t, t);
      g.restore();
    }
    m._t = t0 + at;
    return m;
  },
  // ---------- the stage ----------
  drawStage(S, ctx) {
    const v = S.viewRect();
    const px = ctx.px;
    ctx.fillStyle = '#231a2e';
    ctx.fillRect(v.x, v.y, v.w, v.h);
    const gr = ctx.createLinearGradient(0, v.y, 0, 0);
    gr.addColorStop(0, '#2c2140');
    gr.addColorStop(1, '#3a2c4c');
    ctx.fillStyle = gr;
    ctx.fillRect(v.x, v.y, v.w, -v.y);
    ctx.fillStyle = '#2a2036';
    ctx.fillRect(v.x, 0, v.w, v.y + v.h);
    ctx.strokeStyle = 'rgba(255,217,138,0.35)';
    ctx.lineWidth = 1.5 * px;
    ctx.beginPath();
    ctx.moveTo(v.x, 0);
    ctx.lineTo(v.x + v.w, 0);
    ctx.stroke();
    if (!this.m) return;
    // (the control rig holding the base while posing; the move's bake playing it otherwise)
    this.m.r2ctrl = this.posing();
    if (this.m.r2ctrl) this.m.dataMove = null;
    // the keys either side, faint (onion skins)
    // (each drawn on a sheet of its own, tinted, then laid down faint: blue the key before, pink the key after)
    if (this.onion && this.mode === 'still' && (this.ctrlMove()?.ctl?.length || this.move?.keys?.length)) {
      const sheet = (this.onionSheet ??= document.createElement('canvas'));
      sheet.width = S.W;
      sheet.height = S.H;
      const og = sheet.getContext('2d');
      for (const [g, col] of [[this.ghostPrev, '#8fc8ff'], [this.ghostNext, '#ff9ad5']]) {
        if (!g) continue;
        og.setTransform(1, 0, 0, 1, 0, 0);
        og.clearRect(0, 0, sheet.width, sheet.height);
        og.setTransform(ctx.getTransform());
        nextFrame();
        drawMonster(og, g, 0, 0, g._t, g._t);
        og.setTransform(1, 0, 0, 1, 0, 0);
        og.globalCompositeOperation = 'source-atop';
        og.fillStyle = col;
        og.globalAlpha = 0.65;
        og.fillRect(0, 0, sheet.width, sheet.height);
        og.globalAlpha = 1;
        og.globalCompositeOperation = 'source-over';
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 0.32;
        ctx.drawImage(sheet, 0, 0);
        ctx.restore();
      }
    }
    const still = this.mode === 'still' && this.stillMob && !this.ctrlMove() && !this.posing();
    const m = still ? this.stillMob : this.m;
    this.view = m;
    const t = still ? this.stillMob._t : this.t;
    nextFrame();
    ctx.save();
    drawMonster(ctx, m, m === this.m ? 0 : 0, 0, t, t);
    ctx.restore();
    // where the parts are now, in the stage's units (from the canvas, where the rig told them)
    const k = S.k();
    this.joints = (this.seenAt ?? []).map((j) => ({ ...j, x: v.x + j.cx / k, y: v.y + j.cy / k }));
    // (and the rig's own space on the stage, for the controls: a point there to the stage, the view left out)
    const B = this.seenBase;
    if (B) this.A = [B.a / k, B.b / k, B.c / k, B.d / k, B.e / k + v.x, B.f / k + v.y];
    if (this.playing && this.mode !== 'still') this.watchJitter();
  },
  // The jitter meter: each part's turn, frame to frame; a part whose turning jerks (its second difference) is
  // marked (sprung parts must never jitter: the player's rule).
  watchJitter() {
    for (const j of this.joints) {
      const q = this.jit.get(j.name) ?? { a: [], worst: 0 };
      q.a.push(j.ang);
      if (q.a.length > 3) q.a.shift();
      if (q.a.length === 3) {
        const w = (x) => Math.atan2(Math.sin(x), Math.cos(x));
        const acc = Math.abs(w(q.a[2] - q.a[1]) - w(q.a[1] - q.a[0])) * (180 / Math.PI);
        q.worst = Math.max(acc, q.worst * 0.985);
      }
      this.jit.set(j.name, q);
    }
  },
  overlay(S, g) {
    if (S.open !== 'anim' || S.mode !== 'edit' || !this.m) return;
    const px = g.px;
    const DARK = 'rgba(14,8,22,0.8)';
    // the control rig over the base (posing, or ghosted while the move plays)
    if (this.ctrl && this.ctrlOn && this.A) {
      const A = this.A;
      const map = { at: (p) => this.toView(p), k: Math.hypot(A[0], A[1]), px };
      g.save();
      if (!this.posing()) g.globalAlpha = 0.35;
      drawFaceGuides(g, this.ctrl, map);
      drawFingerBones(g, this.ctrl, map);
      if (this.trails) this.drawTrails(g, map);
      drawControls(g, this.ctrl, map, { sel: this.ctrl.sel, hover: this.hoverCtl });
      g.restore();
      return;
    }
    if (this.skeleton) {
      const by = new Map(this.joints.map((j) => [j.name, j]));
      for (const j of this.joints) {
        const p = j.parent && by.get(j.parent);
        if (!p) continue;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(j.x, j.y);
        g.strokeStyle = DARK;
        g.lineWidth = 3 * px;
        g.stroke();
        g.strokeStyle = 'rgba(184,176,240,0.7)';
        g.lineWidth = 1.2 * px;
        g.stroke();
      }
      for (const j of this.joints) {
        const on = j.name === this.part;
        const hv = j.name === this.hover;
        g.fillStyle = DARK;
        g.beginPath();
        g.arc(j.x, j.y, (on ? 5.5 : 4) * px, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = on ? '#ffd98a' : hv ? '#ffffff' : j.shown ? '#8fc8ff' : '#b8b0f0';
        g.beginPath();
        g.arc(j.x, j.y, (on ? 4 : 2.6) * px, 0, Math.PI * 2);
        g.fill();
      }
      const lab = this.joints.find((j) => j.name === (this.hover ?? this.part));
      if (lab) {
        g.save();
        g.font = `800 ${11 * px}px Nunito, sans-serif`;
        g.lineWidth = 3.5 * px;
        g.strokeStyle = DARK;
        g.strokeText(lab.name, lab.x + 7 * px, lab.y - 6 * px);
        g.fillStyle = '#ffd98a';
        g.fillText(lab.name, lab.x + 7 * px, lab.y - 6 * px);
        g.restore();
      }
    }
  },
  // ---------- the pointer: pick a joint, turn it ----------
  onPointer(S, e) {
    if (S.mode !== 'edit' || !this.m) return false;
    if (this.ctrl && this.ctrlOn) return this.pointerCtl(S, e);
    const near = () => {
      let best = null;
      for (const j of this.joints) {
        const d = Math.hypot(j.x - e.x, j.y - e.y) * S.k();
        if (d < 12 && (!best || d < best.d)) best = { j, d };
      }
      return best?.j ?? null;
    };
    if (e.type === 'move') {
      if (this.drag) {
        const d = this.drag;
        const a = Math.atan2(e.y - d.jy, e.x - d.jx);
        const turn = Math.atan2(Math.sin(a - d.a0), Math.cos(a - d.a0));
        const v = d.v0 + turn / d.k;
        this.setPin(S, d.ch, Math.round(v * 1000) / 1000, true);
        return true;
      }
      const j = this.skeleton ? near() : null;
      if ((j?.name ?? null) !== this.hover) {
        this.hover = j?.name ?? null;
        S.redraw();
      }
      return true;
    }
    if (e.type === 'down' && e.button === 0) {
      const j = this.skeleton ? near() : null;
      this.part = j?.name ?? null;
      this.drivers = j ? this.driversOf(j.name) : [];
      // (dragging a joint turns its part by the channel that turns it most)
      const main = this.drivers[0];
      if (j && main) {
        const kid = this.joints.find((q) => q.parent === j.name) ?? null;
        const tx = kid ? kid.x : j.x + Math.cos(j.ang) * 10;
        const ty = kid ? kid.y : j.y + Math.sin(j.ang) * 10;
        void tx;
        void ty;
        this.drag = { ch: main.ch, k: main.k * (this.m.dir < 0 ? -1 : 1), jx: j.x, jy: j.y, a0: Math.atan2(e.y - j.y, e.x - j.x), v0: this.pins.get(main.ch) ?? this.chans[main.ch] ?? 0 };
      }
      S.refreshPanel();
      S.redraw();
      return true;
    }
    if (e.type === 'up') {
      if (this.drag) S.refreshPanel();
      this.drag = null;
      return true;
    }
    return false;
  },
  // The pointer over the control rig: pick (Shift adds or takes away), drag (a box moves, a circle turns, a picked
  // mover turns by its knob), the one under it named. A click on nothing lets go of the picks.
  pointerCtl(S, e) {
    const C = this.ctrl;
    const p = this.toRig(e.x, e.y);
    const A = this.A;
    const scale = A ? Math.hypot(A[0], A[1]) * S.k() : 1;
    const tol = 7 / scale;
    const knobHit = () => {
      for (const id of C.sel) {
        const kp = C.knobOf(id);
        if (kp && C.visible(id) && Math.hypot(kp[0] - p[0], kp[1] - p[1]) <= tol * 1.2) return id;
      }
      return null;
    };
    if (e.type === 'move') {
      if (this.dragCtl) {
        C.dragMove(this.dragCtl, p);
        S.redraw();
        return true;
      }
      const kn = knobHit();
      const id = kn ? `${kn}:knob` : C.pick(p, tol);
      if (id !== this.hoverCtl) {
        this.hoverCtl = id;
        S.redraw();
      }
      return true;
    }
    if (e.type === 'down' && e.button === 0) {
      if (!this.posing()) this.stopToCursor(S);
      const kn = knobHit();
      const id = kn ?? C.pick(p, tol);
      if (!id) {
        if (!e.shift) C.select([]);
        S.refreshPanel();
        S.redraw();
        return true;
      }
      if (e.shift && !kn) C.toggleSel(id);
      else if (!C.sel.includes(id)) C.select(id);
      this.dragV0 = C.snapshot();
      this.dragCtl = C.sel.includes(id) ? C.dragStart(id, p, { turn: Boolean(kn) }) : null;
      S.refreshPanel();
      S.redraw();
      return true;
    }
    if (e.type === 'up') {
      if (this.dragCtl) {
        const id = this.dragCtl.id;
        this.dragCtl = null;
        this.ctrlEdit(S, `Moved ${C.byId[id].name}`, null, { v0: this.dragV0 });
        S.refreshPanel();
      }
      return true;
    }
    return false;
  },
  // stop the move playing: the controls posed at the cursor, ready to edit
  stopToCursor(S) {
    this.playing = false;
    this.mode = 'still';
    if (this.m) this.m.dataMove = null;
    this.cursor = snapT(this.cursor);
    this.toCursorCtl();
    S.refreshPanel();
    S.redraw();
  },
  // ---------- the control rig's panel ----------
  ctrlSections(S, el) {
    const C = this.ctrl;
    const chip = (label, on, fn, title) => h('span', { class: `chip${on ? ' on' : ''}`, title, onClick: fn }, label);
    el.append(
      section('Control rig', [
        note('Pose the base with its controls: drag a box to move a hand, a foot or the chest (the limb follows), a circle to turn its bone, a sphere or an arrow to swing the elbow or knee; a picked box turns by its knob; gears hold sliders. Shift-click picks more. K keys the picked controls (or all of them) on the cursor’s frame; a key under the cursor takes every change.'),
        toggle('Pose with the controls', () => this.ctrlOn, (v) => this.setCtrlOn(S, v)),
        h('div', { class: 'subhead' }, 'Show'),
        h('div', { class: 'chips' }, C.type.layers.map((l) => chip(l.name, C.layers[l.id], () => {
          C.layers[l.id] = !C.layers[l.id];
          S.store.set('anim:ctrlLayers', C.layers);
          S.refreshPanel();
          S.redraw();
        }))),
        toggle('Each limb’s IK and FK controls together', () => C.both, (v) => ((C.both = v), S.redraw())),
        h('div', { class: 'subhead' }, 'Pick a set (Shift adds)'),
        h('div', { class: 'chips' }, Object.keys(C.sets).map((n) => chip(n, false, (ev) => {
          C.select(C.sets[n].filter((id) => C.byId[id]), ev.shiftKey);
          S.refreshPanel();
          S.redraw();
        }))),
        text('Save the picked as a set', {
          get: () => '',
          set: (v) => {
            const name = String(v ?? '').trim();
            if (!name || !C.sel.length) return;
            C.saveSet(name);
            const mine = S.store.get(`anim:ctrlSets:${C.type.id}`, {});
            mine[name] = [...C.sel];
            S.store.set(`anim:ctrlSets:${C.type.id}`, mine);
            S.refreshPanel();
          },
          placeholder: 'a name, then Enter',
        }),
        h('div', { class: 'subhead' }, 'Mirror and reset'),
        buttons(
          button('Mirror (sides swap)', () => this.ctrlEdit(S, 'Mirrored the pose', (c) => c.mirror('swap'))),
          button('Near → far', () => this.ctrlEdit(S, 'Near side copied onto far', (c) => c.mirror('nearToFar'))),
          button('Far → near', () => this.ctrlEdit(S, 'Far side copied onto near', (c) => c.mirror('farToNear'))),
        ),
        buttons(
          button('Standing', () => this.ctrlEdit(S, 'Reset to standing', (c) => c.reset('rest'))),
          button('T-pose', () => this.ctrlEdit(S, 'Reset to the T-pose', (c) => c.reset('bind'))),
          C.sel.length ? button('Reset the picked', () => this.ctrlEdit(S, 'Reset the picked', (c) => c.reset('rest', [...c.sel]))) : null,
        ),
        buttons(
          button(C.sel.length ? 'Key the picked (K)' : 'Key every control (K)', () => this.keyCtrl(S), { kind: 'main' }),
          C.sel.length ? button('Key every control', () => this.keyCtrl(S, C.defs.map((d) => d.id))) : null,
        ),
      ].filter(Boolean), { id: 'anim-ctrl' }),
    );
    el.append(
      section('Arms and legs: IK / FK', [
        note('Switching snaps first (the other controls of the limb go to where it is now), so nothing pops. Snap alone moves them without switching.'),
        ...C.limbs.map((l) => h('div', { class: 'ctlimb' }, [
          slider(l.name, { min: 0, max: 1, step: 0.01, get: () => C.ikfk(l), set: (v) => this.ctrlEdit(S, `${l.name}: IK/FK`, (c) => c.set(l.switch, { ikfk: v }), { merge: `ikfk:${l.id}` }), fmt: (v) => (v < 0.01 ? 'FK' : v > 0.99 ? 'IK' : `${Math.round(v * 100)}% IK`) }),
          buttons(
            button(C.modeOf(l) === 'ik' ? 'Switch to FK' : 'Switch to IK', () => this.ctrlEdit(S, `${l.name} switched to ${C.modeOf(l) === 'ik' ? 'FK' : 'IK'}`, (c) => c.switchTo(l.id, c.modeOf(l) === 'ik' ? 'fk' : 'ik')), { kind: 'tiny' }),
            button('Snap IK here', () => this.ctrlEdit(S, `${l.name}: IK snapped`, (c) => c.snap(l.id, 'ik')), { kind: 'tiny' }),
            button('Snap FK here', () => this.ctrlEdit(S, `${l.name}: FK snapped`, (c) => c.snap(l.id, 'fk')), { kind: 'tiny' }),
          ),
        ])),
      ], { open: false, id: 'anim-limbs' }),
    );
    el.append(this.faceSection(S));
    if (C.sel.length) el.append(this.pickedSection(S));
  },
  // The face rig (every control of rig2/face.js, held by the 'face' gear): previewed on the test face, an
  // expression's preset at a click, the eyes aimed by dragging on the face; Edit picks the gear (its sliders below).
  faceSection(S) {
    const C = this.ctrl;
    const R = 92;
    const c = h('canvas', { width: R * 4, height: R * 4, class: 'timeline', style: { width: `${R * 2}px`, height: `${R * 2}px`, cursor: 'crosshair' } });
    const g = c.getContext('2d');
    const paint = () => {
      const f = faceAt({ seed: 1, t: this.t ?? 0, mood: 'calm', over: C.values.face ?? {}, alive: false, cartoon: true });
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.fillStyle = '#1c1426';
      g.fillRect(0, 0, R * 2, R * 2);
      g.save();
      g.translate(R, R);
      g.scale(R * 0.78, R * 0.78);
      g.fillStyle = '#e2dcee';
      g.strokeStyle = '#8f84ab';
      g.lineWidth = 0.025;
      g.beginPath();
      g.arc(0, 0, 1, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      drawTestFace(g, f, { headAng: 0 });
      drawOverMarks(g, f);
      g.restore();
    };
    paint();
    // (dragging on the face: where the eyes look)
    let drag = null;
    const gazeAt = (e) => {
      const r = c.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (((e.clientX - r.left) / r.width) * 2 - 1) * 1.4));
      const y = Math.max(-1, Math.min(1, -(((e.clientY - r.top) / r.height) * 2 - 1) * 1.4));
      return { eyeBallX: Math.round(x * 100) / 100, eyeBallY: Math.round(y * 100) / 100 };
    };
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId);
      drag = true;
      this.ctrlEdit(S, 'Face: the eyes aimed', (k) => k.set('face', gazeAt(e)), { merge: 'face-gaze' });
      paint();
    });
    c.addEventListener('pointermove', (e) => {
      if (!drag) return;
      this.ctrlEdit(S, 'Face: the eyes aimed', (k) => k.set('face', gazeAt(e)), { merge: 'face-gaze' });
      paint();
    });
    c.addEventListener('pointerup', () => (drag = null));
    const rest = () => Object.fromEntries((C.byId.face?.attrs ?? []).map(([id, , , , , d]) => [id, d]));
    const preset = (name, ex) => button(name, () => {
      this.ctrlEdit(S, `Face: ${name}`, (k) => k.set('face', { ...rest(), ...ex }));
      paint();
    }, { kind: 'tiny' });
    return section('Face rig', [
      note('Every control of the face rig, keyed like the body’s and baked for a face drawn on a copy (the bases have none of their own): shown here on the test face. Drag on the face to aim the eyes; an expression sets its preset; Edit lists every control as a slider.'),
      c,
      h('div', { class: 'subhead' }, 'Expressions'),
      buttons(...Object.entries(EXPRESSIONS).map(([n, ex]) => preset(n, ex))),
      h('div', { class: 'subhead' }, 'Big cartoon expressions (monsters and bosses)'),
      buttons(...Object.entries(BIG_EXPRESSIONS).map(([n, ex]) => preset(n, ex))),
      buttons(
        button('Edit every control', () => {
          C.layers.faceRig = true;
          C.sel.splice(0, C.sel.length, 'face');
          S.refreshPanel();
          S.redraw();
        }, { kind: 'main' }),
        button('Neutral face', () => {
          this.ctrlEdit(S, 'Face: neutral', (k) => k.set('face', rest()));
          paint();
        }),
      ),
    ], { id: 'anim-face', open: false });
  },
  pickedSection(S) {
    const C = this.ctrl;
    const id = C.sel[0];
    const d = C.byId[id];
    const v = C.values[id];
    const H = C.H;
    const kids = [];
    if (C.sel.length > 1) kids.push(note(`${C.sel.length} picked: ${C.sel.map((x) => C.byId[x]?.name ?? x).join(', ')}. The sliders are the first one’s.`));
    const set = (patch, label, merge) => this.ctrlEdit(S, label, (c) => c.set(id, patch), { merge });
    const r1 = (x) => Math.round(x * 10) / 10;
    if (Number.isFinite(v.x)) {
      kids.push(slider('Across', { min: r1(v.x - H * 0.5), max: r1(v.x + H * 0.5), step: 0.05, get: () => v.x, set: (x) => set({ x }, `${d.name} across`, `x:${id}`), fmt: (x) => x.toFixed(2) }));
      kids.push(slider('Up and down', { min: r1(v.y - H * 0.5), max: r1(v.y + H * 0.5), step: 0.05, get: () => v.y, set: (y) => set({ y }, `${d.name} up / down`, `y:${id}`), fmt: (y) => y.toFixed(2) }));
    }
    if (Number.isFinite(v.r)) {
      const [lo, hi] = d.limits?.r ?? [-180, 180];
      kids.push(slider('Turn', { min: Math.min(lo, Math.floor(v.r)), max: Math.max(hi, Math.ceil(v.r)), step: 0.5, get: () => v.r, set: (r) => set({ r }, `${d.name} turned`, `r:${id}`), fmt: (r) => `${r.toFixed(1)}°` }));
    }
    for (const [aid, name, lo, hi, step] of d.attrs ?? []) {
      if (aid === 'ikfk') continue;
      kids.push(slider(name, { min: lo, max: hi, step, get: () => v[aid] ?? 0, set: (x) => set({ [aid]: x }, `${d.name}: ${name}`, `${aid}:${id}`), fmt: (x) => (step >= 0.5 ? `${x.toFixed(1)}${/roll|heel|ball|toe|bank|Spread|Wisp/i.test(name) && hi > 2 ? '°' : ''}` : x.toFixed(2)) }));
    }
    if ((d.spaces?.length ?? 0) > 1) {
      const NAMES = { chest: 'the chest', body: 'the body (centre of gravity)', root: 'the root', world: 'the world (stays put)', head: 'the head' };
      kids.push(
        picker('Follows', d.spaces.map((s) => ({ value: s, label: NAMES[s] ?? s })), () => v.s ?? d.spaces[0], (s) => this.ctrlEdit(S, `${d.name} follows ${NAMES[s] ?? s}`, (c) => {
          c.setSpace(id, s);
          // (in a move that keys it, the switch is keyed on this frame: before it the old space, after it the new)
          const mv = this.ctrlMove();
          if (mv && mv.ctl.some((k) => k.c[id])) keyPose(c, mv, this.cursor, c.values, [id]);
        }), { search: false }),
        note('Switching keeps it right where it is now; in a move it’s keyed on this frame, so nothing jumps.'),
      );
    }
    const limb = C.limbOf(id);
    if (limb) kids.push(buttons(button(C.modeOf(limb) === 'ik' ? `${limb.name}: switch to FK` : `${limb.name}: switch to IK`, () => this.ctrlEdit(S, `${limb.name} switched`, (c) => c.switchTo(limb.id, c.modeOf(limb) === 'ik' ? 'fk' : 'ik')))));
    if (/^fingers[NF]$/.test(id)) {
      const k = id.slice(-1);
      const rows = [];
      for (const n of ['thumb', 'index', 'middle', 'ring', 'pinky'])
        for (let j = 1; j <= 3; j++) {
          const fid = `f${k}_${n}${j}`;
          rows.push(slider(`${n} ${j}`, { min: -25, max: 115, step: 0.5, get: () => C.values[fid]?.r ?? 0, set: (r) => this.ctrlEdit(S, `${n} ${j}`, (c) => c.set(fid, { r }), { merge: `r:${fid}` }), fmt: (r) => `${r.toFixed(1)}°` }));
        }
      kids.push(h('details', { class: 'sub' }, h('summary', {}, 'Each finger (on top of the master)'), rows));
    }
    kids.push(buttons(button('Reset this', () => this.ctrlEdit(S, `Reset ${d.name}`, (c) => c.reset('rest', [...c.sel]))), button('Key this (K)', () => this.keyCtrl(S, [...C.sel]))));
    return section(`Picked: ${d.name}`, kids, { id: 'anim-picked' });
  },
  // The channels that turn a part, its own first: each channel nudged, how much the part turns, and how many
  // parts it turns in all (a shoulder turns the arm and the hand; the waist turns half of her: the shoulder is
  // the arm's own).
  driversOf(name) {
    if (!this.spec) return [];
    this.spec.byName ??= Object.fromEntries(this.spec.parts.map((p) => [p.name, p]));
    const S0 = { ...this.chans };
    const angles = (Sx) => {
      const memo = {};
      return this.spec.parts.map((p) => {
        const M = placeOf(this.spec, Sx, this.a ?? {}, p.name, memo);
        return Math.atan2(M[1], M[0]);
      });
    };
    const i = this.spec.parts.findIndex((p) => p.name === name);
    if (i < 0) return [];
    const base = angles(S0);
    const out = [];
    for (const ch of Object.keys(S0)) {
      if (ch.startsWith('_') || !Number.isFinite(S0[ch])) continue;
      const step = Math.abs(S0[ch]) > 20 ? 1 : 0.05;
      const now = angles({ ...S0, [ch]: S0[ch] + step });
      const turn = (j) => Math.atan2(Math.sin(now[j] - base[j]), Math.cos(now[j] - base[j]));
      const d = turn(i) / step;
      if (Math.abs(d) <= 1e-4) continue;
      const moved = now.filter((_, j) => Math.abs(turn(j)) > 1e-5).length;
      out.push({ ch, k: d, moved });
    }
    return out.sort((p, q) => p.moved - q.moved || Math.abs(q.k) - Math.abs(p.k)).slice(0, 6);
  },
  // ---------- holding channels, keys ----------
  setPin(S, ch, v, quiet) {
    if (v == null) this.pins.delete(ch);
    else this.pins.set(ch, v);
    // (a key picked: what's held is written into it; a control move's keys are on its controls, never its channels)
    if (this.move && this.key != null && !this.ctrlMove() && this.move.keys?.[this.key]) {
      const before = copy(this.move);
      const k = this.move.keys[this.key];
      k.ch ??= {};
      if (v == null) delete k.ch[ch];
      else k.ch[ch] = v;
      this.recordMove(S, 'Key changed', before, `key:${this.key}:${ch}`);
    }
    if (this.mode === 'still') this.refreshStill();
    S.redraw();
    if (!quiet) S.refreshPanel();
  },
  recordMove(S, label, before, merge) {
    const after = copy(this.move);
    this.playData = null;
    const apply = (state) => {
      this.move = copy(state);
      this.playData = null;
      this.dirty = true;
      const keyList = this.ctrlMove() ? this.move?.ctl : this.move?.keys;
      if (this.key != null && !keyList?.[this.key]) this.key = null;
      if (this.mode === 'still') this.refreshStill();
      S.redraw();
      if (S.open === 'anim') S.refreshPanel();
    };
    S.history.record({ label, merge, do: () => apply(after), undo: () => apply(before) });
    this.dirty = true;
  },
  editMove(S, label, fn) {
    const before = copy(this.move);
    // (the picked key stays picked, wherever its time puts it among the others; a control move's keys are its `ctl`)
    const list = () => (this.ctrlMove() ? this.move.ctl : this.move.keys);
    const sel = this.key != null ? list()[this.key] : null;
    fn(this.move);
    list().sort((p, q) => p.t - q.t);
    if (sel) this.key = list().includes(sel) ? list().indexOf(sel) : null;
    if (this.ctrlMove()) fixSwitches(this.ctrl, this.move);
    this.recordMove(S, label, before);
    if (this.mode === 'still') this.refreshStill();
    S.refreshPanel();
    S.redraw();
  },
  newMove(S, name) {
    name = String(name ?? '').trim().replace(/\s+/g, '_');
    if (!name) return;
    const before = copy(this.move);
    if (this.ctrl) {
      // (a base's move is made on its controls: its first key holds the pose it's in now)
      this.move = newCtlMove(this.ctrl, { len: 1.2 });
      this.moveName = name;
      this.key = 0;
      this.cursor = 0;
      this.mode = 'still';
      this.recordMove(S, `New move ${name}`, before);
      S.refreshPanel();
      return;
    }
    this.move = { len: 1.2, loop: false, keys: [] };
    this.moveName = name;
    this.key = null;
    this.cursor = 0;
    this.recordMove(S, `New move ${name}`, before);
    S.refreshPanel();
  },
  keyHere(S) {
    if (this.ctrl && this.ctrlOn) return this.keyCtrl(S);
    if (this.ctrlMove()) return S.log('This move is keyed on its controls: turn "Pose with the controls" on to key it.', 'warn');
    if (!this.move) return;
    const t = Math.round(this.cursor * 100) / 100;
    const ch = Object.fromEntries(this.pins);
    this.editMove(S, 'Key', (mv) => {
      const at = mv.keys.findIndex((k) => Math.abs(k.t - t) < 0.01);
      if (at >= 0) mv.keys[at].ch = { ...mv.keys[at].ch, ...ch };
      else mv.keys.push({ t, ch, ease: 'smooth' });
    });
    this.key = this.move.keys.findIndex((k) => Math.abs(k.t - t) < 0.01);
    S.refreshPanel();
  },
  pickKey(S, i) {
    this.key = i;
    if (this.ctrlMove()) {
      this.cursor = this.move.ctl[i].t;
      this.playing = false;
      this.mode = 'still';
      this.toCursorCtl();
      S.refreshPanel();
      S.redraw();
      return;
    }
    const k = this.move.keys[i];
    this.cursor = k.t;
    this.pins = new Map(Object.entries(k.ch ?? {}));
    this.mode = 'still';
    this.refreshStill();
    S.refreshPanel();
    S.redraw();
  },
  refreshStill() {
    if (this.ctrlMove() || (this.ctrl && this.ctrlOn)) return this.toCursorCtl();
    this.stillMob = this.stillAt(this.cursor);
    const keys = this.move?.keys ?? [];
    const prev = [...keys].reverse().find((k) => k.t < this.cursor - 0.005);
    const next = keys.find((k) => k.t > this.cursor + 0.005);
    this.ghostPrev = this.onion && prev ? this.stillAt(prev.t) : null;
    this.ghostNext = this.onion && next ? this.stillAt(next.t) : null;
  },
  // A monster's moves written out (its file gone when it has none left), and the list of them all.
  async writeMoves(S, id, all) {
    // (a move made on the controls is written with its keys and a fresh bake, the game's to play; any other as before)
    const anyCtl = Object.values(all).some(isCtlMove);
    const body = anyCtl
      ? `{\n${Object.entries(all).map(([n, mv]) => (isCtlMove(mv) ? moveText(n, this.ctrl && mv.rig === this.ctrl.type.id ? withBake(this.ctrl, mv) : mv) : `  ${/^[A-Za-z_$][\w$]*$/.test(n) ? n : JSON.stringify(n)}: ${lit(mv)},`)).join('\n')}\n}`
      : block(all, '  ');
    const head = anyCtl
      ? `// ${this.defOf(id)?.name ?? id}'s moves made in Tengu Studio's animation editor (docs/studio.md, "Animation"). Moves made on\n// its control rig (docs/rigging.md section 20) keep their keys on the controls (ctl) and a bake of them frame by frame\n// (bake) that the game plays exactly (render/rig2/makerig.js); the others are channel goals keyed in time, played\n// through its rig's springs (render/mobs/rig.js). The studio writes this file.\n`
      : `// ${MOBS[id]?.name ?? id}'s moves made in Tengu Studio's animation editor (docs/studio.md, "Animation"): channel\n// goals keyed in time, played through its rig's springs (render/mobs/rig.js). The studio writes this file.\n`;
    const r = Object.keys(all).length ? await S.api.save(`src/data/moves/${id}.js`, `${head}export default ${body};\n`) : await S.api.remove(`src/data/moves/${id}.js`);
    if (!r.ok) return S.log(`Couldn't write the moves: ${r.why}`, 'err'), null;
    if (anyCtl && this.ctrl) for (const [n, mv] of Object.entries(all)) if (isCtlMove(mv) && mv.rig === this.ctrl.type.id) all[n] = withBake(this.ctrl, mv);
    if (Object.keys(all).length) MOVES[id] = all;
    else delete MOVES[id];
    const list = Object.keys(MOVES).sort();
    const index = `// Moves made in Tengu Studio's animation editor (docs/studio.md, "Animation"), by monster id, then by move name:\n// { len, loop, keys: [{ t, ch: { channel: goal }, face, ease }] }. A rig plays one when its monster is given\n// m.dataMove = { name, at } (render/mobs/rig.js). The studio writes these files (never by hand).\n${list.map((k) => `import ${k} from './${k}.js';`).join('\n')}${list.length ? '\n' : ''}\nexport const MOVES = {${list.length ? ` ${list.join(', ')} ` : ''}};\n`;
    const r2 = await S.api.save('src/data/moves/index.js', index);
    if (!r2.ok) return S.log(`Wrote the moves, but not the list: ${r2.why}`, 'err'), null;
    return r;
  },
  async save(S) {
    if (!this.move || !this.moveName) return S.log('Nothing to save: make a move first.', 'warn');
    const id = this.mobId;
    const r = await this.writeMoves(S, id, { ...(MOVES[id] ?? {}), [this.moveName]: copy(this.move) });
    if (!r) return;
    this.dirty = false;
    const nKeys = this.ctrlMove() ? this.move.ctl.length : this.move.keys.length;
    S.log(`Saved ${this.defOf(id)?.name ?? id}'s move "${this.moveName}" (${nKeys} keys${this.ctrlMove() ? ' on its controls, baked for the game' : ''}, ${r.bytes} bytes).`, 'ok');
    S.refreshPanel();
  },
  async deleteMove(S) {
    const id = this.mobId;
    const name = this.moveName;
    if (MOVES[id]?.[name]) {
      const rest = { ...MOVES[id] };
      delete rest[name];
      if (!(await this.writeMoves(S, id, rest))) return;
      S.log(`Deleted ${MOBS[id]?.name ?? id}'s move "${name}".`, 'ok');
    }
    this.move = null;
    this.moveName = Object.keys(MOVES[id] ?? {})[0] ?? null;
    if (this.moveName) this.move = copy(MOVES[id][this.moveName]);
    this.key = null;
    this.playData = null;
    // (a base posed with its controls stays posed)
    this.mode = this.ctrl && this.ctrlOn ? 'still' : 'live';
    if (this.ctrl && this.ctrlOn) {
      this.cursor = 0;
      this.toCursorCtl();
    }
    this.dirty = false;
    this.sureMove = false;
    S.history.clear();
    S.refreshPanel();
  },
  keys: [
    { key: 'Enter', label: 'Play / pause (Animation)', run: (S) => {
      const A = S.plugins.find((p) => p.id === 'anim');
      if (S.open !== 'anim') return;
      // (a control move: play it as the game will, or stop and pose at the cursor)
      if (A.ctrl && A.ctrlOn && A.ctrlMove()) return A.mode === 'move' && A.playing ? A.stopToCursor(S) : A.playCtl(S);
      A.playing = !A.playing;
      if (A.playing && A.mode === 'still') A.mode = A.move ? 'move' : 'live';
      S.refreshPanel();
    } },
    { key: 'k', label: 'Key what is held, here (Animation)', run: (S) => S.open === 'anim' && S.plugins.find((p) => p.id === 'anim').keyHere(S) },
    { key: 's', ctrl: true, label: 'Save the move (Animation)', run: (S) => S.open === 'anim' && S.plugins.find((p) => p.id === 'anim').save(S) },
    { key: 'Escape', label: 'Let go of the picked controls (Animation)', run: (S) => {
      const A = S.plugins.find((p) => p.id === 'anim');
      if (S.open !== 'anim' || !A.ctrl) return;
      A.ctrl.select([]);
      S.refreshPanel();
      S.redraw();
    } },
    ...[['ArrowLeft', -1], ['ArrowRight', 1]].map(([key, dir]) => ({ key, label: `A frame ${dir < 0 ? 'back' : 'on'} (Animation)`, run: (S) => {
      const A = S.plugins.find((p) => p.id === 'anim');
      if (S.open !== 'anim') return;
      if (A.ctrl && A.ctrlOn && A.ctrlMove()) {
        A.playing = false;
        A.mode = 'still';
        A.cursor = Math.max(0, Math.min(A.move.len ?? 1, snapT(A.cursor) + dir * KEY_STEP));
        A.key = A.move.ctl.findIndex((k) => Math.abs(k.t - A.cursor) < 1e-6);
        if (A.key < 0) A.key = null;
        A.toCursorCtl();
        S.redraw();
        S.refreshPanel();
        return;
      }
      A.playing = false;
      if (A.move) {
        A.mode = 'still';
        A.cursor = Math.max(0, Math.min(A.move.len ?? 1, A.cursor + dir * STEP));
        A.refreshStill();
      } else A.advance(STEP * dir > 0 ? STEP : 0);
      S.redraw();
      S.refreshPanel();
    } })),
  ],
  // ---------- the generators (core/movegen.js) ----------
  // The rig's channels acting out a state for `secs` (on a monster of its own, nothing held), a frame at a time.
  sampleState(state, secs) {
    const keep = { m: this.m, view: this.view, state: this.state, t: this.t, mode: this.mode, pins: this.pins, chans: this.chans };
    const m = freshMob(this.defOf(this.mobId), 0);
    Object.assign(this, { m, view: m, state, t: 0, mode: 'live', pins: new Map() });
    this.hook(m);
    const frames = [];
    try {
      for (let i = 0; i < secs * 60; i++) {
        this.advance(STEP);
        if (!scratch) break;
        nextFrame();
        scratch.save();
        drawMonster(scratch, m, 0, 0, this.t, this.t);
        scratch.restore();
        if (i > 20) frames.push({ t: this.t, ch: Object.fromEntries(Object.entries(this.chans).filter(([k, v]) => !k.startsWith('_') && Number.isFinite(v))) });
      }
    } finally {
      Object.assign(this, keep);
      this.hook(this.m);
    }
    return frames;
  },
  // A move drafted (an attack, or a big one), or idle life, taken in as a new move to polish.
  takeDraft(S, name, mv) {
    const before = copy(this.move);
    let n = name;
    let i = 2;
    while (MOVES[this.mobId]?.[n]) n = `${name}_${i++}`;
    const { channels, ...move } = mv;
    this.move = move;
    this.moveName = n;
    this.key = null;
    this.cursor = 0;
    this.mode = 'move';
    this.playing = true;
    this.recordMove(S, `Drafted ${n}`, before);
    S.log(`Drafted "${n}" on ${channels.length} channel${channels.length === 1 ? '' : 's'} (${channels.slice(0, 6).join(', ')}${channels.length > 6 ? '…' : ''}): polish its keys, then save.`, 'ok');
    S.refreshPanel();
  },
  draftAttack(S) {
    const g = this.gen;
    const idle = this.sampleState('idle', 1.2);
    const act = this.sampleState('attack', 2.4);
    if (!idle.length || !act.length) return S.log('The rig told nothing back to sample.', 'warn');
    const mv = moveDraft(idle, act, { exaggerate: g.ex, timing: g.timing, big: g.big });
    if (!mv.channels.length) return S.log('Its attack barely moves from its idle: nothing to draft from.', 'warn');
    this.takeDraft(S, g.big ? 'big_attack' : 'attack_draft', mv);
  },
  draftIdle(S) {
    const g = this.gen;
    const idle = this.sampleState('idle', 3);
    const mv = idleLife(idle, g.seed, { len: g.len, amount: g.amount });
    if (!mv.channels.length) return S.log('No channel here reads as a head, a body or a hand to bring to life.', 'warn');
    this.takeDraft(S, 'idle_life', mv);
  },
  // Its loose channels (hair, cloth, tails, ears: the rig's `follow`), each with its spring as set.
  looseOf() {
    try {
      return Object.keys(this.spec?.follow?.(this.chans, this.a ?? {}) ?? {});
    } catch {
      return [];
    }
  },
  setSpring(S, ch, preset) {
    const id = this.mobId;
    SPRING_EDITS[id] ??= {};
    if (preset === 'made') delete SPRING_EDITS[id][ch];
    else SPRING_EDITS[id][ch] = [SPRING_PRESETS[preset].k, SPRING_PRESETS[preset].c];
    if (!Object.keys(SPRING_EDITS[id]).length) delete SPRING_EDITS[id];
    this.springsDirty = true;
    this.jit.clear();
    S.refreshPanel();
  },
  async saveSprings(S) {
    const file = `// How loose parts swing, set in Tengu Studio's animation editor (docs/studio.md, "Animation": motion presets), by\n// monster id, then by channel: [stiffness, damping] for that channel's spring, over the rig's own (render/mobs/rig.js).\n// The studio writes this file (never by hand).\n\nexport const SPRING_EDITS = ${block(SPRING_EDITS, '')};\n`;
    const r = await S.api.save('src/data/moves/springs/index.js', file);
    if (!r.ok) return S.log(`Couldn't save how they swing: ${r.why}`, 'err');
    this.springsDirty = false;
    S.log('Saved how the loose parts swing.', 'ok');
    S.refreshPanel();
  },
  genSections(S, el) {
    const g = (this.gen ??= { ex: 0.6, timing: 'normal', big: false, seed: 1, len: 30, amount: 0.6 });
    el.append(section('Draft a move', [
      note('An attack from the rig’s own idle and attack: a wind-up the other way, the strike, the follow-through past it, the settle; timed like the character and as big as you ask. It comes in as keys to polish.'),
      h('div', { class: 'chips' }, Object.entries(TIMINGS).map(([k, v]) => h('span', { class: `chip${g.timing === k ? ' on' : ''}`, onClick: () => ((g.timing = k), S.refreshPanel()) }, v.name))),
      slider('Exaggeration', { min: 0, max: 1, step: 0.05, get: () => g.ex, set: (v) => (g.ex = v), fmt: (v) => (v < 0.34 ? 'a little' : v < 0.67 ? 'a lot' : 'waaay') }),
      toggle('A big one (held at the top of the wind-up)', () => g.big, (v) => (g.big = v)),
      buttons(button('Draft the attack', () => this.draftAttack(S), { kind: 'main' })),
    ], { open: false, id: 'anim-draft' }));
    el.append(section('Idle life', [
      note('A long loop over the idle: glances, sighs and fidgets at uneven times, so the idle never visibly loops. Another seed, another life.'),
      slider('Loop length', { min: 16, max: 60, step: 2, get: () => g.len, set: (v) => (g.len = v), fmt: (v) => `${v} s` }),
      slider('How lively', { min: 0, max: 1, step: 0.05, get: () => g.amount, set: (v) => (g.amount = v), fmt: (v) => (v < 0.34 ? 'calm' : v < 0.67 ? 'lively' : 'fidgety') }),
      buttons(button('Make idle life', () => this.draftIdle(S), { kind: 'main' }), button('Another', () => ((g.seed += 1), this.draftIdle(S)))),
    ], { open: false, id: 'anim-idle' }));
    const loose = this.looseOf();
    const mine = SPRING_EDITS[this.mobId] ?? {};
    const presetOf = (ch) => Object.entries(SPRING_PRESETS).find(([, v]) => mine[ch] && v.k === mine[ch][0] && v.c === mine[ch][1])?.[0] ?? 'made';
    el.append(section('How loose parts swing', [
      note('Hair, cloth, tails and ears (the rig’s loose parts): bouncy, heavy, floaty or snappy. Seen at once on the rig; the jitter meter below watches that nothing jerks.'),
      ...(loose.length ? loose.map((ch) => h('div', { class: 'row' }, h('span', { class: 'lab' }, ch), h('span', { class: 'chips' }, [['made', 'As made'], ...Object.entries(SPRING_PRESETS).map(([k, v]) => [k, v.name])].map(([k, label]) => h('span', { class: `chip${presetOf(ch) === k ? ' on' : ''}`, onClick: () => this.setSpring(S, ch, k) }, label))))) : [note('This rig has no loose parts of its own.')]),
      this.springsDirty ? buttons(button('Save how they swing', () => this.saveSprings(S), { kind: 'main' })) : null,
    ].filter(Boolean), { open: false, id: 'anim-springs' }));
  },
  // ---------- the panel ----------
  panel(S, el) {
    if (!this.m) this.pick(S, this.mobId);
    if (!this.m) return el.append(note('Loading the rigs…'));
    const def = this.defOf(this.mobId);
    const mobs = Object.entries(MOBS).filter(([, d]) => rigged(d)).map(([id, d]) => ({ value: id, label: d.name ?? id, group: d.boss ? 'Bosses' : 'Monsters' }));
    // (the bases with a control rig of their type, first)
    const bases = this.bases
      ? [...new Set([...this.bases.BLANK_KINDS, ...Object.keys(this.bases.BLANK_ARTS).filter((id) => id.startsWith('blank_')).map((id) => id.slice(6))])]
          .filter((k) => rigTypeFor(this.bases.BLANK_ARTS[`blank_${k}`]?.r2))
          .map((k) => ({ value: `blank_${k}`, label: `${k[0].toUpperCase()}${k.slice(1)} (base, ${rigTypeFor(this.bases.BLANK_ARTS[`blank_${k}`].r2).name.toLowerCase()})`, group: 'Bases: control rig' }))
      : [];
    el.append(
      section('Who', [
        picker('Rig', [...bases, ...mobs], () => this.mobId, (v) => (this.pick(S, v), S.fit(), S.refreshPanel())),
        facts([['Parts', String(this.spec?.parts?.length ?? '?')], ['Channels', String(Object.keys(this.chans).filter((k) => !k.startsWith('_')).length)], ['Its moves made here', String(Object.keys(MOVES[this.mobId] ?? {}).length)]]),
        h('div', { class: 'chips' }, STATES.map(([s, label]) => h('span', { class: 'chip' + (this.state === s && this.mode === 'live' ? ' on' : ''), onClick: () => {
          // (acting out a state lets go of the controls)
          if (this.ctrl && this.ctrlOn) this.setCtrlOn(S, false);
          this.state = s;
          this.mode = 'live';
          this.playing = true;
          this.m.dying = 0;
          S.refreshPanel();
        } }, label))),
        buttons(
          this.ctrl && this.ctrlOn && this.ctrlMove()
            ? button(this.mode === 'move' && this.playing ? 'Stop (Enter)' : 'Play the move (Enter)', () => (this.mode === 'move' && this.playing ? this.stopToCursor(S) : this.playCtl(S)))
            : button(this.playing ? 'Pause (Enter)' : 'Play (Enter)', () => ((this.playing = !this.playing), this.playing && this.mode === 'still' && (this.mode = this.move ? 'move' : 'live'), S.refreshPanel())),
          button(this.m.dir < 0 ? 'Facing left' : 'Facing right', () => ((this.m.dir = -this.m.dir), (this.m.heading = this.m.dir), S.refreshPanel(), S.redraw())),
        ),
        slider('Speed', { min: 0.1, max: 2, step: 0.05, get: () => this.speed, set: (v) => (this.speed = v), fmt: (v) => `${Math.round(v * 100)}%` }),
        text('Its own move', { get: () => '', set: (v) => v && ((this.m.act = { name: v, at: this.t }), (this.mode = 'live')), placeholder: 'e.g. jump, dodge, cheer (bases)', hint: 'Plays a move the rig has in its code (m.act): the blank bases have jump, dash, dodge, block, hurt, knockdown, cheer and every attack.' }),
        this.ctrl && this.ctrlOn ? null : toggle('Skeleton (click a joint to pick its part, drag to turn it)', () => this.skeleton, (v) => ((this.skeleton = v), S.store.set('anim:skel', v), S.redraw())),
      ].filter(Boolean), { id: 'anim-who' }),
    );
    // the control rig (a base): its controls instead of the raw channels
    if (this.ctrl) {
      if (this.ctrlOn) {
        this.ctrlSections(S, el);
        el.append(this.movePanel(S));
        return;
      }
      el.append(section('Control rig', [note('This base has a control rig: pose it with IK boxes, FK circles, poles and gears, and key its moves on them.'), toggle('Pose with the controls', () => this.ctrlOn, (v) => this.setCtrlOn(S, v))], { id: 'anim-ctrl' }));
    }
    // the picked part and what turns it
    if (this.part) {
      el.append(section(`Part: ${this.part}`, [
        this.drivers.length ? null : note('Nothing turns this part directly (it hangs from its parent, or swings on its own).'),
        ...this.drivers.map(({ ch }) => this.channelRow(S, ch)),
      ].filter(Boolean), { id: 'anim-part' }));
    }
    // every channel
    const names = Object.keys(this.chans).filter((k) => !k.startsWith('_') && Number.isFinite(this.chans[k])).sort();
    const held = [...this.pins.keys()];
    el.append(section(`Channels (${names.length}${held.length ? `, ${held.length} held` : ''})`, [
      held.length ? buttons(button('Let them all go', () => ((this.pins = new Map()), S.refreshPanel(), S.redraw()))) : null,
      ...held.map((ch) => this.channelRow(S, ch)),
      h('details', { class: 'sub' }, h('summary', {}, 'All of them'), names.filter((n) => !this.pins.has(n)).map((ch) => this.channelRow(S, ch))),
    ].filter(Boolean), { open: false, id: 'anim-channels' }));
    // the move
    el.append(this.movePanel(S));
    this.genSections(S, el);
    // the jitter meter
    const worst = [...this.jit.entries()].map(([n, q]) => [n, q.worst]).sort((p, q) => q[1] - p[1]).slice(0, 6);
    el.append(section('Jitter meter', [
      note('Each part\'s turn, frame to frame, while it plays: a jerk over 6° a frame is marked (sprung parts must never jitter).'),
      ...worst.map(([n, w]) => h('div', { class: 'row' }, h('span', { class: 'lab' }, n), h('span', { class: w > 6 ? 'note bad' : 'dim' }, `${w.toFixed(1)}°`))),
      buttons(button('Measure again', () => (this.jit.clear(), S.refreshPanel()))),
    ], { open: false, id: 'anim-jitter' }));
    void def;
  },
  channelRow(S, ch) {
    const v = this.pins.get(ch) ?? this.chans[ch] ?? 0;
    const span = Math.max(1.5, Math.abs(v) * 2, 3);
    const big = Math.abs(v) > 20;
    return h('div', { class: 'row chan' }, [
      slider(ch, { min: Math.round((v - (big ? 90 : span)) * 100) / 100, max: Math.round((v + (big ? 90 : span)) * 100) / 100, step: big ? 0.5 : 0.01, get: () => v, set: (x) => this.setPin(S, ch, x, true), fmt: (x) => String(Math.round(x * 100) / 100) }),
      this.pins.has(ch) ? button('Let go', () => this.setPin(S, ch, null), { kind: 'tiny' }) : null,
    ]);
  },
  movePanel(S) {
    const mv = this.move;
    const names = Object.keys(MOVES[this.mobId] ?? {});
    const kids = [];
    kids.push(
      picker('Move', [{ value: '', label: mv && !names.includes(this.moveName) ? `${this.moveName} (new)` : '(none)' }, ...names.map((n) => ({ value: n, label: n }))], () => (names.includes(this.moveName) ? this.moveName : ''), (v) => {
        if (!v) return;
        this.moveName = v;
        this.move = copy(MOVES[this.mobId][v]);
        this.key = null;
        this.cursor = 0;
        this.playData = null;
        if (this.ctrlMove() && this.ctrl && this.ctrlOn) {
          this.mode = 'still';
          this.playing = false;
          this.toCursorCtl();
        }
        S.history.clear();
        S.refreshPanel();
      }, { search: false }),
      text('New move', { get: () => '', set: (v) => this.newMove(S, v), placeholder: 'its name, then Enter' }),
    );
    const ctl = this.ctrlMove() && this.ctrl;
    if (mv) {
      kids.push(
        slider('Length', { min: 0.2, max: 8, step: ctl ? KEY_STEP : 0.05, get: () => mv.len ?? 1, set: (v) => this.editMove(S, 'Length', (m) => (m.len = ctl ? snapT(v) : v)), fmt: (v) => `${v.toFixed(2)} s` }),
        toggle('Loops', () => Boolean(mv.loop), (v) => this.editMove(S, 'Loops', (m) => (m.loop = v || undefined))),
        this.timeline(S),
        ...(ctl ? [h('div', { class: 'subhead' }, 'Curves of the picked controls'), ...this.curvesCtl(S)] : []),
        buttons(
          ctl
            ? button(this.mode === 'move' && this.playing ? 'Stop' : 'Play it (as the game will)', () => (this.mode === 'move' && this.playing ? this.stopToCursor(S) : this.playCtl(S)))
            : button('Play it', () => ((this.mode = 'move'), (this.playing = true), (this.m.dataMove = null), S.refreshPanel())),
          button(ctl ? (this.ctrl.sel.length ? 'Key the picked (K)' : 'Key every control (K)') : 'Key what is held here (K)', () => this.keyHere(S), { kind: 'main' }),
          button('Save (Ctrl+S)', () => this.save(S)),
          button(this.sureMove ? 'Sure? Click again' : 'Delete this move', () => {
            if (!this.sureMove) {
              this.sureMove = true;
              return S.refreshPanel();
            }
            this.deleteMove(S);
          }, { kind: 'danger' }),
        ),
        toggle('Onion skins (the keys either side)', () => this.onion, (v) => ((this.onion = v), S.store.set('anim:onion', v), this.mode === 'still' && this.refreshStill(), S.redraw())),
        ctl ? toggle('Motion trails (where the picked controls travel through the move)', () => Boolean(this.trails), (v) => ((this.trails = v), S.store.set('anim:trails', v), S.redraw())) : null,
      );
      const ck = ctl && this.key != null ? mv.ctl[this.key] : null;
      if (ck) {
        const n = Object.keys(ck.c ?? {}).length;
        kids.push(
          h('div', { class: 'subhead' }, `Key ${this.key + 1} of ${mv.ctl.length}: ${n === this.ctrl.defs.length ? 'every control' : `${n} control${n === 1 ? '' : 's'}`}`),
          slider('At', { min: 0, max: mv.len ?? 1, step: KEY_STEP, get: () => ck.t, set: (v) => this.editMove(S, 'Key time', (m) => (m.ctl[this.key].t = snapT(v))), fmt: (v) => `${v.toFixed(2)} s (frame ${Math.round(v / KEY_STEP)})` }),
          picker('Eased in', CURVE_EASES.map((e) => ({ value: e, label: e === 'back' ? 'back (a light bounce)' : e === 'flow' ? 'flow (on through the key)' : e === 'hold' ? 'hold (stepped)' : e })), () => ck.ease ?? 'smooth', (v) => this.editMove(S, 'Ease', (m) => (m.ctl[this.key].ease = v)), { search: false }),
          picker('Face', [{ value: '', label: '(its own)' }, ...FACES.map((f) => ({ value: f, label: f }))], () => ck.face ?? '', (v) => this.editMove(S, 'Face', (m) => (m.ctl[this.key].face = v || undefined)), { search: false }),
          buttons(
            this.ctrl.sel.length && this.key > 0 ? button('Take the picked out of it', () => {
              const t = ck.t;
              this.editMove(S, 'Took controls out of a key', (m) => deleteKeyAt(this.ctrl, m, t, [...this.ctrl.sel]));
            }) : null,
            this.key > 0 ? button('Delete this key', () => {
              const t = ck.t;
              this.key = null;
              this.editMove(S, 'Deleted a key', (m) => deleteKeyAt(this.ctrl, m, t));
            }, { kind: 'danger' }) : null,
          ),
        );
      }
      const k = !ctl && this.key != null ? mv.keys[this.key] : null;
      if (k) {
        kids.push(
          h('div', { class: 'subhead' }, `Key ${this.key + 1} of ${mv.keys.length}: ${Object.keys(k.ch ?? {}).length} channels`),
          slider('At', { min: 0, max: mv.len ?? 1, step: 0.01, get: () => k.t, set: (v) => this.editMove(S, 'Key time', (m) => (m.keys[this.key].t = v)), fmt: (v) => `${v.toFixed(2)} s` }),
          picker('Eased in', Object.keys(EASES).map((e) => ({ value: e, label: e })), () => k.ease ?? 'smooth', (v) => this.editMove(S, 'Ease', (m) => (m.keys[this.key].ease = v)), { search: false }),
          picker('Face', [{ value: '', label: '(its own)' }, ...FACES.map((f) => ({ value: f, label: f }))], () => k.face ?? '', (v) => this.editMove(S, 'Face', (m) => (m.keys[this.key].face = v || undefined)), { search: false }),
          buttons(button('Delete this key', () => {
            const i = this.key;
            this.key = null;
            this.editMove(S, 'Deleted a key', (m) => m.keys.splice(i, 1));
          }, { kind: 'danger' })),
        );
      }
    }
    kids.push(
      ctl || (this.ctrl && this.ctrlOn)
        ? note('Pose with the controls, then Key them on the cursor’s frame (the first key holds every control). A key under the cursor takes every change as you make it. Each control eases into each key by that key’s ease. Played and saved baked frame by frame, so the game shows it exactly as here.')
        : note('Hold channels (sliders, or drag a joint), then Key them at the cursor. A key picked shows its pose; what you change goes into it. Keys go through the rig\'s own springs, so a move keeps its weight.'),
    );
    return section(`Move${this.moveName ? `: ${this.moveName}` : ''}${this.dirty ? ' (not saved)' : ''}`, kids.filter(Boolean), { id: 'anim-move' });
  },
  // The move's timeline: the cursor, its keys; click to look at a time, drag a key to move it.
  timeline(S) {
    const mv = this.move;
    const W = 300;
    const H = 44;
    const c = h('canvas', { width: W * 2, height: H * 2, class: 'timeline', style: { width: `${W}px`, height: `${H}px` } });
    const g = c.getContext('2d');
    const len = mv.len ?? 1;
    // (a control move's keys are its `ctl`, on frames)
    if (isCtlMove(mv)) return this.timelineCtl(S, c, g, W, H);
    const X = (t) => 10 + (t / len) * (W - 20);
    const T = (x) => Math.max(0, Math.min(len, ((x - 10) / (W - 20)) * len));
    const paint = () => {
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.fillStyle = '#1c1426';
      g.fillRect(0, 0, W, H);
      g.strokeStyle = '#3a2c4c';
      g.lineWidth = 1;
      for (let s = 0; s <= len + 1e-6; s += 0.25) {
        g.beginPath();
        g.moveTo(X(s), s % 1 < 1e-6 ? 6 : 14);
        g.lineTo(X(s), H - 6);
        g.stroke();
      }
      mv.keys.forEach((k, i) => {
        g.fillStyle = i === this.key ? '#ffd98a' : '#8fc8ff';
        g.save();
        g.translate(X(k.t), H / 2);
        g.rotate(Math.PI / 4);
        g.fillRect(-4.5, -4.5, 9, 9);
        g.restore();
      });
      g.strokeStyle = '#ff9ad5';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(X(this.cursor), 2);
      g.lineTo(X(this.cursor), H - 2);
      g.stroke();
    };
    paint();
    let dragKey = null;
    c.addEventListener('pointerdown', (e) => {
      const r = c.getBoundingClientRect();
      const x = e.clientX - r.left;
      const hit = mv.keys.findIndex((k) => Math.abs(X(k.t) - x) < 7);
      c.setPointerCapture(e.pointerId);
      if (hit >= 0) {
        dragKey = { i: hit, before: copy(this.move), moved: false };
        this.pickKey(S, hit);
      } else {
        this.key = null;
        this.cursor = T(x);
        this.playing = false;
        this.mode = 'still';
        this.refreshStill();
        S.redraw();
        paint();
      }
    });
    c.addEventListener('pointermove', (e) => {
      if (!dragKey) return;
      const r = c.getBoundingClientRect();
      const t = Math.round(T(e.clientX - r.left) * 100) / 100;
      this.move.keys[dragKey.i].t = t;
      this.cursor = t;
      dragKey.moved = true;
      paint();
    });
    c.addEventListener('pointerup', () => {
      if (dragKey?.moved) {
        const k = this.move.keys[dragKey.i];
        this.move.keys.sort((p, q) => p.t - q.t);
        this.key = this.move.keys.indexOf(k);
        this.recordMove(S, 'Moved a key', dragKey.before);
        this.refreshStill();
        S.refreshPanel();
        S.redraw();
      }
      dragKey = null;
    });
    return c;
  },
  // Motion trails: each picked control's path through the move (the controls posed every 1/30 s), dotted, a dot
  // brighter at each of its keys and a ring where the cursor is; worked out once per change of the move or the pick.
  drawTrails(g, map) {
    const C = this.ctrl;
    const mv = this.ctrlMove();
    if (!C || !mv || !C.sel.length) return;
    const ids = C.sel.slice(0, 4);
    const key = `${JSON.stringify(mv.ctl)}|${mv.len}|${ids.join(',')}|${C.version()}`;
    if (this.trailKey !== key) {
      const len = mv.len ?? 1;
      const n = Math.max(2, Math.round(len * 30));
      const paths = Object.fromEntries(ids.map((id) => [id, []]));
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * len;
        const V = poseAt(C, mv, t, C.values);
        const P = C.sv.place(C.sv.solve(V), V);
        for (const id of ids) if (P[id]) paths[id].push({ t, at: P[id].at });
      }
      this.trailKey = key;
      this.trailPaths = paths;
    }
    const COL = ['#ff9ad5', '#8fc8ff', '#ffd98a', '#9be8b0'];
    const keyTs = new Set(mv.ctl.map((k) => Math.round(k.t * 60)));
    ids.forEach((id, j) => {
      const pts = this.trailPaths?.[id] ?? [];
      if (pts.length < 2) return;
      g.save();
      g.strokeStyle = COL[j % COL.length];
      g.lineWidth = 1.6 * (map.px ?? 1);
      g.setLineDash([3 * (map.px ?? 1), 3 * (map.px ?? 1)]);
      g.globalAlpha = 0.85;
      g.beginPath();
      pts.forEach((q, i) => {
        const [x, y] = map.at(q.at);
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      });
      g.stroke();
      g.setLineDash([]);
      for (const q of pts) {
        const [x, y] = map.at(q.at);
        const isKey = keyTs.has(Math.round(q.t * 60)) && mv.ctl.some((k) => Math.abs(k.t - q.t) < 1 / 60 && k.c?.[id]);
        g.fillStyle = COL[j % COL.length];
        g.globalAlpha = isKey ? 1 : 0.45;
        g.beginPath();
        g.arc(x, y, (isKey ? 3.2 : 1.3) * (map.px ?? 1), 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    });
  },
  // The curve editor (core/ctrlcurves.js): the picked controls' curves (the first three), the ease into the picked key.
  curvesCtl(S) {
    const C = this.ctrl;
    const mv = this.move;
    const ids = [...C.sel].slice(0, 3);
    const names = Object.fromEntries(C.defs.map((d) => [d.id, d.name]));
    const keyT = this.key != null ? mv.ctl[this.key]?.t ?? null : null;
    const at = (t) => mv.ctl.findIndex((k) => Math.abs(k.t - t) < 1e-6);
    return curveEditor({
      mv,
      ids,
      names,
      cursor: this.cursor,
      keyT,
      onPick: (t) => this.pickKey(S, at(t)),
      onCursor: (t) => {
        this.cursor = t;
        this.key = at(t) >= 0 ? at(t) : null;
        this.playing = false;
        this.mode = 'still';
        this.toCursorCtl();
        S.refreshPanel();
        S.redraw();
      },
      onLive: () => {
        this.playData = null;
        this.toCursorCtl();
        S.redraw();
      },
      onCommit: (label, before, t) => {
        if (t != null && at(t) >= 0) this.key = at(t);
        this.recordMove(S, label, before);
        this.toCursorCtl();
        S.refreshPanel();
        S.redraw();
      },
      onCurve: (label, curve) => this.editMove(S, label, (m) => setCurve(m, keyT, ids, curve)),
    });
  },
  // A control move's timeline: its keys (full keys big, keys of a few controls small, the picked controls' keys lit),
  // the cursor on frames; click to go to a time (the controls posed there), drag a key along to retime it.
  timelineCtl(S, c, g, W, H) {
    const mv = this.move;
    const C = this.ctrl;
    const len = mv.len ?? 1;
    const X = (t) => 10 + (t / len) * (W - 20);
    const T = (x) => snapT(Math.max(0, Math.min(len, ((x - 10) / (W - 20)) * len)));
    const paint = () => {
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.fillStyle = '#1c1426';
      g.fillRect(0, 0, W, H);
      g.lineWidth = 1;
      for (let i = 0; i <= Math.round(len / KEY_STEP); i += 3) {
        const s = i * KEY_STEP;
        const big = i % 60 === 0;
        const mid = i % 15 === 0;
        g.strokeStyle = big ? '#5a4870' : mid ? '#43345a' : '#2c2140';
        g.beginPath();
        g.moveTo(X(s), big ? 4 : mid ? 10 : 16);
        g.lineTo(X(s), H - (mid ? 6 : 14));
        g.stroke();
      }
      const sel = new Set(C?.sel ?? []);
      mv.ctl.forEach((k, i) => {
        const n = Object.keys(k.c ?? {}).length;
        const full = C && n === C.defs.length;
        const mine = [...sel].some((id) => k.c?.[id]);
        g.fillStyle = i === this.key ? '#ffd98a' : mine ? '#ff9ad5' : full ? '#8fc8ff' : '#6f8fb8';
        const s = full ? 5 : 3.6;
        g.save();
        g.translate(X(k.t), H / 2);
        g.rotate(Math.PI / 4);
        g.fillRect(-s, -s, s * 2, s * 2);
        g.restore();
      });
      g.strokeStyle = '#ff9ad5';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(X(this.cursor), 2);
      g.lineTo(X(this.cursor), H - 2);
      g.stroke();
    };
    paint();
    let dragKey = null;
    c.addEventListener('pointerdown', (e) => {
      const r = c.getBoundingClientRect();
      const x = e.clientX - r.left;
      const hit = mv.ctl.findIndex((k) => Math.abs(X(k.t) - x) < 7);
      c.setPointerCapture(e.pointerId);
      if (hit >= 0) {
        dragKey = { i: hit, k: mv.ctl[hit], before: copy(this.move), moved: false };
        this.pickKey(S, hit);
      } else {
        this.cursor = T(x);
        const at = mv.ctl.findIndex((k) => Math.abs(k.t - this.cursor) < 1e-6);
        this.key = at >= 0 ? at : null;
        this.playing = false;
        this.mode = 'still';
        this.toCursorCtl();
        S.redraw();
        paint();
      }
    });
    c.addEventListener('pointermove', (e) => {
      // (the first key stays at the start: it holds every control)
      if (!dragKey || dragKey.i === 0) return;
      const r = c.getBoundingClientRect();
      const t = Math.max(KEY_STEP, T(e.clientX - r.left));
      if (mv.ctl.some((k) => k !== dragKey.k && Math.abs(k.t - t) < 1e-6)) return;
      dragKey.k.t = t;
      this.cursor = t;
      dragKey.moved = true;
      paint();
    });
    c.addEventListener('pointerup', () => {
      if (dragKey?.moved) {
        mv.ctl.sort((p, q) => p.t - q.t);
        this.key = mv.ctl.indexOf(dragKey.k);
        fixSwitches(C, mv);
        this.recordMove(S, 'Moved a key', dragKey.before);
        this.toCursorCtl();
        S.refreshPanel();
        S.redraw();
      }
      dragKey = null;
    });
    return c;
  },
};
