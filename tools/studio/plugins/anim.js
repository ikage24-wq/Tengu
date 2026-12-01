// Animation: any monster or boss on the shared rig (render/mobs/rig.js, every boss and monster built on it) on a
// stage of its own: its states (idle, walk, an attack, a hit, beaten, gloating, its own named moves), its skeleton
// (every part's joint, picked and turned by hand), every channel of it (the numbers its bones are driven by) held
// to a value with a slider, and moves made of keys (those channels in time, each key eased in, with a face) played
// through the rig's own springs, so a made move keeps its weight and follow-through. Scrubbing is exact (the rig
// is run from the move's start to that frame), onion skins show the keys either side, and a jitter meter watches
// every part while it plays. Saved as data (data/moves/<monster>.js), played in the game by m.dataMove.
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
    this.skeleton = S.store.get('anim:skel', true);
    this.jit = new Map();
    this.dirty = false;
    this.stage = {
      owner: this,
      zoomMax: 8,
      draw: (S2, ctx) => this.drawStage(S2, ctx),
      bounds: () => {
        const d = MOBS[this.mobId];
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
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },
  // ---------- the monster ----------
  pick(S, id) {
    const def = MOBS[id];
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
    S.history.clear();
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
      seen: (info) => {
        if (m !== this.view) return;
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
      if (!m.dataMove || (!this.move.loop && t - m.dataMove.at > len)) m.dataMove = { name: this.moveName ?? 'new', at: t, data: this.move };
      this.cursor = Math.min(this.move.len ?? 1, (t - m.dataMove.at) % (this.move.loop ? this.move.len || 1 : Infinity));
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
    const def = MOBS[this.mobId];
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
  // ---------- close-ups and line-ups (the runner's `closeup` and `lineup` jobs) ----------
  // A monster drawn alone on a canvas of its own, at `zoom`, after `secs` of a state (so its springs have
  // settled the way the game would show them), optionally holding a face. -> { canvas, box, parts } where box is
  // its drawn pixels and parts its named parts' places on that canvas.
  // (`lib`: another version of the game's monsters to draw with, { MOBS, drawMonster, nextFrame }: the old one
  // for "old vs new"; today's by default)
  render1(id, { state = 'idle', face = null, secs = 1.5, zoom = 3, lib = null } = {}) {
    const L = lib ?? { MOBS, drawMonster, nextFrame };
    const def = L.MOBS[id];
    if (!def) return { error: `no monster called ${id}${lib ? ' in that version' : ''}` };
    if (!lib && !rigged(def)) return { error: `${def?.name ?? id} isn't on the shared rig` };
    const keep = { m: this.m, t: this.t, state: this.state, mode: this.mode, move: this.move, moveName: this.moveName };
    const m = freshMob(def, 0);
    // (bosses with their own faces show any of them on `m.faceTest`; other rigs take a move key's face)
    if (face) m.faceTest = face;
    let seen = null;
    hooks().set(m, { goals: (g) => g, seen: (info) => (seen = info) });
    const W = Math.ceil(Math.max(120, (def.w ?? 60) * 3.2) * zoom);
    const H = Math.ceil(Math.max(140, (def.h ?? 80) * 2.4) * zoom);
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    Object.assign(this, { m, t: 0, state, mode: face ? 'move' : 'live', move: face ? { len: 1, loop: true, keys: [{ t: 0, ch: {}, face }] } : null, moveName: face ? 'closeup' : null });
    try {
      const frames = Math.max(1, Math.round(secs * 60));
      for (let i = 0; i < frames; i++) {
        this.advance(STEP);
        m.x = 0; // (a walk stays in place on the stage)
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, W, H);
        g.setTransform(zoom, 0, 0, zoom, W / 2, H * 0.82);
        L.nextFrame();
        L.drawMonster(g, m, 0, 0, this.t, this.t);
      }
    } finally {
      Object.assign(this, keep);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const px = g.getImageData(0, 0, W, H).data;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (px[(y * W + x) * 4 + 3] > 48) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    const box = x1 < 0 ? { x: 0, y: 0, w: W, h: H } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    const parts = [];
    if (seen) {
      const B = seen.base;
      for (const p of seen.spec.parts) {
        try {
          const M = seen.matOf(p);
          const pt = B.transformPoint({ x: M[4], y: M[5] });
          parts.push({ name: p.name, x: pt.x, y: pt.y });
        } catch {
          // (a part that needs more of the rig than this gives)
        }
      }
    }
    return { canvas: c, box, parts, name: def.name };
  },
  // A close-up picture: the whole figure, or the parts whose names match `part` (head, hand, tail...), cropped
  // with a margin, on the stage's plain dark ground. -> { blob, w, h, matched, partNames }
  async closeup(id, { part = 'whole', state = 'idle', face = null, secs = 1.5, zoom = 4 } = {}) {
    const r = this.render1(id, { state, face, secs, zoom });
    if (r.error) return r;
    const { box } = r;
    const pad = 6 * zoom;
    let crop = { x: box.x - pad, y: box.y - pad, w: box.w + pad * 2, h: box.h + pad * 2 };
    let matched = [];
    if (part && part !== 'whole') {
      const re = new RegExp(part, 'i');
      // (the rig's own parts only: '~' layers are passes drawn over others, '>' children ride their parent)
      const all = r.parts.filter((p) => re.test(p.name));
      const main = all.filter((p) => !/[~>]/.test(p.name));
      const pts = main.length ? main : all;
      matched = [...new Set(pts.map((p) => p.name))];
      if (pts.length) {
        const head = /head|face|hair|eye|brow|mouth/i.test(part);
        const s = Math.max(box.w, box.h) * (head ? 0.24 : 0.14);
        // (a head's pivot is at the neck: the face is above it)
        const up = head ? s * 0.6 : 0;
        const xs = pts.map((p) => p.x);
        const ys = pts.map((p) => p.y - up);
        crop = { x: Math.min(...xs) - s, y: Math.min(...ys) - s, w: Math.max(...xs) - Math.min(...xs) + s * 2, h: Math.max(...ys) - Math.min(...ys) + s * 2 };
      }
    }
    crop.x = Math.max(0, Math.floor(crop.x));
    crop.y = Math.max(0, Math.floor(crop.y));
    crop.w = Math.min(r.canvas.width - crop.x, Math.ceil(crop.w));
    crop.h = Math.min(r.canvas.height - crop.y, Math.ceil(crop.h));
    const out = document.createElement('canvas');
    out.width = crop.w;
    out.height = crop.h;
    const o = out.getContext('2d');
    o.fillStyle = '#2a2036';
    o.fillRect(0, 0, crop.w, crop.h);
    o.drawImage(r.canvas, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
    const blob = await new Promise((res) => out.toBlob(res, 'image/png'));
    return { blob, w: crop.w, h: crop.h, matched, partNames: part === 'whole' || !matched.length ? [...new Set(r.parts.map((p) => p.name))] : undefined };
  },
  // Old vs new: the monster as it was at a commit (`ref`, the last one by default) beside how it is now, both
  // after the same settle, feet on one line, so a change can be judged against what was there (never make a
  // character worse). The old one is drawn by that commit's own code (the server's /git/<ref>/ files).
  // -> { blob, w, h, changed (share of pixels that differ, %) }
  async oldNew(id, { ref = 'HEAD', zoom = 3, state = 'idle', part = 'whole' } = {}) {
    let lib;
    try {
      const base = `/git/${ref}/src/`;
      const [d, mo, px] = await Promise.all([import(base + 'data/mobs.js'), import(base + 'render/monsters.js'), import(base + 'render/pixel.js')]);
      lib = { MOBS: d.MOBS, drawMonster: mo.drawMonster, nextFrame: px.nextFrame };
    } catch (e) {
      return { error: `couldn't load the game as it was at ${ref}: ${e.message}` };
    }
    const a = this.render1(id, { state, zoom, lib });
    const b = this.render1(id, { state, zoom });
    if (a.error && b.error) return { error: b.error };
    const shots = [
      { label: `before (${ref})`, ...a },
      { label: 'now', ...b },
    ];
    // (both cropped to the union of their boxes, or a part's area: the head above the neck pivot)
    const ok = shots.filter((s) => !s.error);
    let x0 = Math.min(...ok.map((s) => s.box.x));
    let y0 = Math.min(...ok.map((s) => s.box.y));
    let x1 = Math.max(...ok.map((s) => s.box.x + s.box.w));
    let y1 = Math.max(...ok.map((s) => s.box.y + s.box.h));
    if (part !== 'whole') {
      const p = (b.parts ?? a.parts ?? []).find((q) => new RegExp(part, 'i').test(q.name) && !/[~>]/.test(q.name));
      if (p) {
        const s = Math.max(x1 - x0, y1 - y0) * 0.24;
        [x0, y0, x1, y1] = [p.x - s, p.y - s * 1.6, p.x + s, p.y + s * 0.4];
      }
    }
    x0 = Math.max(0, Math.floor(x0 - 6));
    y0 = Math.max(0, Math.floor(y0 - 6));
    const w = Math.ceil(x1 - x0 + 12);
    const h = Math.ceil(y1 - y0 + 12);
    const out = document.createElement('canvas');
    out.width = w * 2 + 36;
    out.height = h + 30;
    const o = out.getContext('2d');
    o.fillStyle = '#2a2036';
    o.fillRect(0, 0, out.width, out.height);
    o.font = '700 13px Nunito, sans-serif';
    o.fillStyle = '#ffe9c8';
    shots.forEach((s, k) => {
      const x = 12 + k * (w + 12);
      if (s.error) o.fillText(s.error.slice(0, 60), x, 40);
      else o.drawImage(s.canvas, x0, y0, w, h, x, 6, w, h);
      o.fillText(s.label, x, h + 22);
    });
    // how much changed (pixels that differ by more than a little)
    let changed = null;
    if (!a.error && !b.error) {
      const da = a.canvas.getContext('2d').getImageData(x0, y0, w, h).data;
      const db = b.canvas.getContext('2d').getImageData(x0, y0, w, h).data;
      let diff = 0;
      let seen = 0;
      for (let i = 0; i < da.length; i += 4) {
        if (da[i + 3] < 30 && db[i + 3] < 30) continue;
        seen++;
        if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) + Math.abs(da[i + 3] - db[i + 3]) > 40) diff++;
      }
      changed = seen ? Math.round((diff / seen) * 1000) / 10 : 0;
    }
    const blob = await new Promise((res) => out.toBlob(res, 'image/png'));
    return { blob, w: out.width, h: out.height, changed, before: a.error ?? 'drawn', now: b.error ?? 'drawn' };
  },
  // Style samples (CLAUDE.md "Painted heads and hair": a boss's hair tried as 4 to 6 samples on the same face):
  // a boss's folder offers a choice as a switch, `export const HAIR = { style: 'A' }` beside `export const
  // HAIR_STYLES = { A: ..., B: ... }` (any name: EYE / EYE_STYLES, BANGS / BANGS_STYLES...), with the style in its
  // pieces' cache keys. This draws the head once per style, side by side, and puts the switch back.
  // -> { blob, switches (all found), used, styles, chosen }
  async styleSheet(id, { sw = null, zoom = 4, part = 'head' } = {}) {
    const def = MOBS[id];
    const found = {};
    for (const dir of [...new Set([def?.art, id].filter(Boolean))])
      for (const f of ['head.js', 'hair.js', 'index.js', 'art.js']) {
        try {
          const mod = await import(`/src/render/${dir}/${f}`);
          for (const [k, v] of Object.entries(mod))
            if (k.endsWith('_STYLES') && v && typeof v === 'object' && mod[k.slice(0, -7)]?.style !== undefined) found[k.slice(0, -7)] ??= { obj: mod[k.slice(0, -7)], styles: Object.keys(v), file: `src/render/${dir}/${f}` };
        } catch {
          // (no such file)
        }
      }
    const names = Object.keys(found);
    if (!names.length) return { error: `${def?.name ?? id} offers no style switch yet (export const HAIR = { style } and HAIR_STYLES in its head.js)`, switches: [] };
    const use = sw && found[sw] ? sw : found.HAIR ? 'HAIR' : names[0];
    const { obj, styles } = found[use];
    const chosen = obj.style;
    const shots = [];
    try {
      for (const s of styles.slice(0, 12)) {
        obj.style = s;
        const r = await this.closeup(id, { part, zoom, secs: 1 });
        if (r.error) return r;
        shots.push({ s, img: await createImageBitmap(r.blob) });
      }
    } finally {
      obj.style = chosen;
    }
    const cols = Math.min(shots.length, shots.length > 8 ? 4 : 3);
    const cw = Math.max(...shots.map((x) => x.img.width));
    const ch = Math.max(...shots.map((x) => x.img.height));
    const out = document.createElement('canvas');
    out.width = cols * cw;
    out.height = Math.ceil(shots.length / cols) * (ch + 20);
    const o = out.getContext('2d');
    o.fillStyle = '#1e1628';
    o.fillRect(0, 0, out.width, out.height);
    o.font = '700 14px Nunito, sans-serif';
    o.textAlign = 'center';
    shots.forEach((x, i) => {
      const cx = (i % cols) * cw;
      const cy = Math.floor(i / cols) * (ch + 20);
      o.drawImage(x.img, cx + (cw - x.img.width) / 2, cy);
      o.fillStyle = x.s === chosen ? '#ffd98a' : '#ffe9c8';
      o.fillText(`${use} ${x.s}${x.s === chosen ? ' (in the game now)' : ''}`, cx + cw / 2, cy + ch + 15);
    });
    const blob = await new Promise((res) => out.toBlob(res, 'image/png'));
    return { blob, w: out.width, h: out.height, switches: names, used: use, styles, chosen };
  },
  // Every face a monster has, its head close, in one picture with each face's name (the `faces` job). Faces it
  // doesn't have fall back to its own mood, so a face that looks like "calm" may be one it lacks. -> { blob, w, h }
  async faceSheet(id, { zoom = 4, faces = null, cols = 4 } = {}) {
    // (the boss's own faces when its folder exports them: render/<art>/head.js FACES; else the shared names)
    if (!faces) {
      const def = MOBS[id];
      for (const dir of [...new Set([def?.art, id].filter(Boolean))])
        for (const f of ['head.js', 'faces.js', 'index.js']) {
          if (faces) break;
          try {
            const mod = await import(`/src/render/${dir}/${f}`);
            if (Array.isArray(mod.FACES) && mod.FACES.length) faces = mod.FACES;
          } catch {
            // (no such file)
          }
        }
      faces ??= FACES;
    }
    if (faces.length > 24) faces = faces.slice(0, 24);
    cols = faces.length > 12 ? 6 : cols;
    const shots = [];
    for (const face of faces) {
      const r = await this.closeup(id, { part: 'head', face, zoom, secs: 1.2 });
      if (r.error) return r;
      shots.push({ face, img: await createImageBitmap(r.blob) });
    }
    const cw = Math.max(...shots.map((s) => s.img.width));
    const ch = Math.max(...shots.map((s) => s.img.height));
    const rows = Math.ceil(shots.length / cols);
    const lab = 18;
    const out = document.createElement('canvas');
    out.width = cols * cw;
    out.height = rows * (ch + lab);
    const o = out.getContext('2d');
    o.fillStyle = '#1e1628';
    o.fillRect(0, 0, out.width, out.height);
    o.font = '700 13px Nunito, sans-serif';
    o.textAlign = 'center';
    shots.forEach((s, i) => {
      const x = (i % cols) * cw;
      const y = Math.floor(i / cols) * (ch + lab);
      o.drawImage(s.img, x + (cw - s.img.width) / 2, y);
      o.fillStyle = '#ffe9c8';
      o.fillText(s.face, x + cw / 2, y + ch + 14);
    });
    const blob = await new Promise((res) => out.toBlob(res, 'image/png'));
    return { blob, w: out.width, h: out.height, faces: shots.map((s) => s.face) };
  },
  // Values and silhouette (CLAUDE.md "Values first", "Silhouettes read", boss rule 5 "three values"): the monster
  // in colour, in grey and as a solid shape side by side, and its values grouped into three (k-means on lightness):
  // each group's lightness (0-100) and share, and how far apart the closest two are. -> { blob, groups, gap }
  async values(id, { zoom = 3, state = 'idle' } = {}) {
    const r = this.render1(id, { state, zoom });
    if (r.error) return r;
    const { box } = r;
    const src = r.canvas.getContext('2d').getImageData(box.x, box.y, box.w, box.h);
    const grey = new ImageData(box.w, box.h);
    const sil = new ImageData(box.w, box.h);
    const L = [];
    for (let i = 0; i < src.data.length; i += 4) {
      const a = src.data[i + 3];
      // (perceived lightness, 0-100)
      const lum = (0.2126 * src.data[i] + 0.7152 * src.data[i + 1] + 0.0722 * src.data[i + 2]) / 2.55;
      grey.data[i] = grey.data[i + 1] = grey.data[i + 2] = lum * 2.55;
      grey.data[i + 3] = a;
      // (glows and the soft ground shadow are see-through: only the solid figure counts)
      sil.data[i + 3] = a > 200 ? 255 : 0;
      if (a > 160) L.push(lum);
    }
    // three groups (lightness k-means, started at the 15th, 50th and 85th percentiles)
    const sorted = [...L].sort((p, q) => p - q);
    const at = (f) => sorted[Math.floor(f * (sorted.length - 1))] ?? 50;
    let c = [at(0.15), at(0.5), at(0.85)];
    let share = [0, 0, 0];
    for (let it = 0; it < 12; it++) {
      const sum = [0, 0, 0];
      share = [0, 0, 0];
      for (const v of L) {
        const k = Math.abs(v - c[0]) < Math.abs(v - c[1]) ? (Math.abs(v - c[0]) < Math.abs(v - c[2]) ? 0 : 2) : Math.abs(v - c[1]) < Math.abs(v - c[2]) ? 1 : 2;
        sum[k] += v;
        share[k]++;
      }
      c = c.map((v, k) => (share[k] ? sum[k] / share[k] : v));
    }
    const groups = c.map((v, k) => ({ lightness: Math.round(v), share: Math.round((share[k] / Math.max(1, L.length)) * 100) })).sort((p, q) => p.lightness - q.lightness);
    const gap = Math.min(groups[1].lightness - groups[0].lightness, groups[2].lightness - groups[1].lightness);
    const pad = 12;
    const out = document.createElement('canvas');
    out.width = box.w * 3 + pad * 4;
    out.height = box.h + pad * 2;
    const o = out.getContext('2d');
    o.fillStyle = '#8a8296';
    o.fillRect(0, 0, out.width, out.height);
    const put = (img, k) => {
      const t = document.createElement('canvas');
      t.width = box.w;
      t.height = box.h;
      t.getContext('2d').putImageData(img, 0, 0);
      o.drawImage(t, pad + k * (box.w + pad), pad);
    };
    put(src, 0);
    put(grey, 1);
    put(sil, 2);
    const blob = await new Promise((res) => out.toBlob(res, 'image/png'));
    return { blob, w: out.width, h: out.height, groups, gap, note: gap < 15 ? 'two value groups are close: hair, skin and the main garment may melt together in grey' : 'three clear value groups' };
  },
  // How long a monster takes to draw a frame (ms, the middle of 120 frames after a warm-up), at the game's size:
  // boss rule 18 says keep it close to the Manor bosses'. -> [{ id, name, ms }]
  cost(ids, { frames = 120 } = {}) {
    const out = [];
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 320;
    const g = c.getContext('2d');
    for (const id of ids) {
      const def = MOBS[id];
      if (!rigged(def)) continue;
      const m = freshMob(def, 0);
      const times = [];
      for (let i = 0; i < frames + 60; i++) {
        const t = i / 60;
        g.setTransform(1, 0, 0, 1, 160, 280);
        nextFrame();
        const t0 = performance.now();
        drawMonster(g, m, 0, 0, t, t);
        if (i >= 60) times.push(performance.now() - t0);
      }
      times.sort((p, q) => p - q);
      out.push({ id, name: def.name.split(',')[0], ms: Math.round(times[Math.floor(times.length / 2)] * 100) / 100, worst: Math.round(times[Math.floor(times.length * 0.95)] * 100) / 100 });
    }
    return out;
  },
  // Several monsters side by side, feet on one line, each labelled: for judging a new boss beside the approved
  // ones at the game's size (zoom 1) and close (zoom 3). -> { blob, w, h }
  async lineup(ids, { zoom = 1, state = 'idle', secs = 1.5 } = {}) {
    const shots = ids.map((id) => ({ id, ...this.render1(id, { state, secs, zoom }) })).filter((s) => !s.error);
    if (!shots.length) return { error: 'none of them are on the shared rig' };
    const gap = 16 * Math.max(1, zoom);
    const label = 18;
    const feet = Math.max(...shots.map((s) => s.canvas.height * 0.82 - s.box.y));
    const below = Math.max(...shots.map((s) => s.box.y + s.box.h - s.canvas.height * 0.82), 0);
    // (each column as wide as its figure or its name, whichever is wider)
    const font = `700 ${zoom > 1 ? 12 : 10}px Nunito, sans-serif`;
    const meas = document.createElement('canvas').getContext('2d');
    meas.font = font;
    for (const s of shots) {
      s.label = s.name.split(',')[0];
      s.col = Math.ceil(Math.max(s.box.w, meas.measureText(s.label).width));
    }
    const W = shots.reduce((n, s) => n + s.col + gap, gap);
    const H = Math.ceil(feet + Math.max(below, label + 4) + gap * 2);
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    const o = out.getContext('2d');
    o.fillStyle = '#2a2036';
    o.fillRect(0, 0, W, H);
    o.strokeStyle = 'rgba(255,217,138,0.35)';
    o.beginPath();
    o.moveTo(0, gap + feet + 0.5);
    o.lineTo(W, gap + feet + 0.5);
    o.stroke();
    let x = gap;
    o.font = font;
    o.fillStyle = '#ffe9c8';
    o.textAlign = 'center';
    for (const s of shots) {
      const top = gap + feet - (s.canvas.height * 0.82 - s.box.y);
      o.drawImage(s.canvas, s.box.x, s.box.y, s.box.w, s.box.h, x + (s.col - s.box.w) / 2, top, s.box.w, s.box.h);
      o.fillText(s.label, x + s.col / 2, gap + feet + 16);
      x += s.col + gap;
    }
    const blob = await new Promise((res) => out.toBlob(res, 'image/png'));
    return { blob, w: W, h: H, names: shots.map((s) => s.name), missing: ids.filter((id) => !shots.some((s) => s.id === id)) };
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
    // the keys either side, faint (onion skins)
    // (each drawn on a sheet of its own, tinted, then laid down faint: blue the key before, pink the key after)
    if (this.onion && this.mode === 'still' && this.move?.keys?.length) {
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
    const m = this.mode === 'still' && this.stillMob ? this.stillMob : this.m;
    this.view = m;
    const t = this.mode === 'still' && this.stillMob ? this.stillMob._t : this.t;
    nextFrame();
    ctx.save();
    drawMonster(ctx, m, m === this.m ? 0 : 0, 0, t, t);
    ctx.restore();
    // where the parts are now, in the stage's units (from the canvas, where the rig told them)
    const k = S.k();
    this.joints = (this.seenAt ?? []).map((j) => ({ ...j, x: v.x + j.cx / k, y: v.y + j.cy / k }));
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
    // (a key picked: what's held is written into it)
    if (this.move && this.key != null) {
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
    const apply = (state) => {
      this.move = copy(state);
      this.dirty = true;
      if (this.key != null && !this.move?.keys?.[this.key]) this.key = null;
      if (this.mode === 'still') this.refreshStill();
      S.redraw();
      if (S.open === 'anim') S.refreshPanel();
    };
    S.history.record({ label, merge, do: () => apply(after), undo: () => apply(before) });
    this.dirty = true;
  },
  editMove(S, label, fn) {
    const before = copy(this.move);
    // (the picked key stays picked, wherever its time puts it among the others)
    const sel = this.key != null ? this.move.keys[this.key] : null;
    fn(this.move);
    this.move.keys.sort((p, q) => p.t - q.t);
    if (sel) this.key = this.move.keys.includes(sel) ? this.move.keys.indexOf(sel) : null;
    this.recordMove(S, label, before);
    if (this.mode === 'still') this.refreshStill();
    S.refreshPanel();
    S.redraw();
  },
  newMove(S, name) {
    name = String(name ?? '').trim().replace(/\s+/g, '_');
    if (!name) return;
    const before = copy(this.move);
    this.move = { len: 1.2, loop: false, keys: [] };
    this.moveName = name;
    this.key = null;
    this.cursor = 0;
    this.recordMove(S, `New move ${name}`, before);
    S.refreshPanel();
  },
  keyHere(S) {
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
    const k = this.move.keys[i];
    this.cursor = k.t;
    this.pins = new Map(Object.entries(k.ch ?? {}));
    this.mode = 'still';
    this.refreshStill();
    S.refreshPanel();
    S.redraw();
  },
  refreshStill() {
    this.stillMob = this.stillAt(this.cursor);
    const keys = this.move?.keys ?? [];
    const prev = [...keys].reverse().find((k) => k.t < this.cursor - 0.005);
    const next = keys.find((k) => k.t > this.cursor + 0.005);
    this.ghostPrev = this.onion && prev ? this.stillAt(prev.t) : null;
    this.ghostNext = this.onion && next ? this.stillAt(next.t) : null;
  },
  // A monster's moves written out (its file gone when it has none left), and the list of them all.
  async writeMoves(S, id, all) {
    const r = Object.keys(all).length
      ? await S.api.save(`src/data/moves/${id}.js`, `// ${MOBS[id]?.name ?? id}'s moves made in Tengu Studio's animation editor (docs/studio.md, "Animation"): channel\n// goals keyed in time, played through its rig's springs (render/mobs/rig.js). The studio writes this file.\nexport default ${block(all, '  ')};\n`)
      : await S.api.remove(`src/data/moves/${id}.js`);
    if (!r.ok) return S.log(`Couldn't write the moves: ${r.why}`, 'err'), null;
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
    S.log(`Saved ${MOBS[id]?.name ?? id}'s move "${this.moveName}" (${this.move.keys.length} keys, ${r.bytes} bytes).`, 'ok');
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
    this.mode = 'live';
    this.dirty = false;
    this.sureMove = false;
    S.history.clear();
    S.refreshPanel();
  },
  keys: [
    { key: 'Enter', label: 'Play / pause (Animation)', run: (S) => {
      const A = S.plugins.find((p) => p.id === 'anim');
      if (S.open !== 'anim') return;
      A.playing = !A.playing;
      if (A.playing && A.mode === 'still') A.mode = A.move ? 'move' : 'live';
      S.refreshPanel();
    } },
    { key: 'k', label: 'Key what is held, here (Animation)', run: (S) => S.open === 'anim' && S.plugins.find((p) => p.id === 'anim').keyHere(S) },
    { key: 's', ctrl: true, label: 'Save the move (Animation)', run: (S) => S.open === 'anim' && S.plugins.find((p) => p.id === 'anim').save(S) },
    ...[['ArrowLeft', -1], ['ArrowRight', 1]].map(([key, dir]) => ({ key, label: `A frame ${dir < 0 ? 'back' : 'on'} (Animation)`, run: (S) => {
      const A = S.plugins.find((p) => p.id === 'anim');
      if (S.open !== 'anim') return;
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
    const m = freshMob(MOBS[this.mobId], 0);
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
    // (a remembered pick it can't open, such as a blank base from the removed control rigs: back to Nightquill)
    if (!this.m) this.pick(S, 'nightquill');
    const def = MOBS[this.mobId];
    const mobs = Object.entries(MOBS).filter(([, d]) => rigged(d)).map(([id, d]) => ({ value: id, label: d.name ?? id, group: d.boss ? 'Bosses' : 'Monsters' }));
    el.append(
      section('Who', [
        picker('Rig', mobs, () => this.mobId, (v) => (this.pick(S, v), S.fit(), S.refreshPanel())),
        facts([['Parts', String(this.spec?.parts?.length ?? '?')], ['Channels', String(Object.keys(this.chans).filter((k) => !k.startsWith('_')).length)], ['Its moves made here', String(Object.keys(MOVES[this.mobId] ?? {}).length)]]),
        h('div', { class: 'chips' }, STATES.map(([s, label]) => h('span', { class: 'chip' + (this.state === s && this.mode === 'live' ? ' on' : ''), onClick: () => ((this.state = s), (this.mode = 'live'), (this.playing = true), (this.m.dying = 0), S.refreshPanel()) }, label))),
        buttons(
          button(this.playing ? 'Pause (Enter)' : 'Play (Enter)', () => ((this.playing = !this.playing), this.playing && this.mode === 'still' && (this.mode = this.move ? 'move' : 'live'), S.refreshPanel())),
          button(this.m.dir < 0 ? 'Facing left' : 'Facing right', () => ((this.m.dir = -this.m.dir), (this.m.heading = this.m.dir), S.refreshPanel(), S.redraw())),
        ),
        slider('Speed', { min: 0.1, max: 2, step: 0.05, get: () => this.speed, set: (v) => (this.speed = v), fmt: (v) => `${Math.round(v * 100)}%` }),
        text('Its own move', { get: () => '', set: (v) => v && ((this.m.act = { name: v, at: this.t }), (this.mode = 'live')), placeholder: 'e.g. jump, dodge, cheer (bases)', hint: 'Plays a move the rig has in its code (m.act): the blank bases have jump, dash, dodge, block, hurt, knockdown, cheer and every attack.' }),
        toggle('Skeleton (click a joint to pick its part, drag to turn it)', () => this.skeleton, (v) => ((this.skeleton = v), S.store.set('anim:skel', v), S.redraw())),
      ], { id: 'anim-who' }),
    );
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
        S.history.clear();
        S.refreshPanel();
      }, { search: false }),
      text('New move', { get: () => '', set: (v) => this.newMove(S, v), placeholder: 'its name, then Enter' }),
    );
    if (mv) {
      kids.push(
        slider('Length', { min: 0.2, max: 8, step: 0.05, get: () => mv.len ?? 1, set: (v) => this.editMove(S, 'Length', (m) => (m.len = v)), fmt: (v) => `${v.toFixed(2)} s` }),
        toggle('Loops', () => Boolean(mv.loop), (v) => this.editMove(S, 'Loops', (m) => (m.loop = v || undefined))),
        this.timeline(S),
        buttons(
          button('Play it', () => ((this.mode = 'move'), (this.playing = true), (this.m.dataMove = null), S.refreshPanel())),
          button('Key what is held here (K)', () => this.keyHere(S), { kind: 'main' }),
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
      );
      const k = this.key != null ? mv.keys[this.key] : null;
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
    kids.push(note('Hold channels (sliders, or drag a joint), then Key them at the cursor. A key picked shows its pose; what you change goes into it. Keys go through the rig\'s own springs, so a move keeps its weight.'));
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
};
