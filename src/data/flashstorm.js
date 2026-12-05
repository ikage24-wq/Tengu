// Flash Storm, the Thief's second hotbar skill (2026-12-05, the player picked it: "She vanishes; a
// storm of quick cuts flashes in from every side over an area; she reappears in the middle, slowly
// sliding her daggers home"). One clock for the gameplay (world/flashstorm.js) and the drawing
// (render/moves.js tfstorm), in seconds.
export const FLASH = {
  gather: 0.24, // crouched, daggers crossed at her chest, eyes shut, a shiver
  vanish: 0.3, // gone in a puff of her smoke
  appear: 1.1, // back, in the middle of them, low with both blades out wide
  click: 1.66, // the slow slide home ends: click, and every cut bursts open at once
  dur: 2.05, // up with a grin (cut short by moving)
  cuts: 11, // shadows flashing in on them through the storm
  flash: 0.16, // how long each shadow is there
  radius: 110, // the storm's reach either side of its middle, px
  ahead: 90, // its middle with nobody near: this far ahead, px
  look: 240, // how far ahead she looks for them, px
  last: 2.2, // the click's cut, this many times a storm cut
};
