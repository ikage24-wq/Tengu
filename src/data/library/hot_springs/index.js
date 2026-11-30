// Hot springs (docs/library.md, pack 2 "Dry, hot and high"): steamy, warm, relaxing. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import props from './props/index.js';
import backgrounds from './backgrounds/index.js';
import fx from './fx/index.js';

export default {
  id: "hot_springs",
  name: "Hot springs",
  pack: "dry",
  mood: "steamy, warm, relaxing",
  palette: {
    hot_springs_water: ["#e6f5f4","#b6e5e7","#76ccda","#3a96bf","#2e4e6b"],
    hot_springs_stone: ["#e1dfd7","#d3cdc1","#c0b3a1","#977a69","#4c3935"],
    hot_springs_cedar: ["#e3d6c6","#d0aa8d","#c07650","#854235","#3b1e1e"],
    hot_springs_moss: ["#d1dbc8","#a5c097","#74a763","#477143","#213122"],
    hot_springs_cloth: ["#c0cbdb","#8a9cc4","#5266b0","#383b73","#211e33"],
    hot_springs_maple: ["#eed6c9","#e49f86","#e0583e","#a62122","#4d1922"],
    hot_springs_towel: ["#f7e4e4","#eeafb8","#e86887","#d2286d","#742552"],
    hot_springs_bamboo: ["#eaead7","#d2d59f","#b4c464","#94943d","#4a4427"],
    hot_springs_deep: ["#aab6c7","#7788ad","#4e5a8a","#303151","#232131"],
  },
  items: { props, backgrounds, fx },
};
