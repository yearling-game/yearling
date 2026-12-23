/* Lifestyle packs, all free: mini-games, the casino, auctions and the black
   market, landlord tenants, restaurants, zoos, communes, vampires, the outdoors,
   luxury living, school cliques and many smaller actions. Every name and line
   here is original to Yearling. */
(function (Y) {
  const L = Y.life, P = Y.packs = {};
  const cl = Y.clamp, A = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
  const W = p => L.country(p.country).wage;
  const say = (G, t, c) => { L.log(G, t, c); return t; };
  const S = () => Y.screens, U = () => Y.ui;
  const later = fn => Y.screens ? setTimeout(fn, 30) : fn();
  const yr = (o, G, k, max = 1) => { o.y = o.y || {}; const key = k + G.year; o.y[key] = (o.y[key] || 0) + 1; for (const x in o.y) if (!x.endsWith(String(G.year))) delete o.y[x]; return o.y[key] > max; };
  const payN = (G, p, n) => { n = Math.round(n); if (p.money < n) return false; p.money -= n; return true; };
  const open = (title, build) => { if (!U()) { const rows = build(); const b = rows.find(r => r && r.btn); if (b) b.go(); return; } U().open({ title, build }); };
  /* A pick that shows a result card instead of closing quietly, then may chain. */
  const chain = (title, opts, fn, icon) => { if (!S()) { const list = typeof opts === 'function' ? opts() : opts; if (list.length) fn(Y.pick(list)[1]); return; } S().pick(title, opts, fn, icon); };
  const pn = (G, q) => Y.ui ? Y.ui.pname(G, q) : q.first;

  /* ================================================================ mini-games */
  P.burglary = (G, p) => {
    const tiers = [['A small apartment', 1], ['A family house', 3], ['A big house with a gate', 8], ['A mansion on the hill', 25]];
    chain('Pick a place to break into', tiers.map(([n, m]) => [n, m]), m => {
      const rooms = Y.shuffle(['Kitchen', 'Living room', 'Main bedroom', 'Office', 'Garage', 'Kid\'s room', 'Basement', 'Bathroom']).slice(0, 6);
      const loot = rooms.map(() => Y.wpick(['cash', 'gadgets', 'jewelry', 'nothing', 'alarm', 'dog', 'owner'], k => ({ cash: 3, gadgets: 3, jewelry: 2 + m / 10, nothing: 3, alarm: 1 + m / 8, dog: 1, owner: 1 }[k])));
      const st = { got: 0, picks: 0 };
      const step = () => {
        const left = rooms.map((r, i) => [r + (st['r' + i] ? ' (searched)' : ''), i]).filter(([, i]) => !st['r' + i]);
        left.push(['Leave with what I have', -1]);
        chain('Room ' + (st.picks + 1) + ' of up to 3', left, i => {
          if (i === -1) return P.burgleEnd(G, p, st.got, 'I slipped out the back door with my haul.');
          st['r' + i] = 1; st.picks++; const what = loot[i];
          if (what === 'alarm' || what === 'owner' || (what === 'dog' && Y.chance(.5))) { const why = { alarm: 'I set off a silent alarm in the ' + rooms[i].toLowerCase() + '.', owner: 'The owner was asleep in the ' + rooms[i].toLowerCase() + '. Not anymore.', dog: 'A large dog in the ' + rooms[i].toLowerCase() + ' had opinions about me.' }[what]; L.stat(G, p, 'burglaries'); if (Y.chance(.6)) { say(G, why + ' The police caught me on the lawn.', 'bad'); Y.crime.arrest(G, p, 'burglary'); return why + ' I got caught.'; } return P.burgleEnd(G, p, Math.round(st.got / 2), why + ' I ran, dropping half my loot in a hedge.'); }
          const v = { cash: Y.int(100, 2000), gadgets: Y.int(200, 3000), jewelry: Y.int(500, 9000), nothing: 0, dog: 0 }[what] * m;
          st.got += Math.round(v * W(p));
          const t = what === 'nothing' ? 'Nothing worth taking in the ' + rooms[i].toLowerCase() + '.' : what === 'dog' ? 'A sleepy dog licked my hand and went back to sleep.' : 'Found ' + what + ' in the ' + rooms[i].toLowerCase() + '. Running total: ' + Y.money(st.got) + '.';
          if (st.picks >= 3) return P.burgleEnd(G, p, st.got, t + ' I got out before my luck ran out.');
          later(step); return t;
        }, '🚪');
      };
      later(step); return 'I cased the place for a week.';
    }, '🏚️');
    return '';
  };
  P.burgleEnd = (G, p, v, t) => { p.money += v; L.stat(G, p, 'burglaries'); p.hid.karma = cl(p.hid.karma - 6); return say(G, t + (v ? ' I got away with ' + Y.money(v) + '.' : ' I got away with nothing.')); };

  P.escape = (G, p) => {
    if (!p.prison) return 'I am not in prison.';
    const path = [0, 1, 2, 3, 4].map(() => Y.pick(['North', 'East', 'South', 'West']));
    let n = 0;
    const step = () => chain('Escape: corridor ' + (n + 1) + ' of 5', ['North', 'East', 'South', 'West'].map(d => [d, d]), d => {
      if (d === path[n] || Y.chance(.25)) { n++; if (n >= 5) { L.stat(G, p, 'escapes'); Y.crime.release(G, p, true); L.flag(G, p, 'fugitive'); return say(G, 'I squeezed through the last vent and ran into the woods. I am free, and very wanted.', 'good'); } later(step); return 'The ' + d.toLowerCase() + ' corridor was clear. Keep going.'; }
      p.prison.years = (p.prison.years || 0) + Y.int(1, 3); L.stat(G, p, 'escape_fails'); return say(G, 'A guard was waiting down the ' + d.toLowerCase() + ' corridor. They added years to my sentence.', 'bad');
    }, '🧭');
    later(step); return 'I studied the guard rotations for a month.';
  };

  P.memory = (G, p) => {
    const sym = ['🍎', '⭐', '🔺', '🌙', '🔷', '🐟', '🔔', '🍀'], seq = [0, 1, 2, 3, 4].map(() => Y.pick(sym)).join('');
    const wrong = () => { const a = seq.split(/(?=[\uD800-\uDBFF])/u); const b = Array.from(seq); const i = Y.int(0, 4); b[i] = Y.pick(sym.filter(x => x !== b[i])); return b.join(''); };
    const opts = Y.shuffle([seq, wrong(), wrong(), wrong()]);
    open('Memory test', () => [{ note: 'Remember this order, then tap Next.' }, { html: '<div style="font-size:34px;text-align:center;letter-spacing:6px">' + seq + '</div>' }, { btn: 'Next', go: () => { if (U()) U().back(); later(() => chain('Which order did you see?', opts.map(o => [o, o]), v => { if (v === seq) { p.stats.smarts = cl(p.stats.smarts + Y.int(2, 4)); L.stat(G, p, 'memory_wins'); return say(G, 'I remembered it perfectly. My brain did a little victory lap.', 'good'); } p.stats.smarts = cl(p.stats.smarts - 1); return say(G, 'I got it wrong. The right order was ' + seq + '.'); }, '🧠')); } }]);
    return '';
  };

  P.minefield = (G, p, done) => {
    const rows = 4; let r = 0;
    const step = () => { const mine = Y.int(0, 2); chain('Cross the field: row ' + (r + 1) + ' of ' + rows, [['Left', 0], ['Middle', 1], ['Right', 2]], c => { if (c === mine && Y.chance(.7)) { p.stats.health = cl(p.stats.health - Y.int(30, 70)); if (p.stats.health <= 0) { L.kill(G, p, 'a landmine'); return 'Click.'; } return say(G, 'A mine went off under my boot. I woke up in a field hospital, missing a toe and my sense of humor.', 'bad'); } r++; if (r >= rows) { if (done) done(); L.flag(G, p, 'mine_hero'); return say(G, 'I crossed the whole minefield and led my unit through after me.', 'good'); } later(step); return 'Safe. Keep going.'; }, '💣'); };
    later(step); return '';
  };

  const QUIZ = {
    driver: [['A flashing red light means', ['Stop, then go when clear', 'Speed up', 'Honk twice'], 0], ['When you see a school bus with its stop sign out, you', ['Pass it slowly', 'Stop', 'Flash your lights'], 1], ['Two hands on the wheel at', ['9 and 3', '12 only', 'Wherever feels cool'], 0], ['A solid yellow line on your side means', ['Passing is fine', 'Do not pass', 'Bus lane'], 1], ['Before changing lanes you', ['Check mirrors and blind spot', 'Close your eyes', 'Speed up first'], 0]],
    boat: [['The left side of a boat is', ['Port', 'Starboard', 'Stern'], 0], ['A red buoy on your right when coming home means you are', ['In the channel', 'Lost', 'Sinking'], 0], ['Everyone on board needs', ['A life jacket', 'A snorkel', 'A flag'], 0]],
    pilot: [['Lift comes mostly from', ['The wings', 'The tail', 'The seats'], 0], ['Before takeoff you do a', ['Checklist', 'Dance', 'Nap'], 0], ['Flaps help you', ['Fly slower safely', 'Play music', 'Steer on the ground'], 0]]
  };
  P.quiz = (G, p, kind, onPass) => {
    const qs = Y.shuffle(QUIZ[kind]).slice(0, 3); let i = 0, right = 0;
    const step = () => { const [q, opts, ans] = qs[i]; chain('Question ' + (i + 1) + ': ' + q, opts.map((o, k) => [o, k]), k => { if (k === ans) right++; i++; if (i < qs.length) { later(step); return k === ans ? 'Correct.' : 'Wrong.'; } if (right >= 2) { onPass(); return say(G, 'I passed with ' + right + ' of ' + qs.length + ' right.', 'good'); } return say(G, 'I failed with ' + right + ' of ' + qs.length + ' right. I can try again next year.'); }, '📝'); };
    later(step); return '';
  };

  P.attic = (G, p) => {
    const spots = Y.shuffle(['Old trunk', 'Behind the chimney', 'Under the floorboard', 'Dusty wardrobe', 'Hat box', 'Rolled-up rug']);
    const prize = Y.int(0, 5);
    chain('The attic is dark. Search where?', spots.slice(0, 6).map((s, i) => [s, i]), i => { if (i === prize) { const items = Y.vals(Y.data.assets).filter(a => a.kind === 'heirloom'); const it = Y.pick(items); if (it) { const a = { uid: Y.int(1, 1e9), id: it.id, kind: 'heirloom', name: it.name, value: Math.round(Y.int(it.price[0], it.price[1]) * W(p)), cond: 70, bought: G.year }; p.assets.push(a); return say(G, 'My flashlight caught something in the ' + spots[i].toLowerCase() + ': ' + A(it.name.toLowerCase()) + ', worth about ' + Y.money(a.value) + '.', 'good'); } } return say(G, 'I found a dead moth, three buttons and a lot of dust in the ' + spots[i].toLowerCase() + '.'); }, '🔦');
    return '';
  };

  /* ================================================================== casino */
  const card = () => Y.int(1, 13), cv = c => c === 1 ? 11 : Math.min(10, c), cn = c => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }[c] || String(c));
  const total = h => { let t = h.reduce((s, c) => s + cv(c), 0), a = h.filter(c => c === 1).length; while (t > 21 && a--) t -= 10; return t; };
  P.blackjack = (G, p, bet) => {
    const me = [card(), card()], dl = [card(), card()];
    const show = () => 'My cards: ' + me.map(cn).join(' ') + ' (' + total(me) + '). Dealer shows ' + cn(dl[0]) + '.';
    const finish = () => { while (total(dl) < 17) dl.push(card()); const a = total(me), b = total(dl); let win = a <= 21 && (b > 21 || a > b), push = a <= 21 && a === b; if (a === 21 && me.length === 2 && !push) win = true; const v = push ? 0 : win ? (a === 21 && me.length === 2 ? Math.round(bet * 1.5) : bet) : -bet; p.money += v; L.stat(G, p, 'casino'); return say(G, 'Blackjack: I had ' + a + ', the dealer had ' + b + '. ' + (push ? 'A push, my bet came back.' : win ? 'I won ' + Y.money(v) + '.' : 'I lost ' + Y.money(bet) + '.'), win ? 'good' : push ? '' : 'bad'); };
    const step = () => chain(show(), [['Hit', 'h'], ['Stand', 's']], v => { if (v === 's') return finish(); me.push(card()); if (total(me) > 21) { p.money -= bet; return say(G, 'I drew to ' + total(me) + ' and busted. Lost ' + Y.money(bet) + '.', 'bad'); } later(step); return 'I drew ' + cn(me[me.length - 1]) + '. Now ' + total(me) + '.'; }, '🃏');
    if (total(me) === 21) return finish();
    later(step); return '';
  };
  P.GAMES = {
    roulette: { name: 'Roulette', icon: '🎡', pick: [['Red (pays 1 to 1)', 'red'], ['Black (pays 1 to 1)', 'black'], ['Odd (pays 1 to 1)', 'odd'], ['Lucky 7 (pays 35 to 1)', 'seven']], play: (b, v) => { const n = Y.int(0, 36), red = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(n); const win = v === 'red' ? red && n : v === 'black' ? !red && n : v === 'odd' ? n % 2 === 1 : n === 7; return [win ? (v === 'seven' ? b * 35 : b) : -b, 'The ball landed on ' + n + (n ? (red ? ' red' : ' black') : ' green') + '.']; } },
    slots: { name: 'Slots', icon: '🎰', pick: [['Pull the lever', 1]], play: b => { const s = ['🍒', '🔔', '🍋', '⭐', '7️⃣'], r = [Y.pick(s), Y.pick(s), Y.pick(s)]; const three = r[0] === r[1] && r[1] === r[2], two = !three && (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]); const v = three ? (r[0] === '7️⃣' ? b * 50 : b * 10) : two ? Math.round(b * .5) : -b; return [two ? -Math.round(b * .5) : v, r.join(' ') + '.']; } },
    craps: { name: 'Craps', icon: '🎲', pick: [['Pass line', 'pass']], play: b => { const roll = () => Y.int(1, 6) + Y.int(1, 6); let r = roll(); if ([7, 11].includes(r)) return [b, 'I rolled a ' + r + ' right away.']; if ([2, 3, 12].includes(r)) return [-b, 'I rolled a ' + r + '. Craps.']; const pt = r; let k = 0; do { r = roll(); k++; } while (r !== pt && r !== 7 && k < 50); return [r === pt ? b : -b, 'My point was ' + pt + ' and I ' + (r === pt ? 'hit it.' : 'sevened out.')]; } },
    highlow: { name: 'High-low', icon: '🔼', pick: [['Next card is higher', 'hi'], ['Next card is lower', 'lo']], play: (b, v) => { const a = card(), c = card(); if (a === c) return [-b, 'Both cards were ' + cn(a) + '. The house wins ties.']; const win = v === 'hi' ? c > a : c < a; return [win ? b : -b, 'First ' + cn(a) + ', then ' + cn(c) + '.']; } },
    keno: { name: 'Keno', icon: '🔢', pick: [['Pick 5 numbers', 5]], play: b => { const mine = Y.shuffle([...Array(80).keys()].map(x => x + 1)).slice(0, 5), drawn = new Set(Y.shuffle([...Array(80).keys()].map(x => x + 1)).slice(0, 20)); const hits = mine.filter(x => drawn.has(x)).length; const pay = [0, 0, 0, 2, 15, 300][hits]; return [pay ? b * pay - b : -b, 'I matched ' + hits + ' of 5 numbers.']; } },
    sports: { name: 'Sports betting', icon: '🏟️', pick: [['Bet on the favorite (pays 0.5 to 1)', 'fav'], ['Bet on the underdog (pays 3 to 1)', 'dog']], play: (b, v) => { const favWins = Y.chance(.68); const win = v === 'fav' ? favWins : !favWins; return [win ? Math.round(v === 'fav' ? b * .5 : b * 3) : -b, (favWins ? 'The favorite won' : 'The underdog pulled it off') + '.']; } },
    shells: { name: 'Three-card shuffle', icon: '🥜', pick: [['Left', 0], ['Middle', 1], ['Right', 2]], play: (b, v) => { const q = Y.chance(.25) ? v : (v + Y.int(1, 2)) % 3; return [q === v ? b * 2 : -b, 'The queen was ' + ['left', 'in the middle', 'right'][q] + '.']; } }
  };
  P.bets = p => [100, 1000, 10000, 100000].map(x => Math.round(x * W(p))).filter(x => x <= Math.max(p.money, 100));
  P.casinoRows = (G, p) => {
    const out = [{ note: 'Cash: ' + Y.money(p.money) + '. The house always has an edge here, as it does in real life.' }];
    out.push({ icon: '🃏', t: 'Blackjack', go: () => chain('Blackjack bet', P.bets(p).map(b => [Y.money(b), b]), b => { if (p.money < b) return 'I cannot cover that bet.'; P.blackjack(G, p, b); return ''; }, '🃏') });
    for (const k in P.GAMES) { const g = P.GAMES[k]; out.push({ icon: g.icon, t: g.name, go: () => chain(g.name + ' bet', P.bets(p).map(b => [Y.money(b), b]), b => { if (p.money < b) return 'I cannot cover that bet.'; later(() => chain(g.name, g.pick, v => { const [d, t] = g.play(b, v); p.money += d; L.stat(G, p, 'casino'); if (d > 0) L.stat(G, p, 'casino_wins'); if (p.money < 0) p.money = 0; return say(G, g.name + ': ' + t + ' ' + (d > 0 ? 'I won ' + Y.money(d) + '.' : d < 0 ? 'I lost ' + Y.money(-d) + '.' : 'I broke even.'), d > 0 ? 'good' : d < 0 ? 'bad' : ''); }, g.icon)); return ''; }, g.icon) }); }
    return out;
  };

  /* ===================================================== auctions and black market */
  const ITEMS = [
    ['The Duskfire opal', 'gem', 6], ['A crown said to belong to a forgotten island queen', 'royal', 6], ['A moon rock in a velvet box', 'space', 5], ['The first draft of a famous lost symphony', 'music', 5], ['A clockwork bird from 1790', 'antique', 5], ['A meteorite shaped like a heart', 'space', 4],
    ['A rocket designer\'s handwritten notebook', 'science', 4], ['A silent film reel nobody has seen', 'film', 4], ['A champion boxer\'s first gloves', 'sport', 3], ['A sunken ship\'s brass bell', 'antique', 3], ['A painter\'s unfinished self-portrait', 'art', 4], ['A jeweled music box', 'antique', 3],
    ['A record-breaking skateboard', 'sport', 2], ['A signed first edition of a cult novel', 'book', 2], ['A vintage arcade cabinet', 'retro', 2], ['A dinosaur tooth', 'fossil', 2], ['A ship captain\'s sextant', 'antique', 2], ['A rock star\'s smashed guitar', 'music', 2],
    ['A crystal ball that hums', 'odd', 1], ['A haunted porcelain doll', 'odd', 1], ['A box of love letters from 1912', 'antique', 1], ['A rubber duck signed by an astronaut', 'space', 1], ['A cursed pocket watch', 'odd', 1], ['A collection of 400 bottle caps', 'odd', 0],
    ['A tinfoil hat with a certificate of authenticity', 'odd', 0], ['A lucky horseshoe', 'odd', 0], ['A deck of hand-painted tarot cards', 'odd', 0], ['A wind-up toy robot', 'retro', 0]
  ];
  const TIER = [[50, 900], [1000, 9000], [10000, 90000], [100000, 900000], [1e6, 9e6], [1e7, 9e7], [5e7, 2e8]];
  P.lots = (G, p) => { p.auc = p.auc || {}; if (p.auc.year === G.year) return p.auc.lots; const lots = Y.shuffle(ITEMS).slice(0, 6).map(([name, type, t], i) => ({ i, name, type, est: Math.round(Y.int(TIER[t][0], TIER[t][1]) * W(p)), sold: false })); p.auc = { year: G.year, lots }; return lots; };
  P.bid = (G, p, lot) => {
    if (lot.sold) return 'That lot is already sold.';
    let price = Math.round(lot.est * (.5 + Y.R() * .3)), rival = lot.est * (.7 + Y.R() * .9);
    const step = () => chain(lot.name + ': current bid ' + Y.money(price), [['Raise to ' + Y.money(Math.round(price * 1.15)), 1], ['Drop out', 0]], v => {
      if (!v) { lot.sold = true; return say(G, 'I dropped out. Someone in a cape bought ' + lot.name.toLowerCase() + ' for ' + Y.money(price) + '.'); }
      price = Math.round(price * 1.15); if (p.money < price) { lot.sold = true; return 'I could not cover that bid. The auctioneer gave me a pitying look.'; }
      if (price > rival) { p.money -= price; lot.sold = true; p.items = p.items || []; p.items.push({ uid: Y.int(1, 1e9), name: lot.name, type: lot.type, paid: price, value: Math.round(lot.est * (.8 + Y.R() * .4)), year: G.year }); L.stat(G, p, 'auction_wins'); return say(G, 'Going, going, gone. I bought ' + lot.name.toLowerCase() + ' for ' + Y.money(price) + '.', 'good'); }
      later(step); return 'A rival in the back row raised again.';
    }, '🔨');
    later(step); return '';
  };
  P.storage = (G, p) => { const cost = Math.round(Y.int(200, 3000) * W(p)); if (!payN(G, p, cost)) return 'Storage units go for about ' + Y.money(cost) + '.'; const r = Y.R(); let t, v = 0; if (r < .45) { v = Math.round(cost * Y.R() * .6); t = 'The unit held a broken treadmill and a box of wedding photos of strangers.'; } else if (r < .85) { v = Math.round(cost * (1 + Y.R() * 2)); t = 'The unit held vintage furniture I flipped online.'; } else if (r < .98) { v = Math.round(cost * (5 + Y.R() * 20)); t = 'Behind a mattress was a safe full of old coins.'; } else { const it = Y.pick(ITEMS.filter(x => x[2] >= 3)); p.items = p.items || []; p.items.push({ uid: Y.int(1, 1e9), name: it[0], type: it[1], paid: cost, value: Math.round(Y.int(TIER[it[2]][0], TIER[it[2]][1]) * W(p)), year: G.year }); return say(G, 'Under a tarp in the unit was ' + it[0].toLowerCase() + '. I nearly fainted.', 'good'); } p.money += v; return say(G, t + ' I made ' + Y.money(v) + ' back on a ' + Y.money(cost) + ' unit.'); };
  P.sellItem = (G, p, it, how) => { p.items = p.items.filter(x => x !== it); if (how === 'museum') { p.hid.karma = cl(p.hid.karma + 10); p.fame = cl((p.fame || 0) + (it.value > 1e6 ? 6 : 1)); L.stat(G, p, 'museum_gifts'); return say(G, 'I gave ' + it.name.toLowerCase() + ' to the city museum. They put my name on a little brass plaque.', 'good'); } const mult = how === 'black' ? 1.25 + Y.R() * .5 : .85 + Y.R() * .3; const v = Math.round(it.value * mult); p.money += v; if (how === 'black' && Y.chance(.15)) { say(G, 'The police raided the warehouse where I sold ' + it.name.toLowerCase() + '.', 'bad'); Y.crime.arrest(G, p, 'fraud'); } return say(G, 'I sold ' + it.name.toLowerCase() + (how === 'black' ? ' to a buyer who wore sunglasses indoors' : ' at auction') + ' for ' + Y.money(v) + '.'); };
  P.dealerBuy = (G, p) => { const it = Y.pick(ITEMS.filter(x => x[2] >= 1 && x[2] <= 4)); const real = Y.chance(.7); const est = Math.round(Y.int(TIER[it[2]][0], TIER[it[2]][1]) * W(p)); const price = Math.round(est * (.35 + Y.R() * .3)); chain('A dealer offers ' + it[0].toLowerCase() + ' for ' + Y.money(price), [['Buy it', 1], ['Walk away', 0]], v => { if (!v) return 'I walked away. The dealer shrugged and lit a cigarette.'; if (!payN(G, p, price)) return 'I could not afford it.'; p.items = p.items || []; p.items.push({ uid: Y.int(1, 1e9), name: it[0] + (real ? '' : ' (fake)'), type: it[1], paid: price, value: real ? est : Math.round(est * .02), year: G.year, hot: 1 }); p.hid.karma = cl(p.hid.karma - 5); if (Y.chance(.1)) { Y.crime.arrest(G, p, 'fraud'); return 'The dealer was an undercover cop.'; } return say(G, 'I bought ' + it[0].toLowerCase() + ' out of a car trunk. ' + (real ? 'It looks real.' : 'Something about it looks off.')); }, '🕶️'); return ''; };
  P.itemsYear = (G, p) => { for (const it of p.items || []) it.value = Math.round(it.value * (1 + Y.gauss(.03, .08))); for (const it of (p.items || []).filter(x => x.hot)) if (Y.chance(.04)) { p.items = p.items.filter(x => x !== it); L.log(G, 'Police came to my door and took ' + it.name.toLowerCase() + '. It had been stolen.', 'bad'); } };
  P.marketRows = (G, p) => {
    const out = [{ sec: 'Auction house this year' }];
    for (const l of P.lots(G, p)) out.push({ icon: l.sold ? '✔️' : '🔨', t: l.name, sub: l.sold ? 'Sold' : 'Estimate ' + Y.money(l.est), off: l.sold, run: () => P.bid(G, p, l) });
    out.push({ icon: '📦', t: 'Bid on a storage unit', sub: 'Pay first, open later', run: () => P.storage(G, p) });
    out.push({ icon: '🕶️', t: 'Meet a black market dealer', sub: 'Cheap, risky, sometimes fake', run: () => P.dealerBuy(G, p) });
    const mine = p.items || [];
    out.push({ sec: 'My collection: ' + Y.money(mine.reduce((s, x) => s + x.value, 0)) });
    if (!mine.length) out.push({ note: 'Nothing yet.' });
    for (const it of mine) out.push({ icon: '🏺', t: it.name, sub: 'Worth about ' + Y.money(it.value) + ' · bought ' + it.year, go: () => chain(it.name, [['Sell at auction', 'auction'], ['Sell on the black market', 'black'], ['Donate to the museum', 'museum']], v => P.sellItem(G, p, it, v), '🏺') });
    return out;
  };

  /* ================================================================= landlord */
  const QUIRK = ['plays drums at night', 'keeps seven cats', 'is a quiet nurse', 'works from home and never leaves', 'brews kombucha in the bathtub', 'pays early every month', 'has a pet snake named Gregory', 'throws themed parties', 'is a retired librarian', 'fixes things without asking'];
  P.applicants = (G, p, a) => { a.apps = a.apps && a.apps.year === G.year ? a.apps : { year: G.year, list: [0, 1, 2].map(() => ({ name: L.name(Y.chance(.5) ? 'M' : 'F', p.country), credit: Y.int(450, 830), quirk: Y.pick(QUIRK), offer: Math.round(a.value * Y.int(4, 8) / 100) })) }; return a.apps.list; };
  P.lease = (G, p, a, ap) => { a.rented = true; a.tenant = { name: ap.name.first + ' ' + ap.name.last, credit: ap.credit, quirk: ap.quirk, happy: 70, since: G.year }; a.rent = ap.offer; L.stat(G, p, 'rentals'); return say(G, 'I rented the place to ' + a.tenant.name + ', who ' + ap.quirk + ', for ' + Y.money(a.rent) + ' a year.'); };
  P.tenantYear = (G, p) => {
    for (const a of (p.assets || []).filter(x => x.rented && x.tenant)) {
      const t = a.tenant, risk = (850 - t.credit) / 2000 + (a.cond < 50 ? .1 : 0);
      t.happy = cl(t.happy + (a.cond > 70 ? 3 : -6) + (a.amen || 0) * 2 + Y.int(-5, 5));
      if (Y.R() < risk) { a.owed = (a.owed || 0); L.log(G, t.name + ' paid the rent late, with a long story about a cousin.', 'bad'); p.money -= Math.round(a.rent * .5); }
      if (Y.R() < .08) { a.cond = cl(a.cond - Y.int(10, 30)); L.log(G, t.name + ' damaged the ' + Y.pick(['kitchen', 'bathroom', 'floors', 'front door']) + '. I found out from a neighbor.', 'bad'); }
      if (t.happy < 25 && Y.chance(.4)) { L.log(G, t.name + ' moved out and left a one-star review of me as a landlord.'); a.rented = false; a.tenant = null; }
    }
  };
  P.landlordRows = (G, p) => {
    const homes = (p.assets || []).filter(x => x.kind === 'house'); const out = [];
    if (!homes.length) return [{ note: 'Buy a house first, then rent it out here.' }];
    for (const a of homes) {
      out.push({ sec: a.name });
      if (a.tenant) out.push({ icon: '🧑', t: 'Tenant: ' + a.tenant.name, sub: 'Who ' + a.tenant.quirk + ' · credit ' + a.tenant.credit + ' · happiness', meter: a.tenant.happy },
        { icon: '💵', t: 'Rent: ' + Y.money(a.rent) + ' a year', go: () => chain('Change the rent', [['Lower it 10%', .9], ['Raise it 5%', 1.05], ['Raise it 20%', 1.2]], v => { a.rent = Math.round(a.rent * v); a.tenant.happy = cl(a.tenant.happy + (v < 1 ? 12 : v > 1.1 ? -25 : -6)); return 'I set the rent to ' + Y.money(a.rent) + '.'; }, '💵') },
        { icon: '🛠️', t: 'Add an amenity', sub: 'Tenants like it, and pay for it', go: () => chain('Amenity', [['New appliances', [8000, 'new appliances']], ['A washer and dryer', [3000, 'a washer and dryer']], ['A hot tub', [15000, 'a hot tub']], ['Smart locks', [1500, 'smart locks']]], ([c, n]) => { if (!payN(G, p, c * W(p))) return 'That costs ' + Y.money(c * W(p)) + '.'; a.amen = (a.amen || 0) + 1; a.value = Math.round(a.value + c * W(p) * .8); a.rent = Math.round(a.rent * 1.05); a.tenant.happy = cl(a.tenant.happy + 10); return 'I added ' + n + '. My tenant sent a thank-you emoji.'; }, '🛠️') },
        { icon: '🚪', t: 'Evict ' + a.tenant.name, danger: true, run: () => { const n = a.tenant.name; a.tenant = null; a.rented = false; p.hid.karma = cl(p.hid.karma - 5); if (Y.chance(.3)) { p.money -= Math.round(5000 * W(p)); return say(G, n + ' fought the eviction in court. I won, but the lawyer cost me.'); } return say(G, 'I evicted ' + n + '.'); } });
      else { out.push({ note: a.rented ? 'Rented the simple way, no tenant on record.' : 'Empty. Pick a tenant:' }); if (!a.rented) for (const ap of P.applicants(G, p, a)) out.push({ icon: '📝', t: ap.name.first + ' ' + ap.name.last, sub: 'Credit ' + ap.credit + ', ' + ap.quirk + ', offers ' + Y.money(ap.offer) + ' a year', run: () => P.lease(G, p, a, ap) }); }
    }
    return out;
  };

  /* ============================================================== restaurant */
  const CUISINE = ['diner', 'pizzeria', 'taco shop', 'sushi bar', 'steakhouse', 'vegan café', 'noodle house', 'fine-dining spot', 'bakery', 'barbecue joint'];
  P.openRestaurant = (G, p, cuisine, tier) => {
    if (p.resto) return 'I already run a restaurant.';
    const cost = [60000, 250000, 1200000][tier] * W(p); if (!payN(G, p, cost)) return 'Opening a place like that takes about ' + Y.money(cost) + '.';
    p.resto = { name: Y.pick(['The ', '']) + Y.pick(['Golden', 'Rusty', 'Happy', 'Lucky', 'Hungry', 'Blue', 'Velvet', 'Little']) + ' ' + Y.pick(['Spoon', 'Fork', 'Lantern', 'Goat', 'Kettle', 'Pepper', 'Table', 'Oven']), cuisine, tier, chef: 40 + tier * 10, staff: 3 + tier * 3, price: 1, clean: 70, pop: 30, year: G.year, grade: 'B', stars: 0, last: 0 };
    L.stat(G, p, 'restaurants'); return say(G, 'I opened ' + p.resto.name + ', ' + A(cuisine) + '. My mom came on day one and tipped 40%.', 'good');
  };
  P.restoYear = (G, p) => {
    const r = p.resto; if (!r) return;
    r.clean = cl(r.clean - Y.int(3, 10)); r.pop = cl(Math.round(r.pop * .85 + r.chef * .2 + (r.ad === G.year - 1 ? 10 : 0) + Y.int(-6, 8) - (r.price - 1) * 8));
    if (Y.chance(.15)) { r.trend = G.year; r.pop = cl(r.pop + 15); L.log(G, 'Food trend: everyone suddenly wants ' + r.cuisine + ' food. My line went around the block.', 'good'); }
    const inspect = r.clean + Y.int(-15, 15); r.grade = inspect > 80 ? 'A' : inspect > 60 ? 'B' : inspect > 40 ? 'C' : 'F';
    if (r.grade === 'F') { r.pop = cl(r.pop - 20); L.log(G, 'The health inspector found a raccoon in the walk-in freezer. ' + r.name + ' got an F.', 'bad'); }
    if (r.chef > 75 && r.tier >= 1 && Y.chance(.15)) { r.stars = Math.min(3, r.stars + 1); r.pop = cl(r.pop + 20); L.log(G, 'A famous food guide gave ' + r.name + ' a star. The chef cried into the soup.', 'good'); }
    const rev = Math.round((r.pop / 100) * [180000, 900000, 4000000][r.tier] * r.price * W(p)), cost = Math.round((r.staff * 30000 + [40000, 200000, 900000][r.tier] * .5) * W(p));
    r.last = rev - cost; p.money += r.last; L.log(G, r.name + (r.last >= 0 ? ' made ' + Y.money(r.last) : ' lost ' + Y.money(-r.last)) + ' this year. Health grade: ' + r.grade + '.');
    if (r.pop < 8 && Y.chance(.5)) { L.log(G, r.name + ' had no customers left. I closed it and sold the ovens.', 'bad'); p.resto = null; }
  };
  P.restoRows = (G, p) => {
    const r = p.resto;
    if (!r) return [{ note: 'I do not own a restaurant.' }, ...CUISINE.map(c => ({ icon: '🍽️', t: 'Open ' + A(c), go: () => chain('How fancy?', [['Small and cheap', 0], ['Neighborhood favorite', 1], ['Upscale', 2]], t => P.openRestaurant(G, p, c, t), '🍽️') }))];
    return [{ icon: '🍽️', t: r.name, sub: Y.cap(r.cuisine) + ' · popularity', meter: r.pop }, { info: [['Health grade', r.grade], ['Guide stars', String(r.stars)], ['Chef skill', r.chef + '%'], ['Staff', String(r.staff)], ['Prices', ['Cheap', 'Fair', 'Pricey'][Math.round((r.price - .8) / .2)] || 'Fair'], ['Last year', (r.last >= 0 ? '+' : '') + Y.money(r.last)]] },
      { sec: 'Run it' },
      { icon: '👨‍🍳', t: 'Hire a better head chef', run: () => { const c = 60000 * W(p); if (!payN(G, p, c)) return 'A good chef costs ' + Y.money(c) + '.'; r.chef = cl(r.chef + Y.int(8, 20)); return 'I poached a chef from a rival. They brought their own knives and an ego.'; } },
      { icon: '🧽', t: 'Deep clean the kitchen', run: () => { if (!payN(G, p, 5000 * W(p))) return 'I cannot afford the cleaners.'; r.clean = 95; return 'Everything sparkles. Even the raccoon left.'; } },
      { icon: '📣', t: 'Run an ad campaign', run: () => { if (!payN(G, p, 20000 * W(p))) return 'Ads cost ' + Y.money(20000 * W(p)) + '.'; r.ad = G.year; r.pop = cl(r.pop + 6); return 'Billboards went up all over town with my face next to a burger.'; } },
      { icon: '💲', t: 'Change prices', go: () => chain('Prices', [['Cheap', .8], ['Fair', 1], ['Pricey', 1.2]], v => { r.price = v; return 'New menu prices are up.'; }, '💲') },
      { icon: '👥', t: 'Hire or let go of staff', go: () => chain('Staff', [['Hire two more', 2], ['Let two go', -2]], v => { r.staff = Math.max(1, r.staff + v); r.pop = cl(r.pop + (v > 0 ? 3 : -4)); return v > 0 ? 'Two new servers started. One already dropped a tray.' : 'I let two people go. The kitchen got quieter and slower.'; }, '👥') },
      { icon: '🏷️', t: 'Sell the restaurant', danger: true, run: () => { const v = Math.round(Math.max(0, r.last) * 3 + [50000, 200000, 900000][r.tier] * W(p) * (r.pop / 60)); p.money += v; p.resto = null; return say(G, 'I sold ' + r.name + ' for ' + Y.money(v) + '.'); } }];
  };

  /* ===================================================================== zoo */
  const ANIMALS = [['Meerkat', 4000, 1], ['Penguin', 12000, 2], ['Flamingo', 6000, 1], ['Zebra', 15000, 2], ['Giraffe', 60000, 4], ['Lion', 70000, 5], ['Tiger', 80000, 5], ['Elephant', 200000, 6], ['Gorilla', 150000, 5], ['Red panda', 30000, 4], ['Hippo', 90000, 4], ['Komodo dragon', 50000, 3], ['Sloth', 10000, 2], ['Polar bear', 180000, 6], ['Capybara', 5000, 2]];
  P.zooRows = (G, p) => {
    const z = p.zoo;
    if (!z) return [{ note: 'A zoo needs land, staff and patience.' }, { icon: '🦒', t: 'Open a zoo', sub: 'About ' + Y.money(500000 * W(p)), run: () => { if (L.age(p) < 21) return 'I am too young to run a zoo.'; if (!payN(G, p, 500000 * W(p))) return 'Opening a zoo costs about ' + Y.money(500000 * W(p)) + '.'; p.zoo = { name: Y.pick(['Wild', 'Sunny', 'Roaring', 'Hidden', 'Green']) + ' ' + Y.pick(['Acres', 'Kingdom', 'Hollow', 'Park', 'Valley']) + ' Zoo', animals: {}, keepers: 2, price: 20, pop: 30, last: 0 }; L.stat(G, p, 'zoos'); return say(G, 'I opened ' + p.zoo.name + '. The first visitor was a man looking for the bathroom.', 'good'); } }];
    const list = Object.entries(z.animals);
    return [{ icon: '🦒', t: z.name, sub: Y.plural(list.reduce((s, [, n]) => s + n, 0), 'animal') + ' · popularity', meter: z.pop }, { info: [['Keepers', String(z.keepers)], ['Ticket', Y.money(z.price * W(p))], ['Last year', (z.last >= 0 ? '+' : '') + Y.money(z.last)]] },
      { sec: 'Animals' }, ...(list.length ? list.map(([k, n]) => ({ icon: '🐾', t: k + ' × ' + n })) : [{ note: 'No animals yet. A zoo with no animals is just a parking lot.' }]),
      { icon: '🛒', t: 'Buy an animal', go: () => chain('Buy an animal', ANIMALS.map(([n, c]) => [n + ' (' + Y.money(c * W(p)) + ')', n]), n => { const [, c] = ANIMALS.find(x => x[0] === n); if (!payN(G, p, c * W(p))) return 'I cannot afford a ' + n.toLowerCase() + '.'; z.animals[n] = (z.animals[n] || 0) + 1; z.pop = cl(z.pop + 4); return 'A ' + n.toLowerCase() + ' arrived in a crate and immediately judged me.'; }, '🛒') },
      { icon: '🧑‍🌾', t: 'Hire a keeper', run: () => { if (!payN(G, p, 35000 * W(p))) return 'A keeper costs ' + Y.money(35000 * W(p)) + ' a year.'; z.keepers++; return 'I hired a keeper who talks to the penguins like coworkers.'; } },
      { icon: '🎟️', t: 'Change the ticket price', go: () => chain('Ticket price', [['$10', 10], ['$20', 20], ['$35', 35], ['$60', 60]], v => { z.price = v; return 'Tickets now cost ' + Y.money(v * W(p)) + '.'; }, '🎟️') },
      { icon: '🏷️', t: 'Sell the zoo', danger: true, run: () => { const v = Math.round((400000 + list.reduce((s, [k, n]) => s + n * ANIMALS.find(x => x[0] === k)[1], 0)) * W(p) * .7); p.money += v; p.zoo = null; return say(G, 'I sold the zoo for ' + Y.money(v) + '. I visit the elephants on weekends.'); } }];
  };
  P.zooYear = (G, p) => {
    const z = p.zoo; if (!z) return; const n = Object.values(z.animals).reduce((s, x) => s + x, 0), stars = Object.keys(z.animals).reduce((s, k) => s + ANIMALS.find(x => x[0] === k)[2] * z.animals[k], 0);
    z.pop = cl(Math.round(z.pop * .8 + Math.min(40, stars * 1.5) + Y.int(-5, 5) - Math.max(0, n - z.keepers * 6) * 2 - (z.price > 35 ? 8 : 0)));
    const visitors = Math.round(z.pop * 3000 * (40 / (z.price + 20)));
    z.last = Math.round((visitors * z.price - z.keepers * 35000 - n * 3000) * W(p)); p.money += z.last;
    L.log(G, z.name + ' had ' + visitors.toLocaleString('en-US') + ' visitors and ' + (z.last >= 0 ? 'made ' + Y.money(z.last) : 'lost ' + Y.money(-z.last)) + '.');
    for (const k in z.animals) { if (Y.chance(.12)) { z.animals[k]++; L.log(G, 'A baby ' + k.toLowerCase() + ' was born at the zoo. Attendance spiked.', 'good'); z.pop = cl(z.pop + 5); } if (Y.chance(.04)) { z.animals[k]--; if (!z.animals[k]) delete z.animals[k]; L.log(G, 'One of our ' + k.toLowerCase() + 's died of old age. The keepers held a small service.', 'bad'); } }
    if (n && z.keepers * 6 < n && Y.chance(.15)) { L.log(G, 'An animal escaped from ' + z.name + ' and was found eating a parked car\'s windshield wipers.', 'bad'); z.pop = cl(z.pop - 10); }
  };

  /* ================================================================== commune */
  const DOCTRINE = [['Back to the land', 'We grow our own food and distrust zippers.'], ['The stars will tell us', 'We read the night sky for instructions.'], ['Radical kindness', 'We hug strangers whether they want it or not.'], ['Wealth of the spirit', 'Members give everything to the group. Mostly to me.'], ['The great silence', 'We speak only on Tuesdays.']];
  P.communeRows = (G, p) => {
    const c = p.commune;
    if (!c) return [{ note: 'A commune needs land, a big idea and followers.' }, ...DOCTRINE.map(([n, d]) => ({ icon: '🕯️', t: 'Found a commune: ' + n, sub: d, run: () => { if (L.age(p) < 21) return 'Nobody follows a kid.'; if (!payN(G, p, 100000 * W(p))) return 'Land costs about ' + Y.money(100000 * W(p)) + '.'; p.commune = { name: Y.pick(['The Open Gate', 'Morning Field', 'The Quiet Circle', 'Harmony Ridge', 'The Long Table']), doctrine: n, members: 3, image: 60, loyalty: 60, built: [], last: 0 }; L.stat(G, p, 'communes'); return say(G, 'I founded ' + p.commune.name + ' on a patch of land with one well and a lot of hope.', 'good'); } }))];
    return [{ icon: '🕯️', t: c.name, sub: c.doctrine + ' · ' + Y.plural(c.members, 'member') }, { info: [['Public image', c.image + '%'], ['Loyalty', c.loyalty + '%'], ['Buildings', c.built.join(', ') || 'None'], ['Donations last year', Y.money(c.last)]] },
      { sec: 'Lead' },
      { icon: '📢', t: 'Recruit in town', run: () => { if (yr(c, G, 'rec', 2)) return 'I have handed out enough flyers this year.'; const n = Math.round(Y.int(0, 6) * (c.image / 60)); c.members += n; if (Y.chance(.15)) { c.image = cl(c.image - 10); return 'A local reporter wrote a story calling us "a little odd". ' + (n ? n + ' people joined anyway.' : ''); } return n ? n + ' new people joined after my speech at the farmers market.' : 'Nobody joined. A pigeon followed me home, though.'; } },
      { icon: '🏗️', t: 'Build something', go: () => chain('Build', [['A meeting hall', ['meeting hall', 40000]], ['A big garden', ['garden', 10000]], ['A school', ['school', 80000]], ['A healing spa', ['spa', 60000]]], ([n, cost]) => { if (c.built.includes(n)) return 'We already have a ' + n + '.'; if (!payN(G, p, cost * W(p))) return 'That costs ' + Y.money(cost * W(p)) + '.'; c.built.push(n); c.loyalty = cl(c.loyalty + 8); c.image = cl(c.image + 4); return 'We built a ' + n + ' with our own hands and some hired contractors.'; }, '🏗️') },
      { icon: '📜', t: 'Teach the doctrine', run: () => { c.loyalty = cl(c.loyalty + Y.int(4, 10)); return 'I gave a three-hour talk under a tree. Nobody left, mostly out of politeness.'; } },
      { icon: '💸', t: 'Ask members for donations', run: () => { if (yr(c, G, 'don')) return 'I already passed the basket this year.'; const v = Math.round(c.members * Y.int(500, 4000) * W(p)); p.money += v; c.loyalty = cl(c.loyalty - 8); c.image = cl(c.image - 3); return 'Members gave ' + Y.money(v) + '. Some gave their cars.'; } },
      { icon: '✨', t: 'Rebrand to look normal', run: () => { if (!payN(G, p, 20000 * W(p))) return 'A rebrand costs money.'; c.image = cl(c.image + 15); return 'We hired a design firm. We are now a "wellness collective".'; } },
      { icon: '🚪', t: 'Step down as leader', danger: true, run: () => { const n = c.name; p.commune = null; return say(G, 'I stepped down from ' + n + '. They voted in someone who promised more snacks.'); } }];
  };
  P.communeYear = (G, p) => {
    const c = p.commune; if (!c) return;
    c.members = Math.max(0, c.members + Math.round((c.loyalty - 50) / 15) + Y.int(-1, 2)); c.last = Math.round(c.members * Y.int(200, 1500) * W(p)); p.money += c.last;
    if (c.image < 25 && Y.chance(.25)) { L.log(G, 'Police raided ' + c.name + ' after complaints from neighbors. They found mostly kale.', 'bad'); if (Y.chance(.3)) Y.crime.arrest(G, p, 'fraud'); c.members = Math.round(c.members * .6); }
    if (!c.members) { L.log(G, 'The last member left ' + c.name + '. It was just me and the garden.', 'bad'); p.commune = null; }
  };

  /* ================================================================= vampires */
  P.turnVampire = (G, p) => { p.vamp = { since: G.year, look: L.age(p), hunger: 20, council: 40, familiar: null, kids: [] }; L.flag(G, p, 'vampire'); return say(G, 'I am a vampire now. I stopped aging at ' + L.age(p) + ' and started wearing a lot of sunscreen.', 'bad'); };
  P.hunt = (G, p, how) => {
    const v = p.vamp; if (!v) return '';
    if (yr(v, G, 'hunt', 3)) return 'I have fed enough this year.';
    if (how === 'bank') { if (!payN(G, p, 3000 * W(p))) return 'The blood bank wants ' + Y.money(3000 * W(p)) + '.'; v.hunger = cl(v.hunger - 40, 0, 100); v.council = cl(v.council + 2); return 'I bought blood bags from a nervous night clerk. Discreet and boring.'; }
    const risk = how === 'alley' ? .2 : .12;
    if (Y.chance(risk)) { v.council = cl(v.council - 12); L.log(G, 'Someone saw me feeding and posted a blurry video. The council was furious.', 'bad'); if (Y.chance(.3)) { Y.crime.arrest(G, p, 'assault'); return 'The police picked me up for the attack.'; } return 'I was spotted. I fled across three rooftops.'; }
    v.hunger = cl(v.hunger - 50, 0, 100); p.stats.health = cl(p.stats.health + 10); p.hid.karma = cl(p.hid.karma - 4); L.stat(G, p, 'feedings');
    return how === 'alley' ? 'I waited in an alley and fed on a mugger who picked the wrong target. He will wake up with a headache.' : 'I met an adult stranger at a goth club, took a little blood and left them with a pleasant fuzzy memory.';
  };
  P.vampRows = (G, p) => {
    const v = p.vamp;
    if (!v) return [{ note: 'Vampires never age, but they do get hungry.' }, { icon: '🦇', t: 'Let a vampire turn me', sub: 'From age 18. There is no going back.', danger: true, off: L.age(p) < 18, run: () => P.turnVampire(G, p) }];
    const out = [{ icon: '🦇', t: 'Vampire since ' + v.since, sub: 'Looks ' + v.look + ' forever · hunger', meter: v.hunger }, { info: [['Standing with the council', v.council + '%'], ['Familiar', v.familiar || 'None'], ['Vampires I made', String(v.kids.length)]] }, { sec: 'Feed' },
      { icon: '🌃', t: 'Hunt in a dark alley', run: () => P.hunt(G, p, 'alley') }, { icon: '🎶', t: 'Feed at a goth club', run: () => P.hunt(G, p, 'club') }, { icon: '🩸', t: 'Buy from the blood bank', run: () => P.hunt(G, p, 'bank') }, { sec: 'Unlife' },
      { icon: '🐈‍⬛', t: v.familiar ? 'Release my familiar' : 'Bind a familiar', run: () => { if (v.familiar) { const f = v.familiar; v.familiar = null; return 'I set ' + f + ' free. It did not look back.'; } v.familiar = Y.pick(['a crow named Ledger', 'a black cat named Velvet', 'a rat named Duke', 'a bat named Thimble', 'an owl named Professor']); return 'I bound ' + v.familiar + ' to me. It brings me news and dead mice.'; } },
      { icon: '⚰️', t: 'Rest in my coffin for a while', run: () => { p.stats.health = cl(p.stats.health + 15); p.stats.happy = cl(p.stats.happy + 5); return 'I slept in a coffin for a month. Best sleep I have had in a century.'; } },
      { icon: '🏛️', t: 'Attend the vampire council', run: () => { if (yr(v, G, 'council')) return 'The council only meets once a year.'; if (Y.chance(.5 + v.council / 200)) { v.council = cl(v.council + 10); return 'The council praised my discretion. An ancient one nodded at me, which is a big deal.'; } v.council = cl(v.council - 8); return 'I fell asleep during a four-hour speech about cape etiquette. Bad look.'; } }];
    const adults = L.relsOf(G, p).filter(q => q.alive && L.age(q) >= 18 && !q.vamp && ['friend', 'bestfriend', 'spouse', 'partner'].includes(L.relType(G, p, q))).slice(0, 4);
    for (const q of adults) out.push({ icon: '🧛', t: 'Offer to turn ' + pn(G, q), danger: true, run: () => { if (Y.chance(.5)) { q.vamp = { since: G.year, look: L.age(q) }; v.kids.push(q.id); L.flag(G, p, 'sire'); return say(G, pn(G, q) + ' said yes. Now we will both outlive everyone we know.', 'bad'); } L.addRel(G, p, q, -25); return pn(G, q) + ' said no and now keeps garlic by the door.'; } });
    return out;
  };
  P.vampYear = (G, p) => {
    const v = p.vamp; if (!v) return;
    v.hunger = cl(v.hunger + Y.int(15, 30));
    p.stats.health = cl(Math.max(p.stats.health, 60)); p.stats.looks = cl(Math.max(p.stats.looks, 55));
    if (v.hunger >= 100) { p.stats.health = cl(p.stats.health - 40); L.log(G, 'I went too long without feeding and nearly withered away.', 'bad'); }
    if (v.council < 10 && Y.chance(.25)) { L.kill(G, p, 'a stake through the heart, ordered by the vampire council'); return; }
    if (Y.chance(.015 + (L.age(p) >= 110 ? .4 : 0))) { L.kill(G, p, L.age(p) >= 110 ? 'walking into the sunrise after a century of nights' : 'forgetting to close the curtains at sunrise'); }
  };

  /* ========================================================= outdoors and luxury */
  const FISH = [['bluegill', .2, 1], ['bass', .5, 5], ['trout', .4, 4], ['catfish', 1, 20], ['salmon', 2, 15], ['pike', 1, 12], ['carp', 1, 25], ['an old boot', 0, 0], ['sturgeon', 10, 80]];
  P.outdoorRows = (G, p) => [
    { icon: '🏕️', t: 'Go camping', age: 6, run: () => { const r = Y.R(); p.stats.happy = cl(p.stats.happy + 6); if (r < .1) { p.stats.health = cl(p.stats.health - 12); return say(G, 'A raccoon stole our food and I slept on a root. Still had fun.'); } if (r < .15) return say(G, 'A bear walked through camp at 3 a.m. We played dead. So did the bear, eventually.'); return say(G, Y.pick(['I roasted marshmallows and told a ghost story that scared me more than anyone.', 'I watched the stars until I forgot about my phone.', 'I set up a tent in the dark and woke up on a slope.'])); } },
    { icon: '🥾', t: 'Go on a hike', age: 6, go: () => chain('Which trail?', [['Easy loop', 1], ['Mountain trail', 2], ['Brutal summit', 3]], d => { p.stats.health = cl(p.stats.health + d * 2); if (Y.chance(.05 * d)) { p.stats.health = cl(p.stats.health - 20); return say(G, 'I slipped on loose rocks and limped down with a twisted ankle.', 'bad'); } if (d === 3) L.stat(G, p, 'summits'); return say(G, ['I strolled the loop and saw a deer.', 'The views from the ridge were worth every complaint.', 'I made the summit and screamed my own name into the valley.'][d - 1], 'good'); }, '🥾') },
    { icon: '🎣', t: 'Go fishing', age: 5, run: () => { const f = Y.wpick(FISH, x => x[0] === 'sturgeon' ? .3 : x[0] === 'an old boot' ? 1.5 : 3); const lb = f[1] ? +(f[1] + Y.R() * (f[2] - f[1])).toFixed(1) : 0; p.fish = p.fish || {}; const best = p.fish[f[0]] || 0; if (lb > best) p.fish[f[0]] = lb; L.stat(G, p, 'fish_caught'); return say(G, lb ? 'I caught a ' + lb + ' lb ' + f[0] + (lb > best && best ? ', a new personal record' : '') + '.' : 'I reeled in ' + f[0] + '. Classic.'); } },
    { icon: '🚙', t: 'Go off-roading', age: 16, if: 'licence:driver', run: () => { if (Y.chance(.12)) { p.stats.health = cl(p.stats.health - 18); return say(G, 'I flipped the truck in a mud pit. I crawled out laughing, then crying.', 'bad'); } p.stats.happy = cl(p.stats.happy + 7); return say(G, 'I tore through mud trails until the truck was more brown than red.'); } }
  ];
  const SOCIETIES = [['The Owl and Key', 'old money and older secrets'], ['The Gilded Compass', 'explorers and investors'], ['The Order of the Quiet Bell', 'judges, bankers and one magician']];
  P.luxuryRows = (G, p) => {
    const nw = L.netWorth(G, p), out = [];
    out.push({ note: 'Net worth: ' + Y.money(nw) + '. Most of this opens at a million.' });
    for (const [n, d] of SOCIETIES) out.push({ icon: '🗝️', t: p.society === n ? 'Member of ' + n : 'Seek an invitation to ' + n, sub: d, off: p.society === n, run: () => { if (nw < 5e6 * W(p) && (p.fame || 0) < 60) return n + ' does not know I exist yet.'; if (p.society) return 'I already belong to ' + p.society + '.'; if (Y.chance(.5)) { p.society = n; L.stat(G, p, 'societies'); return say(G, 'A sealed envelope arrived. I was blindfolded, driven somewhere, and sworn into ' + n + '.', 'good'); } return 'They sent a polite letter saying "not yet".'; } });
    if (p.society) out.push({ icon: '🤝', t: 'Call in a favor from ' + p.society, run: () => { if (yr(p, G, 'favor')) return 'I already asked for a favor this year.'; const r = Y.pick(['tip', 'job', 'pardon']); if (r === 'tip') { const v = Math.round(L.netWorth(G, p) * .05); p.money += v; return 'A member gave me a stock tip. I made ' + Y.money(v) + '.'; } if (r === 'job' && p.job) { p.job.perf = cl(p.job.perf + 20); return 'A member put in a word with my boss.'; } return 'A member made a parking ticket disappear. Small, but impressive.'; } });
    out.push({ icon: '🏝️', t: 'Buy a private island', sub: 'From ' + Y.money(8e6 * W(p)), run: () => { const cost = Y.int(8e6, 60e6) * W(p); if (p.money < cost) return 'The island realtor stopped returning my calls when I said my budget.'; p.money -= cost; p.assets.push({ uid: Y.int(1, 1e9), id: 'island', kind: 'house', name: Y.pick(['Coral', 'Pelican', 'Moonrise', 'Turtle', 'Saltwind']) + ' Island', value: Math.round(cost), cond: 90, bought: G.year }); L.stat(G, p, 'islands'); return say(G, 'I bought my own island for ' + Y.money(cost) + '. I named a palm tree after myself.', 'good'); } });
    out.push({ icon: '🥂', t: 'Go to a VIP gala', run: () => { if (nw < 1e6 * W(p) && (p.fame || 0) < 40) return 'The bouncer laughed at my name on no list.'; if (!payN(G, p, 25000 * W(p))) return 'A ticket costs ' + Y.money(25000 * W(p)) + '.'; p.fame = cl((p.fame || 0) + 2); p.stats.happy = cl(p.stats.happy + 5); return say(G, Y.pick(['I sipped sparkling water next to a minister, a pop star and a man who owns a country.', 'I bid on a charity painting by accident and now own it.', 'I gave a speech by mistake. People clapped.'])); } });
    return out;
  };

  /* ================================================================ cliques */
  P.CLIQUES = ['Jocks', 'Brainiacs', 'Theater kids', 'Band kids', 'Gamers', 'Goths', 'Skaters', 'Artsy kids', 'Popular kids', 'Troublemakers', 'Nerds', 'Hipsters', 'Floaters', 'Loners'];
  P.cliqueRows = (G, p) => {
    const s = p.school; if (!s || L.age(p) < 11) return [];
    return [{ icon: '👯', t: s.clique ? 'Clique: ' + s.clique : 'Join a clique', sub: s.clique ? 'Tap to switch' : 'Who I sit with at lunch', go: () => chain('Cliques', P.CLIQUES.map(c => [c, c]), c => { const ok = c === 'Popular kids' ? p.stats.looks + Y.int(0, 40) > 70 : c === 'Brainiacs' ? p.stats.smarts + Y.int(0, 40) > 70 : c === 'Jocks' ? p.hid.athl + Y.int(0, 40) > 65 : Y.chance(.8); if (!ok) return 'The ' + c.toLowerCase() + ' did not let me sit with them.'; s.clique = c; p.stats.happy = cl(p.stats.happy + 5); if (c === 'Troublemakers') p.hid.karma = cl(p.hid.karma - 3); if (c === 'Brainiacs') p.stats.smarts = cl(p.stats.smarts + 2); return say(G, 'I started sitting with the ' + c.toLowerCase() + '.'); }, '👯') }];
  };

  /* =================================================== small actions in the base game */
  const love = [
    { t: 'Celebrity dating app', icon: '⭐', age: 18, run(G, p) { if ((p.fame || 0) < 30 && p.stats.looks < 80) return 'The app rejected my profile within seconds.'; if (L.spouse(G, p) || L.partner(G, p)) return 'I am already with someone.'; const q = Y.love.candidate(G, p); q.fame = Y.int(40, 90); q.money = Math.round(Y.int(1e6, 5e7) * W(p)); q.job = q.job || null; Y.love.startDating(G, p, q); return say(G, 'I matched with ' + pn(G, q) + ', who is famous in a way I pretended not to know.'); } },
    { t: 'Arranged marriage', icon: '💍', age: 18, run(G, p) { if (L.spouse(G, p)) return 'I am already married.'; const q = Y.love.candidate(G, p); L.setRel(G, p, q, 'partner', Y.int(20, 50)); Y.love.marry(G, p, q, {}); return say(G, 'My family arranged my marriage to ' + pn(G, q) + '. We met three days before the wedding.'); } },
    { t: 'Marriage counseling', icon: '🛋️', age: 18, run(G, p) { const q = L.spouse(G, p) || L.partner(G, p); if (!q) return 'I am not with anyone.'; if (!payN(G, p, 800 * W(p))) return 'Counseling costs money.'; if (Y.chance(.7)) { L.addRel(G, p, q, 15); return say(G, 'The counselor made us say three nice things about each other. It helped.'); } L.addRel(G, p, q, -10); return say(G, 'We fought in the counselor\'s parking lot.'); } },
    { t: 'Renew our vows', icon: '💒', age: 20, run(G, p) { const q = L.spouse(G, p); if (!q) return 'I am not married.'; if (!payN(G, p, 5000 * W(p))) return 'A vow renewal costs money.'; L.addRel(G, p, q, 20); p.stats.happy = cl(p.stats.happy + 8); return say(G, 'We renewed our vows on a beach. I cried. So did a seagull, probably.', 'good'); } },
    { t: 'Elope', icon: '🏃', age: 18, run(G, p) { const q = L.partner(G, p) || L.relsOf(G, p, 'fiance')[0]; if (!q) return 'I need a partner to elope with.'; Y.love.marry(G, p, q, {}); return say(G, 'We eloped to a drive-through chapel. The officiant was dressed as a rock star.', 'good'); } },
    { t: 'Start or stop birth control', icon: '💊', age: 18, run(G, p) { p.flags.bc = !p.flags.bc; return p.flags.bc ? 'I started birth control.' : 'I stopped birth control.'; } },
    { t: 'Get a paternity test', icon: '🧬', age: 18, run(G, p) { const kids = L.relsOf(G, p, 'child').filter(k => L.age(k) < 18); if (!kids.length) return 'I have no young kids to test.'; const k = kids[0]; if (Y.chance(.08)) { L.addRel(G, p, k, -5); return say(G, 'The test said ' + pn(G, k) + ' is not biologically mine. I sat in the car for an hour.', 'bad'); } return say(G, 'The test confirmed ' + pn(G, k) + ' is mine. Same nose, after all.'); } }
  ];
  const family = [
    { t: 'Get a vasectomy or tubes tied', icon: '✂️', age: 25, run(G, p) { if (p.flags.sterile) return 'Already done.'; p.flags.sterile = 1; p.hid.fert = 0; return say(G, 'I had the procedure. No more surprise babies.'); } },
    { t: 'Donate to a sperm or egg bank', icon: '🧪', age: 18, run(G, p) { if (Y.acts.once(G, p, 'donate')) return 'I already donated this year.'; const v = Math.round(Y.int(500, 8000) * W(p)); p.money += v; L.stat(G, p, 'donations_bio'); return say(G, 'I donated and got ' + Y.money(v) + '. Somewhere, someday, a kid will have my chin.'); } }
  ];
  const fun = [
    { t: 'Go on a cruise', icon: '🛳️', age: 6, run(G, p) { if (!payN(G, p, 4000 * W(p))) return 'A cruise costs about ' + Y.money(4000 * W(p)) + '.'; const r = Y.R(); if (r < .08) { p.stats.health = cl(p.stats.health - 10); return say(G, 'Half the ship got a stomach bug. I spent the cruise in my cabin.', 'bad'); } p.stats.happy = cl(p.stats.happy + 10); return say(G, Y.pick(['I ate at the buffet eleven times a day.', 'I won the ship\'s karaoke contest with a power ballad.', 'I saw dolphins from the deck at sunrise.']), 'good'); } },
    { t: 'Take a fantasy vacation', icon: '🏰', age: 18, run(G, p) { if (!payN(G, p, 40000 * W(p))) return 'A dream trip costs about ' + Y.money(40000 * W(p)) + '.'; p.stats.happy = cl(p.stats.happy + 18); L.stat(G, p, 'trips'); return say(G, Y.pick(['I slept in an ice hotel under the northern lights.', 'I took a hot-air balloon over ancient temples at dawn.', 'I spent a week in an underwater villa watching sharks from my bed.']), 'good'); } },
    { t: 'Throw a house party', icon: '🎉', age: 14, run(G, p) { if (Y.acts.once(G, p, 'hparty')) return 'One house party a year is plenty.'; const r = Y.R(); if (r < .15) { p.stats.happy = cl(p.stats.happy - 5); return say(G, 'Someone threw a couch off the balcony. The police shut it down.', 'bad'); } p.stats.happy = cl(p.stats.happy + 8); return say(G, 'My house party became the one people talk about for years.', 'good'); } },
    { t: 'Visit the zoo', icon: '🦁', age: 3, run(G, p) { p.stats.happy = cl(p.stats.happy + 4); return say(G, Y.pick(['A monkey threw something at me. I respect the commitment.', 'I stared at a sloth for an hour. We understood each other.', 'The penguins put on a show.'])); } },
    { t: 'Enter a sweepstakes', icon: '🎟️', age: 18, run(G, p) { if (Y.acts.once(G, p, 'sweep')) return 'I already entered this year.'; if (Y.chance(.01)) { const v = Math.round(Y.int(50000, 500000) * W(p)); p.money += v; return say(G, 'I won a sweepstakes! ' + Y.money(v) + ' and a lifetime supply of a cereal I do not like.', 'good'); } return 'I filled out a sweepstakes form. Nothing came of it but junk mail.'; } },
    { t: 'Take cooking lessons', icon: '🍳', age: 10, run(G, p) { if (!payN(G, p, 300 * W(p))) return 'Lessons cost money.'; p.skills = p.skills || {}; p.skills.cooking = cl((p.skills.cooking || 0) + Y.int(5, 10)); p.stats.happy = cl(p.stats.happy + 3); return say(G, 'I learned to make a sauce that is mostly butter and confidence.'); } }
  ];
  const health = [
    { t: 'Go to a support group', icon: '🫂', age: 16, run(G, p) { if (!(p.addict || []).length) return 'I do not have anything to work on there.'; if (Y.chance(.25)) { p.addict = []; return say(G, 'The group helped me stay clean. One day at a time.', 'good'); } p.stats.happy = cl(p.stats.happy + 4); return 'I shared my story. A stranger hugged me after.'; } },
    { t: 'Try hypnotherapy', icon: '🌀', age: 16, run(G, p) { if (!payN(G, p, 600 * W(p))) return 'Hypnotherapy costs money.'; if ((p.addict || []).length && Y.chance(.15)) { p.addict = []; return say(G, 'The hypnotist snapped his fingers and the craving was gone. I think.', 'good'); } return 'I went under, then woke up clucking like a chicken. No cure.'; } },
    { t: 'Check into a luxury rehab', icon: '🏨', age: 16, run(G, p) { if (!(p.addict || []).length) return 'I do not need rehab.'; if (!payN(G, p, 60000 * W(p))) return 'Luxury rehab costs ' + Y.money(60000 * W(p)) + '.'; if (Y.chance(.7)) { p.addict = []; return say(G, 'I got clean at a rehab with an ocean view and a horse therapist.', 'good'); } return 'I relapsed a week after leaving the beautiful rehab.'; } },
    { t: 'Get an eye exam', icon: '👓', age: 6, run(G, p) { const o = Y.faces.get(G, p); if (Y.chance(.3) && !o.glasses) { o.glasses = true; return say(G, 'The optometrist said I need glasses. I picked big round ones.'); } return 'My eyes are fine. I read the tiny bottom line just to show off.'; } }
  ];
  const misc = [
    { t: 'Emigrate illegally', icon: '🧳', age: 18, run(G, p) { const c = Y.pick(Object.keys(Y.data.countries).filter(x => x !== p.country)); if (Y.chance(.4)) { L.log(G, 'Border agents caught me trying to cross into ' + L.country(c).name + '.', 'bad'); Y.crime.arrest(G, p, 'fraud'); return 'I got caught at the border.'; } p.country = c; p.city = Y.pick(L.country(c).cities); L.flag(G, p, 'undocumented'); return say(G, 'I slipped into ' + L.country(c).name + ' in the back of a produce truck. A new life starts here, quietly.'); } },
    { t: 'Take the driving test', icon: '🚗', age: 16, if: '!licence:driver', run(G, p) { return P.quiz(G, p, 'driver', () => { p.lic = p.lic || {}; p.lic.driver = G.year; L.stat(G, p, 'licences'); }); } },
    { t: 'Take the boating test', icon: '⛵', age: 16, if: '!licence:boat', run(G, p) { return P.quiz(G, p, 'boat', () => { p.lic = p.lic || {}; p.lic.boat = G.year; }); } },
    { t: 'Take the pilot test', icon: '✈️', age: 17, if: '!licence:pilot', run(G, p) { return P.quiz(G, p, 'pilot', () => { p.lic = p.lic || {}; p.lic.pilot = G.year; }); } },
    { t: 'Search the attic', icon: '🔦', age: 6, run(G, p) { if (Y.acts.once(G, p, 'attic2')) return 'I already searched the attic this year.'; return P.attic(G, p); } },
    { t: 'Memory test', icon: '🧠', age: 6, run(G, p) { if (Y.acts.once(G, p, 'memory', 2)) return 'My brain needs a rest.'; return P.memory(G, p); } }
  ];
  P.extend = () => {
    Y.acts.love.push(...love); Y.acts.family.push(...family); Y.acts.fun.push(...fun); Y.acts.health.push(...health); Y.acts.misc.unshift(...misc);
  };

  /* Crimes and prison extras. */
  P.cyber = (G, p) => { if (p.stats.smarts < 55) return 'I do not know enough about computers to hack anything.'; const v = Math.round(Y.int(5000, 300000) * W(p)); if (Y.chance(.3)) { Y.crime.arrest(G, p, 'fraud'); return say(G, 'I tried to hack a bank. They traced me through my gaming handle.', 'bad'); } p.money += v; p.hid.karma = cl(p.hid.karma - 8); L.stat(G, p, 'hacks'); return say(G, 'I hacked a crypto exchange from my bedroom and moved ' + Y.money(v) + ' into my account.'); };
  P.embezzle = (G, p) => { if (!p.job) return 'I need a job to steal from it.'; const v = Math.round(L.salary(p) * (Y.R() * 2 + .5)); if (Y.chance(.25)) { Y.work.fire(G, p, 'embezzlement'); Y.crime.arrest(G, p, 'fraud'); return say(G, 'An auditor found the missing money. I was fired and arrested.', 'bad'); } p.money += v; p.hid.karma = cl(p.hid.karma - 8); L.stat(G, p, 'embezzled'); return say(G, 'I skimmed ' + Y.money(v) + ' from the company accounts. Nobody noticed. Yet.'); };
  P.hitman = (G, p, q) => { const cost = 50000 * W(p); if (p.money < cost) return 'A hitman costs about ' + Y.money(cost) + '.'; p.money -= cost; p.hid.karma = cl(p.hid.karma - 25); if (Y.chance(.25)) { Y.crime.arrest(G, p, 'murder'); return say(G, 'The hitman was an undercover detective. I am facing charges.', 'bad'); } if (Y.chance(.7)) { L.kill(G, q, 'an unsolved shooting', p); L.stat(G, p, 'murders'); return say(G, 'The hitman did the job. I will never talk about it.', 'bad'); } return say(G, 'The hitman took my money and disappeared. Can\'t exactly report it.'); };
  P.prisonRows = (G, p) => p.prison ? [
    { icon: '🧭', t: 'Escape (mini-game)', go: () => P.escape(G, p) },
    { icon: '🏀', t: 'Hang out in the yard', run: () => { const r = Y.R(); if (r < .15) { p.stats.health = cl(p.stats.health - 15); return say(G, 'A fight broke out over the basketball. I took an elbow to the face.', 'bad'); } p.stats.happy = cl(p.stats.happy + 3); return 'I played cards with a guy who claims he invented the hot dog.'; } },
    { icon: '🗣️', t: 'Talk to the warden', run: () => { if (Y.chance(.3)) { p.prison.good = (p.prison.good || 0) + 2; return 'The warden liked my attitude and noted it for my parole board.'; } return 'The warden told me to get out of his office.'; } },
    { icon: '✉️', t: 'Write letters home', run: () => { for (const q of L.relsOf(G, p).filter(q => ['mother', 'father', 'spouse', 'child'].includes(L.relType(G, p, q))).slice(0, 3)) L.addRel(G, p, q, 4); p.stats.happy = cl(p.stats.happy + 3); return 'I wrote letters home. My mom sent back a care package with cookies and socks.'; } },
    { icon: '💑', t: 'Request a conjugal visit', off: !L.spouse(G, p), run: () => { const q = L.spouse(G, p); if (!q) return 'I am not married.'; L.addRel(G, p, q, 8); p.stats.happy = cl(p.stats.happy + 8); return 'My spouse visited for a private afternoon. We talked about everything except the prison food.'; } }
  ] : [];

  /* Social and fame extras. */
  P.socialRows = (G, p) => [
    { icon: '🎮', t: 'Livestream for a few hours', run: () => { if (L.age(p) < 13) return 'Too young.'; const f = p.followers || 0; const v = Math.round(f * .01 * Y.R() * W(p)); p.money += v; return say(G, 'I streamed myself ' + Y.pick(['playing a horror game', 'cooking badly', 'reacting to old videos', 'building a model ship']) + '. ' + (v ? 'Viewers tipped ' + Y.money(v) + '.' : 'Three people watched. One was my aunt.')); } },
    { icon: '💳', t: 'Buy followers', run: () => { const c = 1000 * W(p); if (!payN(G, p, c)) return 'Fake followers cost money.'; const id = Object.keys(p.social || {})[0]; if (!id) return 'I need an account first.'; p.social[id].followers += Y.int(5000, 20000); if (Y.chance(.2)) { p.social[id].banned = G.year; return say(G, 'The platform caught my fake followers and suspended me.', 'bad'); } return 'I bought thousands of followers. They are all named Gary and have no photos.'; } },
    { icon: '😈', t: 'Troll someone famous', run: () => { if (Y.chance(.15)) { p.fame = cl((p.fame || 0) + 3); return 'The celebrity replied to me. I went semi-viral for being a jerk.'; } p.hid.karma = cl(p.hid.karma - 2); return 'I left a mean comment. Nobody cared, including me, after an hour.'; } }
  ];
  P.fameRows = (G, p) => [
    { icon: '📖', t: 'Write a memoir', run: () => { if (yr(p, G, 'memoir')) return 'One book a year.'; const v = Math.round((p.fame || 0) * Y.int(2000, 30000) * W(p)); p.money += v; L.stat(G, p, 'books'); return say(G, 'My memoir came out and sold ' + Y.money(v) + ' worth of copies. Half of it was true.'); } },
    { icon: '📸', t: 'Do a magazine photo shoot', run: () => { if (yr(p, G, 'shoot')) return 'One shoot a year is my limit.'; const v = Math.round((p.fame || 0) * 1500 * W(p)); p.money += v; p.stats.looks = cl(p.stats.looks + 1); return say(G, 'I posed for a magazine cover in a coat made of feathers. Paid ' + Y.money(v) + '.'); } }
  ];

  /* Yearly upkeep. */
  L.onYear(57, (G, p) => { P.itemsYear(G, p); P.tenantYear(G, p); P.restoYear(G, p); P.zooYear(G, p); P.communeYear(G, p); });
  L.onYear(89, (G, p) => P.vampYear(G, p));
  /* Vampires do not die of age. */
  const mort = L.mortality; L.mortality = q => q.vamp ? 0 : mort(q);
  P.extend();
})(Y);
