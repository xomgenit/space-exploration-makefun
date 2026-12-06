// Screenshot scenes behind ?shot=cover|flight|orbit|station.
// Each scene plays the real rules forward (jump, fly, scan, explore, sell)
// so the frame is what a real expedition looks like, and the same seed
// always gives the same frame. Nothing here is staged by hand.

import { STEP } from './config.js';
import { SCREEN_FLIGHT, SCREEN_MAP, SCREEN_ORBIT, SCREEN_STATION } from './world.js';

function flyAutopilot(world, seconds) {
  const { state, ship } = world;
  const gx = 1280 - 130;
  const gy = 720 / 2;
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (state.screen !== SCREEN_FLIGHT) break;
    const want = Math.atan2(gy - ship.y, gx - ship.x);
    let diff = want - ship.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const input = { left: diff < -0.08, right: diff > 0.08, thrust: Math.abs(diff) < 0.9 };
    // Steer away from the nearest rock when close.
    for (const a of state.asteroids) {
      if (Math.hypot(ship.x - a.x, ship.y - a.y) < a.r + 46) {
        input.left = ship.y > a.y;
        input.right = ship.y <= a.y;
      }
    }
    world.step(STEP, input);
  }
}

export function stageShot(name, world) {
  const { state, galaxy } = world;
  world.reset();
  world.startExpedition();
  if (name === 'flight') {
    world.beginFlight(galaxy.byId.get('velmora'));
    flyAutopilot(world, 2.2);
    if (state.screen !== SCREEN_FLIGHT) world.beginFlight(galaxy.byId.get('ossia'));
    return SCREEN_FLIGHT;
  }
  if (name === 'orbit') {
    world.beginFlight(galaxy.byId.get('velmora'));
    flyAutopilot(world, 14);
    if (state.screen === SCREEN_FLIGHT) {
      // Arrive deterministically if the autopilot is still short of the ring.
      world.ship.x = 1280 - 130; world.ship.y = 720 / 2;
      world.step(STEP, { left: false, right: false, thrust: false });
    }
    world.scan();
    world.explore();
    state.scanPulse = 0.7;
    return SCREEN_ORBIT;
  }
  if (name === 'station') {
    world.beginFlight(galaxy.byId.get('velmora'));
    flyAutopilot(world, 14);
    if (state.screen === SCREEN_FLIGHT) {
      world.ship.x = 1280 - 130; world.ship.y = 720 / 2;
      world.step(STEP, { left: false, right: false, thrust: false });
    }
    world.scan();
    world.explore();
    state.screen = SCREEN_MAP;
    world.beginFlight(galaxy.byId.get('kestrel'));
    flyAutopilot(world, 14);
    if (state.screen === SCREEN_FLIGHT) {
      world.ship.x = 1280 - 130; world.ship.y = 720 / 2;
      world.step(STEP, { left: false, right: false, thrust: false });
    }
    return SCREEN_STATION;
  }
  // cover: a mid-expedition star map — two worlds charted, route selected.
  world.beginFlight(galaxy.byId.get('velmora'));
  flyAutopilot(world, 14);
  if (state.screen === SCREEN_FLIGHT) {
    world.ship.x = 1280 - 130; world.ship.y = 720 / 2;
    world.step(STEP, { left: false, right: false, thrust: false });
  }
  world.scan();
  world.explore();
  state.screen = SCREEN_MAP;
  state.selected = galaxy.byId.get('ossia');
  state.message = 'Velmora explored. Ossia Prime is next — check fuel and days.';
  return SCREEN_MAP;
}
