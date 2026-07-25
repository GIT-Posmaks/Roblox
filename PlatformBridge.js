# Block Hunters — Yandex Games build 1.3

Проект подготовлен как статическая модульная игра для публикации в Яндекс Играх.

## Архивы

Загрузочный архив содержит только runtime-файлы. В его корне находится единственный `index.html`; весь остальной проект находится в папке `game/`.

Полный проект дополнительно содержит документацию, тесты и отчёты.

## Запуск

Для локального запуска из корня проекта:

```bash
python -m http.server 8000
```

Открыть:

```text
http://localhost:8000
```

В локальном режиме rewarded-реклама симулируется. Для проверки поведения опубликованной версии используется тестовый черновик Яндекс Игр.

## Структура

```text
index.html
game/
├── assets/
├── bootstrap/
├── licenses/
├── meta/
├── src/
│   ├── engine/
│   ├── game/
│   ├── platform/
│   └── vendor/
├── styles/
└── ui/
```

В полном проекте также присутствуют:

```text
game/dev/
game/docs/
game/reports/
```

## Основные документы

- `docs/YANDEX_RELEASE_CHECKLIST.md` — действия перед публикацией;
- `docs/ADVERTISING.md` — рекламные placements и метрики;
- `docs/YANDEX_GAMES.md` — SDK, покупки и сохранения;
- `docs/ARCHITECTURE.md` — архитектура мини-движка;
- `docs/TESTING.md` — автоматические проверки.
