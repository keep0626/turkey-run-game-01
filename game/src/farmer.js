// The farmer: the chaser. He stalks in from the left, speeds up when the
// turkey dawdles, falls behind when it sprints, and wanders around
// searching while the turkey hides in a haystack.
import { FARMER, GROUND_Y, VIEW_W } from './config.js';

export class Farmer {
  constructor() { this.reset(); }

  reset() {
    this.x = -90;
    this.y = GROUND_Y - FARMER.h;
    this.searching = false;
    this.searchTimer = 0;
    this.walkPhase = 0;
    this.w = FARMER.w;
    this.h = FARMER.h;
  }

  get gap() { return this.x; }

  update(dt, turkey, turkeySpeed, turkeyMoving) {
    this.walkPhase += dt * 9;
    if (this.searching) {
      this.searchTimer -= dt;
      // Wander back and forth, peering behind haystacks.
      this.x += Math.sin(this.searchTimer * 2.4) * 40 * dt;
      if (this.searchTimer <= 0) this.searching = false;
      return;
    }
    // The farmer gains when the turkey stands still or moves left, and
    // loses ground when the turkey runs right at full speed.
    const push = turkeyMoving ? -FARMER.lagSpeed * 0.55 : FARMER.chaseSpeed;
    this.x += push * dt;
    if (this.x < -110) this.x = -110;
    if (this.x > VIEW_W) this.x = VIEW_W;
  }

  startSearch(seconds) {
    this.searching = true;
    this.searchTimer = seconds;
    this.x -= 60;
  }

  // How close the farmer is to catching the turkey, 0 (far) to 1 (on it).
  threat(turkey) {
    const gap = turkey.x - this.x;
    return Math.max(0, Math.min(1, 1 - gap / 420));
  }

  catches(turkey) {
    return !turkey.hidden && (turkey.x - this.x) < FARMER.catchDistance;
  }

  draw(ctx) {
    const swing = Math.sin(this.walkPhase) * 8;
    const px = this.x;
    const py = this.y;
    ctx.save();
    ctx.translate(px, py);
    // Legs (overalls).
    ctx.strokeStyle = '#2c4a7c';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-10, 62); ctx.lineTo(-10 + swing, 92);
    ctx.moveTo(10, 62); ctx.lineTo(10 - swing, 92);
    ctx.stroke();
    // Body: checked shirt and denim overalls.
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-24, 18, 48, 48);
    ctx.fillStyle = '#2c4a7c';
    ctx.fillRect(-20, 40, 40, 28);
    ctx.fillStyle = '#f5d76e';
    ctx.fillRect(-20, 40, 40, 4);
    // Arm raised, waving the carving knife.
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(20, 28); ctx.lineTo(40, 2);
    ctx.stroke();
    // The carving knife.
    ctx.save();
    ctx.translate(44, -4);
    ctx.rotate(-0.7);
    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(0, -3, 30, 6);
    ctx.beginPath();
    ctx.moveTo(30, -3); ctx.lineTo(40, 0); ctx.lineTo(30, 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d3413';
    ctx.fillRect(-10, -3, 10, 6);
    ctx.restore();
    // Head, beard and straw hat.
    ctx.fillStyle = '#f0c8a0';
    ctx.beginPath(); ctx.arc(0, 2, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath(); ctx.arc(0, 12, 13, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#f7d774';
    ctx.beginPath(); ctx.ellipse(0, -10, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-14, -26, 28, 16);
    // Angry eyes.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(-6, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(-2, -3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -3); ctx.lineTo(11, -5); ctx.stroke();
    ctx.restore();
    // "!" bubble when he is close.
    if (this.x > -20) {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px + 34, py - 44, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', px + 34, py - 36);
    }
  }
}
