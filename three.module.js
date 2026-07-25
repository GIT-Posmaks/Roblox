import * as THREE from '../../vendor/three.js';
import { CharacterRig } from './CharacterRig.js';

export class Player {
  constructor(factory, weaponVisualFactory, skin, startPosition) {
    this.factory = factory;
    this.weaponVisualFactory = weaponVisualFactory;
    this.position = new THREE.Vector3(startPosition.x, startPosition.y, startPosition.z);
    this.previousPosition = this.position.clone();
    this.moveDirection = new THREE.Vector3();
    this.facingDirection = new THREE.Vector3(0, 0, 1);
    this.velocity = new THREE.Vector3();
    this.verticalVelocity = 0;
    this.grounded = true;
    this.jumpBuffer = 0;
    this.radius = 0.55;
    this.health = 100;
    this.maxHealth = 100;
    this.level = 1;
    this.experience = 0;
    this.experienceNext = 100;
    this.invulnerable = 0;
    this.dead = false;
    this.actionLock = 0;
    this.dashTimer = 0;
    this.dashDirection = new THREE.Vector3();
    this.blocking = false;
    this.blockEnergy = 100;
    this.superTimer = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.tempo = 0;
    this.mana = 100;
    this.focus = 0;
    this.currentItem = null;
    this.rig = new CharacterRig(factory, { skin: 0xefc8a8, outfit: skin.outfit, pants: skin.pants, hair: skin.hair, shoes: 0x1f2733 });
    this.root = this.rig.root;
    this.root.position.copy(this.position);
  }
  applySkin(skin) {
    const oldRotation = this.root.rotation.y;
    const parent = this.root.parent;
    parent?.remove(this.root);
    this.rig = new CharacterRig(this.factory, { skin: 0xefc8a8, outfit: skin.outfit, pants: skin.pants, hair: skin.hair, shoes: 0x1f2733 });
    this.root = this.rig.root;
    this.root.position.copy(this.position);
    this.root.rotation.y = oldRotation;
    parent?.add(this.root);
    if (this.currentItem) this.equipItem(this.currentItem);
  }
  equipItem(item) {
    this.currentItem = item;
    const visual = this.weaponVisualFactory.create(item.classId, item.rarity, item.level);
    this.rig.setWeapon(visual);
  }
  takeDamage(amount) {
    if (this.invulnerable > 0 || this.dead) return { blocked: false, damage: 0 };
    if (this.blocking) {
      this.blockEnergy = Math.max(0, this.blockEnergy - amount * 1.2);
      const rarityId = this.currentItem?.rarityId;
      if (rarityId === 'golden' || rarityId === 'diamond') this.heal(amount * (rarityId === 'diamond' ? 0.12 : 0.06));
      return { blocked: true, damage: 0 };
    }
    const damage = Math.max(1, Math.round(amount));
    this.health = Math.max(0, this.health - damage);
    this.invulnerable = 0.25;
    this.rig.triggerHurt();
    if (this.health <= 0) this.dead = true;
    return { blocked: false, damage };
  }
  heal(amount) { this.health = Math.min(this.maxHealth, this.health + amount); }
  addExperience(amount) {
    this.experience += amount;
    let levels = 0;
    while (this.experience >= this.experienceNext) {
      this.experience -= this.experienceNext;
      this.level += 1;
      levels += 1;
      this.experienceNext = Math.round(100 * Math.pow(1.32, this.level - 1));
      this.maxHealth += 8;
      this.health = this.maxHealth;
    }
    return levels;
  }
  jump(speed = 9) {
    if (!this.grounded || this.dead) return false;
    this.verticalVelocity = speed;
    this.grounded = false;
    return true;
  }
  respawn(position) {
    this.position.copy(position);
    this.root.position.copy(position);
    this.health = this.maxHealth;
    this.dead = false;
    this.invulnerable = 1.5;
    this.blocking = false;
    this.verticalVelocity = 0;
    this.grounded = true;
  }
  update(delta) {
    this.invulnerable = Math.max(0, this.invulnerable - delta);
    this.actionLock = Math.max(0, this.actionLock - delta);
    this.dashTimer = Math.max(0, this.dashTimer - delta);
    this.superTimer = Math.max(0, this.superTimer - delta);
    this.comboTimer = Math.max(0, this.comboTimer - delta);
    if (this.comboTimer === 0) this.combo = 0;
    this.tempo = Math.max(0, this.tempo - delta * 5);
    this.focus = Math.max(0, this.focus - delta * 3);
    this.mana = Math.min(100, this.mana + delta * 9);
    if (this.blocking) {
      this.blockEnergy = Math.max(0, this.blockEnergy - delta * 10);
      if (this.blockEnergy <= 0) this.blocking = false;
    } else this.blockEnergy = Math.min(100, this.blockEnergy + delta * 17);
    this.root.position.copy(this.position);
  }
}
