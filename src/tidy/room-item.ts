/**
 * Data for the tidy-up game: which place each item belongs in, and the
 * storage places themselves. No logic here; PlacementSystem reads these.
 */

import { createComponent, Types } from '@iwsdk/core';

export const Places = {
  ToyBox: 'ToyBox',
  Bookshelf: 'Bookshelf',
  Wardrobe: 'Wardrobe',
} as const;

/** Something the child picks up and puts away. */
export const RoomItem = createComponent('RoomItem', {
  place: { type: Types.Enum, enum: Places, default: Places.ToyBox, label: 'Belongs in' },
  tidyVersion: {
    type: Types.String,
    default: '',
    label: 'Tidy version',
    help: 'Name of a scene node shown instead of this item once it is put away (e.g. folded clothes). Leave empty to move the item itself.',
  },
  isPlaced: { type: Types.Boolean, default: false, label: 'Put away' },
  mistakes: { type: Types.Int16, default: 0, label: 'Wrong tries', help: 'Times it was let go in the wrong place.' },
});

/** A storage place. Its drop zone is a box around the piece, a bit bigger than it. */
export const Destination = createComponent('Destination', {
  place: { type: Types.Enum, enum: Places, default: Places.ToyBox, label: 'Place' },
  size: { type: Types.Vec3, default: [0.6, 0.4, 0.4], label: 'Size (m)', help: 'Width, height and depth of the piece.' },
  margin: { type: Types.Float32, default: 0.2, min: 0, max: 1, step: 0.05, label: 'Extra zone (m)' },
  lift: { type: Types.Float32, default: 0, min: 0, max: 1, step: 0.01, label: 'Lift above drop point (m)' },
});
