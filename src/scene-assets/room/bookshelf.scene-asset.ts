/**
 * Storage: the green bookshelf. Open front, three levels on a short plinth,
 * and a small plant on top. The shelves stay empty; the upper shelf, at a
 * comfortable reach, is where books go (DropPoint).
 */

import { Group } from '@iwsdk/core';
import { leafGreen, potClay, shelfBack, shelfPaint } from './palette.js';
import { board, dropPoint, named, part } from '../shared/parts.js';

export function createBookshelf(width = 0.8, depth = 0.3, height = 1.1): Group {
  const t = 0.025; // board thickness
  const halfW = width / 2;
  const halfD = depth / 2;
  const innerW = width - t * 2;
  const plinthH = 0.06;

  // Three equal levels between the bottom shelf and the top.
  const floorY = plinthH + t / 2;
  const interiorBottom = plinthH + t;
  const interiorTop = height - t;
  const level = (interiorTop - interiorBottom) / 3;
  const shelf1 = interiorBottom + level;
  const shelf2 = interiorBottom + level * 2;

  // The frame: two sides, a top, a plinth and a back panel.
  const carcass = named(
    'Carcass',
    board('LeftSide', [t, height, depth], shelfPaint, -halfW + t / 2, height / 2, 0, 0.01),
    board('RightSide', [t, height, depth], shelfPaint, halfW - t / 2, height / 2, 0, 0.01),
    board('Top', [width + 0.02, t, depth + 0.01], shelfPaint, 0, height - t / 2, 0, 0.01),
    board('Plinth', [innerW, plinthH, depth - 0.04], shelfPaint, 0, plinthH / 2, -0.02, 0.008),
    board('BackPanel', [innerW, height - t - plinthH, 0.012], shelfBack, 0, plinthH + (height - t - plinthH) / 2, -halfD + 0.006, 0.004),
  );

  const shelves = named(
    'Shelves',
    board('BottomShelf', [innerW, t, depth - 0.012], shelfPaint, 0, floorY, 0.006, 0.008),
    board('MiddleShelf', [innerW, t, depth - 0.012], shelfPaint, 0, shelf1, 0.006, 0.008),
    board('UpperShelf', [innerW, t, depth - 0.012], shelfPaint, 0, shelf2, 0.006, 0.008),
  );

  const plant = named(
    'Plant',
    part('Pot', { type: 'cylinder', radiusTop: 0.06, radiusBottom: 0.045, height: 0.1, segments: 24 }, potClay, halfW - 0.13, height + 0.05, 0),
    part('Leaves', { type: 'sphere', radius: 0.08, segments: 16 }, leafGreen, halfW - 0.13, height + 0.16, 0),
  );

  return named('Bookshelf', carcass, shelves, plant, dropPoint(0, shelf2 + t / 2, 0.01));
}
