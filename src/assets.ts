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
import { createHintArrow } from './scene-assets/hint-arrow.scene-asset.js';
import { createTouchZone } from './scene-assets/bathroom/touch-zone.scene-asset.js';
import { createWaterStream } from './scene-assets/bathroom/water-stream.scene-asset.js';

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

const model = (fileName: string, name: string) => ({
  url: publicAssetUrl(`models/${fileName}`),
  type: AssetType.GLTF,
  name,
});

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
  'hint-arrow': createHintArrow(),
  'bathroom-room': model('bathroom-room.glb', 'Pastel Bathroom (Grab3D, CC0)'),
  'towel-rack': model('towel-rack.glb', 'Towel rack (Quaternius, CC0)'),
  'hand-left': model('hand-left.glb', 'Cartoon Hand Left (Anastasiia Ku, CC-BY)'),
  'hand-right': model('hand-right.glb', 'Cartoon Hand Right (Anastasiia Ku, CC-BY)'),
  'water-stream': createWaterStream(),
  'touch-zone': createTouchZone(),
  // Items the child tidies up (placeholder models, see public/models/CREDITS.md)
  'teddy-bear': model('teddy-bear.glb', 'Teddy Bear'),
  'building-blocks': model('building-blocks.glb', 'Building Blocks'),
  'story-book': model('story-book.glb', 'Story Book'),
  notebook: model('notebook.glb', 'Notebook'),
  't-shirt': model('t-shirt.glb', 'T-Shirt'),
  trousers: model('trousers.glb', 'Trousers'),
  // Tidy versions, shown once the child puts the clothes away (Phase 3)
  'folded-t-shirt': model('folded-t-shirt.glb', 'Folded T-Shirt'),
  'folded-trousers': model('folded-trousers.glb', 'Folded Trousers'),
  // Already tidy: decor that sits inside the storage pieces
  'hanging-shirt-coral': model('hanging-shirt-coral.glb', 'Hanging Shirt (coral)'),
  'hanging-shirt-mint': model('hanging-shirt-mint.glb', 'Hanging Shirt (mint)'),
  'hanging-shirt-sky': model('hanging-shirt-sky.glb', 'Hanging Shirt (sky)'),
  'books-row': model('books-row.glb', 'Books Row'),
  'books-stack': model('books-stack.glb', 'Books Stack'),
  'toys-pile': model('toys-pile.glb', 'Toys Pile'),
  // Room decor
  'desk-lamp': model('desk-lamp.glb', 'Desk Lamp'),
  'alarm-clock': model('alarm-clock.glb', 'Alarm Clock'),
  'kids-chair': model('kids-chair.glb', 'Kids Chair'),
  'wall-clock': model('wall-clock.glb', 'Wall Clock'),
  // Kept from the starter: the robot may become the companion character.
  robot: {
    url: stockAssetUrl('robot', 'robot.gltf'),
    type: AssetType.GLTF,
    name: 'Robot',
    priority: 'lazy',
  },
  'mission-panel': uikitml('mission.uikitml', 'Mission Panel'),
  'item-label': uikitml('item-label.uikitml', 'Item Label'),
});
