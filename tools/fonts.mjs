// Fetches the game's fonts into assets/fonts/ (engine upgrade 6), so the game can letter itself with
// no internet (index.html links the fonts.css it writes). It reads the game's two Google Fonts
// stylesheets (GOOGLE_LINKS below), keeps the Latin letters (latin and latin-ext, which cover every
// letter the game writes), downloads each face's file from Google Fonts' own hosts only (the player's yes of
// 2026-12-13), and writes assets/fonts/fonts.css: the same faces, weights and letters as today,
// each reading the game's own file first and the internet copy only if that file is missing.
// Every file must say in its own licence field that it is under the SIL Open Font License 1.1
// (which allows shipping it inside the game with the licence beside it), or nothing is kept; each
// family's licence file is its own copyright line from its font file plus the OFL text kept in
// assets/fonts/licences/OFL-1.1.txt. It stops before fetching if the files add up to over 15 MB.
//
//   node tools/fonts.mjs           fetch (needs the internet; about 1 MB, 36 files)
//   node tools/fonts.mjs --check   are all the files fonts.css names there? (nothing fetched)
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'fonts');
export const SUBSETS = ['latin', 'latin-ext'];
// (Google hands woff2 files only to a browser that says it reads them.)
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

// The game's fonts as Google Fonts serves them: the two stylesheets index.html linked until
// 2026-12-13 (it links assets/fonts/fonts.css now). A family or weight the game needs is added here,
// then this tool is run again.
export const GOOGLE_LINKS = [
  'https://fonts.googleapis.com/css2?family=Nunito:wght@500;800&display=swap',
  // (each close-up boss's own lettering: ui/closeup.js TYPE, and the signs' lettering: render/lettering.js)
  'https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Bodoni+Moda:ital,wght@0,500;0,700;1,500;1,700&family=Great+Vibes&family=Lora:ital,wght@0,500;0,700;1,500&family=Fraunces:ital,wght@0,500;0,800;1,500;1,800&family=Cherry+Swash:wght@700&family=Mali:ital,wght@0,500;0,700;1,500&family=Parisienne&family=Alegreya:ital,wght@0,500;0,800;1,500;1,800&display=swap',
];

// Google's stylesheet as a list of faces: { subset, family, style, weight, url, range }.
export function parseFaces(css) {
  const faces = [];
  for (const m of css.matchAll(/\/\* ([\w-]+) \*\/\s*@font-face \{([^}]+)\}/g)) {
    const b = m[2];
    const get = (re) => re.exec(b)?.[1];
    faces.push({
      subset: m[1],
      family: get(/font-family: '([^']+)'/),
      style: get(/font-style: (\w+)/),
      weight: get(/font-weight: ([\d ]+);/),
      url: get(/url\((https:[^)]+)\)/),
      range: get(/unicode-range: ([^;]+);/),
    });
  }
  return faces;
}

// The game's own name for each file, by its internet address: family, style, the weights it holds
// (one file can hold several weights of a face) and its letters, e.g. nunito-normal-500-800-latin.woff2.
export function fileNames(faces) {
  const names = new Map();
  for (const f of faces) {
    const weights = faces.filter((o) => o.url === f.url).map((o) => o.weight.replace(/ /g, '-'));
    names.set(f.url, `${f.family.toLowerCase().replace(/ /g, '-')}-${f.style}-${[...new Set(weights)].join('-')}-${f.subset}.woff2`);
  }
  return names;
}

// fonts.css: every face as Google declares it, the game's own file first, the internet second.
export function ownCss(faces) {
  const names = fileNames(faces);
  const rules = faces.map((f) => `/* ${f.subset} */
@font-face {
  font-family: '${f.family}';
  font-style: ${f.style};
  font-weight: ${f.weight};
  font-display: swap;
  src: url('${names.get(f.url)}') format('woff2'), url('${f.url}') format('woff2');
  unicode-range: ${f.range};
}`);
  return `/* The game's own fonts (written by tools/fonts.mjs from Google Fonts; do not edit by hand).
   Each face reads its file here first and the same file on the internet only if this one is missing.
   Licences: licences/ (SIL Open Font License 1.1). */
${rules.join('\n')}
`;
}

const slug = (family) => family.toLowerCase().replace(/ /g, '');
// Only Google Fonts' own hosts (the player's yes of 2026-12-13 covers these and nothing else).
const HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const MAX_BYTES = 15 * 1024 * 1024;
async function get(url, method = 'GET') {
  if (!HOSTS.includes(new URL(url).hostname)) throw new Error(`not a Google Fonts host: ${url}`);
  const res = await fetch(url, { method, headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res;
}

// The strings in a woff2 font's own name table (name ID -> text, Windows English first): its
// copyright (0), licence (13) and licence address (14) say what it may be shipped under.
export function fontNames(buf) {
  if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error('not a woff2 file');
  const numTables = buf.readUInt16BE(12);
  const compressed = buf.readUInt32BE(20);
  let at = 48;
  const base128 = () => {
    let v = 0;
    for (let i = 0; i < 5; i++) {
      const b = buf[at++];
      v = v * 128 + (b & 0x7f);
      if (!(b & 0x80)) return v;
    }
    throw new Error('bad number in the woff2 table list');
  };
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const flags = buf[at++];
    let tag = flags & 0x3f;
    if (tag === 63) {
      tag = buf.toString('latin1', at, at + 4);
      at += 4;
    }
    const version = (flags >> 6) & 3;
    const orig = base128();
    // (glyf and loca, tags 10 and 11, are transformed unless version 3; any other table only when not version 0)
    const transformed = tag === 10 || tag === 11 ? version !== 3 : version !== 0;
    tables.push({ tag, length: transformed ? base128() : orig });
  }
  const data = brotliDecompressSync(buf.subarray(at, at + compressed));
  let off = 0;
  let name = null;
  for (const t of tables) {
    if (t.tag === 5) name = data.subarray(off, off + t.length);
    off += t.length;
  }
  if (!name) return {};
  const count = name.readUInt16BE(2);
  const strings = name.readUInt16BE(4);
  const out = {};
  for (let i = 0; i < count; i++) {
    const r = 6 + i * 12;
    const [platform, , lang, id, len, o] = [0, 2, 4, 6, 8, 10].map((k) => name.readUInt16BE(r + k));
    const raw = Buffer.from(name.subarray(strings + o, strings + o + len));
    const text = platform === 3 || platform === 0 ? raw.swap16().toString('utf16le') : raw.toString('latin1');
    if (out[id] == null || (platform === 3 && lang === 0x409)) out[id] = text;
  }
  return out;
}
const isOfl = (n) => /open font license|openfontlicense|scripts\.sil\.org\/OFL/i.test(`${n[13] ?? ''} ${n[14] ?? ''}`);

// A family's licence file: its own copyright line(s), as its font file gives them, then the OFL 1.1 text.
export function licenceText(copyright, ofl) {
  return `${copyright.trim()}\n\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\nThis license is copied below, and is also available with a FAQ at:\nhttps://openfontlicense.org\n\n\n${ofl}`;
}

async function fetchAll() {
  const faces = [];
  for (const url of GOOGLE_LINKS) faces.push(...parseFaces(await (await get(url)).text()).filter((f) => SUBSETS.includes(f.subset)));
  const files = fileNames(faces);
  // (the size first, from the file headers: stop before fetching if it is far above what the player was told)
  let planned = 0;
  for (const url of files.keys()) planned += Number((await get(url, 'HEAD')).headers.get('content-length')) || 0;
  if (planned > MAX_BYTES) throw new Error(`${(planned / 1048576).toFixed(1)} MB: far above the few MB agreed, nothing fetched`);
  mkdirSync(path.join(OUT, 'licences'), { recursive: true });
  const ofl = readFileSync(path.join(OUT, 'licences', 'OFL-1.1.txt'), 'utf8');
  let bytes = 0;
  const own = {};
  for (const [url, name] of files) {
    const buf = Buffer.from(await (await get(url)).arrayBuffer());
    const family = faces.find((f) => f.url === url).family;
    const n = fontNames(buf);
    // (a family whose own file doesn't say OFL is not shipped)
    if (!isOfl(n)) throw new Error(`${family} (${name}) does not say it is under the Open Font License: ${n[13] ?? 'no licence field'}`);
    own[family] ??= n[0] ?? '';
    writeFileSync(path.join(OUT, name), buf);
    bytes += buf.length;
  }
  for (const [family, copyright] of Object.entries(own)) {
    if (!copyright) throw new Error(`${family}: no copyright line in its file`);
    writeFileSync(path.join(OUT, 'licences', `${slug(family)}-OFL.txt`), licenceText(copyright, ofl));
  }
  writeFileSync(path.join(OUT, 'fonts.css'), ownCss(faces));
  console.log(`${faces.length} faces in ${files.size} files (${(bytes / 1024).toFixed(0)} KB) from Google Fonts, each under the Open Font License, with its licence in assets/fonts/licences/.`);
  for (const [family, copyright] of Object.entries(own)) console.log(`  ${family}: ${copyright.replace(/\s+/g, ' ').slice(0, 110)}`);
}

// Whether every file fonts.css names is there.
export function check() {
  const css = path.join(OUT, 'fonts.css');
  if (!existsSync(css)) return { ok: false, say: 'no assets/fonts/fonts.css yet: run node tools/fonts.mjs' };
  const names = [...new Set([...readFileSync(css, 'utf8').matchAll(/url\('([^':]+)'\)/g)].map((m) => m[1]))];
  const missing = names.filter((n) => !existsSync(path.join(OUT, n)) || !statSync(path.join(OUT, n)).size);
  return missing.length ? { ok: false, say: `${missing.length} of ${names.length} font files missing: ${missing.join(', ')}` } : { ok: true, say: `all ${names.length} font files are there` };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const r = check();
    console.log(r.say);
    process.exitCode = r.ok ? 0 : 1;
  } else await fetchAll();
}
