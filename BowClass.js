export class QuestView {
  constructor(modalManager, questSystem, eventBus) {
    this.modalManager = modalManager;
    this.questSystem = questSystem;
    this.eventBus = eventBus;
    this.grid = document.getElementById('questGrid');
    this.tracker = document.getElementById('questTrackerList');
    this.counter = document.getElementById('questCounter');
    this.trackerCount = document.getElementById('questTrackerCount');
    this.loginStreak = document.getElementById('loginStreak');
    document.getElementById('questButton').addEventListener('click', () => this.open());
    eventBus.on('questschange', () => this.render());
    eventBus.on('questclaimed', quest => eventBus.emit('combattext', `Задание выполнено: ${quest.title}`));
    this.render();
  }

  open() { this.render(); this.modalManager.open('questModal'); }

  render() {
    const quests = this.questSystem.quests;
    const complete = quests.filter(quest => quest.claimed).length;
    const ready = quests.filter(quest => !quest.claimed && quest.progress >= quest.target).length;
    this.counter.textContent = ready ? `${ready}!` : `${complete}/3`;
    this.trackerCount.textContent = `${complete}/3`;
    this.loginStreak.textContent = `Серия входов: ${this.questSystem.streak || 1} дн.`;
    this.grid.innerHTML = '';
    this.tracker.innerHTML = '';
    quests.forEach(quest => {
      const percent = Math.min(100, quest.progress / quest.target * 100);
      const card = document.createElement('article');
      card.className = `questCard ${quest.claimed ? 'claimed' : quest.progress >= quest.target ? 'ready' : ''}`;
      card.innerHTML = `
        <div class="questIcon">${this.iconFor(quest.event)}</div>
        <div class="questBody"><h3>${quest.title}</h3><p>${quest.description}</p>
          <div class="questProgress"><div style="width:${percent}%"></div></div>
          <small>${Math.floor(quest.progress).toLocaleString('ru-RU')} / ${quest.target.toLocaleString('ru-RU')}</small>
          <div class="questReward">🪙 ${quest.rewardCoins} · 🧩 ${quest.rewardFragments}</div>
        </div>
        <button ${quest.claimed || quest.progress < quest.target ? 'disabled' : ''}>${quest.claimed ? 'Получено' : quest.progress >= quest.target ? 'Забрать' : 'В процессе'}</button>`;
      card.querySelector('button').addEventListener('click', () => { this.questSystem.claim(quest.id); this.render(); });
      this.grid.append(card);

      const track = document.createElement('div');
      track.className = 'questTrackItem';
      track.innerHTML = `<span>${this.iconFor(quest.event)}</span><div><b>${quest.title}</b><small>${Math.floor(quest.progress)} / ${quest.target}</small><div><i style="width:${percent}%"></i></div></div>`;
      this.tracker.append(track);
    });
  }

  iconFor(event) {
    return { kill: '⚔', elite: '💀', coins: '🪙', boss: '👑', loot: '🎁' }[event] || '📜';
  }
}
