export class BossRewardView {
  constructor(modalManager, adRewards, eventBus) {
    this.modalManager = modalManager;
    this.adRewards = adRewards;
    this.eventBus = eventBus;
    this.enemy = null;
    this.coins = 0;
    this.busy = false;
    this.title = document.getElementById('bossRewardTitle');
    this.text = document.getElementById('bossRewardText');
    this.loot = document.getElementById('bossRewardLoot');
    this.status = document.getElementById('bossBonusStatus');
    this.button = document.getElementById('bossBonusAdButton');
    this.button.addEventListener('click', () => this.claimBonus());
    eventBus.on('bossreward', payload => this.open(payload));
  }
  open(payload) {
    this.enemy = payload.enemy;
    this.coins = payload.coins;
    this.button.disabled = false;
    this.title.textContent = `${payload.enemy.displayName || payload.enemy.archetype.name} повержен`;
    this.text.textContent = `Получено ${payload.coins.toLocaleString('ru-RU')} монет и оружие босса. Дополнительная реклама полностью добровольна.`;
    const item = payload.item;
    this.loot.innerHTML = item ? `<span style="color:${item.rarity.color}">${item.name}</span><small>${item.rarity.name} · уровень ${item.level} · мощь ${item.power}</small>` : '<span>Редкая добыча добавлена в инвентарь</span>';
    this.status.textContent = '';
    this.modalManager.open('bossRewardModal');
  }
  async claimBonus() {
    if (this.busy || !this.enemy) return;
    this.busy = true;
    this.status.textContent = 'Подготовка рекламы…';
    try {
      const success = await this.adRewards.showBossBonus(this.enemy.zone, this.coins);
      this.status.textContent = success ? 'Бонусная награда получена' : 'Просмотр не завершён';
      if (success) this.button.disabled = true;
    } finally { this.busy = false; }
  }
}
