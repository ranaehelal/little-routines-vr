/**
 * DEV ONLY shortcuts for testing, on the keyboard:
 * - "P": put every item away at once (then press Let's go! for the bathroom);
 * - "B" (bathroom): skip everything and start washing hands straight away.
 * Only runs in `npm run dev`, never in the built game. Delete this file (and
 * its line in index.ts) when it is no longer needed.
 */

import { createSystem } from '@iwsdk/core';
import { MissionSystem } from '../mission/mission-system.js';
import { PlacementSystem } from '../tidy/placement-system.js';

export class SkipRoomSystem extends createSystem({}) {
  init(): void {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === 'p') this.world.getSystem(PlacementSystem)?.putAllAway();
      if (key === 'b') this.world.getSystem(MissionSystem)?.devJumpToWashing();
    };
    window.addEventListener('keydown', onKey);
    this.cleanupFuncs.push(() => window.removeEventListener('keydown', onKey));
  }
}
