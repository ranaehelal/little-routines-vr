# Ideas for Growing the Game

Everything we could add next, grouped by type. Each idea has:
- an **effort**: S = half a day, M = 1–2 days, L = 3+ days;
- a **score**: which judging criteria it helps (Innovation, Experience, Technical, Polish).

The four criteria are weighted equally.

> Deadline: about **12 days** left. See "Suggested order" at the end.

---

## 1. The companion (no 3D skills needed)

A new robot model is hard right now. These options need **no modelling**:

| Idea | Effort | Score | Notes |
| --- | --- | --- | --- |
| **Bring the current robot to life with code** | S | Polish, Experience | It bobs gently while idle, turns to look at the item the child holds, does a little happy hop when an item is put away, and nods at the end. Movement only, so no new model is needed. |
| **Build a cute companion from simple shapes in code** | M | Polish | Like we built the furniture: a round body, a big screen face with two eyes and a smile, small arms and an antenna. It uses the room's colours, so it matches the room. |
| **The voice comes from the robot** | S | Technical, Polish | Use positional (spatial) audio, so the voice sounds like it comes from the robot's position. This uses a Meta headset feature. |
| **The robot's face shows feelings** | M | Experience | Happy eyes after success, curious eyes while waiting, calm eyes after "Almost!". Needs the code-built robot from the row above. |

---

## 2. Hands-first (judges ask for this a lot)

| Idea | Effort | Score | Notes |
| --- | --- | --- | --- |
| **Grab by pinching with hand tracking** | S | Innovation, Technical | Already supported (pinch = grab). Test it in hand mode and tune it. |
| **Poke the card buttons with a finger** | S | Experience | Let's Start / Play Again by touching, not only by ray. |
| **A short "how to grab" tutorial on the first item** | M | Experience | The robot shows a pinch: "Pinch your fingers like this!" Judges look for clear onboarding. |
| **Seated mode** | S | Experience | All items reachable without standing or walking; a "Sit / Stand" choice on the welcome card. Good for children who get tired, or use a wheelchair. |
| **Thumbs-up to the robot** | M | Innovation | The child gives a thumbs-up and the robot gives one back. A fun reward that uses hand tracking. |

---

## 3. Coming back again (judges call it "repeat usage" / "habit")

| Idea | Effort | Score | Notes |
| --- | --- | --- | --- |
| ~~Items in different spots every game~~ | — | — | **Done.** |
| **Levels: 3 → 6 → 9 items** | M | Experience | The first time is easy, then it grows. A gentle difficulty step is good for autistic children. |
| **Sticker book** | M | Experience, Polish | Every cleaned room earns a sticker (star, sun, rainbow…), and the child sees their collection on the welcome card. |
| **Daily routine** | L | Innovation, Experience | "Morning routine: tidy room → wash hands → get dressed." The tasks play one after another, like a real day. Needs more tasks (section 4). |
| **First / Then board** | S | Experience | "First tidy up, then play with the robot." A well-known autism support. After tidying, a short fun moment, like the robot dancing or bubbles. |

---

## 4. New tasks (the game becomes "Little Routines")

Each task reuses what we built: grabbing, voice, label, arrow, praise.

| Task | Effort | Score | How it plays |
| --- | --- | --- | --- |
| **Wash my hands** (bathroom) | L | Innovation, Experience | Steps in order: tap on → soap → hands under water (5 s) → tap off → towel. A classic visual-schedule skill. |
| **Get dressed** | M | Experience | Pick clothes from the wardrobe and put them on a doll or mannequin: shirt, trousers, socks. Reuses the wardrobe and clothes. |
| **Pack my school bag** | M | Experience | The first idea from the start of the project: pencil case, books and water bottle into the bag. |
| **Water the plant / feed the pet** | S–M | Polish | Small, calm tasks. The plant is already in the room. |
| **Sort the laundry by colour** | M | Experience | Light clothes in one basket, dark clothes in the other. Teaches sorting. |
| ~~Brush my teeth~~ | — | — | Too hard to do well without a headset (hand near the mouth, scrubbing motion). Skip for now. |

---

## 5. For parents and therapists (shows the design is serious)

| Idea | Effort | Score | Notes |
| --- | --- | --- | --- |
| **Settings panel** | M | Experience | This is step 18 in PLAN.md. It sets: the wait before the arrow (3 / 4 / 6 s), voice on/off, volume, reduced motion (no bobbing arrow, no sparkles), and the number of items. |
| **End-of-game summary** | M | Experience, Innovation | How long it took, how many items were done alone, and how many needed the arrow. Gives parents simple data with no AI. Saved in the browser. |
| **Calm mode** | S | Experience | Softer light, no chime, slower voice. For children who are sensitive to sound and light. |
| **Arabic voice** | S | Innovation | The panels can't draw Arabic letters, but **sound can be any language**. Add Arabic voice lines with `npm run voice` and an Arabic voice, so local families can use it. |
| **Choose the voice** | S | Experience | A child's voice (Ana), a woman's voice (Jenny), or a man's voice. |

---

## 6. Using Meta headset features (Innovation)

| Idea | Effort | Score | Notes |
| --- | --- | --- | --- |
| **Mixed reality: practise in your own room** | L | Innovation | With passthrough, the toys appear on the child's **real** floor, and the toy box sits on the real floor too. This is the strongest "wow" for judges, but **risky**: we can't test it without a headset. |
| **Spatial audio** | S | Technical | See section 1: the voice comes from the robot. |
| **Content inside the field of view** | S | Technical | Make sure the labels and arrow are always comfortably in view, never at the edge. |

---

## 7. Polish (UI, sound, art)

| Idea | Effort | Score | Notes |
| --- | --- | --- | --- |
| **Soft sound effects** | S | Polish | A gentle "pop" when picked up, a soft "thump" when put away, a calm sparkle at the end. |
| **Quiet background music** (can be turned off) | S | Polish | A slow, gentle loop. |
| **Small sparkle when an item is put away** | S | Polish | Turned off in reduced motion. |
| **One art style** | M | Polish | Replace the last Poly Pizza models (teddy, book, notebook) with Meshy ones, so everything matches. |
| **The new card design** (paper colour, one calm colour) | S | Polish | The mock-up we made earlier: no all-caps, one colour. |

---

## 8. Technical health

| Idea | Effort | Score | Notes |
| --- | --- | --- | --- |
| **Smaller models** | S | Technical | `public/models` is about 13 MB. Shrinking the textures more (or KTX2) helps load fast and keeps 60 fps on Quest. |
| **Frame-rate check** | S | Technical | Measure fps in the emulator and remove anything heavy. |
| **Test on a real Quest** | ? | Technical | Borrow one if possible, even for one hour: university lab, friend, Meta community. The judges play it on a Quest. |

---

## 9. The submission (Polish: "text, images, video")

| Idea | Effort | Notes |
| --- | --- | --- |
| **Demo video, 1–2 min** | M | Start with the story: why daily routines, and why this design (the research). Then real gameplay: pick up, label, arrow, "Almost!", praise, Play Again. No AI-generated video (the rules say so). |
| **Devpost text** | S | Problem → idea → how it helps (the research) → how it's built → what's next (Little Routines). |
| **Thumbnail, 3:2** | S | The messy room with the arrow and a label. |
| **Screenshots** | S | Label over an item, arrow, praise, end card. |

---

## Suggested order (12 days)

| Days | What | Why |
| --- | --- | --- |
| 1 | Robot comes to life with code + voice from the robot | Polish + Meta audio, no 3D work |
| 2 | Hands: pinch, poke, short tutorial | "Hands-first" is in every criterion |
| 3 | Settings panel + calm mode + reduced motion | Shows the design really serves these children |
| 4 | Sound effects + small sparkle + new card design | Polish |
| 5–8 | **Wash my hands** (bathroom) | Turns it into "Little Routines" and strengthens the story |
| 9 | Levels or sticker book (pick one) | Repeat usage |
| 10 | Smaller models + fps check | Technical |
| 11 | Video + Devpost text + thumbnail | Presentation counts as much as code |
| 12 | Spare day | Fixes |

**If time gets short:** drop the bathroom first. The room alone is a complete game. Never drop the video.
