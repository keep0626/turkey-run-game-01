// Obstacles and pickups: fences to jump, the dreaded oven, flying
// carving knives, corn to collect and haystacks to hide in. Spawning
// gets denser and faster as the stages advance.
import { GROUND_Y, VIEW_W, SPAWN, SCORE } from './config.js';

function rand(a, b) { return a + Math.random() * (b - a); }

export class Obstacles {
  constructor() { this.reset(); }

  reset() {
    this.items = [];
    this.spawnTimer = 1.8;
    this.scroll = 0;
    this.spawned = 0;
  }

  stageIndex(distance) {
    if (distance < 400) return 0;
    if (distance < 800) return 1;
    return 2;
  }

  // Knives fly at one of two readable heights: low (jump over them) or
  // high (stay low and let them whistle past overhead).
  knifeY() {
    const y = GROUND_Y;
    return Math.random() < 0.5 ? rand(y - 46, y - 24) : rand(y - 165, y - 135);
  }

  spawn(distance) {
    this.spawned += 1;
    const stage = this.stageIndex(distance);
    // The first two spawns are gentle: a fence to hop, nothing else.
    if (this.spawned <= 2) {
      this.items.push({ kind: 'fence', x: VIEW_W + 40, y: GROUND_Y - 46, w: 26, h: 46 });
      if (Math.random() < 0.5) {
        this.items.push({ kind: 'corn', x: VIEW_W + rand(120, 260), y: rand(GROUND_Y - 170, GROUND_Y - 60), w: 26, h: 34 });
      }
      this.spawnTimer = SPAWN.startGap + rand(0, 0.5);
      return;
    }
    const roll = Math.random();
    const y = GROUND_Y;
    if (roll < 0.3) {
      this.items.push({ kind: 'fence', x: VIEW_W + 40, y: y - 46, w: 26, h: 46 });
    } else if (roll < 0.52) {
      // The oven: tall, hot, and impossible to jump clean over — hop the
      // low side gap by jumping just before it, or slip past high.
      this.items.push({ kind: 'oven', x: VIEW_W + 40, y: y - 92, w: 64, h: 92 });
    } else if (roll < 0.78) {
      // A carving knife whistles across at a random height.
      this.items.push({ kind: 'knife', x: VIEW_W + 40, y: this.knifeY(), w: 58, h: 12, spin: rand(0, 6) });
    } else {
      this.items.push({ kind: 'fence', x: VIEW_W + 40, y: y - 46, w: 26, h: 46 });
      this.items.push({ kind: 'knife', x: VIEW_W + 180, y: this.knifeY(), w: 58, h: 12, spin: rand(0, 6) });
    }
    if (Math.random() < SPAWN.cornChance) {
      const golden = Math.random() < SPAWN.goldenChance;
      this.items.push({
        kind: golden ? 'goldenCorn' : 'corn',
        x: VIEW_W + rand(60, 320), y: rand(y - 170, y - 60), w: 26, h: 34,
      });
    }
    if (Math.random() < SPAWN.hayChance) {
      this.items.push({ kind: 'hay', x: VIEW_W + rand(120, 300), y: y - 64, w: 74, h: 64 });
    }
    const gap = Math.max(SPAWN.endGap, SPAWN.startGap - stage * 0.35);
    this.spawnTimer = gap + rand(0, 0.5);
  }

  update(dt, speed, distance) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) this.spawn(distance);
    for (const it of this.items) {
      it.x -= speed * dt;
      if (it.kind === 'knife') { it.x -= 140 * dt; it.spin += dt * 9; }
    }
    this.items = this.items.filter((it) => it.x > -140);
  }

  // Returns an event string for the main loop: 'corn', 'golden', 'hay',
  // 'hit' (oven/fence/knife) or null. Hiding is handled by the caller.
  collide(turkey) {
    if (turkey.invuln > 0) return null;
    const tb = { l: turkey.left + 8, r: turkey.right - 8, t: turkey.top + 6, b: turkey.bottom - 4 };
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      const b = { l: it.x, r: it.x + it.w, t: it.y, b: it.y + it.h };
      if (tb.r < b.l || tb.l > b.r || tb.b < b.t || tb.t > b.b) continue;
      if (it.kind === 'corn' || it.kind === 'goldenCorn') {
        this.items.splice(i, 1);
        return it.kind === 'goldenCorn' ? 'golden' : 'corn';
      }
      if (it.kind === 'hay') return 'hay';
      return 'hit';
    }
    return null;
  }

  nearestHay(turkey) {
    let best = null;
    for (const it of this.items) {
      if (it.kind !== 'hay') continue;
      const d = Math.abs(it.x + it.w / 2 - turkey.x);
      if (d < 90 && (!best || d < best.d)) best = { item: it, d };
    }
    return best ? best.item : null;
  }

  draw(ctx) {
    for (const it of this.items) {
      if (it.kind === 'fence') this.drawFence(ctx, it);
      else if (it.kind === 'oven') this.drawOven(ctx, it);
      else if (it.kind === 'knife') this.drawKnife(ctx, it);
      else if (it.kind === 'corn' || it.kind === 'goldenCorn') this.drawCorn(ctx, it);
      else if (it.kind === 'hay') this.drawHay(ctx, it);
    }
  }

  drawFence(ctx, it) {
    ctx.fillStyle = '#6e4a22';
    ctx.fillRect(it.x, it.y, 5, it.h);
    ctx.fillRect(it.x + it.w - 5, it.y, 5, it.h);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(it.x - 4, it.y + 8, it.w + 8, 7);
    ctx.fillRect(it.x - 4, it.y + 26, it.w + 8, 7);
  }

  drawOven(ctx, it) {
    // A squat black farmhouse oven, door glowing with heat.
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(it.x, it.y, it.w, it.h);
    ctx.fillStyle = '#3d3d3d';
    ctx.fillRect(it.x + 4, it.y + 4, it.w - 8, 16);
    ctx.fillStyle = '#e67e22';
    const flick = 0.7 + Math.sin(Date.now() / 130 + it.x) * 0.3;
    ctx.globalAlpha = flick;
    ctx.beginPath();
    ctx.ellipse(it.x + it.w / 2, it.y + 58, 20, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(it.x + it.w / 2 - 24, it.y + 44, 48, 5);
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', it.x + it.w / 2, it.y + 26);
    // Heat shimmer marks.
    ctx.strokeStyle = '#f39c12';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(it.x + 12 + i * 20, it.y - 6 - Math.sin(Date.now() / 200 + i) * 3);
      ctx.lineTo(it.x + 12 + i * 20, it.y - 16);
      ctx.stroke();
    }
  }

  drawKnife(ctx, it) {
    ctx.save();
    ctx.translate(it.x + it.w / 2, it.y + it.h / 2);
    ctx.rotate(Math.sin(it.spin) * 0.5);
    ctx.fillStyle = '#bdc3c7';
    ctx.fillRect(-29, -4, 44, 8);
    ctx.beginPath();
    ctx.moveTo(15, -4); ctx.lineTo(29, 0); ctx.lineTo(15, 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d3413';
    ctx.fillRect(-29, -4, 14, 8);
    ctx.restore();
  }

  drawCorn(ctx, it) {
    const golden = it.kind === 'goldenCorn';
    ctx.save();
    ctx.translate(it.x + it.w / 2, it.y + it.h / 2 + Math.sin(Date.now() / 300 + it.x) * 3);
    ctx.fillStyle = golden ? '#f1c40f' : '#f39c12';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = golden ? '#fff176' : '#f9d976';
    for (let r = -1; r <= 1; r++) {
      ctx.beginPath(); ctx.ellipse(0, r * 8, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#27ae60';
    ctx.beginPath();
    ctx.moveTo(-8, 8); ctx.lineTo(0, 20); ctx.lineTo(8, 8);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  drawHay(ctx, it) {
    ctx.fillStyle = '#d4a017';
    ctx.beginPath();
    ctx.ellipse(it.x + it.w / 2, it.y + it.h - 8, it.w / 2, 26, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e8c33a';
    ctx.beginPath();
    ctx.ellipse(it.x + it.w / 2, it.y + it.h - 14, it.w / 2 - 10, 20, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#a67c00';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(it.x + it.w / 2 + i * 12, it.y + it.h - 34);
      ctx.lineTo(it.x + it.w / 2 + i * 14, it.y + it.h - 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#5d3413';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE (H)', it.x + it.w / 2, it.y - 8);
  }
}
