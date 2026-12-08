// Sound effects made straight from professional recordings (2026-11-03): the Sonniss GDC 2024 and 2026
// bundles (royalty free, no credit needed; assets/audio/SOURCES.md), cut, layered and trimmed into
// finished sounds (assets/audio/rec), each blow from its impact so nothing lags. These replace the
// recipe of the same name (recipes.js), which still sets the sound's level, pitch spread, gap and
// voice cap; `trim` (dB) matches each one's loudness to the recipe it replaces, and `takes` is how
// many versions there are (one is picked at random each time); `music` plays the recipe's notes (its
// tuned layers) over the recording, so a job's moves keep their musical colour.

export const RECORDED = {
  // The prologue's (tools/build-prologue-audio.py).
  phoneBuzz: { trim: 0 },
  yawn: { trim: 0 },
  snore: { trim: 0 },
  pageFlutter: { trim: 0 },
  breeze: { trim: 0 },
  twinkle: { trim: 0 },
  fireworkFar: { trim: 0 },
  alarmFaint: { trim: 0 },
  musicBoxA: { trim: 0 },
  musicBoxB: { trim: 0 },
  musicBoxC: { trim: 0 },
  // Windy Canyon's night rumble (the same tool).
  canyonRumble: { trim: 0 },
  // Swings and blows.
  swing: { trim: -1.2 },
  swingHeavy: { trim: -1.9 },
  miss: { trim: -0.8 },
  hit: { takes: 4, trim: 3.5 },
  hitMedium: { takes: 4, trim: 3 },
  hitHeavy: { takes: 4, trim: 1.2 },
  hitFist: { takes: 4, trim: 1.9 },
  hitSpear: { takes: 4, trim: 4.6 },
  hitAxe: { takes: 4, trim: 1.7 },
  hitDagger: { takes: 4, trim: 5 },
  steelHit: { takes: 4, trim: -0.7 },
  rageHit: { takes: 2, trim: 1.5 },
  arrowHit: { trim: 4.8 },
  crit: { trim: 2.9 },
  hurt: { trim: -1.4 },
  stun: { trim: -0.3 },
  stomp: { trim: 0.3 },
  landHard: { trim: 7.5 },
  // Elements: casts, hits and bursts.
  cast: { trim: 4.5 },
  castFire: { trim: -2.9 },
  fireHit: { trim: -2 },
  fireBurst: { trim: -1.1 },
  castIce: { trim: 5.2 },
  iceHit: { trim: -9.1 },
  iceBurst: { trim: -5.6 },
  ice: { trim: -6.9 },
  freeze: { trim: 4.1 },
  crack: { trim: 1.6 },
  castZap: { trim: 6 },
  zap: { trim: -4.5 },
  zapHit: { trim: -5.4 },
  lightning: { trim: 0.9 },
  waterHit: { trim: -4.6 },
  castHoly: { trim: -2.7 },
  holyHit: { trim: 8 },
  holyBurst: { trim: 8 },
  holyChime: { trim: 6 },
  castDark: { trim: 0.8 },
  darkHit: { trim: 0.4 },
  castPoison: { trim: -1.2 },
  poisonHit: { trim: 2.1 },
  arcaneHit: { trim: 5.2 },
  castWind: { trim: -7.5 },
  windHit: { trim: -4.9 },
  gust: { trim: -9.2 },
  // Big moments.
  boom: { trim: 2.8 },
  quake: { trim: -0.4 },
  meteor: { trim: -3.1 },
  roar: { trim: 1.8 },
  phase: { trim: 3.3 },
  portal: { trim: 2.4 },
  blink: { trim: 5 },
  dash: { trim: -7.2 },
  heal: { trim: 1.1 },
  powerup: { trim: 1.6 },
  buff: { trim: -0.5 },
  partyBuff: { trim: 1 },
  poof: { trim: 3.3 },
  // Jingles.
  levelup: { trim: 4.5 },
  jobUp: { trim: 4.1 },
  questAccept: { trim: -0.7 },
  questDone: { trim: 4.2 },
  rareDrop: { trim: -0.5 },
  itemGet: { trim: 4.2 },
  bossDefeated: { trim: 5.1 },
  death: { trim: -4.8 },
  // Menus and pickups.
  click: { trim: -9.4 },
  cursor: { trim: 8 },
  open: { trim: -4.3 },
  close: { trim: 8 },
  cancel: { trim: -3.1 },
  denied: { trim: -2 },
  openBag: { trim: 0.8 },
  openPaper: { trim: -2.7 },
  skillUp: { trim: 0.5 },
  coin: { trim: 0.7 },
  pickup: { trim: 8 },
  buy: { trim: 8 },
  // What things are made of, struck.
  matStone: { trim: 2.6 },
  matWood: { trim: 1.9 },
  matArmor: { trim: -0.8 },
  matCrystal: { trim: 3.4 },
  matSlime: { trim: -6.8 },
  // The world around you.
  birdChirp: { trim: 6.1 },
  birdTrill: { trim: 7.4 },
  owl: { trim: 4.2 },
  hawkCry: { trim: 6.2 },
  cricket: { trim: 6.6 },
  leafRustle: { trim: 4.8 },
  drip: { trim: 7.9 },
  waveWash: { trim: 6.4 },
  woodCreak: { trim: 4.9 },
  townBell: { trim: 0.6 },
  // The title show's bell bonk.
  bellbonk: { trim: 1.9, music: true },
  // Locking on, and the steel cast.
  lockOn: { trim: 8 },
  castSteel: { trim: -1.8 },
  tgclapbig: { trim: 0 },
  tmswish: { trim: 0 },
  tcbubblepop: { trim: 0 },
  // Team moves.
  teamcatch: { trim: -2.1, music: true },
  teamrevive: { trim: -1.4, music: true },
  // The emotes.
  emoteCheer: { trim: -1.8 },
  emoteDance: { trim: 3.7 },
  emoteFlip: { trim: -0.7 },
  emoteLove: { trim: -2 },
  emoteThanks: { trim: 7.1 },
  emoteFlex: { trim: 2.2 },
  emoteSleepy: { trim: -2.8 },
  emoteSad: { trim: 8 },
};
// The monsters' voices (tools/build-voices.py, voices.js): two takes of each family's moment,
// each trimmed (dB) so every family sits at the same loudness (measured from the files).
const VOICE_TRIM = {
  mvCritterSpot: -1.8,
  mvCritterHurt: -1.1,
  mvCritterDie: 0.4,
  mvBeastSpot: -1.7,
  mvBeastHurt: -1.6,
  mvBeastDie: -1.4,
  mvBirdSpot: -2.1,
  mvBirdHurt: -1.2,
  mvBirdDie: 0.2,
  mvBuzzSpot: -1.5,
  mvBuzzHurt: -3.8,
  mvBuzzDie: -2.2,
  mvSpriteSpot: 0.7,
  mvSpriteHurt: -2.6,
  mvSpriteDie: 1.5,
  mvGoblinSpot: -3.0,
  mvGoblinHurt: -0.6,
  mvGoblinDie: -4.4,
  mvPlantSpot: -4.1,
  mvPlantHurt: -0.9,
  mvPlantDie: 0.6,
  mvStoneSpot: -1.0,
  mvStoneHurt: -1.8,
  mvStoneDie: -0.9,
  mvGhostSpot: -4.3,
  mvGhostHurt: -3.1,
  mvGhostDie: -3.5,
  mvSeaSpot: 1.6,
  mvSeaHurt: -1.4,
  mvSeaDie: -1.8,
  mvPeopleSpot: -2.6,
  mvPeopleHurt: -2.1,
  mvPeopleDie: -1.8,
};
for (const [name, trim] of Object.entries(VOICE_TRIM)) RECORDED[name] = { takes: 2, trim };
// The Mochi voices (tools/build-mochi-voices.py, sfx.js `mochiVoice`): two takes of each style,
// trimmed (dB) to sit at the same loudness (measured from the files).
export const MOCHI_VOICE_TRIM = { mochiChirp: -0.3, mochiCoo: 4, mochiSqueak: 4.5, mochiTrill: -0.7, mochiPeep: 1.3, mochiHum: -6, mochiPurr: -1.3, mochiBoop: 1.2 };
for (const [name, trim] of Object.entries(MOCHI_VOICE_TRIM)) RECORDED[name] = { takes: 2, trim };

// The rest of the fight sounds (tools/build-fight.py, 2026-11-08): weapon swings and thrusts,
// throwing stars, heavy arrow hits and the skills still on the old free packs; trims set each to
// the level of the recorded sound of its kind (swings to swing, hits to arrowHit, spells to their cast).
const FIGHT_TRIM = {
  axeSwing: -0.7, axeSwingHeavy: 1.0, spearSwing: -0.5, spearSwingHeavy: 0.8, daggerSwing: -1.4,
  fistSwing: 0.6, spearThrust: 1.5, thrust: 1.7, arrowHitHeavy: -4.0, starHit: 0.1, star: -1.0,
  dot: -6.4, hook: 1.4, fire: -3.4, poison: -7.2, mist: -9.8, bladestorm: 1.6, gather: 0.5,
};
for (const [name, trim] of Object.entries(FIGHT_TRIM)) RECORDED[name] = { trim };
RECORDED.gatherHoly = { trim: -3.5, music: true };

// Movement (tools/build-fight.py, step 4, 2026-11-08): jumping, landing, climbing, mounts, furniture,
// the kettle, the cloud, the turtle and the bunny; trims set by ear-matched levels against the old
// samples (footsteps keep theirs: the bundles have no footsteps).
Object.assign(RECORDED, {
  jump: { takes: 3, trim: -7 },
  land: { takes: 2, trim: 0 },
  climb: { takes: 2, trim: -7.3 },
  furnPlace: { trim: -6 },
  mountOn: { trim: 0 },
  mountOff: { trim: 0 },
  craneFlap: { trim: 0 },
  kettleWhistle: { trim: -3 },
  kettleRattle: { trim: -6 },
  nimbusPuff: { trim: -2 },
  turtleSplash: { trim: 1.2 },
  bunHop: { trim: -8 },
  // Sakura Sprint's festival (tools/build-fight.py, 2026-11-13).
  taikoDon: { trim: 0 },
  taikoGo: { trim: 0 },
  crowdSwell: { trim: 0 },
  chimeBell: { trim: 0 },
  // Lily Lake's gala (tools/build-fight.py, 2026-11-13).
  lakeToot: { trim: 0 },
  lakeWhistle: { trim: 0 },
  lakeDive: { trim: 0 },
  lakeSwish: { trim: 0 },
  lakeJet: { trim: 0 },
  lakeBubbles: { trim: 0 },
  lakeLap: { takes: 3, trim: 0 },
  // Mortar Cliff's festival (tools/build-fight.py, 2026-11-13).
  mochiPound: { trim: 0 },
  mochiPoundGo: { trim: 0 },
  leafGust: { trim: 0 },
  wallBell: { trim: 0 },
  // Cloud Glide's winter (tools/build-fight.py, 2026-11-13).
  snowBell: { trim: 0 },
  snowGo: { trim: 0 },
  glideGust: { trim: 0 },
  snowLand: { trim: 0 },
  snowWind: { trim: 0 },
  landCheer: { trim: 0 },
  // Long Hill Run's sweets (tools/build-fight.py, 2026-11-13).
  sweetPop: { trim: 0 },
  sweetGo: { trim: 0 },
  sweetChime: { trim: 0 },
  hillWhoosh: { trim: 0 },
  sweetShower: { trim: 0 },
  // The Grand Mochi Course's festival (tools/build-fight.py, 2026-11-13).
  matsuriDon: { trim: 0 },
  matsuriGo: { trim: 0 },
  yaguraDon: { trim: 0 },
  fwLaunch: { trim: 0 },
  fwFar: { takes: 3, trim: 0 },
  sparkShower: { trim: 0 },
  // The Mochi Grand Tour's kingdom (tools/build-fight.py, 2026-11-13).
  kingTap: { trim: 0 },
  kingGo: { trim: 0 },
  kingGate: { trim: 0 },
  kingFlag: { trim: 0 },
  kingChain: { trim: 0 },
  kingHorn: { trim: 0 },
  // (Tanabata Hurdles' star night, 2026-11-16: tools/build-fight.py.)
  tanaKnock: { trim: 0 },
  tanaGo: { trim: 0 },
  leapWhoosh: { trim: 0 },
  leapStar: { trim: 0 },
  hurdleClack: { trim: 0 },
  hurdleTumble: { trim: 0 },
  furin: { trim: 0 },
  tanaStars: { trim: 0 },
  // (Mochitsuki Mountain, 2026-11-16: tools/build-fight.py.)
  mtTing: { trim: 0 },
  mtGong: { trim: 0 },
  rockHit: { trim: 0 },
  rockBreak: { trim: 0 },
  snowCrunch: { trim: 0 },
  snowSlip: { trim: 0 },
  snowThump: { trim: 0 },
  cartCreak: { trim: 0 },
  cartStuck: { trim: 0 },
  mochiPlop: { trim: 0 },
  // (Footsteps at last, 2026-11-16, from the bigger library: tools/build-fight.py, four takes each;
  // menus, bells and ice above have their new recordings too.)
  stepGrass: { takes: 4, trim: 2 },
  stepWood: { takes: 4, trim: 1 },
  stepSnow: { takes: 4, trim: -3 },
  stepSand: { takes: 4, trim: -3 },
  stepCloud: { takes: 4, trim: 2 },
  mochiStep: { takes: 4, trim: 0 },
  // A lamia's glide: a soft leather slide for each bend she passes (tools/build-fight.py).
  slither: { takes: 4, trim: 0 },
  bellRingers: { trim: 0 },
  iceCreak: { trim: 0 },
  // Your island and Pastel Harbor's clock tower (2026-11-21).
  henCluck: { trim: 0 },
  sheepBaa: { trim: 0 },
  cowMoo: { trim: 0 },
  zipRide: { trim: 0 },
  plantSeed: { trim: 0 },
  buildHammer: { trim: 0 },
  clockBells: { trim: 0 },
  kingFanfare: { trim: 0 },
});

// The files for a sound: assets/audio/rec/<name>.mp3, or <name>1.mp3, <name>2.mp3... for takes.
export const recFiles = (name) => {
  const n = RECORDED[name]?.takes ?? 1;
  return n > 1 ? [...Array(n)].map((_, i) => `assets/audio/rec/${name}${i + 1}.mp3`) : [`assets/audio/rec/${name}.mp3`];
};
