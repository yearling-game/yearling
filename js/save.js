/* Saving. Every action saves. A save carries its version number; migrations in
   Y.save.MIGRATE bring older saves up to date, so an update never loses a life. */
(function (Y) {
  const S = Y.save = {};
  S.VERSION = 3;
  /* Browser storage can be missing or refuse writes (private mode, sandboxed frames).
     Then saves live in memory, and the page host's snapshot keeps them over reloads. */
  const mem = { _: {}, getItem(k) { return k in this._ ? this._[k] : null; }, setItem(k, v) { this._[k] = String(v); }, removeItem(k) { delete this._[k]; }, key(i) { return Object.keys(this._)[i]; }, get length() { return Object.keys(this._).length; } };
  let store = mem;
  try { if (typeof localStorage !== 'undefined') { localStorage.setItem('yl-test', '1'); localStorage.removeItem('yl-test'); store = localStorage; } } catch (e) { store = mem; }
  S.memory = store === mem;
  S.store = { getItem: k => { try { return store.getItem(k); } catch (e) { return mem.getItem(k); } }, setItem: (k, v) => { mem.setItem(k, v); try { store.setItem(k, v); } catch (e) { S.memory = true; } }, removeItem: k => { mem.removeItem(k); try { store.removeItem(k); } catch (e) { } }, dump: () => { const o = {}; for (const k of ['yl-save-1', 'yl-save-2', 'yl-save-3', 'yl-meta', 'yl-mods', 'yl-slot']) { const v = S.store.getItem(k); if (v != null) o[k] = v; } return o; }, fill: o => { for (const k in o || {}) if (S.store.getItem(k) == null) S.store.setItem(k, o[k]); } };
  S.blank = () => ({ v: S.VERSION, year: new Date().getFullYear(), nextId: 1, people: {}, log: [], later: [], queue: [], settings: { dark: false, god: false, sound: false }, gen: 1, meta: null });

  /* Each step takes a save of version n and returns version n+1. */
  S.MIGRATE = {
    1: g => { g.later = g.later || []; for (const p of Object.values(g.people || {})) { p.hid = Object.assign({ karma: 50, disc: 50, crazy: 20, fert: 70, athl: 40, relig: 30, gen: 50, petul: 30, stress: 10 }, p.hid || {}); p.count = p.count || {}; p.assets = p.assets || []; } return g; },
    2: g => { for (const p of Object.values(g.people || {})) { p.ill = (p.ill || []).map(x => typeof x === 'string' ? { id: x, since: g.year } : x); p.lic = p.lic || {}; p.hist = p.hist || {}; } g.settings = Object.assign({ dark: false, god: false, sound: false }, g.settings || {}); return g; }
  };
  S.migrate = g => { if (!g || typeof g !== 'object') throw new Error('Not a save'); g.v = g.v || 1; if (g.v > S.VERSION) throw new Error('This save is from a newer version of the game'); while (g.v < S.VERSION) { const f = S.MIGRATE[g.v]; if (!f) throw new Error('No migration from version ' + g.v); g = f(g); g.v++; } S.repair(g); return g; };

  /* Content a save points at may come from a mod that is no longer installed.
     Those things stay in the save, marked as missing, so turning the mod back on
     brings them back. */
  S.repair = g => {
    g.queue = (g.queue || []).filter(q => q.ev && (Y.data.events[q.ev] || q.ev.startsWith('sys_')));
    g.later = (g.later || []).filter(x => x && x.ev);
    for (const p of Object.values(g.people || {})) {
      for (const k of ['stats']) for (const s of ['happy', 'health', 'smarts', 'looks']) p[k][s] = Y.clamp(Y.num(p[k][s], 50));
      p.money = Y.num(p.money, 0);
      for (const id in p.rels || {}) if (!g.people[id]) delete p.rels[id];
    }
    if (!g.people[g.pid]) { g.dead = true; }
  };

  S.slot = () => +(S.store.getItem('yl-slot') || 1);
  S.key = n => 'yl-save-' + n;
  S.write = (G, n = S.slot()) => { try { const c = Object.assign({}, G); delete c.meta; S.store.setItem(S.key(n), JSON.stringify(c)); S.store.setItem('yl-meta', JSON.stringify(G.meta)); return true; } catch (e) { (G.errors = G.errors || []).push('Save failed: ' + e.message); return false; } };
  S.read = (n = S.slot()) => { const raw = S.store.getItem(S.key(n)); if (!raw) return null; return S.migrate(JSON.parse(raw)); };
  S.meta = () => { try { const m = JSON.parse(S.store.getItem('yl-meta') || 'null'); return Object.assign(Y.meta.blank(), m || {}); } catch (e) { return Y.meta.blank(); } };
  S.summary = n => { try { const raw = S.store.getItem(S.key(n)); if (!raw) return null; const g = JSON.parse(raw); const p = g.people[g.pid]; return p ? { name: p.first + ' ' + p.last, age: (p.alive ? g.year : p.died) - p.born, dead: !!g.dead, gen: g.gen || 1 } : null; } catch (e) { return { broken: true }; } };
  S.exportText = G => { const c = Object.assign({}, G); delete c.meta; delete c.snaps; return btoa(unescape(encodeURIComponent(JSON.stringify(c)))); };
  S.importText = (G, txt) => { const g = S.migrate(JSON.parse(decodeURIComponent(escape(atob(txt.trim()))))); g.meta = G.meta; return g; };
})(Y);
/* Starting a game: a fresh world with one new life in it. */
(function (Y) {
  Y.newGame = (meta, opts = {}) => {
    const G = Y.save.blank(); G.meta = meta || Y.meta.blank(); G.seed = opts.seed || (Date.now() % 2147483647); Y.seed(G.seed); Y.G = G;
    if (opts.year) G.year = opts.year;
    Y.life.newLife(G, opts); G.challenge = G.challenge || (Y.meta.weekly() ? { id: Y.meta.weekly(), got: {} } : null); G.rng = Y.rng.s; return G;
  };
  /* A new life in an existing world, so the graveyard and settings carry over. */
  Y.newLifeIn = (G, opts = {}) => { const keep = { meta: G.meta, settings: G.settings }; const n = Y.newGame(keep.meta, opts); n.settings = keep.settings; return n; };
})(Y);
