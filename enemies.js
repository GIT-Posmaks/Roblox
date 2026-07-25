export class MobileControls {
  constructor(input, eventBus, canvas) {
    this.input = input;
    this.eventBus = eventBus;
    this.canvas = canvas;
    this.root = document.getElementById('mobileControls');
    this.joystick = document.getElementById('joystick');
    this.knob = document.getElementById('joystickKnob');
    this.joystickTouch = null;
    this.lookTouch = null;
    this.lastLook = null;
    if (input.isTouchDevice()) this.root.classList.remove('hidden');
    this.bindJoystick();
    this.bindLook();
    document.querySelectorAll('[data-action]').forEach(button => {
      const trigger = event => { event.preventDefault(); this.eventBus.emit('mobileaction', button.dataset.action); };
      button.addEventListener('touchstart', trigger, { passive: false });
      button.addEventListener('mousedown', trigger);
    });
  }
  bindJoystick() {
    const update = touch => {
      const rect = this.joystick.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      let x = (touch.clientX - centerX) / (rect.width * 0.36);
      let y = (touch.clientY - centerY) / (rect.height * 0.36);
      const length = Math.hypot(x, y);
      if (length > 1) { x /= length; y /= length; }
      this.input.setTouchVector(x, -y);
      this.knob.style.transform = `translate(${x * 38}px, ${y * 38}px)`;
    };
    this.joystick.addEventListener('touchstart', event => {
      event.preventDefault();
      const touch = event.changedTouches[0];
      this.joystickTouch = touch.identifier;
      update(touch);
    }, { passive: false });
    this.joystick.addEventListener('touchmove', event => {
      event.preventDefault();
      const touch = [...event.touches].find(entry => entry.identifier === this.joystickTouch);
      if (touch) update(touch);
    }, { passive: false });
    const release = event => {
      if ([...event.changedTouches].some(entry => entry.identifier === this.joystickTouch)) {
        this.joystickTouch = null;
        this.input.setTouchVector(0, 0);
        this.knob.style.transform = '';
      }
    };
    this.joystick.addEventListener('touchend', release);
    this.joystick.addEventListener('touchcancel', release);
  }
  bindLook() {
    this.canvas.addEventListener('touchstart', event => {
      const touch = [...event.changedTouches].find(entry => entry.clientX > window.innerWidth * 0.35);
      if (!touch) return;
      this.lookTouch = touch.identifier;
      this.lastLook = { x: touch.clientX, y: touch.clientY };
    }, { passive: true });
    this.canvas.addEventListener('touchmove', event => {
      const touch = [...event.touches].find(entry => entry.identifier === this.lookTouch);
      if (!touch || !this.lastLook) return;
      this.input.addLookDelta((touch.clientX - this.lastLook.x) * 1.4, (touch.clientY - this.lastLook.y) * 1.4);
      this.lastLook = { x: touch.clientX, y: touch.clientY };
    }, { passive: true });
    const release = event => {
      if ([...event.changedTouches].some(entry => entry.identifier === this.lookTouch)) { this.lookTouch = null; this.lastLook = null; }
    };
    this.canvas.addEventListener('touchend', release);
    this.canvas.addEventListener('touchcancel', release);
  }
}
