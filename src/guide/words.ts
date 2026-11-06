/** What the guide says while the child tidies. */

import { Places } from '../tidy/room-item.js';

export const PRAISE = ['Well done!', 'Great job!', 'You did it!', 'Nice one!'];

/** Where each place's items go, in the companion's words. */
export const PLACE_NAMES: Record<string, string> = {
  [Places.ToyBox]: 'in the toy box',
  [Places.Bookshelf]: 'on the bookshelf',
  [Places.Wardrobe]: 'in the wardrobe',
};
