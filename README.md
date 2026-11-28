# Little Routines VR

**A gentle, guided VR game where children practise everyday routines — first tidy a bedroom, then wash their hands — one small step at a time.**

Built with Meta's [Immersive Web SDK (IWSDK)](https://iwsdk.dev/) — WebXR, Three.js and TypeScript. It runs with hand tracking in VR or with mouse and keyboard in the browser-based XR emulator. It is an educational practice aid, **not therapy or diagnosis**. See [PLAN.md](PLAN.md) for the research behind the design.

## What the child does

1. **Tidy the room.** Six objects (teddy bear, building blocks, story book, notebook, T-shirt and trousers) are scattered around a child's bedroom. The child may pick up **any** item in **any** order:
   - a small label above the item says where it goes;
   - after a short wait, an orange arrow points to the right place — **help comes before a mistake**;
   - a wrong drop glides back calmly with a soft "Almost!" and the arrow shows the way;
   - a correct drop plays a chime and praise, and clothes swap to their folded versions in the wardrobe.
2. **Wash hands.** After the room is tidy, the child moves to a bathroom and follows a five-step visual schedule: tap on → soap → rub hands under the water (5 seconds) → tap off → dry with a towel. Voice lines, labels, the arrow, running water, soap and towel effects all follow the same pattern.

The flow is: **welcome card → tidying → "Room all tidy!" → handwashing → "All done!"** with *Play Again* (new random mess) and *Exit*. The card hides while the child is busy; help appears next to the object instead.

### Adaptive help, no pressure

- No timer, no points lost, no harsh error sounds; the child can stop at any time.
- The wait before the arrow grows by one second after each success without help (4 s up to 8 s) and resets after a mistake — support fades as the child manages.
- If nothing has been picked up for a few seconds, the arrow suggests one of the nearest loose items.
- Releasing while the hand's ray points at the right place also counts, so the child does not have to walk over to storage.
- Prompts and buttons are in **English**: the IWSDK UI font has no Arabic glyphs or right-to-left support at present.

## Run it locally

Requirements: **Node 22.12.0** (see [`.nvmrc`](.nvmrc)) and npm.

In PyCharm, open the project root folder, then run these in the built-in Terminal (or the npm tool window):

```sh
npm install
npm run dev
```

`npm run dev` starts the CLI-managed Vite server **and** a managed Chromium window with a Runtime / Editor toggle: Runtime is the playable experience, Editor is the visual scene composer. Check readiness with `npx @iwsdk/cli dev status` (wait for `browserCommandReady: true`) before using browser-backed CLI commands.

> This is not a plain Vite app: `iwsdk.config.json` is the project authority and the dev server is CLI-managed. Do not replace `npm run dev` with bare `vite`.

In the managed browser, click **Enter XR** to play in the emulated Meta Quest 3. In IWER Play mode, the mouse acts as the controller trigger/select, right-click as grip/squeeze, and W/A/S/D move the emulated headset; mouse canvas input also works outside VR. See [Testing Experience](https://iwsdk.dev/guides/02-testing-experience.html) and [IWER controls](https://iwsdk.dev/guides/02-testing-experience.html#iwer-controls).

Useful scripts:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Managed dev server + browser (default workflow) |
| `npm run typecheck` | TypeScript check — run this before testing; type errors can silently stop systems initialising |
| `npm run build` / `npm run preview` | Production build in `dist/` / preview it |
| `npm run dev:status`, `npm run dev:down` | Inspect or stop the managed dev server |
| `npm run voice` | Regenerate companion voice lines from `scripts/voice-lines.txt` (needs `edge-tts`; first run installs it in `scripts/.tts-venv`) |

## Under the hood

A few terms, in plain language:

- **XR** is an immersive session — here, a WebXR VR session with tracked head and hands.
- **IWER** (Immersive Web Emulator Runtime) is a browser-based XR emulator, so the game can be developed without a headset. The configured device is a Meta Quest 3.
- **ECS** (entity-component system) is the data model: components hold small pieces of data, entities carry them, and systems contain the per-frame behaviour. See [IWSDK's ECS 101](https://iwsdk.dev/concepts/ecs).

`iwsdk.config.json` selects the scene, asset/component modules, VR mode, hand tracking, grabbing, locomotion and spatial UI. The scene is composed in `public/scenes/main.iwsdk.scene.json` (IDs and placement only); geometry is built in TypeScript and registered in the asset manifest. Application logic lives in explicit systems registered in `src/index.ts`.

| Path | What lives there |
| --- | --- |
| `src/index.ts` | `World.create()` + system registration |
| `src/mission/` | Game flow, welcome/progress/completion cards |
| `src/tidy/` | Grabbable items, drop zones, placement checks, random scatter |
| `src/guide/` | Adaptive labels, fading arrow hints, praise and "Almost!" |
| `src/bathroom/` | The five handwashing steps and hand effects |
| `src/voice/` | Queue that plays voice lines and effects one at a time |
| `src/scene-assets/` | Procedural room and hint-arrow models |
| `src/assets.ts`, `src/components.ts` | Shared runtime/editor asset and component catalogues |
| `public/scenes/`, `public/ui/` | Scene composition and UIKitML panels |
| `public/models/`, `public/audio/` | GLB models and generated voice/sound effects |

Component and asset conventions, editor rules and verification steps are documented in [AGENTS.md](AGENTS.md) and the scoped `AGENTS.md` files next to the code.

## Assets and credits

Placeholder and generated models, their authors and licences are listed in [`public/models/CREDITS.md`](public/models/CREDITS.md), along with the sources of the sound effects. Voice files in `public/audio/voice/` are generated with Microsoft Edge's "Ana" voice at a slower rate for children.

## Project status and next steps

The tidy-room game and the handwashing stage are implemented. [PLAN.md](PLAN.md) tracks completed and remaining phases (sound/light settings, companion polish, final headset testing); [IDEAS.md](IDEAS.md) collects possible next routines and improvements. Development is currently verified in the browser emulator; a physical Quest pass is still outstanding.
