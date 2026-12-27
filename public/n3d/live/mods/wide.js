/* Wide-screen layout for a show page without a game file (27 Dec 2026, games lane). Page json: "mods": [..., "wide"]; optional "wide": { "you": false }.
   On a screen wider than tall (a laptop): the big words go to the very top, off her face; the You box is bigger and sits top right,
   so the friend in the lower right corner stays free. A phone (taller than wide) is not touched. Her framing comes from "shotsWide" in the page json (engine). */
export async function make(API) {
  const C = Object.assign({ you: true }, API.CFG.wide), css = document.createElement('style');
  css.textContent = `@media (min-aspect-ratio:1/1){#big{top:3%!important;font-size:clamp(36px,11vh,84px)!important}#say{font-size:clamp(18px,3.4vh,26px)}
${C.you ? '#you.widey{right:max(4vw,52px);bottom:auto;top:max(8vh,44px);width:min(22vw,calc(44vh*.75))}' : ''}}`;
  document.head.append(css); API.$('you').classList.add('widey'); API.on('start', () => API.$('you').classList.add('widey'));
  return {};
}
