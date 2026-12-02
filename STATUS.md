# Refael.ai website: how it is built

_Last update: 2026-11-12 (/customer-service v2: video-first, new ₪99 to ₪790 price ladder)._
Live: https://refael-ai-flow.lovable.app · Repo is the source of truth; Lovable builds `main` when you hit Publish.

## Dec 2 2026 restore + new pages (current)

Restored from the pre-restructure site (7f8f906^) into the new structure: on `/` the AI host clips (he + en talk, animated
close-up, realistic presenter), "she acts" tool cards, proof videos (agent-ad, tools-showcase), the real YouTube/Facebook
live proof, and the short reels (Hebrew cuts for he, English cuts for en/th). On `/live`: hear-her section (kids-product
host he + en, realistic host he + en), the 6-clip gallery with true tags (from /live-selling) and the human + AI co-host test.
New: `/content` (done-for-you AI presenter video, HeyGen comparison from heygen.com/pricing checked 2.12.2026, price marked
QUESTION), `/lab` (Nova live camera test + "Stories that listen" concept video, link to /voices), `/about`. New strip on `/`.
Shared bits: `src/components/site/kit.tsx`. New videos: `public/videos/lab-*.mp4|jpg`.

## Dec 1 2026 restructure

`/` hub (one promise, three doors) · `/stores` flagship (English only for now; $69 / ₪249 a month after a free 14-day pilot) ·
`/services` (was /clinics; 10 days free then ₪390) · `/live` (merged /live-selling + /maya.html: AI host alone + AI co-host).
Redirects: /clinics, /customer-service, /noa, /live-agent -> /services; /live-selling, /ai-live-host, maya*.html -> /live.
Pages: `src/pages/{Index,Stores,Services,Live}.tsx`. Shared: `site/AdVideo.tsx` (lazy ad clip + sound), `site/WaButton.tsx`.
Videos: `public/videos/` (store ads from maya-lt lane/widget-gateway release/reels/store-ads-2026-12-01, end cards and the
"8 seconds" hook trimmed; co-host clips from lane/motion-transfer). The clips still show and say the character's name in the
widget header and audio; the page copy never does. AgentPage/LiveSelling files are now unrouted (kept for reference).
The table below is the older map.

## Pages (site map)

| URL | What | File |
|---|---|---|
| `/` | Homepage: hero (live Maya demo), product hub, how it works, use cases, packages, FAQ, contact | `src/pages/Index.tsx` |
| `/customer-service` | Live AI website agent (talking face in the corner of any site). v2 (Nov 12 2026): video-first. Hero clinic mock with the face loop, "hear it talk" (speaking clip per language + 3 character-style loops), "see it work" (tools recording with sound), 3 steps, **prices** (Demo ₪0, Start ₪99 for 60 minutes, Business ₪390 recommended, Pro ₪790; setup ₪0; headline "a conversation from about ₪4"), first-year bars vs HeyGen/Tavus/D-ID with breakdown + sources, short FAQ with honest limits. Autoplay budget: max 2 clips play at once, only on screen, none for reduced motion. Web cuts of clips live in `public/agent/`. `/noa` and `/live-agent` redirect here. | `src/pages/AgentPage.tsx` + `src/content/agentPage.ts` |
| `/live-selling` | AI live host. v2 (Nov 12 2026): video-first. Hero = the real Professor YouTube/Facebook live (30.10.2026) + 3-step caption (viewer types red, host reads the chat, does it live), channel name badges (YouTube/Facebook/TikTok, text only), 6-clip gallery (one plays at a time), co-host section (Refael + AI co-host private test), **prices per live hour** (test live ₪0 for 10 min, ₪199 an hour, 10 hours ₪1,490, own character = quote), short FAQ with honest limits. **Every clip carries a true tag** (`TAGS` in the content file: real live / recorded test / pre-recorded clip); never upgrade a tag without proof. Old fallbacks for `/ai-avatar` and `/brand-character` moved to `src/content/landingDefaults.ts`. | `src/pages/LiveSelling.tsx` + `src/content/liveSelling.ts` |
| `/live-avatar` | Flagship: Maya as a full-body lobby/museum/showroom avatar | `src/pages/Maya.tsx` + `src/components/maya/*` |
| `/ai-avatar` | Keyword page: talking AI avatar for business | `src/pages/Landing.tsx` + `src/content/landings.ts` |
| `/brand-character` | Keyword page: AI brand character / mascot (Nova) | same as above |
| `/voices` | Live voice agents you can call from the page | `src/pages/Voices.tsx` |
| `/legal/privacy` `/legal/terms` `/legal/accessibility` | Legal | `src/pages/Legal.tsx` + `src/content/legal.ts` |

Every page is in Hebrew (default), English and Thai: add `?lang=en` or `?lang=th`.

## Old URLs (do not delete these files)

| Old | Goes to |
|---|---|
| `/maya.html` (in FB posts, comments, DMs) | `/live-selling` |
| `/maya-en.html`, `/maya-th.html` | `/live-selling?lang=en` / `?lang=th` |
| `/maya` (old nav link) | `/live-avatar` |
| `/ai-live-host.html`, `/ai-avatar-business.html`, `/ai-brand-character.html` | `/live-selling`, `/ai-avatar`, `/brand-character` |

The `.html` files are redirect stubs that keep their Facebook preview card, and `?utm`/`fbclid` survive the
redirect. **Share `maya.html` / `maya-en.html` / `maya-th.html` on Facebook**: Facebook's preview bot does not run
JavaScript, so these stubs are what give the right card per language.
`public/privacy.html` is NOT a stub: it is the privacy + data-deletion URL registered with the Meta app.

## How to change things

- **Copy** for a page: the matching file in `src/content/` (every string has `he`, `en`, `th`). No em dashes.
- **Products** (header menu, homepage hub, footer): `PRODUCTS` in `src/config/site.ts`.
- **SEO titles/descriptions**: `src/config/routes.json`. Then run `npm run seo` to regenerate `public/sitemap.xml`
  and the redirect stubs.
- **Prices**: hidden site-wide (`SHOW_PRICES = false` in `src/config/site.ts`), EXCEPT on `/customer-service` and
  `/live-selling`, which show their own prices directly (Nov 2026). A page whose `sections` include `#pricing` takes over the header's Pricing link. The header has a "Pricing" link to `/customer-service#pricing`.
  Set `SHOW_PRICES` to `true` and every other price comes back.
- **A new page**: add the route in `src/App.tsx`, its entry in `routes.json`, call `useSeo({ path })` in the page,
  wrap it in `<SiteLayout sections={...}>`, add it to `PRODUCTS` if it is a product, then `npm run seo`.
- **Social preview cards** (`public/og/*.jpg`, 1200x630): `scripts/og-cards.mjs` (instructions at the top).

## Building blocks

- `src/components/site/SiteLayout.tsx`: header + footer + floating WhatsApp, used by every page.
- `SiteHeader.tsx`: Products menu, the page's own section links, language switch, WhatsApp button, mobile menu.
- `SiteFooter.tsx`: the site map (products, site sections, languages, legal).
- `Seo.tsx`: `useSeo()` sets title, description, canonical, Open Graph, hreflang (he/en/th/x-default) and JSON-LD.
- `RouteEffects.tsx`: keeps `?lang=` in sync with the chosen language; scroll to top / to `#section` on navigation.
- `autoplay.tsx`: shared autoplay budget (max 2 clips playing, only on screen, none for reduced motion) + sound button, used by `/customer-service` and `/live-selling`.
- `blocks.tsx`: `SpeakingVideo` (tap for sound, pauses off-screen), `FaqList`, `RelatedProducts`.
- `Price.tsx`: every price renders through it.

## Checks

- `npm run build` must pass (Lovable runs it).
- `npm run qa -- <outDir> "/,/live-selling" "he,en,th"` against `vite preview` (port 4173): screenshots every page x
  language x desktop/mobile and reports console errors, horizontal overflow and broken internal links.

## Known gaps

- `/live-avatar` (flagship) and its sections are Hebrew + English only; Thai visitors see English there.
- `/avatar-videos` plays `public/media/maya_speaking_{he,en,th}-v2.mp4` (Nov 12 2026: new ElevenLabs v3 voice "Matilda" + LatentSync lips via fal). The homepage and `/customer-service` (`public/agent/talk-*.mp4`) still use the old OpenAI-voice cuts.
- `/ai-avatar` still plays `/maya/maya-live.mp4` (the ad removed from `/live-selling`).
- Search Console: verify the site and submit `https://refael-ai-flow.lovable.app/sitemap.xml` (needs Refael's Google login).
- Old generalist components under `src/components/landing/`, `portfolio/` and the root `components/*.tsx` are not routed
  (dead code, safe to delete later).

## Analytics
GA4 measurement ID: G-9RW8J7CTBE (property created 2026-11-04, account dsbeauty01@gmail.com). Meta Pixel: 2243359692576106. Both set in index.html.
