// Battle Shout, the Warrior's taunt (2026-12-04, the player picked it ("its a taunt agro move"),
// then: pull them all in, she takes less damage while they come, an angry little yell). One clock
// for the gameplay (world/shout.js) and the drawing (render/moves.js wrshout), in seconds.
export const SHOUT = {
  puff: 0.22, // she puffs up, cheeks full, up on her toes
  stomp: 0.3, // STOMP
  yell: 0.34, // the yell bursts out (the taunt lands here)
  tongue: 0.66, // done yelling: tongue out at them
  free: 0.56, // from here walking or jumping cuts the rest short
  dur: 1.05,
  wave: 0.42, // the dust wave's run along the floor out to the edge of its reach
};

// When the dust wave (it rolls out fast and slows, render/blow-fx.js drawShoutFx) reaches `d` px out
// of its reach `r`: seconds after the yell. Each monster turns on her just as it gets there.
export const waveAt = (d, r) => SHOUT.wave * (1 - Math.cbrt(Math.max(0, 1 - Math.min(1, d / r))));
