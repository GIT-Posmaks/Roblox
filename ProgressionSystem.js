import { gameConfig } from '../config/gameConfig.js';

export class ZoneManager {
  constructor(zones, collisionWorld, eventBus) {
    this.zones = zones;
    this.collisionWorld = collisionWorld;
    this.eventBus = eventBus;
    this.gates = [];
    this.unlockedIndex = 1;
    this.currentZone = zones[0];
  }
  setGates(gates) { this.gates = gates; this.refreshGates(); }
  setUnlocked(index) { this.unlockedIndex = Math.max(1, Math.min(index, this.zones.length - 1)); this.refreshGates(); }
  refreshGates() {
    this.gates.forEach(gate => {
      gate.open = this.unlockedIndex >= gate.index;
      gate.barrier.visible = !gate.open;
      gate.label.visible = !gate.open;
      if (gate.open) this.collisionWorld.clearTag(`gate${gate.index}`);
    });
  }
  detect(position) {
    let best = this.zones[0];
    let distance = Infinity;
    for (const zone of this.zones) {
      const zoneDistance = Math.abs(position.x - zone.worldX);
      if (zoneDistance < distance) { best = zone; distance = zoneDistance; }
    }
    if (best !== this.currentZone) {
      this.currentZone = best;
      this.eventBus.emit('zonechange', best);
    }
    return best;
  }
  canEnter(position) {
    const maxX = this.zones[this.unlockedIndex].worldX + gameConfig.zoneHalfSize - 0.5;
    return position.x <= maxX;
  }
  clamp(position) {
    const maxX = this.zones[this.unlockedIndex].worldX + gameConfig.zoneHalfSize - 0.5;
    position.x = Math.max(-gameConfig.zoneHalfSize + 0.5, Math.min(maxX, position.x));
    position.z = Math.max(-gameConfig.zoneHalfSize + 1, Math.min(gameConfig.zoneHalfSize - 1, position.z));
    return position;
  }
  unlock(index, coins) {
    const zone = this.zones[index];
    if (!zone || index <= this.unlockedIndex) return { success: false, reason: 'already' };
    if (index !== this.unlockedIndex + 1) return { success: false, reason: 'sequence' };
    if (coins < zone.price) return { success: false, reason: 'coins', price: zone.price };
    this.unlockedIndex = index;
    this.refreshGates();
    this.eventBus.emit('zoneunlocked', zone);
    return { success: true, price: zone.price, zone };
  }
}
