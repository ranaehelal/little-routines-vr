/**
 * Storage: the lavender wardrobe. Open front with both doors swung wide, a
 * hanging rail above (the shirts on it are a separate model), and a shelf at reach height for
 * folded clothes (DropPoint).
 */

import { Group } from '@iwsdk/core';
import { knobBrass, railMetal, wardrobeInside, wardrobePaint } from './palette.js';
import { board, dropPoint, named, part } from '../shared/parts.js';

/** One door opened on its hinge; `side` is -1 (left) or 1 (right). */
function openDoor(side: -1 | 1, doorW: number, doorH: number, hingeX: number, hingeZ: number, baseY: number): Group {
  const thickness = 0.022;
  const door = board('Door', [doorW, doorH, thickness], wardrobePaint, (-side * doorW) / 2, baseY + doorH / 2, 0, 0.01);
  const knob = part('Knob', { type: 'sphere', radius: 0.02, segments: 12 }, knobBrass, -side * (doorW - 0.06), baseY + doorH * 0.5, thickness / 2 + 0.015);
  const hinge = named(side < 0 ? 'LeftDoor' : 'RightDoor', door, knob);
  hinge.position.set(hingeX, 0, hingeZ);
  // Swung 150 degrees about the hinge: folded out to the sides so the doors
  // frame the opening without blocking anything placed beside the wardrobe.
  hinge.rotation.y = (side * 5 * Math.PI) / 6;
  return hinge;
}

export function createWardrobe(width = 0.9, depth = 0.45, height = 1.4): Group {
  const thickness = 0.03; // board thickness
  const halfW = width / 2;
  const halfD = depth / 2;
  const innerW = width - thickness * 2;
  const plinthH = 0.07;
  const shelfY = 0.72;
  const railY = height - 0.18;

  // The frame: two sides, a top, a plinth, an inner floor and a back panel.
  const carcass = named(
    'Carcass',
    board('LeftSide', [thickness, height, depth], wardrobePaint, -halfW + thickness / 2, height / 2, 0, 0.012),
    board('RightSide', [thickness, height, depth], wardrobePaint, halfW - thickness / 2, height / 2, 0, 0.012),
    board('Top', [width + 0.03, thickness, depth + 0.02], wardrobePaint, 0, height - thickness / 2, 0, 0.012),
    board('Plinth', [innerW, plinthH, depth - 0.04], wardrobePaint, 0, plinthH / 2, -0.02, 0.01),
    board('Floor', [innerW, 0.022, depth - 0.012], wardrobeInside, 0, plinthH + 0.011, 0.006, 0.008),
    board('BackPanel', [innerW, height - thickness - plinthH, 0.012], wardrobeInside, 0, plinthH + (height - thickness - plinthH) / 2, -halfD + 0.006, 0.004),
  );

  const shelf = board('ClothesShelf', [innerW, 0.025, depth - 0.03], wardrobeInside, 0, shelfY, 0, 0.008);

  const rail = part('Rail', { type: 'cylinder', radius: 0.012, height: innerW, segments: 16 }, railMetal, 0, railY, -0.02);
  rail.rotation.z = Math.PI / 2; // lie along X between the sides
  const hanging = named('Hanging', rail);

  // Doors reach down to 1 cm above the floor, so they don't look like they float
  const doorBase = 0.01;
  const doorH = height - thickness - doorBase - 0.01;
  const doors = named(
    'Doors',
    openDoor(-1, halfW, doorH, -halfW, halfD + 0.011, doorBase),
    openDoor(1, halfW, doorH, halfW, halfD + 0.011, doorBase),
  );

  return named('Wardrobe', carcass, shelf, hanging, doors, dropPoint(0, shelfY + 0.0125, 0.02));
}
