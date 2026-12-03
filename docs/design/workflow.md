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
- Компоненты лежат на странице **Components** в **нумерованных разделах** (section): `1. Иконки`, `2. Аватары`, `3. Контролы`, `4. Списки и меню`, `5. Запись · талон и стопка`, `6. Запись · время`, `7. Отзывы`, `8. Кит · кнопки и поля`, `9. Кит · выбор`, `10. Кит · меню и окна`. Новый компонент идёт в подходящий раздел; нет такого - новый раздел со следующим номером (`8. …`) и одной строкой подписи, что в нём.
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
| `@awaisa/ui` Button | Kit/Button `90:328` (Variant × Size) | Kit/Button |
| `@awaisa/ui` Input, Field, OtpField | Kit/Input `92:215`, Kit/Field `92:268`, Kit/OtpField `92:299` | Kit/Fields |
| `@awaisa/ui` Select | Kit/Select trigger `92:248`, Kit/Select list `95:287` | Kit/Select |
| `@awaisa/ui` Checkbox, Radio, RadioCard, RadioGroup inset | Kit/Checkbox `94:215`, Kit/Radio `94:220`, Kit/RadioCard `94:297`, Kit/RadioGroup · Inset `94:298` | Kit/Choices |
| `@awaisa/ui` Switch | Kit/Switch `94:227` | Kit/Switch |
| `@awaisa/ui` Toggle, ToggleGroup | Kit/Toggle `94:252` | Kit/Toggle |
| `@awaisa/ui` Menu, MenuItem, MenuGroup, MenuSubmenu | Kit/Menu `95:258`, Kit/Menu item `95:257` | Kit/Menu |
| `@awaisa/ui` ContextMenu | Kit/ContextMenu `95:276` | Kit/More (ContextMenu) |
| `@awaisa/ui` Popover | Kit/Popover `96:259` | Kit/Popover |
| `@awaisa/ui` Dialog (modal, sheet, panel) | Kit/Dialog `96:299` | Kit/More (Dialog variant=sheet) |
| `@awaisa/ui` Toast | Kit/Toast `95:350` | Kit/More (Toasts) |
| `@awaisa/ui` Avatar, Skeleton | Kit/Avatar `94:265`, Kit/Skeleton `94:266` | Kit/More |

Ждут слияния редизайна записи (PR #165, ветка `feat/booking-redesign`): `BookingPreferences` (Figma «Locale button» `49:219`, «Preferences menu» `49:223`) и полоски загрузки на карточках дней. Их истории добавляются после слияния, вместе с обновлением эталонов для изменившихся компонентов.

Кит `@awaisa/ui` перенесён в Figma как есть (разделы 8–10) для редизайна: его компоненты привязаны к отдельной коллекции переменных **«Kit (code)»** (Light / Dark) - это токены `packages/tokens` один в один (`color/*`, `radius/*`, `space/*`, `control-height/*`, у каждой переменной код `var(--…)`), и к стилям теней `kit/shadow-sm|md|lg`. Новые значения из коллекции «Theme» (редизайн записи) в кит пока не подставлены: при редизайне меняется сначала Figma, потом токены и код.

Новый компонент добавляется в эту таблицу в том же PR, где появилась его история.
