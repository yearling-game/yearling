/* Ribbons (one per life, picked at death, highest rank wins), achievements
   (unlocked once, kept forever) and challenges (goals for one life). */
Y.def('ribbons', {
  plain: { name: 'Plain Jane', icon: '🎗️', text: 'Lived a life. That counts.', rank: 0 },
  centurion: { name: 'Centurion', icon: '🎂', text: 'Lived to 100 or older.', if: 'age>=100', rank: 90 },
  ironside: { name: 'Ironside', icon: '🗿', text: 'Lived past 110.', if: 'age>=110', rank: 95 },
  shortfuse: { name: 'Short Fuse', icon: '🧨', text: 'Died before 30 by bad luck or bad choices.', if: 'age<30', rank: 40 },
  tycoon: { name: 'Tycoon', icon: '💎', text: 'Died worth $20 million or more.', if: 'networth>=20000000', rank: 85 },
  comfy: { name: 'Comfortable', icon: '💰', text: 'Died worth between $2.5 and $20 million.', if: 'networth>=2500000', rank: 60 },
  scholar: { name: 'Scholar', icon: '🎓', text: 'Finished graduate school.', if: 'edu:grad', rank: 45 },
  celebrity: { name: 'Celebrity', icon: '🌟', text: 'Became truly famous.', if: 'count:fame_peak>0 | famous', rank: 70 },
  crowned: { name: 'Crowned', icon: '👑', text: 'Ruled a country.', if: 'count:crowned>0', rank: 88 },
  jailbird: { name: 'Jailbird', icon: '🐦', text: 'Served two or more sentences.', if: 'count:sentences>=2', rank: 55 },
  escapist: { name: 'Escapist', icon: '🗝️', text: 'Escaped prison three or more times.', if: 'count:escapes>=3', rank: 75 },
  reaper: { name: 'Reaper', icon: '💀', text: 'Killed five or more people.', if: 'count:kills>=5', rank: 92 },
  sticky_fingers: { name: 'Sticky Fingers', icon: '🧤', text: 'Got away with ten or more thefts.', if: 'count:crimes_ok>=10 & count:kills=0', rank: 58 },
  lover: { name: 'Heartbreaker', icon: '💘', text: 'Dated fifteen or more people.', if: 'count:partners>=15', rank: 50 },
  dynasty: { name: 'Dynasty', icon: '🌳', text: 'Children times two plus grandchildren adds up to 15 or more.', if: 'count:kids>=6 & grandkids>=3', rank: 65 },
  family_first: { name: 'Family First', icon: '🏡', text: 'Married once, raised kids, stayed out of trouble.', if: 'count:marriages=1 & count:divorces=0 & kids>=2 & !criminal', rank: 48 },
  serial_spouse: { name: 'Serial Spouse', icon: '💍', text: 'Married four or more times.', if: 'count:marriages>=4', rank: 62 },
  climber: { name: 'Climber', icon: '📈', text: 'Promoted five or more times.', if: 'count:promotions>=5', rank: 52 },
  idle: { name: 'Couch Legend', icon: '🛋️', text: 'Reached 50 without ever holding a job.', if: 'age>=50 & count:jobs=0 & count:special_careers=0', rank: 46 },
  freeloader: { name: 'Freeloader', icon: '🫴', text: 'Asked for money ten or more times.', if: 'count:begged>=10', rank: 44 },
  generous: { name: 'Big Heart', icon: '🎁', text: 'Gave thirty or more gifts.', if: 'count:gifts>=30', rank: 47 },
  wanderer: { name: 'Wanderer', icon: '🧭', text: 'Visited fifteen or more places.', if: 'count:trips>=15', rank: 49 },
  zookeeper: { name: 'Menagerie', icon: '🦜', text: 'Owned ten or more exotic pets.', if: 'count:exotic_pets>=10', rank: 56 },
  catperson: { name: 'Cat Person', icon: '🐈', text: 'Owned twenty or more cats.', if: 'count:pet_cat>=20', rank: 57 },
  flipper: { name: 'House Flipper', icon: '🔨', text: 'Made $1 million flipping houses.', if: 'count:flip_profit>=1000000', rank: 63 },
  gambler: { name: 'High Roller', icon: '🎲', text: 'Won $1 million or more gambling.', if: 'count:gamble_won>=1000000', rank: 64 },
  surgeryaddict: { name: 'Plastic Fantastic', icon: '💉', text: 'Had eight or more cosmetic surgeries.', if: 'count:surgeries>=8', rank: 54 },
  partyanimal: { name: 'Party Animal', icon: '🪩', text: 'Went out partying twenty or more times.', if: 'count:nights_out>=20', rank: 45 },
  addict: { name: 'Burnout', icon: '🕳️', text: 'Died with two or more addictions.', if: 'count:addictions>=2 & addict', rank: 50 },
  saint: { name: 'Saint', icon: '😇', text: 'Died with very high karma.', if: 'karma>=90 & !criminal', rank: 53 },
  villain: { name: 'Villain', icon: '😈', text: 'Died with rock-bottom karma.', if: 'karma<=5', rank: 59 },
  quitter: { name: 'Gave Up', icon: '🏳️', text: 'Ended the life early.', if: 'flag:surrendered', rank: 99 },
  hero: { name: 'Hero', icon: '🦸', text: 'Died trying to save someone.', if: 'flag:died_hero', rank: 98 },
  veteran: { name: 'Veteran', icon: '🎖️', text: 'Served ten or more years in the military.', if: 'count:military_years>=10', rank: 61 },
  influencer: { name: 'Influencer', icon: '📱', text: 'Reached a million followers.', if: 'followers>=1000000', rank: 66 },
  boss: { name: 'Big Boss', icon: '🏢', text: 'Built a business worth $5 million.', if: 'count:biz_peak>=5000000', rank: 67 },
  time_tourist: { name: 'Time Tourist', icon: '⏳', text: 'Used the time machine five or more times.', if: 'count:time_travel>=5', rank: 42 }
});
(function () {
  const A = {}; const a = (id, name, text, cond, icon, group) => { A[id] = { name, text, if: cond, icon: icon || '🏆', group: group || 'General' }; };
  a('first_steps', 'First Steps', 'Turn 1.', 'age>=1', '👣'); a('teen', 'Teenager', 'Turn 13.', 'age>=13', '🧃'); a('adult', 'Legal', 'Turn 18.', 'age>=18', '🪪'); a('fifty', 'Half a Century', 'Turn 50.', 'age>=50', '5️⃣'); a('eighty', 'Fourscore', 'Turn 80.', 'age>=80', '🎂'); a('hundred', 'Triple Digits', 'Turn 100.', 'age>=100', '💯');
  a('grad_high', 'Diploma', 'Finish high school.', 'edu:high', '📜', 'School'); a('grad_uni', 'Bachelor', 'Finish university.', 'edu:uni', '🎓', 'School'); a('grad_grad', 'Doctorate Energy', 'Finish graduate school.', 'edu:grad', '🧑‍🎓', 'School'); a('dropout', 'Dropout', 'Drop out of school.', 'dropout', '🚪', 'School'); a('honors', 'Honor Roll', 'Graduate with top grades.', 'count:honors>0', '🥇', 'School');
  a('first_job', 'Employed', 'Get a full-time job.', 'count:jobs>=1', '💼', 'Career'); a('promoted', 'Moving Up', 'Get promoted.', 'count:promotions>=1', '📈', 'Career'); a('ten_jobs', 'Job Hopper', 'Hold ten jobs in one life.', 'count:jobs>=10', '🐇', 'Career'); a('fired', 'You’re Fired', 'Get fired.', 'count:fired>=1', '🔥', 'Career'); a('doctor', 'Doctor in the House', 'Become a doctor.', 'job:doctor | job:surgeon', '🩺', 'Career'); a('lawyer', 'Objection', 'Become a lawyer.', 'job:lawyer', '⚖️', 'Career'); a('ceo', 'Corner Office', 'Become a chief executive.', 'job:executive & perf>0 & salary>400000', '🏙️', 'Career'); a('retired', 'Gold Watch', 'Retire with a pension.', 'retired', '⌚', 'Career');
  a('star', 'Star Power', 'Reach 90 fame.', 'fame>=90', '🌟', 'Fame'); a('famous', 'Recognized', 'Become famous.', 'famous', '📸', 'Fame'); a('viral', 'Gone Viral', 'Have a post go viral.', 'count:viral>=1', '📲', 'Fame'); a('verified', 'Blue Check', 'Get verified.', 'count:verified>=1', '✔️', 'Fame'); a('million_followers', 'Million Club', 'Reach a million followers.', 'followers>=1000000', '👥', 'Fame');
  a('millionaire', 'Millionaire', 'Be worth $1 million.', 'networth>=1000000', '💵', 'Money'); a('billionaire', 'Billionaire', 'Be worth $1 billion.', 'networth>=1000000000', '🤑', 'Money'); a('broke', 'Rock Bottom', 'Go bankrupt.', 'count:bankrupt>=1', '📉', 'Money'); a('homeowner', 'Homeowner', 'Buy a house.', 'count:bought_house>=1', '🏠', 'Money'); a('landlord', 'Landlord', 'Rent out a property.', 'count:rentals>=1', '🔑', 'Money'); a('jackpot', 'Jackpot', 'Win the lottery jackpot.', 'flag:jackpot', '🎰', 'Money'); a('heir', 'Old Money', 'Inherit $100,000 or more.', 'count:inherited>=100000', '🪙', 'Money');
  a('first_love', 'First Love', 'Start dating someone.', 'count:partners>=1', '💕', 'Love'); a('married', 'Hitched', 'Get married.', 'count:marriages>=1', '💒', 'Love'); a('divorced', 'Splitsville', 'Get divorced.', 'count:divorces>=1', '💔', 'Love'); a('parent', 'Parent', 'Have a child.', 'count:kids>=1', '👶', 'Love'); a('ten_kids', 'Full House', 'Have ten children.', 'count:kids>=10', '🏟️', 'Love'); a('adopted', 'Chosen Family', 'Adopt a child.', 'count:adopted>=1', '🤲', 'Love'); a('grandparent', 'Grand', 'Become a grandparent.', 'grandkids>=1', '👵', 'Love'); a('widowed', 'Widowed', 'Outlive a spouse.', 'count:widowed>=1', '🕯️', 'Love');
  a('first_crime', 'Delinquent', 'Commit a crime.', 'count:crimes_tried>=1', '🦹', 'Crime'); a('arrested', 'Mugshot', 'Get arrested.', 'count:arrests>=1', '🚔', 'Crime'); a('prison', 'Inside', 'Go to prison.', 'count:sentences>=1', '⛓️', 'Crime'); a('escaped', 'Over the Wall', 'Escape from prison.', 'count:escapes>=1', '🧗', 'Crime'); a('acquitted', 'Not Guilty', 'Beat a charge in court.', 'count:acquitted>=1', '🧑‍⚖️', 'Crime'); a('killer', 'Cold Blood', 'Kill someone.', 'count:kills>=1', '🔪', 'Crime'); a('riot', 'Riot Starter', 'Start a prison riot.', 'count:riots>=1', '🔥', 'Crime');
  a('sick', 'Under the Weather', 'Catch three illnesses in one life.', 'count:diseases>=3', '🤒', 'Health'); a('clean', 'Clean', 'Finish rehab.', 'count:rehab>=1', '🌱', 'Health'); a('gym_rat', 'Gym Rat', 'Go to the gym 25 times.', 'count:gym>=25', '💪', 'Health'); a('surgery', 'New Face', 'Get plastic surgery.', 'count:surgeries>=1', '💉', 'Health');
  a('pet', 'Best Friend', 'Get a pet.', 'count:pets_owned>=1', '🐶', 'Animals'); a('exotic', 'Exotic', 'Own an exotic pet.', 'count:exotic_pets>=1', '🐯', 'Animals'); a('zoo_owner', 'Zookeeper', 'Own a zoo.', 'count:biz_zoo>=1', '🦒', 'Animals');
  a('royal', 'Blue Blood', 'Be born royal.', 'count:royal>=1', '👑', 'Royalty'); a('crowned', 'Long May I Reign', 'Be crowned.', 'count:crowned>=1', '🏰', 'Royalty');
  a('business', 'Entrepreneur', 'Start a business.', 'count:businesses>=1', '🏪', 'Business'); a('sold_biz', 'Exit', 'Sell a business.', 'count:biz_sold>=1', '🤝', 'Business');
  a('traveler', 'Jet Setter', 'Take ten vacations.', 'count:trips>=10', '✈️', 'Travel'); a('emigrant', 'New Country', 'Emigrate.', 'count:emigrated>=1', '🧳', 'Travel');
  a('time_travel', 'Do Over', 'Use the time machine.', 'count:time_travel>=1', '⏳', 'General'); a('gen3', 'Third Generation', 'Play as a grandchild.', 'gen>=3', '🌲', 'General'); a('gen10', 'Bloodline', 'Reach the tenth generation.', 'gen>=10', '🧬', 'General'); a('god', 'Divine Hand', 'Edit someone in god mode.', 'count:god_edits>=1', '⚡', 'General');
  a('licence', 'Road Ready', 'Get a driving licence.', 'licence:driver', '🚗', 'General'); a('pilot', 'Wings', 'Get a pilot licence.', 'licence:pilot', '🛩️', 'General'); a('movie_buff', 'Movie Buff', 'See 20 movies.', 'count:movies>=20', '🍿', 'General'); a('bookworm', 'Bookworm', 'Visit the library 30 times.', 'count:library>=30', '📖', 'General'); a('lottery_loser', 'Hope Springs', 'Lose the lottery 50 times.', 'count:lotto_lost>=50', '🎟️', 'General');
  Y.def('achievements', A);
})();
Y.def('challenges', {
  doctor_dynasty: { name: 'White Coat', text: 'Be a doctor and raise a child who goes to university.', steps: [{ t: 'Graduate from medical school', if: 'degree:med' }, { t: 'Work as a doctor or surgeon', if: 'job:doctor | job:surgeon' }, { t: 'Have a child', if: 'kids>=1' }, { t: 'Be worth $1 million', if: 'networth>=1000000' }] },
  outlaw: { name: 'Outlaw Country', text: 'Live fast on the wrong side of the law.', steps: [{ t: 'Steal a car', if: 'count:crime_car_theft>=1' }, { t: 'Rob a bank', if: 'count:crime_bank_robbery>=1' }, { t: 'Escape from prison', if: 'count:escapes>=1' }, { t: 'Own a sports car', if: 'has:sports | has:supercar' }] },
  rags: { name: 'Rags to Riches', text: 'Go from broke to rich in one life.', steps: [{ t: 'Drop out of high school', if: 'dropout' }, { t: 'Start a business', if: 'count:businesses>=1' }, { t: 'Be worth $5 million', if: 'networth>=5000000' }, { t: 'Own a mansion', if: 'has:mansion' }] },
  crazy_pet: { name: 'Noah’s Ark', text: 'Collect animals until people worry.', steps: [{ t: 'Own a dog and a cat', if: 'count:pet_dog>=1 & count:pet_cat>=1' }, { t: 'Own three exotic pets', if: 'count:exotic_pets>=3' }, { t: 'Get bitten by a pet', if: 'flag:pet_attack' }, { t: 'Live on a farm', if: 'has:farmhouse' }] },
  royal_rebel: { name: 'Royal Rebel', text: 'Be born royal and throw it away.', steps: [{ t: 'Be born royal', if: 'royal' }, { t: 'Get arrested', if: 'count:arrests>=1' }, { t: 'Marry a commoner', if: 'married' }, { t: 'Emigrate', if: 'count:emigrated>=1' }] },
  star_athlete: { name: 'Hall of Famer', text: 'Become a sports legend.', steps: [{ t: 'Join a school sports team', if: 'flag:school_team' }, { t: 'Go pro', if: 'career:athlete' }, { t: 'Reach 70 fame', if: 'fame>=70' }, { t: 'Retire and open a gym', if: 'count:biz_gym>=1' }] },
  old_romantic: { name: 'Late Bloomer', text: 'Find love late and live long.', steps: [{ t: 'Stay single until 40', if: 'age>=40 & count:partners=0' }, { t: 'Get married after 40', if: 'married & age>=40' }, { t: 'Turn 90', if: 'age>=90' }] },
  famous_family: { name: 'Nepo Baby', text: 'Fame runs in the family.', steps: [{ t: 'Become famous', if: 'famous' }, { t: 'Have a child', if: 'kids>=1' }, { t: 'Continue as your child', if: 'gen>=2' }, { t: 'Become famous again', if: 'famous & gen>=2' }] },
  saint_life: { name: 'Halo', text: 'Be good. Annoyingly good.', steps: [{ t: 'Reach 90 karma', if: 'karma>=90' }, { t: 'Give 20 gifts', if: 'count:gifts>=20' }, { t: 'Never commit a crime', if: 'age>=40 & count:crimes_tried=0' }, { t: 'Become a monk or clergy', if: 'career:monk | job:clergy' }] },
  globetrotter: { name: 'Passport Full', text: 'See the world.', steps: [{ t: 'Take five vacations', if: 'count:trips>=5' }, { t: 'Emigrate twice', if: 'count:emigrated>=2' }, { t: 'Learn to fly', if: 'licence:pilot' }] }
});
