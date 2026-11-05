/** What the companion says, and the tidy-up list (visual schedule) on the card. */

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

export const PLAYING: Screen = {
  color: '#FFB938',
  eyebrow: 'TIDY-UP LIST',
  title: "Let's tidy up!",
  message: 'Pick any item you like.',
};

export const DONE: Screen = {
  color: '#3DBE6B',
  eyebrow: 'ROOM CLEANED!',
  title: 'Amazing!',
  message: 'We cleaned the whole room together!',
};

/** One chip per item on the card, in this order. `name` is the item's scene node name. */
export const SCHEDULE = [
  { name: 'Teddy Bear', chip: 'teddy' },
  { name: 'Building Blocks', chip: 'blocks' },
  { name: 'Story Book', chip: 'book' },
  { name: 'Notebook', chip: 'notebook' },
  { name: 'T-Shirt', chip: 'tshirt' },
  { name: 'Trousers', chip: 'trousers' },
];

export const DONE_COLOR = '#3DBE6B';
export const TODO_COLOR = '#D5D8DE';

export const PRAISE = ['Well done!', 'Great job!', 'You did it!', 'Nice one!'];

/** Where each place's items go, in the companion's words. */
export const PLACE_NAMES: Record<string, string> = {
  [Places.ToyBox]: 'in the toy box',
  [Places.Bookshelf]: 'on the bookshelf',
  [Places.Wardrobe]: 'in the wardrobe',
};
