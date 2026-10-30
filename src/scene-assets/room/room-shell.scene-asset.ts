/**
 * The room itself: a light wooden floor, three painted walls with skirting,
 * and a window in the back wall. The side facing +Z stays open, so the child
 * stands inside the room.
 */

import {
  createScenePrimitiveObject,
  DataTexture,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
  UnsignedByteType,
} from '@iwsdk/core';
import { skyPane, trimPaint, wallPaint } from './palette.js';
import { board, named } from './parts.js';

/** sRGB texture from RGBA pixels, filtered like an image texture. */
function pixelTexture(size: number, pixels: Uint8Array): DataTexture {
  const texture = new DataTexture(pixels, size, size, RGBAFormat, UnsignedByteType);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * One tile of floor: four planks across, each with its own tone, a staggered
 * end joint and faint grain. Drawn pixel by pixel, so it needs no image file.
 */
function createPlankTexture(size = 256): DataTexture {
  const plankWidth = size / 4;
  const tones = [0, 7, -5, 3];
  const jointOffsets = [0.15, 0.62, 0.38, 0.86];
  const base = [0xdb, 0xc4, 0xa2];
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const plank = Math.floor(x / plankWidth);
      const sideSeam = x % plankWidth < 2;
      const joint = Math.floor(jointOffsets[plank] * size);
      const endSeam = (y - joint + size) % size < 2;
      const grain = Math.sin((y + plank * 37) * 0.21) * 3;
      const shade = sideSeam || endSeam ? -26 : tones[plank] + grain;
      const index = (y * size + x) * 4;
      for (let channel = 0; channel < 3; channel += 1) {
        pixels[index + channel] = Math.max(0, Math.min(255, Math.round(base[channel] + shade)));
      }
      pixels[index + 3] = 255;
    }
  }
  return pixelTexture(size, pixels);
}

/** A sky-blue pane in a white frame with a cross bar, set into the back wall. */
function createWindow(wallZ: number, wallHeight: number): Group {
  const w = 1.1;
  const h = 0.9;
  const cx = 0.75;
  const cy = Math.min(1.5, wallHeight - h / 2 - 0.35);
  const face = wallZ + 0.012;
  const bar = 0.06;
  const depth = 0.03;
  return named(
    'Window',
    board('Pane', [w - bar, h - bar, 0.01], skyPane, cx, cy, face, 0.004),
    board('FrameTop', [w + bar, bar, depth], trimPaint, cx, cy + h / 2, face + 0.01, 0.01),
    board('FrameBottom', [w + bar * 2, bar, depth * 2], trimPaint, cx, cy - h / 2, face + 0.02, 0.01),
    board('FrameLeft', [bar, h, depth], trimPaint, cx - w / 2, cy, face + 0.01, 0.01),
    board('FrameRight', [bar, h, depth], trimPaint, cx + w / 2, cy, face + 0.01, 0.01),
    board('CrossBarVertical', [bar * 0.6, h, depth * 0.8], trimPaint, cx, cy, face + 0.01, 0.008),
    board('CrossBarHorizontal', [w, bar * 0.6, depth * 0.8], trimPaint, cx, cy, face + 0.01, 0.008),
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
