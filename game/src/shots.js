// The screenshot scenes behind ?shot=title|play|night|over. Each one plays the
// real rules forward from a fresh garden for a fixed number of steps, steered
// by a simple autopilot (chase the nearest orb, swerve away from bats), so the
// frame is what a real game looks like and the same seed always gives it.
import { FIELD, STEP } from './config.js';
import { EVENT_OVER, resetWorld, stepWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 6;
const PLAY_SECONDS = 24;
const NIGHT_TARGET = 3;
const LIMIT_SECONDS = 600;

/** Steer toward the nearest orb, but swerve away from any bat closing in. */
export function autopilotSteer(world, careful) {
  const moth = world.moth;
  let tx = FIELD.width / 2;
  let ty = FIELD.height / 2;
  let best = Infinity;
  for (const orb of world.orbs) {
    const d = Math.hypot(orb.x - moth.x, orb.y - moth.y);
    if (d < best) { best = d; tx = orb.x; ty = orb.y; }
  }
  let ax = tx - moth.x;
  let ay = ty - moth.y;
  if (careful) {
    for (const bat of world.bats) {
      const dx = moth.x - bat.x;
      const dy = moth.y - bat.y;
      const d = Math.hypot(dx, dy);
      if (d < 170) {
        const push = (170 - d) * 3;
        ax += (dx / (d || 1)) * push;
        ay += (dy / (d || 1)) * push;
      }
    }
    for (const web of world.webs) {
      const dx = moth.x - web.x;
      const dy = moth.y - web.y;
      const d = Math.hypot(dx, dy);
      if (d < 130) {
        const push = (130 - d) * 2.5;
        ax += (dx / (d || 1)) * push;
        ay += (dy / (d || 1)) * push;
      }
    }
  }
  const len = Math.hypot(ax, ay) || 1;
  return { x: ax / len, y: ay / len };
}

function runSteps(world, seconds, pilot) {
  let events = 0;
  for (let i = 0; i < seconds / STEP; i += 1) {
    const steer = pilot(world);
    // The pilot steers with a synthetic mouse: a point ahead of the moth in
    // the direction it wants to fly.
    const mouse = { x: world.moth.x + steer.x * 200, y: world.moth.y + steer.y * 200 };
    events = stepWorld(world, { x: 0, y: 0 }, mouse, true, null);
    if (events & EVENT_OVER) break;
  }
  return events;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Any unknown name is the title scene.
 */
export function stageShot(name, world) {
  resetWorld(world);
  if (name === 'play') {
    runSteps(world, PLAY_SECONDS, (w) => autopilotSteer(w, true));
    return { screen: SCREEN_PLAY };
  }
  if (name === 'night') {
    // Play carefully until night 3, so the frame shows a harder garden.
    while (world.night < NIGHT_TARGET && !world.over) {
      const before = world.night;
      runSteps(world, 2, (w) => autopilotSteer(w, true));
      if (world.night === before && world.time > 400) break;
    }
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  if (name === 'over') {
    // A reckless pilot chases orbs and ignores bats, so it is caught out.
    runSteps(world, LIMIT_SECONDS, (w) => autopilotSteer(w, false));
    return { screen: SCREEN_OVER };
  }
  runSteps(world, TITLE_SECONDS, (w) => autopilotSteer(w, true));
  return { screen: SCREEN_TITLE };
}
