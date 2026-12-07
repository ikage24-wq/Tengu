// Jobs: a Novice start, two first jobs at level 5 (FIRST_JOB_LEVEL: the player's call, 2026-11-05,
// so the plain Novice stretch is short), and second-job branches at level 30.
// HP/MP growth follows the classic split: warriors tanky, mages MP-heavy, thieves quick and light.
// (The Archer and Thief lines were wiped 2026-11-16, to be made again: their weapons stay, for
// Novices. The new Thief, the Moon Moth, came the same day.)
//
// Balance (tools/tune.mjs finds these from the real game, tools/balance.mjs measures it): `power`
// scales everything a job hits for, `spread` its hits on monsters past the one it's on. Against
// the damage jobs' average: melee damage jobs 108% (first jobs 106%), ranged ones 96% (first jobs
// 94%), each with its own lean (one target or crowds, up to 5% either way), and tanks and healers
// 88%, on one target and on a crowd alike, so neither ever outdoes a damage job: they make up for
// it in toughness and support (the player's rule, 2026-11-07; tools/tune.mjs). A tank's `guard` is
// the share of every hit it actually takes.
//
// (The rules remake, 2026-12-07: no STR, DEX, INT or LUK. A hit is Attack x `power` x the move's percent,
// core/formulas.js, and every hit lands, a monster's too. So each `power` was set again to hit as hard
// as the job did the day before with its weapon and its points placed (within a few percent at every
// tier), and each `guard` now also carries what the job used to dodge: a Thief took about seven hits
// in ten, an Archer eight, a Mage and a Warrior nine. Balance proper comes later: the player's rule.)

// Every class follows the same template: a first job at 5, then two paths at 30 after a trial.
// The level a Novice picks their first job at.
export const FIRST_JOB_LEVEL = 5;

export const JOBS = {
  novice: {
    id: 'novice', name: 'Novice', family: 'beginner', tier: 0, parent: null,
    hp: 16, mp: 12, advanceHp: 0, advanceMp: 0,
    weapons: ['none', 'sword', 'axe', 'spear', 'wand', 'staff', 'bow', 'crossbow', 'dagger', 'gauntlet'],
    blurb: 'Everyone starts here. Train up to level 5, then pick a path.',
  },

  // The Thunderguard (the Warrior remade, 2026-11-09; docs/design/thunderguard.md): the job's id
  // stays `warrior` (old saves, the trial, the tank's seat).
  warrior: {
    id: 'warrior', guard: 0.8, power: 1.41, spread: 0.95, name: 'Thunderguard', family: 'warrior', tier: 1, parent: 'novice', level: FIRST_JOB_LEVEL,
    hp: 28, mp: 12, advanceHp: 350, advanceMp: 150, weapons: ['sword', 'axe', 'spear'],
    blurb: 'A warrior who fights inside a storm of his own: sudden explosive strikes with sword, axe or spear, and the tank of the party. His blows and the hits he takes build Charge; full (Overcharge), lightning jumps from every blow and a static shell shocks whatever hits him. Thunder Rush, Storm Cleave, Thunderclap, Static Guard, and Thunderfall: he falls riding a giant bolt.',
  },
  // The Tide Mage (docs/design/tide-mage.md): water from the head of her staff, with INT. Whips of
  // water, rolling waves and bubbles that pop; her hits and her heals build Tide, and at High Tide
  // every attack sends a little wave after it and the party round her mends.
  // (2026-12-04, the player: "start with mage", "Clear it, like Warrior": now the plain Mage, her old
  // water skills cleared for new ones in classic elements. The id stays `tidemage` for old saves.)
  tidemage: {
    id: 'tidemage', guard: 0.9, power: 3.15, spread: 1.01, name: 'Mage', family: 'mage', tier: 1, parent: 'novice', level: FIRST_JOB_LEVEL,
    hp: 18, mp: 26, advanceHp: 200, advanceMp: 400, weapons: ['staff'],
    blurb: 'A mage with a giant staff, casting the classic elements: fire, ice and lightning.',
  },
  // The Moon Moth (docs/design/moon-moth.md): the new Thief, a dagger in each hand and a cloud of
  // moths, with LUK. Quick flicks and spins; her cuts build Moondust, the fuller the more she crits,
  // and at Full Moon every attack sends a moth off to nip another monster.
  // (2026-12-05, the player: "Thief now", "Clear it": now the plain Thief, her moth skills cleared
  // for new ones, a speedy shadow with two big daggers. The id stays `moonmoth` for old saves.)
  moonmoth: {
    id: 'moonmoth', guard: 0.72, power: 1.79, spread: 1.62, name: 'Thief', family: 'thief', tier: 1, parent: 'novice', level: FIRST_JOB_LEVEL,
    hp: 22, mp: 16, advanceHp: 280, advanceMp: 220, weapons: ['dagger'],
    blurb: 'A thief with a big dagger in each hand: a speedy shadow, all dashes and cuts from every side.',
  },
  // The new Archer (docs/design/sunfeather.md, 2026-11-16, made from scratch after the old line was
  // wiped): a dawn archer with a bow, morning light and sunbirds. Kestrel teaches her.
  // (2026-12-05, the player: "start archer", "Clear it, like Mage": now the plain Archer, her old
  // sunbird skills cleared for new ones with trick arrows and an oversized bow. The id stays
  // `sunfeather` for old saves.)
  sunfeather: {
    id: 'sunfeather', guard: 0.82, power: 1.82, spread: 1.25, name: 'Archer', family: 'archer', tier: 1, parent: 'novice', level: FIRST_JOB_LEVEL,
    hp: 22, mp: 17, advanceHp: 260, advanceMp: 240, weapons: ['bow'],
    blurb: 'An archer with a big bow, and a quiver full of trick arrows.',
  },
  // The Sunfeather's damage path (docs/design/sunfeather.md): a heavy crossbow, every bolt in flame.
  // Asks for Kestrel's trial first.
  // (Both Archer paths RETIRED for now, 2026-12-05, with her old skills: kept here, hidden; anyone on
  // one plays on as an Archer, core/save.js.)
  phoenix: {
    hidden: true, retired: 'sunfeather',
    id: 'phoenix', power: 4.6, spread: 1.6, name: 'Phoenix', family: 'archer', tier: 2, parent: 'sunfeather', level: 30, trial: 'archer_trial',
    hp: 24, mp: 20, advanceHp: 340, advanceMp: 300, weapons: ['crossbow'],
    blurb: 'The Sunfeather who caught fire: a heavy crossbow cranked and fired from one knee, every bolt trailing flame, and what it hits burns. Her bolts build Kindling, and the fuller it runs the harder her burns bite; at Blaze every bolt bursts where it lands. Flame Wing, Firebrand Bolt, Smoulder, and Rebirth: a phoenix sweeps down across the screen in fire.',
  },
  // The Sunfeather's support path (docs/design/sunfeather.md): her arrows carry music, songbirds
  // mend her party. Asks for Kestrel's trial first.
  songbird: {
    hidden: true, retired: 'sunfeather',
    id: 'songbird', power: 4.79, spread: 1.64, name: 'Songbird', family: 'archer', tier: 2, parent: 'sunfeather', level: 30, trial: 'archer_trial',
    hp: 24, mp: 30, advanceHp: 300, advanceMp: 460, weapons: ['bow'],
    blurb: 'The Sunfeather who sings: the party\'s healer with a bow. Her arrows trail music and songbirds follow her; her shots and heals build Melody, and the fuller it runs the more her heals mend. Full (Chorus), every shot she lands mends the party round her. Healing Melody, Lullaby, Anthem, and Grand Chorus: the whole party mended and the fallen brought back.',
  },
  // Warrior branches. Both ask for Brann's trial first (see `trial`).
  // (Both RETIRED for now, 2026-12-04, the player: "retire them for now". Their skills left with the
  // Warrior's old kit the same day, and her new hotbar skills are her first job's. Kept here, hidden:
  // nobody advances into them, and a character on one plays on as a Warrior (`retired`, core/save.js).)
  // The Thunderguard's tank path (docs/design/stormwall.md): the storm as a fortress.
  stormwall: {
    hidden: true, retired: 'warrior',
    id: 'stormwall', guard: 0.8, power: 4.87, spread: 1.85, name: 'Stormwall', family: 'warrior', tier: 2, parent: 'warrior', level: 30, trial: 'warrior_trial',
    hp: 34, mp: 14, advanceHp: 520, advanceMp: 200, weapons: ['sword', 'axe', 'spear'],
    blurb: 'The Thunderguard who became the storm\'s fortress: the tank. Huge, slow and unmovable, he pulls monsters in and holds them while a thunderhead gathers over him. The hits he takes build Thunderhead; the fuller it runs the less he takes, and from half its cloud answers anything that hits him or his party with a bolt. Lightning Cage, Storm Wall, Magnetize, Overcast, and Fortress: a thunderhead over the whole fight.',
  },
  // The Thunderguard's damage path (docs/design/tempest.md): red lightning, speed itself.
  tempest: {
    hidden: true, retired: 'warrior',
    id: 'tempest', power: 2.76, spread: 2.01, name: 'Tempest', family: 'warrior', tier: 2, parent: 'warrior', level: 30, trial: 'warrior_trial',
    hp: 26, mp: 14, advanceHp: 400, advanceMp: 200, weapons: ['sword', 'axe', 'spear'],
    blurb: 'The Thunderguard who let the storm loose: speed itself, red lightning. Short wind-ups and flash-steps; his hits build Velocity, and the fuller it runs the faster he swings, red afterimages of him striking again behind every blow. Full (Lightspeed), every finisher blinks him through the pack. Flash Step, Thousand Cuts, Crimson Arc, and Red Thunder: he blinks from monster to monster across the screen. Deals damage in a group.',
  },

  // The Moon Moth's damage path (docs/design/eclipse.md): the boss-killer. Asks for Vex's trial first.
  // (Both Thief paths RETIRED for now, 2026-12-05, with her old skills: kept here, hidden; anyone on
  // one plays on as a Thief, core/save.js.)
  eclipse: {
    hidden: true, retired: 'moonmoth',
    id: 'eclipse', power: 3.21, spread: 1.94, name: 'Eclipse', family: 'thief', tier: 2, parent: 'moonmoth', level: 30, trial: 'thief_trial',
    hp: 26, mp: 20, advanceHp: 380, advanceMp: 300, weapons: ['dagger'],
    blurb: 'The Moon Moth who learned to put out the light: the boss-killer, in eclipse violet and corona gold. She marks a monster with a little eclipse, gets behind it and ends it. Her hits build Umbra, and the fuller it runs the harder her crits land; at Totality every blow crits. Shadow Step, Umbral Edge, Corona, and Total Eclipse: the sky goes dark and every mark goes off.',
  },

  // The Moon Moth's control path (docs/design/silkweaver.md): the controller. Asks for Vex's trial
  // first (the same trial as the Eclipse).
  silkweaver: {
    hidden: true, retired: 'moonmoth',
    id: 'silkweaver', power: 5.0, spread: 3.0, name: 'Silkweaver', family: 'thief', tier: 2, parent: 'moonmoth', level: 30, trial: 'thief_trial',
    hp: 26, mp: 22, advanceHp: 380, advanceMp: 320, weapons: ['dagger'],
    blurb: 'The Moon Moth who spins: the controller, in pearl silk and gold thread. Her blows tie threads that slow whatever they catch, and the third wraps it in a cocoon, helpless. Her hits build Spool; full, every blow ties a thread. Silk Swing, Reel In, Spindle, and Moonspun Cocoon: everything in front of her wrapped up at once.',
  },

  // The Tide Mage's healer path (docs/design/tidecaller.md), the party's healer. Asks for Elowen's
  // trial first, like the Maelstrom.
  // (Both Mage paths RETIRED for now, 2026-12-04, with her old skills: kept here, hidden; anyone on
  // one plays on as a Mage, core/save.js.)
  tidecaller: {
    hidden: true, retired: 'tidemage',
    id: 'tidecaller', power: 5.89, spread: 2.02, name: 'Tidecaller', family: 'mage', tier: 2, parent: 'tidemage', level: 30, trial: 'mage_trial',
    hp: 24, mp: 34, advanceHp: 300, advanceMp: 520, weapons: ['staff'],
    blurb: 'The Tide Mage the moon answers: the party\'s healer. Pearls, crescents and pillars of moonlight; her hits and heals build Moonsong, and the fuller it runs the stronger she heals. Full (Spring Tide), her heals leave bubbles on everyone and her attacks rain healing on whoever is hurt most. Healing Rain, Spring Surge, Tide\'s Return, and Moon Tide: the tide floods the screen and brings everyone back.',
  },

  // The Tide Mage's damage path (docs/design/maelstrom.md). Asks for Elowen's trial first.
  maelstrom: {
    hidden: true, retired: 'tidemage',
    id: 'maelstrom', power: 4.41, spread: 1.68, name: 'Maelstrom', family: 'mage', tier: 2, parent: 'tidemage', level: 30, trial: 'mage_trial',
    hp: 20, mp: 30, advanceHp: 260, advanceMp: 480, weapons: ['staff'],
    blurb: 'The Tide Mage who called up the deep: crushing pressure, vortices and the glowing things of the abyss. Spears of water, vortex bolts and beams; her hits build Depth, and the deeper it runs the harder she hits. Full (the Abyss), every hit leaves a vortex shredding what it struck. Tidal Lance, Undertow, Hydro Cannon, and Maelstrom: a whirlpool that tears the screen apart.',
  },

  // Hidden: only unlocked with the Game Master passphrase, never offered by an instructor.
  gamemaster: {
    id: 'gamemaster', name: 'Game Master', family: 'gm', tier: 9, parent: null, hidden: true,
    hp: 60, mp: 60, advanceHp: 5000, advanceMp: 5000,
    weapons: ['none', 'sword', 'axe', 'spear', 'wand', 'staff', 'bow', 'crossbow', 'dagger', 'gauntlet'],
    blurb: 'Keeper of Windbag Island. Uses anything, goes anywhere.',
  },
};

// Jobs renamed or retired since older saves were made, and what they became (a job not listed here
// that no longer exists starts over as a Novice: core/save.js).
// Older warrior advanced jobs are retired; those characters return to their first job. The test
// warrior (Swordsman, test) was tried and taken out.
export const RETIRED_JOBS = {
  // (The whole Archer and Thief lines, wiped 2026-11-16 to be made again from scratch: their
  // characters play as Novices, keeping their level and items, until the new jobs are there.)
  archer: 'novice', beastmaster: 'novice', stormcaller: 'novice', thief: 'novice', shinobi: 'novice', kitsune: 'novice',
  // (The whole Mage line, wiped 2026-11-08 to be made again from scratch: its characters play as
  // Novices, keeping their level and items, until the new mage jobs are there to pick.)
  mage: 'novice', sorcerer: 'novice', cleric: 'novice', spiritmage: 'novice', onmyoji: 'novice', shrinemaiden: 'novice',
  // (The old Warrior's paths, retired 2026-11-09 when the Thunderguard's own were made: the tank
  // plays on as the Stormwall, the damage path as the Tempest; their skill points come back.)
  // (Both are retired too since 2026-12-04: Warriors.)
  paladin: 'warrior', berserker: 'warrior',
  testwarrior: 'warrior', blademaster: 'warrior', lancer: 'warrior', guardian: 'warrior', swordsaint: 'warrior', dragonknight: 'warrior', ranger: 'novice', sniper: 'novice', marksman: 'novice', hunter: 'novice', windwalker: 'novice', deadeye: 'novice', assassin: 'novice', nightlord: 'novice', duelist: 'novice', shadow: 'novice', trickster: 'novice', bladedancer: 'novice', nightstalker: 'novice', phantomthief: 'novice',
};

// Jobs a character can advance into right now, given their current job and level. Some ask for a
// trial quest first: pass the character's quest records to leave those out until it's done.
export function nextJobs(jobId, level, quests = null) {
  // (Never a hidden or retired job.)
  return Object.values(JOBS).filter((j) => j.parent === jobId && !j.hidden && level >= j.level && (!quests || !j.trial || quests[j.trial]?.state === 'done'));
}

// The chain of jobs from Novice to `jobId`, oldest first. Skills from every job in the chain stay usable.
export function jobChain(jobId) {
  const chain = [];
  for (let j = JOBS[jobId]; j; j = JOBS[j.parent]) chain.unshift(j.id);
  return chain;
}
