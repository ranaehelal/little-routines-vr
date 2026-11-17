/**
 * The water from the tap: a thin, see-through blue stream with a small splash
 * at the bottom. Origin at the top (put it at the tap's spout).
 */

import { createSceneMaterial, Group } from '@iwsdk/core';
import { named, part } from '../shared/parts.js';

const water = createSceneMaterial({
  id: 'bath-water',
  model: 'standard',
  baseColor: '#9FD8F2',
  roughness: 0.1,
  opacity: 0.6,
});

export function createWaterStream(length = 0.22): Group {
  return named(
    'WaterStream',
    part('Stream', { type: 'cylinder', radiusTop: 0.012, radiusBottom: 0.018, height: length, segments: 16 }, water, 0, -length / 2, 0),
    part('Splash', { type: 'cylinder', radius: 0.05, height: 0.008, segments: 24 }, water, 0, -length, 0),
  );
}
