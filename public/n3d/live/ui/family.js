/* live/ui/family.js: WHAT A FAMILY SEES (lane n41 SCREEN, 31 Dec 2026). A page switches it on with the json key "fam": 1; "&fam=off" = the page as it was.
   Product manager, 31 Dec, from the live pages on a phone: after "Play with my camera" a child of 7 met a white "Grown-up check" card with about 90 words about live voice;
   and the test team's things (the recording question, Log, Mic, Type) stood on every screen. Rule H8 of tools/n3d/ui/SKILL-nova-screens.md: no test things for families.
   A visitor WITHOUT the owner's test key on this device (?qa=CODE once, see mods/guard-boot.js) and without "&test=1" in the address is a family:
   - the add-ons log, brain (live voice) and listen (microphone) are not loaded at all: nothing is asked, no microphone opens, the game starts at once in the recorded voice;
   - the chips Mic and Type and the notes about the microphone are not shown.
   With the key or "&test=1" the page is exactly as before. The old tests run in that view (tools/n3d/test/all.cjs sets NOVA_OWNER=1; FAMILY=1 runs them as a family).
   engine.js calls early() right after the page json is read, before anything of the page is loaded. */
const CUT = ['log', 'brain', 'listen'];
export const owner = Q => { let q = window.__qa || ''; try { q = localStorage.getItem('nova.qa.v1') || q; } catch (e) { } return !!q || Q.get('test') === '1' || ['brainws', 'brainlog', 'sock', 'log'].some(k => Q.has(k)) /* the test tools of the live voice (a pretend voice service on this computer) are the owner's view too */; };
export function early(CFG, Q) {
  if (owner(Q)) return false;
  document.body.classList.add('fam');
  if (Array.isArray(CFG.mods)) { CFG.famCut = CFG.mods.filter(m => CUT.includes(m)); CFG.mods = CFG.mods.filter(m => !CUT.includes(m)); }
  const st = document.createElement('style'); st.textContent = 'body.fam #copen,body.fam #lmic,body.fam #smic,body.fam #cmic,body.fam #lnote,body.fam #nlog,body.fam #nrq,body.fam #nqa{display:none!important}'; document.head.append(st);
  return true;
}
