/* Royal families: titles, respect, duties, succession and abdication. */
(function (Y) {
  const L = Y.life, R = Y.royal = {};
  R.title = (p, rank) => { const C = L.country(p.country); const t = (C.titles || ['Monarch', 'Heir', 'Royal']); return p.sex === 'M' ? (rank === 0 ? 'King' : rank === 1 ? 'Crown Prince' : 'Prince') : (rank === 0 ? 'Queen' : rank === 1 ? 'Crown Princess' : 'Princess'); };
  R.makeRoyal = (G, p, mom, dad) => {
    if (!L.country(p.country).royal) { const r = Y.keys(Y.data.countries).filter(c => Y.data.countries[c].royal); if (r.length) { p.country = Y.pick(r); p.city = Y.pick(L.country(p.country).cities); mom.country = dad.country = p.country; } }
    const ruler = Y.chance(.5) ? mom : dad; ruler.royal = { rank: 0, title: R.title(ruler, 0), respect: Y.int(40, 80) }; ruler.money = Math.round(Y.int(50, 800) * 1e6);
    const heirIsMe = !L.relsOf(G, p, 'sibling').length || Y.chance(.4);
    p.royal = { rank: heirIsMe ? 1 : 2, title: R.title(p, heirIsMe ? 1 : 2), respect: 50, house: 'House of ' + p.last };
    L.stat(G, p, 'royal');
  };
  R.crown = (G, p) => { p.royal.rank = 0; p.royal.title = R.title(p, 0); p.royal.since = G.year; L.log(G, 'I was crowned ' + p.royal.title + ' of ' + L.country(p.country).name + '.', 'gold'); L.stat(G, p, 'crowned'); p.fame = Y.clamp(p.fame + 40); };
  R.abdicate = (G, p) => { if (!p.royal || p.royal.rank !== 0) return 'Only the monarch can abdicate.'; const heir = L.relsOf(G, p, 'child').filter(c => c.alive).sort((a, b) => a.born - b.born)[0]; L.log(G, 'I gave up the throne' + (heir ? ' to ' + L.tag(heir) : '') + '.'); p.royal.rank = 3; p.royal.title = 'Former ' + p.royal.title; if (heir) heir.royal = { rank: 0, title: R.title(heir, 0), respect: 50 }; return 'The crown is off.'; };
  R.duty = (G, p, kind) => { if (!p.royal) return ''; const r = p.royal; r.acts = r.acted === G.year ? (r.acts || 0) + 1 : 1; r.acted = G.year; if (r.acts > 5) return 'I have done enough royal things this year.';
    const t = { charity: ['I opened a children’s hospital wing. The ribbon was bigger than the wing.', 8], tour: ['I toured the provinces and waved until my wrist ached.', 5], scandal: ['I said something unhinged at a state dinner.', -15], speech: ['I gave a speech about national unity. Half the country agreed.', 4], party: ['I threw a palace party that the papers called vulgar.', -6] }[kind] || ['I did a royal thing.', 1];
    r.respect = Y.clamp(r.respect + t[1] + Y.int(-3, 3)); L.log(G, t[0]); return t[0]; };
  L.onYear(43, (G, p) => {
    if (!p.royal) return; const r = p.royal;
    if (r.rank === 1) { const ruler = L.parents(G, p).find(x => x.royal && x.royal.rank === 0); if (!ruler || !ruler.alive) R.crown(G, p); }
    if (r.rank === 0) { const pay = Math.round(Y.int(2, 12) * 1e6); p.money += pay; r.respect = Y.clamp(r.respect + Y.int(-4, 2));
      if (r.respect < 10 && Y.chance(.3)) { if (L.country(p.country).death && Y.chance(.3)) { L.log(G, 'The people rose up against me.', 'bad'); L.kill(G, p, 'a revolution'); } else { L.log(G, 'There was a revolution. I fled the palace and lost the throne.', 'bad'); r.rank = 3; r.title = 'Exiled ' + r.title; p.fame = Y.clamp(p.fame - 10); } } }
    if (r.rank <= 1) p.fame = Y.clamp(Math.max(p.fame, 55));
  });
})(Y);
