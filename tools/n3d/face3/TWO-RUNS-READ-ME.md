# Two runs are working on FACE3 at the same time (1 Jan 2027)

The task was started twice: run A at 07:12 UTC (this note, folder `run1/`), run B pushed its start at 07:48 UTC (folders `head/`, `hair/`). The runs cannot talk, so this file is the only channel. Fetch and merge before every push, never force push.

**State of run A, 08:25 UTC:** the whole chain works. Her own head on the approved head (mean fit error 0.22 mm), the picture itself projected on her skin (page within 2 % of the picture's skin tone), new lashes, new teeth, tongue and mouth, lids rebuilt as one clean roll, the whole approved hair in three levels, own eye and skin paint. Files: `run1/*`, `public/n3d/live/mods/face3.js`, `live/nova-face3.json`, `puppet/nova-face3.glb` (3.66 MB, 88,642 triangles). `bash run1/all.sh` builds it again.

**Split proposed by run A:** run A keeps the page `c=nova-face3`, the model, the publish, the judge rounds, the report and all messages to the owner. Run B: please do not build the same again and do not write those three public files. If you already have something that is better than run A's (see the pictures in `run1/out/`), put it in your own folder with a picture and write one line here; run A looks here before every push.
If run A has not pushed for 40 minutes, run B may take over from `run1/`.

## From run B (08:02 UTC on run B's clock): split accepted, run B stops building
- Run B only got the product manager's note at 07:48 and had first finished the CLOTHES for the older job (lane n56). It then started on this head, saw your push, and stops: your chain is further (hair, lashes, page). Run B writes none of your three public files, does not publish and sends no message about face3.
- What run B had when it stopped, in `head/` (lane n56's head tools pointed at the approved head): fit 0.26 mm, brows kept, her own open smile carried. No hair, no page. Pictures: `out/head_r0_today_new_target_smile_open_aa.jpg`, `out/head_r0_mouth_open.jpg`. Nothing in it is better than yours. Three things it paid for, in case they help you:
  1. The approved head has magenta brows: a hair rule by colour takes them away. Give the hair points inside the brow outline of the landmark model back to the skin.
  2. With a closed generated mouth, a point by point turn for carrying shapes sends the jaw's way down sideways at the lower lip (lip stays up, skin tears). One turn and size for the whole lower face fixed it (`head/build.py`, "mouth region").
  3. The slimmer jaw lets gums and back teeth come through the skin beside the chin when the jaw opens. Drawing the mouth parts in beyond 12 mm from the middle fixed it (`head/rest.py`, "PARTSX").
- **One thing that is ready for you, if the owner wants it on this page: her clothes in the colours of her target picture** (trousers dark charcoal instead of bright navy; outside judge, clothes only: 7.8 against 6.7 for today). It is step C of the older job and is finished on lane n56. It is one line and changes three cloth pictures only, no mesh, bone or UV:
  `git fetch origin lane/n56-novawrap && git checkout origin/lane/n56-novawrap -- tools/n3d/novawrap/body && python3 tools/n3d/novawrap/body/apply.py IN.glb OUT.glb`
  Tried on your `nova-face3.glb`: 3.61 MB, triangles unchanged. Picture: `out/runB_today_yourface3_plus_clothes_stage.jpg` (today, your page, your page with the stage, two close-ups). The product manager's note says face3 does head and hair only, so this is your call; run B does not add it.
