import * as THREE from '../../vendor/three.js';

export class WeaponClass {
  constructor(context, config) {
    this.context = context;
    this.config = config;
    this.cooldowns = { primary: 0, secondary: 0, shift: 0, skill: 0, ultimate: 0 };
    this.attackSide = 1;
  }
  update(delta) { for (const key of Object.keys(this.cooldowns)) this.cooldowns[key] = Math.max(0, this.cooldowns[key] - delta); }
  ready(key) { return this.cooldowns[key] <= 0 && !this.context.player.dead; }
  setCooldown(key, seconds) {
    const speedMultiplier = (key === 'primary' || key === 'secondary') ? (this.context.getAttackSpeedMultiplier?.() || 1) : 1;
    this.cooldowns[key] = seconds / speedMultiplier;
  }
  rarityId() { return this.context.getEquippedItem?.()?.rarityId || 'common'; }
  rarityTier() { const id = this.rarityId(); return id === 'diamond' ? 2 : id === 'golden' ? 1 : 0; }
  damage(multiplier = 1) { return this.context.getDamage() * multiplier; }
  forward() { return this.context.cameraRig.forward.clone().normalize(); }
  playerPosition(height = 0) { const position = this.context.player.position.clone(); position.y += height; return position; }
  safeDestination(direction, distance) {
    const player = this.context.player;
    const start = player.position.clone();
    const target = start.clone().addScaledVector(direction.clone().normalize(), distance);
    this.context.zoneManager?.clamp(target);
    const liftedStart = start.clone().add(new THREE.Vector3(0, 0.8, 0));
    const liftedTarget = target.clone().add(new THREE.Vector3(0, 0.8, 0));
    if (this.context.collisionWorld?.lineBlocked(liftedStart, liftedTarget)) {
      let low = 0; let high = 1;
      for (let index = 0; index < 8; index++) {
        const mid = (low + high) / 2;
        const candidate = start.clone().lerp(target, mid);
        if (this.context.collisionWorld.lineBlocked(liftedStart, candidate.clone().add(new THREE.Vector3(0, 0.8, 0)))) high = mid; else low = mid;
      }
      target.copy(start.clone().lerp(target, Math.max(0, low - 0.04)));
    }
    return this.context.collisionWorld?.resolveCircle(target, player.radius, start) || target;
  }
  primary() {}
  secondary() {}
  shift() {}
  skill() {}
  ultimate() {}
  getCooldowns() { return { ...this.cooldowns }; }
}
