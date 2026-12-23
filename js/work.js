/* Jobs, promotions, part-time work, gigs, retirement and pensions. */
(function (Y) {
  const L = Y.life, W = Y.work = {};
  L.jobTitle = (p, job = p.job) => { if (!job) return 'Unemployed'; const j = Y.data.jobs[job.id]; if (!j) return 'Unknown job (its mod is missing)'; return j.ladder ? j.ladder[Math.min(job.level || 0, j.ladder.length - 1)].title : j.name; };
  L.salary = (p, job = p.job) => { if (!job) return 0; const j = Y.data.jobs[job.id]; if (!j) return job.pay || 0; const base = j.ladder ? j.ladder[Math.min(job.level || 0, j.ladder.length - 1)].pay : j.pay; return Math.round(base * L.country(p.country).wage * (1 + (job.raise || 0))); };

  /* Can this person take this job? Returns '' or the reason. */
  W.why = (G, p, j) => {
    const a = L.age(p);
    if (a < (j.minAge || 18)) return 'Too young';
    if (p.prison) return 'In prison';
    if (j.edu && L.eduRank(p) < L.EDU.indexOf(j.edu)) return 'Needs ' + ({ high: 'a high school diploma', college: 'a community college course', uni: 'a university degree', grad: 'a graduate degree' }[j.edu] || j.edu);
    if (j.major && !(p.edu.degrees || []).some(d => j.major.includes(d.major))) return 'Needs a degree in ' + j.major.map(m => (Y.data.majors[m] || {}).name || m).join(' or ');
    if (j.grad && !(p.edu.degrees || []).some(d => d.type === 'grad' && d.school === j.grad)) return 'Needs ' + ((Y.data.gradschools[j.grad] || {}).name || j.grad);
    if (j.lic && !(p.lic || {})[j.lic]) return 'Needs a ' + j.lic + ' licence';
    if (j.clean && (p.record || []).length) return 'Needs a clean record';
    if (j.smarts && p.stats.smarts < j.smarts) return 'Needs more smarts';
    if (j.looks && p.stats.looks < j.looks) return 'Needs better looks';
    if (j.health && p.stats.health < j.health) return 'Needs better health';
    if (j.maxAge && a > j.maxAge) return 'Too old';
    return '';
  };

  /* Each year the listings change, like a real job board. */
  W.listings = G => { const p = L.me(G); if (G.listYear !== G.year || !G.listings) { G.listYear = G.year; G.listings = Y.shuffle(Y.vals(Y.data.jobs).filter(j => !j.special && j.cat !== 'military')).slice(0, 26).map(j => j.id); } return G.listings.map(id => Y.data.jobs[id]).filter(Boolean); };

  /* An interview: smarts, looks and luck. Harder jobs are harder to get. */
  W.applyFor = (G, p, id) => {
    const j = Y.data.jobs[id]; if (!j) return { ok: false, text: 'That job is gone.' };
    const why = W.why(G, p, j); if (why) return { ok: false, text: why + '.' };
    const diff = Y.num(j.hard, .3), score = (p.stats.smarts * .45 + p.stats.looks * .25 + p.stats.happy * .1) / 100 + Y.R() * .5 + (p.flags.interview_tip ? .1 : 0);
    if (score < diff + .2) return { ok: false, text: 'I interviewed for ' + (j.ladder ? j.ladder[0].title : j.name) + ' but did not get it.' };
    W.hire(G, p, id); return { ok: true, text: 'I got the job! I am now ' + L.jobWord(p) + '.' };
  };
  W.hire = L.hire = (G, p, id, level = 0) => {
    if (p.job) W.quit(G, p, true);
    const j = Y.data.jobs[id]; if (!j) return;
    p.job = { id, level, perf: 55, years: 0, start: G.year, raise: 0 };
    L.stat(G, p, 'jobs'); p.careers = p.careers || []; if (!p.careers.includes(id)) p.careers.push(id);
    // a boss and some coworkers
    const boss = L.make(G, { country: p.country, city: p.city, born: G.year - Y.int(30, 62) }); boss.job = { id, level: Math.max(level + 2, 2), perf: 60, years: 10, npc: 1, pay: L.salary(p) * 1.6 }; L.setRel(G, p, boss, 'boss', Y.int(40, 70));
    for (let i = 0; i < 3; i++) { const q = L.make(G, { country: p.country, city: p.city, born: G.year - Y.int(19, 60) }); q.job = { id, level: Y.int(0, 2), perf: 50, years: Y.int(0, 10), npc: 1, pay: L.salary(p) }; L.setRel(G, p, q, 'coworker', Y.int(30, 60)); }
  };
  W.quit = (G, p, silent) => { if (!p.job) return; if (!silent) L.log(G, 'I quit my job as ' + L.jobTitle(p) + '.'); p.job = null; for (const q of L.relsOf(G, p, 'boss').concat(L.relsOf(G, p, 'coworker'))) { if (L.rel(G, p, q) > 75) L.setRel(G, p, q, 'friend'); else L.drop(G, p, q); } };
  W.fire = L.fire = (G, p, why) => { if (!p.job) return; L.log(G, 'I was fired from my job as ' + L.jobTitle(p) + (why && why !== 'fired' ? ' for ' + why.replace(/_/g, ' ') : '') + '.', 'bad'); p.stats.happy = Y.clamp(p.stats.happy - 15); L.stat(G, p, 'fired'); W.quit(G, p, true); };
  W.retire = (G, p) => { if (!p.job) return; const yrs = p.job.years, pay = L.salary(p); p.pension = Math.round(pay * Math.min(.6, yrs * .02)); L.log(G, 'I retired after ' + Y.plural(yrs, 'year') + ' as ' + L.jobTitle(p) + '. My pension is ' + Y.money(p.pension) + ' a year.', 'good'); p.retired = G.year; W.quit(G, p, true); };

  W.promote = (G, p) => { const j = Y.data.jobs[p.job.id]; if (!j || !j.ladder || p.job.level >= j.ladder.length - 1) { p.job.raise = (p.job.raise || 0) + .05; L.log(G, 'I got a 5% raise.', 'good'); return; } p.job.level++; p.job.perf = Y.clamp(p.job.perf - 15); L.stat(G, p, 'promotions'); L.log(G, 'I was promoted to ' + L.jobTitle(p) + '.', 'good'); p.stats.happy = Y.clamp(p.stats.happy + 8); };

  /* Yearly work step: pay, performance, promotion or firing. */
  L.onYear(40, (G, p) => {
    if (p.prison && p.job) { W.fire(G, p, 'being in prison'); }
    if (p.job) {
      const j = Y.data.jobs[p.job.id] || {};
      p.job.years++; const effort = p.job.worked === G.year ? 12 : 0;
      p.job.perf = Y.clamp(Math.round(p.job.perf * .75 + (p.stats.smarts * .2 + p.hid.disc * .2 + p.stats.happy * .1 + effort * 2) * .25 * 2 + Y.int(-8, 8) - p.addict.length * 6));
      if (p.job.perf > 75 && p.job.years >= (j.climb || 2) && Y.chance(.35)) W.promote(G, p);
      else if (p.job.perf < 20 && Y.chance(.4)) W.fire(G, p, 'poor performance');
      if (p.job && j.maxAge && L.age(p) > j.maxAge) { L.log(G, 'I aged out of my job.'); W.retire(G, p); }
      if (p.job && j.stress) p.hid.stress = Y.clamp(p.hid.stress + j.stress);
    }
    if (p.part) { const g = Y.data.parttime[p.part.id]; if (!g) p.part = null; else { p.part.years++; } }
    if (p.job && p.job.raised === G.year - 1) p.job.raised = 0;
    if (!p.job && !p.retired && L.age(p) >= 67 && p.careers && p.careers.length) { p.retired = G.year; L.log(G, 'I am retired now.'); }
  });

  /* Gigs pay once, part-time pays yearly through money.js. */
  W.gig = (G, p, id) => { const g = Y.data.gigs[id]; if (!g) return ''; if (L.age(p) < (g.minAge || 13)) return 'I am too young for that.'; p.gigYear = p.gigYear === G.year ? G.year : G.year; p.gigs = p.gigYear === G.year ? (p.gigs || 0) + 1 : 1; if (p.gigs > 6) return 'I am too tired to take more gigs this year.'; const pay = Math.round(Y.int(g.pay[0], g.pay[1]) * L.country(p.country).wage); p.money += pay; L.stat(G, p, 'gigs'); const t = 'I ' + g.verb + ' and earned ' + Y.money(pay) + '.'; L.log(G, t); return t; };
})(Y);
