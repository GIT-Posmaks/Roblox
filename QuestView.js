import { advertisingConfig } from '../config/advertising.js';

export class AdPlacementSystem {
  constructor(platform, eventBus) {
    this.platform = platform;
    this.eventBus = eventBus;
    this.sessionStartedAt = Date.now();
    this.lastInterstitialAt = 0;
    this.busy = false;
  }

  canShowInterstitial(reason) {
    const config = advertisingConfig.interstitial;
    if (!config.enabled || !config.placements[reason]) return false;
    if (this.busy || this.platform.localMode) return false;
    const now = Date.now();
    if (now - this.sessionStartedAt < config.minSessionMs) return false;
    if (now - this.lastInterstitialAt < config.minIntervalMs) return false;
    return true;
  }

  load(data = {}) {
    const value = Number(data.lastInterstitialAt) || 0;
    this.lastInterstitialAt = Math.max(0, Math.min(value, Date.now() + 60000));
  }

  serialize() {
    return { lastInterstitialAt: this.lastInterstitialAt };
  }

  async requestInterstitial(reason) {
    if (!this.canShowInterstitial(reason)) return false;
    this.busy = true;
    try {
      const shown = await this.platform.showInterstitialAd(reason);
      if (shown) {
        this.lastInterstitialAt = Date.now();
        this.eventBus.emit('interstitialshown', { reason, shownAt: this.lastInterstitialAt });
      }
      return shown;
    } finally {
      this.busy = false;
    }
  }

  async updateStickyBanner({ started, modalOpen }) {
    const config = advertisingConfig.stickyBanner;
    if (!config.enabled || config.mode !== 'menusOnly') return false;
    if (!started || modalOpen) return this.platform.showStickyBanner();
    return this.platform.hideStickyBanner();
  }
}
