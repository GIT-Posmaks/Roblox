import { skins } from '../config/skins.js';

export class SkinSystem {
  constructor(eventBus, progression) {
    this.eventBus = eventBus;
    this.progression = progression;
    this.owned = ['starter'];
    this.equipped = 'starter';
    this.player = null;
  }
  setPlayer(player) { this.player = player; this.apply(); }
  getSkin(id = this.equipped) { return skins.find(skin => skin.id === id) || skins[0]; }
  buy(id) {
    const skin = this.getSkin(id);
    if (this.owned.includes(id)) return this.equip(id);
    if (!this.progression.spendDiamonds(skin.price)) {
      this.eventBus.emit('combattext', 'Недостаточно алмазов');
      return false;
    }
    this.owned.push(id);
    this.equipped = id;
    this.apply();
    this.eventBus.emit('skinchange', { id, owned: [...this.owned] });
    return true;
  }
  equip(id) {
    if (!this.owned.includes(id)) return false;
    this.equipped = id;
    this.apply();
    this.eventBus.emit('skinchange', { id, owned: [...this.owned] });
    return true;
  }
  apply() { if (this.player) this.player.applySkin(this.getSkin()); }
  load(data = {}) {
    const validIds = new Set(skins.map(skin => skin.id));
    this.owned = Array.isArray(data.owned) ? [...new Set(['starter', ...data.owned.filter(id => validIds.has(id))])] : ['starter'];
    this.equipped = this.owned.includes(data.equipped) ? data.equipped : 'starter';
  }
  serialize() { return { owned: [...this.owned], equipped: this.equipped }; }
}
