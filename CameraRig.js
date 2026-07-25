import * as THREE from '../../../vendor/three.js';
import { WeaponClass } from '../WeaponClass.js';

export class SwordClass extends WeaponClass {
  primary() {
    if (!this.ready('primary') || this.context.player.blocking) return false;
    const player = this.context.player;
    player.combo = (player.combo % 3) + 1;
    player.comboTimer = 0.8;
    player.tempo = Math.min(100, player.tempo + 14);
    this.attackSide *= -1;
    player.rig.triggerAttack(0.26, this.attackSide);
    const multiplier = player.combo === 3 ? 1.35 : 1;
    const hits = this.context.enemySystem.damageCone(player.position, this.forward(), 3.2, 0.55, this.damage(multiplier), 0.06 + player.tempo / 900);
    this.context.effects.slash(player.position.clone().add(new THREE.Vector3(0, 1.3, 0)).addScaledVector(this.forward(), 1.25), this.forward(), 0xe3f8ff, player.combo === 3 ? 3.2 : 2.4);
    this.context.audio.attack();
    this.setCooldown('primary', Math.max(0.2, this.config.attackSpeed - player.tempo / 1000));
    if (hits && player.combo === 3 && this.rarityTier() > 0) {
      const echoDamage = this.damage(this.rarityTier() === 2 ? 0.65 : 0.38);
      this.context.enemySystem.damageArea(player.position.clone().addScaledVector(this.forward(), 2.1), 2.8, echoDamage);
      this.context.effects.ring(player.position.clone().addScaledVector(this.forward(), 2.1), this.rarityTier() === 2 ? 0x83f6ff : 0xffd75b, 2.7, 0.2);
    }
    if (hits) this.context.eventBus.emit('combattext', `Комбо ${player.combo}`);
    return true;
  }
  secondary() {
    if (!this.ready('secondary') || this.context.player.blocking) return false;
    const player = this.context.player;
    player.actionLock = 0.26;
    player.dashTimer = 0.22;
    player.dashDirection.copy(this.forward());
    player.invulnerable = Math.max(player.invulnerable, 0.12);
    player.rig.triggerAttack(0.38, 1);
    this.context.enemySystem.damageCone(player.position, this.forward(), 4.8, 0.72, this.damage(2.05), 0.12);
    this.context.effects.slash(player.position.clone().add(new THREE.Vector3(0, 1.2, 0)).addScaledVector(this.forward(), 1.8), this.forward(), 0xcff6ff, 4.1, 0.2);
    this.context.audio.ability();
    this.setCooldown('secondary', 1.55);
    return true;
  }
  shift(direction) {
    if (!this.ready('shift')) return false;
    const player = this.context.player;
    const dash = direction.lengthSq() ? direction : this.forward().multiplyScalar(-1);
    player.dashDirection.copy(dash.normalize());
    player.dashTimer = 0.34;
    player.actionLock = 0.3;
    player.invulnerable = 0.28;
    player.rig.triggerRoll(0.42);
    this.context.effects.ring(player.position, 0x8fe8ff, 1.3, 0.18);
    this.context.audio.ability();
    this.setCooldown('shift', this.rarityTier() === 2 ? 1.05 : 1.45);
    return true;
  }
  skill() {
    if (!this.ready('skill')) return false;
    const player = this.context.player;
    this.context.enemySystem.damageArea(player.position, 4.7, this.damage(1.65));
    this.context.effects.ring(player.position, 0xcdf7ff, 4.5, 0.34);
    this.context.effects.burst(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xaeefff, 18, 0.8);
    player.rig.triggerAttack(0.52, -1);
    this.context.audio.ability();
    this.setCooldown('skill', 6);
    return true;
  }
  ultimate() {
    if (!this.ready('ultimate')) return false;
    const player = this.context.player;
    const target = this.context.enemySystem.nearestInFront(player.position, this.forward(), 11, -0.2);
    const center = target ? target.position : player.position.clone().addScaledVector(this.forward(), 3);
    this.context.enemySystem.damageArea(center, 5.2, this.damage(3.15));
    player.position.lerp(center.clone().addScaledVector(this.forward(), -1.4), 0.72);
    player.invulnerable = 0.55;
    for (let i = 0; i < 5; i++) this.context.effects.slash(center.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 1 + Math.random() * 1.8, (Math.random() - 0.5) * 2)), this.forward(), 0xffffff, 3.8, 0.28);
    this.context.audio.ability();
    this.setCooldown('ultimate', 14);
    return true;
  }
}
