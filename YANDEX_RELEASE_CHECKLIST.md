# Архитектура Block Hunters

## Принцип

Проект построен как небольшой специализированный игровой движок, а не как единый скрипт. Корневой `main.js` только создаёт `BlockHuntersGame` и вызывает `initialize()`. Композиция всех систем выполняется в `src/game/BlockHuntersGame.js`.

## Дерево

```text
Block Hunters/
├── index.html
├── main.js
├── manifest.webmanifest
├── assets/
├── styles/
│   ├── main.css
│   ├── base.css
│   ├── screens.css
│   ├── hud.css
│   ├── windows.css
│   └── mobile.css
├── src/
│   ├── engine/
│   │   ├── GameLoop.js
│   │   ├── RendererHost.js
│   │   ├── InputManager.js
│   │   ├── CameraRig.js
│   │   ├── CollisionWorld.js
│   │   ├── AudioManager.js
│   │   └── EventBus.js
│   ├── platform/
│   │   ├── PlatformBridge.js
│   │   └── SaveStore.js
│   ├── vendor/
│   └── game/
│       ├── BlockHuntersGame.js
│       ├── config/
│       ├── entities/
│       ├── world/
│       ├── combat/
│       │   └── classes/
│       ├── systems/
│       └── ui/
└── tools/check.mjs
```

## Engine

`GameLoop` управляет фиксированным циклом обновления и рендера. `RendererHost` владеет WebGL-рендерером, сценой, камерой, освещением и качеством графики. `InputManager` объединяет мышь, клавиатуру и сенсорные данные. `CameraRig` переводит ввод в третьелицевую камеру и направления движения. `CollisionWorld` решает простые столкновения с воротами и объектами. `AudioManager` синтезирует звуки через Web Audio без внешних аудиофайлов. `EventBus` отделяет игровые системы от UI.

## Entities

`VoxelFactory` создаёт обычные и инстансированные кубические меши. Внутренние невидимые кубы в объёмных частях тела не создаются. `CharacterRig` формирует гуманоидных персонажей, `CreatureRig` — четвероногих существ. `Player`, `Enemy` и `Projectile` содержат состояние сущностей, но не управляют глобальной игрой.

## Combat

`CombatSystem` переключает отдельные контроллеры:

- `SwordClass`;
- `GreatSwordClass`;
- `BowClass`;
- `StaffClass`.

Каждый контроллер самостоятельно реализует ЛКМ, ПКМ, Shift, Q и E. Это позволяет добавлять новые классы без изменения существующих.

## Systems

Системы отвечают за одну область: лут, инвентарь, прогрессию, ИИ, снаряды, эффекты, кузницу, рекламу, скины, настройки и взаимодействия. Связь с UI идёт через события.

## Data-driven content

Баланс и каталоги находятся в `src/game/config/`: зоны, противники, оружие, редкости, скины и монетизация. Изменение цены зоны или здоровья врага не требует переписывать код системы.

## Расширение

Новый класс оружия добавляется в три шага:

1. запись в `config/weapons.js`;
2. новый контроллер в `combat/classes/`;
3. подключение контроллера в `CombatSystem`.

Новая локация требует записи в `config/zones.js`, архетипа в `config/enemies.js` и темы декора в `WorldBuilder`.
