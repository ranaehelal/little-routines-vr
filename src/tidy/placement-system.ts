/**
 * The tidy-up referee. When the child lets go of an item:
 * - inside its own place's zone: put it away (see put-away.ts);
 * - anywhere else: glide it calmly back (see go-home.ts).
 */

import { createSystem, DistanceGrabbable, Grabbed, Object3D, RayInteractable, type Entity } from '@iwsdk/core';
import { isInDropZone } from './drop-zone.js';
import { GoHome } from './go-home.js';
import { putAway } from './put-away.js';
import { Destination, RoomItem } from './room-item.js';

export class PlacementSystem extends createSystem({
  items: { required: [RoomItem] },
  held: { required: [RoomItem, Grabbed] },
  places: { required: [Destination] },
}) {
  private goHome = new Map<Entity, GoHome>();
  private letGo: Entity[] = [];
  private spotsUsed = new Map<Entity, number>();
  private tidyVersions = new Map<Entity, Object3D | null>();

  init(): void {
    // Let go: decide next frame, once the grab system has finished with it
    this.queries.held.subscribe('disqualify', (item) => this.letGo.push(item));
  }

  update(delta: number): void {
    this.setUpNewItems();

    // Right place or not?
    for (const item of this.letGo) {
      if (!item.active || item.getValue(RoomItem, 'isPlaced')) continue;
      const place = this.findOwnPlace(item);
      if (place) {
        this.goHome.get(item)?.stop();
        const spot = this.spotsUsed.get(place) ?? 0;
        this.spotsUsed.set(place, spot + 1);
        putAway(item, place, spot, this.tidyVersions.get(item) ?? null);
      } else {
        this.goHome.get(item)?.start();
      }
    }
    this.letGo.length = 0;

    for (const glide of this.goHome.values()) glide.step(delta);
  }

  /** Play Again: every item back where it started, messy and grabbable. */
  reset(): void {
    for (const item of this.queries.items.entities) {
      this.goHome.get(item)?.snap();
      item.setValue(RoomItem, 'isPlaced', false);
      if (item.object3D) item.object3D.visible = true;
      const tidy = this.tidyVersions.get(item);
      if (tidy) tidy.visible = false;
      if (!item.hasComponent(RayInteractable)) item.addComponent(RayInteractable);
      if (!item.hasComponent(DistanceGrabbable)) item.addComponent(DistanceGrabbable, { movementMode: 'MoveTowardsTarget' });
    }
    this.spotsUsed.clear();
  }

  /** The place this item belongs in, if it was let go inside that place's zone. */
  private findOwnPlace(item: Entity): Entity | undefined {
    const wanted = item.getValue(RoomItem, 'place');
    for (const place of this.queries.places.entities) {
      if (place.getValue(Destination, 'place') === wanted && isInDropZone(item.object3D!, place)) return place;
    }
    return undefined;
  }

  /**
   * Once per item, as soon as the scene has loaded it: remember where it
   * starts, and hide its folded version (if it has one) until it is put away.
   */
  private setUpNewItems(): void {
    for (const item of this.queries.items.entities) {
      if (this.tidyVersions.has(item) || !item.object3D) continue;
      const name = item.getValue(RoomItem, 'tidyVersion');
      const tidy = name ? this.world.scene.getObjectByName(name) : null;
      if (name && !tidy) continue; // not loaded yet, try next frame
      if (tidy) tidy.visible = item.getValue(RoomItem, 'isPlaced') === true;
      this.tidyVersions.set(item, tidy ?? null);
      this.goHome.set(item, new GoHome(item.object3D));
    }
  }
}
