// Rocky highlands (docs/library.md, pack 2 "Dry, hot and high"): windy, heathery, standing stones. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import props from './props/index.js';
import backgrounds from './backgrounds/index.js';
import fx from './fx/index.js';

export default {
  id: "highlands",
  name: "Rocky highlands",
  pack: "dry",
  mood: "windy, heathery, standing stones",
  palette: {
    highlands_heather: ["#eae3ee","#c5b1d4","#9a7cbc","#684f92","#3c324f"],
    highlands_grass: ["#e7eadf","#c4ceae","#9cb57b","#688951","#364830"],
    highlands_stone: ["#d9d8d3","#c9c6bf","#b3aca2","#85786f","#453530"],
    highlands_peat: ["#c6bda9","#ad9675","#8a6a4c","#513a2f","#312321"],
    highlands_tartan: ["#e3cac2","#d29187","#c44c48","#85303b","#391b24"],
    highlands_loch: ["#c9dbe0","#94b7c9","#5c8eb4","#3d567c","#212638"],
    highlands_gorse: ["#f3edd6","#e9d894","#e5bf4b","#b87922","#5c371d"],
    highlands_moss: ["#bed3be","#8bb990","#599f67","#3c654b","#213129"],
    highlands_deep: ["#b2a9c6","#8176ac","#534d89","#382f50","#272131"],
  },
  items: { props, backgrounds, fx },
};
