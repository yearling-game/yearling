/* Things that last across lives: the graveyard, ribbons, achievements and
   challenges. Also the time machine. */
(function (Y) {
  const L = Y.life, M = Y.meta = {};
  M.blank = () => ({ v: 1, graveyard: [], ribbons: {}, ach: {}, challenges: {}, lives: 0, best: {} });

  M.unlock = (G, id) => { const a = Y.data.achievements[id]; if (!a || G.meta.ach[id]) return; G.meta.ach[id] = Date.now(); (G.toasts = G.toasts || []).push({ icon: a.icon || '🏆', text: 'Achievement: ' + a.name }); };
  M.check = G => {
    const p = L.me(G); if (!p) return;
    for (const a of Y.vals(Y.data.achievements)) if (!G.meta.ach[a.id] && a.if && Y.rules.test(G, a.if, { p })) M.unlock(G, a.id);
    const ch = G.challenge; const def = ch && Y.data.challenges[ch.id];
    if (def && !ch.done) { ch.got = ch.got || {}; def.steps.forEach((s, i) => { if (!ch.got[i] && Y.rules.test(G, s.if, { p })) { ch.got[i] = 1; (G.toasts = G.toasts || []).push({ icon: '⭐', text: 'Challenge step: ' + s.t }); } }); if (def.steps.every((s, i) => ch.got[i])) { ch.done = Date.now(); G.meta.challenges[ch.id] = ch.done; (G.toasts = G.toasts || []).push({ icon: '🌟', text: 'Challenge complete: ' + def.name }); } }
  };
  M.ribbon = G => { const p = L.me(G); const list = Y.vals(Y.data.ribbons).sort((a, b) => (b.rank || 0) - (a.rank || 0)); for (const r of list) if (r.if && Y.rules.test(G, r.if, { p })) return r.id; return 'plain'; };
  M.onDeath = G => {
    const p = L.me(G); const rib = M.ribbon(G);
    G.meta.ribbons[rib] = (G.meta.ribbons[rib] || 0) + 1; G.meta.lives++;
    p.ribbon = rib;
    G.meta.graveyard.unshift({ name: p.first + ' ' + p.last, sex: p.sex, born: p.born, died: p.died, age: L.age(p), cause: p.cause, ribbon: rib, worth: L.netWorth(G, p), job: p.job ? L.jobTitle(p) : p.career ? Y.careers.title(p) : (p.retired ? 'Retired' : 'None'), country: p.country, edu: p.edu.level, kids: L.relsOf(G, p, 'child').length, gen: G.gen || 1, karma: p.hid.karma, happy: p.stats.happy, log: G.log.slice(-60).map(b => ({ age: b.age, lines: b.lines.slice(0, 12).map(x => Y.life.plain(G, x)) })) });
    if (G.meta.graveyard.length > 200) G.meta.graveyard.length = 200;
    M.check(G);
  };
  M.startChallenge = (G, id) => { if (!Y.data.challenges[id]) return; G.challenge = { id, got: {}, start: G.year }; };
  /* This week's challenge comes from the date, so it changes every week. */
  M.weekly = () => { const ids = Y.keys(Y.data.challenges).filter(id => !Y.data.challenges[id].hidden).sort(); if (!ids.length) return null; const wk = Math.floor(Date.now() / 6048e5); return ids[wk % ids.length]; };

  /* Time machine: keeps the last five years and can go back to any of them. */
  Y.timeMachine = {
    snap(G) { G.snaps = G.snaps || []; const c = Object.assign({}, G); delete c.snaps; delete c.meta; G.snaps.push({ year: G.year, age: L.age(L.me(G)), rng: Y.rng.s, data: JSON.stringify(c) }); if (G.snaps.length > 5) G.snaps.shift(); },
    back(G, years) { const s = (G.snaps || []).slice().reverse()[years - 1]; if (!s) return false; const keep = { meta: G.meta, snaps: G.snaps.slice(0, G.snaps.indexOf(s)), settings: G.settings }; const d = JSON.parse(s.data); for (const k of Object.keys(G)) delete G[k]; Object.assign(G, d, keep); G.queue = []; Y.rng.s = s.rng; L.stat(G, L.me(G), 'time_travel'); L.log(G, 'I went back in time.'); return true; },
    options(G) { return (G.snaps || []).slice().reverse().map((s, i) => ({ years: i + 1, age: s.age })); }
  };
})(Y);
