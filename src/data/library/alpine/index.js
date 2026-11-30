// Alpine mountains (docs/library.md, pack 2 "Dry, hot and high"): crisp, high, pine scent. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import props from './props/index.js';
import backgrounds from './backgrounds/index.js';
import fx from './fx/index.js';

export default {
  id: "alpine",
  name: "Alpine mountains",
  pack: "dry",
  mood: "crisp, high, pine scent",
  palette: {
    alpine_sky: ["#e5f1f5","#b0d3e8","#6ea8de","#3466c2","#2a366b"],
    alpine_snow: ["#f5f8fa","#dce7ef","#b5cce3","#738bc4","#3f4779"],
    alpine_pine: ["#a7c8b1","#72b18b","#488e6b","#2d5346","#1f322f"],
    alpine_wood: ["#d4c4a7","#c49a6b","#a86a3a","#653726","#371e1b"],
    alpine_rock: ["#e3e5e8","#b6bdc8","#8991a9","#5e617e","#343248"],
    alpine_red: ["#ebd1c8","#de9589","#d64a44","#9b2837","#471b28"],
    alpine_flower: ["#e9e5f5","#bcb4e9","#7772de","#5335c5","#442b6e"],
    alpine_meadow: ["#e0e7d2","#b9d29b","#8cc060","#548d3d","#284424"],
    alpine_deep: ["#a5b5ca","#6e85b5","#445592","#2a2d55","#211e33"],
  },
  items: { props, backgrounds, fx },
};
