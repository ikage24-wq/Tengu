// A simulated day in a town with the townspeople's brain (world/townlife/brain.js): who does what, hour by hour.
// node tools/zz-townday.mjs [map] [hours]
import { createWorld, loadMap, updateWorld } from '../src/world/world.js';
import { createCharacter } from '../src/core/character.js';

const mapId = process.argv[2] ?? 'sprout';
const hours = Number(process.argv[3] ?? 24);
const w = createWorld(createCharacter('Hana', {}));
w.lifeOn = true;
let hour = 5;
w.lifeClock = () => hour;
loadMap(w, mapId, 'start');
const input = { held: new Set(), pressed: new Set(), locked: false };
const DT = 0.5;
const SPEED = 1;
const log = [];
for (let step = 0; hour < 5 + hours; step++) {
  updateWorld(w, DT, input);
  hour += (DT * 24) / (120 * 60) * SPEED;
  if (step % 300 === 0) {
    const L = w.town;
    const row = Object.values(L.people).map((P) => `${P.id}:${P.inside ? 'in' : P.away ? 'away' : P.walkTo != null ? `>${P.act.kind}` : P.act.kind}`).join(' ');
    log.push(`${(hour % 24).toFixed(1).padStart(4)}h  ${row}`);
  }
}
console.log(log.join('\n'));
