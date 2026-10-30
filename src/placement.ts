/**
 * The tidy-up check. When the child lets go of an item:
 * - inside its own place's zone: it goes to that place's drop point and can't
 *   be picked up again (clothes swap to their folded version);
 * - anywhere else: it glides calmly back to where it was.
 */

import {
  createSystem,
  DistanceGrabbable,
  Grabbed,
  Object3D,
  Quaternion,
  RayInteractable,
  Vector3,
  type Entity,
} from '@iwsdk/core';
import { Destination, RoomItem } from './room-item.js';

const RETURN_SECONDS = 0.6;
// Side-by-side spots at a drop point, so two items don't land on top of each other
const SLOT_OFFSETS = [-0.15, 0.15, 0, -0.3, 0.3];

type Home = {
  position: Vector3;
  quaternion: Quaternion;
  from: Vector3;
  fromQuaternion: Quaternion;
  t: number; // 0..1 while gliding back, -1 when still
};

export class PlacementSystem extends createSystem({
  items: { required: [RoomItem] },
  held: { required: [RoomItem, Grabbed] },
  places: { required: [Destination] },
}) {
  private homes = new Map<Entity, Home>();
  private released: Entity[] = [];
  private slotsUsed = new Map<Entity, number>();
  private local = new Vector3();
  private target = new Vector3();
  private zone = new Vector3();
  private tidyVersions = new Map<Entity, Object3D | null>();

  init(): void {
    // Remember where an item lay the first time it is picked up
    this.queries.held.subscribe('qualify', (entity) => {
      const object = entity.object3D;
      if (!object || this.homes.has(entity)) return;
      this.homes.set(entity, {
        position: object.position.clone(),
        quaternion: object.quaternion.clone(),
        from: new Vector3(),
        fromQuaternion: new Quaternion(),
        t: -1,
      });
    });

    // Let go: decide on the next frame, after the grab system is done with it
    this.queries.held.subscribe('disqualify', (entity) => {
      this.released.push(entity);
    });
  }

  update(delta: number): void {
    // Tidy versions (folded clothes) stay hidden until their item is put away.
    // Looked up once per item, as soon as the scene has loaded them.
    for (const entity of this.queries.items.entities) {
      if (this.tidyVersions.has(entity)) continue;
      const name = entity.getValue(RoomItem, 'tidyVersion');
      if (!name) {
        this.tidyVersions.set(entity, null);
        continue;
      }
      const tidy = this.world.scene.getObjectByName(name);
      if (!tidy) continue;
      tidy.visible = entity.getValue(RoomItem, 'isPlaced') === true;
      this.tidyVersions.set(entity, tidy);
    }

    while (this.released.length > 0) {
      const entity = this.released.pop()!;
      if (!entity.active || entity.getValue(RoomItem, 'isPlaced')) continue;
      const place = this.findCorrectPlace(entity);
      if (place) this.putAway(entity, place);
      else this.startReturn(entity);
    }

    // Glide wrongly placed items back home
    for (const [entity, home] of this.homes) {
      if (home.t < 0) continue;
      const object = entity.object3D;
      if (!object) continue;
      home.t = Math.min(1, home.t + delta / RETURN_SECONDS);
      const s = home.t * home.t * (3 - 2 * home.t);
      object.position.lerpVectors(home.from, home.position, s);
      object.quaternion.slerpQuaternions(home.fromQuaternion, home.quaternion, s);
      if (home.t >= 1) home.t = -1;
    }
  }

  /** The item's own place, if it was let go inside that place's zone. */
  private findCorrectPlace(item: Entity): Entity | undefined {
    const object = item.object3D;
    if (!object) return undefined;
    const wanted = item.getValue(RoomItem, 'place');
    for (const place of this.queries.places.entities) {
      if (place.getValue(Destination, 'place') !== wanted || !place.object3D) continue;
      const size = place.getVectorView(Destination, 'size');
      const margin = place.getValue(Destination, 'margin') ?? 0;
      object.getWorldPosition(this.local);
      place.object3D.worldToLocal(this.local);
      this.zone.set(size[0] / 2 + margin, size[1] + margin, size[2] / 2 + margin);
      if (
        Math.abs(this.local.x) <= this.zone.x &&
        this.local.y >= -margin &&
        this.local.y <= this.zone.y &&
        Math.abs(this.local.z) <= this.zone.z
      ) {
        return place;
      }
    }
    return undefined;
  }

  /** Right place: settle at the drop point (or show the tidy version) and lock. */
  private putAway(item: Entity, place: Entity): void {
    item.setValue(RoomItem, 'isPlaced', true);
    if (item.hasComponent(DistanceGrabbable)) item.removeComponent(DistanceGrabbable);
    if (item.hasComponent(RayInteractable)) item.removeComponent(RayInteractable);
    const home = this.homes.get(item);
    if (home) home.t = -1;

    const object = item.object3D!;
    const tidy = this.tidyVersions.get(item);
    if (tidy) {
      tidy.visible = true;
      object.visible = false;
      console.info(`[tidy] ${object.name} put away in ${place.getValue(Destination, 'place')}`);
      return;
    }

    const placeObject = place.object3D!;
    const drop = placeObject.getObjectByName('DropPoint') ?? placeObject;
    const used = this.slotsUsed.get(place) ?? 0;
    this.slotsUsed.set(place, used + 1);
    const lift = place.getValue(Destination, 'lift') ?? 0;
    this.target.set(SLOT_OFFSETS[used % SLOT_OFFSETS.length], lift, 0);
    drop.localToWorld(this.target);
    object.parent?.worldToLocal(this.target);
    object.position.copy(this.target);
    placeObject.getWorldQuaternion(object.quaternion);
    console.info(`[tidy] ${object.name} put away in ${place.getValue(Destination, 'place')}`);
  }

  /** Wrong place (or nowhere): glide back to where it was picked up. */
  private startReturn(item: Entity): void {
    const home = this.homes.get(item);
    const object = item.object3D;
    if (!home || !object) return;
    home.from.copy(object.position);
    home.fromQuaternion.copy(object.quaternion);
    home.t = 0;
    console.info(`[tidy] ${object.name} goes back`);
  }
}
