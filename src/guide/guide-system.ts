/**
 * The guide: help that appears next to the item while the child tidies,
 * designed from autism research. It only works while the game is playing
 * (MissionSystem calls start() and stop()).
 * - choice: the child picks any item, and the guide follows that item;
 * - a small label above the item in hand says where it goes;
 * - help before mistakes: if it is not put away after a short wait, an arrow
 *   points at the right place. The wait grows a little after each success
 *   without the arrow (fading), and goes back to short after a mistake;
 * - not sure where to start: after a while without picking anything up, the
 *   arrow points at one of the nearest items still out, picked at random.
 * No timers on the child, no points lost, no harsh sounds.
 */

import { createSystem, Grabbed, Object3D, UIKitMLAsset, Vector3, type Entity } from '@iwsdk/core';
import { placeFor } from '../tidy/places.js';
import { Destination, RoomItem } from '../tidy/room-item.js';
import { HintArrow } from './hint-arrow.js';
import { ItemLabel } from './item-label.js';
import { VoiceSystem } from '../voice/voice-system.js';
import { itemLine, PRAISE, WHERE } from './words.js';

const FIRST_WAIT = 4; // seconds holding an item before the arrow helps
const WAIT_STEP = 1; // added after each success without the arrow
const LONGEST_WAIT = 8;
const NEARBY_CHOICES = 3; // the idle hint picks one of this many nearest items
const IDLE_WAIT = 4; // seconds without holding anything before pointing at an item
const PRAISE_SECONDS = 2;
const ALMOST_SECONDS = 3;

export class GuideSystem extends createSystem({
  items: { required: [RoomItem] },
  held: { required: [RoomItem, Grabbed] },
  places: { required: [Destination] },
}) {
  private arrow!: HintArrow;
  private label!: ItemLabel;
  private active = false;
  private current?: Entity; // the item the child picked up last
  private holdTime = -1; // seconds the current item has been held, -1 when not held
  private idleTime = 0; // seconds without holding anything
  private wait = FIRST_WAIT;
  private arrowShown = false;
  private idleHintShown = false;
  private seenPlaced = new Set<Entity>();
  private seenMistakes = new Map<Entity, number>();
  private praiseIndex = 0;
  private spot = new Vector3();
  private choices: Entity[] = []; // reused lists for the idle hint
  private distances: number[] = [];
  private head = new Vector3();
  private itemSpot = new Vector3();

  init(): void {
    this.arrow = new HintArrow(this.world.getSceneObject<Object3D>('hint-arrow'));
    this.label = new ItemLabel(this.world.getSceneObject<UIKitMLAsset>('item-label'), this.player.head);

    // Picked up: say where it goes, and start the short wait before the arrow
    this.queries.held.subscribe('qualify', (item) => {
      if (!this.active) return;
      this.current = item;
      this.holdTime = 0;
      this.arrowShown = false;
      this.idleHintShown = false;
      this.arrow.hide();
      if (item.object3D) this.label.follow(item.object3D, 'Put it', this.whereOf(item));
      this.voice()?.say(itemLine(this.nameOf(item)), this.placeLine(item));
    });

    // Let go: hide the help; if it was a mistake, update() shows it again
    this.queries.held.subscribe('disqualify', (item) => {
      if (item !== this.current) return;
      this.holdTime = -1;
      this.idleTime = 0;
      this.label.hide();
      this.arrow.hide();
    });
  }

  /** The game starts (or starts again): forget everything from before. */
  start(): void {
    this.active = true;
    this.current = undefined;
    this.holdTime = -1;
    this.idleTime = 0;
    this.idleHintShown = false;
    this.wait = FIRST_WAIT;
    this.seenPlaced.clear();
    this.seenMistakes.clear();
    this.arrow.hide();
    this.label.hide();
  }

  /** The game is over. A praise label still on screen hides by itself. */
  stop(): void {
    this.active = false;
    this.arrow.hide();
  }

  /** For other tasks (like washing hands): the label over something. */
  showLabel(object: Object3D, line1: string, line2: string): void {
    this.label.follow(object, line1, line2);
  }

  /** For other tasks: the arrow over something. */
  pointAt(object: Object3D): void {
    this.arrow.showAboveItem(object);
  }

  hideHelp(): void {
    this.arrow.hide();
    this.label.hide();
  }

  update(delta: number): void {
    this.arrow.step(delta);
    this.label.step(delta);
    if (!this.active) return;

    if (this.holdTime >= 0 && this.current) {
      // Still holding it after the wait: the arrow shows the way, before any mistake
      this.holdTime += delta;
      if (this.holdTime >= this.wait && !this.arrowShown) {
        this.pointToPlace(this.current);
        this.voice()?.sayNext('follow-arrow');
      }
    } else {
      // Not holding anything for a while: point at an item to start with
      this.idleTime += delta;
      if (this.idleTime >= IDLE_WAIT && !this.idleHintShown) this.pointToNearbyItem();
    }

    for (const item of this.queries.items.entities) {
      if (item.getValue(RoomItem, 'isPlaced') && !this.seenPlaced.has(item)) this.onPutAway(item);
      const mistakes = item.getValue(RoomItem, 'mistakes') ?? 0;
      if (mistakes > (this.seenMistakes.get(item) ?? 0)) this.onMistake(item, mistakes);
    }
  }

  /** Put away: praise above the place, and a soft chime. */
  private onPutAway(item: Entity): void {
    this.seenPlaced.add(item);
    // Fading: done without the arrow, so next time wait a little longer
    this.wait = this.arrowShown ? FIRST_WAIT : Math.min(LONGEST_WAIT, this.wait + WAIT_STEP);
    this.arrow.hide();
    this.arrowShown = false;
    const praise = PRAISE[this.praiseIndex++ % PRAISE.length];
    this.voice()?.say('sfx/chime', praise.line); // chime first, then the praise
    if (this.placeTop(item)) this.label.showAt(this.spot, praise.text, `${this.nameOf(item)} put away`, PRAISE_SECONDS);
  }

  /** Wrong place: it glides back; show the way straight away. */
  private onMistake(item: Entity, mistakes: number): void {
    this.seenMistakes.set(item, mistakes);
    this.wait = FIRST_WAIT;
    this.pointToPlace(item);
    if (item.object3D) this.label.follow(item.object3D, 'Almost! Put it', this.whereOf(item), ALMOST_SECONDS);
    this.voice()?.say('almost', this.placeLine(item));
  }

  /** Idle help: arrow and label over one of the nearest items still out, picked at random. */
  private pointToNearbyItem(): void {
    const count = this.findNearestItems(NEARBY_CHOICES);
    const pick = this.choices[Math.floor(Math.random() * count)];
    if (!pick?.object3D) return;
    this.idleHintShown = true;
    this.arrow.showAboveItem(pick.object3D);
    this.label.follow(pick.object3D, 'Try this one!', this.nameOf(pick));
    this.voice()?.say('try-this', itemLine(this.nameOf(pick)));
  }

  /**
   * Put the `how many` items still out that are nearest the child at the start
   * of this.choices, nearest first. Returns how many there are (fewer if
   * fewer items are left).
   */
  private findNearestItems(howMany: number): number {
    // Every item still out, with how far it is from the child
    this.player.head.getWorldPosition(this.head);
    this.choices.length = 0;
    this.distances.length = 0;
    for (const item of this.queries.items.entities) {
      if (item.getValue(RoomItem, 'isPlaced') || !item.object3D) continue;
      this.choices.push(item);
      this.distances.push(item.object3D.getWorldPosition(this.itemSpot).distanceToSquared(this.head));
    }
    // Bring the nearest ones to the front, one at a time
    const count = Math.min(howMany, this.choices.length);
    for (let place = 0; place < count; place++) {
      let nearest = place;
      for (let other = place + 1; other < this.choices.length; other++) {
        if (this.distances[other] < this.distances[nearest]) nearest = other;
      }
      [this.choices[place], this.choices[nearest]] = [this.choices[nearest], this.choices[place]];
      [this.distances[place], this.distances[nearest]] = [this.distances[nearest], this.distances[place]];
    }
    return count;
  }

  private pointToPlace(item: Entity): void {
    const place = placeFor(item, this.queries.places.entities);
    if (place) this.arrow.showAbove(place);
    this.arrowShown = true;
  }

  /** The top of the place an item belongs in (into this.spot). */
  private placeTop(item: Entity): boolean {
    const place = placeFor(item, this.queries.places.entities);
    if (!place?.object3D) return false;
    place.object3D.getWorldPosition(this.spot);
    this.spot.y += place.getVectorView(Destination, 'size')[1];
    return true;
  }

  private nameOf(item: Entity): string {
    return item.object3D?.name ?? 'item';
  }

  private placeLine(item: Entity): string {
    return WHERE[item.getValue(RoomItem, 'place') as string].line;
  }

  private voice(): VoiceSystem | undefined {
    return this.world.getSystem(VoiceSystem);
  }

  private whereOf(item: Entity): string {
    return WHERE[item.getValue(RoomItem, 'place') as string].text;
  }
}
