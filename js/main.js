/* Start-up: mods first, then the save, then the screen. */
(async function (Y) {
  // when the page host can keep a snapshot over reloads, use it as a backup of the saves
  const hot = typeof window !== 'undefined' && window.claude && window.claude.hot;
  if (hot && hot.ready) await new Promise(r => { let done = false; const go = d => { if (!done) { done = true; try { Y.save.store.fill((d || {}).saves); } catch (e) { } r(); } }; try { hot.ready(go); } catch (e) { go({}); } setTimeout(() => go({}), 600); });
  if (hot && hot.snapshot) try { hot.snapshot(() => ({ saves: Y.save.store.dump() })); } catch (e) { }
  Y.mods.EXAMPLE = { id: 'beekeeping', name: 'Beekeeping', author: 'Yearling', version: '1.0', description: 'A job, an activity and two events about bees.', jobs: { beekeeper: { name: 'Beekeeper', cat: 'animals', pay: 31000, ladder: [{ title: 'Hive Assistant', pay: 26000 }, { title: 'Beekeeper', pay: 34000 }, { title: 'Master Beekeeper', pay: 52000 }] } }, activities: { bees: { name: 'Bees', icon: '🐝', age: 10, actions: [{ t: 'Visit a bee farm', say: 'I wore the big hat. A bee landed on my nose and we understood each other.', do: 'happy+4' }, { t: 'Steal some honey', odds: .5, win: { say: 'I got a jar of honey and only three stings.', do: 'happy+3 health-2' }, lose: { say: 'The bees chased me for a mile.', do: 'health-10' } }] } }, events: { bee_swarm: { age: [5, 90], title: 'Swarm!', icon: '🐝', text: 'A swarm of bees moved into the tree outside my window.', choices: [{ t: 'Call a beekeeper', say: 'A beekeeper moved them and gave me honey.', do: 'happy+3' }, { t: 'Keep them', say: 'I have bees now. I named the queen Margaret.', do: 'flag:has_bees later:2-5:bee_honey' }] }, bee_honey: { chain: true, if: 'flag:has_bees', text: 'Margaret’s hive made forty jars of honey this year. I sold them at the market.', do: 'money+400 happy+5' } } };
  try { await Y.mods.boot(); } catch (e) { Y.mods.errors.push('Mod loader: ' + e.message); }
  const meta = Y.save.meta(); let G = null;
  try { G = Y.save.read(); } catch (e) { Y.mods.errors.push('Save could not load: ' + e.message); }
  if (G) { G.meta = meta; Y.G = G; Y.seed(G.rng || G.seed || 1); } else { Y.G = Y.newGame(meta, {}); }
  document.body.classList.toggle('dark', !!Y.G.settings.dark);
  Y.ui.bind(); Y.ui.save(); Y.ui.refresh();
  if (!Y.G.meta.ok18) Y.ui.notice18(); else if (Y.G.queue && Y.G.queue.length) Y.ui.nextPopup();
  // keep the random number state in the save
  setInterval(() => { Y.G.rng = Y.rng.s; }, 2000);
  window.addEventListener('pagehide', () => { Y.G.rng = Y.rng.s; Y.ui.save(); });
})(Y);
