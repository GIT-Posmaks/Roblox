export const zones = [
  {
    id: 'hub', index: 0, name: 'Стартовая площадь', objective: 'Подготовьтесь к путешествию', price: 0,
    color: 0x7ecf68, accent: 0x4f9c51, wall: 0xc9b982, trim: 0x806c46,
    enemyLevel: 0, enemyHealth: 0, enemyDamage: 0, coinReward: 0, experienceReward: 0, theme: 'hub',
  },
  {
    id: 'greenfields', index: 1, name: 'Зелёные поля', objective: 'Победите лесных бойцов', price: 0,
    color: 0x72c85d, accent: 0x3e823c, wall: 0x628b48, trim: 0x3b6132,
    enemyLevel: 1, enemyHealth: 48, enemyDamage: 8, coinReward: 10, experienceReward: 8, theme: 'field',
  },
  {
    id: 'stonepath', index: 2, name: 'Каменная тропа', objective: 'Одолейте каменных гоблинов', price: 250,
    color: 0xa1a19b, accent: 0x686c6c, wall: 0x747a7d, trim: 0x4f5559,
    enemyLevel: 2, enemyHealth: 92, enemyDamage: 12, coinReward: 30, experienceReward: 13, theme: 'stone',
  },
  {
    id: 'mushroomforest', index: 3, name: 'Грибной лес', objective: 'Очистите лес от споровых стражей', price: 900,
    color: 0x765191, accent: 0x50346c, wall: 0x42344f, trim: 0x2d2538,
    enemyLevel: 3, enemyHealth: 170, enemyDamage: 17, coinReward: 75, experienceReward: 19, theme: 'mushroom',
  },
  {
    id: 'abandonedmine', index: 4, name: 'Заброшенная шахта', objective: 'Разбейте отряд шахтёров-скелетов', price: 2500,
    color: 0x8d6d4c, accent: 0x60452d, wall: 0x58493c, trim: 0x3e332b,
    enemyLevel: 4, enemyHealth: 310, enemyDamage: 23, coinReward: 200, experienceReward: 28, theme: 'mine',
  },
  {
    id: 'golemarena', index: 5, name: 'Арена Голема', objective: 'Победите Каменного Голема', price: 7500,
    color: 0xb96f48, accent: 0x7d402d, wall: 0x7f5946, trim: 0x503629,
    enemyLevel: 5, enemyHealth: 3000, enemyDamage: 30, coinReward: 4000, experienceReward: 180, theme: 'boss', boss: true,
  },
  {
    id: 'snowvalley', index: 6, name: 'Снежная долина', objective: 'Отразите стаю ледяных волков', price: 15000,
    color: 0xd3edf2, accent: 0x8ab7c9, wall: 0xa9c8cf, trim: 0x6c98a5,
    enemyLevel: 6, enemyHealth: 520, enemyDamage: 34, coinReward: 2300, experienceReward: 42, theme: 'snow',
  },
  {
    id: 'frozenlake', index: 7, name: 'Замёрзшее озеро', objective: 'Уничтожьте ледяных духов', price: 38000,
    color: 0x91dbea, accent: 0x4e9fb8, wall: 0x66b8d0, trim: 0x347a98,
    enemyLevel: 7, enemyHealth: 830, enemyDamage: 43, coinReward: 2300, experienceReward: 58, theme: 'ice',
  },
  {
    id: 'crystalcaves', index: 8, name: 'Хрустальные пещеры', objective: 'Разбейте кристальных стражей', price: 90000,
    color: 0x647fa5, accent: 0x394f76, wall: 0x35455f, trim: 0x222d45,
    enemyLevel: 8, enemyHealth: 1250, enemyDamage: 56, coinReward: 5500, experienceReward: 80, theme: 'crystal',
  },
  {
    id: 'icefortress', index: 9, name: 'Ледяная крепость', objective: 'Победите морозных рыцарей', price: 220000,
    color: 0x7e97b5, accent: 0x405777, wall: 0x506985, trim: 0x30465f,
    enemyLevel: 9, enemyHealth: 1900, enemyDamage: 72, coinReward: 15000, experienceReward: 115, theme: 'fortress',
  },
  {
    id: 'icekingthrone', index: 10, name: 'Трон Ледяного Короля', objective: 'Свергните Ледяного Короля', price: 600000,
    color: 0x78c8de, accent: 0x315e85, wall: 0x315e85, trim: 0x1d3855,
    enemyLevel: 10, enemyHealth: 20000, enemyDamage: 98, coinReward: 120000, experienceReward: 900, theme: 'iceboss', boss: true,
  },
];
