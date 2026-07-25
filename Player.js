export const rarities = [
  { id: 'common', name: 'Обычная', color: '#a4afbf', multiplier: 1, weight: 5000, glow: 0 },
  { id: 'uncommon', name: 'Необычная', color: '#55db72', multiplier: 1.15, weight: 2500, glow: 0x2a873f },
  { id: 'rare', name: 'Редкая', color: '#55a8ff', multiplier: 1.35, weight: 1400, glow: 0x285a9b },
  { id: 'epic', name: 'Эпическая', color: '#b76cff', multiplier: 1.65, weight: 700, glow: 0x6e2da4 },
  { id: 'legendary', name: 'Легендарная', color: '#ff6657', multiplier: 2, weight: 300, glow: 0xa5332b },
  { id: 'golden', name: 'Золотая', color: '#ffd75b', multiplier: 2.6, weight: 90, glow: 0xa77b16 },
  { id: 'diamond', name: 'Алмазная', color: '#83f6ff', multiplier: 3.5, weight: 10, glow: 0x3e9ea5 },
];
export const rarityById = Object.fromEntries(rarities.map(item => [item.id, item]));
