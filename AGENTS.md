# AGENTS.md — инструкция для агентов

Прочитай целиком, прежде чем что-то менять. Здесь собрано всё, что нужно, чтобы продолжить работу без пересказа истории. Подробности по эксплуатации — в `README.md`, идеи на будущее — в `BACKLOG.md`.

## 1. Что это

**Hunter** — семейная учебная RPG в стиле Solo Leveling. Дети выполняют реальные задания вне приложения (математика, языки и т. д.), вводят результат X из Y, администратор (родитель) подтверждает в админке, сервер начисляет XP, герой растёт по уровням и рангам.

- Игроки: **Миша** (8 лет, русский интерфейс) и **Даня** (13 лет, английский интерфейс, собственный облик героя).
- Игра: https://zrbalex-lgtm.github.io/rpg/ · прямая ссылка на профиль: `?profile=<uuid>`.
- Админка: https://zrbalex-lgtm.github.io/rpg/admin/ (вход через Supabase Auth, роль проверяет сервер).
- Репозиторий: `zrbalex-lgtm/rpg`, ветка `main`, GitHub Pages публикует `main` из корня (`/`), есть `.nojekyll`.

## 2. Пожелания владельца (обязательно)

- Общение с владельцем — **по-русски**. Комментарии в коде — **только на английском**.
- После правки кода в конце ответа дать одно предложение на английском для commit message.
- В публичном интерфейсе **нет упоминаний родителей** и нет ссылок на админку: тексты нейтральные («Результат на проверке», «панель управления»).
- **XP даётся только за подтверждённые реальные занятия.** Пробуждение умений, квесты, будущие боссы и коллекции опыт не дают и не тратят.
- Не добавлять: обязательные ежедневные серии и штрафы, случайные награды в стиле лутбоксов, встроенные учебные упражнения, внутриигровую валюту (если владелец не попросит явно).
- Разрешено сливать свои PR в `main` без отдельного вопроса (владелец так попросил). Сброс/удаление данных в базе — **только по явной просьбе**.
- Немецкий — со швейцарским написанием: `ss` вместо `ß` (это проверяет тест).

## 3. Структура репозитория

```
index.html, admin/index.html   страницы (CSP в <meta>; ссылки на assets/* со штампом ?v=<hash>)
src/player.js     игра: выбор профиля, карта, панели, квест, награды, настройки
src/admin.js      админка: проверка работ, задания, профили, умения, правила, журнал, QR
src/atlas.js      SVG-карта: герой в (0,0), умения вокруг, ветки, камера, параллакс звёзд
src/events.js     анимации и звук: комета XP, пробуждение умения, всплывающий текст, карточки наград
src/progression.js  зеркальный расчёт XP/уровней/рангов (источник истины — сервер)
src/i18n.js       словари ru/de/en, ошибки сервера, форматирование
src/ui.js         $, dialog(), формы, иконки
src/api.js        Supabase клиент, api() для чтения, mutate() для записи (request_id + повтор)
src/themes/solo.js       пакет темы Solo Leveling (ранги, ветки, титулы)
src/themes/solo-lore.js  описания умений, ступеней и облика героя (ru/de/en)
src/themes/heroes.js     наборы картинок героя + загрузка облика профиля с сервера
assets/player.js, assets/admin.js   СОБРАННЫЕ бандлы — руками не править
assets/style.css, fonts.css, fonts/ (Inter, OFL), hunter-evolution.webp (3 стадии охотника)
supabase/migrations/   SQL-миграции 001…012 (все уже применены к продакшену)
tests/            node --test (*.test.mjs) + ручные/исторические QA-файлы
build.mjs         esbuild + штамп версий в HTML
.github/workflows/build-assets.yml   CI-сборка ассетов на не-main ветках
```

## 4. Сборка и публикация

- `npm ci && npm run build && npm test` (Node 22). Бандлы `assets/player.js` и `assets/admin.js` **коммитятся** — Pages раздаёт статику как есть.
- **CI собирает за тебя:** при пуше в любую ветку кроме `main` (изменения в `src/**`, `assets/style.css`, `assets/fonts.css`, `build.mjs`, `package*.json`) workflow делает `npm ci`, тесты, `npm run build` и сам коммитит `assets/*` и HTML со штампами `?v=`. Дождись коммита «Rebuild assets», потом открывай PR.
- Если в твоём окружении нет доступа к npm: правь `src/`, пушь ветку, CI соберёт. Проверить компиляцию локально можно любым esbuild: `esbuild src/player.js --bundle --format=esm --outfile=/tmp/p.js --external:@supabase/supabase-js --external:qrcode`.
- Порядок работы: ветка `claude/<тема>` (или своя) → PR в `main` → merge → через ~1 мин Pages обновится. Штамп `?v=` в HTML снимает проблему кэша: после публикации достаточно обычной перезагрузки.

## 5. Supabase

- Проект **Home projects**, `project_id = opufwbpkuofxhfmlqhqq`. В нём живут и другие приложения: **не трогать** схемы `family_recipes`, `parent_control`, настройки Auth и ключи.
- Всё игровое — в схеме **`learning_rpg`** (RLS включён, прямого доступа у anon/authenticated нет). Единственная точка входа для клиента — `public.hunter_api(action, body, device_token, request_id)` → `learning_rpg.api(...)` (SECURITY DEFINER). Служебная копия старого прогресса лежит в `learning_rpg_backup` (закрыта; удалить, если владелец скажет).
- Админ: `learning_rpg.admins` (UUID учётки Supabase Auth). `authenticated` ≠ админ — роль проверяет `api()` для всех `admin_*`.
- Таблицы: `profiles` (name, language, theme*, active_title, hero_art), `skills` (id, names{ru,de,en}, color, icon, sort, archived), `profile_skills` (enabled, condition{mode,items}, unlocked_at, awakened_at), `tasks` (code, title, y, max_xp, accepted_x, accepted_xp, version, snapshot), `submissions` (x, status pending/accepted/returned/rejected, version), `ledger` (**источник истины по XP**, delta, kind lesson_accepted/correction), `events` (сцены наград: claim/ack), `achievements` (ключи `title:*`, `reward:*`, `skill:*`, `quest:*`), `skill_rewards`, `rules` (баланс), `profile_artwork` (лист обликов героя профиля), `requests` (идемпотентность), `rate_limits`, `audit`, `devices` (наследие, привязка устройств отключена).

### Действия api()
- Чтение (без request_id): `profiles`, `state`, `artwork`, `admin_state`.
- Публичные записи: `submit`, `awaken_skill`, `intro_quest` (step start/complete), `settings` (language, active_title), `theme`, `claim_event`, `ack_event`. Привязка устройства **не требуется** (миграция 007).
- Админ: `admin_language`, `admin_profile` (создание/правка, hero_art, archived), `admin_skill`, `admin_delete_skill` (только без истории, иначе `skill_has_history`), `admin_reward`, `admin_profile_skill` (enabled, condition, unlock), `admin_task`, `admin_decide` (accepted/returned/rejected), `admin_correct`, `admin_rules`, `admin_rebalance_preview`, `admin_rebalance`.
- Все записи идут под одним advisory lock и требуют `request_id` (uuid); повтор с тем же id возвращает кэш.

### Как менять сервер
- Каждое изменение = **новый файл** `supabase/migrations/0NN_*.sql` **и** применение к продакшену (через Supabase MCP `apply_migration` или SQL Editor).
- С миграции 007 тело `api()`/`state()` правится **на месте**: `pg_get_functiondef(...)` → `replace(...)` → `execute`, с проверкой, что замена реально произошла (`if dst = src then raise ...`). Так не теряются правки из предыдущих миграций. Смотри 008–011 как образец.
- Внимание к именам в PL/pgSQL: в `api()` объявлены переменные `u, adm, p, did, bound, out, cached, fp, t, su, pr, r, oldxp, oldskill, nx, reward, diff, sid, v, eid, ds, new_id, v_code, i, lvl`. **Не используй их как алиасы таблиц** в своём SQL (была ошибка «column reference is ambiguous» с `t`, `su`).
- Проверяй на реальной базе без следов: `do $$ … set local role anon / authenticated (+ request.jwt.claims с sub админа) … raise exception 'ROLLBACK_OK %', …; end $$;` — исключение откатывает всё.

## 6. Игровая модель

- XP задания: `round(max_xp × X / Y)` (half-up). Повторная отправка начисляет только разницу; принятое не уменьшается обычной проверкой, только `admin_correct` с причиной.
- XP идёт одновременно в умение и в общий счёт героя. Шаг умения 100 XP, героя 150 XP, максимум уровня 100 (значения в `rules`, версионируются; старые профили не пересчитываются молча).
- Ранги: E 1–5, D 6–10, C 11–20, B 21–35, A 36–50, S 51–75, S+ 76–99, Monarch 100.
- Состояния умения на карте: **sealed** (условие открытия не выполнено) → **dormant** (открыто, парит, не соединено с героем) → **awake** (игрок нажал «Пробудить», есть связь, видна ветка, можно сдавать задания). Сдать результат в непробуждённое умение сервер не даст (`skill_not_awakened`).
- Награды: подтверждение создаёт `events`; игрок жмёт «Получить награду» → карточка → «Принять» → анимация на карте. XP уже начислен сервером, сцена только показывает.
- Вступительный квест «Пробуждение»: 3 шага по реальному прогрессу (пробудить умение → отправить первый результат → получить первую награду), строго по порядку; сервер выдаёт титул `title:awakened`.
- Облик героя: слои ауры по рангу (`heroLayers` в atlas.js) + картинка. Картинка — встроенный набор (`heroes.js`) или лист профиля в `profile_artwork`: N обликов слева направо, каждый 1:2, прозрачный фон, `stage_levels` = уровни включения (их может быть сколько угодно).

## 7. Клиент: важные места

- `render()` в player.js = `renderMap()` + `questAfterRender()`. Пока идёт анимация, `celebrating = true` и карта **не перерисовывается** (иначе сцена обрывается). Опрос сервера — каждые 12 с (`refresh`).
- Окна — один `<dialog id="dialog">` через `dialog()` из ui.js. Закрытие окна вызывает `render()`.
- **Ловушка:** обработчик-свойство (`el.onpointerdown = e => (x = ...)`), вернувший `false`, отменяет событие — из-за этого однажды перестали открываться `<select>` в окнах. Пиши тело в фигурных скобках.
- Анимации уважают `body.reduced`: «Меньше анимации» в настройках (localStorage `hunter.motion` = on/off) важнее системной настройки ОС.
- Язык профиля хранится на сервере (`profiles.language`) и общий для всех устройств; язык страницы выбора профиля и звук/анимации — в localStorage устройства.
- CSP разрешает `img-src 'self' data: blob:` (облик профиля приходит как blob URL), `connect-src` — только Supabase.

## 8. Локализация и тексты

- Все системные строки — ключи в `src/i18n.js`: `key: [ru, de, en]`. Ключи стабильны, в базу и формулы не попадают.
- Тексты, введённые администратором (названия заданий, комментарии), показываются как есть, без перевода. Названия пользовательских умений — `names{ru,de,en}` с fallback.
- Описания умений/ступеней/облика — `src/themes/solo-lore.js` (`lore.<skillId>`, `lore.<skillId>.<rank>`, `lore.hero.<rank>`). Для нового умения добавь сюда тексты — тест `lore.test.mjs` проверяет полноту для встроенных умений.

## 9. Проверка

- `npm test` — единицы: прогрессия, дерево, лор, рендер карты (заглушка DOM).
- Визуальная проверка без доступа к Supabase: собрать игру с подменой клиента `--alias:@supabase/supabase-js=<stub.js>` (заглушка `createClient` возвращает готовый `state` и отвечает на нужные `action`), отдать папку через `python3 -m http.server` и снять скриншоты Playwright. Узлы карты «парят» — кликать с `force=True`.
- После слияния — открыть живой сайт и проверить реальный профиль (не нажимая за игрока необратимые действия вроде «Принять квест» или «Пробудить», если владелец не просил).

## 10. Частые операции

**Сбросить прогресс, сохранив задания** (только по просьбе владельца; бэкап — по желанию):
```sql
begin;
delete from learning_rpg.ledger;
delete from learning_rpg.events;
delete from learning_rpg.achievements;
delete from learning_rpg.submissions;
update learning_rpg.tasks set accepted_x=0, accepted_xp=0, first_positive_at=null, version=version+1;
update learning_rpg.profiles set active_title=null;
update learning_rpg.profile_skills set awakened_at=null;
delete from learning_rpg.rate_limits;
commit;
```
(Для одного профиля добавь `where profile_id = '<uuid>'` / соответствующие join.)

**Новый облик героя профилю:** записать в `learning_rpg.profile_artwork(profile_id, stage_levels, mime_type, image_bytes)` один лист WebP (облики слева направо, 1:2 каждый, рекомендуемо 384×768 на облик). Код менять не нужно.

**Новое умение:** админка → «Умения» → «Новое умение» (id латиницей, названия ru/de/en, цвет, значок, порядок) → выбрать профиль → «Добавить: <имя>» на карточке. Умения — общий каталог, набор у каждого профиля свой; «Убрать у» скрывает умение только у выбранного профиля. «Удалить умение» удаляет из каталога у всех. Описания — в `solo-lore.js`.

## 11. Что сделано и что дальше

- История изменений — в PR репозитория (#1…), подробности проверок первой версии — `tests/VALIDATION.md`.
- Дальше по плану (`BACKLOG.md`): 1) Врата и босс недели (урон = XP подтверждённых занятий), 2) Теневая армия как награда за босса.
