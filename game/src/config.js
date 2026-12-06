// Starfall Cartographer — every tuning number, name and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule depends on the screen size. Deterministic: the
// galaxy is built from a seed, never from the clock or the network.

export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const SHIP = {
  startFuel: 100,
  maxFuel: 100,
  startHull: 100,
  maxHull: 100,
  startScrip: 120,
  cargoCap: 24,
  thrust: 340,
  drag: 0.55,
  turnRate: 3.4,
  radius: 16,
};

export const TRAVEL = {
  fuelPerUnit: 0.16,
  daysPerUnit: 0.045,
  minFuel: 6,
  minDays: 1,
};

export const ECONOMY = {
  fuelPrice: 2,
  repairPrice: 3,
  orePrice: 9,
  dataPrice: 14,
  samplePrice: 11,
  rescueFee: 60,
};

export const UPGRADES = [
  { id: 'engine', name: 'Ion Engine Mk II', cost: 140, blurb: 'Burns 30% less fuel on every jump' },
  { id: 'scanner', name: 'Deep Scanner', cost: 110, blurb: 'Scans reveal hidden sites and relics' },
  { id: 'cargo', name: 'Cargo Bay +16', cost: 90, blurb: 'Carry 16 more ore, data and samples' },
  { id: 'shield', name: 'Aegis Shield', cost: 120, blurb: 'Halves asteroid and storm damage' },
  { id: 'lab', name: 'Xenolab', cost: 100, blurb: 'Samples sell for double scrip' },
  { id: 'tank', name: 'Reserve Tank', cost: 130, blurb: '+40 maximum fuel' },
];

export const SECTORS = [
  { id: 'reach', name: 'Inner Reach', color: '#7dd3fc', blurb: 'Charted lanes. Safe, picked clean.' },
  { id: 'belt', name: 'Shatter Belt', color: '#fbbf24', blurb: 'Broken worlds. Rich ore, rough flying.' },
  { id: 'verge', name: 'Deep Verge', color: '#c4b5fd', blurb: 'Uncharted dark. Relics wait out here.' },
];

// The 12 worlds. Positions are on the 1280x720 star map; routes link neighbours.
export const WORLDS = [
  { id: 'haven', name: 'Haven Anchorage', kind: 'station', sector: 0, x: 150, y: 420, hue: '#7dd3fc', hazard: 0, ore: 0, data: 0, samples: 0, relic: null, lore: 'Home port. Fuel, repairs and upgrades.' },
  { id: 'velmora', name: 'Velmora', kind: 'terran', sector: 0, x: 300, y: 330, hue: '#4ade80', hazard: 1, ore: 3, data: 2, samples: 3, relic: 'Seed Vault Key', lore: 'Green valleys under two moons.' },
  { id: 'kestrel', name: 'Kestrel Drift', kind: 'station', sector: 0, x: 430, y: 440, hue: '#7dd3fc', hazard: 0, ore: 0, data: 0, samples: 0, relic: null, lore: 'A refuelling ring that never sleeps.' },
  { id: 'ossia', name: 'Ossia Prime', kind: 'desert', sector: 0, x: 520, y: 330, hue: '#fbbf24', hazard: 1, ore: 5, data: 1, samples: 1, relic: null, lore: 'Glass dunes and buried caravans.' },
  { id: 'brinemere', name: 'Brinemere', kind: 'ocean', sector: 1, x: 640, y: 410, hue: '#38bdf8', hazard: 2, ore: 2, data: 4, samples: 4, relic: 'Tide Choir Shell', lore: 'One endless sea. Something sings below.' },
  { id: 'cindervault', name: 'Cindervault', kind: 'volcanic', sector: 1, x: 730, y: 300, hue: '#f87171', hazard: 3, ore: 8, data: 2, samples: 1, relic: null, lore: 'Lava rivers. The richest ore in the Belt.' },
  { id: 'palehost', name: 'Palehost', kind: 'ice', sector: 1, x: 850, y: 430, hue: '#e0f2fe', hazard: 2, ore: 3, data: 3, samples: 5, relic: 'Frost Astrolabe', lore: 'Ice plains that remember every footstep.' },
  { id: 'shardfall', name: 'Shardfall', kind: 'ruin', sector: 1, x: 920, y: 250, hue: '#a78bfa', hazard: 3, ore: 4, data: 6, samples: 2, relic: 'Shattered Crown', lore: 'A broken ringworld. The crown is still here.' },
  { id: 'thistledown', name: 'Thistledown', kind: 'gas', sector: 2, x: 1000, y: 430, hue: '#f0abfc', hazard: 2, ore: 1, data: 5, samples: 3, relic: null, lore: 'Storm bands wide as continents.' },
  { id: 'umbra', name: 'Umbra Station', kind: 'station', sector: 2, x: 1080, y: 320, hue: '#c4b5fd', hazard: 0, ore: 0, data: 0, samples: 0, relic: null, lore: 'Last port before the dark. Expensive, honest.' },
  { id: 'sable', name: 'Sable Verge', kind: 'ruin', sector: 2, x: 1140, y: 200, hue: '#818cf8', hazard: 4, ore: 5, data: 7, samples: 3, relic: 'Starfall Compass', lore: 'The first cartographers vanished here.' },
  { id: 'aurelion', name: 'Aurelion', kind: 'terran', sector: 2, x: 1010, y: 180, hue: '#fde68a', hazard: 3, ore: 6, data: 5, samples: 6, relic: 'Dawn Meridian', lore: 'A golden world no chart has ever named.' },
];

export const ROUTES = [
  ['haven', 'velmora'], ['haven', 'kestrel'], ['velmora', 'ossia'],
  ['kestrel', 'ossia'], ['kestrel', 'brinemere'], ['ossia', 'cindervault'],
  ['brinemere', 'palehost'], ['cindervault', 'shardfall'], ['palehost', 'shardfall'],
  ['palehost', 'thistledown'], ['shardfall', 'umbra'], ['thistledown', 'umbra'],
  ['umbra', 'sable'], ['sable', 'aurelion'], ['umbra', 'aurelion'],
];

export const DISCOVERIES = [
  'Ancient signal repeats every 11 seconds',
  'Subsurface ocean detected under the ice',
  'Ruined landing pad, scorched in a perfect circle',
  'Bioluminescent reef stretches to the horizon',
  'Magnetic anomaly bends the compass needle',
  'Frozen river carries green sediment',
  'Orbital debris field, pre-collapse markings',
  'Volcanic glass field, still warm',
  'Dust storm wall moving at walking pace',
  'Crystal spires that hum when scanned',
  'Abandoned drill rig, logs intact',
  'Aurora curtain anchored to one peak',
];

export const PALETTE = {
  space: '#05070f',
  deep: '#0a1024',
  panel: '#101a33',
  panelEdge: '#2b3f6e',
  text: '#eef2ff',
  muted: '#94a3c8',
  accent: '#7dd3fc',
  gold: '#fbbf24',
  danger: '#f87171',
  good: '#4ade80',
  ship: '#f8fafc',
  flame: '#fb923c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'starfall-cartographer.best';
export const WIN_RELICS = 9;
