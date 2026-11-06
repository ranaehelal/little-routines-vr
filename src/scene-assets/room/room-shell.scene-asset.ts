/**
 * The room itself: a light wooden floor, three painted walls with skirting,
 * and a window in the back wall. The side facing +Z stays open, so the child
 * stands inside the room.
 */

import {
  createScenePrimitiveObject,
  Group,
  MeshStandardMaterial,
  RepeatWrapping,
} from '@iwsdk/core';
import { createPlankTexture } from './floor-texture.js';
import { skyPane, trimPaint, wallPaint } from './palette.js';
import { board, named } from '../shared/parts.js';

/** A sky-blue pane in a white frame with a cross bar, set into the back wall. */
function createWindow(wallZ: number, wallHeight: number): Group {
  const paneWidth = 1.1;
  const paneHeight = 0.9;
  const cx = 0.75;
  const cy = Math.min(1.5, wallHeight - paneHeight / 2 - 0.35);
  const face = wallZ + 0.012;
  const bar = 0.06;
  const depth = 0.03;
  return named(
    'Window',
    board('Pane', [paneWidth - bar, paneHeight - bar, 0.01], skyPane, cx, cy, face, 0.004),
    board('FrameTop', [paneWidth + bar, bar, depth], trimPaint, cx, cy + paneHeight / 2, face + 0.01, 0.01),
    board('FrameBottom', [paneWidth + bar * 2, bar, depth * 2], trimPaint, cx, cy - paneHeight / 2, face + 0.02, 0.01),
    board('FrameLeft', [bar, paneHeight, depth], trimPaint, cx - paneWidth / 2, cy, face + 0.01, 0.01),
    board('FrameRight', [bar, paneHeight, depth], trimPaint, cx + paneWidth / 2, cy, face + 0.01, 0.01),
    board('CrossBarVertical', [bar * 0.6, paneHeight, depth * 0.8], trimPaint, cx, cy, face + 0.01, 0.008),
    board('CrossBarHorizontal', [paneWidth, bar * 0.6, depth * 0.8], trimPaint, cx, cy, face + 0.01, 0.008),
  );
}

export function createRoomShell(width = 4.6, depth = 4.2, height = 2.6): Group {
  // Floor: the plank tile repeats so each plank is 0.16 m wide and 1.6 m long.
  const planks = createPlankTexture();
  planks.wrapS = planks.wrapT = RepeatWrapping;
  planks.repeat.set(width / 0.64, depth / 1.6);
  const floor = createScenePrimitiveObject(
    { geometry: { type: 'plane', size: [width, depth] } },
    new MeshStandardMaterial({ map: planks, roughness: 0.85 }),
  );
  floor.name = 'Floor';
  floor.rotation.x = -Math.PI / 2; // a plane faces +Z; lay it flat facing up

  // Walls: back, left and right; nothing on the +Z side.
  const wall = 0.08;
  const halfW = width / 2;
  const halfD = depth / 2;
  const walls = named(
    'Walls',
    board('BackWall', [width + wall * 2, height, wall], wallPaint, 0, height / 2, -halfD - wall / 2, 0.01),
    board('LeftWall', [wall, height, depth], wallPaint, -halfW - wall / 2, height / 2, 0, 0.01),
    board('RightWall', [wall, height, depth], wallPaint, halfW + wall / 2, height / 2, 0, 0.01),
  );

  // Skirting: a thin white strip along the bottom of each wall.
  const skirtH = 0.09;
  const skirtT = 0.018;
  const skirting = named(
    'Skirting',
    board('BackSkirting', [width, skirtH, skirtT], trimPaint, 0, skirtH / 2, -halfD + skirtT / 2, 0.006),
    board('LeftSkirting', [skirtT, skirtH, depth], trimPaint, -halfW + skirtT / 2, skirtH / 2, 0, 0.006),
    board('RightSkirting', [skirtT, skirtH, depth], trimPaint, halfW - skirtT / 2, skirtH / 2, 0, 0.006),
  );

  return named('RoomShell', floor, walls, skirting, createWindow(-halfD, height));
}
