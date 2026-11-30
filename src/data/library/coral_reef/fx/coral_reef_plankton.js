// Drifting plankton: an effect of the coral reef theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "coral_reef_plankton",
  name: "Drifting plankton",
  theme: "coral_reef",
  tags: ["ambient","water","motes","underwater","calm"],
  cat: "ambient",
  element: "water",
  size: "big",
  loop: true,
  dur: 6,
  layers: [
    {"id":"l1","name":"Motes","kind":"drift","t0":0,"t1":6,"ease":"linear","a0":0.85,"a1":0.85,"w":620,"h":340,"n":10,"s0":3.4,"s1":3.4,"cycles":0,"xcycles":1,"wander":14,"wanderK":2,"twinkle":0.4,"twK":2,"shape":"mote","colors":["#e8fff4","#fff4d8"],"core":"#ffffff","seed":5},
  ],
};
