/* School, university and graduate school. */
(function (Y) {
  const L = Y.life, S = Y.school = {};
  L.eduRank = p => L.EDU.indexOf((p.edu && p.edu.level) || 'none');
  const STAGE = [['primary', 5, 11], ['middle', 11, 14], ['high', 14, 18]];

  S.enroll = (G, p, type, extra = {}) => {
    p.school = Object.assign({ type, start: G.year, grades: Y.clamp(Math.round(p.stats.smarts * .6 + Y.int(10, 40))), name: S.schoolName(G, p, type), clubs: [] }, extra);
    // a few classmates so the class has faces
    const a = L.age(p);
    for (const q of L.relsOf(G, p, 'classmate')) L.drop(G, p, q);
    for (const q of L.relsOf(G, p, 'teacher')) L.drop(G, p, q);
    const n = type === 'primary' ? 5 : type === 'grad' ? 3 : 6;
    for (let i = 0; i < n; i++) { const q = L.make(G, { country: p.country, city: p.city, born: p.born + Y.int(-1, 1) }); L.setRel(G, p, q, 'classmate', Y.int(20, 60)); }
    const t = L.make(G, { country: p.country, city: p.city, born: G.year - Y.int(26, 64) }); L.npcJob(G, t); t.job = { id: 'teacher', level: 0, perf: 50, years: 5, npc: 1, pay: 40000 }; L.setRel(G, p, t, 'teacher', Y.int(30, 70)); t.hid.strict = Y.int(10, 95);
    void a;
  };
  S.schoolName = (G, p, type) => {
    const city = p.city || 'Town';
    const pick = Y.pick(['Oak', 'Maple', 'Hill', 'River', 'Lake', 'Saint ' + Y.pick(['Agnes', 'Jude', 'Brendan', 'Clara']), 'Pine', 'North', 'West', 'Harbor', 'Cedar', 'Willow']);
    return { primary: pick + ' Elementary', middle: pick + ' Middle School', high: city + ' ' + Y.pick(['High', 'Secondary', 'Central High', 'Academy']), college: city + ' Community College', uni: (Y.R() < .5 ? 'University of ' + city : pick + ' University'), grad: (p.school && p.school.gradName) || 'Graduate School' }[type] || 'School';
  };
  S.finish = (G, p, label) => {
    const s = p.school; if (!s) return;
    const lv = { primary: 'primary', middle: 'middle', high: 'high', college: 'college', uni: 'uni', grad: 'grad' }[s.type];
    if (L.EDU.indexOf(lv) > L.eduRank(p)) p.edu.level = lv;
    if (s.major || s.type === 'grad' || s.type === 'college') p.edu.degrees.push({ type: s.type, major: s.major || s.program, school: s.program || s.type, year: G.year, gpa: s.grades });
    L.log(G, label || ('I graduated from ' + s.name + '.'), 'good');
    if (s.grades > 85) L.stat(G, p, 'honors');
    p.school = null; for (const q of L.relsOf(G, p, 'classmate')) if (L.rel(G, p, q) < 70) L.drop(G, p, q); else L.setRel(G, p, q, 'friend'); for (const q of L.relsOf(G, p, 'teacher')) L.drop(G, p, q);
  };
  S.dropOut = (G, p) => { if (!p.school) return; L.log(G, 'I dropped out of ' + p.school.name + '.', 'bad'); p.edu.dropout = G.year; p.school = null; for (const q of L.relsOf(G, p, 'classmate').concat(L.relsOf(G, p, 'teacher'))) L.drop(G, p, q); };

  /* Yearly school step. */
  L.onYear(30, (G, p) => {
    const a = L.age(p);
    if (p.prison) return;
    if (!p.school && !p.edu.dropout) for (const [t, from, to] of STAGE) if (a === from && L.eduRank(p) < L.EDU.indexOf(t)) { S.enroll(G, p, t); L.log(G, 'I started at ' + p.school.name + '.'); }
    const s = p.school; if (!s) return;
    s.grades = Y.clamp(Math.round(s.grades * .7 + (p.stats.smarts * .5 + p.hid.disc * .2) * .3 + Y.int(-6, 6) - (p.addict.length ? 8 : 0)));
    if (s.studied !== G.year) s.grades = Y.clamp(s.grades - 2);
    p.stats.smarts = Y.clamp(p.stats.smarts + (s.studied === G.year ? Y.int(1, 3) : Y.int(0, 1)));
    for (const [t, , to] of STAGE) if (s.type === t && a >= to) {
      if (t === 'high' && s.grades < 25 && Y.chance(.5)) { L.log(G, 'My grades were too low to graduate. I have to repeat my last year.', 'bad'); return; }
      S.finish(G, p);
      if (t !== 'high') S.enroll(G, p, STAGE[STAGE.findIndex(x => x[0] === t) + 1][0]);
      else if (p.alive) Y.events.run(G, 'sys_after_high');
      return;
    }
    if ((s.type === 'uni' || s.type === 'college' || s.type === 'grad') && G.year - s.start >= s.years) {
      if (s.grades < 30) { L.log(G, 'I failed my final exams at ' + s.name + ' and need another year.', 'bad'); s.years++; return; }
      const label = s.type === 'grad' ? 'I graduated from ' + s.name + ' (' + (Y.data.gradschools[s.program] || {}).name + ').' : s.type === 'uni' ? 'I graduated from ' + s.name + ' with a degree in ' + ((Y.data.majors[s.major] || {}).name || s.major) + '.' : 'I finished my program at ' + s.name + '.';
      S.finish(G, p, label);
    }
  });

  S.cost = (G, p, kind) => Math.round(({ uni: 22000, college: 6000, grad: 35000 }[kind] || 0) * Math.min(2, L.country(p.country).wage) * (L.country(p.country).freeuni ? 0 : 1));

  /* Start university or grad school. pay: 'parents' | 'loan' | 'scholarship' | 'self' */
  S.apply = (G, p, kind, prog, pay) => {
    const need = kind === 'grad' ? (Y.data.gradschools[prog] || {}).smarts || 60 : kind === 'uni' ? 35 : 0;
    const score = p.stats.smarts * .7 + (p.edu.degrees.slice(-1)[0] || { gpa: 60 }).gpa * .3 + Y.int(-10, 10);
    if (kind !== 'college' && score < need) return { ok: false, text: 'My application was rejected.' };
    const years = kind === 'grad' ? (Y.data.gradschools[prog] || {}).years || 3 : kind === 'uni' ? 4 : 2;
    const cost = S.cost(G, p, kind) * years; let note = '';
    if (pay === 'parents') { const par = L.parents(G, p).filter(x => x.alive).sort((a, b) => b.money - a.money)[0]; if (par && par.money > cost && Y.R() * 100 < par.hid.gen + 30) { par.money -= cost; note = L.tag(par) + ' agreed to pay my tuition.'; } else return { ok: false, text: 'My parents said they could not pay for it.' }; }
    else if (pay === 'scholarship') { if (p.stats.smarts + Y.int(0, 20) > 85 || (p.flags.athlete_hs && Y.chance(.5))) note = 'I won a scholarship that pays for everything.'; else return { ok: false, text: 'I did not get the scholarship.' }; }
    else if (pay === 'self') { if (p.money < cost) return { ok: false, text: 'I cannot afford ' + Y.money(cost) + '.' }; p.money -= cost; note = 'I paid ' + Y.money(cost) + ' myself.'; }
    else if (cost > 0) { p.debt = Y.num(p.debt) + cost; p.loans = p.loans || []; p.loans.push({ kind: 'student', left: cost, rate: .05, pay: Math.round(cost / 10) }); note = 'I took out ' + Y.money(cost) + ' in student loans.'; }
    S.enroll(G, p, kind, kind === 'grad' ? { program: prog, years, gradName: (Y.data.gradschools[prog] || {}).name } : kind === 'uni' ? { major: prog, years } : { program: prog || 'general', years });
    return { ok: true, text: 'I was accepted to ' + p.school.name + '. ' + note };
  };
})(Y);
