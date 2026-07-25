export class ProgressionSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.coins = 0;
    this.diamonds = 0;
    this.fragments = 0;
    this.kills = 0;
    this.bossKills = 0;
  }
  addCoins(amount, source = 'combat') {
    const value = Math.max(0, Math.round(amount));
    this.coins += value;
    this.eventBus.emit('coinschange', { coins: this.coins, delta: value, source });
    return value;
  }
  spendCoins(amount) {
    if (this.coins < amount) return false;
    this.coins -= amount;
    this.eventBus.emit('coinschange', { coins: this.coins, delta: -amount, source: 'spend' });
    return true;
  }
  addDiamonds(amount, source = 'purchase') {
    const value = Math.max(0, Math.round(amount));
    this.diamonds += value;
    this.eventBus.emit('diamondschange', { diamonds: this.diamonds, delta: value, source });
    return value;
  }
  spendDiamonds(amount) {
    if (this.diamonds < amount) return false;
    this.diamonds -= amount;
    this.eventBus.emit('diamondschange', { diamonds: this.diamonds, delta: -amount, source: 'spend' });
    return true;
  }
  addFragments(amount, source = 'loot') {
    const value = Math.max(0, Math.round(amount));
    this.fragments += value;
    this.eventBus.emit('fragmentschange', { fragments: this.fragments, delta: value, source });
    return value;
  }
  spendFragments(amount) {
    if (this.fragments < amount) return false;
    this.fragments -= amount;
    this.eventBus.emit('fragmentschange', { fragments: this.fragments, delta: -amount, source: 'spend' });
    return true;
  }
  registerKill(boss = false) {
    this.kills += 1;
    if (boss) this.bossKills += 1;
    this.eventBus.emit('killcountchange', { kills: this.kills, bossKills: this.bossKills });
  }
  load(data = {}) {
    this.coins = Math.max(0, Math.floor(Number(data.coins) || 0));
    this.diamonds = Math.max(0, Math.floor(Number(data.diamonds) || 0));
    this.fragments = Math.max(0, Math.floor(Number(data.fragments) || 0));
    this.kills = Math.max(0, Math.floor(Number(data.kills) || 0));
    this.bossKills = Math.max(0, Math.floor(Number(data.bossKills) || 0));
  }
  serialize() { return { coins: this.coins, diamonds: this.diamonds, fragments: this.fragments, kills: this.kills, bossKills: this.bossKills }; }
}
