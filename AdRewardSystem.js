import * as THREE from '../../vendor/three.js';
import { DecorFactory } from './DecorFactory.js';
import { gameConfig } from '../config/gameConfig.js';

export class WorldBuilder {
  constructor(factory, scene, collisionWorld, zones) {
    this.factory = factory;
    this.scene = scene;
    this.collisionWorld = collisionWorld;
    this.zones = zones;
    this.root = new THREE.Group();
    this.ground = new THREE.Group();
    this.props = new THREE.Group();
    this.labels = new THREE.Group();
    this.root.add(this.ground, this.props, this.labels);
    this.scene.add(this.root);
    this.decor = new DecorFactory(factory, this.props);
    this.interactables = [];
    this.gates = [];
    this.enemySpawnPoints = new Map();
  }

  build() {
    this.assignWorldPositions();
    this.buildFoundation();
    this.buildZones();
    this.buildCorridors();
    this.buildHub();
    this.buildGates();
    this.buildClouds();
    return {
      root: this.root,
      interactables: this.interactables,
      gates: this.gates,
      enemySpawnPoints: this.enemySpawnPoints,
    };
  }

  assignWorldPositions() {
    this.zones.forEach(zone => { zone.worldX = zone.index * gameConfig.zoneSpacing; });
  }

  buildFoundation() {
    for (const zone of this.zones) {
      const x = zone.worldX;
      this.factory.worldBox(this.ground, x, -3.6, 0, gameConfig.zoneHalfSize * 2 + 8, 5.2, gameConfig.zoneHalfSize * 2 + 8, this.shade(zone.accent, -0.14));
      this.factory.worldBox(this.ground, x, -1.25, 0, gameConfig.zoneHalfSize * 2 + 3, 0.45, gameConfig.zoneHalfSize * 2 + 3, zone.accent);
    }
    for (let index = 1; index < this.zones.length; index++) {
      const left = this.zones[index - 1].worldX + gameConfig.zoneHalfSize;
      const right = this.zones[index].worldX - gameConfig.zoneHalfSize;
      const length = right - left;
      const center = (left + right) / 2;
      this.factory.worldBox(this.ground, center, -2.4, 0, length + 2, 3.7, gameConfig.corridorWidth + 5, 0x46583e);
    }
  }

  buildZones() {
    for (const zone of this.zones) {
      const x = zone.worldX;
      const roomSize = gameConfig.zoneHalfSize * 2;
      this.factory.worldBox(this.ground, x, -0.44, 0, roomSize, 0.88, roomSize, zone.color);
      this.factory.worldBox(this.ground, x, -0.03, 0, roomSize - 2, 0.12, roomSize - 2, this.shade(zone.color, 0.035), { roughness: zone.theme === 'ice' ? 0.25 : 0.82, metalness: zone.theme === 'ice' ? 0.18 : 0.02 });
      this.buildFloorPattern(zone);
      this.buildRoomWalls(zone);
      this.decorateZone(zone);
      this.buildZoneLabel(zone);
      this.enemySpawnPoints.set(zone.id, this.createSpawnPoints(zone));
    }
  }

  buildZoneLabel(zone) {
    const label = this.makeLabel(`${zone.name}\n${zone.objective}`, zone.boss ? '#ffd77f' : '#ffffff');
    label.position.set(zone.worldX - gameConfig.zoneHalfSize + 10, 6.3, -gameConfig.zoneHalfSize + 3.2);
    label.scale.set(13.5, 3.0, 1);
    this.labels.add(label);
  }

  buildFloorPattern(zone) {
    const x = zone.worldX;
    const half = gameConfig.zoneHalfSize;
    if (zone.theme === 'hub') {
      this.factory.worldBox(this.ground, x, 0.07, 0, 24, 0.12, 24, 0xd8c99f);
      this.factory.worldBox(this.ground, x, 0.14, 0, 18, 0.06, 18, 0xe6d8b2);
      for (let i = -3; i <= 3; i++) {
        this.factory.worldBox(this.ground, x + i * 6, 0.12, 0, 0.42, 0.09, 72, 0xb9a879);
        this.factory.worldBox(this.ground, x, 0.12, i * 6, 72, 0.09, 0.42, 0xb9a879);
      }
      return;
    }
    if (zone.theme === 'field') {
      this.factory.worldBox(this.ground, x, 0.08, 0, 8.5, 0.13, 78, 0x9acb69);
      for (let i = -5; i <= 5; i++) this.factory.worldBox(this.ground, x + i * 7, 0.06, 0, 0.18, 0.08, 78, i % 2 ? 0x5cae4f : 0x64b956);
    } else if (zone.theme === 'stone') {
      for (let ix = -5; ix <= 5; ix++) for (let iz = -5; iz <= 5; iz++) {
        if ((ix + iz) % 3 !== 0) continue;
        this.factory.worldBox(this.ground, x + ix * 6.5, 0.06, iz * 6.5, 4.8, 0.1, 4.8, (ix + iz) % 2 ? 0x8c8e8a : 0xa9aaa5);
      }
      this.factory.worldBox(this.ground, x, 0.12, 0, 9, 0.13, 78, 0xb1aca0);
    } else if (zone.theme === 'mushroom') {
      this.factory.worldBox(this.ground, x, 0.08, 0, 8, 0.12, 78, 0x90659b);
      for (let i = 0; i < 22; i++) {
        const angle = i * 2.399;
        const radius = 8 + (i % 6) * 5.2;
        const color = i % 3 === 0 ? 0xbc6ae0 : i % 3 === 1 ? 0x6d497d : 0x87568e;
        this.factory.worldBox(this.ground, x + Math.cos(angle) * radius, 0.09, Math.sin(angle) * radius, 1.2, 0.1, 1.2, color, { emissive: this.shade(color, -0.12), emissiveIntensity: 0.18 });
      }
    } else if (zone.theme === 'mine') {
      this.factory.worldBox(this.ground, x, 0.07, 0, 8, 0.12, 78, 0x795e45);
      this.decor.rail(x, 0, 70, false);
    } else if (zone.theme === 'boss') {
      this.factory.worldBox(this.ground, x, 0.08, 0, 31, 0.14, 31, 0xd2a078);
      this.factory.worldBox(this.ground, x, 0.16, 0, 21, 0.08, 21, 0xb97550);
      for (let i = 0; i < 4; i++) {
        const size = 10 + i * 7;
        this.factory.worldBox(this.ground, x, 0.2 + i * 0.01, -size / 2, size, 0.05, 0.22, 0xf0bb75);
        this.factory.worldBox(this.ground, x, 0.2 + i * 0.01, size / 2, size, 0.05, 0.22, 0xf0bb75);
      }
    } else if (zone.theme === 'snow') {
      this.factory.worldBox(this.ground, x, 0.08, 0, 78, 0.14, 78, 0xeaf7f8);
      this.factory.worldBox(this.ground, x, 0.17, 0, 9, 0.08, 78, 0xc8e6e9);
    } else if (zone.theme === 'ice') {
      this.factory.worldBox(this.ground, x, 0.08, 0, 78, 0.16, 78, 0x88d9eb, { metalness: 0.2, roughness: 0.18 });
      for (let i = -4; i <= 4; i++) {
        this.factory.worldBox(this.ground, x + i * 8, 0.18, 0, 0.2, 0.04, 75, 0xc8f7ff, { emissive: 0x6cd6ea, emissiveIntensity: 0.28 });
        this.factory.worldBox(this.ground, x, 0.18, i * 8, 75, 0.04, 0.2, 0xc8f7ff, { emissive: 0x6cd6ea, emissiveIntensity: 0.28 });
      }
    } else if (zone.theme === 'crystal') {
      this.factory.worldBox(this.ground, x, 0.08, 0, 10, 0.12, 78, 0x7283a8);
      for (let i = -4; i <= 4; i++) this.factory.worldBox(this.ground, x + i * 8, 0.12, 0, 0.3, 0.07, 76, i % 2 ? 0x68eaff : 0xb16fff, { emissive: i % 2 ? 0x2c7790 : 0x642d88, emissiveIntensity: 0.3 });
    } else if (zone.theme === 'fortress') {
      for (let ix = -7; ix <= 7; ix++) for (let iz = -7; iz <= 7; iz++) {
        const color = (ix + iz) % 2 ? 0x7287a4 : 0x8297b2;
        this.factory.worldBox(this.ground, x + ix * 5.2, 0.07, iz * 5.2, 4.9, 0.1, 4.9, color);
      }
      this.factory.worldBox(this.ground, x, 0.16, 0, 10, 0.08, 78, 0xa4b8cd);
    } else if (zone.theme === 'iceboss') {
      this.factory.worldBox(this.ground, x, 0.08, 0, 78, 0.16, 78, 0x6eabc9, { metalness: 0.16, roughness: 0.23 });
      this.factory.worldBox(this.ground, x, 0.18, 0, 27, 0.08, 27, 0x9de8f5, { emissive: 0x2d7899, emissiveIntensity: 0.28 });
      for (let i = 0; i < 12; i++) {
        const angle = i / 12 * Math.PI * 2;
        this.factory.worldBox(this.ground, x + Math.cos(angle) * 18, 0.24, Math.sin(angle) * 18, 2.2, 0.08, 2.2, 0xe3fcff, { emissive: 0x5bc8df, emissiveIntensity: 0.35 });
      }
    }
  }

  buildRoomWalls(zone) {
    const half = gameConfig.zoneHalfSize;
    const height = gameConfig.roomWallHeight;
    const thickness = gameConfig.roomWallThickness;
    const doorHalf = gameConfig.roomDoorWidth / 2;
    const x = zone.worldX;
    const wallY = height / 2;

    const north = this.factory.worldBox(this.props, x, wallY, -half, half * 2 + thickness, height, thickness, zone.wall);
    const south = this.factory.worldBox(this.props, x, wallY, half, half * 2 + thickness, height, thickness, zone.wall);
    this.addCollision(x, wallY, -half, half + thickness / 2, height / 2, thickness / 2, `room${zone.index}north`);
    this.addCollision(x, wallY, half, half + thickness / 2, height / 2, thickness / 2, `room${zone.index}south`);

    this.addWallTrim(north, zone, true);
    this.addWallTrim(south, zone, true);

    const westOpen = zone.index > 0;
    const eastOpen = zone.index < this.zones.length - 1;
    this.buildSideWall(x - half, zone, westOpen, doorHalf, 'west');
    this.buildSideWall(x + half, zone, eastOpen, doorHalf, 'east');

    const pillarStep = 10;
    for (let px = -half + 5; px <= half - 5; px += pillarStep) {
      this.factory.worldBox(this.props, x + px, height * 0.52, -half + 0.45, 0.7, height + 0.5, 0.7, zone.trim);
      this.factory.worldBox(this.props, x + px, height * 0.52, half - 0.45, 0.7, height + 0.5, 0.7, zone.trim);
    }
  }

  buildSideWall(sideX, zone, open, doorHalf, side) {
    const half = gameConfig.zoneHalfSize;
    const height = gameConfig.roomWallHeight;
    const thickness = gameConfig.roomWallThickness;
    const wallY = height / 2;
    const tagBase = `room${zone.index}${side}`;
    if (!open) {
      const wall = this.factory.worldBox(this.props, sideX, wallY, 0, thickness, height, half * 2 + thickness, zone.wall);
      this.addWallTrim(wall, zone, false);
      this.addCollision(sideX, wallY, 0, thickness / 2, height / 2, half + thickness / 2, tagBase);
      return;
    }
    const segmentLength = half - doorHalf;
    const zOffset = doorHalf + segmentLength / 2;
    const top = this.factory.worldBox(this.props, sideX, wallY, zOffset, thickness, height, segmentLength, zone.wall);
    const bottom = this.factory.worldBox(this.props, sideX, wallY, -zOffset, thickness, height, segmentLength, zone.wall);
    this.addWallTrim(top, zone, false);
    this.addWallTrim(bottom, zone, false);
    this.addCollision(sideX, wallY, zOffset, thickness / 2, height / 2, segmentLength / 2, `${tagBase}a`);
    this.addCollision(sideX, wallY, -zOffset, thickness / 2, height / 2, segmentLength / 2, `${tagBase}b`);
    this.factory.worldBox(this.props, sideX, height + 0.75, 0, thickness + 0.4, 1.5, gameConfig.roomDoorWidth + 1.2, zone.trim);
    for (const z of [-doorHalf - 0.7, doorHalf + 0.7]) this.factory.worldBox(this.props, sideX, height / 2, z, thickness + 0.45, height + 0.8, 0.8, zone.trim);
  }

  addWallTrim(wall, zone, horizontal) {
    const x = wall.position.x;
    const z = wall.position.z;
    const topY = gameConfig.roomWallHeight + 0.35;
    this.factory.worldBox(this.props, x, topY, z, horizontal ? wall.scale.x + 0.3 : wall.scale.x + 0.25, 0.7, horizontal ? wall.scale.z + 0.25 : wall.scale.z + 0.3, zone.trim);
  }

  buildCorridors() {
    for (let index = 1; index < this.zones.length; index++) {
      const left = this.zones[index - 1].worldX + gameConfig.zoneHalfSize;
      const right = this.zones[index].worldX - gameConfig.zoneHalfSize;
      const length = right - left;
      const center = (left + right) / 2;
      const floorColor = index <= 5 ? 0xd3bc88 : 0xb6d7df;
      this.factory.worldBox(this.ground, center, -0.23, 0, length, 0.32, gameConfig.corridorWidth, floorColor);
      this.factory.worldBox(this.ground, center, -0.05, 0, length - 0.4, 0.11, gameConfig.corridorWidth - 1.1, this.shade(floorColor, 0.08));
      const wallZ = gameConfig.corridorWidth / 2 + 0.55;
      const wallHeight = 3.4;
      const wallColor = this.shade(this.zones[index].wall, -0.05);
      this.factory.worldBox(this.props, center, wallHeight / 2, -wallZ, length + 1, wallHeight, 1.1, wallColor);
      this.factory.worldBox(this.props, center, wallHeight / 2, wallZ, length + 1, wallHeight, 1.1, wallColor);
      this.addCollision(center, wallHeight / 2, -wallZ, (length + 1) / 2, wallHeight / 2, 0.55, `corridor${index}north`);
      this.addCollision(center, wallHeight / 2, wallZ, (length + 1) / 2, wallHeight / 2, 0.55, `corridor${index}south`);
      this.decor.lantern(center, -wallZ + 1.1, index <= 5 ? 0xffc85c : 0x8eeaff, 2.6);
      this.decor.lantern(center, wallZ - 1.1, index <= 5 ? 0xffc85c : 0x8eeaff, 2.6);
    }
  }

  buildHub() {
    const x = this.zones[0].worldX;
    this.decor.fountain(x, 0, 1.25);
    this.decor.marketStall(x - 24, -22, 0xd36656, Math.PI / 4);
    this.decor.marketStall(x + 24, -22, 0x577dcc, -Math.PI / 4);
    this.decor.marketStall(x - 24, 22, 0xd19a4f, Math.PI * 0.75);
    this.decor.marketStall(x + 24, 22, 0x7e5ac7, -Math.PI * 0.75);

    const chest = this.makeStation(x - 22, -9, 0xa66b35, 'Сундук оружия', 'chest', 'Открыть за 400 монет');
    this.factory.worldBox(this.props, x - 22, 1.75, -9, 2.1, 1.2, 1.55, 0x8c522b);
    this.factory.worldBox(this.props, x - 22, 2.43, -9, 2.25, 0.28, 1.68, 0xd7bd70);
    chest.cost = 400;

    this.makeStation(x - 8, -25, 0x356fc8, 'Центр наград', 'rewards', 'Добровольные бонусы');
    this.factory.worldBox(this.props, x - 8, 1.85, -25, 1.7, 1.9, 0.9, 0x162540);
    this.factory.worldBox(this.props, x - 8, 2.12, -24.5, 1.25, 1.05, 0.13, 0x62b5ff, { emissive: 0x246bd0, emissiveIntensity: 0.45 });

    this.makeStation(x + 8, -25, 0x8056cd, 'Магазин скинов', 'skins', 'Косметика за алмазы');
    this.factory.worldBox(this.props, x + 8, 1.85, -25, 1.55, 1.9, 1.05, 0x2e2249);
    this.factory.worldBox(this.props, x + 8, 2.12, -24.44, 0.98, 1.05, 0.13, 0x79f0ff, { emissive: 0x267d8d, emissiveIntensity: 0.45 });

    this.makeStation(x + 22, -9, 0x9a5f32, 'Кузница', 'forge', 'Улучшение и разборка');
    this.factory.worldBox(this.props, x + 22, 1.75, -9, 1.9, 1.5, 1.45, 0x4a4f58);
    this.factory.worldBox(this.props, x + 22, 2.56, -9, 1.2, 0.24, 1.0, 0xff9c52, { emissive: 0xff5522, emissiveIntensity: 0.62 });

    this.makeStation(x - 22, 11, 0x536172, 'Манекен', 'dummy', 'Проверить текущий урон');
    this.makeStation(x + 22, 11, 0x2c8b8e, 'Портал мира', 'map', 'Быстрое перемещение');
    this.factory.worldBox(this.props, x + 22, 2.1, 11, 0.75, 4.2, 0.75, 0x436e8f);
    this.factory.worldBox(this.props, x + 22, 4.45, 11, 3.7, 0.5, 1.1, 0x7beeff, { emissive: 0x2a8fa6, emissiveIntensity: 0.7 });
    this.factory.worldBox(this.props, x + 22, 2.4, 11, 0.2, 3.0, 2.6, 0x88f5ff, { emissive: 0x2a9db4, emissiveIntensity: 0.65, opacity: 0.55 });

    for (const px of [-31, -16, 16, 31]) {
      this.decor.tree(x + px, -34, 0x5aa958, 0.95);
      this.decor.tree(x + px, 34, 0x5aa958, 0.95);
    }
    this.decor.fence(x, -35, 55, true, 0x765332);
    this.decor.fence(x, 35, 55, true, 0x765332);
  }

  makeStation(x, z, color, title, type, subtitle) {
    const base = this.factory.worldBox(this.props, x, 0.48, z, 4.4, 0.96, 4.4, color);
    this.factory.worldBox(this.props, x, 1.0, z, 3.8, 0.14, 3.8, this.shade(color, 0.08));
    const label = this.makeLabel(`${title}\n${subtitle}`, '#ffffff');
    label.position.set(x, 4.8, z);
    label.scale.set(9.4, 2.5, 1);
    this.labels.add(label);
    const entry = { type, title, position: new THREE.Vector3(x, 0, z), radius: 4.6, mesh: base };
    this.interactables.push(entry);
    this.addCollision(x, 1.1, z, 2.35, 1.7, 2.35, `station${type}`);
    return entry;
  }

  buildGates() {
    for (let index = 2; index < this.zones.length; index++) {
      const zone = this.zones[index];
      const x = (this.zones[index - 1].worldX + zone.worldX) / 2;
      const group = new THREE.Group();
      this.props.add(group);
      const doorHalf = gameConfig.corridorWidth / 2;
      this.factory.worldBox(group, x, 2.9, -doorHalf, 0.8, 5.8, 0.8, zone.trim);
      this.factory.worldBox(group, x, 2.9, doorHalf, 0.8, 5.8, 0.8, zone.trim);
      this.factory.worldBox(group, x, 5.65, 0, 0.85, 0.75, gameConfig.corridorWidth + 1.5, zone.trim);
      const barrier = this.factory.worldBox(group, x, 2.6, 0, 0.32, 4.7, gameConfig.corridorWidth - 1.2, 0x70c8ff, { emissive: 0x2875b7, emissiveIntensity: 0.55, opacity: 0.48 });
      const label = this.makeLabel(`Открыть ${zone.name}\n${zone.price.toLocaleString('ru-RU')} монет`, '#ffe186');
      label.position.set(x, 6.8, 0);
      label.scale.set(11.8, 2.8, 1);
      this.labels.add(label);
      const gate = { index, zone, x, group, barrier, label, open: false };
      this.gates.push(gate);
      this.interactables.push({ type: 'gate', title: `Открыть ${zone.name}`, position: new THREE.Vector3(x, 0, 0), radius: 5.6, gate });
      this.addCollision(x, 2.6, 0, 0.36, 2.5, gameConfig.corridorWidth / 2 - 0.5, `gate${index}`);
    }
  }

  createSpawnPoints(zone) {
    if (zone.index === 0) return [];
    if (zone.boss) return [{ position: new THREE.Vector3(zone.worldX + 8, 0, 0), elite: false, boss: true }];
    const points = [];
    const ringCount = gameConfig.enemiesPerZone;
    for (let i = 0; i < ringCount; i++) {
      const angle = (i / ringCount) * Math.PI * 2 + 0.35;
      const radius = 18 + (i % 3) * 5.2;
      points.push({
        position: new THREE.Vector3(zone.worldX + Math.cos(angle) * radius, 0, Math.sin(angle) * radius),
        elite: i < gameConfig.elitesPerZone,
        boss: false,
      });
    }
    return points;
  }

  decorateZone(zone) {
    const x = zone.worldX;
    const half = gameConfig.zoneHalfSize;
    if (zone.theme === 'hub') return;

    if (zone.theme === 'field') {
      for (let i = 0; i < 14; i++) {
        const side = i % 2 ? -1 : 1;
        const row = Math.floor(i / 2);
        this.decor.tree(x - 29 + row * 9, side * (20 + (row % 2) * 8), 0x58a850, 0.82 + (i % 3) * 0.12);
      }
      for (let i = 0; i < 18; i++) this.decor.grassPatch(x - 31 + (i % 7) * 10, -29 + Math.floor(i / 7) * 28, 0x469a42, 0.9 + (i % 3) * 0.15);
      for (let i = 0; i < 9; i++) this.decor.flowerPatch(x - 26 + i * 6.2, i % 2 ? -13 : 13, i % 3 === 0 ? 0xffcf62 : i % 3 === 1 ? 0xff8aaa : 0x9edbff, 0.8);
      this.decor.fence(x - 19, -8, 16, false);
      this.decor.fence(x + 19, 8, 16, false);
      this.decor.ruin(x + 25, -22, 0x8d927f, 1.15);
      this.decor.ruin(x - 25, 22, 0x8d927f, 0.9);
    } else if (zone.theme === 'stone') {
      for (let i = 0; i < 20; i++) {
        const angle = i * 2.32;
        const radius = 17 + (i % 5) * 4.6;
        this.decor.rock(x + Math.cos(angle) * radius, Math.sin(angle) * radius, i % 2 ? 0x787e7d : 0x969a96, 0.7 + (i % 4) * 0.18);
      }
      this.decor.ruin(x - 24, -20, 0x747a7c, 1.4);
      this.decor.ruin(x + 24, 20, 0x858b89, 1.1);
      for (const z of [-24, 24]) for (const px of [-12, 0, 12]) this.decor.pillar(x + px, z, 0x777e81, 0.85, 5.2);
      this.decor.crystalArch(x + 27, -2, 0x86c4d4, 0.85);
    } else if (zone.theme === 'mushroom') {
      for (let i = 0; i < 24; i++) {
        const angle = i * 2.22;
        const radius = 12 + (i % 6) * 5;
        this.decor.mushroom(x + Math.cos(angle) * radius, Math.sin(angle) * radius, i % 3 === 0 ? 0xe65f76 : i % 3 === 1 ? 0xaa52d0 : 0x6f5ae0, 0.7 + (i % 4) * 0.16);
      }
      for (let i = 0; i < 18; i++) {
        const angle = i / 18 * Math.PI * 2;
        this.decor.sporeCluster(x + Math.cos(angle) * (10 + i % 3 * 7), Math.sin(angle) * (10 + i % 3 * 7), i % 2 ? 0xbb6cff : 0x66e2da, 0.85);
      }
      for (const px of [-29, 29]) for (const z of [-24, 24]) this.decor.tree(x + px, z, 0x3f6849, 1.35);
    } else if (zone.theme === 'mine') {
      for (const z of [-27, -9, 9, 27]) this.decor.timberSupport(x, z, 8, 5.2);
      this.decor.mineCart(x - 16, 1.5);
      this.decor.mineCart(x + 19, -1.5);
      for (let i = 0; i < 14; i++) {
        const side = i % 2 ? -1 : 1;
        this.decor.rock(x - 31 + Math.floor(i / 2) * 9.5, side * (23 + (i % 3) * 3), 0x625649, 0.85 + (i % 3) * 0.18);
      }
      for (const [px, pz, color] of [[-28,-27,0x72e9ff],[29,24,0xc482ff],[-29,22,0xffb967],[27,-25,0x79e6cf]]) this.decor.crystal(x + px, pz, color, 1.15);
      for (const z of [-30, 30]) for (const px of [-20, 0, 20]) this.decor.wallTorch(x + px, 3.2, z > 0 ? z - 0.8 : z + 0.8, 0xffa34d);
    } else if (zone.theme === 'boss') {
      for (let i = 0; i < 14; i++) {
        const angle = i / 14 * Math.PI * 2;
        this.decor.rock(x + Math.cos(angle) * 31, Math.sin(angle) * 31, i % 2 ? 0x8d6348 : 0x74513d, 1.05 + (i % 3) * 0.18);
      }
      for (let i = 0; i < 8; i++) {
        const angle = i / 8 * Math.PI * 2;
        this.decor.pillar(x + Math.cos(angle) * 23, Math.sin(angle) * 23, 0x92664a, 1.0, 5.8);
      }
      this.decor.crystal(x - 27, -27, 0xff855e, 1.4);
      this.decor.crystal(x + 27, 27, 0xff855e, 1.4);
    } else if (zone.theme === 'snow') {
      for (let i = 0; i < 18; i++) {
        const side = i % 2 ? -1 : 1;
        const row = Math.floor(i / 2);
        this.decor.snowTree(x - 33 + row * 7.3, side * (23 + (row % 3) * 4), 0.72 + (i % 4) * 0.1);
      }
      for (let i = 0; i < 12; i++) this.decor.snowDrift(x - 30 + (i % 6) * 12, -18 + Math.floor(i / 6) * 36, 3 + (i % 3), 2.4, 0.45 + (i % 2) * 0.2);
      for (let i = 0; i < 8; i++) this.decor.rock(x - 26 + i * 7.5, i % 2 ? -12 : 12, 0xb8c9cd, 0.75);
    } else if (zone.theme === 'ice') {
      for (let i = 0; i < 22; i++) {
        const angle = i * 2.27;
        const radius = 18 + (i % 4) * 5;
        this.decor.iceSpike(x + Math.cos(angle) * radius, Math.sin(angle) * radius, i % 2 ? 0x9cecff : 0x71c9e6, 0.62 + (i % 4) * 0.13);
      }
      this.decor.crystalArch(x - 27, -22, 0xb8f5ff, 1.15);
      this.decor.crystalArch(x + 27, 22, 0x7dddf5, 1.15);
    } else if (zone.theme === 'crystal') {
      for (let i = 0; i < 28; i++) {
        const angle = i * 2.18;
        const radius = 13 + (i % 6) * 4.5;
        const color = i % 3 === 0 ? 0xd17cff : i % 3 === 1 ? 0x68eaff : 0x87a6ff;
        this.decor.crystal(x + Math.cos(angle) * radius, Math.sin(angle) * radius, color, 0.72 + (i % 5) * 0.12);
      }
      for (const z of [-26, 26]) this.decor.crystalArch(x, z, z > 0 ? 0xb46fff : 0x6defff, 1.35);
      for (let i = 0; i < 10; i++) this.decor.rock(x - 30 + i * 6.7, i % 2 ? -17 : 17, 0x40516f, 0.9);
    } else if (zone.theme === 'fortress') {
      for (const px of [-31, 31]) for (const z of [-31, 31]) this.decor.tower(x + px, z, 0x526b88, 0.9);
      this.decor.battlement(x, -31, 55, true, 0x566e8a);
      this.decor.battlement(x, 31, 55, true, 0x566e8a);
      for (const z of [-24, 24]) for (const px of [-22, -7, 7, 22]) this.decor.pillar(x + px, z, 0x657b98, 0.9, 5.4);
      for (const px of [-25, 25]) {
        this.decor.banner(x + px, 4.2, -38.7, px < 0 ? 0x477ab2 : 0x6c5ec7, true);
        this.decor.banner(x + px, 4.2, 38.7, px < 0 ? 0x477ab2 : 0x6c5ec7, true);
      }
      for (let i = 0; i < 9; i++) this.decor.iceSpike(x - 27 + i * 6.7, 0, 0x89e6ff, 0.72);
    } else if (zone.theme === 'iceboss') {
      this.decor.throne(x + 26, 0, 0x446f9c);
      for (let i = 0; i < 12; i++) {
        const angle = i / 12 * Math.PI * 2;
        this.decor.iceSpike(x + Math.cos(angle) * 31, Math.sin(angle) * 31, i % 2 ? 0xb8f5ff : 0x73c9eb, 1.05);
      }
      for (const z of [-26, 26]) for (const px of [-22, -7, 7, 22]) this.decor.pillar(x + px, z, 0x4c759c, 1.05, 6.4);
      for (const px of [-30, -15, 0, 15, 30]) {
        this.decor.banner(x + px, 4.2, -38.6, 0x377db2, true);
        this.decor.banner(x + px, 4.2, 38.6, 0x377db2, true);
      }
    }
  }

  buildClouds() {
    const count = Math.max(28, this.zones.length * 4);
    for (let i = 0; i < count; i++) {
      const x = -35 + i * 30;
      const z = (i % 7 - 3) * 22;
      const y = 23 + (i % 4) * 4;
      this.factory.worldBox(this.props, x, y, z, 6.2, 1.55, 2.8, 0xffffff, { castShadow: false });
      this.factory.worldBox(this.props, x + 2.6, y + 0.45, z, 3.8, 1.3, 2.4, 0xf5fbff, { castShadow: false });
      this.factory.worldBox(this.props, x - 2.8, y + 0.12, z + 0.35, 3.8, 1.1, 2.2, 0xf5fbff, { castShadow: false });
    }
  }

  addCollision(x, y, z, hx, hy, hz, tag) {
    this.collisionWorld.addBox(new THREE.Vector3(x, y, z), new THREE.Vector3(hx, hy, hz), tag);
  }

  makeLabel(text, color) {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 190;
    const context = canvas.getContext('2d');
    context.fillStyle = '#061120e8';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#78caff';
    context.lineWidth = 6;
    context.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
    context.fillStyle = color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const lines = text.split('\n');
    lines.forEach((line, index) => {
      context.font = index === 0 ? 'bold 38px Arial' : '600 25px Arial';
      context.fillText(line, canvas.width / 2, canvas.height / 2 + (index - (lines.length - 1) / 2) * 48);
    });
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
    sprite.scale.set(12.8, 2.9, 1);
    return sprite;
  }

  shade(hex, amount) {
    const color = new THREE.Color(hex);
    color.offsetHSL(0, 0, amount);
    return color.getHex();
  }
}
