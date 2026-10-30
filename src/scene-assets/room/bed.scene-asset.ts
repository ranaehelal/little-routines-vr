/** Decor: a single bed, headboard at -Z, with mattress, pillow and blanket. */

import { Group } from '@iwsdk/core';
import { bedWood, blanketWool, linen } from './palette.js';
import { board, fourLegs, named } from '../shared/parts.js';

export function createKidsBed(width = 0.95, length = 1.9): Group {
  const halfL = length / 2;
  const legH = 0.07;
  const baseH = 0.24;
  const baseTop = legH + baseH;
  const legs = fourLegs(width, length, legH, 0.03, 0.06, bedWood);
  const mattressH = 0.16;
  const mattressTop = baseTop + mattressH;
  return named(
    'KidsBed',
    legs,
    board('BedBase', [width, baseH, length], bedWood, 0, legH + baseH / 2, 0, 0.03),
    board('Headboard', [width + 0.04, 0.82, 0.06], bedWood, 0, 0.41, -halfL - 0.03, 0.03),
    board('Footboard', [width + 0.04, 0.48, 0.05], bedWood, 0, 0.24, halfL + 0.025, 0.025),
    board('Mattress', [width - 0.07, mattressH, length - 0.06], linen, 0, baseTop + mattressH / 2, 0, 0.05),
    board('Pillow', [width * 0.62, 0.1, 0.32], linen, 0, mattressTop + 0.05, -halfL + 0.25, 0.045),
    board('Blanket', [width - 0.03, 0.04, length * 0.6], blanketWool, 0, mattressTop + 0.012, halfL - length * 0.3 - 0.02, 0.02),
    board('BlanketFold', [width - 0.03, 0.06, 0.12], blanketWool, 0, mattressTop + 0.03, halfL - length * 0.6 + 0.03, 0.025),
  );
}
