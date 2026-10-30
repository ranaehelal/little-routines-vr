/** Puts an item away in its place and locks it there. */

import { DistanceGrabbable, Object3D, RayInteractable, Vector3, type Entity } from '@iwsdk/core';
import { Destination, RoomItem } from './room-item.js';

// Side-by-side spots, so two items don't land on top of each other
const SPOTS = [-0.15, 0.15, 0, -0.3, 0.3];
const target = new Vector3();

export function putAway(item: Entity, place: Entity, spot: number, tidyVersion: Object3D | null): void {
  const object = item.object3D!;
  const placeObject = place.object3D!;

  // Lock it: mark it done and stop it being picked up again
  item.setValue(RoomItem, 'isPlaced', true);
  if (item.hasComponent(DistanceGrabbable)) item.removeComponent(DistanceGrabbable);
  if (item.hasComponent(RayInteractable)) item.removeComponent(RayInteractable);

  // Clothes: hide the messy one and show the folded one already on the shelf
  if (tidyVersion) {
    tidyVersion.visible = true;
    object.visible = false;
    return;
  }

  // Everything else: sit on the place's drop point, lined up with the place
  const drop = placeObject.getObjectByName('DropPoint') ?? placeObject;
  const lift = place.getValue(Destination, 'lift') ?? 0;
  target.set(SPOTS[spot % SPOTS.length], lift, 0);
  drop.localToWorld(target);
  object.parent?.worldToLocal(target);
  object.position.copy(target);
  placeObject.getWorldQuaternion(object.quaternion);
}
