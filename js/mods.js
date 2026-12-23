/* The mod loader. A mod is one object. Data mods (.json) add content only and
   cannot run code. Code mods (.js in mods/) call Y.mod({...}) and may add hooks.
   Every mod is checked before anything from it is added, so one broken mod is
   skipped whole, its error is shown in the Mods screen, and the game and saves
   carry on. */
(function (Y) {
  const D = Y.mods = { list: [], errors: [], loaded: id => D.list.some(m => m.id === id && m.ok) };
  /* Mod text is always shown escaped, so strings pass through as they are; this only drops keys that could reach object prototypes. */
  const plain = v => { if (typeof v === 'string') return v; if (Array.isArray(v)) return v.map(plain); if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') o[k] = plain(v[k]); return o; } return v; };
  D.plain = plain;

  /* Throws a readable error if anything in the mod would break the game. */
  D.validate = m => {
    if (!m || typeof m !== 'object') throw new Error('A mod must be an object');
    if (!/^[a-z][a-z0-9_-]*$/.test(m.id || '')) throw new Error('A mod needs an "id" in lower case, such as "my-mod"');
    for (const k of Object.keys(m)) if (!['id', 'name', 'author', 'version', 'description', 'hooks', 'readers', 'effects', 'override'].includes(k) && !Y.KINDS.includes(k)) throw new Error('Unknown section "' + k + '". Sections: ' + Y.KINDS.join(', '));
    for (const k of Y.KINDS) for (const id in m[k] || {}) {
      const o = m[k][id]; if (!o || typeof o !== 'object') throw new Error(k + '.' + id + ' must be an object');
      if (!/^[a-z][a-z0-9_]*$/.test(id)) throw new Error(k + ': id "' + id + '" must be lower case letters, digits and _');
      if (Y.data[k][id] && !o.override) throw new Error(k + '.' + id + ' already exists. Add "override": true to replace it');
      for (const f of ['if', 'odds', 'req']) if (typeof o[f] === 'string') try { Y.rules.compile(o[f]); Y.rules.check(o[f]); } catch (e) { throw new Error(k + '.' + id + ' ' + f + ': ' + e.message); }
      if (k === 'events') {
        if (o.age && (!Array.isArray(o.age) || typeof o.age[0] !== 'number')) throw new Error('events.' + id + ': age must be [min, max]');
        if (o.choices && !Array.isArray(o.choices)) throw new Error('events.' + id + ': choices must be a list');
        for (const c of o.choices || []) { if (!c || typeof c.t !== 'string') throw new Error('events.' + id + ': every choice needs a "t" label'); for (const f of ['if', 'odds']) if (typeof c[f] === 'string') { try { Y.rules.compile(c[f]); Y.rules.check(c[f]); } catch (e) { throw new Error('events.' + id + ' choice "' + c.t + '": ' + e.message); } } for (const b of [c, c.win, c.lose]) if (b && b.do) D.checkFx(b.do, 'events.' + id); }
        if (o.do) D.checkFx(o.do, 'events.' + id);
        if (o.romance === undefined && /\b(date|kiss|romance|flirt)\b/i.test(o.text || '')) o.romance = true;
      }
      if (k === 'jobs' && !(o.ladder || o.pay)) throw new Error('jobs.' + id + ' needs "pay" or a "ladder"');
      if (k === 'careers' && !(Array.isArray(o.ranks) && o.ranks.length)) throw new Error('careers.' + id + ' needs "ranks"');
    }
  };
  /* Effects are checked on a throwaway world so a typo fails at load time. */
  D.checkFx = (s, where) => {
    const known = /^(w\.)?([a-z_]+)([+\-*=])(-?[\d.]+(~-?[\d.]+)?|\$[a-z_]+)(%?)$|^(w\.)?(flag|unflag|count|later|disease|cure|addict|die|kill|friend|enemy|crime|jail|ach|trait|job|fire|asset|pet|baby|breakup|date|licence|log|engage|wed|sober|trial|enlist|college|gap|give|take|pregnant|hero|move|fame_peak|heirloom|sickw|surrender)(:|$)/;
    for (const t of String(s).trim().split(/\s+/)) if (t && !known.test(t) && !Y.rules.effects[t.split(':')[0]]) throw new Error(where + ': unknown effect "' + t + '"');
  };

  D.add = (m, src) => {
    const entry = { id: m && m.id || '?', name: (m && (m.name || m.id)) || 'A mod', author: m && m.author || '', version: m && m.version || '', text: m && m.description || '', src, ok: false, err: '' };
    try {
      if (D.list.some(x => x.id === m.id && x.ok)) throw new Error('"' + m.id + '" is already loaded');
      const hooks = m.hooks || {}, readers = m.readers || {}, effects = m.effects || {};
      m = plain(Object.assign({}, m, { hooks: undefined, readers: undefined, effects: undefined }));
      if (src === 'code') { for (const k in readers) Y.rules.readers[k] = readers[k]; for (const k in effects) Y.rules.effects[k] = effects[k]; }
      D.validate(m);
      for (const k of Y.KINDS) if (m[k]) Y.def(k, m[k], { src: m.id });
      if (src === 'code') for (const k in hooks) if (typeof hooks[k] === 'function') Y.hooks.on(k, hooks[k], m.id);
      entry.ok = true; entry.counts = Y.KINDS.filter(k => m[k]).map(k => Y.keys(m[k]).length + ' ' + k).join(', ');
    } catch (e) { entry.err = e.message; D.errors.push(entry.name + ': ' + e.message); }
    D.list.push(entry); return entry;
  };
  Y.mod = m => D.add(m, 'code');

  const KEY = 'yl-mods';
  D.saved = () => { try { return JSON.parse(Y.save.store.getItem(KEY) || '[]'); } catch (e) { return []; } };
  D.keep = L => Y.save.store.setItem(KEY, JSON.stringify(L));
  /* Loads files listed in mods/list.js, then the ones added inside the game. */
  D.boot = async () => {
    for (const f of (typeof window !== 'undefined' && window.YL_MODS) || []) {
      if (!/^[\w.-]+\.(js|json)$/.test(f)) { D.errors.push('Bad file name in mods/list.js: ' + f); continue; }
      try {
        if (f.endsWith('.json')) D.add(await (await fetch('mods/' + f)).json(), 'file');
        else await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'mods/' + f; s.onload = ok; s.onerror = () => no(new Error('could not be loaded')); document.head.append(s); });
      } catch (e) { D.list.push({ id: f, name: f, ok: false, err: e.message }); D.errors.push(f + ': ' + e.message); }
    }
    for (const m of D.saved()) if (m.on) D.add(m.data, 'saved');
  };
})(Y);
