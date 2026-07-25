import * as THREE from '../../vendor/three.js';

export class WeaponVisualFactory {
  constructor(factory) { this.factory = factory; }
  create(classId, rarity, level = 1) {
    const root = new THREE.Group();
    const size = 0.17;
    const rarityColor = new THREE.Color(rarity.color).getHex();
    const metal = rarity.id === 'common' ? 0xd6e2ec : rarityColor;
    const glow = rarity.glow || 0;
    const options = glow ? { emissive: glow, emissiveIntensity: rarity.id === 'diamond' ? 0.75 : 0.35, metalness: 0.35, roughness: 0.38 } : { metalness: 0.28, roughness: 0.42 };
    if (classId === 'sword') {
      this.factory.voxelBox(root, 1, 7, 1, size, metal, new THREE.Vector3(0, 0.25, 0), options);
      this.factory.voxelBox(root, 4, 1, 1, size, 0x526475, new THREE.Vector3(0, -0.25, 0));
      this.factory.voxelBox(root, 1, 3, 1, size, 0x6b4527, new THREE.Vector3(0, -0.65, 0));
    } else if (classId === 'greatsword') {
      this.factory.voxelBox(root, 2, 9, 1, size, metal, new THREE.Vector3(0, 0.4, 0), options);
      this.factory.voxelBox(root, 5, 1, 1, size, 0x4f5c68, new THREE.Vector3(0, -0.18, 0));
      this.factory.voxelBox(root, 1, 4, 1, size, 0x5b3a24, new THREE.Vector3(0, -0.82, 0));
    } else if (classId === 'bow') {
      const wood = rarity.id === 'common' ? 0x916035 : rarityColor;
      this.factory.voxelBox(root, 1, 7, 1, size, wood, new THREE.Vector3(-0.12, 0, 0), options);
      this.factory.voxelBox(root, 1, 1, 4, size, 0x634020, new THREE.Vector3(0, 0.65, 0));
      this.factory.voxelBox(root, 1, 1, 4, size, 0x634020, new THREE.Vector3(0, -0.65, 0));
      this.factory.voxelBox(root, 1, 7, 1, size * 0.25, 0xe7e9ea, new THREE.Vector3(0.25, 0, 0));
    } else if (classId === 'staff') {
      this.factory.voxelBox(root, 1, 8, 1, size, 0x63452b, new THREE.Vector3(0, 0, 0));
      this.factory.voxelBox(root, 3, 3, 3, size, metal, new THREE.Vector3(0, 0.95, 0), options);
      this.factory.voxel(root, 0, 1.32, 0, size * 0.8, 0xffffff, { emissive: rarityColor, emissiveIntensity: 1 });
    } else if (classId === 'club') {
      this.factory.voxelBox(root, 2, 6, 2, size, 0x6c4528);
    } else if (classId === 'axe') {
      this.factory.voxelBox(root, 1, 6, 1, size, 0x6d482b);
      this.factory.voxelBox(root, 4, 3, 1, size, 0x858e96, new THREE.Vector3(0.28, 0.5, 0));
    } else if (classId === 'spear') {
      this.factory.voxelBox(root, 1, 9, 1, size, 0x6b4526);
      this.factory.voxelBox(root, 2, 3, 1, size, 0xb7c7d3, new THREE.Vector3(0, 0.9, 0));
    } else if (classId === 'pickaxe') {
      this.factory.voxelBox(root, 1, 7, 1, size, 0x6a4529);
      this.factory.voxelBox(root, 5, 1, 1, size, 0xa3abb0, new THREE.Vector3(0, 0.65, 0));
    }
    root.rotation.z = -0.18;
    root.position.set(0.08, -0.12, 0.08);
    root.scale.multiplyScalar(1 + Math.min(0.18, (level - 1) * 0.025));
    return root;
  }
}
