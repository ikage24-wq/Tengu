// Red canyon and mesa (docs/library.md, pack 2 "Dry, hot and high"): tall, layered, dusty. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import props from './props/index.js';
import backgrounds from './backgrounds/index.js';
import fx from './fx/index.js';

export default {
  id: "canyon",
  name: "Red canyon and mesa",
  pack: "dry",
  mood: "tall, layered, dusty",
  palette: {
    canyon_rock: ["#e6d1bd","#d9a07e","#d0643a","#8c3227","#3b1719"],
    canyon_peach: ["#f7eee4","#efccaf","#e99567","#d34727","#752624"],
    canyon_umber: ["#cfbba1","#bd8e66","#9b5e3b","#5a3025","#361d1c"],
    canyon_sage: ["#d9dfd0","#b2c49e","#86ab6b","#537847","#283826"],
    canyon_wood: ["#e4e3df","#c4bcb3","#a49486","#77645c","#43322f"],
    canyon_sky: ["#e5f2f6","#b3d8ea","#70b1e1","#326fc8","#2a3a6f"],
    canyon_turq: ["#afdace","#74c9bb","#3cb4ac","#296970","#1b2f37"],
    canyon_bone: ["#faf9f5","#efebdc","#e3d4b5","#c49a73","#79513f"],
    canyon_deep: ["#c6a9bb","#ac769e","#894d7f","#502f50","#2e2131"],
  },
  items: { props, backgrounds, fx },
};
