/* HALF SCREEN (28 Dec 2026, owner: "the cam should be half screen bottom"). Page json: "split": 1. Address bar "&split=off" = the old layout.
   Upright phone: Nova in the top half, the player's own camera in the bottom half, full width. Laptop or a phone on its side: Nova left, the player right.
   It starts with the visit (the start screen stays as it was). Old pages have no "split" key: nothing of this file is loaded there.
   What it does: 1. sizes in pixels for both halves (css variables --nw --nh = her half, --hx --hy --hw --hh = his half; pixels because 100vh is taller than what a phone shows);
   2. fit(): makes the You canvas as big and as sharp as his half. The games keep drawing in their own small units (240 x 320, Wave 400 x 320): that "core" sits in the middle and
   always holds the whole body and the cue lights; the camera picture goes on past it to all four edges (cuekit.js camPaint, g.__m = the margins in the same units).
   Picture and lights share one transform, so a light cannot drift off the joint; 3. the places of every button, bubble and word; 4. the friendly "camera is off" picture. */
const CSS = `
body.split{background:#231546}body.split #c{inset:auto;left:0;top:0;width:var(--nw);height:var(--nh)}body.split #poster{display:none}
body.split #you#you{left:var(--hx)!important;top:var(--hy)!important;right:auto!important;bottom:auto!important;width:var(--hw)!important;height:var(--hh)!important;aspect-ratio:auto!important;transform:none!important;border:0!important;border-radius:0!important;visibility:visible!important;opacity:1!important;box-shadow:none!important;transition:none;animation:none!important}
body.split #you#you b{display:none}body.split #you#you::after{content:'';position:absolute;inset:0;pointer-events:none;border-top:3px solid #fff}
body.split #you#you.wturn::after{border:6px solid #ffd23f;animation:spturn 1.4s ease-in-out infinite}@keyframes spturn{50%{border-color:#ffd23f55}}
#yoff{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:46px 12px 12px;background:radial-gradient(circle at 50% 42%,#5b45a0,#2a1b52 72%);text-align:center;color:#fff;font-weight:800;font-size:clamp(17px,5vw,24px);line-height:1.15}#yoff[hidden]{display:none}
#yoff svg{width:min(26%,120px);height:auto;flex:0 1 auto;min-height:0}#yoff button{border:0;border-radius:999px;padding:13px 24px;background:#ffd23f;color:#34205f;font-family:inherit;font-weight:800;font-size:clamp(16px,4.6vw,20px);line-height:1.1;cursor:pointer}#yoff button:focus-visible{outline:4px solid #fff}
body.split.door #yoff{justify-content:flex-start;padding-top:82px}body.split.door #yoff svg{width:min(17%,84px)}
/* her words: at the top of her half, never lower than her hair (chat.js fitSay makes them smaller when they are long) */
body.split #say#say,body.split #bcap#bcap,body.split #dtxt#dtxt{left:calc(var(--nw)/2);top:48px;max-width:calc(var(--nw) - 14px);font-size:clamp(14px,min(4.4vw,3.6vh),24px);padding:6px 14px;border-radius:16px}
body.split.door #say#say,body.split.door #bcap#bcap,body.split.door #dtxt#dtxt{top:7px}body.split.door.dnm #say#say,body.split.door.dnm #bcap#bcap{top:46px}
/* the row: home, state, mic, chat. In a game on top of her half; on the door on top of his (it is his microphone) */
body.split #dhome#dhome{left:7px;top:6px!important;width:36px;height:36px}
body.split #cbar#cbar{left:50px;right:auto;top:7px;width:calc(var(--nw) - 57px);max-width:none;flex-wrap:nowrap;align-items:center}body.split #cbar#cbar::after{display:none}
body.split.door #cbar#cbar{left:calc(var(--hx) + 8px);top:calc(var(--hy) + 9px);width:calc(var(--hw) - 16px)}
body.split #cbar #cst,body.split #cbar #bb,body.split #cbar #copen,body.split #cbar #lmic{font-size:14px;padding:7px 11px 7px 9px;order:0}body.split #cbar #copen{margin-left:0}body.split #cbar #lmic{margin-left:auto}body.split #cbar #lmic[hidden]+#copen{margin-left:auto}body.split #lmic#lmic span{display:inline}
body.split #cmic#cmic{position:fixed;left:calc(var(--hx) + var(--hw)/2);transform:translateX(-50%);top:calc(var(--hy) + 48px);max-width:calc(var(--hw) - 20px)}body.split #cmic#cmic[data-short="1"]{display:none}
body.split #lnote#lnote{position:fixed;left:calc(var(--hx) + var(--hw)/2);transform:translateX(-50%);top:calc(var(--hy) + 8px);max-width:calc(var(--hw) - 20px);width:max-content;text-align:center;font-size:13px}body.split.door #lnote#lnote{top:calc(var(--hy) + 50px)}
body.split #dchip#dchip{left:7px;top:6px!important;padding:5px 12px 5px 6px;font-size:15px;max-width:calc(var(--nw)*.6)}
/* the big word: in the band above the player's head */
body.split #big#big{left:var(--hx)!important;right:auto!important;width:var(--hw)!important;top:calc(var(--hy) + 20px)!important;font-size:clamp(24px,min(9.5vw,6.4vh),52px)!important;white-space:nowrap;transform-origin:50% 0}
body.split.door #big#big{top:calc(var(--hy) + 52px)!important}
/* the count dots: on the line between the halves */
body.split #ucin#ucin,body.split #wcin#wcin,body.split #c2cin#c2cin{left:50%;right:auto;width:auto;top:calc(var(--hy) - 15px);bottom:auto;transform:translateX(-50%);z-index:4}
/* buttons and signs: the bottom corners and the bottom middle of his half */
body.split #uui#uui,body.split #ui#ui{left:var(--hx);right:auto;width:var(--hw);bottom:max(8px,env(safe-area-inset-bottom));padding:0 9px;justify-content:space-between}body.split #uui button,body.split #ui#ui button{width:clamp(48px,min(14vw,9vh),76px);font-size:clamp(11px,min(3vw,1.9vh),15px)}
body.split #wb#wb{left:var(--hx);right:auto;width:var(--hw);bottom:max(12px,env(safe-area-inset-bottom));padding:0 12px;justify-content:space-between}body.split #wb#wb button{flex:0 0 auto;padding:14px clamp(11px,3.4vw,24px);font-size:clamp(15px,min(4.4vw,3vh),20px)}
body.split #usign#usign,body.split #c2sign#c2sign{left:calc(var(--hx) + var(--hw)/2);right:auto;transform:translateX(-50%);bottom:max(9px,env(safe-area-inset-bottom));width:min(calc(var(--hw) - 2*clamp(48px,min(14vw,9vh),76px) - 34px),440px);font-size:clamp(13px,min(3.6vw,2.3vh),18px)}
body.split #upick#upick{left:calc(var(--hx) + var(--hw)/2);right:auto;transform:translateX(-50%);bottom:max(9px,env(safe-area-inset-bottom));width:min(calc(var(--hw) - 170px),240px)}
body.split #ulater#ulater{left:calc(var(--hx) + var(--hw)/2);top:auto!important;bottom:max(9px,env(safe-area-inset-bottom))!important;max-width:calc(var(--hw) - 16px)}body.split #udesk#udesk,body.split #wdesk#wdesk,body.split #wct#wct{display:none}
body.split #en#en{left:calc(var(--hx) + 10px);right:auto;top:calc(var(--hy) + var(--hh)*.2);bottom:auto;height:calc(var(--hh)*.52);width:24px}body.split #en#en .st{left:28px;right:auto;font-size:20px}body.split #en#en b{display:none}
body.split #ent#ent{left:auto;right:calc(100vw - var(--hx) - var(--hw) + 7px);transform:none;top:auto;bottom:max(9px,env(safe-area-inset-bottom));width:min(calc(var(--hw)*.29),190px);max-width:none;padding:6px 7px;font-size:clamp(11.5px,min(3.2vw,2.2vh),17px);line-height:1.2}
body.split #enr#enr{left:calc(var(--hx) + var(--hw)/2);bottom:auto;top:calc(var(--hy) + 7px);max-width:calc(var(--hw) - 20px);padding:5px 14px 6px;border-radius:16px}body.split #enr#enr .s{font-size:clamp(19px,min(6.4vw,4vh),40px)}body.split #enr#enr .h{font-size:clamp(14px,min(4.4vw,2.7vh),24px);margin-top:1px}body.split #enr#enr .p{font-size:clamp(11px,min(3.2vw,2vh),16px);margin-top:1px}
body.split #go#go{inset:auto;left:var(--hx);top:var(--hy);width:var(--hw);height:var(--hh);padding:8px 14px max(12px,env(safe-area-inset-bottom));gap:8px}body.split #go#go button{padding:14px 26px;font-size:19px;min-width:min(250px,80%)}body.split #go#go button.s{padding:11px 22px;font-size:16px}
body.split #cr#cr{left:0;right:auto;width:var(--nw);bottom:auto;top:calc(var(--nh) - 15px);font-size:8.5px;opacity:.75;white-space:nowrap;overflow:hidden}
/* the friends: a small column at the right edge of her half; at the end one row in the band above his head */
body.split #xsh#xsh{left:auto;right:calc(100vw - var(--nw) + 5px);bottom:auto;top:calc(var(--nh)*.52);transform:none}body.split #xsh#xsh.big{left:calc(var(--hx) + var(--hw)/2);right:auto;bottom:auto;top:calc(var(--hy) + 26px);transform:translateX(-50%)}
body.split #xen#xen{top:calc(var(--nh)*.3);height:calc(var(--nh)*.34)}body.split #xenl#xenl{top:calc(var(--nh)*.64 + 8px)}
/* the chat: low in her half, under her face (chat.js place gives the room, --ch). His half and its buttons stay free, and a phone keyboard covers his half, not the box he types in */
body.split #cbox#cbox{left:7px;right:auto;width:calc(var(--nw) - 14px);top:auto!important;bottom:calc(100% - var(--nh) + 17px);max-height:var(--ch,200px);overflow:hidden;padding:8px;gap:6px}
/* his own words: big, and white from the first one */
body.split #lsay .i{color:#fff}
body.split #lsay#lsay{left:calc(var(--hx) + var(--hw)/2);bottom:max(9px,env(safe-area-inset-bottom));max-width:min(calc(var(--hw) - 2*clamp(48px,min(14vw,9vh),76px) - 34px),440px);z-index:5}
body.split.door #lsay#lsay,body.split.door #dheard#dheard,body.split.door #bkid#bkid,body.split.door #bmic#bmic{left:calc(var(--hx) + var(--hw)/2);right:auto;transform:translateX(-50%);bottom:calc(var(--dp,150px) + 6px);max-width:calc(var(--hw) - 16px)}
body.split.door #lsay#lsay{font-size:clamp(20px,min(6vw,4vh),30px)}body.split.door #bmic#bmic{width:min(calc(var(--hw) - 16px),430px);padding:9px 12px}
/* the door's own panel: low in his half, small, his face stays free */
body.split #dpan#dpan{left:var(--hx);right:auto;top:auto;bottom:0;width:var(--hw);transform:none;padding:6px 9px max(9px,env(safe-area-inset-bottom));gap:5px;border-radius:0;background:linear-gradient(#2a1b5200,#2a1b52e6 40%)}
body.split #dpan#dpan h2{font-size:15px;margin-bottom:3px}body.split #dname input{padding:9px 13px;font-size:19px;border-radius:14px}body.split #dok{min-height:46px;font-size:17px;border-radius:14px}body.split #dskip{padding:3px 8px;font-size:13px}
body.split #dgames#dgames{grid-template-columns:1fr 1fr;gap:6px}body.split #dgames#dgames button{min-height:46px;padding:5px 11px;font-size:17px;border-radius:15px;box-shadow:0 3px 0 #34205f66;gap:8px}body.split #dgames#dgames button small{display:none}
@media (min-aspect-ratio:1/1){
 body.split #cbox#cbox{width:min(calc(var(--nw) - 14px),420px)}
 body.split #you#you::after{border-top:0;border-left:3px solid #fff}body.split #you#you.wturn::after{border:6px solid #ffd23f}
 body.split #ucin#ucin,body.split #wcin#wcin,body.split #c2cin#c2cin{left:var(--hx);top:50%;transform:translate(-50%,-50%);flex-direction:column}
 body.split #big#big{font-size:clamp(28px,7vh,56px)!important}body.split #say#say,body.split #bcap#bcap{font-size:clamp(15px,3vh,24px)}
 body.split #dgames#dgames button{min-height:54px;font-size:19px}body.split #dgames#dgames button small{display:block}
}
@media (max-aspect-ratio:1/1) and (max-height:640px){body.split #say#say,body.split #bcap#bcap{font-size:14px;padding:4px 10px;top:42px}body.split.door.dnm #say#say,body.split.door.dnm #bcap#bcap{top:38px}
 body.split #cbar #cst,body.split #cbar #bb,body.split #cbar #copen,body.split #cbar #lmic{font-size:12.5px;padding:5px 8px 5px 7px}body.split #dhome#dhome{width:32px;height:32px}body.split #cbar#cbar{left:44px;width:calc(var(--nw) - 50px);gap:4px}
 body.split #dpan#dpan h2{display:none}body.split #dgames#dgames button{min-height:38px;font-size:15px}body.split #dok{min-height:40px}body.split #dname input{padding:7px 11px;font-size:17px}
 body.split #big#big{top:calc(var(--hy) + 14px)!important}body.split.door #big#big{top:calc(var(--hy) + 40px)!important}body.split #yoff{font-size:15px;gap:6px;padding-top:34px}body.split.door #yoff{padding-top:66px;gap:5px}body.split.door #yoff svg{display:none}body.split.door #yoff button{padding:9px 18px}body.split.door #bkid#bkid,body.split.door #lsay#lsay{font-size:19px;padding:6px 12px}
 body.split #go#go button{padding:11px 20px;font-size:17px}}
@media (prefers-reduced-motion:reduce){body.split #you#you.wturn::after{animation:none}}`;

export function makeSplit(turnOn) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); let on = false, busy = false; const you = document.getElementById('you'), S = { w: 1, h: 1 };
  const off = document.createElement('div'); off.id = 'yoff'; off.hidden = true;
  off.innerHTML = '<svg viewBox="0 0 120 92" fill="none" aria-hidden="true"><rect x="8" y="20" width="104" height="66" rx="18" fill="#ffd23f"/><rect x="40" y="8" width="40" height="18" rx="8" fill="#ffd23f"/><circle cx="60" cy="53" r="24" fill="#fff"/><path d="M50 51q0-4 4-4t4 4M62 51q0-4 4-4t4 4" stroke="#34205f" stroke-width="3" stroke-linecap="round"/><path d="M51 60q9 7 18 0" stroke="#34205f" stroke-width="3" stroke-linecap="round"/><circle cx="97" cy="34" r="5" fill="#ff5c8a"/></svg><span>Your camera is off</span><button type="button">Turn my camera on</button>';
  const msg = off.querySelector('span'), btn = off.querySelector('button'); btn.onclick = async () => { if (busy) return; busy = true; btn.textContent = 'Opening the camera…'; msg.textContent = 'Your camera is off'; try { await turnOn(); } catch (e) { msg.textContent = e && e.name === 'NotAllowedError' ? 'The camera is blocked. Tap the lock next to the web address and allow it.' : e && e.name === 'NotFoundError' ? 'I found no camera here.' : e && e.name === 'NotReadableError' ? 'Another app is using the camera.' : 'The camera did not open.'; } btn.textContent = 'Turn my camera on'; busy = false; };
  you.append(off);
  return {
    get on() { return on; }, start() { on = true; document.body.classList.add('split'); },
    /* the size of her half in pixels; his half is what is left */
    size() { const W = innerWidth, H = innerHeight; if (!on) return [W, H]; const wide = W > H, w = wide ? Math.round(W / 2) : W, h = wide ? H : Math.round(H / 2), s = document.documentElement.style;
      for (const [k, v] of [['nw', w], ['nh', h], ['hx', wide ? w : 0], ['hy', wide ? 0 : h], ['hw', wide ? W - w : W], ['hh', wide ? H : H - h]]) s.setProperty('--' + k, v + 'px'); S.w = wide ? W - w : W; S.h = wide ? H : H - h; return [w, h]; },
    /* canvas cv as big as his half, core w x h units in the middle */
    fit(cv, g, w, h) { const a = S.w / S.h, uw = Math.max(w, h * a), uh = Math.max(h, w / a), k = Math.min(Math.min(2, devicePixelRatio || 1) * S.w / uw, 1100 / uw), pw = Math.round(uw * k), ph = Math.round(uh * k); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      const x = (uw - w) / 2, y = (uh - h) / 2; g.setTransform(k, 0, 0, k, x * k, y * k); g.__m = { x, y, k }; },
    paint(src) { const no = src === 'finger'; if (off.hidden === no) off.hidden = !no; }
  };
}
