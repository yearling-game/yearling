/* A code mod example: weather that changes each year and two events that read it.
   Code mods can add new condition words (readers), new effect words and hooks. */
Y.mod({
  id: 'weather', name: 'Weather', author: 'Yearling', version: '1.0', description: 'Each year has a season you remember: a heat wave, a big snow, a drought or nothing special.',
  readers: { weather: (G, p, arg) => (G.weather === arg ? 1 : 0) },
  hooks: { year(G, p) { G.weather = Y.pick(['heat', 'snow', 'drought', 'calm', 'calm', 'calm']); if (G.weather !== 'calm') Y.life.log(G, { heat: 'It was the hottest summer anyone could remember.', snow: 'A blizzard buried the city for a week.', drought: 'It did not rain for four months.' }[G.weather]); } },
  events: {
    wx_snow_day: { age: [5, 17], if: 'weather:snow', title: 'Snow day', icon: '☃️', text: 'School is closed. The snow is up to the windows.', choices: [{ t: 'Build a snow fort', say: 'My fort had two rooms and a moat. I was king.', do: 'happy+6' }, { t: 'Sled down the big hill', odds: 'athl>40 | chance:60', win: { say: 'I flew. Briefly. Majestically.', do: 'happy+8' }, lose: { say: 'I hit a tree and saw stars.', do: 'health-8' } }] },
    wx_heat: { age: [65, 120], if: 'weather:heat', title: 'Heat wave', icon: '🥵', text: 'My air conditioner broke during the heat wave.', choices: [{ t: 'Sit in the library all day', say: 'I read three books and made a friend named Gus.', do: 'smarts+2 happy+3' }, { t: 'Tough it out', odds: 'health>50', win: { say: 'I survived on cold towels and spite.', do: 'happy-2' }, lose: { say: 'I ended up in the hospital with heatstroke.', do: 'health-15' } }] }
  }
});
