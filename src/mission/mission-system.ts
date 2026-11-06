/**
 * The game flow, designed from autism research. The companion's card only
 * shows at the start and the end; while playing, help comes next to the item:
 * - choice: the child picks any item, and the game follows that item;
 * - a small label above the item in hand says where it goes;
 * - help before mistakes: if it is not put away after a short wait, an arrow
 *   points at the right place. The wait grows a little after each success
 *   without the arrow (fading), and goes back to short after a mistake;
 * - not sure where to start: after a while without picking anything up, the
 *   arrow points at the nearest item that is still out.
 * No timers on the child, no points lost, no harsh sounds.
 */

import { AudioUtils, createSystem, Grabbed, Object3D, UIKitMLAsset, Vector3, VisibilityState, type Entity } from '@iwsdk/core';
import { Robot } from '../robot-component.js';
import { PlacementSystem } from '../tidy/placement-system.js';
import { placeFor } from '../tidy/places.js';
import { Destination, RoomItem } from '../tidy/room-item.js';
import { HintArrow } from './hint-arrow.js';
import { ItemLabel } from './item-label.js';
import { DONE, PLACE_NAMES, PRAISE, WELCOME, type Screen } from './missions.js';

const FIRST_WAIT = 4; // seconds holding an item before the arrow helps
const WAIT_STEP = 1; // added after each success without the arrow
const LONGEST_WAIT = 8;
const PRAISE_SECONDS = 2;
const ALMOST_SECONDS = 3;
const IDLE_WAIT = 4; // seconds without holding anything before pointing at an item

type State = 'welcome' | 'playing' | 'done';

export class MissionSystem extends createSystem({
  items: { required: [RoomItem] },
  held: { required: [RoomItem, Grabbed] },
  places: { required: [Destination] },
  robot: { required: [Robot] },
}) {
  private panel?: UIKitMLAsset;
  private arrow!: HintArrow;
  private label!: ItemLabel;
  private state: State = 'welcome';
  private current?: Entity; // the item the child picked up last
  private holdTime = -1; // seconds the current item has been held, -1 when not held
  private wait = FIRST_WAIT;
  private arrowShown = false;
  private seenPlaced = new Set<Entity>();
  private seenMistakes = new Map<Entity, number>();
  private praiseIndex = 0;
  private spot = new Vector3();
  private idleTime = 0; // seconds without holding anything
  private idleHintShown = false;
  private head = new Vector3();
  private itemSpot = new Vector3();

  init(): void {
    this.arrow = new HintArrow(this.world.getSceneObject<Object3D>('hint-arrow'));
    this.label = new ItemLabel(this.world.getSceneObject<UIKitMLAsset>('item-label'), this.player.head);
    this.panel = this.world.getSceneObject<UIKitMLAsset>('mission-panel');
    if (!this.panel) return;

    this.onClick('start-button', () => this.startPlaying());
    this.onClick('again-button', () => {
      this.world.getSystem(PlacementSystem)?.reset();
      this.seenPlaced.clear();
      this.seenMistakes.clear();
      this.startPlaying();
    });
    this.onClick('end-button', () => {
      this.world.exitXR();
      this.showWelcome();
    });

    // Picked up: say where it goes, and start the short wait before the arrow
    this.queries.held.subscribe('qualify', (item) => {
      if (this.state !== 'playing') return;
      this.current = item;
      this.holdTime = 0;
      this.idleHintShown = false;
      this.arrowShown = false;
      this.arrow.hide();
      if (item.object3D) this.label.follow(item.object3D, 'Put it', this.whereOf(item));
    });

    // Let go: hide the help; if it was a mistake, update() shows it again
    this.queries.held.subscribe('disqualify', (item) => {
      if (item !== this.current) return;
      this.holdTime = -1;
      this.idleTime = 0;
      this.label.hide();
      this.arrow.hide();
    });

    // Enter VR button: only in the browser, not while already in VR
    this.onClick('xr-button', () => this.world.launchXR());
    this.cleanupFuncs.push(
      this.world.visibilityState.subscribe((state) => {
        this.show('xr-button', state === VisibilityState.NonImmersive && this.world.xrEnabled);
      }),
    );

    this.showWelcome();
  }

  update(delta: number): void {
    this.arrow.step(delta);
    this.label.step(delta);
    if (this.state !== 'playing') return;

    // Still holding it after the wait: the arrow shows the way, before any mistake
    if (this.holdTime >= 0 && this.current) {
      this.holdTime += delta;
      if (this.holdTime >= this.wait && !this.arrowShown) this.pointToPlace(this.current);
    } else {
      // Not holding anything for a while: point at an item to start with
      this.idleTime += delta;
      if (this.idleTime >= IDLE_WAIT && !this.idleHintShown) this.pointToNearestItem();
    }

    for (const item of this.queries.items.entities) {
      // Put away: praise above the place, and a soft chime
      if (item.getValue(RoomItem, 'isPlaced') && !this.seenPlaced.has(item)) {
        this.seenPlaced.add(item);
        // Fading: done without the arrow, so next time wait a little longer
        this.wait = this.arrowShown ? FIRST_WAIT : Math.min(LONGEST_WAIT, this.wait + WAIT_STEP);
        this.arrow.hide();
        this.arrowShown = false;
        this.chime();
        const praise = PRAISE[this.praiseIndex++ % PRAISE.length];
        if (this.placeTop(item)) this.label.showAt(this.spot, praise, `${this.nameOf(item)} put away`, PRAISE_SECONDS);
        if (this.left() === 0) this.finish();
      }

      // Wrong place: it glides back; show the way straight away
      const mistakes = item.getValue(RoomItem, 'mistakes') ?? 0;
      if (mistakes > (this.seenMistakes.get(item) ?? 0)) {
        this.seenMistakes.set(item, mistakes);
        this.wait = FIRST_WAIT;
        this.pointToPlace(item);
        if (item.object3D) this.label.follow(item.object3D, 'Almost! Put it', this.whereOf(item), ALMOST_SECONDS);
      }
    }
  }

  /** Idle help: arrow and label over the nearest item still out. */
  private pointToNearestItem(): void {
    this.player.head.getWorldPosition(this.head);
    let nearest: Entity | undefined;
    let best = Infinity;
    for (const item of this.queries.items.entities) {
      if (item.getValue(RoomItem, 'isPlaced') || !item.object3D) continue;
      const distance = item.object3D.getWorldPosition(this.itemSpot).distanceToSquared(this.head);
      if (distance < best) {
        best = distance;
        nearest = item;
      }
    }
    if (!nearest?.object3D) return;
    this.idleHintShown = true;
    this.arrow.showAboveItem(nearest.object3D);
    this.label.follow(nearest.object3D, 'Try this one!', this.nameOf(nearest));
  }

  /** The top of the place an item belongs in (into this.spot). */
  private placeTop(item: Entity): boolean {
    const place = placeFor(item, this.queries.places.entities);
    if (!place?.object3D) return false;
    place.object3D.getWorldPosition(this.spot);
    this.spot.y += place.getVectorView(Destination, 'size')[1];
    return true;
  }

  private pointToPlace(item: Entity): void {
    const place = placeFor(item, this.queries.places.entities);
    if (place) this.arrow.showAbove(place);
    this.arrowShown = true;
  }

  private showWelcome(): void {
    this.state = 'welcome';
    this.arrow.hide();
    this.label.hide();
    this.show('card', true);
    this.showScreen(WELCOME);
    this.showButtons('start');
  }

  private startPlaying(): void {
    this.state = 'playing';
    this.current = undefined;
    this.holdTime = -1;
    this.idleTime = 0;
    this.idleHintShown = false;
    this.wait = FIRST_WAIT;
    this.arrow.hide();
    this.label.hide();
    this.show('card', false); // out of the way while playing
  }

  /** All put away. The praise label stays up a moment by itself. */
  private finish(): void {
    this.state = 'done';
    this.show('card', true);
    this.showScreen(DONE);
    this.showButtons('end');
  }

  private left(): number {
    let count = 0;
    for (const item of this.queries.items.entities) if (!item.getValue(RoomItem, 'isPlaced')) count++;
    return count;
  }

  private chime(): void {
    for (const robot of this.queries.robot.entities) AudioUtils.play(robot);
  }

  private nameOf(item: Entity): string {
    return item.object3D?.name ?? 'item';
  }

  private whereOf(item: Entity): string {
    return PLACE_NAMES[item.getValue(RoomItem, 'place') as string];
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
