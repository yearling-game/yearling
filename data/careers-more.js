/* More things to do in each special career. Added on top of data/careers.js so a
   mod can do the same: push actions onto a career that already exists. */
(function (Y) {
  const more = {
    musician: [
      { t: 'Go on tour', if: 'perf>40', odds: .6, win: { perf: 12, do: 'fame+4 health-3', pay: [10000, 900000], say: 'I toured for four months. I learned which hotel ice machines work.' }, lose: { perf: -8, do: 'happy-8', say: 'The tour lost money. We sold more T-shirts than tickets.' } },
      { t: 'Release an album', if: 'perf>35', odds: .45, win: { perf: 18, do: 'fame+8', pay: [20000, 2000000], say: 'My album went to number one in three countries and a fourth that probably counts.' }, lose: { perf: -6, say: 'The album came out. Then it went back in.' } },
      { t: 'Start a feud with another artist', odds: .5, win: { do: 'fame+6', say: 'My diss track did numbers. My rival responded with a much better one, which also helped me.' }, lose: { perf: -5, do: 'fame-2', say: 'I started a feud. Nobody picked my side. Not even my mother.' } },
      { t: 'Play a charity concert', perf: 5, do: 'karma+6 fame+2', say: 'I played a free show for a children\'s hospital and cried during the encore.' }
    ],
    athlete: [
      { t: 'Ask for a trade', odds: .4, win: { perf: 6, pay: [100000, 3000000], say: 'I got traded to a team that actually passes the ball.' }, lose: { perf: -10, say: 'The front office said no and leaked my request to the press.' } },
      { t: 'Hold out for a new contract', if: 'perf>60', odds: .5, win: { pay: [500000, 12000000], say: 'I skipped training camp. They caved and paid me.' }, lose: { perf: -15, say: 'I held out. The fans booed me on my first day back.' } },
      { t: 'Take performance enhancers', odds: .7, win: { perf: 20, do: 'health-8 flag:doped', say: 'I got stronger in ways a doctor would call alarming.' }, lose: { perf: -30, do: 'health-8 fame-10 flag:doping_caught', say: 'I failed a drug test. Suspended for the season.' } },
      { t: 'Do a sneaker deal', if: 'fame>30', pay: [200000, 5000000], do: 'fame+3', say: 'They named a sneaker after me. It squeaks a little.' }
    ],
    model: [
      { t: 'Do a perfume campaign', if: 'perf>40', pay: [50000, 1500000], do: 'fame+5', say: 'I stared moodily at a bottle on a cliff for nine hours.' },
      { t: 'Crash diet before a show', do: 'health-10 looks+2', perf: 6, say: 'I ate one almond a day for a week. I would not recommend it.' },
      { t: 'Launch my own clothing line', if: 'fame>40', odds: .45, win: { pay: [100000, 5000000], say: 'My clothing line sold out in an hour.' }, lose: { do: 'money-50000', say: 'My clothing line was mostly beige sacks. Nobody bought the beige sacks.' } }
    ],
    politician: [
      { t: 'Run for the next office', if: 'perf>50', odds: .5, win: { perf: 20, skill: 8, do: 'fame+6', say: 'I won the election by a margin my opponent called "a clerical error".' }, lose: { perf: -15, say: 'I lost the election and conceded in a speech that went on too long.' } },
      { t: 'Take a bribe', odds: .7, win: { pay: [10000, 400000], do: 'karma-15', say: 'A developer handed me an envelope. The new highway goes past his mall now.' }, lose: { do: 'fame-15 karma-15', perf: -25, say: 'A reporter caught me taking an envelope. The photo was very clear.' } },
      { t: 'Pass a popular law', odds: 'smarts>55 | chance:40', win: { perf: 15, do: 'fame+4', say: 'My bill passed. Potholes are now illegal. Enforcement is unclear.' }, lose: { perf: -6, say: 'My bill died in committee. Nobody even read it.' } },
      { t: 'Debate my opponent on TV', odds: 'smarts>60 | looks>60 | chance:35', win: { perf: 12, say: 'I won the debate with one line that ended up on mugs.' }, lose: { perf: -12, say: 'I lost the debate. I forgot the name of my own state for a moment.' } },
      { t: 'Survive a scandal', if: 'fame>20', odds: .5, win: { do: 'fame+3', say: 'A scandal broke. I blamed my intern and my approval went up.' }, lose: { perf: -20, do: 'fame-8', say: 'A scandal broke. I resigned from two committees and one marriage.' } }
    ],
    astronaut: [
      { t: 'Do a spacewalk', if: 'rank>=1', odds: .92, win: { perf: 14, do: 'fame+5 happy+10', say: 'I floated outside the station and fixed a panel with my fingers numb.' }, lose: { do: 'health-30', say: 'My tether snagged. I made it back inside with a story nobody believes.' } },
      { t: 'Run experiments in orbit', if: 'rank>=1', skill: 6, perf: 8, do: 'smarts+3', say: 'I grew lettuce in space. It tasted like regular lettuce, which was the point.' },
      { t: 'Visit schools to talk about space', perf: 4, do: 'fame+2 karma+3', say: 'A kid asked how astronauts go to the bathroom. Every single time.' }
    ],
    hustler: [
      { t: 'Run a shell game', odds: .6, win: { pay: [100, 3000], skill: 4, say: 'The pea was never under any of the shells. I am a professional.' }, lose: { do: 'health-10', say: 'A tourist figured it out and flipped my table.' } },
      { t: 'Sell knockoff watches', odds: .65, win: { pay: [500, 8000], say: 'I sold a dozen "Rolecks". One buyer did not notice the spelling.' }, lose: { do: 'money-500', say: 'The cops took my whole suitcase of watches.' } },
      { t: 'Run a fake charity drive', odds: .5, win: { pay: [1000, 15000], do: 'karma-12', say: 'I collected money for "Puppies Without Borders". I do not have any puppies.' }, lose: { do: 'karma-12', say: 'A real charity worker spotted me and called the police.' } }
    ],
    crime_family: [],
    monk: [
      { t: 'Make a pilgrimage', skill: 8, do: 'health-5 happy+8', say: 'I walked six hundred miles in sandals. My feet achieved enlightenment first.' },
      { t: 'Counsel a troubled visitor', perf: 6, do: 'karma+5', say: 'A stockbroker cried in the garden for an hour. I just listened.' },
      { t: 'Brew the monastery\'s famous beer', pay: [0, 3000], perf: 4, say: 'We sold out at the village fair. Faith is good, but beer pays for the roof.' }
    ],
    fighter: [
      { t: 'Cut weight before a fight', do: 'health-6', perf: 5, say: 'I sat in a sauna in a trash bag. I made weight and hallucinated a lizard.' },
      { t: 'Trash talk at the press conference', odds: .6, win: { do: 'fame+5', say: 'My insults trended worldwide. My mother has asked me to stop.' }, lose: { do: 'fame-2', say: 'My opponent had better comebacks. I just stood there.' } },
      { t: 'Fight for the title', if: 'rank>=2', odds: .45, win: { perf: 25, pay: [500000, 10000000], do: 'fame+12', say: 'I won the belt. I wore it to the grocery store.' }, lose: { perf: -15, do: 'health-20', say: 'I lost the title fight. I do not remember the third round.' } }
    ],
    racer: [
      { t: 'Find a sponsor', if: 'perf>35', odds: .55, win: { pay: [20000, 2000000], say: 'An energy drink sponsored my car. It is now painted like a can.' }, lose: { say: 'Every sponsor said my car looked "too slow standing still".' } },
      { t: 'Tune my car all night', skill: 5, perf: 3, say: 'I adjusted the suspension until the car and I understood each other.' },
      { t: 'Race in the rain', odds: .5, win: { perf: 20, do: 'fame+5', say: 'I won in the rain while everyone else spun out.' }, lose: { do: 'health-15', perf: -8, say: 'I aquaplaned into a hay bale. The hay bale won.' } }
    ],
    author: [
      { t: 'Go on a book tour', if: 'perf>30', pay: [2000, 80000], do: 'fame+3', say: 'I signed books in eleven cities. One person asked if I was the author.' },
      { t: 'Sell the film rights', if: 'perf>55', odds: .4, win: { pay: [100000, 3000000], say: 'A studio bought the film rights. They want to change the ending, the middle and the beginning.' }, lose: { say: 'The studio passed. Their note was "too many feelings".' } },
      { t: 'Ghostwrite a celebrity memoir', pay: [20000, 300000], say: 'I wrote a pop star\'s memoir. She has not read it either.' }
    ],
    comedian: [
      { t: 'Do an open mic', skill: 4, odds: .5, win: { perf: 6, say: 'A joke about my landlord killed. My landlord was in the audience.' }, lose: { perf: -4, say: 'I bombed so hard the bartender apologized to me.' } },
      { t: 'Film a comedy special', if: 'perf>55', odds: .55, win: { pay: [100000, 5000000], do: 'fame+10', say: 'My special went out worldwide. My family is the punchline in 190 countries.' }, lose: { do: 'fame-3', say: 'Critics said my special was "a cry for help with a two-drink minimum".' } },
      { t: 'Roast a celebrity', if: 'fame>25', odds: .6, win: { do: 'fame+6', say: 'I roasted a celebrity so hard they laughed and then called a lawyer.' }, lose: { do: 'fame-4', say: 'The roast went too far. I said the thing about their mother.' } }
    ],
    secret_agent: [
      { t: 'Go undercover', odds: .6, win: { perf: 15, skill: 6, say: 'I spent a year as a pastry chef in a foreign embassy. My croissants are now classified.' }, lose: { do: 'health-25', perf: -10, say: 'My cover was blown at a dinner party. I left through the kitchen window.' } },
      { t: 'Recruit an asset', odds: .5, win: { perf: 10, say: 'A nervous clerk agreed to pass me files hidden in crossword puzzles.' }, lose: { perf: -6, say: 'The clerk reported me to his superiors. I had to leave the country by bus.' } },
      { t: 'Defuse a bomb', if: 'rank>=2', odds: .75, win: { perf: 20, do: 'fame+1', say: 'I cut the blue wire. It was the right wire. Nobody will ever know.' }, lose: { do: 'die:a_bomb_that_did_not_defuse', say: 'It was the wrong wire.' } }
    ],
    director: [
      { t: 'Pitch a film to a studio', odds: .45, win: { perf: 12, pay: [50000, 1000000], say: 'The studio said yes. Then they gave me a list of forty notes.' }, lose: { perf: -4, say: 'The executive took a phone call halfway through my pitch and never came back.' } },
      { t: 'Fight the studio over final cut', if: 'perf>50', odds: .4, win: { perf: 15, do: 'fame+4', say: 'I kept my cut. The film is four hours long and I regret nothing.' }, lose: { perf: -12, say: 'The studio recut my film. They added a talking dog.' } },
      { t: 'Submit to a film festival', odds: .5, win: { do: 'fame+6', perf: 10, say: 'My film won the jury prize. I wore sneakers to the ceremony on purpose.' }, lose: { say: 'The festival rejected my film with a form letter that misspelled its title.' } }
    ],
    coven: [
      { t: 'Brew a love-adjacent potion', odds: .5, win: { do: 'happy+6', skill: 4, say: 'My potion made everyone at the party very fond of cheese.' }, lose: { do: 'health-6', say: 'My potion turned my eyebrows green for a month.' } },
      { t: 'Challenge a rival witch to a duel', odds: .5, win: { perf: 15, skill: 6, say: 'I won the duel by turning her broom into a very confused goose.' }, lose: { do: 'health-15', perf: -8, say: 'I lost the duel and spent a week as a toad. It was honestly restful.' } },
      { t: 'Read fortunes at the market', pay: [200, 4000], say: 'I told a man he would meet a tall stranger. He was six foot five and very upset.' }
    ],
    producer: [
      { t: 'Sign a new artist', odds: .45, win: { perf: 12, pay: [10000, 800000], say: 'I signed a teenager who sings like a cathedral. My cut is very healthy.' }, lose: { perf: -5, say: 'The kid I signed went viral for falling off a stage, not for singing.' } },
      { t: 'Make a beat for a star', if: 'perf>40', odds: .5, win: { pay: [50000, 2000000], do: 'fame+5', say: 'My beat became the song of the summer. I hear it in every taxi.' }, lose: { say: 'The star used my beat on a deep cut nobody streamed.' } },
      { t: 'Buy better studio gear', cost: 15000, skill: 8, say: 'I bought a mixing desk with more buttons than I will ever understand.' }
    ]
  };
  for (const id in more) { const c = Y.data.careers[id]; if (c) c.actions = c.actions.concat(more[id]); }
})(Y);
