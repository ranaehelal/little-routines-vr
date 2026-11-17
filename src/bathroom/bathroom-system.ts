/**
 * Washing hands in the bathroom, after the room is tidy. The child is moved
 * to the bathroom, then each step in wash-steps.ts is said out loud with a
 * label over the thing to touch. Water, foam and drops: hand-effects.ts. Help comes before mistakes: if nothing
 * happens for a few seconds, the arrow points at it. Touching the wrong
 * thing does nothing.
 */

import { AudioSource, AudioUtils, createSystem, Hovered, LocomotionSystem, Object3D, Pressed, RayInteractable, Vector3, type Entity } from '@iwsdk/core';
import { GuideSystem } from '../guide/guide-system.js';
import { PRAISE } from '../guide/words.js';
import { VoiceSystem } from '../voice/voice-system.js';
import { HandEffects } from './hand-effects.js';
import { RINSE_SECONDS, WASH_STEPS, type WashStep } from './wash-steps.js';

const HELP_WAIT = 4; // seconds before the arrow helps
const NEXT_STEP_DELAY = 1.2; // seconds of praise before the next step
const WATER_LOUD = 0.5;
const WATER_QUIET = 0.08;

export class BathroomSystem extends createSystem({
  pressed: { required: [RayInteractable, Pressed] },
  hovered: { required: [RayInteractable, Hovered] },
  sounds: { required: [AudioSource] },
}) {
  private active = false;
  private stepIndex = 0;
  private waited = 0; // seconds on this step
  private rinsed = 0; // seconds pointing at the water
  private nextIn = -1; // seconds until the next step, -1 when not waiting
  private praiseIndex = 0;
  private onFinished?: () => void;
  private roomSpot = new Vector3(); // where the child stood in the bedroom
  private spot = new Vector3();
  private effects!: HandEffects;
  private waterQuiet = false;

  init(): void {
    this.effects = new HandEffects(this.world, this.player.gripSpaces);
    this.effects.show(false);

    this.queries.pressed.subscribe('qualify', (entity) => {
      if (this.active && this.nextIn < 0 && this.step().action === 'press' && this.isTarget(entity)) this.stepDone();
    });
  }

  /** Move the child to the bathroom and start the first step. */
  start(onFinished: () => void): void {
    this.onFinished = onFinished;
    this.active = true;
    this.stepIndex = 0;
    this.effects.show(true);
    this.roomSpot.copy(this.player.position);
    this.moveChildTo('bathroom-start');
    this.voice()?.say('wash-intro');
    this.showStep();
  }

  /** Back to the bedroom (Play Again or Exit). */
  leave(): void {
    this.active = false;
    this.nextIn = -1;
    this.effects.show(false);
    this.waterSound(false);
    this.guide()?.hideHelp();
    this.moveChild(this.roomSpot);
  }

  update(delta: number): void {
    this.effects.step(delta);
    this.duckWater();
    if (!this.active) return;

    // Praise time, then the next step
    if (this.nextIn >= 0) {
      this.nextIn -= delta;
      if (this.nextIn < 0) this.nextStep();
      return;
    }

    // Not done after a few seconds: the arrow shows where
    this.waited += delta;
    const target = this.targetObject();
    if (this.waited >= HELP_WAIT && target) this.guide()?.pointAt(target);

    // Rinsing: point at the sink until the count reaches zero
    if (this.step().action === 'hold' && this.isHovered()) {
      if (this.rinsed === 0) this.playSound(this.step().sound); // the rubbing sound, after anything being said
      const before = Math.ceil(RINSE_SECONDS - this.rinsed);
      this.rinsed += delta;
      this.effects.rinse(this.rinsed / RINSE_SECONDS);
      const left = Math.ceil(RINSE_SECONDS - this.rinsed);
      if (left !== before && left > 0 && target) this.guide()?.showLabel(target, 'Keep rubbing!', `${left}`);
      if (this.rinsed >= RINSE_SECONDS) this.stepDone();
    }
  }

  private showStep(): void {
    const step = this.step();
    this.waited = 0;
    this.rinsed = 0;
    this.guide()?.hideHelp();
    const target = this.targetObject();
    if (target) this.guide()?.showLabel(target, step.label[0], step.label[1]);
    this.voice()?.sayNext(step.line);
  }

  private stepDone(): void {
    const step = this.step();
    if (step.water !== undefined) {
      this.effects.setWater(step.water);
      this.waterSound(step.water);
    }
    if (step.then === 'soap') this.effects.soap();
    if (step.then === 'dry') this.effects.dry();
    this.guide()?.hideHelp();
    // One sound at a time: the step's sound (soap, towel), then the praise
    const praise = PRAISE[this.praiseIndex++ % PRAISE.length].line;
    if (step.action === 'press' && step.sound) this.voice()?.say(`sfx/${step.sound}`, praise);
    else this.voice()?.say(praise);
    this.nextIn = NEXT_STEP_DELAY;
  }

  private nextStep(): void {
    this.stepIndex++;
    if (this.stepIndex < WASH_STEPS.length) return this.showStep();
    this.active = false;
    this.voice()?.sayNext('wash-done');
    this.onFinished?.();
  }

  private step(): WashStep {
    return WASH_STEPS[this.stepIndex];
  }

  private targetObject(): Object3D | undefined {
    return this.world.getSceneObject<Object3D>(this.step().target);
  }

  private isTarget(entity: Entity): boolean {
    return entity.object3D !== undefined && entity.object3D === this.targetObject();
  }

  private isHovered(): boolean {
    for (const entity of this.queries.hovered.entities) if (this.isTarget(entity)) return true;
    return false;
  }

  private playSound(name: string | undefined): void {
    if (name) this.voice()?.sayNext(`sfx/${name}`);
  }

  /** The water goes quiet while the companion speaks, so only one sound is heard. */
  private duckWater(): void {
    const quiet = this.voice()?.isBusy() === true;
    if (quiet === this.waterQuiet) return;
    this.waterQuiet = quiet;
    const water = this.world.getSceneObject<Object3D>('water-stream');
    for (const entity of this.queries.sounds.entities) {
      if (entity.object3D === water) AudioUtils.setVolume(entity, quiet ? WATER_QUIET : WATER_LOUD);
    }
  }

  /** The running-water sound plays from the tap (it sits on the water-stream node). */
  private waterSound(on: boolean): void {
    const water = this.world.getSceneObject<Object3D>('water-stream');
    for (const entity of this.queries.sounds.entities) {
      if (entity.object3D !== water) continue;
      if (on) AudioUtils.play(entity, 0.3);
      else AudioUtils.stop(entity);
    }
  }

  private moveChildTo(spotId: string): void {
    const spot = this.world.getSceneObject<Object3D>(spotId);
    if (spot) this.moveChild(spot.getWorldPosition(this.spot));
  }

  /** Walking (locomotion) owns where the child stands, so move them through it. */
  private moveChild(position: Vector3): void {
    const locomotion = this.world.getSystem(LocomotionSystem);
    if (locomotion) locomotion.setPlayerPosition(position);
    else this.player.position.copy(position);
  }

  private guide(): GuideSystem | undefined {
    return this.world.getSystem(GuideSystem);
  }

  private voice(): VoiceSystem | undefined {
    return this.world.getSystem(VoiceSystem);
  }
}
