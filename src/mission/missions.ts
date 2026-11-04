/** What the companion says: the three missions, in order, and the praise lines. */

import { Places } from '../tidy/room-item.js';

export type Screen = {
  color: string; // border and dot colour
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

export const MISSIONS: (Screen & { place: string })[] = [
  {
    place: Places.ToyBox,
      color: '#FFB938',
    eyebrow: 'MISSION 1 OF 3',
    title: 'Toys first!',
    message: "Let's put the toys away in the toy box.",
  },
  {
    place: Places.Bookshelf,
      color: '#4CC77A',
    eyebrow: 'MISSION 2 OF 3',
    title: 'Books next!',
    message: "Great! Now let's put the books on the shelf.",
  },
  {
    place: Places.Wardrobe,
      color: '#A57BEA',
    eyebrow: 'MISSION 3 OF 3',
    title: 'Last one!',
    message: "Now let's put the clothes in the wardrobe.",
  },
];

export const DONE: Screen = {
  color: '#3DBE6B',
  eyebrow: 'ROOM CLEANED!',
  title: 'Amazing!',
  message: 'We cleaned the whole room together!',
};

export const PRAISE = ['Well done!', 'Great job!', 'You did it!', 'Nice one!'];
