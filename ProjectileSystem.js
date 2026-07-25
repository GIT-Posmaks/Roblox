import * as THREE from '../../vendor/three.js';
import { Enemy } from '../entities/Enemy.js';
import { gameConfig } from '../config/gameConfig.js';

export class EnemySystem {
  constructor({ scene, factory, weaponVisualFactory, zones, archetypes, spawnPoints, player, progression, inventory, loot, effects, audio, eventBus, zoneManager, collisionWorld }) {
    Object.assign(this, { scene, factory, weaponVisualFactory, zones, archetypes, spawnPoints, player, progression, inventory, loot, effects, audio, eventBus, zoneManager, collisionWorld });
    this.enemies = [];
    this.pendingBossAttacks = [];
    this.rewardMultiplierProvider = () => 1;
    this.separation = new THREE.Vector3();
  }

  setRewardMultiplierProvider(provider) { this.rewardMultiplierProvider = provider; }

  spawnAll() {
    this.zones.filter(zone => zone.index > 0).forEach(zone => {
      const archetype = this.archetypes[zone.id];
      const points = this.spawnPoints.get(zone.id) || [];
      points.forEach(entry => {
        const point = entry.position ? entry : { position: entry, elite: false, boss: !!zone.boss };
        const enemy = new Enemy(this.factory, this.weaponVisualFactory, zone, archetype, point.position, !!point.boss || !!zone.boss, !!point.elite);
        enemy.root.visible = zone.index <= this.zoneManager.unlockedIndex + 1;
        this.scene.add(enemy.root);
        this.enemies.push(enemy);
      });
    });
  }

  update(delta, currentZone) {
    for (const enemy of this.enemies) {
      enemy.root.visible = enemy.dead ? enemy.root.visible : enemy.zone.index <= this.zoneManager.unlockedIndex + 1;
      if (!enemy.root.visible && !enemy.dead) continue;
      enemy.moveAmount = 0;
      enemy.update(delta);
      if (enemy.dead) {
        if (enemy.respawnTimer <= 0) enemy.reset();
        continue;
      }
      if (enemy.zone.index > this.zoneManager.unlockedIndex) continue;
      if (enemy.stunTimer > 0) continue;

      const sameZone = currentZone.id === enemy.zone.id;
      const horizontalPlayer = this.player.position.clone().setY(0);
      const horizontalEnemy = enemy.position.clone().setY(0);
      const distance = horizontalEnemy.distanceTo(horizontalPlayer);
      if (!sameZone || distance > enemy.archetype.aggroRange + (enemy.elite ? 4 : 0)) {
        this.returnToSpawn(enemy, delta);
        continue;
      }

      if (enemy.boss && enemy.specialCooldown <= 0 && distance < 14) {
        this.startBossSlam(enemy);
        enemy.specialCooldown = Math.max(2.8, 5.4 - enemy.phase * 0.7);
      } else if (enemy.elite && enemy.specialCooldown <= 0 && distance < 9) {
        this.startElitePulse(enemy);
        enemy.specialCooldown = 5.5;
      }

      const direction = this.player.position.clone().sub(enemy.position).setY(0);
      enemy.previousPosition.copy(enemy.position);
      if (distance > enemy.archetype.attackRange + (enemy.elite ? 0.25 : 0)) {
        direction.normalize();
        const speedMultiplier = enemy.phase === 3 ? 1.25 : enemy.elite ? 1.08 : 1;
        enemy.position.addScaledVector(direction, enemy.archetype.speed * speedMultiplier * delta);
        this.keepEnemyInRoom(enemy);
        if (this.collisionWorld) enemy.position.copy(this.collisionWorld.resolveCircle(enemy.position, enemy.radius, enemy.previousPosition));
        this.separateEnemy(enemy);
        enemy.moveAmount = 0.85;
      } else if (enemy.attackCooldown <= 0) {
        enemy.attackCooldown = enemy.boss ? 1.15 : enemy.elite ? 1.45 : 1.75;
        enemy.rig.triggerAttack(enemy.boss ? 0.46 : 0.32, Math.random() > 0.5 ? 1 : -1);
        const result = this.player.takeDamage(enemy.damage * (enemy.phase === 3 ? 1.2 : 1));
        if (result.blocked) {
          this.effects.ring(this.player.position, 0xb9e8ff, 1.2, 0.18);
          this.audio.playTone({ frequency: 185, duration: 0.12, type: 'square', volume: 0.13, slide: -35 });
        } else if (result.damage > 0) {
          this.audio.damage();
          this.eventBus.emit('playerdamaged', result.damage);
        }
      }
      if (direction.lengthSq() > 0.001) enemy.root.rotation.y = this.lerpAngle(enemy.root.rotation.y, Math.atan2(direction.x, direction.z), 0.12);
      if (enemy.boss) this.eventBus.emit('bosshealth', { enemy, percent: enemy.health / enemy.maxHealth, phase: enemy.phase });
    }
    this.updateBossAttacks(delta);
  }

  keepEnemyInRoom(enemy) {
    const margin = 3;
    const half = gameConfig.zoneHalfSize - margin;
    enemy.position.x = Math.max(enemy.zone.worldX - half, Math.min(enemy.zone.worldX + half, enemy.position.x));
    enemy.position.z = Math.max(-half, Math.min(half, enemy.position.z));
  }

  separateEnemy(enemy) {
    for (const other of this.enemies) {
      if (other === enemy || other.dead || other.zone !== enemy.zone) continue;
      const dx = enemy.position.x - other.position.x;
      const dz = enemy.position.z - other.position.z;
      const minDistance = enemy.radius + other.radius + 0.18;
      const distanceSq = dx * dx + dz * dz;
      if (distanceSq <= 0.0001 || distanceSq >= minDistance * minDistance) continue;
      const distance = Math.sqrt(distanceSq);
      const push = (minDistance - distance) * 0.45;
      enemy.position.x += dx / distance * push;
      enemy.position.z += dz / distance * push;
    }
  }

  returnToSpawn(enemy, delta) {
    const distance = enemy.position.distanceTo(enemy.spawnPosition);
    if (distance < 0.5) return;
    const direction = enemy.spawnPosition.clone().sub(enemy.position).setY(0).normalize();
    enemy.previousPosition.copy(enemy.position);
    enemy.position.addScaledVector(direction, enemy.archetype.speed * 0.55 * delta);
    if (this.collisionWorld) enemy.position.copy(this.collisionWorld.resolveCircle(enemy.position, enemy.radius, enemy.previousPosition));
    enemy.moveAmount = 0.45;
    enemy.root.rotation.y = this.lerpAngle(enemy.root.rotation.y, Math.atan2(direction.x, direction.z), 0.08);
  }

  startElitePulse(enemy) {
    const position = enemy.position.clone();
    const color = enemy.zone.index >= 6 ? 0x76eaff : 0xffb45d;
    this.effects.telegraph(position, 3.2, 0.75, color);
    this.pendingBossAttacks.push({ enemy, position, timer: 0.75, radius: 3.2, color, ice: enemy.zone.index >= 6, elite: true });
  }

  startBossSlam(enemy) {
    const position = this.player.position.clone().setY(0);
    const ice = enemy.zone.theme === 'iceboss';
    const color = ice ? (enemy.phase === 3 ? 0x4df4ff : 0x75cfff) : (enemy.phase === 3 ? 0xff352f : 0xff684e);
    const radius = ice ? 5.8 : 5.2;
    this.effects.telegraph(position, radius, 1.05, color);
    this.pendingBossAttacks.push({ enemy, position, timer: 1.05, radius, color, ice });
    this.eventBus.emit('bossspecial', { name: ice ? 'Ледяная буря' : 'Каменный удар' });
  }

  updateBossAttacks(delta) {
    for (let index = this.pendingBossAttacks.length - 1; index >= 0; index--) {
      const attack = this.pendingBossAttacks[index];
      if (attack.enemy.dead) { this.pendingBossAttacks.splice(index, 1); continue; }
      attack.timer -= delta;
      if (attack.timer > 0) continue;
      this.effects.ring(attack.position, attack.color || 0xff764d, attack.radius, 0.35);
      this.effects.burst(attack.position.clone().add(new THREE.Vector3(0, 0.4, 0)), attack.ice ? 0x8deeff : 0xd08b5c, attack.elite ? 14 : 24, attack.elite ? 0.9 : 1.4);
      if (this.player.position.clone().setY(0).distanceTo(attack.position.clone().setY(0)) <= attack.radius) {
        const multiplier = attack.elite ? 1.15 : 1.45;
        const result = this.player.takeDamage(attack.enemy.damage * multiplier);
        if (!result.blocked && result.damage > 0) this.eventBus.emit('playerdamaged', result.damage);
      }
      this.pendingBossAttacks.splice(index, 1);
    }
  }

  damageEnemy(enemy, amount, hitPosition = enemy.position, critical = false) {
    const damage = enemy.takeDamage(amount);
    if (!damage) return 0;
    this.effects.damageNumber(hitPosition.clone().add(new THREE.Vector3(0, enemy.boss ? 3.5 : enemy.elite ? 2.7 : 2, 0)), damage, critical);
    this.effects.burst(hitPosition.clone().add(new THREE.Vector3(0, 0.8, 0)), enemy.boss ? 0xffb37a : enemy.elite ? 0x73d7ff : 0xffffff, enemy.boss ? 12 : enemy.elite ? 8 : 5, enemy.boss ? 1.2 : enemy.elite ? 0.8 : 0.55);
    this.audio.hit();
    if (enemy.dead) this.handleKill(enemy);
    return damage;
  }

  damageCone(origin, forward, range, minimumDot, damage, criticalChance = 0) {
    let hits = 0;
    for (const enemy of this.enemies) {
      if (enemy.dead || enemy.zone.index > this.zoneManager.unlockedIndex) continue;
      const offset = enemy.position.clone().sub(origin);
      const distance = offset.length();
      if (distance > range + enemy.radius) continue;
      const dot = offset.normalize().dot(forward);
      if (dot < minimumDot) continue;
      const critical = Math.random() < criticalChance;
      this.damageEnemy(enemy, damage * (critical ? 1.7 : 1), enemy.position, critical);
      hits += 1;
    }
    return hits;
  }

  damageArea(origin, radius, damage, ignoreEnemy = null) {
    let hits = 0;
    for (const enemy of this.enemies) {
      if (enemy.dead || enemy === ignoreEnemy || enemy.zone.index > this.zoneManager.unlockedIndex) continue;
      if (enemy.position.distanceTo(origin) <= radius + enemy.radius) {
        this.damageEnemy(enemy, damage, enemy.position);
        hits += 1;
      }
    }
    return hits;
  }

  nearestInFront(origin, forward, range, minimumDot = 0.6) {
    let best = null;
    let bestDistance = range;
    for (const enemy of this.enemies) {
      if (enemy.dead || enemy.zone.index > this.zoneManager.unlockedIndex) continue;
      const offset = enemy.position.clone().sub(origin);
      const distance = offset.length();
      if (distance > bestDistance) continue;
      if (offset.normalize().dot(forward) < minimumDot) continue;
      best = enemy;
      bestDistance = distance;
    }
    return best;
  }

  handleKill(enemy) {
    enemy.root.visible = true;
    if (enemy.boss) this.pendingBossAttacks = this.pendingBossAttacks.filter(attack => attack.enemy !== enemy);
    const item = this.inventory.getEquipped();
    const itemBonus = item?.coinBonus || 0;
    const multiplier = this.rewardMultiplierProvider() * (1 + itemBonus) * enemy.rewardMultiplier;
    const coins = this.progression.addCoins(enemy.zone.coinReward * multiplier, enemy.boss ? 'boss' : enemy.elite ? 'elite' : 'combat');
    const experience = Math.round(enemy.zone.experienceReward * (enemy.elite ? 2.4 : 1));
    const levelCount = this.player.addExperience(experience);
    this.progression.registerKill(enemy.boss);
    this.audio.coin();
    this.eventBus.emit('enemykilled', { enemy, coins, experience, elite: enemy.elite, boss: enemy.boss });
    if (levelCount > 0) this.eventBus.emit('levelup', { level: this.player.level, count: levelCount });
    const loot = this.loot.dropForZone(enemy.zone, enemy.boss || enemy.elite);
    if (loot) this.inventory.addItem(loot, !enemy.boss);
    if (enemy.boss) {
      this.eventBus.emit('bosshidden');
      this.eventBus.emit('bossreward', { enemy, coins, experience, item: loot });
    }
  }

  serialize() { return {}; }
  lerpAngle(current, target, alpha) { const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current)); return current + difference * alpha; }
}
