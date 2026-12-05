// Backflip Shot, the Archer's sixth hotbar skill (2026-12-05, the player picked it from the second
// round of trick arrows: "flips back away from a monster while shooting upside down"). One clock for
// the gameplay (world/backflip.js) and the drawing (render/moves.js qvbackflip, render/archer-fx.js
// the arrows), in seconds.
export const BACKFLIP = {
  crouch: 0.08, // a quick crouch, eyes on them
  takeoff: 0.1, // spring: up and back she goes, curling over backwards
  loose: 0.37, // nearly round again at the top, leaned back: TWANG, three arrows fanned down at them
  land: 0.58, // round and down on her feet, a good way back
  dur: 0.8, // a little skid and a cheeky grin (cut short by moving)
  back: 120, // how far back she flips, px
  high: 50, // how high the arc goes, px
  safe: 0.36, // untouchable this long from the start (it's a getaway)
  spread: [0.2, 0.36, 0.52], // the three arrows, radians down from level toward them
  speed: 820, // px a second
  range: 280, // how far an arrow flies before it gives up
};
