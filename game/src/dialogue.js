// Dialogue: the spoken line, its speaker, and the typewriter reveal.
// The dialogue box is drawn by render.js; this module owns the text itself:
// what is showing, how much of it has been revealed, and the short history
// the ghost's memory is built from.
import { say } from './state.js';

export const TYPE_SPEED = 2; // characters revealed per frame

/** Start a fresh line of dialogue, resetting the typewriter. */
export function startLine(state, speaker, text) {
  say(state, speaker, text);
  state.revealed = 0;
  state.history = state.history || [];
  state.history.push({ speaker, text });
  if (state.history.length > 6) state.history.shift();
}

/** Advance the typewriter by one frame; true when the line is fully shown. */
export function advanceDialogue(state) {
  if (state.revealed === undefined) state.revealed = state.dialogue.length;
  state.revealed = Math.min(state.dialogue.length, state.revealed + TYPE_SPEED);
  return state.revealed >= state.dialogue.length;
}

/** The part of the current line the player can read so far. */
export function visibleText(state) {
  if (state.revealed === undefined) return state.dialogue;
  return state.dialogue.slice(0, state.revealed);
}

/** Instantly show the whole line (a second click skips the typewriter). */
export function finishLine(state) {
  state.revealed = state.dialogue.length;
}

/** True while the typewriter is still revealing the line. */
export function isTyping(state) {
  return state.revealed !== undefined && state.revealed < state.dialogue.length;
}

/**
 * Wrap text to lines that fit `maxWidth` at the canvas font in use.
 * Kept here so render.js asks for wrapped lines instead of measuring twice.
 */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}
