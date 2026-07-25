export class AdMetricsSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.totals = {
      requested: 0,
      opened: 0,
      rewarded: 0,
      closed: 0,
      errors: 0,
      interstitialShown: 0,
    };
    this.placements = {};
    this.history = [];
    this.bind();
  }

  bind() {
    this.eventBus.on('adrequest', payload => this.record('requested', payload));
    this.eventBus.on('adopen', payload => this.record('opened', payload));
    this.eventBus.on('adrewarded', payload => this.record('rewarded', payload));
    this.eventBus.on('adclosed', payload => this.record('closed', payload));
    this.eventBus.on('aderror', error => this.record('errors', { type: 'unknown', placementId: 'unknown', message: String(error?.message || error) }));
    this.eventBus.on('interstitialshown', payload => this.record('interstitialShown', { type: 'interstitial', placementId: payload?.reason || 'logicalBreak' }));
  }

  record(metric, payload = {}) {
    if (!Object.hasOwn(this.totals, metric)) return;
    this.totals[metric] += 1;
    const placementId = String(payload.placementId || payload.reason || 'unknown');
    if (!this.placements[placementId]) {
      this.placements[placementId] = { requested: 0, opened: 0, rewarded: 0, closed: 0, errors: 0, interstitialShown: 0 };
    }
    this.placements[placementId][metric] += 1;
    this.history.push({
      metric,
      placementId,
      type: payload.type || 'unknown',
      at: Date.now(),
      simulated: Boolean(payload.simulated),
    });
    if (this.history.length > 40) this.history.splice(0, this.history.length - 40);
    this.eventBus.emit('admetricschange', this.serialize());
  }

  load(data = {}) {
    for (const key of Object.keys(this.totals)) this.totals[key] = Math.max(0, Number(data.totals?.[key]) || 0);
    this.placements = data.placements && typeof data.placements === 'object' ? structuredClone(data.placements) : {};
    this.history = Array.isArray(data.history) ? data.history.slice(-40) : [];
  }

  serialize() {
    return {
      totals: { ...this.totals },
      placements: structuredClone(this.placements),
      history: this.history.slice(-40),
    };
  }
}
