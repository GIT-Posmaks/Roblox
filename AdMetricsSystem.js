import * as THREE from '../../vendor/three.js';

export class DecorFactory {
  constructor(factory, parent) { this.factory = factory; this.parent = parent; }

  tree(x, z, leafColor = 0x5fa955, scale = 1) {
    this.factory.worldBox(this.parent, x, 1.35 * scale, z, 0.7 * scale, 2.7 * scale, 0.7 * scale, 0x67462c);
    this.factory.worldBox(this.parent, x, 3.25 * scale, z, 2.2 * scale, 1.85 * scale, 2.2 * scale, leafColor);
    this.factory.worldBox(this.parent, x + 0.82 * scale, 4.0 * scale, z - 0.35 * scale, 1.35 * scale, 1.35 * scale, 1.35 * scale, this.shade(leafColor, 0.08));
    this.factory.worldBox(this.parent, x - 0.78 * scale, 3.82 * scale, z + 0.48 * scale, 1.55 * scale, 1.4 * scale, 1.55 * scale, this.shade(leafColor, 0.04));
  }

  pine(x, z, leafColor = 0x3f8051, scale = 1, snowy = false) {
    this.factory.worldBox(this.parent, x, 1.5 * scale, z, 0.62 * scale, 3 * scale, 0.62 * scale, 0x60462f);
    const layers = [
      { y: 2.4, w: 3.8 }, { y: 3.35, w: 3.0 }, { y: 4.2, w: 2.2 }, { y: 4.85, w: 1.35 },
    ];
    layers.forEach((layer, index) => {
      this.factory.worldBox(this.parent, x, layer.y * scale, z, layer.w * scale, 0.72 * scale, layer.w * scale, this.shade(leafColor, index * 0.025));
      if (snowy && index < 3) this.factory.worldBox(this.parent, x, (layer.y + 0.42) * scale, z, layer.w * 0.88 * scale, 0.18 * scale, layer.w * 0.88 * scale, 0xf0fbff);
    });
  }

  rock(x, z, color = 0x7f8584, scale = 1) {
    this.factory.worldBox(this.parent, x, 0.68 * scale, z, 1.55 * scale, 1.25 * scale, 1.35 * scale, color);
    this.factory.worldBox(this.parent, x + 0.66 * scale, 1.05 * scale, z - 0.18 * scale, 0.82 * scale, 0.78 * scale, 0.78 * scale, this.shade(color, 0.08));
    this.factory.worldBox(this.parent, x - 0.48 * scale, 0.42 * scale, z + 0.48 * scale, 0.72 * scale, 0.55 * scale, 0.72 * scale, this.shade(color, -0.05));
  }

  grassPatch(x, z, color = 0x4a9a42, scale = 1) {
    const points = [[0,0], [.42,.18], [-.38,.25], [.2,-.42], [-.28,-.36]];
    points.forEach(([dx, dz], index) => {
      this.factory.worldBox(this.parent, x + dx * scale, 0.22 * scale, z + dz * scale, 0.12 * scale, (0.35 + (index % 2) * 0.18) * scale, 0.12 * scale, this.shade(color, index % 2 ? 0.06 : -0.03));
    });
  }

  flowerPatch(x, z, petalColor = 0xffd76d, scale = 1) {
    for (let i = 0; i < 5; i++) {
      const angle = i / 5 * Math.PI * 2;
      const px = x + Math.cos(angle) * 0.42 * scale;
      const pz = z + Math.sin(angle) * 0.42 * scale;
      this.factory.worldBox(this.parent, px, 0.28 * scale, pz, 0.09 * scale, 0.55 * scale, 0.09 * scale, 0x4b9a45);
      this.factory.worldBox(this.parent, px, 0.61 * scale, pz, 0.24 * scale, 0.18 * scale, 0.24 * scale, petalColor);
    }
  }

  fence(x, z, length = 5, alongX = true, color = 0x745034) {
    const count = Math.max(2, Math.floor(length / 2));
    for (let i = 0; i <= count; i++) {
      const t = (i / count - 0.5) * length;
      this.factory.worldBox(this.parent, x + (alongX ? t : 0), 0.85, z + (alongX ? 0 : t), 0.25, 1.7, 0.25, color);
    }
    this.factory.worldBox(this.parent, x, 0.65, z, alongX ? length : 0.22, 0.22, alongX ? 0.22 : length, this.shade(color, 0.05));
    this.factory.worldBox(this.parent, x, 1.15, z, alongX ? length : 0.22, 0.22, alongX ? 0.22 : length, this.shade(color, 0.08));
  }

  ruin(x, z, color = 0x8a8b84, scale = 1) {
    this.factory.worldBox(this.parent, x, 0.35 * scale, z, 3.8 * scale, 0.7 * scale, 2.5 * scale, color);
    this.factory.worldBox(this.parent, x - 1.45 * scale, 1.55 * scale, z, 0.65 * scale, 2.4 * scale, 0.65 * scale, this.shade(color, -0.05));
    this.factory.worldBox(this.parent, x + 1.45 * scale, 1.2 * scale, z, 0.65 * scale, 1.7 * scale, 0.65 * scale, this.shade(color, 0.03));
    this.factory.worldBox(this.parent, x - 0.45 * scale, 2.55 * scale, z, 2.65 * scale, 0.48 * scale, 0.65 * scale, this.shade(color, 0.06));
  }

  mushroom(x, z, capColor = 0xd65770, scale = 1) {
    this.factory.worldBox(this.parent, x, 0.85 * scale, z, 0.48 * scale, 1.7 * scale, 0.48 * scale, 0xe5d3bc);
    this.factory.worldBox(this.parent, x, 2.05 * scale, z, 1.65 * scale, 0.78 * scale, 1.65 * scale, capColor);
    this.factory.worldBox(this.parent, x, 2.52 * scale, z, 0.92 * scale, 0.35 * scale, 0.92 * scale, this.shade(capColor, 0.12));
    this.factory.worldBox(this.parent, x - 0.5 * scale, 2.38 * scale, z + 0.48 * scale, 0.2 * scale, 0.2 * scale, 0.2 * scale, 0xfff2cf, { emissive: 0xffd7a4, emissiveIntensity: 0.25 });
  }

  sporeCluster(x, z, color = 0xb46cff, scale = 1) {
    const options = { emissive: color, emissiveIntensity: 0.45, roughness: 0.35 };
    for (let i = 0; i < 6; i++) {
      const angle = i / 6 * Math.PI * 2;
      const distance = (0.35 + (i % 2) * 0.22) * scale;
      this.factory.worldBox(this.parent, x + Math.cos(angle) * distance, (0.18 + (i % 3) * 0.16) * scale, z + Math.sin(angle) * distance, 0.18 * scale, 0.18 * scale, 0.18 * scale, this.shade(color, (i % 3 - 1) * 0.05), options);
    }
  }

  crystal(x, z, color = 0x7cf2ff, scale = 1) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    this.parent.add(group);
    const options = { emissive: color, emissiveIntensity: 0.38, metalness: 0.2, roughness: 0.28 };
    this.factory.worldBox(group, 0, 0.95 * scale, 0, 0.48 * scale, 1.9 * scale, 0.48 * scale, color, options).rotation.z = 0.2;
    this.factory.worldBox(group, 0.62 * scale, 0.62 * scale, 0.2 * scale, 0.38 * scale, 1.25 * scale, 0.38 * scale, this.shade(color, -0.06), options).rotation.z = -0.28;
    this.factory.worldBox(group, -0.5 * scale, 0.48 * scale, -0.25 * scale, 0.3 * scale, 0.95 * scale, 0.3 * scale, this.shade(color, 0.08), options).rotation.z = 0.35;
  }

  crystalArch(x, z, color = 0x75e9ff, scale = 1) {
    this.crystal(x - 1.4 * scale, z, color, 1.25 * scale);
    this.crystal(x + 1.4 * scale, z, this.shade(color, 0.05), 1.15 * scale);
    this.factory.worldBox(this.parent, x, 3.2 * scale, z, 3.2 * scale, 0.45 * scale, 0.7 * scale, color, { emissive: color, emissiveIntensity: 0.28, metalness: 0.18 });
  }

  lantern(x, z, color = 0xffc85c, height = 2.3) {
    this.factory.worldBox(this.parent, x, height / 2, z, 0.22, height, 0.22, 0x4b3728);
    this.factory.worldBox(this.parent, x, height + 0.05, z, 0.58, 0.58, 0.58, color, { emissive: color, emissiveIntensity: 0.75 });
    this.factory.worldBox(this.parent, x, height + 0.48, z, 0.72, 0.18, 0.72, 0x3d3026);
  }

  wallTorch(x, y, z, color = 0xffa44b) {
    this.factory.worldBox(this.parent, x, y, z, 0.22, 0.8, 0.22, 0x5a3b24);
    this.factory.worldBox(this.parent, x, y + 0.58, z, 0.52, 0.7, 0.52, color, { emissive: color, emissiveIntensity: 0.8 });
  }

  mineCart(x, z) {
    this.factory.worldBox(this.parent, x, 0.72, z, 1.8, 1.05, 1.25, 0x64533f);
    for (const dx of [-0.72, 0.72]) for (const dz of [-0.58, 0.58]) this.factory.worldBox(this.parent, x + dx, 0.2, z + dz, 0.4, 0.4, 0.4, 0x292c31);
  }

  rail(x, z, length = 12, alongX = true) {
    const railColor = 0x5d6166;
    const wood = 0x63482f;
    const spread = 0.7;
    this.factory.worldBox(this.parent, x + (alongX ? 0 : -spread), 0.12, z + (alongX ? -spread : 0), alongX ? length : 0.12, 0.16, alongX ? 0.12 : length, railColor, { metalness: 0.35 });
    this.factory.worldBox(this.parent, x + (alongX ? 0 : spread), 0.12, z + (alongX ? spread : 0), alongX ? length : 0.12, 0.16, alongX ? 0.12 : length, railColor, { metalness: 0.35 });
    const count = Math.floor(length / 1.5);
    for (let i = 0; i <= count; i++) {
      const t = (i / count - 0.5) * length;
      this.factory.worldBox(this.parent, x + (alongX ? t : 0), 0.06, z + (alongX ? 0 : t), alongX ? 0.24 : 2.0, 0.16, alongX ? 2.0 : 0.24, wood);
    }
  }

  timberSupport(x, z, width = 5, height = 4.5) {
    this.factory.worldBox(this.parent, x - width / 2, height / 2, z, 0.5, height, 0.5, 0x68472d);
    this.factory.worldBox(this.parent, x + width / 2, height / 2, z, 0.5, height, 0.5, 0x68472d);
    this.factory.worldBox(this.parent, x, height, z, width + 0.5, 0.55, 0.55, 0x765235);
  }

  snowTree(x, z, scale = 1) { this.pine(x, z, 0x6b9d8d, scale, true); }

  snowDrift(x, z, width = 3, depth = 2, height = 0.5) {
    this.factory.worldBox(this.parent, x, height / 2, z, width, height, depth, 0xf0fbff);
    this.factory.worldBox(this.parent, x + width * 0.18, height * 0.9, z - depth * 0.12, width * 0.58, height * 0.72, depth * 0.65, 0xffffff);
  }

  iceSpike(x, z, color = 0x8ee9ff, scale = 1) {
    const options = { emissive: this.shade(color, -0.08), emissiveIntensity: 0.45, metalness: 0.18, roughness: 0.24 };
    const spike = this.factory.worldBox(this.parent, x, 1.45 * scale, z, 0.58 * scale, 2.9 * scale, 0.58 * scale, color, options);
    spike.rotation.z = 0.18;
    const small = this.factory.worldBox(this.parent, x + 0.7 * scale, 0.82 * scale, z + 0.2 * scale, 0.4 * scale, 1.65 * scale, 0.4 * scale, this.shade(color, 0.07), options);
    small.rotation.z = -0.28;
  }

  pillar(x, z, color = 0x657b98, scale = 1, height = 4.2) {
    this.factory.worldBox(this.parent, x, height * 0.5 * scale, z, 1.05 * scale, height * scale, 1.05 * scale, color);
    this.factory.worldBox(this.parent, x, (height + 0.2) * scale, z, 1.45 * scale, 0.4 * scale, 1.45 * scale, this.shade(color, 0.08));
    this.factory.worldBox(this.parent, x, 0.2 * scale, z, 1.45 * scale, 0.4 * scale, 1.45 * scale, this.shade(color, -0.06));
  }

  banner(x, y, z, color = 0x3f6fa0, alongX = false) {
    this.factory.worldBox(this.parent, x, y, z, alongX ? 0.15 : 1.7, 2.8, alongX ? 1.7 : 0.15, color);
    this.factory.worldBox(this.parent, x, y + 1.6, z, alongX ? 0.25 : 2.0, 0.25, alongX ? 2.0 : 0.25, 0xd8e8f4);
  }

  battlement(x, z, length = 8, alongX = true, color = 0x566d88) {
    this.factory.worldBox(this.parent, x, 1.5, z, alongX ? length : 1.1, 3, alongX ? 1.1 : length, color);
    const count = Math.max(2, Math.floor(length / 2));
    for (let i = 0; i <= count; i++) {
      const t = (i / count - 0.5) * length;
      this.factory.worldBox(this.parent, x + (alongX ? t : 0), 3.5, z + (alongX ? 0 : t), 1.0, 1.0, 1.0, this.shade(color, 0.06));
    }
  }

  tower(x, z, color = 0x536b88, scale = 1) {
    this.factory.worldBox(this.parent, x, 3.2 * scale, z, 4.5 * scale, 6.4 * scale, 4.5 * scale, color);
    this.factory.worldBox(this.parent, x, 6.55 * scale, z, 5.2 * scale, 0.55 * scale, 5.2 * scale, this.shade(color, 0.08));
    for (const dx of [-1.9, 1.9]) for (const dz of [-1.9, 1.9]) this.factory.worldBox(this.parent, x + dx * scale, 7.05 * scale, z + dz * scale, 0.85 * scale, 1.0 * scale, 0.85 * scale, this.shade(color, 0.12));
  }

  throne(x, z, color = 0x4a6f9a) {
    this.factory.worldBox(this.parent, x, 0.6, z, 4.8, 1.2, 4.0, this.shade(color, -0.08));
    this.factory.worldBox(this.parent, x, 1.65, z - 0.65, 3.0, 1.1, 2.2, color);
    this.factory.worldBox(this.parent, x, 4.0, z - 1.4, 3.0, 5.8, 0.8, this.shade(color, 0.05));
    this.factory.worldBox(this.parent, x - 2.0, 2.1, z - 0.45, 0.75, 2.9, 0.75, this.shade(color, 0.02));
    this.factory.worldBox(this.parent, x + 2.0, 2.1, z - 0.45, 0.75, 2.9, 0.75, this.shade(color, 0.02));
    this.factory.worldBox(this.parent, x, 6.6, z - 1.4, 3.6, 0.55, 1.0, 0x8befff, { emissive: 0x2f8dab, emissiveIntensity: 0.5 });
  }

  fountain(x, z, scale = 1) {
    this.factory.worldBox(this.parent, x, 0.25 * scale, z, 6.5 * scale, 0.5 * scale, 6.5 * scale, 0x9d9b90);
    this.factory.worldBox(this.parent, x, 0.48 * scale, z, 5.4 * scale, 0.22 * scale, 5.4 * scale, 0x66c9e5, { emissive: 0x257a9a, emissiveIntensity: 0.18, metalness: 0.1, roughness: 0.22 });
    this.factory.worldBox(this.parent, x, 1.35 * scale, z, 0.8 * scale, 2.2 * scale, 0.8 * scale, 0x888a86);
    this.factory.worldBox(this.parent, x, 2.55 * scale, z, 3.0 * scale, 0.35 * scale, 3.0 * scale, 0x9d9b90);
    this.factory.worldBox(this.parent, x, 2.72 * scale, z, 2.3 * scale, 0.15 * scale, 2.3 * scale, 0x7fe9ff, { emissive: 0x2a96b5, emissiveIntensity: 0.3 });
  }

  marketStall(x, z, color = 0xc45b4f, rotation = 0) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotation;
    this.parent.add(group);
    for (const dx of [-1.65, 1.65]) for (const dz of [-1.1, 1.1]) this.factory.worldBox(group, dx, 1.4, dz, 0.22, 2.8, 0.22, 0x68482d);
    this.factory.worldBox(group, 0, 2.95, 0, 4.0, 0.35, 2.9, color);
    this.factory.worldBox(group, 0, 1.0, 0.85, 3.2, 0.25, 0.9, 0x805938);
  }

  shade(hex, amount) {
    const color = new THREE.Color(hex);
    color.offsetHSL(0, 0, amount);
    return color.getHex();
  }
}
