# PLAN-WORLD: Nova's whole world, ready to generate and build (1 Jan 2027, lane n55-world)

Owner's words, 1 Jan 2027, 12:06 Bangkok: "Use the skill you have, precisely. Use all resources or Tripo. Make all the characters, create new ones, stunning. All of Nova's game, even better spaces and rooms. Go fully."
Reading taken: decided alone, versions where unsure. Cost of this job: 0. Nothing was generated. Everything is prepared so the product manager can run the generation in one batch.

Pictures are in the repo under `tools/n3d/world/pics/` (public links below work after the merge to main).

## 0. Short
- **The cast is 13:** New Nova, Rio, Mog, Pom, the four animals the child becomes (frog, monkey, tiger, dragon), and five NEW friends. Each new friend stands for one dance idea nobody else has: **Klik** the robot (isolation: one part moves, the rest is still), **Nalu** (the wave), **Tali** the tall crane (tutting: arms in right angles), **Tobi** the tortoise (slow motion and the glide), **Dottie** the pup (locking and the point). On a phone never more than two friends at once.
- **Every one has a sheet to paste** (part 2): picture prompt, pose, pieces, phone budget, how it gets bones and a face, the checks.
- **Six spaces** (part 3). One idea ties them: **every place has its own circle behind the dancer** (Nova's round window, Rio's sun, the cave mouth, the wave, the ring of lights, the moon). A child knows at once where the dancer stands, on any screen.
- **Built today, cost 0, all new files:**
  - `tools/n3d/world/reduce.sh`: one command, a generated GLB in, the phone version out. Tested on two free CC0 models: 10.1 MB to 0.25 MB, and 12.9 MB to 0.58 MB.
  - Page **c=world-lab**: drop a reduced model on the page and it stands in Nova's room with the room's light, with its numbers against the phone budget.
  - Page **c=room-lab**: Nova's dance room built in real 3D by hand, no generated model: a round window into a dusk sky, light painted into the walls, a ring, a floor disc, sound bars, fairy lights and speakers that answer the music. Button "Old room / New room" shows before and after in place.
- **The batch is 54 models** (part 4), counted piece by piece. The first 10 for a child's eyes are marked.
- **First job after this plan is not generation:** the new room goes on the owner's real phone (part 5, job 1). Its true cost is not measured yet.

Before and after of the room (phone, then wide):
![room phone](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/room_before_after_phone.jpg)
![room wide](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/room_before_after_wide.jpg)

The five new friends, in colour, as black shapes, and at their true sizes next to Nova and at thumb size (my own drawings in code: they show the idea, they are not the target pictures):
![new friends](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/friends_new.jpg)
![new friends as black shapes](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/friends_new_black.jpg)
![true sizes](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/friends_new_scale.jpg)

The six spaces:
![spaces](https://raw.githubusercontent.com/dsbeauty01-web/refael-ai-flow/main/tools/n3d/world/pics/spaces.jpg)

---

## 1. THE CAST

Rules for the whole cast:
- **One dance idea each, and no idea twice.** Nova: the groove, and she teaches everything. Rio: popping as a whole, the hit. Mog: the bounce on the beat. Pom: the hop and the freeze (only Pom freezes with the child). Klik: isolation. Nalu: the wave. Tali: tutting. Tobi: slow motion and the glide. Dottie: locking. A friend who stands for nothing is cut (that happened to one in the first draft, see part 7 of the report).
- **The silhouette test:** filled black, at true size and at thumb size, a child names the right one. The sheet above shows it for the five new ones. It is my own test on my own drawings; the real test is with the generated models in c=world-lab.
- **Different shapes:** a box (Klik), a drop with ribbons (Nalu), a tall thin line (Tali), a low dome (Tobi), a child shape with a cap and ears (Dottie), two balls (Mog with horns, Pom with long ears).
- **Different sizes** (Nova is 1.32 m to the top of her head in the engine's units; Pom is 0.56 m and Mog 0.40 m today): Tali 1.00, Dottie 0.75, Nalu 0.50 and floating, Tobi 0.40, Klik 0.35.
- **Different ages:** Mog 5, Pom and Nalu 6, Klik and Dottie 7, Nova 11 to 12, Tali 13, Rio 16, Tobi a grandfather.
- **Girls and boys:** Nova, Nalu, Tali and Dottie are girls; Rio, Mog, Pom, Klik and Tobi are boys.
- **One main colour each.** Nova magenta and purple, Rio teal and orange, Mog green, Pom cream, Klik yellow, Nalu coral pink, Tali slate blue with a yellow crest, Tobi deep green with gold, Dottie caramel with a red cap. Yellow is the crew's shared accent in small amounts (Nova's scarf, Pom's scarf, Mog's headphones, Tobi's spiral); only Klik is yellow all over.
- **Own designs only.** Each sheet says what to avoid. Names were chosen to be free of famous characters as far as I know; **the owner should search each name once before it is printed anywhere.** "Mog" is also the name of a well known picture book cat: if that worries him, "Mogo" is the spare name.
- **Never negative, never scary.** Every friend cheers what the camera really saw.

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
- **Age feel:** 5, the little brother. **One line:** a pouty little face, a soft heart, first to bounce. (The judge read today's drawn Mog as angry, not cute: the new one gets round open eyes and a small pout.)
- **Dance idea:** the bounce: he is how a child sees that the beat is there.
- **Silhouette:** a ball with two small horns, a tuft between them, and big round headphones. Two eyes, always.
- **Colours:** apple green fur, cream horns and belly, purple tuft, yellow headphones.
- **In games:** every room, the arrival show, Crew Battle, the cheer at a win.

### 1.4 Pom the rabbit
- **Age feel:** 6. **One line:** polite, careful, and secretly the best dancer in the room.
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
| **Tiger** | 8, brave and proud | the power pose (and a roar with it) | round ears, stripes, thick tail | orange, black stripes, cream muzzle | Magic: mouth or arms make it roar |
| **Dragon** | 7, gentle and a bit clumsy | the flap | two horns, side fins, wings | turquoise scales, purple wings, cream belly | Magic: flapping makes it fly |

### 1.9 Klik, the robot (NEW)
- **Age feel:** 7, a boy. **One line:** counts everything, and is very proud of every click.
- **Dance idea:** isolation: one part moves, everything else is still. It is the first lesson of popping, and a robot shows it without a word. (The hit itself stays Rio's.)
- **Silhouette:** a box head with a bent spring aerial and a ball on top, big round mitts, big boots.
- **Colours:** yellow head and body, coral mitts, boots and ear knobs, a dark glass face.
- **In games:** Robot Parts (the part that lights on Klik is the part the child moves; his servo sound is the child's sound), the "Tick Tock Arm" idea of lane n54. In the room he stands by the speaker and ticks his head to the beat.
- **Avoid:** two lens eyes on a neck with tank treads, a ball body that rolls, a white egg shape, a tall thin metal man, a game console with arms. Klik is a lunch box with a glass face.

### 1.10 Nalu, the wave (NEW)
- **Age feel:** 6, a girl. **One line:** never in a straight line; everything she does flows.
- **Dance idea:** the wave. A light runs down her arm from the top to the tip: the child SEES the wave travel before trying it.
- **Silhouette:** a round head with one curl on top like the crest of a wave, four ribbon arms.
- **Colours:** peach at the top going to coral pink at the arm tips (warm, so she stands out on the sea and in Nova's blue room), dark eyes.
- **In games:** Wave and Wave Pass (the light runs out of Nova's arm, through Nalu, to the child). The beach is her home. She floats, so she needs no floor and fits a narrow phone.
- **Avoid:** eight arms, a bulb nose, a skirt of arms like a sea witch, a pink ball with a face and feet. Four smooth ribbons and a wave curl.

### 1.11 Tali, the tall heron who tuts (NEW)
- **Age feel:** 13, a girl, the oldest of the friends. **One line:** calm and exact; she makes a shape, holds it, and raises one brow: your turn.
- **Dance idea:** tutting: arms in clean right angles, hit and held. Her long wings fold like rulers.
- **Silhouette:** tall and thin: long legs, long neck, a small head with a beak and a crown feather, wings bent in corners. The only tall, thin shape in the cast.
- **Colours:** slate blue, darker wing tips, a yellow crest feather, orange legs and beak. (A grey-blue heron type on purpose: a white crane with a red crown next to a tortoise, a tiger and a monkey would recall a well known martial arts animal film.)
- **In games:** Trick Mirror (the four arm places UP, OUT, DOWN, BENT are her shapes; she shows, the child copies, then she copies the child), Statue Museum. On a phone she stands behind and beside Nova and her neck brings her head to Nova's shoulder height.
- **Avoid:** a pink flamingo, a stork with a bundle, a bird with a hat or glasses, a ballet dress.

### 1.12 Tobi, the tortoise (NEW)
- **Age feel:** a grandfather (a woolly hat, no beard, no stick). **One line:** never in a hurry; every move takes as long as a yawn and lands exactly.
- **Dance idea:** slow motion and the glide. The slow one is the smoothest: he slides over the floor as if on ice.
- **Silhouette:** a low dome shell, a very long neck to one side, a woolly hat with a bobble. The neck is what the child copies: his head glides slowly from side to side and the child's head and hands glide with it.
- **Colours:** deep forest green shell with one gold spiral (a small galaxy, for Nova's stars), sand skin, a red-orange hat. Green, not teal: teal is Rio's. He never stands next to Mog or the frog (the two-friends rule picks pairs of different colour).
- **In games:** Slow Motion Moon (he moves with the child and his spiral glows while the child stays slow). The sky room is his.
- **Avoid:** a mask or headband, a stick or staff, a beard, a muscled body standing upright, a surfer look, a spiked shell.

### 1.13 Dottie, the locking pup (NEW)
- **Age feel:** 7, a girl. **One line:** all elbows and grin; stops like a photo, then cracks up laughing.
- **Dance idea:** locking: the lock (a sudden stop in a funny pose) and the point.
- **Silhouette:** a flat cap, two long ears that stand out sideways from the head, a muzzle, one arm that points.
- **Colours:** caramel fur, cream muzzle and shirt, red cap, braces, mint and cream striped socks, white shoes. Cap, braces and striped socks are the classic clothes of the first lockers.
- **In games:** Crew Battle (she points to the floor and bows: "your turn, if you like"; a child who does not come is never pointed at twice). Her lock is a loud, funny stop in a silly shape with a laugh after it, where Pom's freeze is quiet and still, later her own game "Point and Lock". The battle stage is hers.
- **Avoid:** any police pup or rescue pup look, a collar with a badge, a vest with a sign, a flat paper look, a knitted beanie (the cap is a flat cap with a brim).

---

## 2. GENERATION SHEETS

### 2.0 The pipeline, the same for every model
1. **Picture.** Make the target picture from the prompt (any picture tool the owner pays for; not part of this job). The owner says yes to the picture, as he did for Rio. No yes, no model.
2. **Generate.** Picture to 3D in Tripo (or another generator): **one model per PIECE**, each piece from its own picture (the sheet lists the pieces and the words for each). Pieces are generated apart and not cut out of one model: a cut leaves open holes at every joint. Give the generator the STRAIGHT FRONT picture; if it takes several views, add side and back. Take the textured model as GLB.
3. **Reduce.** `tools/n3d/world/reduce.sh model.glb main|head|friend|prop`. It welds, cuts triangles to the budget, shrinks the pictures, packs, writes three levels of detail and says FITS or TOO HEAVY.
4. **Look.** Open `play.html?c=world-lab`, drop the reduced file on the page. Judge it next to Nova at 384x693 and at 1536x826. Turn it all the way round with the slider.
5. **Bones and face.**
   - **Main characters (Nova, Rio): our own rigged mesh is wrapped onto the generated shape**, as lane n52 does for Rio: the generated head is laid into the character's head space, our face mesh (which already has every blink, smile and speech shape) is pulled onto the generated surface, and every shape goes through the same pull. Hair is a second generated piece, cut into three levels of detail and hung on the hair bones. **The body, the clothes, the bones and all moves stay ours.** A generated body would need every move fitted again, so bodies are not generated in this batch.
   - **Small friends: the cheapest rig that shows their idea** (named on each sheet): rigid parts moved by code, or a few simple bones. All parts of one friend are joined into ONE mesh with one bone per part, so **a friend costs 1 or 2 draws, never one per part**. Blink by two small lid caps that close over the painted eye, mouth by one dark patch that opens. So every prompt asks for **open round eyes and a closed mouth**: what must move is never painted into the model.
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
| Small friend | under 15,000 | under 1 MB | 1024 | one picture, 1 or 2 draws |
| Hair of a main character | under 20,000 | under 1.5 MB | 1024 | kind `hair` in reduce.sh |
| One thing in a room | under 5,000 (8,000 at most) | under 0.6 MB | 1024 | most things need 1,500 to 3,000 |
| A whole room with all its things | under 60,000 | under 3 MB | | one or two lights, shadows baked |
| A whole page on a phone | under 200,000 and 60 draws | | | today's New Nova page in the new room with Pom and Mog: 98,752 and 36 (c=world-lab has no room friends and shows 92,122 and 31 with the boombox). Room 25 draws at most, two friends 4, a game's lights the rest. Weak phones get the mid and far levels |

**Words for every picture.** Paste STYLE and POSE after each character's own words.

STYLE:
```
soft stylised 3D look like a well made vinyl toy, clean smooth rounded forms, simple shapes, big round open eyes with one clear highlight, matte soft materials, even soft studio light from the front, flat plain light grey background, whole body in the picture from head to feet, centred, a single character alone, original character design
```
(No film, studio, game, toy brand or artist is ever named. The prompts say what IS there and do not list what is not: a generator often draws the very thing a "no ..." names. The "avoid" lines of part 1 are for the human eye that says yes to the picture.)

POSE A, the picture the owner says yes to:
```
standing straight in a neutral A pose, arms straight and held away from the body at about 40 degrees, palms facing the thighs, fingers spread apart, legs a little apart, feet flat and pointing forward, mouth closed, eyes open and looking forward, calm friendly face, front three-quarter view
```
POSE B, the picture the generator gets: the same words, ending in `straight front view, perfectly symmetrical`. Then, if it takes several views: `straight side view, facing left` and `straight back view`.
A PIECE alone (a cap, headphones, a hat): `[the piece in the words of the sheet], alone, floating, straight front view` + STYLE without "whole body" and "character".

### 2.1 New Nova
- **Source:** her own target picture `tools/n3d/newnova/NOVA-new-look.jpg` (no new picture is needed for the head). For the hair piece a new picture from the prompt below.
- **Pieces:** (A) head and neck, from the target picture, hair left on: the face part is used, the hair part only guides the shape. (B) the ponytail with the braid crown as its own model. Body, clothes, scarf, shoes: ours, not generated.
- **Hair prompt:**
```
a hairstyle alone on a smooth plain grey mannequin head, the face left blank: magenta pink hair, a braid crown across the front of the head, a very high ponytail tied with a yellow scrunchie, the ponytail falls in one big soft S curve to the right with thick flowing locks that end in thin curled tips, a few loose curls at the temples, soft stylised 3D animation look, clean smooth forms, matte soft hair with gentle shine, even soft studio light, plain light grey background, straight front view (and the same from the side and the back)
```
- **Budget after reduction:** head 25,000, hair 20,000 near, 9,000 mid, 4,000 far; whole Nova under 90,000 and 4 MB.
- **Bones and face:** the wrap of part 2.0. Her 30 face shapes keep their names. The ponytail hangs on her existing ponytail bones, so it swings as today.
- **Checks, besides 2.0:** the measured face ratios against the picture (the ten ratios of the Rio head report); eyes: no white under the iris; the film of blink, look, smile, talk; the judge sees "the same girl" at 8 or more.

### 2.2 Rio
- **Source:** his target picture, already generated by the owner in Tripo. **Pieces:** (A) head: in work on n52. (B) hair: n52's second piece (curls as soft bundles, teal tips). Body and clothes: ours.
- **Hair prompt, if a new hair piece is wanted:**
```
a hairstyle alone on a smooth plain grey mannequin head, the face left blank: a round cloud of dark brown curls on top, soft open C and S shaped curls with thick roots and thin tips, a fringe of curls falling over the left brow, the tips of the fringe curls are teal, the sides are shaved short in a clean fade, soft stylised 3D animation look, clean forms, matte soft hair, even soft studio light, plain light grey background, straight front view (and the same from the side and the back)
```
- **Budget, bones, face, checks:** as New Nova; his 57 face shape names stay. The credit "Snow Rig (CC) Blender Foundation | studio.blender.org" stays on every page with Rio.

### 2.3 Mog
```
a small round furry monster friend for young children, apple green soft short fur, a cream belly, two small cream horns with rounded tips, a little tuft of purple hair between the horns, two big round open eyes, a small pouting mouth, short arms and short legs with round feet
```
+ STYLE + POSE.
- **Pieces:** 2. The body; and the headphones from their own picture ("a pair of big round toy headphones, yellow with lilac pads").
- **Budget:** under 15,000 triangles with headphones, under 1 MB, one 1024 picture.
- **Bones and face:** 12 simple bones (body, head, two arms of 2, two legs of 2, tuft, headphones). Lid caps (they rest a little low for his pout and close for a blink). Mouth patch.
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
- **Pieces:** one piece each; the dragon's pair of wings as a second piece from its own picture (they flap): 5 models.
- **Budget:** under 15,000 triangles and 1 MB each.
- **Bones and face:** these are bodies the CHILD drives, so they take the simple body the magic game already moves (`live/magic/bodies.json`): the generated shape is cut to the same parts. Mouth patch that opens for the roar.
- **Checks:** in c=t-magic with a pretend child: comes and goes whole, the head is in every kept picture.
- **Priority:** late. They work today; the gain is smaller than for the new friends.

### 2.9 Klik
```
a small friendly toy robot, a body like a rounded yellow lunch box with a round coral red dial on the chest, a head like a rounded yellow box with a plain dark glass front, a bent spring aerial on top of the head with a coral red ball at the end, a round coral red knob on each side of the head, thin light grey arms that end in big round coral red mitts with a thumb, short light grey legs, big round coral red boots
```
+ STYLE + POSE. (The glass face is plain and dark in the model: his eyes and mouth are lights the page draws.)
- **Pieces:** 4 models, each from its own picture: head with aerial · body · one arm with its mitt · one leg with its boot. The second arm and leg are mirror copies. He is made of separate closed parts because he moves one part at a time.
- **Budget:** under 12,000 triangles, under 1 MB, one 1024 picture, 1 draw.
- **Bones and face:** no skin: seven rigid parts (head, aerial, body, two arms, two legs) on seven bones in one mesh, moved by code. Eyes and mouth are LIGHTS on the glass, drawn by the page: blink, wink, a bar that jumps when he talks. The aerial is one springy part.
- **Version B, if the generated parts do not fit each other:** Klik is built by hand from boxes and balls in three.js, like the room, in half a day. He is the one friend for whom that looks right.
- **Checks:** each part turns alone without a gap; the light face is readable at phone size.

### 2.10 Nalu
```
a small cute sea creature, a round soft head with one curl on top shaped like the crest of a breaking wave, smooth skin in a gradient from peach at the top to coral pink at the tips, two very big dark oval open eyes with a white highlight, a tiny closed smile, four long smooth ribbon arms, two arms held wide out to the sides and two hanging down, all four arms well apart from each other
```
+ STYLE + "floating in the air, straight front view, perfectly symmetrical".
- **Pieces:** 1 model.
- **Budget:** under 12,000 triangles, under 1 MB, 1 draw.
- **Bones and face:** 1 head bone and 4 arms of 5 bones each; the page runs a wave down each chain (one sum per bone, no stored moves). The light that travels along the arm is drawn by the page, not painted on her. Lid caps, mouth patch.
- **Checks:** the arms are apart in the model; the wave runs from top to tip and is seen at phone size; she reads on the beach and in Nova's room.

### 2.11 Tali
```
a tall slender friendly heron bird, a slate blue body, a very long thin neck, a small round head with a short orange beak and one yellow crest feather, big round open eyes, two long slate blue wings with darker tips held straight out to the sides, two very long thin orange legs, standing straight
```
+ STYLE + "straight front view, perfectly symmetrical, wings spread level like arms".
- **Pieces:** 1 model.
- **Budget:** under 12,000 triangles, under 1 MB, 1 draw.
- **Bones and face:** neck 4 bones, head 1, each wing 3 (shoulder, elbow, wrist: the right angles of tutting), each leg 2, body 1, beak 1: 17 bones. Her four shapes are four stored poses; the page snaps between them with a hit and a hold. Lid caps; her beak opens by one bone.
- **Checks:** the wings bend in clean corners without folding paper thin; at 1.00 m her head stays inside a phone picture next to Nova; thin legs do not flicker at the far level.

### 2.12 Tobi
```
a friendly small tortoise, a big smooth dome shell in deep forest green with one golden spiral painted on it, a darker green rim around the shell, sand coloured skin, a long neck, a round head with round open eyes and a small calm closed smile, four short thick legs, a tiny tail, standing on four legs
```
+ STYLE + "side three-quarter view" for the owner, "straight side view" for the generator.
- **Pieces:** 2 models. The tortoise with his shell; and his hat from its own picture ("a small knitted woolly hat with a bobble, red-orange").
- **Budget:** under 10,000 triangles, under 1 MB, 1 draw.
- **Bones and face:** neck 3 bones, head 1, legs 1 each, shell fixed (8 bones). He slides over the floor by code (the glide). Lid caps that rest half closed (his calm look is the lids, not the paint), mouth patch.
- **Checks:** the spiral reads from the front three-quarter view; he never tips in the slide; at 0.30 m he still reads on a phone.

### 2.13 Dottie
```
a friendly puppy standing on two legs like a small child, caramel brown fur, a cream muzzle that sticks out, a black nose, big dark round open eyes, two long ears that stand out sideways from the head, the left ear dark brown and the right ear cream, a cream shirt with two braces, short legs with mint green and cream striped socks and big white sneakers, a short curled tail, four fingers on each hand
```
+ STYLE + POSE (her shape is the same left and right; only the colours of the two ears differ).
- **Pieces:** 2 models. The pup; and her cap from its own picture ("a flat red cap with a short brim").
- **Budget:** under 15,000 triangles, under 1 MB, 1 draw.
- **Bones and face:** she stands and dances like a child, so she takes a small copy of our own skeleton (the same bone names, 22 body bones, no fingers) with Blender's automatic weights. Then our move files play on her. Each ear 2 bones. Lid caps, mouth patch. The most work of the five.
- **Checks:** the lock pose and the point read at phone size; as a black shape she is a dog, not a child in a cap (ears and muzzle stand out); ears and cap follow with a small delay.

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
3. **Her colours are hers.** A room never uses the main colour of its dancer at her size: Nova's room is blue with a dusk sky and a warm peach ring, so her purple jacket, magenta hair and yellow scarf stand out; Rio's rooftop is warm orange and dusty purple, so his teal stands out. (The first build today broke this rule with violet walls and a pink ring; the judge caught it and it was changed.)
4. **Nothing small and sharp behind the face or the body.** Small bright things (fairy lights, stars, town lights, the moon) stay above the head or at the sides. In the round window the stars are dimmed and the town lights are off in the middle third.
5. **Nothing in front of her.** Friends stand beside or behind her; things in front only low at the two bottom corners, under 0.5 m high.
6. **Her edge light comes from the room's own lights** (the ring is pink, so her rim light is pink), so she belongs to the place.
7. **The flash law.** Nothing in a room goes to white, nothing changes its brightness by more than about a fifth on a beat, and never more than 3 quick changes a second. A room pulses, it does not flash. "Reduce motion" stops all of it.
8. **The game's signals win.** When a game turns the room gold or ice, the whole room follows and no room light fights the cue lights.

**How every room is built** (the method of c=room-lab, file `live/mods/world.js`):
- **By hand in three.js:** floor, walls, sky, the circle, light, and everything that moves with the beat.
- **Generated, one by one:** the THINGS in the room (a generator makes objects, not rooms). Each through `reduce.sh` as a prop.
- **Baked light:** no new light in the scene. Walls, floor and plain furniture are painted once at load with their light already in the colours. Soft dark patches under things instead of real shadows. Generated things get the two lights the engine already has.
- **Budget per room:** under 60,000 triangles, under 3 MB, at most 25 draws for the room, one or two lights, shadows baked. Today's room uses 14,872 triangles, 16 draws and 0 MB, so it has room for **at most 8 generated things, about 30,000 triangles and 2 MB together**; each thing is one draw (reduce.sh joins it). Each thing that comes in replaces a hand shape.
- **With the beat:** the circle pulses, the floor sends rings, something low jumps like sound bars, small lights run. Without music everything breathes slowly. "Reduce motion" and weak phones: the room stands still.

### 3.1 Nova's dance room: BUILT TODAY (room key `studio`, page c=room-lab)
- **Mood picture:** dusk. A deep blue room lit by a warm peach ring and small warm lights. The ring is a **round window**: behind Nova is a deep dusk sky with a moon, stars, two lines of hills and a small town whose lights blink. A wooden floor whose boards run to the back wall. A warm floor lamp and a bean bag on the left, shelves with books and a star lamp on the right, two speakers.
- **Depth, with no cost:** the window shows a far world behind her; the wall has thickness in the window; side walls open towards the viewer; floor boards run to the back; furniture stands at three depths with soft dark patches under it; hanging lamps at different depths.
- **With the beat:** ring and its glow on wall and floor; rings of light run out over the floor disc; 44 sound bars along the wall jump; the fairy lights run in threes; speaker cones push; the town's lights and a ribbon of light in the sky answer. **With the game:** the room reads the engine's own numbers, so "the room turns gold", the cold of Freeze and the win party work here too.
- **By hand:** everything. **To generate later** (each replaces a plain hand shape): boombox, speaker tower, bean bag, floor lamp, bookshelf with books and star lamp, plant, paper lantern, mirror ball (8).
- **Cost, measured on the test computer** (software drawing, New Nova's page, both sizes): 20 draws and 83,917 triangles with the old picture room; 36 draws and 98,752 triangles with the new one. So **+16 draws and +14,835 triangles**, no model file, three small drawn pictures (256, 256 and 64 pixels), the room's own work each picture 0.02 to 0.2 ms. **Not measured: a real phone.** The new room fills the whole screen at full sharpness, where the old picture was drawn at half size every third picture; that is the real cost and only a phone can show it. A phone that struggles drops the glows and the dust by itself.
- **Weak points:** on a wide screen the old rendered picture has softer, more real light than hand shapes painted by a formula; the furniture is plain boxes and balls (that is what the generated props are for); no curtains; a phone sees the ring, the window, half of each speaker, the bars and the floor disc, and none of the furniture at the sides.

### 3.2 Rio's rooftop at golden hour (room key `roof`)
- **Mood picture:** a flat city roof ten minutes before sunset. The sun is a huge pale gold disc low behind Rio: his circle. A warm orange sky going to dusty violet at the top, a skyline of plain dark blocks, some windows already lit. A low wall runs across, painted with big blocks of colour (teal, coral, yellow: our own shapes, no words, no tags). A water tank on legs on the left, a boombox on crates on the right, one line of lamps overhead. Long shadows on warm concrete.
- **Props to generate:** water tank on legs · roof vent · boombox (the same model as Nova's) · two crates · a skateboard against the wall · a string of bulbs with two poles · a pigeon (it nods to the beat).
- **By hand:** floor, low wall with painted blocks, sky, sun disc, skyline in two layers, light.
- **Baked light:** warm from behind and low; the floor bright near the wall and darker to the viewer; long soft patches under things, pointing at the viewer.
- **With the beat:** windows of the skyline light in time; the sun's halo pulses; the boombox cones push; the painted blocks of the wall flash one by one like a sound meter; the pigeon nods.
- **Clarity:** Rio is teal against orange (opposite colours). The sun disc is pale and even, so his dark curls stand on it sharply.
- **Budget:** hand-built 10,000 triangles, props 25,000: under 40,000 and 2 MB.

### 3.3 The ice cave, for Freeze (room key `ice`)
- **Mood picture:** inside a blue ice cave. The cave mouth is a round opening behind the dancer: the circle. Through it a night sky with green and violet northern lights. Clear ice crystals stand left and right, icicles hang at the top corners, the floor is a frozen lake that mirrors the cave mouth.
- **Props to generate:** an ice crystal cluster (one model, used at three sizes and turns) · a single tall crystal · an icicle row · a frozen speaker (a speaker in a block of ice) · a snow bunny (two snowballs, two leaf ears, two berry eyes: the kind children make on a tray) · an ice arch.
- **By hand:** cave walls as big plain shapes, the round mouth, the sky with the lights, the mirror floor, falling snow dust.
- **Baked light:** cold blue from the mouth, a little warm light from a lantern low on one side so skin does not go grey.
- **With the beat:** the northern lights sway; crystals light from inside one after another. **With the game:** at "Freeze!" everything stops dead and the crystals turn pale blue from inside over half a second (no white flash): the room freezes WITH the child. While the child holds, frost grows on the screen edge; when released the cave breathes again.
- **Clarity:** the cave mouth is the darkest part and sits behind head and shoulders; crystals only at the sides; Nova's warm colours are the only warm thing.
- **Budget:** under 45,000 triangles (crystals are cheap: few flat faces), 2 MB.

### 3.4 The wave beach, for Wave (room key `beach`)
- **Mood picture:** a late afternoon beach. A rock arch stands in the shallow water behind the dancer, and the low sun sits exactly in it: the arch with the sun is the circle. (The first draft used a curled wave seen from the side; the judge was right that it does not read as a circle.) Deep turquoise sea, darker behind the dancer, warm sand, one palm on the left, two surfboards stuck in the sand on the right. Nalu's home.
- **Props to generate:** rock arch · palm tree · surfboard (one model, two colours) · a big shell · a sandcastle · a beach ball.
- **By hand:** sand, sea in three bands with a moving foam line, sky, sun, a long shine of the sun on the water.
- **Baked light:** low warm sun from behind, so she has a gold edge; the sand is darker at the viewer's side. Later than noon on purpose: on a noon beach the gold cue lights of the games would die on pale sand.
- **With the beat:** the foam line moves in on each bar; palm leaves sway. **With the game:** when the child's arm wave is clean, one wave rolls through the arch and a line of light runs along it, the same light that runs through his arm.
- **Clarity:** head and shoulders stand against the dark inside of the arch with the pale sun low behind the body; Nalu is coral pink, the only warm small thing on the sea.
- **Budget:** under 40,000 triangles, 2 MB.

### 3.5 The battle stage, for Crew Battle and Boom Hit (room key `stage`)
- **Mood picture:** a small dark hall. A ring of warm lamps stands behind the dancer: the circle. Two soft light beams from above, orange from the left and teal from the right (two crews, each of boys and girls together). Speaker towers at both sides. A round lit floor. At the very bottom a small crowd of our own friends (Pom, Mog and the animals, seen from behind, lit warm), some holding small lights: friends, not strangers in the dark.
- **Props to generate:** a speaker tower · a ring truss with lamps · a stage lamp on a stand · a crowd barrier · a crew flag on a pole (two colours) · the mirror ball of Nova's room.
- **By hand:** floor, back wall, beams as soft see-through shapes, the crowd as one row of plain shapes, haze.
- **Baked light:** dark room, light only in the middle; orange and teal edge light on the dancer from the two beams.
- **With the beat:** lamps of the ring run round; beams cross on the strong beat; the crowd's small lights sway; at a child's big hit the ring's lamps glow up one step and the crowd jumps (the flash law holds here too).
- **Clarity:** the darkest room, so she is the brightest thing by far. The crowd stays under 0.5 m at the bottom corners.
- **Budget:** under 35,000 triangles, 2 MB. Battles are friendly: both crews cheer every move.

### 3.6 The sky room, for Slow Motion Moon and the Magic moments (room key `sky`)
- **Mood picture:** above the clouds in bright daylight. A huge pale sun-planet with one gold ring stands behind the dancer: the circle (the ring passes ABOVE her head, not through it). A sky of clear blue going to warm cream at the bottom: no pink and no lilac, those are Nova's. The one day-bright room beside the beach. The floor is one round cloud. Small clouds drift at the sides, two paper lanterns hang from nothing. Tobi's home.
- **Props to generate:** a cloud (one model, three sizes) · a paper lantern (the same model as Nova's) · a crescent moon swing · a small hot-air balloon · a kite.
- **By hand:** sky, moon and ring, the cloud floor, drifting far clouds, slow falling sparkles.
- **Baked light:** soft from everywhere, a little pink from below.
- **With the beat:** gentle but clear: the moon's ring turns one step per bar, lanterns sway and glow in turn, small stars rise from the cloud on the strong beat. **With the game:** in Slow Motion Moon the clouds drift only while the child moves slowly; a fast move makes them puff apart softly and come back.
- **Clarity:** the moon is pale and even, like the rooftop's sun. Nova's shoes are white, so the cloud floor is NOT white where she stands: it has a lilac shade and a soft darker ring under her feet.
- **Budget:** under 30,000 triangles, 1.5 MB.

---

## 4. THE BATCH LIST

**One row is one model to generate** (one piece, one picture). Unit of cost: **per model**; the price column is for the product manager. "Top 10" = the ten CHARACTERS AND THINGS that give the most for a child's eyes (a character with two pieces counts once). Kinds are those of `reduce.sh`. S = "+ STYLE for a piece" of part 2.0.

| # | Top 10 | Model | Picture or prompt | Kind | Credits per model | Used in |
|---|---|---|---|---|---|---|
| 0 | done | Rio head | his target picture | head | (spent) | rio pages, lane n52 |
| 1 | ★ 1 | New Nova head | `tools/n3d/newnova/NOVA-new-look.jpg` | head | | every New Nova page |
| 2 | ★ 1 | New Nova ponytail | prompt 2.1 | hair | | every New Nova page |
| 3 | ★ 2 | Klik head with aerial | 2.9 | friend | | Robot Parts, Nova's room |
| 4 | ★ 2 | Klik body | 2.9 | friend | | |
| 5 | ★ 2 | Klik arm with mitt | 2.9 | friend | | |
| 6 | ★ 2 | Klik leg with boot | 2.9 | friend | | |
| 7 | ★ 3 | Nalu | 2.10 | friend | | Wave, Wave Pass, beach |
| 8 | ★ 4 | Tali | 2.11 | friend | | Trick Mirror, stage |
| 9 | ★ 5 | Mog body | 2.3 | friend | | every room, arrival, Crew Battle |
| 10 | ★ 5 | Mog headphones | 2.3 | prop | | |
| 11 | ★ 6 | Pom | 2.4 | friend | | every room, arrival, Freeze |
| 12 | ★ 7 | Tobi | 2.12 | friend | | Slow Motion Moon, sky room |
| 13 | ★ 7 | Tobi's hat | 2.12 | prop | | |
| 14 | ★ 8 | Ice crystal cluster | "a cluster of five clear pale blue ice crystals of different heights, smooth flat faces" + S | prop | | ice cave (Freeze) |
| 15 | ★ 9 | Boombox | "a chunky toy boombox, lilac and yellow, two big round speakers, a handle, big buttons" + S | prop | | Nova's room, rooftop |
| 16 | ★ 10 | Rock arch | "a smooth rounded rock arch standing in shallow water, warm sandstone" + S | prop | | beach (its circle) |
| 17 | | Dottie | 2.13 | friend | | Crew Battle, stage |
| 18 | | Dottie's cap | 2.13 | prop | | |
| 19 | | Speaker tower | "a tall stage speaker tower of three stacked speaker boxes, dark blue with round cones" + S | prop | | Nova's room, stage |
| 20 | | Bean bag | "a big soft bean bag chair, warm cream yellow, with one star stitched on it" + S | prop | | Nova's room |
| 21 | | Floor lamp | "a floor lamp with a thin pale pole and a warm cream cone shade" + S | prop | | Nova's room |
| 22 | | Bookshelf with books | "a small wall shelf with a row of ten colourful books and a star shaped lamp" + S | prop | | Nova's room |
| 23 | | Plant | "a small plant with six big simple leaves in a cream pot" + S | prop | | Nova's room |
| 24 | | Mirror ball | "a small mirror ball with big square facets, hanging from a short cord" + S | prop | | Nova's room, stage |
| 25 | | Paper lantern | "a round paper lantern with a small tassel, warm yellow" + S | prop | | Nova's room, sky room |
| 26 | | Water tank on legs | "a small round wooden rooftop water tank on four metal legs with a pointed roof, warm brown and dusty purple" + S | prop | | rooftop |
| 27 | | Two crates | "two stacked wooden crates, one teal and one coral, soft rounded edges" + S | prop | | rooftop |
| 28 | | Roof vent | "a small rooftop air vent box with a round fan grille, light grey and teal" + S | prop | | rooftop |
| 29 | | Skateboard | "a toy skateboard with yellow wheels and a teal deck" + S | prop | | rooftop |
| 30 | | Pigeon | "a round friendly pigeon, grey and lilac, big round eyes, standing" + S | prop | | rooftop |
| 31 | | Bulb string with poles | "two short wooden poles with a string of eight round lamps between them" + S | prop | | rooftop |
| 32 | | Tall ice crystal | "one tall clear pale blue ice crystal with flat faces" + S | prop | | ice cave |
| 33 | | Icicle row | "a row of seven icicles of different lengths hanging from a strip of snow" + S | prop | | ice cave |
| 34 | | Frozen speaker | "a lilac speaker box inside a clear block of ice" + S | prop | | ice cave |
| 35 | | Snow bunny | "a small snow bunny made of two snowballs, two green leaf ears, two red berry eyes" + S | prop | | ice cave |
| 36 | | Ice arch | "a low arch of clear pale blue ice" + S | prop | | ice cave |
| 37 | | Palm tree | "a short toy palm tree with a curved trunk and six big simple leaves" + S | prop | | beach |
| 38 | | Surfboard | "a surfboard standing upright, coral red with one white stripe" + S (recoloured for the second) | prop | | beach |
| 39 | | Big shell | "a big spiral sea shell in cream and pink" + S | prop | | beach |
| 40 | | Sandcastle | "a small sandcastle with three round towers and a tiny flag" + S | prop | | beach |
| 41 | | Beach ball | "a beach ball with six stripes in coral, yellow, mint and white" + S | prop | | beach |
| 42 | | Ring of lamps | "a round stage truss ring standing upright with twelve round warm lamps on it" + S | prop | | stage (its circle) |
| 43 | | Stage lamp | "a stage spotlight on a short tripod stand, dark blue with a yellow lens" + S | prop | | stage |
| 44 | | Crowd barrier | "a short metal crowd barrier with rounded bars" + S | prop | | stage |
| 45 | | Crew flag | "a small triangular flag on a pole, plain orange" + S (recoloured teal) | prop | | stage |
| 46 | | Cloud | "a soft puffy toy cloud, white with a little lilac underneath" + S (three sizes) | prop | | sky room |
| 47 | | Moon swing | "a crescent moon shaped swing hanging on two ropes, pale gold" + S | prop | | sky room |
| 48 | | Hot-air balloon | "a small toy hot-air balloon, stripes in lilac, yellow and mint, a tiny basket" + S | prop | | sky room |
| 49 | | Kite | "a diamond shaped kite with a tail of three bows, coral and yellow" + S | prop | | sky room |
| 50 to 53 | | Frog, monkey, tiger, dragon | prompts 2.5 to 2.8 or our paintings | friend | | Magic |
| 54 | | Dragon wings | "a pair of small purple dragon wings" + S | prop | | Magic |
| (55) | | Rio hair, only if lane n52 asks | prompt 2.2 | hair | | rio pages |

**Count: 54 models** (row 0 is done and not counted): Nova 2, Klik 4, Nalu 1, Tali 1, Mog 2, Pom 1, Tobi 2, Dottie 2, animals 5, things 34. Plan a second try for each of the 13 character bodies and heads (Nova's head and hair, Klik's four, Nalu, Tali, Mog, Pom, Tobi, Dottie, and one spare): **about 67 runs**, plus about one in five of the 34 things again: **about 74 runs**. Each model also needs one target picture and one yes from the owner before it is generated. The Top 10 alone is 16 models: a better Nova, six friends, and the first thing of three rooms (a single thing goes into a room only on its lab page; a live room takes generated things only as a full set, risk 6).

---

## 5. THE BUILD ORDER after generation

Every job: new files only, its own branch `lane/nNN-name` from the newest main, push at least every 20 minutes, no force push. No job edits another lane's files. Shared files and who owns them: `live/engine.js` and `play.html` (nobody in these jobs), `live/mods/pals.js` (the friends' lane, n10), `live/mods/world.js` and `live/world/*` (WORLD jobs), the games' own add-ons (their lanes).

| Order | Code name | What | May touch | Tests |
|---|---|---|---|---|
| 1 | **ROOM-PHONE** (before any generation) | The owner opens c=room-lab on his phone: speed, heat, does the room read. Then the room goes behind `?room=new` on ONE real game page | one new key in one New Nova page json (with that lane's yes) | pictures a second on the real phone old room against new; whole test with the key on; Freeze cold, gold and the win party seen in the room |
| 2 | **KIT** | Split `mods/world.js` into a shared kit (painted light, props, lab) and one file per room; add `mods/friend.js` (loads a small friend as one mesh, gives it idle, beat, cheer; listens to the same events as the room friends) and page c=friend-lab | `live/mods/world.js`, `live/mods/friend.js`, `live/world/*`, `tools/n3d/world/*` | c=room-lab and c=world-lab look the same as before (stills compared); whole test passes |
| 3 | **BATCH** | Each arriving model: `reduce.sh`, c=world-lab, the checks of 2.0, one line in `batch/LOG.md` | `live/world/props/*`, `live/world/friends/*.glb`, `tools/n3d/world/batch/*` | report says FITS; stills at both sizes; no model enters a page without its log line |
| 4 | **KLIK** | The robot from his four parts (or by hand, version B) | `live/world/friends/klik.*` | 10 s film: light face blinks, one part moves at a time, he ticks to the beat; on the Robot Parts page he shows the part; 1 draw |
| 5 | **NOVA-HEAD** (starts only when lane n52 has written `claude/SKILL-generated-head-wrap.md`) | New Nova's generated head and ponytail by that method, on a new page c=nova-wrap | `tools/n3d/novawrap/*`, `puppet/nova-wrap.glb`, `live/nova-wrap.json`, `live/mods/novawrap.js` | the ten face ratios; film of blink, look, smile, talk; "same girl" 8 or more from a fresh judge; under 90,000 and 4 MB |
| 6 | **NALU-TALI** | The two friends with a few bones | `live/world/friends/nalu.*`, `tali.*` | film each; Wave page with the light running through Nalu; Trick Mirror page with Tali's four shapes |
| 7 | **ROOF** | Rio's rooftop | `live/world/rooms/roof.js`, its props, page c=room-roof, later one key in rio-up | stills both sizes; before and after with Rio; page cost under budget |
| 8 | **ICE** | The ice cave, wired to Freeze's own events | `live/world/rooms/ice.js`, page c=room-ice | the cave freezes at "Freeze!" and breathes at release, in a film; the flash law |
| 9 | **PALS-3D** | Generated Pom and Mog through `friend.js` on test pages; the friends' lane decides when they replace the drawn ones | `live/world/friends/pom.*`, `mog.*` | next to the drawn ones: children must know them again; Mog reads as cute, not angry |
| 10 | **TOBI, DOTTIE** | The tortoise; then the pup with a small copy of our skeleton | `live/world/friends/tobi.*`, `dottie.*`, `tools/n3d/world/dottie/*` | Tobi's glide; our move files play on Dottie without broken joints; lock and point read on a phone |
| 11 | **BEACH, STAGE, SKY** | The three other spaces, each with the game it belongs to | one file per room | as ROOF |
| 12 | **ANIMALS-3D** | Generated frog, monkey, tiger, dragon into the magic game | with the magic lane | c=t-magic robots; head in every kept picture |

For every job: a fresh helper judges as a child of 8, a mother and an art director of animated films; goal 8, at most 4 rounds, publish at 7, drop under 6.5. Every job ends with the page cost (`window.stats`) and says what was NOT tested.

---

## 6. RISKS AND LAWS

1. **Licences of generated models.** What the owner may do with a generated model depends on his plan at the generator: private or public models, commercial use or not, credit needed or not. **The owner must read his plan's terms before anything generated is sold or shown as a product.** Keep the log (`batch/LOG.md`): model, date, plan, source picture. The same check for the picture tool that makes the target pictures.
2. **No real people.** No prompt names a person, no photo of a person goes into a generator, no child's picture ever. Rio and Nova come from our own target pictures.
3. **No known characters.** No prompt names a film, game, studio, toy or artist, and the style words name a vinyl toy look, not a film look (the judge warned that "animated family film" pulls every result to one studio). Each friend has an "avoid" line for the human eye. The likeliest look-alikes, named by the judge, to watch for at the picture stage: a green one-eyed film monster (Mog always has two eyes and horns), a wise old film tortoise (Tobi has a woolly hat and no stick), a rapping dog in a beanie (Dottie has a flat cap and braces), a games console robot (Klik has a plain glass face), a film snowman (the ice cave has a snow bunny instead), the famous tiger cubs, frogs and monkeys of television (ours come from our own paintings). If a result reminds the owner or a judge of a known character, it is thrown away and the prompt is changed. Borrowed rigs keep their credit lines on the page (Spring Rig for Nova, Snow Rig for Rio).
4. **Phone speed.** Budgets of part 2.0, measured with `window.stats` on every page. Every model ships with its three levels. A real phone is the only proof; nothing here was measured on one.
5. **A pretty statue is a failure.** Every main character must still blink, look, smile, talk and dance after the new head is on: that is why our own rigged face is wrapped onto the generated shape and a generated face is never used raw. Every small friend must blink, make its sound and dance before it is shown.
6. **Two styles on one screen.** Generated models may look more real than the hand-built room or the drawn friends. Rule: a pair is always of one style; a room takes generated props only when all its big things are replaced together.
7. **The generator glues and guesses.** Arms that touch the body get glued on, fingers fuse, the back is invented. That is why every picture is an A pose with fingers apart and why front, side and back pictures are given where possible. Expect to throw away one of two.
8. **Too many friends.** Thirteen is the whole world, not one screen. A crowd steals the screen from the child and from Nova. Rule: at most two friends on a phone screen at once, one of them the friend of the game being played. A child meets a new friend only when the game with that friend's idea is played for the first time.
8b. **Flashing light.** The flash law of part 3.0 holds in every room and for every friend: no white, no more than about a fifth brighter on a beat, at most 3 quick changes a second.
9. **Children's rules stay:** nothing is sent, nothing negative, praise only what the camera saw, no prizes to lose, battles are friendly.
10. **Other lanes are building now** (n47 to n54). This plan takes nothing from them and gives them new files only. The rooms and friends reach the real games only through one key per page, with the page's lane saying yes.

---

## 7. JUDGE
Scores and what was fixed are in part 7 of `claude/REPORT-WORLD-2027-01-01.md`.
