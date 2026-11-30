// Sprinkle shower: a saved item of the art library's Cake and cookie town theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "cake_sprinkle_shower",
  name: "Sprinkle shower",
  dur: 3,
  theme: "cake_town",
  tags: ["sprinkles","rain","party"],
  cat: "weather",
  element: "candy",
  size: "big",
  loop: true,
  layers: [
    {"id":"l1","name":"Sprinkles","kind":"drift","t0":0,"t1":3,"ease":"linear","a0":1,"a1":1,"w":260,"h":170,"n":18,"s0":4,"s1":4,"cycles":2,"xcycles":0,"sway":6,"swayK":2,"seed":5,"shape":"confetti","colors":["#ffc4dc","#86d6b4","#ffd866","#8cb8f4","#c4a4ee"],"y":-70,"spin":3},
  ],
};
