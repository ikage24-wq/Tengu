// The Adventurers' Guild (Coinbridge, Guildmaster Halvard): ranks and their capes, and the names
// the guild gives the elite monsters it posts bounties on (world/bounties.js runs it).
//
// RANKS: in order; `need` is how many bounties you must have brought in. Each rank makes the
// bounties tougher (`hp` times a monster's health, `lv` levels above your own band) and pays more
// (`gold`, before the level scale), and gives its title and its cape when you reach it.

import { ITEMS, settleGearStats } from './items.js';

export const RANKS = [
  { key: 'copper', name: 'Copper', need: 0, color: '#d8905a', hp: 8, lv: 0, gold: 1000, title: 'Copper Adventurer' },
  { key: 'silver', name: 'Silver', need: 3, color: '#c8d0e0', hp: 10, lv: 2, gold: 2000, title: 'Silver Adventurer' },
  { key: 'gold', name: 'Gold', need: 10, color: '#ffd36b', hp: 12, lv: 4, gold: 4000, title: 'Gold Adventurer' },
  { key: 'mithril', name: 'Mithril', need: 25, color: '#a8f0ff', hp: 14, lv: 6, gold: 8000, title: 'Mithril Adventurer' },
];

// The guild capes, one per rank, in its colour (worn like any cape, and a little better than a
// shop's of the same level). Yours to keep: not for the market.
export const GUILD_CAPES = {
  copper: { id: 'cape_guild_copper', name: 'Copper Guild Cape', design: 'long', reqLevel: 10 },
  silver: { id: 'cape_guild_silver', name: 'Silver Guild Cape', design: 'long', reqLevel: 20 },
  gold: { id: 'cape_guild_gold', name: 'Gold Guild Mantle', design: 'royal', reqLevel: 30 },
  mithril: { id: 'cape_guild_mithril', name: 'Mithril Guild Mantle', design: 'royal', reqLevel: 40 },
};
for (const r of RANKS) {
  const c = GUILD_CAPES[r.key];
  // (What a cape carries comes from its slot and level, a little better for being one of a kind: data/gearstats.js.)
  ITEMS[c.id] = settleGearStats({ id: c.id, name: c.name, type: 'equip', slot: 'cape', design: c.design, tier: 0, reqLevel: c.reqLevel, family: null, stats: {}, price: 0, color: r.color, unique: true, legacy: false });
}

// What the guild calls an elite: a name of its own before the monster's.
export const EPITHETS = [
  'Old Grudge', 'Bigfoot', 'Thunderbelly', 'Grumbles', 'Lady Snaggle', 'Sir Chomps', 'Mossback', 'Ironhide', 'Bramble King', 'Madame Fang',
  'Stormpaw', 'Gloomtusk', 'Captain Crunch', 'Wobbles the Great', 'Nightshade', 'Rumbletum', 'Duchess Spike', 'Ol\' Scarface', 'Grand Grizzle', 'Puddingfist',
];
