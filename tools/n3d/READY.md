# Nova: safe and ready to sell? (27 Dec 2026)

**This is not legal advice.** I am not a lawyer. Points marked **(L)** must be confirmed by a privacy lawyer before you rely on them.
Proof, sources and how to run the tests: `tools/n3d/ready/README.md` and `tools/n3d/ready/RULES.md`. "QUESTION" = I have no checked number.

## Safe today (each line was tested today)
1. **The camera picture stays on the phone.** With the real body tracker running, the page made 84 requests: all plain downloads, to our own site and to the code library host only. No upload, no live link, no recorder. Same result on today's page and on the new safe page.
2. **No keys or passwords in the game files.** Searched every file that is shipped.
3. **The game keeps almost nothing on the phone.** Old pages: nothing. Safe page: the date of the grown-up's yes and the minutes played.
4. **New safe page** `live.html?c=safe2`: a grown-up gate before the camera; "no" means the camera is never asked for (0 calls) and the game does not start; 15 minutes of play, then a kind 10 minute break; a hidden tab stops the game, the sound and the camera; errors show a red banner; a lost 3D picture comes back; a tapped link goes nowhere.
5. **Outside code is locked to exact versions.** A changed copy of the 3D library is refused by the browser. The files on the library host equal the official ones (12 of 12).
6. **Rights that are clear:** music is made by our own code; voices come from free models that allow selling (Kokoro, Chatterbox); three.js and MediaPipe allow selling; CMU moves may be inside a sold product with the credit line; no font files are shipped.
7. **Nothing broke.** All 8 pages plus the safe page load and start, also with the proposed safety headers switched on.

## A. Before any child outside your family plays
| What | Why | Who | Cost | Time |
|---|---|---|---|---|
| Put the guard on every page a child can reach | Today only `safe2` has it. Other pages open the camera with no gate and keep it on in a hidden tab | Agent | $0 | 10 min |
| Keep live voice OFF for children for now | ElevenLabs' terms (9 Oct 2026) say people under 18 "may not use our Services". Their rule on minors could not be read. A child's voice would also leave the phone: US law then wants proven parent consent **(L)** | You: write to ElevenLabs and ask for a yes in writing | $0 | days |
| Privacy note for parents, Hebrew and English | Israeli law: say who you are, what you collect and why, at the moment of asking **(L)**. Parents and stores expect it | Agent drafts, lawyer checks | QUESTION | 1 day + lawyer |
| Gate and banners in Hebrew | First buyers are in Israel. A yes to a text the parent cannot read is not a yes | Agent, you check the Hebrew | $0 | 1 hour |
| Try it on real phones: one iPhone, one cheap Android | Every proof today is from a robot browser on a computer | You | $0 | 1 hour |
| Cancel the exposed keys from yesterday's audit, if not done yet | Anyone can spend your money with them | You | $0 | 30 min |

## B. Before taking money
| What | Why | Who | Cost | Time |
|---|---|---|---|---|
| Written permission for the new girl (MetaPerson) | Their terms: the licence can be taken back; selling an avatar to others needs notice and maybe a share of income. Their FAQ: the Pro plan is needed "to integrate this into your product". I found no sentence that clearly allows a sold game on the free plan | You: email Avatar SDK. Or pay Pro. Or order a model you own | $0 to ask; Pro is $800 a month | days |
| Host the two code libraries ourselves | Then no outside company sees a child's network address, and nobody else can change our code. 12 MB of files, 3.4 MB to download, same as now | Agent | $0 | 2 hours |
| Move the game to a host that can send safety headers | These are rules the host sends with the page: where code may come from, where data may go. The set is written and tested. GitHub Pages cannot send it. Lovable: QUESTION | Agent, your account | $0 on a free plan (QUESTION) | 2 hours |
| Parent account and card payment through a seller service | They sell for you, handle tax abroad and refunds. A card payment is also one accepted way to prove a parent in US law **(L)** | Agent builds, a senior reviews | about 5% a sale (QUESTION) | 1 to 2 weeks |
| Terms, privacy policy, a way to ask for deletion | Israel (Amendment 13, since 14 Aug 2025), US children's rule (full force since 22 Apr 2026, up to $53,088 a violation), UK and EU children's rules **(L)** | Lawyer | QUESTION | lawyer |
| Live voice, the safe way (after ElevenLabs says yes) | A small server hands out one-time addresses: only our site, 3 talks a phone a day, a money cap, an off switch. Code and 17 tests are ready, not deployed. Sound saving off. Nova says she is a computer character | Agent, your ElevenLabs settings | Server $0 (QUESTION). Voice about $0.08 a minute plus the AI brain: a child playing 5 minutes daily costs about $12 a month | 1 day |
| Credits page | three.js, MediaPipe, CMU sentence, Ellie "CC BY, changed" on old pages, voices | Agent | $0 | 30 min |
| Count starts, crashes and slow phones, with no child data | After launch we are blind. Apple does not allow outside trackers in kids' apps, so we build our own counter | Agent | $0 | half a day |

## C. Before scaling
| What | Why | Who | Cost | Time |
|---|---|---|---|---|
| App stores | Apple Kids rules: no links or buying outside a parent gate, no outside trackers or ads, no child data to others; an app that is only a web page can be refused. Google: declare ages, privacy policy, camera and microphone declared | Agent, your store accounts | Apple $99 a year, Google $25 once (from memory) | weeks |
| Written security and data-keeping rules | The US rule demands both in writing once you hold any child data **(L)** | Lawyer and agent | QUESTION | days |
| UK and EU launch check | Written risk check for children's data; stricter defaults **(L)** | Lawyer | QUESTION | days |
| Name and character | "Nova" is a common name. A picture made by AI is weakly protected **(L)** | Lawyer | QUESTION | days |
| Exact counters in the voice server, a second voice supplier | The simple counters can slip when many phones ask at once | Agent | small | days |
| Tests run by themselves on every change | Today they run by hand | Agent | $0 | half a day |

## The 5 decisions only you can make
1. **Where first:** Israel only, or also the US and Europe from day one? Each one adds legal work and cost.
2. **Live voice for children:** wait for ElevenLabs' written yes, change supplier, or start with recorded lines only? And who pays about $12 a month for each daily child?
3. **The new girl:** ask Avatar SDK, pay $800 a month, or order a model that is fully yours (one payment)?
4. **Play rules:** 15 minutes then a 10 minute break, and the grown-up's yes remembered for 30 days. Keep or change?
5. **Money now or later:** pay a privacy lawyer before the first outside testers, or after? Sell through a seller service or with your own Israeli invoices (ask your accountant)?
