/* The interface: the main screen, pages that slide over it, popups and toasts.
   Pages are built from simple rows (see U.rows). Everything that names a person,
   job, thing or stat is a link to its own page. */
(function (Y) {
  const L = Y.life, U = Y.ui = { stack: [], acts: {} };
  const $ = s => document.querySelector(s);
  const esc = Y.esc;
  let actSeq = 0;
  U.act = fn => { const id = 'a' + (++actSeq); U.acts[id] = fn; if (actSeq % 3000 === 0) for (const k of Object.keys(U.acts)) if (+k.slice(1) < actSeq - 6000) delete U.acts[k]; return id; };

  U.faceEmoji = (q) => { const a = L.age(q); let e; if (!q.alive) e = '🪦'; else if (a < 2) e = '👶'; else if (a < 13) e = q.sex === 'M' ? '👦' : '👧'; else if (a < 60) e = q.sex === 'M' ? '👨' : '👩'; else e = q.sex === 'M' ? '👴' : '👵'; return e; };
  U.face = (q, sm) => { let inner; try { inner = Y.faces && Y.G ? Y.faces.svg(Y.G, q, sm ? 40 : 52) : U.faceEmoji(q); } catch (e) { inner = U.faceEmoji(q); } return '<div class="face' + (sm ? ' sm' : '') + (q.alive ? '' : ' dead') + '">' + inner + '</div>'; };
  U.pname = (G, q) => q ? q.first + (q.nick ? ' "' + q.nick + '"' : '') + (q.alive ? '' : ' †') : 'someone';
  /* A journal line with @123 replaced by a link to that person. */
  U.line = (G, s) => esc(s).replace(/@(\d+)/g, (m, id) => { const q = G.people[id]; return q ? '<a class="lk" data-p="' + id + '">' + esc(U.pname(G, q)) + '</a>' : 'someone'; });
  U.cls = v => v >= 66 ? 'hi' : v >= 33 ? 'mid' : 'lo';
  U.bar = (v, label) => '<div class="bar"><i class="' + U.cls(v) + '" style="width:' + Y.clamp(v) + '%"></i><em>' + Math.round(v) + '%</em></div>';
  U.mini = v => '<div class="mini"><i class="' + U.cls(v) + '" style="width:' + Y.clamp(v) + '%"></i></div>';

  /* ---------- main screen ---------- */
  U.role = (G, p) => { if (!p.alive) return 'Died at ' + L.age(p) + ' of ' + p.cause; if (p.prison) return '⛓️ Inmate at ' + p.prison.name; if (p.royal && p.royal.rank <= 1) return '👑 ' + p.royal.title + ' of ' + L.country(p.country).name; if (p.career) return (Y.data.careers[p.career.id] || {}).icon + ' ' + Y.careers.title(p); if (p.job) return '💼 ' + L.jobTitle(p); if (p.school) return '🎒 ' + p.school.name; if (p.retired) return '🏖️ Retired'; return L.age(p) < 5 ? '🍼 Baby' : '🙃 ' + (L.age(p) < 18 ? 'Kid' : 'Unemployed'); };
  U.home = () => {
    const G = Y.G, p = L.me(G); if (!p) return;
    const app = $('#app');
    const C = L.country(p.country);
    const ch = G.challenge && Y.data.challenges[G.challenge.id];
    let h = '<div class="top"><button class="round" data-a="' + U.act(() => Y.screens.menu()) + '" aria-label="Menu">☰</button><div class="logo">year<span>ling</span></div>' +
      '<button class="round gold" data-a="' + U.act(() => Y.screens.challenge()) + '" aria-label="Challenge">⭐</button></div>';
    h += '<div class="hdr"><button data-p="' + p.id + '">' + U.face(p) + '</button><div class="who"><div class="nm"><button data-a="' + U.act(() => Y.screens.country(p.country)) + '">' + C.flag + '</button> <a class="lk" data-p="' + p.id + '">' + esc(p.first + ' ' + p.last) + '</a></div><div class="role">' + esc(U.role(G, p)) + '</div></div>' +
      '<button class="cash' + (p.money < 0 ? ' neg' : '') + '" data-a="' + U.act(() => Y.screens.money()) + '"><b>' + Y.money(p.money) + '</b><small>bank balance ›</small></button></div>';
    const chips = [];
    chips.push('<span class="chip">Age ' + L.age(p) + ' · ' + G.year + '</span>');
    if (p.fame > 0) chips.push('<button class="chip" data-a="' + U.act(() => Y.screens.stat('fame')) + '">⭐ Fame ' + p.fame + '%</button>');
    if (p.royal) chips.push('<button class="chip" data-a="' + U.act(() => Y.screens.royal()) + '">👑 Respect ' + p.royal.respect + '%</button>');
    if (p.prison) chips.push('<button class="chip" data-a="' + U.act(() => Y.screens.prison()) + '">⛓️ ' + Y.plural(p.prison.left, 'year') + ' left</button>');
    if (G.gen > 1) chips.push('<span class="chip">Generation ' + G.gen + '</span>');
    if (ch && !G.challenge.done) chips.push('<button class="chip" data-a="' + U.act(() => Y.screens.challenge()) + '">⭐ ' + esc(ch.name) + ' ' + Y.keys(G.challenge.got || {}).length + '/' + ch.steps.length + '</button>');
    if (G.settings.god) chips.push('<button class="chip" data-a="' + U.act(() => Y.screens.god()) + '">⚡ God mode</button>');
    h += '<div class="strip">' + chips.join('') + '</div>';
    h += '<div class="log" id="log">' + U.journal(G) + '</div>';
    const occ = p.school ? ['🎒', 'School'] : p.job || p.career ? ['💼', 'Job'] : p.prison ? ['⛓️', 'Prison'] : ['💼', 'Work'];
    h += '<div class="tabs"><button class="tab" data-a="' + U.act(() => Y.screens.occupation()) + '"><i>' + Y.emblems.svg(occ[1], occ[0], null, 26) + '</i>' + occ[1] + '</button>' +
      '<button class="tab" data-a="' + U.act(() => Y.screens.assets()) + '"><i>' + Y.emblems.svg('Assets', '🏠', null, 26) + '</i>Assets</button>' +
      (G.dead ? '<button class="age dead" id="agebtn" data-a="' + U.act(() => Y.screens.death()) + '"><b>✝</b><span>NEXT</span></button>' : '<button class="age" id="agebtn" data-a="' + U.act(U.ageUp) + '" aria-label="Age one year"><b>+1</b><span>AGE</span></button>') +
      '<button class="tab" data-a="' + U.act(() => Y.screens.relationships()) + '"><i>' + Y.emblems.svg('People', '❤️', null, 26) + '</i>People</button>' +
      '<button class="tab" data-a="' + U.act(() => Y.screens.activities()) + '"><i>' + Y.emblems.svg('Activities', '🎯', null, 26) + '</i>Activities</button></div>';
    h += '<div class="stats">' + [['happy', '😊 Happiness'], ['health', '❤️ Health'], ['smarts', '🧠 Smarts'], ['looks', '✨ Looks']].map(([k, n]) => '<button class="stat" data-a="' + U.act(() => Y.screens.stat(k)) + '"><span>' + n + '</span>' + U.bar(p.stats[k]) + '</button>').join('') + '</div>';
    // keep pages and popups that are open
    const keep = [...app.querySelectorAll('.page, .dim, .toast')];
    app.innerHTML = h; for (const k of keep) app.append(k);
    const lg = $('#log'); lg.scrollTop = lg.scrollHeight;
  };
  U.journalFrom = 0;
  U.journal = G => {
    const blocks = G.log; const start = Math.max(0, blocks.length - 40 - U.journalFrom);
    let h = start > 0 ? '<button class="more" data-a="' + U.act(() => { U.journalFrom += 40; U.home(); $('#log').scrollTop = 0; }) + '">Show earlier years</button>' : '';
    for (let i = start; i < blocks.length; i++) { const b = blocks[i]; h += '<h3><em class="jy">' + b.year + '</em><span class="ag">Age ' + b.age + '</span> <small>' + b.year + '</small></h3>'; for (const x of b.lines) { const t = typeof x === 'string' ? x : x.t, c = typeof x === 'string' ? '' : x.c; h += '<p' + (c ? ' class="' + c + '"' : '') + '>' + U.line(G, t) + '</p>'; } }
    return h;
  };

  /* Ages up and then plays the year's popups one by one. */
  U.ageUp = () => {
    const G = Y.G; if (G.dead) return Y.screens.death();
    if (G.queue.length) return U.nextPopup();
    U.journalFrom = 0;
    if (G.settings && G.settings.half && !G.halfDone) { G.halfDone = true; const p = L.me(G); G.log.push({ year: G.year, age: L.age(p) + '½', lines: [] }); if (Y.chance(.6)) Y.events.yearly(G, p); U.save(); U.refresh(); U.nextPopup(); return; }
    G.halfDone = false;
    L.ageUp(G); U.save(); U.refresh(); U.nextPopup();
  };
  U.refresh = () => { U.home(); const top = U.stack[U.stack.length - 1]; if (top) U.renderPage(top); U.toasts(); };
  U.save = () => { Y.G.rng = Y.rng.s; Y.save.write(Y.G); };

  /* ---------- popups ---------- */
  U.popup = (html, onClose) => { const d = document.createElement('div'); d.className = 'dim'; d.innerHTML = html; $('#app').append(d); d.addEventListener('click', e => { if (e.target === d && onClose) { d.remove(); onClose(); } }); return d; };
  U.notice18 = () => {
    const h = '<div class="card"><div style="font-size:40px;text-align:center">🌱</div><h2 style="text-align:center">Welcome to Yearling</h2><p>Yearling is for players 18 and over. Lives can include crime, violence, drugs and alcohol, death and adult relationships. Nothing is explicit.</p><p style="color:var(--ink2);font-size:13px">A free, independent game. Not affiliated with BitLife or Candywriter.</p><button class="choice" data-a="' + U.act(() => { Y.G.meta.ok18 = true; U.closePopups(); U.save(); if (Y.G.queue && Y.G.queue.length) U.nextPopup(); }) + '">I am 18 or over</button></div>';
    U.popup(h);
  };
  U.look = G => (G && G.settings && G.settings.look) || (G && G.settings && G.settings.dark ? 'dark' : 'original');
  U.applyLook = () => { const l = U.look(Y.G); document.body.classList.toggle('dark', l === 'dark'); document.body.classList.toggle('journal', l === 'journal'); };
  U.closePopups = () => document.querySelectorAll('.dim').forEach(d => d.remove());
  U.nextPopup = () => {
    const G = Y.G; U.closePopups();
    if (G.dead) { U.refresh(); return Y.screens.death(); }
    const item = G.queue[0]; if (!item) { U.refresh(); return; }
    const ev = Y.data.events[item.ev]; if (!ev) { G.queue.shift(); return U.nextPopup(); }
    const p = L.me(G), w = item.w != null ? G.people[item.w] : null, ctx = { p, w, vars: item.vars || {} };
    const opts = Y.events.options(G, item);
    if (!opts.length) { G.queue.shift(); return U.nextPopup(); }
    let h = '<div class="card">' + (ev.tag || ev.romance ? '<div class="tag">' + esc(ev.tag || 'love') + '</div>' : '');
    if (w) h += '<div class="person">' + U.face(w, true) + '<span>' + esc(U.pname(G, w)) + ', ' + esc(L.relWord(G, p, w)) + ', age ' + L.age(w) + '</span></div>';
    h += '<div class="ttl"><i>' + Y.emblems.svg(Y.events.fill(G, ev.title || 'Decision', ctx), ev.icon, ev.emblem, 54) + '</i>' + esc(Y.events.fill(G, ev.title || 'Decision', ctx)) + '</div><div class="txt">' + U.line(G, Y.events.fill(G, ev.text, ctx)) + '</div>';
    for (const o of opts) h += '<button class="choice" data-a="' + U.act(() => U.pick(o.i)) + '">' + esc(Y.events.fill(G, o.c.t, ctx)) + '</button>';
    h += '<button class="fate" data-a="' + U.act(() => U.pick(Y.pick(opts).i)) + '">🎲 Let fate decide</button></div>';
    U.popup(h);
  };
  U.pick = i => {
    const G = Y.G, item = G.queue[0], ev = item && Y.data.events[item.ev]; const opts = Y.events.options(G, item); const c = (opts.find(o => o.i === i) || opts[0] || {}).c || {};
    const res = Y.events.choose(G, i); U.save(); U.closePopups(); U.refresh();
    const after = () => { if (c.go === 'uni') { U.nextPopup(); return Y.screens.university(); } if (c.go === 'jobs') { U.nextPopup(); return Y.screens.jobs(); } U.nextPopup(); };
    if (res && (res.text || (res.changes || []).length)) U.result(res.title || (ev && ev.title) || '', res.text, res.changes, after, res.icon); else after();
  };
  U.result = (title, text, changes, then, icon) => {
    const ch = (changes || []).map(([k, d]) => '<span class="' + (d > 0 ? 'up' : 'dn') + '">' + ({ happy: '😊', health: '❤️', smarts: '🧠', looks: '✨', money: '💵' }[k] || '') + ' ' + (d > 0 ? '+' : '') + (k === 'money' ? Y.money(d) : d) + '</span>').join('');
    const d = U.popup('<div class="card"><div class="ttl"><i>' + Y.emblems.svg(title || 'Result', icon, null, 54) + '</i>' + esc(title || 'Result') + '</div><div class="txt">' + U.line(Y.G, text || '') + '</div>' + (ch ? '<div class="chg">' + ch + '</div>' : '') + '<button class="choice" data-a="' + U.act(() => { d.remove(); then && then(); }) + '">OK</button></div>', () => then && then());
  };
  /* Runs an action that returns a line of text, then shows it and refreshes everything. */
  U.run = (title, fn, icon) => {
    const G = Y.G, p = L.me(G); if (G.dead) return;
    const before = { s: Y.copy(p.stats), m: p.money };
    let text; try { text = fn(); } catch (e) { text = 'Something went wrong: ' + e.message; (G.errors = G.errors || []).push(String(e.stack || e)); }
    U.save(); U.refresh();
    const after = () => { if (G.queue.length || G.dead) U.nextPopup(); };
    if (text || G.queue.length) U.result(title, text || '', Y.events.diff(before, p), after, icon); else after();
  };
  U.toast = (t, icon) => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = (icon ? icon + ' ' : '') + t; $('#app').append(d); setTimeout(() => d.remove(), 2600); };
  U.toasts = () => { const G = Y.G; const list = G.toasts || []; G.toasts = []; list.slice(0, 3).forEach((x, i) => setTimeout(() => U.toast(x.text, x.icon), i * 900)); };

  /* ---------- pages ---------- */
  /* A page is {title, build: () => [rows], close?: true}. */
  U.open = pg => { U.stack.push(pg); U.renderPage(pg, true); };
  U.back = () => { const el = document.querySelectorAll('.page'); if (el.length) el[el.length - 1].remove(); U.stack.pop(); const top = U.stack[U.stack.length - 1]; if (top) U.renderPage(top); };
  U.closeAll = () => { document.querySelectorAll('.page').forEach(e => e.remove()); U.stack = []; };
  U.renderPage = (pg, fresh) => {
    const els = document.querySelectorAll('.page'); let el = fresh ? null : els[els.length - 1];
    if (!el) { el = document.createElement('div'); el.className = 'page'; $('#app').append(el); }
    const keepScroll = el.querySelector('.pbody') ? el.querySelector('.pbody').scrollTop : 0;
    let rows; try { rows = pg.build(); } catch (e) { rows = [{ note: 'This page hit an error: ' + e.message }]; }
    el.innerHTML = '<div class="ptitle"><button class="round" data-a="' + U.act(U.back) + '" aria-label="Back">' + (U.stack.length > 1 ? '‹' : '✕') + '</button><h2>' + esc(typeof pg.title === 'function' ? pg.title() : pg.title) + '</h2><span class="sp"></span></div><div class="pbody">' + U.rows(rows) + '</div>';
    if (!fresh) el.querySelector('.pbody').scrollTop = keepScroll;
  };
  /* Row kinds: {sec}, {note}, {html}, {info: [[k, v]]}, {btn, go}, {field...}, or a row {t, sub, icon, go, run, meter, off, danger}. */
  U.rows = rows => { const page = { used: new Map() }; return rows.filter(Boolean).map(r => {
    if (r.sec) return '<div class="sec">' + esc(r.sec) + '</div>';
    if (r.note) return '<div class="note">' + esc(r.note) + '</div>';
    if (r.html) return r.html;
    if (r.info) return '<div class="info"><div class="kv">' + r.info.filter(Boolean).map(([k, v, link]) => '<span>' + esc(k) + '</span><b>' + (link ? '<a class="lk" data-a="' + U.act(link) + '">' + esc(v) + '</a>' : esc(v)) + '</b>').join('') + '</div></div>';
    if (r.btn) return '<button class="btn' + (r.alt ? ' alt' : '') + (r.ghost ? ' ghost' : '') + '" data-a="' + U.act(r.go) + '">' + esc(r.btn) + '</button>';
    if (r.field) return '<div class="field"><label for="' + r.field + '">' + esc(r.label) + (r.show ? ' <b id="' + r.field + '-v">' + esc(r.value) + '</b>' : '') + '</label>' + (r.options ? '<select id="' + r.field + '">' + r.options.map(([v, t]) => '<option value="' + esc(v) + '"' + (String(v) === String(r.value) ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>' : r.area ? '<textarea id="' + r.field + '" rows="6">' + esc(r.value || '') + '</textarea>' : '<input id="' + r.field + '" type="' + (r.type || 'text') + '"' + (r.min !== undefined ? ' min="' + r.min + '" max="' + r.max + '"' : '') + ' value="' + esc(r.value == null ? '' : r.value) + '"' + (r.show ? ' data-show="' + r.field + '-v"' : '') + '>') + '</div>';
    const go = r.off ? '' : r.go ? U.act(r.go) : r.run ? U.act(() => U.run(r.t, r.run, r.icon)) : '';
    return '<button class="row' + (r.off ? ' off' : '') + (r.danger ? ' danger' : '') + '"' + (go ? ' data-a="' + go + '"' : '') + '>' + (r.face ? r.face : '<span class="ic">' + Y.emblems.svg(r.t, r.icon, r.em, 36, page) + '</span>') + '<span class="tx"><b>' + esc(r.t) + '</b>' + (r.sub ? '<small>' + esc(r.sub) + '</small>' : '') + (r.meter !== undefined ? U.mini(r.meter) : '') + '</span><span class="go">' + (r.off ? '' : r.go ? '›' : r.run ? '•••' : '') + '</span></button>';
  }).join(''); };
  U.val = id => { const e = document.getElementById(id); return e ? e.value : ''; };

  /* One click handler for the whole app. */
  U.bind = () => { document.addEventListener('input', e => { const t = e.target.getAttribute && e.target.getAttribute('data-show'); if (t) { const o = document.getElementById(t); if (o) o.textContent = e.target.value; } }); U.bindClicks(); };
  U.bindClicks = () => document.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'), pl = e.target.closest('[data-p]');
    if (pl && (!a || pl.contains(a) === false || pl === a || a.contains(pl))) { if (!e.target.closest('.dim') || e.target.closest('.dim .card')) { const id = pl.getAttribute('data-p'); if (Y.G.people[id] && !document.querySelector('.dim')) { e.preventDefault(); return Y.screens.person(+id); } } }
    if (a) { const f = U.acts[a.getAttribute('data-a')]; if (f) { e.preventDefault(); f(e); } }
  });
})(Y);
