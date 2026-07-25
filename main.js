export class InputManager {
  constructor(canvas, eventBus) {
    this.canvas = canvas;
    this.eventBus = eventBus;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouseButtons = new Set();
    this.mousePressed = new Set();
    this.pointerLocked = false;
    this.yawDelta = 0;
    this.pitchDelta = 0;
    this.zoomDelta = 0;
    this.touchVector = { x: 0, y: 0 };
    this.enabled = false;
    this.bindEvents();
  }

  normalizeKey(key) {
    const normalized = String(key).toLowerCase();
    return { arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd', ' ': 'spacebar' }[normalized] || normalized;
  }

  bindEvents() {
    window.addEventListener('keydown', event => {
      const key = this.normalizeKey(event.key);
      if (!this.keys.has(key)) this.pressed.add(key);
      this.keys.add(key);
      if (['w','a','s','d','spacebar','tab'].includes(key)) event.preventDefault();
    });
    window.addEventListener('keyup', event => this.keys.delete(this.normalizeKey(event.key)));
    this.canvas.addEventListener('mousedown', event => {
      if (!this.mouseButtons.has(event.button)) this.mousePressed.add(event.button);
      this.mouseButtons.add(event.button);
      if (this.enabled && !document.pointerLockElement && !this.isTouchDevice()) this.canvas.requestPointerLock?.();
    });
    window.addEventListener('mouseup', event => this.mouseButtons.delete(event.button));
    this.canvas.addEventListener('contextmenu', event => event.preventDefault());
    this.canvas.addEventListener('wheel', event => {
      if (!this.enabled) return;
      event.preventDefault();
      this.zoomDelta += Math.sign(event.deltaY);
    }, { passive: false });
    this.canvas.addEventListener('click', () => {
      if (this.enabled && !document.pointerLockElement && !this.isTouchDevice()) this.canvas.requestPointerLock?.();
    });
    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
      this.eventBus.emit('pointerlockchange', this.pointerLocked);
    });
    document.addEventListener('mousemove', event => {
      if (!this.pointerLocked || !this.enabled) return;
      this.yawDelta += event.movementX;
      this.pitchDelta += event.movementY;
    });
    window.addEventListener('blur', () => this.reset());
  }

  setEnabled(enabled) { this.enabled = enabled; if (!enabled) this.reset(); }
  isDown(key) { return this.enabled && this.keys.has(this.normalizeKey(key)); }
  wasPressed(key) { return this.enabled && this.pressed.has(this.normalizeKey(key)); }
  isMouseDown(button) { return this.enabled && this.mouseButtons.has(button); }
  wasMousePressed(button) { return this.enabled && this.mousePressed.has(button); }
  addLookDelta(x, y) { if (this.enabled) { this.yawDelta += x; this.pitchDelta += y; } }
  consumeLook() {
    const value = { x: this.yawDelta, y: this.pitchDelta, zoom: this.zoomDelta };
    this.yawDelta = 0;
    this.pitchDelta = 0;
    this.zoomDelta = 0;
    return value;
  }
  endFrame() { this.resetTransient(); }
  resetTransient() { this.pressed.clear(); this.mousePressed.clear(); this.yawDelta = 0; this.pitchDelta = 0; this.zoomDelta = 0; }
  reset() { this.keys.clear(); this.mouseButtons.clear(); this.resetTransient(); this.touchVector = { x: 0, y: 0 }; }
  setTouchVector(x, y) { this.touchVector.x = x; this.touchVector.y = y; }
  getTouchVector() { return this.enabled ? this.touchVector : { x: 0, y: 0 }; }
  isTouchDevice() { return matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0; }
}
