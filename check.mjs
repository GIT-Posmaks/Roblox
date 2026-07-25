import * as THREE from '../../vendor/three.js';

export class VoxelFactory {
  constructor() {
    this.boxGeometry = new THREE.BoxGeometry(1, 1, 1);
    this.materialCache = new Map();
  }
  material(color, options = {}) {
    const key = [color, options.emissive || 0, options.emissiveIntensity || 0, options.opacity ?? 1, options.roughness ?? 0.72, options.metalness ?? 0.04].join('-');
    if (!this.materialCache.has(key)) {
      const material = new THREE.MeshStandardMaterial({
        color,
        roughness: options.roughness ?? 0.72,
        metalness: options.metalness ?? 0.04,
        emissive: options.emissive || 0,
        emissiveIntensity: options.emissiveIntensity || 0,
        transparent: (options.opacity ?? 1) < 1,
        opacity: options.opacity ?? 1,
      });
      this.materialCache.set(key, material);
    }
    return this.materialCache.get(key);
  }
  mesh(color, scale, options = {}) {
    const mesh = new THREE.Mesh(this.boxGeometry, this.material(color, options));
    if (typeof scale === 'number') mesh.scale.setScalar(scale);
    else mesh.scale.copy(scale);
    mesh.castShadow = options.castShadow !== false;
    mesh.receiveShadow = options.receiveShadow !== false;
    return mesh;
  }
  block(parent, position, scale, color, options = {}) {
    const mesh = this.mesh(color, scale, options);
    mesh.position.copy(position);
    parent.add(mesh);
    return mesh;
  }
  voxel(parent, x, y, z, size, color, options = {}) {
    return this.block(parent, new THREE.Vector3(x, y, z), new THREE.Vector3(size, size, size), color, options);
  }
  voxelBox(parent, width, height, depth, size, color, offset = new THREE.Vector3(), options = {}) {
    const group = new THREE.Group();
    const positions = [];
    const startX = -((width - 1) * size) / 2;
    const startZ = -((depth - 1) * size) / 2;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        for (let z = 0; z < depth; z++) {
          const surface = x === 0 || x === width - 1 || y === 0 || y === height - 1 || z === 0 || z === depth - 1;
          if (surface) positions.push(new THREE.Vector3(startX + x * size, y * size, startZ + z * size));
        }
      }
    }
    const mesh = new THREE.InstancedMesh(this.boxGeometry, this.material(color, options), positions.length);
    const matrix = new THREE.Matrix4();
    const scale = new THREE.Vector3(size * 0.93, size * 0.93, size * 0.93);
    const quaternion = new THREE.Quaternion();
    positions.forEach((position, index) => { matrix.compose(position, quaternion, scale); mesh.setMatrixAt(index, matrix); });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = options.castShadow !== false;
    mesh.receiveShadow = options.receiveShadow !== false;
    group.add(mesh);
    group.position.copy(offset);
    parent.add(group);
    return group;
  }
  worldBox(parent, x, y, z, width, height, depth, color, options = {}) {
    return this.block(parent, new THREE.Vector3(x, y, z), new THREE.Vector3(width, height, depth), color, options);
  }
}
