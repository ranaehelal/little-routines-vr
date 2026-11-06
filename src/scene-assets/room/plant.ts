/**
 * A small potted plant: a tapered pot with a rim and soil, and a bunch of
 * flat, pointed leaves that grow out of the middle and lean outwards.
 * The origin is at the bottom of the pot.
 */

import { Group } from '@iwsdk/core';
import { leafDark, leafGreen, potClay, soilBrown } from './palette.js';
import { named, part } from '../shared/parts.js';

/** One leaf: a squashed sphere, long and thin, standing on its base. */
function leaf(turn: number, lean: number, length: number, dark: boolean): Group {
  const blade = part('Blade', { type: 'sphere', radius: 1, segments: 12 }, dark ? leafDark : leafGreen, 0, length, 0);
  blade.scale.set(length * 0.32, length, 0.006);

  // Lean the leaf away from the middle, then turn it around the pot
  const pivot = named('Leaf', blade);
  pivot.rotation.set(lean, turn, 0, 'YXZ');
  return pivot;
}

export function createPottedPlant(potHeight = 0.1): Group {
  const pot = named(
    'Pot',
    part('Body', { type: 'cylinder', radiusTop: 0.055, radiusBottom: 0.042, height: potHeight, segments: 24 }, potClay, 0, potHeight / 2, 0),
    part('Rim', { type: 'cylinder', radius: 0.062, height: 0.018, segments: 24 }, potClay, 0, potHeight - 0.009, 0),
    part('Soil', { type: 'cylinder', radius: 0.05, height: 0.01, segments: 24 }, soilBrown, 0, potHeight - 0.004, 0),
  );

  // Leaves in two rings: short dark ones standing up in the middle,
  // longer light ones bending out around the edge
  const leaves = named('Leaves');
  leaves.position.y = potHeight - 0.005;
  for (let index = 0; index < 4; index += 1) {
    leaves.add(leaf(index * (Math.PI / 2) + 0.4, 0.25, 0.07 + (index % 2) * 0.012, true));
  }
  for (let index = 0; index < 7; index += 1) {
    leaves.add(leaf(index * ((Math.PI * 2) / 7), 0.75 + (index % 3) * 0.12, 0.085 + (index % 2) * 0.015, false));
  }

  return named('Plant', pot, leaves);
}
