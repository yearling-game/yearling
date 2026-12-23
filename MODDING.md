# Modding Yearling

Everything in Yearling that is content lives in data: events, jobs, careers, countries, names, things to buy, pets, diseases, crimes, ribbons, achievements, challenges and activities. The engine only reads it. A mod adds to that data or replaces parts of it.

There are two kinds of mod.

| | Data mod (`.json`) | Code mod (`.js`) |
| --- | --- | --- |
| Can add | Every table listed below | All of that, plus hooks, new rule words and new effects |
| Install | Menu, Mods, paste it in. Or put it in `mods/` and list it in `mods/list.js` | `mods/` and `mods/list.js` only |
| Safe from strangers? | Yes. It cannot run code | Only if you read it first |

**One broken mod never breaks the game.** Every mod is checked before anything from it is added. If any part is wrong, the whole mod is skipped, the reason shows in Menu, Mods, and everything else keeps working. Saves that point at content from a mod that is gone keep it and show it as missing; turn the mod back on and it returns.

Run `node tools/lint.js` to check your files before you share them.

## The shape of a mod

```json
{
  "id": "my-mod",
  "name": "My mod",
  "author": "You",
  "version": "1.0",
  "description": "One line about it.",
  "events": {}, "jobs": {}, "careers": {}, "activities": {}, "countries": {}, "names": {},
  "assets": {}, "pets": {}, "diseases": {}, "crimes": {}, "ribbons": {}, "achievements": {},
  "challenges": {}, "majors": {}, "gradschools": {}, "parttime": {}, "gigs": {}, "ventures": {}, "platforms": {}
}
```

Only `id` is required. Ids inside a mod use lower case letters, digits and `_`. To change something that exists, use its id and add `"override": true`; fields you leave out keep their old values.

Look at `mods/beekeeping.json`, `mods/dad-jokes.json` and `mods/haunted.json` for complete working examples.

## Rules: conditions

Conditions are strings, used in `if`, `odds` and `req`:

```
age>=18 & job & !married
w.age>60 | flag:won_lottery
smarts>70 | chance:30
```

- `&` is and, `|` is or (and binds tighter), `!` in front negates.
- A word alone is true when its value is not zero. Compare with `>= <= > < = !=` and a number.
- `w.` in front reads the other person in the event instead of you.

| Word | Value |
| --- | --- |
| `age` `happy` `health` `smarts` `looks` | Your age and main stats (0 to 100) |
| `karma` `disc` `crazy` `fert` `athl` `relig` `gen` `stress` | Hidden stats: karma, discipline, craziness, fertility, athleticism, faith, generosity, stress |
| `fame` `followers` `respect` `money` `networth` | Fame, social followers, royal respect, cash, net worth |
| `male` `female` `alive` `dead` | Yes or no |
| `job` `job:doctor` `job:health` | Has a job; has that job id; works in that field |
| `career` `career:actor` `military` `retired` `perf` `salary` `jobyears` `parttime` | Work |
| `student` `school:high` `grades` `edu:uni` `degree:law` `dropout` | School. `edu:` levels: primary, middle, high, college, uni, grad |
| `married` `partner` `single` `engaged` `kids` `livingkids` `grandkids` `exes` `friends` `siblings` `parents` | Family and love |
| `inprison` `juvie` `criminal` `crimes` | Crime |
| `disease:flu` `sick` `addict` `addict:alcohol` | Health |
| `has:car` `has:mansion` `pets` `cars` `houses` | Things you own (by kind or type) |
| `flag:name` `flagago:name` `count:name` | Flags you set with effects, years since a flag, counters |
| `country:japan` `rich` `poor` `famous` `royal` `licence:driver` `orient:gay` | Other facts |
| `year` `gen` `rel` `is:mother` `chance:25` `god` `mod:my-mod` | Calendar year, generation, relationship with the other person, their relation to you, a 25% roll, god mode on, a mod loaded |

## Rules: effects

Effects are space separated, used in `do`:

```
happy+10 money-500 rel+5 flag:stole_bike later:5-9:bike_karma
```

| Effect | What it does |
| --- | --- |
| `happy+5` `health-10` `smarts*1.1` `looks=50` | Change a stat. `+ - * =` all work. `5~15` is a random number in that range |
| `karma+5` `crazy-3` `fame+2` `followers+1000` `perf+10` `grades-5` `respect+4` | Change other numbers |
| `money+500` `money-25%` `money+$money` | Money. `%` is a share of your money. `$money` uses the event's `vars.money` |
| `rel+10` | Your relationship with the other person |
| `w.health-20` | Put `w.` in front to change the other person instead of you |
| `flag:name` `unflag:name` `count:name` `count:name:5` | Remember something about this life |
| `later:3-7:event_id` | Run another event 3 to 7 years from now, about the same person. This is how choices come back later |
| `disease:flu` `cure` `cure:flu` `addict:alcohol` | Health |
| `die:a_falling_piano` `kill:a_shark_attack` | You die, or the other person dies (`_` becomes a space) |
| `friend` `enemy` `date` `breakup` `baby` | Change your tie to the other person. `date` only works between adults |
| `crime:burglary` `jail:3` | Commit a crime (with arrest odds), or go straight to prison for 3 years |
| `job:teacher` `fire` `asset:sports` `pet:dog` `licence:driver` `ach:id` | Hire, fire, give a thing or pet, give a licence, unlock an achievement |
| `give:500` `take:500` `heirloom` `move:japan` | Give money to or take it from the other person, find an heirloom, move country |

## Events

```json
"events": {
  "lost_kite": {
    "age": [6, 12],
    "who": "parent",
    "title": "The kite",
    "icon": "🪁",
    "tag": "family",
    "text": "My kite got stuck in the neighbor's tree. {w} is looking at me.",
    "choices": [
      { "t": "Climb up and get it", "odds": "athl>50 | chance:50",
        "win":  { "say": "I got it back and only tore my shirt.", "do": "happy+4" },
        "lose": { "say": "I fell and sprained my wrist.", "do": "health-8" } },
      { "t": "Ask {w.first} to get it", "say": "{He} got it with a broom and a lot of swearing.", "do": "rel+5" },
      { "t": "Leave it there forever", "say": "It is still up there. Every year it is a little sadder.", "do": "flag:kite_lost later:20-30:kite_return" }
    ]
  },
  "kite_return": { "chain": true, "text": "I drove past my childhood home. The kite is still in the tree.", "do": "happy+2" }
}
```

| Field | Meaning |
| --- | --- |
| `age` | `[min, max]` age range when it can happen |
| `if` | A condition (see above) |
| `who` | Who it is about. One of `mother father parent sibling friend bestfriend partner spouse fiance romance child grandparent grandchild classmate teacher coworker boss ex enemy inmate family peer stranger stranger:20-40 new:classmate`. `new:x` makes a new person and ties them to you as `x`. Events with a `who` only happen when that person exists and is alive (add `"dead": true` to allow the dead) |
| `weight` | How often, relative to others (default 1) |
| `once` | `false` to allow it more than once. Use `"repeat": true, "cool": 5` to repeat every 5 years at most |
| `chain` | Only runs when another event schedules it with `later:` or `next` |
| `manual` | Never runs at random. Activities and code can run it |
| `prison` | `true` for prison-only events. Normal events never happen in prison unless `"anywhere": true` |
| `romance` | `true` for anything romantic. These only happen when you and the other person are both adults. The game refuses romance between anyone under 18, whatever a mod says |
| `vars` | Random values for the text: `"vars": { "money": [100, 900], "pet": ["dog", "cat"] }`, used as `{money}` and `{v:pet}` |
| `text` | What happens. Tokens: `{me}` your first name, `{w}` a link to the other person, `{w.first}`, `{rel}` how they relate to you, `{he} {He} {him} {his} {His}`, `{city} {country} {job} {boss} {age}`, `{money}` or `{money:500}`, `{v:name}`, `{pick:a|b|c}` one at random |
| `do`, `say` | For an event without choices: what changes, and an extra line |
| `choices` | Two to four. Each: `t` the button, `if` to show only sometimes, `do`, `say`, or `odds` with `win` and `lose` branches, `next` to chain straight to another event, `go: "uni"` or `go: "jobs"` to open that screen after |

Write events in the first person, past tense for what happened. Funny, dark and specific beats generic. Give choices real consequences, and use `later:` so some of them land years later.

## Jobs and careers

```json
"jobs": { "beekeeper": { "name": "Beekeeper", "cat": "animals", "edu": "high", "hard": 0.2,
  "ladder": [ { "title": "Hive Assistant", "pay": 26000 }, { "title": "Beekeeper", "pay": 34000 }, { "title": "Master Beekeeper", "pay": 52000 } ] } }
```

Job fields: `pay` or `ladder`, `cat`, `edu`, `major` (list of major ids), `grad` (graduate school id), `lic`, `clean` (needs a clean record), `smarts`, `looks`, `health`, `minAge`, `maxAge`, `hard` (0 to 1), `climb` (years per promotion), `stress`.

Special careers (`careers`) have `ranks` (title, `pay: [min, max]`, `fame`, `need` skill), `actions` (like event choices, plus `cost`, `pay`, `perf`, `skill`), and optional `req`, `odds` to get in, `yearly` effects and `risk: { "chance": 0.05, "event": "id" }`. See `data/careers.js`.

## Activities

```json
"activities": { "bees": { "name": "Bees", "icon": "🐝", "age": 10, "actions": [
  { "t": "Visit a bee farm", "say": "A bee landed on my nose and we understood each other.", "do": "happy+4" },
  { "t": "Steal some honey", "odds": 0.5, "win": { "say": "Honey, and only three stings.", "do": "happy+3" }, "lose": { "say": "The bees chased me for a mile.", "do": "health-10" } } ] } }
```

They appear at the end of the Activities tab.

## Everything else

Copy the shape from the matching file in `data/`: `countries.js`, `names.js`, `world.js` (diseases, crimes, part-time jobs, gigs, things to buy, pets, social platforms), `education.js` (majors, graduate schools), `careers.js` (careers, businesses), `meta.js` (ribbons, achievements, challenges).

## Code mods

```js
Y.mod({
  id: 'weather', name: 'Weather', version: '1.0',
  events: { /* data like above */ },
  readers: { raining: (G, p) => G.raining ? 1 : 0 },          // a new condition word
  effects: { rain: (G, p, args, ctx) => { G.raining = true; } }, // a new effect word: "rain"
  hooks: {
    year(G, p) { G.raining = Y.R() < 0.3; },   // once a year, after everything else
    birth(G, p) {}, death(G, person, killer) {}, heir(G, child, parent) {}, event(G, ev, ctx) {}
  }
});
```

If a hook throws, it is switched off and the error appears in the Mods screen. Useful calls: `Y.G` (the world), `Y.life.me(G)` (you), `Y.life.make(G, {...})`, `Y.life.setRel(G, a, b, 'friend')`, `Y.life.log(G, 'text')`, `Y.events.run(G, 'event_id')`, `Y.R()` (the game's seeded random number).


## Emblems

Every job, career, activity, asset, item and event gets its own emblem automatically: a badge whose shape and colour come from its name, with a glyph picked from its `icon` and the words in its name. To choose your own, add an `emblem` field:

```json
"beekeeper": { "name": "Beekeeper", "pay": 31000, "emblem": { "glyph": "bee", "color": "#c98a1a", "shape": "hex" } }
```

- `glyph`: one of the built-in glyphs (see `Y.emblems.G` in js/emblems.js, for example `bee`, `wrench`, `heart`, `car`, `crown`).
- `color`: a hex colour such as `#3d6ad6`.
- `shape`: `circle`, `square`, `shield`, `hex`, `diamond` or `badge`.

Any part you leave out is filled in for you. A code mod can add a new glyph with `Y.emblems.addGlyph('name', 'M4 4h16v16H4z')`, using SVG path data on a 24 by 24 grid.
