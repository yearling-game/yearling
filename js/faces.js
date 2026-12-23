/* Generated faces. Every person gets a look: a skin tone on a wide spectrum, a
   hair texture from 1A to 4C, a natural hair colour (plus dye), eyes, brows,
   nose, mouth and, for adult men, facial hair. Children blend their parents.
   Drawn as a small SVG in Yearling's own flat style. No race labels anywhere. */
(function (Y) {
  const L = Y.life, F = Y.faces = {};
  const R = () => Y.R(), cl = (v, a, b) => Math.max(a, Math.min(b, v));

  /* 32 skin tones, lightest to darkest, made by blending these stops. */
  const STOPS = ['#fdeee4', '#f7dcc8', '#f0c9a8', '#e6b48d', '#d9a077', '#c78a60', '#b0744c', '#97603e', '#7d4c30', '#653b25', '#4f2d1c', '#3a2015'];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  F.SKIN_N = 32;
  F.skin = i => { const x = cl(i, 0, F.SKIN_N - 1) / (F.SKIN_N - 1) * (STOPS.length - 1), k = Math.floor(x); return k >= STOPS.length - 1 ? STOPS[STOPS.length - 1] : mix(STOPS[k], STOPS[k + 1], x - k); };
  const shade = (c, t) => mix(c, '#000000', t);

  F.TEXTURES = ['1A', '1B', '1C', '2A', '2B', '2C', '3A', '3B', '3C', '4A', '4B', '4C'];
  F.HAIR = { black: '#17110e', 'dark brown': '#3b2417', brown: '#5e3b22', 'light brown': '#8a5e36', 'dark blonde': '#b08a52', blonde: '#dcbc78', platinum: '#efe2bf', red: '#a8401f', auburn: '#7e3420', strawberry: '#cf7a4a' };
  F.DYES = { pink: '#ef6fae', blue: '#3e7fe0', purple: '#8b52d6', green: '#3fae6a', teal: '#2bb3b0', silver: '#c9ccd3', 'bleach blonde': '#f3e7a6', 'fire red': '#e0362a', black: '#0d0a09' };
  F.EYES = { 'dark brown': '#3a2212', brown: '#6b4024', hazel: '#8a6a2f', green: '#4f7d3a', blue: '#4b7fbf', gray: '#7d8a94', amber: '#a4741d' };
  F.BEARDS = ['none', 'stubble', 'mustache', 'goatee', 'full beard', 'short boxed beard', 'chin strap', 'soul patch', 'handlebar mustache'];
  const STYLES = {
    straight: ['buzz cut', 'crew cut', 'side part', 'messy crop', 'long straight', 'bob', 'ponytail', 'top bun', 'bangs'],
    wavy: ['crew cut', 'textured crop', 'shaggy', 'shoulder waves', 'long waves', 'ponytail', 'top bun'],
    curly: ['curly top', 'short curls', 'shoulder curls', 'long curls', 'curly bun', 'curly ponytail'],
    coily: ['fade', 'buzz cut', 'short coils', 'afro', 'twist-out', 'braids', 'locs', 'cornrows', 'puffs', 'high puff']
  };
  F.family = tex => { const n = F.TEXTURES.indexOf(tex); return n < 3 ? 'straight' : n < 6 ? 'wavy' : n < 9 ? 'curly' : 'coily'; };
  F.STYLES = STYLES;

  /* Countries lean toward some tones and textures; nothing is labelled. */
  const LEAN = { nigeria: [27, 3, 11], kenya: [26, 3, 11], ghana: [27, 3, 11], south_africa: [20, 9, 9], egypt: [13, 4, 6], india: [17, 5, 4], pakistan: [14, 4, 4], brazil: [15, 9, 6], mexico: [12, 5, 3], japan: [6, 3, 0], china: [6, 3, 0], korea: [5, 3, 0], philippines: [12, 4, 1], indonesia: [13, 4, 2], usa: [12, 11, 5], uk: [5, 7, 3], canada: [8, 9, 4], australia: [7, 8, 3], france: [7, 8, 4], germany: [4, 5, 2], italy: [7, 5, 3], spain: [7, 5, 3], sweden: [2, 3, 2], russia: [4, 4, 2], turkey: [9, 4, 4], jamaica: [25, 5, 10] };
  const lean = c => LEAN[c] || [12, 10, 5];
  const pickHair = skin => { const dark = skin / F.SKIN_N; const w = { black: 3 + dark * 20, 'dark brown': 6 + dark * 6, brown: 6, 'light brown': 4 * (1 - dark), 'dark blonde': 3 * (1 - dark) ** 2, blonde: 2.5 * (1 - dark) ** 3, platinum: .4 * (1 - dark) ** 4, red: .7 * (1 - dark) ** 3, auburn: .9 * (1 - dark) ** 2, strawberry: .5 * (1 - dark) ** 3 }; return Y.wpick(Object.keys(w), k => w[k]); };
  const pickEyes = (skin, hair) => { const light = 1 - skin / F.SKIN_N; const w = { 'dark brown': 6, brown: 6, hazel: 2 * light + .3, green: 1.5 * light * light, blue: (['blonde', 'platinum', 'dark blonde', 'light brown', 'red', 'strawberry'].includes(hair) ? 4 : 1.2) * light * light, gray: .6 * light * light, amber: .5 }; return Y.wpick(Object.keys(w), k => w[k]); };
  const texFor = (fam) => F.TEXTURES[{ straight: Y.int(0, 2), wavy: Y.int(3, 5), curly: Y.int(6, 8), coily: Y.int(9, 11) }[fam]];
  const pickStyle = (q, tex) => { const fam = F.family(tex), list = STYLES[fam]; const masc = ['buzz cut', 'crew cut', 'side part', 'messy crop', 'textured crop', 'curly top', 'short curls', 'fade', 'short coils', 'cornrows', 'locs', 'twist-out', 'afro', 'shaggy']; const fem = list.filter(s => !['buzz cut', 'crew cut', 'fade'].includes(s)); return q.sex === 'M' ? Y.pick(list.filter(s => masc.includes(s)).concat(Y.chance(.1) ? list : [])) : Y.pick(fem); };

  F.random = (q, countryId) => {
    const [m, sd, tex] = lean(countryId || q.country);
    const skin = Math.round(cl(Y.gauss(m, sd * .6), 0, F.SKIN_N - 1));
    const texN = Math.round(cl(Y.gauss(tex + skin / 12 - 1, 2.2), 0, 11));
    const hair = pickHair(skin);
    return F.finish(q, { skin, tex: F.TEXTURES[texN], hair, eyes: pickEyes(skin, hair) });
  };
  F.finish = (q, o) => Object.assign(o, {
    style: o.style || pickStyle(q, o.tex), dye: null, beard: q.sex === 'M' && Y.chance(.45) ? Y.pick(F.BEARDS.slice(1)) : 'none',
    brow: Y.int(0, 2), nose: Y.int(0, 3), mouth: Y.int(0, 2), shape: Y.int(0, 2), freckles: o.skin < 10 && Y.chance(.18), glasses: Y.chance(.16), mole: Y.chance(.08), ear: Y.int(0, 1)
  });
  F.child = (q, a, b) => {
    const A = a.look, B = b.look;
    const skin = Math.round(cl((A.skin + B.skin) / 2 + Y.gauss(0, 1.6), 0, F.SKIN_N - 1));
    const ta = F.TEXTURES.indexOf(A.tex), tb = F.TEXTURES.indexOf(B.tex);
    const texN = Math.round(cl(Y.chance(.6) ? (ta + tb) / 2 + Y.gauss(0, 1) : Y.pick([ta, tb]) + Y.int(-1, 1), 0, 11));
    const darkH = h => ['black', 'dark brown', 'brown'].includes(h);
    const hair = darkH(A.hair) && darkH(B.hair) ? Y.pick([A.hair, B.hair]) : Y.chance(.8) ? Y.pick([A.hair, B.hair]) : pickHair(skin);
    const eyes = Y.chance(.85) ? Y.pick([A.eyes, B.eyes]) : pickEyes(skin, hair);
    const o = F.finish(q, { skin, tex: F.TEXTURES[texN], hair, eyes });
    o.nose = Y.pick([A.nose, B.nose]); o.shape = Y.pick([A.shape, B.shape]); o.brow = Y.pick([A.brow, B.brow]);
    return o;
  };
  const parents = (G, q) => Object.keys(q.rels || {}).map(id => G.people[id]).filter(x => x && ['mother', 'father'].includes(q.rels[x.id].t));
  F.get = (G, q, depth = 0) => {
    if (!q) return null; if (q.look) return q.look;
    const ps = depth < 4 ? parents(G, q).filter(x => x.born < q.born) : [];
    if (ps.length === 2) { F.get(G, ps[0], depth + 1); F.get(G, ps[1], depth + 1); q.look = F.child(q, ps[0], ps[1]); }
    else if (ps.length === 1) { const one = F.get(G, ps[0], depth + 1), other = { look: F.random({ sex: 'M', country: q.country }) }; q.look = F.child(q, ps[0], other); void one; }
    else q.look = F.random(q);
    return q.look;
  };
  /* Make sure everyone alive has a look while their parents are still around. */
  L.onYear(96, G => { for (const id in G.people) { const q = G.people[id]; if (q.alive && !q.look) F.get(G, q); } });

  /* What age does to a look: grey hair, thinning, beards growing in. */
  F.hairColor = (q, a) => { const o = q.look; if (o.dye && a >= 12) return F.DYES[o.dye] || F.HAIR[o.hair]; let c = F.HAIR[o.hair] || F.HAIR.brown; const g = cl((a - 42) / 35, 0, 1) * (o.grayRate === undefined ? (o.grayRate = .6 + R() * .8) : o.grayRate); if (g > 0) c = mix(c, '#d9d9d6', cl(g, 0, .95)); return c; };
  F.bald = (q, a) => { if (q.sex !== 'M' || a < 30) return 0; const o = q.look; if (o.baldRate === undefined) o.baldRate = R() < .45 ? R() : 0; return cl((a - 30) / 40 * o.baldRate * 1.6, 0, 1); };

  /* Draw a face. q: person, size in px. */
  F.svg = (G, q, size) => {
    const o = F.get(G, q), a = L.age(q), sk = F.skin(o.skin), skD = shade(sk, .18), hc = F.hairColor(q, a), hD = shade(hc, .3);
    const baby = a < 3, kid = a < 13, old = a >= 62;
    const happy = q.stats ? q.stats.happy : 60, bald = F.bald(q, a);
    const fam = F.family(o.tex), style = baby ? 'baby' : o.style;
    const W = [44, 47, 50][o.shape], cy = 52, top = cy - (baby ? 30 : 34);
    let s = '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" aria-hidden="true">';
    // back hair (long styles)
    const longBack = { 'long straight': 1, bob: .6, 'shoulder waves': .7, 'long waves': 1, 'shoulder curls': .7, 'long curls': 1, braids: 1, locs: 1, shaggy: .5 }[style];
    if (longBack && bald < .6) s += '<path d="M' + (50 - W / 2 - 6) + ' 40 Q50 ' + (top - 8) + ' ' + (50 + W / 2 + 6) + ' 40 L' + (50 + W / 2 + 7) + ' ' + (52 + 34 * longBack) + ' Q50 ' + (60 + 34 * longBack) + ' ' + (50 - W / 2 - 7) + ' ' + (52 + 34 * longBack) + 'Z" fill="' + hc + '"/>';
    if (style === 'braids' || style === 'locs') for (let i = -3; i <= 3; i++) s += '<rect x="' + (50 + i * 7 - 2.5) + '" y="45" width="5" height="' + (38 + Math.abs(i)) + '" rx="2.5" fill="' + (i % 2 ? hD : hc) + '"/>';
    if (style === 'afro' && bald < .5) s += '<circle cx="50" cy="40" r="' + (W / 2 + 15) + '" fill="' + hc + '"/>';
    if (style === 'twist-out' && bald < .5) s += '<ellipse cx="50" cy="38" rx="' + (W / 2 + 11) + '" ry="28" fill="' + hc + '"/>';
    if (style === 'high puff') s += '<circle cx="50" cy="' + (top - 8) + '" r="13" fill="' + hc + '"/>';
    if (style === 'puffs') s += '<circle cx="' + (50 - W / 2 - 2) + '" cy="' + (top + 4) + '" r="10" fill="' + hc + '"/><circle cx="' + (50 + W / 2 + 2) + '" cy="' + (top + 4) + '" r="10" fill="' + hc + '"/>';
    if (style === 'top bun' || style === 'curly bun') s += '<circle cx="50" cy="' + (top - 5) + '" r="9" fill="' + hc + '"/>';
    if (style === 'ponytail' || style === 'curly ponytail') s += '<path d="M' + (50 + W / 2 - 4) + ' 34 q16 10 8 38 q-8 -14 -14 -30Z" fill="' + hc + '"/>';
    // ears, neck, head
    s += '<rect x="42" y="' + (cy + 24) + '" width="16" height="16" fill="' + skD + '"/>';
    s += '<path d="M28 100 Q30 80 50 79 Q70 80 72 100Z" fill="' + (q.prison && q.alive ? '#e07a2e' : old ? '#8b8f9c' : ['#5b7fd1', '#d9655b', '#4ea07a', '#c69a3c', '#8a63c7', '#3f8fb0'][q.id % 6]) + '"/>';
    s += '<ellipse cx="' + (50 - W / 2) + '" cy="' + (cy + 2) + '" rx="5" ry="' + (7 + o.ear) + '" fill="' + skD + '"/><ellipse cx="' + (50 + W / 2) + '" cy="' + (cy + 2) + '" rx="5" ry="' + (7 + o.ear) + '" fill="' + skD + '"/>';
    s += '<ellipse cx="50" cy="' + cy + '" rx="' + W / 2 + '" ry="' + (baby ? 28 : 31 - o.shape) + '" fill="' + sk + '"/>';
    // facial hair under the features
    const beard = !kid && a >= 17 && q.sex === 'M' ? o.beard : 'none', bc = a >= 17 ? F.hairColor(q, a + 4) : hc;
    if (beard === 'stubble') s += '<path d="M' + (50 - W / 2 + 4) + ' ' + (cy + 6) + ' Q50 ' + (cy + 40) + ' ' + (50 + W / 2 - 4) + ' ' + (cy + 6) + ' Q50 ' + (cy + 26) + ' ' + (50 - W / 2 + 4) + ' ' + (cy + 6) + 'Z" fill="' + bc + '" opacity=".28"/>';
    if (beard === 'full beard' || beard === 'short boxed beard') s += '<path d="M' + (50 - W / 2 + 1) + ' ' + (cy + 2) + ' Q50 ' + (cy + (beard === 'full beard' ? 50 : 40)) + ' ' + (50 + W / 2 - 1) + ' ' + (cy + 2) + ' Q50 ' + (cy + 22) + ' ' + (50 - W / 2 + 1) + ' ' + (cy + 2) + 'Z" fill="' + bc + '"/>';
    if (beard === 'chin strap') s += '<path d="M' + (50 - W / 2 + 2) + ' ' + (cy + 2) + ' Q50 ' + (cy + 38) + ' ' + (50 + W / 2 - 2) + ' ' + (cy + 2) + ' Q50 ' + (cy + 32) + ' ' + (50 - W / 2 + 2) + ' ' + (cy + 2) + 'Z" fill="' + bc + '"/>';
    if (beard === 'goatee') s += '<ellipse cx="50" cy="' + (cy + 24) + '" rx="8" ry="6" fill="' + bc + '"/>';
    if (beard === 'soul patch') s += '<rect x="48" y="' + (cy + 21) + '" width="4" height="4" rx="1" fill="' + bc + '"/>';
    // eyes, brows, nose, mouth
    const ey = cy - 2 + (baby ? 4 : 0), ex = baby ? 9 : 10, er = baby ? 3.6 : 3;
    for (const sx of [-1, 1]) {
      s += '<ellipse cx="' + (50 + sx * ex) + '" cy="' + ey + '" rx="' + (er + 1.6) + '" ry="' + (er + .6) + '" fill="#fff"/><circle cx="' + (50 + sx * ex) + '" cy="' + ey + '" r="' + er + '" fill="' + (F.EYES[o.eyes] || '#4a2e1a') + '"/><circle cx="' + (50 + sx * ex + .8) + '" cy="' + (ey - .8) + '" r="1" fill="#fff"/>';
      if (!baby) s += '<path d="M' + (50 + sx * (ex - 4)) + ' ' + (ey - 7 - o.brow * .5) + ' L' + (50 + sx * (ex + 5)) + ' ' + (ey - 8 + (happy < 30 ? (sx < 0 ? -2 : 2) * 0 + 2 : 0)) + '" stroke="' + (a >= 17 ? F.hairColor(q, a + 6) : hc) + '" stroke-width="' + (1.6 + o.brow) + '" stroke-linecap="round"/>';
    }
    if (o.glasses && a >= 8) s += '<g fill="none" stroke="#2b2b33" stroke-width="1.6"><circle cx="' + (50 - ex) + '" cy="' + ey + '" r="6.5"/><circle cx="' + (50 + ex) + '" cy="' + ey + '" r="6.5"/><path d="M' + (50 - ex + 6.5) + ' ' + ey + ' H' + (50 + ex - 6.5) + '"/></g>';
    const nw = [3, 4, 5, 6][o.nose];
    s += '<path d="M50 ' + (ey + 3) + ' Q' + (50 + nw * .5) + ' ' + (ey + 11) + ' ' + (50 + nw * .2) + ' ' + (ey + 12) + ' Q50 ' + (ey + 13) + ' ' + (50 - nw * .6) + ' ' + (ey + 12) + '" fill="none" stroke="' + shade(sk, .3) + '" stroke-width="1.6" stroke-linecap="round"/>';
    if (o.freckles && a >= 4) for (const [fx, fy] of [[-14, 7], [-11, 9], [-16, 10], [14, 7], [11, 9], [16, 10]]) s += '<circle cx="' + (50 + fx) + '" cy="' + (ey + fy) + '" r=".9" fill="' + shade(sk, .35) + '"/>';
    if (o.mole && a >= 10) s += '<circle cx="' + (50 + 13) + '" cy="' + (ey + 14) + '" r="1.1" fill="' + shade(sk, .5) + '"/>';
    const my = cy + 17, mw = [7, 8, 9][o.mouth], curve = happy > 66 ? 5 : happy > 35 ? 2 : -3;
    s += '<path d="M' + (50 - mw) + ' ' + my + ' Q50 ' + (my + curve) + ' ' + (50 + mw) + ' ' + my + '" fill="none" stroke="' + shade(sk, .45) + '" stroke-width="2" stroke-linecap="round"/>';
    if (beard === 'mustache' || beard === 'handlebar mustache' || beard === 'goatee' || beard === 'full beard' || beard === 'short boxed beard') s += '<path d="M' + (50 - mw - 1) + ' ' + (my - 3) + ' Q50 ' + (my - 8) + ' ' + (50 + mw + 1) + ' ' + (my - 3) + (beard === 'handlebar mustache' ? ' q4 -1 5 -5 M' + (50 - mw - 1) + ' ' + (my - 3) + ' q-4 -1 -5 -5' : '') + '" fill="none" stroke="' + bc + '" stroke-width="3.4" stroke-linecap="round"/>';
    if (old) s += '<path d="M' + (50 - ex - 7) + ' ' + (ey + 1) + ' l-3 2 M' + (50 + ex + 7) + ' ' + (ey + 1) + ' l3 2 M' + (50 - 9) + ' ' + (cy - 20) + ' q9 -2 18 0" fill="none" stroke="' + shade(sk, .25) + '" stroke-width="1.1" stroke-linecap="round"/>';
    // front hair
    if (baby) s += '<path d="M42 ' + (top + 4) + ' q8 -8 16 0" fill="none" stroke="' + hc + '" stroke-width="3" stroke-linecap="round"/>';
    else if (bald < .85) {
      const t = top, l = 50 - W / 2, r = 50 + W / 2, op = bald > .4 ? .55 : 1;
      const cap = (depth) => '<path d="M' + (l - 1) + ' ' + (cy - 2) + ' Q' + (l - 2) + ' ' + (t - 2) + ' 50 ' + (t - 4) + ' Q' + (r + 2) + ' ' + (t - 2) + ' ' + (r + 1) + ' ' + (cy - 2) + ' Q' + (r - 3) + ' ' + (t + depth) + ' 50 ' + (t + depth - 2) + ' Q' + (l + 3) + ' ' + (t + depth) + ' ' + (l - 1) + ' ' + (cy - 2) + 'Z" fill="' + hc + '" opacity="' + op + '"/>';
      if (['buzz cut', 'fade'].includes(style)) s += '<path d="M' + (l + 1) + ' ' + (cy - 8) + ' Q50 ' + (t - 4) + ' ' + (r - 1) + ' ' + (cy - 8) + ' Q50 ' + (t + 6) + ' ' + (l + 1) + ' ' + (cy - 8) + 'Z" fill="' + hc + '" opacity="' + (style === 'fade' ? .9 : .7) * op + '"/>';
      else if (style === 'cornrows') { s += cap(10); for (let i = -2; i <= 2; i++) s += '<path d="M' + (50 + i * 7) + ' ' + (t + 9) + ' Q' + (50 + i * 8) + ' ' + (t - 2) + ' ' + (50 + i * 6) + ' ' + (t - 3) + '" stroke="' + hD + '" stroke-width="1.2" fill="none"/>'; }
      else if (fam === 'coily' || fam === 'curly') {
        const tight = F.TEXTURES.indexOf(o.tex) - 6, big = ['short coils', 'twist-out', 'afro', 'shoulder curls', 'long curls', 'curly top'].includes(style) ? 1.25 : 1;
        s += cap(16);
        const n = 13, rx = W / 2 + 1, ry = 32, rr = (fam === 'coily' ? 5.2 : 5.8) * big;
        for (let i = 0; i < n; i++) { const ang = Math.PI * (1.08 + .84 * i / (n - 1)); const x = 50 + Math.cos(ang) * rx, y = cy + Math.sin(ang) * ry + 2; s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + rr.toFixed(1) + '" fill="' + (i % 2 ? hD : hc) + '" opacity="' + op + '"/>'; }
        for (let i = 0; i < 5; i++) s += '<circle cx="' + (50 - 14 + i * 7) + '" cy="' + (t + 2 + (i % 2) * 2) + '" r="' + (rr * .9).toFixed(1) + '" fill="' + (i % 2 ? hc : hD) + '" opacity="' + op + '"/>';
        if (tight >= 3) for (let i = 0; i < 9; i++) s += '<circle cx="' + (l + 6 + i * (W - 12) / 8).toFixed(1) + '" cy="' + (t + 8 + (i % 3)) + '" r="1.1" fill="' + hD + '" opacity=".6"/>';
      }
      else if (style === 'bangs') s += cap(20);
      else if (style === 'side part') s += cap(13) + '<path d="M' + (l + 10) + ' ' + (t + 1) + ' Q' + (l + 18) + ' ' + (t + 14) + ' ' + (r + 1) + ' ' + (t + 12) + '" fill="' + hD + '" opacity=".35"/>';
      else if (style === 'messy crop' || style === 'textured crop' || style === 'shaggy') { s += cap(13); for (let i = 0; i < 5; i++) s += '<path d="M' + (l + 6 + i * 8) + ' ' + (t + 11) + ' l3 -8 l3 8Z" fill="' + hc + '" opacity="' + op + '"/>'; }
      else s += cap(fam === 'wavy' ? 14 : 12);
    }
    if (q.royal && q.alive && !kid) s += '<path d="M38 ' + (top - 2) + ' l3 -10 l5 6 l4 -9 l4 9 l5 -6 l3 10Z" fill="#f2b544" stroke="#b9862a" stroke-width="1"/>';
    return s + '</svg>';
  };

  /* Words for a person's look, for their page. */
  F.describe = (G, q) => {
    const o = F.get(G, q), a = L.age(q), out = [['Skin tone', (o.skin + 1) + ' of ' + F.SKIN_N + ' (light to deep)'], ['Hair texture', o.tex + ' (' + F.family(o.tex) + ')'], ['Hair', (o.dye && a >= 12 ? o.dye + ' dye over ' + o.hair : o.hair) + (a > 50 && !o.dye ? ', going grey' : '') + ', ' + (F.bald(q, a) > .6 ? 'mostly bald' : o.style)], ['Eyes', o.eyes]];
    if (q.sex === 'M' && a >= 17) out.push(['Facial hair', o.beard]);
    if (o.glasses && a >= 8) out.push(['Glasses', 'Yes']);
    return out;
  };

  /* Changes the player can make to their own look. */
  F.restyle = (G, p, style) => { const o = F.get(G, p); o.style = style; return 'I got a ' + style + '. I keep catching my reflection on purpose.'; };
  F.dye = (G, p, dye) => { const o = F.get(G, p); o.dye = dye === 'natural' ? null : dye; return dye === 'natural' ? 'I let my hair go back to its natural ' + o.hair + '.' : 'I dyed my hair ' + dye + '. My grandmother asked if I was okay.'; };
  F.beard = (G, p, b) => { const o = F.get(G, p); o.beard = b; return b === 'none' ? 'I shaved it all off. My face feels cold and honest.' : 'I grew ' + (b === 'stubble' ? 'some stubble' : 'a ' + b) + '.'; };
})(Y);
