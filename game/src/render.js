// Drawing only: world state in, pixels out. Bright, high-contrast panels so
// every screenshot reads in two seconds when shrunk: ship on the star map,
// named planets, fuel/hull/scrip figures, and the discovery log.

import { FIELD, FONT, PALETTE, SECTORS, UPGRADES } from './config.js';
import { chartedCount, jumpCost } from './galaxy.js';
import { cargoUsed, has, refuelCost, repairCost } from './ship.js';
import {
  SCREEN_FLIGHT, SCREEN_JOURNAL, SCREEN_MAP, SCREEN_ORBIT,
  SCREEN_OVER, SCREEN_STATION, SCREEN_TITLE, SCREEN_WIN,
} from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const stars = [];
  let starSeed = 12345;
  const srand = () => { starSeed = (starSeed * 1103515245 + 12345) & 0x7fffffff; return starSeed / 0x7fffffff; };
  for (let i = 0; i < 160; i += 1) stars.push({ x: srand() * FIELD.width, y: srand() * FIELD.height, r: 0.6 + srand() * 1.6, a: 0.3 + srand() * 0.7 });

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, bold) {
    ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.fillText(value, x, y);
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill(); ctx.stroke();
  }

  function bar(x, y, w, frac, color, label) {
    ctx.fillStyle = '#1e2a4a';
    ctx.beginPath(); ctx.roundRect(x, y, w, 14, 7); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x, y, Math.max(6, w * Math.max(0, Math.min(1, frac))), 14, 7); ctx.fill();
    text(label, x, y - 6, 13, PALETTE.text, 'left', true);
  }

  function drawStars() {
    ctx.fillStyle = PALETTE.space;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const s of stars) {
      ctx.globalAlpha = s.a;
      ctx.fillStyle = '#dbeafe';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawShip(x, y, angle, thrusting, scale) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(s, s);
    if (thrusting) {
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath();
      ctx.moveTo(-16, -5); ctx.lineTo(-30, 0); ctx.lineTo(-16, 5);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = PALETTE.ship;
    ctx.beginPath();
    ctx.moveTo(20, 0); ctx.lineTo(-12, -11); ctx.lineTo(-6, 0); ctx.lineTo(-12, 11);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.accent;
    ctx.beginPath(); ctx.arc(6, 0, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawPlanet(w, r, big) {
    ctx.save();
    const grad = ctx.createRadialGradient(w.x - r * 0.3, w.y - r * 0.3, r * 0.2, w.x, w.y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.25, w.hue);
    grad.addColorStop(1, '#0b1226');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(w.x, w.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (w.kind === 'gas') {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(w.x, w.y, r * 1.5, r * 0.32, -0.3, 0, Math.PI * 2); ctx.stroke();
    }
    if (w.kind === 'station') {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(w.x, w.y, r * 0.62, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(w.x - 3, w.y - r * 0.62, 6, 10);
    }
    ctx.restore();
    if (!big) {
      text(w.name, w.x, w.y + r + 20, 14, PALETTE.text, 'center', true);
      text(w.charted ? w.kind : 'uncharted', w.x, w.y + r + 37, 11, PALETTE.muted, 'center', false);
    }
  }

  function drawHUD(state, ship, galaxy) {
    panel(14, 12, 430, 104);
    text('STARFALL CARTOGRAPHER', 28, 36, 15, PALETTE.accent, 'left', true);
    text(`Day ${state.day}  ·  Charted ${chartedCount(galaxy)}/12  ·  Relics ${state.relics.length}/9  ·  Score ${state.score}`, 28, 56, 13, PALETTE.text, 'left', false);
    bar(28, 84, 180, ship.fuel / ship.maxFuel, PALETTE.gold, `Fuel ${ship.fuel}/${ship.maxFuel}`);
    bar(228, 84, 180, ship.hull / ship.maxHull, ship.hull < 30 ? PALETTE.danger : PALETTE.good, `Hull ${ship.hull}/${ship.maxHull}`);
    panel(836, 12, 430, 104);
    text(`Scrip ${ship.scrip}  ·  Cargo ${cargoUsed(ship)}/${ship.cargoCap}`, 850, 36, 14, PALETTE.text, 'left', true);
    text(`Ore ${ship.ore}  ·  Data ${ship.data}  ·  Samples ${ship.samples}`, 850, 58, 13, PALETTE.muted, 'left', false);
    const ups = [...ship.upgrades].join(', ') || 'no upgrades yet';
    text(`Upgrades: ${ups}`, 850, 80, 12, PALETTE.muted, 'left', false);
    text(`At: ${state.current.name}`, 850, 100, 12, PALETTE.accent, 'left', true);
  }

  function drawLog(state, x, y, w, lines) {
    panel(x, y, w, 34 + lines * 20);
    text('DISCOVERY LOG', x + 14, y + 24, 13, PALETTE.gold, 'left', true);
    state.journal.slice(0, lines).forEach((entry, i) => {
      const t = `Day ${entry.day} — ${entry.text}`;
      text(t.length > 62 ? t.slice(0, 62) + '…' : t, x + 14, y + 48 + i * 20, 12, PALETTE.text, 'left', false);
    });
  }

  function drawMap(state, ship, galaxy) {
    drawStars();
    for (const route of galaxy.routes) {
      ctx.strokeStyle = 'rgba(125,211,252,0.28)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(route.a.x, route.a.y); ctx.lineTo(route.b.x, route.b.y); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (const w of galaxy.worlds) drawPlanet(w, w.kind === 'station' ? 22 : 26, false);
    const cur = state.current;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cur.x, cur.y, 40, 0, Math.PI * 2); ctx.stroke();
    drawShip(cur.x + 34, cur.y - 34, -0.6, false, 1.1);
    text('YOU', cur.x + 34, cur.y - 52, 12, PALETTE.gold, 'center', true);
    if (state.selected && state.selected !== cur) {
      const s = state.selected;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(s.x, s.y, 36, 0, Math.PI * 2); ctx.stroke();
      const cost = jumpCost(cur, s, has(ship, 'engine'));
      ctx.strokeStyle = ship.fuel >= cost.fuel ? PALETTE.good : PALETTE.danger;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cur.x, cur.y); ctx.lineTo(s.x, s.y); ctx.stroke();
      panel(14, 486, 560, 120);
      text(`${s.name} — ${s.kind} · ${SECTORS[s.sector].name}`, 28, 512, 16, PALETTE.text, 'left', true);
      text(s.lore, 28, 534, 13, PALETTE.muted, 'left', false);
      text(`Jump: ${cost.fuel} fuel · ${cost.days} days · hazard ${s.hazard}/4`, 28, 558, 14, PALETTE.accent, 'left', true);
      text(ship.fuel >= cost.fuel ? 'Press Enter or click Jump to fly there.' : 'Not enough fuel — refuel at a station first.', 28, 582, 13, ship.fuel >= cost.fuel ? PALETTE.good : PALETTE.danger, 'left', false);
    }
    drawLog(state, 706, 486, 560, 4);
    drawHUD(state, ship, galaxy);
    text(state.message, FIELD.width / 2, 140, 15, PALETTE.text, 'center', true);
    text('Click a world to select · Enter = jump · J = journal', FIELD.width / 2, 162, 12, PALETTE.muted, 'center', false);
  }

  function drawFlight(state, ship, galaxy) {
    drawStars();
    const gx = FIELD.width - 130;
    const gy = FIELD.height / 2;
    const dest = state.target;
    if (dest) drawPlanet({ ...dest, x: gx, y: gy }, 62, true);
    ctx.strokeStyle = PALETTE.good;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(gx, gy, 74, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    text(dest ? dest.name : '', gx, gy + 96, 16, PALETTE.text, 'center', true);
    for (const a of state.asteroids) {
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.spin);
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(a.r, 0); ctx.lineTo(a.r * 0.4, a.r * 0.8); ctx.lineTo(-a.r * 0.7, a.r * 0.5);
      ctx.lineTo(-a.r, -a.r * 0.3); ctx.lineTo(-a.r * 0.2, -a.r * 0.9); ctx.lineTo(a.r * 0.6, -a.r * 0.6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(-a.r * 0.2, -a.r * 0.1, a.r * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (const p of state.pods) {
      if (p.taken) continue;
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.fill();
      text('F', p.x, p.y + 4, 11, '#111827', 'center', true);
    }
    drawShip(ship.x, ship.y, ship.angle, ship.thrusting, 1.6);
    drawHUD(state, ship, galaxy);
    text(state.message, FIELD.width / 2, 140, 15, PALETTE.text, 'center', true);
    text('W / ↑ thrust · A D / ← → turn · reach the green ring', FIELD.width / 2, 162, 12, PALETTE.muted, 'center', false);
  }

  function drawOrbit(state, ship, galaxy) {
    drawStars();
    const w = state.current;
    drawPlanet({ ...w, x: 420, y: 330 }, 150, true);
    text(w.name, 420, 520, 26, PALETTE.text, 'center', true);
    text(`${w.kind} · ${SECTORS[w.sector].name} · hazard ${w.hazard}/4`, 420, 546, 14, PALETTE.muted, 'center', false);
    text(w.lore, 420, 570, 13, PALETTE.muted, 'center', false);
    if (state.scanPulse > 0) {
      ctx.strokeStyle = `rgba(125,211,252,${state.scanPulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(420, 330, 150 + (1 - state.scanPulse) * 120, 0, Math.PI * 2); ctx.stroke();
    }
    panel(690, 140, 576, 300);
    text('ORBIT — SCAN & EXPLORE', 704, 168, 16, PALETTE.accent, 'left', true);
    if (!w.scanned) {
      text('Not scanned yet. A scan marks every landing site.', 704, 196, 14, PALETTE.text, 'left', false);
      text('Press SPACE to scan this world.', 704, 222, 15, PALETTE.gold, 'left', true);
    } else {
      text('Sites marked:', 704, 196, 14, PALETTE.text, 'left', true);
      w.sites.forEach((s, i) => {
        text(`• ${s.name} — ${s.kind}${s.kind === 'relic' ? ' (hidden vault!)' : ` ×${s.amount}`}`, 704, 222 + i * 24, 14, s.kind === 'relic' ? PALETTE.gold : PALETTE.text, 'left', false);
      });
      text(w.explored ? 'Explored — picked clean.' : 'Press E to land and explore.', 704, 330, 15, w.explored ? PALETTE.muted : PALETTE.good, 'left', true);
      if (w.relic) text(w.relicTaken ? `Relic secured: ${w.relic}` : `Relic rumoured here: ${w.relic}`, 704, 356, 13, PALETTE.gold, 'left', false);
    }
    text('Press M for the star map.', 704, 400, 13, PALETTE.muted, 'left', false);
    drawLog(state, 690, 456, 576, 5);
    drawHUD(state, ship, galaxy);
    text(state.message, FIELD.width / 2, 140, 15, PALETTE.text, 'center', true);
  }

  function drawStation(state, ship, galaxy) {
    drawStars();
    panel(60, 140, 1160, 470);
    text(`${state.current.name} — STATION SERVICES`, 84, 172, 20, PALETTE.accent, 'left', true);
    text(`Fuel ${ship.fuel}/${ship.maxFuel} · Hull ${ship.hull}/${ship.maxHull} · Scrip ${ship.scrip} · Cargo ${cargoUsed(ship)}/${ship.cargoCap} (Ore ${ship.ore}, Data ${ship.data}, Samples ${ship.samples})`, 84, 200, 14, PALETTE.text, 'left', false);
    text(`[1] Refuel all — ${refuelCost(ship)} scrip    [2] Repair hull — ${repairCost(ship)} scrip    [3] Sell all cargo`, 84, 230, 15, PALETTE.gold, 'left', true);
    UPGRADES.forEach((u, i) => {
      const owned = ship.upgrades.has(u.id);
      const y = 268 + i * 44;
      text(`[${i + 4}] ${u.name} — ${owned ? 'OWNED' : u.cost + ' scrip'}`, 84, y, 15, owned ? PALETTE.good : PALETTE.text, 'left', true);
      text(u.blurb, 84, y + 20, 12, PALETTE.muted, 'left', false);
    });
    text('Press M to return to the star map. Keys 1–9 use the services above.', 84, 576, 13, PALETTE.muted, 'left', false);
    drawHUD(state, ship, galaxy);
    text(state.message, FIELD.width / 2, 132, 15, PALETTE.text, 'center', true);
  }

  function drawJournal(state, ship, galaxy) {
    drawStars();
    panel(140, 130, 1000, 500);
    text('CAPTAIN’S JOURNAL — every discovery, in order', 164, 162, 18, PALETTE.gold, 'left', true);
    text(`Relics: ${state.relics.join(', ') || 'none yet'}`, 164, 188, 13, PALETTE.accent, 'left', false);
    state.journal.slice(0, 16).forEach((entry, i) => {
      text(`Day ${entry.day} — ${entry.text}`, 164, 218 + i * 24, 13, PALETTE.text, 'left', false);
    });
    text('Press J or M to close.', 164, 612, 12, PALETTE.muted, 'left', false);
    drawHUD(state, ship, galaxy);
  }

  function drawTitle(state, ship, galaxy) {
    drawStars();
    for (const route of galaxy.routes) {
      ctx.strokeStyle = 'rgba(125,211,252,0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(route.a.x, route.a.y); ctx.lineTo(route.b.x, route.b.y); ctx.stroke();
    }
    for (const w of galaxy.worlds) drawPlanet(w, 20, false);
    panel(290, 180, 700, 340);
    text('STARFALL CARTOGRAPHER', FIELD.width / 2, 240, 34, PALETTE.text, 'center', true);
    text('12 worlds · 3 sectors · 6 upgrades · 9 lost relics', FIELD.width / 2, 272, 16, PALETTE.accent, 'center', true);
    text('Fly the lanes, scan new worlds, land for ore, data and samples.', FIELD.width / 2, 306, 14, PALETTE.text, 'center', false);
    text('Fuel and days make every route a decision. The log remembers all.', FIELD.width / 2, 330, 14, PALETTE.text, 'center', false);
    text('WASD fly · Space scan · E explore · M map · J journal', FIELD.width / 2, 362, 13, PALETTE.muted, 'center', false);
    text('PRESS ENTER TO LAUNCH', FIELD.width / 2, 414, 20, PALETTE.gold, 'center', true);
    drawShip(FIELD.width / 2 - 160, 452, -0.4, true, 1.4);
    drawShip(FIELD.width / 2 + 160, 452, 2.8, false, 1.4);
  }

  function drawEnd(state, ship, galaxy, won) {
    drawStars();
    panel(290, 200, 700, 300);
    text(won ? 'THE CHART IS COMPLETE' : 'EXPEDITION LOST', FIELD.width / 2, 262, 30, won ? PALETTE.gold : PALETTE.danger, 'center', true);
    text(won ? 'All 12 worlds charted. All 9 relics home.' : state.overReason, FIELD.width / 2, 296, 15, PALETTE.text, 'center', false);
    text(`Days: ${state.day} · Score: ${state.score} · Relics: ${state.relics.length}/9`, FIELD.width / 2, 330, 15, PALETTE.text, 'center', true);
    text(state.relics.join(', ') || 'No relics recovered.', FIELD.width / 2, 358, 12, PALETTE.muted, 'center', false);
    text('Press R to fly again.', FIELD.width / 2, 410, 16, PALETTE.accent, 'center', true);
    drawHUD(state, ship, galaxy);
  }

  function draw(state, ship, galaxy) {
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (state.screen === SCREEN_TITLE) drawTitle(state, ship, galaxy);
    else if (state.screen === SCREEN_MAP) drawMap(state, ship, galaxy);
    else if (state.screen === SCREEN_FLIGHT) drawFlight(state, ship, galaxy);
    else if (state.screen === SCREEN_ORBIT) drawOrbit(state, ship, galaxy);
    else if (state.screen === SCREEN_STATION) drawStation(state, ship, galaxy);
    else if (state.screen === SCREEN_JOURNAL) drawJournal(state, ship, galaxy);
    else if (state.screen === SCREEN_WIN) drawEnd(state, ship, galaxy, true);
    else if (state.screen === SCREEN_OVER) drawEnd(state, ship, galaxy, false);
    else drawMap(state, ship, galaxy);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, resize };
}
