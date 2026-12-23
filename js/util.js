/* Yearling: shared helpers. Everything hangs off one global, Y, so the engine
   runs the same in a browser and in node (tools/test.js). No DOM in this file. */
(function (root) {
  const Y = root.Y = root.Y || {};
  Y.VERSION = '0.1.0';

  /* Seeded random numbers, so a life can be replayed and the time machine works.
     The state is one number kept in the save. */
  Y.rng = { s: 1 };
  Y.seed = s => { Y.rng.s = (s >>> 0) || 1; };
  Y.R = () => { let t = Y.rng.s = (Y.rng.s + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  Y.int = (a, b) => a + Math.floor(Y.R() * (b - a + 1));
  Y.chance = p => Y.R() < p;
  Y.pick = a => a && a.length ? a[Math.floor(Y.R() * a.length)] : undefined;
  Y.wpick = (list, w) => { let t = 0; const ws = list.map(x => { const v = Math.max(0, +w(x) || 0); t += v; return v; }); if (t <= 0) return undefined; let r = Y.R() * t; for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r < 0) return list[i]; } return list[list.length - 1]; };
  Y.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Y.R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  Y.gauss = (m, sd) => { let u = 0, v = 0; while (!u) u = Y.R(); while (!v) v = Y.R(); return m + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  Y.clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  Y.num = (v, d = 0) => (typeof v === 'number' && isFinite(v)) ? v : d;
  Y.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Y.cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  Y.money = n => { n = Math.round(Y.num(n)); const neg = n < 0; n = Math.abs(n); let s; if (n >= 1e9) s = (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B'; else if (n >= 1e6) s = (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'M'; else s = n.toLocaleString('en-US'); return (neg ? '-$' : '$') + s; };
  Y.plural = (n, w, p) => n + ' ' + (n === 1 ? w : (p || w + 's'));
  Y.copy = o => JSON.parse(JSON.stringify(o));
  Y.keys = o => Object.keys(o || {});
  Y.vals = o => Object.values(o || {});

  /* Content registry. Every table the engine reads lives in Y.data, and is filled
     by the files in data/ and by mods through Y.def. */
  Y.data = { events: {}, jobs: {}, careers: {}, countries: {}, assets: {}, ribbons: {}, achievements: {}, challenges: {},
    names: {}, diseases: {}, crimes: {}, majors: {}, gradschools: {}, activities: {}, pets: {}, surgeries: {}, gigs: {},
    parttime: {}, clubs: {}, causes: {}, vacations: {}, platforms: {}, titles: {}, traits: {}, ventures: {}, stocks: {} };
  Y.KINDS = Object.keys(Y.data);
  Y.def = (kind, obj, opts = {}) => {
    const pool = Y.data[kind]; if (!pool) throw new Error('Unknown kind "' + kind + '"');
    for (const id of Object.keys(obj)) {
      if (!/^[a-z][a-z0-9_]*$/.test(id)) throw new Error(kind + ': id "' + id + '" must be lower case letters, digits and _');
      if (pool[id] && !opts.override && !obj[id].override) throw new Error(kind + ': "' + id + '" already exists. Add "override": true to replace it');
      pool[id] = Object.assign(pool[id] && obj[id].override ? pool[id] : {}, obj[id], { id, src: opts.src || (pool[id] && pool[id].src) || 'base' });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
