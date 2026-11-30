// Coconut bonk: an effect of the tropical beach theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "beach_coconut_bonk",
  name: "Coconut bonk",
  theme: "beach",
  tags: ["debuff","nature","stun","goofy","coconut"],
  cat: "debuff",
  element: "nature",
  size: "hit",
  loop: false,
  dur: 1.6,
  layers: [
    {"id":"l1","name":"Coconut","kind":"glyph","t0":0,"t1":0.3,"ease":"linear","a0":1,"a1":1,"y":-70,"dy":36,"tease":"in","s0":6,"s1":6,"shape":"orb","color":"#9a6a44","core":"#e8c8a0"},
    {"id":"l2","name":"Coconut bounce","kind":"glyph","t0":0.3,"t1":0.95,"ease":"linear","a0":1,"a1":0,"fadeOut":0.3,"y":-34,"dx":26,"dy":34,"lob":8,"s0":6,"s1":6,"shape":"orb","color":"#9a6a44","core":"#e8c8a0"},
    {"id":"l3","name":"Bonk","kind":"glyph","t0":0.28,"t1":0.8,"ease":"pop","a0":1,"a1":0,"fadeOut":0.4,"y":-34,"s0":8,"s1":20,"shape":"pow","color":"#ffd27a","core":"#fffbe8"},
    {"id":"l4","name":"Dizzy stars","kind":"orbit","t0":0.4,"t1":1.6,"ease":"linear","a0":1,"a1":1,"fadeOut":0.2,"y":-24,"n":3,"s0":4,"s1":4,"spread1":14,"squash":0.35,"spin":2,"shape":"star","colors":["#ffe08a","#ffd0dc","#d8fbff"],"core":"#ffffff"},
  ],
};
