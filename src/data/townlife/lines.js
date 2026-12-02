// What the townspeople say (world/townlife/brain.js picks from these, in each one's own voice where they have one).
// {you} your name, {a} the speaker, {b} who they talk to, {c} someone else in town, {food} a food they like,
// {place} a place, {time} 'morning' / 'afternoon' / 'evening' / 'night'.

// Two people talking: a topic is an opener and replies (each reply may lead on to one more line from the opener).
export const TOPICS = {
  weather: {
    when: (ctx) => ctx.weather || true,
    open: ['Lovely {time}, isn\'t it?', 'Smell that? Rain\'s coming.', 'Not a breath of wind. Again.', 'Warm one today.', 'I hung my washing out and the sky looked at me.'],
    rain: ['Drenched! Absolutely drenched.', 'My hair is going to be SO big after this.', 'The ducks are loving it, at least.', 'Is it ever going to stop?'],
    reply: ['Mm, perfect for a nap.', 'Don\'t jinx it!', 'My knees said so this morning.', 'The windmill team won\'t like that.', 'Could be worse. Could be no bread.'],
  },
  wind: {
    when: (ctx) => !ctx.wind,
    open: ['Still no wind. Do you think it\'s coming back?', 'Bram says his arms are twice the size now.', 'I miss the sound of the sails.', 'Someone said the wind just... got lost.'],
    reply: ['It\'ll come home. Things do.', 'I\'ve started blowing on my tea extra hard. Just in case.', 'If it doesn\'t, we\'ll pull the whole sky round by hand.', 'Mira says someone new will sort it out.'],
  },
  windBack: {
    when: (ctx) => ctx.wind,
    open: ['Listen to those sails!', 'Bram\'s been crying happy tears all week.', 'The wind\'s back and my hat isn\'t. Coincidence?', 'I keep looking up at the windmill and smiling.'],
    reply: ['Best sound in the world.', 'All thanks to {you}, you know.', 'My washing dries in an hour now!', 'I almost miss the heaving. Almost.'],
  },
  food: {
    open: ['I could eat a whole {food} right now.', 'Poppy\'s doing a new loaf today, did you hear?', 'What are you having for lunch?', 'I burnt my porridge again.'],
    reply: ['Save me a bite!', 'Bread. It\'s always bread.', 'Don\'t tell Poppy I bought a pie in Coinbridge.', 'Burnt porridge is a flavour.', 'You\'re making me hungry.'],
  },
  work: {
    open: ['Busy {time}?', 'I swear the day goes faster when it\'s quiet.', 'Had the oddest customer today.', 'My feet are killing me.'],
    reply: ['Run off my feet!', 'Slow. Lovely and slow.', 'Odder than Malvina?', 'Sit down for a minute, you.', 'Same as ever, same as ever.'],
  },
  gossip: {
    needsThird: true,
    open: ['Have you seen {c} today?', 'Did you hear what {c} did?', '{c} has been acting strange, don\'t you think?', 'I think {c} has a secret.'],
    reply: ['No! Tell me everything.', 'I heard it was something to do with a goose.', 'Oh, {c} is always up to something.', 'Leave {c} be, they\'re lovely.', 'I\'m not one to gossip, but... yes, go on.'],
  },
  you: {
    needsYou: true,
    open: ['Have you met {you} yet?', '{you} helped me out the other day.', 'That {you}, always rushing about!', 'I saw {you} at the fountain earlier.'],
    reply: ['Lovely, isn\'t she? Always in a hurry though.', 'They\'re the talk of the village.', 'Mira says {you} is going to fix the wind.', 'I wonder if {you} likes bread.'],
  },
  hobby: {
    open: ['Been fishing lately?', 'I\'m thinking of taking up archery.', 'Tried the capsule machine again. Got a hat. Again.', 'Do you ever just sit by the river?'],
    reply: ['Every chance I get.', 'Kestrel will make you do a hundred pulls first.', 'Another hat! You collect them now.', 'Best place in the village.'],
  },
  // (adventurers about town: world/adventurers/, their names in {d})
  adventurers: {
    needsAdv: true,
    open: ['Did you see {d} come through? Back from the fields again.', '{d} bought every potion Pip had yesterday.', 'They say {d} beat a queen all by themselves.', 'Those adventurers never sleep, do they?'],
    reply: ['Brave lot. Mad, but brave.', '{d} always says hello to me.', 'I heard {d} fell in the river. Twice.', 'One day I\'ll go adventuring. After lunch.'],
  },
  small: {
    open: ['Morning!', 'Hello, you!', 'There you are!', 'Fancy seeing you here.', 'Oh, hello!'],
    reply: ['Hello hello!', 'Morning! Lovely day.', 'Just the person!', 'Here I am!', 'Hi! Can\'t stop, but hi!'],
  },
};

// Pairs with their own running jokes (either way round).
export const PAIRS = {
  'lulu|pip': [
    ['Pip, darling. Do the potions come in lavender yet?', 'They come in RED. And BLUE.'],
    ['Your awning clashes with mine.', 'My awning was here first!'],
    ['I\'m giving you a makeover. Sit.', 'I am NOT leaving the counter!'],
  ],
  'mira|posy': [
    ['Party tonight?', 'Party EVERY night!'],
    ['Posy, you\'ve pinned the notice upside down.', 'It\'s a vibe, Mira.'],
  ],
  'clover|kestrel': [
    ['Kestrel! Muffin wants to learn archery.', 'Muffin is a bun.'],
    ['You should smile more.', 'I smiled on Tuesday.'],
  ],
  'bram|dot': [
    ['One more heave?', 'One more heave.'],
    ['I can\'t feel my arms.', 'Good. Then they can\'t hurt.'],
  ],
  'pippa|tobi': [
    ['Tag! You\'re it!', 'No fair, I wasn\'t ready!'],
    ['Race you to the fountain!', 'GO!'],
  ],
  'fennel|mira': [
    ['In my day the wind never left.', 'In your day you walked uphill both ways, Fennel.'],
  ],
  'lulu|malvina': [
    ['Darling, that hat is EVIL.', 'Thank you. I made it myself.'],
  ],
  'kestrel|wren': [
    ['Elbow up.', 'It IS up!', 'Higher.'],
  ],
  'clover|hob': [
    ['The hens are laying blue eggs again.', 'Oh no. Not the blue ones.'],
  ],
};

// Muttered while doing something (by activity), now and then.
export const MUTTER = {
  work: ['Hmm hm hm...', 'Next!', 'Where did I put that...', 'Lovely day for it.'],
  shop: ['Come in, come in!', 'Fresh stock today!', 'Everything must go! Well. Most things.'],
  guide: ['Welcome to Sprout Village!', 'Lost? Ask me anything!', 'The fountain\'s that way, dear.'],
  board: ['Who wants a party?!', 'New notice! Read it! READ IT!', 'Pin, pin, pin...'],
  teach: ['Again.', 'Breathe out as you loose.', 'Not bad. Not good either.'],
  villain: ['Ohohoho...', 'Soon. Very soon.', 'Nobody look at my tower.'],
  eat: ['Mmm!', 'So good...', 'Crumbs everywhere. Worth it.'],
  cook: ['Pinch of salt...', 'Smells right!', 'Ow, hot hot hot!'],
  sit: ['Ahh, that\'s better.', 'Just resting my eyes.', 'What a view.'],
  nap: ['Zzz...', 'Five more minutes...'],
  fish: ['Come on, little one...', 'Nothing. Again.', 'Ooh, a nibble!'],
  heave: ['HEAVE!', 'Ho!', 'Is it moving?', 'My arms!'],
  archery: ['Steady...', 'Bullseye! ...almost.', 'One more quiver.'],
  play: ['One, two, three, HOP!', 'Can\'t catch me!', 'My turn! My turn!'],
  read: ['Hmm, a party on Saturday?', 'Lost: one goose. Again.', 'Ooh, a new notice.'],
  watch: ['Look at them go.', 'Huh.', 'Fascinating.'],
  lamps: ['There we are.', 'Light for the night...', 'Up we go.'],
  mail: ['Post!', 'Letter for you!', 'Another one for Malvina. Eek.'],
  feed: ['Here, chook chook chook!', 'Don\'t fight, there\'s plenty.', 'Who\'s a good hen?'],
  shelter: ['Brr!', 'Wait it out...', 'Should\'ve brought a hat.'],
  dance: ['La la la!', 'Spin!', 'Everybody dance!'],
  shopping: ['Ooh, pretty.', 'How much is this one?', 'I\'ll take two!'],
  gacha: ['Come on, come on...', 'A hat. Another hat.', 'YES! ...no.'],
  stroll: ['Hm hm hmm...', 'What a lovely day.', 'Now where was I going?'],
  trip: ['Off for a wander!', 'Back soon!'],
  home: ['Home time.', 'What a day.', 'Bed, bed, bed.'],
  wake: ['*yawn*', 'Morning, world.', 'Up and at it!'],
  help: ['Need a hand?', 'Heave!'],
};

// To you.
export const TO_YOU = {
  hello: { morning: ['Morning, {you}!', 'Up early, {you}?', 'Good morning!'], afternoon: ['Afternoon, {you}!', 'Hello again!', 'Oh, hi {you}!'], evening: ['Evening, {you}.', 'Lovely evening, isn\'t it?'], night: ['Out late, {you}?', 'Goodnight, {you}!', 'Shh, people are sleeping!'] },
  stranger: ['Oh! A new face!', 'Welcome to Sprout!', 'Hello there! Are you new?', 'Haven\'t seen you round here before.', 'You must be the one Mira was talking about!', 'New in town? You\'ll love it here.', 'Ooh, a visitor!', 'Hello! First time in Sprout?', 'Welcome! Mind the chickens.', 'A new friend! How exciting!', 'Hi! Have you tried Poppy\'s bread yet?', 'Oh, hello! Lovely to meet you.', 'Well, hello stranger!', 'Welcome, welcome! The fountain\'s that way.', 'Hello! Don\'t mind me, just passing.'],
  near: ['Can I help you with something?', 'Lovely day to stand about, isn\'t it?', 'You alright there?', 'Are you following me? Ha!', 'Looking for something?', 'Oh! You startled me.', 'Do I have something on my face?', 'Nice weather for it.', 'Waiting for someone?', 'Hm? Oh, hello again.', 'Lost? Mira\'s at the kiosk.', 'If you\'re looking for Pip, she\'s by the bridge.', 'Taking in the view?', 'You can stand there. I don\'t mind.', 'Fancy a chat? No? Fair.'],
  friend: ['{you}! My favourite!', 'There you are, {you}!', 'Hello, hello, {you}!'],
  levelUp: ['Ooh, you look stronger!', 'Well done, {you}!', 'Look at you go!'],
  outfit: ['Ooh, new outfit?', 'That looks lovely on you!', 'Is that from Lulu\'s?'],
  mochi: ['Oh! Is that your Mochi? Hello, little one!', 'What a sweet little Mochi!'],
  swing: ['Careful with that!', 'Eek! Mind the swinging!', 'Not in the village, please!'],
  bell: ['Coming, coming!', 'Sorry! Here I am!', 'Just a moment!'],
  bellNight: ['*yawn* We\'re open, we\'re open...', 'In my nightcap, but open!'],
  // to an adventurer walking by
  adventurer: ['Morning, {d}!', 'Off hunting, {d}?', 'Mind how you go, {d}!', 'Bring us back a story, {d}!'],
};

// Who is who to whom, written for a pair either way round.
export const pairKey = (a, b) => [a, b].sort().join('|');
