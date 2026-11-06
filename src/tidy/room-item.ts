/**
 * Data for the tidy-up game: which place each item belongs in, the storage
 * places themselves, and the spots where items may start. No logic here.
 */

import { createComponent, Types } from '@iwsdk/core';

export const Places = {
  ToyBox: 'ToyBox',
  Bookshelf: 'Bookshelf',
  Wardrobe: 'Wardrobe',
} as const;

export const Kinds = {
  Toy: 'Toy',
  Book: 'Book',
  Clothes: 'Clothes',
} as const;

/** Something the child picks up and puts away. */
export const RoomItem = createComponent('RoomItem', {
  place: { type: Types.Enum, enum: Places, default: Places.ToyBox, label: 'Belongs in' },
  kind: { type: Types.Enum, enum: Kinds, default: Kinds.Toy, label: 'Kind', help: 'Which spots it may be scattered to.' },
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

/** A spot where items may lie at the start of a game (picked at random each time). */
export const ItemSpot = createComponent('ItemSpot', {
  toys: { type: Types.Boolean, default: true, label: 'Toys can lie here' },
  books: { type: Types.Boolean, default: true, label: 'Books can lie here' },
  clothes: { type: Types.Boolean, default: true, label: 'Clothes can lie here' },
});
