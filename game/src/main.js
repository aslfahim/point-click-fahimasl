// Entry point: The Clockmaker's Last Key.
// Scales the fixed 1280x800 canvas to the window, runs the frame loop, and
// wires mouse and keyboard input. With ?shot=start|play|solved it renders
// one staged scene deterministically instead of running the loop.
import { VIEW } from './config.js';
import { SCREENS, freshState, makeRng } from './state.js';
import { advanceDialogue } from './dialogue.js';
import { draw } from './render.js';
import { handleClick, handleHover, handleKey, toLogical } from './input.js';
import { stageShot } from './shots.js';
import { playTick } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1');
const rng = makeRng(seed);
const shotName = params.get('shot');

const state = freshState();
state.rng = rng;

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

function announce() {
  if (!status) return;
  const line = state.dialogue ? `${state.speaker}: ${state.dialogue}` : '';
  if (status.textContent !== line) status.textContent = line;
}

let lastTickSecond = -1;

function frame() {
  state.ticks += 1;
  advanceDialogue(state);
  draw(ctx, state);
  announce();
  // A soft tick each second while the clock runs.
  const second = Math.floor(state.ticks / 60);
  if (state.clockFixed && second !== lastTickSecond) {
    lastTickSecond = second;
    playTick();
  }
  if (!shotName) requestAnimationFrame(frame);
}

resize();
window.addEventListener('resize', resize);

if (shotName) {
  // A staged screenshot: one deterministic frame, no loop, no audio.
  stageShot(shotName, state);
  state.ticks = state.ticks || 0;
  draw(ctx, state);
  announce();
} else {
  canvas.addEventListener('click', (event) => {
    handleClick(state, canvas, toLogical(canvas, event));
  });
  canvas.addEventListener('mousemove', (event) => {
    handleHover(state, canvas, toLogical(canvas, event));
  });
  window.addEventListener('keydown', (event) => {
    handleKey(state, event);
  });
  requestAnimationFrame(frame);
}
