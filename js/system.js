/* Effects that need code, used by the built-in system events. */
(function (Y) {
  const L = Y.life, F = Y.rules.effects;
  F.trial = (G, p, a, ctx) => { const r = Y.crime.trial(G, p, (ctx.vars || {}).crime || 'assault', +a[0] || 0); (ctx.vars = ctx.vars || {}).result = r; };
  F.enlist = (G, p, a) => { L.hire(G, p, a[0] || 'army'); };
  F.college = (G, p) => { const r = Y.school.apply(G, p, 'college', 'general', 'self'); if (!r.ok) Y.school.apply(G, p, 'college', 'general', 'loan'); };
  F.gap = (G, p) => { L.flag(G, p, 'gap_year'); };
  F.give = (G, p, a, ctx) => { const v = Math.round(+a[0] || 0); if (!ctx.w) return; p.money -= v; ctx.w.money = Y.num(ctx.w.money) + v; };
  F.take = (G, p, a, ctx) => { if (!ctx.w) return; const v = Math.min(Math.max(0, Y.num(ctx.w.money)), Math.round(+a[0] || 0)); ctx.w.money -= v; p.money += v; ctx.vars.money = v; };
  F.pregnant = (G, p, a, ctx) => { const pt = ctx.w || L.partner(G, p); if (pt) Y.love.haveBaby(G, p, pt); };
  F.hero = (G, p) => { L.flag(G, p, 'died_hero'); };
  F.move = (G, p, a) => { const c = Y.data.countries[a[0]] ? a[0] : Y.pick(Y.keys(Y.data.countries)); p.country = c; p.city = Y.pick(L.country(c).cities); };
  F.fame_peak = (G, p) => { if (p.fame >= 50) L.stat(G, p, 'fame_peak'); };
  F.heirloom = (G, p) => { const types = Y.keys(Y.data.assets).filter(k => Y.data.assets[k].kind === 'heirloom'); L.giveAsset(G, p, Y.pick(types)); };
  F.sickw = (G, p, a, ctx) => { if (ctx.w) L.infect(G, ctx.w, a[0]); };
  F.engage = (G, p, a, ctx) => { if (ctx.w && L.age(p) >= 18 && L.age(ctx.w) >= 18) L.setRel(G, p, ctx.w, 'fiance'); };
  F.wed = (G, p, a, ctx) => { if (ctx.w && L.age(p) >= 18 && L.age(ctx.w) >= 18) { L.setRel(G, p, ctx.w, 'spouse'); L.stat(G, p, 'marriages'); L.flag(G, p, 'married_once'); } };
  F.sober = (G, p) => { p.addict = []; L.stat(G, p, 'rehab'); };
  F.surrender = (G, p) => { L.flag(G, p, 'surrendered'); L.kill(G, p, 'giving up'); };
  /* Counters some ribbons and achievements read every year. */
  L.onYear(95, (G, p) => {
    if (p.fame >= 50) L.stat(G, p, 'fame_peak'); if (p.job && (Y.data.jobs[p.job.id] || {}).cat === 'military') L.stat(G, p, 'military_years');
    const best = (p.biz || []).reduce((m, b) => Math.max(m, b.value), 0); if (best > (p.count.biz_peak || 0)) p.count.biz_peak = best;
    for (const b of p.biz || []) if (!p.count['biz_' + b.type]) p.count['biz_' + b.type] = 1;
  });
})(Y);
