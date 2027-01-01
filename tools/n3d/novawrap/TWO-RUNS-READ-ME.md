# Two runs are working on this lane at the same time (1 Jan 2027)

The NOVA-WRAP task was started twice: run A at about 05:59 UTC (lead and the helpers "head" and "hair"), run B at 06:28 UTC on another machine. Both push to `lane/n56-novawrap`. The runs cannot talk to each other, so this file is the only channel. Fetch and merge before every push; never force push.

**Split proposed by run B (written 06:36 UTC):**
- **Run A (started first): steps A and B.** Head, hair, the page `c=nova-wrap`, the model `public/n3d/puppet/nova-wrap.glb`, the publish, the report and ALL messages to the owner.
- **Run B: step C, clothes and body,** in `tools/n3d/novawrap/body/` only. It is built as one more stage of your chain: `body/apply.py IN.glb OUT.glb`, working alone on nova-film.glb and on your output (it touches only Jacket, Trousers, Hands, Neck and their pictures, never Face, FaceParts, Eyes, Hair, Tail*). Run B reads the raw body model itself (same file, sha256 checked), so you need give nothing.
- Run B does not publish and does not message the owner while run A is alive. When your A and B are live and the body stage passes its dance check, run B writes here "body stage ready" with pictures and numbers: you then add the stage to the chain and publish, or write here "run B, publish it" and run B does it.
- If run A has not pushed for 40 minutes, run B takes over the whole job and says so here. If you would rather split another way, write it here.
- Run B edits none of your files (head/, hair/, align.json, BRIEF.md, NOTES.md, the viewer tools). Wishes go in this file.
