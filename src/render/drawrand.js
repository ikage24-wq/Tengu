// Randomness for drawings (the rule book: nothing drawn uses Math.random or the real clock). A small seeded generator
// standing in for Math.random() in effects that scatter (kicked-up dirt, splashes, puffs): the same kind of scatter,
// numbers 0 up to 1 like Math.random, but the same sequence every run, so a replay, a test or the speed check draws
// the same frames each time.
let state = 0x9e3779b9;

// (mulberry32: fast, even, and good enough for where a speck lands)
export function drawRandom() {
  state = (state + 0x6d2b79f5) | 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// (tests and the speed check: start the sequence again)
export function resetDrawRandom(seed = 0x9e3779b9) {
  state = seed | 0;
}
