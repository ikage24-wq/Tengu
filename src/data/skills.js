// Skill books. Each skill's numbers come from `at(level)`, so balance lives in one place.
//
// Types:
//   attack  - weapon damage (pct is % of a basic hit)
//   magic   - spell damage (power is % of magic attack)
//   heal    - restores HP (yours, and in a dungeon your party's in range) and smites monsters in
//             range with holy damage (none with targets: 0)
//   revive  - gets a fallen party member in range back on their feet (dungeons)
// `movement` marks a combo skill that moves you (a dash or a dodge).
// `combo` makes a skill a combo of steps that play as timed strikes (see world/melee.js):
// each use plays the next step, so pressing again keeps it going.
//
//   blink   - teleports you `distance` forward
//   buff    - timed bonuses; `buff` keys are added to the player's stats while active. `party`
//             buffs also land on party members in `range` (in a dungeon). `regenPct` heals that
//             share of max HP every second; `barrier` absorbs damage up to that share of max HP;
//             `dmgCut` takes that share off every hit. `taunt` (seconds) also turns every monster
//             in `range` on you (a war cry; how long they stick to you in a dungeon).
//   passive - always-on bonuses once learned
// `grows` marks a passive that's only stats (the masteries): it isn't learned with SP, it comes
// with the job and grows with your level (see core/stats.js). `replaces` names a skill of an
// earlier job this one takes the place of (Haste for Quick Step): the old one leaves the list,
// its SP comes back, and its hotkeys move over.
//
// Range: `w`/`h` is the hit box in front of the player. `projectile` skills hit the nearest
// targets within range and draw a flying shot. `stun` (seconds) also stops monsters, with stars
// instead of ice; `bleed` works like poison, in red. `hitFx` is an extra effect on each monster hit,
// and `ultimate` marks a screen-wide ultimate. `freeze` (seconds) stops monsters it hits;
// `poison` ({ pct, secs }) makes them take pct of the hit again every second for secs.
// `school` (steel, hawk, shadow, spirit, ink, fox, arcane, ice, lightning, fire, poison, holy, rage, wind, focus) colors the casting circle.

const lerp = (a, b, lv, max) => Math.round(a + ((b - a) * (lv - 1)) / Math.max(1, max - 1));
const lerpf = (a, b, lv, max) => a + ((b - a) * (lv - 1)) / Math.max(1, max - 1);

// `lock` is a short delay after using a skill that plants you in place (no moving, jumping, or other attacks), for big wind-ups.
// `dmg` tunes a skill's whole damage (balance, see tools/balance.mjs), on top of the job's `power`.
function skill(def) {
  return { maxLevel: 20, lock: 0, ...def };
}

export const SKILLS = {
  // ---------- Novice ----------
  pebble: skill({
    id: 'pebble', name: 'Star Pebble', job: 'novice', type: 'attack', maxLevel: 3, fx: 'pebble', lock: 0.45,
    desc: 'Flick a sparkly pebble at the nearest monster.',
    at: (lv) => ({ mp: 2, pct: 110 + lv * 25, hits: 1, targets: 1, range: { w: 220, h: 50 }, projectile: true }),
  }),
  quickstep: skill({
    id: 'quickstep', name: 'Quick Step', job: 'novice', type: 'buff', maxLevel: 3, fx: 'buff', lock: 0.55, landAt: 0.75,
    desc: 'Move and jump faster for a while.',
    at: (lv) => ({ mp: 8, duration: 60 + lv * 30, buff: { speed: 8 + lv * 4, jump: 3 + lv * 2 } }),
  }),

  // ---------- The Warrior (2026-12-04, the player: "need to remove grab and all skills gonna add
  // fitting skills after that"): every Warrior skill, the Tempest's and the Stormwall's, and their
  // gauges, taken out of the game; only her basic attacks remain till the new ones. The duel's four
  // specials stay for the duel test bed (world/melee.js SPECIALS). ----------
  // The specials (2026-12-04, Smash style, the player: "how smash skills are made is better"): one
  // Special key and the arrow held, world/melee.js SPECIALS. No MP: their cost is the commitment.
  wrsteel: skill({
    id: 'wrsteel', name: 'Steel Wave', job: 'warrior', type: 'attack', fx: null, icon: 'wrsteel', maxLevel: 10, special: 'neutral',
    desc: 'Special: a big flat swing that sends one crescent of steel along the floor. Slow to come out, one out at a time. In the air you hang a beat as you throw it.',
    at: (lv, m) => ({ mp: 0, power: lerp(100, 170, lv, m), pct: lerp(80, 136, lv, m), hits: 1, targets: 3 }),
  }),
  wrlunge: skill({
    id: 'wrlunge', name: 'Lunge', job: 'warrior', type: 'attack', fx: null, icon: 'wrlunge', maxLevel: 10, movement: true, special: 'side',
    desc: 'Special + Left or Right: burst forward low into a rising draw-cut that pops them up for a follow-up. Hold back to turn first. In the air it carries you across, once a jump.',
    at: (lv, m) => ({ mp: 0, power: lerp(100, 170, lv, m), pct: lerp(95, 160, lv, m), hits: 1, targets: 3 }),
  }),
  wrskylark: skill({
    id: 'wrskylark', name: 'Skylark', job: 'warrior', type: 'attack', fx: null, icon: 'wrskylark', maxLevel: 10, movement: true, special: 'up',
    desc: 'Special + Up: untouchable at first, whip the blade up from behind and spring off it into a forward somersault, one big circle of steel: it catches them, carries them up and launches them. Landed, you are free in the air to chase; missed, you only drift till you land. Out of your guard too.',
    at: (lv, m) => ({ mp: 0, power: lerp(100, 170, lv, m), pct: lerp(115, 196, lv, m), hits: 2, targets: 3 }),
  }),
  wrhook: skill({
    id: 'wrhook', name: 'Reel Cut', job: 'warrior', type: 'attack', fx: null, icon: 'wrhook', maxLevel: 10, special: 'down',
    desc: 'Special + Down: drop low, hook the blade behind their ankles and reel them in, flat on their back at your feet. Low: guard it crouching, or jump it. In the air: chop straight down and drive them into the floor.',
    at: (lv, m) => ({ mp: 0, power: lerp(100, 170, lv, m), pct: lerp(95, 162, lv, m), hits: 1, targets: 4 }),
  }),
  // ---- The Warrior's hotbar skills (2026-12-04, the player: "It will be a hotbar cooldown skills,
  // more mmo like", built one at a time). ----
  // Whirligig (the player: "I want a crazy spin skill"; picked: hold to keep spinning, a slow drift
  // with the arrows, a clean stop). world/whirl.js; its clock data/whirl.js.
  whirligig: skill({
    id: 'whirligig', name: 'Whirligig', job: 'warrior', type: 'attack', fx: null, icon: 'whirligig', maxLevel: 10, hold: true,
    desc: "Whirl round and round with your sword out at arm's length: every turn cuts everything on the side it sweeps past and tugs it in toward you. Hold the key to keep spinning (up to 3 seconds), drifting slowly with the arrows; let go and the last turn whips round and knocks them all flying.",
    at: (lv, m) => ({ mp: lerp(8, 14, lv, m), pct: lerp(38, 60, lv, m), finPct: lerp(110, 180, lv, m), hits: 1, targets: 8, cooldown: 10 }),
  }),
  // Bull Rush (the player's pick; then: hold to keep going, the monsters pile up and get flung off
  // at the end, a wall or a boss crashes them into it and bounces her back). world/rush.js; its
  // clock data/rush.js.
  bullrush: skill({
    id: 'bullrush', name: 'Bull Rush', job: 'warrior', type: 'attack', fx: null, icon: 'bullrush', maxLevel: 10, hold: true,
    desc: 'Scrape the ground, lower your head and charge! Every monster in your way is scooped up onto your blade and carried along in a wobbly pile. Hold the key to keep charging (up to 2 seconds); let go and heave the whole pile off flying. Run into a wall or a boss and they all get crushed into it with a big hit, and you bounce off, seeing stars.',
    at: (lv, m) => ({ mp: lerp(8, 14, lv, m), pct: lerp(30, 48, lv, m), finPct: lerp(120, 190, lv, m), crashPct: lerp(160, 240, lv, m), hits: 1, targets: 6, cooldown: 8 }),
  }),
  // Earthsplitter (the player's pick, "Big single hit"; then: nothing knocks her out of it, a crater
  // with a little shockwave, the sword stuck in the floor and tugged out). world/split.js; its clock
  // data/split.js.
  earthsplitter: skill({
    id: 'earthsplitter', name: 'Earthsplitter', job: 'warrior', type: 'attack', fx: null, icon: 'earthsplitter', maxLevel: 10,
    desc: 'Hop up, haul your sword right over your head and bring it down with everything you have: one enormous chop on the monster in front of you that leaves a crater in the ground, and a little shockwave bumps anything standing next to it. Nothing knocks you out of the wind-up. The sword does get stuck in the ground, though; walk or jump to yank it straight out.',
    at: (lv, m) => ({ mp: lerp(10, 16, lv, m), pct: lerp(420, 680, lv, m), wavePct: lerp(40, 70, lv, m), hits: 1, targets: 6, cooldown: 12 }),
  }),
  // Battle Shout, the taunt (the player: "its a taunt agro move"; picked: pull them all in, less
  // damage taken while they come, an angry little yell). world/shout.js; its clock data/shout.js.
  battleshout: skill({
    id: 'battleshout', name: 'Battle Shout', job: 'warrior', type: 'buff', fx: null, icon: 'battleshout', maxLevel: 10,
    desc: 'Puff up, stomp and YELL at everything around you: every monster in earshot, even the peaceful ones, turns on you and comes running (in a dungeon they stick to you instead of your party). While they come, you take less damage from every hit.',
    at: (lv, m) => ({ mp: lerp(6, 10, lv, m), radius: lerp(200, 260, lv, m), taunt: lerp(4, 6, lv, m), duration: lerp(5, 8, lv, m), dmgCut: lerp(20, 35, lv, m) / 100, cooldown: 15 }),
  }),
  // Sword Boomerang, her ranged attack (the player: "Need a ranged attack"; picked: the sword
  // boomerang, through everything, free to run while it's out, a cool catch that sometimes bonks
  // her). world/boomer.js; its clock data/boomer.js.
  swordboomerang: skill({
    id: 'swordboomerang', name: 'Sword Boomerang', job: 'warrior', type: 'attack', fx: null, icon: 'swordboomerang', maxLevel: 10,
    desc: 'Hurl your sword spinning straight ahead: it cuts through every monster in its way, then curves back and cuts them again on the way home. You can run and jump while it is out, and it comes back to wherever you are, but you cannot swing it until you catch it. (Mind your head.)',
    at: (lv, m) => ({ mp: lerp(8, 12, lv, m), pct: lerp(110, 170, lv, m), reach: lerp(260, 340, lv, m), hits: 2, cooldown: 7 }),
  }),
  // Leap Slam, her big hop (the player picked it; then: the arrow keys steer it, the landing pops
  // them all up, a cannonball pose). world/leap.js; its clock data/leap.js.
  leapslam: skill({
    id: 'leapslam', name: 'Leap Slam', job: 'warrior', type: 'attack', fx: null, icon: 'leapslam', maxLevel: 10, movement: true,
    desc: 'Crouch and spring into an enormous leap, curl up into a cannonball and come down blade-first: everything around where you land is popped up into the air. Hold Up to leap high (up onto a ledge), forward to leap far, neither for a middle arc; the arrows nudge you a little in the air.',
    at: (lv, m) => ({ mp: lerp(8, 14, lv, m), pct: lerp(160, 260, lv, m), radius: lerp(70, 95, lv, m), hits: 1, targets: 8, cooldown: 8 }),
  }),

  // ---------- The Mage (2026-12-04, the player: "start with mage", picked "Clear it, like Warrior") ----------
  // The Tide Mage's old water skills, and her two paths' (Maelstrom, Tidecaller), are gone: a blank
  // slate for new hotbar skills in classic elements (fire, ice, lightning), the player's pick. Old
  // saves get their SP back (core/save.js updateRetiredJobs).
  // Meteor Bonk (the player's pick; then: a big dramatic summon, a fixed spot ahead, pops them up and
  // leaves a crater). world/meteor.js; its clock data/meteor.js.
  meteorbonk: skill({
    id: 'meteorbonk', name: 'Meteor Bonk', job: 'tidemage', type: 'attack', fx: null, icon: 'meteorbonk', maxLevel: 10, weapons: ['staff'], hold: true,
    desc: 'Raise your giant staff high in both hands and call a ring of fire open in the sky: out of it drops a meteor, onto the spot just ahead of you. Everything around where it lands is blown up into the air, and a scorched crater is left smoking. Hold the key to keep the staff up: every moment held stacks another circle on top (up to three more), and each makes the meteor bigger, the blast wider and the hit harder. Once it is on its way you are free to move.',
    at: (lv, m) => ({ mp: lerp(10, 16, lv, m), pct: lerp(320, 500, lv, m), radius: lerp(80, 100, lv, m), hits: 1, targets: 8, cooldown: 10 }),
  }),
  // Fireball Golf (the player's pick; then: three big bounces along the floor, a proper golf swing,
  // a big burst at the end). world/golf.js; its clock data/golf.js.
  fireballgolf: skill({
    id: 'fireballgolf', name: 'Fireball Golf', job: 'tidemage', type: 'attack', fx: null, icon: 'fireballgolf', maxLevel: 10, weapons: ['staff'],
    desc: 'Tee up a fireball and drive it with your giant staff, a proper golf swing: it bounces three times along the floor, bowling into everything it meets and splashing fire where it lands, then bursts in a big pop of flame that knocks everything round it into the air. You are free to move once it is on its way.',
    at: (lv, m) => ({ mp: lerp(8, 14, lv, m), pct: lerp(90, 140, lv, m), burstPct: lerp(220, 340, lv, m), reach: lerp(280, 340, lv, m), radius: lerp(70, 90, lv, m), hits: 1, targets: 8, cooldown: 8 }),
  }),
  // Lightning Rod (the player's pick; then: it stays at the rod, chains to 3, planted with a thunk).
  // world/rod.js; its clock data/rod.js.
  lightningrod: skill({
    id: 'lightningrod', name: 'Lightning Rod', job: 'tidemage', type: 'attack', fx: null, icon: 'lightningrod', maxLevel: 10, weapons: ['staff'],
    desc: 'Stab your giant staff into the floor with a THUNK: a little lightning rod springs up just ahead, and a storm cloud gathers over it. For six seconds lightning keeps cracking down onto the rod and jumping from it to the nearest monster in reach, then on to two more, a little weaker each jump. It stays where it stands: walk away and let it work.',
    at: (lv, m) => ({ mp: lerp(10, 16, lv, m), pct: lerp(70, 110, lv, m), reach: lerp(140, 180, lv, m), chain: 3, hits: 1, targets: 3, cooldown: 12 }),
  }),
  // Blizzard (the player's pick; then: a slow walk, up to 3 seconds held; remade as a cast with the
  // staff held up, a wide storm that hits and slows). world/blizzard.js; its clock data/blizzard.js.
  blizzard: skill({
    id: 'blizzard', name: 'Blizzard', job: 'tidemage', type: 'attack', fx: null, icon: 'blizzard', maxLevel: 10, weapons: ['staff'], hold: true,
    desc: 'Hold your giant staff up high and call a blizzard down all around you: a wide snowstorm, snow driven sideways on the howling wind. Hold the key to keep casting, up to three seconds, strolling slowly along with the arrows: the storm keeps nicking everything in it and chills it, so it walks at half its pace for a moment.',
    at: (lv, m) => ({ mp: lerp(10, 16, lv, m), pct: lerp(40, 60, lv, m), reach: lerp(160, 200, lv, m), hits: 1, targets: 10, cooldown: 10 }),
  }),
  // Thunder Blink (the player's pick; then: one long zap, a lightning streak, no damage, any of eight
  // directions). world/tblink.js; its clock data/tblink.js.
  thunderblink: skill({
    id: 'thunderblink', name: 'Thunder Blink', job: 'tidemage', type: 'blink', fx: null, icon: 'thunderblink', maxLevel: 10, weapons: ['staff'],
    desc: 'Turn into a streak of blue lightning and zip a long way in whichever direction the arrows hold (straight ahead with none): sideways, up, down or on a slant, on the ground or in the air, straight through any monster in the way, then pop back out with a little ta-da. Untouchable for a moment as you go. It does no damage: it gets you where you want to be.',
    at: (lv, m) => ({ mp: lerp(8, 6, lv, m), reach: lerpf(1, 1.15, lv, m) }),
  }),
  healingwave: skill({
    id: 'healingwave', name: 'Healing Wave', job: 'tidemage', type: 'heal', fx: null, icon: 'healingwave', maxLevel: 10, weapons: ['staff'],
    desc: 'Heave the staff up and tap it down: a wave of healing water rolls out around you, healing you and every party member near you a big chunk at once.',
    at: (lv, m) => ({ mp: lerp(30, 24, lv, m), reach: lerp(150, 190, lv, m), healPct: lerpf(0.3, 0.4, lv, m), cooldown: lerpf(8, 6, lv, m) }),
  }),

  // ---------- The Archer (2026-12-05, cleared like the Mage; trick arrows, the player's pick) ----------
  // Bomb Arrow (the player's pick from the trick arrows). world/bomb.js; its clock data/bomb.js.
  bombarrow: skill({
    id: 'bombarrow', name: 'Bomb Arrow', job: 'sunfeather', type: 'attack', fx: null, icon: 'bombarrow', maxLevel: 10, weapons: ['bow'],
    desc: 'Nock an arrow with a round little bomb on its tip, fuse already fizzing, and lob it ahead: it sticks in the first monster it hits (or the floor where it lands), blinks for a moment, then POPS, knocking everything round it away and up into the air. You are free to move once it is away.',
    at: (lv, m) => ({ mp: lerp(8, 14, lv, m), pct: lerp(200, 320, lv, m), radius: lerp(80, 100, lv, m), hits: 1, targets: 8, cooldown: 8 }),
  }),
  // Arrow Rain (the player's pick from the trick arrows). world/rain.js; its clock data/rain.js.
  arrowrain: skill({
    id: 'arrowrain', name: 'Arrow Rain', job: 'sunfeather', type: 'attack', fx: null, icon: 'arrowrain', maxLevel: 10, weapons: ['bow'],
    desc: 'Swing your bow up at the sky and loose one arrow: high over the spot ahead it bursts into a little cloud, and a shower of arrows rains down out of it over a wide stretch of floor, nicking everything under it again and again. You are free to move once it is away.',
    at: (lv, m) => ({ mp: lerp(10, 16, lv, m), pct: lerp(40, 65, lv, m), width: lerp(160, 200, lv, m), hits: 1, targets: 8, cooldown: 10 }),
  }),
  // Grapple Arrow (the player's pick from the trick arrows; movement only, no damage, no cooldown,
  // like Thunder Blink). world/grapple.js; its clock data/grapple.js.
  grapplearrow: skill({
    id: 'grapplearrow', name: 'Grapple Arrow', job: 'sunfeather', type: 'blink', fx: null, icon: 'grapplearrow', maxLevel: 10, weapons: ['bow'], movement: true,
    desc: 'Snap your bow up and loose a rope arrow: it bites in at the end of its reach, and you yank the rope and are reeled in along it, then flung on past, free in the air, to land on a ledge or get away. Up and ahead with no arrows held, straight up with Up, low and far ahead with forward alone; on the ground or in the air. It does no damage: it gets you where you want to be.',
    at: (lv, m) => ({ mp: lerp(6, 4, lv, m), reach: lerp(210, 250, lv, m) }),
  }),
  // Balloon Arrow (the player's pick from the trick arrows: a launch that floats down slowly, never
  // a hold). world/balloon.js; its clock data/balloon.js.
  balloonarrow: skill({
    id: 'balloonarrow', name: 'Balloon Arrow', job: 'sunfeather', type: 'attack', fx: null, icon: 'balloonarrow', maxLevel: 10, weapons: ['bow'],
    desc: 'Loose a quick arrow with a flat little balloon tied to its tail: it sticks in the first monster it hits, the balloon puffs up, and up the monster goes, dangling, then drifts slowly down, bobbing, until the balloon pops and it drops. Hit it as much as you like while it is up there. (Bosses are too heavy: the balloon just strains and pops.)',
    at: (lv, m) => ({ mp: lerp(8, 12, lv, m), pct: lerp(90, 140, lv, m), hits: 1, targets: 1, cooldown: 7 }),
  }),
  // Ricochet Arrow (the player's pick from the second round of trick arrows). world/ricochet.js; its
  // clock data/ricochet.js.
  ricochetarrow: skill({
    id: 'ricochetarrow', name: 'Ricochet Arrow', job: 'sunfeather', type: 'attack', fx: null, icon: 'ricochetarrow', maxLevel: 10, weapons: ['bow'],
    desc: 'Loose a quick arrow with a round rubber ball for a tip: it bonks the first monster it hits and boings off in a little hop onto the nearest one it has not hit yet, and on again, up to five bonks in all. With no one new in reach it bounces off onto the floor. You are free to move once it is away.',
    at: (lv, m) => ({ mp: lerp(8, 12, lv, m), pct: lerp(80, 120, lv, m), bounces: 5, jump: lerp(210, 250, lv, m), hits: 1, targets: 5, cooldown: 6 }),
  }),
  // Backflip Shot (the player's pick from the second round of trick arrows; a getaway, so no
  // cooldown, like Thunder Blink and the Grapple Arrow). world/backflip.js; its clock data/backflip.js.
  backflipshot: skill({
    id: 'backflipshot', name: 'Backflip Shot', job: 'sunfeather', type: 'attack', fx: null, icon: 'backflipshot', maxLevel: 10, weapons: ['bow'], movement: true,
    desc: 'Crouch and spring up and back in a backflip, away from them: at the top of it you loose three arrows fanned down at where you stood, then come round and land on your feet a good way back. Untouchable through the flip; on the ground or in the air.',
    at: (lv, m) => ({ mp: lerp(6, 4, lv, m), pct: lerp(60, 95, lv, m), hits: 1, targets: 3 }),
  }),

  // ---------- Thief ----------
  // (2026-12-05, the player: "Thief now", "Clear it": the Moon Moth's nine skills and her two paths'
  // twelve went, as the Warrior's, the Mage's and the Archer's did; old saves get their SP back,
  // core/save.js. Her new hotbar skills come here, a speedy shadow's.)
  // Phantom Rush (the player's pick). world/phantom.js; its clock data/phantom.js.
  phantomrush: skill({
    id: 'phantomrush', name: 'Phantom Rush', job: 'moonmoth', type: 'attack', fx: null, icon: 'phantomrush', maxLevel: 10, weapons: ['dagger'],
    desc: 'Flick down into a crouch and zip through the monsters ahead in a blur, spin round past the last of them, zip back through, and round and through once more, cutting everything you pass on every pass; the last pass cuts hardest and knocks them flying. You end up past them, skidding to a stop. Untouchable while you run.',
    at: (lv, m) => ({ mp: lerp(10, 16, lv, m), pct: lerp(70, 110, lv, m), hits: 3, targets: 8, cooldown: 8 }),
  }),
  // Whirl Dance (the player's pick, then: "whirl dance is a hold down skill"). world/whirldance.js;
  // its clock data/whirldance.js.
  whirldance: skill({
    id: 'whirldance', name: 'Whirl Dance', job: 'moonmoth', type: 'attack', fx: null, icon: 'whirldance', maxLevel: 10, weapons: ['dagger'], hold: true,
    desc: 'Rise up onto your toes and spin on the spot so fast you are a blur, for as long as you hold the key (up to three seconds), throwing daggers out all round you as you turn: to both sides, level and up on the slant, each one cutting everything it passes. Let go and a ring of daggers bursts out all round you at once, knocking them up and away, as you strike a pose.',
    at: (lv, m) => ({ mp: lerp(12, 18, lv, m), pct: lerp(30, 45, lv, m), hits: 8, targets: 8, cooldown: 9 }),
  }),
  // Shadow Dash (the player's pick: 8-way, air too, after-images, no damage, no cooldown).
  // world/sdash.js; its clock data/sdash.js.
  shadowdash: skill({
    id: 'shadowdash', name: 'Shadow Dash', job: 'moonmoth', type: 'blink', fx: null, icon: 'shadowdash', maxLevel: 10, weapons: ['dagger'],
    desc: 'Zip a good way in whichever direction the arrows hold (straight ahead with none): sideways, up, down or on a slant, on the ground or in the air, straight through any monster in the way, leaving a row of your shadows behind you. Untouchable for a moment as you go. It does no damage: it gets you where you want to be, as often as you like.',
    at: (lv, m) => ({ mp: lerp(6, 4, lv, m), reach: lerpf(1, 1.15, lv, m) }),
  }),
  // Twin Boomerang (the player's pick). world/twinboom.js; its clock data/twinboom.js.
  twinboomerang: skill({
    id: 'twinboomerang', name: 'Twin Boomerang', job: 'moonmoth', type: 'attack', fx: null, icon: 'twinboomerang', maxLevel: 10, weapons: ['dagger'],
    desc: 'Fling both daggers at once, one overhand, one underhand: they whirl out ahead on two loops, one high and one skimming the floor, cross at the far end and swing home crossing over, cutting everything they pass going and coming. You can run and jump while they are out, and they come home to wherever you are, but you cannot attack until you catch them.',
    at: (lv, m) => ({ mp: lerp(8, 12, lv, m), pct: lerp(60, 95, lv, m), reach: lerp(190, 250, lv, m), hits: 4, cooldown: 6 }),
  }),
  // Flash Storm (the player's pick). world/flashstorm.js; its clock data/flashstorm.js.
  flashstorm: skill({
    id: 'flashstorm', name: 'Flash Storm', job: 'moonmoth', type: 'attack', fx: null, icon: 'flashstorm', maxLevel: 10, weapons: ['dagger'],
    desc: 'Cross your daggers, shut your eyes, and vanish in a puff of smoke: a storm of quick cuts flashes in on everything ahead, a shadow of you striking from every side, now and then from above. Then you are back in the middle of them, low with both blades out wide, and you slowly slide them home: click, and every one of them is cut at once and popped up into the air. Untouchable while you are gone.',
    at: (lv, m) => ({ mp: lerp(14, 20, lv, m), pct: lerp(40, 60, lv, m), hits: 4, targets: 8, cooldown: 12 }),
  }),

  // ---------- Game Master (hidden) ----------
  gmsmite: skill({
    id: 'gmsmite', name: 'GM Smite', job: 'gamemaster', type: 'magic', fx: 'judgment', maxLevel: 1,
    desc: 'Strike every monster on screen with overwhelming light.',
    at: () => ({ mp: 0, power: 99999, hits: 1, targets: 40, range: { w: 700, h: 400, around: true }, delay: 0.3 }),
  }),
  gmhaste: skill({
    id: 'gmhaste', name: 'GM Haste', job: 'gamemaster', type: 'buff', fx: 'buff', maxLevel: 1,
    desc: 'Move and jump like the wind.',
    at: () => ({ mp: 0, duration: 3600, buff: { speed: 60, jump: 30 } }),
  }),
  gmblessing: skill({
    id: 'gmblessing', name: 'GM Blessing', job: 'gamemaster', type: 'passive', fx: null, maxLevel: 1,
    desc: 'Bonus to everything.',
    at: () => ({ passive: { matk: 500, watk: 500, maxHpPct: 1, critRate: 0.5 } }),
  }),

};

// The move each skill plays (see render/moves.js), chosen to fit the skill and its job.
const MOVES_BY_SKILL = {
  pebble: 'pebbleflick', quickstep: 'qstep',
  wrsteel: 'wrsteel', wrlunge: 'wrlunge', wrskylark: 'wrskylark', wrhook: 'wrhook', whirligig: 'wrwhirl2', bullrush: 'wrbull', earthsplitter: 'wrsplit', battleshout: 'wrshout', swordboomerang: 'wrthrow', leapslam: 'wrleap',
  meteorbonk: 'mgsummon', fireballgolf: 'mggolf', lightningrod: 'mgrod', blizzard: 'mgblizz', thunderblink: 'mgtblink', healingwave: 'mghwave',
  bombarrow: 'qvbomb', arrowrain: 'qvrain', grapplearrow: 'qvgrapple', balloonarrow: 'qvballoon', ricochetarrow: 'qvricochet', backflipshot: 'qvbackflip',
  phantomrush: 'tfphantom', flashstorm: 'tfstorm', twinboomerang: 'tfboom', shadowdash: 'tfsdash', whirldance: 'tfwhirl',
  gmsmite: 'castup', gmhaste: 'cheer',
};
for (const [id, move] of Object.entries(MOVES_BY_SKILL)) SKILLS[id].anim = move;

// Numbers for `skillId` at `level`, with the skill's max level passed through for scaling.
export function skillAt(skillId, level) {
  const s = SKILLS[skillId];
  return { ...s.at(level, s.maxLevel), lock: s.lock };
}

