// How big each monster stands, against the hero (2026-12-12, the player: "mobs sizes are bad and needs to match the
// area and theme"). They had all come out about her height, whatever they were: a mouse, a ladybug and a firefly
// stood up to her shoulder, a snail and a sugar glider over her head, while a beluga and a hippo were no bigger than
// a kangaroo. Now each is the size of what it is, beside her (39 px standing, sword and pigtails in): bugs, chicks
// and mice down by her knee, small animals below her chin, kids about her height, grown folk a head over her, the
// big animals (the barn tortoise, the whale, the hippo, the giraffe) well over her. Each area keeps its own crowd
// in step: a farm's chick under its goose, the Hollow's critters under its folk, the carnival's hippo over its
// monkey. Measured with tools/size-check.html (every monster beside her, one lineup a map): the number is how
// much its drawing is scaled about its feet (render/monsters.js drawMonster), and its hitbox with it (data/mobs.js).
// Not listed: as drawn. Bosses as drawn too, unless listed (Madame Ophidia, over her lamias).
export const MOB_SIZE = {
  puffle: 0.9, // Honeypaw: about 28 px, a honey bear cub, up to her chin
  snailbun: 0.88, // Bud Snail: about 22 px, a snail, by her knee
  bumble: 0.83, // Puffbee: about 24 px, a round bee
  petalsprite: 0.8, // Dandelion Puff: about 40 px, a seed child under her puff: a child, as tall as her
  sproutling: 0.88, // Turnip Tot: about 30 px, a turnip tot
  pumpgob: 1.16, // Pumpkin Goblin: about 36 px, a goose: geese stand tall
  brownie: 0.77, // Chickling: about 20 px, a chick
  lambkin: 1.35, // Hayloft Tortoise: about 46 px, a tortoise carrying a whole barn
  harvmouse: 0.67, // Harvest Mouse: about 22 px, a mouse
  mossowlet: 0.85, // Moss Owlet: a little owlet chick, as filmed and approved
  redpanda: 1, // Weeping Loris: about 30 px as drawn (as filmed and approved), a slow loris, below her chin
  wisp: 0.92, // Ruin Acolyte: about 44 px, a hooded acolyte
  gloombat: 1, // Gargoyle Kid: about 40 px on all fours, a young gargoyle about her height, as filmed and approved
  rockgolem: 1.55, // Geode Turtle: about 34 px, a big geode turtle, the cave's strongest
  marimo: 0.86, // Marimo: about 24 px, a moss ball
  glasssnail: 0.67, // Glass Snail: about 32 px, a snail, shell and eye stalks in
  dudley: 0.77, // Bell Cub: about 34 px, a cat
  wicket: 0.76, // Watch Bat: about 26 px, a bat
  lucette: 0.69, // Lullaby Firefly: about 22 px, a firefly
  cobnut: 0.78, // Acorn Keykeeper: about 32 px, a squirrel
  topiarydryad: 1.21, // Topiary Hedgehog: about 34 px, a garden topiary: bigger than a real hedgehog
  ghostmaid: 1.14, // Ghost Maid: about 48 px, a grown maid
  candlebride: 0.93, // Candle Bride: about 54 px, a grown bride
  teahatter: 0.77, // Teacup Hermit: about 24 px, a hermit crab in a teacup
  puddlekid: 0.87, // Puddle Kid: about 40 px, a kid
  blossomfairy: 0.68, // Blossom Fairy: about 32 px, a fairy: small
  jellymaid: 0.87, // Sea Bunny Bellhop: about 26 px, a sea bunny (a sea slug)
  stardancer: 0.8, // Sea Angel: about 32 px, a sea angel
  pearldiver: 1.67, // Beluga Lifeguard: about 40 px, a beluga: a whale, long
  seahorseknight: 1.33, // Sailfish Fencer: about 36 px, a sailfish, long
  musicballerina: 1.33, // Giraffe Ballerina: about 76 px, a giraffe: tall
  tindrummer: 0.82, // Cymbal Monkey: about 40 px, a toy cymbal monkey
  jackbox: 1.1, // Boxing Kangaroo: about 54 px, a kangaroo, standing tall
  teddystrong: 1.31, // Hippo Strongman: about 64 px, a hippo strongman: the biggest of the carnival crowd
  tanukipicker: 0.89, // Matcha Goat Kid: a goat kid, its tea bud about her chin
  kettletanuki: 0.9, // Whisk Spider: a round spider, its back about the hero's waist
  cometcourier: 0.62, // Star Glider: about 34 px, a sugar glider, tail curled up
  starcarto: 0.84, // Constellation Starfish: about 32 px, a starfish
  cottoncandy: 0.6, // Floss Chinchilla: about 34 px, a chinchilla
  lollipopwitch: 0.78, // Swirl Chameleon: about 40 px, a chameleon up on its hind legs
  chocoknight: 0.73, // Truffle Ladybug: about 24 px, a ladybug
  jellyninja: 0.73, // Gummy Caterpillar: about 24 px, a caterpillar
  peppermint: 0.86, // Mint Wrapper: about 42 px, a candy-wrapper kid
  understudy: 1.17, // Masquerade Diva: about 54 px, a grown diva
  chorusgirl: 0.83, // Ticket Lop: about 30 px, a lop bunny
  sleepysheep: 0.79, // Snooze Snail: about 30 px, a snail with an alarm clock
  paperdragon: 0.81, // Commuter Pigeon: about 26 px, a pigeon
  primadonna: 0.88, // Paperclip Fiddler: about 22 px, a paperclip crab
  shade: 0.65, // Bath Hamster: about 22 px, a hamster
  lamiatrainee: 1.53, // Lamia Trainee: about 78 px, a young serpent woman reared up on her coils
  lamia: 1.48, // Lamia: about 98 px, a grown serpent woman reared up on her coils, well over the hero
  saunalamia: 1.45, // Sauna Lamia: about 100 px, a grown serpent woman
  lamiamanager: 1.55, // Lamia Manager: about 102 px, the senior of the springs' staff
  ophidia: 1.36, // Madame Ophidia (boss): about 125 px, the head of the lamias, a head over her staff (Lilith 135 still over her)
  ermine: 0.78, // Blizzard Ermine: about 28 px, an ermine
  kiterider: 0.81, // Sky Seahorse: about 34 px, a seahorse
  gunner: 0.85, // Blunderpuss: about 40 px, a pirate cat
  harpist: 0.82, // Stormsong Frog: about 36 px, a frog
};
