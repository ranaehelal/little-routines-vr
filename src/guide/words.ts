/** What the guide says while the child tidies. */

import { Places } from '../tidy/room-item.js';

export const PRAISE = ['Well done!', 'Great job!', 'You did it!', 'Nice one!'];

/** Where each place's items go, in the companion's words. */
export const PLACE_NAMES: Record<string, string> = {
  [Places.ToyBox]: 'in the toy box',
  [Places.Bookshelf]: 'on the bookshelf',
  [Places.Wardrobe]: 'in the wardrobe',
};

/** The voice line (in public/audio/voice/) that says where a place's items go. */
export const PLACE_LINES: Record<string, string> = {
  [Places.ToyBox]: 'put-toy-box',
  [Places.Bookshelf]: 'put-bookshelf',
  [Places.Wardrobe]: 'put-wardrobe',
};

export const PRAISE_LINES = ['praise-1', 'praise-2', 'praise-3', 'praise-4']; // same order as PRAISE

/** The voice line that says an item's name: "Teddy Bear" -> "item-teddy-bear". */
export function itemLine(name: string): string {
  return `item-${name.toLowerCase().replace(/\s+/g, '-')}`;
}
