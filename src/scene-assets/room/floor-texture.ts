/**
 * The picture on the floor: light wooden planks, drawn pixel by pixel in code
 * so the project needs no image file.
 */

import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RGBAFormat,
  SRGBColorSpace,
  UnsignedByteType,
} from '@iwsdk/core';

/** Turn the pixel numbers into a picture that stays smooth from far away. */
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

/** The same "random" number (between -1 and 1) every time for the same grid point. */
function randomAt(ix: number, iy: number, seed: number): number {
  let hash = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0;
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  hash ^= hash >>> 16;
  return ((hash >>> 0) / 4294967295) * 2 - 1;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Smooth noise (value noise): random heights on a grid of whole numbers,
 * blended softly between the 4 corners of each square.
 */
function smoothNoise(u: number, v: number, seed: number): number {
  const ix = Math.floor(u);
  const iy = Math.floor(v);
  const fx = u - ix;
  const fy = v - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const top = lerp(randomAt(ix, iy, seed), randomAt(ix + 1, iy, seed), sx);
  const bottom = lerp(randomAt(ix, iy + 1, seed), randomAt(ix + 1, iy + 1, seed), sx);
  return lerp(top, bottom, sy);
}

/**
 * One tile of floor: four planks across, each with its own tone, a staggered
 * end joint and wood grain running along the board. The room shell repeats
 * this tile across the floor.
 */
export function createPlankTexture(size = 256): DataTexture {
  // Settings: 4 planks per picture, a tone for each plank, where each plank
  // ends, and the light beige wood colour
  const plankWidth = size / 4;
  const tones = [0, 7, -5, 3];
  const jointOffsets = [0.15, 0.62, 0.38, 0.86];
  const base = [0xdb, 0xc4, 0xa2];

  // Visit every pixel (each one is 4 numbers: red, green, blue, opacity)
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {

      // Plank sides: which plank this is, and the dark line between planks
      const plank = Math.floor(x / plankWidth);
      const across = x % plankWidth;
      const sideSeam = across < 2;

      // Plank ends: how far along its board this pixel is, and the dark end line
      const joint = Math.floor(jointOffsets[plank] * size);
      const along = (y - joint + size) % size;
      const endSeam = along < 2;

      // Wood grain: sawtooth( g * (x + k * noise) ), with the noise stretched
      // along the board so the lines run lengthwise and wobble gently
      const seed = plank * 7;
      const noise =
        smoothNoise(across * 0.06, along * 0.012, seed + 1) +
        0.5 * smoothNoise(across * 0.12, along * 0.03, seed + 2);
      const t = (across + 9 * noise) / 7;
      const ring = t - Math.floor(t);
      const streak = -10 * ring ** 5;
      const patches = 3 * smoothNoise(across * 0.03, along * 0.006, seed + 3);
      const grain = streak + patches + 2;

      // Colour: lines are 26 darker, the rest is plank tone + grain,
      // kept between 0 and 255 and fully solid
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
