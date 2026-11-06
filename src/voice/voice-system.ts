/**
 * The companion's voice. Plays the recorded lines in public/audio/voice/
 * one after another, so they never talk over each other.
 * Make or change the recordings with `npm run voice` (scripts/voice-lines.txt).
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
    this.current = AudioUtils.createOneShot(this.world, `${import.meta.env.BASE_URL}audio/voice/${next}.mp3`);
    this.started = false;
    this.waited = 0;
  }
}
