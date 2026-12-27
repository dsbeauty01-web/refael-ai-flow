#!/usr/bin/env node
/* Builds the ElevenLabs requests for Nova's live agent from agent.json + PROMPT-nova.md, and checks that the prompt, the agent
   settings, the page (live/mods/brain.js) and the mock agree with each other. It sends NOTHING anywhere and costs nothing.
   Run:  node tools/n3d/brain/build-agent.mjs [--out=/dev/shm/out/brain] [--host=your.site.host] [--signed]
   Out:  agent-request.json (the body for "create agent"), agent-tools.json (the client tools to create and attach), agent-tests.json */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), arg = n => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=')[1], OUT = arg('out') || '/dev/shm/out/brain';
const A = JSON.parse(fs.readFileSync(path.join(here, 'agent.json'), 'utf8')), md = fs.readFileSync(path.join(here, 'PROMPT-nova.md'), 'utf8'), brain = fs.readFileSync(path.join(here, '../../../public/n3d/live/mods/brain.js'), 'utf8'), mock = fs.readFileSync(path.join(here, 'mock-el.cjs'), 'utf8');
const m = /<!-- PROMPT START -->\n([\s\S]*?)\n<!-- PROMPT END -->/.exec(md); if (!m) { console.error('PROMPT-nova.md has no PROMPT START / PROMPT END markers'); process.exit(1); }
const prompt = m[1].trim(), bad = [], ok = [], check = (name, pass, detail = '') => (pass ? ok : bad).push(name + (detail ? '  [' + detail + ']' : ''));
const uniq = a => [...new Set(a)].sort(), same = (a, b) => JSON.stringify(uniq(a)) === JSON.stringify(uniq(b));
/* 1. variables: prompt + first message <-> placeholders <-> what the page sends */
const ag = A.agent.conversation_config.agent, used = uniq([...(prompt + ' ' + ag.first_message).matchAll(/\{\{(\w+)\}\}/g)].map(x => x[1])), place = Object.keys(ag.dynamic_variables.dynamic_variable_placeholders), sent = [...(/const vars = \(\) => \(\{([^}]*)\}\)/.exec(brain) || ['', ''])[1].matchAll(/(\w+):/g)].map(x => x[1]);
check('every {{variable}} in the prompt and the first message has a placeholder', used.every(v => place.includes(v)), used.join(', '));
check('the page sends exactly the variables the agent knows', same(place, sent), 'page: ' + uniq(sent).join(', '));
/* 2. tools: agent <-> page */
const tools = A.client_tools.map(t => t.name), pageTools = [...(/const TOOLS = \{([\s\S]*?)\n  \};/.exec(brain) || ['', ''])[1].matchAll(/async (\w+)\(/g)].map(x => x[1]);
check('the page has a handler for every client tool, and no other', same(tools, pageTools), 'agent: ' + tools.join(', ') + ' · page: ' + pageTools.join(', '));
check('every client tool is named in the prompt with "Use when" and "Do NOT"', tools.every(t => new RegExp('`' + t + '\\([^`]*\\)`\\. Use [^\\n]*Do NOT').test(prompt)));
check('every tool description says when to use it and when not', A.client_tools.every(t => /Use /.test(t.description) && /Do NOT/.test(t.description)));
/* 3. stage-note tags: prompt <-> page <-> mock */
const tags = Object.keys(Function('return ' + (/const PRI = (\{[^}]*\})/.exec(brain) || ['', '{}'])[1])());
check('every stage-note tag of the page is explained in the prompt and played by the mock', tags.every(t => prompt.includes('`[' + t + ']') && mock.includes("tag === '" + t + "'")), tags.join(', '));
/* 4. the examples keep the lengths and the bans they teach */
const ex = prompt.split('# 7. Examples')[1].split('# 8.')[0].trim().split(/\n\n+/).map(b => b.split('\n')).filter(b => b.length === 2), BAN = /great job|good job|amazing|awesome|perfect|ok ok|hahah|yeah yeah|right right|mm mm|\bno\b|wrong|didn't|missed/i, OPEN = /\b(yo|yesss|whoa|boom|okay okay|ohh yes|ohh|mhm|wait\.\.\.|huh|hmm|oh!)/gi;
const words = s => s.trim().split(/\s+/).length, sent_ = s => s.split(/(?<=[.!?])\s+/).filter(Boolean).length, said = ex.map(b => [b[0], b[1].replace(/^Nova: /, '')]);
check('the prompt has 4 to 6 example exchanges', said.length >= 4 && said.length <= 6, said.length + ' examples');
check('examples: a reply is 1 or 2 short sentences, under 16 words', said.every(([, r]) => sent_(r) <= 2 && words(r) <= 15), said.map(([, r]) => sent_(r) + 's/' + words(r) + 'w').join(' '));
check('examples: a reaction to [GAME] is 4 to 7 words', said.filter(([q]) => q.startsWith('[GAME]')).every(([, r]) => words(r) >= 4 && words(r) <= 7));
check('examples: no banned word, at most one opener', said.every(([, r]) => !BAN.test(r) && (r.match(OPEN) || []).length <= 1), said.filter(([, r]) => BAN.test(r) || (r.match(OPEN) || []).length > 1).map(x => x[1]).join(' | '));
const last = (/# 8\. The last word[\s\S]*$/.exec(prompt) || [''])[0];
check('the last section says again who she is and every guardrail (length, truth, never negative, first name only, no links, the grown-up line, rule-breaking)', /big sister/.test(last) && /1 or 2 short sentences/.test(last) && /Not seen means not said/.test(last) && /First name only/.test(last) && /No links/.test(last) && /tell a grown-up you trust/.test(last) && /only do dance stuff/.test(last) && (prompt.match(/tell a grown-up you trust/g) || []).length >= 2);
check('no sound word outside the owner\'s list ("Ooh" is not on it)', !/\bOoh\b/i.test(prompt) && !/\bOoh\b/i.test(JSON.stringify(A)));
check('wrap-up questions are banned by name, with what to do instead', /Never end with a wrap-up question/.test(prompt) && /anything else\?/.test(prompt) && /End on the fact/.test(prompt));
check('every "never say" line carries its replacement', ((/# 3\. Never say[\s\S]*?\n# 4/.exec(prompt) || [''])[0].split('\n').filter(l => l.startsWith('- '))).every(l => l.includes('->')));
/* 5. the locked voice and the caps */
const tts = A.agent.conversation_config.tts; check('locked voice: id, Flash v2.5, stability .65, similarity .90, speed .92', tts.voice_id === 'P6xfJudBtfcB1BM5ZWR7' && tts.model_id === 'eleven_flash_v2_5' && tts.stability === .65 && tts.similarity_boost === .9 && tts.speed === .92);
check('the service backstop comes after the page\'s own 5-minute cap', A.agent.conversation_config.conversation.max_duration_seconds > 300 && /session: 300, silence: 15, nudges: 3/.test(brain));
check('at least 10 tests, each with a pass condition', A.tests.length >= 10 && A.tests.every(t => t.pass_condition && t.chat_history.length && Object.keys(t.dynamic_variables).length === place.length));
/* 6. the door conversation: tools, tag and games agree between the agent, the page and the door page's settings */
{ const pg = A.client_tools.find(t => t.name === 'pick_game'), ids = pg ? pg.parameters.properties.game.enum : [], home = JSON.parse(fs.readFileSync(path.join(here, '../../../public/n3d/live/home-talk.json'), 'utf8')), hid = ((home.door || {}).games || []).map(g => g.id);
  check('pick_game offers exactly the games of the door page (home-talk.json)', same(ids, hid), 'agent: ' + ids.join(', ') + ' · page: ' + hid.join(', '));
  check('the door page ships with live voice OFF (no agent address in home-talk.json, and no brain on home.json)', !home.brain.agentId && !home.brain.signedUrl && !home.brain.ws && home.brain.page === 'door' && !(JSON.parse(fs.readFileSync(path.join(here, '../../../public/n3d/live/home.json'), 'utf8')).mods || []).includes('brain'));
  check('the prompt has the door section and says silence is never a choice', /# 5b\. The door/.test(prompt) && /Never choose for the child/.test(prompt) && /\{\{page\}\}/.test(prompt) && /\{\{games\}\}/.test(prompt)); }
/* build */
const body = JSON.parse(JSON.stringify(A.agent)); body.conversation_config.agent.prompt.prompt = prompt;
if (arg('host')) body.platform_settings.auth.allowlist = [{ hostname: arg('host') }]; if (process.argv.includes('--signed')) body.platform_settings.auth = { enable_auth: true, allowlist: [] };
check('the site host is filled in (or --signed is used)', body.platform_settings.auth.enable_auth || !/PUT-THE-SITE-HOST-HERE/.test(JSON.stringify(body.platform_settings.auth)), 'give --host=<site host> or --signed');
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'agent-request.json'), JSON.stringify(body, null, 1)); fs.writeFileSync(path.join(OUT, 'agent-tools.json'), JSON.stringify(A.client_tools, null, 1)); fs.writeFileSync(path.join(OUT, 'agent-tests.json'), JSON.stringify(A.tests, null, 1));
console.log(ok.map(x => 'ok    ' + x).join('\n')); if (bad.length) console.log(bad.map(x => 'FIX   ' + x).join('\n'));
console.log(`\nprompt: ${prompt.split(/\s+/).length} words · ${ok.length} ok, ${bad.length} to fix · wrote agent-request.json, agent-tools.json, agent-tests.json to ${OUT} (nothing was sent anywhere)`); process.exit(bad.length ? 1 : 0);
