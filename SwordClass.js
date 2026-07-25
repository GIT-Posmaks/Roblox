export class SettingsView {
  constructor(settings) {
    this.settings = settings;
    this.volume = document.getElementById('volumeSlider');
    this.volumeValue = document.getElementById('volumeValue');
    this.quality = document.getElementById('qualitySelect');
    this.volume.addEventListener('input', () => {
      settings.setVolume(Number(this.volume.value) / 100);
      this.volumeValue.textContent = `${this.volume.value}%`;
    });
    this.quality.addEventListener('change', () => settings.setQuality(this.quality.value));
    this.render();
  }
  render() {
    this.volume.value = Math.round(this.settings.volume * 100);
    this.volumeValue.textContent = `${this.volume.value}%`;
    this.quality.value = this.settings.quality;
  }
}
