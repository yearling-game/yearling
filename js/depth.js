/* Deeper systems for school teams and clubs, the acting career and the crime
   family. Each adds its own state, yearly step and screen rows. Everything here
   is original to Yearling. */
(function (Y) {
  const L = Y.life, D = Y.depth = {};
  const A = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
  const cl = Y.clamp;

  /* ---------------------------------------------------------------- teams */
  D.TEAMS = {
    soccer: { name: 'Soccer team', icon: '⚽', sport: 1, unit: 'goals', pos: ['goalkeeper', 'defender', 'midfielder', 'striker'] },
    basketball: { name: 'Basketball team', icon: '🏀', sport: 1, unit: 'points', pos: ['point guard', 'shooting guard', 'forward', 'center'] },
    football: { name: 'Football team', icon: '🏈', sport: 1, unit: 'touchdowns', pos: ['quarterback', 'running back', 'receiver', 'linebacker', 'kicker'] },
    baseball: { name: 'Baseball team', icon: '⚾', sport: 1, unit: 'home runs', pos: ['pitcher', 'catcher', 'shortstop', 'outfielder'] },
    volleyball: { name: 'Volleyball team', icon: '🏐', sport: 1, unit: 'kills', pos: ['setter', 'outside hitter', 'libero', 'middle blocker'] },
    hockey: { name: 'Hockey team', icon: '🏒', sport: 1, unit: 'goals', pos: ['goalie', 'defenseman', 'winger', 'center'] },
    swim: { name: 'Swim team', icon: '🏊', sport: 1, solo: 1, unit: 'races won', pos: ['freestyle', 'butterfly', 'backstroke', 'relay anchor'] },
    track: { name: 'Track team', icon: '🏃', sport: 1, solo: 1, unit: 'races won', pos: ['sprinter', 'hurdler', 'distance runner', 'high jumper'] },
    wrestling: { name: 'Wrestling team', icon: '🤼', sport: 1, solo: 1, unit: 'matches won', pos: ['lightweight', 'middleweight', 'heavyweight'] },
    gymnastics: { name: 'Gymnastics team', icon: '🤸', sport: 1, solo: 1, unit: 'medals', pos: ['floor', 'vault', 'rings', 'beam'] },
    cheer: { name: 'Cheer squad', icon: '📣', sport: 1, unit: 'routines landed', pos: ['flyer', 'base', 'spotter'] },
    drama: { name: 'Drama club', icon: '🎭', skill: 'acting', show: 'the school play' },
    band: { name: 'School band', icon: '🎺', skill: 'music', show: 'the spring concert' },
    choir: { name: 'Choir', icon: '🎤', skill: 'music', show: 'the holiday concert' },
    debate: { name: 'Debate team', icon: '🗣️', skill: 'politics', show: 'the regional tournament' },
    chess: { name: 'Chess club', icon: '♟️', skill: 'chess', show: 'the state chess open' },
    robotics: { name: 'Robotics club', icon: '🤖', skill: 'tech', show: 'the robot league finals' },
    art: { name: 'Art club', icon: '🎨', skill: 'art', show: 'the student art show' },
    paper: { name: 'School paper', icon: '📰', skill: 'writing', show: 'the year-end issue' },
    mathletes: { name: 'Math team', icon: '➗', skill: 'math', show: 'the math olympiad qualifier' }
  };
  D.ROLES = ['bench', 'rotation', 'starter', 'captain'];
  D.ROLE_WORD = { bench: 'Bench warmer', rotation: 'Rotation player', starter: 'Starter', captain: 'Captain' };
  D.CLUB_ROLE = { bench: 'New member', rotation: 'Member', starter: 'Lead', captain: 'President' };

  const teamsOf = p => { const s = p.school; if (!s) return {}; s.teams = s.teams || {}; for (const id of s.clubs || []) if (!s.teams[id] && D.TEAMS[id]) s.teams[id] = blankTeam(D.TEAMS[id]); s.clubs = Object.keys(s.teams); return s.teams; };
  D.teamsOf = teamsOf;
  const blankTeam = t => ({ perf: 45, role: 'bench', seasons: 0, wins: 0, titles: 0, stat: 0, pos: t.pos ? Y.pick(t.pos) : '', joined: 0 });
  const skillOf = (p, k) => Y.num(p.skills && p.skills[k], 0);
  const addSkill = (p, k, n) => { p.skills = p.skills || {}; p.skills[k] = cl(Y.num(p.skills[k], 0) + n); };
  D.roleName = (t, m) => (t.sport ? D.ROLE_WORD : D.CLUB_ROLE)[m.role] || m.role;

  D.coach = (G, p, id) => { const s = p.school; s.coaches = s.coaches || {}; let q = G.people[s.coaches[id]]; if (!q || !q.alive || !p.rels[q.id]) { q = L.make(G, { country: p.country, city: p.city, born: G.year - Y.int(28, 66) }); q.job = { id: 'teacher', level: 0, perf: 50, years: 8, npc: 1, pay: 45000 }; q.coachOf = D.TEAMS[id].name; L.setRel(G, p, q, 'teacher', Y.int(35, 65)); s.coaches[id] = q.id; } return q; };

  D.join = (G, p, id) => {
    const t = D.TEAMS[id], s = p.school; if (!t || !s) return 'I am not in school.';
    const T = teamsOf(p); if (T[id]) return 'I am already on the ' + t.name.toLowerCase() + '.';
    if (Object.keys(T).length >= 4) return 'I already have four things after school. Something has to give first.';
    if (t.sport) { const tryout = p.hid.athl * .7 + p.stats.health * .2 + Y.int(0, 35); if (tryout < 55) { L.log(G, 'I tried out for the ' + t.name.toLowerCase() + ' and got cut. The list went up on a Friday.'); return 'I got cut at tryouts. I can try again next year.'; } }
    else if (t.skill && skillOf(p, t.skill) + p.stats.smarts * .3 + Y.int(0, 40) < 25) { return 'They said the ' + t.name.toLowerCase() + ' was full. It was not full.'; }
    const m = T[id] = blankTeam(t); m.joined = G.year; s.clubs = Object.keys(T);
    D.coach(G, p, id);
    if (t.sport) { L.flag(G, p, 'school_team'); p.hid.athl = cl(p.hid.athl + 3); }
    p.stats.happy = cl(p.stats.happy + 4);
    const say = t.sport ? 'I made the ' + t.name.toLowerCase() + ' as ' + A(m.pos) + '.' : 'I joined the ' + t.name.toLowerCase() + '.';
    L.log(G, say, 'good'); return say;
  };
  D.quit = (G, p, id) => { const T = teamsOf(p), t = D.TEAMS[id]; if (!T[id]) return ''; delete T[id]; p.school.clubs = Object.keys(T); const q = G.people[(p.school.coaches || {})[id]]; if (q) L.drop(G, p, q); const say = 'I quit the ' + t.name.toLowerCase() + '.'; L.log(G, say); return say; };

  const once = (m, G, k) => { m.did = m.did || {}; if (m.did[k] === G.year) return false; m.did[k] = G.year; return true; };
  const bump = (m, n) => { m.perf = cl(m.perf + n); };

  D.teamActs = (G, p, id) => {
    const t = D.TEAMS[id], m = teamsOf(p)[id]; if (!m) return [];
    const c = D.coach(G, p, id), a = [];
    if (t.sport) {
      a.push({ icon: '💪', t: 'Practice harder', run: () => { if (!once(m, G, 'prac')) return 'I already ran myself into the ground this year.'; bump(m, Y.int(8, 14)); p.hid.athl = cl(p.hid.athl + Y.int(1, 3)); p.stats.health = cl(p.stats.health + 1); return Y.pick(['I stayed after practice every day until the janitor turned the lights off on me.', 'I did extra drills in the rain. The coach pretended not to notice and then noticed.', 'I watched film of myself and hated everything I saw. Then I fixed some of it.']); } });
      a.push({ icon: '😴', t: 'Slack off at practice', run: () => { bump(m, -Y.int(6, 12)); p.stats.happy = cl(p.stats.happy + 2); if (Y.chance(.35)) { L.addRel(G, p, c, -10); return 'I walked the laps. ' + L.tag(c) + ' made me run them again, alone, while everyone watched.'; } return 'I coasted through practice. Nobody noticed. Yet.'; } });
      a.push({ icon: '🙋', t: 'Ask the coach for more playing time', run: () => { if (!once(m, G, 'ask')) return 'I already asked this year.'; const i = D.ROLES.indexOf(m.role); if (i >= 2) return 'I already start. Asking for more would be greedy.'; if (m.perf + L.rel(G, p, c) * .3 + Y.int(0, 30) > 80) { m.role = D.ROLES[i + 1]; L.addRel(G, p, c, 4); return L.tag(c) + ' agreed. I am now a ' + D.ROLE_WORD[m.role].toLowerCase() + '.'; } L.addRel(G, p, c, -4); return L.tag(c) + ' said "earn it" and walked away mid-sentence.'; } });
      a.push({ icon: '🎖️', t: 'Run for team captain', off: m.role === 'captain' || L.age(p) < 14, run: () => { if (!once(m, G, 'cap')) return 'The vote already happened this year.'; if (m.perf > 65 && m.seasons >= 1 && Y.R() < .25 + (p.stats.looks + p.stats.smarts) / 400 + m.perf / 300) { m.role = 'captain'; L.stat(G, p, 'captains'); return 'My teammates voted me captain. I gave a speech that was mostly the word "guys".'; } return 'I lost the captain vote. One kid voted for a goalpost as a joke and still got more votes than me.'; } });
      a.push({ icon: '🏋️', t: 'Train in the off-season', run: () => { if (!once(m, G, 'off')) return 'I already trained all summer.'; bump(m, 5); p.hid.athl = cl(p.hid.athl + Y.int(2, 4)); if (Y.chance(.1)) { p.stats.health = cl(p.stats.health - 15); return 'I trained so hard over the summer that I pulled something important.'; } return 'I spent the summer at a sports camp run by a man who only spoke in whistle.'; } });
      a.push({ icon: '🤕', t: 'Fake an injury to skip a game', run: () => { if (Y.chance(.4)) { bump(m, -10); L.addRel(G, p, c, -15); return 'The trainer poked my "injured" ankle and I forgot which one it was.'; } p.stats.happy = cl(p.stats.happy + 3); return 'I limped off dramatically and spent the game eating nachos on the bench.'; } });
      a.push({ icon: '🧪', t: 'Take something to get an edge', danger: true, off: L.age(p) < 15, run: () => { bump(m, 15); p.stats.health = cl(p.stats.health - Y.int(4, 10)); L.flag(G, p, 'doped'); if (Y.chance(.3)) { D.quit(G, p, id); L.flag(G, p, 'doping_caught'); return 'I failed a drug test. They kicked me off the team and the local paper ran my yearbook photo.'; } return 'I took pills from a guy who sold them out of a gym bag. I ran faster. My heart ran faster too.'; } });
    } else {
      a.push({ icon: '📚', t: 'Put in extra work', run: () => { if (!once(m, G, 'prac')) return 'I already gave it everything this year.'; bump(m, Y.int(8, 14)); addSkill(p, t.skill, Y.int(3, 6)); p.stats.smarts = cl(p.stats.smarts + 1); return Y.pick(['I stayed late every week and got noticeably better.', 'I practiced at home until my family asked me to stop.', 'I found an old book on it at the library and read it twice.']); } });
      a.push({ icon: '🌟', t: id === 'drama' ? 'Audition for the lead' : id === 'band' || id === 'choir' ? 'Try out for a solo' : 'Ask to lead a project', run: () => { if (!once(m, G, 'lead')) return 'I already tried this year.'; if (m.perf + skillOf(p, t.skill) * .4 + Y.int(0, 40) > 75) { if (D.ROLES.indexOf(m.role) < 2) m.role = 'starter'; addSkill(p, t.skill, 4); L.flag(G, p, 'club_lead_' + id); return id === 'drama' ? 'I got the lead in the school play. I learned every line and some of the other people\'s too.' : 'I got it. It is mine now. I am unbearable about it.'; } return 'Someone else got it. I said "congrats" with my whole face lying.'; } });
      a.push({ icon: '😴', t: 'Skip meetings', run: () => { bump(m, -8); p.stats.happy = cl(p.stats.happy + 2); return 'I skipped a few meetings. They had pizza at one of them. I will never forgive myself.'; } });
      a.push({ icon: '👑', t: 'Run for club president', off: m.role === 'captain' || L.age(p) < 14, run: () => { if (!once(m, G, 'cap')) return 'The vote already happened this year.'; if (m.perf > 60 && Y.R() < .35 + m.perf / 300) { m.role = 'captain'; return 'I was elected president. My first act was ordering a banner nobody asked for.'; } return 'I lost the election to a kid who promised snacks.'; } });
    }
    if (Y.ui) a.push({ face: Y.ui.face(c, true), t: 'Coach ' + Y.ui.pname(G, c), sub: t.sport ? 'Coach, age ' + L.age(c) : 'Club adviser, age ' + L.age(c), meter: L.rel(G, p, c), go: () => Y.screens.person(c.id) });
    a.push({ icon: '🚪', t: 'Quit', danger: true, run: () => D.quit(G, p, id) });
    return a;
  };

  /* A season or a year for every team and club. */
  L.onYear(31, (G, p) => {
    if (!p.school || p.prison) return;
    const T = teamsOf(p);
    for (const id in T) {
      const t = D.TEAMS[id], m = T[id]; if (!t) { delete T[id]; continue; }
      m.seasons++;
      const ability = t.sport ? p.hid.athl * .5 + m.perf * .5 : skillOf(p, t.skill) * .4 + m.perf * .4 + p.stats.smarts * .2;
      m.perf = cl(Math.round(m.perf * .85 + ability * .1 + Y.int(-4, 4)));
      if (t.sport) {
        const games = Y.int(10, 16), team = Y.int(25, 75) + (m.role === 'captain' ? 8 : 0), w = Math.max(0, Math.min(games, Math.round(games * (team / 100) + Y.int(-2, 2))));
        m.wins += w;
        const played = { bench: .15, rotation: .5, starter: 1, captain: 1 }[m.role];
        const st = Math.max(0, Math.round((ability / 100) * games * played * (t.unit === 'points' ? 12 : 0.6) * Y.R() * 1.5));
        m.stat += st;
        let line = 'Our ' + t.name.toLowerCase() + ' went ' + w + '-' + (games - w) + '.';
        if (st) line += ' As ' + A(m.pos) + ' I had ' + st + ' ' + t.unit + '.'; else if (m.role === 'bench') line += ' I mostly watched from the bench.';
        L.log(G, line);
        if (w >= games - 1 && Y.chance(.5)) { m.titles++; L.stat(G, p, 'titles'); p.stats.happy = cl(p.stats.happy + 10); L.log(G, 'We won the league championship. Someone dumped a cooler of sports drink on the coach and he did not stop smiling for a week.', 'good'); }
        if (Y.chance(t.solo ? .05 : .08)) { const h = Y.int(8, 25); p.stats.health = cl(p.stats.health - h); m.perf = cl(m.perf - 10); L.log(G, Y.pick(['I tore something in my knee during a game. The sound was worse than the pain.', 'I took a hit that made me see the scoreboard twice.', 'I broke my wrist landing badly. Everyone signed my cast, mostly with crude drawings.']), 'bad'); }
        const i = D.ROLES.indexOf(m.role);
        if (i < 2 && m.perf > 60 + i * 8 && Y.chance(.5)) { m.role = D.ROLES[i + 1]; L.log(G, 'The coach moved me up. I am now ' + A(D.ROLE_WORD[m.role].toLowerCase()) + '.', 'good'); }
        if (m.perf < 25 && i > 0 && Y.chance(.5)) { m.role = D.ROLES[i - 1]; L.log(G, 'The coach moved me down the depth chart.', 'bad'); }
        if (L.age(p) >= 15 && m.perf > 70 && p.hid.athl > 65 && !p.flags.scouted && Y.chance(.35)) { L.flag(G, p, 'scouted'); L.flag(G, p, 'athlete_hs'); L.log(G, 'A scout in a windbreaker watched my game and wrote something down. My parents framed the napkin he dropped.', 'good'); }
        p.hid.athl = cl(p.hid.athl + (m.role === 'bench' ? 0 : 1));
        if (m.perf > 75) L.flag(G, p, 'athlete_hs');
      } else {
        addSkill(p, t.skill, Y.int(1, 4));
        const good = m.perf + skillOf(p, t.skill) * .3 + Y.int(-15, 15);
        if (good > 80) { m.titles++; m.wins++; L.log(G, Y.pick(['We took first place at ', 'We won ', 'We stole the show at ']) + t.show + '.', 'good'); p.stats.happy = cl(p.stats.happy + 6); }
        else if (good > 50) L.log(G, 'The ' + t.name.toLowerCase() + ' did fine at ' + t.show + '. Nobody cried, which is a win.');
        else L.log(G, 'The ' + t.name.toLowerCase() + ' bombed at ' + t.show + '. We agreed never to speak of it.', 'bad');
        if (id === 'drama' && m.role !== 'bench') { addSkill(p, 'acting', 3); }
        if ((id === 'band' || id === 'choir') && m.role !== 'bench') addSkill(p, 'music', 3);
      }
    }
  });

  /* --------------------------------------------------------------- acting */
  const W1 = ['Midnight', 'Broken', 'Golden', 'Silent', 'Burning', 'Last', 'Velvet', 'Paper', 'Iron', 'Hollow', 'Crimson', 'Lucky', 'Wild', 'Quiet', 'Neon', 'Second', 'Frozen', 'Electric'];
  const W2 = ['Harbor', 'Promise', 'Kingdom', 'Motel', 'Orchard', 'Witness', 'Summer', 'Engine', 'Lighthouse', 'Highway', 'Garden', 'Signal', 'Debt', 'Wedding', 'Island', 'Factory', 'Heist', 'Choir'];
  const GENRE = ['comedy', 'thriller', 'drama', 'horror film', 'romantic comedy', 'action film', 'period drama', 'sci-fi film', 'family film', 'crime drama'];
  const PART = [['background extra', 0, .3], ['one-line part', 5, .6], ['guest role', 15, 1], ['supporting role', 35, 2.5], ['co-lead', 55, 5], ['lead role', 70, 10]];
  const KIND = [['commercial', .4, .2], ['TV episode', .8, .6], ['TV series', 1.2, 1], ['indie film', .6, 1.2], ['studio film', 2, 1.5], ['stage play', .5, 1.3], ['streaming series', 1.4, 1.1], ['voice role in a cartoon', .7, .5]];
  const AWARDS = [['the Gilded Reel', 'film'], ['the Silver Mask', 'stage'], ['the Golden Antenna', 'TV'], ['the Critics\' Lantern', 'any']];
  const AGENTS = [['No agent', 0, 0], ['a small agency above a dry cleaner', 1, .1], ['a mid-size talent agency', 2, .15], ['a top Hollywood-style agency', 3, .2]];

  const st = p => { const c = p.career; c.roles = c.roles || []; c.offers = c.offers || null; c.agent = c.agent || 0; return c; };
  D.title = () => 'The ' + Y.pick(W1) + ' ' + Y.pick(W2);
  D.offers = (G, p) => {
    const c = st(p); if (c.offers && c.offers.year === G.year) return c.offers.list;
    const n = 3 + c.agent, list = [];
    for (let i = 0; i < n; i++) {
      const tier = Math.min(PART.length - 1, Math.max(0, Math.round(Y.R() * (2 + c.rank + c.agent * .6)) - (Y.chance(.5) ? 1 : 0)));
      const [part, need, payx] = PART[tier], [kind, kpay, kpres] = Y.pick(KIND);
      const genre = kind === 'commercial' ? Y.pick(['a cereal', 'a car insurance', 'a cough syrup', 'a mattress', 'a fast-food', 'a phone']) + ' ad' : Y.pick(GENRE);
      list.push({ i, part, need, tier, kind, genre, title: kind === 'commercial' ? '' : D.title(), pay: Math.round(Y.int(3000, 9000) * payx * kpay * (1 + c.rank * .8)), pres: kpres * (1 + tier * .4) });
    }
    c.offers = { year: G.year, list }; return list;
  };
  D.roleLine = o => A(o.part) + ' in ' + (o.title ? '"' + o.title + '", ' + A(o.genre) + ' ' + (o.kind === 'studio film' || o.kind === 'indie film' ? '(' + o.kind + ')' : o.kind) : A(o.genre));
  D.audition = (G, p, idx) => {
    const c = st(p), o = (c.offers && c.offers.list || [])[idx]; if (!o) return 'That part is gone.';
    if (o.taken) return 'I already auditioned for that one.';
    c.aud = c.aud === G.year ? G.year : G.year; c.audN = c.audY === G.year ? (c.audN || 0) + 1 : 1; c.audY = G.year;
    if (c.audN > 4) return 'I have auditioned enough for one year. My face is tired.';
    o.taken = true;
    const score = c.skill * .6 + p.stats.looks * .25 + (p.fame || 0) * .3 + c.agent * 6 + Y.int(0, 40) - o.need;
    if (score < 40) { c.perf = cl(c.perf - 3); const t = Y.pick(['They thanked me before I finished my first line.', 'The casting director checked her phone during my big moment.', 'They said they were "going a different direction". The direction was a taller person.', 'I froze, then said the line in an accent I do not have.']); L.log(G, 'I auditioned for ' + D.roleLine(o) + '. ' + t); return t; }
    const role = Object.assign({}, o, { year: G.year, q: null }); c.roles.push(role); c.perf = cl(c.perf + 6 + o.tier * 2); c.skill = cl(c.skill + 2);
    p.money += Math.round(o.pay * L.country(p.country).wage);
    const t = 'I got cast as ' + D.roleLine(o) + '. It pays ' + Y.money(Math.round(o.pay * L.country(p.country).wage)) + '.'; L.log(G, t, 'good'); L.stat(G, p, 'roles'); if (o.tier >= 5) L.stat(G, p, 'lead_roles'); return t;
  };
  D.agent = (G, p, tier) => {
    const c = st(p); if (tier === 0) { c.agent = 0; L.log(G, 'I fired my agent by text. It felt amazing for about an hour.'); return 'I fired my agent.'; }
    const need = [0, 10, 30, 55][tier] - (p.fame || 0) * .4;
    if (c.skill + c.rank * 10 + Y.int(0, 25) < need + 20) return AGENTS[tier][0][0].toUpperCase() + AGENTS[tier][0].slice(1) + ' passed on me.';
    c.agent = tier; const t = 'I signed with ' + AGENTS[tier][0] + '. They take ' + Math.round(AGENTS[tier][2] * 100) + '% of what I make.'; L.log(G, t, 'good'); return t;
  };
  D.actorActs = (G, p) => {
    const c = st(p), out = [{ sec: 'Agent' }, { icon: '🤝', t: c.agent ? 'Agent: ' + AGENTS[c.agent][0] : 'No agent', sub: c.agent ? 'Better roles come through. They take a cut.' : 'An agent gets me better auditions' }];
    for (let i = 1; i <= 3; i++) if (i !== c.agent) out.push({ icon: '✍️', t: 'Try to sign with ' + AGENTS[i][0], run: () => D.agent(G, p, i) });
    if (c.agent) out.push({ icon: '🚫', t: 'Fire my agent', run: () => D.agent(G, p, 0) });
    out.push({ sec: 'Auditions this year' });
    for (const o of D.offers(G, p)) out.push({ icon: o.taken ? '✔️' : '🎬', t: o.title ? '"' + o.title + '"' : Y.cap(o.genre), sub: Y.cap(o.part) + ' · ' + o.kind + (o.title ? ' · ' + o.genre : '') + ' · about ' + Y.money(Math.round(o.pay * L.country(p.country).wage)), off: o.taken, run: () => D.audition(G, p, o.i) });
    out.push({ sec: 'Publicity' });
    out.push({ icon: '🎙️', t: 'Go on a talk show', off: (p.fame || 0) < 20, run: () => { if (Y.chance(.15)) { p.fame = cl(p.fame - 3); return 'I told a story on a talk show that went nowhere. The host had to rescue me with a commercial break.'; } p.fame = cl((p.fame || 0) + 4); c.perf = cl(c.perf + 4); return 'I charmed a late-night host with a story about my childhood goat.'; } });
    out.push({ icon: '🎭', t: 'Do my own stunts', run: () => { if (Y.chance(.25)) { p.stats.health = cl(p.stats.health - Y.int(10, 30)); return 'I insisted on doing my own stunt. I am now in a neck brace and a viral video.'; } c.perf = cl(c.perf + 8); p.fame = cl((p.fame || 0) + 2); return 'I did my own stunt. The crew applauded and the insurance company wept.'; } });
    out.push({ icon: '🧠', t: 'Go method for a role', run: () => { p.stats.happy = cl(p.stats.happy - 8); c.skill = cl(c.skill + 5); return Y.pick(['I lived as a lighthouse keeper for three months. I still say "aye" without meaning to.', 'I stayed in character between takes. My co-star filed a complaint.', 'I lost touch with who I was for a while. The performance was incredible.']); } });
    out.push({ icon: '📸', t: 'Stage a public stunt', run: () => { if (Y.chance(.35)) { p.fame = cl((p.fame || 0) + 1); c.perf = cl(c.perf - 6); return 'I staged a fake feud with a co-star. Everyone figured it out in a day.'; } p.fame = cl((p.fame || 0) + 6); return 'I showed up to a premiere riding a horse. The headlines were all about me.'; } });
    out.push({ icon: '💵', t: 'Demand more money', off: c.rank < 2, run: () => { if (Y.R() < .3 + (p.fame || 0) / 200) { c.perf = cl(c.perf + 5); c.payBoost = (c.payBoost || 0) + .25; return 'The studio caved. I am now paid like I think I deserve.'; } c.perf = cl(c.perf - 10); return 'The studio replaced me with someone cheaper and blonder.'; } });
    const recent = c.roles.slice(-8).reverse();
    if (recent.length) { out.push({ sec: 'My credits' }); for (const r of recent) out.push({ icon: r.award ? '🏆' : r.q === null ? '🎞️' : r.q > 70 ? '⭐' : r.q < 35 ? '🍅' : '🎬', t: (r.title ? '"' + r.title + '"' : Y.cap(r.genre)) + ' (' + r.year + ')', sub: Y.cap(r.part) + ' · ' + r.kind + (r.q !== null ? ' · reviews ' + r.q + '/100' : ' · not out yet') + (r.award ? ' · won ' + r.award : '') }); }
    return out;
  };
  const actorYear = (G, p) => {
    const c = st(p);
    for (const r of c.roles) if (r.q === null && r.year < G.year) {
      r.q = cl(Math.round(c.skill * .5 + Y.int(0, 50) + (r.tier >= 4 ? 5 : 0)));
      const name = r.title ? '"' + r.title + '"' : 'my ' + r.genre;
      if (r.q > 80) { p.fame = cl((p.fame || 0) + 3 + r.tier * 2); c.perf = cl(c.perf + 10); L.log(G, 'Critics loved ' + name + '. One called my performance "unhinged in the best way".', 'good'); }
      else if (r.q < 30) { p.fame = cl((p.fame || 0) - 2); c.perf = cl(c.perf - 6); L.log(G, name + ' flopped. A critic said I acted like I was being held at gunpoint by the script.', 'bad'); }
      else L.log(G, name + ' came out. It was fine. My mom watched it four times.');
      if (r.q > 78 && r.tier >= 3 && r.kind !== 'commercial') {
        const aw = Y.pick(AWARDS.filter(a => a[1] === 'any' || (a[1] === 'film' && /film/.test(r.kind)) || (a[1] === 'TV' && /TV|series/.test(r.kind)) || (a[1] === 'stage' && r.kind === 'stage play')).concat([AWARDS[3]]));
        if (Y.chance(.45)) { r.award = aw[0]; L.stat(G, p, 'acting_awards'); p.fame = cl((p.fame || 0) + 10); p.stats.happy = cl(p.stats.happy + 15); L.log(G, 'I won ' + aw[0] + ' for ' + name + '. I thanked my dentist by accident.', 'good'); }
        else L.log(G, 'I was nominated for ' + aw[0] + ' for ' + name + ' and lost to someone who played a sad lighthouse keeper.');
      }
    }
    if (c.agent && Y.chance(.08)) { L.log(G, 'My agent dropped me in a two-line email.', 'bad'); c.agent = 0; L.stat(G, p, 'dropped_by_agent'); }
    if (c.payBoost) { const v = Math.round(c.payBoost * 20000 * (c.rank + 1) * L.country(p.country).wage); p.money += v; }
  };

  /* --------------------------------------------------------- crime family */
  D.FAMILIES = [['the Ravelli family', 'old-world'], ['the Kestrel Street crew', 'harbor'], ['the Volkan brotherhood', 'eastern'], ['the Dunmore outfit', 'Irish-style'], ['the Ashgrove syndicate', 'modern'], ['the Oyelaran network', 'west-African-style']];
  const NICK = ['Knuckles', 'the Accountant', 'Big Sal', 'Two Coats', 'the Priest', 'Slim', 'Fingers', 'Mouse', 'the Dentist', 'Lucky', 'Soup', 'Smiles', 'the Professor', 'Ice', 'Tiny', 'Pockets'];
  const fam = (G, p) => {
    const c = p.career; c.heat = Y.num(c.heat, 10);
    if (!c.fam) c.fam = Y.pick(D.FAMILIES)[0];
    c.crew = (c.crew || []).filter(id => G.people[id] && G.people[id].alive);
    while (c.crew.length < 4) { const q = L.make(G, { country: p.country, city: p.city, born: G.year - Y.int(22, 70), sex: Y.chance(.8) ? 'M' : 'F' }); q.nick = Y.pick(NICK); q.mob = 1; L.setRel(G, p, q, 'member', Y.int(30, 70)); c.crew.push(q.id); }
    if (!c.boss || !G.people[c.boss] || !G.people[c.boss].alive) { const q = L.make(G, { country: p.country, city: p.city, born: G.year - Y.int(50, 78), sex: 'M' }); q.nick = 'the Boss'; q.mob = 2; L.setRel(G, p, q, 'boss', Y.int(30, 60)); c.boss = q.id; }
    if (c.rat === undefined || (c.rat && !c.crew.includes(c.rat))) c.rat = Y.chance(.4) ? Y.pick(c.crew) : 0;
    return c;
  };
  D.fam = fam;
  D.JOBS = [
    ['Shake down a shop owner for protection money', .75, [2000, 15000], 6, 'The shop owner paid in cash and offered me a free sandwich, which I declined for image reasons.'],
    ['Run a back-room card game', .85, [3000, 25000], 4, 'The card game ran all night. The house won. I was the house.'],
    ['Hijack a delivery truck', .55, [10000, 80000], 14, 'We took a truck full of designer handbags. Half were fake. The fake ones sold better.'],
    ['Rob a rival\'s warehouse', .45, [20000, 150000], 20, 'We cleaned out a rival\'s warehouse in eleven minutes. Somebody left a sandwich behind. It was a message.'],
    ['Fix a horse race', .5, [15000, 120000], 12, 'The horse I paid off came in first. It looked guilty about it.'],
    ['Smuggle goods through the docks', .6, [8000, 60000], 10, 'The crates went through the docks without a single question. The customs guy got a new boat.']
  ];
  D.job = (G, p, i) => {
    const c = fam(G, p), j = D.JOBS[i]; if (!j) return '';
    c.jobN = c.jobY === G.year ? (c.jobN || 0) + 1 : 1; c.jobY = G.year; if (c.jobN > 4) return 'I have pulled enough jobs this year. Even criminals need weekends.';
    if (Y.R() < j[1] + c.skill / 400) { const v = Math.round(Y.int(j[2][0], j[2][1]) * (1 + c.rank * .5) * L.country(p.country).wage); p.money += v; c.perf = cl(c.perf + 8); c.skill = cl(c.skill + 3); c.heat = cl(c.heat + j[3]); L.stat(G, p, 'mob_jobs'); const t = j[4] + ' My cut was ' + Y.money(v) + '.'; L.log(G, t); return t; }
    c.heat = cl(c.heat + j[3] * 1.5); c.perf = cl(c.perf - 6);
    if (Y.chance(.35)) { Y.crime.arrest(G, p, 'extortion'); return 'It went bad. The cops were waiting, and they had donuts and a warrant.'; }
    if (Y.chance(.3)) { p.stats.health = cl(p.stats.health - Y.int(10, 30)); return 'It went bad. I got away, but not all of me got away unhurt.'; }
    return 'It went bad. We left empty-handed and blamed the new guy.';
  };
  D.hitTarget = (G, p) => { const c = fam(G, p); let q = G.people[c.target]; if (q && q.alive && c.targetY === G.year) return q; if (c.targetY === G.year && !q) return null; q = L.make(G, { country: p.country, city: p.city, born: G.year - Y.int(25, 70) }); q.nick = Y.pick(['a loan shark who skimmed', 'a rival captain', 'a witness who talked', 'a crooked accountant', 'a dock boss who would not play ball', 'a gambler who owed too much']); L.setRel(G, p, q, 'stranger', 20); c.target = q.id; c.targetY = G.year; return q; };
  D.hit = (G, p, how) => {
    const c = fam(G, p), q = D.hitTarget(G, p); if (!q) return 'There is no one to take care of this year.';
    if (c.hitY === G.year) return 'I already handled the boss\'s request this year.'; c.hitY = G.year;
    if (how === 'refuse') { c.perf = cl(c.perf - 15); const b = G.people[c.boss]; if (b) L.addRel(G, p, b, -20); c.target = 0; return 'I told the boss I would not do it. He nodded slowly, which was worse than yelling.'; }
    const odds = { quiet: .55, car: .7, poison: .5, hire: .6 }[how] + c.skill / 300;
    if (how === 'hire') { const cost = Math.round(30000 * L.country(p.country).wage); if (p.money < cost) return 'Hiring a professional costs ' + Y.money(cost) + '.'; p.money -= cost; }
    if (Y.R() < odds) { L.kill(G, q, Y.pick(['a mysterious accident', 'an unsolved shooting', 'a fall from a pier', 'a heart attack nobody believed']), p); c.perf = cl(c.perf + 18); c.skill = cl(c.skill + 6); c.heat = cl(c.heat + (how === 'hire' ? 8 : 18)); p.hid.karma = cl(p.hid.karma - 25); L.stat(G, p, 'murders'); L.stat(G, p, 'mob_hits'); c.target = 0; const t = 'The job on ' + L.tag(q) + ', ' + q.nick + ', was done. The boss sent a fruit basket. Nobody ate the fruit.'; L.log(G, t, 'bad'); return t; }
    c.heat = cl(c.heat + 25); c.perf = cl(c.perf - 10); q.nick = 'a target who got away';
    if (Y.chance(.4)) { Y.crime.arrest(G, p, 'murder'); return 'It went wrong and the police got there first. I am facing an attempted murder charge.'; }
    if (Y.chance(.2)) { p.stats.health = cl(p.stats.health - 30); return 'The target fought back. I barely made it out.'; }
    return 'The target spotted me and ran. The boss is not pleased.';
  };
  D.findRat = (G, p, id) => {
    const c = fam(G, p); if (c.ratY === G.year) return 'I already went looking for the rat this year.'; c.ratY = G.year;
    const q = G.people[id]; if (!q) return '';
    if (c.rat && id === c.rat) { L.kill(G, q, 'an unexplained disappearance', p); c.crew = c.crew.filter(x => x !== id); c.rat = 0; c.perf = cl(c.perf + 20); c.heat = cl(c.heat - 15); p.hid.karma = cl(p.hid.karma - 10); L.stat(G, p, 'rats_found'); const t = 'I was right. ' + L.tag(q) + ' was wearing a wire under a very ugly sweater. ' + (q.nick || '') + ' was never seen again.'; L.log(G, t, 'bad'); return t; }
    c.perf = cl(c.perf - 12); L.addRel(G, p, q, -40); const t = 'I accused ' + L.tag(q) + ' of being the rat. I was wrong, and now the whole crew looks at me funny.'; L.log(G, t, 'bad'); return t;
  };
  D.mobActs = (G, p) => {
    const c = fam(G, p), out = [{ info: [['Family', c.fam], ['Heat from the police', c.heat + '%'], ['Respect', c.perf + '%'], ['Informant', c.informant ? 'Yes, secretly' : 'No']] }, { sec: 'Jobs' }];
    D.JOBS.forEach((j, i) => out.push({ icon: '💼', t: j[0], sub: 'Usually ' + Math.round(j[1] * 100) + '% works · heat +' + j[3], run: () => D.job(G, p, i) }));
    const q = D.hitTarget(G, p);
    out.push({ sec: 'The boss\'s request' });
    if (q && c.hitY !== G.year) { out.push({ note: 'The boss wants ' + q.nick + ' taken care of: ' + Y.ui.pname(G, q) + '.' }); for (const [k, n] of [['quiet', 'Do it quietly'], ['car', 'Make it look like a car accident'], ['poison', 'Slip something in a drink'], ['hire', 'Hire a professional (' + Y.money(Math.round(30000 * L.country(p.country).wage)) + ')'], ['refuse', 'Refuse the job']]) out.push({ icon: k === 'refuse' ? '✋' : '🎯', t: n, danger: k !== 'refuse', run: () => D.hit(G, p, k) }); }
    else out.push({ note: 'No requests from the boss right now.' });
    out.push({ sec: 'The crew' });
    const b = G.people[c.boss]; if (b) out.push({ face: Y.ui.face(b, true), t: Y.ui.pname(G, b) + ' (the boss)', meter: L.rel(G, p, b), go: () => Y.screens.person(b.id) });
    for (const id of c.crew) { const m = G.people[id]; out.push({ face: Y.ui.face(m, true), t: Y.ui.pname(G, m) + ' "' + m.nick + '"', sub: 'Tap to see them, or accuse below', meter: L.rel(G, p, m), go: () => Y.screens.person(m.id) }); }
    out.push({ icon: '🐀', t: 'Find the rat', sub: c.ratHint ? 'Word is someone has been talking' : 'Pick who you think is talking to the police', go: () => Y.screens.pick('Who is the rat?', c.crew.map(id => [Y.ui.pname(G, G.people[id]) + ' "' + G.people[id].nick + '"', id]), v => D.findRat(G, p, v), '🐀') });
    out.push({ sec: 'Moves' });
    out.push({ icon: '💰', t: 'Pay tribute to the boss', run: () => { const v = Math.round(Math.max(2000, p.money * .1)); if (p.money < v) return 'I cannot afford a tribute worth giving.'; p.money -= v; c.perf = cl(c.perf + 6); if (b) L.addRel(G, p, b, 10); return 'I handed the boss an envelope with ' + Y.money(v) + '. He did not count it in front of me, which is respect.'; } });
    out.push({ icon: '🤫', t: 'Lie low for a while', run: () => { if (c.lowY === G.year) return 'I am already lying low.'; c.lowY = G.year; c.heat = cl(c.heat - Y.int(10, 20)); c.perf = cl(c.perf - 3); return 'I spent months at my aunt\'s house doing jigsaw puzzles. The heat cooled off.'; } });
    out.push({ icon: '🔪', t: 'Make a move on the boss', danger: true, off: c.rank < 3, run: () => { if (Y.R() < .3 + c.perf / 250) { if (b) L.kill(G, b, 'a hit ordered by his own underboss', p); c.rank = Math.max(c.rank, 4); c.boss = 0; c.perf = cl(c.perf + 20); L.stat(G, p, 'godfather'); const t = 'I took over the family. The old boss had a lovely funeral. I paid for it.'; L.log(G, t, 'bad'); return t; } L.kill(G, p, 'a betrayal that failed'); return 'The boss saw it coming.'; } });
    if (!c.informant) out.push({ icon: '🕵️', t: 'Secretly become an informant', danger: true, run: () => { c.informant = G.year; c.heat = cl(c.heat - 30); L.flag(G, p, 'informant'); return 'I met a federal agent in a parking garage and agreed to talk. My hands shook for a week.'; } });
    else out.push({ icon: '🧳', t: 'Enter witness protection', run: () => D.witness(G, p) });
    return out;
  };
  D.witness = (G, p) => {
    const c = p.career; const fn = L.name(p.sex, p.country); const old = p.first + ' ' + p.last;
    p.first = fn.first; p.last = fn.last; p.city = Y.pick(L.country(p.country).cities.filter(x => x !== p.city).concat([p.city]));
    for (const id of (c.crew || []).concat([c.boss])) { const q = G.people[id]; if (q) L.drop(G, p, q); }
    p.career = null; L.flag(G, p, 'witness_protection'); L.stat(G, p, 'witness_protection'); p.stats.happy = cl(p.stats.happy - 10);
    const t = 'I testified and entered witness protection. ' + old + ' no longer exists. I am now ' + p.first + ' ' + p.last + ', who sells carpet in ' + p.city + '.'; L.log(G, t, 'good'); return t;
  };
  const mobYear = (G, p) => {
    const c = fam(G, p);
    c.heat = cl(c.heat - 4);
    if (Y.R() < c.heat / 400) { L.log(G, 'The police finally built a case against me.', 'bad'); Y.crime.arrest(G, p, 'extortion'); c.heat = cl(c.heat - 30); return; }
    if (c.rat && Y.chance(.35)) c.ratHint = G.year;
    if (c.rat && Y.chance(.15)) { L.log(G, 'Someone in the crew has been talking. A captain from another crew got picked up on details only we knew.', 'bad'); c.heat = cl(c.heat + 15); }
    if (!c.rat && Y.chance(.2)) c.rat = Y.pick(c.crew);
    if (c.informant && Y.chance(.12)) { L.log(G, 'The family found out I was an informant.', 'bad'); L.kill(G, p, 'being found out as an informant'); return; }
    if (c.perf < 15 && Y.chance(.3)) { L.log(G, 'The family decided I was no longer useful.', 'bad'); if (Y.chance(.5)) { L.kill(G, p, 'a family disagreement'); return; } p.career = null; L.log(G, 'I was thrown out of the family. I kept my kneecaps, barely.'); }
    const cut = Math.round(Y.int(2000, 12000) * (c.rank + 1) * (c.perf / 50) * L.country(p.country).wage); p.money += cut;
  };

  L.onYear(43, (G, p) => {
    if (!p.career || p.prison) return;
    if (p.career.id === 'actor') actorYear(G, p);
    if (p.career.id === 'crime_family') mobYear(G, p);
    if (p.career && p.career.id === 'athlete') proYear(G, p);
  });

  /* Extra rows for the career page. */
  D.careerRows = (G, p) => {
    if (!p.career) return [];
    if (p.career.id === 'actor') return D.actorActs(G, p);
    if (p.career.id === 'crime_family') return D.mobActs(G, p);
    if (p.career.id === 'athlete') return D.proActs(G, p);
    return [];
  };

  /* A talent picked for a custom life. */
  D.talent = (G, p, t) => {
    if (!t) return; p.flags = p.flags || {}; p.flags.talent = t;
    if (t === 'sport') p.hid.athl = Math.max(p.hid.athl, Y.int(80, 95));
    if (t === 'acting') addSkill(p, 'acting', Y.int(25, 40));
    if (t === 'music') addSkill(p, 'music', Y.int(25, 40));
    if (t === 'brains') p.stats.smarts = Math.max(p.stats.smarts, Y.int(85, 98));
    if (t === 'looks') p.stats.looks = Math.max(p.stats.looks, Y.int(85, 98));
  };

  /* ------------------------------------------------------ pro athletes */
  const PRO_TEAMS = ['Harbor City Hawks', 'Redwood Rangers', 'Northgate Comets', 'Valley Vipers', 'Capital Foxes', 'Lakeshore Tide', 'Ironbridge Bulls', 'Sunfield Stingrays', 'Granite Peaks', 'Bayside Brawlers', 'Cedar Falls Owls', 'Metro Lightning'];
  D.PRO_SPORTS = { basketball: 'pro basketball', football: 'pro football', soccer: 'pro soccer', baseball: 'pro baseball', hockey: 'pro hockey', volleyball: 'pro volleyball' };
  D.pro = (G, p) => {
    const c = p.career;
    if (!c.sport) { const school = p.flags.pro_sport || Object.keys((p.school && p.school.teams) || {}).find(k => D.PRO_SPORTS[k]); c.sport = school || Y.pick(Object.keys(D.PRO_SPORTS)); }
    if (!c.team) { c.team = Y.pick(PRO_TEAMS); c.deal = { years: Y.int(1, 3), pay: Math.round(Y.int(60000, 900000) * (1 + c.rank)) }; c.pos = Y.pick((D.TEAMS[c.sport] || D.TEAMS.basketball).pos); c.rings = c.rings || 0; c.allstar = c.allstar || 0; c.mvp = c.mvp || 0; c.stats = c.stats || 0; L.log(G, 'I signed with the ' + c.team + ' as ' + A(c.pos) + '.', 'good'); }
    return c;
  };
  D.proActs = (G, p) => {
    const c = D.pro(G, p), t = D.TEAMS[c.sport] || D.TEAMS.basketball, w = L.country(p.country).wage;
    const out = [{ info: [['Sport', Y.cap(D.PRO_SPORTS[c.sport])], ['Team', c.team], ['Position', c.pos], ['Contract', Y.money(Math.round(c.deal.pay * w)) + ' a year, ' + Y.plural(c.deal.years, 'year') + ' left'], ['Career ' + t.unit, String(c.stats)], ['Championships', String(c.rings)], ['All-star picks', String(c.allstar)], ['MVP awards', String(c.mvp)]] }, { sec: 'Team and contract' }];
    out.push({ icon: '✍️', t: 'Negotiate a new contract', off: c.deal.years > 1, sub: c.deal.years > 1 ? 'Opens in the last year of my deal' : 'Use my numbers as leverage', run: () => { if (c.negY === G.year) return 'My agent already called them this year.'; c.negY = G.year; const ask = c.perf + c.skill * .5 + (p.fame || 0) * .3 + Y.int(-20, 20); if (ask > 70) { c.deal = { years: Y.int(2, 5), pay: Math.round(c.deal.pay * (1.4 + Y.R())) }; return 'I signed a ' + c.deal.years + '-year extension for ' + Y.money(Math.round(c.deal.pay * w)) + ' a year. I bought my mom a house with a moat.'; } if (ask > 40) { c.deal = { years: Y.int(1, 3), pay: Math.round(c.deal.pay * 1.05) }; return 'We settled on a small raise. My agent called it "a win" in a voice that meant it was not.'; } return 'They offered me less than I make now. I said I would think about it and then thought about it angrily.'; } });
    out.push({ icon: '🔁', t: 'Test free agency', off: c.deal.years > 1, run: () => { const old = c.team; c.team = Y.pick(PRO_TEAMS.filter(x => x !== old)); c.deal = { years: Y.int(1, 4), pay: Math.round(c.deal.pay * (0.8 + Y.R() * .9)) }; const tx = 'I left the ' + old + ' and signed with the ' + c.team + ' for ' + Y.money(Math.round(c.deal.pay * w)) + ' a year. Fans of my old team burned a jersey, but it was a cheap one.'; L.log(G, tx); return tx; } });
    out.push({ icon: '📦', t: 'Demand a trade', run: () => { if (Y.R() < .45) { const old = c.team; c.team = Y.pick(PRO_TEAMS.filter(x => x !== old)); return 'The ' + old + ' traded me to the ' + c.team + '. I found out from a fan in a parking lot.'; } c.perf = cl(c.perf - 10); p.fame = cl((p.fame || 0) - 3); return 'The team refused to trade me and leaked my demand. The crowd booed my name during warmups.'; } });
    out.push({ icon: '🎤', t: 'Do a post-game interview', run: () => { if (Y.chance(.2)) { p.fame = cl((p.fame || 0) + 4); c.perf = cl(c.perf - 5); return 'I criticized the referees on live TV and got fined. The clip has nine million views.'; } p.fame = cl((p.fame || 0) + 2); return 'I said "we just gotta play our game" four times. Nobody could argue with it.'; } });
    out.push({ icon: '🏥', t: 'See the team doctor', run: () => { p.stats.health = cl(p.stats.health + Y.int(6, 14)); c.hurt = 0; return 'The team doctor taped me up and told me to stop doing the thing I am paid to do. I ignored him.'; } });
    out.push({ icon: '👟', t: 'Sign an endorsement deal', off: (p.fame || 0) < 25, run: () => { if (c.endY === G.year) return 'I already sold my face to someone this year.'; c.endY = G.year; const v = Math.round(Y.int(50000, 3000000) * (p.fame / 50) * w); p.money += v; return 'I signed with a ' + Y.pick(['sneaker', 'sports drink', 'car', 'cereal', 'watch', 'cologne']) + ' brand for ' + Y.money(v) + '. I now have opinions about that product in public.'; } });
    out.push({ icon: '🧓', t: 'Retire from ' + D.PRO_SPORTS[c.sport], danger: true, run: () => D.proRetire(G, p) });
    return out;
  };
  D.proRetire = (G, p) => {
    const c = p.career; const hof = c.rings * 10 + c.allstar * 6 + c.mvp * 15 + c.years * 2 > 60;
    let tx = 'I retired from ' + D.PRO_SPORTS[c.sport] + ' after ' + Y.plural(c.years, 'season') + ' with ' + Y.plural(c.rings, 'championship') + '.';
    if (hof) { L.flag(G, p, 'hall_of_fame'); L.stat(G, p, 'hall_of_fame'); p.fame = cl((p.fame || 0) + 15); tx += ' They voted me into the Hall of Fame. I cried in a suit that cost more than my first car.'; }
    L.log(G, tx, 'good'); p.career = null; return tx;
  };
  const proYear = (G, p) => {
    const c = D.pro(G, p), t = D.TEAMS[c.sport] || D.TEAMS.basketball, w = L.country(p.country).wage;
    const games = { basketball: 82, football: 17, soccer: 38, baseball: 162, hockey: 82, volleyball: 30 }[c.sport] || 40;
    const ab = c.skill * .5 + p.hid.athl * .3 + c.perf * .2;
    if (c.hurt) { L.log(G, 'I spent most of the season injured, watching from a heated bench.'); c.hurt = 0; }
    else {
      const played = Math.round(games * Y.R() * .4 + games * .6), per = { points: 18, goals: .4, touchdowns: .6, 'home runs': .2, kills: 9 }[t.unit] || .5;
      const st = Math.round(played * per * (ab / 70) * (.7 + Y.R() * .6)); c.stats += st;
      const wins = Math.round(games * (.25 + Y.R() * .5 + (c.rank >= 3 ? .08 : 0)));
      L.log(G, 'The ' + c.team + ' went ' + wins + '-' + (games - wins) + '. I played ' + played + ' games and had ' + st + ' ' + t.unit + '.');
      if (wins / games > .6 && Y.chance(.35)) { c.rings++; L.stat(G, p, 'titles'); p.fame = cl((p.fame || 0) + 8); p.stats.happy = cl(p.stats.happy + 15); L.log(G, 'We won the championship. I slept in the trophy room. Security found me.', 'good'); }
      if (ab > 70 && Y.chance(.4)) { c.allstar++; p.fame = cl((p.fame || 0) + 3); L.log(G, 'I was picked for the all-star game.', 'good'); }
      if (ab > 85 && Y.chance(.25)) { c.mvp++; L.stat(G, p, 'mvp'); p.fame = cl((p.fame || 0) + 8); L.log(G, 'I was named the league\'s most valuable player.', 'good'); }
      if (Y.chance(.12 + Math.max(0, L.age(p) - 30) * .02)) { c.hurt = 1; p.stats.health = cl(p.stats.health - Y.int(10, 30)); L.log(G, Y.pick(['I tore a ligament mid-game and heard it happen.', 'I broke my foot in practice on a teammate\'s face. Long story.', 'I took a hit that sent me to concussion protocol for a month.']), 'bad'); }
    }
    p.money += Math.round(c.deal.pay * w); c.deal.years--;
    if (c.deal.years <= 0) { if (c.perf + Y.int(0, 30) > 50) { c.deal = { years: Y.int(1, 4), pay: Math.round(c.deal.pay * (.9 + Y.R() * .6)) }; L.log(G, 'The ' + c.team + ' re-signed me for ' + Y.plural(c.deal.years, 'more year') + '.'); } else { const old = c.team; c.team = Y.pick(PRO_TEAMS.filter(x => x !== old)); c.deal = { years: 1, pay: Math.round(c.deal.pay * .6) }; L.log(G, 'The ' + old + ' let me go. The ' + c.team + ' picked me up on a cheap one-year deal.', 'bad'); } }
    if (L.age(p) >= 38 && Y.chance(.3)) { D.proRetire(G, p); }
  };
})(Y);
