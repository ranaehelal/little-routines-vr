/**
 * The guiding arrow (hint level 3): a bright orange arrow pointing down.
 * The origin is at the tip, so placing it puts the tip on the spot.
 */

import { createSceneMaterial, Group } from '@iwsdk/core';
import { named, part } from './shared/parts.js';

const arrowPaint = createSceneMaterial({ id: 'hint-arrow', model: 'standard', baseColor: '#FF8A3D', roughness: 0.5 });

export function createHintArrow(): Group {
  return named(
    'HintArrow',
    part('Head', { type: 'cylinder', radiusTop: 0.1, radiusBottom: 0, height: 0.16, segments: 24 }, arrowPaint, 0, 0.08, 0),
    part('Shaft', { type: 'cylinder', radius: 0.035, height: 0.2, segments: 16 }, arrowPaint, 0, 0.26, 0),
  );
}
