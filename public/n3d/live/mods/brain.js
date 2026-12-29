/* Nova's live brain (add-on part, 2026-12-27). A page switches it on with "mods": ["brain"] and sets it up in "brain": {...}.
   What it does: live voice both ways over the ElevenLabs Agents WebSocket, lips from the letter timings, barge-in, a state badge,
   game facts to the agent, client tools, time caps, memory on this device, and an honest fallback to the recorded lines.
   The three laws (skill voice-first-avatar): the voice service is the ONE boss of turn-taking (the page never cancels her answer;
   it only obeys the service's own `interruption`), the script lives in her prompt (the page sends facts and tagged stage notes
   through ONE queue, only when nobody is speaking), and the lips are a sink (they follow the audio clock, they decide nothing).
   Protocol checked against the ElevenLabs docs and @elevenlabs/types 0.34.0 on 2026-12-27 (tools/n3d/brain/README.md).
   Log tags: [VOICE] socket, mic, sound · [SCRIPT] notes, cues, tools, caps · [LIPS] mouth · [MEM] memory. */
const MEM_KEY = 'nova.brain.v1', OK_KEY = 'nova.voice.ok', OK2_KEY = 'nova.voice.ok2' /* [n19] yes to the longer note: with the fallback to the browser's speech service in it */, DEV_KEY = 'nova.voice.dev', CARRY_KEY = 'nova.live.v1', CARRY_MIN = 10, NO_KEY = 'nova.voice.no';   /* [n7] CARRY: a note in this TAB only (sessionStorage) that live voice was on at the door when a game was opened: { live, t, name, game, page }. [CLI-FILL] 10 minutes: long enough to read the start screen, short enough that a tab left open does not start a paid talk later */
/* the child's voice may go to ElevenLabs only (this is what the grown-up is told); any other address is refused, except this computer in tests */
const LOCAL = /^(localhost|127\.0\.0\.1)$/, okSock = (u, local) => { try { const x = new URL(u); return (x.protocol === 'wss:' && /(^|\.)elevenlabs\.io$/.test(x.hostname)) || (local && /^wss?:$/.test(x.protocol) && LOCAL.test(x.hostname)); } catch (e) { return false; } };

/* ---------- memory: on this device only. Fields (and nothing else): first name, visits, best moments, last game, favourite move ---------- */
const blank = () => ({ v: 1, name: '', visits: 0, lastGame: '', favouriteMove: '', best: [] });
const NOT_NAME = new Set(['nova', 'yes', 'yeah', 'no', 'hi', 'hello', 'hey', 'ok', 'okay', 'um', 'uh', 'what', 'me', 'my', 'name', 'is', 'im', 'i', 'the', 'it', 'you', 'unknown', 'superstar']);
export const cleanName = s => { const w = (String(s || '').trim().split(/\s+/)[0] || '').replace(/[^\p{L}'-]/gu, '').slice(0, 16); return w.length < 2 || NOT_NAME.has(w.toLowerCase()) ? '' : w[0].toUpperCase() + w.slice(1).toLowerCase(); };
const risky = s => /\d{4,}|@|https?:|www\.|\.(com|net|org|io)\b/i.test(s);   /* phone numbers, mail, links: never kept */
export const cleanFact = s => risky(String(s || '')) ? '' : String(s || '').replace(/[^\p{L}\p{N} ,.'!-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 60);
export function loadMem() { try { const m = JSON.parse(localStorage.getItem(MEM_KEY)); if (m && m.v === 1) return { v: 1, name: cleanName(m.name), visits: Math.max(0, Math.min(9999, m.visits | 0)), lastGame: cleanFact(m.lastGame), favouriteMove: cleanFact(m.favouriteMove).slice(0, 24), best: (Array.isArray(m.best) ? m.best : []).map(cleanFact).filter(Boolean).slice(0, 5) }; } catch (e) { } return blank(); }

/* ---------- letters to mouth shapes. The engine speaks Rhubarb's shapes (A closed lips, B teeth, C open, D wide, E round, F pucker,
   G lip on teeth, H tongue up, X rest), the same ones tools/n3d/voice/pack.py made for the recorded lines.
   [CLI-FILL] the letter table: ElevenLabs sends letters, not sounds, and no spec exists for this step. ---------- */
const LET = { a: 'D', e: 'C', i: 'C', o: 'E', u: 'F', w: 'F', q: 'F', y: 'B', m: 'A', b: 'A', p: 'A', f: 'G', v: 'G', l: 'H', r: 'E' }, VOW = 'aeiou';
const isL = c => !!c && /\p{L}/u.test(c);
export function lettersToCues(chars, starts, durs, t0, out = []) {
  let vow = false, skip = false; const put = (t, s) => { const l = out[out.length - 1]; if (l && l[1] === s) return; if (l && t - l[0] < .04 && s !== 'A' && s !== 'X') return; out.push([t, s]); };
  for (let i = 0; i < chars.length; i++) {
    const raw = chars[i] || '', c = raw.toLowerCase(), n = (chars[i + 1] || '').toLowerCase(), t = t0 + (starts[i] || 0) / 1000;
    if (skip) { skip = false; if (isL(c)) continue; }
    if (isL(c)) {
      const two = c + n; let s = LET[c] || 'B';
      if (two === 'oo' || two === 'ou' || two === 'ow') { s = 'F'; skip = true; } else if (two === 'ee') { s = 'B'; skip = true; } else if (two === 'ea') { s = 'C'; skip = true; } else if (two === 'ph') { s = 'G'; skip = true; } else if (two === 'th' || two === 'sh' || two === 'ch') { s = 'B'; skip = true; }
      else if (c === 'e' && vow && !isL(n)) { vow = false; continue; }          /* the quiet e at the end of "dance" */
      if (VOW.includes(c)) vow = true; put(t, s);
    } else if (/\d/.test(c)) put(t, 'C');
    else { vow = false; if (/[.,!?;:…—]/.test(c) || (durs[i] || 0) >= 100) put(t, 'X'); }   /* short gaps between words keep the mouth going */
  }
  return out;
}
/* no letters in a chunk: a light mouth from the loudness of her own voice, so she never talks with a shut mouth */
export function loudToCues(f, rate, t0, out = []) { const w = Math.round(rate * .06); for (let i = 0; i + w <= f.length; i += w) { let e = 0; for (let k = i; k < i + w; k++) e += f[k] * f[k]; const r = Math.sqrt(e / w), s = r < .015 ? 'X' : r < .05 ? 'B' : r < .12 ? 'C' : 'D', l = out[out.length - 1]; if (!l || l[1] !== s) out.push([t0 + i / rate, s]); } return out; }

const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 4096) s += String.fromCharCode.apply(null, u8.subarray(i, i + 4096)); return btoa(s); };
const unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const pcmRate = f => { const m = /^pcm_(\d+)$/.exec(f || ''); return m ? +m[1] : 0; };
const WORKLET = `class P extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0;}process(i){const c=i[0]&&i[0][0];if(c)for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===2048){this.port.postMessage(this.b.slice(0));this.n=0;}}return true;}}registerProcessor('nova-mic',P);`;
const CSS = `#bb{position:fixed;left:12px;bottom:max(30px,calc(env(safe-area-inset-bottom) + 24px));display:flex;align-items:center;gap:8px;padding:9px 15px 9px 11px;border-radius:999px;background:#fffffff2;color:#34205f;font-weight:800;font-size:17px;line-height:1;box-shadow:0 3px 0 #34205f40;z-index:5}
#bb i{width:13px;height:13px;border-radius:50%;background:#8f86b8;flex:none}#bb[data-s=Talking] i{background:#19a35b}#bb[data-s=Listening] i{background:#ff5c8a}#bb[data-s=Thinking] i{background:#ffb020}#bb[data-s=Watching] i{background:#4b8bff}
#bb u{display:block;width:74px;height:12px;border-radius:9px;background:#e3dcf5;overflow:hidden;text-decoration:none;flex:none}#bb u b{display:block;height:100%;width:100%;transform-origin:0 50%;transform:scaleX(0);transition:transform .08s linear;background:#19a35b;border-radius:9px}#bb.hear{background:#d9ffe9}#bb.hear i{background:#19a35b!important}
@media (prefers-reduced-motion:no-preference){#bb[data-s=Talking] i,#bb[data-s=Listening] i{animation:bbp .6s ease-in-out infinite alternate}#bb[data-s=Thinking] i{animation:bbp 1s ease-in-out infinite alternate}}@keyframes bbp{to{transform:scale(1.45);opacity:.7}}
#bx{position:fixed;left:8px;right:8px;top:max(8px,env(safe-area-inset-top));background:#c8102e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;border-radius:12px;text-align:center;z-index:9;box-shadow:0 3px 0 #0003}#bx.info{background:#34205f}
#bcap,#bkid{position:fixed;left:50%;transform:translateX(-50%);max-width:88vw;width:max-content;font-weight:700;text-align:center;border-radius:20px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:4}
#bcap{top:max(18px,env(safe-area-inset-top));background:#fff;color:#34205f;font-size:clamp(18px,5vw,26px);line-height:1.2;padding:10px 18px}#bkid{bottom:max(84px,calc(env(safe-area-inset-bottom) + 78px));background:#34205ff2;color:#fff;font-weight:800;font-size:clamp(22px,6.6vw,34px);line-height:1.15;padding:9px 18px;z-index:6}#bkid[data-f="0"]{background:#19804af2}
#bmic{position:fixed;left:50%;transform:translateX(-50%);bottom:max(84px,calc(env(safe-area-inset-bottom) + 78px));width:min(92vw,430px);background:#fff;color:#34205f;border:4px solid #ffb020;border-radius:20px;padding:12px 14px;font-weight:700;font-size:18px;line-height:1.25;text-align:center;z-index:8}#bmic button[hidden]{display:none!important}#bmic button{display:block;width:100%;margin-top:9px;border:0;border-radius:999px;padding:13px;background:#ffd23f;color:#34205f;font-weight:800;font-size:18px;line-height:1.1;font-family:inherit;cursor:pointer}
#bwake{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,420px);border:5px solid #fff;border-radius:28px;padding:30px 18px;background:#ffd23f;color:#34205f;font-weight:800;font-size:clamp(26px,7.5vw,36px);line-height:1.15;font-family:inherit;cursor:pointer;z-index:15;box-shadow:0 8px 0 #34205f66}
#bx button{display:inline-block;margin:6px 0 0 8px;border:0;border-radius:999px;padding:9px 18px;background:#fff;color:#34205f;font-weight:800;font-size:15px;line-height:1.1;font-family:inherit;cursor:pointer}
body.blive #dheard,body.blive #cmic,body.blive #cst{display:none!important}body.chat.blive #bb{display:flex!important}#cbar #bb{position:static;padding:8px 12px 8px 10px;font-size:15px;pointer-events:none}#cbar #bb u{width:56px}body.door.blive #bkid{display:block}body.door #bkid,body.door #bmic{bottom:calc(var(--dp,220px) + 10px)}
@media (min-aspect-ratio:1/1){body.door #bkid,body.door #bmic{left:38%;bottom:26px;max-width:min(44vw,620px)}}
body.bxon #bcap,body.bxon #say{top:calc(max(8px,env(safe-area-inset-top)) + 74px)}
#bbye{position:fixed;right:12px;bottom:max(30px,calc(env(safe-area-inset-bottom) + 24px));border:0;border-radius:999px;padding:11px 18px;background:#fffffff2;color:#34205f;font-weight:800;font-size:16px;line-height:1;font-family:inherit;cursor:pointer;box-shadow:0 3px 0 #34205f40;z-index:6}
#bok{position:fixed;inset:0;background:#1c1238e6;display:flex;align-items:center;justify-content:center;padding:22px;z-index:20}#bok div{background:#fff;color:#34205f;border-radius:22px;padding:22px;max-width:420px;font:600 16px/1.4 system-ui,sans-serif}#bok h2{margin:0 0 8px;font-weight:800;font-size:22px;line-height:1.1}#bok p{margin:0}
#bok button,#btap{display:block;width:100%;margin-top:12px;border:0;border-radius:999px;padding:15px 18px;font-weight:800;font-size:17px;line-height:1.1;font-family:inherit;cursor:pointer;background:#ffd23f;color:#34205f}#bok button.s{background:#ece8f7}
#go #bfg{min-width:0;width:auto;margin:0;border:0;background:none;color:#fff;font:600 13px/1 system-ui,sans-serif;text-decoration:underline;padding:8px;cursor:pointer}#btap{position:fixed;left:50%;bottom:max(34px,env(safe-area-inset-bottom));transform:translateX(-50%);width:auto;z-index:6}
#boff{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(max(34px,env(safe-area-inset-bottom)) + 128px);width:max-content;max-width:94vw;background:#34205fd9;color:#fff;font:600 12px/1.3 system-ui,sans-serif;padding:6px 12px;border-radius:999px;text-align:center}
#bb:focus-visible,#bbye:focus-visible,#bok button:focus-visible,#bfg:focus-visible{outline:4px solid #ffd23f}`;

export async function make(API) {
  const $ = API.$, CF = API.CFG.brain || {}, DEBUG = API.Q.has('brainlog'), local = LOCAL.test(location.hostname);
  const hasAddr = !!(CF.agentId || CF.signedUrl || CF.ws || (local && API.Q.get('brainws'))), DOOR = CF.page === 'door', INGAME = !!API.game || CF.page === 'game',   /* [n7] a show page that is a game without a game file (Freeze, Energy) says "page": "game" */ GP = INGAME || DOOR,   /* DOOR: the door add-on runs this page's script; the brain is its live voice and steps out the same way as on a game page */ GAMES = DOOR ? ((API.CFG.door || {}).games || []).filter(g => g && g.id && g.label) : [], say1 = (n, d) => API.fire(n, d), GD = () => window.NovaGuard || null;   /* GP: a page whose own game runs the show */
  /* [n7] CARRY-OVER. A game page with "brain": {"carry": true} has live voice ONLY when this tab came from the door with live voice on (the grown-up said yes there, in this visit).
     Opened any other way the add-on is not there at all: no line, no badge, no button, no memory, no timers, no listeners. */
  const readCarry = () => { try { const o = JSON.parse(sessionStorage.getItem(CARRY_KEY)), age = Date.now() - (o && o.t); if (o && o.live === true && age >= 0 && age < CARRY_MIN * 60000 && (!o.page || o.page === API.Q.get('c'))) return { name: cleanName(o.name), game: cleanFact(o.game).slice(0, 24), t: o.t, back: o.back === true, n: o.n | 0 }; } catch (e) { } return null; };
  const CARRY = CF.carry && hasAddr && !API.MUTE && !API.FILM && !API.BOT ? readCarry() : null;
  /* [n13] THE WAY BACK. A game that had live voice leaves the same note for the live door (back: true): "Play another game" returns to a door that is live again, knows the name and the game
     just played, does not greet from zero, does not ask the name and does not ask the grown-up again. Any other way to open the door: no note, the door as always. */
  const RET = (o => o && o.back ? o : null)(DOOR && hasAddr && !API.MUTE && !API.FILM && !API.BOT ? readCarry() : null), SAME = CARRY || RET;
  /* [n18, 29 Dec] THE GAME OPENED DIRECTLY ("brain": {"direct": true}): the same Nova by every way in. The one-tap grown-up note of home-talk comes on the game's own start; yes = live voice on this page, from the name
     question on; no, or no talk to be had (the daily limit) = the recorded voice. The page says her words of the start in "hello": { ask, known, named, today } ({name} is filled in here). */
  const D0 = (window.DOOR && window.DOOR.mem) || {}, OTHER = D0.at && Date.now() - D0.at < 30000 && D0.door !== 'home-talk';   /* he came a moment ago from a door with the recorded voice: no question here */
  const DIRECT = !!(CF.direct && !CARRY && !OTHER && hasAddr && !API.MUTE && !API.FILM && !API.BOT), HI = CF.hello || null, hi = (k, n) => String(HI[k] || '').replace(/\{name\}/g, n || '');
  if (CF.carry && !CARRY && !DIRECT) { window.__brain = { off: true, carry: false, cfg: {}, S: { mode: 'off' }, logs: [] }; return {}; }
  /* Not set up, and the page has no talk of its own to fall back to (a game page): the brain stays out completely. The page is the same as without
     the add-on, plus ONE line for grown-ups on the start screen. No badge, no button, no memory, no timers, no listeners. */
  if (!hasAddr && !Object.keys(CF.fallback || {}).length) {
    if ($('go')) { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); const d = document.createElement('div'); d.id = 'boff'; d.textContent = CF.offText || 'Grown-ups: live voice is off. Nova uses her recorded lines.'; $('go').appendChild(d); }
    window.__brain = { off: true, cfg: {}, S: { mode: 'off' }, logs: [] }; return {};
  }
  /* every number: where it comes from */
  const cfg = {
    agentId: '', signedUrl: '', ws: '',     /* one of them: public agent id · our own address that answers {"signed_url": ...} · a full socket address (tests) */
    consent: true,                         /* a grown-up says yes once before the microphone opens */
    cue: true,                             /* she may react aloud to a game fact when nobody is speaking (false = facts stay background notes) */
    lead: .12,                             /* playout buffer, s: skill voice-first-avatar "120 ms playout buffer" */
    gap: 6,                                /* [CLI-FILL] s between two in-game reactions: between "one line per gap" (performance-feedback-ai) and ">= 8 s" (nova-smart-reactions) */
    cueLife: 5,                            /* [CLI-FILL] s: a game fact older than this is no longer "what you JUST did"; it stays a background note */
    rowMarks: [4, 8],                      /* clean lifts in a row worth a line: 4 = the brief's example "4 clean knee lifts in a row"; 8 [CLI-FILL] */
    streakMarks: [3, 5, 10],               /* novapython CLAUDE.md reaction tiers: "milestone streaks 3/5/10" */
    moveWait: 8,                           /* [CLI-FILL] s she waits for a camera move before saying what she saw */
    shotTalk: '', shotWide: '',            /* names of two camera shots in the page json: close for talk, wide for a move game or a cheer (skill lexi-ux-patterns, pattern 1) */
    fallback: {}, gameName: '', ...CF,
    caps: { session: 300, silence: 15, nudges: 3,  /* owner's locked rules: hard cap 5 min, silent 15 s = nudge, 3 nudges = goodbye */
      bye: 280,                            /* [CLI-FILL] the goodbye starts 20 s before the hard cap so it is never cut */
      hidden: 20,                          /* [CLI-FILL] s with the page hidden before the session closes (microphone stops at once) */
      ...(CF.caps || {}) }
  };
  cfg.caps.session = Math.min(300, +cfg.caps.session || 300); cfg.caps.bye = Math.min(+cfg.caps.bye || 280, cfg.caps.session - 5);   /* the page json can make a visit shorter, never longer than the owner's 5 minutes */
  const logs = [], L = (tag, msg, d) => { const e = [+(performance.now() / 1000).toFixed(3), tag, msg, d]; logs.push(e); if (logs.length > 800) logs.shift(); if (DEBUG) console.log('[' + tag + '] ' + msg, d === undefined ? '' : JSON.stringify(d)); };
  const now = () => performance.now() / 1000;
  /* [n7] for the log add-on: small facts only, never a key, a signed address or sound. k = voice.socket | voice.mode | voice.tool | voice.clock | voice.cue | voice.error | voice.note */
  const LG = (k, d) => say1('log', { k, ...(d || {}) });
  let M = loadMem();
  const saveMem = () => { if (!S.tLive) return;   /* nothing is written before live voice was really on in this visit */ try { localStorage.setItem(MEM_KEY, JSON.stringify(M)); } catch (e) { L('MEM', 'cannot save', String(e)); } };
  const moment = s => { s = cleanFact(s); if (!s) return; M.best = [s, ...M.best.filter(x => x !== s)].slice(0, 5); saveMem(); L('MEM', 'moment', s); };
  const forget = () => { try { localStorage.removeItem(MEM_KEY); localStorage.removeItem(OK_KEY); localStorage.removeItem(OK2_KEY); localStorage.removeItem(DEV_KEY); } catch (e) { } M = blank(); L('MEM', 'forgot'); if (ui.fg) ui.fg.hidden = true; };
  const theGame = g => /^wave$/i.test(g) ? 'the Wave' : g || 'your game', backLine = () => { const n = M.name, g = theGame(RET.game); return n ? [`You're back, ${n}! That was ${g}! Which game next?`, `Back from ${g}, ${n}! Which one now?`, `Hey again, ${n}! What do we play after ${g}?`][RET.n % 3] : [`You're back from ${g}! Which game next?`, `Back from ${g}! Which one now?`, `Hey again! What do we play after ${g}?`][RET.n % 3]; };   /* [n13] */
  const helloLine = () => HI && INGAME ? (M.name ? hi('known', M.name) : noName() ? hi('today') : hi('ask')) : RET ? backLine() : CARRY ? (M.name ? `I'm with you, ${M.name}! Let's go!` : "I'm with you! Let's go!")   /* [n7] in a game opened from the live door: no greeting, no name question, six words */ : !M.name ? "Hi! I'm Nova, your dance teacher! What's your name?"   /* [n7] the milestone hello (owner, 28 Dec) */ : DOOR ? `Yo, ${M.name}! You're back! Which game do we play?` : M.best[0] ? `Yo, ${M.name}! You came back! Last time ${M.best[0]}.` : `Yo, ${M.name}! You came back! Ready to move?`;
  const noName = () => { try { return !!(JSON.parse(sessionStorage.getItem('nova.door.v1')) || {}).skip; } catch (e) { return false; } };   /* [n18] he said no name today: not asked again in this visit */
  const vars = () => ({ child_name: M.name || 'unknown', visits: M.visits, returning: M.visits > 1 ? 'yes' : 'no', last_game: M.lastGame || 'none', favourite_move: M.favouriteMove || 'unknown', best_moments: M.best.join('; ') || 'none', camera: API.pl.src === 'cam' ? 'on' : 'off', hello_line: helloLine(), page: DOOR ? 'door' : INGAME ? 'game' : 'talk', games: GAMES.map(g => g.label).join(', ') || 'none' });

  /* ---------- small screen parts ---------- */
  const ui = {}; { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const el = (tag, id, html, attrs = {}) => { const e = document.createElement(tag); e.id = id; e.innerHTML = html || ''; for (const k in attrs) e.setAttribute(k, attrs[k]); e.hidden = true; document.body.appendChild(e); return e; };
    ui.badge = el('div', 'bb', '<i></i><span></span><u><b></b></u>', { 'aria-hidden': 'true' }); ui.lab = ui.badge.querySelector('span'); ui.bar = ui.badge.querySelector('u b'); ui.mic = el('div', 'bmic', '<span></span><button type="button">Open the microphone again</button>', { role: 'alert' }); ui.mic.lastChild.onclick = () => reopen('button'); ui.wake = el('button', 'bwake', 'Tap so I can hear you'); ui.wake.onclick = () => wake('tap'); ui.banner = el('div', 'bx', '', { role: 'alert' }); ui.cap = el('div', 'bcap', '', { 'aria-hidden': 'true' }); ui.kid = el('div', 'bkid', '', { 'aria-hidden': 'true' });   /* her voice already says it; a screen reader must not talk over her */ ui.cap.hidden = ui.kid.hidden = false;
    ui.bye = el('button', 'bbye', 'Bye, Nova!'); ui.bye.onclick = () => bye('button');
    if ($('go')) { ui.fg = document.createElement('button'); ui.fg.id = 'bfg'; ui.fg.textContent = 'Forget me on this device'; ui.fg.hidden = !(M.name || M.visits); ui.fg.onclick = forget; $('go').appendChild(ui.fg); } }
  const banner = (text, kind = 'err', btn) => { ui.banner.textContent = text; if (text && btn) { const b = document.createElement('button'); b.type = 'button'; b.textContent = btn[0]; b.onclick = () => { banner(''); btn[1](); }; ui.banner.appendChild(b); } ui.banner.className = kind === 'info' ? 'info' : ''; ui.banner.hidden = !text; document.body.classList.toggle('bxon', !!text); if (text) { L('VOICE', 'banner', text); LG(kind === 'info' ? 'voice.note' : 'voice.error', { text: String(text).slice(0, 160) }); } };
  const setBadge = s => { if (S.state === s) return; S.state = s; S.seen[s] = (S.seen[s] || 0) + 1; ui.badge.dataset.s = s; label(); L('SCRIPT', 'badge', s); };
  /* the state in plain words. "I hear you" shows the moment his sound is loud enough, before any words exist */
  const label = () => { const h = S.mode === 'live' && !line && S.state === 'Listening' && kidTalking(), w = S.mode === 'connecting' || S.linking ? 'Connecting…' : h ? 'I hear you…' : S.state; if (ui.lab.textContent !== w) ui.lab.textContent = w; ui.badge.classList.toggle('hear', h); };
  /* the sound bar: straight from the microphone, about 23 times a second. -56 dB = empty, -16 dB = full */
  const bar = l => { const k = Math.max(0, Math.min(1, (20 * Math.log10(l + 1e-5) + 56) / 40)); if (Math.abs(k - (S.barK || 0)) > .015 || (!k && S.barK)) { S.barK = k; ui.bar.style.transform = `scaleX(${k.toFixed(2)})`; } };
  const askGrownUp = () => new Promise(res => { const o = document.createElement('div'); o.id = 'bok'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.innerHTML = `<div><h2>Grown-up check</h2><p>${cfg.consentText || 'Nova can talk with your child out loud. For that the microphone turns on, and the sound is sent to our voice service (ElevenLabs) to make her answers. What she remembers (first name, favourite move) stays on this device.'}</p><button id="bokY">Yes, turn on live voice</button>${window.LISTEN && LISTEN.can ? '<button id="bokR" class="s">Recorded voice, and she listens</button><p style="font-size:13px;line-height:1.3;margin-top:6px">When she uses her recorded voice (also when live voice is full for today), your browser\'s speech service writes your words. Grown-ups only for now.</p>' : ''}<button id="bokN" class="s">${window.LISTEN && LISTEN.can ? 'Recorded voice, no microphone' : 'No, use recorded lines'}</button></div>`; document.body.appendChild(o); const done = y => { o.remove(); if (y) { try { localStorage.setItem(OK_KEY, 'yes'); } catch (e) { } } res(y); }; o.querySelector('#bokY').onclick = () => done(true); o.querySelector('#bokN').onclick = () => done(false); const bR = o.querySelector('#bokR'); if (bR) bR.onclick = () => { S.wantEars = 'told'; done(false); }; if (bR) { o.querySelector('#bokN').onclick = () => { S.wantEars = 'none'; done(false); }; o.querySelector('#bokY').onclick = () => { S.wantEars = 'told'; try { localStorage.setItem(OK2_KEY, 'yes'); } catch (e) { } done(true); }; } o.querySelector('#bokY').focus(); });

  /* ---------- state ---------- */
  const S = { mode_: 'off', state: '', seen: {}, t0: 0, lastActive: 0, nudges: 0, ending: '', endAt: 0, think: 0, kidUntil: 0, kidSince: 0, heard: [], said: [], hiddenAt: 0, fbHi: false, sent: { notes: 0, cues: 0, audio: 0, pongs: 0 }, int: null, lines: 0, mutedRec: 0 };
  Object.defineProperty(S, 'mode', { enumerable: true, get() { return S.mode_; }, set(v) { if (v === S.mode_) return; const from = S.mode_; S.mode_ = v; LG('voice.mode', { mode: v, from, why: S.offWhy && v === 'off' ? String(S.offWhy).slice(0, 80) : S.ended && (v === 'done' || v === 'off') ? S.ended : '' }); } });
  let micStream = null, starting = false, sockN = 0; const socks = new Set();
  let AC = null, ws = null, mic = null, inRate = 16000, outRate = 16000, nextT = 0, line = null, lastLineEnd = -9, staleBelow = 0, lastAudioId = 0, capUntil = 0, floor = .004, tick = 0, cheerT = 0, talkMove = false, nodAt = 0, nodT = -9;
  const kidTalking = () => now() < S.kidUntil, talking = () => !!line, active = () => { S.lastActive = now(); };
  const send = o => { if (ws && ws.readyState === 1) { ws.send(JSON.stringify(o)); return true; } return false; };

  /* ---------- her voice out: chunks placed end to end on the page's own audio clock ---------- */
  function playChunk(i16, al, id) {
    const n = i16.length; if (!n) return; let buf, f; try { if (S.noLowRate) throw 0; buf = AC.createBuffer(1, n, outRate); f = buf.getChannelData(0); for (let i = 0; i < n; i++) f[i] = i16[i] / 32768; }
    catch (e) { S.noLowRate = true; const r = AC.sampleRate / outRate, m = Math.max(1, Math.round(n * r)); buf = AC.createBuffer(1, m, AC.sampleRate); f = buf.getChannelData(0); for (let i = 0; i < m; i++) { const x = i / r, k = Math.min(n - 1, Math.floor(x)), k1 = Math.min(n - 1, k + 1); f[i] = (i16[k] + (i16[k1] - i16[k]) * (x - k)) / 32768; } }   /* older iPhones refuse buffers under 22 kHz */
    const c = AC.currentTime, lat = Math.min(.25, AC.outputLatency || AC.baseLatency || 0); let t0;
    if (!line) { const g = AC.createGain(); g.connect(AC.destination); t0 = Math.max(c + cfg.lead, recUntil + .15); line = { g, t0, end: t0, cues: [], text: '', chs: [], ct: [], ci: 0, shown: '', id, n: 0, gaps: 0, srcs: new Set(), prov: false }; lineStart(); }
    else if (nextT < c + .01) { t0 = c + .03; line.gaps++; L('VOICE', 'late chunk, gap s', +(c - nextT).toFixed(3)); }   /* the network was late: a real gap; the lips follow it */
    else t0 = nextT;
    const s = AC.createBufferSource(), ln = line; s.__live = 1; s.buffer = buf; s.connect(ln.g); s.start(t0); ln.srcs.add(s); s.onended = () => ln.srcs.delete(s); nextT = t0 + buf.duration; ln.end = nextT; ln.n++;
    /* THE classic bug: the letter times start at zero in EVERY chunk. Each chunk's letters are placed at that chunk's own start on the audio clock (t0 = the running offset of the line). */
    const C = ln.cues; if (ln.prov && C.length && C[C.length - 1][2]) C.pop(); const tA = t0 + lat;
    if (id !== ln.id && ln.chs.length) { ln.id = id; ln.text += ' '; ln.chs.push(' '); ln.ct.push(tA); }      /* a new turn joined the queue before the last one ended */
    if (al && al.chars && al.chars.length) { const st = al.char_start_times_ms || []; lettersToCues(al.chars, st, al.char_durations_ms || [], tA, C); ln.text += al.chars.join(''); al.chars.forEach((ch, i) => { ln.chs.push(ch); ln.ct.push(tA + (st[i] || 0) / 1000); }); } else loudToCues(f, buf.sampleRate, tA, C);
    C.push([tA + buf.duration + .06, 'X', 1]); ln.prov = true;       /* shut after the chunk, taken away again when the next chunk follows on */
  }
  function lineStart() { S.lines++; S.think = 0; S.hearing = 0; if (ui.kid.dataset.f === '0') ui.kid.style.opacity = 0; setBadge('Talking'); L('VOICE', 'line start'); if (!busyBody()) { talkMove = true; S.wave = S.lines === 1; API.go(API.mover(S.wave ? 'wave' : 'talk'), .35); API.smile = .8; } }
  function lineEnd(why) { const ln = line; line = null; S.endWhy = why; S.endFull = ln ? ln.text.length : 0; S.endShown = ln ? (why === 'done' ? ln.text : ln.shown).length : 0; nextT = 0; lastLineEnd = now(); API.setMouth(null); S.lastActive = Math.max(S.lastActive, lastLineEnd); const told = ln ? (why === 'done' ? ln.text : ln.shown) : ''; if (told) { S.said.push(told); if (S.said.length > 12) S.said.shift(); } if (why === 'done' && S.overV > .5 && S.overS > .3) S.missAt = lastLineEnd; S.overV = S.overS = 0; if (why !== 'done') ui.cap.style.opacity = 0; L('VOICE', 'line end', { why, text: ln && ln.text, heard: told, chunks: ln && ln.n, gaps: ln && ln.gaps }); S.wave = false; if (talkMove) { talkMove = false; if (!busyBody()) API.go(API.mover('idle'), .5); API.smile = .65; } if (S.ending && S.byeSent && !S.endAt) S.endAt = now() + .4; if (ln) setTimeout(() => { try { ln.g.disconnect(); } catch (e) { } }, 400); }
  /* barge-in or the end: her sound and her mouth stop now (30 ms fade, so no click) */
  function hush(why) { if (!line) return; const c = AC.currentTime, g = line.g; try { g.gain.cancelScheduledValues(c); g.gain.setValueAtTime(1, c); g.gain.linearRampToValueAtTime(0, c + .03); } catch (e) { } for (const s of line.srcs) { try { s.stop(c + .04); } catch (e) { } } lineEnd(why); }
  const lineOver = () => !!line && AC.currentTime > line.end + Math.min(.25, AC.outputLatency || AC.baseLatency || 0) + .15 && (lineEnd('done'), true);   /* also asked by the safety timer: a line must end even when no pictures are drawn */
  function lips() { if (!line || lineOver()) return; const c = AC.currentTime, C = line.cues, lat = Math.min(.25, AC.outputLatency || AC.baseLatency || 0); while (C.length > 1 && C[1][0] <= c - .08) C.shift(); const m = []; for (const [t, s] of C) { if (t > c + 2) break; m.push([t - c, s]); } API.setMouth(m, Math.max(.05, line.end + lat - c));
    /* her words on the screen, word by word as she says them */
    let k = line.ci; while (k < line.ct.length && line.ct[k] <= c + .15) k++; if (k !== line.ci) { line.ci = k; let e = k; while (e < line.chs.length && /\S/.test(line.chs[e])) e++; line.shown = line.chs.slice(0, e).join(''); ui.cap.textContent = line.shown; ui.cap.style.opacity = line.shown.trim() ? 1 : 0; } }

  /* ---------- one voice at a time. The recorded lines are another voice (Kokoro), so while live voice is on they stay silent:
     the engine's say() has just started the sound, we stop that one sound at once and give the mouth back; the line's words go to her as a [SAY] note.
     Without live voice nothing here runs and the recorded lines sound as always. ---------- */
  let lastSrc = null, lastSrcAt = 0;
  function hookRecorded() { if (AC.__brain) return; AC.__brain = 1; const make = AC.createBufferSource.bind(AC); AC.createBufferSource = () => { const s = make(); lastSrc = s; lastSrcAt = performance.now(); return s; }; }
  let recUntil = 0;
  API.on('say', ({ n, t, d }) => { if (S.recOk) return; if (S.mode !== 'live' || S.linking && LEADS()) { if (AC) recUntil = AC.currentTime + d; return; } const s = lastSrc; if (s && !s.__live && performance.now() - lastSrcAt < 8 && !s.loop && s.buffer && Math.abs(s.buffer.duration - d) < .15) { try { s.stop(); } catch (e) { } } S.mutedRec++; if (!line) API.setMouth(null); L('VOICE', 'recorded line kept silent', n);
    let w = t; if (SAME) w = w.replace(/^(?:hey|hi|yo|hello)\W+(?:hi\W+)?i'm nova\W*/i, '').trim();   /* [n13] same visit: the game's own hello loses its "Hey! I'm Nova." */ if (!w) return; if (w === S.saidT && now() - S.saidAt < 8) return L('SCRIPT', 'the same line again within 8 s: not sent twice', w); S.saidT = w; S.saidAt = now(); cue('SAY', w, 2.5); });
  /* [n13] ONE VOICE in Freeze: the call "Freeze!" is a game sound that cannot wait. Her live line ends there (a short fade; its words stay on the screen a moment), and no note is sent to her during the hold */
  API.on('freeze', () => { if (S.mode !== 'live') return; S.holdTill = now() + 6; if (line) { const w = line.text; staleBelow = Math.max(staleBelow, lastAudioId + 1); hush('the freeze call'); if (w) { ui.cap.textContent = w; ui.cap.style.opacity = 1; capUntil = now() + 1.6; } } });
  API.on('held', () => { S.holdTill = 0; });

  /* ---------- the microphone: 16 kHz mono to the service, never anywhere else.
     [28 Dec 2026] It has its OWN sound clock (mic.ctx). Before, it hung on the page's clock: when the phone put that clock to sleep (a permission prompt or an app switch
     hides the page for a moment, the engine suspends its sound and wakes it only after the camera is back), nothing was sent and nobody said so. ---------- */
  const LOUD = .006;   /* measured: speech at -30 dB is about .03, a quiet room after noise suppression under .002 */
  const micWhy = e => { const n = e && e.name; return /https/.test(e.message || '') ? e.message : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'this device has no microphone I can use' : n === 'NotReadableError' || n === 'AbortError' ? 'another app is using the microphone (a call? a recorder?)' : 'the microphone is blocked, so Nova cannot hear. Tap the lock or the settings sign next to the web address, allow the microphone'; };
  async function openMic() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('this page cannot use the microphone (it needs https)');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }, video: false }), track = stream.getAudioTracks()[0]; micStream = stream; say1('mic', { stream });   /* [n7] the log add-on may put his voice into the recording the grown-up asked for; nothing else uses it */
    const ctx = new (window.AudioContext || window.webkitAudioContext)(); try { await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 600))]); } catch (e) { }
    const src = ctx.createMediaStreamSource(stream), mute = ctx.createGain(); mute.gain.value = 0; mute.connect(ctx.destination); let node, carry = new Float32Array(0), pos = 0;
    const me = { on: false, ctx, track, inAt: now(), sndAt: 0, zero: true, stop() { this.on = false; try { src.disconnect(); node.disconnect(); mute.disconnect(); } catch (e) { } for (const t of stream.getTracks()) t.stop(); ctx.close().catch(() => { }); if (micStream === stream) { micStream = null; say1('mic', { stream: null }); } } };
    const feed = inp => { me.inAt = now(); if (!me.on || mic !== me || document.hidden) return; const r = ctx.sampleRate / inRate, a = new Float32Array(carry.length + inp.length); a.set(carry); a.set(inp, carry.length); const n = Math.max(0, Math.floor((a.length - pos) / r)), out = new Int16Array(n); let e = 0;
      for (let i = 0; i < n; i++) { const s0 = pos + i * r, k1 = Math.min(a.length, Math.ceil(s0 + r)); let sum = 0, c = 0; for (let k = Math.floor(s0); k < k1; k++) { sum += a[k]; c++; } const v = c ? sum / c : 0; e += v * v; out[i] = Math.max(-32768, Math.min(32767, Math.round(v * 32767))); }
      const used = pos + n * r, keep = Math.floor(used); carry = a.slice(keep); pos = used - keep; if (!n) return; const rms = Math.sqrt(e / n), t = now(); if (e > 0) me.zero = false;
      S.level = Math.max(rms, (S.level || 0) * .8); S.levelAt = t; bar(S.level); if (rms > LOUD) me.sndAt = t;
      /* is he speaking? for the badge, the nods and the cue queue only; the service alone decides turns. [CLI-FILL] 3x the quiet level, at least LOUD */
      floor = rms < floor ? rms : floor + (rms - floor) * .002; if (rms > Math.max(LOUD, floor * 3) && !line) { if (t > S.kidUntil) { S.kidSince = t; say1('heard', { text: '', final: false }); }   /* shown at once, before the service has any words */ S.kidUntil = t + .45; S.talkS = (S.talkS || 0) + n / inRate; active(); }
      if (line && rms > LOUD) S.overS = (S.overS || 0) + n / inRate;
      if (send({ user_audio_chunk: b64(new Uint8Array(out.buffer)) })) { S.sent.audio++; S.sent.sec = (S.sent.sec || 0) + n / inRate; } };
    try { const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' })); await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url); node = new AudioWorkletNode(ctx, 'nova-mic'); node.port.onmessage = e => feed(e.data); }
    catch (e) { node = ctx.createScriptProcessor(2048, 1, 1); node.onaudioprocess = ev => feed(ev.inputBuffer.getChannelData(0).slice(0)); L('VOICE', 'mic: old audio path', String(e)); }
    track.onmute = () => { L('VOICE', 'mic track muted by the phone'); LG('voice.clock', { ev: 'mic muted by the phone' }); }; track.onunmute = () => { L('VOICE', 'mic track sounds again'); LG('voice.clock', { ev: 'mic sounds again' }); }; track.onended = () => { L('VOICE', 'mic track ended'); LG('voice.clock', { ev: 'mic track ended' }); };
    src.connect(node); node.connect(mute); L('VOICE', 'mic open', { rate: ctx.sampleRate, state: ctx.state, muted: track.muted, label: track.readyState }); LG('voice.clock', { ev: 'mic open', rate: ctx.sampleRate, state: ctx.state, muted: track.muted }); return me;
  }
  let opening = false;
  async function reopen(why) { if (opening || S.mode !== 'live') return; opening = true; L('VOICE', 'mic: open again', why); LG('voice.clock', { ev: 'mic open again', why }); ear.auto = now(); micMsg(''); try { if (mic) mic.stop(); mic = null; const m = await openMic(); if (S.mode !== 'live') m.stop(); else { mic = m; mic.on = true; ear.from = now(); ear.bad = 0; } } catch (e) { micMsg('I cannot open your microphone: ' + micWhy(e) + '.'); ear.from = now() + 20; } finally { opening = false; } }
  async function wake(why) { L('VOICE', 'wake the sound', why); LG('voice.clock', { ev: 'wake', why, out: AC && AC.state, mic: mic && mic.ctx.state }); if (why === 'tap') ui.wake.hidden = true; for (const c of [AC, mic && mic.ctx]) if (c) { try { if (c === AC && c.state === 'running' && now() - ear.ctAt > 1.2) await c.suspend(); await Promise.race([c.resume(), new Promise(r => setTimeout(r, 500))]); } catch (e) { } } if (why === 'tap') { ear.bad = 0; if (!mic || !mic.track || mic.track.readyState !== 'live' || mic.ctx.state !== 'running') reopen('tap'); } }
  const micMsg = (t, btn = 'Open the microphone again', fn) => { if ((ui.mic.dataset.t || '') === t) return; ui.mic.dataset.t = t; ui.mic.firstChild.textContent = t; ui.mic.lastChild.hidden = !btn; ui.mic.lastChild.textContent = btn; ui.mic.lastChild.onclick = fn || (() => reopen('button')); ui.mic.hidden = !t; if (t) { ui.kid.style.opacity = 0; L('VOICE', 'mic message', t); LG('voice.clock', { ev: 'mic message', text: t }); } };
  /* EAR WATCH, five times a second: is sound really coming in and going out? Every way it can fail ends in a repair and, if that does not help, in plain words on the screen. */
  const ear = { ct: -1, ctAt: 0, bad: 0, tryAt: 0, auto: 0, from: 0 };
  function earWatch(t) {
    if (ask && ask.tries || t < (S.holdMsg || 0)) return;   /* the message about her answer stays readable */
    if (document.hidden || opening || S.linking) { ear.bad = 0; ear.ctAt = t; return; }
    if (AC.currentTime !== ear.ct) { ear.ct = AC.currentTime; ear.ctAt = t; }
    const outBad = AC.state !== 'running' || t - ear.ctAt > 1.2, inSleep = !!mic && mic.ctx.state !== 'running', inBad = !mic || inSleep || mic.track.readyState !== 'live' || t - mic.inAt > 1.2;
    if (!outBad && !inBad) { if (ear.bad) LG('voice.clock', { ev: 'sound ok again', after: +(t - ear.bad).toFixed(1) }); ear.bad = 0; ui.wake.hidden = true; }
    else { if (!ear.bad) { ear.bad = t; L('VOICE', 'sound trouble', { out: AC.state, clock: +(t - ear.ctAt).toFixed(1), mic: mic ? mic.ctx.state + ' ' + mic.track.readyState + ' ' + (t - mic.inAt).toFixed(1) + ' s' : 'none' }); LG('voice.clock', { ev: 'sound trouble', out: AC.state, clock: +(t - ear.ctAt).toFixed(1), mic: mic ? mic.ctx.state + ' ' + mic.track.readyState : 'none' }); }
      if ((outBad || inSleep) && t - ear.tryAt > 1) { ear.tryAt = t; wake('auto'); }
      if (t - ear.bad > 1.6) { if (line && outBad) hush('the sound clock stopped'); if (outBad || inSleep) ui.wake.hidden = false; else if (t - ear.auto > 15) reopen('no sound data'); else micMsg('I get no sound from your microphone.'); } return; }
    /* sound flows, but is a voice in it? */
    if (line || (S.think && t - S.think < 6)) return; const from = Math.max(lastLineEnd, S.tLive, ear.from, mic.sndAt);
    if (t - mic.sndAt < .5 && mic.sndAt) { if (S.talkS > 3.5 && t - Math.max(S.wordAt || 0, S.vadAt || 0) > 6) micMsg('I hear sound, but no words yet. Come a bit closer and talk to me.'); else micMsg(''); }
    else if (t - from > 4) micMsg(mic.track.muted ? 'Your phone has muted the microphone. Is a call or another app using it?' : mic.zero || !mic.sndAt ? 'I get no sound from your microphone.' : t - from > 9 ? "I don't hear you right now. Say something, nice and loud!" : '');
  }

  /* ---------- the socket ---------- */
  /* a random number for this phone, new every day, so our server can count talks per phone without knowing who it is */
  const deviceId = () => { const day = new Date().toISOString().slice(0, 10); try { const o = JSON.parse(localStorage.getItem(DEV_KEY)); if (o && o.d === day && /^[a-f0-9]{32}$/.test(o.id)) return o.id; } catch (e) { } const id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem(DEV_KEY, JSON.stringify({ d: day, id })); } catch (e) { } return id; };
  async function liveUrl() {
    const t = API.Q.get('brainws'); if (t && local) return t;                 /* tests on this computer only */
    if (cfg.ws) { if (!okSock(cfg.ws, local)) throw new Error('the page names a voice address that is not ElevenLabs'); return cfg.ws; }
    if (cfg.signedUrl) { const ab = new AbortController(), to = setTimeout(() => ab.abort(), 8000), post = cfg.signedPost ?? /\/voice\/start$/.test(cfg.signedUrl.split('?')[0]); let r;   /* our own small server (tools/n3d/ready/voice-gate) wants POST {device}; a plain address gets GET */
      try { r = await fetch(cfg.signedUrl, post ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ device: deviceId() }), cache: 'no-store', signal: ab.signal } : { cache: 'no-store', signal: ab.signal }); } catch (e) { throw new Error('the voice key address did not answer'); } finally { clearTimeout(to); }
      if (r.status === 429) throw Object.assign(new Error('Live voice has had its turns for today'), { calm: true }); if (r.status === 503) throw Object.assign(new Error('Live voice is switched off for now'), { calm: true });
      if (!r.ok) throw new Error('the voice key address answered ' + r.status); let u = ''; try { u = (await r.json()).signed_url || ''; } catch (e) { } if (!okSock(u, local)) throw new Error('the voice key address gave no ElevenLabs socket address'); return u; }
    if (cfg.agentId) return 'wss://api.elevenlabs.io/v1/convai/conversation?agent_id=' + encodeURIComponent(cfg.agentId);
    return '';
  }
  async function goLive() {
    if (S.mode === 'connecting' || S.mode === 'live') return;   /* [n7] never a second talk beside a running one */
    S.mode = 'connecting'; document.body.classList.add('blive'); { const c = $('cbar'); if (c && ui.badge.parentNode !== c) c.insertBefore(ui.badge, c.firstChild); }   /* one badge on the screen: with the chat add-on it takes that badge's place, with the sound bar */ ui.badge.hidden = false; setBadge('Thinking');
    try {
      const url = await liveUrl(); if (!url) throw new Error('it is not set up on this page'); if (S.mode !== 'connecting') return;
      try { mic = await openMic(); } catch (e) { throw Object.assign(new Error(micWhy(e)), { mic: true }); }
      if (S.mode !== 'connecting') { mic.stop(); mic = null; return; }
      await link(url, vars());
      S.mode = 'live'; mic.on = true; S.tLive = now(); active(); saveMem(); ui.bye.hidden = GP; banner(''); L('VOICE', 'live', { conv: S.conv, outRate, inRate }); say1('voice', { on: true }); if (M.name) say1('name', { name: M.name, by: 'memory' });
      const HOLD = window.LIVE && !LEADS() ? ' When the child talks while you teach: the game stands still. First answer exactly what the child said, one short line, then stop. The page says the cut line again by itself, so never repeat a teaching line on your own. If the child says there is too much talking, say only "Okay, less talking!".' : '';   /* [n19] */
      S.gameNote = !CARRY ? '' : `The child${M.name ? ' ' + M.name : ''} chose the game ${gameName()} on the door a moment ago and it is running now. You are in the game ${gameName()}: you already said hello and you know the name. Do not greet, do not ask the name, do not offer games. The game leads. A reaction is one line of about eight words, no question. When the child asks something or sounds lost, answer exactly that, clearly: up to two short sentences, about twenty words. Say only words meant for the child, never what you are doing or why. Never say the child did a move well unless a note reported it. You are on the top half of the child's screen, the child is on the bottom half.${LEADS() ? ' The game goes in rounds: YOU show a move first, then the CHILD does it the same number of times. The notes tell you whose turn it is now. A [SAY] note is a teaching line: say all of it, clearly, the numbers and who goes first too.' : ''}${cfg.how ? ' How this game works, for when the child asks what to do: ' + cfg.how : ''}${HOLD}`; if (S.gameNote) note(S.gameNote);
      if (HI && INGAME) note(`${DIRECT ? `You are in the game ${gameName()}. The game is already chosen and it starts by itself: never offer games, never ask which game, in this whole visit.` : ''} The page's voice says some teaching lines for you; a note tells you when. ${M.name || noName() ? 'You have said hello and what comes now. Do not greet again, do not ask the name. Now the child only watches: say nothing until the child speaks or a note asks for a line.' : 'You asked the name. When the child says it, call set_name first, before any word, and then say exactly the line its answer gives you, nothing else. If the child says something else, answer it in a few words and ask the name once more, never a third time.'}${CARRY ? '' : ` The game leads. When the child speaks, answer in one short line. Say only words meant for the child. Never say the child did a move well unless a note reported it.${HOLD}${cfg.how ? ' How this game works, for when the child asks what to do: ' + cfg.how : ''}`}`);
      if (DIRECT) { S.direct = true; S.gameNote = `You are in the game ${gameName()}, it is running. Never offer games, do not greet, do not ask the name. The game leads; answer the child in one or two short lines.${HOLD}${cfg.how ? ' How this game works: ' + cfg.how : ''}`; /* said again after a lost connection */ try { const d = JSON.parse(sessionStorage.getItem('nova.door.v1')) || {}; sessionStorage.setItem('nova.door.v1', JSON.stringify({ ...d, door: d.door || 'home-talk' })); } catch (e) { } }   /* the way back leads to the live door */
      if (RET) { note(`Same visit, not a new one: the child${M.name ? ' ' + M.name : ''} just came back from the game ${RET.game || 'a game'}. You already said hello and asked which game is next. Do not greet again. ${M.name ? 'You know the name, do not ask it.' : 'The child gave no name today: do not ask for it, say "you".'} You did not see how the game went. Wait for the child to pick.`); try { sessionStorage.removeItem(CARRY_KEY); } catch (e) { } }
      if (S.early) { const x = S.early; S.early = ''; expect(x); ask.resend = now() + 3; }
    } catch (e) { if (S.mode === 'connecting') fallback(e.message || String(e), e && e.calm ? 'info' : 'err'); }   /* ended while connecting (page hidden, break): nothing to report */
  }
  /* one socket. A socket that drops in the middle of a talk is opened again once (again only after 60 good seconds) */
  const link = (url, v) => new Promise((ok, bad) => { const to = setTimeout(() => { bad(new Error('the voice service did not answer')); try { w.close(); } catch (e) { } }, 8000); let open = false;
    /* [n7] ONE socket. Before: a second start while the first was still opening replaced `ws`, so the first socket's hello data went nowhere (send() writes to `ws`) and that socket stayed open,
       silent and paid for, until the page was left (28 Dec: conv_0501... 0 messages, 23 s, closed 1001, beside the real talk). Now every socket sends its OWN hello data, and a socket that is not `ws` any more is closed at once. */
    for (const o of socks) if (o.readyState < 2) { o.onclose = o.onmessage = o.onopen = null; try { o.close(1000, 'replaced'); } catch (e) { } socks.delete(o); LG('voice.socket', { ev: 'closed an older socket', n: o.__n }); }
    const w = ws = new WebSocket(url, ['convai']);                             /* same sub-protocol as the official client */
    w.__n = ++sockN; socks.add(w); S.socks = sockN; LG('voice.socket', { ev: 'new', n: w.__n });
    w.onopen = () => { if (ws !== w) { try { w.close(1000, 'replaced'); } catch (e) { } return; } try { w.send(JSON.stringify({ type: 'conversation_initiation_client_data', dynamic_variables: v })); } catch (e) { } L('VOICE', 'socket open, sent the memory', v); LG('voice.socket', { ev: 'open', n: w.__n, page: v.page }); };
    w.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } if (ws === w) S.rxAt = now(); if (m.type === 'conversation_initiation_metadata') { const e = m.conversation_initiation_metadata_event || {}; outRate = pcmRate(e.agent_output_audio_format); inRate = pcmRate(e.user_input_audio_format || 'pcm_16000'); if (!outRate || !inRate) { clearTimeout(to); return bad(new Error('the voice service sent a sound format this page cannot play (' + e.agent_output_audio_format + ')')); } open = true; clearTimeout(to); S.conv = e.conversation_id; S.rxAt = S.linkAt = now(); S.linkLines = S.lines; S.txBase = S.sent.sec || 0; LG('voice.socket', { ev: 'talk', n: w.__n, conv: String(e.conversation_id || '').slice(0, 60), out: outRate, in: inRate }); ok(); } else if (ws === w) onMsg(m); };
    w.onerror = () => { }; w.onclose = ev => { clearTimeout(to); socks.delete(w); L('VOICE', 'socket closed', { code: ev.code, reason: ev.reason }); LG('voice.socket', { ev: 'close', n: w.__n, code: ev.code, reason: String(ev.reason || '').slice(0, 80), by: 'service' }); if (!open) return bad(new Error(ev.reason || 'the voice service refused the connection')); if (S.mode !== 'live' || ws !== w) return; if (S.ending || ev.code === 1000) { S.ending = S.ending || 'agent'; if (mic) { mic.stop(); mic = null; } ws = null; if (line) { S.byeSent = true; S.byeBy = now() + 12; } else end(S.ending); } else relink(); }; });
  async function relink(why) {
    if (S.linking) return; { const w = ws; ws = null; if (w) { w.onclose = w.onmessage = null; socks.delete(w); try { w.close(); } catch (e) { } } } L('VOICE', 'connect again', why || 'socket closed'); LG('voice.socket', { ev: 'connect again', why: String(why || 'socket closed').slice(0, 80) }); if (S.reAt && now() - S.reAt < 60) return fallback('the connection dropped', 'err', true); S.reAt = now(); S.linking = true; if (line) hush('the connection dropped'); micMsg(''); if (!LEADS()) banner('The connection dropped. Connecting again…', 'info'); /* [n16] in a round the badge says it ("Connecting…") and the recorded lines go on */ label();
    try { const url = await liveUrl(); if (S.mode !== 'live') return; staleBelow = 0; lastAudioId = 0; lastResp = 0; await link(url, { ...vars(), returning: 'yes', hello_line: LEADS() ? "I'm back!" : M.name ? `Okay, I'm back, ${M.name}! Where were we?` : "Okay, I'm back! Where were we?" }); if (S.mode !== 'live') return closeLive(); banner(''); active(); L('VOICE', 'connected again', S.conv); if (S.gameNote) { note(S.gameNote); if (G.step) note(`The game is in the part: ${G.step}.`); if (S.stateNote) note(S.stateNote); } if (ask) { ask.resend = now() + 2.2; ask.at = now(); } }
    catch (e) { if (S.mode === 'live') fallback('the connection dropped', 'err', true); } finally { S.linking = false; label(); }
  }
  function closeLive() { document.body.classList.remove('blive'); micMsg(''); ui.wake.hidden = true; if (mic) { mic.stop(); mic = null; } if (ws) { const w = ws; ws = null; w.onclose = w.onmessage = null; socks.delete(w); try { w.close(1000, 'page ended the talk'); } catch (e) { } LG('voice.socket', { ev: 'close', n: w.__n, code: 1000, by: 'page' }); } for (const o of socks) { o.onclose = o.onmessage = o.onopen = null; try { o.close(1000, 'page ended the talk'); } catch (e) { } } socks.clear(); }
  /* his words, big, on the screen */
  function words(t, final) { S.wordAt = now(); S.missAt = 0; S.hearing = 0; S.talkS = 0; micMsg(''); ui.kid.dataset.f = final ? '1' : '0'; ui.kid.textContent = t.length > 90 ? '…' + t.slice(-88) : t; ui.kid.style.opacity = t && !inGame() ? 1 : 0; S.kidShow = now() + (final ? 4 : 6); }
  /* EVERY LINE OF HIS GETS AN ANSWER (28 Dec 2026, his phone: "Hi Nova", "Hi Nova", "Hi" and nothing came back, and nothing said why).
     expect() is told of every line, typed, tapped or spoken. 5 s without a new answer from her = plain words on the screen and ONE more try; then a button. */
  let ask = null, lastResp = 0;
  const expect = (text, id) => { ask = { text, at: now(), id: id || lastResp + 1, tries: 0, resend: 0 }; };
  function ownLine(text) { S.heard.push([now(), text]); if (S.heard.length > 8) S.heard.shift(); S.think = now(); expect(text); const ok = send({ type: 'user_message', text }); L('VOICE', ok ? 'his line sent' : 'his line NOT sent: no connection', text); LG(ok ? 'voice.cue' : 'voice.error', { text: (ok ? 'his line sent: ' : 'his line NOT sent, no connection: ') + String(text).slice(0, 80) }); if (!ok && !S.linking) relink('a line could not be sent'); }
  function askWatch(t) { if (!ask || S.linking) return;
    if (ask.resend) { if (t >= ask.resend && !line) { ask.resend = 0; ask.at = t; ask.id = lastResp + 1; send({ type: 'user_message', text: ask.text }); S.think = t; } return; }
    if (t - ask.at < 5 || (line && t - ask.at < 12)) return;
    if (!ask.tries) { ask.tries = 1; ask.at = t; S.noAnswer = (S.noAnswer || 0) + 1; micMsg('Nova did not answer. I am trying once more…', ''); L('VOICE', 'no answer in 5 s, once more', ask.text); LG('voice.error', { text: 'no answer from her in 5 s, trying once more: ' + String(ask.text).slice(0, 80) }); if (linkDead(t) || !ws || ws.readyState !== 1) relink('no answer'); else { ask.id = lastResp + 1; send({ type: 'user_message', text: ask.text }); S.think = t; } }
    else { L('VOICE', 'no answer twice', ask.text); LG('voice.error', { text: 'no answer from her twice: ' + String(ask.text).slice(0, 80) }); const tx = ask.text; ask = null; S.holdMsg = t + 12; micMsg('Nova still does not answer. Is your internet on?', 'Connect again', () => { S.holdMsg = 0; micMsg(''); S.reAt = 0; expect(tx); relink('button'); }); } }
  /* [n13] A line of his that the service did not take. Measured 29 Dec 2026 with the real agent: a clear child-like "Wait, wait!" over her line stops her in about 1 s and is answered (2 of 2 voices);
     the same line very quiet (-34 dB) over her line, or in a breathy whisper voice, over her line and also in a silence, gives no transcript (speech score .2 to .8). The agent has no setting for that threshold,
     so the page says it: at most once in 25 s. On the door also for a short sound in a silence that never became words. */
  function missWatch(t) { if (line || ask || ui.mic.dataset.t || t < (S.missNext || 0)) return; const quiet = DOOR && S.talkS > .5 && S.talkS <= 3.5 && !kidTalking() && t - S.kidUntil > 2.5 && t - S.kidUntil < 6 && t - (S.wordAt || 0) > 4;
    if (!(S.missAt && t - S.missAt > 1.2) && !quiet) return; S.missAt = 0; S.talkS = 0; S.missNext = t + 25; S.missed = (S.missed || 0) + 1; S.holdMsg = t + 4.5; S.missMsg = t + 4.5; micMsg('I heard you, but not the words. Say it once more, a bit louder!', ''); }
  /* a connection can die without closing (a phone that changes network, saves battery): the socket still says "open", and everything he says or types is lost.
     The service answers every bit of sound with a vad_score, and pings: measured 28 Dec 2026: never more than 1.3 s of silence on the line, a ping at least every 2.4 s.
     So 6 s of sending with nothing back, 9 s of nothing at all, or 4 s of sound stuck on this phone, is a dead line. */
  const linkDead = t => !!ws && (t - (S.rxAt || t) > 6 && (S.sent.sec || 0) - (S.txBase || 0) > 4 && t - (S.linkAt || t) > 6 || t - (S.rxAt || t) > 9 || S.stuckAt && t - S.stuckAt > 4);
  function linkWatch(t) { if (!ws || S.linking || S.ending || document.hidden) { S.stuckAt = 0; S.rxAt = Math.max(S.rxAt || 0, t - 3); return; }
    if (ws.bufferedAmount > 60000) S.stuckAt = S.stuckAt || t; else S.stuckAt = 0;
    if (!linkDead(t)) { S.deadN = 0; return; } S.deadN = (S.deadN || 0) + 1; if (S.deadN >= 4) /* four looks in a row: a phone that only stood still for a moment gets its waiting messages first */ relink('the line is dead: nothing came back for ' + (t - S.rxAt).toFixed(1) + ' s, ' + ws.bufferedAmount + ' bytes stuck'); }
  function onMsg(m) {
    switch (m.type) {
      case 'ping': if (send({ type: 'pong', event_id: m.ping_event.event_id })) S.sent.pongs++; break;
      case 'audio': { const e = m.audio_event || {}; if (!e.audio_base_64) break; if (dropTill && now() < dropTill && e.event_id > dropAfter && !(S.heardAt > dropTill - 6)) { L('VOICE', 'late teaching line: the recorded one was said', e.event_id); lastAudioId = Math.max(lastAudioId, +e.event_id || 0); break; } if (e.event_id < staleBelow) { S.stale = (S.stale || 0) + 1; L('VOICE', 'old sound after a barge-in: dropped', e.event_id); break; } lastAudioId = Math.max(lastAudioId, +e.event_id || 0); const u = unb64(e.audio_base_64); playChunk(new Int16Array(u.buffer, 0, u.length >> 1), e.alignment, e.event_id); break; }
      case 'interruption': { const t = performance.now(); const ie = +(m.interruption_event || {}).event_id; staleBelow = ie > 0 ? ie : lastAudioId + 1;   /* the official client reads event_id; one docs page shows only a reason, so without an id everything heard so far counts as old */ const had = !!line, cutT = line ? { text: line.text, shown: line.shown } : null; hush('barge-in'); if (cutT) say1('bargein', cutT); S.int = { at: t, had, ms: +(performance.now() - t).toFixed(2), fade: 30 }; S.kidUntil = now() + .6; setBadge('Listening'); L('VOICE', 'barge-in: sound and mouth stopped', S.int); break; }
      case 'user_transcript': { const t = (m.user_transcription_event || {}).user_transcript || ''; S.heard.push([now(), t]); if (S.heard.length > 8) S.heard.shift(); S.nudges = 0; active(); S.think = S.heardAt = now(); dropTill = 0; words(t, true); L('VOICE', 'child said', t); { const id = +(m.user_transcription_event || {}).event_id || 0; if (/\p{L}/u.test(t) && !(line && t.trim().split(/\s+/).length < 3) && (!id || lastResp < id)) expect(t, id); } if (t) say1('heard', { text: t, final: true }); break; }
      case 'tentative_user_transcript': { const t = (m.tentative_user_transcription_event || {}).user_transcript || ''; if (!t) break; active(); S.tent = (S.tent || 0) + 1; words(t, false); break; }   /* his words while he still speaks (@elevenlabs/types 0.34.0; the event is switched on in the agent) */
      case 'agent_response': { const t = (m.agent_response_event || {}).agent_response || ''; lastResp = Math.max(lastResp, +(m.agent_response_event || {}).event_id || 0); if (ask && t.trim() && lastResp >= ask.id) { if (ask.tries) micMsg(''); L('VOICE', 'answered after s', +(now() - ask.at).toFixed(2)); ask = null; } if (t.trim()) S.toldAt = now(); L('VOICE', 'she said', t); if (t) say1('told', { text: t }); break; }
      case 'agent_response_correction': L('VOICE', 'cut short to', (m.agent_response_correction_event || {}).corrected_agent_response); break;
      case 'vad_score': if (line) S.overV = Math.max(S.overV || 0, +(m.vad_score_event || {}).vad_score || 0); if (((m.vad_score_event || {}).vad_score || 0) > .6 && !line) { const t = now(); S.vadAt = t; if (t > S.kidUntil) S.kidSince = t; S.kidUntil = t + .45; } break;
      case 'internal_tentative_agent_response': case 'agent_tool_request': S.think = now(); break;
      case 'client_tool_call': runTool(m.client_tool_call || {}); break;
      case 'guardrail_triggered': L('VOICE', 'the service stopped the talk (guardrail)'); LG('voice.error', { text: 'the service stopped the talk (guardrail)' }); S.ending = S.ending || 'guardrail'; break;
      case 'error': case 'client_error': L('VOICE', 'service error', m.error_event || m); LG('voice.error', { text: 'service error: ' + JSON.stringify(m.error_event || m).slice(0, 160) }); break;
    }
  }

  /* ---------- facts and cues. Every fact goes in as a background note (contextual_update: it never interrupts and starts no reply).
     A fact worth a line also waits in ONE queue and is handed over as a tagged stage note only when she is silent and the child is not speaking. ---------- */
  /* [n16, 29 Dec 2026] TEACHING LINES. His first real talk had one [SAY] line in 132 s. Three reasons, all measured with the stand-in (tools/n3d/round/live.cjs on the page of that day: calm room 6 of 25 lines lost, with
     his own questions 11 of 25, the first four teaching lines among them): (1) one waiting place: the next line pushed the one before out; (2) a line lived 2.5 s, and her answer to him alone takes longer;
     (3) reactions to a counted move took the gap the teaching line needed. A game that leads (API.game.leads) now hands its lines over with `voice.lead`: they wait in order, nothing pushes them out, his question goes first,
     and the game is told how it went: 'said' (her line is over), or 'late' / 'no answer' (then the game plays the recorded line). */
  const LEADS = () => !!(API.game && API.game.leads); let lq = [], lcur = null, dropAfter = 0, dropTill = 0;
  const leadEnd = (h, how, why) => { h.how = how; h.why = why || ''; if (h.bye && h.started) S.byeSaid = now(); if (lcur === h) lcur = null; lq = lq.filter(x => x !== h); L('SCRIPT', 'lead ' + how, h.text); LG('voice.cue', { lead: how, why: h.why, text: h.text.slice(0, 120), s: +(now() - h.t).toFixed(1) }); };
  function leadPump(t) {
    const h = lcur; if (h) { if (!h.started && S.lines > h.lines) { h.started = t; h.line = line; } if (h.started && !line && t - lastLineEnd > .12) { h.part = Math.min(1, (S.endShown || 0) / Math.max(1, S.endFull || 1)); return leadEnd(h, S.endWhy === 'barge-in' && h.part < .85 ? 'cut off' : 'said'); }
      if (!h.started && t - h.sent > (S.heardAt > h.sent ? 7 : 3.4)) { dropAfter = lastAudioId; dropTill = t + 6; return leadEnd(h, 'no answer', 'no sound in 3.4 s'); } if (t - h.sent > 16) return leadEnd(h, 'said'); return; }
    const n = lq[0]; if (!n) return; if (ws === null || S.linking || S.ending) return leadEnd(n, 'late', 'no connection'); if (S.lines <= (S.linkLines || 0) && t - (S.linkAt || 0) < 3) { n.t = t; return; }   /* her first words of this connection come by themselves: a line sent before them would be taken for them */
    /* who goes first: his words, and her answer to them. A noisy room also looks like talk: sound without any word is waited for 2 s, never longer */
    const noise = kidTalking() && t - S.kidSince > 2.5 && t - (S.wordAt || 0) > 2.5, busy = !!line || kidTalking() && !noise || S.think && t - S.think < 5 || !!ask && !line && t - ask.at < 5;
    if (busy || t - lastLineEnd < .25) { n.idle = 0; if (n.soft && t - n.t > 3) return leadEnd(n, 'late', 'a small word, too late'); if (t - n.t > (line ? 12 : 7)) leadEnd(n, 'late', 'no gap'); return; }
    if (send({ type: 'user_message', text: '[SAY] ' + n.text })) { lq.shift(); lcur = n; n.sent = t; dropTill = 0; /* a new line asked for: the service answers this one now */ n.lines = S.lines; S.think = t; S.sent.cues++; S.leads = (S.leads || 0) + 1; L('SCRIPT', 'cue', '[SAY] ' + n.text); LG('voice.cue', { text: '[SAY] ' + n.text.slice(0, 150) }); } else leadEnd(n, 'late', 'could not be sent');
  }
  API.voice = {
    get live() { return S.mode === 'live' && !S.linking && !S.ending && !!ws && ws.readyState === 1; }, get talking() { return !!line; }, get lines() { return S.lines; },
    lead(text, o = {}) { const h = { text, t: now(), sent: 0, started: 0, how: '', soft: !!o.soft, bye: !!o.bye }; if (h.soft && (lq.length || lcur)) { h.how = 'late'; return h; } lq = lq.filter(x => !x.soft || (leadEnd(x, 'late', 'a teaching line came'), false)); lq.push(h); active(); leadPump(now()); return h; },
    drop(h) { if (!h.how) { if (h === lcur && h.started && line) { staleBelow = Math.max(staleBelow, lastAudioId + 1); hush('the game went on'); } else if (h === lcur) { dropAfter = lastAudioId; dropTill = now() + 5; } leadEnd(h, 'dropped'); } },
    cut(why) { for (const h of [...lq]) leadEnd(h, 'dropped', why); if (lcur) this.drop(lcur); else if (line) { staleBelow = Math.max(staleBelow, lastAudioId + 1); hush('the game: ' + why); } S.think = 0; },
    note(text) { S.stateNote = text; note(text); },
    /* a recorded line in the middle of a live talk: her mouth, her words on the screen, and the live line of the same words is not played after it */
    rec(play, text) { if (S.mode !== 'live') return play(); if (line) hush('a recorded line'); S.recOk = true; let d = 0; try { d = play(); } finally { S.recOk = false; } if (AC) recUntil = AC.currentTime + d; S.recs = (S.recs || 0) + 1; ui.cap.textContent = text; ui.cap.style.opacity = 1; capUntil = now() + d + .3; return d; }, recEnd() { recUntil = 0; capUntil = 0; } };
  let noteBuf = [], noteAt = 0, q = null;
  const note = text => { if (S.mode !== 'live') return; noteBuf.push(text); if (!noteAt) noteAt = now() + .3; };
  const PRI = { BYE: 4, SAY: 3, DOOR: 3, NUDGE: 2, GAME: 1 };
  /* a game line that was kept silent and that she could not say in time must not vanish: its words go on the screen (no silent loss) */
  const lostSay = text => { S.lostSay = (S.lostSay || 0) + 1; ui.cap.textContent = text; ui.cap.style.opacity = 1; capUntil = now() + 2.5; };
  function cue(tag, text, life = cfg.cueLife) { if (S.mode !== 'live') return; if (tag === 'GAME' && !cfg.cue) return; if (q && PRI[q.tag] > PRI[tag]) return; if (q && q.tag === 'SAY' && tag === 'SAY') lostSay(q.text); q = { tag, text, t: now(), life }; }
  function pump() {
    const t = now(); if (LEADS()) leadPump(t); if (noteBuf.length && t >= noteAt) { const text = noteBuf.join(' '); noteBuf = []; noteAt = 0; if (send({ type: 'contextual_update', text })) { S.sent.notes++; L('SCRIPT', 'note', text); } }
    if (!q) return; if (LEADS() && (lcur || lq.length)) return; if (t - q.t > q.life) { L('SCRIPT', 'cue too old, dropped', q.tag + ' ' + q.text); if (q.tag === 'SAY') lostSay(q.text); LG('voice.cue', { dropped: 'too old', text: ('[' + q.tag + '] ' + q.text).slice(0, 160) }); q = null; return; }
    if (S.holdTill && t < S.holdTill) { if (q.tag === 'GAME') return; }
    if (talking() || kidTalking() || (S.think && t - S.think < 6)) return; if (q.tag === 'GAME' && t - lastLineEnd < cfg.gap) return; if (t - lastLineEnd < .6) return; if (q.tag === 'SAY' && t - q.t < .35) return;   /* [n13] a game line and his first word in the same instant: she then got two orders at once and explained herself aloud (29 Dec, real agent). A third of a second tells who speaks */
    const text = '[' + q.tag + '] ' + q.text, tag = q.tag; q = null; if (send({ type: 'user_message', text })) { S.sent.cues++; S.think = t; if (tag === 'BYE') S.byeSent = true; L('SCRIPT', 'cue', text); LG('voice.cue', { text: text.slice(0, 160) }); }
  }
  const fact = (text, say, mom) => { L('SCRIPT', 'fact', text); note(text); if (say && !LEADS()) /* [n16] the round says its own true reaction, together with the next line */ cue('GAME', text); if (mom) moment(mom); };

  /* game events (names fixed in mods/README.md). Praise follows real facts; a miss never becomes a spoken line (performance-feedback-ai: silence on misses) */
  const G = { step: '', row: {}, clean: {}, tries: 0, missRow: 0, first: {} }, one = p => ({ knees: 'knee', hips: 'hip', ribs: 'rib', shoulders: 'shoulder' }[p] || p || 'body'), num = n => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || n;
  const gameName = () => cfg.gameName || (CARRY && CARRY.game) || (API.CFG.uppulse ? 'the up groove' : API.CFG.wave ? 'the arm wave' : 'move play');
  const inGame = () => !!move || !!G.step;
  API.on('step', d => { G.step = String(d.id || ''); G.row = {}; G.missRow = 0; active(); M.lastGame = gameName(); fact(`New step in the game: ${G.step}${d.of ? ` (step ${d.i} of ${d.of})` : ''}.`); fbSay('step'); });
  API.on('lift', d => { active(); S.nudges = 0; G.tries++; const p = one(d.part), ok = d.grade === 'perfect' || d.grade === 'good'; if (!ok) return; G.missRow = 0; G.clean[p] = (G.clean[p] || 0) + 1; const r = G.row[p] = (G.row[p] || 0) + 1;
    if (cfg.rowMarks.includes(r)) fact(`${r} clean ${p} lifts in a row.`, true, `you did ${num(r)} clean ${p} lifts in a row`); else if (!G.first[p]) fact(`First clean ${p} lift${d.grade === 'perfect' ? ', right on the click' : ''}.`, true); G.first[p] = 1; fbSay('lift', d.part); });
  API.on('miss', d => { active(); G.tries++; G.row[one(d.part)] = 0; if (++G.missRow === 3) fact(`Three tries in a row did not land yet${d.why ? ' (' + cleanFact(d.why) + ')' : ''}. Stay warm; at most one tiny next-time tip.`); });   /* [CLI-FILL] 3 */
  API.on('streak', d => { active(); if (cfg.streakMarks.includes(d.n)) fact(`Streak: ${d.n} in a row.`, true, `you kept a streak of ${num(d.n)}`); });
  API.on('stepdone', d => { active(); const p = one(d.id), c = G.clean[p] || 0; fact(`Finished the ${d.id} step${c ? ` with ${c} clean lifts` : ''}.`, true); G.step = ''; });
  API.on('win', () => { active(); M.lastGame = gameName(); fact('The child finished the whole game: ' + gameName() + '.', true, 'you finished ' + gameName()); fbSay('win'); });
  /* without live voice: her recorded lines, only the ones the page names in "brain.fallback" (a game page speaks its own lines already) */
  const pick = v => Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
  function sayRec(n) { if (!n) return 0; if (!API.LINES[n]) { banner((ui.banner.textContent ? ui.banner.textContent + ' ' : '') + 'Missing recorded line: ' + n + '.'); return 0; } return API.say(n); }
  function fbSay(kind, part) { if (S.mode !== 'fallback' || API.talking) return; const f = cfg.fallback[kind]; sayRec(pick(f && !Array.isArray(f) && typeof f === 'object' ? f[part] : f)); }

  /* ---------- client tools: the service asks, the page checks and does (skill voice-first-avatar: "code owns the step change") ---------- */
  let move = null;
  const armUp = i => { const a = API.sm.arms[i]; return a[0][1] > .25 && a[1][1] > .3; };                       /* engine.js, step "until: hands": upper arm .25, forearm .3 */
  const MOVES = { hands_high: () => armUp(0) && armUp(1) && 'Both hands went up high.', one_hand_high: () => armUp(0) && armUp(1) ? 'Both hands went up high.' : armUp(0) ? 'The right hand went up high.' : armUp(1) && 'The left hand went up high.', go_low: () => API.sm.duck >= .32 && 'The child went down low.' };   /* engine.js remark(): "low" from duck .32; arms[0] is the child's right arm (engine.js look()) */
  const MOM = { 'Both hands went up high.': 'both your hands went up high', 'The right hand went up high.': 'your right hand went up high', 'The left hand went up high.': 'your left hand went up high', 'The child went down low.': 'you went down so low' };
  const TOOLS = {
    async remember(p) { const kind = String(p.kind || ''); if (kind === 'name') { const n = cleanName(p.value); if (!n) return 'Not saved: that is not a first name. Ask once more, kindly.'; for (const end = now() + 1.5; !heard(n) && now() < end;) await new Promise(r => setTimeout(r, 100));   /* the written words can arrive after the tool call: wait up to 1.5 s */
        if (!heard(n)) return 'Not saved: the child did not say that name. Ask once more, kindly.'; M.name = n; saveMem(); L('MEM', 'name', n); return 'Saved. Call the child ' + n + '.'; }
      if (kind === 'favourite_move') { const v = cleanFact(p.value).slice(0, 24); if (!v || !heard(v)) return 'Not saved: the child did not say that.'; M.favouriteMove = v; saveMem(); L('MEM', 'favourite move', v); return 'Saved.'; }
      return 'Not saved: only "name" and "favourite_move" can be remembered.'; },
    /* the door conversation: the service proposes, the page checks against what the child really said, then fires the SAME events the buttons fire */
    async set_name(p) { const n = cleanName(p.name); if (!n) return 'Not saved: that is not a first name. Ask once more, kindly.'; for (const end = now() + 1.5; !heard(n) && now() < end;) await new Promise(r => setTimeout(r, 100));
      if (!heard(n)) return 'Not saved: the child did not say that name. Ask once more, kindly.'; M.name = n; S.nameAt = now(); saveMem(); L('MEM', 'name', n); say1('name', { name: n, by: 'voice' }); if (HI && INGAME) return spoke() ? `Saved. You have already answered. If you say anything now, say exactly: "${hi('today')}"` : `Saved. Now say exactly this and nothing else: "${hi('named', n)}"`; if (spoke()) return 'Saved. You have already answered the child in this turn, so your question stands. If you say anything now, say only: "Which one?"'; return 'Saved. Call the child ' + n + '.' + (DOOR ? ' Now offer the games: ' + GAMES.map(g => g.label).join(', ') + '.' : ''); },
    async pick_game(p) { if (!DOOR) return 'This page has no games to open. Do not call pick_game here.'; const g = GAMES.find(x => x.id === String(p.game || '')); if (!g) return 'No such game. Use one of: ' + GAMES.map(x => x.id).join(', ') + '.';
      for (const end = now() + 1.5; !saidLately(20) && now() < end;) await new Promise(r => setTimeout(r, 100));   /* the written words can arrive after the tool call */
      if (!saidLately(20)) return 'Not opened: the child has not answered yet. Wait for the child to choose. Never choose for the child.'; L('SCRIPT', 'door pick', g.id); say1('pick', { game: g.id, by: 'voice' }); if (spoke()) return 'Opening ' + g.label + ' now. You have already answered in this turn. If you say anything now, say only: "Let\'s go!"'; return 'Opening ' + g.label + ' now. Say one short happy line about it, no question.'; },
    async start_game(p) { const g = String(p.game || ''); if (DOOR) return 'This page opens the big games. Use pick_game when the child has chosen one.'; if (INGAME) return 'The game on this page runs by itself. Do not start another one.'; if (!MOVES[g]) return 'No such game. Use hands_high, one_hand_high or go_low.'; if (move) return 'A game is already running: ' + move.id + '. Wait for its [GAME] note.';
      if (API.pl.src !== 'cam') return 'The camera is off, so you cannot see moves. Do not pretend to see. Just chat, or ask the child to tap "Play with my camera" next time.';
      move = { id: g, t0: now(), hold: 0 }; M.lastGame = 'move play'; active(); L('SCRIPT', 'move game on', g); return 'Started: ' + g + '. Wait. A [GAME] note will tell you what the camera saw. Say nothing about the result before it.'; },
    async cheer(p) { if (now() - (S.cheerAt || -9) < 6) return 'Too soon after the last cheer.';                       /* skill live-avatar-v2v-lips: cheer gaps >= 6 s */
      const big = p.size === 'big'; S.cheerAt = now(); cheerT = 1.9; API.go(API.mover('cheer'), .22); API.smile = 1; API.gold = 1; API.burst(big ? 46 : 20, 0, 1.0, .35, big ? 1.25 : .9); API.snd('win', big ? .8 : .4); return 'Done.'; }   /* engine.js freezeStep: 46 sparks, power 1.25, 1.9 s */
  };
  /* [n13] she sometimes speaks first and calls the tool after it, in one turn. The tool's answer then makes her speak a second time; told "now offer the games" she had nothing left to say and
     said so aloud ("I already said it all above, so nothing more from me", 29 Dec, real agent). So the page tells her what she may still say. */
  const spoke = () => (S.toldAt || 0) > (S.heardAt || 0) && now() - S.toldAt < 6;
  const saidLately = s => { const t = now(); return S.heard.some(([at, x]) => t - at < s && at > (S.nameAt || 0) && /\p{L}/u.test(x)); };   /* the child said something (anything) in the last s seconds. No word list: only "did the child answer at all" */
  const heard = v => { const t = now(), w = v.toLowerCase(); return S.heard.some(([at, s]) => t - at < 40 && s.toLowerCase().split(/[^\p{L}'-]+/u).includes(w)) || (/\s/.test(w) && S.heard.some(([at, s]) => t - at < 40 && s.toLowerCase().includes(w))); };
  async function runTool(c) { const f = TOOLS[c.tool_name]; let result, is_error = false; try { if (!f) throw new Error('This page has no tool called ' + c.tool_name + '.'); result = await f(c.parameters || {}); } catch (e) { result = String(e.message || e); is_error = true; } L('SCRIPT', 'tool ' + c.tool_name, { p: c.parameters, result, is_error }); LG('voice.tool', { name: String(c.tool_name).slice(0, 30), ok: !is_error && !/^Not /.test(String(result)), result: String(result).slice(0, 120) }); send({ type: 'client_tool_result', tool_call_id: c.tool_call_id, result: String(result), is_error }); }
  const busyBody = () => cheerT > 0 || INGAME, frame = wide => { const n = wide ? cfg.shotWide : cfg.shotTalk; if (n && S.shot !== n) { S.shot = n; API.shot = n; } };
  function moveGame(dt) { if (!move) return; const hit = API.pl.seen && MOVES[move.id](); move.hold = hit ? move.hold + dt : 0; const t = now() - move.t0;
    if (hit && move.hold >= .18) { move = null; active(); S.nudges = 0; fact(hit, true, MOM[hit]); }                 /* engine.js "until: hands": more than 8 looks of 20 ms */
    else if (t > cfg.moveWait) { move = null; fact(API.pl.seen ? `No clear move was seen in ${cfg.moveWait} seconds.` : 'The camera cannot see the child in the picture right now.', true); } }

  /* ---------- the visit: start, caps, nudges, goodbye, fallback ---------- */
  /* [n7] ONE start at a time: a second `start` (a second tap, a second button) while the grown-up check or the microphone question is still open must not open a second talk */
  async function begin() { if (starting) { L('VOICE', 'a second start while the first is still opening: ignored'); LG('voice.note', { text: 'a second start was ignored' }); return; } starting = true; try { await begin1(); } finally { starting = false; } }
  async function begin1() {
    if (S.mode === 'live' && S.ending) end('again'); if (S.mode === 'connecting' || S.mode === 'live') return; if (API.MUTE) { S.mode = 'off'; L('VOICE', 'voice=off in the address bar: the brain stays off'); say1('voice', { on: false, why: 'voice=off' }); return; }
    AC = API.AC; if (!AC) return fallback('this browser gave no sound');
    hookRecorded(); Object.assign(S, { t0: now(), tLive: 0, nudges: 0, ending: '', endAt: 0, byeSent: false, byeSaid: 0, byeBy: 0, fbHi: false, lines: 0, think: 0, heard: [], int: null }); Object.assign(G, { step: '', row: {}, clean: {}, tries: 0, missRow: 0, first: {} }); staleBelow = 0; lastLineEnd = -9; lastAudioId = 0; recUntil = 0; Object.assign(ear, { ct: -1, ctAt: now(), bad: 0, tryAt: 0, auto: 0, from: 0 }); Object.assign(S, { reAt: 0, linking: false, wordAt: 0, vadAt: 0, talkS: 0, level: 0, rxAt: 0, linkAt: 0, stuckAt: 0, holdMsg: 0, noAnswer: 0, missAt: 0, missNext: 0, missMsg: 0, overV: 0, overS: 0, holdTill: 0, saidT: '' }); S.sent = { notes: 0, cues: 0, audio: 0, pongs: 0, sec: 0 }; ask = null; lastResp = 0; active(); M = loadMem(); if (pendName && !M.name) M.name = pendName; if (DIRECT && !M.name) M.name = cleanName(D0.name); if (SAME) { if (SAME.name && !M.name) M.name = SAME.name; M.lastGame = RET ? RET.game || M.lastGame : gameName(); M.visits = Math.max(1, M.visits); } else M.visits++;   /* [n7] the game opened from the door is the same visit */   /* this visit counts, and is written down, only once live voice is really on (a no at the gate leaves nothing on the phone) */ if (ui.fg) ui.fg.hidden = true; if (ui.tap) ui.tap.hidden = true; banner('');
    if (!cfg.agentId && !cfg.signedUrl && !cfg.ws && !(local && API.Q.get('brainws'))) return fallback('it is not set up on this page');
    /* with the guard add-on on the page, its grown-up gate (a sum a young child cannot do) is THE gate, and its lock sits on the microphone itself */
    if (GD()) { if (!(API.CFG.guard && API.CFG.guard.voice === true)) return fallback('the grown-up screen of this page still says the microphone is off ("guard": {"voice": true} is missing)'); if (!(await GD().ask('voice'))) return fallback('A grown-up chose the recorded lines', 'info'); }
    else if (cfg.consent) { let ok = !!SAME, no = false; const LS = !!(DIRECT && window.LISTEN && LISTEN.can); S.wantEars = ''; try { if (localStorage.getItem(OK2_KEY) === 'yes') S.wantEars = 'told'; } catch (e) { }   /* [n7] the grown-up said yes at the door in this very visit: no second question in the game, and none on the way back */ try { ok = ok || localStorage.getItem(LS ? OK2_KEY : OK_KEY) === 'yes'; no = !ok && sessionStorage.getItem(NO_KEY) === '1' && !S.askAgain; } catch (e) { } S.askAgain = false;
      if (no) return saidNo();   /* [n13] a no holds for the whole visit (this tab): not asked twice */ if (!ok && !(await askGrownUp())) { try { sessionStorage.setItem(NO_KEY, '1'); } catch (e) { } return saidNo(); } try { sessionStorage.removeItem(NO_KEY); } catch (e) { } }
    await goLive();
  }
  function saidNo() { fallback('A grown-up chose the recorded lines', 'info'); if (!DOOR) return; banner('Recorded voice is on.', 'info', ['Turn on live voice', () => { S.askAgain = true; begin().catch(e => fallback(String(e && e.message || e))); }]); const t0 = ui.banner.textContent; setTimeout(() => { if (ui.banner.textContent === t0) banner(''); }, 8000); }   /* 8 s: long enough to read and tap, then her face is free again */
  function fallback(why, kind = 'err', mid = false) { closeLive(); if (line) hush('fallback'); q = null; noteBuf = [];
    if (GP) { /* a game page speaks its own recorded lines: the brain steps out, says why once (red for a failure), and changes nothing else */
      S.offWhy = why; S.mode = 'off'; say1('voice', { on: false, why, ears: S.wantEars || '' }); ui.badge.hidden = ui.bye.hidden = true; ui.cap.style.opacity = ui.kid.style.opacity = 0; L('VOICE', 'live voice off on a game page', why);
      if (DIRECT && kind !== 'info' && !mid) { banner('No live voice right now' + (/limit|quota|daily|4300/i.test(why) ? ' (its talks for today are used up)' : '') + '. This is my recorded voice.', 'info'); L('VOICE', 'direct: no talk', why); LG('voice.error', { text: 'direct start, no live talk: ' + String(why).slice(0, 120) }); const t0 = ui.banner.textContent; setTimeout(() => { if (ui.banner.textContent === t0) banner(''); }, 9000); return; }
      if (mid && LEADS()) { const text = 'No connection. I go on with my recorded voice.'; banner(text, 'info'); setTimeout(() => { if (ui.banner.textContent === text) banner(''); }, 5000); return; }   /* [n16] a small plain sign, and the game goes on */
      if (kind !== 'info') { const text = 'Live voice is off: ' + why + '. Nova is using her recorded lines.'; if (GD()) { GD().banner(text); L('VOICE', 'banner', text); } else banner(text, 'err', ['Try again', () => begin().catch(e => fallback(String(e && e.message || e)))]); } return; }
    S.mode = 'fallback'; say1('voice', { on: false, why }); ui.badge.hidden = false; ui.bye.hidden = false; setBadge('Watching');
    banner(kind === 'info' ? why + '. Nova is using her recorded lines.' : 'Live voice is off: ' + why + '. Nova is using her recorded lines.', kind);
    const f = cfg.fallback, n = mid ? pick(f.back) : !S.fbHi && pick(f.hi); S.fbHi = true; if (n) sayRec(n); else if (!mid && !API.game && !f.hi) banner(ui.banner.textContent + ' This page has no recorded hello.', kind); }
  function bye(why) { if (S.ending || S.mode === 'done' || S.mode === 'off') return; S.ending = why; L('SCRIPT', 'goodbye', why);
    if (GP && (why !== 'done' || S.byeSaid && now() - S.byeSaid < 15 /* [n16] the round has just said goodbye with her voice: not a second one */)) { S.byeSent = true; S.byeBy = now() + 12; if (!line) S.endAt = now() + .05; return; }   /* the game goes on: live voice ends after her current line, without a goodbye; the recorded lines take over */
    if (S.mode === 'live') { const one_ = M.best[0] ? ' One true thing from today or before: ' + M.best[0] + '.' : ' No move was reported to you: praise none, just thank the child for playing.'; cue('BYE', ({ time: 'Play time is over for today.', quiet: 'The child has been quiet for a long time.', button: 'The child tapped the Bye button.', done: 'The game is finished.' }[why] || 'Time to stop.') + one_, 12); S.byeBy = now() + 12; }
    else { const d = sayRec(pick(cfg.fallback.bye)); S.endAt = now() + d + .4; } }
  function end(why) { if (S.mode === 'done' || S.mode === 'off') return; const was = S.mode; closeLive(); if (line) hush('end'); q = null; move = null; S.ended = why; S.mode = 'done';
    const top = Object.entries(G.clean).sort((a, b) => b[1] - a[1])[0]; if (!M.favouriteMove && top && top[1] >= 4) M.favouriteMove = top[0] + ' lifts'; saveMem();          /* her best part today, unless the child named a favourite */
    ui.badge.hidden = ui.bye.hidden = true; ui.cap.style.opacity = ui.kid.style.opacity = 0; if (talkMove) { talkMove = false; if (!busyBody()) API.go(API.mover('idle'), .5); } L('SCRIPT', 'visit over', { why, was, s: +(now() - S.t0).toFixed(1) });
    say1('voice', { on: false, why });
    if (GP) { S.mode = 'off'; if (DOOR && was === 'live' && !document.hidden && /^(cap|quiet|agent|time|hidden)$/.test(why)) banner(why === 'quiet' ? 'I heard nobody for a while, so the live talk is closed.' : 'The live talk is over.', 'info', ['Talk again', () => begin().catch(e => fallback(String(e && e.message || e)))]); return; }   /* the game owns its own start screen and its own end */
    if (API.CFG.start !== 'auto' && $('go')) { $('go').hidden = false; $('cam').textContent = 'Play again'; $('cam').disabled = false; if ($('nocam')) $('nocam').hidden = true; if (ui.fg) ui.fg.hidden = false; } else if (ui.tap) ui.tap.hidden = false; }
  /* the clock that must not stop with the pictures: caps and the hidden page are checked on a timer, not on drawn frames */
  function safety() {
    if (S.mode !== 'live' && S.mode !== 'fallback') return; const t = now(), age = t - S.t0;
    if (document.hidden) { S.hiddenAt = S.hiddenAt || t; if (t - S.hiddenAt > cfg.caps.hidden) return end('hidden'); } else S.hiddenAt = 0;
    if (age >= cfg.caps.session) return end('cap');
    if (S.mode === 'live') { linkWatch(t); if (S.mode !== 'live') return; askWatch(t); if (S.missMsg && (t > S.missMsg || t - (S.wordAt || 0) < 1)) { S.missMsg = 0; S.holdMsg = 0; micMsg(''); } missWatch(t); earWatch(t); lineOver(); pump(); }
    if (S.endAt && t >= S.endAt) return end(S.ending || 'end'); if (S.ending) { if (S.byeBy && t > S.byeBy) end(S.ending); return; }
    if (age >= cfg.caps.bye) return bye('time');
    if (S.mode === 'live') { if (!LEADS() && (talking() || kidTalking() || q || (S.think && t - S.think < 6))) return; if (LEADS() && (talking() || kidTalking())) return; if (LEADS() && G.step) S.lastActive = t; if (t - S.lastActive >= cfg.caps.silence) { if (S.nudges >= cfg.caps.nudges) return bye('quiet'); S.nudges++; active(); cue('NUDGE', S.nudges + ' of ' + cfg.caps.nudges, 4); pump(); }
      else if (t - (S.actAt || 0) > 5 && t - S.lastActive < 1 && !kidTalking()) { S.actAt = t; send({ type: 'user_activity' }); } }   /* a dancing child is not a silent child: keeps the service's own timeout away */
  }
  const timer = setInterval(safety, 200);
  addEventListener('pagehide', () => { clearInterval(timer); closeLive(); });
  /* [n7] the door opens a game while live voice is on: leave the note for the game page (this tab only), else take an old one away. A game page that is left: the talk closes now. */
  API.on('door', d => { const to = d && d.to; if (DOOR) { try { const g = GAMES.find(x => x.page === to); if (g && S.mode === 'live') { sessionStorage.setItem(CARRY_KEY, JSON.stringify({ live: true, t: Date.now(), name: M.name || '', game: g.label, page: g.page, n: RET ? RET.n + 1 : 0 })); LG('voice.note', { text: 'live voice goes on in the game ' + g.label }); } else sessionStorage.removeItem(CARRY_KEY); } catch (e) { } } else { if ((CARRY || S.direct) && to) try { sessionStorage.setItem(CARRY_KEY, JSON.stringify({ live: true, back: true, t: Date.now(), name: M.name || CARRY && CARRY.name || '', game: gameName(), page: to, n: CARRY ? CARRY.n : 0 })); LG('voice.note', { text: 'back to the live door' }); } catch (e) { } /* [n13] */ if (S.mode === 'live' || S.mode === 'connecting') end('leave'); } });
  document.addEventListener('freeze', () => { if (S.mode === 'live') end('hidden'); });   /* [n16] a phone that puts a hidden page to sleep stops every timer: the talk is closed now, or the service waits for it (and counts) for more than a minute */
  document.addEventListener('visibilitychange', () => { if (document.hidden) L('VOICE', 'page hidden: microphone paused'); });
  /* what the child did with a finger: the same events, told to her as facts (a typed name or a tapped game is true, so she may react to it) */
  let pendName = '';
  API.on('name', d => { if (!d || d.by === 'voice' || d.by === 'memory') return; const n = cleanName(d.name); if (d.by === 'session') { pendName = n; return; } if (S.mode !== 'live') return;
    if (HI && INGAME) { if (n) { M.name = n; saveMem(); } return cue('DOOR', n ? `The child typed their name: ${n}. Say exactly this and nothing else: "${hi('named', n)}"` : `The child gives no name today. Say exactly this and nothing else: "That's okay! ${hi('today')}"`, 8); }
    if (n) { M.name = n; saveMem(); cue('DOOR', `The child typed their name: ${n}. React to the name in one short line, then offer the games.`, 8); } else cue('DOOR', 'The child chose to give no name today. Say that is fine in one short line, then offer the games.', 8); });
  API.on('pick', d => { if (!d || d.by === 'voice' || S.mode !== 'live') return; const g = GAMES.find(x => x.id === d.game); if (g) cue('DOOR', `The child tapped the game button: ${g.label}. It opens now. Say one short happy line about it, no question.`, 4); });
  API.on('chat', d => { if (d && S.mode === 'connecting' && (d.text || d.intent) && d.by !== 'voice') { S.early = String(d.text || '').slice(0, 80); return; } if (!d || S.mode !== 'live') return; active(); S.nudges = 0;
    if (d.by === 'typed' && d.text) ownLine(String(d.text).slice(0, 80));   /* typed words are his own turn, like speech */
    else if (d.intent) { if (LEADS() && /^(again|skip|slow|ready|left|right|tired)$/.test(d.intent)) return; /* [n16] the game itself tells her what the tap did */ if (/^(again|skip|back)$/.test(d.intent) && INGAME) note('The child tapped the button "' + cleanFact(d.text) + '".'); else ownLine(cleanFact(d.text)); } });   /* a tapped "Hi Nova" is a line of his too. Until 28 Dec it went out as a silent note, so she never answered it */
  API.on('start', () => begin().catch(e => fallback(String(e && e.message || e))));
  API.on('done', () => { if (GP && S.mode === 'live') bye('done'); });                                   /* the game is over: one goodbye, then the voice closes (no open line that costs money) */
  if (GD()) GD().on('pause', () => { if (S.mode === 'live' || S.mode === 'connecting') { L('VOICE', 'the guard paused the page: live voice closed'); end('paused'); } });   /* hidden tab or break: the guard lets the microphone go, so the talk ends too */
  if (API.CFG.start === 'auto') { ui.tap = document.createElement('button'); ui.tap.id = 'btap'; ui.tap.textContent = 'Talk with Nova'; ui.tap.onclick = async () => { ui.tap.hidden = true; await API.sound(); begin().catch(e => fallback(String(e && e.message || e))); }; document.body.appendChild(ui.tap); }

  window.__brain = { get pending() { return starting; }, get kid() { return kidTalking(); }, get think() { return !!(S.think && now() - S.think < 6); },
    /* [n19 live] a page file in her live voice goes through the one mouth, so it can be stopped at a word and said again from its last sentence */
    file(n, x) { S.recOk = true; let d = 0; try { d = API.say(n, 2, x); } finally { S.recOk = false; } this.hold(d, x ? '' : (API.LINES[n] || {}).t); return d; }, cutFile() { recUntil = 0; S.holdTill = 0; capUntil = 0; }, resay(t) { S.saidT = ''; cue('SAY', t, 5); }, note,
    get busy() { return kidTalking() || !!(S.think && now() - S.think < 6); }, skip(why) { if (S.mode !== 'live') fallback(why, 'info'); },
    /* [n18] the page says a line in her live voice from a file: she waits with her own words until it is over, and is told what was said */
    hold(d, t) { if (S.mode !== 'live') return; recUntil = AC.currentTime + d; S.holdTill = Math.max(S.holdTill || 0, now() + d); active(); if (t) { ui.cap.textContent = t; ui.cap.style.opacity = 1; capUntil = now() + d + .4; note(`You have just said: "${t}"`); } },
    cfg, S, logs, GP, carry: CARRY, direct: DIRECT, ret: RET, get micStream() { return micStream; }, get mem() { return M; }, get line() { return line; }, get q() { return q; }, get ask() { return ask; }, get ws() { return ws; }, get move() { return move; }, forget, bye, end, vars, lettersToCues, audible: () => !!line && AC.currentTime < line.end, state: () => S.state };
  return {
    before(dt) {
      if (S.mode === 'live') { lips(); moveGame(dt); if ($('say')) $('say').style.opacity = 0; }
      if (S.mode !== 'live' && S.mode !== 'fallback') return;
      if (cheerT > 0 && (cheerT -= dt) <= 0) { API.go(API.mover(line ? 'talk' : 'idle'), .4); talkMove = !!line; API.smile = .7; }
      frame(cheerT > 0 || !!move || !!S.wave);          /* wide for a cheer, a move game and the hello wave (her hand must stay in the picture); close for talk */ { const y = $('you'), up = !!y && y.style.opacity === '1'; if (up !== S.byeUp) { S.byeUp = up; ui.bye.style.bottom = up ? (y.offsetHeight + 30) + 'px' : ''; } }
      if (!line && ui.cap.style.opacity !== '0' && now() - lastLineEnd > .8 && now() > capUntil) ui.cap.style.opacity = 0; if (S.kidShow && now() > S.kidShow) { S.kidShow = 0; ui.kid.style.opacity = 0; }
      if (S.mode === 'fallback') return setBadge('Watching');
      const t = now(); if (S.barK && t - (S.levelAt || 0) > 1.2) bar(0); label();
      if (S.wasKid && !kidTalking() && !line && Math.max(S.wordAt || 0, S.vadAt || 0) > t - 1.5 && !(S.think && t - S.think < 6)) S.think = t; S.wasKid = kidTalking();   /* he stopped, the service heard him: she is thinking */
      /* the service of 28 Dec 2026 accepts the event for words-while-speaking but does not send it to this agent, so his turn shows at once like this, and the sentence replaces it the moment it comes */
      if (t - (S.wordAt || 0) > 1.2 && !line && ui.mic.hidden && !inGame()) { const w = kidTalking() && t - S.kidSince > .12 ? 'I hear you…' : S.think && t - S.think < 6 && S.hearing ? 'Got it! One moment…' : ''; if (w) { if (ui.kid.textContent !== w) ui.kid.textContent = w; ui.kid.dataset.f = '0'; ui.kid.style.opacity = 1; S.kidShow = t + .8; if (kidTalking()) S.hearing = 1; } }
      setBadge(line ? 'Talking' : kidTalking() ? 'Listening' : S.think && t - S.think < 6 ? 'Thinking' : inGame() || INGAME ? 'Watching' : 'Listening');
    },
    /* she nods while the child speaks: first after 2.5 s, then every 3.5 to 12 s (TANDE study, skill live-avatar-v2v-lips; measured on adults, QUESTION for kids) */
    after(dt) { if (S.mode !== 'live' || !API.B.Head) return; const t = now(); if (kidTalking()) { if (!nodAt) nodAt = S.kidSince + 2.5; if (t >= nodAt) { nodT = t; nodAt = t + 3.5 + Math.random() * 8.5; } } else nodAt = 0; const k = (t - nodT) / .45; if (k >= 0 && k < 1) API.B.Head.rotateX(Math.sin(k * Math.PI) * .13); }
  };
}
