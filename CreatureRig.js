export const advertisingConfig = {
  localSimulationDelayMs: 650,
  interstitial: {
    enabled: true,
    minSessionMs: 90000,
    minIntervalMs: 180000,
    placements: {
      zoneUnlocked: true,
      bossCompleted: true,
      freeRespawn: true,
    },
  },
  stickyBanner: {
    enabled: true,
    mode: 'menusOnly',
  },
};

export const rewardedPlacements = {
  progressPath: {
    id: 'progressPath',
    title: 'Путь героя',
    rewardText: 'Монеты и прогресс к редкому оружию V уровня',
  },
  combatBoost: {
    id: 'combatBoost',
    title: 'Боевой форсаж',
    rewardText: '2 минуты: урон ×1.5, монеты ×2, скорость +15%',
  },
  hunterChest: {
    id: 'hunterChest',
    title: 'Сундук охотника',
    rewardText: 'Случайное оружие доступного уровня',
  },
  coinCache: {
    id: 'coinCache',
    title: 'Монетный тайник',
    rewardText: '750 монет',
  },
  fullHeal: {
    id: 'fullHeal',
    title: 'Спасение',
    rewardText: 'Полное здоровье и безопасная точка',
  },
  revive: {
    id: 'revive',
    title: 'Возрождение',
    rewardText: 'Возрождение на месте с 70% здоровья',
  },
  bossBonus: {
    id: 'bossBonus',
    title: 'Награда босса ×2',
    rewardText: 'Дополнительные монеты и редкий предмет',
  },
};
