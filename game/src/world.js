// The scrolling world: sky, sun, clouds, hills, farmhouse, barn and
// kitchen silhouettes, and the ground the turkey runs over. The palette
// shifts with each stage, from golden farmyard to the warm kitchen.
import { VIEW_W, VIEW_H, GROUND_Y, STAGES } from './config.js';

export class World {
  constructor() {
    this.clouds = [];
    for (let i = 0; i < 7; i++) {
      this.clouds.push({ x: Math.random() * VIEW_W, y: 40 + Math.random() * 110, s: 0.7 + Math.random() * 0.8 });
    }
    this.tufts = [];
    for (let i = 0; i < 40; i++) this.tufts.push(Math.random() * VIEW_W);
    this.pumpkins = [];
    for (let i = 0; i < 10; i++) this.pumpkins.push(Math.random() * VIEW_W);
  }

  stageFor(distance) {
    for (const s of STAGES) if (distance >= s.from && distance < s.to) return s;
    return STAGES[STAGES.length - 1];
  }

  draw(ctx, distance, scrollX) {
    const stage = this.stageFor(distance);
    const stageIdx = STAGES.indexOf(stage);
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    // Sun.
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(820, 74, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f9d976';
    ctx.beginPath(); ctx.arc(820, 74, 26, 0, Math.PI * 2); ctx.fill();
    // Clouds drift slowly.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const c of this.clouds) {
      const cx = ((c.x - scrollX * 0.15) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, 42 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 26 * c.s, c.y + 4, 30 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rolling hills.
    ctx.fillStyle = stage.hill;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 20) {
      const off = (x + scrollX * 0.3) % 480;
      ctx.lineTo(x, GROUND_Y - 46 - Math.sin(off / 480 * Math.PI * 2) * 26);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath(); ctx.fill();
    this.drawScenery(ctx, stageIdx, scrollX);
    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
    // Grass tufts and pumpkins scroll past.
    ctx.strokeStyle = '#4a6e30';
    ctx.lineWidth = 2;
    for (const t of this.tufts) {
      const tx = ((t - scrollX) % (VIEW_W + 60) + VIEW_W + 60) % (VIEW_W + 60) - 30;
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y + 22); ctx.lineTo(tx - 4, GROUND_Y + 12);
      ctx.moveTo(tx + 4, GROUND_Y + 22); ctx.lineTo(tx + 8, GROUND_Y + 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#e67e22';
    for (const p of this.pumpkins) {
      const px = ((p - scrollX * 0.9) % (VIEW_W + 120) + VIEW_W + 120) % (VIEW_W + 120) - 60;
      ctx.beginPath(); ctx.ellipse(px, GROUND_Y + 52, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#27ae60';
      ctx.fillRect(px - 2, GROUND_Y + 38, 4, 6);
      ctx.fillStyle = '#e67e22';
    }
  }

  drawScenery(ctx, stageIdx, scrollX) {
    if (stageIdx === 0) {
      // Farmhouse with a smoking chimney.
      const fx = 700 - ((scrollX * 0.5) % 1400);
      this.farmhouse(ctx, fx, GROUND_Y - 6);
      this.barn(ctx, 180 - ((scrollX * 0.5) % 1400), GROUND_Y - 6);
    } else if (stageIdx === 1) {
      // Big red barn and a windmill.
      this.barn(ctx, 420 - ((scrollX * 0.5) % 1200), GROUND_Y - 6);
      this.windmill(ctx, 760 - ((scrollX * 0.5) % 1200), GROUND_Y - 6);
    } else {
      // Kitchen windows and a hanging pot rack overhead.
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 4; i++) {
        const wx = 120 + i * 220 - ((scrollX * 0.2) % 220);
        ctx.fillRect(wx, 70, 90, 110);
        ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4;
        ctx.strokeRect(wx, 70, 90, 110);
        ctx.beginPath(); ctx.moveTo(wx + 45, 70); ctx.lineTo(wx + 45, 180); ctx.stroke();
      }
      ctx.fillStyle = '#5d3413';
      ctx.fillRect(60, 30, 840, 10);
      ctx.fillStyle = '#2b2b2b';
      for (let i = 0; i < 4; i++) {
        const px = 140 + i * 200;
        ctx.beginPath(); ctx.arc(px, 62, 18, 0, Math.PI); ctx.fill();
      }
    }
  }

  farmhouse(ctx, x, y) {
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(x, y - 90, 130, 90);
    ctx.fillStyle = '#a93226';
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 90); ctx.lineTo(x + 65, y - 140); ctx.lineTo(x + 140, y - 90);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d3413';
    ctx.fillRect(x + 52, y - 40, 26, 40);
    ctx.fillStyle = '#7fb3d5';
    ctx.fillRect(x + 14, y - 70, 24, 24);
    ctx.fillRect(x + 92, y - 70, 24, 24);
  }

  barn(ctx, x, y) {
    ctx.fillStyle = '#a93226';
    ctx.fillRect(x, y - 110, 150, 110);
    ctx.beginPath();
    ctx.moveTo(x, y - 110); ctx.lineTo(x + 75, y - 160); ctx.lineTo(x + 150, y - 110);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(x + 55, y - 60, 40, 60);
    ctx.strokeStyle = '#f5e6c8'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 55, y - 60); ctx.lineTo(x + 95, y); ctx.moveTo(x + 95, y - 60); ctx.lineTo(x + 55, y);
    ctx.stroke();
  }

  windmill(ctx, x, y) {
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.moveTo(x - 14, y); ctx.lineTo(x - 6, y - 150); ctx.lineTo(x + 6, y - 150); ctx.lineTo(x + 14, y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d3413'; ctx.lineWidth = 5;
    const a = (Date.now() / 900) % (Math.PI * 2);
    for (let i = 0; i < 4; i++) {
      const ang = a + i * Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(x, y - 150);
      ctx.lineTo(x + Math.cos(ang) * 46, y - 150 + Math.sin(ang) * 46);
      ctx.stroke();
    }
  }
}
