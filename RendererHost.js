import * as THREE from '../../../vendor/three.js';
import { WeaponClass } from '../WeaponClass.js';

export class GreatSwordClass extends WeaponClass {
  primary() {
    if (!this.ready('primary') || this.context.player.blocking) return false;
    const player = this.context.player;
    this.attackSide *= -1;
    player.rig.triggerAttack(0.48, this.attackSide);
    this.context.enemySystem.damageCone(player.position, this.forward(), 4.2, 0.38, this.damage(1.12), 0.05);
    this.context.effects.slash(player.position.clone().add(new THREE.Vector3(0, 1.3, 0)).addScaledVector(this.forward(), 1.5), this.forward(), 0xd7e1eb, 3.7, 0.2);
    this.context.audio.attack();
    this.setCooldown('primary', this.config.attackSpeed);
    return true;
  }
  secondary() {
    if (!this.ready('secondary') || this.context.player.blocking) return false;
    const player = this.context.player;
    player.actionLock = 0.5;
    player.rig.triggerAttack(0.62, 1);
    this.context.enemySystem.damageCone(player.position, this.forward(), 5.4, 0.25, this.damage(2.45), 0.08);
    this.context.effects.ring(player.position.clone().addScaledVector(this.forward(), 2.2), 0xc8d2dc, 3.2, 0.32);
    this.context.audio.ability();
    this.setCooldown('secondary', 2.2);
    return true;
  }
  shift() {
    const player = this.context.player;
    if (player.blocking) {
      player.blocking = false;
      this.setCooldown('shift', 0.25);
      this.context.eventBus.emit('combattext', 'Щит убран');
      return true;
    }
    if (!this.ready('shift') || player.blockEnergy < 12) return false;
    player.blocking = true;
    this.context.effects.ring(player.position, 0x9ddcff, 1.3, 0.2);
    this.context.audio.playTone({ frequency: 190, duration: 0.16, type: 'square', volume: 0.13, slide: -45 });
    this.context.eventBus.emit('combattext', 'Абсолютный блок');
    return true;
  }
  skill() {
    if (!this.ready('skill') || this.context.player.blocking) return false;
    const origin = this.context.player.position.clone().add(new THREE.Vector3(0, 0.7, 0)).addScaledVector(this.forward(), 1.1);
    this.context.projectileSystem.spawn({ position: origin, direction: this.forward(), speed: 15, damage: this.damage(1.85), radius: 0.75, life: 1.15, color: 0xd1dce8, owner: 'player', pierce: 5, area: 0.4, shape: 'wave' });
    this.context.effects.ring(this.context.player.position, 0xd6e1ea, 2, 0.22);
    this.context.audio.ability();
    this.setCooldown('skill', 6.5);
    return true;
  }
  ultimate() {
    if (!this.ready('ultimate')) return false;
    const player = this.context.player;
    player.superTimer = 7;
    player.blockEnergy = 100;
    player.heal(player.maxHealth * 0.18);
    this.context.effects.pulse(player.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xffc96b, 4.2, 0.55);
    this.context.audio.ability();
    this.context.eventBus.emit('combattext', 'Несокрушимость');
    this.setCooldown('ultimate', 16);
    return true;
  }
}
