/* Random events, choices and consequences that land years later.
   An event is plain data (see data/events-*.js and MODDING.md). */
(function (Y) {
  const L = Y.life, E = Y.events = {};

  /* Who an event is about. Returns a person or null. */
  E.bind = (G, p, sel, dead) => {
    if (!sel) return null;
    const [kind, arg] = sel.split(':');
    const alive = L.relsOf(G, p).filter(q => dead || q.alive);
    const by = t => alive.filter(q => L.relType(G, p, q) === t || (t === 'parent' && ['mother', 'father', 'parent'].includes(L.relType(G, p, q))) || (t === 'romance' && L.ROMANTIC.includes(L.relType(G, p, q))) || (t === 'family' && L.FAMILY.includes(L.relType(G, p, q))));
    if (kind === 'stranger' || kind === 'new') {
      const a = L.age(p), peerish = kind === 'new' && ['classmate', 'friend', 'enemy', 'inmate', 'coworker', 'sibling'].includes(arg);
      const [lo, hi] = peerish ? [a < 18 ? Math.max(0, a - 1) : Math.max(18, a - 8), a < 18 ? a + 1 : a + 8] : (arg && arg.includes('-') ? arg : '18-60').split('-').map(Number);
      const q = L.make(G, { country: p.country, city: p.city, born: G.year - Y.int(lo, hi) });
      if (kind === 'new' && arg && !arg.includes('-')) L.setRel(G, p, q, arg, Y.int(30, 60)); else q.temp = G.year;
      return q;
    }
    if (kind === 'peer') { // someone around your age, new to you
      const a = L.age(p), q = L.make(G, { country: p.country, city: p.city, born: G.year - Y.clamp(a + Y.int(-2, 2), a < 18 ? 0 : 18, 120) }); q.temp = G.year; return q;
    }
    const list = by(kind); if (!list.length) return null;
    if (arg === 'old') return list.sort((a, b) => a.born - b.born)[0];
    return Y.pick(list);
  };

  /* Tokens in event text. {w} is a link to the other person. */
  E.fill = (G, s, ctx) => {
    if (!s) return '';
    const p = ctx.p, w = ctx.w, M = w && w.sex === 'M';
    return String(s).replace(/\{([a-zA-Z.]+)(?::([^}]*))?\}/g, (m, k, a) => {
      switch (k) {
        case 'me': return p.first;
        case 'w': return w ? L.tag(w) : 'someone';
        case 'w.first': return w ? w.first : 'someone';
        case 'rel': return w ? L.relWord(G, p, w) : 'friend';
        case 'he': return w ? (M ? 'he' : 'she') : 'they'; case 'He': return w ? (M ? 'He' : 'She') : 'They';
        case 'him': return w ? (M ? 'him' : 'her') : 'them'; case 'his': return w ? (M ? 'his' : 'her') : 'their'; case 'His': return w ? (M ? 'His' : 'Her') : 'Their';
        case 'city': return p.city; case 'country': return L.country(p.country).name;
        case 'job': return p.job ? L.jobTitle(p) : 'job';
        case 'boss': { const b = L.relsOf(G, p, 'boss').find(x => x.alive); return b ? L.tag(b) : 'my boss'; }
        case 'v': return ctx.vars && ctx.vars[a] !== undefined ? ctx.vars[a] : '';
        case 'money': return Y.money(ctx.vars && ctx.vars.money !== undefined ? ctx.vars.money : +a);
        case 'pick': return Y.pick((a || '').split('|'));
        case 'age': return String(L.age(w || p));
      }
      return m;
    });
  };

  E.ok = (G, p, ev, w) => {
    const a = L.age(p);
    if (ev.age && (a < ev.age[0] || a > (ev.age[1] === undefined ? 200 : ev.age[1]))) return false;
    if (ev.prison !== undefined ? !!p.prison !== !!ev.prison : p.prison && !ev.anywhere) return false;
    if (ev.once !== false && p.seen && p.seen[ev.id] && !ev.repeat) return false;
    if (ev.repeat && p.seen && p.seen[ev.id] && G.year - p.seen[ev.id] < (ev.cool || 4)) return false;
    if (ev.romance && (a < 18 || (w && L.age(w) < 18))) return false; // adults only, always
    if (ev.if && !Y.rules.test(G, ev.if, { p, w })) return false;
    return true;
  };

  /* Pick this year's events and queue the ones with choices. */
  E.yearly = (G, p) => {
    // consequences scheduled earlier come first
    const due = G.later.filter(x => x.year <= G.year); G.later = G.later.filter(x => x.year > G.year);
    for (const d of due) { const ev = Y.data.events[d.ev]; if (!ev) continue; const w = d.w != null ? G.people[d.w] : null; if (d.w != null && (!w || (!w.alive && !ev.dead))) continue; if (ev.if && !Y.rules.test(G, ev.if, { p, w })) continue; if (ev.age && (L.age(p) < ev.age[0] || L.age(p) > (ev.age[1] ?? 200))) continue; E.fire(G, p, ev, w, d.vars); }
    if (!p.alive) return;
    const all = Y.vals(Y.data.events).filter(e => !e.chain && !e.manual);
    const want = p.prison ? Y.wpick([0, 1, 2], n => [30, 50, 20][n]) : Y.wpick([0, 1, 2, 3], n => [10, 45, 33, 12][n]);
    let tries = 0, got = 0; const used = {};
    while (got < want && tries++ < 40) {
      const ev = Y.wpick(all, e => used[e.id] ? 0 : Y.num(e.weight, 1) * (L.age(p) >= (e.age ? e.age[0] : 0) && L.age(p) <= (e.age ? (e.age[1] ?? 200) : 200) ? 1 : 0));
      if (!ev) break; used[ev.id] = 1;
      const w = ev.who ? E.bind(G, p, ev.who, ev.dead) : null;
      if (ev.who && !w) continue;
      if (!E.ok(G, p, ev, w)) { if (w && w.temp === G.year && !Y.keys(w.rels).length) delete G.people[w.id]; continue; }
      E.fire(G, p, ev, w); got++;
      if (!p.alive) return;
    }
  };

  E.fire = (G, p, ev, w, vars) => {
    p.seen = p.seen || {}; p.seen[ev.id] = G.year;
    const ctx = { p, w, vars: Object.assign({}, vars || {}) };
    if (ev.vars) for (const k in ev.vars) { const v = ev.vars[k]; ctx.vars[k] = Array.isArray(v) ? (typeof v[0] === 'number' ? Y.int(v[0], v[1]) : Y.pick(v)) : v; }
    if (ev.cost) ctx.vars.money = typeof ev.cost === 'number' ? ev.cost : Y.int(ev.cost[0], ev.cost[1]);
    Y.hooks.run('event', G, ev, ctx);
    if (!ev.choices || !ev.choices.length) {
      if (ev.text) L.log(G, E.fill(G, ev.text, ctx), ev.cls);
      Y.rules.apply(G, ev.do, ctx); if (ev.say) L.log(G, E.fill(G, ev.say, ctx), ev.cls);
      if (ev.next) { const n = Y.data.events[ev.next]; if (n) E.fire(G, p, n, w, ctx.vars); }
      return null;
    }
    const item = { ev: ev.id, w: w ? w.id : null, vars: ctx.vars };
    G.queue.push(item); return item;
  };

  /* The choices a popup offers right now (some hide behind conditions). */
  E.options = (G, item) => { const ev = Y.data.events[item.ev]; const p = L.me(G), w = item.w != null ? G.people[item.w] : null; return (ev.choices || []).map((c, i) => ({ c, i })).filter(o => !o.c.if || Y.rules.test(G, o.c.if, { p, w })); };

  /* Resolve the first queued popup. Returns what to show in the result card. */
  E.choose = (G, idx) => {
    const item = G.queue[0]; if (!item) return null;
    const ev = Y.data.events[item.ev]; const p = L.me(G), w = item.w != null ? G.people[item.w] : null;
    G.queue.shift();
    if (!ev) return null;
    const ctx = { p, w, vars: item.vars || {} };
    const opts = E.options(G, item); const o = opts.find(x => x.i === idx) || opts[0]; if (!o) return null;
    const c = o.c; const before = Y.copy({ s: p.stats, m: p.money });
    let branch = c;
    if (c.odds !== undefined) { const win = typeof c.odds === 'number' ? Y.R() < c.odds : Y.rules.test(G, c.odds, ctx); branch = Object.assign({}, c, win ? c.win || {} : c.lose || {}); ctx.won = win; }
    if (ev.text) L.log(G, E.fill(G, ev.text, ctx) + ' ' + (c.log ? E.fill(G, c.log, ctx) : 'I chose to ' + E.fill(G, c.t, ctx).replace(/^./, x => x.toLowerCase()).replace(/[.!]$/, '').replace(/ \(\$[\d,]+\)$/, '') + '.'), ev.cls);
    Y.rules.apply(G, branch.do, ctx);
    const say = branch.say ? E.fill(G, branch.say, ctx) : '';
    if (say) L.log(G, say, branch.cls);
    if (branch.next && p.alive) { const n = Y.data.events[branch.next]; if (n) E.fire(G, p, n, w, ctx.vars); }
    if (w && w.temp && !Y.keys(w.rels).length) delete G.people[w.id];
    return { title: ev.title || '', text: say, changes: E.diff(before, p), icon: ev.icon };
  };

  E.diff = (b, p) => { const out = []; for (const k in b.s) { const d = p.stats[k] - b.s[k]; if (d) out.push([k, d]); } const dm = (p.money || 0) - b.m; if (dm) out.push(['money', dm]); return out; };

  /* Run an event on purpose (activities, mods, god mode). */
  E.run = (G, id, w, vars) => { const ev = Y.data.events[id]; if (!ev) throw new Error('No event "' + id + '"'); return E.fire(G, L.me(G), ev, w || null, vars); };

  L.onYear(60, (G, p) => E.yearly(G, p));
})(Y);
