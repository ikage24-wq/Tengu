// The capsule machines simulated (docs/studio.md, "Generators"): thousands of players pulling each machine with the
// game's own pull (ui/gacha.js: pieces you have are left out, a bundle of materials always in, a shiny now and
// then), until its set of looks is whole, and on until its album page is (the skins too): how many tickets that
// takes (the middle player, and nine in ten), when the machine's star piece comes, how many finish with a shiny.
// Tickets aren't sold: they come from daily quests, bosses and dungeons, so the answer is in tickets and days.
import { createCharacter } from '../../../src/core/character.js';
import { addItem } from '../../../src/core/inventory.js';
import { pull, machineLooks, ownsLook, albumFull } from '../../../src/ui/gacha.js';
import { GACHA_MACHINES } from '../../../src/data/outfits-gacha.js';
import { rngOf } from './gen.js';

const pct = (list, q) => {
  const a = [...list].sort((x, y) => x - y);
  return a.length ? a[Math.min(a.length - 1, Math.floor((a.length - 1) * q))] : null;
};

export function simGacha(machine, { runs = 1000, seed = 1, cap = 600 } = {}) {
  const looks = machineLooks(machine);
  const star = looks.find((e) => e.rarity === 'star');
  const setAt = [];
  const albumAt = [];
  const starAt = [];
  let shinyRuns = 0;
  for (let i = 0; i < runs; i++) {
    const r = rngOf(seed * 100003 + i);
    const c = createCharacter('Sim', {});
    addItem(c.inventory, 'gacha_ticket', cap + 10);
    let n = 0;
    let set = null;
    let shiny = false;
    while (n < cap) {
      const got = pull(c, machine, r);
      if (got.why) break;
      n++;
      if (got.shiny) shiny = true;
      if (star && got.look?.key === star.key && starAt.length < i + 1) starAt.push(n);
      if (set == null && looks.every((e) => ownsLook(c, e))) {
        set = n;
        if (shiny) shinyRuns++;
      }
      if (set != null && albumFull(c, machine)) break;
    }
    if (set != null) setAt.push(set);
    albumAt.push(n);
  }
  const sum = (list) => ({ middle: pct(list, 0.5), nineIn10: pct(list, 0.9), least: pct(list, 0), most: pct(list, 1) });
  return { machine, name: GACHA_MACHINES[machine]?.name ?? machine, set: GACHA_MACHINES[machine]?.set ?? '', looks: looks.length, toSet: sum(setAt), toAlbum: sum(albumAt), toStar: sum(starAt), shiny: Math.round((shinyRuns / Math.max(1, setAt.length)) * 100) };
}

export const gachaMachines = () => Object.keys(GACHA_MACHINES);
