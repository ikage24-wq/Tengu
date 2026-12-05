// Healing Wave, the Mage's sixth hotbar skill (2026-12-05; the player swapped it in for Ice Sled:
// "let's give her a healing skill since that's the thing we're missing", "Healing for her party so
// she can be a support"; then, of a spring she placed: "it should be a traditional heal, that you
// can cast not something you place, it just heals people around you"). One clock for the gameplay
// (world/hwave.js) and the drawing (render/moves.js mghwave, render/mage-fx.js), in seconds.
export const HWAVE = {
  lift: 0.22, // she heaves the giant staff up high in both hands, up on her toes
  tap: 0.34, // and taps its foot down: a wave of healing water rolls out round her, healing everyone it reaches
  free: 0.6, // from here walking or jumping lets her go
  dur: 0.95, // a happy little hop, then the staff back on her shoulder
  up: 150, // it reaches this far up off her feet (px): someone up a step or jumping still counts
};
