// Whether a companion is untouchable right now: inside her dodge, or a move's own untouchable stretch
// (a blink, a dash), as you are (world/world.js hurtPlayer). Every way a party member is hurt checks
// it (world/party.js, world/dungeon.js). (On its own, with nothing imported, so anything can ask.)
export const untouchable = (bot) => Boolean(bot?.twin) && bot.twin.invuln > 0;
