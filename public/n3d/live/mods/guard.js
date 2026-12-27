/* guard: the safety add-on for Nova (27 Dec 2026). A page turns it on with "mods": ["guard", ...]; pages without it are untouched.
   List it FIRST, so its lock is in place before any other add-on can ask for the camera or the microphone.
   What it does, all on the phone, nothing is sent anywhere:
   1. Grown-up gate before the camera or the microphone can open (a lock on the browser's own camera call, plus the start button).
   2. Play-time cap with a kind break screen.
   3. Hidden tab: the game stops, the sound stops, the camera is let go. A tap brings it back.
   4. Red banners for anything that fails (file, camera, code, safety rule), instead of silence.
   5. Lost 3D picture: the game waits, the picture is rebuilt, the game goes on.
   6. No link a child can tap leads out of the game.
   Settings in the page json, all optional: "guard": { capMin, restMin, moreMin, askDays, voice, voiceNote, policy, text: { any line below } }
   For other add-ons: window.NovaGuard = { ok(kind), ask(kind), banner(text), paused(), on('pause'|'resume', fn) }, kind = 'camera' | 'voice'.
   Kept on the phone (localStorage "nova.guard.v1"): the date of the grown-up's yes, and the minutes played. No name, no picture, no sound. */

const KEY = 'nova.guard.v1';
const TEXT = {
  gate: 'For a grown-up',
  camT: 'The camera',
  voiceT: 'Live voice',
  cam1: 'Nova uses the camera to see how your child moves.',
  cam2: 'The camera picture stays on this phone. Nothing is recorded.',
  cam3: 'The microphone is off in this game.',
  cam3v: 'Live voice is a separate question. It stays off until you say yes.',
  camYes: 'Yes, turn on the camera',
  camNo: 'No camera',
  voice1: 'Live voice lets Nova hear your child and answer.',
  voice2: 'For this, your child\u2019s voice leaves this phone. It goes over the internet to a voice service (ElevenLabs).',
  voice3: 'If you say no, Nova only uses her ready-made lines.',
  voiceYes: 'Yes, turn on live voice',
  voiceNo: 'No live voice',
  check: 'Grown-up check',
  checkHelp: 'Ask a grown-up to tap the answer.',
  off: 'The camera stays off. You can play with your finger.',
  voiceOff: 'Live voice stays off.',
  breakT: 'Break time!',
  break1: 'You danced for {m}. Nova is getting a drink of water.',
  break2: 'Come back in {r}.',
  breakReady: 'Nova is ready again!',
  breakGo: 'Play',
  more: 'Grown-ups: more time',
  moreT: 'A little more time?',
  moreYes: 'Yes, {m} more minutes',
  moreNo: 'Keep the break',
  backT: 'Nova waited for you!',
  back1: 'The game stopped while you were away.',
  backGo: 'Keep playing',
  grown: 'Grown-ups',
  grownOn: 'The camera is allowed on this phone since {d}.',
  grownNot: 'The camera has not been allowed on this phone.',
  grownOff: 'Take the yes back',
  close: 'Close',
  kept: 'Kept on this phone only: the date of your yes, and the minutes played.',
  eCam: 'The camera did not open, so Nova plays with your finger. To use the camera, allow it in the browser settings and load the page again.',
  eCamNone: 'No camera was found, so Nova plays with your finger.',
  eCamBack: 'The camera did not come back. Nova cannot see you now.',
  retry: 'Try again',
  eMic: 'The microphone did not open. Live voice is off.',
  eFile: 'A file is missing: {f}',
  eNet: 'A file did not load. Is the internet on? ({f})',
  eCode: 'Something stopped working: {f}',
  eRule: 'Blocked by the safety rules: {f}',
  eGl: 'The picture stopped. Bringing Nova back\u2026',
  eGlDead: 'Nova could not come back.',
  eGlEnv: 'The picture is back, but the light could not be rebuilt.',
  reload: 'Load again',
  ok: 'OK',
};
const ICON = {
  cam: 'M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm8 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z',
  phone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 3v13h8V5zm2.6 9.4 4.7-4.7 1.1 1.1-5.8 5.8-2.9-2.9 1.1-1.1z',
  mic: 'M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3zm-7 9h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.9V21h-2v-3.1A7 7 0 0 1 5 11z',
  micOff:
    'M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3zm-7 9h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.9V21h-2v-3.1A7 7 0 0 1 5 11zM3.2 4.6 4.6 3.2 20.800 19.400 19.400 20.800z',
  cloud: 'M7 19a5 5 0 0 1-.6-9.960A6 6 0 0 1 18 9.500 4.500 4.500 0 0 1 17.500 19zm4-3h2v-3h2.500L12 9.500 8.500 13H11z',
  star: 'M12 2l2.9 6.300 6.900.800-5.100 4.700 1.400 6.800L12 17.200 5.900 20.600l1.400-6.800L2.200 9.100l6.900-.800z',
  warn: 'M12 2 1 21h22zm-1 7h2v6h-2zm0 8h2v2h-2z',
};
const CSS = `
:host{all:initial}
*{box-sizing:border-box;font-family:"Baloo 2","Nunito",system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
.banners{position:fixed;left:10px;right:10px;top:max(10px,env(safe-area-inset-top));z-index:90;display:flex;flex-direction:column;gap:6px;pointer-events:none}
.nb-banner{pointer-events:auto;display:flex;gap:10px;align-items:flex-start;background:#c62828;color:#fff;border:2px solid #fff;border-radius:14px;padding:11px 12px;font:700 16px/1.3 system-ui,sans-serif;box-shadow:0 4px 14px #0006}
.nb-banner svg{flex:none;width:22px;height:22px;margin-top:1px;fill:#fff}.nb-banner span{flex:1;min-width:0;overflow-wrap:anywhere}
.nb-banner button{flex:none;font:800 15px/1 system-ui,sans-serif;color:#c62828;background:#fff;border:0;border-radius:999px;padding:9px 13px;min-height:36px;cursor:pointer}
.veil{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:max(14px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));background:#1a0e38cc;overflow:auto}
.card{width:min(100%,380px);max-height:100%;overflow:auto;background:#fff;color:#34205f;border-radius:26px;padding:20px 18px 18px;box-shadow:0 12px 40px #0008;display:flex;flex-direction:column;gap:12px}
.card.kid{text-align:center;align-items:center;padding:28px 20px 22px}
.tag{align-self:flex-start;font:800 13px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;background:#efe9fb;color:#5b3fa6;border-radius:999px;padding:7px 11px}
h2{margin:0;font-weight:800;font-size:25px;line-height:1.15}.kid h2{font-size:32px}
.line{display:flex;gap:11px;align-items:flex-start;font-weight:600;font-size:17px;line-height:1.32}
.line svg{flex:none;width:26px;height:26px;padding:4px;border-radius:9px;background:#efe9fb;fill:#5b3fa6;margin-top:1px}
.line.strong{font-weight:800}.kid p{margin:0;font-weight:600;font-size:19px;line-height:1.35}
.big{width:74px;height:74px;border-radius:50%;background:#ffd23f;display:flex;align-items:center;justify-content:center}.big svg{width:44px;height:44px;fill:#34205f}
.check{background:#f6f3fc;border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:9px}
.q{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:800;font-size:17px}
.q b{font-size:22px;white-space:nowrap}.q output{display:inline-block;min-width:66px;text-align:center;font:800 22px/1 system-ui,sans-serif;background:#fff;border:2px solid #cbbcf0;border-radius:10px;padding:7px 6px;margin-left:6px}
.check.done output{border-color:#1b8a4b;color:#1b8a4b}.help{font-weight:700;font-size:15px;color:#5b3fa6;min-height:20px}
.keys{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.keys button{font:800 21px/1 system-ui,sans-serif;color:#34205f;background:#fff;border:2px solid #dcd2f3;border-radius:12px;min-height:46px;padding:0;cursor:pointer}
.keys button:active{background:#efe9fb}
.btn{font-weight:800;font-size:20px;line-height:1.1;border:0;border-radius:999px;padding:16px 18px;min-height:54px;width:100%;background:#ffd23f;color:#34205f;cursor:pointer}
.btn.s{background:#efe9fb;color:#34205f;font-size:18px;min-height:50px;padding:13px 18px}.btn.t{background:none;color:#5b3fa6;font-size:16px;min-height:44px;padding:8px;text-decoration:underline}
.btn[disabled]{opacity:.42;cursor:default}.btn:focus-visible,.keys button:focus-visible,.pill:focus-visible{outline:4px solid #7b5cd6;outline-offset:2px}
.small{font-weight:600;font-size:14px;line-height:1.3;color:#5d4c86;overflow-wrap:anywhere}
.note{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(34px,env(safe-area-inset-bottom)) + 150px);z-index:70;width:max-content;max-width:88vw;background:#fff;color:#34205f;font-weight:700;font-size:17px;line-height:1.25;text-align:center;padding:10px 16px;border-radius:16px;box-shadow:0 4px 14px #0005}
.pill{position:fixed;right:10px;top:max(10px,env(safe-area-inset-top));z-index:60;font:700 14px/1 system-ui,sans-serif;color:#34205f;background:#ffffffd9;border:0;border-radius:999px;padding:10px 13px;min-height:40px;cursor:pointer}
@keyframes nbin{from{transform:translateY(10px)}to{transform:none}}.card,.nb-banner{animation:nbin .22s ease-out}   /* never fade in: a card must be readable even if the animation never runs */
@keyframes nbno{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}.check.miss{animation:nbno .25s 2}
@media (prefers-reduced-motion:reduce){.card,.nb-banner,.check.miss{animation:none}}
@media (max-height:640px){.card{gap:8px;padding:14px}.line{font-size:15px}h2{font-size:21px}.keys button{min-height:40px}}
`;

export async function make(API) {
  const { $, CFG, Q, T, renderer } = API;
  const G = Object.assign({ capMin: 15, restMin: 10, moreMin: 5, askDays: 30, voice: false, voiceNote: '', policy: '' }, CFG.guard),
    S = Object.assign({}, TEXT, G.text);
  const fill = (s, o) => s.replace(/\{(\w)\}/g, (m, k) => o[k] ?? ''),
    wait = ms => new Promise(r => setTimeout(r, ms));
  /* the address bar may only make the cap shorter (for tests), never longer */
  const lower = (v, q) => {
      const n = +Q.get(q);
      return n > 0 ? Math.min(v, n) : v;
    },
    cap = lower(G.capMin, 'gcap') * 60,
    rest = lower(G.restMin, 'grest') * 60,
    grace = Math.min(60, cap * 0.2);
  const GS = (window.GUARD = {
    v: 1,
    asked: 0,
    blocked: 0,
    opened: 0,
    declined: 0,
    lost: 0,
    restored: 0,
    links: 0,
    banners: [],
    cap,
    rest,
    get state() {
      return { paused, why: [...why], ok: { ...ok }, sec: +st.sec.toFixed(1), rest: st.rest, card: card ? card.kind : '', camOff };
    },
  });

  /* ---------- what is kept on the phone ---------- */
  const mem = {};
  let canStore = true;
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
      canStore = false;
      return mem;
    }
  };
  const st = Object.assign({ ok: {}, sec: 0, rest: 0, at: 0 }, read()),
    ok = { camera: false, voice: false };
  const keep = () => {
    st.at = Date.now();
    try {
      if (canStore) localStorage.setItem(KEY, JSON.stringify(st));
    } catch (e) {
      canStore = false;
    }
  };
  for (const k of ['camera', 'voice']) ok[k] = !!(G.askDays > 0 && st.ok[k] && Date.now() - st.ok[k] < G.askDays * 864e5);
  if (st.at && Date.now() - st.at > rest * 1000 && !(st.rest > Date.now())) st.sec = 0; /* a pause as long as a break already happened */

  /* ---------- the screen parts (in their own closed-off style box) ---------- */
  const host = document.createElement('div');
  host.id = 'guard';
  const root = host.attachShadow({ mode: 'open' });
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const icon = n => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
      p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', ICON[n]);
    s.append(p);
    return s;
  };
  const style = el('style');
  style.textContent = CSS;
  const banners = el('div', 'banners'),
    veil = el('div', 'veil'),
    note = el('div', 'note'),
    pill = el('button', 'pill', S.grown);
  veil.hidden = note.hidden = pill.hidden = true;
  note.setAttribute('aria-live', 'polite');
  root.append(style, banners, veil, note, pill);
  document.body.append(host);

  /* red banners: one per message, newest three */
  const shown = new Map();
  function banner(text, o = {}) {
    const id = o.id || text;
    unbanner(id);
    GS.banners.push(text);
    if (GS.banners.length > 30) GS.banners.shift();
    const b = el('div', 'nb-banner');
    b.setAttribute('role', 'alert');
    b.append(icon('warn'), el('span', '', text));
    const btn = el('button', '', o.btn ? o.btn[0] : S.ok);
    btn.onclick = () => {
      unbanner(id);
      if (o.btn) o.btn[1]();
    };
    b.append(btn);
    banners.append(b);
    shown.set(id, b);
    while (banners.children.length > 3) banners.firstChild.remove();
    if (!o.sticky) setTimeout(() => shown.get(id) === b && unbanner(id), 15000);
    return b;
  }
  function unbanner(id) {
    const b = shown.get(id);
    if (b) {
      b.remove();
      shown.delete(id);
    }
  }
  let noteT = 0;
  const say = t => {
    note.textContent = t;
    note.hidden = false;
    clearTimeout(noteT);
    noteT = setTimeout(() => (note.hidden = true), 6000);
  };

  /* one card at a time; the next one waits */
  let card = null,
    line = Promise.resolve();
  const pend = {};
  const open = (kind, build) => {
    if (pend[kind]) return pend[kind];
    const p = line.then(
      () =>
        new Promise(done => {
          const c = el('div', 'card');
          c.setAttribute('role', 'dialog');
          c.setAttribute('aria-modal', 'true');
          c.setAttribute('aria-label', kind);
          card = {
            kind,
            c,
            close: v => {
              veil.hidden = true;
              c.remove();
              card = null;
              delete pend[kind];
              done(v);
            },
          };
          build(c, card.close);
          veil.append(c);
          veil.hidden = false;
          note.hidden = true;
          const f = c.querySelector('.btn:not([disabled]),.keys button');
          if (f) f.focus({ preventScroll: true });
        }),
    );
    line = p.catch(e => {
      console.error('guard card', kind, e);
      veil.hidden = true;
      card = null;
      delete pend[kind];
      banner(fill(S.eCode, { f: 'guard card ' + kind }));
    });
    return (pend[kind] = p);
  };
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && card && card.esc) card.esc();
  });
  const facts = (c, rows) =>
    rows.forEach(([i, t, strong]) => {
      const l = el('div', 'line' + (strong ? ' strong' : ''));
      l.append(icon(i), el('span', '', t));
      c.append(l);
    });
  /* the grown-up check: a sum a young child cannot do yet; a new sum after every miss */
  function check(c, onOk) {
    const box = el('div', 'check'),
      q = el('div', 'q'),
      lab = el('span', '', S.check),
      sum = el('b'),
      out = el('output'),
      help = el('div', 'help'),
      keys = el('div', 'keys');
    let a,
      typed = '';
    const ask2 = () => {
      const x = 12 + Math.floor(Math.random() * 8),
        y = 3 + Math.floor(Math.random() * 5);
      a = String(x * y);
      typed = '';
      sum.textContent = `${x} \u00d7 ${y} =`;
      sum.append(out);
      out.textContent = '?';
      out.setAttribute('aria-label', 'answer');
    };
    const press = k => {
      if (box.classList.contains('done')) return;
      typed = k === '\u232b' ? typed.slice(0, -1) : k === 'C' ? '' : (typed + k).slice(0, 3);
      out.textContent = typed || '?';
      help.textContent = '';
      if (typed === a) {
        box.classList.add('done');
        keys.hidden = true;
        out.textContent = a + ' \u2713';
        onOk();
      } else if (typed.length >= a.length) {
        box.classList.remove('miss');
        void box.offsetWidth;
        box.classList.add('miss');
        help.textContent = S.checkHelp;
        ask2();
      }
    };
    for (const k of ['1', '2', '3', '4', '5', '\u232b', '6', '7', '8', '9', '0', 'C']) {
      const b = el('button', '', k);
      b.setAttribute('aria-label', k === '\u232b' ? 'delete' : k === 'C' ? 'clear' : k);
      b.onclick = () => press(k);
      keys.append(b);
    }
    q.append(lab, sum);
    box.append(q, keys, help);
    ask2();
    c.append(box);
    return box;
  }

  /* ---------- 1. the grown-up gate ---------- */
  const waiting = {},
    listeners = { pause: [], resume: [] },
    tell = n =>
      listeners[n].forEach(f => {
        try {
          f();
        } catch (e) {
          console.warn('guard listener', e);
        }
      });
  function ask(kind) {
    if (ok[kind]) return Promise.resolve(true);
    if (waiting[kind]) return waiting[kind];
    const mid = API.started && !paused;
    if (mid) pause('gate');
    const p = open(kind, (c, close) => {
      const v = kind === 'voice',
        yes = el('button', 'btn', v ? S.voiceYes : S.camYes),
        no = el('button', 'btn s', v ? S.voiceNo : S.camNo);
      yes.disabled = true;
      c.append(el('span', 'tag', S.gate));
      const h = el('h2', '', v ? S.voiceT : S.camT);
      h.id = 'nbt';
      c.setAttribute('aria-labelledby', 'nbt');
      c.append(h);
      facts(
        c,
        v
          ? [
              ['mic', S.voice1],
              ['cloud', S.voice2, true],
              ['phone', G.voiceNote || S.voice3],
            ]
          : [
              ['cam', S.cam1],
              ['phone', S.cam2, true],
              [G.voice ? 'mic' : 'micOff', G.voice ? S.cam3v : S.cam3],
            ],
      );
      if (G.policy) c.append(el('div', 'small', G.policy));
      check(c, () => {
        yes.disabled = false;
        yes.focus({ preventScroll: true });
      });
      c.append(yes, no);
      yes.onclick = () => close(true);
      no.onclick = () => close(false);
      card.esc = () => close(false);
    }).then(y => {
      delete waiting[kind];
      if (y) {
        ok[kind] = true;
        if (G.askDays > 0) {
          st.ok[kind] = Date.now();
          keep();
        }
      } else {
        GS.declined++;
        say(kind === 'voice' ? S.voiceOff : S.off);
      }
      if (mid) resume('gate');
      return y;
    });
    return (waiting[kind] = p);
  }
  /* the lock: no camera or microphone opens before a grown-up said yes, whoever asks (the engine, another add-on, a library) */
  const md = navigator.mediaDevices,
    real = md && md.getUserMedia ? md.getUserMedia.bind(md) : null,
    cams = [];
  let camOff = false,
    wantCam = false;
  if (real)
    md.getUserMedia = async c => {
      GS.asked++;
      const kinds = [];
      if (c && c.video) kinds.push('camera');
      if (c && c.audio) kinds.push('voice');
      for (const k of kinds)
        if (!(await ask(k))) {
          GS.blocked++;
          throw new DOMException('A grown-up has not said yes to the ' + k, 'NotAllowedError');
        }
      let s;
      try {
        s = await real(c);
      } catch (e) {
        banner(c && c.video ? (e && e.name === 'NotFoundError' ? S.eCamNone : S.eCam) : S.eMic, { id: 'cam' });
        throw e;
      }
      GS.opened++;
      cams.push({ c, s });
      return s;
    };
  /* the start buttons: the gate comes first; a no means the game does not start */
  let pass = false;
  $('go').addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('button');
      if (!b || pass) return;
      if (st.rest > Date.now()) {
        e.stopPropagation();
        e.preventDefault();
        showBreak();
        return;
      }
      if (b.id === 'cam') {
        wantCam = true;
        if (!ok.camera && !API.BOT) {
          e.stopPropagation();
          e.preventDefault();
          ask('camera').then(async y => {
            if (y) {
              if (camOff) await back();
              pass = true;
              b.click();
              pass = false;
            }
          });
        }
      } else wantCam = false;
    },
    true,
  );
  API.on('start', d => {
    if (wantCam && d.src === 'finger' && !shown.has('cam')) banner(S.eCam, { id: 'cam' });
  });
  /* grown-ups corner on the start screen: what is allowed, and how to take it back */
  pill.onclick = () =>
    open('grown', (c, close) => {
      c.append(el('span', 'tag', S.gate));
      c.append(el('h2', '', S.camT));
      facts(c, [
        ['cam', S.cam1],
        ['phone', S.cam2, true],
        [G.voice ? 'mic' : 'micOff', G.voice ? S.cam3v : S.cam3],
      ]);
      const d = st.ok.camera ? new Date(st.ok.camera).toLocaleDateString() : '',
        s1 = el('div', 'small', ok.camera ? fill(S.grownOn, { d: d || 'today' }) : S.grownNot),
        s2 = el('div', 'small', S.kept);
      c.append(s1, s2);
      if (G.policy) c.append(el('div', 'small', G.policy));
      const off = el('button', 'btn s', S.grownOff),
        x = el('button', 'btn', S.close);
      off.hidden = !ok.camera && !ok.voice;
      off.onclick = () => {
        ok.camera = ok.voice = false;
        st.ok = {};
        keep();
        letGo();
        toFinger();
        s1.textContent = S.grownNot;
        off.hidden = true;
      };
      x.onclick = () => close();
      card.esc = () => close();
      c.append(off, x);
    });

  /* ---------- 3. stop and go: the game loop, the sound, the camera ---------- */
  const why = new Set();
  let paused = false,
    acOff = false,
    synth = false;
  const set0 = renderer.setAnimationLoop.bind(renderer);
  renderer.setAnimationLoop = f =>
    set0(
      f
        ? (t, x) => {
            if (!paused) f(t, x);
          }
        : null,
    );
  function pause(k) {
    if (!why.size) {
      paused = true;
      const AC = API.AC;
      if (AC && AC.state === 'running') {
        acOff = true;
        AC.suspend().catch(() => {});
      }
      tell('pause');
    }
    why.add(k);
  }
  async function resume(k) {
    why.delete(k);
    if (why.size || !paused) return;
    if (camOff) await back();
    const AC = API.AC;
    if (acOff && AC) {
      try {
        await Promise.race([AC.resume(), wait(700)]);
      } catch (e) {}
      if (AC.state !== 'running' && k !== 'tap') {
        why.add('tap');
        return showBack();
      }
      acOff = false;
    }
    if (why.size) return;
    synth = true;
    document.dispatchEvent(new Event('visibilitychange'));
    synth = false; /* the engine's timer starts fresh: no jump, no quality drop */
    paused = false;
    tell('resume');
  }
  /* let the camera and microphone go (the light on the phone goes off); the camera of the game can come back */
  function letGo() {
    for (const e of cams) {
      const live = e.s.getTracks().some(t => t.readyState === 'live');
      e.s.getTracks().forEach(t => t.stop());
      e.was = live && !!e.c.video && !e.c.audio && API.vid && API.vid.srcObject === e.s;
      if (e.was) camOff = true;
    }
  }
  const toFinger = () => {
    if (API.pl.src === 'cam') {
      API.pl.src = 'finger';
      API.pl.seen = false;
      fingered = true;
    }
  };
  let fingered = false;
  async function back() {
    for (const e of cams)
      if (e.was) {
        try {
          const s = await real(e.c);
          e.s = s;
          e.was = false;
          API.vid.srcObject = s;
          await API.vid.play();
          unbanner('camback');
          if (fingered) {
            API.pl.src = 'cam';
            fingered = false;
          }
        } catch (err) {
          toFinger();
          banner(S.eCamBack, { id: 'camback', sticky: true, btn: [S.retry, back] });
          break;
        }
      }
    camOff = false;
  }
  const showBack = () =>
    open('back', (c, close) => {
      c.classList.add('kid');
      const i = el('div', 'big');
      i.append(icon('star'));
      const go = el('button', 'btn', S.backGo);
      c.append(i, el('h2', '', S.backT), el('p', '', S.back1), go);
      go.onclick = () => {
        close();
        why.delete('hidden');
        resume('tap');
      };
    });
  document.addEventListener('visibilitychange', () => {
    if (synth) return;
    if (document.hidden) {
      keep();
      if (API.started || cams.length) {
        pause('hidden');
        letGo();
      }
    } else if (why.has('hidden')) {
      if (why.has('break')) why.delete('hidden');
      else if (!card || card.kind !== 'back') showBack();
    }
  });
  addEventListener('pagehide', () => {
    keep();
    letGo();
  });

  /* ---------- 2. play time and the break ---------- */
  let due = false,
    tickT = 0,
    saveT = 0;
  const mins = s => {
    const m = Math.max(1, Math.round(s / 60));
    return m + (m === 1 ? ' minute' : ' minutes');
  };
  function showBreak() {
    open('break', (c, close) => {
      c.classList.add('kid');
      const i = el('div', 'big');
      i.append(icon('star'));
      const h = el('h2', '', S.breakT),
        p1 = el('p', '', fill(S.break1, { m: mins(cap) })),
        p2 = el('p'),
        go = el('button', 'btn', S.breakGo),
        more = el('button', 'btn t', S.more);
      go.hidden = true;
      const tick = () => {
        const left = (st.rest - Date.now()) / 1000;
        if (left <= 0) {
          h.textContent = S.breakReady;
          p1.hidden = p2.hidden = more.hidden = true;
          go.hidden = false;
          clearInterval(tickT);
        } else p2.textContent = fill(S.break2, { r: mins(left) });
      };
      c.append(i, h, p1, p2, go, more);
      tick();
      clearInterval(tickT);
      tickT = setInterval(tick, 1000);
      go.onclick = () => {
        clearInterval(tickT);
        st.rest = 0;
        st.sec = 0;
        due = false;
        keep();
        close();
        resume('break');
      };
      more.onclick = () => {
        clearInterval(tickT);
        close();
        open('more', (c2, close2) => {
          const yes = el('button', 'btn', fill(S.moreYes, { m: G.moreMin })),
            no = el('button', 'btn s', S.moreNo);
          yes.disabled = true;
          c2.append(el('span', 'tag', S.gate), el('h2', '', S.moreT));
          check(c2, () => {
            yes.disabled = false;
            yes.focus({ preventScroll: true });
          });
          c2.append(yes, no);
          yes.onclick = () => {
            st.rest = 0;
            st.sec = Math.max(0, cap - G.moreMin * 60);
            due = false;
            keep();
            close2();
            resume('break');
          };
          no.onclick = () => {
            close2();
            showBreak();
          };
          card.esc = no.onclick;
        });
      };
    });
  }
  function startBreak() {
    due = false;
    st.rest = Date.now() + rest * 1000;
    keep();
    pause('break');
    letGo();
    showBreak();
  }
  API.on('done', () => {
    keep();
    if (due) startBreak();
  });
  if (st.rest > Date.now()) {
    pause('break');
    showBreak();
  }

  /* ---------- 4. nothing fails in silence ---------- */
  const nb = window.NovaBoot;
  if (nb) nb.off = true;
  const file = u => {
      try {
        return decodeURIComponent(String(u).split('?')[0].split('/').pop()) || String(u);
      } catch (e) {
        return String(u);
      }
    },
    short = m => {
      m = String((m && m.message) || m || 'unknown').replace(/https?:\/\/[^\s)]+/g, file);
      return m.length > 110 ? m.slice(0, 110) + '\u2026' : m;
    };
  addEventListener(
    'error',
    e => {
      const t = e.target;
      if (t && t !== window && t.tagName) banner(fill(S.eFile, { f: file(t.src || t.href || t.tagName) }));
      else if (!/ResizeObserver/.test(e.message || '')) banner(fill(S.eCode, { f: short(e.error || e.message) }));
    },
    true,
  );
  addEventListener('unhandledrejection', e => banner(fill(S.eCode, { f: short(e.reason) })));
  document.addEventListener('securitypolicyviolation', e => banner(fill(S.eRule, { f: file(e.blockedURI) || e.violatedDirective })));
  const fetch0 = window.fetch;
  if (fetch0)
    window.fetch = async (...a) => {
      const u = (a[0] && a[0].url) || a[0];
      try {
        const r = await fetch0.apply(window, a);
        if (!r.ok) banner(fill(S.eFile, { f: file(u) + ' (' + r.status + ')' }));
        return r;
      } catch (e) {
        banner(fill(S.eNet, { f: file(u) }));
        throw e;
      }
    };

  /* ---------- 5. the 3D picture got lost (phone under load, tab swapped out) ---------- */
  let glT = 0;
  const cv = renderer.domElement;
  cv.addEventListener('webglcontextlost', () => {
    GS.lost++;
    pause('gl');
    banner(S.eGl, { id: 'gl', sticky: true });
    clearTimeout(glT);
    glT = setTimeout(() => banner(S.eGlDead, { id: 'gl', sticky: true, btn: [S.reload, () => location.reload()] }), 8000);
  });
  cv.addEventListener('webglcontextrestored', async () => {
    clearTimeout(glT);
    try {
      const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'),
        pm = new T.PMREMGenerator(renderer),
        old = API.scene.environment;
      API.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      pm.dispose();
      if (old) old.dispose();
    } catch (e) {
      banner(S.eGlEnv, { id: 'glenv' });
    }
    unbanner('gl');
    GS.restored++;
    resume('gl');
  });

  /* ---------- 6. no way out of the game for a child ---------- */
  GS.links = document.querySelectorAll('a[href],area[href]').length;
  document.addEventListener(
    'click',
    e => {
      const a = e.composedPath().find(n => n.tagName === 'A' || n.tagName === 'AREA');
      if (a && a.getAttribute('href') && !a.getAttribute('href').startsWith('#')) {
        e.preventDefault();
        e.stopPropagation();
        GS.linkStops = (GS.linkStops || 0) + 1;
      }
    },
    true,
  );
  window.open = () => {
    GS.linkStops = (GS.linkStops || 0) + 1;
    return null;
  };

  window.NovaGuard = { ok: k => !!ok[k], ask, banner, paused: () => paused, on: (n, f) => listeners[n] && listeners[n].push(f) };
  return {
    before(dt) {
      pill.hidden = $('go').hidden || !!card || st.rest > Date.now();
      if (!API.started || paused || API.part.n === 'done' || API.part.n === 'wait') return;
      st.sec += dt;
      saveT += dt;
      if (saveT > 5) {
        saveT = 0;
        keep();
      }
      if (st.sec >= cap) due = true;
      if (due && st.sec >= cap + grace) startBreak(); /* the break waits for the end of the round, at most a minute */
    },
  };
}
