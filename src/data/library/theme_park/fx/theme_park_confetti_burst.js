// Confetti burst: a saved effect of the art library's Theme park theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "theme_park_confetti_burst",
  name: "Confetti burst",
  theme: "theme_park",
  tags: ["feedback","party","celebrate","confetti"],
  cat: "feedback",
  element: "party",
  size: "big",
  loop: false,
  dur: 1.4,
  layers: [
    {"id":"l1","name":"Glow","kind":"glow","t0":0,"t1":0.35,"x":0,"y":-30,"s0":6,"s1":34,"a0":0.9,"a1":0,"add":true,"ease":"out","color":"#ffe6a6","core":"#ffffff"},
    {"id":"l2","name":"Burst","kind":"icons","t0":0,"t1":1.4,"x":0,"y":-30,"s0":3.4,"s1":3.4,"a0":1,"a1":1,"n":22,"spread0":2,"spread1":70,"stagger":0.12,"rise":30,"fall":90,"shape":"confetti","colors":["#ff6a94","#56c4f4","#ffd64e","#56d0a8","#ae8ae6"],"cone":150,"aim":-90,"spin":2,"flip":3,"seed":4,"core":"#ffffff"},
    {"id":"l3","name":"Burst","kind":"icons","t0":0.05,"t1":1.1,"x":0,"y":-30,"s0":3.6,"s1":3,"a0":1,"a1":1,"n":6,"spread0":2,"spread1":46,"stagger":0.15,"rise":14,"fall":30,"shape":"star","colors":["#ffd64e","#ff6a94"],"seed":9,"core":"#fffbe8"},
    {"id":"l4","name":"Sparkles","kind":"sparkles","t0":0.05,"t1":1.2,"x":0,"y":-30,"n":8,"s0":3,"s1":2,"a0":1,"a1":0.2,"spread0":4,"spread1":50,"rise":6,"seed":3,"color":"#fff2c0","core":"#ffffff"},
  ],
};
