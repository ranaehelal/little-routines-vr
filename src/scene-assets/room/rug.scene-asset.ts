/** The round, low rug the child stands on. */

import { Group } from '@iwsdk/core';
import { named, part } from '../shared/parts.js';
import { rugWool, trimPaint } from './palette.js';

export function createRug(radius = 0.95): Group {
  const disc = part('RugDisc', { type: 'cylinder', radius, height: 0.012, segments: 64 }, rugWool, 0, 0.006, 0);

  // A torus is made standing up, like a hoop, so lay it flat on top of the rug
  const border = part(
    'RugBorder',
    { type: 'torus', radius: radius - 0.06, tube: 0.008, radialSegments: 6, tubularSegments: 96 },
    trimPaint,
    0,
    0.012,
    0,
  );
  border.rotation.x = Math.PI / 2;

  return named('Rug', disc, border);
}
