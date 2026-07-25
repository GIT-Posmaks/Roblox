import * as THREE from '../../../vendor/three.js';
import { WeaponClass } from '../WeaponClass.js';

export class BowClass extends WeaponClass {
  shoot(multiplier, speed, radius, pierce, cooldown) {
    const player = this.context.player;
    const origin = player.position.clone().add(new THREE.Vector3(0, 1.5, 0)).addScaledVector(this.forward(), 0.85);
    const focusBonus = 1 + player.focus / 400;
    const direction = this.forward();
    this.context.projectileSystem.spawn({ position: origin, direction, speed, damage: this.damage(multiplier * focusBonus), radius, life: 2.1, color: 0x9ddcff, owner: 'player', pierce, shape: 'arrow' });
    if (this.rarityTier() > 0) {
      const spread = this.rarityTier() === 2 ? 0.11 : 0.075;
      const sideDamage = this.damage(multiplier * focusBonus * (this.rarityTier() === 2 ? 0.55 : 0.38));
      for (const angle of [-spread, spread]) {
        const sideDirection = direction.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
        this.context.projectileSystem.spawn({ position: origin, direction: sideDirection, speed, damage: sideDamage, radius: radius * 0.85, life: 2.1, color: this.rarityTier() === 2 ? 0x83f6ff : 0xffd75b, owner: 'player', pierce: 0, shape: 'arrow' });
      }
    }
    player.focus = Math.min(100, player.focus + 9);
    player.rig.triggerAttack(0.22, 1);
    this.context.audio.attack();
    this.setCooldown('primary', cooldown);
  }
  primary() {
    if (!this.ready('primary')) return false;
    this.shoot(1, 25, 0.22, 0, Math.max(0.2, this.config.attackSpeed - this.context.player.focus / 1200));
    return true;
  }
  secondary() {
    if (!this.ready('secondary')) return false;
    this.shoot(2.35, 30, 0.32, 3, 0.75);
    this.setCooldown('secondary', 1.65);
    this.context.effects.slash(this.context.player.position.clone().add(new THREE.Vector3(0, 1.4, 0)).addScaledVector(this.forward(), 1), this.forward(), 0x9ee6ff, 2.2, 0.12);
    return true;
  }
  shift() {
    if (!this.ready('shift')) return false;
    const player = this.context.player;
    player.dashDirection.copy(this.forward().multiplyScalar(-1));
    player.dashTimer = 0.29;
    player.actionLock = 0.2;
    player.invulnerable = 0.2;
    const origin = player.position.clone().add(new THREE.Vector3(0, 1.4, 0));
    this.context.projectileSystem.spawn({ position: origin, direction: this.forward(), speed: 24, damage: this.damage(0.7), radius: 0.2, life: 1.8, color: 0xbceaff, owner: 'player', shape: 'arrow' });
    this.context.effects.ring(player.position, 0x92dfff, 1.2, 0.18);
    this.context.audio.ability();
    this.setCooldown('shift', 2);
    return true;
  }
  skill() {
    if (!this.ready('skill')) return false;
    const center = this.context.player.position.clone().addScaledVector(this.forward(), 7.5);
    this.context.effects.telegraph(center, 5.2, 0.45, 0x76ccff);
    this.context.schedule(0.42, () => {
      this.context.enemySystem.damageArea(center, 5.2, this.damage(1.7));
      this.context.effects.ring(center, 0x9be5ff, 5.1, 0.42);
      this.context.effects.burst(center.clone().add(new THREE.Vector3(0, 2, 0)), 0xa8eaff, 22, 0.8);
    }, 'bowRain');
    this.context.audio.ability();
    this.setCooldown('skill', 6.8);
    return true;
  }
  ultimate() {
    if (!this.ready('ultimate')) return false;
    const target = this.context.enemySystem.nearestInFront(this.context.player.position, this.forward(), 24, 0.5);
    if (!target) return false;
    target.markedTimer = 9;
    this.context.effects.pulse(target.position.clone().add(new THREE.Vector3(0, 2.2, 0)), 0xffd85a, 2.2, 0.45);
    this.context.eventBus.emit('combattext', `Метка: ${target.archetype.name}`);
    this.context.audio.ability();
    this.setCooldown('ultimate', 14);
    return true;
  }
}
