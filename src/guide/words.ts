/**
 * What the guide says while the child tidies: the text on the label and the
 * voice line (a file in public/audio/voice/, made by `npm run voice`).
 */

import { Places } from '../tidy/room-item.js';

type Said = { text: string; line: string };

export const PRAISE: Said[] = [
  { text: 'Well done!', line: 'praise-1' },
  { text: 'Great job!', line: 'praise-2' },
  { text: 'You did it!', line: 'praise-3' },
  { text: 'Nice one!', line: 'praise-4' },
];

/** Where each place's items go. */
export const WHERE: Record<string, Said> = {
  [Places.ToyBox]: { text: 'in the toy box', line: 'put-toy-box' },
  [Places.Bookshelf]: { text: 'on the bookshelf', line: 'put-bookshelf' },
  [Places.Wardrobe]: { text: 'in the wardrobe', line: 'put-wardrobe' },
};

/** The voice line that says an item's name: "Teddy Bear" -> "item-teddy-bear". */
export function itemLine(name: string): string {
  return `item-${name.toLowerCase().replace(/\s+/g, '-')}`;
}
