export const gameConfig = {
  version: '1.3.0',
  saveKey: 'blockHuntersReleaseSave',
  maxInventory: 80,
  startPosition: { x: 0, y: 0, z: 0 },
  playerRadius: 0.58,
  baseHealth: 100,
  baseExperience: 100,

  // Every biome is a large enclosed room. The original room was 28×28;
  // the release room is 80×80, almost three times larger per side.
  zoneSpacing: 92,
  zoneHalfSize: 40,
  roomWallHeight: 7,
  roomWallThickness: 1.5,
  roomDoorWidth: 11,
  corridorWidth: 11,
  enemiesPerZone: 8,
  elitesPerZone: 1,

  gravity: 24,
  jumpSpeed: 9.2,
  maxFallSpeed: 28,
  cameraDistance: 10.8,
  cameraHeight: 4.8,

  adBoostDuration: 120000,
  adCooldowns: {
    coins: 120000,
    chest: 240000,
    heal: 90000,
    bossBonus: 60000,
  },
  autosaveSeconds: 12,
  cloudSaveSeconds: 30,
};
