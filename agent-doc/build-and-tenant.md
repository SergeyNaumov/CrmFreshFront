# Build and tenants

> Load when: building, serving, or deploying a tenant variant.
> Canonical for: npm scripts, `base` per mode, deploy scripts, `dist/` layout, `.env`, Docker.

On branch `vue3` the build runs through **Vite**; Vue CLI (`build/config/*`) is legacy for branch `main`.

## npm scripts (branch `vue3`)

| Script | Command | base |
|---|---|---|
| `dev` | `vite` (port 8081, host 0.0.0.0) | `/` |
| `dev:svcms` | `vite --mode svcms` | `/manager/` |
| `dev:svcmsadmin` | `constructor:pack` + `vite --mode svcmsadmin` | `/` |
| `serve` | `vite --host 0.0.0.0 --port 8081` | `/` |
| `build` | `vite build --mode default` | `/` |
| `build_trade` | `vite build --mode trade` | `/CrmFresh/` |
| `build_svcms` | `vite build --mode svcms` | `/manager/` |
| `build_svcmsadmin` | `vite build --mode svcmsadmin` (+`prebuild_svcmsadmin`: pack) | `/` |
| `preview` | `vite preview` | — |

`base` per mode задаётся **манифестом тенанта** `src/tenants/<mode>.js` (прежний
объект `bases` в `vite.config.js` убран). Манифест — единственный источник состава
сборки: `base`, статические импорты `features`, `configure` (env-специфичный
`configure.js`), `deploy.remoteDir`, `budget.js`. Режим подставляется алиасом
`@tenant`, поэтому модули чужих тенантов в граф Rollup не попадают.

| Манифест | Фичи |
|---|---|
| `src/tenants/default.js` | — (универсальная CRM) |
| `src/tenants/trade.js` | — |
| `src/tenants/svcms.js` | `ds-data`, `ds-api`, `ds-text` («Текстовые блоки»), `ds-start` |
| `src/tenants/svcmsadmin.js` | `ds-constructor` (конструктор страниц), `ds-projects` (создание проектов/доменов, `project_*`-поля) |

Фича — `src/features/<id>/index.js`: `routes`, `menuLinks`, `fieldTypes`,
`componentLoaders`, `assets` (каталог крупной статики в `public/`), `markers` и
`artifacts` (для guard). **Конструктор страниц (`ds-constructor`) объявлен только в
тенанте `svcmsadmin`** (admin3, base `/`, ссылки — относительные
`/page-constructor/<domain_id>`, в `dist` есть зеркало `page_constructor/`). В
`svcms`-manager конструктора нет — там `ds-text`: «Текстовые блоки» (поля
`page_blocks` для статичных страниц и `tb_block` — режим блоков сервиса
`ds_text_block`), которые переиспользуют только редактор
`page_constructor/editor/BlockEditor.vue` (поэтому `BlockEditor` и общие модули
движка есть в обеих сборках — это нормально).

**Граница DS-специфики.** DS-сущности/таблицы (`ds_*`) — только в тенантах
`svcms`/`svcmsadmin` (их компоненты `src/components/svcmsManager|svcmsAdmin`,
фичи `src/features/ds-*`, роуты/меню тенантов) и в их конфигах на бэке
(`configs/svcms*`). Универсальные компоненты платформы (`src/components/fields/*`,
`EditForm`, `AdminTable` и т.п.) не должны хардкодить имена `ds_*` таблиц или
предполагать DS-структуру: поведение задаётся конфигом/атрибутами полей
(`view_type`, `child_link_config`, `SiteFilesRoot` и т.д.), а комментарии/примеры
— тенант-нейтральны. Перед правкой generic-файла проверяем: «это фича тенанта
или платформы?»

Проверка изоляции — `node scripts/check-tenant-dist.mjs <mode>`: свои фичи должны
присутствовать (маркеры/артефакты), чужие — отсутствовать, плюс бюджет `dist/js`.
Проверять надо **свежий** `dist` (`emptyOutDir`), а не серверный каталог: rsync идёт
без `--delete` и на стендах лежат остатки прошлых сборок. Маркеры — по строкам кода
фич, **не** по именам чанков (`BlockEditor.js`/`PageBlocks.js` есть в обеих сборках с
разным содержимым).

Дальше: `public/` copied as is (`configure.js`, `dist/`, favicon); `index.html` in the repo root, `/...` auto-prefixed with `base`; `BaseUrl = import.meta.env.BASE_URL` set in `src/main.js`; output via `build.rollupOptions.output` (`js/[name].js`, `css/*`, `fonts/*`); alias `@` → `src`, `@tenant` → `src/tenants/<mode>.js`, `vue` → `vue/dist/vue.esm-bundler.js` (runtime compiler for server `eval`).

Скрипты из манифеста: `node scripts/tenant-info.mjs <mode> base|remoteDir` (используют
`build/*`), `configure` копируется плагином `tenant-configure`, статика фич
(`page_constructor`) — плагином `tenant-assets`.

## Legacy `build/config/*.js` (branch `main`)

3 files: `default.js` (`/`), `trade.js` (`/CrmFresh`), `svcms.js` (`/manager`), all with `runtimeCompiler: true`. `strateg.js` does not exist.

## `build/<tenant>` — deploy scripts

| Script | npm command |
|---|---|
| `adminbot.assist-ant.su`, `dostavka`, `fas`, `ls_rental` | `npm run build` |
| `trade` | `npm run build_trade` |
| `svcms.admin` | `npm run build_svcmsadmin` |
| `assyst-ant.manager`, `beyeezy.manager`, `crimea.manager`, `svcms.manager`, `translab.manager` | `npm run build_svcms` |

### `./build/svcms.admin` vs `./build/svcms.manager` — админка и менеджер собираются по-разному

`svcmsadmin`-панель и svcms-manager (CRM) — **разные тенанты**: у них разный `base`,
разный набор фич и разные адреса деплоя. Билдим тем скриптом, что соответствует правке
(`base` и `remoteDir` скрипты берут из манифеста, `scripts/tenant-info.mjs`):

| Что правим | Команда | npm mode | base | Куда деплоится |
|---|---|---|---|---|
| svcmsadmin (`/vue/svcmsadmin-*`, например `CreateProject.vue`) | `./build/svcms.admin` | `npm run build_svcmsadmin` | `/` | `rsync dist/` → `naumov@185.76.252.12:/var/www/svcms/admin/frontend` + env-специфичный `configure.js` (`build/config/svcmsadmin/configure.js`) |
| svcms-manager (CRM сайта: «Текстовые блоки», данные, API, без конструктора) | `./build/svcms.manager` | `npm run build_svcms` | `/manager/` | `rsync dist/` → `naumov@185.76.252.12:/var/www/svcms/manager/frontend` + env-специфичный `configure.js` (`build/config/svcmsmanager/configure.js`) |

Каждый скрипт перед rsync проверяет: (1) `dist/index.html` ссылается на
`js/index.<hash>.js` по `base` тенанта (страховка от не того mode), (2) изоляцию
сборки — `node scripts/check-tenant-dist.mjs <mode>` (свои фичи на месте, чужих
нет, бюджет).

Оба скрипта деплоят **rsync по ssh** (без смонтированной папки), не удаляют серверные файлы
(без `--delete`) и исключают `files` (на сервере это симлинк). Параметры переопределяются
env: `SSH_PORT`, `SSH_USER`, `SSH_HOST`, `REMOTE_DIR`.

Правило: правка админки — `./build/svcms.admin`; правка менеджера — `./build/svcms.manager`.
Не гонять `npm run build` / `npm run build_svcms` напрямую: в скриптах ещё и деплой.

**Жёсткое правило для svcms-manager:** деплой фронта менеджера — только
`./build/svcms.manager`. Запрещено: `npm run build` (не тот base `/`), ручной
rsync/cp `dist` в `/var/www/svcms/manager/frontend`, выкладка отдельных файлов
мимо скрипта. Любое отклонение ломает `/manager` (инцидент: выкладка dist mode
default перезаписала index.html на ссылки `/js/...`). После деплоя прогонять
smoke-проверку: `/manager/` отдаёт 200 и index с `/manager/js/...`, логин/главная
открываются, изменённый экран работает, в консоли/Network нет 404/ошибок base.

### Favicon — деплой его не перезатирает

`index.html` ссылается на `/favicon.ico` (у менеджера — `/manager/favicon.ico`), т.е. файл
лежит в корне фронта на сервере. Сборка (`public/` → `dist/`) кладёт туда
`public/favicon.ico`, и обычный rsync `dist/` его бы затирал — это и была проблема.

Правило: корневой favicon на проде — **серверный файл**, билд его не трогает.

- `build/favicon/favicon.ico` + `build/favicon/favicon.svg` — каноническая иконка
  (DigitalStrateg, как на `demo1.digitalstrateg.ru`). В `dist/` не попадает.
- `./build/svcms.admin` и `./build/svcms.manager`: rsync `dist/` идёт с
  `--exclude='/favicon*'` (только корень; вложенные `page_constructor/template/images/favicon.svg`
  обновляются как обычно) + отдельный rsync `build/favicon/` с `--ignore-existing` —
  иконка доедет на новый стенд, но уже залитая на прод не перезапишется.
- Сменить favicon на проде: залить файл в корень фронта руками
  (`/var/www/svcms/admin/frontend`, `/var/www/svcms/manager/frontend`) — деплой его не тронет.

```bash
npm run build[_x]
basedir="/mnt/.../target"
rm -rf "$basedir/css" "$basedir/js" "$basedir/index.html" "$basedir/fonts"
cp -R dist/{js,css,index.html,fonts} "$basedir/"
```

Output **must** land in `dist/js`, `dist/css`, `dist/fonts` + `dist/index.html` — critical for Vite: either reproduce the layout (`build.rollupOptions.output`) or update every deploy script.

Имена файлов — с контентным хэшем (`js/index.<hash>.js`, `js/PageConstructor.<hash>.js`,
`css/index.<hash>.css`); `fonts/*` — без хэша. Это обязательное условие при деплое
без `--delete`: без хэшей браузер после деплоя может смешать старый `index.js`
со свежими чанками, и приложение падает на несовпадении Vite-алиасов экспортов
(`composables must be called from inside a setup function` — инцидент admin3).

- `copy_to_fresh` — analogous external copy script to `/mnt/stg_w02/var/www/fresh/`.
- `copy_to/<tenant>/` — empty stub directories, no effect on the build.

## `build/.env*`

`.env`: `BACKEND_BASE='/backend'` · `.env.development`: `BACKEND_BASE='http://dev-crm.test/backend'` · `.env.production`: `BACKEND_BASE='/backend'`. Vue CLI loads `.env` from the project root, not `build/`; these files are probably unused — the real address comes from `public/configure.js` ([architecture.md](architecture.md)).

## Docker

`Dockerfile`: `node:16`, `npm install`, `CMD npm run serve`. `docker-compose.yml`: port `127.0.0.1:8081:8081`, volume `.` + anonymous `/app/node_modules`, `NODE_ENV=development`.

## Где живёт тенант-специфика

| Тенант | vite mode / base | Компоненты | Роуты фронта (фича) | Бэкенд |
|---|---|---|---|---|
| svcms-manager (CRM) | `svcms` / `/manager/` | `src/components/svcmsManager/` | `ds-text` («Текстовые блоки»), `ds-data`, `ds-api` (фичи `src/features/`) | `routes/svcms/`, `lib/svcmsmanager/`, `configs/svcmsmanager/` (CrmFreshBackend) |
| svcms.admin | `svcmsadmin` / `/` | `src/components/svcmsAdmin/` | `ds-constructor` (`/vue/page-constructor/*`, `/page-constructor/*`), `ds-projects` (`/vue/svcmsadmin-*`) | `routes/svcmsadmin/` |
| trade | `trade` / `/CrmFresh/` | (свои папки) | — | `routes/`, `config_trade.py` |
| прочие manager-варианты | `svcms` / `/manager/` | — | — | свои `config_*.py` |

Тенант-роуты подключаются в `router/index.js` по манифесту `@tenant`
(`src/tenants/<mode>.js` → `feature.routes`); у trade/default фич нет — ни URL, ни
чанков. Тенантские поля (`page_blocks`, `tb_block`, `project_*`, `domain_sync`) и компоненты
регистрируются фичей (`feature.fieldTypes`, `feature.componentLoaders` в
`src/tenants/apply.js`); общий `FormBlock` ищет их в реестре
`components/EditForm/field_types.js` (`tenantFieldTypes`).

Конструктор страниц — фича `ds-constructor` **только тенанта `svcmsadmin`**
(admin3, base `/`); ссылки на него из админки — относительные,
`/page-constructor/{domain_id}`, отдельного префикса/домена не требуется. В
`svcms`-manager конструктора нет: там «Текстовые блоки» (`ds-text`), которые
переиспользуют `page_constructor/editor/BlockEditor.vue`, но не хост конструктора
и не зеркало `page_constructor/`.

Правило: общие `EditForm`, `fields/`, `LeftMenu`, `dynamic_component_loader.js`
— тенант-нейтральны; специфику — через конфиг (`window.config.*`, флаги в
`configure.js`), не через имена тенантов в общем коде.

## Git / artifacts

- `dist/` is partly committed (~240 files); `.gitignore` excludes `dist/js`, `dist/css`, `dist/files`.
- `public/dist/` holds tinymce, fontawesome, qrcode, googleapis css ([icon-system.md](icon-system.md)).