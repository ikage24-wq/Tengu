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

  // ---------- Moon Moth (lilac and moon silver: spirit moths, sparkles, little gold crescents) ----------
  // The new Thief (docs/design/moon-moth.md; the old line was wiped 2026-11-16): a dagger in each
  // hand and a cloud of moths. Her cuts that land build Moondust (world/melee.js); the fuller it
  // runs the more she crits, and full (Full Moon) every basic attack sends a moth off to nip another
  // monster. The first pass: four skills and her mastery; four more and her paths come later.
  mothstep: skill({
    id: 'mothstep', anim: 'mmstep', name: 'Moth Step', job: 'moonmoth', type: 'attack', fx: null, icon: 'mothstep', school: 'moth', maxLevel: 10, movement: true,
    pathNames: { eclipse: 'Umbra Step', silkweaver: 'Silk Step' },
    desc: 'Break into a cloud of moths and re-form past them, turned round to cut whatever you passed through: a backstab on anything facing away. Nothing touches you while you\'re moths.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(8, 5), pct: k(90, 150), hits: 1, targets: 4,
        combo: [{ move: 'mmstep', dur: 0.38, step: k(140, 200), carry: 0.7, guard: 0.5, moths: [0.12, 0.5], strikes: [
          { at: 0.06, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'mmcloud', burstAt: 0, burstDur: 0.5 },
          // (Still moths, she turns round; she re-forms facing what she passed through and cuts it.)
          { at: 0.46, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, turn: true },
          { at: 0.62, school: 'moth', fx: 'mmhit', pct: k(90, 150), reach: k(160, 220), h: 60, targets: 4, knock: 120, turn: true, backstab: 1.5, burst: 'mmcloud', burstAt: 0, burstDur: 0.5, big: true, stop: 0.05 },
        ] }],
        // Umbra Step: she sinks into dark moths, flies on as them, and comes out of
        // them crouched low, both daggers cutting back.
        paths: { eclipse: [{ move: 'ecumbrastep', dur: 0.38, step: k(140, 200), carry: 0.7, guard: 0.5, moths: [0.12, 0.5], flight: 'ecflight', strikes: [
          { at: 0.06, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'eccloud', burstAt: 0, burstDur: 0.5 },
          { at: 0.46, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, turn: true },
          { at: 0.62, school: 'eclipse', fx: 'echit', pct: k(90, 150), reach: k(160, 220), h: 60, targets: 4, knock: 120, turn: true, backstab: 1.5, burst: 'eccloud', burstAt: 0, burstDur: 0.5, big: true, stop: 0.05 },
        ] }],
          // Silk Step: she bursts into pearl moths, flies on as them, and re-forms on a thread,
          // cutting back at what she passed and tying a thread on each.
          silkweaver: [{ move: 'svstep', dur: 0.38, step: k(140, 200), carry: 0.7, guard: 0.5, moths: [0.12, 0.5], flight: 'svflight', strikes: [
            { at: 0.06, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'svcloud', burstAt: 0, burstDur: 0.5 },
            { at: 0.46, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, turn: true },
            { at: 0.62, school: 'silk', fx: 'svhit', pct: k(90, 150), reach: k(160, 220), h: 60, targets: 4, knock: 120, turn: true, backstab: 1.5, thread: 1, burst: 'svcloud', burstAt: 0, burstDur: 0.5, big: true, stop: 0.05 },
          ] }] },
      };
    },
  }),
  wingflurry: skill({
    id: 'wingflurry', anim: 'mmflurry', name: 'Wing Flurry', job: 'moonmoth', type: 'attack', fx: null, icon: 'wingflurry', school: 'moth', maxLevel: 20,
    pathNames: { eclipse: 'Black Flurry', silkweaver: 'Silk Flurry' },
    desc: 'Cut six times in a blur, both daggers flashing, wing dust whirling off every cut; the last cut throws them back.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const per = k(34, 58);
      // (The Eclipse's Black Flurry: the same six cuts in her own move, dark crescents edged in gold.)
      const flurry = (move, school, fx, burst) => {
        const cut = (at, i) => ({ at, school, fx, pct: per, reach: 72, h: 58, targets: 3, knock: 8, arc: i % 2 ? [100, -200] : [-110, 200], thick: 6 });
        return [{ move, dur: 0.6, step: 10, strikes: [
          { ...cut(0.13, 0), burst, burstAt: 0.45, burstDur: 0.6 },
          ...[0.24, 0.34, 0.44, 0.55].map((at, i) => cut(at, i + 1)),
          { at: 0.76, school, fx, pct: Math.round(per * 1.8), reach: 76, h: 62, targets: 3, knock: 200, arc: [-150, 300], thick: 9, big: true, stop: 0.06, shake: 2 },
        ] }];
      };
      return {
        mp: k(8, 16), pct: per, hits: 6, targets: 3,
        combo: flurry('mmflurry', 'moth', 'mmhit', 'mmflurry'),
        // (Silk Flurry: the same six cuts trailing silk, the last tying a thread.)
        paths: { eclipse: flurry('ecflurry', 'eclipse', 'echit', 'ecflurry'), silkweaver: flurry('svflurry', 'silk', 'svhit', 'svflurry').map((st) => ({ ...st, strikes: st.strikes.map((x, i, all) => (i === all.length - 1 ? { ...x, thread: 1 } : x)) })) },
      };
    },
  }),
  mothswarm: skill({
    id: 'mothswarm', anim: 'mmswarm', name: 'Moth Swarm', job: 'moonmoth', type: 'attack', fx: null, icon: 'mothswarm', school: 'moth', maxLevel: 20,
    pathNames: { eclipse: 'Shadow Swarm', silkweaver: 'Silkmoth Swarm' },
    desc: 'Draw both daggers in to your chest, then fling your hands forward: a swarm of moths pours out ahead, nibbling through every monster in a line.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(12, 22), pct: k(150, 250), hits: 1, targets: 6,
        combo: [{ move: 'mmswarm', dur: 0.5, step: -4, strikes: [{ at: 0.48, school: 'moth', burst: 'mmhit', shot: 'mmswarm', pct: k(150, 250), range: 360, h: 80, targets: 6, pierce: true, knock: 120, speed: 400, big: true, stop: 0.04 }] }],
        // Shadow Swarm: she cups her hands at her chest and opens them like a book; the dark moths
        // pour out, their gold crescents lit.
        paths: { eclipse: [{ move: 'ecswarmcast', dur: 0.5, step: -4, strikes: [{ at: 0.48, school: 'eclipse', burst: 'echit', shot: 'ecswarm', pct: k(150, 250), range: 360, h: 80, targets: 6, pierce: true, knock: 120, speed: 400, big: true, stop: 0.04 }] }],
          // Silkmoth Swarm: she draws a thread round her fingers like a cat's cradle and pulls it open;
          // pearl moths pour through it, each one trailing a thread onto what it reaches.
          silkweaver: [{ move: 'svswarmcast', dur: 0.5, step: -4, strikes: [{ at: 0.48, school: 'silk', burst: 'svhit', shot: 'svswarm', pct: k(150, 250), range: 360, h: 80, targets: 6, pierce: true, knock: 100, speed: 400, thread: 1, big: true, stop: 0.04 }] }] },
      };
    },
  }),
  nighteyes: skill({
    id: 'nighteyes', name: 'Night Eyes', job: 'moonmoth', type: 'passive', grows: true, fx: null, icon: 'nighteyes',
    desc: 'You see best by moonlight: your cuts land truer, and they crit more often and harder.',
    at: (lv, m) => ({ passive: { acc: lerp(3, 25, lv, m), mastery: lerpf(0.1, 0.35, lv, m), critRate: lerpf(0.03, 0.1, lv, m), critDamage: lerpf(0.05, 0.2, lv, m) } }),
  }),
  midnightswarm: skill({
    id: 'midnightswarm', anim: 'mmmidnight', dmg: 2, name: 'Midnight Swarm', job: 'moonmoth', type: 'attack', fx: null, icon: 'midnightswarm', school: 'moth', maxLevel: 10, fullGauge: true,
    pathNames: { eclipse: 'New Moon', silkweaver: 'Pearl Moon' },
    desc: 'Finisher: needs a full Moondust, and spends it. Spring up as a full moon rises behind you, hang there with your daggers crossed while the moths gather, then throw your arms wide: the swarm pours down across the screen through every monster in front of you.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(26, 44), pct: k(170, 270), hits: 1, targets: 0,
        combo: [{ move: 'mmmidnight', dur: 1.35, step: 0, finisher: true, guard: 1.2, strikes: [
          { at: 0.2, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'mmmoon', burstAt: 0, burstDur: 1.4 },
          { at: 0.62, school: 'moth', fx: 'mmhit', pct: k(170, 270), reach: 520, h: 220, targets: 12, knock: 260, launch: 160, burst: 'mmpour', burstAt: 0.02, burstDur: 0.9, big: true, stop: 0.1, shake: 4 },
        ] }],
        // New Moon (the Eclipse's): she sinks to one knee and rises slowly as a dark moon in its
        // corona climbs behind her, then sweeps both arms down and the dark swarm pours.
        paths: { eclipse: [{ move: 'ecnewmoon', dur: 1.35, step: 0, finisher: true, guard: 1.2, strikes: [
          { at: 0.2, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'ecnewmoon', burstAt: 0, burstDur: 1.4 },
          { at: 0.62, school: 'eclipse', fx: 'echit', pct: k(170, 270), reach: 520, h: 220, targets: 12, knock: 260, launch: 160, burst: 'ecpour', burstAt: 0.02, burstDur: 0.9, big: true, stop: 0.1, shake: 4 },
        ] }],
          // Pearl Moon (the Silkweaver's): she spins a thread up over her head as a pearl moon rises
          // behind her, then draws it down; the pearl moths pour, tying two threads on all they reach.
          silkweaver: [{ move: 'svpearlmoon', dur: 1.35, step: 0, finisher: true, guard: 1.2, strikes: [
            { at: 0.2, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'svpearlmoon', burstAt: 0, burstDur: 1.4 },
            { at: 0.62, school: 'silk', fx: 'svhit', pct: k(170, 270), reach: 520, h: 220, targets: 12, knock: 220, launch: 140, thread: 2, burst: 'svpour', burstAt: 0.02, burstDur: 0.9, big: true, stop: 0.1, shake: 4 },
          ] }] },
      };
    },
  }),

  // The Moon Moth's second four (2026-11-16): a dodge buff, a blinding powder, a lure and a feint
  // (world/melee.js: Moth Veil, Dazzle Dust, Moonlure, Wing Feint). Her paths play them in their own
  // colours (`look`: 'ec' the Eclipse's, 'sv' the Silkweaver's).
  mothveil: skill({
    id: 'mothveil', anim: 'mmveil', name: 'Moth Veil', job: 'moonmoth', type: 'buff', fx: null, icon: 'mothveil', school: 'moth', maxLevel: 10,
    pathNames: { eclipse: 'Umbral Veil', silkweaver: 'Silk Veil' },
    desc: "Moths settle round you like a veil for a while: you're harder to hit, the veil takes some blows for you outright, and every blow that misses you sends a moth back to nip whoever swung.",
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const kf = (a, b) => lerpf(a, b, lv, m);
      // (`look`: which thief's moths circle her while it lasts, render/buffs.js.)
      const veil = (burst, look, move = 'mmveil') => [{ move, dur: 0.6, step: 0, strikes: [{ at: 0.5, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst, burstAt: 0, burstDur: 0.8, follow: true, grant: { id: 'mothveil', duration: k(30, 60), buff: { eva: k(8, 30), veil: kf(0.1, 0.25), look }, range: { w: 0, h: 0 } } }] }];
      return {
        mp: k(14, 24), pct: 0, hits: 0, targets: 0, duration: k(30, 60),
        combo: veil('mmveil', 0),
        paths: { eclipse: veil('ecveil', 1, 'ecveil'), silkweaver: veil('svveil', 2, 'svveil') },
      };
    },
  }),
  dazzledust: skill({
    id: 'dazzledust', anim: 'mmdust', name: 'Dazzle Dust', job: 'moonmoth', type: 'attack', fx: null, icon: 'dazzledust', school: 'moth', maxLevel: 20,
    pathNames: { eclipse: 'Corona Dust', silkweaver: 'Pearl Dust' },
    desc: "Blow a handful of glittering moon dust ahead. Every monster in the cloud is dazzled for a few seconds: it stumbles about instead of chasing you, can't land a hit on you, and your blows on it crit more often. (Bosses only give up the crits.)",
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const kf = (a, b) => lerpf(a, b, lv, m);
      // (The Silkweaver's pearl dust ties a thread on everything it dazzles: `thread`.)
      const dust = (look, school, move = 'mmdust', thread = undefined) => [{ move, dur: 0.5, step: -4, strikes: [{ at: 0.5, school, fx: `${look}hit`, look, pct: k(40, 70), reach: 170, h: 100, targets: 8, knock: 20, dazzle: kf(3, 6), thread, burst: `${look}dazzle`, burstAt: 0.1, burstDur: 0.8, gauge: 2, quiet: true, stop: 0.03 }] }];
      return {
        mp: k(10, 18), pct: k(40, 70), hits: 1, targets: 8, cooldown: 10,
        combo: dust('mm', 'moth'),
        paths: { eclipse: dust('ec', 'eclipse', 'ecdust'), silkweaver: dust('sv', 'silk', 'svdust', 1) },
      };
    },
  }),
  moonlure: skill({
    id: 'moonlure', anim: 'mmlure', name: 'Moonlure', job: 'moonmoth', type: 'attack', fx: null, icon: 'moonlure', school: 'moth', maxLevel: 20,
    pathNames: { eclipse: 'Eclipse Lantern', silkweaver: 'Silk Lantern' },
    desc: 'Toss a little moon lantern out onto the floor ahead. For a few seconds every monster round it wanders over and gathers under its light, gazing up and paying you no mind; then it pops in a burst of moths that hits them all. (Not bosses.)',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const kf = (a, b) => lerpf(a, b, lv, m);
      // (The Silkweaver's lantern ties two threads on everything its pop hits: `thread`.)
      const lure = (look, school, move = 'mmlure', thread = undefined) => [{ move, dur: 0.55, step: 0, strikes: [{ at: 0.55, school, look, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, thread, lure: { secs: kf(3, 5), r: k(220, 320), pct: k(150, 250) } }] }];
      return {
        mp: k(12, 22), pct: k(150, 250), hits: 1, targets: 10, cooldown: 12,
        combo: lure('mm', 'moth'),
        paths: { eclipse: lure('ec', 'eclipse', 'eclure'), silkweaver: lure('sv', 'silk', 'svlure', 2) },
      };
    },
  }),
  wingfeint: skill({
    id: 'wingfeint', anim: 'mmfeint', name: 'Wing Feint', job: 'moonmoth', type: 'attack', fx: null, icon: 'wingfeint', school: 'moth', maxLevel: 10,
    pathNames: { eclipse: 'Shadow Feint', silkweaver: 'Silk Feint' },
    desc: 'Fake a lunge, then flick a burst of moths off past the monsters ahead: they all turn to watch them go, frozen a moment with their backs to you, and every blow you land on them for a few seconds is a backstab.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const kf = (a, b) => lerpf(a, b, lv, m);
      // (The Silkweaver's ties a thread on each one it turns: `thread`.)
      const fake = (look, school, move = 'mmfeint', thread = undefined) => [{ move, dur: 0.42, step: 0, strikes: [{ at: 0.45, school, look, pct: 0, reach: 150, h: 90, targets: 6, knock: 0, feint: kf(1, 1.8), thread, quiet: true, gauge: 0 }] }];
      return {
        mp: k(8, 14), pct: 0, hits: 0, targets: 6, cooldown: 8,
        combo: fake('mm', 'moth'),
        paths: { eclipse: fake('ec', 'eclipse', 'ecfeint'), silkweaver: fake('sv', 'silk', 'svfeint', 1) },
      };
    },
  }),

  // ---------- Eclipse (the Moon Moth's damage path: eclipse violet and corona gold) ----------
  // docs/design/eclipse.md. The boss-killer. Her hits build Umbra (world/melee.js): the fuller it runs
  // the harder her crits land; full (Totality), every blow crits and Total Eclipse is ready. Some
  // blows leave marks (little eclipses) on monsters (`mark`), Umbral Edge spends them (`consume`) and
  // Total Eclipse sets them all off (`detonateAll`). She plays the Moon Moth's skills her own way
  // (their `paths`), and these are hers.
  shadowstep: skill({
    id: 'shadowstep', anim: 'ecstep', name: 'Shadow Step', job: 'eclipse', type: 'attack', fx: null, icon: 'shadowstep', school: 'eclipse', maxLevel: 10, movement: true,
    desc: 'Step into a disc of shadow and out of one behind the nearest monster ahead, already stabbing its back. Nothing touches you in between.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(10, 6), pct: k(140, 240), hits: 1, targets: 1,
        combo: [{ move: 'ecstep', dur: 0.36, step: 0, guard: 0.5, hide: [0.14, 0.42], strikes: [
          { at: 0.08, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'ecportal', burstAt: 0, burstDur: 0.45 },
          { at: 0.44, school: 'eclipse', fx: 'echit', pct: k(140, 240), reach: 64, h: 60, targets: 1, knock: 140, behind: k(170, 230), backstab: 1.5, burst: 'ecportal', burstAt: 0, burstDur: 0.45, big: true, stop: 0.07, shake: 2 },
        ] }],
      };
    },
  }),
  nighteye: skill({
    id: 'nighteye', anim: 'eceyecast', name: 'Eye of the Night', job: 'eclipse', type: 'attack', fx: null, icon: 'nighteye', school: 'eclipse', maxLevel: 20,
    desc: 'Flick your fingers open and three little eclipses fly at the nearest monsters: a little damage, and a mark on each that stays a while.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(8, 14), pct: k(60, 100), hits: 1, targets: 3,
        combo: [{ move: 'eceyecast', dur: 0.4, step: 0, strikes: [{ at: 0.42, school: 'eclipse', burst: 'echit', shot: 'eceye', fan: 3, pct: k(60, 100), range: 340, h: 100, knock: 30, speed: 560, mark: 1, stop: 0.03 }] }],
      };
    },
  }),
  umbraledge: skill({
    id: 'umbraledge', anim: 'ecedge', dmg: 1.2, name: 'Umbral Edge', job: 'eclipse', type: 'attack', fx: null, icon: 'umbraledge', school: 'eclipse', maxLevel: 20,
    desc: 'Two slow, deep stabs into one monster. Every mark on it makes the second far harder (and spends the marks).',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(14, 24), pct: k(200, 330), hits: 2, targets: 1, cooldown: 4,
        combo: [{ move: 'ecedge', dur: 0.6, step: 6, strikes: [
          { at: 0.32, school: 'eclipse', fx: 'echit', pct: k(80, 130), reach: 66, h: 56, targets: 1, knock: 10, pierce: true },
          { at: 0.7, school: 'eclipse', fx: 'echit', pct: k(200, 330), reach: 70, h: 60, targets: 1, knock: 220, pierce: true, consume: 0.6, burst: 'ecedge', burstAt: 0.6, burstDur: 0.6, big: true, stop: 0.12, shake: 3 },
        ] }],
      };
    },
  }),
  corona: skill({
    id: 'corona', anim: 'eccorona', name: 'Corona', job: 'eclipse', type: 'attack', fx: null, icon: 'corona', school: 'eclipse', maxLevel: 20,
    desc: 'Spin once with both daggers out and a ring of gold fire flares all round you, burning and marking everything in it.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(14, 26), pct: k(130, 220), hits: 1, targets: 8,
        combo: [{ move: 'eccorona', dur: 0.5, step: 0, strikes: [{ at: 0.5, school: 'eclipse', fx: 'echit', pct: k(130, 220), reach: 150, h: 110, around: true, targets: 8, knock: 160, launch: 120, mark: 1, burst: 'ecringbig', burstAt: 0, burstDur: 0.65, big: true, stop: 0.07, shake: 3 }] }],
      };
    },
  }),
  umbralmastery: skill({
    id: 'umbralmastery', name: 'Umbral Mastery', job: 'eclipse', type: 'passive', grows: true, fx: null, icon: 'umbralmastery',
    desc: 'The dark is where you work best: truer, steadier cuts, and your crits land much harder.',
    at: (lv, m) => ({ passive: { acc: lerp(4, 30, lv, m), mastery: lerpf(0.15, 0.4, lv, m), critDamage: lerpf(0.1, 0.35, lv, m), critRate: lerpf(0.02, 0.06, lv, m) } }),
  }),
  totaleclipse: skill({
    id: 'totaleclipse', anim: 'ectotal', dmg: 1.6, name: 'Total Eclipse', job: 'eclipse', type: 'attack', fx: null, icon: 'totaleclipse', school: 'eclipse', maxLevel: 10, fullGauge: true,
    desc: 'Finisher: needs a full Umbra, and spends it. The moon slides over the sun and the screen goes dark but for the corona; you vanish and strike from monster to monster, marking each, then the diamond ring flashes on the rim and every mark on the screen goes off at once.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const flick = (at) => ({ at, school: 'eclipse', fx: 'echit', pct: k(60, 100), reach: 300, h: 160, around: true, targets: 8, knock: 30, mark: 1, gauge: 0, stop: 0.03 });
      return {
        mp: k(30, 50), pct: k(240, 400), hits: 4, targets: 12,
        combo: [{ move: 'ectotal', dur: 1.5, step: 0, finisher: true, guard: 1.4, hide: [0.26, 0.66], strikes: [
          { at: 0.12, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'ectotal', burstAt: 0, burstDur: 1.6 },
          flick(0.32), flick(0.44), flick(0.56),
          { at: 0.76, school: 'eclipse', fx: 'echit', pct: k(240, 400), reach: 400, h: 200, around: true, targets: 12, knock: 300, launch: 300, detonateAll: k(60, 100), burst: 'ecdiamond', burstAt: 0, burstDur: 0.7, big: true, stop: 0.14, shake: 6, gauge: 0 },
        ] }],
      };
    },
  }),

  // ---------- Sunfeather (the new Archer: sunrise gold and peach, light arrows and sunbirds) ----------
  // docs/design/sunfeather.md. Her shots that land build Daybreak (world/melee.js), more for each
  // landed in a row; the fuller it runs the faster she shoots; full (Sunrise), every basic shot fans
  // into three. Her paths play these their own way (`paths`): the Phoenix with her crossbow, in flame;
  // the Songbird in song.
  skyhop: skill({
    id: 'skyhop', anim: 'sfskyhop', name: 'Sky Hop', job: 'sunfeather', type: 'attack', fx: null, icon: 'skyhop', school: 'sun', maxLevel: 10, movement: true,
    pathNames: { phoenix: 'Flame Hop', songbird: 'Song Hop' },
    desc: 'Backflip away from them, high and light, and shoot down at them from the top of it.',
    weapons: ['bow', 'crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const hop = (move, school, shot, burst, more = {}) => [{ move, dur: 0.52, step: -k(90, 130), carry: 0.6, guard: 0.5, swing: true, strikes: [
        { at: 0.03, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, hop: 360 },
        { at: 0.5, school, burst, shot, pct: k(110, 180), range: 320, h: 150, drop: 110, targets: 3, knock: 80, speed: 920, big: true, stop: 0.04, ...more },
      ] }];
      return { mp: k(8, 5), pct: k(110, 180), hits: 1, targets: 3, combo: hop('sfskyhop', 'sun', 'sfarrowbig', 'sfhitbig'), paths: { phoenix: hop('phskyhop', 'fire', 'phboltbig', 'phhitbig', { burn: { pct: 0.12, secs: 3 }, burnLook: 'ph' }), songbird: hop('sbskyhop', 'song', 'sbarrowbig', 'sbhitbig') } };
    },
  }),
  sparrowvolley: skill({
    id: 'sparrowvolley', anim: 'sfvolley', name: 'Sparrow Volley', job: 'sunfeather', type: 'attack', fx: null, icon: 'sparrowvolley', school: 'sun', maxLevel: 20,
    pathNames: { phoenix: 'Ember Volley', songbird: 'Songbird Volley' },
    desc: 'Loose five arrows fanned out; they turn into sunbirds on the wing and fly at the five nearest monsters.',
    weapons: ['bow', 'crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(8, 15), pct: k(70, 115), hits: 1, targets: 5,
        combo: [{ move: 'sfvolley', dur: 0.48, step: -4, strikes: [{ at: 0.52, school: 'sun', burst: 'sfbird', shot: 'sfbirdshot', fan: 5, pct: k(70, 115), range: 380, h: 120, knock: 40, speed: 560, stop: 0.03 }] }],
        // (Ember Volley: five little fire birds, setting alight what they reach.)
        paths: { phoenix: [{ move: 'phvolley', dur: 0.5, step: -6, strikes: [{ at: 0.54, school: 'fire', burst: 'phbird', shot: 'phbirdshot', fan: 5, pct: k(70, 115), range: 380, h: 120, knock: 40, speed: 560, stop: 0.03, burn: { pct: 0.12, secs: 3 }, burnLook: 'ph' }] }],
          // (Songbird Volley: five bluebirds singing as they fly.)
          songbird: [{ move: 'sbvolley', dur: 0.48, step: -4, strikes: [{ at: 0.52, school: 'song', burst: 'sbbird', shot: 'sbbirdshot', fan: 5, pct: k(70, 115), range: 380, h: 120, knock: 40, speed: 560, stop: 0.03 }] }] },
      };
    },
  }),
  sunbeamshot: skill({
    id: 'sunbeamshot', anim: 'sfbeam', dmg: 1.1, name: 'Sunbeam Shot', job: 'sunfeather', type: 'attack', fx: null, icon: 'sunbeamshot', school: 'sun', maxLevel: 20,
    pathNames: { phoenix: 'Flare Bolt', songbird: 'Sunsong Beam' },
    desc: 'A long, slow draw, the arrow glowing brighter and brighter, then a beam of light through everything in line.',
    weapons: ['bow', 'crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const beam = (move, look, school, more = {}) => [{ move, dur: 0.9, step: -6, strikes: [
        { at: 0.05, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: `${look}charge`, burstAt: 0, burstDur: 0.58, follow: true },
        { at: 0.66, school, burst: `${look}hitbig`, shot: `${look}beamshot`, muzzle: `${look}beamline`, pct: k(200, 330), range: 460, h: 64, targets: 8, pierce: true, knock: 220, speed: 1700, big: true, stop: 0.08, shake: 3, ...more },
      ] }];
      return {
        mp: k(14, 26), pct: k(200, 330), hits: 1, targets: 8,
        combo: beam('sfbeam', 'sf', 'sun'),
        paths: { phoenix: beam('phbeam', 'ph', 'fire', { burn: { pct: 0.12, secs: 3 }, burnLook: 'ph' }), songbird: beam('sbbeam', 'sb', 'song') },
      };
    },
  }),
  featherrain: skill({
    id: 'featherrain', anim: 'sfrainshot', name: 'Feather Rain', job: 'sunfeather', type: 'attack', fx: null, icon: 'featherrain', school: 'sun', maxLevel: 20,
    pathNames: { phoenix: 'Cinder Rain', songbird: 'Note Rain' },
    desc: 'Loose an arrow high into the sky: it bursts, and feathers of light rain down on everything over the ground ahead.',
    weapons: ['bow', 'crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const rainShot = (move, look, school, more = {}) => [{ move, dur: 0.6, step: 0, strikes: [
        { at: 0.42, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: `${look}upshot`, burstAt: 0, burstDur: 0.5 },
        { at: 0.5, school, rain: 10, rainCap: 3, rainFrom: 30, rainW: 280, span: 0.6, targets: 8, pct: k(45, 75), knock: 20, rainFx: `${look}featherfall`, burst: `${look}hit`, ...more },
      ] }];
      return {
        mp: k(12, 22), pct: k(45, 75), hits: 10, targets: 8,
        combo: rainShot('sfrainshot', 'sf', 'sun'),
        paths: { phoenix: rainShot('phrainshot', 'ph', 'fire', { burn: { pct: 0.12, secs: 3 }, burnLook: 'ph' }), songbird: rainShot('sbrainshot', 'sb', 'song') },
      };
    },
  }),
  goldenhour: skill({
    id: 'goldenhour', anim: 'sfgolden', name: 'Golden Hour', job: 'sunfeather', type: 'buff', fx: null, icon: 'goldenhour', school: 'sun', maxLevel: 10,
    pathNames: { phoenix: 'Kindle', songbird: 'Golden Song' },
    desc: 'Hold your bow up to the light and let the golden hour settle on you: for a while you shoot faster and your shots hit harder.',
    weapons: ['bow', 'crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const kf = (a, b) => lerpf(a, b, lv, m);
      const grant = { id: 'goldenhour', duration: k(30, 60), buff: { attackSpeed: kf(0.06, 0.15), watk: k(4, 16) }, range: { w: 0, h: 0 } };
      // (The Songbird's Golden Song reaches the party round her: `range`.)
      const glow = (move, burst, range = grant.range) => [{ move, dur: 0.7, step: 0, strikes: [{ at: 0.55, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst, burstAt: 0, burstDur: 0.9, follow: true, grant: { ...grant, range } }] }];
      return {
        mp: k(16, 26), pct: 0, hits: 0, targets: 0, duration: k(30, 60), cooldown: 60,
        combo: glow('sfgolden', 'sfgolden'),
        paths: { phoenix: glow('phkindle', 'phgolden'), songbird: glow('sbgolden', 'sbgolden', { w: 520, h: 240 }) },
      };
    },
  }),
  pinfeather: skill({
    id: 'pinfeather', anim: 'sfpin', name: 'Pin Feather', job: 'sunfeather', type: 'attack', fx: null, icon: 'pinfeather', school: 'sun', maxLevel: 10,
    pathNames: { phoenix: 'Brand Pin', songbird: 'Hush Pin' },
    desc: 'A heavy arrow at the first monster in line: it pins it where it stands, a gold feather stuck in it, for a couple of seconds.',
    weapons: ['bow', 'crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const kf = (a, b) => lerpf(a, b, lv, m);
      const pin = (move, look, school, more = {}) => [{ move, dur: 0.55, step: -6, strikes: [{ at: 0.56, school, burst: `${look}hitbig`, shot: `${look}pinshot`, pinLook: look, pct: k(110, 180), range: 330, h: 60, knock: 0, pin: kf(1.5, 2.5), speed: 1050, big: true, stop: 0.05, shake: 1, ...more }] }];
      return {
        mp: k(8, 14), pct: k(110, 180), hits: 1, targets: 1, cooldown: 6,
        combo: pin('sfpin', 'sf', 'sun'),
        // (Hush Pin: the Songbird's arrow sings it to sleep instead.)
        paths: { phoenix: pin('phpin', 'ph', 'fire', { burn: { pct: 0.12, secs: 3 }, burnLook: 'ph' }), songbird: pin('sbpin', 'sb', 'song', { pin: undefined, sleep: kf(1.8, 3) }) },
      };
    },
  }),
  dawneyes: skill({
    id: 'dawneyes', name: 'Dawn Eyes', job: 'sunfeather', type: 'passive', grows: true, fx: null, icon: 'dawneyes',
    desc: 'You see best in the first light: your shots land truer and steadier, and they crit more often.',
    at: (lv, m) => ({ passive: { acc: lerp(3, 25, lv, m), mastery: lerpf(0.1, 0.35, lv, m), critRate: lerpf(0.03, 0.1, lv, m), critDamage: lerpf(0.05, 0.15, lv, m) } }),
  }),
  sunrisevolley: skill({
    id: 'sunrisevolley', anim: 'sfsunrise', dmg: 1.4, name: 'Sunrise Volley', job: 'sunfeather', type: 'attack', fx: null, icon: 'sunrisevolley', school: 'sun', maxLevel: 10, fullGauge: true,
    pathNames: { phoenix: 'Firestorm', songbird: 'Dawn Chorus' },
    desc: 'Finisher: needs a full Daybreak, and spends it. The sun rises behind you; you loose one great arrow straight up, and it bursts into a storm of light arrows raining down across the screen.',
    weapons: ['bow', 'crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const storm = (move, look, school, more = {}) => [{ move, dur: 1.4, step: 0, finisher: true, guard: 1.2, strikes: [
        { at: 0.08, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: `${look}sun`, burstAt: 0, burstDur: 1.6 },
        { at: 0.42, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: `${look}upbig`, burstAt: 0, burstDur: 0.6 },
        { at: 0.56, school, rain: 16, rainCap: 5, rainFrom: -40, rainW: 560, span: 0.6, targets: 12, pct: k(90, 150), knock: 60, rainFx: `${look}lightfall`, burst: `${look}hitbig`, big: true, stop: 0.05, shake: 3, gauge: 0, ...more },
      ] }];
      return {
        mp: k(26, 44), pct: k(90, 150), hits: 16, targets: 12,
        combo: storm('sfsunrise', 'sf', 'sun'),
        paths: { phoenix: storm('phsunrise', 'ph', 'fire', { burn: { pct: 0.12, secs: 3 }, burnLook: 'ph' }), songbird: storm('sbsunrise', 'sb', 'song') },
      };
    },
  }),

  // ---------- Phoenix (the Sunfeather's damage path: flame orange, crimson and gold; crossbow) ----------
  // docs/design/sunfeather.md. Her bolts set what they hit alight (`burn`, in her flames: `burnLook`)
  // and build Kindling (world/melee.js); the fuller it runs the harder her burns bite; full (Blaze)
  // every bolt bursts where it lands. She plays the Sunfeather's skills her own way (their `paths`).
  flamewing: skill({
    id: 'flamewing', anim: 'phwing', name: 'Flame Wing', job: 'phoenix', type: 'attack', fx: null, icon: 'flamewing', school: 'fire', maxLevel: 10, movement: true,
    desc: 'Flame wings flare from your back and carry you forward low over the ground; you land turned round and everything you passed over is burning.',
    weapons: ['crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(10, 6), pct: k(100, 170), hits: 1, targets: 5,
        combo: [{ move: 'phwing', dur: 0.48, step: k(150, 200), carry: 0.62, guard: 0.5, strikes: [
          { at: 0.04, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'phwings', burstAt: 0, burstDur: 0.55, follow: true },
          { at: 0.5, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, turn: true },
          { at: 0.66, school: 'fire', fx: 'phhit', burnLook: 'ph', pct: k(100, 170), reach: k(150, 210), h: 64, targets: 5, knock: 90, turn: true, burn: { pct: 0.12, secs: 3 }, big: true, stop: 0.05 },
        ] }],
      };
    },
  }),
  firebrandbolt: skill({
    id: 'firebrandbolt', anim: 'phbrand', name: 'Firebrand Bolt', job: 'phoenix', type: 'attack', fx: null, icon: 'firebrandbolt', school: 'fire', maxLevel: 20,
    desc: 'Crank hard and loose a burning bolt through everything in line, setting all of them alight.',
    weapons: ['crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(12, 22), pct: k(150, 250), hits: 1, targets: 8,
        combo: [{ move: 'phbrand', dur: 0.62, step: -8, strikes: [{ at: 0.62, school: 'fire', burst: 'phhitbig', burnLook: 'ph', shot: 'phboltbig', pct: k(150, 250), range: 420, h: 60, targets: 8, pierce: true, knock: 160, speed: 1100, burn: { pct: 0.15, secs: 4 }, big: true, stop: 0.06, shake: 2 }] }],
      };
    },
  }),
  emberspread: skill({
    id: 'emberspread', anim: 'phember', name: 'Ember Spread', job: 'phoenix', type: 'attack', fx: null, icon: 'emberspread', school: 'fire', maxLevel: 20,
    desc: 'Five burning bolts fanned out at close range, knocking them back and setting them alight.',
    weapons: ['crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(12, 22), pct: k(70, 115), hits: 1, targets: 5,
        combo: [{ move: 'phember', dur: 0.56, step: -16, strikes: [{ at: 0.56, school: 'fire', burst: 'phhit', burnLook: 'ph', shot: 'phbolt', fan: 5, pct: k(70, 115), range: 230, h: 110, knock: 170, speed: 900, burn: { pct: 0.12, secs: 3 }, big: true, stop: 0.05, shake: 2 }] }],
      };
    },
  }),
  smoulder: skill({
    id: 'smoulder', anim: 'phsmoulder', dmg: 1.1, name: 'Smoulder', job: 'phoenix', type: 'attack', fx: null, icon: 'smoulder', school: 'fire', maxLevel: 20,
    desc: 'A slow, careful shot: the bolt sticks in one monster and smoulders, then bursts a moment later, hard, spreading its fire to those beside it.',
    weapons: ['crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(14, 24), pct: k(260, 420), hits: 2, targets: 1, cooldown: 5,
        combo: [{ move: 'phsmoulder', dur: 0.62, step: -6, strikes: [{ at: 0.62, school: 'fire', burst: 'phhit', shot: 'phboltbig', pct: k(60, 100), range: 360, h: 60, knock: 20, speed: 1050, smoulder: { pct: k(260, 420), secs: 1.5 }, stop: 0.04 }] }],
      };
    },
  }),
  phoenixmastery: skill({
    id: 'phoenixmastery', name: 'Phoenix Mastery', job: 'phoenix', type: 'passive', grows: true, fx: null, icon: 'phoenixmastery',
    desc: 'The crossbow sits in your hands like part of you: truer, steadier bolts, and harder crits.',
    at: (lv, m) => ({ passive: { acc: lerp(4, 30, lv, m), mastery: lerpf(0.15, 0.4, lv, m), critRate: lerpf(0.03, 0.08, lv, m), critDamage: lerpf(0.1, 0.3, lv, m) } }),
  }),
  rebirth: skill({
    id: 'rebirth', anim: 'phrebirth', dmg: 1.5, name: 'Rebirth', job: 'phoenix', type: 'attack', fx: null, icon: 'rebirth', school: 'fire', maxLevel: 10, fullGauge: true,
    desc: 'Finisher: needs a full Kindling, and spends it. Down on one knee, a great bolt into the sky: a phoenix bursts out of it and sweeps down across the screen in flame, burning everything in front of you, then rises.',
    weapons: ['crossbow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(30, 50), pct: k(260, 420), hits: 1, targets: 12,
        combo: [{ move: 'phrebirth', dur: 1.5, step: 0, finisher: true, guard: 1.4, strikes: [
          { at: 0.12, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'phupbig', burstAt: 0, burstDur: 0.7 },
          { at: 0.36, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'phsweep', burstAt: 0, burstDur: 1.0 },
          { at: 0.6, school: 'fire', fx: 'phhitbig', burnLook: 'ph', pct: k(260, 420), reach: 520, h: 220, targets: 12, knock: 260, launch: 200, burn: { pct: 0.2, secs: 5 }, big: true, stop: 0.1, shake: 5, gauge: 0 },
          { at: 0.8, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'phpillar', burstAt: 0, burstDur: 0.8 },
        ] }],
      };
    },
  }),

  // ---------- Songbird (the Sunfeather's support path: sky blue, sunny yellow and white) ----------
  // docs/design/sunfeather.md. The party's healer with a bow. Her shots and heals build Melody
  // (world/melee.js); the fuller it runs the more her heals mend; full (Chorus) every basic shot that
  // lands mends the party round her. She plays the Sunfeather's skills her own way (their `paths`).
  songstep: skill({
    id: 'songstep', anim: 'sbstep', name: 'Song Step', job: 'songbird', type: 'attack', fx: null, icon: 'songstep', school: 'song', maxLevel: 10, movement: true,
    desc: 'Glide forward on a ribbon of music, light as a bird, and turn to shoot back at whatever you passed. Nothing touches you on the ribbon.',
    weapons: ['bow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(10, 6), pct: k(100, 170), hits: 1, targets: 3,
        combo: [{ move: 'sbstep', dur: 0.5, step: k(150, 200), carry: 0.55, guard: 0.5, strikes: [
          { at: 0.04, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'sbribbon', burstAt: 0, burstDur: 0.6 },
          { at: 0.68, school: 'song', burst: 'sbhitbig', shot: 'sbarrowbig', turn: true, pct: k(100, 170), range: 320, h: 70, targets: 3, pierce: true, knock: 120, speed: 900, big: true, stop: 0.04 },
        ] }],
      };
    },
  }),
  healingmelody: skill({
    id: 'healingmelody', anim: 'sbmelody', name: 'Healing Melody', job: 'songbird', type: 'buff', fx: null, icon: 'healingmelody', school: 'song', maxLevel: 20, party: true,
    desc: 'Sing a few bright notes: they drift out round you and mend you and everyone in your party nearby.',
    weapons: ['bow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const kf = (a, b) => lerpf(a, b, lv, m);
      return {
        mp: k(20, 40), pct: 0, hits: 0, targets: 0, cooldown: 4,
        combo: [{ move: 'sbmelody', dur: 0.7, step: 0, strikes: [{ at: 0.5, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, heal: kf(0.12, 0.3), healR: 280, burst: 'sbmelody', burstAt: 0, burstDur: 0.9, follow: true }] }],
      };
    },
  }),
  lullaby: skill({
    id: 'lullaby', anim: 'sblullaby', name: 'Lullaby', job: 'songbird', type: 'attack', fx: null, icon: 'lullaby', school: 'song', maxLevel: 10,
    desc: 'A slow, soft arrow trailing a lullaby: every monster it passes through drifts off to sleep for a while.',
    weapons: ['bow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const kf = (a, b) => lerpf(a, b, lv, m);
      return {
        mp: k(12, 20), pct: k(50, 80), hits: 1, targets: 4, cooldown: 10,
        combo: [{ move: 'sblullaby', dur: 0.6, step: 0, strikes: [{ at: 0.58, school: 'song', burst: 'sbhit', shot: 'sblullabyshot', pct: k(50, 80), range: 360, h: 70, targets: 4, pierce: true, knock: 0, sleep: kf(2, 3.5), speed: 420, stop: 0.03 }] }],
      };
    },
  }),
  anthem: skill({
    id: 'anthem', anim: 'sbanthem', name: 'Anthem', job: 'songbird', type: 'buff', fx: null, icon: 'anthem', school: 'song', maxLevel: 10, party: true,
    desc: 'Raise your bow and sing out: for a while you and your party nearby hit harder and stand steadier.',
    weapons: ['bow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const kf = (a, b) => lerpf(a, b, lv, m);
      const grant = { id: 'anthem', duration: k(30, 60), buff: { watk: k(6, 20), dmgCut: kf(0.05, 0.12) }, range: { w: 520, h: 240 } };
      return {
        mp: k(20, 34), pct: 0, hits: 0, targets: 0, duration: k(30, 60), cooldown: 60,
        combo: [{ move: 'sbanthem', dur: 0.8, step: 0, strikes: [{ at: 0.55, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'sbanthem', burstAt: 0, burstDur: 1, follow: true, grant }] }],
      };
    },
  }),
  songbirdmastery: skill({
    id: 'songbirdmastery', name: 'Songbird Mastery', job: 'songbird', type: 'passive', grows: true, fx: null, icon: 'songbirdmastery',
    desc: 'Your bow and your voice keep time together: truer shots, and your heals mend more.',
    at: (lv, m) => ({ passive: { acc: lerp(4, 30, lv, m), mastery: lerpf(0.15, 0.4, lv, m), healBoost: lerpf(0.05, 0.25, lv, m) } }),
  }),
  grandchorus: skill({
    id: 'grandchorus', anim: 'sbchorus', dmg: 1.3, name: 'Grand Chorus', job: 'songbird', type: 'attack', fx: null, icon: 'grandchorus', school: 'song', maxLevel: 10, fullGauge: true, party: true,
    desc: 'Finisher: needs a full Melody, and spends it. A flock of songbirds gathers round you and sings: a wave of music mends your whole party, brings back the fallen, and hits every monster in front of you.',
    weapons: ['bow'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      const kf = (a, b) => lerpf(a, b, lv, m);
      return {
        mp: k(30, 50), pct: k(200, 330), hits: 1, targets: 12,
        combo: [{ move: 'sbchorus', dur: 1.4, step: 0, finisher: true, guard: 1.3, strikes: [
          { at: 0.1, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'sbflock', burstAt: 0, burstDur: 1.3 },
          { at: 0.56, school: 'song', fx: 'sbhitbig', pct: k(200, 330), reach: 480, h: 220, targets: 12, knock: 200, launch: 140, heal: kf(0.25, 0.45), healR: 400, revive: kf(0.3, 0.5), reviveR: 400, burst: 'sbwave', burstAt: 0, burstDur: 0.9, big: true, stop: 0.08, shake: 3, gauge: 0 },
        ] }],
      };
    },
  }),

  // ---------- Silkweaver (the Moon Moth's control path: pearl silk and gold thread) ----------
  // docs/design/silkweaver.md. The controller. Her blows tie threads (`thread`, world/melee.js) that
  // slow what they catch; the third wraps it in a cocoon, helpless, taking more from her blows. Her
  // hits build Spool; full, every blow ties a thread and Moonspun Cocoon is ready. She plays the Moon
  // Moth's skills her own way (their `paths`), and these are hers.
  silkswing: skill({
    id: 'silkswing', anim: 'svswing', name: 'Silk Swing', job: 'silkweaver', type: 'attack', fx: null, icon: 'silkswing', school: 'silk', maxLevel: 10, movement: true,
    desc: 'Cast a thread up high and swing forward on it over the monsters, landing beyond them and cutting back at everything you passed, a thread on each. Nothing touches you on the swing.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(10, 6), pct: k(110, 180), hits: 1, targets: 4,
        combo: [{ move: 'svswing', dur: 0.5, step: k(170, 230), carry: 0.6, guard: 0.6, swing: true, strikes: [
          { at: 0.02, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, hop: 380, burst: 'svswing', burstAt: 0, burstDur: 0.55, follow: true },
          { at: 0.58, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, turn: true },
          { at: 0.74, school: 'silk', fx: 'svhit', pct: k(110, 180), reach: k(170, 230), h: 70, targets: 4, knock: 100, turn: true, thread: 1, big: true, stop: 0.05 },
        ] }],
      };
    },
  }),
  bindingthread: skill({
    id: 'bindingthread', anim: 'svthreadcast', name: 'Binding Thread', job: 'silkweaver', type: 'attack', fx: null, icon: 'bindingthread', school: 'silk', maxLevel: 20,
    desc: 'Fling a spray of threads off your fingertips: they catch the five nearest monsters ahead, a little damage and a thread on each.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(8, 14), pct: k(60, 100), hits: 1, targets: 5,
        combo: [{ move: 'svthreadcast', dur: 0.4, step: 0, strikes: [{ at: 0.44, school: 'silk', burst: 'svhit', shot: 'svthread', fan: 5, pct: k(60, 100), range: 360, h: 110, knock: 20, speed: 640, thread: 1, stop: 0.03 }] }],
      };
    },
  }),
  reelin: skill({
    id: 'reelin', anim: 'svreel', dmg: 1.1, name: 'Reel In', job: 'silkweaver', type: 'attack', fx: null, icon: 'reelin', school: 'silk', maxLevel: 20,
    desc: "Grab every thread you've tied near you and haul: the threaded monsters are yanked in to you and cut as they arrive, harder for every thread on them (cocoons count as three).",
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(14, 24), pct: k(110, 180), hits: 1, targets: 8, cooldown: 4,
        combo: [{ move: 'svreel', dur: 0.56, step: -6, strikes: [{ at: 0.42, school: 'silk', fx: 'svhit', pct: k(110, 180), reach: 340, h: 120, targets: 8, reel: 0.35, knock: 0, burst: 'svknot', burstAt: 0.08, burstDur: 0.5, big: true, stop: 0.07, shake: 2 }] }],
      };
    },
  }),
  spindle: skill({
    id: 'spindle', anim: 'svspindle', name: 'Spindle', job: 'silkweaver', type: 'attack', fx: null, icon: 'spindle', school: 'silk', maxLevel: 20,
    desc: 'Spin like a spindle with both daggers out, silk whirling out round you: everything near is cut twice, and each cut ties a thread.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(14, 26), pct: k(70, 120), hits: 2, targets: 8,
        combo: [{ move: 'svspindle', dur: 0.56, step: 0, strikes: [
          { at: 0.32, school: 'silk', fx: 'svhit', pct: k(70, 120), reach: 130, h: 100, around: true, targets: 8, knock: 20, thread: 1, burst: 'svwhirl', burstAt: 0, burstDur: 0.62 },
          { at: 0.66, school: 'silk', fx: 'svhit', pct: k(70, 120), reach: 130, h: 100, around: true, targets: 8, knock: 120, launch: 100, thread: 1, big: true, stop: 0.06, shake: 2 },
        ] }],
      };
    },
  }),
  weavermastery: skill({
    id: 'weavermastery', name: "Weaver's Mastery", job: 'silkweaver', type: 'passive', grows: true, fx: null, icon: 'weavermastery',
    desc: 'Your hands know the silk by heart: truer, steadier cuts, and your threads and cocoons last longer (up to 40% longer).',
    at: (lv, m) => ({ passive: { acc: lerp(4, 30, lv, m), mastery: lerpf(0.15, 0.4, lv, m), critRate: lerpf(0.02, 0.06, lv, m) } }),
  }),
  moonspun: skill({
    id: 'moonspun', anim: 'svmoonspun', dmg: 1.5, name: 'Moonspun Cocoon', job: 'silkweaver', type: 'attack', fx: null, icon: 'moonspun', school: 'silk', maxLevel: 10, fullGauge: true,
    desc: 'Finisher: needs a full Spool, and spends it. A pearl moon rises behind you like a great spool of silk; threads shoot out to every monster in front of you and wrap them all in cocoons; then you pull the threads tight and every cocoon bursts.',
    weapons: ['dagger'],
    at: (lv, m) => {
      const k = (a, b) => lerp(a, b, lv, m);
      return {
        mp: k(30, 50), pct: k(240, 400), hits: 2, targets: 12,
        combo: [{ move: 'svmoonspun', dur: 1.5, step: 0, finisher: true, guard: 1.4, strikes: [
          { at: 0.12, pct: 0, reach: 0, h: 0, targets: 0, quiet: true, gauge: 0, burst: 'svmoon', burstAt: 0, burstDur: 1.6 },
          { at: 0.42, school: 'silk', fx: 'svhit', pct: k(50, 80), reach: 440, h: 220, targets: 12, knock: 0, thread: 3, lines: true, gauge: 0, stop: 0.03 },
          { at: 0.78, school: 'silk', fx: 'svhit', pct: k(240, 400), reach: 440, h: 220, targets: 12, knock: 260, launch: 200, unwrap: true, burst: 'svburst', burstAt: 0.35, burstDur: 0.7, big: true, stop: 0.12, shake: 5, gauge: 0 },
        ] }],
      };
    },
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
  gmsmite: 'castup', gmhaste: 'cheer',
};
for (const [id, move] of Object.entries(MOVES_BY_SKILL)) SKILLS[id].anim = move;

// Numbers for `skillId` at `level`, with the skill's max level passed through for scaling.
export function skillAt(skillId, level) {
  const s = SKILLS[skillId];
  return { ...s.at(level, s.maxLevel), lock: s.lock };
}

