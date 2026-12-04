// The body pop check (2026-12-04, the player: "the teleport issue it's still there in some skills
// find out why so it doesn't happen again"). Plays AI duels in node and draws both fighters every
// frame onto a recording canvas (every point the drawing puts down, through its own moves, turns
// and scales), then compares where her drawn body sits frame to frame: the middle of what was
// drawn. A real move carries her a few px a frame (a launch or a dash up to ~25); a pop is a frame
// that jumps much further than the frames either side of it. jumpcheck.mjs guards the hand and the
// sword's point across pose changes; this guards the whole body, in every state the duel draws.
//   node tools/popcheck.mjs [duels=6]          the pops, worst first, with what she was doing
//   node tools/popcheck.mjs [duels] --json     as numbers (tests/pops.test.js)
import './arena.mjs';
import { createDuel, tickDuel } from '../src/world/duel.js';
import { createBrain, think } from '../src/world/duelbrain.js';
import { drawDuelFoe } from '../src/render/duel.js';
import { playerPose } from '../src/render/scene.js';
import { HEAD_POSE } from '../src/render/gacha.js';
import { balanceChar } from './balance.mjs';

const TICK = 1 / 60;
// How far (px) her drawn middle may move in one frame beyond what the frames either side of it
// move: past both of POP.px and POP.k times their speed, it's a pop.
export const POP = { px: 14, k: 2.5 };

// (A DOMMatrix's 2D part: what the hero's head pose keeps and multiplies.)
class Mat {
  constructor(a = 1, b = 0, c = 0, d = 1, e = 0, f = 0) { Object.assign(this, { a, b, c, d, e, f }); }
  multiply(o) { const { a, b, c, d, e, f } = this; return new Mat(a * o.a + c * o.b, b * o.a + d * o.b, a * o.c + c * o.d, b * o.c + d * o.d, a * o.e + c * o.f + e, b * o.e + d * o.f + f); }
  inverse() { const { a, b, c, d, e, f } = this; const k = a * d - b * c || 1; return new Mat(d / k, -b / k, -c / k, a / k, (c * f - d * e) / k, (b * e - a * f) / k); }
  transformPoint(p) { return { x: this.a * p.x + this.c * p.y + this.e, y: this.b * p.x + this.d * p.y + this.f }; }
}
globalThis.DOMMatrix ??= Mat;
// A canvas that draws nothing and keeps the points put down on it, in screen space.
export function recorder() {
  let m = [1, 0, 0, 1, 0, 0];
  const stack = [];
  const pts = [];
  const put = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    pts.push([m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
  };
  const mul = (a, b, c, d, e, f) => {
    m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
  };
  const grad = { addColorStop() {} };
  const own = {
    save: () => stack.push(m.slice()),
    restore: () => { m = stack.pop() ?? m; },
    translate: (x, y) => mul(1, 0, 0, 1, x, y),
    rotate: (a) => mul(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0),
    scale: (x, y) => mul(x, 0, 0, y, 0, 0),
    transform: (a, b, c, d, e, f) => mul(a, b, c, d, e, f),
    setTransform: (a, b, c, d, e, f) => { if (typeof a === 'object') m = [a.a, a.b, a.c, a.d, a.e, a.f]; else m = [a, b, c, d, e, f]; },
    resetTransform: () => { m = [1, 0, 0, 1, 0, 0]; },
    getTransform: () => new Mat(...m),
    moveTo: put, lineTo: put,
    quadraticCurveTo: (a, b, x, y) => put(x, y),
    bezierCurveTo: (a, b, c, d, x, y) => put(x, y),
    arc: (x, y) => put(x, y), ellipse: (x, y) => put(x, y), arcTo: (a, b, x, y) => put(x, y),
    rect: (x, y, w, h) => { put(x, y); put(x + w, y + h); },
    fillRect: (x, y, w, h) => { put(x, y); put(x + w, y + h); },
    roundRect: (x, y, w, h) => { put(x, y); put(x + w, y + h); },
    drawImage: (img, ...a) => { const [x, y, w, h] = a.length >= 8 ? a.slice(4) : a; put(x, y); put(x + (w ?? img?.width ?? 0), y + (h ?? img?.height ?? 0)); },
    createLinearGradient: () => grad, createRadialGradient: () => grad, createConicGradient: () => grad, createPattern: () => null,
    measureText: (t) => ({ width: String(t).length * 6 }),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }),
    isPointInPath: () => false,
    canvas: { width: 960, height: 420 },
  };
  const ctx = new Proxy(own, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' && /^[a-z]/.test(k) && !/Style|Width|Alpha|Operation|font|filter|line|text|image|shadow|direction|letter|word|miter/.test(k) ? () => {} : o[k]), set: (o, k, v) => ((o[k] = v), true) });
  return { ctx, pts, reset: () => { pts.length = 0; m = [1, 0, 0, 1, 0, 0]; stack.length = 0; } };
}
// (Off-screen canvases the drawing makes for its caches: blank ones that draw nothing.)
const blank = () => { const r = recorder(); return { width: 1, height: 1, getContext: () => r.ctx, toDataURL: () => '' }; };
globalThis.ImageData ??= class { constructor(d, w, h) { Object.assign(this, { data: d, width: w, height: h }); } };
globalThis.document ??= { createElement: () => blank() };
globalThis.OffscreenCanvas ??= class { constructor(w, h) { Object.assign(this, blank(), { width: w, height: h }); } };

// The middle of what was drawn: the median of the points (so a sword's point or a swirl swinging
// wide doesn't drag it).
function middle(pts) {
  if (!pts.length) return null;
  const med = (i) => { const v = pts.map((p) => p[i]).sort((a, b) => a - b); return v[v.length >> 1]; };
  return [med(0), med(1)];
}

// Her chest as drawn, on screen: the body point the hero drawing leaves for looks fixed to her
// (render/gacha.js HEAD_POSE), through whatever turn or lean she was drawn under. Her middle,
// where a teleport shows: a blade or a limb swinging wide doesn't move it.
function chest() {
  if (!HEAD_POSE.body || !HEAD_POSE.outer) return null;
  const [x, y] = HEAD_POSE.body(15.5, 32);
  const q = HEAD_POSE.outer.transformPoint({ x, y });
  return [q.x, q.y];
}

export function runPops(duels = 6, seed0 = 1) {
  const pops = [];
  let frames = 0;
  const rnd = Math.random;
  for (let s = 0; s < duels; s++) {
    const seed = seed0 + s;
    // (The same duel every time: the effects' own dice too.)
    let q = seed * 7919 + 1;
    Math.random = () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646;
    const d = createDuel(balanceChar('warrior', 50), balanceChar('warrior', 50), 'zz_duel');
    const bs = [createBrain(d, 0, { seed: seed * 2 }), createBrain(d, 1, { seed: seed * 2 + 1 })];
    const W = [d.a, d.b];
    const rec = recorder();
    const hist = [[], []];
    const fx = { list: [] };
    for (let i = 0; i < 60 * 400 && d.phase !== 'over'; i++) {
      tickDuel(d, TICK, think(bs[0], TICK), think(bs[1], TICK));
      fx.list.length = 0;
      for (const k of [0, 1]) {
        const w = W[k];
        rec.reset();
        HEAD_POSE.body = null;
        drawDuelFoe(rec.ctx, w, { x: 0, y: 0 }, d.t, playerPose, fx);
        const c = chest() ?? middle(rec.pts);
        const h = hist[k];
        h.push({ c, i, phase: d.phase, what: whatOf(w), x: w.body.x, y: w.body.y });
        if (h.length > 4) h.shift();
        frames += 1;
        // The frame before last against its neighbours: a jump there that neither side matches.
        if (h.length < 4 || d.phase === 'intro') continue;
        const [a, b2, c2, e] = h;
        if (!a.c || !b2.c || !c2.c || !e.c) continue;
        const dist = (p, q) => Math.hypot(p.c[0] - q.c[0], p.c[1] - q.c[1]);
        const jump = dist(b2, c2);
        const around = Math.max(dist(a, b2), dist(c2, e), 1);
        if (jump > POP.px && jump > POP.k * around) pops.push({ seed, frame: c2.i, side: k, jump: +jump.toFixed(1), around: +around.toFixed(1), from: b2.what, to: c2.what, bodyMove: +Math.hypot(c2.x - b2.x, c2.y - b2.y).toFixed(1), kind: kindOf(b2, c2) });
      }
    }
  }
  Math.random = rnd;
  return { pops: pops.sort((p, q) => q.jump - p.jump), frames };
}
// What changed across the pop: her body itself moving (the world), her turning, or the drawing
// switching from one state to another.
function kindOf(p, q) {
  const body = Math.hypot(q.x - p.x, q.y - p.y);
  if (body >= 0.6 * Math.hypot(q.c[0] - p.c[0], q.c[1] - p.c[1])) return `body jump (${tag(p.what)} > ${tag(q.what)})`;
  const turned = / L$/.test(p.what) !== / L$/.test(q.what);
  if (turned) return `turned in ${tag(p.what)}`;
  if (tag(p.what) !== tag(q.what)) return `${tag(p.what)} > ${tag(q.what)}`;
  return `inside ${tag(p.what)}`;
}
// (The state without the move's name, the side or the air: what the drawing switches on.)
const tag = (w) => w.replace(/ ?step:\S+/, '').replace(/ (L|air)\b/g, '').replace(/ guard/, '').trim() || 'idle';
// What she was doing that frame, in short.
export function whatOf(w) {
  const r = w.reel;
  const m = w.duelFoe?.foeMob;
  const bits = [];
  if (r) bits.push(`reel:${r.kind}${m?.flat ? ':flat' : ''}${r.laid ? ':laid' : ''}`);
  if (w.grab) bits.push(`grab:${w.grab.phase}`);
  if (m?.held) bits.push('held');
  if (w.pose) bits.push(`pose:${w.pose.kind ?? w.pose}`);
  if (w.stepKey) bits.push(`step:${w.stepKey}`);
  if (w.dodge) bits.push('dodge');
  if (w.guard) bits.push('guard');
  if (!w.body.onGround) bits.push('air');
  if (w.body.facing < 0) bits.push('L');
  return bits.join(' ') || 'idle';
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('popcheck.mjs')) {
  const n = Number(process.argv.find((v) => /^\d+$/.test(v)) ?? 6);
  const r = runPops(n);
  if (process.argv.includes('--json')) console.log(JSON.stringify(r));
  else {
    console.log(`${r.frames} fighter-frames, ${r.pops.length} pops`);
    const by = {};
    for (const p of r.pops) (by[p.kind] ??= []).push(p);
    for (const [k, v] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) console.log(`${String(v.length).padStart(4)}  worst ${v[0].jump}px  ${k}   e.g. seed ${v[0].seed} f${v[0].frame} side ${v[0].side} (${v[0].from} -> ${v[0].to})`);
    if (process.argv.includes('--each')) for (const p of r.pops.slice(0, 40)) console.log(`${p.jump}px (around ${p.around}, body ${p.bodyMove})  seed ${p.seed} f${p.frame} side ${p.side}:  ${p.from}  ->  ${p.to}`);
  }
}
