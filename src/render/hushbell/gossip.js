// How a whisper gets about the glade, and what becomes of it on the way. (No drawing here: index.js shows it.)
// Something is sobbed in the bud; a moment later the nearest flower leans over and tells the next, and so on to the door.
// Each of them hears it nearly right.
const SAD = [
  ['OH DAMP LEAF', 'A DAMP LEAF', 'A LAMP LEAF', 'A LAMB LEFT', 'JAM THEFT!'],
  ['MY HEART IS RAIN', 'MY HAT IS RAIN', 'MY HAT IS A TRAIN', 'MY CAT IS A TRAIN', 'ALL ABOARD!'],
  ['I WEEP ALONE', 'I SLEEP ALONE', 'A SHEEP ALONE', 'A SHEEP ON LOAN', 'WHOSE SHEEP?'],
  ['WOE IS ME', 'WHO IS ME', 'WHOSE BEE', 'ONE BEE', 'TEN BEES!'],
];
const GLAD = [
  ['THE SUN IS BACK', 'THE SON IS BACK', 'THE BUN IS BACK', 'THE BUN HAS SNACKS', 'SNACKS!'],
  ['SING WITH ME', 'WING WITH ME', 'WINK AT ME', 'DRINK A PEA', 'PEA SOUP!'],
  ['I FEEL FINE', 'I PEEL LIMES', 'EELS LIKE LIMES', 'EELS TELL RHYMES', 'EELS?!'],
];
// and whenever they get bored of that: you
const you = (name) => (/^[A-Za-z]{2,9}$/.test(name ?? '') ? [`${name} IS HERE`, `${name} IS NEAR`, `${name} HAS EARS`, 'WHO HAS EARS?', 'BEARS!'] : ['SOMEONE IS HERE', 'SOMEONE IS NEAR', 'SOMEONE HAS EARS', 'WHO HAS EARS?', 'BEARS!']).map((s) => s.toUpperCase());
export function tales(sings, name) {
  const t = sings ? GLAD : SAD;
  return [t[0], you(name), ...t.slice(1)];
}

export const SAY = 3.1; // how long each says it for
export const GO = 1.2; // how long it takes to get to the next
const LAP = SAY * 0.62 + GO; // from one's turn to the next one's
export const REST = 4;
export const ROUND = (n) => 1.2 + GO + n * LAP + SAY + REST;
const bell = (t, a, b, e) => Math.max(0, Math.min(1, (t - a) / e)) * (1 - Math.max(0, Math.min(1, (t - b + e) / e)));

// Where the whisper has got to: which tale, how far the bud's sob is (0..1), what each of the `n` is doing (`tell` 0..1,
// `hear` 0..1, the words), and the thread it runs along (from, to: -1 the bud; u 0..1), or null.
export function gossip(time, n, sings = false, name = '') {
  const R = ROUND(n);
  const all = tales(sings, name);
  const lap = Math.floor(time / R);
  const t = time - lap * R;
  const tale = all[((lap % all.length) + all.length) % all.length];
  const at = (k) => 1.2 + GO + k * LAP; // when k starts telling
  const who = Array.from({ length: n }, (_, k) => ({ tell: bell(t, at(k), at(k) + SAY, 0.35), hear: bell(t, at(k) - GO - 0.6, at(k) + 0.2, 0.4), text: tale[Math.min(k, tale.length - 1)] }));
  let run = null;
  for (let k = 0; k < n; k++) { const u = (t - (at(k) - GO)) / GO; if (u >= 0 && u <= 1) run = { from: k - 1, to: k, u }; }
  return { sob: bell(t, 0, 2.2, 0.5), who, run, tale, lap };
}
