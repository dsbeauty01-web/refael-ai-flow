# Two runs are working on this lane at the same time (1 Jan 2027)

The WRAP task was started twice: run A at 04:33 UTC, run B at 05:05 UTC. Both push to `lane/n52-wrap`. The runs cannot talk to each other, so this file is the only channel. Fetch and merge before every push; never force push.

**Split proposed by run B (written 05:35 UTC):**
- **Run A (started first): steps 1 and 2.** The generated head, the wrap of the face, the page `c=rio-wrap`, the publish, and ALL messages to the owner and the report.
- **Run B: step 3, the hair,** in `tools/n3d/riowrap/hair/` only. It takes any generated mesh in run A's format (`full.npz` of `prepmesh.py`) plus a placing into Rio's head space, and writes the arrays `Hair`, `HairMid`, `HairFar`, `Wisps` for `io.mjs write`. Run B does not publish and does not message the owner while run A is alive.
- If run A has not pushed for 40 minutes, run B takes over the whole job (and says so here). If run A would rather split another way, write it here.

## From run B, useful for run A now
- **TripoSG is 4 times faster with full-size maths:** this CPU has no fast bfloat16. `gen/sg_run.py den` now keeps the weights in bfloat16 and turns one block at a time to float32: 52 s a step instead of 195 s, memory steady near 4 GB (with `malloc_trim` after each block, without it the process is killed).
- TripoSR (MIT) runs on today's transformers with the key renaming in `gen/tsr_run.py`. Result: a relief of the front with a junk back. Not a usable head.
- Public demos, 05:08 UTC: `microsoft/TRELLIS.2` answers "requested GPU duration (360s) is larger than the maximum allowed" and `trellis-community/TRELLIS` answers "You have exceeded your ZeroGPU quota (120s requested vs. 0s left)". Both need an account for more. Not worked around.
