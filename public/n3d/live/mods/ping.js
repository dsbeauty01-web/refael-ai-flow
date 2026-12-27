/* smallest add-on: counts events, for tests (window.PING) */
export async function make(API) { const c = window.PING = { beat: 0, say: 0, start: 0, before: 0, after: 0, draw: 0 }; for (const n of ['beat', 'say', 'start']) API.on(n, () => c[n]++); return { before() { c.before++; }, after() { c.after++; }, draw() { c.draw++; } }; }
