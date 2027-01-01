# PLAN-WORLD: Nova's whole world, ready to generate and build (1 Jan 2027, lane n55-world)

Owner's words, 1 Jan 2027, 12:06 Bangkok: "Use the skill you have, precisely. Use all resources or Tripo. Make all the characters, create new ones, stunning. All of Nova's game, even better spaces and rooms. Go fully."
Reading taken: decided alone, versions where unsure. Cost of this job: 0. Nothing was generated. Everything is prepared so the product manager can run the generation in one batch.

Pictures are in the repo under `tools/n3d/world/pics/` (public links below work after the merge to main).

## 0. Short
- **The cast is 13:** New Nova, Rio, Mog, Pom, the four animals the child becomes (frog, monkey, tiger, dragon), and five NEW friends. Each new friend stands for one dance idea: **Tik** the robot (the hit and the stop), **Nalu** the wave octopus (the wave), **Tum** the tiny beat maker (the beat), **Mo** the tortoise (slow motion and the glide), **Biscuit** the pup (locking and the point).
- **Every one has a sheet to paste** (part 2): picture prompt, pose, pieces, phone budget, how it gets bones and a face, the checks.
- **Six spaces** (part 3). One idea ties them: **every place has its own circle behind the dancer** (Nova's round window, Rio's sun, the cave mouth, the wave, the ring of lights, the moon). A child knows at once where the dancer stands, on any screen.
- **Built today, cost 0, all new files:**
  - `tools/n3d/world/reduce.sh`: one command, a generated GLB in, the phone version out. Tested on two free CC0 models: 10.1 MB to 0.25 MB, and 12.9 MB to 0.58 MB.
  - Page **c=world-lab**: drop a reduced model on the page and it stands in Nova's room with the room's light, with its numbers against the phone budget.
  - Page **c=room-lab**: Nova's dance room built in real 3D by hand, no generated model: a round window into a dusk sky, light painted into the walls, a ring, a floor disc, sound bars, fairy lights and speakers that answer the music. Button "Old room / New room" shows before and after in place.
- **The batch is 38 models** (part 4). The first 10 for a child's eyes are marked.

Before and after of the room (phone, then wide):
![room phone](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/room_before_after_phone.jpg)
![room wide](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/room_before_after_wide.jpg)

The five new friends, in colour and as black shapes (my own drawings in code: they show the idea, they are not the target pictures):
![new friends](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/friends_new.jpg)
![new friends as black shapes](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/friends_new_black.jpg)

The six spaces:
![spaces](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/spaces.jpg)

---

## 1. THE CAST

Rules for the whole cast:
- **One dance idea each.** A friend who stands for nothing is cut.
- **The silhouette test:** filled black, at the size of a thumb on a phone, a child names the right one. The five new ones pass it on the sheet above. Nova has her high ponytail, Rio his cloud of curls and bomber jacket, Pom his long ears, Mog his two horns and tuft.
- **One colour each in the room.** Nova's room is violet and pink. So: Nova magenta and purple, Rio teal and orange, Mog green, Pom cream, Tik yellow, Nalu aqua, Tum coral, Mo deep teal with gold, Biscuit caramel with a red cap. No two friends who stand together share their main colour.
- **Sizes** (Nova measures 1.32 m to the top of her head in the engine's units; Pom is 0.56 m and Mog 0.40 m today): Biscuit 0.60, Tik 0.55, Nalu 0.50 and floating, Mo 0.35, Tum 0.20. Proposals, to be judged in c=world-lab.
- **Own designs only.** Where a design could remind of a known character, the sheet says what to avoid.
- **Never negative, never scary.** Every friend cheers what the camera really saw, and is still in a freeze.

### 1.1 New Nova (main character, keep her design)
- **Age feel:** 11 to 12, the cool big sister. **One line:** more excited than the child, and means it.
- **Dance idea:** she is the teacher of everything; her own style is the groove.
- **Silhouette:** high ponytail in one big swoosh, braid crown, scarf knot, cropped jacket.
- **Colours:** magenta hair, yellow scarf and hair tie, purple jacket with a star and a lightning patch, lilac top, navy trousers with a lilac stripe, white and pink shoes, green eyes, freckles.
- **What stays:** her whole design, her body, clothes, bones, moves, voice, the 30 face shapes the games use.
- **What a generated head would fix** (from the analysis of 31 Dec):
  1. Face forms: today a long middle face and a wide jaw. The picture has a short round face, small chin, small nose, full cheeks.
  2. Eyes: today white shows under the iris (a surprised look). The picture has the lid resting on the iris and a bigger iris.
  3. Cheeks and smile: today the mouth opens and the cheeks hardly answer. A generated head gives cheek volume for the smile to push.
  4. Ponytail: today thick shiny tubes like clay. Generated as its own piece it gets flowing locks with thin ends.
- **In games:** all of them. She is the first friend on the door.

### 1.2 Rio (main character, in work on lane n52)
- **Age feel:** 16, the cool older brother. **One line:** says little, and every word counts ("Nice. That's your beat.").
- **Dance idea:** popping: the hit, the groove up and down.
- **Silhouette:** round cloud of curls with a fringe to one side, bomber jacket with a standing collar, wide trousers.
- **Colours:** dark curls with teal tips, teal and orange jacket, white shirt with an orange stripe, sand trousers, amber eyes.
- **State:** a generated head from his target picture looked far better than the sculpted ones. Lane n52 is wrapping his working face (all 57 shape names) onto it and builds the hair as a second piece. **Its method is the pipeline for every main character** (part 2.0). When its notes `claude/REPORT-WRAP-2027-01-01.md` and `claude/SKILL-generated-head-wrap.md` exist, they win over this plan where they differ. They did not exist yet when this was written (06:15 UTC).
- **In games:** Up Groove (rio-up) today; his own place is the rooftop (part 3.2).

### 1.3 Mog (was "Bobo / Mog": one friend, decided here)
- Today there are two green-ish friends: **Mog**, the small green monster of the room (horns, purple tuft, drawn in code), and **Bobo**, a furry buddy with headphones built as a full 3D model on 30 Dec (62,800 triangles, never published). Two names for nearly one idea confuse a child.
- **Decision:** one friend, named **Mog** (the name children already see on the live pages). He takes Bobo's best parts: soft fur, big headphones, the violet to mint ear tips. Bobo's model stays in the repo as a study. Version B, if the owner loves Bobo as he is: Bobo becomes Mog's big cousin who visits on the battle stage.
- **Age feel:** 5, the little brother. **One line:** grumpy face, soft heart, first to bounce.
- **Dance idea:** the bounce: he is how a child sees that the beat is there.
- **Silhouette:** a ball with two small horns, a tuft between them, and big round headphones.
- **Colours:** apple green fur, cream horns and belly, purple tuft, yellow headphones.
- **In games:** every room, the arrival show, Crew Battle, the cheer at a win.

### 1.4 Pom the rabbit
- **Age feel:** 6. **One line:** shy, polite, and secretly the best dancer in the room.
- **Dance idea:** the hop and the freeze: he is still as a statue, then one perfect hop.
- **Silhouette:** two long ears (one folds when he is shy), round body, scarf knot.
- **Colours:** cream, pink inner ears and nose, yellow scarf.
- **In games:** every room, the arrival show, Freeze (he freezes with the child), the promise "Pom wants to dance with you again".

### 1.5 to 1.8 The four animals the child becomes (Magic)
They are our own paintings (`public/n3d/live/magic/pic-*.webp`) and already have simple 3D bodies. They are costumes for the child, so each needs a strong head and one power.
| | Age feel and line | Dance idea | Silhouette | Colours | In games |
|---|---|---|---|---|---|
| **Frog** | 6, always ready to jump | the jump | wide mouth, two eye bumps on top, long bent legs | bright green, cream belly, amber eyes | Magic: a jump becomes a giant jump |
| **Monkey** | 7, the clown | the swing and the arm reach | two big round ears, a tuft, long arms | brown fur, cream face | Magic: arms make it swing |
| **Tiger** | 8, brave and proud | the roar and the power pose | round ears, stripes, thick tail | orange, black stripes, cream muzzle | Magic: mouth or arms make it roar |
| **Dragon** | 7, gentle and a bit clumsy | the flap | two horns, side fins, wings | turquoise scales, purple wings, cream belly | Magic: flapping makes it fly |

### 1.9 Tik, the robot who pops (NEW)
- **Age feel:** 7. **One line:** counts everything, stops on a dime, and is very proud of every click.
- **Dance idea:** the hit and the dime stop, and isolation: one part moves, the rest is still. That is popping's first lesson, and a robot shows it without a word.
- **Silhouette:** a box head with a bent spring aerial and a ball on top, big round mitts, big boots.
- **Colours:** yellow head and body (Nova's button yellow), coral mitts, boots and ear knobs, a dark screen face with two mint eyes.
- **In games:** Robot Parts (the part that lights on Tik is the part the child moves; his servo sound is the child's sound), Boom Hit (he freezes with the child's stop), Tick Tock Arm. In the room he stands by the speaker and ticks his head to the beat.
- **Avoid:** binocular eyes on a neck and tank treads, a ball body that rolls, a white egg shape, a tall thin metal man with a visor. Tik is a lunch box with a screen.

### 1.10 Nalu, the wave octopus (NEW)
- **Age feel:** 6. **One line:** shy, never in a straight line, everything she does flows.
- **Dance idea:** the wave. A light dot runs down her arm from the shoulder to the tip: the child SEES the wave travel before trying it.
- **Silhouette:** a round head with one curl on top like the crest of a wave, four ribbon arms.
- **Colours:** aqua at the top going to lilac at the arm tips, yellow light dots along the arms, pink cheeks, dark eyes.
- **In games:** Wave and Wave Pass (the light runs out of Nova's arm, through Nalu, to the child), the wave beach is her home. She floats, so she needs no floor and fits a narrow phone.
- **Avoid:** eight arms with suction cups, a bulb nose, a grumpy face, a skirt of tentacles like a sea witch. Four smooth ribbons, no suckers.

### 1.11 Tum, the tiny beat maker (NEW)
- **Age feel:** 4, the baby of the crew. **One line:** cannot talk yet, only "tum, tss, tum", and is always right on the beat.
- **Dance idea:** the beat itself. His cheeks puff on every beat and the three bars on his head jump with the music, like the sound bars of the room.
- **Silhouette:** a ball with three bars on top and two puffed cheeks.
- **Colours:** coral body, cream belly, bars in yellow, mint and pink, round dark mouth.
- **In games:** Up Groove (he sits on the speaker and is the drum; each song layer the child earns lights one of his bars), Boom Hit (the boom is his), the wait before a game.
- **Avoid:** a beak, angry brows, a red bird look. He has a round singing mouth and no beak.

### 1.12 Mo, the slow motion tortoise (NEW)
- **Age feel:** an old soul of 8. **One line:** never in a hurry; every move lasts as long as a yawn and lands exactly.
- **Dance idea:** slow motion and the glide. The slow one is the smoothest: he slides over the floor as if on ice.
- **Silhouette:** a dome shell, a long neck to one side, a woolly hat with a bobble.
- **Colours:** deep teal shell with one gold spiral (a small galaxy, for Nova's stars), sand skin, yellow hat, sleepy half closed eyes.
- **In games:** Slow Motion Moon (he moves with the child and his spiral glows while the child stays slow), Freeze and Statue Museum (nobody holds still like Mo), the sky room is his.
- **Avoid:** a mask or headband, weapons, a muscled body standing upright, a surfer look, a spiked shell.

### 1.13 Biscuit, the locking pup (NEW)
- **Age feel:** 7. **One line:** all elbows and grin; stops like a photo, then cracks up laughing.
- **Dance idea:** locking: the lock (a sudden stop in a funny pose) and the point.
- **Silhouette:** a flat cap, two floppy ears (one brown, one cream), one arm that points.
- **Colours:** caramel fur, cream muzzle and shirt, red cap, yellow braces, mint and cream striped socks, white shoes. The cap, braces and striped socks are the classic clothes of the first lockers.
- **In games:** Crew Battle (he calls the child out by pointing), Trick Mirror (he points at the arm that is up), later his own game "Point and Lock". The battle stage is his.
- **Avoid:** any cartoon police pup or rescue pup look, a collar with a badge, a vest with a logo, blue spots.

---

## 2. GENERATION SHEETS

### 2.0 The pipeline, the same for every model
1. **Picture.** Make the target picture from the prompt (any picture tool the owner pays for; not part of this job). The owner says yes to the picture, as he did for Rio. No yes, no model.
2. **Generate.** Picture to 3D in Tripo (or another generator): one model per PIECE, as the sheet says. If the generator takes several views, give front, side and back (the three extra prompts). Take the textured model as GLB.
3. **Reduce.** `tools/n3d/world/reduce.sh model.glb main|head|friend|prop`. It welds, cuts triangles to the budget, shrinks the pictures, packs, writes three levels of detail and says FITS or TOO HEAVY.
4. **Look.** Open `play.html?c=world-lab`, drop the reduced file on the page. Judge it next to Nova at 384x693 and at 1536x826. Turn it all the way round with the slider.
5. **Bones and face.**
   - **Main characters (Nova, Rio): our own rigged mesh is wrapped onto the generated shape**, as lane n52 does for Rio: the generated head is laid into the character's head space, our face mesh (which already has every blink, smile and speech shape) is pulled onto the generated surface, and every shape goes through the same pull. Hair is a second generated piece, cut into three levels of detail and hung on the hair bones. **The body, the clothes, the bones and all moves stay ours.** A generated body would need every move fitted again, so bodies are not generated in this batch.
   - **Small friends: the cheapest rig that shows their idea** (named on each sheet): rigid parts moved by code, or a few simple bones. Blink by two small lid caps that close over the painted eye, mouth by one dark patch that opens. No face shapes, no texture repainting.
6. **Checks** (every model, all must pass):
   - [ ] `reduce.sh` says FITS for its kind.
   - [ ] In c=world-lab: stands on the floor, right size next to Nova, no black parts, no holes, no junk at the back.
   - [ ] Silhouette: at phone size, squinting, still the same character. Colours do not fight Nova's.
   - [ ] For a character: a 10 second film where it blinks, talks (or makes its sound) and dances. **A pretty statue is a failure.**
   - [ ] The whole test (`tools/n3d/test/all.cjs`) still passes: no old game changed.
   - [ ] One line in `tools/n3d/world/batch/LOG.md`: name, date, generator, plan, picture used. This is the proof for the licence check (part 6).

**Phone budgets** (the near level; `reduce.sh` knows them):
| Kind | Triangles | File | Largest picture | Notes |
|---|---|---|---|---|
| Main character, all of her or him | under 90,000 | under 4 MB | 2048 | of this: head and face about 25,000, hair about 20,000, body and clothes about 40,000, eyes and teeth about 5,000 |
| A generated head before the wrap | under 40,000 | under 2 MB | 2048 | only a shape to wrap onto; it is not shipped |
| Small friend | under 15,000 | under 1 MB | 1024 | one picture if possible |
| One thing in a room | under 5,000 (8,000 at most) | under 0.6 MB | 1024 | most things need 1,500 to 3,000 |
| A whole room with all its things | under 60,000 | under 3 MB | | one or two lights, shadows baked |
| A whole page on a phone | under 200,000 and about 60 draws | | | weak phones get the mid and far levels |

**Words for every picture.** Paste STYLE and POSE after each character's own words.

STYLE:
```
soft stylised 3D animation look, like a character from a modern animated family film, clean smooth rounded forms, simple shapes, big readable eyes with one clear highlight, matte soft materials, even soft studio light from the front, no hard shadows, no shadow on the ground, plain light grey background, whole body in the picture from head to feet, centred, nothing else in the picture, no text, no logo, original character design
```
POSE (for rigging):
```
standing straight in a neutral A pose, arms straight and held away from the body at about 40 degrees, palms facing the thighs, fingers spread apart, legs a little apart, feet flat and pointing forward, mouth closed, eyes open and looking forward, calm friendly face, front three-quarter view
```
MORE VIEWS (one picture each, same words, last part changed): `straight front view` · `straight side view, facing left` · `straight back view`. Use them when the generator takes several views.

### 2.1 New Nova
- **Source:** her own target picture `tools/n3d/newnova/NOVA-new-look.jpg` (no new picture is needed for the head). For the hair piece a new picture from the prompt below.
- **Pieces:** (A) head and neck, from the target picture, hair left on: the face part is used, the hair part only guides the shape. (B) the ponytail with the braid crown as its own model. Body, clothes, scarf, shoes: ours, not generated.
- **Hair prompt:**
```
a hairstyle alone on a smooth plain grey mannequin head with no face: magenta pink hair, a braid crown across the front of the head, a very high ponytail tied with a yellow scrunchie, the ponytail falls in one big soft S curve to the right with thick flowing locks that end in thin curled tips, a few loose curls at the temples, soft stylised 3D animation look, clean smooth forms, matte soft hair with gentle shine, even soft studio light, plain light grey background, front three-quarter view, nothing else in the picture, no text
```
- **Budget after reduction:** head 25,000, hair 20,000 near, 9,000 mid, 4,000 far; whole Nova under 90,000 and 4 MB.
- **Bones and face:** the wrap of part 2.0. Her 30 face shapes keep their names. The ponytail hangs on her existing ponytail bones, so it swings as today.
- **Checks, besides 2.0:** the measured face ratios against the picture (the ten ratios of the Rio head report); eyes: no white under the iris; the film of blink, look, smile, talk; the judge sees "the same girl" at 8 or more.

### 2.2 Rio
- **Source:** his target picture, already generated by the owner in Tripo. **Pieces:** (A) head: in work on n52. (B) hair: n52's second piece (curls as soft bundles, teal tips). Body and clothes: ours.
- **Hair prompt, if a new hair piece is wanted:**
```
a hairstyle alone on a smooth plain grey mannequin head with no face: a round cloud of dark brown curls on top, soft open C and S shaped curls with thick roots and thin tips, a fringe of curls falling over the left brow, the tips of the fringe curls are teal, the sides are shaved short in a clean fade, soft stylised 3D animation look, clean forms, matte soft hair, even soft studio light, plain light grey background, front three-quarter view, nothing else in the picture, no text
```
- **Budget, bones, face, checks:** as New Nova; his 57 face shape names stay. The credit "Snow Rig (CC) Blender Foundation | studio.blender.org" stays on every page with Rio.

### 2.3 Mog
```
a small round furry monster friend for young children, the size of a football, apple green soft short fur, a cream belly, two small cream horns with rounded tips, a little tuft of purple hair between the horns, two big round eyes with heavy sleepy upper lids that make him look a bit grumpy in a cute way, a small mouth, short arms and short legs with round feet, big round yellow headphones over his ears
```
+ STYLE + POSE.
- **Pieces:** one piece; the headphones as a second small model (so they can bounce on their own).
- **Budget:** under 15,000 triangles with headphones, under 1 MB, one 1024 picture.
- **Bones and face:** 12 simple bones (body, head, two arms of 2, two legs of 2, tuft, headphones). Lid caps that sit half closed (his grumpy look is the lids) and close for a blink. Mouth patch.
- **Checks:** next to today's Mog on the page: children must know him again (horns, tuft, green).

### 2.4 Pom
```
a small plush-like rabbit friend for young children, cream white soft fur, a round body and a round head, two very long upright ears with pink inside, one ear tip bends a little, big dark round eyes, a tiny pink nose, rosy cheeks, a short yellow scarf tied with a knot at the neck, short arms, big soft feet
```
+ STYLE + POSE.
- **Pieces:** one piece; the scarf stays on him.
- **Budget:** under 12,000 triangles, under 1 MB, one 1024 picture.
- **Bones and face:** 12 simple bones; each ear has 2 bones so one ear can fold when he is shy. Lid caps, mouth patch.
- **Checks:** next to today's Pom; the ears must stay inside a phone picture when he hops.

### 2.5 to 2.8 Frog, monkey, tiger, dragon
- **Source:** our own paintings in `public/n3d/live/magic/` (`pic-frog.webp` and the others, and the larger `paint-*.webp`). If the generator wants a whole body, make the picture from these words:
```
Frog: a friendly young frog standing on two legs, bright green smooth skin, cream belly, two big amber eyes sitting on top of the head like two bumps, a very wide happy mouth, long bent legs with big flat feet, long fingers with round tips
Monkey: a friendly young monkey standing on two legs, soft brown fur, a cream face shaped like a heart, two very big round ears, a small tuft of fur on top of the head, very long arms, a long curled tail
Tiger: a friendly young tiger cub standing on two legs, orange fur with a few bold black stripes, cream muzzle and belly, round ears, a pink nose, big amber eyes, a thick striped tail, big soft paws
Dragon: a friendly young dragon standing on two legs, turquoise scales, cream belly, two small cream horns, a purple fin on each side of the head, big violet eyes, two small purple wings on the back, a short tail, a small smile with one tiny tooth
```
each + STYLE + POSE.
- **Pieces:** one piece each; the dragon's wings as a second piece (they flap).
- **Budget:** under 15,000 each.
- **Bones and face:** these are bodies the CHILD drives, so they take the simple body the magic game already moves (`live/magic/bodies.json`): the generated shape is cut to the same parts. Mouth patch that opens for the roar.
- **Checks:** in c=t-magic with a pretend child: comes and goes whole, the head is in every kept picture.
- **Priority:** late. They work today; the gain is smaller than for the new friends.

### 2.9 Tik
```
a small friendly toy-like robot for young children, a body like a rounded yellow lunch box, a head like a rounded yellow box with a dark glass screen for a face, on the screen two big glowing mint green square eyes with round corners and a small line for a mouth, a bent spring aerial on top of the head with a coral red ball at the end, a round coral red knob on each side of the head, thin light grey arms that end in big round coral red mitts with a thumb, short light grey legs, big round coral red boots, a round coral red dial on the chest
```
+ STYLE + POSE.
- **Pieces:** one model, then cut by hand into rigid parts along his joints: head with aerial, body, two upper arms, two lower arms with mitts, two legs with boots.
- **Budget:** under 12,000 triangles, under 1 MB, one 1024 picture.
- **Bones and face:** **no skin at all: rigid parts moved by code.** A robot that moves one part at a time is his whole character, so the cheapest rig is the right one. His eyes and mouth are LIGHTS on the screen, drawn by the page: blink, wink, a bar that jumps when he talks. The aerial is one springy part.
- **Checks:** each part turns alone without a gap showing; the screen face is readable at phone size.

### 2.10 Nalu
```
a small cute sea creature friend for young children, a round soft head with one curl on top shaped like the crest of a breaking wave, smooth skin in a gradient from aqua blue at the top to soft lilac at the tips, two very big dark oval eyes with a white highlight, pink round cheeks, a tiny smile, four long smooth ribbon-like arms with no suction cups, two arms held out to the sides and two hanging down, a row of small glowing yellow dots along each arm
```
+ STYLE + "floating in the air, arms spread and not touching each other, mouth closed, front three-quarter view".
- **Pieces:** one piece.
- **Budget:** under 12,000 triangles, under 1 MB.
- **Bones and face:** 1 head bone and 4 arms of 5 bones each; the page runs a wave down each chain (one sum per bone, no stored moves). The yellow dots are small lights the page moves along the arm with the wave. Lid caps, mouth patch.
- **Checks:** the arms must be apart in the model (arms that touch get glued together by the generator); the wave runs shoulder to tip and is visible at phone size.

### 2.11 Tum
```
a tiny round creature for young children, the size of an orange, a fat ball-shaped body in coral red with a cream belly, two big puffed round cheeks at the sides, two small dark round eyes set high, a small round open mouth as if singing "oh", no beak, no brows, three short rounded bars standing on top of the head like a crest in yellow, mint green and pink, two tiny flipper arms, two tiny round feet
```
+ STYLE + "sitting upright, front three-quarter view, mouth closed".
- **Pieces:** body as one piece; the three bars as separate small pieces (they grow and shrink).
- **Budget:** under 6,000 triangles, under 0.5 MB.
- **Bones and face:** **no bones:** the whole body squashes and stretches on the beat by code, the cheeks are two parts that swell, the bars change height. Lid caps, mouth patch that pulses.
- **Checks:** at 0.20 m he is small: he must still read on a phone when he sits on the speaker. If not, he sits on Nova's shoulder height shelf or grows to 0.28 m.

### 2.12 Mo
```
a friendly small tortoise for young children, a big smooth dome shell in deep teal with one golden spiral painted on it, a darker teal rim around the shell, sand coloured skin, a long neck, a round head with sleepy half closed eyes and a small calm smile, a yellow knitted woolly hat with a bobble on top, four short thick legs, a tiny tail, walking on four legs
```
+ STYLE + "standing on four legs, neck stretched up a little, side three-quarter view, mouth closed".
- **Pieces:** shell; body with head, neck and legs; hat.
- **Budget:** under 10,000 triangles, under 1 MB.
- **Bones and face:** shell rigid; neck 3 bones, head 1, legs 1 each (8 bones). He slides over the floor by code (the glide). Lid caps that rest half closed, mouth patch.
- **Checks:** the spiral reads from the front three-quarter view; he never tips over in the slide.

### 2.13 Biscuit
```
a friendly puppy character for young children standing on two legs like a small child, caramel brown fur, a cream muzzle, a black nose, big dark round eyes, two long floppy ears hanging down, the left ear dark brown and the right ear cream, a flat red cap with a short brim, a cream shirt with two yellow braces, short legs with mint green and cream striped socks and big white sneakers, a short curled tail, four fingers on each hand
```
+ STYLE + POSE.
- **Pieces:** one piece; the cap as a second piece (it jumps when he locks).
- **Budget:** under 15,000 triangles, under 1 MB.
- **Bones and face:** he stands and dances like a child, so he takes a small copy of our own skeleton (the same bone names, 22 body bones, no fingers) and weights painted by Blender's automatic weights. Then our move files play on him. Each ear 2 bones. Lid caps, mouth patch. This is the most work of the five.
- **Checks:** the lock pose and the point read at phone size; ears and cap follow with a small delay.

---

## 3. ROOMS AND SPACES

### 3.0 What today's room is (audit, 1 Jan 2027, live pages c=nn-wave, c=rio-up, c=magic-demo-nn at 384x693 and 1536x826)
- **It is one picture.** The engine paints a rendered still (`puppet/plate_w.jpg`) behind the character and cuts a window out of it. The picture is a good soft render, and on a wide screen it is pleasant: window, shelf, bean bag, speaker.
- **On a phone almost none of it is seen.** The phone shows a strip about 1.4 m wide at her feet. In that strip the picture has a blurred lilac wall, the ring, and a few pale dots. The window, the shelf and the bean bag are outside. So on the owner's phone the room looks **flat and empty**.
- **No depth.** One wall, parallel to the screen, and a thin strip of floor. No side walls, nothing in front of or behind anything else.
- **One colour.** Wall, ring, speaker, her jacket: all lilac and purple. She does not stand out by colour, only by her hair.
- **The light does not belong to the room.** Nothing in the picture lights her and she lights nothing.
- **Rio stands in Nova's room.** The same lilac picture is behind him. He has no place of his own.
- **The friends are cut off** at the bottom edge on both sizes, and are two styles (Pom and Mog flat, the four animals painted).
- **It does answer the music a little** (lane n10): speaker cones, stars, colour at a win, with no extra cost. That idea is kept and made much stronger.

**Three facts about the camera that rule every room** (worked out from the engine's camera, checked on stills):
1. **Nothing above 2.1 m is ever in the picture.** Everything worth seeing sits below that line.
2. **The phone strip:** a phone sees 0.7 m to each side at her feet and 1.0 m to each side at a wall 2.25 m behind her. What a child on a phone should see must be in that strip.
3. **A wide screen** sees 1.7 m to each side at her feet and 2.7 m at the wall. Things with strong shapes (lamp, shelf, bean bag) go there.

**How the character stays the clearest thing, on every screen** (rules for every room):
1. **The circle.** Every room has one big circle behind the dancer, and inside it the calmest, darkest or most even part of the picture. Head and shoulders always stand against it.
2. **She is the bright middle.** The room's light is painted darker to the sides and to the top, and there is a pool of light on the floor under her.
3. **Her colours are hers.** A room never uses the main colour of its dancer at her size: Nova's room is blue-violet with a dusk sky, so her magenta hair and yellow scarf stand out; Rio's rooftop is warm orange and dusty purple, so his teal stands out.
4. **Nothing small and sharp behind the face.** Small bright things (fairy lights, stars) stay above the head or at the sides.
5. **Nothing in front of her,** except low at the two bottom corners and under 0.5 m high.
6. **Her edge light comes from the room's own lights** (the ring is pink, so her rim light is pink), so she belongs to the place.
7. **The game's signals win.** When a game turns the room gold or ice, the whole room follows and no room light fights the cue lights.

**How every room is built** (the method of c=room-lab, file `live/mods/world.js`):
- **By hand in three.js:** floor, walls, sky, the circle, light, and everything that moves with the beat.
- **Generated, one by one:** the THINGS in the room (a generator makes objects, not rooms). Each through `reduce.sh` as a prop.
- **Baked light:** no new light in the scene. Walls, floor and plain furniture are painted once at load with their light already in the colours. Soft dark patches under things instead of real shadows. Generated things get the two lights the engine already has.
- **Budget per room:** under 60,000 triangles, under 3 MB, at most 25 draws for the room, one or two lights, shadows baked. Today's room uses 14,036 triangles, 16 draws and 0 MB.
- **With the beat:** the circle pulses, the floor sends rings, something low jumps like sound bars, small lights run. Without music everything breathes slowly. "Reduce motion" and weak phones: the room stands still.

### 3.1 Nova's dance room: BUILT TODAY (room key `studio`, page c=room-lab)
- **Mood picture:** dusk. A blue-violet room lit by a pink neon ring and warm small lights. The ring is a **round window**: behind Nova is a deep dusk sky with a moon, stars, two lines of hills and a small town whose lights blink. A wooden floor whose boards run to the back wall. A warm floor lamp and a bean bag on the left, shelves with books and a star lamp on the right, two speakers.
- **Depth, with no cost:** the window shows a far world behind her; the wall has thickness in the window; side walls open towards the viewer; floor boards run to the back; furniture stands at three depths with soft dark patches under it; hanging lamps at different depths.
- **With the beat:** ring and its glow on wall and floor; rings of light run out over the floor disc; 44 sound bars along the wall jump; the fairy lights run in threes; speaker cones push; the town's lights and a ribbon of light in the sky answer. **With the game:** the room reads the engine's own numbers, so "the room turns gold", the cold of Freeze and the win party work here too.
- **By hand:** everything. **To generate later** (each replaces a plain hand shape): boombox and speaker tower, bean bag, floor lamp, bookshelf with books, plant, star lamp, a record player, a mirror ball.
- **Cost, measured on the test computer** (software drawing, New Nova's page, both sizes): 20 draws and 83,917 triangles with the old picture room; 36 draws and 97,953 triangles with the new one. So **+16 draws and +14,036 triangles**, no model file, three small drawn pictures (256, 256 and 64 pixels), the room's own work each picture 0.02 to 0.2 ms. **Not measured: a real phone.** The new room fills the whole screen at full sharpness, where the old picture was drawn at half size every third picture; that is the real cost and only a phone can show it. A phone that struggles drops the glows and the dust by itself.
- **Honest weak points:** on a wide screen the old rendered picture has softer, more real light than hand shapes painted by a formula; the furniture is plain (that is what the generated props are for); no curtains.

### 3.2 Rio's rooftop at golden hour (room key `roof`)
- **Mood picture:** a flat city roof ten minutes before sunset. The sun is a huge pale gold disc low behind Rio: his circle. A warm orange sky going to dusty violet at the top, a skyline of plain dark blocks, some windows already lit. A low wall runs across, painted with big blocks of colour (teal, coral, yellow: our own shapes, no words, no tags). A water tank on legs on the left, a boombox on crates on the right, one line of lamps overhead. Long shadows on warm concrete.
- **Props to generate:** water tank on legs · roof vent or air unit · boombox · two crates · a skateboard against the wall · a folding chair · a string of bulbs with two poles · a pigeon (it nods to the beat).
- **By hand:** floor, low wall with painted blocks, sky, sun disc, skyline in two layers, light.
- **Baked light:** warm from behind and low; the floor bright near the wall and darker to the viewer; long soft patches under things, pointing at the viewer.
- **With the beat:** windows of the skyline light in time; the sun's halo pulses; the boombox cones push; the painted blocks of the wall flash one by one like a sound meter; the pigeon nods.
- **Clarity:** Rio is teal against orange (opposite colours). The sun disc is pale and even, so his dark curls stand on it sharply.
- **Budget:** hand-built 10,000 triangles, props 25,000: under 40,000 and 2 MB.

### 3.3 The ice cave, for Freeze (room key `ice`)
- **Mood picture:** inside a blue ice cave. The cave mouth is a round opening behind the dancer: the circle. Through it a night sky with green and violet northern lights. Clear ice crystals stand left and right, icicles hang at the top corners, the floor is a frozen lake that mirrors the cave mouth.
- **Props to generate:** an ice crystal cluster (one model, used at three sizes and turns) · a single tall crystal · an icicle row · a frozen speaker (a speaker in a block of ice) · a small snow friend (three snowballs and a hat; he freezes with the child) · an ice arch.
- **By hand:** cave walls as big plain shapes, the round mouth, the sky with the lights, the mirror floor, falling snow dust.
- **Baked light:** cold blue from the mouth, a little warm light from a lantern low on one side so skin does not go grey.
- **With the beat:** the northern lights sway; crystals light from inside one after another. **With the game:** at "Freeze!" everything stops dead and the crystals flash white: the room freezes WITH the child. While the child holds, frost grows on the screen edge; when released the cave breathes again.
- **Clarity:** the cave mouth is the darkest part and sits behind head and shoulders; crystals only at the sides; Nova's warm colours are the only warm thing.
- **Budget:** under 45,000 triangles (crystals are cheap: few flat faces), 2 MB.

### 3.4 The wave beach, for Wave (room key `beach`)
- **Mood picture:** a bright morning beach. Behind the dancer one great wave stands curled and still, like a tunnel seen from the side: its curl is the circle, with the pale sun in it. Turquoise sea, cream sand, one palm on the left, two surfboards stuck in the sand on the right. Nalu's home.
- **Props to generate:** palm tree · two surfboards (one model, two colours) · a big shell · a sandcastle · a beach ball · a small wooden pier post with a rope · a starfish.
- **By hand:** sand, sea bands, the big wave (a bent sheet with a moving foam line), sky, sun.
- **Baked light:** high soft sun, light sand bouncing up; short soft patches under things.
- **With the beat:** the foam line of the sea moves in on each bar; palm leaves sway. **With the game:** when the child's arm wave is clean, the great wave rolls once and a line of light runs through it, the same light that runs through his arm.
- **Clarity:** the brightest room, so the dancer is framed by the DARK inside of the wave curl; sand is pale and plain under her.
- **Budget:** under 40,000 triangles, 2 MB.

### 3.5 The battle stage, for Crew Battle and Boom Hit (room key `stage`)
- **Mood picture:** a small dark hall. A ring of warm lamps stands behind the dancer: the circle. Two light beams from above, pink from the left and blue from the right (two crews). Speaker towers at both sides. A round lit floor. At the very bottom the heads of a small crowd as dark shapes, some holding small lights.
- **Props to generate:** a speaker tower · a ring truss with lamps · a stage lamp on a stand · a crowd barrier · a crew flag on a pole (two colours) · a small gold cup with a star (shown, never "won or lost").
- **By hand:** floor, back wall, beams as soft see-through shapes, the crowd as one row of plain shapes, haze.
- **Baked light:** dark room, light only in the middle; pink and blue edge light on the dancer from the two beams.
- **With the beat:** lamps of the ring run round; beams cross on the strong beat; the crowd's small lights sway; at a child's big hit the whole ring flashes and the crowd jumps.
- **Clarity:** the darkest room, so she is the brightest thing by far. The crowd stays under 0.5 m at the bottom corners.
- **Budget:** under 35,000 triangles, 2 MB. Battles are friendly: both crews cheer every move.

### 3.6 The sky room, for Slow Motion Moon and the Magic moments (room key `sky`)
- **Mood picture:** above the clouds at first light. A huge pale moon with one gold ring stands behind the dancer: the circle. A sky from soft blue to pink to cream. The floor is one round cloud. Small clouds drift at the sides, two paper lanterns hang from nothing. Mo's home.
- **Props to generate:** a cloud (one model, three sizes) · a paper lantern · a crescent moon swing · a small hot-air balloon · a kite · a sleeping star.
- **By hand:** sky, moon and ring, the cloud floor, drifting far clouds, slow falling sparkles.
- **Baked light:** soft from everywhere, a little pink from below.
- **With the beat:** very little: the moon's ring turns slowly, lanterns sway. **With the game:** in Slow Motion Moon the clouds drift only while the child moves slowly; a fast move makes them puff apart softly and come back.
- **Clarity:** the moon is pale and even, like the rooftop's sun; the cloud floor is white, so shoes and legs are sharp.
- **Budget:** under 30,000 triangles, 1.5 MB.

---

## 4. THE BATCH LIST

One row is one model to generate. Unit of cost: **per model**; the price column is for the product manager. Plan two tries for every character (the first is rarely the one). "Top 10" = the first ten that give the most for a child's eyes.

| # | Top 10 | Name | Picture or prompt | Pieces | Kind for reduce.sh | Credits per model | Used in |
|---|---|---|---|---|---|---|---|
| 0 | done | Rio head | his target picture | head | head | (spent) | rio pages, lane n52 |
| 1 | ★ 1 | New Nova head | `tools/n3d/newnova/NOVA-new-look.jpg` | head | head | | every New Nova page |
| 2 | ★ 2 | New Nova ponytail | prompt 2.1 | hair | friend (20,000 given by hand) | | every New Nova page |
| 3 | ★ 3 | Tik | prompt 2.9 | 1, cut into parts | friend | | Robot Parts, Boom Hit, Nova's room |
| 4 | ★ 4 | Nalu | prompt 2.10 | 1 | friend | | Wave, Wave Pass, beach |
| 5 | ★ 5 | Tum | prompt 2.11 | body + 3 bars | friend | | Up Groove, Boom Hit, the wait |
| 6 | ★ 6 | Mog | prompt 2.3 | body + headphones | friend | | every room, arrival, Crew Battle |
| 7 | ★ 7 | Pom | prompt 2.4 | 1 | friend | | every room, arrival, Freeze |
| 8 | ★ 8 | Ice crystal cluster | "a cluster of clear pale blue ice crystals, five crystals of different heights, smooth flat faces, soft stylised 3D animation look, plain light grey background" | 1 | prop | | ice cave (Freeze) |
| 9 | ★ 9 | Boombox | "a chunky toy-like boombox, lilac and yellow, two big round speakers, a handle, big buttons, soft stylised 3D animation look, plain light grey background" | 1 | prop | | Nova's room, rooftop |
| 10 | ★ 10 | Mo | prompt 2.12 | shell, body, hat | friend | | Slow Motion Moon, Freeze, sky room |
| 11 | | Biscuit | prompt 2.13 | body + cap | friend | | Crew Battle, Trick Mirror, stage |
| 12 | | Rio hair (only if n52 asks) | prompt 2.2 | hair | friend | | rio pages |
| 13 | | Water tank on legs | "a small round wooden rooftop water tank on four metal legs with a pointed roof, warm brown and dusty purple, soft stylised 3D animation look, plain light grey background" | 1 | prop | | rooftop |
| 14 | | Two crates | "two stacked wooden crates, one teal and one coral, soft rounded edges" + style words | 1 | prop | | rooftop |
| 15 | | Roof vent | "a small rooftop air vent box with a round fan grille, light grey and teal" + style words | 1 | prop | | rooftop |
| 16 | | Skateboard | "a toy-like skateboard with yellow wheels and a teal deck" + style words | 1 | prop | | rooftop |
| 17 | | Pigeon | "a round friendly cartoon pigeon, grey and lilac, big eyes, standing" + style words | 1 | prop | | rooftop |
| 18 | | Tall ice crystal | "one tall clear pale blue ice crystal with flat faces" + style words | 1 | prop | | ice cave |
| 19 | | Icicle row | "a row of seven icicles of different lengths hanging from a strip of snow" + style words | 1 | prop | | ice cave |
| 20 | | Frozen speaker | "a lilac speaker box frozen inside a clear block of ice" + style words | 1 | prop | | ice cave |
| 21 | | Snow friend | "a small friendly snowman of three snowballs with a yellow woolly hat, stick arms, a calm smile" + style words | 1 | prop | | ice cave |
| 22 | | Palm tree | "a short toy-like palm tree with a curved trunk and six big simple leaves" + style words | 1 | prop | | beach |
| 23 | | Surfboard | "a surfboard standing upright, coral red with one white stripe" + style words | 1 (recoloured for the second) | prop | | beach |
| 24 | | Shell and starfish | "a big spiral sea shell in cream and pink, and a small orange starfish" + style words | 1 | prop | | beach |
| 25 | | Sandcastle | "a small sandcastle with three round towers and a tiny flag" + style words | 1 | prop | | beach |
| 26 | | Speaker tower | "a tall stage speaker tower of three stacked speaker boxes, dark violet with round cones" + style words | 1 | prop | | stage, Nova's room |
| 27 | | Ring of lamps | "a round stage truss ring standing upright with twelve round warm lamps on it" + style words | 1 | prop | | stage |
| 28 | | Stage lamp | "a stage spotlight on a short tripod stand, dark violet with a yellow lens" + style words | 1 | prop | | stage |
| 29 | | Crew flag | "a small triangular flag on a pole, plain pink, no text" + style words | 1 (recoloured blue) | prop | | stage |
| 30 | | Cloud | "a soft puffy toy-like cloud, white with a little pink underneath" + style words | 1 (three sizes) | prop | | sky room |
| 31 | | Paper lantern | "a round paper lantern with a small tassel, warm yellow" + style words | 1 | prop | | sky room, Nova's room |
| 32 | | Hot-air balloon | "a small toy-like hot-air balloon, stripes in lilac, yellow and mint, a tiny basket" + style words | 1 | prop | | sky room |
| 33 | | Bean bag | "a big soft bean bag chair, warm cream yellow, with one star stitched on it" + style words | 1 | prop | | Nova's room |
| 34 | | Floor lamp | "a floor lamp with a thin pale pole and a warm cream cone shade" + style words | 1 | prop | | Nova's room |
| 35 to 38 | | Frog, monkey, tiger, dragon | prompts 2.5 to 2.8 or our paintings | 1 each (dragon + wings) | friend | | Magic |

Count: 2 head or hair pieces for Nova, 7 friends, 4 animals, 24 things, and one hair piece for Rio only if lane n52 asks = **38 models**, plus second tries for the 9 characters: plan for about 47 runs. The first ten alone give: a better Nova, five friends on screen, and the first things of two rooms.

---

## 5. THE BUILD ORDER after generation

Every job: new files only, its own branch `lane/nNN-name` from the newest main, push at least every 20 minutes, no force push. No job edits another lane's files. Shared files and who owns them: `live/engine.js` and `play.html` (nobody in these jobs), `live/mods/pals.js` (the friends' lane, n10), `live/mods/world.js` and `live/world/*` (WORLD jobs), the games' own add-ons (their lanes).

| Order | Code name | What | May touch | Tests |
|---|---|---|---|---|
| 0 | **KIT** | Split `mods/world.js` into a shared kit (painted light, props, lab) and one file per room; add `mods/friend.js` (loads a small friend, gives it idle, beat, cheer, freeze; listens to the same events as the room friends) and page c=friend-lab | `live/mods/world.js`, `live/mods/friend.js`, `live/world/*`, `tools/n3d/world/*` | c=room-lab and c=world-lab look the same as before (stills compared); whole test passes |
| 1 | **BATCH** | Each arriving model: `reduce.sh`, c=world-lab, the checks of 2.0, one line in `batch/LOG.md` | `live/world/props/*`, `live/world/friends/*.glb`, `tools/n3d/world/batch/*` | report says FITS; stills at both sizes; no model enters a page without its log line |
| 2 | **NOVA-HEAD** | New Nova's generated head and ponytail by n52's method, on a new page c=nova-wrap | `tools/n3d/novawrap/*`, `puppet/nova-wrap.glb`, `live/nova-wrap.json`, `live/mods/novawrap.js` | the ten face ratios; film of blink, look, smile, talk; "same girl" 8 or more from a fresh judge; under 90,000 and 4 MB; the games still run with `"model"` swapped on a test page |
| 3 | **TIK-TUM** | The two friends without bones (rigid parts, squash) | `live/world/friends/tik.js`, `tum.js` and their models | 10 s film each: blink, sound, dance; Robot Parts page with Tik showing the part; page cost |
| 4 | **ROOM-LIVE** | Nova's new room into the real games behind one key per page, first as `?room=new` | one new key in the New Nova page jsons (with their lanes' yes), nothing else | whole test with the key on; Freeze cold, gold and win party seen in the room; the owner's phone: speed and heat |
| 5 | **NALU-MO** | The two friends with a few bones | `live/world/friends/nalu.js`, `mo.js` | film each; Wave page with the light running through Nalu |
| 6 | **ROOF** | Rio's rooftop | `live/world/rooms/roof.js`, its props, page c=room-roof, later one key in rio-up | stills both sizes; before and after with Rio; page cost under budget |
| 7 | **ICE** | The ice cave, wired to Freeze's own events | `live/world/rooms/ice.js`, page c=room-ice | the cave freezes at "Freeze!" and breathes at release, in a film |
| 8 | **PALS-3D** | Generated Pom and Mog through `friend.js` on test pages; the friends' lane decides when they replace the drawn ones | `live/world/friends/pom.js`, `mog.js` | next to the drawn ones: children must know them again |
| 9 | **BISCUIT** | The pup with a small copy of our skeleton | `live/world/friends/biscuit.*`, `tools/n3d/world/biscuit/*` | our move files play on him without broken joints; lock and point read on a phone |
| 10 | **BEACH, STAGE, SKY** | The three other spaces, each with the game it belongs to | one file per room | as ROOF |
| 11 | **ANIMALS-3D** | Generated frog, monkey, tiger, dragon into the magic game | with the magic lane | c=t-magic robots; head in every kept picture |

For every job: a fresh helper judges as a child of 8, a mother and an art director of animated films; goal 8, at most 4 rounds, publish at 7, drop under 6.5. Every job ends with the page cost (`window.stats`) and says what was NOT tested.

---

## 6. RISKS AND LAWS

1. **Licences of generated models.** What the owner may do with a generated model depends on his plan at the generator: private or public models, commercial use or not, credit needed or not. **The owner must read his plan's terms before anything generated is sold or shown as a product.** Keep the log (`batch/LOG.md`): model, date, plan, source picture. The same check for the picture tool that makes the target pictures.
2. **No real people.** No prompt names a person, no photo of a person goes into a generator, no child's picture ever. Rio and Nova come from our own target pictures.
3. **No known characters.** No prompt names a film, game, studio, toy or artist. "Like a modern animated family film" describes a look, not a work. Each new friend has an "avoid" line; if a generated result reminds the owner or a judge of a known character, it is thrown away and the prompt is changed. Borrowed rigs keep their credit lines on the page (Spring Rig for Nova, Snow Rig for Rio).
4. **Phone speed.** Budgets of part 2.0, measured with `window.stats` on every page. Every model ships with its three levels. A real phone is the only proof; nothing here was measured on one.
5. **A pretty statue is a failure.** Every main character must still blink, look, smile, talk and dance after the new head is on: that is why our own rigged face is wrapped onto the generated shape and a generated face is never used raw. Every small friend must blink, make its sound and dance before it is shown.
6. **Two styles on one screen.** Generated models may look more real than the hand-built room or the drawn friends. Rule: a pair is always of one style; a room takes generated props only when all its big things are replaced together.
7. **The generator glues and guesses.** Arms that touch the body get glued on, fingers fuse, the back is invented. That is why every picture is an A pose with fingers apart and why front, side and back pictures are given where possible. Expect to throw away one of two.
8. **Too many friends.** A crowd steals the screen from the child and from Nova. Rule: at most two friends on a phone screen at once, one of them the friend of the game being played.
9. **Children's rules stay:** nothing is sent, nothing negative, praise only what the camera saw, no prizes to lose, battles are friendly.
10. **Other lanes are building now** (n47 to n54). This plan takes nothing from them and gives them new files only. The rooms and friends reach the real games only through one key per page, with the page's lane saying yes.

---

## 7. JUDGE
Scores and what was fixed are in part 7 of `claude/REPORT-WORLD-2027-01-01.md`.
