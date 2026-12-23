/* People, families, the yearly clock, death and heirs. The systems in work.js,
   school.js, crime.js and the rest hook into the clock through Y.life.yearly. */
(function (Y) {
  const L = Y.life = {};
  L.EDU = ['none', 'primary', 'middle', 'high', 'college', 'uni', 'grad'];
  /* What each relation looks like from the other side. */
  const INV = { mother: 'child', father: 'child', child: 'parent', sibling: 'sibling', spouse: 'spouse', partner: 'partner', fiance: 'fiance', ex: 'ex',
    friend: 'friend', bestfriend: 'bestfriend', enemy: 'enemy', grandparent: 'grandchild', grandchild: 'grandparent', coworker: 'coworker', boss: 'employee',
    employee: 'boss', classmate: 'classmate', teacher: 'pupil', pupil: 'teacher', inmate: 'inmate', stepparent: 'stepchild', stepchild: 'stepparent',
    aunt: 'nibling', uncle: 'nibling', nibling: 'auntuncle', cousin: 'cousin', parent: 'child', auntuncle: 'nibling', stranger: 'stranger', lover: 'lover', member: 'member' };
  L.ROMANTIC = ['partner', 'fiance', 'spouse', 'lover'];
  L.FAMILY = ['mother', 'father', 'parent', 'child', 'sibling', 'grandparent', 'grandchild', 'stepparent', 'stepchild', 'aunt', 'uncle', 'nibling', 'cousin', 'auntuncle'];

  L.blankPerson = () => ({ id: 0, first: '', last: '', sex: 'F', born: 2000, alive: true, country: 'usa', city: '', stats: { happy: 70, health: 90, smarts: 50, looks: 50 },
    hid: { karma: 50, disc: 50, crazy: 20, fert: 70, athl: 40, relig: 30, gen: 50, petul: 30, stress: 10 }, money: 0, job: null, edu: { level: 'none', degrees: [] }, school: null,
    rels: {}, flags: {}, count: {}, record: [], ill: [], addict: [], assets: [], fame: 0, followers: 0, lic: {}, orient: 'straight', hist: {} });

  L.age = p => (Y.G ? (p.alive ? Y.G.year : (p.died || Y.G.year)) : 2000) - p.born;
  L.P = (G, id) => G.people[id];
  L.me = G => G.people[G.pid];

  L.country = id => Y.data.countries[id] || Y.data.countries.usa || { id: 'usa', name: 'Unknown', flag: '🏳️', cities: ['Somewhere'], wage: 1, tax: .25, names: 'usa' };
  L.name = (sex, country) => {
    const pool = Y.data.names[L.country(country).names] || Y.data.names.usa || { m: ['Sam'], f: ['Sam'], last: ['Doe'] };
    return { first: Y.pick(sex === 'M' ? pool.m : pool.f), last: Y.pick(pool.last) };
  };

  /* Makes someone. opts can set any field; stats default to a spread around 50. */
  L.make = (G, o = {}) => {
    const p = L.blankPerson(); p.id = G.nextId++;
    p.sex = o.sex || (Y.chance(.5) ? 'M' : 'F'); p.country = o.country || 'usa';
    const n = L.name(p.sex, p.country); p.first = o.first || n.first; p.last = o.last || n.last;
    p.born = o.born !== undefined ? o.born : G.year; p.city = o.city || Y.pick(L.country(p.country).cities);
    p.stats = { happy: Y.int(40, 95), health: Y.int(70, 100), smarts: Y.clamp(Math.round(Y.gauss(50, 20))), looks: Y.clamp(Math.round(Y.gauss(50, 20))) };
    for (const k in p.hid) p.hid[k] = Y.clamp(Math.round(Y.gauss(p.hid[k], 18)));
    p.orient = Y.R() < .9 ? 'straight' : Y.pick(['gay', 'bi']);
    Object.assign(p, o.extra || {});
    G.people[p.id] = p; return p;
  };

  /* Relationships are stored on both people. */
  L.setRel = (G, a, b, t, r) => {
    if (!a || !b || a === b) return;
    if (L.ROMANTIC.includes(t) && (L.age(a) < 18 || L.age(b) < 18)) throw new Error('Romance is for adults only');
    const old = a.rels[b.id], ob = b.rels[a.id];
    a.rels[b.id] = { t, r: r !== undefined ? r : old ? old.r : Y.int(40, 80), since: old && old.t === t ? old.since : G.year };
    let it = INV[t] || t; if (t === 'child') it = a.sex === 'M' ? 'father' : 'mother'; if (it === 'parent') it = 'parent';
    if (t === 'nibling') it = a.sex === 'M' ? 'uncle' : 'aunt';
    b.rels[a.id] = { t: it, r: ob ? ob.r : a.rels[b.id].r, since: ob && ob.t === it ? ob.since : G.year };
  };
  L.drop = (G, a, b) => { if (a && b) { delete a.rels[b.id]; delete b.rels[a.id]; } };
  L.rel = (G, a, b) => (a && b && a.rels[b.id]) ? a.rels[b.id].r : 0;
  L.relType = (G, a, b) => (a && b && a.rels[b.id]) ? a.rels[b.id].t : '';
  L.addRel = (G, a, b, n) => { const x = a.rels[b.id]; if (!x) return; x.r = Y.clamp(Math.round(x.r + n)); const y = b.rels[a.id]; if (y) y.r = Y.clamp(Math.round(y.r + n * .8)); };
  L.relsOf = (G, p, t) => Object.keys(p.rels).filter(id => !t || p.rels[id].t === t || (t === 'parent' && ['mother', 'father', 'parent'].includes(p.rels[id].t))).map(id => G.people[id]).filter(Boolean);
  L.spouse = (G, p) => L.relsOf(G, p, 'spouse').find(x => x.alive);
  L.partner = (G, p) => L.ROMANTIC.map(t => L.relsOf(G, p, t).find(x => x.alive)).find(Boolean);
  L.parents = (G, p) => L.relsOf(G, p, 'parent').filter(Boolean);
  L.relWord = (G, p, q) => { const t = L.relType(G, p, q); const M = q.sex === 'M';
    const w = { mother: 'mother', father: 'father', parent: M ? 'father' : 'mother', child: M ? 'son' : 'daughter', sibling: M ? 'brother' : 'sister', spouse: M ? 'husband' : 'wife', partner: M ? 'boyfriend' : 'girlfriend', fiance: M ? 'fiancé' : 'fiancée',
      ex: 'ex', friend: 'friend', bestfriend: 'best friend', enemy: 'enemy', grandparent: M ? 'grandfather' : 'grandmother', grandchild: M ? 'grandson' : 'granddaughter', coworker: 'coworker', boss: 'boss', employee: 'employee',
      classmate: 'classmate', teacher: 'teacher', pupil: 'pupil', inmate: 'inmate', stepparent: M ? 'stepfather' : 'stepmother', stepchild: M ? 'stepson' : 'stepdaughter', aunt: 'aunt', uncle: 'uncle', nibling: M ? 'nephew' : 'niece', cousin: 'cousin', auntuncle: M ? 'uncle' : 'aunt', lover: 'lover', stranger: 'stranger', member: 'member' }[t];
    return w || t || 'acquaintance'; };

  L.flag = (G, p, f) => { p.flags = p.flags || {}; p.flags[f] = G.year; };
  L.stat = (G, p, k, n = 1) => { p.count = p.count || {}; p.count[k] = (p.count[k] || 0) + n; };
  L.netWorth = (G, p) => Math.round((p.money || 0) + (p.assets || []).reduce((s, a) => s + (a.alive === false ? 0 : Y.num(a.value)) - Y.num(a.owed), 0) - Y.num(p.debt));

  /* The life journal. Lines are stored with @123 person links, see ui.js. */
  L.log = (G, text, cls) => { const b = G.log[G.log.length - 1]; if (b) b.lines.push(cls ? { t: text, c: cls } : text); };
  L.tag = p => p ? '@' + p.id : 'someone';
  /* A journal line as plain text, with names in place of @links. */
  L.plain = (G, x) => String(typeof x === 'string' ? x : x.t).replace(/@(\d+)/g, (m, id) => { const q = G.people[id]; return q ? q.first + (q.nick ? ' "' + q.nick + '"' : '') : 'someone'; });

  /* Consequences that land years later. */
  L.schedule = (G, ctx, ev, inYears) => { G.later.push({ year: G.year + Math.max(1, inYears), ev, w: ctx.w ? ctx.w.id : null, vars: ctx.vars || {} }); };

  /* A new life. opts: {sex, first, last, country, city, royal, god:{...}} */
  L.newLife = (G, o = {}) => {
    const country = o.country || Y.pick(Object.keys(Y.data.countries).filter(c => !Y.data.countries[c].hidden)) || 'usa';
    const C = L.country(country), last = o.last || L.name('M', country).last;
    const mom = L.make(G, { sex: 'F', country, last, born: G.year - Y.int(18, 42) });
    const dad = L.make(G, { sex: 'M', country, last, born: G.year - Y.int(19, 48) });
    mom.city = dad.city = o.city || Y.pick(C.cities);
    for (const par of [mom, dad]) { par.money = Math.round(Math.max(0, Y.gauss(30000, 40000)) * C.wage); if (Y.chance(.08)) par.money *= 30; if (o.wealth === 'poor') par.money = Math.round(par.money * .05); if (o.wealth === 'rich') par.money = Math.round(Math.max(par.money, 1) * 40 + 500000 * C.wage); L.npcJob(G, par); }
    L.setRel(G, mom, dad, Y.chance(.75) ? 'spouse' : Y.chance(.6) ? 'partner' : 'ex', Y.int(20, 95));
    const p = L.make(G, { sex: o.sex, first: o.first, last, country, city: mom.city, born: G.year });
    for (const k of ['smarts', 'looks']) p.stats[k] = Y.clamp(Math.round((mom.stats[k] + dad.stats[k]) / 2 + Y.gauss(0, 16)));
    p.stats.health = Y.int(75, 100); p.stats.happy = Y.int(70, 100);
    L.setRel(G, p, mom, 'mother', Y.int(55, 95)); L.setRel(G, p, dad, 'father', Y.int(45, 95));
    const nsib = Y.wpick([0, 1, 2, 3], n => [35, 40, 18, 7][n]);
    for (let i = 0; i < nsib; i++) {
      const s = L.make(G, { country, last, city: mom.city, born: G.year - Y.int(1, 12) });
      s.stats.smarts = Y.clamp(Math.round((mom.stats.smarts + dad.stats.smarts) / 2 + Y.gauss(0, 16)));
      L.setRel(G, s, mom, 'mother'); L.setRel(G, s, dad, 'father'); L.setRel(G, p, s, 'sibling', Y.int(30, 90));
      for (const o2 of L.relsOf(G, p, 'sibling')) if (o2 !== s) L.setRel(G, s, o2, 'sibling');
    }
    for (const par of [mom, dad]) if (Y.chance(.7)) { const g = L.make(G, { country, last: par.last, born: par.born - Y.int(20, 38), sex: Y.chance(.55) ? 'F' : 'M' }); g.stats.health = Y.int(30, 80); L.setRel(G, p, g, 'grandparent', Y.int(50, 95)); L.setRel(G, par, g, g.sex === 'M' ? 'father' : 'mother'); }
    if (o.royal || (C.royal && Y.chance(.01))) Y.royal && Y.royal.makeRoyal(G, p, mom, dad);
    if (o.god) Object.assign(p.stats, o.god.stats || {});
    G.pid = p.id; G.dead = false; G.started = G.year; G.lifeId = (G.lifeId || 0) + 1;
    G.log = [{ age: 0, year: G.year, lines: [] }];
    L.log(G, Y.pick(['I arrived in ' + p.city + ', ' + C.name + ', a ' + (p.sex === 'M' ? 'boy' : 'girl') + ', loudly.', 'Day one in ' + p.city + ', ' + C.name + '. ' + (p.sex === 'M' ? 'A boy' : 'A girl') + ', and already unimpressed.', p.city + ', ' + C.name + ' got one more resident today: me, a ' + (p.sex === 'M' ? 'boy' : 'girl') + '.']));
    L.log(G, 'The people stuck with me: ' + L.tag(mom) + ' (' + Y.life.jobWord(mom) + ') and ' + L.tag(dad) + ' (' + Y.life.jobWord(dad) + ').');
    if (nsib) L.log(G, 'Already waiting for me, ' + Y.plural(nsib, 'older sibling') + ': ' + L.relsOf(G, p, 'sibling').map(L.tag).join(', ') + '.');
    if (Y.data.titles && p.royal) L.log(G, 'Royal blood, apparently. The palace gave me a title: ' + p.royal.title + '.', 'gold');
    Y.hooks.run('birth', G, p);
    return p;
  };

  /* ---------- the clock ---------- */
  L.yearly = [];           // [order, fn(G, p)] systems that run once a year
  L.onYear = (order, fn) => { L.yearly.push([order, fn]); L.yearly.sort((a, b) => a[0] - b[0]); };

  L.ageUp = G => {
    const p = L.me(G); if (G.dead || !p || !p.alive) return;
    if (G.queue && G.queue.length) return; // finish this year's choices first
    Y.timeMachine && Y.timeMachine.snap(G);
    G.year++; G.queue = []; G.year0 = G.year;
    const a = L.age(p); G.log.push({ age: a, year: G.year, lines: [] });
    for (const [, fn] of L.yearly) { if (!p.alive) break; try { fn(G, p); } catch (e) { G.errors = (G.errors || []).slice(-20); G.errors.push(String(e && e.stack || e)); if (Y.strict) throw e; } }
    if (p.alive) { L.history(G, p); Y.hooks.run('year', G, p); }
    Y.meta && Y.meta.check(G);
  };

  L.history = (G, p) => { p.hist = p.hist || {}; for (const k of ['happy', 'health', 'smarts', 'looks']) { (p.hist[k] = p.hist[k] || []).push(p.stats[k]); if (p.hist[k].length > 130) p.hist[k].shift(); } (p.hist.money = p.hist.money || []).push(Math.round(L.netWorth(G, p))); if (p.hist.money.length > 130) p.hist.money.shift(); };

  /* Natural stat drift by age. */
  L.onYear(10, (G, p) => {
    const a = L.age(p), s = p.stats, h = p.hid;
    if (a > 25) s.looks = Y.clamp(s.looks - (a > 60 ? Y.int(0, 2) : Y.chance(.5) ? 1 : 0));
    const target = a < 30 ? 92 : 92 - (a - 30) * .65; s.health = Y.clamp(Math.round(s.health + (target - s.health) * .15 + Y.int(-2, 2)));
    if (a < 22) s.smarts = Y.clamp(s.smarts + (Y.chance(.5) ? 1 : 0));
    if (a > 80) s.smarts = Y.clamp(s.smarts - Y.int(0, 2));
    s.happy = Y.clamp(Math.round(s.happy + (60 - s.happy) * .08 + Y.int(-3, 3) - h.stress / 30));
    h.stress = Y.clamp(Math.round(h.stress * .85 + (p.job ? Y.int(0, 6) : 0) + (p.part ? 3 : 0)));
    for (const ad of p.addict || []) { s.health = Y.clamp(s.health - Y.int(1, 4)); s.happy = Y.clamp(s.happy - Y.int(0, 3)); }
    if ((p.count.gym_y || 0) === G.year) s.health = Y.clamp(s.health + 1);
  });

  /* Other people age, change and die. */
  L.onYear(20, (G, p) => {
    for (const q of L.relsOf(G, p)) {
      if (!q.alive) continue; const a = L.age(q), r = p.rels[q.id];
      const tg = a < 30 ? 88 : 88 - (a - 30) * .8; q.stats.health = Y.clamp(Math.round(q.stats.health + (tg - q.stats.health) * .15 + Y.int(-3, 2)));
      if (a > 25 && Y.chance(.4)) q.stats.looks = Y.clamp(q.stats.looks - 1);
      if (!L.FAMILY.includes(r.t) && !L.ROMANTIC.includes(r.t)) r.r = Y.clamp(r.r - Y.int(0, 4));
      else if (Y.chance(.3)) r.r = Y.clamp(r.r - 1);
      q.money = Math.max(0, Math.round(Y.num(q.money) + (q.job ? Y.num(q.job.pay, 30000) * .1 : -500)));
      if (a >= 18 && !q.job && a < 65 && Y.chance(.3)) L.npcJob(G, q);
      if (a >= 66 && q.job && Y.chance(.5)) { q.job = null; q.retired = true; }
      if (Y.R() < L.mortality(q)) { L.kill(G, q, L.npcCause(q)); continue; }
      if (r.t === 'friend' && r.r < 8 && Y.chance(.5)) { L.log(G, L.tag(q) + ' and I drifted apart. We are no longer friends.'); L.drop(G, p, q); }
    }
    // npc couples: parents may split or remarry, siblings may marry. Keeps the family alive.
    for (const q of L.parents(G, p)) if (q.alive && Y.chance(.015)) { const sp = L.spouse(G, q); if (sp && sp.alive && L.parents(G, p).includes(sp)) { L.setRel(G, q, sp, 'ex'); L.log(G, 'My parents ' + L.tag(q) + ' and ' + L.tag(sp) + ' got divorced.'); p.stats.happy = Y.clamp(p.stats.happy - 10); } }
    // forget people with no tie to you any more: strangers, old classmates, the dead nobody remembers
    for (const id in G.people) { const q = G.people[id]; if (+id === G.pid) continue; const t = L.relType(G, p, q);
      if (!t && !(q.temp === G.year)) { delete G.people[id]; continue; }
      if (!q.alive && !L.FAMILY.includes(t) && !L.ROMANTIC.concat(['ex']).includes(t) && G.year - (q.died || 0) > 10) { L.drop(G, p, q); delete G.people[id]; } }
    for (const id in G.people) { const q = G.people[id]; for (const o in q.rels) if (!G.people[o]) delete q.rels[o]; }
  });

  /* You can die too. */
  L.onYear(90, (G, p) => { if (p.alive && Y.R() < L.mortality(p)) L.kill(G, p, L.npcCause(p)); });

  /* Chance of dying this year. Built so the average life with average luck ends
     in the late 70s, and nobody plausibly passes about 120. */
  L.mortality = q => {
    const a = L.age(q), hp = q.stats.health;
    let m = a < 1 ? .003 : a < 15 ? .0002 : 0.00005 * Math.exp(0.09 * a);
    m *= Math.pow(1.045, (60 - hp) / 2);
    for (const d of q.ill || []) m += (Y.data.diseases[d.id] || {}).deadly || 0;
    if (hp <= 0) m = Math.max(m, .6);
    if (a > 110) m = Math.max(m, .5);
    return Math.min(1, m);
  };
  L.npcCause = q => { const a = L.age(q); const d = (q.ill || []).map(x => Y.data.diseases[x.id]).filter(d => d && d.deadly).sort((x, y) => y.deadly - x.deadly)[0]; if (d && Y.chance(.7)) return d.name.toLowerCase();
    if (a > 70) return Y.pick(['old age', 'old age', 'a heart attack', 'a stroke', 'pneumonia', 'cancer']);
    return Y.pick(['a car crash', 'a heart attack', 'cancer', 'an accident at home', 'a sudden illness']); };

  L.kill = (G, q, cause, by) => {
    if (!q || !q.alive) return;
    q.alive = false; q.died = G.year; q.cause = cause;
    const me = L.me(G);
    if (q === me) { G.dead = true; G.queue = []; L.log(G, 'I died of ' + cause + ' at age ' + L.age(q) + '.', 'bad'); Y.hooks.run('death', G, q, by); Y.meta && Y.meta.onDeath(G); return; }
    if (me && me.rels[q.id]) {
      const t = me.rels[q.id].t, close = L.FAMILY.includes(t) || L.ROMANTIC.includes(t) || t === 'bestfriend';
      L.log(G, 'My ' + L.relWord(G, me, q) + ' ' + L.tag(q) + ' died of ' + cause + (by === me ? '' : ' at age ' + L.age(q)) + '.', close ? 'bad' : '');
      if (close) me.stats.happy = Y.clamp(me.stats.happy - Y.int(8, 25) * (me.rels[q.id].r / 100 + .3));
      if (['mother', 'father', 'parent', 'spouse', 'grandparent'].includes(t)) L.inherit(G, me, q);
      if (L.ROMANTIC.includes(t)) me.rels[q.id].t = t === 'spouse' ? 'spouse' : 'ex', L.stat(G, me, 'widowed');
    }
    if (q.prison) q.prison = null;
    Y.hooks.run('death', G, q, by);
  };

  /* When someone close dies you may get part of what they had. */
  L.inherit = (G, me, q) => {
    const worth = Math.max(0, L.netWorth(G, q)); if (worth < 100) return;
    const heirs = L.relsOf(G, q).filter(x => x.alive && ['child', 'spouse'].includes(q.rels[x.id].t));
    if (!heirs.includes(me) && !['grandparent'].includes(L.relType(G, me, q))) return;
    const n = Math.max(1, heirs.length), share = Math.round(worth / n * (L.relType(G, me, q) === 'grandparent' ? Y.R() * .3 : (.6 + Y.R() * .4)) * (q.hid.gen / 100 + .5));
    if (share > 50) { me.money += share; L.stat(G, me, 'inherited', share); L.log(G, 'I inherited ' + Y.money(share) + ' from ' + L.tag(q) + '.', 'good'); }
    q.money = 0;
  };

  /* After death: who can carry on. Children first, by age. */
  L.heirs = G => { const me = L.me(G); return L.relsOf(G, me, 'child').filter(c => c.alive).sort((a, b) => a.born - b.born); };
  L.continueAs = (G, childId) => {
    const old = L.me(G), kid = G.people[childId]; if (!kid || !kid.alive) throw new Error('That child cannot carry on');
    const will = old.will || {}; const worth = Math.max(0, L.netWorth(G, old));
    const kids = L.heirs(G); const shares = {};
    const total = kids.reduce((s, k) => s + (will[k.id] !== undefined ? will[k.id] : 1), 0) + (L.spouse(G, old) ? 1 : 0);
    for (const k of kids) shares[k.id] = total ? worth * (will[k.id] !== undefined ? will[k.id] : 1) / total : 0;
    const tax = L.country(kid.country).estate || .1;
    const gets = Math.round((shares[kid.id] || 0) * (1 - (worth > 1e6 ? tax : 0)));
    kid.money = Y.num(kid.money) + gets;
    for (const a of old.assets || []) if (a.alive !== false && a.kind !== 'pet' && (will.assets || {})[a.uid] !== 'sell') { a.owner = kid.id; kid.assets.push(a); }
    old.assets = [];
    G.pid = kid.id; G.dead = false; G.gen = (G.gen || 1) + 1; G.lifeId++;
    G.log = [{ age: L.age(kid), year: G.year, lines: [] }];
    L.log(G, 'I am ' + L.tag(kid) + ', child of ' + L.tag(old) + '. I carry on the family.');
    if (gets > 0) L.log(G, 'I inherited ' + Y.money(gets) + (worth > 1e6 ? ' after estate tax' : '') + '.', 'good');
    for (const id in kid.rels) { const q = G.people[id]; if (!q) delete kid.rels[id]; }
    Y.hooks.run('heir', G, kid, old);
    return kid;
  };

  /* NPC jobs are just a label and a pay figure. */
  L.npcJob = (G, q) => { const list = Y.vals(Y.data.jobs).filter(j => !j.special && (j.minAge || 18) <= Math.max(18, L.age(q)) && (j.cat !== 'military')); const j = Y.pick(list); if (j) q.job = { id: j.id, level: 0, perf: 50, years: 0, npc: 1, pay: Math.round((j.ladder ? j.ladder[0].pay : j.pay) * L.country(q.country).wage) }; };
  L.jobWord = q => { const a = L.age(q); if (!q.job) return a >= 66 ? 'retired' : 'unemployed'; const j = Y.data.jobs[q.job.id]; if (!j) return 'working'; const t = j.ladder ? j.ladder[q.job.level || 0].title : j.name; return /^[aeiou]/i.test(t) ? 'an ' + t.toLowerCase() : 'a ' + t.toLowerCase(); };

  /* A simple plug-in point for code mods and for the systems files. */
  Y.hooks = { list: { year: [], birth: [], death: [], heir: [], load: [], event: [] },
    on(k, f, id) { (this.list[k] = this.list[k] || []).push([f, id || 'game']); },
    run(k, ...a) { for (const h of this.list[k] || []) { try { h[0](...a); } catch (e) { (Y.mods ? Y.mods.errors : []).push(h[1] + ' ' + k + ': ' + e.message); this.list[k] = this.list[k].filter(x => x !== h); } } } };
})(Y);
