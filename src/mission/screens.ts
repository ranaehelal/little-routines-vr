/** The companion's card: what it says between the stages. */

export type Screen = {
  color: string; // card border colour
  eyebrow: string;
  title: string;
  message: string;
  button?: string; // text on the Next button, when the card has one
};

export const WELCOME: Screen = {
  color: '#5BB8F5',
  eyebrow: 'CLEAN UP MY ROOM',
  title: 'Good morning!',
  message: 'Are you ready to clean your room?',
};

export const ROOM_DONE: Screen = {
  color: '#3DBE6B',
  eyebrow: 'ROOM CLEANED!',
  title: 'Amazing!',
  message: "Your room is tidy. Now let's wash our hands!",
  button: "Let's go!",
};

export const ALL_DONE: Screen = {
  color: '#3DBE6B',
  eyebrow: 'ALL DONE!',
  title: 'Great job!',
  message: 'Your room is tidy and your hands are clean.',
};
