// Savanna (docs/library.md, pack 2 "Dry, hot and high"): golden grass, long light. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import props from './props/index.js';
import backgrounds from './backgrounds/index.js';
import fx from './fx/index.js';

export default {
  id: "savanna",
  name: "Savanna",
  pack: "dry",
  mood: "golden grass, long light",
  palette: {
    savanna_grass: ["#f5f1e0","#e8daa0","#e2bc5a","#bd7b29","#633b22"],
    savanna_tawny: ["#e3dac4","#d2b589","#c4884a","#874e31","#3b211c"],
    savanna_leaf: ["#c4d0b9","#99b686","#6a9a56","#3e6139","#213121"],
    savanna_bark: ["#d4d2cb","#b4ac9f","#948572","#63554c","#302521"],
    savanna_earth: ["#dbc2b6","#ca8d7b","#b85040","#752d2f","#371b21"],
    savanna_sky: ["#e4f2f6","#b0daed","#6ab3e7","#2a6fd0","#263973"],
    savanna_cloth: ["#f0d1d3","#e58f9d","#e04870","#ad245f","#541c3e"],
    savanna_bead: ["#b2dbdb","#76c3cb","#3ca0b8","#2a5973","#1a2837"],
    savanna_deep: ["#b9a9c6","#8e76ac","#614d89","#3b2f50","#272131"],
  },
  items: { props, backgrounds, fx },
};
