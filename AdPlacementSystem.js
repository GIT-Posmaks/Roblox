export class SettingsSystem {
  constructor(audio, rendererHost, eventBus) {
    Object.assign(this, { audio, rendererHost, eventBus });
    this.volume = 0.72;
    this.quality = 'high';
  }
  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, Number(value) || 0));
    this.audio.setVolume(this.volume);
    this.eventBus.emit('settingschange', this.serialize());
  }
  setQuality(value) {
    this.quality = ['low','medium','high'].includes(value) ? value : 'high';
    this.rendererHost.setQuality(this.quality);
    this.eventBus.emit('settingschange', this.serialize());
  }
  load(data = {}) {
    this.volume = Number.isFinite(Number(data.volume)) ? Math.max(0, Math.min(1, Number(data.volume))) : 0.72;
    this.quality = ['low','medium','high'].includes(data.quality) ? data.quality : 'high';
    this.audio.setVolume(this.volume);
    this.rendererHost.setQuality(this.quality);
  }
  serialize() { return { volume: this.volume, quality: this.quality }; }
}
