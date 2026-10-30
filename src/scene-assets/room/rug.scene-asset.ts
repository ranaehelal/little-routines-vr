/** The round, low rug the child stands on. */

import { Group } from '@iwsdk/core';
import { rugWool, trimPaint } from './palette.js';
import { named, part } from '../shared/parts.js';

export function createRug(radius = 0.95): Group {
  return named(
    'Rug',
    part('RugDisc', { type: 'cylinder', radius, height: 0.012, segments: 64 }, rugWool, 0, 0.006, 0),
    part(
      'RugBorder',
      { type: 'torus', radius: radius - 0.06, tube: 0.008, radialSegments: 6, tubularSegments: 96 },
      trimPaint,
      0,
      0.012,
      0,
    ),
  );
}
