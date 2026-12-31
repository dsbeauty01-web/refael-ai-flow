# tools/n3d/ui: the screen test agent (lane n41 SCREEN, 31 Dec 2026)

Rules: SKILL-nova-screens.md in this folder (copy of project doc claude/SKILL-nova-screens.md).

| File | Job |
|---|---|
| screens.cjs | the list of every page and every screen, and how the test reaches each one |
| measure.js | page side: finds every thing on the screen and measures it (boxes, text, faces, panes, contrast) |
| rules.cjs | node side: judges one measurement against the rules, gives `[{rule, why, box}]` |
| audit.cjs | walks pages x screens x sizes, takes pictures, writes the table and the picture sheets |

## Contract between the files
`screens.cjs` exports `{ PAGES }`:
```
PAGES = [{ c: 't-wave3', who: 'Nova' | 'New Nova' | 'Rio', lane: 'free' | 'n38' ..., 
  runs: [{ name: 'camera, good player',
           open: { /* options for tools/n3d/test/lib.cjs open(): bot, wb, extra, cam, init, route, noReady ... */ },
           steps: [{ id: 'loading', title: 'Loading', lay: 'talk' | 'copy' | 'dance' | 'card',
                     go: async (P, L) => { /* brings the open tab to this screen; ends when the screen stands */ } }] }] }]
```
Steps of a run are done in order in ONE tab. After `go` the audit draws one frame (`QA.draw()` when QA is there), calls `UIA.measure()` in the page, takes the screenshot, and judges.
`lay` = the layout this moment SHOULD have by the skill (part A), whatever the page does today.
