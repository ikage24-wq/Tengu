// The timed speed check's sums (tools/studio/speedtime.cjs), apart from the game window so they can be tested:
// where the time went, from a processor profile, and a run against the saved baseline.

// Where the drawing's time goes, from a processor profile: each sample's own function, grouped by the part of the
// game its file belongs to (render/<folder> or the file itself), plus the browser's own work.
function breakdown(profile) {
  const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
  const counts = new Map();
  for (const id of profile.samples) counts.set(id, (counts.get(id) ?? 0) + 1);
  const byPart = new Map();
  for (const [id, c] of counts) {
    const f = nodes.get(id).callFrame;
    const url = (f.url || '').replace(/^app:\/\/tengu\//, '');
    let part;
    if (f.functionName === '(idle)') continue;
    if (f.functionName === '(garbage collector)') part = '(memory clean-up)';
    else if (f.functionName === '(program)' || !url) part = '(browser: painting and the rest)';
    else {
      const m = url.match(/^src\/(render|ui|world|core|audio|net)\/([^/]+?)(\.js)?(\/|$)/);
      part = m ? `${m[1]}/${m[2]}` : url;
    }
    byPart.set(part, (byPart.get(part) ?? 0) + c);
  }
  // (Shares of the time the page was busy: waiting for the next frame isn't counted.)
  const total = [...byPart.values()].reduce((a, b) => a + b, 0) || 1;
  return [...byPart].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([name, c]) => [name, +((100 * c) / total).toFixed(1)]);
}

// Before and after, place by place, against the saved baseline.
function compare(now, base) {
  const lines = [];
  for (const m of Object.keys(now.machines)) {
    const b = base.machines?.[m];
    if (!b) continue;
    for (const [place, r] of Object.entries(now.machines[m].places)) {
      const o = b.places?.[place];
      if (!o) continue;
      const d = (k) => `${o[k]} -> ${r[k]}`;
      // (The PC's reference work took a fifth longer or shorter than at the baseline: the PC was busier or freer, and
      // the frames say as much about that as about the game.)
      const busy = o.referenceMs && r.referenceMs && Math.abs(r.referenceMs / o.referenceMs - 1) > 0.2 ? ` (PC ${r.referenceMs > o.referenceMs ? 'busier' : 'freer'} than at the baseline: reference ${d('referenceMs')} ms)` : '';
      lines.push(`${m} ${place}: frames/s ${d('fps')}, slowest 1% ${d('p99')} ms, drawing ${o.parts.draw?.avg} -> ${r.parts.draw?.avg} ms, first second worst ${o.arrived.firstSecondWorstMs} -> ${r.arrived.firstSecondWorstMs} ms${busy}`);
    }
  }
  return lines;
}

module.exports = { breakdown, compare };
