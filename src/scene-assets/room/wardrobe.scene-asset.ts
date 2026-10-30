/**
 * Storage: the lavender wardrobe. Open front with both doors swung wide, a
 * hanging rail with two empty hangers above, and a shelf at reach height for
 * folded clothes (DropPoint).
 */

import { Group } from '@iwsdk/core';
import { knobBrass, railMetal, wardrobeInside, wardrobePaint } from './palette.js';
import { board, dropPoint, named, part } from '../shared/parts.js';

/** One door opened on its hinge; `side` is -1 (left) or 1 (right). */
function openDoor(side: -1 | 1, doorW: number, doorH: number, hingeX: number, hingeZ: number, baseY: number): Group {
  const t = 0.022;
  const door = board('Door', [doorW, doorH, t], wardrobePaint, (-side * doorW) / 2, baseY + doorH / 2, 0, 0.01);
  const knob = part('Knob', { type: 'sphere', radius: 0.02, segments: 12 }, knobBrass, -side * (doorW - 0.06), baseY + doorH * 0.5, t / 2 + 0.015);
  const hinge = named(side < 0 ? 'LeftDoor' : 'RightDoor', door, knob);
  hinge.position.set(hingeX, 0, hingeZ);
  // Swung 150 degrees about the hinge: folded out to the sides so the doors
  // frame the opening without blocking anything placed beside the wardrobe.
  hinge.rotation.y = (side * 5 * Math.PI) / 6;
  return hinge;
}

/** A plain hanger hooked over the rail: hook, neck, two sloping arms, a bar. */
function hanger(x: number, railY: number, z: number): Group {
  const span = 0.28;
  const drop = 0.07;
  const armLength = Math.hypot(span / 2, drop);
  const armTilt = Math.atan2(drop, span / 2);
  const shoulderY = railY - 0.052 - drop / 2;
  const hook = part('Hook', { type: 'torus', radius: 0.022, tube: 0.004, radialSegments: 6, tubularSegments: 24, arcDeg: 270 }, railMetal, 0, railY, 0);
  const neck = part('Neck', { type: 'cylinder', radius: 0.004, height: 0.03, segments: 8 }, railMetal, 0, railY - 0.037, 0);
  const leftArm = part('LeftArm', { type: 'cylinder', radius: 0.006, height: armLength, segments: 8 }, wardrobeInside, -span / 4, shoulderY, 0);
  leftArm.rotation.z = -(Math.PI / 2 - armTilt); // rises from the left tip to the neck
  const rightArm = part('RightArm', { type: 'cylinder', radius: 0.006, height: armLength, segments: 8 }, wardrobeInside, span / 4, shoulderY, 0);
  rightArm.rotation.z = Math.PI / 2 - armTilt;
  const bar = part('Bar', { type: 'cylinder', radius: 0.005, height: span, segments: 8 }, wardrobeInside, 0, railY - 0.052 - drop, 0);
  bar.rotation.z = Math.PI / 2; // lie along X
  const group = named('Hanger', hook, neck, leftArm, rightArm, bar);
  group.position.set(x, 0, z);
  // Turn it to run front to back, across the rail, like a real hanger
  group.rotation.y = Math.PI / 2;
  return group;
}

export function createWardrobe(width = 0.9, depth = 0.45, height = 1.4): Group {
  const t = 0.03; // board thickness
  const halfW = width / 2;
  const halfD = depth / 2;
  const innerW = width - t * 2;
  const plinthH = 0.07;
  const shelfY = 0.72;
  const railY = height - 0.18;

  // The frame: two sides, a top, a plinth, an inner floor and a back panel.
  const carcass = named(
    'Carcass',
    board('LeftSide', [t, height, depth], wardrobePaint, -halfW + t / 2, height / 2, 0, 0.012),
    board('RightSide', [t, height, depth], wardrobePaint, halfW - t / 2, height / 2, 0, 0.012),
    board('Top', [width + 0.03, t, depth + 0.02], wardrobePaint, 0, height - t / 2, 0, 0.012),
    board('Plinth', [innerW, plinthH, depth - 0.04], wardrobePaint, 0, plinthH / 2, -0.02, 0.01),
    board('Floor', [innerW, 0.022, depth - 0.012], wardrobeInside, 0, plinthH + 0.011, 0.006, 0.008),
    board('BackPanel', [innerW, height - t - plinthH, 0.012], wardrobeInside, 0, plinthH + (height - t - plinthH) / 2, -halfD + 0.006, 0.004),
  );

  const shelf = board('ClothesShelf', [innerW, 0.025, depth - 0.03], wardrobeInside, 0, shelfY, 0, 0.008);

  const rail = part('Rail', { type: 'cylinder', radius: 0.012, height: innerW, segments: 16 }, railMetal, 0, railY, -0.02);
  rail.rotation.z = Math.PI / 2; // lie along X between the sides
  const hanging = named('Hanging', rail, hanger(-0.16, railY, -0.02), hanger(0.17, railY, -0.02));

  // Doors reach down to 1 cm above the floor, so they don't look like they float
  const doorBase = 0.01;
  const doorH = height - t - doorBase - 0.01;
  const doors = named(
    'Doors',
    openDoor(-1, halfW, doorH, -halfW, halfD + 0.011, doorBase),
    openDoor(1, halfW, doorH, halfW, halfD + 0.011, doorBase),
  );

  return named('Wardrobe', carcass, shelf, hanging, doors, dropPoint(0, shelfY + 0.0125, 0.02));
}
