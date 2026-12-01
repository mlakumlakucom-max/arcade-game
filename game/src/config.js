// Glowmoth — Night Garden: tuning constants. One file, one job: every number
// the game balances on lives here so the other files read like rules, not math.
export const FIELD = { width: 1280, height: 800 };

// The moth (player).
export const MOTH = {
  radius: 22,
  accel: 2600,
  maxSpeed: 420,
  friction: 0.86,
  startWings: 3,
  maxWings: 5,
  invulnerableSeconds: 1.6,
};

// Nectar orbs: what the moth eats. They bloom from flowers, drift, then fade;
// a faded orb breaks the combo, so chasing far orbs is a real decision.
export const ORB = {
  radius: 13,
  baseValue: 10,
  lifeSeconds: 9,
  blinkSeconds: 2.5,
  spawnEvery: 1.15,
  maxOnField: 9,
};

// Moonpetals: rare golden orbs worth far more, spawned close to bats on purpose.
export const MOONPETAL = {
  radius: 17,
  baseValue: 100,
  lifeSeconds: 7,
  spawnEvery: 14,
};

// Combo: each orb eaten within the window raises the multiplier by one, to x8.
export const COMBO = { windowSeconds: 3.5, maxMultiplier: 8 };

// Bats: the main threat. They cross the garden in sine waves and get faster
// and more numerous every night.
export const BAT = {
  radius: 26,
  baseSpeed: 150,
  speedPerNight: 26,
  spawnEvery: 3.4,
  spawnEveryMin: 1.1,
  maxOnField: 7,
  nearMissRadius: 64,
  nearMissValue: 25,
};

// Spider webs: hang from the top of the garden, still and easy to see, and
// cost a wing plus a slow on touch.
export const WEB = {
  radius: 34,
  slowSeconds: 1.2,
  spawnPerNight: 2,
  maxOnField: 6,
};

// Power-ups.
export const POWER = {
  lanternSeconds: 8, // magnet: orbs drift toward the moth
  slowSeconds: 5, // moonbeam: everything else moves at half speed
  dewdropChance: 0.22, // a power-up drop is a dewdrop (extra wing) this often
};

// Nights (waves): finish the quota and dawn breaks; the next night is harder.
export const NIGHT = {
  quotaBase: 10,
  quotaPerNight: 4,
  orbSpeedPerNight: 6,
  batSpeedPerNight: 26,
};

// Fixed step used by the screenshot scenes so a seed always gives one frame.
export const STEP = 1 / 60;
