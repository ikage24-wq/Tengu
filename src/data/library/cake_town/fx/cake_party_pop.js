// Party pop: a saved item of the art library's Cake and cookie town theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "cake_party_pop",
  name: "Party pop",
  dur: 1.4,
  theme: "cake_town",
  tags: ["celebrate","confetti","level up"],
  cat: "feedback",
  element: "candy",
  size: "big",
  loop: false,
  layers: [
    {"id":"l1","name":"Glow","kind":"glow","t0":0,"t1":0.5,"ease":"smooth","add":true,"a0":0.9,"a1":0,"s0":6,"s1":36,"color":"#ffd8e8","core":"#ffffff"},
    {"id":"l2","name":"Burst","kind":"icons","t0":0,"t1":1.4,"ease":"out","a0":1,"a1":1,"n":16,"s0":4.4,"s1":3.6,"spread0":6,"spread1":52,"seed":12,"shape":"confetti","colors":["#ffc4dc","#86d6b4","#ffd866","#8cb8f4","#c4a4ee"],"rise":10,"fall":26,"spin":2},
    {"id":"l3","name":"Burst","kind":"icons","t0":0.05,"t1":1.2,"ease":"out","a0":1,"a1":1,"n":5,"s0":4,"s1":3,"spread0":4,"spread1":40,"seed":13,"shape":"star","colors":["#ffd866","#ffffff"]},
    {"id":"l4","name":"Words","kind":"text","t0":0.1,"t1":1.4,"ease":"pop","a0":1,"a1":1,"s0":4,"s1":10,"fadeOut":0.3,"rise":0,"text":"Yum!","y":-30,"color":"#ff9ac0","core":"#fff4f8","wave":1,"waveK":2},
  ],
};
