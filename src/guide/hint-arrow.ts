/** Shows the guiding arrow above a storage place or an item, bobbing gently up and down. */

import { Box3, Object3D, Vector3, type Entity } from '@iwsdk/core';
import { Destination } from '../tidy/room-item.js';
import { topOf } from './item-label.js';

const HEIGHT_ABOVE = 0.25; // metres above the top of the place
const ITEM_GAP = 0.3; // metres above an item's top (its label sits in between)
const BOB = 0.05; // how far it moves up and down
const SPEED = 3;

export class HintArrow {
  private base = new Vector3();
  private time = 0;
  private box = new Box3();

  constructor(private arrow: Object3D | undefined) {
    this.hide();
  }

  showAbove(place: Entity): void {
    // make it appear above the place (box)
    if (!this.arrow || !place.object3D) return;
    const height = place.getVectorView(Destination, 'size')[1];
    place.object3D.getWorldPosition(this.base);
    this.base.y += height + HEIGHT_ABOVE;
    this.arrow.parent?.worldToLocal(this.base);
    this.arrow.position.copy(this.base);
    this.arrow.visible = true;
  }

  /** Point at an item itself ("try this one"). */
  showAboveItem(item: Object3D): void {
    if (!this.arrow) return;
    const top = topOf(item, this.box, this.base); // also puts the item's base in this.base
    this.base.y += top + ITEM_GAP;
    this.arrow.parent?.worldToLocal(this.base);
    this.arrow.position.copy(this.base);
    this.arrow.visible = true;
  }

  hide(): void {
    if (this.arrow) this.arrow.visible = false;
  }

  step(delta: number): void {
    if (!this.arrow?.visible) return;
    this.time += delta;
    this.arrow.position.y = this.base.y + Math.sin(this.time * SPEED) * BOB;
  }
}
