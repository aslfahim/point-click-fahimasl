// Game state: flags, inventory, the ghost's memory and the dialogue line.
// The ghost remembers what the player did: every comment below is chosen
// from the flags, so the same hotspot answers differently as the story moves.
import { ITEMS, WIND_ORDER } from './config.js';

export const SCREENS = { TITLE: 'title', PLAY: 'play', END: 'end' };

/** A fresh state: the apprentice arrives at midnight with key and oil. */
export function freshState() {
  return {
    screen: SCREENS.TITLE,
    // Story flags, in the order the puzzles ask for them.
    gearFound: false,
    gearFitted: false,
    oiled: false,
    windStep: 0, // how many of WIND_ORDER have been wound in the right order
    windWrong: 0, // how many times the player wound out of order
    clockFixed: false,
    clockInspected: 0,
    benchInspected: 0,
    cabinetOpened: false,
    ghostTalked: 0,
    windowLooked: false,
    // Inventory: the apprentice starts with the brass key and the oil can.
    inventory: [ITEMS.brassKey.id, ITEMS.oilCan.id],
    selected: null, // inventory id the player is holding up to use, or null
    dialogue: '',
    speaker: '',
    hint: 'Click the great clock, the workbench or the gear cabinet.',
    ticks: 0, // frames elapsed, drives the candle flicker and the pendulum
    hover: null, // hotspot id under the mouse, or null
    flash: null, // { text, until } floating feedback after a click
  };
}

/** Seeded deterministic random, so ?shot= scenes render the same every run. */
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
}

/** Say a line. The speaker is 'GHOST', 'YOU' or '' for narration. */
export function say(state, speaker, text) {
  state.speaker = speaker;
  state.dialogue = text;
}

export function flash(state, text) {
  state.flash = { text, until: state.ticks + 90 };
}

/** The next winding dial the story expects. */
export function nextDial() {
  return WIND_ORDER[0];
}

export function expectedDial(state) {
  return WIND_ORDER[state.windStep];
}

/** True once the clock is fully wound and running. */
export function isSolved(state) {
  return state.clockFixed;
}
