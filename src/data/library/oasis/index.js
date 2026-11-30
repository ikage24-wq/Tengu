// Oasis (docs/library.md, pack 2 "Dry, hot and high"): cool water in the heat. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import props from './props/index.js';
import backgrounds from './backgrounds/index.js';
import fx from './fx/index.js';

export default {
  id: "oasis",
  name: "Oasis",
  pack: "dry",
  mood: "cool water in the heat",
  palette: {
    oasis_water: ["#c7e6de","#8cd5c9","#4cc8c0","#31838d","#1d363f"],
    oasis_sand: ["#f6f2e4","#ece0b1","#e4bf6c","#cd812d","#724227"],
    oasis_palm: ["#aecfae","#79b87f","#4a9a5a","#305d41","#1f3329"],
    oasis_frond: ["#e1e9d4","#b9d59c","#8ac460","#51923b","#284825"],
    oasis_wood: ["#d6cdbb","#bfa585","#a87850","#6b4536","#33211f"],
    oasis_stone: ["#e8e7e0","#dbd6ca","#c8bda9","#a08571","#56423b"],
    oasis_tile: ["#bbd4e2","#7dabd3","#3c78c8","#2a4183","#191c39"],
    oasis_flower: ["#f7e4e5","#eeafbb","#e9688d","#d32775","#742556"],
    oasis_deep: ["#a3c2cc","#6c9db7","#416f95","#293a57","#1e2234"],
  },
  items: { props, backgrounds, fx },
};
