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
  // Turn the numbers into a picture; the other lines keep it smooth from far away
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
  // The picture is 256 x 256 pixels, split into 4 planks of 64 pixels each
  const plankWidth = size / 4;
  // Each plank is a little lighter or darker (plus = lighter, minus = darker)
  const tones = [0, 7, -5, 3];
  // Where each plank ends, as a fraction of its length (different for each plank)
  const jointOffsets = [0.15, 0.62, 0.38, 0.86];
  // The basic wood colour (light beige): red 219, green 196, blue 162
  const base = [0xdb, 0xc4, 0xa2];

  // Room for every pixel: 4 numbers each (red, green, blue, opacity)
  const pixels = new Uint8Array(size * size * 4);
  // Visit every pixel: y = row, x = column
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {

      // Which plank is this pixel in? (0, 1, 2 or 3)
      const plank = Math.floor(x / plankWidth);
      // The first 2 pixels of each plank are the dark line between planks
      const sideSeam = x % plankWidth < 2;

      // Which row does this plank end on?
      const joint = Math.floor(jointOffsets[plank] * size);
      // Is this pixel on that end line? (% wraps the count around, so it never goes negative)
      const endSeam = (y - joint + size) % size < 2;

      // Wood grain: a small wave that makes the colour go up and down by 3
      const grain = Math.sin((y + plank * 37) * 0.21) * 3;
      // How much to change the colour: 26 darker on a line, otherwise plank tone + grain
      const shade = sideSeam || endSeam ? -26 : tones[plank] + grain;

      // Where this pixel's 4 numbers start inside `pixels`
      const index = (y * size + x) * 4;
      // Red, green, blue = basic colour + change, kept between 0 and 255
      for (let channel = 0; channel < 3; channel += 1) {
        pixels[index + channel] = Math.max(0, Math.min(255, Math.round(base[channel] + shade)));
      }
      // Opacity: 255 means fully solid
      pixels[index + 3] = 255;
    }
  }
  // Turn all these numbers into the floor picture
  return pixelTexture(size, pixels);
}
