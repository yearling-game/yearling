/* Crime, arrests, trials, juvenile detention and prison. */
(function (Y) {
  const L = Y.life, C = Y.crime = {};

  /* Try a crime. Returns the line to show. ctx.w is the victim for crimes on a person. */
  C.commit = L.commit = (G, p, id, ctx = {}) => {
    const c = Y.data.crimes[id]; if (!c) return 'That crime does not exist.';
    const a = L.age(p); if (a < (c.minAge || 10)) return 'I am too young for that.';
    if (p.prison && !c.inPrison) return 'Not from in here.';
    const w = ctx.w;
    const skill = (p.stats.smarts * .25 + p.hid.disc * .1 + (p.count.crimes_ok || 0) * 2 + (c.stat ? p.stats[c.stat] * .3 : 0)) / 100;
    const success = Y.R() < Y.clamp(Y.num(c.odds, .5) + skill * .3 - (w && c.violent ? L.age(w) < 30 ? .1 : -.05 : 0), 0.02, .97);
    p.hid.karma = Y.clamp(p.hid.karma - (c.karma || 5)); L.stat(G, p, 'crimes_tried');
    let out;
    if (success) {
      L.stat(G, p, 'crimes_ok'); L.stat(G, p, 'crime_' + id);
      const loot = c.loot ? Math.round(Y.int(c.loot[0], c.loot[1]) * L.country(p.country).wage) : 0;
      if (loot) { p.money += loot; L.stat(G, p, 'stolen', loot); }
      if (c.kills && w) { L.kill(G, w, c.cause || 'a violent attack', p); L.stat(G, p, 'kills'); }
      if (c.hurts && w) { w.stats.health = Y.clamp(w.stats.health - Y.int(10, 40)); L.addRel(G, p, w, -60); if (!['mother', 'father'].includes(L.relType(G, p, w))) L.setRel(G, p, w, 'enemy', 5); }
      out = Y.events.fill(G, c.win || 'It worked.', { p, w, vars: { money: loot } }); if (loot) out += ' I got ' + Y.money(loot) + '.';
      if (c.trace && Y.R() < c.trace) { L.log(G, out); out += ' ' + C.arrest(G, p, id); return out; }
    } else {
      out = Y.events.fill(G, c.lose || 'It went wrong.', { p, w, vars: {} });
      if (Y.R() < Y.num(c.caught, .6)) { L.log(G, out); return out + ' ' + C.arrest(G, p, id); }
      if (c.violent && w && Y.chance(.15)) { p.stats.health = Y.clamp(p.stats.health - Y.int(10, 40)); out += ' ' + w.first + ' fought back and hurt me badly.'; }
    }
    L.log(G, out); return out;
  };

  C.arrest = (G, p, id) => {
    const c = Y.data.crimes[id]; p.record = p.record || []; p.record.push({ id, year: G.year }); L.stat(G, p, 'arrests');
    L.log(G, 'I was arrested for ' + c.name.toLowerCase() + '.', 'bad'); p.stats.happy = Y.clamp(p.stats.happy - 10);
    if (L.age(p) < 18) { if (Y.R() < (c.juvie || .5)) { C.jail(G, p, Y.int(1, 3), id, true); return 'I was sent to juvenile detention.'; } L.log(G, 'The judge let me off with a warning because I am a minor.'); return 'I got off with a warning.'; }
    G.queue.push({ ev: 'sys_trial', w: null, vars: { crime: id } });
    return 'Now I need a lawyer.';
  };

  /* Trial outcome. lawyer: 0 public defender, 1 decent, 2 top firm. */
  C.trial = (G, p, id, lawyer) => {
    const c = Y.data.crimes[id] || { name: 'a crime', years: [1, 3] };
    const fee = [0, 15000, 120000][lawyer] * L.country(p.country).wage; if (fee && p.money < fee) { lawyer = 0; }
    else p.money -= fee;
    const prior = (p.record || []).length - 1;
    const guilty = Y.R() < Y.clamp(.82 - lawyer * .22 + prior * .04 - p.stats.looks / 1000, .05, .97);
    if (!guilty) { L.log(G, 'I was found not guilty of ' + c.name.toLowerCase() + '.', 'good'); L.stat(G, p, 'acquitted'); return 'Not guilty!'; }
    let yrs = Y.int(c.years[0], c.years[1]); if (prior > 0) yrs = Math.round(yrs * (1 + prior * .2));
    const C2 = L.country(p.country);
    if (c.capital && C2.death && Y.chance(.35)) { L.log(G, 'I was found guilty of ' + c.name.toLowerCase() + ' and sentenced to death.', 'bad'); C.jail(G, p, 99, id); p.prison.deathRow = G.year + Y.int(2, 12); return 'Sentenced to death.'; }
    if (yrs <= 0) { const fine = Math.round(Y.int(500, 5000) * C2.wage); p.money -= fine; L.log(G, 'I was found guilty and fined ' + Y.money(fine) + '.'); return 'Guilty. Fined ' + Y.money(fine) + '.'; }
    L.log(G, 'I was found guilty of ' + c.name.toLowerCase() + ' and sentenced to ' + Y.plural(yrs, 'year') + ' in prison.', 'bad');
    C.jail(G, p, yrs, id); return 'Guilty. ' + Y.plural(yrs, 'year') + '.';
  };

  C.jail = L.jail = (G, p, yrs, why, juvie) => {
    if (p.school) { L.log(G, 'I had to leave ' + p.school.name + '.'); p.school = null; }
    if (p.job) Y.work.fire(G, p, 'being sent to prison');
    if (p.part) p.part = null;
    const tier = juvie ? 'juvenile' : yrs >= 20 ? 'maximum' : yrs >= 6 ? 'medium' : 'minimum';
    p.prison = { left: yrs, total: yrs, start: G.year, why, juvie: !!juvie, tier, behave: 50, respect: Y.int(5, 30), name: (juvie ? Y.pick(['Pinecrest', 'Hollow Creek', 'Redwater']) + ' Youth Center' : Y.pick(['Iron Hill', 'Granite Falls', 'Blackwater', 'Saltmarsh', 'Coldbrook']) + ' ' + Y.cap(tier) + ' Security Prison') };
    L.stat(G, p, 'sentences'); L.stat(G, p, 'prison_years_given', yrs);
    for (const q of L.relsOf(G, p, 'inmate')) L.drop(G, p, q);
    for (let i = 0; i < 5; i++) { const q = L.make(G, { sex: p.sex, country: p.country, born: G.year - (juvie ? Y.int(13, 17) : Y.int(19, 70)) }); q.hid.crazy = Y.int(10, 100); q.nick = Y.pick(['Tiny', 'Spoons', 'Doc', 'Knuckles', 'Smiles', 'Preacher', 'Ghost', 'Lefty', 'Moose', 'Whisper', 'Biscuit', 'Professor']); L.setRel(G, p, q, 'inmate', Y.int(10, 50)); }
  };
  C.release = (G, p, how) => { const pr = p.prison; p.prison = null; for (const q of L.relsOf(G, p, 'inmate')) if (L.rel(G, p, q) > 70) L.setRel(G, p, q, 'friend'); else L.drop(G, p, q); L.log(G, how || 'I was released from prison.', 'good'); L.stat(G, p, 'released'); return pr; };

  L.onYear(25, (G, p) => {
    const pr = p.prison; if (!pr) return;
    if (pr.deathRow && G.year >= pr.deathRow) { L.kill(G, p, 'execution'); return; }
    if (pr.deathRow) return;
    pr.left--; L.stat(G, p, 'prison_years'); if (pr.job) { p.money += Y.int(300, 900); pr.behave = Y.clamp(pr.behave + 3); } if (pr.gang) { pr.respect = Y.clamp(pr.respect + 2); if (Y.chance(.08)) { p.stats.health = Y.clamp(p.stats.health - Y.int(10, 30)); L.log(G, 'My gang got into a fight in the yard. I got hurt.', 'bad'); } }
    p.stats.happy = Y.clamp(p.stats.happy - Y.int(2, 8));
    if (pr.left <= 0) { C.release(G, p, 'I served my time and walked out of ' + pr.name + '.'); return; }
    if (!pr.juvie && pr.total >= 3 && pr.left <= pr.total / 2 && pr.behave > 65 && Y.chance(.35)) C.release(G, p, 'I was granted parole for good behavior.');
    if (pr.juvie && L.age(p) >= 18) C.release(G, p, 'I aged out of juvenile detention.');
  });

  C.escape = (G, p) => {
    const pr = p.prison; if (!pr) return ''; const odds = { juvenile: .35, minimum: .3, medium: .18, maximum: .08 }[pr.tier] || .1;
    L.stat(G, p, 'escape_tries');
    if (Y.R() < odds + p.stats.smarts / 1000) { L.stat(G, p, 'escapes'); C.release(G, p, 'I escaped from ' + pr.name + '!'); p.fugitive = G.year; L.flag(G, p, 'fugitive'); return 'I made it over the wall.'; }
    pr.left += Y.int(1, 4); pr.behave = Y.clamp(pr.behave - 30); L.log(G, 'I tried to escape and got caught. Years were added to my sentence.', 'bad'); return 'Caught. More years added.';
  };
  C.GANGS = ['The Iron Choir', 'Seventh Spoon', 'The Quiet Ones', 'Saltmarsh Kings', 'The Book Club'];
  C.joinGang = (G, p) => { const pr = p.prison; if (!pr) return ''; if (pr.juvie || pr.tier === 'minimum') return 'There are no real gangs in here.'; if (pr.gang) return 'I am already with ' + pr.gang + '.'; if (pr.respect + Y.int(0, 40) < 45) { p.stats.health = Y.clamp(p.stats.health - Y.int(5, 20)); return 'They said no and made the point with their fists.'; } pr.gang = Y.pick(C.GANGS); pr.respect = Y.clamp(pr.respect + 15); L.stat(G, p, 'gangs'); L.log(G, 'I joined a prison gang called ' + pr.gang + '.'); return 'I am one of them now.'; };
  C.work = (G, p, job) => { const pr = p.prison; if (!pr) return ''; pr.job = job; pr.behave = Y.clamp(pr.behave + 5); return 'I started working in the prison ' + job + '. It pays pennies and passes the time.'; };
  C.riot = (G, p) => { const pr = p.prison; if (!pr) return ''; L.stat(G, p, 'riots'); if (Y.chance(.4)) { pr.respect = Y.clamp(pr.respect + 20); if (Y.chance(.2)) return C.escape(G, p); L.log(G, 'I started a riot. It was glorious and stupid.'); return 'Respect went up. So did my blood pressure.'; } pr.left += Y.int(1, 3); p.stats.health = Y.clamp(p.stats.health - Y.int(5, 25)); L.log(G, 'My riot fizzled. The guards were not amused.', 'bad'); return 'Extra years and a few bruises.'; };
  C.appeal = (G, p) => { const pr = p.prison; if (!pr) return ''; const fee = Math.round(20000 * L.country(p.country).wage); if (p.money < fee) return 'An appeal lawyer costs ' + Y.money(fee) + '.'; p.money -= fee; if (Y.chance(.12)) { C.release(G, p, 'My appeal worked. My conviction was overturned.'); return 'Free!'; } L.log(G, 'My appeal was denied.'); return 'Denied.'; };
  C.bribe = (G, p) => { const pr = p.prison; if (!pr) return ''; const fee = Math.round(Y.int(5000, 40000) * L.country(p.country).wage); if (p.money < fee) return 'The guard wants ' + Y.money(fee) + '.'; p.money -= fee; if (Y.chance(.5)) { pr.left = Math.max(0, pr.left - Y.int(1, 3)); return 'The guard pulled some strings. My sentence got shorter.'; } pr.left += 2; return 'The guard reported me. Two more years.'; };
})(Y);
