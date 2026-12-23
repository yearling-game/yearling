/* Diseases, crimes, part-time jobs, gigs, things to buy, pets, social platforms. */
Y.def('diseases', {
  cold: { name: 'A cold', chance: .08, hurt: [1, 3], passes: .8, curable: true, verb: 'caught' },
  flu: { name: 'The flu', chance: .05, hurt: [2, 6], passes: .7, curable: true, verb: 'caught' },
  food_poisoning: { name: 'Food poisoning', chance: .02, hurt: [3, 8], passes: .9, curable: true, verb: 'got' },
  pneumonia: { name: 'Pneumonia', chance: .006, hurt: [4, 10], curable: true, old: true, deadly: .06, passes: .4, verb: 'came down with' },
  asthma: { name: 'Asthma', chance: .004, age: [2, 30], hurt: [0, 2], passes: .1, curable: false, verb: 'developed' },
  migraines: { name: 'Migraines', chance: .006, age: [12, 70], hurt: [0, 2], passes: .3, curable: true, verb: 'started getting' },
  high_bp: { name: 'High blood pressure', chance: .012, age: [35, 120], hurt: [1, 3], curable: true, old: true, deadly: .004, verb: 'developed' },
  diabetes: { name: 'Diabetes', chance: .006, age: [30, 120], hurt: [2, 5], curable: false, old: true, deadly: .006, verb: 'developed' },
  heart_disease: { name: 'Heart disease', chance: .005, age: [45, 120], hurt: [2, 6], curable: false, treat: .2, old: true, deadly: .03, verb: 'was diagnosed with' },
  cancer: { name: 'Cancer', chance: .003, age: [30, 120], hurt: [3, 8], passes: .06, curable: false, treat: .3, old: true, deadly: .06, verb: 'was diagnosed with' },
  dementia: { name: 'Dementia', chance: .006, age: [70, 120], hurt: [1, 4], curable: false, old: true, deadly: .03, verb: 'was diagnosed with' },
  arthritis: { name: 'Arthritis', chance: .01, age: [50, 120], hurt: [0, 2], curable: false, old: true, verb: 'developed' },
  kidney_stones: { name: 'Kidney stones', chance: .004, age: [25, 90], hurt: [2, 6], passes: .5, curable: true, verb: 'developed' },
  appendicitis: { name: 'Appendicitis', chance: .002, age: [5, 50], hurt: [6, 12], curable: true, deadly: .08, passes: .2, verb: 'came down with' },
  lyme: { name: 'Lyme disease', chance: .002, hurt: [1, 4], passes: .25, curable: true, verb: 'caught' },
  depression: { name: 'Depression', chance: .012, age: [13, 120], hurt: [0, 1], passes: .2, curable: true, mind: true, verb: 'was diagnosed with', if: 'happy<35' },
  anxiety: { name: 'Anxiety', chance: .012, age: [10, 120], hurt: [0, 1], passes: .2, curable: true, mind: true, verb: 'started having', if: 'stress>50' },
  insomnia: { name: 'Insomnia', chance: .008, age: [14, 120], hurt: [0, 2], passes: .3, curable: true, mind: true, verb: 'developed' },
  chickenpox: { name: 'Chickenpox', chance: .04, age: [1, 12], hurt: [1, 4], passes: .95, curable: true, verb: 'caught' },
  lice: { name: 'Head lice', chance: .04, age: [4, 12], hurt: [0, 1], passes: .5, curable: true, verb: 'got' },
  measles: { name: 'Measles', chance: .002, age: [1, 15], hurt: [3, 7], curable: true, deadly: .01, passes: .8, verb: 'caught' },
  tuberculosis: { name: 'Tuberculosis', chance: .0008, hurt: [4, 8], passes: .1, curable: true, deadly: .03, verb: 'caught' },
  stds: { name: 'An infection I would rather not discuss', chance: 0, hurt: [1, 4], curable: true, verb: 'picked up' }
});
Y.def('crimes', {
  shoplift: { name: 'Shoplifting', minAge: 8, odds: .7, caught: .35, loot: [5, 300], years: [0, 1], karma: 3, win: 'I slipped something into my pocket and strolled out.', lose: 'A store guard watched me do it.' },
  pickpocket: { name: 'Pickpocketing', minAge: 12, odds: .6, caught: .5, loot: [10, 600], years: [0, 1], karma: 4, win: 'I lifted a wallet from a man on the bus.', lose: 'My mark felt my hand in their pocket.' },
  porch: { name: 'Package theft', minAge: 10, odds: .75, caught: .3, loot: [10, 900], years: [0, 1], karma: 3, win: 'I took a package off a porch. It was mostly bubble wrap and a little loot.', lose: 'A doorbell camera recorded my whole face.' },
  vandalism: { name: 'Vandalism', minAge: 10, odds: .7, caught: .3, years: [0, 1], karma: 3, win: 'I spray painted a rude word on the overpass. Spelled it right too.', lose: 'A cop caught me mid-letter.' },
  burglary: { name: 'Burglary', minAge: 14, odds: .5, caught: .6, loot: [200, 15000], years: [1, 5], karma: 8, juvie: .7, stat: 'smarts', win: 'I broke into a house and left with a bag of valuables.', lose: 'The alarm went off as I climbed through the window.' },
  car_theft: { name: 'Car theft', minAge: 14, odds: .45, caught: .6, loot: [800, 25000], years: [1, 6], karma: 8, juvie: .7, win: 'I hot-wired a car and sold it to a guy who asked no questions.', lose: 'The owner came back with his keys and a baseball bat.' },
  bank_robbery: { name: 'Bank robbery', minAge: 18, odds: .2, caught: .8, loot: [20000, 400000], years: [6, 20], karma: 15, trace: .25, win: 'I robbed a bank and drove off with the cash bags.', lose: 'The getaway car would not start.' },
  extortion: { name: 'Extortion', minAge: 16, odds: .45, caught: .5, loot: [500, 20000], years: [1, 8], karma: 10, win: 'I convinced a shop owner that paying me was safer.', lose: 'The shop owner just laughed and called the police.' },
  fraud: { name: 'Fraud', minAge: 18, odds: .5, caught: .5, loot: [2000, 80000], years: [1, 10], karma: 10, stat: 'smarts', win: 'I ran a scam on retirees and felt bad for about a minute.', lose: 'One of my marks was a retired detective.' },
  assault: { name: 'Assault', minAge: 10, odds: .6, caught: .5, years: [0, 4], karma: 10, violent: true, hurts: true, juvie: .4, win: 'I attacked {w} and left {him} bruised.', lose: 'I swung at {w} and missed completely.' },
  murder: { name: 'Murder', minAge: 12, odds: .45, caught: .65, years: [20, 60], karma: 40, violent: true, kills: true, capital: true, juvie: 1, cause: 'murder', trace: .35, win: 'I murdered {w}. It was over fast.', lose: 'I tried to murder {w}, but {he} got away.' },
  arson: { name: 'Arson', minAge: 12, odds: .55, caught: .5, years: [2, 12], karma: 15, win: 'I set fire to an empty warehouse and watched it burn.', lose: 'The sprinklers came on and I slipped on the wet floor.' },
  train_heist: { name: 'Train robbery', minAge: 18, odds: .08, caught: .8, loot: [100000, 2000000], years: [10, 30], karma: 15, win: 'I robbed the night freight like it was the wild west.', lose: 'I misjudged the jump and ate gravel.' },
  jaywalking: { name: 'Jaywalking', minAge: 8, odds: .95, caught: .05, years: [0, 0], karma: 0, win: 'I crossed against the light. Living dangerously.', lose: 'A traffic cop blew a whistle at me.' }
});
Y.def('parttime', {
  grocery: { name: 'Grocery Bagger', pay: 11, minAge: 14 }, lifeguard: { name: 'Lifeguard', pay: 13, minAge: 15 }, usher: { name: 'Movie Theater Usher', pay: 11, minAge: 14 },
  tutor_pt: { name: 'Tutor', pay: 18, minAge: 16, smarts: 60 }, dog_daycare: { name: 'Dog Daycare Helper', pay: 12, minAge: 14 }, pizza: { name: 'Pizza Delivery', pay: 13, minAge: 16 },
  mall_kiosk: { name: 'Mall Kiosk Seller', pay: 12, minAge: 16 }, valet: { name: 'Valet', pay: 14, minAge: 18 }, fitness_pt: { name: 'Fitness Instructor', pay: 20, minAge: 18 },
  library_pt: { name: 'Library Page', pay: 11, minAge: 14 }, mover: { name: 'Mover', pay: 17, minAge: 18 }, mystery: { name: 'Mystery Shopper', pay: 15, minAge: 18 }
});
Y.def('gigs', {
  babysit: { name: 'Babysitting', verb: 'babysat the neighbors’ kids', pay: [30, 120], minAge: 13 }, dogwalk: { name: 'Dog walking', verb: 'walked dogs around the block', pay: [20, 80], minAge: 12 },
  lawn: { name: 'Mowing lawns', verb: 'mowed some lawns', pay: [25, 100], minAge: 13 }, lemonade: { name: 'Lemonade stand', verb: 'ran a lemonade stand', pay: [2, 40], minAge: 6 },
  tutor: { name: 'Tutoring', verb: 'tutored a kid in math', pay: [40, 150], minAge: 15 }, handyman: { name: 'Odd jobs', verb: 'fixed fences and leaky taps for neighbors', pay: [80, 400], minAge: 18 },
  rideshare: { name: 'Rideshare driving', verb: 'drove strangers around for a weekend', pay: [100, 500], minAge: 21 }, caretaker: { name: 'Elder care', verb: 'helped an elderly neighbor for a month', pay: [200, 800], minAge: 18 }
});
(function () {
  const A = (kind, list) => { const o = {}; for (const [id, name, lo, hi, x] of list) o[id] = Object.assign({ kind, name, price: [lo, hi] }, x || {}); return o; };
  Y.def('assets', Object.assign(
    A('car', [['beater', 'Used hatchback', 1500, 5000, { used: true, names: ['Rusty used hatchback', 'Dented used sedan', 'Used minivan'] }], ['compact', 'Compact car', 15000, 24000, { names: ['Compact sedan', 'Little hatchback', 'Economy car'] }], ['suv', 'SUV', 30000, 55000, { names: ['Family SUV', 'Midsize SUV', 'Crossover'] }], ['pickup', 'Pickup truck', 28000, 60000], ['ev', 'Electric car', 35000, 90000], ['sports', 'Sports car', 70000, 180000, { names: ['Red sports car', 'Two-door roadster', 'Track coupe'] }], ['supercar', 'Supercar', 250000, 1200000, { names: ['Italian supercar', 'Hypercar', 'Carbon fiber supercar'] }], ['classic', 'Classic car', 20000, 300000, { used: true, names: ['1960s convertible', 'Vintage muscle car', 'Classic roadster'] }], ['motorbike', 'Motorbike', 4000, 30000]]),
    A('house', [['trailer', 'Trailer', 15000, 45000, { used: true, upkeep: .01 }], ['condo', 'Condo', 90000, 300000, { upkeep: .01 }], ['townhouse', 'Townhouse', 160000, 420000, { upkeep: .01 }], ['bungalow', 'Bungalow', 150000, 380000, { upkeep: .012 }], ['family_home', 'Family home', 220000, 650000, { upkeep: .012 }], ['farmhouse', 'Farmhouse', 180000, 900000, { upkeep: .015 }], ['cabin', 'Log cabin', 120000, 400000, { upkeep: .012 }], ['mansion', 'Mansion', 2000000, 12000000, { upkeep: .02 }], ['castle', 'Castle', 8000000, 40000000, { upkeep: .03 }], ['penthouse', 'Penthouse', 1500000, 9000000, { upkeep: .015 }]]),
    A('boat', [['kayak', 'Kayak', 400, 2000], ['speedboat', 'Speedboat', 20000, 120000, { lic: 'boat' }], ['sailboat', 'Sailboat', 30000, 300000, { lic: 'boat' }], ['yacht', 'Yacht', 2000000, 60000000, { lic: 'boat', upkeep: .05 }]]),
    A('luxury', [['helicopter', 'Helicopter', 800000, 4000000, { lic: 'pilot', upkeep: .05 }], ['jet', 'Private jet', 3000000, 70000000, { lic: 'pilot', upkeep: .06 }], ['submarine', 'Personal submarine', 1500000, 9000000, { upkeep: .04 }], ['island', 'Private island', 5000000, 80000000, { upkeep: .01 }]]),
    A('jewelry', [['watch', 'Gold watch', 2000, 60000], ['ring', 'Diamond ring', 1500, 100000], ['necklace', 'Pearl necklace', 800, 40000], ['tiara', 'Tiara', 20000, 900000]]),
    A('instrument', [['guitar', 'Guitar', 150, 4000], ['piano', 'Piano', 2000, 60000], ['violin', 'Violin', 300, 20000], ['drums', 'Drum kit', 400, 6000], ['saxophone', 'Saxophone', 500, 9000], ['ukulele', 'Ukulele', 40, 600]]),
    A('heirloom', [['old_clock', 'Grandfather clock', 300, 9000, { hidden: true }], ['painting', 'Old painting', 100, 500000, { hidden: true }], ['coin_set', 'Rare coin set', 200, 30000, { hidden: true }], ['tea_set', 'Antique tea set', 80, 6000, { hidden: true }], ['war_medal', 'War medal', 100, 12000, { hidden: true }], ['lucky_die', 'Lucky die', 1, 50, { hidden: true }]])
  ));
})();
Y.def('pets', {
  dog: { name: 'Dog', price: 900, life: 13 }, cat: { name: 'Cat', price: 600, life: 15 }, hamster: { name: 'Hamster', price: 30, life: 3 }, rabbit: { name: 'Rabbit', price: 80, life: 9 },
  parrot: { name: 'Parrot', price: 1500, life: 40 }, goldfish: { name: 'Goldfish', price: 5, life: 6 }, turtle: { name: 'Turtle', price: 60, life: 50 }, horse: { name: 'Horse', price: 8000, life: 28 },
  snake: { name: 'Snake', price: 300, life: 20, exotic: true }, tiger: { name: 'Tiger', price: 30000, life: 18, exotic: true, wild: true }, alligator: { name: 'Alligator', price: 9000, life: 50, exotic: true, wild: true },
  monkey: { name: 'Monkey', price: 7000, life: 25, exotic: true, wild: true }, llama: { name: 'Llama', price: 3000, life: 20, exotic: true }, owl: { name: 'Owl', price: 2500, life: 20, exotic: true }, pig: { name: 'Pig', price: 400, life: 15 }
});
Y.def('platforms', {
  snapgram: { name: 'Glimmer', text: 'Photos and selfies', boost: 1.2 }, chirp: { name: 'Squawk', text: 'Short hot takes', boost: .9 },
  tikclip: { name: 'Flicker', text: 'Short videos', boost: 1.5 }, viewtube: { name: 'Longcast', text: 'Long videos', boost: 1 }, facepage: { name: 'Kinfolk', text: 'For your aunt', boost: .6 }
});
