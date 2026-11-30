// Desert dunes (docs/library.md, pack 2 "Dry, hot and high"): bright, wide, shimmering. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import props from './props/index.js';
import backgrounds from './backgrounds/index.js';
import fx from './fx/index.js';

export default {
  id: "desert",
  name: "Desert dunes",
  pack: "dry",
  mood: "bright, wide, shimmering",
  palette: {
    desert_sand: ["#f7f3e4","#eedcaf","#e8b868","#d17628","#733c25"],
    desert_clay: ["#f0e6d5","#e3bd95","#dc8a50","#ac4a29","#55231f"],
    desert_sky: ["#e4f4f7","#afdeee","#68bbe9","#2779d3","#253d74"],
    desert_cactus: ["#cdded1","#9cc3a8","#68aa84","#467662","#243632"],
    desert_wood: ["#ddd6c6","#c5b091","#b0845a","#774f3d","#33221f"],
    desert_stone: ["#f1eee9","#dbcec1","#c2a18e","#9f695a","#5c3e3c"],
    desert_cloth: ["#aed3d7","#73b5c5","#3e8cae","#2a4d6b","#1b2536"],
    desert_rose: ["#f2e1df","#e3a3a2","#d8606a","#af3251","#5b253c"],
    desert_deep: ["#c4b9d0","#9886b6","#68569a","#473960","#272131"],
  },
  items: { props, backgrounds, fx },
};
