/** Find the storage place an item belongs in. */

import type { Entity } from '@iwsdk/core';
import { Destination, RoomItem } from './room-item.js';

export function placeFor(item: Entity, places: Iterable<Entity>): Entity | undefined {
  const wanted = item.getValue(RoomItem, 'place');
  for (const place of places) {
    if (place.getValue(Destination, 'place') === wanted) return place;
  }
  return undefined;
}
