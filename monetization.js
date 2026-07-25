import { weaponClassById } from '../config/weapons.js';

export class ForgeView {
  constructor(modalManager, forge, inventory, progression, eventBus) {
    Object.assign(this, { modalManager, forge, inventory, progression, eventBus });
    this.equippedRoot = document.getElementById('forgeEquipped');
    this.costRoot = document.getElementById('forgeCost');
    this.listRoot = document.getElementById('salvageGrid');
    this.status = document.getElementById('forgeStatus');
    this.fragmentText = document.getElementById('forgeFragments');
    document.getElementById('forgeUpgradeButton').addEventListener('click', () => this.upgrade());
    eventBus.on('inventorychange', () => { if (!document.getElementById('forgeModal').classList.contains('hidden')) this.render(); });
    eventBus.on('fragmentschange', () => { if (!document.getElementById('forgeModal').classList.contains('hidden')) this.render(); });
  }
  open() { this.render(); this.modalManager.open('forgeModal'); }
  render() {
    const item = this.inventory.getEquipped();
    this.fragmentText.textContent = this.progression.fragments;
    if (!item) return;
    const config = weaponClassById[item.classId];
    const cost = this.forge.getUpgradeCost(item);
    this.equippedRoot.style.borderColor = item.rarity.color;
    this.equippedRoot.innerHTML = `<div class="itemIcon">${config.icon}</div><div><b>${item.name}</b><span style="color:${item.rarity.color}">${item.rarity.name} · ур. ${item.level}</span><small>Урон ${item.damage} · мощь ${item.power}</small></div>`;
    this.costRoot.textContent = item.level >= 10 ? 'Достигнут максимальный уровень' : `Стоимость улучшения: ${cost.coins.toLocaleString('ru-RU')} монет и ${cost.fragments} осколков`;
    const candidates = this.inventory.items.filter(entry => !entry.starter && !Object.values(this.inventory.equippedByClass).includes(entry.id)).sort((a, b) => a.power - b.power);
    this.listRoot.innerHTML = '';
    if (!candidates.length) this.listRoot.innerHTML = '<p class="muted">Нет предметов для разборки. Они выпадают из монстров, боссов и сундуков.</p>';
    candidates.forEach(entry => {
      const entryConfig = weaponClassById[entry.classId];
      const card = document.createElement('article');
      card.className = 'salvageCard';
      card.style.borderColor = entry.rarity.color;
      const value = this.forge.getSalvageValue(entry);
      card.innerHTML = `<div class="itemIcon">${entryConfig.icon}</div><b>${entry.name}</b><small>${entry.rarity.name} · ур. ${entry.level}</small><button>Разобрать · +${value} 🧩</button>`;
      card.querySelector('button').addEventListener('click', () => this.salvage(entry.id));
      this.listRoot.append(card);
    });
  }
  upgrade() {
    const result = this.forge.upgrade();
    if (!result.success) {
      this.status.textContent = result.reason === 'max' ? 'Оружие уже максимального уровня' : result.reason === 'coins' ? 'Недостаточно монет' : result.reason === 'fragments' ? 'Недостаточно осколков' : 'Улучшение недоступно';
    } else this.status.textContent = `${result.item.name} улучшен до уровня ${result.item.level}`;
    this.render();
  }
  salvage(itemId) {
    const result = this.forge.salvage(itemId);
    this.status.textContent = result.success ? `Получено ${result.fragments} осколков` : 'Этот предмет нельзя разобрать';
    this.render();
  }
}
