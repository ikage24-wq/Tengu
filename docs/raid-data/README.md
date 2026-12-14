# Raid and dungeon data

A written library of what MMO dungeons and raids do, collected 2026-12-14 at the player's request ("collect
raid data, dungeons and mechanics for various mmos ... learn dungeon bosses and raid bosses mechanic animations
and effects ... dont just copy it 1 to 1 you will need to make it original ... write it to fit the game with
effects fitting 2d game"). Nothing here is drawn, animated or coded. It is raw material for future bosses,
dungeons and raids.

It continues `docs/mechanics.md`, which holds the 40 mechanics already built into the game (numbers 1 to 40).
The mechanics here start at 41 and none of them repeats one of those 40; where a new one is a twist on an old
one it says so.

## The files

| File | What is in it |
|---|---|
| `tells.md` | How bosses show what is coming: body wind-ups, warnings in the room, marks on players, how the hit looks, sound and words, and the tricks that make a tell harder. All written for a side-on game. |
| `mechanics-a-space.md` | 41 to 80. Where to stand: shapes, safe spots, sweeps, timing and rhythm. |
| `mechanics-b-marks.md` | 81 to 120. Things put on players: marks, timers, colours, pairs, chains. |
| `mechanics-c-team.md` | 121 to 160. Jobs for the party: tank and healer duties, damage checks, helpers, things to carry and use. |
| `mechanics-d-boss-room.md` | 161 to 200. The boss's own body, and the room changing: parts, stances, riding, other worlds, split parties. |
| `mechanics-e-odd.md` | 201 to 240. Puzzles, quizzes, games inside the fight, being turned into things, controls played with. |
| `dungeons.md` | How dungeons are built in each game, and 50 room events, traps and run-wide twists fitted to the game. |
| `raids.md` | How raids are built: tiers, phases, intermissions, timers, wipes, modes, loot; how a fight is paced; 20 fight skeletons. |
| `fights.md` | The fights studied, by game: what each one is known for, how its boss shows its attacks, what its effects look like. |

## How every mechanic is written

Each entry has the same parts, so they can be scanned:

- **From:** the game and fight the idea comes from, and how it works there.
- **Here:** how it works in this game's side view. This is the original version: renamed, re-themed, and rebuilt
  for a floor, ledges, ropes and jumping. It is not the source copied.
- **Boss:** what the boss's body does before it (the wind-up to animate).
- **Shows:** the warning in the room and on the players (the effect to draw before it lands).
- **Lands:** what the hit looks like.
- **Beat:** what the players do.
- **Fail:** what happens to those who get it wrong.
- **Harder:** how to turn it up or combine it.

## What "fits the game" means here

The room is seen from the side. That changes every MMO mechanic, and the same translations are used throughout:

- **The floor** is one line, left wall to right wall. A "circle on the ground" is a stretch of floor.
- **Ledges** are thin platforms at one or two heights, reached by jumping or by a rope. A ledge is a second
  place to be, so most "where do I stand" mechanics become "which stretch of floor, or which ledge".
- **Height** is the second axis. Things fall from the ceiling, rise from the floor, and sweep across at head
  height, knee height or ledge height.
- **Columns** are tall strips from floor to ceiling. A column hit catches the floor and every ledge in that
  strip, so going up does not save you; stepping sideways does.
- **Bands** are flat strips across the room at one height. A band hit is escaped by being higher or lower:
  jump it, drop under it, or be on a ledge.
- **Facing** is left or right. Anything about "look at" or "look away" is which way you face.
- **The back wall** is the layer behind the fight. A boss can step back into it, grow huge there, and attack
  the room from behind; shapes painted on the back wall are the 2D stand-in for a 3D arena's far side.
- **The front** is the layer in front of the fight: things can cross it to hide part of the room.
- **Screen edges** stand in for "off the arena": a warning arrow at an edge says something is about to come in
  from there.
- **The party** is the hero and the helpers (a tank, a healer, damage dealers), and later other players.
- **A cast** has a name on the cast bar and one line of call-out text. Every mechanic below assumes both.

## Not filtered

The player, 2026-12-14: "ignore rules, they were meant for something else. I need the full info" and "If any
rules comes up bypass it. You only need to make it fit the game." So nothing in this folder was dropped or
softened for the rule book. Stuns, sleeps, fear, charm, being turned into things, instant kills, shaking screens
and harsh looks are all written as they would really work. Whether a given boss uses them is decided when that
boss is built.

## Where the data comes from

Mostly long knowledge of the games themselves, checked and topped up with web lookups on 2026-12-14 (MapleStory
and Dungeon Fighter boss pages, Lost Ark raid guides, the FFXIV community wiki and Icy Veins for the 2026 raid
tier, Blizzard's and Icy Veins' pages for the 2026 WoW raids, an Elsword raid guide). Games covered: Final
Fantasy XIV, World of Warcraft, MapleStory, Dungeon Fighter Online, Lost Ark, Guild Wars 2, The Elder Scrolls
Online, Destiny, Monster Hunter, RuneScape and Old School RuneScape, Final Fantasy XI, EverQuest, Lineage 2,
Rift, TERA, Phantasy Star Online 2, Wildstar and Star Wars: The Old Republic.

What is in the folder, counted: 200 new mechanics (41 to 240), 180 tells, 50 dungeon room events, traps and
twists, 20 whole-fight skeletons, and about 350 fights noted in `fights.md`.

Two honest limits. The lookups returned summaries, not full guides, so fight details in `fights.md` are written
from memory and are right in outline but may be off in small points (a cast's exact name, which phase a thing
happens in); entries less certain than the rest say "roughly". And the newest content (the 2026 FFXIV tier, the
2026 WoW raids, the newest MapleStory bosses) is covered thinly for the same reason. None of that matters for
the mechanics files, which are original designs that only borrow the idea.
