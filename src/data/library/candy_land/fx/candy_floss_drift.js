// Drifting cotton candy: a saved item of the art library's Candy land theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "candy_floss_drift",
  name: "Drifting cotton candy",
  dur: 8,
  theme: "candy_land",
  tags: ["cotton candy","fluff","wind"],
  cat: "ambient",
  element: "candy",
  size: "big",
  loop: true,
  layers: [
    {"id":"l1","name":"Floss puffs","kind":"drift","t0":0,"t1":8,"ease":"linear","a0":0.85,"a1":0.85,"w":260,"h":140,"n":6,"s0":8,"s1":8,"cycles":0,"xcycles":1,"sway":10,"swayK":2,"seed":7,"shape":"cloud","colors":["#ffc0e0","#c0e4ff","#e4d0ff"],"y":-60},
    {"id":"l2","name":"Floss wisps","kind":"drift","t0":0,"t1":8,"ease":"linear","a0":1,"a1":1,"w":260,"h":140,"n":6,"s0":5,"s1":5,"cycles":0,"xcycles":2,"sway":8,"swayK":2,"seed":17,"shape":"fluff","colors":["#ffd8ec","#d8ecff"],"y":-60},
  ],
};
