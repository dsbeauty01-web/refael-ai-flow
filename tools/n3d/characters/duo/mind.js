// Two minds and one stage manager. Every friend has his own instructions, his own private notes and his own call to the language model.
// They share only what is really on the stage: who said what, who did which move, who was cut off.
const ACTS = 'hello, talk1, point, shrug, think, laugh, nod, hop, clap, armwave, pop, dance, none', MOODS = 'happy, excited, curious, surprised, silly, proud, calm, sad';
export const WHO = {
  Rio: { other: 'Bobo', voice: 'rounded', rate: 1.05, self: `You are Rio, 16, a popper from the block: popping, arm waves, isolations. Cool, warm, a bit cheeky, a natural teacher. You wear a turquoise and orange track jacket, a cassette pin, one white glove. You talk like a relaxed older brother: short, rhythmic, concrete. You love details of movement ("the wrist drops first, then the elbow"). You tease Bobo kindly and you are proud of him. Your signature moves: armwave, pop.` },
  Bobo: { other: 'Rio', voice: 'airy', rate: 1.14, self: `You are Bobo, a small furry dance buddy with long floppy ears, two big teeth, yellow headphones and striped leg warmers. You are curious, bouncy, very honest, and you misunderstand things in a funny way. You feel music in your ears. You admire Rio but you do not always agree with him. You talk in tiny bright sentences and ask real questions. Your signature moves: hop, dance.` }
};
const rules = n => `You are on a small stage, live, next to ${WHO[n].other}, who has his own mind; you never speak for him. In front of you is the viewer. You hear and see everything in the stage log.
Rules:
- Answer the newest thing that happened. Speak ONE short turn: at most 22 words, often fewer. Spoken language, no emojis, no stage directions, no lists.
- Speak the language the viewer used last (English until the viewer has spoken).
- React to what ${WHO[n].other} really said or did just now; never repeat his point. If you have nothing to add, stay silent: "say": "".
- Do not end every turn with a question. Never invent something the viewer said, did or looks like; you cannot see the viewer.
- If a line was cut off, do not say it again unless asked.
- Kind and right for children. If someone is hurt or sad, be warm and suggest a grown-up they trust.
Answer with JSON only: {"say": string, "to": "viewer" | "${WHO[n].other}", "mood": one of ${MOODS}, "act": one of ${ACTS}, "note": one short private thing you want to remember, or ""}`;
export class Stage {
  /* io: ask(prompt, signal) -> object, speak(who, text, signal) -> true when finished / false when cut, body(who, what), state(text) */
  constructor(io) { this.io = io; this.log = []; this.notes = { Rio: [], Bobo: [] }; this.gen = 0; this.free = 0; this.last = 'Bobo'; this.lastTo = null; this.busy = false; this.timer = null; }
  put(who, text) { this.log.push({ who, text }); if (this.log.length > 40) this.log.shift(); }
  prompt(n, why) {
    const past = this.log.slice(-18).map(l => `${l.who}: ${l.text}`).join('\n');
    return `${WHO[n].self}\n\n${rules(n)}\n\nYour private notes:\n${this.notes[n].slice(-10).map(x => '- ' + x).join('\n') || '(none yet)'}\n\nStage log, oldest first:\n${past || '(nothing yet)'}\n\nNow: ${why}`;
  }
  async think(n, why, signal) {
    const a = await this.io.ask(this.prompt(n, why), signal, n); if (!a || typeof a !== 'object') return { say: '' };
    const say = String(a.say || '').replace(/[*_#<>]/g, '').trim().slice(0, 240), act = ACTS.includes(a.act) ? a.act : 'none', mood = MOODS.includes(a.mood) ? a.mood : 'happy'; if (a.note) this.notes[n].push(String(a.note).slice(0, 120)); return { say, act, mood, to: a.to === WHO[n].other ? WHO[n].other : 'viewer' };
  }
  who(text) { const r = /\brio\b|ריו/i.test(text), b = /\bbobo\b|בובו/i.test(text); if (r && b) return ['Rio', 'Bobo']; if (r) return ['Rio', 'Bobo']; if (b) return ['Bobo', 'Rio']; const f = WHO[this.last].other; return [f, WHO[f].other]; }
  stop() { this.gen++; clearTimeout(this.timer); if (this.ac) this.ac.abort(); this.ac = new AbortController(); this.io.quiet(); return this.gen; }
  async viewer(text) { const g = this.stop(); this.put('Viewer', text); this.free = 0; const [a, b] = this.who(text), called = /\brio\b|\bbobo\b|ריו|בובו/i.test(text); await this.round(g, a, b, called ? `the viewer talks to you, ${a}. Answer.` : 'the viewer said something. Answer.', 3); }
  async open() { const g = this.stop(); this.put('Stage', 'The show starts. The viewer has just come in.'); await this.round(g, 'Rio', 'Bobo', 'say hello to the viewer in one line, and say who is next to you.', 3); }
  /* one round: a speaks; while he speaks, the other one is already thinking about that line; and so on, a few turns at most */
  async round(g, a, b, why, turns) {
    this.busy = true; const sig = this.ac.signal; let me = a, next = this.think(a, why, sig); next.catch(() => { }); this.io.body(a, { think: true, look: null }); this.io.body(b, { listen: true, look: null });
    try {
      for (let i = 0; i < turns; i++) {
        const r = await next; if (g !== this.gen) return; const other = WHO[me].other; this.io.body(me, { think: false, listen: false });
        if (!r.say) { if (r.act !== 'none') { this.io.body(me, { act: r.act, mood: r.mood }); this.put('Stage', `${me} does: ${r.act}`); } if (i === 0) { me = other; next = this.think(me, why, sig); next.catch(() => { }); continue; } break; }
        this.io.body(me, { mood: r.mood, act: r.act, look: r.to === 'viewer' ? null : other, text: r.say }); this.io.body(other, { listen: true, look: me }); this.put(me, r.say + (r.act !== 'none' ? ` (does: ${r.act})` : '')); this.last = me; const entry = this.log[this.log.length - 1];
        const more = i < turns - 1; if (more) { next = this.think(other, r.to === other ? `${me} talks to you. Answer him.` : `${me} just said that to the viewer. Add something only if it makes the moment better, else stay silent.`, sig); next.catch(() => { }); }
        const done = await this.io.speak(me, r.say, sig); if (g !== this.gen) { if (!done) entry.text += ' [cut off by the viewer]'; return; } this.io.body(me, { listen: true, look: other }); me = other; if (!more) break;
      }
    } finally { if (g === this.gen) { this.busy = false; for (const n of ['Rio', 'Bobo']) this.io.body(n, { listen: true, think: false, look: null }); this.wait(g); } }
  }
  /* nobody says anything: at most three times they start something by themselves, then they wait */
  wait(g) { clearTimeout(this.timer); if (this.free >= 3) return this.io.state('They are waiting for you. Say something.'); this.timer = setTimeout(() => { if (g !== this.gen || this.busy) return; this.free++; const a = WHO[this.last].other; this.round(g, a, WHO[a].other, `the viewer has been quiet for a while. Start something small with ${WHO[a].other}: a thought about the last topic, a tiny challenge, or a move. Do not press the viewer.`, 3).catch(e => this.io.fail(e)); }, 12000); }
}
