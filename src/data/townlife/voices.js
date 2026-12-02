// Each Sprout Village person's own words (world/townlife/brain.js), so nobody sounds like anybody else and nobody
// runs out: what they say to themselves while they're at things (`self`), and how they open a chat (`open`) and
// answer one (`reply`) in their own voice. {you} your name, {b} who they're talking to, {c} someone else in town,
// {food} a food, {time} the time of day. (2026-12-02, the player: "npcs repeat lines, they need a massive amount of
// lines to say".)

export const VOICES = {
  mira: {
    self: ['Welcome, welcome!', 'Now, where did I put the map pins?', 'Ooh, that cloud looks like a Mochi.', 'Note to self: water the window boxes.', 'I should bake something. I won\'t. But I should.', 'Everyone\'s so busy today!', 'Did I say hello to everyone? I think I did.', 'If anyone gets lost, it\'s on my conscience.', 'One day I\'ll draw a proper map. With little trees.', 'The wind will come back. It has to.', 'Who left a sock on the kiosk? Again?', 'I love this village. I really do.', 'Hmm hm hmm, tidy tidy.', 'I wonder how the little Mochi are doing out there.', 'Smile, Mira. Smile.', 'Is it tea time? It feels like tea time.', 'Must tell Posy about the bunting.', 'Lovely day for a welcome!'],
    open: ['How are you keeping, {b}?', 'There you are, {b}! I was just thinking about you.', '{b}! Have you eaten today?', 'Oh, {b}, you\'ll never guess what happened.', 'Is everything alright, {b}? You look tired.'],
    reply: ['Oh, how lovely!', 'You poor thing.', 'Well, I never!', 'Isn\'t that wonderful?', 'You must tell me everything later.', 'I\'ll put the kettle on.', 'Goodness me.'],
  },
  lulu: {
    self: ['Fabulous. Simply fabulous.', 'That fringe needs a trim. Not mine. Theirs.', 'Lavender. Everything should be lavender.', 'Darling, darling, darling.', 'Who wears stripes with polka dots? Oh. Me. It works.', 'If I see one more flat fringe I will SCREAM.', 'Curl, twist, pin, perfect.', 'I could do wonders with Kestrel\'s hair. If she\'d sit still.', 'Glitter is a lifestyle.', 'Where is my good comb? WHERE.', 'This bow is the best bow I have ever tied.', 'Mirror, mirror... yes. Still gorgeous.', 'Hairspray is half my rent.', 'A girl can never have too many ribbons.', 'Beauty is pain. Mostly the customer\'s.', 'Nobody leaves my chair looking ordinary.'],
    open: ['{b}, darling!', 'Oh {b}, who did your hair? Never mind, I know.', '{b}! Come here, you have something... no, it\'s your style. It\'s fine.', 'Darling {b}, I have GOSSIP.', '{b}, be honest: is pink still in?'],
    reply: ['Oh, darling, no.', 'Scandalous!', 'I simply cannot.', 'Gorgeous. Truly.', 'Tell me EVERYTHING.', 'That\'s so last season.', 'Mm-hm. Mm-hm. Go on.'],
  },
  pip: {
    self: ['Restock the red ones. Restock the blue ones.', 'Eleven years. Not one day off. ...Is that bad?', 'Do NOT sell the compass.', 'Count the coins. Count them again.', 'Shiny bottles, happy customers.', 'I wonder what the gate looks like now.', 'Thank you, come again! ...Practising.', 'Someone ordered a potion that tastes of Tuesday.', 'If I dust this shelf once more it\'ll vanish.', 'Maybe I\'ll see the meadow one day. After inventory.', 'Prices are fair. Prices are always fair.', 'Hello, potions. Good morning.', 'The till drawer sticks. It always sticks.', 'That\'s not a bargain, that\'s a robbery. I\'ll allow it.', 'I love my shop. I love my shop. I love my shop.', 'I wonder if Poppy saved me a bun.'],
    open: ['{b}! Need anything? Potions? Anything?', 'Oh, {b}! Did you come for the special offer?', '{b}, tell me about outside. What\'s it like today?', 'Have you heard the news, {b}? I haven\'t. I never leave.'],
    reply: ['Ooh!', 'Really? REALLY?', 'Wow. Wow wow wow.', 'I\'ll write that down.', 'That sounds like an adventure.', 'Can I put that on a sign?', 'Huh! Who knew!'],
  },
  posy: {
    self: ['Party! Party party party!', 'Who wants to plan a picnic?!', 'Pin, pin, pin!', 'Confetti levels: dangerously low.', 'Everybody needs a party. Even Malvina.', 'Bunting fixes everything.', 'I wonder if the bun would like a party hat.', 'New notice! Super important! Probably!', 'Today is a good day. Tomorrow will be better!', 'I\'ve planned three birthdays this week. Mine isn\'t one.', 'Note: buy more balloons. Note: buy more notes.', 'Dance break? Dance break.', 'I should start a choir. A tiny one.', 'If you\'re reading this, you\'re invited!', 'Friendship is a party you never leave!', 'Wheee!'],
    open: ['{b}! You\'re invited!', 'Guess what, {b}? Party!', '{b}, quick, what\'s your favourite cake?', 'Oh, {b}! I was JUST about to come find you!', '{b}, have you seen my confetti?'],
    reply: ['YES!', 'That\'s the best thing I\'ve ever heard!', 'Let\'s celebrate!', 'Hee hee!', 'Ooh, that calls for streamers.', 'You\'re the best, {b}!', 'Aww!'],
  },
  clover: {
    self: ['Muffin, stop eating the clover. ...Fine, eat the clover.', 'Who\'s a good bun? You are!', 'I should write a song about carrots.', 'La la la, the hens are fed...', 'The sun feels lovely on my ears.', 'Fluffy, Muffin, Biscuit, Bean. All present.', 'I could nap right here. In the grass.', 'Bunnies don\'t need a reason to hop.', 'Tra la la, a song for a bun...', 'There\'s a rhyme for "golden" somewhere.', 'Pet the bun. Pet the bun again.', 'Somebody\'s been nibbling my hat.', 'The meadow smells like honey today.', 'One day I\'ll have a hundred buns. One day.', 'Gentle hands, happy buns.'],
    open: ['{b}! Muffin says hello!', 'Do you like buns, {b}? Everyone likes buns.', '{b}, help me think of a rhyme for "orange".', 'Oh, {b}! Lovely day for a sing-song.', '{b}, have you seen a small brown bun? Never mind, it\'s Muffin.'],
    reply: ['Oh, lovely!', 'Muffin agrees.', 'That\'s going in a song.', 'Hee hee, silly.', 'Oh no, poor thing!', 'How sweet!', 'Tra la la!'],
  },
  kestrel: {
    self: ['Breathe. Draw. Loose.', 'Wind\'s still. Good for aim. Bad for everything else.', 'Again.', 'Fletching\'s fraying. Again.', 'The kids are getting better. Don\'t tell them.', 'Clover wants to teach a bun archery. No.', 'Patience is a bowstring.', 'Focus.', 'Check the targets. Check them again.', 'A good bow is a quiet bow.', 'Hm.', 'I smiled on Tuesday. That\'s plenty.', 'Arrows don\'t care how you feel.', 'Keep the elbow up.', 'Someone left the range gate open.'],
    open: ['{b}.', 'You\'re up early, {b}.', 'Need something, {b}?', '{b}. Been practising?', 'Walk with purpose, {b}.'],
    reply: ['Hm.', 'Fair.', 'Noted.', 'Is that so.', 'Don\'t make a habit of it.', '...Fine.', 'Not bad.'],
  },
  malvina: {
    self: ['Ohohoho!', 'Soon, this village will kneel. Or at least say please.', 'My plans are perfect. Mostly.', 'Nobody look at my tower.', 'Evil never sleeps. Evil naps.', 'The KEEP OUT sign is working. Nobody has kept in.', 'I am a villain of TASTE.', 'One more cauldron and the plan is complete.', 'Mwahaha. Ha. Ha.', 'Lulu says purple is my colour. Lulu is right.', 'Someone left cookies at my door. ...Suspicious. Delicious.', 'Did that pigeon just judge me?', 'My minions are on lunch. All one of them.', 'Wicked. Wicked wicked wicked.', 'The village will remember my name! It\'s on the sign.'],
    open: ['You. {b}. Come here.', 'Ah, {b}. A pawn approaches.', '{b}! Have you seen my scheming notebook?', 'Fear me, {b}. ...Nice hat.', '{b}, what do you think of my new cape?'],
    reply: ['Ohohoho!', 'How DARE you. ...Fair.', 'Hmph.', 'Interesting. Most interesting.', 'Write that down, minion.', 'I knew that.', 'Curses!'],
  },
  wren: {
    self: ['Aim small, miss small.', 'Elbow up. Elbow UP.', 'Bullseye! ...Next to the bullseye.', 'One more quiver, then lunch.', 'Kestrel said "not bad". I think that\'s a compliment.', 'Steady... steady...', 'I\'m going to be the best archer on the island.', 'My fingers are sore. Worth it.', 'Did Alder just fall asleep standing up?', 'Thwip! Thunk! Yes!', 'Practice makes better.', 'Wind\'s calm. No excuses today.'],
    open: ['{b}! Did you see that shot?', 'Want to try archery, {b}?', '{b}, Kestrel almost smiled at me!', 'Morning, {b}!'],
    reply: ['Nice!', 'Ha! True.', 'Bullseye!', 'I\'ll try that.', 'No way!'],
  },
  alder: {
    self: ['My arm hurts.', 'Is it lunch yet?', 'I could nap. Right here. On the target.', 'Five more minutes...', 'Wren never gets tired. How?', 'I\'m saving my energy. For later. For lunch.', 'Arrows are heavy. Who knew?', 'Pie. I\'m thinking about pie.', 'Archery is mostly standing. I\'m great at standing.', 'Do bows come in lighter?'],
    open: ['{b}... got any snacks?', 'Hey, {b}. Is it lunch?', '{b}, wake me if Kestrel looks.', 'Morning, {b}. Or afternoon. Whatever.'],
    reply: ['Mm.', 'Sure.', 'Sounds tiring.', 'Ha. Yeah.', 'Is there food involved?'],
  },
  pippa: {
    self: ['One, two, three, HOP!', 'Can\'t catch me!', 'I\'m the fastest in the whole village!', 'I found a shiny stone! It\'s mine now.', 'When I grow up I\'m gonna be an adventurer!', 'Tobi is SO slow.', 'Hopscotch champion! Again!', 'Is that a ladybird?!', 'I want a Mochi. A pink one.', 'Race you! Race you! ...Nobody?', 'I drew a sun. It\'s the best sun.', 'Wheeee!'],
    open: ['{b}! Play with me!', 'Hey {b}, watch this!', '{b}, do you have any sweets?', 'Tag, {b}! You\'re it!'],
    reply: ['Whoa!', 'Cool!', 'No WAY!', 'Hee hee!', 'Again! Again!', 'That\'s silly!'],
  },
  tobi: {
    self: ['Wait for meee!', 'No fair!', 'I almost won that time.', 'Do worms have friends?', 'I\'m gonna be an archer like Kestrel.', 'My shoe came off. Again.', 'Pippa cheats. I think.', 'Can I have a capsule? Just one?', 'I saw a frog! A REAL one!', 'My tummy says lunch.', 'Look how high I can jump!'],
    open: ['{b}, did you see the frog?', '{b}! Pippa said I can\'t catch her!', 'Hi {b}! Do you like frogs?', '{b}, can you do a handstand?'],
    reply: ['Wow!', 'Really?', 'Cool...', 'I knew that!', 'Huh?', 'Again!'],
  },
  fennel: {
    self: ['In my day, the wind never left.', 'Mind the chickens, dear.', 'The well water is sweetest at dawn.', 'These old knees know the weather.', 'Back when I was a boy, we had TWO windmills.', 'Young people walk so fast.', 'Ah, a nice sit down.', 'I remember when Pip was knee high. Still is, nearly.', 'Hmph. Sticks. We shot with sticks.', 'A cup of tea would fix this.', 'Let me tell you about the winter of the great turnip.', 'Nap first, worry later.'],
    open: ['Ah, {b}! Sit with an old man a moment.', '{b}, did I ever tell you about the great turnip?', 'Young {b}! You\'ve grown.', '{b}, in my day...'],
    reply: ['Mm, in my day...', 'Ha! Good one.', 'Eh? Speak up!', 'You young folk.', 'Well, well.', 'That\'s the spirit.'],
  },
  bram: {
    self: ['HEAVE!', 'My arms are tree trunks now.', 'One more heave. Then lunch. Then more heave.', 'The sails moved! A bit! I saw it!', 'Who needs wind when you\'ve got Bram?', 'I dream about rope.', 'Pull together, team!', 'I can carry a whole cart. Probably.', 'Pie after this. Big pie.', 'Wind, if you\'re listening: come home.'],
    open: ['{b}! Want to join the team?', 'Look at these arms, {b}!', '{b}, did you see the sails go round?', 'Morning, {b}! Grab a rope!'],
    reply: ['HA!', 'That\'s the spirit!', 'Strong words!', 'Heave-ho to that!', 'Good, good.'],
  },
  dot: {
    self: ['Ho!', 'Is it turning? It\'s turning!', 'My hair is ruined. Totally worth it.', 'Who stopped the wind anyway?', 'I should get my nails done at Lulu\'s.', 'Team spirit! Woo!', 'Bram talks to the rope. I\'ve heard him.', 'My shoulders are on fire.', 'Tea break? Tea break.', 'Someday they\'ll write songs about us.'],
    open: ['{b}! Did you hear about Bram and the rope?', 'Ugh, {b}, my arms.', '{b}, have you been to Lulu\'s lately?', 'Hiya, {b}!'],
    reply: ['Ha! Classic.', 'Oh, stop.', 'No way!', 'Gossip! Yes!', 'Love that.'],
  },
  lump: {
    self: ['Heave... ho...', 'Same time tomorrow?', 'Mmph.', 'Nap.', 'Food.', 'Rope again.', 'Big stretch.', 'Pie would help.', 'Comfy grass.', 'Hm.'],
    open: ['{b}.', 'Hey, {b}.', 'Mm. {b}.', '{b}. Food?'],
    reply: ['Mm.', 'Yep.', 'Nope.', 'Huh.', 'Okay.'],
  },
  wick: {
    self: ['Light for the night.', 'Up we go, little flame.', 'Every lamp a little star.', 'The dark is just a lamp waiting.', 'Careful, careful...', 'Malvina\'s tower lamp is always the last. She likes it that way.', 'A good wick burns slow.', 'Evening already? Where does the day go?', 'One lamp, two lamps, three...', 'I like the quiet hour before dusk.', 'Oil, wick, flame. Simple.', 'The moon does my job in summer. Show-off.'],
    open: ['Evening, {b}.', '{b}, have you seen how pretty the lamps look tonight?', 'Ah, {b}. Lovely light today.', '{b}, do you think the stars mind the lamps?'],
    reply: ['Mm, lovely.', 'Quite so.', 'A bright thought.', 'Hm, true.', 'I\'ll think on that.'],
  },
  pell: {
    self: ['Post!', 'Letter for you! ...Wrong door.', 'Another one for Malvina. Eek.', 'Rain or shine, the post goes out!', 'This parcel is ticking. Probably a clock.', 'Pip gets so many catalogues.', 'I know everyone\'s secrets. Envelopes are thin.', 'Kestrel never writes back to anyone.', 'Who writes to a windmill?', 'Special delivery! Specially late!', 'Stamp, stamp, stamp.', 'My bag is lighter. Good sign.'],
    open: ['{b}! Got a letter for you! ...Oh, no I don\'t.', 'Morning, {b}! Lovely day for the post!', '{b}, you didn\'t hear this from me, but...', '{b}! Guess who got a love letter!'],
    reply: ['Ooh!', 'Don\'t tell a soul!', 'Ha! I knew it!', 'My lips are sealed. Mostly.', 'Well, well, well!'],
  },
  hob: {
    self: ['Here, chook chook chook!', 'Who\'s a good hen?', 'Blue eggs again. Strange.', 'Early to bed, early to rise.', 'Weeds, weeds, weeds.', 'Rain\'d be good for the turnips.', 'That rooster thinks he runs the place.', 'Honest work, honest dirt.', 'Mud on my boots, sun on my back.', 'Fennel says the soil remembers.', 'A farmer\'s day is never done. It just gets dark.'],
    open: ['{b}. Fine day for it.', 'Morning, {b}. Hens are laying.', '{b}, you want some eggs? Blue ones.', 'Hullo, {b}.'],
    reply: ['Aye.', 'Fair enough.', 'That\'s the way of it.', 'Hm. Good.', 'Can\'t argue with that.'],
  },
};

// Gossip made from parts, so it never comes out the same: someone, did something, somewhere (and how they took it).
export const GOSSIP = {
  starts: ['You\'ll never guess.', 'Between you and me...', 'Did you hear?', 'Funny thing today:', 'I shouldn\'t say, but', 'So apparently', 'Word is', 'I saw it myself:', 'Don\'t tell anyone, but'],
  did: ['was singing to the hens', 'bought six loaves at once', 'tripped over the hopscotch', 'fell asleep under the blossom tree', 'got their hair done at Lulu\'s', 'pulled three hats from the capsule machine', 'was talking to the windmill', 'caught a fish the size of a boot', 'was dancing on the square all alone', 'left a love letter on the party board', 'asked Kestrel for archery lessons', 'tried to sneak into Malvina\'s tower', 'was hiding behind the fountain', 'ate a whole pie in one go', 'lost a shoe in the river', 'painted their door pink', 'was crying at the sunset', 'said hello to every single lamp', 'bought a ribbon for a bun', 'challenged Bram to arm wrestling'],
  where: ['this morning', 'at midnight', 'by the bridge', 'in front of everyone', 'before breakfast', 'on the square', 'in the rain', 'twice', 'and didn\'t even notice', 'and then did it again'],
  replies: ['No!', 'They did NOT.', 'Of course they did.', 'That explains a lot.', 'I\'d have paid to see that.', 'Bless them.', 'Classic.', 'Oh, that\'s adorable.', 'Well, I never.', 'Why am I not surprised?', 'I need to sit down.', 'Good for them!'],
};

// Everyday topics, many more of them, each with openers and replies; `when` chooses when they come up.
export const MORE_TOPICS = {
  season: {
    open: ['These blossoms are early this year.', 'Feels like the seasons are turning.', 'I love this time of year.', 'Is it me or are the days getting longer?', 'The trees are showing off again.'],
    reply: ['Best time of year.', 'I never know what to wear.', 'My garden is very confused.', 'Every season\'s my favourite.', 'The bees think so too.'],
  },
  mochi: {
    open: ['I still miss the Mochi on my doorstep.', 'Do you think the Mochi will all come home?', 'I left a little cushion out, just in case.', 'Mira says one came back already!', 'I keep thinking I hear little Mochi feet.'],
    reply: ['They will. I know it.', 'Leave a sweet out. They like sweets.', 'The village feels so quiet without them.', 'Every cushion is waiting.', 'Fingers crossed.'],
  },
  river: {
    open: ['The river\'s lovely and clear today.', 'I saw a fish jump earlier!', 'The water wheel makes such a nice sound.', 'Someone dropped a hat in the river again.', 'Lily pads are blooming!'],
    reply: ['Best spot in the village.', 'I could listen to it all day.', 'Was it your hat?', 'Fish are cheeky.', 'Bring a rod next time.'],
  },
  night: {
    when: (ctx) => ctx.hour >= 19 || ctx.hour < 5,
    open: ['Look at all the stars.', 'Wick\'s done the lamps beautifully tonight.', 'Shouldn\'t you be in bed?', 'I love the village at night.', 'The moon looks like a Mochi tonight.'],
    reply: ['It\'s so peaceful.', 'Just one more minute.', 'I can\'t sleep anyway.', 'The lamps make everything golden.', 'Goodnight, moon.'],
  },
  morning: {
    when: (ctx) => ctx.hour >= 5 && ctx.hour < 10,
    open: ['Morning! Sleep well?', 'Have you had breakfast?', 'The bread smells amazing already.', 'Early start today!', 'I\'m not awake yet. Talk slowly.'],
    reply: ['Like a log!', 'Not yet. Soon.', 'Poppy\'s an angel.', 'Always.', '...Mmm.'],
  },
  dreams: {
    open: ['I had the strangest dream last night.', 'Do you ever dream about flying?', 'I dreamt the windmill was a giant Mochi.', 'One day I want to see the sea.', 'If you could be anything, what would you be?'],
    reply: ['Tell me!', 'All the time.', 'That sounds wonderful.', 'A cloud. Definitely a cloud.', 'Ha! Me too!'],
  },
  shopping: {
    open: ['Pip has new potions in.', 'Lulu\'s doing half price curls today.', 'Have you tried the capsule machine lately?', 'Coinbridge prices are wild.', 'I need new boots.'],
    reply: ['Ooh, I\'ll go look.', 'My purse says no.', 'I got a hat. Again.', 'Everything\'s expensive these days.', 'Try Pip\'s.'],
  },
  meadow: {
    open: ['The meadow\'s full of bees today.', 'I heard the Queen Bee is grumpy again.', 'Don\'t go to the meadow without a snack.', 'The snails are out by the big flower.', 'Petal Meadow is so pretty this time of year.'],
    reply: ['Bees are just busy, not grumpy.', 'Snails are so slow. I love them.', 'I\'ll take some bread.', 'Adventurers love it there.', 'Pick me a flower!'],
  },
};
