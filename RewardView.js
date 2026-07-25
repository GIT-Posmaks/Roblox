import * as THREE from '../../vendor/three.js';

export class EffectsSystem {
  constructor(scene, eventBus) {
    this.scene = scene;
    this.eventBus = eventBus;
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.effects = [];
  }
  pulse(position, color = 0xffffff, radius = 2, duration = 0.3) {
    const geometry = new THREE.SphereGeometry(0.25, 14, 10);
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    this.root.add(mesh);
    this.effects.push({ type: 'pulse', mesh, duration, time: duration, radius });
    return mesh;
  }
  ring(position, color = 0xffffff, radius = 3, duration = 0.45) {
    const geometry = new THREE.RingGeometry(0.75, 1, 42);
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.copy(position).add(new THREE.Vector3(0, 0.05, 0));
    this.root.add(mesh);
    this.effects.push({ type: 'ring', mesh, duration, time: duration, radius });
    return mesh;
  }
  slash(position, direction, color = 0xdff7ff, size = 2.5, duration = 0.16) {
    const geometry = new THREE.PlaneGeometry(size, size * 0.22);
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    mesh.rotation.y = Math.atan2(direction.x, direction.z);
    mesh.rotation.x = -0.25;
    this.root.add(mesh);
    this.effects.push({ type: 'slash', mesh, duration, time: duration, radius: 1 });
  }
  burst(position, color = 0xffffff, count = 12, scale = 1) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }));
      mesh.position.copy(position);
      this.root.add(mesh);
      const angle = Math.random() * Math.PI * 2;
      const speed = (2 + Math.random() * 4) * scale;
      const velocity = new THREE.Vector3(Math.cos(angle) * speed, 2 + Math.random() * 4, Math.sin(angle) * speed);
      this.effects.push({ type: 'particle', mesh, duration: 0.65, time: 0.65, velocity });
    }
  }
  telegraph(position, radius, duration, color = 0xff5a4d) {
    const geometry = new THREE.RingGeometry(radius * 0.84, radius, 48);
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.copy(position).add(new THREE.Vector3(0, 0.08, 0));
    this.root.add(mesh);
    this.effects.push({ type: 'telegraph', mesh, duration, time: duration, radius });
    return mesh;
  }
  damageNumber(position, amount, critical = false) { this.eventBus.emit('damagenumber', { position: position.clone(), amount, critical }); }
  update(delta) {
    for (let index = this.effects.length - 1; index >= 0; index--) {
      const effect = this.effects[index];
      effect.time -= delta;
      const progress = 1 - effect.time / effect.duration;
      if (effect.type === 'pulse') {
        effect.mesh.scale.setScalar(1 + progress * effect.radius * 2.2);
        effect.mesh.material.opacity = (1 - progress) * 0.55;
      } else if (effect.type === 'ring') {
        effect.mesh.scale.setScalar(1 + progress * effect.radius);
        effect.mesh.material.opacity = (1 - progress) * 0.75;
      } else if (effect.type === 'slash') {
        effect.mesh.scale.x = 1 + progress * 0.8;
        effect.mesh.material.opacity = 1 - progress;
      } else if (effect.type === 'particle') {
        effect.velocity.y -= delta * 9;
        effect.mesh.position.addScaledVector(effect.velocity, delta);
        effect.mesh.rotation.x += delta * 8;
        effect.mesh.rotation.y += delta * 9;
        effect.mesh.material.opacity = Math.max(0, 1 - progress);
      } else if (effect.type === 'telegraph') {
        effect.mesh.material.opacity = 0.25 + Math.sin(progress * Math.PI * 10) * 0.18 + progress * 0.28;
      }
      if (effect.time <= 0) {
        this.root.remove(effect.mesh);
        effect.mesh.geometry?.dispose?.();
        effect.mesh.material?.dispose?.();
        this.effects.splice(index, 1);
      }
    }
  }
}
