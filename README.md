# Yearling

A free, open-source life simulator that runs in a browser and plays best on a phone. Tap **+1 Age** to live one year at a time. Answer the choices life throws at you, and watch some of them come back years later. Build a career, a family and a fortune, or wreck all three, then carry on as your child.

- Birth to death, with school, university and graduate school, about 80 jobs and 17 special careers (actor, musician, athlete, politician, astronaut, crime family, cage fighter and more)
- Dating, marriage, divorce, babies and adoption, for adult characters only
- Crime, trials, juvenile detention, prison gangs, escapes, appeals and parole
- Money: pay, taxes, loans, mortgages, investing, houses, cars, boats, jets, heirlooms, pets and your own businesses
- Health, doctors, addiction and rehab; royalty; fame and social media
- Ribbons, achievements, challenges, a graveyard of past lives, three save slots, a time machine and god mode, all free
- Almost 700 events, written from scratch, and every one is a data file you can change
- Three looks to switch between in settings: Original, Journal (your life written up like a book) and Dark

Nothing is behind a paywall: god mode, the time machine, every special career, investing and all challenges are free. Not everything is built yet. [CHECKLIST.md](CHECKLIST.md) lists what is done, partly done and missing.

## Play

Download the repository and open `index.html`. There is no build step and nothing to install.

To load mods from the `mods` folder, serve the folder instead of opening the file, because browsers block that kind of loading from disk:

```
python3 -m http.server 8000
```

Then open http://localhost:8000 on your phone or computer.

## Mod it

Start with [MODDING.md](MODDING.md). The short version:

1. In the game, open the menu, then Mods, and press **Add the example mod**.
2. Copy one of the examples in [mods/](mods/), change it, and paste it into the same screen.

A `.json` mod is data only, so it is safe to share. A `.js` mod can change anything. A broken mod is skipped and its error shows in the Mods screen; it never breaks the game or a save.

## How the code is laid out

Plain JavaScript, loaded in the order in `index.html`. No framework, no bundler.

| Folder or file | What it holds |
| --- | --- |
| `js/util.js` | Shared helpers, the seeded random numbers and the content registry `Y.data` |
| `js/rules.js` | The small condition and effect languages that data files and mods use |
| `js/life.js` | People, families, the yearly clock, death and heirs |
| `js/events.js` | Random events, choices and consequences that land years later |
| `js/school.js` `work.js` `money.js` `health.js` `love.js` `crime.js` `assets.js` `careers.js` `royal.js` | One system each |
| `js/meta.js` | Graveyard, ribbons, achievements, challenges and the time machine |
| `js/activities.js` | Everything in the Activities tab and on a person's page |
| `js/save.js` | Saving, save slots and migrations for old saves |
| `js/mods.js` | The mod loader and checker |
| `js/ui.js` `js/screens.js` `js/main.js` | The interface |
| `data/` | All content: countries, names, jobs, careers, things to buy, diseases, crimes, ribbons, achievements, challenges and events |
| `mods/` | Example mods and `list.js` |
| `tools/` | Tests and the content checker |

## Tests

```
node tools/test.js 2000      # plays 2,000 lives with a random player and checks for impossible things
node tools/lint.js           # checks every data file and every mod in mods/
npm i jsdom && node tools/ui-test.js   # taps through the interface at iPhone size and reloads old saves
```

`tools/test.js` fails on crashes, stats out of range, money that is not a number, romance involving anyone under 18, married children, dead people acting, impossible ages and broken text. It also prints the spread of ages at death.

## Contributing

Bug reports, mods and pull requests are welcome. Run the tests first, and only submit text and names you wrote yourself.

## Credits and license

[MIT](LICENSE).

Yearling is an independent project. It is not affiliated with, endorsed by or connected to BitLife or Candywriter, LLC, and uses none of their code, text, art, sounds or names. All other names in the game are made up.

## Content

For players 18 and over. Lives can include crime, violence, drugs and alcohol, death and adult relationships. Nothing is explicit, and romance is for adult characters only.
