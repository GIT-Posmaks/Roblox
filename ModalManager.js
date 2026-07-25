import { rewardMilestones } from '../config/monetization.js';
import { gameConfig } from '../config/gameConfig.js';
import { rewardedPlacements } from '../config/advertising.js';

export class AdRewardSystem {
  constructor(platform, progression, inventory, loot, player, eventBus) {
    Object.assign(this, { platform, progression, inventory, loot, player, eventBus });
    this.views = 0;
    this.boostEndsAt = 0;
    this.lastUsed = { coins: 0, chest: 0, heal: 0, bossBonus: 0 };
    this.busy = false;
  }

  getBoostActive() { return Date.now() < this.boostEndsAt; }
  getBoostRemaining() { return Math.max(0, this.boostEndsAt - Date.now()); }
  canExtendBoost() { return this.getBoostRemaining() < gameConfig.adBoostDuration * 2 - 1000; }
  getDamageMultiplier() { return this.getBoostActive() ? 1.5 : 1; }
  getCoinMultiplier() { return this.getBoostActive() ? 2 : 1; }
  getSpeedMultiplier() { return this.getBoostActive() ? 1.15 : 1; }

  cooldownLeft(type) {
    const duration = gameConfig.adCooldowns[type] || 0;
    return Math.max(0, (this.lastUsed[type] || 0) + duration - Date.now());
  }

  async run(type, reward, placementId = type || 'rewarded') {
    if (this.busy) return false;
    if (type && this.cooldownLeft(type) > 0) {
      const seconds = Math.ceil(this.cooldownLeft(type) / 1000);
      this.eventBus.emit('combattext', `Награда будет доступна через ${seconds} сек.`);
      return false;
    }
    this.busy = true;
    try {
      const success = await this.platform.showRewardedAd(() => {
        reward();
        if (type) this.lastUsed[type] = Date.now();
      }, placementId);
      if (success) this.eventBus.emit('adstatechange', this.serialize());
      return success;
    } finally {
      this.busy = false;
    }
  }

  async showProgressReward() {
    return this.run('', () => {
      this.views += 1;
      const milestone = rewardMilestones[Math.min(this.views, 10) - 1];
      this.progression.addCoins(milestone.coins, 'advertisement');
      if (milestone.weapon) {
        this.inventory.addItem(this.loot.rewardWeaponLevelFive(), true);
        this.views = 0;
      }
      this.eventBus.emit('adprogress', { views: this.views, milestone });
    }, rewardedPlacements.progressPath.id);
  }

  async showBoost() {
    if (!this.canExtendBoost()) {
      this.eventBus.emit('combattext', 'Лимит усилителя уже заполнен');
      return false;
    }
    return this.run('', () => {
      const start = Math.max(Date.now(), this.boostEndsAt);
      const maximum = Date.now() + gameConfig.adBoostDuration * 2;
      this.boostEndsAt = Math.min(maximum, start + gameConfig.adBoostDuration);
      this.eventBus.emit('boostchange', this.boostEndsAt);
    }, rewardedPlacements.combatBoost.id);
  }

  async showChest(maxLevel) {
    return this.run('chest', () => this.inventory.addItem(this.loot.chestItem(maxLevel), true), rewardedPlacements.hunterChest.id);
  }

  async showCoins() {
    return this.run('coins', () => this.progression.addCoins(750, 'advertisement'), rewardedPlacements.coinCache.id);
  }

  async showHeal() {
    return this.run('heal', () => {
      this.player.health = this.player.maxHealth;
      this.player.dead = false;
      this.player.invulnerable = 2;
      this.eventBus.emit('playerhealed');
    }, rewardedPlacements.fullHeal.id);
  }

  async showRevive() {
    return this.run('', () => {
      this.player.dead = false;
      this.player.health = Math.max(1, Math.round(this.player.maxHealth * 0.7));
      this.player.invulnerable = 3;
      this.player.blocking = false;
      this.player.verticalVelocity = 0;
      this.eventBus.emit('playerhealed');
      this.eventBus.emit('combattext', 'Возрождение: 3 секунды неуязвимости');
    }, rewardedPlacements.revive.id);
  }

  async showBossBonus(zone, originalCoins) {
    return this.run('bossBonus', () => {
      this.progression.addCoins(originalCoins, 'bossAdvertisement');
      this.inventory.addItem(this.loot.createItem({ level: Math.max(1, zone.enemyLevel), minimumRarity: 2, seed: Math.random() }), true);
    }, rewardedPlacements.bossBonus.id);
  }

  load(data = {}) {
    this.views = Math.max(0, Math.min(9, Number(data.views) || 0));
    this.boostEndsAt = Number(data.boostEndsAt) || 0;
    const now = Date.now();
    this.lastUsed = Object.fromEntries(Object.keys(this.lastUsed).map(key => {
      const value = Number(data.lastUsed?.[key]) || 0;
      return [key, Math.max(0, Math.min(value, now + 60000))];
    }));
  }

  serialize() {
    return { views: this.views, boostEndsAt: this.boostEndsAt, lastUsed: { ...this.lastUsed } };
  }
}
