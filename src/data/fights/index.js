// Boss fights tuned in Tengu Studio's fight editor (docs/studio.md, "Boss fights"), by boss id, then by cast name:
// { gap, dur } (the wait before the cast, its cast time), read by world/bossfight.js runRotation over the
// rotation's own numbers. What each cast does stays in the code. The studio writes these files (never by hand).

export const FIGHT_TUNES = {};
