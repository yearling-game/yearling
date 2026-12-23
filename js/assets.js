/* Houses, cars, boats, jewelry, luxury things, heirlooms and pets. */
(function (Y) {
  const L = Y.life, A = Y.assets = {};
  let uid = 1; A.uid = G => 'a' + (G.nextAsset = (G.nextAsset || 1) + 1);

  /* The shop changes every year. kind: car | house | boat | jewelry | instrument | luxury */
  A.shop = (G, kind) => { G.shop = G.shop || {}; const key = kind + G.year; if (!G.shop[key]) { for (const k in G.shop) if (!k.endsWith(String(G.year))) delete G.shop[k]; G.shop[key] = Y.shuffle(Y.vals(Y.data.assets).filter(a => a.kind === kind && !a.hidden)).slice(0, 10).map(a => ({ type: a.id, price: Math.round(Y.int(a.price[0], a.price[1]) * L.country(L.me(G).country).wage / 100) * 100, cond: Y.int(a.used ? 30 : 85, 100), name: A.flavor(a) })); } return G.shop[key]; };
  A.flavor = a => a.names ? Y.pick(a.names) : a.name;

  A.buy = (G, p, item, how) => {
    const d = Y.data.assets[item.type]; if (!d) return 'That is not for sale any more.';
    if (L.age(p) < 18 && d.kind !== 'instrument') return 'I am too young to buy that.';
    if (d.lic && !(p.lic || {})[d.lic]) return 'I need a ' + d.lic + ' licence first.';
    let owed = 0, down = item.price;
    if (how === 'mortgage') { if (!p.job) return 'The bank will not give a mortgage without a job.'; down = Math.round(item.price * .2); owed = item.price - down; if (owed > L.salary(p) * 6) return 'The bank says the mortgage is too big for my pay.'; }
    if (how === 'finance') { down = Math.round(item.price * .1); owed = item.price - down; }
    if (p.money < down) return 'I cannot afford ' + Y.money(down) + '.';
    p.money -= down;
    const a = { uid: A.uid(G), type: item.type, kind: d.kind, name: item.name, value: item.price, paid: item.price, cond: item.cond, bought: G.year, owed, pay: owed ? Math.round(owed / (how === 'mortgage' ? 25 : 5)) : 0, upkeep: Math.round(item.price * (d.upkeep || 0)) };
    p.assets.push(a); G.shop[d.kind + G.year] = (G.shop[d.kind + G.year] || []).filter(x => x !== item);
    L.stat(G, p, 'bought_' + d.kind); L.log(G, 'I bought ' + A.an(a.name) + ' for ' + Y.money(item.price) + (owed ? ' with ' + (how === 'mortgage' ? 'a mortgage' : 'financing') : '') + '.');
    p.stats.happy = Y.clamp(p.stats.happy + (d.kind === 'house' ? 10 : 5));
    return 'It is mine.';
  };
  A.an = n => (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n;
  A.sell = (G, p, a) => { const d = Y.data.assets[a.type] || {}; const v = Math.round(a.value * (a.kind === 'house' ? 1 : .85)); const net = v - (a.owed || 0); p.money += net; p.assets = p.assets.filter(x => x !== a); if (a.kind === 'house') { const prof = v - a.paid - (a.reno || 0); L.stat(G, p, 'houses_sold'); if (prof > 0) L.stat(G, p, 'flip_profit', prof); } L.log(G, 'I sold my ' + a.name + ' for ' + Y.money(v) + (a.owed ? ' and paid off ' + Y.money(a.owed) + ' I still owed' : '') + '.'); void d; return 'Sold for ' + Y.money(v) + '.'; };
  A.renovate = (G, p, a) => { const cost = Math.round(a.value * .1); if (p.money < cost) return 'Renovating costs ' + Y.money(cost) + '.'; p.money -= cost; a.reno = (a.reno || 0) + cost; a.cond = Y.clamp(a.cond + Y.int(15, 35)); a.value = Math.round(a.value * (1 + Y.R() * .2)); return 'Fresh paint, new floors. It is worth ' + Y.money(a.value) + ' now.'; };
  A.repair = (G, p, a) => { const cost = Math.round(a.value * .08 + 200); if (p.money < cost) return 'The mechanic wants ' + Y.money(cost) + '.'; p.money -= cost; a.cond = Y.clamp(a.cond + Y.int(20, 45)); return 'Fixed. Condition is ' + a.cond + '%.'; };
  A.rentOut = (G, p, a) => { if (a.rented) { a.rented = false; return 'I moved back in. No more tenants.'; } a.rented = true; a.rent = Math.round(a.value * Y.int(4, 7) / 100); L.stat(G, p, 'rentals'); return 'I found tenants paying ' + Y.money(a.rent) + ' a year.'; };

  L.giveAsset = (G, p, type, ctx) => { const d = Y.data.assets[type]; if (!d) return; p.assets.push({ uid: A.uid(G), type, kind: d.kind, name: A.flavor(d), value: Y.int(d.price[0], d.price[1]), paid: 0, cond: Y.int(40, 100), bought: G.year, gift: 1 }); };

  /* Pets are owned things that also live and die. */
  L.givePet = A.adoptPet = (G, p, type, from) => {
    const d = Y.data.pets[type]; if (!d) return 'No such pet.';
    const cost = Math.round((from === 'shelter' ? d.price * .2 : d.price) * L.country(p.country).wage);
    if (from && p.money < cost) return 'That costs ' + Y.money(cost) + '.';
    if (from) p.money -= cost;
    const names = ['Biscuit', 'Waffles', 'Pickle', 'Noodle', 'Captain', 'Mochi', 'Pepper', 'Sir Reginald', 'Tofu', 'Juniper', 'Pretzel', 'Bean', 'Ziggy', 'Olive', 'Mango', 'Gravy', 'Duchess', 'Rocket'];
    const pet = { uid: A.uid(G), type, kind: 'pet', name: Y.pick(names), species: d.name, born: G.year - (from === 'shelter' ? Y.int(1, 6) : 0), health: Y.int(60, 100), happy: 70, crazy: Y.int(0, d.wild ? 100 : 40), rel: 60, value: 0, alive: true, life: d.life };
    p.assets.push(pet); L.stat(G, p, 'pets_owned'); L.stat(G, p, 'pet_' + type); if (d.exotic) L.stat(G, p, 'exotic_pets');
    L.log(G, 'I got ' + A.an(d.name.toLowerCase()) + ' and named it ' + pet.name + '.', 'good'); p.stats.happy = Y.clamp(p.stats.happy + 8);
    return 'Meet ' + pet.name + '.';
  };

  L.onYear(55, (G, p) => {
    for (const a of p.assets || []) {
      const d = Y.data.assets[a.type] || Y.data.pets[a.type] || {};
      if (a.kind === 'pet') {
        if (!a.alive) continue; const age = G.year - a.born; a.health = Y.clamp(a.health - (age > (a.life || 12) * .7 ? Y.int(3, 12) : Y.int(0, 3)));
        if (a.health <= 0 || age > (a.life || 12) + Y.int(0, 4) || Y.chance(.005)) { a.alive = false; a.died = G.year; L.log(G, 'My ' + a.species.toLowerCase() + ' ' + a.name + ' died at age ' + age + '.', 'bad'); p.stats.happy = Y.clamp(p.stats.happy - 10); }
        else if (a.crazy > 85 && Y.chance(.05)) { p.stats.health = Y.clamp(p.stats.health - Y.int(10, 40)); L.log(G, a.name + ' the ' + a.species.toLowerCase() + ' attacked me.', 'bad'); if (p.stats.health <= 0) L.kill(G, p, 'a pet attack'); }
        continue;
      }
      a.cond = Y.clamp(a.cond - Y.int(d.wear ? d.wear[0] : 1, d.wear ? d.wear[1] : 4));
      const grow = a.kind === 'house' ? Y.gauss(.035, .06) : a.kind === 'jewelry' || a.kind === 'heirloom' ? Y.gauss(.02, .05) : a.kind === 'luxury' ? Y.gauss(-.05, .03) : Y.gauss(-.12, .04);
      a.value = Math.max(50, Math.round(a.value * (1 + grow) * (a.cond < 30 ? .97 : 1)));
      if (a.kind === 'car' && a.cond < 25 && Y.chance(.15)) { L.log(G, 'My ' + a.name + ' broke down on the highway.', 'bad'); a.cond = Y.clamp(a.cond - 10); }
    }
    p.assets = (p.assets || []).filter(a => !(a.kind === 'pet' && !a.alive && G.year - a.died > 30));
  });
})(Y);
