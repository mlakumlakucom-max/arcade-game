// The garden: flowers, nectar orbs, moonpetals, bats, spider webs, power-ups
// and particles, plus the night loop, the combo and the score. One step moves
// everything, resolves every touch, and reports what happened as event bits.
import { BAT, COMBO, FIELD, MOONPETAL, MOTH, NIGHT, ORB, POWER, STEP, WEB } from './config.js';
import { createRng, pick, range } from './random.js';
import { createMoth, isInvulnerable, updateMoth } from './player.js';

export const EVENT_NONE = 0;
export const EVENT_EAT = 1 << 0;
export const EVENT_MOONPETAL = 1 << 1;
export const EVENT_NEAR_MISS = 1 << 2;
export const EVENT_HURT = 1 << 3;
export const EVENT_POWER = 1 << 4;
export const EVENT_DAWN = 1 << 5;
export const EVENT_OVER = 1 << 6;
export const EVENT_MISS = 1 << 7;

const FLOWER_COLORS = ['#ff7eb6', '#ffd166', '#c77dff', '#7bdff2', '#ff9f5a', '#90f1a5'];
const POWER_KINDS = ['lantern', 'moonbeam', 'dewdrop'];

export function createWorld(seed) {
  const rng = createRng(seed);
  const world = {
    rng,
    seed,
    moth: createMoth(),
    time: 0,
    night: 1,
    score: 0,
    bestCombo: 0,
    combo: 0,
    comboLeft: 0,
    wings: MOTH.startWings,
    quota: NIGHT.quotaBase,
    collected: 0,
    eaten: 0,
    nearMisses: 0,
    moonpetals: 0,
    flowers: [],
    orbs: [],
    bats: [],
    webs: [],
    powers: [],
    particles: [],
    floaters: [],
    orbTimer: 0.6,
    batTimer: 2.2,
    petalTimer: 8,
    powerTimer: 18,
    dawnFlash: 0,
    hurtFlash: 0,
    over: false,
  };
  for (let i = 0; i < 14; i += 1) {
    world.flowers.push({
      x: range(rng, 50, FIELD.width - 50),
      y: range(rng, FIELD.height - 190, FIELD.height - 36),
      color: pick(rng, FLOWER_COLORS),
      phase: range(rng, 0, Math.PI * 2),
      size: range(rng, 15, 26),
    });
  }
  return world;
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  for (const key of Object.keys(fresh)) world[key] = fresh[key];
}

function quotaFor(night) {
  return NIGHT.quotaBase + (night - 1) * NIGHT.quotaPerNight;
}

function nightSpeed(night) {
  return 1 + (night - 1) * 0.12;
}

function spawnOrb(world, flower) {
  const f = flower ?? pick(world.rng, world.flowers);
  world.orbs.push({
    x: f.x,
    y: f.y - 26,
    vx: range(world.rng, -14, 14),
    vy: range(world.rng, -42, -18),
    age: 0,
    life: ORB.lifeSeconds,
    kind: 'nectar',
    hue: f.color,
    radius: ORB.radius,
    seed: world.rng(),
  });
}

function spawnMoonpetal(world) {
  // Moonpetals bloom near a bat on purpose: the big points sit beside danger.
  const bat = world.bats.length > 0 ? pick(world.rng, world.bats) : null;
  const x = bat ? Math.min(FIELD.width - 60, Math.max(60, bat.x + range(world.rng, -160, 160))) : range(world.rng, 80, FIELD.width - 80);
  const y = bat ? Math.min(FIELD.height - 120, Math.max(120, bat.y + range(world.rng, -120, 120))) : range(world.rng, 140, FIELD.height - 160);
  world.orbs.push({
    x, y, vx: 0, vy: -12, age: 0, life: MOONPETAL.lifeSeconds,
    kind: 'moonpetal', hue: '#ffe066', radius: MOONPETAL.radius, seed: world.rng(),
  });
}

function spawnBat(world) {
  const fromLeft = world.rng() < 0.5;
  world.bats.push({
    x: fromLeft ? -40 : FIELD.width + 40,
    y: range(world.rng, 110, FIELD.height - 160),
    vx: (BAT.baseSpeed + (world.night - 1) * BAT.speedPerNight) * (fromLeft ? 1 : -1) * range(world.rng, 0.9, 1.15),
    baseY: 0,
    phase: range(world.rng, 0, Math.PI * 2),
    amp: range(world.rng, 40, 110),
    freq: range(world.rng, 1.2, 2.4),
    flap: range(world.rng, 0, Math.PI * 2),
    nearMissed: false,
    radius: BAT.radius,
  });
  world.bats[world.bats.length - 1].baseY = world.bats[world.bats.length - 1].y;
}

function spawnWeb(world) {
  world.webs.push({
    x: range(world.rng, 90, FIELD.width - 90),
    y: range(world.rng, 130, 300),
    radius: WEB.radius,
    sway: range(world.rng, 0, Math.PI * 2),
  });
}

function spawnPower(world) {
  const kind = world.rng() < POWER.dewdropChance ? 'dewdrop' : pick(world.rng, ['lantern', 'moonbeam']);
  world.powers.push({
    x: range(world.rng, 80, FIELD.width - 80),
    y: range(world.rng, 140, FIELD.height - 200),
    kind,
    age: 0,
    life: 10,
    bob: range(world.rng, 0, Math.PI * 2),
  });
}

function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i += 1) {
    const angle = world.rng() * Math.PI * 2;
    const v = range(world.rng, speed * 0.3, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      age: 0, life: range(world.rng, 0.4, 0.9),
      color, size: range(world.rng, 2, 5),
    });
  }
}

function floater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, age: 0, life: 1.1 });
}

function addScore(world, base, x, y) {
  const mult = Math.max(1, world.combo);
  const points = base * mult;
  world.score += points;
  floater(world, x, y - 18, `+${points}`, mult > 1 ? '#ffe066' : '#ffffff');
  return points;
}

function hurtMoth(world, x, y) {
  world.wings -= 1;
  world.combo = 0;
  world.comboLeft = 0;
  world.moth.invulnerableUntil = world.time + 1.6;
  world.hurtFlash = 0.45;
  burst(world, x, y, '#ff5d8f', 22, 260);
  if (world.wings <= 0) {
    world.over = true;
    return EVENT_HURT | EVENT_OVER;
  }
  return EVENT_HURT;
}

/**
 * Advance the garden one fixed step. `steer` is the keyboard axis, `mouse`
 * the cursor; `sfx` may be null (screenshot scenes run silent). Returns
 * event bits describing what happened this step.
 */
export function stepWorld(world, steer, mouse, mouseDown, sfx) {
  if (world.over) return EVENT_NONE;
  const dt = STEP;
  const timeScale = world.time < world.moth.moonbeamUntil ? 0.5 : 1;
  const now = world.time;
  let events = EVENT_NONE;

  updateMoth(world.moth, steer, mouse, mouseDown, dt, now);

  // Combo clock: let it run out and the multiplier falls back to x1.
  if (world.combo > 0) {
    world.comboLeft -= dt;
    if (world.comboLeft <= 0) world.combo = 0;
  }
  if (world.dawnFlash > 0) world.dawnFlash -= dt;
  if (world.hurtFlash > 0) world.hurtFlash -= dt;

  // Spawners, paced by the night.
  world.orbTimer -= dt;
  if (world.orbTimer <= 0 && world.orbs.length < ORB.maxOnField) {
    spawnOrb(world);
    world.orbTimer = ORB.spawnEvery / nightSpeed(world.night);
  }
  world.batTimer -= dt;
  const batEvery = Math.max(BAT.spawnEveryMin, BAT.spawnEvery - (world.night - 1) * 0.35);
  if (world.batTimer <= 0 && world.bats.length < Math.min(BAT.maxOnField, 2 + world.night)) {
    spawnBat(world);
    world.batTimer = batEvery * range(world.rng, 0.8, 1.25);
  }
  world.petalTimer -= dt;
  if (world.petalTimer <= 0) {
    spawnMoonpetal(world);
    world.petalTimer = MOONPETAL.spawnEvery * range(world.rng, 0.85, 1.2);
  }
  world.powerTimer -= dt;
  if (world.powerTimer <= 0 && world.powers.length < 2) {
    spawnPower(world);
    world.powerTimer = range(world.rng, 16, 24);
  }

  // Orbs drift, age, and fade; a faded nectar orb breaks the combo.
  const moth = world.moth;
  const lantern = now < moth.lanternUntil;
  for (let i = world.orbs.length - 1; i >= 0; i -= 1) {
    const orb = world.orbs[i];
    orb.age += dt;
    orb.x += orb.vx * dt + Math.sin(now * 2 + orb.seed * 9) * 12 * dt;
    orb.y += orb.vy * dt;
    if (lantern) {
      const dx = moth.x - orb.x;
      const dy = moth.y - orb.y;
      const d = Math.hypot(dx, dy);
      if (d > 1 && d < 320) {
        orb.x += (dx / d) * 260 * dt;
        orb.y += (dy / d) * 260 * dt;
      }
    }
    if (orb.age >= orb.life) {
      if (orb.kind === 'nectar' && world.combo > 0) {
        world.combo = 0;
        world.comboLeft = 0;
        events |= EVENT_MISS;
      }
      world.orbs.splice(i, 1);
      continue;
    }
    const dx = moth.x - orb.x;
    const dy = moth.y - orb.y;
    if (Math.hypot(dx, dy) < MOTH.radius + orb.radius) {
      world.orbs.splice(i, 1);
      world.eaten += 1;
      world.combo = Math.min(COMBO.maxMultiplier, world.combo + 1);
      world.comboLeft = COMBO.windowSeconds;
      world.bestCombo = Math.max(world.bestCombo, world.combo);
      const base = orb.kind === 'moonpetal' ? MOONPETAL.baseValue : ORB.baseValue;
      addScore(world, base, orb.x, orb.y);
      burst(world, orb.x, orb.y, orb.hue, orb.kind === 'moonpetal' ? 26 : 12, 180);
      if (orb.kind === 'moonpetal') {
        world.moonpetals += 1;
        events |= EVENT_MOONPETAL;
        if (sfx) sfx.moonpetal();
      } else {
        world.collected += 1;
        events |= EVENT_EAT;
        if (sfx) sfx.nectar(world.combo);
      }
    }
  }

  // Power-ups: lantern pulls orbs in, moonbeam slows the world, dewdrop heals.
  for (let i = world.powers.length - 1; i >= 0; i -= 1) {
    const power = world.powers[i];
    power.age += dt;
    power.bob += dt * 2;
    if (power.age >= power.life) { world.powers.splice(i, 1); continue; }
    const dx = moth.x - power.x;
    const dy = moth.y - power.y;
    if (Math.hypot(dx, dy) < MOTH.radius + 20) {
      world.powers.splice(i, 1);
      if (power.kind === 'lantern') moth.lanternUntil = now + POWER.lanternSeconds;
      if (power.kind === 'moonbeam') moth.moonbeamUntil = now + POWER.slowSeconds;
      if (power.kind === 'dewdrop') world.wings = Math.min(MOTH.maxWings, world.wings + 1);
      burst(world, power.x, power.y, '#7bdff2', 18, 200);
      floater(world, power.x, power.y - 20, power.kind === 'dewdrop' ? '+1 WING' : power.kind.toUpperCase(), '#7bdff2');
      events |= EVENT_POWER;
      if (sfx) sfx.power();
    }
  }

  // Bats cross in sine waves. A close pass that misses pays a near-miss bonus;
  // a touch costs a wing.
  for (let i = world.bats.length - 1; i >= 0; i -= 1) {
    const bat = world.bats[i];
    bat.x += bat.vx * dt * timeScale;
    bat.phase += dt * bat.freq * timeScale;
    bat.y = bat.baseY + Math.sin(bat.phase) * bat.amp;
    bat.flap += dt * 14;
    const dx = moth.x - bat.x;
    const dy = moth.y - bat.y;
    const d = Math.hypot(dx, dy);
    if (!bat.nearMissed && d < BAT.nearMissRadius + MOTH.radius && d >= MOTH.radius + bat.radius) {
      bat.nearMissed = true;
      world.nearMisses += 1;
      world.score += BAT.nearMissValue;
      floater(world, bat.x, bat.y - 30, `CLOSE! +${BAT.nearMissValue}`, '#ffd166');
      events |= EVENT_NEAR_MISS;
      if (sfx) sfx.nearMiss();
    }
    if (d < MOTH.radius + bat.radius - 6) {
      if (!isInvulnerable(moth, now)) {
        events |= hurtMoth(world, moth.x, moth.y);
        if (sfx) sfx.hurt();
        if (world.over) {
          if (sfx) sfx.gameOver();
          return events;
        }
      }
      // Knock the bat away so one touch is one wing, never two.
      bat.vx = -bat.vx * 1.2;
      bat.x += bat.vx * dt * 2;
    }
    if (bat.x < -80 || bat.x > FIELD.width + 80) world.bats.splice(i, 1);
  }

  // Webs hang still; brushing one costs a wing and slows the moth.
  for (const web of world.webs) {
    web.sway += dt * 0.8;
    const dx = moth.x - web.x;
    const dy = moth.y - web.y;
    if (Math.hypot(dx, dy) < MOTH.radius + web.radius - 8) {
      if (!isInvulnerable(moth, now)) {
        moth.slowUntil = now + 1.2;
        events |= hurtMoth(world, moth.x, moth.y);
        if (sfx) sfx.hurt();
        if (world.over) {
          if (sfx) sfx.gameOver();
          return events;
        }
      }
    }
  }

  // Dawn: quota met, the night ends, the garden gets harder.
  if (world.collected >= world.quota) {
    world.night += 1;
    world.quota = quotaFor(world.night);
    world.collected = 0;
    world.dawnFlash = 0.9;
    const bonus = 50 * world.night;
    world.score += bonus;
    floater(world, FIELD.width / 2, FIELD.height / 2 - 60, `DAWN! NIGHT ${world.night}  +${bonus}`, '#ffe066');
    for (let i = 0; i < NIGHT.spawnPerNight && world.webs.length < WEB.maxOnField; i += 1) spawnWeb(world);
    events |= EVENT_DAWN;
    if (sfx) sfx.dawn();
  }

  // Particles and floating score text fade out.
  for (let i = world.particles.length - 1; i >= 0; i -= 1) {
    const p = world.particles[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    if (p.age >= p.life) world.particles.splice(i, 1);
  }
  for (let i = world.floaters.length - 1; i >= 0; i -= 1) {
    const f = world.floaters[i];
    f.age += dt;
    f.y -= 34 * dt;
    if (f.age >= f.life) world.floaters.splice(i, 1);
  }

  world.time += dt;
  return events;
}
