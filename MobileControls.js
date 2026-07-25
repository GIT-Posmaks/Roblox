import { gameConfig } from '../config/gameConfig.js';
import { weaponClasses } from '../config/weapons.js';

export class InventorySystem {
  constructor(eventBus, lootSystem) {
    this.eventBus = eventBus;
    this.lootSystem = lootSystem;
    this.items = [];
    this.equippedByClass = {};
    this.activeClassId = 'sword';
    this.pendingLoot = null;
  }
  initialize() {
    const classIds = new Set(weaponClasses.map(entry => entry.id));
    if (!this.items.length) this.items = this.lootSystem.createStarterItems();
    for (const classId of classIds) {
      if (!this.items.some(item => item.classId === classId)) {
        const starter = this.lootSystem.createItem({ classId, level: 1, rarityId: 'common', nameIndex: 0, starter: true });
        this.items.push(starter);
      }
      const equippedId = this.equippedByClass[classId];
      if (!this.items.some(item => item.id === equippedId && item.classId === classId)) {
        this.equippedByClass[classId] = this.items.filter(item => item.classId === classId).sort((a, b) => b.power - a.power)[0]?.id;
      }
    }
    if (!classIds.has(this.activeClassId)) this.activeClassId = 'sword';
    while (this.items.length > gameConfig.maxInventory) {
      const equippedIds = new Set(Object.values(this.equippedByClass));
      const removable = this.items.map((item, index) => ({ item, index }))
        .filter(({ item }) => !item.starter && !equippedIds.has(item.id))
        .sort((a, b) => a.item.power - b.item.power);
      if (!removable.length) break;
      this.items.splice(removable[0].index, 1);
    }
  }
  addItem(item, showLoot = true) {
    if (this.items.length >= gameConfig.maxInventory) {
      const equippedIds = new Set(Object.values(this.equippedByClass));
      const removable = this.items.map((entry, index) => ({ entry, index })).filter(({ entry }) => !entry.starter && !equippedIds.has(entry.id)).sort((a, b) => a.entry.power - b.entry.power);
      if (!removable.length) return false;
      this.items.splice(removable[0].index, 1);
    }
    this.items.push(item);
    this.pendingLoot = showLoot ? item : null;
    this.eventBus.emit('inventorychange', this.serialize());
    this.eventBus.emit('itemadded', item);
    if (showLoot) this.eventBus.emit('lootreceived', item);
    return true;
  }
  notifyChange() { this.eventBus.emit('inventorychange', this.serialize()); }
  removeItem(itemId) {
    const index = this.items.findIndex(item => item.id === itemId);
    if (index < 0) return null;
    const [item] = this.items.splice(index, 1);
    this.notifyChange();
    return item;
  }
  equip(itemId) {
    const item = this.items.find(entry => entry.id === itemId);
    if (!item) return null;
    this.equippedByClass[item.classId] = item.id;
    this.activeClassId = item.classId;
    this.eventBus.emit('itemequipped', item);
    this.notifyChange();
    return item;
  }
  switchClass(classId) {
    this.activeClassId = classId;
    let item = this.getEquipped(classId);
    if (!item) {
      item = this.items.filter(entry => entry.classId === classId).sort((a, b) => b.power - a.power)[0];
      if (item) this.equippedByClass[classId] = item.id;
    }
    if (item) this.eventBus.emit('itemequipped', item);
    return item;
  }
  getEquipped(classId = this.activeClassId) {
    const id = this.equippedByClass[classId];
    return this.items.find(item => item.id === id) || null;
  }
  getBestPower() { return Math.max(0, ...this.items.map(item => item.power)); }
  load(data = {}) {
    const validClasses = new Set(weaponClasses.map(entry => entry.id));
    const seen = new Set();
    this.items = Array.isArray(data.items) ? data.items
      .filter(item => item && typeof item.id === 'string' && !seen.has(item.id) && validClasses.has(item.classId) && seen.add(item.id))
      .map(item => this.lootSystem.hydrate({
        ...item,
        level: Math.max(1, Math.min(10, Math.floor(Number(item.level) || 1))),
        damage: Math.max(1, Math.floor(Number(item.damage) || 1)),
        power: Math.max(1, Math.floor(Number(item.power) || 1)),
        attackSpeedBonus: Math.max(0, Math.min(1, Number(item.attackSpeedBonus) || 0)),
        coinBonus: Math.max(0, Math.min(2, Number(item.coinBonus) || 0)),
      })) : [];
    this.equippedByClass = data.equippedByClass && typeof data.equippedByClass === 'object' ? { ...data.equippedByClass } : {};
    this.activeClassId = validClasses.has(data.activeClassId) ? data.activeClassId : 'sword';
    this.initialize();
  }
  serialize() {
    return {
      items: this.items.map(({ rarity, ...item }) => item),
      equippedByClass: { ...this.equippedByClass },
      activeClassId: this.activeClassId,
    };
  }
}
