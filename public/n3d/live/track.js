/* [n20, 30 Dec 2026] The page's side of track.worker.js. makeTracker(o) -> { ask(video, t) hands over one picture when the last one is done, take() the newest answer (once), stats }.
   One picture on the way at a time: a slow computer gets fewer pictures a second and never a queue. */
const unflat = f => { if (!f) return null; const a = new Array(f.length / 4); for (let i = 0; i < a.length; i++) a[i] = { x: f[i * 4], y: f[i * 4 + 1], z: f[i * 4 + 2], visibility: f[i * 4 + 3] }; return a; };
export function makeTracker({ bundle, integrity, wasm, model, delegate, small, warm }) {
  return new Promise((ok, no) => { let w; try { w = new Worker(new URL('./track.worker.js', import.meta.url)); } catch (e) { return no(e); } const to = setTimeout(() => { no(new Error('the tracker did not start in 40 s')); w.terminate(); }, 40000);
    let way = 0, fresh = null; const me = { worker: true, delegate, ms: 0, trip: 0, n: 0, max: 0, err: '', close() { w.terminate(); },
      ask(v, t) { if (way && performance.now() - way < 4000) return false; way = performance.now(); const send = f => { if (f) w.postMessage({ frame: f, t }, [f]); else way = 0; };
        try { if (window.VideoFrame && v instanceof HTMLVideoElement) send(new VideoFrame(v, { timestamp: Math.round(t * 1000) })); else createImageBitmap(v).then(send, () => { way = 0; }); } catch (e) { createImageBitmap(v).then(send, () => { way = 0; }); } return true; },
      to(d) { w.postMessage({ to: d }); }, get busy() { return !!way; }, take() { const r = fresh; fresh = null; return r; } };
    w.onerror = e => { clearTimeout(to); no(new Error('tracker thread: ' + (e.message || 'could not load'))); };
    w.onmessage = ev => { const m = ev.data; if (m.ready) { clearTimeout(to); me.delegate = m.delegate; return ok(me); } if (m.fail) { clearTimeout(to); w.terminate(); return no(new Error(m.fail)); } if (m.delegate) { me.delegate = m.delegate; return; } if (m.err) { me.err = m.err; return; }
      me.trip = me.trip * .8 + (performance.now() - way) * .2; way = 0; me.ms = me.ms ? me.ms * .8 + m.ms * .2 : m.ms; me.n++; if (me.n > 2 && m.ms > me.max) me.max = m.ms; fresh = { landmarks: m.k ? [unflat(m.k)] : [], worldLandmarks: m.w ? [unflat(m.w)] : [], t: m.t }; };
    const init = { bundle, integrity, wasm: new URL(wasm, location.href).href, model: new URL(model, location.href).href, delegate, small, warm }; fetch(init.model).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null).then(b => w.postMessage({ init: { ...init, buf: b } }, b ? [b] : [])); /* the 5.6 MB model comes from keep.js: once a visit */ });
}
