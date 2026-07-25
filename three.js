import * as THREE from '../../vendor/three.js';
import { CharacterRig } from './CharacterRig.js';
import { CreatureRig } from './CreatureRig.js';

export class Enemy {
  constructor(factory, weaponVisualFactory, zone, archetype, position, boss = false, elite = false) {
    this.zone = zone;
    this.archetype = archetype;
    this.boss = boss;
    this.elite = elite && !boss;
    this.position = position.clone();
    this.previousPosition = position.clone();
    this.spawnPosition = position.clone();
    this.radius = boss ? 1.35 : this.elite ? 0.78 : 0.6;
    this.statMultiplier = boss ? 1 : this.elite ? 2.7 : 1;
    this.rewardMultiplier = boss ? 1 : this.elite ? 4 : 1;
    this.maxHealth = Math.round(zone.enemyHealth * this.statMultiplier);
    this.health = this.maxHealth;
    this.damage = Math.round(zone.enemyDamage * (this.elite ? 1.45 : 1));
    this.dead = false;
    this.respawnTimer = 0;
    this.attackCooldown = 0.6 + Math.random() * 0.8;
    this.specialCooldown = boss ? 4 : this.elite ? 5 : 0;
    this.markedTimer = 0;
    this.stunTimer = 0;
    this.moveAmount = 0;
    this.phase = 1;

    const RigType = archetype.model === 'beast' ? CreatureRig : CharacterRig;
    const scale = boss ? 1.72 : this.elite ? 1.22 : 1;
    this.rig = new RigType(factory, {
      skin: archetype.skin,
      outfit: archetype.outfit,
      pants: archetype.pants,
      hair: archetype.hair,
      scale,
      cap: archetype.cap,
      capColor: archetype.hair,
      helmet: archetype.helmet || this.elite,
      crown: archetype.crown,
      ears: archetype.ears,
      crystal: archetype.crystal || this.elite,
      model: archetype.model,
      elite: this.elite,
    });
    this.root = this.rig.root;
    this.root.position.copy(position);
    if (archetype.weapon !== 'fists') {
      const fakeRarity = this.elite
        ? { id: 'rare', color: '#55a8ff', glow: 0x285a9b }
        : { id: 'common', color: '#b7c0c8', glow: 0 };
      this.rig.setWeapon(weaponVisualFactory.create(archetype.weapon, fakeRarity, zone.enemyLevel));
    }
  }

  get displayName() { return this.elite ? `Элитный ${this.archetype.name}` : this.archetype.name; }

  takeDamage(amount) {
    if (this.dead) return 0;
    const finalDamage = Math.max(1, Math.round(amount * (this.markedTimer > 0 ? 1.25 : 1)));
    this.health -= finalDamage;
    this.rig.triggerHurt();
    if (this.health <= 0) {
      this.health = 0;
      this.dead = true;
      this.respawnTimer = this.boss ? 18 : this.elite ? 10 : 5.5;
    }
    if (this.boss) this.phase = this.health / this.maxHealth < 0.35 ? 3 : this.health / this.maxHealth < 0.7 ? 2 : 1;
    return finalDamage;
  }

  reset() {
    this.dead = false;
    this.health = this.maxHealth;
    this.position.copy(this.spawnPosition).add(new THREE.Vector3((Math.random() - 0.5) * 5, 0, (Math.random() - 0.5) * 5));
    this.previousPosition.copy(this.position);
    this.root.position.copy(this.position);
    this.root.visible = true;
    this.root.rotation.set(0, 0, 0);
    this.markedTimer = 0;
    this.phase = 1;
  }

  update(delta) {
    this.attackCooldown = Math.max(0, this.attackCooldown - delta);
    this.specialCooldown = Math.max(0, this.specialCooldown - delta);
    this.markedTimer = Math.max(0, this.markedTimer - delta);
    this.stunTimer = Math.max(0, this.stunTimer - delta);
    if (this.dead) {
      this.respawnTimer -= delta;
      this.rig.update(delta, 0, 0, true);
      if (this.respawnTimer < (this.boss ? 16.4 : this.elite ? 8.5 : 4.6)) this.root.visible = false;
    } else {
      this.root.position.copy(this.position);
      if (this.archetype.model === 'spirit') this.rig.setFloatingOffset(0.48 + Math.sin(performance.now() * 0.003 + this.position.x) * 0.18);
      this.rig.update(delta, this.moveAmount, 0, false);
    }
  }
}
