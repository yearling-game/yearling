/* Dating, marriage, divorce, children and adoption. Romance is for adults only:
   the engine refuses any romantic tie where either person is under 18. */
(function (Y) {
  const L = Y.life, V = Y.love = {};
  const wants = (p, sex) => p.orient === 'bi' || (p.orient === 'gay' ? p.sex === sex : p.sex !== sex);
  V.partnerSex = p => p.orient === 'bi' ? (Y.chance(.5) ? 'M' : 'F') : p.orient === 'gay' ? p.sex : (p.sex === 'M' ? 'F' : 'M');

  /* A possible date, around your age, always an adult. */
  V.candidate = (G, p, how) => {
    const a = L.age(p); if (a < 18) return null;
    const q = L.make(G, { sex: V.partnerSex(p), country: p.country, city: p.city, born: G.year - Y.clamp(a + Math.round(Y.gauss(0, a > 40 ? 7 : 4)), 18, 99) });
    q.orient = q.orient === 'gay' && !wants(q, p.sex) ? 'straight' : q.orient; if (!wants(q, p.sex)) q.orient = q.sex === p.sex ? 'gay' : 'straight';
    if (how === 'rich') q.money = Math.round(Y.int(2, 50) * 1e5); else q.money = Math.round(Math.max(0, Y.gauss(25000, 30000)));
    if (L.age(q) >= 18) L.npcJob(G, q);
    q.temp = G.year; return q;
  };
  V.startDating = L.startDating = (G, p, q) => { if (L.age(p) < 18 || L.age(q) < 18) return; const cur = L.partner(G, p); if (cur && cur !== q && L.relType(G, p, cur) !== 'spouse') V.breakUp(G, p, cur, true); delete q.temp; L.setRel(G, p, q, 'partner', Y.int(50, 80)); L.stat(G, p, 'partners'); L.log(G, 'I started dating ' + L.tag(q) + '.', 'good'); p.stats.happy = Y.clamp(p.stats.happy + 8); };
  V.breakUp = L.breakUp = (G, p, q, quiet) => { const t = L.relType(G, p, q); if (t === 'spouse') return V.divorce(G, p, q); L.setRel(G, p, q, 'ex', Y.int(5, 30)); if (!quiet) L.log(G, 'I broke up with ' + L.tag(q) + '.'); p.stats.happy = Y.clamp(p.stats.happy - 6); };

  V.propose = (G, p, q, ring) => {
    const r = L.rel(G, p, q), yrs = G.year - (p.rels[q.id].since || G.year); const odds = r / 100 * .8 + Math.min(.3, yrs * .08) + (ring > 5000 ? .1 : 0) - (q.hid.crazy > 80 ? .3 : 0);
    if (ring) { if (p.money < ring) return 'I cannot afford that ring.'; p.money -= ring; }
    if (Y.R() < odds) { L.setRel(G, p, q, 'fiance'); L.log(G, 'I proposed to ' + L.tag(q) + ' and ' + (q.sex === 'M' ? 'he' : 'she') + ' said yes!', 'good'); p.stats.happy = Y.clamp(p.stats.happy + 15); return 'Yes!'; }
    L.addRel(G, p, q, -20); L.log(G, 'I proposed to ' + L.tag(q) + '. ' + (q.sex === 'M' ? 'He' : 'She') + ' said no.', 'bad'); p.stats.happy = Y.clamp(p.stats.happy - 15); if (Y.chance(.3)) V.breakUp(G, p, q, true); return 'No.';
  };
  V.marry = (G, p, q, o = {}) => {
    const cost = Math.round(({ courthouse: 200, small: 8000, big: 40000, lavish: 150000 }[o.size || 'small']) * L.country(p.country).wage);
    if (p.money < cost) return 'I cannot afford that wedding.';
    if (!L.country(p.country).samesex && p.sex === q.sex) return 'Same-sex marriage is not legal in ' + L.country(p.country).name + '.';
    p.money -= cost; L.setRel(G, p, q, 'spouse', Y.clamp(L.rel(G, p, q) + 10)); p.prenup = o.prenup ? q.id : null; if (q.money) { /* pooled money stays separate */ }
    L.stat(G, p, 'marriages'); L.flag(G, p, 'married_once'); p.stats.happy = Y.clamp(p.stats.happy + 20);
    L.log(G, 'I married ' + L.tag(q) + (o.size === 'lavish' ? ' at a ' + Y.money(cost) + ' wedding.' : '.') + (o.prenup ? ' We signed a prenup.' : ''), 'good');
    if (q.money > 1e6) L.flag(G, p, 'married_rich');
    return 'Married.';
  };
  V.divorce = (G, p, q) => {
    L.setRel(G, p, q, 'ex', Y.int(0, 25)); L.stat(G, p, 'divorces');
    let line = 'I divorced ' + L.tag(q) + '.';
    if (p.prenup !== q.id) { const mine = Math.max(0, p.money), theirs = Math.max(0, q.money || 0); const split = Math.round((mine - theirs) / 2); p.money -= split; q.money = (q.money || 0) + split; if (split > 0) line += ' I lost ' + Y.money(split) + ' in the settlement.'; else if (split < 0) { line += ' I got ' + Y.money(-split) + ' in the settlement.'; L.stat(G, p, 'divorce_gain', -split); } }
    p.prenup = null; L.log(G, line, 'bad'); p.stats.happy = Y.clamp(p.stats.happy - 18); return line;
  };

  /* Babies. ctx.w is the other parent if known. */
  V.haveBaby = L.haveBaby = (G, p, other) => {
    const mom = p.sex === 'F' ? p : other && other.sex === 'F' ? other : null; if (!mom) return;
    if (L.age(mom) > 50 || L.age(mom) < 18) return;
    mom.preg = { due: G.year + 1, with: (mom === p ? other : p) ? (mom === p ? other : p).id : null };
    if (mom === p) L.log(G, 'I am pregnant!', 'good'); else L.log(G, L.tag(mom) + ' is pregnant!', 'good');
  };
  V.birth = (G, mom, dadId) => {
    const p = L.me(G), dad = dadId ? G.people[dadId] : null;
    const n = Y.chance(.02) ? 2 : 1; const kids = [];
    for (let i = 0; i < n; i++) {
      const parentMe = mom === p || dad === p;
      const kid = L.make(G, { country: p.country, city: p.city, last: (dad || p).last || p.last, born: G.year });
      for (const k of ['smarts', 'looks']) kid.stats[k] = Y.clamp(Math.round(((mom.stats[k] || 50) + ((dad || mom).stats[k] || 50)) / 2 + Y.gauss(0, 15)));
      if (parentMe) L.setRel(G, p, kid, 'child', Y.int(70, 100));
      for (const par of [mom, dad]) if (par && par !== p) L.setRel(G, kid, par, par.sex === 'M' ? 'father' : 'mother', Y.int(50, 90));
      for (const sib of L.relsOf(G, p, 'child')) if (sib !== kid && sib.alive) L.setRel(G, kid, sib, 'sibling');
      kids.push(kid);
    }
    L.stat(G, p, 'kids', n); p.stats.happy = Y.clamp(p.stats.happy + 15);
    L.log(G, (n === 2 ? 'Twins! ' : '') + 'I welcomed ' + kids.map(k => 'a ' + (k.sex === 'M' ? 'son' : 'daughter') + ', ' + L.tag(k)).join(' and ') + '.', 'good');
    return kids;
  };
  V.adopt = (G, p, age) => {
    const cost = Math.round(25000 * L.country(p.country).wage);
    if (L.age(p) < 21) return 'I must be 21 to adopt.'; if ((p.record || []).length > 1) return 'The agency turned me down because of my record.'; if (p.money < cost) return 'Adoption fees are ' + Y.money(cost) + '.';
    p.money -= cost; const kid = L.make(G, { country: Y.pick(Object.keys(Y.data.countries)), born: G.year - (age || Y.int(0, 10)) }); kid.last = p.last; kid.city = p.city; kid.adopted = 1; kid.hid.behave = Y.int(10, 95);
    L.setRel(G, p, kid, 'child', Y.int(40, 80)); const sp = L.spouse(G, p); if (sp) L.setRel(G, kid, sp, sp.sex === 'M' ? 'father' : 'mother', Y.int(40, 80));
    L.stat(G, p, 'adopted'); L.log(G, 'I adopted ' + L.tag(kid) + ', age ' + L.age(kid) + '.', 'good'); return 'Welcome home, ' + kid.first + '.';
  };

  L.onYear(50, (G, p) => {
    for (const q of [p].concat(L.relsOf(G, p))) if (q.preg && q.preg.due <= G.year) { const d = q.preg.with; q.preg = null; if (q.alive && (q === p || L.partner(G, p) === q || L.spouse(G, p) === q)) V.birth(G, q, q === p ? d : p.id); }
    // partners drift if neglected, may leave
    const pt = L.partner(G, p);
    if (pt && L.rel(G, p, pt) < 12 && Y.chance(.35)) { if (L.relType(G, p, pt) === 'spouse') { L.log(G, L.tag(pt) + ' filed for divorce.', 'bad'); V.divorce(G, p, pt); } else { L.log(G, L.tag(pt) + ' dumped me.', 'bad'); V.breakUp(G, p, pt, true); } }
    // children leave home at 18 and get their own lives
    for (const k of L.relsOf(G, p, 'child')) if (k.alive && L.age(k) === 18) { L.log(G, L.tag(k) + ' turned 18 and moved out.'); }
  });
})(Y);
