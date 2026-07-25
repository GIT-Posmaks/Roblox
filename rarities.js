export class MapView {
  constructor(modalManager, zones, zoneManager, eventBus) {
    this.modalManager = modalManager;
    this.zones = zones;
    this.zoneManager = zoneManager;
    this.eventBus = eventBus;
    this.grid = document.getElementById('mapGrid');
    document.getElementById('mapButton').addEventListener('click', () => this.open());
    eventBus.on('zoneunlocked', () => this.render());
  }

  open() { this.render(); this.modalManager.open('mapModal'); }

  render() {
    this.grid.innerHTML = '';
    this.zones.forEach(zone => {
      const unlocked = zone.index <= this.zoneManager.unlockedIndex;
      const card = document.createElement('article');
      card.className = `mapCard biome${zone.theme} ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `<div class="mapIndex">${String(zone.index + 1).padStart(2, '0')}</div><div class="mapBiomeIcon">${this.icon(zone.theme)}</div><h3>${zone.name}</h3><p>${zone.objective}</p><button ${unlocked ? '' : 'disabled'}>${unlocked ? 'Телепортироваться' : `🔒 ${zone.price.toLocaleString('ru-RU')}`}</button>`;
      card.querySelector('button').addEventListener('click', () => {
        if (!unlocked) return;
        this.modalManager.close('mapModal');
        this.eventBus.emit('travelrequest', zone.index);
      });
      this.grid.append(card);
    });
  }

  icon(theme) {
    return { hub: '🏰', field: '🌳', stone: '🪨', mushroom: '🍄', mine: '⛏', boss: '🗿', snow: '🌨', ice: '❄', crystal: '💠', fortress: '🏯', iceboss: '👑' }[theme] || '◆';
  }
}
