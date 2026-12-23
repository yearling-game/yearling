/* Writes docs/REFERENCE.md: every id a mod can use. node tools/reference.js */
const Y = require('./load')(); const fs = require('fs'), path = require('path');
let s = '# Reference\n\nEvery id in the base game, for use in mods. Made by `node tools/reference.js`.\n';
for (const k of Y.KINDS) { const ids = Object.keys(Y.data[k]).sort(); if (!ids.length || k === 'events') continue; s += '\n## ' + k + ' (' + ids.length + ')\n\n' + ids.map(id => '`' + id + '`' + (Y.data[k][id].name ? ' ' + Y.data[k][id].name : '')).join(', ') + '\n'; }
s += '\n## events (' + Object.keys(Y.data.events).length + ')\n\nSee the files in `data/` whose names start with `events-`. Ids start with a prefix by file: `k_` kids, `t_` teens, `a_` adults, `l_` love, `o_` old age, `p_` prison, `f_` fame and careers.\n';
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'REFERENCE.md'), s); console.log('wrote docs/REFERENCE.md');
