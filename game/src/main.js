// Boot, fixed-step loop and screen actions. The world holds the rules;
// this file only feeds it input and asks the renderer to draw.

import { BEST_KEY, ECONOMY, STEP, UPGRADES } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_ARRIVE, EVENT_DISCOVERY, EVENT_HIT, EVENT_SCAN, SCREEN_JOURNAL, SCREEN_MAP, SCREEN_ORBIT, SCREEN_OVER, SCREEN_STATION, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { buyUpgrade, refuelCost, repairCost, sellCargo } from './ship.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) | 0;
const shot = params.get('shot');
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function announce() {
  status.textContent = world.state.message;
}

function handleAction(action) {
  const { state, ship, galaxy } = world;
  if (action === 'restart') { world.reset(); announce(); return; }
  if (state.screen === SCREEN_TITLE && (action === 'confirm' || action === 'click')) {
    world.startExpedition(); audio.click(); announce(); return;
  }
  if ((state.screen === SCREEN_WIN || state.screen === SCREEN_OVER) && action === 'confirm') {
    world.reset(); announce(); return;
  }
  if (action === 'journal') {
    if (state.screen === SCREEN_JOURNAL) state.screen = state.prevScreen || SCREEN_MAP;
    else { state.prevScreen = state.screen; state.screen = SCREEN_JOURNAL; }
    audio.click(); return;
  }
  if (action === 'map') {
    if (state.screen === SCREEN_ORBIT || state.screen === SCREEN_STATION || state.screen === SCREEN_JOURNAL) {
      state.screen = SCREEN_MAP;
      state.message = 'Pick a route. Fuel and days are shown before you jump.';
      audio.click(); announce();
    }
    return;
  }
  if (state.screen === SCREEN_MAP) {
    if (action === 'click') {
      const mx = input.mouse.x; const my = input.mouse.y;
      for (const w of galaxy.worlds) {
        if (Math.hypot(mx - w.x, my - w.y) < 44) { state.selected = w; audio.click(); break; }
      }
    }
    if (action === 'confirm' && state.selected) {
      if (world.beginFlight(state.selected)) audio.click();
      announce();
    }
    return;
  }
  if (state.screen === SCREEN_ORBIT) {
    if (action === 'scan') { world.scan(); audio.scan(); announce(); }
    if (action === 'explore') { const e = world.explore(); if (e & EVENT_DISCOVERY) audio.discovery(); announce(); }
    return;
  }
  if (state.screen === SCREEN_STATION && action.startsWith('digit:')) {
    const n = Number(action.slice(6));
    if (n === 1) {
      const cost = refuelCost(ship);
      if (cost > 0 && ship.scrip >= cost) { ship.scrip -= cost; ship.fuel = ship.maxFuel; state.message = 'Tanks full.'; }
      else if (cost === 0) state.message = 'Tanks already full.';
      else state.message = `Refuel needs ${cost} scrip — sell cargo first.`;
    } else if (n === 2) {
      const cost = repairCost(ship);
      if (cost > 0 && ship.scrip >= cost) { ship.scrip -= cost; ship.hull = ship.maxHull; state.message = 'Hull patched to full.'; }
      else if (cost === 0) state.message = 'Hull already sound.';
      else state.message = `Repair needs ${cost} scrip.`;
    } else if (n === 3) {
      const earned = sellCargo(ship);
      state.message = earned ? `Cargo sold for ${earned} scrip.` : 'Nothing to sell.';
      if (earned) world.log(`Sold cargo at ${state.current.name} for ${earned} scrip.`);
    } else if (n >= 4 && n <= 9) {
      const up = UPGRADES[n - 4];
      if (up && buyUpgrade(ship, up.id)) { state.message = `Installed: ${up.name}.`; world.log(`Bought ${up.name} at ${state.current.name}.`); }
      else if (up) state.message = ship.upgrades.has(up.id) ? `${up.name} already installed.` : `${up.name} needs ${up.cost} scrip.`;
    }
    audio.click(); announce();
  }
}

const input = createInput(canvas, handleAction);

if (shot) {
  stageShot(shot, world);
  renderer.draw(world.state, world.ship, world.galaxy);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      const events = world.step(STEP, input.keys);
      if (events & EVENT_HIT) audio.hit();
      if (events & EVENT_ARRIVE) { audio.arrive(); announce(); }
      acc -= STEP;
    }
    renderer.draw(world.state, world.ship, world.galaxy);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Best score, this browser only.
try {
  const best = Number(localStorage.getItem(BEST_KEY) || 0);
  if (world.state.score > best) localStorage.setItem(BEST_KEY, String(world.state.score));
} catch { /* private mode: no best score, no harm */ }
void ECONOMY;
void EVENT_SCAN;
