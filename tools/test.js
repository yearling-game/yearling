/* Plays thousands of lives with a random player and checks that nothing breaks.
   node tools/test.js [lives]   */
const load = require('./load');
const Y = load(); Y.strict = false;
const N = +process.argv[2] || 2000;
const L = Y.life;
const problems = {}; const bad = (k, msg) => { (problems[k] = problems[k] || []).length < 5 && problems[k].push(msg); };
const ages = [], gens = []; let crashes = 0, years = 0;

/* The bot: answers popups at random and sometimes does things on purpose. */
function botYear(G, p) {
  let guard = 0;
  while (G.queue.length && guard++ < 20) {
    const item = G.queue[0]; const opts = Y.events.options(G, item);
    if (!opts.length) { G.queue.shift(); continue; }
    const o = Y.pick(opts); const ev = Y.data.events[item.ev];
    Y.events.choose(G, o.i);
    if (o.c.go === 'uni' && p.alive) { const m = Y.pick(Y.keys(Y.data.majors)); Y.school.apply(G, p, 'uni', m, Y.pick(['parents', 'loan', 'scholarship', 'self'])); }
    if (o.c.go === 'jobs' && p.alive) { for (const j of Y.work.listings(G).slice(0, 5)) if (Y.work.applyFor(G, p, j.id).ok) break; }
    void ev;
  }
  if (!p.alive || G.dead) return;
  const a = L.age(p);
  const tryAct = list => { const it = Y.pick(list.filter(x => Y.acts.allowed(G, p, x))); if (!it) return; const pk = typeof it.pick === 'function' ? it.pick() : it.pick; it.run(G, p, pk ? Y.pick(pk)[1] : undefined); };
  if (Y.chance(.5)) tryAct(Y.acts.mind); if (Y.chance(.3)) tryAct(Y.acts.fun); if (Y.chance(.15)) tryAct(Y.acts.health); if (Y.chance(.05)) tryAct(Y.acts.misc.filter(x => !x.danger));
  if (a >= 18 && Y.chance(.3)) tryAct(Y.acts.love); if (a >= 20 && Y.chance(.25)) tryAct(Y.acts.family);
  if (Y.chance(.04)) tryAct(Y.acts.crimes());
  if (p.school && Y.chance(.5)) p.school.studied = G.year;
  if (a >= 18 && !p.job && !p.school && !p.prison && Y.chance(.6)) { for (const j of Y.work.listings(G).slice(0, 4)) if (Y.work.applyFor(G, p, j.id).ok) break; }
  if (p.job && Y.chance(.5)) p.job.worked = G.year;
  if (p.school && Y.chance(.25)) Y.depth.join(G, p, Y.pick(Y.keys(Y.depth.TEAMS)));
  if (p.school) for (const id in Y.depth.teamsOf(p)) if (Y.chance(.5)) { const acts = Y.depth.teamActs(G, p, id).filter(x => x.run && !x.off && (!x.danger || Y.chance(.05))); const x = Y.pick(acts); if (x) x.run(); }
  if (p.career && p.career.id === 'athlete') { const acts = Y.depth.proActs(G, p).filter(x => x.run && !x.off && !x.danger); const x = Y.pick(acts); if (x && Y.chance(.6)) x.run(); }
  if (p.career && p.career.id === 'actor') { if (Y.chance(.2)) Y.depth.agent(G, p, Y.int(0, 3)); for (const o of Y.depth.offers(G, p)) if (Y.chance(.5)) Y.depth.audition(G, p, o.i); }
  if (p.career && p.career.id === 'crime_family') { const c = Y.depth.fam(G, p); if (Y.chance(.6)) Y.depth.job(G, p, Y.int(0, Y.depth.JOBS.length - 1)); if (p.career && Y.chance(.3)) Y.depth.hit(G, p, Y.pick(['quiet', 'car', 'poison', 'hire', 'refuse'])); if (p.career && Y.chance(.2)) Y.depth.findRat(G, p, Y.pick(c.crew)); if (p.career && Y.chance(.03)) { c.informant = G.year; } if (p.career && c.informant && Y.chance(.1)) Y.depth.witness(G, p); }
  { const P = Y.packs; if (a >= 18 && Y.chance(.05)) { const ls = P.lots(G, p); const l = Y.pick(ls); if (l && !l.sold && p.money > l.est) { p.money -= l.est; l.sold = true; p.items = p.items || []; p.items.push({ uid: 1, name: l.name, type: l.type, paid: l.est, value: l.est, year: G.year }); } }
    if ((p.items || []).length && Y.chance(.1)) P.sellItem(G, p, p.items[0], Y.pick(['auction', 'black', 'museum']));
    if (a >= 18 && Y.chance(.03)) P.storage(G, p);
    if (a >= 18 && !p.resto && p.money > 300000 && Y.chance(.05)) P.openRestaurant(G, p, 'diner', Y.int(0, 1));
    if (p.resto && Y.chance(.3)) { const r = P.restoRows(G, p).filter(x => x.run && !x.danger); const x = Y.pick(r); if (x) x.run(); }
    if (a >= 21 && !p.zoo && p.money > 800000 && Y.chance(.03)) { const r = P.zooRows(G, p).find(x => x.run); if (r) r.run(); }
    if (a >= 21 && !p.commune && p.money > 200000 && Y.chance(.02)) { const r = P.communeRows(G, p).find(x => x.run); if (r) r.run(); }
    if (p.commune && Y.chance(.4)) { const r = P.communeRows(G, p).filter(x => x.run && !x.danger); const x = Y.pick(r); if (x) x.run(); }
    if (a >= 18 && !p.vamp && Y.chance(.003)) P.turnVampire(G, p);
    if (p.vamp) { P.hunt(G, p, Y.pick(['alley', 'club', 'bank'])); }
    const homes = (p.assets || []).filter(x => x.kind === 'house'); for (const h of homes) if (!h.rented && Y.chance(.2)) P.lease(G, p, h, P.applicants(G, p, h)[0]);
    if (Y.chance(.1)) { const r = P.outdoorRows(G, p).filter(x => a >= (x.age || 0) && (!x.if || Y.rules.test(G, x.if, { p })) && x.run); const x = Y.pick(r); if (x) x.run(); }
    if (a >= 14 && Y.chance(.02)) P.cyber(G, p); if (p.job && Y.chance(.02)) P.embezzle(G, p);
    if (p.prison && Y.chance(.3)) { const r = P.prisonRows(G, p).filter(x => x.run && !x.off); const x = Y.pick(r); if (x) x.run(); }
    if (p.money > 0 && a >= 18 && Y.chance(.05)) { const k = Y.pick(Object.keys(P.GAMES)), gm = P.GAMES[k]; const b = Math.min(p.money, 1000); const [d] = gm.play(b, Y.pick(gm.pick)[1]); p.money = Math.max(0, p.money + d); }
    if (p.school && Y.chance(.1)) { const r = P.cliqueRows(G, p); void r; p.school.clique = Y.pick(P.CLIQUES); } }
  if (a >= 16 && !p.career && Y.chance(.06)) Y.careers.join(G, p, Y.chance(.4) ? Y.pick(['actor', 'crime_family', 'athlete']) : Y.pick(Y.keys(Y.data.careers)));
  if (p.career && Y.chance(.6)) Y.careers.act(G, p, Y.int(0, Y.data.careers[p.career.id].actions.length - 1));
  if (a >= 25 && p.money > 300000 && Y.chance(.1)) { const s = Y.assets.shop(G, 'house'); if (s[0]) Y.assets.buy(G, p, s[0], 'cash'); }
  if (a >= 18 && p.money > 20000 && Y.chance(.1)) { const s = Y.assets.shop(G, 'car'); if (s[0]) Y.assets.buy(G, p, s[0], 'cash'); }
  if (a >= 25 && p.money > 200000 && Y.chance(.05)) Y.careers.startBiz(G, p, Y.pick(Y.keys(Y.data.ventures)));
  if (Y.chance(.1) && a >= 13) Y.careers.post(G, p, Y.pick(Y.keys(Y.data.platforms)));
  if (p.prison && Y.chance(.2)) Y.pick([Y.crime.escape, Y.crime.riot, Y.crime.appeal, Y.crime.bribe, Y.crime.joinGang, (g, q) => Y.crime.work(g, q, 'laundry')])(G, p);
  if (a >= 20 && p.money > 20000 && Y.chance(.1)) Y.invest.buy(G, p, Y.pick(Object.keys(Y.invest.KINDS)), Math.round(p.money * .2));
  if (Y.chance(.03)) Y.invest.sell(G, p, Y.pick(Object.keys(Y.invest.KINDS)));
  for (const q of L.relsOf(G, p).filter(q => q.alive).slice(0, 3)) if (Y.chance(.2)) { const acts = Y.acts.person(G, p, q).filter(x => !x.danger || Y.chance(.02)); const x = Y.pick(acts); if (x) { const pk = x.pick ? Y.pick(x.pick)[1] : undefined; x.run(G, p, pk); } }
  if (a > 60 && p.job && Y.chance(.3)) Y.work.retire(G, p);
}

/* Checks for things that should never happen. */
function audit(G) {
  const p = L.me(G);
  for (const q of Object.values(G.people)) {
    for (const k of ['happy', 'health', 'smarts', 'looks']) if (!(q.stats[k] >= 0 && q.stats[k] <= 100)) bad('stat out of range', q.first + ' ' + k + '=' + q.stats[k]);
    if (!isFinite(q.money)) bad('money not a number', q.first + ' ' + q.money);
    for (const id in q.rels) { const r = q.rels[id], o = G.people[id]; if (!o) continue; if (L.ROMANTIC.includes(r.t) && (L.age(q) < 18 || L.age(o) < 18) && q.alive && o.alive) bad('romance under 18', q.first + ' ' + L.age(q) + ' & ' + o.first + ' ' + L.age(o) + ' ' + r.t); if (!(r.r >= 0 && r.r <= 100)) bad('relationship out of range', r.r); }
    if (q.alive && L.age(q) > 125) bad('impossible age', q.first + ' ' + L.age(q));
    if (q.alive && q.born > G.year) bad('born in the future', q.first);
  }
  const mom = L.relsOf(G, p, 'mother')[0]; if (mom && !p.adopted && mom.born > p.born - 12) bad('mother too young', L.age(mom)); // adoptive parents can be close in age
  if (p.job && p.prison) bad('job in prison', L.jobTitle(p));
  if (p.job && L.age(p) < 14) bad('child with a full-time job', L.age(p));
  if (L.spouse(G, p) && L.age(p) < 18) bad('married child', L.age(p));
  if (p.school && p.school.type === 'primary' && L.age(p) > 13) bad('old in primary school', L.age(p));
  // dead people acting: any line this year naming a dead person as doing something after their death year
  const lines = (G.log[G.log.length - 1] || { lines: [] }).lines;
  for (const ln of lines) { const s = typeof ln === 'string' ? ln : ln.t; const m = s.match(/^@(\d+) (called|visited|asked|wants|gave|said)/); if (m) { const q = G.people[m[1]]; if (q && !q.alive && q.died < G.year) bad('dead person acting', s); } }
  for (const ln of lines) { const s = typeof ln === 'string' ? ln : ln.t; if (/undefined|NaN|\{[a-zA-Z.]+\}/.test(s)) bad('broken text', s); }
}

const t0 = Date.now(); const meta = Y.meta.blank();
for (let i = 0; i < N; i++) {
  let G;
  try {
    G = Y.newGame(meta, { seed: 1000 + i, year: 1990 + (i % 40) });
    let p = L.me(G), guard = 0;
    while (!G.dead && guard++ < 140) { L.ageUp(G); years++; audit(G); botYear(G, p); if (G.errors && G.errors.length) { bad('engine error', G.errors[0].split('\n').slice(0, 3).join(' | ')); G.errors = []; } }
    if (!G.dead) bad('life did not end', L.age(p));
    ages.push(L.age(p));
    // sometimes continue as a child and play a bit more
    const heirs = L.heirs(G); if (heirs.length && Y.chance(.3)) { const k = L.continueAs(G, heirs[0].id); let g2 = 0; while (!G.dead && g2++ < 20) { L.ageUp(G); years++; audit(G); botYear(G, k); } gens.push(G.gen); }
  } catch (e) { crashes++; bad('crash', (e.stack || String(e)).split('\n').slice(0, 4).join(' | ')); }
}
ages.sort((a, b) => a - b);
const q = f => ages[Math.floor(ages.length * f)];
console.log(`Lives: ${N}, years simulated: ${years}, time: ${((Date.now() - t0) / 1000).toFixed(1)}s, crashes: ${crashes}`);
console.log(`Age at death: min ${ages[0]}, 10% ${q(.1)}, median ${q(.5)}, 90% ${q(.9)}, max ${ages[ages.length - 1]}, mean ${(ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(1)}`);
console.log(`Died before 18: ${(ages.filter(a => a < 18).length / N * 100).toFixed(1)}%, reached 100: ${(ages.filter(a => a >= 100).length / N * 100).toFixed(2)}%`);
console.log('Ribbons:', JSON.stringify(meta.ribbons));
console.log('Achievements unlocked:', Object.keys(meta.ach).length, 'of', Object.keys(Y.data.achievements).length);
console.log('Rule errors:', [...new Set(Y.rules.errors)].slice(0, 10));
const keys = Object.keys(problems);
if (keys.length) { console.log('PROBLEMS:'); for (const k of keys) console.log(' -', k + ':', problems[k].join(' || ')); process.exitCode = 1; } else console.log('No problems found.');
