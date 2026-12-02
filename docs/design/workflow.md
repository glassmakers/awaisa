# Figma → Storybook → экран: порядок работы

Figma-файл **«Awaisa Booking»** (fileKey `eCm9Pv8AEFhvJ0YABLBetv`) - источник истины для вида компонентов. Код подгоняется под Figma, а не наоборот. Чтобы веб больше не расходился с макетом, любой компонент проходит три шага в одном и том же порядке.

```
  1. Figma ─────────── компонент с вариантами на странице Components, в своём нумерованном разделе
        │
        ▼
  2. Storybook ─────── история на каждый вариант, значения ровно из Figma, ссылка на узел
        │              (сверка: скриншот истории рядом со скриншотом Figma)
        ▼
  3. Экран ─────────── компонент используется на страницах только после шага 2
```

Где что лежит:

- Figma: [Awaisa Booking → Components](https://www.figma.com/design/eCm9Pv8AEFhvJ0YABLBetv/Awaisa-Booking?node-id=4-2).
- Storybook: `apps/storybook` (`pnpm storybook` - http://localhost:6006, `pnpm build-storybook` - статическая сборка). Истории - `apps/storybook/stories/<слой>/<Компонент>.stories.tsx`, демо-данные - `stories/fixtures.ts`.
- Правила вкуса владельца - [`patterns.md`](patterns.md), проверка перед показом - скилл [`design-check`](../../.claude/skills/design-check/SKILL.md).

---

## 1. Сначала Figma

- Новый или изменённый компонент сначала рисуется в Figma **как компонент** (symbol), а состояния - **вариантами** (`State=Default / Selected / Today / Off`, `Count=2 / 3 / 4`, `Content=Service / Master / Time`). Состояние, которого нет в Figma, в коде не появляется.
- Компоненты лежат на странице **Components** в **нумерованных разделах** (section): `1. Иконки`, `2. Аватары`, `3. Контролы`, `4. Списки и меню`, `5. Запись · талон и стопка`, `6. Запись · время`, `7. Отзывы`. Новый компонент идёт в подходящий раздел; нет такого - новый раздел со следующим номером (`8. …`) и одной строкой подписи, что в нём.
- Имена в Figma - английские, как у компонента в коде или его роли («Ticket stack», «Day card», «Booking bar»). Цвета, размеры и шрифты - переменные из раздела Foundations, те же, что в `packages/tokens`.

## 2. Потом история в Storybook

- На каждый вариант Figma - **отдельная история** с тем же именем варианта (`name: 'Ticket stack · Count=3'`). Плюс состояния, которые бывают только в коде (загрузка, ошибка, длинный текст), - тоже отдельными историями.
- В каждой истории (или в `meta`) - ссылка на узел Figma: `parameters: { design: figma('27:83') }` (помощник `figma()` в `stories/fixtures.ts`; панель Design в Storybook показывает макет рядом).
- Значения берутся **из Figma, а не на глаз**: `get_design_context` (Figma MCP) по узлу варианта, затем размеры, отступы, радиусы, начертания и цвета переводятся в токены (`--space-*`, `--radius-*`, `--text-*`, `--color-*`). Если значения нет в токенах - сначала токен в `packages/tokens` (и переменная в Figma), потом компонент.
- Данные в историях - из `fixtures.ts`: фиксированные даты, картинки, нарисованные SVG (без сети), чтобы история выглядела одинаково везде. Запросы к API подменяет `mockApi` (`beforeEach`).
- Каждая история проверяется в **светлой и тёмной** теме (переключатель Theme в панели) и на **телефоне 390×844** (по умолчанию). Язык - русский по умолчанию, переключатель Language даёт en / ky.

## 3. Сверка с Figma перед ревью

Перед тем как отдавать компонент на ревью или ставить на экран:

1. Скриншот варианта из Figma (`get_screenshot` по узлу из `parameters.design`).
2. Скриншот истории (Storybook, тот же вариант, телефон, светлая тема) - или готовый из `apps/storybook/visual/__screenshots__/linux/<id>-light.png`.
3. Положить рядом и сверить: размеры и отступы, начертания, цвета, радиусы, иконки, тексты. Расхождение исправляется в коде (или, если владелец решил иначе, сначала в Figma).
4. В описании PR - оба скриншота рядом для каждого изменённого варианта.

## 4. Только потом экран

Экран собирается из компонентов, у которых уже есть история. Новый вид прямо на странице, в обход Storybook, - ошибка того же рода, что своя вёрстка вместо компонента кита.

## 5. Визуальная регрессия в CI

Job **«Storybook build and screenshots»** в `.github/workflows/ci.yml`:

- собирает Storybook - сломанная история валит PR;
- открывает **каждую историю в обеих темах** и сравнивает с эталоном из `apps/storybook/visual/__screenshots__/linux/` (Playwright `toHaveScreenshot`, допуск 0,2% пикселей). Ошибка рендера в истории тоже валит проверку.

Эталоны снимаются в Linux-образе Playwright - том же, где идёт CI, - поэтому шрифты и сглаживание совпадают:

```bash
pnpm build-storybook
```

```bash
pnpm --filter storybook screenshots:update
```

(нужен Docker). Новые и изменённые картинки коммитятся в том же PR: GitHub показывает их как разницу изображений, и ревьюер видит, что поменялось. Изменился вид без намерения - это регрессия, чинится код, а не эталон. Отчёт упавшей проверки (ожидалось / получилось / разница) - артефакт `storybook-screenshots` в CI.

Почему не Chromatic: он удобнее для ревью (утверждение изменений в вебе), но это внешний сервис с аккаунтом и токеном, а снимки уходят наружу. Эталоны в репозитории работают без аккаунта и бесплатно; на Chromatic можно перейти позже, истории не меняются.

## 6. Что уже на полке

| Компонент в коде | Figma | История |
|---|---|---|
| `entities/booking/ui/Ticket` | Pass `34:184` | Booking/Ticket (Pass) |
| `views/booking/ui/CardStack` | Ticket `27:51`, Ticket strip `27:52`, Ticket stack `27:154` | Booking/CardStack (Ticket stack) |
| `entities/booking/ui/DateTimePicker` | Day card `47:248` | Booking/DateTimePicker (Day card) |
| `entities/booking/ui/DateTimePicker/TimeRuler` | Time ruler `28:87` | Booking/TimeRuler (Time ruler) |
| `views/booking/ui/BookingSummary` | Booking bar `29:190` | Booking/BookingSummary (Booking bar) |
| `views/booking/ui/NotifyOptions` | List row `5:36` | Booking/NotifyOptions (List row) |
| `views/booking/ui/MasterPicker` | Avatar · Any `59:1410` | Booking/MasterPicker |
| `views/booking/ui/ServicePicker` | Service tile `30:142` | Booking/ServicePicker (Service tile) |
| `views/booking/ui/PlaceReviews` | Review thread `33:170` | Review/PlaceReviews (Review thread) |
| `entities/review` `ReviewItem` | Review item `33:151` | Review/ReviewItem (Review item) |
| `entities/review` `Stars` | Stars `33:150` | Review/Stars |
| `@awaisa/ui` Button, Switch, Select, Menu, Popover, Toggle, поля, выбор, аватары, шиты, тосты | Button/Large `5:61`, Switch `19:45`, Menu `5:48`, Search field `36:796`, Avatar `4:72` | Kit/* |

Ждут слияния редизайна записи (PR #165, ветка `feat/booking-redesign`): `BookingPreferences` (Figma «Locale button» `49:219`, «Preferences menu» `49:223`) и полоски загрузки на карточках дней. Их истории добавляются после слияния, вместе с обновлением эталонов для изменившихся компонентов.

Новый компонент добавляется в эту таблицу в том же PR, где появилась его история.
