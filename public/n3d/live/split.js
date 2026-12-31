/* HALF SCREEN (28 Dec 2026, owner: "the cam should be half screen bottom"). Page json: "split": 1. Address bar "&split=off" = the old layout.
   Upright phone: Nova in the top half, the player's own camera in the bottom half, full width. Laptop or a phone on its side: Nova left, the player right.
   It starts with the visit (the start screen stays as it was). Old pages have no "split" key: nothing of this file is loaded there.
   What it does: 1. sizes in pixels for both halves (css variables --nw --nh = her half, --hx --hy --hw --hh = his half; pixels because 100vh is taller than what a phone shows);
   2. fit(): makes the You canvas as big and as sharp as his half. The games keep drawing in their own small units (240 x 320, Wave 400 x 320): that "core" sits in the middle and
   always holds the whole body and the cue lights; the camera picture goes on past it to all four edges (cuekit.js camPaint, g.__m = the margins in the same units).
   Picture and lights share one transform, so a light cannot drift off the joint; 3. the places of every button, bubble and word; 4. the friendly "camera is off" picture. */
const CSS = `
:root{--lb:48px}
body.split{background:#231546}body.split #c{inset:auto;left:0;top:0;width:var(--nw);height:var(--nh)}body.split #poster{display:none}
body.split #you#you{left:var(--hx)!important;top:var(--hy)!important;right:auto!important;bottom:auto!important;width:var(--hw)!important;height:var(--hh)!important;aspect-ratio:auto!important;transform:none!important;border:0!important;border-radius:0!important;visibility:visible!important;opacity:1!important;box-shadow:none!important;transition:none;animation:none!important}
body.split #you#you b{display:none}body.split #you#you::after{content:'';position:absolute;inset:0;pointer-events:none;border-top:3px solid #fff}
body.split #you#you.wturn::after{border:6px solid #ffd23f;animation:spturn 1.4s ease-in-out infinite}@keyframes spturn{50%{border-color:#ffd23f55}}
#yoff{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:46px 12px 12px;background:radial-gradient(circle at 50% 42%,#5b45a0,#2a1b52 72%);text-align:center;color:#fff;font-weight:800;font-size:clamp(17px,5vw,24px);line-height:1.15}#yoff[hidden]{display:none}
#yoff svg{width:min(26%,120px);height:auto;flex:0 1 auto;min-height:0}#yoff button{border:0;border-radius:999px;padding:13px 24px;background:#ffd23f;color:#34205f;font-family:inherit;font-weight:800;font-size:clamp(16px,4.6vw,20px);line-height:1.1;cursor:pointer}#yoff button:focus-visible{outline:4px solid #fff}
body.split:not(.door) #yoff{padding-bottom:calc(var(--lb) + 62px)}body.split.door #yoff{justify-content:flex-start;padding-top:82px}body.split.door #yoff svg{width:min(17%,84px)}
/* her words: at the top of her half, never lower than her hair (chat.js fitSay makes them smaller when they are long) */
body.split #say#say,body.split #bcap#bcap,body.split #dtxt#dtxt{left:calc(var(--nw)/2);top:48px;max-width:calc(var(--nw) - 14px);font-size:clamp(14px,min(4.4vw,3.6vh),24px);padding:6px 14px;border-radius:16px}
body.split.door #say#say,body.split.door #bcap#bcap,body.split.door #dtxt#dtxt{top:7px}body.split.door.dnm #say#say,body.split.door.dnm #bcap#bcap{top:46px}
/* the start screen: its lowest button keeps clear of the badge corner too */
body:not(.split) #go{padding-bottom:max(54px,env(safe-area-inset-bottom))}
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
body.split #uui#uui,body.split #ui#ui{left:var(--hx);right:auto;width:var(--hw);bottom:var(--lb);padding:0 9px;justify-content:space-between}body.split #uui button,body.split #ui#ui button{width:clamp(48px,min(14vw,9vh),76px);font-size:clamp(11px,min(3vw,1.9vh),15px)}
body.split #wb#wb{left:var(--hx);right:auto;width:var(--hw);bottom:var(--lb);padding:0 12px;justify-content:space-between}body.split #wb#wb button{flex:0 0 auto;padding:14px clamp(11px,3.4vw,24px);font-size:clamp(15px,min(4.4vw,3vh),20px)}
body.split #usign#usign,body.split #c2sign#c2sign{left:calc(var(--hx) + var(--hw)/2);right:auto;transform:translateX(-50%);bottom:var(--lb);width:min(calc(var(--hw) - 2*clamp(48px,min(14vw,9vh),76px) - 34px),440px);font-size:clamp(13px,min(3.6vw,2.3vh),18px)}
body.split #upick#upick{left:calc(var(--hx) + var(--hw)/2);right:auto;transform:translateX(-50%);bottom:var(--lb);width:min(calc(var(--hw) - 170px),240px)}
body.split #ulater#ulater{left:calc(var(--hx) + var(--hw)/2);top:auto!important;bottom:var(--lb)!important;max-width:calc(var(--hw) - 16px)}body.split #udesk#udesk,body.split #wdesk#wdesk,body.split #wct#wct{display:none}
body.split #en#en{left:calc(var(--hx) + 10px);right:auto;top:calc(var(--hy) + var(--hh)*.2);bottom:auto;height:calc(var(--hh)*.52);width:24px}body.split #en#en .st{left:28px;right:auto;font-size:20px}body.split #en#en b{display:none}
body.split.copen #ent#ent{visibility:hidden}body.split #ent#ent{left:7px;right:auto;transform:none;top:auto;bottom:calc(100% - var(--nh) + 44px);width:min(calc(var(--nw)*.28),190px);max-width:none;padding:6px 7px;font-size:clamp(11.5px,min(3.2vw,2.2vh),17px);line-height:1.2}
body.split #enr#enr{left:calc(var(--hx) + var(--hw)/2);bottom:auto;top:calc(var(--hy) + 7px);max-width:calc(var(--hw) - 20px);padding:5px 14px 6px;border-radius:16px}body.split #enr#enr .s{font-size:clamp(19px,min(6.4vw,4vh),40px)}body.split #enr#enr .h{font-size:clamp(14px,min(4.4vw,2.7vh),24px);margin-top:1px}body.split #enr#enr .p{font-size:clamp(11px,min(3.2vw,2vh),16px);margin-top:1px}
body.split #go#go{inset:auto;left:var(--hx);top:var(--hy);width:var(--hw);height:var(--hh);padding:8px 14px var(--lb);gap:8px}body.split #go#go button{padding:14px 26px;font-size:19px;min-width:min(250px,80%)}body.split #go#go button.s{padding:11px 22px;font-size:16px}
body.split #cr#cr{left:0;right:auto;width:var(--nw);bottom:auto;top:calc(var(--nh) - 15px);font-size:8.5px;opacity:.75;white-space:nowrap;overflow:hidden}
/* the friends: a small column at the right edge of her half; at the end one row in the band above his head */
body.split #xsh#xsh{left:auto;right:calc(100vw - var(--nw) + 5px);bottom:auto;top:calc(var(--nh)*.52);transform:none}body.split #xsh#xsh.big{left:calc(var(--hx) + var(--hw)/2);right:auto;bottom:auto;top:calc(var(--hy) + 26px);transform:translateX(-50%)}
body.split #xen#xen{top:calc(var(--nh)*.3);height:calc(var(--nh)*.34)}body.split #xenl#xenl{top:calc(var(--nh)*.64 + 8px)}
/* the talk: two small lines on her side of the join. Typing: one line right above them, opened by the small button. Neither is ever on a face */
#cseam{display:none}body.split #cseam{display:block;position:fixed;left:0;top:calc(var(--nh) - 40px);width:var(--nw);height:38px;padding:3px 9px 0;background:#2a1b52d9;z-index:4;pointer-events:none;opacity:0;transition:opacity .25s;overflow:hidden}body.split #cseam[data-on="1"]{opacity:1}
body.split #cseam #clog{gap:1px;font-size:13px;line-height:16px}body.split #cseam #clog div,body.split #cseam #clog div:last-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.split #cbox#cbox{left:7px;right:auto;width:calc(var(--nw) - 14px);top:auto!important;bottom:calc(100% - var(--nh) + 44px);max-height:var(--ch,100px);overflow:hidden;padding:6px;gap:5px;border-radius:16px}body.split #cbox#cbox[data-t="1"] #cq{display:none}body.split #cbox #cin{padding:8px 12px;font-size:16px}body.split #cbox #csend{min-height:36px;font-size:15px}body.split #cbox #cx{width:36px;height:36px}body.split #cbox #cq button{min-height:32px;padding:7px 11px;font-size:14px}
/* his own words: big, and white from the first one */
body.split #lsay .i{color:#fff}
body.split #lsay#lsay{left:calc(var(--hx) + var(--hw)/2);bottom:var(--lb);max-width:min(calc(var(--hw) - 2*clamp(48px,min(14vw,9vh),76px) - 34px),440px);z-index:5}
body.split.door #lsay#lsay,body.split.door #dheard#dheard,body.split.door #bkid#bkid,body.split.door #bmic#bmic{left:calc(var(--hx) + var(--hw)/2);right:auto;transform:translateX(-50%);bottom:calc(var(--dp,60px) + var(--lb) + 6px);max-width:calc(var(--hw) - 16px)}
body.split.door #lsay#lsay{font-size:clamp(20px,min(6vw,4vh),30px)}body.split.door #bmic#bmic{width:min(calc(var(--hw) - 16px),430px);padding:9px 12px}
/* the door: one small strip, above the corner where Lovable's own badge sits (about 34 px high, bottom right), so his face and chest stay free */
body.split #dpan#dpan{left:var(--hx);right:auto;top:auto;bottom:var(--lb);width:var(--hw);transform:none;padding:0 6px;gap:0;border-radius:0;background:none}
body.split #dpan#dpan h2{display:none}body.split #dname input{padding:8px 13px;font-size:17px;border-radius:14px;border-width:2px}body.split #dok{min-height:42px;font-size:16px;border-radius:14px;padding:0 14px}
body.split #dskip#dskip{position:fixed;left:calc(var(--hx) + 8px);bottom:12px;padding:6px 10px;font-size:13px;background:#2a1b5299;border-radius:999px}
body.split #dgames#dgames{grid-template-columns:repeat(4,1fr);gap:5px}body.split #dgames#dgames button{flex-direction:column;justify-content:center;text-align:center;min-height:46px;padding:4px 2px;font-size:clamp(12px,3.6vw,17px);border-radius:14px;box-shadow:0 3px 0 #34205f66;gap:1px;white-space:nowrap}body.split #dgames#dgames button svg{width:19px;height:19px}body.split #dgames#dgames button small{display:none}
@media (min-aspect-ratio:1/1){
 body.split #cbox#cbox{width:min(calc(var(--nw) - 14px),420px)}
 body.split #you#you::after{border-top:0;border-left:3px solid #fff}body.split #you#you.wturn::after{border:6px solid #ffd23f}
 body.split #ucin#ucin,body.split #wcin#wcin,body.split #c2cin#c2cin{left:var(--hx);top:50%;transform:translate(-50%,-50%);flex-direction:column}
 body.split #big#big{font-size:clamp(28px,7vh,56px)!important}body.split #say#say,body.split #bcap#bcap{font-size:clamp(15px,3vh,24px)}
}
@media (max-aspect-ratio:1/1) and (max-height:640px){body.split #say#say,body.split #bcap#bcap{font-size:14px;padding:4px 10px;top:42px}body.split.door.dnm #say#say,body.split.door.dnm #bcap#bcap{top:38px}
 body.split #cbar #cst,body.split #cbar #bb,body.split #cbar #copen,body.split #cbar #lmic{font-size:12.5px;padding:5px 8px 5px 7px}body.split #dhome#dhome{width:32px;height:32px}body.split #cbar#cbar{left:44px;width:calc(var(--nw) - 50px);gap:4px}
 body.split #dgames#dgames button{min-height:42px}body.split #dok{min-height:38px}body.split #dname input{padding:7px 11px;font-size:17px}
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
    get on() { return on; }, start() { on = true; document.body.classList.add('split'); }, full(v) { if (!document.body.classList.contains('split') && !v && !this.was) return; if (v) { this.was = this.was || on; on = false; } else if (this.was) { on = true; this.was = false; } }, /* [n25 magic] her picture over the whole screen for a moment */
    /* the size of her half in pixels; his half is what is left */
    size() { const W = innerWidth, H = innerHeight; if (!on) return [W, H]; const wide = W > H, f = window.__uiShare || [.5, .5] /* [n41 SCREEN] the share of her pane follows the layout of the moment (ui/layout.js); without it half and half as before */, w = wide ? Math.round(W * f[1]) : W, h = wide ? H : Math.round(H * f[0]), s = document.documentElement.style;
      for (const [k, v] of [['nw', w], ['nh', h], ['hx', wide ? w : 0], ['hy', wide ? 0 : h], ['hw', wide ? W - w : W], ['hh', wide ? H : H - h]]) s.setProperty('--' + k, v + 'px'); S.w = wide ? W - w : W; S.h = wide ? H : H - h; return [w, h]; },
    /* canvas cv as big as his half, core w x h units in the middle */
    fit(cv, g, w, h) { const a = S.w / S.h, uw = Math.max(w, h * a), uh = Math.max(h, w / a), k = Math.min((this.easy ? .8 : Math.min(2, devicePixelRatio || 1)) * S.w / uw, 1100 / uw), pw = Math.round(uw * k), ph = Math.round(uh * k); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      const x = (uw - w) / 2, y = (uh - h) / 2; g.setTransform(k, 0, 0, k, x * k, y * k); const px = uh / S.h, b = Math.max(48, Math.min(76, innerWidth * .14, innerHeight * .09)); g.__m = { x, y, k, tag: (48 + b + 27) * px /* from the bottom edge: a name tag above the AGAIN button */ }; },
    paint(src) { const no = src === 'finger'; if (off.hidden === no) off.hidden = !no; }
  };
}
