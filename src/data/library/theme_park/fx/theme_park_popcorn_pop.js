// Popcorn popping: a saved effect of the art library's Theme park theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "theme_park_popcorn_pop",
  name: "Popcorn popping",
  theme: "theme_park",
  tags: ["feedback","food","popcorn"],
  cat: "feedback",
  element: "food",
  size: "hit",
  loop: false,
  dur: 1,
  layers: [
    {"id":"l1","name":"Burst","kind":"icons","t0":0,"t1":1,"x":0,"y":-16,"s0":3.4,"s1":3.4,"a0":1,"a1":1,"n":9,"spread0":2,"spread1":26,"stagger":0.3,"rise":36,"fall":70,"shape":"cloud","colors":["#fff6dc","#ffe8a8","#fff0c4"],"cone":120,"aim":-90,"spin":1,"seed":11,"core":"#ffffff"},
    {"id":"l2","name":"Puffs","kind":"puffs","t0":0,"t1":0.4,"x":0,"y":-10,"s0":4,"s1":8,"a0":0.8,"a1":0,"n":4,"spread0":2,"spread1":20,"color":"#fff2d8"},
  ],
};
