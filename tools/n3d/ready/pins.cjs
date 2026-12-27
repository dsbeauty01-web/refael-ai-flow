// Pinned outside libraries: versions, sizes, integrity hashes, and the safety headers for the host.
//   node pins.cjs            check live.html against the local npm copies (exit 1 on any difference)
//   node pins.cjs --write    rewrite the import map (with integrity) in live.html
//   node pins.cjs --cdn      also download every pinned file from the CDN and compare (needs internet)
//   node pins.cjs --list     print the self-hosting list (file, bytes, zipped bytes, hash)
//   node pins.cjs --headers  print the header set for the host, and the same policy as a meta tag
// The policy is NOT written into live.html: Playwright's waitForFunction (used by every robot tool) is blocked by it.
// The tests in this folder send it as a real header instead (lib.cjs), so it is proven on every page.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib'), { execSync } = require('child_process');
const HTML = path.join(__dirname, '../../../public/n3d/' + (process.env.PAGE || 'play.html')), CDN = 'https://cdn.jsdelivr.net/npm/';
const THREE = process.env.THREE_DIR || '/dev/shm/t/package/', MP = process.env.MP_DIR || '/dev/shm/ready-node/package/';
const PKG = [
  { name: 'three@0.188.0', dir: THREE, licence: 'MIT', sri: true, files: ['build/three.module.js', 'build/three.core.js', 'examples/jsm/loaders/GLTFLoader.js', 'examples/jsm/utils/BufferGeometryUtils.js', 'examples/jsm/utils/SkeletonUtils.js', 'examples/jsm/libs/meshopt_decoder.module.js', 'examples/jsm/environments/RoomEnvironment.js'] },
  { name: '@mediapipe/tasks-vision@0.10.14', dir: MP, licence: 'Apache-2.0', sri: ['vision_bundle.mjs'], files: ['vision_bundle.mjs', 'wasm/vision_wasm_internal.js', 'wasm/vision_wasm_internal.wasm', 'wasm/vision_wasm_nosimd_internal.js', 'wasm/vision_wasm_nosimd_internal.wasm'] }
];
const h = (b, a = 'sha384') => a + '-' + crypto.createHash(a).update(b).digest('base64');
const rows = []; for (const p of PKG) for (const f of p.files) { const b = fs.readFileSync(p.dir + f); rows.push({ url: CDN + p.name + '/' + f, pkg: p.name, licence: p.licence, file: f, bytes: b.length, gz: zlib.gzipSync(b, { level: 9 }).length, hash: h(b), sri: p.sri === true || p.sri.includes(f) }); }
const map = { imports: { three: CDN + 'three@0.188.0/build/three.module.js', 'three/addons/': CDN + 'three@0.188.0/examples/jsm/' }, integrity: Object.fromEntries(rows.filter(r => r.sri).map(r => [r.url, r.hash])) }, mapText = JSON.stringify(map);
const csp = (m, header) => ["default-src 'self'", `script-src 'self' https://cdn.jsdelivr.net 'wasm-unsafe-eval' '${h(m, 'sha256')}'`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' data: blob:", "connect-src 'self' data: blob: https://cdn.jsdelivr.net", "worker-src 'self' blob:", "font-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'", ...(header ? ["frame-ancestors 'self'"] : [])].join('; ');
const headers = m => ({ 'Content-Security-Policy': csp(m, true), 'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), bluetooth=(), display-capture=()', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Opener-Policy': 'same-origin', 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' });
const mapNow = () => (fs.readFileSync(HTML, 'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/) || [])[1] || '';
if (require.main !== module) { module.exports = { rows, headers: () => headers(mapNow()), csp, mapNow }; return; }
const arg = process.argv[2] || '';
if (arg === '--list') { let t = 0, z = 0; for (const r of rows) { t += r.bytes; z += r.gz; console.log(`${r.pkg}/${r.file}\t${r.bytes}\t${r.gz}\t${r.licence}\t${r.hash}`); } console.log(`TOTAL\t${t}\t${z}`); process.exit(0); }
let s = fs.readFileSync(HTML, 'utf8'); const RM = /<script type="importmap">([\s\S]*?)<\/script>/, RC = /<meta http-equiv="Content-Security-Policy" content="([^"]*)">/;
if (arg === '--write') {
  s = s.replace(RM, () => `<script type="importmap">${mapText}</script>`);
  fs.writeFileSync(HTML, s); console.log('live.html written');
}
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'BAD  ') + t); };
const m = (s.match(RM) || [])[1] || '', c = (s.match(RC) || [])[1] || '';
say(m === mapText, 'import map in live.html = pinned versions and hashes (' + rows.filter(r => r.sri).length + ' files)');
say(!c || c === csp(m), c ? 'policy meta tag in live.html matches the import map' : 'no policy meta tag in live.html (sent as a header by the host and by the tests)');
if (arg === '--headers') { const H = headers(m); for (const k in H) console.log(k + ': ' + H[k]); console.log('\nAs a meta tag (hosts without headers; then the robot tools need bypassCSP: true):\n<meta http-equiv="Content-Security-Policy" content="' + csp(m) + '">'); }
if (arg === '--cdn') for (const r of rows) { let got = ''; try { got = h(execSync(`curl -s -m 180 "${r.url}"`, { maxBuffer: 1 << 26 })); } catch (e) { } say(got === r.hash, 'CDN bytes = npm bytes  ' + r.pkg + '/' + r.file); }
console.log(bad ? `FAILED ${bad}` : 'PINS OK'); process.exit(bad ? 1 : 0);
