import { ModalManager } from './ModalManager.js';
import { HudView } from './HudView.js';
import { InventoryView } from './InventoryView.js';
import { RewardView } from './RewardView.js';
import { ShopView } from './ShopView.js';
import { ForgeView } from './ForgeView.js';
import { SettingsView } from './SettingsView.js';
import { QuestView } from './QuestView.js';
import { MapView } from './MapView.js';
import { DeathView } from './DeathView.js';
import { BossRewardView } from './BossRewardView.js';

export class GameUi {
  constructor({ eventBus, rendererHost, inventory, adRewards, platform, progression, getMaxLevel, skinApi, forge, settings, quests, zones, zoneManager }) {
    this.eventBus = eventBus;
    this.modalManager = new ModalManager(eventBus);
    this.hud = new HudView(eventBus, rendererHost);
    this.inventory = new InventoryView(eventBus, this.modalManager, inventory);
    this.rewards = new RewardView(this.modalManager, adRewards, getMaxLevel);
    this.forge = new ForgeView(this.modalManager, forge, inventory, progression, eventBus);
    this.settings = new SettingsView(settings);
    this.shop = new ShopView(this.modalManager, platform, progression, eventBus, skinApi.getOwned, skinApi.getEquipped, skinApi.buy, skinApi.equip);
    this.quests = new QuestView(this.modalManager, quests, eventBus);
    this.map = new MapView(this.modalManager, zones, zoneManager, eventBus);
    this.death = new DeathView(this.modalManager, adRewards, eventBus);
    this.bossReward = new BossRewardView(this.modalManager, adRewards, eventBus);
    this.loadingScreen = document.getElementById('loadingScreen');
    this.loadingFill = document.getElementById('loadingFill');
    this.loadingText = document.getElementById('loadingText');
    this.startScreen = document.getElementById('startScreen');
    this.lootModal = document.getElementById('lootModal');
    this.lootWindow = document.getElementById('lootWindow');
    this.lootModel = document.getElementById('lootModel');
    this.lootName = document.getElementById('lootName');
    this.lootRarity = document.getElementById('lootRarity');
    this.lootStats = document.getElementById('lootStats');
    this.pendingLoot = null;

    document.getElementById('playButton').addEventListener('click', () => eventBus.emit('playrequest'));
    document.getElementById('howButton').addEventListener('click', () => this.modalManager.open('howModal'));
    document.getElementById('pauseButton').addEventListener('click', () => this.modalManager.open('pauseModal'));
    document.getElementById('resumeButton').addEventListener('click', () => this.modalManager.close('pauseModal'));
    document.getElementById('pauseHubButton').addEventListener('click', () => { this.modalManager.close('pauseModal'); eventBus.emit('hubrequest'); });
    document.getElementById('hubButton').addEventListener('click', () => eventBus.emit('hubrequest'));
    document.getElementById('resetButton').addEventListener('click', () => eventBus.emit('resetrequest'));
    document.getElementById('equipLootButton').addEventListener('click', () => {
      if (this.pendingLoot) eventBus.emit('equiploot', this.pendingLoot.id);
      this.modalManager.close('lootModal');
    });
    eventBus.on('lootreceived', item => this.showLoot(item));
  }

  setLoading(progress, text) { this.loadingFill.style.width = `${progress}%`; this.loadingText.textContent = text; }
  finishLoading() { this.loadingScreen.classList.add('hidden'); this.startScreen.classList.remove('hidden'); }
  startGame() { this.startScreen.classList.add('hidden'); this.hud.show(); }

  showLoot(item) {
    this.pendingLoot = item;
    const icons = { sword: '⚔', greatsword: '🗡', bow: '🏹', staff: '🔮' };
    this.lootWindow.style.borderColor = item.rarity.color;
    this.lootModel.textContent = icons[item.classId];
    this.lootModel.style.filter = `drop-shadow(0 0 20px ${item.rarity.color})`;
    this.lootName.textContent = item.name;
    this.lootRarity.textContent = `${item.rarity.name} · уровень ${item.level}`;
    this.lootRarity.style.color = item.rarity.color;
    this.lootStats.innerHTML = `<div><small>УРОН</small><b>${item.damage}</b></div><div><small>МОЩЬ</small><b>${item.power}</b></div><div><small>БОНУС МОНЕТ</small><b>+${Math.round(item.coinBonus * 100)}%</b></div>`;
    this.modalManager.open('lootModal');
  }
}
