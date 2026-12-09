# Component Spec: combobox

Согласовано владельцем 27 ноября 2026: «Так, я согласую, реализуй».

## 1. Назначение и источник

Контракт согласован 27 ноября 2026. Поставка — Figma в [AI-PDP-DS, страница 🛠️ combobox](https://www.figma.com/design/i7T3ru2M0SyXgJeTda8f43/AI-PDP-DS?node-id=3646-1186). Реализация и проверки отслеживаются в журнале задачи.

Предлагается выбор одного существующего значения через редактируемое поле и поиск по списку. Новый master отсутствует; геометрия и язык оформления ниже предложены на основе фактически прочитанных inputText `128:18497`, select `3392:29918`, dropDownList `3249:7900`, \_dropdownItem `3249:7565`. Это предложение нового контракта, а не ранее принятый контракт Combobox.

## 2. API и Variant Matrix

Набор `combobox`: ось `:state` с восемью вариантами `enabled` (default), `hover`, `focus`, `value`, `open`, `empty`, `invalid`, `disabled`. `open` показывает запрос и найденные варианты; `empty` — запрос и сообщение «Ничего не найдено».

Публичные свойства: TEXT `Placeholder` («Найдите и выберите»), `Value` («Москва»), `Query` («Мос»); BOOLEAN `Show label` и `Show message` (true), `Clearable` (true). Вложенные inputLabel и inlineMessage сохраняют собственные текстовые свойства, required/status и состояние. Их props экспонируются для редактирования. Список и его пункты остаются вложенными instances. Существующие caret-down/caret-up/X используются как instances; новые иконки не разрабатываются.

В обзорном frame — instances восьми состояний в light/dark. Masters и вспомогательные компоненты находятся отдельно от обзора.

## 3. Numeric Map

Все значения ниже прочитаны из текущих masters; их применение к новому Combobox является предложением.

| Свойство                   | Источник → токен                                                                                       | Значение                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Padding тела T/R/B/L       | Input `125:16594`, Select `3392:29921` → spacing/paddings/default `VariableID:266:10856`               | 16/16/16/16 px                                          |
| Gap контента               | те же тела → spacing/inner/related `VariableID:266:10847`                                              | 8 px                                                    |
| Gap Label / тело / message | masters → spacing/paddings/compact `VariableID:266:10855`                                              | 8 px                                                    |
| Radius тела                | masters → borderRadius/componentBase `VariableID:261:9866`                                             | 8 px                                                    |
| Высота тела                | 24 px контент + 16 + 16; stroke внутри                                                                 | 56 px в текущем режиме типографики                      |
| Типографика                | component/base/medium `S:32dcb56488f344a7405a8e3beab183147c92b9fd,` и существующие typography bindings | Inter Regular, 16/24 px в текущем режиме                |
| Caret                      | существующий Select                                                                                    | 24 × 24 px                                              |
| Border                     | masters enabled/invalid/focus                                                                          | 1 px; invalid/focus 2 px, INSIDE                        |
| Focus ring                 | Select focus `3392:29931`                                                                              | внешний spread 2 px; цвет через существующую focus-роль |
| Popup radius / padding T/B | dropDownList `3249:7899` → componentBase / inner/closest                                               | 8 px / 2 px                                             |

Ширина примера предлагается 320 px, компонент растягивается по контейнеру. Popup равен ширине поля, отступ от тела предлагается 8 px через inner/related; при открытии он располагается поверх следующего контента. Размеры строк наследуются от \_dropdownItem с учётом видимости description, вручную не заменяются.

## 4. State Token Matrix

Создать только роли тела `combobox/background/{enabled,disabled}`, `combobox/border/{enabled,hover,focus,error,disabled}`, `combobox/textPlaceholder/{enabled,disabled}`, `combobox/textValue/enabled`, `combobox/icon/{enabled,disabled}`. Значения режимов — aliases на те же primitives, что у соответствующих inputText-ролей; существующие inputText/select не перекрашивать. Цвета текста имеют scope TEXT_FILL, borders — STROKE_COLOR, backgrounds — FRAME_FILL/SHAPE_FILL. WEB syntax — var(--combobox-...).

| :state   | Background | Border       | Content                             | Popup               |
| -------- | ---------- | ------------ | ----------------------------------- | ------------------- |
| enabled  | enabled    | enabled      | placeholder/enabled                 | скрыт               |
| hover    | enabled    | hover        | placeholder/enabled                 | скрыт               |
| focus    | enabled    | focus + ring | placeholder/enabled                 | скрыт               |
| value    | enabled    | enabled      | textValue/enabled + очистка         | скрыт               |
| open     | enabled    | focus + ring | Query, caret-up                     | найденные пункты    |
| empty    | enabled    | focus + ring | Query, caret-up                     | «Ничего не найдено» |
| invalid  | enabled    | error        | placeholder/enabled                 | скрыт               |
| disabled | disabled   | disabled     | placeholder/disabled, icon/disabled | скрыт               |

Семантика Label, InlineMessage, popup и строк принадлежит этим вложенным компонентам. Заполненность сама по себе не означает успешную валидацию: value использует обычную границу. Темы наследуются из коллекции colors (light theme/dark theme).

## 5. Hard Constraints

Один выбор; поиск локальных существующих вариантов; создание произвольного значения, мультивыбор, async/loading и readOnly не входят в v1. Один размер тела по согласуемой карте. Нет новых primitives, нового шрифта или вмешательства в соседние masters. Никаких detached instances, растрового изображения вместо UI или прямого копирования Label/InlineMessage.

## 6. Поведение и доступность

Предлагаемое поведение: ввод фильтрует варианты; выбор заменяет запрос подписью значения и закрывает список; очистка сбрасывает выбранное значение; пустая выдача не становится выбираемым пунктом; disabled не открывается. Enter подтверждает активный пункт, ArrowUp/ArrowDown перемещают активный пункт, Escape закрывает без изменения подтверждённого выбора, Tab покидает поле. Фокус остаётся в поле при работе со списком.

Это поведенческий контракт для документации и будущей реализации. Figma-поставка показывает редактируемые состояния и переходы кликом enabled → open → value → enabled; реальный ввод и динамическая фильтрация в Figma не реализуются. Клавиатурная/DOM/скринридерная проверка относится к будущей кодовой поставке и в текущей задаче not-applicable. Ошибка показывается существующим InlineMessage status=error; Label остаётся доступным именем в будущем коде.

## 7. Verification

| Проверка                                          | Статус на 27 ноября 2026 | Метод                                                                                                                   |
| ------------------------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Страница и существующие зависимости доступны      | pass                     | read-only Figma Plugin API; страница `3646:1186` пуста                                                                  |
| Геометрия / шрифт / текущие привязки источников   | pass                     | прочитаны указанные master IDs и разрешены aliases spacing/radius                                                       |
| Согласование контракта                            | pass                     | 27.11.2026: «Так, я согласую, реализуй»; утверждённый хеш сохранён в журнале                                            |
| Создание variants/props/instances/aliases         | pass                     | [final-structure.json](evidence/final-structure.json): 8 вариантов, 12 color aliases, nested instances, styles и scopes |
| Темы, отсутствие обрезки и корректный шрифт       | pass                     | [overview.png](evidence/overview.png), 1448 × 988; readback: Inter, light/dark                                          |
| Переходы прототипа: конфигурация                  | pass                     | прочитаны CHANGE_TO: enabled → open → value → enabled; disabled без reactions                                           |
| React / DOM / динамическая фильтрация / Storybook | not-applicable           | текущая поставка figma                                                                                                  |
| Публикация библиотеки                             | not-applicable           | не поручена                                                                                                             |

Проверены также ширина поля и popup 400 px, Query/Value overrides, Show label/Show message/Clearable; временные instances удалены. См. [проверку свойств](evidence/final-property-resize-check.json) и [отчёт](evidence/verification.md). Ручное проигрывание в Figma Present — not-run; динамический ввод не входит в поставку. После сборки обновлён только раздел Verification; утверждённый контракт сохранён. Приёмка результата владельцем отсутствует; существующие компоненты не считаются заново принятыми. Известные решения и следующий шаг сохранены в [\_process_log.md](_process_log.md).
