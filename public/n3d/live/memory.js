/* SAVED PLAY ON THE DEVICE (31 Dec 2026, lane n40 MAGIC). One small door for everything Nova and her friends remember about a child's play.
   Plan: tools/n3d/arrive/PLAN-MAGIC.md part 9. Skill: arrival-and-comeback part 5 ("saved play lives on the device, behind one small interface, so an account can sync it later").

   WHERE: localStorage["nova.memory.v1"] (the demo page keeps its own: "nova.memory.demo"). NOTHING IS SENT. No name, no picture, no sound, no birthday.
   A browser that forbids saving (private mode): everything works for this visit, nothing is remembered, nothing throws.

   USE:  import { MEM } from './memory.js'        (from live/mods: '../memory.js'; a page script may also use window.NovaMemory once any add-on has loaded it)
     MEM.get(key, fallback)          one small value of your own (plain JSON)
     MEM.set(key, value)
     MEM.sessions()                  the last 30 visits, oldest first: [{ t, game, who, min, done, left, won, facts, said, stars, again }]
     MEM.last(game?)                 the newest FINISHED-or-left visit before the one that runs now (of one game, or of any)
     MEM.begin({ game, who })        a visit starts; gives back the visit's own object
     MEM.note(patch)                 facts counted so far (saved at once: leaving in the middle loses nothing)
     MEM.end(patch)                  the visit ended with its ending
     MEM.promise()                   the open promise { kind, id, text, game, t } or null
     MEM.promise({ kind, id, text }) she makes one. Only one is open at a time: a new one takes the place of the old
     MEM.keep()                      she kept it: the promise closes and moves to MEM.get('kept')
     MEM.stickers()                  ids the child has, in the order they came
     MEM.stick(id)                   add one (true = it is new). A sticker is never taken away
     MEM.game(name)                  what is remembered about ONE game (lane n47 ENDINGS, mods/ends.js): { n, last, best, hist, have, prom, shelf, ... } or null
     MEM.game(name, record)          save it (the whole record of that game)
     MEM.stat(name, n = 1)           add to a counter (what is measured: plan part 10); MEM.stats() = all counters
     MEM.dump()                      everything as one plain object   <- the APP job (lane n42) syncs with these three
     MEM.load(obj)                   put such an object back (newer visits win, stickers are joined, nothing is lost)
     MEM.onChange(fn)                fn(dump) after every save
     MEM.forget()                    wipe it (the grown-up card has the button)
   Shape, version 1: { v: 1, first: ms, sessions: [], promise: null, kept: [], stickers: [], stats: {}, kv: {}, games: {} } (games: added 31 Dec 2026, may be missing in older saves). A newer version must still read this one. */
const KEYS = { real: 'nova.memory.v1', demo: 'nova.memory.demo' }, MAX = 30, DAY = 864e5;
const fresh = () => ({ v: 1, first: 0, sessions: [], promise: null, kept: [], stickers: [], stats: {}, kv: {}, games: {} });
const ok = d => d && d.v === 1 && Array.isArray(d.sessions) && Array.isArray(d.stickers);
function make(key) {
  let D = null, cur = null, ram = false; const subs = [];
  const read = () => { if (D) return D; try { const d = JSON.parse(localStorage.getItem(key)); D = ok(d) ? Object.assign(fresh(), d) : fresh(); } catch (e) { D = fresh(); ram = true; } return D; };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(D)); } catch (e) { ram = true; } for (const f of subs) { try { f(M.dump()); } catch (e) { } } };
  const M = {
    key, get ram() { read(); return ram; },
    get(k, fb = null) { const d = read(); return k in d.kv ? d.kv[k] : fb; },
    set(k, v) { read().kv[k] = v; save(); },
    sessions() { return read().sessions.slice(); },
    last(game) { const s = read().sessions; for (let i = s.length - 1; i >= 0; i--) if (s[i] !== cur && (!game || s[i].game === game)) return s[i]; return null; },
    /* days since the visit before this one (null = first visit) */
    daysAway(now = Date.now()) { const l = M.last(); return l ? (now - l.t) / DAY : null; },
    begin(o = {}) { const d = read(), now = Date.now(); if (!d.first) d.first = now; cur = { t: now, game: o.game || '', who: o.who || 'nova', min: 0, done: false, left: false, won: false, facts: {}, said: '', stars: 0, again: false }; d.sessions.push(cur); while (d.sessions.length > MAX) d.sessions.shift(); save(); return cur; },
    get now() { return cur; },
    note(p = {}) { if (!cur) return null; const f = p.facts; Object.assign(cur, p, f ? { facts: Object.assign(cur.facts, f) } : {}); save(); return cur; },
    end(p = {}) { if (!cur) return null; M.note(Object.assign({ done: true }, p)); const c = cur; cur = null; return c; },
    promise(p) { const d = read(); if (p === undefined) return d.promise; d.promise = p ? { kind: String(p.kind || ''), id: String(p.id || ''), text: String(p.text || ''), game: String(p.game || ''), t: Date.now() } : null; save(); return d.promise; },
    keep() { const d = read(), p = d.promise; if (!p) return null; d.promise = null; d.kept.push(Object.assign({ kept: Date.now() }, p)); while (d.kept.length > MAX) d.kept.shift(); save(); return p; },
    kept() { return read().kept.slice(); },
    stickers() { return read().stickers.slice(); },
    stick(id) { const d = read(); if (!id || d.stickers.includes(id)) return false; d.stickers.push(id); save(); return true; },
    game(n, rec) { const d = read(); d.games = d.games || {}; if (rec === undefined) return d.games[n] ? JSON.parse(JSON.stringify(d.games[n])) : null; d.games[n] = JSON.parse(JSON.stringify(rec)); save(); return rec; },
    stat(n, k = 1) { const s = read().stats; s[n] = (s[n] || 0) + k; save(); return s[n]; },
    stats() { return Object.assign({}, read().stats); },
    /* minutes played on this calendar day (the session cap of the ending) */
    minutesToday(now = Date.now()) { const a = new Date(now).toDateString(); return read().sessions.reduce((m, s) => m + (new Date(s.t).toDateString() === a ? s.min || 0 : 0), 0); },
    dump() { return JSON.parse(JSON.stringify(read())); },
    load(o) { if (!ok(o)) return false; const d = read(), seen = new Set(d.sessions.map(s => s.t)); for (const s of o.sessions) if (!seen.has(s.t)) d.sessions.push(s); d.sessions.sort((a, b) => a.t - b.t); while (d.sessions.length > MAX) d.sessions.shift();
      for (const s of o.stickers) if (!d.stickers.includes(s)) d.stickers.push(s); if (o.first && (!d.first || o.first < d.first)) d.first = o.first; if (o.promise && (!d.promise || o.promise.t > d.promise.t)) d.promise = o.promise;
      const k = new Set(d.kept.map(x => x.t)); for (const x of o.kept || []) if (!k.has(x.t)) d.kept.push(x); for (const n in o.stats || {}) d.stats[n] = Math.max(d.stats[n] || 0, o.stats[n]); Object.assign(d.kv, o.kv || {}); d.games = d.games || {}; for (const g in o.games || {}) if (!d.games[g] || (o.games[g].n || 0) > (d.games[g].n || 0)) d.games[g] = o.games[g]; save(); return true; },
    onChange(f) { subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; },
    forget() { D = fresh(); cur = null; try { localStorage.removeItem(key); } catch (e) { } for (const f of subs) { try { f(M.dump()); } catch (e) { } } }
  }; return M;
}
/* the demo page (play.html?c=magic-demo...) never touches real play */
const isDemo = () => { try { return /[?&]c=magic-demo/.test(location.search); } catch (e) { return false; } };
export const memory = make, MEM = make(isDemo() ? KEYS.demo : KEYS.real);
try { window.NovaMemory = MEM; } catch (e) { }
