/**
 * The room's colours. Soft, low-saturation tones keep the room calm, while
 * each storage piece keeps its own colour so the child can tell them apart.
 */

import { createSceneMaterial } from '@iwsdk/core';

const paint = (id: string, baseColor: `#${string}`, roughness = 0.85) =>
  createSceneMaterial({
    id: `room-${id}`,
    model: 'standard',
    baseColor,
    roughness,
  });

// Room shell and decor
export const wallPaint = paint('wall', '#E4EEE8');
export const trimPaint = paint('trim', '#FBF8F2', 0.6);
export const skyPane = paint('window-sky', '#BFDDF2', 0.25);
export const rugWool = paint('rug', '#C9D8EA', 1);
export const bedWood = paint('bed-wood', '#EBDCC7', 0.8);
export const linen = paint('linen', '#FBFAF7', 0.95);
export const blanketWool = paint('blanket', '#A9C8E5', 0.95);
export const deskWood = paint('desk-wood', '#E2CDAA', 0.75);
export const potClay = paint('pot', '#E7A98A', 0.8);
export const leafGreen = paint('leaf', '#8FBF95', 0.9);
export const leafDark = paint('leaf-dark', '#5F9470', 0.8);
export const soilBrown = paint('soil', '#6E5444', 1);

// Storage pieces: yellow toy box, green bookshelf, lavender wardrobe
export const toyBoxPaint = paint('toy-box', '#F4D88C', 0.7);
export const toyBoxTrim = paint('toy-box-trim', '#E8B95E', 0.65);
export const recessShade = paint('recess', '#9C7A45', 0.7);
export const shelfPaint = paint('shelf', '#BCDBC8', 0.75);
export const shelfBack = paint('shelf-back', '#E8F2EB', 0.85);
export const wardrobePaint = paint('wardrobe', '#D7CBE9', 0.75);
export const wardrobeInside = paint('wardrobe-inside', '#F3EEF8', 0.85);
export const railMetal = paint('rail', '#B7BAC4', 0.35);
export const knobBrass = paint('knob', '#E8B95E', 0.65);
