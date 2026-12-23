/* Money: pay, tax, living costs, loans, pensions and allowance. */
(function (Y) {
  const L = Y.life, M = Y.fin = {};
  M.tax = (G, p, gross) => { const t = L.country(p.country).tax || .25; return Math.round(gross <= 15000 ? gross * t * .4 : gross <= 100000 ? gross * t : gross * (t + .08)); };
  M.living = (G, p) => { const a = L.age(p); if (a < 18 || p.prison) return 0; const house = (p.assets || []).some(x => x.kind === 'house' && !x.rented); const base = 9000 * L.country(p.country).wage * (house ? .6 : 1); return Math.round(base * (L.partner(G, p) ? .8 : 1) + L.relsOf(G, p, 'child').filter(c => c.alive && L.age(c) < 18 && !c.adoptedOut).length * 3000 * L.country(p.country).wage); };
  /* What happens to the bank balance this year, as lines for the money page. */
  M.year = (G, p) => {
    const rows = []; const a = L.age(p);
    if (p.job) { const g = L.salary(p); rows.push(['Pay as ' + L.jobTitle(p), g]); rows.push(['Income tax', -M.tax(G, p, g)]); }
    if (p.part) { const g = Math.round((Y.data.parttime[p.part.id] || { pay: 10 }).pay * (p.part.hours || 15) * 50 * L.country(p.country).wage); rows.push(['Part-time job', g]); rows.push(['Tax on part-time pay', -M.tax(G, p, g) * .5]); }
    if (p.pension && !p.job) rows.push(['Pension', p.pension]);
    if (a >= 67 && !p.pension && L.country(p.country).pension) rows.push(['State pension', Math.round(9000 * L.country(p.country).wage)]);
    if (p.career && Y.careers && Y.careers.income) for (const r of Y.careers.income(G, p)) rows.push(r);
    const live = M.living(G, p); if (live) rows.push(['Living costs', -live]);
    for (const ln of p.loans || []) { const pay = Math.min(ln.left, ln.pay); if (pay > 0) rows.push(['Loan payment (' + ln.kind + ')', -pay]); }
    for (const as of p.assets || []) {
      if (as.alive === false) continue;
      if (as.rented) rows.push(['Rent from ' + as.name, Math.round(as.rent || as.value * .05)]);
      if (as.owed > 0) rows.push(['Mortgage on ' + as.name, -Math.min(as.owed, as.pay || as.owed)]);
      if (as.upkeep) rows.push(['Upkeep: ' + as.name, -Math.round(as.upkeep)]);
    }
    if (a < 18 && !p.prison) { const par = L.parents(G, p).find(x => x.alive && x.money > 2000); if (par && a >= 8 && Y.chance(.5)) rows.push(['Allowance from ' + par.first, Y.int(50, 400)]); }
    return rows.map(r => [r[0], Math.round(r[1])]);
  };
  L.onYear(45, (G, p) => {
    const rows = M.year(G, p); let net = 0; for (const [, v] of rows) net += v;
    p.money = Math.round(Y.num(p.money) + net); p.lastYear = rows;
    for (const ln of p.loans || []) { const pay = Math.min(ln.left, ln.pay); ln.left = Math.round((ln.left - pay) * (1 + ln.rate)); }
    p.loans = (p.loans || []).filter(l => l.left > 1); p.debt = (p.loans || []).reduce((s, l) => s + l.left, 0);
    for (const as of p.assets || []) if (as.owed > 0) { as.owed = Math.max(0, Math.round((as.owed - Math.min(as.owed, as.pay || as.owed)) * 1.04)); }
    if (p.money < -5000 && L.age(p) >= 18) { p.stats.happy = Y.clamp(p.stats.happy - 6); if (!p.flags.broke_warned || G.year - p.flags.broke_warned > 3) { L.log(G, 'I am ' + Y.money(-p.money) + ' in the red. The bank keeps calling.', 'bad'); L.flag(G, p, 'broke_warned'); } }
    if (p.money < -50000) M.bankrupt(G, p);
  });
  M.bankrupt = (G, p) => { const sold = (p.assets || []).filter(a => a.kind !== 'pet' && a.alive !== false); let got = 0; for (const a of sold) { got += Math.max(0, a.value - (a.owed || 0)) * .6; a.alive = false; } p.assets = (p.assets || []).filter(a => a.kind === 'pet'); p.money = Math.min(0, p.money + got) * .1; p.loans = []; p.debt = 0; L.stat(G, p, 'bankrupt'); L.log(G, 'I declared bankruptcy. The bank took everything I owned.', 'bad'); p.stats.happy = Y.clamp(p.stats.happy - 20); };
  M.loan = (G, p, amount) => { const max = Math.max(5000, (p.job ? L.salary(p) * 3 : 2000) + L.netWorth(G, p) * .5); if (amount > max) return 'The bank will lend me at most ' + Y.money(max) + '.'; if (L.age(p) < 18) return 'I am too young for a loan.'; p.money += amount; p.loans = p.loans || []; p.loans.push({ kind: 'personal', left: amount, rate: .09, pay: Math.round(amount / 5) }); p.debt = (p.debt || 0) + amount; L.log(G, 'I took out a ' + Y.money(amount) + ' loan.'); return 'The bank lent me ' + Y.money(amount) + '. I pay it back over about five years.'; };
  M.payOff = (G, p) => { let paid = 0; for (const ln of p.loans || []) { const x = Math.min(ln.left, Math.max(0, p.money)); p.money -= x; ln.left -= x; paid += x; } p.loans = (p.loans || []).filter(l => l.left > 1); p.debt = p.loans.reduce((s, l) => s + l.left, 0); return paid ? 'I paid off ' + Y.money(paid) + ' of my loans.' : 'I have nothing to pay with.'; };
})(Y);
/* Investing: an index fund, single stocks, crypto and bonds. Each year they move. */
(function (Y) {
  const L = Y.life, I = Y.invest = {};
  I.KINDS = { index: ['Index fund', '📈', .07, .16], stocks: ['Single stocks', '📊', .08, .32], crypto: ['Crypto', '🪙', .15, .85], bonds: ['Bonds', '🧾', .035, .03] };
  I.buy = (G, p, k, amt) => { if (L.age(p) < 18) return 'I am too young to invest.'; if (p.money < amt) return 'I do not have ' + Y.money(amt) + '.'; p.money -= amt; p.inv = p.inv || {}; p.inv[k] = Y.num(p.inv[k]) + amt; L.stat(G, p, 'invested', amt); L.log(G, 'I put ' + Y.money(amt) + ' into ' + I.KINDS[k][0].toLowerCase() + '.'); return 'Invested ' + Y.money(amt) + '.'; };
  I.sell = (G, p, k) => { const v = Math.round(Y.num((p.inv || {})[k])); if (!v) return 'I have nothing there.'; p.money += v; p.inv[k] = 0; L.log(G, 'I cashed out ' + Y.money(v) + ' from ' + I.KINDS[k][0].toLowerCase() + '.'); return 'Cashed out ' + Y.money(v) + '.'; };
  I.total = p => Y.vals(p.inv || {}).reduce((s, v) => s + Y.num(v), 0);
  L.onYear(46, (G, p) => { for (const k in p.inv || {}) { const v = p.inv[k]; if (!v) continue; const [n, , mu, sd] = I.KINDS[k] || [k, '', 0, 0]; let r = Y.gauss(mu, sd); if (k === 'crypto' && Y.chance(.08)) r = -.8; if (k === 'stocks' && Y.chance(.03)) r = -1; r = Math.max(-1, r); p.inv[k] = Math.max(0, Math.round(v * (1 + r))); if (Math.abs(r) > .3 && v > 1000) L.log(G, 'My ' + n.toLowerCase() + (r > 0 ? ' went up ' : ' dropped ') + Math.round(Math.abs(r) * 100) + '%.', r > 0 ? 'good' : 'bad'); } });
  const nw = L.netWorth; L.netWorth = (G, p) => nw(G, p) + Math.round(I.total(p));
})(Y);
