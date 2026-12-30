/* [n20, 30 Dec 2026] ONE PLACE DECIDES WHAT HIS WORDS MEAN. The games (round.js, upscript.js), the chat line and the notes to her live voice all ask here, so the page and she never act on two different meanings.
   Why: "Okay. I'm ready. Can you hear me?" was taken as the button I'M READY and skipped her opening show; it is a question. The rule: a wish counts only when it is the WHOLE meaning of what he said.
   decide(text, { picking }) -> { act: 'left' | 'right' | 'again' | 'slow' | 'skip' | 'ready' | 'tired' | 'whose' | 'see' | 'help' | 'play' (the game with the music, now) | '', ask: true when there is something to answer }
   How: the sentence is cut at . ? ! , ; every piece is read alone. A question or a story in ANY piece = no wish is done (except choosing an arm: "Right. Can you see me?" chooses the right arm AND is a question). */
import { leaving } from './meaning.js';
const FILL = new Set("ok okay yeah yes yep yup um uh er hmm oh ah so well now then please nova hey hi alright right-now and but i i'm im am want wanna would like to go do the a an my your this that one ones it it's that's all right let's lets let me can we take choose pick use with on is just think maybe actually sure good great cool hand arm side part step game move thing time next".split(' '));
const clean = t => String(t || '').toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
const words = t => t.split(/[^\p{L}'-]+/u).filter(Boolean);
/* nothing of weight left when the wish and the small words are taken away */
const only = (t, re) => words(t.replace(re, ' ')).filter(w => !FILL.has(w)).length === 0;
const WHOLE = [
  ['whose', /\bwho('s|s| is|se)?\b.*\b(turn|start|starts|first|goes|go|last)\b|\b(you|me|i) start\b.*\b(or|you|me|i)\b|\bis it (my|your) turn|\b(my|your) turn\s*\?|תור מי|מי מתחיל/, 0],
  ['see', /\b(can'?t|cannot|can not|don'?t|do not|not) see (you|your|nova|anything|it)\b|\bwhere are you\b|לא רואה/, 0],
  ['slow', /\b(slow(er|ly)?( down)?|too fast)\b|לאט|מהר מדי/, 1], ['again', /\b(do |show |say )?(it |that |me )?(again|repeat|one more time|once more)\b|שוב|עוד פעם/, 1], ['skip', /\b(skip|next|pass|move on|go on)\b|הבא|דלג/, 1],
  ['ready', /\b(i'?m|i am|am)? ?ready\b|\blet me (try|do it|go)\b|\bmy turn\b|\bi go\b|מוכן|מוכנה/, 1],
  ['help', /\bwhat (do|should|am|are|now|did) i\b|\bwhat now\b|\bhow (do|does|to|can|should)\b|\bdon'?t (get|understand|know)\b|\bconfus|\bhelp\b|\bshow me\b|מה עושים|מה לעשות|לא הבנתי|איך/, 0]];
const isQ = t => /\?/.test(t) || /^(what|who|whose|where|when|why|how|which|is|are|do|does|did|can|could|should|will|would)\b/.test(t);
/* the arm. The last side he names wins; "not the left" = the other one; "all right", "that's right", "right now" are no side */
export function side(text) { const t = clean(text), nt = /\bnot (?:the |my )?(left|right)\b/.exec(t), s0 = t.replace(/\bnot (?:the |my )?(?:left|right)\b/g, ' '); if (nt && !/\b(left|right)\b/.test(s0)) return nt[1] === 'left' ? 'right' : 'left';
  const s = s0.replace(/\b(all ?right|alright|that'?s right|you'?re right|right (now|there|here|away)|right\?)/g, ' '), L = Math.max(s.lastIndexOf('left'), s.lastIndexOf('שמאל')), R = Math.max(s.search(/\bright\b(?!.*\bright\b)/), s.search(/\bwrite\b/), s.lastIndexOf('ימין')); return L === R ? '' : L > R ? 'left' : 'right'; }
const NOPLAY = /\b(when|what|which|how|why|who|where|don'?t|do not|not|no|stop|off|loud|louder|quiet|love|likes?|hate|new|other|another|different|all the|games|name of|school|home|class|yesterday)\b/, PLAY = /\b(play|start|do|want|have|hear|need|with|give me|put on|turn on|get|go to|skip to)\b.*\b(games?|music|song)\b|^(the |some )?(music|song)( now| please)*\W*$|\b(music|song|game) (now|please)\b|(תשים|רוצה|אפשר).*(מוזיקה|שיר)/;
const wantsPlay = bits => bits.some(b => words(b).length <= 14 && (/\b(have|got|play) (like )?(a |some )?(song|music) for me\b/.test(b) || PLAY.test(b) && !NOPLAY.test(b)));
export function decide(text, o = {}) {
  const t = clean(text); if (!/\p{L}/u.test(t)) return { act: '', ask: false }; const bits = t.split(/(?<=[.?!,;])\s+/).map(b => b.trim()).filter(b => /\p{L}/u.test(b)), out = { act: '', ask: false };
  if (o.picking) { const s = side(t); if (s) return { act: s, ask: bits.some(b => isQ(b) && !/\b(left|right)\b/.test(b)) }; }
  /* [n20c, 30 Dec, his phone] "Let's play the game. Can we play the game? You have like a song for me or something?" in lesson part 5: she said "music comes at the very end" and the lesson went on. It is a wish: the music game begins now. */
  if (wantsPlay(bits)) return { act: 'play', ask: false };
  if (/\bdon'?t stop\b/.test(t)) return { act: '', ask: true }; if (leaving(t)) return { act: 'tired', ask: false };
  let rest = false; for (const b of bits) { let hit = ''; for (const [k, re, whole] of WHOLE) { if (!re.test(b)) continue; if (whole && (isQ(b) || /\b(not|don'?t|never|can'?t)\b/.test(b) || !only(b, re))) continue; hit = k; break; }
    if (hit) out.act = hit === 'ready' && out.act ? out.act : hit; else if (words(b).some(w => !FILL.has(w)) || isQ(b)) rest = true; }
  if (rest) { if (/^(slow|again|skip|ready)$/.test(out.act)) out.act = ''; out.ask = true; } if (/^(whose|see|help)$/.test(out.act)) out.ask = true;
  return out; }
/* the older name for the same thing */
export const readWords = (text, picking) => { const d = decide(text, { picking }); return d.act || (d.ask ? 'ask' : ''); };
