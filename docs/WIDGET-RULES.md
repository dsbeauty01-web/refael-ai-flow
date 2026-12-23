# WIDGET RULES (standing checklist for every site widget)
Origin: 2026-12-22. On a phone, Marcelo's bubble covered the sticky "Añadir al carrito" bar on evokeholistic.com. Fixed in widget.js v2.13 DODGE.

Every widget (Marcelo/evoke, Lia/refael-face.js, all future clients) must pass all of these before going live:

1. **Never cover a CTA.** No buy, cart, checkout, WhatsApp or chat button, and no fixed or sticky bottom bar. The widget detects fixed/sticky bottom bars on load, scroll, resize and DOM changes, then lifts above them with a 10px gap (shrinks to 0.7 if there is no room). `data-dodge="0"` turns this off (never use that by default).
2. **Phone first.** Test at 390x844 with an iPhone UA. Bubble at most 72px, thumb zone bottom-right, 16px from the edges. The open panel is a bottom sheet that never covers the bar.
3. **Safe areas.** Respect `env(safe-area-inset-bottom)` (iPhone home bar).
4. **Async and light.** Load with `async`/`defer`. It must not block first paint. Measure the page load with and without the widget (target under 50ms of main-thread time added).
5. **No layout shift.** `position:fixed` only, so CLS adds 0. On Shopify Dawn, the host div gets `display:block` (the `div:empty` trap).
6. **Dark and light.** Readable on both store backgrounds; check `prefers-color-scheme`.
7. **One-tap close that persists.** The greeting X hides it, and it stays hidden for the session (and doesn't come back on every page).
8. **Spoken hello (Refael 2026-12-23).** She greets by voice once per visit, in the language of the visitor's location: Israel Hebrew, Thailand Thai, everyone else English. Each hello that really plays is counted (page /w/hello/<lang>.html in the site analytics). Browsers block sound before a touch, so it plays at the first tap, click or key anywhere on the page. Recorded clip, never over another sound, never after the visitor closed her.
9. **RTL.** For a Hebrew site, check `dir=rtl`: mirrored corner, correct text alignment, numbers in order.
10. **Prove it on the client's real pages.** Product page (with the sticky bar), home page and a page with no bar, at phone size. Take before and after screenshots and run `document.elementFromPoint` at the centre of every bottom CTA: the hit must be the store's button, never the widget host. Attach the proof to the report.
11. **Theme changes.** One script line only; duplicate the theme first.

Test script: scratchpad wfix/tools/shot.cjs pattern (Playwright, route-intercept the widget URL to serve the local file, no theme change).
