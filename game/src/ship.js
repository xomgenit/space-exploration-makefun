// The ship: fuel, hull, scrip, cargo and the six upgrades.
// Every number the HUD shows comes from here; the world rules spend and
// earn through these helpers so the resource figure is always honest.

import { ECONOMY, SHIP, UPGRADES } from './config.js';

export function createShip() {
  return {
    fuel: SHIP.startFuel,
    maxFuel: SHIP.maxFuel,
    hull: SHIP.startHull,
    maxHull: SHIP.maxHull,
    scrip: SHIP.startScrip,
    ore: 0,
    data: 0,
    samples: 0,
    cargoCap: SHIP.cargoCap,
    upgrades: new Set(),
    x: 0, y: 0, vx: 0, vy: 0, angle: -Math.PI / 2,
    thrusting: false,
  };
}

export function cargoUsed(ship) {
  return ship.ore + ship.data + ship.samples;
}

export function cargoFree(ship) {
  return ship.cargoCap - cargoUsed(ship);
}

export function has(ship, id) {
  return ship.upgrades.has(id);
}

export function damage(ship, amount) {
  const real = has(ship, 'shield') ? Math.ceil(amount / 2) : amount;
  ship.hull = Math.max(0, ship.hull - real);
  return real;
}

export function buyUpgrade(ship, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up || ship.upgrades.has(id) || ship.scrip < up.cost) return false;
  ship.scrip -= up.cost;
  ship.upgrades.add(id);
  if (id === 'cargo') ship.cargoCap += 16;
  if (id === 'tank') { ship.maxFuel += 40; ship.fuel += 40; }
  return true;
}

export function sellCargo(ship) {
  const samplePrice = has(ship, 'lab') ? ECONOMY.samplePrice * 2 : ECONOMY.samplePrice;
  const earned = ship.ore * ECONOMY.orePrice + ship.data * ECONOMY.dataPrice + ship.samples * samplePrice;
  ship.scrip += earned;
  ship.ore = 0; ship.data = 0; ship.samples = 0;
  return earned;
}

export function refuelCost(ship) {
  return (ship.maxFuel - ship.fuel) * ECONOMY.fuelPrice;
}

export function repairCost(ship) {
  return (ship.maxHull - ship.hull) * ECONOMY.repairPrice;
}
