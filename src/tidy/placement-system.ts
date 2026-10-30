/**
 * The tidy-up referee. When the child lets go of an item:
 * - inside its own place's zone: put it away (see put-away.ts);
 * - anywhere else: glide it calmly back (see go-home.ts).
 */

import { createSystem, Grabbed, Object3D, type Entity } from '@iwsdk/core';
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
    // Picked up: remember where it was (only the first time)
    this.queries.held.subscribe('qualify', (item) => {
      if (item.object3D && !this.goHome.has(item)) this.goHome.set(item, new GoHome(item.object3D));
    });

    // Let go: decide next frame, once the grab system has finished with it
    this.queries.held.subscribe('disqualify', (item) => this.letGo.push(item));
  }

  update(delta: number): void {
    this.hideTidyVersions();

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

  /** The place this item belongs in, if it was let go inside that place's zone. */
  private findOwnPlace(item: Entity): Entity | undefined {
    const wanted = item.getValue(RoomItem, 'place');
    for (const place of this.queries.places.entities) {
      if (place.getValue(Destination, 'place') === wanted && isInDropZone(item.object3D!, place)) return place;
    }
    return undefined;
  }

  /** Folded clothes wait hidden on the shelf; find each one once the scene has it. */
  private hideTidyVersions(): void {
    for (const item of this.queries.items.entities) {
      if (this.tidyVersions.has(item)) continue;
      const name = item.getValue(RoomItem, 'tidyVersion');
      const tidy = name ? this.world.scene.getObjectByName(name) : null;
      if (name && !tidy) continue; // not loaded yet, try next frame
      if (tidy) tidy.visible = item.getValue(RoomItem, 'isPlaced') === true;
      this.tidyVersions.set(item, tidy ?? null);
    }
  }
}
