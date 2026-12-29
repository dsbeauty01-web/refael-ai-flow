/* WHAT HE MEANS (29 Dec 2026, lane n19). For her recorded voice only: with live voice her own brain understands. Pure functions, no page: tools/n3d/talk/meaning.mjs is the table of sentences that must come out right.
   mean(text, ctx) -> { list: [{ k: line, act }], strong, cmd }.  Order = what matters most to a person: his body, his heart, leaving, not understanding, the sound, the lesson, about her, small talk.
   A sentence nobody planned is never covered with "got it": she says that she did not get it. */
const N = "(?:not|don'?t|doesn'?t|isn'?t|never|no|didn'?t|won'?t|can'?t|aren'?t|wasn'?t)", neg = new RegExp('\\b' + N + '\\b', 'i');
export const norm = t => String(t || '').toLowerCase().replace(/[’`]/g, "'").replace(/\b(do|does|did|is|are|was|were|would|could|should|have|has) not\b/g, "$1n't").replace(/\bcan ?not\b/g, "can't").replace(/\bi am\b/g, "i'm").replace(/\b(dont|doesnt|didnt|cant|isnt|wont)\b/g, m => m.slice(0, -1) + "'t").replace(/\bim\b/g, "i'm").replace(/\s+/g, ' ').trim();
/* he really wants to end it: a short clear phrase, nothing around it that turns it. "I'm not tired", "when does it stop", "please don't stop" are not */
export const leaving = x => { const t = norm(x).replace(/[.,!]/g, ''); if (/עייף|עייפה|מספיק|להפסיק/.test(t)) return true; return /^(?:(?:no|ok|okay|please|nova|sorry|hey|i'm|i|so|very|too|really|just|now|want to|wanna|have to|need to|let's|can we|we|a bit|a little|think)\s+)*(?:tired|exhausted|stop|quit|leave|enough|that's enough|no more|bye|bye bye|goodbye|done|finished|go home|going home|go now|rest)(?:\s+(?:now|please|nova|it|this|the game|playing|dancing|here|for today|today|thanks|thank you))*$/.test(t) || /^(?:no |nova )*i don't (?:want to|wanna) (?:dance|play|do (?:it|this)|go on|continue)(?: (?:any ?more|now|nova|this|it))*$/.test(t); };
const hush = t => /^(?:(?:please|nova|no|just|oh|hey)\s+)*(?:stop|pause|quiet|be quiet|shh+|shut up|stop it|stop talking)(?:\s+(?:please|nova|now|it))*$/.test(t);
export function yesNo(x) { const t = norm(x).replace(/[.,!?]/g, ''); if (/\b(don't|never) (stop|quit|leave|end)\b|\bkeep (going|dancing|playing)\b|\bi want to (continue|go on|play|dance|stay)\b/.test(t)) return 'yes'; if (leaving(t) || /^(?:no|nope|nah)(?:\s+(?:thanks|thank you|nova|more|please|sorry|no))*$/.test(t)) return 'no'; if (/^(?:yes|yeah|yep|yup|ok|okay|sure|go|continue|alright|ready|please|of course|i'm (?:ready|ok|okay|fine|good))\b/.test(t) || /\b(go on|let's go|i'm ready|start again|go ahead)\b/.test(t) && !neg.test(t)) return 'yes'; return ''; }
const BODY = /\b(can't breathe|(?:hard|difficult) to breathe|out of breath|heart (?:hurts|races)|dizzy|faint\w*|ouch|bleed\w*|headache|i (?:just )?fell|fell down|in pain|(?:it|this|that) hurts|(?:broke|broken|twisted|sprained|hurt) my|my .{0,24}\b(?:hurts?|hurting|broken|aches?|in pain|injured|bleeds?))\b/, NOBODY = /\b(doesn't|don't|not|never|didn't) hurt|\b(does|will|can|did) (it|this) hurt\b/;
const HERE = { freeze: /\bfreeze\b/, wave: /\bwave\b/, energy: /\benergy\b/, up: /\b(up )?groove\b/ };
export function mean(x, c = {}) {
  const raw = String(x || ''), T = norm(raw), t = T.replace(/^(?:(?:hi|hey|hello|yo|ok|okay|um|uh|so|nova|please|wait|no no|but)[\s,!.]+)+(?=\S+ \S)/, ''), L = [], add = (k, act) => { if (!L.some(q => q.k === k)) L.push({ k, act: act || '' }); }, n = t.split(/\s+/).length, no = neg.test(t);
  const out = strong => ({ list: L, strong: !!strong, cmd: '' });
  /* --- his body, his heart --- */
  if (/\b(kill(ing)? myself|want to die|hurt(ing)? myself|end my life|suicid\w*|don't want to live)\b/.test(t)) { add('v_talk', 'help'); return out(1); }
  if (BODY.test(t) && !NOBODY.test(t)) { add('v_care', 'care'); return out(1); }
  if (/\b(wheelchair|crutch\w*|can't (?:stand|walk|move my|use my)|(?:only|just) one (?:leg|arm))\b/.test(t)) { add('v_sit', 'sit'); return out(1); }
  if (/\b(died|passed away|dead|funeral|nobody (?:likes|loves|plays)|(?:hates?|left|bullie[sd]|laugh\w* at) me|(?:in|at) (?:the )?hospital|i(?:'m| feel| am) (?:so |very |really |a bit |a little )?(?:sad|lonely|alone|depressed|upset|crying|scared of)|i miss my|bad day)\b/.test(t) && !/\bnot sad\b/.test(t)) { add('v_sad', 'sad'); return out(1); }
  /* --- stop, leave, wait, another game --- */
  if (hush(T) || leaving(T)) { add('v_stop', 'shall'); return out(1); }
  if (/\b(another|other|different|new|change|switch)( the)? games?\b/.test(t) && !no) return { list: [], strong: true, cmd: 'back' };
  for (const g in HERE) if (g !== c.game && HERE[g].test(t) && !no && /\b(want|play|teach|do|show|go to|let's|try|open|can we|instead)\b/.test(t) && !(g === 'up' && c.game !== 'up' && !/groove/.test(t))) return { list: [], strong: true, cmd: 'back' };
  if (/\b(one|a|just a|give me a) (minute|moment|second|sec)\b|\b(brb|be right back|hold on|not ready|not yet|bathroom|toilet)\b|\b(calling|ringing|at the door)\b|\b(drink|get|need) (some |my )?water\b/.test(t)) { add('v_rush', 'rush'); return out(1); }
  /* --- about the talk itself --- */
  if (/\b(?:didn't|don't|not|never) (?:you )?(?:answer|listen|hear)\w*( to)?( me)?\b|\bignor(?:e|ed|ing) me\b|\blet me (?:talk|speak|finish)\b|\bi'm (?:talking|speaking)\b|\blisten to me\b|\bdon't interrupt\b/.test(t) && !/\bi (?:can't|don't|didn't)\b/.test(t)) { add('v_sorry', 'more'); return out(1); }
  if (/\btoo much talk\w*|\btalk(?:ing)? (?:too|so) (?:much|long)|\b(?:stop|less|enough) talk\w*|\bbla+h?\b|\bbor(?:ing|ed)\b|\bjust (?:start|dance|play)\b|\blet's (?:just )?(?:start|dance|play|begin|move|do it)\b|\bstart (?:the |with )?(?:game|music|dance|dancing|already)\b|\bcan we (?:just )?(?:start|dance|play|begin)\b/.test(t) && !/\b(not|isn't|never) (?:so |that )?bor|\bdon't (?:start|just)/.test(t)) { add('v_less', 'brief'); return out(1); }
  if (/\bcan't hear (?:you|anything|nova|it)\b|\b(?:music|click|voice|sound|you're|it's|you are) .{0,14}(?:quiet|low|silent)\b|\blouder\b|\bno sound\b/.test(t)) { add('v_louder'); return out(1); }
  if (/\bmusic\b.*\b(loud|down|noisy)\b|\b(turn|too) .*\bmusic\b.*(down|loud)/.test(t)) { add('v_music', 'music'); return out(1); }
  if (/\b(?:voice|you're|you are|nova|it's|so|too) .{0,10}(?:loud|shouting|noisy)\b|\bstop shouting\b/.test(t)) { add('v_quiet', 'quiet'); return out(1); }
  /* --- he does not understand --- */
  if (c.up && /\bdrop\b/.test(t) && /\b(what|mean|understand|which|how)\b/.test(t)) { add('v_drop', 'check'); return out(1); }
  if (/\b(?:don't|didn't|not|no|can't|never) (?:really |quite )?(?:understand|understood|get (?:it|this|that|you)|follow|know what)\b|\bwhat (?:do|does|did|you|that|it|this|is)?\s*(?:you|that|it|this)?\s*(?:mean|say)\b|\bconfus\w*|\bexplain\b|\bwhat now\b|\bready for what\b|^(?:what|huh|pardon|say what|sorry what|i'm lost)\W*$|ไม่เข้าใจ|ไม่รู้|לא הבנתי|לא מבינ|no entiendo/.test(t)) { add('@about', 'check'); return out(1); }
  /* --- his name --- */
  if (/\bwhat('?s| is) my name\b|\bknow my name\b|\bwho am i\b/.test(t)) { add(c.name ? 'v_yourname' : 'v_askname', c.name ? 'showname' : 'more'); return out(1); }
  if (/\b(?:my name(?:'s| is)|call me|name is)\s+\p{L}{2,}/u.test(t) && !/\bnot my name\b/.test(t)) { add('v_name', 'name'); return out(1); }
  /* --- questions and remarks; more than one may be in one breath --- */
  if (/\bhow('?s| is| are| was)? (?:you|u|it going|things|your day|life)\b|\bhow are\b|\bwhat's up\W*(?:nova)?\W*$/.test(t)) add('v_how');
  if (/\bare you (?:a |an |really )?(?:real|human|person|robot|ai|computer|fake|alive|people)\b|\byou're (?:a |an )?(?:robot|ai|computer|fake)\b/.test(t)) add('v_real');
  if (/\bhow old\b/.test(t)) add('v_age'); if (/\bwho are you\b|\bwhat('?s| is) your name\b|\btell me about you(?:rself)?\W*$/.test(t)) add('v_who');
  if (/\bcan't (?:you )?see me\b|\bcan you not see me\b|\bi'm (?:right |standing |just )*here\b/.test(t)) add('v_step'); else if (/\b(?:can|do|did) you see (?:me|us)\b/.test(t)) add('v_see');
  if (/\b(?:can|do|did) you hear me\b|\bare you (?:there|listening)\b/.test(t)) add('k_hi');
  if (/\bhow (?:long|much (?:time|longer|more))\b|\bhow many (?:minutes|moves|parts|more)\b|\bwhen (?:does|will|is) (?:it|this) (?:stop|end|over|finish\w*)\b/.test(t)) add('v_long');
  if (c.up && /\bwhy\b.*\b(up|down|drop)\b/.test(t)) add('v_whyup'); else if (/^why\W*$/.test(t)) add(c.up ? 'v_whyup' : 'v_why'); else if (/\bwhy\b.*\b(we|need|shoulder|elbow|wrist|knee|knees|hips?|chest|head|this|it|i)\b/.test(t) && !/\bwhy .{0,8}\byou\b/.test(t)) add('v_why');
  if (c.up && /\b(?:what|where)('?s| is| are)?\b.*\b(?:beat|count|click)s?\b/.test(t)) add('v_beat');
  if (/\bwhich (?:two|one|part)\b/.test(t) && c.pick) add('v_two');
  if (c.up && /\b(?:what|how)('?s| is| does)?\b.*\b(?:the up|go up|up mean)\b/.test(t)) add('v_up');
  if (!L.length && /\bwhat('?s| is| are| does)?\b.*\b(?:groove|wave|freeze|energy|game|bar|this|we doing|we do|i do|to do|happening)\b|\bhow (?:does|do) (?:it|this|that|i|we)\b|\bwhat (?:do|should) (?:i|we)\b|\bshow me\b/.test(t)) add('@about');
  if (/\b(?:is|was) (?:this|that|it) (?:right|ok|okay|good|correct)\b|\blike (?:this|that)\W*$|\bam i (?:doing|right|good)\b|\bdid i (?:do|get|move|hold|win)\b/.test(t) && !/^(?:i|we) (?:like|love)/.test(t)) add(c.lifts ? 'v_right' : 'v_soon');
  if (!no && /\bi'm (?:already )?(?:a |an )?(?:professional |real |popping |hip ?hop )*(?:dancer|popper|teacher|dance teacher|popping teacher)\b|\bi (?:dance|teach|popping)\b.*\b(?:year|years|teacher|well|professional|every)\b|\bdancer \d+/.test(t)) { add('v_dancer', 'brief'); return out(1); }
  if (!no && /\bi (?:already )?(?:know|knew) (?:it|this|that|how|already)\W*(?:already|one|move)?\W*$|\bi can (?:already )?do (?:it|this|that)\W*(?:already)?\W*$|\b(?:it's|this is|that's|too|so|very) easy\b|^easy\b/.test(t)) { add('v_know', 'brief'); return out(1); }
  if (!no && /\bi did it\b|\blook at me\b|\bi made it\b|\bi got it\b|\bnailed it\b|\bwoo+(?:hoo+)?\b/.test(t)) add('v_joy');
  if (!no && /\byou(?:'re| are| look) (?:so |very |really |such a )?(?:cute|great|cool|funny|nice|beautiful|good|pretty|awesome|amazing|sweet|the best)\b|\bi (?:like|love) (?:you|your)\b|\bthank(?:s| you)\b/.test(t)) add('v_thanks');
  if (/\b(?:hard|difficult|tricky|too fast|scared|shy|nervous|embarrass\w*|bad at|i'm bad|dance badly|i'm stupid|not good|not easy|i can't)\b/.test(t) && !/\bnot (?:so |that |too )?(?:hard|difficult|shy|scared)\b/.test(t)) add('v_hard');
  if (!no && n < 8 && /\bi'm ready\b|^ready\b|^let's go\W*$|^go+\W*$|^come on\W*$/.test(t)) add('v_ready');
  if (!no && /\b(?:so |really |very )?fun\b|\byay\b|\b(?:love|like) (?:it|this|that)\b|\bi'm (?:happy|good|great|fine|excited)\b/.test(t)) add('k_fun');
  if (L.length) return out(0);
  if (/^(?:(?:hey|hi|yo|hello|excuse me|um|uh|wait|sorry|listen|please|nova|hold on)\W*)+$/.test(T)) { add('v_yes', 'more'); return out(0); }
  if (/\b(?:do|are|have|can|did|would|will|were) you\b|\byour (?:favou?rite|mom|mum|dad|hair|house|dog|cat|friends?|eyes|clothes)\b|\byou (?:like|eat|sleep|live|have)\b/.test(t)) add('v_comp');
  else if (/\?\s*$/.test(raw) || /^(?:what|who|why|how|when|where|which|can|could|do|does|did|is|are|will|would)\b/.test(t)) add('v_dunno');
  return out(0); }
