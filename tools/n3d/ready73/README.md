# READY (lane n73, 2 Jan 2027): a page of Nova or Rio always starts, and starts sooner
**Why it hung.** Every page waited for her body file with no time limit. One file that never answered (or stopped half way) = "Loading ..." for ever, and `live/keep.js` kept the dead answer for the whole visit. Made on purpose with `server.cjs` (`stall=rio-star.glb:1`) on the old version: the same picture as on the live site: "Loading Rio", no error, 1.1 MB in 28 files, nothing more.

| File | What |
|---|---|
| `public/n3d/live/load.js` | first script of play.html: time limits, a second ask beside a silent file after 3 s, going on where a file stopped, songs after her, the "Try again" button, a new version during loading |
| `pack.mjs` | runs inside `vite build` (vite.config.ts). One code file + one settings file for each page in `live/pack/`, fingerprints in the names, her body file made small. **Nothing to do after a change in live/**: each publish packs the newest files. If it fails, pages are published as they are in public/ |
| `first.json`, `first.cjs` | which pictures and moves start together with the code. Run again when a page gets new files |
| `mods/firstlook.js` | first screen of all treehouse pages (key "treehouse"): whole body, floor, weight on one leg, pals whole, low buttons |
| `first_pic.cjs` | makes `live/treehouse/<who>-first-<p,w>.webp` from the live first screen. Run again when that screen changes, else the picture jumps |
| `server.cjs` | a copy of the live host (http/2, gzip) with faults on purpose | 
| `starts.cjs` | the table of many starts |
| `three188/` | three.js r188 (MIT), the same files the page trusted by hash before, now from our own site |

Work on packs at home: copy public/n3d to a folder, `node pack.mjs <folder>`, `node server.cjs <folder> 8444`. The older tests run on it with `SITE_DIR=<folder>`.
Big files go in parts of at most 600 KB (Rio, 2.4 MB in one piece, stood still on the live host in 1 of 40 starts, all three tries); if a part never comes, the plain file by its own address is the last way.
Traps: the published code is the PACK; `&pack=0` in the address = the single files. Pages with &look, &magic, &ui, &freeze, &v, &lesson never use packs. An add-on that imports by a name worked out at run time gets its file from the site, not from the pack. `import * as T from 'three'` must be written exactly so. HOME must be /root for the live site.
