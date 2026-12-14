# Boss mechanics library

What the big MMOs' raids and dungeons do, made to fit a side-on game with a floor and ledges (2026-11-30). Every
mechanic here is a pattern a boss's rotation step can call (`src/world/mechanics.js`), drawn in a shared look
(`src/render/mechfx.js`) unless the boss gives its own, played by the helpers (`world/dungeon.js` roleThink and
`mechanics.js` mechGoal), and, where it's something to get out of, checked against a human's limits
(`tests/human-dodge.test.js`). The older shared patterns (`world/bossfight.js`: raidwide, buster, stack, spread,
out, donut, band, cleave) are still there; this adds to them.

More to draw from, not built yet: `docs/raid-data/` (2026-12-14) holds 200 further mechanics numbered 41 to 240,
180 boss tells, dungeon and raid structure, and the fights they were studied from. Text only.

Sources read for it: the FFXIV community glossaries (Materia Raiding, the consolegameswiki and Gamer Escape
common-mechanics pages, akhmorning's raiding fundamentals), WoW raid guides (Icy Veins, Wowhead, Siege of
Orgrimmar and current-season guides), Guild Wars 2 raid guides (GuildJen, MetaBattle, Hardstuck, the GW2 wiki on
the Vale Guardian, Qadim, Mythwright Gambit), MapleStory boss pages (NamuWiki on Lucid, Seren and Kalos, the
MapleStory wiki on the Black Mage and Verus Hilla) and Dungeon Fighter's raid notes. MapleStory matters most:
it's the one side-on MMO among them, and it shows what survives the move to 2D (heights, ledges, jumping,
things falling from the top of the screen, sweeps across the floor).

## How 3D turns into 2D here

- A circle on the floor is a stretch of floor (and only the surface it's on: a ledge above it is safe).
- A cone or a half-room cleave is one side of the boss.
- A line AoE is a band across the floor at one height: low (jump it, or stand on a ledge), or high (stay on the
  floor).
- Distance is left and right only, so "get far", "stack" and "spread" are about x; heights add a second way out
  (up on a ledge), and a jump is a way through anything that runs along the floor.
- Facing is left or right, so a gaze is "turn your back on her".
- Knockbacks push along the floor, into walls, hazards and off ledges.
- Things come from above (MapleStory's falling objects) far more readably than in 3D: a shadow grows on the floor.

## The mechanics

Each: what it's called in the game (the pattern), where it comes from, how it works here, how to read it, how to
beat it.

### Get out of it

1. **Checkerboard** (FFXIV checkerboard AoEs). The floor in squares; every other one lands, then the rest. Read:
   two shades of squares, the first lot brighter. Beat: stand in a dim square, then step into a bright one once
   it has gone off.
2. **Rain** (WoW "swirlies", MapleStory falling objects, FFXIV meteors). Things drop from the top of the screen one
   after another, some on players, some anywhere. Read: a growing shadow on the floor under each. Beat: keep out
   of the shadows as they come.
3. **Exaflare** (FFXIV exaflare). A hazard hops across the floor from a wall, landing a stretch at a time. Read:
   an arrow and the next hop's mark. Beat: step in behind a hop once it has landed. Two from both walls meet:
   find the gap.
4. **Sweep** (MapleStory Kalos and Lucid lasers, WoW frontal beams). A beam runs across the whole room at one
   height. Low: jump it as it passes, or be up on a ledge. High: stay on the floor. Read: an arrow and the height
   it runs at. Beat: as it says.
5. **Shockwave** (MapleStory Von Bon's ground waves, FFXIV jump-rope waves). Rings run out along the floor both ways
   from the boss, one after another. Read: the ring and its timing. Beat: jump each as it reaches you.
6. **Bait** (FFXIV puddle baits and proteans, "dodge after the snapshot"). A strike marker follows each player,
   then fixes in place; the strike lands a beat later. Read: the marker freezes (it stops following and flashes).
   Beat: wait for it to freeze, then step out.
7. **Chase** (FFXIV chasing AoEs). Puddles drop under one player again and again. Read: the marker over them
   counting down the drops. Beat: keep walking, away from everyone.
8. **Puddles** (WoW "drop the puddle at the edge"). Everyone drops a pool at their feet that stays a while. Read:
   a mark under each player. Beat: drop yours out of the way (not in the middle where everyone fights), then
   don't walk back through it.
9. **Cover** (WoW line-of-sight pillars, Vorasius' walls). A blast fills the room from the boss; a standing stone
   stands on the floor each side of her. Read: the stones' carved spirals glow and their shadows on the far side
   show. Beat: stand in a shadow. (One stone alone was out of a human's reach from her other side.)
10. **High and low** (MapleStory "jump or duck", Seren's dashes). Sweeps at head height and along the floor in a
    quick string. Read: each one's height as it comes. Beat: stay down for a high one, jump a low one.
11. **Echo** (FFXIV clones and "mirror" mechanics). A ghostly copy of the boss repeats the very move she just made
    (the same side, the same spots round her) from somewhere else, a few seconds later. Read: the ghost appears
    where it will happen, and what she did tells you what it will do. Beat: dodge it again, from there.
12. **Memory** (FFXIV "remember the order"). Signs show over her head one by one (left, right, in, out); later
    they all land in that order with little warning. Read: the signs. Beat: remember them.
13. **Knockback** (every game). A blast pushes everyone near her away. Read: rings pushing out. Beat: stand where
    the push lands you somewhere safe (not into a wall of thorns, not off a ledge into a pool).
14. **Draw-in** (FFXIV draw-in). Everyone is pulled to her, then, two seconds later, something goes off round her.
    Read: rings pulling in, then a circle round her. Beat: run out the moment it lets go (or stand right by her
    as it pulls: she doesn't move anyone already there).
15. **Gale** (GW2 wind, MapleStory push fields). A wind pushes everyone one way across the floor for a while,
    toward a hazard at the wall. Read: streaks of wind and the hazard. Beat: walk into the wind.
16. **Gravity well** (WoW and GW2 pulls). A point that drags everyone toward it, with something nasty in it. Read:
    a swirl. Beat: keep walking away from it.
17. **Crumble** (MapleStory Black Mage's vanishing platforms, WoW Lich King's edge). Parts of the floor give way to
    a hazard for a while. Read: cracks, then the hazard. Beat: stand on what's left, or up on a ledge.
18. **Flood** (the Hollow's sap, MapleStory floods). The whole floor fills for a few beats. Read: rising. Beat: up
    on the ledges till it drains.

### Do the right thing together

19. **Tower** (FFXIV towers, GW2 Vale Guardian's green circles, WoW soaks). A spot that needs N players standing in
    it when it goes off, or it bursts over everyone. Read: the tower and how many it needs (pips). Beat: send
    enough people.
20. **Partners** (FFXIV partner stacks). Half the group gets a share marker that needs exactly two. Read: a
    two-pip marker. Beat: pair up, one each.
21. **Line stack** (FFXIV wild charge). She charges one player; everyone between her and them shares the hit.
    Read: an arrow from her to them. Beat: line up between, the sturdy ones in front.
22. **Proximity** (FFXIV proximity markers). A crash that hurts less the farther away you are. Read: rings fading
    outward. Beat: get far away.
23. **Bomb** (WoW and MapleStory Lucid's bomb, GW2 bombs). A bomb on one player, ticking. Read: the fuse over them.
    Beat: carry it away from everyone before it goes.
24. **Hot potato** (GW2 and WoW debuffs passed by touch). A hot chestnut on one player that must change hands a
    few times before it pops. Read: the chestnut and its count. Beat: run it to someone else (not back to who
    gave it).
25. **Tether** (FFXIV stretch tethers). Two players joined by a line that hurts if it's short when it snaps. Read:
    the line, red when short, green when long enough. Beat: walk apart.
26. **Sun and moon** (FFXIV light and dark, MapleStory Pierre's hats). Everyone gets a sun or a moon; the room's
    halves light up sun and moon. Read: your mark and the halves. Beat: be in your own half when it lands.
27. **Limit cut** (FFXIV numbered order). Numbers over everyone; she leaps onto #1, then #2, #3, #4. Read: the
    numbers. Beat: spread, and when your number's next, stand clear of the others.
28. **Freeze** (FFXIV pyretic and acceleration bomb). Be still when it goes off. Read: a stop sign over everyone.
    Beat: stop moving before it lands.
29. **Keep moving** (WoW "don't stand still" debuffs, Lucid's chasing lasers). Anyone who has been standing still
    when it goes off is hit. Read: running feet over everyone. Beat: keep walking.
30. **Gaze** (FFXIV and WoW gazes). Her eyes flash: anyone facing her is hit. Read: an eye over her. Beat: turn
    your back on her.
31. **Split** (MapleStory Will's two sides, GW2 split phases). A line divides the room; each side needs the same
    number. Read: the line and a count on each side. Beat: even out.
32. **Bleed** (every healer check). A hit on everyone that keeps hurting for a few seconds after. Read: drops of
    red over everyone. Beat: healer, heal.

### Adds, shields and timers

33. **Fixate** (WoW Thok, fixating adds). A slow add chases one player and bursts on whoever it touches. Read: a
    line from it to them. Beat: that player walks it away from everyone (it's slow) while the others kill it.
34. **Caster add** (WoW interrupt priority, FFXIV kill-the-add-before-its-cast). An add starts a long cast (a bar
    over it) that heals her or hurts everyone. Read: the bar. Beat: kill it before the bar fills.
35. **Orbs** (WoW imploding energy, GW2 Qadim's orbs). Orbs drift toward her; any that reach her heal her. Read:
    the orbs and their path. Beat: catch them (walk into them) first.
36. **Shield** (every game's damage check). She shields herself; break it before the timer runs out or it bursts.
    Read: a shield bar under her health. Beat: hit hard.
37. **Break bar** (GW2 defiance bar). A big cast with a bar of its own: hit her hard enough during it to break it,
    and she's dazed and takes more damage for a few seconds. Read: the bar under her cast bar. Beat: everything
    on her.
38. **Enrage** (every game). After a while she gets stronger (her hits grow), and at the very end, a hit nobody
    lives through. Read: a callout and her glow. Beat: be quicker.
39. **Lights out** (MapleStory Darknell's fog, the Watch Loft's curfew). The room goes dark but for light round
    the group. Read: dark. Beat: watch the warnings closely; they glow through.
40. **Add wave** (every game). Adds pour in; one kind first. Read: what they are. Beat: kill the dangerous one
    first.

## Fair to a human

The helpers dodge perfectly, which proves nothing about a person, so every mechanic to get out of is checked
against a human's limits (`tools/studio/core/dodgecheck.js`): half a second to react, the game's own walking
speed, a jump up onto a ledge or down from one, a jump on the spot to let something along the floor pass under
(timed to it, and a moment on the ground before the next), no say over where they go while thrown or dragged
and a moment after to get their footing back, the wind and a well's pull carrying them meanwhile, and a marker
that stops following them noticed a quarter of a second late. Every spot a human could be in is followed at
once; if none is left, a human who started there can't get through it whatever they do. The practice rotation
is checked in the Heart of the Hollow and in a bare room with no ledges (`tests/mechanics.test.js`); every
dungeon boss's real fight is recorded and checked the same way (`tests/human-dodge.test.js`). It caught: Cover
with one stone (two now), a half-room Cleave with 2.6 s to get round her from 260 px out (3.2 s now), and
Chanterelle's Truffle Hunt, Toffee's Ring the Anvil, Folio's Toppling Stacks and Captain Gale's Find the Pearl
before them.

## Using them

A rotation step calls a pattern from its `run(w, m, up)`:

```js
import { checker, sweep, tower, bomb } from './mechanics.js';
const QUAKE = { gap: 2.6, cast: 'Checkerboard Quake', dur: 3, pose: 'stamp', sub: 'Every other square, then the rest!', run: (w, m) => checker(w, m, { cells: 8, dur: 3 }) };
```

Every pattern takes `{ dur, damage, look }` (and its own options), lays down what it needs, and leaves the rest
to the engine: landing, damage, the helpers, drawing. `MECH_TRAINER` in `mechanics.js` is a practice rotation
that runs every one of them; the blank boss room (`tools/boss-room.html?boss=trainer`) fights it.
