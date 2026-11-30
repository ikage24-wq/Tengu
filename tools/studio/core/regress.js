// Regression alarms (docs/studio.md, "Generators"): a whole-game run (the audit, the stuck finder, the picture
// guard) set against the run before it, so only what changed is raised: what's new since then (an alarm), what's
// gone (fixed, or moved). Each run's results are kept as JSON in the outbox beside its report; the newest earlier
// one is the one compared with. Pure, but for `latestBefore` (it reads the outbox).

// The newest earlier run's results in `dir` (files named `<prefix>-<stamp>.json`), not counting `not`.
export async function latestBefore(S, dir, prefix, not = null) {
  const r = await S.api.outls(dir);
  const files = (r.files ?? []).map((f) => f.name).filter((n) => n.startsWith(`${prefix}-`) && n.endsWith('.json') && n !== not).sort();
  const last = files[files.length - 1];
  if (!last) return null;
  try {
    const res = await fetch(S.api.outUrl(`${dir}/${last}`), { cache: 'no-store' });
    return res.ok ? { file: last, data: await res.json() } : null;
  } catch {
    return null;
  }
}

// What's in one run and not the other, by a key per thing found: { appeared: [{ map, what }], gone: [...] }.
function diff(prevKeys, nowKeys) {
  const appeared = [];
  const gone = [];
  for (const [k, v] of nowKeys) if (!prevKeys.has(k)) appeared.push(v);
  for (const [k, v] of prevKeys) if (!nowKeys.has(k)) gone.push(v);
  return { appeared, gone };
}

// The stuck finder's every-map runs: spots rounded to 60 px, floors by their ends, so a wanderer's luck moving a
// spot a little isn't an alarm.
const r60 = (v) => Math.round(v / 60) * 60;
function stuckKeys(run) {
  const out = new Map();
  for (const rep of run?.reports ?? []) {
    const m = rep.map;
    if (rep.error) out.set(`${m}|error`, { map: m, what: `couldn't be wandered: ${rep.error}` });
    for (const s of rep.stuck ?? []) out.set(`${m}|stuck|${r60(s.x)},${r60(s.y)}`, { map: m, what: `wanderers get stuck at ${r60(s.x)}, ${r60(s.y)}` });
    for (const s of rep.falls ?? []) out.set(`${m}|fall|${r60(s.x)},${r60(s.y)}`, { map: m, what: `wanderers fall out of the world at ${r60(s.x)}, ${r60(s.y)}` });
    for (const f of rep.never ?? []) out.set(`${m}|never|${r60(f.x1)}-${r60(f.x2)}@${r60(f.y)}`, { map: m, what: `nobody reaches the floor ${f.x1} to ${f.x2} at ${f.y}` });
  }
  return out;
}
export function compareStuck(prev, now) {
  return diff(stuckKeys(prev), stuckKeys(now));
}

// The audit: every map's findings that aren't notes, by check and words.
function auditKeys(run) {
  const out = new Map();
  for (const row of run?.rows ?? []) for (const f of row.findings ?? []) if (f.sev !== 'info') out.set(`${row.id}|${f.check}|${f.msg}`, { map: row.id, what: `${f.sev === 'bad' ? 'broken' : 'to look at'}: ${f.msg}` });
  return out;
}
export function compareAudit(prev, now) {
  return diff(auditKeys(prev), auditKeys(now));
}

// The picture guard: maps whose picture changed against the baseline (core/guard.js), each run's list of them.
function guardKeys(run) {
  const out = new Map();
  for (const c of run?.changed ?? []) out.set(`${c.map}|picture`, { map: c.map, what: `its picture changed (${c.share}% of it)` });
  return out;
}
export function compareGuard(prev, now) {
  return diff(guardKeys(prev), guardKeys(now));
}

// An alarms report: only what changed, by kind, in plain words (markdown).
export function alarmsText(parts, names = {}) {
  const lines = [`# What changed since the last run (${new Date().toLocaleString()})`, ''];
  let any = false;
  for (const [title, d, since] of parts) {
    if (!d) continue;
    lines.push(`## ${title}${since ? ` (against ${since})` : ' (no earlier run to compare with)'}`, '');
    if (!d.appeared.length && !d.gone.length) lines.push('Nothing changed.', '');
    if (d.appeared.length) {
      any = true;
      lines.push('**New:**', '', ...d.appeared.map((a) => `- ${names[a.map] ?? a.map}: ${a.what}`), '');
    }
    if (d.gone.length) lines.push('**Gone:**', '', ...d.gone.map((a) => `- ${names[a.map] ?? a.map}: ${a.what}`), '');
  }
  if (!any) lines.splice(2, 0, 'No new problems.', '');
  return lines.join('\n');
}
