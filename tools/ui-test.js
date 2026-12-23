/* Taps through the interface in a fake browser (jsdom) at iPhone size.
   Needs jsdom:  npm i jsdom   then  node tools/ui-test.js
   It ages through several lives, answers every popup, opens every tab and taps
   every row it finds (two levels deep), and fails on any error. */
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..');
const errors = [];
async function boot(storage) {
  const vc = new VirtualConsole(); vc.on('jsdomError', e => errors.push('jsdom: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | '))); vc.on('error', e => errors.push('console: ' + e));
  // scripts are inlined so the page gets a real origin and localStorage
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<link rel="stylesheet"[^>]*>/, '').replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>' + fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script/g, '<\\/script') + '\n//# sourceURL=' + f + '</script>');
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, url: 'http://localhost/',
    beforeParse(w) { w.innerWidth = 390; w.innerHeight = 844; if (storage) for (const k in storage) w.localStorage.setItem(k, storage[k]); w.fetch = async () => ({ json: async () => ({}) }); w.setInterval = () => 0; w.HTMLElement.prototype.scrollTo = () => {}; w.onerror = (m, s, l, c, e) => errors.push('window: ' + m + ' ' + (e && e.stack || '').split('\n')[1]); } });
  await new Promise(r => setTimeout(r, 80));
  return dom;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
function click(w, el) { el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); }
function drainPopups(w, max = 40) { let n = 0; while (n++ < max) { const d = w.document.querySelector('.dim'); if (!d) break; const btns = [...d.querySelectorAll('.choice')]; if (!btns.length) { const f = d.querySelector('.fate'); if (f) click(w, f); else d.remove(); continue; } click(w, btns[Math.floor(Math.random() * btns.length)]); } }
function pageErr(w) { const t = [...w.document.querySelectorAll('.note')].map(n => n.textContent).find(s => /hit an error|Something went wrong/.test(s)); if (t) errors.push('page: ' + t); }

(async () => {
  let dom = await boot(); let w = dom.window, d = w.document; const Y = w.Y;
  if (!d.querySelector('#agebtn')) errors.push('no Age button on screen');
  // Age and play popups through several lives
  let tapped = 0, lives = 0, years = 0;
  for (let i = 0; i < 400 && lives < 4; i++) {
    const age = d.querySelector('#agebtn'); click(w, age); years++; drainPopups(w);
    const p = Y.life.me(Y.G);
    // money and age on screen must match the state right away
    const shown = d.querySelector('.hdr .cash b').textContent; if (shown !== Y.money(p.money)) errors.push('money on screen ' + shown + ' but state says ' + Y.money(p.money));
    if (Y.G.dead) { lives++; drainPopups(w); const g = Y.G; const heirs = Y.life.heirs(g); if (heirs.length && lives % 2) { Y.life.continueAs(g, heirs[0].id); } else Y.screens.startLife({}); Y.ui.refresh(); }
    if (i % 25 === 5) { // tap through every tab and every row two levels deep
      for (const sel of ['.tabs .tab', '.stats .stat', '.top .round', '.hdr .cash']) for (const el of [...d.querySelectorAll(sel)]) {
        click(w, el); drainPopups(w);
        for (const row of [...d.querySelectorAll('.page:last-child .row[data-a]')].slice(0, 30)) { const lbl = row.textContent; if (/Delete|Give up|Murder|Attack|Smite|Disown|Drop out|Quit|Divorce|Break up|Leave this|AWOL|escape|riot/i.test(lbl)) continue; click(w, row); tapped++; drainPopups(w); pageErr(w);
          if (d.querySelectorAll('.page').length > 1) { for (const r2 of [...d.querySelectorAll('.page:last-child .row[data-a]')].slice(0, 8)) { if (/Delete|Give up|Murder|Attack|Smite|Disown|Quit|Divorce|Break up|Leave|AWOL|escape|riot/i.test(r2.textContent)) continue; click(w, r2); tapped++; drainPopups(w); pageErr(w); if (d.querySelectorAll('.page').length > 2) Y.ui.back(); } Y.ui.back(); } }
        Y.ui.closeAll(); }
      for (const a of [...d.querySelectorAll('#log a.lk')].slice(-3)) { click(w, a); tapped++; pageErr(w); Y.ui.closeAll(); }
    }
  }
  const store = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); store[k] = w.localStorage.getItem(k); }
  console.log('UI: aged ' + years + ' years, ' + lives + ' lives ended, tapped ' + tapped + ' rows and links.');
  // reload from the save: the same person must come back
  const before = Y.life.me(Y.G); const name = before.first + ' ' + before.last, age = Y.life.age(before);
  dom.window.close(); dom = await boot(store); w = dom.window; d = w.document;
  const after = w.Y.life.me(w.Y.G); if (!after || after.first + ' ' + after.last !== name || w.Y.life.age(after) !== age) errors.push('save did not reload the same life'); else console.log('Reload: ' + name + ', age ' + age + ' came back.');
  // an old version-1 save must still load
  const old = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'save-v1.json'), 'utf8'));
  dom.window.close(); dom = await boot({ 'yl-save-1': JSON.stringify(old), 'yl-slot': '1' }); w = dom.window; d = w.document;
  const op = w.Y.life.me(w.Y.G); if (!op || op.first !== old.people[old.pid].first) errors.push('old save did not load'); else { console.log('Old save (version 1) loaded: ' + op.first + ', now version ' + w.Y.G.v + '.'); for (let i = 0; i < 10; i++) { click(w, d.querySelector('#agebtn')); drainPopups(w); } console.log('Played 10 more years on the old save.'); }
  // a broken mod must not break the game
  dom.window.close(); dom = await boot({ 'yl-mods': JSON.stringify([{ on: true, data: { id: 'broken', events: { bad: { text: 'x', if: 'age>>3', choices: 'nope' } } } }, { on: true, data: { id: 'Bad Id' } }, { on: true, data: 'not even an object' }]) }); w = dom.window; d = w.document;
  if (!d.querySelector('#agebtn')) errors.push('a broken mod stopped the game'); else { for (let i = 0; i < 5; i++) { click(w, d.querySelector('#agebtn')); drainPopups(w); } console.log('Broken mods: game still runs; mod errors reported: ' + w.Y.mods.errors.length + '.'); }
  // the example mod must load
  dom.window.close(); dom = await boot({}); w = dom.window; const ex = w.Y.mods.EXAMPLE; dom.window.close(); dom = await boot({ 'yl-mods': JSON.stringify([{ on: true, data: ex }]) }); w = dom.window; if (!w.Y.mods.loaded('beekeeping')) errors.push('example mod did not load: ' + w.Y.mods.errors.join('; ')); else console.log('Example mod loaded: ' + w.Y.mods.list[0].counts + '.');
  dom.window.close();
  const uniq = [...new Set(errors)];
  if (uniq.length) { console.log('UI PROBLEMS (' + uniq.length + '):'); uniq.slice(0, 25).forEach(e => console.log(' - ' + e)); process.exitCode = 1; } else console.log('No UI problems found.');
})();
