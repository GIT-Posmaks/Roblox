{
  "rewarded": [
    {
      "id": "progressPath",
      "surface": "rewardCenter",
      "reward": "coinsAndProgress",
      "limit": "10StepCycle",
      "finalReward": "rareLevel5Weapon"
    },
    {
      "id": "combatBoost",
      "surface": "rewardCenter",
      "reward": "damage1.5Coins2Speed1.15",
      "durationSeconds": 120
    },
    {
      "id": "hunterChest",
      "surface": "rewardCenter",
      "reward": "randomAvailableLevelWeapon"
    },
    {
      "id": "coinCache",
      "surface": "rewardCenter",
      "reward": "coins750"
    },
    {
      "id": "fullHeal",
      "surface": "rewardCenter",
      "reward": "fullHealthAndSafePoint"
    },
    {
      "id": "revive",
      "surface": "deathScreen",
      "reward": "reviveInPlace70PercentHealth"
    },
    {
      "id": "bossBonus",
      "surface": "bossRewardScreen",
      "reward": "extraCoinsAndRareItem"
    }
  ],
  "interstitial": {
    "enabled": true,
    "minimumSessionSeconds": 90,
    "minimumIntervalSeconds": 180,
    "logicalBreaksOnly": true,
    "placements": ["zoneUnlocked", "bossCompleted", "freeRespawn"]
  },
  "stickyBanner": {
    "enabled": true,
    "mode": "menusOnly",
    "hiddenDuringGameplay": true
  },
  "telemetry": {
    "persisted": true,
    "historyLimit": 40,
    "events": ["requested", "opened", "rewarded", "closed", "errors", "interstitialShown"],
    "groupByPlacement": true
  },
  "safety": {
    "rewardOnlyOnRewardedCallback": true,
    "pauseGameplayAndAudio": true,
    "singleAdAtATime": true,
    "noForcedRewardedAds": true,
    "productionFallbackRewards": false
  }
}
