import * as THREE from '../vendor/three.js';
import { EventBus } from '../engine/EventBus.js';
import { InputManager } from '../engine/InputManager.js';
import { AudioManager } from '../engine/AudioManager.js';
import { GameLoop } from '../engine/GameLoop.js';
import { RendererHost } from '../engine/RendererHost.js';
import { CollisionWorld } from '../engine/CollisionWorld.js';
import { CameraRig } from '../engine/CameraRig.js';
import { Scheduler } from '../engine/Scheduler.js';
import { PlatformBridge } from '../platform/PlatformBridge.js';
import { SaveStore } from '../platform/SaveStore.js';
import { gameConfig } from './config/gameConfig.js';
import { zones } from './config/zones.js';
import { enemyArchetypes } from './config/enemies.js';
import { weaponClasses } from './config/weapons.js';
import { skins } from './config/skins.js';
import { diamondProducts } from './config/monetization.js';
import { VoxelFactory } from './entities/VoxelFactory.js';
import { WeaponVisualFactory } from './entities/WeaponVisualFactory.js';
import { Player } from './entities/Player.js';
import { WorldBuilder } from './world/WorldBuilder.js';
import { ZoneManager } from './world/ZoneManager.js';
import { ProgressionSystem } from './systems/ProgressionSystem.js';
import { LootSystem } from './systems/LootSystem.js';
import { InventorySystem } from './systems/InventorySystem.js';
import { EffectsSystem } from './systems/EffectsSystem.js';
import { ProjectileSystem } from './systems/ProjectileSystem.js';
import { EnemySystem } from './systems/EnemySystem.js';
import { InteractionSystem } from './systems/InteractionSystem.js';
import { AdRewardSystem } from './systems/AdRewardSystem.js';
import { AdPlacementSystem } from './systems/AdPlacementSystem.js';
import { AdMetricsSystem } from './systems/AdMetricsSystem.js';
import { SkinSystem } from './systems/SkinSystem.js';
import { ForgeSystem } from './systems/ForgeSystem.js';
import { SettingsSystem } from './systems/SettingsSystem.js';
import { DailyQuestSystem } from './systems/DailyQuestSystem.js';
import { CombatSystem } from './combat/CombatSystem.js';
import { GameUi } from './ui/GameUi.js';
import { MobileControls } from './ui/MobileControls.js';

export class BlockHuntersGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.eventBus = new EventBus();
    this.audio = new AudioManager();
    this.rendererHost = new RendererHost(this.canvas);
    this.input = new InputManager(this.canvas, this.eventBus);
    this.collisionWorld = new CollisionWorld();
    this.cameraRig = new CameraRig(this.rendererHost.camera, this.input, this.collisionWorld);
    this.scheduler = new Scheduler();
    this.platform = new PlatformBridge(this.eventBus, this.audio);
    this.saveStore = new SaveStore(this.platform, this.eventBus);
    this.loop = new GameLoop(delta => this.update(delta), delta => this.render(delta));
    this.started = false;
    this.paused = true;
    this.visibilityPaused = false;
    this.currentZone = zones[0];
    this.deathTimer = 0;
    this.deathShown = false;
    this.autosaveTimer = gameConfig.autosaveSeconds;
    this.scenicTime = 0;
    this.pendingSave = false;
    this.ready = false;
    this.processedPurchases = new Set();
  }

  async initialize() {
    try {
      this.setLoading(5, 'Подключение платформы…');
      await this.platform.initialize();
      this.setLoading(14, 'Загрузка прогресса…');
      const savedData = await this.saveStore.load();

      this.factory = new VoxelFactory();
      this.weaponVisualFactory = new WeaponVisualFactory(this.factory);
      this.setLoading(24, 'Создание мира…');
      this.worldBuilder = new WorldBuilder(this.factory, this.rendererHost.scene, this.collisionWorld, zones);
      const worldData = this.worldBuilder.build();
      this.zoneManager = new ZoneManager(zones, this.collisionWorld, this.eventBus);
      this.zoneManager.setGates(worldData.gates);

      this.settings = new SettingsSystem(this.audio, this.rendererHost, this.eventBus);
      this.settings.load(savedData?.settings);
      this.progression = new ProgressionSystem(this.eventBus);
      this.quests = new DailyQuestSystem(this.eventBus, this.progression, () => this.platform.getServerTime());
      this.loot = new LootSystem(this.eventBus);
      this.inventory = new InventorySystem(this.eventBus, this.loot);
      this.skinSystem = new SkinSystem(this.eventBus, this.progression);
      this.forge = new ForgeSystem(this.inventory, this.progression, this.eventBus);
      this.applySavedSystems(savedData);

      this.setLoading(42, 'Создание персонажа…');
      const equippedSkin = this.skinSystem.getSkin();
      this.player = new Player(this.factory, this.weaponVisualFactory, equippedSkin, gameConfig.startPosition);
      this.rendererHost.scene.add(this.player.root);
      this.applySavedPlayer(savedData);
      this.skinSystem.setPlayer(this.player);
      const equippedItem = this.inventory.getEquipped() || this.inventory.switchClass(this.inventory.activeClassId);
      if (equippedItem) this.player.equipItem(equippedItem);

      this.effects = new EffectsSystem(this.rendererHost.scene, this.eventBus);
      this.projectileSystem = new ProjectileSystem(this.rendererHost.scene, this.factory, this.effects, this.eventBus);
      this.interactionSystem = new InteractionSystem(this.eventBus);
      this.interactionSystem.setInteractables(worldData.interactables);
      this.adMetrics = new AdMetricsSystem(this.eventBus);
      this.adMetrics.load(savedData?.adMetrics);
      this.adRewards = new AdRewardSystem(this.platform, this.progression, this.inventory, this.loot, this.player, this.eventBus);
      this.adRewards.load(savedData?.ads);
      this.adPlacements = new AdPlacementSystem(this.platform, this.eventBus);
      this.adPlacements.load(savedData?.adPlacements);

      this.setLoading(58, 'Заселение локаций…');
      this.enemySystem = new EnemySystem({
        scene: this.rendererHost.scene,
        factory: this.factory,
        weaponVisualFactory: this.weaponVisualFactory,
        zones,
        archetypes: enemyArchetypes,
        spawnPoints: worldData.enemySpawnPoints,
        player: this.player,
        progression: this.progression,
        inventory: this.inventory,
        loot: this.loot,
        effects: this.effects,
        audio: this.audio,
        eventBus: this.eventBus,
        zoneManager: this.zoneManager,
        collisionWorld: this.collisionWorld,
      });
      this.enemySystem.setRewardMultiplierProvider(() => this.adRewards.getCoinMultiplier());
      this.enemySystem.spawnAll();
      this.projectileSystem.setEnemySystem(this.enemySystem);

      const combatContext = {
        player: this.player,
        enemySystem: this.enemySystem,
        projectileSystem: this.projectileSystem,
        effects: this.effects,
        audio: this.audio,
        eventBus: this.eventBus,
        cameraRig: this.cameraRig,
        zoneManager: this.zoneManager,
        adRewards: this.adRewards,
        getDamage: () => this.combat?.getDamage() || 10,
        getEquippedItem: () => this.inventory.getEquipped(),
        getAttackSpeedMultiplier: () => 1 + (this.inventory.getEquipped()?.attackSpeedBonus || 0),
        collisionWorld: this.collisionWorld,
        schedule: (delay, callback, tag = '') => this.scheduler.schedule(delay, callback, tag),
      };
      this.combat = new CombatSystem(combatContext, this.inventory, this.input, this.eventBus);
      this.combat.setClass(this.inventory.activeClassId);

      this.setLoading(72, 'Подготовка интерфейса…');
      this.ui = new GameUi({
        eventBus: this.eventBus,
        rendererHost: this.rendererHost,
        inventory: this.inventory,
        adRewards: this.adRewards,
        platform: this.platform,
        progression: this.progression,
        getMaxLevel: () => Math.max(1, this.zoneManager.unlockedIndex),
        forge: this.forge,
        settings: this.settings,
        quests: this.quests,
        zones,
        zoneManager: this.zoneManager,
        skinApi: {
          getOwned: () => [...this.skinSystem.owned],
          getEquipped: () => this.skinSystem.equipped,
          buy: id => this.skinSystem.buy(id),
          equip: id => this.skinSystem.equip(id),
        },
      });
      const loginReward = this.quests.registerLogin();
      if (loginReward.awarded) this.eventBus.emit('combattext', `Ежедневная награда: +${loginReward.coins} монет · серия ${loginReward.streak}`);
      this.mobileControls = new MobileControls(this.input, this.eventBus, this.canvas);
      this.bindEvents();

      this.setLoading(84, 'Проверка магазина…');
      this.ready = true;
      this.platform.setPurchaseHandler(async (productId, purchase = {}) => {
        const product = diamondProducts.find(entry => entry.id === productId);
        if (!product) return;
        const token = purchase.purchaseToken || purchase.token || '';
        if (token && this.processedPurchases.has(token)) return;
        const previousDiamonds = this.progression.diamonds;
        if (token) this.processedPurchases.add(token);
        this.progression.addDiamonds(product.amount, 'purchase');
        try {
          await this.save(true);
        } catch (error) {
          this.progression.diamonds = previousDiamonds;
          if (token) this.processedPurchases.delete(token);
          this.eventBus.emit('diamondschange', { diamonds: previousDiamonds, delta: -product.amount, source: 'purchaseRollback' });
          throw error;
        }
      });
      await this.platform.processPendingPurchases();

      this.setLoading(96, 'Финальная подготовка…');
      this.currentZone = this.zoneManager.detect(this.player.position);
      this.loop.start();
      this.setLoading(100, 'Готово');
      this.ui.finishLoading();
      this.platform.reportReady();
      await this.adPlacements.updateStickyBanner({ started: false, modalOpen: false });
    } catch (error) {
      console.error(error);
      this.setLoading(100, 'Ошибка загрузки. Обновите страницу.');
      throw error;
    }
  }

  setLoading(progress, text) {
    document.getElementById('loadingFill').style.width = `${progress}%`;
    document.getElementById('loadingText').textContent = text;
  }

  applySavedSystems(data) {
    this.progression.load(data?.progression);
    this.inventory.load(data?.inventory);
    this.skinSystem.load(data?.skins);
    this.quests.load(data?.quests);
    this.processedPurchases = new Set(Array.isArray(data?.processedPurchases) ? data.processedPurchases.filter(token => typeof token === 'string').slice(-100) : []);
    this.zoneManager.setUnlocked(Number(data?.unlockedZone) || 1);
  }

  applySavedPlayer(data) {
    const playerData = data?.player || {};
    this.player.level = Number(playerData.level) || 1;
    this.player.experience = Number(playerData.experience) || 0;
    this.player.experienceNext = Number(playerData.experienceNext) || Math.round(100 * Math.pow(1.32, this.player.level - 1));
    this.player.maxHealth = Number(playerData.maxHealth) || gameConfig.baseHealth + (this.player.level - 1) * 8;
    this.player.health = Math.min(this.player.maxHealth, Number(playerData.health) || this.player.maxHealth);
    const savedPosition = playerData.position;
    const minX = -gameConfig.zoneHalfSize + 2;
    const maxX = zones[this.zoneManager.unlockedIndex].worldX + gameConfig.zoneHalfSize - 2;
    const maxZ = gameConfig.zoneHalfSize - 2;
    if (savedPosition && Number.isFinite(savedPosition.x) && Number.isFinite(savedPosition.z)) {
      this.player.position.set(
        Math.max(minX, Math.min(maxX, savedPosition.x)),
        0,
        Math.max(-maxZ, Math.min(maxZ, savedPosition.z)),
      );
      this.player.previousPosition.copy(this.player.position);
      this.player.position.copy(this.collisionWorld.resolveCircle(this.player.position, this.player.radius, new THREE.Vector3(0, 0, 0)));
      this.player.root.position.copy(this.player.position);
    }
  }

  bindEvents() {
    this.eventBus.on('playrequest', () => this.startGame());
    this.eventBus.on('modalchange', ({ open, id }) => {
      this.adPlacements?.updateStickyBanner({ started: this.started, modalOpen: open });
      if (!this.started) return;
      this.paused = open;
      const canResume = !open && !this.visibilityPaused;
      this.input.setEnabled(canResume);
      if (open || this.visibilityPaused) this.platform.stopGameplay(); else this.platform.startGameplay();
      if (!open && id === 'bossRewardModal') this.adPlacements?.requestInterstitial('bossCompleted');
    });
    this.eventBus.on('interactionuse', item => this.handleInteraction(item));
    this.eventBus.on('itemequipped', item => { this.player.equipItem(item); this.scheduleSave(); });
    this.eventBus.on('equiploot', itemId => this.inventory.equip(itemId));
    this.eventBus.on('hubrequest', () => this.returnToHub());
    this.eventBus.on('deathhubrequest', () => { this.returnToHub(); this.adPlacements?.requestInterstitial('freeRespawn'); });
    this.eventBus.on('travelrequest', index => this.travelToZone(index));
    this.eventBus.on('playerhealed', () => { this.deathShown = false; });
    this.eventBus.on('resetrequest', () => { this.saveStore.clearLocal(); location.reload(); });
    this.eventBus.on('mobileaction', action => {
      if (action === 'jump') this.player.jump(gameConfig.jumpSpeed);
      else this.combat.trigger(action, this.getMovementDirection());
    });
    this.eventBus.on('platformpause', () => { this.visibilityPaused = true; this.input.setEnabled(false); });
    this.eventBus.on('platformresume', () => { this.visibilityPaused = false; if (this.started && !this.paused) this.input.setEnabled(true); });
    this.eventBus.on('adclosed', () => { if (this.started && !this.paused && !this.visibilityPaused) this.platform.startGameplay(); });
    this.eventBus.on('purchaseclosed', () => { if (this.started && !this.paused && !this.visibilityPaused) this.platform.startGameplay(); });
    this.eventBus.on('zoneunlocked', () => this.adPlacements?.requestInterstitial('zoneUnlocked'));
    ['coinschange','diamondschange','fragmentschange','settingschange','inventorychange','zoneunlocked','skinchange','boostchange','adprogress','adstatechange','levelup','questschange','questclaimed','dailylogin','admetricschange','interstitialshown'].forEach(eventName => this.eventBus.on(eventName, () => this.scheduleSave()));
    document.addEventListener('visibilitychange', () => {
      this.visibilityPaused = document.hidden;
      if (document.hidden) { this.platform.stopGameplay(); this.input.setEnabled(false); }
      else if (this.started && !this.paused) { this.platform.startGameplay(); this.input.setEnabled(true); }
    });
    window.addEventListener('pagehide', () => this.save(true));
    window.addEventListener('beforeunload', () => this.saveStore.writeLocal(this.serialize()));
  }

  async startGame() {
    if (this.started) return;
    this.started = true;
    this.paused = false;
    this.ui.startGame();
    this.input.setEnabled(true);
    await this.audio.unlock();
    this.platform.startGameplay();
    await this.adPlacements?.updateStickyBanner({ started: true, modalOpen: false });
    this.eventBus.emit('zonechange', this.currentZone);
    this.ui.hud.toast('Добро пожаловать, Искатель!');
  }

  handleInteraction(item) {
    if (item.type === 'chest') {
      if (!this.progression.spendCoins(400)) return this.ui.hud.toast('Нужно 400 монет');
      this.inventory.addItem(this.loot.chestItem(Math.max(1, this.zoneManager.unlockedIndex)), true);
      this.audio.loot();
    } else if (item.type === 'rewards') this.ui.rewards.open();
    else if (item.type === 'skins') this.ui.shop.open();
    else if (item.type === 'dummy') this.ui.hud.toast(`Текущий урон: ${Math.round(this.combat.getDamage())}`);
    else if (item.type === 'forge') this.ui.forge.open();
    else if (item.type === 'map') this.ui.map.open();
    else if (item.type === 'gate') {
      const result = this.zoneManager.unlock(item.gate.index, this.progression.coins);
      if (!result.success) {
        if (result.reason === 'coins') this.ui.hud.toast(`Нужно ${result.price} монет`);
        return;
      }
      this.progression.spendCoins(result.price);
      this.audio.loot();
      this.scheduleSave();
    }
  }

  travelToZone(index) {
    const zone = zones[index];
    if (!zone || index > this.zoneManager.unlockedIndex) return;
    const entranceOffset = index === 0 ? 0 : -gameConfig.zoneHalfSize + 8;
    this.player.respawn(new THREE.Vector3(zone.worldX + entranceOffset, 0, 0));
    this.projectileSystem.clear();
    this.scheduler.clear();
    this.deathShown = false;
    this.ui.hud.toast(`Перемещение: ${zone.name}`);
    this.scheduleSave();
  }

  returnToHub() {
    this.player.respawn(new THREE.Vector3(0, 0, 0));
    this.projectileSystem.clear();
    this.scheduler.clear();
    this.deathShown = false;
    this.ui.modalManager.close('deathModal', true);
    this.ui.hud.toast('Вы вернулись в хаб');
    this.scheduleSave();
  }

  getMovementDirection() {
    const touch = this.input.getTouchVector();
    let x = (this.input.isDown('d') ? 1 : 0) - (this.input.isDown('a') ? 1 : 0) + touch.x;
    let y = (this.input.isDown('w') ? 1 : 0) - (this.input.isDown('s') ? 1 : 0) + touch.y;
    const length = Math.hypot(x, y);
    if (length > 1) { x /= length; y /= length; }
    if (Math.abs(x) + Math.abs(y) < 0.01) return new THREE.Vector3();
    return this.cameraRig.movementVector(x, y);
  }

  update(delta) {
    if (!this.ready) return;
    if (!this.started) {
      this.scenicTime += delta;
      this.input.endFrame();
      return;
    }
    if (this.paused || this.visibilityPaused) {
      this.input.endFrame();
      return;
    }

    this.effects.update(delta);
    this.scheduler.update(delta);

    if (this.input.wasPressed('i')) this.ui.inventory.open();
    if (this.input.wasPressed('m')) this.ui.rewards.open();
    if (this.input.wasPressed('k')) this.ui.shop.open();
    if (this.input.wasPressed('p')) this.ui.modalManager.open('pauseModal');
    if (this.input.wasPressed('j')) this.ui.quests.open();
    if (this.input.wasPressed('tab')) this.ui.map.open();
    if (this.input.wasPressed('f')) this.interactionSystem.use();
    const classKeys = ['1','2','3','4'];
    classKeys.forEach((key, index) => {
      if (!this.input.wasPressed(key)) return;
      const item = this.inventory.switchClass(weaponClasses[index].id);
      if (item) this.inventory.equip(item.id);
    });

    if (this.player.dead) {
      this.deathTimer += delta;
      this.player.rig.update(delta, 0, 0, true, false);
      this.cameraRig.update(this.player.position, delta);
      if (!this.deathShown && this.deathTimer >= 0.85) {
        this.deathShown = true;
        this.ui.death.open();
      }
      this.input.endFrame();
      return;
    }
    this.deathTimer = 0;

    const movementDirection = this.getMovementDirection();
    if (this.input.wasPressed(' ') || this.input.wasPressed('space')) this.player.jump(gameConfig.jumpSpeed);
    this.combat.update(delta, movementDirection);
    this.player.previousPosition.copy(this.player.position);
    const config = this.combat.active.config;
    const tempoBonus = config.id === 'sword' ? 1 + this.player.tempo / 600 : 1;
    const superBonus = this.player.superTimer > 0 && config.id === 'greatsword' ? 1.18 : 1;
    const moveSpeed = config.moveSpeed * this.adRewards.getSpeedMultiplier() * tempoBonus * superBonus * (this.player.blocking ? 0.38 : 1);
    if (this.player.dashTimer > 0) this.player.position.addScaledVector(this.player.dashDirection, delta * 19);
    else if (this.player.actionLock <= 0) this.player.position.addScaledVector(movementDirection, moveSpeed * delta);
    if (!this.player.grounded || this.player.verticalVelocity > 0) {
      this.player.verticalVelocity = Math.max(-gameConfig.maxFallSpeed, this.player.verticalVelocity - gameConfig.gravity * delta);
      this.player.position.y += this.player.verticalVelocity * delta;
      if (this.player.position.y <= 0) {
        this.player.position.y = 0;
        this.player.verticalVelocity = 0;
        this.player.grounded = true;
      }
    }
    this.zoneManager.clamp(this.player.position);
    this.player.position.copy(this.collisionWorld.resolveCircle(this.player.position, this.player.radius, this.player.previousPosition));
    if (movementDirection.lengthSq() > 0.001) {
      this.player.facingDirection.lerp(movementDirection, 0.3).normalize();
      this.player.root.rotation.y = this.lerpAngle(this.player.root.rotation.y, Math.atan2(movementDirection.x, movementDirection.z), 0.17);
    }
    this.player.moveDirection.copy(movementDirection);
    const wasBlocking = this.player.blocking;
    this.player.update(delta);
    if (wasBlocking && !this.player.blocking && this.player.blockEnergy <= 0) {
      this.combat.controllers.greatsword.setCooldown('shift', 6);
      this.ui.hud.toast('Стойкость сломана — щит восстанавливается');
    }
    this.player.rig.update(delta, movementDirection.length() * 0.92, this.player.blocking ? 1 : 0, false, !this.player.grounded);

    this.currentZone = this.zoneManager.detect(this.player.position);
    this.enemySystem.update(delta, this.currentZone);
    this.projectileSystem.update(delta);
    this.interactionSystem.update(this.player.position);
    this.cameraRig.update(this.player.position, delta);


    this.autosaveTimer -= delta;
    if (this.autosaveTimer <= 0 || this.pendingSave) {
      this.autosaveTimer = gameConfig.autosaveSeconds;
      this.pendingSave = false;
      this.save(false);
    }
    const combatState = this.combat.getUiState();
    this.ui.hud.update({ progression: this.progression, player: this.player, item: this.inventory.getEquipped(), classConfig: combatState.config, cooldowns: combatState.cooldowns, adRewards: this.adRewards });
    this.input.endFrame();
  }

  render(delta) {
    if (!this.started) {
      const radius = 18;
      const time = this.scenicTime * 0.16;
      this.rendererHost.camera.position.set(Math.cos(time) * radius, 9, Math.sin(time) * radius);
      this.rendererHost.camera.lookAt(0, 1.4, 0);
    }
    const lightTarget = this.started && this.player ? this.player.position : new THREE.Vector3(0, 0, 0);
    this.rendererHost.updateLighting(lightTarget);
    this.rendererHost.render();
  }

  scheduleSave() { this.pendingSave = true; }

  serialize() {
    return {
      version: gameConfig.version,
      progression: this.progression.serialize(),
      inventory: this.inventory.serialize(),
      unlockedZone: this.zoneManager.unlockedIndex,
      ads: this.adRewards.serialize(),
      adPlacements: this.adPlacements.serialize(),
      adMetrics: this.adMetrics.serialize(),
      quests: this.quests.serialize(),
      processedPurchases: [...this.processedPurchases].slice(-100),
      skins: this.skinSystem.serialize(),
      settings: this.settings.serialize(),
      player: {
        level: this.player.level,
        experience: this.player.experience,
        experienceNext: this.player.experienceNext,
        maxHealth: this.player.maxHealth,
        health: this.player.health,
        position: { x: this.player.position.x, z: this.player.position.z },
      },
    };
  }

  async save(flush = false) {
    if (!this.ready) return;
    await this.saveStore.save(this.serialize(), flush);
  }

  lerpAngle(current, target, alpha) {
    const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current));
    return current + difference * alpha;
  }
}
