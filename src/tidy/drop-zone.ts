/** Is an item inside a storage place's drop zone? */

import { Object3D, Vector3, type Entity } from '@iwsdk/core';
import { Destination } from './room-item.js';

const local = new Vector3();

export function isInDropZone(item: Object3D, place: Entity): boolean {
  if (!place.object3D) return false;

  // Where the item is, seen from the place (so the box can be turned any way)
  item.getWorldPosition(local);
  place.object3D.worldToLocal(local);

  // The zone is the piece's size plus a margin on every side
  const size = place.getVectorView(Destination, 'size');
  const margin = place.getValue(Destination, 'margin') ?? 0;
  return (
    Math.abs(local.x) <= size[0] / 2 + margin &&
    Math.abs(local.z) <= size[2] / 2 + margin &&
    local.y >= -margin &&
    local.y <= size[1] + margin
  );
}
