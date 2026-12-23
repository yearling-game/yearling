/* The rule language used by data files and mods. Two small languages, both plain
   strings so a .json mod can use them without running code:

   Conditions:  "age>=18 & job & !married"   "w.age>60 | flag:won_lottery"
     & means and, | means or (and binds tighter). ! in front negates.
     A term with no comparison is true when its value is truthy.
     "w." reads the other person in the event instead of you.

   Effects:     "happy+10 money-500 rel+5 flag:stole_bike later:5-9:bike_karma"
     Space separated. See MODDING.md for the full list. */
(function (Y) {
  const OPS = ['>=', '<=', '!=', '>', '<', '='];
  const cache = {};

  /* Read a value from a person. name is like "age", "job:doctor", "flag:x". */
  function read(G, p, name, ctx) {
    if (!p) return name === 'alive' ? 0 : undefined;
    const [k, arg] = name.includes(':') ? [name.slice(0, name.indexOf(':')), name.slice(name.indexOf(':') + 1)] : [name, ''];
    const st = p.stats || {}, h = p.hid || {}, L = Y.life;
    switch (k) {
      case 'age': return L.age(p);
      case 'happy': case 'health': case 'smarts': case 'looks': return st[k];
      case 'karma': case 'disc': case 'crazy': case 'fert': case 'athl': case 'relig': case 'gen': case 'petul': case 'stress': return h[k];
      case 'fame': return p.fame || 0;
      case 'followers': return p.followers || 0;
      case 'respect': return (p.royal && p.royal.respect) || 0;
      case 'money': return p.money || 0;
      case 'networth': return L.netWorth(G, p);
      case 'alive': return p.alive ? 1 : 0;
      case 'dead': return p.alive ? 0 : 1;
      case 'male': return p.sex === 'M' ? 1 : 0;
      case 'female': return p.sex === 'F' ? 1 : 0;
      case 'sex': return p.sex === arg ? 1 : 0;
      case 'job': return arg ? (p.job && (p.job.id === arg || (Y.data.jobs[p.job.id] || {}).cat === arg) ? 1 : 0) : (p.job ? 1 : 0);
      case 'parttime': return p.part ? 1 : 0;
      case 'career': return p.career && (!arg || p.career.id === arg) ? 1 : 0;
      case 'military': return p.job && (Y.data.jobs[p.job.id] || {}).cat === 'military' ? 1 : 0;
      case 'retired': return p.retired ? 1 : 0;
      case 'perf': return p.job ? p.job.perf : p.career ? p.career.perf : 0;
      case 'rank': return p.career ? p.career.rank : 0;
      case 'salary': return p.job ? L.salary(p) : 0;
      case 'jobyears': return p.job ? p.job.years : 0;
      case 'student': return p.school ? 1 : 0;
      case 'school': return p.school && p.school.type === arg ? 1 : 0;
      case 'grades': return p.school ? p.school.grades : 0;
      case 'edu': return L.eduRank(p) >= L.EDU.indexOf(arg) ? 1 : 0;
      case 'degree': return (p.edu.degrees || []).some(d => d.major === arg || d.school === arg) ? 1 : 0;
      case 'dropout': return p.edu.dropout ? 1 : 0;
      case 'married': return L.spouse(G, p) ? 1 : 0;
      case 'partner': return L.partner(G, p) ? 1 : 0;
      case 'single': return L.partner(G, p) ? 0 : 1;
      case 'engaged': return L.relsOf(G, p, 'fiance').length ? 1 : 0;
      case 'kids': return L.relsOf(G, p, 'child').length;
      case 'livingkids': return L.relsOf(G, p, 'child').filter(x => x.alive).length;
      case 'grandkids': return L.relsOf(G, p, 'grandchild').length;
      case 'exes': return L.relsOf(G, p, 'ex').length;
      case 'friends': return L.relsOf(G, p, 'friend').length;
      case 'siblings': return L.relsOf(G, p, 'sibling').length;
      case 'parents': return L.relsOf(G, p, 'mother').concat(L.relsOf(G, p, 'father')).filter(x => x.alive).length;
      case 'inprison': return p.prison ? 1 : 0;
      case 'juvie': return p.prison && p.prison.juvie ? 1 : 0;
      case 'criminal': return (p.record || []).length ? 1 : 0;
      case 'crimes': return (p.record || []).length;
      case 'disease': return (p.ill || []).some(d => !arg || d.id === arg) ? 1 : 0;
      case 'sick': return (p.ill || []).length;
      case 'addict': return (p.addict || []).some(a => !arg || a === arg) ? 1 : 0;
      case 'has': return (p.assets || []).some(a => !arg || a.kind === arg || a.type === arg) ? 1 : 0;
      case 'pets': return (p.assets || []).filter(a => a.kind === 'pet' && a.alive !== false).length;
      case 'cars': return (p.assets || []).filter(a => a.kind === 'car').length;
      case 'houses': return (p.assets || []).filter(a => a.kind === 'house').length;
      case 'flag': return p.flags && p.flags[arg] !== undefined ? 1 : 0;
      case 'flagago': return p.flags && p.flags[arg] !== undefined ? G.year - p.flags[arg] : 999;
      case 'count': return (p.count && p.count[arg]) || 0;
      case 'country': return p.country === arg ? 1 : 0;
      case 'rich': return (p.money || 0) >= 1e6 ? 1 : 0;
      case 'poor': return (p.money || 0) < 1000 ? 1 : 0;
      case 'famous': return (p.fame || 0) >= 50 ? 1 : 0;
      case 'royal': return p.royal ? 1 : 0;
      case 'licence': return p.lic && p.lic[arg] ? 1 : 0;
      case 'orient': return p.orient === arg ? 1 : 0;
      case 'year': return G.year;
      case 'gen': return G.gen || 1;
      case 'rel': return ctx && ctx.w && p === ctx.p ? L.rel(G, p, ctx.w) : (ctx && ctx.p ? L.rel(G, ctx.p, p) : 0);
      case 'is': return ctx && ctx.p ? (L.relType(G, ctx.p, p) === arg ? 1 : 0) : 0;
      case 'god': return G.settings && G.settings.god ? 1 : 0;
      case 'mod': return Y.mods && Y.mods.loaded(arg) ? 1 : 0;
      case 'true': return 1;
      case 'chance': return Y.R() * 100 < +arg ? 1 : 0;
    }
    if (Y.rules.readers[k]) return Y.rules.readers[k](G, p, arg, ctx);
    throw new Error('Unknown term "' + name + '"');
  }

  function compileClause(c) {
    c = c.trim(); if (!c) throw new Error('Empty condition');
    let neg = false; if (c[0] === '!') { neg = true; c = c.slice(1).trim(); }
    let op = null, lhs = c, rhs = null;
    for (const o of OPS) { const i = c.indexOf(o); if (i > 0) { op = o; lhs = c.slice(0, i).trim(); rhs = c.slice(i + o.length).trim(); break; } }
    let who = 'p'; if (lhs.startsWith('w.')) { who = 'w'; lhs = lhs.slice(2); }
    if (!/^[a-z][a-z0-9_]*(:[A-Za-z0-9_]+)?$/.test(lhs)) throw new Error('Bad term "' + lhs + '"');
    if (op && !/^-?\d+(\.\d+)?$/.test(rhs)) throw new Error('Value after ' + op + ' must be a number in "' + c + '"');
    const n = +rhs;
    return (G, ctx) => {
      const v = Y.num(read(G, ctx[who], lhs, ctx), 0); let r;
      switch (op) { case '>=': r = v >= n; break; case '<=': r = v <= n; break; case '>': r = v > n; break; case '<': r = v < n; break; case '=': r = v === n; break; case '!=': r = v !== n; break; default: r = !!v; }
      return neg ? !r : r;
    };
  }

  /* Turns a condition string into a function. Throws on a syntax error, so the
     linter and the mod loader can report it. */
  function compile(s) {
    if (s == null || s === '') return () => true;
    if (typeof s !== 'string') throw new Error('A condition must be a string');
    if (cache[s]) return cache[s];
    const ors = s.split('|').map(o => o.split('&').map(compileClause));
    const f = (G, ctx) => ors.some(ands => ands.every(c => c(G, ctx)));
    // try a dry read of every term so unknown names fail now rather than mid-life
    return cache[s] = f;
  }

  /* Checks a condition against a fake person, so unknown words fail at load time. */
  function check(s) { const f = compile(s); const dummy = Y.life.blankPerson(); dummy.id = -1; const G = { year: 2000, people: { '-1': dummy }, settings: {} }; f(G, { p: dummy, w: dummy }); return true; }

  function test(G, s, ctx) {
    try { return compile(s)(G, ctx); } catch (e) { Y.rules.errors.push(String(s) + ': ' + e.message); return false; }
  }

  /* Effects. Returns nothing; changes the world. ctx = {p, w, ev}. */
  const STATS = ['happy', 'health', 'smarts', 'looks'], HID = ['karma', 'disc', 'crazy', 'fert', 'athl', 'relig', 'gen', 'petul', 'stress'];
  function applyNum(obj, key, op, val, lo, hi) {
    const cur = Y.num(obj[key], 0); let v;
    if (op === '+') v = cur + val; else if (op === '-') v = cur - val; else if (op === '*') v = cur * val; else v = val;
    obj[key] = lo === undefined ? Math.round(v) : Y.clamp(Math.round(v), lo, hi);
  }
  function rangeVal(s) { if (s.includes('~')) { const [a, b] = s.split('~').map(Number); return Y.int(a, b); } return +s; }

  function apply(G, s, ctx) {
    if (!s) return;
    const L = Y.life;
    for (let tok of String(s).trim().split(/\s+/)) {
      if (!tok) continue;
      try {
        let who = ctx.p; if (tok.startsWith('w.')) { who = ctx.w; tok = tok.slice(2); if (!who) continue; }
        tok = tok.replace(/\$([a-z_]+)/g, (m, v) => String(Math.round(Y.num((ctx.vars || {})[v], 0))));
        const m = tok.match(/^([a-z_]+)([+\-*=])(-?[\d.]+(~-?[\d.]+)?)(%?)$/);
        if (m) {
          const [, key, op, raw, , pct] = m; let val = rangeVal(raw);
          if (key === 'money') { if (pct) val = Math.round(Math.abs(who.money || 0) * val / 100); applyNum(who, 'money', op, val); if (who === ctx.p && op === '-' ) L.stat(G, who, 'spent', val); continue; }
          if (STATS.includes(key)) { applyNum(who.stats, key, op, val, 0, 100); continue; }
          if (HID.includes(key)) { applyNum(who.hid, key, op, val, 0, 100); continue; }
          if (key === 'fame') { applyNum(who, 'fame', op, val, 0, 100); continue; }
          if (key === 'followers') { applyNum(who, 'followers', op, val, 0, 1e10); continue; }
          if (key === 'respect') { if (who.royal) applyNum(who.royal, 'respect', op, val, 0, 100); continue; }
          if (key === 'perf') { if (who.job) applyNum(who.job, 'perf', op, val, 0, 100); continue; }
          if (key === 'grades') { if (who.school) applyNum(who.school, 'grades', op, val, 0, 100); continue; }
          if (key === 'rel') { if (ctx.w && ctx.p) L.addRel(G, ctx.p, ctx.w, op === '-' ? -val : val); continue; }
          if (key === 'sentence') { if (who.prison) applyNum(who.prison, 'left', op, val, 0, 200); continue; }
          throw new Error('Unknown number "' + key + '"');
        }
        const parts = tok.split(':'), k = parts[0], a = parts[1], b = parts[2];
        switch (k) {
          case 'flag': L.flag(G, who, a); break;
          case 'unflag': if (who.flags) delete who.flags[a]; break;
          case 'count': L.stat(G, who, a, +(b || 1)); break;
          case 'later': { const [lo, hi] = a.split('-').map(Number); L.schedule(G, ctx, b, Y.int(lo, isNaN(hi) ? lo : hi)); break; }
          case 'disease': L.infect(G, who, a); break;
          case 'cure': L.cure(G, who, a); break;
          case 'addict': L.addict(G, who, a); break;
          case 'die': L.kill(G, who, (a || 'unknown causes').replace(/_/g, ' ')); break;
          case 'kill': if (ctx.w) L.kill(G, ctx.w, (a || 'unknown causes').replace(/_/g, ' '), ctx.p); break;
          case 'friend': if (ctx.w) L.setRel(G, ctx.p, ctx.w, 'friend'); break;
          case 'enemy': if (ctx.w) L.setRel(G, ctx.p, ctx.w, 'enemy'); break;
          case 'crime': L.commit(G, who, a, ctx); break;
          case 'jail': L.jail(G, who, +a || 1, b || 'misc'); break;
          case 'ach': Y.meta.unlock(G, a); break;
          case 'trait': who.traits = who.traits || {}; who.traits[a] = 1; break;
          case 'job': L.hire(G, who, a); break;
          case 'fire': L.fire(G, who, a || 'fired'); break;
          case 'asset': L.giveAsset(G, who, a, ctx); break;
          case 'pet': L.givePet(G, who, a); break;
          case 'baby': L.haveBaby(G, who, ctx.w); break;
          case 'breakup': if (ctx.w) L.breakUp(G, ctx.p, ctx.w); break;
          case 'date': if (ctx.w) L.startDating(G, ctx.p, ctx.w); break;
          case 'licence': who.lic = who.lic || {}; who.lic[a] = G.year; break;
          case 'log': L.log(G, a.replace(/_/g, ' ')); break;
          default:
            if (Y.rules.effects[k]) { Y.rules.effects[k](G, who, parts.slice(1), ctx); break; }
            throw new Error('Unknown effect "' + tok + '"');
        }
      } catch (e) { Y.rules.errors.push(tok + ': ' + e.message); if (Y.rules.strict) throw e; }
    }
  }

  Y.rules = { compile, test, apply, check, read, errors: [], readers: {}, effects: {}, strict: false };
})(Y);
