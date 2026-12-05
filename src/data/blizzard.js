// Blizzard, the Mage's fourth hotbar skill (2026-12-05, the player picked "Slow walk" and "Up to 3
// seconds"; first built as a twirl of the staff, then a cast under a snow cloud, then the player:
// "No cloud it's a blizzard needs bigger range it, it doesn't pull monsters just hits and slow").
// She holds the giant staff up high in both hands, its crystal blazing, and a wide snowstorm howls
// round her for as long as the key is held. One clock for the gameplay (world/blizzard.js) and the
// drawing (render/moves.js mgblizz, render/mage-fx.js the storm and the frost on the chilled), in
// seconds.
export const BLIZZ = {
  up: 0.24, // a little dip, then she swings the staff up high in both hands, its crystal flaring
  tap: 0.9, // a tap still casts till here
  most: 3, // the longest it can be held on (from the start)
  catch: 0.08, // held, the stop is kept this far ahead
  fin: 0.12, // let go: the storm blows itself out as she brings the staff down
  end: 0.42, // the bouncy settle back to standing (she's free again from its start)
  every: 0.3, // a chip of the storm (a hit and a chill) this often
  grow: 0.8, // the storm starts this wide, growing to its full reach over its first half second
  pump: 1.1, // casting, the staff rocks side to side this often a second, pumped up on each swing
  tip: 80, // the staff's crystal held up, px over her feet
  ahead: 8, // and this far ahead of her
  rock: 6, // how far the staff rocks either way casting, degrees
};
// How long the whole move runs, cast `held` seconds (from the start).
export const blizzDur = (held) => Math.max(BLIZZ.tap, held) + BLIZZ.fin + BLIZZ.end;
// When the storm stops (she let go), in a move this long.
export const blizzStop = (dur) => dur - BLIZZ.fin - BLIZZ.end;
// How wide the storm has grown, `e` seconds in.
export const blizzSize = (e) => BLIZZ.grow + (1 - BLIZZ.grow) * Math.min(1, Math.max(0, (e - BLIZZ.up) / 0.5)) ** 0.7;
// The staff's rock side to side while she casts (-1 to 1), on a steady clock from the raise: the pose
// and the crystal's light share it (render/moves.js mgblizz, render/mage-fx.js).
export const blizzRock = (e) => Math.sin(2 * Math.PI * BLIZZ.pump * Math.max(0, e - BLIZZ.up));
