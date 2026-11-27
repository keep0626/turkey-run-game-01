// Gobble Getaway — boot, game loop and state machine.
// States: title → playing → (paused) → caught | escaped, then restart.
// Screenshot mode: ?shot=title|play|caught|escaped renders a fixed demo
// state of the game for the entry's screenshots.
import { VIEW_W, VIEW_H, GROUND_Y, GOAL_DISTANCE, SCORE, STAGES } from './config.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Obstacles } from './obstacles.js';
import { World } from './world.js';
import { Hud } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const input = new Input(canvas);
const sound = new Sound();
const turkey = new Turkey();
const farmer = new Farmer();
const obstacles = new Obstacles();
const world = new World();
const hud = new Hud();

let state = 'title';
let score = 0;
let distance = 0;
let lives = 3;
let cornEaten = 0;
let scrollX = 0;
let stumble = 0;
let toastText = '';
let toastAlpha = 0;
let stageReached = 0;
let lastTime = 0;
let shotMode = null;

function setStatus(text) { statusEl.textContent = text; }

function resetRun() {
  turkey.reset();
  farmer.reset();
  obstacles.reset();
  score = 0; distance = 0; lives = 3; cornEaten = 0;
  scrollX = 0; stumble = 0; stageReached = 0;
  toastText = ''; toastAlpha = 0;
}

function showToast(text) { toastText = text; toastAlpha = 1; }

function startGame() {
  resetRun();
  state = 'playing';
  sound.ensure();
  sound.gobble();
  setStatus('Running! Outrun the farmer and reach the forest.');
}

function endGame(won) {
  state = won ? 'escaped' : 'caught';
  if (won) { sound.win(); setStatus('Escaped! You reached the forest. Score ' + score + '.'); }
  else { sound.lose(); setStatus('Caught by the farmer. Score ' + score + '. Press R to run again.'); }
}

function loseLife(reason) {
  lives -= 1;
  turkey.hurt();
  farmer.reset();
  sound.hurt();
  if (lives <= 0) { endGame(false); return; }
  if (reason === 'caught') {
    showToast('CAUGHT! ' + lives + (lives === 1 ? ' life' : ' lives') + ' left!');
    setStatus('The farmer grabbed you! ' + lives + ' lives left.');
  } else {
    showToast('OUCH! ' + lives + (lives === 1 ? ' life' : ' lives') + ' left!');
    setStatus('That hurt! ' + lives + ' lives left. Keep running!');
  }
}

function currentStage() {
  for (const s of STAGES) if (distance >= s.from && distance < s.to) return s;
  return STAGES[STAGES.length - 1];
}

function update(dt) {
  if (state !== 'playing') return;
  // Scroll speed grows as the turkey gets further from the farm.
  const speed = Math.min(520, 300 + distance * 0.12) * (stumble > 0 ? 0.45 : 1);
  if (stumble > 0) stumble -= dt;
  distance += (speed * dt) / 5;
  score += Math.floor((speed * dt) / 5) * SCORE.metre;
  scrollX += speed * dt;

  const ev = turkey.update(dt, input, speed);
  if (ev === 'jump') sound.jump();

  const moving = input.steerX() >= 0 && stumble <= 0;
  farmer.update(dt, turkey, speed, moving);
  if (farmer.threat(turkey) > 0.65) sound.alarm(dt);

  // Hiding in a haystack shakes the farmer off.
  if (input.takeHide()) {
    const hay = obstacles.nearestHay(turkey);
    if (hay && !turkey.hidden) {
      turkey.hide(3);
      farmer.startSearch(3);
      score += SCORE.hideBonus;
      sound.hide();
      showToast('HIDDEN! The farmer lost you! +' + SCORE.hideBonus);
    }
  }

  obstacles.update(dt, speed, distance);
  const hit = obstacles.collide(turkey);
  if (hit === 'corn') { score += SCORE.corn; cornEaten += 1; sound.pickup(); }
  else if (hit === 'golden') { score += SCORE.goldenCorn; cornEaten += 1; sound.golden(); showToast('GOLDEN CORN! +' + SCORE.goldenCorn); }
  else if (hit === 'hay') { /* standing by a haystack: press H to hide */ }
  else if (hit === 'hit') {
    stumble = 1.1;
    loseLife('hit');
  }

  if (farmer.catches(turkey)) loseLife('caught');

  // Stage milestones.
  const stageIdx = STAGES.indexOf(currentStage());
  if (stageIdx > stageReached) {
    stageReached = stageIdx;
    score += SCORE.stageBonus;
    showToast(currentStage().name + '! +' + SCORE.stageBonus);
    sound.gobble();
  }

  if (distance >= GOAL_DISTANCE) endGame(true);
  if (toastAlpha > 0) toastAlpha -= dt * 0.7;
}

function draw() {
  const stage = currentStage();
  world.draw(ctx, distance, scrollX);
  obstacles.draw(ctx);
  if (state === 'playing' || state === 'paused') {
    if (turkey.hidden) {
      // The turkey peeks out of the haystack it hides in.
      const hay = obstacles.nearestHay(turkey);
      if (hay) {
        turkey.draw(ctx, hay.x + hay.w / 2, GROUND_Y - 40, 0, { always: true });
      }
    } else {
      turkey.draw(ctx, undefined, undefined, undefined, { worried: farmer.threat(turkey) > 0.65 });
    }
    farmer.draw(ctx);
    hud.drawBar(ctx, { score, distance, lives, stage, threat: farmer.threat(turkey) });
    hud.toast(ctx, toastText, toastAlpha);
    if (state === 'paused') hud.drawPaused(ctx);
  } else if (state === 'title') {
    hud.drawTitle(ctx, (c, x, y, ph, o) => turkey.draw(c, x, y, ph, o));
  } else {
    // Caught or escaped end screen.
    hud.drawEnd(ctx, state === 'escaped', { score, distance, corn: cornEaten, stage }, (c, x, y, ph, o) => turkey.draw(c, x, y, ph, o));
  }
}

function frame(t) {
  const dt = Math.min(0.05, (t - lastTime) / 1000 || 0.016);
  lastTime = t;
  if (input.takePause() && (state === 'playing' || state === 'paused')) {
    state = state === 'playing' ? 'paused' : 'playing';
    sound.click();
  }
  if (state === 'title' && input.takeStart()) { startGame(); }
  else if ((state === 'caught' || state === 'escaped') && (input.takeRestart() || input.takeStart())) { startGame(); }
  if (state === 'playing') update(dt);
  draw();
  requestAnimationFrame(frame);
}

// Fixed demo states for the entry's screenshots (?shot=...).
function applyShotMode() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  shotMode = shot;
  if (shot === 'title') { state = 'title'; }
  else if (shot === 'play') {
    resetRun();
    state = 'playing';
    score = 340; distance = 612; lives = 2; cornEaten = 14;
    stageReached = 1;
    obstacles.items = [
      { kind: 'fence', x: 620, y: GROUND_Y - 46, w: 26, h: 46 },
      { kind: 'oven', x: 780, y: GROUND_Y - 92, w: 64, h: 92 },
      { kind: 'corn', x: 520, y: GROUND_Y - 120, w: 26, h: 34 },
      { kind: 'goldenCorn', x: 860, y: GROUND_Y - 160, w: 26, h: 34 },
      { kind: 'knife', x: 700, y: GROUND_Y - 90, w: 58, h: 12, spin: 1.2 },
    ];
    farmer.x = 60;
    turkey.x = 190;
  } else if (shot === 'caught') {
    resetRun();
    score = 486; distance = 743; lives = 0; cornEaten = 19;
    state = 'caught';
  } else if (shot === 'escaped') {
    resetRun();
    score = 1520; distance = GOAL_DISTANCE; lives = 2; cornEaten = 31;
    state = 'escaped';
  }
}

applyShotMode();
if (!shotMode) setStatus('Gobble Getaway. Press Enter or click to start.');
requestAnimationFrame(frame);
