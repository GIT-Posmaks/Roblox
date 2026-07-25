import * as THREE from '../../vendor/three.js';
import { Projectile } from '../entities/Projectile.js';

export class ProjectileSystem {
  constructor(scene, factory, effects, eventBus) {
    this.scene = scene;
    this.factory = factory;
    this.effects = effects;
    this.eventBus = eventBus;
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.projectiles = [];
    this.enemySystem = null;
  }
  setEnemySystem(enemySystem) { this.enemySystem = enemySystem; }
  spawn({ position, direction, speed, damage, radius = 0.25, life = 2, color = 0xffffff, owner = 'player', pierce = 0, area = 0, shape = 'cube' }) {
    let mesh;
    if (shape === 'arrow') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.9), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.18 }));
    } else if (shape === 'wave') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 0.45), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.32 }));
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(radius * 2, radius * 2, radius * 2), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45 }));
    }
    mesh.castShadow = true;
    mesh.lookAt(position.clone().add(direction));
    this.root.add(mesh);
    const projectile = new Projectile(mesh, position, direction.clone().normalize().multiplyScalar(speed), damage, radius, life, owner, { pierce, area });
    this.projectiles.push(projectile);
    return projectile;
  }
  update(delta) {
    if (!this.enemySystem) return;
    for (let index = this.projectiles.length - 1; index >= 0; index--) {
      const projectile = this.projectiles[index];
      projectile.update(delta);
      let remove = projectile.life <= 0;
      if (!remove && projectile.owner === 'player') {
        for (const enemy of this.enemySystem.enemies) {
          if (enemy.dead || projectile.hit.has(enemy)) continue;
          if (enemy.position.distanceTo(projectile.position) <= enemy.radius + projectile.radius) {
            projectile.hit.add(enemy);
            this.enemySystem.damageEnemy(enemy, projectile.damage, projectile.position);
            if (projectile.area > 0) this.enemySystem.damageArea(projectile.position, projectile.area, projectile.damage * 0.45, enemy);
            this.effects.pulse(projectile.position, projectile.mesh.material.color.getHex(), projectile.area > 0 ? projectile.area * 0.45 : 1.2, 0.14);
            if (projectile.pierce > 0) projectile.pierce -= 1; else { remove = true; break; }
          }
        }
      }
      if (remove) {
        this.root.remove(projectile.mesh);
        projectile.mesh.geometry?.dispose?.();
        projectile.mesh.material?.dispose?.();
        this.projectiles.splice(index, 1);
      }
    }
  }
  clear() {
    this.projectiles.forEach(projectile => {
      this.root.remove(projectile.mesh);
      projectile.mesh.geometry?.dispose?.();
      projectile.mesh.material?.dispose?.();
    });
    this.projectiles.length = 0;
  }
}
