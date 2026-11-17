/**
 * Every short sound in the game goes through here, one at a time, so two
 * sounds never play together: the companion's lines (public/audio/voice/,
 * made with `npm run voice`) and sound effects ("sfx/..." in public/audio/sfx/).
 * Only the running water plays on its own, and it goes quiet while we speak.
 */

import { AudioUtils, createSystem, type Entity } from '@iwsdk/core';

const LOAD_TIMEOUT = 3; // seconds to wait for a line to start before skipping it
const GAP = 0.25; // seconds of quiet between two lines

export class VoiceSystem extends createSystem({}) {
  private queue: string[] = [];
  private current?: Entity;
  private started = false;
  private waited = 0;

  /** Say these lines in order, cutting off anything still being said. */
  say(...lines: string[]): void {
    this.quiet();
    this.queue.push(...lines);
  }

  /** Say these lines after whatever is being said now. */
  sayNext(...lines: string[]): void {
    this.queue.push(...lines);
  }

  /** Is a line or sound playing (or waiting) right now? */
  isBusy(): boolean {
    return this.current !== undefined || this.queue.length > 0;
  }

  quiet(): void {
    if (this.current?.active) AudioUtils.stop(this.current);
    this.current = undefined;
    this.queue.length = 0;
  }

  update(delta: number): void {
    if (this.current) {
      // Wait while the line loads and plays, then a short gap
      if (this.current.active && AudioUtils.isPlaying(this.current)) {
        this.started = true;
        this.waited = 0;
        return;
      }
      this.waited += delta;
      if (!this.started && this.waited < LOAD_TIMEOUT) return;
      if (this.started && this.waited < GAP) return;
      this.current = undefined;
    }
    const next = this.queue.shift();
    if (!next) return;
    this.current = AudioUtils.createOneShot(this.world, `${import.meta.env.BASE_URL}audio/${pathOf(next)}.mp3`);
    this.started = false;
    this.waited = 0;
  }
}

/** "welcome" -> voice/welcome, "sfx/chime" stays as it is. */
function pathOf(name: string): string {
  return name.includes('/') ? name : `voice/${name}`;
}
