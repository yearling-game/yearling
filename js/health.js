/* Illness, doctors, addiction and rehab. */
(function (Y) {
  const L = Y.life, H = Y.health = {};
  L.infect = (G, p, id) => { const d = Y.data.diseases[id]; if (!d || (p.ill || []).some(x => x.id === id)) return; p.ill = p.ill || []; p.ill.push({ id, since: G.year }); if (p === L.me(G)) { L.log(G, 'I ' + (d.verb || 'came down with') + ' ' + d.name.toLowerCase() + '.', 'bad'); L.stat(G, p, 'diseases'); } };
  L.cure = (G, p, id) => { const n = (p.ill || []).length; p.ill = (p.ill || []).filter(x => id && x.id !== id); if (n !== p.ill.length && p === L.me(G)) L.log(G, 'I was cured' + (id ? ' of ' + Y.data.diseases[id].name.toLowerCase() : '') + '.', 'good'); };
  L.addict = (G, p, id) => { p.addict = p.addict || []; if (!p.addict.includes(id)) { p.addict.push(id); if (p === L.me(G)) L.log(G, 'I am addicted to ' + id + ' now.', 'bad'); L.stat(G, p, 'addictions'); } };

  L.onYear(15, (G, p) => {
    const a = L.age(p);
    for (const d of Y.vals(Y.data.diseases)) {
      if ((p.ill || []).some(x => x.id === d.id)) continue;
      if (d.age && (a < d.age[0] || a > d.age[1])) continue;
      let ch = Y.num(d.chance, .01) * (d.old ? Math.pow(Math.max(a, 20) / 60, 2.5) : 1) * (p.stats.health < 40 ? 1.5 : 1);
      if (d.if && !Y.rules.test(G, d.if, { p })) continue;
      if (Y.R() < ch) L.infect(G, p, d.id);
    }
    for (const x of (p.ill || []).slice()) {
      const d = Y.data.diseases[x.id]; if (!d) { p.ill = p.ill.filter(y => y !== x); continue; }
      p.stats.health = Y.clamp(p.stats.health - Y.int(d.hurt[0], d.hurt[1])); p.stats.happy = Y.clamp(p.stats.happy - Y.int(0, 4));
      if (d.passes && Y.R() < d.passes) { p.ill = p.ill.filter(y => y !== x); L.log(G, (/^(the|a|an) /i.test(d.name) ? d.name.replace(/^(the|a|an) /i, 'The ') : 'My ' + d.name.toLowerCase()) + ' went away on its own.'); }
    }
  });

  /* Parents take sick kids to the doctor, at least most of the time. */
  L.onYear(16, (G, p) => { if (L.age(p) >= 18 || !(p.ill || []).length) return; const par = L.parents(G, p).find(x => x.alive); if (!par || Y.chance(.3)) return; for (const x of p.ill.slice()) { const d = Y.data.diseases[x.id]; if (d && Y.R() < (d.curable ? .8 : (d.treat || .1))) { L.cure(G, p, x.id); } } });

  /* Doctor visit. kind: doctor | er | alt | psych | herbal */
  H.visit = (G, p, kind) => {
    const C = L.country(p.country), cost = Math.round(({ doctor: 250, er: 1200, alt: 400, psych: 300, herbal: 80, dentist: 200 }[kind] || 250) * (C.freecare ? .05 : 1) * C.wage);
    if (p.money < cost && L.age(p) >= 18) return 'I cannot afford the ' + Y.money(cost) + ' bill.';
    if (L.age(p) >= 18) p.money -= cost;
    const ill = (p.ill || []).slice();
    if (!ill.length) { p.stats.health = Y.clamp(p.stats.health + (kind === 'alt' ? Y.int(0, 4) : Y.int(1, 3))); return kind === 'psych' ? (p.stats.happy = Y.clamp(p.stats.happy + Y.int(2, 8)), 'I talked through my life with a psychiatrist. I feel a little lighter.') : 'The doctor found nothing wrong. Go me.'; }
    const out = [];
    for (const x of ill) {
      const d = Y.data.diseases[x.id]; if (!d) continue;
      if (kind === 'psych' && !d.mind) continue; if (kind !== 'psych' && d.mind && kind !== 'alt') { out.push('The doctor suggested a psychiatrist for my ' + d.name.toLowerCase() + '.'); continue; }
      const odds = kind === 'alt' ? (d.curable ? .15 : .03) : kind === 'herbal' ? (d.curable ? .08 : .01) : d.curable ? .85 : (d.treat || .12);
      if (Y.R() < odds) { L.cure(G, p, d.id); out.push('Treatment cured my ' + d.name.toLowerCase() + '.'); p.stats.health = Y.clamp(p.stats.health + Y.int(5, 15)); }
      else { out.push('Treatment did not cure my ' + d.name.toLowerCase() + '.'); p.stats.health = Y.clamp(p.stats.health + Y.int(0, 4)); }
    }
    if (kind === 'herbal' && Y.chance(.1)) { p.stats.smarts = Y.clamp(p.stats.smarts - 5); out.push('Whatever was in that tea made me dumber.'); }
    const t = out.join(' '); L.log(G, t); return t;
  };
  H.rehab = (G, p) => { if (!(p.addict || []).length) return 'I am not addicted to anything.'; const cost = Math.round(15000 * L.country(p.country).wage); if (p.money < cost) return 'Rehab costs ' + Y.money(cost) + '. I cannot afford it.'; p.money -= cost; if (Y.R() < .6 + p.hid.disc / 300) { const was = p.addict.join(' and '); p.addict = []; L.stat(G, p, 'rehab'); L.log(G, 'I finished rehab and kicked my ' + was + ' habit.', 'good'); return 'I got clean.'; } L.log(G, 'I left rehab early. It did not take.', 'bad'); return 'It did not work this time.'; };
})(Y);
