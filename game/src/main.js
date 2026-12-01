// Glowmoth — Night Garden: the game loop. It owns the screen state (title,
// play, pause, game over), the frame clock, and the wiring between input,
// world, sound and rendering. The rules live in world.js; this file only
// drives them.
import { FIELD } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { createWorld, EVENT_OVER, resetWorld, stepWorld } from './world.js';
import { drawWorld, SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { autopilotSteer, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '20261202', 10);
const seed = Number.isFinite(seedParam) ? seedParam : 20261202;

const world = createWorld(seed);
const input = new Input(canvas);
const sfx = new SoundBank();

let screen = SCREEN_TITLE;
let lastTime = 0;
let accumulator = 0;
const STEP_SECONDS = 1 / 60;

function startGame() {
  resetWorld(world);
  screen = SCREEN_PLAY;
  sfx.unlock();
}

if (shotName) {
  // A screenshot scene: stage it once, draw one frame, and tell the
  // screenshot driver the frame is ready.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  drawWorld(ctx, world, screen, world.time);
  window.__shotReady = true;
} else {
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
    }
  });
  canvas.addEventListener('mousedown', () => {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
  });
  window.requestAnimationFrame(loop);
}

function loop(timestamp) {
  window.requestAnimationFrame(loop);
  if (lastTime === 0) lastTime = timestamp;
  let frame = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  if (frame > 0.25) frame = 0.25;
  accumulator += frame;

  if (input.take('p') && (screen === SCREEN_PLAY || screen === SCREEN_PAUSE)) {
    screen = screen === SCREEN_PLAY ? SCREEN_PAUSE : SCREEN_PLAY;
  }
  if (input.take('m')) sfx.toggleMute();
  if (input.take('r') && screen !== SCREEN_TITLE) startGame();
  if (input.take('enter') && screen === SCREEN_OVER) startGame();

  if (screen === SCREEN_PLAY) {
    while (accumulator >= STEP_SECONDS) {
      accumulator -= STEP_SECONDS;
      const events = stepWorld(world, input.axis(), input.mouse, input.mouse.down, sfx);
      if (events & EVENT_OVER) screen = SCREEN_OVER;
    }
  } else if (screen === SCREEN_TITLE) {
    // Attract mode: the moth flies itself behind the title overlay.
    while (accumulator >= STEP_SECONDS) {
      accumulator -= STEP_SECONDS;
      const steer = autopilotSteer(world, true);
      const mouse = { x: world.moth.x + steer.x * 200, y: world.moth.y + steer.y * 200 };
      const events = stepWorld(world, { x: 0, y: 0 }, mouse, true, null);
      if (events & EVENT_OVER) resetWorld(world);
    }
  } else {
    accumulator = 0;
  }

  drawWorld(ctx, world, screen, world.time);
  input.endFrame();
}
