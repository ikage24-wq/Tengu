// What changed today, in plain words (docs/studio.md, "What changed"): the day's commits (their titles and what
// they say), the changes put up for review with their before and after pictures and the player's answers, and the
// notes fixed, as one page to read on any screen.
//   node tools/studio/today.mjs [YYYY-MM-DD]     (today by default)
// Writes <outbox>/studio/today/<date>.html (open it in a browser, or send it) and prints a short summary.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const day = process.argv[2] ?? new Date().toISOString().slice(0, 10);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const git = (...a) => {
  try {
    return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
};
// the day's commits: title and body (the co-author line left out)
const raw = git('log', `--since=${day} 00:00`, `--until=${day} 23:59`, '--format=%x1e%h%x1f%ad%x1f%s%x1f%b', '--date=format:%H:%M');
const commits = raw.split('\x1e').filter((x) => x.trim()).map((x) => {
  const [hash, time, title, body] = x.split('\x1f');
  return { hash, time, title, body: (body ?? '').split('\n').filter((l) => l.trim() && !/^Co-Authored-By/i.test(l)).join(' ').replace(/\s+/g, ' ').trim() };
}).reverse();
const readDir = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(dir, f), 'utf8'))) : []);
const reviews = readDir(path.join(OUT, 'studio', 'reviews')).filter((c) => String(c.at).startsWith(day));
const fixed = readDir(path.join(OUT, 'studio', 'notes')).filter((n) => n.state === 'done' && String(n.at).slice(0, 10) <= day);

const rel = (p) => (p ? '../../' + p : '');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>What changed ${day}</title>
<style>body{margin:0;font:600 15px/1.5 Nunito,'Segoe UI',sans-serif;color:#4a3a6a;background:#f6f0ff}main{max-width:760px;margin:0 auto;padding:20px 16px 60px}h1{font-size:24px;color:#8f7ad8;margin:6px 0 14px}h2{font-size:18px;color:#e26a9f;margin:26px 0 8px}.c{background:#fff;border-radius:18px;padding:12px 14px;margin:10px 0;box-shadow:0 3px 0 #e6dcf8}.t{font-weight:900}.m{color:#8a7aa8;font-size:13px}.ba{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.ba img{width:100%;border-radius:10px;background:#1b1424}.v{display:inline-block;border-radius:10px;padding:1px 8px;font-size:13px}.yes{background:#d8f7e8;color:#1f6b52}.no{background:#ffdbe4;color:#a02a45}.wait{background:#f3ecff;color:#8f7ad8}</style></head><body><main>
<h1>What changed on ${esc(day)}</h1>
<p class="m">${commits.length} change${commits.length === 1 ? '' : 's'} saved, ${reviews.length} put up for review, ${fixed.length} of your notes fixed.</p>
<h2>Changes</h2>
${commits.length ? commits.map((c) => `<div class="c"><div class="t">${esc(c.title)}</div><div class="m">${esc(c.time)}</div><div>${esc(c.body)}</div></div>`).join('\n') : '<p class="m">Nothing saved this day.</p>'}
${reviews.length ? `<h2>For your review</h2>${reviews.map((r) => `<div class="c"><div class="t">${esc(r.title)} <span class="v ${r.verdict === 'yes' ? 'yes' : r.verdict === 'no' ? 'no' : 'wait'}">${r.verdict === 'yes' ? '👍 you liked it' : r.verdict === 'no' ? '👎 not yet' : 'waiting for you'}</span></div><div>${esc(r.said)}</div>${r.comment ? `<div class="m">Your comment: ${esc(r.comment)}</div>` : ''}<div class="ba">${r.before ? `<img src="${rel(r.before)}" alt="before">` : ''}${r.after ? `<img src="${rel(r.after)}" alt="after">` : ''}</div></div>`).join('\n')}` : ''}
${fixed.length ? `<h2>Your notes, fixed</h2>${fixed.map((n) => `<div class="c"><div class="t">${esc(n.text)}</div><div class="m">${esc(n.mapName ?? n.map)}</div>${n.after ? `<div class="ba"><img src="${rel(n.picture)}" alt="when you noted it"><img src="${rel(n.after)}" alt="now"></div>` : ''}</div>`).join('\n')}` : ''}
</main></body></html>`;
const dir = path.join(OUT, 'studio', 'today');
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, `${day}.html`), html);
console.log(`What changed on ${day}: ${commits.length} change(s), ${reviews.length} for review, ${fixed.length} note(s) fixed.`);
for (const c of commits) console.log(`  ${c.time} ${c.title}`);
console.log(`Page: ${path.join(dir, `${day}.html`)}`);
