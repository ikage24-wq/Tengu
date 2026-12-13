// The live speed kit (2026-12-13): three tools for the game running in the live pane, for speed work done by hand.
// Load it in any page of the game served on this PC (the field stage, the game itself):
//   const L = await import('/tools/studio/live.js');
//
//   await L.slow(() => go('peak', 'start'))   what is slow right now: runs the action (or pass seconds to just watch),
//   await L.slow(3)                            and names the functions and files the time went to, the long frames, and
//                                              the scene's own steps. Needs the page served with the header
//                                              "Document-Policy: js-profiling" (the studio server and the pane's
//                                              "tengu" server send it); without it, only frames and steps.
//   await L.slow(fn, { of: 'getImageData' })   ... and who calls that function (the three above it).
//   await L.ab('name')                         before and after, live: flips globalThis.__ab.name off, on, off, on
//                                              (2.5 s each) and gives the scene's steps both ways. The code under test
//                                              reads the switch for the try: `if (globalThis.__ab?.name) ...`; take the
//                                              switch out again before the commit.
//   await L.sweep()                            the whole map: stands the hero at spots all over the map she is in and
//   await L.sweep({ map: 'starfall' })         times each one; the worst places, the best, and the map's average. One
//                                              spot never tells a tall map's speed (the off-screen monsters lesson).
// Nothing here changes the game or its saves; the sweep moves the stage's hero about (use a stage page, not File 1).
const FT = () => globalThis.__frameTimes;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const round = (v, d = 2) => +v.toFixed(d);

// The scene's own steps (core/frametimes.js), averaged since the last reset: { back, mobs, hero, ... , all }.
export function steps() {
  const s = FT()?.summary() ?? {};
  const out = {};
  let all = 0;
  for (const [k, v] of Object.entries(s)) {
    if (!k.startsWith('draw:')) continue;
    out[k.slice(5)] = round(v.avg);
    all += v.avg;
  }
  out.all = round(all);
  return out;
}

// Every frame's length while `run` is awaited.
async function frames(run) {
  const list = [];
  list.ends = [];
  let on = true;
  let last = performance.now();
  const tick = () => {
    const now = performance.now();
    list.push(now - last);
    list.ends.push(now);
    last = now;
    if (on) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  await run();
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  on = false;
  return list;
}

export async function slow(action = 2, { top = 14, settle = 0.6, of = null } = {}) {
  let prof = null;
  let why = null;
  try {
    prof = new globalThis.Profiler({ sampleInterval: 1, maxBufferSize: 200000 });
  } catch (e) {
    why = globalThis.Profiler ? String(e.message ?? e) : 'this browser has no profiler';
  }
  FT()?.reset();
  const t0 = performance.now();
  const list = await frames(async () => {
    if (typeof action === 'function') {
      await action();
      await sleep(settle * 1000);
    } else await sleep(action * 1000);
  });
  const total = performance.now() - t0;
  const out = { ms: Math.round(total), frames: list.length, worstFrame: Math.round(Math.max(...list)), over50: list.filter((f) => f > 50).length, longFrames: list.map((f, i) => [i, Math.round(f)]).filter(([, f]) => f > 33).slice(0, 12), steps: steps() };
  if (!prof) return { ...out, profile: `none: ${why}` };
  const trace = await prof.stop();
  const fnOf = (id) => {
    const f = trace.frames[id];
    const file = f.resourceId != null ? trace.resources[f.resourceId].replace(/^.*?\/\/[^/]+\//, '').replace(/\?.*$/, '') : '(browser)';
    return { name: f.name || '(anonymous)', file, line: f.line };
  };
  const self = new Map();
  const whole = new Map();
  const files = new Map();
  const callers = new Map();
  // (the worst frame alone: what it was doing, by function and by the nearest game function above a browser call)
  const wi = list.indexOf(Math.max(...list));
  const [w0, w1] = [list.ends[wi] - list[wi], list.ends[wi]];
  const worst = new Map();
  let busy = 0;
  for (let i = 0; i < trace.samples.length; i++) {
    const s = trace.samples[i];
    if (s.stackId == null) continue;
    const dt = i + 1 < trace.samples.length ? trace.samples[i + 1].timestamp - s.timestamp : 1;
    if (dt > 50) continue;
    busy += dt;
    const seen = new Set();
    let first = true;
    const chain = [];
    for (let id = s.stackId; id != null; id = trace.stacks[id].parentId) {
      const f = fnOf(trace.stacks[id].frameId);
      const key = `${f.name}  ${f.file}:${f.line ?? ''}`;
      chain.push(`${f.name} ${f.file.split('/').slice(-2).join('/')}:${f.line ?? ''}`);
      if (first) {
        self.set(key, (self.get(key) ?? 0) + dt);
        files.set(f.file, (files.get(f.file) ?? 0) + dt);
        first = false;
      }
      if (!seen.has(key)) whole.set(key, (whole.get(key) ?? 0) + dt);
      seen.add(key);
    }
    if (s.timestamp >= w0 && s.timestamp <= w1) {
      const k = chain[0].includes('(browser)') ? `${chain[0].split(' ')[0]}  <  ${chain.slice(1).find((c) => !c.includes('(browser)')) ?? '?'}` : chain[0];
      worst.set(k, (worst.get(k) ?? 0) + dt);
    }
    // (who calls `of`: the three functions above it, nearest first)
    if (of && chain[0].startsWith(`${of} `)) {
      const k = chain.slice(1, 4).join('  <  ');
      callers.set(k, (callers.get(k) ?? 0) + dt);
    }
  }
  const rank = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, top).map(([k, v]) => `${Math.round(v)} ms  ${k}`);
  return { ...out, scriptMs: Math.round(busy), files: rank(files), self: rank(self), inside: rank(whole), worstFrameWas: [`${Math.round(list[wi])} ms long; script ${Math.round([...worst.values()].reduce((p, q) => p + q, 0))} ms, the rest is the browser's own work (building and showing pictures drawn for the first time, or tidying memory)`, ...rank(worst)], ...(of ? { callers: rank(callers) } : {}) };
}

export async function ab(name, { secs = 2.5, rounds = 2 } = {}) {
  const sw = (globalThis.__ab ??= {});
  const off = [];
  const on = [];
  const one = async (v) => {
    sw[name] = v;
    await sleep(150);
    FT()?.reset();
    const list = await frames(() => sleep(secs * 1000));
    return { ...steps(), fps: round(1000 / (list.reduce((a, b) => a + b, 0) / list.length), 1) };
  };
  for (let r = 0; r < rounds; r++) {
    off.push(await one(false));
    on.push(await one(true));
  }
  sw[name] = false;
  const mean = (rows) => Object.fromEntries(Object.keys(rows[0]).map((k) => [k, round(rows.reduce((a, r) => a + r[k], 0) / rows.length)]));
  const a = mean(off);
  const b = mean(on);
  const change = Object.fromEntries(Object.keys(a).filter((k) => Math.max(a[k], b[k]) >= 0.3).map((k) => [k, `${a[k]} -> ${b[k]} (${a[k] ? Math.round((b[k] / a[k] - 1) * 100) : 0}%)`]));
  return { name, rounds, off, on, change };
}

export async function sweep({ map = null, cols = 5, rows = 4, secs = 0.8, portal = null } = {}) {
  const W = globalThis.W ?? globalThis.__tengu?.world;
  if (!W) throw new Error('No world on this page: open a stage page (tools/field-stage.html) or the game.');
  if (map && W.map.id !== map) {
    if (!globalThis.go) throw new Error('This page cannot change maps: open the field stage on that map.');
    globalThis.go(map, portal ?? W.map.portals?.[0]?.id ?? 'start');
    await sleep(1200);
  }
  const mp = W.map;
  const b = W.body;
  const home = [b.x, b.y];
  // Places to stand: the ground under walking monsters and the doors, one nearest each cell of a grid over the map.
  const ground = [...W.mobs.filter((m) => !m.def.fly && !m.def.boss).map((m) => [m.x, m.y]), ...(mp.portals ?? []).map((p) => [p.x, p.y])];
  const spots = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const gx = (mp.width * (c + 0.5)) / cols;
    const gy = (mp.height * (r + 0.5)) / rows;
    const near = ground.map((g) => [g, Math.hypot(g[0] - gx, (g[1] - gy) * 1.5)]).sort((p, q) => p[1] - q[1])[0];
    if (near && near[1] < Math.max(mp.width / cols, mp.height / rows) && !spots.some((s) => s[0] === near[0][0] && s[1] === near[0][1])) spots.push(near[0]);
  }
  const out = [];
  for (const [x, y] of spots) {
    b.x = x;
    b.y = y - 2;
    b.vx = 0;
    b.vy = 0;
    await sleep(700);
    FT()?.reset();
    const list = await frames(() => sleep(secs * 1000));
    const s = steps();
    out.push({ at: [Math.round(x), Math.round(y)], fps: round(1000 / (list.reduce((p, q) => p + q, 0) / list.length), 1), worstFrame: Math.round(Math.max(...list)), draw: s.all, mobs: s.mobs ?? 0, back: s.back ?? 0 });
  }
  [b.x, b.y] = home;
  out.sort((p, q) => q.draw - p.draw);
  const avg = (k) => round(out.reduce((a, r) => a + r[k], 0) / Math.max(1, out.length));
  return { map: mp.id, size: [mp.width, mp.height], spots: out.length, average: { draw: avg('draw'), mobs: avg('mobs'), back: avg('back'), fps: avg('fps') }, worst: out.slice(0, 4), best: out.slice(-2) };
}
