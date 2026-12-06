// The world: what each hotspot does, and how the ghost remembers.
// Puzzles are solved from the story, never by combining everything with
// everything: the gear belongs in the clock, the oil belongs on the
// pendulum, and the winding follows the ghost's rhyme — moon, sun, star.
import { ITEMS, WIND_ORDER } from './config.js';
import { expectedDial, flash, giveItem, hasItem, say, takeItem } from './state.js';

export const GHOST_NAME = 'The Old Clockmaker';

/** The ghost's opening line, and what he says when talked to again. */
export function ghostGreeting(state) {
  state.ghostTalked += 1;
  if (state.clockFixed) {
    say(state, 'GHOST', 'Listen — she ticks again. You did what I never could, child. Take the Last Key. It is yours now.');
    return;
  }
  if (state.windStep > 0) {
    say(state, 'GHOST', 'Moon, then sun, then star — you remember the rhyme. Keep winding, child. The night is nearly over.');
    return;
  }
  if (state.gearFitted && state.oiled) {
    say(state, 'GHOST', 'Gear in place, pendulum oiled. Now wind her — moon first, then the sun, then the star. That is the order I always used.');
    return;
  }
  if (state.gearFitted) {
    say(state, 'GHOST', 'The gear sits true. But the pendulum is dry as bone — oil it, or she will never swing.');
    return;
  }
  if (state.gearFound) {
    say(state, 'GHOST', 'Ah — my spare gear! Fit it where the old one broke, behind the clock face. Mind the teeth.');
    return;
  }
  if (state.ghostTalked === 1) {
    say(state, 'GHOST', 'Midnight, and the great clock has stopped. I died before I could wind her. Will you finish my work, apprentice?');
    return;
  }
  say(state, 'GHOST', 'The gear is missing from the clock. I kept a spare in the cabinet — the drawer sticks, so pull hard.');
}

/** Clicking the great clock: inspect, fit the gear, oil the pendulum. */
export function clickClock(state) {
  state.clockInspected += 1;
  if (state.clockFixed) {
    say(state, 'YOU', 'The great clock ticks, steady as a heartbeat. Midnight will come right this time.');
    return 'chime';
  }
  if (state.selected === ITEMS.gear.id) {
    if (state.gearFitted) {
      say(state, 'YOU', 'The spare gear is already in place.');
      return 'click';
    }
    state.gearFitted = true;
    takeItem(state, ITEMS.gear.id);
    say(state, 'GHOST', 'Yes — there! The teeth catch. She remembers how to turn now.');
    flash(state, 'Gear fitted!');
    return 'clunk';
  }
  if (state.selected === ITEMS.oilCan.id) {
    if (!state.gearFitted) {
      say(state, 'GHOST', 'Oil will not help a clock with no gear, child. Find the spare first — the cabinet drawer.');
      return 'click';
    }
    if (state.oiled) {
      say(state, 'YOU', 'The pendulum already gleams with oil.');
      return 'click';
    }
    state.oiled = true;
    say(state, 'GHOST', 'One drop — there. Hear how she sighs? Now wind her: moon, sun, star.');
    flash(state, 'Pendulum oiled!');
    return 'oil';
  }
  if (state.selected === ITEMS.brassKey.id) {
    say(state, 'YOU', 'This key opens the workshop door, not the clock. The clock is wound by its own dials.');
    return 'click';
  }
  if (!state.gearFitted) {
    if (state.clockInspected === 1) {
      say(state, 'GHOST', 'Look behind the face — a gear is missing, snapped clean off. I kept a spare in the cabinet.');
    } else {
      say(state, 'YOU', 'The face is still, the hands frozen at twelve. A gear is missing behind it.');
    }
    return 'tick';
  }
  if (!state.oiled) {
    say(state, 'YOU', 'The gear is in, but the pendulum hangs dry and stiff. It needs oil before it will swing.');
    return 'tick';
  }
  say(state, 'GHOST', 'She is ready. Wind her dials in my order — moon, then sun, then star.');
  return 'tick';
}

/** Clicking the workbench: flavour, the oil can's home, a nudge toward the cabinet. */
export function clickBench(state) {
  state.benchInspected += 1;
  if (state.selected === ITEMS.oilCan.id) {
    say(state, 'YOU', 'The oil can lives on the bench already. It belongs on the clock, not here.');
    return 'click';
  }
  if (state.benchInspected === 1) {
    say(state, 'YOU', 'Screwdrivers, tweezers, a half-finished cuckoo bird. The old man left everything mid-task.');
    return 'click';
  }
  if (!state.gearFound) {
    say(state, 'GHOST', 'No gear on the bench, child. Check the cabinet — the drawer that sticks.');
    return 'click';
  }
  say(state, 'YOU', 'The bench is tidy now. Everything I need is either in my pocket or in the clock.');
  return 'click';
}

/** Clicking the gear cabinet: the drawer that sticks hides the spare gear. */
export function clickCabinet(state) {
  if (state.gearFound) {
    say(state, 'YOU', 'The cabinet holds only dust and spare hands now. The gear is already in the clock.');
    return 'click';
  }
  if (!state.cabinetOpened) {
    state.cabinetOpened = true;
    say(state, 'YOU', 'The drawer sticks — I have to pull twice. Inside: rows of gears, and one that still shines.');
    return 'creak';
  }
  state.gearFound = true;
  giveItem(state, ITEMS.gear.id);
  say(state, 'GHOST', 'That one! The spare gear, kept for the day the clock broke. Now fit it behind the face.');
  flash(state, 'Found the Spare Gear!');
  return 'pickup';
}

/** Clicking the moonlit window: a breather, and a hint if the player is stuck. */
export function clickWindow(state) {
  state.windowLooked = true;
  if (state.clockFixed) {
    say(state, 'YOU', 'Snow over the rooftops, and the clock tower chiming twelve. Morning will be ordinary again.');
    return 'chime';
  }
  if (!state.gearFitted) {
    say(state, 'YOU', 'Moonlight on the snow. Somewhere out there the town sleeps, trusting this clock to wake it.');
    return 'click';
  }
  say(state, 'YOU', 'The moon is high. The rhyme goes: moon, then sun, then star. I should wind the dials.');
  return 'click';
}

/** Winding one of the three dials under the clock face. */
export function windDial(state, dial) {
  if (state.clockFixed) {
    say(state, 'YOU', 'She is already wound. Let her tick.');
    return 'tick';
  }
  if (!state.gearFitted || !state.oiled) {
    say(state, 'GHOST', 'Not yet, child. She needs her gear and her oil before any winding will hold.');
    return 'click';
  }
  if (dial === expectedDial(state)) {
    state.windStep += 1;
    if (state.windStep >= WIND_ORDER.length) {
      state.clockFixed = true;
      state.screen = 'end';
      giveItem(state, ITEMS.lastKey.id);
      say(state, 'GHOST', 'Moon, sun, star — and there she goes! The Last Key is yours, apprentice. The clock is yours too.');
      flash(state, 'The Great Clock lives!');
      return 'chime';
    }
    const names = { moon: 'moon', sun: 'sun', star: 'star' };
    say(state, 'YOU', `The ${names[dial]} dial clicks into place. ${WIND_ORDER.length - state.windStep} more to go.`);
    return 'wind';
  }
  state.windWrong += 1;
  if (state.windWrong === 1) {
    say(state, 'GHOST', 'No — not that one. Moon first, then the sun, then the star. The rhyme keeps the order, child.');
  } else if (state.windWrong === 2) {
    say(state, 'GHOST', 'Again the wrong dial? Listen: MOON, then SUN, then STAR. I have told you twice now, and I will keep telling you.');
  } else {
    say(state, 'GHOST', `That is the ${state.windWrong === 3 ? 'third' : 'fourth'} time you tried that dial first. The rhyme has not changed: moon, sun, star.`);
  }
  state.windStep = 0;
  return 'error';
}

/** Talking to the ghost directly. */
export function talkToGhost(state) {
  ghostGreeting(state);
  return 'ghost';
}

/** Use the selected inventory item on a hotspot, returning a sound name. */
export function useSelectedOn(state, hotspotId) {
  if (!state.selected) return null;
  if (hotspotId === 'clock') return clickClock(state);
  say(state, 'YOU', 'That does not belong there.');
  return 'click';
}
