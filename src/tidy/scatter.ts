/**
 * Scatter the items over the room's spots at random, so the room is a bit
 * different every game. Rules that keep it looking right:
 * - each item only goes to spots that allow its kind (no clothes on the desk);
 * - one item per spot (nothing piled on top of another);
 * - never next to the place it belongs in (that would be too easy).
 */

import { Vector3, type Entity } from '@iwsdk/core';
import { placeFor } from './places.js';
import { ItemSpot, Kinds, RoomItem } from './room-item.js';

const MIN_DISTANCE_FROM_PLACE = 1.0; // metres between a spot and the item's own place

const spotSpot = new Vector3();
const placeSpot = new Vector3();

/** Calls `move(item, spot)` for every item that found a spot. */
export function scatterItems(
  items: Iterable<Entity>,
  spots: Iterable<Entity>,
  places: Iterable<Entity>,
  move: (item: Entity, spot: Entity) => void,
): void {
  const used = new Set<Entity>();
  for (const item of shuffled(items)) {
    const free = [...spots].filter((spot) => !used.has(spot) && fits(item, spot, places));
    const spot = free[Math.floor(Math.random() * free.length)];
    if (!spot) continue; // nowhere free: it stays where it is
    used.add(spot);
    move(item, spot);
  }
}

/** May this item lie at this spot? */
function fits(item: Entity, spot: Entity, places: Iterable<Entity>): boolean {
  if (!allowsKind(spot, item.getValue(RoomItem, 'kind') as string)) return false;
  const place = placeFor(item, places);
  if (!place?.object3D || !spot.object3D) return true;
  spot.object3D.getWorldPosition(spotSpot);
  place.object3D.getWorldPosition(placeSpot);
  spotSpot.y = placeSpot.y = 0; // only the distance across the floor matters
  return spotSpot.distanceTo(placeSpot) >= MIN_DISTANCE_FROM_PLACE;
}

function allowsKind(spot: Entity, kind: string): boolean {
  if (kind === Kinds.Toy) return spot.getValue(ItemSpot, 'toys') === true;
  if (kind === Kinds.Book) return spot.getValue(ItemSpot, 'books') === true;
  return spot.getValue(ItemSpot, 'clothes') === true;
}

/** The items in a random order, so no item always gets first pick. */
function shuffled(items: Iterable<Entity>): Entity[] {
  const list = [...items];
  for (let index = list.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [list[index], list[other]] = [list[other], list[index]];
  }
  return list;
}
