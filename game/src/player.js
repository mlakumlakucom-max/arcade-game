// The glowmoth: a little light with wings. It accelerates toward the keys or
// the held mouse, glides with friction, and bounces softly off the garden walls.
import { FIELD, MOTH } from './config.js';

export function createMoth() {
  return {
    x: FIELD.width / 2,
    y: FIELD.height - 140,
    vx: 0,
    vy: 0,
    wingPhase: 0,
    facing: 1,
    invulnerableUntil: 0,
    slowUntil: 0,
    lanternUntil: 0,
    moonbeamUntil: 0,
  };
}

/**
 * Move the moth one step. `steer` is {x, y} from the keys, or null when the
 * mouse is steering; `mouse` is the cursor in field coordinates.
 */
export function updateMoth(moth, steer, mouse, mouseDown, dt, now) {
  let ax = 0;
  let ay = 0;
  if (mouseDown) {
    const dx = mouse.x - moth.x;
    const dy = mouse.y - moth.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 8) {
      ax = (dx / dist) * MOTH.accel;
      ay = (dy / dist) * MOTH.accel;
    }
  } else {
    ax = steer.x * MOTH.accel;
    ay = steer.y * MOTH.accel;
  }
  const slow = now < moth.slowUntil ? 0.55 : 1;
  moth.vx += ax * dt;
  moth.vy += ay * dt;
  moth.vx *= Math.pow(MOTH.friction, dt * 60);
  moth.vy *= Math.pow(MOTH.friction, dt * 60);
  const speed = Math.hypot(moth.vx, moth.vy);
  const cap = MOTH.maxSpeed * slow;
  if (speed > cap) {
    moth.vx = (moth.vx / speed) * cap;
    moth.vy = (moth.vy / speed) * cap;
  }
  moth.x += moth.vx * dt;
  moth.y += moth.vy * dt;
  if (moth.x < MOTH.radius) { moth.x = MOTH.radius; moth.vx = Math.abs(moth.vx) * 0.4; }
  if (moth.x > FIELD.width - MOTH.radius) { moth.x = FIELD.width - MOTH.radius; moth.vx = -Math.abs(moth.vx) * 0.4; }
  if (moth.y < MOTH.radius + 64) { moth.y = MOTH.radius + 64; moth.vy = Math.abs(moth.vy) * 0.4; }
  if (moth.y > FIELD.height - MOTH.radius) { moth.y = FIELD.height - MOTH.radius; moth.vy = -Math.abs(moth.vy) * 0.4; }
  if (Math.abs(moth.vx) > 20) moth.facing = moth.vx > 0 ? 1 : -1;
  moth.wingPhase += dt * (6 + speed / 45);
}

export function isInvulnerable(moth, now) {
  return now < moth.invulnerableUntil;
}
