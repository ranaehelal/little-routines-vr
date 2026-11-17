/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { World } from '@iwsdk/core';
import projectOptions from 'virtual:iwsdk-project';
import { BathroomSystem } from './bathroom/bathroom-system.js';
import { GuideSystem } from './guide/guide-system.js';
import { MissionSystem } from './mission/mission-system.js';
import { PlacementSystem } from './tidy/placement-system.js';
import { SkipRoomSystem } from './dev/skip-room.js';
import { RobotSystem } from './robot.js';
import { VoiceSystem } from './voice/voice-system.js';

World.create(
  document.getElementById('scene-container') as HTMLDivElement,
  projectOptions,
).then((world) => {
  world.registerSystem(RobotSystem);
  world.registerSystem(VoiceSystem);
  world.registerSystem(PlacementSystem);
  world.registerSystem(GuideSystem);
  world.registerSystem(BathroomSystem);
  world.registerSystem(MissionSystem);
  // DEV ONLY: press P to finish the room (see src/dev/skip-room.ts)
  if (import.meta.env.DEV) world.registerSystem(SkipRoomSystem);
});
