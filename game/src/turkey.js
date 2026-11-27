// The turkey: movement, jumping, hiding and its hand-drawn look.
// Original art: a plump brown turkey with a fanned tail, drawn in canvas
// shapes — no borrowed sprites.
import { TURKEY, GROUND_Y, VIEW_H } from './config.js';

export class Turkey {
  constructor() { this.reset(); }

  reset() {
    this.x = TURKEY.x;
    this.y = GROUND_Y - TURKEY.h;
    this.vy = 0;
    this.onGround = true;
    this.runPhase = 0;
    this.invuln = 0;
    this.hidden = false;
    this.hideTimer = 0;
    this.w = TURKEY.w;
    this.h = TURKEY.h;
    this.facing = 1;
  }

  get top() { return this.y; }
  get bottom() { return this.y + this.h; }
  get left() { return this.x - this.w / 2; }
  get right() { return this.x + this.w / 2; }

  update(dt, input, speed) {
    if (this.hidden) {
      this.hideTimer -= dt;
      if (this.hideTimer <= 0) this.hidden = false;
      return;
    }
    const steerX = input.steerX();
    const steerY = input.steerY();
    // The turkey always runs forward; steering shifts it within the yard.
    this.x += steerX * TURKEY.runSpeed * 0.55 * dt;
    this.x = Math.max(70, Math.min(560, this.x));
    // Up/down moves the turkey between the yard's near and far rows.
    this.y += steerY * 150 * dt;
    const minY = GROUND_Y - TURKEY.h - 120;
    this.y = Math.max(minY, Math.min(GROUND_Y - TURKEY.h, this.y));

    if (input.takeJump() && this.onGround) {
      this.vy = -TURKEY.jumpSpeed;
      this.onGround = false;
      return 'jump';
    }
    if (!this.onGround) {
      this.vy += TURKEY.gravity * dt;
      if (this.vy > TURKEY.maxFall) this.vy = TURKEY.maxFall;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y - TURKEY.h) {
        this.y = GROUND_Y - TURKEY.h;
        this.vy = 0;
        this.onGround = true;
      }
    }
    this.runPhase += dt * speed * 0.045;
    if (this.invuln > 0) this.invuln -= dt;
    return null;
  }

  hide(seconds) {
    this.hidden = true;
    this.hideTimer = seconds;
    this.vy = 0;
    this.onGround = true;
  }

  hurt() { this.invuln = 2; }

  draw(ctx, x, y, phase, opts) {
    const o = opts || {};
    const blink = this.invuln > 0 && Math.floor(this.invuln * 12) % 2 === 0;
    if (blink && !o.always) return;
    const px = x === undefined ? this.x : x;
    const py = y === undefined ? this.y : y;
    const ph = phase === undefined ? this.runPhase : phase;
    const bob = this.onGround ? Math.sin(ph * 2) * 2 : 0;
    const legSwing = this.onGround ? Math.sin(ph * 2) * 7 : 6;
    ctx.save();
    ctx.translate(px, py + bob);
    // Tail fan.
    const tailCols = ['#c0392b', '#e67e22', '#f1c40f', '#8e44ad', '#c0392b'];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.42;
      ctx.save();
      ctx.translate(-14, 8);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = tailCols[i];
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5d76e';
      ctx.beginPath();
      ctx.ellipse(0, -44, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e67e22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, 34); ctx.lineTo(-6 + legSwing, 50);
    ctx.moveTo(6, 34); ctx.lineTo(6 - legSwing, 50);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#7b4b21';
    ctx.beginPath();
    ctx.ellipse(0, 12, 26, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a0662f';
    ctx.beginPath();
    ctx.ellipse(0, 16, 20, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#5d3413';
    ctx.beginPath();
    ctx.ellipse(-4, 12, 15, 11, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.fillStyle = '#8e5a2b';
    ctx.fillRect(14, -22, 10, 26);
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.arc(19, -26, 13, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.moveTo(30, -28); ctx.lineTo(42, -24); ctx.lineTo(30, -20);
    ctx.closePath(); ctx.fill();
    // Wattle.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(26, -16, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(22, -30, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(23, -30, 2, 0, Math.PI * 2); ctx.fill();
    if (o.worried) {
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(14, -38); ctx.lineTo(28, -36); ctx.stroke();
    }
    ctx.restore();
  }
}
