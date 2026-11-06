/**
 * The game flow: welcome card -> playing -> "Room cleaned!" card.
 * The card only shows at the start and the end, so the room stays clear
 * while the child tidies. During play, the guide (src/guide/) does the
 * helping, and the placement system (src/tidy/) puts things away.
 */

import { createSystem, UIKitMLAsset, VisibilityState } from '@iwsdk/core';
import { GuideSystem } from '../guide/guide-system.js';
import { PlacementSystem } from '../tidy/placement-system.js';
import { RoomItem } from '../tidy/room-item.js';
import { VoiceSystem } from '../voice/voice-system.js';
import { DONE, WELCOME, type Screen } from './screens.js';

type State = 'welcome' | 'playing' | 'done';

export class MissionSystem extends createSystem({
  items: { required: [RoomItem] },
}) {
  private panel?: UIKitMLAsset;
  private state: State = 'welcome';

  init(): void {
    this.panel = this.world.getSceneObject<UIKitMLAsset>('mission-panel');
    if (!this.panel) return;

    this.onClick('start-button', () => this.startPlaying());
    this.onClick('again-button', () => {
      this.newMess();
      this.startPlaying();
    });
    this.onClick('end-button', () => {
      this.world.exitXR();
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
    if (this.state === 'playing' && this.allPutAway()) this.finish();
  }

  private showWelcome(): void {
    this.state = 'welcome';
    this.newMess();
    this.world.getSystem(GuideSystem)?.stop();
    this.show('card', true);
    this.showScreen(WELCOME);
    this.showButtons('start');
  }

  private startPlaying(): void {
    this.state = 'playing';
    this.voice()?.quiet();
    this.world.getSystem(GuideSystem)?.start();
    this.show('card', false); // out of the way while playing
  }

  private finish(): void {
    this.state = 'done';
    this.world.getSystem(GuideSystem)?.stop();
    this.show('card', true);
    this.showScreen(DONE);
    this.showButtons('end');
    this.voice()?.sayNext('done'); // after the last praise
  }

  private voice(): VoiceSystem | undefined {
    return this.world.getSystem(VoiceSystem);
  }

  /** Every item back out and messy, at new random spots. */
  private newMess(): void {
    const placement = this.world.getSystem(PlacementSystem);
    placement?.reset();
    placement?.scatter();
  }

  private allPutAway(): boolean {
    for (const item of this.queries.items.entities) if (!item.getValue(RoomItem, 'isPlaced')) return false;
    return true;
  }

  private showScreen(screen: Screen): void {
    this.panel?.getElementById('card')?.setProperties({ borderColor: screen.color });
    this.panel?.getElementById('eyebrow')?.setProperties({ color: screen.color });
    this.setText('eyebrow', screen.eyebrow);
    this.setText('title', screen.title);
    this.setText('message', screen.message);
  }

  private showButtons(which: 'start' | 'end'): void {
    this.show('start-button', which === 'start');
    this.show('again-button', which === 'end');
    this.show('end-button', which === 'end');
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
