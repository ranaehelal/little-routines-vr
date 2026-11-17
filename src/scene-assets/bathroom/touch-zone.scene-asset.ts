/**
 * An invisible box the child can point at and press, laid over something in
 * the bathroom model (its tap, soap, basin). Size it with the node's scale.
 */

import { createSceneMaterial, Group } from '@iwsdk/core';
import { named, part } from '../shared/parts.js';

const invisible = createSceneMaterial({ id: 'touch-zone', model: 'basic', baseColor: '#ffffff', opacity: 0 });

export function createTouchZone(): Group {
  return named('TouchZone', part('Zone', { type: 'roundedBox', size: [1, 1, 1], radius: 0.05, segments: 1 }, invisible, 0, 0, 0));
}
