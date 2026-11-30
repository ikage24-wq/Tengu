// Starfish find: an effect of the tropical beach theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "beach_starfish_find",
  name: "Starfish find",
  theme: "beach",
  tags: ["pickup","water","shell","find"],
  cat: "pickup",
  element: "water",
  size: "hit",
  loop: false,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Ring","kind":"ring","t0":0,"t1":0.6,"ease":"out","a0":0.9,"a1":0,"s0":6,"s1":26,"color":"#ffd0b8","core":"#ffffff"},
    {"id":"l2","name":"Starfish","kind":"glyph","t0":0,"t1":1.2,"ease":"pop","a0":1,"a1":1,"fadeOut":0.25,"y":-6,"s0":4,"s1":11,"shape":"star","color":"#ff9a7a","core":"#fff0e0","bob":2,"bobK":1,"wobble":10,"wobK":2},
    {"id":"l3","name":"Sparkles","kind":"icons","t0":0.05,"t1":1,"ease":"out","a0":1,"a1":0,"n":7,"s0":3,"s1":2,"spread0":4,"spread1":30,"rise":10,"shape":"sparkle","colors":["#fff6d8","#d8fbff"],"core":"#ffffff","seed":6},
  ],
};
