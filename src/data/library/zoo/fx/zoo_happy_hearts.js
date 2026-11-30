// Happy hearts: a saved effect of the art library's Zoo theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "zoo_happy_hearts",
  name: "Happy hearts",
  theme: "zoo",
  tags: ["feedback","love","hearts","happy"],
  cat: "feedback",
  element: "love",
  size: "hit",
  loop: false,
  dur: 1.4,
  layers: [
    {"id":"l1","name":"Rising","kind":"emit","t0":0,"t1":1.4,"x":0,"y":-30,"s0":3,"s1":4.6,"a0":1,"a1":1,"n":6,"w":24,"h":6,"cycles":1,"rise":36,"sway":6,"shape":"heart","colors":["#e65a62","#ff9aa8","#ffd64a"],"core":"#ffffff","once":false},
    {"id":"l2","name":"Sparkles","kind":"sparkles","t0":0.05,"t1":1.2,"x":0,"y":-34,"n":5,"s0":3,"s1":2,"a0":1,"a1":0.2,"spread0":4,"spread1":22,"rise":6,"seed":3,"color":"#fff2c0","core":"#ffffff"},
  ],
};
