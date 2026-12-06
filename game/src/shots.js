// Screenshot scenes behind ?shot=start|play|solved (and ?seed=).
// Each scene plays the real game forward from a fresh state with scripted
// clicks, so the frame is what a short game really looks like — and the
// same seed always gives the same frame. No randomness is used beyond the
// seeded flicker, so renders are deterministic.
import { SCREENS, freshState } from './state.js';
import { clickCabinet, clickClock, windDial } from './world.js';
import { startLine } from './dialogue.js';

/** Click through the cabinet to take the spare gear, then fit it and oil. */
function playToReady(state) {
  clickCabinet(state); // first pull: the drawer sticks
  clickCabinet(state); // second pull: the spare gear is found
  state.selected = 'gear';
  clickClock(state); // fit the gear behind the face
  state.selected = 'oilCan';
  clickClock(state); // oil the pendulum
  state.selected = null;
}

/** The title scene: the workshop at midnight, before the first click. */
function stageStart(state) {
  state.screen = SCREENS.TITLE;
  state.dialogue = '';
  state.speaker = '';
  state.ticks = 40;
}

/** The play scene: mid-game, gear fitted, pendulum oiled, ghost mid-line. */
function stagePlay(state) {
  state.screen = SCREENS.PLAY;
  playToReady(state);
  state.hover = 'clock';
  startLine(state, 'GHOST', 'Gear in, pendulum oiled. Now wind her — moon first, then the sun, then the star. That is the order I always used.');
  state.revealed = state.dialogue.length;
  state.ticks = 240;
}

/** The solved scene: the clock runs, the ghost's farewell, the Last Key won. */
function stageSolved(state) {
  state.screen = SCREENS.PLAY;
  playToReady(state);
  windDial(state, 'moon');
  windDial(state, 'sun');
  windDial(state, 'star');
  state.screen = SCREENS.END;
  startLine(state, 'GHOST', 'Moon, sun, star — and there she goes! The Last Key is yours, apprentice. The clock is yours too.');
  state.revealed = state.dialogue.length;
  state.ticks = 600;
}

/**
 * Set `state` to the named scene (start, play or solved; any other name is
 * start) and return the state for the frame.
 */
export function stageShot(name, state) {
  const fresh = freshState();
  Object.assign(state, fresh);
  if (name === 'play') stagePlay(state);
  else if (name === 'solved') stageSolved(state);
  else stageStart(state);
  return state;
}
