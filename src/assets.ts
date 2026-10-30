/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { AssetType, defineAssets } from '@iwsdk/core';
import { createKidsBed } from './scene-assets/room/bed.scene-asset.js';
import { createBookshelf } from './scene-assets/room/bookshelf.scene-asset.js';
import { createKidsDesk } from './scene-assets/room/desk.scene-asset.js';
import { createRoomShell } from './scene-assets/room/room-shell.scene-asset.js';
import { createRug } from './scene-assets/room/rug.scene-asset.js';
import { createToyBox } from './scene-assets/room/toy-box.scene-asset.js';
import { createWardrobe } from './scene-assets/room/wardrobe.scene-asset.js';

const publicAssetUrl = (filePath: string): string =>
  `${import.meta.env.BASE_URL}${filePath.replace(/^\/+/u, '')}`;
const DEFAULT_STOCK_ASSET_BASE =
  'https://cdn.jsdelivr.net/npm/@iwsdk/example-assets@0.4.2/assets';
const configuredStockAssetBase =
  import.meta.env.VITE_IWSDK_EXAMPLE_ASSET_BASE_URL?.trim();
const stockAssetBase = (
  configuredStockAssetBase || DEFAULT_STOCK_ASSET_BASE
).replace(/\/+$/u, '');

function stockAssetUrl(assetId: string, fileName: string): string {
  return `${stockAssetBase}/${assetId}/${fileName}`;
}

const uikitml = (fileName: string, name: string) => ({
  url: publicAssetUrl(`ui/${fileName}`),
  type: AssetType.UIKitML,
  name,
});

export default defineAssets({
  'room-shell': createRoomShell(),
  rug: createRug(),
  'kids-bed': createKidsBed(),
  'kids-desk': createKidsDesk(),
  'toy-box': createToyBox(),
  bookshelf: createBookshelf(),
  wardrobe: createWardrobe(),
  // Kept from the starter: the robot may become the companion character.
  robot: {
    url: stockAssetUrl('robot', 'robot.gltf'),
    type: AssetType.GLTF,
    name: 'Robot',
    priority: 'lazy',
  },
  'welcome-panel': uikitml('welcome.uikitml', 'Welcome Panel'),
});
