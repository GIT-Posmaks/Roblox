export class GameLoop {
  constructor(update, render) {
    this.update = update;
    this.render = render;
    this.running = false;
    this.lastTime = 0;
    this.accumulator = 0;
    this.fixedStep = 1 / 60;
    this.maxDelta = 0.05;
    this.frame = this.frame.bind(this);
  }
  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this.frame);
  }
  stop() { this.running = false; }
  frame(now) {
    if (!this.running) return;
    const delta = Math.min(this.maxDelta, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.accumulator += delta;
    while (this.accumulator >= this.fixedStep) {
      this.update(this.fixedStep);
      this.accumulator -= this.fixedStep;
    }
    this.render(delta, this.accumulator / this.fixedStep);
    requestAnimationFrame(this.frame);
  }
}
