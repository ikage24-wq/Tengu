// Volcano and lava fields (docs/library.md, pack 2 "Dry, hot and high"): glowing, rumbling, dark rock. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import props from './props/index.js';
import backgrounds from './backgrounds/index.js';
import fx from './fx/index.js';

export default {
  id: "volcano",
  name: "Volcano and lava fields",
  pack: "dry",
  mood: "glowing, rumbling, dark rock",
  palette: {
    volcano_lava: ["#f3e6d8","#e9b896","#e67c4d","#ba3722","#5e1d1f"],
    volcano_rock: ["#c3b6c1","#a38aa1","#806080","#4b3c4e","#2b2130"],
    volcano_gold: ["#f7f3e4","#eee0ae","#e9bf67","#d37f27","#744024"],
    volcano_obsidian: ["#b9a3ce","#8b6aba","#5a3f99","#3a285a","#261d35"],
    volcano_ash: ["#e2dedf","#d2cacd","#bcadb5","#8f7989","#51384e"],
    volcano_wood: ["#cabfaf","#b0967c","#8f6a51","#563b33","#312221"],
    volcano_moss: ["#cad8c5","#9bbe93","#65a55f","#406d44","#213125"],
    volcano_deep: ["#a8c1c7","#749dae","#4b728b","#2e3d51","#202531"],
  },
  items: { props, backgrounds, fx },
};
