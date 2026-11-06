/**
 * Building blocks shared by every procedural shape (the room furniture now,
 * the items the child picks up later): a named mesh, a softly rounded board,
 * a group, four legs, and the empty `DropPoint` marker.
 *
 * Every piece uses +Y up and +Z forward (its open side faces the child), with
 * the origin on the floor at the centre of its footprint.
 */

import { createScenePrimitiveObject, Group, Mesh, Object3D } from '@iwsdk/core';

type Geometry = Parameters<typeof createScenePrimitiveObject>[0]['geometry'];
type Material = Parameters<typeof createScenePrimitiveObject>[1];

/** One named mesh from a scene geometry recipe, placed in its parent. */
export function part(
  name: string,
  geometry: Geometry,
  material: Material,
  x = 0,
  y = 0,
  z = 0,
): Mesh {
  const mesh = createScenePrimitiveObject({ geometry }, material);
  mesh.name = name;
  mesh.position.set(x, y, z);
  return mesh;
}

/** A softly rounded board; the radius never exceeds the thinnest side. */
export function board(
  name: string,
  size: [number, number, number],
  material: Material,
  x: number,
  y: number,
  z: number,
  radius = 0.012,
): Mesh {
  const cornerRadius = Math.min(radius, Math.min(...size) / 2 - 0.001);
  return part(
    name,
    { type: 'roundedBox', size, radius: cornerRadius, segments: 3 },
    material,
    x,
    y,
    z,
  );
}

/** Empty marker for where tidied items rest; it adds no geometry or bounds. */
export function dropPoint(x: number, y: number, z: number): Object3D {
  const point = new Object3D();
  point.name = 'DropPoint';
  point.position.set(x, y, z);
  return point;
}

export function named(name: string, ...children: Object3D[]): Group {
  const group = new Group();
  group.name = name;
  if (children.length > 0) group.add(...children);
  return group;
}

/** Four round legs, one near each corner of a width x depth footprint. */
export function fourLegs(
  width: number,
  depth: number,
  height: number,
  radius: number,
  inset: number,
  material: Material,
): Group {
  const legs = named('Legs');
  for (const [lx, lz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    legs.add(
      part(
        'Leg',
        { type: 'cylinder', radius, height, segments: 16 },
        material,
        lx * (width / 2 - inset),
        height / 2,
        lz * (depth / 2 - inset),
      ),
    );
  }
  return legs;
}
