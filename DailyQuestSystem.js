import { rarities } from '../config/rarities.js';

export class ForgeSystem {
  constructor(inventory, progression, eventBus) {
    this.inventory = inventory;
    this.progression = progression;
    this.eventBus = eventBus;
  }
  getUpgradeCost(item = this.inventory.getEquipped()) {
    if (!item) return { coins: 0, fragments: 0 };
    return {
      coins: Math.round(220 * Math.pow(item.level + 1, 1.9)),
      fragments: 4 + item.level * 3 + rarities.findIndex(rarity => rarity.id === item.rarityId) * 2,
    };
  }
  getSalvageValue(item) {
    const rarityIndex = Math.max(0, rarities.findIndex(rarity => rarity.id === item.rarityId));
    return Math.max(2, 2 + item.level * 2 + rarityIndex * 5);
  }
  upgrade(itemId = this.inventory.getEquipped()?.id) {
    const item = this.inventory.items.find(entry => entry.id === itemId);
    if (!item) return { success: false, reason: 'missing' };
    if (item.level >= 10) return { success: false, reason: 'max' };
    const cost = this.getUpgradeCost(item);
    if (this.progression.coins < cost.coins) return { success: false, reason: 'coins', cost };
    if (this.progression.fragments < cost.fragments) return { success: false, reason: 'fragments', cost };
    this.progression.spendCoins(cost.coins);
    this.progression.spendFragments(cost.fragments);
    item.level += 1;
    item.damage = Math.round(item.damage * 1.18);
    item.power = Math.round(item.damage * (1 + item.attackSpeedBonus + item.coinBonus));
    this.inventory.notifyChange();
    if (this.inventory.getEquipped(item.classId)?.id === item.id) this.inventory.equip(item.id);
    this.eventBus.emit('forgeupgrade', { item, cost });
    return { success: true, item, cost };
  }
  salvage(itemId) {
    const item = this.inventory.items.find(entry => entry.id === itemId);
    if (!item) return { success: false, reason: 'missing' };
    if (item.starter) return { success: false, reason: 'starter' };
    if (Object.values(this.inventory.equippedByClass).includes(item.id)) return { success: false, reason: 'equipped' };
    const fragments = this.getSalvageValue(item);
    this.inventory.removeItem(item.id);
    this.progression.addFragments(fragments, 'salvage');
    this.eventBus.emit('forgesalvage', { item, fragments });
    return { success: true, item, fragments };
  }
}
