/** Small measuring help shared by the label and the arrow. */

import { Box3, Object3D, Vector3 } from '@iwsdk/core';

/** How high an item's top is above its base (its origin), in metres. Puts the base in `base`. */
export function topOf(object: Object3D, box: Box3, base: Vector3): number {
  box.setFromObject(object);
  object.getWorldPosition(base);
  return box.max.y - base.y;
}
