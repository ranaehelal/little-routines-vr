/**
 * Storage: the green bookshelf. Open front, three levels on a short plinth,
 * and a small plant on top. The shelves stay empty; the upper shelf, at a
 * comfortable reach, is where books go (DropPoint).
 */

import { Group } from '@iwsdk/core';
import { shelfBack, shelfPaint } from './palette.js';
import { createPottedPlant } from './plant.js';
import { board, dropPoint, named } from '../shared/parts.js';

export function createBookshelf(width = 0.8, depth = 0.3, height = 1.1): Group {
  const thickness = 0.025; // board thickness
  const halfW = width / 2;
  const halfD = depth / 2;
  const innerW = width - thickness * 2;
  const plinthH = 0.06;

  // Three equal levels between the bottom shelf and the top.
  const floorY = plinthH + thickness / 2;
  const interiorBottom = plinthH + thickness;
  const interiorTop = height - thickness;
  const level = (interiorTop - interiorBottom) / 3;
  const shelf1 = interiorBottom + level;
  const shelf2 = interiorBottom + level * 2;

  // The frame: two sides, a top, a plinth and a back panel.
  const carcass = named(
    'Carcass',
    board('LeftSide', [thickness, height, depth], shelfPaint, -halfW + thickness / 2, height / 2, 0, 0.01),
    board('RightSide', [thickness, height, depth], shelfPaint, halfW - thickness / 2, height / 2, 0, 0.01),
    board('Top', [width + 0.02, thickness, depth + 0.01], shelfPaint, 0, height - thickness / 2, 0, 0.01),
    board('Plinth', [innerW, plinthH, depth - 0.04], shelfPaint, 0, plinthH / 2, -0.02, 0.008),
    board('BackPanel', [innerW, height - thickness - plinthH, 0.012], shelfBack, 0, plinthH + (height - thickness - plinthH) / 2, -halfD + 0.006, 0.004),
  );

  const shelves = named(
    'Shelves',
    board('BottomShelf', [innerW, thickness, depth - 0.012], shelfPaint, 0, floorY, 0.006, 0.008),
    board('MiddleShelf', [innerW, thickness, depth - 0.012], shelfPaint, 0, shelf1, 0.006, 0.008),
    board('UpperShelf', [innerW, thickness, depth - 0.012], shelfPaint, 0, shelf2, 0.006, 0.008),
  );

  const plant = createPottedPlant();
  plant.position.set(halfW - 0.14, height, 0);

  return named('Bookshelf', carcass, shelves, plant, dropPoint(0, shelf2 + thickness / 2, 0.01));
}
