/** Decor: a child-height desk with four legs and a pencil cup. */

import { Group } from '@iwsdk/core';
import { deskWood, potClay } from './palette.js';
import { board, fourLegs, named, part } from '../shared/parts.js';

export function createKidsDesk(width = 0.9, depth = 0.5, height = 0.58): Group {
  const topT = 0.035;
  const legH = height - topT;
  const legs = fourLegs(width, depth, legH, 0.022, 0.05, deskWood);
  return named(
    'KidsDesk',
    legs,
    board('DeskTop', [width, topT, depth], deskWood, 0, height - topT / 2, 0, 0.012),
    board('Apron', [width - 0.1, 0.08, 0.02], deskWood, 0, height - topT - 0.04, -depth / 2 + 0.06, 0.008),
    part('PencilCup', { type: 'cylinder', radius: 0.035, height: 0.09, segments: 24 }, potClay, width / 2 - 0.12, height + 0.045, -depth / 2 + 0.12),
  );
}
