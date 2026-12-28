/* A pretend speech recognizer for the listen add-on's tests (headless Chromium has no speech service).
   Put in the page BEFORE the add-on loads:  window.__listenRec = FakeRec  (or null = "this browser has no speech recognition").
   Handle: window.FAKE  { mode: 'ok' | 'refuse' | 'dead', made, starts, stops, live, interim(text), final(text, conf), error(code), end() } */
(() => { const F = window.FAKE = { mode: 'ok', made: 0, starts: 0, stops: 0, live: null, idx: 0, seen: [],
    ev(text, final, conf) { const r = F.live; if (!r || !r.onresult) return false; const res = []; for (let i = 0; i < F.idx; i++) res.push(F.seen[i]); const one = { 0: { transcript: text, confidence: conf === undefined ? .9 : conf }, length: 1, isFinal: !!final }; res.push(one);
      r.onresult({ resultIndex: F.idx, results: res }); if (final) { F.seen[F.idx] = one; F.idx++; } return true; },
    interim(text) { return F.ev(text, false); }, final(text, conf) { return F.ev(text, true, conf); },
    /* a phrase the way Chrome gives it: word by word, then final. Returns the number of updates */
    phrase(text, conf) { const w = text.split(' '); for (let i = 1; i <= w.length; i++) F.interim(w.slice(0, i).join(' ')); F.final(text, conf); return w.length + 1; },
    error(code) { const r = F.live; if (r && r.onerror) r.onerror({ error: code }); }, end() { const r = F.live; F.live = null; if (r && r.onend) r.onend({}); } };
  class FakeRec { constructor() { F.made++; this.continuous = false; this.interimResults = false; this.lang = ''; }
    start() { F.starts++; F.cfg = { continuous: this.continuous, interim: this.interimResults, lang: this.lang }; F.idx = 0; F.seen = [];
      if (F.mode === 'refuse') { Promise.resolve().then(() => { if (this.onerror) this.onerror({ error: 'not-allowed' }); if (this.onend) this.onend({}); }); return; }
      if (F.mode === 'dead') { Promise.resolve().then(() => { if (this.onend) this.onend({}); }); return; }
      F.live = this; Promise.resolve().then(() => { if (F.live === this && this.onstart) this.onstart({}); }); }
    stop() { F.stops++; if (F.live === this) F.end(); } abort() { F.stops++; if (F.live === this) F.live = null; } }
  window.FakeRec = FakeRec; if (window.__listenFake !== false) window.__listenRec = window.__listenNone ? null : FakeRec; })();
