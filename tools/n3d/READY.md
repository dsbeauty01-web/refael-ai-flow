# Nova: safe and ready to sell? (27 Dec 2026, re-checked the same evening by a second agent)

**This is not legal advice.** No lawyer wrote or read this. Points marked **(L)** need a privacy lawyer before you rely on them.
Proof and how to run every test: `tools/n3d/ready/README.md`. Sources: `tools/n3d/ready/RULES.md`. "QUESTION" = no checked number.
Child links today: `play.html?c=t-up`, `t-wave`, `t-freeze`, `t-energy` (the safe page). `live.html?c=...` is the old page with no gate: do not give it to children.

## Safe today (each line was tested again today on `play.html?c=t-up` at phone size, by a robot browser on a computer)
1. **Grown-up gate before the camera.** Tap "Play with my camera": a card for a grown-up with a sum to solve. "No" = the camera is never asked for (0 calls) and the game does not start. "Yes" = one camera call, picture only, no sound.
2. **The camera picture stays on the phone.** Camera on: 91 requests. A full robot game: 87. All are plain downloads from our site and from the code library host (cdn.jsdelivr.net). No upload, no live link, no recorder.
3. **Play-time cap.** 15 minutes, then a kind 10 minute break screen that a reload does not skip. (15 and 10 are our choice, not a rule.)
4. **Hidden tab:** the game, the sound and the camera stop. A tap brings them back.
5. **Errors are red, not silent.** A missing sound, a missing add-on, a missing character, a changed code file: each showed a red banner.
6. **Outside code is locked.** The 8 hashes in `play.html` match the real files on the library host (loaded over the internet today). With one wrong hash the page refuses to start and says so.
7. **Kept on the phone:** the date of the grown-up's yes, minutes played, which of Nova's friends were found. No name, picture or sound. No cookies.
8. **No keys or passwords** in the files that are shipped (searched today). Live voice is off on all four pages.
9. **Old pages still work:** nova, uppulse, wave, creature, greeter load and start on `live.html`.

## Not safe yet (plain limits of the above)
- The gate is a sum such as 16 × 6. It stops a 6 year old, not a 10 year old, and it is **not** proof of a parent in any law.
- Gate and banners are English only. No real phone was tested. The old `live.html` pages open the camera with no gate.
- The library host sees each phone's network address. Two tracker files (its loader and its .wasm) cannot be locked with a hash.

## A. Before any child outside your family plays
| What | Why | Who | Cost | Time |
|---|---|---|---|---|
| Send children only `play.html` links; take old `live.html` game links out of the site | Old pages have no gate, no cap, and keep the camera on in a hidden tab | You (links), agent (site) | $0 | 30 min |
| Keep live voice OFF for children | ElevenLabs' privacy policy (19 Dec 2026, section 10) forbids all users to send them voice of anyone under 18. Their terms (9 Oct 2026): under 18 "may not use our Services". So today it is not allowed, with or without a parent's yes | Nobody: leave it off | $0 | 0 |
| Privacy note for parents, Hebrew and English, linked from the gate | Israeli law: say who you are, what you collect and why, when you ask **(L)**. Stores and parents expect it | Agent drafts, lawyer checks | Lawyer: QUESTION | 1 day + lawyer |
| Gate, break screen and banners in Hebrew | First buyers are in Israel. A yes to a text the parent cannot read is not a yes | Agent writes (the texts sit in the page file, no code), you check the Hebrew | $0 | 1 hour |
| Try on real phones: one iPhone, one cheap Android | Every proof here is from a robot browser. Camera permission, sound and speed differ on phones | You: open a `play.html` link, say yes, play one game, switch apps and come back | $0 | 30 min |
| Cancel the keys listed as exposed in the 26 Dec audit, if not done | Anyone holding them can spend your money. (That list was not re-checked today) | You, in each account | $0 | 30 min |

## B. Before taking money
| What | Why | Who | Cost | Time |
|---|---|---|---|---|
| Host the two code libraries on our own site | Then no outside company sees a child's network address, and every file is ours to lock. 12 MB of files, 3.4 MB to download | Agent | $0 | 2 hours |
| Move the game to a host that can send safety headers | Rules the host sends with the page: where code may come from, where data may go. The set is written and passed on all pages. GitHub Pages cannot send it; Lovable: QUESTION | Agent, your account | $0 on a free plan (QUESTION) | 2 hours |
| Parent account and card payment through a seller service | They sell for you and handle foreign tax and refunds. A card payment that tells the card holder of each charge is one accepted way to prove a parent in the US rule (16 CFR 312.5(b)(2)) **(L)** | Agent builds, a senior developer reviews | about 5% a sale (QUESTION) | 1 to 2 weeks |
| Terms, privacy policy, a way to ask for deletion | Israel: Amendment 13, in force 14 Aug 2025. US children's rule (COPPA, amended): in force 23 June 2025, everyone had to comply by 22 Apr 2026, up to $53,088 a violation. UK and EU children's rules **(L)** | Lawyer | QUESTION | lawyer |
| Written permission for the new girl (MetaPerson), only if she is used | Their terms: the licence can be taken back; their FAQ: the Pro plan is needed "to integrate this into your product". The four test pages use the OLD Nova (Ellie, CC BY: the credit is on the page) | You: email Avatar SDK, or pay Pro, or order a model you own | $0 to ask; Pro $800 a month | days |
| Live voice for children, if you still want it | Needs all three: (1) a voice supplier whose terms allow children, or ElevenLabs' written exception; (2) a proven parent yes: the US rule lets a child's voice through without it only if it answers one request, goes to nobody else and is deleted at once, and a talk held by a voice company does not clearly fit **(L)**; (3) our small server that hands out one-time addresses with a daily money cap (code and tests ready, not deployed) | You choose the supplier; agent builds; lawyer checks (2) | Server $0 (QUESTION). ElevenLabs list price about $0.08 a minute plus the AI model: one child, 5 minutes a day, about $12 a month | 1 day after (1) and (2) |
| Credits page | three.js, MediaPipe, CMU sentence, Ellie "CC BY, changed", voices | Agent | $0 | 30 min |
| Count starts, crashes and slow phones, with no child data | After launch we are blind without it. Apple's kids rules do not allow outside trackers, so it is our own counter | Agent | $0 | half a day |

## C. Before scaling
| What | Why | Who | Cost | Time |
|---|---|---|---|---|
| App stores | Apple Kids rules: no links or buying outside a parent gate, no outside trackers or ads; an app that is only a web page can be refused. Google: declare ages, privacy policy, camera | Agent, your store accounts | Apple $99 a year, Google $25 once (from memory, check) | weeks |
| Written security plan and data-keeping rule with a delete date | The amended US rule demands both once you hold any child data; keeping for ever is forbidden **(L)** | Lawyer and agent | QUESTION | days |
| UK and EU launch check | Written risk check for children's data; stricter defaults **(L)** | Lawyer | QUESTION | days |
| Name and character | "Nova" is a common name. A picture made by AI alone is weakly protected **(L)** | Lawyer | QUESTION | days |
| A lighter Nova model | Old Nova is 130,000 triangles and most of her is drawn twice (once more for her floor shadow). The new girl is 56,000. Slow phones pay for this | Agent or a 3D freelancer | $0 to QUESTION | 1 to 3 days |
| Tests run by themselves on every change | Today they run by hand | Agent | $0 | half a day |

## The 5 decisions only you can make
1. **Where first:** Israel only, or also the US and Europe from day one? Each one adds lawyer work and cost.
2. **Live voice for children:** drop it for now (recorded lines only), or look for a supplier that allows children? ElevenLabs does not today.
3. **Which Nova:** old Nova (free with credit, heavy) or the new girl (lighter, licence open: ask, pay $800 a month, or order your own)?
4. **Play rules:** 15 minutes then a 10 minute break; the grown-up's yes remembered 30 days. Keep or change? Is a sum enough as the gate?
5. **Money now or later:** pay a privacy lawyer before the first outside testers, or after? Sell through a seller service or with your own invoices (ask your accountant)?
