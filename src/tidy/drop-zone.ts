/**
 * Is an item inside a storage place's drop zone, or is the hand's ray
 * pointing at that zone? Either one counts, so the child can tidy from afar.
 */

import { Box3, Matrix4, Object3D, Ray, Vector3, type Entity } from '@iwsdk/core';
import { Destination } from './room-item.js';

const local = new Vector3();
const zone = new Box3();
const ray = new Ray();
const toLocal = new Matrix4();

/** The place's zone, in the place's own space: its size plus a margin on every side. */
function zoneOf(place: Entity): Box3 {
  const size = place.getVectorView(Destination, 'size');
  const margin = place.getValue(Destination, 'margin') ?? 0;
  zone.min.set(-size[0] / 2 - margin, -margin, -size[2] / 2 - margin);
  zone.max.set(size[0] / 2 + margin, size[1] + margin, size[2] / 2 + margin);
  return zone;
}

export function isInDropZone(item: Object3D, place: Entity): boolean {
  if (!place.object3D) return false;
  // Where the item is, seen from the place (so the box can be turned any way)
  item.getWorldPosition(local);
  place.object3D.worldToLocal(local);
  return zoneOf(place).containsPoint(local);
}

/** Does a hand's pointing ray (in world space) go through the place's zone? */
export function isPointingAt(worldRay: Ray, place: Entity): boolean {
  if (!place.object3D) return false;
  toLocal.copy(place.object3D.matrixWorld).invert();
  ray.copy(worldRay).applyMatrix4(toLocal);
  return ray.intersectsBox(zoneOf(place));
}
