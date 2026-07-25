import { rarities, rarityById } from '../config/rarities.js';
import { weaponClasses, weaponClassById, weaponNames } from '../config/weapons.js';

export class LootSystem {
  constructor(eventBus) { this.eventBus = eventBus; this.nextItemId = 1; }
  createStarterItems() {
    return weaponClasses.map((weaponClass, index) => this.createItem({ classId: weaponClass.id, level: 1, rarityId: 'common', nameIndex: 0, starter: true, seed: index }));
  }
  createItem({ classId, level = 1, rarityId = null, minimumRarity = 0, nameIndex = null, starter = false, seed = Math.random() } = {}) {
    const selectedClassId = classId || weaponClasses[Math.floor(Math.random() * weaponClasses.length)].id;
    const rarity = rarityId ? rarityById[rarityId] : this.rollRarity(minimumRarity);
    const weaponClass = weaponClassById[selectedClassId];
    const names = weaponNames[selectedClassId];
    const selectedNameIndex = nameIndex ?? Math.min(names.length - 1, Math.max(0, level));
    const damage = Math.round(weaponClass.baseDamage * rarity.multiplier * (1 + (level - 1) * 0.22));
    const attackSpeedBonus = rarity.id === 'diamond' ? 0.12 : rarity.id === 'golden' ? 0.08 : rarity.id === 'legendary' ? 0.04 : 0;
    const coinBonus = rarity.id === 'diamond' ? 0.22 : rarity.id === 'golden' ? 0.15 : rarity.id === 'legendary' ? 0.08 : 0;
    const item = {
      id: `item${Date.now()}${this.nextItemId++}`,
      classId: selectedClassId,
      name: names[selectedNameIndex],
      level,
      rarityId: rarity.id,
      rarity,
      damage,
      attackSpeedBonus,
      coinBonus,
      power: Math.round(damage * (1 + attackSpeedBonus + coinBonus)),
      starter,
      seed,
      createdAt: Date.now(),
    };
    return item;
  }
  rollRarity(minimumIndex = 0, boss = false) {
    const weighted = rarities.map((rarity, index) => ({ rarity, weight: index < minimumIndex ? 0 : rarity.weight * (boss && index >= 2 ? 2.2 : 1) }));
    const total = weighted.reduce((sum, entry) => sum + entry.weight, 0);
    let random = Math.random() * total;
    for (const entry of weighted) {
      random -= entry.weight;
      if (random <= 0) return entry.rarity;
    }
    return rarities[Math.max(0, minimumIndex)];
  }
  dropForZone(zone, boss = false) {
    const dropChance = boss ? 1 : 0.1 + zone.index * 0.025;
    if (Math.random() > dropChance) return null;
    const minimumRarity = boss ? 2 : 0;
    return this.createItem({ level: Math.max(1, zone.enemyLevel), minimumRarity, seed: Math.random() });
  }
  rewardWeaponLevelFive() { return this.createItem({ level: 5, rarityId: 'rare', seed: Math.random() }); }
  chestItem(maxLevel) { return this.createItem({ level: Math.max(1, maxLevel), minimumRarity: 0, seed: Math.random() }); }
  hydrate(item) {
    const rarity = rarityById[item.rarityId] || rarities[0];
    return { ...item, rarity };
  }
}
