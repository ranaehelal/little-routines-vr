/**
 * The small label above an item (or a place), always turned towards the
 * child. It can stay up, or disappear by itself after a few seconds.
 */

import { Box3, Object3D, UIKitMLAsset, Vector3 } from '@iwsdk/core';

const ABOVE_SPOT = 0.22; // metres above a fixed spot
const ABOVE_TOP = 0.15; // metres from an item's top to the label's middle

export class ItemLabel {
  private target?: Object3D; // follow this object, or
  private spot = new Vector3(); // stay at this spot
  private head = new Vector3();
  private timeLeft = -1; // seconds until it hides, -1 = stays up
  private lift = ABOVE_SPOT; // how far above the item's base or the spot
  private box = new Box3();

  constructor(
    private label: UIKitMLAsset | undefined,
    private viewer: Object3D,
  ) {
    this.hide();
  }

  /** Float above an object while it moves. */
  follow(object: Object3D, line1: string, line2: string, seconds = -1): void {
    this.target = object;
    this.lift = topOf(object, this.box, this.spot) + ABOVE_TOP; // clear of tall items
    this.open(line1, line2, seconds);
  }

  /** Float above a fixed spot (in world space). */
  showAt(spot: Vector3, line1: string, line2: string, seconds = -1): void {
    this.target = undefined;
    this.spot.copy(spot);
    this.lift = ABOVE_SPOT;
    this.open(line1, line2, seconds);
  }

  hide(): void {
    if (this.label) this.label.visible = false;
    this.target = undefined;
  }

  /** Every frame: move above the object, face the child, count down. */
  step(delta: number): void {
    if (!this.label?.visible) return;
    if (this.timeLeft >= 0) {
      this.timeLeft -= delta;
      if (this.timeLeft < 0) return this.hide();
    }
    if (this.target) this.target.getWorldPosition(this.spot);
    this.label.position.copy(this.spot);
    this.label.position.y += this.lift;
    this.label.parent?.worldToLocal(this.label.position);
    this.viewer.getWorldPosition(this.head);
    this.label.lookAt(this.head);
  }

  private open(line1: string, line2: string, seconds: number): void {
    if (!this.label) return;
    this.label.getElementById('line1')?.setProperties({ text: line1 });
    this.label.getElementById('line2')?.setProperties({ text: line2 });
    this.timeLeft = seconds;
    this.label.visible = true;
  }
}

/** How high an item's top is above its base (its origin), in metres. */
export function topOf(object: Object3D, box: Box3, base: Vector3): number {
  box.setFromObject(object);
  object.getWorldPosition(base);
  return box.max.y - base.y;
}
