/**
 * The game flow, in stages:
 * welcome card -> tidy the room -> "Room all tidy!" card -> wash hands in the
 * bathroom -> "All done!" card (Play Again / Exit).
 * The card hides while the child is busy. The helping is done by the guide
 * (src/guide/), putting things away by src/tidy/, and washing by src/bathroom/.
 */

import { createSystem, Object3D, Quaternion, UIKitMLAsset, Vector3, VisibilityState } from '@iwsdk/core';
import { BathroomSystem } from '../bathroom/bathroom-system.js';
import { GuideSystem } from '../guide/guide-system.js';
import { PlacementSystem } from '../tidy/placement-system.js';
import { RoomItem } from '../tidy/room-item.js';
import { VoiceSystem } from '../voice/voice-system.js';
import { ALL_DONE, ROOM_DONE, WELCOME, type Screen } from './screens.js';

type State = 'welcome' | 'tidying' | 'room-done' | 'washing' | 'done';

export class MissionSystem extends createSystem({
  items: { required: [RoomItem] },
}) {
  private panel?: UIKitMLAsset;
  private state: State = 'welcome';
  private cardHome = new Vector3(); // where the card stands in the bedroom
  private cardTurn = new Quaternion();

  init(): void {
    this.panel = this.world.getSceneObject<UIKitMLAsset>('mission-panel');
    if (!this.panel) return;
    this.cardHome.copy(this.panel.position);
    this.cardTurn.copy(this.panel.quaternion);

    this.onClick('start-button', () => this.startTidying());
    this.onClick('next-button', () => this.startWashing());
    // DEV ONLY: a button that finishes the room in one tap (hidden in the built game)
    this.onClick('skip-button', () => {
      this.startTidying();
      this.world.getSystem(PlacementSystem)?.putAllAway();
    });
    this.onClick('again-button', () => {
      this.backToBedroom();
      this.startTidying();
    });
    this.onClick('end-button', () => {
      this.world.exitXR();
      this.backToBedroom();
      this.showWelcome();
    });

    // Enter VR button: only in the browser, not while already in VR
    this.onClick('xr-button', () => this.world.launchXR());
    this.cleanupFuncs.push(
      this.world.visibilityState.subscribe((state) => {
        this.show('xr-button', state === VisibilityState.NonImmersive && this.world.xrEnabled);
        // Entering VR on the welcome card: say good morning
        if (state === VisibilityState.Visible && this.state === 'welcome') this.voice()?.say('welcome');
      }),
    );

    this.showWelcome();
  }

  update(): void {
    if (this.state === 'tidying' && this.allPutAway()) this.roomDone();
  }

  /** DEV ONLY (src/dev/skip-room.ts): skip the welcome and the room, go straight to washing. */
  devJumpToWashing(): void {
    this.world.getSystem(PlacementSystem)?.putAllAway();
    this.world.getSystem(GuideSystem)?.stop();
    this.startWashing();
  }

  private showWelcome(): void {
    this.state = 'welcome';
    this.newMess();
    this.world.getSystem(GuideSystem)?.stop();
    this.showCard(WELCOME, 'start');
  }

  private startTidying(): void {
    this.state = 'tidying';
    this.voice()?.quiet();
    this.world.getSystem(GuideSystem)?.start();
    this.show('card', false); // out of the way while tidying
  }

  private roomDone(): void {
    this.state = 'room-done';
    this.world.getSystem(GuideSystem)?.stop();
    this.showCard(ROOM_DONE, 'next');
    this.voice()?.sayNext('done');
  }

  private startWashing(): void {
    this.state = 'washing';
    this.show('card', false);
    this.world.getSystem(BathroomSystem)?.start(() => this.allDone());
  }

  private allDone(): void {
    this.state = 'done';
    this.moveCardTo('bathroom-card-spot');
    this.showCard(ALL_DONE, 'end');
  }

  /** Play Again or Exit: back to the bedroom, with a new mess. */
  private backToBedroom(): void {
    this.world.getSystem(BathroomSystem)?.leave();
    this.panel?.position.copy(this.cardHome);
    this.panel?.quaternion.copy(this.cardTurn);
    this.newMess();
  }

  /** Every item back out and messy, at new random spots. */
  private newMess(): void {
    const placement = this.world.getSystem(PlacementSystem);
    placement?.reset();
    placement?.scatter();
  }

  private moveCardTo(spotId: string): void {
    const spot = this.world.getSceneObject<Object3D>(spotId);
    if (!spot || !this.panel) return;
    this.panel.position.copy(spot.position);
    this.panel.quaternion.copy(spot.quaternion);
  }

  private allPutAway(): boolean {
    for (const item of this.queries.items.entities) if (!item.getValue(RoomItem, 'isPlaced')) return false;
    return true;
  }

  private showCard(screen: Screen, buttons: 'start' | 'next' | 'end'): void {
    this.show('card', true);
    this.panel?.getElementById('card')?.setProperties({ borderColor: screen.color });
    this.panel?.getElementById('eyebrow')?.setProperties({ color: screen.color });
    this.setText('eyebrow', screen.eyebrow);
    this.setText('title', screen.title);
    this.setText('message', screen.message);
    if (screen.button) this.setText('next-label', screen.button);
    this.show('start-button', buttons === 'start');
    this.show('skip-button', buttons === 'start' && import.meta.env.DEV);
    this.show('next-button', buttons === 'next');
    this.show('again-button', buttons === 'end');
    this.show('end-button', buttons === 'end');
  }

  private voice(): VoiceSystem | undefined {
    return this.world.getSystem(VoiceSystem);
  }

  private show(id: string, visible: boolean): void {
    this.panel?.getElementById(id)?.setProperties({ display: visible ? 'flex' : 'none' });
  }

  private setText(id: string, text: string): void {
    this.panel?.getElementById(id)?.setProperties({ text });
  }

  private onClick(id: string, handler: () => void): void {
    const element = this.panel?.getElementById(id);
    if (!element) return;
    element.addEventListener('click', handler);
    this.cleanupFuncs.push(() => element.removeEventListener('click', handler));
  }
}
