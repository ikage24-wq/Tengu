// Thunder Blink, the Mage's fifth hotbar skill (2026-12-05, the player picked "One long zap" and
// "Becomes a lightning streak"; then "It's a utility skill so no dmg" and "Can dash on any
// direction"). A blink: she crackles, turns into a streak of blue lightning and zips up to a long
// way in any of the eight directions the arrows hold (ahead with none), through anything in the
// way, and pops back out in a burst of sparks with a little ta-da. No damage. One clock for the
// gameplay (world/tblink.js) and the drawing (render/moves.js mgtblink, render/mage-fx.js), in
// seconds from the press.
export const TBLINK = {
  go: 0.07, // a crackling little crouch, then she's gone: a streak of lightning
  out: 0.16, // the streak arrives and she pops out of it
  free: 0.48, // from here walking, jumping or another skill cuts the rest short (the player: "add a bit of
  // end lag", 2026-12-05: she wobbles on the landing a moment before she can go again)
  dur: 0.66, // her ta-da, a hop, and a bouncy settle
  side: 230, // how far, px, straight sideways (an ellipse: less straight up or down)
  up: 150, // how far straight up or down
  safe: 0.2, // untouchable this long from the moment she's gone (through the streak and the pop)
};
