/* THE CARD AT THE END of every game (30 Dec 2026, lane n23): what he won and one true thing he did, in the place of every other card: the bottom of her half (live/mods/start.js).
   const card = makeCard(); card(svg, head, text, label) shows it, card() takes it away. While it stands, the caption of her line and the big word are hushed: the same words are on it. */
const CSS = `body.kc #nlog,body.kc #say#say,body.kc #big#big,body.kc #bcap#bcap{visibility:hidden}
#kcard{position:fixed;z-index:6;left:calc(var(--nw,100vw)/2);bottom:var(--slot,18px);transform:translateX(-50%) scale(.6);display:flex;align-items:center;gap:12px;background:#fff;color:#34205f;border:4px solid #ffd23f;border-radius:22px;padding:8px 18px 8px 10px;opacity:0;pointer-events:none;transition:opacity .25s,transform .45s cubic-bezier(.34,1.56,.64,1);max-width:min(calc(var(--nw,100vw) - 16px),430px);width:max-content;box-sizing:border-box;font-family:"Baloo 2","Nunito",system-ui,sans-serif}
#kcard.on{opacity:1;transform:translateX(-50%) scale(1)}#kcard svg{width:clamp(48px,min(15vw,8vh),76px);height:auto;flex:none}#kcard b{display:block;font-weight:800;font-size:clamp(19px,min(5.6vw,3.4vh),28px);line-height:1.05}#kcard span{display:block;font-weight:700;font-size:clamp(15px,min(4.2vw,2.6vh),20px);line-height:1.15;margin-top:2px;color:#5b4a8a}
@media (prefers-reduced-motion:reduce){#kcard{transition:none}}
`;
export const MEDAL = (a = '#ffd23f', b = '#e8a400') => `<svg viewBox="0 0 60 72" aria-hidden="true"><path d="M16 0h12l6 22H22zM44 0H32l-6 22h12z" fill="#ff5c8a"/><circle cx="30" cy="46" r="24" fill="${a}" stroke="${b}" stroke-width="4"/><path d="M30 32l4.4 9 9.9 1.4-7.2 7 1.7 9.8L30 54.6l-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4z" fill="#fff"/></svg>`;
let one = null;
export function makeCard() { if (one) return one; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const cardE = document.createElement('div'); cardE.id = 'kcard'; cardE.setAttribute('role', 'img'); document.body.append(cardE);
  return one = function card(svg, head, text, label) { document.body.classList.toggle('kc', !!svg); if (!svg) { cardE.classList.remove('on'); return; } cardE.innerHTML = `${svg}<div><b>${head}</b><span></span></div>`; cardE.querySelector('span').textContent = text; cardE.setAttribute('aria-label', label || head + ' ' + text); cardE.classList.add('on'); }
}
