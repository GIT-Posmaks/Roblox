import { weaponClassById } from '../config/weapons.js';
import { gameConfig } from '../config/gameConfig.js';

export class InventoryView {
  constructor(eventBus, modalManager, inventory) {
    this.eventBus = eventBus;
    this.modalManager = modalManager;
    this.inventory = inventory;
    this.filter = 'all';
    this.grid = document.getElementById('inventoryGrid');
    this.equippedCard = document.getElementById('equippedCard');
    this.powerText = document.getElementById('powerText');
    this.itemCountText = document.getElementById('itemCountText');
    document.getElementById('inventoryButton').addEventListener('click', () => this.open());
    document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
      this.filter = button.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach(entry => entry.classList.toggle('active', entry === button));
      this.render();
    }));
    document.querySelectorAll('[data-class]').forEach(button => button.addEventListener('click', () => {
      const classIds = ['sword','greatsword','bow','staff'];
      const item = this.inventory.switchClass(classIds[Number(button.dataset.class)]);
      if (item) this.inventory.equip(item.id);
      this.render();
    }));
    this.eventBus.on('inventorychange', () => this.render());
    this.eventBus.on('itemequipped', () => this.render());
  }
  open() { this.render(); this.modalManager.open('inventoryModal'); }
  render() {
    const equipped = this.inventory.getEquipped();
    this.powerText.textContent = this.inventory.getBestPower();
    this.itemCountText.textContent = `${this.inventory.items.length}/${gameConfig.maxInventory}`;
    if (equipped) {
      const config = weaponClassById[equipped.classId];
      this.equippedCard.style.borderColor = equipped.rarity.color;
      this.equippedCard.innerHTML = `<div class="itemIcon" style="font-size:72px">${config.icon}</div><h3>${equipped.name}</h3><div style="color:${equipped.rarity.color};font-weight:900">${equipped.rarity.name}</div><p>Уровень ${equipped.level}</p><p>Урон <b>${equipped.damage}</b> · Мощь <b>${equipped.power}</b></p><small>${config.description}</small>`;
    }
    const items = this.inventory.items.filter(item => this.filter === 'all' || item.classId === this.filter).sort((a, b) => b.power - a.power);
    this.grid.innerHTML = '';
    items.forEach(item => {
      const config = weaponClassById[item.classId];
      const equippedItem = this.inventory.getEquipped(item.classId)?.id === item.id;
      const card = document.createElement('article');
      card.className = 'itemCard';
      card.style.borderColor = item.rarity.color;
      card.innerHTML = `<small>${item.rarity.name} · ур. ${item.level}</small><div class="itemIcon">${config.icon}</div><b>${item.name}</b><div class="power">Мощь ${item.power}</div><button>${equippedItem ? 'Экипировано' : 'Экипировать'}</button>`;
      const button = card.querySelector('button');
      button.disabled = equippedItem;
      button.addEventListener('click', event => { event.stopPropagation(); this.inventory.equip(item.id); this.render(); });
      this.grid.append(card);
    });
  }
}
