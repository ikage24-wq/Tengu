// Prize won: a saved effect of the art library's Theme park theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "theme_park_prize_win",
  name: "Prize won",
  theme: "theme_park",
  tags: ["pickup","party","prize","win"],
  cat: "pickup",
  element: "party",
  size: "hit",
  loop: false,
  dur: 1.3,
  layers: [
    {"id":"l1","name":"Glow","kind":"glow","t0":0,"t1":0.5,"x":0,"y":-40,"s0":6,"s1":26,"a0":0.9,"a1":0,"add":true,"ease":"out","color":"#ffe6a6","core":"#ffffff"},
    {"id":"l2","name":"Pop","kind":"glyph","t0":0,"t1":1.3,"x":0,"y":-40,"s0":2,"s1":11,"a0":1,"a1":0.9,"ease":"pop","shape":"medal","color":"#ffd64e","core":"#fffbe8","alt":"#ff6a94","bob":2,"bobK":2},
    {"id":"l3","name":"Ring","kind":"ring","t0":0,"t1":0.6,"x":0,"y":-40,"s0":4,"s1":30,"a0":0.9,"a1":0,"thick":3,"color":"#ffd64e","core":"#ffffff"},
    {"id":"l4","name":"Sparkles","kind":"sparkles","t0":0.05,"t1":1.2,"x":0,"y":-40,"n":7,"s0":3,"s1":2,"a0":1,"a1":0.2,"spread0":4,"spread1":28,"rise":6,"seed":3,"color":"#fff2c0","core":"#ffffff"},
  ],
};
