// The galaxy: 12 named worlds in 3 sectors, linked by charted routes.
// Pure data + geometry — no drawing, no browser. Fuel and days for a jump
// come from the route distance, so every route is a real decision.

import { ROUTES, TRAVEL, WORLDS } from './config.js';

export function createGalaxy() {
  const byId = new Map();
  const worlds = WORLDS.map((w) => {
    const world = {
      ...w,
      charted: w.id === 'haven',
      scanned: false,
      explored: false,
      relicTaken: false,
      sites: [],
      neighbours: [],
    };
    byId.set(w.id, world);
    return world;
  });
  const routes = ROUTES.map(([a, b]) => {
    const wa = byId.get(a);
    const wb = byId.get(b);
    const dist = Math.hypot(wa.x - wb.x, wa.y - wb.y);
    const route = { a: wa, b: wb, dist };
    wa.neighbours.push(wb);
    wb.neighbours.push(wa);
    return route;
  });
  return { worlds, byId, routes };
}

export function jumpCost(from, to, hasEngine) {
  const dist = Math.hypot(from.x - to.x, from.y - to.y);
  let fuel = Math.max(TRAVEL.minFuel, Math.round(dist * TRAVEL.fuelPerUnit));
  if (hasEngine) fuel = Math.max(4, Math.round(fuel * 0.7));
  const days = Math.max(TRAVEL.minDays, Math.round(dist * TRAVEL.daysPerUnit));
  return { dist: Math.round(dist), fuel, days };
}

export function isRoute(from, to) {
  return from.neighbours.includes(to);
}

export function chartedCount(galaxy) {
  return galaxy.worlds.filter((w) => w.charted).length;
}

export function sectorName(world) {
  return ['Inner Reach', 'Shatter Belt', 'Deep Verge'][world.sector];
}
