/* Loads the game engine into node, in the same order as index.html, without the interface. */
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function load(opts = {}) {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !/(ui|screens|main)\.js$/.test(f) && !f.startsWith('mods/'));
  const ctx = { console, Math, Date, JSON, setTimeout, btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'), escape, unescape };
  ctx.globalThis = ctx; vm.createContext(ctx);
  for (const f of files.concat(opts.extra || [])) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  return ctx.Y;
};
