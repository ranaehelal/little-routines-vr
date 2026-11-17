/**
 * What the child sees while washing: cartoon hands that follow their real
 * hands, water that flows from the tap, soap foam on the hands that washes
 * away bubble by bubble as they rub under the water, and drops falling from
 * the fingertips until the towel.
 */

import { Group, Mesh, MeshStandardMaterial, Object3D, SphereGeometry, Vector3, type World } from '@iwsdk/core';

const BUBBLES_PER_HAND = 14;
const DROPS_PER_HAND = 4;
const DROP_FALL = 0.35; // metres a drop falls before starting again
// Hand models are 0.16 m long, wrist at the origin, fingers along +Y
const PALM_START = 0.03;
const PALM_LENGTH = 0.11;
const FINGERTIP = new Vector3(0, 0.15, 0);

type Hands = { left: Object3D; right: Object3D };

export class HandEffects {
  private hands: Object3D[] = [];
  private foam: Group[] = [];
  private drops: Group[] = [];
  private bubbleSpots: Vector3[] = []; // where each bubble sits on the hand
  private bubbleSizes: number[] = [];
  private water?: Object3D;
  private time = 0;
  private foamAmount = 0; // 0 = clean, 1 = full of soap
  private wet = false;
  private handSpot = new Vector3();
  private tipSpot = new Vector3();
  private turnFingersForward = -Math.PI / 2; // the models point up; turn them to point ahead

  constructor(
    world: World,
    private grips: Hands,
  ) {
    for (const id of ['hand-left', 'hand-right']) {
      const hand = world.getSceneObject<Object3D>(id);
      if (hand) this.hands.push(hand);
    }
    this.water = world.getSceneObject<Object3D>('water-stream');

    // Bubbles spread over both sides of the palm and fingers
    for (let index = 0; index < BUBBLES_PER_HAND; index++) {
      const angle = index * 2.4; // golden angle: an even, natural-looking spread
      const along = (index + 0.5) / BUBBLES_PER_HAND;
      this.bubbleSpots.push(new Vector3(Math.sin(angle) * 0.035, PALM_START + along * PALM_LENGTH, Math.cos(angle) * 0.024));
      this.bubbleSizes.push(0.014 + (index % 3) * 0.005);
    }

    // Foam and drops are made here once, then only shown, hidden and moved
    const foamPaint = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.25, transparent: true, opacity: 0.92 });
    const dropPaint = new MeshStandardMaterial({ color: '#8fd3f4', roughness: 0.1, transparent: true, opacity: 0.8 });
    const bubble = new SphereGeometry(1, 12, 10);
    this.hands.forEach((hand) => {
      // The foam lives on the hand, so it moves and turns with it
      const foam = this.cluster(bubble, foamPaint, BUBBLES_PER_HAND);
      hand.add(foam);
      this.foam.push(foam);
      const drops = this.cluster(bubble, dropPaint, DROPS_PER_HAND);
      world.createTransformEntity(drops);
      this.drops.push(drops);
    });
    this.reset();
  }

  /** Washing starts: show the cartoon hands. */
  show(visible: boolean): void {
    for (const hand of this.hands) hand.visible = visible;
    if (!visible) this.reset();
  }

  setWater(on: boolean): void {
    if (this.water) this.water.visible = on;
  }

  soap(): void {
    this.foamAmount = 1;
  }

  /** Rubbing under the water: the foam washes away as `progress` goes from 0 to 1. */
  rinse(progress: number): void {
    this.foamAmount = Math.max(0, 1 - progress);
    if (progress >= 1) this.wet = true;
  }

  dry(): void {
    this.wet = false;
  }

  reset(): void {
    this.foamAmount = 0;
    this.wet = false;
    this.setWater(false);
    for (const group of [...this.foam, ...this.drops]) group.visible = false;
  }

  /** Every frame: follow the hands and move the water, bubbles and drops. */
  step(delta: number): void {
    this.time += delta;
    const grips = [this.grips.left, this.grips.right];

    if (this.water?.visible) {
      // The stream wobbles a little and the splash pulses, so it looks like it flows
      const stream = this.water.children[0];
      if (stream) stream.scale.x = stream.scale.z = 1 + Math.sin(this.time * 30) * 0.12;
      const splash = this.water.children[1];
      if (splash) splash.scale.x = splash.scale.z = 1 + Math.sin(this.time * 12) * 0.25;
    }

    this.hands.forEach((hand, side) => {
      if (!hand.visible) return;
      grips[side].getWorldPosition(this.handSpot);
      hand.position.copy(this.handSpot);
      hand.parent?.worldToLocal(hand.position);
      grips[side].getWorldQuaternion(hand.quaternion);
      hand.rotateX(this.turnFingersForward);
      this.moveFoam(this.foam[side]);
      hand.updateMatrixWorld();
      this.moveDrops(this.drops[side], hand, delta);
    });
  }

  /**
   * Full foam shows every bubble. While rinsing, bubbles wash away one at a
   * time (the last ones first), each shrinking quickly as it goes; the rest
   * keep their size and gently breathe.
   */
  private moveFoam(foam: Group): void {
    foam.visible = this.foamAmount > 0;
    if (!foam.visible) return;
    foam.children.forEach((bubble, index) => {
      const left = Math.min(1, Math.max(0, this.foamAmount * BUBBLES_PER_HAND - index));
      bubble.visible = left > 0;
      if (!bubble.visible) return;
      const breathe = 1 + Math.sin(this.time * 4 + index) * 0.12;
      bubble.position.copy(this.bubbleSpots[index]);
      bubble.scale.setScalar(this.bubbleSizes[index] * left * breathe);
    });
  }

  /** Wet hands: drops fall from the fingertips, then start again. */
  private moveDrops(drops: Group, hand: Object3D, delta: number): void {
    drops.visible = this.wet;
    if (!drops.visible) return;
    drops.position.copy(hand.localToWorld(this.tipSpot.copy(FINGERTIP)));
    drops.children.forEach((drop, index) => {
      drop.position.y -= delta * (0.5 + index * 0.1);
      if (drop.position.y < -DROP_FALL || drop.position.y > 0) {
        drop.position.set((index - 1.5) * 0.012, 0, (index % 2) * 0.01);
      }
      drop.scale.setScalar(0.009);
    });
  }

  private cluster(shape: SphereGeometry, paint: MeshStandardMaterial, count: number): Group {
    const group = new Group();
    for (let index = 0; index < count; index++) group.add(new Mesh(shape, paint));
    return group;
  }
}
