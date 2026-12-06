// Render: the whole painted scene, drawn with canvas shapes and gradients.
// One focal point — the great clock, centre — with the workbench left, the
// gear cabinet right, the moonlit window above the bench, and the ghost
// drifting beside the clock. The apprentice stands below the clock, so the
// player always sees their character in the scene.
import { DIALOGUE_BOX, HOTSPOTS, INVENTORY_BAR, ITEMS, PALETTE, VIEW, WIND_DIALS } from './config.js';
import { visibleText, wrapText } from './dialogue.js';
import { SCREENS } from './state.js';

const TAU = Math.PI * 2;

/** Candle flicker: a slow wobble plus a fast shimmer, from the tick count. */
export function flicker(ticks, seed = 0) {
  return 0.86 + 0.08 * Math.sin(ticks * 0.07 + seed) + 0.06 * Math.sin(ticks * 0.23 + seed * 2.7);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWall(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 700);
  g.addColorStop(0, PALETTE.wallDark);
  g.addColorStop(0.6, PALETTE.wall);
  g.addColorStop(1, PALETTE.wallLight);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 700);
  // Timber beams and wainscot line.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 0, VIEW.width, 14);
  ctx.fillRect(0, 690, VIEW.width, 10);
  for (let x = 120; x < VIEW.width; x += 260) ctx.fillRect(x, 14, 12, 676);
  // Floor boards.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 700, VIEW.width, 100);
  ctx.fillStyle = PALETTE.floorBoard;
  for (let y = 712; y < 800; y += 22) ctx.fillRect(0, y, VIEW.width, 3);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let x = 40; x < VIEW.width; x += 170) {
    ctx.beginPath();
    ctx.moveTo(x, 700);
    ctx.lineTo(x - 18, 800);
    ctx.stroke();
  }
  // Warm candlelight wash from the bench and the clock candles.
  const glow = ctx.createRadialGradient(640, 420, 60, 640, 420, 560);
  glow.addColorStop(0, `rgba(255, 179, 71, ${0.10 * flicker(state.ticks)})`);
  glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW.width, 800);
}

function drawWindow(ctx, state) {
  const w = HOTSPOTS.window;
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, w.x - 10, w.y - 10, w.w + 20, w.h + 20, 8);
  ctx.fill();
  const sky = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
  sky.addColorStop(0, '#0e1a2e');
  sky.addColorStop(1, '#27405e');
  ctx.fillStyle = sky;
  ctx.fillRect(w.x, w.y, w.w, w.h);
  // Moon and stars.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(w.x + 158, w.y + 52, 30, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#b8c7d6';
  ctx.beginPath();
  ctx.arc(w.x + 148, w.y + 46, 26, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff';
  const stars = [[30, 30], [70, 60], [110, 24], [50, 110], [180, 120], [200, 30], [90, 150]];
  for (const [sx, sy] of stars) {
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(state.ticks * 0.05 + sx);
    ctx.fillRect(w.x + sx, w.y + sy, 3, 3);
  }
  ctx.globalAlpha = 1;
  // Snowy rooftops.
  ctx.fillStyle = '#1a2436';
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.h);
  ctx.lineTo(w.x, w.y + 150);
  ctx.lineTo(w.x + 80, w.y + 118);
  ctx.lineTo(w.x + 150, w.y + 152);
  ctx.lineTo(w.x + w.w, w.y + 126);
  ctx.lineTo(w.x + w.w, w.y + w.h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#dfe9f2';
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + 150);
  ctx.lineTo(w.x + 80, w.y + 118);
  ctx.lineTo(w.x + 150, w.y + 152);
  ctx.lineTo(w.x + 150, w.y + 158);
  ctx.lineTo(w.x + 80, w.y + 126);
  ctx.lineTo(w.x, w.y + 156);
  ctx.closePath();
  ctx.fill();
  // Window crossbars.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(w.x + w.w / 2 - 5, w.y, 10, w.h);
  ctx.fillRect(w.x, w.y + w.h / 2 - 5, w.w, 10);
  ctx.restore();
}

function drawBench(ctx, state) {
  const b = HOTSPOTS.bench;
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, b.x, b.y + 60, b.w, 26, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(b.x + 16, b.y + 86, 18, 104);
  ctx.fillRect(b.x + b.w - 34, b.y + 86, 18, 104);
  // Tools on the bench: screwdrivers, a hammer, a half-finished cuckoo bird.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(b.x + 30, b.y + 34, 70, 8);
  ctx.fillStyle = '#c33';
  ctx.fillRect(b.x + 30, b.y + 30, 16, 16);
  ctx.fillStyle = '#888';
  ctx.fillRect(b.x + 130, b.y + 40, 60, 8);
  ctx.fillRect(b.x + 130, b.y + 32, 22, 16);
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(b.x + 250, b.y + 44, 34, 20, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(b.x + 278, b.y + 30, 10, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(b.x + 284, b.y + 26, 4, 4);
  // Candle on the bench, flame flickering.
  drawCandle(ctx, b.x + 300, b.y + 10, state.ticks, 1.3);
}

function drawCandle(ctx, x, y, ticks, seed) {
  const f = flicker(ticks, seed);
  const glow = ctx.createRadialGradient(x, y - 18, 4, x, y - 18, 60);
  glow.addColorStop(0, `rgba(255, 179, 71, ${0.35 * f})`);
  glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y - 18, 60, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f4e8c8';
  ctx.fillRect(x - 5, y - 12, 10, 26);
  ctx.fillStyle = PALETTE.candle;
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 6 * f, 12 * f, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff2c0';
  ctx.beginPath();
  ctx.ellipse(x, y - 20, 3, 6, 0, 0, TAU);
  ctx.fill();
}
function drawCabinet(ctx, state) {
  const c = HOTSPOTS.cabinet;
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, c.x, c.y, c.w, c.h, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(c.x + 4, c.y + 4, c.w - 8, c.h - 8);
  // Four drawers; the second one sticks open once the player pulls it.
  for (let i = 0; i < 4; i += 1) {
    const dy = c.y + 22 + i * 88;
    const open = state.cabinetOpened && i === 1;
    ctx.fillStyle = open ? PALETTE.woodDark : '#7d4f28';
    roundRect(ctx, c.x + 20, dy, c.w - 40, 68, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(c.x + c.w / 2, dy + 34, 9, 0, TAU);
    ctx.fill();
    if (open) {
      ctx.fillStyle = '#120b06';
      ctx.fillRect(c.x + 20, dy + 68, c.w - 40, 14);
      ctx.fillStyle = PALETTE.brassLight;
      for (let g = 0; g < 5; g += 1) {
        ctx.beginPath();
        ctx.arc(c.x + 50 + g * 52, dy + 76, 7, 0, TAU);
        ctx.fill();
      }
    }
  }
  // Tiny gears pinned above the cabinet, and a candle on top.
  drawGear(ctx, c.x + 40, c.y - 26, 16, state.ticks * 0.004);
  drawGear(ctx, c.x + c.w - 40, c.y - 20, 11, -state.ticks * 0.006);
  drawCandle(ctx, c.x + c.w / 2, c.y - 6, state.ticks, 4.1);
}

function drawGear(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(TAU / 8);
    ctx.fillRect(-3, -r - 5, 6, 10);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.35, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawClock(ctx, state) {
  const c = HOTSPOTS.clock;
  const cx = c.x + c.w / 2;
  // Case and roof.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(cx - 150, c.y - 8);
  ctx.lineTo(cx, c.y - 52);
  ctx.lineTo(cx + 150, c.y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, c.x, c.y, c.w, c.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.strokeRect(c.x + 8, c.y + 8, c.w - 16, c.h - 16);
  // Face: cream, Roman numerals, hands frozen at twelve until fixed.
  const fx = cx;
  const fy = c.y + 130;
  const fr = 108;
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(fx, fy, fr, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(fx, fy, fr, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = PALETTE.clockInk;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU - Math.PI / 2;
    ctx.fillText(numerals[i], fx + Math.cos(a) * (fr - 22), fy + Math.sin(a) * (fr - 22));
  }
  // Hands: frozen at twelve while broken; sweeping once fixed. A hand is
  // drawn pointing up at angle 0, so twelve is angle 0.
  const minuteAngle = state.clockFixed ? (state.ticks * 0.02) % TAU : 0;
  const hourAngle = state.clockFixed ? ((state.ticks * 0.02) % TAU) / 12 : 0;
  drawHand(ctx, fx, fy, hourAngle, fr * 0.5, 7);
  drawHand(ctx, fx, fy, minuteAngle, fr * 0.78, 4);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(fx, fy, 8, 0, TAU);
  ctx.fill();
  // Pendulum window: swings once oiled and geared, still while broken.
  ctx.fillStyle = '#120b06';
  roundRect(ctx, cx - 90, c.y + 260, 180, 130, 8);
  ctx.fill();
  const swing = state.gearFitted && state.oiled ? Math.sin(state.ticks * 0.09) * 0.5 : 0;
  ctx.save();
  ctx.translate(cx, c.y + 268);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 96);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(0, 104, 22, 0, TAU);
  ctx.fill();
  ctx.restore();
  // Winding dials under the face: moon, sun, star.
  for (const [name, d] of Object.entries(WIND_DIALS)) {
    const done = state.clockFixed || WIND_ORDER_INDEX(state, name) < state.windStep;
    ctx.fillStyle = done ? PALETTE.brassLight : PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.clockInk;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name === 'moon' ? '☾' : name === 'sun' ? '☀' : '★', d.x, d.y + 1);
  }
  // A missing-gear gap is visible behind the face until the gear is fitted.
  if (!state.gearFitted) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.arc(fx + 52, fy + 42, 16, 0, TAU);
    ctx.fill();
  } else {
    drawGear(ctx, fx + 52, fy + 42, 14, state.ticks * 0.02);
  }
}

function WIND_ORDER_INDEX(state, name) {
  const order = ['moon', 'sun', 'star'];
  return order.indexOf(name);
}

function drawHand(ctx, x, y, angle, length, width) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = PALETTE.clockInk;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, -length);
  ctx.stroke();
  ctx.restore();
}
function drawGhost(ctx, state) {
  const g = HOTSPOTS.ghost;
  const cx = g.x + g.w / 2;
  const bob = Math.sin(state.ticks * 0.03) * 5;
  const alpha = state.clockFixed ? 0.45 : 0.85;
  ctx.save();
  ctx.globalAlpha = alpha;
  // Pale glow around the old clockmaker.
  const glow = ctx.createRadialGradient(cx, 380 + bob, 10, cx, 380 + bob, 130);
  glow.addColorStop(0, PALETTE.ghostGlow);
  glow.addColorStop(1, 'rgba(150, 200, 230, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 130, 240 + bob, 260, 280);
  // Robe, shoulders, head — a translucent figure in a long coat.
  ctx.fillStyle = PALETTE.ghost;
  ctx.beginPath();
  ctx.moveTo(cx - 46, 520);
  ctx.quadraticCurveTo(cx - 52, 400, cx - 26, 360 + bob);
  ctx.quadraticCurveTo(cx, 344 + bob, cx + 26, 360 + bob);
  ctx.quadraticCurveTo(cx + 52, 400, cx + 46, 520);
  ctx.quadraticCurveTo(cx, 532, cx - 46, 520);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, 330 + bob, 24, 0, TAU);
  ctx.fill();
  // White beard and kind, tired eyes.
  ctx.fillStyle = 'rgba(240, 244, 248, 0.95)';
  ctx.beginPath();
  ctx.moveTo(cx - 16, 340 + bob);
  ctx.quadraticCurveTo(cx, 380 + bob, cx + 16, 340 + bob);
  ctx.quadraticCurveTo(cx, 352 + bob, cx - 16, 340 + bob);
  ctx.fill();
  ctx.fillStyle = '#1a2a33';
  ctx.beginPath();
  ctx.arc(cx - 9, 326 + bob, 2.6, 0, TAU);
  ctx.arc(cx + 9, 326 + bob, 2.6, 0, TAU);
  ctx.fill();
  // His hand rests on the clock case.
  ctx.strokeStyle = PALETTE.ghost;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 30, 400 + bob);
  ctx.lineTo(cx - 62, 452);
  ctx.stroke();
  ctx.restore();
}

function drawApprentice(ctx, state) {
  // The player character: a young apprentice in a green coat, seen from
  // behind, standing at the left of the room and looking up at the clock.
  const x = 235;
  const y = 660;
  const sway = Math.sin(state.ticks * 0.05) * 2;
  ctx.save();
  ctx.translate(sway, 0);
  // Coat.
  ctx.fillStyle = '#2e5d43';
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.quadraticCurveTo(x - 30, y - 52, x - 14, y - 66);
  ctx.lineTo(x + 14, y - 66);
  ctx.quadraticCurveTo(x + 30, y - 52, x + 26, y);
  ctx.closePath();
  ctx.fill();
  // Belt and satchel strap.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 27, y - 26, 54, 6);
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(x - 30, y - 14, 14, 16);
  // Head and hair, tilted up toward the clock.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 78, 15, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.arc(x, y - 82, 15, Math.PI, TAU);
  ctx.fill();
  // Arms raised toward the clock face.
  ctx.strokeStyle = '#2e5d43';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 58);
  ctx.lineTo(x - 30, y - 84);
  ctx.moveTo(x + 14, y - 58);
  ctx.lineTo(x + 30, y - 84);
  ctx.stroke();
  ctx.restore();
}

function drawHotspotHints(ctx, state) {
  if (state.screen !== SCREENS.PLAY) return;
  // A small pulsing gold sparkle on each main hotspot the player has not
  // used yet, so the scene reads as clickable at a glance.
  const hints = [
    { id: 'clock', done: state.gearFitted && state.oiled, x: HOTSPOTS.clock.x + HOTSPOTS.clock.w - 16, y: HOTSPOTS.clock.y + 16 },
    { id: 'bench', done: state.benchInspected > 0, x: HOTSPOTS.bench.x + HOTSPOTS.bench.w - 16, y: HOTSPOTS.bench.y + 16 },
    { id: 'cabinet', done: state.gearFound, x: HOTSPOTS.cabinet.x + HOTSPOTS.cabinet.w - 16, y: HOTSPOTS.cabinet.y + 16 },
  ];
  for (const hint of hints) {
    if (hint.done) continue;
    const pulse = 0.6 + 0.4 * Math.sin(state.ticks * 0.1);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.hotspot;
    ctx.beginPath();
    ctx.arc(hint.x, hint.y, 7, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hotspot;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hint.x, hint.y, 12, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHotspotGlow(ctx, state) {
  if (!state.hover || state.screen !== SCREENS.PLAY) return;
  const box = HOTSPOTS[state.hover];
  if (!box) return;
  ctx.save();
  ctx.strokeStyle = PALETTE.hotspot;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.75 + 0.25 * Math.sin(state.ticks * 0.12);
  ctx.setLineDash([10, 8]);
  roundRect(ctx, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  const label = box.label + (state.selected ? ` — use ${ITEMS[state.selected].name}` : '');
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(12, 8, 6, 0.85)';
  roundRect(ctx, box.x + box.w / 2 - tw / 2 - 10, box.y - 34, tw + 20, 26, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.hotspot;
  ctx.fillText(label, box.x + box.w / 2, box.y - 10);
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'brassKey') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, 0, 9, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else if (id === 'oilCan') {
    ctx.fillStyle = '#9aa4ad';
    roundRect(ctx, -14, -6, 26, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#6d7780';
    ctx.fillRect(10, -12, 12, 8);
    ctx.fillRect(-20, 2, 8, 5);
  } else if (id === 'gear') {
    drawGear(ctx, 0, 0, 13, 0.4);
  } else if (id === 'lastKey') {
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, 0, 9, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(22, 0);
    ctx.moveTo(15, 0);
    ctx.lineTo(15, 9);
    ctx.lineTo(19, 9);
    ctx.lineTo(19, 0);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(-8, 0, 3, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  const bar = INVENTORY_BAR;
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(bar.x, bar.y, bar.w, 3);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 28, bar.y + 24);
  // Hint text sits to the right of the last slot, so it never runs under one.
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = PALETTE.textDim;
  const hintX = 180 + state.inventory.length * 110 + 16;
  ctx.fillText(state.hint, hintX, bar.y + 50);
  // Slots, left to right, with the selected one raised and gold.
  state.inventory.forEach((id, i) => {
    const sx = 180 + i * 110;
    const sy = bar.y + 14;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#3a2a10' : '#241a10';
    roundRect(ctx, sx, sy, 96, 72, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brassLight : PALETTE.brassDark;
    ctx.lineWidth = selected ? 3 : 2;
    ctx.strokeRect(sx, sy, 96, 72);
    drawItemIcon(ctx, id, sx + 48, sy + 30, 1);
    ctx.fillStyle = selected ? PALETTE.brassLight : PALETTE.text;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, sx + 48, sy + 58);
  });
  // Mute note, top right of the bar.
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('M — mute · click an item, then a hotspot, to use it', bar.x + bar.w - 24, bar.y + 24);
}

function drawDialogue(ctx, state) {
  const box = DIALOGUE_BOX;
  ctx.fillStyle = PALETTE.dialogueBg;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  if (!state.dialogue) return;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const speakerColor = state.speaker === 'GHOST' ? '#a8d4e8' : PALETTE.brassLight;
  ctx.fillStyle = speakerColor;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(state.speaker === '' ? '—' : state.speaker, box.x + 18, box.y + 26);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, visibleText(state), box.w - 36);
  lines.forEach((line, i) => {
    ctx.fillText(line, box.x + 18, box.y + 52 + i * 22);
  });
}

function drawFlash(ctx, state) {
  if (!state.flash || state.ticks > state.flash.until) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (state.flash.until - state.ticks) / 30);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText(state.flash.text).width;
  ctx.fillStyle = 'rgba(12, 8, 6, 0.85)';
  roundRect(ctx, 640 - tw / 2 - 18, 120, tw + 36, 44, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.fillText(state.flash.text, 640, 143);
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(8, 5, 4, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText("The Clockmaker's", 640, 300);
  ctx.fillText('Last Key', 640, 366);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A mystery in a candlelit workshop, at midnight, with a ghost who remembers.', 640, 414);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Click the great clock to begin. Find the missing gear, oil the pendulum,', 640, 470);
  ctx.fillText('and wind the dials in the order of the rhyme: moon, sun, star.', 640, 496);
  const pulse = 0.65 + 0.35 * Math.sin(state.ticks * 0.08);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.hotspot;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', 640, 560);
  ctx.globalAlpha = 1;
}

function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(8, 5, 4, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Golden light from the running clock.
  const glow = ctx.createRadialGradient(640, 300, 20, 640, 300, 420);
  glow.addColorStop(0, 'rgba(242, 201, 107, 0.30)');
  glow.addColorStop(1, 'rgba(242, 201, 107, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('Midnight, Right On Time', 640, 180);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('The great clock ticks again. The ghost smiles, and fades like morning mist.', 640, 226);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('You hold the Last Key — and the workshop is yours now.', 640, 258);
  ctx.fillStyle = PALETTE.hotspot;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click anywhere to play again.', 640, 310);
}

/** Draw one frame of the game into the canvas context. */
export function draw(ctx, state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawWall(ctx, state);
  drawWindow(ctx, state);
  drawBench(ctx, state);
  drawCabinet(ctx, state);
  drawClock(ctx, state);
  drawGhost(ctx, state);
  drawApprentice(ctx, state);
  drawHotspotHints(ctx, state);
  drawHotspotGlow(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawFlash(ctx, state);
  if (state.screen === SCREENS.TITLE) drawTitle(ctx, state);
  if (state.screen === SCREENS.END) drawEnd(ctx, state);
}

/** The inventory slot rectangle for item at index i (used by input.js). */
export function inventorySlotRect(index) {
  return { x: 180 + index * 110, y: INVENTORY_BAR.y + 14, w: 96, h: 72 };
}
