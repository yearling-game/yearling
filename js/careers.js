/* Special careers (fame, sport, politics, crime families and more), owned
   businesses, social media and fame. All of them are driven by data, so a mod can
   add a new career or business without code. */
(function (Y) {
  const L = Y.life, K = Y.careers = {};
  K.rank = (p) => { const c = p.career && Y.data.careers[p.career.id]; return c ? c.ranks[Math.min(p.career.rank, c.ranks.length - 1)] : null; };
  K.title = p => { const r = K.rank(p); return r ? r.title : ''; };
  K.why = (G, p, c) => { const a = L.age(p); if (a < (c.minAge || 18)) return 'Too young'; if (c.maxAge && a > c.maxAge) return 'Too old'; if (p.prison) return 'In prison'; if (c.req && !Y.rules.test(G, c.req, { p })) return c.reqText || 'I do not meet the requirements'; return ''; };
  K.join = (G, p, id) => {
    const c = Y.data.careers[id]; if (!c) return 'No such career.';
    const why = K.why(G, p, c); if (why) return why + '.';
    const ok = c.odds === undefined ? true : typeof c.odds === 'number' ? Y.R() < c.odds : Y.rules.test(G, c.odds, { p });
    if (!ok) { L.log(G, Y.events.fill(G, c.fail || 'I tried to break in as ' + A(c.ranks[0].title) + ', but nobody bit.', { p })); return Y.events.fill(G, c.fail || 'Nobody bit. Maybe next year.', { p }); }
    if (c.full && p.job) Y.work.quit(G, p, true);
    p.career = { id, rank: 0, skill: Y.num(p.skills && p.skills[c.skill], 10), perf: 55, years: 0, start: G.year };
    L.stat(G, p, 'special_careers'); L.flag(G, p, 'career_' + id);
    const t = Y.events.fill(G, c.joinText || 'I started out as ' + A(c.ranks[0].title) + '.', { p }); L.log(G, t, 'good'); return t;
  };
  const A = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s.toLowerCase();
  K.leave = (G, p) => { if (!p.career) return; L.log(G, 'I left my career as ' + A(K.title(p)) + '.'); p.career = null; };
  K.act = (G, p, i) => {
    const c = Y.data.careers[p.career.id], act = c.actions[i]; if (!act) return '';
    if (act.if && !Y.rules.test(G, act.if, { p })) return 'Not right now.';
    p.career.acted = p.career.acted === G.year ? G.year : G.year; p.career.acts = p.career.acted === G.year ? (p.career.acts || 0) + 1 : 1;
    if (p.career.acts > 6) return 'I have done enough for this year.';
    const ctx = { p, w: null, vars: {} }; let b = act;
    if (act.odds !== undefined) { const win = typeof act.odds === 'number' ? Y.R() < act.odds + p.career.skill / 400 : Y.rules.test(G, act.odds, ctx); b = Object.assign({}, act, win ? act.win || {} : act.lose || {}); }
    if (b.cost) { if (p.money < b.cost) return 'That costs ' + Y.money(b.cost) + '.'; p.money -= b.cost; }
    Y.rules.apply(G, b.do, ctx); if (b.perf) p.career.perf = Y.clamp(p.career.perf + b.perf); if (b.skill) p.career.skill = Y.clamp(p.career.skill + b.skill);
    if (b.pay) { const v = Math.round(Y.int(b.pay[0], b.pay[1]) * L.country(p.country).wage); p.money += v; ctx.vars.money = v; }
    const t = Y.events.fill(G, b.say || 'Done.', ctx) + (b.pay ? ' I made ' + Y.money(ctx.vars.money) + '.' : ''); L.log(G, t, b.cls); return t;
  };
  K.income = (G, p) => { const r = K.rank(p); if (!r || !r.pay) return []; const v = Math.round(Y.int(r.pay[0], r.pay[1]) * (.5 + p.career.perf / 100) * L.country(p.country).wage); return [[r.title + ' earnings', v], ['Tax on earnings', -Y.fin.tax(G, p, v)]]; };

  L.onYear(42, (G, p) => {
    if (p.career) {
      const c = Y.data.careers[p.career.id]; if (!c) { p.career = null; return; }
      p.career.years++; p.career.perf = Y.clamp(Math.round(p.career.perf * .8 + (p.career.acted === G.year ? 14 : 0) + Y.int(-6, 6) + p.stats.happy * .05));
      const next = c.ranks[p.career.rank + 1];
      if (next && p.career.skill >= (next.need || 0) && p.career.perf > 55 && Y.chance(.45)) { p.career.rank++; L.log(G, Y.events.fill(G, next.say || 'I moved up. I am now ' + A(next.title) + '.', { p }), 'good'); L.stat(G, p, 'career_rank_ups'); }
      const r = K.rank(p); if (r && r.fame) p.fame = Y.clamp(Math.round(p.fame + (r.fame - p.fame) * .3));
      if (c.yearly) Y.rules.apply(G, c.yearly, { p });
      if (c.risk && Y.R() < c.risk.chance && Y.data.events[c.risk.event]) Y.events.run(G, c.risk.event);
      if (c.maxAge && L.age(p) > c.maxAge) { L.log(G, 'I retired from my career as ' + A(K.title(p)) + '.'); p.career = null; }
    }
    // fame fades if nothing feeds it
    if (p.fame > 0 && (!p.career || !(K.rank(p) || {}).fame)) p.fame = Y.clamp(p.fame - Y.int(2, 6));
    // social media
    for (const id in p.social || {}) { const s = p.social[id]; if (s.banned) continue; s.followers = Math.max(0, Math.round(s.followers * (1 + (s.posted === G.year ? .05 : -.08)) + (p.fame * 200))); if (s.followers > 100000 && s.posted === G.year) { const v = Math.round(s.followers * .02); p.money += v; L.log(G, 'Sponsors paid me ' + Y.money(v) + ' for my posts on ' + (Y.data.platforms[id] || {}).name + '.'); } }
    p.followers = Y.vals(p.social).reduce((s, x) => s + x.followers, 0);
    // businesses
    for (const b of p.biz || []) K.bizYear(G, p, b);
    p.biz = (p.biz || []).filter(b => !b.closed);
  });

  /* Social media posting. */
  K.post = (G, p, id, kind) => {
    const pl = Y.data.platforms[id]; if (!pl) return ''; if (L.age(p) < 13) return 'I am too young for ' + pl.name + '.';
    p.social = p.social || {}; const s = p.social[id] = p.social[id] || { followers: 0, posts: 0, joined: G.year };
    if (s.banned) return 'My account is suspended.';
    if (s.posted === G.year && s.n >= 5) return 'I have posted enough this year.';
    s.n = s.posted === G.year ? (s.n || 0) + 1 : 1; s.posted = G.year; s.posts++; L.stat(G, p, 'posts');
    const base = (p.stats.looks * .4 + p.stats.smarts * .2 + p.fame * 3 + 10) * (pl.boost || 1);
    let gain = Math.round(base * Y.R() * (1 + s.followers / 2000));
    let t = '';
    if (Y.chance(.04)) { gain *= 40; t = 'My post went viral on ' + pl.name + '!'; L.stat(G, p, 'viral'); }
    else if (kind === 'edgy' && Y.chance(.15)) { if (Y.chance(.3)) { s.banned = G.year; t = pl.name + ' suspended my account.'; gain = 0; } else { gain = -Math.round(s.followers * .2); t = 'My edgy post backfired.'; } }
    else t = Y.pick(['I posted a photo of my lunch.', 'I posted a hot take.', 'I posted a selfie.', 'I posted a video of my dance moves.', 'I posted a long thread about nothing.', 'I posted a sunset photo.']) + ' ';
    s.followers = Math.max(0, s.followers + gain);
    if (s.followers >= 1e6 && !s.verified && Y.chance(.3)) { s.verified = G.year; t += ' I got verified.'; L.stat(G, p, 'verified'); }
    if (s.followers > 1e5) p.fame = Y.clamp(p.fame + 1);
    t += ' I now have ' + s.followers.toLocaleString('en-US') + ' followers.'; L.log(G, t); return t;
  };

  /* Businesses: buy or start one, then run it. */
  K.startBiz = (G, p, type, name) => {
    const v = Y.data.ventures[type]; if (!v) return 'No such business.'; if (L.age(p) < 18) return 'I am too young to own a business.';
    const cost = Math.round(Y.int(v.cost[0], v.cost[1]) * L.country(p.country).wage);
    if (p.money < cost) return 'Starting one costs about ' + Y.money(cost) + '.';
    p.money -= cost; p.biz = p.biz || [];
    const b = { uid: Y.assets.uid(G), type, name: name || Y.pick(v.names || [v.name]), value: Math.round(cost * .9), pop: 30, staff: v.staff || 2, start: G.year, quality: 40, cooked: 0 };
    p.biz.push(b); L.stat(G, p, 'businesses'); L.log(G, 'I opened ' + b.name + ', my own ' + v.name.toLowerCase() + '.', 'good'); return 'Open for business.';
  };
  K.bizYear = (G, p, b) => {
    const v = Y.data.ventures[b.type]; if (!v) { b.closed = 1; return; }
    const profit = Math.round(b.value * (v.margin || .1) * (b.pop / 50 + b.quality / 100 - .4) + Y.gauss(0, b.value * .05) - b.staff * 30000 * L.country(p.country).wage * .3);
    b.last = profit; p.money += profit; b.value = Math.max(1000, Math.round(b.value * (1 + profit / Math.max(1, b.value) * .5)));
    b.pop = Y.clamp(Math.round(b.pop * .9 + b.quality * .1 + Y.int(-5, 5)));
    L.log(G, b.name + (profit >= 0 ? ' made ' + Y.money(profit) : ' lost ' + Y.money(-profit)) + ' this year.', profit >= 0 ? 'good' : 'bad');
    if (b.cooked && Y.chance(.15)) { L.log(G, 'Auditors found the cooked books at ' + b.name + '.', 'bad'); Y.crime.arrest(G, p, 'fraud'); }
    if (b.value < 5000 && profit < 0) { b.closed = 1; L.log(G, b.name + ' went out of business.', 'bad'); }
  };
  K.bizAct = (G, p, b, what) => {
    const v = Y.data.ventures[b.type] || {}; const cost = Math.round(b.value * .1 + 2000);
    if (what === 'sell') { p.money += b.value; b.closed = 1; p.biz = p.biz.filter(x => x !== b); L.stat(G, p, 'biz_sold'); L.log(G, 'I sold ' + b.name + ' for ' + Y.money(b.value) + '.'); return 'Sold.'; }
    if (what === 'cook') { b.cooked = G.year; b.value = Math.round(b.value * 1.2); p.hid.karma = Y.clamp(p.hid.karma - 10); return 'The numbers look amazing now. Too amazing.'; }
    if (p.money < cost) return 'That costs ' + Y.money(cost) + '.';
    p.money -= cost;
    if (what === 'market') { b.pop = Y.clamp(b.pop + Y.int(5, 20)); return 'Billboards, influencers, a jingle. People noticed.'; }
    if (what === 'upgrade') { b.quality = Y.clamp(b.quality + Y.int(8, 20)); b.value += Math.round(cost * .8); return (v.upgrade || 'I upgraded the place.'); }
    if (what === 'hire') { b.staff++; b.quality = Y.clamp(b.quality + 4); return 'I hired another person. Payroll grew.'; }
    if (what === 'fire') { if (b.staff <= 1) return 'I am the last one left.'; b.staff--; b.quality = Y.clamp(b.quality - 3); p.money += cost; return 'I let someone go.'; }
    return '';
  };
})(Y);
