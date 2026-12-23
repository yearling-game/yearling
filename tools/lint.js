/* Checks every data table and every mod in mods/ for mistakes.
   node tools/lint.js [extra-file.js ...] */
const load = require('./load'); const fs = require('fs'), path = require('path');
const Y = load({ extra: process.argv.slice(2) });
const out = []; const W = (id, m) => out.push(id + ': ' + m);
const WHO = /^(mother|father|parent|sibling|friend|bestfriend|partner|spouse|fiance|romance|child|grandparent|grandchild|classmate|teacher|coworker|boss|employee|ex|enemy|inmate|family|peer|stranger(:\d+-\d+)?|new:[a-z]+)(:old)?$/;
const TOK = /\{(me|w|w\.first|rel|he|He|him|his|His|city|country|job|boss|age|money(:\d+)?|v:[a-z_]+|pick:[^}]+)\}/g;
for (const ev of Object.values(Y.data.events)) {
  const id = ev.id;
  try { if (ev.if) { Y.rules.compile(ev.if); Y.rules.check(ev.if); } } catch (e) { W(id, 'if: ' + e.message); }
  if (ev.who && !WHO.test(ev.who)) W(id, 'unknown who "' + ev.who + '"');
  if (ev.age && (!Array.isArray(ev.age) || ev.age[0] > ev.age[1])) W(id, 'bad age range');
  if (!ev.text) W(id, 'no text');
  const texts = [ev.text, ev.title, ev.say]; const fx = [ev.do];
  for (const c of ev.choices || []) { if (!c.t) W(id, 'choice without t'); texts.push(c.t, c.say, c.log); fx.push(c.do); for (const b of [c.win, c.lose]) if (b) { texts.push(b.say); fx.push(b.do); if (b.next && !Y.data.events[b.next]) W(id, 'next event missing: ' + b.next); } if (c.next && !Y.data.events[c.next]) W(id, 'next event missing: ' + c.next); for (const f of ['if', 'odds']) if (typeof c[f] === 'string') try { Y.rules.compile(c[f]); Y.rules.check(c[f]); } catch (e) { W(id, 'choice ' + f + ': ' + e.message); } if (c.odds !== undefined && !c.win && !c.lose) W(id, 'choice "' + c.t + '" has odds but no win or lose'); }
  for (const t of texts.filter(Boolean)) { const left = t.replace(TOK, ''); if (/\{[^}]*\}/.test(left)) W(id, 'unknown token in: ' + t); if (/\{(w|he|him|his|He|His|rel|w\.first)\}/.test(t) && !ev.who && !ev.chain) W(id, 'uses {w} but has no who'); }
  for (const f of fx.filter(Boolean)) { try { Y.mods.checkFx(f, id); } catch (e) { W(id, e.message); } for (const m of f.matchAll(/later:[\d-]+:([a-z0-9_]+)/g)) if (!Y.data.events[m[1]]) W(id, 'later event missing: ' + m[1]); if (/\b(rel|w\.)/.test(f) && !ev.who && !ev.chain) W(id, 'changes the other person but has no who'); }
  if (ev.romance && (!ev.age || ev.age[0] < 18)) W(id, 'romance events must start at age 18 or later');
  if (/\b(kiss|sex|flirt|hook ?up|make out|date)\b/i.test(texts.join(' ')) && !ev.romance && ev.age && ev.age[0] < 18 && !/(play ?date|up to date|due date|date of|expiry date|court date)/i.test(texts.join(' '))) W(id, 'possible romance wording for a minor: check and mark romance or reword');
}
for (const k of ['jobs', 'careers', 'achievements', 'ribbons', 'challenges']) for (const o of Object.values(Y.data[k])) for (const f of ['if', 'req', 'odds']) if (typeof o[f] === 'string') try { Y.rules.compile(o[f]); Y.rules.check(o[f]); } catch (e) { W(k + '.' + o.id, f + ': ' + e.message); }
for (const c of Object.values(Y.data.challenges)) for (const s of c.steps) try { Y.rules.compile(s.if); Y.rules.check(s.if); } catch (e) { W('challenges.' + c.id, s.t + ': ' + e.message); }
for (const c of Object.values(Y.data.careers)) for (const a of c.actions) for (const b of [a, a.win, a.lose]) if (b && b.do) try { Y.mods.checkFx(b.do, 'careers.' + c.id); } catch (e) { W('careers.' + c.id, e.message); }
const dir = path.join(__dirname, '..', 'mods');
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) { try { const m = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); Y.mods.validate(Y.mods.plain(m)); } catch (e) { W('mods/' + f, e.message); } }
const n = Object.keys(Y.data.events).length;
console.log('Events: ' + n + ' (' + Object.values(Y.data.events).filter(e => e.choices).length + ' with choices), jobs: ' + Object.keys(Y.data.jobs).length + ', careers: ' + Object.keys(Y.data.careers).length);
if (out.length) { console.log(out.length + ' problems:'); out.slice(0, 80).forEach(x => console.log(' - ' + x)); process.exitCode = 1; } else console.log('No problems found.');
