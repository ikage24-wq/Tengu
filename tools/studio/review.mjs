// Reviews and notes from the command line (docs/studio.md, "Review board"): how Claude puts a change up for the
// player and works through the player's notes.
//   node tools/studio/review.mjs add "<title>" "<what changed, plain words>" <before.png|-> <after.png|->
//   node tools/studio/review.mjs pick "<title>" "<the question, plain words>" "<name>=<picture>" "<name>=<picture>" ...
//                                                 a "which one?" card: a concept sheet's directions, lettered A, B, C
//   node tools/studio/review.mjs list             every card and where it stands
//   node tools/studio/review.mjs approved <id or words of its title | all> ["what the player said"]
//                                                 a card the player answered in chat instead: off the waiting list
//   node tools/studio/review.mjs declined <id or words of its title> ["what the player said"]
//                                                 the same for a "not this" said in chat (a pick card none of whose
//                                                 choices they took)
//   node tools/studio/review.mjs answers          the player's answers not read yet (then marked read)
//   node tools/studio/review.mjs notes            the player's notes, waiting and being fixed
//   node tools/studio/review.mjs doing <note-id>  a note being fixed
//   node tools/studio/review.mjs fixed <note-id> [after.png]   a note fixed, with a picture of how it looks now
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const RV = path.join(OUT, 'studio', 'reviews');
const NT = path.join(OUT, 'studio', 'notes');
// (notes from the player's own play in the desktop app, F9: kept in the game's app data)
const APPD = process.env.APPDATA ?? (process.env.HOME ? path.join(process.env.HOME, '.config') : '');
const PLAY = ['tengu', 'Tengu'].map((d) => path.join(APPD, d, 'tengu-notes')).find((f) => existsSync(f)) ?? null;
const [cmd, ...a] = process.argv.slice(2);
const read = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ f, j: JSON.parse(readFileSync(path.join(dir, f), 'utf8')) })) : []);
const write = (dir, f, j) => writeFileSync(path.join(dir, f), JSON.stringify(j, null, 2));
const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
// (a card's id: its time to the second, and a number after it when two are made in the same second, so the second
// never overwrites the first)
const newId = () => {
  const base = 'review-' + stamp();
  let id = base;
  for (let n = 2; existsSync(path.join(RV, id + '.json')); n++) id = `${base}-${n}`;
  return id;
};
const copyIn = (src, dir, name) => {
  if (!src || src === '-') return null;
  mkdirSync(dir, { recursive: true });
  copyFileSync(path.resolve(src), path.join(dir, name));
  return path.relative(OUT, path.join(dir, name)).replace(/\\/g, '/');
};

if (cmd === 'add') {
  const [title, said, before, after] = a;
  const id = newId();
  mkdirSync(RV, { recursive: true });
  const card = { id, at: new Date().toISOString(), title, said, before: copyIn(before, RV, id + '-before.png'), after: copyIn(after, RV, id + '-after.png'), verdict: null, comment: '' };
  write(RV, id + '.json', card);
  console.log(`Up for review: ${title} (${id}). The player sees it under ⭐ Review.`);
} else if (cmd === 'pick') {
  const [title, said, ...opts] = a;
  if (!title || opts.length < 2) {
    console.error('review.mjs pick "<title>" "<the question>" "<name>=<picture>" "<name>=<picture>" ... (two choices at least)');
    process.exit(2);
  }
  const id = newId();
  mkdirSync(RV, { recursive: true });
  const options = opts.map((o, i) => {
    const cut = o.lastIndexOf('=');
    const key = 'ABCDEFGH'[i];
    const [label, pic] = cut < 0 ? ['', o] : [o.slice(0, cut), o.slice(cut + 1)];
    return { key, label, pic: copyIn(pic, RV, `${id}-${key}${path.extname(pic) || '.png'}`) };
  });
  write(RV, id + '.json', { id, at: new Date().toISOString(), title, said, options, verdict: null, pick: null, comment: '' });
  console.log(`Up for a pick: ${title} (${id}), ${options.map((o) => o.key + ' ' + o.label).join(', ')}. The player sees it under ⭐ Review.`);
} else if (cmd === 'list') {
  const cards = read(RV).sort((x, y) => String(x.j.at).localeCompare(String(y.j.at)));
  if (!cards.length) console.log('No review cards.');
  for (const { j } of cards) {
    const state = !j.verdict ? 'WAITING ' : j.verdict === 'yes' ? 'yes     ' : j.verdict === 'pick' ? `picked ${j.pick}` : 'not yet ';
    console.log(`${state} ${String(j.at).slice(0, 10)} ${j.id}  ${j.title}${j.where === 'chat' ? ' (in chat)' : ''}${j.comment ? ': "' + j.comment + '"' : ''}`);
  }
  const n = cards.filter(({ j }) => !j.verdict).length;
  console.log(`${cards.length} cards, ${n} waiting for the player.`);
} else if (cmd === 'approved' || cmd === 'declined') {
  const yes = cmd === 'approved';
  const [which, words = ''] = a;
  const want = String(which ?? '').toLowerCase();
  const hits = read(RV).filter(({ j }) => !j.verdict && (want === 'all' || j.id === which || (want && j.title.toLowerCase().includes(want))));
  if (!hits.length) {
    console.error(`No waiting card matches "${which ?? ''}". (review.mjs list shows them.)`);
    process.exit(1);
  }
  for (const { f, j } of hits) {
    // (answered in chat, so there's nothing new to read: seen from the start)
    write(RV, f, { ...j, verdict: yes ? 'yes' : 'no', comment: words, where: 'chat', answeredAt: new Date().toISOString(), seen: true });
    console.log(`Off the waiting list: ${j.title} (${yes ? 'approved' : 'not this, said'} in chat${words ? ': "' + words + '"' : ''}).`);
  }
} else if (cmd === 'answers') {
  const got = read(RV).filter(({ j }) => j.verdict && !j.seen);
  if (!got.length) console.log('No new answers.');
  for (const { f, j } of got) {
    const picked = j.verdict === 'pick' ? `✔ picked ${j.pick}${(j.options ?? []).find((o) => o.key === j.pick)?.label ? ' (' + j.options.find((o) => o.key === j.pick).label + ')' : ''}:` : j.verdict === 'yes' ? '👍' : '👎';
    console.log(`${picked} ${j.title}${j.comment ? ': "' + j.comment + '"' : ''}`);
    write(RV, f, { ...j, seen: true });
  }
} else if (cmd === 'notes') {
  const list = [...read(NT), ...(PLAY ? read(PLAY).map((x) => ({ ...x, j: { ...x.j, picture: path.join(PLAY, x.j.picture) } })) : [])].filter(({ j }) => (j.state ?? (j.done ? 'done' : 'open')) !== 'done');
  if (!list.length) console.log('No open notes.');
  for (const { j } of list) console.log(`${j.id} [${j.state ?? 'open'}] ${j.mapName ?? j.map} @${j.x},${j.y}: ${j.text}\n   picture: ${j.picture}\n   here: ${(j.here ?? []).slice(0, 3).join(' | ')}`);
} else if (cmd === 'doing' || cmd === 'fixed') {
  const [id, after] = a;
  const dir = String(id).startsWith('play-') && PLAY ? PLAY : NT;
  const hit = read(dir).find(({ j }) => j.id === id);
  if (!hit) {
    console.error(`No note ${id}.`);
    process.exit(1);
  }
  const j = { ...hit.j, state: cmd === 'doing' ? 'doing' : 'done', done: cmd === 'fixed' };
  if (cmd === 'fixed' && after) j.after = copyIn(after, NT, id + '-after.png');
  write(dir, hit.f, j);
  console.log(`${id}: ${cmd === 'doing' ? 'being fixed' : 'fixed'}${j.after ? ' (with a picture)' : ''}`);
} else {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 16).join('\n'));
}
