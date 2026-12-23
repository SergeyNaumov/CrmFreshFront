# CRMFreshFront — CRM panel

Branch `main` = Vue 2 / Vuetify 2 / Vue CLI; `vue3` = Vue 3 / Vuetify 3 / Vite (migration done, runtime check pending).

## Quick start

```shell
npm install
npm run dev          # Vite, 0.0.0.0:8081 (без пака шаблона)
npm run dev:svcms    # dev svcms-manager, base /manager/ (без пака: конструктора тут нет)
npm run dev:svcmsadmin  # dev svcms.admin + constructor:pack (конструктор страниц)
npm run build         # mode default,  base /            (adminbot/dostavka/fas/ls_rental)
npm run build_trade   # mode trade,    base /CrmFresh/
npm run build_svcms   # mode svcms,    base /manager/    (без пака)
npm run build_svcmsadmin  # mode svcmsadmin, base /     (+ prebuild_svcmsadmin: constructor:pack)
```

`constructor:pack` (зеркало шаблона конструктора, 25 МБ) нужен **только**
тенанту `svcmsadmin` (конструктор страниц): `prebuild_svcmsadmin`, `dev:svcmsadmin`.
В `svcms`-manager конструктора нет (там «Текстовые блоки»), зеркало ему не нужно
и в `dist` не попадает (плагин `tenant-assets`).

Деплой — **только скриптами** `build/`: `./build/svcms.admin` (админка
платформы, mode svcmsadmin) или `./build/svcms.manager` (svcms-manager, mode
svcms) — в зависимости от того, что билдим. Скрипты берут `base` и каталог
деплоя из манифеста тенанта, собирают нужный mode, проверяют base в
`dist/index.html` и изоляцию сборки (`scripts/check-tenant-dist.mjs`). От не того
base они страхуют отдельно (ссылки `/js/` в корень = сломанный /manager —
инцидент уже был). Подробности —
[agent-doc/build-and-tenant.md](agent-doc/build-and-tenant.md).

Тенант = `mode` сборки; его состав задаёт манифест `src/tenants/<mode>.js`
(`default`, `trade`, `svcms`, `svcmsadmin`): `base`, `features`, `configure`,
`deploy.remoteDir`, `budget`. Runtime config = `public/configure.js`.

## Тенанты и изоляция (важно)

Репо — **универсальный конструктор CRM** (деплои: trade, dostavka, fas,
ls_rental, adminbot, assyst-ant/beyeezy/crimea/translab managers, svcms.admin,
svcms.manager). Сборка тенанта собирается **из манифеста**, а не рантайм-фильтрацией:

- `src/tenants/<mode>.js` — единственный источник состава: `base`, статические
  импорты нужных `features`, `configure.js`, `deploy.remoteDir`, `budget`.
  Режим подставляется алиасом `@tenant` (`vite.config.js`), поэтому модули
  чужих тенантов в граф Rollup не попадают и их чанков в `dist` нет.
- `src/features/<id>/index.js` — фича тенанта: `routes`, `menuLinks`,
  `fieldTypes`, `componentLoaders`, `assets` (каталог крупной статики в
  `public/`), а также `markers`/`artifacts` — маркеры для guard-проверки.
  Примеры: `ds-constructor` (конструктор страниц, только `svcmsadmin`),
  `ds-projects` (создание проектов/доменов и `project_*`-поля, только
  `svcmsadmin`), `ds-text` («Текстовые блоки», только `svcms`).
- **Конструктор страниц (`ds-constructor`) живёт только в тенанте `svcmsadmin`**
  (admin3, base `/`): ссылки и переходы — относительные внутри админки,
  `/page-constructor/{domain_id}`; в `dist` этой сборки есть зеркало
  `page_constructor/`. В `svcms`-manager конструктора нет ни в роутах, ни в
  чанках: там фича `ds-text` — «Текстовые блоки» (поля `page_blocks` и
  `tb_block` на базе `page_constructor/editor/BlockEditor.vue`, без хоста и
  зеркала).
- тенант-специфика UI — только в `src/components/<Tenant>/` (`svcmsAdmin`,
  `svcmsManager`) и в роутах/фичах тенанта; **не** в общих `EditForm`,
  `fields/`, `LeftMenu`, `dynamic_component_loader.js`;
- тенант-специфику в общих механизмах — через конфиг/флаги
  (`window.config.*`, `frontend.*` в схемах форм), не через имена тенантов в коде;
- правя общее, проверяй другие тенанты: `npm run build_<mode>` +
  `node scripts/check-tenant-dist.mjs <mode>` (`build-and-tenant.md` § «Где живёт
  тенант-специфика»). Изоляцию проверяем по маркерам/артефактам фич, **не** по
  именам чанков: `PageBlocks.js` есть в обеих сборках с разным содержимым.

## Подводные камни (дорогие инциденты)

- **Деплой фронта svcms-manager — ТОЛЬКО `./build/svcms.manager`** (из корня
  `CrmFreshFront`). Никаких `npm run build`, `npm run build_svcms` + ручной
  rsync/cp `dist`, выкладок в `/var/www/svcms/manager/frontend` руками и т.п.:
  скрипт собирает `mode svcms` (base `/manager/`), проверяет base в
  `dist/index.html`, проверяет изоляцию (`scripts/check-tenant-dist.mjs svcms`),
  rsync'ает `dist/` с исключениями `files`/корневых `favicon*` и подкладывает
  env-специфичный `configure.js`. После деплоя обязательно прогнать smoke:
  открыть `/manager/`, проверить логин/главную, ключевой изменённый экран и
  отсутствие ошибок в консоли/Network (200 на index/js/css, корректный base
  `/manager/`).
- **Имена чанков — с контентным хэшем** (`js/index.<hash>.js`, `css/x.<hash>.css`):
  rsync идёт без `--delete`, старые файлы остаются на стенде. Без хэшей браузер
  смешивает старый `index.js` с новыми чанками и падает на несовпадении
  Vite-алиасов экспортов (`composables must be called from inside a setup function`
  — инцидент admin3 18.11). Не возвращать `[name].js` без хэша.
- **`public/files` — симлинк** на файловое хранилище бэкенда (для локального
  dev). Vite копирует его содержимое в `dist/files`; rsync на прод **должен
  исключать `files`** (в `build/svcms.manager` исключение есть) — иначе
  симлинк `{REMOTE}/files` на проде перебивается реальной папкой.
- **Файлы сайта (`./files/...`) отдаются из корня домена**, а не под префиксом
  админки: превью/ссылки строить через корень (`/files/...`), не `BaseUrl+...`
  (см. `file_url` в `src/components/fields/file.vue`). Иначе `/manager/files/…` → 404.
- **Хелпер с аргументом — только в `methods:`, не в `computed`**: вызов
  `this.helper(arg)` по computed получает инстанс компонента и рендер всего
  поля падает (поле молча исчезает из формы; инцидент с полем файла ds_clients).
- **Шаблонные картинки конструктора** (`data/template/images/logo.svg` и
  `public/page_constructor/template/images/logo.svg`) — копии из движка
  (`sites/templates/2026/ds-constructor/images/`). Правя шаблонный `logo.svg`,
  синхронизируй все 3 копии и проверяй, что текст влезает в `viewBox="0 0 236 58"`
  (`text.getBBox()` ≤ 236): иначе в шапке/подвале логотип обрезается справа
  (инцидент: `DigitalStrateg` → `DigitalStr…`).

## Agent rules

- Never read all of `src/`, `node_modules`, `dist`. Open only the file(s) named by the topic below.
- **СИМВОЛИКА — ТОЛЬКО РАЗРЕШЁННАЯ (жёсткое требование заказчика).** В админке
  и на сайтах конструктора запрещена **украинская и антироссийская символика**:
  флаги (эмодзи, SVG-иконки, изображения), гербы, цвета флага, эмблемы, надписи,
  картографические сервисы/тайлы со спорными территориями и границами.
  В `src/components/Const.vue` (карта «Адрес и карта») атрибуция Leaflet выводится
  без флаг-иконки: `.leaflet-attribution-flag { display: none !important }` (scoped, через
  `:deep`). Ссылку на leafletjs.com оставлять можно. Новые карты — Яндекс или
  OpenStreetMap; Google Maps — только по явному требованию (РКН/152-ФЗ).
- `rg` a symbol before editing a large file.
- Page constructor: ask `.opencode/skills/pc-schema/scripts/pc.mjs`, never read `page_constructor/data/schema.js` (11k lines) — [page-constructor.md](agent-doc/page-constructor.md).
- Skills `pc-schema`, `pc-block`, `pc-preview`, `pc-editor`, `pc-theme` in `.opencode/skills/`.
- Do not change the backend contract or `eval()` sites without an explicit request — [security.md](agent-doc/security.md).
- Do not change icon versions (`@mdi/font@4.9.95`, `public/dist/fontawesome`).
- No comments in code.
- Plan: `plan.md`. Branch diff: `git diff main..vue3`.

## Docs

Globals, bus, startup — [architecture.md](agent-doc/architecture.md) · routes, layouts — [router.md](agent-doc/router.md) · backend JSON, gaps — [backend-contract.md](agent-doc/backend-contract.md) · form engine — [form-engine.md](agent-doc/form-engine.md) · field dependencies — [field-dependencies.md](agent-doc/field-dependencies.md) · fields, filters — [fields.md](agent-doc/fields.md) · components, endpoints — [components.md](agent-doc/components.md) · page constructor, blocks, theme — [page-constructor.md](agent-doc/page-constructor.md) · messenger — [messenger.md](agent-doc/messenger.md) · build, tenants, Docker — [build-and-tenant.md](agent-doc/build-and-tenant.md) · packages — [dependencies.md](agent-doc/dependencies.md) · icons — [icon-system.md](agent-doc/icon-system.md) · schemes, tokens — [design-system.md](agent-doc/design-system.md) · `eval`, `v-html` — [security.md](agent-doc/security.md) · Vue 3 migration — [migration-vue3.md](agent-doc/migration-vue3.md) · verification — [verification.md](agent-doc/verification.md) · debugging stand — [debugging.md](agent-doc/debugging.md).

## Invariants

- Globals `BackendBase`, `BaseUrl`, `config`, `window.app`, `window.EditForm`, `window.bus` — used by server `eval`.
- Bus API `bus.$on/$emit/$off`.
- Build output `dist/{js,css,index.html,fonts}`.
- Mixed icon sets: MDI + FontAwesome + Material Icons.
- Form/field JSON contract.

## Backend response format

```json
{ "success": true,  "data": { }, "errors": [] }
{ "success": false, "errors": ["..."] }
```

<!-- ssh-safety:start -->
## SSH and SSHFS: connection safety rules (mandatory)

Servers (`stg_w01`, `stg_w02`, `web01`, `spider`, etc.) run anti-bruteforce
policing: **≥4 NEW TCP connections to the SSH port within 60 s → DROP our IP
for 60 s** (`iptables recent`). One failed connect already burns 4 SYN
retransmits, and every retry refreshes the ban — hanging both SSH and SSHFS.

- **Never pass `ssh -S none`, `-o ControlMaster=no`, or `-o ControlPath=none`**
  for agent/interactive `ssh`, `scp`, or `rsync`. `~/.ssh/config` already sets
  a shared `Host *` socket (`ControlMaster auto`, `ControlPath ~/.ssh/cm/%C`,
  `ControlPersist 10m`); reuse that single master connection.
- **Use the aliases from `~/.ssh/config`** (`ssh stg_w01`, `ssh stg_w02`,
  `ssh web01.trade.su`, `ssh spider`) instead of ad-hoc IP/port combinations.
- **Serialize connections — no parallel `ssh`/`scp`/`rsync`.** Batch checks into
  one call (`ssh <alias> 'bash -s' < script.sh` or `cmd1; cmd2`). Do not open
  background/interactive SSH sessions or reconnect loops.
- **On `Connection timed out` / `Connection reset by peer` — STOP, do not retry.**
  Wait ≥130 s with zero connection attempts (any retry extends the ban).
  Diagnose via the jump host `ssh -J web01.trade.su <alias>` (different source IP).
- **SSHFS is managed only by `sshfs-monitor`.** Never run `sshfs` manually or
  `pkill sshfs` / `fusermount -u`; use `sshfsctl status|mount|remount <name>`
  (or `curl -X POST 127.0.0.1:8000/connections/<name>/remount`). Run bulk
  `grep`/`find` server-side in one SSH call, not recursively over SSHFS.
<!-- ssh-safety:end -->
