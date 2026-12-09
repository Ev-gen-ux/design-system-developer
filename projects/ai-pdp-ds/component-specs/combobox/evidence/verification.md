# Combobox — проверка Figma-поставки

Дата: 27 ноября 2026. Задача `combobox-figma`, AI-PDP-DS. Контракт принят владельцем до реализации. Готовый результат передан на review; приёмка результата не назначалась.

- [Обзор](https://www.figma.com/design/i7T3ru2M0SyXgJeTda8f43/AI-PDP-DS?node-id=3649-174): `3649:174`, 1448 × 988, 16 instances в light/dark.
- [Компонент](https://www.figma.com/design/i7T3ru2M0SyXgJeTda8f43/AI-PDP-DS?node-id=3649-8): `3649:8`, 8 вариантов, 7 публичных свойств включая ось состояния.
- Вспомогательный `_comboboxEmpty`: `3649:6`; focus effect style `S:9a925954fa3049264cc3344a292bc1ba0d910ed3,`.

## Проверки

| Критерий | Результат | Доказательство / ограничение |
| --- | --- | --- |
| Восемь состояний и свойства | pass | final-structure.json; enabled/hover/focus/value/open/empty/invalid/disabled; Placeholder, Value, Query, Show label, Show message, Clearable |
| Нативная редактируемая структура | pass | обзор: 234 descendants, FRAME 58 / TEXT 80 / INSTANCE 78 / VECTOR 18; image fills отсутствуют |
| Композиция | pass | Label/InlineMessage экспонированы; caret/X, dropDownList и четыре _dropdownItem — instances существующих masters; empty — отдельный main с instance |
| Цветовые роли | pass | 12 переменных combobox; обе темы alias на существующие primitives; scopes и WEB var() проверены чтением |
| Геометрия и типографика | pass | тело 56 px, padding16, gap8, radius8; shared textStyleId и typography bindings; шрифт Inter |
| Focus | pass | shared effect style; цвет bound к существующей focus/ring-роли |
| Popup | pass | ширина 320/400 следует полю, отступ 8 px от тела; результаты используют унаследованную геометрию строк, empty T/B 2 px |
| Публичные настройки | pass | final-property-resize-check.json: Query=Моск, Value=Санкт-Петербург, hidden Label/Message, Clearable=false; высота тела сохраняется |
| Привязки переходов | pass | CHANGE_TO прочитаны для открытия, выбора Москвы, очистки и закрытия; disabled без reactions |
| Ручной запуск Figma Present | not-run | проверена конфигурация reactions, не симулировалось реальное нажатие в проигрывателе |
| Визуальная проверка | pass | overview.png при естественном размере 1448 × 988: обе темы, нет обрезки/перекрытия текста, popup намеренно поверх help message |
| Независимый review | pass | агент ds-reviewer проверил Spec и скрипт; замечание о padding empty исправлено 16 → 2 px; остальные запросы evidence закрыты readback |
| Чистота страницы | pass | final-placement.json: только overview, component set и empty master; final-property-resize-check.json: QA instances удалены |
| React/Storybook, динамический поиск, DOM/a11y | not-applicable | согласована Figma-only поставка; показаны состояния и кликовая конфигурация |
| Публикация | not-applicable | библиотека не публиковалась |

## Внесённые исправления

Исходный build-combobox.js сохранён как evidence выполненного построения, а не как финальный идемпотентный генератор. Затем style-only мутацией восстановлены shared text styles, отсоединённые одновременным заданием fontName/textStyle. На _comboboxEmpty исправлены padding T/B и исключено влияние stroke на layout. Вспомогательный master размещён ниже границы variant set.

Один промежуточный аудит завершился ошибкой чтения children у TEXT; та транзакция не применилась. Первая QA-проверка некорректно искала скрытый Clear через findOne; повторная проверила boolean property и видимые иконки. Сохранённые structure.json и property-resize-check.json отражают эти неуспешные попытки; актуальны final-structure.json и final-property-resize-check.json.

Существующие masters, primitives и остальные страницы не изменялись. Цвета Combobox следуют принятому фундаменту; отдельный аудит контраста всей AI-PDP-DS не выполнялся.
