export class HudView {
  constructor(eventBus, rendererHost) {
    this.eventBus = eventBus;
    this.rendererHost = rendererHost;
    this.elements = {};
    const ids = ['gameUi','coinsText','diamondsText','fragmentsText','healthFill','healthText','experienceFill','experienceText','playerLevel','playerName','boostBadge','boostTime','zoneTitle','zoneObjective','rewardCounter','bossHud','bossName','bossFill','bossPhase','toast','interactionPrompt','interactionText','classIcon','className','rarityName','classResourceLabel','classResourceText','classResourceFill','primaryName','secondaryName','shiftName','skillName','ultimateName','primaryCooldown','secondaryCooldown','shiftCooldown','skillCooldown','ultimateCooldown','damageVignette'];
    ids.forEach(id => this.elements[id] = document.getElementById(id));
    this.toastTimer = null;
    this.damageElements = [];
    this.bindEvents();
  }
  bindEvents() {
    this.eventBus.on('zonechange', zone => this.setZone(zone));
    this.eventBus.on('interactionchange', item => this.setInteraction(item));
    this.eventBus.on('bosshealth', data => this.setBoss(data));
    this.eventBus.on('bosshidden', () => this.elements.bossHud.classList.add('hidden'));
    this.eventBus.on('combattext', text => this.toast(text));
    this.eventBus.on('enemykilled', data => this.toast(`+${data.coins} монет · +${data.experience} XP`));
    this.eventBus.on('levelup', data => this.toast(`Новый уровень: ${data.level}!`, 3));
    this.eventBus.on('zoneunlocked', zone => this.toast(`Открыта локация: ${zone.name}`, 3));
    this.eventBus.on('playerdamaged', () => this.flashDamage());
    this.eventBus.on('damagenumber', data => this.createDamageNumber(data));
  }
  show() { this.elements.gameUi.classList.remove('hidden'); }
  hide() { this.elements.gameUi.classList.add('hidden'); }
  update({ progression, player, item, classConfig, cooldowns, adRewards }) {
    this.elements.coinsText.textContent = Math.floor(progression.coins).toLocaleString('ru-RU');
    this.elements.diamondsText.textContent = Math.floor(progression.diamonds).toLocaleString('ru-RU');
    if (this.elements.fragmentsText) this.elements.fragmentsText.textContent = Math.floor(progression.fragments).toLocaleString('ru-RU');
    this.elements.healthFill.style.width = `${Math.max(0, player.health / player.maxHealth * 100)}%`;
    this.elements.healthText.textContent = `${Math.ceil(player.health)} / ${player.maxHealth}`;
    this.elements.experienceFill.style.width = `${Math.max(0, player.experience / player.experienceNext * 100)}%`;
    this.elements.experienceText.textContent = `${Math.floor(player.experience)} / ${player.experienceNext}`;
    this.elements.playerLevel.textContent = `Уровень ${player.level}`;
    const boostLeft = Math.max(0, adRewards.boostEndsAt - Date.now());
    this.elements.boostBadge.classList.toggle('hidden', boostLeft <= 0);
    if (boostLeft > 0) {
      const seconds = Math.ceil(boostLeft / 1000);
      this.elements.boostTime.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    }
    this.elements.rewardCounter.textContent = `${adRewards.views}/10`;
    if (classConfig) {
      this.elements.classIcon.textContent = classConfig.icon;
      this.elements.className.textContent = classConfig.name;
      this.elements.primaryName.textContent = classConfig.primaryName;
      this.elements.secondaryName.textContent = classConfig.secondaryName;
      this.elements.shiftName.textContent = classConfig.shiftName;
      this.elements.skillName.textContent = classConfig.skillName;
      this.elements.ultimateName.textContent = classConfig.ultimateName;
    }
    if (item) {
      this.elements.rarityName.textContent = `${item.rarity.name} · ур. ${item.level} · мощь ${item.power}`;
      this.elements.rarityName.style.color = item.rarity.color;
    }
    const resources = {
      sword: { label: 'Темп', value: player.tempo, color: '#73dcff' },
      greatsword: { label: 'Стойкость', value: player.blockEnergy, color: '#ffd16e' },
      bow: { label: 'Концентрация', value: player.focus, color: '#82e6a0' },
      staff: { label: 'Мана', value: player.mana, color: '#b78cff' },
    };
    const resource = resources[classConfig?.id] || resources.sword;
    this.elements.classResourceLabel.textContent = resource.label;
    this.elements.classResourceText.textContent = `${Math.round(resource.value)}%`;
    this.elements.classResourceFill.style.width = `${Math.max(0, Math.min(100, resource.value))}%`;
    this.elements.classResourceFill.style.background = resource.color;
    const keys = ['primary','secondary','shift','skill','ultimate'];
    keys.forEach(key => {
      const value = cooldowns?.[key] || 0;
      this.elements[`${key}Cooldown`].textContent = value > 0 ? value.toFixed(1) : '';
    });
    this.updateDamageNumbers();
  }
  setZone(zone) {
    this.elements.zoneTitle.textContent = zone.name;
    this.elements.zoneObjective.textContent = zone.objective;
    if (!zone.boss) this.elements.bossHud.classList.add('hidden');
  }
  setInteraction(item) {
    this.elements.interactionPrompt.classList.toggle('hidden', !item);
    if (!item) return;
    if (item.type === 'gate') this.elements.interactionText.textContent = `${item.title} · ${item.gate.zone.price} монет`;
    else if (item.type === 'chest') this.elements.interactionText.textContent = `${item.title} · 400 монет`;
    else this.elements.interactionText.textContent = item.title;
  }
  setBoss({ enemy, percent, phase }) {
    this.elements.bossHud.classList.remove('hidden');
    this.elements.bossName.textContent = enemy.archetype.name;
    this.elements.bossFill.style.width = `${Math.max(0, percent * 100)}%`;
    this.elements.bossPhase.textContent = `Фаза ${phase}`;
  }
  toast(text, seconds = 2.1) {
    this.elements.toast.textContent = text;
    this.elements.toast.style.opacity = 1;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.elements.toast.style.opacity = 0; }, seconds * 1000);
  }
  flashDamage() {
    this.elements.damageVignette.style.opacity = 0.7;
    setTimeout(() => { this.elements.damageVignette.style.opacity = 0; }, 130);
  }
  createDamageNumber(data) {
    const element = document.createElement('div');
    element.className = 'damageNumber';
    element.textContent = data.critical ? `${data.amount}!` : data.amount;
    element.style.color = data.critical ? '#ffd45d' : '#ffffff';
    document.body.append(element);
    this.damageElements.push({ element, position: data.position, expires: performance.now() + 720 });
  }
  updateDamageNumbers() {
    const now = performance.now();
    for (let index = this.damageElements.length - 1; index >= 0; index--) {
      const entry = this.damageElements[index];
      if (now >= entry.expires) { entry.element.remove(); this.damageElements.splice(index, 1); continue; }
      const screen = this.rendererHost.projectToScreen(entry.position);
      entry.element.style.left = `${screen.x}px`;
      entry.element.style.top = `${screen.y}px`;
      entry.element.style.display = screen.visible ? 'block' : 'none';
    }
  }
}
