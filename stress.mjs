import * as THREE from '../../vendor/three.js';

export class CreatureRig {
  constructor(factory, style = {}) {
    this.factory = factory;
    this.style = style;
    this.root = new THREE.Group();
    this.visualRoot = new THREE.Group();
    this.root.add(this.visualRoot);
    this.floatOffset = 0;
    this.phase = Math.random() * Math.PI * 2;
    this.attackTimer = 0;
    this.hurtTimer = 0;
    this.deadTimer = 0;
    this.build();
  }
  build() {
    const scale = this.style.scale || 1;
    const unit = 0.23 * scale;
    const fur = this.style.outfit || 0xb8ddea;
    const dark = this.style.pants || 0x6b91a8;
    const pale = this.style.skin || 0xf2fbff;
    this.body = new THREE.Group();
    this.body.position.set(0, 0.82 * scale, 0);
    this.visualRoot.add(this.body);
    this.factory.voxelBox(this.body, 4, 3, 7, unit, fur);
    this.factory.voxelBox(this.body, 3, 2, 2, unit, pale, new THREE.Vector3(0, unit * 0.45, unit * 3.65));

    this.head = new THREE.Group();
    this.head.position.set(0, 1.15 * scale, 0.92 * scale);
    this.visualRoot.add(this.head);
    this.factory.voxelBox(this.head, 4, 4, 4, unit, fur);
    this.factory.voxelBox(this.head, 3, 2, 3, unit, pale, new THREE.Vector3(0, -unit * 0.2, unit * 2.1));
    this.factory.voxel(this.head, -unit * 0.72, unit * 1.15, unit * 2.25, unit * 0.48, 0x102438, { emissive: 0x1f668e, emissiveIntensity: 0.45 });
    this.factory.voxel(this.head, unit * 0.72, unit * 1.15, unit * 2.25, unit * 0.48, 0x102438, { emissive: 0x1f668e, emissiveIntensity: 0.45 });
    this.factory.voxel(this.head, 0, -unit * 0.1, unit * 2.75, unit * 0.55, 0x243241);
    this.factory.voxel(this.head, -unit * 1.25, unit * 3.0, 0, unit * 0.9, dark);
    this.factory.voxel(this.head, unit * 1.25, unit * 3.0, 0, unit * 0.9, dark);

    this.legs = [];
    const legPositions = [[-0.34,0.43], [0.34,0.43], [-0.34,-0.43], [0.34,-0.43]];
    legPositions.forEach(([x,z], index) => {
      const leg = new THREE.Group();
      leg.position.set(x * scale, 0.62 * scale, z * scale);
      this.visualRoot.add(leg);
      this.factory.voxelBox(leg, 2, 4, 2, unit, index < 2 ? fur : dark);
      this.factory.voxelBox(leg, 2, 1, 3, unit, 0x425467, new THREE.Vector3(0, -unit * 0.25, unit * 0.35));
      this.legs.push(leg);
    });

    this.tail = new THREE.Group();
    this.tail.position.set(0, 1.05 * scale, -0.95 * scale);
    this.visualRoot.add(this.tail);
    const tailMesh = this.factory.voxelBox(this.tail, 2, 2, 5, unit, dark, new THREE.Vector3(0, 0, -unit * 1.5));
    tailMesh.rotation.x = -0.35;
  }
  setWeapon() {}
  triggerAttack(duration = 0.32) { this.attackTimer = duration; }
  triggerHurt() { this.hurtTimer = 0.22; }
  triggerRoll() {}
  setFloatingOffset(value = 0) { this.floatOffset = value; }
  update(delta, moveAmount = 0, blockAmount = 0, dead = false) {
    this.phase += delta * (6.5 + moveAmount * 4);
    this.attackTimer = Math.max(0, this.attackTimer - delta);
    this.hurtTimer = Math.max(0, this.hurtTimer - delta);
    const stride = Math.sin(this.phase) * moveAmount * 0.7;
    this.legs[0].rotation.x = stride;
    this.legs[1].rotation.x = -stride;
    this.legs[2].rotation.x = -stride;
    this.legs[3].rotation.x = stride;
    this.visualRoot.position.y = this.floatOffset + Math.abs(Math.sin(this.phase * 2)) * moveAmount * 0.045;
    this.tail.rotation.y = Math.sin(this.phase * 0.65) * 0.32;
    if (this.attackTimer > 0) {
      const progress = 1 - this.attackTimer / 0.32;
      this.head.rotation.x = -Math.sin(progress * Math.PI) * 0.5;
      this.body.rotation.x = Math.sin(progress * Math.PI) * 0.16;
    } else {
      this.head.rotation.x *= 0.75;
      this.body.rotation.x *= 0.75;
    }
    if (this.hurtTimer > 0) this.head.rotation.z = Math.sin(this.hurtTimer * 55) * 0.1;
    else this.head.rotation.z *= 0.7;
    if (dead) {
      this.deadTimer += delta;
      this.visualRoot.rotation.z = Math.min(Math.PI / 2, this.deadTimer * 3.8);
    } else {
      this.deadTimer = 0;
      this.visualRoot.rotation.z *= 0.75;
    }
  }
}
