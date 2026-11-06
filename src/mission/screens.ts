/** The companion's card: what it says at the start and at the end. */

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
