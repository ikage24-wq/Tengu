// Candy-heart shower: a saved item of the art library's Candy land theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "candy_heart_shower",
  name: "Candy-heart shower",
  dur: 1.6,
  theme: "candy_land",
  tags: ["heal","hearts","sweet"],
  cat: "heal",
  element: "candy",
  size: "hit",
  loop: false,
  layers: [
    {"id":"l1","name":"Glow","kind":"glow","t0":0,"t1":1.2,"ease":"smooth","add":true,"a0":0.6,"a1":0,"s0":10,"s1":32,"color":"#ffc0dc","core":"#fff8fc"},
    {"id":"l2","name":"Falling hearts","kind":"emit","t0":0,"t1":1.6,"ease":"linear","a0":1,"a1":1,"w":50,"h":10,"n":7,"s0":3.6,"s1":3,"cycles":1,"rise":-40,"sway":5,"seed":11,"shape":"heart","colors":["#ff8cc6","#ee4a78","#ffc0dc"],"y":-46,"once":true},
    {"id":"l3","name":"Sparkles","kind":"sparkles","t0":0.3,"t1":1.4,"ease":"out","a0":1,"a1":0,"s0":3,"s1":2,"n":6,"spread0":10,"spread1":30,"seed":12,"color":"#ffffff"},
  ],
};
