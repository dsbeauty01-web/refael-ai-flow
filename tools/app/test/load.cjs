/* loads a plain browser script of public/app (memory.js, sync.js) in node: const {make} = load('memory.js') */
const fs = require('fs'), path = require('path');
module.exports = function load(name, globals) {
  const code = fs.readFileSync(path.join(__dirname, '../../../public/app', name), 'utf8');
  const module_ = { exports: {} }, g = globals || {};
  new Function('module', ...Object.keys(g), code)(module_, ...Object.values(g));
  return module_.exports;
};
module.exports.storage = function () { return { d: {}, getItem(k) { return k in this.d ? this.d[k] : null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } }; };
