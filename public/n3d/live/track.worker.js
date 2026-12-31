/* [n20, 30 Dec 2026] THE BODY TRACKER IN ITS OWN THREAD. Measured on a slowed laptop with software graphics: detectForVideo waits for the graphics card (readPixels) .7 to 2.7 s a picture,
   and while it waited on the page's thread nothing else ran: no microphone sound went out, no tool was answered, no word was heard. Here the page never waits for it.
   In: { init: { bundle, integrity, wasm, model, delegate } } once, then { frame (a picture, handed over), t }.   Out: { ready, delegate } | { fail } | { t, k: 33 x [x, y, z, visibility], w: the same in metres, ms }.
   A classic worker on purpose: the tracker's own loader needs importScripts. */
let lm = null, cfg = null, mp = null, fs = null, last = 0, sum = 0, n = 0, tried = false;
const opt = d => ({ baseOptions: { ...(cfg.buf ? { modelAssetBuffer: new Uint8Array(cfg.buf.slice(0)) } : { modelAssetPath: cfg.model }), delegate: d }, runningMode: 'VIDEO', numPoses: 1 });
const quiet = () => { const e = console.error; console.error = (...a) => { if (!/^(?:INFO|[IW]\d{4} )/.test(String(a[0]))) e.apply(console, a); }; };
async function init(c) {
  cfg = c; quiet(); const r = await fetch(c.bundle, { integrity: c.integrity, mode: 'cors' }), u = URL.createObjectURL(new Blob([await r.text()], { type: 'text/javascript' })); mp = await import(u); URL.revokeObjectURL(u);
  fs = await mp.FilesetResolver.forVisionTasks(c.wasm); let d = c.delegate; try { lm = await mp.PoseLandmarker.createFromOptions(fs, opt(d)); } catch (e) { d = 'CPU'; lm = await mp.PoseLandmarker.createFromOptions(fs, opt(d)); } cfg.delegate = d;
  if (cfg.warm) try { const b = await (await fetch(cfg.warm)).blob(), im = await createImageBitmap(b); for (let i = 0; i < 4; i++) lm.detectForVideo(im, last += 50); im.close(); } catch (e) { } else   /* [n38] page key trk: warm it up with a drawn person: only then is the second half of the tracker (the body, not only "is somebody there") built before the show */
  try { const cv = new OffscreenCanvas(320, 240); cv.getContext('2d').fillRect(0, 0, 320, 240); lm.detectForVideo(cv, ++last); } catch (e) { }   /* the first picture builds everything: not in the middle of a talk */
  postMessage({ ready: true, delegate: d });
}
/* [n38] page key trk.small: the tracker looks at 256 x 256 points anyway, so it gets a small picture: less to send, less to read back from the card */
let sc = null, sg = null; const shrink = f => { const w = f.displayWidth || f.width, h = f.displayHeight || f.height, k = Math.min(1, cfg.small / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k); if (k > .95) return f; if (!sc || sc.width !== W || sc.height !== H) { sc = new OffscreenCanvas(W, H); sg = sc.getContext('2d', { willReadFrequently: true }); } sg.drawImage(f, 0, 0, W, H); return sc; };
const flat = (a, v) => { const f = new Float32Array(a.length * 4); a.forEach((p, i) => { f[i * 4] = p.x; f[i * 4 + 1] = p.y; f[i * 4 + 2] = p.z; f[i * 4 + 3] = p.visibility ?? v; }); return f; };
onmessage = async ev => { const m = ev.data; if (m.init) return init(m.init).catch(e => postMessage({ fail: String(e && e.message || e) })); if (m.to) return to(m.to); /* [n39] */ if (!m.frame) return;
  const t0 = performance.now(); let k = null, w = null; try { if (lm) { last = Math.max(last + 1, Math.round(m.t)); const r = lm.detectForVideo(cfg.small ? shrink(m.frame) : m.frame, last); if (r.landmarks && r.landmarks[0]) { k = flat(r.landmarks[0], 1); w = r.worldLandmarks && r.worldLandmarks[0] ? flat(r.worldLandmarks[0], 1) : null; } } } catch (e) { postMessage({ err: String(e && e.message || e).slice(0, 120) }); } finally { if (m.frame.close) m.frame.close(); }
  const ms = performance.now() - t0; postMessage({ t: m.t, k, w, ms: Math.round(ms) }, [k && k.buffer, w && w.buffer].filter(Boolean));
  /* a graphics card that answers slowly (over 110 ms a picture, 8 pictures) also slows her drawing: the processor does it instead, once */
  sum += ms; if (++n === 8) { const av = sum / 8; if (av > 110 && cfg.delegate === 'GPU' && !tried) { tried = true; try { const l2 = await mp.PoseLandmarker.createFromOptions(fs, opt('CPU')); lm.close(); lm = l2; cfg.delegate = 'CPU'; postMessage({ delegate: 'CPU', was: Math.round(av) }); } catch (e) { } } sum = n = 0; } };
/* [n39] the page wants the graphics card for itself: the tracker goes to the processor, once */
async function to(d) { if (!mp || !cfg || cfg.delegate === d) return; try { const l2 = await mp.PoseLandmarker.createFromOptions(fs, opt(d)), o = lm; lm = l2; tried = true; cfg.delegate = d; o.close(); postMessage({ delegate: d }); } catch (e) { postMessage({ err: 'could not move: ' + String(e && e.message || e).slice(0, 80) }); } }
