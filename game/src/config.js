// Tuning constants for Gobble Getaway. One place for every number the
// designers tune: speeds, sizes, spawn rates and stage boundaries.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 468;
export const GOAL_DISTANCE = 1200;

export const TURKEY = {
  x: 190,
  w: 58,
  h: 52,
  runSpeed: 265,
  jumpSpeed: 560,
  gravity: 1500,
  maxFall: 720,
};

export const FARMER = {
  w: 64,
  h: 96,
  // How fast the farmer closes in when the turkey dawdles, and how fast
  // he falls behind when the turkey sprints.
  chaseSpeed: 118,
  lagSpeed: 235,
  catchDistance: 46,
};

export const STAGES = [
  { name: 'THE FARMYARD', from: 0, to: 400, skyTop: '#f7b733', skyBottom: '#fcf6d9', ground: '#8a5a2b', hill: '#7fae4c' },
  { name: 'THE BARN', from: 400, to: 800, skyTop: '#e8823a', skyBottom: '#f9e3b8', ground: '#6e4a22', hill: '#5d8a3c' },
  { name: 'THE KITCHEN', from: 800, to: 1200, skyTop: '#b6542f', skyBottom: '#f2c98a', ground: '#5a3a1c', hill: '#4a6e30' },
];

export const SCORE = {
  corn: 10,
  goldenCorn: 50,
  metre: 1,
  hideBonus: 25,
  stageBonus: 100,
};

export const SPAWN = {
  // Seconds between obstacle spawns, shrinking as the stages get harder.
  startGap: 1.7,
  endGap: 0.75,
  cornChance: 0.45,
  hayChance: 0.16,
  goldenChance: 0.12,
};
