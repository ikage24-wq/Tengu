// The player's rules (docs/studio.md, "Rules"): what they asked for, in their words where we have them, and the
// studio's checks that hold the game to each (Tengu Studio's Rules tool lists them, adds new ones, and shows which
// pass on the map open). Studio data only; the studio writes this file.
export const RULES = [
  { id: 'reach', about: 'Maps', said: 'Floors 80 apart; a rope where a jump won\'t reach; nobody gets stranded.', checks: ['reach', 'ropes-hang'] },
  { id: 'safe-arrival', about: 'Maps', said: 'You arrive in peace: no monster starts next to a door.', checks: ['safe-arrival'] },
  { id: 'spots', about: 'Maps', said: 'Gathering spots have room: away from doors, monsters, ropes and springs.', checks: ['spots-room', 'stands'] },
  { id: 'doors', about: 'Maps', said: 'Every door stands on a floor and leads somewhere real.', checks: ['doors-lead'] },
  { id: 'bare-walls', about: 'Rooms', said: 'No bare walls: a wall has structure and story.', checks: ['bare-walls'] },
  { id: 'light', about: 'Rooms', said: 'Light and shadow, not flat light; glow only from things that give light.', checks: ['flat-light', 'light-sources'] },
  { id: 'depth', about: 'Rooms', said: 'A room has depth: the wall, the middle, a frame in front.', checks: ['dressed'] },
  { id: 'grounded', about: 'Rooms', said: 'Everything rests on something; only magic floats.', checks: ['grounded'] },
  { id: 'stamped', about: 'Rooms', said: 'No stamped or mirrored copies of the same prop.', checks: ['stamped'] },
  { id: 'clutter', about: 'Rooms', said: 'Look at the clutter on ground: keep the floor for fighting.', when: '2026-11-18', checks: ['floor-clutter', 'fight-band'] },
  { id: 'indoors', about: 'Rooms', said: 'Indoor rooms look indoors: walls, a ceiling, their own floor, nothing of the outdoors.', checks: ['indoors'] },
  { id: 'speed', about: 'Everything', said: 'Without reducing performance.', when: '2026-11-30', checks: ['speed'] },
  { id: 'jitter', about: 'Animation', said: 'Sprung parts rooted inside the body, never detached or jittery.', when: '2026-11-28', checks: ['jitter'] },
  { id: 'smooth', about: 'Animation', said: 'Everything animated and eased, a light bounce; no snapping.', checks: [] },
  { id: 'no-squash', about: 'Animation', said: 'Never squash or stretch the hero or the players.', checks: [] },
  { id: 'cute', about: 'Effects', said: 'Cute, not gross: sparkles, not specks; no eyes or eye spots.', checks: [] },
  { id: 'soft-ink', about: 'Art', said: 'Outlines in soft ink of their own colour, never near-black.', checks: [] },
  { id: 'stamped-kits', about: 'Art', said: 'Kits put down twice are new variations, never the same picture twice.', checks: ['stamped'] },
];
