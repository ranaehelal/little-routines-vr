/** Remembers where an item started, and glides it back there. */

import { Object3D, Quaternion, Vector3 } from '@iwsdk/core';

const SECONDS = 0.6;

export class GoHome {
  private home = new Vector3();
  private homeTurn = new Quaternion();
  private from = new Vector3();
  private fromTurn = new Quaternion();
  private progress = -1; // 0..1 while gliding, -1 when still

  constructor(private object: Object3D) {
    this.home.copy(object.position);
    this.homeTurn.copy(object.quaternion);
  }

  start(): void {
    this.from.copy(this.object.position);
    this.fromTurn.copy(this.object.quaternion);
    this.progress = 0;
  }

  stop(): void {
    this.progress = -1;
  }

  /** Make where the item is now its new home (after it is scattered). */
  rememberHere(): void {
    this.progress = -1;
    this.home.copy(this.object.position);
    this.homeTurn.copy(this.object.quaternion);
  }

  /** Jump straight home (for Play Again). */
  snap(): void {
    this.progress = -1;
    this.object.position.copy(this.home);
    this.object.quaternion.copy(this.homeTurn);
  }

  /** Move a little closer to home; called every frame. */
  step(delta: number): void {
    if (this.progress < 0) return;
    this.progress = Math.min(1, this.progress + delta / SECONDS);
    const smooth = this.progress * this.progress * (3 - 2 * this.progress); // slow start, slow end
    this.object.position.lerpVectors(this.from, this.home, smooth);
    this.object.quaternion.slerpQuaternions(this.fromTurn, this.homeTurn, smooth);
    if (this.progress === 1) this.progress = -1;
  }
}
