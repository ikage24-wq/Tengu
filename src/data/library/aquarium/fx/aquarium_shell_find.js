// Found a shell: a saved effect of the art library's Aquarium theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "aquarium_shell_find",
  name: "Found a shell",
  theme: "aquarium",
  tags: ["pickup","water","shell"],
  cat: "pickup",
  element: "water",
  size: "hit",
  loop: false,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Glow","kind":"glow","t0":0,"t1":0.45,"x":0,"y":-24,"s0":6,"s1":22,"a0":0.9,"a1":0,"add":true,"ease":"out","color":"#f0a2d4","core":"#ffffff"},
    {"id":"l2","name":"Pop","kind":"glyph","t0":0,"t1":1.2,"x":0,"y":-30,"s0":2,"s1":7,"a0":1,"a1":0.8,"ease":"pop","shape":"orb","color":"#fff4fa","core":"#ffffff","bob":2,"bobK":2},
    {"id":"l3","name":"Ring","kind":"ring","t0":0,"t1":0.6,"x":0,"y":-30,"s0":4,"s1":24,"a0":0.9,"a1":0,"thick":2.5,"color":"#9ae8ff","core":"#ffffff"},
    {"id":"l4","name":"Sparkles","kind":"sparkles","t0":0.05,"t1":1.1,"x":0,"y":-30,"n":6,"s0":3,"s1":2,"a0":1,"a1":0.2,"spread0":4,"spread1":22,"rise":6,"seed":3,"color":"#e8fbff","core":"#ffffff"},
  ],
};
