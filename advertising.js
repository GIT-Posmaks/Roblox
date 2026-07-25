function formatCooldown(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  if (seconds < 60) return `${seconds} сек.`;
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export class RewardView {
  constructor(modalManager, adRewards, getMaxLevel) {
    this.modalManager = modalManager;
    this.adRewards = adRewards;
    this.getMaxLevel = getMaxLevel;
    this.progressText = document.getElementById('rewardProgressText');
    this.progressFill = document.getElementById('rewardProgressFill');
    this.milestones = document.getElementById('rewardMilestones');
    this.status = document.getElementById('adStatus');
    this.busy = false;
    this.buttonMap = {
      progress: document.getElementById('watchProgressAd'),
      boost: document.getElementById('watchBoostAd'),
      chest: document.getElementById('watchChestAd'),
      coins: document.getElementById('watchCoinsAd'),
      heal: document.getElementById('watchHealAd'),
    };
    this.buttons = Object.values(this.buttonMap);
    document.getElementById('rewardButton').addEventListener('click', () => this.open());
    this.buttonMap.progress.addEventListener('click', () => this.run(() => adRewards.showProgressReward(), 'Награда получена'));
    this.buttonMap.boost.addEventListener('click', () => this.run(() => adRewards.showBoost(), 'Боевой форсаж активирован'));
    this.buttonMap.chest.addEventListener('click', () => this.run(() => adRewards.showChest(getMaxLevel()), 'Сундук открыт'));
    this.buttonMap.coins.addEventListener('click', () => this.run(() => adRewards.showCoins(), '+750 монет'));
    this.buttonMap.heal.addEventListener('click', () => this.run(() => adRewards.showHeal(), 'Здоровье восстановлено'));
    this.buildMilestones();
    this.refreshTimer = setInterval(() => {
      if (!this.modalManager.isOpen?.('rewardModal')) return;
      this.renderAvailability();
    }, 1000);
    this.refreshTimer?.unref?.();
  }
  buildMilestones() { this.milestones.innerHTML = Array.from({ length: 10 }, (_, index) => `<span>${index === 9 ? '⚔' : index + 1}</span>`).join(''); }
  open() { this.render(); this.modalManager.open('rewardModal'); }
  render() {
    this.progressText.textContent = `${this.adRewards.views} / 10`;
    this.progressFill.style.width = `${this.adRewards.views * 10}%`;
    [...this.milestones.children].forEach((item, index) => item.classList.toggle('done', index < this.adRewards.views));
    this.renderAvailability();
  }
  renderAvailability() {
    if (this.busy) return;
    const availability = [
      ['chest', 'Открыть', this.adRewards.cooldownLeft('chest')],
      ['coins', 'Забрать', this.adRewards.cooldownLeft('coins')],
      ['heal', 'Восстановиться', this.adRewards.cooldownLeft('heal')],
    ];
    this.buttonMap.progress.disabled = false;
    const boostRemaining = this.adRewards.getBoostRemaining();
    const boostAvailable = this.adRewards.canExtendBoost();
    this.buttonMap.boost.disabled = !boostAvailable;
    this.buttonMap.boost.textContent = boostAvailable
      ? (boostRemaining > 0 ? `Продлить · осталось ${formatCooldown(boostRemaining)}` : 'Активировать')
      : `Лимит заполнен · ${formatCooldown(boostRemaining)}`;
    for (const [key, label, cooldown] of availability) {
      this.buttonMap[key].disabled = cooldown > 0;
      this.buttonMap[key].textContent = cooldown > 0 ? `Доступно через ${formatCooldown(cooldown)}` : label;
    }
  }
  async run(action, successText) {
    if (this.busy) return;
    this.busy = true;
    this.buttons.forEach(button => { button.disabled = true; });
    this.status.textContent = 'Подготовка рекламы…';
    try {
      const success = await action();
      this.status.textContent = success ? successText : 'Награда пока недоступна или просмотр не завершён';
      this.render();
    } finally {
      this.busy = false;
      this.renderAvailability();
    }
  }
}
