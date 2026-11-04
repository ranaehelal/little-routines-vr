/**
 * The game flow on the companion's panel:
 * welcome -> toys -> books -> clothes -> room cleaned (Play Again / Exit).
 * A mission ends when all of its items are put away (PlacementSystem does that).
 */

import { createSystem, UIKitMLAsset, VisibilityState, type Entity } from '@iwsdk/core';
import { PlacementSystem } from '../tidy/placement-system.js';
import { RoomItem } from '../tidy/room-item.js';
import { DONE, MISSIONS, PRAISE, WELCOME, type Screen } from './missions.js';

const NEXT_MISSION_DELAY = 2; // seconds to enjoy the praise before moving on
const EMPTY_DOT = '#E6E8EC';

export class MissionSystem extends createSystem({
  items: { required: [RoomItem] },
}) {
  private panel?: UIKitMLAsset;
  private mission = -1; // -1 = welcome, 0..2 = missions, 3 = done
  private waitToMoveOn = -1;
  private seenPlaced = new Set<Entity>();
  private praiseIndex = 0;
  private color = '';

  init(): void {
    this.panel = this.world.getSceneObject<UIKitMLAsset>('mission-panel');
    if (!this.panel) return;

    this.onClick('start-button', () => this.startMission(0));
    this.onClick('again-button', () => {
      this.world.getSystem(PlacementSystem)?.reset();
      this.seenPlaced.clear();
      this.startMission(0);
    });
    this.onClick('end-button', () => {
      this.world.exitXR();
      this.showWelcome();
    });

    // Enter VR button: only in the browser, not while already in VR
    this.onClick('xr-button', () => this.world.launchXR());
    this.cleanupFuncs.push(
      this.world.visibilityState.subscribe((state) => {
        const inBrowser = state === VisibilityState.NonImmersive && this.world.xrEnabled;
        this.show('xr-button', inBrowser);
      }),
    );

    this.showWelcome();
  }

  update(delta: number): void {
    if (this.mission < 0 || this.mission >= MISSIONS.length) return;

    // Praise each newly tidied item
    for (const item of this.queries.items.entities) {
      if (!item.getValue(RoomItem, 'isPlaced') || this.seenPlaced.has(item)) continue;
      this.seenPlaced.add(item);
      const name = item.object3D?.name ?? 'It';
      const praise = PRAISE[this.praiseIndex++ % PRAISE.length];
      this.setText('message', `${praise} The ${name} is put away.`);
      this.updateProgress();
    }

    // Mission finished: wait a moment, then the next one
    if (this.waitToMoveOn < 0 && this.left(this.mission) === 0) this.waitToMoveOn = NEXT_MISSION_DELAY;
    if (this.waitToMoveOn >= 0) {
      this.waitToMoveOn -= delta;
      if (this.waitToMoveOn < 0) this.startMission(this.mission + 1);
    }
  }

  private showWelcome(): void {
    this.mission = -1;
    this.showScreen(WELCOME);
    this.show('progress', false);
    this.showButtons('start');
  }

  /** Go to mission `index`, skipping any that are already done. */
  private startMission(index: number): void {
    this.waitToMoveOn = -1;
    while (index < MISSIONS.length && this.left(index) === 0) index++;
    this.mission = index;
    if (index >= MISSIONS.length) {
      this.showScreen(DONE);
      this.show('progress', false);
      this.showButtons('end');
      return;
    }
    this.showScreen(MISSIONS[index]);
    this.show('progress', true);
    this.updateProgress();
    this.showButtons('none');
  }

  /** How many items of a mission are still not put away. */
  private left(index: number): number {
    let count = 0;
    for (const item of this.queries.items.entities) {
      if (item.getValue(RoomItem, 'place') === MISSIONS[index].place && !item.getValue(RoomItem, 'isPlaced')) count++;
    }
    return count;
  }

  private updateProgress(): void {
    let total = 0;
    for (const item of this.queries.items.entities) {
      if (item.getValue(RoomItem, 'place') === MISSIONS[this.mission].place) total++;
    }
    const done = total - this.left(this.mission);
    this.setText('progress-text', `${done} of ${total} done`);
    // One dot per item, filled in with the mission colour once it is put away
    for (let dot = 1; dot <= 2; dot++) {
      this.panel?.getElementById(`dot-${dot}`)?.setProperties({ backgroundColor: dot <= done ? this.color : EMPTY_DOT });
    }
  }

  private showScreen(screen: Screen): void {
    this.color = screen.color;
    this.panel?.getElementById('card')?.setProperties({ borderColor: screen.color });
    this.panel?.getElementById('eyebrow')?.setProperties({ color: screen.color });
    this.setText('eyebrow', screen.eyebrow);
    this.setText('title', screen.title);
    this.setText('message', screen.message);
  }

  private showButtons(which: 'start' | 'end' | 'none'): void {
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
