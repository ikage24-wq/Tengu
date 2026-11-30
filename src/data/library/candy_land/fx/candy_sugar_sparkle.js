// Sugar sparkle in the air: a saved item of the art library's Candy land theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "candy_sugar_sparkle",
  name: "Sugar sparkle in the air",
  dur: 4,
  theme: "candy_land",
  tags: ["sparkles","sugar","shine"],
  cat: "ambient",
  element: "candy",
  size: "big",
  loop: true,
  layers: [
    {"id":"l1","name":"Sugar sparkles","kind":"drift","t0":0,"t1":4,"ease":"linear","a0":1,"a1":1,"w":220,"h":140,"n":14,"s0":4,"s1":4,"cycles":-1,"xcycles":0,"sway":4,"swayK":1,"seed":3,"shape":"sparkle","colors":["#fff6fc","#ffe0f0","#e0f6ff"],"y":-56,"twinkle":0.8,"twK":3},
    {"id":"l2","name":"Pink glints","kind":"drift","t0":0,"t1":4,"ease":"linear","a0":0.8,"a1":0.8,"w":220,"h":140,"n":7,"s0":3,"s1":3,"cycles":-1,"xcycles":0,"sway":3,"swayK":1,"seed":13,"shape":"twinkle","colors":["#ffc0e0","#c0e4ff"],"y":-56,"twinkle":1,"twK":2},
  ],
};
