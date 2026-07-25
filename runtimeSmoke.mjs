import * as THREE from '../vendor/three.js';
import { gameConfig } from '../game/config/gameConfig.js';

export class CameraRig {
  constructor(camera, input, collisionWorld = null) {
    this.camera = camera;
    this.input = input;
    this.collisionWorld = collisionWorld;
    this.yaw = Math.PI;
    this.pitch = 0.31;
    this.distance = gameConfig.cameraDistance;
    this.target = new THREE.Vector3();
    this.forward = new THREE.Vector3(0, 0, -1);
    this.right = new THREE.Vector3(1, 0, 0);
    this.desired = new THREE.Vector3();
    this.clipped = new THREE.Vector3();
  }

  update(targetPosition, delta) {
    const look = this.input.consumeLook();
    this.yaw -= look.x * 0.00255;
    this.pitch = THREE.MathUtils.clamp(this.pitch - look.y * 0.0019, -0.12, 0.78);
    if (look.zoom) this.distance = THREE.MathUtils.clamp(this.distance + look.zoom * 0.8, 6.5, 15.5);
    this.forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)).normalize();
    this.right.set(this.forward.z, 0, -this.forward.x);
    this.target.copy(targetPosition).add(new THREE.Vector3(0, 1.75, 0));
    this.desired.copy(this.target).addScaledVector(this.forward, -this.distance);
    this.desired.y += gameConfig.cameraHeight + this.pitch * 4.2;
    this.clipped.copy(this.clipAgainstWorld(this.target, this.desired));
    const blend = 1 - Math.pow(0.00004, delta);
    this.camera.position.lerp(this.clipped, blend);
    this.camera.lookAt(this.target);
  }

  clipAgainstWorld(from, desired) {
    if (!this.collisionWorld?.lineBlocked(from, desired)) return desired;
    const direction = desired.clone().sub(from);
    let low = 0.08;
    let high = 1;
    for (let index = 0; index < 8; index++) {
      const middle = (low + high) / 2;
      const candidate = from.clone().addScaledVector(direction, middle);
      if (this.collisionWorld.lineBlocked(from, candidate)) high = middle;
      else low = middle;
    }
    return from.clone().addScaledVector(direction, Math.max(0.12, low - 0.03));
  }

  movementVector(x, y) {
    const vector = this.forward.clone().multiplyScalar(y).addScaledVector(this.right, x).setY(0);
    if (vector.lengthSq() > 1) vector.normalize();
    return vector;
  }
}
