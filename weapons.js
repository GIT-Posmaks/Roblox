export class DeathView {
  constructor(modalManager, adRewards, eventBus) {
    this.modalManager = modalManager;
    this.adRewards = adRewards;
    this.eventBus = eventBus;
    this.status = document.getElementById('reviveStatus');
    this.busy = false;
    document.getElementById('reviveHubButton').addEventListener('click', () => {
      this.modalManager.close('deathModal', true);
      this.eventBus.emit('deathhubrequest');
    });
    document.getElementById('reviveAdButton').addEventListener('click', () => this.revive());
  }
  open() { this.status.textContent = ''; this.modalManager.open('deathModal'); }
  close() { this.modalManager.close('deathModal', true); }
  async revive() {
    if (this.busy) return;
    this.busy = true;
    this.status.textContent = 'Подготовка рекламы…';
    try {
      const success = await this.adRewards.showRevive();
      if (success) { this.close(); this.status.textContent = ''; }
      else this.status.textContent = 'Просмотр не завершён';
    } finally { this.busy = false; }
  }
}
