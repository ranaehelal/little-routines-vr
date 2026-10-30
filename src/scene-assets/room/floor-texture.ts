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
 * end joint and faint grain. The room shell repeats this tile across the floor.
 */
export function createPlankTexture(size = 256): DataTexture {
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
