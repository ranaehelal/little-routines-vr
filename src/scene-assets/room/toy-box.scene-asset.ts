/**
 * Storage: the yellow toy box. Open on top so toys can drop in, with a darker
 * rim, a hand hold on each end and a round badge on the front.
 * DropPoint sits on the inner floor: that is where tidied toys rest.
 */

import { Group } from '@iwsdk/core';
import { recessShade, toyBoxPaint, toyBoxTrim } from './palette.js';
import { board, dropPoint, named, part } from '../shared/parts.js';

export function createToyBox(width = 0.6, depth = 0.4, height = 0.35): Group {
  const thickness = 0.025; // board thickness
  const halfW = width / 2;
  const halfD = depth / 2;
  const innerD = depth - thickness * 2;

  // A bottom board and four walls, with no lid.
  const walls = named(
    'Walls',
    board('BottomBoard', [width, thickness, depth], toyBoxPaint, 0, thickness / 2, 0, 0.008),
    board('FrontWall', [width, height, thickness], toyBoxPaint, 0, height / 2, halfD - thickness / 2, 0.01),
    board('BackWall', [width, height, thickness], toyBoxPaint, 0, height / 2, -halfD + thickness / 2, 0.01),
    board('LeftWall', [thickness, height, innerD], toyBoxPaint, -halfW + thickness / 2, height / 2, 0, 0.01),
    board('RightWall', [thickness, height, innerD], toyBoxPaint, halfW - thickness / 2, height / 2, 0, 0.01),
  );

  // A rim along the top edge of the walls.
  const rimH = 0.03;
  const rimT = 0.035;
  const rim = named(
    'Rim',
    board('RimFront', [width + 0.02, rimH, rimT], toyBoxTrim, 0, height, halfD - thickness / 2, 0.012),
    board('RimBack', [width + 0.02, rimH, rimT], toyBoxTrim, 0, height, -halfD + thickness / 2, 0.012),
    board('RimLeft', [rimT, rimH, depth + 0.02], toyBoxTrim, -halfW + thickness / 2, height, 0, 0.012),
    board('RimRight', [rimT, rimH, depth + 0.02], toyBoxTrim, halfW - thickness / 2, height, 0, 0.012),
  );

  // Hand holds: dark rounded slots just proud of each end wall.
  const holdY = height - 0.08;
  const holds = named(
    'HandHolds',
    board('HoldLeft', [0.008, 0.04, 0.13], recessShade, -halfW - 0.002, holdY, 0, 0.0035),
    board('HoldRight', [0.008, 0.04, 0.13], recessShade, halfW + 0.002, holdY, 0, 0.0035),
  );

  // A round badge on the front so the box reads as "toys", not a crate.
  const badge = part('FrontBadge', { type: 'cylinder', radius: 0.07, height: 0.008, segments: 32 }, toyBoxTrim, 0, height * 0.48, halfD + 0.003);
  badge.rotation.x = Math.PI / 2; // cylinder axis (+Y) turned to face +Z

  return named('ToyBox', walls, rim, holds, badge, dropPoint(0, thickness, 0));
}
