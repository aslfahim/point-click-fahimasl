// Input: mouse and keyboard. Hover changes the cursor over anything
// usable, clicks answer at once, and the inventory works by selecting an
// item and then clicking a hotspot to use it there.
import { HOTSPOTS, WIND_DIALS } from './config.js';
import { SCREENS, freshState } from './state.js';
import { finishLine, isTyping, startLine } from './dialogue.js';
import { clickBench, clickCabinet, clickClock, clickWindow, talkToGhost, windDial } from './world.js';
import { ensureAudio, playSound, toggleMute } from './audio.js';
import { inventorySlotRect } from './render.js';

/** Convert a mouse event to logical canvas coordinates. */
export function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / rect.width;
  const scaleY = 800 / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function inside(point, box) {
  return point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;
}

function dialAt(point) {
  for (const [name, d] of Object.entries(WIND_DIALS)) {
    const dx = point.x - d.x;
    const dy = point.y - d.y;
    if (dx * dx + dy * dy <= d.r * d.r) return name;
  }
  return null;
}

function hotspotAt(point) {
  // The ghost stands in front of the clock's right edge; check him first.
  const order = ['ghost', 'window', 'bench', 'cabinet', 'clock'];
  for (const id of order) {
    if (inside(point, HOTSPOTS[id])) return id;
  }
  return null;
}

/** Which inventory slot, if any, the point falls in. */
function slotAt(state, point) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    if (inside(point, inventorySlotRect(i))) return i;
  }
  return -1;
}

/**
 * Handle a click at logical coordinates. Returns nothing; the world and the
 * dialogue module carry the result, and the sound name is played here.
 */
export function handleClick(state, canvas, point) {
  ensureAudio();
  if (state.screen === SCREENS.TITLE) {
    state.screen = SCREENS.PLAY;
    startLine(state, 'GHOST', 'Midnight, and the great clock has stopped. I died before I could wind her. Will you finish my work, apprentice?');
    playSound('ghost');
    return;
  }
  if (state.screen === SCREENS.END) {
    const kept = state.inventory;
    const next = freshState();
    next.inventory = kept.includes('lastKey') ? kept : [...kept, 'lastKey'];
    Object.assign(state, next);
    state.screen = SCREENS.PLAY;
    startLine(state, 'GHOST', 'Again? The clock is yours now, child — wind her whenever you like. Moon, sun, star.');
    return;
  }
  if (isTyping(state)) {
    finishLine(state);
    playSound('click');
    return;
  }
  const slot = slotAt(state, point);
  if (slot >= 0) {
    const id = state.inventory[slot];
    state.selected = state.selected === id ? null : id;
    state.hint = state.selected
      ? `Holding the ${id === 'brassKey' ? 'Brass Key' : id === 'oilCan' ? 'Oil Can' : id === 'gear' ? 'Spare Gear' : 'Last Key'} — click a hotspot to use it.`
      : 'Click the great clock, the workbench or the gear cabinet.';
    playSound('click');
    return;
  }
  const dial = dialAt(point);
  if (dial) {
    const sound = windDial(state, dial);
    playSound(sound);
    return;
  }
  const hotspot = hotspotAt(point);
  if (!hotspot) {
    state.selected = null;
    return;
  }
  let sound = 'click';
  if (hotspot === 'clock') sound = clickClock(state);
  else if (hotspot === 'bench') sound = clickBench(state);
  else if (hotspot === 'cabinet') sound = clickCabinet(state);
  else if (hotspot === 'window') sound = clickWindow(state);
  else if (hotspot === 'ghost') sound = talkToGhost(state);
  // The dialogue module types the line out; startLine resets the reveal.
  if (state.dialogue) startLine(state, state.speaker, state.dialogue);
  playSound(sound);
}

/** Hover: pick the hotspot (or dial, or slot) under the mouse for the cursor. */
export function handleHover(state, canvas, point) {
  const slot = slotAt(state, point);
  const dial = dialAt(point);
  const hotspot = hotspotAt(point);
  if (slot >= 0 || dial || hotspot) {
    state.hover = hotspot || (dial ? 'clock' : null);
    canvas.style.cursor = 'pointer';
  } else {
    state.hover = null;
    canvas.style.cursor = 'default';
  }
}

/** Keyboard: number keys select inventory, M mutes, Escape deselects. */
export function handleKey(state, event) {
  if (event.key === 'm' || event.key === 'M') {
    const muted = toggleMute();
    state.hint = muted ? 'Sound off. Press M to turn it back on.' : 'Sound on.';
    return;
  }
  if (event.key === 'Escape') {
    state.selected = null;
    return;
  }
  const n = Number(event.key);
  if (Number.isInteger(n) && n >= 1 && n <= state.inventory.length) {
    const id = state.inventory[n - 1];
    state.selected = state.selected === id ? null : id;
    ensureAudio();
    playSound('click');
  }
}
