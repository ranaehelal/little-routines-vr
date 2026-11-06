# Clean Up My Room — Project Plan

An educational VR experience that helps a child practise tidying their room step by step, guided by a friendly companion character.
It is a supportive training aid, not therapy or diagnosis.

**Two fixed design choices:**
- **Gameplay: Guided** — the companion gives the child one small mission at a time.
- **Support: Adaptive** — the level of help changes with how the child is doing, with no pressure and no punishment.

The first version is built as a real game that can be played from start to finish, not just a scene full of objects.

> **Note on technology:** the original plan targeted Unity and C#. This project uses **IWSDK**, the stack chosen for the hackathon, and it is already set up and running on Ubuntu with the IWER emulator in the browser. The design, gameplay and hint system are unchanged; the technical parts (sections 4–7) are translated to their IWSDK and TypeScript equivalents.

---

## Design Update (after testing and autism research)

Testing showed that fixed missions (toys, then books, then clothes) fight the child: if they pick up the T-shirt during the toys mission, the order breaks, and we should not block them. Autism research pointed the same way, so the flow below **replaces the fixed missions in section 1 and the "help after two mistakes" rule in section 3**.

| Research finding | What the game does |
| --- | --- |
| VR training helps autistic children most with daily living skills (meta-analysis of 33 studies, Karami et al., 2021) | Tidying a room is exactly that kind of skill |
| Choice inside a predictable routine raises engagement (Hunt, 2026; Ge et al., 2024) | The child picks **any** item; the game follows that item |
| Prompting before errors (most-to-least, or a short delay then a prompt) gives fewer errors than waiting for mistakes (Libby et al., 2008; Cengher et al., 2015) | Help comes **before** a mistake: a short wait, then an arrow |

**How it plays now:**
1. **Start:** the card says "Good morning!" with a Let's Start button.
2. **Playing:** the card hides, so the room stays clear. Help appears next to the item instead:
   - pick up any item → a small label above it says where it goes ("Put it in the toy box");
   - still holding it after **4 s** → an orange arrow bobs over the right place;
   - let go in the wrong place → it glides back calmly, "Almost!", and the arrow shows the way;
   - put away → a soft chime and a praise label over the place.
3. **Fading:** each success without the arrow makes the next wait 1 s longer (up to 8 s); a mistake makes it short again.
4. **End:** the card returns: "Amazing! We cleaned the whole room together!" with Play Again and Exit.
5. **Tidy by pointing:** letting go while the hand's ray points at the right place counts, so the child does not have to walk.

These studies are small (often 2 to 9 children). This is an educational game, not therapy.

---

## 1. Gameplay Flow (original plan)

### 01 — Welcome
The child opens the game and sees the room and the companion character.

> Good morning! Are you ready to clean your room?

A **Let's Start!** button appears. Pressing it starts the first mission.

Visual reference: [note.com](https://note.com/emiko_clean/n/n3457e56d2923)

### 02 — Introduce the mission
> Let's put the toys away first!

A small picture of the toy box appears, so the child knows what they are looking for.

Visual reference: [jaworwyrobydrewniane.pl](https://jaworwyrobydrewniane.pl/skrzynka-drewniana-otwarta-60x40x23cm-sosna-naturalna-dno-z-plyty-hdf-wariant)

### 03 — Find and grab
The child notices the toys on the floor and picks one up by hand using hand tracking.
They can pick up **any toy** — there is no required order.

Visual reference: [Tea Party Simulator — Steam](https://steamcommunity.com/app/363620/screenshots/)

### 04 — Place and receive feedback
The child puts the toy wherever they think it belongs.
- **Right place:** the toy goes into the box and the companion praises the child.
- **Wrong place:** a calm cue and a short explanation appear, and the item returns to where it was.

Visual reference: [mamaliuk.store](https://mamaliuk.store/yak-navchyty-dytynu-prybyraty-za-soboiu-ihrashky/)

### 05 — Next mission
Once the toys are put away:

> Great! Now let's put the books on the shelf.

A picture of the bookshelf appears.

Visual reference: [walmart.com](https://www.walmart.com/ip/17347615064)

### 06 — Final mission
> Now let's put the clothes in the wardrobe.

The child picks up the clothes and puts them in the wardrobe.

Visual reference: [roseindigo.com](https://roseindigo.com/blogs/blog-vetements-occasion-enfants/comment-bien-range-le-dressing-des-enfants)

### 07 — Completion
> Amazing! We cleaned the whole room together!

A **Room Cleaned!** message appears with two choices: **Play Again** or **Exit**.

**The idea:** the task is split into 3 small stages, each with a clear goal and a picture. The child is free to choose the order of items within a stage, but the companion is the one who moves them on to the next stage.

---

## 2. Items and Game Rules

We start with 6 items and 3 storage places.

| Object          | Destination |
| --------------- | ----------- |
| Teddy Bear      | Toy Box     |
| Building Blocks | Toy Box     |
| Story Book      | Bookshelf   |
| Notebook        | Bookshelf   |
| T-Shirt         | Wardrobe    |
| Trousers        | Wardrobe    |

**Design note:** each item has exactly one correct place in the game. This is a deliberate simplification for the MVP, not a claim about how every home or every child should organise things.

---

## 3. Adaptive Hint System

This is a key part of the project, and it is implemented simply, **without any AI model**.

| Level | Name | What happens |
| --- | --- | --- |
| **Level 1** | Independent | No hint. The child picks an item and puts it in the right place; the game gives positive feedback only. |
| **Level 2** | Visual Hint | After a wrong placement, a visual hint appears, e.g. a picture of the Teddy Bear next to the Toy Box. |
| **Level 3** | Guided Help | After a second mistake, or when the child presses Help, an arrow or highlight shows the correct place. |

Once the child succeeds, the next step starts without assuming they still need the same level of help.

**Important rules:**
- No timer.
- No points deducted.
- No harsh error sound.
- The Help button is available at any time.
- The child can pause or leave the experience at any time.

---

## 4. Project Structure in IWSDK

### From Unity to IWSDK

| In Unity | In IWSDK |
| --- | --- |
| `RoomScene` | The scene file: [public/scenes/main.iwsdk.scene.json](public/scenes/main.iwsdk.scene.json) |
| `OVRCameraRig`, `HandTracking`, `InteractionManager` | **Already in place.** Enabled in [iwsdk.config.json](iwsdk.config.json) via `handTracking: true` and `grabbing: true` |
| Room geometry (primitives or assets) | Shapes built in code in `src/scene-assets/`, or ready-made GLB models registered in [src/assets.ts](src/assets.ts) |
| `Rigidbody` and `Collider` | Not needed. Grabbing comes from a built-in component (`OneHandGrabbable` or `DistanceGrabbable`) |
| Trigger collider (drop zone) | At the moment the child releases an item, check whether it is inside a drop zone |
| `MonoBehaviour` (C#) | A **Component** holds the data and a **System** holds the logic (TypeScript) |
| Unity UI | UIKitML panels in `public/ui/` |
| `Debug.Log` | The browser console, or a message on a panel |

**Caveat:** IWSDK panels cannot render Arabic text (no Arabic glyphs in the bundled fonts and no right-to-left support), so the companion's lines and the buttons are in **English**, matching the plan. If Arabic is needed later, it can be added as images.

### Scene layout

Same organisation as the original plan, except that XR and the managers are not objects in the scene:

```
main.iwsdk.scene.json
│
├── Environment
│   ├── Floor
│   ├── Walls
│   ├── Bed
│   ├── Desk
│   ├── ToyBox      (+ drop zone)
│   ├── Bookshelf   (+ drop zone)
│   └── Wardrobe    (+ drop zone)
│
├── InteractiveObjects
│   ├── TeddyBear
│   ├── BuildingBlocks
│   ├── StoryBook
│   ├── Notebook
│   ├── TShirt
│   └── Trousers
│
├── Characters
│   └── Companion   (the robot that ships with the starter could be a first version)
│
└── UI
    ├── WelcomePanel
    ├── MissionPanel
    ├── HintPanel
    ├── HelpButton
    └── CompletionPanel
```

- **XR** (camera, hands, grabbing) is handled by IWSDK itself.
- The **managers** become Systems registered in [src/index.ts](src/index.ts).

**Note:** the plan puts the toys on the floor while the child is standing. In the emulator it is awkward to bend down and pick things off the floor, so items will be placed **close to the child and within easy reach** — on the floor next to them or on low surfaces. Whether locomotion stays enabled is decided in Phase 1.

---

## 5. The Key Interaction Point

Every item must be grabbable, and every storage place needs a drop zone.

**Teddy Bear:**
- A grab component (`OneHandGrabbable` or `DistanceGrabbable` — chosen in Phase 2 after testing)
- A `RoomItem` component with its data

**Toy Box:**
- A `Destination` component with its name
- A drop zone **slightly larger** than the box itself, so the child doesn't need precise hand movement

**Flow:**
1. The child grabs the Teddy Bear.
2. Moves it towards the Toy Box.
3. **Releases it.** The check happens only here, so an item that merely passes through a zone while still held does not count.
4. Check: was it released inside a drop zone, and is that its correct place?
5. **If correct:** lock the item inside the box and remove its grab component so it can't be picked up again.
6. **If wrong:** return it calmly to its original spot and show a hint.

---

## 6. Code Breakdown

No complex architecture is needed.

| Original plan (C#) | In IWSDK | Responsibility |
| --- | --- | --- |
| `RoomItem` | `RoomItem` component | The item's data: its correct place, its original position, and whether it has been placed |
| `Destination` | `Destination` component | The storage place's name and the point where items are placed |
| `GameManager` + `MissionManager` | `MissionSystem` | Track progress, move between missions, show the completion screen |
| `TryPlaceItem` | `PlacementSystem` | Check correct vs wrong at the moment of release |
| `HintManager` | `HintSystem` | Choose and show the level of help |

Rough shape of the component (written for real in Phase 3):

```ts
// src/room-item.ts (sketch)
import { createComponent, Types } from '@iwsdk/core';

export const Destinations = {
  ToyBox: 'ToyBox',
  Bookshelf: 'Bookshelf',
  Wardrobe: 'Wardrobe',
} as const;

export const RoomItem = createComponent('RoomItem', {
  correctDestination: { type: Types.Enum, enum: Destinations, default: Destinations.ToyBox },
  isPlaced: { type: Types.Boolean, default: false },
});
```

The release logic: when an item stops being held (loses `Grabbed`), the `PlacementSystem` finds which `Destination` it is closest to and compares it with the item's correct place.

---

## 7. Step-by-Step Implementation

Each phase must work and be tested in the emulator before the next one starts.

### Phase 0 — Setup ✅
- [x] IWSDK project, with the `npm install` hang fixed
- [x] IWER emulator running in Chrome
- [x] Hand mode and grabbing tested
- [x] Run button in WebStorm

### Phase 1 — Basic Environment ✅
- [x] 1. Remove the starter scene (cubes and labels; keep the robot until we decide whether it becomes the companion)
- [x] 2. A simple room: floor, walls, bed, desk
- [x] 3. Toy Box, Bookshelf and Wardrobe

  Decision: locomotion is **on** (`iwsdk.config.json`), with the room floor marked walkable (`LocomotionEnvironment` on the room shell). The child starts on the rug and can walk up to things to see them closer.

### Phase 2 — Interactive Objects ✅
- [x] 4. The six items (placeholder models from Poly Pizza in `public/models/`)
- [x] 5. Make them grabbable (choose the grab style)
- [x] 6. Test grabbing, moving and releasing in the emulator

  Decision: `DistanceGrabbable` (ray grab with the trigger or a pinch), so the child doesn't need to bend down to the floor.

### Phase 3 — Placement System ✅
- [x] 7. Components: `RoomItem` and `Destination` ([src/tidy/room-item.ts](src/tidy/room-item.ts))
- [x] 8. A drop zone for each storage place (the piece's size plus 45 cm around it)
- [x] 9. `PlacementSystem`: the check at the moment of release ([src/tidy/](src/tidy/))
- [x] 10. Test the correct and the wrong case

  When an item is put away correctly, it swaps to its tidy version (e.g. `trousers` → `folded-trousers` and `t-shirt` → `folded-t-shirt` on the wardrobe shelf).

### Phase 4 — Gameplay ✅
- [x] 11. Welcome panel and the Let's Start button ([public/ui/mission.uikitml](public/ui/mission.uikitml), a card beside the robot)
- [x] 12. `MissionSystem`: toys, then books, then clothes ([src/mission/](src/mission/))
- [x] 13. Transitions between missions and the companion's lines (praise after each item, next mission 2 s later)
- [x] 14. Completion screen with Play Again and Exit

### Phase 5 — Adaptive Support
- [x] 15. Feedback UI (a label over the item and the place, a soft chime, a calm "Almost!" when it goes back)
- [x] 16. Help before mistakes (label when picked up, arrow after a short wait or right after a mistake; the wait grows with each unprompted success)
- [x] 17. ~~Help button~~ replaced by help that appears by itself next to the item (see Design Update)
- [ ] 18. Sound and lighting settings (plus reduced motion)
- [ ] 19. The companion character

### Phase 6 — Final Testing
- [ ] 20. Play through the game from start to finish
- [ ] 21. Test hand tracking in the emulator (and on a real Quest if one becomes available)
- [ ] 22. Check that instructions are clear and interactions are easy
- [ ] 23. Record the demo video

---

## 8. First Milestone

Don't start all phases at once. The first version to reach:

### Milestone 1 — Teddy Bear → Toy Box
1. The child sees the teddy bear and the toy box.
2. Picks up the teddy bear by hand.
3. Moves it towards the box.
4. Releases it inside the box.
5. The game accepts the item and shows feedback.
6. If it was put in the wrong place, it returns to its spot and a hint appears.

Once this works, the same system is reused for the other items instead of writing new logic for each one.

**About the development machine:** development happens on Ubuntu without a Quest. So the game logic is kept separate from the grab input, and everything is tested first with the mouse in the IWER emulator. The emulator is very useful for development, but it is not a full substitute for testing on a real headset if one becomes available.

**Way of working:** step by step. Finish one feature, test it, then move on to the next.
