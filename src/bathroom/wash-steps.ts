/**
 * Washing hands, step by step: what to touch (a scene node id), what the
 * companion says (a voice line), and the label over the thing to touch.
 * Change the order or the words here.
 */

export type WashStep = {
  target: string; // scene node id of the thing to touch
  action: 'press' | 'hold'; // press it once, or point at it for a while
  line: string; // voice line in public/audio/voice/
  label: [string, string];
  water?: boolean; // turn the water on (true) or off (false) when done
  then?: 'soap' | 'dry'; // what happens to the hands when done
  sound?: string; // sound in public/audio/sfx/, played when done (or, for 'hold', when it starts)
};

export const WASH_STEPS: WashStep[] = [
  { target: 'bath-tap', action: 'press', line: 'wash-tap-on', label: ['Turn on', 'the tap'], water: true },
  { target: 'bath-soap', action: 'press', line: 'wash-soap', label: ['Take some', 'soap'], then: 'soap' },
  { target: 'bath-basin', action: 'hold', line: 'wash-rinse', label: ['Rub your hands', 'under the water'], sound: 'hands-rub' },
  { target: 'bath-tap', action: 'press', line: 'wash-tap-off', label: ['Turn off', 'the tap'], water: false },
  { target: 'bath-towel', action: 'press', line: 'wash-towel', label: ['Dry your hands', 'with the towel'], then: 'dry', sound: 'towel-dry' },
];

export const RINSE_SECONDS = 5;
