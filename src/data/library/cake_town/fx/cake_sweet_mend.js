// Sweet mend: a saved item of the art library's Cake and cookie town theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "cake_sweet_mend",
  name: "Sweet mend",
  dur: 1.6,
  theme: "cake_town",
  tags: ["heal","hearts"],
  cat: "heal",
  element: "candy",
  size: "hit",
  loop: false,
  layers: [
    {"id":"l1","name":"Glow","kind":"glow","t0":0,"t1":1.3,"ease":"smooth","add":true,"a0":0.6,"a1":0,"s0":10,"s1":30,"color":"#ffc4dc","core":"#fff8f4"},
    {"id":"l2","name":"Rising hearts","kind":"emit","t0":0,"t1":1.6,"ease":"linear","a0":1,"a1":1,"w":40,"h":8,"n":7,"s0":2.4,"s1":4,"cycles":1,"rise":50,"sway":5,"seed":21,"shape":["heart","sparkle"],"colors":["#ffa8c8","#ffc4dc","#ffffff"],"y":-6,"once":true},
    {"id":"l3","name":"Ring","kind":"ring","t0":0,"t1":0.8,"ease":"out","a0":0.9,"a1":0,"s0":6,"s1":30,"thick":4,"color":"#ffc4dc","squash":0.35},
  ],
};
