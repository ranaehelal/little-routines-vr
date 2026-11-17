/**
 * The tidy-up referee. When the child lets go of an item:
 * - inside its own place's zone: put it away (see put-away.ts);
 * - anywhere else: glide it calmly back (see go-home.ts).
 */

import { createSystem, DistanceGrabbable, Grabbed, GrabSystem, MathUtils, Object3D, Quaternion, Ray, RayInteractable, Vector3, type Entity } from '@iwsdk/core';
import { isInDropZone, isPointingAt } from './drop-zone.js';
import { GoHome } from './go-home.js';
import { placeFor } from './places.js';
import { putAway } from './put-away.js';
import { Destination, ItemSpot, RoomItem } from './room-item.js';
import { scatterItems } from './scatter.js';

const MAX_TIDY_TRIES = 300; // frames, about 4 seconds
const SCATTER_TURN = 30; // degrees an item may turn left or right when scattered

export class PlacementSystem extends createSystem({
  items: { required: [RoomItem] },
  held: { required: [RoomItem, Grabbed] },
  places: { required: [Destination] },
  spots: { required: [ItemSpot] },
}) {
  private goHome = new Map<Entity, GoHome>();
  private letGo: Entity[] = [];
  private spotsUsed = new Map<Entity, number>();
  private tidyVersions = new Map<Entity, Object3D | null>();
  private tidyTries = new Map<Entity, number>();
  private holder = new Map<Entity, 'left' | 'right'>();
  private ray = new Ray();
  private turn = new Quaternion();
  private forward = new Vector3();

  init(): void {
    // Picked up: remember which hand holds it (its ray is checked on letting go)
    this.queries.held.subscribe('qualify', (item) => {
      const hand = this.world.getSystem(GrabSystem)?.getHolderHand(item);
      if (hand === 'left' || hand === 'right') this.holder.set(item, hand);
      else this.holder.delete(item);
    });

    // Let go: decide next frame, once the grab system has finished with it
    this.queries.held.subscribe('disqualify', (item) => this.letGo.push(item));
  }

  update(delta: number): void {
    this.setUpNewItems();

    // Right place or not?
    for (const item of this.letGo) {
      if (!item.active || item.getValue(RoomItem, 'isPlaced')) continue;
      this.readHandRay(this.holder.get(item));
      this.holder.delete(item);
      const place = this.findOwnPlace(item);
      if (place) {
        this.goHome.get(item)?.stop();
        const spot = this.spotsUsed.get(place) ?? 0;
        this.spotsUsed.set(place, spot + 1);
        putAway(item, place, spot, this.tidyVersions.get(item) ?? null);
      } else {
        // Let go inside another place's zone: count it, so the companion can help
        if (this.isInSomePlace(item)) item.setValue(RoomItem, 'mistakes', (item.getValue(RoomItem, 'mistakes') ?? 0) + 1);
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
      item.setValue(RoomItem, 'mistakes', 0);
      if (item.object3D) item.object3D.visible = true;
      const tidy = this.tidyVersions.get(item);
      if (tidy) tidy.visible = false;
      if (!item.hasComponent(RayInteractable)) item.addComponent(RayInteractable);
      if (!item.hasComponent(DistanceGrabbable)) item.addComponent(DistanceGrabbable, { movementMode: 'MoveTowardsTarget' });
    }
    this.spotsUsed.clear();
  }

  /** Put every item away at once (used by the dev shortcut in src/dev/). */
  putAllAway(): void {
    for (const item of this.queries.items.entities) {
      if (item.getValue(RoomItem, 'isPlaced')) continue;
      const place = placeFor(item, this.queries.places.entities);
      if (!place) continue;
      const spot = this.spotsUsed.get(place) ?? 0;
      this.spotsUsed.set(place, spot + 1);
      putAway(item, place, spot, this.tidyVersions.get(item) ?? null);
    }
  }

  /** A new game: every item to a random spot, which becomes its home. */
  scatter(): void {
    scatterItems(this.queries.items.entities, this.queries.spots.entities, this.queries.places.entities, (item, spot) =>
      this.moveToSpot(item, spot),
    );
  }

  private moveToSpot(item: Entity, spot: Entity): void {
    const object = item.object3D;
    if (!object || !spot.object3D) return;
    spot.object3D.getWorldPosition(object.position);
    object.parent?.worldToLocal(object.position);
    object.rotation.set(0, spot.object3D.rotation.y + MathUtils.degToRad(MathUtils.randFloatSpread(2 * SCATTER_TURN)), 0);
    const home = this.goHome.get(item);
    if (home) home.rememberHere();
    else this.goHome.set(item, new GoHome(object));
  }

  /** The place this item belongs in, if it was let go in (or pointed at) that place's zone. */
  private findOwnPlace(item: Entity): Entity | undefined {
    const place = placeFor(item, this.queries.places.entities);
    return place && this.isAimedAt(item, place) ? place : undefined;
  }

  private isInSomePlace(item: Entity): boolean {
    for (const place of this.queries.places.entities) {
      if (this.isAimedAt(item, place)) return true;
    }
    return false;
  }

  /** Is the item in the place's zone, or is the hand pointing at it? */
  private isAimedAt(item: Entity, place: Entity): boolean {
    return isInDropZone(item.object3D!, place) || (this.ray.direction.lengthSq() > 0 && isPointingAt(this.ray, place));
  }

  /** Where the holding hand points right now (its ray goes straight ahead, along -Z). */
  private readHandRay(hand: 'left' | 'right' | undefined): void {
    this.ray.direction.set(0, 0, 0); // no hand known: only the item's own position counts
    if (!hand) return;
    const space = this.player.raySpaces[hand];
    space.updateWorldMatrix(true, false);
    this.ray.origin.setFromMatrixPosition(space.matrixWorld);
    space.getWorldQuaternion(this.turn);
    this.ray.direction.copy(this.forward.set(0, 0, -1).applyQuaternion(this.turn));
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
      if (name && !tidy) {
        // Not loaded yet: try again next frame, but give up after a while
        const tries = (this.tidyTries.get(item) ?? 0) + 1;
        this.tidyTries.set(item, tries);
        if (tries < MAX_TIDY_TRIES) continue;
        console.warn(`[tidy] No scene node named "${name}" (tidy version of ${item.object3D.name})`);
      }
      if (tidy) tidy.visible = item.getValue(RoomItem, 'isPlaced') === true;
      this.tidyVersions.set(item, tidy ?? null);
      this.goHome.set(item, new GoHome(item.object3D));
    }
  }
}
