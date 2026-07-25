import { SwordClass } from './classes/SwordClass.js';
import { GreatSwordClass } from './classes/GreatSwordClass.js';
import { BowClass } from './classes/BowClass.js';
import { StaffClass } from './classes/StaffClass.js';
import { weaponClassById } from '../config/weapons.js';

export class CombatSystem {
  constructor(context, inventory, input, eventBus) {
    this.context = context;
    this.inventory = inventory;
    this.input = input;
    this.eventBus = eventBus;
    this.controllers = {
      sword: new SwordClass(context, weaponClassById.sword),
      greatsword: new GreatSwordClass(context, weaponClassById.greatsword),
      bow: new BowClass(context, weaponClassById.bow),
      staff: new StaffClass(context, weaponClassById.staff),
    };
    this.active = this.controllers.sword;
    this.bindEvents();
  }
  bindEvents() {
    this.eventBus.on('itemequipped', item => this.setClass(item.classId));
  }
  setClass(classId) {
    this.active = this.controllers[classId] || this.controllers.sword;
    this.context.player.blocking = false;
    this.eventBus.emit('classchange', { classId, config: this.active.config });
  }
  getDamage() {
    const item = this.inventory.getEquipped();
    const base = item?.damage || this.active.config.baseDamage;
    const superMultiplier = this.context.player.superTimer > 0 ? 1.35 : 1;
    return base * superMultiplier * this.context.adRewards.getDamageMultiplier();
  }
  faceAim() {
    const direction = this.context.cameraRig.forward.clone().setY(0);
    if (direction.lengthSq() < 0.001) return;
    direction.normalize();
    this.context.player.facingDirection.copy(direction);
    this.context.player.root.rotation.y = Math.atan2(direction.x, direction.z);
  }
  perform(action, movementDirection) {
    this.faceAim();
    if (action === 'primary') return this.active.primary();
    if (action === 'secondary') return this.active.secondary();
    if (action === 'shift') return this.active.shift(movementDirection);
    if (action === 'skill') return this.active.skill();
    if (action === 'ultimate') return this.active.ultimate();
    return false;
  }
  update(delta, movementDirection) {
    Object.values(this.controllers).forEach(controller => controller.update(delta));
    if (this.input.isMouseDown(0)) this.perform('primary', movementDirection);
    if (this.input.isMouseDown(2)) this.perform('secondary', movementDirection);
    if (this.input.wasPressed('shift')) this.perform('shift', movementDirection);
    if (this.input.wasPressed('q')) this.perform('skill', movementDirection);
    if (this.input.wasPressed('e')) this.perform('ultimate', movementDirection);
  }
  trigger(action, movementDirection) { return this.perform(action, movementDirection); }
  getUiState() { return { config: this.active.config, cooldowns: this.active.getCooldowns() }; }
}
