/* small helpers of the account tests: PASS/FAIL lines, a results file, a non-zero exit on any failure */
const fs = require('fs'), path = require('path');
module.exports = function suite(name) {
  const lines = [], t0 = Date.now(); let pass = 0, failed = 0;
  const say = s => { lines.push(s); console.log(s); };
  say('# ' + name + '   ' + new Date().toISOString());
  return {
    section(title) { say('\n## ' + title); },
    note(text) { say('   note: ' + text); },
    check(what, ok, detail) {
      if (ok) { pass++; say('PASS  ' + what); }
      else { failed++; say('FAIL  ' + what + (detail !== undefined ? '\n      got: ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 600) : '')); }
      return !!ok;
    },
    finish(file) {
      say('\n' + (failed ? 'RESULT: FAILED' : 'RESULT: all passed') + '   passed ' + pass + ', failed ' + failed + '   (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)');
      const dir = path.join(__dirname, 'results'); fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, file), lines.join('\n') + '\n');
      return failed ? 1 : 0;
    }
  };
};
