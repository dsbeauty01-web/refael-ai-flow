# REPORT WORLD, 1 Jan 2027: Nova's whole world, ready to generate (lane n55-world)

Owner's words, 12:06 Bangkok: "Use the skill you have, precisely. Use all resources or Tripo. Make all the characters, create new ones, stunning. All of Nova's game, even better spaces and rooms. Go fully."
Reading taken: decided alone, versions where unsure. **Cost: 0.** Nothing was generated, no paid service, no key, no account. New files only.

## 1. Short
- **The plan is written:** `claude/PLAN-WORLD.md` (the same file in the repo: `tools/n3d/world/PLAN-WORLD.md`). 13 characters, a sheet to paste for each, six spaces, a batch of 54 models in order, the build order, the laws.
- **Built and live:**
  - https://refael-ai-flow.lovable.app/n3d/play.html?c=room-lab : Nova's dance room built in real 3D by hand. Tap "Old room" and "New room" to compare in place; "Dance", "Freeze", "Gold", "Party" show the room answering.
  - https://refael-ai-flow.lovable.app/n3d/play.html?c=world-lab : the same room with a model panel. Drop a reduced `.glb` on the page and it stands in the room with the room's light and its numbers against the phone budget.
  - `tools/n3d/world/reduce.sh`: one command, a generated GLB in, the phone version out.
- **The judge's goal of 8 was NOT reached.** Two rounds, a fresh helper each. Last round: child 7, 6, 8, 6; mother 7, 6, 8, 6; art director 6, 6, 7, 6 (love the cast, each one different, the room, doable). The room is the strongest part, the cast the weakest.
- **Not measured: a real phone.** That is job 1 of the build order, before any money is spent on generation.

## 2. The cast (13)
| Who | Dance idea | State |
|---|---|---|
| New Nova, 11 to 12 | the groove; teaches everything | design kept; a generated head and ponytail would fix face forms, eyes and hair |
| Rio, 16 | popping, the hit | generated head in work on lane n52; its method is the pipeline for Nova too |
| Mog, 5 | the bounce | ONE green friend: takes Bobo's fur and headphones; gets open eyes (the judges read today's Mog as angry) |
| Pom, 6 | the hop and the freeze | becomes real 3D |
| Frog, monkey, tiger, dragon | jump, swing, power pose, flap | the animals the child becomes; generated last |
| **Klik** the robot, 7 (new) | isolation: one part moves | four rigid pieces, light face drawn by the page |
| **Nalu**, 6 (new) | the wave | one piece, four ribbon arms, a light runs down the arm |
| **Tali** the tall heron, 13 (new) | tutting: right angles | the one tall thin shape |
| **Tobi** the tortoise, a grandfather (new) | slow motion and the glide | his long neck is what the child copies |
| **Dottie** the pup, 7 (new) | locking and the point | stands like a child, takes a small copy of our skeleton |

Cut in round 1: "Tum", a tiny beat maker (a second ball with a crest beside Mog, a role done three times, a look-alike risk). Renamed after the judges: Tik to Klik, Biscuit to Suki to Dottie, Mo to Tobi (too near "Mog").

## 3. The spaces (6)
One idea ties them: every place has its own circle behind the dancer.
1. **Nova's dance room: built today.** A deep blue room, a warm peach ring that is a round window into a dusk sky with moon, hills and a small town.
2. Rio's rooftop at golden hour (the low sun is his circle).
3. The ice cave for Freeze (the cave mouth; it freezes with the child).
4. The wave beach (a rock arch with the sun in it).
5. The battle stage (a ring of lamps; crews in orange and teal; the crowd is our own friends).
6. The sky room (a ringed sun-planet above the clouds, daylight).
Each has its mood, the list of things to generate one by one, what is built by hand, baked light, what moves with the beat, its phone budget, and how the dancer stays the clearest thing.

## 4. What the room costs (measured on the test computer, software drawing)
| | Old picture room | New 3D room |
|---|---|---|
| Draws, New Nova's page with Pom and Mog | 20 | 36 |
| Triangles | 83,917 | 98,752 |
| Model files for the room | one picture, 252 KB | none; three small drawn pictures |
| The room's own work each picture | | 0.02 to 0.2 ms |
The room itself: 14,872 triangles, 16 draws (budget: 60,000 and 25). **The real cost is not in these numbers:** the new room fills the whole screen at full sharpness, where the old picture was drawn at half size every third picture. Only a phone shows that. A phone that struggles (the engine's level 3) drops the glows and the dust by itself; "reduce motion" and `?lite=1` make the room stand still.

Three facts about the engine's camera found on the way, and used for every room in the plan: nothing above 2.1 m is ever in the picture; a phone sees 0.7 m to each side at her feet and 1.0 m at the back wall; a wide screen sees 1.7 m and 2.7 m.

## 5. reduce.sh, tested
| Free model (CC0, Khronos glTF sample assets) | In | Out (near) | Mid | Far |
|---|---|---|---|---|
| BoomBox, as a prop | 10.1 MB, 6,036 triangles, four 2048 pictures | 0.25 MB, 5,000, four 1024 JPEG | 0.09 MB, 2,500 | 0.04 MB, 997 |
| Corset, as a friend | 12.9 MB, 18,324 triangles | 0.58 MB, 14,999 | 0.23 MB, 7,499 | 0.09 MB, 2,983 |
Kinds and limits: prop 5,000 / friend 15,000 / hair 20,000 / head 40,000 / main 90,000. It says FITS or TOO HEAVY. **Not tried on a half-million-triangle file of a generator** (none is in the repo): the first real model is its real test. It checks one file at a time, not the sum of a friend's pieces.

## 6. Publish
- Branch `lane/n55-world`, merged into main by a normal push (new files only, 23 added, none changed). Other lanes' files were not edited.
- See the line "Publish state" at the end of this report for the live check.

## 7. The judge: two rounds, a fresh helper each (child of 8, mother, art director of animated films)
| Round | Child | Mother | Art director | Weakest character | Weakest room |
|---|---|---|---|---|---|
| 1 | 7, 6, 8, 7 | 7, 6, 7, 6 | 6, 5, 6, 5 | Tum | the wave beach |
| 2 | 7, 6, 8, 6 | 7, 6, 8, 6 | 6, 6, 7, 6 | Mo (now Tobi) | the sky room |
(Order: love the cast, each one different, the room, doable.)

**Fixed after round 1:** Tum cut; Tali, a tall thin friend, added for size, age and shape; girls and boys balanced; one dance idea each with no idea twice; the room changed from violet with a pink ring (it broke its own colour rule against her purple jacket) to deep blue with a warm peach ring; moon moved, town lights and stars off behind her; a flash law (no white, about a fifth on a beat, 3 changes a second) written and built; speakers moved into the phone strip; prompts: no film or studio words, no "no ..." lists, open eyes and closed mouths, a straight front picture for the generator, one picture per piece instead of cutting; the batch counted piece by piece (38 became 54) with the missing room things added; a hair kind in reduce.sh; the phone test moved to job 1; crews orange and teal; the beach got a real circle; the snowman became a snow bunny.
**Fixed after round 2:** Mo renamed Tobi and given a neck glide to copy; Tali changed from a white crane with a red crown to a slate blue heron (with tortoise, tiger and monkey she recalled a known film cast); sizes spread (Dottie 0.75, Klik 0.35, Tobi 0.40); Dottie's invitation made gentle; hills in the window changed from purple to blue, the moon dimmed and moved further from her face, the floor disc and speaker cones changed from her pink and lilac to peach and blue; the stage crowd became our own friends; the sky room moved to daylight blue with the ring above her head; plain errors in the plan corrected (counts, bones, sizes, prop lists).
**Still open, said by the judges and not solved here:**
1. The cast is the weak part (6 to 7). Five friends still stand between 0.35 and 0.75 m; the red and coral family is crowded (Klik's mitts, Nalu, Tobi's hat, Dottie's cap); there are three greens (Mog, frog, Tobi).
2. Dottie as a black shape still reads partly as a child in a cap. Her ears and muzzle must be judged again on the real model.
3. Klik (yellow box, glass face) can recall known robots; Mog a one-eyed film monster; "Mog", "Rio" and other names exist elsewhere. The owner should search each name and look hard at each target picture.
4. Two styles on one screen: the flat drawn Pom and Mog in a 3D room.
5. On a wide screen the hand-made furniture is plain, and the old rendered picture has softer light. The generated things are meant to fix that.
6. The credits column is empty (left for the product manager, as asked) and nothing is measured on a phone.
My own reading: the helpers differ by about half a point between rounds, so round 2 is not clearly better than round 1 in numbers. What did change is that the faults they name in round 2 are smaller ones.

## 8. Not done, not tested
- No real phone, no real child.
- The silhouette sheets of the five new friends are my own drawings in code; the existing eight were not drawn as black shapes.
- The notes of lane n52 (`claude/REPORT-WRAP-2027-01-01.md`, `claude/SKILL-generated-head-wrap.md`) did not exist when the plan was written. The plan takes its method from the lane's own files and says that those notes win where they differ.
- The repo's whole test (`tools/n3d/test/all.cjs`) was not run: no existing file was changed, and the two new pages were opened at 384x693 and 1536x826 without errors.
- `world.js` is one file for now; the plan's job KIT splits it into a kit and one file per room.

## 9. Needs you
| What | Time |
|---|---|
| Open c=room-lab on your phone: is it fast, does it heat, do you like the room | 3 minutes |
| Say yes or change the five new friends (picture in the plan) and the decision "one Mog" | 5 minutes |
| Read your generator plan's terms for selling (licence) | 10 minutes |
| Product manager: fill the credits column of part 4 and start with the Top 10 | |

## 10. Files (all new)
`public/n3d/live/mods/world.js`, `live/world/lab.js`, `live/room-lab.json`, `live/world-lab.json`, `live/world/boombox.glb` (+ `.mid`, `.far`; CC0), `tools/n3d/world/` (PLAN-WORLD.md, README.md, reduce.sh, reduce.mjs, shot.cjs, sheet.py, boombox.report.json, pics/).

## Publish state (06:50 UTC)
main @ c9bfbce4. Lovable project 607be723 showed it as latest commit, deployment completed with the same published commit. Live files compared with the repo: `mods/world.js`, `world/lab.js`, `room-lab.json`, `world-lab.json`, `world/boombox.glb`, `engine.js`: the same. `play.html` differs only by what the host adds to every page. Opened live at 384x693 and 1536x826 without errors: c=room-lab, c=world-lab (boombox: 5,000 triangles, 0.25 MB, "fits a phone"). The live games c=nn-wave and c=rio-up open as before, with no room add-on.
