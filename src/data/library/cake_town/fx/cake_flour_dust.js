// Flour dust in the light: a saved item of the art library's Cake and cookie town theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "cake_flour_dust",
  name: "Flour dust in the light",
  dur: 5,
  theme: "cake_town",
  tags: ["flour","motes","bakery"],
  cat: "ambient",
  element: "candy",
  size: "big",
  loop: true,
  layers: [
    {"id":"l1","name":"Flour motes","kind":"drift","t0":0,"t1":5,"ease":"linear","a0":0.85,"a1":0.85,"w":240,"h":150,"n":14,"s0":2.6,"s1":2.6,"cycles":1,"xcycles":1,"sway":6,"swayK":2,"seed":3,"shape":"mote","colors":["#fffaf2","#fff0e0"],"y":-60,"twinkle":0.4,"twK":2},
    {"id":"l2","name":"Sugar glints","kind":"drift","t0":0,"t1":5,"ease":"linear","a0":1,"a1":1,"w":240,"h":150,"n":6,"s0":3,"s1":3,"cycles":1,"xcycles":0,"sway":4,"swayK":1,"seed":7,"shape":"sparkle","colors":["#ffffff","#fff4d8"],"y":-60,"twinkle":1,"twK":3},
  ],
};
