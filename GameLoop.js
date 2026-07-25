import * as THREE from '../../../vendor/three.js';
import { WeaponClass } from '../WeaponClass.js';

export class StaffClass extends WeaponClass {
  primary() {
    if (!this.ready('primary') || this.context.player.mana < 4) return false;
    const player = this.context.player;
    player.mana -= 4;
    const origin = player.position.clone().add(new THREE.Vector3(0, 1.55, 0)).addScaledVector(this.forward(), 0.75);
    this.context.projectileSystem.spawn({ position: origin, direction: this.forward(), speed: 18, damage: this.damage(1), radius: 0.32, life: 2.2, color: 0x7ef1ff, owner: 'player', area: 1.2 });
    player.rig.triggerAttack(0.25, 1);
    this.context.audio.attack();
    this.setCooldown('primary', this.config.attackSpeed);
    return true;
  }
  secondary() {
    if (!this.ready('secondary') || this.context.player.mana < 18) return false;
    const player = this.context.player;
    player.mana -= 18;
    const origin = player.position.clone().add(new THREE.Vector3(0, 1.55, 0)).addScaledVector(this.forward(), 0.75);
    this.context.projectileSystem.spawn({ position: origin, direction: this.forward(), speed: 15, damage: this.damage(2.15), radius: 0.52, life: 2.5, color: 0xc289ff, owner: 'player', area: 3.4 });
    player.rig.triggerAttack(0.42, -1);
    this.context.audio.ability();
    this.setCooldown('secondary', 1.75);
    return true;
  }
  shift(direction) {
    if (!this.ready('shift') || this.context.player.mana < 10) return false;
    const player = this.context.player;
    player.mana -= 10;
    const blink = direction.lengthSq() ? direction : this.forward();
    const start = player.position.clone();
    player.position.copy(this.safeDestination(blink, 5.4));
    player.invulnerable = 0.18;
    if (this.rarityTier() > 0) {
      const blast = this.damage(this.rarityTier() === 2 ? 1.0 : 0.6);
      this.context.enemySystem.damageArea(start, 2.8, blast);
      this.context.enemySystem.damageArea(player.position, 2.8, blast);
    }
    this.context.effects.pulse(start.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x76edff, 1.6, 0.3);
    this.context.effects.pulse(player.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xc28aff, 1.6, 0.3);
    this.context.audio.ability();
    this.setCooldown('shift', 2.5);
    return true;
  }
  skill() {
    if (!this.ready('skill') || this.context.player.mana < 24) return false;
    const player = this.context.player;
    player.mana -= 24;
    const center = player.position.clone().addScaledVector(this.forward(), 5.6);
    this.context.enemySystem.damageArea(center, 4.8, this.damage(1.8));
    this.context.effects.ring(center, 0xa681ff, 4.7, 0.48);
    this.context.effects.burst(center.clone().add(new THREE.Vector3(0, 0.7, 0)), 0x7ff4ff, 20, 0.8);
    this.context.audio.ability();
    this.setCooldown('skill', 6.4);
    return true;
  }
  ultimate() {
    if (!this.ready('ultimate')) return false;
    const player = this.context.player;
    player.superTimer = 7;
    player.mana = 100;
    this.context.effects.pulse(player.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xb58cff, 4.5, 0.6);
    this.context.eventBus.emit('combattext', 'Магическая перегрузка');
    this.context.audio.ability();
    this.setCooldown('ultimate', 16);
    return true;
  }
}
