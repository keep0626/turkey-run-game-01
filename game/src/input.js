// Keyboard and mouse input for Gobble Getaway.
// Arrow keys / WASD steer the turkey, Space or a mouse click jumps,
// holding the mouse steers the turkey toward the pointer, Enter starts,
// R restarts, P pauses, H hides in a haystack.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.jumpQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.hideQueued = false;
    this.pointerDown = false;
    this.pointerX = 0;
    this.pointerY = 0;
    this.pointerActive = false;
    this.canvas = canvas;

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.key.toLowerCase());
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') this.jumpQueued = true;
      if (e.key === 'Enter') this.startQueued = true;
      if (e.key.toLowerCase() === 'r') this.restartQueued = true;
      if (e.key.toLowerCase() === 'p') this.pauseQueued = true;
      if (e.key.toLowerCase() === 'h') this.hideQueued = true;
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));

    const toGame = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
    };
    canvas.addEventListener('pointerdown', (e) => {
      const p = toGame(e);
      this.pointerX = p.x; this.pointerY = p.y;
      this.pointerDown = true; this.pointerActive = true;
      this.jumpQueued = true;
      this.startQueued = true;
    });
    canvas.addEventListener('pointermove', (e) => {
      const p = toGame(e);
      this.pointerX = p.x; this.pointerY = p.y;
      this.pointerActive = true;
    });
    window.addEventListener('pointerup', () => { this.pointerDown = false; });
  }

  // -1..1 steering from keys, or toward the pointer while it is held.
  steerX() {
    let x = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) x -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) x += 1;
    if (x !== 0) return x;
    if (this.pointerDown && this.pointerActive) {
      const dx = this.pointerX - 190;
      if (Math.abs(dx) > 24) return Math.sign(dx);
    }
    return 0;
  }

  steerY() {
    let y = 0;
    if (this.keys.has('arrowup') || this.keys.has('w')) y -= 1;
    if (this.keys.has('arrowdown') || this.keys.has('s')) y += 1;
    if (y !== 0) return y;
    if (this.pointerDown && this.pointerActive) {
      const dy = this.pointerY - 420;
      if (Math.abs(dy) > 30) return Math.sign(dy);
    }
    return 0;
  }

  takeJump() { const v = this.jumpQueued; this.jumpQueued = false; return v; }
  takeStart() { const v = this.startQueued; this.startQueued = false; return v; }
  takeRestart() { const v = this.restartQueued; this.restartQueued = false; return v; }
  takePause() { const v = this.pauseQueued; this.pauseQueued = false; return v; }
  takeHide() { const v = this.hideQueued; this.hideQueued = false; return v; }
}
