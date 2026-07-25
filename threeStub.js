export class AudioManager {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.enabled = true;
    this.paused = false;
    this.volume = 0.72;
  }
  async unlock() {
    if (!this.context) {
      const AudioContextType = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextType) return;
      this.context = new AudioContextType();
      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = 0.3 * this.volume;
      this.masterGain.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') await this.context.resume();
  }
  playTone({ frequency = 440, duration = 0.08, type = 'square', volume = 0.15, slide = 0 } = {}) {
    if (!this.context || !this.enabled || this.paused) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
    if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), this.context.currentTime + duration);
    gain.gain.setValueAtTime(volume, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(this.masterGain);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }
  attack() { this.playTone({ frequency: 150, duration: 0.07, type: 'sawtooth', volume: 0.12, slide: 220 }); }
  hit() { this.playTone({ frequency: 95, duration: 0.11, type: 'square', volume: 0.15, slide: -35 }); }
  coin() { this.playTone({ frequency: 740, duration: 0.09, type: 'sine', volume: 0.12, slide: 260 }); }
  loot() { this.playTone({ frequency: 420, duration: 0.35, type: 'triangle', volume: 0.13, slide: 500 }); }
  ability() { this.playTone({ frequency: 260, duration: 0.18, type: 'sawtooth', volume: 0.12, slide: 440 }); }
  damage() { this.playTone({ frequency: 80, duration: 0.16, type: 'square', volume: 0.16, slide: -25 }); }
  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, Number(value) || 0));
    if (this.masterGain) this.masterGain.gain.value = 0.3 * this.volume;
  }
  setPaused(paused) {
    this.paused = paused;
    if (!this.context) return;
    if (paused && this.context.state === 'running') this.context.suspend().catch(() => {});
    if (!paused && this.context.state === 'suspended') this.context.resume().catch(() => {});
  }
}
