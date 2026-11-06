/** What the companion says: the card at the start and the end, praise, and place names. */

import { Places } from '../tidy/room-item.js';

export type Screen = {
  color: string; // card border colour
  eyebrow: string;
  title: string;
  message: string;
};

export const WELCOME: Screen = {
  color: '#5BB8F5',
  eyebrow: 'CLEAN UP MY ROOM',
  title: 'Good morning!',
  message: 'Are you ready to clean your room?',
};

export const DONE: Screen = {
  color: '#3DBE6B',
  eyebrow: 'ROOM CLEANED!',
  title: 'Amazing!',
  message: 'We cleaned the whole room together!',
};

export const PRAISE = ['Well done!', 'Great job!', 'You did it!', 'Nice one!'];

/** Where each place's items go, in the companion's words. */
export const PLACE_NAMES: Record<string, string> = {
  [Places.ToyBox]: 'in the toy box',
  [Places.Bookshelf]: 'on the bookshelf',
  [Places.Wardrobe]: 'in the wardrobe',
};
