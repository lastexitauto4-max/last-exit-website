# Last Exit — Google Flow video prompts

Site eke scroll scenes 6k thiyenawa. Eka eka scene ekata video ekak. Scroll karaddi video eka forward/backward play wenawa, e nisa **video eke cut ekak thiyenna ba, camera eka slow & steady wenna ona.**

| File name (videos/) | Scene | Site text |
|---|---|---|
| `01-wash.mp4` | Mud → pressure wash → clean | SCROLL TO / WASH IT. |
| `02-foam.mp4` | Snow foam cannon | DROWN IT / IN FOAM. |
| `03-correction.mp4` | Macro swirl marks → polished mirror | LOOK CLOSER → SWIRLS OUT. GLASS ON. |
| `04-ceramic.mp4` | Water beading on ceramic | WATER / FEARS IT. |
| `05-interior.mp4` | Interior steam detail | INSIDE / TOO. |
| `06-reveal.mp4` | Car drives out, final reveal | KEYS BACK. / JAW DROPS. |

---

## Rules for every clip (meka hama prompt ekatama apply wenawa)

- **16:9 landscape**, longest duration (8s). Mobile walath site eka centre crop karanawa, e nisa car eka frame eke **madde** thiyanna.
- **Single continuous shot, no cuts, no transitions.**
- Camera: locked-off, or a very slow dolly/orbit. No handheld shake.
- **No text, no logos, no number plates, no people's faces.**
- Dark studio, mostly black, with subtle **yellow (#FFE11A) and green (#2BDC2B)** accent light — Last Exit brand colours.
- Same car in every clip. Hari consistency ekata **Step 0** karanna.

---

## Step 0 — Hero car image (Flow eke image generate karanna, ingredient/reference widihata use karanna)

```
Photorealistic studio photograph of a glossy black modern luxury SUV, unbadged, no logos, no number plate, front three-quarter view, centered in frame, parked in a dark minimalist detailing studio with polished dark concrete floor, long linear LED ceiling light strips reflecting on the paint, very subtle yellow and green neon accent lights on the back wall, deep black shadows, cinematic, 16:9, ultra sharp, high dynamic range.
```

Meken **muddy version** ekakuth hadanna (Scene 1 start frame ekata):

```
The exact same black luxury SUV, same angle, same studio and lighting, but the entire car is covered in thick dried brown mud and dust, mud splatter on the wheels, doors and lower body, windows dirty and dusty. Photorealistic, 16:9.
```

---

## 01-wash.mp4 — "SCROLL TO WASH IT"

**Flow mode:** Frames to Video → Start frame = muddy image, End frame = clean hero image.

```
Locked-off cinematic shot of a mud-covered black luxury SUV in a dark detailing studio. A powerful vertical sheet of high-pressure water sweeps slowly across the car from left to right, blasting the mud away and revealing deep glossy mirror-black paint underneath. Water spray mist glows under the LED ceiling strips, droplets sparkle, muddy water runs onto the dark concrete floor. By the end the whole car is spotless and wet-gloss black. Static camera, no cuts, slow and smooth, photorealistic, moody, subtle yellow and green accent light in the background, no people, no text.
```

## 02-foam.mp4 — "DROWN IT IN FOAM"

**Flow mode:** Ingredients/Image to Video → hero image.

```
Slow cinematic orbit around a glossy black luxury SUV in a dark detailing studio as thick white snow foam pours down over the roof and slowly blankets the entire car until it is completely covered in dense, glowing white foam. Foam drips slowly down the doors and wheels. Backlit by LED strips so the foam glows, faint yellow and green rim light. Very slow smooth camera move, single continuous shot, no cuts, no people, no text, photorealistic, high detail.
```

## 03-correction.mp4 — "LOOK CLOSER / SWIRLS OUT, GLASS ON"

```
Extreme macro close-up of black car paint under a single bright point light. At the start the paint is covered in fine circular swirl marks and spider-web scratches that glow around the light reflection. A soft orange polishing pad on a dual-action polisher slowly glides across the frame from left to right, and wherever it passes the swirls disappear, leaving a flawless, deep, liquid mirror-black reflection of the point light. Shallow depth of field, slow motion, locked-off camera, single continuous shot, no cuts, no hands visible except the pad, photorealistic, dark moody lighting.
```

> Tip: half wela polisher eka pass wenawa — video eke mula part eka "Look closer", awasana part eka "Swirls out" text ekata match wenawa.

## 04-ceramic.mp4 — "WATER FEARS IT"

```
Super slow motion macro shot of a glossy black ceramic-coated car hood. Water is poured onto the surface and instantly forms perfect round beads that roll and slide off the paint, leaving it dry and mirror-like. Each droplet reflects a thin line of LED light, with faint yellow and green reflections. Very shallow depth of field, dark background, slow gentle camera push-in, single continuous shot, no cuts, no text, photorealistic, high detail.
```

## 05-interior.mp4 — "INSIDE TOO"

```
Slow cinematic dolly shot gliding through the interior of a luxury SUV, from the rear seats toward the dashboard. Black leather seats, clean carpets, soft ambient interior lighting. A gentle cloud of white steam drifts across the seats as if from a steam cleaner, catching the light, then clears to reveal a spotless showroom-clean cabin. Dark moody lighting with subtle green ambient strip light, smooth steady motion, single continuous shot, no cuts, no people, no text, no screens with text, photorealistic.
```

## 06-reveal.mp4 — "KEYS BACK. JAW DROPS."

```
Cinematic low-angle front three-quarter shot: a spotless glossy black luxury SUV slowly rolls forward out of a dark detailing studio through an open roller door into warm golden evening light, headlights switching on as it moves. Reflections of the studio LED strips glide across the perfect paint, a subtle yellow and green neon glow behind it inside the studio. Camera slowly tracks backward in front of the car, smooth and steady, single continuous shot, no cuts, no people visible, no number plate, no text, photorealistic, epic and premium.
```

---

## Video eka site ekata danna widiha

1. Flow eken download karanna (1080p thiyenawanam eka).
2. Terminal eke:

```bash
bash tools/prepare-videos.sh ~/Downloads/<flow-file>.mp4 01-wash
```

   (Name eka scene ekata anuwa `02-foam`, `03-correction`, … wenas karanna.) Meka `videos/` folder eke placeholder eka replace karanawa, every frame keyframe karala — scroll scrub eka smooth wenne meka nisa.
3. Page eka refresh karanna.

Scene ekak digu/ketiyi kiyala hithunoth `index.html` eke `data-len="4"` wenas karanna (screen heights gaana). Text eka penena time eka `data-in` / `data-out` (0 → 1).
